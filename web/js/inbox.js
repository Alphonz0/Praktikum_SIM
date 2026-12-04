(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var $ = C.$;

  var KEY = 'staysync.inbox.v1';
  var CHANNELS = ['WhatsApp', 'Instagram', 'Messenger', 'Booking.com', 'Email'];
  var STATUSES = ['Baru', 'Terbuka', 'Menunggu', 'Selesai'];
  var STAFF = ['Rina', 'Dewi', 'Belum ditugaskan'];
  var BADGE = { 'Baru': 'info', 'Terbuka': 'warning', 'Menunggu': 'neutral', 'Selesai': 'success' };

  var QUICK = {
    'Info check-in': 'Check-in resmi pukul 14:00 WIB. Bila kamar sudah siap, kami kabari lebih awal ya.',
    'Ketersediaan kamar': 'Kamar Deluxe dan Standard tersedia untuk tanggal tersebut.',
    'Harga': 'Tarif Standard Rp350.000/malam, Deluxe Rp550.000/malam, Family Suite Rp850.000/malam.',
    'Instruksi bayar': 'Pembayaran dapat dilakukan melalui QRIS atau Virtual Account.',
    'Kebijakan pembatalan': 'Pembatalan gratis hingga 3 hari sebelum tanggal check-in.',
    'Arah ke properti': 'Villa Asri Ungaran berjarak 5 menit dari Alun-alun Ungaran.',
    'Info Wi-Fi': 'Kata sandi Wi-Fi akan dibagikan saat proses check-in.'
  };

  var SEED = [
    {
      id: 'in1', guest: 'Budi Santoso', channel: 'WhatsApp', status: 'Baru', staff: 'Rina', prio: 'high', unread: 2,
      phone: '0812-****-3456', reservation: 'Deluxe, 23–25 Nov', payment: 'Lunas', note: 'Meminta kamar lantai bawah.',
      messages: [
        { from: 'guest', text: 'Halo, saya booking Deluxe tanggal 23–25. Apakah bisa check-in lebih awal jam 11?', time: '09:40' },
        { from: 'note', text: 'Catatan internal: Kamar 201 baru siap jam 12 setelah dibersihkan.', time: '09:44 · Rina' },
        { from: 'out', text: 'Selamat pagi Pak Budi. Kami cek dulu kesiapan kamar ya.', time: '09:46 · Rina' }
      ]
    },
    {
      id: 'in2', guest: 'Siti Rahmawati', channel: 'Instagram', status: 'Terbuka', staff: 'Dewi', prio: 'mid', unread: 1,
      phone: '0857-****-1209', reservation: 'Standard, 24–26 Nov', payment: 'DP 50%', note: 'Tanya promo akhir pekan.',
      messages: [
        { from: 'guest', text: 'Berapa harga untuk 3 malam akhir pekan?', time: '09:15' }
      ]
    },
    {
      id: 'in3', guest: 'Maya Putri', channel: 'Booking.com', status: 'Menunggu', staff: 'Rina', prio: 'low', unread: 0,
      phone: '0813-****-8821', reservation: 'Deluxe, 27–30 Nov', payment: 'Belum bayar', note: '',
      messages: [
        { from: 'guest', text: 'Mohon info cara menuju lokasi', time: 'Kemarin' }
      ]
    }
  ];

  var convs = C.load(KEY, SEED);
  var activeId = convs[0] ? convs[0].id : null;

  C.fillSelect($('c'), ['Semua kanal'].concat(CHANNELS));
  C.fillSelect($('s'), ['Semua status'].concat(STATUSES));
  C.fillSelect($('a'), ['Semua staf'].concat(STAFF));
  C.fillSelect($('thread-status'), STATUSES);
  C.fillSelect($('thread-staff'), STAFF);

  function find(id) {
    return convs.filter(function (x) { return x.id === id; })[0];
  }

  function filtered() {
    var q = ($('q').value || '').trim().toLowerCase();
    var ch = $('c').value;
    var st = $('s').value;
    var stf = $('a').value;
    return convs.filter(function (x) {
      if (ch !== 'Semua kanal' && x.channel !== ch) { return false; }
      if (st !== 'Semua status' && x.status !== st) { return false; }
      if (stf !== 'Semua staf' && x.staff !== stf) { return false; }
      if (q) {
        var last = x.messages.length ? x.messages[x.messages.length - 1].text : '';
        if (x.guest.toLowerCase().indexOf(q) < 0 && last.toLowerCase().indexOf(q) < 0) { return false; }
      }
      return true;
    });
  }

  function renderList() {
    var ul = $('inbox-list');
    ul.textContent = '';
    var list = filtered();
    if (!list.length) {
      ul.appendChild(C.el('li', 'conv text-muted', 'Tidak ada percakapan yang cocok.'));
      return;
    }
    list.forEach(function (cv) {
      var li = C.el('li', 'conv' + (cv.id === activeId ? ' conv--active' : ''));
      li.style.cursor = 'pointer';
      var top = C.el('div', 'conv__top');
      top.appendChild(C.el('span', '', cv.guest));
      var lastMsg = cv.messages.length ? cv.messages[cv.messages.length - 1] : { time: '-', text: 'Belum ada pesan' };
      var tm = C.el('span', 'text-muted', lastMsg.time);
      tm.style.fontWeight = '400';
      top.appendChild(tm);
      li.appendChild(top);
      li.appendChild(C.el('div', 'conv__prev', lastMsg.text));

      var meta = C.el('div', 'conv__meta');
      meta.appendChild(C.el('span', 'chip', cv.channel));
      meta.appendChild(C.el('span', '', cv.status));
      meta.appendChild(C.el('span', '', cv.staff));
      if (cv.unread > 0) {
        meta.appendChild(C.el('span', 'unread', String(cv.unread)));
      }
      li.appendChild(meta);
      li.addEventListener('click', function () {
        activeId = cv.id;
        cv.unread = 0;
        C.save(KEY, convs);
        render();
      });
      ul.appendChild(li);
    });
  }

  function renderThread() {
    var cv = find(activeId);
    var has = !!cv;
    $('thread-empty').hidden = has;
    $('thread-body').hidden = !has;
    $('info-panel').hidden = !has;
    if (!cv) { return; }

    $('thread-title').textContent = cv.guest;
    $('thread-badge').className = 'badge badge--' + (BADGE[cv.status] || 'neutral');
    $('thread-badge').textContent = cv.status;
    $('thread-status').value = cv.status;
    $('thread-staff').value = cv.staff;

    var box = $('thread-messages');
    box.textContent = '';
    cv.messages.forEach(function (m) {
      var cls = 'bubble' + (m.from === 'out' ? ' bubble--out' : (m.from === 'note' ? ' bubble--note' : ''));
      var div = C.el('div', cls, m.text);
      div.appendChild(C.el('time', '', m.time));
      box.appendChild(div);
    });

    var info = $('guest-info-list');
    info.textContent = '';
    [
      ['Telepon', cv.phone || '-'],
      ['Sumber', cv.channel],
      ['Pembayaran', cv.payment || '-'],
      ['Reservasi', cv.reservation || '-']
    ].forEach(function (pair) {
      var li = document.createElement('li');
      li.appendChild(C.el('span', 'text-muted', pair[0]));
      li.appendChild(C.el('span', '', pair[1]));
      info.appendChild(li);
    });
    $('guest-note-input').value = cv.note || '';
  }

  function render() {
    renderList();
    renderThread();
  }

  $('btn-send-msg').addEventListener('click', function () {
    var cv = find(activeId);
    var txt = ($('r').value || '').trim();
    if (!cv || !txt) { return; }
    var now = new Date();
    var hhmm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    var isNote = $('msg-is-note').checked;
    cv.messages.push({
      from: isNote ? 'note' : 'out',
      text: isNote ? ('Catatan internal: ' + txt) : txt,
      time: hhmm + ' · ' + (cv.staff === 'Belum ditugaskan' ? 'Staf' : cv.staff)
    });
    $('r').value = '';
    C.save(KEY, convs);
    render();
    $('inbox-msg').textContent = isNote ? 'Catatan internal ditambahkan.' : 'Balasan terkirim ke ' + cv.guest + '.';
  });

  $('quick-replies').addEventListener('click', function (ev) {
    var b = ev.target.closest('button');
    if (!b) { return; }
    var text = QUICK[b.textContent];
    if (text) {
      $('r').value = text;
      $('r').focus();
    }
  });

  $('thread-status').addEventListener('change', function () {
    var cv = find(activeId);
    if (!cv) { return; }
    cv.status = $('thread-status').value;
    C.save(KEY, convs);
    render();
    $('inbox-msg').textContent = 'Status percakapan diubah ke ' + cv.status + '.';
  });

  $('thread-staff').addEventListener('change', function () {
    var cv = find(activeId);
    if (!cv) { return; }
    cv.staff = $('thread-staff').value;
    C.save(KEY, convs);
    render();
    $('inbox-msg').textContent = 'Staf penanggung jawab diperbarui.';
  });

  $('btn-save-note').addEventListener('click', function () {
    var cv = find(activeId);
    if (!cv) { return; }
    cv.note = $('guest-note-input').value.trim();
    C.save(KEY, convs);
    $('inbox-msg').textContent = 'Catatan tamu disimpan.';
  });

  $('btn-del-conv').addEventListener('click', function () {
    var cv = find(activeId);
    if (!cv) { return; }
    convs = convs.filter(function (x) { return x.id !== activeId; });
    activeId = convs[0] ? convs[0].id : null;
    C.save(KEY, convs);
    render();
    $('inbox-msg').textContent = 'Percakapan dengan ' + cv.guest + ' dihapus.';
  });

  var newDlg = C.ensureFormModal({
    dialogId: 'inbox-dialog',
    formId: 'inbox-form',
    titleId: 'inbox-dlg-title',
    errorId: 'inbox-form-err',
    cancelId: 'inbox-cancel',
    title: 'Buat Percakapan Baru',
    fields: [
      { id: 'if-guest', key: 'guest', label: 'Nama tamu', type: 'text', maxlength: 50 },
      { id: 'if-channel', key: 'channel', label: 'Kanal', type: 'select', options: CHANNELS },
      { id: 'if-phone', key: 'phone', label: 'Telepon', type: 'text', maxlength: 25, placeholder: '0812-xxxx-xxxx' },
      { id: 'if-msg', key: 'msg', label: 'Pesan awal tamu', type: 'textarea', rows: 3 }
    ]
  });

  $('btn-add').addEventListener('click', function () {
    $('if-guest').value = '';
    $('if-phone').value = '';
    $('if-msg').value = '';
    $('inbox-form-err').textContent = '';
    C.openDialog(newDlg);
    $('if-guest').focus();
  });
  $('inbox-cancel').addEventListener('click', function () { C.closeDialog(newDlg); });
  $('inbox-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var guest = $('if-guest').value.trim();
    var msg = $('if-msg').value.trim();
    if (!guest) { $('inbox-form-err').textContent = 'Nama tamu wajib diisi.'; return; }
    if (!msg) { $('inbox-form-err').textContent = 'Pesan awal wajib diisi.'; return; }
    var item = {
      id: C.uid('in'),
      guest: guest,
      channel: $('if-channel').value,
      status: 'Baru',
      staff: 'Belum ditugaskan',
      prio: 'mid',
      unread: 1,
      phone: $('if-phone').value.trim() || '-',
      reservation: '-',
      payment: 'Belum bayar',
      note: '',
      messages: [{ from: 'guest', text: msg, time: 'Baru saja' }]
    };
    convs.unshift(item);
    activeId = item.id;
    C.save(KEY, convs);
    render();
    C.closeDialog(newDlg);
    $('inbox-msg').textContent = 'Percakapan baru dengan ' + guest + ' ditambahkan.';
  });

  $('btn-reset').addEventListener('click', function () {
    convs = C.cloneList(SEED);
    activeId = convs[0].id;
    C.save(KEY, convs);
    render();
    $('inbox-msg').textContent = 'Data percakapan contoh dikembalikan.';
  });

  ['q', 'c', 's', 'a'].forEach(function (id) {
    $(id).addEventListener('input', renderList);
    $(id).addEventListener('change', renderList);
  });

  render();
})();
