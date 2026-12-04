(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var $ = C.$;

  var REQ_KEY = 'staysync.guest-requests.v1';
  var REV_KEY = 'staysync.guest-reviews.v1';

  var SEED_REQ = [
    { id: 'rq1', text: 'Handuk tambahan (Kamar 201)', status: 'Selesai' },
    { id: 'rq2', text: 'Sarapan ke kamar (Kamar 102)', status: 'Menunggu' }
  ];

  var SEED_REV = [
    { id: 'rv1', guest: 'Budi Santoso', rating: 5, comment: 'Kamar bersih, staf ramah', reply: 'Terima kasih Pak Budi, ditunggu kedatangannya kembali!' },
    { id: 'rv2', guest: 'Siti Rahmawati', rating: 4, comment: 'Air panas agak lama', reply: '' }
  ];

  var requests = C.load(REQ_KEY, SEED_REQ);

  function renderRequests() {
    var ul = $('req-list');
    ul.textContent = '';
    requests.forEach(function (rq) {
      var li = document.createElement('li');
      li.appendChild(C.el('span', '', rq.text));
      var right = C.el('div', 'row-actions');
      var badge = C.el('span', 'badge badge--' + (rq.status === 'Selesai' ? 'success' : 'warning'), rq.status);
      right.appendChild(badge);
      right.appendChild(C.actionButton(rq.status === 'Selesai' ? 'Buka' : 'Selesai', 'toggle-req', rq.id, ''));
      right.appendChild(C.actionButton('Hapus', 'del-req', rq.id, 'btn--danger'));
      li.appendChild(right);
      ul.appendChild(li);
    });
  }

  $('req-list').addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-action]');
    if (!b) { return; }
    var id = b.getAttribute('data-id');
    var act = b.getAttribute('data-action');
    if (act === 'toggle-req') {
      var r = requests.filter(function (x) { return x.id === id; })[0];
      if (r) { r.status = r.status === 'Selesai' ? 'Menunggu' : 'Selesai'; }
      C.save(REQ_KEY, requests);
      renderRequests();
    } else if (act === 'del-req') {
      requests = requests.filter(function (x) { return x.id !== id; });
      C.save(REQ_KEY, requests);
      renderRequests();
    }
  });

  $('btn-add-req').addEventListener('click', function () {
    var inp = $('new-req-input');
    var val = (inp.value || '').trim();
    if (!val) { return; }
    requests.unshift({ id: C.uid('rq'), text: val, status: 'Menunggu' });
    inp.value = '';
    C.save(REQ_KEY, requests);
    renderRequests();
    $('ge-msg').textContent = 'Permintaan layanan "' + val + '" ditambahkan.';
  });

  $('btn-checkin-submit').addEventListener('click', function () {
    var name = ($('g1').value || '').trim();
    var time = $('g2').value || '14:00';
    if (!name) {
      $('ge-msg').textContent = 'Masukkan nama sesuai identitas untuk check-in digital.';
      $('g1').focus();
      return;
    }
    requests.unshift({ id: C.uid('rq'), text: 'Check-in digital: ' + name + ' (tiba ' + time + ')', status: 'Menunggu' });
    $('g1').value = '';
    C.save(REQ_KEY, requests);
    renderRequests();
    $('ge-msg').textContent = 'Check-in digital untuk ' + name + ' berhasil dicatat.';
  });

  C.createTableCrud({
    key: REV_KEY,
    seed: SEED_REV,
    idPrefix: 'rv',
    tbodyId: 'rev-rows',
    emptyId: 'rev-empty',
    wrapId: 'rev-table-wrap',
    msgId: 'ge-msg',
    addBtnId: 'btn-add-rev',
    resetBtnId: 'btn-reset',
    addTitle: 'Tambah Ulasan Tamu',
    editTitle: 'Ubah / Balas Ulasan',
    delTitle: 'Hapus Ulasan',
    fields: [
      { id: 'rv-guest', key: 'guest', label: 'Nama tamu', type: 'text', maxlength: 50 },
      { id: 'rv-rating', key: 'rating', label: 'Nilai (1-5)', type: 'number', min: 1, max: 5, defaultValue: 5 },
      { id: 'rv-comment', key: 'comment', label: 'Komentar tamu', type: 'textarea', rows: 2 },
      { id: 'rv-reply', key: 'reply', label: 'Balasan pengelola', type: 'textarea', rows: 2, placeholder: 'Tulis balasan untuk tamu...' }
    ],
    validate: function (v) {
      if (!(v.guest || '').trim()) { return { e: 'Nama tamu wajib diisi.', f: 'rv-guest' }; }
      var rating = Number(v.rating);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) { return { e: 'Nilai harus 1 sampai 5.', f: 'rv-rating' }; }
      if (!(v.comment || '').trim()) { return { e: 'Komentar wajib diisi.', f: 'rv-comment' }; }
      return {
        ok: {
          guest: v.guest.trim(),
          rating: rating,
          comment: v.comment.trim(),
          reply: (v.reply || '').trim()
        }
      };
    },
    renderRow: function (r, h) {
      var tr = document.createElement('tr');
      h.cell(tr, r.guest);
      h.cell(tr, r.rating + '/5');
      h.cell(tr, r.comment);
      h.badgeCell(tr, r.reply ? 'Dibalas: ' + r.reply : 'Perlu dibalas', r.reply ? 'success' : 'warning');
      h.actionCell(tr, r.id);
      return tr;
    },
    deleteConfirm: function (r) {
      return 'Hapus ulasan dari ' + r.guest + '?';
    }
  });

  $('btn-reset').addEventListener('click', function () {
    requests = C.cloneList(SEED_REQ);
    C.save(REQ_KEY, requests);
    renderRequests();
  });

  renderRequests();
})();
