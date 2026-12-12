/**
 * StaySync — petunjuk pertama kali (onboarding).
 *
 * Menampilkan popup selamat datang berisi tips singkat hanya pada kunjungan
 * pertama (penanda di localStorage). Tombol "?" mengambang memungkinkan
 * pengguna membukanya kembali kapan pun.
 *
 * Dimuat hanya dari index.html (dashboard — halaman pendaratan setelah login).
 * Mengikuti konvensi repo: tanpa dependensi, memakai token desain variables.css,
 * semua teks dirender dengan textContent (bukan innerHTML untuk data luar).
 */
(function () {
  'use strict';

  var KEY = 'staysync.onboarding.v1';

  var TIPS = [
    ['📊', 'Sumber data', 'Badge di kartu ringkasan menunjukkan asal data: "Supabase" (tersimpan di database, ikut ke semua perangkat) atau "Lokal" (browser ini saja).'],
    ['🧭', 'Navigasi modul', 'Semua modul ada di bilah samping kiri: Reservasi, Kalender, Kamar, Saluran OTA, Integrasi iCal, Housekeeping, Tim, Laporan, dan lainnya.'],
    ['➕', 'Menambah data', 'Gunakan tombol bertanda "+" di tiap halaman untuk menambah reservasi, kamar, atau staf. Semua perubahan tersimpan otomatis.'],
    ['📅', 'Integrasi iCal', 'Di halaman Integrasi iCal: tempelkan atau sinkronkan feed kalender OTA (Airbnb, Booking.com, dll.) agar tanggal terblokir otomatis.'],
    ['👤', 'Akun & keluar', 'Menu akun di kanan atas berisi profil, peran (RBAC), dan tombol Keluar. Mode demo juga tersedia dari halaman login.'],
  ];

  function tandaiSelesai() {
    try { window.localStorage.setItem(KEY, '1'); } catch (e) { /* penyimpanan diblokir */ }
  }

  function sudahLihat() {
    try { return window.localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function pasangGaya() {
    var style = document.createElement('style');
    style.textContent =
      '.onb-overlay{position:fixed;inset:0;background:rgba(16,24,40,.55);z-index:9998;display:flex;' +
      'align-items:center;justify-content:center;padding:16px;backdrop-filter:blur(2px)}' +
      '.onb-card{background:var(--bg-surface,#fff);color:var(--text-body,var(--gray-700));border-radius:16px;' +
      'box-shadow:var(--shadow-modal,0 24px 64px -16px rgba(16,24,40,.28));max-width:440px;width:100%;' +
      'max-height:88vh;overflow:auto;padding:24px;font-family:inherit}' +
      '.onb-card h2{margin:0 0 4px;color:var(--text-strong,var(--gray-900));font-size:20px}' +
      '.onb-card .onb-sub{margin:0 0 16px;color:var(--text-muted,var(--gray-500));font-size:14px}' +
      '.onb-tip{display:flex;gap:12px;padding:10px 12px;border-radius:10px;background:var(--bg-subtle,var(--gray-50));' +
      'margin-bottom:8px}' +
      '.onb-tip .onb-emoji{font-size:20px;line-height:1.2}' +
      '.onb-tip strong{display:block;color:var(--text-strong,var(--gray-900));font-size:14px;margin-bottom:2px}' +
      '.onb-tip p{margin:0;font-size:13px;line-height:1.5;color:var(--text-body,var(--gray-700))}' +
      '.onb-actions{display:flex;gap:8px;justify-content:flex-end;margin-top:16px;flex-wrap:wrap}' +
      '.onb-btn{border:1px solid var(--border,var(--gray-200));background:var(--bg-surface,#fff);' +
      'color:var(--text-strong,var(--gray-900));border-radius:8px;padding:9px 16px;font-size:14px;' +
      'font-weight:600;cursor:pointer}' +
      '.onb-btn--primary{background:var(--brand-500,#159A91);border-color:var(--brand-500,#159A91);' +
      'color:var(--text-inverse,#fff)}' +
      '.onb-btn--primary:hover{background:var(--brand-600,#0F7F79)}' +
      '.onb-fab{position:fixed;right:18px;bottom:18px;z-index:9997;width:44px;height:44px;border-radius:50%;' +
      'border:1px solid var(--border,var(--gray-200));background:var(--bg-surface,#fff);cursor:pointer;' +
      'box-shadow:var(--shadow-dropdown,0 8px 16px -4px rgba(16,24,40,.08));font-size:20px;line-height:1;' +
      'color:var(--text-strong,var(--gray-900))}' +
      '.onb-fab:hover{background:var(--bg-hover,var(--gray-50))}' +
      '@media (max-width:480px){.onb-card{padding:18px;max-height:92vh}}';
    document.head.appendChild(style);
  }
  function buatTampilan() {
    var overlay = document.createElement('div');
    overlay.className = 'onb-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Petunjuk penggunaan StaySync');

    var card = document.createElement('div');
    card.className = 'onb-card';

    var judul = document.createElement('h2');
    judul.textContent = '👋 Selamat datang di StaySync!';
    card.appendChild(judul);

    var sub = document.createElement('p');
    sub.className = 'onb-sub';
    sub.textContent = 'Channel manager untuk homestay Anda. Berikut 5 hal singkat agar langsung lancar:';
    card.appendChild(sub);

    TIPS.forEach(function (tip) {
      var item = document.createElement('div');
      item.className = 'onb-tip';
      var emoji = document.createElement('span');
      emoji.className = 'onb-emoji';
      emoji.textContent = tip[0];
      var teks = document.createElement('div');
      var strong = document.createElement('strong');
      strong.textContent = tip[1];
      var paragraf = document.createElement('p');
      paragraf.textContent = tip[2];
      teks.appendChild(strong);
      teks.appendChild(paragraf);
      item.appendChild(emoji);
      item.appendChild(teks);
      card.appendChild(item);
    });

    var aksi = document.createElement('div');
    aksi.className = 'onb-actions';

    var tombolTutup = document.createElement('button');
    tombolTutup.className = 'onb-btn';
    tombolTutup.type = 'button';
    tombolTutup.textContent = 'Tutup';
    tombolTutup.addEventListener('click', tutup);

    var tombolMulai = document.createElement('button');
    tombolMulai.className = 'onb-btn onb-btn--primary';
    tombolMulai.type = 'button';
    tombolMulai.textContent = 'Mulai pakai StaySync';
    tombolMulai.addEventListener('click', tutup);

    aksi.appendChild(tombolTutup);
    aksi.appendChild(tombolMulai);
    card.appendChild(aksi);
    overlay.appendChild(card);
    overlay.addEventListener('click', function (ev) {
      if (ev.target === overlay) tutup();
    });
    document.body.appendChild(overlay);

    function tutup() {
      tandaiSelesai();
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    }
  }
  function pasangFab() {
    if (document.querySelector('.onb-fab')) return;
    var fab = document.createElement('button');
    fab.className = 'onb-fab';
    fab.type = 'button';
    fab.setAttribute('aria-label', 'Buka petunjuk penggunaan');
    fab.title = 'Petunjuk penggunaan';
    fab.textContent = '?';
    fab.addEventListener('click', buatTampilan);
    document.body.appendChild(fab);
  }

  function init() {
    if (!document.body) { setTimeout(init, 200); return; }
    pasangGaya();
    pasangFab();
    if (!sudahLihat()) {
      setTimeout(buatTampilan, 700);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();