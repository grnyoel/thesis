import Link from 'next/link';
import type { ReactNode } from 'react';
import type { ChurchProfile, WorshipSchedule } from '@/lib/types';
import { formatJamWita } from '@/lib/wita';
import { PublicNav } from './PublicNav';

interface PublicShellProps {
  profile: ChurchProfile | null;
  sundaySchedule: WorshipSchedule | null;
  todayDisplay: string;
  isHome?: boolean;
  children: ReactNode;
}

export function PublicShell({
  profile,
  sundaySchedule,
  todayDisplay,
  isHome = false,
  children,
}: PublicShellProps) {
  const slogan =
    profile?.slogan?.trim() || 'Bertumbuh dalam Iman, Melayani dengan Kasih';
  const churchName = profile?.nama_gereja?.trim() || 'GPIG Imanuel Kota Gorontalo';
  const address = profile?.alamat?.trim() || 'Kota Gorontalo';
  const phone = profile?.telepon?.trim();
  const email = profile?.email?.trim();

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl py-gutter-md md:py-gutter-lg flex flex-col justify-between gap-gutter-xl">
      <div>
        {/* Dateline Strip */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-xs border-b border-primary font-label text-label-sm text-on-surface-variant uppercase tracking-widest">
          <span>KOTA GORONTALO</span>
          <span className="tabular-nums">{todayDisplay}</span>
          <span>PORTAL PELAYANAN RESMI</span>
        </div>

        {/* Masthead with Ear Boxes */}
        <header className="py-gutter-md md:py-gutter-lg grid grid-cols-1 md:grid-cols-12 items-center gap-gutter-md">
          <Link
            href="/jadwal"
            className="md:col-span-3 border border-primary p-gutter-sm bg-surface-container-low hover:bg-surface-container transition-colors duration-150 block min-w-0"
          >
            <span className="font-label text-label-sm text-on-surface-variant uppercase block">
              {sundaySchedule ? sundaySchedule.nama_ibadah : 'Ibadah Raya Minggu'}
            </span>
            <span className="font-headline text-headline-sm text-on-surface block tabular-nums">
              {sundaySchedule ? formatJamWita(sundaySchedule.jam_mulai) : 'Lihat Jadwal'}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant block truncate">
              {sundaySchedule ? sundaySchedule.lokasi : 'Jadwal belum tersedia'}
            </span>
          </Link>

          <div className="md:col-span-6 text-center flex flex-col items-center gap-gutter-xs min-w-0">
            <Link href="/" className="hover:opacity-85 transition-opacity duration-150">
              {isHome ? (
                <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
                  GPIG Imanuel
                </h1>
              ) : (
                <span className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance block">
                  GPIG Imanuel
                </span>
              )}
            </Link>
            <p className="font-headline italic text-body-lg text-on-surface-variant text-pretty">
              {slogan}
            </p>
          </div>

          <Link
            href="/assistant"
            className="md:col-span-3 border border-dashed border-primary p-gutter-sm bg-surface-container-low text-left md:text-right hover:bg-primary hover:text-on-primary group transition-colors duration-150 block min-w-0"
          >
            <span className="font-label text-label-sm text-on-surface-variant group-hover:text-on-primary uppercase block">
              Asisten Digital
            </span>
            <span className="font-headline text-headline-sm text-on-surface group-hover:text-on-primary block">
              Immanuel AI
            </span>
            <span className="font-body text-body-sm text-on-surface-variant group-hover:text-on-primary block">
              Tanya Jadwal &amp; Warta
            </span>
          </Link>
        </header>

        <PublicNav />

        <main id="main-content" tabIndex={-1} className="flex flex-col gap-gutter-xl">
          {children}
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t-2 border-primary pt-gutter-md flex flex-wrap items-center justify-between gap-gutter-md font-body text-body-sm text-on-surface-variant">
        <div className="min-w-0">
          <span className="font-headline text-headline-sm text-on-surface mr-gutter-sm">
            {churchName}
          </span>
          <span>
            {address}
            {phone ? ` • ${phone}` : ''}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-md font-label text-label-sm uppercase">
          {email && (
            <>
              <a
                href={`mailto:${email}`}
                className="min-h-[44px] inline-flex items-center hover:underline underline-offset-4"
              >
                {email}
              </a>
              <span aria-hidden="true">•</span>
            </>
          )}
          <Link
            href="/admin"
            className="min-h-[44px] inline-flex items-center underline underline-offset-4 text-on-surface hover:bg-primary hover:text-on-primary px-gutter-xs transition-colors duration-150"
          >
            Portal Admin →
          </Link>
        </div>
      </footer>
    </div>
  );
}
