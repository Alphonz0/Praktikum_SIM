/* ==========================================================================
   StaySync ΓÇö Modul Business Insights
   Menampilkan KPI, grafik harian/bulanan, perbandingan periode sebelumnya,
   distribusi status, dan performa kanal secara dinamis dari StaySyncAnalytics.
   ========================================================================== */
(function () {
  'use strict';
  var C = window.StaySyncCrud;
  var S = window.StaySyncStore;
  var A = window.StaySyncAnalytics;
  var $ = C.$;

  function renderBarChart(chartId, labelsId, labels, values, formatter) {
    var chart = $(chartId);
    var lblWrap = $(labelsId);
    if (!chart || !lblWrap) return;
    chart.textContent = '';
    lblWrap.textContent = '';
    var maxV = Math.max.apply(null, values.concat([1]));
    values.forEach(function (v, idx) {
      var col = C.el('div', 'chart__col');
      var pct = v > 0 ? Math.max(8, Math.round((v / maxV) * 100)) : 2;
      col.style.height = pct + '%';
      col.title = labels[idx] + ': ' + formatter(v);
      chart.appendChild(col);
      lblWrap.appendChild(C.el('span', '', labels[idx]));
    });
  }

  function applyPresetDates() {
    if (!A) return;
    var preset = $('ins-preset').value;
    if (preset === 'custom') return;
    var r = A.getPresetRange(preset);
    $('ins-start').value = r.startDate;
    $('ins-end').value = r.endDate;
  }

  function formatGrowth(val) {
    var sign = val > 0 ? '+' : '';
    return sign + String(val).replace('.', ',') + '% vs periode lalu';
  }

  function render() {
    var loading = $('ins-loading');
    var errBox = $('ins-error');
    var emptyBox = $('ins-empty');
    if (loading) loading.hidden = false;
    if (errBox) errBox.hidden = true;

    try {
      if (!A || !S) throw new Error('Modul analitik belum dimuat.');

      var opts = {
        startDate: $('ins-start').value,
        endDate: $('ins-end').value,
        roomType: $('ins-room').value
      };
      var d = A.loadAll();
      var k = A.computeKPIs(opts, d);
      var filtered = A.filterReservations(d.reservations, opts);

      if ($('ins-subtitle')) {
        $('ins-subtitle').textContent = 'Analisis performa ' + d.profile.name + ' (' + k.startDate + ' s.d. ' + k.endDate + ').';
      }

      /* KPI Cards */
      $('st-rev').textContent = C.rupiah(k.totalRevenue);
      $('st-rev-growth').textContent = formatGrowth(k.revenueGrowth);
      $('st-res').textContent = String(k.totalReservations);
      $('st-res-growth').textContent = formatGrowth(k.reservationGrowth);
      $('st-occ').textContent = k.occupancyRate + '%';
      $('st-occ-growth').textContent = formatGrowth(k.occupancyGrowth);
      $('st-adr').textContent = C.rupiah(k.adr);
      $('st-revpar-note').textContent = 'RevPAR: ' + C.rupiah(k.revpar) + ' ┬╖ ' + formatGrowth(k.adrGrowth);
      $('st-rooms').textContent = String(k.availableRooms);
      $('st-rooms-note').textContent = 'dari ' + k.totalRooms + ' kamar (' + k.occupiedRooms + ' terisi)';
      $('st-cancel').textContent = String(k.cancelledCount);
      $('st-cancel-rate').textContent = 'Tingkat batal: ' + k.cancelRate + '%';

      if (emptyBox) emptyBox.hidden = filtered.length > 0;

      /* Grafik Harian vs Bulanan */
      var gran = $('ins-gran').value;
      var series = gran === 'monthly'
        ? A.monthlySeries(6, opts, d)
        : A.dailySeries(14, opts, d);

      $('ins-rev-chart-title').textContent = gran === 'monthly' ? 'Pendapatan Bulanan (6 Bulan)' : 'Pendapatan Harian (14 Hari)';
      $('ins-res-chart-title').textContent = gran === 'monthly' ? 'Jumlah Reservasi Bulanan' : 'Jumlah Reservasi Harian';
      $('ins-occ-chart-title').textContent = gran === 'monthly' ? 'Okupansi Bulanan (%)' : 'Okupansi Harian (%)';

      renderBarChart('insights-rev-chart', 'insights-rev-labels', series.labels, series.revenue, C.rupiah);
      renderBarChart('insights-res-chart', 'insights-res-labels', series.labels, series.reservations, function (v) { return v + ' reservasi'; });
      renderBarChart('insights-occ-chart', 'insights-occ-labels', series.labels, series.occupancy, function (v) { return v + '%'; });

      /* Perbandingan Periode Sebelumnya */
      $('ins-cmp-range').textContent = 'Periode ini (' + k.startDate + 'ΓÇô' + k.endDate + ') vs sebelumnya (' + k.prevStart + 'ΓÇô' + k.prevEnd + ')';
      var cmpList = $('ins-cmp-list');
      cmpList.textContent = '';
      [
        ['Pendapatan', C.rupiah(k.totalRevenue) + ' vs ' + C.rupiah(k.prevRevenue)],
        ['Reservasi Aktif', k.totalReservations + ' vs ' + k.prevReservations],
        ['Okupansi', k.occupancyRate + '% vs ' + k.prevOccupancyRate + '%'],
        ['ADR', C.rupiah(k.adr) + ' vs ' + C.rupiah(k.prevAdr)]
      ].forEach(function (pair) {
        var li = document.createElement('li');
        li.appendChild(C.el('span', 'text-muted', pair[0]));
        li.appendChild(C.el('strong', '', pair[1]));
        cmpList.appendChild(li);
      });

      /* Distribusi Status Reservasi */
      var stList = $('ins-status-list');
      stList.textContent = '';
      A.statusDistribution(filtered).forEach(function (s) {
        var li = document.createElement('li');
        var lbl = C.el('span', '', s.status);
        lbl.style.minWidth = '130px';
        var bar = C.el('div', 'bar');
        bar.style.flex = '1';
        var fill = document.createElement('span');
        fill.style.width = s.pct + '%';
        bar.appendChild(fill);
        var val = C.el('strong', '', s.count + ' (' + s.pct + '%)');
        li.appendChild(lbl);
        li.appendChild(bar);
        li.appendChild(val);
        stList.appendChild(li);
      });

      /* Performa Kanal */
      var chList = $('ins-channel-list');
      chList.textContent = '';
      var chData = A.channelPerformance(filtered, d.channels);
      if (!chData.length) {
        chList.appendChild(C.el('li', 'text-muted', 'Belum ada reservasi aktif pada periode ini.'));
      } else {
        chData.forEach(function (c) {
          var li = document.createElement('li');
          var lbl = C.el('span', '', c.source);
          lbl.style.minWidth = '110px';
          var bar = C.el('div', 'bar');
          bar.style.flex = '1';
          var fill = document.createElement('span');
          fill.style.width = c.sharePct + '%';
          bar.appendChild(fill);
          var val = C.el('strong', '', c.sharePct + '% (' + C.rupiah(c.revenue) + ')');
          li.appendChild(lbl);
          li.appendChild(bar);
          li.appendChild(val);
          chList.appendChild(li);
        });
      }

      /* Analisis Performa Bisnis */
      var anList = $('ins-analysis-list');
      anList.textContent = '';
      var topChannel = chData[0] ? chData[0].source + ' (' + chData[0].sharePct + '%)' : 'Belum ada';
      var insightsNotes = [
        ['Kanal Kontributor Tertinggi', topChannel],
        ['Pembayaran Terkumpul (Payment Center)', C.rupiah(k.collectedPayments)],
        ['Tingkat Tamu Kembali (Repeat Guest)', k.repeatRate + '%'],
        ['Status Sinkronisasi Data', S.getStatus().text]
      ];
      insightsNotes.forEach(function (pair) {
        var li = document.createElement('li');
        li.appendChild(C.el('span', 'text-muted', pair[0]));
        li.appendChild(C.el('strong', '', pair[1]));
        anList.appendChild(li);
      });

      $('ins-msg').textContent = 'Menampilkan data aktual hingga ' + k.endDate + '.';
    } catch (err) {
      if (errBox) {
        errBox.hidden = false;
        $('ins-error-text').textContent = 'Gagal memuat Business Insights: ' + (err && err.message ? err.message : String(err));
      }
    } finally {
      if (loading) loading.hidden = true;
    }
  }

  $('ins-preset').addEventListener('change', function () {
    applyPresetDates();
    render();
  });
  ['ins-start', 'ins-end'].forEach(function (id) {
    $(id).addEventListener('change', function () {
      $('ins-preset').value = 'custom';
      render();
    });
  });
  ['ins-room', 'ins-gran'].forEach(function (id) {
    $(id).addEventListener('change', render);
  });
  if ($('ins-btn-refresh')) {
    $('ins-btn-refresh').addEventListener('click', render);
  }

  if (S && S.subscribe) {
    S.subscribe(render);
  }

  applyPresetDates();
  render();
})();
