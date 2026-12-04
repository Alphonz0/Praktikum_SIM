/**
 * Uji lapisan data integrasi iCal.
 * Jalankan: node --test tests/
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  validateFeedUrl, createFeed, makeId, channelLabel,
  addFeed, updateFeed, removeFeed, loadFeeds, saveFeeds,
  syncFeed, syncAll, fetchIcsText,
  allBlocks, blocksByRoomType, summaryOf, buildExportIcs, nextFreeDate,
  pushLog, loadLog, clearLog, CHANNELS, ROOM_TYPES,
} from '../js/ical-store.js';
import { icsToBlocks } from '../js/ical.js';

const FEED_ICS = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'BEGIN:VEVENT',
  'UID:a-1@airbnb.com',
  'DTSTART;VALUE=DATE:20261204',
  'DTEND;VALUE=DATE:20261206',
  'SUMMARY:Reserved - Budi',
  'END:VEVENT',
  'END:VCALENDAR',
].join('\r\n');

/** Kembalikan kondisi penyimpanan ke kosong sebelum setiap uji. */
function reset() {
  saveFeeds([]);
  clearLog();
}

test('validateFeedUrl menerima tautan .ics yang sah', () => {
  const r = validateFeedUrl('https://www.airbnb.com/calendar/ical/12345.ics?s=abc');
  assert.equal(r.ok, true);
  assert.ok(r.url.startsWith('https://www.airbnb.com/'));
});

test('validateFeedUrl menolak masukan kosong dan skema berbahaya', () => {
  assert.equal(validateFeedUrl('').ok, false);
  assert.equal(validateFeedUrl('bukan url').ok, false);
  assert.equal(validateFeedUrl('javascript:alert(1)').ok, false);
  assert.equal(validateFeedUrl('file:///etc/passwd').ok, false);
});

test('createFeed mengisi nilai awal yang wajar', () => {
  const r = createFeed({ url: 'https://contoh.id/kalender.ics', channel: 'airbnb', roomType: 'Deluxe' });
  assert.equal(r.ok, true);
  assert.equal(r.feed.channel, 'airbnb');
  assert.equal(r.feed.roomType, 'Deluxe');
  assert.equal(r.feed.enabled, true);
  assert.equal(r.feed.lastStatus, 'never');
  assert.deepEqual(r.feed.blocks, []);
});

test('createFeed memakai label kanal bila nama kosong', () => {
  const r = createFeed({ url: 'https://contoh.id/k.ics', channel: 'booking' });
  assert.equal(r.feed.name, 'Booking.com');
});

test('createFeed memaksa tipe kamar dan kanal tak dikenal ke nilai aman', () => {
  const r = createFeed({ url: 'https://contoh.id/k.ics', channel: '<script>', roomType: 'Presidential' });
  assert.equal(r.feed.channel, 'other');
  assert.equal(r.feed.roomType, ROOM_TYPES[0]);
});

test('makeId menghasilkan id unik', () => {
  const set = new Set([makeId(), makeId(), makeId()]);
  assert.equal(set.size, 3);
});

test('channelLabel mengembalikan label atau Lainnya', () => {
  assert.equal(channelLabel('agoda'), 'Agoda');
  assert.equal(channelLabel('tidak-ada'), 'Lainnya');
  assert.equal(CHANNELS.length >= 5, true);
});

test('tambah, ubah, dan hapus feed', () => {
  reset();
  const tambah = addFeed({ url: 'https://contoh.id/a.ics', channel: 'airbnb', roomType: 'Standard' });
  assert.equal(tambah.ok, true);
  assert.equal(loadFeeds().length, 1);

  const id = tambah.feed.id;
  updateFeed(id, { name: 'Airbnb - Standard' });
  assert.equal(loadFeeds()[0].name, 'Airbnb - Standard');

  removeFeed(id);
  assert.equal(loadFeeds().length, 0);
});

test('updateFeed memberi galat untuk id tak dikenal', () => {
  reset();
  assert.equal(updateFeed('tidak-ada', { name: 'x' }).ok, false);
});

test('syncFeed menyimpan blok saat pengambilan berhasil', async () => {
  reset();
  const { feed } = addFeed({ url: 'https://contoh.id/a.ics', channel: 'airbnb', roomType: 'Deluxe' });
  const fetchPalsu = async () => ({ ok: true, status: 200, text: async () => FEED_ICS });

  const hasil = await syncFeed(feed, { fetchImpl: fetchPalsu });
  assert.equal(hasil.ok, true);
  assert.equal(hasil.blocks.length, 1);
  assert.equal(hasil.blocks[0].start, '2026-12-04');
  assert.equal(hasil.blocks[0].source, feed.name);

  const tersimpan = loadFeeds()[0];
  assert.equal(tersimpan.lastStatus, 'ok');
  assert.equal(tersimpan.eventCount, 1);
  assert.ok(tersimpan.lastSync);
});

test('syncFeed mencatat galat bila balasan bukan iCal', async () => {
  reset();
  const { feed } = addFeed({ url: 'https://contoh.id/a.ics' });
  const fetchPalsu = async () => ({ ok: true, status: 200, text: async () => '<html>halaman masuk</html>' });

  const hasil = await syncFeed(feed, { fetchImpl: fetchPalsu });
  assert.equal(hasil.ok, false);
  assert.match(hasil.error, /bukan berkas iCal/i);
  assert.equal(loadFeeds()[0].lastStatus, 'error');
  assert.equal(loadLog()[0].status, 'error');
});

test('syncFeed memberi pesan CORS saat jaringan melempar galat', async () => {
  reset();
  const { feed } = addFeed({ url: 'https://contoh.id/a.ics' });
  const fetchPalsu = async () => { throw new Error('Failed to fetch'); };

  const hasil = await syncFeed(feed, { fetchImpl: fetchPalsu });
  assert.equal(hasil.ok, false);
  assert.match(hasil.error, /CORS/);
});

test('fetchIcsText mencoba proxy lebih dulu sebelum koneksi langsung', async () => {
  const dipanggil = [];
  const fetchPalsu = async (url) => {
    dipanggil.push(url);
    return { ok: true, status: 200, text: async () => FEED_ICS };
  };
  const hasil = await fetchIcsText('https://ota.id/k.ics', {
    fetchImpl: fetchPalsu,
    proxy: 'https://proxy.contoh/?u=',
  });
  assert.equal(hasil.ok, true);
  assert.equal(hasil.via, 'proxy');
  assert.equal(dipanggil.length, 1);
  assert.ok(dipanggil[0].startsWith('https://proxy.contoh/?u='));
});

test('fetchIcsText jatuh ke koneksi langsung bila proxy gagal', async () => {
  let n = 0;
  const fetchPalsu = async () => {
    n += 1;
    if (n === 1) throw new Error('proxy mati');
    return { ok: true, status: 200, text: async () => FEED_ICS };
  };
  const hasil = await fetchIcsText('https://ota.id/k.ics', {
    fetchImpl: fetchPalsu,
    proxy: 'https://proxy.contoh/?u=',
  });
  assert.equal(hasil.ok, true);
  assert.equal(hasil.via, 'langsung');
});

test('allBlocks menggabungkan blok dan menambahkan tipe kamar', async () => {
  reset();
  const a = addFeed({ url: 'https://contoh.id/a.ics', channel: 'airbnb', roomType: 'Standard' });
  const b = addFeed({ url: 'https://contoh.id/b.ics', channel: 'booking', roomType: 'Deluxe' });
  const fetchPalsu = async () => ({ ok: true, status: 200, text: async () => FEED_ICS });
  await syncFeed(a.feed, { fetchImpl: fetchPalsu });
  await syncFeed(b.feed, { fetchImpl: fetchPalsu });

  const blok = allBlocks();
  assert.equal(blok.length, 2);
  const perTipe = blocksByRoomType();
  assert.equal(perTipe.Standard.length, 1);
  assert.equal(perTipe.Deluxe.length, 1);
});

test('summaryOf melaporkan konflik dan jumlah malam terblokir', async () => {
  reset();
  const a = addFeed({ url: 'https://contoh.id/a.ics', roomType: 'Standard' });
  const b = addFeed({ url: 'https://contoh.id/b.ics', roomType: 'Standard' });
  const fetchPalsu = async () => ({ ok: true, status: 200, text: async () => FEED_ICS });
  await syncFeed(a.feed, { fetchImpl: fetchPalsu });
  await syncFeed(b.feed, { fetchImpl: fetchPalsu });

  const s = summaryOf();
  assert.equal(s.totalFeed, 2);
  assert.equal(s.feedAktif, 2);
  assert.equal(s.jumlahBlok, 2);
  assert.equal(s.konflik, 2, 'dua feed memblokir 4 dan 5 Des sehingga terdeteksi konflik');
  assert.equal(s.malamTerblokir, 2);
});

test('feed nonaktif tidak dihitung pada allBlocks dan summaryOf', async () => {
  reset();
  const a = addFeed({ url: 'https://contoh.id/a.ics', roomType: 'Standard' });
  const fetchPalsu = async () => ({ ok: true, status: 200, text: async () => FEED_ICS });
  await syncFeed(a.feed, { fetchImpl: fetchPalsu });
  updateFeed(a.feed.id, { enabled: false });

  assert.equal(allBlocks().length, 0);
  assert.equal(summaryOf().feedAktif, 0);
});

test('buildExportIcs menghasilkan ICS yang bisa dibaca kembali', () => {
  reset();
  const { feed } = addFeed({ url: 'https://contoh.id/a.ics', roomType: 'Deluxe' });
  updateFeed(feed.id, {
    blocks: [{ uid: 'x@airbnb', start: '2026-12-04', end: '2026-12-06', nights: 2 }],
  });
  const ics = buildExportIcs();
  assert.match(ics, /BEGIN:VCALENDAR/);
  const kembali = icsToBlocks(ics);
  assert.equal(kembali.length, 1);
  assert.equal(kembali[0].nights, 2);
});

test('nextFreeDate melewati tanggal yang terblokir', () => {
  reset();
  const { feed } = addFeed({ url: 'https://contoh.id/a.ics', roomType: 'Family Suite' });
  updateFeed(feed.id, {
    blocks: [{ uid: 'y@airbnb', start: '2027-01-01', end: '2027-01-04', nights: 3 }],
  });
  const bebas = nextFreeDate('Family Suite', loadFeeds(), '2027-01-01');
  assert.equal(bebas, '2027-01-04');
});

test('log dibatasi 50 entri terbaru dan bisa dikosongkan', () => {
  clearLog();
  for (let i = 0; i < 60; i += 1) pushLog({ name: `feed-${i}`, status: 'ok', message: 'x', via: '' });
  const log = loadLog();
  assert.equal(log.length, 50);
  assert.equal(log[0].name, 'feed-59');
  clearLog();
  assert.equal(loadLog().length, 0);
});

