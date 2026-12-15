export type WorshipScheduleStatus = 'aktif' | 'nonaktif';

export type AnnouncementStatus = 'aktif' | 'arsip';

export type ChurchEventStatus = 'terjadwal' | 'mendatang' | 'berlangsung' | 'selesai';

export interface AdminRecord {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminSessionUser {
  id: number;
  username: string;
  email: string;
}

export interface ChurchProfile {
  id: number;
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
  created_at: string;
  updated_at: string;
}

export interface WorshipSchedule {
  id: number;
  nama_ibadah: string;
  hari: string;
  jam_mulai: string;
  lokasi: string;
  keterangan: string;
  status: WorshipScheduleStatus;
  created_at: string;
  updated_at: string;
}

export interface WeeklyService {
  id: number;
  tanggal_ibadah: string;
  tema_ibadah: string;
  pelayan_firman: string;
  pembacaan_alkitab: string;
  keterangan: string;
  created_at: string;
  updated_at: string;
}

export interface AnnouncementRow {
  id: number;
  judul: string;
  isi: string;
  tanggal_mulai: string;
  tanggal_berakhir: string;
  status: AnnouncementStatus;
  created_at: string;
  updated_at: string;
}

export interface Announcement extends AnnouncementRow {
  effective_status: AnnouncementStatus;
}

export interface ChurchEventRow {
  id: number;
  nama_kegiatan: string;
  deskripsi: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  lokasi: string;
  status: ChurchEventStatus;
  created_at: string;
  updated_at: string;
}

export interface ChurchEvent extends ChurchEventRow {
  effective_status: ChurchEventStatus;
}

export interface Pastor {
  id: number;
  nama_pendeta: string;
  created_at: string;
}
