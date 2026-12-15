import { NextRequest, NextResponse } from 'next/server';
import { jsonError, parseJsonBody, requireAdminSession } from '@/lib/api-helpers';
import { deletePastor, updatePastor } from '@/lib/church-data';
import { parsePositiveId, validatePastorPayload } from '@/lib/validation';

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const id = parsePositiveId(rawId);
  if (!id) return jsonError('ID pendeta tidak valid.', 400);

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const validation = validatePastorPayload(parsed.data);
  if (!validation.ok) return jsonError(validation.error, 400);

  try {
    const updated = await updatePastor(id, validation.data);
    if (!updated) return jsonError('Data pendeta tidak ditemukan.', 404);
    return NextResponse.json({ data: updated }, { status: 200 });
  } catch {
    return jsonError('Gagal memperbarui data pendeta.', 500);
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
  if (!id) return jsonError('ID pendeta tidak valid.', 400);

  try {
    const deleted = await deletePastor(id);
    if (!deleted) return jsonError('Data pendeta tidak ditemukan.', 404);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch {
    return jsonError('Gagal menghapus data pendeta.', 500);
  }
}
