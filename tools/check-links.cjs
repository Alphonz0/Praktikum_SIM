/**
 * Pemeriksa tautan relatif pada semua berkas Markdown di repositori.
 *
 * Menangkap tautan yang menunjuk ke berkas/folder yang tidak ada, misalnya
 * setelah folder dipindahkan. Tautan eksternal (http/https/mailto) dilewati.
 *
 * Jalankan: node tools/check-links.cjs
 */
const fs = require('fs');
const path = require('path');

const AKAR = process.cwd();
const ABAIKAN = new Set(['.git', 'node_modules', 'vendor', 'dist', 'build']);

function kumpulkanMarkdown(dir) {
  const hasil = [];
  for (const entri of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ABAIKAN.has(entri.name)) continue;
    const penuh = path.join(dir, entri.name);
    if (entri.isDirectory()) hasil.push(...kumpulkanMarkdown(penuh));
    else if (entri.isFile() && entri.name.toLowerCase().endsWith('.md')) hasil.push(penuh);
  }
  return hasil;
}

/** Ambil semua target tautan markdown: [teks](target) */
function ambilTautan(isi) {
  const target = [];
  const re = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let m = re.exec(isi);
  while (m) {
    target.push(m[1]);
    m = re.exec(isi);
  }
  return target;
}

const berkas = kumpulkanMarkdown(AKAR);
const masalah = [];
let totalTautan = 0;

for (const berkasMd of berkas) {
  const isi = fs.readFileSync(berkasMd, 'utf8');
  const dir = path.dirname(berkasMd);
  const relatif = path.relative(AKAR, berkasMd).replace(/\\/g, '/');

  for (const t of ambilTautan(isi)) {
    if (/^(https?:|mailto:|tel:|#)/i.test(t)) continue;
    totalTautan += 1;

    const tanpaAnchor = t.split('#')[0].split('?')[0];
    if (!tanpaAnchor) continue; // hanya anchor di halaman yang sama

    let dekode = tanpaAnchor;
    try { dekode = decodeURIComponent(tanpaAnchor); } catch (e) { /* biarkan apa adanya */ }

    const tujuan = path.resolve(dir, dekode);
    if (!fs.existsSync(tujuan)) {
      masalah.push({ berkas: relatif, tautan: t });
    }
  }
}

console.log(`Berkas Markdown: ${berkas.length} | tautan relatif diperiksa: ${totalTautan}`);

if (masalah.length === 0) {
  console.log('Semua tautan relatif valid.');
  process.exit(0);
}

console.log(`\n${masalah.length} tautan bermasalah:`);
masalah.forEach((m) => console.log(`- ${m.berkas} -> ${m.tautan}`));
process.exit(1);
