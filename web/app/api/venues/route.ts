import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  const venues = await prisma.venue.findMany({
    include: { courts: true },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ venues });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, address, latitude, longitude, description, courts = [] } = body;

  const venue = await prisma.venue.create({
    data: {
      name,
      address,
      latitude,
      longitude,
      description,
      courts: {
        create: courts.map((c: { name: string; game: string; isIndoor?: boolean }) => ({
          name: c.name,
          game: c.game,
          isIndoor: c.isIndoor ?? true,
        })),
      },
    },
    include: { courts: true },
  });

  return NextResponse.json({ venue }, { status: 201 });
}
