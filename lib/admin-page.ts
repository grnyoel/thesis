import 'server-only';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { getSessionAdmin } from './auth';
import type { AdminSessionUser } from './types';

export async function requireAdminPageSession(): Promise<AdminSessionUser> {
  await connection();
  const admin = await getSessionAdmin();
  if (!admin) {
    redirect('/admin/login');
  }
  return admin;
}
