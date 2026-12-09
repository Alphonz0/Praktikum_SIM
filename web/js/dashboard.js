/* ==========================================================================
   StaySync — Dashboard
   KPI, grafik kanal, tabel reservasi, dan kalender ketersediaan kini
   dihitung dari data aktual (store bersama) — bukan angka statis.
   Mendukung: filter status (termasuk Menunggu), urutan, rentang grafik
   6/12 bulan atau tahun ini, serta pembaruan otomatis dari CRUD halaman
   lain lewat bus peristiwa StaySyncStore.
   ========================================================================== */
(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var S = window.StaySyncStore;
  var $ = C.$;

  var ST_BADGE = {
    'Dikonfirmasi': 'neutral',
    'Check-in hari ini': 'info',
    'Check-out hari ini': 'warning',
    'Menunggu': 'neutral',
    'Dibatalkan': 'danger'
  };

  var statusFilter = 'Semua status';
  var sortBy = 'Terbaru';
  var chartRange = '6'; /* '6' | '12' | 'year' */
  var icalBlocks = {};

  function pct(n) {
    return (n > 0 ? '+' : '') + String(n).replace('.', ',') + '%';
  }

  function setGrowth(id, value) {
    var el = $(id);
    if (!el) return;
    var up = value >= 0;
    el.className = 'growth ' + (up ? 'growth--up' : 'growth--down');
    var span = el.querySelector('.growth__pct');
    if (span) span.textContent = pct(value);
  }

  function renderProfile() {
    var el = $('dash-subtitle');
    if (!el || !S.loadProfile) return;
    var p = S.loadProfile();
    el.textContent = 'Ringkasan operasional ' + p.name + ' untuk ' + p.owner + ' hari ini.';
  }

  function renderDates() {
    renderProfile();
    var t = new Date();
    var elDate = $('dash-date');
    if (elDate) {
      elDate.textContent = t.toLocaleDateString('id-ID', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
      });
    }
    var rangeEl = $('dash-avail-range');
    if (rangeEl) {
      var akhir = S.addDays(S.todayISO(), 6);
      var end = new Date(akhir + 'T00:00:00Z');
      rangeEl.textContent = S.todayISO().slice(8, 10) + '\u2013' + akhir.slice(8, 10) + ' ' +
        end.toLocaleDateString('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    }
  }

  function refreshKpis(res) {
    var rooms = S.load(S.ROOM_KEY, S.seedRooms());
    var k = S.kpiSummary(res, rooms);

    var vRes = $('kpi-res-value'); if (vRes) vRes.textContent = String(k.totalThis);
    setGrowth('kpi-res-growth', k.resGrowth);

    var vOcc = $('kpi-occ-value'); if (vOcc) vOcc.textContent = String(k.occ);
    setGrowth('kpi-occ-growth', k.occGrowth);

    var vRev = $('kpi-rev-value'); if (vRev) vRev.textContent = S.rupiah(k.revenue);
    setGrowth('kpi-rev-growth', k.revGrowth);

    var vRoom = $('kpi-rooms-value'); if (vRoom) vRoom.textContent = String(k.freeRooms);
    var vRoomSub = $('kpi-rooms-sub'); if (vRoomSub) vRoomSub.textContent = 'dari ' + k.totalRooms + ' kamar';
    setGrowth('kpi-rooms-growth', k.roomsGrowth);
  }

  /* ------------------------------------------------------------------ *
   * Grafik kanal — dirender ulang sesuai rentang terpilih
   * ------------------------------------------------------------------ */
  function renderChart(res) {
    var data = S.monthlyChannelSeries(res, chartRange === 'year' ? 'year' : Number(chartRange));
    var maxTotals = Math.max.apply(null, [1].concat(data.totals));
    var axisMax = Math.max(20, Math.ceil(maxTotals * 1.2 / 20) * 20);

    var axis = $('dash-chart-axis');
    if (axis) {
      axis.textContent = '';
      [100, 75, 50, 25, 0].forEach(function (p) {
        var span = document.createElement('span');
        span.style.setProperty('--p', p);
        span.textContent = String(Math.round(axisMax * p / 100));
        axis.appendChild(span);
      });
    }

    var cols = $('dash-chart-cols');
    var labels = $('dash-chart-labels');
    if (cols && labels) {
      cols.textContent = '';
      labels.textContent = '';
      data.labels.forEach(function (lbl, i) {
        var col = document.createElement('div');
        col.className = 'bars__col';
        col.setAttribute('data-tip', lbl + ' \u00b7 ' + data.totals[i] + ' reservasi');
        var stack = document.createElement('div');
        stack.className = 'bars__stack';
        S.SOURCES.forEach(function (src) {
          var v = (data.perChannel[src] && data.perChannel[src][i]) || 0;
          var seg = document.createElement('span');
          seg.className = 'bars__seg';
          seg.style.setProperty('--v', axisMax ? (v / axisMax * 100).toFixed(2) : '0');
          seg.style.setProperty('--c', S.CHART_VAR[src] || 'var(--chart-booking)');
          stack.appendChild(seg);
        });
        col.appendChild(stack);
        var tip = document.createElement('span');
        tip.className = 'bars__tip';
        tip.textContent = String(data.totals[i]);
        col.appendChild(tip);
        cols.appendChild(col);

        var l = document.createElement('span');
        l.textContent = lbl;
        labels.appendChild(l);
      });
    }

    var sub = $('dash-chart-sub');
    if (sub) {
      sub.textContent = chartRange === 'year'
        ? 'Jumlah reservasi Januari\u2013' + new Date().toLocaleDateString('id-ID', { month: 'long' }) + ' ' + new Date().getFullYear()
        : 'Jumlah reservasi ' + chartRange + ' bulan terakhir';
    }

    var avg = $('dash-chart-avg');
    if (avg) avg.textContent = 'Rata-rata ' + data.avg + ' reservasi/bulan';

    var trend = $('dash-chart-trend');
    if (trend) {
      var naik = data.trend > 0;
      var turun = data.trend < 0;
      trend.className = 'badge badge--dot ' + (naik ? 'badge--success' : (turun ? 'badge--danger' : 'badge--neutral'));
      trend.textContent = naik ? 'Tren naik' : (turun ? 'Tren turun' : 'Tren stabil');
    }
  }

  /* ------------------------------------------------------------------ *
   * Ketersediaan 7 hari — dari reservasi + kamar + aturan + iCal
   * ------------------------------------------------------------------ */
  function renderAvailability(res) {
    var grid = $('dash-cal');
    if (!grid) return;
    var rules = S.load(S.RULE_KEY, S.seedRules());
    var rooms = S.load(S.ROOM_KEY, S.seedRooms());
    var m = S.availabilityMatrix(res, rules, icalBlocks, rooms, 7);

    grid.textContent = '';
    var head0 = document.createElement('div');
    head0.className = 'cal__h';
    head0.setAttribute('role', 'columnheader');
    head0.textContent = 'Tipe';
    grid.appendChild(head0);

    m.days.forEach(function (iso, i) {
      var d = new Date(iso + 'T00:00:00Z');
      var h = document.createElement('div');
      h.className = 'cal__h' + (i === 0 ? ' cal__h--today' : '');
      h.setAttribute('role', 'columnheader');
      var strong = document.createElement('strong');
      strong.textContent = String(d.getUTCDate());
      var span = document.createElement('span');
      span.textContent = S.DAY_SHORT[d.getUTCDay()];
      h.appendChild(strong);
      h.appendChild(span);
      grid.appendChild(h);
    });

    var LABEL = { 'Tersedia': 'Kosong', 'Sebagian': 'Sisa ', 'Penuh': 'Penuh', 'Diblokir': 'Blok' };
    var CLS = {
      'Tersedia': 'cal__c--free', 'Sebagian': 'cal__c--part',
      'Penuh': 'cal__c--full', 'Diblokir': 'cal__c--block'
    };

    m.types.forEach(function (type) {
      var rh = document.createElement('div');
      rh.className = 'cal__room';
      rh.setAttribute('role', 'rowheader');
      rh.textContent = type;
      grid.appendChild(rh);

      m.rows[type].forEach(function (cell, i) {
        var el = document.createElement('div');
        el.className = 'cal__c ' + (CLS[cell.state] || 'cal__c--free');
        el.setAttribute('role', 'cell');
        var label = cell.state === 'Sebagian' ? 'Sisa ' + cell.available : LABEL[cell.state];
        el.textContent = label;
        var d = new Date(m.days[i] + 'T00:00:00Z');
        var hari = d.getUTCDate() + ' ' + S.MONTH_SHORT[d.getUTCMonth()];
        el.setAttribute('aria-label', type + ', ' + hari + ', ' + cell.state.toLowerCase());
        el.title = type + ' \u00b7 ' + hari + (cell.note ? ' \u2014 ' + cell.note : '');
        grid.appendChild(el);
      });
    });
  }
  /* ------------------------------------------------------------------ *
   * Status saluran OTA — dari data saluran aktual
   * ------------------------------------------------------------------ */
  function renderOta() {
    var list = $('dash-ota-list');
    if (!list) return;
    var channels = S.load(S.CHAN_KEY, S.seedChannels());
    list.textContent = '';

    var MAP = {
      'Terhubung': { dot: 'ota__dot--ok', state: 'Tersinkron', w: 100, bar: 'progress--success' },
      'Menunggu Akses API': { dot: 'ota__dot--wait', state: 'Menunggu akses API', w: 60, bar: 'progress--warning' },
      'Belum Terhubung': { dot: '', state: 'Belum terhubung', w: 0, bar: 'progress--muted' }
    };

    channels.forEach(function (ch) {
      var info = MAP[ch.status] || MAP['Belum Terhubung'];
      var li = document.createElement('li');
      li.className = 'ota';

      var top = document.createElement('div');
      top.className = 'ota__top';
      var dot = document.createElement('span');
      dot.className = 'ota__dot' + (info.dot ? ' ' + info.dot : '');
      dot.setAttribute('aria-hidden', 'true');
      var name = document.createElement('span');
      name.className = 'ota__name';
      name.textContent = ch.name;
      var state = document.createElement('span');
      state.className = 'ota__state';
      state.textContent = info.state;
      top.appendChild(dot); top.appendChild(name); top.appendChild(state);

      var bar = document.createElement('div');
      bar.className = 'ota__bar';
      var progress = document.createElement('span');
      progress.className = 'progress progress--xs ' + info.bar;
      var fill = document.createElement('span');
      fill.style.width = info.w + '%';
      progress.appendChild(fill);
      var pctEl = document.createElement('span');
      pctEl.className = 'ota__pct';
      pctEl.textContent = info.w + '%';
      bar.appendChild(progress); bar.appendChild(pctEl);

      li.appendChild(top); li.appendChild(bar);
      list.appendChild(li);
    });
  }

  /* ------------------------------------------------------------------ *
   * Tabel reservasi (CRUD) + filter/urutan fungsional
   * ------------------------------------------------------------------ */
  var ctrl = C.createTableCrud({
    key: S.RES_KEY,
    seed: S.seedReservations(),
    idPrefix: 'res',
    tbodyId: 'dash-res-rows',
    emptyId: 'dash-res-empty',
    wrapId: 'dash-res-wrap',
    msgId: 'dash-res-msg',
    addBtnId: 'btn-dash-add',
    addTitle: 'Reservasi Baru',
    editTitle: 'Ubah Reservasi',
    delTitle: 'Hapus Reservasi',
    fields: [
      { id: 'df-guest', key: 'guest', label: 'Nama tamu', type: 'text', maxlength: 60 },
      { id: 'df-room', key: 'roomType', label: 'Tipe kamar', type: 'select', options: S.TYPES },
      { id: 'df-ci', key: 'checkIn', label: 'Check-in', type: 'date', defaultValue: S.todayISO() },
      { id: 'df-co', key: 'checkOut', label: 'Check-out', type: 'date', defaultValue: S.addDays(S.todayISO(), 2) },
      { id: 'df-src', key: 'source', label: 'Kanal', type: 'select', options: S.SOURCES },
      { id: 'df-pay', key: 'payment', label: 'Pembayaran', type: 'select', options: S.PAY_STATUS },
      { id: 'df-st', key: 'status', label: 'Status', type: 'select', options: S.RES_STATUS },
      { id: 'df-tot', key: 'total', label: 'Total (Rp)', type: 'number', min: 0, step: 10000, defaultValue: 550000 }
    ],
    validate: function (v) {
      if (!(v.guest || '').trim()) { return { e: 'Nama tamu wajib diisi.', f: 'df-guest' }; }
      if (!v.checkIn || !v.checkOut || v.checkOut <= v.checkIn) { return { e: 'Tanggal check-out harus setelah check-in.', f: 'df-co' }; }
      return {
        ok: {
          guest: v.guest.trim(),
          roomType: v.roomType,
          checkIn: v.checkIn,
          checkOut: v.checkOut,
          source: v.source,
          payment: v.payment,
          status: v.status,
          total: Number(v.total) || 0
        }
      };
    },
    filter: function (r) {
      if (statusFilter === 'Semua status') return true;
      if (statusFilter === 'Check-in hari ini') return r.checkIn === S.todayISO();
      if (statusFilter === 'Belum bayar') return r.payment === 'Belum bayar';
      return r.status === statusFilter;
    },
    sort: function (a, b) {
      if (sortBy === 'Tanggal check-in') {
        return a.checkIn < b.checkIn ? -1 : (a.checkIn > b.checkIn ? 1 : 0);
      }
      if (sortBy === 'Nama tamu') {
        return String(a.guest).localeCompare(String(b.guest), 'id');
      }
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    },
    renderRow: function (r, h) {
      var tr = document.createElement('tr');
      h.cell(tr, r.guest);
      h.cell(tr, r.roomType + ' (' + r.checkIn + ' \u2013 ' + r.checkOut + ')');
      h.cell(tr, r.source);
      h.badgeCell(tr, r.status, ST_BADGE[r.status] || 'neutral');
      h.actionCell(tr, r.id);
      return tr;
    },
    onRender: function (all) {
      var badge = $('dash-res-count');
      if (badge) { badge.textContent = all.length + ' total'; }
      refreshDerived(all);
    },
    deleteConfirm: function (r) {
      return 'Hapus reservasi ' + r.guest + '?';
    },
    onAddMsg: function (r) { return 'Reservasi ' + r.guest + ' ditambahkan.'; },
    onEditMsg: function (r) { return 'Reservasi ' + r.guest + ' diperbarui.'; },
    onDeleteMsg: function (r) { return 'Reservasi ' + r.guest + ' dihapus.'; }
  });

  /* ------------------------------------------------------------------ *
   * Indikator mode data (jujur: lokal vs Supabase vs skema belum ada)
   * ------------------------------------------------------------------ */
  function renderMode(detail) {
    var st = (detail && detail.text) ? detail : S.getStatus();
    var isRemote = st.mode === 'supabase';
    var el = $('data-mode');
    if (el) {
      el.className = 'badge badge--dot ' + (isRemote ? 'badge--success' : (st.mode === 'local' && /belum ada|sebagian/.test(st.text) ? 'badge--warning' : 'badge--neutral'));
      el.textContent = st.text;
      el.title = st.detail;
    }
    var el2 = $('data-mode-2');
    if (el2) {
      el2.className = 'badge ' + (isRemote ? 'badge--success' : 'badge--neutral');
      el2.textContent = isRemote ? 'Supabase' : 'Lokal';
    }
    var d = $('sync-detail'); if (d) d.textContent = st.detail;
    var h = $('sync-hint');
    if (h) {
      h.textContent = isRemote
        ? 'Perubahan di perangkat lain muncul otomatis lewat realtime.'
        : 'Database aktif setelah supabase/app.sql dijalankan dan Anda masuk lewat login.html.';
    }
  }

  function refreshDerived(res) {
    refreshKpis(res);
    renderChart(res);
    renderAvailability(res);
    renderConflicts(res);
  }

  /* Tampilkan data yang saling bertentangan dan tombol penyelarasan. */
  function renderConflicts(res) {
    var card = $('konflik-card');
    if (!card) return;
    var rooms = S.load(S.ROOM_KEY, S.seedRooms());
    var daftar = S.findDataConflicts(res, rooms, icalBlocks);
    card.hidden = daftar.length === 0;

    var jumlah = $('konflik-jumlah');
    if (jumlah) jumlah.textContent = daftar.length + ' ditemukan';
    var list = $('konflik-list');
    if (list) {
      list.textContent = '';
      daftar.slice(0, 5).forEach(function (c) {
        var li = document.createElement('li');
        li.appendChild(C.el('span', 'badge badge--warning', c.kind === 'ikal' ? 'iCal' : 'Kamar'));
        li.appendChild(C.el('span', null, c.text));
        list.appendChild(li);
      });
      if (daftar.length > 5) {
        list.appendChild(C.el('li', 'text-muted', 'Masih ada ' + (daftar.length - 5) + ' konflik lainnya.'));
      }
    }

    var btn = $('btn-samakan');
    if (btn) {
      btn.onclick = function () {
        var roomsSekarang = S.load(S.ROOM_KEY, S.seedRooms());
        var diselaraskan = S.reconcileRoomStatuses(res, roomsSekarang);
        S.save(S.ROOM_KEY, diselaraskan);
        S.pushRemote(S.ROOM_KEY, diselaraskan);
        var msg = $('dash-res-msg');
        if (msg) msg.textContent = 'Status kamar sudah diselaraskan dengan reservasi aktif.';
      };
    }
  }

  /* Blokir iCal dimuat ulang setelah feed/impor berubah, lalu widget
     dan kalender digambar ulang tanpa reload halaman. */
  function refreshIcal(res) {
    import('./ical-store.js').then(function (m) {
      icalBlocks = m.blocksByRoomType();
      renderAvailability(res);
      renderConflicts(res);
      return import('./ical-widgets.js');
    }).then(function (w) {
      if (w && typeof w.mountDashboardIcal === 'function') w.mountDashboardIcal('dash-ical');
    }).catch(function () { /* modul tidak tersedia */ });
  }

  /* ------------------------------------------------------------------ *
   * Pengikat menu: filter status, urutan, rentang grafik
   * ------------------------------------------------------------------ */
  function bindMenuItems(attr, apply) {
    document.querySelectorAll('.menu__item[' + attr + ']').forEach(function (btn) {
      btn.addEventListener('click', function () {
        apply(btn.getAttribute(attr));
        var panel = btn.closest('.menu__panel');
        if (panel) {
          panel.querySelectorAll('.menu__item').forEach(function (b) {
            b.classList.toggle('is-selected', b === btn);
          });
        }
      });
    });
  }

  function setActive(attr, value) {
    document.querySelectorAll('.menu__item[' + attr + ']').forEach(function (b) {
      b.classList.toggle('is-selected', b.getAttribute(attr) === value);
    });
  }

  function setLabel(id, text) {
    var el = $(id);
    if (el) el.textContent = text;
  }

  bindMenuItems('data-filter', function (v) {
    statusFilter = v;
    setLabel('dash-filter-label', v === 'Semua status' ? 'Status' : 'Status: ' + v);
    ctrl.render();
  });
  bindMenuItems('data-sort', function (v) {
    sortBy = v;
    setLabel('dash-sort-label', 'Urutkan: ' + v);
    ctrl.render();
  });
  bindMenuItems('data-range', function (v) {
    chartRange = v;
    setLabel('chart-range-label', v === 'year' ? 'Tahun ini' : v + ' bulan terakhir');
    renderChart(ctrl.getItems());
  });
  setActive('data-filter', statusFilter);
  setActive('data-sort', sortBy);
  setActive('data-range', chartRange);

  /* ------------------------------------------------------------------ *
   * Pembaruan otomatis dari CRUD halaman lain + mode data
   * ------------------------------------------------------------------ */
  S.subscribe(function (detail) {
    var res = ctrl.getItems();
    refreshDerived(res);
    if (detail && detail.key === S.CHAN_KEY) renderOta();
    if (detail && detail.key === S.PROFILE_KEY) renderProfile();
    if (detail && detail.source === 'ical') refreshIcal(res);
  });
  window.addEventListener('staysync:mode', function (ev) { renderMode(ev.detail); });

  /* Blokir iCal (modul ES) — digabung ke kalender & deteksi konflik. */
  import('./ical-store.js').then(function (m) {
    icalBlocks = m.blocksByRoomType();
    refreshDerived(ctrl.getItems());
    return import('./ical-widgets.js');
  }).then(function (w) {
    if (w && typeof w.mountDashboardIcal === 'function') w.mountDashboardIcal('dash-ical');
  }).catch(function () { /* halaman tanpa dukungan modul */ });

  /* Tombol sinkron manual ke Supabase (atau penjelasan bila belum aktif). */
  var syncBtn = $('btn-sync-now');
  if (syncBtn) {
    syncBtn.addEventListener('click', async function () {
      syncBtn.disabled = true;
      syncBtn.textContent = 'Menyambung…';
      var hasil = await S.syncNow();
      syncBtn.disabled = false;
      syncBtn.textContent = 'Sinkronkan sekarang';
      var out = $('sync-result');
      if (out) {
        out.textContent = hasil.ok
          ? 'Sinkronisasi berhasil — data tabel aktual sudah dimuat.'
          : 'Belum tersambung. Jalankan supabase/app.sql, lalu masuk via login.html.';
      }
      refreshDerived(ctrl.getItems());
    });
  }

  /* ------------------------------------------------------------------ *
   * Tanggal dinamis + status awal
   * ------------------------------------------------------------------ */
  var sampleBtn = $('dash-load-sample');
  if (sampleBtn) {
    sampleBtn.addEventListener('click', function () {
      S.save(S.RES_KEY, S.seedReservations());
      if (!S.load(S.ROOM_KEY, S.seedRooms()).length) S.save(S.ROOM_KEY, S.seedRooms());
      if (!S.load(S.RULE_KEY, S.seedRules()).length) S.save(S.RULE_KEY, S.seedRules());
      if (!S.load(S.CHAN_KEY, S.seedChannels()).length) S.save(S.CHAN_KEY, S.seedChannels());
      ctrl.render();
      var msg = $('dash-res-msg');
      if (msg) msg.textContent = 'Data contoh dimuat. Perubahan langsung terlihat di KPI dan kalender.';
    });
  }

  renderDates();
  renderOta();
  renderMode();

  var skel = $('dash-skeleton');
  if (skel) skel.hidden = true;
})();


