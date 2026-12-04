/**
 * StaySync — Edge Function iCal (Supabase / Deno).
 *
 * Dua peran:
 *   1. Proxy   : GET ?src=<url .ics ter-encode>
 *                Menarik feed OTA dari sisi server lalu mengembalikannya
 *                dengan header CORS. Ini perlu karena banyak OTA tidak
 *                mengirim Access-Control-Allow-Origin sehingga fetch dari
 *                browser diblokir.
 *   2. Ekspor  : GET ?token=<token feed>
 *                Menyajikan feed .ics milik pengguna agar bisa ditempel ke
 *                kolom "kalender eksternal" di OTA.
 *
 * Deploy:
 *   supabase functions deploy ical --no-verify-jwt
 * Catatan: --no-verify-jwt dipakai karena OTA tidak mengirim JWT Supabase.
 * Karena itu fungsi ini TIDAK boleh membocorkan data sensitif: hanya tanggal.
 */

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type, accept',
};

/** Batas ukuran berkas .ics agar tidak dijadikan alat penyalahgunaan. */
const MAX_BYTES = 2 * 1024 * 1024;

/** Hanya http/https; menolak file:, ftp:, javascript:, dan alamat internal. */
function validateSrc(src) {
  let parsed;
  try {
    parsed = new URL(src);
  } catch {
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
  // Rentang IP privat (pencegahan SSRF dasar).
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

/** Ambil blok {start,end} dari teks .ics (tanpa dependensi). */
function ambilBlok(teks) {
  const baris = teks
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n[ \t]/g, '')
    .split('\n');
  const blok = [];
  let cur = null;
  for (const line of baris) {
    if (line === 'BEGIN:VEVENT') { cur = { uid: '', start: '', end: '', summary: '' }; continue; }
    if (line === 'END:VEVENT') {
      if (cur && cur.start) {
        if (!cur.end || cur.end <= cur.start) {
          const d = new Date(`${cur.start}T00:00:00Z`);
          d.setUTCDate(d.getUTCDate() + 1);
          cur.end = d.toISOString().slice(0, 10);
        }
        blok.push(cur);
      }
      cur = null;
      continue;
    }
    if (!cur) continue;
    const idx = line.indexOf(':');
    if (idx < 0) continue;
    const head = line.slice(0, idx).split(';')[0].toUpperCase();
    const val = line.slice(idx + 1);
    if (head === 'UID') cur.uid = val;
    else if (head === 'SUMMARY') cur.summary = val.replace(/\\,/g, ',');
    else if (head === 'DTSTART') cur.start = tglIso(val);
    else if (head === 'DTEND') cur.end = tglIso(val);
  }
  return blok;
}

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

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });

  const url = new URL(req.url);
  const src = url.searchParams.get('src');
  const token = url.searchParams.get('token');

  if (!src && !token) {
    return new Response(
      JSON.stringify({ error: 'Gunakan ?src=<url .ics> atau ?token=<token feed>' }),
      { status: 400, headers: { ...CORS, 'content-type': 'application/json' } },
    );
  }

  // --- Peran 1: proxy feed OTA ---
  if (src) {
    const cek = validateSrc(src);
    if (!cek.ok) {
      return new Response(JSON.stringify({ error: cek.error }), {
        status: 400, headers: { ...CORS, 'content-type': 'application/json' },
      });
    }
    try {
      const res = await fetch(cek.url, {
        headers: { Accept: 'text/calendar,*/*', 'User-Agent': 'StaySync/1.0 (+ical proxy)' },
      });
      if (!res.ok) {
        return new Response(JSON.stringify({ error: `Sumber menjawab ${res.status}` }), {
          status: 502, headers: { ...CORS, 'content-type': 'application/json' },
        });
      }
      const teks = await res.text();
      if (teks.length > MAX_BYTES) {
        return new Response(JSON.stringify({ error: 'Berkas terlalu besar.' }), {
          status: 413, headers: { ...CORS, 'content-type': 'application/json' },
        });
      }
      if (!/BEGIN:VCALENDAR/i.test(teks)) {
        return new Response(JSON.stringify({ error: 'Balasan bukan berkas iCal.' }), {
          status: 422, headers: { ...CORS, 'content-type': 'application/json' },
        });
      }
      return new Response(teks, {
        status: 200,
        headers: {
          ...CORS,
          'content-type': 'text/calendar; charset=utf-8',
          'cache-control': 'no-store',
        },
      });
    } catch (e) {
      return new Response(JSON.stringify({ error: `Gagal mengambil feed: ${e.message}` }), {
        status: 502, headers: { ...CORS, 'content-type': 'application/json' },
      });
    }
  }

  // --- Peran 2: sajikan feed ekspor milik pengguna ---
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceKey) {
    return new Response(JSON.stringify({ error: 'Konfigurasi server belum lengkap.' }), {
      status: 500, headers: { ...CORS, 'content-type': 'application/json' },
    });
  }

  const headersDb = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };

  const resToken = await fetch(
    `${supabaseUrl}/rest/v1/ical_export_tokens?token=eq.${encodeURIComponent(token)}` +
      '&active=is.true&select=owner_id,room_type,properties(name)',
    { headers: headersDb },
  );
  const daftarToken = await resToken.json();
  if (!Array.isArray(daftarToken) || daftarToken.length === 0) {
    return new Response(JSON.stringify({ error: 'Token tidak dikenal.' }), {
      status: 404, headers: { ...CORS, 'content-type': 'application/json' },
    });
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

  const nama = (dataToken.properties && dataToken.properties.name)
    ? `StaySync - ${dataToken.properties.name}`
    : 'StaySync - Ketersediaan';

  return new Response(buatIcs(blok, nama), {
    status: 200,
    headers: {
      ...CORS,
      'content-type': 'text/calendar; charset=utf-8',
      'cache-control': 'max-age=300',
    },
  });
});

