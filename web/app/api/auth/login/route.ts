import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db';
import { setSessionCookie } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { username, pin } = body;

  if (!username || !pin) {
    return NextResponse.json({ error: 'Username and PIN are required.' }, { status: 400 });
  }

  const normalizedUsername = String(username).trim().toLowerCase().replace(/^@/, '');
  const user = await prisma.user.findUnique({ where: { username: normalizedUsername } });

  if (!user || !user.pinHash) {
    return NextResponse.json({ error: 'Invalid username or PIN.' }, { status: 401 });
  }

  const valid = await bcrypt.compare(String(pin), user.pinHash);
  if (!valid) {
    return NextResponse.json({ error: 'Invalid username or PIN.' }, { status: 401 });
  }

  setSessionCookie(user.id, user.role);
  return NextResponse.json({
    user: { id: user.id, name: user.name, username: user.username, email: user.email, role: user.role },
  });
}
