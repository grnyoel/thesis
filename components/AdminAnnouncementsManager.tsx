'use client';

import { useRef, useState, type FormEvent } from 'react';
import type { Announcement, AnnouncementStatus } from '@/lib/types';
import { formatTanggalIndonesia } from '@/lib/wita';
import { AdminFeedbackBanner } from './AdminFeedbackBanner';

interface AdminAnnouncementsManagerProps {
  initialAnnouncements: Announcement[];
}

export function AdminAnnouncementsManager({
  initialAnnouncements,
}: AdminAnnouncementsManagerProps) {
  const [announcements, setAnnouncements] =
    useState<Announcement[]>(initialAnnouncements);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const [judul, setJudul] = useState('');
  const [tanggalMulai, setTanggalMulai] = useState('');
  const [tanggalBerakhir, setTanggalBerakhir] = useState('');
  const [status, setStatus] = useState<AnnouncementStatus>('aktif');
  const [isi, setIsi] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const formSectionRef = useRef<HTMLElement>(null);
  const judulInputRef = useRef<HTMLInputElement>(null);

  function resetForm(focus = false) {
    setEditingId(null);
    setJudul('');
    setTanggalMulai('');
    setTanggalBerakhir('');
    setStatus('aktif');
    setIsi('');
    if (focus) {
      formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      judulInputRef.current?.focus();
    }
  }

  function startEdit(item: Announcement) {
    setEditingId(item.id);
    setConfirmDeleteId(null);
    setJudul(item.judul);
    setTanggalMulai(item.tanggal_mulai);
    setTanggalBerakhir(item.tanggal_berakhir);
    setStatus(item.effective_status);
    setIsi(item.isi);
    setFeedback(null);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    judulInputRef.current?.focus();
  }

  async function refreshAnnouncements() {
    const res = await fetch('/api/announcements?status=semua');
    if (res.ok) {
      const payload = (await res.json()) as { data?: Announcement[] };
      if (Array.isArray(payload.data)) {
        setAnnouncements(payload.data);
      }
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    if (
      !judul.trim() ||
      !isi.trim() ||
      !tanggalMulai.trim() ||
      !tanggalBerakhir.trim()
    ) {
      setFeedback({
        type: 'error',
        text: 'Judul, tanggal mulai, tanggal berakhir, dan isi pengumuman wajib diisi.',
      });
      return;
    }

    if (tanggalBerakhir < tanggalMulai) {
      setFeedback({
        type: 'error',
        text: 'Tanggal berakhir tidak boleh lebih awal dari tanggal mulai.',
      });
      return;
    }

    setIsSaving(true);
    setFeedback(null);

    const targetUrl =
      editingId !== null
        ? `/api/announcements/${editingId}`
        : '/api/announcements';
    const method = editingId !== null ? 'PUT' : 'POST';

    try {
      const res = await fetch(targetUrl, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          judul,
          isi,
          tanggal_mulai: tanggalMulai,
          tanggal_berakhir: tanggalBerakhir,
          status,
        }),
      });

      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: payload.error || 'Gagal menyimpan pengumuman.',
        });
        return;
      }

      await refreshAnnouncements();
      const wasEditing = editingId !== null;
      resetForm(false);
      setFeedback({
        type: 'success',
        text: wasEditing
          ? 'Pengumuman berhasil diperbarui.'
          : 'Pengumuman baru berhasil ditambahkan.',
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Koneksi gagal saat menyimpan pengumuman.',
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
      const res = await fetch(`/api/announcements/${id}`, { method: 'DELETE' });
      const payload = (await res.json()) as { error?: string };

      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: payload.error || 'Gagal menghapus pengumuman.',
        });
        return;
      }

      setAnnouncements((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) resetForm(false);
      setConfirmDeleteId(null);
      setFeedback({ type: 'success', text: 'Pengumuman berhasil dihapus.' });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Koneksi gagal saat menghapus pengumuman.',
      });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <p className="font-body text-body-sm text-on-surface-variant">
          Pengumuman yang melewati tanggal berakhir otomatis menjadi status Arsip (WITA).
        </p>
        <button
          type="button"
          onClick={() => {
            setFeedback(null);
            resetForm(true);
          }}
          className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm bg-primary text-on-primary border border-primary font-label text-label-lg uppercase tracking-wider hover:bg-surface hover:text-on-surface transition-colors duration-150"
        >
          <span>+ Tambah Pengumuman</span>
        </button>
      </div>

      <AdminFeedbackBanner feedback={feedback} />

      {announcements.length === 0 ? (
        <section className="border-2 border-dashed border-primary bg-surface-container-low p-gutter-xl">
          <p className="font-body text-body-md text-on-surface-variant">
            Belum ada pengumuman yang tersimpan. Gunakan formulir di bawah untuk membuat pengumuman baru.
          </p>
        </section>
      ) : (
        <>
          {/* Mobile Reflow Cards (< md) */}
          <section className="md:hidden flex flex-col divide-y-2 divide-primary border border-primary bg-surface">
            {announcements.map((item) => {
              const isArchive = item.effective_status === 'arsip';
              return (
                <article key={item.id} className="p-gutter-md flex flex-col gap-gutter-xs">
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <h2 className="font-headline text-headline-sm text-on-surface">
                      {item.judul}
                    </h2>
                    <span
                      className={`font-label text-label-sm uppercase px-gutter-xs shrink-0 ${
                        isArchive
                          ? 'bg-surface-container-high text-on-surface-variant'
                          : 'bg-success-container text-on-success-container'
                      }`}
                    >
                      {isArchive ? 'Arsip' : 'Aktif'}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                    {formatTanggalIndonesia(item.tanggal_mulai, { style: 'short' })} s.d.{' '}
                    {formatTanggalIndonesia(item.tanggal_berakhir, { style: 'short' })}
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
              );
            })}
          </section>

          {/* Desktop & Tablet CRUD Table (md+) */}
          <section className="hidden md:block w-full overflow-x-auto border border-primary bg-surface">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-primary bg-surface-container">
                  <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider">
                    Judul Pengumuman
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider">
                    Tanggal Mulai
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider">
                    Tanggal Berakhir
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {announcements.map((item) => {
                  const isArchive = item.effective_status === 'arsip';
                  return (
                    <tr key={item.id} className="hover:bg-surface-container-low transition-colors duration-150">
                      <td className="py-gutter-sm px-gutter-md font-headline text-headline-sm">
                        {item.judul}
                      </td>
                      <td className="py-gutter-sm px-gutter-md font-body text-body-md tabular-nums whitespace-nowrap">
                        {formatTanggalIndonesia(item.tanggal_mulai, { style: 'short' })}
                      </td>
                      <td className="py-gutter-sm px-gutter-md font-body text-body-md tabular-nums whitespace-nowrap">
                        {formatTanggalIndonesia(item.tanggal_berakhir, { style: 'short' })}
                      </td>
                      <td className="py-gutter-sm px-gutter-md">
                        <span
                          className={`font-label text-label-sm uppercase px-gutter-xs ${
                            isArchive
                              ? 'bg-surface-container-high text-on-surface-variant'
                              : 'bg-success-container text-on-success-container'
                          }`}
                        >
                          {isArchive ? 'Arsip' : 'Aktif'}
                        </span>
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
                  );
                })}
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
              ? 'Ubah Pengumuman'
              : 'Formulir Pengumuman Baru'}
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
          className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md"
        >
          <div className="flex flex-col gap-gutter-xs md:col-span-3">
            <label htmlFor="announcement-judul" className="font-label text-label-sm uppercase">
              Judul Pengumuman
            </label>
            <input
              ref={judulInputRef}
              id="announcement-judul"
              type="text"
              required
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              placeholder="Contoh: Jadwal Latihan Paduan Suara"
              className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="announcement-mulai" className="font-label text-label-sm uppercase">
              Tanggal Mulai
            </label>
            <input
              id="announcement-mulai"
              type="date"
              required
              value={tanggalMulai}
              onChange={(e) => setTanggalMulai(e.target.value)}
              className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="announcement-berakhir" className="font-label text-label-sm uppercase">
              Tanggal Berakhir
            </label>
            <input
              id="announcement-berakhir"
              type="date"
              required
              value={tanggalBerakhir}
              onChange={(e) => setTanggalBerakhir(e.target.value)}
              className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="announcement-status" className="font-label text-label-sm uppercase">
              Status
            </label>
            <select
              id="announcement-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as AnnouncementStatus)}
              className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            >
              <option value="aktif">Aktif</option>
              <option value="arsip">Arsip</option>
            </select>
          </div>

          <div className="flex flex-col gap-gutter-xs md:col-span-3">
            <label htmlFor="announcement-isi" className="font-label text-label-sm uppercase">
              Isi Pengumuman
            </label>
            <textarea
              id="announcement-isi"
              rows={3}
              required
              value={isi}
              onChange={(e) => setIsi(e.target.value)}
              placeholder="Tuliskan detail pengumuman untuk jemaat..."
              className="px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            />
          </div>

          <div className="md:col-span-3 flex justify-end pt-gutter-xs">
            <button
              type="submit"
              disabled={isSaving}
              className="min-h-[44px] px-gutter-lg py-gutter-sm bg-primary text-on-primary border border-primary font-label text-label-md uppercase hover:bg-surface hover:text-on-surface disabled:opacity-60 transition-colors duration-150"
            >
              {isSaving
                ? 'Menyimpan...'
                : editingId !== null
                  ? 'Perbarui Pengumuman'
                  : 'Simpan Pengumuman'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
