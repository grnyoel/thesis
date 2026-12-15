import type {
  AnnouncementStatus,
  ChurchEventStatus,
  WorshipScheduleStatus,
} from './types';
import { normalizeTimeInput } from './wita';

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function isValidTimeString(value: string): boolean {
  const match = /^(\d{1,2})[:.](\d{2})(?::(\d{2}))?$/.exec(value.trim());
  if (!match) return false;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  return hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;
}

export function parsePositiveId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const parsed = Number(raw);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) return null;
  return parsed;
}

export interface ProfileInput {
  nama_gereja: string;
  nama_pendeta: string;
  alamat: string;
  telepon: string;
  email: string;
  facebook: string;
  instagram: string;
  visi: string;
  misi: string;
  slogan: string;
  sejarah_gereja: string;
  deskripsi: string;
}

export function validateProfilePayload(body: unknown): ValidationResult<ProfileInput> {
  if (!isRecord(body)) {
    return { ok: false, error: 'Payload profil tidak valid.' };
  }

  const nama_gereja = asTrimmedString(body.nama_gereja);
  const nama_pendeta = asTrimmedString(body.nama_pendeta);
  const alamat = asTrimmedString(body.alamat);

  if (!nama_gereja) return { ok: false, error: 'Nama gereja wajib diisi.' };
  if (!nama_pendeta) return { ok: false, error: 'Nama pendeta wajib diisi.' };
  if (!alamat) return { ok: false, error: 'Alamat gereja wajib diisi.' };

  return {
    ok: true,
    data: {
      nama_gereja,
      nama_pendeta,
      alamat,
      telepon: asTrimmedString(body.telepon),
      email: asTrimmedString(body.email),
      facebook: asTrimmedString(body.facebook),
      instagram: asTrimmedString(body.instagram),
      visi: asTrimmedString(body.visi),
      misi: asTrimmedString(body.misi),
      slogan: asTrimmedString(body.slogan),
      sejarah_gereja: asTrimmedString(body.sejarah_gereja),
      deskripsi: asTrimmedString(body.deskripsi),
    },
  };
}

export interface ScheduleInput {
  nama_ibadah: string;
  hari: string;
  jam_mulai: string;
  lokasi: string;
  keterangan: string;
  status: WorshipScheduleStatus;
}

export function validateSchedulePayload(body: unknown): ValidationResult<ScheduleInput> {
  if (!isRecord(body)) {
    return { ok: false, error: 'Payload jadwal ibadah tidak valid.' };
  }

  const nama_ibadah = asTrimmedString(body.nama_ibadah);
  const hari = asTrimmedString(body.hari);
  const jamRaw = asTrimmedString(body.jam_mulai);
  const lokasi = asTrimmedString(body.lokasi);
  const statusRaw = asTrimmedString(body.status) || 'aktif';

  if (!nama_ibadah) return { ok: false, error: 'Nama ibadah wajib diisi.' };
  if (!hari) return { ok: false, error: 'Hari ibadah wajib diisi.' };
  if (!jamRaw || !isValidTimeString(jamRaw)) {
    return { ok: false, error: 'Jam mulai harus berformat HH:MM yang valid.' };
  }
  if (!lokasi) return { ok: false, error: 'Lokasi ibadah wajib diisi.' };
  if (statusRaw !== 'aktif' && statusRaw !== 'nonaktif') {
    return { ok: false, error: 'Status jadwal harus aktif atau nonaktif.' };
  }

  return {
    ok: true,
    data: {
      nama_ibadah,
      hari,
      jam_mulai: normalizeTimeInput(jamRaw),
      lokasi,
      keterangan: asTrimmedString(body.keterangan),
      status: statusRaw,
    },
  };
}

export interface WeeklyServiceInput {
  tanggal_ibadah: string;
  tema_ibadah: string;
  pelayan_firman: string;
  pembacaan_alkitab: string;
  keterangan: string;
}

export function validateWeeklyServicePayload(
  body: unknown
): ValidationResult<WeeklyServiceInput> {
  if (!isRecord(body)) {
    return { ok: false, error: 'Payload pelayanan mingguan tidak valid.' };
  }

  const tanggal_ibadah = asTrimmedString(body.tanggal_ibadah);
  const tema_ibadah = asTrimmedString(body.tema_ibadah);
  const pelayan_firman = asTrimmedString(body.pelayan_firman);
  const pembacaan_alkitab = asTrimmedString(body.pembacaan_alkitab);

  if (!isValidIsoDate(tanggal_ibadah)) {
    return { ok: false, error: 'Tanggal ibadah harus berformat YYYY-MM-DD.' };
  }
  if (!tema_ibadah) return { ok: false, error: 'Tema ibadah wajib diisi.' };
  if (!pelayan_firman) return { ok: false, error: 'Pelayan firman wajib diisi.' };
  if (!pembacaan_alkitab) return { ok: false, error: 'Pembacaan Alkitab wajib diisi.' };

  return {
    ok: true,
    data: {
      tanggal_ibadah,
      tema_ibadah,
      pelayan_firman,
      pembacaan_alkitab,
      keterangan: asTrimmedString(body.keterangan),
    },
  };
}

export interface AnnouncementInput {
  judul: string;
  isi: string;
  tanggal_mulai: string;
  tanggal_berakhir: string;
  status: AnnouncementStatus;
}

export function validateAnnouncementPayload(
  body: unknown
): ValidationResult<AnnouncementInput> {
  if (!isRecord(body)) {
    return { ok: false, error: 'Payload pengumuman tidak valid.' };
  }

  const judul = asTrimmedString(body.judul);
  const isi = asTrimmedString(body.isi);
  const tanggal_mulai = asTrimmedString(body.tanggal_mulai);
  const tanggal_berakhir = asTrimmedString(body.tanggal_berakhir);
  const statusRaw = asTrimmedString(body.status) || 'aktif';

  if (!judul) return { ok: false, error: 'Judul pengumuman wajib diisi.' };
  if (!isi) return { ok: false, error: 'Isi pengumuman wajib diisi.' };
  if (!isValidIsoDate(tanggal_mulai)) {
    return { ok: false, error: 'Tanggal mulai harus berformat YYYY-MM-DD.' };
  }
  if (!isValidIsoDate(tanggal_berakhir)) {
    return { ok: false, error: 'Tanggal berakhir harus berformat YYYY-MM-DD.' };
  }
  if (tanggal_berakhir < tanggal_mulai) {
    return {
      ok: false,
      error: 'Tanggal berakhir tidak boleh lebih awal dari tanggal mulai.',
    };
  }
  if (statusRaw !== 'aktif' && statusRaw !== 'arsip') {
    return { ok: false, error: 'Status pengumuman harus aktif atau arsip.' };
  }

  return {
    ok: true,
    data: {
      judul,
      isi,
      tanggal_mulai,
      tanggal_berakhir,
      status: statusRaw,
    },
  };
}

export interface ChurchEventInput {
  nama_kegiatan: string;
  deskripsi: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  lokasi: string;
  status: ChurchEventStatus;
}

const VALID_EVENT_STATUSES: readonly ChurchEventStatus[] = [
  'terjadwal',
  'mendatang',
  'berlangsung',
  'selesai',
];

export function validateEventPayload(body: unknown): ValidationResult<ChurchEventInput> {
  if (!isRecord(body)) {
    return { ok: false, error: 'Payload kegiatan tidak valid.' };
  }

  const nama_kegiatan = asTrimmedString(body.nama_kegiatan);
  const tanggal_mulai = asTrimmedString(body.tanggal_mulai);
  const tanggal_selesai = asTrimmedString(body.tanggal_selesai);
  const lokasi = asTrimmedString(body.lokasi);
  const statusRaw = (asTrimmedString(body.status) || 'terjadwal') as ChurchEventStatus;

  if (!nama_kegiatan) return { ok: false, error: 'Nama kegiatan wajib diisi.' };
  if (!isValidIsoDate(tanggal_mulai)) {
    return { ok: false, error: 'Tanggal mulai harus berformat YYYY-MM-DD.' };
  }
  if (!isValidIsoDate(tanggal_selesai)) {
    return { ok: false, error: 'Tanggal selesai harus berformat YYYY-MM-DD.' };
  }
  if (tanggal_selesai < tanggal_mulai) {
    return {
      ok: false,
      error: 'Tanggal selesai tidak boleh lebih awal dari tanggal mulai.',
    };
  }
  if (!lokasi) return { ok: false, error: 'Lokasi kegiatan wajib diisi.' };
  if (!VALID_EVENT_STATUSES.includes(statusRaw)) {
    return { ok: false, error: 'Status kegiatan tidak valid.' };
  }

  return {
    ok: true,
    data: {
      nama_kegiatan,
      deskripsi: asTrimmedString(body.deskripsi),
      tanggal_mulai,
      tanggal_selesai,
      lokasi,
      status: statusRaw,
    },
  };
}

export interface PastorInput {
  nama_pendeta: string;
}

export function validatePastorPayload(body: unknown): ValidationResult<PastorInput> {
  if (!isRecord(body)) {
    return { ok: false, error: 'Payload data pendeta tidak valid.' };
  }

  const nama_pendeta = asTrimmedString(body.nama_pendeta);
  if (!nama_pendeta) {
    return { ok: false, error: 'Nama pendeta wajib diisi.' };
  }

  return {
    ok: true,
    data: { nama_pendeta },
  };
}
