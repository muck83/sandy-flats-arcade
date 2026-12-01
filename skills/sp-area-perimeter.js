/* Skill: Area and perimeter of rectangles and composite shapes (sp-area-perimeter).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a rectangle manipulative, guided
   practice in decide / do steps, then On your own. Problems are generated fresh each time; every answer is computed
   and then checked a second way before it is used. */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };   // an italic variable
  var UNITS = ['m', 'cm', 'ft'];

  /* ---------------- the manipulative: a rectangle (or L-shape) on a unit grid ----------------
     cfg: { cols, rows, l, w, drag (resize by the corner), tiles (show unit squares), labels, walk (button),
            shape: 'L' with W, H, a, b (composite: an a × b corner cut from a W × H rectangle), unit } */
  function manip(cfg) {
    cfg = cfg || {};
    var NS = 'http://www.w3.org/2000/svg', C = 30, PAD = 52;
    var cols = cfg.cols || 12, rows = cfg.rows || 8, st = { l: cfg.l || 2, w: cfg.w || 2 }, tiles = !!cfg.tiles, walkAt = -1, locked = false;
    var Wpx = cols * C + 2 * PAD, Hpx = rows * C + 2 * PAD;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'ap-svg', viewBox: '0 0 ' + Wpx + ' ' + Hpx, role: 'img' });
    var read = document.createElement('div'); read.className = 'ap-read'; read.setAttribute('aria-live', 'polite');
    function X(x) { return PAD + x * C; } function Y(y) { return PAD + y * C; }
    function outline() {   // the shape's corners, clockwise from the top-left, in grid units (y down)
      if (cfg.shape === 'L') { var W = cfg.W, H = cfg.H, a = cfg.a, b = cfg.b; return [[0, 0], [W - a, 0], [W - a, b], [W, b], [W, H], [0, H]]; }
      return [[0, 0], [st.l, 0], [st.l, st.w], [0, st.w]];
    }
    function sideLen(p, q) { return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]); }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var i, j, pts = outline();
      // no grid when a side is unknown: counting squares would give the answer away (the shape is still drawn to scale)
      if (cfg.grid !== false) {
        for (i = 0; i <= cols; i++) svg.appendChild(sv('line', { 'class': 'ap-gl', x1: X(i), y1: Y(0), x2: X(i), y2: Y(rows) }));
        for (j = 0; j <= rows; j++) svg.appendChild(sv('line', { 'class': 'ap-gl', x1: X(0), y1: Y(j), x2: X(cols), y2: Y(j) }));
      }
      svg.appendChild(sv('polygon', { 'class': 'ap-shape', points: pts.map(function (p) { return X(p[0]) + ',' + Y(p[1]); }).join(' ') }));
      if (tiles) {   // unit squares, numbered row by row
        var n = 0, inside = function (x, y) { if (cfg.shape === 'L') return x < cfg.W && y < cfg.H && !(x >= cfg.W - cfg.a && y < cfg.b); return x < st.l && y < st.w; };
        var maxX = cfg.shape === 'L' ? cfg.W : st.l, maxY = cfg.shape === 'L' ? cfg.H : st.w;
        for (j = 0; j < maxY; j++) for (i = 0; i < maxX; i++) if (inside(i, j)) {
          n++; svg.appendChild(sv('rect', { 'class': 'ap-tile', x: X(i) + 2, y: Y(j) + 2, width: C - 4, height: C - 4, rx: 4 }));
          if (cols * rows <= 140) svg.appendChild(sv('text', { 'class': 'ap-tn', x: X(i) + C / 2, y: Y(j) + C / 2 + 4 }, String(n)));
        }
      }
      if (cfg.shape === 'L' && cfg.split) svg.appendChild(sv('line', { 'class': 'ap-split', x1: X(cfg.W - cfg.a), y1: Y(cfg.b), x2: X(cfg.W - cfg.a), y2: Y(cfg.H) }));
      // sides: labels, and the perimeter walk (sides light up one by one with a running total)
      var run = 0;
      pts.forEach(function (p, k) {
        var q = pts[(k + 1) % pts.length], L = sideLen(p, q), on = walkAt >= k;
        if (on) { run += L; svg.appendChild(sv('line', { 'class': 'ap-walk', x1: X(p[0]), y1: Y(p[1]), x2: X(q[0]), y2: Y(q[1]) })); }
        var lab = cfg.labels === false ? null : cfg.sideText ? cfg.sideText[k] : String(L) + (cfg.unit ? ' ' + cfg.unit : '');
        if (lab != null && lab !== '') {
          var mx = (X(p[0]) + X(q[0])) / 2, my = (Y(p[1]) + Y(q[1])) / 2, horiz = p[1] === q[1];
          var out = horiz ? (p[0] < q[0] ? -12 : 22) : 0, dx = horiz ? 0 : (p[1] < q[1] ? 16 : -16);
          svg.appendChild(sv('text', { 'class': 'ap-lab' + (on ? ' on' : ''), x: mx + dx, y: my + out, 'text-anchor': horiz ? 'middle' : (p[1] < q[1] ? 'start' : 'end') }, lab));
        }
      });
      if (cfg.drag && !locked && cfg.grid !== false) {
        var h = sv('circle', { 'class': 'ap-handle', cx: X(st.l), cy: Y(st.w), r: 11, tabindex: '0', role: 'slider', 'aria-label': 'Corner: ' + st.l + ' long and ' + st.w + ' wide. Use the arrow keys to resize.' });
        h.addEventListener('keydown', function (e) {
          var d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]; if (!d) return;
          e.preventDefault(); set({ l: st.l + d[0], w: st.w + d[1] }); setTimeout(function () { var hh = svg.querySelector('.ap-handle'); if (hh) hh.focus(); }, 0);
        });
        svg.appendChild(h);
      }
      var A = cfg.shape === 'L' ? cfg.W * cfg.H - cfg.a * cfg.b : st.l * st.w;
      if (cfg.noRead) { read.innerHTML = ''; return; }
      read.innerHTML = (cfg.shape === 'L' ? 'L-shape' : '<b>' + st.l + '</b> long, <b>' + st.w + '</b> wide') + (tiles ? ' · <b>' + A + '</b> unit squares' : '') + (walkAt >= 0 ? ' · around so far: <b>' + run + '</b>' : '');
    }
    function set(o) { if (locked) return; st.l = Math.max(1, Math.min(cols, o.l)); st.w = Math.max(1, Math.min(rows, o.w)); walkAt = -1; draw(); }
    // dragging the corner: it snaps to the nearest grid corner
    var dragging = false;
    function at(e) { var r = svg.getBoundingClientRect(), sx = Wpx / r.width, sy = Hpx / r.height; return { l: Math.round(((e.clientX - r.left) * sx - PAD) / C), w: Math.round(((e.clientY - r.top) * sy - PAD) / C) }; }
    svg.addEventListener('pointerdown', function (e) { if (!cfg.drag || locked) return; if (e.target.classList.contains('ap-handle') || e.target.classList.contains('ap-shape') || e.target.classList.contains('ap-gl')) { dragging = true; svg.setPointerCapture(e.pointerId); set(at(e)); e.preventDefault(); } });
    svg.addEventListener('pointermove', function (e) { if (dragging) set(at(e)); });
    svg.addEventListener('pointerup', function () { dragging = false; });
    var btns = document.createElement('div'); btns.className = 'ap-btns';
    function btn(t, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; b.onclick = f; btns.appendChild(b); return b; }
    if (cfg.tilesButton !== false) btn('▦ Show unit squares', function () { tiles = !tiles; this.textContent = tiles ? '▦ Hide unit squares' : '▦ Show unit squares'; draw(); });
    if (cfg.walk) btn('🚶 Walk the perimeter', function () {
      var n = outline().length, b = this; b.disabled = true; walkAt = -1;
      (function step() { walkAt++; draw(); if (walkAt < n - 1) setTimeout(step, 650); else b.disabled = false; })();
    });
    if (cfg.shape === 'L' && !cfg.still) btn('✂ Split into two rectangles', function () { cfg.split = !cfg.split; draw(); });
    if (tiles) btns.firstChild && (btns.firstChild.textContent = '▦ Hide unit squares');
    var node = document.createElement('div'); node.className = 'ap-manip'; node.appendChild(svg); node.appendChild(read); if (btns.childNodes.length) node.appendChild(btns);
    if (cfg.drag) { var tip = document.createElement('div'); tip.className = 'ap-tip'; tip.textContent = 'Drag the round corner (or tab to it and use the arrow keys).'; node.appendChild(tip); }
    draw();
    return { node: node, get: function () { return { l: st.l, w: st.w }; }, set: set, lock: function () { locked = true; draw(); }, walked: function () { return walkAt >= outline().length - 1; } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): area and perimeter of a rectangle. level 2 (Developed): work backwards from the perimeter
     or the area. level 3 (Deep, stretch): an L-shape with two sides missing. */
  function gen(level, R) {
    var u = R.pick(UNITS), en = E();
    if (level === 1) {
      var l = R.i(3, 12), w = R.i(2, Math.min(8, l)); if (l === w) l++;
      var fits = l <= 12 && w <= 8;
      return {
        q: 'A rectangle is <b>' + l + ' ' + u + '</b> long and <b>' + w + ' ' + u + '</b> wide. Find its area and its perimeter.',
        fig: { manip: { cols: fits ? Math.max(l + 1, 8) : l, rows: fits ? Math.max(w + 1, 5) : w, l: l, w: w, unit: u, walk: true } },
        steps: [
          { kind: 'decide', key: 'area-how', type: 'mc', q: 'What do you do to find the <b>area</b>?', choices: ['Multiply length × width', 'Add length + width', 'Add all four sides', 'Multiply 4 × length'], ans: 0,
            hint: 'Area counts the unit squares inside: rows × squares in each row.', why: en.eq(v('A') + ' = ' + v('l') + ' × ' + v('w')) },
          { kind: 'do', type: 'num', final: 1, lab: 'Area =', unit: u + '²', q: 'Area = ' + l + ' × ' + w + ' = ?', ans: [l * w],
            hint: w + ' rows of ' + l + ' squares.', why: en.eq(v('A') + ' = ' + l + ' × ' + w + ' = ' + l * w + ' ' + u + '²') + 'Square units, because area counts squares.', trap: { v: [l + w, 2 * (l + w)], say: 'That is a perimeter-type answer. Area multiplies length by width.' } },
          { kind: 'decide', key: 'per-how', type: 'mc', q: 'What do you do to find the <b>perimeter</b>?', choices: ['Add all four sides: 2 lengths + 2 widths', 'Add one length + one width', 'Multiply length × width'], ans: 0,
            hint: 'Perimeter is the whole way around: two lengths and two widths.', why: en.eq(v('P') + ' = 2' + v('l') + ' + 2' + v('w')) },
          { kind: 'do', type: 'num', final: 1, lab: 'Perimeter =', unit: u, q: 'Perimeter = 2 × ' + l + ' + 2 × ' + w + ' = ?', ans: [2 * l + 2 * w],
            hint: '2 × ' + l + ' = ' + 2 * l + ', 2 × ' + w + ' = ' + 2 * w + '. Add them.', why: en.eq(v('P') + ' = 2(' + l + ') + 2(' + w + ') = ' + (2 * l + 2 * w) + ' ' + u), trap: { v: [l + w], say: 'That is only halfway around. Add both lengths and both widths.' } }
        ],
        verify: function () { return l * w > 0 && 2 * l + 2 * w === l + w + l + w; }
      };
    }
    if (level === 2) {
      var L2 = R.i(5, 14), W2 = R.i(2, L2 - 1), P = 2 * L2 + 2 * W2, A = L2 * W2;
      if (R.f() < .5) {   // perimeter and length known
        return {
          q: 'A rectangle has a perimeter of <b>' + P + ' ' + u + '</b> and a length of <b>' + L2 + ' ' + u + '</b>. Find its width and its area.',
          fig: { manip: { cols: Math.max(L2, 8), rows: Math.max(W2, 4), l: L2, w: W2, unit: u, sideText: [L2 + ' ' + u, '?', L2 + ' ' + u, '?'], tilesButton: false, grid: false, noRead: true } },
          steps: [
            { kind: 'decide', key: 'back-per', type: 'mc', q: 'The perimeter is two lengths and two widths. What can you work out first?', choices: ['How much the two lengths use: 2 × ' + L2, 'The area: ' + P + ' × ' + L2, 'One side: ' + P + ' ÷ 4'], ans: 0,
              hint: 'You know the length, so you know how much fence the two lengths take.', why: 'Start with what you know: the two lengths.' },
            { kind: 'do', type: 'num', q: 'The two lengths use 2 × ' + L2 + ' = ? ' + u, ans: [2 * L2], hint: 'Double the length.', why: en.eq('2 × ' + L2 + ' = ' + 2 * L2 + ' ' + u) },
            { kind: 'do', type: 'num', q: 'What is left for the two widths? ' + P + ' − ' + 2 * L2 + ' = ? ' + u, ans: [P - 2 * L2], hint: 'Take the two lengths away from the whole perimeter.', why: en.eq(P + ' − ' + 2 * L2 + ' = ' + (P - 2 * L2) + ' ' + u) + 'That is both widths together.' },
            { kind: 'decide', key: 'one-width', type: 'mc', q: 'That is two widths. How do you get one width?', choices: ['Divide by 2', 'Multiply by 2', 'Subtract 2'], ans: 0, hint: 'Two equal widths share it.', why: 'Two equal widths, so divide by 2.' },
            { kind: 'do', type: 'num', final: 1, lab: 'Width =', unit: u, q: 'Width = ' + (P - 2 * L2) + ' ÷ 2 = ? ' + u, ans: [W2], hint: 'Half of ' + (P - 2 * L2) + '.', why: en.eq(v('w') + ' = ' + (P - 2 * L2) + ' ÷ 2 = ' + W2 + ' ' + u), trap: { v: [P - L2, P / 2 - L2 + L2], say: 'Check: 2 lengths + 2 widths must make ' + P + '.' } },
            { kind: 'do', type: 'num', final: 1, lab: 'Area =', unit: u + '²', q: 'Area = ' + L2 + ' × ' + W2 + ' = ? ' + u + '²', ans: [A], hint: 'Length × width.', why: en.eq(v('A') + ' = ' + L2 + ' × ' + W2 + ' = ' + A + ' ' + u + '²') + 'Check: 2(' + L2 + ') + 2(' + W2 + ') = ' + P + ' ✓' }
          ],
          verify: function () { return 2 * L2 + 2 * W2 === P && (P - 2 * L2) / 2 === W2; }
        };
      }
      return {   // area and length known
        q: 'A rectangle has an area of <b>' + A + ' ' + u + '²</b> and a length of <b>' + L2 + ' ' + u + '</b>. Find its width and its perimeter.',
        fig: { manip: { cols: Math.max(L2, 8), rows: Math.max(W2, 4), l: L2, w: W2, unit: u, sideText: [L2 + ' ' + u, '?', '', ''], tilesButton: false, grid: false, noRead: true } },
        steps: [
          { kind: 'decide', key: 'back-area', type: 'mc', q: v('A') + ' = ' + v('l') + ' × ' + v('w') + ', and you know ' + v('A') + ' and ' + v('l') + '. How do you find ' + v('w') + '?', choices: ['Divide the area by the length', 'Multiply the area by the length', 'Subtract the length from the area'], ans: 0,
            hint: 'What times ' + L2 + ' makes ' + A + '? Undo the multiplying.', why: 'Undo × with ÷: ' + v('w') + ' = ' + v('A') + ' ÷ ' + v('l') + '.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Width =', unit: u, q: 'Width = ' + A + ' ÷ ' + L2 + ' = ? ' + u, ans: [W2], hint: L2 + ' × ? = ' + A, why: en.eq(v('w') + ' = ' + A + ' ÷ ' + L2 + ' = ' + W2 + ' ' + u), trap: { v: [A - L2], say: 'Area is length TIMES width, so divide, don\'t subtract.' } },
          { kind: 'decide', key: 'per-how', type: 'mc', q: 'Now the perimeter. What do you do?', choices: ['Add all four sides: 2 lengths + 2 widths', 'Add one length + one width', 'Multiply length × width'], ans: 0, hint: 'All the way around.', why: en.eq(v('P') + ' = 2' + v('l') + ' + 2' + v('w')) },
          { kind: 'do', type: 'num', final: 1, lab: 'Perimeter =', unit: u, q: 'Perimeter = 2 × ' + L2 + ' + 2 × ' + W2 + ' = ? ' + u, ans: [P], hint: (2 * L2) + ' + ' + (2 * W2), why: en.eq(v('P') + ' = 2(' + L2 + ') + 2(' + W2 + ') = ' + P + ' ' + u), trap: { v: [L2 + W2], say: 'That is only halfway around.' } }
        ],
        verify: function () { return L2 * W2 === A && A % L2 === 0; }
      };
    }
    // level 3: an L-shape (an a × b corner cut from a W × H rectangle); the right side and the cut's width are not labelled
    var W = R.i(7, 12), H = R.i(5, 8), a = R.i(2, W - 3), b = R.i(2, H - 2);
    var left = (W - a) * H, right = a * (H - b), AL = left + right, PL = 2 * W + 2 * H;
    return {
      q: 'Find the area and the perimeter of this L-shape. Two sides have no label: work them out first. All corners are right angles.',
      fig: { manip: { shape: 'L', W: W, H: H, a: a, b: b, cols: W, rows: H, unit: u, tilesButton: false, grid: false, noRead: true,
        sideText: [(W - a) + ' ' + u, b + ' ' + u, '?', '?', W + ' ' + u, H + ' ' + u] } },
      steps: [
        { kind: 'decide', key: 'L-area', type: 'mc', q: 'How can you find the area of an L-shape?', choices: ['Split it into two rectangles and add their areas', 'Multiply the two longest sides', 'Add up all the side lengths'], ans: 0,
          hint: 'Try the ✂ button: it splits the shape into two rectangles.', why: 'Split it into rectangles you know how to do.' },
        { kind: 'do', type: 'num', q: 'The short top-right side: the bottom is ' + W + ', the top-left part is ' + (W - a) + '. So it is ' + W + ' − ' + (W - a) + ' = ? ' + u, ans: [a], hint: 'Top-left part + top-right part = the whole bottom.', why: en.eq(W + ' − ' + (W - a) + ' = ' + a + ' ' + u) + 'Opposite sides of the whole shape match.' },
        { kind: 'do', type: 'num', q: 'The right side: the left side is ' + H + ', the step up is ' + b + '. So it is ' + H + ' − ' + b + ' = ? ' + u, ans: [H - b], hint: 'The step + the right side = the whole height.', why: en.eq(H + ' − ' + b + ' = ' + (H - b) + ' ' + u) },
        { kind: 'do', type: 'num', q: 'Left rectangle: ' + (W - a) + ' × ' + H + ' = ? ' + u + '²', ans: [left], hint: 'It is ' + (W - a) + ' wide and the full ' + H + ' tall.', why: en.eq((W - a) + ' × ' + H + ' = ' + left + ' ' + u + '²') },
        { kind: 'do', type: 'num', q: 'Right rectangle: ' + a + ' × ' + (H - b) + ' = ? ' + u + '²', ans: [right], hint: 'It is ' + a + ' wide and ' + (H - b) + ' tall.', why: en.eq(a + ' × ' + (H - b) + ' = ' + right + ' ' + u + '²') },
        { kind: 'do', type: 'num', final: 1, lab: 'Area =', unit: u + '²', q: 'Total area = ' + left + ' + ' + right + ' = ? ' + u + '²', ans: [AL], hint: 'Add the two rectangles.', why: en.eq(v('A') + ' = ' + left + ' + ' + right + ' = ' + AL + ' ' + u + '²'), trap: { v: [W * H], say: 'That is the whole rectangle: the cut-out corner is not part of the shape.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'Perimeter =', unit: u, q: 'Perimeter: add all six sides. ' + (W - a) + ' + ' + b + ' + ' + a + ' + ' + (H - b) + ' + ' + W + ' + ' + H + ' = ? ' + u, ans: [PL], hint: 'Six sides, all the way around.', why: en.eq(v('P') + ' = ' + PL + ' ' + u) + 'Notice: it is the same as the full ' + W + ' × ' + H + ' rectangle, 2(' + W + ') + 2(' + H + '). Cutting a corner step does not change the distance around.', trap: { v: [PL - a - b, W + H], say: 'Count every side: there are six.' } }
      ],
      verify: function () { return AL === W * H - a * b && PL === (W - a) + b + a + (H - b) + W + H; }
    };
  }

  SK['sp-area-perimeter'] = {
    id: 'sp-area-perimeter', area: 'SP', name: 'Area and perimeter', full: 'Area and perimeter of rectangles and composite shapes',
    manip: manip, gen: gen,
    hook: {
      q: 'Two garden plans both use <b>16 m</b> of fence. Plan A is 6 m by 2 m. Plan B is 4 m by 4 m. Which has more room to plant?',
      fig: { manip: { cols: 7, rows: 5, l: 6, w: 2, unit: 'm', tilesButton: true } }, fig2: { manip: { cols: 5, rows: 5, l: 4, w: 4, unit: 'm', tilesButton: true } },
      choices: ['Plan A', 'Plan B', 'The same: same fence means the same room'], ans: 1,
      after: 'Plan B: 16 squares of room, Plan A only 12, with the same fence. The fence is the <b>perimeter</b>; the room is the <b>area</b>. They measure different things. Here\'s how each one works.'
    },
    notes: [
      { text: '<b>Area</b> is how many unit squares cover a shape. Make a rectangle <b>5</b> units long and <b>3</b> units wide: drag its corner.',
        manip: { cols: 10, rows: 6, l: 2, w: 2, drag: true, tiles: true }, blank: { type: 'manip', check: function (s) { return (s.l === 5 && s.w === 3) || (s.l === 3 && s.w === 5); }, ans: '5 by 3', fill: function (m) { m.set({ l: 5, w: 3 }); }, no: 'Drag the round corner until the readout says 5 long, 3 wide.' },
        keep: '<b>Area</b> = the number of unit squares that cover a shape.' },
      { text: 'Count the squares in your 5 by 3 rectangle.', blank: { type: 'type', text: 'Area = {{0}} square units', ans: [15], no: 'Count row by row: 3 rows of 5.' }, keep: 'A 5 by 3 rectangle has an area of {{0}} square units.' },
      { text: 'Counting is slow. There are 3 rows with 5 squares in each row, so multiply.', blank: { type: 'type', text: '{{0}} × {{1}} = 15', ans: [3, 5], anyOrder: true, no: 'How many rows? How many in each row?' }, keep: 'Rows × squares in a row: {{0}} × {{1}} = 15.' },
      { text: 'That works for every rectangle: multiply the length by the width. Which is the area formula?', blank: { type: 'choose', choices: ['A = l × w', 'A = l + w', 'A = 2l + 2w'], fmt: true, ans: 0, no: 'Area multiplies: rows × squares in each row.' },
        keep: '<div class="eqbox">' + v('A') + ' = ' + v('l') + ' × ' + v('w') + '</div>' },
      { text: '<b>Perimeter</b> is the distance all the way around a shape. Press <b>🚶 Walk the perimeter</b> and watch each side add on.',
        manip: { cols: 7, rows: 5, l: 5, w: 3, walk: true, tilesButton: false }, blank: { type: 'type', text: '5 + 3 + 5 + {{0}} = {{1}} units', ans: [3, 16], no: 'The walk goes along all four sides: length, width, length, width.' },
        keep: '<b>Perimeter</b> = the distance all the way around. 5 + 3 + 5 + 3 = {{1}}.' },
      { text: 'A rectangle has two lengths and two widths. Which is the perimeter formula?', blank: { type: 'choose', choices: ['P = 2l + 2w', 'P = l + w', 'P = l × w', 'P = 4l'], fmt: true, ans: 0, no: 'Two lengths AND two widths.' },
        keep: '<div class="eqbox">' + v('P') + ' = 2' + v('l') + ' + 2' + v('w') + '</div>' },
      { text: 'Mia says the perimeter of the 5 by 3 rectangle is 5 + 3 = 8 units. Is she right?', blank: { type: 'choose', choices: ['Yes', 'No: 5 + 3 only goes halfway around'], ans: 1, no: 'Walk it again: 5 + 3 gets you to the opposite corner, not back to the start.' },
        keep: 'Trap: ' + v('l') + ' + ' + v('w') + ' is only <i>half</i> the perimeter.' },
      { text: 'The rectangle is 5 m by 3 m. Which units are right?', blank: { type: 'choose', choices: ['Area 15 m², perimeter 16 m', 'Area 15 m, perimeter 16 m²', 'Both in m'], ans: 0, no: 'Area counts squares (square metres, m²). Perimeter is a length (metres, m).' },
        keep: 'Area is in square units (m², cm²). Perimeter is in units (m, cm).' }
    ],
    example: {
      q: 'A rectangle has a perimeter of <b>34 m</b> and a length of <b>11 m</b>. Find its width and its area.',
      fig: { manip: { cols: 11, rows: 6, l: 11, w: 6, unit: 'm', sideText: ['11 m', '?', '11 m', '?'], tilesButton: false, grid: false, noRead: true } },
      steps: [
        { type: 'mc', q: 'What do you know about the perimeter?', choices: ['It is two lengths and two widths', 'It is length × width', 'It is length + width'], ans: 0 },
        { type: 'num', q: 'The two lengths use 2 × 11 = ? m', ans: [22] },
        { type: 'num', q: 'What is left for the two widths? 34 − 22 = ? m', ans: [12] },
        { type: 'num', q: 'One width: 12 ÷ 2 = ? m', ans: [6] },
        { type: 'num', q: 'Area: 11 × 6 = ? m²', ans: [66] }
      ],
      whys: ['<i class="mv">P</i> = 2<i class="mv">l</i> + 2<i class="mv">w</i>: two lengths and two widths.', '2 × 11 = 22 m for the two lengths.', '34 − 22 = 12 m for both widths together.', '12 ÷ 2 = 6 m, so the width is 6 m.', '11 × 6 = 66 m². Check: 2(11) + 2(6) = 34 ✓']
    },
    summaryTitle: 'Area and perimeter'
  };
})();
