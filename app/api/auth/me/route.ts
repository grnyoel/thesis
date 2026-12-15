import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/api-helpers';

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;
  return NextResponse.json({ user: auth.admin }, { status: 200 });
}
