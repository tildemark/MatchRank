import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { defaultVariant } from '@/lib/variants';
import { GameType } from '@prisma/client';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get('userId');
  const code = searchParams.get('code')?.trim().toUpperCase();

  if (code) {
    const challenge = await prisma.challenge.findUnique({
      where: { inviteCode: code },
      include: {
        challenger: { select: { id: true, name: true, username: true } },
        challenged: { select: { id: true, name: true, username: true } },
        venue: true,
      },
    });
    if (!challenge) return NextResponse.json({ error: 'Challenge not found' }, { status: 404 });
    return NextResponse.json({ challenge });
  }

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
  const inviteCode = `MR-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  const challenge = await prisma.challenge.create({
    data: {
      inviteCode,
      challengerId,
      challengedId: challengedId || null,
      game,
      variant: resolvedVariant,
      mode,
      venueId: venueId || null,
      proposedTime: proposedTime ? new Date(proposedTime) : null,
      message: message || null,
    },
    include: {
      challenger: { select: { id: true, name: true, username: true } },
      challenged: { select: { id: true, name: true, username: true } },
      venue: true,
    },
  });

  return NextResponse.json({ challenge, inviteUrl: `/c/${inviteCode}` }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const { id, inviteCode, status, challengedId } = body;

  const where = id ? { id } : { inviteCode: String(inviteCode).trim().toUpperCase() };
  const data: Record<string, unknown> = {};
  if (status) data.status = status;
  if (challengedId) data.challengedId = challengedId;

  const challenge = await prisma.challenge.update({
    where,
    data,
    include: {
      challenger: { select: { id: true, name: true, username: true } },
      challenged: { select: { id: true, name: true, username: true } },
      venue: true,
    },
  });

  return NextResponse.json({ challenge });
}
