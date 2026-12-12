import {
  KEYS,
  ONE_TIME_PACKAGES,
  createOneTimeOrder,
  confirmOneTimeOrder,
  readList,
  writeList,
  setPersistHook,
} from './ops-store.js';
import { getSession, opsRemote } from './db.js';

const C = window.StaySyncCrud;
const $ = C.$;

const STATUS_LABEL = { pending: 'Menunggu Bayar', paid: 'Lunas', active: 'Aktif / Lunas', cancelled: 'Dibatalkan' };
const BADGE = { pending: 'warning', paid: 'success', active: 'success', cancelled: 'neutral' };

const SEED_ORDERS = [
  {
    id: 'otp1',
    orderCode: 'OTP-2026-001',
    packageCode: 'ACTIVATION_BASIC',
    packageName: 'Aktivasi Sistem Dasar',
    amount: 299000,
    method: 'QRIS',
    status: 'active',
    createdAt: '2026-11-20T08:00:00.000Z',
    paidAt: '2026-11-20T08:05:00.000Z',
  },
];

function ensureSeed() {
  const list = readList(KEYS.ONE_TIME_ORDERS, []);
  if (!list.length) {
    writeList(KEYS.ONE_TIME_ORDERS, SEED_ORDERS);
    return SEED_ORDERS.map((x) => ({ ...x }));
  }
  return list;
}

function renderPackages() {
  const wrap = $('plans-grid');
  if (!wrap) return;
  wrap.textContent = '';
  const orders = ensureSeed();
  const activeCodes = new Set(orders.filter((o) => o.status === 'active' || o.status === 'paid').map((o) => o.packageCode));

  ONE_TIME_PACKAGES.forEach((pkg) => {
    const isActive = activeCodes.has(pkg.code);
    const card = C.el('article', `card plan${isActive ? ' plan--current' : ''}`);
    card.appendChild(C.el('h2', '', pkg.name));
    card.appendChild(C.el('div', 'plan__price', `${C.rupiah(pkg.price)} (sekali bayar)`));
    const desc = C.el('p', 'text-muted', pkg.summary);
    desc.style.fontSize = '.8125rem';
    card.appendChild(desc);

    if (isActive) {
      card.appendChild(C.el('span', 'badge badge--success', 'Aktif / Lunas'));
    } else {
      const btn = C.el('button', 'btn btn--primary', 'Buat Tagihan');
      btn.type = 'button';
      btn.addEventListener('click', () => {
        const res = createOneTimeOrder({ packageCode: pkg.code, method: 'QRIS' });
        if (res.ok) {
          $('sub-msg').textContent = `Tagihan ${res.order.orderCode} (${pkg.name}) dibuat. Klik "Konfirmasi Bayar" pada tabel di bawah.`;
          renderAll();
        }
      });
      card.appendChild(btn);
    }
    wrap.appendChild(card);
  });

  const activeList = orders.filter((o) => o.status === 'active' || o.status === 'paid');
  $('usage-rooms').textContent = activeList.map((o) => o.packageName).join(', ') || 'Belum ada';
  $('usage-props').textContent = 'Sekali Bayar (Tanpa Recurring)';
  $('usage-users').textContent = String(activeList.length);
}

function renderOrders() {
  const orders = ensureSeed();
  const tbody = $('inv-rows');
  const empty = $('inv-empty');
  const wrap = $('inv-table-wrap');
  tbody.textContent = '';

  orders.forEach((o) => {
    const tr = document.createElement('tr');
    C.cell(tr, o.orderCode);
    C.cell(tr, o.packageName);
    C.cell(tr, o.method || 'QRIS');
    C.cell(tr, C.rupiah(o.amount));
    C.badgeCell(tr, STATUS_LABEL[o.status] || o.status, BADGE[o.status] || 'neutral');

    const td = document.createElement('td');
    const acts = C.el('div', 'row-actions');
    if (o.status === 'pending') {
      const confirmBtn = C.el('button', 'btn btn--sm btn--primary', 'Konfirmasi Bayar');
      confirmBtn.type = 'button';
      confirmBtn.addEventListener('click', () => {
        confirmOneTimeOrder(o.id);
        $('sub-msg').textContent = `Pembayaran ${o.orderCode} dikonfirmasi! Paket ${o.packageName} kini Aktif.`;
        renderAll();
      });
      acts.appendChild(confirmBtn);
    }
    const delBtn = C.el('button', 'btn btn--sm btn--danger', 'Hapus');
    delBtn.type = 'button';
    delBtn.addEventListener('click', () => {
      const next = readList(KEYS.ONE_TIME_ORDERS, []).filter((x) => x.id !== o.id);
      writeList(KEYS.ONE_TIME_ORDERS, next);
      renderAll();
    });
    acts.appendChild(delBtn);
    td.appendChild(acts);
    tr.appendChild(td);
    tbody.appendChild(tr);
  });

  empty.hidden = orders.length > 0;
  wrap.hidden = orders.length === 0;
}

function renderAll() {
  renderPackages();
  renderOrders();
}

$('btn-add').addEventListener('click', () => {
  C.openFormModal({
    title: 'Buat Tagihan Sekali Bayar',
    fields: [
      { id: 'of-pkg', key: 'packageCode', label: 'Paket / Layanan', type: 'select', options: ONE_TIME_PACKAGES.map((p) => ({ value: p.code, label: `${p.name} (${C.rupiah(p.price)})` })) },
      { id: 'of-method', key: 'method', label: 'Metode pembayaran', type: 'select', options: ['QRIS', 'Virtual Account', 'Transfer Bank'] },
    ],
    validate: (v) => ({ ok: { packageCode: v.packageCode, method: v.method } }),
    onSubmit: (v) => {
      const res = createOneTimeOrder(v);
      if (res.ok) {
        $('sub-msg').textContent = `Tagihan ${res.order.orderCode} dibuat.`;
        renderAll();
      }
    },
  });
});

$('btn-reset').addEventListener('click', () => {
  writeList(KEYS.ONE_TIME_ORDERS, SEED_ORDERS);
  $('sub-msg').textContent = 'Data contoh tagihan sekali bayar dikembalikan.';
  renderAll();
});

renderAll();

/* ------------------------------ mode database ------------------------------ */
/* Saat login Supabase: tagihan sekali bayar ditarik & digabung dari database,
   lalu setiap perubahan diteruskan balik lewat hook persist ops-store. */
(async function initSubRemote() {
  try {
    const sesi = await getSession();
    if (!sesi) return;
    const remote = await opsRemote.pull();
    if (remote[KEYS.ONE_TIME_ORDERS]) {
      const lokal = readList(KEYS.ONE_TIME_ORDERS, []);
      const idRemote = new Set(remote[KEYS.ONE_TIME_ORDERS].map((x) => String(x.id)));
      const sisaLokal = lokal.filter((x) => !idRemote.has(String(x.id)));
      writeList(KEYS.ONE_TIME_ORDERS, remote[KEYS.ONE_TIME_ORDERS].concat(sisaLokal));
    }
    setPersistHook((key) => {
      if (key !== KEYS.ONE_TIME_ORDERS) return;
      opsRemote.push(key, readList(key, [])).catch(() => { /* tetap lokal */ });
    });
    renderAll();
  } catch (e) {
    /* tetap mode lokal */
  }
})();
