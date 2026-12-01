import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (me.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const [userCount, matchCount, venueCount, tournamentCount, users, matches, venues] = await Promise.all([
    prisma.user.count(),
    prisma.match.count(),
    prisma.venue.count(),
    prisma.tournament.count(),
    prisma.user.findMany({
      select: { id: true, name: true, username: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
    prisma.match.findMany({
      include: {
        player1: { select: { name: true, username: true } },
        player2: { select: { name: true, username: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 30,
    }),
    prisma.venue.findMany({
      include: { courts: true },
      orderBy: { createdAt: 'desc' },
      take: 30,
    }),
  ]);

  return NextResponse.json({
    stats: { userCount, matchCount, venueCount, tournamentCount },
    users,
    matches,
    venues,
  });
}
