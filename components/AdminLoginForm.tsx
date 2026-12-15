'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';

export function AdminLoginForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const identifierRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const cleanIdentifier = identifier.trim();
    if (!cleanIdentifier || !password) {
      setErrorMessage('Email atau username dan kata sandi wajib diisi.');
      if (!cleanIdentifier) {
        identifierRef.current?.focus();
      }
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: cleanIdentifier, password }),
      });

      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        setErrorMessage(data.error || 'Login gagal. Periksa kembali kredensial Anda.');
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch {
      setErrorMessage('Gagal terhubung ke server autentikasi. Coba beberapa saat lagi.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="min-h-screen flex flex-col items-center justify-center px-gutter-md py-gutter-xl"
    >
      <div className="w-full max-w-md flex flex-col gap-gutter-lg">
        {/* Masthead Mini */}
        <header className="text-center border-b-2 border-primary pb-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant">
            PORTAL PENGELOLA INFORMASI
          </span>
          <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
            GPIG Imanuel
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant">
            Autentikasi Admin
          </p>
        </header>

        {/* Login Card */}
        <section className="bg-surface-container-low border-4 border-double border-primary p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="border-b border-primary pb-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-surface">
              Masuk ke Dashboard Admin
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant mt-gutter-xs">
              Hanya pengelola aktif gereja yang dapat memperbarui jadwal, pelayanan, pengumuman, dan kegiatan.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md">
            {errorMessage && (
              <div
                role="alert"
                className="border border-error bg-error-container text-on-error-container p-gutter-sm font-body text-body-sm"
              >
                {errorMessage}
              </div>
            )}

            <div className="flex flex-col gap-gutter-xs w-full">
              <label
                htmlFor="login-identifier"
                className="font-label text-label-md text-on-surface uppercase tracking-wider"
              >
                Email atau Username
              </label>
              <div className="relative flex items-center">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  aria-hidden="true"
                  className="absolute left-gutter-md text-on-surface-variant pointer-events-none"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M5 20a7 7 0 0 1 14 0" />
                </svg>
                <input
                  ref={identifierRef}
                  id="login-identifier"
                  name="identifier"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="username atau email@example.id"
                  required
                  className="w-full min-h-[44px] pl-10 pr-gutter-md py-gutter-sm bg-surface-container-lowest text-on-surface border border-primary font-body text-body-md placeholder:text-outline"
                />
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs w-full">
              <label
                htmlFor="login-password"
                className="font-label text-label-md text-on-surface uppercase tracking-wider"
              >
                Kata Sandi
              </label>
              <div className="relative flex items-center">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  aria-hidden="true"
                  className="absolute left-gutter-md text-on-surface-variant pointer-events-none"
                >
                  <rect x="5" y="11" width="14" height="9" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </svg>
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  required
                  className="w-full min-h-[44px] pl-10 pr-12 py-gutter-sm bg-surface-container-lowest text-on-surface border border-primary font-body text-body-md placeholder:text-outline"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'
                  }
                  aria-pressed={showPassword}
                  className="absolute right-0 min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors duration-150"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    aria-hidden="true"
                  >
                    {showPassword ? (
                      <>
                        <path d="M3 3l18 18" />
                        <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                        <path d="M9.9 5.1A10.4 10.4 0 0 1 12 5c6 0 10 7 10 7a16.8 16.8 0 0 1-3.3 4.3" />
                        <path d="M6.6 6.6A17.2 17.2 0 0 0 2 12s4 7 10 7a10.4 10.4 0 0 0 4.4-1" />
                      </>
                    ) : (
                      <>
                        <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z" />
                        <circle cx="12" cy="12" r="3" />
                      </>
                    )}
                  </svg>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[44px] mt-gutter-sm inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-primary text-on-primary border border-primary font-label text-label-lg uppercase tracking-wider hover:bg-surface hover:text-on-surface disabled:opacity-60 transition-colors duration-150"
            >
              {isSubmitting ? 'Memverifikasi...' : 'Masuk ke Dashboard'}
            </button>
          </form>

          <div className="border-t border-outline-variant pt-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm font-body text-body-sm text-on-surface-variant">
            <span>Bukan pengelola?</span>
            <Link
              href="/"
              className="min-h-[44px] inline-flex items-center underline underline-offset-4 text-on-surface hover:bg-primary hover:text-on-primary px-gutter-xs transition-colors duration-150"
            >
              ← Kembali ke Beranda
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
