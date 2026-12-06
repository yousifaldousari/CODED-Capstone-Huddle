/* =========================================================================
   CODED Capstone Huddle — scene director for the big screen
   One animation loop for: the street (Town), the classroom (Classroom) and
   the graduation finale (Finale). Handles the timed rotation, the pixel
   transition between scenes, and the Wall of Wishes lanterns on top.
   ========================================================================= */
(function (global) {
  'use strict';
  const CFG = global.HUDDLE_CONFIG;
  const times = Object.assign({ street: 45, classroom: 30 }, CFG.sceneTimes || {});
  const SCR = Object.assign({ mode: 'lab', introSeconds: 14 }, CFG.screen || {});
  const LAB = SCR.mode !== 'rotate'; // the Lab stays on screen; the street is only an intro
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); return [c, x]; };

  let display, dctx, tmp, tctx, last = 0, T = 0;
  let streetUntil = 0; // Lab mode: wall-clock time when the street intro / peek ends
  let scene = 'street', locked = false, left = times.street, trans = null, finale = false, manualUntil = 0;
  const listeners = [];
  const emit = () => listeners.forEach((f) => { try { f(api.state); } catch (e) { console.error(e); } });

  const SCENES = { street: () => global.Town, class: () => global.Classroom };

  // ------------------------------------------------------------ LANTERNS (Wall of Wishes)
  const lanterns = [], queue = [];
  let lanternSpr = null;
  function lanternSprite() {
    if (lanternSpr) return lanternSpr;
    const rows = [
      '...ooo...',
      '..okkko..',
      '.orrrrro.',
      'orryyyrro',
      'oryyyyyro',
      'oryywyyro',
      'oryyyyyro',
      'orryyyrro',
      '.orrrrro.',
      '..okkko..',
      '...ooo...',
      '....y....',
    ];
    const pal = { o: '#4a1a1a', k: '#2a1a16', r: '#c8323c', y: '#FAAC37', w: '#fff3c0' };
    const [c, x] = mk(9, 12);
    rows.forEach((row, yy) => row.split('').forEach((ch, xx) => { if (pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(xx, yy, 1, 1); } }));
    return (lanternSpr = c);
  }
  const SLOTS = [.34, .5, .66, .42, .58];
  function wish(w) {
    if (queue.length > 30) queue.shift();
    queue.push(w);
  }
  function launch() {
    if (!queue.length || lanterns.length >= 4) return;
    const used = new Set(lanterns.map((l) => l.slot));
    const slot = SLOTS.findIndex((_, i) => !used.has(i)); if (slot < 0) return;
    const w = queue.shift(), H = display.height;
    lanterns.push({ w, slot, x: SLOTS[slot] * display.width, y: H * .74, vy: H * .95 / 26, ph: Math.random() * 6, a: 0 });
  }
  function drawLanterns(dt) {
    if (!lanterns.length) return;
    const H = global.HuddleHUD, rem = Math.min(global.innerWidth * .0084, global.innerHeight * .0149) * (global.Town ? global.Town.dpr : 1);
    const s = Math.max(3, Math.round(rem / 3.2)), spr = lanternSprite();
    for (let i = lanterns.length - 1; i >= 0; i--) {
      const l = lanterns[i];
      l.y -= l.vy * dt; l.a = Math.min(1, l.a + dt * 1.5);
      const x = l.x + Math.sin(T * .7 + l.ph) * rem * 1.6, y = l.y;
      if (y < -display.height * .25) { lanterns.splice(i, 1); continue; }
      // inside the classroom the lanterns keep rising but stay hidden, so they never cover the seated class
      if (scene === 'class' && !trans) continue;
      const fade = Math.min(l.a, Math.max(0, (y + display.height * .1) / (display.height * .25)));
      dctx.save(); dctx.globalAlpha = fade;
      dctx.globalCompositeOperation = 'lighter';
      if (global.HuddleGlow) global.HuddleGlow(dctx, x, y, 64, '255,170,80', .45 * fade * (.85 + .15 * Math.sin(T * 6 + l.ph)));
      dctx.globalCompositeOperation = 'source-over'; dctx.globalAlpha = fade;
      dctx.imageSmoothingEnabled = false;
      dctx.drawImage(spr, Math.round(x - 4.5 * s), Math.round(y - 6 * s), 9 * s, 12 * s);
      // the wish on a little paper card
      if (H) {
        const fs = rem * 1.15, maxW = rem * 17;
        dctx.font = (H.isArabic(l.w.text) ? `700 ${fs}px "CODED Type", "Tajawal", "Plus Jakarta Sans", sans-serif` : `700 ${fs}px "CODED Type", "Plus Jakarta Sans", "Tajawal", sans-serif`);
        dctx.direction = H.isArabic(l.w.text) ? 'rtl' : 'ltr';
        const lines = H.wrap(dctx, l.w.text, maxW), lh = fs * 1.3;
        const tw = Math.max(...lines.map((t) => dctx.measureText(t).width));
        const by = y + 7 * s, bw = Math.max(tw, rem * 6) + fs * 1.4, bh = lines.length * lh + fs * 1.9;
        H.roundRect(dctx, x - bw / 2, by, bw, bh, fs * .5);
        dctx.fillStyle = 'rgba(255,248,230,.94)'; dctx.fill();
        dctx.strokeStyle = (CFG.tracks[l.w.track] || CFG.tracks.ds).color; dctx.lineWidth = Math.max(2, fs * .12); dctx.stroke();
        dctx.fillStyle = '#14243F'; dctx.textAlign = 'center'; dctx.textBaseline = 'middle';
        lines.forEach((t, k) => dctx.fillText(t, x, by + fs * .6 + lh * (k + .5)));
        const who = '— ' + (l.w.name || '');
        dctx.direction = H.isArabic(who) ? 'rtl' : 'ltr';
        dctx.font = `600 ${fs * .8}px "CODED Type", "Plus Jakarta Sans", "Tajawal", sans-serif`; dctx.fillStyle = '#5a6380';
        dctx.fillText(who, x, by + fs * .6 + lh * lines.length + fs * .55);
        dctx.direction = 'ltr';
      }
      dctx.restore();
    }
  }

  // ------------------------------------------------------------ TRANSITION
  function pixelate(blk, dark) {
    const W = display.width, H = display.height;
    if (blk > 1.5) {
      const w = Math.max(1, Math.ceil(W / blk)), h = Math.max(1, Math.ceil(H / blk));
      if (tmp.width < w || tmp.height < h) { tmp.width = Math.max(tmp.width, Math.ceil(W / 2)); tmp.height = Math.max(tmp.height, Math.ceil(H / 2)); }
      tctx.imageSmoothingEnabled = true; tctx.clearRect(0, 0, w, h); tctx.drawImage(display, 0, 0, W, H, 0, 0, w, h);
      dctx.imageSmoothingEnabled = false; dctx.drawImage(tmp, 0, 0, w, h, 0, 0, w * blk, h * blk);
    }
    if (dark > 0) { dctx.fillStyle = `rgba(0,17,47,${dark})`; dctx.fillRect(0, 0, W, H); }
  }
  function go(to, instant) {
    if (finale || to === scene) { left = times[to === 'class' ? 'classroom' : 'street']; return; }
    if (instant) { setScene(to); return; }
    if (trans) { trans.to = to; return; }
    trans = { t: 0, to, swapped: false };
  }
  function setScene(to) {
    scene = to; left = times[to === 'class' ? 'classroom' : 'street'];
    if (global.Classroom) global.Classroom.active = to === 'class';
    emit();
  }

  // ------------------------------------------------------------ LOOP
  function frame(ts) {
    const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; T += dt;
    try {
      if (global.Town) global.Town.update(dt);
      if (global.Classroom) global.Classroom.update(dt);
      if (finale && global.Finale) global.Finale.update(dt);
      if (!finale && !locked && !trans) {
        if (LAB) { if (scene === 'street' && performance.now() >= streetUntil) go('class'); } // back to the Lab (real clock), and stay
        else { left -= dt; if (left <= 0) go(scene === 'street' ? 'class' : 'street'); }
      }
      if (trans) { trans.t += dt / .9; if (!trans.swapped && trans.t >= .5) { trans.swapped = true; setScene(trans.to); } }
      // draw (skipped while a full-screen wow moment covers the canvas: nobody sees those frames)
      const covered = global.Wow && global.Wow.covered && !trans;
      if (!covered) {
        if (finale && global.Finale) global.Finale.render();
        else { const S = SCENES[scene](); if (S) S.render(); }
        if (!finale) { if (scene === 'street') launch(); drawLanterns(dt); }
      }
      if (trans) {
        const t = trans.t, k = t < .5 ? t / .5 : (1 - t) / .5; // 0 → 1 → 0
        pixelate(1 + Math.round(k * k * 40), k * .55);
        if (trans.t >= 1) trans = null;
      }
    } catch (e) { console.error(e); }
    requestAnimationFrame(frame);
  }

  const api = {
    init(canvas) {
      display = canvas; dctx = canvas.getContext('2d');
      [tmp, tctx] = mk(8, 8);
      global.Town.init(canvas, { external: true });
      if (global.Classroom) global.Classroom.init(canvas);
      const p = new URLSearchParams(window.HUDDLE_QS || location.search).get('scene');
      if (p === 'class' || p === 'classroom') { setScene('class'); locked = true; }
      else { setScene('street'); if (LAB) { streetUntil = performance.now() + (SCR.introSeconds || 0) * 1000; if (!(SCR.introSeconds > 0)) setScene('class'); } }
      requestAnimationFrame(frame);
    },
    get scene() { return finale ? 'finale' : scene; },
    get locked() { return locked; },
    get left() { return left; },
    get labMode() { return LAB; },
    get state() { return { scene: api.scene, locked, left, total: times[scene === 'class' ? 'classroom' : 'street'] }; },
    onChange(f) { listeners.push(f); },
    toggle() { manualUntil = T + 20; if (scene !== 'street') streetUntil = performance.now() + times.street * 1000; go(scene === 'street' ? 'class' : 'street'); },
    lock(v) { locked = v === undefined ? !locked : !!v; emit(); },
    /** A join: show the street so the walk-in is seen, and stay there at least `hold` seconds */
    // in Lab mode people walk in through the Lab door instead of switching to the street
    showStreet(hold) { if (LAB || finale || T < manualUntil) return; if (scene !== 'street' || (trans && trans.to !== 'street')) { if (!locked) go('street'); } if (scene === 'street' || (trans && trans.to === 'street')) left = Math.max(left, hold || 15); },
    wish,
    clearWishes(match) { for (let i = lanterns.length - 1; i >= 0; i--) if (!match || match(lanterns[i].w)) lanterns.splice(i, 1); for (let i = queue.length - 1; i >= 0; i--) if (!match || match(queue[i])) queue.splice(i, 1); },
    get lanternsBusy() { return lanterns.length + queue.length; },
    setFinale(on) {
      finale = !!on; trans = null;
      if (global.Classroom) global.Classroom.active = !finale && scene === 'class';
      emit();
    },
  };
  global.Director = api;
})(window);
