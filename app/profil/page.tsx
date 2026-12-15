import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { PublicShell } from '@/components/PublicShell';
import { listPastors } from '@/lib/church-data';
import { getPublicShellData } from '@/lib/shell-data';

export const metadata: Metadata = {
  title: 'Profil Gereja',
  description:
    'Identitas resmi, direktori kontak, visi, misi, dan sejarah singkat Gereja Imanuel Kota Gorontalo.',
};

function ProfilLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-xl"
    >
      <div className="border-b border-primary pb-gutter-xs flex justify-between font-label text-label-sm uppercase text-on-surface-variant">
        <span>KOTA GORONTALO</span>
        <span>Memuat Profil Gereja...</span>
      </div>
      <div className="h-40 bg-surface-container-low border border-outline-variant p-gutter-lg flex items-center justify-center">
        <p className="font-body text-body-md text-on-surface-variant">
          Sedang mengambil data profil Gereja Imanuel Kota Gorontalo...
        </p>
      </div>
    </div>
  );
}

async function ProfilContent() {
  await connection();

  const [shellData, pastors] = await Promise.all([
    getPublicShellData(),
    listPastors(),
  ]);
  const profile = shellData.profile;

  const missionItems = profile?.misi
    ? profile.misi
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
    : [];

  return (
    <PublicShell
      profile={profile}
      sundaySchedule={shellData.sundaySchedule}
      todayDisplay={shellData.todayDisplay}
    >
      {profile ? (
        <>
          {/* Header & Identity Almanac */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg border-b-2 border-primary pb-gutter-xl">
            <div className="lg:col-span-7 flex flex-col gap-gutter-md min-w-0">
              <span className="font-label text-label-md uppercase tracking-widest text-on-surface-variant">
                IDENTITAS &amp; SEJARAH GEREJA
              </span>
              <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
                Profil {profile.nama_gereja}
              </h1>
              {profile.slogan && (
                <p className="font-headline italic text-headline-sm text-on-surface-variant">
                  &ldquo;{profile.slogan}&rdquo;
                </p>
              )}
              {profile.deskripsi && (
                <p className="font-body text-body-md text-on-surface text-pretty max-w-prose">
                  {profile.deskripsi}
                </p>
              )}

              <figure className="pt-gutter-sm">
                <img
                  src="/images/gereja-imanuel-ilustrasi.svg"
                  alt={`Ilustrasi gedung ${profile.nama_gereja}`}
                  width={760}
                  height={320}
                  fetchPriority="high"
                  className="w-full h-auto max-h-72 object-contain mx-auto"
                />
                <figcaption className="border-t border-primary pt-gutter-xs mt-gutter-xs font-body text-body-sm text-on-surface-variant">
                  Gedung Ibadah Utama {profile.nama_gereja} ({profile.alamat}).
                </figcaption>
              </figure>
            </div>

            {/* Right Column: Kontak & Data Resmi */}
            <aside className="lg:col-span-5 lg:border-l lg:border-primary lg:pl-gutter-lg flex flex-col gap-gutter-lg min-w-0">
              <div className="bg-surface-container-low border-4 border-double border-primary p-gutter-lg flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-md text-on-surface border-b-2 border-primary pb-gutter-xs">
                  Direktori Resmi
                </h2>
                <dl className="flex flex-col divide-y divide-outline-variant font-body text-body-md">
                  <div className="py-gutter-sm flex flex-col gap-gutter-xs">
                    <dt className="font-label text-label-sm uppercase text-on-surface-variant">
                      Ketua Jemaat
                    </dt>
                    <dd className="text-on-surface font-medium">
                      {profile.nama_pendeta}
                    </dd>
                  </div>
                  {pastors.length > 0 && (
                    <div className="py-gutter-sm flex flex-col gap-gutter-xs">
                      <dt className="font-label text-label-sm uppercase text-on-surface-variant">
                        Daftar Pendeta Gereja
                      </dt>
                      <dd className="text-on-surface">
                        <ul className="flex flex-col gap-gutter-xs">
                          {pastors.map((pastor) => (
                            <li key={pastor.id} className="font-medium">
                              {pastor.nama_pendeta}
                            </li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  )}
                  <div className="py-gutter-sm flex flex-col gap-gutter-xs">
                    <dt className="font-label text-label-sm uppercase text-on-surface-variant">
                      Alamat Lengkap
                    </dt>
                    <dd className="text-on-surface">{profile.alamat}</dd>
                  </div>
                  <div className="py-gutter-sm flex flex-wrap justify-between gap-gutter-sm">
                    <dt className="font-label text-label-sm uppercase text-on-surface-variant">
                      Telepon
                    </dt>
                    <dd className="text-on-surface tabular-nums">
                      {profile.telepon || 'Belum dicantumkan'}
                    </dd>
                  </div>
                  <div className="py-gutter-sm flex flex-wrap justify-between gap-gutter-sm">
                    <dt className="font-label text-label-sm uppercase text-on-surface-variant">
                      Email
                    </dt>
                    <dd className="text-on-surface break-all">
                      {profile.email ? (
                        <a
                          href={`mailto:${profile.email}`}
                          className="underline underline-offset-4 hover:bg-primary hover:text-on-primary px-gutter-xs transition-colors duration-150"
                        >
                          {profile.email}
                        </a>
                      ) : (
                        'Belum dicantumkan'
                      )}
                    </dd>
                  </div>
                  <div className="py-gutter-sm flex flex-wrap justify-between gap-gutter-sm">
                    <dt className="font-label text-label-sm uppercase text-on-surface-variant">
                      Facebook
                    </dt>
                    <dd className="text-on-surface">
                      {profile.facebook || 'Belum dicantumkan'}
                    </dd>
                  </div>
                  <div className="py-gutter-sm flex flex-wrap justify-between gap-gutter-sm">
                    <dt className="font-label text-label-sm uppercase text-on-surface-variant">
                      Instagram
                    </dt>
                    <dd className="text-on-surface">
                      {profile.instagram || 'Belum dicantumkan'}
                    </dd>
                  </div>
                </dl>
              </div>
            </aside>
          </section>

          {/* Visi, Misi & Sejarah (3-column ruled band) */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg border-b border-primary pb-gutter-xl">
            <div className="flex flex-col gap-gutter-sm min-w-0">
              <span className="font-label text-label-md uppercase tracking-widest text-on-surface-variant border-b border-primary pb-gutter-xs">
                Visi
              </span>
              <h2 className="font-headline text-headline-md text-on-surface">
                Arah Pelayanan Jemaat
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                {profile.visi || 'Data visi gereja belum diisi.'}
              </p>
            </div>

            <div className="md:border-l md:border-primary md:pl-gutter-lg flex flex-col gap-gutter-sm min-w-0">
              <span className="font-label text-label-md uppercase tracking-widest text-on-surface-variant border-b border-primary pb-gutter-xs">
                Misi
              </span>
              <h2 className="font-headline text-headline-md text-on-surface">
                Pilar Pelayanan
              </h2>
              {missionItems.length > 0 ? (
                <ul className="font-body text-body-md text-on-surface-variant flex flex-col gap-gutter-xs list-disc pl-gutter-md">
                  {missionItems.map((mission, idx) => (
                    <li key={idx}>{mission}</li>
                  ))}
                </ul>
              ) : (
                <p className="font-body text-body-md text-on-surface-variant">
                  Data misi gereja belum diisi.
                </p>
              )}
            </div>

            <div className="md:border-l md:border-primary md:pl-gutter-lg flex flex-col gap-gutter-sm min-w-0">
              <span className="font-label text-label-md uppercase tracking-widest text-on-surface-variant border-b border-primary pb-gutter-xs">
                Sejarah Singkat
              </span>
              <h2 className="font-headline text-headline-md text-on-surface">
                Jejak Perjalanan Gereja
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                {profile.sejarah_gereja || 'Data sejarah gereja belum diisi.'}
              </p>
            </div>
          </section>
        </>
      ) : (
        <section className="border-4 border-double border-primary bg-surface-container-low p-gutter-xl flex flex-col gap-gutter-md">
          <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant">
            PROFIL BELUM TERSEDIA
          </span>
          <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
            Data Profil Gereja Belum Diisi
          </h1>
          <p className="font-body text-body-md text-on-surface-variant max-w-prose">
            Profil resmi Gereja Imanuel Kota Gorontalo belum ditambahkan oleh admin. Silakan kembali ke Beranda atau tanyakan jadwal melalui Immanuel AI Assistant.
          </p>
          <div className="flex flex-wrap gap-gutter-md">
            <Link
              href="/"
              className="inline-flex items-center justify-center min-h-[44px] px-gutter-lg py-gutter-sm bg-primary text-on-primary border border-primary font-label text-label-md uppercase tracking-wider hover:bg-surface hover:text-on-surface transition-colors duration-150"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </section>
      )}
    </PublicShell>
  );
}

export default function ProfilPage() {
  return (
    <Suspense fallback={<ProfilLoadingFallback />}>
      <ProfilContent />
    </Suspense>
  );
}
