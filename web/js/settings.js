(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var $ = C.$;

  var SET_KEY = 'staysync.settings.v1';
  var FAC_KEY = 'staysync.facilities.v1';

  var SEED_SET = {
    name: 'Villa Asri Ungaran',
    business: 'CV Asri Wisata',
    whatsapp: '0812-0000-0000',
    email: 'halo@villaasri.example',
    checkIn: '14:00',
    checkOut: '12:00',
    notifNew: true,
    notifCheckin: true
  };

  var SEED_FAC = [
    { id: 'fc1', name: 'Wi-Fi Gratis', detail: 'Tersedia di seluruh area properti' },
    { id: 'fc2', name: 'Parkir Luas', detail: 'Muat hingga 10 mobil tamu' },
    { id: 'fc3', name: 'Sarapan Pagi', detail: 'Disajikan pukul 07:00–10:00 WIB' }
  ];

  function loadSettings() {
    var s = C.loadObject(SET_KEY, SEED_SET);
    $('p1').value = s.name;
    $('p2').value = s.business;
    $('p3').value = s.whatsapp;
    $('p4').value = s.email;
    $('p5').value = s.checkIn;
    $('p6').value = s.checkOut;
    $('n1').checked = !!s.notifNew;
    $('n2').checked = !!s.notifCheckin;
  }

  $('btn-save-settings').addEventListener('click', function () {
    var name = $('p1').value.trim();
    if (!name) {
      $('set-msg').textContent = 'Nama properti wajib diisi.';
      $('p1').focus();
      return;
    }
    var next = {
      name: name,
      business: $('p2').value.trim(),
      whatsapp: $('p3').value.trim(),
      email: $('p4').value.trim(),
      checkIn: $('p5').value.trim() || '14:00',
      checkOut: $('p6').value.trim() || '12:00',
      notifNew: $('n1').checked,
      notifCheckin: $('n2').checked
    };
    C.save(SET_KEY, next);
    $('set-msg').textContent = 'Pengaturan properti "' + name + '" berhasil disimpan.';
  });

  C.createTableCrud({
    key: FAC_KEY,
    seed: SEED_FAC,
    idPrefix: 'fc',
    tbodyId: 'fac-rows',
    emptyId: 'fac-empty',
    wrapId: 'fac-table-wrap',
    msgId: 'set-msg',
    addBtnId: 'btn-add-fac',
    resetBtnId: 'btn-reset',
    addTitle: 'Tambah Fasilitas / Kebijakan',
    editTitle: 'Ubah Fasilitas / Kebijakan',
    delTitle: 'Hapus Fasilitas',
    fields: [
      { id: 'fcf-name', key: 'name', label: 'Nama fasilitas / kebijakan', type: 'text', maxlength: 50 },
      { id: 'fcf-detail', key: 'detail', label: 'Keterangan', type: 'text', maxlength: 100 }
    ],
    validate: function (v) {
      if (!(v.name || '').trim()) { return { e: 'Nama fasilitas wajib diisi.', f: 'fcf-name' }; }
      return { ok: { name: v.name.trim(), detail: (v.detail || '').trim() || '-' } };
    },
    renderRow: function (r, h) {
      var tr = document.createElement('tr');
      h.cell(tr, r.name);
      h.cell(tr, r.detail);
      h.actionCell(tr, r.id);
      return tr;
    },
    deleteConfirm: function (r) {
      return 'Hapus fasilitas "' + r.name + '"?';
    }
  });

  $('btn-reset').addEventListener('click', function () {
    C.save(SET_KEY, SEED_SET);
    loadSettings();
  });

  loadSettings();
})();
