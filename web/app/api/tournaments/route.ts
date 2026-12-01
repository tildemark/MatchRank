import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { defaultVariant } from '@/lib/variants';
import { GameType } from '@prisma/client';

export async function GET() {
  const tournaments = await prisma.tournament.findMany({
    include: {
      venue: true,
      participants: { include: { user: { select: { id: true, name: true, username: true } } } },
      matches: true,
    },
    orderBy: { startDate: 'desc' },
  });
  return NextResponse.json({ tournaments });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    name,
    game,
    variant,
    mode = 'RANKED',
    format = 'SINGLE_ELIMINATION',
    maxPlayers = 16,
    startDate,
    venueId,
  } = body;

  const resolvedVariant = (variant as string | undefined)?.toUpperCase() || defaultVariant(game as GameType);

  const tournament = await prisma.tournament.create({
    data: {
      name,
      game,
      variant: resolvedVariant,
      mode,
      format,
      maxPlayers,
      startDate: new Date(startDate),
      venueId,
    },
  });

  return NextResponse.json({ tournament }, { status: 201 });
}
