import { NextRequest, NextResponse } from 'next/server';
import { jsonError, parseJsonBody, requireAdminSession } from '@/lib/api-helpers';
import { createChurchEvent, listChurchEvents } from '@/lib/church-data';
import { validateEventPayload } from '@/lib/validation';

export async function GET(request: NextRequest) {
  const statusParam = request.nextUrl.searchParams.get('status');
  const filter =
    statusParam === 'mendatang' || statusParam === 'selesai' || statusParam === 'semua'
      ? statusParam
      : 'semua';

  try {
    const events = await listChurchEvents({ filter });
    return NextResponse.json({ data: events }, { status: 200 });
  } catch {
    return jsonError('Gagal memuat kegiatan gereja.', 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const validation = validateEventPayload(parsed.data);
  if (!validation.ok) return jsonError(validation.error, 400);

  try {
    const created = await createChurchEvent(validation.data);
    return NextResponse.json({ data: created }, { status: 201 });
  } catch {
    return jsonError('Gagal menambahkan kegiatan gereja.', 500);
  }
}
