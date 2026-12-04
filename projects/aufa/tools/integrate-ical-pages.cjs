// Integrasikan modul iCal ke halaman yang sudah memakai app shell baru
// (js/layout.js). Idempoten: aman dijalankan berulang.
const fs = require('fs');
const path = require('path');

const root = process.cwd();

function baca(rel) { return fs.readFileSync(path.join(root, rel), 'utf8'); }
function tulis(rel, isi) { fs.writeFileSync(path.join(root, rel), isi, 'utf8'); }

function tambahCss(html, pre) {
  if (html.includes('ical.css')) return html;
  const anchor = `<link rel="stylesheet" href="${pre}responsive.css">`;
  if (!html.includes(anchor)) throw new Error('anchor responsive.css tidak ditemukan');
  return html.replace(anchor, `<link rel="stylesheet" href="${pre}ical.css">\r\n${anchor}`);
}

/* ---------- index.html: kartu di kolom kanan ---------- */
{
  let html = baca('index.html');
  html = tambahCss(html, 'css/');
  if (!html.includes('id="dash-ical"')) {
    const kartu = [
      '              <section class="card stack">',
      '                <div class="card__head">',
      '                  <h2>Sinkronisasi iCal</h2>',
      '                  <span class="chip">OTA</span>',
      '                </div>',
      '                <div id="dash-ical"></div>',
      '              </section>',
      '',
    ].join('\r\n');
    const anchor = '\r\n            </aside>';
    if (!html.includes(anchor)) throw new Error('anchor aside tidak ditemukan di index.html');
    html = html.replace(anchor, `\r\n${kartu}${anchor.trimStart()}`);
  }
  if (!html.includes('mountDashboardIcal')) {
    html = html.replace('</body>', [
      '<script type="module">',
      "import { mountDashboardIcal } from './js/ical-widgets.js';",
      "mountDashboardIcal('dash-ical');",
      '</script>',
      '</body>',
    ].join('\r\n'));
  }
  tulis('index.html', html);
  console.log('index.html: selesai');
}

/* ---------- channels.html + calendar.html ---------- */
const halaman = [
  {
    rel: 'pages/channels.html',
    id: 'ical-summary',
    judul: 'Sinkronisasi iCal',
    chip: 'AKTIF',
    teks: 'iCal tersedia lebih dulu daripada API resmi: kalender OTA bisa ditarik dan dibagikan tanpa menunggu persetujuan mitra. Ringkasan feed yang sudah terhubung ditampilkan di bawah.',
    aksi: '<div class="actions" style="justify-content:flex-start"><a class="btn btn--primary" href="ical-sync.html">Kelola Integrasi iCal</a></div>',
    mount: 'mountChannelSummary',
  },
  {
    rel: 'pages/calendar.html',
    id: 'ical-cal',
    judul: 'Blokir dari Feed iCal',
    chip: 'OTA',
    teks: 'Tanggal berikut terisi menurut feed iCal yang terhubung ke StaySync. Sumber tiap blokir ditampilkan saat kursor diarahkan ke sel.',
    aksi: '',
    mount: 'mountIcalCalendar',
  },
];

halaman.forEach((h) => {
  let html = baca(h.rel);
  html = tambahCss(html, '../css/');
  if (!html.includes(`id="${h.id}"`)) {
    const bagian = [
      '<section class="card stack">',
      `<div class="card__head"><h2>${h.judul}</h2><span class="chip">${h.chip}</span></div>`,
      `<p class="text-muted">${h.teks}</p>`,
      `<div id="${h.id}"></div>`,
      h.aksi,
      '</section>',
      '',
    ].filter(Boolean).join('\r\n');
    const anchor = '\r\n</div></main>';
    if (!html.includes(anchor)) throw new Error(`anchor main tidak ditemukan di ${h.rel}`);
    html = html.replace(anchor, `\r\n${bagian}${anchor.trimStart()}`);
  }
  if (!html.includes(h.mount)) {
    const arg = h.mount === 'mountIcalCalendar' ? `'${h.id}', 14` : `'${h.id}'`;
    const skrip = [
      '<script type="module">',
      `import { ${h.mount} } from '../js/ical-widgets.js';`,
      `${h.mount}(${arg});`,
      '</script>',
    ].join('\r\n');
    html = html.replace('</body>', `${skrip}\r\n</body>`);
  }
  tulis(h.rel, html);
  console.log(`${h.rel}: selesai`);
});
