/**
 * Uji modul Operasional Penginapan & Transaksi (ops-store.js).
 * Jalankan: node --test tests/
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  KEYS,
  setStorageAdapter,
  writeList,
  readList,
  validatePaymentInput,
  syncReservationPayment,
  canAssignRoom,
  updateRoomCleanliness,
  handleGuestCheckout,
  canAccessModule,
  canEditModule,
  createOneTimeOrder,
  confirmOneTimeOrder,
} from '../js/ops-store.js';

function useMemory() {
  const map = new Map();
  setStorageAdapter({
    get: (k) => (map.has(k) ? map.get(k) : null),
    set: (k, v) => { map.set(k, v); return true; },
    remove: (k) => { map.delete(k); },
  });
}

test('validatePaymentInput memvalidasi kode, tamu, dan jumlah', () => {
  assert.equal(validatePaymentInput({ code: '', guest: 'Budi', amount: 100000 }).ok, false);
  assert.equal(validatePaymentInput({ code: 'INV-1', guest: 'Budi', amount: -50 }).ok, false);
  const ok = validatePaymentInput({ code: 'INV-1', guest: 'Budi', amount: 500000, status: 'paid', type: 'settlement' });
  assert.equal(ok.ok, true);
  assert.equal(ok.value.status, 'paid');
});

test('syncReservationPayment menyinkronkan status pembayaran reservasi', () => {
  useMemory();
  writeList(KEYS.RESERVATIONS, [{ id: 'res1', guest: 'Budi', total: 1000000, payment: 'Belum bayar' }]);
  writeList(KEYS.PAYMENTS, [{ id: 'p1', reservationId: 'res1', amount: 500000, status: 'partial' }]);
  assert.equal(syncReservationPayment('res1').payment, 'DP 50%');

  writeList(KEYS.PAYMENTS, [
    { id: 'p1', reservationId: 'res1', amount: 500000, status: 'partial' },
    { id: 'p2', reservationId: 'res1', amount: 500000, status: 'paid' },
  ]);
  assert.equal(syncReservationPayment('res1').payment, 'Lunas');
});

test('canAssignRoom menolak kamar dirty atau maintenance', () => {
  assert.equal(canAssignRoom({ number: '101', status: 'Tersedia' }).ok, true);
  assert.equal(canAssignRoom({ number: '103', status: 'Kotor' }).ok, false);
  assert.equal(canAssignRoom({ number: '202', status: 'Perawatan' }).ok, false);
});

test('handleGuestCheckout menandai kamar kotor, membuat tiket, dan mencatat log', () => {
  useMemory();
  writeList(KEYS.HK_ROOMS, [{ num: '101', status: 'Terisi' }]);
  writeList(KEYS.ROOMS, [{ id: 'r1', number: '101', status: 'Terisi' }]);
  const res = handleGuestCheckout('101', 'Rina');
  assert.equal(res.log.newStatus, 'dirty');
  assert.equal(readList(KEYS.HK_ROOMS)[0].status, 'Kotor');
  assert.equal(readList(KEYS.HK_TASKS).length, 1);

  updateRoomCleanliness('101', 'clean', 'Sari', 'Selesai dibersihkan');
  assert.equal(readList(KEYS.HK_ROOMS)[0].status, 'Tersedia');
});

test('RBAC membatasi akses dan edit sesuai role', () => {
  assert.equal(canAccessModule('admin', 'team.html'), true);
  assert.equal(canAccessModule('housekeeper', 'housekeeping.html'), true);
  assert.equal(canEditModule('housekeeper', 'housekeeping.html'), true);
  assert.equal(canAccessModule('housekeeper', 'payments.html'), false);
  assert.equal(canAccessModule('finance', 'payments.html'), true);
  assert.equal(canAccessModule('finance', 'team.html'), false);
});

test('One-Time Payment membuat tagihan pending lalu aktif saat dikonfirmasi', () => {
  useMemory();
  const created = createOneTimeOrder({ packageCode: 'CHANNEL_PRO', method: 'QRIS' });
  assert.equal(created.ok, true);
  assert.equal(created.order.status, 'pending');

  const confirmed = confirmOneTimeOrder(created.order.id);
  assert.equal(confirmed.ok, true);
  assert.equal(confirmed.order.status, 'active');
});
