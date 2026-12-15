import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AdminPageFallback } from '@/components/AdminPageFallback';
import { AdminSchedulesManager } from '@/components/AdminSchedulesManager';
import { AdminShell } from '@/components/AdminShell';
import { requireAdminPageSession } from '@/lib/admin-page';
import { listWorshipSchedules } from '@/lib/church-data';

export const metadata: Metadata = {
  title: 'Kelola Jadwal Ibadah',
  description: 'Manajemen jadwal ibadah Gereja Imanuel Kota Gorontalo.',
};

async function AdminSchedulesContent() {
  const admin = await requireAdminPageSession();
  const schedules = await listWorshipSchedules({ activeOnly: false });

  return (
    <AdminShell
      admin={admin}
      eyebrow="MODUL JADWAL • WORSHIP_SCHEDULES"
      title="Kelola Jadwal Ibadah"
    >
      <AdminSchedulesManager initialSchedules={schedules} />
    </AdminShell>
  );
}

export default function AdminSchedulesPage() {
  return (
    <Suspense fallback={<AdminPageFallback label="Memuat jadwal ibadah..." />}>
      <AdminSchedulesContent />
    </Suspense>
  );
}
