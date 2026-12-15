import { NextResponse } from 'next/server';
import { attachSessionCookie, authenticateAdmin } from '@/lib/auth';
import { jsonError, parseJsonBody } from '@/lib/api-helpers';
import { signAdminToken } from '@/lib/jwt';

export async function POST(request: Request) {
  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.data as Record<string, unknown> | null;
  const identifier =
    typeof body?.identifier === 'string'
      ? body.identifier
      : typeof body?.username === 'string'
        ? body.username
        : typeof body?.email === 'string'
          ? body.email
          : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!identifier.trim() || !password) {
    return jsonError('Username atau email dan kata sandi wajib diisi.', 400);
  }

  try {
    const admin = await authenticateAdmin(identifier, password);
    if (!admin) {
      return jsonError('Username/email atau kata sandi salah.', 401);
    }

    const token = await signAdminToken(admin);
    const response = NextResponse.json({ user: admin }, { status: 200 });
    attachSessionCookie(response, token);
    return response;
  } catch {
    return jsonError('Terjadi kesalahan pada proses login.', 500);
  }
}
