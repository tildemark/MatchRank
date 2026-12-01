import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { defaultVariant } from '@/lib/variants';
import { GameType } from '@prisma/client';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get('userId');

  const challenges = await prisma.challenge.findMany({
    where: userId
      ? { OR: [{ challengerId: userId }, { challengedId: userId }] }
      : undefined,
    include: {
      challenger: { select: { id: true, name: true, username: true } },
      challenged: { select: { id: true, name: true, username: true } },
      venue: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ challenges });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { challengerId, challengedId, game, variant, mode = 'RANKED', venueId, proposedTime, message } = body;
  const resolvedVariant = (variant as string | undefined)?.toUpperCase() || defaultVariant(game as GameType);

  const challenge = await prisma.challenge.create({
    data: {
      challengerId,
      challengedId,
      game,
      variant: resolvedVariant,
      mode,
      venueId,
      proposedTime: proposedTime ? new Date(proposedTime) : null,
      message,
    },
  });

  return NextResponse.json({ challenge }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const { id, status } = body;

  const challenge = await prisma.challenge.update({
    where: { id },
    data: { status },
  });

  return NextResponse.json({ challenge });
}
