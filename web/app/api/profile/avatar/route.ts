import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

const MAX_BYTES = 1024 * 1024; // 1 MB
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

export async function POST(req: NextRequest) {
  const me = await getSessionUser();
  if (!me) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const contentType = req.headers.get('content-type') || '';
  let avatarUrl: string | null = null;

  if (contentType.includes('multipart/form-data')) {
    const formData = await req.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Image file is required.' }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: 'Only PNG, JPEG, WebP, or GIF images are allowed.' }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: 'Image must be 1 MB or smaller.' }, { status: 400 });
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    avatarUrl = `data:${file.type};base64,${buffer.toString('base64')}`;
  } else {
    const body = await req.json();
    const incoming = typeof body?.avatarUrl === 'string' ? body.avatarUrl.trim() : '';
    if (!incoming || (!incoming.startsWith('data:image/') && !incoming.startsWith('https://'))) {
      return NextResponse.json({ error: 'Valid image data URL or https URL is required.' }, { status: 400 });
    }
    if (incoming.length > MAX_BYTES * 1.4) {
      return NextResponse.json({ error: 'Image payload is too large.' }, { status: 400 });
    }
    avatarUrl = incoming;
  }

  const user = await prisma.user.update({
    where: { id: me.id },
    data: { avatarUrl },
    select: { id: true, name: true, username: true, role: true, avatarUrl: true },
  });

  return NextResponse.json({ user });
}
