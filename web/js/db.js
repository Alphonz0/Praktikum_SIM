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