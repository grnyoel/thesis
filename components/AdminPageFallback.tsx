export function AdminPageFallback({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen max-w-5xl mx-auto px-gutter-md py-section flex flex-col justify-center"
    >
      <div className="border-4 border-double border-primary bg-surface-container-low p-gutter-xl">
        <p className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant">
          PANEL ADMIN • ZONA WAKTU WITA
        </p>
        <p className="font-body text-body-md text-on-surface mt-gutter-sm">
          {label}
        </p>
      </div>
    </div>
  );
}
