/* Skill: Volume of composite rectangular prisms (sp-volume-additive).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with an L-shaped solid made of two boxes
   that the student cuts upright or across (the two boxes pull apart in two colours, with unit cubes on request),
   guided practice in decide / do steps, then On your own. Problems are generated fresh each time; every total is
   computed from one cut and then checked a second, independent way (from the other cut, and from the whole box minus
   the missing corner). */
(function () {
  'use strict';
  var ID = 'sp-volume-additive', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var SQ = '<sup>2</sup>', CU = '<sup>3</sup>', UNITS = ['cm', 'm', 'in', 'ft'];
  function shuffle(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(R, opts, extra) {
    var idx = shuffle(opts.map(function (_, i) { return i; }), R), o = { type: 'mc', choices: idx.map(function (k) { return opts[k][0]; }), ans: idx.indexOf(0), trap: [] };
    idx.forEach(function (k, i) { if (opts[k][1]) o.trap.push({ choice: i, say: opts[k][1] }); });
    for (var key in extra) o[key] = extra[key];
    return o;
  }

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.sva-manip{margin:10px 0;max-width:580px}',
      '.sva-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF8EE);border-radius:12px}',
      '.sva-f{stroke:#1B1A22;stroke-width:1.7;stroke-linejoin:round}',
      '.sva-w0{fill:#F3C47C}.sva-w1{fill:#FBE3B0}.sva-w2{fill:#D6973F}',
      '.sva-a0{fill:#8DB8EC}.sva-a1{fill:#C4DBF6}.sva-a2{fill:#5F93D2}',
      '.sva-b0{fill:#8FD0A4}.sva-b1{fill:#C6E9D0}.sva-b2{fill:#57A874}',
      '.sva-g{stroke:#3A3550;stroke-width:1;opacity:.55}',
      '.sva-cut{stroke:#B3261E;stroke-width:2.4;stroke-dasharray:7 5}',
      '.sva-t{font:700 15px var(--ui,system-ui,sans-serif);fill:#1B1A22;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px;stroke-linejoin:round}',
      '.sva-read{font-size:15px;margin-top:6px;min-height:1.5em;line-height:1.6}',
      '.sva-read .a{color:#1E4F96;font-weight:700}.sva-read .b{color:#1A6B3A;font-weight:700}',
      '.sva-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
      '.sva-btns .btn[aria-pressed=true]{background:#FFF4D6;border-color:#E0A91F}',
      '.sva-tip{font-size:13px;color:var(--muted);margin-top:4px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: an L-shaped solid of two boxes ----------------
     The front face is an L: W wide and H tall, with an a-wide, b-tall corner missing at the top right. The solid goes
     back D. cfg: { W, H, D, a, b, cut ('' | 'v' upright | 'h' across), cutBtns (buttons to cut and rejoin), cubes
            (button to show unit cubes), count (readout gives each box's volume), lab: { W, H, D, top (W − a),
            notch (a), step (b), low (H − b) } (text, '?' for an unknown), unit, still / noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = still;
    var W = cfg.W || 7, H = cfg.H || 6, D = cfg.D || 4, a = cfg.a || 3, b = cfg.b || 3, lab = cfg.lab || {}, u = cfg.unit ? ' ' + cfg.unit : '';
    var st = { cut: still ? '' : (cfg.cut || ''), grid: false };
    var VW = 560, VH = 340, DX = 0.5, DY = 0.34, GAP = 1.1;
    var U = Math.min(380 / (W + GAP + D * DX), 230 / (H + GAP + D * DY), 44);
    var OX = Math.max(70, (VW - (W + GAP + D * DX) * U) / 2), OY = VH - 50;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'sva-svg', viewBox: '0 0 ' + VW + ' ' + VH, role: 'img' });
    var read = document.createElement('div'); read.className = 'sva-read'; read.setAttribute('aria-live', 'polite');
    function P(x, y, z) { return [OX + (x + y * DX) * U, OY - (z + y * DY) * U]; }
    function pts(arr) { return arr.map(function (q) { var p = P(q[0], q[1], q[2]); return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }
    function poly(arr, cls) { svg.appendChild(sv('polygon', { 'class': cls, points: pts(arr) })); }
    function line(p1, p2, cls) { var p = P(p1[0], p1[1], p1[2]), q = P(p2[0], p2[1], p2[2]); svg.appendChild(sv('line', { 'class': cls, x1: p[0].toFixed(1), y1: p[1].toFixed(1), x2: q[0].toFixed(1), y2: q[1].toFixed(1) })); }
    function T(x, y, t, anc) { if (t == null || t === '') return; svg.appendChild(sv('text', { 'class': 'sva-t', x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': anc || 'middle' }, t)); }
    // one box from (x0, 0, z0), dx wide, D deep, dz tall: front, top and right faces, with unit-cube lines on request
    function box(x0, z0, dx, dz, c) {
      var x1 = x0 + dx, z1 = z0 + dz, i;
      poly([[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], 'sva-f ' + c + '0');
      poly([[x0, 0, z1], [x1, 0, z1], [x1, D, z1], [x0, D, z1]], 'sva-f ' + c + '1');
      poly([[x1, 0, z0], [x1, D, z0], [x1, D, z1], [x1, 0, z1]], 'sva-f ' + c + '2');
      if (!st.grid) return;
      for (i = 1; i < dx; i++) { line([x0 + i, 0, z0], [x0 + i, 0, z1], 'sva-g'); line([x0 + i, 0, z1], [x0 + i, D, z1], 'sva-g'); }
      for (i = 1; i < dz; i++) { line([x0, 0, z0 + i], [x1, 0, z0 + i], 'sva-g'); line([x1, 0, z0 + i], [x1, D, z0 + i], 'sva-g'); }
      for (i = 1; i < D; i++) { line([x0, i, z1], [x1, i, z1], 'sva-g'); line([x1, i, z0], [x1, i, z1], 'sva-g'); }
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var c = st.cut;
      if (c === 'v') { box(0, 0, W - a, H, 'sva-a'); box(W - a + GAP, 0, a, H - b, 'sva-b'); }
      else if (c === 'h') { box(0, 0, W, H - b, 'sva-a'); box(0, H - b + GAP, W - a, b, 'sva-b'); }
      else {
        // the whole L: right face of the low part, its top, the step, the top of the tall part, then the front
        poly([[W, 0, 0], [W, D, 0], [W, D, H - b], [W, 0, H - b]], 'sva-f sva-w2');
        poly([[W - a, 0, H - b], [W, 0, H - b], [W, D, H - b], [W - a, D, H - b]], 'sva-f sva-w1');
        poly([[W - a, 0, H - b], [W - a, D, H - b], [W - a, D, H], [W - a, 0, H]], 'sva-f sva-w2');
        poly([[0, 0, H], [W - a, 0, H], [W - a, D, H], [0, D, H]], 'sva-f sva-w1');
        poly([[0, 0, 0], [W, 0, 0], [W, 0, H - b], [W - a, 0, H - b], [W - a, 0, H], [0, 0, H]], 'sva-f sva-w0');
        if (st.grid) {
          var i; for (i = 1; i < W; i++) line([i, 0, 0], [i, 0, i < W - a ? H : H - b], 'sva-g');
          for (i = 1; i < H; i++) line([0, 0, i], [i < H - b ? W : W - a, 0, i], 'sva-g');
          for (i = 1; i < D; i++) { line([0, i, H], [W - a, i, H], 'sva-g'); line([W - a, i, H - b], [W, i, H - b], 'sva-g'); line([W, i, 0], [W, i, H - b], 'sva-g'); line([W - a, i, H - b], [W - a, i, H], 'sva-g'); }
          for (i = 1; i < W - a; i++) line([i, 0, H], [i, D, H], 'sva-g');
          for (i = W - a + 1; i < W; i++) line([i, 0, H - b], [i, D, H - b], 'sva-g');
        }
        // labels on the outside of the L
        var p;
        p = P(W / 2, 0, 0); T(p[0], p[1] + 22, lab.W);
        p = P(0, 0, H / 2); T(p[0] - 10, p[1] + 5, lab.H, 'end');
        p = P(W, D / 2, 0); T(p[0] + 10, p[1] + 14, lab.D, 'start');
        p = P((W - a) / 2, D, H); T(p[0], p[1] - 9, lab.top);
        p = P(W - a / 2, D, H - b); T(p[0] + 4, p[1] - 9, lab.notch);
        p = P(W - a, 0, H - b / 2); T(p[0] - 8, p[1] + 5, lab.step, 'end');
        p = P(W, D, (H - b) / 2); T(p[0] + 10, p[1] + 5, lab.low, 'start');
      }
      svg.setAttribute('aria-label', 'An L-shaped solid made of two boxes' + (c === 'v' ? ', cut upright into a left box and a right box.' : c === 'h' ? ', cut across into a bottom box and a top box.' : '.'));
      if (noRead) { read.innerHTML = ''; return; }
      function bx(cls, name, x, y, z) { return '<span class="' + cls + '">' + name + '</span> ' + x + ' × ' + y + ' × ' + z + (cfg.count ? ' = <b>' + x * y * z + '</b>' : ''); }
      if (c === 'v') read.innerHTML = 'Cut upright: ' + bx('a', 'left box', W - a, D, H) + ' · ' + bx('b', 'right box', a, D, H - b) + (cfg.count ? ' · total <b>' + ((W - a) * D * H + a * D * (H - b)) + '</b>' : '');
      else if (c === 'h') read.innerHTML = 'Cut across: ' + bx('a', 'bottom box', W, D, H - b) + ' · ' + bx('b', 'top box', W - a, D, b) + (cfg.count ? ' · total <b>' + (W * D * (H - b) + (W - a) * D * b) + '</b>' : '');
      else read.innerHTML = 'One L-shaped solid. ' + (cfg.cutBtns ? 'Choose a way to cut it into two boxes.' : '');
    }
    var node = document.createElement('div'); node.className = 'sva-manip'; node.appendChild(svg); node.appendChild(read);
    var buttons = [], cutB = [];
    if (!still && (cfg.cutBtns || cfg.cubes)) {
      var bxs = document.createElement('div'); bxs.className = 'sva-btns';
      var mk = function (t, f) { var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn small'; bt.textContent = t; bt.setAttribute('aria-pressed', 'false'); bt.onclick = function () { if (!locked) { f(bt); sync(); } }; bxs.appendChild(bt); buttons.push(bt); return bt; };
      var sync = function () { cutB.forEach(function (q) { q[0].setAttribute('aria-pressed', st.cut === q[1] ? 'true' : 'false'); }); draw(); };
      if (cfg.cutBtns) {
        cutB.push([mk('✂ Cut upright', function () { st.cut = 'v'; }), 'v']);
        cutB.push([mk('✂ Cut across', function () { st.cut = 'h'; }), 'h']);
        cutB.push([mk('⟲ Put it back together', function () { st.cut = ''; }), '']);
      }
      if (cfg.cubes) mk('▦ Show unit cubes', function (bt) { st.grid = !st.grid; bt.textContent = st.grid ? '▦ Hide unit cubes' : '▦ Show unit cubes'; bt.setAttribute('aria-pressed', st.grid ? 'true' : 'false'); });
      node.appendChild(bxs);
      var tip = document.createElement('div'); tip.className = 'sva-tip'; tip.textContent = 'Press a button (or Tab to it and press Enter). The two boxes pull apart in two colours.'; node.appendChild(tip);
      setTimeout(function () { cutB.forEach(function (q) { q[0].setAttribute('aria-pressed', st.cut === q[1] ? 'true' : 'false'); }); }, 0);
    }
    draw();
    return { node: node, get: function () { return { cut: st.cut, grid: st.grid }; }, set: function (o) { if (locked) return; for (var k in o) st[k] = o[k]; cutB.forEach(function (q) { q[0].setAttribute('aria-pressed', st.cut === q[1] ? 'true' : 'false'); }); draw(); },
      lock: function () { locked = true; buttons.forEach(function (bt) { bt.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): every edge of both boxes labelled. level 2 (Developed): two edges must be found from opposite
     sides first. level 3 (Deep, stretch): the depth is missing; find it from the total volume. */
  function dims(R, maxW) {
    var W, H, D, a, b, t = 0;
    do { W = R.i(5, maxW); a = R.i(2, W - 2); H = R.i(4, 8); b = R.i(1, H - 2); D = R.i(2, 5); t++; }
    while (t < 80 && (W - a === a || H - b === b || D === a || D === H || W === H));
    return { W: W, H: H, D: D, a: a, b: b };
  }
  function splitStep(R) {
    return mc(R, [['Cut it into two boxes, find each volume, then add', null],
      ['Multiply the longest width × depth × height', 'That is a whole box, with the missing corner filled in. The corner is not part of the solid.'],
      ['Add up all the edge lengths', 'Adding edges gives a length, not the cubes inside. Volume multiplies.'],
      ['Find the area of every face and add', 'That is the surface area. Volume counts the cubes inside.']],
      { kind: 'decide', key: 'va-split', q: 'The solid is not one box. How can you find its volume?', hint: 'Try ✂ Cut upright or ✂ Cut across: what shapes do you get?', why: 'Two boxes put together: the volume is the sum of the two box volumes.' });
  }
  function addStep(R, v1, v2) {
    return mc(R, [['Add them: ' + v1 + ' + ' + v2, null], ['Multiply them: ' + v1 + ' × ' + v2, 'The boxes sit side by side, so their cubes add.'], ['Subtract: ' + Math.max(v1, v2) + ' − ' + Math.min(v1, v2), 'Both boxes are part of the solid, so keep both: add.']],
      { kind: 'decide', key: 'va-add', q: 'You have both boxes. How do you get the total?', hint: 'The two boxes together make the whole solid.', why: 'Volume is additive: the whole is the sum of its parts.' });
  }
  function gen(level, R) {
    var u = R.pick(UNITS), d = dims(R, level === 1 ? 8 : 10), W = d.W, H = d.H, D = d.D, a = d.a, b = d.b;
    var V1 = (W - a) * D * H, V2 = a * D * (H - b), V = V1 + V2, Vh = W * D * (H - b) + (W - a) * D * b, Vbig = W * D * H;
    var twice = V1 + W * D * (H - b), edges = W + H + D + a + b;
    var U = function (n) { return n + ' ' + u; };
    var finalTraps = [{ v: [Vbig], say: 'That is the whole box with the missing corner filled in. Leave the corner out.' }, { v: [twice], say: 'The corner where those two boxes overlap is counted twice. Cut so the boxes don’t overlap.' }, { v: [edges, W + H + D], say: 'That adds edges. Volume multiplies: length × width × height for each box.' }];
    if (level === 1) {
      return {
        q: 'Find the volume of this solid made of two boxes. All corners are right angles.',
        fig: { manip: { W: W, H: H, D: D, a: a, b: b, unit: u, cutBtns: true, cubes: true, lab: { top: U(W - a), notch: U(a), H: U(H), low: U(H - b), D: U(D) } } },
        steps: [
          splitStep(R),
          { kind: 'do', type: 'num', lab: 'left box =', unit: u + CU, q: 'Cut upright. The left box is ' + (W - a) + ' by ' + D + ' by ' + H + '. Its volume = ?', ans: [V1], hint: 'Multiply its three edges.', why: eq((W - a) + ' × ' + D + ' × ' + H + ' = ' + V1 + ' ' + u + CU),
            trap: { v: [(W - a) + D + H], say: 'Multiply the three edges, don’t add them.' } },
          { kind: 'do', type: 'num', lab: 'right box =', unit: u + CU, q: 'The right box is ' + a + ' by ' + D + ' by ' + (H - b) + '. Its volume = ?', ans: [V2], hint: 'It is only ' + (H - b) + ' tall.', why: eq(a + ' × ' + D + ' × ' + (H - b) + ' = ' + V2 + ' ' + u + CU),
            trap: { v: [a * D * H], say: 'The right box is only ' + (H - b) + ' tall, not ' + H + '.' } },
          addStep(R, V1, V2),
          { kind: 'do', type: 'num', final: 1, lab: v('V') + ' =', unit: u + CU, q: 'Total volume = ' + V1 + ' + ' + V2 + ' = ?', ownq: 'Volume of the solid:', ans: [V], hint: 'Add the two boxes.',
            why: eq(v('V') + ' = ' + V1 + ' + ' + V2) + eq(v('V') + ' = ' + V + ' ' + u + CU), trap: finalTraps }
        ],
        verify: function () { return V === Vh && V === Vbig - a * D * b; }
      };
    }
    if (level === 2) {
      var upright = R.f() < 0.5;
      var steps = [
        splitStep(R),
        { kind: 'do', type: 'num', lab: 'notch =', unit: u, q: 'The top-right gap has no label. The bottom is ' + W + ' and the top is ' + (W - a) + '. So the gap is ' + W + ' − ' + (W - a) + ' = ?', ans: [a],
          hint: 'The top of the tall part plus the gap = the whole bottom.', why: eq(W + ' − ' + (W - a) + ' = ' + a + ' ' + u) + 'Opposite sides of the whole solid match.', trap: { v: [W + W - a], say: 'The gap is part of the bottom: subtract.' } },
        { kind: 'do', type: 'num', lab: 'low part =', unit: u, q: 'The height of the low part: the whole height is ' + H + ' and the step is ' + b + '. So it is ' + H + ' − ' + b + ' = ?', ans: [H - b],
          hint: 'The low part + the step = the whole height.', why: eq(H + ' − ' + b + ' = ' + (H - b) + ' ' + u), trap: { v: [H + b], say: 'The step sits on top of the low part: subtract.' } }
      ];
      if (upright) steps.push(
        { kind: 'do', type: 'num', lab: 'left box =', unit: u + CU, q: 'Cut upright. Left box: ' + (W - a) + ' × ' + D + ' × ' + H + ' = ?', ans: [V1], hint: 'The tall part, full height.', why: eq((W - a) + ' × ' + D + ' × ' + H + ' = ' + V1 + ' ' + u + CU) },
        { kind: 'do', type: 'num', lab: 'right box =', unit: u + CU, q: 'Right box: ' + a + ' × ' + D + ' × ' + (H - b) + ' = ?', ans: [V2], hint: 'The low part.', why: eq(a + ' × ' + D + ' × ' + (H - b) + ' = ' + V2 + ' ' + u + CU), trap: { v: [a * D * H], say: 'The right box is the low part: ' + (H - b) + ' tall.' } });
      else steps.push(
        { kind: 'do', type: 'num', lab: 'bottom box =', unit: u + CU, q: 'Cut across. Bottom box: ' + W + ' × ' + D + ' × ' + (H - b) + ' = ?', ans: [W * D * (H - b)], hint: 'The full width, as tall as the low part.', why: eq(W + ' × ' + D + ' × ' + (H - b) + ' = ' + W * D * (H - b) + ' ' + u + CU) },
        { kind: 'do', type: 'num', lab: 'top box =', unit: u + CU, q: 'Top box: ' + (W - a) + ' × ' + D + ' × ' + b + ' = ?', ans: [(W - a) * D * b], hint: 'Only the step above the bottom box.', why: eq((W - a) + ' × ' + D + ' × ' + b + ' = ' + (W - a) * D * b + ' ' + u + CU), trap: { v: [(W - a) * D * H], say: 'That counts the part under the step twice. The top box is only ' + b + ' tall.' } });
      var p1 = upright ? V1 : W * D * (H - b), p2 = upright ? V2 : (W - a) * D * b;
      steps.push(addStep(R, p1, p2),
        { kind: 'do', type: 'num', final: 1, lab: v('V') + ' =', unit: u + CU, q: 'Total volume = ' + p1 + ' + ' + p2 + ' = ?', ownq: 'Volume of the solid:', ans: [V], hint: 'Add the two boxes.',
          why: eq(v('V') + ' = ' + p1 + ' + ' + p2) + eq(v('V') + ' = ' + V + ' ' + u + CU) + 'Check with the other cut: ' + (upright ? W * D * (H - b) + ' + ' + (W - a) * D * b : V1 + ' + ' + V2) + ' = ' + V + ' ✓', trap: finalTraps });
      return {
        q: 'Find the volume of this solid made of two boxes. Two edges have no label: work them out first. All corners are right angles.',
        fig: { manip: { W: W, H: H, D: D, a: a, b: b, unit: u, cutBtns: true, cubes: true, noRead: true, lab: { W: U(W), H: U(H), D: U(D), top: U(W - a), step: U(b) } } },
        steps: steps,
        verify: function () { return V === Vh && V === Vbig - a * D * b; }
      };
    }
    // level 3: the depth is missing
    var front = (W - a) * H + a * (H - b);
    return {
      q: 'This solid made of two boxes has a volume of <b>' + V + ' ' + u + CU + '</b>. How deep is it (the edge marked ?)? All corners are right angles.',
      fig: { manip: { W: W, H: H, D: D, a: a, b: b, unit: u, cutBtns: true, noRead: true, lab: { top: U(W - a), notch: U(a), H: U(H), low: U(H - b), D: '?' } } },
      steps: [
        mc(R, [['Both boxes are the same depth, so volume = (area of the L-shaped front) × depth', null], ['Divide the volume by the height only', 'The front is an L, not a line: divide by its whole area.'], ['Subtract the edges from the volume', 'Volume is made by multiplying, so undo it by dividing.']],
          { kind: 'decide', key: 'va-depth', q: 'How can you find the depth?', hint: 'Every slice from front to back is the same L shape.', why: eq(v('V') + ' = (front area) × depth') }),
        { kind: 'do', type: 'num', lab: 'tall part =', unit: u + SQ, q: 'Front of the tall part: ' + (W - a) + ' × ' + H + ' = ?', ans: [(W - a) * H], hint: 'Width × height of the rectangle.', why: eq((W - a) + ' × ' + H + ' = ' + (W - a) * H + ' ' + u + SQ) },
        { kind: 'do', type: 'num', lab: 'low part =', unit: u + SQ, q: 'Front of the low part: ' + a + ' × ' + (H - b) + ' = ?', ans: [a * (H - b)], hint: 'Width × height of the small rectangle.', why: eq(a + ' × ' + (H - b) + ' = ' + a * (H - b) + ' ' + u + SQ) },
        { kind: 'do', type: 'num', lab: 'front area =', unit: u + SQ, q: 'Area of the whole L = ' + (W - a) * H + ' + ' + a * (H - b) + ' = ?', ans: [front], hint: 'Add the two rectangles.', why: eq((W - a) * H + ' + ' + a * (H - b) + ' = ' + front + ' ' + u + SQ),
          trap: { v: [(W - a) * H + a * H], say: 'The low part is only ' + (H - b) + ' tall.' } },
        mc(R, [['Divide: ' + V + ' ÷ ' + front, null], ['Multiply: ' + V + ' × ' + front, 'Multiplying makes it bigger. Undo × with ÷.'], ['Subtract: ' + V + ' − ' + front, 'Volume is area TIMES depth, so divide.']],
          { kind: 'decide', key: 'va-div', q: 'Volume = ' + front + ' × depth. What do you do?', hint: 'What times ' + front + ' gives ' + V + '?', why: 'Undo × with ÷: depth = volume ÷ front area.' }),
        { kind: 'do', type: 'num', final: 1, lab: 'depth =', unit: u, q: 'Depth = ' + V + ' ÷ ' + front + ' = ?', ownq: 'The depth:', ans: [D], hint: front + ' × ? = ' + V,
          why: eq('depth = ' + V + ' ÷ ' + front) + eq('depth = ' + D + ' ' + u) + 'Check: ' + (W - a) + ' × ' + D + ' × ' + H + ' + ' + a + ' × ' + D + ' × ' + (H - b) + ' = ' + V + ' ✓',
          trap: [{ v: [V / (W * H)].filter(function (q) { return Math.abs(q - D) > 1e-9; }), say: 'That divides by the whole ' + W + ' × ' + H + ' rectangle. The front is an L: leave out the missing corner.' }, { v: [V - front], say: 'Divide, don’t subtract: volume = front area × depth.' }] }
      ],
      verify: function () { return V === Vh && V % front === 0 && V / front === D && V === Vbig - a * D * b; }
    };
  }

  var EX = { W: 7, H: 6, D: 4, a: 3, b: 3 };
  SK[ID] = {
    id: ID, area: 'SP', name: 'Volume of composite solids', full: 'Volume of composite rectangular prisms',
    manip: manip, gen: gen,
    hook: {
      q: 'Mia and Leo find the volume of this L-shaped block. Mia cuts it upright into two boxes. Leo cuts it across into two different boxes. Whose total is bigger?',
      fig: { manip: { W: 7, H: 6, D: 4, a: 3, b: 3, noRead: true, lab: {} } },
      choices: ['Mia’s', 'Leo’s', 'They are the same'], ans: 2,
      after: 'The same: the block holds the same cubes however you cut it. A composite solid’s volume is the <b>sum</b> of the boxes it is made of, and any cut that makes boxes works. Let’s cut.'
    },
    notes: [
      { text: 'This solid is two boxes joined together. Press <b>✂ Cut upright</b> to pull them apart.',
        manip: { W: 7, H: 6, D: 4, a: 3, b: 3, cutBtns: true, cubes: true, lab: { top: '4', notch: '3', H: '6', low: '3', D: '4' } },
        blank: { type: 'manip', check: function (s) { return s.cut === 'v'; }, ans: 'cut upright', fill: function (m) { m.set({ cut: 'v' }); }, no: 'Press the ✂ Cut upright button.' },
        keep: 'A <b>composite solid</b> is made of boxes. Cut it into boxes you can measure.' },
      { text: 'The blue left box is 4 by 4 by 6.', blank: { type: 'type', text: 'left box: 4 × 4 × 6 = {{0}} cubic units', ans: [96], no: '4 × 4 = 16, and 16 × 6 = 96.' },
        keep: 'Left box: 4 × 4 × 6 = {{0}}.' },
      { text: 'The green right box is 3 by 4 by 3. Add the two boxes.', blank: { type: 'type', text: 'right box: 3 × 4 × 3 = {{0}}, &nbsp;total: 96 + 36 = {{1}}', ans: [36, 132], no: '3 × 4 × 3 = 36, and 96 + 36 = 132.' },
        keep: 'Right box: {{0}}. Total: 96 + 36 = {{1}} cubic units.' },
      { text: 'Now cut the same solid the other way: press <b>✂ Cut across</b> and read the two boxes.',
        manip: { W: 7, H: 6, D: 4, a: 3, b: 3, cutBtns: true, cubes: true, count: true, lab: { top: '4', notch: '3', H: '6', low: '3', D: '4' } },
        blank: { type: 'type', text: 'bottom box: 7 × 4 × 3 = {{0}}, &nbsp;top box: 4 × 4 × 3 = {{1}}', ans: [84, 48], no: '7 × 4 × 3 = 84 and 4 × 4 × 3 = 48. Press ✂ Cut across to see them.' },
        keep: 'Cut across: {{0}} + {{1}} = 132. The same total.' },
      { text: 'Does the way you cut change the total volume?',
        blank: { type: 'choose', choices: ['Yes: each cut gives a different volume', 'No: the same cubes are inside, however you cut'], ans: 1, no: 'Both cuts gave 132. Cutting moves no cubes in or out.' },
        keep: 'Any cut into boxes gives the same total. Volume is <b>additive</b>: ' + v('V') + ' = ' + v('V') + '<sub>1</sub> + ' + v('V') + '<sub>2</sub>.' },
      { text: 'Edges can be hidden. The whole solid is 6 tall and the step at the top is 3. How tall is the low part?',
        blank: { type: 'type', text: '6 − 3 = {{0}}', ans: [3], no: 'The low part + the step = the whole height, so subtract.' },
        keep: 'A missing edge comes from opposite sides: 6 − 3 = {{0}}.' },
      { text: 'Spot the mistake. Lee finds the tall box 4 × 4 × 6 = 96 and the bottom box 7 × 4 × 3 = 84, then adds: 180. Is that right?',
        blank: { type: 'choose', choices: ['Yes', 'No: those boxes overlap, so the 4 × 4 × 3 corner is counted twice', 'No: he should multiply 96 × 84'], ans: 1, no: 'The tall box and the bottom box share a 4 × 4 × 3 block. 180 − 48 = 132.' },
        keep: 'Trap: the boxes must not overlap, or a part is counted twice.' },
      { text: 'True or false: you can also take the whole 7 × 4 × 6 box and subtract the missing 3 × 4 × 3 corner. 168 − 36 = 132.',
        blank: { type: 'choose', choices: ['True', 'False'], ans: 0, no: 'The whole box minus the missing corner leaves exactly the solid.' },
        keep: 'Another way: whole box − missing corner = 168 − 36 = 132.' }
    ],
    example: {
      q: 'Find the volume of the solid: the bottom is 7 m wide, the top is 4 m, the solid is 6 m tall, the step is 3 m and the depth is 4 m.',
      fig: { manip: { W: EX.W, H: EX.H, D: EX.D, a: EX.a, b: EX.b, unit: 'm', noRead: true, lab: { W: '7 m', H: '6 m', D: '4 m', top: '4 m', step: '3 m' } } },
      steps: [
        { type: 'mc', q: 'How do you start?', choices: ['Cut it into two boxes', 'Multiply 7 × 4 × 6', 'Add all the edges'], ans: 0 },
        { type: 'num', q: 'Cut upright. The gap at the top right: 7 − 4 = ? m', ans: [3] },
        { type: 'num', q: 'Left box: 4 × 4 × 6 = ? m' + CU, ans: [96] },
        { type: 'num', q: 'Right box (6 − 3 = 3 m tall): 3 × 4 × 3 = ? m' + CU, ans: [36] },
        { type: 'num', q: 'Total: 96 + 36 = ? m' + CU, ans: [132] }
      ],
      whys: [
        'Two boxes you can measure. (7 × 4 × 6 would fill in the missing corner.)',
        eq('7 − 4 = 3 m') + 'The top plus the gap equals the bottom.',
        eq('4 × 4 × 6 = 96 m' + CU),
        eq('3 × 4 × 3 = 36 m' + CU) + 'The right box is the low part, 3 m tall.',
        eq(v('V') + ' = 96 + 36') + eq(v('V') + ' = 132 m' + CU) + 'Check: 7 × 4 × 6 − 3 × 4 × 3 = 168 − 36 = 132 ✓'
      ]
    },
    summaryTitle: 'Volume of composite solids'
  };
})();
