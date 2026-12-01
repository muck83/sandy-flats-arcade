/* Skill: Transformations of functions (oa-transform-fn).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a transformation manipulative: a parent
   graph (dashed) and a transformed copy g(x) = a·f(x − h) + k with sliders for k (up/down), h (left/right) and a
   (stretch/flip). The typeset equation and the vertex update as the sliders move, and the readout calls out the
   "h moves the opposite way" trap. A second face shows a graph of f and its image under f(x) + k, k·f(x) or f(kx).
   Guided practice in decide / do steps, then On your own. Problems are generated fresh; every answer is computed and
   then checked a second, independent way (points pushed through the transformation, every other candidate ruled out). */
(function () {
  'use strict';
  var ID = 'oa-transform-fn', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x'), Y = v('y'), F = v('f'), G = v('g'), K = v('k');
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  function num(n) {
    var r = Math.round(n * 1e9) / 1e9, s = r < 0 ? '−' : '', a = Math.abs(r);
    if (close(a, Math.round(a))) return s + Math.round(a);
    for (var d = 2; d <= 12; d++) { var k = a * d; if (Math.abs(k - Math.round(k)) < 1e-6) { var g = gcd(Math.round(k), d); return s + frac(Math.round(k) / g, d / g); } }
    return s + String(Math.round(a * 100) / 100);
  }
  function txt(n) { if (close(n, Math.round(n))) return (n < 0 ? '−' : '') + Math.abs(Math.round(n)); return (n < 0 ? '−' : '') + (close(Math.abs(n), 0.5) ? '1/2' : String(Math.abs(n))); }
  function shuffle(arr, R) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(right, wrongs, R) {
    var items = [{ t: right, say: null }].concat(wrongs), sh = shuffle(items, R), traps = [];
    sh.forEach(function (it, i) { if (it.say) traps.push({ choice: i, say: it.say }); });
    return { choices: sh.map(function (it) { return it.t; }), ans: sh.indexOf(items[0]), trap: traps };
  }
  function HS(h) { return '<span class="tf-h">' + h + '</span>'; } function KS(h) { return '<span class="tf-k">' + h + '</span>'; } function AS(h) { return '<span class="tf-a">' + h + '</span>'; }
  // the pieces of g(x) = a·f(x − h) + k, written the textbook way
  function inner(h) { return close(h, 0) ? X : X + (h > 0 ? ' − ' : ' + ') + num(Math.abs(h)); }
  function aPre(a) { return close(a, 1) ? '' : close(a, -1) ? '−' : num(a); }
  function kPost(k) { return close(k, 0) ? '' : (k > 0 ? ' + ' : ' − ') + num(Math.abs(k)); }
  function body(p, a, h, k, col) {
    var ins = col && !close(h, 0) ? HS(inner(h)) : inner(h), A = col ? AS(aPre(a)) : aPre(a), Kp = col ? KS(kPost(k)) : kPost(k), core;
    if (p === 'sq') core = close(h, 0) ? ins + '<sup>2</sup>' : '(' + ins + ')<sup>2</sup>';
    else if (p === 'abs') core = '|' + ins + '|';
    else core = F + '(' + ins + ')';
    if (p === 'sq' && close(h, 0) && aPre(a) && !close(a, -1)) core = ins + '<sup>2</sup>';
    return A + (p === 'poly' && aPre(a) && !close(a, -1) ? '·' : '') + core + Kp;
  }
  function gEq(p, a, h, k, col) { return G + '(' + X + ') = ' + body(p, a, h, k, col); }
  function parentEq(p) { return Y + ' = ' + (p === 'sq' ? X + '<sup>2</sup>' : '|' + X + '|'); }
  function pf(p, x) { return p === 'sq' ? x * x : Math.abs(x); }

  /* ---------------- styles (once) ---------------- */
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.tf-h{color:#1D4ED8;font-weight:700}.tf-k{color:#C2410C;font-weight:700}.tf-a{color:#0F766E;font-weight:700}',
      '.tf-manip{margin:10px 0;max-width:460px}',
      '.tf-pad{background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;padding:10px}',
      '.tf-eq{font:21px "STIX Two Text",serif;text-align:center;min-height:34px;margin-bottom:4px}',
      '.tf-svg{display:block;width:100%;max-width:400px;height:auto;margin:0 auto;user-select:none}',
      '.tf-gl{stroke:#D9D1BB;stroke-width:1}.tf-ax{stroke:#1B1A22;stroke-width:2}',
      '.tf-tl{font:600 11px var(--mono,monospace);fill:#3A3550;paint-order:stroke;stroke:#FBF8EE;stroke-width:3px}',
      '.tf-axl{font:italic 700 16px "STIX Two Text",serif;fill:#1B1A22}',
      '.tf-par{stroke:#57534E;stroke-width:2.5;stroke-dasharray:7 5;fill:none}',
      '.tf-img{stroke:#6B47C7;stroke-width:3.2;fill:none}',
      '.tf-v{fill:#FFC94A;stroke:#1B1A22;stroke-width:2}.tf-pd{fill:#57534E}.tf-id{fill:#6B47C7}',
      '.tf-pl{font:italic 700 14px "STIX Two Text",serif;fill:#1B1A22;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
      '.tf-keyd{display:flex;gap:18px;justify-content:center;font:16px "STIX Two Text",serif;margin-top:4px;min-height:22px}.tf-keyd svg{vertical-align:middle}',
      '.tf-sl{display:grid;grid-template-columns:auto 1fr auto;gap:2px 10px;align-items:center;margin-top:8px}',
      '.tf-sl label{font:600 14px var(--ui,sans-serif)}',
      '.tf-sl input[type=range]{width:100%;accent-color:#6B47C7}',
      '.tf-sl output{font:700 17px "STIX Two Text",serif;min-width:2.4em;text-align:right}',
      '.tf-read{font-size:15px;margin-top:6px;min-height:3.2em;color:var(--ink,#1B1A22);line-height:1.6}',
      '.tf-tip{font-size:13px;color:var(--muted,#5A5468);margin-top:2px}'
    ].join('\n');
    document.head.appendChild(s);
  }
  css();

  /* ---------------- the manipulative ----------------
     slide (default): cfg { parent: 'sq' | 'abs', a, h, k, fixed (no sliders), hideEq, still (On your own: the parent only) }
     pair: cfg { pair: { pts (f, as points), kind: 'add' | 'mul' | 'in', K, mark (index of the labelled point A) } } */
  var AV = [-2, -1, -0.5, 0.5, 1, 2];
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', lo = -8, hi = 8, C = 21, P = 22, S = (hi - lo) * C + 2 * P, live = !cfg.still, locked = false;
    var st = { a: cfg.a != null ? cfg.a : 1, h: cfg.h || 0, k: cfg.k || 0 }, p = cfg.parent || 'sq';
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var q in at) e.setAttribute(q, at[q]); if (t != null) e.textContent = t; return e; }
    function gx(x) { return P + (x - lo) * C; } function gy(y) { return P + (hi - y) * C; }
    var node = document.createElement('div'); node.className = 'tf-manip';
    var pad = document.createElement('div'); pad.className = 'tf-pad'; node.appendChild(pad);
    var eqd = document.createElement('div'); eqd.className = 'tf-eq'; if (!cfg.pair && !cfg.hideEq && live) pad.appendChild(eqd);
    var svg = sv('svg', { 'class': 'tf-svg', viewBox: '0 0 ' + S + ' ' + S, role: 'img' }); pad.appendChild(svg);
    var read = document.createElement('div'); read.className = 'tf-read'; read.setAttribute('aria-live', 'polite');
    var cid = 'tfc' + Math.floor(Math.random() * 1e9);
    function base() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var cp = sv('clipPath', { id: cid }); cp.appendChild(sv('rect', { x: gx(lo), y: gy(hi), width: (hi - lo) * C, height: (hi - lo) * C })); svg.appendChild(cp);
      for (var i = lo; i <= hi; i++) { svg.appendChild(sv('line', { 'class': 'tf-gl', x1: gx(i), y1: gy(lo), x2: gx(i), y2: gy(hi) })); svg.appendChild(sv('line', { 'class': 'tf-gl', x1: gx(lo), y1: gy(i), x2: gx(hi), y2: gy(i) })); }
      svg.appendChild(sv('line', { 'class': 'tf-ax', x1: gx(lo), y1: gy(0), x2: gx(hi), y2: gy(0) })); svg.appendChild(sv('line', { 'class': 'tf-ax', x1: gx(0), y1: gy(lo), x2: gx(0), y2: gy(hi) }));
      for (i = lo + 2; i < hi; i += 2) if (i) { svg.appendChild(sv('text', { 'class': 'tf-tl', x: gx(i), y: gy(0) + 15, style: 'text-anchor:middle' }, txt(i))); svg.appendChild(sv('text', { 'class': 'tf-tl', x: gx(0) - 5, y: gy(i) + 4, style: 'text-anchor:end' }, txt(i))); }
      svg.appendChild(sv('text', { 'class': 'tf-axl', x: gx(hi) - 2, y: gy(0) - 7, style: 'text-anchor:end' }, 'x')); svg.appendChild(sv('text', { 'class': 'tf-axl', x: gx(0) + 8, y: gy(hi) + 14 }, 'y'));
    }
    function path(fn, cls, x0, x1) { var d = ''; for (var x = x0; x <= x1 + 1e-9; x += 0.05) { var y = fn(x); if (Math.abs(y) > 40) { continue; } d += (d ? ' L' : 'M') + gx(x).toFixed(1) + ',' + gy(y).toFixed(1); } svg.appendChild(sv('path', { 'class': cls, d: d, 'clip-path': 'url(#' + cid + ')' })); }
    function poly(pts, cls) { svg.appendChild(sv('path', { 'class': cls, d: pts.map(function (q, i) { return (i ? 'L' : 'M') + gx(q[0]) + ',' + gy(q[1]); }).join(' '), 'clip-path': 'url(#' + cid + ')' })); }
    // the key sits under the graph, so it never covers part of it
    var keyd = document.createElement('div'); keyd.className = 'tf-keyd'; pad.appendChild(keyd);
    function keys(list) { keyd.innerHTML = list.map(function (k) { return '<span><svg width="30" height="10" aria-hidden="true"><line x1="1" y1="5" x2="29" y2="5" class="' + (k[0] ? 'tf-par' : 'tf-img') + '"/></svg> ' + k[1] + '</span>'; }).join(''); }
    function drawPair() {
      base(); var Q = cfg.pair, img = transformPts(Q.pts, Q.kind, Q.K), m = Q.mark;
      poly(Q.pts, 'tf-par'); poly(img, 'tf-img');
      Q.pts.forEach(function (q) { svg.appendChild(sv('circle', { 'class': 'tf-pd', cx: gx(q[0]), cy: gy(q[1]), r: 3.5 })); });
      img.forEach(function (q) { if (Math.abs(q[0]) <= hi && Math.abs(q[1]) <= hi) svg.appendChild(sv('circle', { 'class': 'tf-id', cx: gx(q[0]), cy: gy(q[1]), r: 4 })); });
      if (m != null) {
        var A = Q.pts[m], A2 = img[m], same = close(A[0], A2[0]) && close(A[1], A2[1]);
        var up = function (q, other) { return other && q[1] >= other[1] ? -9 : 19; };
        svg.appendChild(sv('text', { 'class': 'tf-pl', x: gx(A[0]) + 6, y: gy(A[1]) + up(A, A2), style: 'text-anchor:start' }, 'A'));
        if (!same) svg.appendChild(sv('text', { 'class': 'tf-pl', x: gx(A2[0]) + 6, y: gy(A2[1]) + up(A2, A), style: 'text-anchor:start' }, 'A′'));
      }
      keys([[1, Y + ' = ' + F + '(' + X + ')'], [0, Y + ' = ' + G + '(' + X + ')']]);
      svg.setAttribute('aria-label', 'Dashed graph of f through ' + Q.pts.map(function (q) { return '(' + txt(q[0]) + ', ' + txt(q[1]) + ')'; }).join(', ') + '. Solid graph of g through ' + img.map(function (q) { return '(' + txt(q[0]) + ', ' + txt(q[1]) + ')'; }).join(', ') + '.');
    }
    function draw() {
      if (cfg.pair) return drawPair();
      base(); var a = st.a, h = st.h, k = st.k;
      path(function (x) { return pf(p, x); }, 'tf-par', lo, hi);
      var showG = live || cfg.showG;
      if (showG) {
        path(function (x) { return a * pf(p, x - h) + k; }, 'tf-img', lo, hi);
        if (Math.abs(h) <= hi && Math.abs(k) <= hi) svg.appendChild(sv('circle', { 'class': 'tf-v', cx: gx(h), cy: gy(k), r: 6 }));
      }
      keys(showG ? [[1, parentEq(p)], [0, Y + ' = ' + G + '(' + X + ')']] : [[1, parentEq(p)]]);
      svg.setAttribute('aria-label', 'Dashed parent graph ' + (p === 'sq' ? 'y = x squared' : 'y = absolute value of x') + (showG ? '. Solid graph of g with its vertex at (' + txt(h) + ', ' + txt(k) + ')' + (a < 0 ? ', opening downward' : '') + '.' : '.'));
      eqd.innerHTML = gEq(p, a, h, k, true);
      if (sl) { hI.value = h; kI.value = k; aI.value = AV.indexOf(a); hO.innerHTML = num(h); kO.innerHTML = num(k); aO.innerHTML = num(a); aI.setAttribute('aria-valuetext', 'a = ' + txt(a)); }
      if (!live || cfg.noRead || cfg.fixed) { read.innerHTML = ''; return; }
      var bits = [];
      if (!close(h, 0)) bits.push(HS('h = ' + num(h)) + ': the inside is ' + HS(inner(h)) + ', so the graph moves <b>' + (h > 0 ? 'right ' : 'left ') + num(Math.abs(h)) + '</b>' + (h < 0 ? ' (a + sign moves it left!)' : ''));
      if (!close(k, 0)) bits.push(KS('k = ' + num(k)) + ': <b>' + (k > 0 ? 'up ' : 'down ') + num(Math.abs(k)) + '</b>');
      if (!close(a, 1)) bits.push(AS('a = ' + num(a)) + ': ' + (a < 0 ? '<b>flipped</b> over the x-axis' + (Math.abs(a) !== 1 ? ' and ' : '') : '') + (Math.abs(a) > 1 ? '<b>stretched</b> (narrower)' : Math.abs(a) < 1 ? '<b>squashed</b> (wider)' : ''));
      read.innerHTML = 'Vertex (' + num(h) + ', ' + num(k) + ') · ' + (bits.length ? bits.join(' · ') : 'the same as the parent graph');
    }
    var sl = null, hI, hO, kI, kO, aI, aO;
    function slider(lab, min, max, step, val) {
      var l = document.createElement('label'), i = document.createElement('input'), o = document.createElement('output');
      i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = val; var idn = 'tf' + Math.floor(Math.random() * 1e9); i.id = idn; l.htmlFor = idn; l.innerHTML = lab;
      sl.appendChild(l); sl.appendChild(i); sl.appendChild(o); return [i, o];
    }
    if (!cfg.pair && live && !cfg.fixed) {
      sl = document.createElement('div'); sl.className = 'tf-sl';
      var s1 = slider(KS(K) + ' (up/down)', -6, 6, 1, st.k); kI = s1[0]; kO = s1[1];
      var s2 = slider(HS(v('h')) + ' (left/right)', -6, 6, 1, st.h); hI = s2[0]; hO = s2[1];
      var s3 = slider(AS(v('a')) + ' (stretch/flip)', 0, AV.length - 1, 1, AV.indexOf(st.a)); aI = s3[0]; aO = s3[1];
      kI.addEventListener('input', function () { set({ k: +kI.value }); }); hI.addEventListener('input', function () { set({ h: +hI.value }); }); aI.addEventListener('input', function () { set({ a: AV[+aI.value] }); });
      pad.appendChild(sl);
    }
    function set(o) { if (locked) return; if (o.h != null) st.h = Math.max(-6, Math.min(6, Math.round(o.h))); if (o.k != null) st.k = Math.max(-6, Math.min(6, Math.round(o.k))); if (o.a != null && AV.indexOf(o.a) >= 0) st.a = o.a; draw(); }
    draw();
    if (sl) { node.appendChild(read); var tip = document.createElement('div'); tip.className = 'tf-tip'; tip.textContent = 'Drag the sliders (or tab to one and use the arrow keys). The dashed graph is the parent; the purple graph is g.'; node.appendChild(tip); }
    return { node: node, get: function () { return { a: st.a, h: st.h, k: st.k }; }, set: set, lock: function () { locked = true; if (sl) [].forEach.call(sl.querySelectorAll('input'), function (i) { i.disabled = true; }); } };
  }
  function transformPts(pts, kind, Kv) { return pts.map(function (q) { return kind === 'add' ? [q[0], q[1] + Kv] : kind === 'mul' ? [q[0], q[1] * Kv] : [q[0] / Kv, q[1]]; }); }

  /* ---------------- the problems ----------------
     level 1 (Emerging): one shift of y = x² or y = |x|: which way, and the new vertex. level 2 (Developed): g(x) =
     a(x − h)² + k with a = 1 or −1: left/right, up/down, flip, vertex. level 3 (Deep, stretch): identify k from graphs
     of f and f(x) + k, k·f(x) or f(kx). */
  function shiftMC(dir, n, R, why) {
    var all = { up: 'Up ' + n, down: 'Down ' + n, left: 'Left ' + n, right: 'Right ' + n }, opp = { up: 'down', down: 'up', left: 'right', right: 'left' }, other = { up: 'right', down: 'left', left: 'up', right: 'down' };
    var wr = [{ t: all[opp[dir]], say: why.opp }, { t: all[other[dir]], say: why.other }];
    return mc(all[dir], wr, R);
  }
  function gen(level, R) {
    var p = R.pick(['sq', 'sq', 'abs']), PE = parentEq(p), PN = p === 'sq' ? X + '<sup>2</sup>' : '|' + X + '|';
    if (level === 1) {
      var vert = R.f() < 0.5, n = R.i(1, 6), sg = R.f() < 0.5 ? 1 : -1, h = vert ? 0 : sg * n, k = vert ? sg * n : 0;
      var dir = vert ? (k > 0 ? 'up' : 'down') : (h > 0 ? 'right' : 'left'), EQ = gEq(p, 1, h, k);
      var m1 = shiftMC(dir, n, R, vert ? { opp: 'Check the sign: ' + kPost(k).trim() + ' moves every point ' + dir + '.', other: 'A number added <i>outside</i> moves the graph up or down. Inside, next to ' + X + ', it would move sideways.' }
        : { opp: 'Trap: inside the function, it works the opposite way. ' + inner(h) + ' is 0 when ' + X + ' = ' + num(h) + ', so the vertex moves ' + dir + '.', other: 'A number <i>inside</i>, with ' + X + ', moves the graph left or right.' });
      var d1 = mc(vert ? 'The number is added outside, after the ' + (p === 'sq' ? 'squaring' : 'absolute value') + ': it moves the graph up or down' : 'The number is inside, with ' + X + ': it moves the graph left or right, the opposite way to its sign', [
        { t: vert ? 'It moves the graph left or right' : 'It moves the graph up or down', say: vert ? 'Outside the function, a number moves every output: up or down.' : 'Inside, with ' + X + ', it changes the input: left or right.' },
        { t: 'It stretches the graph', say: 'Trap: adding or subtracting shifts a graph. Multiplying stretches it.' }], R);
      return {
        q: 'How does the graph of ' + EQ + ' compare with the graph of ' + PE + '? Give the vertex of ' + G + '.',
        fig: { manip: { parent: p } },
        steps: [
          { kind: 'decide', key: vert ? 'tf-k' : 'tf-h', type: 'mc', q: 'Where is the number in ' + EQ + ', and what does that do?', choices: d1.choices, ans: d1.ans, trap: d1.trap,
            hint: 'Is the number with ' + X + ' (inside), or added on at the end (outside)?', why: vert ? 'Outside: ' + KS(kPost(k).trim()) + ' changes every output, so the graph shifts vertically.' : 'Inside: ' + HS(inner(h)) + ' changes the input, so the graph shifts sideways.' },
          { kind: 'do', type: 'mc', final: 1, raw: true, q: 'Compared with ' + PE + ', the graph of ' + G + ' is shifted…', ownq: 'Compared with ' + PE + ', which way is the graph of ' + G + ' shifted?', choices: m1.choices, ans: m1.ans, trap: m1.trap,
            hint: vert ? 'Try the k slider.' : 'Where is ' + inner(h) + ' equal to 0? Try the h slider.', why: vert ? (k > 0 ? 'Up ' : 'Down ') + n + ': every point of ' + PE + ' moves ' + dir + ' ' + n + '.' : inner(h) + ' = 0 when ' + X + ' = ' + num(h) + ', so the graph moves ' + dir + ' ' + n + '.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Vertex of ' + G + ': (x, y) =', q: 'The vertex of ' + PE + ' is (0, 0). Where is the vertex of ' + G + '?', ans: [h, k],
            hint: 'Move (0, 0) the same way the graph moved.', why: '(0, 0) moves ' + dir + ' ' + n + ' to (' + num(h) + ', ' + num(k) + ').',
            trap: { v: vert ? [-k] : [-h], say: vert ? 'Check the direction: ' + kPost(k).trim() + ' moves it ' + dir + '.' : 'Opposite way: ' + inner(h) + ' puts the vertex at ' + X + ' = ' + num(h) + '.' } }
        ],
        verify: function () { var g = function (x) { return pf(p, x - h) + k; }; return close(g(h), k) && g(h + 1) > g(h) && g(h - 1) > g(h) && close(g(h + 2) - k, pf(p, 2)); }
      };
    }
    if (level === 2) {
      var h2, k2, a2 = R.f() < 0.4 ? -1 : 1, t = 0;
      do { h2 = R.i(-5, 5); k2 = R.i(-5, 5); t++; } while ((h2 === 0 || k2 === 0 || Math.abs(h2) === Math.abs(k2)) && t < 200);
      var EQ2 = gEq(p, a2, h2, k2), hd = h2 > 0 ? 'right' : 'left', kd = k2 > 0 ? 'up' : 'down', hn = Math.abs(h2), kn = Math.abs(k2);
      var mh = mc((h2 > 0 ? 'Right ' : 'Left ') + hn, [
        { t: (h2 > 0 ? 'Left ' : 'Right ') + hn, say: 'Trap: ' + inner(h2) + ' is 0 when ' + X + ' = ' + num(h2) + ', so the graph moves ' + hd + ', the opposite way to the sign.' },
        { t: (h2 > 0 ? 'Up ' : 'Down ') + hn, say: 'The number inside, with ' + X + ', moves the graph sideways, not up or down.' },
        { t: 'No horizontal shift', say: 'There is a number inside with ' + X + ': ' + inner(h2) + '.' }], R);
      var mk = mc((k2 > 0 ? 'Up ' : 'Down ') + kn, [
        { t: (k2 > 0 ? 'Down ' : 'Up ') + kn, say: 'Check the sign: ' + kPost(k2).trim() + ' moves every point ' + kd + '.' },
        { t: (k2 > 0 ? 'Right ' : 'Left ') + kn, say: 'The number outside moves the graph up or down.' },
        { t: 'No vertical shift: ' + kPost(k2).trim() + ' stretches it', say: 'Trap: adding a number shifts the graph. Only multiplying stretches it.' }], R);
      var steps = [
        { kind: 'decide', key: 'tf-inside', type: 'mc', q: 'Start with the inside: ' + HS(inner(h2)) + '. How do you find the horizontal shift?', choices: ['Find where ' + inner(h2) + ' = 0: the vertex moves to that ' + X, 'Read the sign: + means right, − means left', 'The inside number moves the graph up or down'], ans: 0,
          trap: [{ choice: 1, say: 'Trap: inside it works the opposite way. Solve ' + inner(h2) + ' = 0 instead.' }, { choice: 2, say: 'Inside, with ' + X + ', it moves the graph sideways.' }],
          hint: 'The vertex of ' + PN + ' is where the inside is 0.', why: inner(h2) + ' = 0 when ' + X + ' = ' + num(h2) + '.' },
        { kind: 'do', type: 'mc', final: 1, raw: true, q: 'So the horizontal shift is…', ownq: 'The horizontal shift', choices: mh.choices, ans: mh.ans, trap: mh.trap,
          hint: 'The vertex moves from ' + X + ' = 0 to ' + X + ' = ' + num(h2) + '.', why: HS(inner(h2)) + ': ' + hd + ' ' + hn + '.' },
        { kind: 'do', type: 'mc', final: 1, raw: true, q: 'Now the outside: ' + KS(kPost(k2).trim()) + '. The vertical shift is…', ownq: 'The vertical shift', choices: mk.choices, ans: mk.ans, trap: mk.trap,
          hint: 'A number added outside moves every output.', why: KS(kPost(k2).trim()) + ': ' + kd + ' ' + kn + '.' }
      ];
      if (a2 < 0) {
        var mf = mc('Reflected over the x-axis (it opens downward)', [
          { t: 'Reflected over the y-axis', say: 'The − multiplies every output, turning ' + Y + '-values upside down: a flip over the <b>x</b>-axis.' },
          { t: 'Not reflected: the − just moves it down', say: 'The − is in front of the whole ' + (p === 'sq' ? 'square' : 'absolute value') + ', so it multiplies by −1: a flip.' }], R);
        steps.push({ kind: 'do', type: 'mc', final: 1, raw: true, q: 'The − in front: what does it do?', ownq: 'What does the − in front do to the graph?', choices: mf.choices, ans: mf.ans, trap: mf.trap,
          hint: 'Multiplying every output by −1 turns ' + Y + '-values upside down.', why: AS('a = −1') + ': every output changes sign, so the graph flips over the x-axis and opens downward.' });
      }
      steps.push({ kind: 'do', type: 'num', final: 1, lab: 'Vertex of ' + G + ': (x, y) =', q: 'Move the vertex (0, 0): ' + hd + ' ' + hn + ', ' + kd + ' ' + kn + '. The vertex of ' + G + ' is?', ans: [h2, k2],
        hint: 'The ' + X + '-coordinate comes from the inside, the ' + Y + '-coordinate from the outside.', why: eq(G + '(' + num(h2) + ') = ' + (a2 < 0 ? '−' : '') + (p === 'sq' ? '(0)<sup>2</sup>' : '|0|') + kPost(k2)) + eq(G + '(' + num(h2) + ') = ' + num(k2)) + 'Vertex (' + num(h2) + ', ' + num(k2) + ').',
        trap: [{ v: [-h2], say: 'The ' + X + '-coordinate is where ' + inner(h2) + ' = 0: ' + num(h2) + ', the opposite of the sign you see.' }, { v: [-k2], say: 'The ' + Y + '-coordinate is ' + num(k2) + ', with its sign.' }] });
      return {
        q: 'How does the graph of ' + EQ2 + ' compare with the graph of ' + PE + '? Give each shift' + (a2 < 0 ? ', what the − in front does,' : '') + ' and the vertex of ' + G + '.',
        fig: { manip: { parent: p } },
        steps: steps,
        verify: function () { var g = function (x) { return a2 * pf(p, x - h2) + k2; }; return close(g(h2), k2) && (a2 > 0 ? g(h2 + 1) > k2 && g(h2 - 1) > k2 : g(h2 + 1) < k2 && g(h2 - 1) < k2) && close(g(h2 + 3) - k2, a2 * pf(p, 3)); }
      };
    }
    // level 3: identify k from graphs of f and g = f(x) + k, k·f(x) or f(kx)
    var kind = R.pick(['add', 'mul', 'in']), Kv, pts, xs = [-4, -2, 0, 2, 4], tries = 0, ok;
    do {
      tries++;
      if (kind === 'add') Kv = R.pick([-4, -3, -2, 2, 3, 4]); else if (kind === 'mul') Kv = R.pick([2, 3, -1, -2, 0.5]); else Kv = R.pick([2, 0.5]);
      var pool = kind === 'mul' && close(Kv, 0.5) ? [-2, 0, 2, 4] : kind === 'mul' && Math.abs(Kv) === 3 ? [-2, -1, 0, 1, 2] : [-2, -1, 0, 1, 2, 3];
      pts = xs.map(function (x) { return [x, R.pick(pool)]; });
      ok = uniqueMatch(pts, kind, Kv) && transformPts(pts, kind, Kv).every(function (q) { return Math.abs(q[0]) <= 8 && Math.abs(q[1]) <= 7; });
    } while (!ok && tries < 400);
    if (!ok) { kind = 'add'; Kv = 3; pts = [[-4, 1], [-2, -2], [0, 0], [2, 2], [4, -1]]; }
    var img = transformPts(pts, kind, Kv), mark = -1;
    for (var j = 0; j < pts.length; j++) { var moved = kind === 'add' || (kind === 'mul' ? pts[j][1] !== 0 : pts[j][0] !== 0); if (moved && (mark < 0 || Math.abs(pts[j][1]) > Math.abs(pts[mark][1]))) mark = j; }
    if (kind === 'in') mark = 3;
    var A = pts[mark], A2 = img[mark];
    var KIND = { add: G + '(' + X + ') = ' + F + '(' + X + ') + ' + K, mul: G + '(' + X + ') = ' + K + '·' + F + '(' + X + ')', 'in': G + '(' + X + ') = ' + F + '(' + K + X + ')' };
    var kk = mc(KIND[kind], [
      { t: KIND[kind === 'add' ? 'mul' : 'add'], say: kind === 'add' ? 'Trap: adding ' + K + ' moves every point up or down by the same amount; it does not stretch. Here every ' + Y + '-value changed by the same amount.' : 'Adding would move every point by the same amount. Here the points moved by different amounts: they were multiplied.' },
      { t: KIND[kind === 'in' ? 'mul' : 'in'], say: kind === 'in' ? 'Here the ' + Y + '-values stayed the same and the ' + X + '-values changed: that is inside, ' + F + '(' + K + X + ').' : 'Here the ' + X + '-values stayed the same and the ' + Y + '-values changed: that is outside the function.' }], R);
    var how = kind === 'add' ? 'every ' + Y + '-value went ' + (Kv > 0 ? 'up ' : 'down ') + Math.abs(Kv) : kind === 'mul' ? 'every ' + Y + '-value was multiplied by ' + num(Kv) : 'every ' + X + '-value was ' + (Kv > 1 ? 'divided by ' + num(Kv) + ' (squeezed toward the y-axis)' : 'multiplied by 2 (stretched away from the y-axis)');
    var kWhy = kind === 'add' ? eq(K + ' = ' + num(A2[1]) + ' − ' + (A[1] < 0 ? '(' + num(A[1]) + ')' : num(A[1]))) + eq(K + ' = ' + num(Kv))
      : kind === 'mul' ? eq(K + ' = ' + frac(num(A2[1]), num(A[1]))) + eq(K + ' = ' + num(Kv))
        : 'A′ = (' + num(A2[0]) + ', ' + num(A2[1]) + ') satisfies ' + G + '(' + num(A2[0]) + ') = ' + F + '(' + K + ' · ' + num(A2[0]) + ') = ' + F + '(' + num(A[0]) + '), so ' + K + ' · ' + num(A2[0]) + ' = ' + num(A[0]) + eq(K + ' = ' + frac(num(A[0]), num(A2[0]))) + eq(K + ' = ' + num(Kv));
    return {
      q: 'The dashed graph is ' + Y + ' = ' + F + '(' + X + '). The solid graph is ' + Y + ' = ' + G + '(' + X + '), where ' + G + ' is one of ' + F + '(' + X + ') + ' + K + ', ' + K + '·' + F + '(' + X + ') or ' + F + '(' + K + X + '). Which one is it, and what is ' + K + '?',
      fig: { manip: { pair: { pts: pts, kind: kind, K: Kv, mark: mark } } },
      steps: [
        { kind: 'decide', key: 'tf-pts', type: 'mc', q: 'How can you tell which transformation it is?', choices: ['Compare matching points such as A and A′: did the ' + Y + '-values shift, get multiplied, or did the ' + X + '-values change?', 'Compare only the highest points', 'Count how many corners each graph has'], ans: 0,
          trap: [{ choice: 1, say: 'One pair of points can fit more than one rule. Compare several matching points.' }, { choice: 2, say: 'Every one of these keeps the same number of corners.' }],
          hint: 'Follow one point of ' + F + ' to its partner on ' + G + '.', why: 'Matching points show what happened to the ' + X + '- and ' + Y + '-values.' },
        { kind: 'do', type: 'num', lab: 'A′: (x, y) =', q: 'A = (' + num(A[0]) + ', ' + num(A[1]) + ') on ' + F + '. Read its partner A′ on ' + G + '.', ans: [A2[0], A2[1]],
          hint: 'A′ is labelled on the solid graph.', why: 'A (' + num(A[0]) + ', ' + num(A[1]) + ') → A′ (' + num(A2[0]) + ', ' + num(A2[1]) + '). Check the other corners: ' + how + '.' },
        { kind: 'do', type: 'mc', final: 1, raw: true, q: 'Which rule matches?', ownq: 'Which rule gives ' + G + '?', choices: kk.choices, ans: kk.ans, trap: kk.trap,
          hint: 'Did the ' + X + '-values or the ' + Y + '-values change? By adding or by multiplying?', why: 'Here ' + how + ': ' + KIND[kind] + '.' },
        { kind: 'do', type: 'num', final: 1, frac: true, lab: K + ' =', q: 'Use A and A′ to find ' + K + '.', ans: [Kv],
          hint: kind === 'add' ? 'How far did A move up or down?' : kind === 'mul' ? 'What times ' + num(A[1]) + ' gives ' + num(A2[1]) + '?' : 'What times ' + num(A2[0]) + ' gives ' + num(A[0]) + '?', why: kWhy,
          trap: kind === 'in' ? { v: [1 / Kv], say: 'Inside works the opposite way: ' + F + '(' + K + X + ') with ' + K + ' = ' + num(Kv) + ' ' + (Kv > 1 ? 'squeezes' : 'stretches') + ' the x-values.' } : kind === 'mul' ? { v: [A2[1] - A[1]].filter(function (w) { return !close(w, Kv); }), say: 'The points were multiplied, not shifted: divide.' } : { v: [A2[1]].filter(function (w) { return !close(w, Kv); }), say: 'That is where A′ is. ' + K + ' is how far it moved.' } }
      ],
      verify: function () { return uniqueMatch(pts, kind, Kv) && transformPts(pts, kind, Kv).every(function (q, i) { return kind === 'in' ? close(q[0] * Kv, pts[i][0]) && close(q[1], pts[i][1]) : close(q[0], pts[i][0]); }); }
    };
  }
  // the picture must fit exactly one rule: no other kind or value of k gives the same graph
  function key2(ps) { return ps.map(function (q) { return Math.round(q[0] * 100) + ',' + Math.round(q[1] * 100); }).join(';'); }
  function evalPoly(ps, x) { if (x < ps[0][0] - 1e-9 || x > ps[ps.length - 1][0] + 1e-9) return null; for (var i = 1; i < ps.length; i++) if (x <= ps[i][0] + 1e-9) return ps[i - 1][1] + (ps[i][1] - ps[i - 1][1]) * (x - ps[i - 1][0]) / (ps[i][0] - ps[i - 1][0]); return null; }
  function sameGraph(p1, p2) { var lo1 = p1[0][0], hi1 = p1[p1.length - 1][0], lo2 = p2[0][0], hi2 = p2[p2.length - 1][0]; if (!close(lo1, lo2) || !close(hi1, hi2)) return false; for (var x = lo1; x <= hi1 + 1e-9; x += (hi1 - lo1) / 64) { if (!close(evalPoly(p1, x), evalPoly(p2, x))) return false; } return true; }
  function uniqueMatch(pts, kind, Kv) {
    var ys = pts.map(function (q) { return q[1]; }), mx = Math.max.apply(null, ys), mn = Math.min.apply(null, ys);
    if (mx - mn < 2) return false;
    var target = transformPts(pts, kind, Kv), cands = [], ks = [-4, -3, -2, -1, -0.5, 0.5, 2, 3, 4];
    ks.forEach(function (k) { cands.push(['add', k]); cands.push(['mul', k]); if (k > 0) cands.push(['in', k]); });
    for (var c = 0; c < cands.length; c++) {
      if (cands[c][0] === kind && close(cands[c][1], Kv)) continue;
      var img = transformPts(pts, cands[c][0], cands[c][1]); if (cands[c][0] === 'in' || cands[c][0] === 'mul' && cands[c][1] < 0) img = img.slice().sort(function (a, b) { return a[0] - b[0]; });
      var tg = target.slice().sort(function (a, b) { return a[0] - b[0]; });
      if (sameGraph(img, tg)) return false;
    }
    return key2(target) !== key2(pts);
  }

  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }
  SK[ID] = {
    id: ID, area: 'OA', name: 'Transformations of functions', full: 'Transformations of functions',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'The graph of ' + Y + ' = ' + X + '<sup>2</sup> slides so that its vertex lands on (3, 0), as shown. Which equation is the new graph?',
      fig: { manip: { parent: 'sq', h: 3, fixed: true, hideEq: true } },
      choices: [Y + ' = (' + X + ' − 3)<sup>2</sup>', Y + ' = (' + X + ' + 3)<sup>2</sup>', Y + ' = ' + X + '<sup>2</sup> + 3'], ans: 0,
      after: Y + ' = (' + X + ' − 3)<sup>2</sup>. The new graph has its lowest point where the inside is 0, and ' + X + ' − 3 = 0 when ' + X + ' = 3. So a <b>minus</b> inside moves the graph <b>right</b>. Numbers inside a function move it the opposite way to how they look; numbers outside move it up or down.'
    },
    notes: [
      { text: KS(K) + ' is added <b>outside</b>: ' + G + '(' + X + ') = ' + F + '(' + X + ') + ' + KS(K) + ' moves every point up or down. Slide ' + KS(K) + ' to make ' + G + '(' + X + ') = ' + X + '<sup>2</sup> + 3.',
        manip: { parent: 'sq' },
        blank: { type: 'manip', check: function (s) { return s.k === 3 && s.h === 0 && s.a === 1; }, ans: 'k = 3', fill: function (m) { m.set({ a: 1, h: 0, k: 3 }); }, no: 'Slide k to 3 (keep h = 0 and a = 1).' },
        keep: KS('+ ' + K) + ' outside: shift up ' + K + ' (down if ' + K + ' is negative).' },
      { text: 'So how does the graph of ' + G + '(' + X + ') = ' + X + '<sup>2</sup> − 4 compare with ' + Y + ' = ' + X + '<sup>2</sup>?',
        blank: { type: 'choose', choices: ['Shifted down 4', 'Shifted up 4', 'Shifted right 4'], ans: 0, no: 'Subtracting 4 outside lowers every output by 4: down 4.' },
        keep: X + '<sup>2</sup> − 4: the graph of ' + X + '<sup>2</sup> shifted down 4.' },
      { text: HS(v('h')) + ' is <b>inside</b>, with ' + X + ': ' + G + '(' + X + ') = ' + F + '(' + HS(X + ' − ' + v('h')) + ') moves the graph left or right. Slide ' + HS(v('h')) + ' to make ' + G + '(' + X + ') = (' + X + ' − 2)<sup>2</sup>.',
        manip: { parent: 'sq' },
        blank: { type: 'manip', check: function (s) { return s.h === 2 && s.k === 0 && s.a === 1; }, ans: 'h = 2', fill: function (m) { m.set({ a: 1, h: 2, k: 0 }); }, no: 'Slide h to 2 (keep k = 0 and a = 1). The equation shows (x − 2)².' },
        keep: '(' + HS(X + ' − 2') + ')<sup>2</sup>: shift <b>right</b> 2.' },
      { text: 'Ben says the graph of ' + Y + ' = (' + X + ' + 3)<sup>2</sup> is shifted right 3, because of the + sign. True or false?',
        blank: { type: 'choose', choices: ['True', 'False: (x + 3)² is shifted left 3'], fmt: true, ans: 1, no: 'Slide h to −3: the equation shows (x + 3)² and the graph moves left.' },
        keep: 'Trap: (' + HS(X + ' + 3') + ')<sup>2</sup> shifts <b>left</b> 3. Inside, the sign works the opposite way.' },
      { text: 'Why left? The vertex of ' + X + '<sup>2</sup> is where the inside is 0. For (' + X + ' + 3)<sup>2</sup>, the inside ' + X + ' + 3 is 0 at a negative ' + X + '.',
        blank: { type: 'type', text: 'x + 3 = 0 when x = {{0}}', ans: [-3], no: '−3 + 3 = 0, so the vertex moves to x = −3.' },
        keep: 'Find the vertex: solve inside = 0. ' + X + ' + 3 = 0 at ' + X + ' = {{0}}.' },
      { text: AS(v('a')) + ' multiplies the outputs: ' + AS(v('a') + ' = −1') + ' flips the graph over the x-axis, and |' + v('a') + '| &gt; 1 stretches it. Make ' + G + '(' + X + ') = −' + X + '<sup>2</sup> + 2.',
        manip: { parent: 'sq' },
        blank: { type: 'manip', check: function (s) { return s.a === -1 && s.h === 0 && s.k === 2; }, ans: 'a = −1, k = 2', fill: function (m) { m.set({ a: -1, h: 0, k: 2 }); }, no: 'Slide a to −1 and k to 2 (h stays 0).' },
        keep: AS('a = −1') + ': flip over the x-axis. |' + v('a') + '| &gt; 1: stretch (narrower); |' + v('a') + '| &lt; 1: squash (wider).' },
      { text: 'Adding and multiplying do different things. Which equation moves every point of ' + Y + ' = ' + X + '<sup>2</sup> up 3?',
        blank: { type: 'choose', choices: ['y = x² + 3', 'y = 3x²', 'y = (x + 3)²'], fmt: true, ans: 0, no: 'Adding 3 outside moves every point up 3. 3x² stretches; (x + 3)² moves left.' },
        keep: 'Trap: ' + X + '<sup>2</sup> + 3 shifts up; 3' + X + '<sup>2</sup> stretches. Adding is not stretching.' },
      { text: 'Put it together: ' + G + '(' + X + ') = (' + HS(X + ' − 1') + ')<sup>2</sup> ' + KS('− 5') + ' moves right 1 and down 5.',
        blank: { type: 'type', text: 'Vertex of g: ({{0}}, {{1}})', ans: [1, -5], no: 'Inside: x − 1 = 0 at x = 1. Outside: − 5. Vertex (1, −5).' },
        keep: G + '(' + X + ') = ' + AS(v('a')) + '(' + HS(X + ' − ' + v('h')) + ')<sup>2</sup> + ' + KS(K) + ' has its vertex at (' + HS(v('h')) + ', ' + KS(K) + '). Here ({{0}}, {{1}}).' }
    ],
    example: {
      q: 'How does the graph of ' + G + '(' + X + ') = −(' + X + ' + 2)<sup>2</sup> + 3 compare with the graph of ' + Y + ' = ' + X + '<sup>2</sup>?',
      fig: { manip: { parent: 'sq', a: -1, h: -2, k: 3, fixed: true, hideEq: true } },
      steps: [
        { type: 'mc', raw: true, q: 'The inside is x + 2. The horizontal shift?', choices: ['Left 2', 'Right 2', 'Up 2'], ans: 0 },
        { type: 'mc', raw: true, q: 'The − in front?', choices: ['Reflects it over the x-axis', 'Reflects it over the y-axis', 'Moves it down'], ans: 0 },
        { type: 'mc', raw: true, q: 'The + 3 outside?', choices: ['Up 3', 'Down 3', 'Stretches it by 3'], ans: 0 },
        { type: 'num', lab: 'Vertex: (x, y) =', q: 'The vertex of g?', ans: [-2, 3] }
      ],
      whys: [X + ' + 2 = 0 when ' + X + ' = −2: left 2, the opposite way to the + sign.', 'Every output is multiplied by −1: the graph flips over the x-axis and opens down.', 'Adding outside moves every point up 3.', eq(G + '(−2) = −(0)<sup>2</sup> + 3') + eq(G + '(−2) = 3') + 'Vertex (−2, 3), the highest point.']
    },
    summaryTitle: 'Transformations of functions'
  };
})();
