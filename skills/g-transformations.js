/* Skill: Translations, reflections, rotations and dilations on the coordinate plane (g-transformations).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a transformation plane (slide, flip,
   turn and stretch a triangle and see the image A′B′C′ and its rule), guided practice in decide / do steps, then On
   your own. Problems are generated fresh each time; every answer is computed and then checked a second way (the image
   from the coordinate rule is compared with the image from the geometry: a turn by an angle, a flip across a line). */
(function () {
  'use strict';
  var ID = 'g-transformations';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {};
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return window.SFA_ENGINE ? window.SFA_ENGINE.eq(h) : '<div class="eqln">' + h + '</div>'; };
  var HALF = '<span class="frac"><span>1</span><span>2</span></span>';
  function fm(n) { if (Math.abs(n - Math.round(n)) > 1e-9) { var s = n < 0 ? '−' : '', a = Math.abs(n), w = Math.floor(a); return s + (w ? w : '') + HALF; } return n < 0 ? '−' + (-n) : String(n); }
  var pt = function (p) { return '(' + fm(p[0]) + ', ' + fm(p[1]) + ')'; };
  var XY = '(' + v('x') + ', ' + v('y') + ')';
  var DEG = Math.PI / 180;

  /* the moves, as coordinate rules */
  var RULES = {
    rx: { f: function (p) { return [p[0], -p[1]]; }, r: [v('x'), '−' + v('y')], name: 'a reflection across the ' + v('x') + '-axis' },
    ry: { f: function (p) { return [-p[0], p[1]]; }, r: ['−' + v('x'), v('y')], name: 'a reflection across the ' + v('y') + '-axis' },
    r90: { f: function (p) { return [-p[1], p[0]]; }, r: ['−' + v('y'), v('x')], name: 'a rotation of 90° counterclockwise about the origin' },
    r270: { f: function (p) { return [p[1], -p[0]]; }, r: [v('y'), '−' + v('x')], name: 'a rotation of 90° clockwise about the origin' },
    r180: { f: function (p) { return [-p[0], -p[1]]; }, r: ['−' + v('x'), '−' + v('y')], name: 'a rotation of 180° about the origin' },
    sw: { f: function (p) { return [p[1], p[0]]; }, r: [v('y'), v('x')], name: 'a swap of the coordinates' }
  };
  function plus(name, n) { return n === 0 ? v(name) : v(name) + (n > 0 ? ' + ' + n : ' − ' + (-n)); }
  function kTxt(k) { return k === 0.5 ? HALF : String(k); }
  function ruleH(o) {   // the rule as typeset text: (x, y) → (…)
    var r;
    if (o.op === 'tr') r = [plus('x', o.dx), plus('y', o.dy)];
    else if (o.op === 'dil') r = [kTxt(o.k) + v('x'), kTxt(o.k) + v('y')];
    else if (o.op === 'dadd') r = [plus('x', o.k), plus('y', o.k)];
    else if (o.op === 'dx') r = [kTxt(o.k) + v('x'), v('y')];
    else r = RULES[o.op].r;
    return XY + ' → (' + r[0] + ', ' + r[1] + ')';
  }
  function apply(o, p) {
    if (o.op === 'tr') return [p[0] + o.dx, p[1] + o.dy];
    if (o.op === 'dil') return [o.k * p[0], o.k * p[1]];
    if (o.op === 'dadd') return [p[0] + o.k, p[1] + o.k];
    if (o.op === 'dx') return [o.k * p[0], p[1]];
    return RULES[o.op].f(p);
  }
  // the same moves done with geometry, as an independent check: turn by an angle, flip across a line through the origin
  function turn(p, a) { var c = Math.cos(a * DEG), s = Math.sin(a * DEG); return [Math.round(p[0] * c - p[1] * s), Math.round(p[0] * s + p[1] * c)]; }
  function flip(p, a) { var c = Math.cos(2 * a * DEG), s = Math.sin(2 * a * DEG); return [Math.round(p[0] * c + p[1] * s), Math.round(p[0] * s - p[1] * c)]; }
  function geo(o, p) {
    if (o.op === 'tr') { var q = p.slice(); for (var i = 0; i < Math.abs(o.dx); i++) q[0] += Math.sign(o.dx); for (i = 0; i < Math.abs(o.dy); i++) q[1] += Math.sign(o.dy); return q; }
    if (o.op === 'dil') { var d = Math.hypot(p[0], p[1]), a = Math.atan2(p[1], p[0]); return [Math.round(o.k * d * Math.cos(a) * 2) / 2, Math.round(o.k * d * Math.sin(a) * 2) / 2]; }
    return { rx: function () { return flip(p, 0); }, ry: function () { return flip(p, 90); }, r90: function () { return turn(p, 90); }, r270: function () { return turn(p, -90); }, r180: function () { return turn(p, 180); } }[o.op]();
  }
  var same = function (p, q) { return Math.abs(p[0] - q[0]) < 1e-9 && Math.abs(p[1] - q[1]) < 1e-9; };
  var onGrid = function (p) { return Math.abs(p[0]) <= 8 && Math.abs(p[1]) <= 8; };

  var CSS = [
    '.gt-manip{margin:10px 0;max-width:470px}',
    '.gt-svg{width:100%;height:auto;display:block;background:var(--paper,#F7F3E3);border-radius:12px;touch-action:none;-webkit-user-select:none;user-select:none}',
    '.gt-svg:focus{outline:3px solid var(--marquee,#FFC94A);outline-offset:2px}',
    '.gt-gl{stroke:#D6CFBB;stroke-width:1}.gt-ax{stroke:#2A2638;stroke-width:2}.gt-ax.mir{stroke:#8A2BB0;stroke-width:4;stroke-dasharray:9 5}',
    '.gt-tn{font:600 11px var(--mono,monospace);fill:#5A5468;text-anchor:middle}.gt-axl{font:italic 700 16px "STIX Two Text","Times New Roman",serif;fill:#2A2638}',
    '.gt-pre{fill:#1F5FA8;fill-opacity:.18;stroke:#1F5FA8;stroke-width:3;stroke-linejoin:round}',
    '.gt-img{fill:#C75F00;fill-opacity:.2;stroke:#B85C00;stroke-width:3;stroke-linejoin:round;stroke-dasharray:7 4}',
    '.gt-dp{fill:#1F5FA8}.gt-di{fill:#B85C00}',
    '.gt-lab{font:700 15px "STIX Two Text","Times New Roman",serif;paint-order:stroke;stroke:#F7F3E3;stroke-width:4px;stroke-linejoin:round;dominant-baseline:central}',
    '.gt-lab.p{fill:#174C88}.gt-lab.i{fill:#8F4700}',
    '.gt-ray{stroke:#6B6580;stroke-width:1.5;stroke-dasharray:4 4}',
    '.gt-arc{fill:none;stroke:#8A2BB0;stroke-width:3}.gt-arh{fill:#8A2BB0}',
    '.gt-read{font-size:15px;margin-top:6px;min-height:1.3em;line-height:1.6}.gt-read .p{color:#8FB8FF;font-weight:700}.gt-read .i{color:#FFB25B;font-weight:700}',
    '.gt-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
    '.gt-btns button[aria-pressed=true]{border-color:var(--marquee,#FFC94A);background:#2E2712}',
    '.gt-tip{font-size:13px;color:var(--muted);margin-top:4px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the manipulative: a figure and its image on the coordinate plane ----------------
     cfg: { R, pts (the pre-image), names, loose (points only, no polygon), coords (label the pre-image with its
            coordinates), ops (buttons and dragging), op/dx/dy/k (a move to start with), img (a given image, drawn even
            when still), still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', R = cfg.R || 8, C = 24, PAD = 30, S = 2 * R * C + 2 * PAD;
    var still = !!cfg.still, noRead = !!cfg.noRead || still, ops = !!cfg.ops && !still, locked = false;
    var pre = cfg.pts || [[1, 1], [4, 1], [1, 3]], names = cfg.names || ['A', 'B', 'C'];
    var st = { op: cfg.op || null, dx: cfg.dx || 0, dy: cfg.dy || 0, k: cfg.k || 2 };
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'gt-svg', viewBox: '0 0 ' + S + ' ' + S, role: ops ? 'application' : 'img' });
    if (ops) { svg.setAttribute('tabindex', '0'); }
    var read = document.createElement('div'); read.className = 'gt-read'; read.setAttribute('aria-live', 'polite');
    function X(x) { return PAD + (x + R) * C; } function Y(y) { return PAD + (R - y) * C; }
    function image() { if (cfg.img) return cfg.img; if (still || !st.op) return null; return pre.map(function (p) { return apply(st, p); }); }
    function plain(s) { return String(s).replace(/<span class="frac"><span>1<\/span><span>2<\/span><\/span>/g, '½').replace(/<[^>]+>/g, ''); }
    function shape(ps, cls, dot, labCls, suffix, withCoords) {
      if (!cfg.loose && ps.length > 2) svg.appendChild(sv('polygon', { 'class': cls, points: ps.map(function (p) { return X(p[0]) + ',' + Y(p[1]); }).join(' ') }));
      var cx = 0, cy = 0; ps.forEach(function (p) { cx += p[0]; cy += p[1]; }); cx /= ps.length; cy /= ps.length;
      ps.forEach(function (p, i) {
        svg.appendChild(sv('circle', { 'class': dot, cx: X(p[0]), cy: Y(p[1]), r: 4.5 }));
        var dx = p[0] - cx, dy = p[1] - cy, d = Math.hypot(dx, dy);
        if (cfg.loose || d < 0.01) { dx = 1; dy = 1; d = Math.SQRT2; }
        var lx = X(p[0]) + 16 * dx / d, ly = Y(p[1]) - 16 * dy / d, txt = names[i] + suffix + (withCoords ? plain(pt(p)) : '');
        var anchor = dx / d > 0.35 ? 'start' : dx / d < -0.35 ? 'end' : 'middle';
        if (withCoords) {   // a coordinate label sits above the point (below it under the x-axis), clear of the tick numbers
          var hw = txt.length * 4.2; anchor = 'middle'; lx = Math.max(hw + 4, Math.min(S - hw - 4, X(p[0])));
          ly = Y(p[1]) + (p[1] < 0 ? 18 : -14);
        }
        svg.appendChild(sv('text', { 'class': 'gt-lab ' + labCls, x: Math.max(4, Math.min(S - 4, lx)), y: Math.max(10, Math.min(S - 10, ly)), 'text-anchor': anchor }, txt));
      });
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var i, img = image(), op = cfg.img ? null : (img ? st.op : null);
      for (i = -R; i <= R; i++) { svg.appendChild(sv('line', { 'class': 'gt-gl', x1: X(i), y1: Y(-R), x2: X(i), y2: Y(R) })); svg.appendChild(sv('line', { 'class': 'gt-gl', x1: X(-R), y1: Y(i), x2: X(R), y2: Y(i) })); }
      svg.appendChild(sv('line', { 'class': 'gt-ax' + (op === 'rx' ? ' mir' : ''), x1: X(-R), y1: Y(0), x2: X(R), y2: Y(0) }));
      svg.appendChild(sv('line', { 'class': 'gt-ax' + (op === 'ry' ? ' mir' : ''), x1: X(0), y1: Y(-R), x2: X(0), y2: Y(R) }));
      svg.appendChild(sv('text', { 'class': 'gt-axl', x: X(R) - 4, y: Y(0) - 8, 'text-anchor': 'end' }, 'x'));
      svg.appendChild(sv('text', { 'class': 'gt-axl', x: X(0) + 8, y: Y(R) + 14 }, 'y'));
      for (i = -R; i <= R; i++) if (i && i % 2 === 0) { svg.appendChild(sv('text', { 'class': 'gt-tn', x: X(i), y: Y(0) + 15 }, fm(i))); svg.appendChild(sv('text', { 'class': 'gt-tn', x: X(0) - 12, y: Y(i) + 4 }, fm(i))); }
      if (img && op === 'dil') pre.forEach(function (p, j) { var q = img[j], far = Math.abs(q[0]) + Math.abs(q[1]) > Math.abs(p[0]) + Math.abs(p[1]) ? q : p; svg.appendChild(sv('line', { 'class': 'gt-ray', x1: X(0), y1: Y(0), x2: X(far[0]), y2: Y(far[1]) })); });
      if (img && (op === 'r90' || op === 'r270' || op === 'r180')) {   // a turning arrow about the origin
        var a0 = Math.atan2(pre[0][1], pre[0][0]), sw = op === 'r90' ? 90 : op === 'r270' ? -90 : 180, rr = 34, a1 = a0 + sw * DEG;
        var p0 = [X(0) + rr * Math.cos(a0), Y(0) - rr * Math.sin(a0)], p1 = [X(0) + rr * Math.cos(a1), Y(0) - rr * Math.sin(a1)];
        svg.appendChild(sv('path', { 'class': 'gt-arc', d: 'M' + p0[0] + ' ' + p0[1] + ' A' + rr + ' ' + rr + ' 0 ' + (Math.abs(sw) > 179 ? 1 : 0) + ' ' + (sw > 0 ? 0 : 1) + ' ' + p1[0] + ' ' + p1[1] }));
        var tg = a1 + (sw > 0 ? 1 : -1) * Math.PI / 2, L = 9; // arrowhead along the tangent
        var tx = Math.cos(tg), ty = -Math.sin(tg);
        svg.appendChild(sv('polygon', { 'class': 'gt-arh', points: [p1[0] + tx * L, p1[1] + ty * L, p1[0] - ty * 5, p1[1] + tx * 5, p1[0] + ty * 5, p1[1] - tx * 5].join(',') }));
      }
      shape(pre, 'gt-pre', 'gt-dp', 'p', '', !!cfg.coords);
      if (img) shape(img, 'gt-img', 'gt-di', 'i', '′', false);
      var desc = 'Coordinate plane. Figure ' + names.slice(0, pre.length).join('') + (cfg.coords ? ' at ' + pre.map(function (p, j) { return names[j] + plain(pt(p)).replace(/−/g, 'minus '); }).join(', ') : '') + '.';
      if (img && !noRead) desc += ' Image at ' + img.map(function (p, j) { return names[j] + ' prime ' + plain(pt(p)).replace(/−/g, 'minus '); }).join(', ') + '.';
      else if (cfg.img) desc += ' Its image ' + names.slice(0, pre.length).map(function (n) { return n + ' prime'; }).join(', ') + ' is drawn dashed.';
      svg.setAttribute('aria-label', desc + (ops ? ' Use the arrow keys to slide the figure, or the buttons below.' : ''));
      if (btns) [].forEach.call(btns.children, function (b) { b.setAttribute('aria-pressed', b.dataset.op === (st.op === 'dil' ? 'dil' + st.k : st.op) ? 'true' : 'false'); });
      if (noRead) { read.innerHTML = ''; return; }
      if (!st.op) { read.innerHTML = 'Pick a move below, or drag the triangle to slide it.'; return; }
      var nm = st.op === 'tr' ? 'Translation ' + Math.abs(st.dx) + (st.dx < 0 ? ' left' : ' right') + ', ' + Math.abs(st.dy) + (st.dy < 0 ? ' down' : ' up') : st.op === 'dil' ? 'Dilation by ' + kTxt(st.k) + ' from the origin' : RULES[st.op].name.charAt(2).toUpperCase() + RULES[st.op].name.slice(3);
      read.innerHTML = nm + ' · rule ' + ruleH(st) + '<br>' + pre.map(function (p, j) { return '<span class="p">' + names[j] + pt(p) + '</span> → <span class="i">' + names[j] + '′' + pt(img[j]) + '</span>'; }).join(' &nbsp; ');
    }
    function set(o) { if (locked) return; for (var k in o) st[k] = o[k]; st.dx = Math.max(-8, Math.min(8, st.dx)); st.dy = Math.max(-8, Math.min(8, st.dy)); draw(); }
    // drag to slide: the move becomes a translation, snapped to whole units
    var drag = null;
    function g(e) { var r = svg.getBoundingClientRect(), s = S / r.width; return [Math.round(((e.clientX - r.left) * s - PAD) / C - R), Math.round(R - ((e.clientY - r.top) * s - PAD) / C)]; }
    svg.addEventListener('pointerdown', function (e) { if (!ops || locked) return; if (st.op !== 'tr') set({ op: 'tr', dx: 0, dy: 0 }); drag = { g: g(e), dx: st.dx, dy: st.dy }; try { svg.setPointerCapture(e.pointerId); } catch (er) { } e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) { if (!drag) return; var q = g(e); set({ dx: drag.dx + q[0] - drag.g[0], dy: drag.dy + q[1] - drag.g[1] }); });
    svg.addEventListener('pointerup', function () { drag = null; });
    svg.addEventListener('keydown', function (e) {
      if (!ops || locked) return; var d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return;
      e.preventDefault(); if (st.op !== 'tr') { st.op = 'tr'; st.dx = 0; st.dy = 0; } set({ dx: st.dx + d[0], dy: st.dy + d[1] });
    });
    var btns = null;
    var node = document.createElement('div'); node.className = 'gt-manip'; node.appendChild(svg); node.appendChild(read);
    if (ops) {
      btns = document.createElement('div'); btns.className = 'gt-btns';
      [['Reflect: x-axis', 'rx'], ['Reflect: y-axis', 'ry'], ['Rotate 90° ↺', 'r90'], ['Rotate 90° ↻', 'r270'], ['Rotate 180°', 'r180'], ['Dilate × 2', 'dil2'], ['Dilate × ½', 'dil0.5'], ['Reset', '']].forEach(function (b) {
        var e = document.createElement('button'); e.type = 'button'; e.className = 'btn small'; e.textContent = b[0]; e.dataset.op = b[1];
        e.onclick = function () { if (!b[1]) set({ op: null, dx: 0, dy: 0 }); else if (b[1].indexOf('dil') === 0) set({ op: 'dil', k: +b[1].slice(3) }); else set({ op: b[1] }); };
        btns.appendChild(e);
      });
      node.appendChild(btns);
      var tip = document.createElement('div'); tip.className = 'gt-tip'; tip.textContent = 'Drag the triangle to slide it (or click the plane and use the arrow keys). The buttons flip, turn and stretch it about the origin.'; node.appendChild(tip);
    }
    draw();
    return { node: node, get: function () { return { op: st.op, dx: st.dx, dy: st.dy, k: st.k }; }, set: set, lock: function () { locked = true; if (btns) [].forEach.call(btns.children, function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): one translation or reflection of a triangle. level 2 (Developed): reflect then translate a
     point; rotate or dilate another point. level 3 (Deep, stretch): find the rule that maps one figure to another. */
  function nz(R, lo, hi) { var n; do { n = R.i(lo, hi); } while (!n); return n; }
  function triangle(R, lim, even) {
    for (var t = 0; t < 200; t++) {
      var ps = [0, 1, 2].map(function () { var x = nz(R, -lim, lim), y = nz(R, -lim, lim); if (even) { x = 2 * Math.round(x / 2) || 2; y = 2 * Math.round(y / 2) || -2; } return [x, y]; });
      var area = (ps[1][0] - ps[0][0]) * (ps[2][1] - ps[0][1]) - (ps[2][0] - ps[0][0]) * (ps[1][1] - ps[0][1]);
      var okp = ps.every(function (p) { return Math.abs(p[0]) !== Math.abs(p[1]); });
      var apart = Math.abs(ps[0][0] - ps[1][0]) + Math.abs(ps[0][1] - ps[1][1]) >= 2 && Math.abs(ps[1][0] - ps[2][0]) + Math.abs(ps[1][1] - ps[2][1]) >= 2 && Math.abs(ps[0][0] - ps[2][0]) + Math.abs(ps[0][1] - ps[2][1]) >= 2;
      if (Math.abs(area) >= 6 && okp && apart) return ps;
    }
    return [[1, 2], [4, 1], [2, 5]];
  }
  function point(R, lim) { var x, y; do { x = nz(R, -lim, lim); y = nz(R, -lim, lim); } while (Math.abs(x) === Math.abs(y)); return [x, y]; }
  var AX = { rx: v('x') + '-axis', ry: v('y') + '-axis' };
  function reflDecide(ax, P) {
    return { kind: 'decide', key: 'refl-' + ax, type: 'mc', q: 'What does a reflection across the ' + AX[ax] + ' do to ' + pt(P) + '?',
      choices: ['Change the sign of ' + v('x') + ', keep ' + v('y'), 'Change the sign of ' + v('y') + ', keep ' + v('x'), 'Swap ' + v('x') + ' and ' + v('y'), 'Change both signs'], ans: ax === 'ry' ? 0 : 1,
      trap: [{ choice: ax === 'ry' ? 1 : 0, say: 'That is the other axis. The ' + AX[ax] + ' is the mirror: points flip ' + (ax === 'ry' ? 'left and right, so the across number changes.' : 'up and down, so the up-down number changes.') }, { choice: 2, say: 'Swapping is not a flip across an axis.' }, { choice: 3, say: 'Changing both signs is a 180° turn, not a flip.' }],
      hint: 'Picture the ' + AX[ax] + ' as a mirror. Does the point move across, or up and down?', why: 'Across the ' + AX[ax] + ': ' + ruleH({ op: ax }) + '.' };
  }
  function trDesc(dx, dy) { var a = []; if (dx) a.push(Math.abs(dx) + ' unit' + (Math.abs(dx) > 1 ? 's' : '') + (dx < 0 ? ' left' : ' right')); if (dy) a.push(Math.abs(dy) + ' unit' + (Math.abs(dy) > 1 ? 's' : '') + (dy < 0 ? ' down' : ' up')); return a.join(' and '); }
  function gen(level, R) {
    var t, P, img;
    if (level === 1) {
      var kind = R.pick(['tr', 'tr', 'rx', 'ry']), tri, o, imgs;
      for (t = 0; t < 100; t++) {
        tri = triangle(R, 6);
        o = kind === 'tr' ? { op: 'tr', dx: nz(R, -5, 5), dy: nz(R, -5, 5) } : { op: kind };
        if (o.op === 'tr' && Math.abs(o.dx) === Math.abs(o.dy)) continue;
        imgs = tri.map(function (p) { return apply(o, p); });
        if (imgs.every(onGrid)) break;
      }
      var A = tri[0], B = tri[1], Ai = imgs[0], Bi = imgs[1], steps;
      var q = 'Triangle ABC has vertices A' + pt(A) + ', B' + pt(B) + ' and C' + pt(tri[2]) + '. ' + (kind === 'tr' ? 'It is translated <b>' + trDesc(o.dx, o.dy) + '</b>.' : 'It is reflected across the <b>' + AX[kind] + '</b>.') + ' Find A′ and B′.';
      if (kind === 'tr') {
        var dX = o.dx < 0 ? 'Subtract ' + (-o.dx) + ' from ' + v('x') : 'Add ' + o.dx + ' to ' + v('x'), dY = o.dy < 0 ? 'subtract ' + (-o.dy) + ' from ' + v('y') : 'add ' + o.dy + ' to ' + v('y');
        var wX = o.dx < 0 ? 'Add ' + (-o.dx) + ' to ' + v('x') : 'Subtract ' + o.dx + ' from ' + v('x'), wY = o.dy < 0 ? 'add ' + (-o.dy) + ' to ' + v('y') : 'subtract ' + o.dy + ' from ' + v('y');
        var sX = o.dx < 0 ? 'Subtract ' + (-o.dx) + ' from ' + v('y') : 'Add ' + o.dx + ' to ' + v('y'), sY = o.dy < 0 ? 'subtract ' + (-o.dy) + ' from ' + v('x') : 'add ' + o.dy + ' to ' + v('x');
        steps = [
          { kind: 'decide', key: 'tr-how', type: 'mc', q: 'How does "' + trDesc(o.dx, o.dy) + '" change each point?', choices: [dX + ', ' + dY, wX + ', ' + wY, sX + ', ' + sY], ans: 0,
            trap: [{ choice: 1, say: 'Check the directions: right and up are positive, left and down are negative.' }, { choice: 2, say: 'Left and right change ' + v('x') + '; up and down change ' + v('y') + '.' }],
            hint: 'Left and right move along the ' + v('x') + '-axis. Which way is negative?', why: 'The rule is ' + ruleH(o) + '.' },
          { kind: 'do', type: 'num', final: 1, lab: 'A′ (x, y) =', q: 'Where does A' + pt(A) + ' go? A′ = ?', ans: Ai.slice(), hint: 'Do the across change to ' + v('x') + ' and the up-down change to ' + v('y') + '.',
            why: eq('A′ = (' + fm(A[0]) + (o.dx < 0 ? ' − ' + (-o.dx) : ' + ' + o.dx) + ', ' + fm(A[1]) + (o.dy < 0 ? ' − ' + (-o.dy) : ' + ' + o.dy) + ')') + eq('A′ = ' + pt(Ai)),
            trap: [{ v: [A[0] - o.dx, A[1] - o.dy], say: 'That moves the wrong way. Right and up add; left and down subtract.' }, { v: [A[0] + o.dy, A[1] + o.dx], say: 'The across change goes with ' + v('x') + ', the up-down change with ' + v('y') + '.' }] },
          { kind: 'do', type: 'num', final: 1, lab: 'B′ (x, y) =', q: 'Same move for B' + pt(B) + '. B′ = ?', ans: Bi.slice(), hint: 'Every point slides the same amount.',
            why: eq('B′ = (' + fm(B[0]) + (o.dx < 0 ? ' − ' + (-o.dx) : ' + ' + o.dx) + ', ' + fm(B[1]) + (o.dy < 0 ? ' − ' + (-o.dy) : ' + ' + o.dy) + ')') + eq('B′ = ' + pt(Bi)) + 'A translation slides every point the same way, so A′B′C′ is the same size and shape.',
            trap: { v: [B[0] - o.dx, B[1] - o.dy], say: 'That moves the wrong way. Right and up add; left and down subtract.' } }
        ];
      } else {
        var wr = kind === 'rx' ? RULES.ry : RULES.rx;
        steps = [reflDecide(kind, A),
          { kind: 'do', type: 'num', final: 1, lab: 'A′ (x, y) =', q: 'Where does A' + pt(A) + ' go? A′ = ?', ans: Ai.slice(), hint: 'Only one sign changes.', why: eq('A' + pt(A) + ' → A′' + pt(Ai)), trap: { v: wr.f(A), say: 'That is a flip across the other axis. Check which coordinate the ' + AX[kind] + ' changes.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'B′ (x, y) =', q: 'Same move for B' + pt(B) + '. B′ = ?', ans: Bi.slice(), hint: 'Use the same rule: ' + ruleH(o) + '.', why: eq('B' + pt(B) + ' → B′' + pt(Bi)) + 'Each image point is the same distance from the mirror as the original, on the other side.', trap: { v: wr.f(B), say: 'That is a flip across the other axis.' } }
        ];
      }
      return { q: q, fig: { manip: { pts: tri, noRead: true } }, steps: steps,
        verify: function () { return [A, B].every(function (p, j) { return same(geo(o, p), [Ai, Bi][j]); }) && onGrid(Ai) && onGrid(Bi); } };
    }
    if (level === 2) {
      // part 1: reflect P, then translate it; part 2: rotate or dilate Q
      var ax = R.pick(['rx', 'ry']), dir = R.pick(['up', 'down', 'left', 'right']), n, P1, P2, Q, mv, Qi;
      for (t = 0; t < 200; t++) {
        P = point(R, 6); n = R.i(2, 6); P1 = RULES[ax].f(P);
        P2 = [P1[0] + (dir === 'right' ? n : dir === 'left' ? -n : 0), P1[1] + (dir === 'up' ? n : dir === 'down' ? -n : 0)];
        if (onGrid(P2) && P2[0] !== 0 && P2[1] !== 0) break;
      }
      var tv = { op: 'tr', dx: P2[0] - P1[0], dy: P2[1] - P1[1] }, horiz = dir === 'left' || dir === 'right';
      var m2 = R.pick(['r90', 'r90', 'r270', 'r180', 'dil']);
      var far = function (q) { return Math.abs(q[1] - P[1]) >= 3 || Math.abs(q[0] - P[0]) >= 6; };   // the two labels must not overlap
      if (m2 === 'dil') { mv = { op: 'dil', k: R.pick([2, 2, 3, 0.5]) }; var lim = mv.k === 3 ? 2 : mv.k === 2 ? 4 : 7; t = 0; do { Q = point(R, lim); t++; } while (((mv.k === 0.5 && (Q[0] % 2 || Q[1] % 2)) || !far(Q)) && t < 300); }
      else { mv = { op: m2 }; t = 0; do { Q = point(R, 7); t++; } while (!far(Q) && t < 300); }
      Qi = apply(mv, Q);
      var rotCh = { r90: ['r90', 'sw', 'r270', 'r180'], r270: ['r270', 'sw', 'r90', 'r180'], r180: ['r180', 'sw', 'r90', 'rx'] }, chs, trs = [];
      if (m2 === 'dil') {
        chs = [ruleH(mv), ruleH({ op: 'dadd', k: mv.k }), ruleH({ op: 'dx', k: mv.k })];
        trs = [{ choice: 1, say: 'A dilation multiplies by the scale factor; it does not add it.' }, { choice: 2, say: 'A dilation from the origin multiplies <i>both</i> coordinates.' }];
      } else {
        chs = rotCh[m2].map(function (c) { return ruleH({ op: c }); });
        trs = [{ choice: 1, say: 'Just swapping is a reflection across the line ' + v('y') + ' = ' + v('x') + ', not a rotation: one sign must change too.' }, { choice: 2, say: m2 === 'r180' ? 'That is only a quarter turn. 180° is a half turn.' : 'That turns the other way.' }, { choice: 3, say: m2 === 'r180' ? 'That is a flip across the ' + v('x') + '-axis.' : 'Changing both signs is a half turn, 180°.' }];
      }
      var mvName = m2 === 'dil' ? 'a dilation by a scale factor of ' + kTxt(mv.k) + ' about the origin' : RULES[m2].name;
      var wrongQ = m2 === 'dil' ? [Q[0] + mv.k, Q[1] + mv.k] : [Q[1], Q[0]];
      var dirSay = { up: 'add ' + n + ' to ' + v('y'), down: 'subtract ' + n + ' from ' + v('y'), right: 'add ' + n + ' to ' + v('x'), left: 'subtract ' + n + ' from ' + v('x') };
      var dirWrongC = { up: 'add ' + n + ' to ' + v('x'), down: 'subtract ' + n + ' from ' + v('x'), right: 'add ' + n + ' to ' + v('y'), left: 'subtract ' + n + ' from ' + v('y') };
      var dirWrongS = { up: 'subtract ' + n + ' from ' + v('y'), down: 'add ' + n + ' to ' + v('y'), right: 'subtract ' + n + ' from ' + v('x'), left: 'add ' + n + ' to ' + v('x') };
      var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
      var wrongP2 = horiz ? [P1[0], P1[1] + tv.dx] : [P1[0] + tv.dy, P1[1]];
      return {
        q: 'Reflect <b>P' + pt(P) + '</b> across the <b>' + AX[ax] + '</b> to get P′, then translate P′ <b>' + n + ' units ' + dir + '</b> to get P″. Then find the image Q′ of <b>Q' + pt(Q) + '</b> under ' + mvName + '.',
        fig: { manip: { pts: [P, Q], names: ['P', 'Q'], loose: true, coords: true, noRead: true } },
        steps: [
          reflDecide(ax, P),
          { kind: 'do', type: 'num', lab: 'P′ (x, y) =', q: 'Reflect P' + pt(P) + ' across the ' + AX[ax] + '. P′ = ?', ans: P1.slice(), hint: 'Only one sign changes.', why: eq('P' + pt(P) + ' → P′' + pt(P1)),
            trap: { v: RULES[ax === 'rx' ? 'ry' : 'rx'].f(P), say: 'That is a flip across the other axis. Across the ' + AX[ax] + ', ' + (ax === 'rx' ? v('y') : v('x')) + ' changes sign.' } },
          { kind: 'decide', key: 'tr-dir', type: 'mc', q: 'Now translate P′ ' + n + ' units ' + dir + '. What do you do?', choices: [cap(dirSay[dir]), cap(dirWrongC[dir]), cap(dirWrongS[dir])], ans: 0,
            trap: [{ choice: 1, say: 'Up and down change ' + v('y') + '; left and right change ' + v('x') + '.' }, { choice: 2, say: 'Check the direction: up and right add, down and left subtract.' }],
            hint: 'Which axis does "' + dir + '" move along?', why: 'Translate ' + dir + ': ' + ruleH(tv) + '.' },
          { kind: 'do', type: 'num', final: 1, lab: 'P″ (x, y) =', q: 'P″ = ?', ans: P2.slice(), hint: 'Start from P′' + pt(P1) + ', not from P.',
            why: eq('P″ = ' + pt(P2)) + 'From P′' + pt(P1) + ', ' + dirSay[dir] + '.',
            trap: [{ v: [apply(tv, P)[0], apply(tv, P)[1]].filter(function (x, j) { return x !== P2[j]; }), say: 'Translate P′, the reflected point, not the original P.' }, { v: wrongP2.filter(function (x, j) { return x !== P2[j]; }), say: (horiz ? 'Left and right change ' + v('x') : 'Up and down change ' + v('y')) + '.' }] },
          { kind: 'decide', key: m2 === 'dil' ? 'dil-rule' : 'rot-' + m2, type: 'mc', q: 'Which rule gives ' + mvName + '?', choices: chs, ans: 0, trap: trs,
            hint: m2 === 'dil' ? 'Scale factor ' + kTxt(mv.k) + ' means every distance from the origin is ' + (mv.k === 0.5 ? 'halved' : 'multiplied by ' + mv.k) + '.' : m2 === 'r180' ? 'A half turn sends a point to the opposite side of the origin.' : 'Try it on (1, 0): a quarter turn ' + (m2 === 'r90' ? 'counterclockwise' : 'clockwise') + ' sends it to ' + (m2 === 'r90' ? '(0, 1)' : '(0, −1)') + '.',
            why: 'The rule is ' + ruleH(mv) + '.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Q′ (x, y) =', q: 'Use the rule on Q' + pt(Q) + '. Q′ = ?', ans: Qi.slice(), hint: m2 === 'dil' ? 'Multiply each coordinate.' : 'Put ' + v('x') + ' = ' + fm(Q[0]) + ' and ' + v('y') + ' = ' + fm(Q[1]) + ' into the rule, then tidy the signs.',
            why: (m2 === 'dil' ? eq('Q′ = (' + kTxt(mv.k) + ' × ' + (Q[0] < 0 ? '(' + fm(Q[0]) + ')' : fm(Q[0])) + ', ' + kTxt(mv.k) + ' × ' + (Q[1] < 0 ? '(' + fm(Q[1]) + ')' : fm(Q[1])) + ')') : '') + eq('Q′ = ' + pt(Qi)) + (m2 === 'dil' ? '' : 'Check: Q and Q′ are the same distance from the origin.'),
            trap: { v: wrongQ.filter(function (x, j) { return x !== Qi[j]; }), say: m2 === 'dil' ? 'A dilation multiplies by the scale factor; it does not add it.' : 'Just swapping the numbers is not a rotation: check the signs with the rule.' } }
        ],
        verify: function () { return far(Q) && same(geo({ op: ax }, P), P1) && same(geo(tv, P1), P2) && same(geo(mv, Q), Qi) && onGrid(Qi) && onGrid(P2); }
      };
    }
    // level 3: name the transformation and its rule from a figure and its image
    var kind3 = R.pick(['tr', 'rx', 'ry', 'r90', 'r270', 'r180', 'dil']), o3, tri3, im3;
    for (t = 0; t < 300; t++) {
      if (kind3 === 'dil') { o3 = { op: 'dil', k: R.pick([2, 0.5]) }; tri3 = triangle(R, o3.k === 2 ? 4 : 6, o3.k === 0.5); }
      else if (kind3 === 'tr') { do { o3 = { op: 'tr', dx: nz(R, -6, 6), dy: nz(R, -6, 6) }; } while (Math.abs(o3.dx) === Math.abs(o3.dy)); tri3 = triangle(R, 5); }
      else { o3 = { op: kind3 }; tri3 = triangle(R, 6); }
      im3 = tri3.map(function (p) { return apply(o3, p); });
      if (!im3.every(onGrid)) continue;
      // the figure and its image must not overlap at a vertex (that would hide labels)
      if (tri3.some(function (p) { return im3.some(function (q) { return same(p, q); }); })) continue;
      break;
    }
    var KINDS = ['Translation', 'Reflection', 'Rotation', 'Dilation'], kAns = { tr: 0, rx: 1, ry: 1, r90: 2, r270: 2, r180: 2, dil: 3 }[kind3];
    var cand;
    if (kind3 === 'tr') cand = [o3, { op: 'tr', dx: -o3.dx, dy: -o3.dy }, { op: 'tr', dx: o3.dy, dy: o3.dx }, { op: 'tr', dx: o3.dx, dy: -o3.dy }];
    else if (kind3 === 'rx' || kind3 === 'ry') cand = [o3, { op: kind3 === 'rx' ? 'ry' : 'rx' }, { op: 'sw' }, { op: 'r180' }];
    else if (kind3 === 'dil') cand = [o3, { op: 'dadd', k: o3.k === 2 ? 2 : -2 }, { op: 'dil', k: o3.k === 2 ? 0.5 : 2 }, { op: 'dx', k: o3.k }];
    else cand = [o3].concat(['r90', 'r270', 'r180', 'sw'].filter(function (c) { return c !== kind3; }).map(function (c) { return { op: c }; }));
    // shuffle the rule choices
    var order = cand.map(function (c, j) { return j; }); for (var s = order.length - 1; s > 0; s--) { var r = R.i(0, s), tmp = order[s]; order[s] = order[r]; order[r] = tmp; }
    var shuffled = order.map(function (j) { return cand[j]; }), ruleAns = order.indexOf(0);
    var orient = function (ps) { return Math.sign((ps[1][0] - ps[0][0]) * (ps[2][1] - ps[0][1]) - (ps[2][0] - ps[0][0]) * (ps[1][1] - ps[0][1])); };
    var flipped = orient(tri3) !== orient(im3);
    var ruleTraps = shuffled.map(function (c, j) {
      if (j === ruleAns) return null;
      var wrongAt = -1; for (var k = 0; k < 3; k++) if (!same(apply(c, tri3[k]), im3[k])) { wrongAt = k; break; }
      var nm = ['A', 'B', 'C'][wrongAt];
      return { choice: j, say: 'Test it on ' + nm + pt(tri3[wrongAt]) + ': that rule gives ' + pt(apply(c, tri3[wrongAt])) + ', not ' + nm + '′' + pt(im3[wrongAt]) + '.' };
    }).filter(Boolean);
    var kindWhy = kind3 === 'tr' ? 'Same size, same way round, nothing turned: every point slid the same amount. A translation.'
      : kind3 === 'dil' ? 'Same shape but a different size: a dilation.'
      : flipped ? 'Same size, but the order A → B → C now goes the other way around: the figure was flipped. A reflection.'
      : 'Same size, the order A → B → C goes the same way around, but the figure is turned: a rotation.';
    var kindTraps = [0, 1, 2, 3].filter(function (j) { return j !== kAns; }).map(function (j) {
      return { choice: j, say: j === 3 ? 'Compare side lengths: the image is the same size, so it is not a dilation.' : j === 0 ? 'The image is ' + (kind3 === 'dil' ? 'a different size' : 'turned or flipped') + ', not just slid.' : j === 1 ? (kind3 === 'dil' ? 'The image is a different size, so it is not a reflection.' : 'Go around A → B → C in both figures: a reflection reverses the direction. Here it does not.') : (kind3 === 'dil' ? 'The image is a different size, so it is not a rotation.' : 'Go around A → B → C in both figures: a rotation keeps the direction. Here it is reversed.') };
    });
    return {
      q: 'Triangle ABC has A' + pt(tri3[0]) + ', B' + pt(tri3[1]) + ', C' + pt(tri3[2]) + '. Its image is A′' + pt(im3[0]) + ', B′' + pt(im3[1]) + ', C′' + pt(im3[2]) + '. Name the transformation and the rule that maps ABC to A′B′C′.',
      fig: { manip: { pts: tri3, img: im3, noRead: true } },
      steps: [
        { kind: 'decide', key: 'kind-how', type: 'mc', q: 'How can you tell which kind of transformation it is?', choices: ['Compare the size, then whether the figure is slid, flipped or turned', 'Look only at where A ended up', 'Count how far C moved'], ans: 0,
          trap: [{ choice: 1, say: 'One point can fit many moves. Look at the whole figure.' }, { choice: 2, say: 'One point can fit many moves. Look at the whole figure.' }], hint: 'Is the image the same size? Then go around A → B → C in each figure.', why: 'Size first (dilation or not), then flip (the order around reverses) or turn.' },
        { kind: 'do', type: 'mc', final: 1, q: 'Which kind of transformation is it?', choices: KINDS.slice(), ans: kAns, trap: kindTraps, hint: 'Same size? Same direction around A → B → C?', why: kindWhy },
        { kind: 'decide', key: 'rule-test', type: 'mc', q: 'How do you check a rule?', choices: ['Use it on every vertex and see that you get A′, B′ and C′', 'Check that it works for A only', 'Check that the image looks the same size'], ans: 0,
          trap: [{ choice: 1, say: 'A wrong rule can still work for one point by luck. Test all three.' }, { choice: 2, say: 'Looks are not enough: test the coordinates.' }], hint: 'A rule has to work for every point of the figure.', why: 'Test the rule on all three vertices.' },
        { kind: 'do', type: 'mc', final: 1, q: 'Which rule maps ABC to A′B′C′?', choices: shuffled.map(ruleH), ans: ruleAns, trap: ruleTraps, hint: 'Try each rule on A' + pt(tri3[0]) + ' first, then on B.',
          why: eq(ruleH(o3)) + 'Check: A' + pt(tri3[0]) + ' → ' + pt(im3[0]) + ', B' + pt(tri3[1]) + ' → ' + pt(im3[1]) + ', C' + pt(tri3[2]) + ' → ' + pt(im3[2]) + ' ✓' }
      ],
      verify: function () {
        var good = tri3.every(function (p, k) { return same(geo(o3, p), im3[k]); });
        var uniq = shuffled.filter(function (c) { return tri3.every(function (p, k) { return same(apply(c, p), im3[k]); }); }).length === 1;
        var distinct = new Set(shuffled.map(ruleH)).size === 4;
        return good && uniq && distinct && im3.every(onGrid) && ruleTraps.length === 3;
      }
    };
  }

  SK[ID] = {
    id: ID, area: 'G', name: 'Transformations', full: 'Translations, reflections, rotations and dilations on the coordinate plane',
    manip: manip, gen: gen,
    hook: {
      q: 'Triangle ABC moved to the dashed triangle A′B′C′. How did it move?',
      fig: { manip: { pts: [[2, 1], [6, 2], [3, 5]], img: [[-2, -1], [-6, -2], [-3, -5]], noRead: true } },
      choices: ['It slid down and left', 'It flipped across the y-axis', 'It turned 180° about the origin'], ans: 2,
      after: 'It turned halfway around the origin: A(2, 1) went to A′(−2, −1), so both signs changed. Every move on the plane has a rule like that. Here is how to find each one.'
    },
    notes: [
      { text: 'A <b>translation</b> slides every point the same distance in the same direction. Drag the triangle (or click the plane and use the arrow keys) to slide it <b>3 right and 2 down</b>.',
        manip: { pts: [[1, 4], [4, 4], [1, 6]], ops: true },
        blank: { type: 'manip', check: function (s) { return s.op === 'tr' && s.dx === 3 && s.dy === -2; }, ans: '3 right, 2 down', fill: function (m) { m.set({ op: 'tr', dx: 3, dy: -2 }); }, no: 'Slide until the readout says "Translation 3 right, 2 down".' },
        keep: '<b>Translation</b>: slide. 3 right and 2 down is ' + ruleH({ op: 'tr', dx: 3, dy: -2 }) + '.' },
      { text: 'Right and up add; left and down subtract. Translate A(1, 4) 3 right and 2 down.',
        blank: { type: 'type', text: 'A′ = ({{0}}, {{1}})', ans: [4, 2], no: 'Add 3 to the ' + v('x') + '-coordinate and subtract 2 from the ' + v('y') + '-coordinate.' },
        keep: 'A(1, 4) slid 3 right, 2 down: A′({{0}}, {{1}}).' },
      { text: 'A <b>reflection</b> flips a figure across a mirror line. Press <b>Reflect: x-axis</b>, then compare each vertex with its image.',
        manip: { pts: [[1, 2], [5, 3], [2, 6]], ops: true },
        blank: { type: 'choose', choices: ['The ' + v('y') + '-coordinate changes sign: ' + ruleH({ op: 'rx' }), 'The ' + v('x') + '-coordinate changes sign: ' + ruleH({ op: 'ry' }), 'The coordinates swap: ' + ruleH({ op: 'sw' })], ans: 0, no: 'The ' + v('x') + '-axis is the mirror, so points flip up and down: only the up-down number changes.' },
        keep: 'Across the ' + v('x') + '-axis: ' + ruleH({ op: 'rx' }) + '. Across the ' + v('y') + '-axis: ' + ruleH({ op: 'ry' }) + '.' },
      { text: 'Ana reflects (3, −2) across the <b>' + v('y') + '-axis</b> and writes (3, 2). Is she right?',
        blank: { type: 'choose', choices: ['Yes', 'No: she flipped across the ' + v('x') + '-axis. Across the ' + v('y') + '-axis it is (−3, −2)'], ans: 1, no: 'Across the ' + v('y') + '-axis, points flip left and right: the ' + v('x') + '-coordinate changes sign.' },
        keep: 'Trap: reflecting across the wrong axis. ' + v('y') + '-axis mirror: change the sign of ' + v('x') + '.' },
      { text: 'A <b>rotation</b> turns a figure about a point, here the origin. Press <b>Rotate 90° ↺</b> (counterclockwise) and compare A(1, 2) with A′.',
        manip: { pts: [[1, 2], [5, 3], [2, 6]], ops: true },
        blank: { type: 'choose', choices: [ruleH({ op: 'r90' }), ruleH({ op: 'sw' }), ruleH({ op: 'r270' })], ans: 0, no: 'A(1, 2) goes to A′(−2, 1): the coordinates swap AND the new first one is negative.' },
        keep: '90° counterclockwise: ' + ruleH({ op: 'r90' }) + '. 90° clockwise: ' + ruleH({ op: 'r270' }) + '.' },
      { text: 'Ben rotates (2, 5) by 90° counterclockwise and writes (5, 2). What went wrong?',
        blank: { type: 'choose', choices: ['He only swapped. The rule is (−' + v('y') + ', ' + v('x') + '), so it is (−5, 2)', 'Nothing: (5, 2) is right', 'He should have changed both signs: (−2, −5)'], ans: 0, no: 'A swap alone is a flip across the line ' + v('y') + ' = ' + v('x') + '. A quarter turn also changes a sign.' },
        keep: 'Trap: a rotation is not just a swap. (2, 5) turned 90° counterclockwise is (−5, 2).' },
      { text: 'A 180° turn changes both signs: ' + ruleH({ op: 'r180' }) + '. Rotate (−3, 4) by 180° about the origin.',
        blank: { type: 'type', text: '({{0}}, {{1}})', ans: [3, -4], no: 'Change the sign of both coordinates.' },
        keep: '180°: ' + ruleH({ op: 'r180' }) + '. (−3, 4) → ({{0}}, {{1}}).' },
      { text: 'A <b>dilation</b> from the origin multiplies every coordinate by the scale factor. Press <b>Dilate × 2</b> and watch each vertex move out along its ray from the origin.',
        manip: { pts: [[1, 1], [3, 1], [1, 3]], ops: true },
        blank: { type: 'type', text: 'Dilate (3, −1) by 2: ({{0}}, {{1}})', ans: [6, -2], no: 'Multiply each coordinate by 2. Do not add 2.' },
        keep: '<b>Dilation</b> by ' + v('k') + ': ' + XY + ' → (' + v('k') + v('x') + ', ' + v('k') + v('y') + '). Multiply, never add. (3, −1) → ({{0}}, {{1}}).' },
      { text: 'Translations, reflections and rotations keep size and shape, so the image is <b>congruent</b>. Which move changes the size?',
        blank: { type: 'choose', choices: ['A dilation', 'A rotation', 'A reflection'], ans: 0, no: 'Slides, flips and turns only move a figure. Only one move stretches or shrinks it.' },
        keep: 'Slides, flips and turns give a congruent image (≅). A dilation gives a similar image (∼): same shape, new size.' }
    ],
    example: {
      q: 'Reflect <b>P(4, −3)</b> across the <b>' + v('y') + '-axis</b>, then translate the image <b>2 units up</b>. Then rotate <b>Q(−1, 6)</b> by 90° counterclockwise about the origin.',
      fig: { manip: { pts: [[4, -3], [-1, 6]], names: ['P', 'Q'], loose: true, coords: true, noRead: true } },
      steps: [
        { type: 'mc', q: 'Across the y-axis, which coordinate changes sign?', choices: ['The ' + v('x') + '-coordinate', 'The ' + v('y') + '-coordinate', 'Both'], ans: 0 },
        { type: 'num', lab: 'P′ (x, y) =', q: 'P′ = ?', ans: [-4, -3] },
        { type: 'num', lab: 'P″ (x, y) =', q: 'Translate P′ 2 units up. P″ = ?', ans: [-4, -1] },
        { type: 'mc', q: 'Which rule turns a point 90° counterclockwise?', choices: [ruleH({ op: 'r90' }), ruleH({ op: 'sw' }), ruleH({ op: 'r270' })], ans: 0 },
        { type: 'num', lab: 'Q′ (x, y) =', q: 'Q′ = ?', ans: [-6, -1] }
      ],
      whys: ['The ' + v('y') + '-axis is the mirror, so P flips left to right: ' + ruleH({ op: 'ry' }) + '.', '', '', 'A quarter turn counterclockwise: swap, then make the new first coordinate the opposite.', '']
    },
    summaryTitle: 'Transformations'
  };
  (function () {
    var w = SK[ID].example.whys;
    w[1] = eq('P(4, −3) → P′(−4, −3)');
    w[2] = eq('P″ = (−4, −3 + 2)') + eq('P″ = (−4, −1)') + 'Up changes ' + v('y') + ' only.';
    w[4] = eq('Q′ = (−6, −1)') + 'With ' + v('x') + ' = −1 and ' + v('y') + ' = 6, (−' + v('y') + ', ' + v('x') + ') is (−6, −1). Check: a swap alone, (6, −1), would be wrong.';
  })();
})();
