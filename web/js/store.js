/* ==========================================================================
   StaySync — Store data bersama
   Satu sumber data untuk Dashboard, Reservasi, Kalender, Kamar, dan Saluran
   OTA. Mode prototipe memakai localStorage; bila Supabase terkonfigurasi
   DAN pengguna sudah masuk, data reservasi ditarik/dorong ke database
   secara opsional (lihat supabase/app.sql). Semua tanggal contoh dibuat
   dinamis mengikuti hari ini.
   ========================================================================== */
(function (global) {
  'use strict';

  var RES_KEY = 'staysync.reservations.v1';
  var ROOM_KEY = 'staysync.rooms.v1';
  var RULE_KEY = 'staysync.calendar-blocks.v1';
  var CHAN_KEY = 'staysync.channels.v1';

  var TYPES = ['Standard', 'Deluxe', 'Family Suite'];
  var SOURCES = ['Booking.com', 'Agoda', 'Traveloka', 'Airbnb', 'Langsung'];
  var PAY_STATUS = ['Lunas', 'DP 50%', 'Belum bayar'];
  var RES_STATUS = ['Dikonfirmasi', 'Check-in hari ini', 'Check-out hari ini', 'Menunggu', 'Dibatalkan'];
  var ROOM_STATUS = ['Tersedia', 'Terisi', 'Diblokir'];

  var MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var DAY_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

  /* Warna CSS per kanal untuk grafik dashboard. */
  var CHART_VAR = {
    'Booking.com': 'var(--chart-booking)',
    'Agoda': 'var(--chart-agoda)',
    'Traveloka': 'var(--chart-traveloka)',
    'Langsung': 'var(--chart-direct)',
    'Airbnb': 'var(--chart-airbnb)'
  };

  var MS_DAY = 86400000;

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function toUtcMs(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    return m ? Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : NaN;
  }
  function fromUtcMs(ms) { return isFinite(ms) ? new Date(ms).toISOString().slice(0, 10) : ''; }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function addDays(s, n) {
    var ms = toUtcMs(s);
    return isFinite(ms) ? fromUtcMs(ms + n * MS_DAY) : '';
  }

  /* ------------------------------------------------------------------ *
   * Data contoh — tanggal selalu relatif terhadap hari ini.
   * ------------------------------------------------------------------ */
  function seedReservations() {
    var t = todayISO();
    return [
      { id: 'res1', guest: 'Budi Santoso', roomType: 'Deluxe', checkIn: t, checkOut: addDays(t, 2), source: 'Booking.com', payment: 'Lunas', status: 'Check-in hari ini', total: 1100000, createdAt: nowIso() },
      { id: 'res2', guest: 'Siti Rahmawati', roomType: 'Standard', checkIn: addDays(t, 1), checkOut: addDays(t, 3), source: 'Agoda', payment: 'DP 50%', status: 'Dikonfirmasi', total: 700000, createdAt: nowIso() },
      { id: 'res3', guest: 'Andi Pratama', roomType: 'Family Suite', checkIn: addDays(t, -1), checkOut: t, source: 'Langsung', payment: 'Lunas', status: 'Check-out hari ini', total: 850000, createdAt: nowIso() },
      { id: 'res4', guest: 'Maya Putri', roomType: 'Deluxe', checkIn: addDays(t, 4), checkOut: addDays(t, 7), source: 'Traveloka', payment: 'Belum bayar', status: 'Menunggu', total: 1650000, createdAt: nowIso() }
    ];
  }

  /**
   * Kamar contoh yang KONSISTEN untuk seluruh aplikasi:
   * 101–103 Standard, 201–202 Deluxe, 301 Family Suite.
   * Sebelumnya dashboard menampilkan kamar 202/103 yang tidak ada di
   * halaman Kelola Kamar — kini keduanya memakai daftar yang sama.
   */
  function seedRooms() {
    return [
      { id: 's1', number: '101', type: 'Standard', capacity: 2, price: 350000, status: 'Tersedia' },
      { id: 's2', number: '102', type: 'Standard', capacity: 2, price: 350000, status: 'Terisi' },
      { id: 's3', number: '103', type: 'Standard', capacity: 2, price: 350000, status: 'Tersedia' },
      { id: 's4', number: '201', type: 'Deluxe', capacity: 3, price: 550000, status: 'Tersedia' },
      { id: 's5', number: '202', type: 'Deluxe', capacity: 3, price: 550000, status: 'Diblokir' },
      { id: 's6', number: '301', type: 'Family Suite', capacity: 5, price: 850000, status: 'Tersedia' }
    ];
  }

  function seedRules() {
    var t = todayISO();
    return [
      { id: 'cb1', roomType: 'Deluxe', day: addDays(t, 3), available: 0, capacity: 6, state: 'Diblokir', note: 'Perawatan AC rutin' },
      { id: 'cb2', roomType: 'Standard', day: addDays(t, 4), available: 0, capacity: 6, state: 'Penuh', note: 'Rombongan keluarga' },
      { id: 'cb3', roomType: 'Family Suite', day: addDays(t, 4), available: 0, capacity: 5, state: 'Penuh', note: 'Akhir pekan penuh' }
    ];
  }

  function seedChannels() {
    return [
      { id: 'ch1', name: 'Booking.com', status: 'Terhubung', commission: 15, lastSync: 'Hari ini, 09:30', note: 'Sinkronisasi stok & tarif aktif (simulasi).' },
      { id: 'ch2', name: 'Agoda', status: 'Menunggu Akses API', commission: 15, lastSync: 'Belum pernah', note: 'Menunggu persetujuan mitra API resmi.' },
      { id: 'ch3', name: 'Traveloka', status: 'Belum Terhubung', commission: 17, lastSync: 'Belum pernah', note: 'Siap dihubungkan via iCal atau API.' },
      { id: 'ch4', name: 'Airbnb', status: 'Terhubung', commission: 14, lastSync: 'Hari ini, 08:45', note: 'Terhubung melalui feed iCal.' }
    ];
  }

  /* ------------------------------------------------------------------ *
   * Penyimpanan dasar
   * ------------------------------------------------------------------ */
  function load(key, seed) {
    try {
      var raw = global.localStorage.getItem(key);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) { /* penyimpanan tidak tersedia */ }
    return seed.map(function (x) { return Object.assign({}, x); });
  }

  function save(key, data) {
    try {
      global.localStorage.setItem(key, JSON.stringify(data));
      global.dispatchEvent(new CustomEvent('staysync:changed', { detail: { key: key } }));
      return true;
    } catch (e) { return false; }
  }

  function diffDays(a, b) {
    var x = toUtcMs(a), y = toUtcMs(b);
    return isFinite(x) && isFinite(y) ? Math.round((y - x) / MS_DAY) : 0;
  }
  /** Daftar malam [checkIn, checkOut) dari sebuah reservasi. */
  function eachNight(start, end) {
    var out = [], ms = toUtcMs(start), akhir = toUtcMs(end);
    if (!isFinite(ms) || !isFinite(akhir)) return out;
    for (; ms < akhir; ms += MS_DAY) out.push(fromUtcMs(ms));
    return out;
  }
  function nowIso() { return new Date().toISOString(); }
  function rupiah(n) { return 'Rp' + Number(n || 0).toLocaleString('id-ID'); }


  /* ------------------------------------------------------------------ *
   * Bus peristiwa — perubahan CRUD di halaman mana pun memicu
   * pembaruan otomatis di halaman lain (dan antar-tab lewat 'storage').
   * ------------------------------------------------------------------ */
  function subscribe(fn) {
    if (typeof fn !== 'function') return function () {};
    var handler = function (e) {
      try { fn(e.detail || {}); } catch (err) { /* jangan merusak halaman lain */ }
    };
    global.addEventListener('staysync:changed', handler);
    global.addEventListener('storage', function (e) {
      if (e.key && e.key.indexOf('staysync.') === 0) {
        try { fn({ key: e.key, crossTab: true }); } catch (err) { /* abaikan */ }
      }
    });
    return function () { global.removeEventListener('staysync:changed', handler); };
  }

  /* ------------------------------------------------------------------ *
   * Turunan data untuk Dashboard & Kalender
   * ------------------------------------------------------------------ */
  function monthOf(iso) { return String(iso || '').slice(0, 7); }
  function activeRes(res) {
    return (res || []).filter(function (r) { return r.status !== 'Dibatalkan'; });
  }

  function shiftMonth(key, delta) {
    var y = Number(key.slice(0, 4)), m = Number(key.slice(5, 7)) - 1 + delta;
    y += Math.floor(m / 12); m = ((m % 12) + 12) % 12;
    return y + '-' + pad(m + 1);
  }

  function nightsInMonth(res, monthKey) {
    var mulai = monthKey + '-01';
    var y = Number(monthKey.slice(0, 4)), m = Number(monthKey.slice(5, 7));
    var akhirBulan = new Date(Date.UTC(y, m, 0)).getUTCDate();
    var akhir = monthKey + '-' + pad(akhirBulan);
    var nights = 0;
    activeRes(res).forEach(function (r) {
      eachNight(r.checkIn, r.checkOut).forEach(function (d) {
        if (d >= mulai && d <= akhir) nights += 1;
      });
    });
    return nights;
  }

  /** Ringkasan KPI dashboard dari data reservasi + kamar aktual. */
  function kpiSummary(res, rooms) {
    var t = todayISO();
    var thisM = monthOf(t);
    var prevM = shiftMonth(thisM, -1);
    var aktif = activeRes(res);

    var totalThis = aktif.filter(function (r) { return monthOf(r.checkIn) === thisM; }).length;
    var totalPrev = aktif.filter(function (r) { return monthOf(r.checkIn) === prevM; }).length;
    var revenue = aktif
      .filter(function (r) { return monthOf(r.checkIn) === thisM; })
      .reduce(function (s, r) { return s + (Number(r.total) || 0); }, 0);
    var revPrev = aktif
      .filter(function (r) { return monthOf(r.checkIn) === prevM; })
      .reduce(function (s, r) { return s + (Number(r.total) || 0); }, 0);

    var capSum = (rooms || []).reduce(function (s, r) { return s + (Number(r.capacity) || 0); }, 0);
    var daysThis = new Date(Date.UTC(Number(thisM.slice(0, 4)), Number(thisM.slice(5, 7)), 0)).getUTCDate();
    var daysPrev = new Date(Date.UTC(Number(prevM.slice(0, 4)), Number(prevM.slice(5, 7)), 0)).getUTCDate();
    var occThis = capSum > 0 ? Math.min(100, Math.round(nightsInMonth(res, thisM) / (capSum * daysThis) * 100)) : 0;
    var occPrev = capSum > 0 ? Math.min(100, Math.round(nightsInMonth(res, prevM) / (capSum * daysPrev) * 100)) : 0;

    var roomsAktif = rooms || [];
    var totalRooms = roomsAktif.length;
    var freeRooms = roomsAktif.filter(function (r) { return r.status === 'Tersedia'; }).length;
    var freePrev = roomsAktif.filter(function (r) { return r.status !== 'Terisi'; }).length;

    function growth(now, before) {
      if (!before) return now > 0 ? 100 : 0;
      return Math.round((now - before) / before * 1000) / 10;
    }

    return {
      totalThis: totalThis, totalPrev: totalPrev, resGrowth: growth(totalThis, totalPrev),
      revenue: revenue, revPrev: revPrev, revGrowth: growth(revenue, revPrev),
      occ: occThis, occPrev: occPrev, occGrowth: Math.round((occThis - occPrev) * 10) / 10,
      totalRooms: totalRooms, freeRooms: freeRooms,
      roomsGrowth: growth(totalRooms - freeRooms, totalRooms - freePrev)
    };
  }

  /**
   * Deret bulanan per kanal untuk grafik dashboard.
   * @param {number|'year'} opt jumlah bulan terakhir, atau 'year' = Jan s.d. bulan ini
   */
  function monthlyChannelSeries(res, opt) {
    var t = todayISO();
    var keys = [];
    if (opt === 'year') {
      var y = Number(t.slice(0, 4));
      var bulanIni = Number(t.slice(5, 7));
      for (var m = 1; m <= bulanIni; m += 1) keys.push(y + '-' + pad(m));
    } else {
      var n = opt === 12 ? 12 : 6;
      var k = monthOf(t);
      for (var i = n - 1; i >= 0; i -= 1) keys.push(shiftMonth(k, -i));
    }

    var aktif = activeRes(res);
    var tahunIni = String(new Date().getFullYear());
    var totals = [], labels = [];
    var perChannel = {};
    SOURCES.forEach(function (s) { perChannel[s] = []; });

    keys.forEach(function (k) {
      labels.push(MONTH_SHORT[Number(k.slice(5, 7)) - 1] + (k.slice(0, 4) !== tahunIni ? ' ' + k.slice(2, 4) : ''));
      var jumlah = aktif.filter(function (r) { return monthOf(r.checkIn) === k; }).length;
      totals.push(jumlah);
      SOURCES.forEach(function (s) {
        perChannel[s].push(aktif.filter(function (r) { return monthOf(r.checkIn) === k && r.source === s; }).length);
      });
    });

    var sum = totals.reduce(function (a, b) { return a + b; }, 0);
    return {
      labels: labels, totals: totals, perChannel: perChannel,
      avg: totals.length ? Math.round(sum / totals.length) : 0,
      trend: totals.length >= 2 ? totals[totals.length - 1] - totals[0] : 0
    };
  }


  /**
   * Matriks ketersediaan (per tipe kamar per tanggal) yang menggabungkan:
   * reservasi aktual + kamar (kapasitas) + aturan manual + blokir iCal.
   * Aturan manual selalu menang; lalu iCal; sisanya dihitung dari reservasi.
   */
  function availabilityMatrix(res, rules, blocksByType, rooms, dayCount) {
    var t = todayISO();
    var days = [];
    for (var i = 0; i < dayCount; i += 1) days.push(addDays(t, i));

    var types = TYPES.filter(function (type) {
      return (rooms || []).some(function (r) { return r.type === type; });
    });

    var capOf = {};
    types.forEach(function (type) {
      capOf[type] = (rooms || []).filter(function (r) { return r.type === type; })
        .reduce(function (s, r) { return s + (Number(r.capacity) || 0); }, 0);
    });

    var icalSet = {};
    types.forEach(function (type) {
      icalSet[type] = new Set();
      ((blocksByType || {})[type] || []).forEach(function (b) {
        eachNight(b.start, b.end).forEach(function (d) { icalSet[type].add(d); });
      });
    });

    var booked = {};
    activeRes(res).forEach(function (r) {
      if (types.indexOf(r.roomType) < 0) return;
      booked[r.roomType] = booked[r.roomType] || {};
      eachNight(r.checkIn, r.checkOut).forEach(function (d) {
        booked[r.roomType][d] = (booked[r.roomType][d] || 0) + 1;
      });
    });

    var rows = {};
    types.forEach(function (type) {
      rows[type] = days.map(function (day) {
        var rule = (rules || []).filter(function (o) { return o.roomType === type && o.day === day; })[0];
        if (rule) {
          return { state: rule.state, available: Number(rule.available) || 0, capacity: Number(rule.capacity) || 0, note: rule.note || '' };
        }
        if (icalSet[type].has(day)) {
          return { state: 'Diblokir', available: 0, capacity: capOf[type], note: 'Blokir dari feed iCal' };
        }
        var cap = capOf[type] || 0;
        var dipakai = (booked[type] && booked[type][day]) || 0;
        var avail = Math.max(0, cap - dipakai);
        var state = avail === 0 ? 'Penuh' : (avail < cap ? 'Sebagian' : 'Tersedia');
        return { state: state, available: avail, capacity: cap, note: '' };
      });
    });

    return { days: days, types: types, rows: rows };
  }

  /* ------------------------------------------------------------------ *
   * Sinkronisasi opsional ke Supabase (butuh pengguna masuk).
   * Tanpa sesi, aplikasi tetap jalan penuh dalam mode lokal — status
   * mode ditampilkan jujur di antarmuka.
   * ------------------------------------------------------------------ */
  var mode = 'local';
  var remote = null;
  var remoteStarted = false;

  function getMode() { return mode; }

  function mapRow(r) {
    if (!r) return null;
    return {
      id: String(r.id), guest: r.guest || '', roomType: r.room_type || r.roomType || TYPES[0],
      checkIn: r.check_in || r.checkIn || '', checkOut: r.check_out || r.checkOut || '',
      source: r.source || SOURCES[0], payment: r.payment || PAY_STATUS[0],
      status: r.status || RES_STATUS[0], total: Number(r.total) || 0,
      createdAt: r.created_at || r.createdAt || nowIso()
    };
  }
  function mapApp(r) {
    return {
      id: r.id, guest: r.guest, room_type: r.roomType, check_in: r.checkIn,
      check_out: r.checkOut, source: r.source, payment: r.payment,
      status: r.status, total: r.total, created_at: r.createdAt || nowIso()
    };
  }

  function initRemote() {
    if (remoteStarted) return;
    remoteStarted = true;
    try {
      import('./supabase-client.js').then(function (mod) {
        if (!mod.configured || !mod.supabase) return;
        remote = mod.supabase;
        remote.auth.getSession().then(function (r) {
          var session = r && r.data && r.data.session;
          if (!session) return; /* tanpa sesi → tetap mode lokal */
          mode = 'supabase';
          global.dispatchEvent(new CustomEvent('staysync:mode', { detail: { mode: mode } }));
          remote.from('reservations').select('*').then(function (q) {
            if (q.error || !Array.isArray(q.data) || q.data.length === 0) return;
            save(RES_KEY, q.data.map(mapRow).filter(Boolean));
          });
        });
      }).catch(function () { /* modul supabase tidak tersedia di halaman ini */ });
    } catch (e) { /* dynamic import tidak didukung */ }
  }

  /** Dorong perubahan reservasi ke Supabase (fire-and-forget). */
  function pushRemote(items) {
    if (!remote || mode !== 'supabase' || !Array.isArray(items)) return;
    try {
      remote.from('reservations').upsert(items.map(mapApp), { onConflict: 'id' }).then(function () {}, function () {});
    } catch (e) { /* abaikan */ }
  }

  initRemote();

  global.StaySyncStore = {
    RES_KEY: RES_KEY, ROOM_KEY: ROOM_KEY, RULE_KEY: RULE_KEY, CHAN_KEY: CHAN_KEY,
    TYPES: TYPES, SOURCES: SOURCES, PAY_STATUS: PAY_STATUS, RES_STATUS: RES_STATUS,
    ROOM_STATUS: ROOM_STATUS, MONTH_SHORT: MONTH_SHORT, DAY_SHORT: DAY_SHORT, CHART_VAR: CHART_VAR,
    todayISO: todayISO, addDays: addDays, diffDays: diffDays, eachNight: eachNight,
    rupiah: rupiah, nowIso: nowIso,
    seedReservations: seedReservations, seedRooms: seedRooms, seedRules: seedRules, seedChannels: seedChannels,
    load: load, save: save, subscribe: subscribe,
    kpiSummary: kpiSummary, monthlyChannelSeries: monthlyChannelSeries, availabilityMatrix: availabilityMatrix,
    getMode: getMode, initRemote: initRemote, pushRemote: pushRemote
  };
})(window);
