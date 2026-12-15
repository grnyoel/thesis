import { NextRequest, NextResponse } from 'next/server';
import { jsonError, parseJsonBody, requireAdminSession } from '@/lib/api-helpers';
import { deleteChurchEvent, updateChurchEvent } from '@/lib/church-data';
import { parsePositiveId, validateEventPayload } from '@/lib/validation';

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const id = parsePositiveId(rawId);
  if (!id) return jsonError('ID kegiatan tidak valid.', 400);

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const validation = validateEventPayload(parsed.data);
  if (!validation.ok) return jsonError(validation.error, 400);

  try {
    const updated = await updateChurchEvent(id, validation.data);
    if (!updated) return jsonError('Kegiatan gereja tidak ditemukan.', 404);
    return NextResponse.json({ data: updated }, { status: 200 });
  } catch {
    return jsonError('Gagal memperbarui kegiatan gereja.', 500);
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
  if (!id) return jsonError('ID kegiatan tidak valid.', 400);

  try {
    const deleted = await deleteChurchEvent(id);
    if (!deleted) return jsonError('Kegiatan gereja tidak ditemukan.', 404);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch {
    return jsonError('Gagal menghapus kegiatan gereja.', 500);
  }
}
