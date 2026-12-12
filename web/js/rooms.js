/**
 * StaySync — controller halaman Kelola Kamar.
 *
 * Mode data (dipilih otomatis):
 *  - "db"    : pengguna login Supabase -> CRUD nyata ke tabel rooms (RLS).
 *  - "local" : mode prototipe -> data contoh di localStorage.
 * Logika UI tidak berubah; yang diganti hanya lapisan penyimpanannya.
 */
import { getSession, roomsApi } from './db.js';

(async function () {
  'use strict';
  var KEY = 'staysync.rooms.v1';
  var TYPES = ['Standard', 'Deluxe', 'Family Suite'];
  var STATUSES = ['Tersedia', 'Terisi', 'Diblokir'];
  var BADGE = { Tersedia: 'success', Terisi: 'danger', Diblokir: 'neutral' };
  var SEED = [
    { id: 's1', number: '101', type: 'Standard', capacity: 2, price: 350000, status: 'Tersedia' },
    { id: 's2', number: '102', type: 'Standard', capacity: 2, price: 350000, status: 'Terisi' },
    { id: 's3', number: '201', type: 'Deluxe', capacity: 3, price: 550000, status: 'Diblokir' },
    { id: 's4', number: '301', type: 'Family Suite', capacity: 5, price: 850000, status: 'Tersedia' }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var rows = $('room-rows'), empty = $('room-empty'), msg = $('room-msg');
  var dlg = $('room-dialog'), form = $('room-form'), err = $('form-error');
  var delDlg = $('del-dialog');

  var session = null;
  var mode = 'local';
  var rooms = [];
  var editingId = null;
  var deletingId = null;

  function copy(list) { return list.map(function (r) { return Object.assign({}, r); }); }
  function loadLocal() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { var d = JSON.parse(raw); if (Array.isArray(d)) { return d; } }
    } catch (e) { /* penyimpanan tidak tersedia atau rusak */ }
    return copy(SEED);
  }
  function saveLocal() {
    try { localStorage.setItem(KEY, JSON.stringify(rooms)); return true; }
    catch (e) { say('Data tidak bisa disimpan di browser ini.'); return false; }
  }
  /** Muat daftar kamar sesuai mode data. */
  async function load() {
    if (mode === 'db') {
      try {
        var hasil = await roomsApi.list();
        mirrorLocal();
        return hasil;
      }
      catch (e) { say('Gagal memuat dari Supabase: ' + e.message + ' — memakai data lokal.'); }
    }
    return loadLocal();
  }
  /**
   * Cermin ke localStorage + acara staysync:changed agar Dashboard,
   * Housekeeping, dan modul lain yang membaca StaySyncStore tetap sinkron
   * dengan data Supabase (sumber kebenaran) tanpa reload halaman.
   */
  function mirrorLocal() {
    try { localStorage.setItem(KEY, JSON.stringify(rooms)); } catch (e) { /* abaikan */ }
    try {
      window.dispatchEvent(new CustomEvent('staysync:changed', { detail: { key: KEY, source: 'rooms' } }));
    } catch (e) { /* abaikan di luar browser */ }
  }
  function say(t) { msg.textContent = t; }
  function rupiah(n) { return 'Rp' + Number(n).toLocaleString('id-ID'); }
  function openDialog(d) { if (typeof d.showModal === 'function') { d.showModal(); } else { d.setAttribute('open', ''); } }
  function closeDialog(d) { if (typeof d.close === 'function') { d.close(); } else { d.removeAttribute('open'); } }
  function cell(tr, text) { var td = document.createElement('td'); td.textContent = text; tr.appendChild(td); return td; }
  function button(text, action, id, cls) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'btn btn--sm ' + cls; b.textContent = text;
    b.setAttribute('data-action', action); b.setAttribute('data-id', id);
    return b;
  }

  function render() {
    rooms.sort(function (a, b) { return a.number.localeCompare(b.number, 'id', { numeric: true }); });
    rows.textContent = '';
    rooms.forEach(function (r) {
      var tr = document.createElement('tr');
      cell(tr, r.number); cell(tr, r.type); cell(tr, String(r.capacity)); cell(tr, rupiah(r.price));
      var st = document.createElement('td'), badge = document.createElement('span');
      badge.className = 'badge badge--' + (BADGE[r.status] || 'neutral'); badge.textContent = r.status;
      st.appendChild(badge); tr.appendChild(st);
      var act = document.createElement('td'), wrap = document.createElement('div');
      wrap.className = 'row-actions';
      wrap.appendChild(button('Ubah', 'edit', r.id, ''));
      wrap.appendChild(button('Hapus', 'delete', r.id, 'btn--danger'));
      act.appendChild(wrap); tr.appendChild(act); rows.appendChild(tr);
    });
    empty.hidden = rooms.length > 0;
    $('room-table-wrap').hidden = rooms.length === 0;
    $('st-total').textContent = rooms.length;
    $('st-free').textContent = rooms.filter(function (r) { return r.status === 'Tersedia'; }).length;
    $('st-busy').textContent = rooms.filter(function (r) { return r.status === 'Terisi'; }).length;
  }

  function fill(sel, list) {
    list.forEach(function (v) { var o = document.createElement('option'); o.value = v; o.textContent = v; sel.appendChild(o); });
  }
  fill($('f-type'), TYPES); fill($('f-status'), STATUSES);

  function find(id) { return rooms.filter(function (r) { return r.id === id; })[0]; }
  function openForm(room) {
    editingId = room ? room.id : null;
    $('dlg-title').textContent = room ? 'Ubah kamar' : 'Tambah kamar';
    $('f-number').value = room ? room.number : '';
    $('f-type').value = room ? room.type : TYPES[0];
    $('f-capacity').value = room ? room.capacity : 2;
    $('f-price').value = room ? room.price : '';
    $('f-status').value = room ? room.status : STATUSES[0];
    err.textContent = '';
    openDialog(dlg); $('f-number').focus();
  }
  function validate() {
    var number = $('f-number').value.trim();
    var cap = Number($('f-capacity').value), price = Number($('f-price').value);
    var type = $('f-type').value, status = $('f-status').value;
    if (!number || number.length > 10) { return { e: 'Nomor kamar wajib diisi, maksimal 10 karakter.', f: 'f-number' }; }
    var dup = rooms.some(function (r) { return r.id !== editingId && r.number.toLowerCase() === number.toLowerCase(); });
    if (dup) { return { e: 'Nomor kamar ' + number + ' sudah dipakai.', f: 'f-number' }; }
    if (TYPES.indexOf(type) < 0) { return { e: 'Tipe kamar tidak valid.', f: 'f-type' }; }
    if (!Number.isInteger(cap) || cap < 1 || cap > 20) { return { e: 'Kapasitas harus bilangan bulat 1 sampai 20.', f: 'f-capacity' }; }
    if ($('f-price').value === '' || !Number.isInteger(price) || price < 0 || price > 100000000) { return { e: 'Harga harus bilangan bulat Rupiah, 0 sampai 100.000.000.', f: 'f-price' }; }
    if (STATUSES.indexOf(status) < 0) { return { e: 'Status tidak valid.', f: 'f-status' }; }
    return { ok: { number: number, type: type, capacity: cap, price: price, status: status } };
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var v = validate();
    if (!v.ok) { err.textContent = v.e; $(v.f).focus(); return; }
    var simpan = Promise.resolve();
    if (mode === 'db') {
      simpan = editingId
        ? roomsApi.update(editingId, v.ok).then(function (updated) { Object.assign(find(editingId), updated, v.ok); })
        : roomsApi.create(v.ok).then(function (created) { rooms.push(created); });
    } else {
      simpan = new Promise(function (res) {
        if (editingId) { Object.assign(find(editingId), v.ok); }
        else { rooms.push(Object.assign({ id: 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }, v.ok)); }
        res();
      });
    }
    simpan.then(function () {
      err.textContent = '';
      if (editingId) { say('Kamar ' + v.ok.number + ' diperbarui.'); }
      else { say('Kamar ' + v.ok.number + ' ditambahkan.'); }
      if (mode === 'local') { saveLocal(); } else { mirrorLocal(); }
      render(); closeDialog(dlg);
    }).catch(function (e) {
      err.textContent = 'Gagal menyimpan: ' + (e && e.message ? e.message : e);
    });
  });

  rows.addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-action]');
    if (!b) { return; }
    var room = find(b.getAttribute('data-id'));
    if (!room) { return; }
    if (b.getAttribute('data-action') === 'edit') { openForm(room); return; }
    if (room.status === 'Terisi') { say('Kamar ' + room.number + ' sedang terisi dan tidak bisa dihapus. Ubah statusnya dulu.'); return; }
    deletingId = room.id;
    $('del-text').textContent = 'Hapus kamar ' + room.number + '? Tindakan ini tidak bisa dibatalkan.';
    openDialog(delDlg);
  });

  $('btn-add').addEventListener('click', function () { openForm(null); });
  $('btn-cancel').addEventListener('click', function () { closeDialog(dlg); });
  $('del-cancel').addEventListener('click', function () { closeDialog(delDlg); });
  $('del-ok').addEventListener('click', function () {
    var room = find(deletingId);
    var hapus = mode === 'db' ? roomsApi.remove(deletingId) : Promise.resolve();
    hapus.then(function () {
      rooms = rooms.filter(function (r) { return r.id !== deletingId; });
      if (room) { say('Kamar ' + room.number + ' dihapus.'); }
      if (mode === 'local') { saveLocal(); } else { mirrorLocal(); }
      render(); closeDialog(delDlg);
    }).catch(function (e) {
      say('Gagal menghapus: ' + (e && e.message ? e.message : e));
      closeDialog(delDlg);
    });
  });
  if ($('btn-reset')) {
    $('btn-reset').addEventListener('click', function () { rooms = copy(SEED); saveLocal(); render(); say('Data contoh dikembalikan.'); });
  }

  // Inisialisasi: tentukan mode data dari sesi Supabase, lalu render.
  try {
    session = await getSession();
    mode = session ? 'db' : 'local';
  } catch (e) { mode = 'local'; }
  if (mode === 'db') {
    say('Mode database: perubahan tersimpan di Supabase.');
    if ($('btn-reset')) { $('btn-reset').hidden = true; }
  } else {
    say('Mode prototipe: data tersimpan di browser (login untuk menyimpan ke database).');
  }
  rooms = await load();
  render();

  // Sinkron balik: perubahan dari modul lain (mis. Dashboard menyelaraskan
  // status kamar) ikut tersimpan ke Supabase. Beri jeda agar pushRemote
  // pihak lain selesai dahulu sebelum data ditarik ulang.
  var syncTimer = null;
  try {
    window.addEventListener('staysync:changed', function (ev) {
      if (mode !== 'db') return;
      if (!ev || !ev.detail || ev.detail.key !== KEY) return;
      if (ev.detail.source === 'rooms') return;
      clearTimeout(syncTimer);
      syncTimer = setTimeout(async function () {
        try { rooms = await roomsApi.list(); render(); mirrorLocal(); } catch (e) { /* biarkan data terakhir */ }
      }, 900);
    });
  } catch (e) { /* lingkungan tanpa window */ }
})();