/* ==========================================================================
   StaySync ΓÇö Shared Business Analytics Engine
   Sumber kebenaran tunggal untuk Insights, Laporan, Marketing, dan AI Assistant.
   Semua angka dihitung langsung dari StaySyncStore (tanpa data dummy statis).
   ========================================================================== */
(function (global) {
  'use strict';

  function store() { return global.StaySyncStore; }

  function loadAll() {
    var S = store();
    return {
      reservations: S.load(S.RES_KEY, S.seedReservations()),
      rooms: S.load(S.ROOM_KEY, S.seedRooms()),
      channels: S.load(S.CHAN_KEY, S.seedChannels()),
      promotions: S.load(S.PROMO_KEY, S.seedPromotions()),
      payments: S.load(S.PAY_KEY, S.seedPayments()),
      guests: S.load(S.GUEST_KEY, S.seedGuests()),
      profile: S.loadProfile ? S.loadProfile() : { name: 'Villa Asri Ungaran', owner: 'Admin' }
    };
  }

  function growthPct(now, prev) {
    if (!prev) return now > 0 ? 100 : 0;
    return Math.round(((now - prev) / prev) * 1000) / 10;
  }

  function getPresetRange(preset) {
    var S = store();
    var t = S.todayISO();
    if (preset === 'today') return { startDate: t, endDate: t, label: 'Hari ini' };
    if (preset === '7d') return { startDate: S.addDays(t, -6), endDate: t, label: '7 hari terakhir' };
    if (preset === '30d') return { startDate: S.addDays(t, -29), endDate: t, label: '30 hari terakhir' };
    if (preset === 'month') {
      return { startDate: t.slice(0, 7) + '-01', endDate: t, label: 'Bulan ini' };
    }
    if (preset === 'year') {
      return { startDate: t.slice(0, 4) + '-01-01', endDate: t, label: 'Tahun ini' };
    }
    /* default: 6 bulan terakhir */
    var start6 = S.addDays(t, -179);
    return { startDate: start6, endDate: t, label: '6 bulan terakhir' };
  }

  function filterReservations(res, opts) {
    var o = opts || {};
    return (res || []).filter(function (r) {
      if (o.startDate && r.checkIn < o.startDate) return false;
      if (o.endDate && r.checkIn > o.endDate) return false;
      if (o.roomType && o.roomType !== 'Semua' && r.roomType !== o.roomType) return false;
      if (o.status && o.status !== 'Semua' && o.status !== 'Semua status' && r.status !== o.status) return false;
      return true;
    });
  }

  function occupiedNightsInRange(activeRes, startDate, endDate) {
    var S = store();
    var nights = 0;
    (activeRes || []).forEach(function (r) {
      S.eachNight(r.checkIn, r.checkOut).forEach(function (d) {
        if ((!startDate || d >= startDate) && (!endDate || d <= endDate)) {
          nights += 1;
        }
      });
    });
    return nights;
  }

  /** Hitung KPI lengkap untuk periode tertentu + perbandingan periode sebelumnya. */
  function computeKPIs(opts, dataOverride) {
    var S = store();
    var d = dataOverride || loadAll();
    var o = opts || getPresetRange('month');
    var startDate = o.startDate || S.todayISO().slice(0, 7) + '-01';
    var endDate = o.endDate || S.todayISO();
    var spanDays = Math.max(1, S.diffDays(startDate, endDate) + 1);

    var prevEnd = S.addDays(startDate, -1);
    var prevStart = S.addDays(prevEnd, -(spanDays - 1));

    var filteredAll = filterReservations(d.reservations, {
      startDate: startDate, endDate: endDate, roomType: o.roomType, status: o.status
    });
    var active = filteredAll.filter(function (r) { return r.status !== 'Dibatalkan'; });
    var cancelled = filteredAll.filter(function (r) { return r.status === 'Dibatalkan'; });

    var prevFiltered = filterReservations(d.reservations, {
      startDate: prevStart, endDate: prevEnd, roomType: o.roomType
    });
    var prevActive = prevFiltered.filter(function (r) { return r.status !== 'Dibatalkan'; });

    var totalRevenue = active.reduce(function (s, r) { return s + (Number(r.total) || 0); }, 0);
    var prevRevenue = prevActive.reduce(function (s, r) { return s + (Number(r.total) || 0); }, 0);

    var rooms = (d.rooms || []).filter(function (rm) {
      return !o.roomType || o.roomType === 'Semua' || rm.type === o.roomType;
    });
    var totalRooms = rooms.length;
    var availableRooms = rooms.filter(function (rm) { return rm.status === 'Tersedia'; }).length;
    var occupiedRooms = rooms.filter(function (rm) { return rm.status === 'Terisi'; }).length;
    var capSum = rooms.reduce(function (s, rm) { return s + (Number(rm.capacity) || 1); }, 0);

    var nights = occupiedNightsInRange(active, startDate, endDate);
    var prevNights = occupiedNightsInRange(prevActive, prevStart, prevEnd);

    var roomUnitCap = Math.max(1, totalRooms);
    var occupancyRate = totalRooms > 0
      ? Math.min(100, Math.round((nights / (roomUnitCap * spanDays)) * 1000) / 10)
      : 0;
    var prevOccupancyRate = totalRooms > 0
      ? Math.min(100, Math.round((prevNights / (roomUnitCap * spanDays)) * 1000) / 10)
      : 0;

    var adr = nights > 0 ? Math.round(totalRevenue / nights) : (active.length ? Math.round(totalRevenue / active.length) : 0);
    var prevAdr = prevNights > 0 ? Math.round(prevRevenue / prevNights) : 0;
    var revpar = totalRooms > 0 ? Math.round(totalRevenue / (roomUnitCap * spanDays)) : 0;

    var cancelRate = filteredAll.length
      ? Math.round((cancelled.length / filteredAll.length) * 1000) / 10
      : 0;

    var paidPayments = (d.payments || []).filter(function (p) { return p.status === 'Berhasil'; });
    var collectedPayments = paidPayments.reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0);

    var repeatGuests = (d.guests || []).filter(function (g) { return Number(g.stays) > 1; }).length;
    var repeatRate = (d.guests || []).length
      ? Math.round((repeatGuests / d.guests.length) * 1000) / 10
      : 0;

    return {
      startDate: startDate,
      endDate: endDate,
      prevStart: prevStart,
      prevEnd: prevEnd,
      spanDays: spanDays,
      totalRevenue: totalRevenue,
      prevRevenue: prevRevenue,
      revenueGrowth: growthPct(totalRevenue, prevRevenue),
      totalReservations: active.length,
      allReservationsCount: filteredAll.length,
      prevReservations: prevActive.length,
      reservationGrowth: growthPct(active.length, prevActive.length),
      cancelledCount: cancelled.length,
      cancelRate: cancelRate,
      occupancyRate: occupancyRate,
      prevOccupancyRate: prevOccupancyRate,
      occupancyGrowth: Math.round((occupancyRate - prevOccupancyRate) * 10) / 10,
      adr: adr,
      prevAdr: prevAdr,
      adrGrowth: growthPct(adr, prevAdr),
      revpar: revpar,
      totalRooms: totalRooms,
      availableRooms: availableRooms,
      occupiedRooms: occupiedRooms,
      totalCapacity: capSum,
      occupiedNights: nights,
      collectedPayments: collectedPayments,
      repeatRate: repeatRate
    };
  }

  /** Deret harian untuk grafik pendapatan, reservasi, dan okupansi. */
  function dailySeries(daysCount, opts, dataOverride) {
    var S = store();
    var d = dataOverride || loadAll();
    var n = Math.min(31, Math.max(7, Number(daysCount) || 14));
    var end = (opts && opts.endDate) || S.todayISO();
    var active = filterReservations(d.reservations, { roomType: opts && opts.roomType })
      .filter(function (r) { return r.status !== 'Dibatalkan'; });
    var totalRooms = Math.max(1, (d.rooms || []).length);

    var dates = [], labels = [], revenue = [], reservations = [], occupancy = [];
    for (var i = n - 1; i >= 0; i -= 1) {
      var iso = S.addDays(end, -i);
      dates.push(iso);
      labels.push(iso.slice(8, 10) + '/' + iso.slice(5, 7));

      var dayRes = active.filter(function (r) { return r.checkIn === iso; });
      reservations.push(dayRes.length);
      revenue.push(dayRes.reduce(function (s, r) { return s + (Number(r.total) || 0); }, 0));

      var staying = active.filter(function (r) { return iso >= r.checkIn && iso < r.checkOut; }).length;
      occupancy.push(Math.min(100, Math.round((staying / totalRooms) * 100)));
    }
    return { dates: dates, labels: labels, revenue: revenue, reservations: reservations, occupancy: occupancy };
  }

  /** Deret bulanan untuk grafik pendapatan, reservasi, dan okupansi. */
  function monthlySeries(monthsCount, opts, dataOverride) {
    var S = store();
    var d = dataOverride || loadAll();
    var n = Math.min(12, Math.max(3, Number(monthsCount) || 6));
    var t = S.todayISO();
    var curM = t.slice(0, 7);
    var keys = [];
    for (var i = n - 1; i >= 0; i -= 1) {
      var y = Number(curM.slice(0, 4)), m = Number(curM.slice(5, 7)) - 1 - i;
      y += Math.floor(m / 12);
      m = ((m % 12) + 12) % 12;
      keys.push(y + '-' + (m + 1 < 10 ? '0' + (m + 1) : '' + (m + 1)));
    }

    var active = filterReservations(d.reservations, { roomType: opts && opts.roomType })
      .filter(function (r) { return r.status !== 'Dibatalkan'; });
    var totalRooms = Math.max(1, (d.rooms || []).length);
    var labels = [], revenue = [], reservations = [], occupancy = [];

    keys.forEach(function (k) {
      labels.push(S.MONTH_SHORT[Number(k.slice(5, 7)) - 1] + ' ' + k.slice(2, 4));
      var mRes = active.filter(function (r) { return String(r.checkIn || '').slice(0, 7) === k; });
      reservations.push(mRes.length);
      revenue.push(mRes.reduce(function (s, r) { return s + (Number(r.total) || 0); }, 0));

      var daysInM = new Date(Date.UTC(Number(k.slice(0, 4)), Number(k.slice(5, 7)), 0)).getUTCDate();
      var nights = occupiedNightsInRange(active, k + '-01', k + '-' + (daysInM < 10 ? '0' + daysInM : daysInM));
      occupancy.push(Math.min(100, Math.round((nights / (totalRooms * daysInM)) * 100)));
    });
    return { keys: keys, labels: labels, revenue: revenue, reservations: reservations, occupancy: occupancy };
  }

  function statusDistribution(reservations) {
    var S = store();
    var list = reservations || [];
    var total = Math.max(1, list.length);
    return S.RES_STATUS.map(function (st) {
      var count = list.filter(function (r) { return r.status === st; }).length;
      return { status: st, count: count, pct: list.length ? Math.round((count / total) * 100) : 0 };
    });
  }

  function channelPerformance(reservations, channels) {
    var active = (reservations || []).filter(function (r) { return r.status !== 'Dibatalkan'; });
    var totalRev = active.reduce(function (s, r) { return s + (Number(r.total) || 0); }, 0);
    var map = {};
    active.forEach(function (r) {
      var src = r.source || 'Langsung';
      if (!map[src]) map[src] = { source: src, count: 0, revenue: 0 };
      map[src].count += 1;
      map[src].revenue += (Number(r.total) || 0);
    });
    return Object.keys(map).map(function (src) {
      var ch = (channels || []).filter(function (c) { return c.name === src; })[0];
      var commPct = ch ? (Number(ch.commission) || 0) : (src === 'Langsung' ? 0 : 15);
      var commAmt = Math.round(map[src].revenue * commPct / 100);
      return {
        source: src,
        count: map[src].count,
        revenue: map[src].revenue,
        commissionPct: commPct,
        commissionAmt: commAmt,
        netRevenue: map[src].revenue - commAmt,
        sharePct: totalRev > 0 ? Math.round((map[src].revenue / totalRev) * 100) : 0
      };
    }).sort(function (a, b) { return b.revenue - a.revenue; });
  }

  /** Segmentasi pelanggan berdasarkan riwayat reservasi & CRM. */
  function customerSegmentation(dataOverride) {
    var S = store();
    var d = dataOverride || loadAll();
    var t = S.todayISO();
    var byName = {};

    (d.guests || []).forEach(function (g) {
      var key = String(g.name || '').trim().toLowerCase();
      if (!key) return;
      byName[key] = {
        id: g.id, name: g.name, contact: g.contact || '-', category: g.category || 'Tamu Baru',
        stays: Number(g.stays) || 0, spend: Number(g.spend) || 0,
        lastStay: g.lastStay || '', tag: g.tag || '', source: 'CRM'
      };
    });

    (d.reservations || []).filter(function (r) { return r.status !== 'Dibatalkan'; }).forEach(function (r) {
      var key = String(r.guest || '').trim().toLowerCase();
      if (!key) return;
      if (!byName[key]) {
        byName[key] = {
          id: r.id, name: r.guest, contact: '-', category: 'Tamu Baru',
          stays: 1, spend: Number(r.total) || 0, lastStay: r.checkIn || t, tag: '', source: 'Reservasi'
        };
      } else {
        if (r.checkIn && (!byName[key].lastStay || r.checkIn > byName[key].lastStay)) {
          byName[key].lastStay = r.checkIn;
        }
      }
    });

    return Object.keys(byName).map(function (k) {
      var g = byName[k];
      var daysSince = g.lastStay ? S.diffDays(g.lastStay, t) : 999;
      var segment = 'Aktif';
      if (daysSince > 45) segment = 'Lama Tidak Reservasi';
      else if (g.stays >= 3 || g.spend >= 3000000 || g.category === 'VIP' || g.category === 'Korporat') segment = 'VIP / Loyal';
      else if (g.stays <= 1) segment = 'Tamu Baru';
      return Object.assign({}, g, { daysSince: daysSince, segment: segment });
    }).sort(function (a, b) { return b.spend - a.spend; });
  }

  /** Analisis efektivitas campaign berdasarkan reservasi yang memakai kode promo. */
  function campaignEffectiveness(dataOverride) {
    var d = dataOverride || loadAll();
    var activeRes = (d.reservations || []).filter(function (r) { return r.status !== 'Dibatalkan'; });
    return (d.promotions || []).map(function (p) {
      var code = String(p.code || '').toUpperCase();
      var matched = activeRes.filter(function (r) { return String(r.promoCode || '').toUpperCase() === code; });
      var guestsSet = {};
      matched.forEach(function (r) { if (r.guest) guestsSet[r.guest.toLowerCase()] = true; });
      var revenue = matched.reduce(function (s, r) { return s + (Number(r.total) || 0); }, 0);
      var discount = matched.reduce(function (s, r) { return s + (Number(r.discountAmount) || 0); }, 0);
      var usageCount = Math.max(matched.length, Number(p.usageCount) || 0);
      return {
        id: p.id, name: p.name, code: code, status: p.status,
        discountType: p.discountType || 'percent',
        discountValue: Number(p.discountValue) || 0,
        usageCount: usageCount,
        uniqueGuests: Object.keys(guestsSet).length,
        revenue: revenue,
        discountGiven: discount
      };
    });
  }

  /** Konteks ringkas bisnis aktual untuk AI Assistant. */
  function buildBusinessContext() {
    var S = store();
    var d = loadAll();
    var t = S.todayISO();
    var monthRange = getPresetRange('month');
    var kpi = computeKPIs(monthRange, d);
    var todayRes = d.reservations.filter(function (r) {
      return r.status !== 'Dibatalkan' && (r.checkIn === t || (t >= r.checkIn && t < r.checkOut));
    });
    var availRooms = d.rooms.filter(function (rm) { return rm.status === 'Tersedia'; });
    var channels = channelPerformance(
      filterReservations(d.reservations, monthRange), d.channels
    );
    var segments = customerSegmentation(d);
    var dormant = segments.filter(function (s) { return s.segment === 'Lama Tidak Reservasi'; });
    var campaigns = campaignEffectiveness(d);

    return {
      generatedAt: new Date().toISOString(),
      today: t,
      propertyName: d.profile.name,
      ownerName: d.profile.owner,
      kpisThisMonth: kpi,
      todayReservationsCount: todayRes.length,
      todayReservations: todayRes.map(function (r) {
        return { guest: r.guest, roomType: r.roomType, status: r.status, payment: r.payment, total: r.total };
      }),
      availableRoomsCount: availRooms.length,
      availableRooms: availRooms.map(function (rm) {
        return { number: rm.number, type: rm.type, price: rm.price, capacity: rm.capacity };
      }),
      totalRoomsCount: d.rooms.length,
      channels: channels,
      paymentsSummary: {
        totalCount: d.payments.length,
        berhasilCount: d.payments.filter(function (p) { return p.status === 'Berhasil'; }).length,
        berhasilAmount: d.payments.filter(function (p) { return p.status === 'Berhasil'; }).reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0),
        menungguAmount: d.payments.filter(function (p) { return p.status === 'Menunggu'; }).reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0)
      },
      dormantGuestsCount: dormant.length,
      dormantGuests: dormant.slice(0, 5).map(function (g) { return { name: g.name, daysSince: g.daysSince, spend: g.spend }; }),
      activeCampaigns: campaigns.filter(function (c) { return c.status === 'Aktif'; })
    };
  }

  global.StaySyncAnalytics = {
    loadAll: loadAll,
    getPresetRange: getPresetRange,
    filterReservations: filterReservations,
    computeKPIs: computeKPIs,
    dailySeries: dailySeries,
    monthlySeries: monthlySeries,
    statusDistribution: statusDistribution,
    channelPerformance: channelPerformance,
    customerSegmentation: customerSegmentation,
    campaignEffectiveness: campaignEffectiveness,
    buildBusinessContext: buildBusinessContext
  };
})(window);
