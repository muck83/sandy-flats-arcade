/* Sandy Flats: Unit 3 Review (Functions and Graphing, Part 1), built from the Grade 8 formative and summative task sheet
   (Criterion C1 Concepts and Procedures). Three success criteria, ten skills. Each skill has Learn (the idea plus a
   worked example), Guided practice (one step at a time, hints, a full explanation after every step) and Independent
   practice (the final answer only, then the full worked solution). Problems are generated fresh every time.
   Mastery follows the task sheet's rubric: Limited, Emerging, Developed (the goal: 3 of the last 4 independent problems
   right), Deep (Developed, then 2 stretch problems right). Progress saves like a game, under the key g82, so it
   follows a signed-in student to any computer and shows on the class pages.
   The Unit 3 quick check (check-u3-quick.js) and the Unit 3 Check (check-u3.js) build their questions from these same generators: window.SFA_REVIEW3.T, with a seed. */
(function () {
  'use strict';
  var SFA = window.SFA, el = SFA.el, KEY = 'g82';

  /* ---------------- randomness (seedable, so the Check can rebuild the same question after a reload) ---------------- */
  var rnd = Math.random;
  function seed(s) {
    if (s == null) { rnd = Math.random; return; }
    var a = s >>> 0;
    rnd = function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function ri(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function nz(a, b) { var v; do v = ri(a, b); while (!v); return v; }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  function coin(p) { return rnd() < (p == null ? .5 : p); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function distinct(n, lo, hi, not) { var out = [], g = 0; while (out.length < n && g++ < 500) { var v = ri(lo, hi); if (out.indexOf(v) < 0 && (!not || not.indexOf(v) < 0)) out.push(v); } return out; }

  /* ---------------- numbers ---------------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function F(n, d) { d = d == null ? 1 : d; if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return [n / g, d / g]; }
  function fs(f) { if (f === INF) return '∞'; if (f === NINF) return '−∞'; return (f[0] < 0 ? '−' : '') + Math.abs(f[0]) + (f[1] === 1 ? '' : '/' + f[1]); }
  function feq(a, b) { if (a === INF || a === NINF || b === INF || b === NINF) return a === b; return !!a && !!b && a[0] * b[1] === b[0] * a[1]; }
  function fv(f) { return f === INF ? Infinity : f === NINF ? -Infinity : f[0] / f[1]; }
  var INF = 'inf', NINF = '-inf';
  function parse(s) {
    s = String(s == null ? '' : s).trim().replace(/[−–—]/g, '-').replace(/\s+/g, '').replace(/^\+/, '');
    if (!s) return null;
    var m = s.match(/^(-?)\(?(-?\d+)\)?\/\(?(-?\d+)\)?$/);
    if (m) { var d = +m[3]; if (!d) return null; return F((m[1] ? -1 : 1) * +m[2], d); }
    if (/^-?\d*\.?\d+$/.test(s)) { var p = s.split('.'), k = p[1] ? p[1].length : 0; if (k > 6) return null; var den = Math.pow(10, k); return F(Math.round(parseFloat(s) * den), den); }
    return null;
  }
  // an interval endpoint: a number, or ∞ / −∞ (typed as inf, infinity, ∞, oo)
  function parseEnd(s) {
    var t = String(s == null ? '' : s).trim().toLowerCase().replace(/[−–—]/g, '-').replace(/\s+/g, '').replace(/^\+/, '');
    if (/^(inf|infinity|∞|oo)$/.test(t)) return INF;
    if (/^-(inf|infinity|∞|oo)$/.test(t)) return NINF;
    return parse(t);
  }
  function ng(n) { return n < 0 ? '−' + (-n) : String(n); }
  function par(n) { return n < 0 ? '(−' + (-n) + ')' : String(n); }
  function co(f, v, first) {
    if (typeof f === 'number') f = F(f);
    var n = f[0], d = f[1]; if (n === 0) return '';
    var a = Math.abs(n), body = v ? (d === 1 ? (a === 1 ? '' : a) : '(' + a + '/' + d + ')') + v : (d === 1 ? String(a) : a + '/' + d);
    return first ? (n < 0 ? '−' : '') + body : (n < 0 ? ' − ' : ' + ') + body;
  }
  function lin(m, b, v) { var s = co(m, v || 'x', true), t = co(b, '', !s); return s + t || '0'; }   // "3x − 2"
  function M(s) { return '<span class="m">' + s + '</span>'; }
  function pt(x, y) { return '(' + ng(x) + ', ' + ng(y) + ')'; }
  function setTxt(a) { return '{' + a.map(ng).join(', ') + '}'; }
  function uniqSort(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }).sort(function (p, q) { return p - q; }); }

  /* ---------------- intervals: a list of pieces {a, ac, b, bc}; a and b are fractions or ∞ ---------------- */
  function P_(a, ac, b, bc) { return { a: typeof a === 'number' ? F(a) : a, ac: !!ac && a !== NINF, b: typeof b === 'number' ? F(b) : b, bc: !!bc && b !== INF }; }
  function ivTxt(list) { return list.map(function (p) { return (p.ac ? '[' : '(') + fs(p.a) + ', ' + fs(p.b) + (p.bc ? ']' : ')'); }).join(' ∪ '); }
  function ivEq(s, a) {
    if (!s || s.length !== a.length) return false;
    var srt = function (l) { return l.slice().sort(function (p, q) { return fv(p.a) - fv(q.a); }); };
    s = srt(s); a = srt(a);
    return a.every(function (p, i) { var q = s[i]; return q && feq(q.a, p.a) && feq(q.b, p.b) && !!q.ac === !!p.ac && !!q.bc === !!p.bc; });
  }
  function ivNumsEq(s, a) {
    if (!s || s.length !== a.length) return false;
    return a.every(function (p, i) { var q = s[i]; return q && feq(q.a, p.a) && feq(q.b, p.b); });
  }

  /* ---------------- pictures: the coordinate grid, mapping diagrams, number lines ---------------- */
  var R = 8, SZ = 320, U = SZ / (2 * R), gid = 0, LIM = 7.7;
  function X(x) { return ((x + R) * U).toFixed(1); }
  function Y(y) { return ((R - y) * U).toFixed(1); }
  // a line from (x, y) in direction (dx, dy), as far as the edge of the grid
  function ray(x, y, dx, dy) {
    var t = 1e9;
    if (dx > 0) t = Math.min(t, (LIM - x) / dx); if (dx < 0) t = Math.min(t, (-LIM - x) / dx);
    if (dy > 0) t = Math.min(t, (LIM - y) / dy); if (dy < 0) t = Math.min(t, (-LIM - y) / dy);
    return [x + t * dx, y + t * dy];
  }
  // a curve y = f(x) sampled across the grid (only where it is on the grid); arrows at both ends unless ends are given
  function curve(f, x0, x1) {
    var pts = []; x0 = x0 == null ? -R : x0; x1 = x1 == null ? R : x1;
    for (var x = x0; x <= x1 + 1e-9; x += .05) { var y = f(x); if (Math.abs(y) <= LIM && Math.abs(x) <= LIM) pts.push([+x.toFixed(3), y]); }
    return pts;
  }
  function arrowHead(p, q) {   // at p, pointing away from q (svg coords)
    var dx = p[0] - q[0], dy = p[1] - q[1], L = Math.sqrt(dx * dx + dy * dy) || 1; dx /= L; dy /= L;
    var s = 10, w = 5.5, bx = p[0] - dx * s, by = p[1] - dy * s;
    return '<polygon class="ah" points="' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ' ' + (bx - dy * w).toFixed(1) + ',' + (by + dx * w).toFixed(1) + ' ' + (bx + dy * w).toFixed(1) + ',' + (by - dx * w).toFixed(1) + '"/>';
  }
  function graph(o) {
    o = o || {}; var id = 'g3c' + (++gid), s = '<svg class="gr g3" viewBox="0 0 ' + SZ + ' ' + SZ + '" role="img" aria-label="' + (o.aria || 'A graph on a coordinate grid from −8 to 8') + '">';
    s += '<defs><clipPath id="' + id + '"><rect width="' + SZ + '" height="' + SZ + '"/></clipPath></defs><rect class="gbg" width="' + SZ + '" height="' + SZ + '"/>';
    for (var i = -R; i <= R; i++) { if (!i) continue; s += '<line class="gl" x1="' + X(i) + '" y1="0" x2="' + X(i) + '" y2="' + SZ + '"/><line class="gl" x1="0" y1="' + Y(i) + '" x2="' + SZ + '" y2="' + Y(i) + '"/>'; }
    s += '<line class="ax" x1="' + X(0) + '" y1="0" x2="' + X(0) + '" y2="' + SZ + '"/><line class="ax" x1="0" y1="' + Y(0) + '" x2="' + SZ + '" y2="' + Y(0) + '"/>';
    for (i = -R + 2; i < R; i += 2) { if (!i) continue; s += '<text class="tk" x="' + X(i) + '" y="' + (+Y(0) + 13) + '">' + ng(i) + '</text><text class="tk" style="text-anchor:end" x="' + (+X(0) - 4) + '" y="' + (+Y(i) + 4) + '">' + ng(i) + '</text>'; }
    s += '<text class="tk" x="' + (SZ - 8) + '" y="' + (+Y(0) - 6) + '">x</text><text class="tk" x="' + (+X(0) + 10) + '" y="12">y</text>';
    s += '<g clip-path="url(#' + id + ')">';
    (o.segs || []).forEach(function (g) {
      var P = g.pts.map(function (p) { return [+X(p[0]), +Y(p[1])]; });
      s += '<polyline class="cv" points="' + P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '"/>';
      if (g.s === 'a' && P.length > 1) s += arrowHead(P[0], P[1]);
      if (g.e === 'a' && P.length > 1) s += arrowHead(P[P.length - 1], P[P.length - 2]);
    });
    if (o.circle) s += '<circle class="cv" cx="' + X(o.circle.cx) + '" cy="' + Y(o.circle.cy) + '" r="' + (o.circle.r * U).toFixed(1) + '"/>';
    (o.vl || []).forEach(function (x) { s += '<line class="vl" x1="' + X(x) + '" y1="0" x2="' + X(x) + '" y2="' + SZ + '"/>'; });
    s += '</g>';
    (o.segs || []).forEach(function (g) {
      [['s', 0], ['e', g.pts.length - 1]].forEach(function (k) { var t = g[k[0]]; if (t === 'c' || t === 'o') { var p = g.pts[k[1]]; s += '<circle class="' + (t === 'o' ? 'od' : 'cd') + '" cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="5.5"/>'; } });
    });
    (o.dots || []).forEach(function (p) { s += '<circle class="' + (p.o ? 'od' : 'cd') + '" cx="' + X(p.x) + '" cy="' + Y(p.y) + '" r="5.5"/>'; if (p.label) s += '<text class="pl" x="' + (+X(p.x) + 8) + '" y="' + (+Y(p.y) - 8) + '">' + p.label + '</text>'; });
    return s + '</svg>';
  }
  function mapping(ins, outs, arrows) {
    var n = Math.max(ins.length, outs.length), H = 40 + n * 40, W = 270, mid = 'mk' + (++gid);
    var yi = function (k, len) { return 36 + (k + .5) * ((H - 52) / len); };
    var s = '<svg class="mapg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="A mapping diagram from inputs to outputs">';
    s += '<defs><marker id="' + mid + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="mh"/></marker></defs>';
    s += '<text class="mt" x="62" y="18">Input</text><text class="mt" x="208" y="18">Output</text>';
    s += '<ellipse class="mo" cx="62" cy="' + ((H + 26) / 2) + '" rx="36" ry="' + ((H - 36) / 2) + '"/><ellipse class="mo" cx="208" cy="' + ((H + 26) / 2) + '" rx="36" ry="' + ((H - 36) / 2) + '"/>';
    ins.forEach(function (v, k) { s += '<text class="mv" x="62" y="' + (yi(k, ins.length) + 5) + '">' + ng(v) + '</text>'; });
    outs.forEach(function (v, k) { s += '<text class="mv" x="208" y="' + (yi(k, outs.length) + 5) + '">' + ng(v) + '</text>'; });
    arrows.forEach(function (a) { s += '<line class="ma" x1="80" y1="' + yi(a[0], ins.length).toFixed(1) + '" x2="188" y2="' + yi(a[1], outs.length).toFixed(1) + '" marker-end="url(#' + mid + ')"/>'; });
    return s + '</svg>';
  }
  function hTable(xs, ys, xh, yh) {   // a table with x in the top row, like the paper
    var h = '<table class="tb ht"><tr><th>' + (xh || 'x') + '</th>' + xs.map(function (x) { return '<td>' + ng(x) + '</td>'; }).join('') + '</tr><tr><th>' + (yh || 'y') + '</th>' + ys.map(function (y) { return '<td>' + ng(y) + '</td>'; }).join('') + '</tr></table>';
    return h;
  }
  function numLine(p, lo, hi) {   // one interval piece drawn on a number line from lo to hi
    var W = 340, H = 60, x = function (v) { return 20 + (v - lo) * (W - 40) / (hi - lo); }, s = '<svg class="nl" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="A number line">';
    s += '<line class="nla" x1="6" y1="28" x2="' + (W - 6) + '" y2="28"/>';
    for (var v = lo; v <= hi; v++) s += '<line class="nlt" x1="' + x(v) + '" y1="22" x2="' + x(v) + '" y2="34"/><text class="tk" x="' + x(v) + '" y="50">' + ng(v) + '</text>';
    var a = p.a === NINF ? 6 : x(fv(p.a)), b = p.b === INF ? W - 6 : x(fv(p.b));
    s += '<line class="nls" x1="' + a + '" y1="28" x2="' + b + '" y2="28"/>';
    if (p.a === NINF) s += arrowHead([4, 28], [20, 28]); else s += '<circle class="' + (p.ac ? 'cd' : 'od') + '" cx="' + a + '" cy="28" r="6"/>';
    if (p.b === INF) s += arrowHead([W - 4, 28], [W - 20, 28]); else s += '<circle class="' + (p.bc ? 'cd' : 'od') + '" cx="' + b + '" cy="28" r="6"/>';
    return s + '</svg>';
  }

  /* ---------------- step helpers ---------------- */
  // a multiple-choice step from a right answer and wrong ones (duplicates dropped, shuffled)
  function mc(q, right, wrongs, extra) {
    var seen = {}, opts = [right].concat(wrongs).filter(function (o) { if (o == null || seen[o]) return false; seen[o] = 1; return true; }).slice(0, 4);
    var sh = shuffle(opts), st = { type: 'mc', q: q, choices: sh, ans: sh.indexOf(right), hint: 'Only one choice is exactly right. Rule out the others one at a time.', why: '<b>' + right + '.</b>' };
    for (var k in extra) st[k] = extra[k];
    return st;
  }
  function yn(q, yes, extra) { var st = { type: 'mc', q: q, choices: ['YES', 'NO'], ans: yes ? 0 : 1, yn: 1 }; for (var k in extra) st[k] = extra[k]; return st; }
  var NAMES = ['f', 'g', 'h', 'p', 'k'];

  var T = {};

  /* ===================== Success criterion 1: identify whether a relationship is a function ===================== */
  // a relation of n pairs; fn = function or not; rep = make two inputs share an output (allowed, a common trap)
  function relation(n, fn, rep) {
    var xs = distinct(fn ? n : n - 1, -6, 9), ys = xs.map(function () { return ri(-5, 9); }), dup = -1, other = -1;
    if (rep && xs.length >= 3) { ys[2] = ys[0]; }
    if (!fn) {
      dup = ri(0, xs.length - 1);
      var y2; do y2 = ri(-5, 9); while (y2 === ys[dup]);
      xs.push(xs[dup]); ys.push(y2); other = xs.length - 1;
    }
    var order = shuffle(xs.map(function (x, i) { return i; }));
    if (!fn) { var a = order.indexOf(dup), b = order.indexOf(other); if (Math.abs(a - b) < 2 && order.length > 3) { var t = order[b]; order.splice(b, 1); order.splice(a > 1 ? 0 : order.length, 0, t); } }
    var pairs = order.map(function (i) { return [xs[i], ys[i]]; });
    var d = pairs.filter(function (p) { return !fn && p[0] === xs[dup]; });
    var outRep = null; ys.forEach(function (y, i) { if (ys.indexOf(y) !== i && xs[ys.indexOf(y)] !== xs[i]) outRep = y; });
    return { pairs: pairs, fn: fn, dupPairs: d, outRep: outRep };
  }
  function whyOpts(r) {
    var wrong = [], right;
    var anyX = r.pairs[0][0] === (r.dupPairs[0] || [null])[0] ? r.pairs[1][0] : r.pairs[0][0];
    var fakeYs = r.pairs.filter(function (p) { return p[0] !== anyX; }).map(function (p) { return p[1]; });
    var fake = 'Input ' + ng(anyX) + ' has two outputs: ' + M(pt(anyX, r.pairs.filter(function (p) { return p[0] === anyX; })[0][1])) + ' and ' + M(pt(anyX, fakeYs[0] === r.pairs.filter(function (p) { return p[0] === anyX; })[0][1] ? fakeYs[1] : fakeYs[0])) + '. Not a function.';
    if (r.fn) {
      right = 'Every input has exactly one output. It is a function.';
      wrong.push(r.outRep != null ? 'Output ' + ng(r.outRep) + ' appears twice, so it is not a function.' : 'Two outputs are next to each other, so it is not a function.');
      wrong.push(fake);
      wrong.push('The inputs are not in order, so it is not a function.');
    } else {
      var a = r.dupPairs[0], b = r.dupPairs[1];
      right = 'Input ' + ng(a[0]) + ' has two outputs: ' + M(pt(a[0], a[1])) + ' and ' + M(pt(b[0], b[1])) + '. Not a function.';
      wrong.push('Every input has exactly one output. It is a function.');
      wrong.push(fake);
      wrong.push(r.outRep != null ? 'Output ' + ng(r.outRep) + ' appears twice, so it is not a function.' : 'Input ' + ng(a[0]) + ' appears twice, so it is still a function.');
    }
    return { right: right, wrong: wrong };
  }

  T.f1 = { name: 'Ordered pairs and tables', crit: 'func',
    idea: 'A <b>function</b> gives <b>exactly one output for every input</b>. In ordered pairs (x, y) and in tables, x is the input and y is the output. Look for an <b>input that repeats with a different output</b>: if there is one, it is not a function.',
    formula: 'Repeated input, different outputs  →  NOT a function.      Repeated output  →  still fine.',
    tips: ['Scan only the x-values (inputs) first. Circle any that repeat.', 'Two different inputs can share an output: {(1, 4), (2, 4)} is a function.', 'If it is not a function, name the two ordered pairs that share an input.'],
    gen: function (h, v) {
      var fn = v === 'no' ? false : v === 'yes' ? true : coin(), r = relation(h ? 5 : 4, fn, h || coin(.4)), tab = v === 'table' || (v !== 'set' && coin(.5)) || v === 'no';
      if (v === 'set') tab = false;
      var w = whyOpts(r), fig = tab ? hTable(r.pairs.map(function (p) { return p[0]; }), r.pairs.map(function (p) { return p[1]; })) : '';
      var q = tab ? 'Is the relation in this table a function?' : 'Is the relation ' + M('{' + r.pairs.map(function (p) { return pt(p[0], p[1]); }).join(', ') + '}') + ' a function?';
      var xs = r.pairs.map(function (p) { return p[0]; });
      return { q: q, fig: fig, steps: [
        yn('Is it a function?', fn, { final: 1, hint: 'List the inputs: ' + M(xs.map(ng).join(', ')) + '. Does any input appear twice?', why: fn ? 'The inputs ' + M(xs.map(ng).join(', ')) + ' are all different, so every input has one output. <b>YES</b>, it is a function.' + (r.outRep != null ? ' Output ' + ng(r.outRep) + ' repeats, but that is allowed.' : '') : 'Input ' + ng(r.dupPairs[0][0]) + ' appears twice with different outputs. <b>NO</b>, it is not a function.' }),
        mc('Which reason is right?', w.right, w.wrong, { final: 1, hint: 'Only a repeated <b>input</b> (x) with a different output breaks a function.', why: w.right })
      ] };
    } };

  function graphKind(fn, h, v) {
    var k;
    if (fn) {
      k = pick(h ? ['para', 'abs', 'hline', 'para', 'line', 'pts'] : ['line', 'para', 'abs', 'line']);
      if (k === 'line') { var m = nz(-2, 2) * (coin() ? 1 : .5), b = ri(-3, 3); return { fn: 1, kind: 'a straight line', segs: [{ pts: curve(function (x) { return m * x + b; }), s: 'a', e: 'a' }] }; }
      if (k === 'para') { var hh = ri(-3, 3), kk = ri(-5, 1), a = pick([1, .5]), up = coin(.75) ? 1 : -1; if (up < 0) kk = ri(0, 5); return { fn: 1, kind: 'a parabola that opens ' + (up > 0 ? 'up' : 'down'), segs: [{ pts: curve(function (x) { return up * a * (x - hh) * (x - hh) + kk; }), s: 'a', e: 'a' }], trap: { y: kk + up * a, xs: [hh - 1, hh + 1] } }; }
      if (k === 'abs') { var h2 = ri(-3, 3), k2 = ri(-5, 2); return { fn: 1, kind: 'a V shape', segs: [{ pts: curve(function (x) { return Math.abs(x - h2) + k2; }), s: 'a', e: 'a' }], trap: { y: k2 + 2, xs: [h2 - 2, h2 + 2] } }; }
      if (k === 'hline') { var c = nz(-5, 5); return { fn: 1, kind: 'a horizontal line', segs: [{ pts: [[-LIM, c], [LIM, c]], s: 'a', e: 'a' }] }; }
      var xs = distinct(5, -6, 6).sort(function (p, q) { return p - q; }); return { fn: 1, kind: 'separate points', dots: xs.map(function (x) { return { x: x, y: ri(-6, 6) }; }) };
    }
    k = pick(['circle', 'side', 'vline', 'pts', 'circle', 'side']);
    if (v === 'nopts') k = 'pts';
    if (k === 'circle') { var cx = ri(-3, 3), cy = ri(-2, 2), r = pick([3, 4]); return { fn: 0, kind: 'a circle', circle: { cx: cx, cy: cy, r: r }, cut: { x: cx, ys: [cy + r, cy - r] } }; }
    if (k === 'side') { var sh = ri(-5, -1), sk = ri(-2, 2), dir = coin() ? 1 : -1; if (dir < 0) sh = ri(1, 5); var P = []; for (var y = -LIM; y <= LIM; y += .05) { var x = dir * (y - sk) * (y - sk) / 2 + sh; if (Math.abs(x) <= LIM) P.push([x, y]); } return { fn: 0, kind: 'a parabola that opens sideways', segs: [{ pts: P, s: 'a', e: 'a' }], cut: { x: sh + dir * 2, ys: [sk + 2, sk - 2] } }; }
    if (k === 'vline') { var vx = nz(-5, 5); return { fn: 0, kind: 'a vertical line', segs: [{ pts: [[vx, -LIM], [vx, LIM]], s: 'a', e: 'a' }], cut: { x: vx, ys: [2, -1] } }; }
    var px = distinct(4, -6, 6).sort(function (p, q) { return p - q; }), d = pick(px), ys = px.map(function () { return ri(-6, 6); }), j = px.indexOf(d), y2; do y2 = ri(-6, 6); while (y2 === ys[j]);
    var dots = px.map(function (x, i) { return { x: x, y: ys[i] }; }).concat([{ x: d, y: y2 }]);
    return { fn: 0, kind: 'separate points', dots: dots, cut: { x: d, ys: [ys[j], y2] } };
  }

  T.f2 = { name: 'Mappings and graphs', crit: 'func',
    idea: 'In a <b>mapping diagram</b>, a function has <b>exactly one arrow leaving each input</b>. On a <b>graph</b>, use the <b>vertical line test</b>: if any vertical line crosses the graph more than once, one input has two outputs, so it is not a function.',
    formula: 'Mapping: two arrows from one input → NOT a function.     Graph: a vertical line hits twice → NOT a function.',
    tips: ['Two arrows can land on the same output. That is still a function.', 'Lines (except vertical ones), parabolas that open up or down and V shapes pass the vertical line test.', 'Circles, sideways parabolas and vertical lines fail it.', 'To prove a graph is not a function, give two points with the same x-value.'],
    gen: function (h, v) {
      var fn = v === 'no' || v === 'nopts' ? false : v === 'yes' ? true : coin(), useMap = v === 'map' || (v !== 'graph' && v !== 'no' && v !== 'nopts' && coin(.45));
      if (useMap) {
        var n = h ? 4 : 3, ins = distinct(n, -4, 9).sort(function (a, b) { return a - b; }), outs = distinct(n, -3, 12).sort(function (a, b) { return a - b; }), arrows = [], dupIn = -1;
        ins.forEach(function (x, i) { arrows.push([i, ri(0, outs.length - 1)]); });
        var rep = h || coin(.5); if (rep) arrows[1][1] = arrows[0][1];
        var used = arrows.map(function (a) { return a[1]; });
        if (!fn) { dupIn = ri(0, n - 1); var o2; do o2 = ri(0, outs.length - 1); while (o2 === arrows[dupIn][1]); arrows.push([dupIn, o2]); }
        var sharedOut = null; used.forEach(function (o, i) { if (used.indexOf(o) !== i) sharedOut = outs[o]; });
        var right, wrong = [];
        var anyIn = ins[(dupIn + 1) % n];
        var fake = 'Input ' + ng(anyIn) + ' has two arrows, so it is not a function.';
        if (fn) { right = 'Each input has exactly one arrow. It is a function.'; wrong = [sharedOut != null ? 'Output ' + ng(sharedOut) + ' has two arrows landing on it, so it is not a function.' : 'There are more outputs than arrows, so it is not a function.', fake, 'The outputs are bigger than the inputs, so it is not a function.']; }
        else { var outsOf = arrows.filter(function (a) { return a[0] === dupIn; }).map(function (a) { return outs[a[1]]; }); right = 'Input ' + ng(ins[dupIn]) + ' has two arrows, to ' + ng(outsOf[0]) + ' and ' + ng(outsOf[1]) + '. Not a function.'; wrong = ['Each input has exactly one arrow. It is a function.', fake, sharedOut != null ? 'Output ' + ng(sharedOut) + ' has two arrows landing on it, so it is still a function only if it is the biggest.' : 'Input ' + ng(ins[dupIn]) + ' has two arrows, so it is still a function.']; }
        return { q: 'Is this mapping a function?', fig: mapping(ins, outs, arrows), steps: [
          yn('Is it a function?', fn, { final: 1, hint: 'Count the arrows leaving each input. Every input needs exactly one.', why: fn ? 'Each input has exactly one arrow. <b>YES</b>, it is a function.' + (sharedOut != null ? ' Two arrows land on ' + ng(sharedOut) + ', and that is allowed.' : '') : 'Input ' + ng(ins[dupIn]) + ' has two arrows. <b>NO</b>, it is not a function.' }),
          mc('Which reason is right?', right, wrong, { final: 1, hint: 'Look at the arrows <b>leaving</b> the inputs, not the ones arriving at outputs.', why: right })
        ] };
      }
      var g = graphKind(fn, h, v), right2, wrong2 = [];
      if (fn) {
        right2 = 'Every vertical line crosses the graph at most once. It is a function.';
        wrong2.push(g.trap ? 'The horizontal line y = ' + ng(g.trap.y) + ' crosses it at ' + M(pt(g.trap.xs[0], g.trap.y)) + ' and ' + M(pt(g.trap.xs[1], g.trap.y)) + ', so it is not a function.' : 'It is not a straight line going up, so it is not a function.');
        wrong2.push('It goes off the edge of the grid, so it is not a function.');
        wrong2.push('The vertical line x = 0 crosses it twice, so it is not a function.');
      } else {
        right2 = 'The vertical line x = ' + ng(g.cut.x) + ' crosses it at ' + M(pt(g.cut.x, g.cut.ys[0])) + ' and ' + M(pt(g.cut.x, g.cut.ys[1])) + '. Not a function.';
        wrong2.push('Every vertical line crosses the graph at most once. It is a function.');
        wrong2.push('The horizontal line y = ' + ng(g.cut.ys[0]) + ' crosses it, so it is a function.');
        wrong2.push('It is curved, so it is a function.');
      }
      return { q: 'Is this graph a function?', fig: graph({ segs: g.segs, dots: g.dots, circle: g.circle, aria: 'The graph of ' + g.kind }), steps: [
        yn('Is it a function?', fn, { final: 1, hint: 'Imagine a vertical line sliding across the grid. Does it ever hit the graph twice?', why: fn ? 'The graph is ' + g.kind + '. No vertical line hits it twice. <b>YES</b>, it is a function.' : 'The graph is ' + g.kind + '. The vertical line x = ' + ng(g.cut.x) + ' hits it twice. <b>NO</b>, it is not a function.' }),
        mc('Which reason is right?', right2, wrong2, { final: 1, hint: 'Use a <b>vertical</b> line. A horizontal line tells you nothing here.', why: right2 })
      ] };
    } };

  var CTXF = [
    ['a student at your school', 'that student\'s birthday', 1, 'each student has exactly one birthday'],
    ['a month of the year', 'a student born in that month', 0, 'one month matches many students'],
    ['a person', 'their height in cm today', 1, 'each person has one height right now'],
    ['a height in cm', 'a person who is that tall', 0, 'many people can be the same height'],
    ['a book', 'its number of pages', 1, 'each book has one number of pages'],
    ['a number of pages', 'a book with that many pages', 0, 'many books can have the same number of pages'],
    ['a time of day today', 'the temperature in Riyadh at that time', 1, 'at one moment there is one temperature'],
    ['a temperature', 'a time today when it was that temperature', 0, 'the same temperature can happen at two times'],
    ['a student ID number', 'the student with that ID', 1, 'each ID belongs to exactly one student'],
    ['a first name', 'a student with that first name', 0, 'two students can share a first name'],
    ['the length of a taxi ride in km', 'the cost of the ride', 1, 'each distance gives one cost'],
    ['a colour', 'a car of that colour', 0, 'many cars share a colour']
  ];
  T.f3 = { name: 'Functions in context and missing values', crit: 'func',
    idea: 'The same rule works in words and in puzzles: a relationship is a function when <b>each input has exactly one output</b>. In words, ask: <i>if I know the input, is there only one possible output?</i> In a puzzle, a repeated input must have the <b>same</b> output.',
    formula: 'x = a (vertical line) → NOT a function.     y = b (horizontal line) → a function.',
    tips: ['Input "a person", output "their birthday": one birthday each, so YES.', 'Swap them (input "a birthday", output "a person") and many people share a birthday, so NO.', 'If (2, 5) and (2, m) are in a function, then m must be 5.', 'An input that appears only once can have any output.'],
    gen: function (h, v) {
      v = v || (h ? pick(['missing', 'change']) : pick(['ctx', 'xy']));
      if (v === 'ctx') {
        var two = shuffle(CTXF).slice(0, 2);
        return { q: 'Is each relationship a function?<br>a. Input: ' + two[0][0] + '. Output: ' + two[0][1] + '.<br>b. Input: ' + two[1][0] + '. Output: ' + two[1][1] + '.', steps: [
          yn('a. Input: ' + two[0][0] + '. Output: ' + two[0][1] + '. Function?', two[0][2], { final: 1, hint: 'Pick one input. Can it have more than one output?', why: (two[0][2] ? '<b>YES</b>: ' : '<b>NO</b>: ') + two[0][3] + '.' }),
          yn('b. Input: ' + two[1][0] + '. Output: ' + two[1][1] + '. Function?', two[1][2], { final: 1, hint: 'Pick one input. Can it have more than one output?', why: (two[1][2] ? '<b>YES</b>: ' : '<b>NO</b>: ') + two[1][3] + '.' })
        ] };
      }
      if (v === 'xy') {
        var a = nz(-6, 6), b = nz(-6, 6);
        return { q: 'Is each line a function? ' + M('x = ' + ng(a)) + ' and ' + M('y = ' + ng(b)) + '.', fig: graph({ segs: [{ pts: [[a, -LIM], [a, LIM]], s: 'a', e: 'a' }, { pts: [[-LIM, b], [LIM, b]], s: 'a', e: 'a' }], aria: 'The lines x = ' + a + ' and y = ' + b }), steps: [
          yn(M('x = ' + ng(a)) + ' (the vertical line). Function?', false, { final: 1, hint: 'Every point on it has x = ' + ng(a) + '. How many outputs does the input ' + ng(a) + ' have?', why: '<b>NO</b>: x = ' + ng(a) + ' is vertical. The input ' + ng(a) + ' has infinitely many outputs, like ' + M(pt(a, 0)) + ' and ' + M(pt(a, 1)) + '.' }),
          yn(M('y = ' + ng(b)) + ' (the horizontal line). Function?', true, { final: 1, hint: 'Slide a vertical line across. How many times does it cross?', why: '<b>YES</b>: y = ' + ng(b) + ' is horizontal. Every input has the one output ' + ng(b) + '.' })
        ] };
      }
      if (v === 'missing') {
        var xs = distinct(3, -4, 9), p = ri(-5, 12), q2 = ri(-5, 12), r = ri(-5, 12), only = coin();
        var pairs = [[xs[0], p], [xs[1], 'k'], [xs[2], q2]], last = [xs[0], 'm'];
        if (only) pairs.push([xs[1], r]);
        pairs.push(last);
        var show = pairs.map(function (z) { return '(' + ng(z[0]) + ', ' + (typeof z[1] === 'string' ? z[1] : ng(z[1])) + ')'; }).join(', ');
        var kRight = only ? 'Only ' + ng(r) : 'Any number';
        return { q: 'The relation ' + M('{' + show + '}') + ' is a function.', steps: [
          { type: 'num', final: 1, lab: 'm =', q: 'a. Find m.', ans: [F(p)], hint: 'Input ' + ng(xs[0]) + ' appears twice. In a function it must have the same output both times.', why: M(pt(xs[0], p)) + ' and ' + M('(' + ng(xs[0]) + ', m)') + ' share the input ' + ng(xs[0]) + ', so ' + M('m = ' + ng(p)) + '.' },
          mc('b. Which values can k be?', kRight, [only ? 'Any number' : 'Only ' + ng(p), 'Any number except ' + ng(q2), only ? 'Only ' + ng(q2) : 'Only ' + ng(xs[1])], { final: 1, hint: 'Does the input ' + ng(xs[1]) + ' appear anywhere else?', why: only ? 'Input ' + ng(xs[1]) + ' also appears in ' + M(pt(xs[1], r)) + ', so k must be ' + ng(r) + '.' : 'Input ' + ng(xs[1]) + ' appears only once, so its output can be <b>any number</b>.' })
        ] };
      }
      // change one point so no function passes through all three
      var px = distinct(3, -5, 5).sort(function (a2, b2) { return a2 - b2; }), py = px.map(function () { return ri(-5, 5); }), j = ri(0, 1), keep = 2;
      var ny; do ny = ri(-6, 6); while (ny === py[j]);
      var right = pt(px[j], ny), others = [pt(px[j], py[j]), pt(px[2] + (px[2] < 6 ? 1 : -9), py[2]), pt(nz(-6, 6) === px[j] ? px[j] + 7 : 7, ny)];
      return { q: 'A function passes through ' + M(pt(px[0], py[0])) + ', ' + M(pt(px[1], py[1])) + ' and ' + M(pt(px[2], py[2])) + '. You replace ' + M(pt(px[keep], py[keep])) + ' with a new point so that <b>no function</b> could pass through all three.', steps: [
        mc('a. Which new point works?', right, others, { final: 1, hint: 'A function cannot have two different outputs for the same input. Look for a point that shares an x-value with one you keep.', why: M(right) + ' has the same x-value as ' + M(pt(px[j], py[j])) + ' but a different y-value, so one input would have two outputs.' + ' (' + M(pt(px[j], py[j])) + ' itself would just repeat a point, which is fine.)' }),
        { type: 'num', final: 1, lab: 'x =', q: 'b. Which input now has two outputs?', ans: [F(px[j])], hint: 'Which x-value appears twice?', why: 'The input ' + M('x = ' + ng(px[j])) + ' now has the outputs ' + ng(py[j]) + ' and ' + ng(ny) + '.' }
      ] };
    } };

  /* ===================== Success criterion 2: evaluate functions ===================== */
  function rule(h) { var m = nz(-5, 6), b = nz(-9, 9); if (!h && m < 0 && coin()) m = -m; return { m: m, b: b, n: pick(NAMES.slice(0, 3)) }; }
  function evalSteps(f, x, finalLab) {
    var mx = f.m * x, y = mx + f.b;
    return [
      { type: 'num', q: 'Replace x with ' + ng(x) + ': ' + M(f.n + '(' + ng(x) + ') = ' + (f.m === 1 ? '' : f.m === -1 ? '−' : ng(f.m)) + '(' + ng(x) + ')' + co(f.b, '', false)) + '. What is ' + M((f.m === 1 ? '1' : ng(f.m)) + ' × ' + par(x)) + '?', ans: [F(mx)], hint: 'Multiply. Watch the signs: a negative times a negative is positive.', why: M(ng(f.m) + ' × ' + par(x) + ' = ' + ng(mx)) + '.' },
      { type: 'num', final: 1, lab: finalLab || f.n + '(' + ng(x) + ') =', q: 'Finish: ' + M(ng(mx) + co(f.b, '', false)) + ' = ?', ans: [F(y)], hint: (f.b < 0 ? 'Subtract ' + (-f.b) : 'Add ' + f.b) + '.', why: M(f.n + '(' + ng(x) + ') = ' + ng(mx) + co(f.b, '', false) + ' = ' + ng(y)) + '.' }
    ];
  }
  T.e1 = { name: 'Evaluate f(x) from a rule', crit: 'eval',
    idea: '<b>f(x)</b> is read "f of x". It means <b>the output of f when the input is x</b>. To find f(4), replace every x in the rule with 4 (in brackets), then work it out.',
    formula: 'f(x) = 3x − 2   →   f(4) = 3(4) − 2 = 12 − 2 = 10',
    tips: ['f(4) does not mean f × 4. It means "put 4 in".', 'Use brackets for negative inputs: f(−3) = 3(−3) − 2 = −11.', 'For x²: (−3)² = 9, but −3² = −9. Always square inside brackets.'],
    gen: function (h, v) {
      v = v || (h ? pick(['quad', 'frac', 'negzero']) : pick(['pos', 'neg', 'pos']));
      var f = rule(h), x;
      if (v === 'pos') { x = ri(2, 7); return { q: 'If ' + M(f.n + '(x) = ' + lin(f.m, f.b)) + ', find ' + M(f.n + '(' + x + ')') + '.', steps: evalSteps(f, x) }; }
      if (v === 'neg') { x = -ri(1, 6); return { q: 'If ' + M(f.n + '(x) = ' + lin(f.m, f.b)) + ', find ' + M(f.n + '(' + ng(x) + ')') + '.', steps: evalSteps(f, x) }; }
      if (v === 'negzero') {
        x = -ri(2, 6); var y1 = f.m * x + f.b;
        return { q: M(f.n + '(x) = ' + lin(f.m, f.b)) + '. Find ' + M(f.n + '(' + ng(x) + ')') + ' and ' + M(f.n + '(0)') + '.', steps: [
          evalSteps(f, x)[0],
          { type: 'num', final: 1, labs: [f.n + '(' + ng(x) + ') =', f.n + '(0) ='], q: 'a. ' + M(f.n + '(' + ng(x) + ')') + '   b. ' + M(f.n + '(0)'), ans: [F(y1), F(f.b)], hint: 'For ' + f.n + '(0): anything times 0 is 0, so only the constant is left.', why: M(f.n + '(' + ng(x) + ') = ' + ng(f.m * x) + co(f.b, '', false) + ' = ' + ng(y1)) + ' and ' + M(f.n + '(0) = ' + ng(f.m) + '(0)' + co(f.b, '', false) + ' = ' + ng(f.b)) + '.' }
        ] };
      }
      if (v === 'frac') {
        var mm = pick([2, 4, 6, -2, -4, 8]), bb = nz(-7, 7), d = 2, nn = pick([1, 3, -1, 5]), val = F(mm * nn + bb * d, d), ff = { m: mm, b: bb, n: f.n };
        return { q: 'If ' + M(f.n + '(x) = ' + lin(mm, bb)) + ', find ' + M(f.n + '(' + fs(F(nn, d)) + ')') + '.', steps: [
          { type: 'num', q: 'Multiply first: ' + M(ng(mm) + ' × ' + fs(F(nn, d))) + ' = ?', ans: [F(mm * nn, d)], hint: 'Multiply by ' + ng(nn) + ', then divide by 2.', why: M(ng(mm) + ' × ' + fs(F(nn, d)) + ' = ' + fs(F(mm * nn, d))) + '.' },
          { type: 'num', final: 1, lab: f.n + '(' + fs(F(nn, d)) + ') =', q: 'Now ' + (bb < 0 ? 'subtract ' + (-bb) : 'add ' + bb) + '.', ans: [val], hint: M(fs(F(mm * nn, d)) + co(bb, '', false)), why: M(f.n + '(' + fs(F(nn, d)) + ') = ' + fs(F(mm * nn, d)) + co(bb, '', false) + ' = ' + fs(val)) + '.' }
        ] };
      }
      // quad: p(x) = x² + c
      var c = nz(-9, 6), a = ri(2, 5), pv = a * a + c;
      return { q: 'A function is ' + M('p(x) = x²' + co(c, '', false)) + '. Find ' + M('p(' + a + ')') + ' and ' + M('p(−' + a + ')') + '.', steps: [
        { type: 'num', q: 'Square the input in brackets: ' + M('(−' + a + ')²') + ' = ?', ans: [F(a * a)], hint: M('(−' + a + ') × (−' + a + ')') + '. Negative times negative is positive.', why: M('(−' + a + ')² = ' + a * a) + ', not −' + a * a + '.' },
        { type: 'num', final: 1, labs: ['p(' + a + ') =', 'p(−' + a + ') ='], q: 'Find both values.', ans: [F(pv), F(pv)], hint: 'Both squares are ' + a * a + '. Then ' + (c < 0 ? 'subtract ' + (-c) : 'add ' + c) + '.', why: M('p(' + a + ') = ' + a + '²' + co(c, '', false) + ' = ' + ng(pv)) + ' and ' + M('p(−' + a + ') = (−' + a + ')²' + co(c, '', false) + ' = ' + ng(pv)) + '. The same output.' }
      ] };
    } };

  // a line through integer points that fit the grid; m is a whole number or ±1/2
  function gridLine(h) {
    var m, b, g = 0;
    do { m = h && coin(.4) ? pick([.5, -.5]) : nz(-2, 2); b = ri(-4, 4); g++; } while (g < 50 && Math.abs(m * 6 + b) > 7 && Math.abs(-m * 6 + b) > 7);
    return { m: m, b: b, f: function (x) { return m * x + b; } };
  }
  function lineFig(L, n) { return graph({ segs: [{ pts: curve(L.f), s: 'a', e: 'a' }], aria: 'The graph of y = ' + n + '(x), a straight line' }); }
  function goodX(L, lo, hi, not) { var c = []; for (var x = lo; x <= hi; x++) { var y = L.f(x); if (Number.isInteger(y) && Math.abs(y) <= 7 && x !== 0 && (!not || not.indexOf(x) < 0)) c.push(x); } return c; }
  T.e2 = { name: 'Read f(x) from a table or graph', crit: 'eval',
    idea: 'With a table or a graph, you read the output instead of calculating it. <b>g(2)</b> means: find the input 2, then read its output. In a table, find 2 in the x-row. On a graph, go to x = 2 on the x-axis, then up or down to the graph.',
    formula: 'Table: find x, read g(x) below it.     Graph: point (2, 5) on the graph  →  h(2) = 5',
    tips: ['h(2) is a y-value. The answer is the height of the graph at x = 2.', 'Check the x-row of a table carefully: it may not go up by 1.', 'Point (a, b) on the graph of h means h(a) = b.'],
    gen: function (h, v) {
      v = v || pick(['table', 'graph']);
      var n = pick(['g', 'h', 'f']);
      if (v === 'table') {
        var step = h ? pick([2, 3]) : 1, x0 = h ? -step * ri(1, 2) : ri(-1, 1), m = nz(-4, 5), b = ri(-6, 9), xs = [], ys = [];
        for (var i = 0; i < (h ? 5 : 4); i++) { xs.push(x0 + i * step); ys.push(m * (x0 + i * step) + b); }
        var k = ri(1, xs.length - 1), k2 = (k + 2) % xs.length;
        var steps = [mc('What does ' + M(n + '(' + ng(xs[k]) + ')') + ' mean?', 'The output when the input is ' + ng(xs[k]), [n + ' times ' + ng(xs[k]), 'The input when the output is ' + ng(xs[k]), 'The ' + ng(xs[k]) + 'th number in the table']),
          { type: 'num', final: 1, lab: n + '(' + ng(xs[k]) + ') =', q: 'Use the table to find ' + M(n + '(' + ng(xs[k]) + ')') + '.', ans: [F(ys[k])], hint: 'Find ' + ng(xs[k]) + ' in the x-row and read the number under it.', why: 'Under x = ' + ng(xs[k]) + ' the table shows ' + ng(ys[k]) + ', so ' + M(n + '(' + ng(xs[k]) + ') = ' + ng(ys[k])) + '.' }];
        if (h) steps.push({ type: 'num', final: 1, lab: '=', q: 'Find ' + M(n + '(' + ng(xs[k]) + ') + ' + n + '(' + ng(xs[k2]) + ')') + '.', ans: [F(ys[k] + ys[k2])], hint: 'Read both outputs, then add.', why: M(ng(ys[k]) + ' + ' + par(ys[k2]) + ' = ' + ng(ys[k] + ys[k2])) + '.' });
        return { q: 'Use the table of ' + M(n + '(x)') + '.', fig: hTable(xs, ys, 'x', n + '(x)'), steps: steps };
      }
      if (h && coin(.5)) {
        var hh = ri(-2, 2), kk = ri(-5, -1), f2 = function (x) { return (x - hh) * (x - hh) + kk; }, xa = hh + pick([-2, 2]), xb = hh + pick([-1, 1, 0]);
        return { q: 'The graph shows ' + M('y = ' + n + '(x)') + '.', fig: graph({ segs: [{ pts: curve(f2), s: 'a', e: 'a' }], aria: 'The graph of a parabola' }), steps: [
          { type: 'num', final: 1, labs: [n + '(' + ng(xa) + ') =', n + '(' + ng(xb) + ') ='], q: 'Find ' + M(n + '(' + ng(xa) + ')') + ' and ' + M(n + '(' + ng(xb) + ')') + '.', ans: [F(f2(xa)), F(f2(xb))], hint: 'Go to each x-value on the x-axis, then up or down to the curve.', why: 'The curve passes through ' + M(pt(xa, f2(xa))) + ' and ' + M(pt(xb, f2(xb))) + ', so ' + M(n + '(' + ng(xa) + ') = ' + ng(f2(xa))) + ' and ' + M(n + '(' + ng(xb) + ') = ' + ng(f2(xb))) + '.' }
        ] };
      }
      var L = gridLine(h), xs2 = goodX(L, -6, 6), xq = pick(xs2.length ? xs2 : [2]), yq = L.f(xq);
      var st2 = [mc('What does ' + M(n + '(' + ng(xq) + ')') + ' mean on the graph?', 'The y-value of the point where x = ' + ng(xq), ['The x-value of the point where y = ' + ng(xq), 'Where the graph crosses the y-axis', n + ' times ' + ng(xq)]),
        { type: 'num', final: 1, lab: n + '(' + ng(xq) + ') =', q: 'Use the graph to find ' + M(n + '(' + ng(xq) + ')') + '.', ans: [F(yq)], hint: 'Start at x = ' + ng(xq) + ' on the x-axis. Move ' + (yq >= 0 ? 'up' : 'down') + ' to the line.', why: 'The line passes through ' + M(pt(xq, yq)) + ', so ' + M(n + '(' + ng(xq) + ') = ' + ng(yq)) + '.' }];
      return { q: 'The graph shows ' + M('y = ' + n + '(x)') + '.', fig: lineFig(L, n), steps: st2 };
    } };

  T.e3 = { name: 'Find x when f(x) = a value', crit: 'eval',
    idea: 'Sometimes you know the <b>output</b> and need the <b>input</b>. "f(x) = 13" means the output is 13: set the rule equal to 13 and solve for x. On a graph, find the height 13 on the y-axis, go across to the graph, then read the x-value.',
    formula: 'f(x) = 3x − 2 and f(x) = 13   →   3x − 2 = 13   →   3x = 15   →   x = 5',
    tips: ['f(x) = 13 is not f(13). Here 13 is the output.', 'Check your answer: put it back in the rule and you should get the output.', 'In a table, find the output in the f(x) row and read the x above it.'],
    gen: function (h, v) {
      v = v || (h ? pick(['quad', 'eqfrac', 'graph']) : pick(['eq', 'graph', 'table', 'eq']));
      var n = pick(['f', 'g', 'h']);
      if (v === 'both') {
        var A = T.e3.gen(false, 'eq'), B = T.e3.gen(false, 'graph');
        var a1 = A.steps.filter(function (s) { return s.final; })[0], b1 = B.steps.filter(function (s) { return s.final; })[0];
        a1.q = 'a. ' + A.q; b1.q = 'b. ' + B.q;
        return { q: 'Find the input for each output.', fig: B.fig, steps: A.steps.filter(function (s) { return !s.final; }).concat([a1, b1]) };
      }
      if (v === 'eq' || v === 'eqfrac') {
        var m = nz(-5, 6), b = nz(-9, 9), x = v === 'eqfrac' ? null : nz(-6, 8), c, xf;
        if (v === 'eqfrac') { m = pick([2, 3, 4, -2, -3]); var num; do num = nz(-15, 15); while (num % m === 0); xf = F(num, m); c = num + b; }
        else { xf = F(x); c = m * x + b; }
        var wrongF = m * c + b;
        return { q: M(n + '(x) = ' + lin(m, b)) + '. Find the value of x when ' + M(n + '(x) = ' + ng(c)) + '.', steps: [
          mc('What does ' + M(n + '(x) = ' + ng(c)) + ' tell you?', 'The output is ' + ng(c) + '. Find the input.', ['The input is ' + ng(c) + '. Put ' + ng(c) + ' in for x.', 'x and ' + n + ' multiply to ' + ng(c) + '.']),
          { type: 'num', q: 'Write ' + M(lin(m, b) + ' = ' + ng(c)) + '. ' + (b < 0 ? 'Add ' + (-b) : 'Subtract ' + b) + ' on both sides: ' + M(co(m, 'x', true) + ' = ?'), ans: [F(c - b)], hint: M(ng(c) + (b < 0 ? ' + ' + (-b) : ' − ' + b)), why: M(co(m, 'x', true) + ' = ' + ng(c - b)) + '.' },
          { type: 'num', final: 1, lab: 'x =', q: 'Divide both sides by ' + ng(m) + '.', ans: [xf], hint: M(ng(c - b) + ' ÷ ' + par(m)), why: M('x = ' + ng(c - b) + ' ÷ ' + par(m) + ' = ' + fs(xf)) + '. Check: ' + M(n + '(' + fs(xf) + ') = ' + ng(c)) + ' ✓', diag: function (val) { return feq(val, F(wrongF)) ? 'That is ' + n + '(' + ng(c) + '). Here ' + ng(c) + ' is the output: set the rule equal to ' + ng(c) + ' and solve.' : null; } }
        ] };
      }
      if (v === 'table') {
        var m2 = nz(-4, 4), b2 = ri(-5, 8), x0t = ri(-2, 0), xs = [x0t, x0t + 1, x0t + 2, x0t + 3], ys = xs.map(function (q) { return m2 * q + b2; }), k = ri(0, 3);
        return { q: 'Use the table. Find x when ' + M(n + '(x) = ' + ng(ys[k])) + '.', fig: hTable(xs, ys, 'x', n + '(x)'), steps: [
          { type: 'num', final: 1, lab: 'x =', q: 'Which input gives the output ' + ng(ys[k]) + '?', ans: [F(xs[k])], hint: 'Find ' + ng(ys[k]) + ' in the ' + n + '(x) row. Read the x above it.', why: ng(ys[k]) + ' is under x = ' + ng(xs[k]) + ', so ' + M('x = ' + ng(xs[k])) + '.' }
        ] };
      }
      if (v === 'graph') {
        var L = gridLine(false), xs3 = goodX(L, -6, 6), xq = pick(xs3.length ? xs3 : [1]), yq = L.f(xq);
        return { q: 'The graph shows ' + M('y = ' + n + '(x)') + '. Find the value of x when ' + M(n + '(x) = ' + ng(yq)) + '.', fig: lineFig(L, n), steps: [
          { type: 'num', final: 1, lab: 'x =', q: 'Find the height ' + ng(yq) + ' on the y-axis, go across to the line, and read x.', ans: [F(xq)], hint: 'The output is ' + ng(yq) + '. Which point on the line has y = ' + ng(yq) + '?', why: 'The line passes through ' + M(pt(xq, yq)) + ', so ' + M('x = ' + ng(xq)) + '.', diag: function (val) { return Math.abs(fv(val) - L.f(yq)) < 1e-9 && fv(val) !== xq ? 'That is ' + n + '(' + ng(yq) + '), the height at x = ' + ng(yq) + '. Go across from y = ' + ng(yq) + ' instead.' : null; } }
        ] };
      }
      // quad: p(x) = x² − c = k  → two solutions
      var a = ri(2, 6), cc = ri(1, 9), kv = a * a - cc;
      return { q: 'A function is ' + M('p(x) = x² − ' + cc) + '. Solve ' + M('p(x) = ' + ng(kv)) + '. Give every solution.', steps: [
        { type: 'num', q: 'Write ' + M('x² − ' + cc + ' = ' + ng(kv)) + '. Add ' + cc + ' to both sides: ' + M('x² = ?'), ans: [F(a * a)], hint: M(ng(kv) + ' + ' + cc), why: M('x² = ' + a * a) + '.' },
        { type: 'num', final: 1, labs: ['x =', 'or x ='], q: 'Which numbers squared make ' + a * a + '? Give both.', ans: [F(a), F(-a)], check: function (v) { var s = v.map(fv).sort(function (p, q) { return p - q; }); return s[0] === -a && s[1] === a; }, hint: 'A positive and a negative number both square to ' + a * a + '.', why: M(a + '² = ' + a * a) + ' and ' + M('(−' + a + ')² = ' + a * a) + ', so ' + M('x = ' + a) + ' or ' + M('x = −' + a) + '.' }
      ] };
    } };

  var CTXE = [
    { t: function (r, s) { return 'A Riyadh taxi charges a ' + s + ' SAR starting fee plus ' + r + ' SAR per kilometre. The cost of a ride of d kilometres is ' + M('C(d) = ' + r + 'd + ' + s) + '.'; }, f: 'C', v: 'd', r: [2, 2.5, 3], s: [4, 5, 6], unit: 'SAR', in: 'kilometres', out: 'cost', inc: 1 },
    { t: function (r, s) { return 'A phone plan costs ' + s + ' SAR a month plus ' + r + ' SAR for each GB of data. The bill for g GB is ' + M('B(g) = ' + r + 'g + ' + s) + '.'; }, f: 'B', v: 'g', r: [5, 8, 10], s: [30, 40, 50], unit: 'SAR', in: 'GB', out: 'bill', inc: 1 },
    { t: function (r, s) { return 'A water tank holds ' + s + ' litres and drains ' + r + ' litres per minute. The volume after t minutes is ' + M('V(t) = ' + s + ' − ' + r + 't') + '.'; }, f: 'V', v: 't', r: [20, 25, 40], s: [400, 500, 600], unit: 'litres', in: 'minutes', out: 'volume', inc: 0 },
    { t: function (r, s) { return 'A climbing gym charges a ' + s + ' SAR sign-up fee plus ' + r + ' SAR per visit. The cost of v visits is ' + M('G(v) = ' + r + 'v + ' + s) + '.'; }, f: 'G', v: 'v', r: [15, 20, 25], s: [50, 60, 100], unit: 'SAR', in: 'visits', out: 'cost', inc: 1 }
  ];
  function dec(x) { return String(+x.toFixed(2)).replace('-', '−'); }
  T.e4 = { name: 'Function notation in context and harder rules', crit: 'eval',
    idea: 'In a story, the letters tell you what each number means. In <b>C(d) = 2.5d + 4</b>, d is the distance (input) and C(d) is the cost (output). <b>C(8)</b> asks for the cost of 8 km. <b>C(d) = 29</b> gives the cost and asks for the distance.',
    formula: 'C(8) → put 8 in.      C(d) = 29 → solve 2.5d + 4 = 29.      f(a + 2) → put (a + 2) in, then simplify.',
    tips: ['Ask yourself: am I given the input or the output?', 'For f(a + 2) with f(x) = 2x − 1: 2(a + 2) − 1 = 2a + 4 − 1 = 2a + 3.', 'From two values like f(3) = 10 and f(5) = 16, the rate is (16 − 10) ÷ (5 − 3) = 3.'],
    gen: function (h, v) {
      v = v || (h ? pick(['shift', 'two']) : 'ctx');
      if (v === 'ctx') {
        var c = pick(CTXE), r = pick(c.r), s = pick(c.s), n = c.inc ? ri(3, 12) : ri(2, Math.floor(s / r) - 2), val = c.inc ? r * n + s : s - r * n;
        var d2 = c.inc ? ri(3, 14) : ri(1, Math.floor(s / r) - 1), T2 = c.inc ? r * d2 + s : s - r * d2;
        return { q: c.t(r, s), steps: [
          { type: 'num', final: 1, lab: c.f + '(' + n + ') =', q: 'a. Find ' + M(c.f + '(' + n + ')') + '.', ans: [parse(String(val))], hint: 'Put ' + n + ' in for ' + c.v + '.', why: M(c.f + '(' + n + ') = ' + (c.inc ? r + '(' + n + ') + ' + s : s + ' − ' + r + '(' + n + ')') + ' = ' + dec(val)) + ' ' + c.unit + '.' },
          mc('b. ' + M(c.f + '(' + c.v + ') = ' + dec(T2)) + '. What are you finding?', 'The number of ' + c.in + ' (the input)', ['The ' + c.out + ' (the output)', c.f + ' times ' + c.v]),
          { type: 'num', final: 1, lab: c.v + ' =', q: 'b. Find ' + c.v + ' when ' + M(c.f + '(' + c.v + ') = ' + dec(T2)) + '.', ans: [F(d2)], hint: c.inc ? 'Subtract ' + s + ', then divide by ' + r + '.' : 'Solve ' + s + ' − ' + r + c.v + ' = ' + T2 + ': subtract ' + s + ' from both sides, then divide by −' + r + '.', why: c.inc ? M(r + c.v + ' + ' + s + ' = ' + dec(T2)) + ' → ' + M(r + c.v + ' = ' + dec(T2 - s)) + ' → ' + M(c.v + ' = ' + d2) + '.' : M(s + ' − ' + r + c.v + ' = ' + T2) + ' → ' + M('−' + r + c.v + ' = ' + ng(T2 - s)) + ' → ' + M(c.v + ' = ' + d2) + '.' }
        ] };
      }
      if (v === 'shift') {
        var m = nz(-4, 5), b = nz(-7, 7), k = nz(-4, 4), cf = m, cc = m * k + b, a = nz(-5, 6), tgt = cf * a + cc;
        return { q: M('f(x) = ' + lin(m, b)) + '.', steps: [
          { type: 'num', q: 'Put ' + M('(a ' + (k < 0 ? '− ' + (-k) : '+ ' + k) + ')') + ' in for x: ' + M((m === 1 ? '' : m === -1 ? '−' : ng(m)) + '(a ' + (k < 0 ? '− ' + (-k) : '+ ' + k) + ')' + co(b, '', false)) + '. Expand the bracket: what number is with ' + M(ng(m) + ' × ' + par(k)) + '?', ans: [F(m * k)], hint: 'Multiply ' + ng(m) + ' by ' + par(k) + '.', why: M(ng(m) + '(a ' + (k < 0 ? '− ' + (-k) : '+ ' + k) + ') = ' + co(m, 'a', true) + co(m * k, '', false)) + '.' },
          { type: 'num', final: 1, labs: ['f(a ' + (k < 0 ? '− ' + (-k) : '+ ' + k) + ') =', 'a +'], q: 'a. Write ' + M('f(a ' + (k < 0 ? '− ' + (-k) : '+ ' + k) + ')') + ' in simplest form, as ' + M('▢a + ▢') + ' (the second box can be negative).', ans: [F(cf), F(cc)], hint: 'Expand, then combine ' + ng(m * k) + co(b, '', false) + '.', why: M('f(a ' + (k < 0 ? '− ' + (-k) : '+ ' + k) + ') = ' + co(m, 'a', true) + co(m * k, '', false) + co(b, '', false) + ' = ' + lin(cf, cc, 'a')) + '.' },
          { type: 'num', final: 1, lab: 'a =', q: 'b. For what value of a does ' + M('f(a ' + (k < 0 ? '− ' + (-k) : '+ ' + k) + ') = ' + ng(tgt)) + '?', ans: [F(a)], hint: 'Solve ' + M(lin(cf, cc, 'a') + ' = ' + ng(tgt)) + '.', why: M(lin(cf, cc, 'a') + ' = ' + ng(tgt)) + ' → ' + M(co(cf, 'a', true) + ' = ' + ng(tgt - cc)) + ' → ' + M('a = ' + ng(a)) + '.' }
        ] };
      }
      var m2 = nz(-4, 5), b3 = nz(-6, 9), x1 = ri(1, 4), x2 = x1 + pick([1, 2, 3]), y1 = m2 * x1 + b3, y2 = m2 * x2 + b3;
      return { q: M('f') + ' is a linear function. ' + M('f(' + x1 + ') = ' + ng(y1)) + ' and ' + M('f(' + x2 + ') = ' + ng(y2)) + '.', steps: [
        { type: 'num', q: 'Rate of change: ' + M('(' + ng(y2) + ' − ' + par(y1) + ') ÷ (' + x2 + ' − ' + x1 + ')') + ' = ?', ans: [F(m2)], hint: 'Change in output ÷ change in input.', why: M('(' + ng(y2 - y1) + ') ÷ ' + (x2 - x1) + ' = ' + ng(m2)) + '. Each step of 1 in x changes f by ' + ng(m2) + '.' },
        { type: 'num', final: 1, lab: 'f(0) =', q: 'a. Find ' + M('f(0)') + '.', ans: [F(b3)], hint: 'Count back ' + x1 + ' step' + (x1 > 1 ? 's' : '') + ' from x = ' + x1 + ': subtract ' + par(m2) + ' each time.', why: M('f(0) = ' + ng(y1) + ' − ' + x1 + ' × ' + par(m2) + ' = ' + ng(b3)) + '.' },
        { type: 'num', final: 1, labs: ['f(x) =', 'x +'], q: 'b. Write the rule as ' + M('f(x) = ▢x + ▢') + '.', ans: [F(m2), F(b3)], hint: 'The rate is the number with x, f(0) is the constant.', why: M('f(x) = ' + lin(m2, b3)) + '. Check: ' + M('f(' + x2 + ') = ' + ng(m2 * x2) + co(b3, '', false) + ' = ' + ng(y2)) + ' ✓' }
      ] };
    } };

  /* ===================== Success criterion 3: domain and range in interval notation ===================== */
  var IVTIP = '[ ] includes the endpoint (closed dot, ≤ or ≥). ( ) leaves it out (open dot, < or >). ∞ and −∞ always take ( ).';
  function ineqTxt(p) {
    if (p.a === NINF && p.b === INF) return 'all real numbers';
    if (p.a === NINF) return 'x ' + (p.bc ? '≤' : '<') + ' ' + fs(p.b);
    if (p.b === INF) return 'x ' + (p.ac ? '≥' : '>') + ' ' + fs(p.a);
    return fs(p.a) + ' ' + (p.ac ? '≤' : '<') + ' x ' + (p.bc ? '≤' : '<') + ' ' + fs(p.b);
  }
  function randPiece(h) {
    var t = pick(h ? ['both', 'left', 'right', 'both'] : ['both', 'right', 'left']);
    var a = ri(-7, 3), b = a + ri(2, 8);
    if (t === 'both') return P_(a, coin(), b, coin());
    if (t === 'right') return P_(a, coin(), INF, 0);
    return P_(NINF, 0, b, coin());
  }
  T.d1 = { name: 'Interval notation and listing domain and range', crit: 'dr',
    idea: 'The <b>domain</b> is the set of all inputs (x-values). The <b>range</b> is the set of all outputs (y-values). For a list of points, write each set in braces { }. For a stretch of numbers, use <b>interval notation</b>: the smallest value, a comma, the largest value, inside brackets that say whether each end is included.',
    formula: '−2 ≤ x < 5  →  [−2, 5)        x > 3  →  (3, ∞)        x ≤ 1  →  (−∞, 1]',
    tips: [IVTIP, 'Write the smaller number first.', 'In { }, list each value once, from smallest to largest.', 'Type ∞ as inf (or use the ∞ buttons). Type −∞ as −inf.'],
    gen: function (h, v) {
      v = v || (h ? pick(['ineq', 'line', 'set']) : pick(['set', 'ineq']));
      if (v === 'set') {
        var n = h ? 5 : 4, xs = distinct(n, -6, 9).sort(function (a, b) { return a - b; }), ys = xs.map(function () { return ri(-5, 9); });
        ys[ri(1, n - 1)] = ys[0];
        var pairs = shuffle(xs.map(function (x, i) { return [x, ys[i]]; }));
        if (!h) pairs.sort(function (a, b) { return a[0] - b[0]; });
        var D = uniqSort(xs), Rg = uniqSort(ys);
        return { q: 'List the domain and range of ' + M('{' + pairs.map(function (p) { return pt(p[0], p[1]); }).join(', ') + '}') + '. Use set brackets { }.', steps: [
          { type: 'set', final: 1, lab: 'Domain:', q: 'Domain: every input (first number).', ans: D, hint: 'List the x-values, smallest to largest.', why: 'Domain ' + M(setTxt(D)) + '.' },
          { type: 'set', final: 1, lab: 'Range:', q: 'Range: every output (second number), each once.', ans: Rg, hint: 'List the y-values. A repeated value is written once.', why: 'Range ' + M(setTxt(Rg)) + (Rg.length < ys.length ? '. ' + ng(ys[0]) + ' appears twice but is listed once.' : '.') }
        ] };
      }
      if (v === 'line') {
        var p = randPiece(true), lo = Math.min(p.a === NINF ? 0 : fv(p.a), p.b === INF ? 0 : fv(p.b)) - 2, hi = Math.max(p.a === NINF ? 0 : fv(p.a), p.b === INF ? 0 : fv(p.b)) + 2;
        if (hi - lo > 14) { lo = Math.max(lo, -8); hi = lo + 14; }
        var q2 = randPiece(true);
        return { q: 'Write each set in interval notation.<br>a. The set shown on the number line.<br>b. ' + M(ineqTxt(q2)), fig: numLine(p, Math.floor(lo), Math.ceil(hi)), steps: [
          { type: 'int', final: 1, labs: ['a.'], q: 'a. The number line.', ans: [[p]], hint: 'Closed dot → [ or ]. Open dot → ( or ). An arrow → ∞ or −∞.', why: M(ivTxt([p])) + ': ' + IVTIP },
          { type: 'int', final: 1, labs: ['b.'], q: 'b. ' + M(ineqTxt(q2)), ans: [[q2]], hint: '≤ and ≥ include the endpoint. < and > do not.', why: M(ineqTxt(q2) + '  →  ' + ivTxt([q2])) + '.' }
        ] };
      }
      var a1 = ri(-6, 2), b1 = a1 + ri(3, 8), p1 = h ? randPiece(true) : P_(a1, coin(.6), b1, coin(.4)), p2 = h ? randPiece(true) : (coin() ? P_(ri(-4, 6), coin(), INF, 0) : P_(NINF, 0, ri(-4, 6), coin()));
      if (h && coin(.3)) p2 = P_(NINF, 0, INF, 0);
      return { q: 'Write each inequality in interval notation.<br>a. ' + M(ineqTxt(p1)) + '<br>b. ' + M(ineqTxt(p2)), steps: [
        mc('In interval notation, which bracket shows that an endpoint is <b>included</b>?', 'A square bracket [ or ]', ['A round bracket ( or )', 'Either one', 'Braces { }']),
        { type: 'int', final: 1, labs: ['a.'], q: 'a. ' + M(ineqTxt(p1)), ans: [[p1]], hint: 'Smaller number first. ≤ or ≥ → square bracket.', why: M(ineqTxt(p1) + '  →  ' + ivTxt([p1])) + '.' },
        { type: 'int', final: 1, labs: ['b.'], q: 'b. ' + M(ineqTxt(p2)), ans: [[p2]], hint: 'No end on one side? Use ∞ or −∞ with a round bracket.', why: M(ineqTxt(p2) + '  →  ' + ivTxt([p2])) + (p2.a === NINF && p2.b === INF ? ' (every number).' : '.') }
      ] };
    } };

  // a graph's domain and range from its pieces
  function segDR(x1, y1, c1, x2, y2, c2) {   // c: 'c' closed, 'o' open
    var L = x1 < x2 ? [x1, c1, x2, c2] : [x2, c2, x1, c1], D = P_(L[0], L[1] === 'c', L[2], L[3] === 'c');
    var Ry = y1 < y2 ? [y1, c1, y2, c2] : [y2, c2, y1, c1], Rr = P_(Ry[0], Ry[1] === 'c', Ry[2], Ry[3] === 'c');
    return { D: [D], R: [Rr] };
  }
  function drWhy(kind, D, Rr, extra) { return 'Domain ' + M(ivTxt(D)) + ' (read left to right along the x-axis). Range ' + M(ivTxt(Rr)) + ' (read bottom to top along the y-axis).' + (extra ? ' ' + extra : ''); }
  T.d2 = { name: 'Domain and range from a graph', crit: 'dr',
    idea: 'To read the <b>domain</b>, look left to right: where does the graph start and stop along the x-axis? For the <b>range</b>, look bottom to top along the y-axis. A <b>closed dot</b> is included [ ], an <b>open dot</b> is not ( ), and an <b>arrow</b> means it keeps going (∞ or −∞).',
    formula: 'Closed dot at x = −2, open dot at x = 4  →  domain [−2, 4)        Arrow to the right → …, ∞)',
    tips: ['Domain uses x-values only; range uses y-values only.', 'For range, the lowest point might not be at an end: check the vertex of a parabola.', 'A slanted line with arrows both ways: domain and range are both (−∞, ∞).', 'Two separate pieces? Join their intervals with ∪.'],
    gen: function (h, v) {
      v = v || (h ? pick(['para', 'union', 'line', 'open']) : pick(['seg', 'open', 'ray']));
      var x1, y1, x2, y2, c1, c2, dd, segs, extra = '';
      if (v === 'seg' || v === 'open') {
        do { x1 = ri(-6, 1); x2 = x1 + ri(3, 8); y1 = ri(-6, 6); y2 = ri(-6, 6); } while (x2 > 7 || Math.abs(y1 - y2) < 2);
        c1 = 'c'; c2 = 'c'; if (v === 'open') { if (coin()) c1 = 'o'; else c2 = 'o'; }
        dd = segDR(x1, y1, c1, x2, y2, c2); segs = [{ pts: [[x1, y1], [x2, y2]], s: c1, e: c2 }];
        if (v === 'open') extra = 'The open dot at ' + M(pt(c1 === 'o' ? x1 : x2, c1 === 'o' ? y1 : y2)) + ' gives a round bracket on that end of both.';
      } else if (v === 'ray') {
        x1 = ri(-5, 3); y1 = ri(-5, 4); var dx = coin() ? 1 : -1, sl = nz(-2, 2) * (coin(.7) ? 1 : .5), cl = coin(.65) ? 'c' : 'o';
        var end = ray(x1, y1, dx, dx * sl); segs = [{ pts: [[x1, y1], end], s: cl, e: 'a' }];
        var D = dx > 0 ? P_(x1, cl === 'c', INF, 0) : P_(NINF, 0, x1, cl === 'c'), up = dx * sl > 0;
        var Rr = up ? P_(y1, cl === 'c', INF, 0) : P_(NINF, 0, y1, cl === 'c');
        dd = { D: [D], R: [Rr] }; extra = 'The arrow points ' + (dx > 0 ? 'right' : 'left') + ' and ' + (up ? 'up' : 'down') + ', so one end of each is ' + (dx > 0 ? '∞' : '−∞') + (up === (dx > 0) ? '' : '') + '.';
      } else if (v === 'line') {
        if (coin(.5)) { var m = nz(-2, 2), b = ri(-3, 3); segs = [{ pts: curve(function (x) { return m * x + b; }), s: 'a', e: 'a' }]; dd = { D: [P_(NINF, 0, INF, 0)], R: [P_(NINF, 0, INF, 0)] }; extra = 'A slanted line with arrows both ways covers every x and every y.'; }
        else { var c = nz(-5, 5); segs = [{ pts: [[-LIM, c], [LIM, c]], s: 'a', e: 'a' }]; dd = { D: [P_(NINF, 0, INF, 0)], R: [P_(c, 1, c, 1)] }; extra = 'A horizontal line has only one output, so the range is just ' + ng(c) + ' (written [' + ng(c) + ', ' + ng(c) + '] or {' + ng(c) + '}).'; }
      } else if (v === 'para') {
        var hh = ri(-3, 3), kk = ri(-5, 4), upp = coin(.7) ? 1 : -1; if (upp < 0) kk = ri(-2, 5);
        segs = [{ pts: curve(function (x) { return upp * (x - hh) * (x - hh) + kk; }), s: 'a', e: 'a' }];
        dd = { D: [P_(NINF, 0, INF, 0)], R: [upp > 0 ? P_(kk, 1, INF, 0) : P_(NINF, 0, kk, 1)] };
        extra = 'The vertex ' + M(pt(hh, kk)) + ' is the ' + (upp > 0 ? 'lowest' : 'highest') + ' point, and it is on the graph, so it is included.';
      } else {   // union of two segments
        var a1 = ri(-7, -5), a2 = a1 + ri(2, 3), b1 = a2 + ri(1, 3), b2 = Math.min(7, b1 + ri(2, 4)), ya = ri(-6, -2), yb = ya + ri(1, 3), yc = yb + ri(1, 2), yd = Math.min(7, yc + ri(1, 3));
        var oc = coin() ? ['c', 'o'] : ['o', 'c'];
        segs = [{ pts: [[a1, ya], [a2, yb]], s: 'c', e: 'c' }, { pts: [[b1, yc], [b2, yd]], s: oc[0], e: oc[1] }];
        dd = { D: [P_(a1, 1, a2, 1), P_(b1, oc[0] === 'c', b2, oc[1] === 'c')], R: [P_(ya, 1, yb, 1), P_(yc, oc[0] === 'c', yd, oc[1] === 'c')] };
        extra = 'Two separate pieces, so each set is two intervals joined with ∪.';
      }
      var Dn = dd.D, Rn = dd.R;
      return { q: 'Write the domain and range of the graph in interval notation.', fig: graph({ segs: segs, aria: 'A graph with marked endpoints' }), steps: [
        mc('Which values make up the <b>domain</b>?', 'The x-values the graph covers, left to right', ['The y-values the graph covers, bottom to top', 'Only the x-values of the endpoints', 'Where the graph crosses the axes']),
        { type: 'int', final: 1, labs: ['Domain:', 'Range:'], pieces: Dn.length, q: 'Domain and range:', ans: [Dn, Rn], hint: 'Domain: leftmost x to rightmost x. Range: lowest y to highest y. ' + IVTIP, why: drWhy(v, Dn, Rn, extra) }
      ] };
    } };

  var CTXD = [
    { t: function (S, r) { return 'A phone battery starts at ' + S + '% and loses ' + r + '% every hour until it reaches 0%. The charge after t hours is ' + M('b(t) = ' + S + ' − ' + r + 't') + '.'; }, f: 'b', S: [60, 80, 90, 100], r: [4, 5, 10], dec: 1 },
    { t: function (S, r) { return 'A water tank holds ' + S + ' litres and drains at ' + r + ' litres per minute until it is empty. The volume after t minutes is ' + M('V(t) = ' + S + ' − ' + r + 't') + '.'; }, f: 'V', S: [400, 500, 600, 800], r: [20, 25, 40, 50], dec: 1 },
    { t: function (S, r) { return 'A candle is ' + S + ' cm tall and burns ' + r + ' cm every hour until it is gone. Its height after t hours is ' + M('c(t) = ' + S + ' − ' + r + 't') + '.'; }, f: 'c', S: [18, 24, 30], r: [2, 3], dec: 1 },
    { t: function (S, r, C) { return 'A game download is at ' + S + '% and goes up ' + r + '% every minute until it reaches ' + C + '%. The amount after t minutes is ' + M('d(t) = ' + S + ' + ' + r + 't') + '.'; }, f: 'd', S: [10, 20, 40], r: [5, 10, 15], C: 100, dec: 0 },
    { t: function (S, r, C) { return 'Lina has ' + S + ' SAR saved and adds ' + r + ' SAR each week until she has ' + C + ' SAR for a bike. Her savings after w weeks are ' + M('s(w) = ' + S + ' + ' + r + 'w') + '.'; }, f: 's', S: [50, 80, 100], r: [20, 25, 40], C: 500, dec: 0, v: 'w' }
  ];
  T.d3 = { name: 'Domain and range in a real-world situation', crit: 'dr',
    idea: 'In a story, the domain and range must make sense. Time starts at <b>0</b> and stops when the situation ends (empty, full, goal reached). Find that stopping time by solving the equation, then read the outputs from start to finish.',
    formula: 'b(t) = 80 − 5t until 0%:  80 − 5t = 0 → t = 16.   Domain [0, 16].   Range [0, 80].',
    tips: ['Both ends are included: the start and the moment it stops really happen. Use [ ].', 'The range runs from the smallest output to the largest, even if the function goes down.', '(−∞, ∞) is not right for a story: time cannot be negative.'],
    gen: function (h, v) {
      var c, S, r, C, Tend, g = 0;
      do {
        c = h ? pick(CTXD) : pick(CTXD.filter(function (z) { return z.dec; }));
        S = pick(c.S); r = pick(c.r); C = c.C || 0;
        Tend = c.dec ? F(S, r) : F(C - S, r); g++;
      } while (g < 60 && (h ? false : Tend[1] !== 1));
      var vv = c.v || 't', hi = c.dec ? S : C, lo = c.dec ? 0 : S;
      var D = [P_(0, 1, Tend, 1)], Rr = [P_(lo, 1, hi, 1)];
      return { q: c.t(S, r, C) + ' Write the domain and range for this situation in interval notation.', steps: [
        { type: 'num', q: 'When does it stop? Solve ' + M(c.dec ? S + ' − ' + r + vv + ' = 0' : S + ' + ' + r + vv + ' = ' + C) + '.', ans: [Tend], hint: c.dec ? 'Divide ' + S + ' by ' + r + '.' : 'Subtract ' + S + ' from ' + C + ', then divide by ' + r + '.', why: c.dec ? M(r + vv + ' = ' + S + ' → ' + vv + ' = ' + S + ' ÷ ' + r + ' = ' + fs(Tend)) + '.' : M(r + vv + ' = ' + (C - S) + ' → ' + vv + ' = ' + fs(Tend)) + '.' },
        { type: 'int', final: 1, labs: ['Domain:', 'Range:'], q: 'Domain (the inputs ' + vv + ') and range (the outputs):', ans: [D, Rr], hint: 'Inputs run from 0 to the stopping time. Outputs run from the smallest value to the largest. Both ends happen, so use [ ].', why: 'Domain ' + M(ivTxt(D)) + ': from ' + vv + ' = 0 to ' + vv + ' = ' + fs(Tend) + '. Range ' + M(ivTxt(Rr)) + ': the output goes ' + (c.dec ? 'down from ' + S + ' to 0' : 'up from ' + S + ' to ' + C) + '. Smaller number first.' }
      ] };
    } };

  // Khan Academy (search links: they always open, even if a video is renamed)
  var KA = 'https://www.khanacademy.org/search?page_search_query=';
  var VIDS = {
    f1: [['Testing if a relation is a function', 'testing if a relationship is a function']],
    f2: [['Recognizing functions from graphs and mappings', 'recognizing functions from graph']],
    f3: [['Recognizing functions in context', 'recognizing functions word problems']],
    e1: [['Evaluating functions', 'evaluating functions']],
    e2: [['Evaluating functions from a graph or table', 'evaluate function from graph']],
    e3: [['Function inputs and outputs', 'function inputs and outputs equation']],
    e4: [['Function notation word problems', 'function notation word problems']],
    d1: [['Intervals and interval notation', 'interval notation']],
    d2: [['Domain and range from a graph', 'domain and range from graph']],
    d3: [['Domain and range in context', 'domain of a modeling function']]
  };
  function vidBox(id, lead) {
    var v = VIDS[id]; if (!v) return null;
    var b = el('div', { 'class': 'khan' }, [el('b', { text: lead || '🎬 Stuck? Find a short Khan Academy video:' })]);
    var ul = el('ul', {}); v.forEach(function (x) { ul.appendChild(el('li', {}, [el('a', { href: KA + encodeURIComponent(x[1]), target: '_blank', rel: 'noopener', text: x[0] })])); });
    b.appendChild(ul); return b;
  }

  var CRIT = [
    { id: 'func', name: 'Identify whether a relationship is a function using graphs, tables, ordered pairs and mappings', strand: 'C1 · Success criterion 1', topics: ['f1', 'f2', 'f3'] },
    { id: 'eval', name: 'Evaluate functions using f(x) notation, equations, tables and graphs', strand: 'C1 · Success criterion 2', topics: ['e1', 'e2', 'e3', 'e4'] },
    { id: 'dr', name: 'Identify and write the domain and range of a function using interval notation', strand: 'C1 · Success criterion 3', topics: ['d1', 'd2', 'd3'] }
  ];
  var ORDER = []; CRIT.forEach(function (c) { ORDER = ORDER.concat(c.topics); });
  var LV = ['Not started', 'Limited', 'Emerging', 'Developed', 'Deep'];

  /* ---------------- progress and mastery ---------------- */
  var P = SFA.store.get(KEY, null);
  if (!P || !P.t) P = { v: 1, t: {} };
  /* whose progress P is. On a shared computer the page can stay open while one student signs out and another signs
     in: their saved progress is cleared or swapped underneath, so P is read again instead of carrying the last
     student's skills over (and saving them to the new student's name). */
  function who() { return SFA.store.get('sync.sid', null); }
  var OWNER = who(), REOWNED = false;
  function ownerChanged() {
    if (who() === OWNER) return false;
    OWNER = who(); P = SFA.store.get(KEY, null); if (!P || !P.t) P = { v: 1, t: {} };
    REOWNED = true; return true;
  }
  function st(id) { return P.t[id] || (P.t[id] = { g: 0, h: [], s: 0, n: 0, dev: 0, rv: 0 }); }
  function lvl(id) {
    var t = P.t[id]; if (!t || (!t.n && !t.g && !t.tried)) return 0;
    var last = t.h.slice(-4), right = last.reduce(function (a, b) { return a + b; }, 0), all = t.h.reduce(function (a, b) { return a + b; }, 0);
    if (t.dev || (last.length >= 3 && right >= 3)) return t.s >= 2 ? 4 : 3;
    if ((t.g >= 1 && all >= 1) || all >= 2) return 2;
    return 1;
  }
  function critLvl(c) { return Math.min.apply(null, c.topics.map(lvl)); }
  // how much practice a skill record holds (more = newer, when two tabs or computers disagree)
  function work(t) { return t ? (t.n || 0) + (t.g || 0) + (t.s || 0) + (t.tried ? 1 : 0) : -1; }
  // another tab of the review (opened twice from a lesson) may have saved since this one loaded: keep its newer skills
  function mergeStored() {
    if (ownerChanged()) return true;
    var S = SFA.store.get(KEY, null); if (!S || !S.t || S === P) return false;
    var changed = false;
    Object.keys(S.t).forEach(function (id) { if (work(S.t[id]) > work(P.t[id])) { P.t[id] = S.t[id]; changed = true; } });
    return changed;
  }
  // every level on screen (the skill's badge, the progress line, the home tiles) follows the saved progress
  function refreshLevels() {
    if (REOWNED) { REOWNED = false; draw(); return; }   // a different student: draw everything again from their own progress
    if (view.at === 'home' || view.at === 'quest') { var y = window.scrollY; draw(); window.scrollTo(0, y); return; }
    if (view.at !== 'topic') return;
    var L = lvl(view.id), old = app.querySelector('.tophead .badge'); if (old) old.parentNode.replaceChild(badge(L), old);
    var note = app.querySelector('.deepnote'); if (L >= 4 && !note) { var h = app.querySelector('.tophead'); if (h) h.parentNode.insertBefore(deepNote(view.id), h.nextSibling.nextSibling); }
  }
  function save() {
    mergeStored();
    SFA.store.set(KEY, P);
    refreshLevels();
    if (!SFA.sync || !SFA.sync.on) return;
    var levels = ORDER.map(function (id) { var L = lvl(id); return { id: id, tier: ['none', 'limited', 'emerging', 'devel', 'deep'][L], name: T[id].name, done: L >= 3, skipped: false }; });
    var dn = levels.filter(function (L) { return L.done; }).length, deep = ORDER.every(function (id) { return lvl(id) === 4; });
    SFA.sync.report(KEY, P, { levels: levels, levelsDone: dn, levelsTotal: ORDER.length, coreDone: dn, coreTotal: ORDER.length, standard: dn === ORDER.length, specials: deep ? ['Deep on every skill'] : [], assisted: ORDER.reduce(function (a, id) { return a + ((P.t[id] || {}).rv || 0); }, 0), tickets: 0 });
  }

  /* ---------------- answer widgets ---------------- */
  function diag(v, a, s) {
    if (!v || !a) return 'Type a number, a fraction like −3/4, or a decimal.';
    var d = s && s.diag && s.diag(v); if (d) return d;
    if (feq(v, F(-a[0], a[1]))) return 'Close: check the sign.';
    return 'Not quite.';
  }
  // a list of numbers typed as "−1, 0, 3" (braces optional)
  function parseSet(t) {
    t = String(t || '').replace(/[{}]/g, '').trim(); if (!t) return null;
    var parts = t.split(/[,;]|\s+(?=[-−]?\d)/).map(function (x) { return x.trim(); }).filter(Boolean), out = [];
    for (var i = 0; i < parts.length; i++) { var f = parse(parts[i]); if (!f) return null; out.push(f); }
    return out;
  }
  function setEq(v, ans) {
    if (!v) return false;
    var u = []; v.forEach(function (f) { if (!u.some(function (g) { return feq(f, g); })) u.push(f); });
    return u.length === ans.length && ans.every(function (a) { return u.some(function (f) { return feq(f, F(a)); }); });
  }
  // the interval-notation answer box: [ or ( · first end · second end · ] or ) for each piece
  var lastEnd = null;
  function ivField(lab, pieces) {
    var row = el('div', { 'class': 'ivrow' }), ps = [];
    row.appendChild(el('b', { 'class': 'ivlab', text: lab }));
    for (var k = 0; k < pieces; k++) {
      if (k) row.appendChild(el('span', { 'class': 'ivu', text: '∪' }));
      var L = el('button', { type: 'button', 'class': 'ivb', 'aria-label': 'Left bracket: tap to switch', text: '[' }), Rb = el('button', { type: 'button', 'class': 'ivb', 'aria-label': 'Right bracket: tap to switch', text: ']' });
      var a = el('input', { type: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-label': lab + ' first number' }), b = el('input', { type: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-label': lab + ' second number' });
      [L, Rb].forEach(function (x) { x.addEventListener('click', function () { if (x.disabled) return; x.textContent = x.textContent === '[' ? '(' : x.textContent === '(' ? '[' : x.textContent === ']' ? ')' : ']'; }); });
      [a, b].forEach(function (x) { x.addEventListener('focus', function () { lastEnd = x; }); });
      row.appendChild(el('span', { 'class': 'ivp' }, [L, a, el('span', { 'class': 'ivc', text: ',' }), b, Rb]));
      ps.push({ L: L, R: Rb, a: a, b: b });
    }
    return { node: row, ps: ps,
      read: function () { return ps.map(function (p) { var A = parseEnd(p.a.value), B = parseEnd(p.b.value); if (!A || !B) return null; return { a: A, ac: p.L.textContent === '[', b: B, bc: p.R.textContent === ']' }; }); },
      lock: function () { ps.forEach(function (p) { [p.L, p.R, p.a, p.b].forEach(function (x) { x.disabled = true; }); }); },
      inputs: function () { var o = []; ps.forEach(function (p) { o.push(p.a, p.b); }); return o; } };
  }
  function infBtns() {
    function put(t) { if (lastEnd && !lastEnd.disabled) { lastEnd.value = t; lastEnd.focus(); } }
    return el('div', { 'class': 'ivinf' }, [el('span', { 'class': 'muted', text: 'Tap a box, then: ' }), el('button', { type: 'button', 'class': 'btn small', text: '−∞', onclick: function () { put('−∞'); } }), el('button', { type: 'button', 'class': 'btn small', text: '∞', onclick: function () { put('∞'); } }), el('span', { 'class': 'muted', text: 'Tap a bracket to switch [ ↔ (.' })]);
  }
  function ivFeedback(v, ans) {
    var bad = '', swapped = false;
    for (var i = 0; i < ans.length; i++) {
      var s = v[i], a = ans[i];
      if (ivEq(s, a)) continue;
      if (s && s.some(function (p) { return (p.a === INF) || (p.b === NINF); })) return '∞ goes on the right and −∞ on the left: write the smaller value first.';
      if (s && s.some(function (p) { return (p.a === NINF && p.ac) || (p.b === INF && p.bc); })) return '∞ and −∞ always take a round bracket ( ).';
      if (s && s.some(function (p) { return p.a !== NINF && p.b !== INF && p.a !== INF && p.b !== NINF && fv(p.a) > fv(p.b); })) return 'Write the smaller number first.';
      if (s && ivNumsEq(s.slice().sort(function (p, q) { return fv(p.a) - fv(q.a); }), a.slice().sort(function (p, q) { return fv(p.a) - fv(q.a); }))) bad = bad || 'The numbers are right. Check the brackets: [ ] includes the end, ( ) leaves it out.';
      if (ans.length === 2 && s && ivEq(s, ans[1 - i])) swapped = true;
    }
    if (swapped) return 'It looks like domain and range are swapped. Domain = x-values, range = y-values.';
    return bad || 'Not quite.';
  }
  // builds the input for one step; returns { node, read, check, feedback, lock, reveal }
  function widget(s) {
    var box = el('div', {}), w = { node: box };
    if (s.type === 'num') {
      var labs = s.labs || [s.lab || 'Answer'], ins = labs.map(function (L) { var i = el('input', { type: 'text', inputmode: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-label': L }); return i; });
      box.appendChild(el('div', { 'class': 'inrow' }, labs.map(function (L, i) { return el('label', {}, [L, ins[i]]); })));
      w.read = function () { return ins.map(function (i) { return parse(i.value); }); };
      w.check = function (v) { if (s.check) return s.check(v); return v.every(function (f, i) { return f && feq(f, s.ans[i]); }); };
      w.feedback = function (v) { if (v.some(function (f) { return !f; })) return 'Type a number, a fraction like −3/4, or a decimal.'; return s.ans.length === 1 ? diag(v[0], s.ans[0], s) : 'Not quite. Check each number.'; };
      w.lock = function () { ins.forEach(function (i) { i.disabled = true; }); };
      w.focus = function () { ins[0].focus(); };
      w.enter = ins;
    } else if (s.type === 'set') {
      var si = el('input', { type: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-label': s.lab || 'List', placeholder: 'e.g. −1, 0, 3', 'class': 'setin' });
      box.appendChild(el('div', { 'class': 'inrow' }, [el('label', {}, [s.lab || 'Answer', el('span', { 'class': 'brace', text: '{' }), si, el('span', { 'class': 'brace', text: '}' })])]));
      w.read = function () { return parseSet(si.value); };
      w.check = function (v) { return setEq(v, s.ans); };
      w.feedback = function (v) { if (!v) return 'Type the numbers with commas between them, like −1, 0, 3.'; return v.length < s.ans.length ? 'Something is missing.' : 'Not quite. Check each value.'; };
      w.lock = function () { si.disabled = true; };
      w.focus = function () { si.focus(); };
      w.enter = [si];
    } else if (s.type === 'int') {
      var fields = (s.labs || ['Answer']).map(function (L, k) { return ivField(L, s.ans[k].length); });
      fields.forEach(function (f) { box.appendChild(f.node); });
      box.appendChild(infBtns());
      w.read = function () { return fields.map(function (f) { return f.read(); }); };
      w.check = function (v) { return v.every(function (x, k) { return x && x.every(Boolean) && ivEq(x, s.ans[k]); }); };
      w.feedback = function (v) { if (v.some(function (x) { return !x || !x.every(Boolean); })) return 'Fill every box: numbers, or ∞ / −∞.'; return ivFeedback(v, s.ans); };
      w.lock = function () { fields.forEach(function (f) { f.lock(); }); };
      w.focus = function () { fields[0].ps[0].a.focus(); };
      w.enter = [].concat.apply([], fields.map(function (f) { return f.inputs(); }));
      w.empty = function (v) { return v.some(function (x) { return !x || !x.every(Boolean); }); };
    } else if (s.type === 'mc') {
      var sel = -1, bs = s.choices.map(function (c, i) { return el('button', { type: 'button', 'aria-pressed': 'false', onclick: function () { if (box.dataset.locked) return; sel = i; bs.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); }); } }); });
      bs.forEach(function (b, i) { b.innerHTML = s.choices[i]; });
      box.appendChild(el('div', { 'class': 'mcs' + (s.yn ? ' yn' : '') }, bs));
      w.read = function () { return sel; };
      w.check = function (v) { return v === s.ans; };
      w.feedback = function (v) { return v < 0 ? 'Pick an answer first.' : 'Not that one.'; };
      w.lock = function (show) { box.dataset.locked = '1'; if (show) { bs[s.ans].classList.add('right'); if (sel >= 0 && sel !== s.ans) bs[sel].classList.add('wrong'); } };
      w.focus = function () { bs[0].focus(); };
    } else if (s.type === 'graph') {
      var picks = [], g = el('div', {}), read = el('div', { 'class': 'muted', style: 'font-size:14px;margin-top:4px' }), locked = false;
      function draw(extra) { g.innerHTML = graph({ pick: !locked, pts: picks.map(function (p) { return { x: p.x, y: p.y, label: '(' + ng(p.x) + ', ' + ng(p.y) + ')' }; }), lines: extra || [], aria: 'Click grid points to plot them' }); read.textContent = picks.length ? 'Plotted: ' + picks.map(function (p) { return '(' + ng(p.x) + ', ' + ng(p.y) + ')'; }).join(' and ') : 'Click two grid points.'; }
      g.addEventListener('click', function (e) {
        if (locked) return; var sv = g.querySelector('svg'), r = sv.getBoundingClientRect();
        var x = Math.round((e.clientX - r.left) / r.width * 2 * R - R), y = Math.round(R - (e.clientY - r.top) / r.height * 2 * R);
        if (Math.abs(x) > R - 0 || Math.abs(y) > R) return;
        var dup = picks.findIndex(function (p) { return p.x === x && p.y === y; });
        if (dup >= 0) picks.splice(dup, 1); else { if (picks.length >= 2) picks.shift(); picks.push({ x: x, y: y }); }
        draw();
      });
      draw();
      box.appendChild(g); box.appendChild(read);
      box.appendChild(el('div', { 'class': 'btns' }, [el('button', { type: 'button', 'class': 'btn small', text: 'Clear points', onclick: function () { if (!locked) { picks = []; draw(); } } })]));
      var on = function (p) { return Math.abs(p.y - (fv(s.line.m) * p.x + fv(s.line.b))) < 1e-9; };
      w.read = function () { return picks.slice(); };
      w.check = function (v) { return v.length === 2 && on(v[0]) && on(v[1]); };
      w.feedback = function (v) { if (v.length < 2) return 'Plot two points.'; var bad = v.filter(function (p) { return !on(p); }); return bad.length === 2 ? 'Neither point is on the line. Start at the y-intercept.' : 'One point is right, but (' + ng(bad[0].x) + ', ' + ng(bad[0].y) + ') is not on the line. Use rise over run from the other point.'; };
      w.lock = function (show) { locked = true; draw(show ? [{ m: s.line.m, b: s.line.b }] : []); };
      w.focus = function () { };
    } else if (s.type === 'frame') {
      var sels = [], kids = [];
      s.parts.forEach(function (p) {
        if (typeof p === 'string') { kids.push(p); return; }
        var x = el('select', { 'aria-label': 'Choose a word' }, [el('option', { value: '', text: '…' })].concat(p.o.map(function (o) { return el('option', { value: o, text: o }); })));
        sels.push({ el: x, a: p.a }); kids.push(x);
      });
      box.appendChild(el('div', { 'class': 'frame' }, kids));
      w.read = function () { return sels.map(function (x) { return x.el.value; }); };
      w.check = function (v) { return v.every(function (x, i) { return x === sels[i].a; }); };
      w.feedback = function (v) { var n = v.filter(function (x, i) { return x !== sels[i].a; }).length; return n + (n === 1 ? ' blank is' : ' blanks are') + ' not right yet.'; };
      w.lock = function (show) { sels.forEach(function (x) { x.el.disabled = true; if (show) x.el.value = x.a; }); };
      w.focus = function () { sels[0].el.focus(); };
    }
    return w;
  }
  function ansText(s) {
    if (s.at) return s.at;
    if (s.type === 'num') return s.ans.map(fs).join(', ');
    if (s.type === 'mc') return s.choices[s.ans];
    if (s.type === 'set') return M(setTxt(s.ans));
    if (s.type === 'int') return s.ans.map(function (a, k) { return (s.labs && s.labs.length > 1 ? s.labs[k] + ' ' : '') + M(ivTxt(a)); }).join(' · ');
    if (s.type === 'frame') return s.parts.map(function (p) { return typeof p === 'string' ? p : p.a; }).join('');
    return '';
  }
  function html(tag, cls, h) { var e = el(tag, cls ? { 'class': cls } : {}); e.innerHTML = h; return e; }
  function probCard(p, tag, stretch) {
    var c = el('div', { 'class': 'prob' });
    c.appendChild(html('span', 'tag' + (stretch ? ' st' : ''), tag));
    c.appendChild(html('div', 'pq', p.q));
    if (p.fig) c.appendChild(html('div', 'fig', p.fig));
    return c;
  }
  function solved(s, i, showNum) {
    var d = el('div', { 'class': 'step ok' });
    d.appendChild(html('div', 'sq', (showNum ? '<span class="n">' + (i + 1) + '</span>' : '') + s.q));
    d.appendChild(html('div', '', 'Answer: <span class="got">' + ansText(s) + '</span>'));
    d.appendChild(html('div', 'why', s.why));
    return d;
  }

  // after Deep: tell the student they can move on, and point to the next skill that still needs work
  function nextSkill(id) {
    var rest = ORDER.filter(function (k) { return k !== id && lvl(k) < 4; });
    if (!rest.length) return null;
    var min = Math.min.apply(null, rest.map(lvl));
    return rest.filter(function (k) { return lvl(k) === min; })[0];
  }
  function deepNote(id) {
    var nx = nextSkill(id), d = el('div', { 'class': 'deepnote', role: 'status' });
    d.appendChild(html('div', '', '<b>🏆 Deep: you have mastered this skill.</b> You can move on now. ' + (nx ? 'Next up: <b>' + T[nx].name + '</b> (' + LV[lvl(nx)] + ').' : 'Every skill is at Deep. Amazing work!') + ' You can still practise here if you want to.'));
    if (nx) d.appendChild(el('div', { 'class': 'btns' }, [el('button', { 'class': 'btn primary', type: 'button', text: 'Move on to ' + T[nx].name + ' →', onclick: function () { go({ at: 'topic', id: nx, tab: lvl(nx) ? 'ind' : 'learn' }); } }), el('button', { 'class': 'btn', type: 'button', text: '← All skills', onclick: function () { go({ at: 'home' }); } })]));
    return d;
  }

  /* ---------------- screens ---------------- */
  var app = document.getElementById('app'), view = { at: 'home' };
  function go(v) { view = v; draw(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function draw() {
    mergeStored();
    app.innerHTML = '';
    if (view.at === 'home') home();
    else if (view.at === 'mixed') mixed();
    else if (view.at === 'quest') quest();
    else topic();
  }
  function meter(L) { return el('div', { 'class': 'meter l' + L, 'aria-hidden': 'true' }, [1, 2, 3, 4].map(function (k) { return el('i', { 'class': k <= L ? 'on' : '' }); })); }
  function badge(L) { return el('span', { 'class': 'badge l' + L, text: LV[L] }); }

  function home() {
    var all = ORDER.map(lvl), dev = all.filter(function (L) { return L >= 3; }).length;
    var intro = el('section', { 'class': 'card' });
    intro.innerHTML = '<h2>Functions and Graphing · Part 1</h2><p style="margin:0">Get ready for the Unit 3 formative (Wed 9 Dec) and summative (Wed 16 Dec), both on paper. Every skill has three parts: <b>📖 Learn</b> the idea with a worked example, <b>🪜 Guided practice</b> one step at a time with hints, and <b>🎯 On your own</b> practice that moves you toward mastery. New problems every time.</p>' +
      '<p class="eu"><b>Big idea:</b> testing and improving models allows us to identify errors, refine our thinking, and make decisions that are more informed and responsive to real-world complexity.</p>';
    intro.appendChild(el('div', { 'class': 'mast' }, [el('b', { text: dev + ' of ' + ORDER.length + ' skills at Developed or better' }), el('span', { 'class': 'muted', text: 'Developed is the goal for the assessment.' })]));
    var key = el('div', { 'class': 'lvlkey' }, [1, 2, 3, 4].map(function (L) { var s = el('span', { 'class': 'l' + L, style: 'border-color:var(--lc)', text: LV[L] }); return s; }));
    intro.appendChild(key);
    intro.appendChild(el('div', { 'class': 'btns' }, [el('button', { 'class': 'btn primary', type: 'button', text: '🗺️ Mastery Quest', onclick: function () { go({ at: 'quest' }); } }), el('button', { 'class': 'btn', type: 'button', text: '🔀 Mixed review: practise my weakest skills', onclick: function () { go({ at: 'mixed' }); } })]));
    app.appendChild(intro);

    var sec = el('section', { 'class': 'card' }, [html('h2', '', 'Your progress toward mastery'), html('p', 'muted', 'These are the three success criteria on your task sheet. Each shows the level that all of its skills have reached. Open a skill to learn or practise it.')]);
    var crit = el('div', { 'class': 'crit' });
    CRIT.forEach(function (c) {
      var L = critLvl(c), row = el('div', { 'class': 'crow l' + L });
      row.appendChild(el('div', { 'class': 'ch' }, [el('div', {}, [el('div', { 'class': 'strand', text: c.strand }), el('b', { text: c.name })]), badge(L)]));
      row.appendChild(meter(L));
      row.appendChild(el('div', { 'class': 'tiles' }, c.topics.map(function (id) {
        var l = lvl(id), t = P.t[id];
        return el('button', { 'class': 'tile l' + l, type: 'button', onclick: function () { go({ at: 'topic', id: id, tab: l ? 'ind' : 'learn' }); } }, [
          el('span', { 'class': 'tn', text: T[id].name }), meter(l), el('span', { 'class': 'ts', text: l >= 4 ? '🏆 Deep: mastered, move on' : LV[l] + (t && t.h.length ? ' · ' + t.h.filter(Boolean).length + ' right on your own' : '') })]);
      })));
      crit.appendChild(row);
    });
    sec.appendChild(crit); app.appendChild(sec);

    var rub = el('details', { 'class': 'card' });
    rub.innerHTML = '<summary><b>What the levels mean (from the task sheet rubric)</b></summary><div class="scroll"><table class="rub"><tr><th>Level</th><th>In this review</th><th>On the rubric</th></tr>' +
      '<tr><td><b>Limited</b></td><td>You have started the skill.</td><td>Begins to show the concept in simple, familiar problems; accuracy is developing.</td></tr>' +
      '<tr><td><b>Emerging</b></td><td>A guided problem finished without help, plus a problem right on your own (or two right on your own).</td><td>Applies strategies to simple problems and sometimes reaches correct solutions.</td></tr>' +
      '<tr><td class="goal"><b>Developed</b></td><td class="goal">3 of your last 4 problems on your own are right.</td><td class="goal">Effectively uses the methods in most problems, usually arriving at correct solutions.</td></tr>' +
      '<tr><td><b>Deep</b></td><td>Developed, then 2 stretch problems right (harder numbers, less familiar set-ups).</td><td>Selects, adapts and transfers knowledge to unfamiliar problems.</td></tr></table></div>';
    app.appendChild(rub);
  }

  function topic() {
    var id = view.id, D = T[id], L = lvl(id), t = st(id);
    var head = el('div', { 'class': 'tophead' }, [el('button', { 'class': 'btn small', type: 'button', text: '← All skills', onclick: function () { go({ at: 'home' }); } }), html('h2', '', D.name), badge(L)]);
    app.appendChild(head);
    var c = CRIT.filter(function (x) { return x.topics.indexOf(id) >= 0; })[0];
    app.appendChild(el('div', { 'class': 'muted', style: 'font-size:13px;margin-top:4px', text: c.strand + ' · ' + c.name }));
    if (L >= 4) app.appendChild(deepNote(id));
    var tabs = [['learn', '📖 Learn'], ['guided', '🪜 Guided practice'], ['ind', '🎯 On your own']];
    app.appendChild(el('div', { 'class': 'tabs', role: 'tablist' }, tabs.map(function (x) { return el('button', { 'class': 'chip', type: 'button', role: 'tab', 'aria-pressed': view.tab === x[0] ? 'true' : 'false', text: x[1], onclick: function () { go({ at: 'topic', id: id, tab: x[0] }); } }); })));
    var body = el('div', {}); app.appendChild(body);
    if (view.tab === 'learn') learn(body, id);
    else if (view.tab === 'guided') guided(body, id);
    else independent(body, id, false);
  }

  function learn(host, id) {
    var D = T[id], card = el('section', { 'class': 'card' });
    card.appendChild(html('p', 'idea', D.idea));
    card.appendChild(html('div', 'formula', D.formula));
    card.appendChild(html('ul', 'tips', D.tips.map(function (x) { return '<li>' + x + '</li>'; }).join('')));
    var vb = vidBox(id, '🎬 Want it explained another way? Khan Academy videos:'); if (vb) card.appendChild(vb);
    host.appendChild(card);
    st(id).tried = 1; save();
    var ex = el('section', { 'class': 'card' }, [html('h2', '', 'Worked example')]);
    var p = D.gen(false), shown = 0, list = el('div', { 'class': 'steps' });
    ex.appendChild(probCard(p, 'Example'));
    ex.appendChild(list);
    var nb = el('button', { 'class': 'btn primary', type: 'button', text: 'Show step 1' });
    var again = el('button', { 'class': 'btn', type: 'button', text: '🔁 Another example', onclick: function () { learnAgain(); } });
    function learnAgain() { host.innerHTML = ''; learn(host, id); }
    nb.addEventListener('click', function () {
      list.appendChild(solved(p.steps[shown], shown, true)); shown++;
      if (shown >= p.steps.length) { nb.textContent = '🪜 Try guided practice'; nb.onclick = function (e) { e.stopImmediatePropagation(); go({ at: 'topic', id: id, tab: 'guided' }); }; }
      else nb.textContent = 'Show step ' + (shown + 1);
    });
    ex.appendChild(el('div', { 'class': 'btns' }, [nb, again]));
    host.appendChild(ex);
  }

  function guided(host, id) {
    var D = T[id], t = st(id), p = D.gen(false), i = 0, reveals = 0;
    var card = el('section', { 'class': 'card' }, [html('h2', '', 'Guided practice'), html('p', 'muted', 'One step at a time. Use a hint if you need one. After every step you get the full explanation.')]);
    card.appendChild(probCard(p, 'Guided'));
    var list = el('div', { 'class': 'steps' }); card.appendChild(list);
    host.appendChild(card);
    t.tried = 1; save();
    function next() {
      if (i >= p.steps.length) return finish();
      var s = p.steps[i], box = el('div', { 'class': 'step' }), w = widget(s), tries = 0;
      box.appendChild(html('div', 'sq', '<span class="n">' + (i + 1) + '</span>' + s.q));
      box.appendChild(w.node);
      var fb = el('div', { 'class': 'fb', 'aria-live': 'polite' }), hintBox = el('div', {});
      var chk = el('button', { 'class': 'btn primary', type: 'button', text: 'Check' });
      var hb = el('button', { 'class': 'btn', type: 'button', text: '💡 Hint', onclick: function () { hintBox.innerHTML = ''; hintBox.appendChild(html('div', 'hint', s.hint)); } });
      var show = el('button', { 'class': 'btn', type: 'button', text: '👀 Show me', hidden: '' });
      var row = el('div', { 'class': 'btns' }, [chk, hb, show]);
      box.appendChild(row); box.appendChild(fb); box.appendChild(hintBox);
      function done(ok) {
        w.lock(true); row.remove(); hintBox.remove();
        box.classList.add(ok ? 'ok' : 'bad');
        fb.className = 'fb ' + (ok ? 'yes' : 'no'); fb.textContent = ok ? '✓ Correct' : 'The answer is ' + ansText(s).replace(/<[^>]+>/g, '') + '.';
        box.appendChild(html('div', 'why' + (ok ? '' : ' no'), s.why));
        i++; next();
      }
      chk.addEventListener('click', function () {
        var v = w.read();
        if (w.check(v)) return done(true);
        tries++; fb.className = 'fb no'; fb.textContent = w.feedback(v) + (tries >= 2 ? ' You can use “Show me”.' : ' Try again.');
        if (tries >= 2) show.hidden = false;
        if (tries === 1 && !hintBox.firstChild) hb.click();
      });
      show.addEventListener('click', function () { reveals++; done(false); });
      (w.enter || []).forEach(function (inp) { inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') chk.click(); }); });
      list.appendChild(box); setTimeout(w.focus, 30);
    }
    function finish() {
      var ok = reveals === 0;
      if (ok) t.g++; else t.rv = (t.rv || 0) + reveals;
      save();
      var d = el('div', { 'class': 'done' + (ok ? '' : ' no') });
      d.appendChild(html('div', '', ok ? '<b>Solved with no “Show me”. Nice.</b> When it feels easy, try one on your own.' : '<b>Done.</b> You used “Show me” ' + reveals + ' time' + (reveals > 1 ? 's' : '') + '. Try another guided problem to lock it in.'));
      if (!ok) { var gv = vidBox(id); if (gv) d.appendChild(gv); }
      d.appendChild(el('div', { 'class': 'btns' }, [el('button', { 'class': 'btn' + (ok ? '' : ' primary'), type: 'button', text: '🪜 Another guided problem', onclick: function () { host.innerHTML = ''; guided(host, id); } }), el('button', { 'class': 'btn' + (ok ? ' primary' : ''), type: 'button', text: '🎯 Try one on your own', onclick: function () { go({ at: 'topic', id: id, tab: 'ind' }); } })]));
      card.appendChild(d);
    }
    next();
  }

  function progressLine(id) {
    var t = st(id), L = lvl(id), last = t.h.slice(-4), dots = [];
    for (var k = 0; k < 4; k++) dots.push(el('i', { 'class': k < last.length ? (last[k] ? 'y' : 'n') : '' }));
    var msg = L >= 4 ? 'Deep: you have mastered this skill. You can move on to another skill.' : L === 3 ? 'Developed ✓. Stretch problems now: ' + t.s + ' of 2 right for Deep.' : 'Goal: 3 of your last 4 right for Developed.';
    return el('div', { 'class': 'mast' }, [el('span', {}, [el('b', { text: 'Last 4 on your own: ' })]), el('div', { 'class': 'dots', 'aria-label': last.filter(Boolean).length + ' of the last ' + last.length + ' right' }, dots), el('span', { 'class': 'muted', text: msg })]);
  }

  // one independent problem: only the final steps, one check, then the full worked solution
  function independent(host, id, isMixed, onNext) {
    var D = T[id], t = st(id), stretch = lvl(id) >= 3, p = D.gen(stretch);
    var card = el('section', { 'class': 'card' }, [html('h2', '', isMixed ? 'Mixed review: ' + D.name : 'On your own')]);
    if (!isMixed) card.appendChild(html('p', 'muted', 'No hints this time. Answer, check, then read the full solution.'));
    card.appendChild(progressLine(id));
    card.appendChild(probCard(p, stretch ? 'Stretch problem' : 'On your own', stretch));
    var finals = p.steps.filter(function (s) { return s.final; }), ws = finals.map(widget), list = el('div', { 'class': 'steps' });
    finals.forEach(function (s, k) {
      var b = el('div', { 'class': 'step' }); b.appendChild(html('div', 'sq', (finals.length > 1 ? '<span class="n">' + String.fromCharCode(97 + k) + '</span>' : '') + s.q.replace(/^(Divide every term by [^.]+\.|Keep dividing every term by [^.]+\.|Divide both sides by [^.]+\.|Get y alone first\.)\s*/, ''))); b.appendChild(ws[k].node); list.appendChild(b); s._box = b;
    });
    card.appendChild(list);
    var fb = el('div', { 'class': 'fb', 'aria-live': 'polite' }), chk = el('button', { 'class': 'btn primary', type: 'button', text: 'Check my answer' });
    card.appendChild(el('div', { 'class': 'btns' }, [chk])); card.appendChild(fb);
    ws.forEach(function (w) { (w.enter || []).forEach(function (inp) { inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') chk.click(); }); }); });
    host.appendChild(card);
    setTimeout(function () { if (ws[0]) ws[0].focus(); }, 30);
    chk.addEventListener('click', function () {
      var vals = ws.map(function (w) { return w.read(); });
      var empty = ws.some(function (w, k) { var v = vals[k], t = finals[k].type; return t === 'mc' ? v < 0 : t === 'num' ? v.some(function (x) { return !x; }) : t === 'set' ? !v : t === 'int' ? w.empty(v) : v.some(function (x) { return !x; }); });
      if (empty) { fb.className = 'fb no'; fb.textContent = 'Answer every part first (numbers can be fractions like −3/4; use ∞ for infinity).'; return; }
      var oks = ws.map(function (w, k) { return w.check(vals[k]); }), ok = oks.every(Boolean), before = lvl(id);
      ws.forEach(function (w, k) { w.lock(true); finals[k]._box.classList.add(oks[k] ? 'ok' : 'bad'); if (!oks[k]) finals[k]._box.appendChild(html('div', 'fb no', 'Correct answer: ' + ansText(finals[k]))); });
      chk.remove();
      t.n++;
      if (stretch) { if (ok) t.s++; } else { t.h.push(ok ? 1 : 0); if (t.h.length > 20) t.h = t.h.slice(-20); var last = t.h.slice(-4); if (last.length >= 3 && last.reduce(function (a, b) { return a + b; }, 0) >= 3) t.dev = 1; }
      save();
      var after = lvl(id);
      fb.className = 'fb ' + (ok ? 'yes' : 'no'); fb.textContent = ok ? '✓ All correct!' : 'Not all right this time. Read the solution, then try another.';
      if (after > before) SFA.toast(after >= 4 ? '🏆 Deep on ' + D.name + '! You can move on to another skill.' : 'Level up: ' + D.name + ' is now ' + LV[after] + '!', after >= 4 ? 5000 : 3600);
      var sol = el('div', { 'class': 'done' + (ok ? '' : ' no') }, [html('div', '', '<b>Full solution</b>')]);
      var sl = el('div', { 'class': 'steps' }); p.steps.forEach(function (s, k) { sl.appendChild(solved(s, k, true)); }); sol.appendChild(sl);
      var nextBtn = el('button', { 'class': 'btn primary', type: 'button', text: 'Next problem →', onclick: function () { if (onNext) onNext(); else { host.innerHTML = ''; independent(host, id, false); } } });
      var extra = !ok && !isMixed ? el('button', { 'class': 'btn', type: 'button', text: '🪜 Guided practice', onclick: function () { go({ at: 'topic', id: id, tab: 'guided' }); } }) : null;
      if (!ok) { var iv = vidBox(id); if (iv) sol.appendChild(iv); }
      sol.appendChild(el('div', { 'class': 'btns' }, [nextBtn, extra]));
      if (after >= 4 && before < 4 && !isMixed) { var nx = nextSkill(id); if (nx) { nextBtn.className = 'btn'; nextBtn.textContent = 'Keep practising this skill'; sol.appendChild(el('div', { 'class': 'btns' }, [el('button', { 'class': 'btn primary', type: 'button', text: '🏆 Move on to ' + T[nx].name + ' →', onclick: function () { go({ at: 'topic', id: nx, tab: lvl(nx) ? 'ind' : 'learn' }); } })])); } }
      card.appendChild(sol);
      card.replaceChild(progressLine(id), card.querySelector('.mast'));
    });
  }

  /* Mastery Quest: the same 10 skills, levels and rules as the rest of the review, laid out as a trail of three stages
     (one per success criterion). Each skill shows its next step and opens straight at it. Nothing is tracked separately:
     every level comes from lvl(), so practice anywhere in the review moves the quest. */
  var PAPER = { f1: 'Em Q1 · Dv Q1 · Dp Q1', f2: 'Em Q2–3 · Dv Q2–3 · Dp Q2', f3: 'Dv Q4 · Dp Q2–4', e1: 'Em Q4–5 · Dv Q5 · Dp Q5', e2: 'Em Q6 · Dv Q7', e3: 'Em Q7 · Dv Q8 · Dp Q5–6', e4: 'Dv Q9 · Dp Q7–8', d1: 'Em Q8–9 · Dv Q6 · Dp Q9', d2: 'Em Q10 · Dv Q10–11 · Dp Q10–11', d3: 'Dv Q12 · Dp Q12' };
  var STAGE = { func: ['🔍', 'Function Falls'], eval: ['⚙️', 'Machine Mesa'], dr: ['📏', 'Interval Isle'] };
  function nextStep(id) {
    var L = lvl(id), t = P.t[id] || { h: [], s: 0, g: 0 }, last = (t.h || []).slice(-4), right = last.reduce(function (a, b) { return a + b; }, 0);
    if (L === 0) return { tab: 'learn', text: '📖 Start: learn it' };
    if (L === 1) return { tab: (t.g ? 'ind' : 'guided'), text: t.g ? '🎯 Get 1 more right on your own' : '🪜 Finish a guided problem' };
    if (L === 2) { return { tab: 'ind', text: '🎯 On your own: ' + right + ' of your last ' + Math.max(last.length, 1) + ' right · aim for 3 of 4' }; }
    if (L === 3) return { tab: 'ind', text: '⭐ Stretch: ' + (t.s || 0) + ' of 2 right for Deep' };
    return { tab: 'ind', text: '🏆 Deep: mastered' };
  }
  function quest() {
    var all = ORDER.map(lvl), dev = all.filter(function (L) { return L >= 3; }).length, deep = all.filter(function (L) { return L >= 4; }).length;
    var critDev = CRIT.filter(function (c) { return critLvl(c) >= 3; }).length;
    app.appendChild(el('div', { 'class': 'tophead' }, [el('button', { 'class': 'btn small', type: 'button', text: '← All skills', onclick: function () { go({ at: 'home' }); } }), html('h2', '', '🗺️ Unit 3 Mastery Quest')]));
    var top = el('section', { 'class': 'card' });
    top.appendChild(html('p', '', 'Cross all three stages before the formative. Every skill levels up with the same rules as the rest of this review: <b>Developed</b> (the goal) is 3 of your last 4 problems on your own right, and <b>Deep</b> is 2 stretch problems right after that. A stage is only as strong as its weakest skill.'));
    function goal(label, n, of, cls) { return el('div', { 'class': 'qgoal' + (n >= of ? ' done' : '') }, [el('div', { 'class': 'qgl' }, [el('b', { text: (n >= of ? '✅ ' : '') + label }), el('span', { text: Math.min(n, of) + ' / ' + of })]), el('div', { 'class': 'qbar ' + (cls || '') }, [el('i', { style: 'width:' + Math.round(100 * Math.min(n, of) / of) + '%' })])]); }
    top.appendChild(el('div', { 'class': 'qgoals' }, [goal('Main quest: every skill at Developed', dev, ORDER.length, 'l3'), goal('Every stage at Developed', critDev, CRIT.length, 'l3'), goal('Side quest: Deep on 3 skills', deep, 3, 'l4'), goal('Legend: Deep on every skill', deep, ORDER.length, 'l4')]));
    var weakest = ORDER.filter(function (id) { return lvl(id) < 4; }).sort(function (a, b) { return lvl(a) - lvl(b) || ORDER.indexOf(a) - ORDER.indexOf(b); })[0];
    if (weakest) { var ns = nextStep(weakest); top.appendChild(el('div', { 'class': 'btns' }, [el('button', { 'class': 'btn primary', type: 'button', text: '▶ Next quest step: ' + T[weakest].name, onclick: function () { go({ at: 'topic', id: weakest, tab: ns.tab }); } })])); }
    else top.appendChild(html('p', 'qwin', '🏆 Legend! Every skill is Deep. You have finished the Mastery Quest.'));
    app.appendChild(top);
    var trail = el('div', { 'class': 'qtrail' });
    CRIT.forEach(function (c, ci) {
      var L = critLvl(c), sg = STAGE[c.id] || ['⭐', c.name], stage = el('section', { 'class': 'card qstage l' + L });
      stage.appendChild(el('div', { 'class': 'qsh' }, [el('span', { 'class': 'qnum', text: sg[0] }), el('div', {}, [el('div', { 'class': 'strand', text: 'Stage ' + (ci + 1) + ' · ' + c.strand }), el('b', { text: sg[1] + ': ' + c.name })]), badge(L)]));
      var path = el('ol', { 'class': 'qpath' });
      c.topics.forEach(function (id) {
        var l = lvl(id), ns = nextStep(id);
        path.appendChild(el('li', { 'class': 'qnode l' + l }, [el('button', { type: 'button', 'class': 'qbtn', onclick: function () { go({ at: 'topic', id: id, tab: ns.tab }); } }, [
          el('span', { 'class': 'qdot', 'aria-hidden': 'true', text: l >= 4 ? '🏆' : l >= 3 ? '✓' : String(ORDER.indexOf(id) + 1) }),
          el('span', { 'class': 'qtx' }, [el('span', { 'class': 'tn', text: T[id].name }), meter(l), el('span', { 'class': 'qns', text: LV[l] + ' · ' + ns.text }), PAPER[id] ? el('span', { 'class': 'qpp', text: '📝 On paper: ' + PAPER[id] }) : null].filter(Boolean))])]));
      });
      stage.appendChild(path); trail.appendChild(stage);
    });
    app.appendChild(trail);
    app.appendChild(html('p', 'muted', 'On paper: question numbers on the Emerging (Em), Developed (Dv) and Deep (Dp) handouts, at the top of this page.'));
  }

  // mixed review: picks among the weakest skills (not yet Deep), weighted toward the lowest level
  function mixed() {
    app.appendChild(el('div', { 'class': 'tophead' }, [el('button', { 'class': 'btn small', type: 'button', text: '← All skills', onclick: function () { go({ at: 'home' }); } }), html('h2', '', '🔀 Mixed review')]));
    app.appendChild(html('p', 'muted', 'Problems from across the unit, like the assessment. Each one counts toward that skill\'s mastery.'));
    var host = el('div', {}); app.appendChild(host);
    var lastId = null;
    function one() {
      host.innerHTML = '';
      var pool = ORDER.filter(function (id) { return lvl(id) < 4 && id !== lastId; }); if (!pool.length) pool = ORDER.slice();
      var min = Math.min.apply(null, pool.map(lvl)), w = [];
      pool.forEach(function (id) { var n = lvl(id) === min ? 3 : 1; for (var k = 0; k < n; k++) w.push(id); });
      lastId = pick(w);
      independent(host, lastId, true, function () { one(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    }
    one();
  }

  // the account strip can pull newer progress from the class Sheet after sign-in
  if (SFA.sync && SFA.sync.onChange) SFA.sync.onChange(function () { if (mergeStored()) refreshLevels(); });
  // another tab saved (the review is often open twice): take its newer skills and update the levels here
  window.addEventListener('storage', function (e) { if (e.key && e.key.slice(-KEY.length - 1) === '.' + KEY && mergeStored()) refreshLevels(); });
  // coming back to this tab: make sure the levels are current
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && mergeStored()) refreshLevels(); });
  // review-u3.html#f1 opens that skill (the review lessons link straight to their skills); #mixed opens the mixed review
  var hk = (location.hash || '').slice(1);
  if (T[hk]) view = { at: 'topic', id: hk, tab: lvl(hk) ? 'ind' : 'learn' }; else if (hk === 'mixed') view = { at: 'mixed' }; else if (hk === 'quest') view = { at: 'quest' };
  if (!window.SFA_R3_LIB) draw();   // the Unit 3 Check loads this file only for its skills and widgets
  window.SFA_REVIEW3 = { T: T, CRIT: CRIT, ORDER: ORDER, seed: seed, widget: widget, ansText: ansText, solved: solved, probCard: probCard, vidBox: vidBox, P: function () { return P; }, lvl: lvl, ivTxt: ivTxt, setTxt: setTxt, fs: fs, parseSet: parseSet, setEq: setEq, ivEq: ivEq };   // the Unit 3 Checks use these; also for testing
})();
