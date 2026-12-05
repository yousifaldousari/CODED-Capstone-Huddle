/* =========================================================================
   CODED Capstone Huddle — inside the classroom (top-down pixel scene)
   Built from HUDDLE_CONFIG.classroom.map via js/layout.js. Same art style and
   sprites as js/town.js. Static art is drawn once into cached layers; each
   frame only blits layers, people and a few small effects.
   ========================================================================= */
(function (global) {
  'use strict';
  const PX = global.PX, TS = 16, TOP = 8; // TOP: extra height so the front wall looks tall
  const CFG = global.HUDDLE_CONFIG;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
  const rect = (x, c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  function circle(x, cx, cy, r) { for (let yy = -r; yy <= r; yy++) { const w = Math.round(Math.sqrt(r * r - yy * yy)); x.fillRect(cx - w, cy + yy, w * 2 + 1, 1); } }
  // tiny seeded random so the static art is the same on every load
  let seed = 7; const R = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  let L, BW, BH, display, dctx, buf, b, floorL, lightL, bgL, screenL, screenBox = null;
  const rowL = [];
  let scale = 4, ox = 0, oy = 0, dpr = 1, lastW = 0, lastH = 0, remPx = 16;
  let insets = { l: 0, t: 0, r: 0, b: 0 };
  let T = 0, active = false, nextOuting = rnd(8, 16), pendingT = 0;
  const chars = new Map(), parts = [], steamSrc = [];
  let coffeeSpots = [], loungeSpots = [];
  const tx = (c) => c * TS + 8, ty = (r) => TOP + r * TS + 13; // feet of a standing person on tile (c, r)

  // ------------------------------------------------------------ STATIC ART
  const FLOOR = '#2a3158', GROUT = '#232a4d', WALL_TOP = '#14243F', WALL_FACE = '#1b2a50', WALL_HI = '#33467a';
  function isWallish(ch) { return ch === '#' || ch === 'S' || ch === 'W' || ch === 'B'; }

  function drawFloorTile(x, c, r, ch) {
    const px = c * TS, py = TOP + r * TS;
    if (ch === ',') { rect(x, '#1b2a50', px, py, TS, TS); if ((c + r) % 2) rect(x, '#1e2e56', px + 4, py + 4, 8, 8); return; }
    if (ch === '~') {
      rect(x, '#5d3530', px, py, TS, TS);
      // sadu-style band: red triangles and white dots
      for (let i = 0; i < TS; i += 4) { rect(x, '#c8323c', px + i, py + 6, 3, 1); rect(x, '#c8323c', px + i + 1, py + 7, 1, 1); rect(x, '#c8323c', px + i, py + 9, 3, 1); rect(x, '#c8323c', px + i + 1, py + 8, 1, 1); }
      rect(x, '#e9e2d0', px + 2, py + 2, 1, 1); rect(x, '#e9e2d0', px + 10, py + 13, 1, 1);
      if (L.at(c, r - 1) !== '~' && L.at(c, r - 1) !== 'K') rect(x, '#e9e2d0', px, py, TS, 1);
      if (L.at(c, r + 1) !== '~' && L.at(c, r + 1) !== 'K') rect(x, '#e9e2d0', px, py + TS - 1, TS, 1);
      return;
    }
    rect(x, FLOOR, px, py, TS, TS);
    rect(x, GROUT, px, py + TS - 1, TS, 1); rect(x, GROUT, px + TS - 1, py, 1, TS);
    if (R() < .25) rect(x, '#2e365f', px + Math.floor(R() * 14), py + Math.floor(R() * 14), 2, 1);
  }

  function drawWall(x, c, r) {
    const px = c * TS, py = TOP + r * TS, below = L.at(c, r + 1);
    const face = !isWallish(below) && r + 1 < L.rows; // faces into the room → show the tall face
    if (face) {
      const top = r === 0 ? 0 : py;
      rect(x, WALL_TOP, px, top, TS, 3);
      rect(x, WALL_FACE, px, top + 3, TS, py + TS - top - 3);
      rect(x, WALL_HI, px, top + 3, TS, 1);
      for (let yy = top + 7; yy < py + TS - 3; yy += 5) rect(x, 'rgba(0,0,0,.12)', px, yy, TS, 1);
      rect(x, '#0f1c36', px, py + TS - 3, TS, 3); // baseboard
    } else {
      rect(x, WALL_TOP, px, py, TS, TS);
      rect(x, 'rgba(255,255,255,.04)', px, py, TS, 1);
      // inner edge highlight towards the room
      if (!isWallish(L.at(c + 1, r)) && c + 1 < L.cols) rect(x, WALL_HI, px + TS - 1, py, 1, TS);
      if (!isWallish(L.at(c - 1, r)) && c > 0) rect(x, WALL_HI, px, py, 1, TS);
      if (!isWallish(L.at(c, r - 1)) && r > 0) rect(x, WALL_HI, px, py, TS, 1);
    }
  }

  // contiguous horizontal runs of one tile kind (for screen, windows, whiteboard)
  function runs(ch) {
    const out = [];
    for (let r = 0; r < L.rows; r++) for (let c = 0; c < L.cols; c++) {
      if (L.at(c, r) !== ch || L.at(c - 1, r) === ch) continue;
      let e = c; while (L.at(e + 1, r) === ch) e++;
      let rb = r; while (L.at(c, rb + 1) === ch) rb++;
      if (L.at(c, r - 1) === ch) continue; // already part of a taller run
      out.push({ c0: c, c1: e, r0: r, r1: rb });
    }
    return out;
  }
  function runBox(u, inset) {
    const top = u.r0 === 0 ? 0 : TOP + u.r0 * TS;
    const x0 = u.c0 * TS + inset, x1 = (u.c1 + 1) * TS - inset, y0 = top + 4 + inset, y1 = TOP + (u.r1 + 1) * TS - 4 - inset;
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }

  function drawWindows(x) {
    runs('W').forEach((u, i) => {
      const f = runBox(u, 1);
      rect(x, '#0a1020', f.x - 1, f.y - 1, f.w + 2, f.h + 2);
      for (let yy = 0; yy < f.h; yy++) { const t = yy / f.h; x.fillStyle = `rgb(${Math.round(16 + 70 * t)},${Math.round(24 + 30 * t)},${Math.round(58 + 30 * t)})`; x.fillRect(f.x, f.y + yy, f.w, 1); }
      for (let k = 0; k < f.w / 4; k++) rect(x, 'rgba(255,255,255,.8)', f.x + Math.floor(R() * f.w), f.y + Math.floor(R() * f.h * .6), 1, 1);
      // a little skyline, and Kuwait Towers in the widest window
      for (let k = 0; k < f.w; k += 3) { const h = 2 + Math.floor(R() * 4); rect(x, '#161b3c', f.x + k, f.y + f.h - h, 3, h); }
      if (f.w >= 30) {
        const cx = f.x + Math.floor(f.w * .6), base = f.y + f.h;
        rect(x, '#b8bccc', cx, base - 13, 1, 13); x.fillStyle = '#1c5f86'; circle(x, cx, base - 9, 2); circle(x, cx, base - 12, 1);
        rect(x, '#b8bccc', cx + 4, base - 8, 1, 8); x.fillStyle = '#1c5f86'; circle(x, cx + 4, base - 6, 1);
      }
      for (let k = Math.floor(f.w / 2); k < f.w; k += 16) rect(x, '#0a1020', f.x + k, f.y, 1, f.h); // mullions
      rect(x, 'rgba(255,255,255,.18)', f.x + 1, f.y + 1, 1, f.h - 2);
      rect(x, '#33467a', f.x - 2, f.y + f.h + 1, f.w + 4, 1); // sill
    });
  }
  function drawBoards(x) {
    runs('B').forEach((u) => {
      const f = runBox(u, 2);
      rect(x, '#9aa3bd', f.x - 1, f.y - 1, f.w + 2, f.h + 2); rect(x, '#f2f4f8', f.x, f.y, f.w, f.h);
      // scribbles: a chart and some "code"
      const cols = ['#C466EF', '#2D4BFD', '#F72961', '#14243F'];
      for (let k = 0; k < 4; k++) rect(x, cols[k % 4], f.x + 3, f.y + 3 + k * 3, 6 + Math.floor(R() * 12), 1);
      const bx = f.x + f.w - 18; for (let k = 0; k < 5; k++) { const h = 2 + Math.floor(R() * 8); rect(x, k % 2 ? '#C466EF' : '#2D4BFD', bx + k * 3, f.y + f.h - 2 - h, 2, h); }
      rect(x, '#14243F', bx - 1, f.y + f.h - 2, 17, 1);
      rect(x, '#5a6380', f.x, f.y + f.h + 1, f.w, 1); rect(x, '#F72961', f.x + 4, f.y + f.h, 3, 1); rect(x, '#2D4BFD', f.x + 8, f.y + f.h, 3, 1);
    });
  }
  function drawScreen(x) {
    const u = runs('S')[0]; if (!u) return;
    const f = runBox(u, 1);
    rect(x, '#62FFE5', f.x - 1, f.y - 1, f.w + 2, f.h + 2);
    rect(x, '#0b1230', f.x, f.y, f.w, f.h);
    screenBox = { x: f.x + 2, y: f.y + 2, w: f.w - 4, h: f.h - 4 };
    rect(x, '#0a1020', f.x + f.w / 2 - 1, f.y + f.h + 1, 2, 2);
  }
  function drawDoor(x) {
    L.doors.forEach(({ c, r }) => {
      const px = c * TS, py = TOP + r * TS;
      rect(x, FLOOR, px, py, TS, TS);
      rect(x, '#5d3530', px + 1, py + 3, TS - 2, TS - 5); // mat
      for (let i = 2; i < TS - 2; i += 3) rect(x, '#7a4a3e', px + i, py + 5, 1, TS - 9);
      const l = L.at(c - 1, r) === 'd', rr = L.at(c + 1, r) === 'd';
      if (!l) { rect(x, '#0a1020', px, py, 2, TS); rect(x, '#5ff3e0', px + 2, py + 1, 2, TS - 2); }
      if (!rr) { rect(x, '#0a1020', px + TS - 2, py, 2, TS); rect(x, '#5ff3e0', px + TS - 4, py + 1, 2, TS - 2); }
    });
  }

  // ---- props that stand on a tile (go into per-row layers so people overlap them correctly)
  function propDesk(x, c, r, oyR) {
    const px = c * TS, py = TOP + r * TS - oyR;
    const seatBelow = L.at(c, r + 1) === 'h', seatAbove = L.at(c, r - 1) === 'h';
    const left = L.at(c - 1, r) !== 'D', right = L.at(c + 1, r) !== 'D';
    const top = seatAbove && !seatBelow ? py - 3 : py + 1;
    rect(x, '#e6e9f2', px, top, TS, py + 12 - top);
    rect(x, '#c9cfdf', px, top, TS, 1);
    rect(x, '#9aa3bd', px, py + 12, TS, 3); rect(x, '#6f7896', px, py + 15, TS, 1);
    if (left) { rect(x, '#9aa3bd', px, top, 1, py + 15 - top); }
    if (right) { rect(x, '#6f7896', px + TS - 1, top, 1, py + 15 - top); }
    if (seatBelow) {
      // monitor seen from behind (the person faces it, away from us)
      rect(x, '#0b1230', px + 3, top + 1, 10, 7); rect(x, '#1b2a50', px + 4, top + 2, 8, 5);
      rect(x, '#0b1230', px + 7, top + 8, 2, 2); rect(x, '#62FFE5', px + 3, top, 10, 1);
      rect(x, '#3d4878', px + 2, py + 10, 12, 1); // keyboard edge
    } else {
      // laptop facing us: a screen full of "code"
      rect(x, '#0b1230', px + 3, top + 1, 10, 7);
      const cc = ['#62FFE5', '#C466EF', '#8FA0FF'];
      for (let k = 0; k < 3; k++) rect(x, cc[(c + k) % 3], px + 4, top + 2 + k * 2, 3 + ((c * 7 + k * 3) % 6), 1);
      rect(x, '#9aa3bd', px + 2, top + 8, 12, 2);
    }
    if (R() < .25) { rect(x, '#e9e2d0', px + 13, py + 8, 2, 3); rect(x, '#7a4a3e', px + 13, py + 8, 2, 1); } // karak cup
  }
  function propChair(x, c, r, oyR, col) {
    const px = c * TS, py = TOP + r * TS - oyR, s = L.byTile[c + ',' + r];
    const face = s ? s.face : 'up';
    col = col || '#3d4878';
    if (face === 'up') { rect(x, '#1a1f38', px + 4, py + 14, 8, 2); rect(x, col, px + 3, py + 6, 10, 7); rect(x, PX.shade(col, -.3), px + 3, py + 12, 10, 1); rect(x, PX.shade(col, .2), px + 3, py + 6, 10, 1); }
    else { rect(x, col, px + 3, py + 1, 10, 6); rect(x, PX.shade(col, -.25), px + 3, py + 7, 10, 5); rect(x, '#1a1f38', px + 4, py + 12, 8, 2); }
  }
  function propPlant(x, c, r, oyR) {
    const px = c * TS, py = TOP + r * TS - oyR;
    rect(x, '#8a5a2a', px + 4, py + 9, 8, 6); rect(x, '#a8743a', px + 4, py + 9, 8, 1); rect(x, '#5e3c1c', px + 5, py + 15, 6, 1);
    const lv = ['#1f6b3e', '#2f8a4a', '#3fae5c'];
    for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2, d = 2 + (k % 3) * 2; x.fillStyle = lv[k % 3]; x.fillRect(Math.round(px + 8 + Math.cos(a) * d * 1.2) - 1, Math.round(py + 3 + Math.sin(a) * d) - 1, 3, 2); }
    rect(x, '#3fae5c', px + 7, py - 3, 2, 3);
  }
  function propCounter(x, c, r, oyR) {
    const px = c * TS, py = TOP + r * TS - oyR;
    rect(x, '#7a4a3e', px, py + 1, TS, 6); rect(x, '#8f5a4c', px, py + 1, TS, 1);
    rect(x, '#5d3530', px, py + 7, TS, 8); rect(x, '#4a2a26', px, py + 14, TS, 1);
    for (let i = 0; i < TS; i += 4) rect(x, '#6b3f38', px + i, py + 8, 1, 6);
    if (L.at(c - 1, r) !== 'C' && L.at(c - 1, r) !== 'c') rect(x, '#4a2a26', px, py + 1, 1, 14);
    if (L.at(c + 1, r) !== 'C') rect(x, '#4a2a26', px + TS - 1, py + 1, 1, 14);
    const k = (c * 5) % 3; // cups
    for (let i = 0; i <= k; i++) { rect(x, '#e9e2d0', px + 2 + i * 4, py - 1, 3, 3); rect(x, '#c08c5f', px + 2 + i * 4, py - 1, 3, 1); }
  }
  function propMachine(x, c, r, oyR) {
    const px = c * TS, py = TOP + r * TS - oyR;
    rect(x, '#7a4a3e', px, py + 7, TS, 8); rect(x, '#5d3530', px, py + 9, TS, 6);
    rect(x, '#1a1f2e', px + 2, py - 6, 12, 14); rect(x, '#2a3048', px + 3, py - 5, 10, 4);
    rect(x, '#F72961', px + 11, py - 4, 1, 1); rect(x, '#62FFE5', px + 4, py - 4, 3, 1);
    rect(x, '#9aa3bd', px + 6, py + 1, 4, 2); rect(x, '#e9e2d0', px + 6, py + 4, 4, 3);
    steamSrc.push([px + 8, TOP + r * TS - 7]);
  }
  function propShelf(x, c, r, oyR) {
    const px = c * TS, py = TOP + r * TS - oyR;
    rect(x, '#4a3b2e', px + 1, py - 8, 14, 23); rect(x, '#5e4a38', px + 1, py - 8, 14, 1);
    const bk = ['#C466EF', '#2D4BFD', '#F72961', '#62FFE5', '#e9e2d0', '#16D7D1'];
    for (let s = 0; s < 3; s++) { const yy = py - 6 + s * 7; rect(x, '#2e241c', px + 2, yy + 5, 12, 1); for (let i = 0; i < 5; i++) if (R() < .85) rect(x, bk[(c + r + s + i) % bk.length], px + 3 + i * 2, yy + 1 + (i % 2), 1, 4 - (i % 2)); }
  }
  function propSofa(x, c, r, oyR) {
    const px = c * TS, py = TOP + r * TS - oyR;
    const l = L.at(c - 1, r) !== 'K', rr = L.at(c + 1, r) !== 'K';
    rect(x, '#2b3654', px, py + 2, TS, 6); rect(x, '#3a4870', px, py + 7, TS, 6); rect(x, '#1f2840', px, py + 13, TS, 2);
    rect(x, '#4a5a88', px, py + 7, TS, 1);
    if (l) rect(x, '#24304e', px, py + 2, 3, 12); if (rr) rect(x, '#24304e', px + TS - 3, py + 2, 3, 12);
    if (!l && !rr) rect(x, '#C466EF', px + 6, py + 4, 4, 3); // cushion
  }
  function propTable(x, c, r, oyR) { const px = c * TS, py = TOP + r * TS - oyR; rect(x, '#7a5a3a', px, py + 2, TS, 10); rect(x, '#946e48', px, py + 2, TS, 1); rect(x, '#5e4228', px, py + 12, TS, 3); }
  function propColumn(x, c, r, oyR) { const px = c * TS, py = TOP + r * TS - oyR; rect(x, '#3d4878', px + 2, py - 14, 12, 29); rect(x, '#4d5a8c', px + 2, py - 14, 3, 29); rect(x, '#2a3158', px + 11, py - 14, 3, 29); }

  function buildStatic() {
    BW = L.cols * TS; BH = TOP + L.rows * TS;
    let fx; [floorL, fx] = mk(BW, BH);
    seed = 7;
    for (let r = 0; r < L.rows; r++) for (let c = 0; c < L.cols; c++) {
      const ch = L.at(c, r);
      if (isWallish(ch)) drawWall(fx, c, r);
      else drawFloorTile(fx, c, r, ch === ',' || ch === '~' ? ch : '.');
    }
    drawWindows(fx); drawBoards(fx); drawScreen(fx); drawDoor(fx);
    // warm pools under ceiling lights
    fx.globalCompositeOperation = 'lighter';
    for (let r = 2; r < L.rows - 1; r += 4) for (let c = 2; c < L.cols - 1; c += 5) {
      const gx = c * TS + 8, gy = TOP + r * TS + 8, g = fx.createRadialGradient(gx, gy, 0, gx, gy, 40);
      g.addColorStop(0, 'rgba(255,233,168,.09)'); g.addColorStop(1, 'rgba(255,233,168,0)'); fx.fillStyle = g; fx.fillRect(gx - 40, gy - 40, 80, 80);
    }
    fx.globalCompositeOperation = 'source-over';
    // per-row prop layers (3 tiles tall so tall props can reach up)
    steamSrc.length = 0;
    for (let r = 0; r < L.rows; r++) {
      const [rc, rx] = mk(BW, TS * 3); const oyR = TOP + (r - 2) * TS; let any = false;
      for (let c = 0; c < L.cols; c++) {
        const ch = L.at(c, r);
        if (ch === 'D') propDesk(rx, c, r, oyR); else if (ch === 'h') propChair(rx, c, r, oyR); else if (ch === 'P') propPlant(rx, c, r, oyR);
        else if (ch === 'C') propCounter(rx, c, r, oyR); else if (ch === 'c') propMachine(rx, c, r, oyR); else if (ch === 'L') propShelf(rx, c, r, oyR);
        else if (ch === 'K') propSofa(rx, c, r, oyR); else if (ch === 'T') propTable(rx, c, r, oyR); else if (ch === 'X') propColumn(rx, c, r, oyR); else continue;
        any = true;
      }
      rowL[r] = any ? rc : null;
    }
    // light layer: monitor glows + screen glow (added with 'lighter', pulsing)
    let lx; [lightL, lx] = mk(BW, BH);
    lx.globalCompositeOperation = 'lighter';
    const g1 = (gx, gy, rr, col) => { const g = lx.createRadialGradient(gx, gy, 0, gx, gy, rr); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); lx.fillStyle = g; lx.fillRect(gx - rr, gy - rr, rr * 2, rr * 2); };
    for (let r = 0; r < L.rows; r++) for (let c = 0; c < L.cols; c++) if (L.at(c, r) === 'D') g1(c * TS + 8, TOP + r * TS + 5, 10, 'rgba(98,255,229,.10)');
    if (screenBox) g1(screenBox.x + screenBox.w / 2, screenBox.y + screenBox.h, screenBox.w * .6, 'rgba(98,255,229,.14)');
    // spots
    coffeeSpots = []; loungeSpots = [];
    for (let r = 0; r < L.rows; r++) for (let c = 0; c < L.cols; c++) {
      const ch = L.at(c, r); if (!L.walkable(c, r) || ch === 'h' || ch === 'd') continue;
      const near = (k) => [[0, 1], [1, 0], [0, -1], [-1, 0]].some(([a, z]) => L.at(c + a, r + z) === k);
      if (near('C') || near('c')) coffeeSpots.push([c, r]);
      // lounge: floor tiles not next to a seat row
      if (!near('h') && !near('D')) loungeSpots.push([c, r]);
    }
    if (!coffeeSpots.length) coffeeSpots = loungeSpots.slice();
    setScreenText(screenTextRaw);
  }

  // The front screen shows the current hero line as scrolling pixel text
  let screenTextRaw = 'CAPSTONE WEEK', screenW = 0;
  function setScreenText(t) {
    screenTextRaw = String(t || '');
    if (!screenBox) return;
    const s = ('  ' + screenTextRaw.toUpperCase().replace(/[^A-Z0-9 .:!\-/&_>]/g, ' ').replace(/\s+/g, ' ').trim() + '   ');
    screenW = PX.textWidth(s, 1) + 6;
    let sx; [screenL, sx] = mk(screenW, 5);
    PX.drawText(sx, s, 0, 0, '#62FFE5', 1);
  }

  // ------------------------------------------------------------ PEOPLE
  const seatOf = (id) => (id && L.byId[id]) || null;
  function seatedAt(c, r) { for (const ch of chars.values()) if (ch.seat && ch.seat.c === c && ch.seat.r === r && ch.state === 'seated') return true; return false; }
  function place(ch, c, r) { ch.c = c; ch.r = r; ch.x = tx(c); ch.y = ty(r); }
  function walkTo(ch, goal, next) {
    const from = [ch.c, ch.r];
    const p = L.path(from, goal);
    if (!p) { // nowhere to walk: jump there if we can
      for (let r = 0; r < L.rows; r++) for (let c = 0; c < L.cols; c++) if (goal(c, r)) { place(ch, c, r); ch.path = []; ch.state = next; return; }
      ch.state = next; return;
    }
    ch.path = p; ch.state = 'walk'; ch.next = next;
  }
  const atTile = (c0, r0) => (c, r) => c === c0 && r === r0;
  function goSit(ch) { if (ch.seat) walkTo(ch, atTile(ch.seat.c, ch.seat.r), 'seated'); else ch.state = 'idle'; }

  function sync(people, opts) {
    opts = opts || {};
    const seen = new Set();
    for (const [id, p] of Object.entries(people)) {
      if (!p || !p.name) continue; seen.add(id);
      const seat = seatOf(p.seat);
      let ch = chars.get(id);
      if (!ch) {
        ch = { id, name: p.name, track: p.track, look: PX.normalizeLook(p.look), seat, c: 0, r: 0, x: 0, y: 0, path: [], dir: 'down', anim: 0, state: 'idle', timer: rnd(2, 6), bubble: null, glow: 0, phase: Math.random() * 6, v: rnd(36, 42) };
        chars.set(id, ch);
        if (opts.arrive) { ch.state = 'pending'; }
        else if (seat) { place(ch, seat.c, seat.r); ch.state = 'seated'; }
        else { const s = pick(loungeSpots.length ? loungeSpots : [[L.doors[0] ? L.doors[0].c : 1, L.doors[0] ? L.doors[0].r - 1 : 1]]); place(ch, s[0], s[1]); }
        continue;
      }
      Object.assign(ch, { name: p.name, track: p.track, look: PX.normalizeLook(p.look) });
      const moved = (ch.seat && ch.seat.id) !== (seat && seat.id);
      ch.seat = seat;
      if (moved && ch.state !== 'pending') { if (seat) goSit(ch); else if (ch.state === 'seated') { ch.state = 'idle'; ch.timer = 0; } }
    }
    for (const id of [...chars.keys()]) if (!seen.has(id)) chars.delete(id);
  }

  function enter(ch) {
    const d = L.doors.length ? pick(L.doors) : { c: 1, r: L.rows - 2 };
    place(ch, d.c, d.r); ch.y += 10; ch.glow = 10; ch.dir = 'up';
    if (ch.seat) goSit(ch); else walkTo(ch, (c, r) => loungeSpots.some(([a, z]) => a === c && z === r), 'idle');
  }

  function say(id, text, secs) { const ch = chars.get(id); if (ch) ch.bubble = { text, start: T, until: T + (secs || 7) }; }

  function outing(ch, kind, friend) {
    if (ch.state !== 'seated') return;
    if (kind === 'friend' && friend && friend.seat) {
      // stand on the closest free tile next to the friend
      const f = friend.seat;
      const near = L.path([f.c, f.r], (c, r) => L.walkable(c, r) && !(c === f.c && r === f.r) && !(L.at(c, r) === 'h' && seatedAt(c, r)) && !(c === ch.c && r === ch.r));
      if (!near || !near.length) return;
      const [gc, gr] = near[near.length - 1];
      walkTo(ch, atTile(gc, gr), 'away'); ch.face = f.c > gc ? 'right' : f.c < gc ? 'left' : f.r > gr ? 'down' : 'up';
      ch.timer = 5; ch.friend = friend.id;
    } else {
      const spot = pick(coffeeSpots); if (!spot) return;
      walkTo(ch, atTile(spot[0], spot[1]), 'away'); ch.face = 'up'; ch.timer = 5; ch.friend = null;
      setTimeout(() => { if (ch.state === 'away') say(ch.id, pick(['☕', 'كرك ☕', 'Coffee? ☕', '☕☕']), 3); }, 400);
    }
  }
  function kudos(fromId, toId) {
    const a = chars.get(fromId), z = chars.get(toId);
    if (z) { z.glow = 6; burst(z.x, z.y - 22, 18, '#FAAC37'); }
    if (a && z && a.state === 'seated' && z.seat) outing(a, 'friend', z);
  }

  function updateChar(ch, dt) {
    if (ch.glow > 0) ch.glow -= dt;
    if (ch.state === 'pending') return;
    if (ch.state === 'walk') {
      if (!ch.path.length) { ch.state = ch.next || 'idle'; return; }
      const [c, r] = ch.path[0], gx = tx(c), gy = ty(r);
      const dx = gx - ch.x, dy = gy - ch.y, dist = Math.hypot(dx, dy), step = ch.v * dt;
      if (dist <= step) {
        ch.x = gx; ch.y = gy; ch.c = c; ch.r = r; ch.path.shift();
        if (!ch.path.length) { ch.state = ch.next || 'idle'; ch.anim = 0; if (ch.state === 'seated') { ch.dir = 'down'; } }
      } else {
        ch.x += dx / dist * step; ch.y += dy / dist * step;
        ch.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        ch.anim += dt * 7;
      }
      return;
    }
    if (ch.state === 'away') { ch.dir = ch.face || 'up'; ch.timer -= dt; if (ch.timer <= 0) goSit(ch); return; }
    if (ch.state === 'idle') {
      ch.timer -= dt;
      if (ch.timer <= 0) { ch.timer = rnd(4, 9); const s = pick(loungeSpots); if (s) walkTo(ch, atTile(s[0], s[1]), 'idle'); }
    }
  }

  // ------------------------------------------------------------ EFFECTS
  function burst(x, y, n, col) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = rnd(10, 32); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(.5, 1), max: 1, c: i % 3 ? col : '#ffffff' }); } }

  // ------------------------------------------------------------ RENDER
  function resize() {
    dpr = Math.min(global.devicePixelRatio || 1, 2);
    const W = display.width, H = display.height;
    remPx = Math.min(global.innerWidth * .0084, global.innerHeight * .0149) * dpr;
    const l = insets.l * dpr, t = insets.t * dpr, r = insets.r * dpr, bt = insets.b * dpr;
    const aw = Math.max(100, W - l - r), ah = Math.max(100, H - t - bt);
    const fitS = Math.min(aw / BW, ah / BH);
    scale = Math.floor(fitS) >= fitS * .9 ? Math.floor(fitS) : fitS;
    ox = Math.round(l + (aw - BW * scale) / 2); oy = Math.round(t + (ah - BH * scale) / 2);
    let gx; [bgL, gx] = mk(W, H);
    const g = gx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b1734'); g.addColorStop(1, '#00112F'); gx.fillStyle = g; gx.fillRect(0, 0, W, H);
    gx.strokeStyle = 'rgba(98,255,229,.05)'; gx.lineWidth = 1;
    const step = TS * scale; for (let x0 = ox % step; x0 < W; x0 += step) { gx.beginPath(); gx.moveTo(x0 + .5, 0); gx.lineTo(x0 + .5, H); gx.stroke(); }
    for (let y0 = oy % step; y0 < H; y0 += step) { gx.beginPath(); gx.moveTo(0, y0 + .5); gx.lineTo(W, y0 + .5); gx.stroke(); }
    gx.fillStyle = 'rgba(0,0,0,.5)'; gx.fillRect(ox - scale * 2, oy + BH * scale, BW * scale + scale * 4, scale * 3); // drop shadow under the room
    lastW = W; lastH = H;
  }

  const order = []; // reused every frame
  function drawPerson(ch) {
    const seated = ch.state === 'seated' && ch.seat;
    if (!seated) { PX.drawChar(b, ch.look, ch.dir, ch.state === 'walk' ? [0, 1, 0, 2][Math.floor(ch.anim) % 4] : 0, ch.x, ch.y, 1); return; }
    const s = ch.seat, talking = ch.bubble && ch.bubble.until > T;
    const bob = Math.sin(T * 9 + ch.phase) > .8 ? -1 : 0; // typing
    const face = talking ? 'down' : s.face;
    const fx = tx(s.c), fy = TOP + s.r * TS + (s.face === 'up' ? 16 : 19) + (talking ? 0 : bob);
    PX.drawChar(b, ch.look, face, 0, fx, fy, 1);
    if (s.face === 'up') { // chair back in front of the person
      const col = (CFG.tracks[ch.track] || CFG.tracks.ds).color, px = s.c * TS, py = TOP + s.r * TS;
      rect(b, col, px + 3, py + 8, 10, 6); rect(b, PX.shade(col, .25), px + 3, py + 8, 10, 1); rect(b, PX.shade(col, -.3), px + 3, py + 13, 10, 1);
      rect(b, '#1a1f38', px + 5, py + 14, 6, 2);
    }
  }

  function render() {
    if (display.width !== lastW || display.height !== lastH) resize();
    b.drawImage(floorL, 0, 0);
    if (screenL && screenBox) {
      const sb = screenBox; b.save(); b.beginPath(); b.rect(sb.x, sb.y, sb.w, sb.h); b.clip();
      const off = Math.floor((T * 14) % screenW), yy = sb.y + Math.floor((sb.h - 5) / 2);
      b.drawImage(screenL, sb.x - off, yy); b.drawImage(screenL, sb.x - off + screenW, yy);
      b.restore();
    }
    // people grouped by tile row, drawn between the row prop layers
    order.length = 0;
    for (const ch of chars.values()) if (ch.state !== 'pending') order.push(ch);
    order.sort((a, z) => a.y - z.y);
    let k = 0;
    for (let r = 0; r < L.rows; r++) {
      if (rowL[r]) b.drawImage(rowL[r], 0, TOP + (r - 2) * TS);
      // taken chairs show the track colour even when the person is away
      for (const ch of chars.values()) if (ch.seat && ch.seat.r === r && ch.state !== 'seated' && ch.state !== 'pending') propChair(b, ch.seat.c, r, 0, PX.shade((CFG.tracks[ch.track] || CFG.tracks.ds).color, -.35));
      const rowBottom = TOP + (r + 1) * TS;
      while (k < order.length && (order[k].state === 'seated' && order[k].seat ? order[k].seat.r <= r : order[k].y <= rowBottom)) drawPerson(order[k++]);
    }
    while (k < order.length) drawPerson(order[k++]);
    // steam from the coffee machine
    for (const [sx, sy] of steamSrc) for (let i = 0; i < 3; i++) { const t = (T * .8 + i / 3) % 1; b.fillStyle = `rgba(233,226,208,${.5 * (1 - t)})`; b.fillRect(Math.round(sx + Math.sin(T * 3 + i * 2) * 2), Math.round(sy - t * 12), 1, 1); }
    // light
    b.globalCompositeOperation = 'lighter';
    b.globalAlpha = .75 + .25 * Math.sin(T * 2); b.drawImage(lightL, 0, 0); b.globalAlpha = 1;
    for (const ch of chars.values()) if (ch.glow > 0 && ch.state !== 'pending' && global.HuddleGlow) global.HuddleGlow(b, ch.x, ch.y - 10, 16, '98,255,229', Math.min(.35, ch.glow / 20));
    for (const p of parts) { b.globalAlpha = Math.max(0, p.life / p.max); b.fillStyle = p.c; b.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
    b.globalAlpha = 1; b.globalCompositeOperation = 'source-over';

    dctx.setTransform(1, 0, 0, 1, 0, 0); dctx.imageSmoothingEnabled = false;
    dctx.drawImage(bgL, 0, 0);
    dctx.drawImage(buf, ox, oy, BW * scale, BH * scale);
    hud();
  }

  function hud() {
    const H = global.HuddleHUD; if (!H) return;
    const fs = Math.max(12, remPx * 1.05), maxW = TS * 2 * scale - 6;
    for (const ch of order) {
      const seated = ch.state === 'seated' && ch.seat;
      const headY = seated ? TOP + ch.seat.r * TS + (ch.seat.face === 'up' ? 16 : 19) - 24 : ch.y - 24;
      const lvl = seated && ch.seat.n % 2 === 0 ? 1 : 0;
      const sx = ox + ch.x * scale, ph = fs * 1.5;
      const sy = oy + headY * scale - ph * .55 - lvl * ph * 1.08;
      const label = global.HuddleUtil ? global.HuddleUtil.firstName(ch.name) : ch.name;
      H.tag(dctx, sx, sy, fs, label, (CFG.tracks[ch.track] || {}).color || '#62FFE5', maxW);
      if (ch.bubble && ch.bubble.until > T) H.bubble(dctx, sx, sy - ph / 2 - fs * .15, fs * 1.15, ch.bubble.text, H.bubbleAlpha(ch.bubble, T), scale * 70);
    }
  }

  function update(dt) {
    T += dt;
    for (const ch of chars.values()) updateChar(ch, dt);
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.vy += 30 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; if (p.life <= 0) parts.splice(i, 1); }
    // newcomers walk in through the door while the classroom is on screen
    if (active) {
      pendingT -= dt;
      if (pendingT <= 0) { for (const ch of chars.values()) if (ch.state === 'pending') { enter(ch); pendingT = .9; break; } }
    }
    // now and then a few people get up for karak or to visit a friend
    nextOuting -= dt;
    if (nextOuting <= 0) {
      nextOuting = rnd(20, 40);
      const seated = [...chars.values()].filter((c) => c.state === 'seated');
      const n = Math.min(seated.length, 1 + Math.floor(Math.random() * 3));
      for (let i = 0; i < n; i++) {
        const ch = seated.splice(Math.floor(Math.random() * seated.length), 1)[0];
        if (Math.random() < .55 || !seated.length) outing(ch, 'coffee'); else outing(ch, 'friend', pick(seated));
      }
    }
  }

  function init(canvas) {
    display = canvas; dctx = canvas.getContext('2d');
    L = global.Layout.get();
    buildStatic();
    let bc; [buf, bc] = mk(BW, BH); b = bc;
    resize();
  }

  global.Classroom = {
    init, update, render, sync, say, kudos, setScreenText,
    chars,
    get active() { return active; },
    set active(v) { if (v && !active) pendingT = .6; active = !!v; },
    setInsets(o) { insets = Object.assign({ l: 0, t: 0, r: 0, b: 0 }, o); if (display) resize(); },
    /** Send 1–3 people (or everyone with all=true) to the coffee corner */
    coffeeBreak(all) { const s = [...chars.values()].filter((c) => c.state === 'seated'); (all ? s : s.slice(0, 3)).forEach((c, i) => setTimeout(() => outing(c, 'coffee'), i * 250)); },
    get pending() { let n = 0; for (const c of chars.values()) if (c.state === 'pending') n++; return n; },
  };
})(window);
