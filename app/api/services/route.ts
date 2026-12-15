import { NextRequest, NextResponse } from 'next/server';
import { jsonError, parseJsonBody, requireAdminSession } from '@/lib/api-helpers';
import { createWeeklyService, listWeeklyServices } from '@/lib/church-data';
import { validateWeeklyServicePayload } from '@/lib/validation';

export async function GET(request: NextRequest) {
  const limitParam = request.nextUrl.searchParams.get('limit');
  const limit = limitParam ? Number(limitParam) : undefined;

  try {
    const services = await listWeeklyServices({
      limit: limit && Number.isFinite(limit) && limit > 0 ? limit : undefined,
    });
    return NextResponse.json({ data: services }, { status: 200 });
  } catch {
    return jsonError('Gagal memuat data pelayanan mingguan.', 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const validation = validateWeeklyServicePayload(parsed.data);
  if (!validation.ok) return jsonError(validation.error, 400);

  try {
    const created = await createWeeklyService(validation.data);
    return NextResponse.json({ data: created }, { status: 201 });
  } catch {
    return jsonError('Gagal menambahkan pelayanan mingguan.', 500);
  }
}
