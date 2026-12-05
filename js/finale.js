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
    const r = layout(list || []); people = r.list; rowYs = r.rowY; T = 0; shot = null; onPhoto = cb || null; parts.length = 0; rockets.length = 0;
    people.forEach((p) => { p.look = PX.normalizeLook(p.look); p.delay = Math.random() * .8; p.anim = 0; });
  }

  function resize() {
    const W = display.width, H = display.height;
    scale = Math.max(W / BW, H / BH); ox = (W - BW * scale) / 2; oy = H - BH * scale; // crop the sky, never the line-up
    rem = Math.min(global.innerWidth * .0084, global.innerHeight * .0149) * (global.Town ? global.Town.dpr : 1);
  }

  function update(dt) {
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

  function hud(countdown) {
    const H = global.HuddleHUD, W = display.width, Hh = display.height;
    dctx.textAlign = 'center'; dctx.textBaseline = 'middle';
    // banner
    const en = '🎓 ' + (CFG.classOf ? CFG.classOf.en : 'Class of 2026'), ar = CFG.classOf ? CFG.classOf.ar : 'دفعة ٢٠٢٦';
    const fs = rem * 3.4;
    dctx.font = `800 ${fs}px "CODED Type", "Plus Jakarta Sans", sans-serif`; const wEn = dctx.measureText(en).width;
    dctx.font = `700 ${fs}px "CODED Type", "Reem Kufi", "Tajawal", sans-serif`; dctx.direction = 'rtl'; const wAr = dctx.measureText(ar).width * 1.06; dctx.direction = 'ltr';
    dctx.font = `800 ${fs}px "CODED Type", "Plus Jakarta Sans", sans-serif`; const wDot = dctx.measureText('  ·  ').width;
    const bw = wEn + wAr + wDot + fs * 1.6, bh = fs * 1.6, bx = W / 2 - bw / 2, by = rem * 1.6;
    H.roundRect(dctx, bx, by, bw, bh, bh * .22);
    const g = dctx.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, '#14243F'); g.addColorStop(1, '#00112F');
    dctx.fillStyle = g; dctx.fill(); dctx.lineWidth = rem * .25;
    const gb = dctx.createLinearGradient(bx, 0, bx + bw, 0); gb.addColorStop(0, '#C466EF'); gb.addColorStop(1, '#2D4BFD'); dctx.strokeStyle = gb; dctx.stroke();
    let x = bx + fs * .8; dctx.textAlign = 'left'; dctx.fillStyle = '#fff';
    dctx.font = `800 ${fs}px "CODED Type", "Plus Jakarta Sans", sans-serif`; dctx.fillText(en, x, by + bh / 2 + fs * .04); x += wEn;
    dctx.fillStyle = '#62FFE5'; dctx.fillText('  ·  ', x, by + bh / 2); x += wDot;
    dctx.fillStyle = '#fff'; dctx.direction = 'rtl'; dctx.textAlign = 'right'; dctx.font = `700 ${fs}px "CODED Type", "Reem Kufi", "Tajawal", sans-serif`; dctx.fillText(ar, x + wAr, by + bh / 2 + fs * .08); dctx.direction = 'ltr';
    dctx.textAlign = 'center';
    let date = ''; try { date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kuwait' }).format(new Date()); } catch (e) {}
    dctx.font = `700 ${rem * 1.3}px "CODED Type", "Plus Jakarta Sans", sans-serif`; dctx.fillStyle = 'rgba(255,255,255,.9)';
    dctx.fillText(`CODED · Capstone Week · Data Science × Cybersecurity · ${date}`, W / 2, by + bh + rem * 1.4);
    const nfs = Math.max(11, rem * .95), sp = spacing * scale;
    // names under feet: a long name may borrow width from a short neighbour, never overlap it
    const byRow = {}, lab = (p) => (global.HuddleUtil ? global.HuddleUtil.firstName(p.name) : p.name) + (p.kudos ? ' ' + '★'.repeat(Math.min(3, p.kudos)) : '');
    for (const p of people) { dctx.font = `700 ${nfs}px "CODED Type", "Plus Jakarta Sans", "Tajawal", sans-serif`; p.nw = dctx.measureText(lab(p)).width + nfs * 1.4; if (p.track !== 'staff') (byRow[p.row + p.track] = byRow[p.row + p.track] || []).push(p); }
    Object.values(byRow).forEach((r) => { r.sort((a, z) => a.tx - z.tx); r.forEach((p, i) => { let m = sp * 2; [r[i - 1], r[i + 1]].forEach((q) => { if (q) m = Math.min(m, Math.max(sp - 4, 2 * (sp - 4) - q.nw)); }); p.maxW = m; }); });
    for (const p of people) {
      if (Math.abs(p.x - p.tx) > 1) continue;
      H.tag(dctx, ox + p.x * scale, oy + (p.y + 2.4) * scale, nfs, lab(p), (CFG.tracks[p.track] || CFG.tracks.ds).color, p.track === 'staff' ? 24 * scale - 6 : p.maxW || sp - 4);
    }
    // track labels
    for (const gr of groups) {
      const tr = CFG.tracks[gr.track] || CFG.tracks.ds, gx = ox + gr.x * scale, gy = oy + (rowYs[0] - 24 - 7) * scale;
      const t = `${tr.en} · ${tr.ar}`; dctx.font = `800 ${rem * 1.3}px "CODED Type", "Plus Jakarta Sans", "Tajawal", sans-serif`;
      const w = dctx.measureText(t).width + rem * 2;
      H.roundRect(dctx, gx - w / 2, gy - rem * 1.1, w, rem * 2.2, rem * 1.1); dctx.fillStyle = tr.color; dctx.fill();
      dctx.fillStyle = '#fff'; dctx.fillText(t, gx, gy + rem * .05);
    }
    if (!people.length) { dctx.font = `700 ${rem * 2}px "CODED Type", "Plus Jakarta Sans", sans-serif`; dctx.fillStyle = '#fff'; dctx.fillText('Waiting for the cohort… بانتظار الدفعة', W / 2, Hh / 2); }
    if (countdown) {
      const cy = Hh * .36;
      dctx.fillStyle = 'rgba(0,17,47,.82)'; H.roundRect(dctx, W / 2 - rem * 14, cy - rem * 9, rem * 28, rem * 17.5, rem * 2); dctx.fill();
      dctx.strokeStyle = '#62FFE5'; dctx.lineWidth = rem * .2; dctx.stroke();
      dctx.font = `${rem * 10}px "Press Start 2P", monospace`; dctx.fillStyle = '#fff';
      dctx.fillText(countdown, W / 2, cy - rem * 1.2);
      dctx.font = `800 ${rem * 2.4}px "CODED Type", "Plus Jakarta Sans", "Tajawal", sans-serif`; dctx.fillStyle = '#62FFE5';
      dctx.fillText('Smile! · ابتسموا 📸', W / 2, cy + rem * 6.2);
    }
  }

  const CD_AT = 4.5; // countdown starts (seconds after the finale begins)
  function render() {
    if (!display) return;
    resize();
    scene();
    dctx.setTransform(1, 0, 0, 1, 0, 0); dctx.imageSmoothingEnabled = false;
    dctx.fillStyle = '#00112F'; dctx.fillRect(0, 0, display.width, display.height);
    dctx.drawImage(buf, ox, oy, BW * scale, BH * scale);
    const tcd = T - CD_AT;
    const countdown = tcd >= 0 && tcd < 3 ? String(3 - Math.floor(tcd)) : '';
    hud(countdown);
    if (tcd >= 3 && !shot) {
      shot = 'taking';
      try {
        display.toBlob((blob) => { shot = 'done'; if (blob && onPhoto) onPhoto(blob); }, 'image/png');
      } catch (e) { console.warn('photo failed', e); shot = 'done'; }
    }
    if (tcd >= 3 && tcd < 3.7) { dctx.fillStyle = `rgba(255,255,255,${1 - (tcd - 3) / .7})`; dctx.fillRect(0, 0, display.width, display.height); }
  }

  global.Finale = {
    init(canvas) { display = canvas; dctx = canvas.getContext('2d'); const c = document.createElement('canvas'); c.width = BW; c.height = BH; buf = c; b = c.getContext('2d'); b.imageSmoothingEnabled = false; },
    start, update, render,
    /** seconds left until the photo, or 0 after it */
    get phase() { return T < CD_AT ? 'lineup' : T < CD_AT + 3 ? 'countdown' : 'photo'; },
  };
})(window);
