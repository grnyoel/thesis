import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { KegiatanView } from '@/components/KegiatanView';
import { PublicShell } from '@/components/PublicShell';
import { listChurchEvents } from '@/lib/church-data';
import { getPublicShellData } from '@/lib/shell-data';

export const metadata: Metadata = {
  title: 'Kegiatan Gereja',
  description:
    'Kalender program, agenda kegiatan mendatang, dan riwayat kegiatan Gereja Imanuel Kota Gorontalo.',
};

function KegiatanLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-xl"
    >
      <div className="border-b border-primary pb-gutter-xs flex justify-between font-label text-label-sm uppercase text-on-surface-variant">
        <span>KOTA GORONTALO</span>
        <span>Memuat Kegiatan Gereja...</span>
      </div>
      <div className="h-44 bg-surface-container-low border border-outline-variant p-gutter-lg flex items-center justify-center">
        <p className="font-body text-body-md text-on-surface-variant">
          Sedang mengambil kalender kegiatan Gereja Imanuel...
        </p>
      </div>
    </div>
  );
}

async function KegiatanContent() {
  await connection();

  const [shellData, events] = await Promise.all([
    getPublicShellData(),
    listChurchEvents({ filter: 'semua' }),
  ]);

  return (
    <PublicShell
      profile={shellData.profile}
      sundaySchedule={shellData.sundaySchedule}
      todayDisplay={shellData.todayDisplay}
    >
      <KegiatanView events={events} />

      <p className="font-body text-body-sm text-on-surface-variant">
        Catatan sistem: Kegiatan yang telah melewati tanggal selesai otomatis ditandai sebagai status Selesai berdasarkan waktu WITA.
      </p>
    </PublicShell>
  );
}

export default function KegiatanPage() {
  return (
    <Suspense fallback={<KegiatanLoadingFallback />}>
      <KegiatanContent />
    </Suspense>
  );
}
