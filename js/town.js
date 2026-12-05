/* =========================================================================
   CODED Capstone Huddle — the pixel town (Kuwait night, CODED campus)
   Logical canvas 480x270, scaled up crisp. Name tags & speech bubbles are
   drawn at full resolution so Arabic text stays sharp.
   ========================================================================= */
(function (global) {
  'use strict';
  const PX = global.PX;
  const LW = 480, LH = 270;
  const GROUND = 178, ROAD_T = 191, ROAD_B = 222, CROSS_X = 240;
  const PLAZA = { x0: 116, x1: 364, y0: 238, y1: 257 };

  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const R = mulberry(20261205);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
  const rect = (x, c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); };

  let display, dctx, buf, b, skyL, sceneL, dpr = 1, scale = 4, ox = 0, oy = 0;
  let last = 0, T = 0, running = false;
  const chars = new Map();
  const cars = [], parts = [], rockets = [], stars = [], windows = [], lamps = [];
  let falcon = null, nextFirework = 6, nextFalcon = 12, onTag = null, ghost = false, ghostSpr = null;

  // ------------------------------------------------------------ TIME OF DAY (Kuwait time) — shared with the Lab windows
  // ?sky=dawn|day|golden|dusk|night forces a phase (for testing)
  const SKIES = {
    night:  { top: [16, 24, 58], bot: [150, 78, 92], stars: 1, sil: '#161b3c', out: '#0a1020', moon: true },
    dawn:   { top: [40, 52, 112], bot: [242, 158, 122], stars: .25, sil: '#272a50', out: '#26346a', moon: true },
    day:    { top: [74, 140, 212], bot: [188, 222, 244], stars: 0, sil: '#4a5d8e', out: '#6a99cc', sun: [356, 34, '#fff4c2'] },
    golden: { top: [64, 70, 146], bot: [252, 152, 96], stars: 0, sil: '#3a3462', out: '#5b5a98', sun: [356, 96, '#ffd27a'] },
    dusk:   { top: [24, 30, 80], bot: [168, 88, 112], stars: .55, sil: '#1c1f47', out: '#19214e', moon: true },
  };
  const forced = new URLSearchParams(global.HUDDLE_QS || location.search).get('sky');
  function phaseNow() {
    if (forced && SKIES[forced]) return forced;
    const d = new Date(Date.now() + 3 * 3600e3), m = d.getUTCHours() * 60 + d.getUTCMinutes();
    return m < 330 ? 'night' : m < 405 ? 'dawn' : m < 945 ? 'day' : m < 1015 ? 'golden' : m < 1080 ? 'dusk' : 'night'; // December in Kuwait: sunrise ~06:35, sunset ~16:50
  }
  global.HuddleSky = { get phase() { return phaseNow(); }, get sky() { return SKIES[phaseNow()]; }, SKIES };
  let skyPhase = phaseNow();

  // ------------------------------------------------------------ STATIC ART
  function drawSky(x) {
    const P = SKIES[skyPhase];
    const mix = (a, z, t) => a.map((v, k) => Math.round(v + (z[k] - v) * t));
    const stops = skyPhase === 'night' ? [[0, [6, 9, 28]], [60, [16, 24, 58]], [120, [38, 34, 86]], [150, [88, 52, 98]], [178, [150, 78, 92]]]
      : [[0, mix(P.top, [0, 0, 0], .25)], [70, P.top], [130, mix(P.top, P.bot, .55)], [178, P.bot]];
    for (let y = 0; y < GROUND; y++) {
      let i = 0; while (i < stops.length - 2 && y > stops[i + 1][0]) i++;
      const [y0, c0] = stops[i], [y1, c1] = stops[i + 1];
      const t = Math.min(1, Math.max(0, (y - y0) / (y1 - y0)));
      const q = Math.round(t * 6) / 6; // banding = retro
      const col = c0.map((v, k) => Math.round(v + (c1[k] - v) * q));
      x.fillStyle = `rgb(${col})`; x.fillRect(0, y, LW, 1);
    }
    if (P.moon) { // crescent moon
      x.fillStyle = '#fff6d6'; circle(x, 356, 30, 9);
      x.fillStyle = `rgb(${stops[0][1].map((v, k) => Math.round(v + (stops[1][1][k] - v) * .5))})`; circle(x, 361, 27, 8);
    } else if (P.sun) { // sun with a soft pixel halo
      const [sx, sy, sc] = P.sun; x.fillStyle = 'rgba(255,244,200,.18)'; circle(x, sx, sy, 16); x.fillStyle = 'rgba(255,244,200,.3)'; circle(x, sx, sy, 12); x.fillStyle = sc; circle(x, sx, sy, 8);
    }
    if (!stars.length) for (let i = 0; i < 140; i++) stars.push({ x: Math.floor(R() * LW), y: Math.floor(R() * 120), p: R() * 6.28, s: R() < 0.12 ? 2 : 1 });
  }
  function circle(x, cx, cy, r) { for (let yy = -r; yy <= r; yy++) { const w = Math.round(Math.sqrt(r * r - yy * yy)); x.fillRect(cx - w, cy + yy, w * 2 + 1, 1); } }
  // draw a CODED brand mark into the pixel world: rasterise small, then snap alpha to hard pixels
  function pixelBrand(x, name, cx, cy, h, color) {
    const B = global.Brand; if (!B) return false;
    const im = B.img(name, '#ffffff'); if (!(im.complete && im.naturalWidth)) return false;
    const w = Math.round(h * B.ratio(name)), hh = Math.round(h);
    const [c, cx2] = mk(w, hh); cx2.imageSmoothingEnabled = true; cx2.drawImage(im, 0, 0, w, hh);
    const d = cx2.getImageData(0, 0, w, hh), px = d.data;
    x.fillStyle = color || '#ffffff';
    const l = Math.round(cx - w / 2), t = Math.round(cy - hh / 2);
    const cut = name === 'mark' ? 34 : 110; // the mark's dots are smaller than a pixel at this size: keep them
    for (let yy = 0; yy < hh; yy++) for (let xx = 0; xx < w; xx++) if (px[(yy * w + xx) * 4 + 3] > cut) x.fillRect(l + xx, t + yy, 1, 1);
    return true;
  }

  function skyline(x) {
    // far city
    for (let i = 0; i < 46; i++) {
      const w = 8 + Math.floor(R() * 16), h = 20 + Math.floor(R() * 60), bx = Math.floor(R() * LW), top = 158 - h;
      rect(x, i % 3 ? '#1a2046' : '#161b3c', bx, top, w, h + 20);
      for (let wy = top + 3; wy < 156; wy += 4) for (let wx = bx + 2; wx < bx + w - 1; wx += 3) if (R() < 0.22) rect(x, R() < 0.7 ? 'rgba(255,214,130,.75)' : 'rgba(150,230,255,.7)', wx, wy, 1, 1);
    }
    // Liberation Tower (برج التحرير)
    rect(x, '#2a3158', 128, 40, 6, 120); rect(x, '#343d6c', 129, 40, 2, 120);
    rect(x, '#2a3158', 124, 52, 14, 10); rect(x, '#3d4878', 124, 52, 14, 2);
    for (let i = 0; i < 4; i++) rect(x, 'rgba(255,214,130,.8)', 126 + i * 3, 56, 1, 2);
    rect(x, '#2a3158', 130, 22, 2, 18);
    // Kuwait Towers (أبراج الكويت)
    const shaft = (cx, top) => { rect(x, '#b8bccc', cx - 1, top, 3, 160 - top); rect(x, '#e2e5ee', cx - 1, top, 1, 160 - top); };
    const ball = (cx, cy, r) => {
      x.fillStyle = '#1c5f86'; circle(x, cx, cy, r);
      for (let yy = -r; yy <= r; yy += 2) for (let xx = -r; xx <= r; xx += 2) if (xx * xx + yy * yy < r * r - 2) { x.fillStyle = (xx + yy) % 4 === 0 ? '#41b6cf' : '#2f8f6a'; x.fillRect(cx + xx, cy + yy, 1, 1); }
      x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(cx - r + 2, cy - 2, 2, 2);
    };
    shaft(338, 44); ball(338, 82, 10); ball(338, 60, 6); rect(x, '#e2e5ee', 338, 30, 1, 16);
    shaft(352, 96); ball(352, 104, 7); rect(x, '#e2e5ee', 352, 86, 1, 10);
    shaft(326, 98); rect(x, '#e2e5ee', 326, 90, 1, 8);
  }

  function building(x, bx, by, w, h, wall, trim) {
    rect(x, wall, bx, by, w, GROUND - by);
    for (let y = by + 4; y < GROUND; y += 4) rect(x, 'rgba(0,0,0,.12)', bx, y, w, 1);
    rect(x, trim, bx - 2, by - 3, w + 4, 4); rect(x, 'rgba(255,255,255,.12)', bx - 2, by - 3, w + 4, 1);
    rect(x, 'rgba(0,0,0,.35)', bx + w - 2, by, 2, GROUND - by);
  }
  function win(x, wx, wy, w, h, lit, cool) {
    rect(x, '#0d1226', wx - 1, wy - 1, w + 2, h + 2);
    const c = lit ? (cool ? '#9fe8ff' : '#ffd27a') : '#1f2a4a';
    rect(x, c, wx, wy, w, h);
    if (lit) { rect(x, 'rgba(255,255,255,.35)', wx, wy, w, 1); rect(x, 'rgba(0,0,0,.18)', wx + (w >> 1), wy, 1, h); }
    windows.push({ x: wx, y: wy, w, h, lit, cool });
  }

  function campus(x) {
    const bx = 166, w = 148, by = 100;
    building(x, bx, by, w, h => 0, '#1b2a50', '#33467a');
    // upper windows
    for (let r = 0; r < 2; r++) for (let c = 0; c < 8; c++) win(x, bx + 8 + c * 17, by + 8 + r * 17, 11, 10, R() < 0.8, R() < 0.35);
    // glass ground floor
    rect(x, '#0e2b44', bx + 4, 146, w - 8, 32);
    for (let i = bx + 4; i < bx + w - 4; i += 12) rect(x, '#1a4466', i, 146, 1, 32);
    rect(x, 'rgba(98,255,229,.18)', bx + 4, 146, w - 8, 3);
    // banner
    rect(x, '#14243F', 198, 138, 84, 9); rect(x, '#C466EF', 198, 138, 42, 1); rect(x, '#2D4BFD', 240, 138, 42, 1);
    PX.drawText(x, 'CAPSTONE HUB', 240 - PX.textWidth('CAPSTONE HUB') / 2, 140, '#ffffff', 1);
    // door
    rect(x, '#0a1020', 228, 151, 24, 27); rect(x, '#5ff3e0', 230, 153, 9, 25); rect(x, '#5ff3e0', 241, 153, 9, 25);
    rect(x, 'rgba(255,255,255,.5)', 230, 153, 2, 25); rect(x, '#0a1020', 239, 153, 2, 25);
    // roof sign
    rect(x, '#0b1230', 196, 78, 88, 20); rect(x, '#62FFE5', 196, 78, 88, 1); rect(x, '#62FFE5', 196, 97, 88, 1);
    rect(x, '#62FFE5', 196, 78, 1, 20); rect(x, '#62FFE5', 283, 78, 1, 20);
    rect(x, '#33467a', 206, 98, 2, 2); rect(x, '#33467a', 272, 98, 2, 2);
    if (!pixelBrand(x, 'wordmark', 240, 88, 17)) { PX.drawText(x, 'CODED', 240 - PX.textWidth('CODED', 3) / 2, 81, '#ffffff', 3); brandLater.push('sign'); }
    // Kuwait flag
    rect(x, '#9aa0b4', 300, 66, 1, 34);
    rect(x, '#007a3d', 301, 66, 14, 3); rect(x, '#ffffff', 301, 69, 14, 3); rect(x, '#ce1126', 301, 72, 14, 3);
    rect(x, '#000', 301, 66, 3, 9); rect(x, '#000', 304, 67, 1, 7); rect(x, '#000', 305, 68, 1, 5);
  }

  function cafe(x) {
    const bx = 18, w = 136, by = 112;
    building(x, bx, by, w, 0, '#5d3530', '#7a4a3e');
    for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) win(x, bx + 8 + c * 21, by + 8 + r * 15, 12, 9, R() < 0.75, false);
    // striped awning
    for (let i = 0; i < w; i += 6) { rect(x, '#e9e2d0', bx + i, 146, 3, 7); rect(x, '#c8323c', bx + i + 3, 146, 3, 7); }
    rect(x, 'rgba(0,0,0,.25)', bx, 153, w, 1);
    rect(x, '#2a1a16', bx + 6, 155, w - 12, 23); win(x, bx + 10, 158, 40, 14, true, false); win(x, bx + 86, 158, 40, 14, true, false);
    rect(x, '#140c0a', bx + 58, 156, 20, 22);
    rect(x, '#1a0f0d', bx + 30, 131, 76, 10); PX.drawText(x, 'KARAK CAFE', bx + 68 - PX.textWidth('KARAK CAFE') / 2, 134, '#ffd27a', 1);
  }

  function diwaniya(x) {
    const bx = 326, w = 140, by = 118;
    building(x, bx, by, w, 0, '#7a6448', '#9a8060');
    // crenellations
    for (let i = 0; i < w + 4; i += 8) rect(x, '#9a8060', bx - 2 + i, by - 6, 4, 3);
    // arched windows
    for (let c = 0; c < 5; c++) {
      const wx = bx + 10 + c * 26, wy = by + 10;
      rect(x, '#2a1f14', wx - 1, wy - 1, 14, 18); rect(x, R() < .8 ? '#ffcf7a' : '#3a2c1c', wx, wy + 3, 12, 14);
      rect(x, '#2a1f14', wx, wy, 3, 3); rect(x, '#2a1f14', wx + 9, wy, 3, 3);
      windows.push({ x: wx, y: wy + 3, w: 12, h: 14, lit: true, cool: false });
    }
    rect(x, '#3b2a18', bx + 56, 150, 28, 28); rect(x, '#5a3f22', bx + 58, 152, 11, 26); rect(x, '#5a3f22', bx + 71, 152, 11, 26);
    rect(x, '#d8b35a', bx + 68, 162, 1, 2); rect(x, '#d8b35a', bx + 71, 162, 1, 2);
    rect(x, '#2a1f14', bx + 40, 140, 60, 8); PX.drawText(x, 'DIWANIYA', bx + 70 - PX.textWidth('DIWANIYA') / 2, 142, '#ffe7a8', 1);
  }

  function ground(x) {
    // top sidewalk
    rect(x, '#3b3f58', 0, GROUND, LW, ROAD_T - GROUND);
    for (let i = 0; i < LW; i += 8) rect(x, '#33364d', i, GROUND, 1, ROAD_T - GROUND);
    rect(x, '#33364d', 0, GROUND + 6, LW, 1);
    rect(x, '#6b7192', 0, ROAD_T - 1, LW, 1);
    // road
    rect(x, '#22253a', 0, ROAD_T, LW, ROAD_B - ROAD_T);
    for (let i = 0; i < 900; i++) rect(x, R() < .5 ? '#262a40' : '#1e2134', Math.floor(R() * LW), ROAD_T + Math.floor(R() * 31), 1, 1);
    for (let i = 4; i < LW; i += 20) if (i < 220 || i > 260) rect(x, '#d9cf9e', i, 206, 10, 1);
    // crosswalk
    for (let y = ROAD_T + 2; y < ROAD_B - 1; y += 4) rect(x, '#e8e6dc', CROSS_X - 14, y, 28, 2);
    rect(x, '#6b7192', 0, ROAD_B, LW, 1);
    // bottom sidewalk
    rect(x, '#3b3f58', 0, ROAD_B + 1, LW, 11);
    for (let i = 0; i < LW; i += 8) rect(x, '#33364d', i, ROAD_B + 1, 1, 11);
    // park & plaza
    for (let y = 234; y < LH; y++) for (let xx = 0; xx < LW; xx++) { x.fillStyle = ((xx + y) % 2 === 0 && R() < .5) ? '#1d4a39' : (R() < .08 ? '#2b6b4c' : '#205040'); x.fillRect(xx, y, 1, 1); }
    rect(x, '#46425e', PLAZA.x0 - 6, 235, PLAZA.x1 - PLAZA.x0 + 12, LH - 235);
    for (let yy = 235; yy < LH; yy += 6) for (let xx = PLAZA.x0 - 6; xx < PLAZA.x1 + 6; xx += 6) { rect(x, '#3d3a54', xx, yy, 6, 1); rect(x, '#3d3a54', xx + ((yy / 6) % 2 ? 3 : 0), yy, 1, 6); }
    // CODED mosaic in the plaza: the CODED dot mark, set in light tiles
    rect(x, 'rgba(98,255,229,.14)', 218, 245, 44, 13);
    if (!pixelBrand(x, 'mark', 240, 251.5, 11, 'rgba(98,255,229,.7)')) { PX.drawText(x, '<CODE/>', 240 - PX.textWidth('<CODE/>') / 2, 249, 'rgba(98,255,229,.55)', 1); brandLater.push('plaza'); }
    // flowers & bushes on the grass edges
    for (let i = 0; i < 60; i++) { const fx = R() < .5 ? R() * 100 : 380 + R() * 100; rect(x, ['#ff77b9', '#ffcc49', '#ffffff', '#c466ef'][i % 4], Math.floor(fx), 236 + Math.floor(R() * 30), 1, 1); }
  }

  function palm(x, px, py) {
    for (let i = 0; i < 26; i++) rect(x, i % 3 ? '#7a5a3a' : '#5e4228', px + Math.round(Math.sin(i / 7) * 2), py - i, 3, 1);
    const top = py - 26, fx = px + 1;
    const fronds = [[-1, 0], [1, 0], [-1, .5], [1, .5], [-.6, -.6], [.6, -.6], [0, -1]];
    fronds.forEach(([dx, dy]) => { for (let k = 0; k < 12; k++) { const xx = Math.round(fx + dx * k), yy = Math.round(top + dy * k + (k * k) / 18); rect(x, k % 2 ? '#2f8a4a' : '#3fae5c', xx, yy, 2, 2); } });
    rect(x, '#8a5a2a', fx - 1, top + 1, 2, 2); rect(x, '#8a5a2a', fx + 1, top + 2, 2, 2);
  }
  function lamp(x, lx, ly) { rect(x, '#2a2d3e', lx, ly - 22, 2, 22); rect(x, '#2a2d3e', lx - 2, ly - 23, 6, 2); rect(x, '#ffe9a8', lx - 1, ly - 21, 4, 2); lamps.push({ x: lx + 1, y: ly - 20 }); }
  function bench(x, bx, by) { rect(x, '#6b4a2e', bx, by - 4, 14, 2); rect(x, '#5a3c24', bx, by - 7, 14, 2); rect(x, '#2a2d3e', bx + 1, by - 2, 1, 2); rect(x, '#2a2d3e', bx + 12, by - 2, 1, 2); }
  function bush(x, bx, by) { x.fillStyle = '#1f6b3e'; circle(x, bx, by, 4); x.fillStyle = '#2f8a4a'; circle(x, bx - 1, by - 1, 3); rect(x, '#3fae5c', bx - 2, by - 3, 2, 1); }

  const brandLater = []; // signs drawn as text because the brand images were still loading
  function buildStatic() {
    [skyL] = mk(LW, LH); const sx = skyL.getContext('2d'); drawSky(sx);
    let sc; [sceneL, sc] = mk(LW, LH);
    skyline(sc); cafe(sc); diwaniya(sc); campus(sc); ground(sc);
    [104, 174, 306, 376].forEach((lx) => lamp(sc, lx, GROUND + 4));
    [60, 150, 330, 420].forEach((lx) => lamp(sc, lx, ROAD_B + 10));
    [[16, 262], [64, 266], [418, 262], [466, 266], [100, 268], [382, 268]].forEach(([a, c]) => palm(sc, a, c));
    bench(sc, 122, 236); bench(sc, 344, 236);
    [[84, 244], [396, 244], [150, 186], [330, 186]].forEach(([a, c]) => bush(sc, a, c));
    // swap the text signs for the real marks as soon as the vector images are ready
    if (brandLater.length && global.Brand) global.Brand.ready.then(() => {
      const x = sceneL.getContext('2d');
      if (brandLater.includes('sign')) { rect(x, '#0b1230', 197, 79, 86, 18); pixelBrand(x, 'wordmark', 240, 88, 17); }
      if (brandLater.includes('plaza')) { rect(x, '#46425e', 218, 245, 44, 13); rect(x, 'rgba(98,255,229,.14)', 218, 245, 44, 13); pixelBrand(x, 'mark', 240, 251.5, 11, 'rgba(98,255,229,.7)'); }
      brandLater.length = 0;
    });
  }
  // the sky follows Kuwait time: rebuild the sky layer when the phase changes
  let skyCheck = 0;
  function checkSky(dt) {
    skyCheck -= dt; if (skyCheck > 0) return; skyCheck = 30;
    const ph = phaseNow(); if (ph === skyPhase || !skyL) return;
    skyPhase = ph; const sx = skyL.getContext('2d'); sx.clearRect(0, 0, LW, LH); drawSky(sx);
  }

  // ------------------------------------------------------------ ENTITIES
  function drawCar(c) {
    const x = Math.round(c.x), y = c.y, d = c.dir;
    rect(b, 'rgba(0,0,0,.35)', x - 12, y + 1, 24, 2);
    rect(b, c.color, x - 12, y - 8, 24, 9);
    rect(b, PX.shade(c.color, -0.3), x - 12, y - 1, 24, 2);
    rect(b, PX.shade(c.color, -0.15), x - 7, y - 13, 14, 6);
    rect(b, '#9fd8ff', x - 6, y - 12, 5, 4); rect(b, '#9fd8ff', x + 1, y - 12, 5, 4);
    rect(b, '#111', x - 9, y, 5, 3); rect(b, '#111', x + 4, y, 5, 3);
    rect(b, '#ffe9a8', d > 0 ? x + 11 : x - 12, y - 6, 1, 2);
    rect(b, '#ff3344', d > 0 ? x - 12 : x + 11, y - 6, 1, 2);
  }
  function spawnCar(initial) {
    const lane = Math.random() < .5 ? 0 : 1, dir = lane ? 1 : -1;
    cars.push({ lane, dir, y: lane ? 218 : 202, x: initial ? rnd(0, LW) : (dir > 0 ? -20 : LW + 20), v: rnd(28, 46), vNow: 30,
      color: ['#d9423a', '#2d6fd8', '#e8e6dc', '#f0b030', '#3aa86a', '#7a4ad8', '#14243F'][Math.floor(Math.random() * 7)] });
  }
  function someoneCrossing() { for (const c of chars.values()) if (!c.hidden && Math.abs(c.x - CROSS_X) < 18 && c.y > ROAD_T - 4 && c.y < ROAD_B + 4) return true; return false; }

  function plazaSpot() { return [rnd(PLAZA.x0, PLAZA.x1), rnd(PLAZA.y0, PLAZA.y1)]; }

  function addChar(p, opts) {
    opts = opts || {};
    let c = chars.get(p.id);
    if (c) { Object.assign(c, { name: p.name, track: p.track, look: PX.normalizeLook(p.look) }); return c; }
    c = { id: p.id, name: p.name, track: p.track, look: PX.normalizeLook(p.look), x: 0, y: 0, path: [], dir: 'down', anim: 0, idle: rnd(0, 3), hidden: 0, bubble: null, glow: 0, v: rnd(20, 26) };
    if (opts.arrive) {
      const left = Math.random() < .5;
      c.x = left ? -14 : LW + 14; c.y = rnd(226, 230);
      const cx = CROSS_X + rnd(-7, 7);
      c.path = [[cx, 228], [cx, 183], [CROSS_X, 179, 'enter'], [cx, 228], plazaSpot()];
      c.glow = 14;
      // several people at once (a batch of joins) walk in one after another, not as one blob
      c.wait = Math.max(0, nextArrive - T); nextArrive = T + c.wait + 1.1;
    } else { const [x, y] = plazaSpot(); c.x = x; c.y = y; }
    chars.set(p.id, c); return c;
  }
  function removeChar(id) { chars.delete(id); }
  function say(id, text, secs) { const c = chars.get(id); if (c) c.bubble = { text, start: T, until: T + (secs || 7) }; }

  let nextArrive = 0;
  function updateChar(c, dt) {
    if (c.wait > 0) { c.wait -= dt; return; }
    if (c.hidden > 0) { c.hidden -= dt; if (c.hidden <= 0) { burst(c.x, c.y - 30, 22, true); } return; }
    if (c.glow > 0) c.glow -= dt;
    if (c.path.length) {
      const [tx, ty, act] = c.path[0];
      const dx = tx - c.x, dy = ty - c.y, dist = Math.hypot(dx, dy);
      const step = c.v * dt;
      if (dist <= step) {
        c.x = tx; c.y = ty; c.path.shift();
        if (act === 'enter') { c.hidden = 1.8; c.dir = 'down'; }
      } else {
        c.x += (dx / dist) * step; c.y += (dy / dist) * step;
        c.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        c.anim += dt * 7;
      }
    } else {
      c.anim = 0; c.idle -= dt;
      if (c.idle <= 0) { c.path = [plazaSpot()]; c.idle = rnd(2, 7); if (Math.random() < .35) c.dir = 'down'; }
    }
  }

  // ------------------------------------------------------------ PARTICLES
  const FW = ['#C466EF', '#2D4BFD', '#62FFE5', '#FAAC37', '#F72961', '#ffffff', '#31CC66'];
  function burst(x, y, n, small) {
    const col = FW[Math.floor(Math.random() * FW.length)], col2 = FW[Math.floor(Math.random() * FW.length)];
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = small ? rnd(10, 30) : rnd(25, 70); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: small ? rnd(.5, .9) : rnd(1, 1.8), max: 1.8, c: i % 3 ? col : col2 }); }
  }
  function firework(x) { rockets.push({ x: x == null ? rnd(150, 330) : x, y: GROUND - 4, vy: rnd(-120, -95), fuse: rnd(.75, 1.05) }); }

  // ------------------------------------------------------------ LOOP
  function resize() {
    dpr = Math.min(global.devicePixelRatio || 1, 2);
    const W = display.clientWidth, H = display.clientHeight;
    display.width = Math.round(W * dpr); display.height = Math.round(H * dpr);
    scale = Math.max(display.width / LW, display.height / LH);
    ox = (display.width - LW * scale) / 2; oy = (display.height - LH * scale) / 2;
    dctx.imageSmoothingEnabled = false;
  }

  function render() {
    b.globalCompositeOperation = 'source-over';
    b.drawImage(skyL, 0, 0);
    const starK = SKIES[skyPhase].stars;
    if (starK > 0) for (const s of stars) { const a = (.35 + .65 * Math.abs(Math.sin(T * 1.3 + s.p))) * starK; b.fillStyle = `rgba(255,255,255,${a})`; b.fillRect(s.x, s.y, s.s, s.s); }
    if (falcon) {
      const f = falcon, wing = Math.sin(T * 10) > 0 ? -1 : 1;
      rect(b, '#2a2030', Math.round(f.x), Math.round(f.y), 3, 2);
      rect(b, '#2a2030', Math.round(f.x) - 3, Math.round(f.y) + wing, 3, 1); rect(b, '#2a2030', Math.round(f.x) + 3, Math.round(f.y) + wing, 3, 1);
    }
    b.drawImage(sceneL, 0, 0);
    // aviation light
    if (Math.sin(T * 3) > .3) rect(b, '#ff3344', 130, 21, 2, 2);
    // window flicker
    if (Math.random() < .02) { const w = windows[Math.floor(Math.random() * windows.length)]; w.lit = !w.lit; }
    for (const w of windows) if (!w.lit) rect(b, '#1f2a4a', w.x, w.y, w.w, w.h);

    const ents = [];
    for (const c of cars) ents.push({ y: c.y, f: () => drawCar(c) });
    for (const c of visibleChars()) ents.push({ y: c.y, f: () => {
      PX.drawChar(b, c.look, c.dir, c.path.length ? [0, 1, 0, 2][Math.floor(c.anim) % 4] : 0, c.x, c.y, 1);
    } });
    ents.sort((a, z) => a.y - z.y).forEach((e) => e.f());
    if (ghost) { // empty room: a "who's first?" silhouette waits at the Capstone Hub door
      if (!ghostSpr) { const [gc, gx] = mk(16, 24); gx.drawImage(PX.sprite(PX.DEFAULT_LOOK, 'down', 0), 0, 0); gx.globalCompositeOperation = 'source-in'; gx.fillStyle = '#9fb0d6'; gx.fillRect(0, 0, 16, 24); ghostSpr = gc; }
      b.globalAlpha = .35 + .2 * Math.sin(T * 2.5); b.drawImage(ghostSpr, 232, 162); b.globalAlpha = 1;
      if (Math.sin(T * 4) > -.3) PX.drawText(b, '?', 239, 151, '#62FFE5', 1);
    }

    // light
    b.globalCompositeOperation = 'lighter';
    const pulse = .55 + .25 * Math.sin(T * 2.2);
    glow(240, 88, 60, '98,255,229', .16 * pulse);
    glow(240, 166, 30, '95,243,224', .16);
    for (const l of lamps) glow(l.x, l.y + 4, 22, '255,214,130', .2);
    for (const c of cars) glow(c.x + c.dir * 18, c.y - 4, 12, '255,233,168', .22);
    for (const c of chars.values()) if (c.glow > 0 && c.hidden <= 0) { glow(c.x, c.y - 10, 16, '98,255,229', Math.min(.3, c.glow / 30)); if (Math.random() < .3) parts.push({ x: c.x + rnd(-6, 6), y: c.y - rnd(4, 24), vx: 0, vy: -12, life: .6, max: .6, c: '#62FFE5' }); }
    for (const r of rockets) rect(b, '#fff3c0', Math.round(r.x), Math.round(r.y), 1, 3);
    for (const p of parts) { const a = Math.max(0, p.life / p.max); b.fillStyle = p.c; b.globalAlpha = a; b.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
    b.globalAlpha = 1; b.globalCompositeOperation = 'source-over';

    // to screen
    dctx.setTransform(1, 0, 0, 1, 0, 0);
    dctx.imageSmoothingEnabled = false;
    dctx.drawImage(buf, ox, oy, LW * scale, LH * scale);
    hud();
  }
  // Radial glows are pre-rendered once per (radius, colour) and drawn with alpha.
  const glowCache = new Map();
  function glowSprite(r, rgb) {
    const k = r + '|' + rgb; let g = glowCache.get(k);
    if (!g) {
      const [c, cx] = mk(r * 2, r * 2), gr = cx.createRadialGradient(r, r, 0, r, r, r);
      gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(1, `rgba(${rgb},0)`); cx.fillStyle = gr; cx.fillRect(0, 0, r * 2, r * 2);
      glowCache.set(k, g = c);
    }
    return g;
  }
  function glowOn(ctx, x, y, r, rgb, a) { ctx.globalAlpha = a; ctx.drawImage(glowSprite(r, rgb), Math.round(x - r), Math.round(y - r)); ctx.globalAlpha = 1; }
  function glow(x, y, r, rgb, a) { glowOn(b, x, y, r, rgb, a); }
  global.HuddleGlow = glowOn;


  // ------------------------------------------------------------ HUD (shared with the classroom)
  function roundRect(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  const AR = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
  const fontFor = (txt, w, px) => AR.test(txt) ? `${w} ${px}px "CODED Type", "Tajawal", "Plus Jakarta Sans", sans-serif` : `${w} ${px}px "CODED Type", "Plus Jakarta Sans", "Tajawal", sans-serif`;
  function wrap(x, text, maxW) { const words = String(text).split(/\s+/); const lines = []; let cur = ''; for (const w of words) { const t = cur ? cur + ' ' + w : w; if (x.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; } if (cur) lines.push(cur); return lines.slice(0, 3); }
  function fit(x, text, maxW) { if (x.measureText(text).width <= maxW) return text; let t = text; while (t.length > 1 && x.measureText(t + '…').width > maxW) t = t.slice(0, -1); return t + '…'; }
  const HUD = {
    roundRect, wrap, fit, isArabic: (t) => AR.test(String(t || '')),
    /** Name pill centred on (sx, sy). Returns its height. */
    tag(x, sx, sy, fs, label, color, maxW) {
      x.font = fontFor(label, 700, fs); x.textAlign = 'center'; x.textBaseline = 'middle';
      x.direction = AR.test(label) ? 'rtl' : 'ltr';
      if (maxW) label = fit(x, label, maxW - fs * 1.4);
      const tw = x.measureText(label).width, pw = tw + fs * 1.4, ph = fs * 1.5;
      roundRect(x, sx - pw / 2, sy - ph / 2, pw, ph, ph / 2);
      x.fillStyle = 'rgba(0,17,47,.82)'; x.fill();
      x.strokeStyle = color; x.lineWidth = Math.max(1.5, fs * .12); x.stroke();
      x.fillStyle = '#fff'; x.fillText(label, sx, sy + fs * .05);
      x.direction = 'ltr';
      return ph;
    },
    /** Speech bubble whose tail tip is at (sx, tipY). Arabic is drawn right-to-left. */
    bubble(x, sx, tipY, fs, text, alpha, maxW) {
      const rtl = AR.test(text);
      x.save(); x.globalAlpha = Math.max(0, Math.min(1, alpha));
      x.font = fontFor(text, 700, fs); x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = rtl ? 'rtl' : 'ltr';
      const lines = wrap(x, text, maxW), lw = Math.max(...lines.map((l) => x.measureText(l).width));
      const bw = lw + fs * 1.4, lh = fs * 1.32, bh = lines.length * lh + fs * .75, by = tipY - fs * .7 - bh;
      roundRect(x, sx - bw / 2, by, bw, bh, fs * .5); x.fillStyle = '#fffdf5'; x.fill();
      x.lineWidth = Math.max(2, fs * .14); x.strokeStyle = '#00112F'; x.stroke();
      x.beginPath(); x.moveTo(sx - fs * .5, by + bh - 1); x.lineTo(sx, tipY); x.lineTo(sx + fs * .5, by + bh - 1); x.fillStyle = '#fffdf5'; x.fill();
      x.fillStyle = '#14243F'; lines.forEach((l, i) => x.fillText(l, sx, by + fs * .375 + lh * (i + .5) + fs * .05));
      x.restore();
      return bh;
    },
    bubbleSize(x, fs, text, maxW) {
      x.save(); x.font = fontFor(text, 700, fs); x.direction = AR.test(text) ? 'rtl' : 'ltr';
      const lines = wrap(x, text, maxW), lw = Math.max(...lines.map((l) => x.measureText(l).width)); x.restore();
      return { w: lw + fs * 1.4, h: lines.length * fs * 1.32 + fs * .75 };
    },
    bubbleAlpha(b, T) { return Math.min(1, (b.until - T) * 3, (T - b.start) * 6 + .3); },
  };
  global.HuddleHUD = HUD;

  function hud() {
    const fs = Math.max(12, scale * 3.2);
    const list = visibleChars().sort((a, z) => a.y - z.y);
    const placed = []; // name tags never stack on top of each other: a tag that would collide moves up a step
    for (const c of list.slice().reverse()) {
      const sx = ox + c.x * scale; let sy = oy + (c.y - 27) * scale;
      const label0 = global.HuddleUtil ? global.HuddleUtil.firstName(c.name) : c.name;
      dctx.font = `700 ${fs}px "CODED Type", "Plus Jakarta Sans", "Tajawal", sans-serif`;
      const w = dctx.measureText(label0).width + fs * 1.4, ph = fs * 1.5;
      for (let k = 0; k < 4 && placed.some((p) => Math.abs(p.x - sx) < (p.w + w) / 2 + 2 && Math.abs(p.y - sy) < ph + 2); k++) sy -= ph + 3;
      placed.push({ x: sx, y: sy, w }); c.tagY = sy;
    }
    for (const c of list) {
      const sx = ox + c.x * scale, sy = c.tagY;
      const label = global.HuddleUtil ? global.HuddleUtil.firstName(c.name) : c.name;
      const tc = (global.HUDDLE_CONFIG.tracks[c.track] || {}).color || '#62FFE5';
      const ph = HUD.tag(dctx, sx, sy, fs, label, tc);
      if (c.bubble && c.bubble.until > T) HUD.bubble(dctx, sx, sy - ph / 2 - fs * .2, fs * 1.1, c.bubble.text, HUD.bubbleAlpha(c.bubble, T), scale * 64);
    }
  }
  // When the room is very full, only the newest walkers stay on the street (the rest are "inside").
  let maxVisible = Infinity;
  function visibleChars() {
    const all = [...chars.values()].filter((c) => c.hidden <= 0 && !(c.wait > 0));
    return all.length > maxVisible ? all.slice(all.length - maxVisible) : all;
  }

  function update(dt) {
    T += dt; checkSky(dt);
    for (const c of chars.values()) updateChar(c, dt);
    const stop = someoneCrossing();
    for (let i = cars.length - 1; i >= 0; i--) {
      const c = cars[i];
      const ahead = (CROSS_X - c.x) * c.dir; // distance to crossing in travel direction
      const want = stop && ahead > 10 && ahead < 40 ? 0 : c.v;
      c.vNow += (want - c.vNow) * Math.min(1, dt * 3);
      c.x += c.dir * c.vNow * dt;
      if (c.x < -40 || c.x > LW + 40) cars.splice(i, 1);
    }
    if (cars.length < 4 && Math.random() < dt * .5) spawnCar(false);
    for (let i = rockets.length - 1; i >= 0; i--) { const r = rockets[i]; r.y += r.vy * dt; r.fuse -= dt; if (r.fuse <= 0) { burst(r.x, r.y, 60); rockets.splice(i, 1); } }
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.vy += 40 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; if (p.life <= 0) parts.splice(i, 1); }
    nextFirework -= dt; if (nextFirework <= 0) { firework(); nextFirework = rnd(14, 26); }
    nextFalcon -= dt; if (nextFalcon <= 0 && !falcon) { falcon = { x: -10, y: rnd(20, 70), v: rnd(30, 45) }; nextFalcon = rnd(30, 60); }
    if (falcon) { falcon.x += falcon.v * dt; falcon.y += Math.sin(T * 1.5) * .15; if (falcon.x > LW + 10) falcon = null; }
  }

  function loop(ts) {
    if (!running) return;
    const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
    update(dt); render();
    requestAnimationFrame(loop);
  }

  function init(canvas, opts) {
    display = canvas; dctx = canvas.getContext('2d');
    let bc; [buf, bc] = mk(LW, LH); b = bc;
    buildStatic();
    for (let i = 0; i < 3; i++) spawnCar(true);
    resize(); global.addEventListener('resize', resize);
    if (!(opts && opts.external)) { running = true; requestAnimationFrame(loop); }
  }

  global.Town = {
    init, update, render, resize, addChar, removeChar, say, firework, burst, chars,
    get count() { return chars.size; }, get scale() { return scale; }, get dpr() { return dpr; },
    get layers() { return { sky: skyL, scene: sceneL, w: LW, h: LH }; },
    set maxVisible(n) { maxVisible = n; },
    set ghost(v) { ghost = !!v; },
    /** Make two people walk towards each other on the plaza (kudos). */
    meet(a, b) {
      const A = chars.get(a), B = chars.get(b); if (!A || !B || A.hidden > 0 || B.hidden > 0) return;
      const mx = (A.x + B.x) / 2, my = Math.max(PLAZA.y0, Math.min(PLAZA.y1, (A.y + B.y) / 2));
      A.path = [[mx - 9, my]]; B.path = [[mx + 9, my]]; A.idle = B.idle = 6;
    },
    toScreen: (x, y) => [(ox + x * scale) / dpr, (oy + y * scale) / dpr],
  };
})(window);
