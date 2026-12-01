/* Skill: Area of triangles, quadrilaterals and polygons (g-area-polygons).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a cut-and-rearrange manipulative, guided
   practice in decide / do steps, then On your own. Problems are generated fresh each time; every answer is computed
   and then checked a second way before it is used. */
(function () {
  'use strict';
  var ID = 'g-area-polygons';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };   // an italic variable
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var HALF = fr(1, 2);
  var sb = function (x, n) { return v(x) + '<sub>' + n + '</sub>'; };
  var UNITS = ['cm', 'in', 'ft'];
  var TRIPLES = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10]];   // offset, height, slanted side: a slanted side with a whole length

  var CSS = [
    '.gap-manip{margin:10px 0;max-width:560px}',
    '.gap-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF7EC);border-radius:12px;touch-action:none;-webkit-user-select:none;user-select:none}',
    '.gap-gl{stroke:#D3CCB8;stroke-width:1}',
    '.gap-shape{fill:rgba(91,150,230,.22);stroke:#1F5FA8;stroke-width:3;stroke-linejoin:round}',
    '.gap-piece{fill:rgba(255,200,74,.6);stroke:#9A6A00;stroke-width:2.5;stroke-linejoin:round}',
    '.gap-ghost{fill:none;stroke:#9A6A00;stroke-width:2;stroke-dasharray:6 5}',
    '.gap-copy{fill:rgba(46,143,99,.22);stroke:#1E6B47;stroke-width:2.5;stroke-dasharray:8 4;stroke-linejoin:round}',
    '.gap-h{stroke:#B0362A;stroke-width:2.5;stroke-dasharray:6 4}',
    '.gap-ext{stroke:#55607A;stroke-width:1.5;stroke-dasharray:4 4}',
    '.gap-split{stroke:#6B33B8;stroke-width:2.5;stroke-dasharray:7 5}',
    '.gap-ra{fill:none;stroke:#B0362A;stroke-width:2}',
    '.gap-lab{font:700 15px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:#FBF7EC;stroke-width:5px;stroke-linejoin:round}',
    '.gap-lab.h{fill:#B0362A}.gap-lab.sl{fill:#4A5068}.gap-lab.cp{fill:#1E6B47}',
    '.gap-vx{font:600 17px "STIX Two Text","Times New Roman",serif;fill:#1B1A22;text-anchor:middle;dominant-baseline:central}',
    '.gap-dot{fill:#1B1A22}',
    '.gap-box{fill:none;stroke:#6B33B8;stroke-width:2.5;stroke-dasharray:7 4}',
    '.gap-corner{fill:rgba(232,88,76,.22);stroke:none}',
    '.gap-handle{fill:#FFC94A;stroke:#1B1A22;stroke-width:2.5;cursor:ew-resize}',
    '.gap-handle:focus{outline:none;stroke:#E8584C;stroke-width:4}',
    '.gap-read{font-size:15px;margin-top:6px;min-height:1.3em}',
    '.gap-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
    '.gap-tip{font-size:13px;color:var(--muted);margin-top:4px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the manipulative: a polygon you can cut and rearrange ----------------
     cfg: { kind: 'para' | 'tri' | 'trap' | 'house' | 'quad', b (base), h (height), t (top base of a trapezoid),
            s (how far the top / apex leans right), hr, ht (house: rectangle height, roof height), pts (quad, grid units),
            names (quad vertex letters), lab: { b, h, t, sl, r } side labels, grid, drag (move the top with the handle),
            sMin, sMax, cutBtn (✂ cut and slide / ⧉ copy and turn), boxBtn (quad: draw the box around it), still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', C = cfg.C || 30, PAD = 46, kind = cfg.kind || 'para';
    var still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var b = cfg.b || 6, h = cfg.h || 4, t = cfg.t || 3;
    var lab = cfg.lab || (cfg.labels === false ? {} : { b: String(b), h: String(h), t: String(t) });
    var st = { s: cfg.s != null ? cfg.s : 2, cut: !!cfg.cut, box: !!cfg.box };
    var sMin = cfg.sMin != null ? cfg.sMin : st.s, sMax = cfg.sMax != null ? cfg.sMax : st.s;
    var canDrag = !!cfg.drag && !still && (kind === 'para' || kind === 'tri' || kind === 'trap');
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }

    function geo(s, cut) {
      var g = { pts: [], labs: [], hl: null, ext: null, copy: null, piece: null, ghost: null, hand: null, split: null, main: null };
      if (kind === 'para') {
        g.pts = [[s, 0], [s + b, 0], [b, h], [0, h]]; g.labs = [lab.t2 || '', '', lab.b, lab.sl]; g.sl = 3; g.hl = { x: s, y1: 0, y2: h }; g.hand = [s, 0];
        if (cut && s > 0 && s <= b) { g.main = [[s, 0], [s + b, 0], [b, h], [s, h]]; g.piece = [[b, h], [s + b, 0], [s + b, h]]; g.ghost = [[0, h], [s, 0], [s, h]]; }
      } else if (kind === 'tri') {
        g.pts = [[s, 0], [b, h], [0, h]]; g.labs = ['', lab.b, lab.sl]; g.sl = 2; g.hl = { x: s, y1: 0, y2: h }; g.hand = [s, 0];
        if (cut) g.copy = [[b, h], [s, 0], [b + s, 0]];
      } else if (kind === 'trap') {
        g.pts = [[s, 0], [s + t, 0], [b, h], [0, h]]; g.labs = [lab.t, lab.r, lab.b, lab.sl]; g.sl = 3; g.hl = { x: s, y1: 0, y2: h }; g.hand = [s, 0];
        if (cut) g.copy = [[s + t, 0], [b + s + t, 0], [b + t, h], [b, h]];
      } else if (kind === 'house') {
        var w = b, hr = cfg.hr || 4, ht = cfg.ht || 2;
        g.pts = [[0, ht], [w / 2, 0], [w, ht], [w, ht + hr], [0, ht + hr]]; g.labs = ['', '', lab.r, lab.b, ''];
        g.hl = { x: w / 2, y1: 0, y2: ht }; g.split = [[0, ht], [w, ht]];
      } else {
        g.pts = cfg.pts || [[1, 0], [4, 1], [3, 3], [0, 2]]; g.labs = [];
      }
      if (g.hl && kind !== 'house' && (g.hl.x < 0 || g.hl.x > b)) g.ext = [Math.min(0, g.hl.x), Math.max(b, g.hl.x), h];
      return g;
    }
    // the drawing area: big enough for the shape at either end of its lean, with any copy beside it
    var xlo = 0, xhi = 0, yhi = 0;
    [sMin, sMax, st.s].forEach(function (s) {
      var g = geo(s, true);
      [g.pts, g.copy || [], g.piece || []].forEach(function (list) { list.forEach(function (p) { xlo = Math.min(xlo, p[0]); xhi = Math.max(xhi, p[0]); yhi = Math.max(yhi, p[1]); }); });
    });
    if (kind === 'quad') { xlo = 0; xhi = cfg.gw || xhi; yhi = cfg.gh || yhi; }
    xlo = Math.floor(xlo); xhi = Math.ceil(xhi); yhi = Math.ceil(yhi);
    var Wpx = (xhi - xlo) * C + 2 * PAD, Hpx = yhi * C + 2 * PAD;
    var svg = sv('svg', { 'class': 'gap-svg', viewBox: '0 0 ' + Wpx + ' ' + Hpx, role: 'img' });
    var read = document.createElement('div'); read.className = 'gap-read'; read.setAttribute('aria-live', 'polite');
    function X(x) { return PAD + (x - xlo) * C; } function Y(y) { return PAD + y * C; }
    function P(list) { return list.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' '); }
    function label(txt, x, y, cls) { if (txt == null || txt === '') return; svg.appendChild(sv('text', { 'class': 'gap-lab' + (cls ? ' ' + cls : ''), x: x.toFixed(1), y: y.toFixed(1) }, txt)); }
    function edgeLabels(pts, labs, clss) {   // each label sits just outside the middle of its side
      var cx = 0, cy = 0; pts.forEach(function (p) { cx += X(p[0]); cy += Y(p[1]); }); cx /= pts.length; cy /= pts.length;
      pts.forEach(function (p, k) {
        var txt = labs[k]; if (txt == null || txt === '') return;
        var q = pts[(k + 1) % pts.length], x1 = X(p[0]), y1 = Y(p[1]), x2 = X(q[0]), y2 = Y(q[1]);
        var mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1, nx = dy / L, ny = -dx / L;
        if (nx * (mx - cx) + ny * (my - cy) < 0) { nx = -nx; ny = -ny; }
        var off = 13 + Math.abs(nx) * String(txt).length * 4.4;
        label(txt, mx + nx * off, my + ny * off, clss[k]);
      });
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var g = geo(st.s, st.cut), i;
      if (cfg.grid) {
        for (i = xlo; i <= xhi; i++) svg.appendChild(sv('line', { 'class': 'gap-gl', x1: X(i), y1: Y(0), x2: X(i), y2: Y(yhi) }));
        for (i = 0; i <= yhi; i++) svg.appendChild(sv('line', { 'class': 'gap-gl', x1: X(xlo), y1: Y(i), x2: X(xhi), y2: Y(i) }));
      }
      if (kind === 'quad' && st.box) {   // the box around the shape, with its four corner triangles shaded
        var bx = cfg.box4 || [0, 0, xhi, yhi], pts = g.pts;
        var corners = [[bx[0], bx[1]], [bx[2], bx[1]], [bx[2], bx[3]], [bx[0], bx[3]]];
        for (i = 0; i < 4; i++) svg.appendChild(sv('polygon', { 'class': 'gap-corner', points: P([pts[(i + 3) % 4], corners[i], pts[i]]) }));
        svg.appendChild(sv('rect', { 'class': 'gap-box', x: X(bx[0]), y: Y(bx[1]), width: (bx[2] - bx[0]) * C, height: (bx[3] - bx[1]) * C }));
      }
      if (g.ext) svg.appendChild(sv('line', { 'class': 'gap-ext', x1: X(g.ext[0]), y1: Y(g.ext[2]), x2: X(g.ext[1]), y2: Y(g.ext[2]) }));
      if (g.copy) svg.appendChild(sv('polygon', { 'class': 'gap-copy', points: P(g.copy) }));
      svg.appendChild(sv('polygon', { 'class': 'gap-shape', points: P(g.main || g.pts) }));
      if (g.ghost) svg.appendChild(sv('polygon', { 'class': 'gap-ghost', points: P(g.ghost) }));
      if (g.piece) svg.appendChild(sv('polygon', { 'class': 'gap-piece', points: P(g.piece) }));
      if (g.split) svg.appendChild(sv('line', { 'class': 'gap-split', x1: X(g.split[0][0]), y1: Y(g.split[0][1]), x2: X(g.split[1][0]), y2: Y(g.split[1][1]) }));
      if (g.hl && cfg.hline !== false) {   // the height: dashed, at right angles to the base
        svg.appendChild(sv('line', { 'class': 'gap-h', x1: X(g.hl.x), y1: Y(g.hl.y1), x2: X(g.hl.x), y2: Y(g.hl.y2) }));
        var dir = (kind === 'house' || g.hl.x < b) ? 1 : -1, q = 10;
        svg.appendChild(sv('path', { 'class': 'gap-ra', d: 'M' + (X(g.hl.x) + dir * q) + ' ' + Y(g.hl.y2) + ' v' + (-q) + ' h' + (-dir * q) }));
        var hy = (Y(g.hl.y1) + Y(g.hl.y2)) / 2, ht2 = lab.h;
        if (ht2) label(ht2, X(g.hl.x) + (dir > 0 ? 8 : -8) + (dir > 0 ? 1 : -1) * String(ht2).length * 4.4, hy, 'h');
      }
      if (kind !== 'quad') {
        var labs = g.labs.slice();
        if (g.main) labs = ['', '', '', ''];   // after cutting, the side labels would sit on the wrong pieces
        // the slanted side is grey so it does not look like the height
        edgeLabels(g.pts, labs, labs.map(function (x, k) { return k === g.sl ? 'sl' : null; }));
      }
      if (g.copy && kind === 'trap' && !noRead) {   // the long parallelogram's base is b1 + b2
        label(lab.t || '', (X(b) + X(b + t)) / 2, Y(h) + 18, 'cp');
      }
      if (kind === 'quad') {
        var names = cfg.names || ['A', 'B', 'C', 'D'], ccx = 0, ccy = 0;
        g.pts.forEach(function (p) { ccx += X(p[0]); ccy += Y(p[1]); }); ccx /= g.pts.length; ccy /= g.pts.length;
        g.pts.forEach(function (p, k) {
          var x = X(p[0]), y = Y(p[1]), dx = x - ccx, dy = y - ccy, L = Math.sqrt(dx * dx + dy * dy) || 1;
          svg.appendChild(sv('circle', { 'class': 'gap-dot', cx: x, cy: y, r: 4 }));
          svg.appendChild(sv('text', { 'class': 'gap-vx', x: (x + dx / L * 17).toFixed(1), y: (y + dy / L * 17).toFixed(1) }, names[k]));
        });
      }
      if (canDrag && !locked && g.hand) {
        var hd = sv('circle', { 'class': 'gap-handle', cx: X(g.hand[0]), cy: Y(g.hand[1]), r: 11, tabindex: '0', role: 'slider', 'aria-valuemin': sMin, 'aria-valuemax': sMax, 'aria-valuenow': st.s,
          'aria-label': 'Top of the shape, leaning ' + st.s + ' units. Use the left and right arrow keys to slide it.' });
        hd.addEventListener('keydown', function (e) {
          var d = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: 1, ArrowDown: -1 }[e.key]; if (!d) return;
          e.preventDefault(); set({ s: st.s + d }); setTimeout(function () { var hh = svg.querySelector('.gap-handle'); if (hh) hh.focus(); }, 0);
        });
        svg.appendChild(hd);
      }
      svg.setAttribute('aria-label', describe(g));
      if (noRead) { read.innerHTML = ''; return; }
      read.innerHTML = readout(g);
    }
    function describe() {
      if (kind === 'para') return 'A parallelogram with base ' + (lab.b || '') + ' and height ' + (lab.h || '') + '.';
      if (kind === 'tri') return 'A triangle with base ' + (lab.b || '') + ' and height ' + (lab.h || '') + '.';
      if (kind === 'trap') return 'A trapezoid with bases ' + (lab.t || '') + ' and ' + (lab.b || '') + ' and height ' + (lab.h || '') + '.';
      if (kind === 'house') return 'A rectangle with a triangle on top.';
      return 'A quadrilateral on a grid.';
    }
    function readout(g) {
      if (kind === 'para') {
        if (st.cut && !g.piece) return 'Slide the top back over the base (lean 1 to ' + b + ') to cut it into a rectangle.';
        return 'Base <b>' + b + '</b>, height <b>' + h + '</b>, top leaning <b>' + st.s + '</b>.' + (g.piece ? ' Cut and slid: now a <b>' + b + '</b> by <b>' + h + '</b> rectangle, with nothing added or lost.' : ' Leaning it changes the slanted sides, not the base or the height.');
      }
      if (kind === 'tri') return 'Base <b>' + b + '</b>, height <b>' + h + '</b>.' + (g.copy ? ' Two copies make a parallelogram with base <b>' + b + '</b> and height <b>' + h + '</b>. The triangle is half of it.' : ' Moving the top point keeps the base and the height the same.');
      if (kind === 'trap') return 'Bases <b>' + t + '</b> and <b>' + b + '</b>, height <b>' + h + '</b>.' + (g.copy ? ' Two copies make a parallelogram with base ' + t + ' + ' + b + ' and height ' + h + '. One trapezoid is half of it.' : '');
      if (kind === 'house') return 'Split along the dashed line: a rectangle below, a triangle on top.';
      return st.box ? 'Box drawn around the shape. The four shaded corners are right triangles.' : 'Each grid square is 1 square unit.';
    }
    function set(o) {
      if (locked) return;
      if (o.s != null) st.s = Math.max(sMin, Math.min(sMax, Math.round(o.s)));
      if (o.cut != null) st.cut = !!o.cut;
      if (o.box != null) st.box = !!o.box;
      syncBtns(); draw();
    }
    var dragging = false;
    function unitX(e) { var r = svg.getBoundingClientRect(), sx = Wpx / r.width; return ((e.clientX - r.left) * sx - PAD) / C + xlo; }
    svg.addEventListener('pointerdown', function (e) { if (!canDrag || locked) return; if (e.target.classList.contains('gap-handle')) { dragging = true; try { svg.setPointerCapture(e.pointerId); } catch (er) { } e.preventDefault(); } });
    svg.addEventListener('pointermove', function (e) { if (dragging) set({ s: unitX(e) }); });
    svg.addEventListener('pointerup', function () { dragging = false; });
    var btns = document.createElement('div'), cutB = null, boxB = null; btns.className = 'gap-btns';
    function btn(tx, f) { var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn small'; bt.textContent = tx; bt.onclick = f; btns.appendChild(bt); return bt; }
    function syncBtns() {
      if (cutB) cutB.textContent = kind === 'para' ? (st.cut ? '↩ Put it back' : '✂ Cut and slide') : (st.cut ? '↩ Remove the copy' : '⧉ Copy and turn');
      if (boxB) boxB.textContent = st.box ? '↩ Hide the box' : '▭ Draw a box around it';
    }
    if (!still && cfg.cutBtn && (kind === 'para' || kind === 'tri' || kind === 'trap')) cutB = btn('', function () { set({ cut: !st.cut }); });
    if (!still && cfg.boxBtn && kind === 'quad') boxB = btn('', function () { set({ box: !st.box }); });
    syncBtns();
    var node = document.createElement('div'); node.className = 'gap-manip'; node.style.maxWidth = Math.min(560, Math.round(Wpx * 1.3)) + 'px'; node.appendChild(svg); node.appendChild(read); if (btns.childNodes.length) node.appendChild(btns);
    if (canDrag) { var tip = document.createElement('div'); tip.className = 'gap-tip'; tip.textContent = 'Drag the round handle at the top (or tab to it and use the arrow keys).'; node.appendChild(tip); }
    draw();
    return { node: node, get: function () { return { s: st.s, cut: st.cut, box: st.box }; }, set: set, lock: function () { locked = true; if (cutB) cutB.disabled = true; if (boxB) boxB.disabled = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): a triangle or a parallelogram, with the slanted side labelled too. level 2 (Developed): a
     trapezoid, or a composite shape (a rectangle with a triangle on top). level 3 (Deep, stretch): a slanted
     quadrilateral on a grid, found with a box around it minus the corner triangles. */
  var F_TRI = function () { return v('A') + ' = ' + HALF + v('b') + v('h'); };
  function heightStep(h, sl, b, u, kind) {
    return { kind: 'decide', key: 'height', type: 'mc', q: 'Which length is the <b>height</b> of the ' + kind + '?',
      choices: [h + ' ' + u + ': the dashed side, at right angles to the base', sl + ' ' + u + ': the slanted side', b + ' ' + u + ': the bottom side'], ans: 0,
      hint: 'The height meets the base at a right angle. Look for the little square.', why: 'The height is the straight-up distance, at 90° to the base: ' + v('h') + ' = ' + h + ' ' + u + '. The slanted side is longer than the height.' };
  }
  function gen(level, R) {
    var u = R.pick(UNITS), en = E();
    if (level === 1) {
      var tr = R.pick(TRIPLES), s = tr[0], h = tr[1], sl = tr[2], b = R.i(s + 2, s + 8), tri = R.f() < 0.5;
      if (tri && (b * h) % 2) b++;
      var fig = { manip: { kind: tri ? 'tri' : 'para', b: b, h: h, s: s, lab: { b: b + ' ' + u, h: h + ' ' + u, sl: sl + ' ' + u }, noRead: true } };
      if (tri) {
        var At = b * h / 2;
        return {
          q: 'Find the area of the triangle.', fig: fig,
          steps: [
            { kind: 'decide', key: 'tri-formula', type: 'mc', q: 'Which formula gives the area of a triangle?', choices: [F_TRI(), v('A') + ' = ' + v('b') + v('h'), v('A') + ' = ' + v('b') + ' + ' + v('h'), v('A') + ' = 2' + v('b') + v('h')], ans: 0,
              hint: 'Two copies of a triangle make a parallelogram.', why: en.eq(F_TRI()) + 'A triangle is half of a parallelogram with the same base and height.' },
            heightStep(h, sl, b, u, 'triangle'),
            { kind: 'do', type: 'num', q: 'First multiply: ' + v('b') + ' × ' + v('h') + ' = ' + b + ' × ' + h + ' = ?', ans: [b * h], hint: 'Base times the dashed height.', why: en.eq(b + ' × ' + h + ' = ' + b * h), trap: { v: [b * sl], say: 'That used the slanted side. Use the height, at right angles to the base.' } },
            { kind: 'do', type: 'num', final: 1, lab: 'Area =', unit: u + '²', q: 'Now take half: area = ' + HALF + ' × ' + b * h + ' = ? ' + u + '²', ans: [At], hint: 'Half of the product.', why: en.eq(v('A') + ' = ' + HALF + '(' + b + ')(' + h + ')') + en.eq(v('A') + ' = ' + At + ' ' + u + '²'),
              trap: { v: [b * h, b * sl / 2, b * sl], say: 'Check two things: did you take half (the ' + HALF + ')? Did you use the dashed height, not the slanted side?' } }
          ],
          verify: function () { return At * 2 === b * h && At === (b * h) - (b * h) / 2 && Math.round(Math.sqrt(s * s + h * h)) === sl; }
        };
      }
      var Ap = b * h;
      return {
        q: 'Find the area of the parallelogram.', fig: fig,
        steps: [
          { kind: 'decide', key: 'para-formula', type: 'mc', q: 'Which formula gives the area of a parallelogram?', choices: [v('A') + ' = ' + v('b') + v('h'), F_TRI(), v('A') + ' = ' + v('b') + ' × slanted side', v('A') + ' = 2' + v('b') + ' + 2' + v('h')], ans: 0,
            hint: 'Cut off the slanted end and slide it across: what shape do you get?', why: en.eq(v('A') + ' = ' + v('b') + v('h')) + 'Cut and slide makes a rectangle with the same base and height.' },
          heightStep(h, sl, b, u, 'parallelogram'),
          { kind: 'do', type: 'num', final: 1, lab: 'Area =', unit: u + '²', q: 'Area = ' + v('b') + ' × ' + v('h') + ' = ' + b + ' × ' + h + ' = ? ' + u + '²', ans: [Ap], hint: 'Base times the dashed height.', why: en.eq(v('A') + ' = ' + b + ' × ' + h) + en.eq(v('A') + ' = ' + Ap + ' ' + u + '²'),
            trap: { v: [b * sl, b * h / 2], say: 'A parallelogram is base × height, using the dashed height (not the slanted side) and no ' + HALF + '.' } }
        ],
        verify: function () { return Ap === b * h && (s + b - s) * h === Ap; }
      };
    }
    if (level === 2) {
      if (R.f() < 0.55) {   // a trapezoid, with its slanted side labelled too
        var tr2 = R.pick(TRIPLES), s2 = tr2[0], h2 = tr2[1], sl2 = tr2[2], t = R.i(4, 10), r = R.i(0, 4), B = s2 + t + r;
        if (((B + t) * h2) % 2) { r++; B++; }
        var sum = B + t, prod = sum * h2, AT = prod / 2;
        return {
          q: 'Find the area of the trapezoid. Its two parallel sides are the bases.',
          fig: { manip: { kind: 'trap', b: B, t: t, h: h2, s: s2, lab: { t: t + ' ' + u, b: B + ' ' + u, h: h2 + ' ' + u, sl: sl2 + ' ' + u }, noRead: true } },
          steps: [
            { kind: 'decide', key: 'trap-formula', type: 'mc', q: 'Which formula gives the area of a trapezoid?', choices: [v('A') + ' = ' + HALF + '(' + sb('b', 1) + ' + ' + sb('b', 2) + ')' + v('h'), v('A') + ' = (' + sb('b', 1) + ' + ' + sb('b', 2) + ')' + v('h'), v('A') + ' = ' + sb('b', 1) + ' × ' + sb('b', 2) + ' × ' + v('h'), v('A') + ' = ' + HALF + '(' + sb('b', 1) + ' + ' + sb('b', 2) + ' + ' + v('h') + ')'], ans: 0,
              hint: 'Two copies of a trapezoid make one long parallelogram.', why: en.eq(v('A') + ' = ' + HALF + '(' + sb('b', 1) + ' + ' + sb('b', 2) + ')' + v('h')) + 'Two copies make a parallelogram with base ' + sb('b', 1) + ' + ' + sb('b', 2) + ', so one trapezoid is half of it.' },
            { kind: 'do', type: 'num', q: 'Add the bases: ' + t + ' + ' + B + ' = ? ' + u, ans: [sum], hint: 'The two parallel sides.', why: en.eq(sb('b', 1) + ' + ' + sb('b', 2) + ' = ' + t + ' + ' + B) + en.eq(sb('b', 1) + ' + ' + sb('b', 2) + ' = ' + sum + ' ' + u) },
            heightStep(h2, sl2, B, u, 'trapezoid'),
            { kind: 'do', type: 'num', q: 'Multiply by the height: ' + sum + ' × ' + h2 + ' = ?', ans: [prod], hint: 'The sum of the bases times the dashed height.', why: en.eq(sum + ' × ' + h2 + ' = ' + prod) + 'That is the area of the whole parallelogram made of two copies.', trap: { v: [sum * sl2], say: 'That used the slanted side. Use the dashed height.' } },
            { kind: 'do', type: 'num', final: 1, lab: 'Area =', unit: u + '²', q: 'Take half: area = ' + HALF + ' × ' + prod + ' = ? ' + u + '²', ans: [AT], hint: 'One trapezoid is half of the two copies.', why: en.eq(v('A') + ' = ' + HALF + '(' + t + ' + ' + B + ')(' + h2 + ')') + en.eq(v('A') + ' = ' + HALF + '(' + prod + ')') + en.eq(v('A') + ' = ' + AT + ' ' + u + '²'),
              trap: { v: [prod, sum * sl2 / 2, sum * sl2], say: 'Check: did you halve (the ' + HALF + ')? Did you use the dashed height, not the slanted side?' } }
          ],
          verify: function () { var shoe = shoelace([[s2, 0], [s2 + t, 0], [B, h2], [0, h2]]); return Math.abs(shoe - AT) < 1e-9 && AT === (t * h2) + (B - t) * h2 / 2; }
        };
      }
      // a composite shape: a rectangle with a triangle on top
      var w = R.i(4, 10), hr = R.i(3, 7), ht = R.i(2, 5); if ((w * ht) % 2) w++;
      var rect = w * hr, roof = w * ht / 2, tot = rect + roof;
      return {
        q: 'Find the area of this shape: a rectangle with a triangle on top.',
        fig: { manip: { kind: 'house', b: w, hr: hr, ht: ht, lab: { b: w + ' ' + u, r: hr + ' ' + u, h: ht + ' ' + u }, noRead: true } },
        steps: [
          { kind: 'decide', key: 'split', type: 'mc', q: 'How can you find the area of this shape?', choices: ['Split it into a rectangle and a triangle, then add their areas', 'Multiply the width by the total height', 'Add up all the side lengths'], ans: 0,
            hint: 'Look at the dashed line across the shape.', why: 'Split a composite shape into shapes you know, find each area, then add.' },
          { kind: 'do', type: 'num', q: 'Rectangle: ' + w + ' × ' + hr + ' = ? ' + u + '²', ans: [rect], hint: 'Length × width of the bottom part.', why: en.eq(w + ' × ' + hr + ' = ' + rect + ' ' + u + '²') },
          { kind: 'decide', key: 'tri-formula', type: 'mc', q: 'Which formula gives the area of the triangle on top?', choices: [F_TRI(), v('A') + ' = ' + v('b') + v('h'), v('A') + ' = ' + v('b') + ' + ' + v('h')], ans: 0,
            hint: 'A triangle is half of a rectangle with the same base and height.', why: en.eq(F_TRI()) },
          { kind: 'do', type: 'num', q: 'Triangle: ' + HALF + ' × ' + w + ' × ' + ht + ' = ? ' + u + '²', ans: [roof], hint: 'Its base is the width of the rectangle; its height is the dashed line.', why: en.eq(HALF + '(' + w + ')(' + ht + ') = ' + roof + ' ' + u + '²'), trap: { v: [w * ht], say: 'You forgot the ' + HALF + ': a triangle is half of base × height.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Area =', unit: u + '²', q: 'Total area = ' + rect + ' + ' + roof + ' = ? ' + u + '²', ans: [tot], hint: 'Add the two parts.', why: en.eq(v('A') + ' = ' + rect + ' + ' + roof) + en.eq(v('A') + ' = ' + tot + ' ' + u + '²'),
            trap: { v: [rect + w * ht, w * (hr + ht)], say: 'That counts the triangle as a whole rectangle. The triangle is ' + HALF + ' × base × height.' } }
        ],
        verify: function () { return Math.abs(shoelace([[0, ht], [w / 2, 0], [w, ht], [w, ht + hr], [0, ht + hr]]) - tot) < 1e-9; }
      };
    }
    // level 3: a slanted quadrilateral on a grid, one corner on each side of a W × H box
    var W = R.i(5, 9), H = R.i(4, 7), a = R.i(1, W - 1), bb = R.i(1, H - 1), c = R.i(1, W - 1), d = R.i(1, H - 1);
    var t1 = a * d / 2, t2 = (W - a) * bb / 2, t3 = (W - c) * (H - bb) / 2, t4 = c * (H - d) / 2, T = t1 + t2 + t3 + t4, box = W * H, AQ = box - T;
    var pts = [[a + 1, 1], [W + 1, bb + 1], [c + 1, H + 1], [1, d + 1]];
    return {
      q: 'Find the area of quadrilateral <i>ABCD</i>. Each grid square is 1 square unit.',
      fig: { manip: { kind: 'quad', pts: pts, gw: W + 2, gh: H + 2, box4: [1, 1, W + 1, H + 1], grid: true, boxBtn: true, noRead: true } },
      steps: [
        { kind: 'decide', key: 'box', type: 'mc', q: 'The sides are slanted, so no formula fits. How can you find the area?', choices: ['Draw a rectangle around it, then subtract the corner triangles', 'Multiply the two longest sides', 'Count only the whole squares inside'], ans: 0,
          hint: 'Try the ▭ button: the shape sits inside a rectangle.', why: 'Box it in: the rectangle around it, minus the four right triangles in the corners.' },
        { kind: 'do', type: 'num', q: 'The rectangle around it is ' + W + ' by ' + H + '. Its area = ? square units', ans: [box], hint: 'Length × width of the box.', why: en.eq(W + ' × ' + H + ' = ' + box) },
        { kind: 'do', type: 'num', q: 'The top-left corner triangle has legs ' + a + ' and ' + d + '. Its area = ?', ans: [t1], hint: 'A right triangle: ' + HALF + ' × one leg × the other leg.', why: en.eq(HALF + '(' + a + ')(' + d + ') = ' + t1), trap: { v: [a * d], say: 'A triangle is half of the rectangle around it: use the ' + HALF + '.' } },
        { kind: 'do', type: 'num', q: 'The other corner triangles have legs ' + (W - a) + ' and ' + bb + ', ' + (W - c) + ' and ' + (H - bb) + ', ' + c + ' and ' + (H - d) + '. What is the total area of all <b>four</b> triangles?', ans: [T], hint: 'Find each one as ' + HALF + ' × leg × leg, then add all four.',
          why: en.eq(t1 + ' + ' + t2 + ' + ' + t3 + ' + ' + t4 + ' = ' + T), trap: { v: [2 * T], say: 'Each triangle is half of leg × leg. Did you halve every one?' } },
        { kind: 'decide', key: 'subtract', type: 'mc', q: 'What do you do with the rectangle and the triangles?', choices: ['Subtract the triangles from the rectangle', 'Add the triangles to the rectangle', 'The rectangle is the answer'], ans: 0,
          hint: 'The triangles are outside the shape but inside the box.', why: 'The corner triangles are not part of ' + v('ABCD') + ', so take them away.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Area =', unit: 'square units', q: 'Area = ' + box + ' − ' + T + ' = ?', ans: [AQ], hint: 'Box minus corners.', why: en.eq(v('A') + ' = ' + box + ' − ' + T) + en.eq(v('A') + ' = ' + AQ + ' square units'),
          trap: { v: [box, box + T], say: 'Subtract the four corner triangles from the box.' } }
      ],
      verify: function () { return AQ > 0 && Math.abs(shoelace(pts) - AQ) < 1e-9; }
    };
  }
  // the area of any polygon from its corners (the shoelace formula): an independent check of each answer
  function shoelace(p) { var s = 0; for (var i = 0; i < p.length; i++) { var q = p[(i + 1) % p.length]; s += p[i][0] * q[1] - q[0] * p[i][1]; } return Math.abs(s) / 2; }

  SK[ID] = {
    id: ID, area: 'G', name: 'Area of polygons', full: 'Area of triangles, quadrilaterals and polygons',
    manip: manip, gen: gen,
    hook: {
      q: 'Both shapes have a base of <b>6</b> and a height of <b>4</b>. One is a rectangle; the other leans over. Which covers more space?',
      fig: { manip: { kind: 'para', b: 6, h: 4, s: 0, grid: true, sMin: 0, sMax: 3, noRead: true } }, fig2: { manip: { kind: 'para', b: 6, h: 4, s: 3, grid: true, sMin: 0, sMax: 3, noRead: true } },
      choices: ['The rectangle', 'The leaning one: its slanted sides are longer', 'They are the same'], ans: 2,
      after: 'They are the same: 24 square units each. Cut the slanted end off the leaning one and slide it across, and it becomes the rectangle. Area depends on the <b>base</b> and the <b>height</b>, not on the slanted sides.'
    },
    notes: [
      { text: 'A parallelogram leans, but you can turn it into a rectangle. Drag the top so it leans <b>3</b> squares, then press <b>✂ Cut and slide</b>.',
        manip: { kind: 'para', b: 6, h: 4, s: 1, grid: true, drag: true, sMin: 0, sMax: 6, cutBtn: true },
        blank: { type: 'manip', check: function (s) { return s.s === 3 && s.cut; }, ans: 'lean 3, then cut', fill: function (m) { m.set({ s: 3, cut: true }); }, no: 'Drag the round handle until the readout says leaning 3, then press ✂ Cut and slide.' },
        keep: 'A parallelogram can be cut and slid into a rectangle with the same base and height.' },
      { text: 'The cut piece filled the gap exactly, so nothing was added or lost. The rectangle is 6 by 4.', blank: { type: 'type', text: 'Area of the parallelogram = {{0}} square units', ans: [24], no: 'The rectangle is 6 long and 4 high: 6 × 4.' },
        keep: 'The 6 by 4 parallelogram has an area of {{0}} square units.' },
      { text: 'So every parallelogram works like a rectangle. Which is the area formula?', blank: { type: 'choose', choices: [v('A') + ' = ' + v('b') + v('h'), v('A') + ' = ' + v('b') + ' × slanted side', F_TRI()], ans: 0, no: 'Cut and slide made a rectangle: base × height.' },
        keep: '<div class="eqbox">' + v('A') + ' = ' + v('b') + v('h') + '</div> (parallelogram; ' + v('h') + ' is at right angles to the base)' },
      { text: 'Jo finds the area of this parallelogram as 8 × 5 = 40 cm². Spot the mistake.',
        manip: { kind: 'para', b: 8, h: 4, s: 3, lab: { b: '8 cm', h: '4 cm', sl: '5 cm' }, noRead: true },
        blank: { type: 'choose', choices: ['No mistake: 40 cm² is right', 'She used the slanted side: the height is the dashed 4 cm, so it is 32 cm²', 'She should add: 8 + 5 = 13 cm²'], ans: 1, no: 'The height is the straight-up distance, at a right angle to the base. The slanted side is longer.' },
        keep: 'Trap: the slanted side is <i>not</i> the height. Use the dashed height, at 90° to the base.' },
      { text: 'Now a triangle. Press <b>⧉ Copy and turn</b>: two copies make a parallelogram, 6 × 4 = 24 square units.',
        manip: { kind: 'tri', b: 6, h: 4, s: 2, grid: true, drag: true, sMin: -1, sMax: 7, cutBtn: true },
        blank: { type: 'type', text: 'One triangle = {{0}} square units', ans: [12], no: 'The triangle is half of the parallelogram: half of 24.' },
        keep: 'A triangle is half of a parallelogram with the same base and height: half of 24 is {{0}}.' },
      { text: 'Which is the area formula for a triangle?', blank: { type: 'choose', choices: [v('A') + ' = ' + v('b') + v('h'), F_TRI(), v('A') + ' = ' + v('b') + ' + ' + v('h')], ans: 1, no: 'Two triangles make a parallelogram, so one triangle is half of ' + v('b') + v('h') + '.' },
        keep: '<div class="eqbox">' + F_TRI() + '</div> Don\'t forget the ' + HALF + '!' },
      { text: 'A trapezoid has two parallel sides, its bases ' + sb('b', 1) + ' and ' + sb('b', 2) + '. Press <b>⧉ Copy and turn</b>: two copies make one long parallelogram.',
        manip: { kind: 'trap', b: 5, t: 3, h: 4, s: 1, grid: true, cutBtn: true },
        blank: { type: 'type', text: 'The long base = 3 + 5 = {{0}}. One trapezoid = half of that base × 4 = {{1}} square units', ans: [8, 16], no: 'The long base is both bases together: 3 + 5. Two trapezoids make 8 × 4, so one is half of that.' },
        keep: 'Two trapezoids make a parallelogram with base 3 + 5 = {{0}}. One trapezoid: {{1}} square units.' },
      { text: 'Sam finds a trapezoid with bases 8 and 14 and height 5 as (8 + 14) × 5 = 110. Which formula fixes his mistake?', blank: { type: 'choose', choices: [v('A') + ' = (' + sb('b', 1) + ' + ' + sb('b', 2) + ')' + v('h'), v('A') + ' = ' + HALF + '(' + sb('b', 1) + ' + ' + sb('b', 2) + ')' + v('h'), v('A') + ' = ' + sb('b', 1) + ' × ' + sb('b', 2) + ' × ' + v('h')], ans: 1, no: 'He added the bases but never halved: (8 + 14) × 5 is two trapezoids.' },
        keep: '<div class="eqbox">' + v('A') + ' = ' + HALF + '(' + sb('b', 1) + ' + ' + sb('b', 2) + ')' + v('h') + '</div> Add the bases, multiply by the height, then halve.' },
      { text: 'A composite shape splits into shapes you know. This one is a 6 × 4 rectangle (24 square units) with a triangle on top.',
        manip: { kind: 'house', b: 6, hr: 4, ht: 3, lab: { b: '6', r: '4', h: '3' }, grid: true },
        blank: { type: 'type', text: 'Triangle = ' + HALF + ' × 6 × 3 = {{0}}, so the total area = {{1}} square units', ans: [9, 33], no: 'The triangle is half of 6 × 3 = 18. Then add it to the 24.' },
        keep: 'Composite shapes: split, find each area, add. 24 + {{0}} = {{1}}.' }
    ],
    example: {
      q: 'Find the area of the trapezoid.',
      fig: { manip: { kind: 'trap', b: 14, t: 8, h: 5, s: 3.3, lab: { t: '8 cm', b: '14 cm', h: '5 cm', sl: '6 cm' }, noRead: true } },
      steps: [
        { type: 'mc', q: 'Which formula do you use?', choices: [v('A') + ' = ' + HALF + '(' + sb('b', 1) + ' + ' + sb('b', 2) + ')' + v('h'), v('A') + ' = (' + sb('b', 1) + ' + ' + sb('b', 2) + ')' + v('h'), v('A') + ' = ' + sb('b', 1) + ' × ' + sb('b', 2)], ans: 0 },
        { type: 'mc', q: 'Which length is the height?', choices: ['5 cm (dashed, at a right angle to the bases)', '6 cm (the slanted side)', '14 cm (the long base)'], ans: 0 },
        { type: 'num', q: 'Add the bases: 8 + 14 = ? cm', ans: [22] },
        { type: 'num', q: 'Multiply by the height: 22 × 5 = ?', ans: [110] },
        { type: 'num', q: 'Take half: ' + HALF + ' × 110 = ? cm²', ans: [55] }
      ],
      whys: [
        '', 'The height meets the bases at 90°. The 6 cm side slants, so it is longer than the height.', '8 + 14 = 22 cm: both bases together.', '22 × 5 = 110 is the area of two copies of the trapezoid.', ''
      ]
    },
    summaryTitle: 'Area of polygons'
  };
  // whys that use the typeset formula are built once the engine is loaded
  (function () {
    var X = SK[ID].example, eq = function (h) { return window.SFA_ENGINE ? window.SFA_ENGINE.eq(h) : '<div class="eqln">' + h + '</div>'; };
    X.whys[0] = eq(v('A') + ' = ' + HALF + '(' + sb('b', 1) + ' + ' + sb('b', 2) + ')' + v('h')) + 'Two copies make a parallelogram, so one trapezoid is half of it.';
    X.whys[4] = eq(v('A') + ' = ' + HALF + '(8 + 14)(5)') + eq(v('A') + ' = 55 cm²') + 'Sam\'s 110 is two trapezoids: always halve.';
  })();
})();
