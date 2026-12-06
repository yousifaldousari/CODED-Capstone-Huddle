/* =========================================================================
   CODED Capstone Huddle — graduation finale (key G on the big screen)
   Everyone lines up in front of the CODED campus, Data Science on the left
   and Cybersecurity on the right, under a "Class of 2026" banner. After a
   3-2-1 countdown the frame is saved as a PNG (coded-class-of-2026.png).
   ========================================================================= */
(function (global) {
  'use strict';
  const PX = global.PX, CFG = global.HUDDLE_CONFIG;
  const BW = 384, BH = 216, CROP_X = 48; // a 384×216 window of the town art
  const rnd = (a, b) => a + Math.random() * (b - a);
  let display, dctx, buf, b, scale = 5, ox = 0, oy = 0, rem = 16;
  let T = 0, people = [], shot = null, onPhoto = null, groups = [];
  const YEAR = CFG.classYear || new Date(CFG.demoDay || Date.now()).getFullYear();
  const arDigits = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  let lastWall = 0; // the finale runs on the wall clock, so a slow PC never slows the 3-2-1
  const parts = [], rockets = [];
  let nextRocket = 1;

  function layout(list) {
    const staff = list.filter((p) => p.track === 'staff'); list = list.filter((p) => p.track !== 'staff');
    const ds = list.filter((p) => p.track !== 'cyber'), cy = list.filter((p) => p.track === 'cyber');
    const n = list.length, rows = Math.max(1, Math.min(4, Math.max(Math.ceil(n / 16), Math.ceil(Math.max(ds.length, cy.length) / 8))));
    const per = (arr) => Math.ceil(arr.length / rows);
    // spacing: 20px, narrower only when the bigger track would run off the frame
    const gap = 26 + staff.length * 24, sp = Math.min(20, 160 / Math.max(1, per(ds), per(cy)));
    spacing = sp;
    const rowY = Array.from({ length: rows }, (_, k) => 200 - (rows - 1 - k) * 28); // k = 0 back row; room under the front row for name tags
    const out = []; groups = [];
    const solo = !ds.length || !cy.length;
    [[ds, -1], [cy, 1]].forEach(([arr, side]) => {
      if (!arr.length) return;
      const pr = per(arr); let minX = 1e9, maxX = -1e9;
      arr.forEach((p, i) => {
        // fill the front row first so short groups still look full at the front
        const rk = rows - 1 - Math.floor(i / pr), j = i % pr, inRow = Math.min(pr, arr.length - Math.floor(i / pr) * pr);
        const stagger = (rows - 1 - rk) % 2 ? sp / 2 : 0;
        const w = (inRow - 1) * sp;
        const cx = solo ? BW / 2 : side < 0 ? BW / 2 - gap / 2 - (pr - 1) * sp / 2 - sp / 2 : BW / 2 + gap / 2 + (pr - 1) * sp / 2 + sp / 2;
        const x = cx - w / 2 + j * sp + (side < 0 ? -stagger : stagger);
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
        out.push(Object.assign({}, p, { tx: x, ty: rowY[rk], x: side < 0 ? -20 - Math.random() * 60 : BW + 20 + Math.random() * 60, y: rowY[rk], row: rk }));
      });
      groups.push({ track: side < 0 ? 'ds' : 'cyber', x: (minX + maxX) / 2, w: maxX - minX + 20 });
    });
    // instructors stand together in the middle, front row, a step forward
    staff.forEach((p, i) => { const x = BW / 2 + (i - (staff.length - 1) / 2) * 24; out.push(Object.assign({}, p, { tx: x, ty: rowY[rows - 1] + 4, x: i % 2 ? BW + 30 : -30, y: rowY[rows - 1] + 4, row: rows - 1 })); });
    return { list: out, rowY };
  }
  let rowYs = [], spacing = 20;

  function start(list, cb) {
    const r = layout(list || []); people = r.list; rowYs = r.rowY; T = 0; lastWall = 0; hudAt = -1; cdKey = ''; shot = null; onPhoto = cb || null; parts.length = 0; rockets.length = 0;
    people.forEach((p) => { p.look = PX.normalizeLook(p.look); p.delay = Math.random() * .8; p.anim = 0; });
    cdAt = CD_AT; flashAt = -1;
    const now = performance.now(), retake = now - lastStart < 90e3; lastStart = now;
    const W = global.Wow;
    if (!retake && W && typeof W.reveal === 'function') {
      try { const r = W.reveal({ hold: 2.2 }); if (r && r.catch) r.catch(() => {}); cdAt = CD_AT + 3; } catch (e) { console.warn(e); }
    }
  }

  function resize() {
    const W = display.width, H = display.height;
    scale = Math.max(W / BW, H / BH); ox = (W - BW * scale) / 2; oy = H - BH * scale; // crop the sky, never the line-up
    rem = Math.min(global.innerWidth * .0084, global.innerHeight * .0149) * (global.Town ? global.Town.dpr : 1);
  }

  function update(dt) {
    const now = performance.now(), real = lastWall ? Math.min(.25, (now - lastWall) / 1000) : dt; lastWall = now;
    dt = Math.max(dt, real); // the director caps a frame at 0.05 s; below 20 fps use the real time instead
    T += dt;
    for (const p of people) {
      if (T < p.delay) continue;
      const dx = p.tx - p.x;
      if (Math.abs(dx) > 1) { p.x += Math.sign(dx) * Math.min(Math.abs(dx), 90 * dt); p.anim += dt * 8; p.dir = dx > 0 ? 'right' : 'left'; }
      else { p.x = p.tx; p.dir = 'down'; p.anim = 0; }
    }
    nextRocket -= dt;
    if (nextRocket <= 0) { nextRocket = rnd(.5, 1.4); rockets.push({ x: rnd(30, BW - 30), y: 110, vy: rnd(-95, -70), fuse: rnd(.7, 1), c: Math.random() < .5 ? '#C466EF' : '#2D4BFD' }); }
    for (let i = rockets.length - 1; i >= 0; i--) { const r = rockets[i]; r.y += r.vy * dt; r.fuse -= dt; if (r.fuse <= 0) { for (let k = 0; k < 40; k++) { const a = Math.random() * 6.283, s = rnd(20, 55); parts.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(.8, 1.5), max: 1.5, c: k % 3 ? r.c : '#62FFE5' }); } rockets.splice(i, 1); } }
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.vy += 35 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; if (p.life <= 0) parts.splice(i, 1); }
  }

  function scene() {
    const Ls = global.Town.layers;
    b.drawImage(Ls.sky, CROP_X, 0, BW, BH, 0, 0, BW, BH);
    for (let i = 0; i < 40; i++) { const sx = (i * 97) % BW, sy = (i * 53) % 90; b.fillStyle = `rgba(255,255,255,${.3 + .5 * Math.abs(Math.sin(T * 1.2 + i))})`; b.fillRect(sx, sy, 1, 1); }
    b.globalCompositeOperation = 'lighter';
    for (const r of rockets) { b.fillStyle = '#fff3c0'; b.fillRect(Math.round(r.x), Math.round(r.y), 1, 3); }
    for (const p of parts) { b.globalAlpha = Math.max(0, p.life / p.max); b.fillStyle = p.c; b.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
    b.globalAlpha = 1; b.globalCompositeOperation = 'source-over';
    b.drawImage(Ls.scene, CROP_X, 0, BW, BH, 0, 0, BW, BH);
    b.fillStyle = 'rgba(0,17,47,.35)'; b.fillRect(0, 112, BW, BH - 112); // dim the street so people pop
    // risers, back to front, each followed by its people
    rowYs.forEach((y, k) => {
      for (const g of groups) { b.fillStyle = '#14243F'; b.fillRect(Math.round(g.x - g.w / 2 - 4), y - 3, Math.round(g.w + 8), 8); b.fillStyle = g.track === 'cyber' ? '#2D4BFD' : '#C466EF'; b.fillRect(Math.round(g.x - g.w / 2 - 4), y - 3, Math.round(g.w + 8), 1); }
      for (const p of people) if (p.row === k) PX.drawChar(b, p.look, p.dir || 'down', p.anim ? [0, 1, 0, 2][Math.floor(p.anim) % 4] : 0, p.x, p.y, 1);
    });
  }

  // ------------------------------------------------------------ GLASS (drawn on the canvas, so it is in the photo too)
  const BR = () => global.Brand;
  const brandOk = (n, c) => { const B = BR(); if (!B) return false; const im = B.img(n, c || '#fff'); return im.complete && im.naturalWidth > 0; };
  const markW = (n, h) => (BR() ? h * BR().ratio(n) : 0);
  const easeOut = (k) => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
  let frostC = null, frostX = null;
  // a small, smooth copy of the scene: drawn back inside a panel it looks like frosted glass (cheap: 128×72)
  function updateFrost() {
    if (!frostC) { frostC = document.createElement('canvas'); frostC.width = 128; frostC.height = 72; frostX = frostC.getContext('2d'); }
    frostX.imageSmoothingEnabled = true; frostX.drawImage(buf, 0, 0, BW, BH, 0, 0, 128, 72);
  }
  function glass(X, Y, w, h, r, o) {
    o = o || {}; const x = dctx, H = global.HuddleHUD;
    x.save(); x.shadowColor = 'rgba(0,6,24,.6)'; x.shadowBlur = rem * 2.4; x.shadowOffsetY = rem * .8;
    H.roundRect(x, X, Y, w, h, r); x.fillStyle = 'rgba(0,10,30,.55)'; x.fill(); x.restore();
    x.save(); H.roundRect(x, X, Y, w, h, r); x.clip();
    if (frostC) { x.imageSmoothingEnabled = true; x.drawImage(frostC, 0, 0, 128, 72, ox, oy, BW * scale, BH * scale); x.imageSmoothingEnabled = false; }
    x.fillStyle = `rgba(8,20,50,${o.base == null ? .6 : o.base})`; x.fillRect(X, Y, w, h);
    const g = x.createLinearGradient(X, Y, X + w * .55, Y + h * 1.4);
    g.addColorStop(0, 'rgba(255,255,255,.13)'); g.addColorStop(.55, 'rgba(255,255,255,.035)'); g.addColorStop(1, 'rgba(255,255,255,.07)'); x.fillStyle = g; x.fillRect(X, Y, w, h);
    const rg = x.createRadialGradient(X, Y, 0, X, Y, Math.max(w, h) * .8); rg.addColorStop(0, 'rgba(255,255,255,.14)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = rg; x.fillRect(X, Y, w, h);
    if (o.tint) { const tg = x.createRadialGradient(X + w / 2, Y + h * 1.1, 0, X + w / 2, Y + h * 1.1, w * .55); tg.addColorStop(0, o.tint); tg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = tg; x.fillRect(X, Y, w, h); }
    const hl = x.createLinearGradient(X, 0, X + w, 0); hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(.5, 'rgba(255,255,255,.6)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = hl; x.fillRect(X + r * .6, Y + 1, w - r * 1.2, Math.max(1, rem * .09));
    if (o.accent) { const ag = x.createLinearGradient(X, 0, X + w, 0); ag.addColorStop(0, '#C466EF'); ag.addColorStop(1, '#2D4BFD'); x.fillStyle = ag; x.fillRect(X, Y + h - rem * .24, w, rem * .24); }
    x.restore();
    x.save();
    if (o.glow) { x.shadowColor = o.glow; x.shadowBlur = rem * 1.6; }
    H.roundRect(x, X + .5, Y + .5, w - 1, h - 1, r); x.lineWidth = Math.max(1, rem * (o.glow ? .14 : .09)); x.strokeStyle = o.rim || 'rgba(216,236,255,.3)'; x.stroke();
    x.restore();
  }
  const FONT_EN = (w, px) => `${w} ${px}px "CODED Type", "Plus Jakarta Sans", sans-serif`;
  const FONT_AR = (w, px) => `${w} ${px}px "CODED Type", "Reem Kufi", "Tajawal", sans-serif`;

  function banner(W) {
    const x = dctx, fs = rem * 3.1;
    const wm = brandOk('wordmark'), wmH = fs * 1.12, wmW = wm ? markW('wordmark', wmH) : 0;
    let en = CFG.classOf ? CFG.classOf.en : 'Class of ' + YEAR; const ar = CFG.classOf ? CFG.classOf.ar : 'دفعة ' + arDigits(YEAR);
    if (wm) en = en.replace(/^\s*CODED\s+/i, ''); // the wordmark already says CODED
    x.font = FONT_EN(800, fs); const wEn = x.measureText(en).width;
    x.font = FONT_AR(700, fs); x.direction = 'rtl'; const wAr = x.measureText(ar).width * 1.04; x.direction = 'ltr';
    const gap = fs * .75, sepW = fs * 1.1;
    const cw = (wmW ? wmW + gap * 1.2 : 0) + wEn + sepW + wAr;
    const bw = cw + fs * 1.7, bh = fs * 1.8, bx = W / 2 - bw / 2, by = rem * 1.5, mid = by + bh / 2;
    glass(bx, by, bw, bh, bh * .3, { accent: true, base: .58, tint: 'rgba(196,102,239,.16)' });
    let cx = bx + fs * .85; x.textBaseline = 'middle';
    if (wmW) { BR().draw(x, 'wordmark', '#fff', cx, mid - fs * .02, wmH, 'left'); cx += wmW + gap * 1.2; }
    const tg = x.createLinearGradient(0, mid - fs * .6, 0, mid + fs * .6); tg.addColorStop(0, '#ffffff'); tg.addColorStop(1, '#E9D2FA');
    x.save(); x.shadowColor = 'rgba(196,102,239,.55)'; x.shadowBlur = rem * 1.4;
    x.font = FONT_EN(800, fs); x.textAlign = 'left'; x.fillStyle = tg; x.fillText(en, cx, mid + fs * .04); cx += wEn;
    x.fillStyle = '#62FFE5'; x.textAlign = 'center'; x.fillText('·', cx + sepW / 2, mid); cx += sepW;
    x.fillStyle = '#fff'; x.font = FONT_AR(700, fs); x.direction = 'rtl'; x.textAlign = 'right'; x.fillText(ar, cx + wAr, mid + fs * .08);
    x.restore(); x.direction = 'ltr';
    // sub-line: the two course marks, Capstone Week and the date
    let date = ''; try { date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kuwait' }).format(new Date()); } catch (e) {}
    const sf = rem * 1.25, mh = sf * 1.25, dsOk = brandOk('ds', '#D9A3F5'), cyOk = brandOk('cyber', '#8FA0FF');
    const items = [
      dsOk ? { m: 'ds', c: '#D9A3F5' } : null, { t: 'Data Science', c: '#fff' }, { t: '×', c: '#62FFE5', pad: true },
      cyOk ? { m: 'cyber', c: '#8FA0FF' } : null, { t: 'CyS', c: '#fff' }, { t: '·', c: '#62FFE5', pad: true },
      { t: 'Capstone Week', c: 'rgba(255,255,255,.85)' }, date ? { t: '·', c: '#62FFE5', pad: true } : null, date ? { t: date, c: 'rgba(255,255,255,.85)' } : null,
    ].filter(Boolean);
    x.font = FONT_EN(700, sf); const sp = sf * .45;
    items.forEach((it) => { it.w = it.m ? markW(it.m, mh) : x.measureText(it.t).width; if (it.pad) it.w += sf * 1.1; });
    const tw = items.reduce((a, it) => a + it.w, 0) + sp * (items.length - 1), ph = sf * 2.3, pw = tw + sf * 2.2, py = by + bh + rem * .9;
    glass(W / 2 - pw / 2, py, pw, ph, ph / 2, { base: .55 });
    let sx = W / 2 - tw / 2; const sy = py + ph / 2;
    items.forEach((it) => {
      if (it.m) BR().draw(x, it.m, it.c, sx, sy, mh, 'left');
      else { x.fillStyle = it.c; x.textAlign = 'center'; x.fillText(it.t, sx + it.w / 2, sy + sf * .04); }
      sx += it.w + sp;
    });
  }

  function trackPill(gr) {
    const x = dctx, tr = CFG.tracks[gr.track] || CFG.tracks.ds, cy = gr.track === 'cyber';
    const gx = ox + gr.x * scale, gy = oy + (rowYs[0] - 24 - 7) * scale, fs = rem * 1.35, mh = fs * 1.35;
    const name = cy ? 'CyS' : (tr.en || 'Data Science'), mOk = brandOk(cy ? 'cyber' : 'ds', tr.ink || '#fff');
    x.font = FONT_EN(800, fs); const tw = x.measureText(name).width, mw = mOk ? markW(cy ? 'cyber' : 'ds', mh) : 0;
    const gap = mw ? fs * .55 : 0, ph = fs * 2.2, pw = mw + gap + tw + fs * 1.8, px = gx - pw / 2, py = gy - ph / 2;
    glass(px, py, pw, ph, ph / 2, { base: .62, rim: tr.color, glow: tr.color, tint: cy ? 'rgba(45,75,253,.28)' : 'rgba(196,102,239,.26)' });
    let cx = px + fs * .9;
    if (mw) { BR().draw(x, cy ? 'cyber' : 'ds', tr.ink || '#fff', cx, gy, mh, 'left'); cx += mw + gap; }
    x.fillStyle = '#fff'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(name, cx, gy + fs * .05);
  }

  let cdC = null, cdKey = '';
  function countdownCard(W, Hh, tcd) {
    const main = dctx, n = 3 - Math.floor(tcd), frac = tcd - Math.floor(tcd);
    const cw = rem * 27, ch = rem * 19, X = W / 2 - cw / 2, Y = Hh * .36 - rem * 9.5, cx = W / 2, cy = Y + ch * .43, R = rem * 5.6, m = rem * 4;
    // the card itself does not change during the 3 s: draw it once (glass, faint mark, track ring, bilingual line)
    const key = [W, Hh, rem.toFixed(2), brandOk('mark')].join('|');
    if (key !== cdKey) {
      if (!cdC) cdC = document.createElement('canvas');
      cdC.width = Math.ceil(cw + m * 2); cdC.height = Math.ceil(ch + m * 2);
      dctx = cdC.getContext('2d');
      try { dctx.setTransform(1, 0, 0, 1, -(X - m), -(Y - m)); cardStatic(X, Y, cw, ch, cx, cy, R); } finally { dctx = main; }
      cdKey = key;
    }
    const x = main;
    x.drawImage(cdC, X - m, Y - m);
    // ring: one full turn per second (a wide faint stroke as the glow, no shadow blur)
    x.save(); x.lineCap = 'round';
    const rg = x.createLinearGradient(cx - R, cy - R, cx + R, cy + R); rg.addColorStop(0, '#C466EF'); rg.addColorStop(1, '#2D4BFD');
    const a1 = -1.5708, a2 = -1.5708 + 6.2832 * Math.max(.02, frac);
    x.globalAlpha = .28; x.lineWidth = rem * 1.1; x.strokeStyle = rg; x.beginPath(); x.arc(cx, cy, R, a1, a2); x.stroke();
    x.globalAlpha = 1; x.lineWidth = rem * .42; x.beginPath(); x.arc(cx, cy, R, a1, a2); x.stroke();
    x.restore();
    // the number pops in each second (glow = a soft outline, no shadow blur)
    const k = easeOut(frac / .3), s = 1 + .4 * (1 - k);
    x.save(); x.translate(cx, cy); x.scale(s, s); x.globalAlpha = .35 + .65 * k;
    x.font = FONT_EN(800, rem * 7.6); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.strokeStyle = 'rgba(98,255,229,.22)'; x.lineWidth = rem * .9; x.strokeText(String(n), 0, rem * .35);
    x.fillStyle = '#fff'; x.fillText(String(n), 0, rem * .35);
    x.restore();
  }
  function cardStatic(X, Y, cw, ch, cx, cy, R) {
    const x = dctx;
    glass(X, Y, cw, ch, rem * 2.2, { base: .8, accent: true, tint: 'rgba(98,255,229,.12)' });
    // the CODED dot mark, faint, behind the number
    if (brandOk('mark')) { x.save(); x.globalAlpha = .07; BR().draw(x, 'mark', '#fff', cx, cy, ch * .5); x.restore(); }
    x.save(); x.lineWidth = rem * .42; x.strokeStyle = 'rgba(255,255,255,.1)'; x.beginPath(); x.arc(cx, cy, R, 0, 6.2832); x.stroke(); x.restore();
    // bilingual line, each part in its own direction
    const sf = rem * 2.2, ly = Y + ch * .86, en = 'Smile!', ar = 'ابتسموا 📸', sep = '  ·  ';
    x.font = FONT_EN(800, sf); const we = x.measureText(en).width, ws = x.measureText(sep).width;
    x.font = FONT_AR(700, sf); x.direction = 'rtl'; const wa = x.measureText(ar).width; x.direction = 'ltr';
    let lx = cx - (we + ws + wa) / 2; x.textBaseline = 'middle';
    x.font = FONT_EN(800, sf); x.textAlign = 'left'; x.fillStyle = '#62FFE5'; x.fillText(en, lx, ly); lx += we;
    x.fillStyle = 'rgba(255,255,255,.6)'; x.fillText(sep, lx, ly); lx += ws;
    x.font = FONT_AR(700, sf); x.direction = 'rtl'; x.textAlign = 'right'; x.fillStyle = '#62FFE5'; x.fillText(ar, lx + wa, ly + sf * .06); x.direction = 'ltr';
  }

  // banner, name tags and track pills: drawn into a cached layer (they barely change), not every frame
  let hudC = null, hudAt = -1, hudKey = '';
  function refreshHud(W, Hh) {
    if (!hudC) hudC = document.createElement('canvas');
    if (hudC.width !== W || hudC.height !== Hh) { hudC.width = W; hudC.height = Hh; }
    updateFrost();
    const main = dctx; dctx = hudC.getContext('2d');
    try { dctx.setTransform(1, 0, 0, 1, 0, 0); dctx.clearRect(0, 0, W, Hh); dctx.imageSmoothingEnabled = false; hud(W, Hh); } finally { dctx = main; }
    hudAt = T;
  }
  function hud(W, Hh) {
    const H = global.HuddleHUD;
    dctx.textAlign = 'center'; dctx.textBaseline = 'middle';
    banner(W);
    const nfs = Math.max(11, rem * .95), sp = spacing * scale;
    // names under feet: a long name may borrow width from a short neighbour, never overlap it
    const byRow = {}, lab = (p) => (global.HuddleUtil ? global.HuddleUtil.firstName(p.name) : p.name) + (p.kudos ? ' ' + '★'.repeat(Math.min(3, p.kudos)) : '');
    for (const p of people) { dctx.font = `700 ${nfs}px "CODED Type", "Plus Jakarta Sans", "Tajawal", sans-serif`; p.nw = dctx.measureText(lab(p)).width + nfs * 1.4; if (p.track !== 'staff') (byRow[p.row + p.track] = byRow[p.row + p.track] || []).push(p); }
    Object.values(byRow).forEach((r) => { r.sort((a, z) => a.tx - z.tx); r.forEach((p, i) => { let m = sp * 2; [r[i - 1], r[i + 1]].forEach((q) => { if (q) m = Math.min(m, Math.max(sp - 4, 2 * (sp - 4) - q.nw)); }); p.maxW = m; }); });
    for (const p of people) {
      if (Math.abs(p.x - p.tx) > 1) continue;
      H.tag(dctx, ox + p.x * scale, oy + (p.y + 2.4) * scale, nfs, lab(p), (CFG.tracks[p.track] || CFG.tracks.ds).color, p.track === 'staff' ? 29 * scale - 6 : p.maxW || sp - 4);
    }
    for (const gr of groups) trackPill(gr);
    if (!people.length) { dctx.font = `700 ${rem * 2}px "CODED Type", "Plus Jakarta Sans", sans-serif`; dctx.fillStyle = '#fff'; dctx.textAlign = 'center'; dctx.fillText('Waiting for the cohort… بانتظار الدفعة', W / 2, Hh / 2); }
  }

  const CD_AT = 4.5; // countdown starts (seconds after the finale begins)
  let cdAt = CD_AT, lastStart = -1e9, flashAt = -1;
  function salvo() { // the shutter: fireworks in both track colours
    for (let i = 0; i < 8; i++) rockets.push({ x: 40 + i * (BW - 80) / 7 + rnd(-8, 8), y: 112, vy: rnd(-110, -80), fuse: rnd(.55, .9), c: i % 2 ? '#2D4BFD' : '#C466EF' });
  }
  function render() {
    if (!display) return;
    resize();
    scene();
    const W = display.width, Hh = display.height, tcd = T - cdAt;
    dctx.setTransform(1, 0, 0, 1, 0, 0); dctx.imageSmoothingEnabled = false;
    dctx.fillStyle = '#00112F'; dctx.fillRect(0, 0, W, Hh);
    dctx.drawImage(buf, ox, oy, BW * scale, BH * scale);
    // wait (at most 1.5 s) for the brand marks, so the photo always carries them
    const marksReady = !BR() || (brandOk('wordmark') && brandOk('ds', '#D9A3F5') && brandOk('cyber', '#8FA0FF'));
    const shoot = tcd >= 3 && !shot && (marksReady || tcd >= 4.5);
    // redraw the cached layer only when something on it changes: a person arrives (name tag), the size, the marks, or the photo
    const here = people.reduce((a, p) => a + (Math.abs(p.x - p.tx) <= 1 ? 1 : 0), 0);
    const key = [W, Hh, marksReady, here].join('|');
    if (!hudC || key !== hudKey || T - hudAt > 2 || T < hudAt || shoot) { refreshHud(W, Hh); hudKey = key; }
    dctx.drawImage(hudC, 0, 0);
    if (tcd >= 0 && tcd < 3) countdownCard(W, Hh, tcd);
    if (shoot) {
      shot = 'taking'; flashAt = T; salvo();
      try {
        display.toBlob((blob) => { shot = 'done'; if (blob && onPhoto) onPhoto(blob); }, 'image/png');
      } catch (e) { console.warn('photo failed', e); shot = 'done'; }
    }
    // camera flash after the frame is copied (not in the photo)
    if (flashAt >= 0 && T - flashAt < .85) { const k = (T - flashAt) / .85; dctx.fillStyle = `rgba(255,255,255,${Math.pow(1 - k, 2)})`; dctx.fillRect(0, 0, display.width, display.height); }
  }

  global.Finale = {
    init(canvas) { display = canvas; dctx = canvas.getContext('2d'); const c = document.createElement('canvas'); c.width = BW; c.height = BH; buf = c; b = c.getContext('2d'); b.imageSmoothingEnabled = false; },
    start, update, render,
    /** seconds left until the photo, or 0 after it */
    get phase() { return T < cdAt ? 'lineup' : T < cdAt + 3 ? 'countdown' : 'photo'; },
  };
})(window);
