import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { AssistantChat } from '@/components/AssistantChat';
import { PublicShell } from '@/components/PublicShell';
import { getPublicShellData } from '@/lib/shell-data';

export const metadata: Metadata = {
  title: 'Imanuel AI Assistant',
  description:
    'Asisten digital berbasis teks Gereja Imanuel Kota Gorontalo untuk informasi jadwal ibadah, pelayanan, pengumuman, kegiatan, serta keagamaan Kristen dan Alkitab.',
};

function AssistantLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-xl"
    >
      <div className="border-b border-primary pb-gutter-xs flex justify-between font-label text-label-sm uppercase text-on-surface-variant">
        <span>KOTA GORONTALO</span>
        <span>Memuat Imanuel AI Assistant...</span>
      </div>
      <div className="h-44 bg-surface-container-low border border-outline-variant p-gutter-lg flex items-center justify-center">
        <p className="font-body text-body-md text-on-surface-variant">
          Menyiapkan ruang percakapan Imanuel AI Assistant...
        </p>
      </div>
    </div>
  );
}

async function AssistantContent() {
  await connection();
  const shellData = await getPublicShellData();

  return (
    <PublicShell
      profile={shellData.profile}
      sundaySchedule={shellData.sundaySchedule}
      todayDisplay={shellData.todayDisplay}
    >
      <AssistantChat />
    </PublicShell>
  );
}

export default function AssistantPage() {
  return (
    <Suspense fallback={<AssistantLoadingFallback />}>
      <AssistantContent />
    </Suspense>
  );
}
