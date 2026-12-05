/* =========================================================================
   CODED Capstone Huddle — phone flow
   Everything the participant does is saved on their phone (localStorage),
   so closing the tab or coming back tomorrow keeps their avatar, seat,
   checklist and notes.
   ========================================================================= */
(function () {
  'use strict';
  const CFG = window.HUDDLE_CONFIG, M = window.HUDDLE_MESSAGES, U = window.HuddleUtil;
  const $ = (id) => document.getElementById(id);
  const ME_KEY = 'huddle:me:' + Store.ROOM;
  let me = load();
  let room = { participants: {}, seats: {} };
  let sel = null, synced = false, user = null;

  function load() { try { return JSON.parse(localStorage.getItem(ME_KEY)) || {}; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem(ME_KEY, JSON.stringify(me)); } catch (e) {} }

  function show(id) {
    document.querySelectorAll('.screen-s').forEach((s) => { s.hidden = s.id !== id; });
    scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    if (id === 'sBuild') renderBuild();
    if (id === 'sSeat') renderSeats();
    if (id === 'sHome') renderHome();
  }
  function toast(msg, ms) {
    const t = $('jtoast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, ms || 2200);
  }
  function confetti(n) {
    const cols = ['#C466EF', '#2D9BFD', '#62FFE5', '#FAAC37', '#F72961', '#fff', '#007a3d', '#ce1126'];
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
    const lines = ['$ ssh you@coded-campus', '> verifying capstone access…', '> week ' + CFG.currentWeek + '/' + CFG.totalWeeks + ' ✓  status: almost there', '> ready. أهلاً وسهلاً 👋'];
    let i = 0, j = 0; const el = $('term');
    (function type() {
      if (i >= lines.length) return;
      el.textContent += lines[i][j++] || ''; if (j > lines[i].length) { el.textContent += '\n'; i++; j = 0; setTimeout(type, 220); } else setTimeout(type, 18);
    })();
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
    if (e === 'domain' || (e && e.message === 'domain')) el.innerHTML = `Please use your CODED email (${doms}).<br><span class="ar">استخدم إيميل كودد لو سمحت</span>`;
    else el.textContent = 'Sign-in did not finish: ' + ((e && (e.code || e.message)) || e);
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
  function onAuth(u) {
    user = u;
    if (!u) { synced = false; show('sLogin'); return; }
    if (me.uid && me.uid !== u.uid) me = {};
    me.uid = u.uid; save();
    if (!me.profile) {
      me.profile = { name: u.name || '', track: 'ds', look: { style: 'dishdasha', skin: 1, main: '#f4f4ee', head: '#ffffff', accent: '#141414' } };
      save(); show('sBuild'); return;
    }
    syncUp();
    show(me.seat ? 'sHome' : 'sSeat');
  }
  async function syncUp() {
    if (synced || !user || !me.profile) return; synced = true;
    try {
      await Store.saveProfile(profilePayload());
      if (me.seat) { const r = await Store.claimSeat(me.seat); if (!r.ok) { me.seat = null; save(); toast('Your old seat was taken — pick a new one · مقعدك انحجز، اختر غيره', 3500); show('sSeat'); } }
    } catch (e) { console.warn(e); synced = false; }
  }
  const profilePayload = () => ({ name: me.profile.name, track: me.profile.track, look: PX.normalizeLook(me.profile.look), seat: me.seat || null });

  // ------------------------------------------------------------ BUILD
  const LABELS = {
    dishdasha: { main: ['Dishdasha color', 'لون الدشداشة'], head: ['Ghutra', 'الغترة / الشماغ'], accent: null },
    suit: { main: ['Suit', 'البدلة'], head: ['Hair', 'الشعر'], accent: ['Tie', 'الكرفتة'] },
    abaya: { main: ['Abaya', 'العباية'], head: ['Hijab', 'الحجاب'], accent: ['Trim', 'التطريز'] },
  };
  let pvDir = 0, pvAnim = 0, pvLoop = false;
  function renderBuild() {
    const p = me.profile, L = p.look;
    $('bName').value = p.name || '';
    $('bName').oninput = () => { p.name = $('bName').value.slice(0, 24); $('pvName').textContent = U.firstName(p.name) || '—'; save(); };
    $('pvName').textContent = U.firstName(p.name) || '—';
    document.querySelectorAll('#segTrack .trk').forEach((b) => { b.classList.toggle('on', b.dataset.v === p.track); b.onclick = () => { p.track = b.dataset.v; save(); renderBuild(); }; });
    // outfits
    const of = $('outfits'); of.innerHTML = '';
    Object.entries(PX.WARDROBE).forEach(([style, w]) => {
      const b = document.createElement('button'); b.className = 'outfit' + (L.style === style ? ' on' : '');
      const c = document.createElement('canvas'); c.width = 16; c.height = 24; c.className = 'pixel';
      const demo = L.style === style ? L : { style, skin: L.skin, main: w.main[0][0], head: w.head[0][0], accent: w.accent[0][0] };
      c.getContext('2d').drawImage(PX.sprite(PX.normalizeLook(demo), 'down', 0), 0, 0);
      b.appendChild(c); b.insertAdjacentHTML('beforeend', `<b>${w.label.ar}</b><small>${w.label.en}</small>`);
      b.onclick = () => {
        if (L.style !== style) { L.style = style; L.main = w.main[0][0]; L.head = w.head[0][0]; L.accent = w.accent[0][0]; save(); renderBuild(); }
      };
      of.appendChild(b);
    });
    const w = PX.WARDROBE[L.style], lab = LABELS[L.style];
    swatches('swMain', 'lblMain', w.main, 'main', lab.main);
    swatches('swHead', 'lblHead', w.head, 'head', lab.head);
    swatches('swAccent', 'lblAccent', w.accent, 'accent', lab.accent);
    const sk = $('swSkin'); sk.innerHTML = '';
    [['#f6d2ae'], ['#e2b285'], ['#c58c5a'], ['#93603a']].forEach(([c], i) => {
      const s = document.createElement('button'); s.className = 'sw' + (L.skin === i ? ' on' : ''); s.style.background = c; s.setAttribute('aria-label', 'Skin ' + (i + 1));
      s.onclick = () => { L.skin = i; save(); renderBuild(); }; sk.appendChild(s);
    });
    if (!pvLoop) { pvLoop = true; requestAnimationFrame(pvFrame); }
  }
  function swatches(id, lblId, opts, key, lab) {
    const box = $(id), group = box.parentElement; box.innerHTML = '';
    if (!lab || opts.length < 2) { group.hidden = true; return; }
    group.hidden = false; $(lblId).innerHTML = `${lab[0]} <span class="ar">${lab[1]}</span>`;
    const L = me.profile.look;
    opts.forEach(([c, name]) => {
      const s = document.createElement('button'); s.className = 'sw' + (L[key] === c ? ' on' : '') + (c === 'shemagh' ? ' shemagh' : '');
      if (c !== 'shemagh') s.style.background = c; s.title = name; s.setAttribute('aria-label', name);
      s.onclick = () => { L[key] = c; save(); renderBuild(); }; box.appendChild(s);
    });
  }
  const DIRS = ['down', 'right', 'up', 'left'];
  let pvLast = 0, pvTurn = 0;
  function pvFrame(ts) {
    const dt = Math.min(.05, (ts - pvLast) / 1000 || 0); pvLast = ts;
    if (!$('sBuild').hidden && me.profile) {
      pvAnim += dt * 6; pvTurn += dt; if (pvTurn > 2.4) { pvTurn = 0; pvDir = (pvDir + 1) % 4; }
      const cv = $('pv'), x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, cv.width, cv.height);
      x.fillStyle = 'rgba(98,255,229,.12)'; x.fillRect(16, 100, 64, 4);
      PX.drawChar(x, PX.normalizeLook(me.profile.look), DIRS[pvDir], [0, 1, 0, 2][Math.floor(pvAnim) % 4], 48, 104, 4);
    }
    requestAnimationFrame(pvFrame);
  }
  $('btnSpin').onclick = () => { pvDir = (pvDir + 1) % 4; pvTurn = 0; };
  $('btnToSeat').onclick = async () => {
    const n = ($('bName').value || '').trim();
    if (!n) { toast('Write your name first · اكتب اسمك'); $('bName').focus(); return; }
    me.profile.name = n; save();
    try { await Store.saveProfile(profilePayload()); synced = true; } catch (e) { console.warn(e); }
    show(me.seat ? 'sHome' : 'sSeat');
    if (me.seat) toast('Avatar updated on the big screen ✓ · تم التحديث');
  };

  // ------------------------------------------------------------ SEATS
  function renderSeats() {
    const { rows, perRow, aisleAfter } = CFG.seats, g = $('seatGrid');
    g.style.gridTemplateColumns = Array.from({ length: perRow + (aisleAfter ? 1 : 0) }, (_, i) => (aisleAfter && i === aisleAfter ? '.35fr' : '1fr')).join(' ');
    g.innerHTML = '';
    for (let r = 0; r < rows; r++) for (let c = 1; c <= perRow; c++) {
      if (aisleAfter && c === aisleAfter + 1) { const a = document.createElement('div'); a.className = 'aisle'; g.appendChild(a); }
      const id = String.fromCharCode(65 + r) + c, owner = room.seats[id];
      const b = document.createElement('button'); b.className = 's'; b.textContent = id;
      const mine = user && owner === user.uid, taken = owner && !mine;
      if (taken) {
        b.classList.add('taken'); b.disabled = true;
        const p = room.participants[owner];
        if (p && p.look) { b.textContent = ''; const cv = document.createElement('canvas'); cv.width = 16; cv.height = 14; cv.getContext('2d').drawImage(PX.sprite(PX.normalizeLook(p.look), 'down', 0), 0, 0); b.appendChild(cv); b.title = p.name; }
      }
      if (mine) b.classList.add('mine');
      if (sel === id) b.classList.add('sel');
      b.onclick = () => { if (taken) return; sel = id; $('seatPick').innerHTML = `Seat <b>${id}</b> · <span class="ar">مقعد ${id}</span>`; $('btnConfirm').disabled = false; renderSeats(); if (navigator.vibrate) navigator.vibrate(15); };
      g.appendChild(b);
    }
    if (sel && room.seats[sel] && (!user || room.seats[sel] !== user.uid)) { sel = null; $('btnConfirm').disabled = true; $('seatPick').innerHTML = 'That seat was just taken · <span class="ar">انحجز، اختر غيره</span>'; }
    if (!sel) $('btnConfirm').disabled = true;
  }
  $('btnConfirm').onclick = async () => {
    if (!sel) return; const b = $('btnConfirm'); b.disabled = true;
    try {
      const r = await Store.claimSeat(sel);
      if (!r.ok) { toast('Someone just took it 😅 · أحد سبقك'); sel = null; renderSeats(); return; }
      me.seat = sel; sel = null; save(); confetti(); show('sHome');
      toast(`Seat ${me.seat} is yours! · المقعد لك 🎉`, 2600);
    } catch (e) { toast('Could not save — check internet · تأكد من الإنترنت'); b.disabled = false; }
  };
  $('btnBack1').onclick = () => show('sBuild');

  // ------------------------------------------------------------ HOME
  const CHECK = {
    common: [['problem', 'Problem & scope locked', 'تحديد المشكلة والنطاق'], ['repo', 'Code pushed to GitHub', 'رفع الكود على GitHub'], ['readme', 'README & documentation', 'التوثيق و README'], ['slides', 'Slides ready', 'العرض التقديمي جاهز'], ['rehearse', 'Demo rehearsed 3×', 'تدربت على العرض ٣ مرات']],
    ds: [['data', 'Data cleaned & explored', 'تنظيف واستكشاف البيانات'], ['model', 'Model trained & evaluated', 'تدريب وتقييم النموذج'], ['viz', 'Dashboard / visuals', 'لوحة البيانات والرسوم']],
    cyber: [['lab', 'Lab environment ready', 'تجهيز بيئة المختبر'], ['findings', 'Findings documented', 'توثيق الثغرات والنتائج'], ['mitigate', 'Mitigation plan', 'خطة الحماية والمعالجة']],
    end: [['sleep', 'Sleep before Demo Day 😴', 'نوم زين قبل يوم العرض']],
  };
  function renderHome() {
    const p = me.profile, tr = CFG.tracks[p.track] || CFG.tracks.ds;
    $('pass').classList.toggle('cyber', p.track === 'cyber');
    $('passName').textContent = p.name;
    $('passTrack').innerHTML = `${tr.icon} ${tr.en}<span class="ar">${tr.ar}</span>`;
    $('passSeat').textContent = me.seat || '—';
    $('passWeek').textContent = CFG.currentWeek + '/' + CFG.totalWeeks;
    $('passCode').textContent = Store.ROOM.toUpperCase();
    const pc = $('passAv').getContext('2d'); pc.imageSmoothingEnabled = false; pc.clearRect(0, 0, 48, 56);
    PX.drawChar(pc, PX.normalizeLook(p.look), 'down', 0, 24, 54, 2);
    $('liveDot').classList.toggle('on', Store.mode === 'firebase');
    $('liveDot').title = Store.mode === 'firebase' ? 'Connected to the big screen' : 'Offline mode';
    // chips
    const ch = $('chips'); ch.innerHTML = '';
    M.shouts.forEach((s) => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = s; b.onclick = () => shout(s); ch.appendChild(b); });
    // checklist
    renderChecklist();
    $('note').value = me.note || '';
    hypeState();
  }
  let lastShout = 0;
  async function shout(text) {
    text = String(text || '').trim(); if (!text) return;
    if (Date.now() - lastShout < 4000) { toast('Easy 😄 wait a few seconds · شوي شوي'); return; }
    lastShout = Date.now();
    try { await Store.sendEvent('shout', text); toast('On the big screen ✓ · طلعت على الشاشة'); (me.sent = me.sent || []).push({ text, at: Date.now() }); me.sent = me.sent.slice(-30); save(); }
    catch (e) { toast('Not sent — check internet · ما انرسلت'); }
  }
  $('sayForm').onsubmit = (e) => { e.preventDefault(); shout($('sayIn').value); $('sayIn').value = ''; };
  function hypeState() {
    const b = $('btnHype'), left = Math.ceil(((me.lastHype || 0) + 20000 - Date.now()) / 1000);
    if (left > 0) { b.disabled = true; b.firstChild.textContent = `🔥 Recharging ${left}s… `; setTimeout(hypeState, 1000); }
    else { b.disabled = false; b.firstChild.textContent = '🔥 HYPE THE ROOM 🔥 '; }
  }
  $('btnHype').onclick = async () => {
    try { await Store.sendEvent('hype', ''); me.lastHype = Date.now(); save(); confetti(40); hypeState(); toast('Fireworks on the big screen! 🎆 · ولّعت!'); }
    catch (e) { toast('Not sent — check internet'); }
  };
  function renderChecklist() {
    const tr = me.profile.track === 'cyber' ? 'cyber' : 'ds';
    const items = CHECK.common.slice(0, 1).concat(CHECK[tr], CHECK.common.slice(1), CHECK.end);
    me.checklist = me.checklist || {};
    const ul = $('checklist'); ul.innerHTML = '';
    items.forEach(([k, en, ar]) => {
      const li = document.createElement('li'); li.className = me.checklist[k] ? 'done' : '';
      li.innerHTML = `<span class="box"></span><span class="t">${en}<span class="ar">${ar}</span></span>`;
      li.onclick = () => {
        me.checklist[k] = !me.checklist[k]; save(); renderChecklist();
        if (navigator.vibrate) navigator.vibrate(12);
        const done = items.filter(([kk]) => me.checklist[kk]).length;
        if (me.checklist[k] && done === items.length) { confetti(120); toast('100%! كفو عليك 🏆 You are ready!', 3500); Store.sendEvent('shout', 'Capstone checklist 100% ✅ كفو').catch(() => {}); }
      };
      ul.appendChild(li);
    });
    const pct = Math.round(items.filter(([k]) => me.checklist[k]).length / items.length * 100);
    $('ckFill').style.width = pct + '%'; $('ckPct').textContent = pct + '%';
  }
  let noteT; $('note').oninput = () => { clearTimeout(noteT); noteT = setTimeout(() => { me.note = $('note').value; save(); }, 300); };
  $('btnEditAv').onclick = () => show('sBuild');
  $('btnEditSeat').onclick = () => { sel = null; show('sSeat'); };
  $('btnOut').onclick = async () => { if (confirm('Sign out? Your avatar, checklist and notes stay saved on this phone.')) await Store.signOut(); };
  let qi = 0; setInterval(() => { if ($('sHome').hidden) return; const m = M.hero[qi++ % M.hero.length]; $('qAr').textContent = m.ar; $('qEn').textContent = m.en; }, 6000);

  // ------------------------------------------------------------ START
  loginScreen();
  Store.on('auth', onAuth);
  Store.on('authError', (e) => { show('sLogin'); loginErr(e); });
  Store.on('room', (st) => {
    room = st;
    if (!$('sSeat').hidden) renderSeats();
    if (user && me.seat && room.seats[me.seat] && room.seats[me.seat] !== user.uid) {
      me.seat = null; save(); toast('Your seat changed — pick again · اختر مقعدك من جديد', 3500); show('sSeat');
    }
  });
  Store.init().catch((e) => { console.error(e); loginErr(e); });
})();
