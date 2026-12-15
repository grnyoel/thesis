import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import '@fontsource/ibm-plex-mono/latin-600.css';
import '@fontsource/libre-caslon-text/latin-400-italic.css';
import '@fontsource/libre-caslon-text/latin-400.css';
import '@fontsource/libre-caslon-text/latin-700.css';
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Beranda | Gereja Imanuel Kota Gorontalo',
    template: '%s | Gereja Imanuel Kota Gorontalo',
  },
  description:
    'Portal informasi pelayanan resmi Gereja Imanuel Kota Gorontalo: jadwal ibadah, pelayanan mingguan, pengumuman, agenda kegiatan, dan Immanuel AI Assistant.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="id" className="h-full">
      <body className="min-h-full bg-surface text-on-surface font-body antialiased">
        <a href="#main-content" className="skip-link">
          Langsung ke konten utama
        </a>
        {children}
      </body>
    </html>
  );
}
