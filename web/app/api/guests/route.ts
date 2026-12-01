import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, country, region, city } = body;

  if (!name || String(name).trim().length < 2) {
    return NextResponse.json({ error: 'Guest display name is required.' }, { status: 400 });
  }

  const suffix = crypto.randomBytes(3).toString('hex');
  const claimCode = `MR-${suffix.toUpperCase()}`;
  const username = `guest_${suffix}`;

  const guest = await prisma.user.create({
    data: {
      name: String(name).trim(),
      username,
      isGuest: true,
      claimCode,
      country: country ? String(country).trim() : null,
      region: region ? String(region).trim() : null,
      city: city ? String(city).trim() : null,
    },
    select: { id: true, name: true, username: true, isGuest: true, claimCode: true },
  });

  return NextResponse.json({ guest }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const { claimCode, username, pin, email } = body;

  if (!claimCode || !username || !pin || String(pin).length < 4) {
    return NextResponse.json({ error: 'claimCode, username, and a 4+ digit PIN are required.' }, { status: 400 });
  }

  const guest = await prisma.user.findUnique({ where: { claimCode: String(claimCode).trim().toUpperCase() } });
  if (!guest || !guest.isGuest) {
    return NextResponse.json({ error: 'Invalid or already claimed guest code.' }, { status: 404 });
  }

  const normalizedUsername = String(username).trim().toLowerCase().replace(/^@/, '');
  const pinHash = await bcrypt.hash(String(pin), 10);

  const user = await prisma.user.update({
    where: { id: guest.id },
    data: {
      username: normalizedUsername,
      email: email ? String(email).trim() : null,
      pinHash,
      isGuest: false,
      claimCode: null,
    },
    select: { id: true, name: true, username: true, role: true },
  });

  return NextResponse.json({ user });
}
