/* ==========================================================================
   StaySync ΓÇö Modul Marketing & Campaign
   Terhubung ke StaySyncStore (campaigns/promotions, reservations, guests)
   serta StaySyncAnalytics untuk segmentasi pelanggan & efektivitas promo.
   ========================================================================== */
(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var S = window.StaySyncStore;
  var A = window.StaySyncAnalytics;
  var $ = C.$;

  var PROMO_KEY = S ? S.PROMO_KEY : 'staysync.promotions.v1';
  var CAL_KEY = 'staysync.content-cal.v1';
  var DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  var PLATFORMS = ['Instagram', 'Facebook', 'TikTok', 'WhatsApp'];
  var STATUSES = ['Aktif', 'Terjadwal', 'Nonaktif', 'Selesai'];
  var BADGE = { 'Aktif': 'success', 'Terjadwal': 'info', 'Nonaktif': 'neutral', 'Selesai': 'warning' };
  var SEG_BADGE = {
    'Aktif': 'success',
    'VIP / Loyal': 'info',
    'Lama Tidak Reservasi': 'danger',
    'Tamu Baru': 'neutral'
  };

  var SEED_PROMO = S ? S.seedPromotions() : [];
  var SEED_CAL = [
    { id: 'cc1', day: 'Sen', platform: 'Instagram', title: 'Foto kolam' },
    { id: 'cc2', day: 'Rab', platform: 'Facebook', title: 'Promo akhir pekan' },
    { id: 'cc3', day: 'Jum', platform: 'Instagram', title: 'Cerita tamu' }
  ];

  var calItems = C.load(CAL_KEY, SEED_CAL);

  function formatDiscount(r) {
    if (r.discountType === 'fixed') return C.rupiah(r.discountValue || 0);
    return (Number(r.discountValue) || 0) + '%';
  }

  function formatPeriod(r) {
    if (r.startDate && r.endDate) return r.startDate + ' s.d. ' + r.endDate;
    return r.period || 'Sepanjang tahun';
  }

  function renderContentCal() {
    var wrap = $('content-week');
    if (!wrap) return;
    wrap.textContent = '';
    DAYS.forEach(function (d) {
      var box = C.el('div', 'day stack');
      box.appendChild(C.el('strong', '', d));
      var dayPosts = calItems.filter(function (c) { return c.day === d; });
      dayPosts.forEach(function (post) {
        var row = C.el('div', 'stack');
        row.style.gap = '4px';
        row.appendChild(C.el('span', 'chip', post.platform));
        row.appendChild(C.el('span', '', post.title));
        var del = C.actionButton('Hapus', 'del-cal', post.id, 'btn--danger');
        row.appendChild(del);
        box.appendChild(row);
      });
      wrap.appendChild(box);
    });
  }

  function renderAnalytics(allPromos) {
    if (!A) return;
    var eff = A.campaignEffectiveness();
    var activeCount = (allPromos || []).filter(function (p) { return p.status === 'Aktif'; }).length;
    var totalUsage = eff.reduce(function (s, e) { return s + e.usageCount; }, 0);
    var totalGuests = eff.reduce(function (s, e) { return s + e.uniqueGuests; }, 0);
    var totalRev = eff.reduce(function (s, e) { return s + e.revenue; }, 0);
    var totalDisc = eff.reduce(function (s, e) { return s + e.discountGiven; }, 0);

    $('mkt-st-active').textContent = String(activeCount);
    $('mkt-st-total').textContent = 'dari ' + (allPromos || []).length + ' campaign';
    $('mkt-st-usage').textContent = String(totalUsage);
    $('mkt-st-guests').textContent = String(totalGuests);
    $('mkt-st-rev').textContent = C.rupiah(totalRev);
    $('mkt-st-disc').textContent = 'Total diskon: ' + C.rupiah(totalDisc);

    /* Efektivitas per campaign */
    var effList = $('mkt-eff-list');
    if (effList) {
      effList.textContent = '';
      var maxRev = Math.max.apply(null, eff.map(function (e) { return e.revenue; }).concat([1]));
      if (!eff.length) {
        effList.appendChild(C.el('li', 'text-muted', 'Belum ada campaign untuk dianalisis.'));
      } else {
        eff.forEach(function (e) {
          var li = document.createElement('li');
          var label = C.el('div', 'stack');
          label.style.minWidth = '130px';
          label.style.gap = '2px';
          label.appendChild(C.el('strong', '', e.code));
          label.appendChild(C.el('span', 'text-muted', e.usageCount + 'x dipakai ┬╖ ' + e.uniqueGuests + ' tamu'));
          var barWrap = C.el('div', 'bar');
          barWrap.style.flex = '1';
          var barFill = document.createElement('span');
          barFill.style.width = (e.revenue > 0 ? Math.max(8, Math.round((e.revenue / maxRev) * 100)) : 0) + '%';
          barWrap.appendChild(barFill);
          var val = C.el('strong', '', C.rupiah(e.revenue));
          li.appendChild(label);
          li.appendChild(barWrap);
          li.appendChild(val);
          effList.appendChild(li);
        });
      }
    }

    /* Segmentasi pelanggan */
    var segFilter = $('mkt-seg-filter') ? $('mkt-seg-filter').value : 'Semua';
    var segments = A.customerSegmentation().filter(function (g) {
      return segFilter === 'Semua' || g.segment === segFilter;
    });
    var segRows = $('mkt-seg-rows');
    var segWrap = $('mkt-seg-wrap');
    var segEmpty = $('mkt-seg-empty');
    if (segRows) {
      segRows.textContent = '';
      segments.forEach(function (g) {
        var tr = document.createElement('tr');
        C.cell(tr, g.name);
        C.badgeCell(tr, g.segment, SEG_BADGE[g.segment] || 'neutral');
        C.cell(tr, String(g.stays));
        C.cell(tr, C.rupiah(g.spend));
        C.cell(tr, g.lastStay ? (g.daysSince <= 0 ? 'Hari ini' : g.daysSince + ' hari lalu') : '-');
        segRows.appendChild(tr);
      });
    }
    if (segWrap) segWrap.hidden = segments.length === 0;
    if (segEmpty) segEmpty.hidden = segments.length > 0;
  }

  $('content-week').addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-action="del-cal"]');
    if (!b) return;
    var id = b.getAttribute('data-id');
    calItems = calItems.filter(function (x) { return x.id !== id; });
    C.save(CAL_KEY, calItems);
    renderContentCal();
    $('mkt-msg').textContent = 'Konten terjadwal dihapus.';
  });

  var calDlg = C.ensureFormModal({
    dialogId: 'cal-content-dialog',
    formId: 'cal-content-form',
    titleId: 'cal-content-title',
    errorId: 'cal-content-err',
    cancelId: 'cal-content-cancel',
    title: 'Tambah Jadwal Konten',
    fields: [
      { id: 'ccf-day', key: 'day', label: 'Hari', type: 'select', options: DAYS },
      { id: 'ccf-plat', key: 'platform', label: 'Platform', type: 'select', options: PLATFORMS },
      { id: 'ccf-title', key: 'title', label: 'Judul / Topik konten', type: 'text', maxlength: 60 }
    ]
  });

  $('btn-add-content').addEventListener('click', function () {
    $('ccf-title').value = '';
    $('cal-content-err').textContent = '';
    C.openDialog(calDlg);
    $('ccf-title').focus();
  });
  $('cal-content-cancel').addEventListener('click', function () { C.closeDialog(calDlg); });
  $('cal-content-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var title = $('ccf-title').value.trim();
    if (!title) { $('cal-content-err').textContent = 'Judul konten wajib diisi.'; return; }
    calItems.push({ id: C.uid('cc'), day: $('ccf-day').value, platform: $('ccf-plat').value, title: title });
    C.save(CAL_KEY, calItems);
    renderContentCal();
    C.closeDialog(calDlg);
    $('mkt-msg').textContent = 'Konten "' + title + '" ditambahkan ke hari ' + $('ccf-day').value + '.';
  });

  var today = S ? S.todayISO() : new Date().toISOString().slice(0, 10);
  var nextMonth = S ? S.addDays(today, 30) : today;

  var ctrl = C.createTableCrud({
    key: PROMO_KEY,
    seed: SEED_PROMO,
    idPrefix: 'pr',
    tbodyId: 'promo-rows',
    emptyId: 'promo-empty',
    wrapId: 'promo-table-wrap',
    msgId: 'mkt-msg',
    addBtnId: 'btn-add',
    resetBtnId: 'btn-reset',
    addTitle: 'Buat Campaign Promosi',
    editTitle: 'Ubah Campaign Promosi',
    delTitle: 'Hapus Campaign',
    fields: [
      { id: 'pf-name', key: 'name', label: 'Nama campaign', type: 'text', maxlength: 80, placeholder: 'Misal: Promo Liburan Sekolah' },
      { id: 'pf-code', key: 'code', label: 'Kode promo', type: 'text', maxlength: 24, placeholder: 'Misal: LIBURAN15' },
      { id: 'pf-dtype', key: 'discountType', label: 'Tipe diskon', type: 'select', options: [{ value: 'percent', label: 'Persentase (%)' }, { value: 'fixed', label: 'Potongan Tetap (Rp)' }] },
      { id: 'pf-dval', key: 'discountValue', label: 'Nilai diskon', type: 'number', min: 0, step: 1, defaultValue: 10 },
      { id: 'pf-start', key: 'startDate', label: 'Tanggal mulai', type: 'date', defaultValue: today },
      { id: 'pf-end', key: 'endDate', label: 'Tanggal selesai', type: 'date', defaultValue: nextMonth },
      { id: 'pf-status', key: 'status', label: 'Status', type: 'select', options: STATUSES },
      { id: 'pf-desc', key: 'description', label: 'Deskripsi campaign', type: 'textarea', rows: 2 }
    ],
    validate: function (v, editingId, items) {
      var name = (v.name || '').trim();
      var code = (v.code || '').trim().toUpperCase().replace(/\s+/g, '');
      var dval = Number(v.discountValue);
      if (!name) return { e: 'Nama campaign wajib diisi.', f: 'pf-name' };
      if (!code) return { e: 'Kode promo wajib diisi.', f: 'pf-code' };
      var dup = (items || []).some(function (x) {
        return x.id !== editingId && String(x.code || '').toUpperCase() === code;
      });
      if (dup) return { e: 'Kode promo "' + code + '" sudah digunakan campaign lain.', f: 'pf-code' };
      if (isNaN(dval) || dval < 0) return { e: 'Nilai diskon tidak valid.', f: 'pf-dval' };
      if (v.discountType === 'percent' && dval > 100) return { e: 'Diskon persentase maksimal 100%.', f: 'pf-dval' };
      if (v.startDate && v.endDate && v.endDate < v.startDate) {
        return { e: 'Tanggal selesai harus setelah atau sama dengan tanggal mulai.', f: 'pf-end' };
      }
      return {
        ok: {
          name: name,
          code: code,
          description: (v.description || '').trim(),
          discountType: v.discountType === 'fixed' ? 'fixed' : 'percent',
          discountValue: dval,
          startDate: v.startDate || '',
          endDate: v.endDate || '',
          period: (v.startDate && v.endDate) ? (v.startDate + ' s.d. ' + v.endDate) : 'Sepanjang tahun',
          status: v.status
        }
      };
    },
    renderRow: function (r, h) {
      var eff = A ? A.campaignEffectiveness().filter(function (e) { return e.id === r.id; })[0] : null;
      var tr = document.createElement('tr');
      var nameTd = document.createElement('td');
      nameTd.appendChild(C.el('strong', '', r.name));
      if (r.description) {
        var sub = C.el('div', 'text-muted', r.description);
        sub.style.fontSize = '.75rem';
        nameTd.appendChild(sub);
      }
      tr.appendChild(nameTd);
      h.cell(tr, r.code);
      h.cell(tr, formatDiscount(r));
      h.cell(tr, formatPeriod(r));
      h.cell(tr, (eff ? eff.usageCount : (r.usageCount || 0)) + 'x');
      h.badgeCell(tr, r.status, BADGE[r.status] || 'neutral');
      h.actionCell(tr, r.id);
      return tr;
    },
    onRender: function (all) {
      renderAnalytics(all);
    },
    deleteConfirm: function (r) {
      return 'Hapus campaign ' + r.name + ' (' + r.code + ')?';
    }
  });

  if ($('mkt-seg-filter')) {
    $('mkt-seg-filter').addEventListener('change', function () {
      renderAnalytics(ctrl.getItems());
    });
  }

  $('btn-reset').addEventListener('click', function () {
    calItems = C.cloneList(SEED_CAL);
    C.save(CAL_KEY, calItems);
    renderContentCal();
  });

  if (S && S.subscribe) {
    S.subscribe(function (detail) {
      if (!detail || detail.key !== PROMO_KEY) {
        ctrl.render();
      }
    });
  }

  renderContentCal();
})();
