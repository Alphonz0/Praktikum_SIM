(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var $ = C.$;

  var EXP_KEY = 'staysync.expenses.v1';
  var REC_KEY = 'staysync.reconciliations.v1';

  var SEED_EXP = [
    { id: 'ex1', category: 'Gaji staf', amount: 5500000, date: '2026-11-01', note: 'Gaji bulanan 5 staf' },
    { id: 'ex2', category: 'Komisi OTA', amount: 2220000, date: '2026-11-15', note: 'Komisi Booking.com & Agoda' },
    { id: 'ex3', category: 'Utilitas', amount: 1800000, date: '2026-11-10', note: 'Listrik, air, internet' },
    { id: 'ex4', category: 'Perawatan', amount: 900000, date: '2026-11-18', note: 'Servis AC & perlengkapan' }
  ];

  var SEED_REC = [
    { id: 'rc1', guest: 'Budi Santoso', billed: 1100000, received: 1100000 },
    { id: 'rc2', guest: 'Siti Rahmawati', billed: 700000, received: 350000 },
    { id: 'rc3', guest: 'Maya Putri', billed: 1650000, received: 0 }
  ];

  var expenses = C.load(EXP_KEY, SEED_EXP);

  function updateSummary(recs) {
    var totalBilled = recs.reduce(function (s, r) { return s + Number(r.billed || 0); }, 0) + 15050000;
    var totalReceived = recs.reduce(function (s, r) { return s + Number(r.received || 0); }, 0) + 14790000;
    var totalExp = expenses.reduce(function (s, e) { return s + Number(e.amount || 0); }, 0);
    var ar = Math.max(0, totalBilled - totalReceived);
    var profit = totalReceived - totalExp;

    $('st-rev').textContent = C.rupiah(totalBilled);
    $('st-cash').textContent = C.rupiah(totalReceived);
    $('st-ar').textContent = C.rupiah(ar);
    $('st-profit').textContent = C.rupiah(profit);
    $('exp-total-label').textContent = 'Total pengeluaran: ' + C.rupiah(totalExp);
  }

  function renderExpenses(recs) {
    var tbody = $('exp-rows');
    tbody.textContent = '';
    expenses.forEach(function (ex) {
      var tr = document.createElement('tr');
      C.cell(tr, ex.category);
      C.cell(tr, ex.date);
      C.cell(tr, ex.note || '-');
      C.cell(tr, C.rupiah(ex.amount));
      C.actionCell(tr, ex.id);
      tbody.appendChild(tr);
    });
    updateSummary(recs || recCtrl.getItems());
  }

  var expDlg = C.ensureFormModal({
    dialogId: 'exp-dialog',
    formId: 'exp-form',
    titleId: 'exp-dlg-title',
    errorId: 'exp-form-err',
    cancelId: 'exp-cancel',
    title: 'Tambah Pengeluaran',
    fields: [
      { id: 'ef-cat', key: 'category', label: 'Kategori', type: 'text', maxlength: 40, placeholder: 'Misal: Utilitas' },
      { id: 'ef-amt', key: 'amount', label: 'Jumlah (Rp)', type: 'number', min: 0, step: 10000, defaultValue: 250000 },
      { id: 'ef-date', key: 'date', label: 'Tanggal', type: 'date', defaultValue: '2026-11-23' },
      { id: 'ef-note', key: 'note', label: 'Catatan', type: 'text', maxlength: 80 }
    ]
  });

  var editingExpId = null;
  function openExpModal(ex) {
    editingExpId = ex ? ex.id : null;
    $('exp-dlg-title').textContent = ex ? 'Ubah Pengeluaran' : 'Tambah Pengeluaran';
    $('ef-cat').value = ex ? ex.category : '';
    $('ef-amt').value = ex ? ex.amount : 250000;
    $('ef-date').value = ex ? ex.date : '2026-11-23';
    $('ef-note').value = ex ? ex.note : '';
    $('exp-form-err').textContent = '';
    C.openDialog(expDlg);
    $('ef-cat').focus();
  }

  $('btn-add-exp').addEventListener('click', function () { openExpModal(null); });
  $('exp-cancel').addEventListener('click', function () { C.closeDialog(expDlg); });
  $('exp-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var cat = $('ef-cat').value.trim();
    var amt = Number($('ef-amt').value);
    if (!cat) { $('exp-form-err').textContent = 'Kategori wajib diisi.'; return; }
    if (isNaN(amt) || amt < 0) { $('exp-form-err').textContent = 'Jumlah tidak valid.'; return; }
    var data = { category: cat, amount: amt, date: $('ef-date').value || '2026-11-23', note: $('ef-note').value.trim() };
    if (editingExpId) {
      var target = expenses.filter(function (x) { return x.id === editingExpId; })[0];
      if (target) { Object.assign(target, data); }
      $('fin-msg').textContent = 'Pengeluaran "' + cat + '" diperbarui.';
    } else {
      expenses.unshift(Object.assign({ id: C.uid('ex') }, data));
      $('fin-msg').textContent = 'Pengeluaran "' + cat + '" ditambahkan.';
    }
    C.save(EXP_KEY, expenses);
    renderExpenses();
    C.closeDialog(expDlg);
  });

  $('exp-rows').addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-action]');
    if (!b) { return; }
    var id = b.getAttribute('data-id');
    var act = b.getAttribute('data-action');
    var ex = expenses.filter(function (x) { return x.id === id; })[0];
    if (!ex) { return; }
    if (act === 'edit') {
      openExpModal(ex);
    } else if (act === 'delete') {
      expenses = expenses.filter(function (x) { return x.id !== id; });
      C.save(EXP_KEY, expenses);
      renderExpenses();
      $('fin-msg').textContent = 'Pengeluaran "' + ex.category + '" dihapus.';
    }
  });

  var recCtrl = C.createTableCrud({
    key: REC_KEY,
    seed: SEED_REC,
    idPrefix: 'rc',
    tbodyId: 'rec-rows',
    emptyId: 'rec-empty',
    wrapId: 'rec-table-wrap',
    msgId: 'fin-msg',
    addBtnId: 'btn-add-rec',
    resetBtnId: 'btn-reset',
    addTitle: 'Tambah Rekonsiliasi',
    editTitle: 'Ubah Rekonsiliasi',
    delTitle: 'Hapus Rekonsiliasi',
    fields: [
      { id: 'rcf-guest', key: 'guest', label: 'Nama reservasi / tamu', type: 'text', maxlength: 60 },
      { id: 'rcf-billed', key: 'billed', label: 'Tagihan (Rp)', type: 'number', min: 0, step: 10000, defaultValue: 550000 },
      { id: 'rcf-rec', key: 'received', label: 'Diterima (Rp)', type: 'number', min: 0, step: 10000, defaultValue: 550000 }
    ],
    validate: function (v) {
      if (!(v.guest || '').trim()) { return { e: 'Nama tamu wajib diisi.', f: 'rcf-guest' }; }
      var billed = Number(v.billed);
      var received = Number(v.received);
      if (isNaN(billed) || billed < 0) { return { e: 'Tagihan tidak valid.', f: 'rcf-billed' }; }
      if (isNaN(received) || received < 0) { return { e: 'Nominal diterima tidak valid.', f: 'rcf-rec' }; }
      return { ok: { guest: v.guest.trim(), billed: billed, received: received } };
    },
    renderRow: function (r, h) {
      var diff = Math.max(0, Number(r.billed) - Number(r.received));
      var st = diff === 0 ? 'Cocok' : (Number(r.received) > 0 ? 'Menunggu pelunasan' : 'Belum dibayar');
      var badge = diff === 0 ? 'success' : (Number(r.received) > 0 ? 'warning' : 'danger');
      var tr = document.createElement('tr');
      h.cell(tr, r.guest);
      h.cell(tr, h.rupiah(r.billed));
      h.cell(tr, h.rupiah(r.received));
      h.cell(tr, h.rupiah(diff));
      h.badgeCell(tr, st, badge);
      h.actionCell(tr, r.id);
      return tr;
    },
    onRender: function (all) {
      renderExpenses(all);
    },
    deleteConfirm: function (r) {
      return 'Hapus rekonsiliasi ' + r.guest + '?';
    }
  });

  $('btn-reset').addEventListener('click', function () {
    expenses = C.cloneList(SEED_EXP);
    C.save(EXP_KEY, expenses);
    renderExpenses();
  });
})();
