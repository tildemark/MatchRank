import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db';
import { setSessionCookie } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, username, pin, email, country, region, city, community } = body;

  if (!name || !username || !pin || String(pin).length < 4) {
    return NextResponse.json({ error: 'Name, username, and a 4+ digit PIN are required.' }, { status: 400 });
  }

  const normalizedUsername = String(username).trim().toLowerCase().replace(/^@/, '');
  const existing = await prisma.user.findUnique({ where: { username: normalizedUsername } });
  if (existing) {
    return NextResponse.json({ error: 'Username is already taken.' }, { status: 409 });
  }

  const userCount = await prisma.user.count();
  const role = userCount === 0 ? 'ADMIN' : 'USER';
  const pinHash = await bcrypt.hash(String(pin), 10);

  const user = await prisma.user.create({
    data: {
      name: String(name).trim(),
      username: normalizedUsername,
      email: email ? String(email).trim() : null,
      country: country ? String(country).trim() : null,
      region: region ? String(region).trim() : null,
      city: city ? String(city).trim() : null,
      community: community ? String(community).trim() : null,
      pinHash,
      role,
    },
    select: {
      id: true,
      name: true,
      username: true,
      email: true,
      role: true,
      country: true,
      region: true,
      city: true,
      community: true,
    },
  });

  setSessionCookie(user.id, user.role);
  return NextResponse.json({ user }, { status: 201 });
}
