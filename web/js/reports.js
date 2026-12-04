(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var $ = C.$;

  var KEY = 'staysync.reports.v1';
  var SEED = [
    { id: 'rp1', month: 'Jun 2026', revenue: 11000000, occupancy: 55, adr: 420000, revpar: 231000, note: 'Musim sepi' },
    { id: 'rp2', month: 'Jul 2026', revenue: 13000000, occupancy: 65, adr: 440000, revpar: 286000, note: 'Libur sekolah' },
    { id: 'rp3', month: 'Agu 2026', revenue: 17000000, occupancy: 78, adr: 470000, revpar: 366000, note: 'Lonjakan akhir pekan' },
    { id: 'rp4', month: 'Sep 2026', revenue: 14000000, occupancy: 68, adr: 455000, revpar: 309000, note: 'Normal' },
    { id: 'rp5', month: 'Okt 2026', revenue: 16000000, occupancy: 72, adr: 475000, revpar: 342000, note: 'Acara korporat' },
    { id: 'rp6', month: 'Nov 2026', revenue: 18500000, occupancy: 76, adr: 487000, revpar: 370000, note: 'Bulan berjalan' }
  ];

  var ctrl = C.createTableCrud({
    key: KEY,
    seed: SEED,
    idPrefix: 'rp',
    tbodyId: 'rep-rows',
    emptyId: 'rep-empty',
    wrapId: 'rep-table-wrap',
    msgId: 'rep-msg',
    addBtnId: 'btn-add',
    resetBtnId: 'btn-reset',
    addTitle: 'Tambah Laporan Bulanan',
    editTitle: 'Ubah Laporan Bulanan',
    delTitle: 'Hapus Laporan',
    fields: [
      { id: 'rpf-month', key: 'month', label: 'Periode bulan', type: 'text', maxlength: 20, placeholder: 'Misal: Des 2026' },
      { id: 'rpf-rev', key: 'revenue', label: 'Pendapatan (Rp)', type: 'number', min: 0, step: 100000, defaultValue: 18000000 },
      { id: 'rpf-occ', key: 'occupancy', label: 'Hunian (%)', type: 'number', min: 0, max: 100, defaultValue: 75 },
      { id: 'rpf-adr', key: 'adr', label: 'ADR (Rp)', type: 'number', min: 0, step: 1000, defaultValue: 480000 },
      { id: 'rpf-revpar', key: 'revpar', label: 'RevPAR (Rp)', type: 'number', min: 0, step: 1000, defaultValue: 360000 },
      { id: 'rpf-note', key: 'note', label: 'Catatan', type: 'text', maxlength: 80 }
    ],
    validate: function (v) {
      if (!(v.month || '').trim()) { return { e: 'Periode bulan wajib diisi.', f: 'rpf-month' }; }
      return {
        ok: {
          month: v.month.trim(),
          revenue: Number(v.revenue) || 0,
          occupancy: Number(v.occupancy) || 0,
          adr: Number(v.adr) || 0,
          revpar: Number(v.revpar) || 0,
          note: (v.note || '').trim()
        }
      };
    },
    renderRow: function (r, h) {
      var tr = document.createElement('tr');
      h.cell(tr, r.month);
      h.cell(tr, h.rupiah(r.revenue));
      h.cell(tr, r.occupancy + '%');
      h.cell(tr, h.rupiah(r.adr));
      h.cell(tr, h.rupiah(r.revpar));
      h.cell(tr, r.note || '-');
      h.actionCell(tr, r.id);
      return tr;
    },
    onRender: function (all) {
      var latest = all[all.length - 1] || { revenue: 0, occupancy: 0, adr: 0, revpar: 0 };
      $('st-rev').textContent = C.rupiah(latest.revenue);
      $('st-occ').textContent = latest.occupancy + '%';
      $('st-adr').textContent = C.rupiah(latest.adr);
      $('st-revpar').textContent = C.rupiah(latest.revpar);

      var chart = $('rep-chart');
      var labels = $('rep-labels');
      chart.textContent = '';
      labels.textContent = '';
      var maxRev = Math.max.apply(null, all.map(function (x) { return Number(x.revenue || 0); }).concat([1]));
      all.slice(-6).forEach(function (x) {
        var col = C.el('div', 'chart__col');
        col.style.height = Math.max(10, Math.round((Number(x.revenue || 0) / maxRev) * 100)) + '%';
        col.title = x.month + ': ' + C.rupiah(x.revenue);
        chart.appendChild(col);
        labels.appendChild(C.el('span', '', x.month.split(' ')[0]));
      });
    },
    deleteConfirm: function (r) {
      return 'Hapus laporan periode ' + r.month + '?';
    }
  });

  $('btn-export-csv').addEventListener('click', function () {
    var rows = [['Periode', 'Pendapatan', 'Hunian (%)', 'ADR', 'RevPAR', 'Catatan']];
    ctrl.getItems().forEach(function (r) {
      rows.push([r.month, r.revenue, r.occupancy, r.adr, r.revpar, (r.note || '').replace(/,/g, ';')]);
    });
    var csv = rows.map(function (r) { return r.join(','); }).join('\n');
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'laporan-staysync.csv';
    a.click();
    URL.revokeObjectURL(a.href);
    ctrl.say('File CSV laporan diunduh.');
  });
})();
