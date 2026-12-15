import { SignJWT, jwtVerify } from 'jose';
import type { AdminSessionUser } from './types';

export const ADMIN_COOKIE_NAME = 'imanuel_admin_session';
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 24;

function getJwtSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET belum dikonfigurasi dengan benar.');
  }
  return new TextEncoder().encode(secret);
}

export async function signAdminToken(user: AdminSessionUser): Promise<string> {
  return new SignJWT({
    sub: String(user.id),
    username: user.username,
    email: user.email,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${ADMIN_SESSION_TTL_SECONDS}s`)
    .sign(getJwtSecretKey());
}

export async function verifyAdminToken(token: string): Promise<AdminSessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey(), {
      algorithms: ['HS256'],
    });
    const id = Number(payload.sub);
    const username = typeof payload.username === 'string' ? payload.username : '';
    const email = typeof payload.email === 'string' ? payload.email : '';

    if (!Number.isSafeInteger(id) || id <= 0 || !username) {
      return null;
    }

    return { id, username, email };
  } catch {
    return null;
  }
}
