(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var $ = C.$;

  var KEY = 'staysync.reservations.v1';
  var TYPES = ['Standard', 'Deluxe', 'Family Suite'];
  var SOURCES = ['Booking.com', 'Agoda', 'Traveloka', 'Airbnb', 'Langsung'];
  var PAY_STATUS = ['Lunas', 'DP 50%', 'Belum bayar'];
  var RES_STATUS = ['Dikonfirmasi', 'Check-in hari ini', 'Check-out hari ini', 'Menunggu', 'Dibatalkan'];

  var PAY_BADGE = { 'Lunas': 'success', 'DP 50%': 'warning', 'Belum bayar': 'danger' };
  var ST_BADGE = {
    'Dikonfirmasi': 'neutral',
    'Check-in hari ini': 'info',
    'Check-out hari ini': 'warning',
    'Menunggu': 'neutral',
    'Dibatalkan': 'danger'
  };

  var SEED = [
    { id: 'res1', guest: 'Budi Santoso', roomType: 'Deluxe', checkIn: '2026-11-23', checkOut: '2026-11-25', source: 'Booking.com', payment: 'Lunas', status: 'Check-in hari ini', total: 1100000 },
    { id: 'res2', guest: 'Siti Rahmawati', roomType: 'Standard', checkIn: '2026-11-24', checkOut: '2026-11-26', source: 'Agoda', payment: 'DP 50%', status: 'Dikonfirmasi', total: 700000 },
    { id: 'res3', guest: 'Andi Pratama', roomType: 'Family Suite', checkIn: '2026-11-22', checkOut: '2026-11-23', source: 'Langsung', payment: 'Lunas', status: 'Check-out hari ini', total: 850000 },
    { id: 'res4', guest: 'Maya Putri', roomType: 'Deluxe', checkIn: '2026-11-27', checkOut: '2026-11-30', source: 'Traveloka', payment: 'Belum bayar', status: 'Menunggu', total: 1650000 }
  ];

  C.fillSelect($('st'), ['Semua status'].concat(RES_STATUS));
  C.fillSelect($('sr'), ['Semua sumber'].concat(SOURCES));

  var ctrl = C.createTableCrud({
    key: KEY,
    seed: SEED,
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
      { id: 'f-room', key: 'roomType', label: 'Tipe kamar', type: 'select', options: TYPES },
      { id: 'f-checkin', key: 'checkIn', label: 'Tanggal check-in', type: 'date', defaultValue: '2026-11-23' },
      { id: 'f-checkout', key: 'checkOut', label: 'Tanggal check-out', type: 'date', defaultValue: '2026-11-25' },
      { id: 'f-source', key: 'source', label: 'Sumber pemesanan', type: 'select', options: SOURCES },
      { id: 'f-payment', key: 'payment', label: 'Status pembayaran', type: 'select', options: PAY_STATUS },
      { id: 'f-status', key: 'status', label: 'Status reservasi', type: 'select', options: RES_STATUS },
      { id: 'f-total', key: 'total', label: 'Total tagihan (Rp)', type: 'number', min: 0, step: 10000, defaultValue: 550000 }
    ],
    validate: function (v) {
      var guest = (v.guest || '').trim();
      if (!guest) { return { e: 'Nama tamu wajib diisi.', f: 'f-guest' }; }
      if (!v.checkIn) { return { e: 'Tanggal check-in wajib diisi.', f: 'f-checkin' }; }
      if (!v.checkOut || v.checkOut <= v.checkIn) { return { e: 'Tanggal check-out harus setelah check-in.', f: 'f-checkout' }; }
      var total = Number(v.total);
      if (isNaN(total) || total < 0) { return { e: 'Total tagihan tidak valid.', f: 'f-total' }; }
      return {
        ok: {
          guest: guest,
          roomType: v.roomType,
          checkIn: v.checkIn,
          checkOut: v.checkOut,
          source: v.source,
          payment: v.payment,
          status: v.status,
          total: total
        }
      };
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
