(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var $ = C.$;

  var KEY = 'staysync.team.v1';
  var ROLES = ['Pemilik', 'Admin', 'Resepsionis', 'Staf reservasi', 'Housekeeping', 'Keuangan', 'Marketing'];
  var STATUSES = ['Aktif', 'Undangan terkirim', 'Nonaktif'];
  var BADGE = { 'Aktif': 'success', 'Undangan terkirim': 'warning', 'Nonaktif': 'neutral' };

  var SEED = [
    { id: 'tm1', name: 'Pak Joko', email: 'joko@villaasri.example', role: 'Pemilik', status: 'Aktif', lastActive: 'Hari ini, 08:10' },
    { id: 'tm2', name: 'Rina', email: 'rina@villaasri.example', role: 'Resepsionis', status: 'Aktif', lastActive: 'Hari ini, 09:46' },
    { id: 'tm3', name: 'Dewi', email: 'dewi@villaasri.example', role: 'Staf reservasi', status: 'Aktif', lastActive: 'Hari ini, 09:15' },
    { id: 'tm4', name: 'Sari', email: 'sari@villaasri.example', role: 'Housekeeping', status: 'Aktif', lastActive: 'Hari ini, 08:30' },
    { id: 'tm5', name: 'Bu Lestari', email: 'lestari@villaasri.example', role: 'Keuangan', status: 'Undangan terkirim', lastActive: '-' }
  ];

  C.createTableCrud({
    key: KEY,
    seed: SEED,
    idPrefix: 'tm',
    tbodyId: 'team-rows',
    emptyId: 'team-empty',
    wrapId: 'team-table-wrap',
    msgId: 'team-msg',
    addBtnId: 'btn-add',
    resetBtnId: 'btn-reset',
    addTitle: 'Undang Staf Baru',
    editTitle: 'Ubah Anggota Tim',
    delTitle: 'Hapus Anggota Tim',
    fields: [
      { id: 'tf-name', key: 'name', label: 'Nama staf', type: 'text', maxlength: 50 },
      { id: 'tf-email', key: 'email', label: 'Email', type: 'email', maxlength: 80 },
      { id: 'tf-role', key: 'role', label: 'Peran', type: 'select', options: ROLES },
      { id: 'tf-status', key: 'status', label: 'Status', type: 'select', options: STATUSES }
    ],
    validate: function (v) {
      if (!(v.name || '').trim()) { return { e: 'Nama staf wajib diisi.', f: 'tf-name' }; }
      if (!(v.email || '').trim()) { return { e: 'Email wajib diisi.', f: 'tf-email' }; }
      return {
        ok: {
          name: v.name.trim(),
          email: v.email.trim(),
          role: v.role,
          status: v.status,
          lastActive: v.status === 'Aktif' ? 'Baru saja' : '-'
        }
      };
    },
    renderRow: function (r, h) {
      var tr = document.createElement('tr');
      h.cell(tr, r.name);
      h.cell(tr, r.email || '-');
      h.cell(tr, r.role);
      h.badgeCell(tr, r.status, BADGE[r.status] || 'neutral');
      h.cell(tr, r.lastActive || '-');
      h.actionCell(tr, r.id);
      return tr;
    },
    onRender: function (all) {
      $('st-total').textContent = String(all.length);
      $('st-pending').textContent = String(all.filter(function (x) { return x.status === 'Undangan terkirim'; }).length);
      $('st-limit').textContent = all.length + ' dari 10';
    },
    deleteConfirm: function (r) {
      return 'Hapus ' + r.name + ' dari tim?';
    }
  });
})();
