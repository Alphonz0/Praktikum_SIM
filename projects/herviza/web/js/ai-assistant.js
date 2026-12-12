/* ==========================================================================
   StaySync ΓÇö Modul AI Assistant Operasional
   Menggunakan konteks bisnis aktual dari StaySyncAnalytics (database/store).
   Mendukung Edge Function AI (Gemini/OpenAI via server secret) serta mode
   analitik lokal deterministik yang 100% berbasis data aktual.
   ========================================================================== */
(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var S = window.StaySyncStore;
  var A = window.StaySyncAnalytics;
  var $ = C.$;

  var KEY = 'staysync.ai-items.v1';
  var URGENCY = ['Tinggi', 'Sedang', 'Rendah'];
  var BADGE = { 'Tinggi': 'danger', 'Sedang': 'warning', 'Rendah': 'neutral' };

  var SEED = [
    {
      id: 'ai1', guest: 'Budi Santoso', topic: 'Check-in lebih awal', tone: 'Netral', urgency: 'Sedang',
      reply: 'Selamat pagi Pak Budi. Check-in resmi pukul 14.00. Kami cek apakah kamar bisa siap lebih awal.', used: false
    },
    {
      id: 'ai2', guest: 'Maya Putri', topic: 'Arah ke lokasi', tone: 'Netral', urgency: 'Rendah',
      reply: 'Halo Ibu Maya, Villa Asri Ungaran berjarak 5 menit dari Alun-alun Ungaran. Kami kirimkan titik peta ya.', used: false
    },
    {
      id: 'ai3', guest: 'Keluarga Wijaya', topic: 'Kamar untuk 6 orang', tone: 'Positif', urgency: 'Rendah',
      reply: 'Terima kasih atas minatnya! Kami sarankan 1 Family Suite + 1 Standard yang bersebelahan.', used: true
    }
  ];

  var selectedId = SEED[0].id;
  var authState = { role: 'admin', isDemo: true, accessToken: null, aiUrl: '' };

  function renderContextPanel() {
    if (!A || !S) return;
    var ctx = A.buildBusinessContext();
    var k = ctx.kpisThisMonth;
    var list = $('ai-ctx-list');
    if (list) {
      list.textContent = '';
      var rows = [
        ['Pendapatan bulan ini', C.rupiah(k.totalRevenue)],
        ['Reservasi hari ini', ctx.todayReservationsCount + ' reservasi'],
        ['Kamar tersedia', ctx.availableRoomsCount + ' dari ' + ctx.totalRoomsCount + ' kamar'],
        ['Tingkat okupansi', k.occupancyRate + '%'],
        ['Pembayaran berhasil', C.rupiah(ctx.paymentsSummary.berhasilAmount)],
        ['Tamu perlu re-aktivasi', ctx.dormantGuestsCount + ' pelanggan']
      ];
      rows.forEach(function (pair) {
        var li = document.createElement('li');
        var lbl = C.el('span', 'text-muted', pair[0]);
        var val = C.el('strong', '', pair[1]);
        li.appendChild(lbl);
        li.appendChild(val);
        list.appendChild(li);
      });
    }
    var upd = $('ai-ctx-updated');
    if (upd) {
      upd.textContent = ctx.propertyName + ' ┬╖ Diperbarui ' + new Date().toLocaleTimeString('id-ID');
    }
  }

  function appendChat(role, text) {
    var log = $('ai-chat-log');
    if (!log) return;
    var wrap = C.el('div', 'ai-msg ' + (role === 'user' ? 'ai-msg--user' : 'ai-msg--bot'));
    wrap.appendChild(C.el('span', 'ai-msg__role', role === 'user' ? 'Anda' : 'StaySync AI'));
    wrap.appendChild(C.el('div', '', text));
    log.appendChild(wrap);
    log.scrollTop = log.scrollHeight;
  }

  /** Penjawab analitik deterministik berbasis 100% data aktual (tanpa angka fiktif). */
  function answerFromActualData(question, ctx) {
    var q = String(question || '').toLowerCase();
    var k = ctx.kpisThisMonth;

    if (/pendapatan|revenue|omzet|pemasukan/.test(q) && /banding|lalu|performa|tumbuh|growth/.test(q)) {
      var arah = k.revenueGrowth >= 0 ? 'naik' : 'turun';
      return 'Performa pendapatan bulan ini (' + k.startDate + ' s.d. ' + k.endDate + '): ' +
        C.rupiah(k.totalRevenue) + ' (' + k.totalReservations + ' reservasi aktif), dibandingkan periode sebelumnya ' +
        C.rupiah(k.prevRevenue) + ' (' + k.prevReservations + ' reservasi). Perubahan: ' +
        arah + ' ' + Math.abs(k.revenueGrowth) + '%.';
    }

    if (/pendapatan|revenue|omzet|pemasukan/.test(q)) {
      return 'Total pendapatan aktif bulan ini untuk ' + ctx.propertyName + ' adalah ' +
        C.rupiah(k.totalRevenue) + ' dari ' + k.totalReservations + ' reservasi aktif. ' +
        'Pembayaran yang sudah berstatus Berhasil tercatat sebesar ' + C.rupiah(ctx.paymentsSummary.berhasilAmount) +
        (ctx.paymentsSummary.menungguAmount > 0 ? ', dan menunggu pelunasan ' + C.rupiah(ctx.paymentsSummary.menungguAmount) + '.' : '.');
    }

    if (/hari ini|today/.test(q) && /reservasi|tamu|booking|check/.test(q)) {
      if (!ctx.todayReservationsCount) {
        return 'Hari ini (' + ctx.today + ') belum ada reservasi aktif yang tercatat check-in atau menginap.';
      }
      var detail = ctx.todayReservations.map(function (r) {
        return '- ' + r.guest + ' (' + r.roomType + ', ' + r.status + ', ' + r.payment + ')';
      }).join('\n');
      return 'Terdapat ' + ctx.todayReservationsCount + ' reservasi aktif hari ini (' + ctx.today + '):\n' + detail;
    }

    if (/kamar|room/.test(q) && /tersedia|kosong|siap|available/.test(q)) {
      if (!ctx.availableRoomsCount) {
        return 'Saat ini tidak ada kamar berstatus Tersedia (total kamar: ' + ctx.totalRoomsCount + ').';
      }
      var roomsTxt = ctx.availableRooms.map(function (rm) {
        return '- Kamar ' + rm.number + ' (' + rm.type + ', maks ' + rm.capacity + ' tamu, ' + C.rupiah(rm.price) + '/malam)';
      }).join('\n');
      return 'Ada ' + ctx.availableRoomsCount + ' dari ' + ctx.totalRoomsCount + ' kamar yang berstatus Tersedia:\n' + roomsTxt;
    }

    if (/okupansi|hunian|occupancy/.test(q)) {
      return 'Tingkat okupansi periode bulan ini adalah ' + k.occupancyRate + '% (' + k.occupiedNights +
        ' malam terisi dari kapasitas ' + k.totalRooms + ' kamar). Dibanding periode sebelumnya (' +
        k.prevOccupancyRate + '%), selisihnya ' + (k.occupancyGrowth >= 0 ? '+' : '') + k.occupancyGrowth + '%.';
    }

    if (/rekomendasi|saran|tingkat|strategi|promo|marketing/.test(q)) {
      var tips = [];
      if (ctx.availableRoomsCount > 0) {
        tips.push('1. Optimalkan ' + ctx.availableRoomsCount + ' kamar yang masih tersedia dengan promo khusus Direct Booking agar terhindar dari komisi OTA.');
      }
      if (ctx.dormantGuestsCount > 0) {
        var names = ctx.dormantGuests.map(function (g) { return g.name; }).join(', ');
        tips.push('2. Terdapat ' + ctx.dormantGuestsCount + ' pelanggan lama tidak reservasi (' + names + '). Kirimkan kode promo re-aktivasi melalui modul Marketing.');
      }
      if (ctx.paymentsSummary.menungguAmount > 0) {
        tips.push('3. Segera tindak lanjuti pembayaran menunggu sebesar ' + C.rupiah(ctx.paymentsSummary.menungguAmount) + ' di Payment Center.');
      }
      if (ctx.activeCampaigns.length > 0) {
        tips.push('4. Campaign aktif saat ini: ' + ctx.activeCampaigns.map(function (c) { return c.code; }).join(', ') + '. Dorong penggunaan kode ini di kanal sosial media.');
      }
      if (!tips.length) {
        tips.push('Pertahankan tingkat hunian saat ini (' + k.occupancyRate + '%) dan pantau tren kanal di Business Insights.');
      }
      return 'Rekomendasi berdasarkan data aktual ' + ctx.propertyName + ':\n' + tips.join('\n');
    }

    return 'Ringkasan data aktual ' + ctx.propertyName + ' (' + ctx.today + '):\n' +
      '- Pendapatan bulan ini: ' + C.rupiah(k.totalRevenue) + ' (' + k.totalReservations + ' reservasi aktif)\n' +
      '- Okupansi: ' + k.occupancyRate + '% ┬╖ ADR: ' + C.rupiah(k.adr) + '\n' +
      '- Kamar tersedia: ' + ctx.availableRoomsCount + '/' + ctx.totalRoomsCount + '\n' +
      '- Reservasi hari ini: ' + ctx.todayReservationsCount + '\n' +
      'Silakan ajukan pertanyaan spesifik mengenai pendapatan, okupansi, kamar tersedia, atau rekomendasi.';
  }

  async function askAI(question) {
    if (!A) return;
    var clean = String(question || '').trim();
    if (!clean) return;
    appendChat('user', clean);

    /* Pembatasan akses peran untuk data finansial sensitif */
    if (authState.role === 'restricted' && /pendapatan|revenue|laba|pembayaran|omzet/i.test(clean)) {
      appendChat('bot', 'Akses ditolak: Informasi pendapatan dan pembayaran hanya dapat diakses oleh Admin / Pemilik properti.');
      return;
    }

    var ctx = A.buildBusinessContext();

    if (authState.aiUrl && authState.accessToken) {
      var sendBtn = $('ai-chat-send');
      if (sendBtn) sendBtn.disabled = true;
      try {
        var res = await fetch(authState.aiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + authState.accessToken
          },
          body: JSON.stringify({ question: clean, clientContext: ctx })
        });
        var data = await res.json();
        if (res.ok && data && data.ok && data.answer) {
          appendChat('bot', data.answer);
          if (sendBtn) sendBtn.disabled = false;
          return;
        }
      } catch (e) { /* Fallback ke analitik lokal di bawah */ }
      if (sendBtn) sendBtn.disabled = false;
    }

    appendChat('bot', answerFromActualData(clean, ctx));
  }

  async function initAuthAndMode() {
    var roleBadge = $('ai-role-badge');
    var modeBadge = $('ai-mode-badge');
    try {
      var cfg = await import('./config.js');
      var auth = await import('./auth.js');
      authState.aiUrl = cfg.AI_ASSISTANT_URL || '';
      var session = await auth.getSession();
      if (session && session.user) {
        var admin = auth.isAdmin(session.user.email);
        authState.role = admin ? 'admin' : 'staff';
        authState.isDemo = false;
        authState.accessToken = session.access_token;
        if (roleBadge) {
          roleBadge.textContent = 'Peran: ' + (admin ? 'Admin' : 'Staf');
          roleBadge.className = 'badge ' + (admin ? 'badge--success' : 'badge--info');
        }
      } else {
        authState.role = auth.isDemo() ? 'admin' : 'restricted';
        if (roleBadge) {
          roleBadge.textContent = auth.isDemo() ? 'Peran: Mode Demo (Admin)' : 'Peran: Lokal';
          roleBadge.className = 'badge badge--neutral';
        }
      }
      if (modeBadge) {
        if (authState.aiUrl && authState.accessToken) {
          modeBadge.textContent = 'Mode: AI Edge Function';
          modeBadge.className = 'badge badge--success';
        } else {
          modeBadge.textContent = 'Mode: Analitik Lokal (Data Aktual)';
          modeBadge.className = 'badge badge--info';
        }
      }
    } catch (e) {
      if (roleBadge) roleBadge.textContent = 'Peran: Lokal';
    }
  }

  /* ------------------------------------------------------------------ *
   * Fitur Klasifikasi & Saran Balasan Tamu (dipertahankan dari versi awal)
   * ------------------------------------------------------------------ */
  function renderSuggestion(all) {
    var item = all.filter(function (x) { return x.id === selectedId; })[0] || all[0];
    if (!item) {
      $('ai-reply-text').textContent = 'Belum ada saran balasan.';
      $('ai-reply-meta').textContent = '';
      return;
    }
    $('ai-reply-text').textContent = '"' + item.reply + '"';
    $('ai-reply-meta').textContent = item.used
      ? 'Status: Sudah digunakan untuk ' + item.guest
      : 'Belum diverifikasi. Klik "Gunakan saran" untuk menyalin/menandai.';
  }

  var ctrl = C.createTableCrud({
    key: KEY,
    seed: SEED,
    idPrefix: 'ai',
    tbodyId: 'ai-rows',
    emptyId: 'ai-empty',
    wrapId: 'ai-table-wrap',
    msgId: 'ai-msg',
    addBtnId: 'btn-add',
    resetBtnId: 'btn-reset',
    addTitle: 'Tambah Klasifikasi & Saran AI',
    editTitle: 'Ubah Klasifikasi & Saran AI',
    delTitle: 'Hapus Item AI',
    fields: [
      { id: 'af-guest', key: 'guest', label: 'Nama tamu', type: 'text', maxlength: 50 },
      { id: 'af-topic', key: 'topic', label: 'Topik pesan', type: 'text', maxlength: 60 },
      { id: 'af-tone', key: 'tone', label: 'Nada pesan', type: 'select', options: ['Positif', 'Netral', 'Komplain'] },
      { id: 'af-urg', key: 'urgency', label: 'Urgensi', type: 'select', options: URGENCY },
      { id: 'af-reply', key: 'reply', label: 'Saran balasan', type: 'textarea', rows: 3 }
    ],
    validate: function (v) {
      if (!(v.guest || '').trim()) return { e: 'Nama tamu wajib diisi.', f: 'af-guest' };
      if (!(v.topic || '').trim()) return { e: 'Topik wajib diisi.', f: 'af-topic' };
      if (!(v.reply || '').trim()) return { e: 'Saran balasan wajib diisi.', f: 'af-reply' };
      return {
        ok: {
          guest: v.guest.trim(), topic: v.topic.trim(),
          tone: v.tone, urgency: v.urgency, reply: v.reply.trim(), used: false
        }
      };
    },
    renderRow: function (r, h) {
      var tr = document.createElement('tr');
      h.cell(tr, r.guest);
      h.cell(tr, r.topic);
      h.cell(tr, r.tone);
      h.badgeCell(tr, r.urgency, BADGE[r.urgency] || 'neutral');
      h.badgeCell(tr, r.used ? 'Digunakan' : 'Menunggu', r.used ? 'success' : 'neutral');
      h.actionCell(tr, r.id, [
        { label: 'Lihat', action: 'select', cls: '' },
        { label: 'Ubah', action: 'edit', cls: '' },
        { label: 'Hapus', action: 'delete', cls: 'btn--danger' }
      ]);
      return tr;
    },
    onAction: function (action, item, all) {
      if (action === 'select') {
        selectedId = item.id;
        renderSuggestion(all);
        return false;
      }
      return false;
    },
    onRender: function (all) {
      renderSuggestion(all);
    },
    deleteConfirm: function (r) {
      return 'Hapus saran AI untuk ' + r.guest + '?';
    }
  });

  $('btn-use-reply').addEventListener('click', function () {
    var list = ctrl.getItems();
    var item = list.filter(function (x) { return x.id === selectedId; })[0] || list[0];
    if (!item) return;
    item.used = true;
    ctrl.setItems(list);
    ctrl.say('Saran balasan untuk ' + item.guest + ' ditandai sudah digunakan.');
  });

  if ($('ai-chat-form')) {
    $('ai-chat-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var input = $('ai-chat-input');
      var q = input ? input.value.trim() : '';
      if (!q) return;
      input.value = '';
      askAI(q);
    });
  }

  if ($('ai-quick-prompts')) {
    $('ai-quick-prompts').addEventListener('click', function (ev) {
      var btn = ev.target.closest('button[data-q]');
      if (!btn) return;
      askAI(btn.getAttribute('data-q'));
    });
  }

  if (S && S.subscribe) {
    S.subscribe(function () {
      renderContextPanel();
    });
  }

  renderContextPanel();
  initAuthAndMode();
  appendChat('bot', 'Halo! Saya siap membantu menganalisis data operasional hotel Anda berdasarkan data aktual di sistem. Pilih pertanyaan cepat di atas atau ketik pertanyaan Anda.');
})();
