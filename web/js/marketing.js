(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var $ = C.$;

  var PROMO_KEY = 'staysync.promotions.v1';
  var CAL_KEY = 'staysync.content-cal.v1';
  var DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  var PLATFORMS = ['Instagram', 'Facebook', 'TikTok', 'WhatsApp'];
  var STATUSES = ['Aktif', 'Terjadwal', 'Nonaktif'];
  var BADGE = { 'Aktif': 'success', 'Terjadwal': 'info', 'Nonaktif': 'neutral' };

  var SEED_PROMO = [
    { id: 'pr1', name: 'Diskon akhir pekan 10%', code: 'AKHIRPEKAN10', period: 'Jum–Min', status: 'Aktif' },
    { id: 'pr2', name: 'Paket menginap 3 malam', code: 'LONGSTAY', period: 'Sepanjang tahun', status: 'Aktif' },
    { id: 'pr3', name: 'Pesan lebih awal', code: 'AWAL15', period: '1 Des–31 Jan', status: 'Terjadwal' }
  ];

  var SEED_CAL = [
    { id: 'cc1', day: 'Sen', platform: 'Instagram', title: 'Foto kolam' },
    { id: 'cc2', day: 'Rab', platform: 'Facebook', title: 'Promo akhir pekan' },
    { id: 'cc3', day: 'Jum', platform: 'Instagram', title: 'Cerita tamu' }
  ];

  var calItems = C.load(CAL_KEY, SEED_CAL);

  function renderContentCal() {
    var wrap = $('content-week');
    wrap.textContent = '';
    DAYS.forEach(function (d) {
      var box = C.el('div', 'day stack');
      box.appendChild(C.el('strong', '', d));
      var dayPosts = calItems.filter(function (c) { return c.day === d; });
      dayPosts.forEach(function (post) {
        var row = C.el('div', 'stack');
        row.style.gap = '4px';
        row.appendChild(C.el('span', 'chip', post.platform));
        row.appendChild(C.el('span', '', post.title));
        var del = C.actionButton('Hapus', 'del-cal', post.id, 'btn--danger');
        row.appendChild(del);
        box.appendChild(row);
      });
      wrap.appendChild(box);
    });
  }

  $('content-week').addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-action="del-cal"]');
    if (!b) { return; }
    var id = b.getAttribute('data-id');
    calItems = calItems.filter(function (x) { return x.id !== id; });
    C.save(CAL_KEY, calItems);
    renderContentCal();
    $('mkt-msg').textContent = 'Konten terjadwal dihapus.';
  });

  var calDlg = C.ensureFormModal({
    dialogId: 'cal-content-dialog',
    formId: 'cal-content-form',
    titleId: 'cal-content-title',
    errorId: 'cal-content-err',
    cancelId: 'cal-content-cancel',
    title: 'Tambah Jadwal Konten',
    fields: [
      { id: 'ccf-day', key: 'day', label: 'Hari', type: 'select', options: DAYS },
      { id: 'ccf-plat', key: 'platform', label: 'Platform', type: 'select', options: PLATFORMS },
      { id: 'ccf-title', key: 'title', label: 'Judul / Topik konten', type: 'text', maxlength: 60 }
    ]
  });

  $('btn-add-content').addEventListener('click', function () {
    $('ccf-title').value = '';
    $('cal-content-err').textContent = '';
    C.openDialog(calDlg);
    $('ccf-title').focus();
  });
  $('cal-content-cancel').addEventListener('click', function () { C.closeDialog(calDlg); });
  $('cal-content-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var title = $('ccf-title').value.trim();
    if (!title) { $('cal-content-err').textContent = 'Judul konten wajib diisi.'; return; }
    calItems.push({ id: C.uid('cc'), day: $('ccf-day').value, platform: $('ccf-plat').value, title: title });
    C.save(CAL_KEY, calItems);
    renderContentCal();
    C.closeDialog(calDlg);
    $('mkt-msg').textContent = 'Konten "' + title + '" ditambahkan ke hari ' + $('ccf-day').value + '.';
  });

  C.createTableCrud({
    key: PROMO_KEY,
    seed: SEED_PROMO,
    idPrefix: 'pr',
    tbodyId: 'promo-rows',
    emptyId: 'promo-empty',
    wrapId: 'promo-table-wrap',
    msgId: 'mkt-msg',
    addBtnId: 'btn-add',
    resetBtnId: 'btn-reset',
    addTitle: 'Tambah Promosi',
    editTitle: 'Ubah Promosi',
    delTitle: 'Hapus Promosi',
    fields: [
      { id: 'pf-name', key: 'name', label: 'Nama promosi', type: 'text', maxlength: 60 },
      { id: 'pf-code', key: 'code', label: 'Kode promo', type: 'text', maxlength: 20 },
      { id: 'pf-period', key: 'period', label: 'Masa berlaku', type: 'text', maxlength: 40, defaultValue: 'Sepanjang tahun' },
      { id: 'pf-status', key: 'status', label: 'Status', type: 'select', options: STATUSES }
    ],
    validate: function (v) {
      var name = (v.name || '').trim();
      var code = (v.code || '').trim().toUpperCase();
      if (!name) { return { e: 'Nama promosi wajib diisi.', f: 'pf-name' }; }
      if (!code) { return { e: 'Kode promo wajib diisi.', f: 'pf-code' }; }
      return { ok: { name: name, code: code, period: (v.period || '').trim() || '-', status: v.status } };
    },
    renderRow: function (r, h) {
      var tr = document.createElement('tr');
      h.cell(tr, r.name);
      h.cell(tr, r.code);
      h.cell(tr, r.period);
      h.badgeCell(tr, r.status, BADGE[r.status] || 'neutral');
      h.actionCell(tr, r.id);
      return tr;
    },
    deleteConfirm: function (r) {
      return 'Hapus promosi ' + r.code + '?';
    }
  });

  $('btn-reset').addEventListener('click', function () {
    calItems = C.cloneList(SEED_CAL);
    C.save(CAL_KEY, calItems);
    renderContentCal();
  });

  renderContentCal();
})();
