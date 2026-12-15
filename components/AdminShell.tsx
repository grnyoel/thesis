import Link from 'next/link';
import type { ReactNode } from 'react';
import type { AdminSessionUser } from '@/lib/types';
import { AdminSidebarNav } from './AdminSidebarNav';

interface AdminShellProps {
  admin: AdminSessionUser;
  eyebrow: string;
  title: string;
  children: ReactNode;
}

export function AdminShell({ admin, eyebrow, title, children }: AdminShellProps) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12">
      <AdminSidebarNav />

      <main
        id="main-content"
        tabIndex={-1}
        className="lg:col-span-9 xl:col-span-10 p-gutter-md sm:p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-xl min-w-0"
      >
        <header className="flex flex-wrap items-center justify-between gap-gutter-md border-b-2 border-primary pb-gutter-md">
          <div className="min-w-0">
            <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant block">
              {eyebrow}
            </span>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
              {title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm sm:gap-gutter-md">
            <span className="font-label text-label-sm uppercase px-gutter-sm py-gutter-xs border border-primary bg-surface-container-low">
              Admin: {admin.username}
            </span>
            <Link
              href="/"
              className="min-h-[44px] inline-flex items-center font-label text-label-sm uppercase underline underline-offset-4 hover:bg-primary hover:text-on-primary px-gutter-xs transition-colors duration-150"
            >
              Lihat Website Publik →
            </Link>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}
