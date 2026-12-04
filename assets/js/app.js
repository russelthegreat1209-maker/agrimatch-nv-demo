'use strict';
/* =====================================================================
 * LAYER E — DIGITAL PLATFORM LAYER: router, session, navigation
 * ===================================================================== */
(function () {
  const AM = window.AM;
  const UI = AM.UI;
  AM.Views = {};
  AM.view = (path, def) => { AM.Views[path] = def; };

  /* ---------------- Data Security: authentication & RBAC ---------------- */
  const SKEY = 'agrimatch_session';
  AM.Auth = {
    user() {
      try {
        const s = JSON.parse(sessionStorage.getItem(SKEY));
        if (!s || s.exp < Date.now()) return null;
        const u = AM.DB.get(s.entity_id);
        return u && u.record_status === 'Active' ? u : null;
      } catch (e) { return null; }
    },
    login(email, pw) {
      const u = AM.DB.data.stakeholders.find((s) => s.email.toLowerCase() === String(email).trim().toLowerCase());
      if (!u || u.pw !== AM.hashPw(pw, u.entity_id)) { AM.DB.audit(email, 'login.failed', 'Invalid credentials'); return { ok: false, error: 'Invalid email or password.' }; }
      if (u.record_status === 'Pending') return { ok: false, error: 'Your account is awaiting verification by the MAO / Admin Agent.' };
      if (u.record_status !== 'Active') return { ok: false, error: 'This account is inactive.' };
      sessionStorage.setItem(SKEY, JSON.stringify({ entity_id: u.entity_id, role: u.account_type, muni: u.municipality, exp: Date.now() + 8 * 3600e3 }));
      AM.Telemetry.sessions++;
      AM.DB.audit(u.entity_id, 'login', u.account_type);
      AM.DB.save();
      return { ok: true, user: u };
    },
    logout() { sessionStorage.removeItem(SKEY); },
    home(u) {
      if (!u) return '#/';
      return { Farmer: '#/farmer', Cooperative: '#/cooperative', Supplier: '#/cooperative', TradingCenter: '#/cooperative', Buyer: '#/buyer', Logistics: '#/logistics', Admin: '#/admin' }[u.account_type] || '#/';
    },
    can(roles) { const u = this.user(); return !roles || (u && roles.includes(u.account_type)); },
  };

  /* ---------------- Navigation ---------------- */
  function renderNav() {
    const u = AM.Auth.user();
    const path = location.hash.split('?')[0] || '#/';
    const link = (href, label) => `<a href="${href}" class="${path === href ? 'active' : ''}">${label}</a>`;
    let links = link('#/', 'Home') + link('#/marketplace', 'Marketplace') + link('#/map', 'Map');
    let more = [['#/framework', '🧩 Conceptual Framework'], ['#/market', '📈 Market Intelligence'], ['#/climate', '⛈️ Climate Advisory'], ['#/evaluation', '✅ Evaluation & Feedback'], ['#/sms', '📱 SMS / USSD Gateway'], ['#/about', 'ℹ️ About & Plan'], ['#/accounts', '🔑 Accounts Login Guide']];
    if (u) {
      links += link(AM.Auth.home(u), 'Dashboard') + link('#/orders', 'Orders') + link('#/messages', 'Messages');
      more = [['#/database', '🗄️ Database Records'], ['#/logistics', '🚚 Logistics & Storage'], ['#/buyer', '⭐ Supplier Discovery'], ...more];
      if (u.account_type === 'Admin') more.unshift(['#/admin', '🛡️ Admin Console']);
    } else {
      links += link('#/framework', 'Framework') + link('#/about', 'About');
    }
    const alerts = AM.DB.alertsFor(u).filter((a) => !a.read && a.to !== 'all').length;
    const unreadMsgs = u ? AM.DB.data.messages.filter((m) => m.to === u.entity_id && !m.read).length : 0;
    document.getElementById('nav').innerHTML = `
      <a class="brand" href="#/" aria-label="AgriMatch NV home"><span class="logo">🌾</span><span>AgriMatch <b>NV</b></span></a>
      <button class="icon-btn menu-toggle" aria-label="Menu" onclick="document.body.classList.toggle('nav-open')">☰</button>
      <nav class="links" aria-label="Main">${links}
        <div class="dropdown"><button class="drop-btn">More ▾</button><div class="drop">${more.map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}</div></div>
      </nav>
      <div class="nav-right">
        ${AM.DB.data.settings.mode === 'live' ? '<span class="pill green" title="Only verified records shown">LIVE VERIFIED</span>' : '<span class="pill amber" title="Showing verified and mock/test records">SANDBOX</span>'}
        ${u ? `<a class="icon-btn bell" href="#/messages?tab=alerts" aria-label="Alerts">🔔${alerts + unreadMsgs ? `<i>${alerts + unreadMsgs}</i>` : ''}</a>
        <div class="dropdown user"><button class="drop-btn">${UI.roleIcon(u.account_type)} ${UI.esc(u.organization_name.length > 22 ? u.organization_name.slice(0, 20) + '…' : u.organization_name)} ▾</button>
          <div class="drop right"><div class="drop-info"><b>${UI.esc(u.full_name)}</b><br><span class="muted">${UI.esc(AM.ROLE_LABEL[u.account_type])} · ${UI.esc(u.entity_id)}</span></div>
          <a href="${AM.Auth.home(u)}">My Dashboard</a><a href="#/database?id=${encodeURIComponent(u.entity_id)}">My Database Record</a><a href="#" id="logoutBtn">Logout</a></div></div>`
    : '<a class="btn sm" href="#/login">Login</a>'}
      </div>`;
    const lb = document.getElementById('logoutBtn');
    if (lb) lb.onclick = (e) => { e.preventDefault(); AM.Auth.logout(); UI.toast('Logged out'); location.hash = '#/'; };
  }
  AM.renderNav = renderNav;

  /* ---------------- Router ---------------- */
  function parse() {
    const h = location.hash || '#/';
    const [p, q] = h.slice(1).split('?');
    return { path: p || '/', params: Object.fromEntries(new URLSearchParams(q || '')) };
  }
  function route() {
    document.body.classList.remove('nav-open');
    const { path, params } = parse();
    const v = AM.Views[path] || AM.Views['/404'];
    const el = document.getElementById('app');
    if (AM._map) { try { AM._map.remove(); } catch (e) { /* noop */ } AM._map = null; }
    if (AM._cleanup) { try { AM._cleanup(); } catch (e) { /* noop */ } AM._cleanup = null; }
    if (v.roles && !AM.Auth.can(v.roles)) {
      if (!AM.Auth.user()) { UI.toast('Please log in to continue.', 'warn'); location.hash = '#/login?next=' + encodeURIComponent(location.hash); return; }
      el.innerHTML = `<section class="page"><div class="card"><h2>⛔ Access restricted</h2><p>This workspace is available to: ${v.roles.map((r) => AM.ROLE_LABEL[r]).join(', ')}. Role-based access control (Layer A – Data Security) prevented access.</p><a class="btn" href="${AM.Auth.home(AM.Auth.user())}">Go to my dashboard</a></div></section>`;
      renderNav(); return;
    }
    document.title = (v.title ? v.title + ' · ' : '') + 'AgriMatch NV';
    renderNav();
    const t0 = performance.now();
    try { v.render(el, params); } catch (e) { console.error(e); el.innerHTML = `<section class="page"><div class="alert error">Something went wrong rendering this view: ${UI.esc(e.message)}</div></section>`; }
    AM.Telemetry.timings.unshift({ label: 'View render ' + path, ms: +(performance.now() - t0).toFixed(2), at: Date.now() });
    window.scrollTo(0, 0);
    el.focus({ preventScroll: true });
  }
  AM.refresh = route;

  /* ---------------- Agent activity drawer ---------------- */
  function agentDrawer() {
    const btn = document.getElementById('agentFab');
    const drawer = document.getElementById('agentDrawer');
    const list = drawer.querySelector('.agent-log');
    const count = btn.querySelector('i');
    let n = 0;
    const row = (m) => {
      const meta = AM.AGENT_META[m.from] || { icon: '•', color: '#666' };
      return `<li class="${m.kind}"><span class="a-dot" style="background:${meta.color}">${meta.icon}</span><div><b>${UI.esc(m.from)}</b> → ${UI.esc(m.to)} <code>${UI.esc(m.intent)}</code><div class="muted">${UI.esc(m.summary)}</div></div><time>${new Date(m.ts).toLocaleTimeString()}</time></li>`;
    };
    AM.Agents.on((m) => {
      n++; count.textContent = n; count.style.display = 'grid';
      list.insertAdjacentHTML('afterbegin', row(m));
      while (list.children.length > 120) list.lastChild.remove();
    });
    btn.onclick = () => { drawer.classList.toggle('open'); n = 0; count.style.display = 'none'; };
    drawer.querySelector('[data-close]').onclick = () => drawer.classList.remove('open');
  }

  /* ---------------- Boot ---------------- */
  window.addEventListener('DOMContentLoaded', () => {
    AM.DB.load();
    agentDrawer();
    window.addEventListener('hashchange', route);
    route();
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
    window.addEventListener('online', () => UI.toast('Back online – syncing enabled'));
    window.addEventListener('offline', () => UI.toast('Offline – cached templates & listings remain available', 'warn'));
  });
})();
