'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Fragment, useEffect, useRef, useState } from 'react';

const NAV_ITEMS = [
  { href: '/', label: 'Beranda' },
  { href: '/profil', label: 'Profil Gereja' },
  { href: '/jadwal', label: 'Jadwal Ibadah' },
  { href: '/pelayanan', label: 'Pelayanan Mingguan' },
  { href: '/pengumuman', label: 'Pengumuman' },
  { href: '/kegiatan', label: 'Kegiatan' },
  { href: '/assistant', label: 'AI Assistant' },
] as const;

function isRouteActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function PublicNav() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  const activeItem =
    NAV_ITEMS.find((item) => isRouteActive(pathname, item.href)) ?? NAV_ITEMS[0];

  useEffect(() => {
    if (!menuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  return (
    <nav
      aria-label="Navigasi Utama"
      className="border-t-4 border-double border-primary border-b-2 py-gutter-xs md:py-gutter-sm mb-gutter-lg md:mb-gutter-xl"
    >
      {/* Mobile navigation toggle bar */}
      <div className="flex md:hidden items-center justify-between gap-gutter-sm">
        <span className="font-label text-label-sm uppercase tracking-wider text-on-surface">
          Halaman: <strong className="font-semibold">{activeItem.label}</strong>
        </span>
        <button
          ref={toggleBtnRef}
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-panel"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex items-center gap-gutter-sm min-h-[44px] px-gutter-md py-gutter-xs border border-primary bg-surface-container-low text-on-surface font-label text-label-sm uppercase tracking-wider hover:bg-primary hover:text-on-primary active:bg-primary-container transition-colors duration-150"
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
            {menuOpen ? (
              <path d="M6 6L18 18M6 18L18 6" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
          <span>{menuOpen ? 'Tutup' : 'Menu'}</span>
        </button>
      </div>

      {/* Mobile collapsible menu */}
      {menuOpen && (
        <ul
          id="mobile-nav-panel"
          className="md:hidden mt-gutter-sm pt-gutter-sm border-t border-outline-variant flex flex-col gap-gutter-xs font-label text-label-md uppercase tracking-wider"
        >
          {NAV_ITEMS.map((item) => {
            const active = isRouteActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center justify-between min-h-[44px] px-gutter-md py-gutter-xs border transition-colors duration-150 ${
                    active
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface text-on-surface border-outline-variant hover:bg-primary hover:text-on-primary hover:border-primary'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <span aria-hidden="true">•</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {/* Desktop & tablet editorial section rail */}
      <ul className="hidden md:flex flex-wrap items-center justify-center gap-x-gutter-sm gap-y-gutter-xs font-label text-label-md uppercase tracking-widest">
        {NAV_ITEMS.map((item, idx) => {
          const active = isRouteActive(pathname, item.href);
          return (
            <Fragment key={item.href}>
              {idx > 0 && (
                <li aria-hidden="true" className="text-outline select-none">
                  •
                </li>
              )}
              <li>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex items-center min-h-[44px] px-gutter-sm py-gutter-xs transition-colors duration-150 ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface hover:bg-primary hover:text-on-primary'
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            </Fragment>
          );
        })}
      </ul>
    </nav>
  );
}
