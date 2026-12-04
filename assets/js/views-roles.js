'use strict';
/* Role workspaces: Farmer Agent, Cooperative/Seller Hub, Buyer Agent, Orders (Transaction Agent), Logistics, Messages */
(function () {
  const AM = window.AM, UI = AM.UI, esc = UI.esc;
  const { GIS, Optimization } = AM.Engines;
  const SELLERS = ['Farmer', 'Cooperative', 'Supplier', 'TradingCenter'];
  const ALL = ['Farmer', 'Buyer', 'Cooperative', 'Supplier', 'Logistics', 'TradingCenter', 'Admin'];

  function stockForm(u, inv) {
    return `<form id="stockForm" novalidate>
      <div class="grid2"><label>Commodity<select name="commodity">${UI.commodityOptions(inv ? inv.commodity : (u.primary_crops || [])[0])}</select></label>
      <label>Quality grade<select name="grade">${['Class A', 'Class B', 'Standard'].map((g) => `<option ${inv && inv.grade === g ? 'selected' : ''}>${g}</option>`).join('')}</select></label></div>
      <div class="grid3"><label>Unit<select name="unit"><option value="kg">kg</option><option value="50 kg sack" ${inv && inv.unit === '50 kg sack' ? 'selected' : ''}>50 kg sack</option><option value="bag" ${inv && inv.unit === 'bag' ? 'selected' : ''}>bag</option><option value="crate" ${inv && inv.unit === 'crate' ? 'selected' : ''}>crate (20 kg)</option></select></label>
      <label>Quantity (units)<input name="qty_units" type="number" min="0" value="${inv ? inv.qty_units : 100}"></label>
      <label>Price per unit (₱)<input name="unit_price" type="number" min="1" step="0.01" value="${inv ? inv.unit_price : ''}"></label></div>
      <input type="hidden" name="inventory_id" value="${inv ? inv.inventory_id : ''}"><div id="err"></div>
      <button class="btn block">Save to marketplace</button></form>`;
  }
  function bindStockForm(m, u, close) {
    const f = m.querySelector('#stockForm');
    f.onsubmit = (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f));
      d.kg_per_unit = { kg: 1, '50 kg sack': 50, bag: 50, crate: 20 }[d.unit];
      d.entity_id = u.entity_id;
      const r = AM.Agents.request('Farmer Agent', 'Farmer Agent', 'stock.update', d, `Stock update ${d.commodity}`);
      if (!r.ok) { m.querySelector('#err').innerHTML = UI.errors(r.errors); return; }
      close(); UI.toast('Inventory updated – visible on the marketplace'); AM.refresh();
    };
  }
  AM.editStock = (invId) => {
    const u = AM.Auth.user();
    const inv = invId && AM.DB.data.inventory.find((i) => i.inventory_id === invId);
    UI.modal(inv ? 'Update Available Stock' : 'Add Product / Stock', stockForm(u, inv), (m, close) => bindStockForm(m, u, close));
  };

  function ordersTable(list, u) {
    if (!list.length) return UI.empty('No orders yet.');
    return `<div class="order-cards">${list.map((o) => {
      const b = AM.DB.get(o.buyer_id), s = AM.DB.get(o.seller_id);
      return `<div class="order-card"><div class="row"><b>Order #${esc(o.order_id)}</b>${UI.statusPill(o.status)}</div>
        <div class="small">${u && u.entity_id === o.seller_id ? 'Buyer: ' + esc(b ? b.organization_name : o.buyer_id) : 'Seller: ' + esc(s ? s.organization_name : o.seller_id)}</div>
        <div class="small">Product: <b>${esc(o.commodity)}</b> · Quantity: <b>${UI.kg(o.qty_kg)}</b></div>
        <div class="small">Delivery Location: ${esc(o.delivery_muni)} · ${esc(o.delivery_date)} · ${UI.peso(o.total)}</div>
        <a class="btn sm" href="#/orders?id=${encodeURIComponent(o.order_id)}">View Order</a></div>`;
    }).join('')}</div>`;
  }

  /* ===================== Web View 7: Farmer Agent workspace ===================== */
  AM.view('/farmer', {
    title: 'Farmer Agent Portal', roles: ['Farmer', 'Admin'],
    render(el) {
      let u = AM.Auth.user();
      if (u.account_type === 'Admin') u = AM.DB.get('FRM-001-BAY');
      const inv = AM.DB.inventoryOf(u.entity_id), hv = AM.DB.harvestsOf(u.entity_id);
      const adv = AM.Agents.request('Farmer Agent', 'Farmer Agent', 'advisories', { entity_id: u.entity_id }, 'Compute farmer advisories').list;
      const coop = u.coop_id && AM.DB.get(u.coop_id);
      const near = AM.DB.stakeholders({ role: ['Cooperative', 'TradingCenter', 'Buyer'] }).map((s) => ({ s, d: GIS.haversine(u, s) })).sort((a, b) => a.d - b.d).slice(0, 6);
      el.innerHTML = `<section class="page">
        <div class="banner"><h1>Welcome, ${esc(u.full_name.split(' ')[0])}! 👨‍🌾</h1><p>Your Farmer Agent tracks your crops, harvests and matching buyers across Nueva Vizcaya.</p></div>
        <div class="grid-main">
          <div class="card"><h3>Farm Profile</h3><div class="info-grid">
            <div><span>Operator</span><b>${esc(u.full_name)}</b></div><div><span>Farm</span><b>${esc(u.organization_name)}</b></div>
            <div><span>Location</span><b>Brgy. ${esc(u.barangay)}, ${esc(u.municipality)}</b></div><div><span>GPS</span><b>${u.lat.toFixed(4)}° N, ${u.lng.toFixed(4)}° E</b></div>
            <div><span>Cultivated area</span><b>${u.farm_area_ha || '—'} ha</b></div><div><span>Primary crops</span><b>${esc((u.primary_crops || []).join(', ') || '—')}</b></div>
            <div><span>Cooperative</span><b>${coop ? esc(coop.organization_name) : 'Independent'}</b></div><div><span>Provenance</span><b>${UI.badge(u.data_source_type)}</b></div></div></div>
          <div class="card"><h3>🤖 Farmer Agent advisories</h3><ul class="alert-list">${adv.map((a) => `<li>${UI.icon(a.crop)} ${esc(a.text)}</li>`).join('') || '<li>No advisories yet – log your crops.</li>'}</ul></div>
        </div>
        <div class="grid3">
          <a class="card action" href="#/farmer-harvest"><div class="f-icon">🌱</div><h3>Log New Crop / Harvest Schedule</h3><p class="muted">Broadcast upcoming harvests to buyers & your cooperative</p></a>
          <button class="card action" id="upd"><div class="f-icon">📦</div><h3>Update Available Harvest Stock</h3><p class="muted">Set quantity & farm-gate price</p></button>
          <a class="card action" href="#/map?id=${encodeURIComponent(u.entity_id)}"><div class="f-icon">🗺️</div><h3>View Nearby Buyers & Cooperatives</h3><p class="muted">Open the GIS map around your farm</p></a>
        </div>
        <div class="grid2">
          <div class="card"><h3>📦 My marketplace stock</h3>${inv.length ? `<table><thead><tr><th>Commodity</th><th>Grade</th><th>Available</th><th>Price</th><th></th></tr></thead><tbody>${inv.map((i) => `<tr><td>${UI.icon(i.commodity)} ${esc(i.commodity)}</td><td>${esc(i.grade)}</td><td>${UI.kg(AM.DB.availKg(i))}</td><td>${UI.peso(AM.DB.ppk(i), 2)}/kg</td><td><button class="btn sm ghost" data-edit="${i.inventory_id}">Edit</button></td></tr>`).join('')}</tbody></table>` : UI.empty('No stock listed yet.')}</div>
          <div class="card"><h3>🌱 My harvest schedule</h3>${hv.length ? `<table><thead><tr><th>Crop</th><th>Status</th><th>Expected</th><th>Date</th></tr></thead><tbody>${hv.map((h) => `<tr><td>${UI.icon(h.product)} ${esc(h.product)}</td><td>${esc(h.status)}</td><td>${UI.kg(h.expected_kg)}</td><td>${esc(h.expected_date)}</td></tr>`).join('')}</tbody></table>` : UI.empty('No harvests logged.')}</div>
        </div>
        <div class="grid2">
          <div class="card"><h3>📍 Nearest buyers & hubs</h3><ul class="list">${near.map((x) => `<li><span>${UI.roleIcon(x.s.account_type)} <a href="#/supplier?id=${encodeURIComponent(x.s.entity_id)}">${esc(x.s.organization_name)}</a> <span class="muted small">${esc(x.s.buyer_type || AM.ROLE_LABEL[x.s.account_type])}</span></span><span class="pill gray">${x.d.toFixed(1)} km</span></li>`).join('')}</ul></div>
          <div class="card"><h3>🧾 My orders</h3>${ordersTable(AM.DB.ordersFor(u.entity_id).slice(0, 4), u)}</div>
        </div></section>`;
      UI.$('#upd').onclick = () => AM.editStock();
      UI.$$('[data-edit]', el).forEach((b) => (b.onclick = () => AM.editStock(b.dataset.edit)));
    },
  });

  /* ===================== Web View 8: Harvest scheduler ===================== */
  AM.view('/farmer-harvest', {
    title: 'Harvest Scheduler', roles: SELLERS,
    render(el) {
      const u = AM.Auth.user();
      el.innerHTML = `<section class="page narrow"><a class="back" href="${AM.Auth.home(u)}">← Dashboard</a><div class="card">
        <h2>🌱 Log Crop / Harvest Schedule</h2><p class="muted">Submitting triggers the Farmer Agent to broadcast the lot to the Supplier Agent, Market Agent${u.coop_id ? ' and your cooperative' : ''}.</p>
        <form id="hf" novalidate>
          <label>Crop Type<select name="product">${['Premium Rice', 'Yellow Corn', 'Fresh Tomato', 'Cabbage', 'Citrus (Ponkan)', 'Mango', 'Banana (Lakatan)', 'Arabica Coffee', 'Sweet Potato', 'Tilapia', 'Carrots', 'Bell Pepper', 'String Beans', 'Ginger'].map((c) => `<option>${c}</option>`).join('')}</select></label>
          <label>Production Status<select name="status"><option>Planted / Vegetative</option><option>Flowering / Maturing</option><option>Ready for Harvest</option><option>Harvested / In Storage</option></select></label>
          <label>Expected Harvest Date<input type="date" name="expected_date" value="${AM.addDays(AM.today(), 14)}"></label>
          <div class="grid2"><label>Estimated Quantity (kg)<input type="number" name="expected_kg" min="1" value="1000"></label><label>Target Farm-Gate Price (₱/kg)<input type="number" name="target_price" min="1" step="0.5"></label></div>
          <div id="err"></div><button class="btn block">Broadcast harvest</button>
        </form><div id="res"></div></div></section>`;
      const f = UI.$('#hf');
      const setPrice = () => { if (!f.target_price.value) f.target_price.placeholder = 'NVAT ref ₱' + AM.Engines.Predictive.priceTrend(f.product.value).last.toFixed(2); };
      f.product.onchange = setPrice; setPrice();
      f.onsubmit = (e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(f));
        d.expected_kg = +d.expected_kg; d.target_price = +d.target_price || Math.round(AM.Engines.Predictive.priceTrend(d.product).last);
        d.entity_id = u.entity_id; d.source = u.account_type === 'Cooperative' ? 'Member Farmers' : 'Own Farm';
        const r = AM.Agents.request('Farmer Agent', 'Farmer Agent', 'harvest.log', d, `Log harvest ${d.product} ${d.expected_kg} kg`);
        if (!r.ok) { UI.$('#err').innerHTML = UI.errors(r.errors); return; }
        UI.$('#err').innerHTML = '';
        const st = AM.COMMODITIES[d.product].perish ? Optimization.allocateStorage(u, d.expected_kg, true)[0] : null;
        UI.$('#res').innerHTML = `<div class="alert ok"><b>✅ ${esc(r.harvest.harvest_id)} broadcast.</b><br>${r.matches} open buyer request(s) match this crop and were alerted.${st ? `<br>❄️ Perishable lot: nearest cold storage with space is <b>${esc(st.s.organization_name)}</b> (${st.spare.toFixed(1)} t spare, ${st.d.toFixed(1)} km).` : ''}<br><a href="#/framework">See agent messages →</a></div>`;
        UI.toast('Harvest broadcast by Farmer Agent');
      };
    },
  });

  /* ===================== Web Views 9 & 10: Cooperative / Seller hub ===================== */
  AM.view('/cooperative', {
    title: 'Cooperative Hub', roles: ['Cooperative', 'Supplier', 'TradingCenter', 'Admin'],
    render(el, p) {
      let u = AM.Auth.user();
      if (u.account_type === 'Admin') u = AM.DB.get('SNC-004-COOP');
      const isCoop = u.account_type === 'Cooperative';
      const tab = p.tab || 'home';
      const tabs = [['home', '🏠 Overview'], ...(isCoop ? [['members', '👨‍🌾 Members']] : []), ['products', '🌽 Products'], ['inventory', '📦 Inventory & Storage'], ['demand', '📣 Buyer Demand']];
      const label = isCoop ? 'Cooperative' : AM.ROLE_LABEL[u.account_type];
      el.innerHTML = `<section class="page">
        <div class="banner"><h1>Welcome, ${esc(label)}! ${UI.roleIcon(u.account_type)}</h1><p>Manage your ${isCoop ? 'cooperative, member farmers, ' : ''}agricultural products, inventory, and orders.</p></div>
        <div class="tabs">${tabs.map(([k, l]) => `<a href="#/cooperative?tab=${k}" class="${tab === k ? 'active' : ''}">${l}</a>`).join('')}</div>
        <div id="tab"></div></section>`;
      const T = UI.$('#tab');
      const members = AM.DB.data.members.filter((m) => m.coop_id === u.entity_id);
      if (tab === 'home') {
        const memberIds = new Set(members.map((m) => m.farmer_id));
        const hv = AM.DB.data.harvests.filter((h) => (h.entity_id === u.entity_id || memberIds.has(h.entity_id)) && h.expected_date >= AM.addDays(AM.today(), -2)).sort((a, b) => a.expected_date.localeCompare(b.expected_date));
        T.innerHTML = `<div class="grid-main">
          <div class="card"><div class="row"><h3>${isCoop ? 'Cooperative' : label} Profile</h3><button class="btn sm ghost" id="editP">Edit Profile</button></div>
            <h2 class="org">${esc(u.organization_name)}</h2><div class="info-grid">
            <div><span>📍 Municipality</span><b>${esc(u.municipality)}, Nueva Vizcaya</b></div><div><span>📞 Contact</span><b>${esc(u.phone)}</b></div>
            ${isCoop ? `<div><span>👥 Membership</span><b>${u.member_count} Member Farmers</b></div>` : ''}<div><span>🕒 Schedule</span><b>${esc(u.operating_hours)}</b></div>
            <div><span>🚚 Delivery</span><b>${u.delivery_available ? 'Available' : 'Pick-up only'}</b></div><div><span>🆔 Entity</span><b>${esc(u.entity_id)}</b> ${UI.badge(u.data_source_type)}</div></div></div>
          <div class="card"><h3>${isCoop ? 'Cooperative' : ''} Management</h3><div class="mgmt">
            ${isCoop ? `<a class="mg" href="#/cooperative?tab=members"><span>👨‍🌾</span><b>Members</b><small>Manage cooperative member farmers</small><em class="btn sm">Manage Members</em></a>` : ''}
            <a class="mg" href="#/cooperative?tab=products"><span>🌽</span><b>Products</b><small>Manage products supplied${isCoop ? ' by cooperative members' : ''}</small><em class="btn sm">Manage Products</em></a>
            <a class="mg" href="#/cooperative?tab=inventory"><span>📦</span><b>Inventory</b><small>Monitor the combined inventory of products</small><em class="btn sm">Manage Inventory</em></a></div></div></div>
          <div class="grid2">
            <div class="card"><div class="row"><h3>🌱 Upcoming Harvest</h3><a class="btn sm ghost" href="#/farmer-harvest">+ Log harvest</a></div>${hv.length ? `<div class="table-wrap"><table><thead><tr><th>Product</th><th>Expected Quantity</th><th>Expected Date</th><th>Source</th></tr></thead><tbody>${hv.slice(0, 12).map((h) => `<tr><td>${UI.icon(h.product)} ${esc(h.product)}</td><td>${UI.kg(h.expected_kg)}</td><td>${UI.dateFmt(h.expected_date)}</td><td>${h.entity_id === u.entity_id ? esc(h.source) : 'Member: ' + esc(AM.DB.get(h.entity_id).full_name)}</td></tr>`).join('')}</tbody></table></div>` : UI.empty('No upcoming harvests.')}</div>
            <div class="card"><h3>📋 Recent Orders</h3>${ordersTable(AM.DB.ordersFor(u.entity_id).slice(0, 4), u)}<a href="#/orders" class="small">All orders →</a></div>
          </div>`;
        UI.$('#editP').onclick = () => UI.modal('Edit Profile', `<form id="pf">
          <label>Organization name<input name="organization_name" value="${esc(u.organization_name)}"></label>
          <label>Contact number<input name="phone" value="${esc(u.phone)}"></label>
          <label>Operating schedule<input name="operating_hours" value="${esc(u.operating_hours)}"></label>
          ${isCoop ? `<label>Member farmers<input name="member_count" type="number" min="1" value="${u.member_count}"></label>` : ''}
          <label class="check"><input type="checkbox" name="delivery_available" ${u.delivery_available ? 'checked' : ''}> Delivery available</label><div id="err"></div><button class="btn block">Save</button></form>`, (m, close) => {
          m.querySelector('#pf').onsubmit = (e) => {
            e.preventDefault();
            const d = Object.fromEntries(new FormData(e.target));
            if (!AM.Validate.phone(d.phone)) { m.querySelector('#err').innerHTML = UI.errors(['Invalid Philippine contact number.']); return; }
            Object.assign(u, { organization_name: d.organization_name, phone: d.phone, operating_hours: d.operating_hours, delivery_available: !!d.delivery_available });
            if (isCoop) u.member_count = +d.member_count;
            AM.DB.audit(u.entity_id, 'profile.update', u.organization_name); AM.DB.save(); close(); UI.toast('Profile updated'); AM.refresh();
          };
        });
      } else if (tab === 'members') {
        T.innerHTML = `<div class="card"><div class="row"><h3>Member Roster (${members.length})</h3><button class="btn sm" id="addM">+ Add member</button></div>
          <div class="table-wrap"><table><thead><tr><th>Member ID</th><th>Name</th><th>Barangay</th><th>Crops</th><th>Joined</th><th>Status</th><th></th></tr></thead><tbody>
          ${members.map((m) => `<tr><td><code>${esc(m.member_id)}</code></td><td>${esc(m.name)}</td><td>${esc(m.barangay)}</td><td>${esc((m.crops || []).join(', '))}</td><td>${esc(m.joined)}</td><td>${m.verified ? '<span class="pill green">Verified</span>' : '<span class="pill amber">Unverified</span>'}</td><td><button class="btn sm ghost" data-v="${m.member_id}">${m.verified ? 'Unverify' : 'Verify'}</button></td></tr>`).join('') || `<tr><td colspan="7">${UI.empty('No members yet')}</td></tr>`}
          </tbody></table></div></div>`;
        UI.$$('[data-v]', el).forEach((b) => (b.onclick = () => { const m = members.find((x) => x.member_id === b.dataset.v); m.verified = !m.verified; AM.DB.save(); AM.refresh(); }));
        UI.$('#addM').onclick = () => UI.modal('Add member farmer', `<form id="mf"><label>Full name<input name="name" required></label><label>Barangay<input name="barangay" required></label><label>Crops (comma separated)<input name="crops" placeholder="Premium Rice, Yellow Corn"></label><div id="err"></div><button class="btn block">Add</button></form>`, (m, close) => {
          m.querySelector('#mf').onsubmit = (e) => {
            e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
            if (d.name.trim().length < 3) { m.querySelector('#err').innerHTML = UI.errors(['Name required']); return; }
            AM.DB.data.members.push({ member_id: AM.DB.nextId('member', 'MEM'), coop_id: u.entity_id, farmer_id: null, name: d.name.trim(), barangay: d.barangay, crops: d.crops.split(',').map((x) => x.trim()).filter(Boolean), verified: false, joined: AM.today() });
            u.member_count = (u.member_count || 0) + 1; AM.DB.save(); close(); AM.refresh();
          };
        });
      } else if (tab === 'products') {
        const inv = AM.DB.inventoryOf(u.entity_id);
        T.innerHTML = `<div class="card"><div class="row"><h3>Product Catalog</h3><button class="btn sm" id="addP">+ Add product</button></div>
          <div class="table-wrap"><table><thead><tr><th>Commodity</th><th>Category</th><th>Grade</th><th>Packaging unit</th><th>Unit price</th><th>Per kg</th><th>NVAT ref</th><th></th></tr></thead><tbody>
          ${inv.map((i) => { const ref = AM.Engines.Predictive.priceTrend(i.commodity).last; const ppk = AM.DB.ppk(i); return `<tr><td>${UI.icon(i.commodity)} ${esc(i.commodity)}</td><td>${esc(i.category)}</td><td>${esc(i.grade)}</td><td>${esc(i.unit)}</td><td>${UI.peso(i.unit_price)}</td><td>${UI.peso(ppk, 2)}</td><td>${UI.peso(ref, 2)} <span class="small ${ppk > ref * 1.1 ? 'neg' : 'pos'}">${ppk > ref ? '+' : ''}${(((ppk - ref) / ref) * 100).toFixed(0)}%</span></td><td><button class="btn sm ghost" data-edit="${i.inventory_id}">Edit</button></td></tr>`; }).join('')}
          </tbody></table></div></div>`;
        UI.$('#addP').onclick = () => AM.editStock();
        UI.$$('[data-edit]', el).forEach((b) => (b.onclick = () => AM.editStock(b.dataset.edit)));
      } else if (tab === 'inventory') {
        const inv = AM.DB.inventoryOf(u.entity_id);
        let st = AM.DB.storageOf(u.entity_id);
        const total = inv.reduce((a, i) => a + AM.DB.availKg(i), 0);
        T.innerHTML = `<div class="grid-main">
          <div class="card"><h3>Combined Inventory (${UI.kg(total)})</h3><div class="table-wrap"><table><thead><tr><th>Commodity</th><th>Quantity</th><th>Grade</th><th>Updated</th></tr></thead><tbody>${inv.map((i) => `<tr><td>${UI.icon(i.commodity)} ${esc(i.commodity)}</td><td>${UI.kg(AM.DB.availKg(i))}</td><td>${esc(i.grade)}</td><td>${esc(i.last_updated)}</td></tr>`).join('')}</tbody></table></div></div>
          <div class="card"><h3>Storage ledger</h3>${st ? `<div class="meter"><span>Cold Storage</span>${UI.bar(st.cold_used_pct)}<small>${st.cold_used_pct.toFixed(0)}% of ${st.cold_cap_mt} t</small></div><div class="meter"><span>Dry Storage</span>${UI.bar(st.dry_used_pct)}<small>${st.dry_used_pct.toFixed(0)}% of ${st.dry_cap_mt} t</small></div>` : '<p class="muted">No storage facility registered.</p>'}
            <form id="lf" class="mt"><h4>Log incoming harvest</h4><label>Commodity<select name="commodity">${UI.commodityOptions('', '', true)}</select></label>
            <div class="grid2"><label>Quantity (kg)<input type="number" name="kg" min="1" value="500"></label><label>Store in<select name="where"><option value="auto">Auto (by perishability)</option><option value="cold">Cold storage</option><option value="dry">Dry storage</option><option value="none">No storage</option></select></label></div>
            <label>Grade<select name="grade"><option>Class A</option><option>Class B</option><option>Standard</option></select></label><div id="err"></div><button class="btn block">Log to inventory</button></form></div></div>`;
        UI.$('#lf').onsubmit = (e) => {
          e.preventDefault();
          const d = Object.fromEntries(new FormData(e.target));
          const kgv = +d.kg; if (!(kgv > 0)) return;
          let where = d.where === 'auto' ? (AM.COMMODITIES[d.commodity].perish ? 'cold' : 'dry') : d.where;
          if (where !== 'none') {
            if (!st) { st = { entity_id: u.entity_id, cold_cap_mt: 10, cold_used_pct: 0, dry_cap_mt: 20, dry_used_pct: 0 }; AM.DB.data.storage.push(st); }
            const cap = st[where + '_cap_mt'], used = st[where + '_used_pct'];
            const add = (kgv / 1000 / cap) * 100;
            if (used + add > 100) {
              const alt = Optimization.allocateStorage(u, kgv, where === 'cold').filter((x) => x.s.entity_id !== u.entity_id)[0];
              UI.$('#err').innerHTML = UI.errors([`Not enough ${where} storage (${(cap * (1 - used / 100)).toFixed(1)} t free).${alt ? ` Optimization Engine suggests ${alt.s.organization_name} (${alt.spare.toFixed(1)} t spare, ${alt.d.toFixed(1)} km).` : ''}`]);
              return;
            }
            st[where + '_used_pct'] = +(used + add).toFixed(1);
          }
          AM.Agents.request('Farmer Agent', 'Farmer Agent', 'stock.update', (() => {
            const ex = AM.DB.data.inventory.find((i) => i.entity_id === u.entity_id && i.commodity === d.commodity && i.grade === d.grade && i.unit === 'kg');
            return { entity_id: u.entity_id, commodity: d.commodity, grade: d.grade, unit: 'kg', kg_per_unit: 1, qty_units: (ex ? ex.qty_units : 0) + kgv, unit_price: ex ? ex.unit_price : Math.round(AM.Engines.Predictive.priceTrend(d.commodity).last), inventory_id: ex ? ex.inventory_id : '' };
          })(), `Log ${kgv} kg ${d.commodity} into ${where} storage`);
          UI.toast(`Logged ${kgv} kg ${d.commodity}${where !== 'none' ? ' into ' + where + ' storage' : ''}`);
          AM.refresh();
        };
      } else if (tab === 'demand') {
        const myC = new Set(AM.DB.inventoryOf(u.entity_id).map((i) => i.commodity));
        const reqs = AM.DB.data.requests.filter((r) => r.status === 'Open' && myC.has(r.commodity)).map((r) => ({ r, b: AM.DB.get(r.buyer_id) })).filter((x) => x.b).map((x) => ({ ...x, d: GIS.haversine(u, x.b) })).sort((a, b) => a.d - b.d);
        T.innerHTML = `<div class="card"><h3>📣 Open buyer demand matching your products (${reqs.length})</h3><div class="table-wrap"><table><thead><tr><th>Request</th><th>Buyer</th><th>Commodity</th><th>Qty</th><th>Grade</th><th>Target</th><th>Deliver by</th><th>Distance</th><th></th></tr></thead><tbody>
        ${reqs.map((x) => `<tr><td><code>${esc(x.r.request_id)}</code></td><td>${esc(x.b.organization_name)}<div class="muted small">${esc(x.b.municipality)}</div></td><td>${UI.icon(x.r.commodity)} ${esc(x.r.commodity)}</td><td>${UI.kg(x.r.qty_kg)}</td><td>${esc(x.r.grade)}</td><td>${UI.peso(x.r.target_price)}/kg</td><td>${esc(x.r.delivery_date)}</td><td>${x.d.toFixed(1)} km</td><td><a class="btn sm ghost" href="#/messages?with=${encodeURIComponent(x.b.entity_id)}">Offer</a></td></tr>`).join('') || `<tr><td colspan="9">${UI.empty('No matching requests right now.')}</td></tr>`}</tbody></table></div></div>`;
      }
    },
  });

  /* ===================== Web Views 11 & 12: Buyer workspace / Supplier discovery ===================== */
  AM.view('/buyer', {
    title: 'Buyer Workspace', roles: ALL,
    render(el, p) {
      const u = AM.Auth.user();
      const loc = AM.buyerLoc();
      const myReq = AM.DB.data.requests.filter((r) => r.buyer_id === u.entity_id);
      el.innerHTML = `<section class="page">
        <div class="banner blue"><h1>Welcome, ${u.account_type === 'Buyer' ? 'Buyer' : esc(AM.ROLE_LABEL[u.account_type])}! 🛒</h1><p>Find agricultural suppliers, products, and nearby markets across Nueva Vizcaya.</p></div>
        <form class="toolbar" id="bs"><input name="q" placeholder="Search products..."><select name="cat"><option value="">All Categories</option>${AM.CATEGORIES.map((c) => `<option>${c}</option>`).join('')}</select><button class="btn">Search</button></form>
        <h3>Available Products near you</h3><div class="grid3" id="prods"></div>
        <div class="grid-main mt">
          <div class="card"><h3>⭐ Recommended Suppliers <span class="muted small">· Buyer Agent ⇄ Supplier Agent</span></h3>
            <form id="rf" class="toolbar compact">
              <select name="commodity">${UI.commodityOptions(p.commodity || 'Fresh Tomato', 'Any commodity')}</select>
              <input name="qty" type="number" min="1" value="500" title="Quantity (kg)" aria-label="Quantity kg">
              <input name="max" type="number" min="0" placeholder="Max ₱/kg" aria-label="Max price per kg">
              <select name="grade"><option>Any</option><option>Class A</option><option>Class B</option><option>Standard</option></select>
              <select name="km"><option value="25">≤25 km</option><option value="50" selected>≤50 km</option><option value="150">Province</option></select>
              <button class="btn">Match</button></form>
            <p class="muted small">MatchScore = 0.30·Availability + 0.20·Volume + 0.25·Proximity + 0.15·Price + 0.10·Storage & Delivery Readiness</p>
            <div id="recs"></div></div>
          <div>
            <div class="card"><h3>📍 Find Suppliers Near You</h3><p class="muted">Open the GIS map centred on ${esc(loc.label || 'your location')}.</p><a class="btn" href="#/map">Open Map</a></div>
            <div class="card"><h3>📣 Buyer Demand Request</h3><p class="muted small">The Buyer Agent will proactively alert matching farmers & cooperatives.</p>
              <form id="dr" novalidate><label>Needed crop<select name="commodity">${UI.commodityOptions('Fresh Tomato', '', true)}</select></label>
              <div class="grid2"><label>Quantity (kg)<input name="qty_kg" type="number" min="1" value="1000"></label><label>Target ₱/kg<input name="target_price" type="number" min="0"></label></div>
              <div class="grid2"><label>Grade<select name="grade"><option>Any</option><option>Class A</option><option>Class B</option></select></label><label>Deliver by<input name="delivery_date" type="date" value="${AM.addDays(AM.today(), 10)}"></label></div>
              <label>Delivery municipality<select name="delivery_muni">${UI.muniOptions(u.municipality)}</select></label><div id="err"></div><button class="btn block">Post demand</button></form></div>
            <div class="card"><h3>My requests (${myReq.length})</h3><ul class="list">${myReq.slice(0, 6).map((r) => `<li><span>${UI.icon(r.commodity)} ${esc(r.commodity)} · ${UI.kg(r.qty_kg)}<div class="muted small">${esc(r.request_id)} · by ${esc(r.delivery_date)}</div></span>${UI.statusPill(r.status)}</li>`).join('') || '<li class="muted">None yet</li>'}</ul></div>
          </div></div></section>`;
      const drawProds = (f = {}) => {
        const l = AM.DB.visibleInventory().filter((i) => AM.DB.availKg(i) > 0 && i.entity_id !== u.entity_id && (!f.cat || i.category === f.cat) && (!f.q || i.commodity.toLowerCase().includes(f.q.toLowerCase())))
          .map((i) => ({ i, d: GIS.haversine(loc, AM.DB.get(i.entity_id)) })).sort((a, b) => a.d - b.d).slice(0, 6);
        UI.$('#prods').innerHTML = l.map((x) => UI.productCard(x.i, loc)).join('') || UI.empty('No products found.');
      };
      UI.$('#bs').onsubmit = (e) => { e.preventDefault(); drawProds(Object.fromEntries(new FormData(e.target))); };
      drawProds();
      const match = () => {
        const f = Object.fromEntries(new FormData(UI.$('#rf')));
        const r = AM.Agents.request('Buyer Agent', 'Supplier Agent', 'rank', { commodity: f.commodity || undefined, qtyKg: +f.qty || 500, buyer: Object.assign({}, u, loc), maxPrice: +f.max || undefined, grade: f.grade, maxKm: +f.km, limit: 8 }, `Rank suppliers for ${f.commodity || 'any'}`);
        UI.$('#recs').innerHTML = r.list.map((x, i) => {
          const btn = x.s.account_type === 'Cooperative' ? 'View Cooperative' : x.s.account_type === 'TradingCenter' ? 'View on Map' : 'View Supplier';
          const href = x.s.account_type === 'TradingCenter' ? `#/map?id=${encodeURIComponent(x.s.entity_id)}` : `#/supplier?id=${encodeURIComponent(x.s.entity_id)}`;
          return `<div class="rec"><div class="rank">#${i + 1}</div><div class="rec-body"><div class="row"><b>${UI.roleIcon(x.s.account_type)} ${esc(x.s.organization_name)}</b><span class="score">${x.score}</span></div>
            <div class="muted small">${esc(x.s.municipality)} · Products: ${esc([...new Set(AM.DB.inventoryOf(x.s.entity_id).map((q) => q.commodity))].slice(0, 3).join(', '))} · Distance: ${x.d.toFixed(1)} km${x.ppk ? ' · ' + UI.peso(x.ppk, 2) + '/kg' : ''}</div>
            <div class="parts">${Object.entries(x.parts).map(([k, v]) => `<span title="${k}"><i>${k}</i>${UI.bar(v * 100)}</span>`).join('')}</div>
            ${UI.xai(x.why)}<div class="row"><a class="btn sm" href="${href}">${btn}</a>${x.lot ? `<button class="btn sm ghost" data-rq="${x.s.entity_id}|${x.lot.inventory_id}">Request</button>` : ''}</div></div></div>`;
        }).join('') || UI.empty('No suppliers match these criteria – widen the radius or choose another commodity.');
        UI.$$('[data-rq]', el).forEach((b) => (b.onclick = () => { const [s, i] = b.dataset.rq.split('|'); AM.openRequest(s, i); }));
      };
      UI.$('#rf').onsubmit = (e) => { e.preventDefault(); match(); };
      match();
      UI.$('#dr').onsubmit = (e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(e.target));
        d.qty_kg = +d.qty_kg; d.target_price = +d.target_price || null; d.buyer_id = u.entity_id;
        const r = AM.Agents.request('Buyer Agent', 'Buyer Agent', 'request.post', d, `Post demand ${d.commodity} ${d.qty_kg} kg`);
        if (!r.ok) { UI.$('#err').innerHTML = UI.errors(r.errors); return; }
        UI.toast(`${r.request.request_id} posted – ${r.ranked.length} suppliers alerted`);
        AM.refresh();
      };
    },
  });

  /* ===================== Web Views 17 & 18: Orders / Digital ledger ===================== */
  AM.view('/orders', {
    title: 'Orders', roles: ALL,
    render(el, p) {
      const u = AM.Auth.user();
      if (p.id) return orderDetail(el, p.id, u);
      const all = u.account_type === 'Admin' || u.account_type === 'Logistics' ? AM.DB.data.orders.slice().sort((a, b) => b.created.localeCompare(a.created)) : AM.DB.ordersFor(u.entity_id);
      const filt = p.status || '';
      const list = all.filter((o) => !filt || o.status === filt);
      const val = list.reduce((a, o) => a + (o.status !== 'Cancelled' ? o.total : 0), 0);
      el.innerHTML = `<section class="page"><div class="page-head"><div><h1>🧾 Digital Order Ledger</h1><p class="muted">Transaction Agent · ${list.length} orders · ${UI.peso(val)} total value${u.account_type === 'Logistics' ? ' · Province-wide dispatch view' : ''}</p></div>
        <button class="btn ghost" id="csv">⬇ Export CSV</button></div>
        <div class="tabs">${['', ...AM.ORDER_FLOW, 'Cancelled'].map((s) => `<a href="#/orders${s ? '?status=' + encodeURIComponent(s) : ''}" class="${filt === s ? 'active' : ''}">${s || 'All'} (${all.filter((o) => !s || o.status === s).length})</a>`).join('')}</div>
        <div class="card"><div class="table-wrap"><table><thead><tr><th>Order</th><th>Date</th><th>Seller</th><th>Buyer</th><th>Product</th><th>Qty</th><th>Total</th><th>Delivery</th><th>Status</th></tr></thead><tbody>
        ${list.slice(0, 300).map((o) => `<tr class="click" data-id="${esc(o.order_id)}"><td><b>#${esc(o.order_id)}</b></td><td>${esc(o.created)}</td><td>${esc((AM.DB.get(o.seller_id) || {}).organization_name)}</td><td>${esc((AM.DB.get(o.buyer_id) || {}).organization_name)}</td><td>${UI.icon(o.commodity)} ${esc(o.commodity)}</td><td>${UI.kg(o.qty_kg)}</td><td>${UI.peso(o.total)}</td><td>${esc(o.delivery_muni)}<div class="muted small">${esc(o.delivery_date)}</div></td><td>${UI.statusPill(o.status)}</td></tr>`).join('') || `<tr><td colspan="9">${UI.empty('No orders.')}</td></tr>`}</tbody></table></div></div></section>`;
      UI.$$('[data-id]', el).forEach((tr) => (tr.onclick = () => (location.hash = '#/orders?id=' + encodeURIComponent(tr.dataset.id))));
      UI.$('#csv').onclick = () => UI.download('agrimatch_orders.csv', UI.csv([['Order', 'Created', 'Seller', 'Buyer', 'Commodity', 'Qty kg', 'Unit price/kg', 'Total PHP', 'Delivery', 'Date', 'Status'], ...list.map((o) => [o.order_id, o.created, o.seller_id, o.buyer_id, o.commodity, o.qty_kg, o.unit_price_kg, o.total, o.delivery_muni, o.delivery_date, o.status])]));
    },
  });

  function orderDetail(el, id, u) {
    const o = AM.DB.order(id);
    if (!o) { el.innerHTML = `<section class="page">${UI.empty('Order not found')}</section>`; return; }
    const s = AM.DB.get(o.seller_id), b = AM.DB.get(o.buyer_id);
    const isSeller = u.entity_id === o.seller_id, isBuyer = u.entity_id === o.buyer_id, isAdmin = u.account_type === 'Admin', isLog = u.account_type === 'Logistics';
    const idx = AM.ORDER_FLOW.indexOf(o.status);
    const next = idx >= 0 && idx < AM.ORDER_FLOW.length - 1 ? AM.ORDER_FLOW[idx + 1] : null;
    const canAdvance = next && ((isSeller && idx <= 2) || ((isLog || isSeller) && idx === 3) || (isBuyer && idx === 3) || isAdmin);
    const canCancel = o.status !== 'Cancelled' && idx >= 0 && idx < 3 && (isSeller || isBuyer || isAdmin);
    const sch = o.schedule || Optimization.scheduleDelivery(s, AM.muni(o.delivery_muni), o.delivery_date);
    el.innerHTML = `<section class="page"><a class="back" href="#/orders">← All orders</a>
      <div class="page-head"><div><h1>Order #${esc(o.order_id)}</h1><p class="muted">${esc(o.kind || 'Product Request')} · created ${esc(o.created)}</p></div><div>${UI.statusPill(o.status)}</div></div>
      <div class="stepper">${AM.ORDER_FLOW.map((st, i) => `<div class="step ${o.status === 'Cancelled' ? 'x' : i <= idx ? 'done' : ''}"><span>${i + 1}</span><small>${esc(st)}</small></div>`).join('')}</div>
      <div class="grid-main">
        <div class="card slip" id="slip"><h3>Transaction Confirmation Slip</h3>
          <table><tbody>
          <tr><th>Order No.</th><td>#${esc(o.order_id)}</td></tr><tr><th>Seller</th><td>${esc(s.organization_name)} (${esc(s.entity_id)}) · ${esc(s.phone)}</td></tr>
          <tr><th>Buyer</th><td>${esc(b.organization_name)} (${esc(b.entity_id)}) · ${esc(b.phone)}</td></tr>
          <tr><th>Product</th><td>${UI.icon(o.commodity)} ${esc(o.commodity)}</td></tr><tr><th>Quantity</th><td>${UI.kg(o.qty_kg)}</td></tr>
          <tr><th>Locked unit price</th><td>${UI.peso(o.unit_price_kg, 2)} / kg</td></tr><tr><th>Total value</th><td><b>${UI.peso(o.total)}</b></td></tr>
          <tr><th>Delivery Location</th><td>${esc(o.delivery_muni)}, Nueva Vizcaya</td></tr><tr><th>Schedule</th><td>${esc(sch.date || o.delivery_date)} · ${esc(sch.window || '')}</td></tr>
          <tr><th>Route</th><td>≈ ${sch.km.toFixed(1)} km · ${esc(sch.corridor)} · ${esc(sch.vehicle)}</td></tr>
          <tr><th>Stock reserved</th><td>${o.reserved ? '✅ Deducted from public inventory' : '— (reserved on confirmation)'}</td></tr>
          ${o.notes ? `<tr><th>Notes</th><td>${esc(o.notes)}</td></tr>` : ''}</tbody></table></div>
        <div>
          <div class="card"><h3>Actions</h3>
            ${canAdvance ? `<button class="btn block" id="adv">Mark as “${esc(next)}”</button>` : '<p class="muted">No actions available for your role at this stage.</p>'}
            ${canCancel ? '<button class="btn block danger mt" id="cancel">Cancel order</button>' : ''}
            <button class="btn block ghost mt" onclick="window.print()">🖨 Print / Export slip</button>
            <a class="btn block ghost mt" href="#/messages?with=${encodeURIComponent(isSeller ? b.entity_id : s.entity_id)}">💬 Message ${isSeller ? 'buyer' : 'seller'}</a>
            <a class="btn block ghost mt" href="#/logistics?from=${encodeURIComponent(s.entity_id)}&to=${encodeURIComponent(o.delivery_muni)}">🚚 Route plan</a></div>
          <div class="card"><h3>Lifecycle history</h3><ul class="timeline">${o.history.map((h) => `<li><b>${esc(h.status)}</b><div class="muted small">${new Date(h.at).toLocaleString('en-PH')} · ${esc(h.by)}</div></li>`).join('')}</ul></div>
        </div></div></section>`;
    const adv = UI.$('#adv');
    if (adv) adv.onclick = () => {
      const r = AM.Agents.request(isSeller ? 'Supplier Agent' : isBuyer ? 'Buyer Agent' : 'Admin Agent', 'Transaction Agent', 'order.advance', { order_id: o.order_id, status: next, by: u.organization_name, notify: isSeller ? o.buyer_id : o.seller_id }, `#${o.order_id} → ${next}`);
      if (!r.ok) return UI.toast(r.summary, 'error');
      UI.toast(`Order #${o.order_id}: ${next}`); AM.refresh();
    };
    const c = UI.$('#cancel');
    if (c) c.onclick = () => {
      if (!confirm('Cancel this order? Reserved stock will be returned to inventory.')) return;
      AM.Agents.request('Admin Agent', 'Transaction Agent', 'order.advance', { order_id: o.order_id, status: 'Cancelled', by: u.organization_name, notify: isSeller ? o.buyer_id : o.seller_id }, `#${o.order_id} cancelled`);
      AM.refresh();
    };
  }

  /* ===================== Web Views 15 & 16: Logistics & Warehouse ===================== */
  AM.view('/logistics', {
    title: 'Logistics & Storage', roles: ALL,
    render(el, p) {
      const u = AM.Auth.user();
      const sellers = AM.DB.sellers().sort((a, b) => a.organization_name.localeCompare(b.organization_name));
      const from = p.from || (SELLERS.includes(u.account_type) ? u.entity_id : 'FRM-001-BAY');
      el.innerHTML = `<section class="page"><h1>🚚 Logistics Agent · Route Optimizer & Warehouse Coordinator</h1>
        <div class="grid-main">
          <div class="card"><h3>Route optimization</h3>
            <form id="rf" class="toolbar compact"><label>Origin<select name="from">${sellers.map((s) => `<option value="${esc(s.entity_id)}" ${s.entity_id === from ? 'selected' : ''}>${esc(s.organization_name)} – ${esc(s.municipality)}</option>`).join('')}</select></label>
            <label>Destination<select name="to"><option value="HUB-001-NVAT">NVAT Bambang (hub)</option>${AM.MUNIS.map((m) => `<option ${p.to === m.name ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label>
            <label>Date<input type="date" name="date" value="${AM.addDays(AM.today(), 1)}"></label><button class="btn">Optimize</button></form>
            <div id="map" class="map mid"></div><div id="routeOut"></div></div>
          <div class="card"><h3>❄️ Perishable lots at risk</h3><p class="muted small">Perishable harvests due within 3 days with no confirmed buyer dispatch → Optimization Engine recommends the nearest storage with spare cold capacity.</p><div id="risk"></div></div>
        </div>
        <div class="card"><h3>🏬 Provincial warehouse & cold-chain capacity</h3><div class="table-wrap"><table><thead><tr><th>Facility</th><th>Municipality</th><th>Cold storage</th><th>Dry storage</th><th>Spare cold</th><th>Spare dry</th></tr></thead><tbody>
        ${AM.DB.data.storage.map((st) => ({ st, s: AM.DB.get(st.entity_id) })).filter((x) => AM.DB.isVisible(x.s)).sort((a, b) => b.st.cold_cap_mt - a.st.cold_cap_mt).map((x) => `<tr><td><a href="#/database?id=${encodeURIComponent(x.s.entity_id)}">${esc(x.s.organization_name)}</a></td><td>${esc(x.s.municipality)}</td><td>${UI.bar(x.st.cold_used_pct, x.st.cold_used_pct > 85 ? 'red' : '')}<small>${(+x.st.cold_used_pct).toFixed(0)}% of ${x.st.cold_cap_mt} t</small></td><td>${UI.bar(x.st.dry_used_pct, x.st.dry_used_pct > 85 ? 'red' : '')}<small>${(+x.st.dry_used_pct).toFixed(0)}% of ${x.st.dry_cap_mt} t</small></td><td>${(x.st.cold_cap_mt * (1 - x.st.cold_used_pct / 100)).toFixed(1)} t</td><td>${(x.st.dry_cap_mt * (1 - x.st.dry_used_pct / 100)).toFixed(1)} t</td></tr>`).join('')}</tbody></table></div></div></section>`;
      const map = UI.map(UI.$('#map'), AM.muni('Bayombong'), 10);
      const grp = map ? L.layerGroup().addTo(map) : null;
      const run = async () => {
        const f = Object.fromEntries(new FormData(UI.$('#rf')));
        const s = AM.DB.get(f.from);
        const dest = f.to === 'HUB-001-NVAT' ? AM.DB.get('HUB-001-NVAT') : Object.assign({ organization_name: f.to }, AM.muni(f.to));
        const sch = AM.Agents.request('Logistics Agent', 'Logistics Agent', 'schedule', { seller: s, dest, date: f.date }, `Route ${s.organization_name} → ${dest.organization_name || dest.name}`);
        UI.$('#routeOut').innerHTML = '<p class="muted">Computing road route…</p>';
        const r = await GIS.route(s, dest);
        const hours = r.minutes ? r.minutes / 60 : sch.hours;
        UI.$('#routeOut').innerHTML = `<div class="kpis"><div><b>${r.km.toFixed(1)} km</b><span>${esc(r.source)}</span></div><div><b>${hours.toFixed(1)} h</b><span>Projected transit</span></div><div><b>${esc(sch.date)}</b><span>Dispatch ${esc(sch.window)}</span></div><div><b>${s.delivery_available ? '✅' : '⚠️'}</b><span>${s.delivery_available ? 'Supplier delivers' : 'Buyer pick-up'}</span></div></div>
          <p>🛣️ Corridor: <b>${esc(sch.corridor)}</b><br>🚛 Vehicle: ${esc(sch.vehicle)}<br>🕒 Supplier hours: ${esc(s.operating_hours)}${sch.upland ? '<br>⛰️ Upland segment – allow buffer time in rainy conditions (see Climate Advisory).' : ''}</p>`;
        if (grp) {
          grp.clearLayers();
          L.marker([s.lat, s.lng], { icon: UI.pin(s.account_type) }).bindPopup(UI.popup(s)).addTo(grp);
          L.marker([dest.lat, dest.lng], { icon: UI.pin(dest.account_type || 'user') }).bindPopup(esc(dest.organization_name || dest.name)).addTo(grp);
          const line = L.polyline(r.coords, { color: '#00838f', weight: 5, dashArray: r.source === 'estimate' ? '8 8' : null }).addTo(grp);
          map.fitBounds(line.getBounds(), { padding: [30, 30] });
        }
      };
      UI.$('#rf').onsubmit = (e) => { e.preventDefault(); run(); };
      run();
      const drawRisk = () => {
        const confirmed = new Set(AM.DB.data.orders.filter((o) => ['Processing / Confirmed', 'Ready for Dispatch', 'In Transit'].includes(o.status)).map((o) => o.seller_id + o.commodity));
        const lots = AM.DB.data.harvests.filter((h) => AM.COMMODITIES[h.product].perish && AM.daysBetween(AM.today(), h.expected_date) <= 3 && AM.daysBetween(AM.today(), h.expected_date) >= -3 && !h.storage_reserved && !confirmed.has(h.entity_id + h.product) && AM.DB.isVisible(AM.DB.get(h.entity_id))).slice(0, 12);
        UI.$('#risk').innerHTML = lots.map((h) => {
          const s = AM.DB.get(h.entity_id);
          const best = Optimization.allocateStorage(s, h.expected_kg, true).filter((x) => x.fits)[0];
          return `<div class="near-card"><div class="row"><b>${UI.icon(h.product)} ${esc(h.product)} · ${UI.kg(h.expected_kg)}</b><span class="pill amber">${esc(h.expected_date)}</span></div><div class="small">${esc(s.organization_name)}, ${esc(s.municipality)}</div>
          ${best ? `<div class="small">→ ${esc(best.s.organization_name)} · ${best.spare.toFixed(1)} t spare cold · ${best.d.toFixed(1)} km</div><button class="btn sm" data-res="${h.harvest_id}|${best.s.entity_id}">Reserve cold storage</button>` : '<div class="small neg">No facility with enough spare cold capacity – escalate to Admin.</div>'}</div>`;
        }).join('') || UI.empty('No perishable lots at risk in the next 3 days.');
        UI.$$('[data-res]', el).forEach((b) => (b.onclick = () => {
          const [hid, eid] = b.dataset.res.split('|');
          const h = AM.DB.data.harvests.find((x) => x.harvest_id === hid), st = AM.DB.storageOf(eid);
          st.cold_used_pct = +Math.min(100, st.cold_used_pct + (h.expected_kg / 1000 / st.cold_cap_mt) * 100).toFixed(1);
          h.storage_reserved = eid;
          AM.DB.alert(eid, 'storage', 'Cold storage reserved', `${UI.kg(h.expected_kg)} ${h.product} from ${AM.DB.get(h.entity_id).organization_name} reserved in your cold storage.`, 'Logistics Agent');
          AM.DB.alert(h.entity_id, 'storage', 'Cold storage reserved', `Your ${h.product} lot is reserved at ${AM.DB.get(eid).organization_name}.`, 'Logistics Agent');
          AM.Agents.notify('Logistics Agent', 'Supplier Agent', 'storage.reserve', `${h.expected_kg} kg ${h.product} → ${AM.DB.get(eid).organization_name}`);
          AM.DB.save(); UI.toast('Cold storage reserved'); AM.refresh();
        }));
      };
      drawRisk();
    },
  });

  /* ===================== Web View 22: Messages & alert center ===================== */
  AM.view('/messages', {
    title: 'Messages', roles: ALL,
    render(el, p) {
      const u = AM.Auth.user();
      const tab = p.tab || 'inbox';
      const mine = AM.DB.data.messages.filter((m) => m.from === u.entity_id || m.to === u.entity_id);
      const partners = [...new Set(mine.map((m) => (m.from === u.entity_id ? m.to : m.from)))];
      if (p.with && !partners.includes(p.with) && AM.DB.get(p.with)) partners.unshift(p.with);
      partners.sort((a, b) => { const la = mine.filter((m) => m.from === a || m.to === a).pop(), lb = mine.filter((m) => m.from === b || m.to === b).pop(); return (lb ? lb.ts : '9') > (la ? la.ts : '9') ? 1 : -1; });
      const cur = p.with || partners[0];
      const alerts = AM.DB.alertsFor(u);
      el.innerHTML = `<section class="page"><h1>💬 Messaging & Notification Hub</h1>
        <div class="tabs"><a href="#/messages" class="${tab === 'inbox' ? 'active' : ''}">Inbox</a><a href="#/messages?tab=alerts" class="${tab === 'alerts' ? 'active' : ''}">System Alerts (${alerts.filter((a) => !a.read).length})</a></div>
        ${tab === 'alerts' ? `<div class="card"><div class="row"><h3>System Alerts feed</h3><button class="btn sm ghost" id="readAll">Mark all read</button></div><ul class="alert-list big">${alerts.map((a) => `<li class="${a.read ? '' : 'unread'}"><span class="a-type">${{ price: '💰', weather: '⛈️', order: '🧾', match: '🤝', harvest: '🌱', storage: '❄️', verify: '🛡️' }[a.type] || '🔔'}</span><div><b>${esc(a.title)}</b><div>${esc(a.body)}</div><div class="muted small">${esc(a.agent || '')} · ${UI.timeAgo(a.ts)}</div></div></li>`).join('') || UI.empty('No alerts')}</ul></div>`
    : `<div class="chat"><aside class="threads">${partners.map((id) => { const s = AM.DB.get(id); if (!s) return ''; const unread = mine.filter((m) => m.from === id && !m.read).length; return `<a href="#/messages?with=${encodeURIComponent(id)}" class="${id === cur ? 'active' : ''}">${UI.roleIcon(s.account_type)} <span>${esc(s.organization_name)}<small>${esc(s.municipality)}</small></span>${unread ? `<i>${unread}</i>` : ''}</a>`; }).join('') || '<p class="muted pad">No conversations yet. Use “Send Message” on a supplier profile.</p>'}</aside>
        <div class="conv">${cur ? `<div class="conv-head"><b>${esc(AM.DB.get(cur).organization_name)}</b> <span class="muted small">${esc(AM.ROLE_LABEL[AM.DB.get(cur).account_type])} · ${esc(AM.DB.get(cur).phone)}</span> <a class="small" href="#/supplier?id=${encodeURIComponent(cur)}">profile</a></div>
          <div class="msgs" id="msgs">${mine.filter((m) => m.from === cur || m.to === cur).map((m) => `<div class="msg ${m.from === u.entity_id ? 'me' : ''}"><div>${esc(m.body)}</div><time>${new Date(m.ts).toLocaleString('en-PH')}</time></div>`).join('') || '<p class="muted center">Start the conversation.</p>'}</div>
          <form id="send" class="send"><input name="body" placeholder="Type a message about products, quantity, price, or delivery…" autocomplete="off" maxlength="1000"><button class="btn">Send</button></form>` : UI.empty('Select a conversation')}</div></div>`}
      </section>`;
      if (tab === 'alerts') {
        UI.$('#readAll').onclick = () => { alerts.forEach((a) => (a.read = true)); AM.DB.save(); AM.refresh(); };
        setTimeout(() => { alerts.forEach((a) => (a.read = true)); AM.DB.save(); AM.renderNav(); }, 1500);
        return;
      }
      if (cur) {
        mine.filter((m) => m.from === cur && !m.read).forEach((m) => (m.read = true));
        AM.DB.save(); AM.renderNav();
        const box = UI.$('#msgs'); if (box) box.scrollTop = box.scrollHeight;
        const f = UI.$('#send');
        if (f) f.onsubmit = (e) => {
          e.preventDefault();
          const body = f.body.value.trim(); if (!body) return;
          AM.DB.data.messages.push({ id: AM.DB.data.seq.msg++, from: u.entity_id, to: cur, body, ts: AM.nowISO(), read: false });
          AM.DB.save();
          AM.Agents.notify(u.account_type === 'Buyer' ? 'Buyer Agent' : 'Supplier Agent', 'Market Agent', 'message.sent', `Message to ${AM.DB.get(cur).organization_name}`);
          AM.refresh();
        };
      }
    },
  });
})();
