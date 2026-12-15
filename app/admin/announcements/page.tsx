import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AdminAnnouncementsManager } from '@/components/AdminAnnouncementsManager';
import { AdminPageFallback } from '@/components/AdminPageFallback';
import { AdminShell } from '@/components/AdminShell';
import { requireAdminPageSession } from '@/lib/admin-page';
import { listAnnouncements } from '@/lib/church-data';

export const metadata: Metadata = {
  title: 'Kelola Pengumuman',
  description: 'Manajemen pengumuman jemaat Gereja Imanuel Kota Gorontalo.',
};

async function AdminAnnouncementsContent() {
  const admin = await requireAdminPageSession();
  const announcements = await listAnnouncements({ status: 'semua' });

  return (
    <AdminShell
      admin={admin}
      eyebrow="MODUL PENGUMUMAN • STATUS OTOMATIS WITA"
      title="Kelola Pengumuman"
    >
      <AdminAnnouncementsManager initialAnnouncements={announcements} />
    </AdminShell>
  );
}

export default function AdminAnnouncementsPage() {
  return (
    <Suspense fallback={<AdminPageFallback label="Memuat daftar pengumuman..." />}>
      <AdminAnnouncementsContent />
    </Suspense>
  );
}
