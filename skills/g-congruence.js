/* Skill: Congruence and similarity through sequences of transformations (g-congruence).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a "map it" plane. A triangle ABC and a
   dashed image A′B′C′ are drawn; the student slides (drag, arrow keys or buttons), reflects, rotates and dilates ABC
   until it lands on the image, and the sequence of moves is recorded as they go. Guided practice in decide / do steps,
   then On your own. Every answer is computed with coordinate rules and checked a second way (the same moves done with
   geometry: turns by an angle, flips across a line, side-length ratios). */
(function () {
  'use strict';
  var ID = 'g-congruence';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {};
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return window.SFA_ENGINE ? window.SFA_ENGINE.eq(h) : '<div class="eqln">' + h + '</div>'; };
  var HALF = '<span class="frac"><span>1</span><span>2</span></span>';
  function fm(n) { if (Math.abs(n - Math.round(n)) > 1e-9) { var s = n < 0 ? '−' : '', a = Math.abs(n), w = Math.floor(a); return s + (w ? w : '') + HALF; } return n < 0 ? '−' + (-n) : String(n); }
  function plainN(n) { return fm(n).replace(HALF, '½'); }
  var pt = function (p) { return '(' + fm(p[0]) + ', ' + fm(p[1]) + ')'; };
  var DEG = Math.PI / 180;
  var XA = v('x') + '-axis', YA = v('y') + '-axis';

  /* the moves: coordinate rules, and the same moves by geometry (an independent check) */
  function apply(o, p) {
    switch (o.op) {
      case 'tr': return [p[0] + o.dx, p[1] + o.dy];
      case 'rx': return [p[0], -p[1]];
      case 'ry': return [-p[0], p[1]];
      case 'r90': return [-p[1], p[0]];
      case 'r270': return [p[1], -p[0]];
      case 'r180': return [-p[0], -p[1]];
      case 'dil': return [o.k * p[0], o.k * p[1]];
    }
    return p;
  }
  function geo(o, p) {
    function turn(a) { var c = Math.cos(a * DEG), s = Math.sin(a * DEG); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; }
    function flip(a) { var c = Math.cos(2 * a * DEG), s = Math.sin(2 * a * DEG); return [p[0] * c + p[1] * s, p[0] * s - p[1] * c]; }
    var q;
    if (o.op === 'tr') q = [p[0] + o.dx, p[1] + o.dy];
    else if (o.op === 'dil') { var d = Math.hypot(p[0], p[1]), a = Math.atan2(p[1], p[0]); q = [o.k * d * Math.cos(a), o.k * d * Math.sin(a)]; }
    else q = { rx: function () { return flip(0); }, ry: function () { return flip(90); }, r90: function () { return turn(90); }, r270: function () { return turn(-90); }, r180: function () { return turn(180); } }[o.op]();
    return [Math.round(q[0] * 1e6) / 1e6, Math.round(q[1] * 1e6) / 1e6];
  }
  function run(seq, pts, f) { return pts.map(function (p) { return seq.reduce(function (q, o) { return (f || apply)(o, q); }, p); }); }
  function same(P, Q) { return P.length === Q.length && P.every(function (p, i) { return Math.abs(p[0] - Q[i][0]) < 1e-6 && Math.abs(p[1] - Q[i][1]) < 1e-6; }); }
  function trDesc(dx, dy) { var a = []; if (dx) a.push(Math.abs(dx) + ' unit' + (Math.abs(dx) > 1 ? 's' : '') + (dx < 0 ? ' left' : ' right')); if (dy) a.push(Math.abs(dy) + ' unit' + (Math.abs(dy) > 1 ? 's' : '') + (dy < 0 ? ' down' : ' up')); return a.join(' and ') || '0 units'; }
  function kTxt(k) { return k === 0.5 ? HALF : String(k); }
  function opText(o) {
    return { tr: function () { return 'translate ' + trDesc(o.dx, o.dy); }, rx: function () { return 'reflect across the ' + XA; }, ry: function () { return 'reflect across the ' + YA; },
      r90: function () { return 'rotate 90° counterclockwise about the origin'; }, r270: function () { return 'rotate 90° clockwise about the origin'; }, r180: function () { return 'rotate 180° about the origin'; },
      dil: function () { return 'dilate by a scale factor of ' + kTxt(o.k) + ' about the origin'; } }[o.op]();
  }
  function seqText(seq) { var s = seq.map(opText).join(', then '); return s.charAt(0).toUpperCase() + s.slice(1); }
  function orient(P) { return Math.sign((P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (P[1][1] - P[0][1])); }
  function scaleOf(seq) { return seq.reduce(function (k, o) { return o.op === 'dil' ? k * o.k : k; }, 1); }

  var CSS = [
    '.gc-manip{margin:10px 0;max-width:470px}',
    '.gc-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF8EE);border-radius:12px;touch-action:none;-webkit-user-select:none;user-select:none}',
    '.gc-svg:focus{outline:3px solid #C99A1E;outline-offset:2px}',
    '.gc-gl{stroke:#D6CFBB;stroke-width:1}.gc-ax{stroke:#2A2638;stroke-width:2}',
    '.gc-tn{font:600 11px var(--mono,monospace);fill:#5A5468;text-anchor:middle}.gc-axl{font:italic 700 16px "STIX Two Text","Times New Roman",serif;fill:#2A2638}',
    '.gc-pre{fill:#1F5FA8;fill-opacity:.18;stroke:#1F5FA8;stroke-width:3;stroke-linejoin:round}.gc-pre.ghost{fill-opacity:.05;stroke-opacity:.35;stroke-dasharray:3 4}',
    '.gc-cur{fill:#1C7F45;fill-opacity:.22;stroke:#1C7F45;stroke-width:3;stroke-linejoin:round;cursor:move}',
    '.gc-img{fill:#C75F00;fill-opacity:.14;stroke:#B85C00;stroke-width:3;stroke-linejoin:round;stroke-dasharray:7 4}',
    '.gc-img.hit{stroke:#1C7F45;fill:#1C7F45;fill-opacity:.3;stroke-dasharray:none}',
    '.gc-lab{font:700 15px "STIX Two Text","Times New Roman",serif;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px;stroke-linejoin:round;dominant-baseline:central}',
    '.gc-lab.p{fill:#174C88}.gc-lab.c{fill:#145C33}.gc-lab.i{fill:#8F4700}',
    '.gc-read{font-size:15px;margin-top:6px;min-height:1.5em;line-height:1.5;color:var(--ink)}.gc-read .ok{color:#1C7F45;font-weight:700}',
    '.gc-seq{font-size:14px;line-height:1.45;height:5.2em;overflow:auto;margin-top:4px;padding:6px 10px;border:1px solid var(--line,#DCD5C6);border-radius:10px;background:var(--panel,#fff);color:var(--ink)}',
    '.gc-seq ol{margin:0;padding-left:1.3em}.gc-seq .none{color:var(--muted)}',
    '.gc-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
    '.gc-tip{font-size:13px;color:var(--muted);margin-top:4px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the manipulative: map a figure onto its image ----------------
     cfg: { pre (△ABC), target (the image A′B′C′, drawn dashed), ops (move buttons, dragging and keys), dil (also offer
            dilations), seq (moves already done), coords (label the corners with coordinates), still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', R = 8, C = 24, PAD = 30, S = 2 * R * C + 2 * PAD;
    var still = !!cfg.still, noRead = !!cfg.noRead || still, ops = !!cfg.ops && !still, locked = false;
    var pre = cfg.pre || [[-6, 2], [-3, 2], [-5, 5]], tgt = cfg.target || null, names = ['A', 'B', 'C'];
    var st = { seq: (cfg.seq || []).map(function (o) { var c = {}; for (var k in o) c[k] = o[k]; return c; }) };
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'gc-svg', viewBox: '0 0 ' + S + ' ' + S, role: ops ? 'application' : 'img' });
    if (ops) svg.setAttribute('tabindex', '0');
    var read = document.createElement('div'); read.className = 'gc-read'; read.setAttribute('aria-live', 'polite');
    var seqBox = document.createElement('div'); seqBox.className = 'gc-seq';
    function X(x) { return PAD + (x + R) * C; } function Y(y) { return PAD + (R - y) * C; }
    function cur() { return run(st.seq, pre); }
    function hit() { return !!tgt && same(cur(), tgt); }
    function shape(ps, cls, labCls, suffix, withCoords) {
      svg.appendChild(sv('polygon', { 'class': cls, points: ps.map(function (p) { return X(p[0]) + ',' + Y(p[1]); }).join(' ') }));
      if (labCls == null) return;
      var cx = (ps[0][0] + ps[1][0] + ps[2][0]) / 3, cy = (ps[0][1] + ps[1][1] + ps[2][1]) / 3;
      ps.forEach(function (p, i) {
        var dx = p[0] - cx, dy = p[1] - cy, d = Math.hypot(dx, dy) || 1, txt = names[i] + suffix + (withCoords ? '(' + plainN(p[0]) + ', ' + plainN(p[1]) + ')' : '');
        var w = withCoords ? txt.length * 4.2 : 0, lx = X(p[0]) + 15 * dx / d + (withCoords ? (dx > 0 ? w : -w) : 0), ly = Y(p[1]) - 15 * dy / d;
        svg.appendChild(sv('text', { 'class': 'gc-lab ' + labCls, x: Math.max(6 + w, Math.min(S - 6 - w, lx)), y: Math.max(10, Math.min(S - 10, ly)), 'text-anchor': 'middle' }, txt));
      });
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var i;
      for (i = -R; i <= R; i++) { svg.appendChild(sv('line', { 'class': 'gc-gl', x1: X(i), y1: Y(-R), x2: X(i), y2: Y(R) })); svg.appendChild(sv('line', { 'class': 'gc-gl', x1: X(-R), y1: Y(i), x2: X(R), y2: Y(i) })); }
      svg.appendChild(sv('line', { 'class': 'gc-ax', x1: X(-R), y1: Y(0), x2: X(R), y2: Y(0) })); svg.appendChild(sv('line', { 'class': 'gc-ax', x1: X(0), y1: Y(-R), x2: X(0), y2: Y(R) }));
      svg.appendChild(sv('text', { 'class': 'gc-axl', x: X(R) - 4, y: Y(0) - 8, 'text-anchor': 'end' }, 'x')); svg.appendChild(sv('text', { 'class': 'gc-axl', x: X(0) + 8, y: Y(R) + 14 }, 'y'));
      for (i = -R; i <= R; i++) if (i && i % 2 === 0) { svg.appendChild(sv('text', { 'class': 'gc-tn', x: X(i), y: Y(0) + 15 }, fm(i))); svg.appendChild(sv('text', { 'class': 'gc-tn', x: X(0) - 12, y: Y(i) + 4 }, fm(i))); }
      var c = cur(), h = hit(), moved = st.seq.length > 0;
      if (tgt) shape(tgt, 'gc-img' + (h ? ' hit' : ''), 'i', '′', false);
      if (moved) { shape(pre, 'gc-pre ghost', null); shape(c, 'gc-cur', h ? null : 'c', '', false); }
      else shape(pre, 'gc-pre', 'p', '', !!cfg.coords);
      svg.setAttribute('aria-label', 'Coordinate plane. Triangle ABC at ' + c.map(function (p, j) { return names[j] + ' ' + pt(p).replace(/<[^>]+>/g, '').replace(/−/g, 'minus '); }).join(', ') + '.' + (tgt ? ' Its image A prime B prime C prime is drawn dashed.' : '') + (ops ? ' Use the arrow keys to slide ABC, or the buttons below.' : ''));
      if (noRead) { read.innerHTML = ''; return; }
      seqBox.innerHTML = st.seq.length ? '<ol>' + st.seq.map(function (o) { var t = opText(o); return '<li>' + t.charAt(0).toUpperCase() + t.slice(1) + '</li>'; }).join('') + '</ol>' : '<span class="none">Your sequence of moves shows here.</span>';
      seqBox.scrollTop = seqBox.scrollHeight;
      var k = scaleOf(st.seq);
      read.innerHTML = h ? '<span class="ok">✓ △ABC lands exactly on △A′B′C′.</span> ' + (k === 1 ? 'Only slides, flips and turns: the triangles are <b>congruent</b>.' : 'A dilation changed the size: the triangles are <b>similar</b>, not congruent.')
        : 'Now: ' + c.map(function (p, j) { return names[j] + pt(p); }).join(', ');
    }
    function push(o) {
      if (locked) return; var keep = JSON.stringify(st.seq), last = st.seq[st.seq.length - 1];
      if (o.op === 'tr' && last && last.op === 'tr') { last.dx += o.dx; last.dy += o.dy; if (!last.dx && !last.dy) st.seq.pop(); }
      else st.seq.push(o);
      if (cur().some(function (p) { return Math.abs(p[0]) > R || Math.abs(p[1]) > R; })) st.seq = JSON.parse(keep);   // never off the grid
      draw();
    }
    function set(o) { if (locked) return; if (o.seq) st.seq = o.seq.map(function (q) { var c = {}; for (var k in q) c[k] = q[k]; return c; }); draw(); }
    var drag = null;
    function g(e) { var r = svg.getBoundingClientRect(), s = S / r.width; return [Math.round(((e.clientX - r.left) * s - PAD) / C - R), Math.round(R - ((e.clientY - r.top) * s - PAD) / C)]; }
    svg.addEventListener('pointerdown', function (e) { if (!ops || locked) return; drag = g(e); try { svg.setPointerCapture(e.pointerId); } catch (er) { } e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) { if (!drag) return; var q = g(e), dx = q[0] - drag[0], dy = q[1] - drag[1]; if (dx || dy) { push({ op: 'tr', dx: dx, dy: dy }); drag = q; } });
    svg.addEventListener('pointerup', function () { drag = null; });
    svg.addEventListener('keydown', function (e) {
      if (!ops || locked) return; var d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return;
      e.preventDefault(); push({ op: 'tr', dx: d[0], dy: d[1] });
    });
    var node = document.createElement('div'); node.className = 'gc-manip'; node.appendChild(svg); node.appendChild(read);
    var btns = null;
    if (ops) {
      node.appendChild(seqBox);
      btns = document.createElement('div'); btns.className = 'gc-btns';
      var list = [['←', { op: 'tr', dx: -1, dy: 0 }, 'Slide left 1'], ['→', { op: 'tr', dx: 1, dy: 0 }, 'Slide right 1'], ['↑', { op: 'tr', dx: 0, dy: 1 }, 'Slide up 1'], ['↓', { op: 'tr', dx: 0, dy: -1 }, 'Slide down 1'],
        ['Reflect: x-axis', { op: 'rx' }], ['Reflect: y-axis', { op: 'ry' }], ['Rotate 90° ↺', { op: 'r90' }], ['Rotate 90° ↻', { op: 'r270' }], ['Rotate 180°', { op: 'r180' }]];
      if (cfg.dil) list.push(['Dilate × 2', { op: 'dil', k: 2 }], ['Dilate × ½', { op: 'dil', k: 0.5 }]);
      list.push(['↶ Undo', 'undo'], ['Reset', 'reset']);
      list.forEach(function (b) {
        var e = document.createElement('button'); e.type = 'button'; e.className = 'btn small'; e.textContent = b[0]; if (b[2]) e.setAttribute('aria-label', b[2]);
        e.onclick = function () { if (locked) return; if (b[1] === 'undo') { st.seq.pop(); draw(); } else if (b[1] === 'reset') { st.seq = []; draw(); } else { var o = {}; for (var k in b[1]) o[k] = b[1][k]; push(o); } };
        btns.appendChild(e);
      });
      node.appendChild(btns);
      var tip = document.createElement('div'); tip.className = 'gc-tip'; tip.textContent = 'Drag the triangle to slide it (or click the plane and use the arrow keys). Flips, turns' + (cfg.dil ? ' and dilations' : '') + ' are about the axes and the origin.'; node.appendChild(tip);
    }
    draw();
    return { node: node, get: function () { return { match: hit(), seq: st.seq.map(function (o) { return o.op; }), dil: scaleOf(st.seq) !== 1, n: st.seq.length }; }, set: set,
      lock: function () { locked = true; if (btns) [].forEach.call(btns.children, function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): one transformation; name it and say congruent or similar.
     level 2 (Developed): a sequence of two (a flip or turn then a slide, or a dilation then a slide).
     level 3 (Deep, stretch): a dilation then a rotation, with the scale factor and why the figures are similar, not
     congruent. */
  function nz(R, lo, hi) { var n; do { n = R.i(lo, hi); } while (!n); return n; }
  function triangle(R, lim, even) {
    for (var t = 0; t < 300; t++) {
      var ps = [0, 1, 2].map(function () { var x = R.i(-lim, lim), y = R.i(-lim, lim); if (even) { x = 2 * Math.round(x / 2); y = 2 * Math.round(y / 2); } return [x, y]; });
      var area = Math.abs((ps[1][0] - ps[0][0]) * (ps[2][1] - ps[0][1]) - (ps[2][0] - ps[0][0]) * (ps[1][1] - ps[0][1]));
      var L = [[0, 1], [1, 2], [0, 2]].map(function (s) { return Math.pow(ps[s[0]][0] - ps[s[1]][0], 2) + Math.pow(ps[s[0]][1] - ps[s[1]][1], 2); });
      if (area >= (even ? 16 : 5) && L[0] !== L[1] && L[1] !== L[2] && L[0] !== L[2]) return ps;
    }
    return even ? [[2, 2], [6, 2], [2, 6 + 2]] : [[1, 1], [4, 1], [1, 3]];
  }
  var onGrid = function (P) { return P.every(function (p) { return Math.abs(p[0]) <= 8 && Math.abs(p[1]) <= 8; }); };
  var NEAR = { rx: ['ry', 'r180'], ry: ['rx', 'r180'], r90: ['r270', 'r180'], r270: ['r90', 'r180'], r180: ['rx', 'ry', 'r90'] };
  var CONG = ['Congruent', 'Similar, but not congruent', 'Neither congruent nor similar'];
  // the answer, plus wrong sequences that really land somewhere else, shuffled
  function options(R, right, cands, pre, target) {
    var out = [right], texts = [seqText(right)];
    cands.forEach(function (s) { if (out.length >= 4) return; var t = seqText(s); if (texts.indexOf(t) >= 0 || same(run(s, pre), target)) return; out.push(s); texts.push(t); });
    for (var i = out.length - 1; i > 0; i--) { var j = Math.floor(R.f() * (i + 1)), a = out[i]; out[i] = out[j]; out[j] = a; }
    return { seqs: out, choices: out.map(seqText), ans: out.indexOf(right) };
  }
  function lookSteps(pre, target, k) {
    var flipped = orient(pre) !== orient(target);
    return [
      { kind: 'decide', key: 'cong-orient', type: 'mc', q: 'Read the corners A → B → C on each triangle. If the image goes round the other way, what must the sequence include?', choices: ['A reflection', 'A rotation', 'A dilation'], ans: 0, raw: true,
        trap: [{ choice: 1, say: 'A turn keeps the order of the corners going round the same way. Only a flip reverses it.' }, { choice: 2, say: 'A dilation changes the size, not the order of the corners.' }],
        hint: 'Think of a mirror image of your hand: it is the other hand.', why: 'Only a reflection reverses the order of the corners (clockwise ↔ counterclockwise).' },
      { kind: 'do', type: 'mc', q: 'Does A′ → B′ → C′ go round the opposite way from A → B → C?', choices: ['Yes: the image is flipped', 'No: same way round'], ans: flipped ? 0 : 1, raw: true,
        hint: 'Trace A → B → C with your finger. Is it clockwise or counterclockwise? Now trace A′ → B′ → C′.', why: flipped ? 'The order is reversed, so the sequence has a reflection.' : 'Same way round, so there is no reflection (or an even number of them).' },
      { kind: 'decide', key: 'cong-size', type: 'mc', q: 'How do you tell whether a dilation is needed?', choices: ['Compare side lengths: a change in size needs a dilation', 'Check whether the image faces another way', 'Check how far apart the triangles are'], ans: 0, raw: true,
        trap: [{ choice: 1, say: 'Facing another way comes from a flip or a turn. Those keep the size.' }, { choice: 2, say: 'Slides move a figure any distance without changing its size.' }],
        hint: 'Which move changes the size of a figure?', why: 'Slides, flips and turns keep every length. Only a dilation changes the size.' },
      { kind: 'do', type: 'mc', q: 'Compare a side of △ABC with the matching side of △A′B′C′. The image is …', choices: ['the same size', 'twice as big', 'half as big'], ans: k === 1 ? 0 : k === 2 ? 1 : 2, raw: true,
        hint: 'Count the grid squares along a side that lies along a grid line, or compare the widths.', why: k === 1 ? 'Same size: no dilation.' : 'The image is ' + (k === 2 ? 'twice as big' : 'half as big') + ': there is a dilation by ' + kTxt(k) + '.' }
    ];
  }
  function congStep(k, final) {
    return { kind: 'do', type: 'mc', final: final ? 1 : 0, q: 'Are △ABC and △A′B′C′ congruent or similar?', choices: CONG.slice(), ans: k === 1 ? 0 : 1, raw: true,
      trap: k === 1 ? [{ choice: 1, say: 'There is no dilation, so the size is the same. Facing another way does not stop figures being congruent.' }, { choice: 2, say: 'A sequence of moves maps one onto the other, so they are at least similar.' }]
        : [{ choice: 0, say: 'A dilation changes the side lengths, so the figures are not congruent.' }, { choice: 2, say: 'A dilation keeps the shape and the angles, so they are similar.' }],
      hint: 'Did the sequence use a dilation?', why: k === 1 ? 'Only rigid motions (slides, flips, turns), so every length and angle is kept: <b>congruent</b>.' : 'A dilation by ' + kTxt(k) + ' changes every length but keeps the angles: <b>similar</b>, not congruent.' };
  }
  function seqStep(o, pre, target, final) {
    return { kind: 'do', type: 'mc', final: final ? 1 : 0, q: 'Which sequence maps △ABC onto △A′B′C′?', choices: o.choices, ans: o.ans, raw: true,
      hint: 'Try each move on one corner, A. Where does A land? Then check B. (You can test moves on the plane above.)',
      why: seqText(o.seqs[o.ans]) + '.' + pre.map(function (p, i) { var n = ['A', 'B', 'C'][i]; return eq(n + pt(p) + ' → ' + n + '′' + pt(target[i])); }).join('') };
  }
  function gen(level, R) {
    R.f();   // the first draw of a freshly seeded generator can be small; skip it so every problem type comes up
    var pre, seq, target, t, k, o, cands;
    if (level === 1) {
      var kind = R.pick(['tr', 'rx', 'ry', 'r90', 'r270', 'r180', 'dil']);
      for (t = 0; t < 200; t++) {
        if (kind === 'dil') { k = R.pick([2, 0.5]); pre = triangle(R, k === 2 ? 4 : 8, k === 0.5); seq = [{ op: 'dil', k: k }]; }
        else { pre = triangle(R, 6); seq = kind === 'tr' ? [{ op: 'tr', dx: nz(R, -6, 6), dy: nz(R, -6, 6) }] : [{ op: kind }]; }
        target = run(seq, pre);
        if (onGrid(target) && !same(target, pre)) break;
      }
      k = scaleOf(seq);
      var A = pre[0], Ai = target[0];
      cands = [[{ op: 'tr', dx: Ai[0] - A[0], dy: Ai[1] - A[1] }], [{ op: 'rx' }], [{ op: 'ry' }], [{ op: 'r90' }], [{ op: 'r270' }], [{ op: 'r180' }], [{ op: 'dil', k: 2 }], [{ op: 'dil', k: 0.5 }]];
      if (seq[0].op === 'tr') cands.unshift([{ op: 'tr', dx: -seq[0].dx, dy: -seq[0].dy }], [{ op: 'tr', dx: seq[0].dy, dy: seq[0].dx }]);
      else if (NEAR[seq[0].op]) cands = NEAR[seq[0].op].map(function (x) { return [{ op: x }]; }).concat(cands);
      else cands.unshift([{ op: 'dil', k: 1 / k }]);
      o = options(R, seq, cands, pre, target);
    } else if (level === 2) {
      var useDil = R.f() < .25;
      for (t = 0; t < 300; t++) {
        if (useDil) { k = R.pick([2, 0.5]); pre = triangle(R, k === 2 ? 3 : 8, k === 0.5); seq = [{ op: 'dil', k: k }, { op: 'tr', dx: nz(R, -5, 5), dy: nz(R, -5, 5) }]; }
        else { pre = triangle(R, 6); seq = [{ op: R.pick(['rx', 'ry', 'r90', 'r270', 'r180']) }, { op: 'tr', dx: nz(R, -6, 6), dy: nz(R, -6, 6) }]; }
        target = run(seq, pre);
        if (onGrid(target) && !same(run(seq.slice().reverse(), pre), target)) break;
      }
      k = scaleOf(seq);
      var f = seq[0], tr = seq[1];
      cands = [[tr, f], [f, { op: 'tr', dx: -tr.dx, dy: -tr.dy }]];
      if (f.op === 'dil') cands.push([{ op: 'dil', k: 1 / f.k }, tr], [tr]);
      else NEAR[f.op].forEach(function (x) { cands.push([{ op: x }, tr]); });
      cands.push([f, { op: 'tr', dx: tr.dy, dy: tr.dx }]);
      o = options(R, seq, cands, pre, target);
    } else {
      for (t = 0; t < 300; t++) {
        k = R.pick([2, 0.5]); pre = triangle(R, k === 2 ? 4 : 8, k === 0.5);
        seq = [{ op: 'dil', k: k }, { op: R.pick(['r90', 'r270', 'r180']) }]; target = run(seq, pre);
        if (onGrid(target)) break;
      }
      var rot = seq[1];
      cands = NEAR[rot.op].filter(function (x) { return x.charAt(0) === 'r' && x !== 'rx'; }).map(function (x) { return [seq[0], { op: x }]; })
        .concat([[{ op: 'dil', k: 1 / k }, rot], [rot], [seq[0], { op: 'rx' }], [seq[0], { op: 'ry' }]]);
      o = options(R, seq, cands, pre, target);
    }
    var steps = lookSteps(pre, target, k), why3;
    if (level === 3) {
      why3 = ['The dilation changes every side length by the same factor, so the size changes; the rotation keeps lengths and angles. Same shape, different size: similar',
        'The rotation turns the triangle, and turning changes its shape',
        'They are congruent: a dilation keeps the side lengths the same',
        'The image faces a different direction, and any change of direction means not congruent'];
      steps.push({ kind: 'do', type: 'num', final: 1, q: 'What is the scale factor of the dilation?', lab: 'scale factor =', ans: [k], show: kTxt(k), hint: 'Divide a side length of the image by the matching side length of △ABC.',
        why: 'Each side of △A′B′C′ is ' + kTxt(k) + ' times as long as the matching side of △ABC, so the scale factor is ' + kTxt(k) + '.', trap: { v: [1 / k], say: 'Image ÷ original, not original ÷ image.' } });
      steps.push(seqStep(o, pre, target, true));
      steps.push({ kind: 'do', type: 'mc', final: 1, q: 'Why are the triangles similar but not congruent?', choices: why3, ans: 0, raw: true,
        trap: [{ choice: 1, say: 'A rotation is a rigid motion: it keeps every length and angle, so the shape stays the same.' }, { choice: 2, say: 'A dilation changes every length (unless the scale factor is 1).' }, { choice: 3, say: 'Flips and turns change the direction a figure faces, and congruent figures can face any way.' }],
        hint: 'Which move changed the size? Which moves keep it?', why: 'Rotations keep size and shape; the dilation by ' + kTxt(k) + ' changes the size but keeps the angles, so the figures are similar, not congruent.' });
    } else {
      steps.push(seqStep(o, pre, target, true));
      steps.push(congStep(k, true));
    }
    return {
      q: level === 3 ? '△ABC is mapped onto △A′B′C′ by a dilation and a rotation about the origin. Find the scale factor and the sequence, and explain why the triangles are similar but not congruent.'
        : 'Which ' + (level === 1 ? 'single transformation' : 'sequence of transformations') + ' maps △ABC onto △A′B′C′? Are the triangles congruent or similar?',
      fig: { manip: { pre: pre, target: target, ops: true, dil: true } },
      steps: steps,
      verify: function () {
        if (!same(run(seq, pre, geo), target)) return false;
        for (var i = 0; i < o.seqs.length; i++) if (i !== o.ans && same(run(o.seqs[i], pre, geo), target)) return false;
        var r = Math.hypot(target[1][0] - target[0][0], target[1][1] - target[0][1]) / Math.hypot(pre[1][0] - pre[0][0], pre[1][1] - pre[0][1]);
        return Math.abs(r - k) < 1e-9 && onGrid(target);
      }
    };
  }

  var N1 = { pre: [[-6, 2], [-3, 2], [-5, 5]], seq: [{ op: 'tr', dx: 5, dy: -3 }] };
  var N3 = { pre: [[-6, 1], [-2, 1], [-5, 4]], seq: [{ op: 'ry' }, { op: 'tr', dx: 0, dy: -6 }] };
  var N6 = { pre: [[1, 1], [4, 1], [1, 3]], seq: [{ op: 'dil', k: 2 }, { op: 'tr', dx: -9, dy: -8 }] };
  var EXP = [[-6, 1], [-3, 1], [-6, 3]], EXS = [{ op: 'ry' }, { op: 'tr', dx: 0, dy: -5 }];
  // a finished step shows its reason in a wrapping flex row, so each reason is kept as one piece (text and math together)
  var oneWhy = function (h) { return '<span class="sk-why">' + h + '</span>'; };
  function wrapGen(level, R) { var p = gen(level, R); if (p) p.steps.forEach(function (s) { s.why = oneWhy(s.why || ''); }); return p; }
  SK[ID] = {
    id: ID, area: 'G', name: 'Congruence and similarity', full: 'Congruence and similarity through transformations',
    manip: manip, gen: wrapGen,
    hook: {
      q: 'Here are two triangles. Is the dashed one the same size and shape as △ABC?',
      fig: { manip: { pre: [[-6, 1], [-2, 1], [-5, 4]], target: run([{ op: 'r90' }, { op: 'tr', dx: 7, dy: -1 }], [[-6, 1], [-2, 1], [-5, 4]]), noRead: true } },
      choices: ['Yes: it is a turned copy', 'No: it faces a different way', 'You can’t tell without a ruler'], ans: 0,
      after: 'Yes. Turn △ABC a quarter turn and slide it, and it fits exactly. Figures are <b>congruent</b> when slides, flips and turns map one onto the other, and <b>similar</b> when a dilation is needed too. You can prove it by finding the moves.'
    },
    notes: [
      { text: 'Map △ABC onto the dashed image: drag it, or use the arrow buttons.', manip: { pre: N1.pre, target: run(N1.seq, N1.pre), ops: true },
        blank: { type: 'manip', check: function (s) { return s.match; }, ans: 'ABC on the image', fill: function (m) { m.set({ seq: N1.seq }); }, no: 'Slide the triangle until it turns green on top of the image.' },
        keep: 'A <b>translation</b> (slide) moves every point the same distance in the same direction.' },
      { text: 'Look at your sequence of moves.', blank: { type: 'type', text: 'Every point moved {{0}} units right and {{1}} units down.', ans: [5, 3], no: 'A(−6, 2) went to A′(−1, −1): count across, then down.' },
        keep: 'The slide: {{0}} right and {{1}} down.' },
      { text: 'This image faces the other way. Map △ABC onto it with a reflection and a translation.', manip: { pre: N3.pre, target: run(N3.seq, N3.pre), ops: true },
        blank: { type: 'manip', check: function (s) { return s.match; }, ans: 'reflect, then slide', fill: function (m) { m.set({ seq: N3.seq }); }, no: 'Reflect across the ' + YA + ' first, then slide it down.' },
        keep: 'A <b>reflection</b> (flip) reverses the order of the corners. A sequence of moves can map one figure onto another.' },
      { text: 'Translations, reflections and rotations are <b>rigid motions</b>. What do they keep the same?', blank: { type: 'choose', choices: ['Every side length and every angle', 'Only the angles', 'Only the position'], ans: 0, no: 'The triangle never stretched or shrank as you moved it: lengths and angles stay the same.' },
        keep: 'Rigid motions keep lengths and angles, so the image is <b>congruent</b> (≅).' },
      { text: 'Kai says the triangles in note 3 are not congruent, because the image faces the other way. Is he right?', blank: { type: 'choose', choices: ['Yes: a flipped figure is not congruent', 'No: a reflection keeps every length and angle, so they are congruent'], ans: 1, no: 'A flip is a rigid motion. Facing another way is fine.' },
        keep: 'Trap: a change of direction (orientation) does not stop figures being congruent.' },
      { text: 'This image is bigger. Map △ABC onto it: you will need a dilation.', manip: { pre: N6.pre, target: run(N6.seq, N6.pre), ops: true, dil: true },
        blank: { type: 'manip', check: function (s) { return s.match && s.dil; }, ans: 'dilate, then slide', fill: function (m) { m.set({ seq: N6.seq }); }, no: 'Dilate × 2 first, then slide the bigger triangle onto the image.' },
        keep: 'A <b>dilation</b> stretches or shrinks a figure by a scale factor.' },
      { text: 'A dilation changes every length but keeps the angles. Figures matched by rigid motions and a dilation are …', blank: { type: 'choose', choices: ['similar, but not congruent', 'congruent', 'neither'], ans: 0, no: 'Same shape (same angles), different size: similar.' },
        keep: 'With a dilation (scale factor ≠ 1), the figures are <b>similar</b> (∼), not congruent. Trap: a dilation does not keep congruence.' },
      { text: 'Order matters. Start with the point (2, 1).', blank: { type: 'type', text: 'Reflect across the x-axis, then translate 3 up: (2, {{0}}). Translate 3 up, then reflect: (2, {{1}}).', ans: [2, -4], no: 'Reflect first: (2, −1), then up 3 gives (2, 2). Up first: (2, 4), then reflect gives (2, −4).' },
        keep: 'Trap: the order of the moves matters. (2, 1) → (2, {{0}}) one way, (2, {{1}}) the other.' }
    ],
    example: {
      q: 'Find a sequence of transformations that maps △ABC onto △A′B′C′. Are they congruent or similar?',
      fig: { manip: { pre: EXP, target: run(EXS, EXP), coords: true, noRead: true } },
      steps: [
        { type: 'mc', q: 'A′ → B′ → C′ goes round the opposite way from A → B → C. What must the sequence include?', choices: ['A reflection', 'Only a translation', 'A dilation'], ans: 0, raw: true },
        { type: 'num', lab: 'A (x, y) =', q: 'Reflect A(−6, 1) across the ' + YA + '. Where does A go?', ans: [6, 1] },
        { type: 'mc', q: 'A is now at (6, 1) and A′ is at (6, −4). What move is left?', choices: ['Translate 5 units down', 'Translate 5 units up', 'Reflect across the ' + XA], ans: 0, raw: true },
        { type: 'num', lab: 'C (x, y) =', q: 'Check C(−6, 3): reflect across the ' + YA + ', then translate 5 down. Where does C land?', ans: [6, -2] },
        { type: 'mc', q: 'Are the triangles congruent or similar?', choices: CONG.slice(), ans: 0, raw: true }
      ],
      whys: ['Only a reflection reverses the order of the corners.', '', 'Same ' + v('x') + ', and the ' + v('y') + '-coordinate drops from 1 to −4: 5 units down.', '', 'Only a reflection and a translation, which are rigid motions: congruent.']
    },
    summaryTitle: 'Congruence and similarity'
  };
  (function () {
    var w = SK[ID].example.whys;
    w[1] = 'Across the ' + YA + ', ' + v('x') + ' changes sign.' + eq('A(−6, 1) → (6, 1)');
    w[3] = eq('C(−6, 3) → (6, 3)') + eq('(6, 3) → (6, −2)') + 'C lands on C′(6, −2) ✓, so the sequence works.';
  })();
  SK[ID].example.whys = SK[ID].example.whys.map(oneWhy);
  css();
})();
