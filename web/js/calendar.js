(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var $ = C.$;

  var KEY = 'staysync.calendar-blocks.v1';
  var TYPES = ['Standard', 'Deluxe', 'Family Suite'];
  var DAYS = ['Sen 23', 'Sel 24', 'Rab 25', 'Kam 26', 'Jum 27', 'Sab 28', 'Min 29'];
  var STATES = ['Tersedia', 'Sebagian', 'Penuh', 'Diblokir'];
  var STATE_CLS = { 'Tersedia': 'cal__c--free', 'Sebagian': 'cal__c--part', 'Penuh': 'cal__c--full', 'Diblokir': 'cal__c--block' };

  var SEED = [
    { id: 'cb1', roomType: 'Deluxe', day: 'Kam 26', available: 0, capacity: 6, state: 'Diblokir', note: 'Perawatan AC rutin' },
    { id: 'cb2', roomType: 'Standard', day: 'Jum 27', available: 0, capacity: 10, state: 'Penuh', note: 'Rombongan keluarga' },
    { id: 'cb3', roomType: 'Family Suite', day: 'Jum 27', available: 0, capacity: 4, state: 'Penuh', note: 'Akhir pekan penuh' }
  ];

  var DEFAULT_MATRIX = {
    'Standard': [
      { a: 6, c: 10, s: 'Sebagian' }, { a: 4, c: 10, s: 'Sebagian' }, { a: 9, c: 10, s: 'Tersedia' },
      { a: 8, c: 10, s: 'Tersedia' }, { a: 0, c: 10, s: 'Penuh' }, { a: 0, c: 10, s: 'Penuh' }, { a: 3, c: 10, s: 'Sebagian' }
    ],
    'Deluxe': [
      { a: 2, c: 6, s: 'Sebagian' }, { a: 5, c: 6, s: 'Tersedia' }, { a: 6, c: 6, s: 'Tersedia' },
      { a: 0, c: 6, s: 'Diblokir' }, { a: 0, c: 6, s: 'Penuh' }, { a: 1, c: 6, s: 'Sebagian' }, { a: 4, c: 6, s: 'Tersedia' }
    ],
    'Family Suite': [
      { a: 3, c: 4, s: 'Sebagian' }, { a: 4, c: 4, s: 'Tersedia' }, { a: 2, c: 4, s: 'Sebagian' },
      { a: 1, c: 4, s: 'Sebagian' }, { a: 0, c: 4, s: 'Penuh' }, { a: 2, c: 4, s: 'Sebagian' }, { a: 4, c: 4, s: 'Tersedia' }
    ]
  };

  function renderMatrix(overrides) {
    var grid = $('cal-grid');
    if (!grid) { return; }
    grid.textContent = '';

    grid.appendChild(C.el('div', 'cal__h', 'Tipe'));
    DAYS.forEach(function (d) {
      var h = C.el('div', 'cal__h', d);
      h.setAttribute('role', 'columnheader');
      grid.appendChild(h);
    });

    TYPES.forEach(function (type) {
      var rh = C.el('div', 'cal__room', type);
      rh.setAttribute('role', 'rowheader');
      grid.appendChild(rh);

      DAYS.forEach(function (day, idx) {
        var base = DEFAULT_MATRIX[type][idx];
        var match = overrides.filter(function (o) { return o.roomType === type && o.day === day; })[0];
        var state = match ? match.state : base.s;
        var avail = match ? Number(match.available) : base.a;
        var cap = match ? Number(match.capacity) : base.c;
        var label = state === 'Diblokir' ? 'Blok' : (avail + '/' + cap);

        var cell = C.el('button', 'cal__c ' + (STATE_CLS[state] || 'cal__c--free'), label);
        cell.type = 'button';
        cell.setAttribute('role', 'cell');
        cell.title = type + ' · ' + day + (match && match.note ? ' (' + match.note + ')' : ' (klik untuk ubah)');
        cell.style.border = '0';
        cell.style.cursor = 'pointer';
        cell.addEventListener('click', function () {
          if (match) {
            ctrl.openForm(match);
          } else {
            ctrl.openForm(null);
            $('f-room').value = type;
            $('f-day').value = day;
            $('f-avail').value = avail;
            $('f-cap').value = cap;
            $('f-state').value = state;
          }
        });
        grid.appendChild(cell);
      });
    });
  }

  var ctrl = C.createTableCrud({
    key: KEY,
    seed: SEED,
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
      { id: 'f-room', key: 'roomType', label: 'Tipe kamar', type: 'select', options: TYPES },
      { id: 'f-day', key: 'day', label: 'Hari', type: 'select', options: DAYS },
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
      h.cell(tr, r.day);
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
      return 'Hapus aturan ' + r.roomType + ' pada ' + r.day + '?';
    }
  });
})();
