(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var $ = C.$;

  var KEY = 'staysync.insights.v1';
  var SEED = [
    { id: 'in1', month: 'Jun', property: 'Villa Asri Ungaran', occupancy: 55, adr: 420000, revpar: 231000, bookings: 82, cancelRate: 8, repeatRate: 18, revenue: 11000000 },
    { id: 'in2', month: 'Jul', property: 'Villa Asri Ungaran', occupancy: 65, adr: 440000, revpar: 286000, bookings: 96, cancelRate: 7, repeatRate: 20, revenue: 13000000 },
    { id: 'in3', month: 'Agu', property: 'Villa Asri Ungaran', occupancy: 78, adr: 470000, revpar: 366000, bookings: 118, cancelRate: 5, repeatRate: 22, revenue: 17000000 },
    { id: 'in4', month: 'Sep', property: 'Villa Asri Ungaran', occupancy: 68, adr: 455000, revpar: 309000, bookings: 102, cancelRate: 6, repeatRate: 21, revenue: 14000000 },
    { id: 'in5', month: 'Okt', property: 'Villa Asri Ungaran', occupancy: 72, adr: 475000, revpar: 342000, bookings: 114, cancelRate: 6, repeatRate: 23, revenue: 16000000 },
    { id: 'in6', month: 'Nov', property: 'Villa Asri Ungaran', occupancy: 76, adr: 487000, revpar: 370000, bookings: 128, cancelRate: 6, repeatRate: 24, revenue: 18500000 }
  ];

  function renderChartAndKpis(list) {
    var latest = list[list.length - 1] || { occupancy: 0, adr: 0, revpar: 0, bookings: 0, cancelRate: 0, repeatRate: 0 };
    $('st-occ').textContent = latest.occupancy + '%';
    $('st-adr').textContent = C.rupiah(latest.adr);
    $('st-revpar').textContent = C.rupiah(latest.revpar);
    $('st-book').textContent = String(latest.bookings);
    $('st-cancel').textContent = latest.cancelRate + '%';
    $('st-repeat').textContent = latest.repeatRate + '%';

    var chart = $('insights-chart');
    var labels = $('insights-labels');
    chart.textContent = '';
    labels.textContent = '';
    var maxRev = Math.max.apply(null, list.map(function (x) { return Number(x.revenue || 0); }).concat([1]));
    list.slice(-6).forEach(function (x) {
      var col = C.el('div', 'chart__col');
      col.style.height = Math.max(10, Math.round((Number(x.revenue || 0) / maxRev) * 100)) + '%';
      col.title = x.month + ': ' + C.rupiah(x.revenue);
      chart.appendChild(col);
      labels.appendChild(C.el('span', '', x.month));
    });
  }

  var ctrl = C.createTableCrud({
    key: KEY,
    seed: SEED,
    idPrefix: 'in',
    tbodyId: 'ins-rows',
    emptyId: 'ins-empty',
    wrapId: 'ins-table-wrap',
    msgId: 'ins-msg',
    addBtnId: 'btn-add',
    resetBtnId: 'btn-reset',
    addTitle: 'Tambah Data Performa Bulanan',
    editTitle: 'Ubah Data Performa Bulanan',
    delTitle: 'Hapus Data Performa',
    fields: [
      { id: 'inf-month', key: 'month', label: 'Bulan', type: 'text', maxlength: 20, placeholder: 'Misal: Des' },
      { id: 'inf-prop', key: 'property', label: 'Properti', type: 'select', options: ['Villa Asri Ungaran', 'Semua properti'] },
      { id: 'inf-occ', key: 'occupancy', label: 'Hunian (%)', type: 'number', min: 0, max: 100, defaultValue: 75 },
      { id: 'inf-adr', key: 'adr', label: 'ADR (Rp)', type: 'number', min: 0, step: 1000, defaultValue: 480000 },
      { id: 'inf-revpar', key: 'revpar', label: 'RevPAR (Rp)', type: 'number', min: 0, step: 1000, defaultValue: 360000 },
      { id: 'inf-book', key: 'bookings', label: 'Total booking', type: 'number', min: 0, defaultValue: 120 },
      { id: 'inf-cancel', key: 'cancelRate', label: 'Pembatalan (%)', type: 'number', min: 0, max: 100, defaultValue: 5 },
      { id: 'inf-repeat', key: 'repeatRate', label: 'Tamu kembali (%)', type: 'number', min: 0, max: 100, defaultValue: 25 },
      { id: 'inf-rev', key: 'revenue', label: 'Pendapatan (Rp)', type: 'number', min: 0, step: 100000, defaultValue: 18000000 }
    ],
    validate: function (v) {
      if (!(v.month || '').trim()) { return { e: 'Nama bulan wajib diisi.', f: 'inf-month' }; }
      return {
        ok: {
          month: v.month.trim(),
          property: v.property,
          occupancy: Number(v.occupancy) || 0,
          adr: Number(v.adr) || 0,
          revpar: Number(v.revpar) || 0,
          bookings: Number(v.bookings) || 0,
          cancelRate: Number(v.cancelRate) || 0,
          repeatRate: Number(v.repeatRate) || 0,
          revenue: Number(v.revenue) || 0
        }
      };
    },
    filter: function (r) {
      var prop = $('p').value;
      if (prop && prop !== 'Semua properti' && r.property !== prop) { return false; }
      return true;
    },
    renderRow: function (r, h) {
      var tr = document.createElement('tr');
      h.cell(tr, r.month);
      h.cell(tr, r.property);
      h.cell(tr, r.occupancy + '%');
      h.cell(tr, h.rupiah(r.adr));
      h.cell(tr, String(r.bookings));
      h.cell(tr, h.rupiah(r.revenue));
      h.actionCell(tr, r.id);
      return tr;
    },
    onRender: function (all, filtered) {
      renderChartAndKpis(filtered.length ? filtered : all);
    },
    deleteConfirm: function (r) {
      return 'Hapus data performa bulan ' + r.month + '?';
    }
  });

  ['d', 'p'].forEach(function (id) {
    $(id).addEventListener('change', ctrl.render);
  });
})();
