'use strict';
/* Shared UI components (Layer D presentation helpers) */
(function () {
  const AM = window.AM;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const peso = (n, d = 0) => '₱' + Number(n).toLocaleString('en-PH', { minimumFractionDigits: d, maximumFractionDigits: d });
  const kg = (n) => AM.fmt(n) + ' kg';
  const dateFmt = (d) => new Date(d).toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' });
  const timeAgo = (iso) => {
    const s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago';
    if (s < 86400) return Math.floor(s / 3600) + ' h ago'; return Math.floor(s / 86400) + ' d ago';
  };

  const UI = {
    esc, peso, kg, dateFmt, timeAgo,
    $(sel, root = document) { return root.querySelector(sel); },
    $$(sel, root = document) { return [...root.querySelectorAll(sel)]; },
    toast(msg, type = 'ok') {
      const t = document.createElement('div');
      t.className = 'toast ' + type; t.textContent = msg;
      document.getElementById('toasts').appendChild(t);
      setTimeout(() => t.classList.add('show'), 10);
      setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 3800);
    },
    modal(title, html, onMount) {
      const m = document.getElementById('modal');
      m.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-head"><h3>${esc(title)}</h3><button class="icon-btn" data-close aria-label="Close">✕</button></div><div class="modal-body">${html}</div></div>`;
      m.classList.add('open');
      const close = () => { m.classList.remove('open'); m.innerHTML = ''; };
      m.onclick = (e) => { if (e.target === m || e.target.closest('[data-close]')) close(); };
      if (onMount) onMount(m, close);
      const f = m.querySelector('input,select,textarea,button:not([data-close])'); if (f) f.focus();
      return close;
    },
    badge(src) {
      return src === 'Verified' ? '<span class="badge ok" title="Verified by MAO / cooperative officer">✔ Verified Agricultural Data</span>' : '<span class="badge warn" title="Prototype demonstration record">⚠ Test / Mock Data</span>';
    },
    statusPill(st) {
      const cls = { Requested: 'blue', 'Processing / Confirmed': 'amber', 'Ready for Dispatch': 'purple', 'In Transit': 'teal', 'Delivered & Completed': 'green', Cancelled: 'red', Open: 'blue', Fulfilled: 'green', Active: 'green', Pending: 'amber', Inactive: 'red' }[st] || 'gray';
      return `<span class="pill ${cls}">${esc(st)}</span>`;
    },
    icon(c) { return (AM.COMMODITIES[c] || {}).icon || '📦'; },
    roleIcon(r) { return { Farmer: '👨‍🌾', Cooperative: '🤝', Supplier: '🏪', TradingCenter: '🏛️', Buyer: '🛒', Logistics: '🚚', Admin: '🛡️' }[r] || '👤'; },
    bar(pct, cls = '') { const p = Math.max(0, Math.min(100, pct)); return `<div class="bar ${cls}"><span style="width:${p}%"></span></div>`; },
    empty(msg) { return `<div class="empty">🌱 ${esc(msg)}</div>`; },
    productCard(inv, buyerLoc) {
      const s = AM.DB.get(inv.entity_id);
      const d = buyerLoc ? AM.Engines.GIS.haversine(buyerLoc, s) : null;
      const ppk = AM.DB.ppk(inv);
      return `<article class="card product">
        <div class="product-top"><div class="p-icon" aria-hidden="true">${UI.icon(inv.commodity)}</div>
          <div><h4>${esc(inv.commodity)}</h4><div class="muted">Category: ${esc(inv.category)} | Grade: ${esc(inv.grade)}</div></div></div>
        <ul class="facts">
          <li>📦 Available: <b>${inv.unit === 'kg' ? kg(AM.DB.availKg(inv)) : AM.fmt(inv.qty_units) + ' ' + esc(inv.unit) + (inv.unit !== 'bag' ? ' (' + kg(AM.DB.availKg(inv)) + ')' : '')}</b></li>
          <li>📍 ${esc(s.municipality)}, Nueva Vizcaya</li>
          ${d != null ? `<li>📏 Distance: <b>${d.toFixed(1)} km</b></li>` : ''}
          <li>💰 <b>${inv.unit === 'kg' ? peso(ppk, ppk % 1 ? 2 : 0) + ' / kg' : peso(inv.unit_price) + ' / ' + esc(inv.unit)}</b></li>
          <li>🏷️ ${esc(s.organization_name)}</li>
        </ul>
        <div class="card-foot">${UI.badge(s.data_source_type)}<a class="btn sm" href="#/supplier?id=${encodeURIComponent(s.entity_id)}">View Supplier</a></div>
      </article>`;
    },
    /* Leaflet map factory with CARTO Voyager / OSM tiles (GIS Engine) */
    map(el, center, zoom = 10) {
      if (!window.L) { el.innerHTML = '<div class="empty">Map library could not load (offline). Spatial data is still available in lists.</div>'; return null; }
      if (AM._map) { try { AM._map.remove(); } catch (e) { /* noop */ } }
      const m = L.map(el, { zoomControl: true }).setView([center.lat, center.lng], zoom);
      UI.applyTiles(m);
      AM._map = m;
      return m;
    },
    applyTiles(m) {
      const st = AM.DB.data.settings;
      if (m._agTiles) m.removeLayer(m._agTiles);
      const carto = st.tiles === 'carto';
      const url = carto ? 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png' + (st.cartoKey ? '?api_key=' + encodeURIComponent(st.cartoKey) : '') : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
      const layer = L.tileLayer(url, {
        maxZoom: 19, subdomains: carto ? 'abcd' : 'abc',
        attribution: carto ? '&copy; OpenStreetMap contributors &copy; CARTO' : '&copy; OpenStreetMap contributors',
      });
      layer.on('tileload', () => AM.Telemetry.tiles.loaded++);
      layer.on('tileerror', () => AM.Telemetry.tiles.errors++);
      layer.addTo(m);
      m._agTiles = layer;
    },
    pin(role) {
      const color = { Farmer: '#2e7d32', Cooperative: '#1565c0', Supplier: '#6a1b9a', TradingCenter: '#ef6c00', Buyer: '#c62828', Logistics: '#00838f', Admin: '#455a64', user: '#d81b60' }[role] || '#333';
      const emoji = role === 'user' ? '🧍' : UI.roleIcon(role);
      return L.divIcon({ className: 'pin', html: `<div class="pin-b" style="background:${color}">${emoji}</div>`, iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28] });
    },
    popup(s) {
      const inv = AM.DB.inventoryOf(s.entity_id);
      const label = s.account_type === 'TradingCenter' ? 'Landmark / Agri Hub' : AM.ROLE_LABEL[s.account_type];
      return `<div class="popup"><div class="muted">${esc(label)}</div><b>${esc(s.organization_name)}</b><div>Location: ${esc(s.municipality)}, Nueva Vizcaya</div>
        <div>${s.account_type === 'Cooperative' ? s.member_count + ' Members | ' : ''}${s.hub_note ? esc(s.hub_note) : 'Products: ' + esc([...new Set(inv.map((i) => i.commodity))].slice(0, 4).join(', ') || '—')}</div>
        <a href="#/supplier?id=${encodeURIComponent(s.entity_id)}">View profile →</a></div>`;
    },
    download(name, text, type = 'text/csv') {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type }));
      a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    csv(rows) { return rows.map((r) => r.map((v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`).join(',')).join('\n'); },
    errors(list) { return list && list.length ? `<div class="alert error"><b>Please fix:</b><ul>${list.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>` : ''; },
    xai(why) { return `<details class="xai"><summary>🧠 Why this recommendation was generated</summary><ul>${why.map((w) => `<li>${esc(w)}</li>`).join('')}</ul></details>`; },
    muniOptions(sel, all) { return (all ? `<option value="">${esc(all)}</option>` : '') + AM.MUNIS.map((m) => `<option ${m.name === sel ? 'selected' : ''}>${esc(m.name)}</option>`).join(''); },
    commodityOptions(sel, all, noInputs) { return (all ? `<option value="">${esc(all)}</option>` : '') + Object.keys(AM.COMMODITIES).filter((c) => !noInputs || c !== 'Fertilizer').map((c) => `<option ${c === sel ? 'selected' : ''}>${esc(c)}</option>`).join(''); },
  };
  AM.UI = UI;
})();
