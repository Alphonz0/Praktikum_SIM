/* ==========================================================================
   StaySync ΓÇö Store data bersama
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
  var PROMO_KEY = 'staysync.promotions.v1';
  var PAY_KEY = 'staysync.payments.v1';
  var GUEST_KEY = 'staysync.guests.v1';
  var EXP_KEY = 'staysync.expenses.v1';
  var PROFILE_KEY = 'staysync.settings.v1';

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
   * Data contoh ΓÇö tanggal selalu relatif terhadap hari ini.
   * ------------------------------------------------------------------ */
  function seedReservations() {
    var t = todayISO();
    return [
      { id: 'res1', guest: 'Budi Santoso', roomType: 'Deluxe', checkIn: t, checkOut: addDays(t, 2), source: 'Booking.com', payment: 'Lunas', status: 'Check-in hari ini', total: 1100000, promoCode: '', discountAmount: 0, createdAt: nowIso() },
      { id: 'res2', guest: 'Siti Rahmawati', roomType: 'Standard', checkIn: addDays(t, 1), checkOut: addDays(t, 3), source: 'Agoda', payment: 'DP 50%', status: 'Dikonfirmasi', total: 700000, promoCode: '', discountAmount: 0, createdAt: nowIso() },
      { id: 'res3', guest: 'Andi Pratama', roomType: 'Family Suite', checkIn: addDays(t, -1), checkOut: t, source: 'Langsung', payment: 'Lunas', status: 'Check-out hari ini', total: 765000, promoCode: 'AKHIRPEKAN10', discountAmount: 85000, createdAt: nowIso() },
      { id: 'res4', guest: 'Maya Putri', roomType: 'Deluxe', checkIn: addDays(t, 4), checkOut: addDays(t, 7), source: 'Traveloka', payment: 'Belum bayar', status: 'Menunggu', total: 1650000, promoCode: '', discountAmount: 0, createdAt: nowIso() }
    ];
  }

  function seedPromotions() {
    var t = todayISO();
    return [
      {
        id: 'pr1', name: 'Diskon Akhir Pekan 10%', description: 'Potongan 10% untuk menginap akhir pekan (JumatΓÇôMinggu) via Direct Booking.',
        code: 'AKHIRPEKAN10', discountType: 'percent', discountValue: 10,
        startDate: addDays(t, -30), endDate: addDays(t, 60), period: 'JumΓÇôMin', status: 'Aktif'
      },
      {
        id: 'pr2', name: 'Paket Menginap 3 Malam', description: 'Potongan langsung Rp150.000 untuk reservasi minimal 3 malam.',
        code: 'LONGSTAY', discountType: 'fixed', discountValue: 150000,
        startDate: addDays(t, -60), endDate: addDays(t, 180), period: 'Sepanjang tahun', status: 'Aktif'
      },
      {
        id: 'pr3', name: 'Pesan Lebih Awal (Early Bird)', description: 'Diskon 15% untuk pemesanan 14 hari sebelum check-in.',
        code: 'AWAL15', discountType: 'percent', discountValue: 15,
        startDate: addDays(t, 5), endDate: addDays(t, 90), period: 'Musim Liburan', status: 'Terjadwal'
      }
    ];
  }

  function seedPayments() {
    var t = todayISO();
    return [
      { id: 'pay1', reservationId: 'res1', code: 'INV-1042', guest: 'Budi Santoso', method: 'QRIS', amount: 1100000, status: 'Berhasil', paidDate: t },
      { id: 'pay2', reservationId: 'res2', code: 'INV-1043', guest: 'Siti Rahmawati', method: 'Virtual Account', amount: 350000, status: 'Menunggu', paidDate: t },
      { id: 'pay3', reservationId: 'res3', code: 'INV-1044', guest: 'Andi Pratama', method: 'Transfer Bank', amount: 765000, status: 'Berhasil', paidDate: t },
      { id: 'pay4', reservationId: 'res4', code: 'INV-1045', guest: 'Maya Putri', method: 'Tautan Bayar', amount: 1650000, status: 'Gagal', paidDate: t }
    ];
  }

  function seedGuests() {
    var t = todayISO();
    return [
      { id: 'g1', name: 'Budi Santoso', contact: '0812-****-3456', category: 'Tamu Kembali', stays: 3, spend: 3300000, tag: 'lantai bawah', lastStay: t, history: 'Hari ini ┬╖ Deluxe ┬╖ Booking.com\n60 hari lalu ┬╖ Deluxe ┬╖ Langsung' },
      { id: 'g2', name: 'Siti Rahmawati', contact: '0857-****-1209', category: 'Tamu Baru', stays: 1, spend: 700000, tag: '', lastStay: addDays(t, 1), history: 'Besok ┬╖ Standard ┬╖ Agoda' },
      { id: 'g3', name: 'Andi Pratama', contact: '0813-****-7721', category: 'Tamu Kembali', stays: 2, spend: 1615000, tag: 'promo akhir pekan', lastStay: t, history: 'Hari ini ┬╖ Family Suite ┬╖ Langsung (AKHIRPEKAN10)' },
      { id: 'g4', name: 'PT Maju Jaya', contact: '021-****-880', category: 'Korporat', stays: 8, spend: 12800000, tag: 'faktur bulanan', lastStay: addDays(t, -75), history: '75 hari lalu ┬╖ Kunjungan dinas bulanan' }
    ];
  }

  /**
   * Kamar contoh yang KONSISTEN untuk seluruh aplikasi:
   * 101ΓÇô103 Standard, 201ΓÇô202 Deluxe, 301 Family Suite.
   * Sebelumnya dashboard menampilkan kamar 202/103 yang tidak ada di
   * halaman Kelola Kamar ΓÇö kini keduanya memakai daftar yang sama.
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

  /** Identitas properti & pemilik ΓÇö dipakai shell, dashboard, dan halaman lain. */
  function loadProfile() {
    var seed = { name: 'Villa Asri Ungaran', owner: 'Pak Joko' };
    try {
      var raw = global.localStorage.getItem(PROFILE_KEY);
      var p = raw ? JSON.parse(raw) : null;
      if (!p || typeof p !== 'object' || Array.isArray(p)) return seed;
      var name = String(p.name || p.propertyName || '').trim();
      var owner = String(p.owner || p.ownerName || '').trim();
      return {
        name: name.slice(0, 120) || seed.name,
        owner: owner.slice(0, 80) || seed.owner
      };
    } catch (e) { return seed; }
  }

  function saveProfile(profile) {
    var p = loadProfile();
    if (profile && typeof profile.name === 'string' && profile.name.trim()) p.name = profile.name.trim().slice(0, 120);
    if (profile && typeof profile.owner === 'string' && profile.owner.trim()) p.owner = profile.owner.trim().slice(0, 80);
    save(PROFILE_KEY, Object.assign(p, profile || {}));
    return loadProfile();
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
   * Bus peristiwa ΓÇö perubahan CRUD di halaman mana pun memicu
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
   * Pemetaan tabel Supabase <-> model aplikasi.
   * 404 = tabel belum dibuat (app.sql belum dijalankan); 401 = RLS butuh login.
   * ------------------------------------------------------------------ */
  function dbStatusToApp(s) {
    if (s === 'available') return 'Tersedia';
    if (s === 'occupied') return 'Terisi';
    return 'Diblokir'; /* maintenance, dirty, cleaning, inspected */
  }
  function appStatusToDb(s) {
    if (s === 'Terisi') return 'occupied';
    if (s === 'Tersedia') return 'available';
    return 'maintenance';
  }

  var DB = {
    reservations: {
      key: RES_KEY,
      table: 'reservations',
      fromDb: mapRow,
      toDb: mapApp
    },
    availability_rules: {
      key: RULE_KEY,
      table: 'availability_rules',
      fromDb: function (r) {
        return {
          id: String(r.id), roomType: r.room_type || TYPES[0],
          day: String(r.day || '').slice(0, 10), state: r.state || 'Tersedia',
          available: Number(r.available) || 0, capacity: Number(r.capacity) || 1,
          note: r.note || ''
        };
      },
      toDb: function (r) {
        return {
          id: r.id, room_type: r.roomType, day: r.day, state: r.state,
          available: Number(r.available) || 0, capacity: Number(r.capacity) || 1,
          note: r.note || ''
        };
      }
    },
    channels: {
      key: CHAN_KEY,
      table: 'channels',
      fromDb: function (r) {
        return {
          id: String(r.id), name: r.name || '', status: r.status || 'Belum Terhubung',
          commission: Number(r.commission) || 0, lastSync: r.last_sync || 'Belum pernah',
          note: r.note || ''
        };
      },
      toDb: function (r) {
        return {
          id: r.id, name: r.name, status: r.status, commission: Number(r.commission) || 0,
          last_sync: r.lastSync || 'Belum pernah', note: r.note || ''
        };
      }
    },
    rooms: {
      key: ROOM_KEY,
      table: 'rooms',
      join: 'room_types(name, price_idr, capacity)',
      fromDb: function (r) {
        var t = r.room_types || {};
        if (Array.isArray(t)) t = t[0] || {};
        if (!t.name) return null;
        return {
          id: String(r.id), number: r.number, type: t.name,
          capacity: Number(t.capacity) || 1, price: Number(t.price_idr) || 0,
          status: dbStatusToApp(r.status)
        };
      },
      toDb: function (r, ctx) {
        var typeId = ctx && ctx.roomTypeIds ? ctx.roomTypeIds[r.type] : null;
        if (!typeId) return null; /* tipe belum ada di DB ΓÇö jangan menulis data rusak */
        return {
          id: /^[0-9a-f-]{36}$/i.test(String(r.id)) ? r.id : undefined,
          number: String(r.number), room_type_id: typeId, status: appStatusToDb(r.status)
        };
      }
    },
    campaigns: {
      key: PROMO_KEY,
      table: 'campaigns',
      optional: true,
      fromDb: function (r) {
        return {
          id: String(r.id), name: r.name || '', description: r.description || '',
          code: String(r.code || '').toUpperCase(),
          discountType: r.discount_type || 'percent',
          discountValue: Number(r.discount_value) || 0,
          startDate: r.start_date ? String(r.start_date).slice(0, 10) : '',
          endDate: r.end_date ? String(r.end_date).slice(0, 10) : '',
          period: r.period || '', status: r.status || 'Aktif',
          usageCount: Number(r.usage_count) || 0
        };
      },
      toDb: function (r) {
        return {
          id: r.id, name: r.name, description: r.description || '',
          code: String(r.code || '').toUpperCase(),
          discount_type: r.discountType === 'fixed' ? 'fixed' : 'percent',
          discount_value: Number(r.discountValue) || 0,
          start_date: r.startDate || null, end_date: r.endDate || null,
          period: r.period || '', status: r.status || 'Aktif',
          usage_count: Number(r.usageCount) || 0
        };
      }
    },
    payments: {
      key: PAY_KEY,
      table: 'payments',
      optional: true,
      fromDb: function (r) {
        return {
          id: String(r.id), reservationId: r.reservation_id || '',
          code: r.code || '', guest: r.guest || '',
          method: r.method || 'QRIS', amount: Number(r.amount) || 0,
          status: r.status || 'Menunggu',
          paidDate: r.paid_date ? String(r.paid_date).slice(0, 10) : ''
        };
      },
      toDb: function (r) {
        return {
          id: r.id, reservation_id: r.reservationId || '',
          code: r.code, guest: r.guest, method: r.method || 'QRIS',
          amount: Number(r.amount) || 0, status: r.status || 'Menunggu',
          paid_date: r.paidDate || null
        };
      }
    },
    guests: {
      key: GUEST_KEY,
      table: 'guests',
      optional: true,
      fromDb: function (r) {
        return {
          id: String(r.id), name: r.name || '', contact: r.contact || '',
          category: r.category || 'Tamu Baru', stays: Number(r.stays) || 0,
          spend: Number(r.spend) || 0, tag: r.tag || '',
          history: r.history || '',
          lastStay: r.last_stay ? String(r.last_stay).slice(0, 10) : ''
        };
      },
      toDb: function (r) {
        return {
          id: r.id, name: r.name, contact: r.contact || '',
          category: r.category || 'Tamu Baru', stays: Number(r.stays) || 0,
          spend: Number(r.spend) || 0, tag: r.tag || '',
          history: r.history || '', last_stay: r.lastStay || null
        };
      }
    }
  };

  /* ------------------------------------------------------------------ *
   * Sinkronisasi opsional ke Supabase (butuh pengguna masuk).
   * ------------------------------------------------------------------ */
  var mode = 'local';
  var modeText = 'Data: lokal (browser)';
  var modeDetail = 'Data tersimpan di browser perangkat ini.';
  var remote = null;
  var remoteStarted = false;
  var realtimeStarted = false;
  var roomTypeIds = {};

  function getMode() { return mode; }
  function getStatus() { return { mode: mode, text: modeText, detail: modeDetail }; }

  function setMode(next, text, detail) {
    mode = next;
    if (text) modeText = text;
    if (detail) modeDetail = detail;
    try {
      global.dispatchEvent(new CustomEvent('staysync:mode', {
        detail: { mode: mode, text: modeText, detail: modeDetail }
      }));
    } catch (e) { /* CustomEvent tidak didukung */ }
  }

  function mapRow(r) {
    if (!r) return null;
    return {
      id: String(r.id), guest: r.guest || '', roomType: r.room_type || r.roomType || TYPES[0],
      checkIn: r.check_in || r.checkIn || '', checkOut: r.check_out || r.checkOut || '',
      source: r.source || SOURCES[0], payment: r.payment || PAY_STATUS[0],
      status: r.status || RES_STATUS[0], total: Number(r.total) || 0,
      promoCode: r.promo_code || r.promoCode || '',
      discountAmount: Number(r.discount_amount !== undefined ? r.discount_amount : r.discountAmount) || 0,
      createdAt: r.created_at || r.createdAt || nowIso()
    };
  }
  function mapApp(r) {
    return {
      id: r.id, guest: r.guest, room_type: r.roomType, check_in: r.checkIn,
      check_out: r.checkOut, source: r.source, payment: r.payment,
      status: r.status, total: r.total,
      promo_code: r.promoCode || '',
      discount_amount: Number(r.discountAmount) || 0,
      created_at: r.createdAt || nowIso()
    };
  }

  /** Tarik satu tabel dari Supabase ke localStorage (model aplikasi). */
  async function syncOne(name) {
    var cfg = DB[name];
    if (!remote || !cfg || mode !== 'supabase') return { ok: false, error: 'Belum tersambung.' };
    try {
      var select = cfg.join ? '*, ' + cfg.join : '*';
      var q = await remote.from(cfg.table).select(select);
      if (q.error) {
        var msg = String(q.error.message || '').toLowerCase();
        if (q.error.code === 'PGRST205' || /relation|does not exist|404/.test(msg)) {
          if (cfg.optional) return { ok: true, skipped: true, count: 0 };
          setMode('local', 'Data: lokal (skema belum ada)',
            'Tabel Supabase belum tersedia. Jalankan supabase/app.sql di SQL Editor, lalu klik Sinkronkan.');
        }
        return { ok: false, error: q.error.message };
      }
      var rows = Array.isArray(q.data) ? q.data : [];

      /* Cache id tipe kamar untuk penulisan balik ke tabel rooms. */
      if (name === 'rooms') {
        rows.forEach(function (r) {
          var t = Array.isArray(r.room_types) ? r.room_types[0] : r.room_types;
          if (t && t.name && t.id) roomTypeIds[t.name] = t.id;
        });
      }

      var mapped = rows.map(cfg.fromDb).filter(Boolean);
      save(cfg.key, mapped);
      return { ok: true, count: mapped.length };
    } catch (e) {
      return { ok: false, error: e && e.message ? e.message : String(e) };
    }
  }

  /** Tarik semua tabel yang dipakai dashboard. */
  async function syncNow() {
    if (!remote || mode !== 'supabase') {
      setMode('local', 'Data: lokal (browser)', 'Masuk lewat login.html untuk mengaktifkan Supabase.');
      return { ok: false, error: 'Belum tersambung.' };
    }
    var hasil = {};
    var nama = Object.keys(DB);
    for (var i = 0; i < nama.length; i += 1) {
      hasil[nama[i]] = await syncOne(nama[i]);
    }
    var gagal = nama.filter(function (n) { return !hasil[n].ok; });
    if (gagal.length) {
      setMode('local', 'Data: lokal (sebagian)',
        'Gagal membaca: ' + gagal.join(', ') + '. Periksa SQL Editor / RLS Supabase.');
    } else {
      setMode('supabase', 'Data: Supabase',
        'Tersambung ┬╖ ' + nama.length + ' tabel aktual ┬╖ pembaruan realtime aktif.');
    }
    return { ok: !gagal.length, hasil: hasil };
  }

  /** Dorong perubahan lokal ke tabel Supabase yang bersesuaian. */
  function pushRemote(key, items) {
    if (!remote || mode !== 'supabase' || !Array.isArray(items)) return;
    var nama = Object.keys(DB).filter(function (n) { return DB[n].key === key; })[0];
    if (!nama) return;
    try {
      var baris = items.map(function (r) { return DB[nama].toDb(r, { roomTypeIds: roomTypeIds }); }).filter(Boolean);
      if (!baris.length) return;
      remote.from(DB[nama].table).upsert(baris, { onConflict: 'id' }).then(function () {}, function () {});
    } catch (e) { /* jangan sampai mengganggu interaksi pengguna */ }
  }

  /** Dengarkan perubahan database agar klien lain langsung ter-update. */
  function startRealtime() {
    if (realtimeStarted || !remote) return;
    realtimeStarted = true;
    try {
      var ch = remote.channel('staysync-app');
      Object.keys(DB).forEach(function (nama) {
        ch.on('postgres_changes', { event: '*', schema: 'public', table: DB[nama].table }, function () {
          syncOne(nama);
        });
      });
      ch.subscribe();
    } catch (e) { /* realtime opsional */ }
  }

  /** Coba sambung: hanya aktif bila sudah login DAN tabel tersedia. */
  async function initRemote() {
    if (remoteStarted) return getStatus();
    remoteStarted = true;
    try {
      var mod = await import('./supabase-client.js');
      if (!mod.configured || !mod.supabase) return getStatus();
      remote = mod.supabase;
      var sesi = await remote.auth.getSession();
      if (!sesi || !sesi.data || !sesi.data.session) return getStatus();

      /* Cek keberadaan tabel utama dulu supaya status tidak berbohong. */
      var cek = await remote.from('reservations').select('id').limit(1);
      if (cek.error) {
        setMode('local', 'Data: lokal (skema belum ada)',
          'Masuk berhasil, tetapi tabel aplikasi belum ada. Jalankan supabase/app.sql di SQL Editor.');
        return getStatus();
      }
      setMode('supabase', 'Data: Supabase', 'Memuat tabel aktualΓÇª');
      var hasil = await syncNow();
      if (hasil.ok) startRealtime();

      remote.auth.onAuthStateChange(function (event) {
        if (event === 'SIGNED_OUT') {
          setMode('local', 'Data: lokal (browser)', 'Sesi berakhir ΓÇö data kembali ke browser ini.');
        }
      });
      return getStatus();
    } catch (e) {
      setMode('local', 'Data: lokal (browser)',
        'Supabase tidak dapat dihubungi: ' + (e && e.message ? e.message : 'jaringan'));
      return getStatus();
    }
  }

  /**
   * Temukan data yang saling bertentangan:
   *  1. reservasi tamu vs blokir iCal pada tipe & tanggal sama (overbooking),
   *  2. status kamar vs reservasi aktif hari ini.
   */
  function findDataConflicts(res, rooms, blocksByType) {
    var out = [];
    var seen = new Set();
    var t = todayISO();
    var aktif = activeRes(res);
    var byTypeDate = {};

    aktif.forEach(function (r) {
      if (!r.checkIn || !r.checkOut) return;
      eachNight(r.checkIn, r.checkOut).forEach(function (d) {
        var k = r.roomType + '|' + d;
        byTypeDate[k] = (byTypeDate[k] || 0) + 1;
      });
    });

    TYPES.forEach(function (type) {
      ((blocksByType || {})[type] || []).forEach(function (b) {
        eachNight(b.start, b.end).forEach(function (d) {
          if (!byTypeDate[type + '|' + d]) return;
          var k = 'ikal|' + type + '|' + d;
          if (seen.has(k)) return;
          seen.add(k);
          out.push({
            kind: 'ikal', type: type, date: d,
            text: type + ' ' + d + ': ada reservasi sekaligus blokir iCal ("' + (b.source || 'OTA') + '").'
          });
        });
      });
    });

    (rooms || []).forEach(function (room) {
      var booked = aktif.some(function (r) {
        return r.roomType === room.type && t >= r.checkIn && t < r.checkOut;
      });
      if (room.status === 'Terisi' && !booked) {
        out.push({
          kind: 'kamar', type: room.type, date: t,
          text: 'Kamar ' + room.number + ' ditandai Terisi, tetapi tidak ada reservasi aktif hari ini.'
        });
      }
      if (room.status === 'Tersedia' && booked) {
        out.push({
          kind: 'kamar', type: room.type, date: t,
          text: 'Ada reservasi aktif ' + room.type + ', tetapi kamar ' + room.number + ' ditandai Tersedia.'
        });
      }
    });
    return out;
  }

  /** Samakan status kamar dengan reservasi aktif hari ini. */
  function reconcileRoomStatuses(res, rooms) {
    var t = todayISO();
    var aktif = activeRes(res);
    return (rooms || []).map(function (room) {
      var booked = aktif.some(function (r) {
        return r.roomType === room.type && t >= r.checkIn && t < r.checkOut;
      });
      if (booked && room.status !== 'Terisi') return Object.assign({}, room, { status: 'Terisi' });
      if (!booked && room.status === 'Terisi') return Object.assign({}, room, { status: 'Tersedia' });
      return room;
    });
  }

  /** Validasi & hitung diskon kode promo terhadap total tagihan. */
  function applyPromoCode(code, grossTotal, day) {
    var clean = String(code || '').trim().toUpperCase();
    var gross = Math.max(0, Number(grossTotal) || 0);
    if (!clean) return { valid: false, promo: null, discount: 0, netTotal: gross };
    var promos = load(PROMO_KEY, seedPromotions());
    var refDate = day || todayISO();
    var promo = promos.filter(function (p) {
      if (String(p.code || '').toUpperCase() !== clean) return false;
      if (p.status !== 'Aktif') return false;
      if (p.startDate && refDate < p.startDate) return false;
      if (p.endDate && refDate > p.endDate) return false;
      return true;
    })[0];
    if (!promo) return { valid: false, promo: null, discount: 0, netTotal: gross };
    var disc = 0;
    if (promo.discountType === 'fixed') {
      disc = Math.min(gross, Math.max(0, Number(promo.discountValue) || 0));
    } else {
      var pct = Math.min(100, Math.max(0, Number(promo.discountValue) || 0));
      disc = Math.round(gross * pct / 100);
    }
    return { valid: true, promo: promo, discount: disc, netTotal: Math.max(0, gross - disc) };
  }

  /** Sinkronkan data tamu di Guest CRM saat reservasi baru/diubah. */
  function syncGuestFromReservation(resItem) {
    if (!resItem || !resItem.guest || resItem.status === 'Dibatalkan') return;
    var guests = load(GUEST_KEY, seedGuests());
    var nameLower = String(resItem.guest).trim().toLowerCase();
    var existing = guests.filter(function (g) { return String(g.name || '').trim().toLowerCase() === nameLower; })[0];
    var line = (resItem.checkIn || todayISO()) + ' ┬╖ ' + (resItem.roomType || 'Standard') + ' ┬╖ ' + (resItem.source || 'Langsung') +
      (resItem.promoCode ? ' (' + resItem.promoCode + ')' : '');
    if (existing) {
      if (!existing.history || existing.history.indexOf(line) < 0) {
        existing.stays = (Number(existing.stays) || 0) + 1;
        existing.spend = (Number(existing.spend) || 0) + (Number(resItem.total) || 0);
        existing.history = line + (existing.history ? '\n' + existing.history : '');
      }
      if (!existing.lastStay || (resItem.checkIn && resItem.checkIn > existing.lastStay)) {
        existing.lastStay = resItem.checkIn;
      }
      if (existing.stays >= 4 && existing.category === 'Tamu Baru') existing.category = 'Tamu Kembali';
      if (existing.stays >= 5 && existing.spend >= 5000000 && existing.category !== 'Korporat') existing.category = 'VIP';
    } else {
      guests.unshift({
        id: 'g' + Date.now().toString(36),
        name: resItem.guest.trim(),
        contact: '-',
        category: 'Tamu Baru',
        stays: 1,
        spend: Number(resItem.total) || 0,
        tag: resItem.promoCode ? 'promo:' + resItem.promoCode : '',
        lastStay: resItem.checkIn || todayISO(),
        history: line
      });
    }
    save(GUEST_KEY, guests);
    pushRemote(GUEST_KEY, guests);
  }

  initRemote();

  global.StaySyncStore = {
    RES_KEY: RES_KEY, ROOM_KEY: ROOM_KEY, RULE_KEY: RULE_KEY, CHAN_KEY: CHAN_KEY,
    PROMO_KEY: PROMO_KEY, PAY_KEY: PAY_KEY, GUEST_KEY: GUEST_KEY, EXP_KEY: EXP_KEY,
    TYPES: TYPES, SOURCES: SOURCES, PAY_STATUS: PAY_STATUS, RES_STATUS: RES_STATUS,
    ROOM_STATUS: ROOM_STATUS, MONTH_SHORT: MONTH_SHORT, DAY_SHORT: DAY_SHORT, CHART_VAR: CHART_VAR,
    PROFILE_KEY: PROFILE_KEY, loadProfile: loadProfile, saveProfile: saveProfile,
    todayISO: todayISO, addDays: addDays, diffDays: diffDays, eachNight: eachNight,
    rupiah: rupiah, nowIso: nowIso,
    seedReservations: seedReservations, seedRooms: seedRooms, seedRules: seedRules, seedChannels: seedChannels,
    seedPromotions: seedPromotions, seedPayments: seedPayments, seedGuests: seedGuests,
    applyPromoCode: applyPromoCode, syncGuestFromReservation: syncGuestFromReservation,
    load: load, save: save, subscribe: subscribe,
    kpiSummary: kpiSummary, monthlyChannelSeries: monthlyChannelSeries, availabilityMatrix: availabilityMatrix,
    findDataConflicts: findDataConflicts, reconcileRoomStatuses: reconcileRoomStatuses,
    getMode: getMode, getStatus: getStatus, initRemote: initRemote,
    syncNow: syncNow, syncOne: syncOne, pushRemote: pushRemote
  };
})(window);
