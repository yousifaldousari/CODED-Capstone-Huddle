/* =========================================================================
   CODED Capstone Huddle — big classroom screen
   ========================================================================= */
(function () {
  'use strict';
  const CFG = window.HUDDLE_CONFIG, M = window.HUDDLE_MESSAGES, U = window.HuddleUtil, LAY = window.Layout.get();
  const $ = (id) => document.getElementById(id);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const photoName = `coded-class-of-${CFG.classYear || new Date(CFG.demoDay || Date.now()).getFullYear()}.png`;
  if (document.getElementById('photoName')) document.getElementById('photoName').textContent = photoName;
  const trackOf = (p) => CFG.tracks[p && p.track] || CFG.tracks.ds;
  // the course mark (DS bars / Cyber shield) instead of the written track name
  const tmark = (p) => { const t = p && p.track === 'cyber' ? 'cyber' : p && p.track === 'staff' ? 'staff' : 'ds'; const tr = trackOf(p);
    return window.Brand ? `<span class="tmark ${t}" title="${esc(tr.en || '')}">${Brand.svg(Brand.trackMark(t), { title: tr.en })}</span>` : `${tr.icon} ${tr.short || tr.en}`; };
  let room = { participants: {}, seats: {} };
  const demo = { on: false, people: {}, timer: null, shoutTimer: null };
  const seatEls = {}, seatOwner = {};
  let loaded = false, state = '';
  const liveFeed = [];
  const params = new URLSearchParams(window.HUDDLE_QS || location.search);

  // ---------------------------------------------------------------- SCREEN-SIDE MEMORY (wishes, kudos)
  const WISH_KEY = 'huddle:wishes:' + Store.ROOM, KUDOS_KEY = 'huddle:kudos:' + Store.ROOM;
  const readJSON = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  let wishes = readJSON(WISH_KEY, []), kudosCount = readJSON(KUDOS_KEY, {});
  const saveWishes = () => { try { localStorage.setItem(WISH_KEY, JSON.stringify(wishes.slice(-200))); } catch (e) {} };
  const saveKudos = () => { try { localStorage.setItem(KUDOS_KEY, JSON.stringify(kudosCount)); } catch (e) {} };
  const blocked = (t) => { const s = String(t || '').toLowerCase(); return (M.blocklist || []).some((w) => s.includes(w)); };

  // ---------------------------------------------------------------- BOOT
  function boot() {
    const lines = [
      '> mounting /coded/new-campus ............ OK',
      '> loading cohort: data_science ........... OK',
      '> loading cohort: cybersecurity .......... OK',
      '> weeks_completed = ' + CFG.currentWeek + '/' + CFG.totalWeeks + ' ............. OK',
      '> starting capstone_huddle --live ........ OK',
    ];
    const pre = $('bootLog'); let i = 0;
    const tick = () => {
      if (i < lines.length) { pre.textContent += lines[i++] + '\n'; setTimeout(tick, 240); }
      else setTimeout(() => { $('boot').classList.add('done'); setTimeout(() => $('boot').remove(), 1000); Town.firework(); if (window.Wow && Wow.reveal && !params.has('fast')) setTimeout(() => Wow.reveal({ hold: 2.4 }), 500); }, 600);
    };
    tick();
  }

  // ---------------------------------------------------------------- TOP BAR
  function topbar() {
    $('weekNow').textContent = CFG.currentWeek; $('weekTotal').textContent = CFG.totalWeeks;
    $('weekBar').innerHTML = Array.from({ length: CFG.totalWeeks }, (_, i) => `<i class="${i < CFG.currentWeek ? 'on' : ''} ${i === CFG.currentWeek - 1 ? 'now' : ''}"></i>`).join('');
    const tf = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kuwait' });
    let df; try { df = new Intl.DateTimeFormat('ar-KW-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kuwait' }); } catch (e) { df = null; }
    const demoAt = CFG.demoDay ? new Date(CFG.demoDay).getTime() : 0;
    const gradAt = new Date(CFG.graduationAt || '2026-12-10T18:00:00+03:00').getTime(); // graduation: Thu 10 Dec, 6 PM, Explorer
    const finaleAt = CFG.finaleAt ? new Date(CFG.finaleAt).getTime() : 0;
    if (demoAt) $('countdown').hidden = false;
    const p2 = (n) => String(n).padStart(2, '0');
    let cdSig = '';
    const upd = () => {
      const now = new Date();
      $('clock').textContent = tf.format(now);
      if (df) $('dateAr').textContent = df.format(now);
      if (demoAt) {
        // Demo Day first, then Graduation (same evening), then a calm "Graduates" label
        const target = now.getTime() < demoAt ? demoAt : now.getTime() < gradAt ? gradAt : 0;
        const label = target === demoAt ? 'DEMO DAY' : target === gradAt ? 'GRADUATION' : 'CLASS OF ' + (CFG.classYear || new Date(gradAt).getFullYear());
        if ($('cdLbl').textContent !== label) $('cdLbl').textContent = label;
        let html;
        if (!target) html = '<b>🎓</b>';
        else {
          let s = Math.max(0, Math.floor((target - now.getTime()) / 1000));
          const d = Math.floor(s / 86400); s %= 86400; const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
          html = (d ? `<b>${d}</b><small>d</small>` : '') + `<b>${p2(h)}</b><small>h</small><b>${p2(m)}</b><small>m</small>` + (d ? '' : `<b>${p2(sec)}</b><small>s</small>`);
          if (window.Wow && Wow.finalSeconds) Wow.finalSeconds(target, label);
        }
        if (html !== cdSig) { cdSig = html; $('cdVal').innerHTML = html; }
      }
      if (finaleAt && now.getTime() >= finaleAt && !finale.autoDone) { finale.autoDone = true; if (!finale.on) toggleFinale(); }
    };
    upd(); setInterval(upd, 1000);
    const cmds = ['./huddle --live', 'python train.py --epochs final', 'nmap -sV capstone.local', 'git push origin main', 'docker compose up demo', 'jupyter nbconvert --to slides'];
    let ci = 0; setInterval(() => { $('cmd').textContent = cmds[ci = (ci + 1) % cmds.length]; }, 6000);
  }

  // ---------------------------------------------------------------- HERO + DAY THEME
  const today = U.today();
  function dayStrip() {
    if (!today) return;
    $('dayTag').textContent = today.tag;
    $('dayAr').textContent = today.ar; $('dayEn').textContent = today.en;
    $('day').hidden = false;
  }
  let heroI = 0, typing = null;
  function heroShow(m) {
    const h = document.querySelector('.hero');
    h.classList.remove('swap'); void h.offsetWidth; h.classList.add('swap');
    $('heroTag').textContent = m.tag; $('heroAr').textContent = m.ar; $('heroEn').textContent = m.en;
    fitHero();
    clearInterval(typing); let k = 0; const el = $('heroCodeText'); el.textContent = '';
    $('heroCode').hidden = !m.code;
    if (m.code) typing = setInterval(() => { el.textContent = m.code.slice(0, ++k); if (k >= m.code.length) clearInterval(typing); }, 38);
    Classroom.setScreenText(m.en, m.ar);
  }
  // one line for the Arabic headline: shrink it until it fits the hero width (never wrap over the art)
  function fitHero() {
    const h1 = $('heroAr'), h2 = $('heroEn');
    h1.style.fontSize = ''; h2.style.whiteSpace = '';
    let fs = 5.5;
    while (h1.scrollWidth > h1.clientWidth + 1 && fs > 3) { fs -= .25; h1.style.fontSize = fs + 'rem'; }
  }
  function heroNext() {
    if (state === 'empty') { heroShow({ tag: '// waiting_for(first_arrival)', ar: 'منو أول الواصلين؟', en: "Who's first in?", code: 'scan(qr) && walk_in()' }); return; }
    heroI++;
    if (today && heroI % 4 === 0) heroShow({ tag: today.tag, ar: today.challenge.ar, en: today.challenge.en, code: '' });
    else heroShow(M.hero[heroI % M.hero.length]);
  }
  function hero() { heroNext(); setInterval(() => { if (!takeover.on) heroNext(); }, 8000); }

  // Big "welcome" takeover of the hero when someone joins (4 s)
  const takeover = { on: false, t: null, extra: 0 };
  function showTakeover(p, uid) {
    if (finale.on) return;
    if (window.Wow && Wow.arrival) { Wow.arrival(p, uid); return; }
    const h = document.querySelector('.hero');
    takeover.extra = takeover.on ? takeover.extra + 1 : 0; takeover.on = true;
    const cv = $('toAv'), x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, cv.width, cv.height);
    PX.drawChar(x, PX.normalizeLook(p.look), 'down', 0, 8, 24, 1);
    const tr = trackOf(p);
    $('toName').textContent = U.firstName(p.name);
    $('toWelcome').textContent = pick(M.welcomes);
    $('toTrack').textContent = `${tr.icon} ${tr.en}`; $('toTrack').className = 'to-track ' + (p.track === 'cyber' ? 'cy' : 'ds');
    $('toMore').textContent = takeover.extra ? `\u2066+${takeover.extra}\u2069 · وياهم` : ''; $('toMore').hidden = !takeover.extra;
    h.classList.add('arrival'); $('takeover').classList.remove('pop'); void $('takeover').offsetWidth; $('takeover').classList.add('pop');
    // shrink the greeting until it fits next to the avatar
    const hi = document.querySelector('.to-hi'), room = h.clientWidth - $('toAv').offsetWidth - 40;
    let fs = 5.5; hi.style.fontSize = fs + 'rem';
    while (hi.scrollWidth > room && fs > 3) { fs -= .25; hi.style.fontSize = fs + 'rem'; }
    clearTimeout(takeover.t);
    takeover.t = setTimeout(() => { takeover.on = false; h.classList.remove('arrival'); heroNext(); }, 4000);
  }

  // ---------------------------------------------------------------- TICKER
  function ticker() {
    const el = $('ticker');
    const build = () => {
      const live = liveFeed.slice(-6).reverse().map((t) => `<span class="live"><bdi dir="auto">${esc(t)}</bdi></span>`);
      const base = M.ticker.map((t) => `<span><bdi dir="auto">${esc(t)}</bdi></span>`);
      el.innerHTML = live.concat(base).join('');
    };
    build(); el.addEventListener('animationiteration', build);
  }

  // ---------------------------------------------------------------- QR
  function drawQR() {
    const url = U.joinUrl();
    $('qrUrl').textContent = CFG.shortUrl || url.replace(/^https?:\/\//, '');
    if (CFG.shortUrl) $('qrUrl').classList.add('short');
    const q = qrcode(0, 'Q'); q.addData(url); q.make();
    const n = q.getModuleCount(), cell = 10, cv = $('qr'), x = cv.getContext('2d');
    cv.width = cv.height = n * cell;
    x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) {
      const finder = (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
      x.fillStyle = finder ? '#004AA3' : '#14243F';
      x.fillRect(c * cell, r * cell, cell, cell);
    }
    const s = Math.round(n * .2) * cell, o = (cv.width - s) / 2;
    x.fillStyle = '#fff'; x.fillRect(o - cell * .6, o - cell * .6, s + cell * 1.2, s + cell * 1.2);
    x.fillStyle = '#14243F'; x.beginPath(); x.roundRect ? x.roundRect(o, o, s, s, cell * 1.2) : x.rect(o, o, s, s); x.fill();
    // the real CODED mark in the middle (redrawn once the vector image has loaded)
    const mark = () => { x.fillStyle = '#14243F'; x.fillRect(o + 2, o + 2, s - 4, s - 4); window.Brand && Brand.draw(x, 'mark', '#ffffff', cv.width / 2, cv.height / 2, s * .34); };
    if (window.Brand) Brand.ready.then(mark);
  }

  // ---------------------------------------------------------------- SEAT PANEL (from the classroom map)
  function buildSeats() {
    const g = $('seats'), ncols = LAY.chart.length ? LAY.chart[0].cells.length : 0;
    g.style.gridTemplateColumns = '1.6rem ' + (LAY.chart[0] ? LAY.chart[0].cells.map((c) => (c === null ? '.5rem' : '1fr')).join(' ') : '');
    g.innerHTML = '';
    LAY.chart.forEach((row) => {
      const lt = document.createElement('div'); lt.className = 'rowl'; lt.textContent = row.letter; g.appendChild(lt);
      row.cells.forEach((s) => {
        if (s === null) { const a = document.createElement('div'); a.className = 'aisle'; g.appendChild(a); return; }
        const el = document.createElement('div');
        if (!s) { el.className = 'seat none'; g.appendChild(el); return; }
        el.className = 'seat'; el.innerHTML = `<span class="id">${esc(s.id)}</span>`; g.appendChild(el); seatEls[s.id] = el;
      });
    });
    $('seatCount').textContent = `0/${LAY.seats.length}`;
    const screenTop = LAY.front !== 'bottom';
    $('stageTop').hidden = !screenTop; $('stageBottom').hidden = screenTop;
    const ds = LAY.doorSide || '';
    $('doorMark').hidden = !ds; $('doorMark').className = 'door-mark ' + ds.replace('-', ' ');
    if (ncols === 0) $('seats').textContent = '—';
  }
  function bust(look, w, dir) {
    const c = document.createElement('canvas'); c.width = 16; c.height = 20; c.className = 'pixel';
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(PX.sprite(PX.normalizeLook(look), dir || 'down', 0), 0, 0);
    if (w) c.style.width = w; return c;
  }

  // Instructors are always present (unless one of them signs in with the same name)
  const STAFF = Array.isArray(CFG.staff) ? CFG.staff : [];
  const staffSeats = (() => {
    // a floor tile beside an instructor table tile, facing it. Prefer the wall side, so the
    // instructors sit behind the desk and face the class; else the room side.
    const spots = [];
    for (let r = 0; r < LAY.rows; r++) for (let c = 0; c < LAY.cols; c++) {
      if (LAY.at(c, r) !== 'T') continue;
      const vertical = LAY.at(c, r - 1) === 'T' || LAY.at(c, r + 1) === 'T';
      if (!vertical) { // a long horizontal desk at the front: instructors sit on the screen side, facing the class
        if (LAY.walkable(c, r + 1) && LAY.at(c, r + 1) !== 'h' && LAY.at(c, r + 1) !== 'T') spots.push({ id: 'desk-' + c + '-' + r, c, r: r + 1, face: 'up', n: 1, row: 'T', staff: true });
        continue;
      }
      const roomRight = c < LAY.cols / 2, back = roomRight ? c - 1 : c + 1, front = roomRight ? c + 1 : c - 1;
      if (LAY.walkable(back, r) && LAY.at(back, r) !== 'h') spots.push({ id: 'desk-' + r, c: back, r, face: roomRight ? 'right' : 'left', n: 1, row: 'T', staff: true });
      else if (LAY.walkable(front, r) && LAY.at(front, r) !== 'h') spots.push({ id: 'desk-' + r, c: front, r, face: roomRight ? 'left' : 'right', n: 1, row: 'T', staff: true });
    }
    const pickAt = (f) => spots[Math.min(spots.length - 1, Math.floor(f * spots.length))];
    const desk = STAFF.filter((s) => !s.roam); // roamers (the OG) walk around instead of sitting
    return STAFF.map((s) => { if (s.roam || !spots.length) return null; const i = desk.indexOf(s); return pickAt(desk.length === 1 ? .5 : .15 + .7 * i / (desk.length - 1)); });
  })();
  // Only people who opened their pass today (scanned the QR) are in the Lab. The Lab starts empty every
  // morning and fills up as people walk in. ?all shows everyone who ever joined.
  function inLab() {
    if (params.has('all')) return room.participants;
    const since = U.dayStart(), out = {};
    for (const [uid, p] of Object.entries(room.participants || {})) if (p && (p.inAt || 0) >= since) out[uid] = p;
    return out;
  }
  function people() {
    const out = Object.assign({}, inLab(), demo.people);
    const names = new Set(Object.values(out).map((p) => p && p.name));
    STAFF.forEach((s, i) => { if (!names.has(s.name)) out[s.id] = { name: s.name, track: 'staff', staff: true, roam: !!s.roam, of: s.of, role: s.role, look: s.look, staffSeat: staffSeats[i] }; });
    return out;
  }
  function seats() {
    const s = Object.assign({}, room.seats);
    for (const [uid, p] of Object.entries(demo.people)) if (p.seat && !s[p.seat]) s[p.seat] = uid;
    return s;
  }
  function peopleWithSeats() {
    const P = people(), S = seats(), out = {};
    for (const [uid, p] of Object.entries(P)) if (p && p.name) out[uid] = Object.assign({}, p, { seat: null });
    for (const [sid, uid] of Object.entries(S)) if (out[uid] && LAY.byId[sid]) out[uid].seat = sid;
    for (const p of Object.values(out)) if (p.staffSeat) p.seat = p.staffSeat;
    return out;
  }

  function render() {
    const P = people(), S = seats();
    let taken = 0;
    for (const [id, el] of Object.entries(seatEls)) {
      const uid = S[id], p = uid && P[uid];
      const sig = p ? uid + JSON.stringify(p.look) + p.name + p.track : '';
      if (seatOwner[id] === sig) { if (p) taken++; continue; }
      const wasEmpty = !seatOwner[id];
      seatOwner[id] = sig;
      el.className = 'seat';
      el.innerHTML = `<span class="id">${esc(id)}</span>`;
      if (p) {
        taken++;
        el.classList.add('taken', p.track === 'cyber' ? 'cyber' : 'ds');
        el.appendChild(bust(p.look)); el.title = p.name;
        if (loaded && wasEmpty) el.classList.add('pop');
      }
    }
    $('seatCount').textContent = `${taken}/${Object.keys(seatEls).length}`;
    const list = Object.values(P).filter((p) => p && p.name && !p.staff);
    setStat('stTotal', list.length); setStat('stDs', list.filter((p) => p.track !== 'cyber').length); setStat('stCy', list.filter((p) => p.track === 'cyber').length);
    setState(list.length);
    if (window.Wow && Wow.count) Wow.count(list);

    // street
    for (const [uid, p] of Object.entries(P)) {
      if (!p || !p.name) continue;
      if (!Town.chars.has(uid)) Town.addChar({ id: uid, name: p.name, track: p.track, look: p.look }, { arrive: loaded });
      else Town.addChar({ id: uid, name: p.name, track: p.track, look: p.look });
    }
    for (const uid of [...Town.chars.keys()]) if (!P[uid]) Town.removeChar(uid);
    // classroom
    Classroom.sync(peopleWithSeats(), { arrive: loaded });
    loaded = true;
  }
  function setStat(id, v) { const el = $(id); if (el.textContent !== String(v)) { el.textContent = v; const s = el.parentElement; s.classList.remove('bump'); void s.offsetWidth; s.classList.add('bump'); } }

  // 0 people → big QR; 45+ → QR shrinks to a corner and only 18 walk the street
  function setState(n) {
    const s = n === 0 ? 'empty' : n >= 45 ? 'full' : 'filling';
    if (s === state) return;
    const wasEmpty = state === 'empty'; state = s;
    document.body.dataset.state = s;
    Town.maxVisible = s === 'full' ? 18 : Infinity;
    Town.ghost = s === 'empty';
    if (s === 'empty' || wasEmpty) { if (!takeover.on) heroNext(); }
    requestAnimationFrame(insets);
  }

  // The classroom is drawn in the space the panels leave free
  function insets() {
    const qr = document.querySelector('.qr-panel'), tb = document.querySelector('.topbar'), tk = document.querySelector('.ticker');
    const hidden = document.body.classList.contains('hide-panels');
    const l = hidden || !qr ? 0 : qr.getBoundingClientRect().right + 12;
    const top = document.body.classList.contains('no-topbar') ? 16 : tb.getBoundingClientRect().bottom + 10;
    Classroom.setInsets({ l, t: top, r: 16, b: innerHeight - tk.getBoundingClientRect().top + 10 });
  }

  // ---------------------------------------------------------------- TOASTS (QR column, max 2, batched)
  const tq = []; let tPump = null;
  function queueToast(item) { tq.push(item); if (!tPump) pumpToast(); }
  function pumpToast() {
    if (!tq.length) { tPump = null; return; }
    const it = tq.shift();
    if (it.kind === 'join') {
      const more = []; for (let i = tq.length - 1; i >= 0; i--) if (tq[i].kind === 'join') more.unshift(tq.splice(i, 1)[0]);
      const all = [it].concat(more), names = all.map((x) => U.firstName(x.p.name));
      if (all.length === 1) {
        const tr = trackOf(it.p);
        showToast(it.p, `<bdi>${esc(names[0])}</bdi> joined ${tmark(it.p)}`, `<span class="ar">${esc(pick(M.welcomes))} <bdi>${esc(names[0])}</bdi> 👋</span>`);
      } else {
        const shown = names.slice(0, 2).map((n) => `<bdi>${esc(n)}</bdi>`).join(', ');
        showToast(it.p, `${shown}${all.length > 2 ? ' +' + (all.length - 2) : ''} joined`, `<span class="ar">${esc(pick(M.welcomes))}، نوّرتوا 👋</span>`);
      }
    } else showToast(it.p, it.l1, it.l2, it.cls);
    tPump = setTimeout(pumpToast, 2500);
  }
  function showToast(p, line1, line2, cls) {
    const t = document.createElement('div'); t.className = 'toast ' + (cls || (p && p.track === 'cyber' ? 'cyber' : 'ds'));
    if (p && p.look) t.appendChild(bust(p.look));
    const box = document.createElement('div'); box.className = 'tb'; box.innerHTML = `<div class="t1">${line1}</div><div class="t2">${line2 || ''}</div>`; t.appendChild(box);
    const wrap = $('toasts'); wrap.prepend(t);
    while (wrap.children.length > 2) wrap.lastChild.remove();
    // never show a half-cut message: drop older ones that don't fully fit the column
    while (wrap.children.length > 1 && wrap.lastChild.offsetTop + wrap.lastChild.offsetHeight > wrap.offsetTop + wrap.clientHeight + 1) wrap.lastChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 450); }, 9000);
  }

  // ---------------------------------------------------------------- EVENTS
  const seenEv = new Set();
  // the first scan of the day between lateAfter and lateUntil (Kuwait time) gets a friendly «أهلاً بالمتأخر 😄»
  const hm = (t) => { const [h, m] = String(t || '').split(':'); return (+h || 0) * 60 + (+m || 0); };
  function isLate(ts) {
    const sc = CFG.screen || {}; if (!sc.lateAfter) return false;
    const d = new Date((ts || Date.now()) + 3 * 3600e3), now = d.getUTCHours() * 60 + d.getUTCMinutes();
    return now >= hm(sc.lateAfter) && now < hm(sc.lateUntil || '13:00');
  }
  function lateText(p) {
    const r = (CFG.roster || []).find((x) => x.name === p.name || x.ar === p.name), f = r ? r.g === 'f' : p.look && p.look.style === 'abaya';
    const L = M.late || { m: 'أهلاً بالمتأخر 😄', f: 'أهلاً بالمتأخرة 😄' };
    return f ? L.f : L.m;
  }
  function onEvent(ev) {
    if (!ev || !ev.uid) return;
    const key = ev.id || (ev.uid + ev.type + ev.ts + ev.text);
    if (seenEv.has(key)) return; seenEv.add(key);
    const P = people();
    // the event can arrive a moment before the room update that carries the person's profile
    // (track, look): wait for it briefly so toasts and the welcome show the right track colour
    if (!P[ev.uid] && (ev._wait || 0) < 6) { seenEv.delete(key); setTimeout(() => onEvent(Object.assign({}, ev, { _wait: (ev._wait || 0) + 1 })), 250); return; }
    const p = P[ev.uid] || { name: ev.name };
    const nm = U.firstName(p.name || ev.name || '');
    const tr = trackOf(p);
    const sfx = (n) => { if (window.SFX) window.SFX.play(n); };
    if (ev.type === 'join') {
      sfx('coin');
      const late = ev.late || isLate(ev.ts);
      if (late) { const lt = lateText(p); Classroom.late(ev.uid, lt); queueToast({ p, l1: `<bdi>${esc(nm)}</bdi> joined ${tmark(p)}`, l2: `<span class="ar">${esc(lt)}</span>` }); }
      else queueToast({ kind: 'join', p });
      liveFeed.push(`🎉 هلا بـ ${nm} · joined`);
      Director.showStreet(16);
      showTakeover(p, ev.uid);
      if (window.Wow && Wow.pulse) Wow.pulse(p.track === 'cyber' ? 'cyber' : 'ds');
      Town.firework(); setTimeout(() => Town.firework(), 500);
      setTimeout(() => Town.say(ev.uid, pick(M.welcomes) + ' 👋', 5), 600);
    } else if (ev.type === 'seat') {
      sfx('seat');
      queueToast({ p, l1: `<bdi>${esc(nm)}</bdi> → seat <bdi class="mono">${esc(ev.text)}</bdi> ${tmark(p)}`, l2: `<span class="ar">نوّرتوا الـ Lab</span>` });
      if (window.Wow && Wow.seatTaken) Wow.seatTaken(ev.uid, ev.text, p);
      liveFeed.push(`💺 ${nm} · ${ev.text}`);
    } else if (ev.type === 'shout') {
      sfx('pop');
      Town.say(ev.uid, ev.text, 8); Classroom.say(ev.uid, ev.text, 8);
      liveFeed.push(`💬 ${nm}: ${ev.text}`);
    } else if (ev.type === 'hype') {
      sfx('hype');
      Town.say(ev.uid, '🔥 HYPE! 🔥', 4); Classroom.say(ev.uid, '🔥 HYPE! 🔥', 4);
      for (let i = 0; i < 3; i++) setTimeout(() => Town.firework(), i * 350);
    } else if (ev.type === 'wish') {
      const text = String(ev.text || '').trim(); if (!text || blocked(text)) return;
      const w = { id: key, uid: ev.uid, name: nm, track: p.track, text, ts: ev.ts || Date.now() };
      if (!wishes.some((x) => x.id === w.id)) { wishes.push(w); saveWishes(); }
      Director.wish(w); sfx('wish');
      liveFeed.push(`💌 ${nm}: ${text}`);
    } else if (ev.type === 'kudos') {
      const [to, reason] = String(ev.text || '').split('|');
      const q = P[to]; if (!q || to === ev.uid) return;
      const r = (M.kudos || []).find((k) => k.key === reason) || { ar: '', en: '' };
      kudosCount[to] = (kudosCount[to] || 0) + 1; saveKudos();
      const tn = U.firstName(q.name);
      queueToast({ p: q, cls: 'kudos', l1: `⭐ Kudos → <bdi>${esc(tn)}</bdi>`, l2: `from <bdi>${esc(nm)}</bdi>` + (r.ar ? ` · <span class="ar">${esc(r.ar)}</span>` : '') });
      liveFeed.push(`⭐ ${nm} → ${tn}${r.ar ? ' · ' + r.ar : ''}`);
      Town.say(to, '⭐ ' + (r.ar || 'Kudos!'), 6); Classroom.kudos(ev.uid, to); Classroom.say(to, '⭐ ' + (r.ar || 'Kudos!'), 6);
      sfx('sparkle');
    }
  }

  // Wishes keep floating now and then, even after a reload
  function refloat() {
    setInterval(() => { if (!finale.on && wishes.length && Director.lanternsBusy === 0) Director.wish(pick(wishes.slice(-60))); }, 40000);
    if (wishes.length) setTimeout(() => wishes.slice(-2).forEach((w) => Director.wish(w)), 9000);
  }

  // ---------------------------------------------------------------- SCENES
  function sceneLabel(st) {
    const el = $('sceneChip');
    const name = st.scene === 'class' ? 'The Lab' : st.scene === 'finale' ? 'Finale · التخرّج' : 'Street · الشارع';
    el.querySelector('.nm').textContent = name;
    el.classList.toggle('locked', st.locked);
    document.body.classList.toggle('scene-class', st.scene === 'class');
  }
  setInterval(() => { const st = Director.state; const f = $('sceneFill'); if (f) f.style.width = (st.locked || st.scene === 'finale' ? 100 : Math.max(0, Math.min(100, 100 * st.left / st.total))) + '%'; }, 250);

  // ---------------------------------------------------------------- FINALE
  const finale = { on: false, autoDone: false };
  function toggleFinale() {
    finale.on = !finale.on;
    document.body.classList.toggle('finale', finale.on);
    $('credits').hidden = true; $('photoChip').hidden = true;
    if (finale.on) {
      const PS = people(), list = Object.entries(PS).filter(([, p]) => p && p.name).map(([id, p]) => ({ id, name: p.name, track: p.track, look: p.look, kudos: kudosCount[id] || 0 }));
      list.sort((a, z) => String(a.name).localeCompare(String(z.name)));
      Finale.start(list, onPhoto); if (window.SFX) window.SFX.play('fanfare');
      Director.setFinale(true);
    } else Director.setFinale(false);
  }
  function onPhoto(blob) {
    try {
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = photoName;
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    } catch (e) { console.warn(e); }
    $('photoChip').hidden = false;
    // credits: the Wall of Wishes
    if (wishes.length) {
      const c = $('creditsList'); c.innerHTML = '';
      wishes.slice(-80).forEach((w) => { const d = document.createElement('div'); d.className = 'cw'; d.innerHTML = `<p dir="auto">${esc(w.text)}</p><b dir="auto">${esc(w.name)}</b>`; c.appendChild(d); });
      c.style.animationDuration = Math.max(30, wishes.slice(-80).length * 9) + 's';
      $('credits').hidden = false;
    }
  }

  // ---------------------------------------------------------------- DEMO
  const NAMES_M = ['Abdullah', 'Fahad', 'Yousif', 'Mohammad', 'Khaled', 'Ahmad', 'Hamad', 'Salem', 'Bader', 'Mishari', 'Nasser', 'Ali', 'Saud', 'Faisal', 'Omar', 'Jassim', 'Talal', 'Hamoud', 'Yaqoub', 'Meshal', 'Abdulaziz', 'Turki', 'Bandar', 'Hussain', 'Majed', 'Ibrahim'];
  const NAMES_F = ['Fatima', 'Noura', 'Sara', 'Dana', 'Maryam', 'Lulwa', 'Hessa', 'Shaikha', 'Rawan', 'Ghala', 'Aisha', 'Reem', 'Latifa', 'Munira', 'Haya', 'Dalal', 'Jana', 'Lama', 'Shahad', 'Asma', 'Mai', 'Bashayer', 'Zainab', 'Hanan', 'Amna', 'Hind'];
  // draw demo names without replacement, so no two demo people share a name
  const nameBag = { m: null, f: null };
  function demoGender() { // random, but switch lists once one runs out (52 names ≥ 48 seats)
    const f = Math.random() < .5, k = f ? 'f' : 'm', o = f ? 'm' : 'f';
    return nameBag[k] && !nameBag[k].length && (!nameBag[o] || nameBag[o].length) ? !f : f;
  }
  function demoName(f) {
    const k = f ? 'f' : 'm', src = f ? NAMES_F : NAMES_M;
    if (!nameBag[k] || !nameBag[k].length) nameBag[k] = src.slice().sort(() => Math.random() - .5);
    return nameBag[k].pop();
  }
  const DEMO_WISHES = ['ما راح أنسى ليالي الـ debugging معاكم ❤', 'Thank you for all your hard work, team!', 'بالتوفيق للكل بالـ Demo Day 🎓', 'شكراً لـ المدربين، ما قصّرتوا', 'From strangers to family. Kuwait gained new builders.'];
  function demoLook(f) {
    const style = f ? 'abaya' : pick(['dishdasha', 'dishdasha', 'suit']); const w = PX.WARDROBE[style];
    return PX.normalizeLook({ style, skin: Math.floor(Math.random() * 4), main: pick(w.main)[0], head: pick(w.head)[0], accent: pick(w.accent)[0] });
  }
  // Demo people: the real roster first (in random order), then made-up names
  let rosterBag = [];
  function demoPerson(n) {
    const R = Array.isArray(CFG.roster) ? CFG.roster : [];
    const skip = (params.get('exclude') || '').split(',').map((x) => x.trim()).filter(Boolean);
    if (n === 0) rosterBag = R.filter((r) => !skip.includes(r.name)).sort(() => Math.random() - .5);
    const r = rosterBag.pop();
    if (r) {
      const style = r.outfit || (r.g === 'f' ? 'abaya' : pick(['dishdasha', 'dishdasha', 'suit'])), w = PX.WARDROBE[style] || PX.WARDROBE.dishdasha;
      return { name: r.ar || r.name, track: r.track, look: PX.normalizeLook({ style, skin: Math.floor(Math.random() * 4), main: pick(w.main)[0], head: pick(w.head)[0], accent: pick(w.accent)[0] }), seat: null };
    }
    const f = demoGender();
    return { name: demoName(f), track: Math.random() < .5 ? 'ds' : 'cyber', look: demoLook(f), seat: null };
  }
  function toggleDemo() {
    demo.on = !demo.on; badge();
    clearTimeout(demo.timer); clearInterval(demo.shoutTimer);
    if (!demo.on) { demo.people = {}; render(); return; }
    nameBag.m = null; nameBag.f = null;
    const free = U.seatIds().filter((s) => !room.seats[s]).sort(() => Math.random() - .5);
    const total = +(params.get('n') || ((CFG.roster || []).length || 18));
    let n = 0;
    const add = () => {
      if (!demo.on || n >= total || !free.length) return;
      const id = 'demo' + n; const p = demoPerson(n++);
      p.seat = free.pop(); demo.people[id] = p; render();   // scanned → walks in from the door to their seat
      onEvent({ uid: id, type: 'join', name: p.name, id: id + 'j', late: n === 5 || n === total }); // two latecomers, to see the joke
      demo.timer = setTimeout(add, (+params.get('every') || (n < 3 ? 4 : 7 + Math.random() * 6)) * 1000); // ?every=3 for a quicker demo
    };
    if (params.has('fast')) { while (n < total && free.length) { const id = 'demo' + n; const p = demoPerson(n++); p.seat = free.pop(); demo.people[id] = p; } render(); }
    else demo.timer = setTimeout(add, 1500);
    let k = 0;
    demo.shoutTimer = setInterval(() => {
      const ids = Object.keys(demo.people); if (!ids.length) return;
      const r = Math.random(), uid = pick(ids); k++;
      if (r < .15) onEvent({ uid, type: 'wish', text: pick(DEMO_WISHES), id: 'dw' + k });
      else if (r < .4 && STAFF.length) { const to = pick(STAFF).id; onEvent({ uid, type: 'kudos', text: to + '|' + pick(M.kudos).key, id: 'dk' + k }); }
      else if (r < .6) onEvent({ uid, type: 'shout', text: pick(M.shouts), id: 'ds' + k });
    }, 11000);
  }
  function badge() {
    const b = $('modeBadge');
    document.body.classList.toggle('not-live', !demo.on && U.offline());
    b.className = 'mode' + (demo.on ? ' demo' : Store.mode === 'local' ? ' local' : '');
    b.textContent = demo.on ? 'DEMO' : Store.mode === 'local' ? 'LOCAL' : 'LIVE';
    b.title = Store.mode === 'local' ? 'Local mode: add Firebase in js/config.js to receive phones live' : 'Connected live';
  }

  // ---------------------------------------------------------------- ADMIN & KEYS
  function admin() {
    const box = $('admin');
    const toggle = () => { box.hidden = !box.hidden; document.body.classList.toggle('show-cursor', !box.hidden); $('adminInfo').innerHTML =
      `Mode: <b>${Store.mode}</b> · Room: <b>${esc(Store.ROOM)}</b> · Seats: <b>${LAY.seats.length}</b><br>Join link: <b>${esc(U.joinUrl())}</b>` +
      (Store.mode === 'local' ? '<br><span class="warn">Local mode: phones save on their own device but cannot reach this screen. Add your Firebase keys to js/config.js to go live.</span>' : ''); };
    const fire = () => { for (let i = 0; i < 5; i++) setTimeout(() => Town.firework(), i * 300); };
    $('btnDemo').onclick = toggleDemo; $('btnFire').onclick = fire; $('btnFull').onclick = full;
    $('btnScene').onclick = () => Director.toggle(); $('btnLock').onclick = () => Director.lock();
    $('btnFinale').onclick = () => { box.hidden = true; toggleFinale(); };
    $('btnKarak').onclick = () => { Director.lock(false); if (Director.scene !== 'class') Director.toggle(); Classroom.coffeeBreak(true); };
    $('btnHideWish').onclick = hideLastWish;
    $('btnReset').onclick = async () => {
      if (!confirm('Reset this room? All seats, people, wishes and kudos will be cleared from the screen.')) return;
      try {
        if (Store.mode === 'firebase' && !Store.user) await Store.signIn(); await Store.adminReset();
        Object.keys(seatOwner).forEach((k) => delete seatOwner[k]); for (const id of [...Town.chars.keys()]) Town.removeChar(id);
        wishes = []; kudosCount = {}; saveWishes(); saveKudos(); Director.clearWishes(); render();
      } catch (e) { alert('Reset failed: ' + (e.message || e) + '\nOnly the admin emails in the database rules can reset.'); }
    };
    addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === 'a') toggle(); else if (k === 'd') toggleDemo(); else if (k === 'f') full(); else if (k === 't') topbarOff(!document.body.classList.contains('no-topbar'));
      else if (k === 'w') fire(); else if (k === 'h') { document.body.classList.toggle('hide-panels'); requestAnimationFrame(insets); }
      else if (k === 's') { if (!finale.on) Director.toggle(); } else if (k === 'l') Director.lock();
      else if (k === 'm') { if (window.SFX) window.SFX.toggle(); }
      else if (k === 'g') toggleFinale(); else if (k === 'p' && finale.on) { finale.on = false; toggleFinale(); }
      else if (k === 'x') hideLastWish(); else if (k === 'k') $('btnKarak').onclick();
      else if (k === 'escape') { box.hidden = true; if (finale.on) toggleFinale(); }
    });
    let hideT; addEventListener('mousemove', () => { document.body.classList.add('show-cursor'); clearTimeout(hideT); hideT = setTimeout(() => box.hidden && document.body.classList.remove('show-cursor'), 2000); });
  }
  function hideLastWish() { const w = wishes.pop(); if (!w) return; saveWishes(); Director.clearWishes((x) => x.id === w.id); }
  // ---------------------------------------------------------------- FULL SCREEN
  // F or the ⛶ button: the browser goes full screen AND the top bar hides, so the Lab gets the whole display.
  // T hides/shows only the top bar. ?kiosk opens with the top bar hidden and goes full screen on the first click or key.
  function topbarOff(on) { document.body.classList.toggle('no-topbar', on); requestAnimationFrame(() => { insets(); fitHero(); }); }
  function full() {
    if (document.fullscreenElement) return document.exitFullscreen().catch(() => {});
    topbarOff(true);
    const el = document.documentElement, go = el.requestFullscreen || el.webkitRequestFullscreen;
    if (go) Promise.resolve(go.call(el)).catch(() => {});
  }
  addEventListener('fullscreenchange', () => {
    const on = !!document.fullscreenElement;
    document.body.classList.toggle('is-full', on);
    if (!on && !kiosk) topbarOff(false);   // Esc brings the top bar back
  });
  const kiosk = params.has('kiosk');
  if (kiosk) {
    topbarOff(true);
    const first = (e) => { if (e.type === 'keydown' && e.key.toLowerCase() === 'f') return; if (!document.fullscreenElement) full(); };
    addEventListener('pointerdown', first, { once: true }); addEventListener('keydown', first, { once: true });
  }
  $('btnFull').onclick = (e) => { e.stopPropagation(); full(); };

  // ---------------------------------------------------------------- START
  Director.init($('town'));
  Finale.init($('town'));
  Director.onChange((st) => { sceneLabel(st); requestAnimationFrame(insets); });
  sceneLabel(Director.state);
  boot(); topbar(); dayStrip(); buildSeats(); setState(0); hero(); ticker(); admin(); refloat();
  addEventListener('resize', () => requestAnimationFrame(() => { insets(); fitHero(); }));
  setTimeout(insets, 50);
  try { drawQR(); } catch (e) { console.error(e); }
  if (window.Wow && Wow.init) Wow.init({
    people: () => peopleWithSeats(),                      // everyone in the Lab today, with seats (and staff)
    seatOf: (uid) => { const S = seats(); for (const k in S) if (S[k] === uid) return k; return null; },
    get finale() { return finale.on; },
    get demo() { return demo.on; },
    rosterSize: (CFG.roster || []).length,
  });
  Store.on('room', (st) => { room = st; render(); });
  Store.on('event', onEvent);
  Store.init().then(() => { badge(); render(); Store.announceScreen(); }).catch((e) => { console.error(e); badge(); });
  // sound: a small toggle in the top bar; browsers need one click/key press first
  (function sound() {
    const btn = $('sndBtn'); if (!btn || !window.SFX) return;
    const upd = () => {
      const need = SFX.enabled && !SFX.unlocked;
      btn.classList.toggle('need', need); btn.classList.toggle('off', !SFX.enabled);
      $('sndIcon').textContent = SFX.enabled ? '🔊' : '🔇';
      $('sndTxt').textContent = need ? 'Click for sound · اضغطوا للصوت' : SFX.enabled ? 'Sound on' : 'Sound off';
    };
    btn.onclick = (e) => { e.stopPropagation(); if (SFX.enabled && !SFX.unlocked) { SFX.set(true); } else SFX.toggle(); upd(); };
    SFX.onChange(upd); upd();
    // a quiet chime now and then, so the Lab feels alive
    const amb = !CFG.sound || CFG.sound.ambience !== false;
    if (amb) (function next() { setTimeout(() => { if (!finale.on && Director.scene === 'class') SFX.play('chime'); next(); }, 45000 + Math.random() * 45000); })();
  })();
  // 24/7: reload once a day (Kuwait time) so the screen stays fresh; data and wishes are kept
  (function dailyReload() {
    const at = (CFG.screen && CFG.screen.dailyReloadAt) || ''; if (!at) return;
    const opened = Date.now(), f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kuwait' });
    setInterval(() => { if (Date.now() - opened > 3600e3 && f.format(new Date()) === at && !document.body.classList.contains('finale')) location.reload(); }, 30e3);
  })();
  if (params.has('demo')) setTimeout(toggleDemo, params.has('fast') ? 100 : 3000);
  if (params.has('finale')) setTimeout(toggleFinale, params.has('fast') ? 1500 : 4000);
  window.HuddleScreen = { toggleFinale, toggleDemo, get state() { return state; }, get finale() { return finale.on; } };
})();
