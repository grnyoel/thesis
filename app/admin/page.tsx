import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { AdminShell } from '@/components/AdminShell';
import { getSessionAdmin } from '@/lib/auth';
import {
  getChurchProfile,
  listAnnouncements,
  listChurchEvents,
  listWeeklyServices,
  listWorshipSchedules,
} from '@/lib/church-data';
import {
  formatRentangTanggal,
  formatTanggalIndonesia,
  WITA_TIMEZONE,
} from '@/lib/wita';

export const metadata: Metadata = {
  title: 'Dashboard Admin',
  description:
    'Ringkasan operasional data gereja dan status sinkronisasi Imanuel AI Assistant.',
};

interface ActivityItem {
  id: string;
  title: string;
  subtitle: string;
  updatedAt: string;
}

function formatWitaTimestamp(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return '';

  const datePart = new Intl.DateTimeFormat('id-ID', {
    timeZone: WITA_TIMEZONE,
    day: '2-digit',
    month: 'short',
  }).format(date);
  const timePart = new Intl.DateTimeFormat('id-ID', {
    timeZone: WITA_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
    .format(date)
    .replace(':', '.');

  return `${datePart}, ${timePart} WITA`;
}

function AdminDashboardFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen max-w-5xl mx-auto px-gutter-md py-section flex flex-col justify-center"
    >
      <div className="border-4 border-double border-primary bg-surface-container-low p-gutter-xl">
        <p className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant">
          PANEL ADMIN
        </p>
        <p className="font-body text-body-md text-on-surface mt-gutter-sm">
          Sedang memverifikasi sesi dan memuat ringkasan data gereja...
        </p>
      </div>
    </div>
  );
}

async function AdminDashboardContent() {
  await connection();

  const admin = await getSessionAdmin();
  if (!admin) {
    redirect('/admin/login');
  }

  const [profile, schedules, services, announcements, events] = await Promise.all([
    getChurchProfile(),
    listWorshipSchedules({ activeOnly: false }),
    listWeeklyServices(),
    listAnnouncements({ status: 'semua' }),
    listChurchEvents({ filter: 'semua' }),
  ]);

  const activeSchedules = schedules.filter((s) => s.status === 'aktif');
  const scheduleDays = Array.from(new Set(activeSchedules.map((s) => s.hari))).join(', ');
  const latestService = services[0] ?? null;

  const activeAnnouncements = announcements.filter(
    (a) => a.effective_status === 'aktif'
  );
  const archivedAnnouncements = announcements.filter(
    (a) => a.effective_status === 'arsip'
  );

  const upcomingEvents = events.filter((e) => e.effective_status !== 'selesai');
  const completedEvents = events.filter((e) => e.effective_status === 'selesai');

  const recentUpdates: ActivityItem[] = [];

  if (profile) {
    recentUpdates.push({
      id: `profile-${profile.id}`,
      title: `Profil Gereja: ${profile.nama_gereja}`,
      subtitle: `Pendeta: ${profile.nama_pendeta}`,
      updatedAt: profile.updated_at,
    });
  }
  if (latestService) {
    recentUpdates.push({
      id: `service-${latestService.id}`,
      title: `Pelayanan Mingguan (${formatTanggalIndonesia(latestService.tanggal_ibadah, { style: 'short' })})`,
      subtitle: `Tema: ${latestService.tema_ibadah} • ${latestService.pelayan_firman}`,
      updatedAt: latestService.updated_at,
    });
  }
  if (announcements[0]) {
    const a = announcements[0];
    recentUpdates.push({
      id: `announcement-${a.id}`,
      title: `Pengumuman: ${a.judul}`,
      subtitle: `Periode: ${formatRentangTanggal(a.tanggal_mulai, a.tanggal_berakhir)}`,
      updatedAt: a.updated_at,
    });
  }
  if (events[0]) {
    const ev = events[0];
    recentUpdates.push({
      id: `event-${ev.id}`,
      title: `Kegiatan: ${ev.nama_kegiatan}`,
      subtitle: `${ev.lokasi} • ${formatRentangTanggal(ev.tanggal_mulai, ev.tanggal_selesai)}`,
      updatedAt: ev.updated_at,
    });
  }

  recentUpdates.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return (
    <AdminShell
      admin={admin}
      eyebrow="RINGKASAN OPERASIONAL • ZONA WAKTU WITA"
      title="Dashboard Admin"
    >
      {/* Glanceable Metrics Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
        <article className="bg-surface-container-low border-4 border-double border-primary p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase text-on-surface-variant">
            Jadwal Ibadah Aktif
          </span>
          <span className="font-display text-display-md text-on-surface tabular-nums">
            {activeSchedules.length}
          </span>
          <span className="font-body text-body-sm text-on-surface-variant">
            {scheduleDays || 'Belum ada jadwal aktif'}
          </span>
        </article>

        <article className="bg-surface border border-primary p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase text-on-surface-variant">
            Pelayanan Mingguan
          </span>
          <span className="font-display text-display-md text-on-surface tabular-nums">
            {services.length}
          </span>
          <span className="font-body text-body-sm text-success uppercase">
            {latestService
              ? `Terbaru: ${formatTanggalIndonesia(latestService.tanggal_ibadah, { style: 'short' })}`
              : 'Belum ada data'}
          </span>
        </article>

        <article className="bg-surface border border-primary p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase text-on-surface-variant">
            Pengumuman Aktif
          </span>
          <span className="font-display text-display-md text-on-surface tabular-nums">
            {activeAnnouncements.length}
          </span>
          <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
            {archivedAnnouncements.length} Pengumuman di Arsip
          </span>
        </article>

        <article className="bg-surface border border-primary p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase text-on-surface-variant">
            Kegiatan Terjadwal
          </span>
          <span className="font-display text-display-md text-on-surface tabular-nums">
            {upcomingEvents.length}
          </span>
          <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
            {completedEvents.length} Kegiatan Selesai
          </span>
        </article>
      </section>

      {/* Two-column Overview: Database Grounding & Recent Updates */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        <div className="lg:col-span-7 border border-primary bg-surface p-gutter-lg flex flex-col gap-gutter-md min-w-0">
          <div className="border-b-2 border-primary pb-gutter-xs flex flex-wrap items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-surface">
              Pembaruan Data Terbaru
            </h2>
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Database
            </span>
          </div>

          {recentUpdates.length === 0 ? (
            <div className="border border-dashed border-outline p-gutter-md bg-surface-container-low">
              <p className="font-body text-body-sm text-on-surface-variant">
                Belum ada catatan data gereja di database.
              </p>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-outline-variant font-body text-body-md">
              {recentUpdates.map((item) => (
                <div
                  key={item.id}
                  className="py-gutter-sm flex flex-wrap justify-between gap-gutter-sm"
                >
                  <div className="min-w-0">
                    <span className="font-medium text-on-surface block">
                      {item.title}
                    </span>
                    <span className="text-body-sm text-on-surface-variant block">
                      {item.subtitle}
                    </span>
                  </div>
                  <span className="font-label text-label-sm uppercase text-on-surface-variant tabular-nums shrink-0">
                    {formatWitaTimestamp(item.updatedAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <aside className="lg:col-span-5 bg-surface-container-low border-4 border-double border-primary p-gutter-lg flex flex-col justify-between gap-gutter-md min-w-0">
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md uppercase tracking-widest text-on-surface border-b border-primary pb-gutter-xs">
              Sinkronisasi Imanuel AI
            </span>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Setiap pembaruan pada Profil, Jadwal Ibadah, Pelayanan Mingguan, Pengumuman, dan Kegiatan langsung menjadi sumber jawaban resmi bagi Imanuel AI Assistant.
            </p>
          </div>

          <div className="flex flex-wrap gap-gutter-sm">
            <Link
              href="/admin/services"
              className="min-h-[44px] inline-flex items-center justify-center px-gutter-md py-gutter-sm bg-primary text-on-primary border border-primary font-label text-label-sm uppercase hover:bg-surface hover:text-on-surface transition-colors duration-150"
            >
              Perbarui Pelayanan Minggu Ini
            </Link>
            <Link
              href="/admin/announcements"
              className="min-h-[44px] inline-flex items-center justify-center px-gutter-md py-gutter-sm bg-surface text-on-surface border border-primary font-label text-label-sm uppercase hover:bg-primary hover:text-on-primary transition-colors duration-150"
            >
              Buat Pengumuman
            </Link>
            <Link
              href="/assistant"
              className="min-h-[44px] inline-flex items-center justify-center px-gutter-md py-gutter-sm bg-surface text-on-surface border border-primary font-label text-label-sm uppercase hover:bg-primary hover:text-on-primary transition-colors duration-150"
            >
              Uji Imanuel AI →
            </Link>
          </div>
        </aside>
      </section>
    </AdminShell>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<AdminDashboardFallback />}>
      <AdminDashboardContent />
    </Suspense>
  );
}
