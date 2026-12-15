'use client';

import { useState } from 'react';
import type { WorshipSchedule } from '@/lib/types';
import { formatJamWita } from '@/lib/wita';

type DayFilter = 'semua' | 'minggu' | 'tengah_minggu';

interface JadwalFilterViewProps {
  schedules: WorshipSchedule[];
}

const FILTERS: { key: DayFilter; label: string }[] = [
  { key: 'semua', label: 'Semua' },
  { key: 'minggu', label: 'Minggu' },
  { key: 'tengah_minggu', label: 'Tengah Minggu' },
];

export function JadwalFilterView({ schedules }: JadwalFilterViewProps) {
  const [filter, setFilter] = useState<DayFilter>('semua');

  const filtered = schedules.filter((item) => {
    const isSunday = item.hari.trim().toLowerCase() === 'minggu';
    if (filter === 'minggu') return isSunday;
    if (filter === 'tengah_minggu') return !isSunday;
    return true;
  });

  return (
    <>
      {/* Page Title & Filter Strip */}
      <section className="flex flex-wrap items-end justify-between gap-gutter-md border-b-2 border-primary pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs min-w-0">
          <span className="font-label text-label-md uppercase tracking-widest text-on-surface-variant">
            PERIBADATAN • ZONA WAKTU WITA
          </span>
          <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
            Jadwal Ibadah Gereja
          </h1>
        </div>

        <div
          role="group"
          aria-label="Filter hari ibadah"
          className="flex flex-wrap items-center gap-gutter-sm"
        >
          <span className="font-label text-label-sm uppercase text-on-surface-variant mr-gutter-xs">
            Filter Hari:
          </span>
          {FILTERS.map((item) => {
            const active = filter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(item.key)}
                className={`min-h-[44px] px-gutter-md py-gutter-xs border border-primary font-label text-label-sm uppercase transition-colors duration-150 ${active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface text-on-surface hover:bg-primary hover:text-on-primary'
                  }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {filtered.length === 0 ? (
        <section className="border-2 border-dashed border-primary bg-surface-container-low p-gutter-xl flex flex-col gap-gutter-md items-start">
          <h2 className="font-headline text-headline-md text-on-surface">
            Belum Ada Jadwal untuk Kategori Ini
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            {schedules.length === 0
              ? 'Belum ada jadwal ibadah aktif yang tercatat pada database.'
              : 'Tidak ada jadwal ibadah aktif pada filter hari yang dipilih.'}
          </p>
          {schedules.length > 0 && filter !== 'semua' && (
            <button
              type="button"
              onClick={() => setFilter('semua')}
              className="min-h-[44px] px-gutter-md py-gutter-xs bg-primary text-on-primary border border-primary font-label text-label-sm uppercase hover:bg-surface hover:text-on-surface transition-colors duration-150"
            >
              Tampilkan Semua Jadwal
            </button>
          )}
        </section>
      ) : (
        <>
          {/* Mobile Cards Reflow (< md) */}
          <section className="md:hidden flex flex-col divide-y-2 divide-primary border-t-2 border-b-2 border-primary">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="py-gutter-md flex flex-col gap-gutter-xs"
              >
                <div className="flex items-start justify-between gap-gutter-sm">
                  <h2 className="font-headline text-headline-sm text-on-surface">
                    {item.nama_ibadah}
                  </h2>
                  <span className="font-label text-label-sm uppercase px-gutter-sm py-gutter-xs bg-success-container text-on-success-container shrink-0">
                    Aktif
                  </span>
                </div>
                <p className="font-body text-body-md text-on-surface tabular-nums font-medium">
                  {item.hari} • {formatJamWita(item.jam_mulai)}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Lokasi: {item.lokasi}
                </p>
                {item.keterangan && (
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {item.keterangan}
                  </p>
                )}
              </article>
            ))}
          </section>

          {/* Desktop & Tablet Ruled Schedule Table (md+) */}
          <section className="hidden md:block w-full overflow-x-auto border-t-2 border-b-2 border-primary">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-primary bg-surface-container-low">
                  <th
                    scope="col"
                    className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface uppercase tracking-wider"
                  >
                    Nama Ibadah
                  </th>
                  <th
                    scope="col"
                    className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface uppercase tracking-wider"
                  >
                    Hari
                  </th>
                  <th
                    scope="col"
                    className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface uppercase tracking-wider"
                  >
                    Jam Mulai (WITA)
                  </th>
                  <th
                    scope="col"
                    className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface uppercase tracking-wider"
                  >
                    Lokasi
                  </th>
                  <th
                    scope="col"
                    className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface uppercase tracking-wider"
                  >
                    Keterangan
                  </th>
                  <th
                    scope="col"
                    className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface uppercase tracking-wider text-right"
                  >
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-surface-container-low transition-colors duration-150"
                  >
                    <td className="py-gutter-md px-gutter-md font-headline text-headline-sm text-on-surface">
                      {item.nama_ibadah}
                    </td>
                    <td className="py-gutter-md px-gutter-md font-body text-body-md text-on-surface">
                      {item.hari}
                    </td>
                    <td className="py-gutter-md px-gutter-md font-body text-body-md text-on-surface tabular-nums font-medium whitespace-nowrap">
                      {formatJamWita(item.jam_mulai)}
                    </td>
                    <td className="py-gutter-md px-gutter-md font-body text-body-md text-on-surface-variant">
                      {item.lokasi}
                    </td>
                    <td className="py-gutter-md px-gutter-md font-body text-body-sm text-on-surface-variant">
                      {item.keterangan || 'Ibadah jemaat'}
                    </td>
                    <td className="py-gutter-md px-gutter-md text-right">
                      <span className="font-label text-label-sm uppercase px-gutter-sm py-gutter-xs bg-success-container text-on-success-container">
                        Aktif
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </>
  );
}
