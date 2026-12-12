/**
 * StaySync — lapisan data integrasi iCal.
 *
 * Berisi model feed, penyimpanan, dan orkestrasi sinkronisasi. Sengaja
 * dipisah dari DOM supaya bisa diuji dengan `node --test` dan supaya
 * halaman Kalender/Saluran OTA cukup membaca datanya tanpa menduplikasi logika.
 *
 * Penyimpanan default memakai localStorage (mode prototipe). Bila Supabase
 * aktif, controller dapat mengganti adapter lewat `setAdapter()`.
 */
import {
  icsToBlocks, findConflicts, blockedDateSet, generateIcs, addDays,
} from './ical.js';

export const FEED_KEY = 'staysync.ical.feeds.v1';
export const LOG_KEY = 'staysync.ical.log.v1';

/** Kanal OTA yang dikenal beserta label tampilannya. */
export const CHANNELS = [
  { id: 'airbnb', label: 'Airbnb' },
  { id: 'booking', label: 'Booking.com' },
  { id: 'agoda', label: 'Agoda' },
  { id: 'traveloka', label: 'Traveloka' },
  { id: 'tiket', label: 'Tiket.com' },
  { id: 'vrbo', label: 'Vrbo' },
  { id: 'direct', label: 'Website Langsung' },
  { id: 'other', label: 'Lainnya' },
];

/** Tipe kamar, mengikuti modul Kelola Kamar. */
export const ROOM_TYPES = ['Standard', 'Deluxe', 'Family Suite'];

export function channelLabel(id) {
  const found = CHANNELS.filter((c) => c.id === id)[0];
  return found ? found.label : 'Lainnya';
}

/* ------------------------------------------------------------------ *
 * Adapter penyimpanan
 * ------------------------------------------------------------------ */

const memory = new Map();

/** Adapter aman: memakai localStorage bila ada, jika tidak memori proses. */
export const localStorageAdapter = {
  get(key) {
    try {
      if (typeof localStorage !== 'undefined') return localStorage.getItem(key);
    } catch (e) { /* mode privat atau penyimpanan diblokir */ }
    return memory.has(key) ? memory.get(key) : null;
  },
  set(key, value) {
    try {
      if (typeof localStorage !== 'undefined') { localStorage.setItem(key, value); return true; }
    } catch (e) { /* jatuh ke memori */ }
    memory.set(key, value);
    return true;
  },
  remove(key) {
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
    } catch (e) { /* abaikan */ }
    memory.delete(key);
  },
};

let adapter = localStorageAdapter;

/** Ganti adapter penyimpanan (dipakai saat beralih ke Supabase). */
export function setAdapter(next) {
  adapter = next || localStorageAdapter;
}

function readJson(key, fallback) {
  const raw = adapter.get(key);
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed == null ? fallback : parsed;
  } catch (e) {
    return fallback;
  }
}

function writeJson(key, value) {
  var hasil = adapter.set(key, JSON.stringify(value));
  /* Beri tahu Dashboard & Kalender bahwa blokir iCal berubah, supaya
     matriks ketersediaan dihitung ulang tanpa reload halaman.
     Guard menjaga modul ini tetap bisa diuji di Node (tanpa window). */
  try {
    if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
      window.dispatchEvent(new CustomEvent('staysync:changed', { detail: { key: key, source: 'ical' } }));
    }
  } catch (e) { /* abaikan di luar browser */ }
  /* Hook persist (dipasang db.js): dorong perubahan ke Supabase secara
     fire-and-forget; kegagalan jaringan tidak boleh mengganggu UI. */
  if (hasil && persistHook) {
    try { persistHook(key); } catch (e) { /* abaikan */ }
  }
  return hasil;
}

/**
 * Hook persist: dipasang lapisan database (db.js) saat pengguna login agar
 * setiap penulisan feed ikut tersimpan ke Supabase.
 */
var persistHook = null;
export function setPersistHook(fn) {
  persistHook = typeof fn === 'function' ? fn : null;
}

/* ------------------------------------------------------------------ *
 * Model feed
 * ------------------------------------------------------------------ */

/** Buat id pendek yang stabil untuk browser maupun Node. */
export function makeId(prefix = 'f') {
  const acak = Math.random().toString(36).slice(2, 8);
  return `${prefix}${Date.now().toString(36)}${acak}`;
}

/** Validasi URL feed: hanya http/https, tolak skema lain. */
export function validateFeedUrl(url) {
  const teks = String(url || '').trim();
  if (!teks) return { ok: false, error: 'Alamat feed wajib diisi.' };
  let parsed;
  try {
    parsed = new URL(teks);
  } catch (e) {
    return { ok: false, error: 'Alamat feed tidak valid. Contoh: https://www.airbnb.com/calendar/ical/123.ics' };
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { ok: false, error: 'Alamat feed harus diawali https:// atau http://.' };
  }
  if (!/\.(ics|ifb)(\?|$)/i.test(parsed.pathname + parsed.search) && parsed.pathname.length < 2) {
    return { ok: false, error: 'Alamat feed biasanya berakhiran .ics. Periksa kembali tautannya.' };
  }
  return { ok: true, url: parsed.toString() };
}

/** Bentuk feed baru dengan nilai awal yang konsisten. */
export function createFeed(input) {
  const cek = validateFeedUrl(input.url);
  if (!cek.ok) return { ok: false, error: cek.error };
  const room = ROOM_TYPES.indexOf(input.roomType) >= 0 ? input.roomType : ROOM_TYPES[0];
  const channel = CHANNELS.some((c) => c.id === input.channel) ? input.channel : 'other';
  const nama = String(input.name || '').trim();
  return {
    ok: true,
    feed: {
      id: makeId('f'),
      name: nama || channelLabel(channel),
      channel,
      roomType: room,
      url: cek.url,
      enabled: true,
      blocks: [],
      lastSync: null,
      lastStatus: 'never',
      lastError: '',
      eventCount: 0,
      createdAt: new Date().toISOString(),
    },
  };
}

/* ------------------------------------------------------------------ *
 * Baca/tulis feed & log
 * ------------------------------------------------------------------ */

/** Ambil semua feed tersimpan. */
export function loadFeeds() {
  const data = readJson(FEED_KEY, []);
  return Array.isArray(data) ? data : [];
}

/** Simpan seluruh feed. */
export function saveFeeds(feeds) {
  return writeJson(FEED_KEY, Array.isArray(feeds) ? feeds : []);
}

/** Tambah feed baru (mengembalikan hasil berisi feed atau pesan galat). */
export function addFeed(input) {
  const hasil = createFeed(input);
  if (!hasil.ok) return hasil;
  const feeds = loadFeeds();
  feeds.push(hasil.feed);
  saveFeeds(feeds);
  return { ok: true, feed: hasil.feed, feeds };
}

/** Ubah sebagian properti feed berdasarkan id. */
export function updateFeed(id, patch) {
  const feeds = loadFeeds();
  const idx = feeds.findIndex((f) => f.id === id);
  if (idx < 0) return { ok: false, error: 'Feed tidak ditemukan.' };
  feeds[idx] = Object.assign({}, feeds[idx], patch, { id });
  saveFeeds(feeds);
  return { ok: true, feed: feeds[idx], feeds };
}

/** Hapus feed beserta blokirnya. */
export function removeFeed(id) {
  const feeds = loadFeeds().filter((f) => f.id !== id);
  saveFeeds(feeds);
  return feeds;
}

/**
 * Impor manual: pengguna menempelkan isi .ics karena CORS memblokir
 * pengambilan langsung. Blok langsung disimpan tanpa URL feed.
 */
export function addManualFeed(input) {
  const teks = String(input.text || '');
  if (!/BEGIN:VCALENDAR/i.test(teks)) {
    return { ok: false, error: 'Teks yang ditempel bukan berkas iCal (tidak ada BEGIN:VCALENDAR).' };
  }
  const channel = CHANNELS.some((c) => c.id === input.channel) ? input.channel : 'other';
  const roomType = ROOM_TYPES.indexOf(input.roomType) >= 0 ? input.roomType : ROOM_TYPES[0];
  const id = makeId('m');

  const blocks = icsToBlocks(teks).map((b) => Object.assign({}, b, {
    source: String(input.name || '').trim() || `${channelLabel(channel)} (manual)`,
    channel,
    feedId: id,
  }));

  const feed = {
    id,
    name: String(input.name || '').trim() || `${channelLabel(channel)} (manual)`,
    channel,
    roomType,
    url: '',
    manual: true,
    enabled: true,
    blocks,
    lastSync: new Date().toISOString(),
    lastStatus: 'ok',
    lastError: '',
    eventCount: blocks.length,
    createdAt: new Date().toISOString(),
  };

  const feeds = loadFeeds();
  feeds.push(feed);
  saveFeeds(feeds);
  pushLog({ feedId: id, name: feed.name, status: 'ok', message: `${blocks.length} event diimpor manual`, via: 'manual' });
  return { ok: true, feed, blocks, feeds };
}


/* ------------------------------------------------------------------ *
 * Log sinkronisasi
 * ------------------------------------------------------------------ */

/** Catat satu kejadian sinkronisasi (maksimal 50 entri terakhir). */
export function pushLog(entry) {
  const log = readJson(LOG_KEY, []);
  const list = Array.isArray(log) ? log : [];
  list.unshift(Object.assign({ at: new Date().toISOString() }, entry));
  const terbatas = list.slice(0, 50);
  writeJson(LOG_KEY, terbatas);
  return terbatas;
}

/** Ambil log sinkronisasi terbaru. */
export function loadLog() {
  const log = readJson(LOG_KEY, []);
  return Array.isArray(log) ? log : [];
}

/** Kosongkan log. */
export function clearLog() {
  writeJson(LOG_KEY, []);
}

/* ------------------------------------------------------------------ *
 * Sinkronisasi
 * ------------------------------------------------------------------ */

/**
 * Ambil teks .ics dari sebuah URL.
 * Urutan percobaan: proxy (bila diberi) lalu koneksi langsung.
 * Banyak OTA tidak mengirim header CORS, sehingga koneksi langsung dari
 * browser umumnya gagal; karena itu proxy opsional disediakan.
 *
 * @param {string} url
 * @param {{fetchImpl?:Function, proxy?:string}} opts
 */
export async function fetchIcsText(url, opts = {}) {
  const fetchImpl = opts.fetchImpl || (typeof fetch === 'function' ? fetch : null);
  if (!fetchImpl) {
    return { ok: false, error: 'Lingkungan ini tidak mendukung pengambilan data jaringan.' };
  }

  const percobaan = [];
  if (opts.proxy) percobaan.push({ label: 'proxy', target: opts.proxy + encodeURIComponent(url) });
  percobaan.push({ label: 'langsung', target: url });

  let lastError = '';
  for (const langkah of percobaan) {
    try {
      const res = await fetchImpl(langkah.target, {
        method: 'GET',
        headers: { Accept: 'text/calendar,*/*' },
      });
      if (!res || !res.ok) {
        lastError = `Server menjawab ${res ? res.status : 'tanpa status'}.`;
        continue;
      }
      const teks = await res.text();
      if (!/BEGIN:VCALENDAR/i.test(teks)) {
        lastError = 'Balasan bukan berkas iCal (tidak ada BEGIN:VCALENDAR).';
        continue;
      }
      return { ok: true, text: teks, via: langkah.label };
    } catch (e) {
      lastError = langkah.label === 'langsung'
        ? 'Koneksi langsung diblokir (CORS). Gunakan proxy atau tempel isi .ics secara manual.'
        : `Gagal lewat proxy: ${e && e.message ? e.message : 'kesalahan jaringan'}`;
    }
  }
  return { ok: false, error: lastError || 'Tidak bisa mengambil feed.' };
}

/**
 * Sinkronkan satu feed: ambil .ics, ubah menjadi blok, simpan.
 * Tidak melempar galat; hasil selalu berupa objek status.
 */
export async function syncFeed(feed, opts = {}) {
  if (!feed) return { ok: false, error: 'Feed tidak ditemukan.' };
  const ambil = await fetchIcsText(feed.url, opts);
  if (!ambil.ok) {
    updateFeed(feed.id, {
      lastSync: new Date().toISOString(), lastStatus: 'error', lastError: ambil.error,
    });
    pushLog({ feedId: feed.id, name: feed.name, status: 'error', message: ambil.error, via: '' });
    return { ok: false, error: ambil.error };
  }

  const blocks = icsToBlocks(ambil.text).map((b) => Object.assign({}, b, {
    source: feed.name,
    channel: feed.channel,
    feedId: feed.id,
  }));

  updateFeed(feed.id, {
    blocks,
    eventCount: blocks.length,
    lastSync: new Date().toISOString(),
    lastStatus: 'ok',
    lastError: '',
  });
  pushLog({
    feedId: feed.id, name: feed.name, status: 'ok',
    message: `${blocks.length} event dibaca`, via: ambil.via,
  });
  return { ok: true, blocks, via: ambil.via };
}

/** Sinkronkan semua feed yang aktif, satu per satu. */
export async function syncAll(opts = {}) {
  const feeds = loadFeeds().filter((f) => f.enabled);
  const hasil = [];
  for (const feed of feeds) {
    // Berurutan agar tidak menabrak batas laju OTA.
    hasil.push(await syncFeed(feed, opts));
  }
  const sukses = hasil.filter((h) => h.ok).length;
  return { ok: sukses === hasil.length, total: hasil.length, sukses, hasil };
}

/* ------------------------------------------------------------------ *
 * Turunan data untuk halaman lain
 * ------------------------------------------------------------------ */

/** Semua blok dari semua feed aktif. */
export function allBlocks(feeds = loadFeeds()) {
  return feeds
    .filter((f) => f.enabled)
    .reduce((acc, f) => acc.concat((f.blocks || []).map((b) => Object.assign({}, b, {
      source: f.name, channel: f.channel, roomType: f.roomType, feedId: f.id,
    }))), []);
}

/** Blok per tipe kamar: { Standard: [...], Deluxe: [...] }. */
export function blocksByRoomType(feeds = loadFeeds()) {
  const map = {};
  ROOM_TYPES.forEach((t) => { map[t] = []; });
  allBlocks(feeds).forEach((b) => {
    if (!map[b.roomType]) map[b.roomType] = [];
    map[b.roomType].push(b);
  });
  return map;
}

/** Ringkasan status untuk dashboard dan halaman Saluran OTA. */
export function summaryOf(feeds = loadFeeds()) {
  const blok = allBlocks(feeds);
  const tanggal = blockedDateSet(blok);
  const konflik = findConflicts(blok);
  const aktif = feeds.filter((f) => f.enabled);
  const terakhir = aktif
    .map((f) => f.lastSync)
    .filter(Boolean)
    .sort()
    .pop() || null;
  return {
    totalFeed: feeds.length,
    feedAktif: aktif.length,
    jumlahBlok: blok.length,
    malamTerblokir: tanggal.size,
    konflik: konflik.length,
    errorFeed: aktif.filter((f) => f.lastStatus === 'error').length,
    terakhirSinkron: terakhir,
  };
}

/**
 * Susun feed .ics untuk diekspor (ditempel ke OTA sebagai kalender eksternal).
 * Isinya: seluruh blokir dari kanal lain.
 */
export function buildExportIcs(feeds = loadFeeds(), opts = {}) {
  const blok = allBlocks(feeds)
    .filter((b) => b.source !== opts.excludeSource)
    .map((b) => ({
      uid: `${b.uid || b.start}@staysync`,
      start: b.start,
      end: b.end,
      summary: `Terisi - ${b.roomType || 'kamar'} (${b.source || 'StaySync'})`,
      description: 'Dibuat otomatis oleh StaySync Channel Manager',
    }));
  return generateIcs(blok, {
    calendarName: opts.calendarName || 'StaySync - Ketersediaan',
  });
}

/** Cari tanggal kosong berikutnya untuk sebuah tipe kamar. */
export function nextFreeDate(roomType, feeds = loadFeeds(), startDate = null) {
  const blok = blocksByRoomType(feeds)[roomType] || [];
  const set = blockedDateSet(blok);
  let kursor = startDate || new Date().toISOString().slice(0, 10);
  for (let i = 0; i < 365; i += 1) {
    if (!set.has(kursor)) return kursor;
    kursor = addDays(kursor, 1);
  }
  return null;
}
