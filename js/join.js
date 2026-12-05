/* =========================================================================
   CODED Capstone Huddle — phone flow
   Everything the participant does is saved on their phone (localStorage),
   so closing the tab or coming back tomorrow keeps their avatar, seat,
   checklist, notes and wishes.
   ========================================================================= */
(function () {
  'use strict';
  const CFG = window.HUDDLE_CONFIG, M = window.HUDDLE_MESSAGES, U = window.HuddleUtil, LAY = window.Layout.get();
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const ME_KEY = 'huddle:me:' + Store.ROOM;
  const WISH_MAX = 3;
  let me = load();
  let room = { participants: {}, seats: {} };
  let sel = null, synced = false, user = null;

  function load() { try { return JSON.parse(localStorage.getItem(ME_KEY)) || {}; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem(ME_KEY, JSON.stringify(me)); } catch (e) {} }

  function show(id) {
    document.querySelectorAll('.screen-s').forEach((s) => { s.hidden = s.id !== id; });
    scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    if (id === 'sWho') renderWho();
    if (id === 'sBuild') renderBuild();
    if (id === 'sSeat') renderSeats();
    if (id === 'sHome') renderHome();
  }
  function toast(msg, ms) {
    const t = $('jtoast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, ms || 2400);
  }
  function confetti(n) {
    const cols = ['#C466EF', '#2D4BFD', '#62FFE5', '#16D7D1', '#F72961', '#fff', '#007a3d', '#ce1126'];
    for (let i = 0; i < (n || 70); i++) {
      const d = document.createElement('div'); d.className = 'confetti';
      d.style.left = Math.random() * 100 + 'vw'; d.style.background = cols[i % cols.length];
      d.style.animationDuration = 1.6 + Math.random() * 1.8 + 's'; d.style.animationDelay = Math.random() * .4 + 's';
      document.body.appendChild(d); setTimeout(() => d.remove(), 4200);
    }
    if (navigator.vibrate) navigator.vibrate([30, 40, 30]);
  }

  // ------------------------------------------------------------ LOGIN
  function loginScreen() {
    $('roomTag').textContent = '#' + Store.ROOM;
    $('domHint').textContent = (CFG.allowedDomains || []).map((d) => '@' + d).join(' · ') || 'any email';
    $('inEmail').placeholder = 'name@' + ((CFG.allowedDomains || [])[0] || 'joincoded.com');
    const line = '$ ssh you@coded-campus  ✓ week ' + CFG.currentWeek + '/' + CFG.totalWeeks;
    let j = 0; const el = $('term');
    (function type() { if (j <= line.length) { el.textContent = line.slice(0, j++); setTimeout(type, 22); } })();
    parade();
    if (Store.mode === 'firebase') {
      $('loginGoogle').hidden = false; $('loginLocal').hidden = true;
      $('btnGoogle').onclick = async () => {
        $('loginErr').hidden = true;
        try { await Store.signIn(); } catch (e) { loginErr(e); }
      };
    } else {
      $('loginGoogle').hidden = true; $('loginLocal').hidden = false;
      $('loginLocal').onsubmit = async (e) => {
        e.preventDefault(); $('loginErr').hidden = true;
        try { await Store.signIn({ email: $('inEmail').value, name: $('inName').value }); } catch (er) { loginErr(er); }
      };
    }
  }
  function loginErr(e) {
    const el = $('loginErr'); el.hidden = false;
    const doms = (CFG.allowedDomains || []).map((d) => '@' + d).join(' / ');
    const code = (e && (e.code || e.message)) || String(e);
    if (e === 'domain' || (e && e.message === 'domain')) el.innerHTML = `Please use your CODED email (<bdi>${esc(doms)}</bdi>).<br><span class="ar" lang="ar">لو سمحتوا استخدموا إيميل كودد</span>`;
    else if (/popup/.test(code)) el.innerHTML = 'Allow pop-ups, then try again.<br><span class="ar" lang="ar">فعّلوا النوافذ المنبثقة وحاولوا مرة ثانية</span>';
    else el.innerHTML = `Sign-in didn't finish. Please try again. <small>(${esc(code)})</small><br><span class="ar" lang="ar">ما اكتمل الدخول، حاولوا مرة ثانية</span>`;
  }
  function parade() {
    const cv = $('parade'), x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
    const walkers = Array.from({ length: 8 }, (_, i) => ({ look: PX.randomLook(), x: i * 32 - 20, v: 14 + Math.random() * 6, a: Math.random() * 4 }));
    let last = 0;
    (function frame(ts) {
      if ($('sLogin').hidden) { requestAnimationFrame(frame); return; }
      const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
      x.clearRect(0, 0, cv.width, cv.height);
      for (const w of walkers) { w.x += w.v * dt; w.a += dt * 7; if (w.x > cv.width + 12) { w.x = -12; w.look = PX.randomLook(); } PX.drawChar(x, w.look, 'right', [0, 1, 0, 2][Math.floor(w.a) % 4], w.x, 38, 1); }
      requestAnimationFrame(frame);
    })(0);
  }

  // ------------------------------------------------------------ ROUTING
  const profileDone = () => me.profile && me.profile.name && me.profile.track && me.profile.look && me.profile.look.style;
  function onAuth(u) {
    user = u;
    if (!u) { synced = false; show('sLogin'); return; }
    if (me.uid && me.uid !== u.uid) me = {};
    me.uid = u.uid; save();
    if (!me.profile) { me.profile = { name: u.name || '', track: null, look: { style: null, skin: 1 } }; save(); }
    if (ROSTER.length && me.rosterIdx == null && !me.notListed) { show('sWho'); return; }
    if (!profileDone()) { show('sBuild'); return; }
    syncUp();
    show(me.seat ? 'sHome' : 'sSeat');
  }
  async function syncUp() {
    if (synced || !user || !profileDone()) return; synced = true;
    try {
      await Store.saveProfile(profilePayload());
      if (me.seat) { const r = await Store.claimSeat(me.seat); if (!r.ok) { me.seat = null; save(); toast('Your seat changed. Please pick again · تغيّر مقعدكم، اختاروا من جديد', 3500); show('sSeat'); } }
    } catch (e) { console.warn(e); synced = false; }
  }
  const profilePayload = () => ({ name: me.profile.name, track: me.profile.track, look: PX.normalizeLook(me.profile.look), seat: me.seat || null });

  // ------------------------------------------------------------ WHO ARE YOU (roster)
  const ROSTER = Array.isArray(CFG.roster) ? CFG.roster : [];
  const norm = (t) => { t = String(t || '').toLowerCase().replace(/[^a-z\u0600-\u06ff]/g, ''); return t.length >= 5 && /^al/.test(t) ? t.slice(2) : t; }; // Alhamad → hamad, but Ali stays Ali
  function rosterMatch(name) {
    const toks = String(name || '').toLowerCase().split(/[\s.-]+/).map(norm).filter((t) => t.length > 1);
    if (!toks.length) return -1;
    let best = -1, bestScore = 0, tie = false;
    ROSTER.forEach((r, i) => {
      const rt = (r.name + ' ' + (r.ar || '')).toLowerCase().split(/[\s.-]+/).map(norm);
      const sc = toks.filter((t) => rt.includes(t)).length;
      if (sc > bestScore) { best = i; bestScore = sc; tie = false; } else if (sc && sc === bestScore) tie = true;
    });
    return bestScore >= 2 && !tie ? best : -1;
  }
  function rosterLook(r) {
    const style = r.outfit || (r.g === 'f' ? 'abaya' : 'dishdasha');
    const w = PX.WARDROBE[style] || PX.WARDROBE.dishdasha;
    return { style: PX.WARDROBE[style] ? style : 'dishdasha', skin: 1, main: w.main[0][0], head: w.head[0][0], accent: w.accent[0][0] };
  }
  function renderWho() {
    const box = $('whoList'); box.innerHTML = '';
    const guess = rosterMatch(user && user.name);
    const takenNames = new Set(Object.values(room.participants || {}).map((p) => p && p.name));
    [['ds', 'Data Science', 'علوم البيانات'], ['cyber', 'Cybersecurity', 'الأمن السيبراني']].forEach(([t, en, ar]) => {
      const g = document.createElement('div'); g.className = 'who-group';
      const list = ROSTER.map((r, i) => [r, i]).filter(([r]) => r.track === t);
      g.innerHTML = `<h5><b>${en}</b><span class="ar" lang="ar">${ar} · ${list.length}</span></h5>`;
      const grid = document.createElement('div'); grid.className = 'who-grid';
      list.forEach(([r, i]) => {
        const b = document.createElement('button'); b.className = 'who-btn ' + t + (i === guess ? ' match' : '') + (takenNames.has(r.name) ? ' taken' : '');
        const c = document.createElement('canvas'); c.width = 16; c.height = 24; c.className = 'pixel';
        c.getContext('2d').drawImage(PX.sprite(PX.normalizeLook(rosterLook(r)), 'down', 0), 0, 0);
        b.appendChild(c);
        const sp = document.createElement('span'); sp.dir = 'auto'; sp.textContent = (r.ar || r.name).replace(/-/g, '\u2011'); b.appendChild(sp); // no line break inside "Al-Sawagh"
        b.onclick = () => pickRoster(i);
        grid.appendChild(b);
      });
      g.appendChild(grid); box.appendChild(g);
    });
    if (guess >= 0) setTimeout(() => { const el = box.querySelector('.match'); el && el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 300);
  }
  function pickRoster(i) {
    const r = ROSTER[i]; if (!r) return;
    me.rosterIdx = i; me.notListed = false; sfx('seat');
    const p = me.profile || (me.profile = { look: {} });
    p.name = r.ar || r.name; p.track = r.track;
    if (!p.look || !p.look.style || (r.outfit && p.look.style !== r.outfit)) p.look = rosterLook(r);
    save(); if (navigator.vibrate) navigator.vibrate(15);
    toast(`أهلاً \u2068${U.firstName(p.name)}\u2069 👋`, 1800); // isolate the name so punctuation never jumps sides
    show('sBuild');
  }
  $('btnNotListed').onclick = () => { me.notListed = true; save(); show('sBuild'); };

  // ------------------------------------------------------------ BUILD
  const LABELS = {
    dishdasha: { main: ['Dishdasha color', 'لون الدشداشة'], head: ['Ghutra', 'الغترة / الشماغ'], accent: null },
    suit: { main: ['Suit', 'البدلة'], head: ['Hair', 'الشعر'], accent: ['Tie', 'الكرفتة'] },
    abaya: { main: ['Abaya', 'العباية'], head: ['Hijab', 'الحجاب'], accent: ['Trim', 'التطريز'] },
    equate: { main: ['Coverall', 'الأفرول'], head: ['Hard hat', 'الخوذة'], accent: null },
  };
  // card previews: one fixed, friendly look per outfit
  const CARD_LOOK = {
    dishdasha: { style: 'dishdasha', skin: 1, main: '#f4f4ee', head: '#ffffff', accent: '#141414' },
    suit: { style: 'suit', skin: 1, main: '#14243F', head: '#1b1512', accent: '#2D4BFD' },
    abaya: { style: 'abaya', skin: 1, main: '#18181f', head: '#a995d9', accent: '#d8b35a' },
    equate: { style: 'equate', skin: 1, main: '#1d2f5a', head: '#f2f2f2', accent: '#c9d2dc' },
  };
  let silhouette = null;
  function neutralSprite() {
    if (silhouette) return silhouette;
    const c = document.createElement('canvas'); c.width = 16; c.height = 24; const x = c.getContext('2d');
    x.drawImage(PX.sprite(PX.normalizeLook({ style: 'suit', skin: 1, main: '#888', head: '#888', accent: '#888' }), 'down', 0), 0, 0);
    x.globalCompositeOperation = 'source-in'; x.fillStyle = '#5a6a92'; x.fillRect(0, 0, 16, 24);
    return (silhouette = c);
  }
  let pvDir = 0, pvAnim = 0, pvLoop = false;
  function renderBuild() {
    const p = me.profile, L = p.look;
    $('bName').value = p.name || '';
    $('bName').oninput = () => { p.name = $('bName').value.slice(0, 24); $('pvName').textContent = U.firstName(p.name) || '—'; save(); };
    $('pvName').textContent = U.firstName(p.name) || '—';
    document.querySelectorAll('#segTrack .trk').forEach((b) => {
      b.classList.toggle('on', b.dataset.v === p.track); b.setAttribute('aria-pressed', b.dataset.v === p.track);
      b.onclick = () => { p.track = b.dataset.v; $('gTrack').classList.remove('missing'); save(); renderBuild(); };
    });
    // outfits (nothing preselected)
    const of = $('outfits'); of.innerHTML = '';
    const myR = ROSTER[me.rosterIdx];
    Object.entries(PX.WARDROBE).filter(([st]) => st !== 'equate' || (myR && myR.outfit === 'equate')).forEach(([style, w]) => {
      const b = document.createElement('button'); b.className = 'outfit' + (L.style === style ? ' on' : ''); b.setAttribute('aria-pressed', L.style === style);
      const c = document.createElement('canvas'); c.width = 16; c.height = 24; c.className = 'pixel';
      const demo = L.style === style ? L : Object.assign({}, CARD_LOOK[style] || { style, main: w.main[0][0], head: w.head[0][0], accent: w.accent[0][0] }, { skin: L.skin == null ? 1 : L.skin });
      c.getContext('2d').drawImage(PX.sprite(PX.normalizeLook(demo), 'down', 0), 0, 0);
      b.appendChild(c); b.insertAdjacentHTML('beforeend', `<b lang="ar">${w.label.ar}</b><small>${w.label.en}</small>`);
      b.onclick = () => {
        if (L.style === style) return;
        // pick colours at random once, so no two people start out identical
        L.style = style; L.main = pick(w.main)[0]; L.head = pick(w.head)[0]; L.accent = pick(w.accent)[0];
        $('gOutfit').classList.remove('missing'); save(); renderBuild();
      };
      of.appendChild(b);
    });
    $('colors').hidden = !L.style;
    if (L.style) {
      const w = PX.WARDROBE[L.style] || PX.WARDROBE.dishdasha, lab = LABELS[L.style] || LABELS.dishdasha;
      swatches('swMain', 'lblMain', w.main, 'main', lab.main);
      swatches('swHead', 'lblHead', w.head, 'head', lab.head);
      swatches('swAccent', 'lblAccent', w.accent, 'accent', lab.accent);
      const sk = $('swSkin'); sk.innerHTML = '';
      [['#f6d2ae'], ['#e2b285'], ['#c58c5a'], ['#93603a']].forEach(([c], i) => {
        const s = document.createElement('button'); s.className = 'sw' + (L.skin === i ? ' on' : ''); s.style.background = c; s.setAttribute('aria-label', 'Skin tone ' + (i + 1));
        s.onclick = () => { L.skin = i; save(); renderBuild(); }; sk.appendChild(s);
      });
    }
    $('btnToSeat').innerHTML = me.seat ? 'Save avatar ✓ <span class="ar" lang="ar">حفظ الشخصية</span>' : 'Next: pick a seat → <span class="ar" lang="ar">التالي: اختيار المقعد</span>';
    $('btnToSeat').classList.toggle('dim', !(p.track && L.style));
    if (!pvLoop) { pvLoop = true; requestAnimationFrame(pvFrame); }
  }
  function swatches(id, lblId, opts, key, lab) {
    const box = $(id), group = box.parentElement; box.innerHTML = '';
    if (!lab || opts.length < 2) { group.hidden = true; return; }
    group.hidden = false; $(lblId).innerHTML = `${lab[0]} <span class="ar" lang="ar">${lab[1]}</span>`;
    const L = me.profile.look;
    opts.forEach(([c, name]) => {
      const cur = L[key] === c || (c === 'shemagh' && L.pattern === 'shemagh' && key === 'head');
      const s = document.createElement('button'); s.className = 'sw' + (cur ? ' on' : '') + (c === 'shemagh' ? ' shemagh' : '');
      if (c !== 'shemagh') s.style.background = c; s.title = name; s.setAttribute('aria-label', name);
      s.onclick = () => { L[key] = c; if (key === 'head') L.pattern = c === 'shemagh' ? 'shemagh' : 'plain'; save(); renderBuild(); }; box.appendChild(s);
    });
  }
  const DIRS = ['down', 'right', 'up', 'left'];
  let pvLast = 0, pvTurn = 0;
  function pvFrame(ts) {
    const dt = Math.min(.05, (ts - pvLast) / 1000 || 0); pvLast = ts;
    if (!$('sBuild').hidden && me.profile) {
      const cv = $('pv'), x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, cv.width, cv.height);
      x.fillStyle = 'rgba(98,255,229,.12)'; x.fillRect(16, 100, 64, 4);
      if (me.profile.look && me.profile.look.style) {
        pvAnim += dt * 6; pvTurn += dt; if (pvTurn > 2.4) { pvTurn = 0; pvDir = (pvDir + 1) % 4; }
        PX.drawChar(x, PX.normalizeLook(me.profile.look), DIRS[pvDir], [0, 1, 0, 2][Math.floor(pvAnim) % 4], 48, 104, 4);
      } else {
        // neutral preview until an outfit is chosen
        x.globalAlpha = .55 + .15 * Math.sin(ts / 400); x.drawImage(neutralSprite(), 16, 8, 64, 96); x.globalAlpha = 1;
        x.fillStyle = '#62FFE5'; x.font = '700 30px "CODED Type", "Plus Jakarta Sans", sans-serif'; x.textAlign = 'center'; x.fillText('?', 48, 66);
      }
    }
    requestAnimationFrame(pvFrame);
  }
  $('btnSpin').onclick = () => { pvDir = (pvDir + 1) % 4; pvTurn = 0; };
  $('btnToSeat').onclick = async () => {
    const n = ($('bName').value || '').trim(), p = me.profile;
    const need = (gid, msg) => { const g = $(gid); g.classList.remove('missing'); void g.offsetWidth; g.classList.add('missing'); g.scrollIntoView({ behavior: 'smooth', block: 'center' }); toast(msg); };
    if (!n) { toast('Add your name first · اكتبوا الاسم أول'); $('bName').focus(); return; }
    if (!p.look.style) return need('gOutfit', 'Pick an outfit · اختاروا اللبس');
    if (!p.track) return need('gTrack', 'Pick your track · اختاروا المسار');
    p.name = n; save();
    try { await Store.saveProfile(profilePayload()); synced = true; } catch (e) { console.warn(e); }
    show(me.seat ? 'sHome' : 'sSeat');
    if (me.seat) toast('Avatar updated on the big screen ✓ · تحدّثت الشخصية على الشاشة ✓');
  };

  // ------------------------------------------------------------ SEATS (same map as the classroom on the big screen)
  function bustCanvas(look, h) {
    const cv = document.createElement('canvas'); cv.width = 16; cv.height = h || 14; cv.className = 'pixel';
    const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(PX.sprite(PX.normalizeLook(look), 'down', 0), 0, 0); return cv;
  }
  // Seat map shaped like the room: pods where they really are (back row first), desk in the middle
  function seatButton(s) {
    const id = s.id, owner = room.seats[id];
    const b = document.createElement('button'); b.className = 's'; b.textContent = id; b.setAttribute('aria-label', 'Seat ' + id);
    const mine = user && owner === user.uid, taken = owner && !mine;
    if (taken) {
      b.classList.add('taken'); b.disabled = true;
      const p = room.participants[owner];
      if (p && p.look) { b.textContent = ''; b.appendChild(bustCanvas(p.look)); b.title = p.name; b.setAttribute('aria-label', 'Seat ' + id + ' taken'); }
    }
    if (mine) b.classList.add('mine');
    if (sel === id) b.classList.add('sel');
    b.onclick = () => { if (taken) return; sel = id; $('seatPick').innerHTML = `Seat <b class="mono">${esc(id)}</b> · <span class="ar" lang="ar">مقعد <bdi>${esc(id)}</bdi></span>`; $('btnConfirm').disabled = false; renderSeats(); if (navigator.vibrate) navigator.vibrate(15); };
    return b;
  }
  function renderPods() {
    const g = $('seatGrid'); g.className = 'seats podmap'; g.style.gridTemplateColumns = ''; g.innerHTML = '';
    const rowsOf = {}; LAY.pods.forEach((p) => { (rowsOf[p.r0] = rowsOf[p.r0] || []).push(p); });
    let keys = Object.keys(rowsOf).map(Number).sort((a, z) => a - z); if (LAY.front !== 'bottom') keys = keys.reverse().reverse(); // rows as in the room, top to bottom
    keys.forEach((k) => {
      const line = document.createElement('div'); line.className = 'pod-row';
      rowsOf[k].sort((a, z) => a.c0 - z.c0).forEach((p) => {
        const pod = document.createElement('div'); pod.className = 'pod';
        const isDeskCol = (c) => p.cells.some(([x]) => x === c) && !p.seats.some((st) => st.c === c);
        const isDeskRow = (r) => p.cells.some(([, y]) => y === r) && !p.seats.some((st) => st.r === r);
        const cs = []; for (let c = p.c0; c <= p.c1; c++) cs.push(c); const rs = []; for (let r = p.r0; r <= p.r1; r++) rs.push(r);
        // the desk tiles between the chairs collapse into one narrow strip
        const colKeys = [], colOf = {}; cs.forEach((c) => { const key = isDeskCol(c) ? 'desk' : 'c' + c; if (!colKeys.includes(key)) colKeys.push(key); colOf[c] = colKeys.indexOf(key) + 1; });
        const rowKeys = [], rowOf = {}; rs.forEach((r) => { const key = isDeskRow(r) ? 'desk' : 'r' + r; if (!rowKeys.includes(key)) rowKeys.push(key); rowOf[r] = rowKeys.indexOf(key) + 1; });
        pod.style.gridTemplateColumns = colKeys.map((k2) => (k2 === 'desk' ? '22px' : '1fr')).join(' ');
        pod.style.gridTemplateRows = rowKeys.map((k2) => (k2 === 'desk' ? '14px' : '44px')).join(' ');
        const dc = p.cells.map(([x]) => colOf[x]), dr = p.cells.map(([, y]) => rowOf[y]);
        const desk = document.createElement('div'); desk.className = 'pdesk';
        desk.style.gridColumn = Math.min(...dc) + ' / ' + (Math.max(...dc) + 1); desk.style.gridRow = Math.min(...dr) + ' / ' + (Math.max(...dr) + 1);
        pod.appendChild(desk);
        p.seats.forEach((st) => { const b = seatButton(st); b.style.gridColumn = colOf[st.c]; b.style.gridRow = rowOf[st.r]; pod.appendChild(b); });
        line.appendChild(pod);
      });
      g.appendChild(line);
    });
    if (LAY.grid.some((row) => row.includes('T'))) { const t = document.createElement('div'); t.className = 'pod-front'; t.innerHTML = 'Instructors · <span class="ar" lang="ar">المدربين</span>'; LAY.front === 'bottom' ? g.appendChild(t) : g.prepend(t); }
  }
  function renderSeats() {
    const podded = LAY.pods && LAY.pods.length && LAY.seats.every((st) => LAY.pods.some((p) => p.seats.includes(st)));
    if (podded) { renderPods(); seatFooter(); return; }
    const g = $('seatGrid'), first = LAY.chart[0];
    g.className = 'seats';
    g.style.gridTemplateColumns = '14px ' + (first ? first.cells.map((c) => (c === null ? '8px' : 'minmax(31px, 1fr)')).join(' ') : '');
    g.innerHTML = '';
    LAY.chart.forEach((row) => {
      const lt = document.createElement('div'); lt.className = 'rowl'; lt.textContent = row.letter; g.appendChild(lt);
      row.cells.forEach((s) => {
        if (s === null) { g.appendChild(Object.assign(document.createElement('div'), { className: 'aisle' })); return; }
        if (!s) { g.appendChild(Object.assign(document.createElement('div'), { className: 's none' })); return; }
        const id = s.id, owner = room.seats[id];
        const b = document.createElement('button'); b.className = 's'; b.textContent = id; b.setAttribute('aria-label', 'Seat ' + id);
        const mine = user && owner === user.uid, taken = owner && !mine;
        if (taken) {
          b.classList.add('taken'); b.disabled = true;
          const p = room.participants[owner];
          if (p && p.look) { b.textContent = ''; b.appendChild(bustCanvas(p.look)); b.title = p.name; b.setAttribute('aria-label', 'Seat ' + id + ' taken'); }
        }
        if (mine) b.classList.add('mine');
        if (sel === id) b.classList.add('sel');
        b.onclick = () => { if (taken) return; sel = id; $('seatPick').innerHTML = `Seat <b class="mono">${esc(id)}</b> · <span class="ar" lang="ar">مقعد <bdi>${esc(id)}</bdi></span>`; $('btnConfirm').disabled = false; renderSeats(); if (navigator.vibrate) navigator.vibrate(15); };
        g.appendChild(b);
      });
    });
    seatFooter();
  }
  function seatFooter() {
    const top = LAY.front !== 'bottom';
    $('pStageTop').hidden = !top; $('pStageBottom').hidden = top;
    $('pDoor').hidden = !LAY.doorSide; $('pDoor').className = 'door-mark ' + (LAY.doorSide || '').replace('-', ' ');
    if (sel && room.seats[sel] && (!user || room.seats[sel] !== user.uid)) { sel = null; $('btnConfirm').disabled = true; $('seatPick').innerHTML = 'Someone just took it 😅 Pick another · <span class="ar" lang="ar">أحد سبقكم 😅 اختاروا غيره</span>'; }
    if (!sel) $('btnConfirm').disabled = true;
    const free = LAY.ids.filter((id) => !room.seats[id] || (user && room.seats[id] === user.uid)).length;
    if (!free) $('seatPick').innerHTML = 'All seats are taken. Please ask the CODED team · <span class="ar" lang="ar">كل المقاعد محجوزة، كلّموا فريق كودد</span>';
  }
  $('btnConfirm').onclick = async () => {
    if (!sel) return; const b = $('btnConfirm'); b.disabled = true;
    try {
      const r = await Store.claimSeat(sel);
      if (!r.ok) { toast('Someone just took it 😅 Pick another · أحد سبقكم 😅 اختاروا غيره'); sel = null; renderSeats(); return; }
      me.seat = sel; sel = null; save(); confetti(); sfx('coin'); show('sHome');
      toast(`Seat ${me.seat} is yours! 🎉 · المقعد ${me.seat} صار لكم`, 2800);
    } catch (e) { toast('Not saved. Check the internet · ما انحفظ، تأكدوا من الإنترنت'); b.disabled = false; }
  };
  $('btnBack1').onclick = () => show('sBuild');

  // ------------------------------------------------------------ HOME
  const CHECK = {
    ds: [
      ['problem', 'Problem, user & success metric defined', 'تحديد المشكلة والمستخدم ومقياس النجاح'],
      ['data', 'Data cleaned & explored (EDA)', 'تنظيف البيانات واستكشافها (EDA)'],
      ['baseline', 'Baseline model to beat', 'نموذج أساسي للمقارنة'],
      ['model', 'Model trained & tested on unseen data', 'تدريب النموذج واختباره على بيانات جديدة'],
      ['viz', 'Dashboard / visuals tell the story', 'لوحة بيانات ورسوم توضّح القصة'],
      ['insight', '3 insights in plain language', '٣ استنتاجات بلغة بسيطة'],
      ['ethics', 'Data limits & bias noted', 'توضيح حدود البيانات والتحيّز'],
    ],
    cyber: [
      ['problem', 'Scope & rules of engagement agreed', 'تحديد النطاق وقواعد العمل'],
      ['lab', 'Isolated lab environment ready', 'تجهيز بيئة مختبر معزولة'],
      ['threat', 'Threat model & attack surface mapped', 'نمذجة التهديدات وتحديد سطح الهجوم'],
      ['findings', 'Findings documented with severity', 'توثيق الثغرات مع درجة الخطورة'],
      ['evidence', 'Evidence: screenshots, logs, PoC', 'الأدلة: صور وسجلات وإثبات مفهوم'],
      ['mitigate', 'Mitigation & hardening plan', 'خطة المعالجة والتحصين'],
      ['exec', 'One-slide summary for non-technical people', 'ملخص بشريحة وحدة لغير المختصين'],
    ],
    common: [
      ['repo', 'Code on GitHub, no secrets or keys', 'الكود على GitHub بدون كلمات سر أو مفاتيح'],
      ['readme', 'README: how to run it + screenshots', 'README: طريقة التشغيل مع صور'],
      ['slides', 'Slides: problem → solution → impact', 'العرض: المشكلة ← الحل ← الأثر'],
      ['rehearse', 'Demo rehearsed 3× with a timer', 'بروفة العرض ٣ مرات مع التوقيت'],
      ['backup', 'Plan B: recorded demo video', 'خطة بديلة: فيديو مسجّل للعرض'],
      ['linkedin', 'LinkedIn & portfolio updated', 'تحديث LinkedIn والبورتفوليو'],
      ['thanks', 'Thank-you to your instructors', 'كلمة شكر للمدربين'],
    ],
    end: [['sleep', 'Good sleep before Demo Day 😴', 'نوم زين قبل يوم العرض 😴']],
  };
  // wrap Latin words inside Arabic text in <bdi> so they keep their order
  const bidiAr = (t) => esc(t).replace(/([A-Za-z][A-Za-z0-9.+#/ -]*[A-Za-z0-9)]|[A-Za-z])/g, '<bdi>$1</bdi>');
  const today = U.today();

  // linked to the big screen? (Firebase: always; local mode: the screen says hello on the channel)
  function setLive() {
    const live = Store.screenLinked;
    $('liveDot').classList.toggle('on', live);
    $('liveTxt').textContent = live ? '● Connected to the big screen · متصل بالشاشة' : '● Not connected to screen · الشاشة مو متصلة';
    $('liveTxt').classList.toggle('off', !live);
    $('offNote').hidden = live;
  }
  Store.on('screen', setLive); setInterval(setLive, 4000);
  function renderHome() {
    const p = me.profile, tr = CFG.tracks[p.track] || CFG.tracks.ds;
    $('pass').classList.toggle('cyber', p.track === 'cyber');
    $('passName').textContent = p.name;
    $('passTrack').innerHTML = `${tr.icon} ${tr.en}<span class="ar" lang="ar">${tr.ar}</span>`;
    $('passSeat').textContent = me.seat || '—';
    $('passWeek').textContent = CFG.currentWeek + '/' + CFG.totalWeeks;
    $('passCode').textContent = Store.ROOM.toUpperCase();
    const pc = $('passAv').getContext('2d'); pc.imageSmoothingEnabled = false; pc.clearRect(0, 0, 48, 56);
    PX.drawChar(pc, PX.normalizeLook(p.look), 'down', 0, 24, 54, 2);
    setLive();
    // today
    if (today) {
      $('todayCard').hidden = false;
      $('tdTag').textContent = today.tag; $('tdEn').textContent = today.en; $('tdAr').textContent = today.ar;
      $('tdQen').textContent = today.phone.en; $('tdQar').textContent = today.phone.ar;
    }
    // chips
    const ch = $('chips'); ch.innerHTML = '';
    M.shouts.map((s) => (me.profile && me.profile.track === 'cyber' && M.shoutsCyber && M.shoutsCyber[s]) || s).forEach((s) => { const b = document.createElement('button'); b.className = 'chip'; b.dir = 'auto'; b.textContent = s; b.onclick = () => shout(s); ch.appendChild(b); });
    renderWish(); renderKudos(); renderChecklist();
    $('note').value = me.note || '';
    hypeState();
  }

  // ---- today's prompt opens the matching feature
  $('tdGo').onclick = () => {
    const t = today && today.phone.type;
    const go = (card, input, ph) => { $(card).scrollIntoView({ behavior: 'smooth', block: 'center' }); $(card).classList.remove('flash'); void $(card).offsetWidth; $(card).classList.add('flash'); if (input) { if (ph) $(input).placeholder = ph; setTimeout(() => $(input).focus({ preventScroll: true }), 450); } };
    if (t === 'kudos') go('cardKudos', 'kdSearch');
    else if (t === 'wish') go('cardWish', 'wishIn');
    else if (t === 'capsule') go('note', 'note', today.phone.en);
    else go('cardSay', 'sayIn', today.phone.en);
  };

  // ---- shouts
  let lastShout = 0;
  const sfx = (n) => { if (window.SFX) window.SFX.play(n); };
  async function shout(text) {
    text = String(text || '').trim(); if (!text) return;
    if (Date.now() - lastShout < 4000) { toast('Easy 😄 wait a few seconds · شوي شوي 😄 ثواني وترجعون'); return; }
    lastShout = Date.now();
    try { await Store.sendEvent('shout', text); sfx('pop'); toast('On the big screen ✓ · طلعت على الشاشة ✓'); (me.sent = me.sent || []).push({ text, at: Date.now() }); me.sent = me.sent.slice(-30); save(); }
    catch (e) { toast('Not sent. Check the internet · ما انرسلت، تأكدوا من الإنترنت'); }
  }
  $('sayForm').onsubmit = (e) => { e.preventDefault(); shout($('sayIn').value); $('sayIn').value = ''; };
  function hypeState() {
    const b = $('btnHype'), left = Math.ceil(((me.lastHype || 0) + 20000 - Date.now()) / 1000);
    if (left > 0) { b.disabled = true; b.querySelector('.hl').textContent = `🔥 Recharging ${left}s… · يشحن`; setTimeout(hypeState, 1000); }
    else { b.disabled = false; b.querySelector('.hl').textContent = '🔥 HYPE THE ROOM 🔥'; }
  }
  $('btnHype').onclick = async () => {
    sfx('hype');
    try { await Store.sendEvent('hype', ''); me.lastHype = Date.now(); me.hypes = (me.hypes || 0) + 1; save(); confetti(40); hypeState(); toast('Fireworks on the big screen! 🎆 · يا سلام 🎆'); }
    catch (e) { toast('Not sent. Check the internet · ما انرسلت، تأكدوا من الإنترنت'); }
  };

  // ---- Wall of Wishes (3 per phone)
  function renderWish() {
    const sent = (me.wishes || []).length, left = Math.max(0, WISH_MAX - sent);
    $('wishLeft').textContent = left ? `${left} left · باقي ${left}` : '';
    $('btnWish').disabled = !left; $('wishIn').disabled = !left;
    if (!left) $('wishIn').placeholder = '3 messages sent. Thank you! ❤\nوصلتوا الحد، شكراً لكم';
    const st = $('wishStarters'); st.innerHTML = '';
    if (left) (M.wishStarters || []).forEach((s) => { const b = document.createElement('button'); b.className = 'chip'; b.dir = 'auto'; b.textContent = s; b.onclick = () => { const i = $('wishIn'); i.value = s.replace(/…$/, ' '); i.focus(); }; st.appendChild(b); });
  }
  $('btnWish').onclick = async () => {
    sfx('wish');
    const t = $('wishIn').value.trim();
    if (!t) { toast('Write your message first · اكتبوا الرسالة أول'); $('wishIn').focus(); return; }
    if ((me.wishes || []).length >= WISH_MAX) return;
    $('btnWish').disabled = true;
    try {
      await Store.sendEvent('wish', t);
      (me.wishes = me.wishes || []).push({ text: t, at: Date.now() }); save();
      $('wishIn').value = ''; confetti(30);
      toast('Your message is flying on the big screen 🏮 · رسالتكم طايرة على الشاشة', 3200);
    } catch (e) { toast('Not sent. Check the internet · ما انرسلت، تأكدوا من الإنترنت'); }
    renderWish();
  };

  // ---- Kudos
  let kdTo = null, kdWhy = null, lastKudos = 0;
  function renderKudos() {
    const q = ($('kdSearch').value || '').trim().toLowerCase();
    const staff = (CFG.staff || []).map((s) => [s.id, { name: s.name, track: 'staff', look: s.look }]);
    const list = staff; // thanks go to the instructors only
    const shown = list.filter(([, p]) => !q || String(p.name).toLowerCase().includes(q)).slice(0, 24);
    const box = $('kdPeople'); box.innerHTML = '';
    shown.forEach(([uid, p]) => {
      const b = document.createElement('button'); b.className = 'person' + (kdTo === uid ? ' on' : '') + (p.track === 'cyber' ? ' cy' : p.track === 'staff' ? ' staff' : ' ds');
      b.appendChild(bustCanvas(p.look, 16)); const s = document.createElement('span'); s.dir = 'auto'; s.textContent = U.firstName(p.name); b.appendChild(s);
      b.setAttribute('aria-pressed', kdTo === uid);
      b.onclick = () => { kdTo = uid; renderKudos(); }; box.appendChild(b);
    });
    $('kdEmpty').hidden = list.length > 0;
    $('kdSearch').hidden = list.length < 6;
    const rs = $('kdReasons'); rs.innerHTML = ''; rs.hidden = !list.length;
    (M.kudos || []).forEach((r) => { const b = document.createElement('button'); b.className = 'chip' + (kdWhy === r.key ? ' on' : ''); b.dir = 'auto'; b.textContent = r.ar; b.title = r.en; b.onclick = () => { kdWhy = r.key; renderKudos(); }; rs.appendChild(b); });
    $('btnKudos').hidden = !list.length;
    $('btnKudos').disabled = !(kdTo && kdWhy && kudosTarget(kdTo));
  }
  $('kdSearch').oninput = renderKudos;
  const kudosTarget = (id) => room.participants[id] || (CFG.staff || []).find((s) => s.id === id) || null;
  $('btnKudos').onclick = async () => {
    if (!kdTo || !kdWhy) return;
    if (Date.now() - lastKudos < 8000) { toast('Easy 😄 wait a few seconds · شوي شوي 😄 ثواني وترجعون'); return; }
    lastKudos = Date.now();
    const to = kudosTarget(kdTo);
    try {
      await Store.sendEvent('kudos', kdTo + '|' + kdWhy); sfx('sparkle');
      (me.kudosOut = me.kudosOut || []).push({ to: kdTo, why: kdWhy, at: Date.now() }); save();
      toast(`Kudos sent to ${U.firstName(to && to.name)} ⭐ · وصل الشكر`); confetti(30);
      kdTo = null; kdWhy = null; renderKudos();
    } catch (e) { toast('Not sent. Check the internet · ما انرسلت، تأكدوا من الإنترنت'); }
  };

  // ---- checklist
  function renderChecklist() {
    const tr = me.profile.track === 'cyber' ? 'cyber' : 'ds';
    const items = CHECK[tr].concat(CHECK.common, CHECK.end);
    me.checklist = me.checklist || {};
    const ul = $('checklist'); ul.innerHTML = '';
    items.forEach(([k, en, ar]) => {
      const li = document.createElement('li'); li.className = me.checklist[k] ? 'done' : '';
      li.setAttribute('role', 'checkbox'); li.setAttribute('aria-checked', !!me.checklist[k]); li.tabIndex = 0;
      li.innerHTML = `<span class="box"></span><span class="t">${esc(en)}<span class="ar" lang="ar">${bidiAr(ar)}</span></span>`;
      li.onclick = () => {
        me.checklist[k] = !me.checklist[k]; save(); renderChecklist(); if (me.checklist[k]) sfx('seat');
        if (navigator.vibrate) navigator.vibrate(12);
        const done = items.filter(([kk]) => me.checklist[kk]).length;
        if (me.checklist[k] && done === items.length) { confetti(120); toast('Ready for Demo Day! 🏆 · كفو! جاهزين ليوم العرض 🏆', 3500); Store.sendEvent('shout', 'Capstone checklist 100% ✅ كفو').catch(() => {}); }
      };
      ul.appendChild(li);
    });
    const pct = Math.round(items.filter(([k]) => me.checklist[k]).length / items.length * 100);
    $('ckFill').style.width = pct + '%'; $('ckPct').textContent = pct + '%';
    $('ckMsg').innerHTML = pct === 100 ? 'Ready for Demo Day! 🏆 · <span class="ar" lang="ar">كفو! جاهزين ليوم العرض 🏆</span>'
      : pct >= 80 ? 'Almost ready! · <span class="ar" lang="ar">قربتوا!</span>'
      : pct >= 50 ? 'Halfway there 💪 · <span class="ar" lang="ar">نص الطريق 💪</span>'
      : 'Start with one item. Small steps count. · <span class="ar" lang="ar">ابدوا بخطوة وحدة، كل خطوة تفرق</span>';
  }
  let noteT; $('note').oninput = () => { clearTimeout(noteT); noteT = setTimeout(() => { me.note = $('note').value; save(); }, 300); };
  $('btnEditAv').onclick = () => show('sBuild');
  $('btnEditSeat').onclick = () => { sel = null; show('sSeat'); };
  $('btnOut').onclick = async () => { if (confirm('Sign out? Your avatar, checklist and notes stay saved on this device.\nتبون تطلعون؟ الشخصية والقائمة والملاحظات تبقى محفوظة على هالجهاز.')) await Store.signOut(); };
  let qi = 0; setInterval(() => { if ($('sHome').hidden) return; const m = M.hero[qi++ % M.hero.length]; $('qAr').textContent = m.ar; $('qEn').textContent = m.en; }, 6000);

  // ------------------------------------------------------------ STORY CARD (1080×1920 PNG)
  async function storyCard() {
    try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]); } catch (e) {}
    const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'), p = me.profile, tr = CFG.tracks[p.track] || CFG.tracks.ds;
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#14243F'); g.addColorStop(1, '#00112F'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const rg = x.createRadialGradient(W / 2, 960, 40, W / 2, 960, 620); rg.addColorStop(0, tr.color + '88'); rg.addColorStop(1, tr.color + '00'); x.fillStyle = rg; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(98,255,229,.07)'; x.lineWidth = 2; for (let i = 0; i <= W; i += 60) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let i = 0; i <= H; i += 60) { x.beginPath(); x.moveTo(0, i); x.lineTo(W, i); x.stroke(); }
    for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(255,255,255,${.3 + Math.random() * .6})`; const s = Math.random() < .2 ? 6 : 3; x.fillRect(Math.floor(Math.random() * W / 3) * 3, Math.floor(Math.random() * 200) * 3, s, s); }
    const bar = x.createLinearGradient(0, 0, W, 0); bar.addColorStop(0, '#C466EF'); bar.addColorStop(1, '#2D4BFD'); x.fillStyle = bar; x.fillRect(0, 0, W, 16); x.fillRect(0, H - 16, W, 16);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
    x.font = '800 54px "CODED Type", "Plus Jakarta Sans", sans-serif'; x.fillText('CODED · Capstone Week', W / 2, 170);
    x.fillStyle = '#62FFE5'; x.font = '600 34px "JetBrains Mono", monospace'; x.fillText('$ git tag -a v1.0 -m "graduated"', W / 2, 240);
    x.fillStyle = '#fff'; x.font = '700 76px "CODED Type", "Reem Kufi", "Tajawal", sans-serif'; x.direction = 'rtl'; x.fillText(CFG.classOf ? CFG.classOf.ar : 'دفعة ٢٠٢٦', W / 2, 370); x.direction = 'ltr';
    x.font = '800 52px "CODED Type", "Plus Jakarta Sans", sans-serif'; x.fillText(CFG.classOf ? CFG.classOf.en : 'Class of 2026', W / 2, 460);
    // avatar
    x.imageSmoothingEnabled = false;
    x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(W / 2, 1268, 230, 34, 0, 0, 7); x.fill();
    PX.drawChar(x, PX.normalizeLook(p.look), 'down', 0, W / 2, 1270, 26);
    // name & track
    const name = String(p.name || '');
    x.fillStyle = '#fff'; let fs = 112; x.font = `800 ${fs}px "CODED Type", "Plus Jakarta Sans", "Tajawal", sans-serif`;
    while (x.measureText(name).width > W - 140 && fs > 60) { fs -= 6; x.font = `800 ${fs}px "CODED Type", "Plus Jakarta Sans", "Tajawal", sans-serif`; }
    x.direction = U.isArabic(name) ? 'rtl' : 'ltr'; x.fillText(name, W / 2, 1400); x.direction = 'ltr';
    const tt = `${tr.en} · ${tr.ar}`; x.font = '800 46px "CODED Type", "Plus Jakarta Sans", "Tajawal", sans-serif'; const tw = x.measureText(tt).width + 80;
    x.fillStyle = tr.color; x.beginPath(); x.roundRect ? x.roundRect(W / 2 - tw / 2, 1470, tw, 88, 44) : x.rect(W / 2 - tw / 2, 1470, tw, 88); x.fill();
    x.fillStyle = '#fff'; x.fillText(tt, W / 2, 1516);
    // seat + week
    x.font = '40px "Press Start 2P", "JetBrains Mono", monospace'; x.fillStyle = '#62FFE5';
    x.fillText(`SEAT ${me.seat || '—'}  ·  WEEK ${CFG.currentWeek}/${CFG.totalWeeks} ✓`, W / 2, 1650);
    x.font = '700 44px "CODED Type", "Tajawal", sans-serif'; x.fillStyle = '#fff'; x.direction = 'rtl'; x.fillText('١٠ أسابيع… وخلصنا!', W / 2, 1760); x.direction = 'ltr';
    x.font = '700 34px "CODED Type", "Plus Jakarta Sans", sans-serif'; x.fillStyle = 'rgba(255,255,255,.75)'; x.fillText('#CODED  #CapstoneWeek', W / 2, 1830);
    return new Promise((res) => c.toBlob(res, 'image/png'));
  }
  $('btnShare').onclick = async () => {
    const b = $('btnShare'); b.disabled = true;
    try {
      const blob = await storyCard(); if (!blob) throw new Error('no image');
      const fname = 'coded-capstone-' + (U.firstName(me.profile.name) || 'me').toLowerCase().replace(/[^a-z0-9؀-ۿ]+/g, '-') + '.png';
      const file = new File([blob], fname, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'CODED Capstone Week', text: '١٠ أسابيع… وخلصنا! #CODED #CapstoneWeek' }).catch(() => {});
      } else {
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fname; document.body.appendChild(a); a.click();
        setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
        toast('Saved to your photos · انحفظت');
      }
    } catch (e) { console.warn(e); toast('Something went wrong. Please try again. · صار خطأ، حاولوا مرة ثانية'); }
    b.disabled = false;
  };

  // ------------------------------------------------------------ START
  loginScreen();
  Store.on('auth', onAuth);
  Store.on('authError', (e) => { show('sLogin'); loginErr(e); });
  Store.on('room', (st) => {
    room = st;
    if (!$('sSeat').hidden) renderSeats();
    if (!$('sHome').hidden && me.profile) renderKudos();
    if (user && me.seat && room.seats[me.seat] && room.seats[me.seat] !== user.uid) {
      me.seat = null; save(); toast('Your seat changed. Please pick again · تغيّر مقعدكم، اختاروا من جديد', 3500); show('sSeat');
    }
  });

  // sound on/off
  (function () {
    const b = $('sndBtn'); if (!b || !window.SFX) return;
    const upd = () => { b.textContent = SFX.enabled ? '🔊' : '🔇'; };
    b.onclick = () => { SFX.toggle(); upd(); }; SFX.onChange(upd); upd();
  })();

  // kudos for me
  Store.on('event', (ev) => {
    if (!ev || ev.type !== 'kudos' || !user) return;
    const [to, why] = String(ev.text || '').split('|');
    if (to !== user.uid || ev.uid === user.uid) return;
    me.kudosIn = me.kudosIn || []; const key = ev.id || ev.ts;
    if (me.kudosIn.some((k) => k.id === key)) return;
    me.kudosIn.push({ id: key, from: ev.name, why, at: Date.now() }); save();
    const nm = U.firstName(ev.name);
    toast(`You got kudos from ${nm}! ⭐ · وصلكم شكر من ${nm} ⭐`, 4000); confetti(50);
  });
  Store.init().catch((e) => { console.error(e); loginErr(e); });
})();
