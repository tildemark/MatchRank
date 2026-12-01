import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function PATCH(req: NextRequest) {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (me.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json();
  const { userId, role, resetPin } = body;
  if (!userId) return NextResponse.json({ error: 'userId is required' }, { status: 400 });

  const data: Record<string, unknown> = {};
  if (role === 'USER' || role === 'ADMIN') data.role = role;
  if (resetPin && String(resetPin).length >= 4) {
    data.pinHash = await bcrypt.hash(String(resetPin), 10);
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data,
    select: { id: true, name: true, username: true, role: true },
  });

  return NextResponse.json({ user });
}
