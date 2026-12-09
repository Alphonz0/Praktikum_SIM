/* ==========================================================================
   StaySync — App shell
   Sidebar + topbar dibangun dari satu sumber agar 18 halaman konsisten.
   Menangani: tema gelap/terang, drawer mobile, collapse sidebar, dropdown.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Tema — diterapkan secepat mungkin agar tidak berkedip
     ------------------------------------------------------------------------ */
  var THEME_KEY = 'staysync.theme';
  var SIDEBAR_KEY = 'staysync.sidebar-collapsed';
  var root = document.documentElement;
  var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

  function read(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function write(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* private mode */ }
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    var toggle = document.querySelector('[data-theme-toggle]');
    if (toggle) {
      var dark = theme === 'dark';
      toggle.setAttribute('aria-pressed', dark ? 'true' : 'false');
      toggle.setAttribute('aria-label', dark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap');
      toggle.setAttribute('title', dark ? 'Mode terang' : 'Mode gelap');
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0C111D' : '#FFFFFF');
  }

  var theme = read(THEME_KEY) || (prefersDark ? 'dark' : 'light');
  applyTheme(theme);

  /* ------------------------------------------------------------------------
     Ikon — inline SVG, stroke 1.5, gaya Feather/Iconly
     ------------------------------------------------------------------------ */
  var ICONS = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    calendar: '<rect x="3" y="4.5" width="18" height="17" rx="2"/><path d="M16 2.5v4M8 2.5v4M3 10h18"/>',
    'calendar-check': '<rect x="3" y="4.5" width="18" height="17" rx="2"/><path d="M16 2.5v4M8 2.5v4M3 10h18"/><path d="M9 15.5l2 2 4-4"/>',
    bed: '<path d="M3 20V6M3 12h16a3 3 0 0 1 3 3v5M3 17h21"/><path d="M7 12V9h6v3"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 3.6 9 14 14 0 0 1-3.6 9 14 14 0 0 1-3.6-9A14 14 0 0 1 12 3z"/>',
    message: '<path d="M21 14.5a2.5 2.5 0 0 1-2.5 2.5H8l-4.5 4V5.5A2.5 2.5 0 0 1 6 3h12.5A2.5 2.5 0 0 1 21 5.5z"/>',
    users: '<path d="M16 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20"/><circle cx="9" cy="7.5" r="3.5"/><path d="M22 20v-1.5a4 4 0 0 0-3-3.87M16.5 4.2a3.5 3.5 0 0 1 0 6.6"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5s1.2 2 3.5 2 3.5-2 3.5-2"/><path d="M9 9.5h.01M15 9.5h.01"/>',
    'credit-card': '<rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="M2 9.5h20"/><path d="M6 15h3"/>',
    link: '<path d="M10.5 13.5a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4L12 5.6"/><path d="M13.5 10.5a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.5-1.5"/>',
    sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
    'user-plus': '<path d="M15 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20"/><circle cx="8.5" cy="7.5" r="3.5"/><path d="M19 8v6M22 11h-6"/>',
    megaphone: '<path d="M3 11l18-5v12L3 14.5z"/><path d="M11.6 16.8a3 3 0 0 1-5.8-1.6"/>',
    cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
    'bar-chart': '<path d="M6 20v-5M12 20V8M18 20V4"/>',
    wallet: '<path d="M21 11.5V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v13.5A2.5 2.5 0 0 0 5.5 21H21v-5"/><path d="M18 12.5a2 2 0 0 0 0 4h4v-4z"/>',
    'file-text': '<path d="M14 2.5H6.5A2 2 0 0 0 4.5 4.5v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z"/><path d="M14 2.5V8h5.5"/><path d="M8.5 13h7M8.5 17h5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 8.9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.09A1.7 1.7 0 0 0 15 4.6a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9v.09A1.7 1.7 0 0 0 21 10.1h.09a2 2 0 1 1 0 4H21a1.7 1.7 0 0 0-1.6 1.03z"/>',
    crown: '<path d="M3 18h18l-1.4-9-4.8 3.6L12 5.5 9.2 12.6 4.4 9z"/><path d="M3 21h18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/>',
    bell: '<path d="M18 8.5a6 6 0 1 0-12 0c0 6-2.5 7.5-2.5 7.5h17S18 14.5 18 8.5"/><path d="M13.7 20a2 2 0 0 1-3.4 0"/>',
    menu: '<path d="M3.5 6.5h17M3.5 12h17M3.5 17.5h17"/>',
    'chevron-down': '<path d="M6 9.5l6 6 6-6"/>',
    'chevron-up': '<path d="M6 14.5l6-6 6 6"/>',
    'chevron-left': '<path d="M14.5 6l-6 6 6 6"/>',
    'chevron-right': '<path d="M9.5 6l6 6-6 6"/>',
    plus: '<path d="M12 4.5v15M4.5 12h15"/>',
    filter: '<path d="M3.5 6h17M6.5 12h11M10 18h4"/>',
    sort: '<path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3"/>',
    dots: '<circle cx="12" cy="5.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="18.5" r="1.2" fill="currentColor" stroke="none"/>',
    'arrow-up': '<path d="M7 17L17 7M8 7h9v9"/>',
    'arrow-down': '<path d="M7 7l10 10M17 8v9H8"/>',
    percent: '<path d="M19 5L5 19"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    logout: '<path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3"/><path d="M16 17l5-5-5-5M21 12H9"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M10.8 12.2L20 3M17 6l2.5 2.5M14.5 8.5L17 11"/>'
  };

  function icon(name, cls, strokeWidth) {
    return '<svg' + (cls ? ' class="' + cls + '"' : '') +
      ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (strokeWidth || 1.5) +
      '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      (ICONS[name] || '') + '</svg>';
  }

  /* ------------------------------------------------------------------------
     Konfigurasi navigasi
     ------------------------------------------------------------------------ */
  var NAV = [
    {
      title: 'Operasional Harian',
      items: [
        { label: 'Dashboard', file: 'index.html', icon: 'grid' },
        { label: 'Reservasi', file: 'reservations.html', icon: 'clipboard' },
        { label: 'Kalender', file: 'calendar.html', icon: 'calendar' },
        { label: 'Kelola Kamar', file: 'rooms.html', icon: 'bed' },
        { label: 'Housekeeping', file: 'housekeeping.html', icon: 'sparkles' }
      ]
    },
    {
      title: 'Distribusi & Penjualan',
      items: [
        { label: 'Saluran OTA', file: 'channels.html', icon: 'globe' },
        { label: 'Integrasi iCal', file: 'ical-sync.html', icon: 'link' },
        { label: 'Direct Booking', file: 'direct-booking.html', icon: 'link' },
        { label: 'Marketing', file: 'marketing.html', icon: 'megaphone' }
      ]
    },
    {
      title: 'Tamu & Keuangan',
      items: [
        { label: 'Unified Inbox', file: 'inbox.html', icon: 'message' },
        { label: 'Guest CRM', file: 'guest-crm.html', icon: 'users' },
        { label: 'Guest Experience', file: 'guest-experience.html', icon: 'smile' },
        { label: 'Payment Center', file: 'payments.html', icon: 'credit-card' },
        { label: 'Finance', file: 'finance.html', icon: 'wallet' },
        { label: 'Laporan', file: 'reports.html', icon: 'file-text' }
      ]
    },
    {
      title: 'Sistem',
      items: [
        { label: 'Team Management', file: 'team.html', icon: 'user-plus' },
        { label: 'AI Assistant', file: 'ai-assistant.html', icon: 'cpu' },
        { label: 'Business Insights', file: 'insights.html', icon: 'bar-chart' },
        { label: 'Pengaturan', file: 'settings.html', icon: 'settings' },
        { label: 'Subscription', file: 'subscription.html', icon: 'crown' }
      ]
    }
  ];

  /* Ikon tambahan yang hanya dipakai di konfigurasi */
  ICONS.clipboard = '<rect x="8" y="2.5" width="8" height="4" rx="1.5"/><path d="M16 4.5h2a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2h2"/><path d="M8 11h8M8 15h5"/>';

  var logoSvg =
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    '<path d="M20 11a8 8 0 0 0-13.7-5.3L3 9"/><path d="M4 13a8 8 0 0 0 13.7 5.3L21 15"/>' +
    '<path d="M3 4v5h5"/><path d="M21 20v-5h-5"/></svg>';

  function currentFile() {
    var file = window.location.pathname.split('/').pop();
    return file && file.indexOf('.') > -1 ? file : 'index.html';
  }

  function inPagesFolder() {
    return /\/pages\//i.test(window.location.pathname);
  }

  /* ------------------------------------------------------------------------
     Markup shell
     ------------------------------------------------------------------------ */
  function buildSidebar(base, active) {
    var groups = NAV.map(function (group) {
      var links = group.items.map(function (item) {
        var href = base + (item.file === 'index.html' ? 'index.html' : 'pages/' + item.file);
        var isActive = item.file === active;
        var soon = item.soon ? ' nav__link--soon' : '';
        return '<li><a class="nav__link' + soon + '" href="' + href + '"' +
          (isActive ? ' aria-current="page"' : '') +
          (item.soon ? ' aria-disabled="true" tabindex="-1"' : '') +
          ' title="' + item.label + '">' +
          '<span class="nav__icon">' + icon(item.icon) + '</span>' +
          '<span class="nav__text">' + item.label + '</span>' +
          (item.soon ? '<span class="nav__badge">Segera</span>' : '') +
          '</a></li>';
      }).join('');

      return '<section class="nav-group"><h2 class="nav__title">' + group.title + '</h2>' +
        '<ul class="nav">' + links + '</ul></section>';
    }).join('');

    return '' +
      '<div class="sidebar__head">' +
        '<a class="brand" href="' + base + 'index.html" aria-label="StaySync — beranda">' +
          '<span class="brand__mark">' + logoSvg + '</span>' +
          '<span class="brand__text"><strong>StaySync</strong><small>Channel Manager</small></span>' +
        '</a>' +
        '<button class="icon-btn sidebar__collapse" type="button" data-sidebar-collapse ' +
          'aria-label="Ciutkan sidebar" title="Ciutkan sidebar">' + icon('chevron-left') + '</button>' +
      '</div>' +
      '<nav class="sidebar__nav" aria-label="Menu utama">' + groups + '</nav>' +
      '<div class="sidebar__foot">' +
        '<div class="plan-card">' +
          '<div class="plan-card__top">' +
            '<a class="avatar avatar--sm avatar--brand" href="' + base + 'pages/subscription.html" aria-label="Kelola Paket Starter">PJ</a>' +
            '<span class="plan-card__meta"><strong>Pak Joko</strong><small>Paket Starter</small></span>' +
          '</div>' +
          '<a class="btn btn--soft btn--sm" href="' + base + 'pages/subscription.html">Kelola Paket</a>' +
        '</div>' +
      '</div>';
  }

  function buildTopbar(base) {
    var notif = [
      { icon: 'calendar', tone: '', title: 'Reservasi baru · Booking.com', text: 'Budi Santoso · Deluxe, 23–25 Nov', time: '2 menit lalu' },
      { icon: 'wallet', tone: 'notif__icon--warn', title: 'Pembayaran DP diterima', text: 'Siti Rahmawati · Rp350.000', time: '25 menit lalu' },
      { icon: 'check', tone: '', title: 'Check-out hari ini', text: 'Andi Pratama · Family Suite', time: '1 jam lalu' }
    ].map(function (n) {
      return '<a class="notif" href="' + base + 'pages/reservations.html">' +
        '<span class="notif__icon ' + n.tone + '">' + icon(n.icon) + '</span>' +
        '<span class="notif__body"><strong>' + n.title + '</strong><span>' + n.text + '</span>' +
        '<time>' + n.time + '</time></span></a>';
    }).join('');

    return '' +
      '<div class="topbar__left">' +
        '<button class="icon-btn topbar__hamburger" type="button" data-sidebar-toggle ' +
          'aria-label="Buka menu navigasi" aria-expanded="false" aria-controls="sidebar">' + icon('menu') + '</button>' +
        '<form class="search" role="search" onsubmit="return false">' +
          icon('search', 'search__icon') +
          '<input type="search" placeholder="Cari reservasi, tamu, atau kamar…" aria-label="Pencarian global" autocomplete="off">' +
          '<kbd>⌘K</kbd>' +
        '</form>' +
      '</div>' +
      '<div class="topbar__right">' +
        '<span class="badge badge--warning" id="auth-mode-badge" hidden>Mode demo</span>' +
        '<a class="property-pill" href="' + base + 'pages/settings.html" aria-label="Properti aktif: Villa Asri Ungaran. Ubah di Pengaturan">' +
          '<span class="status status--ok" aria-hidden="true"></span>' +
          '<strong>Villa Asri Ungaran</strong>' + icon('chevron-down') +
        '</a>' +
        '<button class="icon-btn" type="button" data-theme-toggle aria-pressed="false" aria-label="Aktifkan mode gelap" title="Mode gelap">' +
          '<span class="theme-icon theme-icon--sun">' + icon('sun') + '</span>' +
          '<span class="theme-icon theme-icon--moon">' + icon('moon') + '</span>' +
        '</button>' +
        '<div class="menu" data-menu>' +
          '<button class="icon-btn icon-btn--badge" type="button" data-menu-trigger aria-haspopup="true" aria-expanded="false" aria-label="Notifikasi, 3 baru">' +
            icon('bell') + '<span class="icon-btn__dot">3</span>' +
          '</button>' +
          '<div class="menu__panel menu__panel--notif" role="menu" aria-label="Notifikasi">' +
            '<div class="notif__head"><strong>Notifikasi</strong><span class="badge badge--brand">3 baru</span></div>' +
            '<div class="notif__list">' + notif + '</div>' +
            '<a class="notif__foot" href="' + base + 'pages/reservations.html">Lihat semua reservasi</a>' +
          '</div>' +
        '</div>' +
        '<span class="topbar__divider" aria-hidden="true"></span>' +
        '<div class="menu" data-menu>' +
          '<button class="account" type="button" data-menu-trigger aria-haspopup="true" aria-expanded="false" aria-label="Menu akun Pak Joko">' +
            '<span class="avatar avatar--sm avatar--brand" aria-hidden="true">PJ</span>' +
            '<span class="account__meta"><strong>Pak Joko</strong><small id="account-email">Pemilik</small></span>' +
            icon('chevron-down', 'account__chevron') +
          '</button>' +
          '<div class="menu__panel" role="menu" aria-label="Akun">' +
            '<div class="menu__label"><span>Pak Joko</span><span class="badge badge--success">Starter</span></div>' +
            '<div class="menu__sep"></div>' +
            '<a class="menu__item" role="menuitem" href="' + base + 'pages/settings.html">' + icon('user') + 'Profil</a>' +
            '<a class="menu__item" role="menuitem" href="' + base + 'pages/settings.html">' + icon('settings') + 'Pengaturan</a>' +
            '<a class="menu__item" role="menuitem" href="' + base + 'pages/subscription.html">' + icon('crown') + 'Kelola Paket</a>' +
            '<div class="menu__sep"></div>' +
            '<a class="menu__item menu__item--danger" role="menuitem" href="' + base + 'login.html" data-logout>' + icon('logout') + 'Keluar</a>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  /* ------------------------------------------------------------------------
     Pencarian global (⌘K / Ctrl+K) — halaman + data CRUD dari penyimpanan
     ------------------------------------------------------------------------ */
  var baseRoot = '';
  var cmdkOverlay = null;
  var cmdkInput = null;
  var cmdkList = null;
  var cmdkItems = [];
  var cmdkActive = -1;

  function cmdkCollect(base) {
    var hasil = [];
    NAV.forEach(function (group) {
      group.items.forEach(function (item) {
        hasil.push({
          group: 'Halaman',
          label: item.label,
          sub: group.title,
          href: base + (item.file === 'index.html' ? 'index.html' : 'pages/' + item.file)
        });
      });
    });
    function baca(key, peta) {
      try {
        var raw = window.localStorage.getItem(key);
        if (!raw) return;
        var data = JSON.parse(raw);
        if (Array.isArray(data)) data.forEach(peta);
      } catch (e) { /* penyimpanan tidak tersedia */ }
    }
    baca('staysync.reservations.v1', function (r) {
      hasil.push({ group: 'Reservasi', label: String(r.guest || ''), sub: r.roomType + ' \u00b7 ' + r.checkIn, href: base + 'pages/reservations.html' });
    });
    baca('staysync.rooms.v1', function (r) {
      hasil.push({ group: 'Kamar', label: 'Kamar ' + r.number, sub: r.type, href: base + 'pages/rooms.html' });
    });
    baca('staysync.channels.v1', function (r) {
      hasil.push({ group: 'Saluran OTA', label: r.name, sub: r.status, href: base + 'pages/channels.html' });
    });
    return hasil;
  }

  function cmdkRender(query) {
    if (!cmdkList) return;
    var q = (query || '').trim().toLowerCase();
    var semua = cmdkCollect(baseRoot);
    cmdkItems = semua.filter(function (x) {
      if (!q) return x.group === 'Halaman';
      return (x.label + ' ' + x.sub).toLowerCase().indexOf(q) > -1;
    }).slice(0, 12);
    cmdkActive = cmdkItems.length ? 0 : -1;

    cmdkList.textContent = '';
    var grupTerakhir = null;
    cmdkItems.forEach(function (x, i) {
      if (x.group !== grupTerakhir) {
        grupTerakhir = x.group;
        var head = document.createElement('div');
        head.className = 'cmdk__group';
        head.textContent = x.group;
        cmdkList.appendChild(head);
      }
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cmdk__item' + (i === cmdkActive ? ' is-active' : '');
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', i === cmdkActive ? 'true' : 'false');
      var strong = document.createElement('strong');
      strong.textContent = x.label;
      var span = document.createElement('span');
      span.textContent = x.sub;
      btn.appendChild(strong);
      btn.appendChild(span);
      btn.addEventListener('click', function () {
        window.location.href = x.href;
      });
      cmdkList.appendChild(btn);
    });

    if (!cmdkItems.length) {
      var kosong = document.createElement('div');
      kosong.className = 'cmdk__empty';
      kosong.textContent = 'Tidak ada hasil untuk "' + q + '".';
      cmdkList.appendChild(kosong);
    }
  }

  function cmdkOpen() {
    if (!cmdkOverlay) return;
    cmdkOverlay.hidden = false;
    if (cmdkInput) {
      cmdkInput.value = '';
      cmdkRender('');
      cmdkInput.focus();
    }
  }

  function cmdkClose() {
    if (!cmdkOverlay) return;
    cmdkOverlay.hidden = true;
  }

  function setupCmdk(base) {
    cmdkOverlay = document.createElement('div');
    cmdkOverlay.className = 'cmdk';
    cmdkOverlay.hidden = true;
    var panel = document.createElement('div');
    panel.className = 'cmdk__panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', 'Pencarian global');

    var bar = document.createElement('div');
    bar.className = 'cmdk__bar';
    var iconWrap = document.createElement('span');
    iconWrap.className = 'cmdk__icon';
    iconWrap.innerHTML = icon('search');
    cmdkInput = document.createElement('input');
    cmdkInput.type = 'search';
    cmdkInput.className = 'cmdk__input';
    cmdkInput.placeholder = 'Cari halaman, reservasi, tamu, atau kamar\u2026';
    cmdkInput.setAttribute('aria-label', 'Kata kunci pencarian');
    cmdkInput.autocomplete = 'off';
    var esc = document.createElement('kbd');
    esc.textContent = 'Esc';
    bar.appendChild(iconWrap);
    bar.appendChild(cmdkInput);
    bar.appendChild(esc);

    cmdkList = document.createElement('div');
    cmdkList.className = 'cmdk__list';
    cmdkList.setAttribute('role', 'listbox');
    cmdkList.setAttribute('aria-label', 'Hasil pencarian');

    var foot = document.createElement('div');
    foot.className = 'cmdk__foot';
    foot.innerHTML = '<span>\u2191\u2193 berpindah</span><span>Enter membuka</span><span>Esc menutup</span>';

    panel.appendChild(bar);
    panel.appendChild(cmdkList);
    panel.appendChild(foot);
    cmdkOverlay.appendChild(panel);
    document.body.appendChild(cmdkOverlay);

    cmdkOverlay.addEventListener('click', function (e) {
      if (e.target === cmdkOverlay) cmdkClose();
    });
    cmdkInput.addEventListener('input', function () { cmdkRender(cmdkInput.value); });

    /* Klik/menyentuh kolom pencarian topbar membuka overlay */
    var searchInput = document.querySelector('.search input');
    if (searchInput) {
      searchInput.addEventListener('focus', cmdkOpen);
      searchInput.addEventListener('click', cmdkOpen);
    }
  }

  function cmdkKeydown(event) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!cmdkItems.length) return;
      cmdkActive = event.key === 'ArrowDown'
        ? (cmdkActive + 1) % cmdkItems.length
        : (cmdkActive - 1 + cmdkItems.length) % cmdkItems.length;
      cmdkList.querySelectorAll('.cmdk__item').forEach(function (b, i) {
        b.classList.toggle('is-active', i === cmdkActive);
        b.setAttribute('aria-selected', i === cmdkActive ? 'true' : 'false');
        if (i === cmdkActive) b.scrollIntoView({ block: 'nearest' });
      });
      return;
    }
    if (event.key === 'Enter' && cmdkActive >= 0 && cmdkItems[cmdkActive]) {
      window.location.href = cmdkItems[cmdkActive].href;
      return;
    }
    if (event.key === 'Escape') cmdkClose();
  }

  /* ------------------------------------------------------------------------
     Identitas properti & pemilik — dipakai di sidebar, topbar, akun, dan judul
     ------------------------------------------------------------------------ */
  var PROFILE_KEY = 'staysync.settings.v1';
  var originalTitle = document.title;

  function readProfile() {
    if (window.StaySyncStore && window.StaySyncStore.loadProfile) {
      return window.StaySyncStore.loadProfile();
    }
    var seed = { name: 'Villa Asri Ungaran', owner: 'Pak Joko' };
    try {
      var raw = window.localStorage.getItem(PROFILE_KEY);
      var p = raw ? JSON.parse(raw) : null;
      if (!p || typeof p !== 'object' || Array.isArray(p)) return seed;
      return {
        name: String(p.name || '').trim().slice(0, 120) || seed.name,
        owner: String(p.owner || '').trim().slice(0, 80) || seed.owner
      };
    } catch (e) { return seed; }
  }

  function initials(name) {
    return String(name || '').trim().split(/\s+/).filter(Boolean).slice(0, 2)
      .map(function (w) { return w.charAt(0).toUpperCase(); }).join('') || 'PJ';
  }

  function applyProfile() {
    var p = readProfile();
    document.querySelectorAll('.property-pill strong').forEach(function (el) { el.textContent = p.name; });
    document.querySelectorAll('.property-pill').forEach(function (el) {
      el.setAttribute('aria-label', 'Properti aktif: ' + p.name + '. Ubah di Pengaturan');
    });
    document.querySelectorAll('.plan-card__meta strong').forEach(function (el) { el.textContent = p.owner; });
    document.querySelectorAll('.account__meta strong').forEach(function (el) { el.textContent = p.owner; });
    document.querySelectorAll('.menu__label > span').forEach(function (el) { el.textContent = p.owner; });
    document.querySelectorAll('button.account').forEach(function (el) {
      el.setAttribute('aria-label', 'Menu akun ' + p.owner);
    });
    document.querySelectorAll('.plan-card .avatar, .account .avatar').forEach(function (el) {
      el.textContent = initials(p.owner);
    });
    if (originalTitle.indexOf(' | StaySync') > -1) {
      document.title = originalTitle.replace(' | StaySync', ' \u00b7 ' + p.name + ' | StaySync');
    }
  }

  /* Status autentikasi di shell: admin, pengguna, atau mode demo. */
  function applyAuthState(a, state) {
    var demo = state.mode === 'demo';
    var badge = document.getElementById('auth-mode-badge');
    if (badge) badge.hidden = !demo;

    var emailEl = document.getElementById('account-email');
    if (emailEl) {
      emailEl.textContent = demo ? 'Mode demo'
        : (state.session && state.session.user ? state.session.user.email : 'Data lokal');
    }

    var label = document.querySelector('.menu__label .badge');
    if (label && state.session && state.session.user) {
      var admin = typeof a.isAdmin === 'function' && a.isAdmin(state.session.user.email);
      label.textContent = admin ? 'Admin' : 'Pengguna';
      label.className = 'badge badge--' + (admin ? 'success' : 'neutral');
    }

    var logout = document.querySelector('[data-logout]');
    if (logout) {
      logout.innerHTML = icon('logout') + (demo ? ' Keluar mode demo' : ' Keluar');
    }
  }

  /* ------------------------------------------------------------------------
     Inisialisasi
     ------------------------------------------------------------------------ */
  function init() {
    var app = document.querySelector('.app');
    if (!app) return;

    var base = inPagesFolder() ? '../' : '';
    baseRoot = base;
    var active = currentFile();
    var sidebarMount = app.querySelector('[data-layout-sidebar]');
    var topbarMount = app.querySelector('[data-layout-topbar]');

    if (sidebarMount) {
      sidebarMount.innerHTML = buildSidebar(base, active);
    }
    if (topbarMount) {
      topbarMount.innerHTML = buildTopbar(base);
    }

    /* Identitas properti/pemilik + pembaruan langsung saat Pengaturan disimpan */
    applyProfile();
    window.addEventListener('staysync:changed', function (e) {
      if (e && e.detail && e.detail.key === PROFILE_KEY) applyProfile();
    });

    /* Autentikasi: mode demo eksplisit atau sesi Supabase, jika tidak → login. */
    import('./auth.js').then(function (a) {
      return a.requireAuth(base).then(function (state) {
        if (state.mode === 'redirect') return;
        applyAuthState(a, state);
        var logout = document.querySelector('[data-logout]');
        if (logout) {
          logout.addEventListener('click', async function (ev) {
            ev.preventDefault();
            await a.signOut();
            window.location.href = base + 'login.html';
          });
        }
        if (typeof a.onAuthChange === 'function') {
          a.onAuthChange(function (event) {
            if (event === 'SIGNED_OUT') window.location.href = base + 'login.html';
          });
        }
      });
    }).catch(function () {
      /* Modul auth gagal dimuat = jangan pernah membuka data tanpa proteksi.
         Mode demo eksplisit tetap diizinkan (data lokal, bukan produksi). */
      var demo = false;
      try { demo = window.localStorage.getItem('staysync.demo') === '1'; } catch (e) { /* abaikan */ }
      if (!demo) window.location.replace(base + 'login.html');
    });

    /* Ikon inline untuk konten halaman: <span data-icon="nama"></span> */
    document.querySelectorAll('[data-icon]').forEach(function (el) {
      el.innerHTML = icon(el.getAttribute('data-icon'));
    });

    /* Tema */
    applyTheme(root.getAttribute('data-theme') || theme);

    var themeToggle = document.querySelector('[data-theme-toggle]');
    if (themeToggle) {
      themeToggle.addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        write(THEME_KEY, next);
        applyTheme(next);
      });
    }

    /* Ikuti perubahan sistem bila pengguna belum memilih */
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onSystemTheme = function (event) {
        if (!read(THEME_KEY)) {
          theme = event.matches ? 'dark' : 'light';
          applyTheme(theme);
        }
      };
      if (mq.addEventListener) mq.addEventListener('change', onSystemTheme);
      else if (mq.addListener) mq.addListener(onSystemTheme);
    }

    /* Drawer mobile */
    var sidebar = app.querySelector('.sidebar');
    if (sidebar) sidebar.id = 'sidebar';
    var scrim = app.querySelector('.sidebar-scrim');
    var hamburger = document.querySelector('[data-sidebar-toggle]');

    function drawerOpen() {
      return app.classList.contains('is-sidebar-open');
    }
    function setDrawer(open) {
      app.classList.toggle('is-sidebar-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
      if (hamburger) hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    if (hamburger) {
      hamburger.addEventListener('click', function () {
        if (window.innerWidth >= 1024) return;
        setDrawer(!drawerOpen());
      });
    }
    if (scrim) {
      scrim.addEventListener('click', function () { setDrawer(false); });
    }
    if (sidebar) {
      sidebar.addEventListener('click', function (event) {
        if (event.target.closest('a') && window.innerWidth < 1024) setDrawer(false);
      });
    }

    /* Collapse sidebar (desktop) */
    var collapseBtn = document.querySelector('[data-sidebar-collapse]');
    if (read(SIDEBAR_KEY) === '1') app.classList.add('is-collapsed');

    if (collapseBtn) {
      collapseBtn.addEventListener('click', function () {
        var collapsed = app.classList.toggle('is-collapsed');
        write(SIDEBAR_KEY, collapsed ? '1' : '0');
        collapseBtn.setAttribute('aria-label', collapsed ? 'Lebarkan sidebar' : 'Ciutkan sidebar');
        collapseBtn.setAttribute('title', collapsed ? 'Lebarkan sidebar' : 'Ciutkan sidebar');
      });
    }

    /* Dropdown generik — panel diposisikan fixed agar tidak terpotong
       oleh tabel/scroll container. */
    function closeMenu(menu) {
      menu.classList.remove('is-open');
      var trigger = menu.querySelector('[data-menu-trigger]');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
      var panel = menu._panel || menu.querySelector('.menu__panel');
      if (panel) {
        panel.classList.remove('is-portal');
        panel.style.position = '';
        panel.style.top = '';
        panel.style.left = '';
        panel.style.right = '';
        if (panel.parentElement !== menu) menu.appendChild(panel);
      }
    }

    function closeMenus(except) {
      document.querySelectorAll('.menu.is-open').forEach(function (menu) {
        if (menu !== except) closeMenu(menu);
      });
    }

    function openMenu(menu, trigger) {
      var panel = menu.querySelector('.menu__panel');
      if (!panel) return;
      menu._panel = panel;
      menu.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');

      /* Pindahkan panel ke <body> agar tidak terpotong scroll container
         (mis. tabel dengan overflow-x). */
      if (panel.parentElement !== document.body) document.body.appendChild(panel);
      panel.classList.add('is-portal');
      panel.style.position = 'fixed';
      panel.style.right = 'auto';
      panel.style.top = '0px';
      panel.style.left = '0px';

      var rect = panel.getBoundingClientRect();
      var anchor = trigger.getBoundingClientRect();
      var gutter = 8;
      var top = anchor.bottom + 8;
      if (top + rect.height > window.innerHeight - gutter) {
        top = anchor.top - rect.height - 8;
        if (top < gutter) top = Math.max(gutter, window.innerHeight - rect.height - gutter);
      }
      var left = anchor.right - rect.width;
      if (left < gutter) left = gutter;
      if (left + rect.width > window.innerWidth - gutter) {
        left = window.innerWidth - rect.width - gutter;
      }
      panel.style.top = Math.round(top) + 'px';
      panel.style.left = Math.round(left) + 'px';
    }

    document.addEventListener('click', function (event) {
      var trigger = event.target.closest('[data-menu-trigger]');
      if (trigger) {
        var menu = trigger.closest('.menu');
        var isOpen = menu.classList.contains('is-open');
        closeMenus(menu);
        if (isOpen) closeMenu(menu);
        else openMenu(menu, trigger);
        event.stopPropagation();
        return;
      }
      var panelItem = event.target.closest('.menu__panel .menu__item');
      if (panelItem) {
        /* Panel bisa berupa portal di <body> — cari menu pemiliknya. */
        document.querySelectorAll('.menu.is-open').forEach(function (menu) {
          var panel = menu._panel;
          if (panel && panel.contains(panelItem)) closeMenu(menu);
        });
        return;
      }
      if (event.target.closest('.menu__panel')) return;
      closeMenus(null);
    });

    window.addEventListener('scroll', function () { closeMenus(null); }, true);
    window.addEventListener('resize', function () { closeMenus(null); });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeMenus(null);
        if (drawerOpen()) setDrawer(false);
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (cmdkOverlay && !cmdkOverlay.hidden) cmdkClose();
        else cmdkOpen();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024 && drawerOpen()) setDrawer(false);
    });

    /* Pencarian global (⌘K) */
    setupCmdk(base);
    document.addEventListener('keydown', function (event) {
      if (cmdkOverlay && !cmdkOverlay.hidden) cmdkKeydown(event);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
