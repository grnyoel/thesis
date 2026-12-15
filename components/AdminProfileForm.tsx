'use client';

import { useState, type FormEvent } from 'react';
import type { ChurchProfile } from '@/lib/types';
import { AdminFeedbackBanner } from './AdminFeedbackBanner';

interface AdminProfileFormProps {
  initialProfile: ChurchProfile | null;
}

export function AdminProfileForm({ initialProfile }: AdminProfileFormProps) {
  const [namaGereja, setNamaGereja] = useState(initialProfile?.nama_gereja ?? '');
  const [namaPendeta, setNamaPendeta] = useState(initialProfile?.nama_pendeta ?? '');
  const [slogan, setSlogan] = useState(initialProfile?.slogan ?? '');
  const [alamat, setAlamat] = useState(initialProfile?.alamat ?? '');
  const [telepon, setTelepon] = useState(initialProfile?.telepon ?? '');
  const [email, setEmail] = useState(initialProfile?.email ?? '');
  const [facebook, setFacebook] = useState(initialProfile?.facebook ?? '');
  const [instagram, setInstagram] = useState(initialProfile?.instagram ?? '');
  const [visi, setVisi] = useState(initialProfile?.visi ?? '');
  const [misi, setMisi] = useState(initialProfile?.misi ?? '');
  const [deskripsi, setDeskripsi] = useState(initialProfile?.deskripsi ?? '');
  const [sejarahGereja, setSejarahGereja] = useState(
    initialProfile?.sejarah_gereja ?? ''
  );

  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    if (!namaGereja.trim() || !namaPendeta.trim() || !alamat.trim()) {
      setFeedback({
        type: 'error',
        text: 'Nama gereja, nama pendeta, dan alamat lengkap wajib diisi.',
      });
      return;
    }

    setIsSaving(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama_gereja: namaGereja,
          nama_pendeta: namaPendeta,
          slogan,
          alamat,
          telepon,
          email,
          facebook,
          instagram,
          visi,
          misi,
          deskripsi,
          sejarah_gereja: sejarahGereja,
        }),
      });

      const payload = (await res.json()) as {
        data?: ChurchProfile;
        error?: string;
      };

      if (!res.ok || !payload.data) {
        setFeedback({
          type: 'error',
          text: payload.error || 'Gagal menyimpan perubahan profil gereja.',
        });
        return;
      }

      setFeedback({
        type: 'success',
        text: 'Profil gereja berhasil diperbarui dan langsung aktif untuk publik serta Imanuel AI.',
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Koneksi gagal saat menyimpan profil gereja. Silakan coba lagi.',
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="border border-primary bg-surface-container-low p-gutter-md sm:p-gutter-xl flex flex-col gap-gutter-lg"
    >
      <AdminFeedbackBanner feedback={feedback} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md sm:gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <label
            htmlFor="profile-nama-gereja"
            className="font-label text-label-md uppercase tracking-wider"
          >
            Nama Gereja
          </label>
          <input
            id="profile-nama-gereja"
            type="text"
            required
            value={namaGereja}
            onChange={(e) => setNamaGereja(e.target.value)}
            placeholder="Contoh: Gereja Imanuel Kota Gorontalo"
            className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
          />
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <label
            htmlFor="profile-nama-pendeta"
            className="font-label text-label-md uppercase tracking-wider"
          >
            Ketua Jemaat
          </label>
          <input
            id="profile-nama-pendeta"
            type="text"
            required
            value={namaPendeta}
            onChange={(e) => setNamaPendeta(e.target.value)}
            placeholder="Contoh: Pdt. Nama Lengkap, S.Th."
            className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
          />
        </div>

        <div className="flex flex-col gap-gutter-xs md:col-span-2">
          <label
            htmlFor="profile-slogan"
            className="font-label text-label-md uppercase tracking-wider"
          >
            Slogan
          </label>
          <input
            id="profile-slogan"
            type="text"
            value={slogan}
            onChange={(e) => setSlogan(e.target.value)}
            placeholder="Tuliskan slogan resmi gereja"
            className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
          />
        </div>

        <div className="flex flex-col gap-gutter-xs md:col-span-2">
          <label
            htmlFor="profile-alamat"
            className="font-label text-label-md uppercase tracking-wider"
          >
            Alamat Lengkap
          </label>
          <input
            id="profile-alamat"
            type="text"
            required
            value={alamat}
            onChange={(e) => setAlamat(e.target.value)}
            placeholder="Jalan, kelurahan, kecamatan, kota"
            className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
          />
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <label
            htmlFor="profile-telepon"
            className="font-label text-label-md uppercase tracking-wider"
          >
            Telepon
          </label>
          <input
            id="profile-telepon"
            type="tel"
            value={telepon}
            onChange={(e) => setTelepon(e.target.value)}
            placeholder="(0435) 000-000"
            className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
          />
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <label
            htmlFor="profile-email"
            className="font-label text-label-md uppercase tracking-wider"
          >
            Email Resmi
          </label>
          <input
            id="profile-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="email@domain.or.id"
            className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
          />
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <label
            htmlFor="profile-facebook"
            className="font-label text-label-md uppercase tracking-wider"
          >
            Facebook
          </label>
          <input
            id="profile-facebook"
            type="text"
            value={facebook}
            onChange={(e) => setFacebook(e.target.value)}
            placeholder="Nama halaman Facebook"
            className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
          />
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <label
            htmlFor="profile-instagram"
            className="font-label text-label-md uppercase tracking-wider"
          >
            Instagram
          </label>
          <input
            id="profile-instagram"
            type="text"
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
            placeholder="@akun"
            className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
          />
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <label
            htmlFor="profile-visi"
            className="font-label text-label-md uppercase tracking-wider"
          >
            Visi
          </label>
          <textarea
            id="profile-visi"
            rows={4}
            value={visi}
            onChange={(e) => setVisi(e.target.value)}
            placeholder="Tuliskan visi gereja"
            className="px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
          />
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <label
            htmlFor="profile-misi"
            className="font-label text-label-md uppercase tracking-wider"
          >
            Misi (pisahkan per baris)
          </label>
          <textarea
            id="profile-misi"
            rows={4}
            value={misi}
            onChange={(e) => setMisi(e.target.value)}
            placeholder="Satu poin misi per baris"
            className="px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
          />
        </div>

        <div className="flex flex-col gap-gutter-xs md:col-span-2">
          <label
            htmlFor="profile-deskripsi"
            className="font-label text-label-md uppercase tracking-wider"
          >
            Deskripsi Umum
          </label>
          <textarea
            id="profile-deskripsi"
            rows={3}
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            placeholder="Deskripsi singkat profil gereja"
            className="px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
          />
        </div>

        <div className="flex flex-col gap-gutter-xs md:col-span-2">
          <label
            htmlFor="profile-sejarah"
            className="font-label text-label-md uppercase tracking-wider"
          >
            Sejarah Gereja
          </label>
          <textarea
            id="profile-sejarah"
            rows={4}
            value={sejarahGereja}
            onChange={(e) => setSejarahGereja(e.target.value)}
            placeholder="Sejarah singkat perjalanan gereja"
            className="px-gutter-md py-gutter-sm bg-surface-container-lowest border border-primary font-body text-body-md"
          />
        </div>
      </div>

      <div className="border-t border-outline-variant pt-gutter-md flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center justify-center min-h-[44px] px-gutter-lg py-gutter-sm bg-primary text-on-primary border border-primary font-label text-label-lg uppercase tracking-wider hover:bg-surface hover:text-on-surface disabled:opacity-60 transition-colors duration-150"
        >
          {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
        </button>
      </div>
    </form>
  );
}
