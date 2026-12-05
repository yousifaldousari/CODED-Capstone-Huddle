/* =========================================================================
   CODED Capstone Huddle — classroom layout
   Reads HUDDLE_CONFIG.classroom.map (an ASCII tile map) once and gives:
     • the tile grid for the pixel classroom scene (js/classroom.js)
     • the seat list with ids (A1, A2 …) for the seat panel and the phone picker
   If there is no map, it builds one from the old HUDDLE_CONFIG.seats grid.
   ========================================================================= */
(function (global) {
  'use strict';
  const CFG = global.HUDDLE_CONFIG || {};
  const WALK = new Set(['.', ',', '~', 'd', 'h']);

  // Old config → a simple map (screen on top, door bottom right)
  function mapFromSeats(s) {
    s = s || { rows: 6, perRow: 8, aisleAfter: 4 };
    const left = s.aisleAfter ? Math.min(s.aisleAfter, s.perRow) : s.perRow, right = s.perRow - left;
    const line = (ch) => '#.' + ch.repeat(left) + (right ? '..' + ch.repeat(right) : '') + '.#';
    const w = line('h').length, rows = ['#' + 'S'.repeat(w - 2) + '#'];
    for (let i = 0; i < s.rows; i++) { rows.push(line('D')); rows.push(line('h')); }
    rows.push('#' + '.'.repeat(w - 2) + '#');
    rows.push('#'.repeat(w - 3) + 'd' + '##');
    return { front: 'top', map: rows, seatIds: {} };
  }

  function build() {
    const src = CFG.classroom && Array.isArray(CFG.classroom.map) && CFG.classroom.map.length ? CFG.classroom : mapFromSeats(CFG.seats);
    const cols = Math.max(...src.map.map((r) => r.length));
    const grid = src.map.map((r) => (r + '#'.repeat(cols)).slice(0, cols).split(''));
    const rows = grid.length, front = src.front === 'bottom' ? 'bottom' : 'top';
    const at = (c, r) => (r >= 0 && r < rows && c >= 0 && c < cols ? grid[r][c] : '#');

    // seats: group `h` tiles by map row, letter rows from the front side
    const seatRows = [];
    for (let r = 0; r < rows; r++) { const cs = []; for (let c = 0; c < cols; c++) if (grid[r][c] === 'h') cs.push(c); if (cs.length) seatRows.push({ r, cs }); }
    if (front === 'bottom') seatRows.reverse();
    const seats = [], byId = {}, byTile = {};
    const over = src.seatIds || {};
    seatRows.forEach((row, i) => {
      const letter = i < 26 ? String.fromCharCode(65 + i) : 'R' + (i + 1);
      row.letter = letter;
      row.cs.forEach((c, k) => {
        const id = String(over[row.r + ',' + c] || letter + (k + 1));
        // which way does the person face? towards the neighbouring desk
        let face = front === 'bottom' ? 'down' : 'up';
        if (at(c, row.r - 1) === 'D') face = 'up'; else if (at(c, row.r + 1) === 'D') face = 'down';
        else if (at(c - 1, row.r) === 'D') face = 'left'; else if (at(c + 1, row.r) === 'D') face = 'right';
        const s = { id, c, r: row.r, row: letter, n: k + 1, face };
        seats.push(s); byId[id] = s; byTile[c + ',' + row.r] = s;
      });
    });

    // compact chart (for seat panel / phone): seat rows × seat columns, with gaps
    const colSet = [...new Set(seats.map((s) => s.c))].sort((a, b) => a - b);
    const chartCols = []; colSet.forEach((c, i) => { if (i && c - colSet[i - 1] > 1) chartCols.push(null); chartCols.push(c); });
    const chart = seatRows.map((row) => ({ letter: row.letter, r: row.r, cells: chartCols.map((c) => (c === null ? null : (byTile[c + ',' + row.r] || false))) }));

    // shown top-to-bottom as in the room (when the screen is at the bottom, the back rows come first)
    if (front === 'bottom') chart.reverse();

    // pods: groups of touching desk tiles, with the seats around them (used by the phone seat map)
    const pods = [], seenD = new Set();
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== 'D' || seenD.has(c + ',' + r)) continue;
      const cells = [], q = [[c, r]]; seenD.add(c + ',' + r);
      while (q.length) { const [x, y] = q.pop(); cells.push([x, y]); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (at(x + dx, y + dy) === 'D' && !seenD.has(k)) { seenD.add(k); q.push([x + dx, y + dy]); } } }
      const ps = seats.filter((st) => cells.some(([x, y]) => Math.abs(x - st.c) + Math.abs(y - st.r) === 1));
      const xs = cells.map((p) => p[0]).concat(ps.map((p) => p.c)), ys = cells.map((p) => p[1]).concat(ps.map((p) => p.r));
      pods.push({ cells, seats: ps, c0: Math.min(...xs), c1: Math.max(...xs), r0: Math.min(...ys), r1: Math.max(...ys) });
    }

    // doors, and which side of the chart they are on (for a small marker)
    const doors = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (grid[r][c] === 'd') doors.push({ c, r });
    let doorSide = '';
    if (doors.length) {
      const d = doors[0], minC = colSet[0], maxC = colSet[colSet.length - 1];
      const rs = seatRows.map((x) => x.r), minR = Math.min(...rs), maxR = Math.max(...rs);
      if (d.r > maxR) doorSide = front === 'bottom' ? 'front' : 'back'; else if (d.r < minR) doorSide = front === 'bottom' ? 'back' : 'front';
      else doorSide = d.c < minC ? 'left' : 'right';
      if (doorSide === 'back' || doorSide === 'front') doorSide += d.c > maxC ? '-right' : d.c < minC ? '-left' : '';
    }

    return {
      cols, rows, grid, front, at, seats, byId, byTile, chart, pods, doors, doorSide,
      ids: seats.map((s) => s.id),
      walkable: (c, r) => WALK.has(at(c, r)),
      // Breadth-first search over walkable tiles. goal(c,r) → true at a target. Returns [[c,r],…] without the start.
      path(from, goal, blocked) {
        const key = (c, r) => r * cols + c, prev = new Int32Array(cols * rows).fill(-2);
        const q = [from]; prev[key(from[0], from[1])] = -1; let head = 0;
        while (head < q.length) {
          const [c, r] = q[head++];
          if (goal(c, r) && (c !== from[0] || r !== from[1])) {
            const out = []; let k = key(c, r);
            while (k !== -1 && k !== key(from[0], from[1])) { out.push([k % cols, Math.floor(k / cols)]); k = prev[k]; }
            return out.reverse();
          }
          for (const [dc, dr] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
            const nc = c + dc, nr = r + dr;
            if (nc < 0 || nr < 0 || nc >= cols || nr >= rows || prev[key(nc, nr)] !== -2) continue;
            if (!WALK.has(grid[nr][nc]) && !goal(nc, nr)) continue;
            if (blocked && blocked(nc, nr) && !goal(nc, nr)) continue;
            prev[key(nc, nr)] = key(c, r); q.push([nc, nr]);
          }
        }
        return null;
      },
    };
  }

  let L = null;
  global.Layout = { get() { return L || (L = build()); } };
})(window);
