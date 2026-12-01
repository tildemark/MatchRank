import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const player1Id = searchParams.get('player1Id');
  const player2Id = searchParams.get('player2Id');

  if (!player1Id || !player2Id) {
    return NextResponse.json({ error: 'player1Id and player2Id are required' }, { status: 400 });
  }

  const matches = await prisma.match.findMany({
    where: {
      status: 'COMPLETED',
      OR: [
        { player1Id, player2Id },
        { player1Id: player2Id, player2Id: player1Id },
      ],
    },
    orderBy: { completedAt: 'desc' },
  });

  let player1Wins = 0;
  let player2Wins = 0;
  let draws = 0;

  for (const m of matches) {
    if (m.isDraw) draws++;
    else if (m.winnerId === player1Id) player1Wins++;
    else if (m.winnerId === player2Id) player2Wins++;
  }

  return NextResponse.json({
    player1Id,
    player2Id,
    totalMatches: matches.length,
    player1Wins,
    player2Wins,
    draws,
    recentMatches: matches.slice(0, 10),
  });
}
