/**
 * StaySync — Proxy & feed ekspor iCal (Vercel Serverless Function).
 *
 * Port dari supabase/functions/ical/index.ts, berjalan di jalur deploy yang
 * sama dengan aplikasi (Vercel). Dua peran:
 *   1. Proxy   : GET /api/ical?src=<url .ics ter-encode>
 *                Menarik feed OTA dari sisi server lalu mengembalikannya
 *                dengan header CORS (banyak OTA tidak mengirim CORS).
 *   2. Ekspor  : GET /api/ical?token=<token feed>
 *                Menyajikan feed .ics milik pengguna untuk kolom "kalender
 *                eksternal" di OTA.
 *
 * Kredensial dibaca dari environment variables Vercel
 * (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY) — tidak pernah hard-coded.
 * Hanya tanggal yang disajikan; jangan menambahkan data tamu ke blok feed.
 */

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type, accept',
};

const MAX_BYTES = 2 * 1024 * 1024;

function json(res, status, obj) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json');
  Object.entries(CORS).forEach(([k, v]) => res.setHeader(k, v));
  res.end(JSON.stringify(obj));
}

/** Hanya http/https; menolak file:, ftp:, javascript:, dan alamat internal. */
function validateSrc(src) {
  let parsed;
  try {
    parsed = new URL(src);
  } catch (e) {
    return { ok: false, error: 'Parameter src bukan URL yang sah.' };
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { ok: false, error: 'Hanya http atau https yang diizinkan.' };
  }
  const host = parsed.hostname.toLowerCase();
  const privat = ['localhost', '127.0.0.1', '0.0.0.0', '::1'];
  if (privat.includes(host) || host.endsWith('.local') || host.endsWith('.internal')) {
    return { ok: false, error: 'Alamat internal tidak diizinkan.' };
  }
  const ip = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ip) {
    const a = Number(ip[1]);
    const b = Number(ip[2]);
    if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || a === 169) {
      return { ok: false, error: 'Alamat IP privat tidak diizinkan.' };
    }
  }
  return { ok: true, url: parsed.toString() };
}

const tglIso = (val) => {
  const m = String(val).trim().match(/^(\d{4})(\d{2})(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : '';
};

const keIcsDate = (iso) => iso.replace(/-/g, '');
function buatIcs(blok, namaKalender) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//StaySync//Channel Manager//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${namaKalender}`,
    'X-WR-TIMEZONE:Asia/Jakarta',
  ];
  blok.forEach((b, i) => {
    const uid = b.uid ? `${b.uid}@staysync` : `staysync-${i}-${keIcsDate(b.start)}@staysync`;
    lines.push(
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${keIcsDate(b.start)}`,
      `DTEND;VALUE=DATE:${keIcsDate(b.end)}`,
      'SUMMARY:Terisi (StaySync)',
      'STATUS:CONFIRMED',
      'TRANSP:OPAQUE',
      'END:VEVENT',
    );
  });
  lines.push('END:VCALENDAR');
  return `${lines.join('\r\n')}\r\n`;
}
module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    Object.entries(CORS).forEach(([k, v]) => res.setHeader(k, v));
    res.statusCode = 204;
    return res.end();
  }
  if (req.method !== 'GET') {
    return json(res, 405, { error: 'Hanya GET yang didukung.' });
  }

  const url = new URL(req.url, `https://${req.headers.host || 'localhost'}`);
  const src = url.searchParams.get('src');
  const token = url.searchParams.get('token');

  if (!src && !token) {
    return json(res, 400, { error: 'Gunakan ?src=<url .ics> atau ?token=<token feed>' });
  }

  // --- Peran 1: proxy feed OTA ---
  if (src) {
    const cek = validateSrc(src);
    if (!cek.ok) return json(res, 400, { error: cek.error });
    try {
      const jawaban = await fetch(cek.url, {
        headers: { Accept: 'text/calendar,*/*', 'User-Agent': 'StaySync/1.0 (+ical proxy)' },
      });
      if (!jawaban.ok) {
        return json(res, 502, { error: `Sumber menjawab ${jawaban.status}` });
      }
      const teks = await jawaban.text();
      if (teks.length > MAX_BYTES) return json(res, 413, { error: 'Berkas terlalu besar.' });
      if (!/BEGIN:VCALENDAR/i.test(teks)) {
        return json(res, 422, { error: 'Balasan bukan berkas iCal.' });
      }
      res.statusCode = 200;
      Object.entries(CORS).forEach(([k, v]) => res.setHeader(k, v));
      res.setHeader('content-type', 'text/calendar; charset=utf-8');
      res.setHeader('cache-control', 'no-store');
      return res.end(teks);
    } catch (e) {
      return json(res, 502, { error: `Gagal mengambil feed: ${e && e.message ? e.message : 'jaringan'}` });
    }
  }

  // --- Peran 2: sajikan feed ekspor milik pengguna ---
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    return json(res, 500, { error: 'Konfigurasi server belum lengkap.' });
  }

  const headersDb = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };

  const resToken = await fetch(
    `${supabaseUrl}/rest/v1/ical_export_tokens?token=eq.${encodeURIComponent(token)}` +
      '&active=is.true&select=owner_id,room_type',
    { headers: headersDb },
  );
  const daftarToken = await resToken.json();
  if (!Array.isArray(daftarToken) || daftarToken.length === 0) {
    return json(res, 404, { error: 'Token tidak dikenal.' });
  }
  const dataToken = daftarToken[0];

  let query = `${supabaseUrl}/rest/v1/ical_feeds` +
    `?owner_id=eq.${dataToken.owner_id}&enabled=is.true&select=blocks,room_type`;
  if (dataToken.room_type) query += `&room_type=eq.${encodeURIComponent(dataToken.room_type)}`;

  const resFeed = await fetch(query, { headers: headersDb });
  const feeds = await resFeed.json();

  const blok = (Array.isArray(feeds) ? feeds : [])
    .reduce((acc, f) => acc.concat(Array.isArray(f.blocks) ? f.blocks : []), [])
    .filter((b) => b && b.start && b.end)
    .map((b) => ({ uid: b.uid, start: b.start, end: b.end }));

  res.statusCode = 200;
  Object.entries(CORS).forEach(([k, v]) => res.setHeader(k, v));
  res.setHeader('content-type', 'text/calendar; charset=utf-8');
  res.setHeader('cache-control', 'max-age=300');
  return res.end(buatIcs(blok, 'StaySync - Ketersediaan'));
};