/**
 * StaySync — lapisan data Supabase untuk modul Kelola Kamar.
 *
 * Kontrak: bila pengguna login (sesi Supabase ada), CRUD kamar berjalan
 * nyata ke tabel `rooms` (RLS: hanya milik owner). Bila belum login,
 * pemanggil jatuh ke mode prototipe localStorage.
 *
 * Pemetaan status UI (Indonesia) ke nilai skema `rooms.status`:
 *   Tersedia -> available, Terisi -> occupied, Diblokir -> maintenance
 */
import { supabase } from './supabase-client.js';

/** ID stabil yang dibuat oleh supabase/migrations/0002_rooms_attributes.sql. */
export const PROPERTY_ID = '00000000-0000-4000-8000-0000000000a1';
export const ROOM_TYPE_IDS = {
  Standard: '00000000-0000-4000-8000-0000000000b1',
  Deluxe: '00000000-0000-4000-8000-0000000000b2',
  'Family Suite': '00000000-0000-4000-8000-0000000000b3',
};
const ROOM_TYPE_NAMES = Object.fromEntries(
  Object.entries(ROOM_TYPE_IDS).map(([nama, id]) => [id, nama])
);

const STATUS_TO_DB = { Tersedia: 'available', Terisi: 'occupied', Diblokir: 'maintenance' };
const STATUS_FROM_DB = Object.fromEntries(
  Object.entries(STATUS_TO_DB).map(([ui, db]) => [db, ui])
);

/** Sesi pengguna aktif, atau null bila belum login / Supabase tidak dikonfigurasi. */
export async function getSession() {
  if (!supabase) return null;
  try {
    const { data } = await supabase.auth.getSession();
    return data && data.session ? data.session : null;
  } catch (e) {
    return null;
  }
}

function fromDb(row) {
  return {
    id: row.id,
    number: row.number,
    type: ROOM_TYPE_NAMES[row.room_type_id] || 'Standard',
    capacity: row.capacity,
    price: row.price_idr,
    status: STATUS_FROM_DB[row.status] || 'Tersedia',
  };
}

function toDb(room) {
  return {
    room_type_id: ROOM_TYPE_IDS[room.type],
    number: room.number,
    status: STATUS_TO_DB[room.status] || 'available',
    capacity: room.capacity,
    price_idr: room.price,
  };
}

export const roomsApi = {
  /** Semua kamar milik pengguna, urut nomor. Melempar Error bila gagal. */
  async list() {
    const { data, error } = await supabase
      .from('rooms')
      .select('id, number, status, capacity, price_idr, room_type_id')
      .order('number', { ascending: true });
    if (error) throw new Error(error.message);
    return data.map(fromDb);
  },

  /** Tambah kamar baru; mengembalikan bentuk UI. */
  async create(room) {
    const { data, error } = await supabase
      .from('rooms')
      .insert(toDb(room))
      .select('id, number, status, capacity, price_idr, room_type_id')
      .single();
    if (error) throw new Error(error.message);
    return fromDb(data);
  },

  /** Ubah sebagian atribut kamar berdasarkan id. */
  async update(id, patch) {
    const { data, error } = await supabase
      .from('rooms')
      .update(toDb(patch))
      .eq('id', id)
      .select('id, number, status, capacity, price_idr, room_type_id')
      .single();
    if (error) throw new Error(error.message);
    return fromDb(data);
  },

  /** Hapus kamar berdasarkan id. */
  async remove(id) {
    const { error } = await supabase.from('rooms').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },
};

/* ------------------------------------------------------------------ *
 * Sinkronisasi feed iCal (tabel ical_feeds — id text, migrasi 0004).
 * Model: localStorage tetap sumber kerja modul iCal; setiap penulisan
 * diteruskan ke Supabase lewat hook persist (fire-and-forget). Saat init,
 * bila lokal kosong, feed diambil dari database.
 * ------------------------------------------------------------------ */

function feedFromDb(r) {
  return {
    id: String(r.id),
    name: r.name || '',
    channel: r.channel || 'other',
    roomType: r.room_type || 'Standard',
    url: r.url || '',
    manual: !!r.manual,
    enabled: !!r.enabled,
    blocks: Array.isArray(r.blocks) ? r.blocks : [],
    eventCount: Number(r.event_count) || 0,
    lastSync: r.last_sync || null,
    lastStatus: r.last_status || 'never',
    lastError: r.last_error || '',
    createdAt: r.created_at || null,
  };
}

function feedToDb(f) {
  return {
    id: String(f.id),
    name: String(f.name || 'Feed').slice(0, 120),
    channel: f.channel || 'other',
    room_type: f.roomType || 'Standard',
    url: f.url || null,
    manual: !!f.manual,
    enabled: !!f.enabled,
    blocks: Array.isArray(f.blocks) ? f.blocks : [],
    event_count: Number(f.eventCount) || 0,
    last_sync: f.lastSync || null,
    last_status: f.lastStatus || 'never',
    last_error: f.lastError || '',
  };
}

export const icalRemote = {
  /**
   * Ambil semua feed milik pengguna. Mengembalikan array (kosong bila
   * tidak ada), atau melempar Error bila koneksi gagal.
   */
  async pull() {
    const { data, error } = await supabase.from('ical_feeds').select('*');
    if (error) throw new Error(error.message);
    return data.map(feedFromDb);
  },

  /**
   * Dorong seluruh daftar feed lokal: upsert berdasarkan id, dan hapus
   * baris database yang sudah tidak ada di daftar lokal (sinkron hapus).
   */
  async pushAll(feeds) {
    const daftar = Array.isArray(feeds) ? feeds : [];
    const { data: ada, error: errAda } = await supabase.from('ical_feeds').select('id');
    if (errAda) throw new Error(errAda.message);
    const lokal = new Set(daftar.map((f) => String(f.id)));
    const hapus = (ada || []).map((r) => r.id).filter((id) => !lokal.has(String(id)));
    if (hapus.length) {
      const { error } = await supabase.from('ical_feeds').delete().in('id', hapus);
      if (error) throw new Error(error.message);
    }
    if (!daftar.length) return { upserted: 0, deleted: hapus.length };
    const baris = daftar.map(feedToDb);
    const { error } = await supabase.from('ical_feeds').upsert(baris, { onConflict: 'id' });
    if (error) throw new Error(error.message);
    return { upserted: baris.length, deleted: hapus.length };
  },
};

/* ------------------------------------------------------------------ *
 * Sinkronisasi operasional (housekeeping + langganan) — migrasi 0003/0005.
 * Kunci yang disinkronkan: HK_TASKS -> housekeeping_tasks,
 * HK_LOGS -> housekeeping_logs, ONE_TIME_ORDERS -> one_time_orders.
 * Kunci lain (HK_ROOMS, TEAM, dst.) tetap lokal pada versi ini.
 * ------------------------------------------------------------------ */

const TASK_COLS = ['Belum dikerjakan', 'Sedang dikerjakan', 'Perlu dikerjakan', 'Selesai'];
const TASK_STATUS_DB = ['pending', 'in_progress', 'review', 'done'];

function taskStatusToDb(col) {
  const i = TASK_COLS.indexOf(String(col || '').trim());
  return TASK_STATUS_DB[i >= 0 ? i : 0];
}
function taskStatusFromDb(status) {
  const i = TASK_STATUS_DB.indexOf(String(status || '').trim());
  return TASK_COLS[i >= 0 ? i : 0];
}

const OPS_MAPPERS = {
  'staysync.hk-tasks.v1': {
    table: 'housekeeping_tasks',
    fromDb: (r) => ({
      id: String(r.id), roomNumber: r.room_number || '', title: r.title || '',
      staff: r.assigned_staff || 'Belum ditugaskan', deadline: r.deadline || '',
      prio: r.priority || 'Sedang', col: taskStatusFromDb(r.status),
    }),
    toDb: (t) => ({
      id: String(t.id), room_number: String(t.roomNumber || ''), title: String(t.title || '').slice(0, 140),
      assigned_staff: t.staff || 'Belum ditugaskan', priority: t.prio || 'Sedang',
      status: taskStatusToDb(t.col), deadline: t.deadline || null,
      completed_at: t.col === 'Selesai' ? (t.completedAt || new Date().toISOString()) : null,
    }),
  },
  'staysync.hk-logs.v1': {
    table: 'housekeeping_logs',
    fromDb: (r) => ({
      id: String(r.id), roomNumber: r.room_number || '', staffName: r.staff_name || 'Sistem',
      previousStatus: r.previous_status || '-', newStatus: r.new_status || 'clean',
      action: r.action || 'Pembaruan status', createdAt: r.created_at || new Date().toISOString(),
    }),
    toDb: (l) => ({
      id: String(l.id), room_number: String(l.roomNumber || ''), staff_name: l.staffName || 'Sistem',
      previous_status: String(l.previousStatus || '-'), new_status: l.newStatus || 'clean',
      action: String(l.action || 'Pembaruan status').slice(0, 140), created_at: l.createdAt || new Date().toISOString(),
    }),
  },
  'staysync.onetime.orders.v1': {
    table: 'one_time_orders',
    fromDb: (r) => ({
      id: String(r.id), orderCode: r.order_code || '', packageCode: r.package_code || '',
      packageName: r.package_name || '', amount: Number(r.amount_idr) || 0,
      method: r.payment_method || 'QRIS', status: r.status || 'pending',
      createdAt: r.created_at || new Date().toISOString(), paidAt: r.paid_at || null,
    }),
    toDb: (o) => ({
      id: String(o.id), order_code: String(o.orderCode || ''), package_code: String(o.packageCode || ''),
      package_name: String(o.packageName || ''), amount_idr: Number(o.amount) || 0,
      payment_method: o.method || 'QRIS', status: o.status || 'pending',
      paid_at: o.paidAt || null, activated_at: o.status === 'active' ? (o.paidAt || new Date().toISOString()) : null,
    }),
  },
  'staysync.team.v1': {
    table: 'staff_members',
    fromDb: (r) => {
      const status = r.status || 'active';
      const statusUi = status === 'active' ? 'Aktif' : (status === 'invited' ? 'Undangan terkirim' : 'Nonaktif');
      return {
        id: String(r.id), name: r.name || '', email: r.email || '',
        role: r.role || 'receptionist', status: statusUi,
        lastActive: r.last_active_at ? new Date(r.last_active_at).toLocaleString('id-ID') : '-',
      };
    },
    toDb: (m) => {
      const st = String(m.status || 'Aktif');
      return {
        id: String(m.id), name: String(m.name || '').slice(0, 80), email: String(m.email || ''),
        role: m.role || 'receptionist',
        status: st === 'Aktif' ? 'active' : (st === 'Undangan terkirim' ? 'invited' : 'inactive'),
        last_active_at: st === 'Aktif' && m.lastActive === 'Baru saja' ? new Date().toISOString() : null,
      };
    },
  },
  'staysync.hk-checklist.v1': {
    table: 'housekeeping_checklists',
    fromDb: (r) => ({ id: String(r.id), text: r.task || '', done: !!r.done }),
    toDb: (c) => ({ id: String(c.id), task: String(c.text || '').slice(0, 160), done: !!c.done }),
  },
  'staysync.hk-maintenance.v1': {
    table: 'housekeeping_maintenance',
    fromDb: (r) => ({
      id: String(r.id), room: r.room_number || '', issue: r.issue || '',
      staff: r.staff || '-', status: r.status || 'Menunggu', cost: Number(r.cost) || 0,
    }),
    toDb: (m) => ({
      id: String(m.id), room_number: String(m.room || ''), issue: String(m.issue || '').slice(0, 160),
      staff: m.staff || '-', status: m.status || 'Menunggu', cost: Number(m.cost) || 0,
    }),
  },
};

export const opsRemote = {
  /** Tarik semua kunci ops yang disinkronkan; kembalikan { key: list }. */
  async pull() {
    const hasil = {};
    for (const key of Object.keys(OPS_MAPPERS)) {
      const cfg = OPS_MAPPERS[key];
      const { data, error } = await supabase.from(cfg.table).select('*');
      if (error) throw new Error(error.message);
      hasil[key] = data.map(cfg.fromDb);
    }
    return hasil;
  },

  /** Dorong satu kunci ops ke tabelnya (upsert by id). */
  async push(key, list) {
    const cfg = OPS_MAPPERS[key];
    if (!cfg) return { skipped: true };
    const baris = (Array.isArray(list) ? list : []).map(cfg.toDb).filter(Boolean);
    if (!baris.length) return { upserted: 0 };
    const { error } = await supabase.from(cfg.table).upsert(baris, { onConflict: 'id' });
    if (error) throw new Error(error.message);
    return { upserted: baris.length };
  },
};