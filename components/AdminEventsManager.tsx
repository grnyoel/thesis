'use client';

import { useRef, useState, type FormEvent } from 'react';
import type { ChurchEvent, ChurchEventStatus } from '@/lib/types';
import { formatRentangTanggal } from '@/lib/wita';
import { AdminFeedbackBanner } from './AdminFeedbackBanner';

interface AdminEventsManagerProps {
  initialEvents: ChurchEvent[];
}

const EVENT_STATUS_LABELS: Record<ChurchEventStatus, string> = {
  terjadwal: 'Terjadwal',
  mendatang: 'Mendatang',
  berlangsung: 'Berlangsung',
  selesai: 'Selesai',
};

export function AdminEventsManager({ initialEvents }: AdminEventsManagerProps) {
  const [events, setEvents] = useState<ChurchEvent[]>(initialEvents);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const [namaKegiatan, setNamaKegiatan] = useState('');
  const [lokasi, setLokasi] = useState('');
  const [tanggalMulai, setTanggalMulai] = useState('');
  const [tanggalSelesai, setTanggalSelesai] = useState('');
  const [status, setStatus] = useState<ChurchEventStatus>('terjadwal');
  const [deskripsi, setDeskripsi] = useState('');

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
    setNamaKegiatan('');
    setLokasi('');
    setTanggalMulai('');
    setTanggalSelesai('');
    setStatus('terjadwal');
    setDeskripsi('');
    if (focus) {
      formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      namaInputRef.current?.focus();
    }
  }

  function startEdit(item: ChurchEvent) {
    setEditingId(item.id);
    setConfirmDeleteId(null);
    setNamaKegiatan(item.nama_kegiatan);
    setLokasi(item.lokasi);
    setTanggalMulai(item.tanggal_mulai);
    setTanggalSelesai(item.tanggal_selesai);
    setStatus(item.effective_status);
    setDeskripsi(item.deskripsi);
    setFeedback(null);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    namaInputRef.current?.focus();
  }

  async function refreshEvents() {
    const res = await fetch('/api/events?status=semua');
    if (res.ok) {
      const payload = (await res.json()) as { data?: ChurchEvent[] };
      if (Array.isArray(payload.data)) {
        setEvents(payload.data);
      }
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    if (
      !namaKegiatan.trim() ||
      !lokasi.trim() ||
      !tanggalMulai.trim() ||
      !tanggalSelesai.trim()
    ) {
      setFeedback({
        type: 'error',
        text: 'Nama kegiatan, lokasi, tanggal mulai, dan tanggal selesai wajib diisi.',
      });
      return;
    }

    if (tanggalSelesai < tanggalMulai) {
      setFeedback({
        type: 'error',
        text: 'Tanggal selesai tidak boleh lebih awal dari tanggal mulai.',
      });
      return;
    }

    setIsSaving(true);
    setFeedback(null);

    const targetUrl =
      editingId !== null ? `/api/events/${editingId}` : '/api/events';
    const method = editingId !== null ? 'PUT' : 'POST';

    try {
      const res = await fetch(targetUrl, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama_kegiatan: namaKegiatan,
          lokasi,
          tanggal_mulai: tanggalMulai,
          tanggal_selesai: tanggalSelesai,
          status,
          deskripsi,
        }),
      });

      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: payload.error || 'Gagal menyimpan kegiatan gereja.',
        });
        return;
      }

      await refreshEvents();
      const wasEditing = editingId !== null;
      resetForm(false);
      setFeedback({
        type: 'success',
        text: wasEditing
          ? 'Kegiatan gereja berhasil diperbarui.'
          : 'Kegiatan gereja baru berhasil ditambahkan.',
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Koneksi gagal saat menyimpan kegiatan gereja.',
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
      const res = await fetch(`/api/events/${id}`, { method: 'DELETE' });
      const payload = (await res.json()) as { error?: string };

      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: payload.error || 'Gagal menghapus kegiatan gereja.',
        });
        return;
      }

      setEvents((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) resetForm(false);
      setConfirmDeleteId(null);
      setFeedback({
        type: 'success',
        text: 'Kegiatan gereja berhasil dihapus.',
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Koneksi gagal saat menghapus kegiatan gereja.',
      });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <p className="font-body text-body-sm text-on-surface-variant">
          Kegiatan yang melewati tanggal selesai otomatis ditandai sebagai status Selesai (WITA).
        </p>
        <button
          type="button"
          onClick={() => {
            setFeedback(null);
            resetForm(true);
          }}
          className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm bg-primary text-on-primary border border-primary font-label text-label-lg uppercase tracking-wider hover:bg-surface hover:text-on-surface transition-colors duration-150"
        >
          <span>+ Tambah Kegiatan</span>
        </button>
      </div>

      <AdminFeedbackBanner feedback={feedback} />

      {events.length === 0 ? (
        <section className="border-2 border-dashed border-primary bg-surface-container-low p-gutter-xl">
          <p className="font-body text-body-md text-on-surface-variant">
            Belum ada agenda kegiatan yang tersimpan. Gunakan formulir di bawah untuk menambahkan kegiatan baru.
          </p>
        </section>
      ) : (
        <>
          {/* Mobile Reflow Cards (< md) */}
          <section className="md:hidden flex flex-col divide-y-2 divide-primary border border-primary bg-surface">
            {events.map((item) => {
              const isCompleted = item.effective_status === 'selesai';
              return (
                <article key={item.id} className="p-gutter-md flex flex-col gap-gutter-xs">
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <h2 className="font-headline text-headline-sm text-on-surface">
                      {item.nama_kegiatan}
                    </h2>
                    <span
                      className={`font-label text-label-sm uppercase px-gutter-xs shrink-0 ${
                        isCompleted
                          ? 'bg-surface-container-high text-on-surface-variant'
                          : 'bg-success-container text-on-success-container'
                      }`}
                    >
                      {EVENT_STATUS_LABELS[item.effective_status]}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface tabular-nums">
                    {formatRentangTanggal(item.tanggal_mulai, item.tanggal_selesai)}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Lokasi: {item.lokasi}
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
                    Nama Kegiatan
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider">
                    Periode
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider">
                    Lokasi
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
                {events.map((item) => {
                  const isCompleted = item.effective_status === 'selesai';
                  return (
                    <tr key={item.id} className="hover:bg-surface-container-low transition-colors duration-150">
                      <td className="py-gutter-sm px-gutter-md font-headline text-headline-sm">
                        {item.nama_kegiatan}
                      </td>
                      <td className="py-gutter-sm px-gutter-md font-body text-body-md tabular-nums whitespace-nowrap">
                        {formatRentangTanggal(item.tanggal_mulai, item.tanggal_selesai)}
                      </td>
                      <td className="py-gutter-sm px-gutter-md font-body text-body-md">
                        {item.lokasi}
                      </td>
                      <td className="py-gutter-sm px-gutter-md">
                        <span
                          className={`font-label text-label-sm uppercase px-gutter-xs ${
                            isCompleted
                              ? 'bg-surface-container-high text-on-surface-variant'
                              : 'bg-success-container text-on-success-container'
                          }`}
                        >
                          {EVENT_STATUS_LABELS[item.effective_status]}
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
              ? 'Ubah Kegiatan Gereja'
              : 'Formulir Kegiatan Gereja Baru'}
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
          <div className="flex flex-col gap-gutter-xs md:col-span-2">
            <label htmlFor="event-nama" className="font-label text-label-sm uppercase">
              Nama Kegiatan
            </label>
            <input
              ref={namaInputRef}
              id="event-nama"
              type="text"
              required
              value={namaKegiatan}
              onChange={(e) => setNamaKegiatan(e.target.value)}
              placeholder="Contoh: Retret Pemuda & Remaja"
              className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="event-lokasi" className="font-label text-label-sm uppercase">
              Lokasi
            </label>
            <input
              id="event-lokasi"
              type="text"
              required
              value={lokasi}
              onChange={(e) => setLokasi(e.target.value)}
              placeholder="Aula Utama Gereja"
              className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="event-mulai" className="font-label text-label-sm uppercase">
              Tanggal Mulai
            </label>
            <input
              id="event-mulai"
              type="date"
              required
              value={tanggalMulai}
              onChange={(e) => setTanggalMulai(e.target.value)}
              className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="event-selesai" className="font-label text-label-sm uppercase">
              Tanggal Selesai
            </label>
            <input
              id="event-selesai"
              type="date"
              required
              value={tanggalSelesai}
              onChange={(e) => setTanggalSelesai(e.target.value)}
              className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="event-status" className="font-label text-label-sm uppercase">
              Status
            </label>
            <select
              id="event-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as ChurchEventStatus)}
              className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            >
              <option value="terjadwal">Terjadwal</option>
              <option value="mendatang">Mendatang</option>
              <option value="berlangsung">Berlangsung</option>
              <option value="selesai">Selesai</option>
            </select>
          </div>

          <div className="flex flex-col gap-gutter-xs md:col-span-3">
            <label htmlFor="event-deskripsi" className="font-label text-label-sm uppercase">
              Deskripsi Kegiatan
            </label>
            <textarea
              id="event-deskripsi"
              rows={3}
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Tuliskan deskripsi singkat kegiatan..."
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
                  ? 'Perbarui Kegiatan'
                  : 'Simpan Kegiatan'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
