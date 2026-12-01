/* Skill: Polygons on the coordinate plane (g-coord-polygons).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a polygon plotter (drag the vertices,
   show the side lengths along grid lines, and find an area by box-and-subtract), guided practice in decide / do steps,
   then On your own. Problems are generated fresh each time; every answer is computed and then checked a second way
   (side lengths by counting unit steps, areas by the shoelace formula, a missing vertex by the diagonals' midpoints). */
(function () {
  'use strict';
  var ID = 'g-coord-polygons';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {};
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return window.SFA_ENGINE ? window.SFA_ENGINE.eq(h) : '<div class="eqln">' + h + '</div>'; };
  var fm = function (n) { return n < 0 ? '−' + (-n) : String(n); };
  var pr = function (n) { return n < 0 ? '(' + fm(n) + ')' : fm(n); };
  var pt = function (p) { return '(' + fm(p[0]) + ', ' + fm(p[1]) + ')'; };
  function shoelace(ps) { var s = 0; for (var i = 0; i < ps.length; i++) { var p = ps[i], q = ps[(i + 1) % ps.length]; s += p[0] * q[1] - q[0] * p[1]; } return Math.abs(s) / 2; }
  function steps1(a, b) { var n = 0, t = Math.min(a, b); while (t < Math.max(a, b)) { t++; n++; } return n; }   // count unit steps

  var CSS = [
    '.gp-manip{margin:10px 0;max-width:470px}',
    '.gp-svg{width:100%;height:auto;display:block;background:var(--paper,#F7F3E3);border-radius:12px;touch-action:none;-webkit-user-select:none;user-select:none}',
    '.gp-gl{stroke:#D6CFBB;stroke-width:1}.gp-ax{stroke:#2A2638;stroke-width:2}',
    '.gp-tn{font:600 11px var(--mono,monospace);fill:#5A5468;text-anchor:middle}.gp-axl{font:italic 700 16px "STIX Two Text","Times New Roman",serif;fill:#2A2638}',
    '.gp-poly{fill:#1E7A4F;fill-opacity:.16;stroke:#1E7A4F;stroke-width:3;stroke-linejoin:round}',
    '.gp-open{fill:none;stroke:#1E7A4F;stroke-width:3;stroke-linejoin:round}',
    '.gp-box{fill:none;stroke:#8A2BB0;stroke-width:2.5;stroke-dasharray:8 5}',
    '.gp-cut{fill:#8A2BB0;fill-opacity:.16;stroke:none}',
    '.gp-cutl{font:700 14px var(--ui,system-ui,sans-serif);fill:#6E2290;text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:#F7F3E3;stroke-width:4px}',
    '.gp-pt{fill:#1B1A22}',
    '.gp-h{fill:#FFC94A;stroke:#1B1A22;stroke-width:2.5;cursor:move}.gp-h:focus{outline:none;stroke:#E8584C;stroke-width:4}',
    '.gp-lab{font:700 15px "STIX Two Text","Times New Roman",serif;fill:#1B1A22;paint-order:stroke;stroke:#F7F3E3;stroke-width:4px;stroke-linejoin:round;dominant-baseline:central}',
    '.gp-len{font:700 14px var(--ui,system-ui,sans-serif);fill:#16603D;text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:#F7F3E3;stroke-width:4px}',
    '.gp-read{font-size:15px;margin-top:6px;min-height:1.3em;line-height:1.6}.gp-read b{color:#7FE0AE}',
    '.gp-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.gp-btns button[aria-pressed=true]{border-color:var(--marquee,#FFC94A);background:#2E2712}',
    '.gp-tip{font-size:13px;color:var(--muted);margin-top:4px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the manipulative: a polygon plotter ----------------
     cfg: { R, pts, names, drag (true, or a list of vertex indices that can be dragged), hide (a vertex index not to
            draw: the missing vertex), coords (label vertices with coordinates), grid, ticks, lens (side lengths shown),
            lensBtn, box (box-and-subtract shown), boxBtn, still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', R = cfg.R || 8, C = R > 6 ? 24 : 30, PAD = 30, S = 2 * R * C + 2 * PAD;
    var still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var st = { pts: (cfg.pts || [[-3, 1], [3, 1], [3, 5], [-3, 5]]).map(function (p) { return p.slice(); }), lens: !!cfg.lens, box: !!cfg.box };
    var names = cfg.names || ['A', 'B', 'C', 'D', 'E', 'F'];
    var dragIdx = still || !cfg.drag ? [] : cfg.drag === true ? st.pts.map(function (_, i) { return i; }) : cfg.drag;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'gp-svg', viewBox: '0 0 ' + S + ' ' + S, role: 'img' });
    var read = document.createElement('div'); read.className = 'gp-read'; read.setAttribute('aria-live', 'polite');
    function X(x) { return PAD + (x + R) * C; } function Y(y) { return PAD + (R - y) * C; }
    function plain(s) { return String(s).replace(/<[^>]+>/g, ''); }
    function aligned(p, q) { return p[0] === q[0] || p[1] === q[1]; }
    function len(p, q) { return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]); }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var i, ps = st.pts, n = ps.length, hide = cfg.hide == null ? -1 : cfg.hide;
      if (cfg.grid !== false) for (i = -R; i <= R; i++) { svg.appendChild(sv('line', { 'class': 'gp-gl', x1: X(i), y1: Y(-R), x2: X(i), y2: Y(R) })); svg.appendChild(sv('line', { 'class': 'gp-gl', x1: X(-R), y1: Y(i), x2: X(R), y2: Y(i) })); }
      svg.appendChild(sv('line', { 'class': 'gp-ax', x1: X(-R), y1: Y(0), x2: X(R), y2: Y(0) }));
      svg.appendChild(sv('line', { 'class': 'gp-ax', x1: X(0), y1: Y(-R), x2: X(0), y2: Y(R) }));
      svg.appendChild(sv('text', { 'class': 'gp-axl', x: X(R) - 4, y: Y(0) - 8, 'text-anchor': 'end' }, 'x'));
      svg.appendChild(sv('text', { 'class': 'gp-axl', x: X(0) + 8, y: Y(R) + 14 }, 'y'));
      if (cfg.ticks !== false) for (i = -R; i <= R; i++) if (i && (R <= 6 || i % 2 === 0)) { svg.appendChild(sv('text', { 'class': 'gp-tn', x: X(i), y: Y(0) + 15 }, fm(i))); svg.appendChild(sv('text', { 'class': 'gp-tn', x: X(0) - 12, y: Y(i) + 4 }, fm(i))); }
      var minx = Math.min.apply(null, ps.map(function (p) { return p[0]; })), maxx = Math.max.apply(null, ps.map(function (p) { return p[0]; }));
      var miny = Math.min.apply(null, ps.map(function (p) { return p[1]; })), maxy = Math.max.apply(null, ps.map(function (p) { return p[1]; }));
      var cuts = [];
      if (st.box && n === 3) {   // box-and-subtract: the right triangles between each slanted side and the box
        svg.appendChild(sv('rect', { 'class': 'gp-box', x: X(minx), y: Y(maxy), width: (maxx - minx) * C, height: (maxy - miny) * C }));
        for (i = 0; i < 3; i++) {
          var p = ps[i], q = ps[(i + 1) % 3], o = ps[(i + 2) % 3]; if (aligned(p, q)) continue;
          var c1 = [p[0], q[1]], c2 = [q[0], p[1]];
          var side = function (c) { return Math.sign((q[0] - p[0]) * (c[1] - p[1]) - (q[1] - p[1]) * (c[0] - p[0])); };
          var cn = side(c1) !== side(o) ? c1 : c2, ar = Math.abs((q[0] - p[0]) * (q[1] - p[1])) / 2;
          cuts.push(ar);
          svg.appendChild(sv('polygon', { 'class': 'gp-cut', points: [p, q, cn].map(function (r) { return X(r[0]) + ',' + Y(r[1]); }).join(' ') }));
          svg.appendChild(sv('text', { 'class': 'gp-cutl', x: X((p[0] + q[0] + cn[0]) / 3), y: Y((p[1] + q[1] + cn[1]) / 3) }, String(ar)));
        }
      }
      var vis = ps.filter(function (_, j) { return j !== hide; });
      if (hide < 0) svg.appendChild(sv('polygon', { 'class': 'gp-poly', points: ps.map(function (r) { return X(r[0]) + ',' + Y(r[1]); }).join(' ') }));
      else svg.appendChild(sv('polyline', { 'class': 'gp-open', points: ps.slice(hide + 1).concat(ps.slice(0, hide)).map(function (r) { return X(r[0]) + ',' + Y(r[1]); }).join(' ') }));
      if (st.lens) for (i = 0; i < n; i++) {
        var a = ps[i], b = ps[(i + 1) % n]; if (i === hide || (i + 1) % n === hide || !aligned(a, b) || len(a, b) === 0) continue;
        var horiz = a[1] === b[1], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], up = horiz ? (a[1] >= (miny + maxy) / 2 ? 1 : -1) : 0, rt = horiz ? 0 : (a[0] >= (minx + maxx) / 2 ? 1 : -1);
        svg.appendChild(sv('text', { 'class': 'gp-len', x: X(mid[0]) + rt * 20, y: Y(mid[1]) - up * 14 }, String(len(a, b))));
      }
      var cx = 0, cy = 0; vis.forEach(function (r) { cx += r[0]; cy += r[1]; }); cx /= vis.length; cy /= vis.length;
      ps.forEach(function (r, j) {
        if (j === hide) return;
        var dr = dragIdx.indexOf(j) >= 0 && !locked;
        if (dr) svg.appendChild(sv('circle', { 'class': 'gp-h', cx: X(r[0]), cy: Y(r[1]), r: 10, tabindex: '0', role: 'slider', 'data-i': j, 'aria-label': 'Vertex ' + names[j] + ' at ' + plain(pt(r)).replace(/−/g, 'minus ') + '. Use the arrow keys to move it.' }));
        else svg.appendChild(sv('circle', { 'class': 'gp-pt', cx: X(r[0]), cy: Y(r[1]), r: 5 }));
        var dx = r[0] - cx, dy = r[1] - cy, txt = names[j] + (cfg.coords ? plain(pt(r)) : '');
        var hw = txt.length * 4.2 + 4, lx = X(r[0]) + (dx >= 0 ? 1 : -1) * (cfg.coords ? hw + 6 : 16), ly = Y(r[1]) + (dy >= 0 ? -1 : 1) * 15;
        lx = Math.max(hw, Math.min(S - hw, lx));
        svg.appendChild(sv('text', { 'class': 'gp-lab', x: lx, y: Math.max(10, Math.min(S - 10, ly)), 'text-anchor': 'middle' }, txt));
      });
      svg.setAttribute('aria-label', 'Coordinate plane with ' + (hide >= 0 ? 'points ' : 'polygon ') + vis.length + ' vertices' + (cfg.coords || !noRead ? ': ' + ps.filter(function (_, j) { return j !== hide; }).map(function (r) { return plain(pt(r)).replace(/−/g, 'minus '); }).join(', ') : '') + '.');
      if (btns) [].forEach.call(btns.children, function (bt) { bt.setAttribute('aria-pressed', st[bt.dataset.k] ? 'true' : 'false'); });
      if (noRead) { read.innerHTML = ''; return; }
      var bits = [ps.map(function (r, j) { return names[j] + pt(r); }).join(', ')];
      if (st.lens) {
        var sides = ps.map(function (r, j) { return aligned(r, ps[(j + 1) % n]) ? len(r, ps[(j + 1) % n]) : null; });
        bits.push(sides.every(function (x) { return x != null; }) ? 'perimeter ' + sides.join(' + ') + ' = <b>' + sides.reduce(function (s, x) { return s + x; }, 0) + '</b> units' : 'a slanted side is not along a grid line');
      }
      if (st.box && n === 3) bits.push('box ' + (maxx - minx) + ' × ' + (maxy - miny) + ' = ' + (maxx - minx) * (maxy - miny) + (cuts.length ? ', minus ' + cuts.join(' − ') : '') + ' = <b>' + shoelace(ps) + '</b> square units');
      else if (n >= 3 && shoelace(ps) > 0) bits.push('area <b>' + shoelace(ps) + '</b> square units');
      read.innerHTML = bits.join(' · ');
    }
    function set(o) { if (locked) return; if (o.pts) st.pts = o.pts.map(function (p) { return [Math.max(-R, Math.min(R, p[0])), Math.max(-R, Math.min(R, p[1]))]; }); if (o.lens != null) st.lens = o.lens; if (o.box != null) st.box = o.box; draw(); }
    function moveTo(i, p) { var ps = st.pts.map(function (r) { return r.slice(); }); ps[i] = p; set({ pts: ps }); }
    var dragging = -1, lastI = dragIdx[0];
    function g(e) { var r = svg.getBoundingClientRect(), s = S / r.width; return [Math.round(((e.clientX - r.left) * s - PAD) / C - R), Math.round(R - ((e.clientY - r.top) * s - PAD) / C)]; }
    svg.addEventListener('pointerdown', function (e) {
      if (!dragIdx.length || locked) return;
      var t = e.target.getAttribute && e.target.getAttribute('data-i'); dragging = t != null ? +t : lastI; lastI = dragging;
      try { svg.setPointerCapture(e.pointerId); } catch (er) { } moveTo(dragging, g(e)); e.preventDefault();
    });
    svg.addEventListener('pointermove', function (e) { if (dragging >= 0) moveTo(dragging, g(e)); });
    svg.addEventListener('pointerup', function () { dragging = -1; });
    svg.addEventListener('keydown', function (e) {
      var t = e.target.getAttribute && e.target.getAttribute('data-i'); if (t == null || locked) return;
      var d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return;
      e.preventDefault(); var i = +t; lastI = i; moveTo(i, [st.pts[i][0] + d[0], st.pts[i][1] + d[1]]);
      setTimeout(function () { var h = svg.querySelector('.gp-h[data-i="' + i + '"]'); if (h) h.focus(); }, 0);
    });
    var btns = null, node = document.createElement('div'); node.className = 'gp-manip'; node.appendChild(svg); node.appendChild(read);
    if (!still && (cfg.lensBtn || cfg.boxBtn)) {
      btns = document.createElement('div'); btns.className = 'gp-btns';
      [['lensBtn', 'lens', '📏 Side lengths'], ['boxBtn', 'box', '▭ Box and subtract']].forEach(function (b) {
        if (!cfg[b[0]]) return; var e = document.createElement('button'); e.type = 'button'; e.className = 'btn small'; e.textContent = b[2]; e.dataset.k = b[1];
        e.onclick = function () { var o = {}; o[b[1]] = !st[b[1]]; set(o); }; btns.appendChild(e);
      });
      node.appendChild(btns);
    }
    if (dragIdx.length) { var tip = document.createElement('div'); tip.className = 'gp-tip'; tip.textContent = 'Drag a yellow vertex or tap where it should go (or tab to it and use the arrow keys).'; node.appendChild(tip); }
    draw();
    return { node: node, get: function () { return { pts: st.pts.map(function (p) { return p.slice(); }), lens: st.lens, box: st.box }; }, set: set, lock: function () { locked = true; if (btns) [].forEach.call(btns.children, function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): a rectangle in Quadrant I: side lengths and perimeter. level 2 (Developed): a rectangle that
     crosses an axis: perimeter and area. level 3 (Deep, stretch): find the missing vertex of a rectangle or
     parallelogram, then its area. */
  function lenWhy(a, b, name, axis) {   // the length between two coordinates, with negatives handled
    var hi = Math.max(a, b), lo = Math.min(a, b);
    return eq(name + ' = ' + fm(hi) + ' − ' + pr(lo)) + eq(name + ' = ' + (hi - lo)) + (lo < 0 && hi > 0 ? 'The side crosses the ' + axis + ': ' + (-lo) + ' units on one side and ' + hi + ' on the other.' : '');
  }
  function rect(R, cross) {
    for (var t = 0; t < 200; t++) {
      var x1, x2, y1, y2;
      if (!cross) { x1 = R.i(1, 4); x2 = x1 + R.i(2, 6); y1 = R.i(1, 3); y2 = y1 + R.i(2, 5); }
      else { x1 = R.i(-7, 3); x2 = x1 + R.i(3, 9); y1 = R.i(-6, 3); y2 = y1 + R.i(2, 8); }
      if (x2 > 8 || y2 > 8 || x1 === 0 || x2 === 0 || y1 === 0 || y2 === 0) continue;
      if (x2 - x1 === y2 - y1) continue;
      if (cross && !((x1 < 0 && x2 > 0) || (y1 < 0 && y2 > 0))) continue;
      return [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];
    }
    return cross ? [[-2, 1], [4, 1], [4, 6], [-2, 6]] : [[1, 1], [5, 1], [5, 4], [1, 4]];
  }
  function gen(level, R) {
    if (level === 1 || level === 2) {
      var ps = rect(R, level === 2), A = ps[0], B = ps[1], Cc = ps[2], D = ps[3];
      var w = B[0] - A[0], h = Cc[1] - B[1], P = 2 * w + 2 * h, Ar = w * h;
      var q = 'Plot A' + pt(A) + ', B' + pt(B) + ', C' + pt(Cc) + ' and D' + pt(D) + ' to make rectangle ABCD. ' + (level === 1 ? 'Find the lengths of AB and BC, and the perimeter.' : 'Find its perimeter and its area.');
      var fig = { manip: { pts: ps, coords: true, grid: false, ticks: false, noRead: true } };
      var wrongW = Math.abs(Math.abs(B[0]) - Math.abs(A[0])), wrongH = Math.abs(Math.abs(Cc[1]) - Math.abs(B[1]));
      var sideDecide = { kind: 'decide', key: level === 1 ? 'side-how' : 'side-neg', type: 'mc', q: 'A' + pt(A) + ' and B' + pt(B) + ' have the same ' + v('y') + '-coordinate. How do you find the length AB?',
        choices: level === 1 ? ['Subtract the ' + v('x') + '-coordinates: ' + B[0] + ' − ' + A[0], 'Count the grid dots from A to B', 'Add the ' + v('x') + '-coordinates: ' + B[0] + ' + ' + A[0]]
          : ['Subtract the ' + v('x') + '-coordinates: ' + fm(B[0]) + ' − ' + pr(A[0]), 'Subtract the sizes: ' + Math.max(Math.abs(A[0]), Math.abs(B[0])) + ' − ' + Math.min(Math.abs(A[0]), Math.abs(B[0])), 'Count the grid dots from A to B'], ans: 0,
        trap: level === 1 ? [{ choice: 1, say: 'Counting dots counts one too many: count the units (the spaces) between them.' }, { choice: 2, say: 'Adding gives where they are together, not how far apart they are.' }]
          : [{ choice: 1, say: 'Check the signs: ' + (A[0] < 0 && B[0] > 0 ? 'A is left of the ' + v('y') + '-axis and B is right of it, so the distances add.' : 'subtracting a negative means adding.') }, { choice: 2, say: 'Counting dots counts one too many: count the units between them.' }],
        hint: 'Length along a grid line = the bigger coordinate minus the smaller one.', why: 'Same ' + v('y') + ', so AB runs across: its length is the change in ' + v('x') + '.' };
      var stepsL = [
        sideDecide,
        { kind: 'do', type: 'num', final: level === 1 ? 1 : 0, lab: 'AB =', unit: 'units', q: 'AB = ' + fm(B[0]) + ' − ' + pr(A[0]) + ' = ?', ans: [w], hint: level === 2 && A[0] < 0 ? 'Subtracting a negative is adding: ' + fm(B[0]) + ' − ' + pr(A[0]) + ' = ' + fm(B[0]) + ' + ' + (-A[0]) + '.' : 'Take the smaller ' + v('x') + ' from the bigger one.',
          why: lenWhy(A[0], B[0], 'AB', v('y') + '-axis'), trap: [{ v: [w + 1], say: 'That counts the dots, not the units between them.' }].concat(wrongW !== w ? [{ v: [wrongW], say: 'Careful with the negative: ' + fm(B[0]) + ' − ' + pr(A[0]) + ' adds ' + Math.abs(A[0]) + '.' }] : []) },
        { kind: 'do', type: 'num', final: level === 1 ? 1 : 0, lab: 'BC =', unit: 'units', q: 'B' + pt(B) + ' and C' + pt(Cc) + ' have the same ' + v('x') + '. BC = ?', ans: [h], hint: 'This side goes up and down: subtract the ' + v('y') + '-coordinates.',
          why: lenWhy(B[1], Cc[1], 'BC', v('x') + '-axis'), trap: [{ v: [h + 1], say: 'That counts the dots, not the units between them.' }].concat(wrongH !== h ? [{ v: [wrongH], say: 'Careful with the negative: subtracting a negative adds.' }] : []) }
      ];
      if (level === 1) stepsL.push(
        { kind: 'decide', key: 'per-how', type: 'mc', q: 'How do you find the perimeter of rectangle ABCD?', choices: ['Add all four sides: 2 × AB + 2 × BC', 'Multiply AB × BC', 'Add AB + BC'], ans: 0,
          trap: [{ choice: 1, say: 'Multiplying gives the area, the squares inside. Perimeter goes around.' }, { choice: 2, say: 'That is only halfway around.' }], hint: 'Perimeter is the whole distance around.', why: 'Opposite sides of a rectangle are equal, so ' + v('P') + ' = 2 × AB + 2 × BC.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Perimeter =', unit: 'units', q: 'Perimeter = ?', ans: [P], hint: w + ' + ' + h + ' + ' + w + ' + ' + h, why: eq(v('P') + ' = 2(' + w + ') + 2(' + h + ')') + eq(v('P') + ' = ' + P + ' units'), trap: [{ v: [Ar], say: 'That is the area. The perimeter adds the sides.' }, { v: [w + h], say: 'That is only halfway around.' }] });
      else stepsL.push(
        { kind: 'do', type: 'num', final: 1, lab: 'Perimeter =', unit: 'units', q: 'Perimeter = 2 × AB + 2 × BC = ?', ans: [P], hint: 'Two lengths of ' + w + ' and two of ' + h + '.', why: eq(v('P') + ' = 2(' + w + ') + 2(' + h + ')') + eq(v('P') + ' = ' + P + ' units'), trap: [{ v: [Ar], say: 'That is the area. The perimeter adds the sides.' }, { v: [w + h], say: 'That is only halfway around.' }] },
        { kind: 'decide', key: 'area-how', type: 'mc', q: 'How do you find the area?', choices: ['Multiply length × width: AB × BC', 'Add all four sides', 'Add AB + BC'], ans: 0,
          trap: [{ choice: 1, say: 'Adding the sides is the perimeter. Area counts the unit squares inside.' }, { choice: 2, say: 'Area multiplies: rows × squares in each row.' }], hint: 'How many unit squares cover it?', why: eq(v('A') + ' = ' + v('l') + ' × ' + v('w')) },
        { kind: 'do', type: 'num', final: 1, lab: 'Area =', unit: 'square units', q: 'Area = ' + w + ' × ' + h + ' = ?', ans: [Ar], hint: 'Multiply the two side lengths.', why: eq(v('A') + ' = ' + w + ' × ' + h) + eq(v('A') + ' = ' + Ar + ' square units'), trap: [{ v: [P], say: 'That is the perimeter. Area multiplies length by width.' }, { v: [(w + 1) * (h + 1)], say: 'That counts dots. Use the lengths in units.' }] });
      return { q: q, fig: fig, steps: stepsL,
        verify: function () { return steps1(A[0], B[0]) === w && steps1(B[1], Cc[1]) === h && shoelace(ps) === Ar && P === steps1(A[0], B[0]) * 2 + steps1(B[1], Cc[1]) * 2; } };
    }
    // level 3: the missing vertex D of parallelogram (or rectangle) ABCD, then the area
    var A3, B3, C3, D3, base, ht, sh, t;
    for (t = 0; t < 300; t++) {
      base = R.i(3, 8); ht = R.i(2, 7); sh = R.pick([0, R.i(-4, 4)]);
      var ax = R.i(-8, 8 - base), ay = R.i(-7, 7 - ht), flipV = R.f() < 0.5;
      A3 = [ax, ay]; B3 = [ax + base, ay]; C3 = [ax + base + sh, ay + ht]; D3 = [ax + sh, ay + ht];
      if (flipV) { A3 = [ax, -ay]; B3 = [ax + base, -ay]; C3 = [ax + base + sh, -ay - ht]; D3 = [ax + sh, -ay - ht]; }
      var all = [A3, B3, C3, D3];
      if (!all.every(function (p) { return Math.abs(p[0]) <= 8 && Math.abs(p[1]) <= 8 && p[0] && p[1]; })) continue;
      if (Math.abs(sh) === base) continue;
      break;
    }
    var mvx = C3[0] - B3[0], mvy = C3[1] - B3[1], isRect = sh === 0, Ar3 = base * ht, shape = isRect ? 'rectangle' : 'parallelogram';
    var wrongD = [B3[0] + C3[0] - A3[0], B3[1] + C3[1] - A3[1]], slant = Math.sqrt(sh * sh + ht * ht);
    var dirTxt = function (dx, dy) { return (dx ? Math.abs(dx) + (dx > 0 ? ' right' : ' left') : '0 across') + ', ' + Math.abs(dy) + (dy > 0 ? ' up' : ' down'); };
    var areaTraps = [{ v: [2 * base + 2 * ht], say: 'That adds lengths. Area multiplies base × height.' }];
    if (!isRect && Number.isInteger(slant)) areaTraps.push({ v: [base * slant], say: 'Use the height, the straight up-down distance, not the slanted side.' });
    return {
      q: 'A' + pt(A3) + ', B' + pt(B3) + ' and C' + pt(C3) + ' are three vertices of <b>' + shape + ' ABCD</b>. Find the fourth vertex D, then the area of ABCD.',
      fig: { manip: { pts: [A3, B3, C3, D3], hide: 3, coords: true, grid: false, ticks: false, noRead: true } },
      steps: [
        { kind: 'decide', key: 'missing-v', type: 'mc', q: 'In a ' + shape + ', opposite sides are parallel and equal. How can you find D?', choices: ['Start at A and make the same move that takes B to C', 'Start at B and make the move that takes A to C', 'Change the signs of the coordinates of B'], ans: 0,
          trap: [{ choice: 1, say: 'That pairs the wrong sides. Side AD must match side BC, so start at A.' }, { choice: 2, say: 'A sign change is a reflection or rotation; it does not make parallel sides.' }],
          hint: 'Side AD is opposite side BC. They must point the same way and be the same length.', why: 'AD is parallel and equal to BC, so D is the same move from A as C is from B.' },
        { kind: 'do', type: 'num', lab: 'Change in x, change in y:', q: 'From B' + pt(B3) + ' to C' + pt(C3) + ': how far across, and how far up or down? (Right and up are positive.)', ans: [mvx, mvy], hint: 'Subtract: C minus B, for each coordinate.',
          why: eq(fm(C3[0]) + ' − ' + pr(B3[0]) + ' = ' + fm(mvx)) + eq(fm(C3[1]) + ' − ' + pr(B3[1]) + ' = ' + fm(mvy)) + 'B to C is ' + dirTxt(mvx, mvy) + '.', trap: { v: [-mvx, -mvy].filter(function (x, j) { return x !== [mvx, mvy][j]; }), say: 'That is from C back to B. Go from B to C: C minus B.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'D (x, y) =', q: 'Make the same move from A' + pt(A3) + '. D = ?', ans: D3.slice(), hint: 'Add the two changes to the coordinates of A.',
          why: eq('D = (' + fm(A3[0]) + ' + ' + pr(mvx) + ', ' + fm(A3[1]) + ' + ' + pr(mvy) + ')') + eq('D = ' + pt(D3)) + 'Check: the diagonals AC and BD share a midpoint ✓',
          trap: { v: wrongD.filter(function (x, j) { return x !== D3[j]; }), say: 'That point makes a different parallelogram (ABDC). Start from A, not from C.' } },
        { kind: 'decide', key: 'para-area', type: 'mc', q: 'How do you find the area of ' + shape + ' ABCD?', choices: ['Base × height, where the height is the straight up-down distance', isRect ? 'Add all four sides' : 'Base × the slanted side', 'Add the base and the height'], ans: 0,
          trap: [{ choice: 1, say: isRect ? 'Adding sides gives the perimeter.' : 'The slanted side is longer than the height. Use the straight up-down distance.' }, { choice: 2, say: 'Area multiplies.' }],
          hint: 'Cut a triangle off one end and slide it to the other: it becomes a rectangle.', why: eq(v('A') + ' = ' + v('b') + v('h')) + 'A parallelogram has the same area as a rectangle with the same base and height.' },
        { kind: 'do', type: 'num', lab: 'Base, height:', unit: 'units', q: 'The base AB and the height (the up-down distance between AB and DC) = ?', ans: [base, ht], hint: 'AB is horizontal: subtract the ' + v('x') + '-coordinates. The height: subtract the ' + v('y') + '-coordinates of B and C.',
          why: eq('AB = ' + fm(B3[0]) + ' − ' + pr(A3[0])) + eq('AB = ' + base) + eq(v('h') + ' = |' + fm(C3[1]) + ' − ' + pr(B3[1]) + '|') + eq(v('h') + ' = ' + ht) },
        { kind: 'do', type: 'num', final: 1, lab: 'Area =', unit: 'square units', q: 'Area = ' + base + ' × ' + ht + ' = ?', ans: [Ar3], hint: 'Base times height.', why: eq(v('A') + ' = ' + base + ' × ' + ht) + eq(v('A') + ' = ' + Ar3 + ' square units'), trap: areaTraps }
      ],
      verify: function () {
        var midOk = A3[0] + C3[0] === B3[0] + D3[0] && A3[1] + C3[1] === B3[1] + D3[1];
        return midOk && shoelace([A3, B3, C3, D3]) === Ar3 && steps1(A3[0], B3[0]) === base && !(wrongD[0] === D3[0] && wrongD[1] === D3[1]);
      }
    };
  }

  var BOXT = [[-3, -2], [3, -2], [1, 3]];
  SK[ID] = {
    id: ID, area: 'G', name: 'Polygons on the plane', full: 'Polygons on the coordinate plane',
    manip: manip, gen: gen,
    hook: {
      q: 'A fence runs from <b>A(−2, 1)</b> to <b>B(4, 1)</b>. How long is it?',
      fig: { manip: { R: 6, pts: [[-2, 1], [4, 1]], coords: true } },
      choices: ['6 units', '2 units', '7 units'], ans: 0,
      after: '6 units: 2 to get from A to the ' + v('y') + '-axis, then 4 more. 4 − 2 forgets that −2 is on the other side, and counting dots gives 7. Here is how to measure any side of a polygon on the plane.'
    },
    notes: [
      { text: 'A <b>polygon</b> is made by joining points in order, the last back to the first. Drag D so ABCD is a rectangle.',
        manip: { pts: [[-3, 1], [3, 1], [3, 5], [0, -2]], drag: [3] },
        blank: { type: 'manip', check: function (s) { return s.pts[3][0] === -3 && s.pts[3][1] === 5; }, ans: 'D(−3, 5)', fill: function (m) { var p = m.get().pts; p[3] = [-3, 5]; m.set({ pts: p }); }, no: 'D must be straight above A and straight across from C: D(−3, 5).' },
        keep: 'A rectangle ABCD: A(−3, 1), B(3, 1), C(3, 5), D(−3, 5). Join the vertices in order.' },
      { text: 'A(−3, 1) and B(3, 1) have the same ' + v('y') + ', so AB runs straight across. A is 3 left of the ' + v('y') + '-axis and B is 3 right of it.',
        blank: { type: 'type', text: 'AB = 3 − (−3) = {{0}} units', ans: [6], no: 'Subtracting a negative adds: 3 + 3.' },
        keep: 'Same ' + v('y') + ': length = bigger ' + v('x') + ' − smaller ' + v('x') + '. 3 − (−3) = {{0}}.' },
      { text: 'Sam counts the grid dots from A(−3, 1) to B(3, 1) and gets 7. Is he right?',
        blank: { type: 'choose', choices: ['Yes', 'No: count the units (spaces), not the dots. It is 6'], ans: 1, no: 'From −3 to 3 there are 7 dots but only 6 one-unit steps.' },
        keep: 'Trap: counting points gives one too many. Count the units between them.' },
      { text: 'B(3, 1) and C(3, 5) have the same ' + v('x') + ', so BC runs straight up.',
        blank: { type: 'type', text: 'BC = 5 − 1 = {{0}} units', ans: [4], no: 'Subtract the ' + v('y') + '-coordinates: 5 − 1.' },
        keep: 'Same ' + v('x') + ': length = bigger ' + v('y') + ' − smaller ' + v('y') + '. BC = {{0}}.' },
      { text: 'Press <b>📏 Side lengths</b> to label every side. The perimeter is all four added together.',
        manip: { pts: [[-3, 1], [3, 1], [3, 5], [-3, 5]], lensBtn: true },
        blank: { type: 'type', text: 'Perimeter = 6 + 4 + 6 + 4 = {{0}} units', ans: [20], no: 'Add the four side lengths.' },
        keep: 'Perimeter: add the sides. 6 + 4 + 6 + 4 = {{0}} units.' },
      { text: 'Area counts the unit squares inside: length × width.',
        blank: { type: 'type', text: 'Area = 6 × 4 = {{0}} square units', ans: [24], no: 'Multiply the length by the width.' },
        keep: 'Area of a rectangle: ' + v('A') + ' = ' + v('l') + ' × ' + v('w') + ' = 6 × 4 = {{0}} square units.' },
      { text: 'Jo says the area of ABCD is 20 square units, because she added the four sides. True or false?',
        blank: { type: 'choose', choices: ['True', 'False: adding the sides gives the perimeter. The area is 24'], ans: 1, no: 'Adding sides measures the distance around, not the squares inside.' },
        keep: 'Trap: using the perimeter for the area. Perimeter adds; area multiplies.' },
      { text: 'A triangle\'s area: draw a box around it and subtract the corner triangles. Press <b>▭ Box and subtract</b>: the box is 6 × 5 = 30.',
        manip: { pts: BOXT, boxBtn: true },
        blank: { type: 'type', text: 'Area = 30 − {{0}} − {{1}} = 15 square units', ans: [10, 5], anyOrder: true, no: 'The two purple corner triangles are labelled with their areas.' },
        keep: 'Box and subtract: box 6 × 5 = 30, minus corners {{0}} and {{1}}, leaves 15.' },
      { text: 'In a parallelogram, opposite sides are parallel and equal. B to C is 2 right, 4 up: drag D so it is 2 right, 4 up from A.',
        manip: { pts: [[-4, -2], [2, -2], [4, 2], [-5, 4]], drag: [3] },
        blank: { type: 'manip', check: function (s) { return s.pts[3][0] === -2 && s.pts[3][1] === 2; }, ans: 'D(−2, 2)', fill: function (m) { var p = m.get().pts; p[3] = [-2, 2]; m.set({ pts: p }); }, no: 'From A(−4, −2), go 2 right and 4 up: D(−2, 2).' },
        keep: 'Missing vertex: make the same move from A that takes B to C. A(−4, −2) → D(−2, 2).' }
    ],
    example: {
      q: 'Plot <b>A(−3, −2)</b>, <b>B(5, −2)</b>, <b>C(5, 4)</b> and <b>D(−3, 4)</b>. Find the perimeter and the area of ABCD.',
      fig: { manip: { pts: [[-3, -2], [5, -2], [5, 4], [-3, 4]], coords: true, grid: false, ticks: false, noRead: true } },
      steps: [
        { type: 'mc', q: 'A and B have the same y. How do you find AB?', choices: ['5 − (−3)', '5 − 3', 'Count the dots from A to B'], ans: 0 },
        { type: 'num', lab: 'AB =', unit: 'units', q: 'AB = ?', ans: [8] },
        { type: 'num', lab: 'BC =', unit: 'units', q: 'BC = 4 − (−2) = ?', ans: [6] },
        { type: 'num', lab: 'Perimeter =', unit: 'units', q: 'Perimeter = ?', ans: [28] },
        { type: 'num', lab: 'Area =', unit: 'square units', q: 'Area = ?', ans: [48] }
      ],
      whys: ['Same ' + v('y') + ', so subtract the ' + v('x') + '-coordinates, keeping the sign of −3.', '', '', '', '']
    },
    summaryTitle: 'Polygons on the coordinate plane'
  };
  (function () {
    var w = SK[ID].example.whys;
    w[1] = eq('AB = 5 − (−3)') + eq('AB = 8') + 'Check: 3 units left of the axis plus 5 right of it.';
    w[2] = eq('BC = 4 − (−2)') + eq('BC = 6');
    w[3] = eq(v('P') + ' = 2(8) + 2(6)') + eq(v('P') + ' = 28 units');
    w[4] = eq(v('A') + ' = 8 × 6') + eq(v('A') + ' = 48 square units');
  })();
})();
