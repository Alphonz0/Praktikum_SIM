/**
 * StaySync — Edge Function ical-sync (Deno).
 *
 * Menarik semua feed .ics aktif milik seluruh pengguna, membaca blokirnya,
 * lalu memperbarui tabel ical_feeds (blocks, event_count, last_sync,
 * last_status, last_error) + mencatat log ke ical_sync_log.
 *
 * Dipanggil berkala oleh pg_cron (lihat supabase/migrations/0007_cron.sql)
 * atau manual: GET /functions/v1/ical-sync (butuh apikey anon).
 * Menjalankan dengan SERVICE ROLE sehingga dapat menulis lintas owner —
 * fungsi ini HANYA menyimpan tanggal (blok), bukan data tamu.
 */

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type, accept, apikey, authorization',
};

const MAX_BYTES = 2 * 1024 * 1024;

const tglIso = (val) => {
  const m = String(val).trim().match(/^(\d{4})(\d{2})(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : '';
};

/** Ambil blok {start,end} dari teks .ics (tanpa dependensi). */
function ambilBlok(teks) {
  const baris = teks.replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\n[ \t]/g, '').split('\n');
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

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceKey) {
    return new Response(JSON.stringify({ error: 'Konfigurasi server belum lengkap.' }), {
      status: 500, headers: { ...CORS, 'content-type': 'application/json' },
    });
  }
  const headersDb = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };

  const resFeeds = await fetch(
    `${supabaseUrl}/rest/v1/ical_feeds?enabled=is.true&url=neq.&manual=is.false&select=id,url,name,room_type,owner_id`,
    { headers: headersDb },
  );
  const feeds = await resFeeds.json();
  if (!Array.isArray(feeds)) {
    return new Response(JSON.stringify({ error: 'Gagal membaca daftar feed.' }), {
      status: 500, headers: { ...CORS, 'content-type': 'application/json' },
    });
  }

  let sukses = 0;
  let gagal = 0;
  const detail = [];
  for (const feed of feeds) {
    // Berurutan agar tidak menabrak batas laju OTA.
    try {
      const res = await fetch(feed.url, {
        headers: { Accept: 'text/calendar,*/*', 'User-Agent': 'StaySync/1.0 (+ical sync)' },
      });
      if (!res.ok) throw new Error(`Sumber menjawab ${res.status}`);
      const teks = await res.text();
      if (teks.length > MAX_BYTES) throw new Error('Berkas terlalu besar.');
      if (!/BEGIN:VCALENDAR/i.test(teks)) throw new Error('Balasan bukan berkas iCal.');
      const blok = ambilBlok(teks).map((b) => Object.assign({}, b, {
        source: feed.name, channel: undefined, roomType: feed.room_type, feedId: feed.id,
      }));
      const patch = {
        blocks: blok,
        event_count: blok.length,
        last_sync: new Date().toISOString(),
        last_status: 'ok',
        last_error: '',
      };
      const up = await fetch(`${supabaseUrl}/rest/v1/ical_feeds?id=eq.${feed.id}`, {
        method: 'PATCH', headers: { ...headersDb, 'content-type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify(patch),
      });
      if (!up.ok) throw new Error(`Gagal memperbarui feed (${up.status})`);
      await fetch(`${supabaseUrl}/rest/v1/ical_sync_log`, {
        method: 'POST', headers: { ...headersDb, 'content-type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({
          feed_id: feed.id, owner_id: feed.owner_id, feed_name: feed.name, status: 'ok',
          message: `${blok.length} event dibaca (cron)`, via: 'cron',
        }),
      });
      sukses += 1;
      detail.push({ id: feed.id, name: feed.name, ok: true, events: blok.length });
    } catch (e) {
      gagal += 1;
      const pesan = e && e.message ? e.message : 'kesalahan jaringan';
      await fetch(`${supabaseUrl}/rest/v1/ical_feeds?id=eq.${feed.id}`, {
        method: 'PATCH', headers: { ...headersDb, 'content-type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ last_sync: new Date().toISOString(), last_status: 'error', last_error: pesan }),
      }).catch(() => {});
      await fetch(`${supabaseUrl}/rest/v1/ical_sync_log`, {
        method: 'POST', headers: { ...headersDb, 'content-type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ feed_id: feed.id, owner_id: feed.owner_id, feed_name: feed.name, status: 'error', message: pesan, via: 'cron' }),
      }).catch(() => {});
      detail.push({ id: feed.id, name: feed.name, ok: false, error: pesan });
    }
  }

  return new Response(
    JSON.stringify({ total: feeds.length, sukses, gagal, detail }),
    { status: 200, headers: { ...CORS, 'content-type': 'application/json' } },
  );
});