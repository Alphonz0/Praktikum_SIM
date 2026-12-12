import {
  KEYS,
  PAYMENT_TYPES,
  PAYMENT_STATUSES,
  PAYMENT_STATUS_LABEL,
  normalizePaymentStatus,
  validatePaymentInput,
  syncReservationPayment,
  readList,
} from './ops-store.js';

const C = window.StaySyncCrud;
const $ = C.$;

const METHODS = ['QRIS', 'Virtual Account', 'Transfer Bank', 'E-wallet', 'Kartu', 'Tautan Bayar'];
const TYPE_LABEL = Object.fromEntries(PAYMENT_TYPES.map((t) => [t.id, t.label]));
const BADGE = {
  paid: 'success',
  partial: 'info',
  pending: 'warning',
  failed: 'danger',
  refunded: 'neutral',
};

const SEED = [
  { id: 'pay1', code: 'INV-1042', reservationId: 'res1', guest: 'Budi Santoso', type: 'settlement', method: 'QRIS', amount: 1100000, status: 'paid', notes: 'Pelunasan check-in' },
  { id: 'pay2', code: 'INV-1043', reservationId: 'res2', guest: 'Siti Rahmawati', type: 'dp', method: 'Virtual Account', amount: 350000, status: 'partial', notes: 'DP 50% kamar Standard' },
  { id: 'pay3', code: 'INV-1044', reservationId: 'res4', guest: 'Maya Putri', type: 'dp', method: 'Tautan Bayar', amount: 1650000, status: 'pending', notes: 'Menunggu transfer' },
];

function reservationOptions() {
  const list = readList(KEYS.RESERVATIONS, []);
  return [{ value: '', label: 'Tanpa tautan reservasi' }].concat(
    list.map((r) => ({ value: r.id, label: `${r.guest} (${r.roomType}, ${r.checkIn})` }))
  );
}

C.createTableCrud({
  key: KEYS.PAYMENTS,
  seed: SEED,
  idPrefix: 'pay',
  tbodyId: 'pay-rows',
  emptyId: 'pay-empty',
  wrapId: 'pay-table-wrap',
  msgId: 'pay-msg',
  addBtnId: 'btn-add',
  resetBtnId: 'btn-reset',
  addTitle: 'Catat Transaksi Pembayaran',
  editTitle: 'Ubah Transaksi',
  delTitle: 'Hapus Transaksi',
  fields: [
    { id: 'f-code', key: 'code', label: 'Kode faktur', type: 'text', maxlength: 30, placeholder: 'Misal: INV-1045' },
    { id: 'f-res', key: 'reservationId', label: 'Reservasi terkait', type: 'select', options: reservationOptions() },
    { id: 'f-guest', key: 'guest', label: 'Nama tamu', type: 'text', maxlength: 60 },
    { id: 'f-type', key: 'type', label: 'Jenis transaksi', type: 'select', options: PAYMENT_TYPES.map((t) => ({ value: t.id, label: t.label })) },
    { id: 'f-method', key: 'method', label: 'Metode pembayaran', type: 'select', options: METHODS },
    { id: 'f-amount', key: 'amount', label: 'Jumlah (Rp)', type: 'number', min: 0, step: 10000, defaultValue: 500000 },
    { id: 'f-status', key: 'status', label: 'Status transaksi', type: 'select', options: PAYMENT_STATUSES.map((s) => ({ value: s, label: `${PAYMENT_STATUS_LABEL[s]} (${s})` })) },
    { id: 'f-notes', key: 'notes', label: 'Catatan', type: 'text', maxlength: 120, placeholder: 'Opsional' },
  ],
  validate: (v) => {
    const res = validatePaymentInput(v);
    if (!res.ok) return { e: res.error, f: res.field };
    return { ok: res.value };
  },
  renderRow: (r, h) => {
    const st = normalizePaymentStatus(r.status);
    const tr = document.createElement('tr');
    h.cell(tr, r.code);
    h.cell(tr, r.reservationId ? `${r.guest} (${r.reservationId})` : r.guest);
    h.cell(tr, TYPE_LABEL[r.type] || 'DP / Uang Muka');
    h.cell(tr, r.method);
    h.cell(tr, h.rupiah(r.amount));
    h.badgeCell(tr, PAYMENT_STATUS_LABEL[st] || st, BADGE[st] || 'neutral');
    h.actionCell(tr, r.id);
    return tr;
  },
  onRender: (all) => {
    const ok = all.filter((x) => {
      const st = normalizePaymentStatus(x.status);
      return st === 'paid' || st === 'partial';
    });
    const wait = all.filter((x) => normalizePaymentStatus(x.status) === 'pending');
    const fail = all.filter((x) => {
      const st = normalizePaymentStatus(x.status);
      return st === 'failed' || st === 'refunded';
    });
    const sum = (arr) => arr.reduce((s, x) => s + Number(x.amount || 0), 0);
    $('st-total').textContent = all.length;
    $('st-ok').textContent = ok.length;
    $('st-ok-amt').textContent = C.rupiah(sum(ok));
    $('st-wait').textContent = wait.length;
    $('st-wait-amt').textContent = C.rupiah(sum(wait));
    $('st-fail').textContent = fail.length;

    const seen = new Set();
    all.forEach((p) => {
      if (p.reservationId && !seen.has(p.reservationId)) {
        seen.add(p.reservationId);
        syncReservationPayment(p.reservationId);
      }
    });
  },
  deleteConfirm: (r) => `Hapus transaksi ${r.code} (${r.guest})?`,
});
