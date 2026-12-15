import { NextRequest, NextResponse } from 'next/server';
import { jsonError, parseJsonBody, requireAdminSession } from '@/lib/api-helpers';
import { createAnnouncement, listAnnouncements } from '@/lib/church-data';
import { validateAnnouncementPayload } from '@/lib/validation';

export async function GET(request: NextRequest) {
  const statusParam = request.nextUrl.searchParams.get('status');
  const status =
    statusParam === 'aktif' || statusParam === 'arsip' || statusParam === 'semua'
      ? statusParam
      : 'semua';

  try {
    const announcements = await listAnnouncements({ status });
    return NextResponse.json({ data: announcements }, { status: 200 });
  } catch {
    return jsonError('Gagal memuat pengumuman.', 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const validation = validateAnnouncementPayload(parsed.data);
  if (!validation.ok) return jsonError(validation.error, 400);

  try {
    const created = await createAnnouncement(validation.data);
    return NextResponse.json({ data: created }, { status: 201 });
  } catch {
    return jsonError('Gagal menambahkan pengumuman.', 500);
  }
}
