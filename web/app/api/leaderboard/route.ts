import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { defaultVariant } from '@/lib/variants';
import { GameType, MatchMode } from '@prisma/client';

type LocationScope = 'GLOBAL' | 'COUNTRY' | 'REGION' | 'CITY' | 'COMMUNITY';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const game = (searchParams.get('game')?.toUpperCase() || 'CHESS') as GameType;
  const variant = searchParams.get('variant')?.toUpperCase() || defaultVariant(game);
  const mode = (searchParams.get('mode')?.toUpperCase() || 'RANKED') as MatchMode;
  const scope = (searchParams.get('scope')?.toUpperCase() || 'GLOBAL') as LocationScope;

  const country = searchParams.get('country')?.trim() || undefined;
  const region = searchParams.get('region')?.trim() || undefined;
  const city = searchParams.get('city')?.trim() || undefined;
  const community = searchParams.get('community')?.trim() || undefined;

  const userWhere: Record<string, unknown> = {};
  if (scope === 'COUNTRY' && country) {
    userWhere.country = { equals: country, mode: 'insensitive' };
  } else if (scope === 'REGION') {
    if (country) userWhere.country = { equals: country, mode: 'insensitive' };
    if (region) userWhere.region = { equals: region, mode: 'insensitive' };
  } else if (scope === 'CITY') {
    if (country) userWhere.country = { equals: country, mode: 'insensitive' };
    if (region) userWhere.region = { equals: region, mode: 'insensitive' };
    if (city) userWhere.city = { equals: city, mode: 'insensitive' };
  } else if (scope === 'COMMUNITY') {
    if (country) userWhere.country = { equals: country, mode: 'insensitive' };
    if (region) userWhere.region = { equals: region, mode: 'insensitive' };
    if (city) userWhere.city = { equals: city, mode: 'insensitive' };
    if (community) userWhere.community = { equals: community, mode: 'insensitive' };
  }

  const ratings = await prisma.rating.findMany({
    where: {
      game,
      variant,
      mode,
      ...(Object.keys(userWhere).length > 0 ? { user: userWhere } : {}),
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          username: true,
          avatarUrl: true,
          country: true,
          region: true,
          city: true,
          community: true,
        },
      },
    },
    orderBy: [{ elo: 'desc' }, { wins: 'desc' }],
    take: 100,
  });

  return NextResponse.json({
    game,
    variant,
    mode,
    scope,
    location: { country: country ?? null, region: region ?? null, city: city ?? null, community: community ?? null },
    leaderboard: ratings,
  });
}
