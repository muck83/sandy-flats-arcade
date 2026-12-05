/* Sandy Flats: Unit 3 Review, Part 2 (Functions and Graphing, Lessons 6 to 15), built from the lessons' "I can" statements
   (Criterion C1 Concepts and Procedures). Three success criteria, ten skills: linear functions (linear or not, building a
   model, comparing functions), graphs and transformations (the story of a graph, f(x) + k, a · f(x), f(x − h)), and
   inverses, errors and models (undo machines, error detective, is the model good enough). Each skill has Learn (the idea
   plus a worked example), Guided practice (one step at a time, hints, a full explanation after every step) and
   Independent practice (the final answer only, then the full worked solution). Problems are generated fresh every time.
   Mastery follows the task sheet's rubric: Limited, Emerging, Developed (the goal: 3 of the last 4 independent problems
   right), Deep (Developed, then 2 stretch problems right). Progress saves like a game, under the key g86, so it
   follows a signed-in student to any computer and shows on the class pages.
   The engine (progress, answer boxes, screens, Mastery Quest) is the Unit 3 Review's, copied by way of review-u4.js. */
(function () {
  'use strict';
  var SFA = window.SFA, el = SFA.el, KEY = 'g86';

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
  function Fx(v) { return typeof v === 'number' ? F(v) : v; }
  function fmul(a, b) { a = Fx(a); b = Fx(b); return F(a[0] * b[0], a[1] * b[1]); }
  function fadd(a, b) { a = Fx(a); b = Fx(b); return F(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); }
  function mul(a, x) { return (a === 1 ? '' : a === -1 ? '−' : ng(a)) + '(' + ng(x) + ')'; }   // 3(−2)
  function prod(a, x) { return par(a) + ' × ' + par(x); }                                        // (−3) × 2
  function sg(n) { return n > 0 ? '+' + n : ng(n); }                                               // +3, −2
  function pm(k) { return k < 0 ? '− ' + (-k) : '+ ' + k; }                                        // "+ 4", "− 4"
  function fx(nm, m, b, v) { return nm + '(' + (v || 'x') + ') = ' + lin(m, b, v); }
  var CIRC = ['①', '②', '③', '④', '⑤', '⑥'];

  /* ======== Success criterion 1: linear functions (Lessons 6, 7, 8) ======== */
  T.l1 = { name: 'Linear or not?', crit: 'lin',
    idea: 'A function is <b>linear</b> when it changes by the <b>same amount</b> for each equal step in x. In a table, find the <b>first differences</b>: the change from each y-value to the next. Equal changes (with equal x steps) mean linear: the graph is a straight line, y = mx + b. Doubling is <b>not</b> linear: it grows by multiplying, not by adding.',
    formula: 'x: 0, 1, 2, 3     y: 5, 8, 11, 14     changes: +3, +3, +3  →  linear, m = 3, b = 5, so y = 3x + 5',
    tips: ['Check the x steps are equal first.', 'All the changes the same: linear. Changes growing or shrinking: not linear.', 'm = change in y ÷ change in x. If x goes up by 2 each time, divide the change by 2.', 'A linear equation can be written y = mx + b: no x², no x in a power, no x on the bottom of a fraction.'],
    gen: function (h, v) {
      var kind = v || pick(['table', 'table', 'table', 'eq']);
      if (kind === 'eq') {
        var m = nz(-5, 5), b = nz(-8, 8), d = pick([2, 3, 4]), c = ri(2, 5), k = nz(-4, 4);
        var LIN = ['y = ' + lin(m, b), 'y = x/' + d + ' ' + pm(b), 'y = ' + ng(b) + ' ' + (m < 0 ? '− ' + (m === -1 ? '' : -m) : '+ ' + (m === 1 ? '' : m)) + 'x', 'y = ' + c + '(x ' + pm(k) + ')'];
        var NON = ['y = x² ' + pm(b), 'y = ' + c + ' · 2<sup>x</sup>', 'y = ' + (c * 2) + '/x', 'y = x(x ' + pm(k) + ')', 'y = x³'];
        var not = coin(.4);
        if (not) {
          var r1 = pick(NON), w1 = shuffle(LIN).slice(0, 3);
          return { q: 'Which equation is <b>not</b> a linear function?', steps: [mc('Which one is <b>not</b> linear?', r1, w1, { final: 1, hint: 'A linear equation can be written y = mx + b. Look for x², x in a power, or x on the bottom of a fraction.', why: '<b>' + r1 + '</b> is not linear: it cannot be written y = mx + b. The others can (multiply out any brackets).' })] };
        }
        var r2 = pick(LIN), w2 = shuffle(NON).slice(0, 3);
        return { q: 'Which equation is a linear function?', steps: [mc('Which one is linear?', r2, w2, { final: 1, hint: 'A linear equation can be written y = mx + b. Rule out x², x in a power, and x on the bottom of a fraction.', why: '<b>' + r2 + '</b> can be written as y = mx + b, so it is linear. The others have x², x in a power, or x on the bottom.' })] };
      }
      var step = h ? pick([2, 3]) : 1, s0 = h ? ri(-3, 2) : 0, xs = [0, 1, 2, 3, 4].map(function (i) { return s0 + i * step; });
      var isLin = v === 'lin' ? true : v === 'non' ? false : coin(h ? .6 : .55), m2 = nz(-5, 5), b2 = ri(-6, 9), ys, nk = null;
      if (isLin) ys = xs.map(function (x) { return m2 * x + b2; });
      else {
        nk = pick(['sq', 'dbl', 'off']);
        if (nk === 'sq') { var c0 = ri(-3, 4); ys = xs.map(function (x) { return x * x + c0; }); }
        else if (nk === 'dbl') { var c2 = ri(1, 3); ys = xs.map(function (x, i) { return c2 * Math.pow(2, i); }); }
        else { ys = xs.map(function (x) { return m2 * x + b2; }); ys[ri(1, 3)] += pick([-1, 1]) * ri(1, 2); }
      }
      var diffs = []; for (var i = 0; i < 4; i++) diffs.push(ys[i + 1] - ys[i]);
      var steps = [
        { type: 'num', labs: ['1st:', '2nd:', '3rd:', '4th:'], q: 'Find the change in y from each value to the next (next − previous).' + (step > 1 ? ' The x-values go up by ' + step + ' each time.' : ''), ans: diffs.map(function (n) { return F(n); }), hint: 'Subtract each y-value from the one after it. Watch the signs.', why: 'The changes are ' + M(diffs.map(sg).join(', ')) + '.' },
        yn('Is the function linear?', isLin, { final: 1, hint: 'Linear means every change is the same (the x steps are already equal).', why: isLin ? '<b>YES</b>: every change is ' + M(sg(diffs[0])) + ', a constant rate of change.' : '<b>NO</b>: the changes are not all the same' + (nk === 'dbl' ? '. Each y-value is double the one before: it grows by multiplying, not adding.' : nk === 'sq' ? '. They keep changing, so the graph curves.' : '. One value is off the line, so it is not a straight line.') })
      ];
      if (isLin) steps.push({ type: 'num', final: 1, labs: ['m =', 'b ='], q: 'Write its rule as y = mx + b. Type m and b.', ans: [F(m2), F(b2)],
        hint: step > 1 ? 'm = change in y ÷ change in x = ' + ng(diffs[0]) + ' ÷ ' + step + '. Then b = y − mx, using any point.' : 'm is the change for each step of 1. b is the y-value when x = 0.',
        why: M('m = ' + ng(diffs[0]) + ' ÷ ' + step + ' = ' + ng(m2)) + '. ' + (s0 === 0 ? 'At x = 0, y = ' + ng(b2) + ', so b = ' + ng(b2) + '.' : M('b = y − mx = ' + ng(ys[0]) + ' − ' + prod(m2, s0) + ' = ' + ng(b2)) + '.') + ' So ' + M('y = ' + lin(m2, b2)) + '.' });
      return { q: 'Is this function linear? If it is, write its rule.', fig: hTable(xs, ys), steps: steps };
    } };

  var CTXM = [
    { o: 'A taxi', xu: 'km', yu: 'riyals', xv: 'd', yv: 'C', ms: [2, 3, 4], bs: [5, 6, 8, 10], s: function (x, y) { return 'a ride of ' + x + ' km costs ' + y + ' riyals'; }, mw: 'riyals for each km', bw: 'the starting fee, before any km', xa: 'km', ya: 'cost (riyals)' },
    { o: 'A phone plan', xu: 'GB', yu: 'riyals', xv: 'g', yv: 'C', ms: [5, 8, 10], bs: [20, 30, 45], s: function (x, y) { return 'using ' + x + ' GB in a month costs ' + y + ' riyals'; }, mw: 'riyals for each GB', bw: 'the base price, with no GB used', xa: 'GB', ya: 'cost (riyals)' },
    { o: 'A candle', xu: 'hours', yu: 'cm', xv: 't', yv: 'H', ms: [-2, -3], bs: [24, 30, 36], s: function (x, y) { return 'after ' + x + ' hours it is ' + y + ' cm tall'; }, mw: 'how many cm it changes each hour', bw: 'its height before it was lit', xa: 'hours', ya: 'height (cm)' },
    { o: 'A pool', xu: 'minutes', yu: 'litres', xv: 't', yv: 'V', ms: [15, 20, 25], bs: [100, 150, 200], s: function (x, y) { return 'after ' + x + ' minutes it holds ' + y + ' litres'; }, mw: 'litres added each minute', bw: 'the water in it at the start', xa: 'minutes', ya: 'water (litres)' },
    { o: 'A savings jar', xu: 'weeks', yu: 'riyals', xv: 'w', yv: 'S', ms: [6, 12, 15], bs: [10, 25, 40], s: function (x, y) { return 'after ' + x + ' weeks it holds ' + y + ' riyals'; }, mw: 'riyals saved each week', bw: 'the money in it at the start', xa: 'weeks', ya: 'savings (riyals)' }
  ];
  T.l2 = { name: 'Build a linear model y = mx + b', crit: 'lin',
    idea: 'A <b>linear model</b> is y = mx + b. The <b>rate of change</b> m is the change in y ÷ the change in x (how much y changes for each 1 of x). The <b>initial value</b> b is y when x = 0: the start. From two points, find m first, then work back to x = 0 with b = y − mx.',
    formula: '(2, 11) and (5, 20):  m = (20 − 11) ÷ (5 − 2) = 9 ÷ 3 = 3    b = 11 − 3(2) = 5    →  y = 3x + 5',
    tips: ['Keep the same order on top and bottom: (y₂ − y₁) ÷ (x₂ − x₁).', 'Going down? The rate is negative.', 'b is the value at the start, when x = 0. It keeps its sign.', 'On a graph: b is where the line crosses the y-axis, m is rise ÷ run.'],
    gen: function (h, v) {
      var kind = v || pick(['two', 'two', 'table', 'graph']);
      if (kind === 'graph') {
        var ms = [-3, -2, -1, 1, 2, 3, F(1, 2), F(-1, 2), F(2, 3), F(-3, 2)], m, b, d, g = 0, p2;
        do { m = pick(ms); b = ri(-5, 5); var mf = Fx(m); d = mf[1] * pick([1, 2]); if (coin()) d = -d; p2 = [d, fv(fadd(fmul(mf, d), b))]; g++; } while (g < 100 && (Math.abs(p2[1]) > 7 || Math.abs(d) > 6));
        var mF = Fx(m), rise = p2[1] - b;
        var fig = graph({ segs: [{ pts: curve(function (x) { return fv(mF) * x + b; }), s: 'a', e: 'a' }], dots: [{ x: 0, y: b, label: pt(0, b) }, { x: d, y: p2[1], label: pt(d, p2[1]) }], aria: 'A line through ' + pt(0, b) + ' and ' + pt(d, p2[1]) });
        return { q: 'Write the equation of this line as y = mx + b.', fig: fig, steps: [
          { type: 'num', final: 1, lab: 'b =', q: 'What is the initial value b (where the line crosses the y-axis)?', ans: [F(b)], hint: 'Find where the line crosses the y-axis, at x = 0.', why: 'The line crosses the y-axis at ' + M(pt(0, b)) + ', so b = ' + ng(b) + '.' },
          { type: 'num', final: 1, lab: 'm =', q: 'What is the rate of change m (rise ÷ run)?', ans: [mF], hint: 'From ' + pt(0, b) + ' to ' + pt(d, p2[1]) + ': how far up or down, and how far across?', why: M('m = rise ÷ run = ' + ng(rise) + ' ÷ ' + ng(d) + ' = ' + fs(mF)) + '. So ' + M('y = ' + lin(mF, b)) + '.' }
        ] };
      }
      var c = pick(CTXM), m2 = pick(c.ms), b2 = pick(c.bs), x1, x2, gg = 0;
      do { x1 = ri(1, 4); x2 = x1 + ri(2, 5); gg++; } while (gg < 50 && m2 * x2 + b2 <= 2);
      var y1 = m2 * x1 + b2, y2 = m2 * x2 + b2, q, fig2 = null, xs = null;
      if (kind === 'table') {
        var stp = pick([1, 2]); xs = [0, 1, 2, 3].map(function (i) { return x1 + i * stp; }); var ys = xs.map(function (x) { return m2 * x + b2; });
        if (ys[3] <= 0) { xs = [0, 1, 2, 3].map(function (i) { return 1 + i; }); ys = xs.map(function (x) { return m2 * x + b2; }); }
        x2 = xs[3]; y2 = ys[3]; x1 = xs[0]; y1 = ys[0];
        q = c.o + ': the table shows ' + c.ya + ' after ' + c.xa + '. Write a linear model ' + M(c.yv + ' = m' + c.xv + ' + b') + '.';
        fig2 = hTable(xs, ys, c.xv + ' (' + c.xu + ')', c.yv + ' (' + c.yu + ')');
      } else q = c.o + ': ' + c.s(x1, y1) + ', and ' + c.s(x2, y2) + '. Write a linear model ' + M(c.yv + ' = m' + c.xv + ' + b') + '.';
      var wrongB = [c.mw, 'the ' + c.yu + ' after ' + x1 + ' ' + c.xu, 'the number of ' + c.xu + ' at the end'];
      var steps = [
        { type: 'num', final: 1, lab: 'm =', q: 'Find the rate of change m: the change in ' + c.yu + ' ÷ the change in ' + c.xu + '.', ans: [F(m2)], hint: 'Use two points: (' + y2 + ' − ' + y1 + ') ÷ (' + x2 + ' − ' + x1 + ').', why: M('m = (' + y2 + ' − ' + y1 + ') ÷ (' + x2 + ' − ' + x1 + ') = ' + ng(y2 - y1) + ' ÷ ' + (x2 - x1) + ' = ' + ng(m2)) + ': ' + (m2 < 0 ? 'it loses ' + (-m2) + ' ' + c.yu + ' each ' + c.xu.replace(/s$/, '') + '.' : ng(m2) + ' ' + c.mw + '.') },
        { type: 'num', final: 1, lab: 'b =', q: 'Find the initial value b: the value when ' + c.xv + ' = 0.', ans: [F(b2)], hint: 'Work back to ' + c.xv + ' = 0: b = y − mx, using (' + x1 + ', ' + y1 + ').', why: M('b = ' + y1 + ' − ' + prod(m2, x1) + ' = ' + b2) + '. So ' + M(c.yv + ' = ' + lin(m2, b2, c.xv)) + '.' },
        mc('What does b = ' + b2 + ' mean in this situation?', c.bw, wrongB, { final: 1, hint: 'b is the value when ' + c.xv + ' = 0: at the very start.', why: 'b = ' + b2 + ' is ' + c.bw + ' (the value when ' + c.xv + ' = 0).' })
      ];
      if (h) { var x3 = x2 + ri(2, 6); if (m2 * x3 + b2 < 0) x3 = x2 + 1; steps.push({ type: 'num', final: 1, lab: c.yv + ' =', q: 'Use your model: what is ' + c.yv + ' when ' + c.xv + ' = ' + x3 + '?', ans: [F(m2 * x3 + b2)], hint: 'Put ' + c.xv + ' = ' + x3 + ' into ' + c.yv + ' = ' + lin(m2, b2, c.xv) + '.', why: M(c.yv + ' = ' + mul(m2, x3) + ' + ' + b2 + ' = ' + (m2 * x3 + b2)) + '.' }); }
      return { q: q, fig: fig2, steps: steps };
    } };

  T.l3 = { name: 'Compare two functions', crit: 'lin',
    idea: 'To compare two linear functions, turn each one into a <b>start</b> (initial value, the output when x = 0) and a <b>rate</b> (how much the output changes for each 1 of x). The bigger start is ahead at first. The bigger rate grows faster, so it catches up where the two are <b>equal</b>.',
    formula: 'f(x) = 2x + 10  and  g: 4, 8, 12, 16 for x = 1, 2, 3, 4    rates 2 and 4    starts 10 and 0    equal at x = 5 (both 20)',
    tips: ['Equation: the rate is m and the start is b.', 'Table: rate = change in output ÷ change in x. Work back to x = 0 for the start.', 'Graph: start = where it crosses the y-axis, rate = steepness.', 'To find when they are equal, set f(x) = g(x), or extend the table until they match.'],
    gen: function (h, v) {
      var x0, y0, m1, m2, b1, b2, g = 0;
      do { x0 = ri(1, h ? 6 : 5); y0 = ri(4, 20); m1 = nz(-3, 6); m2 = nz(-3, 6); b1 = y0 - m1 * x0; b2 = y0 - m2 * x0; g++; } while (g < 300 && (m1 === m2 || b1 < 0 || b2 < 0 || b1 > 24 || b2 > 24));
      var rep = v || pick(['table', 'table', 'graph', 'words']), fig = null, bq;
      if (rep === 'graph' && (b2 > 7 || Math.abs(b2 + 3 * m2) > 7)) rep = 'table';
      if (rep === 'table') { var xs = h ? [2, 4, 6, 8] : [1, 2, 3, 4]; fig = hTable(xs, xs.map(function (x) { return m2 * x + b2; }), 'x', 'g(x)'); bq = 'the table shows g'; }
      else if (rep === 'graph') { fig = graph({ segs: [{ pts: curve(function (x) { return m2 * x + b2; }), s: 'a', e: 'a' }], dots: [{ x: 0, y: b2 }, { x: 2, y: 2 * m2 + b2 }], aria: 'The graph of g, a line through ' + pt(0, b2) + ' and ' + pt(2, 2 * m2 + b2) }); bq = 'the graph shows g'; }
      else bq = 'g starts at ' + b2 + ' and ' + (m2 > 0 ? 'goes up ' + m2 : 'goes down ' + (-m2)) + ' for each 1 that x goes up';
      var who = function (a, b) { return a > b ? 'f' : a < b ? 'g' : 'They are the same'; };
      var steps = [
        { type: 'num', labs: ['rate of f:', 'rate of g:'], q: 'Find the rate of change of each function.', ans: [F(m1), F(m2)], hint: 'f: the number in front of x. g: ' + (rep === 'words' ? 'read it from the sentence.' : 'the change in output ÷ the change in x.'), why: 'f has rate ' + ng(m1) + '. g has rate ' + ng(m2) + (rep === 'table' ? ': its outputs change by ' + ng(m2 * (h ? 2 : 1)) + ' for each step of ' + (h ? 2 : 1) + '.' : '.') },
        { type: 'num', labs: ['start of f:', 'start of g:'], q: 'Find the initial value (the output when x = 0) of each function.', ans: [F(b1), F(b2)], hint: 'f: the number on its own. g: ' + (rep === 'table' ? 'work back from the table to x = 0.' : rep === 'graph' ? 'where it crosses the y-axis.' : 'read it from the sentence.'), why: 'f starts at ' + b1 + '. g starts at ' + b2 + (rep === 'table' ? ' (' + (h ? m2 * 2 + b2 : m2 + b2) + ' − ' + par(m2 * (h ? 2 : 1)) + ' = ' + b2 + ').' : '.') },
        mc('Which function has the greater rate of change?', who(m1, m2), ['f', 'g', 'They are the same'], { final: 1, hint: 'Compare ' + ng(m1) + ' and ' + ng(m2) + '.', why: (m1 > m2 ? 'f' : 'g') + ': ' + ng(Math.max(m1, m2)) + ' is greater than ' + ng(Math.min(m1, m2)) + '.' }),
        mc('Which function has the greater initial value?', who(b1, b2), ['f', 'g', 'They are the same'], { final: 1, hint: 'Compare the starts, ' + b1 + ' and ' + b2 + '.', why: (b1 > b2 ? 'f' : 'g') + ' starts higher: ' + Math.max(b1, b2) + ' is more than ' + Math.min(b1, b2) + '.' })
      ];
      if (h) steps.push({ type: 'num', final: 1, lab: 'x =', q: 'For which value of x are f(x) and g(x) equal?', ans: [F(x0)], hint: 'Solve ' + lin(m1, b1) + ' = ' + lin(m2, b2) + ', or extend a table for both.', why: 'At x = ' + x0 + ': f(' + x0 + ') = ' + y0 + ' and g(' + x0 + ') = ' + y0 + '. ' + (b1 > b2 ? 'f starts ahead, but g' : 'g starts ahead, but f') + ' has the greater rate and catches up there.' });
      return { q: M(fx('f', m1, b1)) + ', and ' + bq + '. Compare f and g.', fig: fig, steps: steps };
    } };

  /* ======== Success criterion 2: graphs and transformations (Lessons 9, 10, 11, 12) ======== */
  T.t1 = { name: 'Tell the story of a graph', crit: 'tr',
    idea: 'Read a graph from <b>left to right</b>, like a sentence. <b>Up</b> means the value grows, <b>down</b> means it falls, <b>flat</b> means it does not change. <b>Steeper</b> means faster, flatter means slower. Split the graph into pieces and describe each one.',
    formula: 'A walk home: up, fast (running away) → flat (waiting) → down, slowly (walking back)',
    tips: ['Always read left to right.', 'Flat is a stop or a wait: no change.', 'Compare steepness: steeper is faster.', 'Describe each piece in order: up, down or flat, then fast or slow.'],
    gen: function (h) {
      var KD = h ? [['Up, fast', 3], ['Up, slowly', 1], ['Flat (no change)', 0], ['Down, slowly', -1], ['Down, fast', -3]] : [['Up, fast', 4], ['Up, slowly', 1], ['Flat (no change)', 0], ['Down, slowly', -1], ['Down, fast', -4]];
      var n = h ? 6 : 4, len = 12 / n, y = ri(-3, 3), pts = [[-6, y]], ks = [], prev = -1, g = 0;
      for (var i = 0; i < n; i++) {
        var opts = KD.map(function (k, j) { return j; }).filter(function (j) { return j !== prev && y + KD[j][1] <= 6.5 && y + KD[j][1] >= -5.5; });
        var j = pick(opts); ks.push(j); y += KD[j][1]; pts.push([-6 + (i + 1) * len, y]); prev = j;
      }
      // the pieces are numbered in a row along the bottom of the grid, with dashed lines where one piece ends and the next begins
      var fig = graph({ segs: [{ pts: pts }], dots: pts.map(function (p) { return { x: p[0], y: p[1] }; }), aria: 'A graph made of ' + n + ' straight pieces, numbered left to right along the bottom' });
      var tags = '';
      for (var q = 0; q <= n; q++) { var bx = -6 + q * len; tags += '<line x1="' + X(bx) + '" y1="' + Y(7.6) + '" x2="' + X(bx) + '" y2="' + Y(-7.6) + '" style="stroke:#8A93A6;stroke-width:1.2;stroke-dasharray:4 4"/>'; }
      ks.forEach(function (k, q) { tags += '<text class="ll" text-anchor="middle" dominant-baseline="central" x="' + X(-6 + (q + .5) * len) + '" y="' + Y(-7) + '">' + CIRC[q] + '</text>'; });
      fig = fig.replace(/<\/svg>$/, tags + '</svg>');
      var desc = function (j) { return KD[j][0].toLowerCase().replace(' (no change)', ''); };
      var right = ks.map(desc).join(', then ');
      var swapFS = function (j) { return j === 0 ? 1 : j === 1 ? 0 : j === 3 ? 4 : j === 4 ? 3 : j; }, swapUD = function (j) { return 4 - j; };
      var w = [], a = ri(0, n - 1), b2 = (a + 1 + ri(0, n - 2)) % n;
      w.push(ks.slice().reverse().map(desc).join(', then '));
      w.push(ks.map(function (j, i) { return desc(i === a && j !== 2 ? swapFS(j) : i === a ? 0 : j); }).join(', then '));
      w.push(ks.map(function (j, i) { return desc(i === b2 && j !== 2 ? swapUD(j) : i === b2 ? 3 : j); }).join(', then '));
      w.push(ks.map(function (j, i) { return desc(swapUD(j)); }).join(', then '));
      var p1 = ri(0, n - 1), p2 = (p1 + 1 + ri(0, n - 2)) % n;
      var one = function (p) { return mc('Describe piece ' + CIRC[p] + '.', KD[ks[p]][0], shuffle(KD.map(function (k) { return k[0]; }).filter(function (d) { return d !== KD[ks[p]][0]; })), { hint: 'Read it left to right. Does it go up, down or stay flat? Is it steep or gentle?', why: 'Piece ' + CIRC[p] + ' goes from ' + M(pt(pts[p][0], pts[p][1])) + ' to ' + M(pt(pts[p + 1][0], pts[p + 1][1])) + ': <b>' + KD[ks[p]][0].toLowerCase() + '</b>.' }); };
      return { q: 'This graph is made of ' + n + ' straight pieces, numbered ' + CIRC[0] + ' to ' + CIRC[n - 1] + ' from left to right. Tell its story.', fig: fig, steps: [
        one(p1), one(p2),
        mc('Which sentence describes the whole graph, from left to right?', right.charAt(0).toUpperCase() + right.slice(1), w.filter(function (s) { return s !== right; }).map(function (s) { return s.charAt(0).toUpperCase() + s.slice(1); }), { final: 1, hint: 'Start at the left. Check each piece in order: up, down or flat, then fast or slow.', why: '<b>' + right.charAt(0).toUpperCase() + right.slice(1) + '.</b>' })
      ] };
    } };

  T.t2 = { name: 'Shift up or down: f(x) + k', crit: 'tr',
    idea: '<b>g(x) = f(x) + k</b> adds k to every output, so the whole graph moves <b>up k</b> (or <b>down</b>, when k is negative). The slope stays the same: only the y-intercept changes. A point (a, b) on f moves to (a, b + k) on g.',
    formula: 'f(x) = 2x + 1,  g(x) = f(x) + 5  →  g(x) = 2x + 6    up 5, same slope',
    tips: ['+ k outside the brackets: up. − k: down.', 'Same slope, so the lines are parallel.', 'Add k to b: the y-intercept moves.', 'To find k from a graph, compare the outputs at the same x.'],
    gen: function (h, v) {
      var m = nz(-3, 3), b = ri(-4, 4), k, g = 0;
      do { k = nz(-6, 6); g++; } while (g < 50 && Math.abs(b + k) > 6);
      var kind = v || pick(h ? ['rule', 'graph', 'story'] : ['rule', 'graph', 'point']), dir = k > 0 ? 'Up ' + k : 'Down ' + (-k);
      var dirStep = mc('How does the graph of g compare with the graph of f?', dir, [k > 0 ? 'Down ' + k : 'Up ' + (-k), 'Right ' + Math.abs(k), 'Left ' + Math.abs(k)], { hint: 'The ' + pm(k) + ' is outside the brackets: it changes every output.', why: (k > 0 ? 'Adding ' + k + ' to' : 'Subtracting ' + (-k) + ' from') + ' every output moves the graph <b>' + dir.toLowerCase() + '</b>.' });
      var gq = 'g(x) = f(x) ' + pm(k);
      if (kind === 'story') {
        var r = pick([3, 4, 5, 6]), fee = pick([5, 8, 10, 12]), disc = coin(.3), kk = disc ? -pick([2, 3, 4]) : fee, n = ri(3, 9);
        return { q: 'Marcus delivers lunch boxes. The cost of x boxes is ' + M('f(x) = ' + r + 'x') + ' riyals. ' + (disc ? 'For a school order he takes ' + (-kk) + ' riyals off the total' : 'He adds a delivery fee of ' + kk + ' riyals to every order') + ': ' + M('g(x) = f(x) ' + pm(kk)) + '.', steps: [
          { type: 'num', final: 1, labs: ['m =', 'b ='], q: 'Write g(x) as mx + b. Type m and b.', ans: [F(r), F(kk)], hint: 'Start from ' + r + 'x, then ' + (disc ? 'take off ' + (-kk) : 'add ' + kk) + '.', why: M('g(x) = ' + r + 'x ' + pm(kk)) + ': same rate, the start moves ' + (disc ? 'down ' + (-kk) : 'up ' + kk) + '.' },
          { type: 'num', final: 1, lab: 'g(' + n + ') =', q: 'How much does an order of ' + n + ' boxes cost now?', ans: [F(r * n + kk)], hint: 'Put x = ' + n + ' into g(x).', why: M('g(' + n + ') = ' + r + '(' + n + ') ' + pm(kk) + ' = ' + (r * n + kk)) + ' riyals.' }
        ] };
      }
      if (kind === 'graph') {
        var fig = graph({ segs: [{ pts: curve(function (x) { return m * x + b; }), s: 'a', e: 'a' }, { pts: curve(function (x) { return m * x + b + k; }), s: 'a', e: 'a', c: 'c2' }], dots: [{ x: 0, y: b }, { x: 0, y: b + k }], labs: [lineLab(m, b, true, 'f', ''), lineLab(m, b + k, false, 'g', 'c2')], aria: 'Two parallel lines, f and g' });
        return { q: 'The graph shows ' + M(fx('f', m, b)) + ' (blue) and g (orange), where ' + M('g(x) = f(x) + k') + '.', fig: fig, steps: [
          { type: 'num', final: 1, lab: 'k =', q: 'Find k.', ans: [F(k)], hint: 'At x = 0, f is at ' + ng(b) + '. Where is g? How far up or down did it move?', why: 'At x = 0, f is at ' + ng(b) + ' and g is at ' + ng(b + k) + ': ' + (k > 0 ? 'up ' + k : 'down ' + (-k)) + ', so k = ' + ng(k) + '.' },
          { type: 'num', final: 1, labs: ['m =', 'b ='], q: 'Write g(x) as mx + b. Type m and b.', ans: [F(m), F(b + k)], hint: 'The slope does not change. Add k to b.', why: M('g(x) = ' + lin(m, b) + ' ' + pm(k) + ' = ' + lin(m, b + k)) + '.' }
        ] };
      }
      if (kind === 'point') {
        var a = ri(-4, 4), fa = m * a + b;
        return { q: M(fx('f', m, b)) + ' and ' + M(gq) + '. The point ' + M(pt(a, fa)) + ' is on the graph of f.', steps: [dirStep,
          { type: 'num', final: 1, labs: ['x =', 'y ='], q: 'Where does the point ' + pt(a, fa) + ' move to on the graph of g?', ans: [F(a), F(fa + k)], hint: 'x stays the same. Add ' + ng(k) + ' to the output.', why: M(pt(a, fa) + ' → ' + pt(a, fa + k)) + ': same input, the output ' + (k > 0 ? 'goes up ' + k : 'goes down ' + (-k)) + '.' }] };
      }
      return { q: M(fx('f', m, b)) + ' and ' + M(gq) + '.', steps: [dirStep,
        { type: 'num', final: 1, labs: ['m =', 'b ='], q: 'Write g(x) as mx + b. Type m and b.', ans: [F(m), F(b + k)], hint: 'Same slope. Combine ' + ng(b) + ' and ' + ng(k) + '.', why: M('g(x) = ' + lin(m, b) + ' ' + pm(k) + ' = ' + lin(m, b + k)) + ': the same slope, the y-intercept moves from ' + ng(b) + ' to ' + ng(b + k) + '.' }] };
    } };
  function lineLab(m, b, fromRight, t, c) {
    for (var i = 0; i <= 12; i++) { var x = fromRight ? 6.5 - i : -6.5 + i, y = m * x + b; if (Math.abs(y) <= 6.5) return { x: x, y: y, t: t, c: c }; }
    return { x: 0, y: b, t: t, c: c };
  }

  function aDesc(a) { var v = fv(a); return v > 1 ? 'Steeper (stretched)' : v > 0 ? 'Flatter (compressed)' : v === -1 ? 'Flipped over the x-axis, same steepness' : v < -1 ? 'Flipped over the x-axis and steeper' : 'Flipped over the x-axis and flatter'; }
  var ADESC = ['Steeper (stretched)', 'Flatter (compressed)', 'Flipped over the x-axis, same steepness', 'Flipped over the x-axis and steeper', 'Flipped over the x-axis and flatter'];
  function aTxt(a) { a = Fx(a); return a[0] === -1 && a[1] === 1 ? '−' : fs(a) + ' · '; }
  T.t3 = { name: 'Stretch, compress or flip: a · f(x)', crit: 'tr',
    idea: '<b>g(x) = a · f(x)</b> multiplies every output by a. If a > 1 the graph gets <b>steeper</b> (a stretch). If a is between 0 and 1 it gets <b>flatter</b> (a compression). If a is negative it <b>flips</b> over the x-axis. Multiply <b>every term</b> of f by a.',
    formula: 'f(x) = 2x + 4,  g(x) = 3 · f(x) = 6x + 12  (steeper)      h(x) = −½ · f(x) = −x − 2  (flipped and flatter)',
    tips: ['Multiply both m and b by a.', '25% off means you pay 75%: a = 0.75.', 'A minus in front changes both signs.', 'A point (x, y) on f moves to (x, a · y) on g.'],
    gen: function (h, v) {
      var as = h ? [F(1, 3), F(3, 4), F(3, 2), F(-1, 2), -3, F(-3, 2)] : [2, 3, F(1, 2), -1, -2], a = Fx(pick(as)), d = a[1];
      var m = d * nz(-2, 2), b = d * nz(-3, 3), am = fmul(a, m), ab = fmul(a, b), kind = v || pick(h ? ['rule', 'price', 'point'] : ['rule', 'rule', 'point']);
      var dStep = mc('What does multiplying by ' + fs(a) + ' do to the graph of f?', aDesc(a), ADESC.filter(function (x) { return x !== aDesc(a); }), { hint: 'Is a bigger than 1, between 0 and 1, or negative?', why: 'a = ' + fs(a) + ': <b>' + aDesc(a).toLowerCase() + '</b>.' });
      if (kind === 'price') {
        var p = pick([25, 50, 20]), pa = F(100 - p, 100), q2 = pa[1], mm = q2 * ri(2, 5), bb = q2 * ri(1, 4);
        return { q: 'At the arcade, x game cards cost ' + M(fx('f', mm, bb)) + ' riyals. In a sale everything is <b>' + p + '% off</b>: ' + M('g(x) = a · f(x)') + '.', steps: [
          { type: 'num', lab: 'a =', q: 'What is a? (A fraction or a decimal.)', ans: [pa], hint: p + '% off means you pay 100% − ' + p + '%.', why: 'You pay ' + (100 - p) + '%, so ' + M('a = ' + (100 - p) / 100 + ' = ' + fs(pa)) + '.' },
          { type: 'num', final: 1, labs: ['m =', 'b ='], q: 'Write g(x) as mx + b. Type m and b.', ans: [fmul(pa, mm), fmul(pa, bb)], hint: 'Multiply both terms of f by ' + fs(pa) + '.', why: M('g(x) = ' + fs(pa) + '(' + lin(mm, bb) + ') = ' + lin(fmul(pa, mm), fmul(pa, bb))) + '.' }
        ] };
      }
      if (kind === 'point') {
        var x0 = ri(-3, 4), y0 = m * x0 + b;
        return { q: M(fx('f', m, b)) + ' and ' + M('g(x) = ' + aTxt(a) + 'f(x)') + '. The point ' + M(pt(x0, y0)) + ' is on the graph of f.', steps: [dStep,
          { type: 'num', final: 1, labs: ['x =', 'y ='], q: 'Where does ' + pt(x0, y0) + ' move to on the graph of g?', ans: [F(x0), fmul(a, y0)], hint: 'Keep x. Multiply the output by ' + fs(a) + '.', why: M(pt(x0, y0) + ' → (' + ng(x0) + ', ' + fs(fmul(a, y0)) + ')') + ': the output is multiplied by ' + fs(a) + '.' + (y0 === 0 ? ' A point with output 0 stays put.' : '') }] };
      }
      return { q: M(fx('f', m, b)) + ' and ' + M('g(x) = ' + aTxt(a) + 'f(x)') + '.', steps: [dStep,
        { type: 'num', final: 1, labs: ['m =', 'b ='], q: 'Write g(x) as mx + b. Type m and b.', ans: [am, ab], hint: 'Multiply every term of ' + lin(m, b) + ' by ' + fs(a) + '.', why: M('g(x) = ' + fs(a) + '(' + lin(m, b) + ') = ' + lin(am, ab)) + '. The slope goes from ' + ng(m) + ' to ' + fs(am) + '.' }] };
    } };

  T.t4 = { name: 'Shift left or right: f(x − h)', crit: 'tr',
    idea: '<b>g(x) = f(x − h)</b> moves the graph <b>right h</b>. <b>f(x + h)</b> moves it <b>left h</b>. It feels backwards: the input has to be h bigger to give the same output. To write the new rule, put (x − h) in place of <b>every</b> x, then multiply out the brackets.',
    formula: 'f(x) = 2x + 1,  g(x) = f(x − 3) = 2(x − 3) + 1 = 2x − 5    right 3',
    tips: ['− inside the brackets: right. + inside: left.', 'Replace x, and only x. The rest of f stays outside the brackets.', 'Multiply every term in the brackets.', 'Restarting the clock at day d: the new rule is h(t + d).'],
    gen: function (h, v) {
      var m = nz(-3, 4), b = nz(-5, 5), s = nz(-5, 5), kind = v || pick(h ? ['rule', 'clock', 'point'] : ['rule', 'rule', 'point']);
      var inner = 'x ' + pm(-s), dir = s > 0 ? 'Right ' + s : 'Left ' + (-s);
      var dirStep = mc('Which way does the graph of g move?', dir, [s > 0 ? 'Left ' + s : 'Right ' + (-s), 'Up ' + Math.abs(s), 'Down ' + Math.abs(s)], { hint: 'The number is inside the brackets with x, so it moves sideways. It works backwards.', why: '<b>' + dir + '</b>: ' + M('f(' + inner + ')') + ' needs x to be ' + Math.abs(s) + (s > 0 ? ' bigger' : ' smaller') + ' to give the same output.' });
      var gm = m, gb = b - m * s;
      if (kind === 'clock') {
        var r = pick([2, 3, 4, 5]), st0 = pick([4, 6, 10, 15]), dd = pick([5, 10, 12, 20]);
        return { q: 'One\'s sunflower is ' + M('h(t) = ' + r + 't + ' + st0) + ' cm tall after t days. On day ' + dd + ' the arcade restarts the clock: day ' + dd + ' becomes the new day 0.', steps: [
          mc('Which rule gives the height t days after the restart?', 'H(t) = h(t + ' + dd + ')', ['H(t) = h(t − ' + dd + ')', 'H(t) = h(t) + ' + dd, 'H(t) = h(t) − ' + dd], { hint: 'New day 0 is old day ' + dd + '. New day 1 is old day ' + (dd + 1) + '.', why: 'New day t is old day t + ' + dd + ', so ' + M('H(t) = h(t + ' + dd + ')') + '.' }),
          { type: 'num', lab: 'H(0) =', q: 'How tall is it at the new day 0?', ans: [F(r * dd + st0)], hint: 'H(0) = h(' + dd + ').', why: M('H(0) = h(' + dd + ') = ' + r + '(' + dd + ') + ' + st0 + ' = ' + (r * dd + st0)) + ' cm.' },
          { type: 'num', final: 1, labs: ['m =', 'b ='], q: 'Write H(t) as mt + b. Type m and b.', ans: [F(r), F(r * dd + st0)], hint: 'H(t) = ' + r + '(t + ' + dd + ') + ' + st0 + '. Multiply out the brackets.', why: M('H(t) = ' + r + '(t + ' + dd + ') + ' + st0 + ' = ' + r + 't + ' + (r * dd + st0)) + ': same growth rate, a new start.' }
        ] };
      }
      if (kind === 'point') {
        var a = ri(-3, 3), fa = m * a + b;
        return { q: M(fx('f', m, b)) + ' and ' + M('g(x) = f(' + inner + ')') + '. The point ' + M(pt(a, fa)) + ' is on the graph of f.', steps: [dirStep,
          { type: 'num', final: 1, labs: ['x =', 'y ='], q: 'Where does ' + pt(a, fa) + ' move to on the graph of g?', ans: [F(a + s), F(fa)], hint: 'The output stays the same. The input moves ' + dir.toLowerCase() + '.', why: M(pt(a, fa) + ' → ' + pt(a + s, fa)) + ': check ' + M('g(' + ng(a + s) + ') = f(' + ng(a) + ') = ' + ng(fa)) + '.' }] };
      }
      var c = ri(-2, 6);
      return { q: M(fx('f', m, b)) + ' and ' + M('g(x) = f(' + inner + ')') + '.', steps: [dirStep,
        { type: 'num', lab: 'g(' + ng(c) + ') =', q: 'Find g(' + ng(c) + ').', ans: [F(m * (c - s) + b)], hint: 'Do the brackets first: g(' + ng(c) + ') = f(' + ng(c) + ' ' + pm(-s) + ') = f(' + ng(c - s) + ').', why: M('g(' + ng(c) + ') = f(' + ng(c - s) + ') = ' + mul(m, c - s) + ' ' + pm(b) + ' = ' + ng(m * (c - s) + b)) + '.' },
        { type: 'num', final: 1, labs: ['m =', 'b ='], q: 'Write g(x) as mx + b. Type m and b.', ans: [F(gm), F(gb)], hint: 'Put (' + inner + ') in place of x: ' + (m === 1 ? '' : m === -1 ? '−' : ng(m)) + '(' + inner + ') ' + pm(b) + '. Multiply out, then combine the numbers.', why: M('g(x) = ' + (m === 1 ? '' : m === -1 ? '−' : ng(m)) + '(' + inner + ') ' + pm(b) + ' = ' + lin(m, -m * s) + ' ' + pm(b) + ' = ' + lin(gm, gb)) + '. Same slope; for a line, ' + dir.toLowerCase() + ' is the same as ' + (gb - b > 0 ? 'up ' + (gb - b) : 'down ' + (b - gb)) + '.' }] };
    } };

  /* ======== Success criterion 3: inverses, errors and models (Lessons 13, 14, 15) ======== */
  T.m1 = { name: 'Undo it: inverse functions', crit: 'mod',
    idea: 'An <b>inverse</b> undoes a function: it swaps the inputs and the outputs. If f(2) = 7, the inverse takes 7 back to 2, and the point (2, 7) becomes (7, 2). To undo a rule, use the <b>opposite</b> operations in <b>reverse order</b>: the last step first. The domain and range swap too. (The inverse of f is often written f⁻¹.)',
    formula: 'f: × 3, then + 2.   Inverse: − 2, then ÷ 3.    f(4) = 14, and the inverse takes 14 back to 4.',
    tips: ['Opposites: + and −, × and ÷.', 'Undo the last step first.', 'Domain of the inverse = range of f. Range of the inverse = domain of f.', 'Check with a round trip: put a number into f, then the answer into the inverse. You should get your number back.'],
    gen: function (h, v) {
      var a = ri(2, 5), b = nz(-9, 9), kind = v || pick(['machine', 'machine', 'table', 'check']);
      var undo = (b > 0 ? 'Subtract ' + b : 'Add ' + (-b)) + ', then divide by ' + a;
      if (kind === 'table') {
        var xs = distinct(4, -3, 6).sort(function (p, q) { return p - q; }), ys = xs.map(function (x) { return a * x + b; }), j = ri(0, 3);
        return { q: 'The table shows the function f. Use it to work with the inverse of f.', fig: hTable(xs, ys, 'x', 'f(x)'), steps: [
          { type: 'num', final: 1, lab: 'Inverse of ' + ng(ys[j]) + ' =', q: 'The inverse takes ' + ng(ys[j]) + ' back to what number?', ans: [F(xs[j])], hint: 'Find ' + ng(ys[j]) + ' in the f(x) row. Swap the input and the output.', why: 'f(' + ng(xs[j]) + ') = ' + ng(ys[j]) + ', so the inverse takes ' + ng(ys[j]) + ' back to ' + ng(xs[j]) + '.' },
          { type: 'set', final: 1, lab: 'Domain of the inverse:', q: 'What is the domain of the inverse? (List its inputs.)', ans: ys.slice().sort(function (p, q) { return p - q; }), hint: 'The inverse takes in what f gives out.', why: 'The domain of the inverse is the range of f: ' + M(setTxt(ys.slice().sort(function (p, q) { return p - q; }))) + '.' },
          { type: 'set', final: 1, lab: 'Range of the inverse:', q: 'What is the range of the inverse? (List its outputs.)', ans: xs, hint: 'The inverse gives back the inputs of f.', why: 'The range of the inverse is the domain of f: ' + M(setTxt(xs)) + '.' }
        ] };
      }
      if (kind === 'check') {
        var ok = coin(), n = ri(1, 5), fn = a * n + b, gTxt = ok ? '(x ' + pm(-b) + ') ÷ ' + a : 'x ÷ ' + a + ' ' + pm(-b), back = ok ? F(n) : fadd(F(fn, a), -b);
        return { q: M('f(x) = ' + lin(a, b)) + ' and ' + M('g(x) = ' + gTxt) + '. Are f and g inverses? Check with a round trip.', steps: [
          { type: 'num', lab: 'f(' + n + ') =', q: 'Start with ' + n + '. Find f(' + n + ').', ans: [F(fn)], hint: mul(a, n) + ' ' + pm(b) + '.', why: M('f(' + n + ') = ' + mul(a, n) + ' ' + pm(b) + ' = ' + ng(fn)) + '.' },
          { type: 'num', lab: 'g(' + ng(fn) + ') =', q: 'Now put that answer into g. Find g(' + ng(fn) + ').', ans: [back], hint: ok ? 'Do the brackets first, then divide by ' + a + '.' : 'Divide by ' + a + ' first, then ' + (b > 0 ? 'subtract ' + b : 'add ' + (-b)) + '.', why: M('g(' + ng(fn) + ') = ' + (ok ? '(' + ng(fn) + ' ' + pm(-b) + ') ÷ ' + a : ng(fn) + ' ÷ ' + a + ' ' + pm(-b)) + ' = ' + fs(back)) + '.' },
          yn('Are f and g inverses?', ok, { final: 1, hint: 'Did the round trip bring back ' + n + '?', why: ok ? '<b>YES</b>: the round trip brought back ' + n + '. g undoes the steps of f in reverse order.' : '<b>NO</b>: the round trip gave ' + fs(back) + ', not ' + n + '. g divides first, but f ' + (b > 0 ? 'added ' + b : 'subtracted ' + (-b)) + ' last, so that must be undone first.' })
        ] };
      }
      var k = ri(-4, 8), N = a * k + b;
      var steps = [
        mc('f(x) = ' + lin(a, b) + ' means: multiply by ' + a + ', then ' + (b > 0 ? 'add ' + b : 'subtract ' + (-b)) + '. Which machine undoes f?', undo, ['Divide by ' + a + ', then ' + (b > 0 ? 'subtract ' + b : 'add ' + (-b)), (b > 0 ? 'Add ' + b : 'Subtract ' + (-b)) + ', then multiply by ' + a, 'Multiply by ' + a + ', then ' + (b > 0 ? 'subtract ' + b : 'add ' + (-b))], { hint: 'Use the opposite operations, and undo the last step first.', why: '<b>' + undo + '.</b> f ' + (b > 0 ? 'adds ' + b : 'subtracts ' + (-b)) + ' last, so the inverse undoes that first.' }),
        { type: 'num', final: 1, lab: 'Inverse of ' + ng(N) + ' =', q: 'f gives out ' + ng(N) + '. Where does the inverse take ' + ng(N) + '?', ans: [F(k)], hint: undo + ': start with ' + ng(N) + '.', why: M(ng(N) + ' ' + pm(-b) + ' = ' + ng(N - b) + ', then ' + ng(N - b) + ' ÷ ' + a + ' = ' + ng(k)) + '. Check: f(' + ng(k) + ') = ' + ng(N) + ' ✓' }
      ];
      if (h) steps.push({ type: 'num', final: 1, labs: ['m =', 'b ='], q: 'Write the inverse as y = mx + b. Type m and b (fractions are fine).', ans: [F(1, a), F(-b, a)], hint: '(x ' + pm(-b) + ') ÷ ' + a + ' = x/' + a + ' ' + pm(-b) + '/' + a + '.', why: M('y = (x ' + pm(-b) + ') ÷ ' + a + ' = ' + lin(F(1, a), F(-b, a))) + '.' });
      return { q: M('f(x) = ' + lin(a, b)) + '. Undo it.', steps: steps };
    } };

  // a worked solution with one mistake in it: find the first wrong step, say what went wrong, then fix it
  function caseSlope() {
    var x1, y1, x2, y2, g = 0, err = pick(['order', 'flip', 'neg']);
    do { x1 = ri(-4, 4); x2 = ri(-4, 6); y1 = ri(-6, 6); y2 = ri(-6, 8); g++; } while (g < 200 && (x1 === x2 || y1 === y2 || Math.abs(y2 - y1) === Math.abs(x2 - x1) || (err === 'neg' && y1 >= 0)));
    var dy = y2 - y1, dx = x2 - x1, L = [], at, reason, wrongs;
    var dyW = err === 'neg' ? y2 + y1 : dy, dxW = err === 'order' ? x1 - x2 : dx;
    L.push('Change in y = ' + ng(y2) + ' − ' + par(y1) + ' = ' + ng(dyW));
    L.push('Change in x = ' + (err === 'order' ? ng(x1) + ' − ' + par(x2) : ng(x2) + ' − ' + par(x1)) + ' = ' + ng(dxW));
    L.push('Slope = ' + (err === 'flip' ? ng(dxW) + ' ÷ ' + par(dyW) + ' = ' + fs(F(dxW, dyW)) : ng(dyW) + ' ÷ ' + par(dxW) + ' = ' + fs(F(dyW, dxW))));
    if (err === 'neg') { at = 0; reason = 'Subtracting a negative: ' + ng(y2) + ' − ' + par(y1) + ' = ' + ng(y2) + ' + ' + (-y1) + '.'; }
    if (err === 'order') { at = 1; reason = 'The x-values are subtracted in the other order from the y-values.'; }
    if (err === 'flip') { at = 2; reason = 'It is change in x ÷ change in y. Slope is change in y ÷ change in x.'; }
    wrongs = ['Subtracting a negative: ' + ng(y2) + ' − ' + par(y1) + ' = ' + ng(y2) + ' + ' + (-y1) + '.', 'The x-values are subtracted in the other order from the y-values.', 'It is change in x ÷ change in y. Slope is change in y ÷ change in x.', 'Slope should be change in y + change in x.'].filter(function (r) { return r !== reason; });
    if (y1 >= 0) wrongs = wrongs.filter(function (r) { return r.indexOf('negative') < 0; });
    return { q: 'Kai found the slope of the line through ' + M(pt(x1, y1)) + ' and ' + M(pt(x2, y2)) + '.', L: L, at: at, reason: reason, wrongs: wrongs, fix: F(dy, dx), lab: 'slope =', fixWhy: M('(' + ng(y2) + ' − ' + par(y1) + ') ÷ (' + ng(x2) + ' − ' + par(x1) + ') = ' + ng(dy) + ' ÷ ' + par(dx) + ' = ' + fs(F(dy, dx))) + '.' };
  }
  function caseSolve() {
    var a = ri(2, 6), x0 = ri(-3, 8), b = nz(-9, 9), c = a * x0 + b, err = pick(['sign', 'div']), L = [], at, reason;
    L.push(lin(a, b) + ' = ' + ng(c));
    var r2 = err === 'sign' ? c + b : c - b;
    L.push(a + 'x = ' + ng(c) + ' ' + (err === 'sign' ? pm(b) : pm(-b)) + ' = ' + ng(r2));
    L.push(err === 'div' ? 'x = ' + ng(r2) + ' − ' + a + ' = ' + ng(r2 - a) : 'x = ' + ng(r2) + ' ÷ ' + a + ' = ' + fs(F(r2, a)));
    if (err === 'sign') { at = 1; reason = 'To undo ' + pm(b) + ', do the opposite: ' + (b > 0 ? 'subtract ' + b : 'add ' + (-b)) + ' on both sides.'; }
    else { at = 2; reason = 'To undo × ' + a + ', divide by ' + a + ', not subtract.'; }
    var all = ['To undo ' + pm(b) + ', do the opposite: ' + (b > 0 ? 'subtract ' + b : 'add ' + (-b)) + ' on both sides.', 'To undo × ' + a + ', divide by ' + a + ', not subtract.', 'The first line should be ' + a + ' + x = ' + ng(c) + '.', 'You must divide before you subtract.'];
    return { q: 'f(x) = ' + lin(a, b) + '. Ada solved ' + M('f(x) = ' + ng(c)) + '.', L: L, at: at, reason: reason, wrongs: all.filter(function (r) { return r !== reason; }), fix: F(x0), lab: 'x =', fixWhy: M(a + 'x = ' + ng(c - b) + ', so x = ' + ng(x0)) + '. Check: f(' + ng(x0) + ') = ' + ng(c) + ' ✓' };
  }
  function caseShift() {
    var m = pick([2, 3, 4, -2, -3]), b = nz(-6, 6), s = ri(1, 5), err = pick(['down', 'dist']), L = [], at, reason;
    L.push(err === 'down' ? 'g(x) = ' + lin(m, b) + ' − ' + s : 'g(x) = ' + ng(m) + '(x − ' + s + ') ' + pm(b));
    var k2 = err === 'down' ? b - s : -s + b;
    L.push(err === 'down' ? 'g(x) = ' + co(m, 'x', true) + ' + (' + ng(b) + ' − ' + s + ')' : 'g(x) = ' + lin(m, -s) + ' ' + pm(b));
    L.push('g(x) = ' + lin(m, k2));
    if (err === 'down') { at = 0; reason = 'The − ' + s + ' is inside the brackets with x: replace x with (x − ' + s + '). It is not a shift down.'; }
    else { at = 1; reason = 'The ' + ng(m) + ' multiplies both terms in the brackets: ' + ng(m) + ' × (−' + s + ') = ' + ng(-m * s) + '.'; }
    var all = ['The − ' + s + ' is inside the brackets with x: replace x with (x − ' + s + '). It is not a shift down.', 'The ' + ng(m) + ' multiplies both terms in the brackets: ' + ng(m) + ' × (−' + s + ') = ' + ng(-m * s) + '.', 'Moving sideways should change the slope.', 'f(x − ' + s + ') moves the graph left, so it should be + ' + s + '.'];
    return { q: M('f(x) = ' + lin(m, b)) + '. Leo wrote ' + M('g(x) = f(x − ' + s + ')') + ' in the form mx + b.', L: L, at: at, reason: reason, wrongs: all.filter(function (r) { return r !== reason; }), fix: [F(m), F(b - m * s)], labs: ['m =', 'b ='], fixWhy: M('g(x) = ' + ng(m) + '(x − ' + s + ') ' + pm(b) + ' = ' + lin(m, -m * s) + ' ' + pm(b) + ' = ' + lin(m, b - m * s)) + '.' };
  }
  T.m2 = { name: 'Error detective: find and fix the mistake', crit: 'mod',
    idea: 'A mistake is a clue. Read the work <b>one step at a time</b> and check each step yourself. Find the <b>first</b> step that is wrong (the steps after it may follow correctly from the mistake). Say <b>why</b> it is wrong, fix it, and check your fix.',
    formula: 'Slope through (1, 2) and (4, 11):  change in y = 9 ✓   change in x = 1 − 4 = −3 ✗ (the order switched)   →  9 ÷ 3 = 3',
    tips: ['Check every step, not just the answer.', 'Only the first wrong step counts: later steps can be right from a wrong start.', 'Slope: change in y ÷ change in x, in the same order.', 'Inside the brackets with x: sideways. Multiply every term in the brackets.'],
    gen: function (h, v) {
      var c = (v === 'slope' ? caseSlope : v === 'solve' ? caseSolve : v === 'shift' ? caseShift : pick(h ? [caseSlope, caseShift, caseShift] : [caseSlope, caseSolve, caseShift]))();
      var work = '<ol class="errwork">' + c.L.map(function (l, i) { return '<li><b>Step ' + (i + 1) + ':</b> ' + M(l) + '</li>'; }).join('') + '</ol>';
      var stepNames = ['Step 1', 'Step 2', 'Step 3'];
      return { q: c.q + ' One step has a mistake.' + work, steps: [
        mc('Which step has the first mistake?', stepNames[c.at], stepNames.filter(function (s, i) { return i !== c.at; }), { final: 1, hint: 'Redo each step yourself and compare.', why: '<b>' + stepNames[c.at] + '</b> is the first wrong step.' + (c.at < 2 ? ' The steps after it follow from the mistake.' : '') }),
        mc('What went wrong?', c.reason, c.wrongs, { hint: 'Look closely at what ' + stepNames[c.at] + ' does.', why: c.reason }),
        c.labs ? { type: 'num', final: 1, labs: c.labs, q: 'Fix it. What is the correct answer?', ans: c.fix, hint: 'Redo the work from ' + stepNames[c.at] + ' with the mistake fixed.', why: c.fixWhy } : { type: 'num', final: 1, lab: c.lab, q: 'Fix it. What is the correct answer?', ans: [c.fix], hint: 'Redo the work from ' + stepNames[c.at] + ' with the mistake fixed.', why: c.fixWhy }
      ] };
    } };

  var CTXE = [
    { w: 'the battery charge B (%) of a controller after t hours', v: 't', y: 'B', u: '%', m: [-6, -8, -5], b: [100], xs: [2, 4, 6, 8, 10] },
    { w: 'the temperature T (°C) in Riyadh in month t of the marathon season', v: 't', y: 'T', u: '°C', m: [3, 4], b: [18, 20, 22], xs: [1, 2, 3, 4, 5] },
    { w: 'the number of visitors V (in hundreds) on day t of the festival', v: 't', y: 'V', u: ' hundred visitors', m: [4, 5, 6], b: [10, 12, 15], xs: [1, 3, 5, 7, 9] }
  ];
  var CTXB = [
    { o: 'A candle', w: 'its height H (cm) after t hours', y: 'H', thing: 'height', bs: [24, 30, 36, 40], rs: [2, 3, 4, 5, 6] },
    { o: 'A controller battery', w: 'its charge B (%) after t hours', y: 'B', thing: 'battery charge', bs: [100], rs: [4, 5, 10, 20, 25] },
    { o: 'A water tank', w: 'the water W (litres) left after t minutes', y: 'W', thing: 'amount of water', bs: [60, 80, 120], rs: [4, 5, 6, 8, 10] }
  ];
  T.m3 = { name: 'Is the model good enough?', crit: 'mod',
    idea: 'A <b>model</b> is a simple rule that makes <b>predictions</b>. Test it against real data: <b>error = actual − predicted</b>. A positive error means the model guessed too low; a negative error means too high. A model is <b>good enough</b> when its errors are small enough for what you need, inside a sensible domain. Outside that domain (a negative height, a battery under 0%) the model stops working.',
    formula: 'Model B = 100 − 6t.  At t = 4: predicted 76, actual 79  →  error = 79 − 76 = 3 (too low).   B = 0 at t ≈ 16.7, so the domain stops there.',
    tips: ['Error = actual − predicted. Keep that order.', 'Positive: the model was too low. Negative: too high.', 'Good enough? Compare the biggest error with what you can live with.', 'A model breaks where it predicts something impossible.'],
    gen: function (h, v) {
      var kind = v || pick(['error', 'error', 'break']);
      if (kind === 'break') {
        var c = pick(CTXB), b, r, g = 0;
        do { b = pick(c.bs); r = pick(c.rs); g++; } while (g < 50 && b % r);
        var T0 = b / r, Tw = T0 + ri(2, 5);
        return { q: c.o + ': the model ' + M(c.y + ' = ' + b + ' − ' + r + 't') + ' gives ' + c.w + '.', steps: [
          { type: 'num', final: 1, lab: 't =', q: 'When does the model predict ' + c.y + ' = 0?', ans: [F(T0)], hint: 'Solve ' + b + ' − ' + r + 't = 0.', why: M(r + 't = ' + b + ' → t = ' + b + ' ÷ ' + r + ' = ' + T0) + '.' },
          mc('What does the model predict at t = ' + Tw + ', and what does that tell you?', 'A negative ' + c.thing + ', which is impossible: the model stops working after t = ' + T0, ['The ' + c.thing + ' starts going back up after t = ' + T0, 'The model is still fine: ' + c.y + ' = ' + ng(b - r * Tw) + ' is just a small number', 'The rate of change gets bigger after t = ' + T0], { hint: 'Work out ' + b + ' − ' + r + '(' + Tw + ').', why: M(c.y + ' = ' + b + ' − ' + r + '(' + Tw + ') = ' + ng(b - r * Tw)) + ': a negative ' + c.thing + ' is impossible, so the model only works up to t = ' + T0 + '.' }),
          { type: 'int', final: 1, labs: ['Domain:'], q: 'Write a sensible domain for t in interval notation.', ans: [[P_(0, 1, T0, 1)]], hint: 'From the start (t = 0) to when it reaches 0. Both ends happen, so use [ ].', why: 'Domain ' + M(ivTxt([P_(0, 1, T0, 1)])) + ': from t = 0 until the ' + c.thing + ' runs out.' }
        ] };
      }
      var e = pick(CTXE), m = pick(e.m), b2 = pick(e.b), tol = pick([2, 3]), good = coin(), errs = e.xs.map(function () { return ri(-tol, tol); });
      var j = ri(1, 3); if (!errs[j]) errs[j] = pick([-1, 1]) * ri(1, tol);
      if (!good) { var o = pick([0, 4]); errs[o] = pick([-1, 1]) * (tol + ri(2, 4)); }
      var pred = e.xs.map(function (x) { return m * x + b2; }), act = pred.map(function (p, i) { return p + errs[i]; }), xa = e.xs[j];
      var tbl = '<table class="tb ht"><tr><th>' + e.v + '</th>' + e.xs.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr><tr><th>actual ' + e.y + '</th>' + act.map(function (y) { return '<td>' + y + '</td>'; }).join('') + '</tr></table>';
      var big = errs.reduce(function (a, x) { return Math.max(a, Math.abs(x)); }, 0);
      var steps = [
        { type: 'num', lab: 'predicted ' + e.y + ' =', q: 'What does the model predict at ' + e.v + ' = ' + xa + '?', ans: [F(pred[j])], hint: 'Put ' + e.v + ' = ' + xa + ' into the model.', why: M(e.y + ' = ' + mul(m, xa) + ' + ' + b2 + ' = ' + pred[j]) + '.' },
        { type: 'num', final: 1, lab: 'error =', q: 'The actual value at ' + e.v + ' = ' + xa + ' was ' + act[j] + '. Find the error.', ans: [F(errs[j])], hint: 'Error = actual − predicted.', why: M('error = ' + act[j] + ' − ' + pred[j] + ' = ' + ng(errs[j])) + '.' },
        mc('At ' + e.v + ' = ' + xa + ', was the model too high or too low?', errs[j] > 0 ? 'Too low: the actual value is bigger' : 'Too high: the actual value is smaller', [errs[j] > 0 ? 'Too high: the actual value is smaller' : 'Too low: the actual value is bigger', 'Exactly right'], { final: 1, hint: 'Compare the prediction with the actual value.', why: errs[j] > 0 ? 'A positive error: the prediction (' + pred[j] + ') was below the actual value (' + act[j] + ').' : 'A negative error: the prediction (' + pred[j] + ') was above the actual value (' + act[j] + ').' })
      ];
      var errList = errs.map(ng).join(', ');
      if (h) steps.push({ type: 'num', lab: 'biggest error size =', q: 'The errors at all five points are ' + M(errList) + '. What is the biggest error size (ignore the sign)?', ans: [F(big)], hint: 'Look for the error furthest from 0.', why: 'The biggest error size is ' + big + '.' });
      steps.push(yn('Marcus needs every prediction to be within ' + tol + e.u + ' of the actual value. ' + (h ? '' : 'The errors at all five points are ' + M(errList) + '. ') + 'Is the model good enough?', big <= tol, { final: 1, hint: 'Is every error between −' + tol + ' and ' + tol + '?', why: big <= tol ? '<b>YES</b>: every error is between −' + tol + ' and ' + tol + '.' : '<b>NO</b>: one error is ' + ng(errs.filter(function (x) { return Math.abs(x) === big; })[0]) + ', more than ' + tol + ' away. Improve the model, or use it only where it fits.' }));
      return { q: 'Marcus\'s model for ' + e.w + ' is ' + M(e.y + ' = ' + lin(m, b2, 't')) + '. The table shows real data.', fig: tbl, steps: steps };
    } };

  var KA = 'https://www.khanacademy.org/search?page_search_query=';
  var VIDS = {
    l1: [['Linear and nonlinear functions', 'linear and nonlinear functions']],
    l2: [['Writing linear functions from a table, graph or story', 'linear models word problems']],
    l3: [['Comparing linear functions', 'comparing linear functions']],
    t1: [['Increasing and decreasing intervals on a graph', 'increasing decreasing intervals']],
    t2: [['Shifting functions up and down', 'shifting functions']],
    t3: [['Scaling functions: stretch, compress, flip', 'scaling functions vertically']],
    t4: [['Shifting functions left and right', 'shifting functions horizontally']],
    m1: [['Intro to inverse functions', 'intro to inverse functions']],
    m2: [['Slope from two points', 'slope from two points']],
    m3: [['Residuals: actual minus predicted', 'residuals linear models']]
  };

  function vidBox(id, lead) {
    var v = VIDS[id]; if (!v) return null;
    var b = el('div', { 'class': 'khan' }, [el('b', { text: lead || '🎬 Stuck? Find a short Khan Academy video:' })]);
    var ul = el('ul', {}); v.forEach(function (x) { ul.appendChild(el('li', {}, [el('a', { href: KA + encodeURIComponent(x[1]), target: '_blank', rel: 'noopener', text: x[0] })])); });
    b.appendChild(ul); return b;
  }

  var CRIT = [
    { id: 'lin', name: 'Decide if a function is linear, build a linear model, and compare functions given in different forms', strand: 'C1 · Success criterion 1', topics: ['l1', 'l2', 'l3'] },
    { id: 'tr', name: 'Describe a graph piece by piece, and transform functions: f(x) + k, a · f(x) and f(x − h)', strand: 'C1 · Success criterion 2', topics: ['t1', 't2', 't3', 't4'] },
    { id: 'mod', name: 'Undo functions with inverses, find and fix mistakes, and test whether a model is good enough', strand: 'C1 · Success criterion 3', topics: ['m1', 'm2', 'm3'] }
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
    intro.innerHTML = '<h2>Functions and Graphing · Part 2</h2><p style="margin:0">Lessons 6 to 15: linear functions, graphs and transformations, inverses and models. Get ready for the Unit 3 summative (Wed 16 Dec), on paper. Every skill has three parts: <b>📖 Learn</b> the idea with a worked example, <b>🪜 Guided practice</b> one step at a time with hints, and <b>🎯 On your own</b> practice that moves you toward mastery. New problems every time.</p>' +
      '<p class="eu"><b>Big idea:</b> a linear function changes at a constant rate, and changing its rule moves its graph in ways you can predict and undo.</p>';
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
  var PAPER = { l1: 'Em Q1 · Dv Q1 · Dp Q1', l2: 'Em Q2 · Dv Q2–3 · Dp Q2', l3: 'Em Q3 · Dv Q4 · Dp Q3', t1: 'Em Q4 · Dv Q5 · Dp Q4', t2: 'Em Q5 · Dv Q6 · Dp Q5', t3: 'Em Q6 · Dv Q7 · Dp Q6', t4: 'Em Q7 · Dv Q8 · Dp Q5, Q7', m1: 'Em Q8 · Dv Q9–10 · Dp Q8', m2: 'Em Q9 · Dv Q11 · Dp Q9', m3: 'Em Q10 · Dv Q12 · Dp Q10' };   // print/build-u3b-review.js
  var STAGE = { lin: ['📈', 'Linear Lagoon'], tr: ['🔀', 'Transform Tides'], mod: ['🔍', 'Model Test Lab'] };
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
    app.appendChild(el('div', { 'class': 'tophead' }, [el('button', { 'class': 'btn small', type: 'button', text: '← All skills', onclick: function () { go({ at: 'home' }); } }), html('h2', '', '🗺️ Unit 3 Part 2 Mastery Quest')]));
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
  // review-u3b.html#t2 opens that skill (the review lessons link straight to their skills); #mixed opens the mixed review
  var hk = (location.hash || '').slice(1);
  if (T[hk]) view = { at: 'topic', id: hk, tab: lvl(hk) ? 'ind' : 'learn' }; else if (hk === 'mixed') view = { at: 'mixed' }; else if (hk === 'quest') view = { at: 'quest' };
  if (!window.SFA_R3B_LIB) draw();   // a future Part 2 check could load this file only for its skills and widgets
  window.SFA_REVIEW3B = { T: T, CRIT: CRIT, ORDER: ORDER, seed: seed, widget: widget, ansText: ansText, solved: solved, probCard: probCard, vidBox: vidBox, P: function () { return P; }, lvl: lvl, ivTxt: ivTxt, setTxt: setTxt, fs: fs };   // for testing, and for a future Part 2 check
})();
