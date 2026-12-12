/**
 * StaySync — controller halaman Integrasi iCal.
 *
 * Menghubungkan modul data (ical-store.js) dengan markup halaman.
 * Semua render memakai textContent/createElement (bukan innerHTML) agar
 * data dari feed eksternal tidak bisa menyuntikkan HTML.
 */
import { loadFeeds, updateFeed, removeFeed, addFeed, addManualFeed, saveFeeds,
  syncFeed, syncAll, loadLog, clearLog, summaryOf, buildExportIcs,
  setPersistHook,
  CHANNELS, ROOM_TYPES, channelLabel,
} from './ical-store.js';
import { getSession, icalRemote } from './db.js';
import { findConflicts, addDays, diffDays } from './ical.js';

const $ = (id) => document.getElementById(id);
const msg = $('ical-msg');
let busy = false;

const fmtTanggal = (iso) => {
  if (!iso) return 'belum pernah';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'belum pernah';
  return d.toLocaleString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
};

const fmtRentang = (b) => {
  const malam = diffDays(b.start, b.end) || 1;
  return `${b.start} \u2192 ${b.end} (${malam} malam)`;
};

function say(teks, jenis) {
  msg.textContent = teks || '';
  msg.className = jenis === 'error' ? 'err' : 'text-muted';
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function isiSelect(select, daftar, labelFn, nilaiFn) {
  select.textContent = '';
  daftar.forEach((item) => {
    const opt = document.createElement('option');
    opt.value = nilaiFn(item);
    opt.textContent = labelFn(item);
    select.appendChild(opt);
  });
}

/* ------------------------------ render ------------------------------ */

function renderRingkasan() {
  const s = summaryOf();
  $('st-feed').textContent = String(s.feedAktif);
  $('st-blok').textContent = String(s.jumlahBlok);
  $('st-malam').textContent = String(s.malamTerblokir);
  $('st-konflik').textContent = String(s.konflik);

  const catatan = $('st-catatan');
  if (s.totalFeed === 0) {
    catatan.textContent = 'Belum ada feed. Tambahkan feed .ics dari OTA Anda di bawah.';
  } else if (s.errorFeed > 0) {
    catatan.textContent = `${s.errorFeed} feed gagal disinkronkan. Periksa log di bagian bawah.`;
  } else if (s.konflik > 0) {
    catatan.textContent = `${s.konflik} tanggal diblokir oleh lebih dari satu kanal — periksa bagian Konflik.`;
  } else {
    catatan.textContent = `Sinkronisasi terakhir: ${fmtTanggal(s.terakhirSinkron)}.`;
  }
  catatan.hidden = false;
}

function renderKonflik() {
  const kotak = $('ical-conflicts');
  const daftar = $('ical-conflicts-list');
  const feeds = loadFeeds().filter((f) => f.enabled);
  const blocks = feeds.reduce((acc, f) => acc.concat((f.blocks || []).map((b) => Object.assign({}, b, { source: f.name }))), []);
  const konflik = findConflicts(blocks);

  daftar.textContent = '';
  if (konflik.length === 0) {
    kotak.hidden = true;
    return;
  }
  konflik.slice(0, 10).forEach((c) => {
    const li = el('li');
    li.appendChild(el('strong', null, c.date));
    li.appendChild(document.createTextNode(' \u2014 diblokir oleh '));
    li.appendChild(document.createTextNode(c.blocks.map((b) => b.source).join(', ')));
    daftar.appendChild(li);
  });
  if (konflik.length > 10) {
    daftar.appendChild(el('li', 'text-muted', `dan ${konflik.length - 10} tanggal lain.`));
  }
  kotak.hidden = false;
}


function renderFeeds() {
  const feeds = loadFeeds();
  const wadah = $('ical-feeds');
  wadah.textContent = '';

  if (feeds.length === 0) {
    $('ical-feeds-empty').hidden = false;
    $('ical-feeds-wrap').hidden = true;
    return;
  }
  $('ical-feeds-empty').hidden = true;
  $('ical-feeds-wrap').hidden = false;

  feeds.forEach((feed) => {
    const kartu = el('article', 'card ical-feed');
    const head = el('div', 'ical-feed__head');

    const kiri = el('div');
    kiri.appendChild(el('h2', null, feed.name));

    const meta = el('div', 'ical-feed__meta');
    const kanalTipe = `${channelLabel(feed.channel)} \u00b7 ${feed.roomType}`;
    meta.appendChild(el('span', null, feed.manual ? `${kanalTipe} \u00b7 impor manual` : kanalTipe));
    if (feed.url) meta.appendChild(el('span', 'ical-feed__url', feed.url));

    const statusKelas = feed.lastStatus === 'ok' ? 'ok' : (feed.lastStatus === 'error' ? 'error' : 'never');
    const statusTeks = feed.lastStatus === 'ok'
      ? `OK \u00b7 ${feed.eventCount} event`
      : (feed.lastStatus === 'error' ? 'Gagal' : 'Belum disinkronkan');
    meta.appendChild(el('span', `ical-status ical-status--${statusKelas}`, statusTeks));
    meta.appendChild(el('span', null, `Sinkron terakhir: ${fmtTanggal(feed.lastSync)}`));
    if (feed.lastError) meta.appendChild(el('span', 'err', feed.lastError));

    kiri.appendChild(meta);
    head.appendChild(kiri);
    head.appendChild(el('span', `badge badge--${feed.enabled ? 'success' : 'neutral'}`, feed.enabled ? 'Aktif' : 'Nonaktif'));
    kartu.appendChild(head);

    const aksi = el('div', 'ical-feed__actions');

    if (!feed.manual) {
      const tombolSync = el('button', 'btn btn--sm btn--primary', 'Sinkronkan');
      tombolSync.type = 'button';
      tombolSync.dataset.action = 'sync';
      tombolSync.dataset.id = feed.id;
      aksi.appendChild(tombolSync);
    }

    const tombolToggle = el('button', 'btn btn--sm', feed.enabled ? 'Nonaktifkan' : 'Aktifkan');
    tombolToggle.type = 'button';
    tombolToggle.dataset.action = 'toggle';
    tombolToggle.dataset.id = feed.id;
    aksi.appendChild(tombolToggle);

    const tombolHapus = el('button', 'btn btn--sm btn--danger', 'Hapus');
    tombolHapus.type = 'button';
    tombolHapus.dataset.action = 'delete';
    tombolHapus.dataset.id = feed.id;
    aksi.appendChild(tombolHapus);

    kartu.appendChild(aksi);

    const blocks = feed.blocks || [];
    if (blocks.length > 0) {
      const detail = el('details');
      detail.appendChild(el('summary', 'text-muted', `Lihat ${blocks.length} blokir terbaca`));
      const daftar = el('div', 'ical-blocks');
      blocks.slice(0, 40).forEach((b) => {
        const baris = el('div', 'ical-block');
        baris.appendChild(el('strong', null, b.summary || 'Diblokir'));
        baris.appendChild(el('span', null, fmtRentang(b)));
        daftar.appendChild(baris);
      });
      if (blocks.length > 40) {
        daftar.appendChild(el('p', 'text-muted', `dan ${blocks.length - 40} blokir lain.`));
      }
      detail.appendChild(daftar);
      kartu.appendChild(detail);
    }

    wadah.appendChild(kartu);
  });
}

function renderLog() {
  const log = loadLog();
  const tbody = $('ical-log-rows');
  tbody.textContent = '';
  $('ical-log-empty').hidden = log.length > 0;
  $('ical-log-wrap').hidden = log.length === 0;

  log.slice(0, 20).forEach((entry) => {
    const tr = el('tr');
    tr.appendChild(el('td', 'time', fmtTanggal(entry.at)));
    tr.appendChild(el('td', null, entry.name || '-'));
    const st = el('td');
    st.appendChild(el('span', `ical-status ical-status--${entry.status === 'ok' ? 'ok' : 'error'}`,
      entry.status === 'ok' ? 'Berhasil' : 'Gagal'));
    tr.appendChild(st);
    tr.appendChild(el('td', null, entry.message || ''));
    tr.appendChild(el('td', null, entry.via || '-'));
    tbody.appendChild(tr);
  });
}

function renderSemua() {
  renderRingkasan();
  renderFeeds();
  renderKonflik();
  renderLog();
}

/* ------------------------------ aksi ------------------------------ */

function setBusy(nilai, teks) {
  busy = nilai;
  $('btn-sync-all').disabled = nilai;
  if (teks) say(teks);
}

async function jalankanSync(feed) {
  setBusy(true, `Mengambil feed ${feed.name}\u2026`);
  const hasil = await syncFeed(feed);
  setBusy(false);
  if (hasil.ok) {
    say(`Feed ${feed.name}: ${hasil.blocks.length} event dibaca (${hasil.via}).`);
  } else {
    say(`Feed ${feed.name} gagal: ${hasil.error}`, 'error');
  }
  renderSemua();
}

$('btn-sync-all').addEventListener('click', async () => {
  if (busy) return;
  const feeds = loadFeeds().filter((f) => f.enabled && !f.manual);
  if (feeds.length === 0) {
    say('Tidak ada feed ber-URL yang aktif untuk disinkronkan.', 'error');
    return;
  }
  setBusy(true, `Menyinkronkan ${feeds.length} feed\u2026`);
  const hasil = await syncAll();
  setBusy(false);
  say(`Selesai: ${hasil.sukses} dari ${hasil.total} feed berhasil.`, hasil.sukses === hasil.total ? '' : 'error');
  renderSemua();
});

/* Form tambah feed */
isiSelect($('f-channel'), CHANNELS, (c) => c.label, (c) => c.id);
isiSelect($('f-room'), ROOM_TYPES, (t) => t, (t) => t);

$('form-add-feed').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const hasil = addFeed({
    name: $('f-name').value,
    channel: $('f-channel').value,
    roomType: $('f-room').value,
    url: $('f-url').value,
  });
  if (!hasil.ok) {
    say(hasil.error, 'error');
    $('f-url').focus();
    return;
  }
  $('form-add-feed').reset();
  isiSelect($('f-channel'), CHANNELS, (c) => c.label, (c) => c.id);
  isiSelect($('f-room'), ROOM_TYPES, (t) => t, (t) => t);
  say(`Feed ${hasil.feed.name} ditambahkan. Klik \u201cSinkronkan\u201d untuk menarik kalendernya.`);
  renderSemua();
});

/* Aksi pada kartu feed */
$('ical-feeds').addEventListener('click', (ev) => {
  const tombol = ev.target.closest('button[data-action]');
  if (!tombol || busy) return;
  const id = tombol.dataset.id;
  const aksi = tombol.dataset.action;
  const feed = loadFeeds().filter((f) => f.id === id)[0];
  if (!feed) return;

  if (aksi === 'sync') { jalankanSync(feed); return; }

  if (aksi === 'toggle') {
    updateFeed(id, { enabled: !feed.enabled });
    say(`Feed ${feed.name} ${feed.enabled ? 'dinonaktifkan' : 'diaktifkan'}.`);
    renderSemua();
    return;
  }

  if (aksi === 'delete') {
    $('del-text').textContent = `Hapus feed ${feed.name}? Blokir dari feed ini akan dilepas dari kalender.`;
    $('del-dialog').dataset.id = id;
    const dlg = $('del-dialog');
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  }
});

$('del-cancel').addEventListener('click', () => {
  const dlg = $('del-dialog');
  if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
});

$('del-ok').addEventListener('click', () => {
  const id = $('del-dialog').dataset.id;
  const feed = loadFeeds().filter((f) => f.id === id)[0];
  removeFeed(id);
  const dlg = $('del-dialog');
  if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
  say(feed ? `Feed ${feed.name} dihapus.` : 'Feed dihapus.');
  renderSemua();
});

/* Impor manual */
$('form-paste').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const hasil = addManualFeed({
    text: $('p-text').value,
    channel: $('p-channel').value,
    roomType: $('p-room').value,
    name: $('p-name').value,
  });
  if (!hasil.ok) { say(hasil.error, 'error'); return; }
  $('form-paste').reset();
  isiSelect($('p-channel'), CHANNELS, (c) => c.label, (c) => c.id);
  isiSelect($('p-room'), ROOM_TYPES, (t) => t, (t) => t);
  say(`${hasil.blocks.length} event diimpor manual untuk ${hasil.feed.roomType}.`);
  renderSemua();
});

/* Ekspor feed */
$('btn-export').addEventListener('click', () => {
  const ics = buildExportIcs(loadFeeds(), { calendarName: 'StaySync - Ketersediaan' });
  $('export-out').value = ics;
  $('export-card').hidden = false;
  say('Feed ekspor dibuat. Salin isinya atau unduh berkasnya.');
});

$('btn-copy-export').addEventListener('click', async () => {
  const teks = $('export-out').value;
  try {
    await navigator.clipboard.writeText(teks);
    say('Isi feed disalin ke papan klip.');
  } catch (e) {
    $('export-out').select();
    say('Penyalinan otomatis ditolak browser. Tekan Ctrl+C pada teks yang sudah terpilih.', 'error');
  }
});

$('btn-download-export').addEventListener('click', () => {
  const teks = $('export-out').value || buildExportIcs(loadFeeds());
  const blob = new Blob([teks], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `staysync-ketersediaan-${new Date().toISOString().slice(0, 10)}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  say('Berkas .ics diunduh. Unggah atau tempel ke kolom kalender eksternal OTA.');
});

$('btn-clear-log').addEventListener('click', () => {
  clearLog();
  say('Log sinkronisasi dikosongkan.');
  renderSemua();
});

/* Contoh feed untuk mencoba tanpa akun OTA */
$('btn-example').addEventListener('click', () => {
  $('p-name').value = 'Airbnb (contoh)';
  $('p-channel').value = 'airbnb';
  $('p-room').value = 'Deluxe';
  const mulai = new Date();
  const awal = new Date(mulai.getTime() + 7 * 86400000).toISOString().slice(0, 10);
  const akhir = addDays(awal, 3);
  $('p-text').value = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Contoh OTA//ID',
    'BEGIN:VEVENT',
    `UID:contoh-${awal}@staysync`,
    `DTSTART;VALUE=DATE:${awal.replace(/-/g, '')}`,
    `DTEND;VALUE=DATE:${akhir.replace(/-/g, '')}`,
    'SUMMARY:Reserved - Tamu Contoh',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  say(`Contoh feed disiapkan (${awal} sampai ${akhir}). Klik \u201cImpor\u201d untuk mencoba.`);
});

renderSemua();

/* ------------------------------ mode database ------------------------------ */
/* Bila pengguna login Supabase: feed ditarik dari database saat lokal masih
   kosong, lalu setiap perubahan feed diteruskan ke Supabase (hook persist).
   Log sinkronisasi tetap lokal (riwayat sesi perangkat). */
(async function initIcalRemote() {
  try {
    const sesi = await getSession();
    if (!sesi) return;
    const lokal = loadFeeds();
    const remote = await icalRemote.pull();
    if (lokal.length === 0 && remote.length > 0) {
      saveFeeds(remote);
      say(`${remote.length} feed dimuat dari Supabase.`);
    }
    setPersistHook(() => {
      icalRemote.pushAll(loadFeeds()).catch(() => {
        say('Perubahan feed belum tersimpan ke Supabase (jaringan).', 'error');
      });
    });
    renderSemua();
  } catch (e) {
    /* gagal jaringan: tetap mode lokal, pesan status biar jujur */
    say('Supabase tidak dapat dihubungi: ' + (e && e.message ? e.message : 'jaringan') + ' — memakai data lokal.', 'error');
  }
})();

