/**
 * StaySync — modul iCal (RFC 5545).
 *
 * Dipakai untuk dua arah integrasi OTA:
 *   1. IMPORT  — membaca feed .ics dari OTA (Airbnb, Booking.com, Agoda, dll)
 *                lalu mengubahnya menjadi blokir tanggal di kalender kita.
 *   2. EXPORT  — membuat feed .ics dari reservasi kita agar bisa ditempel
 *                ke OTA sebagai "kalender eksternal" (mencegah overbooking).
 *
 * Modul ini murni fungsi: tidak menyentuh DOM, localStorage, maupun jaringan.
 * Dengan begitu bisa diuji langsung dengan `node --test`.
 *
 * Catatan penting soal tanggal (sesuai RFC 5545 §3.8.2.2):
 * DTEND bersifat EKSKLUSIF. Reservasi 4 Des -> 6 Des berarti tamu menginap
 * pada malam 4 Des dan 5 Des, lalu check-out pagi 6 Des. Karena itu jumlah
 * malam = selisih hari, dan tanggal yang diblokir = [start, end).
 */

const CRLF = '\r\n';

/** Pecah teks ICS menjadi baris-baris logis (membatalkan line folding). */
export function unfold(text) {
  if (typeof text !== 'string') return [];
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n[ \t]/g, '')
    .split('\n')
    // Buang baris kosong, tetapi JANGAN memangkas spasi pada nilai:
    // spasi di akhir SUMMARY/DESCRIPTION adalah isi yang sah.
    .filter((line) => line.trim().length > 0);
}

/** Urai satu baris konten menjadi { name, params, value }. */
export function parseLine(line) {
  // Cari titik dua pertama yang tidak berada di dalam tanda kutip.
  let inQuote = false;
  let colon = -1;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') inQuote = !inQuote;
    else if (ch === ':' && !inQuote) { colon = i; break; }
  }
  if (colon === -1) return { name: line.toUpperCase(), params: {}, value: '' };

  const head = line.slice(0, colon);
  const value = line.slice(colon + 1);
  const parts = head.split(';');
  const name = parts[0].toUpperCase();
  const params = {};

  for (let i = 1; i < parts.length; i += 1) {
    const eq = parts[i].indexOf('=');
    if (eq === -1) continue;
    const key = parts[i].slice(0, eq).toUpperCase();
    const raw = parts[i].slice(eq + 1);
    params[key] = raw.replace(/^"|"$/g, '');
  }
  return { name, params, value };
}

/** Batalkan escaping teks ICS (§3.3.11). */
export function unescapeText(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\\[nN]/g, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\');
}

/** Terapkan escaping teks ICS. */
export function escapeText(value) {
  return String(value == null ? '' : value)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/**
 * Urai nilai tanggal/jam ICS.
 * Mendukung: 20261204 (tanggal saja), 20261204T140000 (lokal),
 * 20261204T070000Z (UTC), dan DATE-TIME dengan parameter TZID.
 * @returns {{date:string, time:string|null, utc:boolean, raw:string}}
 */
export function parseDateValue(value, params = {}) {
  const raw = String(value || '').trim();
  const isDateOnly = params.VALUE === 'DATE' || /^\d{8}$/.test(raw);
  const m = raw.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/);
  if (!m) {
    // Nilai tidak standar: kembalikan apa adanya agar bisa dilaporkan ke pengguna.
    return { date: '', time: null, utc: false, raw };
  }
  const date = `${m[1]}-${m[2]}-${m[3]}`;
  const time = isDateOnly || !m[4] ? null : `${m[4]}:${m[5]}:${m[6] || '00'}`;
  return { date, time, utc: Boolean(m[7]), raw };
}

/** Urai seluruh dokumen ICS menjadi daftar event. */
export function parseIcs(text) {
  const lines = unfold(text);
  const events = [];
  const calendar = { prodId: '', version: '', name: '', method: '' };
  let current = null;
  let depth = 0;
  let alarmDepth = 0;

  for (const line of lines) {
    const { name, params, value } = parseLine(line);

    if (name === 'BEGIN') {
      const comp = value.toUpperCase();
      depth += 1;
      if (comp === 'VEVENT') {
        current = { uid: '', summary: '', description: '', status: '', location: '', start: null, end: null, stamp: null };
      } else if (comp === 'VALARM') {
        alarmDepth = depth;
      }
      continue;
    }

    if (name === 'END') {
      const comp = value.toUpperCase();
      if (comp === 'VEVENT' && current) {
        if (current.start) events.push(current);
        current = null;
      } else if (comp === 'VALARM') {
        alarmDepth = 0;
      }
      depth = Math.max(0, depth - 1);
      continue;
    }

    // Abaikan isi VALARM: alarm tidak relevan untuk ketersediaan kamar.
    if (alarmDepth) continue;

    if (current) {
      if (name === 'UID') current.uid = unescapeText(value);
      else if (name === 'SUMMARY') current.summary = unescapeText(value);
      else if (name === 'DESCRIPTION') current.description = unescapeText(value);
      else if (name === 'STATUS') current.status = value.toUpperCase();
      else if (name === 'LOCATION') current.location = unescapeText(value);
      else if (name === 'DTSTART') current.start = parseDateValue(value, params);
      else if (name === 'DTEND') current.end = parseDateValue(value, params);
      else if (name === 'DTSTAMP') current.stamp = parseDateValue(value, params);
      continue;
    }

    if (name === 'PRODID') calendar.prodId = value;
    else if (name === 'VERSION') calendar.version = value;
    else if (name === 'METHOD') calendar.method = value;
    else if (name === 'X-WR-CALNAME') calendar.name = unescapeText(value);
  }

  return { calendar, events };
}

/* ------------------------------------------------------------------ *
 * Normalisasi event menjadi blok ketersediaan
 * ------------------------------------------------------------------ */

/**
 * Ubah satu event ICS menjadi blok { start, end, nights, uid, summary }.
 * Bila DTEND tidak ada, dipakai 1 malam (perilaku paling aman untuk
 * mencegah overbooking: lebih baik memblokir daripada membiarkan kosong).
 */
export function toBlock(event) {
  if (!event || !event.start || !event.start.date) return null;
  const start = event.start.date;
  let end = event.end && event.end.date ? event.end.date : '';
  if (!end || diffDays(start, end) <= 0) end = addDays(start, 1);
  const nights = diffDays(start, end);
  return {
    uid: event.uid || `staysync-${start}-${end}`,
    summary: event.summary || 'Diblokir (iCal)',
    description: event.description || '',
    status: (event.status || 'CONFIRMED').toUpperCase(),
    start,
    end,
    nights,
    dates: eachDate(start, end),
  };
}

/** Ambil semua blok dari teks ICS. */
export function icsToBlocks(text) {
  const { events } = parseIcs(text);
  return events.map(toBlock).filter(Boolean);
}

/**
 * Tandai tanggal yang bertabrakan antar sumber
 * (indikasi overbooking: dua kanal memblokir tanggal yang sama).
 * @param {Array<{start:string,end:string,source?:string}>} blocks
 */
export function findConflicts(blocks) {
  const byDate = new Map();
  (blocks || []).forEach((b) => {
    eachDate(b.start, b.end).forEach((d) => {
      if (!byDate.has(d)) byDate.set(d, []);
      byDate.get(d).push(b);
    });
  });
  const conflicts = [];
  byDate.forEach((list, date) => {
    if (list.length > 1) conflicts.push({ date, blocks: list });
  });
  return conflicts.sort((a, b) => a.date.localeCompare(b.date));
}

/** Himpunan tanggal 'YYYY-MM-DD' yang terblokir dari kumpulan blok. */
export function blockedDateSet(blocks) {
  const set = new Set();
  (blocks || []).forEach((b) => eachDate(b.start, b.end).forEach((d) => set.add(d)));
  return set;
}

/* ------------------------------------------------------------------ *
 * Generator feed .ics
 * ------------------------------------------------------------------ */

/** Lipat baris ICS pada 75 oktet agar sesuai RFC 5545 §3.1. */
export function foldLine(line, limit = 74) {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const out = [];
  let current = '';
  let bytes = 0;
  let first = true;
  for (const ch of line) {
    const size = enc.encode(ch).length;
    const max = first ? limit : limit - 1; // baris lanjutan diawali 1 spasi
    if (bytes + size > max && current) {
      out.push(current);
      current = '';
      bytes = 0;
      first = false;
    }
    current += ch;
    bytes += size;
  }
  if (current) out.push(current);
  return out.join(`${CRLF} `);
}

/**
 * Bangun dokumen ICS dari daftar blok/reservasi.
 * @param {Array<{uid?:string,start:string,end:string,summary?:string,description?:string}>} blocks
 * @param {{calendarName?:string, prodId?:string, now?:Date}} opts
 */
export function generateIcs(blocks, opts = {}) {
  const prodId = opts.prodId || '-//StaySync//Channel Manager//ID';
  const name = opts.calendarName || 'StaySync - Ketersediaan';
  const stamp = toIcsStamp(opts.now || new Date());

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:${prodId}`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeText(name)}`,
    'X-WR-TIMEZONE:Asia/Jakarta',
  ];

  (blocks || []).forEach((b, idx) => {
    if (!b || !b.start) return;
    const end = b.end && diffDays(b.start, b.end) > 0 ? b.end : addDays(b.start, 1);
    const uid = b.uid || `staysync-${toIcsDate(b.start)}-${toIcsDate(end)}-${idx}@staysync`;
    lines.push(
      'BEGIN:VEVENT',
      `UID:${escapeText(uid)}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${toIcsDate(b.start)}`,
      `DTEND;VALUE=DATE:${toIcsDate(end)}`,
      `SUMMARY:${escapeText(b.summary || 'Terisi (StaySync)')}`,
      'STATUS:CONFIRMED',
      'TRANSP:OPAQUE',
    );
    if (b.description) lines.push(`DESCRIPTION:${escapeText(b.description)}`);
    lines.push('END:VEVENT');
  });

  lines.push('END:VCALENDAR');
  return `${lines.map((l) => foldLine(l)).join(CRLF)}${CRLF}`;
}



const MS_DAY = 86400000;

/** Ubah 'YYYY-MM-DD' menjadi milidetik UTC tengah malam. */
export function toUtcMs(dateStr) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || ''));
  if (!m) return NaN;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

/** Format milidetik UTC menjadi 'YYYY-MM-DD'. */
export function fromUtcMs(ms) {
  if (!Number.isFinite(ms)) return '';
  return new Date(ms).toISOString().slice(0, 10);
}

/** Tambah (atau kurangi) sejumlah hari pada 'YYYY-MM-DD'. */
export function addDays(dateStr, days) {
  const base = toUtcMs(dateStr);
  if (Number.isNaN(base)) return '';
  return fromUtcMs(base + days * MS_DAY);
}

/** Selisih hari antara dua tanggal (b - a). */
export function diffDays(fromDate, toDate) {
  const a = toUtcMs(fromDate);
  const b = toUtcMs(toDate);
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  return Math.round((b - a) / MS_DAY);
}

/** Daftar tanggal [start, end) — inklusif awal, eksklusif akhir. */
export function eachDate(startDate, endDate) {
  const out = [];
  const start = toUtcMs(startDate);
  const end = toUtcMs(endDate);
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return out;
  for (let ms = start; ms < end; ms += MS_DAY) out.push(fromUtcMs(ms));
  return out;
}

/** Format 'YYYY-MM-DD' menjadi 'YYYYMMDD' untuk ICS. */
export function toIcsDate(dateStr) {
  return String(dateStr || '').replace(/-/g, '');
}

/** Format waktu UTC sekarang untuk DTSTAMP: 20261204T022600Z. */
export function toIcsStamp(date = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return (
    `${date.getUTCFullYear()}${p(date.getUTCMonth() + 1)}${p(date.getUTCDate())}` +
    `T${p(date.getUTCHours())}${p(date.getUTCMinutes())}${p(date.getUTCSeconds())}Z`
  );
}
