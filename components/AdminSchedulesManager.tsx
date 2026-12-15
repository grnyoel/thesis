'use client';

import { useRef, useState, type FormEvent } from 'react';
import type { WorshipSchedule, WorshipScheduleStatus } from '@/lib/types';
import { formatJamWita } from '@/lib/wita';
import { AdminFeedbackBanner } from './AdminFeedbackBanner';

interface AdminSchedulesManagerProps {
  initialSchedules: WorshipSchedule[];
}

export function AdminSchedulesManager({
  initialSchedules,
}: AdminSchedulesManagerProps) {
  const [schedules, setSchedules] = useState<WorshipSchedule[]>(initialSchedules);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const [namaIbadah, setNamaIbadah] = useState('');
  const [hari, setHari] = useState('Minggu');
  const [jamMulai, setJamMulai] = useState('09:00');
  const [lokasi, setLokasi] = useState('');
  const [keterangan, setKeterangan] = useState('');
  const [status, setStatus] = useState<WorshipScheduleStatus>('aktif');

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
    setNamaIbadah('');
    setHari('Minggu');
    setJamMulai('09:00');
    setLokasi('');
    setKeterangan('');
    setStatus('aktif');
    if (focus) {
      formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      namaInputRef.current?.focus();
    }
  }

  function startEdit(item: WorshipSchedule) {
    setEditingId(item.id);
    setConfirmDeleteId(null);
    setNamaIbadah(item.nama_ibadah);
    setHari(item.hari);
    setJamMulai(item.jam_mulai.slice(0, 5));
    setLokasi(item.lokasi);
    setKeterangan(item.keterangan);
    setStatus(item.status);
    setFeedback(null);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    namaInputRef.current?.focus();
  }

  async function refreshSchedules() {
    const res = await fetch('/api/schedules?scope=admin');
    if (res.ok) {
      const payload = (await res.json()) as { data?: WorshipSchedule[] };
      if (Array.isArray(payload.data)) {
        setSchedules(payload.data);
      }
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    if (!namaIbadah.trim() || !hari.trim() || !jamMulai.trim() || !lokasi.trim()) {
      setFeedback({
        type: 'error',
        text: 'Nama ibadah, hari, jam mulai, dan lokasi wajib diisi.',
      });
      return;
    }

    setIsSaving(true);
    setFeedback(null);

    const targetUrl =
      editingId !== null ? `/api/schedules/${editingId}` : '/api/schedules';
    const method = editingId !== null ? 'PUT' : 'POST';

    try {
      const res = await fetch(targetUrl, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama_ibadah: namaIbadah,
          hari,
          jam_mulai: jamMulai,
          lokasi,
          keterangan,
          status,
        }),
      });

      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: payload.error || 'Gagal menyimpan jadwal ibadah.',
        });
        return;
      }

      await refreshSchedules();
      const wasEditing = editingId !== null;
      resetForm(false);
      setFeedback({
        type: 'success',
        text: wasEditing
          ? 'Jadwal ibadah berhasil diperbarui.'
          : 'Jadwal ibadah baru berhasil ditambahkan.',
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Koneksi gagal saat menyimpan jadwal ibadah.',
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
      const res = await fetch(`/api/schedules/${id}`, { method: 'DELETE' });
      const payload = (await res.json()) as { error?: string };

      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: payload.error || 'Gagal menghapus jadwal ibadah.',
        });
        return;
      }

      setSchedules((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) resetForm(false);
      setConfirmDeleteId(null);
      setFeedback({ type: 'success', text: 'Jadwal ibadah berhasil dihapus.' });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Koneksi gagal saat menghapus jadwal ibadah.',
      });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <p className="font-body text-body-sm text-on-surface-variant">
          Menampilkan seluruh jadwal ibadah (status Aktif maupun Nonaktif).
        </p>
        <button
          type="button"
          onClick={() => {
            setFeedback(null);
            resetForm(true);
          }}
          className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm bg-primary text-on-primary border border-primary font-label text-label-lg uppercase tracking-wider hover:bg-surface hover:text-on-surface transition-colors duration-150"
        >
          <span>+ Tambah Jadwal</span>
        </button>
      </div>

      <AdminFeedbackBanner feedback={feedback} />

      {schedules.length === 0 ? (
        <section className="border-2 border-dashed border-primary bg-surface-container-low p-gutter-xl">
          <p className="font-body text-body-md text-on-surface-variant">
            Belum ada jadwal ibadah yang tersimpan. Gunakan formulir di bawah untuk menambahkan jadwal baru.
          </p>
        </section>
      ) : (
        <>
          {/* Mobile Reflow Cards (< md) */}
          <section className="md:hidden flex flex-col divide-y-2 divide-primary border border-primary bg-surface">
            {schedules.map((item) => (
              <article key={item.id} className="p-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex items-start justify-between gap-gutter-sm">
                  <h2 className="font-headline text-headline-sm text-on-surface">
                    {item.nama_ibadah}
                  </h2>
                  <span
                    className={`font-label text-label-sm uppercase px-gutter-xs shrink-0 ${
                      item.status === 'aktif'
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-surface-container-high text-on-surface-variant'
                    }`}
                  >
                    {item.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>
                <p className="font-body text-body-sm text-on-surface tabular-nums">
                  {item.hari} • {formatJamWita(item.jam_mulai)}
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
            ))}
          </section>

          {/* Desktop & Tablet CRUD Table (md+) */}
          <section className="hidden md:block w-full overflow-x-auto border border-primary bg-surface">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-primary bg-surface-container">
                  <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider">
                    Nama Ibadah
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider">
                    Hari
                  </th>
                  <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-md uppercase tracking-wider">
                    Jam Mulai (WITA)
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
                {schedules.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-container-low transition-colors duration-150">
                    <td className="py-gutter-sm px-gutter-md font-headline text-headline-sm">
                      {item.nama_ibadah}
                    </td>
                    <td className="py-gutter-sm px-gutter-md font-body text-body-md">
                      {item.hari}
                    </td>
                    <td className="py-gutter-sm px-gutter-md font-body text-body-md tabular-nums whitespace-nowrap">
                      {formatJamWita(item.jam_mulai)}
                    </td>
                    <td className="py-gutter-sm px-gutter-md font-body text-body-md">
                      {item.lokasi}
                    </td>
                    <td className="py-gutter-sm px-gutter-md">
                      <span
                        className={`font-label text-label-sm uppercase px-gutter-xs ${
                          item.status === 'aktif'
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-surface-container-high text-on-surface-variant'
                        }`}
                      >
                        {item.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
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
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}

      {/* Inline Create/Edit Form Box */}
      <section
        ref={formSectionRef}
        className="bg-surface-container-low border-2 border-dashed border-primary p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-primary pb-gutter-xs">
          <h2 className="font-headline text-headline-md text-on-surface">
            {editingId !== null
              ? 'Ubah Jadwal Ibadah'
              : 'Formulir Jadwal Ibadah Baru'}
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
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="schedule-nama" className="font-label text-label-sm uppercase">
              Nama Ibadah
            </label>
            <input
              ref={namaInputRef}
              id="schedule-nama"
              type="text"
              required
              value={namaIbadah}
              onChange={(e) => setNamaIbadah(e.target.value)}
              placeholder="Contoh: Ibadah Minggu Pagi"
              className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="schedule-hari" className="font-label text-label-sm uppercase">
              Hari
            </label>
            <input
              id="schedule-hari"
              type="text"
              required
              value={hari}
              onChange={(e) => setHari(e.target.value)}
              placeholder="Contoh: Minggu"
              className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="schedule-jam" className="font-label text-label-sm uppercase">
              Jam Mulai (WITA)
            </label>
            <input
              id="schedule-jam"
              type="time"
              required
              value={jamMulai}
              onChange={(e) => setJamMulai(e.target.value)}
              className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="schedule-lokasi" className="font-label text-label-sm uppercase">
              Lokasi
            </label>
            <input
              id="schedule-lokasi"
              type="text"
              required
              value={lokasi}
              onChange={(e) => setLokasi(e.target.value)}
              placeholder="Gedung Gereja Utama"
              className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="schedule-keterangan" className="font-label text-label-sm uppercase">
              Keterangan
            </label>
            <input
              id="schedule-keterangan"
              type="text"
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Keterangan singkat ibadah"
              className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="schedule-status" className="font-label text-label-sm uppercase">
              Status
            </label>
            <select
              id="schedule-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as WorshipScheduleStatus)}
              className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
            >
              <option value="aktif">Aktif</option>
              <option value="nonaktif">Nonaktif</option>
            </select>
          </div>

          <div className="md:col-span-3 flex justify-end gap-gutter-sm pt-gutter-xs">
            <button
              type="submit"
              disabled={isSaving}
              className="min-h-[44px] px-gutter-lg py-gutter-sm bg-primary text-on-primary border border-primary font-label text-label-md uppercase hover:bg-surface hover:text-on-surface disabled:opacity-60 transition-colors duration-150"
            >
              {isSaving
                ? 'Menyimpan...'
                : editingId !== null
                  ? 'Perbarui Jadwal'
                  : 'Simpan Jadwal'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
