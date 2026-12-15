import type { AnnouncementStatus, ChurchEventStatus } from './types';

export const WITA_TIMEZONE = 'Asia/Makassar';

const MONTHS_LONG = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const;

const DAYS_ID = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
] as const;

export function getWitaDateString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: WITA_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function parseIsoDateParts(isoDate: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

export function formatTanggalIndonesia(
  isoDate: string,
  options: { style?: 'long' | 'short'; includeDay?: boolean } = {}
): string {
  const parts = parseIsoDateParts(isoDate);
  if (!parts) return isoDate;

  const { style = 'long', includeDay = false } = options;
  const monthLabel =
    style === 'short' ? MONTHS_SHORT[parts.month - 1] : MONTHS_LONG[parts.month - 1];
  const base = `${String(parts.day).padStart(2, '0')} ${monthLabel} ${parts.year}`;

  if (!includeDay) return base;

  const utcDate = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  const dayName = DAYS_ID[utcDate.getUTCDay()];
  return `${dayName}, ${base}`;
}

export function formatRentangTanggal(
  startIso: string,
  endIso: string,
  style: 'long' | 'short' = 'short'
): string {
  if (!endIso || startIso === endIso) {
    return formatTanggalIndonesia(startIso, { style });
  }
  const start = parseIsoDateParts(startIso);
  const end = parseIsoDateParts(endIso);
  if (!start || !end) return `${startIso} – ${endIso}`;

  if (start.year === end.year && start.month === end.month) {
    const monthLabel =
      style === 'short' ? MONTHS_SHORT[end.month - 1] : MONTHS_LONG[end.month - 1];
    return `${String(start.day).padStart(2, '0')} – ${String(end.day).padStart(2, '0')} ${monthLabel} ${end.year}`;
  }

  return `${formatTanggalIndonesia(startIso, { style })} – ${formatTanggalIndonesia(endIso, { style })}`;
}

export function formatJamWita(timeValue: string, withSuffix = true): string {
  const match = /^(\d{1,2}):(\d{2})/.exec(timeValue.trim());
  if (!match) return timeValue;
  const hh = match[1].padStart(2, '0');
  const mm = match[2];
  return withSuffix ? `${hh}.${mm} WITA` : `${hh}.${mm}`;
}

export function normalizeTimeInput(timeValue: string): string {
  const match = /^(\d{1,2})[:.](\d{2})/.exec(timeValue.trim());
  if (!match) return timeValue.trim();
  return `${match[1].padStart(2, '0')}:${match[2]}:00`;
}

export function computeAnnouncementStatus(
  tanggalBerakhir: string,
  storedStatus: AnnouncementStatus,
  todayWita: string = getWitaDateString()
): AnnouncementStatus {
  if (storedStatus === 'arsip' || todayWita > tanggalBerakhir) {
    return 'arsip';
  }
  return 'aktif';
}

export function computeEventStatus(
  tanggalMulai: string,
  tanggalSelesai: string,
  storedStatus: ChurchEventStatus,
  todayWita: string = getWitaDateString()
): ChurchEventStatus {
  if (storedStatus === 'selesai' || todayWita > tanggalSelesai) {
    return 'selesai';
  }
  if (todayWita >= tanggalMulai && todayWita <= tanggalSelesai) {
    return 'berlangsung';
  }
  return storedStatus === 'terjadwal' ? 'terjadwal' : 'mendatang';
}
