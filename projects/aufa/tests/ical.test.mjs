/**
 * Uji modul iCal StaySync.
 * Jalankan: node --test tests/
 * Tidak butuh dependensi apa pun (memakai test runner bawaan Node).
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  unfold, parseLine, unescapeText, escapeText, parseDateValue, parseIcs,
  toBlock, icsToBlocks, findConflicts, blockedDateSet,
  addDays, diffDays, eachDate, toIcsDate, toIcsStamp,
  generateIcs, foldLine,
} from '../js/ical.js';

const FEED_CONTOH = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'PRODID:-//Airbnb Inc//Homes//EN',
  'CALSCALE:GREGORIAN',
  'X-WR-CALNAME:Villa Asri Ungaran',
  'BEGIN:VEVENT',
  'DTSTAMP:20261201T030000Z',
  'DTSTART;VALUE=DATE:20261204',
  'DTEND;VALUE=DATE:20261206',
  'SUMMARY:Reserved - Budi Santoso',
  'UID:abc-123@airbnb.com',
  'STATUS:CONFIRMED',
  'BEGIN:VALARM',
  'TRIGGER:-PT15H',
  'DESCRIPTION:Jangan dianggap sebagai event',
  'END:VALARM',
  'END:VEVENT',
  'BEGIN:VEVENT',
  'DTSTART;VALUE=DATE:20261210',
  'SUMMARY:Reserved - Siti',
  'UID:def-456@airbnb.com',
  'END:VEVENT',
  'END:VCALENDAR',
].join('\r\n');

test('unfold membatalkan line folding CRLF + spasi', () => {
  const folded = 'SUMMARY:Reservasi yang sangat panjang sekali\r\n  dan bersambung';
  assert.deepEqual(unfold(folded), ['SUMMARY:Reservasi yang sangat panjang sekali dan bersambung']);
});

test('unfold menerima LF saja', () => {
  assert.deepEqual(unfold('A:1\nB:2\n'), ['A:1', 'B:2']);
});

test('parseLine memisahkan parameter dan nilai', () => {
  const r = parseLine('DTSTART;VALUE=DATE;TZID=Asia/Jakarta:20261204');
  assert.equal(r.name, 'DTSTART');
  assert.equal(r.params.VALUE, 'DATE');
  assert.equal(r.params.TZID, 'Asia/Jakarta');
  assert.equal(r.value, '20261204');
});

test('parseLine tidak terpecah pada titik dua di dalam tanda kutip', () => {
  const r = parseLine('ATTENDEE;CN="Budi: Santoso":mailto:budi@contoh.id');
  assert.equal(r.name, 'ATTENDEE');
  assert.equal(r.params.CN, 'Budi: Santoso');
  assert.equal(r.value, 'mailto:budi@contoh.id');
});

test('escapeText dan unescapeText bolak-balik', () => {
  const asli = 'Tamu, dari; Jakarta\nbaris dua \\ miring';
  assert.equal(unescapeText(escapeText(asli)), asli);
});

test('parseDateValue mengenali tanggal saja', () => {
  const r = parseDateValue('20261204', { VALUE: 'DATE' });
  assert.equal(r.date, '2026-12-04');
  assert.equal(r.time, null);
});

test('parseDateValue mengenali UTC dan jam lokal', () => {
  assert.equal(parseDateValue('20261204T070000Z').utc, true);
  assert.equal(parseDateValue('20261204T140000').time, '14:00:00');
});

test('parseIcs membaca event dan mengabaikan VALARM', () => {
  const { calendar, events } = parseIcs(FEED_CONTOH);
  assert.equal(calendar.name, 'Villa Asri Ungaran');
  assert.equal(events.length, 2);
  assert.equal(events[0].uid, 'abc-123@airbnb.com');
  assert.equal(events[0].start.date, '2026-12-04');
  assert.equal(events[0].end.date, '2026-12-06');
  assert.ok(
    !(events[0].description || '').includes('Jangan dianggap'),
    'isi VALARM tidak boleh terbaca sebagai event',
  );
});


test('toBlock menghitung malam secara eksklusif (DTEND eksklusif)', () => {
  const b = toBlock({ uid: 'x', start: { date: '2026-12-04' }, end: { date: '2026-12-06' } });
  assert.equal(b.nights, 2);
  assert.deepEqual(b.dates, ['2026-12-04', '2026-12-05']);
});

test('toBlock memakai 1 malam bila DTEND tidak ada', () => {
  const b = toBlock({ start: { date: '2026-12-10' } });
  assert.equal(b.end, '2026-12-11');
  assert.equal(b.nights, 1);
});

test('toBlock menolak event tanpa DTSTART', () => {
  assert.equal(toBlock({ uid: 'a' }), null);
});

test('icsToBlocks mengubah seluruh feed', () => {
  const blocks = icsToBlocks(FEED_CONTOH);
  assert.equal(blocks.length, 2);
  assert.equal(blocks[1].start, '2026-12-10');
});

test('findConflicts mendeteksi dua sumber pada tanggal sama', () => {
  const blocks = [
    { source: 'Airbnb', start: '2026-12-04', end: '2026-12-06' },
    { source: 'Booking.com', start: '2026-12-05', end: '2026-12-07' },
  ];
  const c = findConflicts(blocks);
  assert.equal(c.length, 1);
  assert.equal(c[0].date, '2026-12-05');
  assert.equal(c[0].blocks.length, 2);
});

test('findConflicts bersih bila rentang hanya bersambung', () => {
  const blocks = [
    { start: '2026-12-04', end: '2026-12-05' },
    { start: '2026-12-05', end: '2026-12-06' },
  ];
  assert.equal(findConflicts(blocks).length, 0, 'checkout dan checkin di hari sama bukan konflik');
});

test('blockedDateSet mengumpulkan semua tanggal', () => {
  const set = blockedDateSet([{ start: '2026-12-04', end: '2026-12-06' }]);
  assert.equal(set.size, 2);
  assert.ok(set.has('2026-12-05'));
  assert.ok(!set.has('2026-12-06'));
});

test('addDays, diffDays, eachDate konsisten antar bulan dan tahun', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2027-03-01', -1), '2027-02-28');
  assert.equal(diffDays('2026-12-31', '2027-01-02'), 2);
  assert.deepEqual(
    eachDate('2026-12-30', '2027-01-02'),
    ['2026-12-30', '2026-12-31', '2027-01-01'],
  );
});

test('generateIcs menghasilkan ICS valid dan bisa dibaca ulang', () => {
  const ics = generateIcs([
    { uid: 'stay-1@staysync', start: '2026-12-04', end: '2026-12-06', summary: 'Budi, Deluxe' },
  ]);
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n'));
  assert.ok(ics.trimEnd().endsWith('END:VCALENDAR'));
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20261204'));
  assert.ok(ics.includes('DTEND;VALUE=DATE:20261206'));

  const kembali = icsToBlocks(ics);
  assert.equal(kembali.length, 1);
  assert.equal(kembali[0].start, '2026-12-04');
  assert.equal(kembali[0].nights, 2);
});

test('generateIcs menangani judul dengan koma dan baris baru', () => {
  const ics = generateIcs([{ start: '2026-12-04', end: '2026-12-05', summary: 'Tamu, VIP\ncatatan' }]);
  const blok = icsToBlocks(ics)[0];
  assert.equal(blok.summary, 'Tamu, VIP\ncatatan');
});

test('generateIcs menormalkan DTEND yang kosong atau terbalik', () => {
  const ics = generateIcs([{ start: '2026-12-04', end: '2026-12-04' }]);
  assert.ok(ics.includes('DTEND;VALUE=DATE:20261205'));
});

test('foldLine mematuhi batas 75 oktet', () => {
  const panjang = 'DESCRIPTION:' + 'x'.repeat(300);
  const hasil = foldLine(panjang);
  const enc = new TextEncoder();
  hasil.split('\r\n').forEach((l) => {
    assert.ok(enc.encode(l).length <= 75, `baris terlalu panjang: ${l.length}`);
  });
});

test('foldLine aman untuk karakter non-ASCII (UTF-8)', () => {
  const teks = 'SUMMARY:' + 'Tamu Menginap di Villa Asri Ungaran - kamar deluxe '.repeat(4);
  const hasil = foldLine(teks);
  const enc = new TextEncoder();
  hasil.split('\r\n').forEach((l) => assert.ok(enc.encode(l).length <= 75));
  assert.equal(unfold(hasil)[0], teks);
});

test('parseIcs tidak melempar galat untuk masukan aneh', () => {
  assert.deepEqual(parseIcs('').events, []);
  assert.deepEqual(parseIcs('bukan ics sama sekali').events, []);
  assert.deepEqual(parseIcs(null).events, []);
});

test('feed gaya Google Calendar dengan VTIMEZONE dan TZID tetap terbaca', () => {
  const gcal = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VTIMEZONE',
    'TZID:Asia/Jakarta',
    'BEGIN:STANDARD',
    'TZOFFSETFROM:+0700',
    'TZOFFSETTO:+0700',
    'END:STANDARD',
    'END:VTIMEZONE',
    'BEGIN:VEVENT',
    'UID:g-1@google.com',
    'DTSTART;TZID=Asia/Jakarta:20261220T140000',
    'DTEND;TZID=Asia/Jakarta:20261222T120000',
    'SUMMARY:Booking langsung',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\n');
  const blocks = icsToBlocks(gcal);
  assert.equal(blocks.length, 1);
  assert.equal(blocks[0].start, '2026-12-20');
  assert.equal(blocks[0].end, '2026-12-22');
  assert.equal(blocks[0].nights, 2);
});

test('feed Booking.com dengan CRLF dan tanpa nama kalender tetap terbaca', () => {
  const feed = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    'UID:b-9@booking.com',
    'DTSTART;VALUE=DATE:20270105',
    'DTEND;VALUE=DATE:20270108',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const blocks = icsToBlocks(feed);
  assert.equal(blocks.length, 1);
  assert.equal(blocks[0].nights, 3);
  assert.equal(blocks[0].summary, 'Diblokir (iCal)');
});

