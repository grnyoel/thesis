'use client';

import { useState, type KeyboardEvent } from 'react';
import type { ChurchEvent } from '@/lib/types';
import { formatRentangTanggal } from '@/lib/wita';

type EventTab = 'mendatang' | 'selesai';

interface KegiatanViewProps {
  events: ChurchEvent[];
}

const STATUS_LABELS: Record<string, string> = {
  terjadwal: 'Terjadwal',
  mendatang: 'Mendatang',
  berlangsung: 'Berlangsung',
  selesai: 'Selesai',
};

export function KegiatanView({ events }: KegiatanViewProps) {
  const [activeTab, setActiveTab] = useState<EventTab>('mendatang');

  const upcomingItems = events.filter((item) => item.effective_status !== 'selesai');
  const completedItems = events
    .filter((item) => item.effective_status === 'selesai')
    .sort((a, b) => b.tanggal_selesai.localeCompare(a.tanggal_selesai));

  const visibleItems = activeTab === 'mendatang' ? upcomingItems : completedItems;

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      setActiveTab((prev) => (prev === 'mendatang' ? 'selesai' : 'mendatang'));
    }
  }

  return (
    <>
      {/* Header & Status Tabs */}
      <section className="flex flex-wrap items-end justify-between gap-gutter-md border-b-2 border-primary pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs min-w-0">
          <span className="font-label text-label-md uppercase tracking-widest text-on-surface-variant">
            KALENDER PROGRAM &amp; PERSEKUTUAN JEMAAT
          </span>
          <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
            Kegiatan Gereja
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Filter status kegiatan"
          className="flex flex-wrap items-center gap-gutter-sm"
        >
          <button
            type="button"
            role="tab"
            id="tab-kegiatan-mendatang"
            aria-selected={activeTab === 'mendatang'}
            aria-controls="panel-kegiatan"
            tabIndex={activeTab === 'mendatang' ? 0 : -1}
            onKeyDown={handleTabKeyDown}
            onClick={() => setActiveTab('mendatang')}
            className={`min-h-[44px] px-gutter-md py-gutter-xs border border-primary font-label text-label-sm uppercase transition-colors duration-150 ${
              activeTab === 'mendatang'
                ? 'bg-primary text-on-primary'
                : 'bg-surface text-on-surface hover:bg-primary hover:text-on-primary'
            }`}
          >
            Mendatang ({upcomingItems.length})
          </button>
          <button
            type="button"
            role="tab"
            id="tab-kegiatan-selesai"
            aria-selected={activeTab === 'selesai'}
            aria-controls="panel-kegiatan"
            tabIndex={activeTab === 'selesai' ? 0 : -1}
            onKeyDown={handleTabKeyDown}
            onClick={() => setActiveTab('selesai')}
            className={`min-h-[44px] px-gutter-md py-gutter-xs border border-primary font-label text-label-sm uppercase transition-colors duration-150 ${
              activeTab === 'selesai'
                ? 'bg-primary text-on-primary'
                : 'bg-surface text-on-surface hover:bg-primary hover:text-on-primary'
            }`}
          >
            Selesai ({completedItems.length})
          </button>
        </div>
      </section>

      {/* Events List */}
      <div
        id="panel-kegiatan"
        role="tabpanel"
        aria-labelledby={
          activeTab === 'mendatang'
            ? 'tab-kegiatan-mendatang'
            : 'tab-kegiatan-selesai'
        }
      >
        {visibleItems.length === 0 ? (
          <section className="border-2 border-dashed border-primary bg-surface-container-low p-gutter-xl flex flex-col gap-gutter-md items-start">
            <h2 className="font-headline text-headline-md text-on-surface">
              {activeTab === 'mendatang'
                ? 'Belum Ada Agenda Kegiatan Mendatang'
                : 'Belum Ada Kegiatan yang Selesai'}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              {activeTab === 'mendatang'
                ? 'Belum ada agenda kegiatan gereja mendatang yang dijadwalkan saat ini.'
                : 'Belum ada catatan kegiatan gereja yang telah selesai.'}
            </p>
            {activeTab === 'mendatang' && completedItems.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('selesai')}
                className="min-h-[44px] px-gutter-md py-gutter-xs bg-primary text-on-primary border border-primary font-label text-label-sm uppercase hover:bg-surface hover:text-on-surface transition-colors duration-150"
              >
                Lihat Kegiatan Selesai ({completedItems.length})
              </button>
            )}
          </section>
        ) : (
          <section className="flex flex-col divide-y-2 divide-primary border-b-2 border-primary">
            {visibleItems.map((ev) => {
              const isCompleted = ev.effective_status === 'selesai';
              const statusLabel =
                STATUS_LABELS[ev.effective_status] ?? ev.effective_status;

              return (
                <article
                  key={ev.id}
                  className="py-gutter-lg grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-start"
                >
                  <div className="md:col-span-3 flex flex-col gap-gutter-xs min-w-0">
                    <span className="font-label text-label-md uppercase text-on-surface tabular-nums font-semibold">
                      {formatRentangTanggal(ev.tanggal_mulai, ev.tanggal_selesai, 'long')}
                    </span>
                    <span
                      className={`font-label text-label-sm uppercase px-gutter-xs py-gutter-xs w-fit ${
                        isCompleted
                          ? 'bg-surface-container-high text-on-surface-variant'
                          : 'bg-success-container text-on-success-container'
                      }`}
                    >
                      {statusLabel}
                    </span>
                  </div>

                  <div className="md:col-span-6 md:border-l md:border-primary md:pl-gutter-lg flex flex-col gap-gutter-xs min-w-0">
                    <h2 className="font-headline text-headline-md text-on-surface">
                      {ev.nama_kegiatan}
                    </h2>
                    {ev.deskripsi && (
                      <p className="font-body text-body-md text-on-surface-variant text-pretty">
                        {ev.deskripsi}
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-3 md:border-l md:border-primary md:pl-gutter-lg flex flex-col gap-gutter-xs min-w-0">
                    <span className="font-label text-label-sm uppercase text-on-surface-variant">
                      Lokasi
                    </span>
                    <span className="font-body text-body-md text-on-surface">
                      {ev.lokasi}
                    </span>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </>
  );
}
