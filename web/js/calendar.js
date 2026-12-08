/* ==========================================================================
   StaySync — Kalender Ketersediaan
   Matriks 7 hari kini DIHITUNG dari data aktual: reservasi (store bersama)
   + kapasitas kamar + aturan manual + blokir iCal. Tidak ada lagi matriks
   contoh yang mati bulan; tanggal mengikuti hari ini.
   ========================================================================== */
(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var S = window.StaySyncStore;
  var $ = C.$;

  var STATES = ['Tersedia', 'Sebagian', 'Penuh', 'Diblokir'];
  var STATE_CLS = { 'Tersedia': 'cal__c--free', 'Sebagian': 'cal__c--part', 'Penuh': 'cal__c--full', 'Diblokir': 'cal__c--block' };

  /* 7 hari ke depan, berlabel lokal (ISO sebagai nilai data). */
  function dayOptions() {
    var t = S.todayISO();
    var out = [];
    for (var i = 0; i < 7; i += 1) {
      var iso = S.addDays(t, i);
      var d = new Date(iso + 'T00:00:00Z');
      out.push({
        value: iso,
        label: S.DAY_SHORT[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + S.MONTH_SHORT[d.getUTCMonth()]
      });
    }
    return out;
  }

  var DAYS = dayOptions();
  function dayLabel(iso) {
    var m = DAYS.filter(function (d) { return d.value === iso; })[0];
    if (m) return m.label;
    var d = new Date(iso + 'T00:00:00Z');
    return isNaN(d.getTime()) ? iso : S.DAY_SHORT[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + S.MONTH_SHORT[d.getUTCMonth()];
  }

  var icalBlocks = {};

  function renderMatrix(rules) {
    var grid = $('cal-grid');
    if (!grid) { return; }
    var res = S.load(S.RES_KEY, S.seedReservations());
    var rooms = S.load(S.ROOM_KEY, S.seedRooms());
    var m = S.availabilityMatrix(res, rules, icalBlocks, rooms, 7);

    grid.textContent = '';
    grid.appendChild(C.el('div', 'cal__h', 'Tipe'));

    m.days.forEach(function (iso, i) {
      var d = new Date(iso + 'T00:00:00Z');
      var h = C.el('div', 'cal__h' + (i === 0 ? ' cal__h--today' : ''));
      h.setAttribute('role', 'columnheader');
      var strong = document.createElement('strong');
      strong.textContent = String(d.getUTCDate());
      var span = document.createElement('span');
      span.textContent = S.DAY_SHORT[d.getUTCDay()];
      h.appendChild(strong);
      h.appendChild(span);
      grid.appendChild(h);
    });

    var LABEL = { 'Tersedia': 'Kosong', 'Penuh': 'Penuh', 'Diblokir': 'Blok' };

    m.types.forEach(function (type) {
      var rh = C.el('div', 'cal__room', type);
      rh.setAttribute('role', 'rowheader');
      grid.appendChild(rh);

      m.rows[type].forEach(function (cell, i) {
        var label = cell.state === 'Sebagian'
          ? cell.available + '/' + cell.capacity
          : (LABEL[cell.state] || cell.state);
        var btn = C.el('button', 'cal__c ' + (STATE_CLS[cell.state] || 'cal__c--free'), label);
        btn.type = 'button';
        btn.setAttribute('role', 'cell');
        var hari = dayLabel(m.days[i]);
        btn.title = type + ' \u00b7 ' + hari + (cell.note ? ' (' + cell.note + ')' : ' (klik untuk ubah)');
        btn.style.border = '0';
        btn.style.cursor = 'pointer';
        btn.addEventListener('click', function () {
          var match = rules.filter(function (o) {
            return o.roomType === type && o.day === m.days[i];
          })[0];
          if (match) {
            ctrl.openForm(match);
          } else {
            ctrl.openForm(null);
            $('f-room').value = type;
            $('f-day').value = m.days[i];
            $('f-avail').value = cell.available;
            $('f-cap').value = cell.capacity;
            $('f-state').value = cell.state;
          }
        });
        grid.appendChild(btn);
      });
    });
  }

  var ctrl = C.createTableCrud({
    key: S.RULE_KEY,
    seed: S.seedRules(),
    idPrefix: 'cb',
    tbodyId: 'cal-rows',
    emptyId: 'cal-empty',
    wrapId: 'cal-table-wrap',
    msgId: 'cal-msg',
    addBtnId: 'btn-add',
    resetBtnId: 'btn-reset',
    addTitle: 'Tambah Aturan / Blokir Tanggal',
    editTitle: 'Ubah Aturan / Blokir Tanggal',
    delTitle: 'Hapus Aturan Tanggal',
    fields: [
      { id: 'f-room', key: 'roomType', label: 'Tipe kamar', type: 'select', options: S.TYPES },
      { id: 'f-day', key: 'day', label: 'Tanggal', type: 'select', options: DAYS },
      { id: 'f-state', key: 'state', label: 'Status ketersediaan', type: 'select', options: STATES },
      { id: 'f-avail', key: 'available', label: 'Unit tersedia', type: 'number', min: 0, max: 50, defaultValue: 0 },
      { id: 'f-cap', key: 'capacity', label: 'Total unit', type: 'number', min: 1, max: 50, defaultValue: 6 },
      { id: 'f-note', key: 'note', label: 'Catatan', type: 'text', maxlength: 80, placeholder: 'Alasan blokir atau catatan' }
    ],
    validate: function (v) {
      var avail = Number(v.available);
      var cap = Number(v.capacity);
      if (!Number.isInteger(cap) || cap < 1) { return { e: 'Total unit minimal 1.', f: 'f-cap' }; }
      if (!Number.isInteger(avail) || avail < 0 || avail > cap) { return { e: 'Unit tersedia harus 0 sampai ' + cap + '.', f: 'f-avail' }; }
      return {
        ok: {
          roomType: v.roomType,
          day: v.day,
          state: v.state,
          available: avail,
          capacity: cap,
          note: (v.note || '').trim()
        }
      };
    },
    renderRow: function (r, h) {
      var tr = document.createElement('tr');
      h.cell(tr, r.roomType);
      h.cell(tr, dayLabel(r.day));
      var badgeMap = { 'Tersedia': 'success', 'Sebagian': 'warning', 'Penuh': 'danger', 'Diblokir': 'neutral' };
      h.badgeCell(tr, r.state, badgeMap[r.state] || 'neutral');
      h.cell(tr, r.available + ' / ' + r.capacity);
      h.cell(tr, r.note || '-');
      h.actionCell(tr, r.id);
      return tr;
    },
    onRender: function (all) {
      renderMatrix(all);
    },
    deleteConfirm: function (r) {
      return 'Hapus aturan ' + r.roomType + ' pada ' + dayLabel(r.day) + '?';
    }
  });

  /* Blokir iCal (modul ES) — matriks digabung setelah data siap. */
  import('./ical-store.js').then(function (m) {
    icalBlocks = m.blocksByRoomType();
    renderMatrix(ctrl.getItems());
  }).catch(function () { /* tanpa dukungan modul */ });
})();