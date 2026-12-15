import 'server-only';
import { getChurchProfile, listWorshipSchedules } from './church-data';
import type { ChurchProfile, WorshipSchedule } from './types';
import { formatTanggalIndonesia, getWitaDateString } from './wita';

export interface PublicShellData {
  profile: ChurchProfile | null;
  sundaySchedule: WorshipSchedule | null;
  todayDisplay: string;
}

export async function getPublicShellData(): Promise<PublicShellData> {
  const [profile, schedules] = await Promise.all([
    getChurchProfile(),
    listWorshipSchedules({ activeOnly: true }),
  ]);

  const sundaySchedule =
    schedules.find((item) => item.hari.trim().toLowerCase() === 'minggu') ??
    schedules[0] ??
    null;

  const todayDisplay = formatTanggalIndonesia(getWitaDateString(), {
    style: 'long',
    includeDay: true,
  }).toUpperCase();

  return {
    profile,
    sundaySchedule,
    todayDisplay,
  };
}
