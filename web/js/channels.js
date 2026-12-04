(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var $ = C.$;

  var KEY = 'staysync.channels.v1';
  var STATUSES = ['Terhubung', 'Menunggu Akses API', 'Belum Terhubung'];
  var BADGE = { 'Terhubung': 'success', 'Menunggu Akses API': 'warning', 'Belum Terhubung': 'neutral' };

  var SEED = [
    { id: 'ch1', name: 'Booking.com', status: 'Terhubung', commission: 15, lastSync: 'Hari ini, 09:30', note: 'Sinkronisasi stok & tarif aktif (simulasi).' },
    { id: 'ch2', name: 'Agoda', status: 'Menunggu Akses API', commission: 15, lastSync: 'Belum pernah', note: 'Menunggu persetujuan mitra API resmi.' },
    { id: 'ch3', name: 'Traveloka', status: 'Belum Terhubung', commission: 17, lastSync: 'Belum pernah', note: 'Siap dihubungkan via iCal atau API.' },
    { id: 'ch4', name: 'Airbnb', status: 'Terhubung', commission: 14, lastSync: 'Hari ini, 08:45', note: 'Terhubung melalui feed iCal.' }
  ];

  function renderCards(list) {
    var grid = $('channel-cards');
    if (!grid) { return; }
    grid.textContent = '';
    list.forEach(function (ch) {
      var card = C.el('article', 'card stack');
      var head = C.el('div', 'card__head');
      head.appendChild(C.el('h2', '', ch.name));
      head.appendChild(C.el('span', 'badge badge--' + (BADGE[ch.status] || 'neutral'), ch.status));
      card.appendChild(head);

      card.appendChild(C.el('p', 'text-muted', 'Komisi: ' + ch.commission + '% · Sinkronisasi: ' + ch.lastSync));
      card.appendChild(C.el('p', 'text-muted', ch.note || 'Tidak ada catatan.'));

      var actions = C.el('div', 'row-actions');
      var toggle = C.actionButton(ch.status === 'Terhubung' ? 'Putuskan' : 'Hubungkan', 'toggle', ch.id, ch.status === 'Terhubung' ? '' : 'btn--primary');
      var edit = C.actionButton('Ubah', 'edit', ch.id, '');
      var del = C.actionButton('Hapus', 'delete', ch.id, 'btn--danger');
      actions.appendChild(toggle);
      actions.appendChild(edit);
      actions.appendChild(del);
      card.appendChild(actions);
      grid.appendChild(card);
    });
  }

  var ctrl = C.createTableCrud({
    key: KEY,
    seed: SEED,
    idPrefix: 'ch',
    tbodyId: 'ch-rows',
    emptyId: 'ch-empty',
    wrapId: 'ch-table-wrap',
    msgId: 'ch-msg',
    addBtnId: 'btn-add',
    resetBtnId: 'btn-reset',
    addTitle: 'Tambah Saluran OTA',
    editTitle: 'Ubah Saluran OTA',
    delTitle: 'Hapus Saluran OTA',
    fields: [
      { id: 'f-name', key: 'name', label: 'Nama saluran OTA', type: 'text', maxlength: 40, placeholder: 'Misal: Tiket.com' },
      { id: 'f-status', key: 'status', label: 'Status koneksi', type: 'select', options: STATUSES },
      { id: 'f-comm', key: 'commission', label: 'Komisi (%)', type: 'number', min: 0, max: 50, defaultValue: 15 },
      { id: 'f-sync', key: 'lastSync', label: 'Sinkronisasi terakhir', type: 'text', maxlength: 40, defaultValue: 'Baru saja' },
      { id: 'f-note', key: 'note', label: 'Catatan', type: 'text', maxlength: 100 }
    ],
    validate: function (v) {
      var name = (v.name || '').trim();
      if (!name) { return { e: 'Nama saluran wajib diisi.', f: 'f-name' }; }
      var comm = Number(v.commission);
      if (isNaN(comm) || comm < 0 || comm > 50) { return { e: 'Komisi harus 0 sampai 50%.', f: 'f-comm' }; }
      return {
        ok: {
          name: name,
          status: v.status,
          commission: comm,
          lastSync: (v.lastSync || '').trim() || 'Belum pernah',
          note: (v.note || '').trim()
        }
      };
    },
    renderRow: function (r, h) {
      var tr = document.createElement('tr');
      h.cell(tr, r.name);
      h.badgeCell(tr, r.status, BADGE[r.status] || 'neutral');
      h.cell(tr, r.commission + '%');
      h.cell(tr, r.lastSync);
      h.actionCell(tr, r.id, [
        { label: r.status === 'Terhubung' ? 'Putuskan' : 'Hubungkan', action: 'toggle', cls: '' },
        { label: 'Ubah', action: 'edit', cls: '' },
        { label: 'Hapus', action: 'delete', cls: 'btn--danger' }
      ]);
      return tr;
    },
    onAction: function (action, item) {
      if (action === 'toggle') {
        item.status = item.status === 'Terhubung' ? 'Belum Terhubung' : 'Terhubung';
        item.lastSync = item.status === 'Terhubung' ? 'Baru saja' : item.lastSync;
        return true;
      }
      return false;
    },
    onRender: function (all) {
      renderCards(all);
    },
    deleteConfirm: function (r) {
      return 'Hapus saluran ' + r.name + '?';
    }
  });

  $('channel-cards').addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-action]');
    if (!b) { return; }
    var id = b.getAttribute('data-id');
    var act = b.getAttribute('data-action');
    var list = ctrl.getItems();
    var item = list.filter(function (x) { return x.id === id; })[0];
    if (!item) { return; }
    if (act === 'toggle') {
      item.status = item.status === 'Terhubung' ? 'Belum Terhubung' : 'Terhubung';
      if (item.status === 'Terhubung') { item.lastSync = 'Baru saja'; }
      ctrl.setItems(list);
      ctrl.say(item.name + ' sekarang ' + item.status.toLowerCase() + '.');
    } else if (act === 'edit') {
      ctrl.openForm(item);
    } else if (act === 'delete') {
      ctrl.setItems(list.filter(function (x) { return x.id !== id; }));
      ctrl.say('Saluran ' + item.name + ' dihapus.');
    }
  });
})();
