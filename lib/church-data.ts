import 'server-only';
import { getSupabaseServerClient } from './supabase';
import type {
  Announcement,
  AnnouncementRow,
  ChurchEvent,
  ChurchEventRow,
  ChurchProfile,
  Pastor,
  WeeklyService,
  WorshipSchedule,
} from './types';
import type {
  AnnouncementInput,
  ChurchEventInput,
  PastorInput,
  ProfileInput,
  ScheduleInput,
  WeeklyServiceInput,
} from './validation';
import {
  computeAnnouncementStatus,
  computeEventStatus,
  getWitaDateString,
} from './wita';

const HARI_ORDER: Record<string, number> = {
  minggu: 0,
  senin: 1,
  selasa: 2,
  rabu: 3,
  kamis: 4,
  jumat: 5,
  sabtu: 6,
};

function sortSchedules(rows: WorshipSchedule[]): WorshipSchedule[] {
  return [...rows].sort((a, b) => {
    const dayA = HARI_ORDER[a.hari.trim().toLowerCase()] ?? 99;
    const dayB = HARI_ORDER[b.hari.trim().toLowerCase()] ?? 99;
    if (dayA !== dayB) return dayA - dayB;
    return a.jam_mulai.localeCompare(b.jam_mulai);
  });
}

function hydrateAnnouncement(row: AnnouncementRow, todayWita: string): Announcement {
  return {
    ...row,
    effective_status: computeAnnouncementStatus(
      row.tanggal_berakhir,
      row.status,
      todayWita
    ),
  };
}

function hydrateEvent(row: ChurchEventRow, todayWita: string): ChurchEvent {
  return {
    ...row,
    effective_status: computeEventStatus(
      row.tanggal_mulai,
      row.tanggal_selesai,
      row.status,
      todayWita
    ),
  };
}

// --- Church Profile ---

export async function getChurchProfile(): Promise<ChurchProfile | null> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('church_profiles')
    .select('*')
    .order('id', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) throw new Error('Gagal mengambil profil gereja.');
  return data as ChurchProfile | null;
}

// --- Pastors ---

export async function listPastors(): Promise<Pastor[]> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('pastors')
    .select('id, nama_pendeta, created_at')
    .order('id', { ascending: true });

  if (error) throw new Error('Gagal mengambil daftar pendeta gereja.');
  return (data ?? []) as Pastor[];
}

export async function upsertChurchProfile(input: ProfileInput): Promise<ChurchProfile> {
  const supabase = getSupabaseServerClient();
  const existing = await getChurchProfile();

  if (existing) {
    const { data, error } = await supabase
      .from('church_profiles')
      .update(input)
      .eq('id', existing.id)
      .select('*')
      .single();

    if (error) throw new Error('Gagal memperbarui profil gereja.');
    return data as ChurchProfile;
  }

  const { data, error } = await supabase
    .from('church_profiles')
    .insert(input)
    .select('*')
    .single();

  if (error) throw new Error('Gagal menyimpan profil gereja.');
  return data as ChurchProfile;
}

// --- Worship Schedules ---

export async function listWorshipSchedules(
  options: { activeOnly?: boolean; hari?: string } = {}
): Promise<WorshipSchedule[]> {
  const supabase = getSupabaseServerClient();
  let query = supabase.from('worship_schedules').select('*');

  if (options.activeOnly) {
    query = query.eq('status', 'aktif');
  }
  if (options.hari && options.hari !== 'semua') {
    query = query.ilike('hari', options.hari);
  }

  const { data, error } = await query;
  if (error) throw new Error('Gagal mengambil jadwal ibadah.');
  return sortSchedules((data ?? []) as WorshipSchedule[]);
}

export async function createWorshipSchedule(
  input: ScheduleInput
): Promise<WorshipSchedule> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('worship_schedules')
    .insert(input)
    .select('*')
    .single();

  if (error) throw new Error('Gagal menambah jadwal ibadah.');
  return data as WorshipSchedule;
}

export async function updateWorshipSchedule(
  id: number,
  input: ScheduleInput
): Promise<WorshipSchedule | null> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('worship_schedules')
    .update(input)
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) throw new Error('Gagal memperbarui jadwal ibadah.');
  return data as WorshipSchedule | null;
}

export async function deleteWorshipSchedule(id: number): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('worship_schedules')
    .delete()
    .eq('id', id)
    .select('id');

  if (error) throw new Error('Gagal menghapus jadwal ibadah.');
  return (data?.length ?? 0) > 0;
}

// --- Weekly Services ---

export async function listWeeklyServices(
  options: { limit?: number } = {}
): Promise<WeeklyService[]> {
  const supabase = getSupabaseServerClient();
  let query = supabase
    .from('weekly_services')
    .select('*')
    .order('tanggal_ibadah', { ascending: false });

  if (options.limit && options.limit > 0) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;
  if (error) throw new Error('Gagal mengambil data pelayanan mingguan.');
  return (data ?? []) as WeeklyService[];
}

export async function createWeeklyService(
  input: WeeklyServiceInput
): Promise<WeeklyService> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('weekly_services')
    .insert(input)
    .select('*')
    .single();

  if (error) throw new Error('Gagal menambah pelayanan mingguan.');
  return data as WeeklyService;
}

export async function updateWeeklyService(
  id: number,
  input: WeeklyServiceInput
): Promise<WeeklyService | null> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('weekly_services')
    .update(input)
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) throw new Error('Gagal memperbarui pelayanan mingguan.');
  return data as WeeklyService | null;
}

export async function deleteWeeklyService(id: number): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('weekly_services')
    .delete()
    .eq('id', id)
    .select('id');

  if (error) throw new Error('Gagal menghapus pelayanan mingguan.');
  return (data?.length ?? 0) > 0;
}

// --- Announcements ---

export async function listAnnouncements(
  options: { status?: 'aktif' | 'arsip' | 'semua' } = {}
): Promise<Announcement[]> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('announcements')
    .select('*')
    .order('tanggal_mulai', { ascending: false });

  if (error) throw new Error('Gagal mengambil pengumuman.');

  const todayWita = getWitaDateString();
  const hydrated = ((data ?? []) as AnnouncementRow[]).map((row) =>
    hydrateAnnouncement(row, todayWita)
  );

  if (!options.status || options.status === 'semua') {
    return hydrated;
  }
  return hydrated.filter((item) => item.effective_status === options.status);
}

export async function createAnnouncement(
  input: AnnouncementInput
): Promise<Announcement> {
  const supabase = getSupabaseServerClient();
  const todayWita = getWitaDateString();
  const normalizedStatus = computeAnnouncementStatus(
    input.tanggal_berakhir,
    input.status,
    todayWita
  );

  const { data, error } = await supabase
    .from('announcements')
    .insert({ ...input, status: normalizedStatus })
    .select('*')
    .single();

  if (error) throw new Error('Gagal menambah pengumuman.');
  return hydrateAnnouncement(data as AnnouncementRow, todayWita);
}

export async function updateAnnouncement(
  id: number,
  input: AnnouncementInput
): Promise<Announcement | null> {
  const supabase = getSupabaseServerClient();
  const todayWita = getWitaDateString();
  const normalizedStatus = computeAnnouncementStatus(
    input.tanggal_berakhir,
    input.status,
    todayWita
  );

  const { data, error } = await supabase
    .from('announcements')
    .update({ ...input, status: normalizedStatus })
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) throw new Error('Gagal memperbarui pengumuman.');
  return data ? hydrateAnnouncement(data as AnnouncementRow, todayWita) : null;
}

export async function deleteAnnouncement(id: number): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('announcements')
    .delete()
    .eq('id', id)
    .select('id');

  if (error) throw new Error('Gagal menghapus pengumuman.');
  return (data?.length ?? 0) > 0;
}

// --- Church Events ---

export async function listChurchEvents(
  options: { filter?: 'mendatang' | 'selesai' | 'semua' } = {}
): Promise<ChurchEvent[]> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('church_events')
    .select('*')
    .order('tanggal_mulai', { ascending: true });

  if (error) throw new Error('Gagal mengambil daftar kegiatan gereja.');

  const todayWita = getWitaDateString();
  const hydrated = ((data ?? []) as ChurchEventRow[]).map((row) =>
    hydrateEvent(row, todayWita)
  );

  if (!options.filter || options.filter === 'semua') {
    return hydrated;
  }
  if (options.filter === 'selesai') {
    return hydrated
      .filter((item) => item.effective_status === 'selesai')
      .sort((a, b) => b.tanggal_selesai.localeCompare(a.tanggal_selesai));
  }
  return hydrated.filter((item) => item.effective_status !== 'selesai');
}

export async function createChurchEvent(input: ChurchEventInput): Promise<ChurchEvent> {
  const supabase = getSupabaseServerClient();
  const todayWita = getWitaDateString();
  const normalizedStatus = computeEventStatus(
    input.tanggal_mulai,
    input.tanggal_selesai,
    input.status,
    todayWita
  );

  const { data, error } = await supabase
    .from('church_events')
    .insert({ ...input, status: normalizedStatus })
    .select('*')
    .single();

  if (error) throw new Error('Gagal menambah kegiatan gereja.');
  return hydrateEvent(data as ChurchEventRow, todayWita);
}

export async function updateChurchEvent(
  id: number,
  input: ChurchEventInput
): Promise<ChurchEvent | null> {
  const supabase = getSupabaseServerClient();
  const todayWita = getWitaDateString();
  const normalizedStatus = computeEventStatus(
    input.tanggal_mulai,
    input.tanggal_selesai,
    input.status,
    todayWita
  );

  const { data, error } = await supabase
    .from('church_events')
    .update({ ...input, status: normalizedStatus })
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) throw new Error('Gagal memperbarui kegiatan gereja.');
  return data ? hydrateEvent(data as ChurchEventRow, todayWita) : null;
}

export async function deleteChurchEvent(id: number): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('church_events')
    .delete()
    .eq('id', id)
    .select('id');

  if (error) throw new Error('Gagal menghapus kegiatan gereja.');
  return (data?.length ?? 0) > 0;
}

export async function createPastor(input: PastorInput): Promise<Pastor> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('pastors')
    .insert(input)
    .select('id, nama_pendeta, created_at')
    .single();

  if (error) throw new Error('Gagal menambahkan data pendeta.');
  return data as Pastor;
}

export async function updatePastor(
  id: number,
  input: PastorInput
): Promise<Pastor | null> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('pastors')
    .update(input)
    .eq('id', id)
    .select('id, nama_pendeta, created_at')
    .maybeSingle();

  if (error) throw new Error('Gagal memperbarui data pendeta.');
  return data as Pastor | null;
}

export async function deletePastor(id: number): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('pastors')
    .delete()
    .eq('id', id)
    .select('id');

  if (error) throw new Error('Gagal menghapus data pendeta.');
  return (data?.length ?? 0) > 0;
}
