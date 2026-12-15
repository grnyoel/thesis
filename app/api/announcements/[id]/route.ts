import { NextRequest, NextResponse } from 'next/server';
import { jsonError, parseJsonBody, requireAdminSession } from '@/lib/api-helpers';
import { deleteAnnouncement, updateAnnouncement } from '@/lib/church-data';
import { parsePositiveId, validateAnnouncementPayload } from '@/lib/validation';

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const id = parsePositiveId(rawId);
  if (!id) return jsonError('ID pengumuman tidak valid.', 400);

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const validation = validateAnnouncementPayload(parsed.data);
  if (!validation.ok) return jsonError(validation.error, 400);

  try {
    const updated = await updateAnnouncement(id, validation.data);
    if (!updated) return jsonError('Pengumuman tidak ditemukan.', 404);
    return NextResponse.json({ data: updated }, { status: 200 });
  } catch {
    return jsonError('Gagal memperbarui pengumuman.', 500);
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
  if (!id) return jsonError('ID pengumuman tidak valid.', 400);

  try {
    const deleted = await deleteAnnouncement(id);
    if (!deleted) return jsonError('Pengumuman tidak ditemukan.', 404);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch {
    return jsonError('Gagal menghapus pengumuman.', 500);
  }
}
