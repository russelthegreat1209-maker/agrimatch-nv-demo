'use strict';
/* =====================================================================
 * LAYER B — INTELLIGENCE & ANALYTICS LAYER
 * 1 GIS Engine · 2 Predictive Engine · 3 Optimization Engine
 * ===================================================================== */
(function () {
  const AM = window.AM;

  /* Telemetry (System Functionality: Efficiency) */
  AM.Telemetry = {
    timings: [], tiles: { loaded: 0, errors: 0 }, sessions: 0,
    time(label, fn) {
      const t0 = performance.now();
      const r = fn();
      const ms = performance.now() - t0;
      this.timings.unshift({ label, ms: +ms.toFixed(2), at: Date.now() });
      if (this.timings.length > 200) this.timings.length = 200;
      return r;
    },
    avg(label) {
      const t = this.timings.filter((x) => !label || x.label === label);
      return t.length ? t.reduce((a, b) => a + b.ms, 0) / t.length : 0;
    },
  };

  /* ------------------------- 1. GIS ENGINE ------------------------- */
  const distCache = new Map();
  const GIS = {
    /* Haversine great-circle distance in km (memoized per session) */
    haversine(a, b) {
      const key = `${a.lat},${a.lng}|${b.lat},${b.lng}`;
      if (distCache.has(key)) return distCache.get(key);
      const R = 6371, toR = (d) => (d * Math.PI) / 180;
      const dLat = toR(b.lat - a.lat), dLng = toR(b.lng - a.lng);
      const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLng / 2) ** 2;
      const d = 2 * R * Math.asin(Math.sqrt(h));
      if (distCache.size > 50000) distCache.clear();
      distCache.set(key, d);
      return d;
    },
    zoneOf(p) { return this.nearestMuni(p).zone; },
    nearestMuni(p) {
      let best = AM.MUNIS[0], bd = Infinity;
      AM.MUNIS.forEach((m) => { const d = this.haversine(p, m); if (d < bd) { bd = d; best = m; } });
      return best;
    },
    /* Network analysis: road-distance estimate (terrain-aware detour factor) */
    roadKm(a, b) {
      const up = this.zoneOf(a) === 'upland' || this.zoneOf(b) === 'upland';
      return this.haversine(a, b) * (up ? 1.55 : 1.28);
    },
    accessibility(p) {
      const nvat = AM.DB.get('HUB-001-NVAT');
      const d = this.roadKm(p, nvat);
      const zone = this.zoneOf(p);
      const score = Math.max(0, Math.min(100, 100 - d * 1.1 - (zone === 'upland' ? 15 : 0)));
      return { kmToNVAT: d, zone, score: Math.round(score), label: score >= 70 ? 'High' : score >= 45 ? 'Moderate' : 'Low' };
    },
    /* Spatial mapping + radius filter */
    withinRadius(center, km, product) {
      return AM.Telemetry.time('GIS radius query', () => AM.DB.sellers().map((s) => {
        const inv = AM.DB.inventoryOf(s.entity_id);
        const hv = AM.DB.harvestsOf(s.entity_id);
        return { s, inv, hv, d: this.haversine(center, s) };
      }).filter((x) => x.d <= km && (!product || product === 'All Products' || x.inv.some((i) => matchProduct(i.commodity, product)) || x.hv.some((h) => matchProduct(h.product, product))))
        .sort((a, b) => a.d - b.d));
    },
    /* Community / commodity mapping: production clusters per municipality */
    commodityClusters() {
      const out = {};
      AM.DB.visibleInventory().forEach((i) => {
        const s = AM.DB.get(i.entity_id);
        const k = s.municipality;
        out[k] = out[k] || { kg: 0, byCrop: {} };
        const kg = AM.DB.availKg(i);
        out[k].kg += kg;
        out[k].byCrop[i.commodity] = (out[k].byCrop[i.commodity] || 0) + kg;
      });
      return out;
    },
    /* Optional live road routing via public OSRM; falls back to estimate */
    async route(a, b) {
      const est = { km: this.roadKm(a, b), source: 'estimate', coords: [[a.lat, a.lng], [b.lat, b.lng]] };
      try {
        const ctl = new AbortController();
        const t = setTimeout(() => ctl.abort(), 4500);
        const url = `https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`;
        const r = await fetch(url, { signal: ctl.signal });
        clearTimeout(t);
        const j = await r.json();
        if (j.routes && j.routes[0]) {
          return { km: j.routes[0].distance / 1000, minutes: j.routes[0].duration / 60, source: 'OSRM road network', coords: j.routes[0].geometry.coordinates.map((c) => [c[1], c[0]]) };
        }
      } catch (e) { /* offline → estimate */ }
      return est;
    },
  };
  function matchProduct(commodity, product) {
    if (!product || product === 'All Products') return true;
    const p = product.toLowerCase();
    const c = commodity.toLowerCase();
    if (c.includes(p)) return true;
    const cat = (AM.COMMODITIES[commodity] || {}).cat;
    return cat && cat.toLowerCase() === p;
  }
  GIS.matchProduct = matchProduct;

  /* ----------------------- 2. PREDICTIVE ENGINE ----------------------- */
  const Predictive = {
    productionStatus() {
      const out = {};
      AM.DB.data.harvests.forEach((h) => {
        if (!AM.DB.isVisible(AM.DB.get(h.entity_id))) return;
        out[h.status] = (out[h.status] || 0) + 1;
      });
      return out;
    },
    harvestWindow(days, commodity) {
      const t = AM.today(), end = AM.addDays(t, days);
      return AM.DB.data.harvests.filter((h) => h.expected_date >= t && h.expected_date <= end && (!commodity || h.product === commodity) && AM.DB.isVisible(AM.DB.get(h.entity_id)));
    },
    /* Demand estimation: open requests + 30-day order velocity */
    demandEstimate(commodity, days = 30) {
      const t = AM.today(), end = AM.addDays(t, days);
      const open = AM.DB.data.requests.filter((r) => r.status === 'Open' && r.commodity === commodity && r.delivery_date <= end).reduce((a, r) => a + r.qty_kg, 0);
      const past = AM.DB.data.orders.filter((o) => o.commodity === commodity && o.created >= AM.addDays(t, -30)).reduce((a, o) => a + o.qty_kg, 0);
      return { open, velocity: past, projected: Math.round(open + past * (days / 30) * 0.5) };
    },
    supplyDemandForecast(days) {
      return Object.keys(AM.COMMODITIES).filter((c) => c !== 'Fertilizer').map((c) => {
        const harvest = this.harvestWindow(days, c).reduce((a, h) => a + h.expected_kg, 0);
        const stock = AM.DB.visibleInventory().filter((i) => i.commodity === c).reduce((a, i) => a + AM.DB.availKg(i), 0);
        const dem = this.demandEstimate(c, days);
        const supply = harvest + stock;
        const ratio = dem.projected ? supply / dem.projected : Infinity;
        return {
          commodity: c, harvest, stock, supply, demand: dem.projected, open: dem.open, velocity: dem.velocity, ratio,
          signal: ratio === Infinity ? 'No demand signal' : ratio < 0.9 ? 'Shortage risk' : ratio > 3 ? 'Surplus risk' : 'Balanced',
          why: `Supply = ${fmt(stock)} kg standing stock + ${fmt(harvest)} kg harvest due in ${days} d; Demand = ${fmt(dem.open)} kg open buyer requests + 50% of ${fmt(dem.velocity)} kg 30-day order velocity scaled to ${days} d.`,
        };
      });
    },
    priceTrend(commodity) {
      const s = AM.DB.data.prices[commodity] || [];
      if (s.length < 2) return { dir: 'Stable', pct: 0, last: s[0] ? s[0].price : 0 };
      const first = s[0].price, last = s[s.length - 1].price;
      const pct = ((last - first) / first) * 100;
      return { dir: pct > 3 ? 'Rising' : pct < -3 ? 'Declining' : 'Stable', pct, last };
    },
  };
  function fmt(n) { return Math.round(n).toLocaleString('en-PH'); }

  /* ---------------------- 3. OPTIMIZATION ENGINE ---------------------- */
  const W = { availability: 0.30, volume: 0.20, proximity: 0.25, price: 0.15, readiness: 0.10 };
  const Optimization = {
    weights: W,
    provincialAvg(commodity) {
      const l = AM.DB.visibleInventory().filter((i) => i.commodity === commodity);
      return l.length ? l.reduce((a, i) => a + AM.DB.ppk(i), 0) / l.length : (AM.COMMODITIES[commodity] || {}).price || 0;
    },
    /* MatchScore = w1·Availability + w2·Volume + w3·Proximity + w4·Price + w5·Readiness */
    recommendSuppliers({ commodity, category, qtyKg = 500, buyer, maxPrice, grade, limit = 10, maxKm = 150 }) {
      return AM.Telemetry.time('Supplier recommendation', () => {
        const res = [];
        AM.DB.sellers().forEach((s) => {
          if (buyer && s.entity_id === buyer.entity_id) return;
          const inv = AM.DB.inventoryOf(s.entity_id);
          const hv = AM.DB.harvestsOf(s.entity_id).filter((h) => h.expected_date >= AM.today() && AM.daysBetween(AM.today(), h.expected_date) <= 30);
          let best = null, availability = 0, kg = 0, ppk = null, lot = null, harvestLot = null;
          const cands = inv.filter((i) => (!commodity || i.commodity === commodity) && (!category || i.category === category) && AM.DB.availKg(i) > 0 && (!grade || grade === 'Any' || i.grade === grade));
          if (cands.length) {
            best = cands.sort((a, b) => AM.DB.availKg(b) - AM.DB.availKg(a))[0];
            availability = 1; kg = AM.DB.availKg(best); ppk = AM.DB.ppk(best); lot = best;
          } else if (commodity) {
            const sameCat = inv.filter((i) => i.category === AM.COMMODITIES[commodity].cat && AM.DB.availKg(i) > 0);
            const h = hv.find((x) => x.product === commodity);
            if (h) { availability = 0.7; kg = h.expected_kg; ppk = h.target_price; harvestLot = h; }
            else if (sameCat.length) { availability = 0.35; lot = sameCat[0]; kg = AM.DB.availKg(lot); ppk = AM.DB.ppk(lot); }
          }
          if (!availability) return;
          const d = buyer ? GIS.haversine(buyer, s) : 0;
          if (d > maxKm) return;
          const avg = this.provincialAvg((lot && lot.commodity) || commodity);
          const volume = Math.min(1, kg / Math.max(1, qtyKg));
          const proximity = Math.max(0, 1 - d / 100);
          const ref = maxPrice || avg;
          const price = ppk ? Math.max(0, Math.min(1, 0.5 + (ref - ppk) / ref)) : 0.5;
          const st = AM.DB.storageOf(s.entity_id);
          const readiness = (s.delivery_available ? 0.6 : 0.1) + (st ? 0.4 * (1 - Math.min(st.cold_used_pct, st.dry_used_pct) / 100) + 0.1 : 0);
          const parts = { availability, volume, proximity, price, readiness: Math.min(1, readiness) };
          const score = Object.keys(W).reduce((a, k) => a + W[k] * parts[k], 0) * 100;
          res.push({
            s, d, kg, ppk, lot, harvestLot, parts, score: Math.round(score * 10) / 10,
            why: [
              availability === 1 ? `Has ${fmt(kg)} kg of ${lot.commodity} (${lot.grade}) in stock` : availability === 0.7 ? `Harvest of ${fmt(kg)} kg ${commodity} due ${harvestLot.expected_date}` : `Offers related ${lot.category}: ${lot.commodity}`,
              `${d.toFixed(1)} km from buyer (proximity ${(proximity * 100).toFixed(0)}%)`,
              ppk ? `₱${ppk.toFixed(2)}/kg vs ${maxPrice ? 'target' : 'provincial avg'} ₱${ref.toFixed(2)}/kg` : 'Price not listed',
              `Volume covers ${(volume * 100).toFixed(0)}% of ${fmt(qtyKg)} kg request`,
              s.delivery_available ? 'Delivery available' : 'Pick-up only',
            ],
          });
        });
        return res.sort((a, b) => b.score - a.score).slice(0, limit);
      });
    },
    /* Delivery scheduling: next feasible operating-day window */
    scheduleDelivery(seller, dest, preferred) {
      const km = GIS.roadKm(seller, dest);
      const up = GIS.zoneOf(seller) === 'upland' || GIS.zoneOf(dest) === 'upland';
      const speed = up ? 25 : 40;
      const hours = km / speed + 0.5;
      let d = new Date(preferred && preferred >= AM.today() ? preferred : AM.addDays(AM.today(), 1));
      const sundayClosed = /Saturday/.test(seller.operating_hours || '') && !/Sunday/.test(seller.operating_hours || '');
      if (sundayClosed && d.getDay() === 0) d.setDate(d.getDate() + 1);
      const departH = 8;
      const arriveH = departH + hours;
      const vehicle = km < 15 ? 'Jeepney cargo / Elf truck (≤2 t)' : km < 60 ? 'Elf / 6-wheeler truck' : '6-wheeler or 10-wheeler truck';
      return {
        km, hours, date: d.toISOString().slice(0, 10), window: `${String(departH).padStart(2, '0')}:00 – ${hh(arriveH)}`,
        vehicle, corridor: corridorOf(seller, dest), upland: up,
      };
    },
    /* Agricultural resource allocation: storage assignment for a lot */
    allocateStorage(origin, kg, perishable) {
      const mt = kg / 1000;
      return AM.DB.data.storage.map((st) => {
        const s = AM.DB.get(st.entity_id);
        if (!AM.DB.isVisible(s)) return null;
        const cap = perishable ? st.cold_cap_mt : st.dry_cap_mt;
        const used = perishable ? st.cold_used_pct : st.dry_used_pct;
        const spare = cap * (1 - used / 100);
        return { s, st, spare, cap, used, d: GIS.haversine(origin, s), fits: spare >= mt };
      }).filter((x) => x && x.spare > 0).sort((a, b) => (b.fits - a.fits) || a.d - b.d).slice(0, 8);
    },
  };
  function hh(h) { const H = Math.floor(h), M = Math.round((h - H) * 60); return `${String(H + (M === 60 ? 1 : 0)).padStart(2, '0')}:${String(M === 60 ? 0 : M).padStart(2, '0')}`; }
  function corridorOf(a, b) {
    const za = GIS.nearestMuni(a), zb = GIS.nearestMuni(b);
    const names = [za.name, zb.name];
    if (names.some((n) => ['Kayapa', 'Ambaguio'].includes(n))) return 'Kayapa–Bambang / Ambaguio municipal roads → Maharlika Highway';
    if (names.includes('Santa Fe')) return 'Dalton Pass (Maharlika Highway, Santa Fe–Aritao)';
    if (names.some((n) => ['Kasibu', 'Quezon', 'Alfonso Castañeda'].includes(n))) return 'Provincial road (Kasibu/Quezon) → Solano–Bayombong junction';
    return 'Cagayan Valley Road (Maharlika Highway) corridor';
  }

  AM.Engines = { GIS, Predictive, Optimization };
  AM.fmt = fmt;
})();
