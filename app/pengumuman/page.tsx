import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { PengumumanView } from '@/components/PengumumanView';
import { PublicShell } from '@/components/PublicShell';
import { listAnnouncements } from '@/lib/church-data';
import { getPublicShellData } from '@/lib/shell-data';

export const metadata: Metadata = {
  title: 'Pengumuman',
  description:
    'Papan warta pengumuman aktif dan arsip Gereja Imanuel Kota Gorontalo.',
};

function PengumumanLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-xl"
    >
      <div className="border-b border-primary pb-gutter-xs flex justify-between font-label text-label-sm uppercase text-on-surface-variant">
        <span>KOTA GORONTALO</span>
        <span>Memuat Pengumuman...</span>
      </div>
      <div className="h-44 bg-surface-container-low border border-outline-variant p-gutter-lg flex items-center justify-center">
        <p className="font-body text-body-md text-on-surface-variant">
          Sedang mengambil pengumuman aktif dan arsip jemaat...
        </p>
      </div>
    </div>
  );
}

async function PengumumanContent() {
  await connection();

  const [shellData, announcements] = await Promise.all([
    getPublicShellData(),
    listAnnouncements({ status: 'semua' }),
  ]);

  return (
    <PublicShell
      profile={shellData.profile}
      sundaySchedule={shellData.sundaySchedule}
      todayDisplay={shellData.todayDisplay}
    >
      <PengumumanView announcements={announcements} />

      {/* Archive Rule Notice */}
      <section className="border-t border-primary pt-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <p className="font-body text-body-sm text-on-surface-variant">
          Catatan sistem: Pengumuman yang telah melewati tanggal berakhir otomatis dipindahkan ke status Arsip.
        </p>
        <Link
          href="/assistant"
          className="min-h-[44px] inline-flex items-center font-label text-label-sm uppercase underline underline-offset-4 text-on-surface hover:bg-primary hover:text-on-primary px-gutter-xs transition-colors duration-150"
        >
          Tanyakan Ringkasan ke AI Assistant →
        </Link>
      </section>
    </PublicShell>
  );
}

export default function PengumumanPage() {
  return (
    <Suspense fallback={<PengumumanLoadingFallback />}>
      <PengumumanContent />
    </Suspense>
  );
}
