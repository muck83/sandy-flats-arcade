/* Rational expressions for Grade 10 (g10-rat-expr). A rational expression is drawn as a stacked fraction whose top and
   bottom are rows of factor chips: each bracket, each x and each number is ONE chip. The numerical twin is always beside
   the algebra: a small "check with x = 2" row shows the value of the starting expression and of the current one (they
   agree everywhere except at an excluded value, where the start is undefined), and the excluded values sit in a box
   at the top from the first moment to the last, so they are carried through every step.
   Two modes (cfg.mode):
   'cancel' (default): simplify, multiply or divide. Tap a factor on top, then the same factor underneath: the pair
     divides to 1 (struck through in matching colours; when every factor on top has gone, the top reads 1, never 0).
     Opposite factors, (2 − x) and (x − 2), divide to −1 (a −1 chip appears). Two numbers divide by their common factor
     (6 and 9 become 2 and 3). A TERM is never cancelled: pairing two factors that only share a term ((x + 3) with (x + 5), or
     (x + 3) with 3) is refused with a number check ("Try x = 2: the expression is 5/7, but crossing out x gives 3/5"),
     and so is tapping a term of an expanded polynomial.
     Different factors are refused, and a number times a factor (2x + 6 against x + 3) is refused with "factor it first".
     A part given expanded (cfg frac.expand 'n', 'd' or 'nd') shows its polynomial (terms tappable, refused the same
     way) and a Factor button that rewrites it as its chips. With two fractions and op '×', factors cancel across them;
     with op '÷' the tool refuses to cancel across until "Flip and multiply" is used (multiply by the reciprocal), which
     also adds the divisor's numerator's zeros to the excluded values.
   'lcd': add or subtract. Two fractions with factored denominators; under each, one button per factor the common
     denominator needs (and the number part, when the denominators have numbers). The LCD is assembled as a list of
     factors (union, not product): a factor that is already in a denominator as often as needed is refused. When the
     denominators match, the tool writes the single fraction, brackets the second numerator when subtracting
     ("3(x + 1) − (x − 2)x"), expands and collects the top. The number twin shows the same steps on numbers
     (3/6 + 2/3 = 3/6 + 4/6 = 7/6).
   G23Tools.ratexpr(cfg) -> { node, get(), set(example), lock(), onChange(fn) }
   cfg.fracs: [{ num: ['x + 2', 'x + 3'], den: ['x + 2'], expand: 'n' }] (factor strings: 'x', '3', 'x - 4', '2 − x',
     '3x + 1'; a part with no factors is 1); cfg.num / cfg.den: shorthand for one fraction. cfg.op: '×' | '÷' (cancel
     mode, two fractions) or '+' | '-' (lcd mode). cfg.at: the x used by the number twin (default: the first of
     2, 3, 4, 5, 1, 6, −1 that keeps every denominator nonzero). cfg.twin: false hides the twin; cfg.excl: false hides the
     excluded-values box; cfg.still: a picture, no controls.
   Moves (codes in get().moves and in an example { moves: [...] }):
     cancel mode: 'f:0n' factor frac 0's top (0d: bottom); 'flip' (÷ only); 'c:0n1:1d0' cancel chip 1 of frac 0's top
       with chip 0 of frac 1's bottom; 't:0n1:0' term 0 of that chip (model only: on screen a chip is
       always one factor); 't:0n:2' tap term 2 of an expanded top
       (term taps are always refused, with a number check).
     lcd mode: 'm0:x + 1' multiply frac 0 (top and bottom) by the factor x + 1; 'm1:3' multiply frac 1 by 3.
   get() -> cancel: { mode, fracs, op, flipped, excluded: [values], moves, refused, note, check ({ t, right, wrong })
     when a term was tapped, simplified (no pair left to divide out, nothing left to flip), pairs, opposites,
     result: { n, d, text } (text like '(x + 3)/(x − 2)', d null when the bottom is 1), at, value: [start, now] }.
     lcd: { mode, op, lcd: { k, factors, text }, same (both denominators are the LCD), numer: [coefficients, low first],
     result: { n, d, text }, excluded, moves, refused, note, lines }. Both: peeks, log.
   G23Tools.ratexpr.state(cfg, example): the same state get() would report, with no DOM (for g23/tools/validate.js).
   G23Fig.ratexpr(cfg): a still picture (HTML string, no DOM needed); cfg.moves replays moves first.
   G23Fig.rfrac(top, bottom, cls): a stacked fraction (HTML string) for any two strings. */
(function () {
  'use strict';
  var M = '−';

  /* ================= the model: pure, no DOM ================= */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function lcm(a, b) { return a && b ? Math.abs(a * b) / gcd(a, b) : 0; }
  function norm(s) { return String(s == null ? '' : s).replace(/[−–]/g, '-').replace(/\s+/g, ''); }
  // the terms of a linear expression in the order written: [{ a, b }] one per term (a: x coefficient, b: number)
  function termsOf(s) {
    var t = norm(s), out = [], re = /([+-]?)(\d*)(x?)/g, m;
    while ((m = re.exec(t)) && m[0] !== '') {
      var sg = m[1] === '-' ? -1 : 1;
      if (m[3]) out.push({ a: sg * (m[2] === '' ? 1 : +m[2]), b: 0 });
      else if (m[2] !== '') out.push({ a: 0, b: sg * +m[2] });
    }
    return out;
  }
  function lin(s) { var a = 0, b = 0; termsOf(s).forEach(function (t) { a += t.a; b += t.b; }); return { a: a, b: b }; }
  function sx(n) { return n < 0 ? M + Math.abs(n) : String(n); }
  function termText(t, first) {
    var v = t.a || t.b, body = t.a ? (Math.abs(t.a) === 1 ? 'x' : Math.abs(t.a) + 'x') : String(Math.abs(t.b));
    return first ? (v < 0 ? M : '') + body : (v < 0 ? ' ' + M + ' ' : ' + ') + body;
  }
  function linText(f) { var ts = []; if (f.a) ts.push({ a: f.a, b: 0 }); if (f.b || !f.a) ts.push({ a: 0, b: f.b }); return ts.map(function (t, i) { return termText(t, i === 0); }).join(''); }
  function keyOf(f) { return f.a + ',' + f.b; }
  function isConst(f) { return !f.a; }
  function twoTerms(f) { return !!(f.a && f.b); }
  // polynomials: coefficient arrays, lowest power first
  function pOf(f) { return f.a ? [f.b, f.a] : [f.b]; }
  function pMul(p, q) { var r = []; for (var i = 0; i < p.length; i++) for (var j = 0; j < q.length; j++) r[i + j] = (r[i + j] || 0) + p[i] * q[j]; return trim(r); }
  function pAdd(p, q, s) { var r = []; for (var i = 0; i < Math.max(p.length, q.length); i++) r[i] = (p[i] || 0) + (s || 1) * (q[i] || 0); return trim(r); }
  function trim(p) { p = p.slice(); while (p.length > 1 && !p[p.length - 1]) p.pop(); for (var i = 0; i < p.length; i++) p[i] = p[i] || 0; return p.length ? p : [0]; }
  function pEval(p, t) { var v = 0; for (var i = p.length - 1; i >= 0; i--) v = v * t + p[i]; return v; }
  var SUP = ['', '', '²', '³', '⁴', '⁵', '⁶'];
  function pText(p) {
    p = trim(p); var out = [];
    for (var i = p.length - 1; i >= 0; i--) { var c = p[i]; if (!c) continue; var a = Math.abs(c), body = i === 0 ? String(a) : (a === 1 ? '' : a) + 'x' + SUP[i]; out.push(out.length ? (c < 0 ? ' ' + M + ' ' : ' + ') + body : (c < 0 ? M : '') + body); }
    return out.length ? out.join('') : '0';
  }
  function pTerms(p) { p = trim(p); var out = []; for (var i = p.length - 1; i >= 0; i--) if (p[i]) out.push({ deg: i, c: p[i] }); return out; }
  function prodPoly(fs) { return fs.reduce(function (acc, f) { return pMul(acc, pOf(f)); }, [1]); }
  function zeroOf(f) { return f.a ? -f.b / f.a + 0 : null; }
  function fracText(n, d) { if (!d) return 'undefined'; var g = gcd(n, d) || 1; n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return d === 1 ? sx(n) : sx(n) + '/' + d; }
  function numText(v) { if (Number.isInteger(v)) return sx(v); for (var d = 2; d <= 12; d++) if (Math.abs(v * d - Math.round(v * d)) < 1e-9) return fracText(Math.round(v * d), d); return String(+v.toFixed(3)); }
  // a factor list written as a product: '2(x + 3)', '(x + 1)(x − 2)', 'x(x + 1)', '−(x + 4)', '1'
  function prodText(k, fs) {
    fs.forEach(function (f) { if (isConst(f)) k *= f.b; });
    var lins = fs.filter(function (f) { return !isConst(f); }), many = lins.length + (k !== 1 && k !== -1 ? 1 : 0) > 1 || k === -1;
    if (!lins.length) return sx(k);
    var xs = lins.filter(function (f) { return f.a === 1 && !f.b; }), rest = lins.filter(function (f) { return !(f.a === 1 && !f.b); });
    var body = (xs.length ? 'x' + SUP[xs.length > 1 ? xs.length : 0] : '') + rest.map(function (f) { return many || twoTerms(f) && (xs.length || rest.length > 1) ? '(' + linText(f) + ')' : linText(f); }).join('');
    return (k === 1 ? '' : k === -1 ? M : sx(k)) + body;
  }
  // brackets round an expression only when it has a + or − outside any brackets: 'x + 3' → '(x + 3)', 'x(x + 1)' stays
  function wrap(s) { s = String(s); var d = 0; for (var i = 0; i < s.length; i++) { var ch = s[i]; if (ch === '(') d++; else if (ch === ')') d--; else if (!d && (ch === '+' || ch === M) && s[i - 1] === ' ') return '(' + s + ')'; } return s; }
  // a denominator written after '/' needs brackets for a product too: 2/(3x), 1/(x(x + 1))
  function wrapDen(d) { return /^−?\d+$/.test(d) || /^x$/.test(d) || /^\([^()]*\)$/.test(wrap(d)) && wrap(d) !== d ? wrap(d) : /^[^()]*$/.test(d) && !/\d.*x|x.*x/.test(d) ? d : '(' + d + ')'; }
  // the x for the number twin: keeps every denominator nonzero, and (if it can) every numerator factor too
  function testAt(dens, want, nums) {
    var cands = want != null ? [want] : [2, 3, 4, 5, 1, 6, -1, -2, 7], nz = function (f) { return f.a * t + f.b !== 0; }, t, i;
    if (want == null && nums) for (i = 0; i < cands.length; i++) { t = cands[i]; if (dens.every(nz) && nums.every(nz)) return t; }
    for (i = 0; i < cands.length; i++) { t = cands[i]; if (dens.every(nz)) return t; }
    return want != null ? want : 2;
  }
  function parts(list, id) {
    if (typeof list === 'string') list = [list];
    return (list || []).map(function (s, k) { var f = lin(s), ts = termsOf(s); return { id: id + k, a: f.a, b: f.b, s: ts.map(function (t, i) { return termText(t, i === 0); }).join(''), terms: ts, gone: false, pair: null, added: false }; });
  }
  function fracsOf(cfg) { return cfg.fracs || [{ num: cfg.num, den: cfg.den, expand: cfg.expand }]; }

  /* ----- cancel mode ----- */
  function cancelStart(cfg) {
    return { fracs: fracsOf(cfg).map(function (f, i) { return { num: parts(f.num, i + 'n'), den: parts(f.den, i + 'd'), exp: { n: /n/.test(f.expand || ''), d: /d/.test(f.expand || '') }, extra: 0 }; }), op: cfg.op || '×', flipped: false, pairs: 0, opp: 0 };
  }
  function cloneS(S) { return JSON.parse(JSON.stringify(S)); }
  function live(chips) { return chips.filter(function (c) { return !c.gone; }); }
  function chipAt(S, code) { var m = /^(\d)([nd])(\d+)$/.exec(code); if (!m) return null; var F = S.fracs[+m[1]]; if (!F) return null; var list = m[2] === 'n' ? F.num : F.den; return { f: +m[1], p: m[2], c: list.filter(function (c) { return c.id === code; })[0] || null, F: F, list: list }; }
  // the value of the whole expression at t as [top, bottom] integers (an expanded part counts as its chips)
  function valueAt(S, t) {
    var n = 1, d = 1;
    S.fracs.forEach(function (F, i) {
      var tn = live(F.num).reduce(function (a, c) { return a * (c.a * t + c.b); }, 1), td = live(F.den).reduce(function (a, c) { return a * (c.a * t + c.b); }, 1);
      if (S.op === '÷' && i === 1) { n *= td; d *= tn; } else { n *= tn; d *= td; }
    });
    return [n, d];
  }
  function excludedOf(cfg) {
    var S = cancelStart(cfg), z = [];
    S.fracs.forEach(function (F, i) { F.den.forEach(function (c) { var v = zeroOf(c); if (v != null) z.push(v); }); if (S.op === '÷' && i === 1) F.num.forEach(function (c) { var v = zeroOf(c); if (v != null) z.push(v); }); });
    return uniq(z);
  }
  function uniq(z) { var out = []; z.forEach(function (v) { if (out.every(function (w) { return Math.abs(w - v) > 1e-9; })) out.push(v); }); return out.sort(function (a, b) { return a - b; }); }
  // a part as text with x replaced by t: '(2 + 3)', '2·3'
  function partAt(chips, t) { var L = live(chips); if (!L.length) return '1'; return L.map(function (c) { var s = c.terms.map(function (tm, i) { var v = tm.a ? (Math.abs(tm.a) === 1 ? '' : Math.abs(tm.a) + '·') + (t < 0 ? '(' + sx(t) + ')' : t) : Math.abs(tm.b); var sg = (tm.a || tm.b) < 0; return i === 0 ? (sg ? M : '') + v : (sg ? ' ' + M + ' ' : ' + ') + v; }).join(''); return L.length > 1 && c.terms.length > 1 ? '(' + s + ')' : s; }).join('·'); }
  // what a student gets by crossing out a term: the tapped term goes, the same term on the other side of that fraction
  // goes too (or, if the other side has a number that divides it, the term alone is divided by that number)
  function termCheck(S, code, cfg) {
    var m = /^t:(\d)([nd])(\d*):(\d+)$/.exec(code); if (!m) return null;
    var fi = +m[1], F = S.fracs[fi], side = m[2], other = side === 'n' ? 'd' : 'n', ti = +m[4];
    var sideP = partPolys(F, side), otherP = partPolys(F, other), tapped;
    if (m[3] !== '') { var ci = live(side === 'n' ? F.num : F.den).map(function (c) { return c.id; }).indexOf(fi + side + m[3]); if (ci < 0) return null; var ch = live(side === 'n' ? F.num : F.den)[ci], tm = ch.terms[ti]; if (!tm) return null; tapped = { list: sideP.chips, idx: ci, deg: tm.a ? 1 : 0, c: tm.a || tm.b }; }
    else { var whole = sideP.whole, tt = pTerms(whole)[ti]; if (!tt) return null; tapped = { whole: true, deg: tt.deg, c: tt.c }; }
    function minus(p, deg, c) { var q = p.slice(); q[deg] = (q[deg] || 0) - c; return trim(q); }
    var wrongSide, wrongOther, how = 'cross out';
    if (tapped.whole) wrongSide = minus(sideP.whole, tapped.deg, tapped.c);
    else wrongSide = sideP.chips.map(function (p, i) { return i === tapped.idx ? minus(p, tapped.deg, tapped.c) : p; });
    // the same term on the other side?
    var found = false;
    if (otherP.whole) { if (otherP.whole[tapped.deg] === tapped.c) { wrongOther = minus(otherP.whole, tapped.deg, tapped.c); found = true; } }
    else otherP.chips.forEach(function (p, i) { if (!found && p[tapped.deg] === tapped.c && p.length > 1 && (p[0] && p[1])) { wrongOther = otherP.chips.map(function (q, j) { return j === i ? minus(q, tapped.deg, tapped.c) : q; }); found = true; } });
    if (!found && !otherP.whole) {
      // a number underneath that divides the term: (2x + 6)/2 read as x + 6
      otherP.chips.forEach(function (p, i) { if (!found && p.length === 1 && Math.abs(p[0]) > 1 && tapped.c % p[0] === 0) { var q = tapped.whole ? sideP.whole.slice() : sideP.chips[tapped.idx].slice(); q[tapped.deg] = tapped.c / p[0]; if (tapped.whole) wrongSide = trim(q); else wrongSide = sideP.chips.map(function (r, j) { return j === tapped.idx ? trim(q) : r; }); wrongOther = otherP.chips.map(function (r, j) { return j === i ? [1] : r; }); found = true; how = 'divide only that term by ' + p[0]; } });
    }
    if (!found) wrongOther = otherP.whole || otherP.chips;
    function val(x, t) { if (Array.isArray(x[0])) return x.reduce(function (a, p) { var v = pEval(p, t); return a * (v === 0 && pTerms(p).length === 0 ? 1 : v); }, 1); return pTerms(x).length ? pEval(x, t) : 1; }
    function fixEmpty(x) { return Array.isArray(x[0]) ? x.map(function (p) { return pTerms(p).length ? p : [1]; }) : (pTerms(x).length ? x : [1]); }
    wrongSide = fixEmpty(wrongSide); wrongOther = fixEmpty(wrongOther);
    var dens = []; S.fracs.forEach(function (G) { live(G.den).forEach(function (c) { dens.push(c); }); });
    var tries = [testAt(dens, cfg.at)].concat([2, 3, 4, 5, 1, 6, 7]);
    for (var k = 0; k < tries.length; k++) {
      var t = tries[k], rn = val(sideP.whole ? sideP.whole : sideP.chips, t), ro = val(otherP.whole ? otherP.whole : otherP.chips, t), wn = val(wrongSide, t), wo = val(wrongOther, t);
      var rN = side === 'n' ? rn : ro, rD = side === 'n' ? ro : rn, wN = side === 'n' ? wn : wo, wD = side === 'n' ? wo : wn;
      if (!rD || !wD) continue;
      if (rN * wD === wN * rD) continue;
      return { t: t, right: fracText(rN, rD), wrong: fracText(wN, wD), rawTop: partAt(F.num, t), rawBot: partAt(F.den, t), how: how };
    }
    return { t: tries[0], right: '', wrong: '', how: how };
  }
  function partPolys(F, side) {
    var exp = F.exp[side], chips = live(side === 'n' ? F.num : F.den);
    if (exp) return { whole: prodPoly(chips), chips: null };
    return { whole: null, chips: chips.map(pOf) };
  }
  function canPair(a, b) {
    if (isConst(a) && isConst(b)) return gcd(a.b, b.b) > 1 ? 'num' : null;
    if (keyOf(a) === keyOf(b)) return 'same';
    if (a.a === -b.a && a.b === -b.b) return 'opp';
    return null;
  }
  function cancelMove(S, code, cfg) {
    if (code === 'flip') {
      if (S.op !== '÷') return { ok: false, note: 'There is nothing to flip: this is not a division.' };
      var F = S.fracs[1], t = F.num; F.num = F.den; F.den = t; var e = F.exp.n; F.exp.n = F.exp.d; F.exp.d = e;
      F.num.forEach(function (c) { c.id = '1n' + c.id.slice(2); }); F.den.forEach(function (c) { c.id = '1d' + c.id.slice(2); });
      S.op = '×'; S.flipped = true;
      return { ok: true, note: 'Dividing is multiplying by the reciprocal. ' + (live(F.den).some(function (c) { return !isConst(c); }) ? 'The new bottom, ' + prodText(1, live(F.den)) + ', cannot be 0 either: its zero joins the excluded values.' : '') };
    }
    var fm = /^f:(\d)([nd])$/.exec(code);
    if (fm) { var G = S.fracs[+fm[1]]; if (!G || !G.exp[fm[2]]) return { ok: false, note: 'That part is already factored.' }; G.exp[fm[2]] = false; return { ok: true, note: 'Factored: now each bracket is one factor.' }; }
    if (/^t:/.test(code)) {
      var chk = termCheck(S, code, cfg);
      var msg = 'That is a term, not a factor: it is added, not multiplied, so it cannot be divided out on its own.';
      if (chk && chk.right) msg += ' Try x = ' + chk.t + ': the expression is ' + chk.right + ', but ' + (chk.how === 'cross out' ? 'crossing out that term gives ' : 'if you ' + chk.how + ' you get ') + chk.wrong + '.';
      return { ok: false, note: msg, check: chk };
    }
    var cm = /^c:(\w+):(\w+)$/.exec(code);
    if (!cm) return { ok: false, note: '' };
    var A = chipAt(S, cm[1]), B = chipAt(S, cm[2]);
    if (!A || !B || !A.c || !B.c || A.c.gone || B.c.gone) return { ok: false, note: 'Pick a factor that is still there.' };
    if (A.F.exp[A.p] || B.F.exp[B.p]) return { ok: false, note: 'Factor that part first: only whole factors divide out.' };
    if (A.p === B.p) return { ok: false, note: 'Pair a factor on the top with a factor on the bottom.' };
    if (A.f !== B.f && S.op === '÷') return { ok: false, note: 'This is a division. Flip the second fraction and multiply first: dividing is multiplying by the reciprocal.' };
    var N = A.p === 'n' ? A : B, D = A.p === 'n' ? B : A, how = canPair(N.c, D.c);
    if (!how) {
      var a = N.c, b = D.c;
      // pairing two different factors that share a TERM is the "cancel the x" error: refuse with a number check
      var shared = -1, onN = true;
      if (!isConst(a) && !isConst(b)) a.terms.forEach(function (t, i) { if (shared < 0 && b.terms.some(function (u) { return u.a === t.a && u.b === t.b; })) shared = i; });
      else if (isConst(b) && !isConst(a)) a.terms.forEach(function (t, i) { if (shared < 0 && !t.a && t.b === b.b) shared = i; });
      else if (isConst(a) && !isConst(b)) { onN = false; b.terms.forEach(function (t, i) { if (shared < 0 && !t.a && t.b === a.b) shared = i; }); }
      if (shared >= 0 && a.a * b.b !== a.b * b.a) {
        var tc = termCheck(S, 't:' + (onN ? a.id : b.id) + ':' + shared, cfg), tt = (onN ? a : b).terms[shared], tw = termText(tt, true);
        var why = (isConst(a) || isConst(b) ? sx(isConst(a) ? a.b : b.b) + ' matches only a term of ' : wrap(linText(a)) + ' and ' + wrap(linText(b)) + ' share the term ' + tw + ', but a term is not a factor. ') + (isConst(a) || isConst(b) ? wrap(linText(isConst(a) ? b : a)) + ', not a factor of it. ' : '');
        return { ok: false, note: why + (tc && tc.right ? 'Try x = ' + tc.t + ': the expression is ' + tc.right + ', but ' + (tc.how === 'cross out' ? 'crossing out ' + tw + ' gives ' : 'if you ' + tc.how + ' you get ') + tc.wrong + '. ' : '') + 'Only whole factors divide out.', check: tc };
      }
      if (!isConst(a) && !isConst(b) && a.a * b.b === a.b * b.a) { var big = Math.abs(a.a) > Math.abs(b.a) ? a : b, k = big.a / (big === a ? b.a : a.a); return { ok: false, note: wrap(linText(big)) + ' is ' + k + ' × ' + wrap(linText(big === a ? b : a)) + '. Take out the number first, so the brackets match.' }; }
      if (isConst(a) !== isConst(b)) { var L = isConst(a) ? b : a, C = isConst(a) ? a : b; if (L.terms && L.terms.some(function (t) { return !t.a && t.b === C.b; })) return { ok: false, note: sx(C.b) + ' is a factor of nothing in ' + wrap(linText(L)) + ': it only matches a term. Terms do not divide out.' }; return { ok: false, note: wrap(linText(L)) + ' and ' + sx(C.b) + ' share no factor.' }; }
      if (isConst(a)) return { ok: false, note: sx(a.b) + ' and ' + sx(b.b) + ' share no factor bigger than 1.' };
      return { ok: false, note: '(' + linText(a) + ') and (' + linText(b) + ') are different factors. Only the same factor on the top and the bottom divides to 1.' };
    }
    S.pairs++; var pid = S.pairs;
    N.c.gone = true; D.c.gone = true; N.c.pair = pid; D.c.pair = pid;
    if (how === 'num') {
      var g = gcd(N.c.b, D.c.b), nn = N.c.b / g, dd = D.c.b / g;
      if (nn !== 1) N.list.push({ id: N.f + 'n' + N.list.length, a: 0, b: nn, s: sx(nn), terms: [{ a: 0, b: nn }], gone: false, pair: null, added: true, from: pid });
      if (dd !== 1) D.list.push({ id: D.f + 'd' + D.list.length, a: 0, b: dd, s: sx(dd), terms: [{ a: 0, b: dd }], gone: false, pair: null, added: true, from: pid });
      if (nn === 1 && dd === 1) return { ok: true, note: sx(N.c.b) + ' ÷ ' + sx(D.c.b) + ' = 1.' };
      return { ok: true, note: 'Both are divisible by ' + g + ': ' + sx(N.c.b) + ' ÷ ' + g + ' = ' + sx(nn) + ' and ' + sx(D.c.b) + ' ÷ ' + g + ' = ' + sx(dd) + '.' };
    }
    if (how === 'opp') {
      S.opp++;
      N.list.push({ id: N.f + 'n' + N.list.length, a: 0, b: -1, s: M + '1', terms: [{ a: 0, b: -1 }], gone: false, pair: null, added: true, from: pid });
      return { ok: true, note: '(' + N.c.s + ') and (' + D.c.s + ') are opposites: ' + '(' + N.c.s + ') = ' + M + '1 × (' + D.c.s + '). They divide to ' + M + '1, not 1.' };
    }
    var empty = !live(N.list).length;
    return { ok: true, note: wrap(N.c.s) + ' ÷ ' + wrap(D.c.s) + ' = 1.' + (empty ? ' Nothing is left on the top, so the top is 1, not 0.' : '') };
  }
  function cancelResult(S) {
    var nf = [], df = [], kn = 1, kd = 1;
    S.fracs.forEach(function (F, i) {
      var top = live(F.num), bot = live(F.den); if (S.op === '÷' && i === 1) { var t = top; top = bot; bot = t; }
      top.forEach(function (c) { if (isConst(c)) kn *= c.b; else nf.push({ a: c.a, b: c.b }); });
      bot.forEach(function (c) { if (isConst(c)) kd *= c.b; else df.push({ a: c.a, b: c.b }); });
    });
    var g = gcd(kn, kd) || 1; kn /= g; kd /= g; if (kd < 0) { kn = -kn; kd = -kd; }
    var n = prodText(kn, nf), d = df.length || kd !== 1 ? prodText(kd, df) : null;
    if (d && !df.length && kn === -1 && nf.length) { /* −(x + 1)/2 */ }
    return { n: n, d: d, text: d ? wrap(n) + '/' + wrapDen(d) : n, nf: nf, df: df, kn: kn, kd: kd };
  }
  function cancelRun(cfg, ex) {
    cfg = cfg || {}; ex = ex || {};
    var S = cancelStart(cfg), S0 = cloneS(S), moves = [], refused = 0, note = null, check = null;
    (ex.moves || []).forEach(function (code) {
      var r = cancelMove(S, code, cfg);
      if (!r.ok) { refused++; note = r.note; check = r.check || null; return; }
      moves.push(code); note = r.note || null; check = null;
    });
    // simplified: nothing left to flip and no pair left to divide out (chips inside an expanded part count)
    var pairLeft = false;
    if (S.op !== '÷') {
      var tops = [], bots = [];
      S.fracs.forEach(function (F) { live(F.num).forEach(function (c) { tops.push(c); }); live(F.den).forEach(function (c) { bots.push(c); }); });
      tops.forEach(function (a) { bots.forEach(function (b) { if (canPair(a, b)) pairLeft = true; }); });
    }
    var dens = []; S0.fracs.forEach(function (F, i) { F.den.forEach(function (c) { dens.push(c); }); if (S0.op === '÷' && i === 1) F.num.forEach(function (c) { dens.push(c); }); });
    var nums = []; S0.fracs.forEach(function (F) { F.num.forEach(function (c) { nums.push(c); }); F.den.forEach(function (c) { nums.push(c); }); });
    var at = testAt(dens, cfg.at, nums), v0 = valueAt(S0, at), v1 = valueAt(S, at), res = cancelResult(S);
    return { mode: 'cancel', fracs: S.fracs, op: S.op, flipped: S.flipped, excluded: excludedOf(cfg), moves: moves, refused: refused, note: note, check: check,
      simplified: S.op !== '÷' && !pairLeft, pairs: S.pairs, opposites: S.opp, result: res, at: at, value: [fracText(v0[0], v0[1]), fracText(v1[0], v1[1])], start: S0, peeks: 0, log: [] };
  }

  /* ----- lcd mode ----- */
  function lcdStart(cfg) {
    return fracsOf(cfg).map(function (f, i) { return { num: parts(f.num, i + 'n'), den: parts(f.den, i + 'd'), mult: [], k: 1 }; });
  }
  function denInfo(F) { var c = 1, cnt = {}, fs = {}; F.den.concat(F.mult).forEach(function (d) { if (isConst(d)) c *= d.b; else { cnt[keyOf(d)] = (cnt[keyOf(d)] || 0) + 1; fs[keyOf(d)] = d; } }); return { c: c * F.k, cnt: cnt, fs: fs }; }
  function lcdOf(Fs) {
    var L = 1, cnt = {}, fs = {}, order = [];
    Fs.forEach(function (F) { var I = denInfo({ den: F.den, mult: [], k: 1 }); L = lcm(L, I.c); Object.keys(I.cnt).forEach(function (k) { if (!fs[k]) order.push(k); cnt[k] = Math.max(cnt[k] || 0, I.cnt[k]); fs[k] = I.fs[k]; }); });
    var list = []; order.forEach(function (k) { for (var i = 0; i < cnt[k]; i++) list.push(fs[k]); });
    return { k: L, cnt: cnt, fs: fs, order: order, factors: list, text: prodText(L, list) };
  }
  function lcdMove(Fs, code, LCD) {
    var m = /^m(\d):(.+)$/.exec(code); if (!m) return { ok: false, note: '' };
    var F = Fs[+m[1]]; if (!F) return { ok: false, note: '' };
    var f = lin(m[2]), I = denInfo(F);
    if (isConst(f)) {
      if (f.b === 1) return { ok: false, note: 'Multiplying by 1 changes nothing.' };
      if (LCD.k % (I.c * f.b) !== 0) return { ok: false, note: 'The number part of the common denominator is ' + LCD.k + '. ' + I.c + ' × ' + f.b + ' does not go into it.' };
      F.k *= f.b; return { ok: true, note: 'Top and bottom × ' + f.b + ': the same as multiplying by ' + f.b + '/' + f.b + ' = 1.' };
    }
    var k = keyOf(f);
    if (!LCD.cnt[k]) return { ok: false, note: wrap(linText(f)) + ' is not in either denominator, so the common denominator does not need it.' };
    if ((I.cnt[k] || 0) >= LCD.cnt[k]) return { ok: false, note: 'This denominator already has ' + wrap(linText(f)) + (LCD.cnt[k] > 1 ? ' ' + LCD.cnt[k] + ' times' : '') + '. The LCD needs each factor only as often as it appears in one denominator (a union, not a product).' };
    F.mult.push({ a: f.a, b: f.b, s: linText(f), terms: termsOf(linText(f)), id: m[1] + 'm' + F.mult.length });
    return { ok: true, note: 'Top and bottom × ' + wrap(linText(f)) + ': the same as multiplying by 1.' };
  }
  function sameDen(F, LCD) { var I = denInfo(F); if (I.c !== LCD.k) return false; var ks = Object.keys(LCD.cnt); return ks.every(function (k) { return (I.cnt[k] || 0) === LCD.cnt[k]; }) && Object.keys(I.cnt).every(function (k) { return LCD.cnt[k]; }); }
  function numPoly(F) { return pMul(prodPoly(F.num.concat(F.mult)), [F.k]); }
  function lcdRun(cfg, ex) {
    cfg = cfg || {}; ex = ex || {};
    var Fs = lcdStart(cfg), LCD = lcdOf(Fs), op = cfg.op === '-' || cfg.op === M ? M : '+', moves = [], refused = 0, note = null;
    (ex.moves || []).forEach(function (code) { var r = lcdMove(Fs, code, LCD); if (!r.ok) { refused++; note = r.note; return; } moves.push(code); note = r.note || null; });
    var same = Fs.every(function (F) { return sameDen(F, LCD); }), lines = [], numer = null, result = null;
    var dens = []; Fs.forEach(function (F) { F.den.forEach(function (c) { dens.push(c); }); });
    var excl = uniq(dens.map(zeroOf).filter(function (v) { return v != null; })), nums = []; Fs.forEach(function (F) { F.num.forEach(function (c) { nums.push(c); }); });
    var at = testAt(dens, cfg.at, nums);
    if (same) {
      var p0 = numPoly(Fs[0]), p1 = numPoly(Fs[1]), t0 = prodText(Fs[0].k, Fs[0].num.concat(Fs[0].mult)), t1 = prodText(Fs[1].k, Fs[1].num.concat(Fs[1].mult));
      numer = pAdd(p0, p1, op === M ? -1 : 1);
      var br1 = op === M && pTerms(p1).length > 1;
      lines.push({ n: t0 + ' ' + op + ' ' + (op === M ? wrap(t1) : t1), d: LCD.text, why: op === M ? 'one fraction; the whole second top is subtracted' : 'one fraction over the common denominator' });
      var l2 = pText(p0) + ' ' + op + ' ' + (br1 ? '(' + pText(p1) + ')' : pText(p1));
      if (l2 !== lines[0].n) lines.push({ n: l2, d: LCD.text, why: br1 ? 'multiply out each top; the second stays in brackets' : 'multiply out each top' });
      lines.push({ n: pText(numer), d: LCD.text, why: op === M ? 'subtract every term of the second top, then collect' : 'collect like terms' });
      var share = LCD.order.filter(function (k) { var f = LCD.fs[k]; return Math.abs(pEval(numer, -f.b / f.a)) < 1e-9; });
      result = { n: pText(numer), d: LCD.text, text: wrap(pText(numer)) + '/' + wrapDen(LCD.text), shares: share.map(function (k) { return linText(LCD.fs[k]); }) };
    }
    // the number twin: the same sum on numbers at x = at
    var vals = Fs.map(function (F) { return [pEval(prodPoly(F.num), at), pEval(prodPoly(F.den), at)]; }), scaled = Fs.map(function (F) { return [pEval(numPoly(F), at), pEval(prodPoly(F.den.concat(F.mult)), at) * F.k]; });
    var sgn = op === M ? -1 : 1, tot = [vals[0][0] * vals[1][1] + sgn * vals[1][0] * vals[0][1], vals[0][1] * vals[1][1]];
    return { mode: 'lcd', op: op, fracs: Fs, lcd: LCD, same: same, done: same, numer: numer, result: result, lines: lines, excluded: excl, at: at, twin: { vals: vals, scaled: scaled, total: fracText(tot[0], tot[1]) }, moves: moves, refused: refused, note: note, peeks: 0, log: [] };
  }

  function model(cfg, ex) { return (cfg && cfg.mode === 'lcd' ? lcdRun : cancelRun)(cfg || {}, ex); }
  model.lin = lin; model.linText = linText; model.prodText = prodText; model.pText = pText; model.pMul = pMul; model.pAdd = pAdd; model.pEval = pEval; model.prodPoly = prodPoly;
  model.fracText = fracText; model.numText = numText; model.gcd = gcd; model.lcm = lcm; model.termsOf = termsOf; model.wrap = wrap;

  /* ================= drawing (HTML strings, no DOM needed) ================= */
  function rfrac(n, d, cls) { return '<span class="rx-f' + (cls ? ' ' + cls : '') + '"><span class="rx-n">' + n + '</span><span class="rx-d">' + d + '</span></span>'; }
  function chipHTML(c, still, sel, many) {
    var br = c.terms.length > 1, inner = c.terms.map(function (t, i) { return '<span class="rx-term">' + termText(t, i === 0) + '</span>'; }).join('');
    inner = br ? '<span class="rx-br">(</span>' + inner + '<span class="rx-br">)</span>' : inner;
    var cls = 'rx-chip' + (c.gone ? ' rx-gone rx-p' + ((c.pair - 1) % 6) : '') + (c.added ? ' rx-added' : '') + (sel ? ' rx-sel' : '') + (isConst(c) ? ' rx-num' : '');
    if (still || c.gone) return '<span class="' + cls + '">' + inner + '</span>';
    return '<button type="button" class="' + cls + '" data-c="' + c.id + '" aria-label="factor ' + (br ? 'bracket ' : '') + c.s.replace(/−/g, 'minus') + '">' + inner + '</button>';
  }
  function partHTML(chips, exp, still, sel, code) {
    if (exp) {
      var p = prodPoly(live(chips)), ts = pTerms(p);
      return '<span class="rx-exp">' + ts.map(function (t, i) { var txt = (i === 0 ? (t.c < 0 ? M : '') : (t.c < 0 ? ' ' + M + ' ' : ' + ')) + (t.deg === 0 ? Math.abs(t.c) : (Math.abs(t.c) === 1 ? '' : Math.abs(t.c)) + 'x' + SUP[t.deg]); return still ? '<span class="rx-term">' + txt + '</span>' : '<button type="button" class="rx-term rx-pt" data-p="' + code + '" data-t="' + i + '">' + txt + '</button>'; }).join('') + '</span>';
    }
    var any = chips.some(function (c) { return !c.gone; });
    return chips.map(function (c) { return chipHTML(c, still, sel === c.id); }).join('<span class="rx-dot" aria-hidden="true"></span>') + (any ? '' : '<span class="rx-one">1</span>');
  }
  function exclHTML(z, fresh) { if (!z.length) return ''; return '<div class="rx-excl"><b>Excluded</b> ' + z.map(function (v) { return '<span class="rx-ex' + (fresh && fresh.indexOf(v) >= 0 ? ' rx-new' : '') + '">x ≠ ' + numText(v) + '</span>'; }).join('') + '</div>'; }
  function cancelHTML(st, cfg, o) {
    o = o || {}; var still = !!o.still, sel = o.sel || null, h = '';
    var shown = [];
    st.start.fracs.forEach(function (F) { F.den.forEach(function (c) { var v = zeroOf(c); if (v != null) shown.push(v); }); });
    var fresh = [];
    if (st.start.op === '÷' && st.flipped) st.start.fracs[1].num.forEach(function (c) { var v = zeroOf(c); if (v != null) { shown.push(v); fresh.push(v); } });
    if (cfg.excl !== false) h += exclHTML(uniq(shown), fresh);
    var row = st.fracs.map(function (F, i) { return rfrac(partHTML(F.num, F.exp.n, still, sel, i + 'n'), partHTML(F.den, F.exp.d, still, sel, i + 'd'), 'rx-big'); });
    h += '<div class="rx-row">' + row.join('<span class="rx-op">' + (st.op === '÷' ? '÷' : '×') + '</span>') + (st.simplified && !still && st.moves.length ? '<span class="rx-eq">=</span>' + (st.result.d ? rfrac(st.result.n, st.result.d, 'rx-res') : '<span class="rx-res">' + st.result.n + '</span>') : '') + '</div>';
    if (cfg.twin !== false) h += '<div class="rx-twin"><span class="rx-tw-lab">Check with x = ' + sx(st.at) + '</span><span>start ' + twinVal(st.value[0]) + '</span><span>now ' + twinVal(st.value[1]) + (st.value[0] === st.value[1] ? ' <b class="rx-ok">✓ same</b>' : '') + '</span></div>';
    return h;
  }
  function twinVal(s) { var m = /^(−?\d+)\/(\d+)$/.exec(s); return m ? rfrac(m[1], m[2], 'rx-sm') : '<b>' + s + '</b>'; }
  function lcdFracHTML(F, i, still) {
    var top = F.num.map(function (c) { return chipHTML(c, true); }).join('<span class="rx-dot"></span>') || '<span class="rx-one">1</span>', bot = F.den.map(function (c) { return chipHTML(c, true); }).join('<span class="rx-dot"></span>');
    var extra = F.mult.map(function (c) { return chipHTML(c, true); }).concat(F.k !== 1 ? ['<span class="rx-chip rx-num">' + F.k + '</span>'] : []), ex = extra.length ? '<span class="rx-mult">' + extra.join('<span class="rx-dot"></span>') + '</span>' : '';
    return rfrac(top + (ex ? '<span class="rx-dot"></span>' + ex : ''), bot + (ex ? '<span class="rx-dot"></span>' + ex : ''), 'rx-big');
  }
  function lcdHTML(st, cfg, o) {
    o = o || {}; var still = !!o.still, h = '';
    if (cfg.excl !== false) h += exclHTML(st.excluded);
    h += '<div class="rx-row">' + lcdFracHTML(st.fracs[0], 0, still) + '<span class="rx-op">' + st.op + '</span>' + lcdFracHTML(st.fracs[1], 1, still) + '</div>';
    if (!still && !st.same) {
      h += '<div class="rx-mrow">' + st.fracs.map(function (F, i) {
        var I = denInfo(F), bs = [];
        if (st.lcd.k !== 1 && I.c !== st.lcd.k) bs.push(['m' + i + ':' + st.lcd.k / I.c, '× ' + st.lcd.k / I.c]);
        st.lcd.order.forEach(function (k) { var f = st.lcd.fs[k]; bs.push(['m' + i + ':' + linText(f), '× ' + wrap(linText(f))]); });
        return '<div class="rx-mcol"><small>' + (i ? 'Second' : 'First') + ' fraction: top and bottom</small><span>' + bs.map(function (b) { return '<button type="button" class="rx-mbtn" data-m="' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</span></div>';
      }).join('') + '</div>';
    }
    // the LCD as a list of factors, ticked off when every denominator has them
    var ticks = st.lcd.factors.map(function (f, j) {
      var k = keyOf(f), nth = st.lcd.factors.slice(0, j).filter(function (g) { return keyOf(g) === k; }).length, ok = st.fracs.every(function (F) { return (denInfo(F).cnt[k] || 0) > nth; });
      return '<span class="rx-lf' + (ok ? ' rx-lfok' : '') + '">' + wrap(linText(f)) + '</span>';
    });
    if (st.lcd.k !== 1) ticks.unshift('<span class="rx-lf' + (st.fracs.every(function (F) { return denInfo(F).c === st.lcd.k; }) ? ' rx-lfok' : '') + '">' + st.lcd.k + '</span>');
    h += '<div class="rx-lcd"><b>LCD</b>' + ticks.join('') + (st.same ? '<span class="rx-ok">✓ both denominators</span>' : '') + '</div>';
    if (st.same && !o.noLines) h += '<ol class="rx-lines">' + st.lines.map(function (l, i) { return '<li' + (i === st.lines.length - 1 ? ' class="rx-cur"' : '') + '><span class="rx-eq">=</span>' + rfrac(l.n, l.d, 'rx-md') + (still ? '' : '<span class="rx-why">' + l.why + '</span>') + '</li>'; }).join('') + '</ol>';
    if (cfg.twin !== false) {
      var tw = st.twin, f0 = tw.vals[0], f1 = tw.vals[1], s0 = tw.scaled[0], s1 = tw.scaled[1];
      h += '<div class="rx-twin"><span class="rx-tw-lab">Numbers: x = ' + sx(st.at) + '</span>' + rfrac(sx(f0[0]), sx(f0[1]), 'rx-sm') + ' ' + st.op + ' ' + rfrac(sx(f1[0]), sx(f1[1]), 'rx-sm') +
        (st.same || st.moves.length ? ' = ' + rfrac(sx(s0[0]), sx(s0[1]), 'rx-sm') + ' ' + st.op + ' ' + rfrac(sx(s1[0]), sx(s1[1]), 'rx-sm') : '') + (st.same ? ' = ' + twinVal(tw.total) : '') + '</div>';
    }
    return h;
  }

  /* ================= the component ================= */
  var T = window.G23Tools = window.G23Tools || {};
  T.ratexpr = function (cfg) {
    cfg = cfg || {};
    var still = !!cfg.still, locked = still, subs = [], log = [], t0 = Date.now(), moves = (cfg.moves || []).slice(), sel = null, note = '', warn = false, check = null, lcd = cfg.mode === 'lcd';
    var root = document.createElement('div'); root.className = 'rx' + (still ? ' rx-still' : '') + (lcd ? ' rx-lcdmode' : ''); root.setAttribute('role', still ? 'img' : 'group');
    var area = document.createElement('div'); area.className = 'rx-area'; root.appendChild(area);
    var acts = null, noteN = null, live2 = null;
    if (!still) {
      acts = document.createElement('div'); acts.className = 'rx-acts'; root.appendChild(acts);
      noteN = document.createElement('div'); noteN.className = 'rx-note'; noteN.setAttribute('aria-hidden', 'true'); root.appendChild(noteN);
      live2 = document.createElement('div'); live2.className = 'rx-sr'; live2.setAttribute('aria-live', 'polite'); live2.setAttribute('role', 'status'); root.appendChild(live2);
    }
    function cur() { return model(cfg, { moves: moves }); }
    function get() { var st = cur(); st.log = log.slice(); st.note = note || null; st.check = check; return st; }
    function logIt(e) { e.ms = Date.now() - t0; log.push(e); if (log.length > 200) log.shift(); }
    function act(code) {
      if (locked) return;
      var st = model(cfg, { moves: moves.concat([code]) });
      if (st.moves.length === moves.length + 1) { moves.push(code); note = st.note || ''; warn = false; check = null; logIt({ a: 'move', m: code }); sel = null; changed(); }
      else { note = st.note || ''; warn = true; check = st.check || null; logIt({ a: 'refused', m: code }); sel = null; paint(); subs.forEach(function (f) { f(get()); }); }
    }
    function changed() { paint(); var st = get(); subs.forEach(function (f) { f(st); }); }
    function paint() {
      var st = cur();
      area.innerHTML = lcd ? lcdHTML(st, cfg, { still: still }) : cancelHTML(st, cfg, { still: still, sel: sel });
      if (still) { root.setAttribute('aria-label', describe(st)); return; }
      acts.innerHTML = '';
      function btn(txt, code, cls) { var b = document.createElement('button'); b.type = 'button'; b.className = 'rx-act ' + (cls || ''); b.textContent = txt; b.onclick = function () { act(code); }; b.disabled = locked; acts.appendChild(b); return b; }
      if (!lcd) {
        st.fracs.forEach(function (F, i) { ['n', 'd'].forEach(function (p) { if (F.exp[p]) btn('Factor the ' + (p === 'n' ? 'top' : 'bottom') + (st.fracs.length > 1 ? ' of ' + (i ? 'the second' : 'the first') : ''), 'f:' + i + p); }); });
        if (st.op === '÷') btn('Flip the second and multiply', 'flip', 'rx-flip');
      }
      var b1 = document.createElement('button'); b1.type = 'button'; b1.className = 'rx-act rx-undo'; b1.textContent = '↶ Undo'; b1.disabled = locked || !moves.length; b1.onclick = function () { if (locked || !moves.length) return; moves.pop(); note = ''; warn = false; check = null; sel = null; logIt({ a: 'undo' }); changed(); }; acts.appendChild(b1);
      acts.hidden = locked;
      var msg = note;
      if (!msg) {
        if (lcd) msg = st.same ? (st.result.shares.length ? 'The top also has the factor ' + st.result.shares.map(wrap).join(', ') + ': it can be simplified further.' : 'One fraction over the LCD. The excluded values stay.') : 'Multiply each fraction, top and bottom, by the factors its denominator is missing.';
        else msg = st.simplified ? 'Simplest form: no factor is shared by the top and the bottom. The excluded values still apply.' : sel ? 'Now tap the same factor on the other side.' : 'Tap a factor on the top, then the same factor on the bottom.';
      }
      noteN.textContent = msg; noteN.classList.toggle('rx-warn', !!note && warn);
      live2.textContent = describe(st) + ' ' + msg;
      [].forEach.call(area.querySelectorAll('button'), function (b) { b.disabled = locked; });
      root.classList.toggle('rx-done', lcd ? st.same : st.simplified);
    }
    function describe(st) { if (lcd) return 'Two fractions to ' + (st.op === '+' ? 'add' : 'subtract') + '. LCD ' + st.lcd.text + '.'; return 'Expression: ' + st.result.text.replace(/−/g, ' minus ') + '. Excluded: ' + st.excluded.map(numText).join(', ') + '.'; }
    if (!still) area.addEventListener('click', function (e) {
      if (locked) return;
      var t = e.target.closest ? e.target.closest('[data-t],[data-c],[data-m]') : null; if (!t) return;
      if (t.hasAttribute('data-m')) return act(t.getAttribute('data-m'));
      if (t.hasAttribute('data-p')) return act('t:' + t.getAttribute('data-p') + ':' + t.getAttribute('data-t'));
      if (t.hasAttribute('data-t')) t = t.closest('[data-c]');  // inside a chip, the whole chip is the factor
      if (!t || !t.hasAttribute('data-c')) return;
      var id = t.getAttribute('data-c');
      if (!sel) { sel = id; note = ''; paint(); return; }
      if (sel === id) { sel = null; paint(); return; }
      var a = sel; sel = null; act('c:' + a + ':' + id);
    });
    paint();
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) { s = s || {}; moves = model(cfg, { moves: s.moves || [] }).moves.slice(); note = ''; warn = false; check = null; sel = null; if (!still) logIt({ a: 'set' }); changed(); },
      lock: function () { locked = true; paint(); }
    };
  };
  T.ratexpr.state = model;

  /* still pictures */
  var F = window.G23Fig = window.G23Fig || {};
  F.ratexpr = function (cfg) {
    cfg = cfg || {}; var st = model(cfg, { moves: cfg.moves || [] });
    var inner = cfg.mode === 'lcd' ? lcdHTML(st, cfg, { still: true, noLines: cfg.lines === false }) : cancelHTML(st, cfg, { still: true });
    return '<div class="rx rx-still' + (cfg.mode === 'lcd' ? ' rx-lcdmode' : '') + '" role="img" aria-label="' + (cfg.label || 'Rational expression') + '"><div class="rx-area">' + inner + '</div></div>';
  };
  F.rfrac = rfrac;
})();
