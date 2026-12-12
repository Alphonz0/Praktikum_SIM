/**
 * StaySync — lapisan data & integrasi Operasional Penginapan dan Transaksi.
 *
 * Menghubungkan 4 modul utama secara konsisten:
 * 1. Payment <-> Reservasi (sinkronisasi status pembayaran otomatis)
 * 2. Housekeeping <-> Kamar <-> Staf (validasi kesiapan kamar, tugas, log)
 * 3. Tim & RBAC (role: admin, receptionist, housekeeper, finance)
 * 4. Langganan One-Time Payment (paket aktivasi & add-on sekali bayar)
 *
 * Menggunakan adapter penyimpanan agar bisa berjalan di browser (localStorage)
 * maupun diuji langsung lewat `node --test`.
 */

export const KEYS = {
  RESERVATIONS: 'staysync.reservations.v1',
  PAYMENTS: 'staysync.payments.v1',
  ROOMS: 'staysync.rooms.v1',
  HK_ROOMS: 'staysync.hk-rooms.v1',
  HK_TASKS: 'staysync.hk-tasks.v1',
  HK_LOGS: 'staysync.hk-logs.v1',
  TEAM: 'staysync.team.v1',
  ONE_TIME_ORDERS: 'staysync.onetime.orders.v1',
  ACTIVE_ROLE: 'staysync.auth.active-role.v1',
};

const memory = new Map();

export const localStorageAdapter = {
  get(key) {
    try {
      if (typeof localStorage !== 'undefined') return localStorage.getItem(key);
    } catch (e) { /* mode privat */ }
    return memory.has(key) ? memory.get(key) : null;
  },
  set(key, value) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, value);
        return true;
      }
    } catch (e) { /* jatuh ke memori */ }
    memory.set(key, value);
    return true;
  },
  remove(key) {
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
    } catch (e) { /* abaikan */ }
    memory.delete(key);
  },
};

let adapter = localStorageAdapter;

export function setStorageAdapter(next) {
  adapter = next || localStorageAdapter;
}

export function readList(key, fallback = []) {
  const raw = adapter.get(key);
  if (!raw) return fallback.map((x) => ({ ...x }));
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback.map((x) => ({ ...x }));
  } catch (e) {
    return fallback.map((x) => ({ ...x }));
  }
}

export function writeList(key, list) {
  const ok = adapter.set(key, JSON.stringify(list));
  /* Hook persist (dipasang db.js): dorong perubahan ke Supabase secara
     fire-and-forget; kegagalan jaringan tidak boleh mengganggu UI. */
  if (ok && persistHook) {
    try { persistHook(key); } catch (e) { /* abaikan */ }
  }
  return ok;
}

/**
 * Hook persist: dipasang lapisan database (db.js) saat pengguna login agar
 * perubahan operasional (tugas, log, langganan) tersimpan ke Supabase.
 */
let persistHook = null;
export function setPersistHook(fn) {
  persistHook = typeof fn === 'function' ? fn : null;
}

export function makeId(prefix = 'id') {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/* ------------------------------------------------------------------ *
 * 1. Payment <-> Reservasi
 * ------------------------------------------------------------------ */

export const PAYMENT_TYPES = [
  { id: 'dp', label: 'DP / Uang Muka' },
  { id: 'settlement', label: 'Pelunasan' },
  { id: 'refund', label: 'Refund' },
  { id: 'cancel', label: 'Pembatalan' },
];

export const PAYMENT_STATUSES = ['pending', 'paid', 'partial', 'failed', 'refunded'];

export const PAYMENT_STATUS_LABEL = {
  pending: 'Menunggu',
  paid: 'Lunas',
  partial: 'Sebagian (DP)',
  failed: 'Gagal',
  refunded: 'Refund',
};

export function normalizePaymentStatus(status) {
  const s = String(status || '').trim().toLowerCase();
  if (s === 'paid' || s === 'berhasil' || s === 'lunas') return 'paid';
  if (s === 'partial' || s === 'dp' || s === 'dp 50%') return 'partial';
  if (s === 'failed' || s === 'gagal') return 'failed';
  if (s === 'refunded' || s === 'refund') return 'refunded';
  return 'pending';
}

export function validatePaymentInput(v) {
  const code = String(v.code || '').trim();
  const guest = String(v.guest || '').trim();
  const amount = Number(v.amount);
  const status = normalizePaymentStatus(v.status);
  const type = ['dp', 'settlement', 'refund', 'cancel'].includes(v.type) ? v.type : 'dp';

  if (!code || code.length > 30) {
    return { ok: false, field: 'f-code', error: 'Kode faktur wajib diisi (maks. 30 karakter).' };
  }
  if (!guest) {
    return { ok: false, field: 'f-guest', error: 'Nama tamu wajib diisi.' };
  }
  if (!Number.isFinite(amount) || amount < 0) {
    return { ok: false, field: 'f-amount', error: 'Jumlah pembayaran tidak valid.' };
  }
  return {
    ok: true,
    value: {
      code,
      reservationId: v.reservationId || '',
      guest,
      type,
      method: v.method || 'QRIS',
      amount,
      status,
      notes: String(v.notes || '').trim(),
      paidAt: status === 'paid' || status === 'partial' ? (v.paidAt || new Date().toISOString()) : null,
    },
  };
}

/**
 * Hitung status pembayaran reservasi dari seluruh transaksi terkait,
 * lalu sinkronkan ke staysync.reservations.v1.
 */
export function syncReservationPayment(reservationId) {
  if (!reservationId) return null;
  const reservations = readList(KEYS.RESERVATIONS, []);
  const idx = reservations.findIndex((r) => r.id === reservationId);
  if (idx < 0) return null;

  const payments = readList(KEYS.PAYMENTS, []).filter((p) => p.reservationId === reservationId);
  const res = reservations[idx];
  const totalTagihan = Number(res.total || 0);

  let paidSum = 0;
  let hasRefund = false;
  payments.forEach((p) => {
    const st = normalizePaymentStatus(p.status);
    if (st === 'paid' || st === 'partial') paidSum += Number(p.amount || 0);
    if (st === 'refunded') hasRefund = true;
  });

  let nextPayStatus = 'Belum bayar';
  if (paidSum >= totalTagihan && totalTagihan > 0) {
    nextPayStatus = 'Lunas';
  } else if (paidSum > 0) {
    nextPayStatus = 'DP 50%';
  } else if (hasRefund) {
    nextPayStatus = 'Refund';
  }

  reservations[idx] = { ...res, payment: nextPayStatus };
  writeList(KEYS.RESERVATIONS, reservations);
  return reservations[idx];
}

/* ------------------------------------------------------------------ *
 * 2. Housekeeping <-> Kamar <-> Staf
 * ------------------------------------------------------------------ */

export const CLEANLINESS_STATES = ['clean', 'dirty', 'cleaning_in_progress', 'maintenance'];

export const CLEANLINESS_LABEL = {
  clean: 'Bersih / Siap',
  dirty: 'Kotor',
  cleaning_in_progress: 'Sedang dibersihkan',
  maintenance: 'Perawatan',
};

export function toCleanlinessCode(labelOrCode) {
  const s = String(labelOrCode || '').trim().toLowerCase();
  if (s === 'clean' || s === 'tersedia' || s === 'diperiksa' || s === 'bersih / siap') return 'clean';
  if (s === 'dirty' || s === 'kotor') return 'dirty';
  if (s === 'cleaning_in_progress' || s === 'dibersihkan' || s === 'sedang dibersihkan') return 'cleaning_in_progress';
  if (s === 'maintenance' || s === 'perawatan' || s === 'diblokir') return 'maintenance';
  return 'clean';
}

export function canAssignRoom(room) {
  if (!room) return { ok: false, error: 'Kamar tidak ditemukan.' };
  const code = toCleanlinessCode(room.cleanliness || room.status);
  if (code === 'dirty') {
    return { ok: false, error: `Kamar ${room.number || room.num} masih kotor dan belum siap ditempati.` };
  }
  if (code === 'maintenance') {
    return { ok: false, error: `Kamar ${room.number || room.num} sedang dalam perawatan.` };
  }
  return { ok: true };
}

export function appendHousekeepingLog({ roomNumber, staffName, previousStatus, newStatus, action }) {
  const logs = readList(KEYS.HK_LOGS, []);
  const entry = {
    id: makeId('hkl'),
    roomNumber: String(roomNumber || ''),
    staffName: String(staffName || 'Sistem'),
    previousStatus: String(previousStatus || '-'),
    newStatus: toCleanlinessCode(newStatus),
    action: String(action || 'Pembaruan status'),
    createdAt: new Date().toISOString(),
  };
  logs.unshift(entry);
  writeList(KEYS.HK_LOGS, logs.slice(0, 100));
  return entry;
}

export function updateRoomCleanliness(roomNumber, newCode, staffName = 'Sistem', action = 'Ubah status kebersihan') {
  const code = toCleanlinessCode(newCode);
  const hkLabelMap = {
    clean: 'Tersedia',
    dirty: 'Kotor',
    cleaning_in_progress: 'Dibersihkan',
    maintenance: 'Perawatan',
  };
  const roomLabelMap = {
    clean: 'Tersedia',
    dirty: 'Diblokir',
    cleaning_in_progress: 'Diblokir',
    maintenance: 'Diblokir',
  };

  let prev = '-';
  const hkRooms = readList(KEYS.HK_ROOMS, []);
  const hkIdx = hkRooms.findIndex((r) => String(r.num) === String(roomNumber));
  if (hkIdx >= 0) {
    prev = hkRooms[hkIdx].status;
    hkRooms[hkIdx] = { ...hkRooms[hkIdx], status: hkLabelMap[code], cleanliness: code };
    writeList(KEYS.HK_ROOMS, hkRooms);
  }

  const rooms = readList(KEYS.ROOMS, []);
  const rmIdx = rooms.findIndex((r) => String(r.number) === String(roomNumber));
  if (rmIdx >= 0) {
    if (prev === '-') prev = rooms[rmIdx].status;
    rooms[rmIdx] = { ...rooms[rmIdx], status: roomLabelMap[code], cleanliness: code };
    writeList(KEYS.ROOMS, rooms);
  }

  return appendHousekeepingLog({
    roomNumber,
    staffName,
    previousStatus: prev,
    newStatus: code,
    action,
  });
}

export function handleGuestCheckout(roomNumber, staffName = 'Resepsionis') {
  const log = updateRoomCleanliness(roomNumber, 'dirty', staffName, 'Tamu check-out (otomatis kotor)');
  const tasks = readList(KEYS.HK_TASKS, []);
  const ticket = {
    id: makeId('t'),
    roomNumber: String(roomNumber),
    title: `Bersihkan kamar ${roomNumber} (Check-out)`,
    staff: 'Belum ditugaskan',
    deadline: 'Segera',
    prio: 'Tinggi',
    col: 'Belum dikerjakan',
  };
  tasks.unshift(ticket);
  writeList(KEYS.HK_TASKS, tasks);
  return { log, ticket };
}

/* ------------------------------------------------------------------ *
 * 3. Tim & RBAC (Role-Based Access Control)
 * ------------------------------------------------------------------ */

export const RBAC_ROLES = ['admin', 'receptionist', 'housekeeper', 'finance'];

export const ROLE_LABELS = {
  admin: 'Admin / Pemilik',
  receptionist: 'Resepsionis',
  housekeeper: 'Housekeeper',
  finance: 'Finance',
};

const ROLE_MATRIX = {
  admin: {
    'index.html': 'write',
    'reservations.html': 'write',
    'calendar.html': 'write',
    'rooms.html': 'write',
    'channels.html': 'write',
    'ical-sync.html': 'write',
    'inbox.html': 'write',
    'guest-crm.html': 'write',
    'guest-experience.html': 'write',
    'payments.html': 'write',
    'direct-booking.html': 'write',
    'housekeeping.html': 'write',
    'team.html': 'write',
    'marketing.html': 'write',
    'ai-assistant.html': 'write',
    'insights.html': 'write',
    'finance.html': 'write',
    'reports.html': 'write',
    'settings.html': 'write',
    'subscription.html': 'write',
  },
  receptionist: {
    'index.html': 'read',
    'reservations.html': 'write',
    'calendar.html': 'write',
    'rooms.html': 'read',
    'inbox.html': 'write',
    'guest-crm.html': 'write',
    'guest-experience.html': 'write',
    'payments.html': 'read',
    'housekeeping.html': 'read',
    'direct-booking.html': 'read',
  },
  housekeeper: {
    'index.html': 'read',
    'rooms.html': 'read',
    'housekeeping.html': 'write',
  },
  finance: {
    'index.html': 'read',
    'reservations.html': 'read',
    'payments.html': 'write',
    'finance.html': 'write',
    'reports.html': 'write',
    'subscription.html': 'write',
  },
};

export function normalizeRole(role) {
  const r = String(role || '').trim().toLowerCase();
  if (r === 'pemilik' || r === 'owner' || r === 'admin') return 'admin';
  if (r === 'resepsionis' || r === 'receptionist' || r === 'staf reservasi') return 'receptionist';
  if (r === 'housekeeping' || r === 'housekeeper') return 'housekeeper';
  if (r === 'keuangan' || r === 'finance') return 'finance';
  return 'admin';
}

export function getModulePermission(role, file) {
  const norm = normalizeRole(role);
  const table = ROLE_MATRIX[norm] || ROLE_MATRIX.admin;
  return table[file] || 'none';
}

export function canAccessModule(role, file) {
  return getModulePermission(role, file) !== 'none';
}

export function canEditModule(role, file) {
  return getModulePermission(role, file) === 'write';
}

/* ------------------------------------------------------------------ *
 * 4. Langganan (One-Time Payment)
 * ------------------------------------------------------------------ */

export const ONE_TIME_PACKAGES = [
  {
    code: 'ACTIVATION_BASIC',
    name: 'Aktivasi Sistem Dasar',
    price: 299000,
    summary: 'Aktivasi lisensi StaySync seumur hidup untuk 1 properti (hingga 15 kamar).',
  },
  {
    code: 'CHANNEL_PRO',
    name: 'Paket Channel Manager Pro',
    price: 599000,
    summary: 'Sinkronisasi iCal tanpa batas, deteksi overbooking, & hingga 30 kamar.',
  },
  {
    code: 'ADDON_EXTRA_STAFF',
    name: 'Add-on Ekspansi 10 Staf',
    price: 149000,
    summary: 'Tambahan kuota 10 akun staf & kontrol akses RBAC (sekali bayar).',
  },
  {
    code: 'ADDON_WHATSAPP',
    name: 'Add-on Template Notifikasi',
    price: 199000,
    summary: 'Paket otomasi template pesan check-in & faktur tamu (sekali bayar).',
  },
];

export function createOneTimeOrder({ packageCode, method = 'QRIS' }) {
  const pkg = ONE_TIME_PACKAGES.find((p) => p.code === packageCode);
  if (!pkg) return { ok: false, error: 'Paket tidak ditemukan.' };
  const orders = readList(KEYS.ONE_TIME_ORDERS, []);
  const order = {
    id: makeId('otp'),
    orderCode: `OTP-${Date.now().toString().slice(-6)}`,
    packageCode: pkg.code,
    packageName: pkg.name,
    amount: pkg.price,
    method,
    status: 'pending',
    createdAt: new Date().toISOString(),
    paidAt: null,
  };
  orders.unshift(order);
  writeList(KEYS.ONE_TIME_ORDERS, orders);
  return { ok: true, order };
}

export function confirmOneTimeOrder(orderId) {
  const orders = readList(KEYS.ONE_TIME_ORDERS, []);
  const idx = orders.findIndex((o) => o.id === orderId);
  if (idx < 0) return { ok: false, error: 'Tagihan tidak ditemukan.' };
  orders[idx] = {
    ...orders[idx],
    status: 'active',
    paidAt: new Date().toISOString(),
  };
  writeList(KEYS.ONE_TIME_ORDERS, orders);
  return { ok: true, order: orders[idx] };
}
