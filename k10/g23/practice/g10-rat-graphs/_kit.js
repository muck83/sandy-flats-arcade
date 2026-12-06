/* Shared kit for the g10-rat-graphs Practice to 100 skills (g23/practice/g10-rat-graphs/*.js). Exposed as
   window.G23Rat10. It holds:
   - the arithmetic of y = a/(x − h) + k, factored fractions (holes and asymptotes) and y = c·x/(x² + q), self-contained
     so the practice checker can run it without the page (the pictures use g23/ratgraph.js when shown);
   - one question builder per kind (K.Q.<kind>(level, R, recent)), so each skill file and the mixed review use the
     same questions, answer keys, misconception tags and tips (the lesson's tags: h-sign-flip, k-as-h, reflect-missed,
     asymptote-as-wall, asymptote-never-touches, range-all-reals, hole-as-asymptote, asymptote-as-hole,
     inverse-as-linear-decrease, context-domain, calc-error, slip);
   - the whiteboard sketches, following the research: every transformation example starts from the parent y = 1/x and
     writes each move on its own line with the asymptote update beside it ("right 3: x = 0 becomes x = 3"); a three-row
     table near the vertical asymptote justifies each branch before it is drawn; branches are never joined across an
     asymptote; dashed asymptotes are drawn after the table; incorrect examples to critique (Ana's h-sign-flip, Omar's
     hole drawn as an asymptote, Lina's "never touches" on y = x/(x² + 1)).
   Levels: L1 (0-39) graph or table shown; L2 (40-69) less support; L3 (70-89) symbols only; L4 (90-100) contexts and
   non-standard forms such as (2x + 1)/(x − 3). Our own questions and contexts (Riyadh, AISR, Saudi Arabia): no IXL text. */
(function () {
  var M = '−';
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(l, R) { return l[Math.floor(R() * l.length)]; }
  function shuffle(l, R) { var a = l.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fresh(gen, R, recent) { for (var g = 0; g < 150; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } return gen(R); }
  function digits(v) { var n = String(Math.abs(v)).length; return n >= 3 ? ['h', 't', 'o'] : n === 2 ? ['t', 'o'] : ['o']; }
  function num(v) { var r = Math.round(v * 1e6) / 1e6; return (r < 0 ? M : '') + Math.abs(r); }
  function fmt(v) { if (v == null || !isFinite(v)) return 'undefined'; var a = Math.abs(v), s = a >= 1000 ? String(Math.round(a)) : a >= 10 ? String(Math.round(a * 10) / 10) : String(+a.toFixed(4)); return (v < 0 && s !== '0' ? M : '') + s; }
  function xm(h) { return h === 0 ? 'x' : h > 0 ? 'x ' + M + ' ' + h : 'x + ' + (-h); }
  function plusK(k) { return !k ? '' : k > 0 ? ' + ' + k : ' ' + M + ' ' + (-k); }
  function rhs(a, h, k) { return num(a) + '/' + (h === 0 ? 'x' : '(' + xm(h) + ')') + plusK(k); }
  function eq(a, h, k) { return 'y = ' + rhs(a, h, k); }
  function fac(r) { return '(' + xm(r) + ')'; }
  function holeEq(top, bot) { return 'y = ' + top.map(fac).join('') + '/' + (bot.length > 1 ? '(' + bot.map(fac).join('') + ')' : fac(bot[0])); }
  // x² + bx + c from roots r, s (the expanded form a student factors)
  function quad(r, s) { var b = -(r + s), c = r * s; return 'x²' + (b ? (b > 0 ? ' + ' : ' ' + M + ' ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x' : '') + (c ? (c > 0 ? ' + ' : ' ' + M + ' ') + Math.abs(c) : ''); }
  function lin(p, q) { return (p === 1 ? '' : p === -1 ? M : num(p)) + 'x' + (q ? (q > 0 ? ' + ' : ' ' + M + ' ') + Math.abs(q) : ''); }
  function say(t) { return t.replace(/x²/g, 'x squared').replace(/→/g, ' approaches ').replace(/≠/g, ' is not ').replace(/·/g, ' times ').replace(/\//g, ' over ').replace(/−/g, ' minus ').replace(/×/g, ' times ').replace(/÷/g, ' divided by '); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* ---------- the functions ---------- */
  function rec(a, h, k) { return { type: 'recip', a: a, h: h, k: k }; }
  function prod(l, x) { return l.reduce(function (p, r) { return p * (x - r); }, 1); }
  function ev(f, x) {
    if (f.type === 'hole') return f.den.some(function (d) { return Math.abs(x - d) < 1e-12; }) ? NaN : (f.c || 1) * prod(f.num, x) / prod(f.den, x);
    if (f.type === 'cross') return f.c * x / (x * x + f.q);
    return Math.abs(x - f.h) < 1e-12 ? NaN : f.a / (x - f.h) + f.k;
  }
  // after cancelling (what the graph shows), and the vertical asymptotes and holes
  function parts(f) {
    if (f.type === 'hole') { var top = f.num.slice(), bot = [], holes = []; f.den.forEach(function (d) { var i = top.indexOf(d); if (i >= 0) { top.splice(i, 1); holes.push(d); } else bot.push(d); }); return { va: bot, holes: holes, red: function (x) { var d = prod(bot, x); return d === 0 ? NaN : (f.c || 1) * prod(top, x) / d; }, ha: top.length < bot.length ? 0 : top.length === bot.length ? (f.c || 1) : null }; }
    if (f.type === 'cross') return { va: [], holes: [], red: function (x) { return ev(f, x); }, ha: 0 };
    return { va: [f.h], holes: [], red: function (x) { return ev(f, x); }, ha: f.k };
  }
  // a, h, k with |h| ≠ |k|, both non-zero, so every misreading gives a different number
  function genAHK(R, o) {
    o = o || {};
    for (var g = 0; g < 200; g++) {
      var a = o.a != null ? o.a : pick(o.as || [-4, -3, -2, -1, 1, 2, 3, 4], R), h = ri(-5, 5, R), k = ri(-4, 4, R);
      if (!h || !k || Math.abs(h) === Math.abs(k)) continue;
      return { a: a, h: h, k: k };
    }
    return { a: 1, h: 2, k: -1 };
  }
  function moveText(h, k) { var p = []; if (h) p.push((h > 0 ? 'right ' : 'left ') + Math.abs(h)); if (k) p.push((k > 0 ? 'up ' : 'down ') + Math.abs(k)); return p.join(', '); }

  /* ---------- tips ---------- */
  var TIPS = {
    'h-sign-flip': 'Find the x that makes the denominator 0. For x + 2 that is x = −2, not 2.',
    'k-as-h': 'h sits inside the brackets with x: it gives the vertical asymptote x = h. k is added on: it gives the horizontal asymptote y = k.',
    'reflect-missed': 'Check the sign of a (or of the y values): a negative a puts the branches in the other two corners.',
    'asymptote-as-wall': 'Near an asymptote y never stops at a biggest value, and far out it does not settle on one exact value: the dashed line is not part of the graph.',
    'asymptote-never-touches': 'A horizontal asymptote describes the ends of the graph. In the middle the graph can cross it: check the table.',
    'range-all-reals': 'Look for the value that is left out: the x that makes the denominator 0, or the y = k that a/(x − h) + k can never reach.',
    'hole-as-asymptote': 'Cancel first. A factor that cancels leaves a hole (y stays near a number); only a factor left in the denominator gives an asymptote.',
    'asymptote-as-hole': 'This factor is still in the denominator after cancelling, so y blows up there: an asymptote, not a hole.',
    'inverse-as-linear-decrease': 'Inverse variation multiplies: x · y stays the same, so doubling x halves y. It does not go down by a fixed amount.',
    'context-domain': 'Think about what the letter counts: you cannot share among 2.5 friends or print −3 shirts.',
    'calc-error': 'Write the equation first, then check each step: substitute, simplify, and look at the sign.',
    'slip': 'Very close: check the arithmetic and the sign.'
  };
  function tip(tag) { return TIPS[tag] || ''; }

  /* ---------- question pictures (built when shown; g23/ratgraph.js is on the practice page) ---------- */
  function node(html, cls) { var n = document.createElement('div'); n.className = cls || 'rg-fig'; n.innerHTML = html; return n; }
  function has() { return !!(window.G23Fig && G23Fig.ratgraph); }
  function figGraph(cfg, capt) { return { node: function () { return node((has() ? G23Fig.ratgraph(cfg) : '') + (capt ? '<p class="rg-cap">' + capt + '</p>' : '')); } }; }
  function figTable(f, xs, capt, extra) { return { node: function () { return node(has() ? G23Fig.ztable(Object.assign({ f: f, xs: xs, caption: capt }, extra || {})) : ''); } }; }
  function figGraphTable(cfg, f, xs, tcap) { return { node: function () { return node(has() ? G23Fig.ratgraph(cfg) + G23Fig.ztable({ f: f, xs: xs, caption: tcap }) : ''); } }; }
  function figBig(html, capt) { return { node: function () { return node('<p class="rg-big">' + html + '</p>' + (capt ? '<p class="rg-cap">' + capt + '</p>' : '')); } }; }
  function figEq(f, capt) { return { node: function () { return node('<p class="rg-big">' + (window.G23RatGraph ? G23RatGraph.eqHTML(f) : '') + '</p>' + (capt ? '<p class="rg-cap">' + capt + '</p>' : '')); } }; }
  function figFour(cfgs) { return { node: function () { return node('<div class="rg-four">' + (has() ? cfgs.map(function (c) { return G23Fig.ratgraph(Object.assign({ W: 220, H: 180 }, c)); }).join('') : '') + '</div>'); } }; }

  /* ---------- whiteboard drawing (600 x 340 board) ---------- */
  var C = { ink: '#22313F', h: '#B03A2E', k: '#1F6FB2', a: '#C2571A', hole: '#7A3E9D', good: '#2E7D4F', grey: '#5A6573', faint: '#AEB6C0' };
  function TX(x, y, txt, col, cls, anchor) { var t = { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': anchor || 'middle', cls: cls || 'small', txt: txt }; if (col) t.style = 'fill:' + col; return t; }
  function lineAt(i) { return 46 + i * 40; }
  function W(i, txt, col) { return TX(450, lineAt(i), txt, col || C.ink); }
  // a graph in the left part of the board; window X, Y (default −8..8)
  function wbGraph(o) {
    o = o || {}; var box = o.box || [22, 14, 298, 326], X = o.x || [-8, 8], Y = o.y || [-8, 8];
    var sx = (box[2] - box[0]) / (X[1] - X[0]), sy = (box[3] - box[1]) / (Y[1] - Y[0]);
    function px(x) { return box[0] + (x - X[0]) * sx; } function py(y) { return box[1] + (Y[1] - y) * sy; }
    function r(v) { return Math.round(v * 10) / 10; }
    function axes() {
      var ax = X[0] <= 0 && X[1] >= 0 ? px(0) : box[0], ay = Y[0] <= 0 && Y[1] >= 0 ? py(0) : box[3], d = 'M' + box[0] + ' ' + r(ay) + ' L' + box[2] + ' ' + r(ay) + ' M' + r(ax) + ' ' + box[1] + ' L' + r(ax) + ' ' + box[3], step = o.tick || ((X[1] - X[0]) > 20 ? (X[1] - X[0]) / 4 : 2), out;
      for (var g = Math.ceil(X[0] / step) * step; g <= X[1]; g += step) if (g) d += ' M' + r(px(g)) + ' ' + r(ay - 5) + ' L' + r(px(g)) + ' ' + r(ay + 5);
      for (g = Math.ceil(Y[0] / (o.ytick || step)) * (o.ytick || step); g <= Y[1]; g += (o.ytick || step)) if (g) d += ' M' + r(ax - 5) + ' ' + r(py(g)) + ' L' + r(ax + 5) + ' ' + r(py(g));
      out = [{ t: 'path', d: d, cls: 'axis' }];
      // the two scale numbers: below the x-axis (above it when the axis is at the foot of the board), left of the y-axis, with a board-coloured halo
      var lx = o.lab || 4, xl = TX(px(lx), ay + 22 > 334 ? ay - 12 : ay + 22, String(lx), C.grey, 'tick'), yl = TX(ax - 9, py(o.ylab || lx) + 8, String(o.ylab || lx), C.grey, 'tick', 'end');
      [xl, yl].forEach(function (t) { t.style += ';paint-order:stroke;stroke:#FDFDFB;stroke-width:7px;stroke-linejoin:round'; out.push(t); });
      return out;
    }
    // one path per branch (subpaths restart when the curve leaves the board): never joined across an asymptote
    function curve(f, col, from, to) {
      var P = parts(f), cuts = P.va.concat(P.holes).filter(function (v) { return v > X[0] && v < X[1]; }).sort(function (a, b) { return a - b; }), ends = [from != null ? from : X[0]].concat(cuts.filter(function (c) { return (from == null || c > from) && (to == null || c < to); }), [to != null ? to : X[1]]), out = [];
      for (var i = 0; i < ends.length - 1; i++) {
        var L = ends[i] + (cuts.indexOf(ends[i]) >= 0 ? 0.02 : 0), Rr = ends[i + 1] - (cuts.indexOf(ends[i + 1]) >= 0 ? 0.02 : 0), d = '', pen = false;
        for (var j = 0; j <= 160; j++) { var t = j / 160, u = 0.5 - 0.5 * Math.cos(Math.PI * t), x = L + (Rr - L) * u, y = P.red(x); if (!isFinite(y) || y < Y[0] || y > Y[1]) { pen = false; continue; } d += (pen ? ' L' : ' M') + r(px(x)) + ' ' + r(py(y)); pen = true; }
        if (d) out.push({ t: 'path', d: d.trim(), style: 'stroke:' + (col || C.ink) + ';stroke-width:4' });
      }
      return out;
    }
    // dashed lines drawn as short pen strokes (the pen animation would undo a dash pattern)
    function dashV(x, col) { var d = ''; for (var y = box[1]; y < box[3]; y += 16) d += 'M' + r(px(x)) + ' ' + y + ' L' + r(px(x)) + ' ' + Math.min(box[3], y + 9) + ' '; return { t: 'path', d: d.trim(), style: 'stroke:' + (col || C.h) + ';stroke-width:3' }; }
    function dashH(y, col) { var d = ''; for (var x = box[0]; x < box[2]; x += 16) d += 'M' + x + ' ' + r(py(y)) + ' L' + Math.min(box[2], x + 9) + ' ' + r(py(y)) + ' '; return { t: 'path', d: d.trim(), style: 'stroke:' + (col || C.k) + ';stroke-width:3' }; }
    function ring(x, y, col) { return { t: 'circle', cx: r(px(x)), cy: r(py(y)), r: 7, cls: 'ring', style: 'stroke:' + (col || C.hole) + ';fill:#fff' }; }
    function dot(x, y, cls) { return { t: 'circle', cx: r(px(x)), cy: r(py(y)), r: 6, cls: cls || 'dotmark' }; }
    function lab(x, y, txt, col, anchor) { return TX(px(x), py(y), txt, col, 'small', anchor); }
    return { px: px, py: py, axes: axes, curve: curve, dashV: dashV, dashH: dashH, ring: ring, dot: dot, lab: lab, X: X, Y: Y };
  }
  // from the parent y = 1/x to y = a/(x − h) + k, one move per line, with a three-row table near the asymptote
  function transformBoard(a, h, k, title) {
    var g = wbGraph(), steps = [], parent = rec(1, 0, 0), f = rec(a, h, k), i = 0;
    steps.push({ say: 'Start from the parent graph, y = 1 over x. Its asymptotes are x = 0 and y = 0.', ink: g.axes().concat(g.curve(parent, C.faint), [W(i++, 'y = 1/x: x = 0, y = 0', C.grey)]) });
    if (a !== 1) steps.push({ say: a < 0 ? 'a is ' + num(a) + ': the negative sign reflects the branches into the other two corners' + (Math.abs(a) > 1 ? ', and ' + Math.abs(a) + ' stretches them away from the asymptotes.' : '.') : 'a is ' + a + ': the branches stretch away from the asymptotes. The asymptotes do not move.', ink: [W(i++, (a < 0 ? 'reflect' : '') + (a < 0 && Math.abs(a) > 1 ? ', ' : '') + (Math.abs(a) > 1 ? 'stretch ×' + Math.abs(a) : '') + ': ' + eq(a, 0, 0), C.a)] });
    steps.push({ say: 'Move ' + (h > 0 ? 'right ' : 'left ') + Math.abs(h) + ', because x ' + (h > 0 ? 'minus ' + h : 'plus ' + (-h)) + ' is 0 when x = ' + num(h) + '. The vertical asymptote x = 0 becomes x = ' + num(h) + '.', ink: [W(i++, (h > 0 ? 'right ' : 'left ') + Math.abs(h) + ': x = 0 → x = ' + num(h), C.h)] });
    steps.push({ say: 'Move ' + (k > 0 ? 'up ' : 'down ') + Math.abs(k) + '. The horizontal asymptote y = 0 becomes y = ' + num(k) + '.', ink: [W(i++, (k > 0 ? 'up ' : 'down ') + Math.abs(k) + ': y = 0 → y = ' + num(k), C.k), g.dashV(h), g.dashH(k)] });
    var xs = [h + 0.1, h + 0.01, h + 0.001], ys = xs.map(function (x) { return ev(f, x); });
    steps.push({ say: 'Check just to the right of x = ' + num(h) + ': y is ' + ys.map(fmt).join(', then ') + '. So the right branch ' + (a > 0 ? 'shoots up' : 'drops down') + ' beside the asymptote.', ink: [W(i, 'x: ' + xs.map(fmt).join(', '), C.grey), W(i + 1, 'y: ' + ys.map(fmt).join(', '), C.grey)] });
    i += 2;
    steps.push({ say: 'Draw each branch on its own, without joining them across the asymptote. Far out, y gets as close to ' + num(k) + ' as we like.', ink: g.curve(f, C.ink).concat([W(i, eq(a, h, k), C.good)]) });
    return { title: title || 'From y = 1/x to ' + eq(a, h, k), steps: steps };
  }
  // the incorrect example to critique: Ana reads the sign straight off the bracket
  function anaBoard(a, h, k) {
    var g = wbGraph(), f = rec(a, h, k), wrong = -h, xs = [h - 0.01, h, h + 0.01];
    return { title: 'Find the mistake', steps: [
      { say: 'Ana says ' + eq(a, h, k) + ' has its vertical asymptote at x = ' + num(wrong) + '. Let\'s test it.', ink: [W(0, eq(a, h, k)), W(1, 'Ana: x = ' + num(wrong) + ' ✗', '#C0392B')] },
      { say: 'Put x = ' + num(wrong) + ' into the denominator: ' + xm(h).replace('x', num(wrong)) + ' is ' + num(wrong - h) + ', not 0. So y has a value there.', ink: [W(2, xm(h).replace('x', '(' + num(wrong) + ')') + ' = ' + num(wrong - h), C.grey)] },
      { say: 'The denominator is 0 when x = ' + num(h) + '. Near it the table blows up, and at it y is undefined.', ink: [W(3, 'x: ' + xs.map(fmt).join(', '), C.grey), W(4, 'y: ' + xs.map(function (x) { return fmt(ev(f, x)); }).join(', '), C.grey)] },
      { say: 'So the vertical asymptote is x = ' + num(h) + '. Ana read the number in the bracket without solving ' + xm(h) + ' = 0.', ink: g.axes().concat([g.dashV(h), g.dashH(k)], g.curve(f), [W(5, 'x = ' + num(h) + ' ✓', C.good)]) }] };
  }

  /* ---------- question builders ---------- */
  var Q = {};
  // autoFrac: g23/practice.js draws plain fractions (2/(x + 3), 360/s) stacked in everything the student reads, the
  // whiteboard included; q.choices and q.say stay plain text
  function base(key, kind, level, text) { return { key: key, kind: kind, level: level, text: text, say: say(text), tools: [], autoFrac: true }; }
  function choice(q, list, R) {
    var opts = shuffle(list, R); q.input = 'choice'; q.choices = opts.map(function (o) { return o[0]; }); q.ans = opts.map(function (o) { return o[1] === null; }).indexOf(true);
    q.tags = opts.map(function (o) { return o[1]; }); q.check = function (i) { return i === q.ans; }; q.detect = function (i) { return i === q.ans ? null : q.tags[i] || 'calc-error'; };
    return q;
  }
  function dial(q, ans, det, signed) { q.ans = ans; q.places = digits(ans); q.signed = !!signed; q.check = function (v) { return v === q.ans; }; q.detect = function (v) { return v === q.ans ? null : det(v) || (Math.abs(v - q.ans) === 1 ? 'slip' : 'calc-error'); }; return q; }

  // 1. inverse variation: constant product
  var KS = [12, 18, 24, 30, 36, 48, 60, 72, 90, 120];
  Q.inverse = function (level, R, recent) {
    return fresh(function (R) {
      var story = level >= 4 && R() < 0.7, k, x1, x2, x3, ctx = null;
      if (story) {
        ctx = pick([{ k: [120, 240, 360, 480, 600], x: [2, 3, 4, 5, 6, 8, 10, 12], t: 'A desert-camp trip costs {k} riyals, shared equally. With {x1} friends each pays {y1} riyals. How much does each pay with {x3} friends?' },
          { k: [120, 240, 360, 480], x: [40, 60, 80, 120], t: 'A drive from Riyadh takes {y1} hours at {x1} km/h. How many hours does the same drive take at {x3} km/h?' }], R);
        k = pick(ctx.k, R); var xs = ctx.x.filter(function (x) { return k % x === 0; }); if (xs.length < 2) return null; x1 = pick(xs, R); x3 = pick(xs, R); if (x3 === x1) return null;
      } else {
        k = pick(KS, R); var ds = []; for (var d = 1; d <= (level <= 2 ? 12 : 20); d++) if (k % d === 0) ds.push(d); x1 = pick(ds, R); x2 = pick(ds, R); x3 = pick(ds, R);
        if (x1 === x2 || x2 === x3 || x1 === x3 || x2 < x1) return null;
      }
      var y1 = k / x1, ans = k / x3, kind = story ? 'inv-story' : level === 1 ? 'inv-table' : level === 2 ? (R() < 0.6 ? 'inv-table' : 'inv-k') : 'inv-words';
      var linv = x2 ? y1 + (k / x2 - y1) / (x2 - x1) * (x3 - x1) : null, direct = y1 * x3 / x1;
      if (kind === 'inv-k') {
        var q = base('invk' + k + '-' + x1, kind, level, 'y varies inversely with x, and y = ' + y1 + ' when x = ' + x1 + '. What is k in y = k/x?');
        q.fig = figBig('y = k/x<br><small>x = ' + x1 + ', y = ' + y1 + '</small>');
        dial(q, k, function (v) { return v === x1 + y1 ? 'inverse-as-linear-decrease' : v === y1 / x1 ? 'calc-error' : null; });
        q.explain = { steps: ['In y = k/x, k = x · y.', 'k = ' + x1 + ' × ' + y1 + ' = ' + k + '.'] };
        q.p = { k: k, x1: x1, y1: y1 }; return q;
      }
      var text = kind === 'inv-story' ? ctx.t.replace('{k}', k).replace('{x1}', x1).replace('{y1}', y1).replace('{x3}', x3) : kind === 'inv-words' ? 'y varies inversely with x, and y = ' + y1 + ' when x = ' + x1 + '. Find y when x = ' + x3 + '.' : 'y varies inversely with x. Find the missing y.';
      var q2 = base('inv' + kind + k + '-' + x1 + '-' + x3, kind, level, text);
      if (kind === 'inv-table') q2.fig = figTable(rec(k, 0, 0), [x1, x2, x3], level === 1 ? 'x · y is the same in every column' : '', { hide: [2], xy: level === 1 });
      else if (kind === 'inv-words') q2.fig = figBig('x = ' + x1 + ' → y = ' + y1 + '<br>x = ' + x3 + ' → y = ?');
      dial(q2, ans, function (v) { return linv != null && v === linv ? 'inverse-as-linear-decrease' : v === direct ? 'calc-error' : null; });
      q2.p = { k: k, x1: x1, x2: x2, x3: x3, y1: y1 };
      q2.tip = function (tag) { return tag === 'inverse-as-linear-decrease' ? 'x · y stays ' + k + '. Going from x = ' + x1 + ' to x = ' + x3 + ' multiplies x by ' + num(x3 / x1) + ', so y is divided by the same: ' + k + ' ÷ ' + x3 + ' = ' + ans + '.' : tag === 'calc-error' ? 'Check: x · y must stay ' + k + ', so y = ' + k + ' ÷ ' + x3 + '. (If y grew with x, that would be direct variation.)' : tip(tag); };
      q2.explain = { steps: ['Inverse variation: x · y stays the same. ' + x1 + ' × ' + y1 + ' = ' + k + '.', 'So y = ' + k + ' ÷ ' + x3 + ' = ' + ans + '.'] };
      return q2;
    }, R, recent);
  };
  // 2. behaviour from a zoom table
  function dirText(s) { return s > 0 ? 'y grows without bound' : 'y falls without bound'; }
  Q.behaviour = function (level, R, recent) {
    return fresh(function (R) {
      var r = R(), kind = level >= 4 ? (r < 0.3 ? 'hole' : r < 0.45 ? 'cross' : r < 0.75 ? 'near' : 'far') : r < 0.6 ? 'near' : 'far', q;
      if (kind === 'hole') {
        var s = ri(-4, 4, R), rr = ri(-4, 4, R); if (rr === s || !rr || rr - s === 0) return null;
        var fh = { type: 'hole', num: [rr, s], den: [rr] }, Y = rr - s, xsH = [rr + 0.1, rr + 0.01, rr + 0.001];
        q = base('bh' + rr + s, kind, level, holeEq([rr, s], [rr]) + '. As x gets closer to ' + num(rr) + ', what does y do?');
        q.fig = figTable(fh, xsH, 'x getting closer to ' + num(rr));
        choice(q, [['y gets as close to ' + num(Y) + ' as we like', null], ['y grows without bound', 'hole-as-asymptote'], ['y gets as close to 0 as we like', 'calc-error']], R);
        q.p = { f: fh, Y: Y }; q.explain = { steps: ['(' + xm(rr) + ') cancels, leaving y = ' + xm(s) + '.', 'Near x = ' + num(rr) + ', y gets as close to ' + num(rr) + ' ' + (s > 0 ? M + ' ' + s : '+ ' + (-s)) + ' = ' + num(Y) + ' as we like: a hole, not an asymptote.'] };
        return q;
      }
      if (kind === 'cross') {
        var c = pick([2, 3, 4, 6, 8], R), qq = pick([1, 4, 9], R), fc = { type: 'cross', c: c, q: qq };
        q = base('bc' + c + qq, kind, level, 'y = ' + c + 'x/(x² + ' + qq + '). As x grows, what does y do?');
        q.fig = figTable(fc, [10, 100, 1000, 10000], 'far out');
        choice(q, [['y gets as close to 0 as we like', null], ['y grows without bound', 'asymptote-as-wall'], ['y gets as close to ' + c + ' as we like', 'calc-error']], R);
        q.p = { f: fc }; q.explain = { steps: ['Far out, x² + ' + qq + ' grows much faster than ' + c + 'x.', 'So y gets as close to 0 as we like: the horizontal asymptote is y = 0.'] };
        return q;
      }
      var P = genAHK(R), f = rec(P.a, P.h, P.k), side = kind === 'near' ? (R() < 0.6 ? 1 : -1) : (R() < 0.7 ? 1 : -1);
      var xs = kind === 'near' ? [P.h + side * 0.1, P.h + side * 0.01, P.h + side * 0.001].map(function (x) { return Math.round(x * 1e4) / 1e4; }) : (side > 0 ? [10, 100, 1000, 10000] : [-10, -100, -1000, -10000]);
      var where = kind === 'near' ? 'As x gets closer to ' + num(P.h) + ' from the ' + (side > 0 ? 'right' : 'left') : side > 0 ? 'As x grows' : 'As x falls far below 0';
      q = base('b' + kind + side + P.a + P.h + P.k, kind, level, eq(P.a, P.h, P.k) + '. ' + where + ', what does y do?');
      var tcap = kind === 'near' ? 'x getting closer to ' + num(P.h) : 'far out';
      q.fig = level === 1 ? figGraphTable({ f: f, asymText: 'short', W: 300, H: 250 }, f, xs, tcap) : figTable(f, xs, tcap);
      var sg = side * (P.a > 0 ? 1 : -1);
      if (kind === 'near') choice(q, [[dirText(sg), null], [dirText(-sg), 'reflect-missed'], ['y gets as close to ' + num(P.k) + ' as we like', 'k-as-h'], ['y reaches a ' + (sg > 0 ? 'highest' : 'lowest') + ' value and stops', 'asymptote-as-wall']], R);
      else choice(q, [['y gets as close to ' + num(P.k) + ' as we like', null], ['y gets as close to ' + num(P.h) + ' as we like', 'k-as-h'], ['y grows without bound', 'asymptote-as-wall'], ['y gets as close to 0 as we like', 'calc-error']], R);
      q.p = { f: f, side: side, sg: sg };
      q.explain = { steps: kind === 'near' ? ['Near x = ' + num(P.h) + ' the denominator ' + xm(P.h) + ' is tiny, so ' + num(P.a) + '/(' + xm(P.h) + ') is huge.', 'On the ' + (side > 0 ? 'right' : 'left') + ' the y values are ' + xs.map(function (x) { return fmt(ev(f, x)); }).join(', ') + ': ' + dirText(sg) + '. x = ' + num(P.h) + ' is a vertical asymptote.'] :
        ['Far out, ' + num(P.a) + '/(' + xm(P.h) + ') gets as close to 0 as we like.', 'So y gets as close to ' + num(P.k) + ' as we like: the horizontal asymptote is y = ' + num(P.k) + '.'] };
      q.tip = function (tag) { return tag === 'reflect-missed' ? 'Read the sign of the y values in the table: they are ' + (sg > 0 ? 'positive' : 'negative') + ' and getting bigger in size.' : tip(tag); };
      return q;
    }, R, recent);
  };
  // 3. asymptotes from the equation
  Q.asym = function (level, R, recent) {
    return fresh(function (R) {
      var ha = R() < 0.5, q;
      if (level >= 4 && R() < 0.6) {
        // (p·x + q)/(x − h) = p + r/(x − h)
        var p = pick([2, 3, 4, -2], R), h = ri(-5, 5, R), c = ri(-6, 6, R), r = c + p * h;
        if (!h || !c || !r || h === p || c === p || c === h || -h === p) return null;
        var e = 'y = (' + lin(p, c) + ')/(' + xm(h) + ')';
        q = base('a4' + (ha ? 'h' : 'v') + p + h + c, ha ? 'ha2' : 'va2', level, e + '. What is the ' + (ha ? 'horizontal asymptote? y = ?' : 'vertical asymptote? x = ?'));
        q.fig = figBig(e);
        dial(q, ha ? p : h, ha ? function (v) { return v === h ? 'k-as-h' : v === c ? 'calc-error' : null; } : function (v) { return v === -h ? 'h-sign-flip' : v === p ? 'k-as-h' : null; }, true);
        q.p = { p: p, h: h, c: c, r: r, ha: ha };
        q.explain = { steps: ha ? ['Rewrite: ' + lin(p, c) + ' = ' + p + '(' + xm(h) + ') ' + (r >= 0 ? '+ ' + r : M + ' ' + (-r)) + '.', 'So y = ' + p + ' ' + (r >= 0 ? '+ ' : M + ' ') + Math.abs(r) + '/(' + xm(h) + '). Far out y gets as close to ' + num(p) + ' as we like: y = ' + num(p) + '.'] : ['The denominator ' + xm(h) + ' is 0 when x = ' + num(h) + ', and the numerator is not 0 there.', 'Vertical asymptote: x = ' + num(h) + '.'] };
        return q;
      }
      var P = genAHK(R), kfirst = level >= 3 && R() < 0.4, e2 = kfirst ? 'y = ' + num(P.k) + ' + ' + rhs(P.a, P.h, 0).replace(/^−/, '(−') + (P.a < 0 ? ')' : '') : eq(P.a, P.h, P.k);
      if (kfirst && P.a < 0) e2 = 'y = ' + num(P.k) + ' ' + M + ' ' + rhs(-P.a, P.h, 0);
      q = base('a' + (ha ? 'h' : 'v') + (kfirst ? 'f' : '') + P.a + P.h + P.k, ha ? 'ha' : 'va', level, e2 + '. What is the ' + (ha ? 'horizontal asymptote? y = ?' : 'vertical asymptote? x = ?'));
      var f = rec(P.a, P.h, P.k);
      q.fig = level === 1 ? figGraph({ f: f, asym: 'hide', eq: true, W: 300, H: 260 }, 'The asymptote lines are not drawn.') : level === 2 ? figEq(f) : figBig(e2);
      dial(q, ha ? P.k : P.h, ha ? function (v) { return v === P.h ? 'k-as-h' : v === -P.k ? 'calc-error' : null; } : function (v) { return v === -P.h ? 'h-sign-flip' : v === P.k ? 'k-as-h' : null; }, true);
      q.p = { a: P.a, h: P.h, k: P.k, ha: ha };
      q.explain = { steps: ha ? ['Far out, ' + rhs(P.a, P.h, 0) + ' gets as close to 0 as we like.', 'So y gets as close to ' + num(P.k) + ' as we like: y = ' + num(P.k) + '.'] : ['Solve ' + xm(P.h) + ' = 0: x = ' + num(P.h) + '.', 'There y is undefined and blows up: x = ' + num(P.h) + '.'] };
      q.tip = function (tag) { return tag === 'h-sign-flip' ? 'Test x = ' + num(-P.h) + ': ' + xm(P.h).replace('x', '(' + num(-P.h) + ')') + ' = ' + num(-2 * P.h) + ', not 0. The denominator is 0 at x = ' + num(P.h) + '.' : tip(tag); };
      return q;
    }, R, recent);
  };
  // 4. transformations of y = 1/x
  function stretchText(a) { return (a < 0 ? 'reflect' : 'no reflection') + (Math.abs(a) > 1 ? ', stretch ×' + Math.abs(a) : ''); }
  Q.transform = function (level, R, recent) {
    return fresh(function (R) {
      var r = R(), kind = level === 1 ? 'describe' : level === 2 ? (r < 0.5 ? 'fromgraph' : 'describe') : level === 3 ? (r < 0.5 ? 'describe-a' : 'fromgraph') : (r < 0.4 ? 'toeq' : r < 0.7 ? 'describe-a' : 'fromgraph');
      var P = genAHK(R, kind === 'describe' ? { a: 1 } : kind === 'describe-a' || kind === 'toeq' ? { as: [-3, -2, -1, 2, 3] } : {}), q, list;
      if (kind === 'describe') {
        q = base('td' + P.h + P.k, kind, level, 'How do you move the graph of y = 1/x to get ' + eq(1, P.h, P.k) + '?');
        q.fig = figBig('y = 1/x &nbsp;→&nbsp; ' + eq(1, P.h, P.k));
        list = [[moveText(P.h, P.k), null], [moveText(-P.h, P.k), 'h-sign-flip'], [moveText(P.k, P.h), 'k-as-h'], [moveText(-P.h, -P.k), 'h-sign-flip']];
      } else if (kind === 'describe-a') {
        q = base('tda' + P.a + P.h + P.k, kind, level, 'Which steps turn y = 1/x into ' + eq(P.a, P.h, P.k) + '?');
        q.fig = figBig('y = 1/x &nbsp;→&nbsp; ' + eq(P.a, P.h, P.k));
        var st = stretchText(P.a); list = [[st + '; ' + moveText(P.h, P.k), null], [stretchText(-P.a) + '; ' + moveText(P.h, P.k), 'reflect-missed'], [st + '; ' + moveText(-P.h, P.k), 'h-sign-flip'], [st + '; ' + moveText(P.k, P.h), 'k-as-h']];
      } else if (kind === 'toeq') {
        q = base('tq' + P.a + P.h + P.k, kind, level, 'The graph of y = 1/x is changed: ' + stretchText(P.a) + ', then ' + moveText(P.h, P.k) + '. Which equation is it?');
        q.fig = figBig(cap(stretchText(P.a)) + '<br>' + cap(moveText(P.h, P.k)));
        list = [[eq(P.a, P.h, P.k), null], [eq(P.a, -P.h, P.k), 'h-sign-flip'], [eq(P.a, P.k, P.h), 'k-as-h'], [eq(-P.a, P.h, P.k), 'reflect-missed']];
      } else {
        q = base('tg' + P.a + P.h + P.k, kind, level, 'Which equation matches this graph?');
        q.fig = figGraph({ f: rec(P.a, P.h, P.k), asymText: level <= 2 ? 'short' : 'none', W: 320, H: 280 });
        list = [[eq(P.a, P.h, P.k), null], [eq(P.a, -P.h, P.k), 'h-sign-flip'], [eq(P.a, P.k, P.h), 'k-as-h'], [eq(-P.a, P.h, P.k), 'reflect-missed']];
      }
      choice(q, list, R); q.p = P;
      q.explain = { steps: ['In y = a/(x − h) + k: x − h = 0 at x = ' + num(P.h) + ', so the graph moves ' + moveText(P.h, 0) + ' (vertical asymptote x = ' + num(P.h) + ').', 'k = ' + num(P.k) + ' moves it ' + moveText(0, P.k) + ' (horizontal asymptote y = ' + num(P.k) + ').', P.a < 0 ? 'a = ' + num(P.a) + ' is negative: the branches are reflected into the other two corners.' : 'a = ' + P.a + ' is positive: the branches stay in the top-right and bottom-left corners of the asymptotes.'] };
      return q;
    }, R, recent);
  };
  // 5. domain and range
  Q.domain = function (level, R, recent) {
    return fresh(function (R) {
      var q;
      if (level >= 4 && R() < 0.4) {
        var r = ri(-4, 4, R), s = ri(-4, 4, R), t = ri(-4, 4, R); if (r === s || r === t || s === t || !r || !t) return null;
        var fh = { type: 'hole', num: [r, s], den: [r, t] };
        q = base('dh' + r + s + t, 'domhole', level, 'What is the domain of ' + holeEq([r, s], [r, t]) + '?');
        q.fig = figBig(holeEq([r, s], [r, t]));
        var lo = Math.min(r, t), hi = Math.max(r, t);
        choice(q, [['all real x except ' + num(lo) + ' and ' + num(hi), null], ['all real x except ' + num(t), 'range-all-reals'], ['all real x except ' + num(r), 'calc-error'], ['all real numbers', 'range-all-reals']], R);
        q.p = { f: fh, r: r, t: t };
        q.tip = function (tag) { return tag === 'range-all-reals' ? 'Both factors of the denominator make it 0. A cancelled factor still leaves its x out of the domain: that is the hole.' : 'x = ' + num(t) + ' makes the denominator 0 too, so it is left out as well.'; };
        q.explain = { steps: ['The denominator (' + xm(r) + ')(' + xm(t) + ') is 0 at x = ' + num(r) + ' and x = ' + num(t) + '.', '(' + xm(r) + ') cancels, so x = ' + num(r) + ' is a hole, but it is still left out.', 'Domain: all real x except ' + num(lo) + ' and ' + num(hi) + '.'] };
        return q;
      }
      var P = genAHK(R), ran = R() < 0.5, f = rec(P.a, P.h, P.k);
      q = base((ran ? 'dr' : 'dd') + P.a + P.h + P.k, ran ? 'ran' : 'dom', level, 'What is the ' + (ran ? 'range' : 'domain') + ' of ' + eq(P.a, P.h, P.k) + '?');
      q.fig = level === 1 ? figGraph({ f: f, asymText: 'short', W: 300, H: 260 }) : level === 2 ? figGraph({ f: f, asym: 'hide', W: 300, H: 260 }, eq(P.a, P.h, P.k)) : figBig(eq(P.a, P.h, P.k));
      if (ran) choice(q, [['all real y except ' + num(P.k), null], ['all real numbers', 'range-all-reals'], ['all real y except ' + num(P.h), 'k-as-h'], ['all real y ' + (P.a > 0 ? 'above ' : 'below ') + num(P.k), 'asymptote-as-wall']], R);
      else choice(q, [['all real x except ' + num(P.h), null], ['all real x except ' + num(-P.h), 'h-sign-flip'], ['all real x except ' + num(P.k), 'k-as-h'], ['all real numbers', 'range-all-reals']], R);
      q.p = { a: P.a, h: P.h, k: P.k, ran: ran };
      q.tip = function (tag) { return tag === 'asymptote-as-wall' ? 'The graph has two branches, one on each side of y = ' + num(P.k) + ': y takes values both above and below it.' : tip(tag); };
      q.explain = { steps: ran ? [rhs(P.a, P.h, 0) + ' is never 0, so y is never exactly ' + num(P.k) + '.', 'It takes every other value, above and below: range all real y except ' + num(P.k) + '.'] : [xm(P.h) + ' = 0 when x = ' + num(P.h) + ', so that x is left out.', 'Domain: all real x except ' + num(P.h) + '.'] };
      return q;
    }, R, recent);
  };
  // 6. intercepts
  Q.intercepts = function (level, R, recent) {
    return fresh(function (R) {
      var r = R(), kind = level <= 2 ? 'yint' : level === 3 ? (r < 0.6 ? 'xint' : 'yint') : (r < 0.3 ? 'xint2' : r < 0.55 ? 'yint2' : r < 0.8 ? 'xint' : 'yint'), q, ans, e, f;
      if (kind === 'yint2' || kind === 'xint2') {
        var p = pick([1, 2, 3, -2], R), h = ri(-5, 5, R), m = ri(-4, 4, R); if (!h || !m) return null;
        var c = kind === 'yint2' ? -h * m : -p * m; if (!c || c === p * h) return null;
        e = 'y = (' + lin(p, c) + ')/(' + xm(h) + ')'; ans = kind === 'yint2' ? c / -h : -c / p;
        if (ans !== Math.round(ans) || ans === h) return null;
        q = base('i' + kind + p + h + c, kind, level, e + '. Where does the graph cross the ' + (kind === 'yint2' ? 'y-axis? y = ?' : 'x-axis? x = ?'));
        q.fig = figBig(e, kind === 'yint2' ? 'Put x = 0.' : 'Put y = 0: the numerator must be 0.');
        dial(q, ans, kind === 'yint2' ? function (v) { return v === c / h ? 'h-sign-flip' : v === p ? 'k-as-h' : null; } : function (v) { return v === c / p ? 'calc-error' : v === h ? 'k-as-h' : null; }, true);
        q.p = { p: p, h: h, c: c, kind: kind };
        q.explain = { steps: kind === 'yint2' ? ['Put x = 0: y = ' + num(c) + '/(' + num(-h) + ').', 'y = ' + num(ans) + '.'] : ['y = 0 when the numerator is 0 (and the denominator is not): ' + lin(p, c) + ' = 0.', 'x = ' + num(ans) + '.'] };
        return q;
      }
      var P = genAHK(R, { as: [1, 2, 3, -1, -2, -3] }), a;
      if (kind === 'yint') { a = P.h * pick([1, 2, 3, -1, -2, -3], R); if (Math.abs(a) > 12) return null; ans = a / -P.h + P.k; }
      else { a = P.k * pick([1, 2, 3, -1, -2, -3], R); if (Math.abs(a) > 12) return null; ans = P.h - a / P.k; }
      if (ans === P.k || ans === P.h) return null;
      e = eq(a, P.h, P.k); f = rec(a, P.h, P.k);
      var flip = kind === 'yint' ? a / P.h + P.k : P.h + a / P.k;
      if (flip === ans) return null;
      q = base('i' + kind + a + P.h + P.k, kind, level, e + '. Where does the graph cross the ' + (kind === 'yint' ? 'y-axis? y = ?' : 'x-axis? x = ?'));
      q.fig = level === 1 ? figGraph({ f: f, asymText: 'short', W: 300, H: 260 }, 'Put x = 0. The graph lets you check.') : figBig(e, level === 2 ? (kind === 'yint' ? 'Put x = 0.' : 'Put y = 0.') : '');
      dial(q, ans, function (v) { return v === flip ? 'h-sign-flip' : v === P.k ? 'calc-error' : null; }, true);
      q.p = { a: a, h: P.h, k: P.k, kind: kind };
      q.explain = { steps: kind === 'yint' ? ['Put x = 0: y = ' + num(a) + '/(0 ' + (P.h > 0 ? M + ' ' + P.h : '+ ' + (-P.h)) + ')' + plusK(P.k) + '.', '= ' + num(a / -P.h) + plusK(P.k) + ' = ' + num(ans) + '.'] : ['Put y = 0: ' + num(a) + '/(' + xm(P.h) + ') = ' + num(-P.k) + '.', xm(P.h) + ' = ' + num(a) + ' ÷ ' + num(-P.k) + ' = ' + num(-a / P.k) + ', so x = ' + num(ans) + '.'] };
      q.tip = function (tag) { return tag === 'h-sign-flip' ? 'Watch the sign: with x = 0, ' + xm(P.h) + ' becomes ' + num(-P.h) + '.' : tag === 'calc-error' && kind === 'yint' ? 'Substitute x = 0 into the whole equation, then simplify.' : tip(tag); };
      return q;
    }, R, recent);
  };
  // 7. hole or asymptote
  Q.holes = function (level, R, recent) {
    return fresh(function (R) {
      var r = ri(-4, 4, R), s = ri(-4, 4, R), t = ri(-4, 4, R), q;
      if (r === s || r === t || s === t || !r) return null;
      if (level >= 4 && R() < 0.5) {
        var Y = r - s; if (Y === 0 || Y === r) return null;
        q = base('hy' + r + s, 'height', level, holeEq([r, s], [r]) + ' has a hole at x = ' + num(r) + '. How high is the hole? y = ?');
        q.fig = figBig(holeEq([r, s], [r]), 'Cancel, then put x = ' + num(r) + '.');
        dial(q, Y, function (v) { return v === r ? 'hole-as-asymptote' : v === s - r ? 'calc-error' : null; }, true);
        q.p = { r: r, s: s };
        q.tip = function (tag) { return tag === 'hole-as-asymptote' ? 'The hole is at x = ' + num(r) + '; its height is the y-value there after cancelling: y = ' + xm(s) + '.' : tip(tag); };
        q.explain = { steps: ['(' + xm(r) + ') cancels: y = ' + xm(s) + ', with x = ' + num(r) + ' left out.', 'At x = ' + num(r) + ': y = ' + num(r) + (s > 0 ? ' ' + M + ' ' + s : ' + ' + (-s)) + ' = ' + num(Y) + '. The open circle is at (' + num(r) + ', ' + num(Y) + ').'] };
        return q;
      }
      var factor = level >= 3 && R() < 0.7, holeCase = R() < 0.5, top, bot, at, shown;
      if (level === 1) { top = holeCase ? [r, s] : [s]; bot = holeCase ? [r] : [r]; at = r; if (!holeCase) { top = [s]; bot = [r]; } }
      else { top = [r, s]; bot = [r, t]; at = holeCase ? r : t; if (!t) return null; }
      if (factor) {
        // the expanded form: a quadratic over a linear factor, or a linear factor over a quadratic
        if (R() < 0.5) { top = [r, s]; bot = [r]; at = r; holeCase = true; shown = 'y = (' + quad(r, s) + ')/(' + xm(r) + ')'; }
        else { top = [r]; bot = [r, t]; if (!t) return null; at = holeCase ? r : t; shown = 'y = (' + xm(r) + ')/(' + quad(r, t) + ')'; }
      } else shown = holeEq(top, bot);
      var isHole = top.indexOf(at) >= 0 && bot.indexOf(at) >= 0, f = { type: 'hole', num: top, den: bot };
      q = base('ho' + shown + at, factor ? 'factor' : 'what', level, 'What does the graph of ' + shown + ' have at x = ' + num(at) + '?');
      q.fig = level === 1 ? figGraph({ f: f, eq: true, asymText: 'short', W: 300, H: 250 }, 'Purple factors cancel; red ones stay.') : figBig(shown, factor ? 'Factor first.' : '');
      choice(q, isHole ? [['A hole (an open circle)', null], ['A vertical asymptote', 'hole-as-asymptote'], ['Nothing: the graph passes through', 'range-all-reals']] : [['A vertical asymptote', null], ['A hole (an open circle)', 'asymptote-as-hole'], ['Nothing: the graph passes through', 'range-all-reals']], R);
      q.p = { top: top, bot: bot, at: at, isHole: isHole };
      q.tip = function (tag) { return tag === 'range-all-reals' ? 'x = ' + num(at) + ' makes the denominator 0, so it is not in the domain: the graph cannot simply pass through.' : tip(tag); };
      q.explain = { steps: [(factor ? 'Factor: ' + holeEq(top, bot) + '. ' : '') + 'x = ' + num(at) + ' makes ' + fac(at) + ' = 0 in the denominator.', isHole ? fac(at) + ' is also on top, so it cancels: y stays near a number. A hole.' : fac(at) + ' does not cancel, so y blows up near x = ' + num(at) + '. A vertical asymptote.'] };
      return q;
    }, R, recent);
  };
  // 8. which graph? (sketch from the equation)
  Q.sketch = function (level, R, recent) {
    return fresh(function (R) {
      var P = genAHK(R, { as: [-3, -2, -1, 1, 2, 3] }), form = level >= 4 && R() < 0.5, e = eq(P.a, P.h, P.k), key = 's' + P.a + P.h + P.k + (form ? 'f' : '');
      if (form) { var p = P.k, c = P.a - p * P.h; if (!c) return null; e = 'y = (' + lin(p, c) + ')/(' + xm(P.h) + ')'; }
      var cands = [[P.a, P.h, P.k, null], [P.a, -P.h, P.k, 'h-sign-flip'], [P.a, P.k, P.h, 'k-as-h'], [-P.a, P.h, P.k, 'reflect-missed']], order = shuffle([0, 1, 2, 3], R), L = ['A', 'B', 'C', 'D'];
      var q = base(key, 'sketch', level, 'Which graph is ' + e + '?');
      q.fig = figFour(order.map(function (j, i) { var c = cands[j]; return { f: rec(c[0], c[1], c[2]), badge: L[i], asym: level >= 3 ? 'hide' : 'show', asymText: level === 1 ? 'short' : 'none' }; }));
      q.input = 'choice'; q.choices = L.slice(); q.ans = order.indexOf(0); q.tags = order.map(function (j) { return cands[j][3]; });
      q.check = function (i) { return i === q.ans; }; q.detect = function (i) { return i === q.ans ? null : q.tags[i]; };
      q.p = { a: P.a, h: P.h, k: P.k, form: form };
      q.explain = { steps: [(form ? 'Rewrite: ' + e + ' = ' + num(P.k) + ' + ' + rhs(P.a, P.h, 0) + '. ' : '') + 'Vertical asymptote x = ' + num(P.h) + ', horizontal asymptote y = ' + num(P.k) + '.', 'a = ' + num(P.a) + ': the branches are ' + (P.a > 0 ? 'top right and bottom left' : 'top left and bottom right') + ' of where the asymptotes cross.', 'That is graph ' + L[q.ans] + '.'] };
      return q;
    }, R, recent);
  };
  // 9. contexts
  Q.context = function (level, R, recent) {
    return fresh(function (R) {
      var r = R(), kind = level === 1 ? 'share' : level === 2 ? (r < 0.6 ? 'avg' : 'share') : level === 3 ? (r < 0.4 ? 'limit' : r < 0.7 ? 'travel' : 'avg') : (r < 0.35 ? 'domain' : r < 0.6 ? 'limit' : r < 0.8 ? 'travel' : 'avg'), q;
      if (kind === 'share') {
        var T = pick([240, 360, 480, 600, 720], R), ns = [2, 3, 4, 5, 6, 8, 10, 12].filter(function (n) { return T % n === 0; }), n = pick(ns, R), n0 = pick(ns, R); if (n0 === n) return null;
        q = base('cs' + T + n + n0, kind, level, 'A desert-camp tent costs ' + T + ' riyals, shared equally. With ' + n0 + ' friends each pays ' + T / n0 + ' riyals. How much does each pay with ' + n + ' friends?');
        q.fig = figGraph({ f: rec(T, 0, 0), dots: true, x: [0, 13], y: [0, T / 2 + 20], yt: T / 4, xLabel: 'friends n', yLabel: 'riyals each', asym: 'hide', W: 300, H: 240, marks: [[n0, T / n0, n0 + ' friends']] });
        dial(q, T / n, function (v) { return v === T / n0 - (n - n0) ? 'inverse-as-linear-decrease' : v === T / n0 * n / n0 ? 'calc-error' : null; });
        q.p = { T: T, n: n }; q.explain = { steps: ['Each pays total ÷ friends: p = ' + T + '/n.', T + ' ÷ ' + n + ' = ' + T / n + ' riyals.'] };
        return q;
      }
      if (kind === 'avg' || kind === 'limit' || kind === 'domain') {
        var F = pick([200, 300, 400, 500, 600, 1000], R), v = pick([2, 3, 4, 5, 8], R), item = pick([['an AISR club', 'T-shirts', 'shirt'], ['a Riyadh bakery', 'boxes of ma\'amoul', 'box'], ['a school trip', 'tickets', 'ticket']], R);
        var head = cap(item[0]) + ' pays ' + F + ' riyals to set up, then ' + v + ' riyals per ' + item[2] + '. The average cost is C(n) = (' + F + ' + ' + v + 'n)/n.';
        var cfg = { f: rec(F, 0, v), dots: true, dotStep: 5, asym: 'hide', x: [0, 100], y: [0, v * 4 + 12], xt: 20, yt: v * 4 + 12 > 30 ? 10 : 5, xLabel: item[1] + ' n', yLabel: 'C (riyals)', asymText: 'none', W: 300, H: 240 };
        if (kind === 'avg') {
          var nsA = [10, 20, 25, 40, 50, 100].filter(function (x) { return F % x === 0; }), nn = pick(nsA, R);
          q = base('ca' + F + v + nn, kind, level, head + ' What is the average cost when n = ' + nn + '?');
          q.fig = figGraph(cfg); dial(q, F / nn + v, function (x) { return x === F / nn ? 'calc-error' : x === v ? 'asymptote-as-wall' : null; });
          q.p = { F: F, v: v, n: nn }; q.explain = { steps: ['C(' + nn + ') = (' + F + ' + ' + v + ' × ' + nn + ')/' + nn + ' = ' + (F + v * nn) + '/' + nn + '.', '= ' + (F / nn + v) + ' riyals per ' + item[2] + '.'] };
          q.tip = function (tag) { return tag === 'calc-error' ? 'Include the ' + v + ' riyals per ' + item[2] + ': C = ' + F + '/n + ' + v + '.' : tag === 'asymptote-as-wall' ? 'C only gets close to ' + v + ' for very large n. For n = ' + nn + ' work it out: ' + F + '/' + nn + ' + ' + v + '.' : tip(tag); };
          return q;
        }
        if (kind === 'limit') {
          q = base('cl' + F + v + item[2], kind, level, head + ' As n grows, the average cost gets as close as we like to what amount, in riyals?');
          q.fig = figTable(rec(F, 0, v), [10, 100, 1000, 10000], 'C(n) far out'); dial(q, v, function (x) { return x === F ? 'k-as-h' : x === 0 ? 'asymptote-as-wall' : x === F + v ? 'calc-error' : null; });
          q.p = { F: F, v: v }; q.explain = { steps: ['C(n) = ' + F + '/n + ' + v + '.', 'As n grows, ' + F + '/n gets as close to 0 as we like, so C gets as close to ' + v + ' riyals as we like: the horizontal asymptote C = ' + v + '.'] };
          q.tip = function (tag) { return tag === 'k-as-h' ? F + ' riyals is spread over more and more ' + item[1] + ': its share per ' + item[2] + ' shrinks towards 0. What is left is ' + v + '.' : tip(tag); };
          return q;
        }
        q = base('cd' + F + v + item[2], kind, level, head + ' Which values of n make sense for this model?');
        q.fig = figGraph(cfg);
        choice(q, [['n = 1, 2, 3, … (whole numbers)', null], ['all real numbers except 0', 'context-domain'], ['any n above 0, such as 2.5', 'context-domain'], ['n ≥ 0', 'context-domain']], R);
        q.p = { F: F, v: v }; q.explain = { steps: ['n counts ' + item[1] + ', so it is a whole number.', 'n = 0 makes the denominator 0, and negative numbers make no sense: n = 1, 2, 3, …'] };
        return q;
      }
      var d = pick([120, 240, 360, 400, 480, 600], R), sp = [40, 60, 80, 100, 120].filter(function (s) { return d % s === 0; }), s = pick(sp, R), back = R() < 0.4;
      var dest = pick(['Dammam', 'Al Kharj', 'Qassim', 'Al Hofuf'], R);
      if (back) { var tt = d / s; q = base('ct' + d + s + 'b', kind, level, 'A drive of ' + d + ' km from Riyadh to ' + dest + ' takes t = ' + d + '/s hours at s km/h. What speed makes it take ' + tt + ' hours?'); q.fig = figGraph({ f: rec(d, 0, 0), x: [0, 140], y: [0, 16], xt: 20, yt: 4, xLabel: 'speed s', yLabel: 'hours t', asym: 'hide', W: 300, H: 240 }); dial(q, s, function (x) { return x === d * tt ? 'calc-error' : null; }); q.p = { d: d, s: s, t: tt }; q.explain = { steps: [tt + ' = ' + d + '/s, so s = ' + d + ' ÷ ' + tt + '.', 's = ' + s + ' km/h.'] }; return q; }
      q = base('ct' + d + s, kind, level, 'A drive of ' + d + ' km from Riyadh to ' + dest + ' takes t = ' + d + '/s hours at s km/h. How many hours at ' + s + ' km/h?');
      q.fig = figGraph({ f: rec(d, 0, 0), x: [0, 140], y: [0, 16], xt: 20, yt: 4, xLabel: 'speed s', yLabel: 'hours t', asym: 'hide', W: 300, H: 240 });
      dial(q, d / s, function (x) { return x === s / 10 ? 'calc-error' : null; }); q.p = { d: d, s: s }; q.explain = { steps: ['t = ' + d + '/' + s + '.', 't = ' + d / s + ' hours.'] };
      return q;
    }, R, recent);
  };
  // 10. does the graph cross its horizontal asymptote? (true or false, checked with a table)
  Q.cross = function (level, R, recent) {
    return fresh(function (R) {
      var q;
      if (R() < 0.55) {
        var c = pick([2, 3, 4, 6, 8], R), qq = pick([1, 4, 9], R), who = pick(['Rami', 'Hessa', 'Lina', 'Omar'], R), fc = { type: 'cross', c: c, q: qq };
        q = base('x1' + c + qq + who, 'cross', level, who + ' says the graph of y = ' + c + 'x/(x² + ' + qq + ') can never equal 0, because y = 0 is its horizontal asymptote. Use the table. Is ' + who + ' right?');
        q.fig = figTable(fc, [-2, -1, 0, 1, 2, 1000], 'y = ' + c + 'x/(x² + ' + qq + ')');
        choice(q, [['No: y = 0 when x = 0, so the graph crosses y = 0', null], ['Yes: a graph never touches its asymptote', 'asymptote-never-touches']], R);
        q.p = { f: fc }; q.explain = { steps: ['At x = 0: y = ' + c + ' × 0/(0 + ' + qq + ') = 0.', 'Far out y gets as close to 0 as we like (the asymptote), but in the middle the graph crosses y = 0.'] };
        return q;
      }
      var P = genAHK(R);
      q = base('x2' + P.a + P.h + P.k, 'nocross', level, 'Can the graph of ' + eq(P.a, P.h, P.k) + ' ever equal ' + num(P.k) + '?');
      q.fig = figTable(rec(P.a, P.h, P.k), [P.h + 1, P.h + 10, P.h + 100, P.h + 1000], 'y gets close to ' + num(P.k));
      choice(q, [['No: ' + rhs(P.a, P.h, 0) + ' is never 0', null], ['Yes, when x is big enough', 'asymptote-as-wall'], ['Yes, at x = ' + num(P.h), 'k-as-h']], R);
      q.p = { a: P.a, h: P.h, k: P.k }; q.explain = { steps: ['y = ' + num(P.k) + ' would need ' + rhs(P.a, P.h, 0) + ' = 0.', 'A fraction with top ' + num(P.a) + ' is never 0, so this graph never equals ' + num(P.k) + '. (Other graphs, such as y = x/(x² + 1), do cross their horizontal asymptote.)'] };
      return q;
    }, R, recent);
  };

  /* ---------- the answer re-derived from each question's own numbers (for audit) ---------- */
  function audit(q) {
    var p = q.p || {};
    if (/^inv/.test(q.kind)) { if (q.kind === 'inv-k') return q.ans === p.x1 * p.y1 ? '' : 'k'; return q.ans * p.x3 === p.k && p.x1 * p.y1 === p.k ? '' : 'inverse ' + q.ans; }
    if (q.input === 'choice' && q.tags) { if (q.tags[q.ans] !== null) return 'key'; if (q.tags.some(function (t, i) { return i !== q.ans && !t; })) return 'wrong choice untagged'; }
    if (q.kind === 'near' || q.kind === 'far') { var f = p.f, xs = q.kind === 'near' ? [f.h + p.side * 0.001] : [p.side * 1e6], y = ev(f, xs[0]); if (q.kind === 'near' && Math.sign(y - f.k) !== p.sg) return 'direction'; if (q.kind === 'far' && Math.abs(y - f.k) > 1e-4) return 'far'; }
    if (q.kind === 'hole' && Math.abs(ev(p.f, p.f.num[0] + 1e-7) - p.Y) > 1e-4) return 'hole height';
    if (q.kind === 'va' && (q.ans !== p.h || isFinite(ev(rec(p.a, p.h, p.k), p.h)))) return 'va';
    if (q.kind === 'ha' && Math.abs(ev(rec(p.a, p.h, p.k), 1e7) - q.ans) > 1e-5) return 'ha';
    if (q.kind === 'va2' && q.ans !== p.h) return 'va2';
    if (q.kind === 'ha2' && Math.abs((p.p * 1e7 + p.c) / (1e7 - p.h) - q.ans) > 1e-5) return 'ha2';
    if (q.kind === 'yint' && Math.abs(ev(rec(p.a, p.h, p.k), 0) - q.ans) > 1e-9) return 'yint';
    if (q.kind === 'xint' && Math.abs(ev(rec(p.a, p.h, p.k), q.ans)) > 1e-9) return 'xint';
    if (q.kind === 'yint2' && Math.abs(p.c / -p.h - q.ans) > 1e-9) return 'yint2';
    if (q.kind === 'xint2' && (p.p * q.ans + p.c !== 0 || q.ans === p.h)) return 'xint2';
    if (q.kind === 'height' && q.ans !== p.r - p.s) return 'height';
    if ((q.kind === 'what' || q.kind === 'factor') && p.isHole !== (parts({ type: 'hole', num: p.top, den: p.bot }).holes.indexOf(p.at) >= 0)) return 'hole or asymptote';
    if (q.kind === 'sketch' && q.tags[q.ans] !== null) return 'sketch key';
    if (q.kind === 'share' && q.ans * p.n !== p.T) return 'share';
    if (q.kind === 'avg' && q.ans !== (p.F + p.v * p.n) / p.n) return 'avg';
    if (q.kind === 'limit' && q.ans !== p.v) return 'limit';
    if (q.kind === 'travel' && (p.t ? q.ans * p.t !== p.d : q.ans * p.s !== p.d)) return 'travel';
    if (q.kind === 'cross' && Math.abs(ev(p.f, 0)) > 1e-12) return 'cross';
    return '';
  }

  /* ---------- whiteboards for each kind ---------- */
  var B = {};
  B.inverse = function (q, R) {
    var k = pick([12, 24, 36].filter(function (x) { return !q.p || x !== q.p.k; }), R), xs = [1, 2, 3, 4, 6].filter(function (x) { return k % x === 0; }).slice(0, 4), g = wbGraph({ x: [0, 13], y: [0, 13], box: [30, 20, 290, 320], tick: 4, lab: 4 });
    if (q.level >= 2 && R() < 0.35) {
      var y1 = k / 2, y2 = k / 4;
      return { title: 'Find the mistake', steps: [
        { say: 'y varies inversely with x. When x = 2, y = ' + y1 + '. Sami says: when x = 4, y = ' + (y1 - 2) + ', because y goes down by 2 when x goes up by 2.', ink: [W(0, 'x = 2 → y = ' + y1), W(1, 'Sami: x = 4 → y = ' + (y1 - 2) + ' ✗', '#C0392B')] },
        { say: 'Check the product. 2 times ' + y1 + ' is ' + k + ', but 4 times ' + (y1 - 2) + ' is ' + 4 * (y1 - 2) + '. The product changed, so it is not inverse variation.', ink: [W(2, '2 × ' + y1 + ' = ' + k, C.grey), W(3, '4 × ' + (y1 - 2) + ' = ' + 4 * (y1 - 2) + ' ≠ ' + k, '#C0392B')] },
        { say: 'Doubling x must halve y: 4 times ' + y2 + ' is ' + k + '. So y = ' + y2 + '.', ink: [W(4, 'x doubles → y halves', C.a), W(5, 'y = ' + k + ' ÷ 4 = ' + y2 + ' ✓', C.good)] }] };
    }
    var steps = [{ say: 'y = ' + k + '/x. Think of rectangles with area ' + k + ': width x and height y.', ink: g.axes().concat([W(0, 'x · y = ' + k, C.a)]) }];
    xs.forEach(function (x, i) {
      var y = k / x, d = 'M' + Math.round(g.px(0)) + ' ' + Math.round(g.py(y)) + ' L' + Math.round(g.px(x)) + ' ' + Math.round(g.py(y)) + ' L' + Math.round(g.px(x)) + ' ' + Math.round(g.py(0));
      steps.push({ say: 'Width ' + x + ', height ' + y + ': ' + x + ' times ' + y + ' is ' + k + '.' + (i > 0 && x === 2 * xs[i - 1] ? ' Doubling the width halved the height.' : ''), ink: [{ t: 'path', d: d, style: 'stroke:' + C.a + ';stroke-width:3' }, g.dot(x, Math.min(y, 13)), W(i + 1, x + ' × ' + y + ' = ' + k)] });
    });
    steps.push({ say: 'The corners trace the graph of y = ' + k + '/x. To find any y, divide ' + k + ' by x.', ink: g.curve(rec(k, 0, 0), C.ink, 0.5, 13).concat([W(xs.length + 1, 'y = ' + k + ' ÷ x', C.good)]) });
    return { title: 'Inverse variation: the product stays the same', steps: steps };
  };
  B.behaviour = function (q, R) {
    var P; do { P = genAHK(R, { as: [-3, -2, 2, 3] }); } while (q.p && q.p.f && q.p.f.h === P.h);
    var f = rec(P.a, P.h, P.k), g = wbGraph(), xr = [P.h + 0.1, P.h + 0.01, P.h + 0.001], xf = [10, 100, 1000];
    return { title: 'Reading the zoom table', steps: [
      { say: 'Here is ' + eq(P.a, P.h, P.k) + '. Before drawing anything, look at a table near x = ' + num(P.h) + ', where the denominator is 0.', ink: [W(0, eq(P.a, P.h, P.k)), W(1, 'x = ' + num(P.h) + ': undefined', C.h)] },
      { say: 'From the right: x = ' + xr.map(fmt).join(', ') + '. y is ' + xr.map(function (x) { return fmt(ev(f, x)); }).join(', ') + '. As x gets closer to ' + num(P.h) + ', ' + (P.a > 0 ? 'y grows without bound.' : 'y falls without bound.'), ink: [W(2, 'x: ' + xr.map(fmt).join(', '), C.grey), W(3, 'y: ' + xr.map(function (x) { return fmt(ev(f, x)); }).join(', '), C.grey), g.axes()[0], g.axes()[1], g.dashV(P.h)].concat(g.curve(f, C.ink, P.h, P.h + 6)) },
      { say: 'Far out: x = ' + xf.join(', ') + '. y is ' + xf.map(function (x) { return fmt(ev(f, x)); }).join(', ') + '. y gets as close to ' + num(P.k) + ' as we like.', ink: [W(4, 'x: ' + xf.join(', '), C.grey), W(5, 'y: ' + xf.map(function (x) { return fmt(ev(f, x)); }).join(', '), C.grey), g.dashH(P.k)] },
      { say: 'The other branch, on the left of x = ' + num(P.h) + ', does the opposite near the gap. The two branches are never joined.', ink: g.curve(f, C.ink, -8, P.h).concat([W(6, 'x = ' + num(P.h) + ' and y = ' + num(P.k), C.good)]) }] };
  };
  B.transform = function (q, R) { var P; do { P = genAHK(R, { as: q.level >= 3 ? [-3, -2, -1, 2, 3] : [1, 2, -1] }); } while (q.p && q.p.h === P.h && q.p.k === P.k); return transformBoard(P.a, P.h, P.k); };
  B.asym = function (q, R) {
    var P; do { P = genAHK(R); } while (q.p && q.p.h === P.h);
    if (q.level >= 2 && R() < 0.4) return anaBoard(P.a, P.h, P.k);
    if (q.level >= 4 && R() < 0.5) {
      var p = pick([2, 3], R), c = ri(1, 5, R), h = P.h, r = c + p * h; if (!r) r = c + p * (h = h + 1);
      return { title: 'Rewrite, then read the asymptotes', steps: [
        { say: 'y = (' + lin(p, c) + ')/(' + xm(h) + '). Rewrite the top using the bottom: ' + p + ' lots of ' + xm(h) + ' is ' + lin(p, -p * h) + '.', ink: [W(0, 'y = (' + lin(p, c) + ')/(' + xm(h) + ')'), W(1, p + '(' + xm(h) + ') = ' + lin(p, -p * h), C.grey)] },
        { say: 'So the top is ' + p + '(' + xm(h) + ') ' + (r >= 0 ? 'plus ' + r : 'minus ' + (-r)) + ', and y = ' + p + ' ' + (r >= 0 ? 'plus ' : 'minus ') + Math.abs(r) + ' over (' + xm(h) + ').', ink: [W(2, 'y = ' + p + (r >= 0 ? ' + ' : ' ' + M + ' ') + Math.abs(r) + '/(' + xm(h) + ')', C.a)] },
        { say: 'Now it is the familiar form: the vertical asymptote is x = ' + num(h) + ' and the horizontal asymptote is y = ' + p + '.', ink: [W(3, 'x = ' + num(h), C.h), W(4, 'y = ' + p, C.k)] },
        { say: 'Check far out: at x = 10000, y is about ' + fmt((p * 10000 + c) / (10000 - h)) + ', as close to ' + p + ' as we like.', ink: [W(5, 'x = 10000: y ≈ ' + fmt((p * 10000 + c) / (10000 - h)), C.good)] }] };
    }
    return transformBoard(P.a, P.h, P.k, 'Reading the asymptotes');
  };
  B.domain = function (q, R) {
    var P; do { P = genAHK(R); } while (q.p && q.p.h === P.h);
    var f = rec(P.a, P.h, P.k), g = wbGraph();
    return { title: 'Domain and range from the graph', steps: [
      { say: 'Here is ' + eq(P.a, P.h, P.k) + '. The denominator ' + xm(P.h) + ' is 0 at x = ' + num(P.h) + ', so that x is left out.', ink: g.axes().concat([g.dashV(P.h), W(0, eq(P.a, P.h, P.k)), W(1, xm(P.h) + ' = 0 at x = ' + num(P.h), C.h)]) },
      { say: 'Domain: every x except ' + num(P.h) + '. The graph has nothing above or below x = ' + num(P.h) + '.', ink: g.curve(f).concat([W(2, 'domain: x ≠ ' + num(P.h), C.h)]) },
      { say: rhs(P.a, P.h, 0) + ' is never 0, so y never equals ' + num(P.k) + '. The branches sit above and below y = ' + num(P.k) + ' and get as close to it as we like.', ink: [g.dashH(P.k), W(3, num(P.a) + '/(' + xm(P.h) + ') ≠ 0', C.grey), W(4, 'range: y ≠ ' + num(P.k), C.k)] },
      { say: 'So the domain is all real x except ' + num(P.h) + ', and the range is all real y except ' + num(P.k) + '.', ink: [W(6, 'x ≠ ' + num(P.h) + ',  y ≠ ' + num(P.k), C.good)] }] };
  };
  B.intercepts = function (q, R) {
    var P, a; do { P = genAHK(R, { as: [1] }); a = P.h * pick([1, 2, -1, -2], R); } while ((q.p && q.p.h === P.h) || a / -P.h + P.k === 0);
    var f = rec(a, P.h, P.k), g = wbGraph(), yi = a / -P.h + P.k, xi = P.h - a / P.k, steps = [];
    steps.push({ say: 'Find where ' + eq(a, P.h, P.k) + ' crosses the axes. First the y-axis: put x = 0.', ink: g.axes().concat([g.dashV(P.h), g.dashH(P.k)], g.curve(f), [W(0, eq(a, P.h, P.k))]) });
    steps.push({ say: 'y = ' + num(a) + ' over (0 ' + (P.h > 0 ? 'minus ' + P.h : 'plus ' + (-P.h)) + ')' + (P.k ? ', ' + (P.k > 0 ? 'plus ' : 'minus ') + Math.abs(P.k) : '') + '. That is ' + num(a / -P.h) + ' ' + (P.k > 0 ? 'plus ' : 'minus ') + Math.abs(P.k) + ', which is ' + num(yi) + '.', ink: [W(1, 'x = 0: y = ' + num(a) + '/(' + num(-P.h) + ')' + plusK(P.k), C.grey), W(2, 'y = ' + num(yi), C.good), g.dot(0, yi, 'dotmark good')] });
    if (xi === Math.round(xi * 100) / 100 && xi >= -8 && xi <= 8) {
      steps.push({ say: 'Now the x-axis: put y = 0. ' + rhs(a, P.h, 0) + ' = ' + num(-P.k) + ', so ' + xm(P.h) + ' = ' + num(-a / P.k) + ' and x = ' + num(xi) + '.', ink: [W(3, 'y = 0: ' + rhs(a, P.h, 0) + ' = ' + num(-P.k), C.grey), W(4, 'x = ' + num(xi), C.good), g.dot(xi, 0, 'dotmark good')] });
    }
    steps.push({ say: 'Check on the graph: the curve passes through both points.', ink: [TX(450, 318, '✓ on the graph', C.good)] });
    return { title: 'Finding the intercepts', steps: steps };
  };
  B.holes = function (q, R) {
    var r = pick([2, 3, -2, 1], R), s = pick([-1, -3, 4], R), t = pick([4, -4, 5], R); if (t === r || s === r || s === t) { r = 2; s = -1; t = 4; }
    var f = { type: 'hole', num: [r, s], den: [r, t] }, g = wbGraph(), Y = (r - s) / (r - t);
    if (q.level >= 2 && R() < 0.4) {
      var f2 = { type: 'hole', num: [r, s], den: [r] }, yh = r - s;
      return { title: 'Find the mistake', steps: [
        { say: 'Omar draws a vertical asymptote at x = ' + num(r) + ' for ' + holeEq([r, s], [r]) + '. Let\'s check with a table.', ink: [W(0, holeEq([r, s], [r])), W(1, 'Omar: x = ' + num(r) + ' asymptote ✗', '#C0392B')] },
        { say: 'Near x = ' + num(r) + ', y is ' + [r - 0.01, r + 0.01].map(function (x) { return fmt(ev(f2, x)); }).join(' and ') + '. It stays near ' + num(yh) + '; it does not blow up.', ink: [W(2, 'x: ' + [r - 0.01, r + 0.01].map(fmt).join(', '), C.grey), W(3, 'y: ' + [r - 0.01, r + 0.01].map(function (x) { return fmt(ev(f2, x)); }).join(', '), C.grey)] },
        { say: fac(r) + ' cancels, leaving the line y = ' + xm(s) + ' with x = ' + num(r) + ' missing: an open circle at (' + num(r) + ', ' + num(yh) + '), not an asymptote.', ink: g.axes().concat(g.curve(f2), [g.ring(r, yh), W(4, 'hole at (' + num(r) + ', ' + num(yh) + ') ✓', C.good)]) }] };
    }
    return { title: 'Hole or asymptote?', steps: [
      { say: 'Look at ' + holeEq([r, s], [r, t]) + '. The denominator is 0 at x = ' + num(r) + ' and x = ' + num(t) + '.', ink: [TX(350, 52, 'y =', C.ink, 'small', 'end'), TX(460, 38, fac(r) + fac(s)), { t: 'path', d: 'M362 47 L558 47', style: 'stroke:' + C.ink + ';stroke-width:3' }, TX(460, 72, fac(r) + fac(t)), W(1.5, 'x ≠ ' + num(r) + ', x ≠ ' + num(t), C.grey)] },
      { say: fac(r) + ' is on the top and the bottom: it cancels. Colour it purple. ' + fac(t) + ' stays in the denominator: colour it red.', ink: [W(2.5, fac(r) + ' cancels → hole', C.hole), W(3.5, fac(t) + ' stays → asymptote', C.h)] },
      { say: 'Near x = ' + num(r) + ', y stays near ' + fmt(Y) + '. Near x = ' + num(t) + ', y blows up: ' + [t + 0.01, t + 0.001].map(function (x) { return fmt(ev(f, x)); }).join(', ') + '.', ink: [W(4.5, 'near ' + num(r) + ': y → ' + fmt(Y), C.hole), W(5.5, 'near ' + num(t) + ': y → ±∞', C.h)] },
      { say: 'So the graph has an open circle at x = ' + num(r) + ' and a dashed vertical asymptote at x = ' + num(t) + '.', ink: g.axes().concat([g.dashV(t)], g.curve(f), Math.abs(Y) <= 8 ? [g.ring(r, Y)] : []) }] };
  };
  B.sketch = function (q, R) { var P; do { P = genAHK(R, { as: [-2, -1, 1, 2, 3] }); } while (q.p && q.p.h === P.h); return transformBoard(P.a, P.h, P.k, 'Sketching ' + eq(P.a, P.h, P.k)); };
  B.context = function (q, R) {
    var F = pick([300, 500, 600], R), v = pick([2, 4, 5], R), g = wbGraph({ x: [0, 100], y: [0, 4 * v + 10], box: [40, 20, 290, 320], tick: 25, ytick: 5, lab: 50, ylab: 10 }), f = rec(F, 0, v), steps = [];
    if (q.kind === 'share' || q.kind === 'travel') {
      var T = pick([240, 360], R), ns = [2, 3, 4, 6, 8], gs = wbGraph({ x: [0, 13], y: [0, T / 2 + 10], box: [40, 20, 290, 320], tick: 2, ytick: T / 4, lab: 4, ylab: T / 4 });
      steps.push({ say: 'A ' + T + ' riyal tent is shared equally by n friends. Each pays p = ' + T + ' over n.', ink: gs.axes().concat([W(0, 'p = ' + T + '/n')]) });
      ns.forEach(function (n, i) { if (i < 4) steps.push({ say: n + ' friends: ' + T + ' divided by ' + n + ' is ' + T / n + ' riyals each. n times p is still ' + T + '.', ink: [gs.dot(n, T / n), W(i + 1, n + ' friends → ' + T / n + ' each', i % 2 ? C.grey : C.ink)] }); });
      steps.push({ say: 'Doubling the friends halves what each pays. n is a whole number of people, so the graph is dots, not a curve.', ink: [W(5, 'n × p = ' + T + ' every time', C.good)] });
      return { title: 'Sharing a cost', steps: steps };
    }
    steps.push({ say: 'An AISR club pays ' + F + ' riyals to set up, then ' + v + ' riyals a shirt. Average cost C(n) = (' + F + ' + ' + v + 'n) over n, which is ' + F + ' over n plus ' + v + '.', ink: g.axes().concat([W(0, 'C = (' + F + ' + ' + v + 'n)/n'), W(1, '= ' + F + '/n + ' + v, C.a)]) });
    steps.push({ say: 'Make a table: n = 10 gives ' + (F / 10 + v) + ', n = 100 gives ' + (F / 100 + v) + ', n = 1000 gives ' + (F / 1000 + v) + '.', ink: [W(2, 'n: 10, 100, 1000', C.grey), W(3, 'C: ' + [10, 100, 1000].map(function (n) { return fmt(F / n + v); }).join(', '), C.grey)] });
    var dots = []; for (var n = 10; n <= 100; n += 10) if (F / n + v <= g.Y[1]) dots.push(g.dot(n, F / n + v)); // only the dots that land on the board
    steps.push({ say: 'The set-up cost is shared by more and more shirts, so the average gets as close to ' + v + ' riyals as we like: the horizontal asymptote C = ' + v + '.', ink: dots.concat([g.dashH(v), W(4, 'C → ' + v + ' riyals', C.k)]) });
    steps.push({ say: 'n counts shirts, so n = 1, 2, 3 and so on: dots, not a curve, and nothing at n = 0 or below.', ink: [W(5, 'n = 1, 2, 3, …', C.good)] });
    return { title: 'Average cost', steps: steps };
  };
  B.cross = function (q, R) {
    var c = pick([2, 4], R), g = wbGraph({ x: [-6, 6], y: [-3, 3], tick: 2, ytick: 1, lab: 2, ylab: 1 }), f = { type: 'cross', c: c, q: 1 };
    return { title: 'Who\'s right?', steps: [
      { say: 'y = ' + c + 'x over (x squared plus 1). Lina says it can never equal 0, because y = 0 is its horizontal asymptote. Sami says it equals 0 at x = 0.', ink: [W(0, 'y = ' + c + 'x/(x² + 1)'), W(1, 'Lina: never 0?', '#C0392B'), W(2, 'Sami: 0 at x = 0?', C.a)] },
      { say: 'Test x = 0: ' + c + ' times 0 over 1 is 0. Sami is right.', ink: [W(3, 'x = 0: y = 0 ✓', C.good), g.axes()[0], g.axes()[1], g.dot(0, 0, 'dotmark good')] },
      { say: 'Far out: x = 100 gives about ' + fmt(c * 100 / 10001) + '. y gets as close to 0 as we like, so y = 0 is still the horizontal asymptote.', ink: [W(4, 'x = 100: y ≈ ' + fmt(c * 100 / 10001), C.grey), g.dashH(0)] },
      { say: 'The graph crosses its horizontal asymptote in the middle and settles towards it at both ends. A vertical asymptote can never be crossed: that x is not in the domain.', ink: g.curve(f).concat([W(5, 'it crosses y = 0', C.good)]) }] };
  };

  window.G23Rat10 = { ri: ri, pick: pick, shuffle: shuffle, fresh: fresh, num: num, fmt: fmt, xm: xm, eq: eq, rhs: rhs, holeEq: holeEq, quad: quad, lin: lin, rec: rec, ev: ev, parts: parts, genAHK: genAHK, moveText: moveText,
    TIPS: TIPS, tip: tip, Q: Q, B: B, audit: audit, wbGraph: wbGraph, W: W, TX: TX, lineAt: lineAt, C: C, transformBoard: transformBoard, anaBoard: anaBoard,
    level: function (score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; },
    // a skill from one or more kinds: kinds(level, R) -> kind name; every question carries its tip
    skill: function (id, kinds, boardFor) {
      var self = this;
      function make(score, R, recent) { var L = self.level(score), kind = kinds(L, R), q = Q[kind](L, R, recent); q.qtype = kind; if (!q.tip) q.tip = tip; return q; }
      function board(q, R) { return B[boardFor ? boardFor(q) : q.qtype](q, R); }
      G23Practice.register({ id: id, make: make, board: board, audit: audit });
    } };
})();
