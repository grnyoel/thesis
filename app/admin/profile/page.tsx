import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AdminPageFallback } from '@/components/AdminPageFallback';
import { AdminProfileForm } from '@/components/AdminProfileForm';
import { AdminShell } from '@/components/AdminShell';
import { requireAdminPageSession } from '@/lib/admin-page';
import { getChurchProfile } from '@/lib/church-data';

export const metadata: Metadata = {
  title: 'Kelola Profil Gereja',
  description: 'Pengelolaan satu profil aktif Gereja Imanuel Kota Gorontalo.',
};

async function AdminProfileContent() {
  const admin = await requireAdminPageSession();
  const profile = await getChurchProfile();

  return (
    <AdminShell
      admin={admin}
      eyebrow="SATU PROFIL AKTIF"
      title="Kelola Profil Gereja"
    >
      <AdminProfileForm initialProfile={profile} />
    </AdminShell>
  );
}

export default function AdminProfilePage() {
  return (
    <Suspense fallback={<AdminPageFallback label="Memuat profil gereja..." />}>
      <AdminProfileContent />
    </Suspense>
  );
}
