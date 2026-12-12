(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var S = window.StaySyncStore;
  var $ = C.$;

  var PAY_BADGE = { 'Lunas': 'success', 'DP 50%': 'warning', 'Belum bayar': 'danger' };
  var ST_BADGE = {
    'Dikonfirmasi': 'neutral',
    'Check-in hari ini': 'info',
    'Check-out hari ini': 'warning',
    'Menunggu': 'neutral',
    'Dibatalkan': 'danger'
  };

  C.fillSelect($('st'), ['Semua status'].concat(S.RES_STATUS));
  C.fillSelect($('sr'), ['Semua sumber'].concat(S.SOURCES));

  var ctrl = C.createTableCrud({
    key: S.RES_KEY,
    seed: S.seedReservations(),
    idPrefix: 'res',
    tbodyId: 'res-rows',
    emptyId: 'res-empty',
    wrapId: 'res-table-wrap',
    msgId: 'res-msg',
    addBtnId: 'btn-add',
    resetBtnId: 'btn-reset',
    addTitle: 'Tambah Reservasi',
    editTitle: 'Ubah Reservasi',
    delTitle: 'Hapus Reservasi',
    fields: [
      { id: 'f-guest', key: 'guest', label: 'Nama tamu', type: 'text', maxlength: 60, placeholder: 'Nama lengkap tamu' },
      { id: 'f-room', key: 'roomType', label: 'Tipe kamar', type: 'select', options: S.TYPES },
      { id: 'f-checkin', key: 'checkIn', label: 'Tanggal check-in', type: 'date', defaultValue: S.todayISO() },
      { id: 'f-checkout', key: 'checkOut', label: 'Tanggal check-out', type: 'date', defaultValue: S.addDays(S.todayISO(), 2) },
      { id: 'f-source', key: 'source', label: 'Sumber pemesanan', type: 'select', options: S.SOURCES },
      { id: 'f-payment', key: 'payment', label: 'Status pembayaran', type: 'select', options: S.PAY_STATUS },
      { id: 'f-status', key: 'status', label: 'Status reservasi', type: 'select', options: S.RES_STATUS },
      { id: 'f-total', key: 'total', label: 'Total tagihan (Rp)', type: 'number', min: 0, step: 10000, defaultValue: 550000 },
      { id: 'f-promo', key: 'promoCode', label: 'Kode promo (opsional)', type: 'text', maxlength: 20, placeholder: 'Misal: AKHIRPEKAN10' }
    ],
    validate: function (v, editingId) {
      var guest = (v.guest || '').trim();
      if (!guest) { return { e: 'Nama tamu wajib diisi.', f: 'f-guest' }; }
      if (!v.checkIn) { return { e: 'Tanggal check-in wajib diisi.', f: 'f-checkin' }; }
      if (!v.checkOut || v.checkOut <= v.checkIn) { return { e: 'Tanggal check-out harus setelah check-in.', f: 'f-checkout' }; }
      var total = Number(v.total);
      if (isNaN(total) || total < 0) { return { e: 'Total tagihan tidak valid.', f: 'f-total' }; }
      var promoCode = String(v.promoCode || '').trim().toUpperCase();
      var discountAmount = 0;
      if (promoCode && !editingId && S.applyPromoCode) {
        var applied = S.applyPromoCode(promoCode, total, v.checkIn);
        if (!applied.valid) {
          return { e: 'Kode promo "' + promoCode + '" tidak aktif atau tidak ditemukan.', f: 'f-promo' };
        }
        discountAmount = applied.discount;
        total = applied.netTotal;
      }
      var obj = {
        guest: guest,
        roomType: v.roomType,
        checkIn: v.checkIn,
        checkOut: v.checkOut,
        source: v.source,
        payment: v.payment,
        status: v.status,
        total: total,
        promoCode: promoCode,
        discountAmount: discountAmount
      };
      if (S.syncGuestFromReservation) {
        S.syncGuestFromReservation(obj);
      }
      return { ok: obj };
    },
    filter: function (r) {
      var q = ($('q').value || '').trim().toLowerCase();
      var d = $('d').value;
      var st = $('st').value;
      var sr = $('sr').value;
      if (q && r.guest.toLowerCase().indexOf(q) < 0 && r.roomType.toLowerCase().indexOf(q) < 0) { return false; }
      if (d && r.checkIn !== d && r.checkOut !== d) { return false; }
      if (st && st !== 'Semua status' && r.status !== st) { return false; }
      if (sr && sr !== 'Semua sumber' && r.source !== sr) { return false; }
      return true;
    },
    renderRow: function (r, h) {
      var tr = document.createElement('tr');
      h.cell(tr, r.guest);
      h.cell(tr, r.roomType);
      h.cell(tr, r.checkIn);
      h.cell(tr, r.checkOut);
      h.cell(tr, r.source);
      h.badgeCell(tr, r.payment, PAY_BADGE[r.payment] || 'neutral');
      h.badgeCell(tr, r.status, ST_BADGE[r.status] || 'neutral');
      h.cell(tr, h.rupiah(r.total));
      h.actionCell(tr, r.id);
      return tr;
    },
    onRender: function (all) {
      $('st-active').textContent = all.filter(function (r) { return r.status !== 'Dibatalkan'; }).length;
      $('st-unpaid').textContent = all.filter(function (r) { return r.payment !== 'Lunas' && r.status !== 'Dibatalkan'; }).length;
      $('st-cancel').textContent = all.filter(function (r) { return r.status === 'Dibatalkan'; }).length;
    },
    deleteConfirm: function (r) {
      return 'Hapus reservasi atas nama ' + r.guest + '?';
    },
    onAddMsg: function (r) { return 'Reservasi ' + r.guest + ' ditambahkan.'; },
    onEditMsg: function (r) { return 'Reservasi ' + r.guest + ' diperbarui.'; },
    onDeleteMsg: function (r) { return 'Reservasi ' + r.guest + ' dihapus.'; }
  });

  ['q', 'd', 'st', 'sr'].forEach(function (id) {
    $(id).addEventListener('input', ctrl.render);
    $(id).addEventListener('change', ctrl.render);
  });
})();
