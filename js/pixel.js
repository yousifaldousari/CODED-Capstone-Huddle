/* =========================================================================
   CODED Capstone Huddle — Pixel engine
   Hand-made 16x24 sprites with Kuwaiti outfits:
     • dishdasha  — دشداشة + غترة / شماغ + عقال
     • suit       — بدلة رسمية + كرفتة
     • abaya      — عباية + حجاب
   ========================================================================= */
(function (global) {
  'use strict';

  const W = 16, H = 24;

  // ---- Base templates (front view). Legend:
  // o outline · s skin · S skin shade · e eye · m mouth/blush
  // g headcloth (ghutra / hijab) · G its shade · a agal (black cord)
  // h hair · r robe/abaya/jacket main · R shade · k trim/cuff
  // w shirt · t tie · p pants · f shoes
  const BASE = {
    dishdasha: [
      '....oooooooo....',
      '...oaaaaaaaao...',
      '.oggggggggggggo.',
      '.oggggggggggggo.',
      '.oggssssssssggo.',
      '.oggsessssesggo.',
      '.oggsessssesggo.',
      '.oggSssssssSggo.',
      '.oggsssmmsssggo.',
      '.oggGssssssGggo.',
      '.ogggGGssGGgggo.',
      '.oggggggggggggo.',
      'oggrrrrrrrrrrggo',
      'oggrrrrRRrrrrggo',
      'ogGrrrrrRrrrrGgo',
      'oRrrrrrrRrrrrrRo',
      'oRrrrrrrRrrrrrRo',
      'osRrrrrrRrrrrRso',
      '.oRrrrrrRrrrrRo.',
      '.oRrrrrrRrrrrRo.',
      '.oRrrrrrrrrrrRo.',
      '.oRRrrrrrrrrRRo.',
    ],
    abaya: [
      '....oooooooo....',
      '...oggggggggo...',
      '..oggggggggggo..',
      '.oggggggggggggo.',
      '.oggGssssssGggo.',
      '.oggssssssssggo.',
      '.oggsessssesggo.',
      '.oggsessssesggo.',
      '.oggSssmmssSggo.',
      '.oggGssssssGggo.',
      '.ogggGssssGgggo.',
      '.oggggggggggggo.',
      'oggggggggggggggo',
      'orggggggggggggro',
      'orrGggggggggGrro',
      'orrrGGggggGGrrro',
      'orrrrrGGGGrrrrro',
      'oskrrrrrrrrrrkso',
      '.orrrrrRRrrrrro.',
      '.orrrrrRRrrrrro.',
      '.orrrrrRRrrrrro.',
      '.oRrrrrRRrrrrRo.',
    ],
    suit: [
      '....oooooooo....',
      '...ohhhhhhhho...',
      '..ohhhhhhhhhho..',
      '..ohhhhhhhhhho..',
      '..ohssssssssho..',
      '..ohsessssesho..',
      '..ohsessssesho..',
      '..osSssssssSso..',
      '..ossssmmsssso..',
      '...osssssssso...',
      '....oSSSSSSo....',
      '....orwwwwro....',
      '..orrrwttwrrro..',
      '.orrrrwttwrrrro.',
      '.orrrrrttrrrrro.',
      '.oRrrrrttrrrrRo.',
      '.oRrrrrrrrrrrRo.',
      '.sRrrrrrrrrrrRs.',
      '..oRrrrrrrrrRo..',
      '...oppppppppo...',
      '...opppoopppo...',
      '...oppo..oppo...',
    ],
  };

  // Leg rows (22-23) per walk frame
  const LEGS = {
    robe: [
      ['..oRRRRRRRRRRo..', '...offo..offo...'],
      ['..oRRRRRRRRRRo..', '...offo...oo....'],
      ['..oRRRRRRRRRRo..', '....oo...offo...'],
    ],
    suit: [
      ['...oppo..oppo...', '...offo..offo...'],
      ['...oppo..oppo...', '...offo...oo....'],
      ['...oppo..oppo...', '....oo...offo...'],
    ],
  };

  const pad = (r) => (r + '................').slice(0, W);

  function frontFrames(style) {
    const base = BASE[style].map(pad);
    const legs = style === 'suit' ? LEGS.suit : LEGS.robe;
    return legs.map((l) => base.concat(l.map(pad)));
  }

  // Back view: hide the face behind headcloth / hair, hide tie
  function toBack(rows, style) {
    return rows.map((r, y) => {
      if (y < 4 || y > 11) {
        if (style === 'suit') return r.replace(/[wt]/g, 'r');
        if (style === 'abaya' && y >= 12 && y <= 16) return r;
        return r;
      }
      const fill = style === 'suit' ? 'h' : 'g';
      if (style === 'suit' && y >= 9) return r.replace(/[esmS]/g, 's');
      return r.replace(/[esmS]/g, fill);
    });
  }

  // Side view (facing right): eyes and mouth slide toward the walking direction
  function toSide(rows) {
    return rows.map((r, y) => {
      if (y < 4 || y > 10) return r;
      const a = r.split('');
      const marks = [];
      a.forEach((c, x) => { if (c === 'e' || c === 'm') { marks.push([x, c]); a[x] = 's'; } });
      marks.forEach(([x, c], i) => {
        if (c === 'e' && i === 0) return;               // far eye disappears
        const nx = Math.min(x + 1, 12);
        if (a[nx] === 's' || a[nx] === 'S') a[nx] = c;
      });
      return a.join('');
    });
  }

  const TEMPLATES = {};
  ['dishdasha', 'abaya', 'suit'].forEach((s) => {
    const f = frontFrames(s);
    TEMPLATES[s] = { down: f, up: f.map((x) => toBack(x, s)), side: f.map(toSide) };
  });

  // ---- Palettes ----------------------------------------------------------
  const SKINS = [
    ['#f6d2ae', '#dcae86'],
    ['#e2b285', '#c08c5f'],
    ['#c58c5a', '#a06a3c'],
    ['#93603a', '#704524'],
  ];

  function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgb2hex(r, g, b) { return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
  function shade(h, amt) { const [r, g, b] = hex2rgb(h); const t = amt < 0 ? 0 : 255, p = Math.abs(amt); return rgb2hex(r + (t - r) * p, g + (t - g) * p, b + (t - b) * p); }

  const DEFAULT_LOOK = {
    style: 'dishdasha', skin: 1,
    main: '#f4f4ee',   // robe / abaya / jacket
    head: '#ffffff',   // ghutra / hijab / hair
    accent: '#1a1a1a', // agal / cuff trim / tie
    pattern: 'plain',  // plain | shemagh
  };

  function palette(look) {
    const L = Object.assign({}, DEFAULT_LOOK, look || {});
    const sk = SKINS[L.skin] || SKINS[1];
    return {
      o: '#0d0f1c', s: sk[0], S: sk[1], e: '#141625', m: '#d9787a',
      g: L.head, G: shade(L.head, -0.22), a: L.style === 'dishdasha' ? '#141414' : L.accent,
      h: L.head, r: L.main, R: shade(L.main, L.main.toLowerCase() === '#18181f' ? 0.12 : -0.18),
      k: L.accent, w: '#f2f4f8', t: L.accent, p: L.style === 'suit' ? shade(L.main, -0.25) : '#222',
      f: L.style === 'abaya' ? '#2a2026' : '#3a2a22',
    };
  }

  // ---- Sprite cache ------------------------------------------------------
  const cache = new Map();
  function makeCanvas(w, h) {
    if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
    const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  }

  function sprite(look, dir, frame) {
    const L = Object.assign({}, DEFAULT_LOOK, look || {});
    const key = JSON.stringify([L.style, L.skin, L.main, L.head, L.accent, L.pattern, dir, frame]);
    let c = cache.get(key);
    if (c) return c;
    const tpl = TEMPLATES[L.style] || TEMPLATES.dishdasha;
    const rows = (tpl[dir] || tpl.down)[frame % 3];
    const pal = palette(L);
    c = makeCanvas(W, H);
    const x = c.getContext('2d');
    for (let y = 0; y < H; y++) {
      for (let i = 0; i < W; i++) {
        const ch = rows[y][i];
        if (ch === '.') continue;
        let col = pal[ch];
        if (!col) continue;
        if (L.pattern === 'shemagh' && (ch === 'g' || ch === 'G') && ((i % 3 === 1) !== (y % 3 === 1))) col = ch === 'g' ? '#d0273a' : '#9e1b2b';
        x.fillStyle = col;
        x.fillRect(i, y, 1, 1);
      }
    }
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
  };

  function normalizeLook(look) {
    const L = Object.assign({}, DEFAULT_LOOK, look || {});
    if (L.head === 'shemagh') { L.head = '#ffffff'; L.pattern = 'shemagh'; }
    if (L.style !== 'dishdasha') L.pattern = 'plain';
    return L;
  }

  function randomLook(rand) {
    rand = rand || Math.random;
    const pick = (a) => a[Math.floor(rand() * a.length)];
    const style = pick(['dishdasha', 'dishdasha', 'suit', 'abaya', 'abaya']);
    const w = WARDROBE[style];
    return normalizeLook({ style, skin: Math.floor(rand() * 4), main: pick(w.main)[0], head: pick(w.head)[0], accent: pick(w.accent)[0] });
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
