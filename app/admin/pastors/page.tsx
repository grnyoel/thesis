import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AdminPageFallback } from '@/components/AdminPageFallback';
import { AdminPastorsManager } from '@/components/AdminPastorsManager';
import { AdminShell } from '@/components/AdminShell';
import { requireAdminPageSession } from '@/lib/admin-page';
import { listPastors } from '@/lib/church-data';

export const metadata: Metadata = {
  title: 'Data Pendeta',
  description: 'Manajemen daftar pendeta Gereja Imanuel Kota Gorontalo.',
};

async function AdminPastorsContent() {
  const admin = await requireAdminPageSession();
  const pastors = await listPastors();

  return (
    <AdminShell
      admin={admin}
      eyebrow="MODUL PENDETA • PASTORS"
      title="Data Pendeta"
    >
      <AdminPastorsManager initialPastors={pastors} />
    </AdminShell>
  );
}

export default function AdminPastorsPage() {
  return (
    <Suspense fallback={<AdminPageFallback label="Memuat daftar pendeta..." />}>
      <AdminPastorsContent />
    </Suspense>
  );
}
