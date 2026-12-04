(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var $ = C.$;

  var KEY = 'staysync.guests.v1';
  var CATS = ['Tamu Baru', 'Tamu Kembali', 'VIP', 'Korporat'];
  var BADGE = { 'Tamu Baru': 'neutral', 'Tamu Kembali': 'info', 'VIP': 'success', 'Korporat': 'warning' };

  var SEED = [
    { id: 'g1', name: 'Budi Santoso', contact: '0812-****-3456', category: 'Tamu Kembali', stays: 3, spend: 3300000, tag: 'lantai bawah', history: '23–25 Nov 2026 · Deluxe · Booking.com\nMar 2026 · Deluxe · Langsung' },
    { id: 'g2', name: 'Siti Rahmawati', contact: '0857-****-1209', category: 'Tamu Baru', stays: 1, spend: 700000, tag: '', history: '24–26 Nov 2026 · Standard · Agoda' },
    { id: 'g3', name: 'PT Maju Jaya', contact: '021-****-880', category: 'Korporat', stays: 8, spend: 12800000, tag: 'faktur bulanan', history: 'Langganan kunjungan dinas bulanan' }
  ];

  var selectedId = SEED[0].id;

  function renderProfile(all) {
    var g = all.filter(function (x) { return x.id === selectedId; })[0] || all[0];
    if (!g) {
      $('guest-profile-name').textContent = 'Profil Tamu';
      $('guest-timeline').textContent = '';
      return;
    }
    $('guest-profile-name').textContent = 'Profil: ' + g.name + ' (' + g.category + ')';
    var ol = $('guest-timeline');
    ol.textContent = '';
    var lines = (g.history || 'Belum ada riwayat menginap.').split('\n').filter(Boolean);
    lines.forEach(function (ln) {
      ol.appendChild(C.el('li', '', ln));
    });
  }

  var ctrl = C.createTableCrud({
    key: KEY,
    seed: SEED,
    idPrefix: 'g',
    tbodyId: 'crm-rows',
    emptyId: 'crm-empty',
    wrapId: 'crm-table-wrap',
    msgId: 'crm-msg',
    addBtnId: 'btn-add',
    resetBtnId: 'btn-reset',
    addTitle: 'Tambah Tamu',
    editTitle: 'Ubah Data Tamu',
    delTitle: 'Hapus Tamu',
    fields: [
      { id: 'gf-name', key: 'name', label: 'Nama tamu / perusahaan', type: 'text', maxlength: 60 },
      { id: 'gf-contact', key: 'contact', label: 'Kontak (Telepon/Email)', type: 'text', maxlength: 40 },
      { id: 'gf-cat', key: 'category', label: 'Kategori', type: 'select', options: CATS },
      { id: 'gf-stays', key: 'stays', label: 'Jumlah menginap', type: 'number', min: 0, max: 500, defaultValue: 1 },
      { id: 'gf-spend', key: 'spend', label: 'Total belanja (Rp)', type: 'number', min: 0, step: 50000, defaultValue: 500000 },
      { id: 'gf-tag', key: 'tag', label: 'Tag / Preferensi', type: 'text', maxlength: 40, placeholder: 'Misal: lantai bawah' },
      { id: 'gf-history', key: 'history', label: 'Riwayat menginap (1 baris per menginap)', type: 'textarea', rows: 3 }
    ],
    validate: function (v) {
      if (!(v.name || '').trim()) { return { e: 'Nama tamu wajib diisi.', f: 'gf-name' }; }
      if (!(v.contact || '').trim()) { return { e: 'Kontak wajib diisi.', f: 'gf-contact' }; }
      var stays = Number(v.stays);
      var spend = Number(v.spend);
      if (isNaN(stays) || stays < 0) { return { e: 'Jumlah menginap tidak valid.', f: 'gf-stays' }; }
      if (isNaN(spend) || spend < 0) { return { e: 'Total belanja tidak valid.', f: 'gf-spend' }; }
      return {
        ok: {
          name: v.name.trim(),
          contact: v.contact.trim(),
          category: v.category,
          stays: stays,
          spend: spend,
          tag: (v.tag || '').trim(),
          history: (v.history || '').trim()
        }
      };
    },
    renderRow: function (r, h) {
      var tr = document.createElement('tr');
      h.cell(tr, r.name);
      h.cell(tr, r.contact);
      h.badgeCell(tr, r.category, BADGE[r.category] || 'neutral');
      h.cell(tr, String(r.stays));
      h.cell(tr, h.rupiah(r.spend));
      if (r.tag) { h.badgeCell(tr, r.tag, 'neutral'); } else { h.cell(tr, '-'); }
      h.actionCell(tr, r.id, [
        { label: 'Profil', action: 'view', cls: '' },
        { label: 'Ubah', action: 'edit', cls: '' },
        { label: 'Hapus', action: 'delete', cls: 'btn--danger' }
      ]);
      return tr;
    },
    onAction: function (action, item, all) {
      if (action === 'view') {
        selectedId = item.id;
        renderProfile(all);
        return false;
      }
      return false;
    },
    onRender: function (all) {
      $('st-new').textContent = all.filter(function (x) { return x.category === 'Tamu Baru'; }).length;
      $('st-ret').textContent = all.filter(function (x) { return x.category === 'Tamu Kembali'; }).length;
      $('st-vip').textContent = all.filter(function (x) { return x.category === 'VIP'; }).length;
      $('st-corp').textContent = all.filter(function (x) { return x.category === 'Korporat'; }).length;
      $('st-total').textContent = all.length;
      renderProfile(all);
    },
    deleteConfirm: function (r) {
      return 'Hapus data tamu ' + r.name + '?';
    }
  });
})();
