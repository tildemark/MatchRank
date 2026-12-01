import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { calculateEloChange, DEFAULT_ELO } from '@/lib/elo';
import { defaultVariant } from '@/lib/variants';
import { GameType, MatchMode, MatchStatus, Rating } from '@prisma/client';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const game = searchParams.get('game')?.toUpperCase() as GameType | undefined;
  const variant = searchParams.get('variant')?.toUpperCase();
  const mode = searchParams.get('mode')?.toUpperCase() as MatchMode | undefined;

  const matches = await prisma.match.findMany({
    where: {
      ...(game ? { game } : {}),
      ...(variant ? { variant } : {}),
      ...(mode ? { mode } : {}),
    },
    include: {
      player1: { select: { id: true, name: true, username: true } },
      player1Partner: { select: { id: true, name: true, username: true } },
      player2: { select: { id: true, name: true, username: true } },
      player2Partner: { select: { id: true, name: true, username: true } },
      court: { include: { venue: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return NextResponse.json({ matches });
}

async function upsertRating(userId: string, game: GameType, variant: string, mode: MatchMode): Promise<Rating> {
  return prisma.rating.upsert({
    where: { userId_game_variant_mode: { userId, game, variant, mode } },
    update: {},
    create: { userId, game, variant, mode, elo: DEFAULT_ELO, peakElo: DEFAULT_ELO },
  });
}

function buildRatingUpdate(rating: Rating, delta: number, won: boolean, lost: boolean, isDraw: boolean) {
  return prisma.rating.update({
    where: { id: rating.id },
    data: {
      elo: rating.elo + delta,
      peakElo: Math.max(rating.peakElo, rating.elo + delta),
      gamesPlayed: { increment: 1 },
      wins: won ? { increment: 1 } : undefined,
      losses: lost ? { increment: 1 } : undefined,
      draws: isDraw ? { increment: 1 } : undefined,
      currentStreak: won ? rating.currentStreak + 1 : 0,
      maxStreak: won ? Math.max(rating.maxStreak, rating.currentStreak + 1) : rating.maxStreak,
    },
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    game,
    variant,
    mode = 'RANKED',
    player1Id,
    player1PartnerId,
    player2Id,
    player2PartnerId,
    winnerId,
    isDraw = false,
    scoreSummary,
    scoreDetails,
    courtId,
    tournamentId,
    scheduledAt,
  } = body;

  const resolvedVariant = (variant as string | undefined)?.toUpperCase() || defaultVariant(game as GameType);
  const isDoubles = Boolean(player1PartnerId && player2PartnerId);

  const r1 = await upsertRating(player1Id, game, resolvedVariant, mode);
  const r2 = await upsertRating(player2Id, game, resolvedVariant, mode);
  const r1Partner = isDoubles ? await upsertRating(player1PartnerId, game, resolvedVariant, mode) : null;
  const r2Partner = isDoubles ? await upsertRating(player2PartnerId, game, resolvedVariant, mode) : null;

  let eloDelta = 0;
  const status: MatchStatus = scheduledAt ? 'SCHEDULED' : 'COMPLETED';

  if (status === 'COMPLETED') {
    const team1Elo = r1Partner ? Math.round((r1.elo + r1Partner.elo) / 2) : r1.elo;
    const team2Elo = r2Partner ? Math.round((r2.elo + r2Partner.elo) / 2) : r2.elo;

    const team1Won = !isDraw && (winnerId === player1Id || (player1PartnerId && winnerId === player1PartnerId));
    const outcome = isDraw ? 'DRAW' : team1Won ? 'PLAYER1_WIN' : 'PLAYER2_WIN';

    const { player1Delta, player2Delta } = calculateEloChange(team1Elo, team2Elo, outcome, mode);
    eloDelta = Math.abs(player1Delta);

    const p1Won = outcome === 'PLAYER1_WIN';
    const p2Won = outcome === 'PLAYER2_WIN';

    const updates = [
      buildRatingUpdate(r1, player1Delta, p1Won, p2Won, isDraw),
      buildRatingUpdate(r2, player2Delta, p2Won, p1Won, isDraw),
    ];
    if (r1Partner) updates.push(buildRatingUpdate(r1Partner, player1Delta, p1Won, p2Won, isDraw));
    if (r2Partner) updates.push(buildRatingUpdate(r2Partner, player2Delta, p2Won, p1Won, isDraw));

    await prisma.$transaction(updates);
  }

  const match = await prisma.match.create({
    data: {
      game,
      variant: resolvedVariant,
      mode,
      status,
      player1Id,
      player1PartnerId: isDoubles ? player1PartnerId : null,
      player2Id,
      player2PartnerId: isDoubles ? player2PartnerId : null,
      winnerId: isDraw ? null : winnerId,
      isDraw,
      scoreSummary,
      scoreDetails,
      eloDelta,
      courtId,
      tournamentId,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      completedAt: status === 'COMPLETED' ? new Date() : null,
    },
  });

  return NextResponse.json({ match }, { status: 201 });
}
