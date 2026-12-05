/* =========================================================================
   CODED Capstone Huddle — Pixel engine
   Hand-made 16x24 sprites with Kuwaiti outfits:
     • dishdasha  — دشداشة + غترة / شماغ + عقال
     • suit       — بدلة رسمية + كرفتة
     • abaya      — عباية + حجاب
     • equate     — أفرول إكويت + خوذة (oil & gas work coverall)
   Sprites are drawn without outlines; a selective outline (a dark tint of
   each edge pixel's own colour) is added automatically when rendering.
   ========================================================================= */
(function (global) {
  'use strict';

  const W = 16, H = 24;

  // ---- Templates. Legend ------------------------------------------------
  // s skin · S skin shade · e eye · b brow · m mouth
  // y moustache spot · z beard spot · Z beard spot on shaded skin (all skin when beard = none)
  // h hair · H hair shade · j hair highlight
  // g headcloth (ghutra / hijab) · G its shade · K its deep shade
  // a agal cord · A second cord · k agal glint
  // r main garment · R its shade · D deep shade / seam · P placket / zip line
  // w shirt · t tie · c trim · C soft trim (front edge)
  // p trousers · q trousers shade · f shoes / boots · l belt
  // n hard hat · N hat shade / brim · Y hat highlight
  // v reflective strip · V its shade · u EQUATE badge · i badge white
  const BASE = {
    dishdasha: {
      down: [
        '................',
        '.......gg.......',
        '.....ggggGG.....',
        '....aaaaaaaa....',
        '...gAAkAAAAAG...',
        '...gGbbssbbGK...',
        '...gGsessesGK...',
        '...gGsessesGK...',
        '...gGZssSsZGK...',
        '...gGZymmyZGK...',
        '...gGGZzzZGGK...',
        '..ggGKKSSKKGgK..',
        '..gggGRrPRGggK..',
        '..rggGrrPrGggR..',
        '..rRgGrrPrGgDR..',
        '..rRgKrrPrKgDR..',
        '..rRKrrrrrrKDR..',
        '..sRrrrrrrrrDs..',
        '..SrrrrrrrrrrS..',
        '...rrrrrrrrrR...',
        '...rrrrrrrrrR...',
        '...RrrrrrrrDR...',
        '...DRRRRRRRRD...',
        '.....ff..ff.....',
      ],
      up: [
        '................',
        '.......gg.......',
        '.....GggggG.....',
        '....aaaaaaaa....',
        '...gAAAAAkAAG...',
        '...gggggggggK...',
        '...ggGggggGgK...',
        '...ggGggggGgK...',
        '...ggGggggGgK...',
        '...ggGggggGgK...',
        '..gggGggggGggK..',
        '..gggGggggGggK..',
        '..gggGggggGggK..',
        '..rKggGgggGgKR..',
        '..rRKgGggGgKDR..',
        '..rRrKgGGgKrDR..',
        '..rRrrKggKrrDR..',
        '..sRrrrKKrrrDs..',
        '..SrrrrrrrrrrS..',
        '...rrrrrrrrrR...',
        '...rrrrrrrrrR...',
        '...RrrrrrrrDR...',
        '...DRRRRRRRRD...',
        '.....ff..ff.....',
      ],
      side: [
        '................',
        '......gg........',
        '....gggggG......',
        '...aaaaaaaaa....',
        '..gAAkAAAAAA....',
        '..ggggGKssbb....',
        '..gggGGKsses....',
        '..gggGGKsses....',
        '..gggGGKZssss...',
        '..gggGGKZsym....',
        '..ggggGKZzz.....',
        '..gggggGKS......',
        '...gggggGRrr....',
        '...gggDrrRrr....',
        '...ggGDrrRrr....',
        '...gGrDrrRrr....',
        '...GrrDrrRrr....',
        '...rrrDrrRrr....',
        '...rrrrssrrr....',
        '...rrrrSSrrR....',
        '...rrrrrrrrR....',
        '...RrrrrrrrRR...',
        '...DRRRRRRRRD...',
        '......ffff......',
      ],
    },
    suit: {
      down: [
        '................',
        '................',
        '.....hhhhhh.....',
        '....hhhjjhhh....',
        '....hjhhhhhH....',
        '....hbbssbbh....',
        '....SsessesS....',
        '....SsessesS....',
        '....sZssSsZs....',
        '.....ZymmyZ.....',
        '......ZzzZ......',
        '......wSSw......',
        '...rrLwttwLrr...',
        '..rDrLwttwLrDr..',
        '..rDrrLttLrrDr..',
        '..rDrrrLtLrrDr..',
        '..rDrrrrPrrrDr..',
        '..sDrrrrPrrrDs..',
        '..SDRRRRRRRRDS..',
        '....pppppppp....',
        '....pppqqppp....',
        '....ppq..qpp....',
        '....ppq..qpp....',
        '....fff..fff....',
      ],
      up: [
        '................',
        '................',
        '.....hhhhhh.....',
        '....hhhjjhhh....',
        '....hjhhhhhH....',
        '....hhhhhhhH....',
        '....ShhhhhHS....',
        '....ShhhhhHS....',
        '....shhhhhHs....',
        '.....HhhhhH.....',
        '......sSSs......',
        '......wSSw......',
        '...rrrwwwwrrr...',
        '..rDrrrrrrrrDr..',
        '..rDrrrrrrrrDr..',
        '..rDrrrrrrrrDr..',
        '..rDrrrrPrrrDr..',
        '..sDrrrrPrrrDs..',
        '..SDRRRRPRRRDS..',
        '....pppppppp....',
        '....pppqqppp....',
        '....ppq..qpp....',
        '....ppq..qpp....',
        '....fff..fff....',
      ],
      side: [
        '................',
        '................',
        '.....hhhhh......',
        '....hhhhjhh.....',
        '....hhhhhhhhh...',
        '....hhhhssbb....',
        '.....hhSsses....',
        '.....hSSsses....',
        '......sZsssss...',
        '......Zsssym....',
        '......ZZzzz.....',
        '.......SSw......',
        '.....rrrRwt.....',
        '.....rDrrRt.....',
        '.....rDrrRt.....',
        '.....rDrrRr.....',
        '.....rDrrRr.....',
        '.....rDrrRr.....',
        '.....RRssRR.....',
        '.....ppSSpp.....',
        '.....pppppp.....',
        '.....pppppp.....',
        '.....ppppp......',
        '......fffff.....',
      ],
    },
    abaya: {
      down: [
        '................',
        '......gggg......',
        '....ggggggGG....',
        '...ggggggggGK...',
        '...ggggGGGgGK...',
        '...ggGbssbGGK...',
        '...gGsessesGK...',
        '...gGsessesGK...',
        '...gGSssSsSGK...',
        '...gGGsmmsGGK...',
        '...ggGGSSGGgK...',
        '..ggggGKKGgggK..',
        '..ggggggGggggK..',
        '..rgggggGggggR..',
        '..rRggggGgggDR..',
        '..rRrgggGggrDR..',
        '..cRrrgGGgrrDc..',
        '..sRrrrKKrrrDs..',
        '..SrrrrrCrrrrS..',
        '..rrrrrrCrrrrR..',
        '..rrrrrrCrrrrR..',
        '..RrrrrrCrrrDR..',
        '..DRRRRRCRRRRD..',
        '.....ff..ff.....',
      ],
      up: [
        '................',
        '......gggg......',
        '....ggggggGG....',
        '...ggggggggGK...',
        '...gggggggggK...',
        '...ggggggggGK...',
        '...gggggggGGK...',
        '...gggggggGGK...',
        '...ggGggggGGK...',
        '...ggGggggGGK...',
        '...ggGggggGgK...',
        '..gggGggggGggK..',
        '..gggGggggGggK..',
        '..rggGggggGggR..',
        '..rRgGggggGgDR..',
        '..rRrgGggGgrDR..',
        '..cRrrgGGgrrDc..',
        '..sRrrrKKrrrDs..',
        '..SrrrrrrrrrrS..',
        '..rrrrrrrrrrrR..',
        '..rrrrrrrrrrrR..',
        '..RrrrrrrrrrDR..',
        '..DRRRRRRRRRRD..',
        '.....ff..ff.....',
      ],
      side: [
        '................',
        '.....gggg.......',
        '....gggggGG.....',
        '...ggggggggG....',
        '..ggggggGGGG....',
        '..gggggGKsbs....',
        '..ggggGGKses....',
        '..ggggGGKses....',
        '..ggggGGKssss...',
        '..ggggGGKssm....',
        '..gggggGGKSs....',
        '..ggggggGGGK....',
        '..gggggggggG....',
        '...rggggggGr....',
        '...rrgggggGr....',
        '...rrrDgGRrr....',
        '...rrrDrrRrr....',
        '...rrrDccRrr....',
        '...rrrrssrrr....',
        '...rrrrSSrrR....',
        '...rrrrrrrrR....',
        '..RrrrrrrrrRR...',
        '..DRRRRRRRRRD...',
        '.....ffff.......',
      ],
    },
    equate: {
      down: [
        '................',
        '.....nnYnnn.....',
        '....nnnYnnnN....',
        '....nnnnnnNN....',
        '...NNNNNNNNNN...',
        '....hbbssbbh....',
        '....hsessesh....',
        '....SsessesS....',
        '....sZssSsZs....',
        '.....ZymmyZ.....',
        '......ZzzZ......',
        '......rSSr......',
        '...rrrrrPrrrr...',
        '..rDruurPrrrDr..',
        '..rDruirPrrrDr..',
        '..vvvvvvVvvvvv..',
        '..VVVVVVVVVVVV..',
        '..rDrrrrPrrrDr..',
        '..sDllllPlllDs..',
        '..S.rrrrPrrr.S..',
        '....vvv..vvv....',
        '....VVV..VVV....',
        '....fff..fff....',
        '...ffff..ffff...',
      ],
      up: [
        '................',
        '.....nnYnnn.....',
        '....nnnYnnnN....',
        '....nnnnnnNN....',
        '...NNNNNNNNNN...',
        '....hhhhhhhH....',
        '....hhhhhhhH....',
        '....ShhhhhHS....',
        '....shhhhhHs....',
        '.....HhhhhH.....',
        '......sSSs......',
        '......rrrr......',
        '...rrrrrrrrrr...',
        '..rDrrrrrrrrDr..',
        '..rDrrrrrrrrDr..',
        '..vvvvvvvvvvvv..',
        '..VVVVVVVVVVVV..',
        '..rDrrrrrrrrDr..',
        '..sDllllllllDs..',
        '..S.rrrrrrrr.S..',
        '....vvv..vvv....',
        '....VVV..VVV....',
        '....fff..fff....',
        '...ffff..ffff...',
      ],
      side: [
        '................',
        '.....nnnnY......',
        '....nnnnnYn.....',
        '....nnnnnnnN....',
        '...NNNNNNNNNNN..',
        '....hhhhssbb....',
        '.....hhSsses....',
        '.....hSSsses....',
        '......sZsssss...',
        '......Zsssym....',
        '......ZZzzz.....',
        '.......SSr......',
        '.....rrrrrr.....',
        '.....rDrrRu.....',
        '.....rDrrRr.....',
        '.....vvvvvv.....',
        '.....VVVVVV.....',
        '.....rDrrRr.....',
        '.....llssll.....',
        '.....rrSSrr.....',
        '.....rrrrrr.....',
        '.....vvvvvv.....',
        '.....VVVVVV.....',
        '.....fffffff....',
      ],
    },
  };

  // ---- Walk frames: patches over frame 0 (row strings or [x, y, ch] pixels)
  const FRONT_ARMS_1 = [[2, 16, 's'], [2, 17, 'S'], [2, 18, 'r'], [13, 17, 'R'], [13, 18, 's'], [13, 19, 'S']];
  const FRONT_ARMS_2 = [[13, 16, 's'], [13, 17, 'S'], [13, 18, 'r'], [2, 17, 'r'], [2, 18, 's'], [2, 19, 'S']];
  const WALK = {
    dishdasha: {
      down: [{ 23: '.....ff.........', px: FRONT_ARMS_1 }, { 23: '.........ff.....', px: FRONT_ARMS_2 }],
      up: [{ 23: '.....ff.........', px: FRONT_ARMS_1 }, { 23: '.........ff.....', px: FRONT_ARMS_2 }],
      side: [
        { 14: '...ggDrrRrrr....', 15: '...gDrrRrrrr....', 16: '...DrrRrrrrr....', 17: '...rssrrrrrr....', 18: '...rSSrrrrrr....', 19: '...rrrrrrrrR....',
          21: '...RrrrrrrrrRR..', 22: '..DRRRRRRRRRRD..', 23: '..ff.......fff..' },
        { 14: '...ggGrDrrRr....', 15: '...gGrrDrrRr....', 16: '...GrrrrDrrR....', 17: '...rrrrrrDss....', 18: '...rrrrrrrSS....', 19: '...rrrrrrrrR....',
          21: '...RrrrrrrrrRR..', 22: '..DRRRRRRRRRRD..', 23: '...ff......fff..' },
      ],
    },
    abaya: {
      down: [{ 23: '.....ff.........', px: FRONT_ARMS_1 }, { 23: '.........ff.....', px: FRONT_ARMS_2 }],
      up: [{ 23: '.....ff.........', px: FRONT_ARMS_1 }, { 23: '.........ff.....', px: FRONT_ARMS_2 }],
      side: [
        { 16: '...rrDrrRrrr....', 17: '...rDccRrrrr....', 18: '...rssrrrrrr....', 19: '...rSSrrrrrR....',
          21: '..RrrrrrrrrrRR..', 22: '..DRRRRRRRRRRD..', 23: '..ff.......fff..' },
        { 16: '...rrrrDrrRr....', 17: '...rrrrrDccr....', 18: '...rrrrrrrss....', 19: '...rrrrrrrSS....',
          21: '..RrrrrrrrrrRR..', 22: '..DRRRRRRRRRRD..', 23: '...ff......fff..' },
      ],
    },
    suit: {
      down: [
        { 21: '....ppq..qpp....', 22: '....ppq.........', 23: '....fff..fff....', px: [[2, 16, 's'], [2, 17, 'S'], [13, 17, 'r'], [13, 18, 's']] },
        { 21: '....ppq..qpp....', 22: '.........qpp....', 23: '....fff..fff....', px: [[13, 16, 's'], [13, 17, 'S'], [2, 17, 'r'], [2, 18, 's']] },
      ],
      up: [
        { 22: '....ppq.........', px: [[2, 16, 's'], [2, 17, 'S'], [13, 17, 'r'], [13, 18, 's']] },
        { 22: '.........qpp....', px: [[13, 16, 's'], [13, 17, 'S'], [2, 17, 'r'], [2, 18, 's']] },
      ],
      side: [
        { 14: '.....DrrRrt.....', 15: '....DrrRrrr.....', 16: '....rRrrrrr.....', 17: '....ssrrrrr.....', 18: '....SSRRRRR.....',
          19: '.....pppppp.....', 20: '.....qqpppp.....', 21: '....qqq.ppp.....', 22: '....qq....pp....', 23: '...fff....fff...' },
        { 14: '.....rrDrRt.....', 15: '.....rrrDrR.....', 16: '.....rrrrDrr....', 17: '.....rrrrrss....', 18: '.....RRRRRSS....',
          19: '.....pppppp.....', 20: '.....ppppqq.....', 21: '....ppp.qqq.....', 22: '....pp....qq....', 23: '...fff....fff...' },
      ],
    },
    equate: {
      down: [
        { 22: '....fff..fff....', 23: '...ffff.........', px: [[2, 17, 'r'], [2, 18, 's'], [2, 19, 'S'], [13, 18, 'r'], [13, 19, '.'], [13, 17, 's'], [13, 16, 'v']] },
        { 22: '....fff..fff....', 23: '.........ffff...', px: [[13, 17, 'r'], [13, 18, 's'], [13, 19, 'S'], [2, 18, 'r'], [2, 19, '.'], [2, 17, 's'], [2, 16, 'v']] },
      ],
      up: [
        { 23: '...ffff.........', px: [[2, 18, 'r'], [2, 19, 's'], [13, 19, '.'], [13, 17, 's'], [13, 18, 'S']] },
        { 23: '.........ffff...', px: [[13, 18, 'r'], [13, 19, 's'], [2, 19, '.'], [2, 17, 's'], [2, 18, 'S']] },
      ],
      side: [
        { 17: '....DrrRrr......', 18: '....ssllll......', 19: '....SSrrrr......',
          20: '....rrr.rrr.....', 21: '....vvv.vvv.....', 22: '...VVV...VVV....', 23: '..fff.....ffff..' },
        { 17: '.....rrDrRr.....', 18: '.....llllss.....', 19: '.....rrrrSS.....',
          20: '....rrr.rrr.....', 21: '....vvv.vvv.....', 22: '...VVV...VVV....', 23: '..fff.....ffff..' },
      ],
    },
  };

  function applyPatch(rows, patch) {
    const out = rows.slice();
    Object.keys(patch).forEach((k) => { if (k !== 'px') out[+k] = patch[k]; });
    (patch.px || []).forEach(([x, y, ch]) => { const a = out[y].split(''); a[x] = ch; out[y] = a.join(''); });
    return out;
  }

  const STYLES = ['dishdasha', 'suit', 'abaya', 'equate'];
  const TEMPLATES = {};
  STYLES.forEach((s) => {
    TEMPLATES[s] = {};
    ['down', 'up', 'side'].forEach((d) => {
      const f0 = BASE[s][d];
      TEMPLATES[s][d] = [f0].concat(WALK[s][d].map((p) => applyPatch(f0, p)));
    });
  });

  // ---- Colour helpers ----------------------------------------------------
  function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgb2hex(r, g, b) { return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
  function shade(h, amt) { const [r, g, b] = hex2rgb(h); const t = amt < 0 ? 0 : 255, p = Math.abs(amt); return rgb2hex(r + (t - r) * p, g + (t - g) * p, b + (t - b) * p); }
  function mix(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); }
  function lum(h) { const [r, g, b] = hex2rgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }

  const INK = '#0b0e1d';   // night navy the outlines lean towards
  const COOL = '#3a4670';  // cool shadow tint

  // Fabric ramp: base, shade, deep shade, highlight. Whites go warm with cool shadows;
  // very dark fabrics get a lifted shade so folds still read at night.
  function ramp(base) {
    const L = lum(base);
    if (L > 0.82) { const b = mix(base, '#f1eadb', 0.6); return [b, mix(b, '#8e98b8', 0.32), mix(b, '#5d6788', 0.5), '#fffaf0']; }
    if (L < 0.16) return [base, mix(base, '#000000', 0.35), mix(base, '#000000', 0.55), mix(base, '#8a8fb0', 0.22)];
    return [base, mix(base, COOL, 0.3), mix(base, INK, 0.5), mix(base, '#fff6e6', 0.25)];
  }

  // ---- Palettes ----------------------------------------------------------
  // [base, shade] — natural range; tone 2 is a warm light-tan (حنطاوي), tone 3 a deep brown
  const SKINS = [
    ['#f2d0b0', '#d6a684'],
    ['#e3b48b', '#c38f67'],
    ['#c99567', '#a87650'],
    ['#8e5b3b', '#6b4029'],
  ];

  const DEFAULT_LOOK = {
    style: 'dishdasha', skin: 1,
    main: '#f4f4ee',   // robe / abaya / jacket / coverall
    head: '#ffffff',   // ghutra / hijab / hair / hard hat
    accent: '#1a1a1a', // agal / trim / tie / reflective
    pattern: 'plain',  // plain | shemagh
    beard: 'none',     // none | stubble | full
    glasses: false,
  };

  const HAIR = '#1d1714';

  function palette(look) {
    const L = Object.assign({}, DEFAULT_LOOK, look || {});
    const sk = SKINS[L.skin] || SKINS[1];
    const st = L.style;
    const hair = st === 'suit' ? L.head : HAIR;
    const hr = ramp(hair);
    const [r, R, D, Lt] = ramp(L.main || '#888888');
    const male = st !== 'abaya';
    const beard = male ? L.beard : 'none';
    const mouth = mix(sk[1], '#8c4a48', 0.35);
    const beardCol = mix(hair, sk[1], 0.12);
    const bc = (base, t) => (beard === 'full' ? beardCol : beard === 'stubble' ? mix(base, hair, t) : base);
    const head = st === 'suit' ? hair : L.head;
    const [g, G, K] = ramp(head);
    const P = {
      s: sk[0], S: sk[1], e: '#221a22',
      b: male ? mix(sk[1], hair, 0.75) : mix(sk[1], '#2a1d22', 0.45),
      m: beard === 'full' ? mix(beardCol, mouth, 0.35) : mouth,
      y: bc(sk[0], 0.42), z: bc(sk[0], 0.3), Z: bc(sk[1], 0.38),
      h: hr[0], H: mix(hr[0], INK, 0.35), j: mix(hr[0], '#c8b8a8', 0.16),
      g, G, K,
      a: '#17161c', A: '#25242d', k: '#5a5a6c',
      r, R, D, L: Lt, P: D,
      w: '#efe9dd', t: L.accent, T: mix(L.accent, INK, 0.35),
      c: L.accent, C: mix(L.accent, r, 0.55),
      p: mix(L.main || '#444', INK, 0.25), q: mix(L.main || '#444', INK, 0.45),
      f: st === 'abaya' ? '#2a2026' : st === 'equate' ? '#17171c' : st === 'dishdasha' ? '#4a3426' : '#1f1a1c',
      l: '#16161c',
      n: L.head, N: mix(L.head, COOL, 0.32), Y: mix(L.head, '#ffffff', 0.6),
      v: st === 'equate' ? '#c9d2dc' : L.accent, V: mix('#c9d2dc', COOL, 0.35),
      u: '#017CBA', i: '#ffffff',
    };
    if (st === 'abaya') P.f = '#2a2026';
    return P;
  }

  const SHEMAGH = ['#c62a3a', '#9a2032', '#741a2a'];

  // ---- Sprite cache ------------------------------------------------------
  const cache = new Map();
  function makeCanvas(w, h) {
    if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
    const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  }

  // glasses: thin frames over the eyes (front: two lenses, side: one)
  function glassesMap(rows) {
    const out = {};
    let ey = -1; const xs = [];
    for (let y = 0; y < rows.length && ey < 0; y++) for (let x = 0; x < W; x++) if (rows[y][x] === 'e') { ey = y; xs.push(x); }
    if (ey < 0) return out;
    const set = (x, y) => { const c = rows[y] && rows[y][x]; if (c && c !== '.' && c !== 'e') out[x + ',' + y] = 1; };
    const lens = (x) => { out[x + ',' + ey] = 2; };
    if (xs.length >= 2) {
      const a = xs[0], b = xs[xs.length - 1];
      for (let x = a - 1; x <= b + 1; x++) if (x !== a && x !== b) set(x, ey);
      lens(a); lens(b); set(a - 1, ey + 1); set(b + 1, ey + 1);
    } else {
      const x = xs[0];
      set(x - 1, ey); set(x - 2, ey); set(x - 3, ey); set(x + 1, ey); set(x + 1, ey + 1); lens(x);
    }
    return out;
  }

  function sprite(look, dir, frame) {
    const L = Object.assign({}, DEFAULT_LOOK, look || {});
    const key = JSON.stringify([L.style, L.skin, L.main, L.head, L.accent, L.pattern, L.beard, !!L.glasses, dir, frame]);
    let c = cache.get(key);
    if (c) return c;
    const tpl = TEMPLATES[L.style] || TEMPLATES.dishdasha;
    const rows = (tpl[dir] || tpl.down)[(frame || 0) % 3];
    const pal = palette(L);
    const gl = L.glasses && dir !== 'up' ? glassesMap(rows) : {};
    const shem = L.pattern === 'shemagh' && L.style === 'dishdasha';
    const col = new Array(W * H).fill(null);
    for (let y = 0; y < H; y++) {
      for (let i = 0; i < W; i++) {
        const ch = rows[y][i];
        if (ch === '.') continue;
        let cc = pal[ch];
        if (!cc) continue;
        if (shem && (ch === 'g' || ch === 'G' || ch === 'K')) {
          const gx = (i + 1) % 3 === 0, gy = y % 3 === 0, t = ch === 'g' ? 0 : ch === 'G' ? 1 : 2;
          if (gx && gy) cc = SHEMAGH[Math.min(2, t + 1)];
          else if (gx || gy) cc = mix(SHEMAGH[t], cc, 0.25);
        }
        if (gl[i + ',' + y]) cc = gl[i + ',' + y] === 2 ? '#cfe2ee' : '#2b2733';
        col[y * W + i] = cc;
      }
    }
    c = makeCanvas(W, H);
    const x = c.getContext('2d');
    // selective outline: each empty pixel touching the sprite takes a dark tint of its darkest neighbour
    for (let y = 0; y < H; y++) {
      for (let i = 0; i < W; i++) {
        if (col[y * W + i]) continue;
        let best = null, bl = 2;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
          const xx = i + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= W || yy >= H) return;
          const n = col[yy * W + xx];
          if (n) { const l = lum(n); if (l < bl) { bl = l; best = n; } }
        });
        if (best) { x.fillStyle = mix(best, INK, bl > 0.6 ? 0.62 : 0.55); x.fillRect(i, y, 1, 1); }
      }
    }
    for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) { const cc = col[y * W + i]; if (cc) { x.fillStyle = cc; x.fillRect(i, y, 1, 1); } }
    cache.set(key, c);
    return c;
  }

  /** Draw a character with feet at (fx, fy). dir: down|up|left|right; frame 0..2 */
  function drawChar(ctx, look, dir, frame, fx, fy, scale) {
    scale = scale || 1;
    const d = dir === 'left' || dir === 'right' ? 'side' : dir;
    const spr = sprite(look, d, frame);
    const bob = frame === 0 ? 0 : -1;
    const x = Math.round(fx - (W * scale) / 2), y = Math.round(fy - H * scale + bob * scale);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    // soft shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(Math.round(fx - 5 * scale), Math.round(fy - 1 * scale), 10 * scale, 2 * scale);
    if (dir === 'left') {
      ctx.translate(x + W * scale, y); ctx.scale(-1, 1);
      ctx.drawImage(spr, 0, 0, W * scale, H * scale);
    } else {
      ctx.drawImage(spr, x, y, W * scale, H * scale);
    }
    ctx.restore();
  }

  // ---- Wardrobe options used by the avatar builder -----------------------
  const WARDROBE = {
    dishdasha: {
      label: { en: 'Dishdasha & Ghutra', ar: 'دشداشة وغترة' },
      main: [['#f4f4ee', 'أبيض White'], ['#e6d7b5', 'بيج Beige'], ['#b9bec8', 'رمادي Grey'], ['#2b3654', 'كحلي Navy'], ['#5b4636', 'بني Brown']],
      head: [['#ffffff', 'غترة بيضاء'], ['shemagh', 'شماغ أحمر']],
      accent: [['#141414', 'عقال']],
    },
    suit: {
      label: { en: 'Formal Suit', ar: 'بدلة رسمية' },
      main: [['#1f2b4a', 'Navy'], ['#2e3138', 'Charcoal'], ['#14243F', 'CODED Navy'], ['#5a4632', 'Brown'], ['#111114', 'Black']],
      head: [['#1b1512', 'شعر أسود'], ['#4a3020', 'بني'], ['#7a5232', 'فاتح']],
      accent: [['#C466EF', 'DS Purple'], ['#2D4BFD', 'Blue Team'], ['#F72961', 'Red Team'], ['#16D7D1', 'Cyan'], ['#d8b35a', 'Gold']],
    },
    abaya: {
      label: { en: 'Abaya & Hijab', ar: 'عباية وحجاب' },
      main: [['#18181f', 'أسود Black'], ['#2b3654', 'كحلي Navy'], ['#4a3b52', 'بنفسجي Plum'], ['#6b5a4a', 'بني Mocha']],
      head: [['#1d1d24', 'أسود'], ['#d9c4a6', 'بيج'], ['#c98fa1', 'وردي'], ['#a995d9', 'ليلكي'], ['#2b4a7a', 'أزرق'], ['#f1eee8', 'أبيض']],
      accent: [['#d8b35a', 'Gold'], ['#C466EF', 'Purple'], ['#16D7D1', 'Teal'], ['#F72961', 'Rose'], ['#f1eee8', 'Pearl']],
    },
    equate: {
      label: { en: 'EQUATE Coverall', ar: 'أفرول إكويت' },
      main: [['#1d2f5a', 'كحلي Navy'], ['#1f4fa8', 'أزرق Royal'], ['#a8956a', 'خاكي Khaki']],
      head: [['#f2f2f2', 'خوذة بيضاء White'], ['#017CBA', 'أزرق إكويت EQUATE Blue'], ['#f2c230', 'أصفر Yellow']],
      accent: [['#c9d2dc', 'عاكس Reflective']],
    },
  };

  const BEARDS = ['none', 'stubble', 'full'];

  function normalizeLook(look) {
    const L = Object.assign({}, DEFAULT_LOOK, look || {});
    if (!TEMPLATES[L.style]) L.style = 'dishdasha';
    if (L.head === 'shemagh') { L.head = '#ffffff'; L.pattern = 'shemagh'; }
    if (L.style !== 'dishdasha') L.pattern = 'plain';
    if (L.pattern !== 'shemagh') L.pattern = 'plain';
    if (BEARDS.indexOf(L.beard) < 0) L.beard = 'none';
    if (L.style === 'abaya') L.beard = 'none';
    L.glasses = L.glasses === true;
    if (L.style === 'equate') {
      if (!/^#[0-9a-f]{3,6}$/i.test(L.main || '') || lum(L.main) > 0.8) L.main = '#1d2f5a';
      if (!/^#[0-9a-f]{3,6}$/i.test(L.head || '')) L.head = '#f2f2f2';
      L.accent = '#c9d2dc';
    }
    const sk = +L.skin; L.skin = sk >= 0 && sk < SKINS.length ? Math.floor(sk) : 1;
    return L;
  }

  function randomLook(rand) {
    rand = rand || Math.random;
    const pick = (a) => a[Math.floor(rand() * a.length)];
    const style = pick(['dishdasha', 'dishdasha', 'suit', 'abaya', 'abaya']);
    const w = WARDROBE[style];
    const beard = style === 'abaya' ? 'none' : pick(['none', 'none', 'stubble', 'full']);
    return normalizeLook({ style, skin: Math.floor(rand() * 4), main: pick(w.main)[0], head: pick(w.head)[0], accent: pick(w.accent)[0], beard, glasses: false });
  }

  // ---- 3x5 bitmap font for in-scene signs -------------------------------
  const FONT = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
    F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
    K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010',
    P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
    U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010',
    Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
    4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111',
    9: '111101111001110', ' ': '000000000000000', '-': '000000111000000', '.': '000000000000010', '!': '010010010000010',
    ':': '000010000010000', '/': '001001010100100', '&': '010101010101011', '>': '100010001010100', '_': '000000000000111',
  };
  function textWidth(str, s) { return str.length * 4 * (s || 1) - (s || 1); }
  function drawText(ctx, str, x, y, color, s) {
    s = s || 1; ctx.fillStyle = color; x = Math.round(x); y = Math.round(y);
    str = String(str).toUpperCase();
    for (let i = 0; i < str.length; i++) {
      const g = FONT[str[i]] || FONT[' '];
      for (let p = 0; p < 15; p++) if (g[p] === '1') ctx.fillRect(x + i * 4 * s + (p % 3) * s, y + Math.floor(p / 3) * s, s, s);
    }
  }

  global.PX = { W, H, sprite, drawChar, palette, shade, hex2rgb, WARDROBE, DEFAULT_LOOK, normalizeLook, randomLook, drawText, textWidth, TEMPLATES };
})(typeof window !== 'undefined' ? window : globalThis);
