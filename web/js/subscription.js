(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var $ = C.$;

  var PLAN_KEY = 'staysync.plan.v1';
  var INV_KEY = 'staysync.invoices.v1';

  var PLANS = [
    { id: 'FREE', name: 'FREE', price: 0, rooms: 5, props: 1, users: 1 },
    { id: 'STARTER', name: 'STARTER', price: 49000, rooms: 15, props: 1, users: 3 },
    { id: 'GROWTH', name: 'GROWTH', price: 99000, rooms: 30, props: 2, users: 6 },
    { id: 'BUSINESS', name: 'BUSINESS', price: 199000, rooms: 60, props: 5, users: 15 }
  ];

  var SEED_INV = [
    { id: 'iv1', period: 'Nov 2026', plan: 'Starter', amount: 49000, status: 'Lunas' },
    { id: 'iv2', period: 'Okt 2026', plan: 'Starter', amount: 49000, status: 'Lunas' }
  ];

  var activePlan = C.loadObject(PLAN_KEY, { id: 'STARTER' }).id;

  function renderPlans() {
    var wrap = $('plans-grid');
    wrap.textContent = '';
    var current = PLANS.filter(function (p) { return p.id === activePlan; })[0] || PLANS[1];

    PLANS.forEach(function (p) {
      var isCurr = p.id === current.id;
      var card = C.el('article', 'card plan' + (isCurr ? ' plan--current' : ''));
      card.appendChild(C.el('h2', '', p.name));
      var price = C.el('div', 'plan__price', C.rupiah(p.price) + ' /bulan');
      card.appendChild(price);
      var ul = document.createElement('ul');
      ul.appendChild(C.el('li', '', p.rooms + ' kamar'));
      ul.appendChild(C.el('li', '', p.props + ' properti'));
      ul.appendChild(C.el('li', '', p.users + ' pengguna'));
      card.appendChild(ul);
      if (isCurr) {
        card.appendChild(C.el('span', 'badge badge--info', 'Paket Anda'));
      } else {
        var btn = C.el('button', 'btn btn--primary', 'Pilih paket');
        btn.type = 'button';
        btn.addEventListener('click', function () {
          activePlan = p.id;
          C.save(PLAN_KEY, { id: p.id });
          renderPlans();
          $('sub-msg').textContent = 'Paket langganan diubah ke ' + p.name + '.';
        });
        card.appendChild(btn);
      }
      wrap.appendChild(card);
    });

    $('usage-title').textContent = 'Pemakaian paket ' + current.name;
    $('usage-rooms').textContent = '9 / ' + current.rooms;
    $('usage-props').textContent = '1 / ' + current.props;
    $('usage-users').textContent = '3 / ' + current.users;
  }

  C.createTableCrud({
    key: INV_KEY,
    seed: SEED_INV,
    idPrefix: 'iv',
    tbodyId: 'inv-rows',
    emptyId: 'inv-empty',
    wrapId: 'inv-table-wrap',
    msgId: 'sub-msg',
    addBtnId: 'btn-add',
    resetBtnId: 'btn-reset',
    addTitle: 'Tambah Catatan Tagihan',
    editTitle: 'Ubah Tagihan',
    delTitle: 'Hapus Tagihan',
    fields: [
      { id: 'ivf-period', key: 'period', label: 'Periode', type: 'text', maxlength: 30, placeholder: 'Misal: Des 2026' },
      { id: 'ivf-plan', key: 'plan', label: 'Paket', type: 'select', options: ['Free', 'Starter', 'Growth', 'Business'] },
      { id: 'ivf-amt', key: 'amount', label: 'Jumlah (Rp)', type: 'number', min: 0, step: 1000, defaultValue: 49000 },
      { id: 'ivf-status', key: 'status', label: 'Status', type: 'select', options: ['Lunas', 'Menunggu', 'Gagal'] }
    ],
    validate: function (v) {
      if (!(v.period || '').trim()) { return { e: 'Periode wajib diisi.', f: 'ivf-period' }; }
      var amt = Number(v.amount);
      if (isNaN(amt) || amt < 0) { return { e: 'Jumlah tidak valid.', f: 'ivf-amt' }; }
      return { ok: { period: v.period.trim(), plan: v.plan, amount: amt, status: v.status } };
    },
    renderRow: function (r, h) {
      var badge = r.status === 'Lunas' ? 'success' : (r.status === 'Menunggu' ? 'warning' : 'danger');
      var tr = document.createElement('tr');
      h.cell(tr, r.period);
      h.cell(tr, r.plan);
      h.cell(tr, h.rupiah(r.amount));
      h.badgeCell(tr, r.status, badge);
      h.actionCell(tr, r.id);
      return tr;
    },
    deleteConfirm: function (r) {
      return 'Hapus tagihan periode ' + r.period + '?';
    }
  });

  $('btn-reset').addEventListener('click', function () {
    activePlan = 'STARTER';
    C.save(PLAN_KEY, { id: activePlan });
    renderPlans();
  });

  renderPlans();
})();
