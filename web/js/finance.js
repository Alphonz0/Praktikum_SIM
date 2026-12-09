(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var S = window.StaySyncStore;
  var $ = C.$;

  var EXP_KEY = 'staysync.expenses.v1';
  var REC_KEY = 'staysync.reconciliations.v1';
  var NS = 'http://www.w3.org/2000/svg';

  var SEED_EXP = [
    { id: 'ex1', category: 'Gaji staf', amount: 5500000, date: '2026-11-01', note: 'Gaji bulanan 5 staf' },
    { id: 'ex2', category: 'Komisi OTA', amount: 2220000, date: '2026-11-15', note: 'Komisi Booking.com & Agoda' },
    { id: 'ex3', category: 'Utilitas', amount: 1800000, date: '2026-11-10', note: 'Listrik, air, internet' },
    { id: 'ex4', category: 'Perawatan', amount: 900000, date: '2026-11-18', note: 'Servis AC & perlengkapan' }
  ];

  var SEED_REC = [
    { id: 'rc1', guest: 'Budi Santoso', billed: 1100000, received: 1100000 },
    { id: 'rc2', guest: 'Siti Rahmawati', billed: 700000, received: 350000 },
    { id: 'rc3', guest: 'Maya Putri', billed: 1650000, received: 0 }
  ];

  var expenses = S.load(EXP_KEY, SEED_EXP);

  function monthKey() { return S.todayISO().slice(0, 7); }

  /** Aliran uang bulan ini: reservasi → pendapatan kotor → komisi/biaya/laba. */
  function flowData() {
    var res = S.load(S.RES_KEY, S.seedReservations()).filter(function (r) {
      return r.status !== 'Dibatalkan' && String(r.checkIn).slice(0, 7) === monthKey();
    });
    var channels = S.load(S.CHAN_KEY, S.seedChannels());
    var bySource = {};
    res.forEach(function (r) {
      bySource[r.source] = (bySource[r.source] || 0) + (Number(r.total) || 0);
    });

    var sources = Object.keys(bySource).map(function (nama) {
      var ch = channels.filter(function (c) { return c.name === nama; })[0];
      var persen = ch ? (Number(ch.commission) || 0) / 100 : 0.15;
      return { name: nama, amount: bySource[nama], commission: bySource[nama] * persen };
    }).sort(function (a, b) { return b.amount - a.amount; });

    var gross = sources.reduce(function (s, x) { return s + x.amount; }, 0);
    var commission = sources.reduce(function (s, x) { return s + x.commission; }, 0);
    var ops = expenses.filter(function (e) { return String(e.date).slice(0, 7) === monthKey(); })
      .reduce(function (s, e) { return s + (Number(e.amount) || 0); }, 0);

    return {
      sources: sources, gross: gross, commission: commission, ops: ops,
      net: Math.max(0, gross - commission - ops)
    };
  }

  function updateSummary(recs) {
    var totalBilled = recs.reduce(function (s, r) { return s + Number(r.billed || 0); }, 0);
    var totalReceived = recs.reduce(function (s, r) { return s + Number(r.received || 0); }, 0);
    var f = flowData();
    var ar = Math.max(0, totalBilled - totalReceived);
    var profit = totalReceived - f.commission - f.ops;

    $('st-rev').textContent = C.rupiah(totalBilled);
    $('st-cash').textContent = C.rupiah(totalReceived);
    $('st-ar').textContent = C.rupiah(ar);
    $('st-profit').textContent = C.rupiah(profit);
    $('exp-total-label').textContent = 'Total pengeluaran: ' + C.rupiah(f.ops);
    renderSankey(f);
  }

  function renderExpenses(recs) {
    var tbody = $('exp-rows');
    tbody.textContent = '';
    expenses.forEach(function (ex) {
      var tr = document.createElement('tr');
      C.cell(tr, ex.category);
      C.cell(tr, ex.date);
      C.cell(tr, ex.note || '-');
      C.cell(tr, C.rupiah(ex.amount));
      C.actionCell(tr, ex.id);
      tbody.appendChild(tr);
    });
    updateSummary(recs || recCtrl.getItems());
  }

  function svgNode(name, attrs, text) {
    var el = document.createElementNS(NS, name);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    if (text !== undefined && text !== null) el.textContent = String(text);
    return el;
  }
  function ringkas(n) {
    n = Number(n) || 0;
    if (n >= 1e9) return 'Rp' + (n / 1e9).toFixed(1).replace('.', ',') + 'M';
    if (n >= 1e6) return 'Rp' + (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.', ',') + 'jt';
    if (n >= 1e3) return 'Rp' + Math.round(n / 1e3) + 'rb';
    return 'Rp' + Math.round(n);
  }
  function warnaSumber(nama) {
    return (S.CHART_VAR && S.CHART_VAR[nama]) || 'var(--brand-500)';
  }

  /** Satu-satunya diagram di halaman Finance. */
  function renderSankey(f) {
    var wadah = $('sankey');
    if (!wadah) return;
    wadah.textContent = '';
    if (!f || !f.gross) {
      wadah.appendChild(C.el('div', 'empty sankey-empty',
        'Belum ada reservasi bulan ini. Tambahkan reservasi di Dashboard untuk melihat aliran pendapatan.'));
      return;
    }

    var W = 920;
    var H = Math.max(300, 110 + f.sources.length * 42);
    var svg = svgNode('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img',
      'aria-label': 'Aliran pendapatan: ' + f.sources.map(function (s) { return s.name; }).join(', ') +
        ' menuju pendapatan kotor ' + C.rupiah(f.gross) + ', lalu komisi, biaya, dan laba.' });
    var X0 = 168, X1 = 430, X2 = 700, NODE_W = 12, TOP = 46, GAP = 12;
    var usable = H - TOP - 46;
    var skala = Math.max(f.gross, 1);
    var tinggi = function (nilai) { return Math.max(8, nilai / skala * usable); };

    var y = TOP;
    f.sources.forEach(function (s) { s._y = y; s._h = tinggi(s.amount); y += s._h + GAP; });
    var centerH = tinggi(f.gross), centerY = TOP;
    var targets = [
      { name: 'Komisi OTA', value: f.commission, color: 'var(--warning-500)' },
      { name: 'Biaya operasional', value: f.ops, color: 'var(--error-500)' },
      { name: 'Laba bersih', value: f.net, color: 'var(--success-500)' }
    ].filter(function (t) { return t.value > 0; });
    var totalTarget = targets.reduce(function (s, t) { return s + t.value; }, 0) || 1;
    var ty = TOP;
    targets.forEach(function (t) { t._h = Math.max(8, t.value / totalTarget * centerH); t._y = ty; ty += t._h + GAP; });

    f.sources.forEach(function (s) {
      var d = 'M' + (X0 + NODE_W) + ',' + (s._y + s._h / 2) +
        ' C' + (X0 + 130) + ',' + (s._y + s._h / 2) + ' ' + (X1 - 130) + ',' + (centerY + centerH / 2) +
        ' ' + X1 + ',' + (centerY + centerH / 2);
      var path = svgNode('path', { d: d, stroke: warnaSumber(s.name), 'stroke-width': s._h, class: 'sankey-link' });
      path.appendChild(svgNode('title', null, s.name + ': ' + C.rupiah(s.amount)));
      svg.appendChild(path);
    });

    var cursor = centerY;
    targets.forEach(function (t) {
      var d = 'M' + (X1 + NODE_W) + ',' + (cursor + t._h / 2) +
        ' C' + (X1 + 120) + ',' + (cursor + t._h / 2) + ' ' + (X2 - 120) + ',' + (t._y + t._h / 2) +
        ' ' + X2 + ',' + (t._y + t._h / 2);
      var path = svgNode('path', { d: d, stroke: t.color, 'stroke-width': t._h, class: 'sankey-link' });
      path.appendChild(svgNode('title', null, t.name + ': ' + C.rupiah(t.value)));
      svg.appendChild(path);
      cursor += t._h;
    });

    f.sources.forEach(function (s) {
      svg.appendChild(svgNode('rect', { x: X0, y: s._y, width: NODE_W, height: s._h, rx: 4, fill: warnaSumber(s.name), class: 'sankey-node' }));
      svg.appendChild(svgNode('text', { x: X0 - 10, y: s._y + s._h / 2 - 2, 'text-anchor': 'end', class: 'sankey-label' }, s.name));
      svg.appendChild(svgNode('text', { x: X0 - 10, y: s._y + s._h / 2 + 12, 'text-anchor': 'end', class: 'sankey-value' }, ringkas(s.amount)));
    });

    svg.appendChild(svgNode('rect', { x: X1, y: centerY, width: NODE_W, height: centerH, rx: 4, fill: 'var(--brand-500)', class: 'sankey-node' }));
    svg.appendChild(svgNode('text', { x: X1 + NODE_W / 2, y: centerY - 12, 'text-anchor': 'middle', class: 'sankey-label' }, 'Pendapatan kotor'));
    svg.appendChild(svgNode('text', { x: X1 + NODE_W / 2, y: centerY - 1, 'text-anchor': 'middle', class: 'sankey-value' }, ringkas(f.gross)));

    targets.forEach(function (t) {
      svg.appendChild(svgNode('rect', { x: X2, y: t._y, width: NODE_W, height: t._h, rx: 4, fill: t.color, class: 'sankey-node' }));
      svg.appendChild(svgNode('text', { x: X2 + NODE_W + 10, y: t._y + t._h / 2 - 2, class: 'sankey-label' }, t.name));
      svg.appendChild(svgNode('text', { x: X2 + NODE_W + 10, y: t._y + t._h / 2 + 12, class: 'sankey-value' }, ringkas(t.value)));
    });

    wadah.appendChild(svg);
  }

  var expDlg = C.ensureFormModal({
    dialogId: 'exp-dialog',
    formId: 'exp-form',
    titleId: 'exp-dlg-title',
    errorId: 'exp-form-err',
    cancelId: 'exp-cancel',
    title: 'Tambah Pengeluaran',
    fields: [
      { id: 'ef-cat', key: 'category', label: 'Kategori', type: 'text', maxlength: 40, placeholder: 'Misal: Utilitas' },
      { id: 'ef-amt', key: 'amount', label: 'Jumlah (Rp)', type: 'number', min: 0, step: 10000, defaultValue: 250000 },
      { id: 'ef-date', key: 'date', label: 'Tanggal', type: 'date', defaultValue: S.todayISO() },
      { id: 'ef-note', key: 'note', label: 'Catatan', type: 'text', maxlength: 80 }
    ]
  });

  var editingExpId = null;
  function openExpModal(ex) {
    editingExpId = ex ? ex.id : null;
    $('exp-dlg-title').textContent = ex ? 'Ubah Pengeluaran' : 'Tambah Pengeluaran';
    $('ef-cat').value = ex ? ex.category : '';
    $('ef-amt').value = ex ? ex.amount : 250000;
    $('ef-date').value = ex ? ex.date : S.todayISO();
    $('ef-note').value = ex ? ex.note : '';
    $('exp-form-err').textContent = '';
    C.openDialog(expDlg);
    $('ef-cat').focus();
  }

  $('btn-add-exp').addEventListener('click', function () { openExpModal(null); });
  $('exp-cancel').addEventListener('click', function () { C.closeDialog(expDlg); });
  $('exp-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var cat = $('ef-cat').value.trim();
    var amt = Number($('ef-amt').value);
    if (!cat) { $('exp-form-err').textContent = 'Kategori wajib diisi.'; return; }
    if (isNaN(amt) || amt < 0) { $('exp-form-err').textContent = 'Jumlah tidak valid.'; return; }
    var data = { category: cat, amount: amt, date: $('ef-date').value || S.todayISO(), note: $('ef-note').value.trim() };
    if (editingExpId) {
      var target = expenses.filter(function (x) { return x.id === editingExpId; })[0];
      if (target) { Object.assign(target, data); }
      $('fin-msg').textContent = 'Pengeluaran "' + cat + '" diperbarui.';
    } else {
      expenses.unshift(Object.assign({ id: C.uid('ex') }, data));
      $('fin-msg').textContent = 'Pengeluaran "' + cat + '" ditambahkan.';
    }
    S.save(EXP_KEY, expenses);
    renderExpenses();
    C.closeDialog(expDlg);
  });

  $('exp-rows').addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-action]');
    if (!b) { return; }
    var id = b.getAttribute('data-id');
    var act = b.getAttribute('data-action');
    var ex = expenses.filter(function (x) { return x.id === id; })[0];
    if (!ex) { return; }
    if (act === 'edit') {
      openExpModal(ex);
    } else if (act === 'delete') {
      expenses = expenses.filter(function (x) { return x.id !== id; });
      S.save(EXP_KEY, expenses);
      renderExpenses();
      $('fin-msg').textContent = 'Pengeluaran "' + ex.category + '" dihapus.';
    }
  });

  var recCtrl = C.createTableCrud({
    key: REC_KEY,
    seed: SEED_REC,
    idPrefix: 'rc',
    tbodyId: 'rec-rows',
    emptyId: 'rec-empty',
    wrapId: 'rec-table-wrap',
    msgId: 'fin-msg',
    addBtnId: 'btn-add-rec',
    resetBtnId: 'btn-reset',
    addTitle: 'Tambah Rekonsiliasi',
    editTitle: 'Ubah Rekonsiliasi',
    delTitle: 'Hapus Rekonsiliasi',
    fields: [
      { id: 'rcf-guest', key: 'guest', label: 'Nama reservasi / tamu', type: 'text', maxlength: 60 },
      { id: 'rcf-billed', key: 'billed', label: 'Tagihan (Rp)', type: 'number', min: 0, step: 10000, defaultValue: 550000 },
      { id: 'rcf-rec', key: 'received', label: 'Diterima (Rp)', type: 'number', min: 0, step: 10000, defaultValue: 550000 }
    ],
    validate: function (v) {
      if (!(v.guest || '').trim()) { return { e: 'Nama tamu wajib diisi.', f: 'rcf-guest' }; }
      var billed = Number(v.billed);
      var received = Number(v.received);
      if (isNaN(billed) || billed < 0) { return { e: 'Tagihan tidak valid.', f: 'rcf-billed' }; }
      if (isNaN(received) || received < 0) { return { e: 'Nominal diterima tidak valid.', f: 'rcf-rec' }; }
      return { ok: { guest: v.guest.trim(), billed: billed, received: received } };
    },
    renderRow: function (r, h) {
      var diff = Math.max(0, Number(r.billed) - Number(r.received));
      var st = diff === 0 ? 'Cocok' : (Number(r.received) > 0 ? 'Menunggu pelunasan' : 'Belum dibayar');
      var badge = diff === 0 ? 'success' : (Number(r.received) > 0 ? 'warning' : 'danger');
      var tr = document.createElement('tr');
      h.cell(tr, r.guest);
      h.cell(tr, h.rupiah(r.billed));
      h.cell(tr, h.rupiah(r.received));
      h.cell(tr, h.rupiah(diff));
      h.badgeCell(tr, st, badge);
      h.actionCell(tr, r.id);
      return tr;
    },
    onRender: function (all) {
      renderExpenses(all);
    },
    deleteConfirm: function (r) {
      return 'Hapus rekonsiliasi ' + r.guest + '?';
    }
  });

  $('btn-reset').addEventListener('click', function () {
    expenses = C.cloneList(SEED_EXP);
    S.save(EXP_KEY, expenses);
    renderExpenses();
  });

  /* Perubahan reservasi/kamar/saluran dari halaman lain langsung
     menghitung ulang Sankey — tanpa reload dan tanpa diagram tambahan. */
  S.subscribe(function (detail) {
    expenses = S.load(EXP_KEY, SEED_EXP);
    renderExpenses(recCtrl.getItems());
  });
})();
