import { NextRequest, NextResponse } from 'next/server';
import { jsonError, parseJsonBody, requireAdminSession } from '@/lib/api-helpers';
import { deleteWeeklyService, updateWeeklyService } from '@/lib/church-data';
import { parsePositiveId, validateWeeklyServicePayload } from '@/lib/validation';

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const id = parsePositiveId(rawId);
  if (!id) return jsonError('ID pelayanan tidak valid.', 400);

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const validation = validateWeeklyServicePayload(parsed.data);
  if (!validation.ok) return jsonError(validation.error, 400);

  try {
    const updated = await updateWeeklyService(id, validation.data);
    if (!updated) return jsonError('Data pelayanan tidak ditemukan.', 404);
    return NextResponse.json({ data: updated }, { status: 200 });
  } catch {
    return jsonError('Gagal memperbarui data pelayanan.', 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const id = parsePositiveId(rawId);
  if (!id) return jsonError('ID pelayanan tidak valid.', 400);

  try {
    const deleted = await deleteWeeklyService(id);
    if (!deleted) return jsonError('Data pelayanan tidak ditemukan.', 404);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch {
    return jsonError('Gagal menghapus data pelayanan.', 500);
  }
}
