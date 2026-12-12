/* ==========================================================================
   StaySync ΓÇö Modul Laporan Bisnis Terintegrasi
   Menggunakan StaySyncAnalytics agar angka 100% konsisten dengan Insights.
   Mendukung 7 jenis laporan, filter tanggal/status, total otomatis, CSV/Excel,
   dan ekspor PDF (print view).
   ========================================================================== */
(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var S = window.StaySyncStore;
  var A = window.StaySyncAnalytics;
  var $ = C.$;

  var lastExport = { title: 'laporan', headers: [], rows: [], totals: [] };

  function initDates() {
    if (!A) return;
    var r = A.getPresetRange('month');
    $('rep-start').value = r.startDate;
    $('rep-end').value = r.endDate;
  }

  function buildReport(type, opts, d) {
    var filteredRes = A.filterReservations(d.reservations, opts);
    var activeRes = filteredRes.filter(function (r) { return r.status !== 'Dibatalkan'; });

    if (type === 'reservations') {
      var sumRes = activeRes.reduce(function (s, r) { return s + (Number(r.total) || 0); }, 0);
      return {
        caption: 'Laporan Reservasi (' + filteredRes.length + ' data)',
        headers: ['Tamu', 'Tipe Kamar', 'Check-in', 'Check-out', 'Sumber', 'Promo', 'Pembayaran', 'Status', 'Total'],
        rows: filteredRes.map(function (r) {
          return [
            r.guest, r.roomType, r.checkIn, r.checkOut, r.source,
            r.promoCode || '-', r.payment, r.status, C.rupiah(r.total)
          ];
        }),
        rawRows: filteredRes.map(function (r) {
          return [r.guest, r.roomType, r.checkIn, r.checkOut, r.source, r.promoCode || '-', r.payment, r.status, Number(r.total) || 0];
        }),
        totals: ['Total (Aktif: ' + activeRes.length + ')', '', '', '', '', '', '', '', C.rupiah(sumRes)]
      };
    }

    if (type === 'revenue') {
      var ch = A.channelPerformance(filteredRes, d.channels);
      var totGross = ch.reduce(function (s, x) { return s + x.revenue; }, 0);
      var totComm = ch.reduce(function (s, x) { return s + x.commissionAmt; }, 0);
      var totNet = ch.reduce(function (s, x) { return s + x.netRevenue; }, 0);
      var totCnt = ch.reduce(function (s, x) { return s + x.count; }, 0);
      return {
        caption: 'Laporan Pendapatan per Kanal',
        headers: ['Kanal Pemesanan', 'Reservasi', 'Porsi', 'Pendapatan Kotor', 'Komisi OTA', 'Pendapatan Bersih'],
        rows: ch.map(function (x) {
          return [x.source, String(x.count), x.sharePct + '%', C.rupiah(x.revenue), C.rupiah(x.commissionAmt), C.rupiah(x.netRevenue)];
        }),
        rawRows: ch.map(function (x) {
          return [x.source, x.count, x.sharePct + '%', x.revenue, x.commissionAmt, x.netRevenue];
        }),
        totals: ['Total', String(totCnt), '100%', C.rupiah(totGross), C.rupiah(totComm), C.rupiah(totNet)]
      };
    }

    if (type === 'payments') {
      var pays = (d.payments || []).filter(function (p) {
        if (opts.startDate && p.paidDate && p.paidDate < opts.startDate) return false;
        if (opts.endDate && p.paidDate && p.paidDate > opts.endDate) return false;
        return true;
      });
      var okAmt = pays.filter(function (p) { return p.status === 'Berhasil'; })
        .reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0);
      return {
        caption: 'Laporan Pembayaran (' + pays.length + ' transaksi)',
        headers: ['Kode Faktur', 'Tamu', 'Metode', 'Tanggal', 'Status', 'Jumlah'],
        rows: pays.map(function (p) {
          return [p.code, p.guest, p.method, p.paidDate || '-', p.status, C.rupiah(p.amount)];
        }),
        rawRows: pays.map(function (p) {
          return [p.code, p.guest, p.method, p.paidDate || '-', p.status, Number(p.amount) || 0];
        }),
        totals: ['Total Berhasil', '', '', '', '', C.rupiah(okAmt)]
      };
    }

    if (type === 'rooms') {
      var rooms = d.rooms || [];
      var roomRows = rooms.map(function (rm) {
        var matched = activeRes.filter(function (r) { return r.roomType === rm.type; });
        var nights = matched.reduce(function (s, r) { return s + Math.max(1, S.diffDays(r.checkIn, r.checkOut)); }, 0);
        return {
          number: rm.number, type: rm.type, capacity: rm.capacity,
          price: rm.price, status: rm.status, bookings: matched.length, nights: nights
        };
      });
      return {
        caption: 'Laporan Penggunaan Kamar (' + rooms.length + ' unit)',
        headers: ['No. Kamar', 'Tipe', 'Kapasitas', 'Tarif/Malam', 'Status Saat Ini', 'Reservasi Tipe Ini'],
        rows: roomRows.map(function (rm) {
          return [rm.number, rm.type, rm.capacity + ' tamu', C.rupiah(rm.price), rm.status, rm.bookings + ' reservasi'];
        }),
        rawRows: roomRows.map(function (rm) {
          return [rm.number, rm.type, rm.capacity, rm.price, rm.status, rm.bookings];
        }),
        totals: ['Total Unit: ' + rooms.length, '', '', '', 'Tersedia: ' + rooms.filter(function (x) { return x.status === 'Tersedia'; }).length, '']
      };
    }

    if (type === 'customers') {
      var segs = A.customerSegmentation(d);
      var totSpend = segs.reduce(function (s, g) { return s + (Number(g.spend) || 0); }, 0);
      var totStays = segs.reduce(function (s, g) { return s + (Number(g.stays) || 0); }, 0);
      return {
        caption: 'Laporan Pelanggan & Segmentasi (' + segs.length + ' tamu)',
        headers: ['Nama Pelanggan', 'Kontak', 'Segmen', 'Jumlah Menginap', 'Terakhir Menginap', 'Total Belanja'],
        rows: segs.map(function (g) {
          return [g.name, g.contact, g.segment, String(g.stays), g.lastStay || '-', C.rupiah(g.spend)];
        }),
        rawRows: segs.map(function (g) {
          return [g.name, g.contact, g.segment, g.stays, g.lastStay || '-', g.spend];
        }),
        totals: ['Total Pelanggan: ' + segs.length, '', '', String(totStays), '', C.rupiah(totSpend)]
      };
    }

    if (type === 'campaigns') {
      var eff = A.campaignEffectiveness(d);
      var totUse = eff.reduce(function (s, e) { return s + e.usageCount; }, 0);
      var totRev = eff.reduce(function (s, e) { return s + e.revenue; }, 0);
      var totDisc = eff.reduce(function (s, e) { return s + e.discountGiven; }, 0);
      return {
        caption: 'Laporan Promosi & Campaign (' + eff.length + ' campaign)',
        headers: ['Campaign', 'Kode Promo', 'Status', 'Dipakai', 'Tamu Unik', 'Total Diskon', 'Pendapatan Promo'],
        rows: eff.map(function (e) {
          return [e.name, e.code, e.status, e.usageCount + 'x', String(e.uniqueGuests), C.rupiah(e.discountGiven), C.rupiah(e.revenue)];
        }),
        rawRows: eff.map(function (e) {
          return [e.name, e.code, e.status, e.usageCount, e.uniqueGuests, e.discountGiven, e.revenue];
        }),
        totals: ['Total', '', '', totUse + 'x', '', C.rupiah(totDisc), C.rupiah(totRev)]
      };
    }

    /* 6. performance */
    var mSeries = A.monthlySeries(6, opts, d);
    var totMRev = mSeries.revenue.reduce(function (s, x) { return s + x; }, 0);
    var totMRes = mSeries.reservations.reduce(function (s, x) { return s + x; }, 0);
    var avgOcc = mSeries.occupancy.length
      ? Math.round(mSeries.occupancy.reduce(function (s, x) { return s + x; }, 0) / mSeries.occupancy.length)
      : 0;
    return {
      caption: 'Laporan Performa Bisnis (6 Bulan Terakhir)',
      headers: ['Periode', 'Reservasi Aktif', 'Okupansi', 'Pendapatan'],
      rows: mSeries.labels.map(function (lbl, i) {
        return [lbl, String(mSeries.reservations[i]), mSeries.occupancy[i] + '%', C.rupiah(mSeries.revenue[i])];
      }),
      rawRows: mSeries.labels.map(function (lbl, i) {
        return [lbl, mSeries.reservations[i], mSeries.occupancy[i] + '%', mSeries.revenue[i]];
      }),
      totals: ['Total / Rata-rata', String(totMRes), avgOcc + '%', C.rupiah(totMRev)]
    };
  }

  function render() {
    if (!A || !S) return;
    var opts = {
      startDate: $('rep-start').value,
      endDate: $('rep-end').value,
      status: $('rep-status').value
    };
    var d = A.loadAll();
    var k = A.computeKPIs(opts, d);

    $('rep-subtitle').textContent = 'Laporan ' + d.profile.name + ' (' + k.startDate + ' s.d. ' + k.endDate + ') ΓÇö sinkron dengan Insights.';
    $('st-rev').textContent = C.rupiah(k.totalRevenue);
    $('st-rev-note').textContent = k.totalReservations + ' reservasi aktif';
    $('st-occ').textContent = k.occupancyRate + '%';
    $('st-res-note').textContent = k.occupiedNights + ' malam terisi';
    $('st-adr').textContent = C.rupiah(k.adr);
    $('st-revpar').textContent = C.rupiah(k.revpar);
    $('st-pay-note').textContent = 'Pembayaran berhasil: ' + C.rupiah(k.collectedPayments);

    /* Grafik 6 bulan terakhir */
    var mSeries = A.monthlySeries(6, opts, d);
    var chart = $('rep-chart');
    var labels = $('rep-labels');
    chart.textContent = '';
    labels.textContent = '';
    var maxRev = Math.max.apply(null, mSeries.revenue.concat([1]));
    mSeries.labels.forEach(function (lbl, i) {
      var rev = mSeries.revenue[i] || 0;
      var col = C.el('div', 'chart__col');
      col.style.height = (rev > 0 ? Math.max(10, Math.round((rev / maxRev) * 100)) : 2) + '%';
      col.title = lbl + ': ' + C.rupiah(rev);
      chart.appendChild(col);
      labels.appendChild(C.el('span', '', lbl.split(' ')[0]));
    });

    var type = $('rep-type').value;
    var rep = buildReport(type, opts, d);
    lastExport = { title: 'laporan-' + type, headers: rep.headers, rows: rep.rawRows, totals: rep.totals };

    $('rep-table-caption').textContent = rep.caption;

    var head = $('rep-head');
    head.textContent = '';
    var htr = document.createElement('tr');
    rep.headers.forEach(function (h) {
      var th = C.el('th', '', h);
      th.scope = 'col';
      htr.appendChild(th);
    });
    head.appendChild(htr);

    var tbody = $('rep-rows');
    tbody.textContent = '';
    rep.rows.forEach(function (row) {
      var tr = document.createElement('tr');
      row.forEach(function (val) { C.cell(tr, val); });
      tbody.appendChild(tr);
    });

    var foot = $('rep-foot');
    foot.textContent = '';
    if (rep.rows.length && rep.totals && rep.totals.length) {
      var ftr = document.createElement('tr');
      rep.totals.forEach(function (val) {
        var td = document.createElement('td');
        td.appendChild(C.el('strong', '', val));
        ftr.appendChild(td);
      });
      foot.appendChild(ftr);
    }

    $('rep-table-wrap').hidden = rep.rows.length === 0;
    $('rep-empty').hidden = rep.rows.length > 0;
  }

  $('btn-export-csv').addEventListener('click', function () {
    if (!lastExport.rows.length) {
      $('rep-msg').textContent = 'Tidak ada baris data untuk diekspor.';
      return;
    }
    var esc = function (v) {
      var s = String(v === undefined || v === null ? '' : v);
      return '"' + s.replace(/"/g, '""') + '"';
    };
    var lines = [lastExport.headers.map(esc).join(',')];
    lastExport.rows.forEach(function (r) { lines.push(r.map(esc).join(',')); });
    if (lastExport.totals && lastExport.totals.length) {
      lines.push(lastExport.totals.map(esc).join(','));
    }
    var csv = '\uFEFF' + lines.join('\n');
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = lastExport.title + '-' + (S ? S.todayISO() : 'staysync') + '.csv';
    a.click();
    URL.revokeObjectURL(a.href);
    $('rep-msg').textContent = 'File Excel/CSV (' + lastExport.title + ') berhasil diunduh.';
  });

  $('btn-export-pdf').addEventListener('click', function () {
    $('rep-msg').textContent = 'Membuka dialog cetak / simpan PDFΓÇª';
    window.print();
  });

  ['rep-type', 'rep-start', 'rep-end', 'rep-status'].forEach(function (id) {
    $(id).addEventListener('change', render);
  });

  if (S && S.subscribe) {
    S.subscribe(render);
  }

  initDates();
  render();
})();
