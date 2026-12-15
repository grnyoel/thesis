import 'server-only';
import { Type, type FunctionDeclaration } from '@google/genai';
import {
  getChurchProfile,
  listAnnouncements,
  listChurchEvents,
  listPastors,
  listWeeklyServices,
  listWorshipSchedules,
} from './church-data';
import { formatJamWita, getWitaDateString } from './wita';

export const CHURCH_TOOL_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: 'getChurchProfile',
    description:
      'Mengambil profil resmi Gereja Imanuel Kota Gorontalo (nama gereja, ketua jemaat, daftar pendeta, alamat, telepon, email, media sosial, visi, misi, slogan, sejarah, dan deskripsi).',
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  {
    name: 'getPastors',
    description:
      'Mengambil daftar lengkap seluruh pendeta yang melayani di Gereja Imanuel Kota Gorontalo dari tabel pastors.',
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  {
    name: 'getWorshipSchedule',
    description:
      'Mengambil daftar jadwal ibadah aktif Gereja Imanuel Kota Gorontalo beserta hari, jam mulai (WITA), lokasi, dan keterangan.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        hari: {
          type: Type.STRING,
          description:
            'Filter opsional nama hari dalam bahasa Indonesia (misalnya Minggu, Rabu, Jumat). Kosongkan untuk semua hari.',
        },
      },
    },
  },
  {
    name: 'getWeeklyService',
    description:
      'Mengambil data pelayanan mingguan terkonfirmasi (tanggal ibadah, tema ibadah, pelayan firman, pembacaan Alkitab, dan keterangan).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        limit: {
          type: Type.INTEGER,
          description: 'Jumlah maksimal catatan pelayanan terbaru yang diambil (default 5).',
        },
      },
    },
  },
  {
    name: 'getAnnouncements',
    description:
      'Mengambil daftar pengumuman jemaat Gereja Imanuel beserta periode tanggal mulai, tanggal berakhir, dan status aktif atau arsip.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        includeArchive: {
          type: Type.BOOLEAN,
          description:
            'Set true jika pengguna menanyakan pengumuman lama/arsip. Default false hanya menampilkan pengumuman aktif.',
        },
      },
    },
  },
  {
    name: 'getEvents',
    description:
      'Mengambil daftar agenda kegiatan Gereja Imanuel (nama kegiatan, deskripsi, tanggal mulai, tanggal selesai, lokasi, dan status).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        includeCompleted: {
          type: Type.BOOLEAN,
          description:
            'Set true jika pengguna menanyakan kegiatan yang sudah selesai. Default false hanya menampilkan kegiatan mendatang/berlangsung.',
        },
      },
    },
  },
];

export async function executeChurchTool(
  name: string,
  args: Record<string, unknown> = {}
): Promise<Record<string, unknown>> {
  const todayWita = getWitaDateString();

  switch (name) {
    case 'getChurchProfile': {
      const [profile, pastors] = await Promise.all([
        getChurchProfile(),
        listPastors(),
      ]);
      if (!profile) {
        return {
          available: pastors.length > 0,
          message: 'Data profil gereja belum tersedia.',
          para_pendeta: pastors.map((p) => p.nama_pendeta),
        };
      }
      return {
        available: true,
        profile: {
          nama_gereja: profile.nama_gereja,
          ketua_jemaat: profile.nama_pendeta,
          para_pendeta: pastors.map((p) => p.nama_pendeta),
          alamat: profile.alamat,
          telepon: profile.telepon,
          email: profile.email,
          facebook: profile.facebook,
          instagram: profile.instagram,
          visi: profile.visi,
          misi: profile.misi,
          slogan: profile.slogan,
          sejarah_gereja: profile.sejarah_gereja,
          deskripsi: profile.deskripsi,
        },
      };
    }

    case 'getPastors': {
      const pastors = await listPastors();
      return {
        available: pastors.length > 0,
        pastors: pastors.map((item) => ({
          nama_pendeta: item.nama_pendeta,
        })),
      };
    }

    case 'getWorshipSchedule': {
      const hari = typeof args.hari === 'string' ? args.hari.trim() : undefined;
      const schedules = await listWorshipSchedules({
        activeOnly: true,
        hari: hari || undefined,
      });
      return {
        available: schedules.length > 0,
        timezone: 'WITA',
        schedules: schedules.map((item) => ({
          nama_ibadah: item.nama_ibadah,
          hari: item.hari,
          jam_mulai: formatJamWita(item.jam_mulai),
          lokasi: item.lokasi,
          keterangan: item.keterangan,
        })),
      };
    }

    case 'getWeeklyService': {
      const rawLimit = typeof args.limit === 'number' ? args.limit : 5;
      const limit = Math.min(Math.max(Math.trunc(rawLimit), 1), 10);
      const services = await listWeeklyServices({ limit });
      return {
        available: services.length > 0,
        today_wita: todayWita,
        services: services.map((item) => ({
          tanggal_ibadah: item.tanggal_ibadah,
          tema_ibadah: item.tema_ibadah,
          pelayan_firman: item.pelayan_firman,
          pembacaan_alkitab: item.pembacaan_alkitab,
          keterangan: item.keterangan,
        })),
      };
    }

    case 'getAnnouncements': {
      const includeArchive = args.includeArchive === true;
      const items = await listAnnouncements({
        status: includeArchive ? 'semua' : 'aktif',
      });
      return {
        available: items.length > 0,
        today_wita: todayWita,
        announcements: items.map((item) => ({
          judul: item.judul,
          isi: item.isi,
          tanggal_mulai: item.tanggal_mulai,
          tanggal_berakhir: item.tanggal_berakhir,
          status: item.effective_status,
        })),
      };
    }

    case 'getEvents': {
      const includeCompleted = args.includeCompleted === true;
      const items = await listChurchEvents({
        filter: includeCompleted ? 'semua' : 'mendatang',
      });
      return {
        available: items.length > 0,
        today_wita: todayWita,
        events: items.map((item) => ({
          nama_kegiatan: item.nama_kegiatan,
          deskripsi: item.deskripsi,
          tanggal_mulai: item.tanggal_mulai,
          tanggal_selesai: item.tanggal_selesai,
          lokasi: item.lokasi,
          status: item.effective_status,
        })),
      };
    }

    default:
      return {
        available: false,
        message: `Tool ${name} tidak dikenali.`,
      };
  }
}
