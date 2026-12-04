(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var $ = C.$;

  var ROOM_KEY = 'staysync.hk-rooms.v1';
  var TASK_KEY = 'staysync.hk-tasks.v1';
  var CHECK_KEY = 'staysync.hk-checklist.v1';
  var MAINT_KEY = 'staysync.hk-maintenance.v1';

  var ROOM_STATES = ['Tersedia', 'Terisi', 'Kotor', 'Dibersihkan', 'Diperiksa', 'Perawatan'];
  var ROOM_CLS = {
    'Tersedia': 'rt--ok', 'Terisi': 'rt--occ', 'Kotor': 'rt--dirty',
    'Dibersihkan': 'rt--clean', 'Diperiksa': 'rt--insp', 'Perawatan': 'rt--mnt'
  };

  var SEED_ROOMS = [
    { num: '101', status: 'Tersedia' }, { num: '102', status: 'Terisi' }, { num: '103', status: 'Kotor' },
    { num: '104', status: 'Dibersihkan' }, { num: '105', status: 'Diperiksa' }, { num: '106', status: 'Terisi' },
    { num: '201', status: 'Tersedia' }, { num: '202', status: 'Perawatan' }, { num: '203', status: 'Kotor' },
    { num: '204', status: 'Terisi' }, { num: '301', status: 'Tersedia' }, { num: '302', status: 'Dibersihkan' }
  ];

  var COLS = ['Belum dikerjakan', 'Sedang dikerjakan', 'Perlu diperiksa', 'Selesai'];
  var PRIO_CLS = { 'Tinggi': 'task--high', 'Sedang': 'task--mid', 'Rendah': 'task--low' };
  var SEED_TASKS = [
    { id: 't1', title: 'Bersihkan kamar 103', staff: 'Sari', deadline: 'sebelum 14:00', prio: 'Tinggi', col: 'Belum dikerjakan' },
    { id: 't2', title: 'Bersihkan kamar 203', staff: 'Sari', deadline: 'sebelum 16:00', prio: 'Sedang', col: 'Belum dikerjakan' },
    { id: 't3', title: 'Bersihkan kamar 104', staff: 'Wati', deadline: 'sebelum 13:00', prio: 'Tinggi', col: 'Sedang dikerjakan' },
    { id: 't4', title: 'Ganti seprai kamar 302', staff: 'Wati', deadline: 'hari ini', prio: 'Rendah', col: 'Sedang dikerjakan' },
    { id: 't5', title: 'Periksa kamar 105', staff: 'Rina', deadline: 'sebelum 12:00', prio: 'Sedang', col: 'Perlu diperiksa' },
    { id: 't6', title: 'Bersihkan kamar 101', staff: 'Sari', deadline: '08:30', prio: 'Rendah', col: 'Selesai' },
    { id: 't7', title: 'Isi ulang perlengkapan mandi', staff: 'Wati', deadline: '09:15', prio: 'Rendah', col: 'Selesai' }
  ];

  var SEED_CHECK = [
    { id: 'c0', text: 'Cek kamar check-out hari ini', done: true },
    { id: 'c1', text: 'Siapkan kamar check-in hari ini', done: true },
    { id: 'c2', text: 'Periksa stok handuk dan sabun', done: false },
    { id: 'c3', text: 'Cek lampu dan AC area umum', done: false }
  ];

  var MAINT_ST = ['Menunggu', 'Dalam perbaikan', 'Selesai'];
  var MAINT_BADGE = { 'Menunggu': 'neutral', 'Dalam perbaikan': 'warning', 'Selesai': 'success' };
  var SEED_MAINT = [
    { id: 'm1', room: '202', issue: 'AC bocor', staff: 'Pak Hadi', status: 'Dalam perbaikan', cost: 350000 },
    { id: 'm2', room: '203', issue: 'Keran wastafel macet', staff: 'Pak Hadi', status: 'Menunggu', cost: 120000 },
    { id: 'm3', room: 'Area umum', issue: 'Lampu taman mati', staff: 'Pak Hadi', status: 'Selesai', cost: 80000 }
  ];

  var hkRooms = C.load(ROOM_KEY, SEED_ROOMS);
  var tasks = C.load(TASK_KEY, SEED_TASKS);
  var checks = C.load(CHECK_KEY, SEED_CHECK);

  function renderRooms() {
    var grid = $('hk-rooms-grid');
    if (!grid) { return; }
    grid.textContent = '';
    var counts = {};
    ROOM_STATES.forEach(function (s) { counts[s] = 0; });

    hkRooms.forEach(function (rm, idx) {
      counts[rm.status] = (counts[rm.status] || 0) + 1;
      var tile = C.el('button', 'rt ' + (ROOM_CLS[rm.status] || 'rt--ok'));
      tile.type = 'button';
      tile.style.border = '0';
      tile.style.cursor = 'pointer';
      tile.title = 'Klik untuk ubah status kamar ' + rm.num;
      tile.appendChild(C.el('strong', '', rm.num));
      tile.appendChild(C.el('span', '', rm.status));
      tile.addEventListener('click', function () {
        var nextIdx = (ROOM_STATES.indexOf(rm.status) + 1) % ROOM_STATES.length;
        hkRooms[idx].status = ROOM_STATES[nextIdx];
        C.save(ROOM_KEY, hkRooms);
        renderRooms();
        $('hk-msg').textContent = 'Status kamar ' + rm.num + ' diubah ke ' + hkRooms[idx].status + '.';
      });
      grid.appendChild(tile);
    });

    $('st-ok').textContent = counts['Tersedia'];
    $('st-occ').textContent = counts['Terisi'];
    $('st-dirty').textContent = counts['Kotor'];
    $('st-clean').textContent = counts['Dibersihkan'];
    $('st-insp').textContent = counts['Diperiksa'];
    $('st-mnt').textContent = counts['Perawatan'];
  }

  function renderKanban() {
    var board = $('hk-kanban');
    if (!board) { return; }
    board.textContent = '';
    COLS.forEach(function (colName) {
      var sec = C.el('section', 'kcol');
      sec.setAttribute('aria-label', colName);
      var colTasks = tasks.filter(function (t) { return t.col === colName; });

      var h3 = C.el('h3', '', colName + ' ');
      h3.appendChild(C.el('span', 'chip', String(colTasks.length)));
      sec.appendChild(h3);

      colTasks.forEach(function (t) {
        var card = C.el('div', 'task ' + (PRIO_CLS[t.prio] || 'task--low'));
        card.appendChild(C.el('strong', '', t.title));
        card.appendChild(C.el('span', 'text-muted', t.staff + ' · ' + t.deadline));
        var row = C.el('div', 'row-actions');
        row.style.marginTop = '8px';
        var colIdx = COLS.indexOf(t.col);
        if (colIdx < COLS.length - 1) {
          var adv = C.actionButton('Lanjut', 'advance', t.id, '');
          row.appendChild(adv);
        }
        row.appendChild(C.actionButton('Ubah', 'edit-task', t.id, ''));
        row.appendChild(C.actionButton('Hapus', 'del-task', t.id, 'btn--danger'));
        card.appendChild(row);
        sec.appendChild(card);
      });

      board.appendChild(sec);
    });
  }

  var taskDlg = C.ensureFormModal({
    dialogId: 'task-dialog',
    formId: 'task-form',
    titleId: 'task-dlg-title',
    errorId: 'task-form-err',
    cancelId: 'task-cancel',
    title: 'Tambah Tugas Housekeeping',
    fields: [
      { id: 'tf-title', key: 'title', label: 'Tugas', type: 'text', maxlength: 80, placeholder: 'Misal: Bersihkan kamar 103' },
      { id: 'tf-staff', key: 'staff', label: 'Petugas', type: 'text', maxlength: 40, defaultValue: 'Sari' },
      { id: 'tf-deadline', key: 'deadline', label: 'Batas waktu', type: 'text', maxlength: 40, defaultValue: 'sebelum 14:00' },
      { id: 'tf-prio', key: 'prio', label: 'Prioritas', type: 'select', options: ['Tinggi', 'Sedang', 'Rendah'] },
      { id: 'tf-col', key: 'col', label: 'Kolom status', type: 'select', options: COLS }
    ]
  });

  var editingTaskId = null;
  function openTaskModal(task) {
    editingTaskId = task ? task.id : null;
    $('task-dlg-title').textContent = task ? 'Ubah Tugas' : 'Tambah Tugas Housekeeping';
    $('tf-title').value = task ? task.title : '';
    $('tf-staff').value = task ? task.staff : 'Sari';
    $('tf-deadline').value = task ? task.deadline : 'sebelum 14:00';
    $('tf-prio').value = task ? task.prio : 'Sedang';
    $('tf-col').value = task ? task.col : COLS[0];
    $('task-form-err').textContent = '';
    C.openDialog(taskDlg);
    $('tf-title').focus();
  }

  $('task-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var title = $('tf-title').value.trim();
    var staff = $('tf-staff').value.trim();
    if (!title) { $('task-form-err').textContent = 'Judul tugas wajib diisi.'; $('tf-title').focus(); return; }
    if (!staff) { $('task-form-err').textContent = 'Nama petugas wajib diisi.'; $('tf-staff').focus(); return; }
    var data = {
      title: title,
      staff: staff,
      deadline: $('tf-deadline').value.trim() || 'hari ini',
      prio: $('tf-prio').value,
      col: $('tf-col').value
    };
    if (editingTaskId) {
      var target = tasks.filter(function (t) { return t.id === editingTaskId; })[0];
      if (target) { Object.assign(target, data); }
      $('hk-msg').textContent = 'Tugas "' + title + '" diperbarui.';
    } else {
      tasks.unshift(Object.assign({ id: C.uid('t') }, data));
      $('hk-msg').textContent = 'Tugas "' + title + '" ditambahkan.';
    }
    C.save(TASK_KEY, tasks);
    renderKanban();
    C.closeDialog(taskDlg);
  });

  $('task-cancel').addEventListener('click', function () { C.closeDialog(taskDlg); });
  $('btn-add-task').addEventListener('click', function () { openTaskModal(null); });

  $('hk-kanban').addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-action]');
    if (!b) { return; }
    var id = b.getAttribute('data-id');
    var act = b.getAttribute('data-action');
    var t = tasks.filter(function (x) { return x.id === id; })[0];
    if (!t) { return; }
    if (act === 'advance') {
      var idx = COLS.indexOf(t.col);
      if (idx < COLS.length - 1) { t.col = COLS[idx + 1]; }
      C.save(TASK_KEY, tasks);
      renderKanban();
      $('hk-msg').textContent = 'Tugas "' + t.title + '" dipindah ke ' + t.col + '.';
    } else if (act === 'edit-task') {
      openTaskModal(t);
    } else if (act === 'del-task') {
      tasks = tasks.filter(function (x) { return x.id !== id; });
      C.save(TASK_KEY, tasks);
      renderKanban();
      $('hk-msg').textContent = 'Tugas "' + t.title + '" dihapus.';
    }
  });

  function renderChecklist() {
    var ul = $('hk-checklist');
    if (!ul) { return; }
    ul.textContent = '';
    checks.forEach(function (c, idx) {
      var li = document.createElement('li');
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.id = c.id;
      cb.checked = !!c.done;
      cb.addEventListener('change', function () {
        checks[idx].done = cb.checked;
        C.save(CHECK_KEY, checks);
      });
      var lbl = document.createElement('label');
      lbl.setAttribute('for', c.id);
      lbl.textContent = c.text;
      lbl.style.flex = '1';
      var del = C.actionButton('Hapus', 'del-check', c.id, 'btn--danger');
      del.addEventListener('click', function () {
        checks = checks.filter(function (x) { return x.id !== c.id; });
        C.save(CHECK_KEY, checks);
        renderChecklist();
      });
      li.appendChild(cb);
      li.appendChild(lbl);
      li.appendChild(del);
      ul.appendChild(li);
    });
  }

  $('btn-add-check').addEventListener('click', function () {
    var inp = $('new-check-input');
    var txt = (inp.value || '').trim();
    if (!txt) { return; }
    checks.push({ id: C.uid('chk'), text: txt, done: false });
    inp.value = '';
    C.save(CHECK_KEY, checks);
    renderChecklist();
  });

  C.createTableCrud({
    key: MAINT_KEY,
    seed: SEED_MAINT,
    idPrefix: 'm',
    tbodyId: 'maint-rows',
    emptyId: 'maint-empty',
    wrapId: 'maint-table-wrap',
    msgId: 'hk-msg',
    addBtnId: 'btn-add-maint',
    resetBtnId: 'btn-reset',
    addTitle: 'Tambah Permintaan Perawatan',
    editTitle: 'Ubah Permintaan Perawatan',
    delTitle: 'Hapus Permintaan Perawatan',
    fields: [
      { id: 'mf-room', key: 'room', label: 'Kamar / Area', type: 'text', maxlength: 30, placeholder: 'Misal: 202 atau Area umum' },
      { id: 'mf-issue', key: 'issue', label: 'Masalah', type: 'text', maxlength: 80, placeholder: 'Deskripsi singkat masalah' },
      { id: 'mf-staff', key: 'staff', label: 'Petugas', type: 'text', maxlength: 40, defaultValue: 'Pak Hadi' },
      { id: 'mf-status', key: 'status', label: 'Status', type: 'select', options: MAINT_ST },
      { id: 'mf-cost', key: 'cost', label: 'Perkiraan biaya (Rp)', type: 'number', min: 0, step: 10000, defaultValue: 100000 }
    ],
    validate: function (v) {
      if (!(v.room || '').trim()) { return { e: 'Kamar/area wajib diisi.', f: 'mf-room' }; }
      if (!(v.issue || '').trim()) { return { e: 'Deskripsi masalah wajib diisi.', f: 'mf-issue' }; }
      var cost = Number(v.cost);
      if (isNaN(cost) || cost < 0) { return { e: 'Biaya tidak valid.', f: 'mf-cost' }; }
      return {
        ok: {
          room: v.room.trim(),
          issue: v.issue.trim(),
          staff: (v.staff || '').trim() || 'Pak Hadi',
          status: v.status,
          cost: cost
        }
      };
    },
    renderRow: function (r, h) {
      var tr = document.createElement('tr');
      h.cell(tr, r.room);
      h.cell(tr, r.issue);
      h.cell(tr, r.staff);
      h.badgeCell(tr, r.status, MAINT_BADGE[r.status] || 'neutral');
      h.cell(tr, h.rupiah(r.cost));
      h.actionCell(tr, r.id);
      return tr;
    },
    deleteConfirm: function (r) {
      return 'Hapus permintaan perawatan "' + r.issue + '"?';
    }
  });

  $('btn-reset').addEventListener('click', function () {
    hkRooms = C.cloneList(SEED_ROOMS);
    tasks = C.cloneList(SEED_TASKS);
    checks = C.cloneList(SEED_CHECK);
    C.save(ROOM_KEY, hkRooms);
    C.save(TASK_KEY, tasks);
    C.save(CHECK_KEY, checks);
    renderRooms();
    renderKanban();
    renderChecklist();
  });

  renderRooms();
  renderKanban();
  renderChecklist();
})();
