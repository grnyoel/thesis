import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AdminEventsManager } from '@/components/AdminEventsManager';
import { AdminPageFallback } from '@/components/AdminPageFallback';
import { AdminShell } from '@/components/AdminShell';
import { requireAdminPageSession } from '@/lib/admin-page';
import { listChurchEvents } from '@/lib/church-data';

export const metadata: Metadata = {
  title: 'Kelola Kegiatan',
  description: 'Manajemen agenda kegiatan Gereja Imanuel Kota Gorontalo.',
};

async function AdminEventsContent() {
  const admin = await requireAdminPageSession();
  const events = await listChurchEvents({ filter: 'semua' });

  return (
    <AdminShell
      admin={admin}
      eyebrow="MODUL KEGIATAN • CHURCH_EVENTS"
      title="Kelola Kegiatan Gereja"
    >
      <AdminEventsManager initialEvents={events} />
    </AdminShell>
  );
}

export default function AdminEventsPage() {
  return (
    <Suspense fallback={<AdminPageFallback label="Memuat daftar kegiatan..." />}>
      <AdminEventsContent />
    </Suspense>
  );
}
