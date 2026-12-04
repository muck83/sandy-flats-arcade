/* Sandy Flats: Unit 4 Review (Linear Systems), built from the Unit 4 lessons' "I can" statements (Criterion C1 Concepts
   and Procedures). Three success criteria, ten skills. Each skill has Learn (the idea plus a worked example), Guided
   practice (one step at a time, hints, a full explanation after every step) and Independent practice (the final answer
   only, then the full worked solution). Problems are generated fresh every time.
   Mastery follows the task sheet's rubric: Limited, Emerging, Developed (the goal: 3 of the last 4 independent problems
   right), Deep (Developed, then 2 stretch problems right). Progress saves like a game, under the key g84, so it
   follows a signed-in student to any computer and shows on the class pages.
   The Unit 4 Check (check-u4.js) builds its questions from these same generators: window.SFA_REVIEW4.T, with a seed.
   The engine (progress, answer boxes, screens, Mastery Quest) is the Unit 3 Review's, copied. */
(function () {
  'use strict';
  var SFA = window.SFA, el = SFA.el, KEY = 'g84';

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
  function arrowHead(p, q, c) {   // at p, pointing away from q (svg coords)
    var dx = p[0] - q[0], dy = p[1] - q[1], L = Math.sqrt(dx * dx + dy * dy) || 1; dx /= L; dy /= L;
    var s = 10, w = 5.5, bx = p[0] - dx * s, by = p[1] - dy * s;
    return '<polygon class="ah' + (c ? ' ' + c : '') + '" points="' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ' ' + (bx - dy * w).toFixed(1) + ',' + (by + dx * w).toFixed(1) + ' ' + (bx + dy * w).toFixed(1) + ',' + (by - dx * w).toFixed(1) + '"/>';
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
      s += '<polyline class="cv' + (g.c ? ' ' + g.c : '') + '" points="' + P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '"/>';
      if (g.s === 'a' && P.length > 1) s += arrowHead(P[0], P[1], g.c);
      if (g.e === 'a' && P.length > 1) s += arrowHead(P[P.length - 1], P[P.length - 2], g.c);
    });
    if (o.circle) s += '<circle class="cv" cx="' + X(o.circle.cx) + '" cy="' + Y(o.circle.cy) + '" r="' + (o.circle.r * U).toFixed(1) + '"/>';
    (o.vl || []).forEach(function (x) { s += '<line class="vl" x1="' + X(x) + '" y1="0" x2="' + X(x) + '" y2="' + SZ + '"/>'; });
    s += '</g>';
    (o.segs || []).forEach(function (g) {
      [['s', 0], ['e', g.pts.length - 1]].forEach(function (k) { var t = g[k[0]]; if (t === 'c' || t === 'o') { var p = g.pts[k[1]]; s += '<circle class="' + (t === 'o' ? 'od' : 'cd') + '" cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="5.5"/>'; } });
    });
    (o.dots || []).forEach(function (p) { s += '<circle class="' + (p.o ? 'od' : 'cd') + '" cx="' + X(p.x) + '" cy="' + Y(p.y) + '" r="5.5"/>'; if (p.label) s += '<text class="pl" x="' + (+X(p.x) + 8) + '" y="' + (+Y(p.y) - 8) + '">' + p.label + '</text>'; });
    (o.labs || []).forEach(function (l) { s += '<text class="ll' + (l.c ? ' ' + l.c : '') + '" x="' + (+X(l.x) + (l.x > 0 ? -16 : 6)) + '" y="' + (+Y(l.y) + (l.y > 0 ? 18 : -8)) + '">' + l.t + '</text>'; });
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

  /* ---------------- equations: show, test and work out ---------------- */
  function std(a, b, c) { var s = co(a, 'x', true); s += co(b, 'y', !s); return s + ' = ' + ng(c); }
  function brk(a, b) { return (a === 1 ? '' : a === -1 ? '−' : ng(a)) + '(x' + co(b, '', false) + ')'; }   // 3(x + 4)
  function mul(a, x) { return (a === 1 ? '' : a === -1 ? '−' : ng(a)) + '(' + ng(x) + ')'; }
  // an equation in two variables: { t: 'y', m, b } is y = mx + b; { t: 's', a, b, c } is ax + by = c
  function eqTxt(e) { return e.t === 'y' ? 'y = ' + lin(e.m, e.b) : std(e.a, e.b, e.c); }
  function lhs(e, x, y) { return e.t === 'y' ? e.m * x + e.b : e.a * x + e.b * y; }
  function onEq(e, x, y) { return e.t === 'y' ? y === lhs(e, x, y) : lhs(e, x, y) === e.c; }
  function work(e, x, y) {
    var v = lhs(e, x, y), ok = onEq(e, x, y);
    if (e.t === 'y') return M(mul(e.m, x) + co(e.b, '', false) + ' = ' + ng(v)) + (ok ? ', and y = ' + ng(y) + '. True ✓' : ', but y = ' + ng(y) + '. False ✗');
    return M(mul(e.a, x) + (e.b < 0 ? ' − ' : ' + ') + mul(Math.abs(e.b), y) + ' = ' + ng(v)) + (ok ? ' = ' + ng(e.c) + '. True ✓' : ' ≠ ' + ng(e.c) + '. False ✗');
  }
  function slopeOf(e) { return e.t === 'y' ? F(e.m) : F(-e.a, e.b); }
  function stdThrough(x0, y0, notSlope) {   // ax + by = c through (x0, y0), with a slope different from notSlope
    var a, b, g = 0;
    do { a = nz(-4, 4); b = nz(-4, 4); g++; } while (g < 80 && (gcd(a, b) !== 1 || (notSlope != null && feq(F(-a, b), F(notSlope)))));
    if (b < 0 && coin(.7)) { a = -a; b = -b; }
    return { t: 's', a: a, b: b, c: a * x0 + b * y0 };
  }
  function yThrough(x0, y0, m) { return { t: 'y', m: m, b: y0 - m * x0 }; }
  function sys(e1, e2) { return '<span class="sys">' + M(eqTxt(e1)) + '<br>' + M(eqTxt(e2)) + '</span>'; }
  function sysTxt(s1, s2) { return '<span class="sys">' + M(s1) + '<br>' + M(s2) + '</span>'; }
  function dt(n10) { var a = Math.abs(n10), s = (a % 10 === 0 ? String(a / 10) : (Math.floor(a / 10) + '.' + a % 10)); return (n10 < 0 ? '−' : '') + s; }   // tenths → "−2.5"
  function dco(n10, v, first) { if (!n10) return ''; var a = Math.abs(n10), body = (a === 10 && v ? '' : dt(a)) + (v || ''); return first ? (n10 < 0 ? '−' : '') + body : (n10 < 0 ? ' − ' : ' + ') + body; }
  var SOL3 = ['One solution', 'No solution', 'Infinitely many solutions'];

  /* ===================== Success criterion 1: solve linear equations in one variable ===================== */
  T.q1 = { name: 'Equations with brackets', crit: 'eq',
    idea: 'To solve an equation with brackets: <b>open the brackets</b> by multiplying <b>every</b> term inside, then <b>get the x-terms on one side</b> and the numbers on the other, then <b>divide</b>. Check by putting your answer back into the first equation.',
    formula: '3(x + 4) = x + 2  →  3x + 12 = x + 2  →  2x = −10  →  x = −5',
    tips: ['Multiply the number outside by <b>every</b> term inside: 3(x − 4) = 3x − 12, not 3x − 4.', 'A minus outside changes every sign inside: −2(x − 5) = −2x + 10.', 'Subtract the smaller x-term from both sides so the x-terms stay positive.', 'Check: both sides should give the same number.'],
    gen: function (h, v) {
      v = v || (h ? 'both' : 'one');
      var x0 = ri(-5, 9), a = ri(2, 5) * (h && coin(.3) ? -1 : 1), b = nz(-6, 6), d, f = 0, g = 0, e, k = 0;
      do { d = ri(-3, 6); k++; } while (k < 40 && (d === a || d === 0));
      var L = a * (x0 + b), dist = { q: 'Open the brackets on the left: ' + M(brk(a, b)) + ' = ?', right: lin(a, a * b) };
      var steps = [mc(dist.q, M(dist.right), [M(lin(a, b)), M(lin(a, -a * b)), M(lin(1, a * b))], { hint: 'Multiply ' + ng(a) + ' by x <b>and</b> by ' + ng(b) + '.', why: M(brk(a, b) + ' = ' + ng(a) + '·x ' + (a * b < 0 ? '− ' : '+ ') + Math.abs(a) + '·' + Math.abs(b) + ' = ' + dist.right) + '.' })];
      var q, rhsNum;
      if (v === 'both') {
        do { f = nz(-5, 5); g = L - d * (x0 + f); } while (!g && k++ < 80);
        q = 'Solve ' + M(brk(a, b) + ' = ' + brk(d, f) + co(g, '', false)) + '.';
        steps.push(mc('Open the brackets on the right: ' + M(brk(d, f) + co(g, '', false)) + ' = ?', M(lin(d, d * f + g)), [M(lin(d, f + g)), M(lin(d, d * f - g)), M(lin(d, -d * f + g))], { hint: 'Multiply ' + ng(d) + ' by both terms in the bracket, then add the ' + ng(g) + '.', why: M(brk(d, f) + co(g, '', false) + ' = ' + lin(d, d * f) + co(g, '', false) + ' = ' + lin(d, d * f + g)) + '.' }));
        rhsNum = d * f + g;
      } else {
        e = L - d * x0; rhsNum = e;
        q = 'Solve ' + M(brk(a, b) + ' = ' + lin(d, e)) + '.';
      }
      var A = a - d, B = rhsNum - a * b;
      steps.push({ type: 'num', lab: co(A, 'x', true) + ' =', q: 'Now ' + M(lin(a, a * b) + ' = ' + lin(d, rhsNum)) + '. Get the x-terms on the left and the numbers on the right: ' + M(co(A, 'x', true) + ' = ?'), ans: [F(B)], hint: (d ? (d > 0 ? 'Subtract ' + co(d, 'x', true) : 'Add ' + co(-d, 'x', true)) + ' on both sides, then ' : '') + (a * b > 0 ? 'subtract ' + (a * b) : 'add ' + (-a * b)) + ' on both sides.', why: M(co(A, 'x', true) + ' = ' + ng(rhsNum) + (a * b > 0 ? ' − ' + (a * b) : ' + ' + (-a * b)) + ' = ' + ng(B)) + '.' });
      steps.push({ type: 'num', final: 1, lab: 'x =', q: 'Solve for x.', ans: [F(x0)], hint: 'Divide both sides by ' + ng(A) + '.', why: M('x = ' + ng(B) + ' ÷ ' + par(A) + ' = ' + ng(x0)) + '. Check: the left side is ' + M(ng(a) + '(' + ng(x0) + co(b, '', false) + ') = ' + ng(L)) + ', and so is the right side.' });
      return { q: q, steps: steps };
    } };

  T.q2 = { name: 'Equations with fractions and decimals', crit: 'eq',
    idea: '<b>Clear the fractions or decimals first.</b> Multiply <b>every term on both sides</b> by the denominator (or by the LCD of all the denominators). For decimals in tenths, multiply every term by 10. Then solve as usual.',
    formula: 'x/2 + x/3 = 10  →  ×6:  3x + 2x = 60  →  5x = 60  →  x = 12',
    tips: ['Multiply <b>every</b> term, including the numbers with no fraction.', '(x + 4)/3 = 5: multiply both sides by 3 to get x + 4 = 15.', 'For 0.4x + 1.5 = 0.2x + 3.1, multiply by 10: 4x + 15 = 2x + 31.', 'The LCD of 4 and 6 is 12, not 24 (24 works too, with bigger numbers).'],
    gen: function (h, v) {
      v = v || (h ? pick(['two', 'dec']) : pick(['over', 'whole']));
      if (v === 'over') {
        var a = ri(2, 6), x0 = a * nz(-4, 6), b = nz(-8, 8), c = x0 / a + b;
        return { q: 'Solve ' + M('x/' + a + co(b, '', false) + ' = ' + ng(c)) + '.', steps: [
          { type: 'num', lab: 'x/' + a + ' =', q: (b > 0 ? 'Subtract ' + b : 'Add ' + (-b)) + ' on both sides. ' + M('x/' + a + ' = ?'), ans: [F(c - b)], hint: ng(c) + (b > 0 ? ' − ' + b : ' + ' + (-b)) + ' = ?', why: M('x/' + a + ' = ' + ng(c) + (b > 0 ? ' − ' + b : ' + ' + (-b)) + ' = ' + ng(c - b)) + '.' },
          { type: 'num', final: 1, lab: 'x =', q: 'Multiply both sides by ' + a + '.', ans: [F(x0)], hint: ng(c - b) + ' × ' + a + ' = ?', why: M('x = ' + ng(c - b) + ' × ' + a + ' = ' + ng(x0)) + '. Check: ' + M(ng(x0) + '/' + a + co(b, '', false) + ' = ' + ng(x0 / a) + co(b, '', false) + ' = ' + ng(c)) + ' ✓' }
        ] };
      }
      if (v === 'whole') {
        var a2 = ri(2, 5), k = nz(-4, 6), b2 = nz(-8, 8), x2 = a2 * k - b2;
        return { q: 'Solve ' + M('(x' + co(b2, '', false) + ')/' + a2 + ' = ' + ng(k)) + '.', steps: [
          { type: 'num', lab: 'x' + co(b2, '', false) + ' =', q: 'Multiply both sides by ' + a2 + '. ' + M('x' + co(b2, '', false) + ' = ?'), ans: [F(a2 * k)], hint: 'The ' + a2 + ' on the bottom cancels. ' + ng(k) + ' × ' + a2 + ' = ?', why: M('x' + co(b2, '', false) + ' = ' + ng(k) + ' × ' + a2 + ' = ' + ng(a2 * k)) + '.' },
          { type: 'num', final: 1, lab: 'x =', q: 'Solve for x.', ans: [F(x2)], hint: (b2 > 0 ? 'Subtract ' + b2 : 'Add ' + (-b2)) + ' on both sides.', why: M('x = ' + ng(a2 * k) + (b2 > 0 ? ' − ' + b2 : ' + ' + (-b2)) + ' = ' + ng(x2)) + '. Check: ' + M('(' + ng(x2) + co(b2, '', false) + ')/' + a2 + ' = ' + ng(a2 * k) + '/' + a2 + ' = ' + ng(k)) + ' ✓' }
        ] };
      }
      if (v === 'two') {
        var pr = pick([[2, 3], [3, 4], [2, 5], [4, 6], [3, 6], [2, 4], [4, 3], [5, 2]]), p = pr[0], q2 = pr[1], Lc = p * q2 / gcd(p, q2), x3 = Lc * nz(-3, 4), c3 = x3 / p + x3 / q2, minus = coin(.3) && !h ? 0 : coin(.3);
        if (minus) c3 = x3 / p - x3 / q2;
        if (!c3) { x3 = Lc * 2; c3 = x3 / p - x3 / q2; if (!c3) { minus = 0; c3 = x3 / p + x3 / q2; } }
        var A3 = Lc / p + (minus ? -Lc / q2 : Lc / q2);
        return { q: 'Solve ' + M('x/' + p + (minus ? ' − ' : ' + ') + 'x/' + q2 + ' = ' + ng(c3)) + '.', steps: [
          { type: 'num', lab: 'LCD =', q: 'What is the lowest common denominator of ' + p + ' and ' + q2 + '?', ans: [F(Lc)], hint: 'The smallest number that both ' + p + ' and ' + q2 + ' divide into.', why: 'The LCD is ' + Lc + '.' },
          { type: 'num', lab: co(A3, 'x', true) + ' =', q: 'Multiply every term by ' + Lc + ': ' + M((Lc / p === 1 ? '' : Lc / p) + 'x' + (minus ? ' − ' : ' + ') + (Lc / q2 === 1 ? '' : Lc / q2) + 'x = ' + ng(c3) + ' × ' + Lc) + '. Combine: ' + M(co(A3, 'x', true) + ' = ?'), ans: [F(c3 * Lc)], hint: ng(c3) + ' × ' + Lc + ' = ?', why: M(co(A3, 'x', true) + ' = ' + ng(c3 * Lc)) + '.' },
          { type: 'num', final: 1, lab: 'x =', q: 'Solve for x.', ans: [F(x3)], hint: 'Divide by ' + ng(A3) + '.', why: M('x = ' + ng(c3 * Lc) + ' ÷ ' + par(A3) + ' = ' + ng(x3)) + '. Check: ' + M(ng(x3) + '/' + p + (minus ? ' − ' : ' + ') + par(x3) + '/' + q2 + ' = ' + ng(x3 / p) + (minus ? ' − ' : ' + ') + par(x3 / q2) + ' = ' + ng(c3)) + ' ✓' }
        ] };
      }
      // decimals in tenths: 0.Px + Q = 0.Rx + S
      var P1 = ri(2, 9), R1, x4 = ri(-4, 10), Q = nz(-30, 40), S, gg = 0;
      do { R1 = ri(1, 9); gg++; } while (R1 === P1 && gg < 30);
      S = P1 * x4 + Q - R1 * x4;
      var A4 = P1 - R1, B4 = S - Q;
      return { q: 'Solve ' + M(dco(P1, 'x', true) + dco(Q, '', false) + ' = ' + dco(R1, 'x', true) + dco(S, '', false)) + '.', steps: [
        mc('Multiply every term by 10. Which equation do you get?', M(lin(P1, Q) + ' = ' + lin(R1, S)), [M(lin(P1, Q) + ' = ' + dco(R1, 'x', true) + dco(S, '', false)), M(co(P1, 'x', true) + dco(Q, '', false) + ' = ' + co(R1, 'x', true) + dco(S, '', false)), M(lin(P1, Q * 10) + ' = ' + lin(R1, S * 10))], { hint: 'Every term moves one decimal place: 0.4x becomes 4x and 1.5 becomes 15.', why: M(lin(P1, Q) + ' = ' + lin(R1, S)) + ': every term is 10 times bigger.' }),
        { type: 'num', lab: co(A4, 'x', true) + ' =', q: 'Get the x-terms on the left and the numbers on the right: ' + M(co(A4, 'x', true) + ' = ?'), ans: [F(B4)], hint: (R1 > 0 ? 'Subtract ' + co(R1, 'x', true) : '') + ' and ' + (Q > 0 ? 'subtract ' + Q : 'add ' + (-Q)) + ' on both sides.', why: M(co(A4, 'x', true) + ' = ' + ng(S) + (Q > 0 ? ' − ' + Q : ' + ' + (-Q)) + ' = ' + ng(B4)) + '.' },
        { type: 'num', final: 1, lab: 'x =', q: 'Solve for x.', ans: [F(x4)], hint: 'Divide by ' + ng(A4) + '.', why: M('x = ' + ng(B4) + ' ÷ ' + par(A4) + ' = ' + ng(x4)) + '.' }
      ] };
    } };

  T.q3 = { name: 'One, none or infinitely many solutions', crit: 'eq',
    idea: 'Simplify each side until it looks like <b>ax + b = cx + d</b>. <b>Different x-coefficients</b>: one solution. <b>Same x-coefficient, different numbers</b>: the x-terms cancel and you get something false like 4 = −2, so <b>no solution</b>. <b>Same x-coefficient and same number</b>: you get something always true like 6 = 6, so <b>infinitely many solutions</b>.',
    formula: '2(x + 3) = 2x + 6 → 6 = 6: infinitely many.     2(x + 3) = 2x + 1 → 6 = 1: none.     2(x + 3) = x + 1 → x = −5: one.',
    tips: ['Open the brackets and combine like terms on each side first.', 'If the x-terms cancel, look at what is left: true (6 = 6) or false (6 = 1)?', '"No solution" does not mean x = 0. x = 0 is one solution.'],
    gen: function (h, v) {
      var kind = v || pick(['one', 'none', 'inf']), a = ri(2, 5), b = nz(-5, 5), c = h ? nz(-3, 3) : 0, A, Bl = a * b, d, e, x0 = ri(-5, 8), gg = 0;
      do { c = h ? nz(-3, 3) : 0; A = a + c; gg++; } while (gg < 40 && !A);
      if (kind === 'one') { do { d = nz(-4, 6); } while (d === A); e = A * x0 + Bl - d * x0; }
      else if (kind === 'none') { d = A; do { e = ri(-12, 12); } while (e === Bl); }
      else { d = A; e = Bl; }
      var left = brk(a, b) + co(c, 'x', false), q = 'How many solutions does ' + M(left + ' = ' + lin(d, e)) + ' have?' + (kind === 'one' ? '' : '');
      var steps = [
        { type: 'num', labs: ['x-coefficient:', 'number:'], q: 'Simplify the left side to the form ' + M('☐x + ☐') + '. Type the x-coefficient and the number.', ans: [F(A), F(Bl)], hint: 'Open the brackets: ' + M(brk(a, b) + ' = ' + lin(a, Bl)) + (c ? ', then combine the x-terms.' : '.'), why: M(left + ' = ' + lin(a, Bl) + co(c, 'x', false) + (c ? ' = ' + lin(A, Bl) : '')) + '.' },
        mc('Compare with the right side, ' + M(lin(d, e)) + '. How many solutions?', SOL3[kind === 'one' ? 0 : kind === 'none' ? 1 : 2], SOL3.filter(function (s, i) { return i !== (kind === 'one' ? 0 : kind === 'none' ? 1 : 2); }), { final: 1, hint: 'Are the x-coefficients the same? If they are, are the numbers the same too?',
          why: kind === 'one' ? 'The x-coefficients are different (' + ng(A) + ' and ' + ng(d) + '), so there is <b>one solution</b>.' : kind === 'none' ? 'Both sides have ' + M(co(A, 'x', true)) + ', so the x-terms cancel and leave ' + M(ng(Bl) + ' = ' + ng(e)) + ', which is false. <b>No solution</b>.' : 'Both sides are ' + M(lin(A, Bl)) + '. Subtracting ' + M(co(A, 'x', true)) + ' leaves ' + M(ng(Bl) + ' = ' + ng(e)) + ', always true. <b>Infinitely many solutions</b>: every x works.' })
      ];
      if (kind === 'one') steps.push({ type: 'num', final: 1, lab: 'x =', q: 'Find the solution.', ans: [F(x0)], hint: 'Get the x-terms on one side: ' + M(co(A - d, 'x', true) + ' = ' + ng(e - Bl)) + '.', why: M(co(A - d, 'x', true) + ' = ' + ng(e - Bl) + ' → x = ' + ng(x0)) + '.' });
      return { q: q, steps: steps };
    } };

  /* ===================== Success criterion 2: solve systems of linear equations ===================== */
  T.s1 = { name: 'Is it a solution of the system?', crit: 'sys',
    idea: 'A <b>solution of a system</b> is a pair (x, y) that makes <b>both</b> equations true at the same time. To test a point, put its x and y into <b>each</b> equation. If either one comes out false, it is not a solution of the system.',
    formula: '(2, 7):  y = 3x + 1 → 3(2) + 1 = 7 ✓     x + y = 9 → 2 + 7 = 9 ✓     Both true: a solution.',
    tips: ['Test the point in <b>both</b> equations. One true is not enough.', 'In (x, y), x comes first.', 'Use brackets for negatives: 3(−2) + 1 = −5.', 'On a graph, the solution is where the two lines cross.'],
    gen: function (h, v) {
      var x0 = ri(-4, 5), y0 = ri(-5, 6), m = nz(-3, 3), e1 = h ? stdThrough(x0, y0) : yThrough(x0, y0, m), e2 = stdThrough(x0, y0, h ? null : m);
      if (h) { var g = 0; while (feq(slopeOf(e1), slopeOf(e2)) && g++ < 30) e2 = stdThrough(x0, y0); }
      var kind = v || pick(['both', 'both', 'one', 'two', 'none']), px = x0, py = y0, k = nz(-2, 2), gg = 0;
      if (kind === 'one') { if (e1.t === 'y') { px = x0 + k; py = e1.m * px + e1.b; } else { px = x0 + e1.b * k; py = y0 - e1.a * k; } }
      if (kind === 'two') { px = x0 + e2.b * k; py = y0 - e2.a * k; }
      if (kind === 'none') { do { px = x0 + nz(-2, 2); py = y0 + nz(-3, 3); gg++; } while (gg < 50 && (onEq(e1, px, py) || onEq(e2, px, py))); }
      var o1 = onEq(e1, px, py), o2 = onEq(e2, px, py), P0 = M(pt(px, py));
      var right = o1 && o2 ? 'It makes both equations true.' : o1 ? 'It makes only the first equation true.' : o2 ? 'It makes only the second equation true.' : 'It makes neither equation true.';
      var all = ['It makes both equations true.', 'It makes only the first equation true.', 'It makes only the second equation true.', 'It makes neither equation true.'];
      return { q: 'Is ' + P0 + ' a solution of this system?' + sys(e1, e2), steps: [
        yn('Test ' + P0 + ' in the first equation, ' + M(eqTxt(e1)) + '. Is it true?', o1, { hint: 'Put x = ' + ng(px) + ' and y = ' + ng(py) + ' in.', why: work(e1, px, py) }),
        yn('Test ' + P0 + ' in the second equation, ' + M(eqTxt(e2)) + '. Is it true?', o2, { hint: 'Put x = ' + ng(px) + ' and y = ' + ng(py) + ' in.', why: work(e2, px, py) }),
        yn('Is ' + P0 + ' a solution of the system?', o1 && o2, { final: 1, hint: 'A solution of the system has to make both equations true.', why: o1 && o2 ? '<b>YES</b>: it makes both equations true.' : '<b>NO</b>: ' + right.charAt(3).toLowerCase() + right.slice(4) + ' Both have to be true.' }),
        mc('Which reason is right?', right, all.filter(function (x) { return x !== right; }), { final: 1, hint: 'Test the point in each equation separately.', why: right })
      ] };
    } };

  // two lines through (x0, y0) that fit on the grid; returns { e1, e2 } in y = mx + b form
  function twoLines(x0, y0, h) {
    var ms = h ? [-3, -2, -1, 1, 2, 3, .5, -.5] : [-3, -2, -1, 1, 2, 3], m1, m2, b1, b2, g = 0;
    do { m1 = pick(ms); m2 = pick(ms); b1 = y0 - m1 * x0; b2 = y0 - m2 * x0; g++; } while (g < 200 && (m1 === m2 || Math.abs(b1) > 7 || Math.abs(b2) > 7 || b1 % 1 || b2 % 1));
    return { e1: { t: 'y', m: m1, b: b1 }, e2: { t: 'y', m: m2, b: b2 } };
  }
  function mTxt(m) { return m % 1 ? (m < 0 ? '−' : '') + '1/2' : String(m); }
  function yTxtFrac(e) { return 'y = ' + (e.m % 1 ? (e.m < 0 ? '−' : '') + '(1/2)x' : co(e.m, 'x', true)) + co(e.b, '', false); }
  function lineLab(e, fromRight) {   // a spot near one end of the line, on the grid
    for (var i = 0; i <= 12; i++) { var x = fromRight ? 6.5 - i : -6.5 + i, y = e.m * x + e.b; if (Math.abs(y) <= 6.5) return { x: x, y: y }; }
    return { x: 0, y: e.b };
  }
  T.s2 = { name: 'Solve a system by graphing', crit: 'sys',
    idea: 'Graph both lines. The solution is the point where the lines <b>cross</b>: it lies on both lines, so it makes both equations true. Read its coordinates, then <b>check</b> them in both equations, because a graph can only estimate.',
    formula: 'y = 2x − 1 and y = −x + 5 cross at (2, 3).   Check: 2(2) − 1 = 3 ✓   −2 + 5 = 3 ✓',
    tips: ['Read x first (across), then y (up or down).', 'Check the point in both equations.', 'Parallel lines never cross: no solution.', 'The same line twice: infinitely many solutions.'],
    gen: function (h, v) {
      var x0 = ri(-4, 4), y0 = ri(-5, 5), L = twoLines(x0, y0, h), e1 = L.e1, e2 = L.e2, l1 = lineLab(e1, true), l2 = lineLab(e2, false);
      var t1 = yTxtFrac(e1), t2 = yTxtFrac(e2);
      var fig = graph({ segs: [{ pts: curve(function (x) { return e1.m * x + e1.b; }), s: 'a', e: 'a' }, { pts: curve(function (x) { return e2.m * x + e2.b; }), s: 'a', e: 'a', c: 'c2' }], labs: [{ x: l1.x, y: l1.y, t: '①', c: '' }, { x: l2.x, y: l2.y, t: '②', c: 'c2' }], aria: 'Two lines: ' + t1 + ' and ' + t2 });
      var chk = function (e) { return M(mTxt(e.m) === '1' ? '(' + ng(x0) + ')' : (e.m % 1 ? mTxt(e.m) + ' × ' + par(x0) : mul(e.m, x0)) + co(e.b, '', false) + ' = ' + ng(y0)); };
      return { q: 'The graph shows the system ① ' + M(t1) + ' and ② ' + M(t2) + '. Solve it.', fig: fig, steps: [
        { type: 'num', final: 1, labs: ['x =', 'y ='], q: 'Where do the lines cross?', ans: [F(x0), F(y0)], hint: 'Find the one point on both lines. Go across to read x, then up or down to read y.', why: 'The lines cross at ' + M(pt(x0, y0)) + '.' },
        { type: 'num', lab: 'y =', q: 'Check in ①: put x = ' + ng(x0) + ' into ' + M(t1) + '.', ans: [F(y0)], hint: 'Multiply, then add the y-intercept.', why: chk(e1) + ' ✓' },
        { type: 'num', lab: 'y =', q: 'Check in ②: put x = ' + ng(x0) + ' into ' + M(t2) + '.', ans: [F(y0)], hint: 'Multiply, then add the y-intercept.', why: chk(e2) + ' ✓ Both equations are true, so ' + M(pt(x0, y0)) + ' is the solution.' }
      ] };
    } };

  T.s3 = { name: 'Solve a system by substitution', crit: 'sys',
    idea: 'When one equation says <b>y = …</b> (or x = …), <b>replace</b> that variable in the other equation with the expression, <b>in brackets</b>. Now there is only one variable: solve it. Then put that value back in to find the other variable, and check in both equations.',
    formula: 'y = 2x + 1 and 3x + y = 16  →  3x + (2x + 1) = 16  →  5x = 15  →  x = 3, y = 7',
    tips: ['Use brackets when you substitute: 2x − 3(x + 4), not 2x − 3x + 4.', 'If neither equation is solved yet, solve for a variable with coefficient 1 or −1 first.', 'Find both values. The answer is a pair (x, y).'],
    gen: function (h, v) {
      v = v || (h ? 'solve' : 'easy');
      var x0 = ri(-4, 6), y0 = ri(-5, 7), g = 0;
      if (v === 'easy') {
        var m, b, a, c, d;
        do { m = nz(-3, 4); b = y0 - m * x0; a = nz(-4, 5); c = nz(-3, 4); g++; } while (g < 100 && (a + c * m === 0 || Math.abs(b) > 9));
        d = a * x0 + c * y0;
        var sub = co(a, 'x', true) + (c < 0 ? ' − ' : ' + ') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + '(' + lin(m, b) + ') = ' + ng(d);
        var A = a + c * m, B = d - c * b;
        return { q: 'Solve by substitution.' + sysTxt('y = ' + lin(m, b), std(a, c, d)), steps: [
          mc('Substitute ' + M('y = ' + lin(m, b)) + ' into the second equation. Which equation do you get?', M(sub), [M(co(a, 'x', true) + co(c * m, 'x', false) + co(b, '', false) + ' = ' + ng(d)), M((a === 1 ? '' : a === -1 ? '−' : ng(a)) + '(' + lin(m, b) + ')' + co(c, 'y', false) + ' = ' + ng(d)), M(lin(m, b) + ' = ' + ng(d))], { hint: 'Replace y (not x) with ' + M(lin(m, b)) + ', and keep it in brackets.', why: M(sub) + '. The ' + ng(c) + ' multiplies the whole bracket.' }),
          { type: 'num', final: 1, lab: 'x =', q: 'Solve that equation for x.', ans: [F(x0)], hint: 'Open the bracket: ' + M(co(a, 'x', true) + co(c * m, 'x', false) + co(c * b, '', false) + ' = ' + ng(d)) + '. Combine the x-terms.', why: M(co(A, 'x', true) + co(c * b, '', false) + ' = ' + ng(d) + ' → ' + co(A, 'x', true) + ' = ' + ng(B) + ' → x = ' + ng(x0)) + '.' },
          { type: 'num', final: 1, lab: 'y =', q: 'Put x back into ' + M('y = ' + lin(m, b)) + ' to find y.', ans: [F(y0)], hint: 'y = ' + ng(m) + ' × ' + par(x0) + co(b, '', false) + '.', why: M('y = ' + mul(m, x0) + co(b, '', false) + ' = ' + ng(y0)) + '. The solution is ' + M(pt(x0, y0)) + '. Check in the second equation: ' + work({ t: 's', a: a, b: c, c: d }, x0, y0) }
        ] };
      }
      // solve for x first: x + ky = e, then ax + cy = d
      var k, e, a2, c2, d2;
      do { k = nz(-4, 4); e = x0 + k * y0; a2 = nz(-4, 5); c2 = nz(-4, 5); g++; } while (g < 100 && (c2 - a2 * k === 0 || a2 === 1 && c2 === k));
      d2 = a2 * x0 + c2 * y0;
      var xe = ng(e) + co(-k, 'y', false), xeTxt = e ? xe : co(-k, 'y', true);
      var Ay = c2 - a2 * k, By = d2 - a2 * e;
      return { q: 'Solve by substitution.' + sysTxt(std(1, k, e), std(a2, c2, d2)), steps: [
        mc('Solve the first equation for x.', M('x = ' + xeTxt), [M('x = ' + (e ? ng(e) + co(k, 'y', false) : co(k, 'y', true))), M('x = ' + (e ? ng(-e) + co(-k, 'y', false) : co(-k, 'y', true) + ' + 1')), M('x = ' + ng(e) + ' + y')], { hint: (k > 0 ? 'Subtract ' + co(k, 'y', true) : 'Add ' + co(-k, 'y', true)) + ' on both sides.', why: M('x = ' + xeTxt) + '.' }),
        { type: 'num', final: 1, lab: 'y =', q: 'Substitute it into ' + M(std(a2, c2, d2)) + ' and solve for y.', ans: [F(y0)], hint: M((a2 === 1 ? '' : a2 === -1 ? '−' : ng(a2)) + '(' + xeTxt + ')' + co(c2, 'y', false) + ' = ' + ng(d2)) + '. Open the bracket and combine the y-terms.', why: M((a2 === 1 ? '' : a2 === -1 ? '−' : ng(a2)) + '(' + xeTxt + ')' + co(c2, 'y', false) + ' = ' + ng(d2) + ' → ' + ng(a2 * e) + co(Ay, 'y', false) + ' = ' + ng(d2) + ' → ' + co(Ay, 'y', true) + ' = ' + ng(By) + ' → y = ' + ng(y0)) + '.' },
        { type: 'num', final: 1, lab: 'x =', q: 'Now find x.', ans: [F(x0)], hint: 'x = ' + xeTxt + ' with y = ' + ng(y0) + '.', why: M('x = ' + ng(e) + (k > 0 ? ' − ' : ' + ') + mul(Math.abs(k), y0) + ' = ' + ng(x0)) + '. The solution is ' + M(pt(x0, y0)) + '.' }
      ] };
    } };

  T.s4 = { name: 'Solve a system by elimination', crit: 'sys',
    idea: 'Line the equations up. If a variable has <b>opposite</b> coefficients (like +3y and −3y), <b>add</b> the equations; if it has the <b>same</b> coefficient, <b>subtract</b>. That variable cancels. If nothing cancels yet, <b>multiply</b> one equation (every term) first so it will.',
    formula: '2x + 3y = 12 and 4x − 3y = 6  →  add: 6x = 18  →  x = 3  →  2(3) + 3y = 12  →  y = 2',
    tips: ['Opposite signs: add. Same signs: subtract.', 'When you multiply an equation, multiply every term, including the number after =.', 'When you subtract, subtract every term: 5 − (−2) = 7.', 'Put the first value into either equation to find the other.'],
    gen: function (h, v) {
      v = v || (h ? 'mult' : pick(['add', 'sub']));
      var x0 = ri(-4, 6), y0 = ri(-5, 6), a1, b1, a2, b2, k = 1, g = 0, add;
      if (v === 'mult') {
        do { a1 = nz(-3, 4); b1 = nz(-3, 3); k = pick([2, 3, -2]); add = coin(); a2 = nz(-5, 6); b2 = add ? -k * b1 : k * b1; g++; } while (g < 100 && (add ? k * a1 + a2 === 0 : k * a1 - a2 === 0 || Math.abs(b2) > 9));
      } else {
        add = v === 'add';
        do { a1 = nz(-4, 5); b1 = nz(-4, 4); a2 = nz(-4, 5); b2 = add ? -b1 : b1; g++; } while (g < 100 && (add ? a1 + a2 === 0 : a1 - a2 === 0));
      }
      var c1 = a1 * x0 + b1 * y0, c2 = a2 * x0 + b2 * y0, E1 = std(a1, b1, c1), E2 = std(a2, b2, c2);
      var A1 = k * a1, B1 = k * b1, C1 = k * c1, X = add ? A1 + a2 : A1 - a2, Cx = add ? C1 + c2 : C1 - c2;
      var steps = [];
      if (v === 'mult') steps.push({ type: 'num', lab: 'Multiply by', q: 'Multiply the first equation by what number so the y-terms cancel when you add or subtract?', ans: [F(k)], check: function (val) { return val[0] && (feq(val[0], F(k)) || feq(val[0], F(-k))); }, at: ng(k) + ' (or ' + ng(-k) + ')', hint: 'Compare ' + M(co(b1, 'y', true)) + ' with ' + M(co(b2, 'y', true)) + '. What turns ' + ng(b1) + ' into ' + ng(Math.abs(b2)) + ' or ' + ng(-Math.abs(b2)) + '?', why: 'Multiply by ' + ng(k) + ': ' + M(std(A1, B1, C1)) + '. Now the y-terms are ' + M(co(B1, 'y', true)) + ' and ' + M(co(b2, 'y', true)) + (add ? ', opposites: add.' : ', the same: subtract.') + ' (Multiplying by ' + ng(-k) + ' also works: then you ' + (add ? 'subtract' : 'add') + '.)' });
      steps.push(mc((v === 'mult' ? 'Now the equations are ' + M(std(A1, B1, C1)) + ' and ' + M(E2) + '. ' : '') + 'To cancel y, do you add or subtract the equations?', add ? 'Add them' : 'Subtract them', [add ? 'Subtract them' : 'Add them'], { hint: 'Look at the y-terms: ' + M(co(B1, 'y', true)) + ' and ' + M(co(b2, 'y', true)) + '. Opposite signs or the same?', why: add ? 'The y-terms are opposites, so <b>add</b>: they make 0.' : 'The y-terms are the same, so <b>subtract</b>: they make 0.' }));
      steps.push({ type: 'num', final: 1, lab: 'x =', q: (add ? 'Add' : 'Subtract') + ' the equations and solve for x.', ans: [F(x0)], hint: (add ? 'Add' : 'Subtract') + ' the x-terms and the numbers: ' + M(co(X, 'x', true) + ' = ' + ng(Cx)) + '.', why: M(co(X, 'x', true) + ' = ' + ng(Cx) + ' → x = ' + ng(x0)) + '.' });
      steps.push({ type: 'num', final: 1, lab: 'y =', q: 'Put x = ' + ng(x0) + ' into ' + M(E1) + ' to find y.', ans: [F(y0)], hint: M(mul(a1, x0) + co(b1, 'y', false) + ' = ' + ng(c1)) + '. Move the number, then divide.', why: M(ng(a1 * x0) + co(b1, 'y', false) + ' = ' + ng(c1) + ' → ' + co(b1, 'y', true) + ' = ' + ng(c1 - a1 * x0) + ' → y = ' + ng(y0)) + '. The solution is ' + M(pt(x0, y0)) + '.' });
      return { q: 'Solve by elimination.' + sysTxt(E1, E2), steps: steps };
    } };

  /* ===================== Success criterion 3: analyse and apply systems ===================== */
  T.a1 = { name: 'How many solutions does a system have?', crit: 'app',
    idea: 'Write both equations as <b>y = mx + b</b> and compare. <b>Different slopes</b>: the lines cross once, <b>one solution</b>. <b>Same slope, different y-intercepts</b>: parallel lines, <b>no solution</b>. <b>Same slope and same y-intercept</b>: the same line, <b>infinitely many solutions</b>.',
    formula: 'y = 2x + 1 and y = 2x − 3: same slope, different b → no solution.     4x + 2y = 6 is y = −2x + 3.',
    tips: ['Change ax + by = c into y = mx + b: move the x-term, then divide every term by b.', '2y = 4x + 6 is the same line as y = 2x + 3 (divide every term by 2).', 'You do not need to solve the system to know how many solutions it has.'],
    gen: function (h, v) {
      var kind = v || pick(['one', 'none', 'inf']), m1 = nz(-3, 3), b1 = nz(-6, 6), m2, b2, e2txt, g = 0;
      if (kind === 'k') {
        do { b2 = nz(-7, 7); } while (b2 === b1);
        return { q: 'For which value of k does this system have <b>no solution</b>?' + sysTxt('y = ' + lin(m1, b1), 'y = kx' + co(b2, '', false)), steps: [
          { type: 'num', lab: 'slope =', q: 'What is the slope of ' + M('y = ' + lin(m1, b1)) + '?', ans: [F(m1)], hint: 'The number in front of x.', why: 'The slope is ' + ng(m1) + '.' },
          { type: 'num', final: 1, lab: 'k =', q: 'No solution means parallel lines. Find k.', ans: [F(m1)], hint: 'Parallel lines have the same slope and different y-intercepts.', why: M('k = ' + ng(m1)) + ': the slopes match and the y-intercepts (' + ng(b1) + ' and ' + ng(b2) + ') are different, so the lines are parallel and never cross.' }
        ] };
      }
      if (kind === 'one') { do { m2 = nz(-3, 3); g++; } while (m2 === m1); b2 = ri(-6, 6); }
      else if (kind === 'none') { m2 = m1; do { b2 = ri(-6, 6); } while (b2 === b1); }
      else { m2 = m1; b2 = b1; }
      if (h) { var bb = nz(-3, 3); if (bb === 1) bb = 2; e2txt = std(-m2 * bb, bb, b2 * bb); }
      else if (kind === 'inf') { var kk = pick([2, 3, -2]); e2txt = (kk === -2 ? '−2' : kk) + 'y = ' + lin(kk * m2, kk * b2); }
      else e2txt = 'y = ' + lin(m2, b2);
      var ri3 = kind === 'one' ? 0 : kind === 'none' ? 1 : 2;
      return { q: 'How many solutions does this system have?' + sysTxt('y = ' + lin(m1, b1), e2txt), steps: [
        { type: 'num', labs: ['m =', 'b ='], q: 'Write the second equation as ' + M('y = mx + b') + '. Type m and b.', ans: [F(m2), F(b2)], hint: e2txt.indexOf('x +') > 0 || e2txt.indexOf('x −') > 0 ? 'Move the x-term to the right side, then divide every term by the number in front of y.' : 'Divide every term by the number in front of y.', why: M(e2txt + '  →  y = ' + lin(m2, b2)) + '.' },
        mc('Compare with ' + M('y = ' + lin(m1, b1)) + '. How many solutions?', SOL3[ri3], SOL3.filter(function (s, i) { return i !== ri3; }), { final: 1, hint: 'Same slope? If so, same y-intercept?', why: ri3 === 0 ? 'The slopes are different (' + ng(m1) + ' and ' + ng(m2) + '), so the lines cross once: <b>one solution</b>.' : ri3 === 1 ? 'Same slope (' + ng(m1) + '), different y-intercepts (' + ng(b1) + ' and ' + ng(b2) + '): parallel lines, <b>no solution</b>.' : 'Same slope and same y-intercept: it is the same line twice, so <b>infinitely many solutions</b>.' })
      ] };
    } };

  // story contexts for a system: x and y are counts, p1 and p2 their values; tot: "x + y = N" stories, more: "y = x + D" stories
  var CTXS = [
    { x: 'adult tickets', y: 'student tickets', p: [[30, 15], [40, 25], [35, 20], [50, 30]],
      tot: function (N, C, p) { return 'The school play sold ' + N + ' tickets and took in ' + C + ' riyals. Adult tickets cost ' + p[0] + ' riyals and student tickets cost ' + p[1] + ' riyals.'; },
      more: function (D, C, p) { return 'The school play sold ' + D + ' more student tickets than adult tickets and took in ' + C + ' riyals. Adult tickets cost ' + p[0] + ' riyals and student tickets cost ' + p[1] + ' riyals.'; } },
    { x: 'sandwiches', y: 'juices', p: [[12, 5], [14, 6], [11, 4], [15, 7]],
      tot: function (N, C, p) { return 'The class bought ' + N + ' items for a picnic and paid ' + C + ' riyals. Sandwiches cost ' + p[0] + ' riyals each and juices cost ' + p[1] + ' riyals each.'; },
      more: function (D, C, p) { return 'For a picnic the class bought ' + D + ' more juices than sandwiches and paid ' + C + ' riyals. Sandwiches cost ' + p[0] + ' riyals each and juices cost ' + p[1] + ' riyals each.'; } },
    { x: 'multiple-choice questions', y: 'short-answer questions', p: [[2, 5], [3, 5], [2, 4], [1, 4]],
      tot: function (N, C, p) { return 'A test has ' + N + ' questions worth ' + C + ' points in all. Multiple-choice questions are worth ' + p[0] + ' points and short-answer questions are worth ' + p[1] + ' points.'; },
      more: function (D, C, p) { return 'A test has ' + D + ' more short-answer questions than multiple-choice questions, worth ' + C + ' points in all. Multiple-choice questions are worth ' + p[0] + ' points and short-answer questions are worth ' + p[1] + ' points.'; } },
    { x: 'cars', y: 'vans', p: [[4, 7], [4, 8], [3, 7], [5, 9]],
      tot: function (N, C, p) { return 'A desert tour uses ' + N + ' vehicles to carry ' + C + ' people. Each car carries ' + p[0] + ' people and each van carries ' + p[1] + ' people. Every vehicle is full.'; },
      more: function (D, C, p) { return 'A desert tour uses ' + D + ' more vans than cars to carry ' + C + ' people. Each car carries ' + p[0] + ' people and each van carries ' + p[1] + ' people. Every vehicle is full.'; } },
    { x: 'chickens', y: 'goats', p: [[2, 4]],
      tot: function (N, C) { return 'A farm has ' + N + ' chickens and goats with ' + C + ' legs in all. A chicken has 2 legs and a goat has 4.'; },
      more: function (D, C) { return 'A farm has ' + D + ' more goats than chickens, with ' + C + ' legs in all. A chicken has 2 legs and a goat has 4.'; } }
  ];
  T.a2 = { name: 'Write and solve a system from a story', crit: 'app',
    idea: '<b>Define the variables</b> (x = …, y = …). Write <b>one equation for each fact</b>: usually one about <b>how many</b> (x + y = total, or y = x + more) and one about the <b>value</b> (price × number). Solve the system, then answer in a sentence.',
    formula: '20 tickets, 450 riyals, adult 30, student 15:   x + y = 20   and   30x + 15y = 450',
    tips: ['The "how many" equation adds the counts. The "value" equation multiplies each count by its price.', '"5 more vans than cars" means vans = cars + 5, so y = x + 5.', 'Check that your answer makes sense: counts are whole numbers and not negative.'],
    gen: function (h, v) {
      v = v || (h ? 'more' : 'total');
      var c = pick(CTXS), p = pick(c.p), x0 = ri(3, 18), y0 = ri(3, 18), D, C, N, right, wr, q;
      if (v === 'more') { y0 = x0 + ri(2, 9); D = y0 - x0; }
      N = x0 + y0; C = p[0] * x0 + p[1] * y0;
      var vx = co(p[0], 'x', true) + co(p[1], 'y', false);
      if (v === 'more') {
        q = c.more(D, C, p);
        right = sysTxt('y = x + ' + D, vx + ' = ' + C);
        wr = [sysTxt('x = y + ' + D, vx + ' = ' + C), sysTxt('x + y = ' + D, vx + ' = ' + C), sysTxt('y = x + ' + D, co(p[1], 'x', true) + co(p[0], 'y', false) + ' = ' + C)];
      } else {
        q = c.tot(N, C, p);
        right = sysTxt('x + y = ' + N, vx + ' = ' + C);
        wr = [sysTxt('x + y = ' + C, vx + ' = ' + N), sysTxt('x + y = ' + N, co(p[1], 'x', true) + co(p[0], 'y', false) + ' = ' + C), sysTxt(co(p[0], 'x', true) + ' + y = ' + N, 'x' + co(p[1], 'y', false) + ' = ' + C)];
      }
      var how = v === 'more' ? 'Substitute ' + M('y = x + ' + D) + ': ' + M(co(p[0], 'x', true) + ' + ' + p[1] + '(x + ' + D + ') = ' + C) + ', so ' + M(co(p[0] + p[1], 'x', true) + ' = ' + (C - p[1] * D)) + ' and ' + M('x = ' + x0) + '. Then ' + M('y = ' + x0 + ' + ' + D + ' = ' + y0) + '.'
        : 'From ' + M('x + y = ' + N) + ', ' + M('y = ' + N + ' − x') + '. Substitute: ' + M(co(p[0], 'x', true) + ' + ' + p[1] + '(' + N + ' − x) = ' + C) + ', so ' + M(co(p[0] - p[1], 'x', true) + ' = ' + (C - p[1] * N)) + ' and ' + M('x = ' + x0) + '. Then ' + M('y = ' + N + ' − ' + x0 + ' = ' + y0) + '.';
      return { q: q + '<br>Let <b>x</b> = the number of ' + c.x + ' and <b>y</b> = the number of ' + c.y + '.', steps: [
        mc('Which system matches the story?', right, wr, { final: 1, hint: 'One equation is about how many there are. The other multiplies each count by its value.', why: right + 'One equation for how many, one for the total value.' }),
        { type: 'num', final: 1, labs: [c.x + ':', c.y + ':'], q: 'Solve the system. How many of each?', ans: [F(x0), F(y0)], hint: v === 'more' ? 'Substitute y = x + ' + D + ' into the value equation.' : 'Solve x + y = ' + N + ' for y, then substitute, or use elimination.', why: how + ' So there are <b>' + x0 + ' ' + c.x + '</b> and <b>' + y0 + ' ' + c.y + '</b>. Check: ' + M(p[0] + '(' + x0 + ') + ' + p[1] + '(' + y0 + ') = ' + C) + ' ✓' }
      ] };
    } };

  var CTXB = [
    { u: 'months', n: 'm', a: 'Gym A', b: 'Gym B', t: function (A, B) { return '<b>Gym A</b> charges a ' + A[0] + '-riyal joining fee plus ' + A[1] + ' riyals a month. <b>Gym B</b> charges a ' + B[0] + '-riyal joining fee plus ' + B[1] + ' riyals a month.'; } },
    { u: 'km', n: 'd', a: 'Taxi A', b: 'Taxi B', t: function (A, B) { return '<b>Taxi A</b> charges ' + A[0] + ' riyals to start plus ' + A[1] + ' riyals per km. <b>Taxi B</b> charges ' + B[0] + ' riyals to start plus ' + B[1] + ' riyals per km.'; } },
    { u: 'hours', n: 'h', a: 'Shop A', b: 'Shop B', t: function (A, B) { return 'Renting a bike: <b>Shop A</b> charges ' + A[0] + ' riyals plus ' + A[1] + ' riyals an hour. <b>Shop B</b> charges ' + B[0] + ' riyals plus ' + B[1] + ' riyals an hour.'; } },
    { u: 'GB', n: 'g', a: 'Plan A', b: 'Plan B', t: function (A, B) { return 'Phone data: <b>Plan A</b> is ' + A[0] + ' riyals a month plus ' + A[1] + ' riyals per GB. <b>Plan B</b> is ' + B[0] + ' riyals a month plus ' + B[1] + ' riyals per GB.'; } }
  ];
  T.a3 = { name: 'Break-even: choose the better option', crit: 'app',
    idea: 'Write the cost of each option as an equation (start fee + rate × amount). The <b>break-even point</b> is where the costs are <b>equal</b>: set the two expressions equal and solve. Before it, the option with the <b>smaller start fee</b> is cheaper; after it, the option with the <b>smaller rate</b> is cheaper.',
    formula: 'A: 20 + 8m   B: 50 + 5m   →   20 + 8m = 50 + 5m   →   m = 10 (both cost 100)',
    tips: ['The break-even point is the solution of the system: where the two cost lines cross.', 'Check the cost with both equations: they should give the same number.', 'To choose, try an amount: which option costs less there?'],
    gen: function (h, v) {
      var c = pick(CTXB), r2 = ri(2, 8), d = ri(1, 5), n0 = ri(3, 12), f1 = 5 * ri(1, 8), f2 = f1 + d * n0, r1 = r2 + d, cost = f1 + r1 * n0;
      var A = [f1, r1], B = [f2, r2], n = c.n, eqR = M(f1 + ' + ' + r1 + n + ' = ' + f2 + ' + ' + r2 + n);
      var steps = [
        mc('Let ' + n + ' = the number of ' + c.u + '. Which equation finds when the costs are equal?', eqR, [M(f1 + ' + ' + r2 + n + ' = ' + f2 + ' + ' + r1 + n), M(f1 + n + ' + ' + r1 + ' = ' + f2 + n + ' + ' + r2), M(f1 + ' + ' + f2 + ' = ' + (r1 + r2) + n)], { hint: 'Each cost is the start fee plus the rate times ' + n + '.', why: c.a + ' costs ' + M(f1 + ' + ' + r1 + n) + ' and ' + c.b + ' costs ' + M(f2 + ' + ' + r2 + n) + '. Set them equal: ' + eqR + '.' }),
        { type: 'num', final: 1, labs: [n + ' =', 'cost ='], q: 'Find the break-even point: the number of ' + c.u + ' and the cost (riyals) when both are the same.', ans: [F(n0), F(cost)], hint: 'Subtract ' + r2 + n + ' and ' + f1 + ' from both sides: ' + M(d === 1 ? n : d + n) + ' = ' + (f2 - f1) + '.', why: M((d === 1 ? '' : d) + n + ' = ' + (f2 - f1) + ' → ' + n + ' = ' + n0) + '. Cost: ' + M(f1 + ' + ' + r1 + '(' + n0 + ') = ' + cost) + ', and ' + M(f2 + ' + ' + r2 + '(' + n0 + ') = ' + cost) + ' ✓' }
      ];
      if (h) {
        steps.push(mc('For which numbers of ' + c.u + ' is ' + c.b + ' cheaper?', 'More than ' + n0, ['Fewer than ' + n0, 'Exactly ' + n0, 'Never'], { final: 1, hint: c.b + ' has the bigger start fee but the smaller rate. Try ' + (n0 + 5) + ' ' + c.u + '.', why: 'After ' + n0 + ' ' + c.u + ', ' + c.b + '\'s smaller rate (' + r2 + ' a ' + c.u.replace(/s$/, '') + ') wins. For example, at ' + (n0 + 5) + ': ' + c.a + ' ' + (f1 + r1 * (n0 + 5)) + ', ' + c.b + ' ' + (f2 + r2 * (n0 + 5)) + '. So ' + c.b + ' is cheaper for <b>more than ' + n0 + '</b>.' }));
      } else {
        var qn = coin() ? n0 + ri(2, 6) : Math.max(1, n0 - ri(1, Math.min(4, n0 - 1))), ca = f1 + r1 * qn, cb = f2 + r2 * qn, best = ca < cb ? c.a : c.b;
        steps.push(mc('Which is cheaper for ' + qn + ' ' + c.u + '?', best, [best === c.a ? c.b : c.a, 'They cost the same'], { final: 1, hint: 'Work out both costs for ' + qn + ' ' + c.u + ', or use the break-even point.', why: c.a + ': ' + M(f1 + ' + ' + r1 + '(' + qn + ') = ' + ca) + '. ' + c.b + ': ' + M(f2 + ' + ' + r2 + '(' + qn + ') = ' + cb) + '. <b>' + best + '</b> is cheaper (' + qn + ' is ' + (qn > n0 ? 'after' : 'before') + ' the break-even point, ' + n0 + ').' }));
      }
      return { q: c.t(A, B), steps: steps };
    } };

  // Khan Academy (search links: they always open, even if a video is renamed)
  var KA = 'https://www.khanacademy.org/search?page_search_query=';
  var VIDS = {
    q1: [['Equations with variables on both sides and parentheses', 'equations with parentheses variables on both sides']],
    q2: [['Equations with fractions and decimals', 'linear equations with fractions']],
    q3: [['Number of solutions to linear equations', 'number of solutions to linear equations']],
    s1: [['Testing a solution to a system of equations', 'testing a solution to a system of equations']],
    s2: [['Solving systems of equations by graphing', 'solving systems by graphing']],
    s3: [['Solving systems with substitution', 'systems of equations with substitution']],
    s4: [['Solving systems with elimination', 'systems of equations with elimination']],
    a1: [['Number of solutions to a system of equations', 'number of solutions to system of equations']],
    a2: [['Systems of equations word problems', 'systems of equations word problems']],
    a3: [['Systems of equations word problems: break-even', 'system of equations word problem cost']]
  };

  function vidBox(id, lead) {
    var v = VIDS[id]; if (!v) return null;
    var b = el('div', { 'class': 'khan' }, [el('b', { text: lead || '🎬 Stuck? Find a short Khan Academy video:' })]);
    var ul = el('ul', {}); v.forEach(function (x) { ul.appendChild(el('li', {}, [el('a', { href: KA + encodeURIComponent(x[1]), target: '_blank', rel: 'noopener', text: x[0] })])); });
    b.appendChild(ul); return b;
  }

  var CRIT = [
    { id: 'eq', name: 'Solve linear equations in one variable, and tell if an equation has one, no or infinitely many solutions', strand: 'C1 · Success criterion 1', topics: ['q1', 'q2', 'q3'] },
    { id: 'sys', name: 'Solve systems of linear equations by graphing, substitution and elimination', strand: 'C1 · Success criterion 2', topics: ['s1', 's2', 's3', 's4'] },
    { id: 'app', name: 'Analyse systems (how many solutions) and use them to solve real-world problems', strand: 'C1 · Success criterion 3', topics: ['a1', 'a2', 'a3'] }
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
    intro.innerHTML = '<h2>Linear Systems</h2><p style="margin:0">Get ready for the Unit 4 formative and summative, both on paper. Every skill has three parts: <b>📖 Learn</b> the idea with a worked example, <b>🪜 Guided practice</b> one step at a time with hints, and <b>🎯 On your own</b> practice that moves you toward mastery. New problems every time.</p>' +
      '<p class="eu"><b>Big idea:</b> a solution of a system makes both equations true at the same time. On a graph, it is where the lines cross.</p>';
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
  var PAPER = { q1: 'Em Q1 · Dv Q1', q2: 'Em Q2 · Dv Q2 · Dp Q1', q3: 'Em Q3 · Dv Q3 · Dp Q2–3', s1: 'Em Q4–5 · Dv Q4 · Dp Q4', s2: 'Em Q6 · Dv Q5', s3: 'Em Q7 · Dv Q6 · Dp Q6', s4: 'Em Q8 · Dv Q7–8 · Dp Q5', a1: 'Em Q9 · Dv Q9 · Dp Q7–8', a2: 'Em Q10 · Dv Q10, Q12 · Dp Q9, Q12', a3: 'Dv Q11 · Dp Q10–11' };   // print/build-u4-review.js
  var STAGE = { eq: ['⚖️', 'Balance Bluff'], sys: ['✖️', 'Crossroads Canyon'], app: ['🐪', 'Caravan Crossing'] };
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
    app.appendChild(el('div', { 'class': 'tophead' }, [el('button', { 'class': 'btn small', type: 'button', text: '← All skills', onclick: function () { go({ at: 'home' }); } }), html('h2', '', '🗺️ Unit 4 Mastery Quest')]));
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
  // review-u4.html#s3 opens that skill (the review lessons link straight to their skills); #mixed opens the mixed review
  var hk = (location.hash || '').slice(1);
  if (T[hk]) view = { at: 'topic', id: hk, tab: lvl(hk) ? 'ind' : 'learn' }; else if (hk === 'mixed') view = { at: 'mixed' }; else if (hk === 'quest') view = { at: 'quest' };
  if (!window.SFA_R4_LIB) draw();   // the Unit 4 Check loads this file only for its skills and widgets
  window.SFA_REVIEW4 = { T: T, CRIT: CRIT, ORDER: ORDER, seed: seed, widget: widget, ansText: ansText, solved: solved, probCard: probCard, vidBox: vidBox, P: function () { return P; }, lvl: lvl, ivTxt: ivTxt, setTxt: setTxt, fs: fs };   // the Unit 4 Check uses these; also for testing
})();
