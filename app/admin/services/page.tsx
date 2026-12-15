import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AdminPageFallback } from '@/components/AdminPageFallback';
import { AdminServicesManager } from '@/components/AdminServicesManager';
import { AdminShell } from '@/components/AdminShell';
import { requireAdminPageSession } from '@/lib/admin-page';
import { listWeeklyServices } from '@/lib/church-data';

export const metadata: Metadata = {
  title: 'Kelola Pelayanan Mingguan',
  description: 'Manajemen pelayanan mingguan terkonfirmasi Gereja Imanuel Kota Gorontalo.',
};

async function AdminServicesContent() {
  const admin = await requireAdminPageSession();
  const services = await listWeeklyServices();

  return (
    <AdminShell
      admin={admin}
      eyebrow="MODUL PELAYANAN TERKONFIRMASI • WEEKLY_SERVICES"
      title="Kelola Pelayanan Mingguan"
    >
      <AdminServicesManager initialServices={services} />
    </AdminShell>
  );
}

export default function AdminServicesPage() {
  return (
    <Suspense fallback={<AdminPageFallback label="Memuat data pelayanan mingguan..." />}>
      <AdminServicesContent />
    </Suspense>
  );
}
