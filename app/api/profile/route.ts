import { NextResponse } from 'next/server';
import { jsonError, parseJsonBody, requireAdminSession } from '@/lib/api-helpers';
import { getChurchProfile, upsertChurchProfile } from '@/lib/church-data';
import { validateProfilePayload } from '@/lib/validation';

export async function GET() {
  try {
    const profile = await getChurchProfile();
    if (!profile) {
      return jsonError('Profil gereja belum tersedia.', 404);
    }
    return NextResponse.json({ data: profile }, { status: 200 });
  } catch {
    return jsonError('Gagal memuat profil gereja.', 500);
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const validation = validateProfilePayload(parsed.data);
  if (!validation.ok) {
    return jsonError(validation.error, 400);
  }

  try {
    const updated = await upsertChurchProfile(validation.data);
    return NextResponse.json({ data: updated }, { status: 200 });
  } catch {
    return jsonError('Gagal memperbarui profil gereja.', 500);
  }
}
