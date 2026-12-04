// Tambah menu "Integrasi iCal" setelah "Saluran OTA" di semua halaman.
// Dijalankan sekali, aman untuk diulang (idempoten).
const fs = require('fs');
const path = require('path');

const root = path.join(process.cwd());
const targets = [path.join(root, 'index.html')];
const pagesDir = path.join(root, 'pages');
fs.readdirSync(pagesDir)
  .filter((f) => f.endsWith('.html'))
  .forEach((f) => targets.push(path.join(pagesDir, f)));

let diubah = 0;
const laporan = [];

for (const file of targets) {
  const isIndex = path.basename(path.dirname(file)) !== 'pages';
  const href = isIndex ? 'pages/ical-sync.html' : 'ical-sync.html';
  const otaHref = isIndex ? 'pages/channels.html' : 'channels.html';

  let html = fs.readFileSync(file, 'utf8');
  if (html.includes(href)) { laporan.push(`LEWATI (sudah ada): ${path.relative(root, file)}`); continue; }

  const anchor = `<li><a class="nav__link" href="${otaHref}"`;
  const idx = html.indexOf(anchor);
  if (idx === -1) { laporan.push(`GAGAL (anchor tidak ditemukan): ${path.relative(root, file)}`); continue; }

  // Cari penutup </li> dari item Saluran OTA.
  const tutup = html.indexOf('</li>', idx);
  if (tutup === -1) { laporan.push(`GAGAL (penutup li): ${path.relative(root, file)}`); continue; }

  const current = /aria-current="page"/.test(html.slice(idx, tutup)) ? '' : '';
  const item = `</li><li><a class="nav__link" href="${href}"${current}>Integrasi iCal</a>`;

  html = html.slice(0, tutup) + item + html.slice(tutup + 5);
  fs.writeFileSync(file, html, 'utf8');
  diubah += 1;
}

console.log(`Halaman diubah: ${diubah}`);
laporan.forEach((l) => console.log(l));
