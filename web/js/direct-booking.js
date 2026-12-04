(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var $ = C.$;

  var RULES_KEY = 'staysync.booking-rules.v1';
  var RES_KEY = 'staysync.reservations.v1';
  var ROOM_PRICES = { 'Standard': 350000, 'Deluxe': 550000, 'Family Suite': 850000 };

  var SEED_RULES = [
    { id: 'br1', title: 'Kode promo', detail: 'AKHIRPEKAN10 · diskon 10% · Jum–Min' },
    { id: 'br2', title: 'Harga musiman', detail: 'Libur akhir tahun: +25% (20 Des–4 Jan)' },
    { id: 'br3', title: 'Minimal menginap', detail: '2 malam saat akhir pekan' },
    { id: 'br4', title: 'Pembatalan', detail: 'Gratis sampai 3 hari sebelum check-in' },
    { id: 'br5', title: 'Layanan tambahan', detail: 'Sarapan Rp35.000/orang · Antar-jemput Rp150.000' }
  ];

  function calcWidget() {
    var room = $('w-room').value;
    var ci = $('w1').value;
    var co = $('w2').value;
    var promo = ($('w4').value || '').trim().toUpperCase();
    var nights = 2;
    if (ci && co && co > ci) {
      nights = Math.max(1, Math.round((new Date(co) - new Date(ci)) / 86400000));
    }
    var base = (ROOM_PRICES[room] || 550000) * nights;
    var disc = promo === 'AKHIRPEKAN10' ? Math.round(base * 0.1) : 0;
    var total = base - disc;

    $('sum-label').textContent = room + ' × ' + nights + ' malam';
    $('sum-base').textContent = C.rupiah(base);
    $('sum-disc').textContent = '-' + C.rupiah(disc);
    $('sum-total').textContent = C.rupiah(total);
    return { room: room, ci: ci || '2026-11-28', co: co || '2026-11-30', total: total };
  }

  ['w-room', 'w1', 'w2', 'w4'].forEach(function (id) {
    $(id).addEventListener('input', calcWidget);
    $(id).addEventListener('change', calcWidget);
  });

  $('btn-book-now').addEventListener('click', function () {
    var guest = ($('w-guest').value || '').trim();
    if (!guest) {
      $('db-msg').textContent = 'Isi nama tamu terlebih dahulu pada widget pemesanan.';
      $('w-guest').focus();
      return;
    }
    var calc = calcWidget();
    var reservations = C.load(RES_KEY, []);
    reservations.unshift({
      id: C.uid('res'),
      guest: guest,
      roomType: calc.room,
      checkIn: calc.ci,
      checkOut: calc.co,
      source: 'Langsung',
      payment: 'Menunggu',
      status: 'Dikonfirmasi',
      total: calc.total
    });
    C.save(RES_KEY, reservations);
    $('w-guest').value = '';
    $('db-msg').textContent = 'Pemesanan langsung atas nama ' + guest + ' berhasil disimpan ke daftar Reservasi.';
  });

  var rulesCtrl = C.createTableCrud({
    key: RULES_KEY,
    seed: SEED_RULES,
    idPrefix: 'br',
    tbodyId: null,
    msgId: 'db-msg',
    addBtnId: 'btn-add-rule',
    resetBtnId: 'btn-reset',
    addTitle: 'Tambah Aturan Pemesanan',
    editTitle: 'Ubah Aturan Pemesanan',
    delTitle: 'Hapus Aturan Pemesanan',
    fields: [
      { id: 'rf-title', key: 'title', label: 'Judul aturan', type: 'text', maxlength: 50, placeholder: 'Misal: Kebijakan deposit' },
      { id: 'rf-detail', key: 'detail', label: 'Keterangan', type: 'text', maxlength: 140, placeholder: 'Detail aturan atau kode promo' }
    ],
    validate: function (v) {
      if (!(v.title || '').trim()) { return { e: 'Judul aturan wajib diisi.', f: 'rf-title' }; }
      if (!(v.detail || '').trim()) { return { e: 'Keterangan wajib diisi.', f: 'rf-detail' }; }
      return { ok: { title: v.title.trim(), detail: v.detail.trim() } };
    },
    renderRow: function () { return document.createElement('tr'); },
    onRender: function (all) {
      var grid = $('rules-grid');
      if (!grid) { return; }
      grid.textContent = '';
      all.forEach(function (r) {
        var card = C.el('section', 'card stack');
        card.appendChild(C.el('h3', '', r.title));
        card.appendChild(C.el('p', 'text-muted', r.detail));
        var act = C.el('div', 'row-actions');
        act.appendChild(C.actionButton('Ubah', 'edit-rule', r.id, ''));
        act.appendChild(C.actionButton('Hapus', 'del-rule', r.id, 'btn--danger'));
        card.appendChild(act);
        grid.appendChild(card);
      });
    }
  });

  $('rules-grid').addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-action]');
    if (!b) { return; }
    var id = b.getAttribute('data-id');
    var act = b.getAttribute('data-action');
    var list = rulesCtrl.getItems();
    var item = list.filter(function (x) { return x.id === id; })[0];
    if (!item) { return; }
    if (act === 'edit-rule') {
      rulesCtrl.openForm(item);
    } else if (act === 'del-rule') {
      rulesCtrl.setItems(list.filter(function (x) { return x.id !== id; }));
      rulesCtrl.say('Aturan "' + item.title + '" dihapus.');
    }
  });

  calcWidget();
})();
