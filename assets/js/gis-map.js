/* ==========================================================================
   AGRIMATCH NV — Layer B: GIS Spatial Engine (Leaflet + OpenStreetMap + CARTO)
   Replicates PDF Figure 10 (Municipal Boundaries & Telemetry Card),
   PDF Figure 12 (CARTO Voyager, API Key bar, Radius Filter, NVAT Landmark),
   and AI Studio's Interactive Crop Hubs & Proximity Router.
   ========================================================================== */
'use strict';

window.AgriGIS = (function () {
  let mapInstance = null;
  let tileLayer = null;
  let boundaryLayerGroup = null;
  let markerLayerGroup = null;
  let routeLayerGroup = null;
  let radiusCircle = null;

  let currentStyle = 'carto'; // 'carto' | 'osm' | 'satellite'
  let showBoundaries = true;
  let currentRadiusKm = 999; // 999 = All NV
  let syncSearchQuery = '';
  let syncCategory = 'ALL';
  let syncMuni = 'ALL';
  let syncGrade = 'ALL';
  let syncNearMe = false;
  let activeRoleFilter = 'ALL'; // Interactive legend role filter
  let expandedHubId = null;     // One-at-a-time accordion state for Supplier Hubs list
  let miniMapInstance = null;
  let orderTrackMapInstance = null;
  let selectedMuni = window.AgriStore.MUNICIPALITIES[1]; // Bayombong default for Fig 10 card
  let centerCoords = { lat: 16.4828, lng: 121.1497 }; // Bayombong / Central NV

  const NVAT_HUB = {
    name: 'NV Agricultural Trading Center (NVAT)',
    town: 'Bambang, Nueva Vizcaya',
    lat: 16.3870,
    lng: 121.1080,
    desc: 'Major Agri Hub | Fruits, Vegetables, Grains | 16 Municipalities Consolidated Terminal'
  };

  function initMap(containerId = 'gisMapCanvas') {
    const el = document.getElementById(containerId);
    if (!el) return;

    if (mapInstance) {
      try { mapInstance.remove(); } catch (e) {}
      mapInstance = null;
    }

    if (!window.L) {
      el.innerHTML = `<div style="padding:32px;text-align:center;">Leaflet GIS library is loading... Please check internet connectivity or refresh.</div>`;
      return;
    }

    mapInstance = L.map(el, {
      center: [centerCoords.lat, centerCoords.lng],
      zoom: 10,
      zoomControl: true
    });

    boundaryLayerGroup = L.layerGroup().addTo(mapInstance);
    routeLayerGroup = L.layerGroup().addTo(mapInstance);
    markerLayerGroup = L.layerGroup().addTo(mapInstance);

    applyBaseTiles(currentStyle);
    renderBoundaries();
    renderMarkers();
    renderMuniOverlayCard();
    renderNearbyHubsList();

    setTimeout(() => {
      if (mapInstance) mapInstance.invalidateSize();
    }, 200);
  }

  function applyBaseTiles(style) {
    currentStyle = style;
    if (!mapInstance) return;
    if (tileLayer) {
      mapInstance.removeLayer(tileLayer);
    }

    let url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}';
    let attr = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; CARTO / Esri Topo';

    if (style === 'osm') {
      url = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
      attr = '&copy; OpenStreetMap contributors';
    } else if (style === 'satellite') {
      url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      attr = 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, OpenStreetMap';
    }

    tileLayer = L.tileLayer(url, {
      maxZoom: 19,
      attribution: attr
    }).addTo(mapInstance);
  }

  function renderBoundaries() {
    if (!boundaryLayerGroup) return;
    boundaryLayerGroup.clearLayers();
    if (!showBoundaries) return;

    window.AgriStore.MUNICIPALITIES.forEach((m) => {
      if (!m.poly || !m.poly.length) return;
      const isSel = selectedMuni && selectedMuni.name === m.name;
      const poly = L.polygon(m.poly, {
        color: isSel ? '#15803D' : '#166534',
        weight: isSel ? 2.5 : 1.4,
        fillColor: isSel ? '#22C55E' : '#15803D',
        fillOpacity: isSel ? 0.22 : 0.08,
        smoothFactor: 1.0
      });

      poly.on('click', () => {
        window.AgriAudio.playNav();
        selectedMuni = m;
        renderBoundaries();
        renderMuniOverlayCard();
        drawRouteToNvat(m.lat, m.lng, m.name, m.nvatDriveMins);
        if (mapInstance) {
          mapInstance.fitBounds(poly.getBounds(), { padding: [40, 40], maxZoom: 12 });
        }
      });

      poly.bindTooltip(`
        <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:11.5px;line-height:1.4;padding:2px;">
          <div style="font-weight:800;color:#15803D;font-size:12.5px;">${m.name}</div>
          <div style="color:#4B5563;font-size:11px;">${m.zone} &bull; ${m.areaKm2} km²</div>
          <div style="font-weight:700;color:#111827;margin-top:2px;">Annual Yield: ${m.annualYieldTons.toLocaleString()} Tons/yr</div>
          <div style="color:#15803D;font-size:11px;font-weight:600;">NVAT Corridor: ~${m.nvatDriveMins} mins</div>
        </div>
      `, {
        sticky: true,
        direction: 'top',
        opacity: 0.95
      });

      poly.addTo(boundaryLayerGroup);
    });
  }

  function renderMarkers() {
    if (!markerLayerGroup) return;
    markerLayerGroup.clearLayers();

    if (radiusCircle) {
      mapInstance.removeLayer(radiusCircle);
      radiusCircle = null;
    }

    if (currentRadiusKm < 500) {
      radiusCircle = L.circle([centerCoords.lat, centerCoords.lng], {
        radius: currentRadiusKm * 1000,
        color: '#15803D',
        weight: 1.5,
        fillColor: '#15803D',
        fillOpacity: 0.08
      }).addTo(mapInstance);
    }

    // 1. NVAT Bambang Major Landmark Pin Dot (Color-Coordinated Crimson Red Pulsing Dot)
    const nvatIcon = L.divIcon({
      className: 'nvat-custom-pin',
      html: `<div class="gis-pin-dot gis-pin-nvat" title="NVAT Bambang Trading Hub" style="--pin-color:#DC2626;">
        <span class="gis-pin-pulse"></span>
        <span class="gis-pin-core"></span>
      </div>`,
      iconSize: [26, 26],
      iconAnchor: [13, 13],
      popupAnchor: [0, -14]
    });

    const nvatMarker = L.marker([NVAT_HUB.lat, NVAT_HUB.lng], { icon: nvatIcon }).addTo(markerLayerGroup);
    nvatMarker.bindPopup(`
      <div style="font-family:'Plus Jakarta Sans',sans-serif;min-width:230px;padding:3px;">
        <div style="font-size:10px;font-weight:800;color:#DC2626;text-transform:uppercase;letter-spacing:0.5px;display:flex;align-items:center;gap:5px;">
          <span style="width:8px;height:8px;border-radius:50%;background:#DC2626;display:inline-block;"></span> Provincial Trading Terminal
        </div>
        <div style="font-size:14px;font-weight:800;color:#111827;margin:3px 0 2px;">${NVAT_HUB.name}</div>
        <div style="font-size:11.5px;color:#4B5563;">Bambang, Nueva Vizcaya &bull; 16.3870&deg;N, 121.1080&deg;E</div>
        <div style="font-size:11.5px;color:#1F2937;margin-top:8px;padding:8px 10px;background:#FEF2F2;border:1px solid #FECACA;border-radius:6px;line-height:1.45;">${NVAT_HUB.desc}</div>
      </div>
    `);

    // 2. Stakeholder & Crop Hub Color-Coordinated Pin Dots (Synchronized with Marketplace & Legend)
    const prodFilterEl = document.getElementById('gisProductFilter');
    const prodFilter = syncCategory !== 'ALL' ? syncCategory : (prodFilterEl ? prodFilterEl.value : 'ALL');
    const q = syncSearchQuery.trim().toLowerCase();
    const isFiltering = !!(q || prodFilter !== 'ALL' || syncMuni !== 'ALL' || syncGrade !== 'ALL' || syncNearMe || activeRoleFilter !== 'ALL');
    const activeRadius = syncNearMe ? Math.min(currentRadiusKm, 25) : currentRadiusKm;

    const u = window.AgriStore.state.currentUser;
    const uMuni = u ? window.AgriStore.getMuni(u.town) : null;
    const refLat = (u && u.lat) || (uMuni && uMuni.lat) || centerCoords.lat;
    const refLng = (u && u.lng) || (uMuni && uMuni.lng) || centerCoords.lng;

    const ROLE_PIN_THEMES = {
      Farmer:      { bg: '#16A34A', glow: 'rgba(22,163,74,0.34)',  label: 'Farmer' },
      Supplier:    { bg: '#0284C7', glow: 'rgba(2,132,199,0.34)',  label: 'Supplier' },
      Cooperative: { bg: '#7C3AED', glow: 'rgba(124,58,237,0.34)', label: 'Cooperative' },
      Buyer:       { bg: '#F59E0B', glow: 'rgba(245,158,11,0.36)', label: 'Buyer' },
      Government:  { bg: '#0D9488', glow: 'rgba(13,148,136,0.34)', label: 'Government' }
    };

    const legendCounts = { Farmer: 0, Supplier: 0, Cooperative: 0, Buyer: 0, Government: 0 };
    const coordSlotCounts = new Map();
    window._gisMarkerById = {};
    let shownCount = 0;

    // Render ALL 160+ active stakeholders & users (zero artificial cap) with deterministic spatial spiral spread so pins in the same town never stack invisibly
    window.AgriStore.state.stakeholders.forEach((s) => {
      if (!s || s.role === 'Admin' || s.isBanned) return;
      const muniFallback = window.AgriStore.getMuni(s.town);
      const baseLat = Number(s.lat) || (muniFallback && muniFallback.lat) || 16.4828;
      const baseLng = Number(s.lng) || (muniFallback && muniFallback.lng) || 121.1497;
      const roleKey = ROLE_PIN_THEMES[s.role] ? s.role : 'Farmer';
      const dist = window.AgriStore.haversineKm(refLat, refLng, baseLat, baseLng);
      if (activeRadius < 500 && dist > activeRadius) return;
      if (syncMuni !== 'ALL' && s.town !== syncMuni) return;

      const ownInStock = window.AgriStore.state.crops.filter((c) => c.sellerId === s.id && Number(c.stockKg || 0) > 0);
      const matchingCrops = ownInStock.filter((c) => {
        const matchCat = prodFilter === 'ALL' || c.category === prodFilter;
        const matchMuni = syncMuni === 'ALL' || c.town === syncMuni;
        const matchGrade = syncGrade === 'ALL' || c.grade === syncGrade;
        const matchQ = !q || (c.title || '').toLowerCase().includes(q) || (c.category || '').toLowerCase().includes(q) || (c.town || '').toLowerCase().includes(q) || (s.name || '').toLowerCase().includes(q) || (s.role || '').toLowerCase().includes(q);
        return matchCat && matchMuni && matchGrade && matchQ;
      });

      const matchesUserText = !q || (s.name || '').toLowerCase().includes(q) || (s.role || '').toLowerCase().includes(q) || (s.town || '').toLowerCase().includes(q);
      const hasSearchOrCropFilter = !!(q || prodFilter !== 'ALL' || syncGrade !== 'ALL');
      if (hasSearchOrCropFilter) {
        if (prodFilter !== 'ALL' || syncGrade !== 'ALL') {
          if (matchingCrops.length === 0) return;
        } else if (matchingCrops.length === 0 && !matchesUserText) {
          return;
        }
      }

      legendCounts[roleKey]++;
      if (activeRoleFilter !== 'ALL' && activeRoleFilter !== roleKey) return;
      shownCount++;

      // Deterministic Golden-Angle Spiral spread around shared town center so every single user pin dot is distinct & clickable
      const coordKey = `${baseLat.toFixed(3)},${baseLng.toFixed(3)}`;
      const slotIdx = coordSlotCounts.get(coordKey) || 0;
      coordSlotCounts.set(coordKey, slotIdx + 1);
      let pinLat = baseLat;
      let pinLng = baseLng;
      if (slotIdx > 0) {
        const angle = slotIdx * 2.39996323; // golden angle in radians
        const radiusDeg = 0.0052 * Math.sqrt(slotIdx);
        pinLat = baseLat + Math.sin(angle) * radiusDeg;
        pinLng = baseLng + Math.cos(angle) * radiusDeg * 1.06;
      }

      const topCrop = matchingCrops[0] || ownInStock[0] || null;
      const pinTheme = ROLE_PIN_THEMES[roleKey];
      const safeName = String(s.name || '').replace(/'/g, "\\'");
      const avatarHtml = s.avatarDataUrl
        ? `<img src="${s.avatarDataUrl}" alt="${safeName}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />`
        : `<span>${s.initials || 'NV'}</span>`;

      // Sleek Color-Coordinated Pin Dot (clean glowing circular dot matching Role Legend)
      const icon = L.divIcon({
        className: 'hub-custom-pin',
        html: `<div class="gis-pin-dot" title="${safeName} (${pinTheme.label} · ${s.town || 'NV'})" style="--pin-color:${pinTheme.bg};--pin-glow:${pinTheme.glow};">
          <span class="gis-pin-core"></span>
        </div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
        popupAnchor: [0, -10]
      });

      const m = L.marker([pinLat, pinLng], { icon }).addTo(markerLayerGroup);
      window._gisMarkerById[s.id] = { marker: m, lat: pinLat, lng: pinLng };
      m.bindPopup(`
        <div style="font-family:'Plus Jakarta Sans',sans-serif;min-width:248px;padding:2px;">
          <div onclick="window.AgriApp.openUserProfilePage('${s.id}', '${safeName}')" style="display:flex;align-items:center;gap:9px;cursor:pointer;padding-bottom:8px;border-bottom:1px solid #E5E7EB;margin-bottom:7px;" title="Click to open ${safeName}'s Profile">
            <div style="width:40px;height:40px;border-radius:50%;background:${pinTheme.bg};color:#FFF;font-weight:800;font-size:12px;display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0;border:2px solid #E2E8F0;">
              ${avatarHtml}
            </div>
            <div style="min-width:0;">
              <div style="font-size:10px;font-weight:800;color:${pinTheme.bg};text-transform:uppercase;letter-spacing:0.4px;display:flex;align-items:center;gap:5px;">
                <span style="width:7px;height:7px;border-radius:50%;background:${pinTheme.bg};display:inline-block;"></span> ${pinTheme.label} Account
              </div>
              <div style="font-size:13.5px;font-weight:900;color:#111827;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${s.name} &rarr;</div>
              <div style="font-size:11px;color:#4B5563;">${s.brgy ? 'Brgy. ' + String(s.brgy).replace(/^brgy\.?\s*/i, '') + ', ' : ''}${s.town || 'Nueva Vizcaya'} (${dist.toFixed(1)} km)</div>
            </div>
          </div>
          ${topCrop ? `<div style="font-size:11.5px;background:#F0FDF4;border:1px solid #BBF7D0;color:#166534;padding:6px 9px;border-radius:8px;margin-bottom:8px;"><b>${topCrop.title}</b><br/>${topCrop.stockKg.toLocaleString()} kg available @ <b>₱${topCrop.priceKg}/kg</b></div>` : `<div style="font-size:11px;color:#475569;margin-bottom:8px;">${s.org || 'Verified AgriMatch NV Member'}</div>`}
          <div style="display:flex;flex-direction:column;gap:5px;">
            <button onclick="window.AgriApp.openUserProfilePage('${s.id}', '${safeName}')" style="width:100%;background:${pinTheme.bg};color:#FFF;border:none;padding:7px 10px;border-radius:7px;font-size:11.5px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;">
              ${window.AgriIcons.get('user', 13)} View Profile Account &rarr;
            </button>
            ${topCrop ? `
              <div style="display:flex;gap:5px;">
                <button onclick="window.AgriApp.openSupplyDetailModal('${topCrop.id}')" style="flex:1;background:#FFFFFF;color:#15803D;border:1px solid #15803D;padding:5px 8px;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;">View Produce</button>
                <button onclick="window.AgriGIS.estimateDeliveryToSupplier('${s.id}')" style="flex:1;background:#0F172A;color:#FFF;border:none;padding:5px 8px;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;">ETA &amp; Route</button>
              </div>
            ` : ''}
          </div>
        </div>
      `);
    });

    const legendEl = document.getElementById('gisMapLegendBar');
    if (legendEl) {
      const items = [
        { key: 'ALL', bg: 'linear-gradient(135deg,#16A34A,#0284C7,#7C3AED)', label: 'All Pins', count: Object.values(legendCounts).reduce((a, b) => a + b, 0) },
        ...Object.keys(ROLE_PIN_THEMES).map((k) => ({ key: k, bg: ROLE_PIN_THEMES[k].bg, label: ROLE_PIN_THEMES[k].label, count: legendCounts[k] })),
        { key: 'NVAT', bg: '#DC2626', label: 'NVAT Hub', count: 1 }
      ];
      legendEl.innerHTML = items.map((it) => {
        const isAct = activeRoleFilter === it.key;
        const clickFn = it.key === 'NVAT'
          ? `window.AgriGIS.focusNvatHub()`
          : `window.AgriGIS.toggleRoleFilter('${it.key}')`;
        return `
          <button type="button" onclick="${clickFn}" class="gis-legend-dot-pill ${isAct ? 'active' : ''}" title="Filter map pins by ${it.label}">
            <span class="gis-legend-dot" style="background:${it.bg};"></span>
            <span>${it.label}</span>
            <span class="gis-legend-cnt">(${it.count})</span>
          </button>
        `;
      }).join('');
    }

    const countEl = document.getElementById('gisHubCountLabel');
    if (countEl) {
      countEl.textContent = isFiltering ? `Filtered Pins (${shownCount})` : `Pin Dots (${shownCount})`;
    }
  }

  /* Municipal Telemetry Overlay Card (Exact Match to PDF Figure 10) */
  function renderMuniOverlayCard() {
    const box = document.getElementById('gisMuniOverlayCard');
    if (!box || !selectedMuni) return;
    const m = selectedMuni;
    box.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
        <span style="font-size:0.68rem;font-weight:800;background:rgba(255,255,255,0.15);color:#F0FDF4;padding:2px 8px;border-radius:999px;text-transform:uppercase;letter-spacing:0.5px;">${m.zone}</span>
        <button onclick="document.getElementById('gisMuniOverlayCard').style.display='none'" style="color:#FFF;font-size:0.85rem;background:transparent;border:none;cursor:pointer;">✕</button>
      </div>
      <div style="font-size:1.15rem;font-weight:800;color:#FFFFFF;letter-spacing:-0.2px;">${m.name}</div>
      <div style="font-size:0.75rem;color:#D1D5DB;margin-bottom:10px;">${m.elev}m Elevation &bull; ${m.areaKm2} km² &bull; ${m.lat.toFixed(4)}&deg;N, ${m.lng.toFixed(4)}&deg;E</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
        <div style="background:rgba(255,255,255,0.08);padding:7px 9px;border-radius:8px;border:1px solid rgba(255,255,255,0.1);">
          <div style="font-size:0.66rem;color:#9CA3AF;font-weight:600;">Registered Farmers</div>
          <div style="font-size:0.95rem;font-weight:800;color:#FFF;">${m.farmers.toLocaleString()}</div>
        </div>
        <div style="background:rgba(255,255,255,0.08);padding:7px 9px;border-radius:8px;border:1px solid rgba(255,255,255,0.1);">
          <div style="font-size:0.66rem;color:#9CA3AF;font-weight:600;">Primary Crops</div>
          <div style="font-size:0.95rem;font-weight:800;color:#FFF;">${m.cropsCount} Commodities</div>
        </div>
        <div style="background:rgba(255,255,255,0.08);padding:7px 9px;border-radius:8px;border:1px solid rgba(255,255,255,0.1);">
          <div style="font-size:0.66rem;color:#9CA3AF;font-weight:600;">Annual Output</div>
          <div style="font-size:0.95rem;font-weight:800;color:#FFF;">${m.annualYieldTons.toLocaleString()} Tons</div>
        </div>
        <div style="background:rgba(255,255,255,0.08);padding:7px 9px;border-radius:8px;border:1px solid rgba(255,255,255,0.1);">
          <div style="font-size:0.66rem;color:#9CA3AF;font-weight:600;">Transit to NVAT</div>
          <div style="font-size:0.95rem;font-weight:800;color:#86EFAC;">${m.nvatDriveMins} mins</div>
        </div>
      </div>
      <div style="display:flex;gap:6px;">
        <button class="btn btn-primary" style="flex:1;padding:7px 12px;font-size:0.78rem;background:#15803D;color:#FFF;border:none;border-radius:6px;font-weight:700;cursor:pointer;" onclick="window.AgriGIS.drawRouteToNvat(${m.lat}, ${m.lng}, '${m.name}', ${m.nvatDriveMins})">Dispatch Route</button>
        <button class="btn-icon" style="width:32px;height:32px;background:rgba(255,255,255,0.12);color:#FFF;border:1px solid rgba(255,255,255,0.15);border-radius:6px;cursor:pointer;" onclick="window.AgriAudio.speak('${m.name} municipality has ${m.farmers} farmers, ${m.annualYieldTons} tons annual yield, and is ${m.nvatDriveMins} minutes drive to NVAT Bambang.', true)" title="Listen to summary">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
        </button>
      </div>
    `;
    box.style.display = 'block';
  }

  function toggleRoleFilter(roleKey) {
    activeRoleFilter = (activeRoleFilter === roleKey) ? 'ALL' : roleKey;
    if (window.AgriAudio && window.AgriAudio.playTap) window.AgriAudio.playTap();
    renderMarkers();
    renderNearbyHubsList();
  }

  function focusNvatHub() {
    if (window.AgriAudio && window.AgriAudio.playNav) window.AgriAudio.playNav();
    if (mapInstance) mapInstance.setView([NVAT_HUB.lat, NVAT_HUB.lng], 13);
  }

  function toggleHubRow(stakeholderId) {
    expandedHubId = (expandedHubId === stakeholderId) ? null : stakeholderId;
    if (window.AgriAudio && window.AgriAudio.playTap) window.AgriAudio.playTap();
    renderNearbyHubsList();
    if (expandedHubId) {
      focusHub(stakeholderId);
    }
  }

  function renderNearbyHubsList() {
    const listEl = document.getElementById('gisNearbyHubsList');
    if (!listEl) return;

    const ROLE_COLORS = {
      Farmer: '#16A34A',
      Supplier: '#0284C7',
      Cooperative: '#7C3AED',
      Buyer: '#F59E0B',
      Government: '#0D9488'
    };

    const q = syncSearchQuery.trim().toLowerCase();
    const isFiltering = !!(q || syncCategory !== 'ALL' || syncMuni !== 'ALL' || activeRoleFilter !== 'ALL');

    const items = window.AgriStore.state.stakeholders
      .filter((s) => s && s.role !== 'Admin' && !s.isBanned)
      .filter((s) => activeRoleFilter === 'ALL' ? true : s.role === activeRoleFilter)
      .filter((s) => syncMuni === 'ALL' || s.town === syncMuni)
      .map((s) => {
        const muniFallback = window.AgriStore.getMuni(s.town);
        const sLat = Number(s.lat) || (muniFallback && muniFallback.lat) || 16.4828;
        const sLng = Number(s.lng) || (muniFallback && muniFallback.lng) || 121.1497;
        const dist = window.AgriStore.haversineKm(centerCoords.lat, centerCoords.lng, sLat, sLng);
        const ownInStock = window.AgriStore.state.crops.filter((c) => c.sellerId === s.id && Number(c.stockKg || 0) > 0);
        const matched = ownInStock.filter((c) => {
          const matchCat = syncCategory === 'ALL' || c.category === syncCategory;
          const matchQ = !q || (c.title || '').toLowerCase().includes(q) || (c.category || '').toLowerCase().includes(q) || (c.town || '').toLowerCase().includes(q) || (s.name || '').toLowerCase().includes(q) || (s.role || '').toLowerCase().includes(q);
          return matchCat && matchQ;
        });
        const matchesSelf = !q || (s.name || '').toLowerCase().includes(q) || (s.role || '').toLowerCase().includes(q) || (s.town || '').toLowerCase().includes(q);
        return { s, dist, crops: matched.length ? matched : ownInStock, crop: matched[0] || ownInStock[0] || null, hasMatch: matched.length > 0 || (syncCategory === 'ALL' && matchesSelf) };
      })
      .filter((x) => (currentRadiusKm >= 500 || x.dist <= currentRadiusKm) && (!isFiltering || x.hasMatch))
      .sort((a, b) => {
        // Prioritize accounts with active commodities first, then by distance
        const aHas = a.crops.length > 0 ? 0 : 1;
        const bHas = b.crops.length > 0 ? 0 : 1;
        if (aHas !== bHas) return aHas - bHas;
        return a.dist - b.dist;
      });

    listEl.innerHTML = items.length === 0
      ? `<div style="padding:18px;text-align:center;font-size:0.78rem;color:var(--text-muted);">Walang nakitang farmer o supplier sa filter na ito.</div>`
      : items.map(({ s, dist, crops, crop }) => {
        const isExp = expandedHubId === s.id;
        const dotColor = ROLE_COLORS[s.role] || '#16A34A';
        const safeName = String(s.name || '').replace(/'/g, "\\'");
        const mainCropTitle = crop ? (crop.title || crop.name || 'Produce') : (s.specialty || 'Fresh Produce');
        return `
          <div class="hub-acc-item ${isExp ? 'expanded' : ''}" style="border-left:3px solid ${dotColor};">
            <!-- Compact Collapsed Header: Color Dot + Name & Commodity -->
            <button type="button" class="hub-acc-trigger" onclick="window.AgriGIS.toggleHubRow('${s.id}')" aria-expanded="${isExp}">
              <span class="gis-legend-dot" style="background:${dotColor};flex-shrink:0;"></span>
              <div style="min-width:0;flex:1;text-align:left;">
                <div style="font-weight:800;font-size:0.81rem;color:var(--text-main);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${s.name}</div>
                <div style="font-size:0.71rem;color:var(--text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                  <b style="color:${dotColor};">${mainCropTitle}</b>${crop ? ` &bull; ₱${crop.priceKg}/kg` : ''}
                </div>
              </div>
              <div style="text-align:right;flex-shrink:0;display:flex;align-items:center;gap:6px;">
                <span style="font-size:0.68rem;font-weight:800;color:var(--text-muted);">${dist < 0.5 ? '0.2 km' : dist.toFixed(1) + ' km'}</span>
                <span class="acc-chevron ${isExp ? 'open' : ''}">&#9662;</span>
              </div>
            </button>

            <!-- Expanded Details (Only 1 open at a time) -->
            ${isExp ? `
              <div class="hub-acc-body animate-fade-up">
                <div style="font-size:0.7rem;color:var(--text-muted);margin-bottom:6px;display:flex;align-items:center;justify-content:space-between;">
                  <span><b style="color:${dotColor};">${s.role}</b> &bull; ${s.town}, NV</span>
                  <span>${crops.length} active ${crops.length === 1 ? 'lot' : 'lots'}</span>
                </div>
                ${crops.length ? `
                  <div style="display:flex;flex-direction:column;gap:4px;margin-bottom:8px;">
                    ${crops.slice(0, 4).map((cr) => `
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 8px;border-radius:8px;background:var(--bg-surface);border:1px solid var(--border-color);font-size:0.72rem;cursor:pointer;" onclick="window.AgriApp.openSupplyDetailModal('${cr.id}')">
                        <span style="font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${cr.title || cr.name}</span>
                        <span style="font-weight:800;color:#15803D;white-space:nowrap;">₱${cr.priceKg}/kg · ${Number(cr.stockKg || 0).toLocaleString()}kg</span>
                      </div>
                    `).join('')}
                  </div>
                ` : ''}
                <div style="display:flex;gap:6px;">
                  <button type="button" class="btn btn-primary" style="flex:1;padding:5px 8px;font-size:0.7rem;background:${dotColor};border-color:${dotColor};" onclick="window.AgriApp.openUserProfilePage('${s.id}', '${safeName}')">
                    View Profile &rarr;
                  </button>
                  <button type="button" class="btn btn-outline" style="flex:1;padding:5px 8px;font-size:0.7rem;" onclick="window.AgriGIS.estimateDeliveryToSupplier('${s.id}')">
                    ETA &amp; Route
                  </button>
                </div>
              </div>
            ` : ''}
          </div>
        `;
      }).join('');
  }

  function drawRouteToNvat(fromLat, fromLng, fromLabel, mins) {
    if (!routeLayerGroup || !mapInstance) return;
    routeLayerGroup.clearLayers();

    const midLat = (fromLat + NVAT_HUB.lat) / 2 + 0.012;
    const midLng = (fromLng + NVAT_HUB.lng) / 2 - 0.008;
    const latlngs = [
      [fromLat, fromLng],
      [midLat, midLng],
      [NVAT_HUB.lat, NVAT_HUB.lng]
    ];

    const line = L.polyline(latlngs, {
      color: '#15803D',
      weight: 4,
      opacity: 0.95,
      dashArray: '8, 6'
    }).addTo(routeLayerGroup);

    const distKm = window.AgriStore.haversineKm(fromLat, fromLng, NVAT_HUB.lat, NVAT_HUB.lng) * 1.25;
    line.bindPopup(`
      <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:12px;line-height:1.45;padding:2px;">
        <div style="font-size:10px;font-weight:800;color:#15803D;text-transform:uppercase;letter-spacing:0.5px;">Logistics Route</div>
        <div style="font-weight:800;color:#111827;font-size:13px;margin:2px 0 4px;">${fromLabel} &rarr; NVAT Bambang</div>
        <div style="color:#374151;">Road Distance: <b>${distKm.toFixed(1)} km</b> &bull; Transit: <b>~${mins || Math.round(distKm * 1.6)} mins</b></div>
        <div style="font-size:11px;color:#6B7280;margin-top:2px;">Corridor: AH26 Pan-Philippine Highway</div>
      </div>
    `).openPopup();

    mapInstance.fitBounds(line.getBounds(), { padding: [50, 50] });
    window.AgriAudio.playOrder();
  }

  function focusHub(stakeholderId) {
    const s = window.AgriStore.state.stakeholders.find((x) => x.id === stakeholderId);
    if (!s || !mapInstance) return;
    const muni = window.AgriStore.getMuni(s.town);
    selectedMuni = muni;
    renderMuniOverlayCard();
    const rec = window._gisMarkerById && window._gisMarkerById[stakeholderId];
    const targetLat = rec ? rec.lat : (Number(s.lat) || (muni && muni.lat) || 16.4828);
    const targetLng = rec ? rec.lng : (Number(s.lng) || (muni && muni.lng) || 121.1497);
    mapInstance.setView([targetLat, targetLng], 12, { animate: true });
    if (rec && rec.marker && rec.marker.openPopup) {
      rec.marker.openPopup();
    } else {
      drawRouteToNvat(targetLat, targetLng, s.name, muni ? muni.nvatDriveMins : 25);
    }
  }

  function setRadius(km) {
    currentRadiusKm = km;
    window.AgriAudio.playNav();
    renderMarkers();
    renderNearbyHubsList();
  }

  function setMapStyle(style) {
    window.AgriAudio.playNav();
    applyBaseTiles(style);
  }

  function toggleBoundaries() {
    showBoundaries = !showBoundaries;
    window.AgriAudio.playTap();
    renderBoundaries();
    return showBoundaries;
  }

  function useMyGps() {
    window.AgriAudio.playAgriBee();
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          // If user is inside Nueva Vizcaya bounds, center on their real GPS; otherwise center on Bayombong NV
          if (latitude >= 15.8 && latitude <= 16.8 && longitude >= 120.7 && longitude <= 121.6) {
            centerCoords = { lat: latitude, lng: longitude };
          } else {
            centerCoords = { lat: 16.4828, lng: 121.1497 };
          }
          if (mapInstance) mapInstance.setView([centerCoords.lat, centerCoords.lng], 12);
          renderMarkers();
          renderNearbyHubsList();
        },
        () => {
          centerCoords = { lat: 16.4828, lng: 121.1497 };
          if (mapInstance) mapInstance.setView([centerCoords.lat, centerCoords.lng], 11);
          renderMarkers();
        }
      );
    }
  }

  function setSearchFilter(query, category, muni, grade, nearMe) {
    syncSearchQuery = String(query || '');
    syncCategory = category || 'ALL';
    if (muni !== undefined) syncMuni = muni || 'ALL';
    if (grade !== undefined) syncGrade = grade || 'ALL';
    if (nearMe !== undefined) syncNearMe = !!nearMe;
    if (mapInstance) {
      if (syncMuni && syncMuni !== 'ALL') {
        const targetM = window.AgriStore.getMuni(syncMuni);
        if (targetM) {
          selectedMuni = targetM;
          renderBoundaries();
          renderMuniOverlayCard();
        }
      }
      renderMarkers();
      renderNearbyHubsList();
    }
  }

  function initMiniSupplyMap(containerId, crop, seller) {
    const el = document.getElementById(containerId);
    if (!el || !window.L) return;
    if (miniMapInstance) {
      try { miniMapInstance.remove(); } catch (e) {}
      miniMapInstance = null;
    }
    const muni = window.AgriStore.getMuni(crop.town);
    const lat = (seller && seller.lat) || (muni && muni.lat) || 16.4828;
    const lng = (seller && seller.lng) || (muni && muni.lng) || 121.1497;

    miniMapInstance = L.map(el, { center: [lat, lng], zoom: 12, zoomControl: true });
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap &amp; Esri'
    }).addTo(miniMapInstance);

    const pin = L.divIcon({
      className: 'mini-supply-pin',
      html: `<div style="background:#16A34A;color:#FFF;font-weight:800;font-size:11px;padding:4px 10px;border-radius:999px;border:2px solid #FFF;box-shadow:0 3px 10px rgba(0,0,0,0.35);white-space:nowrap;">📍 ${crop.sellerName}</div>`,
      iconSize: [140, 26],
      iconAnchor: [70, 13]
    });
    L.marker([lat, lng], { icon: pin }).addTo(miniMapInstance)
      .bindPopup(`<b>${crop.sellerName}</b><br/>${crop.town}, Brgy. ${crop.brgy}<br/>${crop.title} (₱${crop.priceKg}/kg)`).openPopup();

    setTimeout(() => { if (miniMapInstance) miniMapInstance.invalidateSize(); }, 180);
  }

  /**
   * AI-powered delivery estimation between Buyer/User Location and Supplier Hub/Farm
   */
  function estimateDeliveryToSupplier(supplierId) {
    const s = window.AgriStore.state.stakeholders.find((x) => x.id === supplierId);
    if (!s || !mapInstance) return;

    window.AgriAudio.playAgriBee();

    // 1. Origin: User's location (centerCoords, default Bayombong or real GPS)
    const originLat = centerCoords.lat;
    const originLng = centerCoords.lng;
    const originName = (originLat === 16.4828 && originLng === 121.1497) ? 'Bayombong Hub (You)' : 'Your GPS Location (You)';

    // 2. Destination: Supplier Farm / Hub
    const destLat = s.lat;
    const destLng = s.lng;
    const destName = `${s.name} (${s.town})`;

    // 3. Realistic road distance calculation with Nueva Vizcaya terrain factor (upland tortuosity)
    const straightDist = window.AgriStore.haversineKm(originLat, originLng, destLat, destLng);
    const isUpland = ['Kayapa', 'Ambaguio', 'Kasibu', 'Alfonso Castañeda', 'Santa Fe'].includes(s.town);
    const tortuosity = isUpland ? 1.38 : 1.25;
    const roadDistKm = Math.max(1.5, +(straightDist * tortuosity).toFixed(1));

    // 4. Agricultural hauling vehicle speed (upland mountain roads vs valley corridor AH26)
    const avgSpeed = isUpland ? 32 : 48; // km/h
    const mountainDelayMins = isUpland ? 10 : 3;
    const etaMins = Math.max(12, Math.round((roadDistKm / avgSpeed) * 60 + mountainDelayMins));

    // 5. Draw route on map
    if (routeLayerGroup) {
      routeLayerGroup.clearLayers();

      // Custom User/Origin Marker Pin
      const userPin = L.divIcon({
        className: 'user-route-pin',
        html: `<div style="background:#0F172A;color:#FFFFFF;font-weight:800;font-size:10.5px;padding:3px 9px;border-radius:999px;border:2px solid #FFFFFF;box-shadow:0 3px 10px rgba(0,0,0,0.3);white-space:nowrap;display:inline-flex;align-items:center;gap:4px;">
          <span style="width:6px;height:6px;border-radius:50%;background:#38BDF8;"></span>
          ${originName.split(' ')[0]} (You)
        </div>`,
        iconSize: [110, 24],
        iconAnchor: [55, 12]
      });
      L.marker([originLat, originLng], { icon: userPin }).addTo(routeLayerGroup);

      // Curved intermediate waypoint for realistic mountain pass curvature
      const midLat = (originLat + destLat) / 2 + (isUpland ? 0.015 : 0.008);
      const midLng = (originLng + destLng) / 2 - (isUpland ? 0.012 : 0.006);
      const routeCoords = [
        [originLat, originLng],
        [midLat, midLng],
        [destLat, destLng]
      ];

      const line = L.polyline(routeCoords, {
        color: '#15803D',
        weight: 5,
        opacity: 0.95,
        dashArray: '8, 6'
      }).addTo(routeLayerGroup);

      mapInstance.fitBounds(line.getBounds(), { padding: [60, 60], maxZoom: 13 });
    }

    // 6. Display AI Logistics & Delivery Card (and hide muni card to prevent overlap)
    const muniCard = document.getElementById('gisMuniOverlayCard');
    if (muniCard) muniCard.style.display = 'none';

    const resultCard = document.getElementById('gisDeliveryResultCard');
    const corridorText = isUpland
      ? `Benguet–Nueva Vizcaya Road / Mountain Pass (Terrain Grade: 4.8%)`
      : `AH26 Pan-Philippine Highway / Valley Transit Corridor`;

    const advisoryText = `Clear road conditions. Recommended early-morning dispatch (5:00 AM - 8:30 AM) to maintain post-harvest freshness.`;

    if (resultCard) {
      resultCard.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
          <div style="display:flex;align-items:center;gap:6px;">
            <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#22C55E;"></span>
            <span style="font-size:0.72rem;font-weight:800;color:#15803D;text-transform:uppercase;letter-spacing:0.5px;">AgriBee AI &bull; Delivery Route Telemetry</span>
          </div>
          <button onclick="document.getElementById('gisDeliveryResultCard').style.display='none'" style="background:transparent;border:none;color:#64748B;font-size:0.85rem;cursor:pointer;">✕</button>
        </div>
        <div style="font-size:1.1rem;font-weight:800;color:#0F172A;margin-bottom:2px;">
          Estimated Delivery: <span style="color:#15803D;">~${etaMins} mins</span>
        </div>
        <div style="font-size:0.76rem;color:#475569;margin-bottom:10px;">
          Distance: <b>${roadDistKm} km</b> &bull; From: <b>${originName}</b> &rarr; <b>${destName}</b>
        </div>
        <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:8px 10px;margin-bottom:10px;font-size:0.75rem;color:#334155;line-height:1.4;">
          <div><b>Corridor:</b> ${corridorText}</div>
          <div style="margin-top:2px;"><b>AI Advisory:</b> ${advisoryText}</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn btn-primary" style="flex:1;padding:6px 10px;font-size:0.75rem;background:#15803D;" onclick="window.AgriApp.filterBySeller('${s.id}', '${s.name}')">
            View All Crops (${s.name.split(' ')[0]})
          </button>
          <button class="btn btn-outline" style="padding:6px 10px;font-size:0.75rem;" onclick="window.AgriAudio.speak('Estimated delivery time from ${s.name} in ${s.town} is approximately ${etaMins} minutes covering ${roadDistKm} kilometers.', true)">
            Listen
          </button>
        </div>
      `;
      resultCard.style.display = 'block';
    }

    // Voice announcement
    window.AgriAudio.speak(`Estimated delivery time from ${s.name} in ${s.town} is approximately ${etaMins} minutes covering ${roadDistKm} kilometers.`, false);
  }

  function estimateDeliveryForCrop(cropId) {
    const c = window.AgriStore.state.crops.find((x) => x.id === cropId);
    if (!c) return;
    const s = window.AgriStore.state.stakeholders.find((x) => x.id === c.sellerId);
    const sellerLat = (s && s.lat) || 16.4828;
    const sellerLng = (s && s.lng) || 121.1497;
    const sellerName = (s && s.name) || c.sellerName;

    const originLat = centerCoords.lat;
    const originLng = centerCoords.lng;
    const originName = (originLat === 16.4828 && originLng === 121.1497) ? 'Bayombong Hub' : 'Your GPS Location';

    const straightDist = window.AgriStore.haversineKm(originLat, originLng, sellerLat, sellerLng);
    const isUpland = ['Kayapa', 'Ambaguio', 'Kasibu', 'Alfonso Castañeda', 'Santa Fe'].includes(c.town);
    const tortuosity = isUpland ? 1.38 : 1.25;
    const roadDistKm = Math.max(1.5, +(straightDist * tortuosity).toFixed(1));
    const avgSpeed = isUpland ? 32 : 48;
    const etaMins = Math.max(12, Math.round((roadDistKm / avgSpeed) * 60 + (isUpland ? 10 : 3)));

    window.AgriAudio.playAgriBee();

    if (miniMapInstance) {
      const userPin = L.divIcon({
        className: 'mini-user-pin',
        html: `<div style="background:#0F172A;color:#FFF;font-weight:800;font-size:10px;padding:3px 8px;border-radius:999px;border:1.5px solid #FFF;white-space:nowrap;">You</div>`,
        iconSize: [40, 20],
        iconAnchor: [20, 10]
      });
      L.marker([originLat, originLng], { icon: userPin }).addTo(miniMapInstance);

      const midLat = (originLat + sellerLat) / 2 + 0.01;
      const midLng = (originLng + sellerLng) / 2 - 0.008;
      const latlngs = [[originLat, originLng], [midLat, midLng], [sellerLat, sellerLng]];
      const line = L.polyline(latlngs, {
        color: '#15803D',
        weight: 4,
        opacity: 0.95,
        dashArray: '6, 6'
      }).addTo(miniMapInstance);

      miniMapInstance.fitBounds(line.getBounds(), { padding: [30, 30] });
    }

    const box = document.getElementById('miniDeliveryResultBox');
    if (box) {
      box.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:800;color:#15803D;font-size:0.86rem;">
              Estimated Delivery Time: ~${etaMins} mins (${roadDistKm} km)
            </div>
            <div style="font-size:0.74rem;color:#475569;margin-top:2px;">
              Route: <b>${c.town}</b> &rarr; <b>${originName}</b> via AH26 Corridor
            </div>
          </div>
          <button class="btn btn-outline" style="padding:4px 8px;font-size:0.72rem;" onclick="window.AgriAudio.speak('Estimated delivery time is ${etaMins} minutes covering ${roadDistKm} kilometers.', true)">
            Listen
          </button>
        </div>
      `;
      box.style.display = 'block';
    }

    window.AgriAudio.speak(`AgriBee AI calculated delivery route: estimated transit is ${etaMins} minutes for ${roadDistKm} kilometers.`, false);
  }

  /**
   * Shopee-Style Live Order Tracking Map (Origin Farm -> Provincial Corridor -> Buyer Drop-Off)
   */
  function initOrderTrackingMap(containerId, order) {
    const el = document.getElementById(containerId);
    if (!el || !order || !el.isConnected) return;

    if (orderTrackMapInstance) {
      try {
        orderTrackMapInstance.stop();
        orderTrackMapInstance.remove();
      } catch (e) {}
      orderTrackMapInstance = null;
    }
    if (el._leaflet_id) {
      el._leaflet_id = null;
    }

    const st = window.AgriStore.state;
    const seller = (st.stakeholders || []).find((s) => s.id === order.sellerId);
    const buyer = (st.stakeholders || []).find((s) => s.id === order.buyerId);
    const sellerMuni = window.AgriStore.getMuni(order.sellerTown || (seller && seller.town) || 'Kayapa');

    const originLat = (seller && seller.lat) || (sellerMuni && sellerMuni.lat) || 16.3590;
    const originLng = (seller && seller.lng) || (sellerMuni && sellerMuni.lng) || 120.8850;

    const dropStr = String(order.dropoff || '').toLowerCase();
    let destLat = NVAT_HUB.lat;
    let destLng = NVAT_HUB.lng;
    let destShort = 'NVAT Bambang';
    if (dropStr.includes('bayombong')) {
      destLat = 16.4828; destLng = 121.1497; destShort = 'Bayombong Hub';
    } else if (dropStr.includes('solano')) {
      destLat = 16.5196; destLng = 121.1810; destShort = 'Solano Depot';
    } else if (dropStr.includes('aritao')) {
      destLat = 16.2970; destLng = 121.0330; destShort = 'Aritao Hub';
    } else if (!dropStr.includes('nvat') && !dropStr.includes('bambang') && buyer && buyer.lat && buyer.lng) {
      destLat = buyer.lat; destLng = buyer.lng; destShort = `${buyer.town} Drop-Off`;
    }

    if (Math.abs(originLat - destLat) < 0.008 && Math.abs(originLng - destLng) < 0.008) {
      destLat += 0.032;
      destLng += 0.028;
    }

    const stage = Math.max(0, Math.min(4, Number(order.trackStage != null ? order.trackStage : 0)));
    const progressByStage = [0.06, 0.24, 0.66, 0.94, 1.0];
    const prog = progressByStage[stage] !== undefined ? progressByStage[stage] : 0.06;
    const curLoc = order.currentLocation;
    const hasCustomCur = !!(curLoc && typeof curLoc.lat === 'number' && typeof curLoc.lng === 'number' && !isNaN(curLoc.lat) && !isNaN(curLoc.lng) && stage < 4);

    // Fallback smooth route points (Origin -> Current -> Destination)
    const curvePts = [];
    const STEPS = 28;
    if (hasCustomCur) {
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        curvePts.push([originLat + (curLoc.lat - originLat) * t, originLng + (curLoc.lng - originLng) * t]);
      }
      for (let i = 1; i <= 14; i++) {
        const t = i / 14;
        curvePts.push([curLoc.lat + (destLat - curLoc.lat) * t, curLoc.lng + (destLng - curLoc.lng) * t]);
      }
    } else {
      const ctrlLat = (originLat + destLat) / 2 + 0.024;
      const ctrlLng = (originLng + destLng) / 2 - 0.018;
      for (let i = 0; i <= STEPS; i++) {
        const t = i / STEPS;
        const u = 1 - t;
        const lat = u * u * originLat + 2 * u * t * ctrlLat + t * t * destLat;
        const lng = u * u * originLng + 2 * u * t * ctrlLng + t * t * destLng;
        curvePts.push([lat, lng]);
      }
    }

    const activeIdx = hasCustomCur ? 14 : Math.min(STEPS, Math.max(0, Math.round(prog * STEPS)));
    const traveledPts = curvePts.slice(0, activeIdx + 1);
    const remainingPts = curvePts.slice(activeIdx);
    const truckPos = hasCustomCur ? [curLoc.lat, curLoc.lng] : curvePts[activeIdx];

    const straightKm = window.AgriStore.haversineKm(originLat, originLng, destLat, destLng);
    const totalRoadKm = Math.max(2.4, +(straightKm * 1.32).toFixed(1));
    const remStraightKm = window.AgriStore.haversineKm(truckPos[0], truckPos[1], destLat, destLng);
    const remainingKm = stage >= 4 ? 0 : Math.max(0.5, +(remStraightKm * 1.28).toFixed(1));
    const remEtaMins = stage >= 4 ? 0 : (stage === 3 ? 2 : Math.max(4, Math.round((remainingKm / 38) * 60 + 3)));

    const metaEl = document.getElementById('trkRouteMeta_' + order.id);
    if (metaEl) {
      metaEl.textContent = stage >= 4 ? `${totalRoadKm} km · Delivered` : `${remainingKm} km left · ~${remEtaMins}m`;
    }

    if (!window.L) {
      el.innerHTML = `
        <div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(135deg,#ECFDF5,#F8FAFC);padding:16px;text-align:center;">
          <div style="font-weight:900;color:#15803D;font-size:0.95rem;">Live GPS Route: ${order.sellerTown || 'Farm Hub'} &rarr; ${destShort}</div>
          <div style="font-size:0.78rem;color:#475569;margin-top:4px;">Distance: ${totalRoadKm} km &bull; ${stage >= 4 ? 'Delivered' : `ETA ~${remEtaMins} mins`}</div>
        </div>
      `;
      return;
    }

    el.innerHTML = '';
    orderTrackMapInstance = L.map(el, {
      center: truckPos,
      zoom: 11,
      zoomControl: true,
      scrollWheelZoom: false,
      zoomAnimation: false
    });
    const activeMap = orderTrackMapInstance;

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap &amp; Esri'
    }).addTo(activeMap);

    // Remaining route leg (dashed Google-style blue)
    let remLine = L.polyline(remainingPts.length > 1 ? remainingPts : curvePts, {
      color: '#2563EB',
      weight: 4,
      opacity: 0.72,
      dashArray: '7, 7'
    }).addTo(activeMap);

    // Completed corridor path (solid emerald)
    let doneLine = null;
    if (traveledPts.length > 1) {
      doneLine = L.polyline(traveledPts, {
        color: '#15803D',
        weight: 6,
        opacity: 0.96
      }).addTo(activeMap);
    }

    // Pin 1: Beginning / Origin Farm Pin
    const farmPin = L.divIcon({
      className: 'trk-map-pin-origin',
      html: `<div style="background:#0F172A;color:#FFF;font-weight:800;font-size:10.5px;padding:4px 10px;border-radius:999px;border:2px solid #FFF;box-shadow:0 3px 10px rgba(0,0,0,0.28);white-space:nowrap;display:inline-flex;align-items:center;gap:5px;">
        <span style="width:6px;height:6px;border-radius:50%;background:#86EFAC;"></span>
        <span>Start: ${order.sellerTown || 'Farm'}</span>
      </div>`,
      iconSize: [122, 24],
      iconAnchor: [61, 24]
    });
    L.marker([originLat, originLng], { icon: farmPin }).addTo(activeMap)
      .bindPopup(`<b>1. Origin Farm</b><br/>${order.sellerName} (${order.sellerTown || 'NV'})`);

    // Pin 3: Final Destination Drop-Off Pin
    const destPin = L.divIcon({
      className: 'trk-map-pin-dest',
      html: `<div style="background:#15803D;color:#FFF;font-weight:800;font-size:10.5px;padding:4px 10px;border-radius:999px;border:2px solid #FFF;box-shadow:0 3px 10px rgba(21,128,61,0.35);white-space:nowrap;display:inline-flex;align-items:center;gap:5px;">
        ${window.AgriIcons.get('mapPin', 12)}
        <span>End: ${destShort}</span>
      </div>`,
      iconSize: [132, 24],
      iconAnchor: [66, 24]
    });
    L.marker([destLat, destLng], { icon: destPin }).addTo(activeMap)
      .bindPopup(`<b>3. Final Destination</b><br/>${order.dropoff || destShort}`);

    // Pin 2: Live Current Location / Hauler Beacon Marker
    const badgeIcon = stage >= 4
      ? window.AgriIcons.get('check', 13)
      : (stage >= 2 || hasCustomCur ? window.AgriIcons.get('truck', 13) : window.AgriIcons.get('package', 13));
    const curShort = (curLoc && curLoc.name) ? String(curLoc.name).split(',')[0].slice(0, 18) : '';
    const badgeLabel = stage >= 4
      ? 'Delivered'
      : (stage === 3 ? 'Arrived' : (curShort ? `Now: ${curShort}` : (stage === 2 ? `Transit · ~${remEtaMins}m` : (stage === 1 ? 'Packing' : 'Placed'))));
    const badgeBg = stage >= 4 ? '#15803D' : (hasCustomCur || stage >= 2 ? '#1D4ED8' : '#334155');

    const truckPin = L.divIcon({
      className: 'trk-map-pin-truck',
      html: `<div class="trk-live-truck-marker" style="background:${badgeBg};">
        <span class="trk-pulse-ring" style="border-color:${hasCustomCur ? '#60A5FA' : '#22C55E'};"></span>
        ${badgeIcon}
        <span>${badgeLabel}</span>
      </div>`,
      iconSize: [152, 30],
      iconAnchor: [76, 15]
    });

    L.marker(truckPos, { icon: truckPin, zIndexOffset: 900 }).addTo(activeMap)
      .bindPopup(`<b>2. Current Location — Order #${order.id}</b><br/>${curLoc && curLoc.name ? curLoc.name : order.status}<br/>${curLoc && curLoc.note ? curLoc.note + '<br/>' : ''}${order.qtyKg} kg ${order.commodity}`);

    const allBounds = L.latLngBounds([
      [originLat, originLng],
      truckPos,
      [destLat, destLng]
    ]);
    activeMap.fitBounds(allBounds, { padding: [42, 42], maxZoom: 13 });

    // Real-time road directions via OSRM (Origin -> Current -> Destination)
    try {
      const osrmCoords = hasCustomCur
        ? `${originLng},${originLat};${truckPos[1]},${truckPos[0]};${destLng},${destLat}`
        : `${originLng},${originLat};${destLng},${destLat}`;
      fetch(`https://router.project-osrm.org/route/v1/driving/${osrmCoords}?overview=full&geometries=geojson`)
        .then((r) => (r.ok ? r.json() : null))
        .then((json) => {
          if (!json || !json.routes || !json.routes[0] || activeMap !== orderTrackMapInstance || !el.isConnected) return;
          const route = json.routes[0];
          const coords = (route.geometry && route.geometry.coordinates || []).map((c) => [c[1], c[0]]);
          if (coords.length < 2) return;
          if (remLine) activeMap.removeLayer(remLine);
          if (doneLine) activeMap.removeLayer(doneLine);
          if (hasCustomCur) {
            let splitIdx = 0;
            let bestD = Infinity;
            coords.forEach((pt, idx) => {
              const d = Math.hypot(pt[0] - truckPos[0], pt[1] - truckPos[1]);
              if (d < bestD) { bestD = d; splitIdx = idx; }
            });
            doneLine = L.polyline(coords.slice(0, splitIdx + 1), { color: '#15803D', weight: 6, opacity: 0.96 }).addTo(activeMap);
            remLine = L.polyline(coords.slice(splitIdx), { color: '#2563EB', weight: 4.5, opacity: 0.82, dashArray: '7, 7' }).addTo(activeMap);
          } else {
            const sIdx = Math.min(coords.length - 1, Math.max(0, Math.round(prog * (coords.length - 1))));
            doneLine = L.polyline(coords.slice(0, sIdx + 1), { color: '#15803D', weight: 6, opacity: 0.96 }).addTo(activeMap);
            remLine = L.polyline(coords.slice(sIdx), { color: '#2563EB', weight: 4.5, opacity: 0.82, dashArray: '7, 7' }).addTo(activeMap);
          }
          const km = (route.distance / 1000).toFixed(1);
          const mins = Math.max(2, Math.round(route.duration / 60));
          const mEl = document.getElementById('trkRouteMeta_' + order.id);
          if (mEl) {
            mEl.textContent = stage >= 4 ? `${km} km · Delivered` : `${km} km road route · ~${mins} min drive`;
          }
        })
        .catch(() => {});
    } catch (e) {}

    setTimeout(() => {
      try {
        if (orderTrackMapInstance && el.isConnected) {
          orderTrackMapInstance.invalidateSize();
        }
      } catch (e) {}
    }, 120);
    setTimeout(() => {
      try {
        if (orderTrackMapInstance && el.isConnected) {
          orderTrackMapInstance.invalidateSize();
          orderTrackMapInstance.fitBounds(fullLine.getBounds(), { padding: [38, 38], maxZoom: 12 });
        }
      } catch (e) {}
    }, 320);
  }

  return {
    initMap,
    initMiniSupplyMap,
    initOrderTrackingMap,
    estimateDeliveryToSupplier,
    estimateDeliveryForCrop,
    setSearchFilter,
    setRadius,
    setMapStyle,
    toggleBoundaries,
    drawRouteToNvat,
    focusHub,
    focusNvatHub,
    toggleRoleFilter,
    toggleHubRow,
    routeFromHub: focusHub,
    useMyGps,
    renderMarkers,
    renderNearbyHubsList
  };
})();
