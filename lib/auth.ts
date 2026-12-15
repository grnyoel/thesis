import 'server-only';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import type { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_TTL_SECONDS,
  verifyAdminToken,
} from './jwt';
import { getSupabaseServerClient } from './supabase';
import type { AdminRecord, AdminSessionUser } from './types';

export async function authenticateAdmin(
  identifier: string,
  password: string
): Promise<AdminSessionUser | null> {
  const cleanIdentifier = identifier.trim();
  if (!cleanIdentifier || !password) return null;

  const supabase = getSupabaseServerClient();
  const column = cleanIdentifier.includes('@') ? 'email' : 'username';

  const { data, error } = await supabase
    .from('admins')
    .select('id, username, email, password_hash, is_active')
    .ilike(column, cleanIdentifier)
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;

  const admin = data as Pick<
    AdminRecord,
    'id' | 'username' | 'email' | 'password_hash' | 'is_active'
  >;

  if (!admin.is_active) return null;

  const matched = await bcrypt.compare(password, admin.password_hash);
  if (!matched) return null;

  return {
    id: admin.id,
    username: admin.username,
    email: admin.email,
  };
}

export async function getSessionAdmin(): Promise<AdminSessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;

  const sessionUser = await verifyAdminToken(token);
  if (!sessionUser) return null;

  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('admins')
    .select('id, username, email, is_active')
    .eq('id', sessionUser.id)
    .eq('is_active', true)
    .maybeSingle();

  if (error || !data) return null;

  return {
    id: data.id,
    username: data.username,
    email: data.email,
  };
}

export function attachSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: ADMIN_SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}
