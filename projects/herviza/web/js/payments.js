(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var S = window.StaySyncStore;
  var $ = C.$;

  var KEY = S ? S.PAY_KEY : 'staysync.payments.v1';
  var METHODS = ['QRIS', 'Virtual Account', 'Transfer Bank', 'E-wallet', 'Kartu', 'Tautan Bayar'];
  var STATUSES = ['Berhasil', 'Menunggu', 'Gagal', 'Refund'];
  var BADGE = { 'Berhasil': 'success', 'Menunggu': 'warning', 'Gagal': 'danger', 'Refund': 'neutral' };

  var SEED = S ? S.seedPayments() : [
    { id: 'pay1', code: 'INV-1042', guest: 'Budi Santoso', method: 'QRIS', amount: 1100000, status: 'Berhasil' },
    { id: 'pay2', code: 'INV-1043', guest: 'Siti Rahmawati', method: 'Virtual Account', amount: 350000, status: 'Menunggu' },
    { id: 'pay3', code: 'INV-1044', guest: 'Maya Putri', method: 'Tautan Bayar', amount: 1650000, status: 'Gagal' }
  ];

  function syncReservationPayment(payItem) {
    if (!S || !payItem || payItem.status !== 'Berhasil') return;
    var resList = S.load(S.RES_KEY, S.seedReservations());
    var changed = false;
    var guestLower = String(payItem.guest || '').trim().toLowerCase();
    resList.forEach(function (r) {
      if ((payItem.reservationId && r.id === payItem.reservationId) ||
          (!payItem.reservationId && String(r.guest || '').trim().toLowerCase() === guestLower && r.payment !== 'Lunas')) {
        var nextPay = Number(payItem.amount) >= Number(r.total) ? 'Lunas' : 'DP 50%';
        if (r.payment !== nextPay) {
          r.payment = nextPay;
          changed = true;
        }
      }
    });
    if (changed) {
      S.save(S.RES_KEY, resList);
      S.pushRemote(S.RES_KEY, resList);
    }
  }

  C.createTableCrud({
    key: KEY,
    seed: SEED,
    idPrefix: 'pay',
    tbodyId: 'pay-rows',
    emptyId: 'pay-empty',
    wrapId: 'pay-table-wrap',
    msgId: 'pay-msg',
    addBtnId: 'btn-add',
    resetBtnId: 'btn-reset',
    addTitle: 'Catat Transaksi',
    editTitle: 'Ubah Transaksi',
    delTitle: 'Hapus Transaksi',
    fields: [
      { id: 'f-code', key: 'code', label: 'Kode faktur', type: 'text', maxlength: 20, placeholder: 'Misal: INV-1045' },
      { id: 'f-guest', key: 'guest', label: 'Nama tamu', type: 'text', maxlength: 60 },
      { id: 'f-method', key: 'method', label: 'Metode pembayaran', type: 'select', options: METHODS },
      { id: 'f-amount', key: 'amount', label: 'Jumlah (Rp)', type: 'number', min: 0, step: 10000, defaultValue: 500000 },
      { id: 'f-status', key: 'status', label: 'Status', type: 'select', options: STATUSES }
    ],
    validate: function (v) {
      var code = (v.code || '').trim();
      var guest = (v.guest || '').trim();
      var amount = Number(v.amount);
      if (!code) { return { e: 'Kode faktur wajib diisi.', f: 'f-code' }; }
      if (!guest) { return { e: 'Nama tamu wajib diisi.', f: 'f-guest' }; }
      if (isNaN(amount) || amount < 0) { return { e: 'Jumlah tidak valid.', f: 'f-amount' }; }
      var obj = {
        code: code, guest: guest, method: v.method, amount: amount, status: v.status,
        paidDate: v.status === 'Berhasil' && S ? S.todayISO() : ''
      };
      syncReservationPayment(obj);
      return { ok: obj };
    },
    renderRow: function (r, h) {
      var tr = document.createElement('tr');
      h.cell(tr, r.code);
      h.cell(tr, r.guest);
      h.cell(tr, r.method);
      h.cell(tr, h.rupiah(r.amount));
      h.badgeCell(tr, r.status, BADGE[r.status] || 'neutral');
      h.actionCell(tr, r.id);
      return tr;
    },
    onRender: function (all) {
      var ok = all.filter(function (x) { return x.status === 'Berhasil'; });
      var wait = all.filter(function (x) { return x.status === 'Menunggu'; });
      var fail = all.filter(function (x) { return x.status === 'Gagal' || x.status === 'Refund'; });
      var sum = function (arr) { return arr.reduce(function (s, x) { return s + Number(x.amount || 0); }, 0); };
      $('st-total').textContent = all.length;
      $('st-ok').textContent = ok.length;
      $('st-ok-amt').textContent = C.rupiah(sum(ok));
      $('st-wait').textContent = wait.length;
      $('st-wait-amt').textContent = C.rupiah(sum(wait));
      $('st-fail').textContent = fail.length;
    },
    deleteConfirm: function (r) {
      return 'Hapus transaksi ' + r.code + ' (' + r.guest + ')?';
    }
  });
})();
