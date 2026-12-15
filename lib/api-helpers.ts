import 'server-only';
import { NextResponse } from 'next/server';
import { getSessionAdmin } from './auth';
import type { AdminSessionUser } from './types';

export function jsonError(message: string, status = 400): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export async function parseJsonBody(
  request: Request
): Promise<{ ok: true; data: unknown } | { ok: false; response: NextResponse }> {
  try {
    const data = await request.json();
    return { ok: true, data };
  } catch {
    return { ok: false, response: jsonError('Body JSON tidak valid.', 400) };
  }
}

export async function requireAdminSession(): Promise<
  { ok: true; admin: AdminSessionUser } | { ok: false; response: NextResponse }
> {
  const admin = await getSessionAdmin();
  if (!admin) {
    return {
      ok: false,
      response: jsonError('Akses ditolak. Silakan login terlebih dahulu.', 401),
    };
  }
  return { ok: true, admin };
}
