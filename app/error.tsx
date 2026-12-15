'use client';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen max-w-3xl mx-auto px-gutter-md py-section flex flex-col justify-center">
      <div className="border-4 border-double border-primary bg-surface-container-low p-gutter-xl flex flex-col gap-gutter-md">
        <span className="font-label text-label-sm uppercase tracking-widest text-error">
          Gangguan Sistem
        </span>
        <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
          Halaman Tidak Dapat Dimuat
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Terjadi kendala saat mengambil data pelayanan gereja dari server. Silakan muat ulang halaman ini untuk mencoba kembali.
        </p>
        <div>
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center justify-center min-h-[44px] px-gutter-lg py-gutter-sm bg-primary text-on-primary border border-primary font-label text-label-md uppercase tracking-wider hover:bg-surface hover:text-on-surface transition-colors duration-150"
          >
            Muat Ulang Halaman
          </button>
        </div>
      </div>
    </div>
  );
}
