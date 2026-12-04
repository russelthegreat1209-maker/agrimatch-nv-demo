'use strict';
/* =====================================================================
 * LAYER C — MULTI-AGENT ARTIFICIAL INTELLIGENCE (MAAI) FRAMEWORK
 * Agent Communication & Knowledge Sharing bus (Information Exchange Protocol)
 * Farmer · Buyer · Market · Supplier · Admin  (+ Logistics · Transaction · Climate · Forecasting)
 * Human-in-the-loop: agents compute & recommend; humans approve transactions.
 * ===================================================================== */
(function () {
  const AM = window.AM;
  const { GIS, Predictive, Optimization } = AM.Engines;
  const fmt = AM.fmt;

  const Bus = {
    log: [], listeners: [], agents: {}, counts: {},
    register(name, agent) { this.agents[name] = agent; agent.name = name; },
    on(fn) { this.listeners.push(fn); return () => (this.listeners = this.listeners.filter((f) => f !== fn)); },
    emit(m) {
      this.log.unshift(m);
      if (this.log.length > 300) this.log.length = 300;
      this.counts[m.from] = (this.counts[m.from] || 0) + 1;
      this.listeners.forEach((f) => { try { f(m); } catch (e) { console.error(e); } });
    },
    /* Information Exchange Protocol: {id, ts, from, to, intent, summary, kind} */
    request(from, to, intent, payload = {}, summary) {
      const id = Math.random().toString(36).slice(2, 9);
      this.emit({ id, ts: Date.now(), from, to, intent, kind: 'request', summary: summary || intent });
      const agent = this.agents[to];
      if (!agent) throw new Error('Unknown agent ' + to);
      const res = agent.handle(intent, payload, from);
      if (to !== 'Admin Agent' && /create|log|post|advance|update|verify|mode|stock/.test(intent)) {
        AM.DB.audit((AM.Auth.user() || {}).entity_id || from, `${to}:${intent}`, summary || intent);
      }
      this.emit({ id, ts: Date.now(), from: to, to: from, intent: intent + '.result', kind: 'response', summary: res && res.summary ? res.summary : 'ok' });
      return res;
    },
    notify(from, to, intent, summary) {
      this.emit({ id: Math.random().toString(36).slice(2, 9), ts: Date.now(), from, to, intent, kind: 'broadcast', summary });
    },
  };

  /* ---------------- Farmer Agent ---------------- */
  Bus.register('Farmer Agent', {
    handle(intent, p) {
      if (intent === 'harvest.log') {
        const err = AM.Validate.harvest(p);
        if (err.length) return { ok: false, errors: err, summary: 'Validation failed' };
        const h = Object.assign({ harvest_id: AM.DB.nextId('harvest', 'HRV') }, p);
        AM.DB.data.harvests.push(h);
        const s = AM.DB.get(p.entity_id);
        Bus.notify('Farmer Agent', 'Supplier Agent', 'harvest.broadcast', `${s.organization_name}: ${fmt(h.expected_kg)} kg ${h.product} on ${h.expected_date}`);
        Bus.notify('Farmer Agent', 'Market Agent', 'supply.update', `Upcoming supply +${fmt(h.expected_kg)} kg ${h.product}`);
        Bus.request('Farmer Agent', 'Forecasting Agent', 'forecast.refresh', { commodity: h.product }, 'Refresh forecast for ' + h.product);
        if (s.coop_id) {
          AM.DB.alert(s.coop_id, 'harvest', 'Member harvest logged', `${s.full_name} (${s.organization_name}) expects ${fmt(h.expected_kg)} kg ${h.product} on ${h.expected_date}.`, 'Farmer Agent');
          Bus.notify('Farmer Agent', 'Supplier Agent', 'coop.harvest.sync', `Synced to cooperative ${AM.DB.get(s.coop_id).organization_name}`);
        }
        const matches = AM.DB.data.requests.filter((r) => r.status === 'Open' && r.commodity === h.product);
        matches.slice(0, 5).forEach((r) => AM.DB.alert(r.buyer_id, 'match', 'Pre-harvest match found', `${s.organization_name} (${s.municipality}) will harvest ${fmt(h.expected_kg)} kg ${h.product} on ${h.expected_date} – matches your request ${r.request_id}.`, 'Buyer Agent'));
        if (matches.length) Bus.notify('Farmer Agent', 'Buyer Agent', 'preharvest.match', `${matches.length} open buyer request(s) match this harvest`);
        if (AM.COMMODITIES[h.product].perish) {
          const st = Optimization.allocateStorage(s, h.expected_kg, true)[0];
          if (st) Bus.notify('Optimization Engine', 'Farmer Agent', 'storage.suggest', `Perishable lot → nearest cold storage: ${st.s.organization_name} (${st.spare.toFixed(1)} t spare, ${st.d.toFixed(1)} km)`);
        }
        AM.DB.save();
        return { ok: true, harvest: h, matches: matches.length, summary: `Harvest ${h.harvest_id} broadcast; ${matches.length} buyer match(es)` };
      }
      if (intent === 'stock.update') {
        const err = AM.Validate.inventory(p);
        if (err.length) return { ok: false, errors: err, summary: 'Validation failed' };
        let inv = p.inventory_id && AM.DB.data.inventory.find((i) => i.inventory_id === p.inventory_id);
        if (!inv) {
          inv = AM.DB.data.inventory.find((i) => i.entity_id === p.entity_id && i.commodity === p.commodity && i.grade === p.grade && i.unit === (p.unit || 'kg'));
        }
        if (inv) Object.assign(inv, { unit_price: +p.unit_price, qty_units: +p.qty_units, grade: p.grade || inv.grade, last_updated: AM.today() });
        else {
          const c = AM.COMMODITIES[p.commodity];
          inv = { inventory_id: AM.DB.nextId('inv', 'INV'), entity_id: p.entity_id, commodity: p.commodity, category: c.cat, grade: p.grade || 'Standard', unit: p.unit || 'kg', kg_per_unit: p.kg_per_unit || 1, unit_price: +p.unit_price, qty_units: +p.qty_units, last_updated: AM.today() };
          AM.DB.data.inventory.push(inv);
        }
        Bus.notify('Farmer Agent', 'Market Agent', 'listing.update', `${inv.commodity}: ${fmt(AM.DB.availKg(inv))} kg @ ₱${AM.DB.ppk(inv).toFixed(2)}/kg`);
        AM.DB.save();
        return { ok: true, inv, summary: `Inventory ${inv.inventory_id} updated` };
      }
      if (intent === 'advisories') {
        const s = AM.DB.get(p.entity_id);
        const crops = new Set([...(s.primary_crops || []), ...AM.DB.inventoryOf(s.entity_id).map((i) => i.commodity)]);
        const out = [];
        crops.forEach((c) => {
          const near = AM.DB.data.requests.filter((r) => r.status === 'Open' && r.commodity === c).map((r) => ({ r, b: AM.DB.get(r.buyer_id) })).filter((x) => x.b && GIS.haversine(s, x.b) <= 25);
          if (near.length) {
            const prices = near.map((x) => x.r.target_price);
            out.push({ crop: c, text: `${near.length} buyer(s) within 25 km are requesting ${c} at ₱${Math.min(...prices)}–₱${Math.max(...prices)}/kg (total ${fmt(near.reduce((a, x) => a + x.r.qty_kg, 0))} kg).`, near });
          }
          const tr = Predictive.priceTrend(c);
          out.push({ crop: c, text: `NVAT reference for ${c}: ₱${tr.last.toFixed(2)}/kg – 30-day trend ${tr.dir} (${tr.pct >= 0 ? '+' : ''}${tr.pct.toFixed(1)}%).`, near: [] });
        });
        return { ok: true, list: out, summary: `${out.length} advisories` };
      }
      return { ok: false, summary: 'unknown intent' };
    },
  });

  /* ---------------- Buyer Agent ---------------- */
  Bus.register('Buyer Agent', {
    handle(intent, p) {
      if (intent === 'request.post') {
        const e = [];
        if (!AM.COMMODITIES[p.commodity]) e.push('Choose a commodity.');
        if (!AM.Validate.positive(p.qty_kg)) e.push('Quantity must be positive.');
        if (!AM.Validate.date(p.delivery_date)) e.push('Delivery date required.');
        if (e.length) return { ok: false, errors: e, summary: 'Validation failed' };
        const r = Object.assign({ request_id: AM.DB.nextId('req', 'REQ', 4), status: 'Open', created: AM.today() }, p);
        AM.DB.data.requests.unshift(r);
        const buyer = AM.DB.get(p.buyer_id);
        const ranked = Bus.request('Buyer Agent', 'Supplier Agent', 'rank', { commodity: p.commodity, qtyKg: +p.qty_kg, buyer, maxPrice: +p.target_price || undefined, grade: p.grade, limit: 5 }, `Rank suppliers for ${p.commodity}`).list;
        ranked.forEach((x) => AM.DB.alert(x.s.entity_id, 'match', 'New buyer demand matches your supply', `${buyer.organization_name} (${buyer.municipality}) needs ${fmt(p.qty_kg)} kg ${p.commodity} by ${p.delivery_date}${p.target_price ? ' at ~₱' + p.target_price + '/kg' : ''}.`, 'Buyer Agent'));
        Bus.notify('Buyer Agent', 'Farmer Agent', 'demand.alert', `Alerted ${ranked.length} matching farmers/cooperatives`);
        Bus.notify('Buyer Agent', 'Market Agent', 'demand.update', `Demand +${fmt(p.qty_kg)} kg ${p.commodity}`);
        AM.DB.save();
        return { ok: true, request: r, ranked, summary: `Request ${r.request_id} posted; ${ranked.length} suppliers alerted` };
      }
      return { ok: false };
    },
  });

  /* ---------------- Supplier Agent ---------------- */
  Bus.register('Supplier Agent', {
    handle(intent, p) {
      if (intent === 'rank') {
        const list = Optimization.recommendSuppliers(p);
        return { ok: true, list, summary: `${list.length} suppliers ranked by MatchScore` };
      }
      return { ok: false };
    },
  });

  /* ---------------- Market Agent ---------------- */
  Bus.register('Market Agent', {
    handle(intent, p) {
      if (intent === 'price.board') {
        const rows = Object.keys(AM.COMMODITIES).map((c) => {
          const inv = AM.DB.visibleInventory().filter((i) => i.commodity === c && (!p.muni || AM.DB.get(i.entity_id).municipality === p.muni) && (!p.grade || p.grade === 'All' || i.grade === p.grade));
          const ppks = inv.map((i) => AM.DB.ppk(i));
          const tr = Predictive.priceTrend(c);
          const avg = ppks.length ? ppks.reduce((a, b) => a + b, 0) / ppks.length : null;
          return { commodity: c, nvat: tr.last, avg, min: ppks.length ? Math.min(...ppks) : null, max: ppks.length ? Math.max(...ppks) : null, listings: inv.length, trend: tr };
        });
        return { ok: true, rows, summary: `Price board: ${rows.length} commodities` };
      }
      if (intent === 'price.update') {
        const s = AM.DB.data.prices[p.commodity];
        const last = s[s.length - 1];
        if (last.date === AM.today()) last.price = +p.price; else s.push({ date: AM.today(), price: +p.price });
        if (s.length > 60) s.shift();
        AM.DB.alert('all', 'price', `NVAT price update: ${p.commodity}`, `NVAT Bambang reference price for ${p.commodity} is now ₱${(+p.price).toFixed(2)}/kg.`, 'Market Agent');
        AM.DB.save();
        return { ok: true, summary: `NVAT ${p.commodity} = ₱${p.price}` };
      }
      return { ok: false };
    },
  });

  /* ---------------- Logistics Agent ---------------- */
  Bus.register('Logistics Agent', {
    handle(intent, p) {
      if (intent === 'schedule') {
        const r = Optimization.scheduleDelivery(p.seller, p.dest, p.date);
        return Object.assign({ ok: true, summary: `${r.km.toFixed(1)} km, ~${r.hours.toFixed(1)} h via ${r.corridor}` }, r);
      }
      if (intent === 'storage.allocate') {
        const list = Optimization.allocateStorage(p.origin, p.kg, p.perishable);
        return { ok: true, list, summary: `${list.length} storage options` };
      }
      return { ok: false };
    },
  });

  /* ---------------- Transaction Agent ---------------- */
  Bus.register('Transaction Agent', {
    handle(intent, p) {
      if (intent === 'order.create') {
        const seller = AM.DB.get(p.seller_id), buyer = AM.DB.get(p.buyer_id);
        const inv = AM.DB.data.inventory.find((i) => i.inventory_id === p.inventory_id);
        const checks = [];
        // (1) quantity vs stock / scheduled harvest
        const avail = inv ? AM.DB.availKg(inv) : 0;
        const harvestKg = AM.DB.harvestsOf(seller.entity_id).filter((h) => inv && h.product === inv.commodity && h.expected_date >= AM.today()).reduce((a, h) => a + h.expected_kg, 0);
        const qOk = +p.qty_kg > 0 && +p.qty_kg <= avail + harvestKg;
        checks.push({ name: 'Quantity ≤ available stock + scheduled harvest', ok: qOk, detail: `${fmt(p.qty_kg)} kg requested; ${fmt(avail)} kg in stock + ${fmt(harvestKg)} kg upcoming` });
        // (2) logistics schedule
        const dest = AM.muni(p.delivery_muni);
        const sch = Bus.request('Transaction Agent', 'Logistics Agent', 'schedule', { seller, dest, date: p.delivery_date }, `Schedule ${seller.organization_name} → ${p.delivery_muni}`);
        checks.push({ name: 'Feasible delivery schedule', ok: true, detail: `${sch.date} ${sch.window} · ${sch.km.toFixed(1)} km · ${sch.vehicle}${seller.delivery_available ? '' : ' (buyer pick-up – supplier has no delivery)'}` });
        // (3) price lock
        const ppk = inv ? AM.DB.ppk(inv) : 0;
        const total = Math.round(ppk * p.qty_kg);
        checks.push({ name: 'Unit price locked & total computed', ok: ppk > 0, detail: `₱${ppk.toFixed(2)}/kg × ${fmt(p.qty_kg)} kg = ₱${fmt(total)}` });
        if (!checks.every((c) => c.ok)) return { ok: false, checks, summary: 'Order validation failed' };
        // (4) generate order record
        const o = {
          order_id: AM.DB.nextOrderId(seller), buyer_id: buyer.entity_id, seller_id: seller.entity_id, inventory_id: inv.inventory_id, commodity: inv.commodity,
          qty_kg: +p.qty_kg, unit_price_kg: +ppk.toFixed(2), total, delivery_muni: p.delivery_muni, delivery_date: sch.date, schedule: sch,
          status: 'Requested', history: [{ status: 'Requested', at: AM.nowISO(), by: 'Buyer' }], created: AM.today(), notes: p.notes || '', reserved: false, kind: p.kind || 'Product Request',
        };
        AM.DB.data.orders.unshift(o);
        checks.push({ name: 'Order record generated', ok: true, detail: `Order #${o.order_id} – Status: Requested` });
        AM.DB.alert(seller.entity_id, 'order', `New ${o.kind}: #${o.order_id}`, `${buyer.organization_name} requests ${fmt(o.qty_kg)} kg ${o.commodity} for ${o.delivery_muni} on ${o.delivery_date}. Total ₱${fmt(total)}.`, 'Transaction Agent');
        AM.DB.data.sms.unshift({ ts: AM.nowISO(), dir: 'out', to: seller.phone, entity_id: seller.entity_id, body: `AgriMatch NV: New request #${o.order_id} – ${fmt(o.qty_kg)}kg ${o.commodity} from ${buyer.organization_name}. Reply via web or call ${buyer.phone}.` });
        Bus.notify('Transaction Agent', 'Supplier Agent', 'order.new', `#${o.order_id} awaiting seller confirmation (human-in-the-loop)`);
        AM.DB.save();
        return { ok: true, order: o, checks, summary: `Order #${o.order_id} created` };
      }
      if (intent === 'order.advance') {
        const o = AM.DB.order(p.order_id);
        if (!o) return { ok: false, summary: 'not found' };
        const inv = AM.DB.data.inventory.find((i) => i.inventory_id === o.inventory_id);
        if (p.status === 'Cancelled') {
          if (o.reserved && inv) inv.qty_units += o.qty_kg / inv.kg_per_unit;
          o.reserved = false;
        } else if (p.status === 'Processing / Confirmed' && !o.reserved) {
          if (inv) {
            const units = o.qty_kg / inv.kg_per_unit;
            if (units > inv.qty_units + 1e-9) return { ok: false, summary: `Insufficient stock: only ${fmt(AM.DB.availKg(inv))} kg available – wait for harvest or reduce quantity.` };
            inv.qty_units = +(inv.qty_units - units).toFixed(3);
            inv.last_updated = AM.today();
          }
          o.reserved = true;
          Bus.notify('Transaction Agent', 'Market Agent', 'stock.reserved', `${fmt(o.qty_kg)} kg ${o.commodity} deducted from public inventory`);
        }
        o.status = p.status;
        o.history.push({ status: p.status, at: AM.nowISO(), by: p.by || 'User' });
        AM.DB.alert(p.notify || o.buyer_id, 'order', `Order #${o.order_id}: ${p.status}`, `${o.commodity} ${fmt(o.qty_kg)} kg → ${o.delivery_muni}.`, 'Transaction Agent');
        if (p.status === 'Delivered & Completed') {
          const r = AM.DB.data.requests.find((x) => x.buyer_id === o.buyer_id && x.commodity === o.commodity && x.status === 'Open');
          if (r) r.status = 'Fulfilled';
        }
        AM.DB.save();
        return { ok: true, order: o, summary: `#${o.order_id} → ${p.status}` };
      }
      return { ok: false };
    },
  });

  /* ---------------- Forecasting Agent ---------------- */
  Bus.register('Forecasting Agent', {
    handle(intent, p) {
      if (intent === 'forecast.refresh' || intent === 'forecast') {
        const rows = Predictive.supplyDemandForecast(p.days || 30);
        const row = p.commodity ? rows.find((r) => r.commodity === p.commodity) : null;
        return { ok: true, rows, summary: row ? `${row.commodity}: ${row.signal}` : `${rows.length} commodity forecasts` };
      }
      return { ok: false };
    },
  });

  /* ---------------- Climate Agent ---------------- */
  Bus.register('Climate Agent', {
    handle(intent, p) {
      if (intent === 'assess') {
        const { rainMm, windKph, label } = p;
        const sev = windKph >= 62 || rainMm >= 100 ? 'severe' : rainMm >= 40 || windKph >= 39 ? 'high' : rainMm >= 15 ? 'moderate' : 'low';
        const out = [];
        const valley = ['Bambang', 'Bayombong', 'Solano', 'Bagabag', 'Villaverde', 'Diadi'];
        const upland = ['Kayapa', 'Ambaguio', 'Kasibu', 'Santa Fe', 'Alfonso Castañeda'];
        if (sev !== 'low') {
          const due = AM.DB.data.harvests.filter((h) => { const d = AM.daysBetween(AM.today(), h.expected_date); const s = AM.DB.get(h.entity_id); return d >= -2 && d <= 10 && s && valley.includes(s.municipality); });
          out.push({ type: 'Early Harvest Advisory', level: sev, munis: valley, text: `${due.length} harvest lot(s) maturing within 10 days in flood-prone valley municipalities. Consider early harvesting of mature crops and move lots to elevated storage.`, lots: due });
          out.push({ type: 'Route Disruption Warning', level: sev, munis: upland, text: `Possible landslides / slippery roads on upland corridors (Kayapa, Ambaguio, Kasibu, Santa Fe–Dalton Pass). Logistics Agent will add buffer time and suggest rescheduling deliveries.` });
          const perish = AM.DB.data.storage.filter((s) => s.cold_used_pct > 70).map((s) => AM.DB.get(s.entity_id)).filter(Boolean);
          out.push({ type: 'Pre-Storm Storage Consolidation', level: sev, munis: [...new Set(perish.map((s) => s.municipality))], text: `Secure vulnerable stocks; ${perish.length} facilities have >70% cold storage use – redirect perishable lots to facilities with spare capacity.` });
        } else {
          out.push({ type: 'Normal Operations', level: 'low', munis: [], text: 'No significant weather hazard detected. Proceed with regular harvest and delivery schedules.' });
        }
        if (p.broadcast && sev !== 'low') {
          out.forEach((a) => a.munis.forEach((m) => AM.DB.alert('muni:' + m, 'weather', `${a.type} (${label})`, a.text, 'Climate Agent')));
          Bus.notify('Climate Agent', 'Logistics Agent', 'route.risk', `Upland corridor risk: ${sev}`);
          Bus.notify('Climate Agent', 'Farmer Agent', 'early.harvest', `Advisories sent to ${out.reduce((a, x) => a + x.munis.length, 0)} municipality channels`);
          AM.DB.save();
        }
        return { ok: true, sev, list: out, summary: `Hazard level: ${sev}` };
      }
      return { ok: false };
    },
  });

  /* ---------------- Admin Agent ---------------- */
  Bus.register('Admin Agent', {
    handle(intent, p, from) {
      if (intent === 'verify') {
        const s = AM.DB.get(p.entity_id);
        if (p.action === 'approve') { s.record_status = 'Active'; s.data_source_type = 'Verified'; }
        if (p.action === 'reject') s.record_status = 'Inactive';
        if (p.action === 'badge') s.data_source_type = s.data_source_type === 'Verified' ? 'Mock_Test' : 'Verified';
        AM.DB._index();
        AM.DB.audit(p.by, 'verify:' + p.action, s.entity_id + ' ' + s.organization_name);
        AM.DB.save();
        return { ok: true, summary: `${s.entity_id} ${p.action}` };
      }
      if (intent === 'mode') {
        AM.DB.data.settings.mode = p.mode;
        AM.DB.audit(p.by, 'mode', p.mode === 'live' ? 'Live Verified Mode' : 'Sandbox Demonstration Mode');
        AM.DB.save();
        return { ok: true, summary: 'Mode = ' + p.mode };
      }
      if (intent === 'integrity') {
        const d = AM.DB.data, issues = [];
        d.stakeholders.forEach((s) => { if (!AM.Validate.coords(s.lat, s.lng)) issues.push(`${s.entity_id}: coordinates outside NV bounds`); });
        d.inventory.forEach((i) => { if (!AM.DB.get(i.entity_id)) issues.push(`${i.inventory_id}: orphan inventory`); if (i.qty_units < 0) issues.push(`${i.inventory_id}: negative stock`); });
        const emails = new Set();
        d.stakeholders.forEach((s) => { if (emails.has(s.email)) issues.push(`Duplicate email ${s.email}`); emails.add(s.email); });
        return { ok: true, issues, summary: `${issues.length} integrity issue(s)` };
      }
      return { ok: false };
    },
  });

  AM.Agents = Bus;
  AM.AGENT_META = {
    'Farmer Agent': { icon: '👨‍🌾', color: '#2e7d32' },
    'Buyer Agent': { icon: '🛒', color: '#1565c0' },
    'Market Agent': { icon: '📈', color: '#ef6c00' },
    'Supplier Agent': { icon: '🏪', color: '#6a1b9a' },
    'Admin Agent': { icon: '🛡️', color: '#455a64' },
    'Logistics Agent': { icon: '🚚', color: '#00838f' },
    'Transaction Agent': { icon: '🧾', color: '#ad1457' },
    'Climate Agent': { icon: '⛈️', color: '#283593' },
    'Forecasting Agent': { icon: '🔮', color: '#5d4037' },
    'Optimization Engine': { icon: '⚙️', color: '#616161' },
  };
})();
