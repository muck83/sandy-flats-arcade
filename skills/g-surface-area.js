/* Skill: Nets and surface area (g-surface-area).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a net manipulative that folds into a box
   (each face labelled, tap faces to add their areas), guided practice in decide / do steps, then On your own.
   Matching faces share a colour everywhere: top and bottom blue, front and back orange, left and right green.
   Problems are generated fresh each time; every answer is computed and then checked a second, independent way
   (the faces' areas are measured again from the net's own corner points). */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var SQ = '<sup>2</sup>', CU = '<sup>3</sup>', HALF = fr('1', '2');
  var UNITS = ['cm', 'm', 'in', 'ft'];

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-g-surface-area')) return;
    var s = document.createElement('style'); s.id = 'sk-g-surface-area';
    s.textContent = '.gsa-manip{margin:10px 0;max-width:500px;background:var(--paper,#F7F3E3);color:var(--paperink,#1B1A22);border-radius:12px;padding:8px}' +
      '.gsa-svg{width:100%;height:auto;display:block;touch-action:manipulation}' +
      '.gsa-f{stroke:#1B1A22;stroke-width:2;stroke-linejoin:round}' +
      '.gsa-f.p0{fill:rgba(59,130,246,.22)}.gsa-f.p1{fill:rgba(234,120,40,.22)}.gsa-f.p2{fill:rgba(46,160,90,.22)}.gsa-f.p3{fill:rgba(150,90,200,.22)}' +
      '.gsa-f.on.p0{fill:rgba(59,130,246,.62)}.gsa-f.on.p1{fill:rgba(234,120,40,.62)}.gsa-f.on.p2{fill:rgba(46,160,90,.62)}.gsa-f.on.p3{fill:rgba(150,90,200,.6)}' +
      '.gsa-f.tap{cursor:pointer}.gsa-f.tap:focus{outline:none;stroke:#C2410C;stroke-width:4}' +
      '.gsa-t{font:700 14px var(--ui,sans-serif);fill:#1B1A22;text-anchor:middle;pointer-events:none;paint-order:stroke;stroke:#F7F3E3;stroke-width:3px}' +
      '.gsa-t.sm{font-size:12px}.gsa-n{font:600 11px var(--ui,sans-serif);fill:#3A3550;text-anchor:middle;pointer-events:none}' +
      '.gsa-e{font:700 15px var(--ui,sans-serif);fill:#1B1A22;paint-order:stroke;stroke:#F7F3E3;stroke-width:3px}' +
      '.gsa-read{font-size:16px;margin:6px 4px 2px;min-height:1.4em;line-height:1.6}' +
      '.gsa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:6px 4px}' +
      '.gsa-ctl label{font:700 14px var(--ui,sans-serif)}.gsa-ctl input[type=range]{width:180px;accent-color:#C2410C}' +
      '.gsa-tip{font-size:13px;color:#5A5468;margin:2px 4px}' +
      '.gsa-ctl .btn{color:var(--ink,#fff)}';
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: a net that folds into a box ----------------
     cfg: { kind: 'box' (l, w, h) or 'tri' (a, b, c legs/long side of a right triangle, L the prism's length),
            fold (0 to 100, how far it is folded), foldCtl (slider and a Fold button), count (tap faces to add areas),
            labels: 'dims' (each face's sides) | 'edges' (only outside edge lengths) | 'none', unit,
            still / noRead (On your own: nothing to press, no readout) } */
  var PAIR_NAME = ['top and bottom', 'front and back', 'left and right', 'triangle ends'];
  function boxFaces(l, w, h) {
    return [
      { n: 'bottom', p: 0, d: [l, w] }, { n: 'front', p: 1, d: [l, h] }, { n: 'back', p: 1, d: [l, h] },
      { n: 'left', p: 2, d: [w, h] }, { n: 'right', p: 2, d: [w, h] }, { n: 'top', p: 0, d: [l, w] }
    ];
  }
  // each face's corners in 3-D for a fold angle f (0 = flat net, π/2 = closed box): the bottom stays put, the four sides
  // turn up about its edges, and the top turns about the back face's far edge
  function boxCorners(l, w, h, f) {
    var c = Math.cos(f), s = Math.sin(f), c2 = Math.cos(2 * f), s2 = Math.sin(2 * f), by = w + h * c, bz = h * s;
    return {
      bottom: [[0, 0, 0], [l, 0, 0], [l, w, 0], [0, w, 0]],
      front: [[0, 0, 0], [l, 0, 0], [l, -h * c, h * s], [0, -h * c, h * s]],
      back: [[0, w, 0], [l, w, 0], [l, by, bz], [0, by, bz]],
      left: [[0, 0, 0], [0, w, 0], [-h * c, w, h * s], [-h * c, 0, h * s]],
      right: [[l, 0, 0], [l, w, 0], [l + h * c, w, h * s], [l + h * c, 0, h * s]],
      top: [[0, by, bz], [l, by, bz], [l, by + w * c2, bz + w * s2], [0, by + w * c2, bz + w * s2]]
    };
  }
  // a triangular prism's net (flat): three rectangles a, b, c wide and L tall, right triangles on rectangle b
  function triNet(a, b, c, L) {
    return [
      { n: 'rectangle', p: 1, d: [a, L], pts: [[0, 0], [a, 0], [a, L], [0, L]] },
      { n: 'rectangle', p: 2, d: [b, L], pts: [[a, 0], [a + b, 0], [a + b, L], [a, L]] },
      { n: 'rectangle', p: 0, d: [c, L], pts: [[a + b, 0], [a + b + c, 0], [a + b + c, L], [a + b, L]] },
      { n: 'triangle', p: 3, d: [a, b], tri: 1, pts: [[a, L], [a + b, L], [a, L + a]] },
      { n: 'triangle', p: 3, d: [a, b], tri: 1, pts: [[a, 0], [a + b, 0], [a, -a]] }
    ];
  }
  function polyArea(pts) { var s = 0; for (var i = 0; i < pts.length; i++) { var p = pts[i], q = pts[(i + 1) % pts.length]; s += p[0] * q[1] - q[0] * p[1]; } return Math.abs(s) / 2; }

  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, tri = cfg.kind === 'tri';
    var u = cfg.unit || 'units', lab = cfg.labels || 'dims', count = !!cfg.count && !still, foldCtl = !!cfg.foldCtl && !still && !tri, locked = false;
    var st = { fold: tri ? 0 : (cfg.fold || 0), on: {} };
    var l = cfg.l || 4, w = cfg.w || 2, h = cfg.h || 3, a = cfg.a || 3, b = cfg.b || 4, c = cfg.c || 5, L = cfg.L || 6;
    var faces = tri ? triNet(a, b, c, L) : boxFaces(l, w, h);
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    // the drawing is sized to fit every fold it can show: the flat net, the closed box, or both
    var spanW = 0, spanH = 0;
    (foldCtl ? [0, 50, 100] : [st.fold]).forEach(function (fd) { var r = raw(fd); spanW = Math.max(spanW, r.w); spanH = Math.max(spanH, r.h); });
    var PAD = 34, PADX = lab === 'edges' ? 64 : 34, k = cfg.k || Math.min(400 / spanW, 330 / spanH, 60);
    var Wpx = cfg.vw || Math.round(spanW * k + 2 * PADX), Hpx = cfg.vh || Math.round(spanH * k + 2 * PAD);   // vw, vh, k: draw two figures on one scale
    var svg = sv('svg', { 'class': 'gsa-svg', viewBox: '0 0 ' + Wpx + ' ' + Hpx, role: 'img' });
    var read = document.createElement('div'); read.className = 'gsa-read'; read.setAttribute('aria-live', 'polite');
    function area(fc) { return fc.tri ? fc.d[0] * fc.d[1] / 2 : fc.d[0] * fc.d[1]; }
    function total() { var t = 0; faces.forEach(function (fc, i) { if (st.on[i]) t += area(fc); }); return t; }
    function nOn() { return Object.keys(st.on).filter(function (i) { return st.on[i]; }).length; }
    function project() {   // the screen points of every face at the current fold
      var r = raw(st.fold), out = r.out, cx = r.cx, cy = r.cy;
      out.forEach(function (o) { o.s = o.pts.map(function (p) { return [Wpx / 2 + (p[0] - cx) * k, Hpx / 2 - (p[1] - cy) * k]; }); o.depth = o.pts.reduce(function (z, p) { return z + p[2]; }, 0) / o.pts.length; });
      return out;
    }
    function raw(fold) {   // every face's corners after folding and turning to the viewer, in units, with the bounding box
      var t = fold / 100, out = [];
      if (tri) { faces.forEach(function (fc) { out.push({ pts: fc.pts.map(function (p) { return [p[0], p[1], 0]; }) }); }); }
      else {
        var cs = boxCorners(l, w, h, t * Math.PI / 2), g = 28 * Math.PI / 180 * t, pch = 58 * Math.PI / 180 * t;
        faces.forEach(function (fc) {
          out.push({ pts: cs[fc.n].map(function (P) {
            var x1 = P[0] * Math.cos(g) + P[1] * Math.sin(g), y1 = P[1] * Math.cos(g) - P[0] * Math.sin(g);
            return [x1, y1 * Math.cos(pch) + P[2] * Math.sin(pch), -y1 * Math.sin(pch) + P[2] * Math.cos(pch)];
          }) });
        });
      }
      var xs = [], ys = []; out.forEach(function (o) { o.pts.forEach(function (p) { xs.push(p[0]); ys.push(p[1]); }); });
      var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
      return { out: out, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var pr = project(), order = faces.map(function (_, i) { return i; }).sort(function (p, q) { return pr[p].depth - pr[q].depth; }), flat = st.fold < 35;
      order.forEach(function (i) {
        var fc = faces[i], o = pr[i], tap = count && !locked;
        var poly = sv('polygon', { 'class': 'gsa-f p' + fc.p + (st.on[i] ? ' on' : '') + (tap ? ' tap' : ''), points: o.s.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') });
        if (tap) {
          poly.setAttribute('tabindex', '0'); poly.setAttribute('role', 'button'); poly.setAttribute('aria-pressed', st.on[i] ? 'true' : 'false');
          poly.setAttribute('aria-label', fc.n + ' face, ' + fc.d[0] + ' by ' + fc.d[1] + (st.on[i] ? ', added' : '') + '. Press Enter to ' + (st.on[i] ? 'take it off' : 'add it') + '.');
          poly.addEventListener('click', function () { toggle(i); });
          poly.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(i); setTimeout(function () { var ps = svg.querySelectorAll('.gsa-f.tap'); for (var j = 0; j < ps.length; j++) if (+ps[j].getAttribute('data-i') === i) ps[j].focus(); }, 0); } });
          poly.setAttribute('data-i', i);
        }
        svg.appendChild(poly);
        if (flat && lab !== 'none') {
          var mx = o.s.reduce(function (z, p) { return z + p[0]; }, 0) / o.s.length, my = o.s.reduce(function (z, p) { return z + p[1]; }, 0) / o.s.length;
          if (fc.tri) { mx = (o.s[0][0] + o.s[1][0] + o.s[2][0]) / 3 - 6; my = (o.s[0][1] + o.s[1][1] + o.s[2][1]) / 3; }
          var big = Math.min(fc.d[0], fc.d[1]) * k;
          if (lab === 'dims' || (count && st.on[i])) {
            var txt = count && st.on[i] ? String(area(fc)) : fc.tri ? 'legs ' + fc.d[0] + ', ' + fc.d[1] : fc.d[0] + ' × ' + fc.d[1];
            svg.appendChild(sv('text', { 'class': 'gsa-t' + (fc.tri ? ' sm' : ''), x: mx, y: my + (big > 46 && !fc.tri ? 10 : 5) }, txt));
            if (big > 46 && !fc.tri) svg.appendChild(sv('text', { 'class': 'gsa-n', x: mx, y: my - 8 }, fc.n));
          }
        }
      });
      if (lab === 'edges' && st.fold === 0) edgeLabels(pr);
      svg.setAttribute('aria-label', (tri ? 'Net of a triangular prism: three rectangles ' + a + ', ' + b + ' and ' + c + ' wide and ' + L + ' long, and two right triangles with legs ' + a + ' and ' + b + '.' : 'Net of a box ' + l + ' by ' + w + ' by ' + h + ': six rectangles' + (st.fold >= 100 ? ', folded into the box.' : st.fold > 0 ? ', partly folded.' : ', laid flat.')));
      if (noRead) { read.style.display = 'none'; return; }
      var msg = tri ? 'Net of a triangular prism: 3 rectangles and 2 triangles.' : (st.fold >= 100 ? 'Folded: a closed box, ' + l + ' by ' + w + ' by ' + h + '.' : st.fold === 0 ? 'Flat net: 6 rectangles.' : 'Folding: ' + st.fold + '% of the way.');
      if (count) msg += ' · Faces added: <b>' + nOn() + '</b> of ' + faces.length + ' · Total so far: <b>' + total() + '</b> ' + u + SQ;
      read.innerHTML = msg;
    }
    function edgeLabels(pr) {   // the three different edge lengths, on the outside of the flat net
      var f = pr[1].s, lf = pr[3].s;   // front face and left face corners on screen
      function T(x, y, t, anc) { svg.appendChild(sv('text', { 'class': 'gsa-e', x: x, y: y, 'text-anchor': anc || 'middle' }, t)); }
      T((f[2][0] + f[3][0]) / 2, Math.max(f[2][1], f[3][1]) + 18, l + ' ' + u);
      T(Math.min(f[0][0], f[3][0]) - 6, (f[0][1] + f[3][1]) / 2 + 5, h + ' ' + u, 'end');
      T(Math.min(lf[2][0], lf[3][0]) - 6, (lf[2][1] + lf[3][1]) / 2 + 5, w + ' ' + u, 'end');
    }
    function toggle(i) { if (locked) return; st.on[i] = !st.on[i]; draw(); }
    function setFold(x) { if (locked) return; st.fold = Math.max(0, Math.min(100, Math.round(x))); if (rng) rng.value = st.fold; draw(); }
    var node = document.createElement('div'); node.className = 'gsa-manip'; node.appendChild(svg); node.appendChild(read);
    var rng = null, fb = null;
    if (foldCtl) {
      var ctl = document.createElement('div'); ctl.className = 'gsa-ctl';
      var lb = document.createElement('label'); lb.textContent = 'Fold:'; rng = document.createElement('input'); rng.type = 'range'; rng.min = 0; rng.max = 100; rng.step = 5; rng.value = st.fold;
      rng.setAttribute('aria-label', 'Fold the net: 0 is flat, 100 is a closed box'); lb.appendChild(rng);
      rng.addEventListener('input', function () { setFold(+rng.value); });
      fb = document.createElement('button'); fb.type = 'button'; fb.className = 'btn small'; fb.textContent = '📦 Fold it up';
      fb.onclick = function () { if (locked) return; var to = st.fold >= 100 ? 0 : 100, from = st.fold, n = 0; fb.disabled = true;
        (function stepF() { n++; setFold(from + (to - from) * n / 12); if (n < 12) setTimeout(stepF, 45); else { fb.disabled = false; fb.textContent = to ? '↩ Unfold' : '📦 Fold it up'; } })(); };
      ctl.appendChild(lb); ctl.appendChild(fb); node.appendChild(ctl);
    }
    if (count || foldCtl) { var tp = document.createElement('div'); tp.className = 'gsa-tip'; tp.textContent = (foldCtl ? 'Slide to fold (or use the arrow keys on the slider). ' : '') + (count ? 'Tap a face (or tab to it and press Enter) to add its area.' : ''); node.appendChild(tp); }
    draw();
    return { node: node, get: function () { return { fold: st.fold, added: nOn(), total: total(), pairs: faces.map(function (fc, i) { return st.on[i] ? fc.p : -1; }) }; },
      set: function (o) { if (locked) return; if (o.fold != null) setFold(o.fold); if (o.all) faces.forEach(function (_, i) { st.on[i] = true; }); draw(); },
      lock: function () { locked = true; if (rng) rng.disabled = true; if (fb) fb.disabled = true; draw(); } };
  }

  /* ---------------- the problems ---------------- */
  function shuffle(R, arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R.f() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // a choice step from [text, mistake it names or null]; the first option is the right one
  function mc(R, opts, extra) {
    var idx = shuffle(R, opts.map(function (_, i) { return i; })), o = { type: 'mc', choices: idx.map(function (k) { return opts[k][0]; }), ans: idx.indexOf(0), trap: [] };
    idx.forEach(function (k, i) { if (opts[k][1]) o.trap.push({ choice: i, say: opts[k][1] }); });
    for (var key in extra) o[key] = extra[key];
    return o;
  }
  function facesStep(R) {
    return mc(R, [['Find the area of all 6 faces: 3 matching pairs', null],
      ['Find the areas of 3 faces: front, top and side', 'A box has 6 faces. The back, bottom and other side count too.'],
      ['Multiply length × width × height', 'That gives the volume (the cubes inside), not the area of the outside.'],
      ['Find the areas of the 4 faces around the sides', 'That misses a pair of faces: the top and the bottom.']],
      { kind: 'decide', key: 'sa-faces', q: 'Surface area is the area of the whole outside. What do you need?', hint: 'Fold the net up in your head: how many faces cover the box?',
        why: 'A rectangular prism has 6 faces in 3 matching pairs: top and bottom, front and back, left and right.' });
  }
  function boxProblem(R, level) {
    var lo = level === 1 ? 2 : 3, hi = level === 1 ? 6 : 12, l, w, h, n = 0;
    do { l = R.i(lo, hi); w = R.i(lo, hi); h = R.i(lo, hi); n++; } while (n < 100 && (l === w || w === h || l === h || l * w === l * h || l * w === w * h || l * h === w * h || (level === 2 && l * w * h === 2 * (l * w + l * h + w * h))));
    if (w > l) { var t = w; w = l; l = t; }
    var u = R.pick(UNITS), F = l * h, T = l * w, S = w * h, SA = 2 * (F + T + S);
    var fig = { manip: { kind: 'box', l: l, w: w, h: h, unit: u, labels: level === 1 ? 'dims' : 'edges', foldCtl: true } };
    var steps = [
      facesStep(R),
      { kind: 'do', type: 'num', lab: 'front =', unit: u + SQ, q: 'The front (and the back): ' + l + ' by ' + h + '. Area of one = ?', ans: [F],
        hint: level === 1 ? 'Multiply its two sides.' : 'On the net, the front is the face next to the ' + l + ' ' + u + ' edge. Its other side is the height.',
        why: eq(l + ' × ' + h + ' = ' + F + ' ' + u + SQ), trap: { v: [l + h, 2 * (l + h)], say: 'That adds the sides. Area multiplies them.' } },
      { kind: 'do', type: 'num', lab: 'top =', unit: u + SQ, q: 'The top (and the bottom): ' + l + ' by ' + w + '. Area of one = ?', ans: [T], hint: 'Length × width.', why: eq(l + ' × ' + w + ' = ' + T + ' ' + u + SQ) },
      { kind: 'do', type: 'num', lab: 'side =', unit: u + SQ, q: 'The left side (and the right): ' + w + ' by ' + h + '. Area of one = ?', ans: [S], hint: 'Width × height.', why: eq(w + ' × ' + h + ' = ' + S + ' ' + u + SQ) },
      mc(R, [['Double each one, then add: every face has a matching opposite face', null],
        ['Add the three areas: that is the whole outside', 'Those are only 3 of the 6 faces. Each one has a twin on the opposite side.'],
        ['Multiply the three areas together', 'Surface area adds the faces. Multiplying areas gives nothing you can measure here.']],
        { kind: 'decide', key: 'sa-double', q: 'You have one face from each pair. What next?', hint: 'Look at the net: how many faces are blue? orange? green?',
          why: eq(v('SA') + ' = 2(' + v('lw') + ') + 2(' + v('lh') + ') + 2(' + v('wh') + ')') }),
      { kind: 'do', type: 'num', final: 1, lab: 'Surface area =', unit: u + SQ, q: 'Surface area = 2(' + F + ') + 2(' + T + ') + 2(' + S + ') = ?', ans: [SA],
        hint: 'Add the three areas, then double the total (or double each one first).',
        why: eq(v('SA') + ' = 2(' + F + ') + 2(' + T + ') + 2(' + S + ')') + eq(v('SA') + ' = ' + 2 * F + ' + ' + 2 * T + ' + ' + 2 * S) + eq(v('SA') + ' = ' + SA + ' ' + u + SQ) + 'Square units: it is an area.',
        trap: [{ v: [F + T + S], say: 'That counts only three faces. Each face has a matching face opposite it, so double.' },
          { v: [l * w * h], say: 'That is the volume (' + l + ' × ' + w + ' × ' + h + '), the space inside. Surface area adds the faces.' },
          { v: [SA - 2 * F, SA - 2 * T, SA - 2 * S], say: 'A pair of faces is missing. Count all six: 2 of each size.' }] }
    ];
    if (level === 1) steps[0].hint = 'Fold the net up with the slider: how many faces cover the box?';
    return {
      q: (level === 1 ? 'This net folds into a box (a rectangular prism) ' + l + ' ' + u + ' long, ' + w + ' ' + u + ' wide and ' + h + ' ' + u + ' tall. Find its surface area.'
        : 'The net folds into a rectangular prism. Its edges are ' + l + ' ' + u + ', ' + w + ' ' + u + ' and ' + h + ' ' + u + '. Find the surface area.'),
      fig: fig, steps: steps,
      verify: function () {   // measure every face of the net again from its corner points
        var cs = boxCorners(l, w, h, 0), sum = 0; for (var key in cs) sum += polyArea(cs[key].map(function (p) { return [p[0], p[1]]; }));
        return Math.abs(sum - SA) < 1e-9 && SA !== l * w * h && SA !== F + T + S;
      }
    };
  }
  var TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 6, 10], [4, 3, 5]];
  function triProblem(R) {
    var t = R.pick(TRIPLES), a = t[0], b = t[1], c = t[2], L = R.i(4, 12), u = R.pick(UNITS);
    var Tr = a * b / 2, rs = [a * L, b * L, c * L], RS = rs[0] + rs[1] + rs[2], SA = 2 * Tr + RS;
    return {
      q: 'The net folds into a triangular prism ' + L + ' ' + u + ' long. Each end is a right triangle with legs ' + a + ' ' + u + ' and ' + b + ' ' + u + ' and a long side of ' + c + ' ' + u + '. Find the surface area.',
      fig: { manip: { kind: 'tri', a: a, b: b, c: c, L: L, unit: u, labels: 'dims' } },
      steps: [
        mc(R, [['2 triangles and 3 rectangles', null], ['2 triangles and 2 rectangles', 'Count the rectangles on the net: one for each side of the triangle, so 3.'],
          ['6 rectangles, like a box', 'The ends are triangles, not rectangles.'], ['1 triangle and 3 rectangles', 'There is a triangle at each end: 2 of them.']],
          { kind: 'decide', key: 'tri-faces', q: 'Which faces make up a triangular prism?', hint: 'Count the shapes on the net.', why: '2 triangle ends, and one rectangle for each of the triangle’s 3 sides.' }),
        { kind: 'do', type: 'num', lab: 'one triangle =', unit: u + SQ, q: 'Area of one triangle = ' + HALF + ' × ' + a + ' × ' + b + ' = ?', ans: [Tr],
          hint: 'The two legs are the base and the height. Multiply them, then halve.', why: eq(HALF + ' × ' + a + ' × ' + b + ' = ' + Tr + ' ' + u + SQ),
          trap: { v: [a * b, a * c / 2, a * b * c / 2], say: 'A triangle is half of a rectangle: ' + HALF + ' × base × height, using the two legs.' } },
        mc(R, [['Each is ' + L + ' long; the other sides are ' + a + ', ' + b + ' and ' + c, null],
          ['All three are ' + a + ' by ' + L, 'The rectangles have different widths: one for each side of the triangle.'],
          ['Each is ' + a + ' by ' + b, 'That is the size of the triangle, not the rectangles.']],
          { kind: 'decide', key: 'tri-rects', q: 'What size are the three rectangles?', hint: 'Each rectangle folds onto one side of the triangle and runs the length of the prism.', why: 'Each rectangle is the prism’s length by one side of the triangle.' }),
        { kind: 'do', type: 'num', lab: 'rectangles:', unit: u + SQ, q: 'The three rectangles: ' + a + ' × ' + L + ', ' + b + ' × ' + L + ', ' + c + ' × ' + L + ' = ?, ?, ?', ans: rs,
          hint: 'Multiply each side of the triangle by ' + L + '.', why: eq(a + ' × ' + L + ' = ' + rs[0]) + eq(b + ' × ' + L + ' = ' + rs[1]) + eq(c + ' × ' + L + ' = ' + rs[2]) },
        { kind: 'do', type: 'num', final: 1, lab: 'Surface area =', unit: u + SQ, q: 'Surface area = 2 triangles + 3 rectangles = ?', ans: [SA],
          hint: 'Double the triangle, then add the three rectangles.',
          why: eq(v('SA') + ' = 2(' + Tr + ') + ' + rs[0] + ' + ' + rs[1] + ' + ' + rs[2]) + eq(v('SA') + ' = ' + SA + ' ' + u + SQ),
          trap: [{ v: [Tr + RS], say: 'Only one triangle counted. There is one at each end.' }, { v: [2 * a * b + RS], say: 'The triangles were not halved: area = ' + HALF + ' × base × height.' },
            { v: [Tr * L], say: 'That is the volume (the space inside). Surface area adds the faces.' }, { v: [2 * Tr + rs[0] + rs[1], 2 * Tr + rs[1] + rs[2], 2 * Tr + rs[0] + rs[2]], say: 'A rectangle is missing: there are three, one for each side of the triangle.' }] }
      ],
      verify: function () { var s = 0; triNet(a, b, c, L).forEach(function (fc) { s += polyArea(fc.pts); }); return Math.abs(s - SA) < 1e-9 && a * a + b * b === c * c; }
    };
  }
  /* level 1 (Emerging): a small box with every face labelled. level 2 (Developed): a box from its net, only the edge
     lengths given (like 5 × 3 × 4). level 3 (Deep, stretch): a triangular prism. */
  function gen(level, R) { return level === 3 ? triProblem(R) : boxProblem(R, level); }

  var FORM = v('SA') + ' = 2' + v('lw') + ' + 2' + v('lh') + ' + 2' + v('wh');
  SK['g-surface-area'] = {
    id: 'g-surface-area', area: 'G', name: 'Nets and surface area', full: 'Nets and surface area of prisms',
    manip: manip, gen: gen,
    hook: {
      q: 'Both boxes hold 8 unit cubes. Box A is 8 by 1 by 1. Box B is 2 by 2 by 2. Which needs more wrapping paper?',
      fig: { manip: { kind: 'box', l: 8, w: 1, h: 1, fold: 100, labels: 'none', noRead: true, k: 36, vw: 360, vh: 220 } }, fig2: { manip: { kind: 'box', l: 2, w: 2, h: 2, fold: 100, labels: 'none', noRead: true, k: 36, vw: 360, vh: 220 } },
      choices: ['Box A, the long one', 'Box B, the cube', 'The same: they hold the same amount'], ans: 0,
      after: 'Box A needs 34 squares of paper; Box B only 24, though both hold 8 cubes. The paper covers the <b>surface area</b>: the total area of all the faces. Here is how to find it.'
    },
    notes: [
      { text: 'A <b>net</b> is a flat pattern that folds into a 3-D shape. Slide the fold control (or press the button) until the net closes into a box.',
        manip: { kind: 'box', l: 4, w: 2, h: 3, labels: 'dims', foldCtl: true, unit: 'cm' },
        blank: { type: 'manip', check: function (s) { return s.fold >= 100; }, ans: 'folded', fill: function (m) { m.set({ fold: 100 }); }, no: 'Slide the fold control all the way to the right.' },
        keep: 'A <b>net</b> is a flat pattern that folds into a 3-D shape.' },
      { text: 'Count the faces of that box: each rectangle on the net becomes one face.', blank: { type: 'type', text: 'A rectangular prism has {{0}} faces.', ans: [6], no: 'Count the rectangles on the net: the bottom, the four sides around it, and the top.' },
        keep: 'A rectangular prism has {{0}} faces.' },
      { text: 'Faces that are opposite each other match: they are the same colour on the net. How many different face sizes does a 4 by 2 by 3 box have?',
        blank: { type: 'choose', choices: ['3 sizes, each used twice', '6 different sizes', '2 sizes, each used three times'], ans: 0, no: 'Top and bottom match, front and back match, left and right match.' },
        keep: '3 matching pairs: top and bottom, front and back, left and right.' },
      { text: '<b>Surface area</b> is the total area of all the faces. Tap every face on the net to add them up.',
        manip: { kind: 'box', l: 4, w: 2, h: 3, labels: 'dims', count: true, unit: 'cm' },
        blank: { type: 'type', text: 'Surface area = {{0}} cm<sup>2</sup>', ans: [52], no: 'Add all six: 8 + 8 + 12 + 12 + 6 + 6.' },
        keep: '<b>Surface area</b> = the total area of all the faces. The 4 by 2 by 3 box: {{0}} cm<sup>2</sup>.' },
      { text: 'Each pair counts twice, so you can find one face of each size and double. Which formula gives the surface area of a box?',
        blank: { type: 'choose', choices: [FORM, v('SA') + ' = ' + v('lw') + ' + ' + v('lh') + ' + ' + v('wh'), v('V') + ' = ' + v('lwh')], ans: 0, no: 'Every face has a twin opposite it, so each area appears twice.' },
        keep: '<div class="eqbox">' + FORM + '</div>' },
      { text: 'Spot the mistake: Ana says the surface area of a 5 by 3 by 4 box is 5 × 3 × 4 = 60 cm<sup>2</sup>.',
        blank: { type: 'choose', choices: ['She found the volume (cubes inside), not the area of the faces', 'Nothing: that is right', 'She should have halved it'], ans: 0, no: 'Multiplying all three edges counts the cubes that fill the box. That is volume, in cm<sup>3</sup>.' },
        keep: 'Trap: ' + v('l') + ' × ' + v('w') + ' × ' + v('h') + ' is the volume (cm' + CU + '), not the surface area (cm' + SQ + ').' },
      { text: 'True or false: for the 5 by 3 by 4 box, Leo adds 15 + 20 + 12 = 47 cm<sup>2</sup>, and that is the surface area.',
        blank: { type: 'choose', choices: ['True', 'False: he counted only three faces, so he needs to double it'], ans: 1, no: 'There are 6 faces. 15, 20 and 12 are one from each pair.' },
        keep: 'Trap: counting only three faces. Double the sum: 2(15 + 20 + 12) = 94 cm' + SQ + '.' },
      { text: 'A <b>triangular prism</b> has 2 triangle ends and 3 rectangles. A triangle is half a rectangle.',
        manip: { kind: 'tri', a: 3, b: 4, c: 5, L: 6, labels: 'dims', count: true, unit: 'cm' },
        blank: { type: 'type', text: 'A right triangle with legs 3 and 4: ' + HALF + ' × 3 × 4 = {{0}} cm<sup>2</sup>', ans: [6], no: '3 × 4 = 12, and half of 12 is 6.' },
        keep: 'Triangular prism: 2 triangles (' + HALF + ' × base × height) + 3 rectangles (length × each side). Legs 3 and 4: {{0}} cm' + SQ + '.' }
    ],
    example: {
      q: 'A box is 6 cm long, 2 cm wide and 5 cm tall. Find its surface area from its net.',
      fig: { manip: { kind: 'box', l: 6, w: 2, h: 5, labels: 'dims', unit: 'cm', noRead: true } },
      steps: [
        { type: 'mc', q: 'How many faces do you need?', choices: ['6 faces, in 3 matching pairs', '3 faces', 'None: multiply 6 × 2 × 5'], ans: 0 },
        { type: 'num', q: 'Front: 6 × 5 = ? cm<sup>2</sup>', ans: [30] },
        { type: 'num', q: 'Top: 6 × 2 = ? cm<sup>2</sup>', ans: [12] },
        { type: 'num', q: 'Side: 2 × 5 = ? cm<sup>2</sup>', ans: [10] },
        { type: 'num', q: 'Surface area = 2(30) + 2(12) + 2(10) = ? cm<sup>2</sup>', ans: [104] }
      ],
      whys: ['A box has 6 faces: top and bottom, front and back, left and right.', eq('6 × 5 = 30 cm' + SQ) + 'The back is the same.', eq('6 × 2 = 12 cm' + SQ) + 'The bottom is the same.', eq('2 × 5 = 10 cm' + SQ) + 'The other side is the same.',
        eq(v('SA') + ' = 60 + 24 + 20') + eq(v('SA') + ' = 104 cm' + SQ) + 'Not 6 × 2 × 5 = 60: that is the volume.']
    },
    summaryTitle: 'Nets and surface area'
  };
})();
