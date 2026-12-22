/* Orders for the copy shop: equations with brackets, fractions and decimals, for the Lesson 3 slides and game.
   U4Ord.make(kind) gives { kind, x (the answer), n (copies needed), html, next (the correct next line, as html),
     bad: [{ html, why, pic }] wrong next lines, each a real slip, s: { a, b, c, d } the next line as ax + b = cx + d,
     loose: a second x term still to collect on the left, pic(P, how) the walls: 'one', 'rows' or 'join', or a slip's pic }
   Numbers are kept small enough for every picture of one order to be drawn at one scale.
   kinds: br 3(x + 2) = 21 · bm 3(x - 4) = 6 · bl 2(x + 5) - x = 13 · bs 5(x + 2) = 3x + 20 · mi 10 - 2(x - 1) = 4
          f1 x/3 + 2 = 5 · f2 x/2 + x/3 = 5 · dec 0.3x + 1.5 = 3 · gf (x + 8)/4 = 5 · gs (x + 5)/3 = x - 1 */
window.U4Ord = (function () {
  'use strict';
  var F = Copies.frac, X = Copies.X, N = Copies.N;
  function R(a, z) { return a + Math.floor(Math.random() * (z - a + 1)); } function pick(a) { return a[R(0, a.length - 1)]; }
  function num(v) { return String(Math.round(Math.abs(v) * 100) / 100); }
  function xs(n, first) { var k = Math.abs(n); return (first ? (n < 0 ? '−' : '') : n < 0 ? ' − ' : ' + ') + '<span class="x">' + (k === 1 ? '' : num(k)) + 'x</span>'; }
  function ns(n, c, first) { return (first ? (n < 0 ? '−' : '') : n < 0 ? ' − ' : ' + ') + '<span class="' + c + '">' + num(n) + '</span>'; }
  function side(m, b, c) { return !m ? ns(b, c, 1) : m < 0 && b > 0 ? ns(b, c, 1) + xs(m) : xs(m, 1) + (b ? ns(b, c) : ''); }
  function M(l, r) { return '<span class="m">' + l + ' = ' + r + '</span>'; }
  function show(s) { return M(side(s.a, s.b, 'A') + (s.e ? xs(s.e) : ''), side(s.c, s.d, 'B')); }
  function br(k, c) { return '<span class="n">' + k + '(</span>' + xs(1, 1) + ns(c, 'A') + '<span class="n">)</span>'; }
  function fx(d) { return '<span class="x">' + F(d) + '</span>'; }
  function over(c, d) { return '<span class="fx wide"><span>' + xs(1, 1) + ns(c, 'A') + '</span><b>' + d + '</b></span>'; }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function lots(k, c) { return k + ' copies of ' + num(c) + ' is ' + num(k * c); }
  function picOf(o, L, Rr) { // the walls for the simple kinds
    o.T = { L: L, R: Rr }; return function (P, how, tag) {
      var q = { L: L, R: Rr, x: o.x, tag: tag }; if (how === 'one') return P.rows(q); q.n = o.n; if (how === 'join') return P.join(q);
      if (how === 'rows' || !how) return P.rows(q); return P.rows(Object.assign(q, how));
    };
  }
  var K = {
    br: function () { var k = R(2, 4), c = R(1, 4), x = R(2, 6), o = { x: x, n: k }, r = k * (x + c); o.html = M(br(k, c), ns(r, 'B', 1)); o.s = { a: k, b: k * c, c: 0, d: r };
      o.bad = [{ s: { a: k, b: c, c: 0, d: r }, why: 'The ' + c + ' was only copied once. ' + lots(k, c) + '.', pic: { hole: { L1: 1 } } }]; if (c > 1) o.bad.push({ s: { a: 1, b: k * c, c: 0, d: r }, why: 'The x was only copied once. ' + k + ' copies of x is ' + k + 'x.', pic: { hole: { L0: 1 } } }); o.pic = picOf(o, [X(), N(c)], [N(x + c)]); return o; },
    bm: function () { var k = R(2, 4), c = R(1, 4), x = c + R(1, 4), o = { x: x, n: k }, r = k * (x - c); o.html = M(br(k, -c), ns(r, 'B', 1)); o.s = { a: k, b: -k * c, c: 0, d: r };
      o.bad = [{ s: { a: k, b: -c, c: 0, d: r }, why: 'Every copy has its own − ' + c + '. ' + lots(k, c) + ', so it is − ' + k * c + '.', pic: { bit: 1 } }, { s: { a: k, b: k * c, c: 0, d: r }, why: 'Each copy is ' + c + ' short of x, so it is − ' + k * c + ', not + ' + k * c + '.', pic: 'rows' }]; o.pic = picOf(o, [X(1, 1, c)], [N(x - c)]); return o; },
    bl: function () { var k = R(2, 4), c = pick([-3, -2, -1, 1, 2, 3, 4]), e, x, r; do { e = pick([-1, 1, 2, 3]); x = R(2, 7); r = k * (x + c) + e * x; } while (k + e < 2 || r < 1 || x + c < 1 || Math.max(r, k * (x + c)) > 36); var o = { x: x, n: k }; o.html = M(br(k, c) + xs(e), ns(r, 'B', 1)); o.s = { a: k, b: k * c, e: e, c: 0, d: r };
      o.bad = [{ s: { a: k, b: c, e: e, c: 0, d: r }, why: 'The ' + Math.abs(c) + ' needs ' + k + ' copies too. ' + lots(k, Math.abs(c)) + '.' }, { s: { a: k, b: k * c, e: k * e, c: 0, d: r }, why: 'The last x term is outside the bracket, so the ' + k + ' does not copy it.' }]; return o; },
    bs: function () { var k, c, m, x, r; do { k = R(3, 5); m = R(1, k - 1); c = R(1, 4); x = R(2, 7); r = k * (x + c) - m * x; } while (r < 1 || k * (x + c) > 36); var o = { x: x, n: k }; o.html = M(br(k, c), xs(m, 1) + ns(r, 'B')); o.s = { a: k, b: k * c, c: m, d: r };
      o.bad = [{ s: { a: k, b: c, c: m, d: r }, why: 'The ' + c + ' was only copied once. ' + lots(k, c) + '.' }, { s: { a: k, b: k * c, c: k * m, d: k * r }, why: 'The ' + k + ' only copies its own bracket. The other side stays the same.' }]; return o; },
    mi: function () { var k = R(2, 3), x = R(2, 5), c = R(1, Math.min(3, x - 1)), p = x + R(1, 2), m = k * p, r = k * (p - x + c), o = { x: x, n: k, p: p, c: c }; o.html = M('<span class="A">' + m + '</span><span class="n"> − ' + k + '(</span>' + xs(1, 1) + ns(-c, 'A') + '<span class="n">)</span>', ns(r, 'B', 1)); o.s = { a: -k, b: m, f: k * c, c: 0, d: r };
      o.bad = [{ s: { a: -k, b: m, f: -k * c, c: 0, d: r }, why: 'Taking away x takes ' + c + ' too many each time. So ' + k * c + ' go back: + ' + k * c + '.', pic: 'take' }]; if (k * c !== c) o.bad.push({ s: { a: -k, b: m, f: -c, c: 0, d: r }, why: 'Taking away x takes ' + c + ' too many, ' + k + ' times. So + ' + k * c + ', not − ' + c + '.', pic: 'take' });
      o.pic = function (P, how, tag) { return P.take({ k: k, p: p, x: x, c: c, s: how === 'one' ? 0 : how === 'take' ? 2 : 3, r: p - x + c, tag: tag }); }; return o; },
    f1: function () { var d, q, c; do { d = R(2, 5); q = R(1, 4); c = R(1, 4); } while (d * (q + c) > 30); var x = d * q, o = { x: x, n: d, ds: [d] }; o.html = M(fx(d) + ns(c, 'A'), ns(q + c, 'B', 1)); o.s = { a: 1, b: d * c, c: 0, d: d * (q + c) };
      o.bad = [{ s: { a: 1, b: c, c: 0, d: d * (q + c) }, why: 'The ' + c + ' was only copied once. ' + lots(d, c) + '.', pic: { hole: { L1: 1 } } }, { s: { a: 1, b: d * c, c: 0, d: q + c }, why: 'Only one wall was copied. The ' + (q + c) + ' needs ' + d + ' copies too: ' + d * (q + c) + '.', pic: { hole: { R0: 1 } } }]; o.pic = picOf(o, [X(1, d), N(c)], [N(q + c)]); return o; },
    f2: function () { var z = pick([[2, 3, 6], [2, 3, 12], [2, 4, 4], [2, 4, 8], [3, 4, 12], [2, 5, 10], [3, 6, 6], [3, 6, 12], [4, 6, 12]]), a = z[0], b = z[1], x = z[2], n = a * b / gcd(a, b), e = x / a + x / b, o = { x: x, n: n, ds: [a, b] }; o.html = M(fx(a) + ' + ' + fx(b), ns(e, 'B', 1)); o.s = { a: n / a, b: 0, e: n / b, c: 0, d: n * e };
      o.bad = [{ s: { a: n / a, b: 0, e: n / b, c: 0, d: e }, why: 'Only one wall was copied. ' + lots(n, e) + '.', pic: { hole: { R0: 1 } } }]; if (n / a !== 1 || n / b !== 1) o.bad.push({ s: { a: 1, b: 0, e: 1, c: 0, d: n * e }, why: n + ' copies of x/' + a + ' make ' + (n / a === 1 ? 'one x' : n / a + ' whole x’s') + ', and ' + n + ' copies of x/' + b + ' make ' + n / b + '.', pic: 'join' }); o.pic = picOf(o, [X(1, a), X(1, b)], [N(e)]); return o; },
    dec: function () { var a, x, c, e; do { a = R(2, 5); x = pick([2, 4, 5, 10]); c = pick([.5, 1.5, 2.5, 1, 2]); e = a * x / 10 + c; } while (Math.abs(e * 2 % 1) > .001 || e > 6 || 10 * c % a); var o = { x: x, n: 10, ds: [10] }; o.html = M('<span class="x">0.' + a + 'x</span>' + ns(c, 'A'), ns(e, 'B', 1)); o.s = { a: a, b: 10 * c, c: 0, d: 10 * e };
      o.bad = [{ s: { a: a, b: c, c: 0, d: 10 * e }, why: 'The ' + num(c) + ' was only copied once. ' + lots(10, c) + '.', pic: { hole: { L1: 1 } } }, { s: { a: a, b: 10 * c, c: 0, d: e }, why: 'Only one wall was copied. ' + lots(10, e) + '.', pic: { hole: { R0: 1 } } }]; o.pic = picOf(o, [X(a, 10), N(c)], [N(e)]); return o; },
    gf: function () { var d = R(2, 4), h = R(1, 2), q = R(2, 4), c = d * h, x = d * q, o = { x: x, n: d, ds: [d] }; o.lead = over(c, d); o.html = M(over(c, d), ns(q + h, 'B', 1)); o.s = { a: 1, b: c, c: 0, d: d * (q + h) };
      o.bad = [{ s: { a: 1, b: d * c, c: 0, d: d * (q + h) }, why: 'All of x + ' + c + ' was cut into ' + d + '. ' + d + ' copies make one whole x + ' + c + '.', pic: 'join' }, { s: { a: 1, b: c, c: 0, d: q + h }, why: 'Only one wall was copied. ' + lots(d, q + h) + '.', pic: { hole: { R0: 1 } } }]; o.pic = picOf(o, [X(1, d), N(h)], [N(q + h)]); return o; },
    gs: function () { var d, v, x, c, e; do { d = R(2, 4); var h = R(1, 3), q = R(1, 4); x = d * q; c = d * h; v = q + h; e = x - v; } while (e < 1 || x > 12 || d * x > 32); var o = { x: x, n: d, ds: [d] }; o.lead = over(c, d); o.html = M(over(c, d), xs(1, 1) + ns(-e, 'B')); o.s = { a: 1, b: c, c: d, d: -d * e };
      o.bad = [{ s: { a: 1, b: c, c: d, d: -e }, why: 'The right wall is x − ' + e + '. All of it is copied: ' + d + 'x − ' + d * e + '.' }, { s: { a: 1, b: c, c: 1, d: -d * e }, why: 'The x on the right needs ' + d + ' copies too: ' + d + 'x.' }]; o.pic = picOf(o, [X(1, d), N(h)], [X(1, 1, e)]); return o; }
  };
  function line(s) { // a next line as html; f: a number that comes after the x term, as in 10 - 2x + 2
    if (s.f != null) return M(ns(s.b, 'A', 1) + xs(s.a) + ns(s.f, 'A'), ns(s.d, 'B', 1)); return show(s);
  }
  function parts(o) { // the pieces to send through the machine: [html, [names in the picture]]
    var T = o.T, g = o.kind[0] === 'g', L = T.L, r = T.R[0]; function h(t) { return t.t === '1' ? '<span class="A">' + num(t.v) + '</span>' : t.d === 10 ? '<span class="x">0.' + t.n + 'x</span>' : t.d > 1 ? fx(t.d) : xs(1, 1); }
    var a = g ? [[o.lead, ['L0', 'L1']]] : L.map(function (t, i) { return [h(t), ['L' + i]]; }); if (r.t === 'x') a.push([xs(1, 1), ['R0'], 'x'], ['<span class="B">− ' + r.bite + '</span>', ['R0'], 'b']); else a.push(['<span class="B">' + num(r.v) + '</span>', ['R0']]); return a;
  }
  function make(kind) { var o = K[kind](); o.kind = kind; o.next = line(o.s); o.bad.forEach(function (b) { b.html = line(b.s); }); return o; }
  return { make: make, parts: parts, num: num, line: line, show: show, side: side, xs: xs, ns: ns, M: M, fx: fx, R: R, pick: pick, kinds: Object.keys(K) };
})();
