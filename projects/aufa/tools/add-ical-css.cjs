// Sisipkan tautan css/ical.css sebelum responsive.css pada halaman tertentu.
const fs = require('fs');
const path = require('path');

const target = ['index.html', 'pages/channels.html', 'pages/calendar.html'];

target.forEach((rel) => {
  const file = path.join(process.cwd(), rel);
  const pre = rel === 'index.html' ? 'css/' : '../css/';
  let html = fs.readFileSync(file, 'utf8');
  if (html.includes('ical.css')) {
    console.log(`sudah ada: ${rel}`);
    return;
  }
  const anchor = `<link rel="stylesheet" href="${pre}responsive.css">`;
  if (!html.includes(anchor)) {
    console.log(`GAGAL: anchor tidak ditemukan di ${rel}`);
    return;
  }
  html = html.replace(anchor, `<link rel="stylesheet" href="${pre}ical.css">\r\n${anchor}`);
  fs.writeFileSync(file, html, 'utf8');
  console.log(`css ditambahkan: ${rel}`);
});
