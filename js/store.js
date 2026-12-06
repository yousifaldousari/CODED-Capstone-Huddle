/* =========================================================================
   CODED Capstone Huddle — data layer
   • Firebase mode: Google sign-in + Realtime Database (phones ⇄ big screen live)
   • Local mode:    no setup; data saved in this browser (localStorage) and
                    shared between tabs of the same browser (good for rehearsal)
   ========================================================================= */
(function (global) {
  'use strict';
  const CFG = global.HUDDLE_CONFIG;
  const params = new URLSearchParams(window.HUDDLE_QS || location.search);
  const ROOM = (params.get('room') || CFG.roomId).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || 'capstone';
  const FB_VER = '10.12.2';
  // ?local forces this-browser-only mode (for testing on one computer, and for the demo preview)
  const hasFirebase = !!(CFG.firebase && CFG.firebase.apiKey && CFG.firebase.databaseURL) && !params.has('local');

  const listeners = { auth: [], room: [], event: [] };
  const emit = (k, v) => (listeners[k] || []).forEach((f) => { try { f(v); } catch (e) { console.error(e); } });

  function loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src)); document.head.appendChild(s); });
  }
  function emailAllowed(email) {
    email = String(email || '').toLowerCase().trim();
    const doms = (CFG.allowedDomains || []).map((d) => d.toLowerCase());
    if (!doms.length) return /.+@.+\..+/.test(email);
    return doms.some((d) => email.endsWith('@' + d));
  }
  function hashId(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return 'u' + (h >>> 0).toString(36); }
  const clean = (t, n) => String(t || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);

  // ---------------------------------------------------------------- LOCAL
  function LocalBackend() {
    const KEY = 'huddle:room:' + ROOM, AUTH = 'huddle:auth';
    const bc = 'BroadcastChannel' in global ? new BroadcastChannel('huddle-' + ROOM) : null;
    let user = null; try { user = JSON.parse(localStorage.getItem(AUTH)); } catch (e) {}
    const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { participants: {}, seats: {}, events: [] }; } catch (e) { return { participants: {}, seats: {}, events: [] }; } };
    const write = (st, ev) => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} emit('room', st); if (ev) emit('event', ev); bc && bc.postMessage({ ev: ev || null }); };
    const onRemote = (ev) => { emit('room', read()); if (ev) emit('event', ev); };
    // the big screen says hello on the channel every few seconds, so a phone on the same
    // device/browser knows it is linked (local mode has no server to ask)
    let screenAt = 0;
    bc && (bc.onmessage = (m) => { if (m.data && m.data.screen) { const was = Date.now() - screenAt < 8000; screenAt = Date.now(); if (!was) emit('screen', true); return; } onRemote(m.data && m.data.ev); });
    global.addEventListener('storage', (e) => { if (e.key === KEY) onRemote(null); });

    return {
      mode: 'local',
      get screenLinked() { return Date.now() - screenAt < 8000; },
      announceScreen() { if (!bc) return; const hi = () => bc.postMessage({ screen: 1 }); hi(); setInterval(hi, 3000); },
      async init() { setTimeout(() => { emit('auth', user); emit('room', read()); }, 0); },
      get user() { return user; },
      async signIn({ email, name }) {
        email = String(email || '').toLowerCase().trim();
        if (!emailAllowed(email)) throw new Error('domain');
        user = { uid: hashId(email), email, name: clean(name, 40) || email.split('@')[0], photo: '' };
        localStorage.setItem(AUTH, JSON.stringify(user)); emit('auth', user); return user;
      },
      async signOut() { user = null; localStorage.removeItem(AUTH); emit('auth', null); },
      async saveProfile(p) {
        const st = read(); const prev = st.participants[user.uid] || {};
        const fresh = !(prev.inAt >= global.HuddleUtil.dayStart());
        st.participants[user.uid] = Object.assign({}, prev, p, { joinedAt: prev.joinedAt || Date.now(), inAt: Date.now() });
        const ev = fresh ? { id: Date.now() + '', uid: user.uid, type: 'join', name: p.name, ts: Date.now() } : null;
        if (ev) st.events.push(ev);
        st.events = st.events.slice(-60); write(st, ev);
      },
      async claimSeat(seat) {
        const st = read(); const owner = st.seats[seat];
        if (owner && owner !== user.uid) return { ok: false, reason: 'taken' };
        Object.keys(st.seats).forEach((k) => { if (st.seats[k] === user.uid) delete st.seats[k]; });
        st.seats[seat] = user.uid;
        if (st.participants[user.uid]) st.participants[user.uid].seat = seat;
        const ev = { id: Date.now() + 's', uid: user.uid, type: 'seat', text: seat, name: (st.participants[user.uid] || {}).name, ts: Date.now() };
        st.events.push(ev); write(st, ev); return { ok: true };
      },
      async sendEvent(type, text) {
        const st = read(); const p = st.participants[user.uid] || {};
        const ev = { id: Date.now() + Math.random().toString(36).slice(2, 6), uid: user.uid, name: p.name || '', type, text: clean(text, 80), ts: Date.now() };
        st.events.push(ev); st.events = st.events.slice(-60); write(st, ev);
      },
      async adminReset() { localStorage.removeItem(KEY); write({ participants: {}, seats: {}, events: [] }, null); },
    };
  }

  // ------------------------------------------------------------- FIREBASE
  function FirebaseBackend() {
    let fb, db, auth, user = null, roomRef, state = { participants: {}, seats: {} };
    const started = Date.now();
    // phones also pick up requests sent while they were closed (12 h); the big screen only needs new events
    const LOOKBACK = /join\.html/.test(location.pathname) ? 12 * 3600e3 : 5000;
    return {
      mode: 'firebase',
      async init() {
        const base = 'https://www.gstatic.com/firebasejs/' + FB_VER + '/';
        await loadScript(base + 'firebase-app-compat.js');
        await Promise.all([loadScript(base + 'firebase-auth-compat.js'), loadScript(base + 'firebase-database-compat.js')]);
        fb = global.firebase; fb.initializeApp(CFG.firebase);
        auth = fb.auth(); db = fb.database(); roomRef = db.ref('rooms/' + ROOM);
        try { await auth.getRedirectResult(); } catch (e) { console.warn(e); }
        auth.onAuthStateChanged(async (u) => {
          if (u && !emailAllowed(u.email)) { await auth.signOut(); emit('auth', null); emit('authError', 'domain'); return; }
          user = u ? { uid: u.uid, email: u.email, name: u.displayName || u.email.split('@')[0], photo: u.photoURL || '' } : null;
          emit('auth', user);
        });
        roomRef.child('participants').on('value', (s) => { state.participants = s.val() || {}; emit('room', state); });
        roomRef.child('seats').on('value', (s) => { state.seats = s.val() || {}; emit('room', state); });
        roomRef.child('events').orderByChild('ts').startAt(started - LOOKBACK).limitToLast(300).on('child_added', (s) => emit('event', Object.assign({ id: s.key }, s.val())));
      },
      get user() { return user; },
      async signIn() {
        const p = new fb.auth.GoogleAuthProvider();
        // Google's hd hint can only name one domain: send it only when there is exactly one,
        // so staff (joincoded.com) and trainees (coded.edu.kw) both see their accounts
        const doms = CFG.allowedDomains || [], d = doms.length === 1 ? doms[0] : '';
        p.setCustomParameters(Object.assign({ prompt: 'select_account' }, d ? { hd: d } : {}));
        // Popup only. A redirect would return to github.io from firebaseapp.com, and phones block the storage
        // that needs, so people were sent back to the start. If the popup is blocked we ask them to tap again.
        try { await auth.signInWithPopup(p); }
        catch (e) {
          if (/cancelled-popup-request|popup-closed-by-user/.test(e.code || '')) return; // closed it: just stay here
          throw e;
        }
      },
      async signOut() { await auth.signOut(); },
      async saveProfile(p) {
        const ref = roomRef.child('participants/' + user.uid);
        const snap = await ref.once('value');
        const isNew = !snap.exists(), prev = snap.val() || {};
        const fresh = !(prev.inAt >= global.HuddleUtil.dayStart());
        await ref.update(Object.assign({}, p, { inAt: fb.database.ServerValue.TIMESTAMP }, isNew ? { joinedAt: fb.database.ServerValue.TIMESTAMP } : {}));
        if (fresh) await roomRef.child('events').push({ uid: user.uid, type: 'join', name: p.name, text: '', ts: fb.database.ServerValue.TIMESTAMP });
      },
      async claimSeat(seat) {
        const r = await roomRef.child('seats/' + seat).transaction((cur) => (cur === null || cur === user.uid ? user.uid : undefined));
        if (!r.committed) return { ok: false, reason: 'taken' };
        const old = Object.keys(state.seats).filter((k) => state.seats[k] === user.uid && k !== seat);
        await Promise.all(old.map((k) => roomRef.child('seats/' + k).remove()));
        await roomRef.child('participants/' + user.uid + '/seat').set(seat);
        const name = (state.participants[user.uid] || {}).name || user.name;
        await roomRef.child('events').push({ uid: user.uid, type: 'seat', name, text: seat, ts: fb.database.ServerValue.TIMESTAMP });
        return { ok: true };
      },
      async sendEvent(type, text) {
        const name = (state.participants[user.uid] || {}).name || user.name;
        await roomRef.child('events').push({ uid: user.uid, type, name, text: clean(text, 80), ts: fb.database.ServerValue.TIMESTAMP });
      },
      async adminReset() { await roomRef.remove(); },
    };
  }

  const backend = hasFirebase ? FirebaseBackend() : LocalBackend();
  listeners.authError = [];
  global.Store = {
    ROOM, emailAllowed,
    get mode() { return backend.mode; },
    get screenLinked() { return backend.mode === 'firebase' || !!backend.screenLinked; },
    announceScreen: () => backend.announceScreen && backend.announceScreen(),
    get user() { return backend.user; },
    init: () => backend.init(),
    on(k, f) { (listeners[k] = listeners[k] || []).push(f); },
    signIn: (o) => backend.signIn(o || {}),
    signOut: () => backend.signOut(),
    saveProfile: (p) => backend.saveProfile(p),
    claimSeat: (s) => backend.claimSeat(s),
    sendEvent: (t, x) => backend.sendEvent(t, x),
    adminReset: () => backend.adminReset(),
  };

  // Shared helpers
  global.HuddleUtil = {
    seatIds() {
      if (global.Layout) return global.Layout.get().ids.slice();
      const { rows, perRow } = CFG.seats; const out = [];
      for (let r = 0; r < rows; r++) for (let c = 1; c <= perRow; c++) out.push(String.fromCharCode(65 + r) + c);
      return out;
    },
    joinUrl() {
      let base = CFG.publicUrl || location.href.split('?')[0].split('#')[0].replace(/index\.html$/, '');
      if (!base.endsWith('/')) base = base.replace(/[^/]*$/, '');
      return base + 'join.html' + (ROOM !== CFG.roomId ? '?room=' + encodeURIComponent(ROOM) : '');
    },
    firstName: (n) => {
      n = String(n || '').trim();
      const r = (CFG.roster || []).concat(CFG.staff || []).find((x) => x.tag && (x.name === n || x.ar === n));
      return r ? r.tag : n.split(/\s+/)[0] || '';
    },
    // The Lab day starts at 04:00 Kuwait time (screen.dailyReloadAt). Who opened their pass since then is "in the Lab".
    // True when the site is online (not on this computer) but has no Firebase: every device would save
    // only to itself, so phones can never appear on the Lab screen. Both pages say so loudly.
    offline() {
      const h = location.hostname, dev = !h || h === 'localhost' || h === '127.0.0.1' || h.endsWith('.local') || location.protocol === 'file:';
      const qs = new URLSearchParams(global.HUDDLE_QS || location.search);
      return !hasFirebase && !dev && !qs.has('demo') && !qs.has('local');
    },
    dayStart(now) {
      const at = String((CFG.screen && CFG.screen.dailyReloadAt) || '04:00').split(':'), h = +at[0] || 0, m = +at[1] || 0;
      const kw = 3 * 3600e3, t = (now || Date.now()) + kw, d = new Date(t);
      let s = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h, m) - kw;
      if (s > (now || Date.now())) s -= 864e5;
      return s;
    },
    isArabic: (t) => /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/.test(String(t || '')),
    // Today's Capstone Week theme (Asia/Kuwait). ?day=0..4 forces one for testing.
    today() {
      const days = (global.HUDDLE_MESSAGES || {}).days || []; if (!days.length) return null;
      const q = params.get('day'); if (q !== null && days[+q]) return days[+q];
      const now = new Date();
      let iso = '', dow = 0;
      try {
        iso = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Kuwait' }).format(now);
        dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'Asia/Kuwait' }).format(now));
      } catch (e) { dow = now.getDay(); }
      return days.find((d) => d.date === iso) || days.find((d) => d.dow === dow) || days[0];
    },
  };
})(window);
