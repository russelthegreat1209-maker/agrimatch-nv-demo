'use strict';
/* Public views: Home, Auth, Accounts Guide, Marketplace, GIS Map, Supplier Profile, Database, About */
(function () {
  const AM = window.AM, UI = AM.UI, esc = UI.esc;
  const { GIS } = AM.Engines;

  AM.buyerLoc = function () {
    const g = JSON.parse(sessionStorage.getItem('agrimatch_gps') || 'null');
    if (g) return g;
    const u = AM.Auth.user();
    if (u) return { lat: u.lat, lng: u.lng, label: u.municipality };
    const b = AM.muni('Bayombong');
    return { lat: b.lat, lng: b.lng, label: 'Bayombong (default)' };
  };

  /* ===================== Web View 1: Landing ===================== */
  AM.view('/', {
    title: 'Connecting Farms to Markets',
    render(el) {
      const d = AM.DB;
      const inv = d.visibleInventory();
      const mt = inv.reduce((a, i) => a + d.availKg(i), 0) / 1000;
      const munis = new Set(d.stakeholders().map((s) => s.municipality)).size;
      const nvat = AM.Engines.Predictive.priceTrend('Premium Rice');
      el.innerHTML = `
      <section class="hero">
        <div class="hero-in">
          <span class="eyebrow">AGRIMATCH NV · Adaptive Geospatial and Resilient Intelligence for Multi-Agent Tracking in Crop Hubs</span>
          <h1>Connecting Farms to Markets</h1>
          <p>Find agricultural suppliers, farmers, cooperatives, and trading centers across Nueva Vizcaya.</p>
          <div class="cta"><a class="btn lg" href="#/marketplace">🔎 Find Suppliers</a><a class="btn lg ghost" href="#/map">🗺️ View Map</a></div>
        </div>
      </section>
      <section class="page">
        <h2 class="center">What AgriMatch NV Offers</h2>
        <div class="grid3">
          <a class="card feature" href="#/marketplace"><div class="f-icon">🛒</div><h3>Marketplace</h3><p>Search for agricultural products and suppliers</p></a>
          <a class="card feature" href="#/map"><div class="f-icon">🗺️</div><h3>GIS Mapping</h3><p>Locate agricultural suppliers, cooperatives, and trading centers</p></a>
          <a class="card feature" href="#/buyer"><div class="f-icon">🤖</div><h3>Smart Matching</h3><p>Find suitable suppliers based on multiple matching factors</p></a>
        </div>
        <div class="stats-strip" aria-label="Provincial summary">
          <div><b>${munis}/15</b><span>Municipalities covered</span></div>
          <div><b>${d.stakeholders({ role: 'Cooperative' }).length}</b><span>Cooperatives</span></div>
          <div><b>${d.stakeholders({ role: 'Farmer' }).length}</b><span>Registered farmers</span></div>
          <div><b>${mt.toFixed(1)} t</b><span>Commodities available</span></div>
          <div><b>${UI.peso(nvat.last, 2)}</b><span>NVAT Rice ref./kg · ${new Date().toLocaleDateString('en-PH')}</span></div>
        </div>
        <h2 class="center mt">One system, five intelligent layers</h2>
        <div class="layer-row">
          ${[['A', 'Data Integration & Management', '#/database', '🗄️'], ['B', 'Intelligence & Analytics (GIS · Predictive · Optimization)', '#/market', '🧠'], ['C', 'Multi-Agent AI Framework', '#/framework', '🤖'], ['D', 'Decision Support & Recommendation', '#/buyer', '⭐'], ['E', 'Digital Platform (Web Portal)', '#/marketplace', '💻']]
            .map(([k, t, h, i]) => `<a class="card layer" href="${h}"><span class="layer-k">${k}</span><span>${i}</span><b>${t}</b></a>`).join('')}
        </div>
        <div class="grid2 mt">
          <div class="card"><h3>🚀 Try it in one click</h3><p class="muted">Demo accounts (password <code>${AM.DEMO_PASSWORD}</code>). 535 accounts are listed in the <a href="#/accounts">Accounts Login Guide</a>.</p>
            <div class="quick-logins">
              ${[['buyer@agrimatch.nv', '🛒 Sample Buyer'], ['solano.coop@agrimatch.nv', '🤝 Solano Farm Coop'], ['samplefarm@agrimatch.nv', '👨‍🌾 Sample Farm'], ['supplier@agrimatch.nv', '🏪 Supplier'], ['logistics@agrimatch.nv', '🚚 Logistics'], ['admin@agrimatch.nv', '🛡️ Admin (PAO/MAO)']]
                .map(([e, l]) => `<button class="btn sm ghost" data-ql="${e}">${l}</button>`).join('')}
            </div></div>
          <div class="card"><h3>🔔 Latest system alerts</h3><ul class="alert-list">${d.alertsFor(null).slice(0, 4).map((a) => `<li><b>${esc(a.title)}</b><div class="muted">${esc(a.body)}</div></li>`).join('') || UI.empty('No alerts')}</ul></div>
        </div>
      </section>`;
      UI.$$('[data-ql]', el).forEach((b) => (b.onclick = () => quickLogin(b.dataset.ql)));
    },
  });
  function quickLogin(email) {
    const r = AM.Auth.login(email, AM.DEMO_PASSWORD);
    if (!r.ok) return UI.toast(r.error, 'error');
    UI.toast(`Welcome, ${r.user.organization_name}!`);
    location.hash = AM.Auth.home(r.user);
  }
  AM.quickLogin = quickLogin;

  /* ===================== Web View 2: Login ===================== */
  AM.view('/login', {
    title: 'Login',
    render(el, p) {
      el.innerHTML = `<section class="page narrow"><div class="card auth">
        <h2>Welcome Back</h2><p class="muted">Login to your AgriMatch NV account</p>
        <form id="loginForm" novalidate>
          <label>Email<input type="email" name="email" placeholder="Enter your email" required autocomplete="username"></label>
          <label>Password<input type="password" name="password" placeholder="Enter your password" required autocomplete="current-password"></label>
          <div id="err"></div>
          <button class="btn block" type="submit">Login</button>
        </form>
        <p class="center">Don't have an account? <a href="#/register">Create Account</a></p>
        <p class="center muted small">Demo password for all 535 seeded accounts: <code>${AM.DEMO_PASSWORD}</code> · <a href="#/accounts">Accounts Login Guide</a></p>
      </div></section>`;
      UI.$('#loginForm').onsubmit = (e) => {
        e.preventDefault();
        const f = new FormData(e.target);
        const r = AM.Auth.login(f.get('email'), f.get('password'));
        if (!r.ok) { UI.$('#err').innerHTML = UI.errors([r.error]); return; }
        UI.toast(`Welcome, ${r.user.organization_name}!`);
        location.hash = p.next ? decodeURIComponent(p.next) : AM.Auth.home(r.user);
      };
    },
  });

  /* ===================== Web View 3: Register ===================== */
  AM.view('/register', {
    title: 'Create Account',
    render(el) {
      el.innerHTML = `<section class="page narrow"><div class="card auth">
        <h2>Create Account</h2><p class="muted">Register for AgriMatch NV</p>
        <form id="regForm" novalidate>
          <label>Full Name<input name="full_name" placeholder="Enter your full name" required></label>
          <label>Email<input type="email" name="email" placeholder="Enter your email" required></label>
          <label>Contact Number<input name="phone" placeholder="09XX-XXX-XXXX" required></label>
          <label>Password<input type="password" name="password" placeholder="Create a password (min. 8, letters + numbers)" required></label>
          <label>Account Type<select name="account_type"><option>Farmer</option><option>Buyer</option><option>Cooperative</option><option>Supplier</option><option value="Logistics">Logistics Provider</option></select></label>
          <label>Organization / Farm Name<input name="organization_name" placeholder="e.g. Dela Cruz Family Farm"></label>
          <fieldset class="disclose" id="spatial"><legend>📍 Spatial profile (indexed by the GIS Engine)</legend>
            <div class="grid2"><label>Municipality<select name="municipality">${UI.muniOptions('Bayombong')}</select></label>
            <label>Barangay Address<input name="barangay" placeholder="e.g. Brgy. Roxas"></label></div>
            <div class="grid2"><label>Latitude<input name="lat" type="number" step="0.000001" placeholder="16.4828"></label><label>Longitude<input name="lng" type="number" step="0.000001" placeholder="121.1497"></label></div>
            <button type="button" class="btn sm ghost" id="gpsBtn">📍 Use My Current Location</button>
          </fieldset>
          <label class="check"><input type="checkbox" name="consent" required> I consent to the processing of my data under RA 10173 (Data Privacy Act of 2012).</label>
          <div id="err"></div>
          <button class="btn block" type="submit">Register</button>
        </form>
        <p class="center">Already have an account? <a href="#/login">Login</a></p></div></section>`;
      const form = UI.$('#regForm');
      UI.$('#gpsBtn').onclick = () => {
        if (!navigator.geolocation) return UI.toast('Geolocation not supported', 'warn');
        navigator.geolocation.getCurrentPosition((pos) => {
          form.lat.value = pos.coords.latitude.toFixed(6); form.lng.value = pos.coords.longitude.toFixed(6);
          if (!AM.Validate.coords(pos.coords.latitude, pos.coords.longitude)) UI.toast('Your location is outside Nueva Vizcaya – please enter farm coordinates manually.', 'warn');
          else { const m = GIS.nearestMuni({ lat: pos.coords.latitude, lng: pos.coords.longitude }); form.municipality.value = m.name; }
        }, () => UI.toast('Location permission denied', 'warn'));
      };
      form.onsubmit = (e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(form));
        const m = AM.muni(f.municipality);
        const s = {
          full_name: f.full_name.trim(), email: f.email.trim().toLowerCase(), phone: f.phone.trim(), municipality: f.municipality,
          lat: f.lat ? +f.lat : +(m.lat + (Math.random() - 0.5) * 0.02).toFixed(6), lng: f.lng ? +f.lng : +(m.lng + (Math.random() - 0.5) * 0.02).toFixed(6),
        };
        const errs = [...AM.Validate.stakeholder(s), ...AM.Validate.password(f.password)];
        if (AM.DB.data.stakeholders.some((x) => x.email === s.email)) errs.push('This email is already registered.');
        if (!f.consent) errs.push('Data privacy consent is required.');
        if (errs.length) { UI.$('#err').innerHTML = UI.errors(errs); return; }
        const pre = { Farmer: 'FRM', Buyer: 'BUY', Cooperative: 'COP', Supplier: 'SUP', Logistics: 'LOG' }[f.account_type];
        const n = AM.DB.data.stakeholders.filter((x) => x.entity_id.startsWith(pre + '-')).length + 1;
        const id = `${pre}-${String(n).padStart(3, '0')}-${m.code}`;
        const needsVerify = ['Cooperative', 'Supplier', 'Logistics'].includes(f.account_type);
        const rec = Object.assign(s, {
          entity_id: id, account_type: f.account_type, organization_name: f.organization_name.trim() || s.full_name, barangay: f.barangay || 'Poblacion',
          operating_hours: 'Monday - Saturday, 8:00 AM - 5:00 PM', delivery_available: f.account_type !== 'Buyer', member_count: f.account_type === 'Cooperative' ? 1 : 0,
          farm_area_ha: 0, data_source_type: 'Mock_Test', record_status: needsVerify ? 'Pending' : 'Active', created: AM.today(), primary_crops: [], new_registration: true,
        });
        rec.pw = AM.hashPw(f.password, id);
        AM.DB.addStakeholder(rec);
        if (f.account_type === 'Cooperative') AM.DB.data.storage.push({ entity_id: id, cold_cap_mt: 0, cold_used_pct: 0, dry_cap_mt: 0, dry_used_pct: 0 });
        AM.DB.alert('role:Admin', 'verify', 'New registration', `${rec.organization_name} (${f.account_type}, ${rec.municipality}) registered – ${needsVerify ? 'awaiting verification' : 'pending Verified badge'}.`, 'Admin Agent');
        AM.Agents.notify('Admin Agent', 'Admin Agent', 'registration.queued', `${id} queued for MAO verification`);
        AM.DB.audit(id, 'register', f.account_type);
        AM.DB.save();
        if (needsVerify) { UI.modal('Registration received', `<p>Your entity ID is <b>${id}</b>.</p><p>${f.account_type} accounts are verified by the Municipal Agriculture Office before activation (Admin Agent queue). Try the admin demo account to approve it.</p><a class="btn" href="#/login" data-close>OK</a>`); }
        else { AM.Auth.login(s.email, f.password); UI.toast('Account created – welcome!'); location.hash = AM.Auth.home(rec); }
      };
    },
  });

  /* ===================== Accounts Login Guide (535 accounts) ===================== */
  AM.view('/accounts', {
    title: 'Accounts Login Guide',
    render(el, p) {
      const all = AM.DB.data.stakeholders;
      const counts = {};
      all.forEach((s) => (counts[s.account_type] = (counts[s.account_type] || 0) + 1));
      el.innerHTML = `<section class="page">
        <div class="page-head"><div><h1>🔑 AgriMatch NV — ${all.length} Accounts Login Guide</h1><p class="muted">Every seeded account uses the password <code>${AM.DEMO_PASSWORD}</code>. Emails follow <code>role.municipality.NN@agrimatch.nv</code>.</p></div>
        <button class="btn ghost" id="csvBtn">⬇ Download CSV</button></div>
        <div class="chips">${Object.entries(counts).map(([k, v]) => `<span class="chip">${UI.roleIcon(k)} ${esc(AM.ROLE_LABEL[k])}: <b>${v}</b></span>`).join('')}</div>
        <div class="card"><h3>⭐ Key demo accounts</h3><div class="table-wrap"><table><thead><tr><th>Role</th><th>Account</th><th>Email</th><th></th></tr></thead><tbody>
        ${['admin@agrimatch.nv', 'pao@agrimatch.nv', 'mao.bayombong@agrimatch.nv', 'buyer@agrimatch.nv', 'solano.coop@agrimatch.nv', 'samplefarm@agrimatch.nv', 'supplier@agrimatch.nv', 'nvat@agrimatch.nv', 'logistics@agrimatch.nv']
          .map((e) => all.find((s) => s.email === e)).filter(Boolean).map((s) => `<tr><td>${UI.roleIcon(s.account_type)} ${esc(AM.ROLE_LABEL[s.account_type])}</td><td>${esc(s.organization_name)}</td><td><code>${esc(s.email)}</code></td><td><button class="btn sm" data-ql="${esc(s.email)}">Login as</button></td></tr>`).join('')}
        </tbody></table></div></div>
        <div class="toolbar"><input id="q" placeholder="Search name, email, entity ID…" value="${esc(p.q || '')}"><select id="role"><option value="">All roles</option>${Object.keys(counts).map((r) => `<option value="${r}">${esc(AM.ROLE_LABEL[r])}</option>`).join('')}</select><select id="muni">${UI.muniOptions('', 'All municipalities')}</select></div>
        <div class="card"><div class="table-wrap"><table><thead><tr><th>#</th><th>Entity ID</th><th>Role</th><th>Name / Organization</th><th>Municipality</th><th>Email</th><th>Status</th><th></th></tr></thead><tbody id="rows"></tbody></table></div><p class="muted small" id="cnt"></p></div>
      </section>`;
      const draw = () => {
        const q = UI.$('#q').value.toLowerCase(), r = UI.$('#role').value, m = UI.$('#muni').value;
        const list = all.filter((s) => (!r || s.account_type === r) && (!m || s.municipality === m) && (!q || (s.organization_name + s.full_name + s.email + s.entity_id).toLowerCase().includes(q)));
        UI.$('#rows').innerHTML = list.slice(0, 250).map((s, i) => `<tr><td>${i + 1}</td><td><code>${esc(s.entity_id)}</code></td><td>${UI.roleIcon(s.account_type)} ${esc(AM.ROLE_LABEL[s.account_type])}</td><td><b>${esc(s.organization_name)}</b><div class="muted small">${esc(s.full_name)}</div></td><td>${esc(s.municipality)}</td><td><code>${esc(s.email)}</code></td><td>${UI.statusPill(s.record_status)}</td><td>${s.record_status === 'Active' ? `<button class="btn sm ghost" data-ql="${esc(s.email)}">Login</button>` : ''}</td></tr>`).join('');
        UI.$('#cnt').textContent = `Showing ${Math.min(250, list.length)} of ${list.length} matching accounts.`;
        UI.$$('[data-ql]', el).forEach((b) => (b.onclick = () => quickLogin(b.dataset.ql)));
      };
      ['q', 'role', 'muni'].forEach((id) => UI.$('#' + id).addEventListener('input', draw));
      draw();
      UI.$('#csvBtn').onclick = () => UI.download('AgriMatch_NV_Accounts_Login_Guide.csv', UI.csv([['No', 'Entity ID', 'Account Type', 'Organization', 'Full Name', 'Municipality', 'Email', 'Password', 'Status'], ...all.map((s, i) => [i + 1, s.entity_id, s.account_type, s.organization_name, s.full_name, s.municipality, s.email, AM.DEMO_PASSWORD, s.record_status])]));
    },
  });

  /* ===================== Web View 5: Marketplace ===================== */
  AM.view('/marketplace', {
    title: 'Agricultural Marketplace',
    render(el, p) {
      const loc = AM.buyerLoc();
      el.innerHTML = `<section class="page">
        <div class="page-head"><div><h1>Agricultural Marketplace</h1><p class="muted">Find agricultural products and suppliers across Nueva Vizcaya. Distances from <b>${esc(loc.label || 'your location')}</b>.</p></div><a class="btn ghost" href="#/map">🗺️ Map view</a></div>
        <form class="toolbar" id="mf">
          <input name="q" placeholder="Search products..." value="${esc(p.q || '')}" aria-label="Search products">
          <select name="cat" aria-label="Category"><option value="">All Categories</option>${AM.CATEGORIES.map((c) => `<option ${p.cat === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
          <select name="grade" aria-label="Quality grade"><option value="">All Grades</option><option>Class A</option><option>Class B</option><option>Standard</option></select>
          <select name="muni" aria-label="Municipality">${UI.muniOptions(p.muni || '', 'All Municipalities')}</select>
          <select name="sort" aria-label="Sort"><option value="dist">Nearest first</option><option value="price">Lowest price</option><option value="qty">Largest stock</option></select>
          <button class="btn" type="submit">Search</button>
        </form>
        <h3 id="count">Available Products</h3>
        <div class="grid3" id="grid"></div>
        <div class="center mt"><button class="btn ghost" id="more" hidden>Load more</button></div>
      </section>`;
      let limit = 24, list = [];
      const form = UI.$('#mf');
      const run = () => {
        const f = Object.fromEntries(new FormData(form));
        list = AM.Telemetry.time('Marketplace search', () => AM.DB.visibleInventory().filter((i) => {
          const s = AM.DB.get(i.entity_id);
          return AM.DB.availKg(i) > 0 && (!f.q || (i.commodity + ' ' + s.organization_name + ' ' + i.category).toLowerCase().includes(f.q.toLowerCase())) && (!f.cat || i.category === f.cat) && (!f.grade || i.grade === f.grade) && (!f.muni || s.municipality === f.muni);
        }).map((i) => ({ i, d: GIS.haversine(loc, AM.DB.get(i.entity_id)) })));
        list.sort((a, b) => (f.sort === 'price' ? AM.DB.ppk(a.i) - AM.DB.ppk(b.i) : f.sort === 'qty' ? AM.DB.availKg(b.i) - AM.DB.availKg(a.i) : a.d - b.d));
        draw();
      };
      const draw = () => {
        UI.$('#count').textContent = `Available Products (${list.length})`;
        UI.$('#grid').innerHTML = list.slice(0, limit).map((x) => UI.productCard(x.i, loc)).join('') || UI.empty('No products match your filters.');
        UI.$('#more').hidden = list.length <= limit;
      };
      form.onsubmit = (e) => { e.preventDefault(); limit = 24; run(); };
      form.querySelectorAll('select').forEach((s) => (s.onchange = () => { limit = 24; run(); }));
      UI.$('#more').onclick = () => { limit += 24; draw(); };
      run();
    },
  });

  /* ===================== Web View 4: GIS Map ===================== */
  AM.view('/map', {
    title: 'GIS-Enabled Agricultural Marketplace',
    render(el, p) {
      const st = AM.DB.data.settings;
      el.innerHTML = `<section class="gis">
        <div class="gis-head"><div class="brand-sm">🌾 AgriMatch NV <span class="pill green">● GIS Active</span><span class="muted-l">GIS-Enabled Agricultural Marketplace — Nueva Vizcaya</span></div>
          <div class="gis-key"><select id="tiles" aria-label="Tile layer"><option value="carto" ${st.tiles === 'carto' ? 'selected' : ''}>CARTO Voyager Raster</option><option value="osm" ${st.tiles === 'osm' ? 'selected' : ''}>OpenStreetMap</option></select>
          <input id="key" type="password" placeholder="CARTO API Key" value="${esc(st.cartoKey)}" aria-label="CARTO API key"><button class="btn sm" id="applyKey">Apply Tile Key</button></div></div>
        <div class="gis-tools">
          <label>Search Radius <select id="radius"><option value="10">10 km</option><option value="20" selected>20 km</option><option value="50">50 km</option><option value="100">100 km / Full Province</option></select></label>
          <label>Filter Product <select id="prod"><option>All Products</option>${['Rice', 'Corn', 'Tomato', 'Vegetables', 'Fruits', 'Fish', 'Fertilizer', 'Coffee', 'Cabbage', 'Citrus'].map((x) => `<option>${x}</option>`).join('')}</select></label>
          <label class="check"><input type="checkbox" id="clusters"> Commodity clusters</label>
          <label class="check"><input type="checkbox" id="buyers"> Show buyers</label>
          <button class="btn sm" id="gps">📍 Use My GPS Location</button>
          <span class="muted" id="centerLbl"></span>
        </div>
        <div class="gis-split"><div id="map" class="map" role="application" aria-label="Interactive map of Nueva Vizcaya"></div>
          <aside class="gis-side"><div class="side-head"><h3>Nearby Marketplace</h3><span class="pill green" id="found">0 Found</span></div><p class="muted small" id="foundTxt"></p><div id="near"></div></aside></div>
      </section>`;
      let center = p.lat ? { lat: +p.lat, lng: +p.lng, label: 'Selected pin' } : AM.buyerLoc();
      const map = UI.map(UI.$('#map'), center, p.lat ? 13 : 11);
      if (!map) return;
      const markers = {}, layer = L.layerGroup().addTo(map), extra = L.layerGroup().addTo(map);
      let circle = null, me = null;
      const draw = () => {
        const km = +UI.$('#radius').value, prod = UI.$('#prod').value;
        layer.clearLayers(); extra.clearLayers();
        if (circle) circle.remove();
        circle = L.circle([center.lat, center.lng], { radius: km * 1000, color: '#2e7d32', fillColor: '#66bb6a', fillOpacity: 0.08, weight: 2 }).addTo(map);
        if (me) me.remove();
        me = L.marker([center.lat, center.lng], { icon: UI.pin('user') }).bindPopup(`<b>Search center</b><br>${esc(center.label || '')}`).addTo(map);
        const res = GIS.withinRadius(center, km, prod);
        res.forEach((x) => {
          const mk = L.marker([x.s.lat, x.s.lng], { icon: UI.pin(x.s.account_type), title: x.s.organization_name }).bindPopup(UI.popup(x.s));
          mk.addTo(layer); markers[x.s.entity_id] = mk;
        });
        if (UI.$('#buyers').checked) AM.DB.stakeholders({ role: 'Buyer' }).filter((b) => GIS.haversine(center, b) <= km).forEach((b) => L.marker([b.lat, b.lng], { icon: UI.pin('Buyer') }).bindPopup(`<b>${esc(b.organization_name)}</b><br>${esc(b.buyer_type)} · ${esc(b.municipality)}`).addTo(extra));
        if (UI.$('#clusters').checked) {
          const cl = GIS.commodityClusters();
          Object.entries(cl).forEach(([mn, v]) => {
            const m = AM.muni(mn);
            const top = Object.entries(v.byCrop).sort((a, b) => b[1] - a[1]).slice(0, 3);
            L.circle([m.lat, m.lng], { radius: Math.sqrt(v.kg) * 18, color: '#ef6c00', fillOpacity: 0.15, weight: 1 }).bindTooltip(`<b>${esc(mn)}</b> (${m.zone})<br>${(v.kg / 1000).toFixed(1)} t available<br>${top.map(([c, k]) => esc(c) + ': ' + (k / 1000).toFixed(1) + ' t').join('<br>')}`).addTo(extra);
          });
        }
        UI.$('#found').textContent = res.length + ' Found';
        UI.$('#foundTxt').textContent = `Suppliers within ${km} km of ${center.label || 'center'}${prod !== 'All Products' ? ' offering ' + prod : ''}`;
        UI.$('#centerLbl').textContent = `Center: ${center.lat.toFixed(4)}°N, ${center.lng.toFixed(4)}°E`;
        UI.$('#near').innerHTML = res.slice(0, 80).map((x) => {
          const tags = [...new Set([...x.inv.map((i) => i.commodity), ...x.hv.map((h) => h.product)])].slice(0, 4);
          const top = x.inv.filter((i) => GIS.matchProduct(i.commodity, prod)).sort((a, b) => AM.DB.availKg(b) - AM.DB.availKg(a))[0];
          return `<div class="near-card"><div class="row"><b>${UI.roleIcon(x.s.account_type)} ${esc(x.s.organization_name)}</b><span class="pill gray">${x.d.toFixed(1)} km</span></div>
            <div class="muted small">${esc(x.s.municipality)}, Nueva Vizcaya · ${esc(AM.ROLE_LABEL[x.s.account_type])}</div>
            <div class="tags">${tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}${top ? `<span class="tag stock">Stock: ${AM.fmt(AM.DB.availKg(top))} kg ${esc(top.commodity)}</span>` : ''}</div>
            <div class="row"><a href="#/supplier?id=${encodeURIComponent(x.s.entity_id)}" class="small">Profile</a><a href="#" data-mk="${esc(x.s.entity_id)}" class="small">View Marker →</a></div></div>`;
        }).join('') || UI.empty('No suppliers in this radius. Try a larger radius.');
        UI.$$('[data-mk]', el).forEach((a) => (a.onclick = (e) => { e.preventDefault(); const mk = markers[a.dataset.mk]; map.setView(mk.getLatLng(), 14); mk.openPopup(); }));
        map.fitBounds(circle.getBounds(), { maxZoom: 14 });
      };
      ['radius', 'prod', 'clusters', 'buyers'].forEach((id) => (UI.$('#' + id).onchange = draw));
      UI.$('#gps').onclick = () => {
        if (!navigator.geolocation) return UI.toast('Geolocation not supported', 'warn');
        navigator.geolocation.getCurrentPosition((pos) => {
          center = { lat: pos.coords.latitude, lng: pos.coords.longitude, label: 'My GPS location' };
          if (!AM.Validate.coords(center.lat, center.lng)) UI.toast('You appear to be outside Nueva Vizcaya – showing distances from your position anyway.', 'warn');
          sessionStorage.setItem('agrimatch_gps', JSON.stringify(center));
          draw();
        }, () => UI.toast('Location permission denied', 'warn'), { enableHighAccuracy: true, timeout: 8000 });
      };
      map.on('click', (e) => { center = { lat: e.latlng.lat, lng: e.latlng.lng, label: 'Map click' }; draw(); });
      UI.$('#applyKey').onclick = () => { st.cartoKey = UI.$('#key').value.trim(); st.tiles = UI.$('#tiles').value; AM.DB.save(); UI.applyTiles(map); UI.toast('Tile layer applied'); };
      UI.$('#tiles').onchange = () => { st.tiles = UI.$('#tiles').value; AM.DB.save(); UI.applyTiles(map); };
      if (p.id && AM.DB.get(p.id)) { const s = AM.DB.get(p.id); center = { lat: s.lat, lng: s.lng, label: s.organization_name }; }
      draw();
      if (p.id && markers[p.id]) setTimeout(() => markers[p.id].openPopup(), 300);
      setTimeout(() => map.invalidateSize(), 100);
    },
  });

  /* ===================== Web Views 13 & 14: Supplier profile & Request ===================== */
  AM.openRequest = function (sellerId, inventoryId, kind = 'Product Request') {
    const u = AM.Auth.user();
    if (!u) { UI.toast('Please log in as a buyer to request products.', 'warn'); location.hash = '#/login?next=' + encodeURIComponent('#/supplier?id=' + sellerId); return; }
    if (u.entity_id === sellerId) return UI.toast('You cannot request from your own listing.', 'warn');
    const s = AM.DB.get(sellerId);
    const inv = AM.DB.inventoryOf(sellerId).filter((i) => i.commodity !== 'Fertilizer' || kind !== 'x');
    const sel = inventoryId || (inv[0] && inv[0].inventory_id);
    UI.modal(kind === 'Quote Request' ? 'Request Quote' : 'Request Product', `
      <form id="rq" novalidate>
        <p class="muted">Supplier: <b>${esc(s.organization_name)}</b> (${esc(s.entity_id)})</p>
        <label>Commodity<select name="inventory_id">${inv.map((i) => `<option value="${i.inventory_id}" ${i.inventory_id === sel ? 'selected' : ''}>${esc(i.commodity)} · ${esc(i.grade)} · ${UI.peso(AM.DB.ppk(i), 2)}/kg · ${AM.fmt(AM.DB.availKg(i))} kg</option>`).join('')}</select></label>
        <div class="grid2"><label>Desired quantity (kg)<input name="qty_kg" type="number" min="1" value="500"></label>
        <label>Preferred delivery / pickup date<input name="delivery_date" type="date" value="${AM.addDays(AM.today(), 3)}" min="${AM.today()}"></label></div>
        <label>Delivery municipality<select name="delivery_muni">${UI.muniOptions(u.municipality)}</select></label>
        <label>Notes<textarea name="notes" rows="2" placeholder="Quality, packaging, pickup instructions…"></textarea></label>
        <div id="calc" class="calc"></div><div id="err"></div>
        <button class="btn block" type="submit">Send to Transaction Agent</button>
      </form>`, (m, close) => {
      const f = m.querySelector('#rq');
      const calc = () => {
        const i = AM.DB.data.inventory.find((x) => x.inventory_id === f.inventory_id.value);
        const sch = AM.Engines.Optimization.scheduleDelivery(s, AM.muni(f.delivery_muni.value), f.delivery_date.value);
        m.querySelector('#calc').innerHTML = i ? `Estimated total: <b>${UI.peso(AM.DB.ppk(i) * (+f.qty_kg.value || 0))}</b> · Route ≈ ${sch.km.toFixed(1)} km (${sch.hours.toFixed(1)} h) via ${esc(sch.corridor)}` : '';
      };
      f.oninput = calc; calc();
      f.onsubmit = (e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(f));
        const r = AM.Agents.request('Buyer Agent', 'Transaction Agent', 'order.create', Object.assign(d, { seller_id: sellerId, buyer_id: u.entity_id, qty_kg: +d.qty_kg, kind }), `${kind}: ${d.qty_kg} kg from ${s.organization_name}`);
        const list = r.checks.map((c) => `<li class="${c.ok ? 'ok' : 'bad'}">${c.ok ? '✅' : '❌'} <b>${esc(c.name)}</b><div class="muted small">${esc(c.detail)}</div></li>`).join('');
        if (!r.ok) { m.querySelector('#err').innerHTML = `<ul class="checks">${list}</ul>`; return; }
        close();
        UI.modal('Transaction Agent – order scheduled', `<ul class="checks">${list}</ul><p>The supplier has been notified in-app and by SMS. Human-in-the-loop: the supplier must confirm before stock is reserved.</p><div class="row"><a class="btn" href="#/orders?id=${r.order.order_id}" data-close>View Order #${r.order.order_id}</a><a class="btn ghost" href="#/messages?with=${sellerId}" data-close>Message supplier</a></div>`);
        AM.renderNav();
      };
    });
  };

  AM.view('/supplier', {
    title: 'Supplier Profile',
    render(el, p) {
      const s = AM.DB.get(p.id);
      if (!s) { el.innerHTML = `<section class="page">${UI.empty('Supplier not found.')}<a class="btn" href="#/marketplace">← Back to Marketplace</a></section>`; return; }
      const loc = AM.buyerLoc();
      const d = GIS.haversine(loc, s);
      const inv = AM.DB.inventoryOf(s.entity_id).filter((i) => AM.DB.availKg(i) > 0);
      const hv = AM.DB.harvestsOf(s.entity_id).filter((h) => h.expected_date >= AM.addDays(AM.today(), -3));
      const st = AM.DB.storageOf(s.entity_id);
      const acc = GIS.accessibility(s);
      el.innerHTML = `<section class="page">
        <a href="#/marketplace" class="back">← Back to Marketplace</a>
        <div class="card identity"><div class="id-icon">${UI.roleIcon(s.account_type)}</div><div><h1>${esc(s.organization_name)}</h1><div class="muted">${esc(s.account_type === 'TradingCenter' ? 'Trading Center' : 'Agricultural ' + AM.ROLE_LABEL[s.account_type])} · <code>${esc(s.entity_id)}</code></div><div>📍 ${esc(s.municipality)}, Nueva Vizcaya</div></div><div class="id-badge">${UI.badge(s.data_source_type)}</div></div>
        <div class="grid-main">
          <div>
            <div class="card"><h3>Supplier Information <span class="muted small">· Logistics Agent</span></h3>
              <div class="info-grid">
                <div><span>📍 Location</span><b>${esc(s.barangay)}, ${esc(s.municipality)}, Nueva Vizcaya, Philippines</b></div>
                <div><span>📞 Contact</span><b>${esc(s.phone)}</b></div>
                <div><span>🕒 Operating Hours</span><b>${esc(s.operating_hours)}</b></div>
                <div><span>🚚 Delivery</span><b>${s.delivery_available ? 'Available' : 'Pick-up only'}</b></div>
              </div></div>
            <div class="card"><h3>🌽 Available Products</h3><div class="grid2">${inv.map((i) => `<div class="mini-prod"><div class="p-icon">${UI.icon(i.commodity)}</div><div><b>${esc(i.commodity)}</b> <span class="muted small">${esc(i.grade)}</span><div>Available: ${i.unit === 'kg' ? UI.kg(AM.DB.availKg(i)) : AM.fmt(i.qty_units) + ' ' + esc(i.unit)}</div><div>Price: ${i.unit === 'kg' ? UI.peso(i.unit_price) + ' / kg' : UI.peso(i.unit_price) + ' / ' + esc(i.unit)}</div><button class="btn sm" data-req="${i.inventory_id}">Request Product</button></div></div>`).join('') || UI.empty('No stock currently listed.')}</div></div>
            <div class="card"><h3>🌱 Expected Harvest</h3>${hv.length ? `<div class="table-wrap"><table><thead><tr><th>Product</th><th>Expected Quantity</th><th>Expected Date</th><th>Status</th></tr></thead><tbody>${hv.map((h) => `<tr><td>${UI.icon(h.product)} ${esc(h.product)}</td><td>${UI.kg(h.expected_kg)}</td><td>${UI.dateFmt(h.expected_date)}</td><td>${esc(h.status)}</td></tr>`).join('')}</tbody></table></div><p class="muted small">Buyers can pre-book future harvests using Request Quote.</p>` : UI.empty('No upcoming harvests logged.')}</div>
          </div>
          <div>
            <div class="card"><h3>🗺️ Supplier Location</h3><p>This supplier is approximately <b>${d.toFixed(1)} km</b> from ${AM.Auth.user() ? 'you' : 'the buyer'} (road ≈ ${GIS.roadKm(loc, s).toFixed(1)} km).</p><div id="mini" class="mini-map"></div>
              <p class="small">Accessibility: <b>${acc.label}</b> (${acc.score}/100) · ${acc.kmToNVAT.toFixed(1)} km to NVAT · ${acc.zone} zone</p>
              <a class="btn sm ghost" href="#/map?id=${encodeURIComponent(s.entity_id)}">View on Map</a> <a class="btn sm ghost" href="#/logistics?from=${encodeURIComponent(s.entity_id)}">Plan route</a></div>
            ${st ? `<div class="card"><h3>❄️ Storage Capacity</h3><div class="meter"><span>Cold Storage</span>${UI.bar(st.cold_used_pct)}<small>${st.cold_used_pct}% used of ${st.cold_cap_mt} metric tons</small></div><div class="meter"><span>Dry Storage</span>${UI.bar(st.dry_used_pct)}<small>${st.dry_used_pct}% used of ${st.dry_cap_mt} metric tons</small></div></div>` : ''}
            <div class="card"><h3>💬 Contact Supplier</h3><p>Have questions about products, quantity, price, or delivery?</p><div class="row"><a class="btn" href="#/messages?with=${encodeURIComponent(s.entity_id)}">Send Message</a><button class="btn ghost" id="quote">Request Quote</button></div></div>
            <a class="btn sm ghost block" href="#/database?id=${encodeURIComponent(s.entity_id)}">🗄️ Open database record</a>
          </div>
        </div></section>`;
      UI.$$('[data-req]', el).forEach((b) => (b.onclick = () => AM.openRequest(s.entity_id, b.dataset.req)));
      UI.$('#quote').onclick = () => AM.openRequest(s.entity_id, null, 'Quote Request');
      const m = UI.map(UI.$('#mini'), s, 12);
      if (m) {
        L.marker([s.lat, s.lng], { icon: UI.pin(s.account_type) }).addTo(m).bindPopup(UI.popup(s));
        L.marker([loc.lat, loc.lng], { icon: UI.pin('user') }).addTo(m).bindPopup('You');
        L.polyline([[loc.lat, loc.lng], [s.lat, s.lng]], { color: '#2e7d32', dashArray: '6 6' }).addTo(m);
        m.fitBounds([[loc.lat, loc.lng], [s.lat, s.lng]], { padding: [30, 30], maxZoom: 13 });
      }
    },
  });

  /* ===================== Web View 6: Database Record Explorer ===================== */
  AM.view('/database', {
    title: 'Agricultural Database',
    roles: ['Farmer', 'Buyer', 'Cooperative', 'Supplier', 'Logistics', 'TradingCenter', 'Admin'],
    render(el, p) {
      const s = p.id && AM.DB.get(p.id);
      if (!s) {
        el.innerHTML = `<section class="page"><div class="page-head"><div><h1>🗄️ Agricultural Resource Database</h1><p class="muted">Layer A unified relational entities linked by Entity IDs. Select a record to inspect.</p></div></div>
          <div class="toolbar"><input id="q" placeholder="Search entity ID, name…"><select id="role"><option value="">All seller types</option>${AM.SELLER_ROLES.map((r) => `<option value="${r}">${AM.ROLE_LABEL[r]}</option>`).join('')}<option value="Buyer">Buyer</option><option value="Logistics">Logistics</option></select><select id="muni">${UI.muniOptions('', 'All municipalities')}</select></div>
          <div class="card"><div class="table-wrap"><table><thead><tr><th>Entity ID</th><th>Name</th><th>Category</th><th>Municipality</th><th>Commodities</th><th>Provenance</th></tr></thead><tbody id="rows"></tbody></table></div></div></section>`;
        const draw = () => {
          const q = UI.$('#q').value.toLowerCase(), r = UI.$('#role').value, m = UI.$('#muni').value;
          const l = AM.DB.stakeholders({ role: r || ['Farmer', 'Cooperative', 'Supplier', 'TradingCenter', 'Buyer', 'Logistics'], muni: m || undefined }).filter((x) => !q || (x.entity_id + x.organization_name).toLowerCase().includes(q));
          UI.$('#rows').innerHTML = l.slice(0, 200).map((x) => `<tr class="click" data-id="${esc(x.entity_id)}"><td><code>${esc(x.entity_id)}</code></td><td>${esc(x.organization_name)}</td><td>${esc(AM.ROLE_LABEL[x.account_type])}</td><td>${esc(x.municipality)}</td><td>${AM.DB.inventoryOf(x.entity_id).length}</td><td>${UI.badge(x.data_source_type)}</td></tr>`).join('');
          UI.$$('[data-id]', el).forEach((tr) => (tr.onclick = () => (location.hash = '#/database?id=' + encodeURIComponent(tr.dataset.id))));
        };
        ['q', 'role', 'muni'].forEach((id) => UI.$('#' + id).addEventListener('input', draw));
        draw();
        return;
      }
      const inv = AM.DB.inventoryOf(s.entity_id), st = AM.DB.storageOf(s.entity_id);
      const cat = s.account_type === 'Cooperative' ? 'Farm Cooperative' : AM.ROLE_LABEL[s.account_type];
      el.innerHTML = `<section class="page"><a class="back" href="#/database">← All records</a>
        <h1>${s.account_type === 'Buyer' ? 'Buyer' : 'Supplier'} Record: ${esc(s.organization_name)}</h1>
        <div class="pills-row"><span class="meta-pill">Entity ID <b>${esc(s.entity_id)}</b></span><span class="meta-pill">Category <b>${esc(cat)}</b></span><span class="meta-pill">Location <b>${esc(s.municipality)}, Nueva Vizcaya</b></span><a class="meta-pill link" href="#/map?lat=${s.lat}&lng=${s.lng}&id=${encodeURIComponent(s.entity_id)}">Coordinates <b>${s.lat.toFixed(4)}° N, ${s.lng.toFixed(4)}° E</b></a>${UI.badge(s.data_source_type)}</div>
        <div class="grid-main">
          <div class="card"><h3>Commodity Inventory</h3>${inv.length ? `<div class="table-wrap"><table><thead><tr><th>Commodity</th><th>Unit</th><th>Unit Price</th><th>Quantity</th><th>Grade</th><th>Updated</th></tr></thead><tbody>${inv.map((i) => `<tr><td>${UI.icon(i.commodity)} ${esc(i.commodity)}</td><td>${esc(i.unit)}</td><td>${UI.peso(i.unit_price)}</td><td>${i.unit === 'kg' ? UI.kg(i.qty_units) : AM.fmt(i.qty_units) + (i.unit === 'bag' ? ' bags' : ' sacks') + (i.unit !== 'bag' ? ' (' + UI.kg(AM.DB.availKg(i)) + ')' : '')}</td><td>${esc(i.grade)}</td><td>${esc(i.last_updated)}</td></tr>`).join('')}</tbody></table></div>` : UI.empty('No commodities')}</div>
          <div>
            ${st ? `<div class="card"><h3>Storage Capacity</h3><div class="meter"><span>Cold Storage</span>${UI.bar(st.cold_used_pct)}<small>${st.cold_used_pct}% · ${st.cold_cap_mt} metric tons capacity</small></div><div class="meter"><span>Dry Storage</span>${UI.bar(st.dry_used_pct)}<small>${st.dry_used_pct}% · ${st.dry_cap_mt} metric tons capacity</small></div></div>` : ''}
            <div class="card"><h3>Contact Information</h3><p>🏠 Address: Brgy. ${esc(s.barangay)}, ${esc(s.municipality)}</p><p>📞 Phone: ${esc(s.phone)}</p><p>✉️ Email: ${esc(s.email)}</p></div>
          </div></div>
        <div class="telemetry"><span>Summary for ${esc(cat)}</span><span>Record Status: ${UI.statusPill(s.record_status)}</span><span>Total Commodities: <b>${inv.length}</b></span><span>Database Last Updated: <b>${inv.length ? (inv.map((i) => i.last_updated).sort().pop() === AM.today() ? 'Today' : inv.map((i) => i.last_updated).sort().pop()) : '—'}</b></span></div>
      </section>`;
    },
  });

  /* ===================== About & 25-page plan ===================== */
  AM.view('/about', {
    title: 'About',
    render(el) {
      const row = (a) => `<tr>${a.map((x) => `<td>${x}</td>`).join('')}</tr>`;
      el.innerHTML = `<section class="page">
        <h1>About AGRIMATCH NV</h1>
        <p class="lead">Adaptive Geospatial and Resilient Intelligence for Multi-Agent Tracking in Crop Hubs Across Nueva Vizcaya — an integrated AI–GIS multi-agent agricultural intelligence platform (IAGMAIF) connecting farmers, cooperatives, buyers, suppliers, logistics providers and LGUs.</p>
        <div class="grid2">
          <div class="card"><h3>👥 Research team</h3><p><b>Researcher:</b> Russel T. Gurat<br><b>Coaches:</b> Marizza C. Versola, Maricris G. Valdez, Fe B. Tabago<br><b>Technical Consultant & Qualified Scientist:</b> Engr. Monico C. Veloso<br><b>Direct Supervisor:</b> John Paul D. Purigay<br><b>Supporting Adult:</b> Mark Ian Billedo<br><b>Institution:</b> Nueva Vizcaya General Comprehensive High School, Bayombong</p></div>
          <div class="card"><h3>📚 Five foundational theories</h3><ol><li><b>Complex Adaptive Systems</b> – decentralized, adaptive information exchange (Holland, 1992)</li><li><b>Multi-Agent Systems</b> – specialized cooperating software agents (Wooldridge, 2009)</li><li><b>Supply Chain Resilience</b> – visibility, flexibility, redundancy (Christopher & Peck, 2004)</li><li><b>Spatial Information Theory</b> – distance, accessibility, clustering as variables</li><li><b>IS Success Model</b> – quality → net benefits (DeLone & McLean, 2003)</li></ol></div>
        </div>
        <div class="card"><h3>💰 Financial analysis (manuscript Tables 1–7)</h3><div class="grid3">
          <div><h4>One-time development & IP</h4><table><tbody>${row(['Software development', UI.peso(10000)])}${row(['Testing & debugging', UI.peso(5000)])}${row(['User/admin manual', UI.peso(3000)])}${row(['Initial database prep', UI.peso(5000)])}${row(['IPOPHL patent (gov. ₱6,550 + services ₱23,500)', UI.peso(30000)])}${row(['<b>Total</b>', '<b>' + UI.peso(53000) + '</b>'])}</tbody></table></div>
          <div><h4>Annual operating expenses</h4><table><tbody>${row(['Domain', UI.peso(2000)])}${row(['VPS hosting (₱1,500×12)', UI.peso(18000)])}${row(['Database & backup', UI.peso(6000)])}${row(['SSL', UI.peso(2000)])}${row(['Maintenance', UI.peso(18000)])}${row(['Technical support', UI.peso(12000)])}${row(['Data updating', UI.peso(12000)])}${row(['<b>Total</b>', '<b>' + UI.peso(70000) + '</b>'])}</tbody></table></div>
          <div><h4>First-year projection (16 LGUs)</h4><table><tbody>${row(['License ₱30,000 × 16', UI.peso(480000)])}${row(['Deployment ₱16,000 × 16', UI.peso(256000)])}${row(['<b>Revenue</b>', '<b>' + UI.peso(736000) + '</b>'])}${row(['Expenses (53k + 256k + 70k)', UI.peso(379000)])}${row(['<b>Net profit</b>', '<b>' + UI.peso(357000) + '</b>'])}${row(['Net margin', '48.5%'])}</tbody></table></div>
        </div></div>
        <div class="card"><h3>🗺️ Provincial rollout roadmap (three 4-month phases)</h3><div class="grid3">${[1, 2, 3].map((ph) => `<div class="phase"><b>Phase ${ph}</b><p class="muted">${['Central commercial corridor', 'Lowland & midland grain/vegetable hubs', 'Upland high-value crop municipalities'][ph - 1]}</p>${AM.MUNIS.filter((m) => m.phase === ph).map((m) => `<span class="tag">${esc(m.name)}</span>`).join(' ')}</div>`).join('')}</div></div>
        <div class="card"><h3>🧭 25-page website plan → implemented views</h3><div class="table-wrap"><table><thead><tr><th>Plan page</th><th>Module</th><th>Open</th></tr></thead><tbody>
        ${[['8', 'Web View 1 – Landing portal', '#/'], ['9', 'Web Views 2–3 – Login & Registration', '#/login'], ['10', 'Web View 4 – GIS Intelligence Map', '#/map'], ['11', 'Web View 5 – Marketplace', '#/marketplace'], ['12', 'Web View 6 – Database Record Explorer', '#/database'], ['13', 'Web Views 7–8 – Farmer Agent & Harvest Scheduler', '#/farmer'], ['14', 'Web Views 9–10 – Cooperative Hub & sub-systems', '#/cooperative'], ['15', 'Web Views 11–12 – Buyer workspace & Supplier discovery', '#/buyer'], ['16', 'Web Views 13–14 – Supplier profile & request workflow', '#/supplier?id=FRM-001-BAY'], ['17', 'Web Views 15–16 – Logistics route optimizer & storage', '#/logistics'], ['18', 'Web Views 17–18 – Transaction scheduler & order ledger', '#/orders'], ['19', 'Web Views 19–20 – Market price board & XAI forecasts', '#/market'], ['20', 'Web Views 21–22 – Climate advisory & messaging', '#/climate'], ['21', 'Web Views 23–24 – SMS/USSD gateway & offline PWA', '#/sms'], ['22', 'Web View 25 – Admin Agent console', '#/admin'], ['24', 'QA, ISO/IEC 25010 & UAT / Feedback loop', '#/evaluation'], ['3', 'Five-layer IAGMAIF architecture', '#/framework']]
          .map(([a, b, c]) => `<tr><td>${a}</td><td>${b}</td><td><a href="${c}">Open →</a></td></tr>`).join('')}</tbody></table></div></div>
        <p class="muted small">Note: Nueva Vizcaya has 15 municipalities; this prototype maps all 15 (the manuscript's revenue model assumes 16 LGU licences).</p>
      </section>`;
    },
  });

  AM.view('/404', { title: 'Not found', render(el) { el.innerHTML = `<section class="page">${UI.empty('Page not found.')}<a class="btn" href="#/">Go home</a></section>`; } });
})();
