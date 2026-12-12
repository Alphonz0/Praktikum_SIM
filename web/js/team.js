import { KEYS, RBAC_ROLES, ROLE_LABELS, normalizeRole } from './ops-store.js';

const C = window.StaySyncCrud;
const $ = C.$;

const STATUSES = ['Aktif', 'Undangan terkirim', 'Nonaktif'];
const BADGE = { Aktif: 'success', 'Undangan terkirim': 'warning', Nonaktif: 'neutral' };

const SEED = [
  { id: 'tm1', name: 'Pak Joko', email: 'joko@villaasri.example', role: 'admin', status: 'Aktif', lastActive: 'Hari ini, 08:10' },
  { id: 'tm2', name: 'Rina', email: 'rina@villaasri.example', role: 'receptionist', status: 'Aktif', lastActive: 'Hari ini, 09:46' },
  { id: 'tm3', name: 'Sari', email: 'sari@villaasri.example', role: 'housekeeper', status: 'Aktif', lastActive: 'Hari ini, 08:30' },
  { id: 'tm4', name: 'Bu Lestari', email: 'lestari@villaasri.example', role: 'finance', status: 'Undangan terkirim', lastActive: '-' },
];

const roleSel = $('rbac-role-select');
if (roleSel) {
  RBAC_ROLES.forEach((r) => {
    const opt = document.createElement('option');
    opt.value = r;
    opt.textContent = `${ROLE_LABELS[r]} (${r})`;
    roleSel.appendChild(opt);
  });
  try {
    const current = normalizeRole(localStorage.getItem(KEYS.ACTIVE_ROLE) || 'admin');
    roleSel.value = current;
  } catch (e) { /* abaikan */ }
}

const applyBtn = $('btn-rbac-apply');
if (applyBtn && roleSel) {
  applyBtn.addEventListener('click', () => {
    try {
      localStorage.setItem(KEYS.ACTIVE_ROLE, roleSel.value);
    } catch (e) { /* abaikan */ }
    window.location.reload();
  });
}

C.createTableCrud({
  key: KEYS.TEAM,
  seed: SEED,
  idPrefix: 'tm',
  tbodyId: 'team-rows',
  emptyId: 'team-empty',
  wrapId: 'team-table-wrap',
  msgId: 'team-msg',
  addBtnId: 'btn-add',
  resetBtnId: 'btn-reset',
  addTitle: 'Undang Staf Baru',
  editTitle: 'Ubah Anggota Tim',
  delTitle: 'Hapus Anggota Tim',
  fields: [
    { id: 'tf-name', key: 'name', label: 'Nama staf', type: 'text', maxlength: 50 },
    { id: 'tf-email', key: 'email', label: 'Email', type: 'email', maxlength: 80 },
    { id: 'tf-role', key: 'role', label: 'Peran (Role)', type: 'select', options: RBAC_ROLES.map((r) => ({ value: r, label: `${ROLE_LABELS[r]} (${r})` })) },
    { id: 'tf-status', key: 'status', label: 'Status', type: 'select', options: STATUSES },
  ],
  validate: (v) => {
    if (!(v.name || '').trim()) return { e: 'Nama staf wajib diisi.', f: 'tf-name' };
    if (!(v.email || '').trim()) return { e: 'Email wajib diisi.', f: 'tf-email' };
    return {
      ok: {
        name: v.name.trim(),
        email: v.email.trim(),
        role: normalizeRole(v.role),
        status: v.status,
        lastActive: v.status === 'Aktif' ? 'Baru saja' : '-',
      },
    };
  },
  renderRow: (r, h) => {
    const role = normalizeRole(r.role);
    const tr = document.createElement('tr');
    h.cell(tr, r.name);
    h.cell(tr, r.email || '-');
    h.cell(tr, `${ROLE_LABELS[role] || role} (${role})`);
    h.badgeCell(tr, r.status, BADGE[r.status] || 'neutral');
    h.cell(tr, r.lastActive || '-');
    h.actionCell(tr, r.id);
    return tr;
  },
  onRender: (all) => {
    $('st-total').textContent = String(all.length);
    $('st-pending').textContent = String(all.filter((x) => x.status === 'Undangan terkirim').length);
    $('st-limit').textContent = `${all.length} dari 10`;
  },
  deleteConfirm: (r) => `Hapus ${r.name} dari tim?`,
});
