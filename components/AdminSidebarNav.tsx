'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

interface AdminNavItem {
  href: string;
  label: string;
  available: boolean;
}

const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  { href: '/admin', label: 'Dashboard', available: true },
  { href: '/admin/profile', label: 'Profil Gereja', available: true },
  { href: '/admin/pastors', label: 'Data Pendeta', available: true },
  { href: '/admin/schedules', label: 'Jadwal Ibadah', available: true },
  { href: '/admin/services', label: 'Pelayanan Mingguan', available: true },
  { href: '/admin/announcements', label: 'Pengumuman', available: true },
  { href: '/admin/events', label: 'Kegiatan', available: true },
];

function NavIcon({ href }: { href: string }) {
  switch (href) {
    case '/admin':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <rect x="3" y="3" width="8" height="8" />
          <rect x="13" y="3" width="8" height="5" />
          <rect x="13" y="10" width="8" height="11" />
          <rect x="3" y="13" width="8" height="8" />
        </svg>
      );
    case '/admin/profile':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <path d="M12 2v5M9 5h6M4 21V11l8-4 8 4v10H4z" />
          <path d="M10 21v-5h4v5" />
        </svg>
      );
    case '/admin/pastors':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <circle cx="9" cy="8" r="3.5" />
          <path d="M3 20a6 6 0 0 1 12 0" />
          <circle cx="17" cy="9" r="2.5" />
          <path d="M16 20h5a4 4 0 0 0-4-4" />
        </svg>
      );
    case '/admin/schedules':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case '/admin/services':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <path d="M4 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4V5z" />
          <path d="M20 5h-7a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h7V5z" />
        </svg>
      );
    case '/admin/announcements':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <path d="M4 11v2a2 2 0 0 0 2 2h2l7 4V5L8 9H6a2 2 0 0 0-2 2z" />
          <path d="M19 9a4 4 0 0 1 0 6" />
        </svg>
      );
    default:
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" />
          <path d="M8 3v4M16 3v4M3 10h18" />
        </svg>
      );
  }
}

export function AdminSidebarNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        toggleRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/admin/login');
      router.refresh();
    }
  }

  function renderNavItems(onNavigate?: () => void) {
    return (
      <nav
        aria-label="Menu Admin"
        className="flex flex-col gap-gutter-xs font-label text-label-md uppercase tracking-wider"
      >
        {ADMIN_NAV_ITEMS.map((item) => {
          const active = pathname === item.href;

          if (!item.available) {
            return (
              <button
                key={item.href}
                type="button"
                disabled
                aria-disabled="true"
                title="Halaman modul ini belum tersedia"
                className="flex items-center justify-between gap-gutter-sm min-h-[44px] px-gutter-md py-gutter-sm text-on-surface-variant bg-surface-container border border-outline-variant opacity-75 text-left"
              >
                <span className="flex items-center gap-gutter-sm min-w-0">
                  <NavIcon href={item.href} />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="font-label text-label-sm uppercase shrink-0">
                  Segera
                </span>
              </button>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              onClick={onNavigate}
              className={`flex items-center justify-between gap-gutter-sm min-h-[44px] px-gutter-md py-gutter-sm border transition-colors duration-150 ${active
                  ? 'bg-primary text-on-primary border-primary'
                  : 'text-on-surface border-transparent hover:bg-surface-container hover:border-primary'
                }`}
            >
              <span className="flex items-center gap-gutter-sm min-w-0">
                <NavIcon href={item.href} />
                <span className="truncate">{item.label}</span>
              </span>
              {active && <span aria-hidden="true">•</span>}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <aside className="lg:col-span-3 xl:col-span-2 border-b-2 lg:border-b-0 lg:border-r-2 border-primary bg-surface-container-low p-gutter-md lg:p-gutter-lg flex flex-col justify-between gap-gutter-lg lg:min-h-screen">
      <div className="flex flex-col gap-gutter-md lg:gap-gutter-lg">
        <div className="flex items-center justify-between gap-gutter-sm border-b-2 border-primary pb-gutter-sm lg:pb-gutter-md">
          <div>
            <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant block">
              PANEL ADMIN
            </span>
            <p className="font-headline text-headline-md text-on-surface mt-gutter-xs">
              GPIG Imanuel
            </p>
            <span className="font-body text-body-sm text-on-surface-variant">
              Kota Gorontalo
            </span>
          </div>

          <button
            ref={toggleRef}
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="admin-mobile-nav"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center gap-gutter-xs min-h-[44px] px-gutter-md py-gutter-xs border border-primary bg-surface text-on-surface font-label text-label-sm uppercase hover:bg-primary hover:text-on-primary transition-colors duration-150"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              {mobileOpen ? (
                <path d="M6 6L18 18M6 18L18 6" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
            <span>{mobileOpen ? 'Tutup' : 'Menu'}</span>
          </button>
        </div>

        {/* Desktop navigation */}
        <div className="hidden lg:block">{renderNavItems()}</div>

        {/* Mobile/Tablet collapsible navigation */}
        {mobileOpen && (
          <div id="admin-mobile-nav" className="lg:hidden flex flex-col gap-gutter-md">
            {renderNavItems(() => setMobileOpen(false))}
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={isLoggingOut}
              className="flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-md py-gutter-sm border border-primary bg-surface text-on-surface font-label text-label-md uppercase tracking-wider hover:bg-primary hover:text-on-primary disabled:opacity-60 transition-colors duration-150"
            >
              <span>{isLoggingOut ? 'Keluar...' : 'Logout'}</span>
            </button>
          </div>
        )}
      </div>

      <div className="hidden lg:flex border-t border-primary pt-gutter-md flex-col gap-gutter-sm">
        <button
          type="button"
          onClick={() => void handleLogout()}
          disabled={isLoggingOut}
          className="flex items-center gap-gutter-sm min-h-[44px] px-gutter-md py-gutter-sm border border-primary text-on-surface font-label text-label-md uppercase tracking-wider hover:bg-primary hover:text-on-primary disabled:opacity-60 transition-colors duration-150"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden="true"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <path d="M16 17l5-5-5-5M21 12H9" />
          </svg>
          <span>{isLoggingOut ? 'Keluar...' : 'Logout'}</span>
        </button>
      </div>
    </aside>
  );
}
