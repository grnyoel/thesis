import { NextRequest, NextResponse } from 'next/server';
import { jsonError, parseJsonBody, requireAdminSession } from '@/lib/api-helpers';
import { createWorshipSchedule, listWorshipSchedules } from '@/lib/church-data';
import { validateSchedulePayload } from '@/lib/validation';

export async function GET(request: NextRequest) {
  const scope = request.nextUrl.searchParams.get('scope');
  const hari = request.nextUrl.searchParams.get('hari') ?? undefined;

  if (scope === 'admin') {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;
  }

  try {
    const schedules = await listWorshipSchedules({
      activeOnly: scope !== 'admin',
      hari,
    });
    return NextResponse.json({ data: schedules }, { status: 200 });
  } catch {
    return jsonError('Gagal memuat jadwal ibadah.', 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const validation = validateSchedulePayload(parsed.data);
  if (!validation.ok) {
    return jsonError(validation.error, 400);
  }

  try {
    const created = await createWorshipSchedule(validation.data);
    return NextResponse.json({ data: created }, { status: 201 });
  } catch {
    return jsonError('Gagal menambahkan jadwal ibadah.', 500);
  }
}
