'use client';

import { useRef, useState, type FormEvent } from 'react';
import type { Pastor } from '@/lib/types';
import { WITA_TIMEZONE } from '@/lib/wita';
import { AdminFeedbackBanner } from './AdminFeedbackBanner';

interface AdminPastorsManagerProps {
  initialPastors: Pastor[];
}

function formatCreatedAtWita(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: WITA_TIMEZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function AdminPastorsManager({
  initialPastors,
}: AdminPastorsManagerProps) {
  const [pastors, setPastors] = useState<Pastor[]>(initialPastors);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const [namaPendeta, setNamaPendeta] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const formSectionRef = useRef<HTMLElement>(null);
  const namaInputRef = useRef<HTMLInputElement>(null);

  function resetForm(focus = false) {
    setEditingId(null);
    setNamaPendeta('');
    if (focus) {
      formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      namaInputRef.current?.focus();
    }
  }

  function startEdit(item: Pastor) {
    setEditingId(item.id);
    setConfirmDeleteId(null);
    setNamaPendeta(item.nama_pendeta);
    setFeedback(null);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    namaInputRef.current?.focus();
  }

  async function refreshPastors() {
    const res = await fetch('/api/pastors');
    if (res.ok) {
      const payload = (await res.json()) as { data?: Pastor[] };
      if (Array.isArray(payload.data)) {
        setPastors(payload.data);
      }
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    if (!namaPendeta.trim()) {
      setFeedback({
        type: 'error',
        text: 'Nama pendeta wajib diisi.',
      });
      namaInputRef.current?.focus();
      return;
    }

    setIsSaving(true);
    setFeedback(null);

    const targetUrl =
      editingId !== null ? `/api/pastors/${editingId}` : '/api/pastors';
    const method = editingId !== null ? 'PUT' : 'POST';

    try {
      const res = await fetch(targetUrl, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nama_pendeta: namaPendeta }),
      });

      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: payload.error || 'Gagal menyimpan data pendeta.',
        });
        return;
      }

      await refreshPastors();
      const wasEditing = editingId !== null;
      resetForm(false);
      setFeedback({
        type: 'success',
        text: wasEditing
          ? 'Data pendeta berhasil diperbarui.'
          : 'Pendeta baru berhasil ditambahkan ke daftar.',
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Koneksi gagal saat menyimpan data pendeta.',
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
      const res = await fetch(`/api/pastors/${id}`, { method: 'DELETE' });
      const payload = (await res.json()) as { error?: string };

      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: payload.error || 'Gagal menghapus data pendeta.',
        });
        return;
      }

      setPastors((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) resetForm(false);
      setConfirmDeleteId(null);
      setFeedback({
        type: 'success',
        text: 'Data pendeta berhasil dihapus.',
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Koneksi gagal saat menghapus data pendeta.',
      });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <p className="font-body text-body-sm text-on-surface-variant">
          Daftar pendeta di bawah ini ditampilkan pada halaman Profil Gereja dan digunakan oleh Imanuel AI Assistant.
        </p>
        <button
          type="button"
          onClick={() => {
            setFeedback(null);
            resetForm(true);
          }}
          className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm bg-primary text-on-primary border border-primary font-label text-label-lg uppercase tracking-wider hover:bg-surface hover:text-on-surface transition-colors duration-150"
        >
          <span>+ Tambah Pendeta</span>
        </button>
      </div>

      <AdminFeedbackBanner feedback={feedback} />

      {pastors.length === 0 ? (
        <section className="border-2 border-dashed border-primary bg-surface-container-low p-gutter-xl">
          <p className="font-body text-body-md text-on-surface-variant">
            Belum ada data pendeta pada tabel pastors. Gunakan formulir di bawah untuk menambahkan pendeta.
          </p>
        </section>
      ) : (
        <>
          {/* Mobile Reflow Cards (< md) */}
          <section className="md:hidden flex flex-col divide-y-2 divide-primary border border-primary bg-surface">
            {pastors.map((item, idx) => (
              <article key={item.id} className="p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm uppercase text-on-surface-variant tabular-nums">
                  Pendeta #{idx + 1} • Terdaftar {formatCreatedAtWita(item.created_at)}
                </span>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  {item.nama_pendeta}
                </h2>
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
                  <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider w-16">
                    No
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider">
                    Nama Pendeta
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider">
                    Waktu Ditambahkan
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {pastors.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-surface-container-low transition-colors duration-150">
                    <td className="py-gutter-sm px-gutter-md font-body text-body-md tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="py-gutter-sm px-gutter-md font-headline text-headline-sm">
                      {item.nama_pendeta}
                    </td>
                    <td className="py-gutter-sm px-gutter-md font-body text-body-md tabular-nums whitespace-nowrap">
                      {formatCreatedAtWita(item.created_at)}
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
              ? 'Ubah Data Pendeta'
              : 'Formulir Tambah Pendeta Baru'}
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
          className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-end"
        >
          <div className="flex flex-col gap-gutter-xs md:col-span-2">
            <label htmlFor="pastor-nama" className="font-label text-label-sm uppercase">
              Nama Pendeta
            </label>
            <input
              ref={namaInputRef}
              id="pastor-nama"
              type="text"
              required
              value={namaPendeta}
              onChange={(e) => setNamaPendeta(e.target.value)}
              placeholder="Contoh: Pdt. Nama Pendeta, S.Th."
              className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="w-full md:w-auto min-h-[44px] px-gutter-lg py-gutter-sm bg-primary text-on-primary border border-primary font-label text-label-md uppercase hover:bg-surface hover:text-on-surface disabled:opacity-60 transition-colors duration-150"
            >
              {isSaving
                ? 'Menyimpan...'
                : editingId !== null
                  ? 'Perbarui Pendeta'
                  : 'Simpan Pendeta'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
