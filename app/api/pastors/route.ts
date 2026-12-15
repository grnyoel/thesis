import { NextResponse } from 'next/server';
import { jsonError, parseJsonBody, requireAdminSession } from '@/lib/api-helpers';
import { createPastor, listPastors } from '@/lib/church-data';
import { validatePastorPayload } from '@/lib/validation';

export async function GET() {
  try {
    const pastors = await listPastors();
    return NextResponse.json({ data: pastors }, { status: 200 });
  } catch {
    return jsonError('Gagal memuat daftar pendeta gereja.', 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const validation = validatePastorPayload(parsed.data);
  if (!validation.ok) {
    return jsonError(validation.error, 400);
  }

  try {
    const created = await createPastor(validation.data);
    return NextResponse.json({ data: created }, { status: 201 });
  } catch {
    return jsonError('Gagal menambahkan data pendeta.', 500);
  }
}
