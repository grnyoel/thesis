import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { JadwalFilterView } from '@/components/JadwalFilterView';
import { PublicShell } from '@/components/PublicShell';
import { listWorshipSchedules } from '@/lib/church-data';
import { getPublicShellData } from '@/lib/shell-data';

export const metadata: Metadata = {
  title: 'Jadwal Ibadah',
  description:
    'Daftar lengkap jadwal ibadah aktif Gereja Imanuel Kota Gorontalo dalam zona waktu WITA.',
};

function JadwalLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-xl"
    >
      <div className="border-b border-primary pb-gutter-xs flex justify-between font-label text-label-sm uppercase text-on-surface-variant">
        <span>KOTA GORONTALO</span>
        <span>Memuat Jadwal Ibadah...</span>
      </div>
      <div className="h-44 bg-surface-container-low border border-outline-variant p-gutter-lg flex items-center justify-center">
        <p className="font-body text-body-md text-on-surface-variant">
          Sedang mengambil jadwal ibadah aktif dari basis data gereja...
        </p>
      </div>
    </div>
  );
}

async function JadwalContent() {
  await connection();

  const [shellData, schedules] = await Promise.all([
    getPublicShellData(),
    listWorshipSchedules({ activeOnly: true }),
  ]);

  return (
    <PublicShell
      profile={shellData.profile}
      sundaySchedule={shellData.sundaySchedule}
      todayDisplay={shellData.todayDisplay}
    >
      <JadwalFilterView schedules={schedules} />

      {/* Note & AI CTA */}
      <section className="bg-surface-container-low border-4 border-double border-primary p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs max-w-prose min-w-0">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Butuh informasi jadwal khusus atau lokasi ruang ibadah?
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Tanyakan langsung kepada Immanuel AI Assistant untuk jawaban cepat berdasarkan jadwal aktif di database gereja.
          </p>
        </div>
        <Link
          href="/assistant"
          className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm bg-primary text-on-primary border border-primary font-label text-label-lg uppercase tracking-wider hover:bg-surface hover:text-on-surface transition-colors duration-150"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden="true"
          >
            <path d="M4 5h16v11H8l-4 4V5z" />
            <path d="M8 10h8M8 13h5" />
          </svg>
          <span>Tanya AI Assistant</span>
        </Link>
      </section>
    </PublicShell>
  );
}

export default function JadwalPage() {
  return (
    <Suspense fallback={<JadwalLoadingFallback />}>
      <JadwalContent />
    </Suspense>
  );
}
