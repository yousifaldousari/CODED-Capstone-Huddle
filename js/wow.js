/* =========================================================================
   CODED Capstone Huddle — wow moments on the big screen
   1 arrival card     every scan: glass card, then a light trail to the seat
   2 CODED reveal     on open, every 20 min, before the finale (key R)
   3 living emblems   DS bars rise, the Cyber shield draws itself (idle + on join)
   4 constellation    every 10 min: everyone in the Lab becomes a star; the stars
                      form the DS and Cyber marks (key C)
   5 final countdown  the last 10 s before Demo Day and Graduation
   6 full house       once a day, when the whole roster is in
   ?lite turns off 2 (periodic), 4 and 6. Everything is DOM/CSS or one short-lived canvas.
   ========================================================================= */
(function (global) {
  'use strict';
  const CFG = global.HUDDLE_CONFIG || {}, M = global.HUDDLE_MESSAGES || {};
  const params = new URLSearchParams(global.HUDDLE_QS || location.search);
  const LITE = params.has('lite');
  const B = () => global.Brand;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const sfx = (n) => { if (global.SFX) global.SFX.play(n); };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const html = (s) => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstElementChild; };
  const firstName = (n) => (global.HuddleUtil ? global.HuddleUtil.firstName(n) : String(n || '').split(' ')[0]);
  const isTrack = (p) => (p && p.track === 'cyber' ? 'cyber' : 'ds');
  // girl ↔ girl and man ↔ man only: nothing on screen links a woman and a man
  const genderOf = (p) => { const r = (CFG.roster || []).find((x) => p && (x.name === p.name || x.ar === p.name)); return r && r.g ? r.g : p && p.look && p.look.style === 'abaya' ? 'f' : 'm'; };
  let ctx = { people: () => ({}), seatOf: () => null, finale: false, demo: false, rosterSize: 0 };
  let host = null, inLab = 0;
  const busy = { reveal: false, arrival: false, sky: false, final: false, full: false };
  // true while a full-screen moment hides the canvas: the director can skip drawing frames nobody sees
  const cover = { reveal: false, final: false };
  const quiet = () => ctx.finale || busy.final;
  const box = () => (global.Classroom && global.Classroom.roomBox && Director.scene === 'class' && global.Classroom.roomBox()) || null;
  const Director = global.Director || { scene: 'class' };

  // ------------------------------------------------------------ 1 · ARRIVAL CARD
  const arrQ = [];
  function arrival(p, uid) {
    if (!host || ctx.finale) return;
    if (arrQ.length >= 3) { arrQ[arrQ.length - 1].more = (arrQ[arrQ.length - 1].more || 0) + 1; return; }
    arrQ.push({ p, uid, n: inLab });
    if (!busy.arrival) nextArrival();
  }
  async function nextArrival() {
    const it = arrQ.shift(); if (!it) { busy.arrival = false; return; }
    busy.arrival = true;
    while (busy.reveal || busy.sky) await wait(300);
    const { p, uid } = it, t = isTrack(p), nm = firstName(p.name || '');
    const seat = uid ? ctx.seatOf(uid) : null;
    const n = Math.max(1, it.n || inLab || 1);
    const card = html(`<div class="arr ${t}" role="status">
      <div class="arr-av"><i class="arr-aura"></i><canvas width="16" height="24" class="pixel"></canvas><span class="arr-badge">${B() ? B().emblem(t) : ''}</span></div>
      <div class="arr-tx">
        <div class="arr-hi"><span class="ar" lang="ar">${esc(pick(M.welcomes || ['يا هلا']))}</span><span class="arr-en">Welcome to the Lab</span></div>
        <div class="arr-name" dir="auto">${esc(nm)}</div>
        <div class="arr-row">
          ${seat ? `<span class="arr-chip"><small>SEAT</small><b class="tnum">${esc(seat)}</b></span>` : ''}
          <span class="arr-chip"><small>TODAY</small><b class="tnum">#${n}</b><span class="ar" lang="ar">الواصل رقم ⁦${n}⁩</span></span>
          ${it.more ? `<span class="arr-chip more"><b class="tnum">+${it.more}</b><span class="ar" lang="ar">وياهم</span></span>` : ''}
        </div>
      </div>
      <i class="arr-sweep" aria-hidden="true"></i>
    </div>`);
    const cv = card.querySelector('canvas'), x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
    try { global.PX.drawChar(x, global.PX.normalizeLook(p.look), 'down', 0, 8, 24, 1); } catch (e) {}
    // centre the card over the Lab (or the screen)
    const r = box();
    const cx = r ? r.x + r.w / 2 : innerWidth / 2, top = r ? Math.max(r.y + r.h * .14, 110) : innerHeight * .2;
    card.style.left = cx + 'px'; card.style.top = top + 'px';
    host.appendChild(card);
    // fit long names on one line
    const nmEl = card.querySelector('.arr-name'); let fs = 4.6; while (nmEl.scrollWidth > nmEl.clientWidth + 1 && fs > 2.4) { fs -= .2; nmEl.style.fontSize = fs + 'rem'; }
    requestAnimationFrame(() => card.classList.add('in'));
    const hold = arrQ.length ? 2600 : 4300;
    await wait(hold);
    // fold into a light trail that flies to the seat (or the person, or the door)
    const C = global.Classroom;
    let to = seat && C && C.seatScreen ? C.seatScreen(seat) : null;
    if (!to && uid && C && C.charScreen) to = C.charScreen(uid);
    const cr = card.getBoundingClientRect();
    card.classList.add('out');
    if (to && Director.scene === 'class' && !busy.final && !busy.sky && !busy.reveal) comet(cr.left + cr.width * .16, cr.top + cr.height / 2, to.x, to.y, t);
    await wait(650); card.remove();
    nextArrival();
  }
  function comet(x0, y0, x1, y1, t) {
    const dx = x1 - x0, dy = y1 - y0, dur = 900;
    for (let i = 0; i < 5; i++) {
      const c = html(`<i class="comet ${t}" style="--s:${1 - i * .16}"></i>`);
      c.style.left = x0 + 'px'; c.style.top = y0 + 'px';
      host.appendChild(c);
      c.animate([{ transform: 'translate(-50%,-50%) translate(0,0) scale(var(--s))', opacity: 1 }, { transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(var(--s))`, opacity: 1 - i * .15 }],
        { duration: dur, delay: i * 45, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }).onfinish = () => c.remove();
    }
    setTimeout(() => ring(x1, y1, t), dur + 40);
  }
  function ring(x, y, t, big) {
    const r = html(`<i class="seat-ring ${t}${big ? ' big' : ''}"></i>`); r.style.left = x + 'px'; r.style.top = y + 'px';
    host.appendChild(r); setTimeout(() => r.remove(), 1400);
  }
  /** someone picked a seat on the phone: a soft ring at that seat in the Lab */
  function seatTaken(uid, seat, p) {
    if (!host || quiet() || Director.scene !== 'class' || !global.Classroom || !global.Classroom.seatScreen) return;
    const s = global.Classroom.seatScreen(String(seat || '')); if (s) ring(s.x, s.y, isTrack(p));
  }

  // ------------------------------------------------------------ 2 · CODED REVEAL
  let lastReveal = Date.now(); // the boot reveal counts as the first one
  function reveal(o) {
    o = o || {};
    if (!host || busy.reveal || !B()) return Promise.resolve();
    busy.reveal = true; lastReveal = Date.now(); document.body.classList.add('wow-cover');
    const holdMs = Math.max(1, o.hold || 2.4) * 1000;
    const el = html(`<div class="wr${ctx.finale ? ' on-finale' : ''}" aria-label="CODED">
      <i class="wr-orb a"></i><i class="wr-orb b"></i>
      <div class="wr-stage">
        <div class="wr-mark">${B().svg('mark', { title: 'CODED' })}</div>
        <div class="wr-word"><div class="wr-word-in">${B().svg('wordmark', { title: false })}</div><i class="wr-glint"></i></div>
        <div class="wr-sub"><span class="wr-em">${B().emblem('ds')}</span><span class="wr-line"><b>Capstone Week</b><span class="ar" lang="ar">أسبوع الـ Capstone</span></span><span class="wr-em">${B().emblem('cyber')}</span></div>
      </div>
    </div>`);
    // every dot flies in from its own direction
    el.querySelectorAll('.wr-mark .dot').forEach((d) => {
      const a = Math.random() * Math.PI * 2, r = 18 + Math.random() * 40;
      d.style.setProperty('--dx', (Math.cos(a) * r).toFixed(1) + 'px'); d.style.setProperty('--dy', (Math.sin(a) * r).toFixed(1) + 'px');
      d.style.setProperty('--d', (Math.random() * 380).toFixed(0) + 'ms');
    });
    host.appendChild(el);
    requestAnimationFrame(() => el.classList.add('in'));
    setTimeout(() => { if (busy.reveal) cover.reveal = true; }, 700);
    setTimeout(() => { sfx('sparkle'); el.querySelectorAll('.emblem').forEach((e) => e.classList.add('play')); }, 1500);
    return wait(2100 + holdMs).then(() => { cover.reveal = false; el.classList.add('out'); return wait(700); }).then(() => { el.remove(); busy.reveal = false; if (!busy.final) document.body.classList.remove('wow-cover'); });
  }

  // ------------------------------------------------------------ 3 · LIVING EMBLEMS
  function play(e) { if (!e) return; e.classList.remove('play'); void e.getBoundingClientRect(); e.classList.add('play'); }
  function pulse(track) {
    const tile = document.querySelector(track === 'cyber' ? '.stat.cy' : '.stat.ds'); if (!tile) return;
    play(tile.querySelector('.emblem'));
    tile.classList.remove('pulse'); void tile.offsetWidth; tile.classList.add('pulse');
  }
  function idleEmblems() {
    let k = 0;
    setInterval(() => { if (document.hidden || quiet()) return; pulse(k++ % 2 ? 'cyber' : 'ds'); }, 9000);
  }

  // ------------------------------------------------------------ 4 · CONSTELLATION
  let lastSky = Date.now();
  function samplePoints(name, h, step) {
    const im = B().img(name, '#ffffff'); if (!(im.complete && im.naturalWidth)) return [];
    const w = Math.round(h * B().ratio(name)), c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data, out = [];
    for (let yy = step / 2; yy < h; yy += step) for (let xx = step / 2; xx < w; xx += step) if (d[(Math.floor(yy) * w + Math.floor(xx)) * 4 + 3] > 140) out.push([xx - w / 2, yy - h / 2]);
    return out;
  }
  function constellation() {
    if (!host || busy.sky || quiet() || busy.reveal || busy.arrival || !B()) return false;
    const ims = [B().img('ds', '#ffffff'), B().img('cyber', '#ffffff')];
    if (!ims.every((im) => im.complete && im.naturalWidth)) { Promise.all(ims.map((im) => im.decode().catch(() => {}))).then(() => constellation()); return true; }
    const C = global.Classroom; const P = Object.entries(ctx.people() || {}).filter(([, p]) => p && p.name && p.track !== 'staff');
    if (P.length < 2 && !params.has('sky-test')) return false;
    busy.sky = true; lastSky = Date.now();
    const W = innerWidth, H = innerHeight, dpr = Math.min(global.devicePixelRatio || 1, 1.5);
    const cv = document.createElement('canvas'); cv.className = 'wow-sky'; cv.width = W * dpr; cv.height = H * dpr;
    const x = cv.getContext('2d'); x.scale(dpr, dpr);
    const cap = html(`<div class="sky-cap"><b>${P.length} of you. Two tracks. One cohort.</b><span class="ar" lang="ar">مسارين… ودفعة وحدة</span></div>`);
    host.appendChild(cv); host.appendChild(cap);
    const r = (C && C.roomBox && C.roomBox()) || { x: W * .25, y: H * .15, w: W * .7, h: H * .7 };
    const mh = Math.min(r.h * .52, r.w * .32);
    const groups = [['ds', r.x + r.w * .29, '#C466EF', '#F3DDFF'], ['cyber', r.x + r.w * .71, '#4F6BFF', '#C9D3FF']];
    const stars = [];
    groups.forEach(([t, gx, col, hi]) => {
      const pts = samplePoints(t, Math.round(mh), Math.max(7, Math.round(mh / 24))).map(([a, b]) => [gx + a, r.y + r.h * .47 + b]);
      const mine = P.filter(([, p]) => isTrack(p) === t);
      // people land on evenly spaced points of their mark; dust fills the rest
      const step = mine.length ? Math.max(1, Math.floor(pts.length / mine.length)) : 1;
      pts.forEach((pt, i) => {
        const person = mine.length && i % step === 0 && i / step < mine.length ? mine[i / step] : null;
        let from;
        if (person) { const s = C && C.seatScreen && ctx.seatOf(person[0]) ? C.seatScreen(ctx.seatOf(person[0])) : C && C.charScreen ? C.charScreen(person[0]) : null; from = s ? [s.x, s.y] : null; }
        if (!from) from = [r.x + Math.random() * r.w, r.y + Math.random() * r.h];
        stars.push({ t, col, hi, from, to: pt, person: !!person, g: person ? genderOf(person[1]) : null, d: Math.random() * .9, tw: Math.random() * 6.28 });
      });
    });
    const T0 = performance.now(), DUR = 12000;
    const ease = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
    const marks = groups.map(([t, gx]) => ({ t, gx, im: B().img(t, '#ffffff') }));
    function frame(now) {
      const tt = (now - T0) / 1000; x.clearRect(0, 0, W, H);
      const dim = tt < 1 ? tt : tt > 10.6 ? Math.max(0, (12 - tt) / 1.4) : 1;
      x.fillStyle = `rgba(2,8,30,${.74 * dim})`; x.fillRect(0, 0, W, H);
      // the marks themselves glow in once the stars have landed
      const glow = tt < 4.6 ? 0 : tt < 6 ? (tt - 4.6) / 1.4 : tt > 10.2 ? Math.max(0, (11.4 - tt) / 1.2) : 1;
      if (glow > 0) marks.forEach((m) => { if (!(m.im.complete && m.im.naturalWidth)) return; const w = mh * B().ratio(m.t); x.globalAlpha = .13 * glow; x.drawImage(m.im, m.gx - w / 2, r.y + r.h * .47 - mh / 2, w, mh); x.globalAlpha = 1; });
      // lines between the people of a track, girls with girls and men with men (a chain in reading order)
      if (tt > 4.2 && tt < 11) {
        const la = Math.min(1, (tt - 4.2) / 1) * (tt > 10 ? (11 - tt) : 1);
        [['ds', 'm'], ['ds', 'f'], ['cyber', 'm'], ['cyber', 'f']].forEach(([t, g]) => {
          const ps = stars.filter((s) => s.person && s.t === t && s.g === g).sort((a, z) => a.to[1] - z.to[1] || a.to[0] - z.to[0]);
          if (ps.length < 2) return;
          x.strokeStyle = t === 'ds' ? `rgba(217,163,245,${.45 * la})` : `rgba(143,160,255,${.5 * la})`; x.lineWidth = 1.2; x.beginPath();
          ps.forEach((s, i) => (i ? x.lineTo(s.to[0], s.to[1]) : x.moveTo(s.to[0], s.to[1]))); x.stroke();
        });
      }
      for (const s of stars) {
        const k = Math.min(1, Math.max(0, (tt - 1 - s.d) / 3)), e = ease(k);
        let px = s.from[0] + (s.to[0] - s.from[0]) * e, py = s.from[1] + (s.to[1] - s.from[1]) * e;
        if (tt > 10.4) { const out = (tt - 10.4) / 1.6; py -= out * out * 30; }
        const fade = tt < .6 ? tt / .6 : tt > 10.6 ? Math.max(0, (12 - tt) / 1.4) : 1;
        const tw = .65 + .35 * Math.sin(tt * 3 + s.tw);
        if (s.person) {
          const rr = 3.2 + (k >= 1 ? .8 * tw : 0);
          const g = x.createRadialGradient(px, py, 0, px, py, rr * 5); g.addColorStop(0, s.hi); g.addColorStop(.25, s.col); g.addColorStop(1, 'rgba(0,0,0,0)');
          x.globalAlpha = fade; x.fillStyle = g; x.beginPath(); x.arc(px, py, rr * 5, 0, 6.283); x.fill();
          x.fillStyle = '#fff'; x.beginPath(); x.arc(px, py, rr * .7, 0, 6.283); x.fill();
        } else {
          x.globalAlpha = fade * (.25 + .45 * tw) * (tt < 1 + s.d ? .4 : 1); x.fillStyle = s.hi; x.fillRect(px - 1, py - 1, 2, 2);
        }
      }
      x.globalAlpha = 1;
      if (tt > 5.2 && !cap.classList.contains('in')) cap.classList.add('in');
      if (tt > 10.2 && !cap.classList.contains('out')) cap.classList.add('out');
      if (tt < DUR / 1000 && !ctx.finale) requestAnimationFrame(frame);
      else { cv.remove(); cap.remove(); busy.sky = false; }
    }
    requestAnimationFrame(frame);
    setTimeout(() => sfx('chime'), 4800);
    return true;
  }

  // ------------------------------------------------------------ 5 · FINAL COUNTDOWN (last 10 s)
  const finalDone = new Set();
  function finalSeconds(target, label) {
    if (!host || ctx.finale || finalDone.has(target)) return;
    const left = (target - Date.now()) / 1000;
    if (left > 10.5 || left < -2) return;
    finalDone.add(target); busy.final = true; document.body.classList.add('wow-cover');
    const isGrad = /GRAD/.test(label);
    const el = html(`<div class="fc"><div class="fc-lbl">${isGrad ? 'Graduation · التخرّج' : 'Demo Day'}</div><div class="fc-num tnum">10</div><div class="fc-go"><b>It's time!</b><span class="ar" lang="ar">جا الوقت!</span></div></div>`);
    host.appendChild(el); requestAnimationFrame(() => el.classList.add('in')); setTimeout(() => { if (busy.final) cover.final = true; }, 700);
    const num = el.querySelector('.fc-num');
    const tick = () => {
      const s = Math.ceil((target - Date.now()) / 1000);
      if (s > 0) { if (num.textContent !== String(s)) { num.textContent = s; num.classList.remove('tick'); void num.offsetWidth; num.classList.add('tick'); sfx('tick'); } setTimeout(tick, 100); return; }
      el.classList.add('go'); sfx('fanfare');
      for (let i = 0; i < 6; i++) setTimeout(() => global.Town && global.Town.firework(), i * 260);
      setTimeout(() => { cover.final = false; el.classList.add('out'); setTimeout(() => { el.remove(); busy.final = false; if (!busy.reveal) document.body.classList.remove('wow-cover'); }, 800); }, 4200);
    };
    tick();
  }

  // ------------------------------------------------------------ 6 · FULL HOUSE (once a day)
  function dayKey() { const d = new Date(Date.now() + 3 * 3600e3); return d.toISOString().slice(0, 10); }
  let fullShown = false;
  const rosterKeys = (CFG.roster || []).map((r) => [r.name, r.ar, r.tag].filter(Boolean).map((s) => String(s).trim().toLowerCase()));
  function count(list) {
    inLab = list.length;
    const need = ctx.rosterSize; if (LITE || !need || fullShown || inLab < need) return;
    // full house = every trainee on the roster is in (a visitor or an instructor does not count)
    const names = new Set(list.map((p) => String(p.name || '').trim().toLowerCase()));
    if (!ctx.demo && !rosterKeys.every((ks) => ks.some((k) => names.has(k)))) return;
    const key = 'huddle:fullhouse:' + (global.Store ? global.Store.ROOM : '') + ':' + dayKey();
    try { if (!ctx.demo && localStorage.getItem(key)) { fullShown = true; return; } } catch (e) {}
    fullShown = true;
    try { if (!ctx.demo) localStorage.setItem(key, '1'); } catch (e) {}
    setTimeout(fullHouse, 6500); // after the last arrival card
  }
  async function fullHouse() {
    if (!host || quiet()) return;
    while (busy.arrival || busy.reveal || busy.sky) await wait(400);
    if (quiet()) return;
    busy.full = true;
    const el = html(`<div class="fh"><div class="fh-card"><div class="fh-marks">${B() ? B().emblem('ds') + B().emblem('cyber') : ''}</div><b>Full house!</b><span class="fh-en">Everyone is in the Lab today.</span><span class="ar" lang="ar">الدفعة كاملة اليوم، كفو عليكم!</span></div></div>`);
    for (let i = 0; i < 70; i++) { const c = document.createElement('i'); c.className = 'cf ' + (i % 2 ? 'ds' : 'cy'); c.style.left = (Math.random() * 100) + '%'; c.style.setProperty('--d', (Math.random() * 1.2).toFixed(2) + 's'); c.style.setProperty('--x', ((Math.random() - .5) * 18).toFixed(1) + 'rem'); c.style.setProperty('--r', (Math.random() * 720 - 360).toFixed(0) + 'deg'); el.appendChild(c); }
    host.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
    setTimeout(() => el.querySelectorAll('.emblem').forEach(play), 400);
    sfx('fanfare'); for (let i = 0; i < 4; i++) setTimeout(() => global.Town && global.Town.firework(), i * 400);
    for (let k = 0; k < 65 && !quiet(); k++) await wait(100); // the finale takes over at once
    el.classList.add('out'); await wait(800); el.remove(); busy.full = false;
  }

  // ------------------------------------------------------------ SCHEDULE + KEYS
  function schedule() {
    setInterval(() => {
      if (document.hidden || quiet() || LITE) return;
      const now = Date.now();
      if (now - lastSky > 10 * 60e3 && Director.scene === 'class') { if (!constellation()) lastSky = now - 8 * 60e3; } // retry in 2 min if it could not run
      else if (now - lastReveal > 20 * 60e3 && !busy.arrival && !busy.sky) reveal({ hold: 2.4 });
    }, 15000);
    addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === 'r') reveal({ hold: 2.4 }); else if (k === 'c') constellation();
    });
  }

  global.Wow = {
    init(c) { ctx = c || ctx; host = document.getElementById('wow'); idleEmblems(); schedule(); },
    arrival, reveal, pulse, constellation, finalSeconds, count, seatTaken, fullHouse,
    get busy() { return Object.assign({}, busy); },
    get covered() { return cover.reveal || cover.final; },
  };
})(window);
