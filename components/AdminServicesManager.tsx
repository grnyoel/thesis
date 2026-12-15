'use client';

import { useRef, useState, type FormEvent } from 'react';
import type { WeeklyService } from '@/lib/types';
import { formatTanggalIndonesia } from '@/lib/wita';
import { AdminFeedbackBanner } from './AdminFeedbackBanner';

interface AdminServicesManagerProps {
  initialServices: WeeklyService[];
}

export function AdminServicesManager({
  initialServices,
}: AdminServicesManagerProps) {
  const [services, setServices] = useState<WeeklyService[]>(initialServices);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const [tanggalIbadah, setTanggalIbadah] = useState('');
  const [temaIbadah, setTemaIbadah] = useState('');
  const [pelayanFirman, setPelayanFirman] = useState('');
  const [pembacaanAlkitab, setPembacaanAlkitab] = useState('');
  const [keterangan, setKeterangan] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const formSectionRef = useRef<HTMLElement>(null);
  const dateInputRef = useRef<HTMLInputElement>(null);

  function resetForm(focus = false) {
    setEditingId(null);
    setTanggalIbadah('');
    setTemaIbadah('');
    setPelayanFirman('');
    setPembacaanAlkitab('');
    setKeterangan('');
    if (focus) {
      formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      dateInputRef.current?.focus();
    }
  }

  function startEdit(item: WeeklyService) {
    setEditingId(item.id);
    setConfirmDeleteId(null);
    setTanggalIbadah(item.tanggal_ibadah);
    setTemaIbadah(item.tema_ibadah);
    setPelayanFirman(item.pelayan_firman);
    setPembacaanAlkitab(item.pembacaan_alkitab);
    setKeterangan(item.keterangan);
    setFeedback(null);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    dateInputRef.current?.focus();
  }

  async function refreshServices() {
    const res = await fetch('/api/services');
    if (res.ok) {
      const payload = (await res.json()) as { data?: WeeklyService[] };
      if (Array.isArray(payload.data)) {
        setServices(payload.data);
      }
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    if (
      !tanggalIbadah.trim() ||
      !temaIbadah.trim() ||
      !pelayanFirman.trim() ||
      !pembacaanAlkitab.trim()
    ) {
      setFeedback({
        type: 'error',
        text: 'Tanggal ibadah, tema, pelayan firman, dan pembacaan Alkitab wajib diisi.',
      });
      return;
    }

    setIsSaving(true);
    setFeedback(null);

    const targetUrl =
      editingId !== null ? `/api/services/${editingId}` : '/api/services';
    const method = editingId !== null ? 'PUT' : 'POST';

    try {
      const res = await fetch(targetUrl, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tanggal_ibadah: tanggalIbadah,
          tema_ibadah: temaIbadah,
          pelayan_firman: pelayanFirman,
          pembacaan_alkitab: pembacaanAlkitab,
          keterangan,
        }),
      });

      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: payload.error || 'Gagal menyimpan data pelayanan mingguan.',
        });
        return;
      }

      await refreshServices();
      const wasEditing = editingId !== null;
      resetForm(false);
      setFeedback({
        type: 'success',
        text: wasEditing
          ? 'Data pelayanan mingguan berhasil diperbarui.'
          : 'Data pelayanan mingguan baru berhasil ditambahkan.',
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Koneksi gagal saat menyimpan pelayanan mingguan.',
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (deletingId !== null) return;
    setDeletingId(id);
    setFeedback(null);

    try {
      const res = await fetch(`/api/services/${id}`, { method: 'DELETE' });
      const payload = (await res.json()) as { error?: string };

      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: payload.error || 'Gagal menghapus data pelayanan mingguan.',
        });
        return;
      }

      setServices((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) resetForm(false);
      setConfirmDeleteId(null);
      setFeedback({
        type: 'success',
        text: 'Data pelayanan mingguan berhasil dihapus.',
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Koneksi gagal saat menghapus pelayanan mingguan.',
      });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <p className="font-body text-body-sm text-on-surface-variant">
          Data merepresentasikan pelayanan mingguan yang telah dikonfirmasi.
        </p>
        <button
          type="button"
          onClick={() => {
            setFeedback(null);
            resetForm(true);
          }}
          className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm bg-primary text-on-primary border border-primary font-label text-label-lg uppercase tracking-wider hover:bg-surface hover:text-on-surface transition-colors duration-150"
        >
          <span>+ Tambah Pelayanan</span>
        </button>
      </div>

      <AdminFeedbackBanner feedback={feedback} />

      {services.length === 0 ? (
        <section className="border-2 border-dashed border-primary bg-surface-container-low p-gutter-xl">
          <p className="font-body text-body-md text-on-surface-variant">
            Belum ada catatan pelayanan mingguan. Gunakan formulir di bawah untuk menambahkan pelayanan yang telah dikonfirmasi.
          </p>
        </section>
      ) : (
        <>
          {/* Mobile Reflow Cards (< md) */}
          <section className="md:hidden flex flex-col divide-y-2 divide-primary border border-primary bg-surface">
            {services.map((item) => (
              <article key={item.id} className="p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm uppercase text-on-surface-variant tabular-nums">
                  {formatTanggalIndonesia(item.tanggal_ibadah, { style: 'short' })}
                </span>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  {item.tema_ibadah}
                </h2>
                <p className="font-body text-body-sm text-on-surface">
                  Pelayan: {item.pelayan_firman}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Bacaan: {item.pembacaan_alkitab}
                </p>
                <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="min-h-[44px] px-gutter-md border border-primary font-label text-label-sm uppercase hover:bg-primary hover:text-on-primary transition-colors duration-150"
                  >
                    Ubah
                  </button>
                  {confirmDeleteId === item.id ? (
                    <>
                      <button
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={() => void handleDelete(item.id)}
                        className="min-h-[44px] px-gutter-md bg-error text-on-error border border-error font-label text-label-sm uppercase disabled:opacity-60"
                      >
                        {deletingId === item.id ? 'Menghapus...' : 'Konfirmasi Hapus'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[44px] px-gutter-md border border-primary font-label text-label-sm uppercase"
                      >
                        Batal
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="min-h-[44px] px-gutter-md border border-error text-error font-label text-label-sm uppercase hover:bg-error hover:text-on-error transition-colors duration-150"
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </article>
            ))}
          </section>

          {/* Desktop & Tablet CRUD Table (md+) */}
          <section className="hidden md:block w-full overflow-x-auto border border-primary bg-surface">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-primary bg-surface-container">
                  <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider">
                    Tanggal Ibadah
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider">
                    Tema Ibadah
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider">
                    Pelayan Firman
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider">
                    Pembacaan Alkitab
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {services.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-container-low transition-colors duration-150">
                    <td className="py-gutter-sm px-gutter-md font-body text-body-md tabular-nums whitespace-nowrap">
                      {formatTanggalIndonesia(item.tanggal_ibadah, { style: 'short' })}
                    </td>
                    <td className="py-gutter-sm px-gutter-md font-headline text-headline-sm">
                      {item.tema_ibadah}
                    </td>
                    <td className="py-gutter-sm px-gutter-md font-body text-body-md">
                      {item.pelayan_firman}
                    </td>
                    <td className="py-gutter-sm px-gutter-md font-body text-body-md">
                      {item.pembacaan_alkitab}
                    </td>
                    <td className="py-gutter-sm px-gutter-md text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-gutter-sm">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="min-h-[44px] px-gutter-sm font-label text-label-sm uppercase underline underline-offset-4 hover:bg-primary hover:text-on-primary transition-colors duration-150"
                        >
                          Ubah
                        </button>
                        {confirmDeleteId === item.id ? (
                          <>
                            <button
                              type="button"
                              disabled={deletingId === item.id}
                              onClick={() => void handleDelete(item.id)}
                              className="min-h-[44px] px-gutter-sm bg-error text-on-error font-label text-label-sm uppercase disabled:opacity-60"
                            >
                              {deletingId === item.id ? 'Menghapus...' : 'Konfirmasi'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="min-h-[44px] px-gutter-sm border border-primary font-label text-label-sm uppercase"
                            >
                              Batal
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="min-h-[44px] px-gutter-sm font-label text-label-sm uppercase text-error underline underline-offset-4 hover:bg-error hover:text-on-error transition-colors duration-150"
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}

      {/* Inline Form */}
      <section
        ref={formSectionRef}
        className="bg-surface-container-low border-2 border-dashed border-primary p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-primary pb-gutter-xs">
          <h2 className="font-headline text-headline-md text-on-surface">
            {editingId !== null
              ? 'Ubah Pelayanan Mingguan'
              : 'Formulir Pelayanan Mingguan Terkonfirmasi'}
          </h2>
          {editingId !== null && (
            <button
              type="button"
              onClick={() => resetForm(false)}
              className="min-h-[44px] px-gutter-md border border-primary bg-surface font-label text-label-sm uppercase hover:bg-primary hover:text-on-primary transition-colors duration-150"
            >
              Batal Ubah
            </button>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md"
        >
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="service-tanggal" className="font-label text-label-sm uppercase">
              Tanggal Ibadah
            </label>
            <input
              ref={dateInputRef}
              id="service-tanggal"
              type="date"
              required
              value={tanggalIbadah}
              onChange={(e) => setTanggalIbadah(e.target.value)}
              className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="service-tema" className="font-label text-label-sm uppercase">
              Tema Ibadah
            </label>
            <input
              id="service-tema"
              type="text"
              required
              value={temaIbadah}
              onChange={(e) => setTemaIbadah(e.target.value)}
              placeholder="Contoh: Pengharapan yang Menyatukan"
              className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="service-pelayan" className="font-label text-label-sm uppercase">
              Pelayan Firman
            </label>
            <input
              id="service-pelayan"
              type="text"
              required
              value={pelayanFirman}
              onChange={(e) => setPelayanFirman(e.target.value)}
              placeholder="Contoh: Pdt. Nama Pelayan, S.Th."
              className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="service-alkitab" className="font-label text-label-sm uppercase">
              Pembacaan Alkitab
            </label>
            <input
              id="service-alkitab"
              type="text"
              required
              value={pembacaanAlkitab}
              onChange={(e) => setPembacaanAlkitab(e.target.value)}
              placeholder="Contoh: Yesaya 40:1-11"
              className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs md:col-span-2">
            <label htmlFor="service-keterangan" className="font-label text-label-sm uppercase">
              Keterangan
            </label>
            <input
              id="service-keterangan"
              type="text"
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Catatan tambahan (misalnya ibadah pagi & sore)"
              className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            />
          </div>

          <div className="md:col-span-2 flex justify-end pt-gutter-xs">
            <button
              type="submit"
              disabled={isSaving}
              className="min-h-[44px] px-gutter-lg py-gutter-sm bg-primary text-on-primary border border-primary font-label text-label-md uppercase hover:bg-surface hover:text-on-surface disabled:opacity-60 transition-colors duration-150"
            >
              {isSaving
                ? 'Menyimpan...'
                : editingId !== null
                  ? 'Perbarui Pelayanan'
                  : 'Simpan Pelayanan'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
