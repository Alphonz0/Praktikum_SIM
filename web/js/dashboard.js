(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var $ = C.$;

  var KEY = 'staysync.reservations.v1';
  var TYPES = ['Standard', 'Deluxe', 'Family Suite'];
  var SOURCES = ['Booking.com', 'Agoda', 'Traveloka', 'Airbnb', 'Langsung'];
  var PAY_STATUS = ['Lunas', 'DP 50%', 'Belum bayar'];
  var RES_STATUS = ['Dikonfirmasi', 'Check-in hari ini', 'Check-out hari ini', 'Menunggu', 'Dibatalkan'];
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

  C.createTableCrud({
    key: KEY,
    seed: SEED,
    idPrefix: 'res',
    tbodyId: 'dash-res-rows',
    msgId: 'dash-res-msg',
    addBtnId: 'btn-dash-add',
    addTitle: 'Reservasi Baru',
    editTitle: 'Ubah Reservasi',
    delTitle: 'Hapus Reservasi',
    fields: [
      { id: 'df-guest', key: 'guest', label: 'Nama tamu', type: 'text', maxlength: 60 },
      { id: 'df-room', key: 'roomType', label: 'Tipe kamar', type: 'select', options: TYPES },
      { id: 'df-ci', key: 'checkIn', label: 'Check-in', type: 'date', defaultValue: '2026-11-23' },
      { id: 'df-co', key: 'checkOut', label: 'Check-out', type: 'date', defaultValue: '2026-11-25' },
      { id: 'df-src', key: 'source', label: 'Kanal', type: 'select', options: SOURCES },
      { id: 'df-pay', key: 'payment', label: 'Pembayaran', type: 'select', options: PAY_STATUS },
      { id: 'df-st', key: 'status', label: 'Status', type: 'select', options: RES_STATUS },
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
    renderRow: function (r, h) {
      var tr = document.createElement('tr');
      h.cell(tr, r.guest);
      h.cell(tr, r.roomType + ' (' + r.checkIn + ' – ' + r.checkOut + ')');
      h.cell(tr, r.source);
      h.badgeCell(tr, r.status, ST_BADGE[r.status] || 'neutral');
      h.actionCell(tr, r.id);
      return tr;
    },
    onRender: function (all) {
      var badge = $('dash-res-count');
      if (badge) { badge.textContent = all.length + ' total'; }
    },
    deleteConfirm: function (r) {
      return 'Hapus reservasi ' + r.guest + '?';
    }
  });
})();
