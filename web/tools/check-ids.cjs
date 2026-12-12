/**
 * Pemeriksaan statis: pastikan setiap id yang dipakai JS benar-benar ada
 * di halaman HTML-nya. Menangkap salah ketik yang tidak terlihat di browser
 * tanpa perlu memasang dependensi apa pun.
 *
 * Jalankan: node tools/check-ids.cjs
 */
const fs = require('fs');
const path = require('path');

const pasangan = [
  { js: 'js/ical-sync.js', html: 'pages/ical-sync.html' },
  { js: 'js/ical-widgets.js', html: 'pages/channels.html', ids: ['ical-summary'] },
  { js: 'js/ical-widgets.js', html: 'pages/calendar.html', ids: ['ical-cal'] },
  { js: 'js/ical-widgets.js', html: 'index.html', ids: ['dash-ical'] },
  { js: 'js/marketing.js', html: 'pages/marketing.html' },
  { js: 'js/ai-assistant.js', html: 'pages/ai-assistant.html' },
  { js: 'js/insights.js', html: 'pages/insights.html' },
  { js: 'js/reports.js', html: 'pages/reports.html' },
];

let gagal = 0;

/**
 * Id yang dibuat secara dinamis saat runtime oleh crud-kit (ensureFormModal /
 * ensureDeleteModal), sehingga memang tidak ada di markup statis. Diperbolehkan
 * bila file JS terkait memanggil ensureFormModal/ensureDeleteModal.
 */
const ID_DINAMIS_CRUD_KIT = [
  'ccf-title', 'ccf-day', 'ccf-plat',
  'cal-content-form', 'cal-content-err', 'cal-content-cancel',
];

pasangan.forEach(({ js, html, ids }) => {
  const kode = fs.readFileSync(path.join(process.cwd(), js), 'utf8');
  const markup = fs.readFileSync(path.join(process.cwd(), html), 'utf8');

  // Ambil semua id dari $( 'x' ) dan getElementById('x')
  const dipakai = new Set();
  const polaDollar = /\$\('([a-z0-9-]+)'\)/gi;
  let m = polaDollar.exec(kode);
  while (m) { dipakai.add(m[1]); m = polaDollar.exec(kode); }

  const polaGet = /getElementById\('([a-z0-9-]+)'\)/gi;
  m = polaGet.exec(kode);
  while (m) { dipakai.add(m[1]); m = polaGet.exec(kode); }

  (ids || []).forEach((id) => dipakai.add(id));

  const pakaiCrudKit = /ensureFormModal|ensureDeleteModal/.test(kode);
  const hilang = [];
  dipakai.forEach((id) => {
    if (new RegExp(`id="${id}"`).test(markup)) return;
    if (pakaiCrudKit && ID_DINAMIS_CRUD_KIT.includes(id)) return;
    hilang.push(id);
  });

  if (hilang.length) {
    gagal += 1;
    console.log(`GAGAL ${html} <- ${js}: id tidak ditemukan: ${hilang.join(', ')}`);
  } else {
    console.log(`OK ${html}: ${dipakai.size} id cocok`);
  }
});

if (gagal) {
  console.log(`\n${gagal} pasangan bermasalah.`);
  process.exit(1);
}
console.log('\nSemua id yang dipakai JS tersedia di markup.');
