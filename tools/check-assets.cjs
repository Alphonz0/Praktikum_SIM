/**
 * Pemeriksa aset untuk folder aplikasi yang di-deploy.
 *
 * Memastikan setiap rujukan lokal (href/src) di semua berkas HTML menunjuk ke
 * berkas yang benar-benar ada. Ini menangkap kesalahan path relatif yang baru
 * terlihat setelah aplikasi di-deploy.
 *
 * Jalankan dari root repo: node tools/check-assets.cjs
 */
const fs = require('fs');
const path = require('path');

const AKAR = process.cwd();
const WEB = path.join(AKAR, 'web');

if (!fs.existsSync(WEB)) {
  console.error('Folder web/ tidak ditemukan. Jalankan dari root repo.');
  process.exit(1);
}

function kumpulkanHtml(dir) {
  const hasil = [];
  for (const entri of fs.readdirSync(dir, { withFileTypes: true })) {
    const penuh = path.join(dir, entri.name);
    if (entri.isDirectory()) hasil.push(...kumpulkanHtml(penuh));
    else if (entri.isFile() && entri.name.toLowerCase().endsWith('.html')) hasil.push(penuh);
  }
  return hasil;
}

const RE_RUJUKAN = /(?:href|src)\s*=\s*"([^"]+)"/gi;

const berkasHtml = kumpulkanHtml(WEB);
const masalah = [];
let totalRujukan = 0;

for (const berkas of berkasHtml) {
  const isi = fs.readFileSync(berkas, 'utf8');
  const dir = path.dirname(berkas);
  const relatif = path.relative(AKAR, berkas).replace(/\\/g, '/');

  let m = RE_RUJUKAN.exec(isi);
  while (m) {
    const rujukan = m[1].trim();
    m = RE_RUJUKAN.exec(isi);

    // Lewati tautan eksternal, anchor, dan data URI.
    if (/^(https?:|mailto:|tel:|data:|#|\/\/)/i.test(rujukan)) continue;

    totalRujukan += 1;
    const tanpaQuery = rujukan.split('#')[0].split('?')[0];
    if (!tanpaQuery) continue;

    let dekode = tanpaQuery;
    try { dekode = decodeURIComponent(tanpaQuery); } catch (e) { /* biarkan */ }

    const tujuan = path.resolve(dir, dekode);
    if (!fs.existsSync(tujuan)) {
      masalah.push({ berkas: relatif, rujukan });
    } else if (masalah.length === 0) {
      // Cek tambahan: rujukan tidak boleh keluar dari folder web/ saat deploy.
      if (!tujuan.startsWith(WEB)) {
        masalah.push({ berkas: relatif, rujukan, catatan: 'menunjuk ke luar folder web/' });
      }
    }
  }
}

console.log(`Berkas HTML: ${berkasHtml.length} | rujukan lokal: ${totalRujukan}`);

if (masalah.length === 0) {
  console.log('Semua rujukan lokal valid dan berada di dalam web/.');
  process.exit(0);
}

console.log(`\n${masalah.length} rujukan bermasalah:`);
masalah.forEach((x) => {
  console.log(`- ${x.berkas} -> ${x.rujukan}${x.catatan ? ` (${x.catatan})` : ''}`);
});
process.exit(1);
