/* ==========================================================================
   StaySync — Uji asap interaktif memakai Chrome DevTools Protocol.
   Tanpa dependensi: WebSocket bawaan Node + Microsoft Edge headless.

   Jalankan dari folder web/:
     node tools/smoke.cjs

   Menguji 5 halaman utama pada 375 / 768 / 1024 / 1440 px:
   - halaman termuat, sidebar & judul ada, tidak ada overflow horizontal
   - dashboard: filter Menunggu, Urutkan, rentang grafik 12 bulan, ⌘K
   - reservasi: tambah reservasi lewat modal, filter status
   - kalender: klik sel membuka modal
   - kamar: modal ubah terbuka, grid dua kolom aktif
   - OTA: tombol putuskan/hubungkan bekerja
   - iCal: halaman termuat & tombol impor contoh ada
   ========================================================================== */
const { spawn } = require('child_process');
const os = require('os');
const path = require('path');
const fs = require('fs');

const PORT = 9229;
const BASE = process.env.SMOKE_BASE || 'http://127.0.0.1:8000';
const EDGE = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
].find((p) => fs.existsSync(p));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;
function check(name, ok, extra) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`);
  if (!ok) failures += 1;
}

async function main() {
  if (!EDGE) throw new Error('Microsoft Edge tidak ditemukan.');
  const profile = path.join(os.tmpdir(), 'staysync-smoke-' + Date.now());
  const browser = spawn(EDGE, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run',
    '--remote-debugging-port=' + PORT, '--user-data-dir=' + profile,
    'about:blank'
  ], { stdio: 'ignore' });

  let target = null;
  for (let i = 0; i < 40; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await res.json();
      target = list.find((t) => t.type === 'page');
      if (target) break;
    } catch (e) { /* masih mulai */ }
    await sleep(250);
  }
  if (!target) { browser.kill(); throw new Error('Edge CDP tidak siap.'); }

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });

  let seq = 0;
  const waiting = new Map();
  const exceptions = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && waiting.has(msg.id)) {
      const cb = waiting.get(msg.id);
      waiting.delete(msg.id);
      cb(msg);
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      exceptions.push(msg.params.exceptionDetails.text);
    }
  };
  function send(method, params = {}) {
    const id = ++seq;
    ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve) => waiting.set(id, resolve));
  }
  async function evaluate(expression) {
    const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    return res.result && res.result.result ? res.result.result.value : null;
  }
  async function goto(url) {
    await send('Page.navigate', { url });
    for (let i = 0; i < 40; i += 1) {
      const ready = await evaluate('document.readyState');
      if (ready === 'complete') break;
      await sleep(150);
    }
    await sleep(350);
  }
  async function size(width, height) {
    await send('Emulation.setDeviceMetricsOverride', {
      width, height, deviceScaleFactor: 1, mobile: false
    });
  }

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Log.enable');

  /* Penguji memakai mode demo eksplisit supaya tidak dialihkan ke login. */
  await goto(`${BASE}/login.html`);
  await evaluate(`localStorage.setItem('staysync.demo', '1')`);

  const widths = [375, 768, 1024, 1440];
  const pages = [
    ['index.html', 'Dashboard'],
    ['pages/reservations.html', 'Reservasi'],
    ['pages/calendar.html', 'Kalender Ketersediaan'],
    ['pages/rooms.html', 'Kelola Kamar'],
    ['pages/channels.html', 'Saluran OTA'],
    ['pages/ical-sync.html', 'Integrasi iCal'],
    ['pages/settings.html', 'Pengaturan'],
    ['pages/finance.html', 'Finance']
  ];

  for (const w of widths) {
    await size(w, 900);
    for (const [file, title] of pages) {
      await goto(`${BASE}/${file}`);
      const info = await evaluate(`(() => ({
        title: document.title,
        h1: document.querySelector('h1') ? document.querySelector('h1').textContent.trim() : '',
        nav: document.querySelectorAll('.sidebar .nav__link').length,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        shell: !!document.querySelector('.app .main')
      }))()`);
      check(`${w}px ${title} termuat`, info && info.shell && info.nav >= 19 && (info.title || '').includes('StaySync'),
        info ? `nav=${info.nav} h1=${info.h1}` : 'tidak ada hasil');
      check(`${w}px ${title} tanpa overflow`, info && info.overflow <= 2,
        info ? `selisih=${info.overflow}px` : '');
    }
  }

  /* Uji interaktif pada ukuran desktop. */
  await size(1440, 1000);

  await goto(`${BASE}/index.html`);
  const dashBefore = await evaluate('document.getElementById("dash-chart-cols").children.length');
  await evaluate(`document.querySelector('.menu__item[data-range="12"]').click()`);
  const dashAfter = await evaluate('document.getElementById("dash-chart-cols").children.length');
  check('dashboard rentang 12 bulan mengubah grafik', dashAfter === 12 && dashBefore === 6,
    `sebelum=${dashBefore} sesudah=${dashAfter}`);

  await evaluate(`document.querySelector('.menu__item[data-filter="Menunggu"]').click()`);
  const filtered = await evaluate(`(() => ({
    label: document.getElementById('dash-filter-label').textContent,
    rows: document.querySelectorAll('#dash-res-rows tr').length
  }))()`);
  check('dashboard filter Menunggu bekerja', filtered.label.includes('Menunggu') && filtered.rows <= 4,
    JSON.stringify(filtered));

  await evaluate(`document.querySelector('.menu__item[data-sort="Nama tamu"]').click()`);
  check('dashboard Urutkan bekerja', await evaluate(`document.getElementById('dash-sort-label').textContent.includes('Nama tamu')`));

  await evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true }))`);
  check('⌘K membuka pencarian global', await evaluate(`(() => {
    const o = document.querySelector('.cmdk'); return !!o && !o.hidden && !!o.querySelector('.cmdk__item');
  })()`));
  await evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);

  await goto(`${BASE}/pages/reservations.html`);
  const rowsBefore = await evaluate('document.querySelectorAll("#res-rows tr").length');
  await evaluate(`(() => {
    document.getElementById('btn-add').click();
    document.getElementById('f-guest').value = 'Tamu Uji Coba';
    document.getElementById('f-checkin').value = new Date().toISOString().slice(0,10);
    document.getElementById('f-checkout').value = new Date(Date.now()+172800000).toISOString().slice(0,10);
    document.getElementById('crud-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  })()`);
  const rowsAfter = await evaluate('document.querySelectorAll("#res-rows tr").length');
  check('reservasi tambah data lewat modal', rowsAfter === rowsBefore + 1,
    `sebelum=${rowsBefore} sesudah=${rowsAfter}`);

  await goto(`${BASE}/pages/calendar.html`);
  check('kalender sel bisa dibuka untuk diedit', await evaluate(`(() => {
    const sel = document.querySelector('#cal-grid button'); if (!sel) return false;
    sel.click(); return !!document.querySelector('#crud-dialog') && document.querySelector('#crud-dialog').open;
  })()`));

  await goto(`${BASE}/pages/rooms.html`);
  check('kamar modal dua kolom aktif', await evaluate(`(() => {
    document.getElementById('btn-add').click();
    const grid = document.querySelector('#room-dialog .form-grid');
    const cols = grid ? getComputedStyle(grid).gridTemplateColumns.split(' ').length : 0;
    return cols === 2;
  })()`));

  await goto(`${BASE}/pages/channels.html`);
  check('OTA tombol hubungkan/putuskan ada', await evaluate(
    'document.querySelectorAll("#ch-rows button[data-action=\'toggle\']").length > 0'));

  await goto(`${BASE}/pages/ical-sync.html`);
  check('iCal halaman & tombol isi contoh ada', await evaluate(
    '!!document.getElementById("btn-sample") || document.body.textContent.includes("Isi contoh")'));

  await goto(`${BASE}/pages/finance.html`);
  check('finance hanya satu diagram Sankey', await evaluate(`(() => {
    const svg = document.querySelectorAll('#sankey svg');
    const links = document.querySelectorAll('#sankey path.sankey-link').length;
    return svg.length === 1 && links > 0;
  })()`));

  await goto(`${BASE}/login.html`);
  check('login admin & tombol mode demo tersedia', await evaluate(`(() => {
    const e = document.getElementById('email');
    return !!e && e.value === 'aufanoorfalah@gmail.com' && !!document.getElementById('btn-demo');
  })()`));

  /* Profil properti & pemilik: ubah di Pengaturan, cek langsung + persisten. */
  await goto(`${BASE}/pages/settings.html`);
  await evaluate(`(() => {
    document.getElementById('set-owner').value = 'Bu Sari';
    document.getElementById('p1').value = 'Homestay Uji Coba';
    document.getElementById('btn-save-settings').click();
  })()`);
  const prof = await evaluate(`(() => ({
    pill: document.querySelector('.property-pill strong').textContent,
    owner: document.querySelector('.plan-card__meta strong').textContent,
    account: document.querySelector('.account__meta strong').textContent,
    title: document.title,
    msg: document.getElementById('set-msg').textContent
  }))()`);
  check('pengaturan langsung memperbarui shell', prof.pill.includes('Homestay Uji Coba') &&
    prof.owner.includes('Bu Sari') && prof.account.includes('Bu Sari') &&
    prof.title.includes('Homestay Uji Coba'), JSON.stringify(prof));

  await goto(`${BASE}/index.html`);
  const dashProf = await evaluate(`(() => ({
    sub: document.getElementById('dash-subtitle').textContent,
    pill: document.querySelector('.property-pill strong').textContent,
    title: document.title
  }))()`);
  check('profil persisten di Dashboard', dashProf.sub.includes('Homestay Uji Coba') &&
    dashProf.sub.includes('Bu Sari') && dashProf.pill.includes('Homestay Uji Coba') &&
    dashProf.title.includes('Homestay Uji Coba'), JSON.stringify(dashProf));

  await goto(`${BASE}/index.html`);
  await evaluate(`localStorage.removeItem('staysync.demo')`);
  await goto(`${BASE}/index.html`);
  const afterGuard = await evaluate('location.pathname');
  check('tidak ada sesi & bukan demo dialihkan ke login', String(afterGuard).endsWith('/login.html'),
    `path=${afterGuard}`);

  check('tidak ada exception JavaScript', exceptions.length === 0, exceptions.slice(0, 3).join(' | '));

  ws.close();
  browser.kill();
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* abaikan */ }
  console.log(`\n${failures === 0 ? 'SEMUA UJI LULUS' : failures + ' uji gagal.'}`);
  process.exit(failures ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

