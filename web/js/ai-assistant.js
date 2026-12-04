(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var $ = C.$;

  var KEY = 'staysync.ai-items.v1';
  var URGENCY = ['Tinggi', 'Sedang', 'Rendah'];
  var BADGE = { 'Tinggi': 'danger', 'Sedang': 'warning', 'Rendah': 'neutral' };

  var SEED = [
    {
      id: 'ai1', guest: 'Budi Santoso', topic: 'Check-in lebih awal', tone: 'Netral', urgency: 'Sedang',
      reply: 'Selamat pagi Pak Budi. Check-in resmi pukul 14.00. Kami cek apakah kamar bisa siap lebih awal.', used: false
    },
    {
      id: 'ai2', guest: 'Maya Putri', topic: 'Arah ke lokasi', tone: 'Netral', urgency: 'Rendah',
      reply: 'Halo Ibu Maya, Villa Asri Ungaran berjarak 5 menit dari Alun-alun Ungaran. Kami kirimkan titik peta ya.', used: false
    },
    {
      id: 'ai3', guest: 'Keluarga Wijaya', topic: 'Kamar untuk 6 orang', tone: 'Positif', urgency: 'Rendah',
      reply: 'Terima kasih atas minatnya! Kami sarankan 1 Family Suite + 1 Standard yang bersebelahan.', used: true
    }
  ];

  var selectedId = SEED[0].id;

  function renderSuggestion(all) {
    var item = all.filter(function (x) { return x.id === selectedId; })[0] || all[0];
    if (!item) {
      $('ai-reply-text').textContent = 'Belum ada saran balasan.';
      $('ai-reply-meta').textContent = '';
      return;
    }
    $('ai-reply-text').textContent = '"' + item.reply + '"';
    $('ai-reply-meta').textContent = item.used
      ? 'Status: Sudah digunakan untuk ' + item.guest
      : 'Belum diverifikasi. Klik "Gunakan saran" untuk menyalin/menandai.';
  }

  var ctrl = C.createTableCrud({
    key: KEY,
    seed: SEED,
    idPrefix: 'ai',
    tbodyId: 'ai-rows',
    emptyId: 'ai-empty',
    wrapId: 'ai-table-wrap',
    msgId: 'ai-msg',
    addBtnId: 'btn-add',
    resetBtnId: 'btn-reset',
    addTitle: 'Tambah Klasifikasi & Saran AI',
    editTitle: 'Ubah Klasifikasi & Saran AI',
    delTitle: 'Hapus Item AI',
    fields: [
      { id: 'af-guest', key: 'guest', label: 'Nama tamu', type: 'text', maxlength: 50 },
      { id: 'af-topic', key: 'topic', label: 'Topik pesan', type: 'text', maxlength: 60 },
      { id: 'af-tone', key: 'tone', label: 'Nada pesan', type: 'select', options: ['Positif', 'Netral', 'Komplain'] },
      { id: 'af-urg', key: 'urgency', label: 'Urgensi', type: 'select', options: URGENCY },
      { id: 'af-reply', key: 'reply', label: 'Saran balasan', type: 'textarea', rows: 3 }
    ],
    validate: function (v) {
      if (!(v.guest || '').trim()) { return { e: 'Nama tamu wajib diisi.', f: 'af-guest' }; }
      if (!(v.topic || '').trim()) { return { e: 'Topik wajib diisi.', f: 'af-topic' }; }
      if (!(v.reply || '').trim()) { return { e: 'Saran balasan wajib diisi.', f: 'af-reply' }; }
      return {
        ok: {
          guest: v.guest.trim(),
          topic: v.topic.trim(),
          tone: v.tone,
          urgency: v.urgency,
          reply: v.reply.trim(),
          used: false
        }
      };
    },
    renderRow: function (r, h) {
      var tr = document.createElement('tr');
      h.cell(tr, r.guest);
      h.cell(tr, r.topic);
      h.cell(tr, r.tone);
      h.badgeCell(tr, r.urgency, BADGE[r.urgency] || 'neutral');
      h.badgeCell(tr, r.used ? 'Digunakan' : 'Menunggu', r.used ? 'success' : 'neutral');
      h.actionCell(tr, r.id, [
        { label: 'Lihat', action: 'select', cls: '' },
        { label: 'Ubah', action: 'edit', cls: '' },
        { label: 'Hapus', action: 'delete', cls: 'btn--danger' }
      ]);
      return tr;
    },
    onAction: function (action, item, all) {
      if (action === 'select') {
        selectedId = item.id;
        renderSuggestion(all);
        return false;
      }
      return false;
    },
    onRender: function (all) {
      renderSuggestion(all);
    },
    deleteConfirm: function (r) {
      return 'Hapus saran AI untuk ' + r.guest + '?';
    }
  });

  $('btn-use-reply').addEventListener('click', function () {
    var list = ctrl.getItems();
    var item = list.filter(function (x) { return x.id === selectedId; })[0] || list[0];
    if (!item) { return; }
    item.used = true;
    ctrl.setItems(list);
    ctrl.say('Saran balasan untuk ' + item.guest + ' ditandai sudah digunakan.');
  });
})();
