import {
  KEYS,
  CLEANLINESS_LABEL,
  updateRoomCleanliness,
  handleGuestCheckout,
  readList,
  writeList,
  setPersistHook,
} from './ops-store.js';
import { getSession, opsRemote } from './db.js';

const C = window.StaySyncCrud;
const $ = C.$;

const ROOM_STATES = ['Tersedia', 'Terisi', 'Kotor', 'Dibersihkan', 'Diperiksa', 'Perawatan'];
const ROOM_CLS = {
  Tersedia: 'rt--ok',
  Terisi: 'rt--occ',
  Kotor: 'rt--dirty',
  Dibersihkan: 'rt--clean',
  Diperiksa: 'rt--insp',
  Perawatan: 'rt--mnt',
};

const SEED_ROOMS = [
  { num: '101', status: 'Tersedia' }, { num: '102', status: 'Terisi' }, { num: '103', status: 'Kotor' },
  { num: '104', status: 'Dibersihkan' }, { num: '105', status: 'Diperiksa' }, { num: '106', status: 'Terisi' },
  { num: '201', status: 'Tersedia' }, { num: '202', status: 'Perawatan' }, { num: '203', status: 'Kotor' },
  { num: '204', status: 'Terisi' }, { num: '301', status: 'Tersedia' }, { num: '302', status: 'Dibersihkan' },
];

const COLS = ['Belum dikerjakan', 'Sedang dikerjakan', 'Perlu diperiksa', 'Selesai'];
const PRIO_CLS = { Tinggi: 'task--high', Sedang: 'task--mid', Rendah: 'task--low' };
const SEED_TASKS = [
  { id: 't1', roomNumber: '103', title: 'Bersihkan kamar 103', staff: 'Sari', deadline: 'sebelum 14:00', prio: 'Tinggi', col: 'Belum dikerjakan' },
  { id: 't2', roomNumber: '203', title: 'Bersihkan kamar 203', staff: 'Sari', deadline: 'sebelum 16:00', prio: 'Sedang', col: 'Belum dikerjakan' },
  { id: 't3', roomNumber: '104', title: 'Bersihkan kamar 104', staff: 'Wati', deadline: 'sebelum 13:00', prio: 'Tinggi', col: 'Sedang dikerjakan' },
  { id: 't4', roomNumber: '302', title: 'Ganti seprai kamar 302', staff: 'Wati', deadline: 'hari ini', prio: 'Rendah', col: 'Sedang dikerjakan' },
  { id: 't5', roomNumber: '105', title: 'Periksa kamar 105', staff: 'Rina', deadline: 'sebelum 12:00', prio: 'Sedang', col: 'Perlu diperiksa' },
  { id: 't6', roomNumber: '101', title: 'Bersihkan kamar 101', staff: 'Sari', deadline: '08:30', prio: 'Rendah', col: 'Selesai' },
];

const CHECK_KEY = 'staysync.hk-checklist.v1';
const MAINT_KEY = 'staysync.hk-maintenance.v1';
const SEED_CHECK = [
  { id: 'c0', text: 'Cek kamar check-out hari ini', done: true },
  { id: 'c1', text: 'Siapkan kamar check-in hari ini', done: true },
  { id: 'c2', text: 'Periksa stok handuk dan sabun', done: false },
  { id: 'c3', text: 'Cek lampu dan AC area umum', done: false },
];
const MAINT_ST = ['Menunggu', 'Dalam perbaikan', 'Selesai'];
const MAINT_BADGE = { Menunggu: 'neutral', 'Dalam perbaikan': 'warning', Selesai: 'success' };
const SEED_MAINT = [
  { id: 'm1', room: '202', issue: 'AC bocor', staff: 'Pak Hadi', status: 'Dalam perbaikan', cost: 350000 },
  { id: 'm2', room: '203', issue: 'Keran wastafel macet', staff: 'Pak Hadi', status: 'Menunggu', cost: 120000 },
];

let hkRooms = C.load(KEYS.HK_ROOMS, SEED_ROOMS);
let tasks = C.load(KEYS.HK_TASKS, SEED_TASKS);
let checks = C.load(CHECK_KEY, SEED_CHECK);

function staffNames() {
  const team = readList(KEYS.TEAM, []);
  const names = team.map((m) => m.name).filter(Boolean);
  return names.length ? names : ['Sari', 'Wati', 'Rina', 'Pak Hadi'];
}

function renderLogs() {
  const tbody = $('hk-log-rows');
  if (!tbody) return;
  tbody.textContent = '';
  const logs = readList(KEYS.HK_LOGS, []);
  if (!logs.length) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 5;
    td.className = 'cell-muted';
    td.textContent = 'Belum ada riwayat perubahan status kamar.';
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }
  logs.slice(0, 15).forEach((l) => {
    const tr = document.createElement('tr');
    const dt = l.createdAt ? new Date(l.createdAt).toLocaleString('id-ID', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' }) : '-';
    C.cell(tr, dt);
    C.cell(tr, l.roomNumber || '-');
    C.cell(tr, l.staffName || 'Sistem');
    C.cell(tr, `${l.previousStatus} → ${CLEANLINESS_LABEL[l.newStatus] || l.newStatus}`);
    C.cell(tr, l.action || '-');
    tbody.appendChild(tr);
  });
}

function renderRooms() {
  const grid = $('hk-rooms-grid');
  const sel = $('hk-checkout-room');
  if (!grid) return;
  grid.textContent = '';
  if (sel) sel.textContent = '';

  const counts = {};
  ROOM_STATES.forEach((s) => { counts[s] = 0; });

  hkRooms.forEach((rm, idx) => {
    counts[rm.status] = (counts[rm.status] || 0) + 1;
    if (sel) {
      const opt = document.createElement('option');
      opt.value = rm.num;
      opt.textContent = `Kamar ${rm.num} (${rm.status})`;
      sel.appendChild(opt);
    }
    const tile = C.el('button', `rt ${ROOM_CLS[rm.status] || 'rt--ok'}`);
    tile.type = 'button';
    tile.style.border = '0';
    tile.style.cursor = 'pointer';
    tile.title = `Klik untuk ubah status kamar ${rm.num}`;
    tile.appendChild(C.el('strong', '', rm.num));
    tile.appendChild(C.el('span', '', rm.status));
    tile.addEventListener('click', () => {
      const nextIdx = (ROOM_STATES.indexOf(rm.status) + 1) % ROOM_STATES.length;
      const nextStatus = ROOM_STATES[nextIdx];
      hkRooms[idx].status = nextStatus;
      C.save(KEYS.HK_ROOMS, hkRooms);
      updateRoomCleanliness(rm.num, nextStatus, 'Staf Housekeeping', 'Klik ubin status kamar');
      renderRooms();
      renderLogs();
      $('hk-msg').textContent = `Status kamar ${rm.num} diubah ke ${nextStatus} & disinkronkan ke modul Kamar.`;
    });
    grid.appendChild(tile);
  });

  $('st-ok').textContent = String(counts.Tersedia || 0);
  $('st-occ').textContent = String(counts.Terisi || 0);
  $('st-dirty').textContent = String(counts.Kotor || 0);
  $('st-clean').textContent = String(counts.Dibersihkan || 0);
  $('st-insp').textContent = String(counts.Diperiksa || 0);
  $('st-mnt').textContent = String(counts.Perawatan || 0);
}

function renderKanban() {
  const board = $('hk-kanban');
  if (!board) return;
  board.textContent = '';
  COLS.forEach((col, colIdx) => {
    const colTasks = tasks.filter((t) => t.col === col);
    const box = C.el('section', 'col');
    const head = C.el('div', 'col__head');
    head.appendChild(C.el('span', '', col));
    head.appendChild(C.el('span', 'badge badge--neutral', String(colTasks.length)));
    box.appendChild(head);

    colTasks.forEach((t) => {
      const card = C.el('article', `task ${PRIO_CLS[t.prio] || 'task--mid'}`);
      card.appendChild(C.el('strong', '', t.title));
      card.appendChild(C.el('small', '', `${t.staff} · ${t.deadline}`));
      const acts = C.el('div', 'row-actions');
      acts.style.marginTop = '6px';
      if (colIdx < COLS.length - 1) {
        const nextBtn = C.el('button', 'btn btn--sm', colIdx === COLS.length - 2 ? 'Selesai & Bersih' : 'Lanjut →');
        nextBtn.type = 'button';
        nextBtn.addEventListener('click', () => {
          t.col = COLS[colIdx + 1];
          C.save(KEYS.HK_TASKS, tasks);
          if (t.col === 'Selesai' && t.roomNumber) {
            updateRoomCleanliness(t.roomNumber, 'clean', t.staff || 'Housekeeper', 'Tugas cleaning selesai');
            hkRooms = C.load(KEYS.HK_ROOMS, SEED_ROOMS);
            renderRooms();
            renderLogs();
          }
          renderKanban();
          $('hk-msg').textContent = `Tugas "${t.title}" dipindah ke ${t.col}.`;
        });
        acts.appendChild(nextBtn);
      }
      const delBtn = C.el('button', 'btn btn--sm btn--danger', 'Hapus');
      delBtn.type = 'button';
      delBtn.addEventListener('click', () => {
        tasks = tasks.filter((x) => x.id !== t.id);
        C.save(KEYS.HK_TASKS, tasks);
        renderKanban();
      });
      acts.appendChild(delBtn);
      card.appendChild(acts);
      box.appendChild(card);
    });
    board.appendChild(box);
  });
}

function renderChecklist() {
  const ul = $('hk-checklist');
  if (!ul) return;
  ul.textContent = '';
  checks.forEach((c) => {
    const li = document.createElement('li');
    const lbl = document.createElement('label');
    lbl.style.display = 'flex';
    lbl.style.alignItems = 'center';
    lbl.style.gap = '8px';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = !!c.done;
    cb.addEventListener('change', () => {
      c.done = cb.checked;
      C.save(CHECK_KEY, checks);
    });
    lbl.appendChild(cb);
    lbl.appendChild(document.createTextNode(c.text));
    li.appendChild(lbl);
    ul.appendChild(li);
  });
}

$('btn-hk-checkout').addEventListener('click', () => {
  const roomNum = $('hk-checkout-room').value;
  if (!roomNum) return;
  handleGuestCheckout(roomNum, 'Resepsionis');
  hkRooms = C.load(KEYS.HK_ROOMS, SEED_ROOMS);
  tasks = C.load(KEYS.HK_TASKS, SEED_TASKS);
  renderRooms();
  renderKanban();
  renderLogs();
  $('hk-msg').textContent = `Kamar ${roomNum} check-out: status diubah menjadi Kotor & tiket cleaning dibuat.`;
});

$('btn-add-task').addEventListener('click', () => {
  const roomOpts = hkRooms.map((r) => r.num);
  C.openFormModal({
    title: 'Tambah Tugas Housekeeping',
    fields: [
      { id: 'tf-room', key: 'roomNumber', label: 'Nomor kamar', type: 'select', options: roomOpts },
      { id: 'tf-title', key: 'title', label: 'Judul tugas', type: 'text', maxlength: 80, placeholder: 'Misal: Bersihkan kamar 103' },
      { id: 'tf-staff', key: 'staff', label: 'Petugas (dari Tim)', type: 'select', options: staffNames() },
      { id: 'tf-prio', key: 'prio', label: 'Prioritas', type: 'select', options: ['Tinggi', 'Sedang', 'Rendah'] },
      { id: 'tf-dead', key: 'deadline', label: 'Batas waktu', type: 'text', defaultValue: 'hari ini' },
    ],
    validate: (v) => {
      if (!(v.title || '').trim()) return { e: 'Judul tugas wajib diisi.', f: 'tf-title' };
      return {
        ok: {
          id: `t${Date.now().toString(36)}`,
          roomNumber: v.roomNumber,
          title: v.title.trim(),
          staff: v.staff,
          prio: v.prio,
          deadline: (v.deadline || 'hari ini').trim(),
          col: 'Belum dikerjakan',
        },
      };
    },
    onSubmit: (item) => {
      tasks.unshift(item);
      C.save(KEYS.HK_TASKS, tasks);
      renderKanban();
      $('hk-msg').textContent = `Tugas "${item.title}" ditugaskan ke ${item.staff}.`;
    },
  });
});

$('btn-add-check').addEventListener('click', () => {
  const inp = $('new-check-input');
  const txt = (inp.value || '').trim();
  if (!txt) return;
  checks.push({ id: `c${Date.now().toString(36)}`, text: txt, done: false });
  C.save(CHECK_KEY, checks);
  inp.value = '';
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
  addTitle: 'Tambah Permintaan Perawatan',
  editTitle: 'Ubah Perawatan',
  delTitle: 'Hapus Permintaan Perawatan',
  fields: [
    { id: 'mf-room', key: 'room', label: 'Kamar / Area', type: 'text', maxlength: 30 },
    { id: 'mf-issue', key: 'issue', label: 'Masalah', type: 'text', maxlength: 80 },
    { id: 'mf-staff', key: 'staff', label: 'Petugas', type: 'select', options: staffNames() },
    { id: 'mf-status', key: 'status', label: 'Status', type: 'select', options: MAINT_ST },
    { id: 'mf-cost', key: 'cost', label: 'Perkiraan biaya (Rp)', type: 'number', min: 0, step: 10000, defaultValue: 100000 },
  ],
  validate: (v) => {
    if (!(v.room || '').trim()) return { e: 'Kamar/area wajib diisi.', f: 'mf-room' };
    if (!(v.issue || '').trim()) return { e: 'Masalah wajib diisi.', f: 'mf-issue' };
    return {
      ok: {
        room: v.room.trim(),
        issue: v.issue.trim(),
        staff: v.staff,
        status: v.status,
        cost: Number(v.cost) || 0,
      },
    };
  },
  renderRow: (r, h) => {
    const tr = document.createElement('tr');
    h.cell(tr, r.room);
    h.cell(tr, r.issue);
    h.cell(tr, r.staff);
    h.badgeCell(tr, r.status, MAINT_BADGE[r.status] || 'neutral');
    h.cell(tr, h.rupiah(r.cost));
    h.actionCell(tr, r.id);
    return tr;
  },
  deleteConfirm: (r) => `Hapus permintaan perawatan kamar ${r.room}?`,
});

$('btn-reset').addEventListener('click', () => {
  hkRooms = SEED_ROOMS.map((x) => ({ ...x }));
  tasks = SEED_TASKS.map((x) => ({ ...x }));
  checks = SEED_CHECK.map((x) => ({ ...x }));
  C.save(KEYS.HK_ROOMS, hkRooms);
  C.save(KEYS.HK_TASKS, tasks);
  C.save(CHECK_KEY, checks);
  writeList(KEYS.HK_LOGS, []);
  renderRooms();
  renderKanban();
  renderChecklist();
  renderLogs();
  $('hk-msg').textContent = 'Data contoh housekeeping dikembalikan.';
});

renderRooms();
renderKanban();
renderChecklist();
renderLogs();

/* ------------------------------ mode database ------------------------------ */
/* Saat login Supabase: tugas & log housekeeping ditarik dari database
   (menimpa data lokal — database adalah sumber kebenaran), lalu setiap
   perubahan diteruskan balik lewat hook persist ops-store. */
(async function initHkRemote() {
  try {
    const sesi = await getSession();
    if (!sesi) return;
    const remote = await opsRemote.pull();
    if (remote[KEYS.HK_TASKS]) {
      const gabung = gabungDenganLokal(KEYS.HK_TASKS, remote[KEYS.HK_TASKS]);
      writeList(KEYS.HK_TASKS, gabung);
    }
    if (remote[KEYS.HK_LOGS]) {
      const gabung = gabungDenganLokal(KEYS.HK_LOGS, remote[KEYS.HK_LOGS]);
      writeList(KEYS.HK_LOGS, gabung);
    }
    if (remote[CHECK_KEY]) {
      checks = gabungDenganLokal(CHECK_KEY, remote[CHECK_KEY]);
      C.save(CHECK_KEY, checks);
    }
    if (remote[MAINT_KEY]) {
      writeList(MAINT_KEY, gabungDenganLokal(MAINT_KEY, remote[MAINT_KEY]));
    }
    setPersistHook((key) => {
      if (key !== KEYS.HK_TASKS && key !== KEYS.HK_LOGS) return;
      opsRemote.push(key, readList(key, [])).catch(() => {
        /* jaringan gagal: data tetap aman di localStorage, dicoba lagi nanti */
      });
    });
    /* Checklist & maintenance ditulis lewat crud-kit (C.save) yang tidak
       memakai hook ops-store — pantau event-nya langsung. */
    let timerEkstra = null;
    const dorongEkstra = (key) => {
      clearTimeout(timerEkstra);
      timerEkstra = setTimeout(function () {
        opsRemote.push(key, readList(key, [])).catch(function () { /* tetap lokal */ });
      }, 700);
    };
    window.addEventListener('staysync:changed', function (ev) {
      if (!ev || !ev.detail) return;
      if (ev.detail.key === CHECK_KEY || ev.detail.key === MAINT_KEY) {
        dorongEkstra(ev.detail.key);
      }
    });
    renderRooms();
    renderKanban();
    renderChecklist();
    renderLogs();
  } catch (e) {
    /* tetap mode lokal */
  }
})();

/** Gabungkan data remote dengan lokal (remote menang, lokal unik dipertahankan). */
function gabungDenganLokal(key, remoteList) {
  const lokal = readList(key, []);
  const idRemote = new Set(remoteList.map((x) => String(x.id)));
  const sisaLokal = lokal.filter((x) => !idRemote.has(String(x.id)));
  return remoteList.concat(sisaLokal);
}
