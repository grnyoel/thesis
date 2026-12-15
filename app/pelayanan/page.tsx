import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { PublicShell } from '@/components/PublicShell';
import { listWeeklyServices } from '@/lib/church-data';
import { getPublicShellData } from '@/lib/shell-data';
import { formatTanggalIndonesia } from '@/lib/wita';

export const metadata: Metadata = {
  title: 'Pelayanan Mingguan',
  description:
    'Tema ibadah, pelayan firman, dan pembacaan Alkitab mingguan terkonfirmasi di Gereja Imanuel Kota Gorontalo.',
};

function PelayananLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-xl"
    >
      <div className="border-b border-primary pb-gutter-xs flex justify-between font-label text-label-sm uppercase text-on-surface-variant">
        <span>KOTA GORONTALO</span>
        <span>Memuat Pelayanan Mingguan...</span>
      </div>
      <div className="h-44 bg-surface-container-low border border-outline-variant p-gutter-lg flex items-center justify-center">
        <p className="font-body text-body-md text-on-surface-variant">
          Sedang mengambil data pelayanan mingguan terkonfirmasi...
        </p>
      </div>
    </div>
  );
}

async function PelayananContent() {
  await connection();

  const [shellData, services] = await Promise.all([
    getPublicShellData(),
    listWeeklyServices(),
  ]);

  const latest = services[0] ?? null;
  const archive = services.slice(1);

  return (
    <PublicShell
      profile={shellData.profile}
      sundaySchedule={shellData.sundaySchedule}
      todayDisplay={shellData.todayDisplay}
    >
      {/* Featured Confirmed Weekly Service */}
      {latest ? (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg border-b-2 border-primary pb-gutter-xl">
          <div className="lg:col-span-7 flex flex-col gap-gutter-md min-w-0">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="font-label text-label-md uppercase tracking-widest text-on-surface-variant">
                PELAYANAN MINGGU INI
              </span>
              <span className="font-label text-label-sm uppercase px-gutter-xs bg-success-container text-on-success-container">
                Terkonfirmasi
              </span>
            </div>

            <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
              {latest.tema_ibadah}
            </h1>

            <p className="font-body text-body-md text-on-surface-variant text-pretty max-w-prose">
              Data pelayanan mingguan berikut merupakan susunan pelayan firman dan pembacaan Alkitab yang telah dikonfirmasi untuk ibadah minggu berjalan.
            </p>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md border-t border-b border-primary py-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <dt className="font-label text-label-sm uppercase text-on-surface-variant">
                  Tanggal Ibadah
                </dt>
                <dd className="font-headline text-headline-sm text-on-surface tabular-nums">
                  {formatTanggalIndonesia(latest.tanggal_ibadah, {
                    style: 'long',
                    includeDay: true,
                  })}
                </dd>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <dt className="font-label text-label-sm uppercase text-on-surface-variant">
                  Pelayan Firman
                </dt>
                <dd className="font-headline text-headline-sm text-on-surface">
                  {latest.pelayan_firman}
                </dd>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <dt className="font-label text-label-sm uppercase text-on-surface-variant">
                  Pembacaan Alkitab
                </dt>
                <dd className="font-headline text-headline-sm text-on-surface">
                  {latest.pembacaan_alkitab}
                </dd>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <dt className="font-label text-label-sm uppercase text-on-surface-variant">
                  Keterangan
                </dt>
                <dd className="font-body text-body-md text-on-surface">
                  {latest.keterangan || 'Ibadah Minggu Umum'}
                </dd>
              </div>
            </dl>
          </div>

          <aside className="lg:col-span-5 lg:border-l lg:border-primary lg:pl-gutter-lg flex flex-col justify-center items-center gap-gutter-sm min-w-0">
            <img
              src="/images/alkitab-mimbar-ilustrasi.svg"
              alt="Ilustrasi Alkitab terbuka di mimbar Gereja Imanuel"
              width={520}
              height={240}
              fetchPriority="high"
              className="w-full max-w-md h-auto object-contain"
            />
            <p className="border-t border-primary pt-gutter-xs font-body text-body-sm text-on-surface-variant text-center">
              &ldquo;Firman-Mu itu pelita bagi kakiku dan terang bagi jalanku.&rdquo; (Mazmur 119:105)
            </p>
          </aside>
        </section>
      ) : (
        <section className="border-4 border-double border-primary bg-surface-container-low p-gutter-xl flex flex-col gap-gutter-md">
          <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant">
            PELAYANAN MINGGUAN
          </span>
          <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
            Data Pelayanan Mingguan Belum Tersedia
          </h1>
          <p className="font-body text-body-md text-on-surface-variant max-w-prose">
            Susunan pelayan firman dan pembacaan Alkitab untuk minggu ini belum dikonfirmasi oleh admin gereja.
          </p>
          <div>
            <Link
              href="/jadwal"
              className="inline-flex items-center justify-center min-h-[44px] px-gutter-lg py-gutter-sm bg-primary text-on-primary border border-primary font-label text-label-md uppercase tracking-wider hover:bg-surface hover:text-on-surface transition-colors duration-150"
            >
              Lihat Jadwal Ibadah
            </Link>
          </div>
        </section>
      )}

      {/* Arsip Pelayanan Terkonfirmasi Sebelumnya */}
      <section className="flex flex-col gap-gutter-md">
        <div className="border-b-2 border-primary pb-gutter-xs">
          <h2 className="font-headline text-headline-md text-on-surface">
            Catatan Pelayanan Mingguan Sebelumnya
          </h2>
        </div>

        {archive.length === 0 ? (
          <div className="border border-dashed border-outline bg-surface-container-low p-gutter-lg">
            <p className="font-body text-body-sm text-on-surface-variant">
              Belum ada arsip pelayanan mingguan sebelumnya yang tercatat.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile cards reflow (< md) */}
            <div className="md:hidden flex flex-col divide-y-2 divide-primary border-t border-b-2 border-primary">
              {archive.map((item) => (
                <article
                  key={item.id}
                  className="py-gutter-md flex flex-col gap-gutter-xs"
                >
                  <span className="font-label text-label-sm uppercase text-on-surface-variant tabular-nums">
                    {formatTanggalIndonesia(item.tanggal_ibadah, { style: 'short' })}
                  </span>
                  <h3 className="font-headline text-headline-sm text-on-surface">
                    {item.tema_ibadah}
                  </h3>
                  <p className="font-body text-body-sm text-on-surface">
                    Pelayan Firman: {item.pelayan_firman}
                  </p>
                  <p className="font-body text-body-sm text-on-surface">
                    Bacaan: {item.pembacaan_alkitab}
                  </p>
                  {item.keterangan && (
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {item.keterangan}
                    </p>
                  )}
                </article>
              ))}
            </div>

            {/* Desktop & Tablet Ruled Table (md+) */}
            <div className="hidden md:block w-full overflow-x-auto border-b-2 border-primary">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-primary bg-surface-container-low">
                    <th
                      scope="col"
                      className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider"
                    >
                      Tanggal Ibadah
                    </th>
                    <th
                      scope="col"
                      className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider"
                    >
                      Tema Ibadah
                    </th>
                    <th
                      scope="col"
                      className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider"
                    >
                      Pelayan Firman
                    </th>
                    <th
                      scope="col"
                      className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider"
                    >
                      Pembacaan Alkitab
                    </th>
                    <th
                      scope="col"
                      className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider"
                    >
                      Keterangan
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {archive.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-surface-container-low transition-colors duration-150"
                    >
                      <td className="py-gutter-sm px-gutter-md font-body text-body-md tabular-nums whitespace-nowrap">
                        {formatTanggalIndonesia(item.tanggal_ibadah, { style: 'short' })}
                      </td>
                      <td className="py-gutter-sm px-gutter-md font-headline text-headline-sm">
                        {item.tema_ibadah}
                      </td>
                      <td className="py-gutter-sm px-gutter-md font-body text-body-md">
                        {item.pelayan_firman}
                      </td>
                      <td className="py-gutter-sm px-gutter-md font-body text-body-md">
                        {item.pembacaan_alkitab}
                      </td>
                      <td className="py-gutter-sm px-gutter-md font-body text-body-sm text-on-surface-variant">
                        {item.keterangan || 'Ibadah Minggu Umum'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </PublicShell>
  );
}

export default function PelayananPage() {
  return (
    <Suspense fallback={<PelayananLoadingFallback />}>
      <PelayananContent />
    </Suspense>
  );
}
