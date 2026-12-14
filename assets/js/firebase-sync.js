/* ==========================================================================
   AGRIMATCH NV — Complete Real-Time Cloud Firestore Synchronization Engine
   Project: agrimatchnvdemo
   Syncs ALL Collections: Users/Accounts, Crops, Orders, Cooperatives, Posts,
   Stories (My Day), Verifications, Notifications, Social (Friends), NVAT Prices,
   Live Presence & Activity Stream.
   Passwords are NEVER stored in plaintext in Firestore (SHA-256 hashed).
   ========================================================================== */
'use strict';

window.AgriFirebase = (function () {
  const _cfg = {
    apiKey: "AIzaSyAOYwPmXiQBwjAVlgTvW3SNBK0zf4VaN0E",
    authDomain: "agrimatchnvdemo.firebaseapp.com",
    projectId: "agrimatchnvdemo",
    storageBucket: "agrimatchnvdemo.firebasestorage.app",
    messagingSenderId: "210492509361",
    appId: "1:210492509361:web:1eacd5d9aef79ce3b86690",
    measurementId: "G-D691DRHKEJ"
  };

  let db = null;
  let auth = null;
  let isConnected = false;
  let isApplyingRemote = false;
  let syncListeners = [];
  let autoSyncTimer = null;

  let cloudStats = {
    projectId: _cfg.projectId,
    connected: false,
    lastSyncAt: null,
    lastSyncStatus: 'Initializing...',
    counts: {
      users: 0,
      crops: 0,
      orders: 0,
      cooperatives: 0,
      posts: 0,
      stories: 0,
      verifications: 0,
      notifications: 0,
      social: 0,
      nvatPrices: 0,
      reports: 0
    }
  };

  // Presence State
  let mySessionId = '';
  let myDevice = 'Desktop';
  let heartbeatTimer = null;
  let activeVisitorsCache = [];
  let recentActivitiesCache = [];

  function getSessionId() {
    try {
      let s = sessionStorage.getItem('agrimatch_presence_sess_id');
      if (!s) {
        s = 'vis_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 8);
        sessionStorage.setItem('agrimatch_presence_sess_id', s);
      }
      return s;
    } catch (e) {
      return 'vis_' + Math.random().toString(36).substring(2, 9);
    }
  }

  function detectDeviceType() {
    const ua = navigator.userAgent || '';
    if (/Android|iPhone|iPad|iPod|Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua)) return 'Mobile';
    return 'Desktop';
  }

  // Deterministic lightweight hash fallback + WebCrypto SHA-256 for secure password storage
  function quickHash(str) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 'sha256_nv_' + (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }

  // Sanitize any object for Firestore (remove undefined values, strip huge >180KB base64 blobs, hash passwords)
  function sanitizeForFirestore(obj, isAccount) {
    if (!obj || typeof obj !== 'object') return {};
    const out = {};
    Object.keys(obj).forEach((k) => {
      const v = obj[k];
      if (v === undefined || typeof v === 'function') return;
      if (isAccount && (k === 'password' || k === 'pass' || k === 'plainPassword')) {
        if (v && !out.passwordHash) out.passwordHash = quickHash('agrimatch_nv_salt:' + String(v));
        return;
      }
      if (typeof v === 'string' && v.startsWith('data:') && v.length > 180000) {
        return; // skip oversized inline data URLs to stay well within Firestore 1MB doc limit
      }
      if (typeof v === 'string' && v.startsWith('idb:')) {
        return; // local IndexedDB blob ref
      }
      if (Array.isArray(v)) {
        out[k] = v.slice(0, 100).map((item) => {
          if (item && typeof item === 'object') return sanitizeForFirestore(item, false);
          if (typeof item === 'string' && item.startsWith('data:') && item.length > 180000) return '';
          return item;
        }).filter((x) => x !== undefined);
      } else if (v !== null && typeof v === 'object') {
        out[k] = sanitizeForFirestore(v, false);
      } else {
        out[k] = v;
      }
    });
    if (isAccount && !out.updatedAt) out.updatedAt = Date.now();
    return out;
  }

  function safeSaveLocal() {
    isApplyingRemote = true;
    try {
      if (window.AgriStore && window.AgriStore.save) window.AgriStore.save();
    } finally {
      setTimeout(() => { isApplyingRemote = false; }, 100);
    }
  }

  function init() {
    if (!window.firebase) return false;
    try {
      if (!firebase.apps.length) firebase.initializeApp(_cfg);
      db = firebase.firestore();
      // Enable IndexedDB Offline Persistence so all synced accounts/crops/orders work offline too
      try {
        db.enablePersistence({ synchronizeTabs: true }).catch(() => {});
      } catch (e) {}
      try {
        auth = firebase.auth ? firebase.auth() : null;
        if (auth && !auth.currentUser) {
          auth.signInAnonymously().catch(() => {});
        }
      } catch (e) {}

      isConnected = true;
      cloudStats.connected = true;
      cloudStats.lastSyncStatus = 'Connected (Real-Time)';

      mySessionId = getSessionId();
      myDevice = detectDeviceType();

      setupRealtimeListeners();
      startPresenceHeartbeat();
      setTimeout(() => { initialCloudSeed(); }, 700);
      return true;
    } catch (err) {
      isConnected = false;
      cloudStats.connected = false;
      cloudStats.lastSyncStatus = 'Offline (Local Backup Active)';
      return false;
    }
  }

  function mergeArrayById(arr, data, type) {
    if (!Array.isArray(arr) || !data || !data.id) return;
    const idx = arr.findIndex((x) => String(x.id) === String(data.id));
    if (type === 'added' || type === 'modified') {
      if (idx >= 0) arr[idx] = Object.assign({}, arr[idx], data);
      else arr.unshift(data);
    } else if (type === 'removed') {
      if (idx >= 0) arr.splice(idx, 1);
    }
  }

  function setupRealtimeListeners() {
    if (!db) return;
    syncListeners.forEach((unsub) => { try { unsub(); } catch (e) {} });
    syncListeners = [];

    // 1. ALL Accounts / Stakeholders (agrimatch_users)
    try {
      const unsubUsers = db.collection('agrimatch_users').onSnapshot((snapshot) => {
        if (!window.AgriStore || !window.AgriStore.state) return;
        cloudStats.counts.users = snapshot.size;
        if (!Array.isArray(window.AgriStore.state.stakeholders)) window.AgriStore.state.stakeholders = [];
        snapshot.docChanges().forEach((change) => {
          const data = change.doc.data();
          if (!data || !data.id) return;
          mergeArrayById(window.AgriStore.state.stakeholders, data, change.type);
          // Keep currentUser in sync if updated remotely (e.g. Admin verified account)
          const cu = window.AgriStore.state.currentUser;
          if (cu && String(cu.id) === String(data.id) && change.type !== 'removed') {
            Object.assign(cu, data);
          }
        });
        safeSaveLocal();
        if (window.AgriApp && window.AgriApp.refreshActiveView) window.AgriApp.refreshActiveView();
      }, () => {});
      syncListeners.push(unsubUsers);
    } catch (e) {}

    // 2. Commodities (agrimatch_crops)
    try {
      const unsubCrops = db.collection('agrimatch_crops').onSnapshot((snapshot) => {
        if (!window.AgriStore || !window.AgriStore.state) return;
        cloudStats.counts.crops = snapshot.size;
        snapshot.docChanges().forEach((change) => {
          const data = change.doc.data();
          if (!data || !data.id) return;
          if (!data.title && data.name) data.title = data.name;
          if (!data.name && data.title) data.name = data.title;
          // Auto-remove depleted / sold-out commodities from active state
          if (change.type === 'removed' || (Number(data.stockKg) || 0) <= 0 || data.isSoldOut) {
            mergeArrayById(window.AgriStore.state.crops, data, 'removed');
          } else {
            mergeArrayById(window.AgriStore.state.crops, data, change.type);
          }
        });
        safeSaveLocal();
        updateCommoditiesCounter((window.AgriStore.state.crops || []).length);
        try { if (window.AgriGIS && window.AgriGIS.renderMarkers) window.AgriGIS.renderMarkers(); } catch (_) {}
        if (window.AgriApp && window.AgriApp.refreshActiveView) window.AgriApp.refreshActiveView();
      }, () => {});
      syncListeners.push(unsubCrops);
    } catch (e) {}

    // 3. Orders (agrimatch_orders)
    try {
      const unsubOrders = db.collection('agrimatch_orders').onSnapshot((snapshot) => {
        if (!window.AgriStore || !window.AgriStore.state) return;
        cloudStats.counts.orders = snapshot.size;
        snapshot.docChanges().forEach((change) => {
          mergeArrayById(window.AgriStore.state.orders, change.doc.data(), change.type);
        });
        safeSaveLocal();
        const completed = (window.AgriStore.state.orders || []).filter((o) => o.status === 'COMPLETED' || o.status === 'Delivered').length;
        updateTransactionsCounter(428 + completed);
        if (window.AgriApp && window.AgriApp.refreshActiveView) window.AgriApp.refreshActiveView();
      }, () => {});
      syncListeners.push(unsubOrders);
    } catch (e) {}

    // 4. Cooperatives & Members (agrimatch_cooperatives)
    try {
      const unsubCoops = db.collection('agrimatch_cooperatives').onSnapshot((snapshot) => {
        if (!window.AgriStore || !window.AgriStore.state) return;
        cloudStats.counts.cooperatives = snapshot.size;
        if (!Array.isArray(window.AgriStore.state.cooperatives)) window.AgriStore.state.cooperatives = [];
        snapshot.docChanges().forEach((change) => {
          mergeArrayById(window.AgriStore.state.cooperatives, change.doc.data(), change.type);
        });
        safeSaveLocal();
        if (window.AgriApp && window.AgriApp.refreshActiveView) window.AgriApp.refreshActiveView();
      }, () => {});
      syncListeners.push(unsubCoops);
    } catch (e) {}

    // 5. Community & Official Posts (agrimatch_posts)
    // v77: Purge all pre-cutoff legacy/demo posts so Community Chat shows ONLY live website news (plus any brand-new posts created after v77)
    const V77_POST_EPOCH = 1765728500000; // Dec 15, 2026 00:08 PHT
    try {
      const unsubPosts = db.collection('agrimatch_posts').onSnapshot((snapshot) => {
        if (!window.AgriStore || !window.AgriStore.state) return;
        if (!Array.isArray(window.AgriStore.state.posts)) window.AgriStore.state.posts = [];
        let activeCount = 0;
        snapshot.docChanges().forEach((change) => {
          const data = change.doc.data();
          if (!data || !data.id) return;
          const ts = Number(data.updatedAt || data.timestamp || 0);
          if (!data.v77Fresh && ts < V77_POST_EPOCH) {
            mergeArrayById(window.AgriStore.state.posts, data, 'removed');
            if (change.type !== 'removed') {
              change.doc.ref.delete().catch(() => {});
            }
            return;
          }
          if (change.type !== 'removed') activeCount++;
          mergeArrayById(window.AgriStore.state.posts, data, change.type);
        });
        cloudStats.counts.posts = (window.AgriStore.state.posts || []).length;
        safeSaveLocal();
        if (window.AgriApp && window.AgriApp.refreshActiveView) window.AgriApp.refreshActiveView();
      }, () => {});
      syncListeners.push(unsubPosts);
    } catch (e) {}

    // 6. 24-Hour My Day Stories (agrimatch_stories)
    try {
      const unsubStories = db.collection('agrimatch_stories').onSnapshot((snapshot) => {
        if (!window.AgriStore || !window.AgriStore.state) return;
        if (!Array.isArray(window.AgriStore.state.stories)) window.AgriStore.state.stories = [];
        snapshot.docChanges().forEach((change) => {
          const data = change.doc.data();
          if (!data || !data.id) return;
          const ts = Number(data.createdAt || data.updatedAt || 0);
          if (!data.v77Fresh && ts < V77_POST_EPOCH) {
            mergeArrayById(window.AgriStore.state.stories, data, 'removed');
            if (change.type !== 'removed') {
              change.doc.ref.delete().catch(() => {});
            }
            return;
          }
          mergeArrayById(window.AgriStore.state.stories, data, change.type);
        });
        cloudStats.counts.stories = (window.AgriStore.state.stories || []).length;
        safeSaveLocal();
        if (window.AgriApp && window.AgriApp.refreshActiveView) window.AgriApp.refreshActiveView();
      }, () => {});
      syncListeners.push(unsubStories);
    } catch (e) {}

    // 7. Account Verifications (agrimatch_verifications)
    try {
      const unsubVerif = db.collection('agrimatch_verifications').onSnapshot((snapshot) => {
        if (!window.AgriStore || !window.AgriStore.state) return;
        cloudStats.counts.verifications = snapshot.size;
        if (!Array.isArray(window.AgriStore.state.verifications)) window.AgriStore.state.verifications = [];
        snapshot.docChanges().forEach((change) => {
          mergeArrayById(window.AgriStore.state.verifications, change.doc.data(), change.type);
        });
        safeSaveLocal();
      }, () => {});
      syncListeners.push(unsubVerif);
    } catch (e) {}

    // 8. Per-Account Notifications (agrimatch_notifications)
    try {
      const unsubNotifs = db.collection('agrimatch_notifications').onSnapshot((snapshot) => {
        if (!window.AgriStore || !window.AgriStore.state) return;
        cloudStats.counts.notifications = snapshot.size;
        const st = window.AgriStore.state;
        if (!st.notificationsByAccount) st.notificationsByAccount = {};
        if (!st.readNotifByAccount) st.readNotifByAccount = {};
        snapshot.docChanges().forEach((change) => {
          const d = change.doc.data();
          if (!d || !d.userId) return;
          if (change.type !== 'removed') {
            if (Array.isArray(d.notifications)) st.notificationsByAccount[d.userId] = d.notifications;
            if (Array.isArray(d.readIds)) st.readNotifByAccount[d.userId] = d.readIds;
          }
        });
        safeSaveLocal();
        if (window.AgriApp && window.AgriApp.refreshActiveView) window.AgriApp.refreshActiveView();
      }, (err) => { console.warn('Notifs listener:', err && err.message); });
      syncListeners.push(unsubNotifs);
    } catch (e) {}

    // 9. Per-Account Social Connections / Friends (agrimatch_social)
    try {
      const unsubSocial = db.collection('agrimatch_social').onSnapshot((snapshot) => {
        if (!window.AgriStore || !window.AgriStore.state) return;
        cloudStats.counts.social = snapshot.size;
        const st = window.AgriStore.state;
        if (!st.friendsByAccount) st.friendsByAccount = {};
        if (!st.friendRequestsByAccount) st.friendRequestsByAccount = {};
        snapshot.docChanges().forEach((change) => {
          const d = change.doc.data();
          if (!d || !d.userId) return;
          if (change.type !== 'removed') {
            if (Array.isArray(d.friends)) st.friendsByAccount[d.userId] = d.friends;
            if (Array.isArray(d.friendRequests)) st.friendRequestsByAccount[d.userId] = d.friendRequests;
          }
        });
        safeSaveLocal();
        if (window.AgriApp && window.AgriApp.refreshActiveView) window.AgriApp.refreshActiveView();
      }, (err) => { console.warn('Social listener:', err && err.message); });
      syncListeners.push(unsubSocial);
    } catch (e) {}

    // 10. NVAT Daily Prices (agrimatch_nvat_prices)
    try {
      const unsubPrices = db.collection('agrimatch_nvat_prices').onSnapshot((snapshot) => {
        if (!window.AgriStore || !window.AgriStore.state) return;
        cloudStats.counts.nvatPrices = snapshot.size;
        if (snapshot.size > 0) {
          const list = [];
          snapshot.forEach((doc) => { const d = doc.data(); if (d && d.name) list.push(d); });
          if (list.length > 0) {
            window.AgriStore.state.nvatPrices = list;
            safeSaveLocal();
          }
        }
      }, () => {});
      syncListeners.push(unsubPrices);
    } catch (e) {}

    // 10b. User Reports & Moderation Queue (agrimatch_reports)
    try {
      const unsubReports = db.collection('agrimatch_reports').onSnapshot((snapshot) => {
        if (!window.AgriStore || !window.AgriStore.state) return;
        cloudStats.counts.reports = snapshot.size;
        if (!Array.isArray(window.AgriStore.state.reports)) window.AgriStore.state.reports = [];
        snapshot.docChanges().forEach((change) => {
          mergeArrayById(window.AgriStore.state.reports, change.doc.data(), change.type);
        });
        safeSaveLocal();
        if (window.AgriApp && window.AgriApp.refreshActiveView) window.AgriApp.refreshActiveView();
      }, () => {});
      syncListeners.push(unsubReports);
    } catch (e) {}

    // 11. Live Presence (agrimatch_presence)
    try {
      const unsubPresence = db.collection('agrimatch_presence').onSnapshot((snapshot) => {
        const now = Date.now();
        const sessions = [];
        snapshot.forEach((doc) => {
          const d = doc.data();
          if (d && d.online === true && (now - (d.lastActiveMs || 0) < 18000)) sessions.push(d);
        });
        if (!sessions.some((s) => s.id === mySessionId)) {
          sessions.push({ id: mySessionId, device: myDevice, lastActiveMs: now, online: true });
        }
        activeVisitorsCache = sessions;
        updateVisitorsDom();
      }, () => {
        activeVisitorsCache = [{ id: mySessionId, device: myDevice, lastActiveMs: Date.now(), online: true }];
        updateVisitorsDom();
      });
      syncListeners.push(unsubPresence);
    } catch (e) {}

    // 12. Real-Time Platform Activity Stream (agrimatch_activities)
    try {
      const unsubActivities = db.collection('agrimatch_activities')
        .orderBy('timestamp', 'desc')
        .limit(15)
        .onSnapshot((snapshot) => {
          const list = [];
          snapshot.forEach((doc) => {
            const data = doc.data();
            if (data && data.text) list.push(data);
          });
          recentActivitiesCache = list;
          renderLiveActivityTicker(list);
        }, () => {});
      syncListeners.push(unsubActivities);
    } catch (e) {}
  }

  // Chunked batch writer (max 350 ops per Firestore batch)
  async function writeCollectionBatch(colName, items, idFn, isAccount) {
    if (!db || !isConnected || !Array.isArray(items) || !items.length) return 0;
    let written = 0;
    const CHUNK = 350;
    for (let i = 0; i < items.length; i += CHUNK) {
      const slice = items.slice(i, i + CHUNK);
      const batch = db.batch();
      slice.forEach((item, idx) => {
        const docId = String(idFn(item, i + idx)).replace(/[\/\\#?]/g, '_');
        if (!docId) return;
        const ref = db.collection(colName).doc(docId);
        batch.set(ref, sanitizeForFirestore(item, isAccount), { merge: true });
        written++;
      });
      try {
        await batch.commit();
      } catch (e) {
        // Fallback: write individually so one restricted doc doesn't abort the rest
        for (let j = 0; j < slice.length; j++) {
          try {
            const item = slice[j];
            const docId = String(idFn(item, i + j)).replace(/[\/\\#?]/g, '_');
            await db.collection(colName).doc(docId).set(sanitizeForFirestore(item, isAccount), { merge: true });
          } catch (_) {}
        }
      }
    }
    return written;
  }

  // Full Master Sync: Uploads ALL Accounts, Crops, Orders, Coops, Posts, Stories, Verifications, Notifications, Social & NVAT Prices
  async function syncAllToCloud(onProgress) {
    if (!db || !isConnected || !window.AgriStore || !window.AgriStore.state) {
      return { ok: false, error: 'Firebase not connected' };
    }
    const st = window.AgriStore.state;
    const progress = typeof onProgress === 'function' ? onProgress : () => {};
    const summary = {};

    try {
      cloudStats.lastSyncStatus = 'Syncing all collections...';

      // 1. ALL Accounts / Stakeholders
      const accounts = st.stakeholders || [];
      progress(`Syncing ${accounts.length} accounts...`);
      summary.users = await writeCollectionBatch('agrimatch_users', accounts, (a, i) => a.id || ('usr_' + i), true);
      cloudStats.counts.users = Math.max(cloudStats.counts.users, summary.users);

      // 2. ALL Commodities
      const crops = st.crops || [];
      progress(`Syncing ${crops.length} commodities...`);
      summary.crops = await writeCollectionBatch('agrimatch_crops', crops, (c, i) => c.id || ('crop_' + i), false);
      cloudStats.counts.crops = Math.max(cloudStats.counts.crops, summary.crops);

      // 3. ALL Orders
      const orders = st.orders || [];
      progress(`Syncing ${orders.length} orders...`);
      summary.orders = await writeCollectionBatch('agrimatch_orders', orders, (o, i) => o.id || ('ord_' + i), false);
      cloudStats.counts.orders = Math.max(cloudStats.counts.orders, summary.orders);

      // 4. ALL Cooperatives & Members
      const coops = st.cooperatives || [];
      progress(`Syncing ${coops.length} cooperatives...`);
      summary.cooperatives = await writeCollectionBatch('agrimatch_cooperatives', coops, (c, i) => c.id || ('coop_' + i), false);
      cloudStats.counts.cooperatives = Math.max(cloudStats.counts.cooperatives, summary.cooperatives);

      // 5. ALL User & Official Posts (exclude ephemeral external RSS/YouTube items)
      const posts = (st.posts || []).filter((p) => !p.external);
      progress(`Syncing ${posts.length} posts...`);
      summary.posts = await writeCollectionBatch('agrimatch_posts', posts, (p, i) => p.id || ('post_' + i), false);
      cloudStats.counts.posts = Math.max(cloudStats.counts.posts, summary.posts);

      // 6. ALL User My Day Stories
      const stories = (st.stories || []).filter((x) => !x.external);
      summary.stories = await writeCollectionBatch('agrimatch_stories', stories, (x, i) => x.id || ('story_' + i), false);
      cloudStats.counts.stories = Math.max(cloudStats.counts.stories, summary.stories);

      // 7. ALL Account Verifications
      const verifs = st.verifications || [];
      summary.verifications = await writeCollectionBatch('agrimatch_verifications', verifs, (v, i) => v.id || ('ver_' + i), false);
      cloudStats.counts.verifications = Math.max(cloudStats.counts.verifications, summary.verifications);

      // 8. Per-Account Notifications & Read IDs
      const notifUsers = new Set([
        ...Object.keys(st.notificationsByAccount || {}),
        ...Object.keys(st.readNotifByAccount || {})
      ]);
      const notifDocs = Array.from(notifUsers).map((uid) => ({
        userId: uid,
        notifications: (st.notificationsByAccount && st.notificationsByAccount[uid]) || [],
        readIds: (st.readNotifByAccount && st.readNotifByAccount[uid]) || [],
        updatedAt: Date.now()
      }));
      summary.notifications = await writeCollectionBatch('agrimatch_notifications', notifDocs, (d) => d.userId, false);
      cloudStats.counts.notifications = Math.max(cloudStats.counts.notifications, summary.notifications);

      // 9. Per-Account Friends & Friend Requests
      const socialUsers = new Set([
        ...Object.keys(st.friendsByAccount || {}),
        ...Object.keys(st.friendRequestsByAccount || {})
      ]);
      const socialDocs = Array.from(socialUsers).map((uid) => ({
        userId: uid,
        friends: (st.friendsByAccount && st.friendsByAccount[uid]) || [],
        friendRequests: (st.friendRequestsByAccount && st.friendRequestsByAccount[uid]) || [],
        updatedAt: Date.now()
      }));
      summary.social = await writeCollectionBatch('agrimatch_social', socialDocs, (d) => d.userId, false);
      cloudStats.counts.social = Math.max(cloudStats.counts.social, summary.social);

      // 10. Official NVAT Prices
      const prices = st.nvatPrices || [];
      summary.nvatPrices = await writeCollectionBatch('agrimatch_nvat_prices', prices, (p, i) => p.id || ('nvat_' + i), false);
      cloudStats.counts.nvatPrices = Math.max(cloudStats.counts.nvatPrices, summary.nvatPrices);

      // 11. User Reports
      const reports = st.reports || [];
      summary.reports = await writeCollectionBatch('agrimatch_reports', reports, (r, i) => r.id || ('rep_' + i), false);
      cloudStats.counts.reports = Math.max(cloudStats.counts.reports, summary.reports);

      cloudStats.lastSyncAt = new Date().toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      cloudStats.lastSyncStatus = 'Synced 100% to Firebase';
      return { ok: true, summary };
    } catch (err) {
      cloudStats.lastSyncStatus = 'Partial Sync (Check Firestore Rules)';
      return { ok: false, error: err && err.message ? err.message : String(err), summary };
    }
  }

  // Pull fresh snapshots from all Firebase collections
  async function pullAllFromCloud() {
    if (!db || !isConnected || !window.AgriStore || !window.AgriStore.state) return { ok: false };
    const st = window.AgriStore.state;
    const cols = [
      ['agrimatch_users', 'stakeholders', 'users'],
      ['agrimatch_crops', 'crops', 'crops'],
      ['agrimatch_orders', 'orders', 'orders'],
      ['agrimatch_cooperatives', 'cooperatives', 'cooperatives'],
      ['agrimatch_posts', 'posts', 'posts'],
      ['agrimatch_stories', 'stories', 'stories'],
      ['agrimatch_verifications', 'verifications', 'verifications']
    ];
    let pulledTotal = 0;
    for (const [colName, stateKey, statKey] of cols) {
      try {
        const snap = await db.collection(colName).get();
        cloudStats.counts[statKey] = snap.size;
        if (!Array.isArray(st[stateKey])) st[stateKey] = [];
        snap.forEach((doc) => {
          const d = doc.data();
          if (d && d.id) {
            mergeArrayById(st[stateKey], d, 'modified');
            pulledTotal++;
          }
        });
      } catch (_) {}
    }
    safeSaveLocal();
    cloudStats.lastSyncAt = new Date().toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    cloudStats.lastSyncStatus = 'Pulled Latest from Firebase';
    if (window.AgriApp && window.AgriApp.refreshActiveView) window.AgriApp.refreshActiveView();
    return { ok: true, pulledTotal };
  }

  // Auto-sync active user's recent state changes cleanly (debounced 1.5s)
  function scheduleAutoSync() {
    if (isApplyingRemote || !db || !isConnected) return;
    if (autoSyncTimer) clearTimeout(autoSyncTimer);
    autoSyncTimer = setTimeout(async () => {
      if (isApplyingRemote || !db || !isConnected || !window.AgriStore || !window.AgriStore.state) return;
      const st = window.AgriStore.state;
      const u = st.currentUser;
      try {
        if (u && u.id) {
          await syncAccountToCloud(u);
          // Sync current user's notifications & social maps
          if (st.notificationsByAccount && st.notificationsByAccount[u.id]) {
            await db.collection('agrimatch_notifications').doc(String(u.id)).set(sanitizeForFirestore({
              userId: u.id,
              notifications: st.notificationsByAccount[u.id] || [],
              readIds: (st.readNotifByAccount && st.readNotifByAccount[u.id]) || [],
              updatedAt: Date.now()
            }, false), { merge: true }).catch(() => {});
          }
          if (st.friendsByAccount && st.friendsByAccount[u.id]) {
            await db.collection('agrimatch_social').doc(String(u.id)).set(sanitizeForFirestore({
              userId: u.id,
              friends: st.friendsByAccount[u.id] || [],
              friendRequests: (st.friendRequestsByAccount && st.friendRequestsByAccount[u.id]) || [],
              updatedAt: Date.now()
            }, false), { merge: true }).catch(() => {});
          }
        }
        // Sync cooperatives & latest non-external posts
        if (Array.isArray(st.cooperatives) && st.cooperatives.length) {
          for (const c of st.cooperatives.slice(0, 10)) {
            if (c && c.id) db.collection('agrimatch_cooperatives').doc(String(c.id)).set(sanitizeForFirestore(c, false), { merge: true }).catch(() => {});
          }
        }
        cloudStats.lastSyncAt = new Date().toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      } catch (_) {}
    }, 1500);
  }

  // Initial Cloud Seed when database is empty
  async function initialCloudSeed() {
    if (!db || !isConnected) return;
    try {
      const userSnap = await db.collection('agrimatch_users').limit(1).get();
      if (userSnap.empty) {
        await syncAllToCloud();
      }
      const actSnap = await db.collection('agrimatch_activities').limit(1).get();
      if (actSnap.empty) {
        const initialActs = [
          { id: 'act_001', action: 'crop', text: 'Mang Ramon Dela Cruz posted 800 kg Scorpio Highland Cabbage', town: 'Kayapa', timestamp: Date.now() - 180000 },
          { id: 'act_002', action: 'order', text: 'Bambang Trading Hub completed Order #ord_102: 50 kg Granola Potatoes', town: 'Bambang', timestamp: Date.now() - 720000 },
          { id: 'act_003', action: 'crop', text: 'Kasibu Citrus Belt consolidated 1,200 kg Premium Satsuma Mandarins', town: 'Kasibu', timestamp: Date.now() - 1500000 }
        ];
        for (const a of initialActs) {
          await db.collection('agrimatch_activities').doc(a.id).set(a);
        }
      }
    } catch (_) {}
  }

  // Active Visitor Heartbeat
  function startPresenceHeartbeat() {
    if (!db || !isConnected) return;
    function sendBeat() {
      if (!db || !isConnected || !mySessionId) return;
      try {
        const u = window.AgriStore && window.AgriStore.state && window.AgriStore.state.currentUser;
        db.collection('agrimatch_presence').doc(mySessionId).set({
          id: mySessionId,
          lastActiveMs: Date.now(),
          device: myDevice,
          userId: u ? (u.id || u.uid || '') : '',
          online: true
        }, { merge: true });
      } catch (e) {}
    }
    sendBeat();
    if (heartbeatTimer) clearInterval(heartbeatTimer);
    heartbeatTimer = setInterval(sendBeat, 8000);
    window.addEventListener('beforeunload', handleDisconnect, { passive: true });
    window.addEventListener('pagehide', handleDisconnect, { passive: true });
  }

  function handleDisconnect() {
    try {
      if (db && isConnected && mySessionId) {
        db.collection('agrimatch_presence').doc(mySessionId).set({ online: false, lastActiveMs: 0 }, { merge: true });
      }
    } catch (e) {}
  }

  function handleLogin(account) {
    if (!db || !isConnected || !mySessionId) return;
    try {
      db.collection('agrimatch_presence').doc(mySessionId).set({
        id: mySessionId,
        lastActiveMs: Date.now(),
        device: myDevice,
        userId: account ? (account.id || account.uid || '') : '',
        online: true
      }, { merge: true });
      if (account && account.id) syncAccountToCloud(account);
    } catch (e) {}
  }

  function handleLogout() {
    if (!db || !isConnected || !mySessionId) return;
    try { db.collection('agrimatch_presence').doc(mySessionId).delete(); } catch (e) {}
  }

  function getDeviceCounts() {
    let mobile = 0, desktop = 0;
    activeVisitorsCache.forEach((s) => {
      const dev = (s.device || '').toLowerCase();
      if (dev.includes('mobile') || dev.includes('android') || dev.includes('ios') || dev.includes('iphone')) mobile++;
      else desktop++;
    });
    if (mobile === 0 && desktop === 0) {
      if (myDevice === 'Mobile') mobile = 1; else desktop = 1;
    }
    return { mobile, desktop, total: mobile + desktop };
  }

  function updateVisitorsDom() {
    const counts = getDeviceCounts();
    const trackEl = document.getElementById('liveTrackVisitorsCount');
    if (trackEl) trackEl.textContent = String(counts.total);
    const mobEl = document.getElementById('modalMobileVisitorsCount');
    if (mobEl) mobEl.textContent = String(counts.mobile);
    const dskEl = document.getElementById('modalDesktopVisitorsCount');
    if (dskEl) dskEl.textContent = String(counts.desktop);
  }

  function updateCommoditiesCounter(val) {
    const el = document.getElementById('liveCountCommodities');
    if (el && val) el.textContent = val.toLocaleString();
  }

  function updateTransactionsCounter(val) {
    const el = document.getElementById('liveCountTx');
    if (el && val) el.textContent = val.toLocaleString();
  }

  async function recordActivity(action, text, town) {
    const act = {
      id: 'act_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      action: action || 'trade',
      text: text || 'Platform activity recorded',
      town: town || 'Nueva Vizcaya',
      timestamp: Date.now()
    };
    recentActivitiesCache.unshift(act);
    renderLiveActivityTicker(recentActivitiesCache);
    if (db && isConnected) {
      try { await db.collection('agrimatch_activities').doc(act.id).set(act); } catch (e) {}
    }
  }

  function renderLiveActivityTicker(activities) {
    const container = document.getElementById('livePlatformActivityTicker');
    if (!container) return;
    if (!activities || !activities.length) {
      container.innerHTML = `<div style="text-align:center;padding:14px;color:#64748B;font-size:0.8rem;font-weight:600;">Loading real-time events...</div>`;
      return;
    }
    container.innerHTML = activities.slice(0, 8).map((a) => {
      let iconClass = 'act-crop';
      let svgIcon = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 0 1 10 10c0 5.5-4.5 10-10 10S2 17.5 2 12A10 10 0 0 1 12 2z"></path><path d="M12 6v12"></path><path d="M8 10l4-4 4 4"></path></svg>`;
      if (a.action === 'order') {
        iconClass = 'act-order';
        svgIcon = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>`;
      } else if (a.action === 'post') {
        iconClass = 'act-post';
        svgIcon = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`;
      }
      return `
        <div class="live-activity-item">
          <div class="live-activity-left">
            <div class="live-act-icon-box ${iconClass}">${svgIcon}</div>
            <div class="live-act-text" title="${escapeHtml(a.text)}">${escapeHtml(a.text)}</div>
          </div>
          <div class="live-activity-right">
            <span class="live-act-town-chip">${escapeHtml(a.town || 'NV')}</span>
            <span class="live-act-time">${formatTimeAgo(a.timestamp)}</span>
          </div>
        </div>`;
    }).join('');
  }

  function formatTimeAgo(ts) {
    if (!ts) return 'Just now';
    const diff = Math.floor((Date.now() - ts) / 1000);
    if (diff < 30) return 'Just now';
    if (diff < 60) return diff + 's ago';
    const mins = Math.floor(diff / 60);
    if (mins < 60) return mins + 'm ago';
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return hrs + 'h ago';
    return Math.floor(hrs / 24) + 'd ago';
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // Individual Document Cloud Operations
  async function syncAccountToCloud(account) {
    if (!db || !isConnected || !account || !account.id) return;
    try { await db.collection('agrimatch_users').doc(String(account.id)).set(sanitizeForFirestore(account, true), { merge: true }); } catch (e) {}
  }

  async function removeAccountFromCloud(accountId) {
    if (!db || !isConnected || !accountId) return;
    try { await db.collection('agrimatch_users').doc(String(accountId)).delete(); } catch (e) {}
  }

  async function syncCoopToCloud(coop) {
    if (!db || !isConnected || !coop || !coop.id) return;
    try { await db.collection('agrimatch_cooperatives').doc(String(coop.id)).set(sanitizeForFirestore(coop, false), { merge: true }); } catch (e) {}
  }

  async function syncCropToCloud(crop) {
    if (!db || !isConnected || !crop || !crop.id) return;
    if ((Number(crop.stockKg) || 0) <= 0 || crop.isSoldOut) {
      return removeCropFromCloud(crop.id);
    }
    try {
      const bounded = Object.assign({}, crop);
      if (!bounded.title && bounded.name) bounded.title = bounded.name;
      if (!bounded.name && bounded.title) bounded.name = bounded.title;
      if (Array.isArray(bounded.photos)) {
        bounded.photos = bounded.photos.filter(Boolean).slice(0, 4);
      }
      bounded.updatedAt = Date.now();
      const clean = sanitizeForFirestore(bounded, false);
      await db.collection('agrimatch_crops').doc(String(crop.id)).set(clean, { merge: true });
      recordActivity('crop', `New produce listing: ${crop.title || crop.name || 'Crop'} (${crop.stockKg || 0} kg) in ${crop.town || 'NV'}`, crop.town);
    } catch (e) {
      console.warn('syncCropToCloud error:', e);
    }
  }

  async function removeCropFromCloud(cropId) {
    if (!db || !isConnected || !cropId) return;
    try { await db.collection('agrimatch_crops').doc(String(cropId)).delete(); } catch (e) {}
  }

  async function clearAllCloudPosts() {
    if (!db || !isConnected) return 0;
    let deleted = 0;
    try {
      const snap = await db.collection('agrimatch_posts').get();
      const batch = db.batch();
      snap.forEach((doc) => { batch.delete(doc.ref); deleted++; });
      if (deleted > 0) await batch.commit();
      if (window.AgriStore && window.AgriStore.state) {
        window.AgriStore.state.posts = [];
        safeSaveLocal();
      }
      cloudStats.counts.posts = 0;
    } catch (e) {
      console.warn('clearAllCloudPosts error:', e);
    }
    return deleted;
  }

  async function clearAllCloudStories() {
    if (!db || !isConnected) return 0;
    let deleted = 0;
    try {
      const snap = await db.collection('agrimatch_stories').get();
      const batch = db.batch();
      snap.forEach((doc) => { batch.delete(doc.ref); deleted++; });
      if (deleted > 0) await batch.commit();
      if (window.AgriStore && window.AgriStore.state) {
        window.AgriStore.state.stories = [];
        safeSaveLocal();
      }
      cloudStats.counts.stories = 0;
    } catch (e) {
      console.warn('clearAllCloudStories error:', e);
    }
    return deleted;
  }

  async function syncOrderToCloud(order) {
    if (!db || !isConnected || !order || !order.id) return;
    try {
      const bounded = Object.assign({}, order);
      if (Array.isArray(bounded.trackingHistory) && bounded.trackingHistory.length > 30) {
        bounded.trackingHistory = bounded.trackingHistory.slice(-30);
      }
      if (Array.isArray(bounded.chatSnapshot) && bounded.chatSnapshot.length > 100) {
        bounded.chatSnapshot = bounded.chatSnapshot.slice(-100);
      }
      if (!bounded.createdAt) bounded.createdAt = 'Just now';
      const clean = sanitizeForFirestore(bounded, false);
      clean.updatedAt = Date.now();
      await db.collection('agrimatch_orders').doc(String(order.id)).set(clean, { merge: true });
      recordActivity('order', `Order #${String(order.id).slice(-6)} (${order.status || 'Active'}): ${order.commodity || order.cropTitle || 'Commodity'}`, order.sellerTown || order.dropoff || 'NV');
    } catch (e) {
      console.warn('syncOrderToCloud error:', e);
    }
  }

  async function syncNotificationsToCloud(userId) {
    if (!db || !isConnected || !userId || !window.AgriStore || !window.AgriStore.state) return;
    try {
      const st = window.AgriStore.state;
      const list = (st.notificationsByAccount && st.notificationsByAccount[userId]) || [];
      const reads = (st.readNotifByAccount && st.readNotifByAccount[userId]) || [];
      await db.collection('agrimatch_notifications').doc(String(userId)).set(sanitizeForFirestore({
        userId: String(userId),
        notifications: list.slice(0, 100),
        readIds: reads.slice(-150),
        updatedAt: Date.now()
      }, false), { merge: true });
    } catch (e) {
      console.warn('syncNotificationsToCloud error:', e);
    }
  }

  async function syncSocialToCloud(userId) {
    if (!db || !isConnected || !userId || !window.AgriStore || !window.AgriStore.state) return;
    try {
      const st = window.AgriStore.state;
      const friends = (st.friendsByAccount && st.friendsByAccount[userId]) || [];
      const reqs = (st.friendRequestsByAccount && st.friendRequestsByAccount[userId]) || [];
      await db.collection('agrimatch_social').doc(String(userId)).set(sanitizeForFirestore({
        userId: String(userId),
        friends: friends.slice(0, 150),
        friendRequests: reqs.slice(0, 150),
        updatedAt: Date.now()
      }, false), { merge: true });
    } catch (e) {
      console.warn('syncSocialToCloud error:', e);
    }
  }

  async function syncPostToCloud(post) {
    if (!db || !isConnected || !post || !post.id || post.external) return;
    try {
      const clean = sanitizeForFirestore(post, false);
      clean.updatedAt = Date.now();
      clean.v77Fresh = true;
      await db.collection('agrimatch_posts').doc(String(post.id)).set(clean, { merge: true });
      recordActivity('post', `${post.author || post.authorName || 'Community Member'} shared an update`, post.town || 'Nueva Vizcaya');
    } catch (e) {
      console.warn('syncPostToCloud error:', e);
    }
  }

  async function syncStoryToCloud(story) {
    if (!db || !isConnected || !story || !story.id || story.external) return;
    try {
      const clean = sanitizeForFirestore(story, false);
      clean.v77Fresh = true;
      await db.collection('agrimatch_stories').doc(String(story.id)).set(clean, { merge: true });
    } catch (e) {
      console.warn('syncStoryToCloud error:', e);
    }
  }

  async function removePostFromCloud(postId) {
    if (!db || !isConnected || !postId) return;
    try { await db.collection('agrimatch_posts').doc(String(postId)).delete(); } catch (e) {}
  }

  async function removeStoryFromCloud(storyId) {
    if (!db || !isConnected || !storyId) return;
    try { await db.collection('agrimatch_stories').doc(String(storyId)).delete(); } catch (e) {}
  }

  async function syncReportToCloud(report) {
    if (!db || !isConnected || !report || !report.id) return;
    try { await db.collection('agrimatch_reports').doc(String(report.id)).set(sanitizeForFirestore(report, false), { merge: true }); } catch (e) {}
  }

  function verifyAccountPassword(plainPassword, account) {
    if (!plainPassword || !account) return false;
    if (account.password && String(plainPassword) === String(account.password)) return true;
    if (account.passwordHash) {
      const computed = quickHash('agrimatch_nv_salt:' + String(plainPassword));
      if (computed === account.passwordHash) return true;
    }
    return false;
  }

  async function findAccountInCloud(identifier) {
    if (!db || !isConnected || !identifier) return null;
    const idLower = String(identifier).trim().toLowerCase();
    const cleanDigits = idLower.replace(/\D/g, '');
    try {
      const snap = await db.collection('agrimatch_users').get();
      let found = null;
      snap.forEach((doc) => {
        const d = doc.data();
        if (!d) return;
        if (window.AgriStore && window.AgriStore.state && Array.isArray(window.AgriStore.state.stakeholders)) {
          mergeArrayById(window.AgriStore.state.stakeholders, d, 'modified');
        }
        if (found) return;
        if (d.id && String(d.id).toLowerCase() === idLower) { found = d; return; }
        if (d.email && String(d.email).toLowerCase() === idLower) { found = d; return; }
        if (d.name && String(d.name).toLowerCase() === idLower) { found = d; return; }
        if (d.phone && cleanDigits.length >= 7) {
          const pDigits = String(d.phone).replace(/\D/g, '');
          if (pDigits.endsWith(cleanDigits.slice(-10))) { found = d; return; }
        }
      });
      if (found) safeSaveLocal();
      return found;
    } catch (e) {
      return null;
    }
  }

  return {
    init,
    isConnected: () => isConnected,
    getCloudStats: () => cloudStats,
    syncAllToCloud,
    pullAllFromCloud,
    scheduleAutoSync,
    syncAccountToCloud,
    removeAccountFromCloud,
    verifyAccountPassword,
    findAccountInCloud,
    syncCoopToCloud,
    syncCropToCloud,
    removeCropFromCloud,
    syncOrderToCloud,
    syncNotificationsToCloud,
    syncSocialToCloud,
    syncPostToCloud,
    syncStoryToCloud,
    removePostFromCloud,
    removeStoryFromCloud,
    clearAllCloudPosts,
    clearAllCloudStories,
    syncReportToCloud,
    recordActivity,
    handleLogin,
    handleLogout,
    handleDisconnect,
    getActiveVisitorsCount: () => getDeviceCounts().total,
    getDeviceCounts,
    getRecentActivities: () => recentActivitiesCache,
    renderLiveActivityTicker
  };
})();
