import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { PublicShell } from '@/components/PublicShell';
import {
  listAnnouncements,
  listChurchEvents,
  listWeeklyServices,
  listWorshipSchedules,
} from '@/lib/church-data';
import { getPublicShellData } from '@/lib/shell-data';
import {
  formatJamWita,
  formatRentangTanggal,
  formatTanggalIndonesia,
} from '@/lib/wita';

const EVENT_STATUS_LABELS: Record<string, string> = {
  terjadwal: 'Terjadwal',
  mendatang: 'Mendatang',
  berlangsung: 'Berlangsung',
  selesai: 'Selesai',
};

function HomeLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-xl"
    >
      <div className="border-b border-primary pb-gutter-xs flex justify-between font-label text-label-sm uppercase text-on-surface-variant">
        <span>KOTA GORONTALO</span>
        <span>Memuat Portal Pelayanan...</span>
      </div>
      <div className="py-gutter-lg border-b-4 border-double border-primary text-center">
        <p className="font-display text-display-lg-mobile md:text-display-lg text-on-surface">
          GPIG Imanuel
        </p>
        <p className="font-body text-body-md text-on-surface-variant mt-gutter-xs">
          Sedang mengambil jadwal ibadah, pelayanan mingguan, pengumuman, dan agenda kegiatan...
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
        <div className="h-56 bg-surface-container-low border border-outline-variant p-gutter-md" />
        <div className="h-56 bg-surface-container-low border border-outline-variant p-gutter-md" />
        <div className="h-56 bg-surface-container-low border border-outline-variant p-gutter-md" />
      </div>
    </div>
  );
}

async function HomeContent() {
  await connection();

  const [shellData, schedules, weeklyServices, activeAnnouncements, upcomingEvents] =
    await Promise.all([
      getPublicShellData(),
      listWorshipSchedules({ activeOnly: true }),
      listWeeklyServices({ limit: 1 }),
      listAnnouncements({ status: 'aktif' }),
      listChurchEvents({ filter: 'mendatang' }),
    ]);

  const latestService = weeklyServices[0] ?? null;
  const almanacSchedules = schedules.slice(0, 4);
  const digestAnnouncements = activeAnnouncements.slice(0, 2);
  const digestEvents = upcomingEvents.slice(0, 2);
  const churchAddress =
    shellData.profile?.alamat?.trim() || 'Kota Gorontalo';

  return (
    <PublicShell
      profile={shellData.profile}
      sundaySchedule={shellData.sundaySchedule}
      todayDisplay={shellData.todayDisplay}
      isHome
    >
      {/* Front Band: 1 : 2.25 : 1 Broadsheet */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-y-gutter-lg md:gap-y-gutter-xl lg:gap-y-0 border-b-2 border-primary pb-gutter-xl">
        {/* Left Column: Pelayanan Mingguan Summary */}
        <aside className="md:col-span-5 lg:col-span-3 md:pr-gutter-lg pb-gutter-lg md:pb-0 border-b md:border-b-0 border-outline-variant flex flex-col justify-between gap-gutter-md min-w-0">
          <div className="flex flex-col gap-gutter-md">
            <div className="border-b-2 border-primary pb-gutter-xs">
              <span className="font-label text-label-md uppercase tracking-widest text-on-surface">
                Pelayanan Mingguan
              </span>
            </div>

            {latestService ? (
              <article className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-sm text-on-surface-variant uppercase tabular-nums">
                  {formatTanggalIndonesia(latestService.tanggal_ibadah, {
                    style: 'short',
                    includeDay: true,
                  })}
                </span>
                <h2 className="font-headline text-headline-md text-on-surface text-balance">
                  {latestService.tema_ibadah}
                </h2>
                {latestService.keterangan && (
                  <p className="font-body text-body-md text-on-surface-variant text-pretty">
                    {latestService.keterangan}
                  </p>
                )}
                <dl className="border-t border-outline-variant pt-gutter-sm flex flex-col gap-gutter-xs font-body text-body-sm">
                  <div className="flex justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-xs">
                    <dt className="text-on-surface-variant">Pelayan Firman</dt>
                    <dd className="text-on-surface font-medium text-right">
                      {latestService.pelayan_firman}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-xs">
                    <dt className="text-on-surface-variant">Bacaan Alkitab</dt>
                    <dd className="text-on-surface font-medium text-right">
                      {latestService.pembacaan_alkitab}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-gutter-sm">
                    <dt className="text-on-surface-variant">Status</dt>
                    <dd className="text-success font-medium text-right uppercase">
                      Terkonfirmasi
                    </dd>
                  </div>
                </dl>
              </article>
            ) : (
              <div className="border border-dashed border-outline p-gutter-md bg-surface-container-low">
                <p className="font-body text-body-sm text-on-surface-variant">
                  Data pelayanan mingguan terkonfirmasi belum tersedia untuk minggu ini.
                </p>
              </div>
            )}
          </div>

          <Link
            href="/pelayanan"
            className="inline-flex items-center justify-between min-h-[44px] border border-primary px-gutter-md py-gutter-sm font-label text-label-md uppercase tracking-wider hover:bg-primary hover:text-on-primary transition-colors duration-150"
          >
            <span>Detail Pelayanan</span>
            <span aria-hidden="true">→</span>
          </Link>
        </aside>

        {/* Center Lead Story: Welcome & CTAs */}
        <div className="md:col-span-7 lg:col-span-6 md:border-l md:border-primary md:pl-gutter-lg lg:px-gutter-lg pb-gutter-lg md:pb-0 border-b md:border-b-0 border-outline-variant flex flex-col gap-gutter-md min-w-0">
          <span className="font-label text-label-md uppercase tracking-widest text-on-surface-variant">
            SELAMAT DATANG DI PORTAL JEMAAT
          </span>
          <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
            Informasi Pelayanan Terpadu &amp; Asisten Digital Gereja Imanuel
          </h2>

          <figure className="my-gutter-xs">
            <img
              src="/images/gereja-imanuel-ilustrasi.svg"
              alt="Ilustrasi cetak gedung Gereja Imanuel Kota Gorontalo"
              width={760}
              height={320}
              fetchPriority="high"
              className="w-full h-auto max-h-72 object-contain mx-auto"
            />
            <figcaption className="border-t border-primary pt-gutter-xs mt-gutter-xs font-body text-body-sm text-on-surface-variant text-center">
              {shellData.profile?.nama_gereja ?? 'Gereja Imanuel Kota Gorontalo'} ({churchAddress})
            </figcaption>
          </figure>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-xs">
            <p className="font-body text-body-md text-on-surface text-pretty">
              <span className="font-headline text-display-md float-left mr-gutter-sm leading-none text-on-surface">
                S
              </span>
              eluruh jadwal ibadah, pelayanan firman mingguan, pengumuman aktif, dan agenda kegiatan jemaat kini tersaji terpusat tanpa perlu masuk akun.
            </p>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Gunakan Immanuel AI Assistant untuk menanyakan waktu ibadah, pelayan firman, atau informasi gereja berdasarkan basis data resmi gereja.
            </p>
          </div>

          {/* Dual Primary CTAs */}
          <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm border-t border-outline-variant">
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
            <Link
              href="/jadwal"
              className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm bg-surface text-on-surface border border-primary font-label text-label-lg uppercase tracking-wider hover:bg-primary hover:text-on-primary transition-colors duration-150"
            >
              <span>Lihat Jadwal Ibadah</span>
            </Link>
          </div>
        </div>

        {/* Right Column: Almanac Jadwal Ringkas */}
        <aside className="md:col-span-12 lg:col-span-3 md:border-t md:border-primary md:pt-gutter-lg lg:border-t-0 lg:pt-0 lg:border-l lg:border-primary lg:pl-gutter-lg flex flex-col justify-between gap-gutter-md min-w-0">
          <div className="flex flex-col gap-gutter-md">
            <div className="border-b-2 border-primary pb-gutter-xs flex items-center justify-between">
              <span className="font-label text-label-md uppercase tracking-widest text-on-surface">
                Jadwal Ibadah Aktif
              </span>
              <span className="font-label text-label-sm text-on-surface-variant">
                WITA
              </span>
            </div>

            {almanacSchedules.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 divide-y md:divide-y-0 lg:divide-y md:gap-gutter-md lg:gap-0 divide-outline-variant">
                {almanacSchedules.map((schedule) => (
                  <div
                    key={schedule.id}
                    className="py-gutter-sm md:border-b lg:border-b-0 border-outline-variant flex flex-col gap-gutter-xs"
                  >
                    <div className="flex justify-between items-baseline gap-gutter-sm">
                      <span className="font-headline text-headline-sm text-on-surface">
                        {schedule.nama_ibadah}
                      </span>
                      <span className="font-body text-body-sm tabular-nums font-semibold shrink-0">
                        {formatJamWita(schedule.jam_mulai, false)}
                      </span>
                    </div>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {schedule.hari} • {schedule.lokasi}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border border-dashed border-outline p-gutter-md bg-surface-container-low">
                <p className="font-body text-body-sm text-on-surface-variant">
                  Belum ada jadwal ibadah aktif yang tercatat saat ini.
                </p>
              </div>
            )}
          </div>

          {/* Double-outlined Notice Box */}
          <Link
            href="/assistant"
            className="bg-surface-container-low border-4 border-double border-primary p-gutter-md flex flex-col gap-gutter-xs hover:bg-surface-container transition-colors duration-150"
          >
            <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant">
              Tanya Cepat AI →
            </span>
            <p className="font-body text-body-sm text-on-surface text-balance">
              &ldquo;Kapan ibadah Minggu?&rdquo; atau &ldquo;Siapa pelayan firman minggu ini?&rdquo;
            </p>
          </Link>
        </aside>
      </section>

      {/* Digest Band: Pengumuman & Kegiatan Gereja */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg border-b border-primary pb-gutter-xl">
        {/* Pengumuman Terbaru */}
        <div className="md:col-span-6 flex flex-col gap-gutter-md min-w-0">
          <div className="border-b-2 border-primary pb-gutter-xs flex items-center justify-between gap-gutter-sm">
            <h3 className="font-headline text-headline-md text-on-surface">
              Pengumuman Aktif
            </h3>
            <Link
              href="/pengumuman"
              className="min-h-[44px] inline-flex items-center font-label text-label-sm uppercase underline underline-offset-4 hover:bg-primary hover:text-on-primary px-gutter-xs transition-colors duration-150 shrink-0"
            >
              Semua Pengumuman →
            </Link>
          </div>

          {digestAnnouncements.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              {digestAnnouncements.map((item, idx) => (
                <article
                  key={item.id}
                  className={
                    idx === 0
                      ? 'bg-surface-container-low border-4 border-double border-primary p-gutter-md flex flex-col gap-gutter-xs'
                      : 'bg-surface border border-primary p-gutter-md flex flex-col gap-gutter-xs'
                  }
                >
                  <span className="font-label text-label-sm text-on-surface-variant uppercase tabular-nums">
                    {formatRentangTanggal(item.tanggal_mulai, item.tanggal_berakhir)}
                  </span>
                  <h4 className="font-headline text-headline-sm text-on-surface">
                    {item.judul}
                  </h4>
                  <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                    {item.isi}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-outline p-gutter-md bg-surface-container-low">
              <p className="font-body text-body-sm text-on-surface-variant">
                Belum ada pengumuman aktif saat ini. Periksa arsip di halaman Pengumuman.
              </p>
            </div>
          )}
        </div>

        {/* Kegiatan Gereja Terdekat */}
        <div className="md:col-span-6 md:border-l md:border-primary md:pl-gutter-lg flex flex-col gap-gutter-md min-w-0">
          <div className="border-b-2 border-primary pb-gutter-xs flex items-center justify-between gap-gutter-sm">
            <h3 className="font-headline text-headline-md text-on-surface">
              Agenda Kegiatan
            </h3>
            <Link
              href="/kegiatan"
              className="min-h-[44px] inline-flex items-center font-label text-label-sm uppercase underline underline-offset-4 hover:bg-primary hover:text-on-primary px-gutter-xs transition-colors duration-150 shrink-0"
            >
              Semua Kegiatan →
            </Link>
          </div>

          {digestEvents.length > 0 ? (
            <div className="flex flex-col divide-y divide-outline-variant">
              {digestEvents.map((ev, idx) => (
                <article
                  key={ev.id}
                  className={`${idx === 0 ? 'pb-gutter-md' : 'pt-gutter-md'} flex flex-col gap-gutter-xs`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-sm uppercase text-on-surface-variant tabular-nums">
                      {formatRentangTanggal(ev.tanggal_mulai, ev.tanggal_selesai, 'long')} •{' '}
                      {ev.lokasi}
                    </span>
                    <span className="font-label text-label-sm uppercase px-gutter-xs bg-success-container text-on-success-container">
                      {EVENT_STATUS_LABELS[ev.effective_status] ?? ev.effective_status}
                    </span>
                  </div>
                  <h4 className="font-headline text-headline-sm text-on-surface">
                    {ev.nama_kegiatan}
                  </h4>
                  {ev.deskripsi && (
                    <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                      {ev.deskripsi}
                    </p>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-outline p-gutter-md bg-surface-container-low">
              <p className="font-body text-body-sm text-on-surface-variant">
                Belum ada agenda kegiatan mendatang. Lihat riwayat di halaman Kegiatan.
              </p>
            </div>
          )}
        </div>
      </section>
    </PublicShell>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeLoadingFallback />}>
      <HomeContent />
    </Suspense>
  );
}
