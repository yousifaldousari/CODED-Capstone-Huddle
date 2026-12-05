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
  // time of day for the windows (js/town.js → HuddleSky); falls back to night
  const nightSky = () => (global.HuddleSky ? global.HuddleSky.SKIES.night : { top: [16, 24, 58], bot: [86, 54, 88], stars: 1, sil: '#161b3c', out: '#0a1020' });
  const sky = () => (global.HuddleSky ? global.HuddleSky.sky : nightSky());
  let skyNow = global.HuddleSky ? global.HuddleSky.phase : 'night', skyCheck = 0;

  let L, BW, BH, display, dctx, buf, b, floorL, lightL, bgL, screenBox = null;
  const rowL = [];
  let scale = 4, ox = 0, oy = 0, dpr = 1, lastW = 0, lastH = 0, remPx = 16;
  let insets = { l: 0, t: 0, r: 0, b: 0 };
  let T = 0, active = false, nextOuting = rnd(30, 50), pendingT = 0;
  const chars = new Map(), parts = [], steamSrc = [];
  let coffeeSpots = [], loungeSpots = [];
  const tx = (c) => c * TS + 8, ty = (r) => TOP + r * TS + 13; // feet of a standing person on tile (c, r)

  // ------------------------------------------------------------ STATIC ART
  const FLOOR = '#2a3158', GROUT = '#232a4d', WALL_TOP = '#14243F', WALL_FACE = '#1b2a50', WALL_HI = '#33467a';
  function isWallish(ch) { return ch === '#' || ch === 'S' || ch === 'W' || ch === 'B'; }

  function drawFloorTile(x, c, r, ch) {
    const px = c * TS, py = TOP + r * TS;
    if (ch === ',') { // carpet: a soft navy rug with a purple/blue border and a quiet diamond weave
      const n = (dc, dr) => L.at(c + dc, r + dr) === ',';
      rect(x, '#2b2a63', px, py, TS, TS);
      for (let i = 0; i < TS; i += 4) for (let j = 0; j < TS; j += 4) if (((i + j) / 4) % 2 === 0) rect(x, '#312f6e', px + i + 1, py + j + 1, 2, 2);
      if (!n(0, -1)) { rect(x, '#7d4fb0', px, py, TS, 2); rect(x, '#3d3a80', px, py + 3, TS, 1); }
      if (!n(0, 1)) { rect(x, '#3b4fc9', px, py + TS - 2, TS, 2); rect(x, '#3d3a80', px, py + TS - 4, TS, 1); }
      if (!n(-1, 0)) { rect(x, '#7d4fb0', px, py, 2, TS); rect(x, '#3d3a80', px + 3, py + (n(0, -1) ? 0 : 3), 1, TS - (n(0, -1) ? 0 : 3) - (n(0, 1) ? 0 : 3)); }
      if (!n(1, 0)) { rect(x, '#3b4fc9', px + TS - 2, py, 2, TS); rect(x, '#3d3a80', px + TS - 4, py + (n(0, -1) ? 0 : 3), 1, TS - (n(0, -1) ? 0 : 3) - (n(0, 1) ? 0 : 3)); }
      return;
    }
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


  // Curved glass corner (map tiles 'Q'): the back glass wall bends round into the side glass wall
  function drawCurve(x) {
    const qs = []; for (let r = 0; r < L.rows; r++) for (let c = 0; c < L.cols; c++) if (L.at(c, r) === 'Q') qs.push([c, r]);
    if (!qs.length) return;
    const c0 = Math.min(...qs.map((q) => q[0])), r0 = Math.min(...qs.map((q) => q[1]));
    const span = (CFG.classroom && CFG.classroom.curve) || Math.max(...qs.map((q) => q[0] - c0), ...qs.map((q) => q[1] - r0)) + 1; // tiles the curve eats into the room
    const gx = c0 * TS - 9, gy = TOP + r0 * TS - 6;          // outer edge of the side glass / bottom of the back windows
    const R = span * TS + 6, cx = gx + R + 6, cy = gy + R + 6;  // glass band from radius R (room side) to R + 6 (outside)
    const SKc = sky();
    for (let yy = gy - 2; yy <= cy; yy++) for (let xx = gx - 2; xx <= cx; xx++) {
      const d = Math.hypot(xx - cx, yy - cy);
      if (d <= R - .5) continue;                                       // room floor stays
      let col;
      if (d > R + 6.5) col = (xx * 7 + yy * 13) % 53 === 0 && SKc.stars > .4 ? 'rgba(255,255,255,.6)' : SKc.out; // outside: follows Kuwait time
      else if (d < R + 1.5) col = '#33467a';                            // sill on the room side
      else if (d < R + 2.5) col = 'rgba(98,255,229,.55)';               // glass glint
      else if (d > R + 4.5 && d < R + 5.5) col = 'rgba(255,255,255,.35)';
      else col = '#2b4a78';                                             // glass
      x.fillStyle = col; x.fillRect(xx, yy, 1, 1);
    }
    // mullions every 18°
    for (let a = 180; a <= 270; a += 18) {
      const t = a * Math.PI / 180;
      for (let k = R + 1; k <= R + 7; k++) { x.fillStyle = '#5b6a96'; x.fillRect(Math.round(cx + Math.cos(t) * k), Math.round(cy + Math.sin(t) * k), 2, 2); }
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
      if (u.r1 > u.r0 && u.c1 === u.c0) { // a glass wall seen from above (side wall): frame, glass, mullions, night outside
        const side = L.walkable(u.c0 + 1, u.r0 + 1) || L.at(u.c0 + 1, u.r0 + 1) !== '#' ? 'left' : 'right';
        const x0 = u.c0 * TS, y0 = TOP + u.r0 * TS, w = TS, h = (u.r1 - u.r0 + 1) * TS;
        const SK = sky();
        rect(x, SK.out, x0, y0, w, h);                                     // outside: follows Kuwait time
        for (let k = 0; k < h / 5; k++) { const sx = x0 + 1 + Math.floor(R() * 5), sy = y0 + Math.floor(R() * h); if (R() < SK.stars) rect(x, 'rgba(255,255,255,.55)', sx, sy, 1, 1); }
        const gx = side === 'left' ? x0 + 7 : x0 + 3;                        // glass pane, 6 px thick
        rect(x, '#2b4a78', gx, y0, 6, h);
        rect(x, 'rgba(98,255,229,.28)', gx + 1, y0, 1, h);
        rect(x, 'rgba(255,255,255,.18)', gx + 4, y0, 1, h);
        for (let yy = y0; yy < y0 + h; yy += TS * 2) rect(x, '#5b6a96', gx - 1, yy, 8, 2); // mullions
        rect(x, '#5b6a96', gx - 1, y0 + h - 2, 8, 2);
        rect(x, '#33467a', side === 'left' ? gx + 6 : gx - 1, y0, 1, h);     // sill on the room side
        return;
      }
      const f = runBox(u, 1);
      rect(x, '#0a1020', f.x - 1, f.y - 1, f.w + 2, f.h + 2);
      const SK = sky(), night = SK === nightSky();
      for (let yy = 0; yy < f.h; yy++) { const t = yy / f.h; x.fillStyle = night ? `rgb(${Math.round(16 + 70 * t)},${Math.round(24 + 30 * t)},${Math.round(58 + 30 * t)})` : `rgb(${SK.top.map((v, k) => Math.round(v + (SK.bot[k] - v) * Math.round(t * 5) / 5))})`; x.fillRect(f.x, f.y + yy, f.w, 1); }
      for (let k = 0; k < f.w / 4; k++) { const sx = f.x + Math.floor(R() * f.w), sy = f.y + Math.floor(R() * f.h * .6); if (R() < SK.stars) rect(x, 'rgba(255,255,255,.8)', sx, sy, 1, 1); }
      // a little skyline, and Kuwait Towers in the widest window
      for (let k = 0; k < f.w; k += 3) { const h = 2 + Math.floor(R() * 4); rect(x, SK.sil, f.x + k, f.y + f.h - h, 3, h); }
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
    // A wall-mounted TV on the screen wall. The bezel is pixel art; what it shows is drawn
    // crisp at display resolution in hud() (see drawScreenContent) so it reads from the back.
    const u = runs('S')[0]; if (!u) return;
    const runW = (u.c1 - u.c0 + 1) * TS, w = Math.min(runW - TS, 14 * TS), x0 = u.c0 * TS + Math.round((runW - w) / 2);
    const bottomWall = u.r0 === L.rows - 1 || isWallish(L.at(u.c0, u.r1 + 1)) || u.r1 + 1 >= L.rows;
    const h = 20, y0 = bottomWall ? TOP + u.r0 * TS - 5 : TOP + u.r0 * TS + 2;
    rect(x, 'rgba(0,0,0,.35)', x0 - 1, y0 + 2, w + 3, h);                 // shadow on the wall
    rect(x, '#05080f', x0 - 2, y0 - 2, w + 4, h + 4);                     // bezel
    rect(x, '#1b2236', x0 - 2, y0 - 2, w + 4, 1);
    rect(x, '#0b1230', x0, y0, w, h);                                     // panel (content is drawn on top)
    rect(x, '#62FFE5', x0 + w / 2 - 1, y0 + h + 1, 2, 1);                 // power led
    screenBox = { x: x0, y: y0, w, h };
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
    const seatL = L.at(c - 1, r) === 'h', seatR = L.at(c + 1, r) === 'h';
    if ((seatL || seatR) && L.at(c, r - 1) !== 'h' && L.at(c, r + 1) !== 'h') {
      // vertical pod: one long desk, a chair on each long side; each person gets a monitor facing them
      const up = L.at(c, r - 1) === 'D', dn = L.at(c, r + 1) === 'D', lf = L.at(c - 1, r) === 'D', rt = L.at(c + 1, r) === 'D';
      const y0 = up ? py : py + 1, y1 = dn ? py + TS : py + 13;
      rect(x, '#e6e9f2', px, y0, TS, y1 - y0);
      if (!up) rect(x, '#c9cfdf', px, y0, TS, 1);
      if (!dn) { rect(x, '#9aa3bd', px, py + 13, TS, 2); rect(x, '#6f7896', px, py + 15, TS, 1); }
      if (!lf) rect(x, '#9aa3bd', px, y0, 1, y1 - y0 + (dn ? 0 : 2));
      if (!rt) rect(x, '#6f7896', px + TS - 1, y0, 1, y1 - y0 + (dn ? 0 : 2));
      if (lf && !rt) rect(x, '#c9cfdf', px, y0, 1, y1 - y0); // seam between the two desks
      // monitor seen from above: thin screen standing near the far edge, lit side towards its person
      const mx = seatL ? px + 9 : px + 4, lit = seatL ? mx : mx + 2;
      rect(x, '#0b1230', mx, py + 3, 3, 9); rect(x, '#62FFE5', lit, py + 4, 1, 7);
      rect(x, '#9aa3bd', seatL ? mx - 3 : mx + 3, py + 6, 3, 3); // keyboard
      if (R() < .3) { rect(x, '#e9e2d0', seatL ? px + 2 : px + 12, py + 2, 2, 3); rect(x, '#7a4a3e', seatL ? px + 2 : px + 12, py + 2, 2, 1); } // karak cup
      return;
    }
    const seatBelow = L.at(c, r + 1) === 'h', seatAbove = L.at(c, r - 1) === 'h';
    const left = L.at(c - 1, r) !== 'D', right = L.at(c + 1, r) !== 'D';
    const top = seatAbove && !seatBelow ? py - 3 : py + 1;
    rect(x, '#e6e9f2', px, top, TS, py + 12 - top);
    rect(x, '#c9cfdf', px, top, TS, 1);
    rect(x, '#9aa3bd', px, py + 12, TS, 3); rect(x, '#6f7896', px, py + 15, TS, 1);
    if (left) { rect(x, '#9aa3bd', px, top, 1, py + 15 - top); }
    if (right) { rect(x, '#6f7896', px + TS - 1, top, 1, py + 15 - top); }
    if (seatAbove && !seatBelow) {
      // the person above faces down towards us, so we see the back of their monitor
      rect(x, '#0b1230', px + 3, top + 1, 10, 7); rect(x, '#1b2a50', px + 4, top + 2, 8, 5);
      rect(x, '#0b1230', px + 7, top + 8, 2, 2); rect(x, '#62FFE5', px + 3, top, 10, 1);
    } else {
      // the person below has their back to us, so their screen faces us: "code"
      rect(x, '#0b1230', px + 3, top + 1, 10, 7);
      const cc = ['#62FFE5', '#C466EF', '#8FA0FF'];
      for (let k = 0; k < 3; k++) rect(x, cc[(c + k) % 3], px + 4, top + 2 + k * 2, 3 + ((c * 7 + k * 3) % 6), 1);
      rect(x, '#0b1230', px + 7, top + 8, 2, 1); rect(x, '#9aa3bd', px + 4, top + 9, 8, 1);
    }
    if (R() < .25) { rect(x, '#e9e2d0', px + 13, py + 8, 2, 3); rect(x, '#7a4a3e', px + 13, py + 8, 2, 1); } // karak cup
  }
  function propChair(x, c, r, oyR, col) {
    const px = c * TS, py = TOP + r * TS - oyR, s = L.byTile[c + ',' + r];
    const face = s ? s.face : 'up';
    col = col || '#3d4878';
    if (face === 'left' || face === 'right') { // seen from above, side-on: seat + backrest on the far side
      const back = face === 'right' ? px + 2 : px + TS - 5;
      rect(x, '#1a1f38', px + 4, py + 13, 8, 2);
      rect(x, PX.shade(col, -.25), px + 3, py + 6, 10, 7);
      rect(x, col, back, py + 2, 3, 12); rect(x, PX.shade(col, .2), back, py + 2, 3, 1);
      return;
    }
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
  // instructor table: one long desk; runs vertically along a wall (or horizontally) without seams
  function propTable(x, c, r, oyR) {
    const px = c * TS, py = TOP + r * TS - oyR;
    const up = L.at(c, r - 1) === 'T', dn = L.at(c, r + 1) === 'T', lf = L.at(c - 1, r) === 'T', rt = L.at(c + 1, r) === 'T';
    if (up || dn) { // vertical desk, 12 px wide, seen from above with its front (south) edge on the last tile
      const x0 = px + 2, w = 12, y0 = up ? py : py + 2, y1 = dn ? py + TS : py + 12;
      rect(x, '#7a5a3a', x0, y0, w, y1 - y0);
      rect(x, '#946e48', x0, y0, 1, y1 - y0); rect(x, '#5e4228', x0 + w - 1, y0, 1, y1 - y0);
      if (!up) rect(x, '#946e48', x0, y0, w, 1);
      if (!dn) { rect(x, '#5e4228', x0, py + 12, w, 3); rect(x, '#46311e', x0, py + 15, w, 1); }
      if ((r * 5 + c) % 3 === 0) { rect(x, '#e9e2d0', x0 + 3, py + 4, 5, 6); rect(x, '#c9cfdf', x0 + 4, py + 5, 3, 1); rect(x, '#c9cfdf', x0 + 4, py + 7, 3, 1); } // papers
      return;
    }
    rect(x, '#7a5a3a', px, py + 2, TS, 10); rect(x, '#946e48', px, py + 2, TS, 1); rect(x, '#5e4228', px, py + 12, TS, 3);
    if (!lf) rect(x, '#946e48', px, py + 2, 1, 13); if (!rt) rect(x, '#46311e', px + TS - 1, py + 2, 1, 13);
  }
  function propColumn(x, c, r, oyR) { const px = c * TS, py = TOP + r * TS - oyR; rect(x, '#3d4878', px + 2, py - 14, 12, 29); rect(x, '#4d5a8c', px + 2, py - 14, 3, 29); rect(x, '#2a3158', px + 11, py - 14, 3, 29); }

  function buildStatic() {
    BW = L.cols * TS; BH = TOP + L.rows * TS;
    let fx; [floorL, fx] = mk(BW, BH);
    seed = 7;
    for (let r = 0; r < L.rows; r++) for (let c = 0; c < L.cols; c++) {
      const ch = L.at(c, r);
      if (isWallish(ch)) drawWall(fx, c, r);
      else drawFloorTile(fx, c, r, ch === ',' || ch === '~' ? ch : '.'); // 'Q' (curved glass) gets floor under the curve
    }
    drawWindows(fx); drawCurve(fx); drawBoards(fx); drawScreen(fx); drawDoor(fx);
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
    if (screenBox) g1(screenBox.x + screenBox.w / 2, screenBox.y + screenBox.h / 2, screenBox.w * .45, 'rgba(98,255,229,.12)');
    // spots
    coffeeSpots = []; loungeSpots = [];
    for (let r = 0; r < L.rows; r++) for (let c = 0; c < L.cols; c++) {
      const ch = L.at(c, r); if (!L.walkable(c, r) || ch === 'h' || ch === 'd') continue;
      const near = (k) => [[0, 1], [1, 0], [0, -1], [-1, 0]].some(([a, z]) => L.at(c + a, r + z) === k);
      if (near('C') || near('c')) coffeeSpots.push([c, r]);
      // lounge: floor tiles not next to a seat row
      if (!near('h') && !near('D') && !near('S') && !near('T')) loungeSpots.push([c, r]);
    }
    if (!coffeeSpots.length) coffeeSpots = loungeSpots.slice();
  }

  // The front screen shows the current hero line (English + Arabic), cross-fading when it changes
  let screenTextRaw = 'CAPSTONE WEEK', screenNow = { en: 'Capstone Week', ar: CFG.eventTitleAr || '', t: -9 }, screenPrev = null;
  function setScreenText(t, ar) {
    screenTextRaw = String(t || '');
    const en = screenTextRaw.trim(), a = String(ar || '').trim();
    if (en === screenNow.en && a === screenNow.ar) return;
    screenPrev = screenNow; screenNow = { en, ar: a, t: T };
  }

  // ------------------------------------------------------------ PEOPLE
  const seatOf = (id) => (id && typeof id === 'object' ? id : (id && L.byId[id]) || null);
  function seatTile(c, r) { for (const ch of chars.values()) if (ch.seat && ch.seat.c === c && ch.seat.r === r) return true; return false; }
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
        ch = { id, name: p.name, track: p.track, roam: !!p.roam, of: p.of || null, look: PX.normalizeLook(p.look), seat, c: 0, r: 0, x: 0, y: 0, path: [], dir: 'down', anim: 0, state: 'idle', timer: rnd(2, 6), bubble: null, glow: 0, phase: Math.random() * 6, v: p.roam ? rnd(15, 17) : rnd(17, 21) };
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
      const near = L.path([f.c, f.r], (c, r) => L.walkable(c, r) && L.at(c, r) !== 'h' && !(c === f.c && r === f.r) && !seatTile(c, r) && !(c === ch.c && r === ch.r));
      if (!near || !near.length) return;
      const [gc, gr] = near[near.length - 1];
      walkTo(ch, atTile(gc, gr), 'away'); ch.face = f.c > gc ? 'right' : f.c < gc ? 'left' : f.r > gr ? 'down' : 'up';
      ch.timer = rnd(9, 14); ch.friend = friend.id; ch.advise = ch.track === 'staff';
    } else {
      const spot = pick(coffeeSpots); if (!spot) return;
      walkTo(ch, atTile(spot[0], spot[1]), 'away'); ch.face = 'up'; ch.timer = rnd(8, 13); ch.friend = null;
      setTimeout(() => { if (ch.state === 'away') say(ch.id, pick(['☕', 'كرك ☕', 'كرك وأرجع للكود ☕']), 3); }, 6000);
    }
  }
  // ---- requests between people: a pixel data packet flies desk → desk (POST /invite, 200 OK …)
  const packets = [], links = [];
  const genderOf = (ch) => {
    const r = (CFG.roster || []).find((x) => x.name === ch.name || x.ar === ch.name);
    if (r && r.g) return r.g;
    return ch.look && ch.look.style === 'abaya' ? 'f' : 'm';
  };
  let flowT = 3;
  function packet(fromId, toId, label, color, onArrive) {
    if (!chars.get(fromId) || !chars.get(toId)) { if (onArrive) setTimeout(onArrive, 300); return; }
    packets.push({ a: fromId, z: toId, t: 0, dur: label ? 1.7 : 1.3, label, color: color || '#62FFE5', cb: onArrive });
  }
  function link(aId, zId, color, secs) { links.push({ a: aId, z: zId, color: color || '#31CC66', until: T + (secs || 5) }); }
  const chest = (ch) => [ch.x, (ch.state === 'seated' && ch.seat ? seatFeet(ch.seat) : ch.y) - 13];
  function packetPos(p) {
    const a = chars.get(p.a), z = chars.get(p.z); if (!a || !z) return null;
    const [ax, ay] = chest(a), [zx, zy] = chest(z), u = Math.min(1, p.t / p.dur), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    const lift = Math.min(40, 10 + Math.hypot(zx - ax, zy - ay) * .25);
    return [ax + (zx - ax) * e, ay + (zy - ay) * e - Math.sin(Math.PI * u) * lift, u];
  }
  function drawPackets() {
    // links: a dashed, moving line between two people who said 200 OK
    for (let i = links.length - 1; i >= 0; i--) {
      const l = links[i], a = chars.get(l.a), z = chars.get(l.z);
      if (!a || !z || l.until < T) { links.splice(i, 1); continue; }
      const [ax, ay] = chest(a), [zx, zy] = chest(z), n = Math.max(2, Math.floor(Math.hypot(zx - ax, zy - ay) / 2));
      b.globalAlpha = Math.min(1, (l.until - T) / 1.2) * .85; b.fillStyle = l.color;
      for (let k = 0; k <= n; k++) if (((k + Math.floor(T * 12)) % 4) < 2) b.fillRect(Math.round(ax + (zx - ax) * k / n), Math.round(ay + (zy - ay) * k / n), 1, 1);
      b.globalAlpha = 1;
    }
    for (const p of packets) {
      const q = packetPos(p); if (!q) continue;
      const x = Math.round(q[0]), y = Math.round(q[1]);
      if (!p.label) { // ambient data pulse: a glowing bit with a short comet trail, no envelope, no names
        if (global.HuddleGlow) { b.globalCompositeOperation = 'lighter'; global.HuddleGlow(b, x, y, 9, p.rgb, .55); b.globalCompositeOperation = 'source-over'; }
        b.fillStyle = p.color; b.fillRect(x - 2, y - 1, 5, 3); b.fillRect(x - 1, y - 2, 3, 5);
        b.fillStyle = '#ffffff'; b.fillRect(x - 1, y - 1, 3, 3);
        for (let k = 0; k < 2; k++) parts.push({ x: x + rnd(-1.5, 1.5), y: y + rnd(-1.5, 1.5), vx: rnd(-3, 3), vy: rnd(-3, 3), life: .55, max: .55, c: k ? '#ffffff' : p.color });
        continue;
      }
      // envelope: 7×5 with a fold
      b.fillStyle = '#0d1430'; b.fillRect(x - 4, y - 3, 9, 7);
      b.fillStyle = p.color; b.fillRect(x - 3, y - 2, 7, 5);
      b.fillStyle = '#ffffff'; b.fillRect(x - 3, y - 2, 1, 1); b.fillRect(x - 2, y - 1, 1, 1); b.fillRect(x - 1, y, 1, 1); b.fillRect(x, y + 1, 1, 1); b.fillRect(x + 1, y, 1, 1); b.fillRect(x + 2, y - 1, 1, 1); b.fillRect(x + 3, y - 2, 1, 1);
      if (Math.random() < .7) parts.push({ x: x + rnd(-2, 2), y: y + rnd(-1, 2), vx: rnd(-4, 4), vy: rnd(-2, 6), life: .5, max: .5, c: p.color });
    }
  }
  function kudos(fromId, toId) {
    const a = chars.get(fromId), z = chars.get(toId);
    if (z) { z.glow = 6; burst(z.x, z.y - 22, 18, '#FAAC37'); }
  }

  // The OG (staff with roam: true) walks desk to desk: «شلون الأمور؟» … and they answer
  const OG = (global.HUDDLE_MESSAGES && global.HUDDLE_MESSAGES.og) || { any: ['شلون الأمور؟'], m: [], f: [], replies: ['الحمدلله تمام 👍'] };
  const arFirst = (n) => {
    const r = (CFG.roster || []).find((x) => x.name === n || x.ar === n);
    if (r && r.arFirst) return r.arFirst;
    if (r && r.ar) return r.ar.split(/\s+/)[0];
    return global.HuddleUtil ? global.HuddleUtil.firstName(n) : String(n).split(' ')[0];
  };
  function rounds(ch, dt) {
    ch.timer -= dt;
    if (ch.state === 'checkin') {
      const t = chars.get(ch.target);
      if (t && !ch.replied && ch.timer < 2.6) { ch.replied = true; say(t.id, pick(OG.replies), 3.2); }
      if (ch.timer <= 0) { ch.state = 'idle'; ch.timer = rnd(7, 13); }
      return;
    }
    if (ch.timer > 0) return;
    const seated = [...chars.values()].filter((c) => c.state === 'seated' && c.track !== 'staff' && c.seat && !c.seat.staff);
    if (!seated.length) { ch.timer = rnd(4, 8); const s = pick(loungeSpots); if (s) walkTo(ch, atTile(s[0], s[1]), 'idle'); return; }
    ch.visited = ch.visited || {};
    seated.sort((a, z) => (ch.visited[a.id] || 0) - (ch.visited[z.id] || 0) || Math.random() - .5);
    const t = seated[0], f = t.seat;
    // stand beside the pod, level with the person (never squeezed against a wall)
    const ok = (c, r) => L.walkable(c, r) && L.at(c, r) !== 'h' && !seatTile(c, r) && !(c === f.c && r === f.r) && !'#WSB'.includes(L.at(c, r - 1)) && !'#WSB'.includes(L.at(c, r + 1));
    const near = L.path([f.c, f.r], (c, r) => ok(c, r) && r === f.r) || L.path([f.c, f.r], ok);
    ch.visited[t.id] = T;
    if (!near || !near.length) { ch.timer = 1; return; }
    const [gc, gr] = near[near.length - 1];
    walkTo(ch, atTile(gc, gr), 'checkin');
    ch.face = f.c > gc ? 'right' : f.c < gc ? 'left' : f.r > gr ? 'down' : 'up';
    ch.target = t.id; ch.replied = false; ch.timer = 0; ch.asked = false;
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
        if (!ch.path.length) {
          ch.state = ch.next || 'idle'; ch.anim = 0; if (ch.state === 'seated') { ch.dir = 'down'; }
          if (lateIds.has(ch.id)) lateWelcome(ch);
          if (ch.state === 'away' && ch.advise) advise(ch);
          if (ch.state === 'checkin') {
            const t = chars.get(ch.target); ch.dir = ch.face || 'down';
            if (t && t.state === 'seated') { const fem = t.look && t.look.style === 'abaya'; const own = fem ? OG.f : OG.m; const line = Math.random() < .7 && own.length ? pick(own) : pick(OG.any); say(ch.id, line.replace('{name}', arFirst(t.name)), 3.6); if (global.SFX && active) global.SFX.play('tick'); ch.timer = 6; }
            else { ch.state = 'idle'; ch.timer = .5; }
          }
        }
      } else {
        ch.x += dx / dist * step; ch.y += dy / dist * step;
        ch.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        ch.anim += dt * 4.2;
      }
      return;
    }
    if (ch.state === 'away') { ch.dir = ch.face || 'up'; ch.timer -= dt; if (ch.timer <= 0) goSit(ch); return; }
    if (ch.roam && (ch.state === 'idle' || ch.state === 'checkin')) { rounds(ch, dt); return; }
    if (ch.state === 'idle') {
      ch.timer -= dt;
      if (ch.timer <= 0) { ch.timer = rnd(10, 18); const s = pick(loungeSpots); if (s) walkTo(ch, atTile(s[0], s[1]), 'idle'); }
    }
  }

  // ------------------------------------------------------------ LAB LIFE
  // Short moments from the course content (messages.js → scenes / solo). Only between people of the
  // SAME track and the SAME gender, sitting closest to each other. One line on screen at a time.
  const LIFE = global.HUDDLE_MESSAGES || {};
  const pops = [];
  let scene = null, nextScene = rnd(14, 20), nextSolo = rnd(8, 12), nextVisit = rnd(12, 18);
  const lateIds = new Map();
  const recent = [];
  const trOf = (c) => (c.track === 'cyber' ? 'cyber' : 'ds');
  const seatedTrainees = () => [...chars.values()].filter((c) => c.state === 'seated' && c.seat && !c.seat.staff && c.track !== 'staff');
  const d2 = (a, z) => (a.seat.c - z.seat.c) ** 2 + (a.seat.r - z.seat.r) ** 2;
  const roles = (sc) => Math.max(...sc.lines.map(([r]) => Math.max(...[].concat(r))));
  function startScene() {
    const sat = seatedTrainees().filter((c) => (!c.bubble || c.bubble.until < T) && !(c.busyUntil > T));
    for (const a of sat.sort(() => Math.random() - .5)) {
      const mates = sat.filter((c) => c !== a && trOf(c) === trOf(a) && genderOf(c) === genderOf(a)).sort((x, y) => d2(a, x) - d2(a, y));
      const list = ((LIFE.scenes || {})[trOf(a)] || []).filter((sc) => roles(sc) <= mates.length);
      if (!list.length) continue;
      const fresh = list.filter((sc) => !recent.includes(sc)), sc = pick(fresh.length ? fresh : list);
      recent.push(sc); if (recent.length > 5) recent.shift();
      scene = { sc, cast: [a, ...mates.slice(0, roles(sc))].map((c) => c.id), i: 0, t: 0 };
      return true;
    }
    return false;
  }
  function stepScene(dt) {
    scene.t -= dt; if (scene.t > 0) return;
    const sc = scene.sc, ln = sc.lines[scene.i];
    if (!ln) { if (sc.report) packet(scene.cast[sc.report[0]], scene.cast[sc.report[1]], '📝 report', '#2D4BFD'); scene = null; nextScene = rnd(26, 45); return; }
    const who = [].concat(ln[0]).map((k) => chars.get(scene.cast[k]));
    if (who.some((c) => !c || c.state !== 'seated')) { scene = null; nextScene = rnd(10, 20); return; } // someone got up: let it go
    const secs = Math.min(4.8, 2.6 + String(ln[1]).length * .05);
    who.forEach((c) => say(c.id, ln[1], secs));
    if (scene.i === 0 && sc.fx) { pops.push({ id: who[0].id, kind: sc.fx, label: sc.label || '', t0: T, until: T + 6 }); burst(...popAt(who[0]), 10, sc.fx === 'chart' ? '#C466EF' : '#2D4BFD'); }
    if (global.SFX && active) global.SFX.play(scene.i === 0 ? (sc.fx === 'flag' ? 'coin' : sc.fx === 'chart' ? 'sparkle' : 'pop') : 'tick');
    scene.i++; scene.t = secs + .45;
  }
  function advise(t) {
    t.advise = false;
    const who = chars.get(t.friend), A = LIFE.advice || {};
    if (!who || who.state !== 'seated') return;
    who.busyUntil = T + 12; t.timer = 10;
    say(t.id, pick(A[t.of] || A.ds || ['👍']), 4.6);
    if (global.SFX && active) global.SFX.play('tick');
    setTimeout(() => { if (who.state === 'seated' && chars.get(who.id)) say(who.id, pick(A.replies || ['👍']), 3.2); }, 5000);
  }
  // «أهلاً بالمتأخر 😄» from the OG once a latecomer reaches their seat, and they answer
  function lateWelcome(ch) {
    const text = lateIds.get(ch.id); lateIds.delete(ch.id);
    const og = [...chars.values()].find((c) => c.roam && c.state !== 'pending');
    const L2 = LIFE.late || {};
    if (og) say(og.id, text.replace('{name}', arFirst(ch.name)), 3.8); else say(ch.id, text, 3.4);
    if (global.SFX && active) global.SFX.play('pop');
    ch.busyUntil = T + 10;
    setTimeout(() => { if (chars.get(ch.id)) say(ch.id, pick(L2.replies || ['😅']), 3.4); }, 4000);
  }
  function popAt(ch) {
    const s = ch.seat; if (!s) return [ch.x, ch.y - 26];
    const dir = s.face === 'right' ? 1 : s.face === 'left' ? -1 : 0;
    return [tx(s.c) + dir * 14, seatFeet(s) - 15];
  }
  // a little picture rises from the person's desk: a CTF flag, a bar chart, a root shell, a shield
  function drawPops() {
    for (let i = pops.length - 1; i >= 0; i--) {
      const p = pops[i], ch = chars.get(p.id);
      if (!ch || p.until < T || ch.state !== 'seated') { pops.splice(i, 1); continue; }
      const age = T - p.t0, k = Math.min(1, age * 2.5), [x0, y0] = popAt(ch), x = Math.round(x0), y = Math.round(y0 - k * 5 - Math.sin(age * 2) * .8);
      b.globalAlpha = Math.min(1, (p.until - T) / .7, k);
      if (p.kind === 'flag') {
        rect(b, '#d8dce8', x - 3, y - 12, 1, 13); rect(b, '#9aa3bd', x - 4, y, 3, 1);
        for (let r = 0; r < 5; r++) { const w = Math.round(Math.sin(age * 6 + r * .8)); rect(b, r % 2 ? '#2D4BFD' : '#5b7bff', x - 2, y - 12 + r, 7 + w, 1); }
        rect(b, '#ffffff', x, y - 10, 1, 1);
      } else if (p.kind === 'chart') {
        const hs = [3, 5, 4, 9]; rect(b, '#0b1230', x - 6, y - 11, 13, 12);
        hs.forEach((h, j) => { const hh = Math.max(1, Math.round(h * Math.min(1, age * 1.5 - j * .15))); rect(b, j === 3 ? '#e6b3ff' : '#C466EF', x - 5 + j * 3, y - hh, 2, hh); });
        rect(b, '#ffffff', x - 6, y, 13, 1);
      } else if (p.kind === 'root') {
        rect(b, '#0b1230', x - 6, y - 9, 13, 10); rect(b, '#1b2a50', x - 6, y - 9, 13, 1);
        rect(b, '#8FA0FF', x - 4, y - 6, 3, 1); rect(b, '#8FA0FF', x - 4, y - 4, 6, 1); if (Math.sin(T * 8) > 0) rect(b, '#8FA0FF', x - 4, y - 2, 2, 1);
      } else {
        rect(b, '#2D4BFD', x - 4, y - 10, 9, 6); rect(b, '#2D4BFD', x - 3, y - 4, 7, 2); rect(b, '#2D4BFD', x - 2, y - 2, 5, 1); rect(b, '#2D4BFD', x - 1, y - 1, 3, 1);
        rect(b, '#ffffff', x - 2, y - 7, 1, 1); rect(b, '#ffffff', x - 1, y - 6, 1, 1); rect(b, '#ffffff', x, y - 7, 1, 1); rect(b, '#ffffff', x + 1, y - 8, 1, 1); rect(b, '#ffffff', x + 2, y - 9, 1, 1);
      }
      b.globalAlpha = 1;
    }
  }
  // the screen edge each trainee looks at: DS screens flicker in purple charts, Cyber screens in green terminal
  function drawScreens() {
    for (const ch of chars.values()) {
      const s = ch.seat; if (ch.state !== 'seated' || !s || s.staff || (s.face !== 'left' && s.face !== 'right')) continue;
      const lx = s.face === 'right' ? (s.c + 1) * TS + 9 : (s.c - 1) * TS + 6, y0 = TOP + s.r * TS + 4, cy = trOf(ch) === 'cyber';
      for (let k = 0; k < 7; k++) {
        const on = ((k * 3 + Math.floor(T * (cy ? 4 : 1.5) + ch.phase * 3)) % 5) !== 0;
        b.fillStyle = cy ? (on ? (k % 2 ? '#2D4BFD' : '#8FA0FF') : '#101a4a') : on ? (k % 2 ? '#C466EF' : '#e6b3ff') : '#3a1d4a';
        b.fillRect(lx, y0 + k, 1, 1);
      }
    }
  }
  function life(dt) {
    if (!active) return;
    if (scene) stepScene(dt);
    else if ((nextScene -= dt) <= 0) { if (!startScene()) nextScene = rnd(6, 10); }
    if ((nextSolo -= dt) <= 0) {
      nextSolo = rnd(13, 22);
      const busy = new Set(scene ? scene.cast : []), sat = seatedTrainees().filter((c) => !busy.has(c.id) && (!c.bubble || c.bubble.until < T));
      const c = sat.length ? pick(sat) : null, list = c && ((LIFE.solo || {})[trOf(c)] || []);
      if (c && list.length) say(c.id, pick(list), 3.4);
    }
  }
  function popLabels(H) {
    const fs = Math.max(11, remPx * .9);
    for (const p of pops) {
      if (!p.label) continue; const ch = chars.get(p.id); if (!ch) continue;
      const [x, y] = popAt(ch), k = Math.min(1, (T - p.t0) * 2.5);
      H.tag(dctx, ox + x * scale, oy + (y - 5 * k - 15) * scale, fs, p.label, '#C466EF', scale * 40);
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
    if (s.staff) { drawStaff(ch, s, talking); return; }
    const bob = Math.sin(T * 5 + ch.phase) > .85 ? -1 : 0; // typing, calmly
    const face = talking ? 'down' : s.face;
    const fx = tx(s.c), fy = seatFeet(s) + (talking ? 0 : bob);
    PX.drawChar(b, ch.look, face, 0, fx, fy, 1);
    if (s.face === 'up') { // chair back in front of the person
      const col = (CFG.tracks[ch.track] || CFG.tracks.ds).color, px = s.c * TS, py = TOP + s.r * TS;
      rect(b, col, px + 3, py + 8, 10, 6); rect(b, PX.shade(col, .25), px + 3, py + 8, 10, 1); rect(b, PX.shade(col, -.3), px + 3, py + 13, 10, 1);
      rect(b, '#1a1f38', px + 5, py + 14, 6, 2);
    }
  }
  const seatFeet = (s) => TOP + s.r * TS + (s.staff ? (s.face === 'up' ? 17 : 15) : s.face === 'up' ? 16 : s.face === 'left' || s.face === 'right' ? 15 : 19);
  // Instructors: on a chair behind the long desk, side-on, with a laptop open in front of them
  function drawStaff(ch, s, talking) {
    if (s.face === 'up') { // behind the long front desk, facing the class: we see their back and the chair
      drawStaffDesk(s, false);
      PX.drawChar(b, ch.look, talking ? 'down' : 'up', 0, tx(s.c), seatFeet(s), 1);
      drawStaffChairBack(s);
      return;
    }
    drawStaffDesk(s, false);
    const dir = s.face === 'left' ? -1 : 1;
    PX.drawChar(b, ch.look, talking ? 'down' : s.face, 0, tx(s.c) + dir, seatFeet(s), 1);
    drawStaffChairBack(s);
  }
  function drawStaffChairBack(s) {
    if (s.face === 'up') { const px = s.c * TS, py = TOP + s.r * TS, chair = '#5a4632';
      rect(b, chair, px + 3, py + 9, 10, 6); rect(b, PX.shade(chair, .25), px + 3, py + 9, 10, 1); rect(b, '#1a1f38', px + 5, py + 15, 6, 1); return; }
    const px = s.c * TS, py = TOP + s.r * TS, dir = s.face === 'left' ? -1 : 1, cx = dir > 0 ? px + 1 : px + TS - 5, chair = '#3d4878';
    rect(b, chair, cx, py - 2, 4, 13); rect(b, PX.shade(chair, .2), cx, py - 2, 4, 1); rect(b, PX.shade(chair, -.3), cx + (dir > 0 ? 0 : 3), py - 1, 1, 12);
    rect(b, '#1a1f38', px + 7, py + 12, 2, 3);
  }
  function drawStaffDesk(s, empty) {
    if (s.face === 'up') { // laptop on the desk tile above, screen lit towards the instructor
      const px = s.c * TS, py = TOP + (s.r - 1) * TS;
      rect(b, '#c9cfdf', px + 4, py + 4, 8, 6); rect(b, '#9aa3bd', px + 4, py + 9, 8, 1);
      rect(b, '#0b1230', px + 4, py + 2, 8, 2); rect(b, '#62FFE5', px + 5, py + 3, 6, 1);
      rect(b, '#e9e2d0', px + 13, py + 5, 2, 3); rect(b, '#7a4a3e', px + 13, py + 5, 2, 1);
      if (empty) drawStaffChairBack(s);
      return;
    }
    const px = s.c * TS, py = TOP + s.r * TS, dir = s.face === 'left' ? -1 : 1, desk = (s.c + dir) * TS;
    const lx = dir > 0 ? desk + 3 : desk + 4;
    rect(b, '#c9cfdf', lx, py + 6, 8, 5); rect(b, '#9aa3bd', lx, py + 10, 8, 1);                 // laptop base
    rect(b, '#0b1230', dir > 0 ? lx + 7 : lx, py + 2, 2, 9); rect(b, '#62FFE5', dir > 0 ? lx + 7 : lx + 1, py + 3, 1, 7); // lid, screen lit towards them
    rect(b, '#e9e2d0', dir > 0 ? lx + 1 : lx + 5, py + 12, 2, 3); rect(b, '#7a4a3e', dir > 0 ? lx + 1 : lx + 5, py + 12, 2, 1); // karak
    rect(b, 'rgba(0,0,0,.3)', px + 2, py + 14, 12, 2);
    rect(b, PX.shade('#3d4878', -.25), px + 3, py + 9, 10, 3);                                       // seat
    if (empty) drawStaffChairBack(s);
  }

  function render() {
    if (display.width !== lastW || display.height !== lastH) resize();
    b.drawImage(floorL, 0, 0);
    // people grouped by tile row, drawn between the row prop layers
    order.length = 0;
    for (const ch of chars.values()) if (ch.state !== 'pending') order.push(ch);
    order.sort((a, z) => a.y - z.y);
    let k = 0;
    for (let r = 0; r < L.rows; r++) {
      if (rowL[r]) b.drawImage(rowL[r], 0, TOP + (r - 2) * TS);
      // taken chairs show the track colour even when the person is away
      for (const ch of chars.values()) if (ch.seat && ch.seat.r === r && ch.state !== 'seated' && ch.state !== 'pending') {
        if (ch.seat.staff) drawStaffDesk(ch.seat, true); else propChair(b, ch.seat.c, r, 0, PX.shade((CFG.tracks[ch.track] || CFG.tracks.ds).color, -.35));
      }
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
    drawScreens(); drawPops();
    drawPackets();

    dctx.setTransform(1, 0, 0, 1, 0, 0); dctx.imageSmoothingEnabled = false;
    dctx.drawImage(bgL, 0, 0);
    dctx.drawImage(buf, ox, oy, BW * scale, BH * scale);
    hud();
  }

  // Where a person's name tag goes: above the head, or under the chair for people with their
  // back to us (keeps the middle of each pod clear). Neighbouring seats are staggered.
  function tagSpot(ch) {
    const seated = ch.state === 'seated' && ch.seat;
    if (!seated) return { y: ch.y - PX.H, below: false, lvl: 0, head: ch.y - PX.H };
    const s = ch.seat, head = seatFeet(s) - PX.H;
    if (s.staff) return { y: head, below: false, lvl: 0, head };
    let k = 0; while (L.at(s.c - 1 - k, s.r) === 'h') k++;
    if (s.face === 'left' || s.face === 'right') { // vertical pods: back row → tag above the pod, front row → tag under it
      if (L.at(s.c, s.r - 1) === 'h') return { y: TOP + s.r * TS + TS + 1, below: true, lvl: 0, head };
      return { y: head, below: false, lvl: 0, head };
    }
    if (s.face === 'up') return { y: TOP + s.r * TS + TS, below: true, lvl: k % 2, head };
    return { y: head, below: false, lvl: k % 2, head };
  }

  function packetLabels(H) {
    const fs = Math.max(11, remPx * .95);
    for (const p of packets) {
      if (!p.label) continue;
      const q = packetPos(p); if (!q) continue;
      H.tag(dctx, ox + q[0] * scale, oy + (q[1] - 9) * scale, fs, p.label, p.color, scale * 80);
    }
  }
  function hud() {
    const H = global.HuddleHUD; if (!H) return;
    try { hudInner(H); } finally { packetLabels(H); popLabels(H); }
  }
  function hudInner(H) {
    drawScreenContent(H);
    const fs = Math.max(12, remPx * 1.1), maxW = TS * 2.3 * scale;
    // seated tags are fixed; tags of people walking about step up until they clear every other tag
    const ph = fs * 1.5, gap = ph * 1.06, placed = [], pos = new Map();
    const tagW = (ch) => { const l = global.HuddleUtil ? global.HuddleUtil.firstName(ch.name) : ch.name; dctx.font = `700 ${fs}px "CODED Type", "Plus Jakarta Sans", "Tajawal", sans-serif`; return Math.min(dctx.measureText(l).width + fs * 1.4, ch.track === 'staff' ? maxW * 2 : maxW); };
    const hits = (x, y, w) => placed.some((p) => Math.abs(p.x - x) < (p.w + w) / 2 + 2 && Math.abs(p.y - y) < ph + 1);
    const walkers = [];
    for (const ch of order) {
      const t = tagSpot(ch), sx = ox + ch.x * scale;
      const sy = t.below ? oy + t.y * scale + ph * .6 + t.lvl * gap : oy + t.y * scale - ph * .55 - t.lvl * gap;
      if (ch.state === 'seated' && ch.seat) { placed.push({ x: sx, y: sy, w: tagW(ch) }); pos.set(ch, sy); } else walkers.push([ch, sx, sy]);
    }
    walkers.sort((a, z) => z[0].y - a[0].y).forEach(([ch, sx, sy]) => { const w = tagW(ch); for (let k = 0; k < 2 && hits(sx, sy, w); k++) sy -= ph + 3; placed.push({ x: sx, y: sy, w }); pos.set(ch, sy); });
    for (const ch of order) {
      const t = tagSpot(ch), sx = ox + ch.x * scale, sy = pos.get(ch);
      const label = global.HuddleUtil ? global.HuddleUtil.firstName(ch.name) : ch.name;
      H.tag(dctx, sx, sy, fs, label, (CFG.tracks[ch.track] || {}).color || '#62FFE5', ch.track === 'staff' ? maxW * 2 : maxW);
    }
    // speech bubbles last, on top of every tag; a bubble that would cover another one moves up above it
    const boxes = [], bfs = fs * 1.15, bmax = scale * 70;
    for (const ch of order.slice().sort((a, z) => z.y - a.y)) {
      if (!ch.bubble || ch.bubble.until <= T) continue;
      const t = tagSpot(ch), sx = ox + ch.x * scale, sy = pos.get(ch);
      let tip = t.below ? oy + t.head * scale - fs * .1 : sy - ph / 2 - fs * .15;
      const sz = H.bubbleSize ? H.bubbleSize(dctx, bfs, ch.bubble.text, bmax) : { w: bmax, h: bfs * 2 };
      for (let k = 0; k < 4; k++) {
        const top = tip - bfs * .7 - sz.h, hit = boxes.find((q) => Math.abs(q.x - sx) < (q.w + sz.w) / 2 + 4 && top < q.y + q.h + 4 && top + sz.h > q.y - 4);
        if (!hit) break; tip = hit.y - 6;
      }
      boxes.push({ x: sx, y: tip - bfs * .7 - sz.h, w: sz.w, h: sz.h + bfs * .7 });
      H.bubble(dctx, sx, tip, bfs, ch.bubble.text, H.bubbleAlpha(ch.bubble, T), bmax);
    }
  }

  // The wall TV: crisp text at display resolution inside the pixel bezel
  function drawScreenContent(H) {
    if (!screenBox) return;
    const sb = screenBox, X = ox + sb.x * scale, Y = oy + sb.y * scale, W = sb.w * scale, Hh = sb.h * scale;
    const x = dctx; x.save();
    x.beginPath(); x.rect(X, Y, W, Hh); x.clip();
    const g = x.createLinearGradient(X, Y, X + W, Y + Hh); g.addColorStop(0, '#14243F'); g.addColorStop(1, '#0b1230'); x.fillStyle = g; x.fillRect(X, Y, W, Hh);
    const gb = x.createLinearGradient(X, 0, X + W, 0); gb.addColorStop(0, '#C466EF'); gb.addColorStop(1, '#2D4BFD'); x.fillStyle = gb; x.fillRect(X, Y + Hh - Math.max(2, Hh * .05), W, Math.max(2, Hh * .05));
    // left: brand block
    const pad = Hh * .16, bfs = Hh * .2;
    x.textBaseline = 'middle'; x.textAlign = 'left'; x.direction = 'ltr';
    if (!(global.Brand && global.Brand.draw(x, 'wordmark', '#ffffff', X + pad, Y + Hh * .34, bfs * 1.25, 'left'))) { x.font = `800 ${bfs}px "JetBrains Mono", monospace`; x.fillStyle = '#62FFE5'; x.fillText('CODED', X + pad, Y + Hh * .34); }
    x.font = `700 ${bfs * .85}px "CODED Type", "Plus Jakarta Sans", sans-serif`; x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText((CFG.eventTitle || 'Capstone Week').toUpperCase(), X + pad, Y + Hh * .62);
    const brandW = Math.max(x.measureText((CFG.eventTitle || '').toUpperCase()).width, bfs * 5.6) + pad * 2;
    x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(X + brandW, Y + pad, Math.max(1, Hh * .02), Hh - pad * 2);
    // live dot
    const on = Math.sin(T * 4) > -.2; x.fillStyle = on ? '#F72961' : 'rgba(247,41,97,.35)'; x.beginPath(); x.arc(X + W - pad - bfs * .3, Y + pad + bfs * .3, bfs * .28, 0, 6.283); x.fill();
    // right: the message, fading between lines
    const cx = X + brandW + (W - brandW) / 2, mw = W - brandW - pad * 3;
    const draw = (m, a) => {
      if (!m || a <= 0) return; x.globalAlpha = a; x.textAlign = 'center';
      const hasAr = !!m.ar; let efs = Hh * (hasAr ? .3 : .38);
      x.font = `800 ${efs}px "CODED Type", "Plus Jakarta Sans", sans-serif`;
      const ew = x.measureText(m.en).width; if (ew > mw) { efs = Math.max(Hh * .22, efs * mw / ew); x.font = `800 ${efs}px "CODED Type", "Plus Jakarta Sans", sans-serif`; }
      x.fillStyle = '#fff'; x.direction = 'ltr';
      x.fillText(H.fit(x, m.en, mw), cx, Y + Hh * (hasAr ? .33 : .47));
      if (hasAr) { x.font = `700 ${efs * .9}px "CODED Type", "Tajawal", "Reem Kufi", sans-serif`; x.fillStyle = '#62FFE5'; x.direction = 'rtl'; x.fillText(H.fit(x, m.ar, mw), cx, Y + Hh * .68); x.direction = 'ltr'; }
    };
    const k = Math.min(1, (T - screenNow.t) / .5);
    draw(screenPrev, 1 - k); draw(screenNow, k);
    x.globalAlpha = 1;
    x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(X, Y, W, Hh * .42); // glass sheen
    x.restore();
  }

  function update(dt) {
    T += dt; checkSky(dt);
    // ambient "current": small data pulses flowing between desks now and then (pure decoration)
    flowT -= dt;
    if (active && flowT <= 0) {
      flowT = rnd(3.5, 6.5);
      // pulses only flow girl ↔ girl or man ↔ man, never between a man and a woman; trainees only
      const sat = [...chars.values()].filter((c) => c.state === 'seated' && c.seat && !c.seat.staff && c.track !== 'staff');
      const a = sat.length ? pick(sat) : null, same = a ? sat.filter((c) => c !== a && genderOf(c) === genderOf(a)) : [];
      if (a && same.length && packets.filter((q) => !q.label).length < 2) { const z = pick(same); const col = trOf(a) === 'cyber' ? pick([['#2D4BFD', '45,75,253'], ['#8FA0FF', '143,160,255']]) : pick([['#C466EF', '196,102,239'], ['#e6b3ff', '230,179,255']]); packet(a.id, z.id, '', col[0]); packets[packets.length - 1].rgb = col[1]; packets[packets.length - 1].dur = 2.8; }
    }
    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i]; p.t += dt;
      if (p.t >= p.dur) { const z = chars.get(p.z); if (z && p.label) { const [zx, zy] = chest(z); burst(zx, zy, 16, p.color); z.glow = 4; } packets.splice(i, 1); if (p.cb) try { p.cb(); } catch (e) { console.error(e); } }
    }
    for (const ch of chars.values()) updateChar(ch, dt);
    life(dt);
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.vy += 30 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; if (p.life <= 0) parts.splice(i, 1); }
    // instructors walk over to one of their own trainees: Dr. Ammar with capstone advice, Ghareeb with techniques
    if (active && (nextVisit -= dt) <= 0) {
      nextVisit = rnd(30, 55);
      const busy = new Set(scene ? scene.cast : []);
      const teachers = [...chars.values()].filter((c) => c.track === 'staff' && !c.roam && c.state === 'seated' && c.of).sort(() => Math.random() - .5);
      for (const t of teachers) {
        const mine = seatedTrainees().filter((c) => trOf(c) === t.of && !busy.has(c.id) && !(c.busyUntil > T));
        if (!mine.length) continue;
        const who = pick(mine); who.busyUntil = T + 16; outing(t, 'friend', who); break;
      }
    }
    // newcomers walk in through the door while the classroom is on screen
    if (active) {
      pendingT -= dt;
      if (pendingT <= 0) { for (const ch of chars.values()) if (ch.state === 'pending') { enter(ch); pendingT = 2.5; break; } }
    }
    // now and then someone gets up for karak; instructors visit the pods
    nextOuting -= dt;
    if (nextOuting <= 0) {
      nextOuting = rnd(35, 70);
      const seated = [...chars.values()].filter((c) => c.state === 'seated' && !(scene && scene.cast.includes(c.id)));
      const n = Math.min(seated.length, 1);
      for (let i = 0; i < n; i++) {
        const ch = seated.splice(Math.floor(Math.random() * seated.length), 1)[0];
        if (ch.track !== 'staff') outing(ch, 'coffee'); // trainees go for karak; instructors visit below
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

  function checkSky(dt) {
    skyCheck -= dt; if (skyCheck > 0 || !global.HuddleSky || !L) return; skyCheck = 30;
    const ph = global.HuddleSky.phase; if (ph === skyNow) return; skyNow = ph; buildStatic();
  }
  /** Screen position (CSS px) of a seat or a person, for overlays (js/wow.js) */
  function seatScreen(id) {
    const s = L && L.byId && L.byId[id]; if (!s || !display) return null;
    return { x: (ox + (s.c * TS + TS / 2) * scale) / dpr, y: (oy + (TOP + s.r * TS + TS / 2) * scale) / dpr, tile: TS * scale / dpr };
  }
  function charScreen(uid) {
    const ch = chars.get(uid); if (!ch || !display) return null;
    return { x: (ox + ch.x * scale) / dpr, y: (oy + (ch.y - 12) * scale) / dpr, tile: TS * scale / dpr };
  }
  function roomBox() { return display ? { x: ox / dpr, y: oy / dpr, w: BW * scale / dpr, h: BH * scale / dpr } : null; }

  global.Classroom = {
    init, update, render, sync, say, kudos, setScreenText, packet, link, seatScreen, charScreen, roomBox,
    get flowing() { return packets.length; },
    get flowPairs() { return packets.filter((p) => !p.label).map((p) => [p.a, p.z]); },
    chars,
    get active() { return active; },
    set active(v) { if (v && !active) pendingT = .6; active = !!v; },
    setInsets(o) { insets = Object.assign({ l: 0, t: 0, r: 0, b: 0 }, o); if (display) resize(); },
    /** Send 1–3 people (or everyone with all=true) to the coffee corner */
    coffeeBreak(all) { const s = [...chars.values()].filter((c) => c.state === 'seated'); (all ? s : s.slice(0, 3)).forEach((c, i) => setTimeout(() => outing(c, 'coffee'), i * 250)); },
    /** Start a Lab moment now (key L-less helper for testing) */
    nextMoment() { nextScene = 0; },
    nextVisit() { nextVisit = 0; },
    /** Mark someone as arriving late: the OG greets them with text when they reach their seat */
    late(id, text) { lateIds.set(id, text); const ch = chars.get(id); if (ch && ch.state === 'seated') lateWelcome(ch); },
    get scene() { return scene && { lines: scene.sc.lines.length, i: scene.i, fx: scene.sc.fx, cast: scene.cast.slice() }; },
    get pending() { let n = 0; for (const c of chars.values()) if (c.state === 'pending') n++; return n; },
  };
})(window);
