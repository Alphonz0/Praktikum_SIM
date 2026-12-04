/**
 * StaySync — widget iCal untuk halaman lain.
 *
 * Dipakai halaman Saluran OTA dan Kalender supaya data feed iCal ikut
 * tampil di sana. Modul ini hanya membaca (read-only); pengelolaan feed
 * dilakukan di pages/ical-sync.html.
 */
import { loadFeeds, summaryOf, blocksByRoomType, channelLabel, ROOM_TYPES } from './ical-store.js';
import { addDays, blockedDateSet, diffDays } from './ical.js';

const fmtTanggal = (iso) => {
  if (!iso) return 'belum pernah';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'belum pernah';
  return d.toLocaleString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

/** Ringkasan iCal untuk halaman Saluran OTA. */
export function mountChannelSummary(targetId) {
  const wadah = document.getElementById(targetId);
  if (!wadah) return;
  const feeds = loadFeeds();
  const s = summaryOf(feeds);
  wadah.textContent = '';

  if (feeds.length === 0) {
    const kosong = el('div', 'empty');
    kosong.appendChild(el('p', null, 'Belum ada feed iCal terhubung.'));
    const link = el('a', 'btn btn--primary', 'Hubungkan lewat Integrasi iCal');
    link.href = 'ical-sync.html';
    kosong.appendChild(link);
    wadah.appendChild(kosong);
    return;
  }

  const info = el('p', 'text-muted');
  info.textContent = `${s.feedAktif} dari ${s.totalFeed} feed aktif \u00b7 ${s.jumlahBlok} blokir \u00b7 sinkron terakhir ${fmtTanggal(s.terakhirSinkron)}`;
  wadah.appendChild(info);

  const daftar = el('ul', 'list');
  feeds.forEach((feed) => {
    const li = el('li');
    const kiri = el('div');
    kiri.appendChild(el('strong', null, feed.name));
    kiri.appendChild(el('span', 'text-muted', ` ${channelLabel(feed.channel)} \u00b7 ${feed.roomType}`));
    li.appendChild(kiri);

    const kanan = el('div');
    kanan.style.display = 'flex';
    kanan.style.gap = '8px';
    kanan.style.alignItems = 'center';
    const kelas = feed.lastStatus === 'ok' ? 'ok' : (feed.lastStatus === 'error' ? 'error' : 'never');
    const teks = feed.lastStatus === 'ok' ? 'Tersinkron' : (feed.lastStatus === 'error' ? 'Gagal' : 'Belum sinkron');
    kanan.appendChild(el('span', `ical-status ical-status--${kelas}`, teks));
    kanan.appendChild(el('span', `badge badge--${feed.enabled ? 'success' : 'neutral'}`, feed.enabled ? 'Aktif' : 'Nonaktif'));
    li.appendChild(kanan);
    daftar.appendChild(li);
  });
  wadah.appendChild(daftar);
}

/** Kalender 14 hari dari data iCal untuk halaman Kalender. */
export function mountIcalCalendar(targetId, hari = 14) {
  const wadah = document.getElementById(targetId);
  if (!wadah) return;
  const perTipe = blocksByRoomType();
  const mulai = new Date().toISOString().slice(0, 10);
  const kolom = [];
  for (let i = 0; i < hari; i += 1) kolom.push(addDays(mulai, i));

  wadah.textContent = '';
  const grid = el('div', 'cal');
  grid.setAttribute('role', 'table');
  grid.setAttribute('aria-label', `Blokir iCal ${hari} hari ke depan`);

  const kepala = el('div', 'cal__h', 'Tipe');
  kepala.setAttribute('role', 'columnheader');
  grid.appendChild(kepala);

  kolom.forEach((tgl) => {
    const h = el('div', 'cal__h', `${tgl.slice(8, 10)}/${tgl.slice(5, 7)}`);
    h.setAttribute('role', 'columnheader');
    grid.appendChild(h);
  });

  ROOM_TYPES.forEach((tipe) => {
    const label = el('div', 'cal__room', tipe);
    label.setAttribute('role', 'rowheader');
    grid.appendChild(label);

    const blok = perTipe[tipe] || [];
    const set = blockedDateSet(blok);
    kolom.forEach((tgl) => {
      const sel = el('div', set.has(tgl) ? 'cal__c cal__c--full' : 'cal__c cal__c--free',
        set.has(tgl) ? 'Terisi' : 'Kosong');
      sel.setAttribute('role', 'cell');
      if (set.has(tgl)) {
        const sumber = blok.filter((b) => tgl >= b.start && tgl < b.end).map((b) => b.source);
        sel.title = `${tgl} diblokir oleh ${sumber.join(', ')}`;
      }
      grid.appendChild(sel);
    });
  });

  const wrap = el('div', 'table-wrap');
  wrap.style.border = '0';
  wrap.appendChild(grid);
  wadah.appendChild(wrap);

  const total = ROOM_TYPES.reduce((n, t) => n + (perTipe[t] || []).length, 0);
  const catatan = el('p', 'text-muted');
  catatan.textContent = total === 0
    ? 'Belum ada data iCal. Hubungkan feed di halaman Integrasi iCal agar kalender ini terisi otomatis.'
    : `${total} blokir iCal digabung ke kalender. Tanggal berwarna merah berarti terisi menurut feed OTA.`;
  wadah.appendChild(catatan);
}

/** Tampilkan ringkasan singkat di dashboard. */
export function mountDashboardIcal(targetId) {
  const wadah = document.getElementById(targetId);
  if (!wadah) return;
  const s = summaryOf();
  wadah.textContent = '';
  if (s.totalFeed === 0) {
    wadah.appendChild(el('p', 'text-muted', 'Belum ada feed iCal terhubung.'));
  } else {
    wadah.appendChild(el('p', 'text-muted',
      `${s.feedAktif} feed aktif \u00b7 ${s.malamTerblokir} malam terblokir \u00b7 ${s.konflik} tanggal berkonflik`));
  }
  const link = el('a', 'btn btn--sm', s.totalFeed === 0 ? 'Hubungkan iCal' : 'Kelola iCal');
  link.href = 'pages/ical-sync.html';
  wadah.appendChild(link);
}
