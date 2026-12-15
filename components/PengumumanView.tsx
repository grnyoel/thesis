'use client';

import { useState, type KeyboardEvent } from 'react';
import type { Announcement } from '@/lib/types';
import { formatRentangTanggal, formatTanggalIndonesia } from '@/lib/wita';

type TabKey = 'aktif' | 'arsip';

interface PengumumanViewProps {
  announcements: Announcement[];
}

export function PengumumanView({ announcements }: PengumumanViewProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('aktif');

  const activeItems = announcements.filter((a) => a.effective_status === 'aktif');
  const archiveItems = announcements.filter((a) => a.effective_status === 'arsip');
  const visibleItems = activeTab === 'aktif' ? activeItems : archiveItems;

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      setActiveTab((prev) => (prev === 'aktif' ? 'arsip' : 'aktif'));
    }
  }

  return (
    <>
      {/* Header & Status Tabs */}
      <section className="flex flex-wrap items-end justify-between gap-gutter-md border-b-2 border-primary pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs min-w-0">
          <span className="font-label text-label-md uppercase tracking-widest text-on-surface-variant">
            PAPAN WARTA &amp; PEMBERITAHUAN JEMAAT
          </span>
          <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
            Pengumuman Gereja
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Filter status pengumuman"
          className="flex flex-wrap items-center gap-gutter-sm"
        >
          <button
            type="button"
            role="tab"
            id="tab-pengumuman-aktif"
            aria-selected={activeTab === 'aktif'}
            aria-controls="panel-pengumuman"
            tabIndex={activeTab === 'aktif' ? 0 : -1}
            onKeyDown={handleTabKeyDown}
            onClick={() => setActiveTab('aktif')}
            className={`min-h-[44px] px-gutter-md py-gutter-xs border border-primary font-label text-label-sm uppercase transition-colors duration-150 ${
              activeTab === 'aktif'
                ? 'bg-primary text-on-primary'
                : 'bg-surface text-on-surface hover:bg-primary hover:text-on-primary'
            }`}
          >
            Aktif ({activeItems.length})
          </button>
          <button
            type="button"
            role="tab"
            id="tab-pengumuman-arsip"
            aria-selected={activeTab === 'arsip'}
            aria-controls="panel-pengumuman"
            tabIndex={activeTab === 'arsip' ? 0 : -1}
            onKeyDown={handleTabKeyDown}
            onClick={() => setActiveTab('arsip')}
            className={`min-h-[44px] px-gutter-md py-gutter-xs border border-primary font-label text-label-sm uppercase transition-colors duration-150 ${
              activeTab === 'arsip'
                ? 'bg-primary text-on-primary'
                : 'bg-surface text-on-surface hover:bg-primary hover:text-on-primary'
            }`}
          >
            Arsip ({archiveItems.length})
          </button>
        </div>
      </section>

      {/* Announcements Grid */}
      <div
        id="panel-pengumuman"
        role="tabpanel"
        aria-labelledby={
          activeTab === 'aktif' ? 'tab-pengumuman-aktif' : 'tab-pengumuman-arsip'
        }
      >
        {visibleItems.length === 0 ? (
          <section className="border-2 border-dashed border-primary bg-surface-container-low p-gutter-xl flex flex-col gap-gutter-md items-start">
            <h2 className="font-headline text-headline-md text-on-surface">
              {activeTab === 'aktif'
                ? 'Belum Ada Pengumuman Aktif'
                : 'Belum Ada Arsip Pengumuman'}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              {activeTab === 'aktif'
                ? 'Saat ini tidak ada pengumuman aktif yang sedang berlangsung.'
                : 'Belum ada pengumuman yang melewati periode tanggal berakhir.'}
            </p>
            {activeTab === 'aktif' && archiveItems.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('arsip')}
                className="min-h-[44px] px-gutter-md py-gutter-xs bg-primary text-on-primary border border-primary font-label text-label-sm uppercase hover:bg-surface hover:text-on-surface transition-colors duration-150"
              >
                Lihat Arsip ({archiveItems.length})
              </button>
            )}
          </section>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {visibleItems.map((item, idx) => {
              const isLead = activeTab === 'aktif' && idx === 0;
              const isArchive = item.effective_status === 'arsip';

              return (
                <article
                  key={item.id}
                  className={`h-full p-gutter-lg flex flex-col justify-between gap-gutter-md min-w-0 ${
                    isLead
                      ? 'bg-surface-container-low border-4 border-double border-primary'
                      : isArchive
                        ? 'bg-surface-container border border-outline-variant'
                        : 'bg-surface border border-primary'
                  }`}
                >
                  <div className="flex flex-col gap-gutter-sm">
                    <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-primary pb-gutter-xs">
                      <span
                        className={`font-label text-label-sm uppercase px-gutter-xs ${
                          isArchive
                            ? 'bg-surface-container-high text-on-surface-variant'
                            : 'bg-success-container text-on-success-container'
                        }`}
                      >
                        {isArchive ? 'Arsip' : 'Aktif'}
                      </span>
                      <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                        {formatRentangTanggal(item.tanggal_mulai, item.tanggal_berakhir)}
                      </span>
                    </div>
                    <h2 className="font-headline text-headline-md text-on-surface text-balance">
                      {item.judul}
                    </h2>
                    <p className="font-body text-body-md text-on-surface-variant text-pretty">
                      {item.isi}
                    </p>
                  </div>

                  <span className="font-label text-label-sm text-on-surface-variant uppercase border-t border-outline-variant pt-gutter-xs tabular-nums">
                    Berakhir: {formatTanggalIndonesia(item.tanggal_berakhir, { style: 'long' })}
                  </span>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </>
  );
}
