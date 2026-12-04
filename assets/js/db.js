'use strict';
/* =====================================================================
 * LAYER A — DATA INTEGRATION & MANAGEMENT LAYER
 * 1 Data Collection · 2 Data Cleaning · 3 Data Integration
 * 4 Data Storage (localStorage "Agricultural Database") · 5 Data Security
 * ===================================================================== */
const AM = (window.AM = window.AM || {});

AM.MUNIS = [
  { name: 'Alfonso Castañeda', code: 'ALC', lat: 16.0667, lng: 121.4167, zone: 'upland', phase: 3 },
  { name: 'Ambaguio', code: 'AMB', lat: 16.5320, lng: 121.0270, zone: 'upland', phase: 3 },
  { name: 'Aritao', code: 'ARI', lat: 16.2970, lng: 121.0330, zone: 'midland', phase: 2 },
  { name: 'Bagabag', code: 'BAG', lat: 16.6050, lng: 121.2510, zone: 'lowland', phase: 2 },
  { name: 'Bambang', code: 'BAM', lat: 16.3870, lng: 121.1080, zone: 'lowland', phase: 1 },
  { name: 'Bayombong', code: 'BAY', lat: 16.4828, lng: 121.1497, zone: 'lowland', phase: 1 },
  { name: 'Diadi', code: 'DIA', lat: 16.6436, lng: 121.3628, zone: 'lowland', phase: 2 },
  { name: 'Dupax del Norte', code: 'DPN', lat: 16.3075, lng: 121.1004, zone: 'midland', phase: 2 },
  { name: 'Dupax del Sur', code: 'DPS', lat: 16.2836, lng: 121.0917, zone: 'midland', phase: 2 },
  { name: 'Kasibu', code: 'KAS', lat: 16.3170, lng: 121.2950, zone: 'upland', phase: 3 },
  { name: 'Kayapa', code: 'KAY', lat: 16.3590, lng: 120.8850, zone: 'upland', phase: 3 },
  { name: 'Quezon', code: 'QZN', lat: 16.4900, lng: 121.2330, zone: 'lowland', phase: 2 },
  { name: 'Santa Fe', code: 'STF', lat: 16.1580, lng: 120.9380, zone: 'upland', phase: 3 },
  { name: 'Solano', code: 'SOL', lat: 16.5196, lng: 121.1810, zone: 'lowland', phase: 1 },
  { name: 'Villaverde', code: 'VIL', lat: 16.6060, lng: 121.1820, zone: 'lowland', phase: 2 },
];
AM.muni = (name) => AM.MUNIS.find((m) => m.name === name) || AM.MUNIS[5];

AM.COMMODITIES = {
  'Premium Rice': { cat: 'Grains', price: 45, icon: '🌾', perish: false },
  'Yellow Corn': { cat: 'Grains', price: 32, icon: '🌽', perish: false },
  'Arabica Coffee': { cat: 'Grains', price: 380, icon: '☕', perish: false },
  'Fresh Tomato': { cat: 'Vegetables', price: 80, icon: '🍅', perish: true },
  Cabbage: { cat: 'Vegetables', price: 50, icon: '🥬', perish: true },
  Carrots: { cat: 'Vegetables', price: 70, icon: '🥕', perish: true },
  'Bell Pepper': { cat: 'Vegetables', price: 140, icon: '🫑', perish: true },
  'String Beans': { cat: 'Vegetables', price: 60, icon: '🫛', perish: true },
  'Sweet Potato': { cat: 'Vegetables', price: 40, icon: '🍠', perish: false },
  Ginger: { cat: 'Vegetables', price: 120, icon: '🫚', perish: false },
  'Citrus (Ponkan)': { cat: 'Fruits', price: 90, icon: '🍊', perish: true },
  Mango: { cat: 'Fruits', price: 110, icon: '🥭', perish: true },
  'Banana (Lakatan)': { cat: 'Fruits', price: 65, icon: '🍌', perish: true },
  Tilapia: { cat: 'Fish', price: 130, icon: '🐟', perish: true },
  Fertilizer: { cat: 'Farm Inputs', price: 2350, icon: '🧪', perish: false, unit: 'bag', kgPerUnit: 50 },
};
AM.CATEGORIES = ['Vegetables', 'Grains', 'Fruits', 'Fish', 'Farm Inputs'];
AM.SELLER_ROLES = ['Farmer', 'Cooperative', 'Supplier', 'TradingCenter'];
AM.ORDER_FLOW = ['Requested', 'Processing / Confirmed', 'Ready for Dispatch', 'In Transit', 'Delivered & Completed'];
AM.DEMO_PASSWORD = 'agrimatch2026';
AM.BOUNDS = { minLat: 15.8, maxLat: 16.7, minLng: 120.75, maxLng: 121.5 };
AM.ROLE_LABEL = {
  Farmer: 'Farmer', Buyer: 'Buyer / Trader', Cooperative: 'Cooperative', Supplier: 'Supplier',
  Logistics: 'Logistics Provider', TradingCenter: 'Trading Center', Admin: 'Administrator',
};

const ZONE_CROPS = {
  upland: ['Cabbage', 'Carrots', 'Bell Pepper', 'String Beans', 'Citrus (Ponkan)', 'Arabica Coffee', 'Ginger', 'Fresh Tomato'],
  midland: ['Premium Rice', 'Yellow Corn', 'Citrus (Ponkan)', 'Banana (Lakatan)', 'Sweet Potato', 'Fresh Tomato', 'String Beans'],
  lowland: ['Premium Rice', 'Yellow Corn', 'Fresh Tomato', 'Mango', 'Banana (Lakatan)', 'Tilapia', 'String Beans'],
};
const FIRST = ['Juan', 'Maria', 'Jose', 'Ana', 'Pedro', 'Rosa', 'Antonio', 'Carmen', 'Ramon', 'Elena', 'Mario', 'Luz', 'Roberto', 'Teresa', 'Eduardo', 'Gloria', 'Fernando', 'Liza', 'Danilo', 'Marites', 'Rogelio', 'Nenita', 'Ernesto', 'Josefina', 'Arnel', 'Cristina', 'Romeo', 'Imelda', 'Rodel', 'Analyn'];
const LAST = ['Dela Cruz', 'Santos', 'Reyes', 'Garcia', 'Bautista', 'Ramos', 'Mendoza', 'Villanueva', 'Castillo', 'Aquino', 'Pascual', 'Domingo', 'Tabago', 'Valdez', 'Gurat', 'Purigay', 'Billedo', 'Versola', 'Agustin', 'Cabrera', 'Lopez', 'Galang', 'Dumlao', 'Ancheta', 'Balangue', 'Magno', 'Tolentino', 'Corpuz', 'Pagaduan', 'Ramirez'];
const BRGYS = ['Poblacion', 'San Nicolas', 'Roxas', 'Bascaran', 'Quirino', 'Bonfal', 'Magsaysay', 'Salvacion', 'Don Mariano Marcos', 'Sta. Rosa', 'Villaros', 'Bintawan', 'Busilac', 'Aggub', 'Bagahabag', 'Lactawan'];

/* ---------------- utilities ---------------- */
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
AM.today = () => new Date().toISOString().slice(0, 10);
AM.addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
AM.daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
AM.nowISO = () => new Date().toISOString();

/* Data Security: salted hash (prototype stand-in for server-side bcrypt) */
AM.hashPw = function (pw, salt) {
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  const s = salt + '::' + pw;
  for (let r = 0; r < 64; r++) {
    for (let i = 0; i < s.length; i++) {
      h1 ^= s.charCodeAt(i) + r; h1 = Math.imul(h1, 16777619);
      h2 ^= h1 >>> 7; h2 = Math.imul(h2, 2246822519);
    }
  }
  return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
};

/* Data Cleaning: unit normalization (sacks / bags -> kg / mt) */
AM.toKg = (qty, unit, kgPerUnit) => {
  if (unit === 'kg') return qty;
  if (unit === 'metric ton') return qty * 1000;
  return qty * (kgPerUnit || 50);
};

/* ---------------- Data Cleaning & Validation ---------------- */
AM.Validate = {
  phone: (p) => /^(09\d{2}-?\d{3}-?\d{4}|\+63 ?9\d{2}[- ]?\d{3}[- ]?\d{4})$/.test(String(p || '').trim()),
  email: (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(e || '').trim()),
  coords: (lat, lng) => lat >= AM.BOUNDS.minLat && lat <= AM.BOUNDS.maxLat && lng >= AM.BOUNDS.minLng && lng <= AM.BOUNDS.maxLng,
  positive: (n) => Number.isFinite(+n) && +n > 0,
  date: (d) => !!d && !isNaN(new Date(d).getTime()),
  stakeholder(s) {
    const e = [];
    if (!s.full_name || s.full_name.trim().length < 3) e.push('Full name is required (min. 3 characters).');
    if (!this.email(s.email)) e.push('A valid email is required.');
    if (!this.phone(s.phone)) e.push('Contact number must be 09XX-XXX-XXXX or +63 9XX-XXX-XXXX.');
    if (!AM.MUNIS.some((m) => m.name === s.municipality)) e.push('Municipality must be one of the Nueva Vizcaya municipalities.');
    if (s.lat != null && !this.coords(s.lat, s.lng)) e.push('GPS coordinates fall outside the Nueva Vizcaya bounding box (15.80–16.70°N, 120.75–121.50°E).');
    return e;
  },
  password(pw) {
    const e = [];
    if (!pw || pw.length < 8) e.push('Password must be at least 8 characters.');
    if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) e.push('Password must contain letters and numbers.');
    return e;
  },
  inventory(i) {
    const e = [];
    if (!AM.COMMODITIES[i.commodity]) e.push('Unknown commodity.');
    if (!this.positive(i.unit_price)) e.push('Unit price must be a positive number.');
    if (!(+i.qty_units >= 0)) e.push('Quantity must be zero or positive.');
    return e;
  },
  harvest(h) {
    const e = [];
    if (!AM.COMMODITIES[h.product]) e.push('Unknown crop type.');
    if (!this.positive(h.expected_kg)) e.push('Expected quantity must be positive.');
    if (!this.date(h.expected_date)) e.push('Expected harvest date is invalid.');
    return e;
  },
};

/* ---------------- Data Collection: deterministic seed (535 accounts) ---------------- */
function seed() {
  const R = mulberry32(20260727);
  const pick = (a) => a[Math.floor(R() * a.length)];
  const rint = (a, b) => Math.floor(a + R() * (b - a + 1));
  const today = AM.today();
  const db = {
    version: 3, seededAt: AM.nowISO(),
    stakeholders: [], inventory: [], harvests: [], storage: [], requests: [], orders: [],
    messages: [], alerts: [], audit: [], feedback: [], sms: [], prices: {}, members: [],
    settings: { mode: 'sandbox', tiles: 'carto', cartoKey: '' },
    seq: { inv: 1, harvest: 1, req: 1, msg: 1, alert: 1, member: 1, order: {} },
  };
  const counters = {};
  const mkId = (p, m) => { counters[p] = (counters[p] || 0) + 1; return `${p}-${String(counters[p]).padStart(3, '0')}-${m.code}`; };
  const jit = (m, r = 0.035) => ({ lat: +(m.lat + (R() - 0.5) * r * 2).toFixed(6), lng: +(m.lng + (R() - 0.5) * r * 2).toFixed(6) });
  const person = () => pick(FIRST) + ' ' + pick(LAST);
  const phone = () => `09${rint(10, 99)}-${rint(100, 999)}-${rint(1000, 9999)}`;
  const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]+/g, '');
  const src = () => (R() < 0.35 ? 'Verified' : 'Mock_Test');

  const add = (s) => {
    const rec = Object.assign({
      organization_name: '', barangay: 'Poblacion', operating_hours: 'Monday - Saturday, 8:00 AM - 5:00 PM',
      delivery_available: R() < 0.6, member_count: 0, farm_area_ha: 0, data_source_type: src(),
      record_status: 'Active', created: AM.addDays(today, -rint(30, 200)),
    }, s);
    rec.pw = AM.hashPw(AM.DEMO_PASSWORD, rec.entity_id);
    db.stakeholders.push(rec);
    return rec;
  };
  const addInv = (eid, commodity, o = {}) => {
    const c = AM.COMMODITIES[commodity];
    const grade = o.grade || pick(['Class A', 'Class B', 'Standard']);
    const gm = grade === 'Class A' ? 1.08 : grade === 'Class B' ? 0.92 : 1;
    const unit = o.unit || c.unit || 'kg';
    const kpu = o.kg_per_unit || (unit === 'kg' ? 1 : c.kgPerUnit || 50);
    const rec = {
      inventory_id: 'INV-' + String(db.seq.inv++).padStart(5, '0'), entity_id: eid, commodity, category: c.cat, grade,
      unit, kg_per_unit: kpu,
      unit_price: o.unit_price != null ? o.unit_price : Math.round(c.price * gm * (0.88 + R() * 0.24) * (unit === 'kg' ? 1 : kpu / (c.kgPerUnit || kpu))),
      qty_units: o.qty_units != null ? o.qty_units : (unit === 'kg' ? rint(2, 40) * 50 : rint(10, 80)),
      last_updated: AM.addDays(today, -rint(0, 6)),
    };
    db.inventory.push(rec);
    return rec;
  };
  const addHarvest = (eid, product, o = {}) => {
    const statuses = ['Planted / Vegetative', 'Flowering / Maturing', 'Ready for Harvest'];
    const d = o.days != null ? o.days : rint(-5, 75);
    db.harvests.push({
      harvest_id: 'HRV-' + String(db.seq.harvest++).padStart(5, '0'), entity_id: eid, product,
      expected_kg: o.kg || rint(4, 60) * 50, expected_date: AM.addDays(today, d),
      source: o.source || 'Own Farm', status: o.status || (d <= 3 ? 'Ready for Harvest' : d <= 25 ? 'Flowering / Maturing' : pick(statuses.slice(0, 2))),
      target_price: o.target_price || Math.round(AM.COMMODITIES[product].price * (0.9 + R() * 0.15)),
    });
  };
  const addStorage = (eid, cc, cu, dc, du) => db.storage.push({ entity_id: eid, cold_cap_mt: cc, cold_used_pct: cu, dry_cap_mt: dc, dry_used_pct: du });

  /* 5 provincial admins */
  const bay = AM.muni('Bayombong');
  [
    ['ADM-001-PRV', 'Provincial System Administrator', 'admin@agrimatch.nv', 'Admin Agent Console'],
    ['ADM-002-PAO', 'Provincial Agriculture Office (PAO)', 'pao@agrimatch.nv', 'PAO'],
    ['ADM-003-DA', 'Department of Agriculture – Bayombong', 'da@agrimatch.nv', 'DA'],
    ['ADM-004-RES', 'Russel T. Gurat (Researcher)', 'research@agrimatch.nv', 'Research'],
    ['ADM-005-ITE', 'IT/Software Evaluator', 'it@agrimatch.nv', 'Evaluator'],
  ].forEach(([id, name, email, scope]) => add({
    entity_id: id, account_type: 'Admin', full_name: name, organization_name: name, email, phone: phone(),
    municipality: 'Bayombong', ...jit(bay, 0.004), admin_scope: 'Province', admin_unit: scope, data_source_type: 'Verified', delivery_available: false,
  }));

  /* 5 trading centers */
  [
    ['HUB-001-NVAT', 'NV Agricultural Trading Center (NVAT)', 'Bambang', 'nvat@agrimatch.nv', [200, 65, 500, 55]],
    ['HUB-002-BAY', 'Bayombong Public Market', 'Bayombong', 'tc.bayombong@agrimatch.nv', [20, 70, 60, 45]],
    ['HUB-003-SOL', 'Solano Public Market & Trading Post', 'Solano', 'tc.solano@agrimatch.nv', [30, 60, 80, 50]],
    ['HUB-004-BAG', 'Bagabag Trading Post', 'Bagabag', 'tc.bagabag@agrimatch.nv', [15, 40, 70, 35]],
    ['HUB-005-ARI', 'Aritao Vegetable Trading Center', 'Aritao', 'tc.aritao@agrimatch.nv', [40, 75, 40, 30]],
  ].forEach(([id, name, mn, email, st], i) => {
    const m = AM.muni(mn);
    const s = add({
      entity_id: id, account_type: 'TradingCenter', full_name: name, organization_name: name, email, phone: phone(),
      municipality: mn, ...jit(m, 0.006), delivery_available: true, data_source_type: i === 0 ? 'Verified' : src(),
      operating_hours: 'Monday - Sunday, 4:00 AM - 6:00 PM', hub_note: i === 0 ? 'Major Agri Hub | Fruits, Vegetables, Grains' : 'Municipal Trading Hub',
    });
    addStorage(id, ...st);
    if (i === 0) {
      addInv(id, 'Yellow Corn', { qty_units: 2000, unit_price: 32, grade: 'Class A' });
      addInv(id, 'Premium Rice', { qty_units: 4000, unit_price: 46, grade: 'Class A' });
      addInv(id, 'Mango', { qty_units: 900 });
      addInv(id, 'Cabbage', { qty_units: 1500 });
      addInv(id, 'Fresh Tomato', { qty_units: 1200 });
    } else {
      for (let k = 0; k < 4; k++) addInv(id, pick(Object.keys(AM.COMMODITIES).slice(0, 14)));
    }
    s.lat = id === 'HUB-001-NVAT' ? 16.3889 : s.lat; s.lng = id === 'HUB-001-NVAT' ? 121.1127 : s.lng;
  });

  /* per-municipality: 20 farmers, 3 coops, 6 buyers, 3 suppliers, 2 logistics, 1 MAO = 35 x 15 = 525 */
  AM.MUNIS.forEach((m) => {
    const ms = slug(m.name);
    const crops = ZONE_CROPS[m.zone];
    // MAO
    add({
      entity_id: mkId('MAO', m), account_type: 'Admin', full_name: `Municipal Agriculture Office – ${m.name}`,
      organization_name: `MAO ${m.name}`, email: `mao.${ms}@agrimatch.nv`, phone: phone(), municipality: m.name,
      ...jit(m, 0.003), admin_scope: m.name, admin_unit: 'MAO', data_source_type: 'Verified', delivery_available: false,
    });
    // cooperatives
    const coops = [];
    for (let i = 1; i <= 3; i++) {
      let id = mkId('COP', m), name = `${m.name} ${pick(['Multi-Purpose', 'Farmers', 'Agrarian Reform Beneficiaries', 'Vegetable Growers', 'Rice Producers', 'Highland Growers'])} Cooperative`;
      let email = `coop.${ms}.${String(i).padStart(2, '0')}@agrimatch.nv`, extra = {};
      if (m.name === 'Solano' && i === 1) {
        id = 'SNC-004-COOP'; name = 'Solano Farm Cooperative'; email = 'solano.coop@agrimatch.nv';
        extra = { lat: 16.5161, lng: 121.1843, barangay: 'Roxas', phone: '+63 917 123 4567', member_count: 35, data_source_type: 'Mock_Test', delivery_available: true };
      }
      if (m.name === 'Solano' && i === 2) name = 'Sample Cooperative';
      const c = add(Object.assign({
        entity_id: id, account_type: 'Cooperative', full_name: person(), organization_name: name, email, phone: phone(),
        municipality: m.name, barangay: pick(BRGYS), ...jit(m), member_count: rint(15, 120),
      }, extra));
      coops.push(c);
      if (id === 'SNC-004-COOP') {
        addStorage(id, 50, 80, 100, 50);
        addInv(id, 'Premium Rice', { unit: '50 kg sack', kg_per_unit: 50, unit_price: 2100, qty_units: 30, grade: 'Class A' });
        addInv(id, 'Yellow Corn', { unit_price: 15, qty_units: 2000, grade: 'Standard' });
        addInv(id, 'Fertilizer', { unit: 'bag', kg_per_unit: 50, unit_price: 2350, qty_units: 35, grade: 'Standard' });
        addHarvest(id, 'Fresh Tomato', { kg: 1000, days: 10, source: 'Member Farmers' });
        addHarvest(id, 'Premium Rice', { kg: 3000, days: 15, source: 'Member Farmers' });
        addHarvest(id, 'Yellow Corn', { kg: 2000, days: 20, source: 'Member Farmers' });
      } else {
        addStorage(id, rint(8, 60), rint(20, 95), rint(30, 150), rint(15, 90));
        const n = rint(3, 5);
        for (let k = 0; k < n; k++) addInv(id, pick(crops));
        if (R() < 0.3) addInv(id, 'Fertilizer');
        for (let k = 0; k < rint(2, 3); k++) addHarvest(id, pick(crops), { source: 'Member Farmers', kg: rint(10, 80) * 50 });
      }
    }
    // farmers
    for (let i = 1; i <= 20; i++) {
      const owner = person();
      let id = mkId('FRM', m), org = `${owner.split(' ').slice(1).join(' ')} Family Farm`;
      let email = `farmer.${ms}.${String(i).padStart(2, '0')}@agrimatch.nv`, extra = {};
      if (m.name === 'Bayombong' && i === 1) { org = 'Sample Farm'; email = 'samplefarm@agrimatch.nv'; extra = { phone: '0912-345-6789', delivery_available: true, data_source_type: 'Mock_Test', ...jit(m, 0.003) }; }
      if (m.name === 'Solano' && i === 1) { org = 'Green Valley Farm'; extra = { delivery_available: true }; }
      const coop = R() < 0.7 ? pick(coops) : null;
      const f = add(Object.assign({
        entity_id: id, account_type: 'Farmer', full_name: owner, organization_name: org, email, phone: phone(),
        municipality: m.name, barangay: pick(BRGYS), ...jit(m), farm_area_ha: +(0.5 + R() * 6).toFixed(1), coop_id: coop ? coop.entity_id : null,
      }, extra));
      if (coop) db.members.push({ member_id: 'MEM-' + String(db.seq.member++).padStart(5, '0'), coop_id: coop.entity_id, farmer_id: f.entity_id, name: owner, barangay: f.barangay, crops: [], verified: R() < 0.6, joined: AM.addDays(today, -rint(60, 900)) });
      if (org === 'Sample Farm') {
        addInv(id, 'Fresh Tomato', { qty_units: 800, unit_price: 80, grade: 'Class A' });
        addInv(id, 'Premium Rice', { qty_units: 1500, unit_price: 45, grade: 'Class A' });
        addHarvest(id, 'Fresh Tomato', { kg: 1000, days: 15 });
        addHarvest(id, 'Premium Rice', { kg: 2500, days: 20 });
        f.primary_crops = ['Fresh Tomato', 'Premium Rice'];
      } else if (org === 'Green Valley Farm') {
        addInv(id, 'Yellow Corn', { qty_units: 1200, unit_price: 31 });
        addInv(id, 'String Beans', { qty_units: 400 });
        addHarvest(id, 'Yellow Corn', { kg: 1800, days: 28 });
        f.primary_crops = ['Yellow Corn', 'String Beans'];
      } else {
        const my = [...new Set([pick(crops), pick(crops), pick(crops)])].slice(0, rint(1, 3));
        f.primary_crops = my;
        my.forEach((c) => { if (R() < 0.75) addInv(id, c, { qty_units: rint(2, 30) * 50 }); });
        my.forEach((c) => { if (R() < 0.6) addHarvest(id, c); });
      }
      const mem = db.members.find((x) => x.farmer_id === id);
      if (mem) mem.crops = f.primary_crops.slice();
    }
    // buyers
    const btypes = ['Institutional Buyer', 'Retail Trader', 'Food Processor', 'Restaurant / Catering', 'School Feeding Program', 'Wholesaler'];
    for (let i = 1; i <= 6; i++) {
      let id = mkId('BUY', m), org = `${pick(LAST)} ${btypes[i - 1].split(' ')[0]} Enterprises`, email = `buyer.${ms}.${String(i).padStart(2, '0')}@agrimatch.nv`, extra = {};
      if (m.name === 'Bayombong' && i === 1) { org = 'Sample Buyer'; email = 'buyer@agrimatch.nv'; extra = { data_source_type: 'Mock_Test' }; }
      add(Object.assign({
        entity_id: id, account_type: 'Buyer', full_name: person(), organization_name: org, email, phone: phone(),
        municipality: m.name, barangay: pick(BRGYS), ...jit(m, 0.02), buyer_type: btypes[i - 1], delivery_available: false,
      }, extra));
    }
    // suppliers
    for (let i = 1; i <= 3; i++) {
      let id = mkId('SUP', m), org = `${pick(LAST)} Agri ${pick(['Supply', 'Trading', 'Producers', 'Ventures'])}`, email = `supplier.${ms}.${String(i).padStart(2, '0')}@agrimatch.nv`;
      if (m.name === 'Bayombong' && i === 1) email = 'supplier@agrimatch.nv';
      add({
        entity_id: id, account_type: 'Supplier', full_name: person(), organization_name: org, email, phone: phone(),
        municipality: m.name, barangay: pick(BRGYS), ...jit(m, 0.02), delivery_available: true,
      });
      addInv(id, 'Fertilizer', { qty_units: rint(20, 200) });
      for (let k = 0; k < rint(2, 3); k++) addInv(id, pick(crops));
      if (R() < 0.4) addStorage(id, rint(5, 25), rint(10, 90), rint(20, 80), rint(10, 90));
    }
    // logistics
    for (let i = 1; i <= 2; i++) {
      let email = `logistics.${ms}.${String(i).padStart(2, '0')}@agrimatch.nv`;
      if (m.name === 'Bayombong' && i === 1) email = 'logistics@agrimatch.nv';
      add({
        entity_id: mkId('LOG', m), account_type: 'Logistics', full_name: person(),
        organization_name: `${m.name} ${pick(['Trucking Services', 'Agri-Haulers', 'Cargo Express', 'Reefer Transport'])}`,
        email, phone: phone(), municipality: m.name, barangay: pick(BRGYS), ...jit(m, 0.02), delivery_available: true,
        vehicle: pick(['6-wheeler truck (5 t)', 'Elf truck (2 t)', 'Refrigerated van (3 t)', 'Jeepney cargo (1 t)']),
        operating_hours: 'Monday - Saturday, 5:00 AM - 7:00 PM',
      });
    }
  });

  // pending registrations for the Admin verification queue
  db.stakeholders.filter((s) => s.account_type !== 'Admin' && !['SNC-004-COOP', 'FRM-001-BAY', 'BUY-001-BAY', 'HUB-001-NVAT'].includes(s.entity_id) && R() < 0.02)
    .forEach((s) => { s.record_status = 'Pending'; });

  /* buyer requests */
  const buyers = db.stakeholders.filter((s) => s.account_type === 'Buyer');
  const allC = Object.keys(AM.COMMODITIES).filter((c) => c !== 'Fertilizer');
  for (let i = 0; i < 75; i++) {
    const b = i === 0 ? buyers.find((x) => x.entity_id === 'BUY-001-BAY') : pick(buyers);
    const c = i === 0 ? 'Fresh Tomato' : pick(allC);
    db.requests.push({
      request_id: 'REQ-' + String(db.seq.req++).padStart(4, '0'), buyer_id: b.entity_id, commodity: c,
      qty_kg: i === 0 ? 500 : rint(4, 60) * 50, grade: pick(['Class A', 'Class B', 'Any']),
      target_price: Math.round(AM.COMMODITIES[c].price * (0.9 + R() * 0.15)), delivery_date: AM.addDays(today, rint(2, 35)),
      delivery_muni: b.municipality, status: R() < 0.85 ? 'Open' : 'Fulfilled', created: AM.addDays(today, -rint(0, 20)),
    });
  }

  /* orders */
  const seller = (id) => db.stakeholders.find((s) => s.entity_id === id);
  const prefixOf = (s) => ({ Cooperative: 'COOP', Farmer: 'FARM', Supplier: 'SUP', TradingCenter: 'HUB' }[s.account_type]);
  const nextOrderId = (s) => { const p = prefixOf(s); db.seq.order[p] = (db.seq.order[p] || 0) + 1; return `${p}-${String(db.seq.order[p]).padStart(3, '0')}`; };
  const mkOrder = (sellerId, buyerId, inv, qty, status, daysAgo, deliveryMuni) => {
    const s = seller(sellerId), b = seller(buyerId);
    const ppk = inv.unit_price / inv.kg_per_unit;
    const created = AM.addDays(today, -daysAgo);
    const idx = AM.ORDER_FLOW.indexOf(status);
    const history = AM.ORDER_FLOW.slice(0, idx + 1).map((st, k) => ({ status: st, at: AM.addDays(created, k) + 'T08:00:00.000Z', by: k === 0 ? 'Buyer Agent' : 'Transaction Agent' }));
    db.orders.push({
      order_id: nextOrderId(s), buyer_id: b.entity_id, seller_id: s.entity_id, inventory_id: inv.inventory_id, commodity: inv.commodity,
      qty_kg: qty, unit_price_kg: +ppk.toFixed(2), total: Math.round(ppk * qty), delivery_muni: deliveryMuni || b.municipality,
      delivery_date: AM.addDays(created, rint(3, 10)), status, history, created, notes: '', reserved: idx >= 1,
    });
  };
  const sncRice = db.inventory.find((i) => i.entity_id === 'SNC-004-COOP' && i.commodity === 'Premium Rice');
  mkOrder('SNC-004-COOP', 'BUY-001-BAY', sncRice, 1000, 'Processing / Confirmed', 2, 'Bayombong');
  const sellersAll = db.stakeholders.filter((s) => AM.SELLER_ROLES.includes(s.account_type));
  for (let i = 0; i < 45; i++) {
    const s = pick(sellersAll);
    const inv = db.inventory.filter((x) => x.entity_id === s.entity_id && x.commodity !== 'Fertilizer');
    if (!inv.length) continue;
    const it = pick(inv);
    mkOrder(s.entity_id, pick(buyers).entity_id, it, rint(2, 20) * 50, pick(AM.ORDER_FLOW), rint(1, 40));
  }

  /* messages */
  const msg = (from, to, body, hAgo) => db.messages.push({ id: db.seq.msg++, from, to, body, ts: new Date(Date.now() - hAgo * 3600e3).toISOString(), read: hAgo > 5 });
  msg('BUY-001-BAY', 'FRM-001-BAY', 'Good morning! Is your Class A Fresh Tomato still available? I need around 500 kg next week.', 30);
  msg('FRM-001-BAY', 'BUY-001-BAY', 'Yes po, 800 kg available at ₱80/kg. We can deliver to Bayombong on Tuesday.', 28);
  msg('BUY-001-BAY', 'FRM-001-BAY', 'Great, I will send a product request through AgriMatch.', 27);
  msg('BUY-001-BAY', 'SNC-004-COOP', 'Hello, can you confirm the delivery schedule for Order #COOP-001 (1,000 kg rice)?', 6);
  msg('SNC-004-COOP', 'BUY-001-BAY', 'Order #COOP-001 is being processed. Dispatch via our partner trucker, ETA 2 days.', 4);

  /* NVAT reference price history (30 days) */
  Object.entries(AM.COMMODITIES).forEach(([c, info]) => {
    let p = info.price * (0.92 + R() * 0.1);
    const drift = (R() - 0.5) * 0.012;
    const series = [];
    for (let d = 29; d >= 0; d--) {
      p = p * (1 + drift + (R() - 0.5) * 0.03);
      series.push({ date: AM.addDays(today, -d), price: +p.toFixed(2) });
    }
    db.prices[c] = series;
  });

  /* initial alerts */
  db.alerts.push(
    { id: db.seq.alert++, to: 'all', type: 'price', title: 'NVAT price update', body: 'NVAT Bambang reference prices updated for Grains and Vegetables.', ts: AM.nowISO(), agent: 'Market Agent' },
    { id: db.seq.alert++, to: 'all', type: 'weather', title: 'PAGASA advisory', body: 'Monitor rainfall in upland corridors (Kayapa, Ambaguio, Santa Fe – Dalton Pass). Check the Climate Advisory page.', ts: AM.nowISO(), agent: 'Climate Agent' },
    { id: db.seq.alert++, to: 'SNC-004-COOP', type: 'order', title: 'Order #COOP-001 confirmed', body: 'Sample Buyer – Premium Rice 1,000 kg – Delivery: Bayombong. Status: Processing.', ts: AM.nowISO(), agent: 'Transaction Agent' },
  );
  db.audit.push({ ts: AM.nowISO(), actor: 'SYSTEM', action: 'seed', detail: `Agricultural Database initialised with ${db.stakeholders.length} accounts, ${db.inventory.length} inventory lots.` });
  return db;
}

/* ---------------- Data Storage & Integration API ---------------- */
const KEY = 'agrimatch_nv_db_v3';
AM.DB = {
  data: null,
  load() {
    try { this.data = JSON.parse(localStorage.getItem(KEY)); } catch (e) { this.data = null; }
    if (!this.data || this.data.version !== 3) { this.data = seed(); this.save(); }
    this._index();
    return this.data;
  },
  _index() { this._byId = new Map(this.data.stakeholders.map((s) => [s.entity_id, s])); },
  save() {
    try { localStorage.setItem(KEY, JSON.stringify(this.data)); }
    catch (e) { console.error('Storage error', e); AM.UI && AM.UI.toast('Local storage is full – could not save.', 'error'); }
  },
  reset() { localStorage.removeItem(KEY); this.data = null; this.load(); },
  get(id) { return this._byId.get(id); },
  addStakeholder(s) { this.data.stakeholders.push(s); this._byId.set(s.entity_id, s); this.save(); },
  isVisible(s) { return s && s.record_status === 'Active' && (this.data.settings.mode !== 'live' || s.data_source_type === 'Verified'); },
  stakeholders(filter = {}) {
    return this.data.stakeholders.filter((s) => this.isVisible(s) && (!filter.role || [].concat(filter.role).includes(s.account_type)) && (!filter.muni || s.municipality === filter.muni));
  },
  sellers() { return this.stakeholders({ role: AM.SELLER_ROLES }); },
  inventoryOf(id) { return this.data.inventory.filter((i) => i.entity_id === id); },
  harvestsOf(id) { return this.data.harvests.filter((h) => h.entity_id === id).sort((a, b) => a.expected_date.localeCompare(b.expected_date)); },
  storageOf(id) { return this.data.storage.find((s) => s.entity_id === id); },
  visibleInventory() { return this.data.inventory.filter((i) => this.isVisible(this.get(i.entity_id))); },
  ordersFor(id) { return this.data.orders.filter((o) => o.buyer_id === id || o.seller_id === id).sort((a, b) => b.created.localeCompare(a.created)); },
  order(id) { return this.data.orders.find((o) => o.order_id === id); },
  nextOrderId(seller) {
    const p = { Cooperative: 'COOP', Farmer: 'FARM', Supplier: 'SUP', TradingCenter: 'HUB' }[seller.account_type] || 'ORD';
    this.data.seq.order[p] = (this.data.seq.order[p] || 0) + 1;
    return `${p}-${String(this.data.seq.order[p]).padStart(3, '0')}`;
  },
  nextId(kind, prefix, pad = 5) { const n = this.data.seq[kind]++; return prefix + '-' + String(n).padStart(pad, '0'); },
  audit(actor, action, detail) {
    this.data.audit.unshift({ ts: AM.nowISO(), actor, action, detail });
    if (this.data.audit.length > 400) this.data.audit.length = 400;
  },
  alert(to, type, title, body, agent) {
    this.data.alerts.unshift({ id: this.data.seq.alert++, to, type, title, body, ts: AM.nowISO(), agent, read: false });
    if (this.data.alerts.length > 300) this.data.alerts.length = 300;
  },
  alertsFor(user) {
    if (!user) return this.data.alerts.filter((a) => a.to === 'all');
    return this.data.alerts.filter((a) => a.to === 'all' || a.to === user.entity_id || a.to === 'role:' + user.account_type || a.to === 'muni:' + user.municipality);
  },
  ppk(inv) { return inv.unit_price / inv.kg_per_unit; },
  availKg(inv) { return inv.qty_units * inv.kg_per_unit; },
};
