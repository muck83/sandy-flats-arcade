/* Rational equations for Grade 10 (Solving rational equations, g10-rat-eq). Three linked pictures, each with a pure
   state() for g23/tools/validate.js, following curriculum/k10/MANIPULATIVES-RESEARCH.md (Grade 10 Integrated, Module C):
   1. G23Tools.rateq: the "multiply both sides by the LCD" solver. The equation is written with stacked fractions under an
      excluded-values banner that, once found, stays pinned above the work. The moves come in order, and each writes a
      justified line, as the Grade 9 algebra tiles do: find the excluded values (the banner) -> multiply EVERY term by the
      LCD (chosen from two or three; a choice that misses a factor is refused with a reason, and so is one bigger than
      needed) -> expand and simplify -> solve (linear, or a quadratic by factoring) -> keep or reject each candidate. No
      answer is accepted until every candidate has been tested against the banner: get().done is false until then, and
      each decision writes its check line ("x = 3 is in the banner (x − 3 = 0)" or "x = −2: not in the banner; both
      sides = 2/5"). Cross-multiplying is never a move: a proportion is cleared by its LCD like any other equation.
   2. G23Tools.rqgraph: y = left side and y = right side on one grid (solutions of f(x) = g(x) are the x-coordinates of
      the intersections, A-REI.11). Excluded values are drawn as what they are: a dashed asymptote where a side blows up,
      an open circle where a factor cancels (a hole), so an extraneous candidate is seen to sit on a hole or an asymptote.
      With trace: true it is a guess-and-check table: step x along and both sides are evaluated exactly (or "undefined").
   3. G23Tools.ratebar: the rate-bar model for work problems. Each worker's bar fills 1/t of the job per hour; the
      "together" bar stacks both shares, so rates add while times do not, and the symbol line under it is written live:
      "After 2 h: 2/3 + 2/6 = 1 job".
   G23Tools.rateq(cfg) -> { node, get(), set(example), lock(), onChange(fn) }
     cfg.eq: the equation, e.g. 'x/(x - 3) = 3/(x - 3) + 2', '3/x = 6/(x + 2)', '1/3 + 1/6 = 1/t' (cfg.v: the letter,
       default 'x'). Denominators are products of linear factors with integer roots, written factored or not
       ('x^2 - 4' is factored as (x − 2)(x + 2)).
     cfg.from: 'lcd' | 'expand' | 'solve' | 'check' starts part-way (the earlier moves already made).
     cfg.maxLines: lines kept in view (default 4).  cfg.still: a picture (the equation, plus the banner when
     cfg.banner is true; cfg.banner: false hides the banner in the tool).
     Moves (also the codes in an example): 'excl', 'lcd' (the right LCD), 'lcdx:i' (the i-th wrong choice: refused with a
     note), 'expand', 'solve', 'keep:<x>', 'reject:<x>' (x written as in get().keys, e.g. '3', '-2', '1/2').
     get() -> { eq, v, stage ('excl'|'lcd'|'expand'|'solve'|'check'|'done'), lines: [{ eq, why, chk?, bad?, sol? }],
       banner (null until found), bannerText, excluded, excludedText, lcd, lcdOptions, mulLine, expLine, candidates, keys,
       valid, extraneous, decisions { key: 'keep'|'reject' }, done (every candidate decided), correct, kept,
       keptExtraneous, rejectedValid, solution ('Solution: x = 2' | 'No solution' | ...), kind ('none'|'one'|'two'|'all',
       the true number of solutions), moves, refused, note, peeks, log }
   G23Tools.rqgraph(cfg) -> { node, get(), set({ x } | { xs: [...] }), lock(), onChange(fn) }
     cfg.eq, cfg.v; cfg.lo, cfg.hi, cfg.ylo, cfg.yhi (the window); cfg.trace: true adds the stepper and table (cfg.start,
     cfg.step); cfg.mark: 'solutions' (default: dots at the real intersections) | 'all' (also labels each extraneous
     candidate on its hole or asymptote) | 'none'; cfg.labels: 'x' (dots labelled "x = 2", default) | 'xy' | 'none'.
     get() -> { x, left, right (exact values as text, or 'undefined'), defined, match, rows: [{ x, left, right, match }],
       visited, peeks, log }
   G23Tools.ratebar(cfg) -> { node, get(), set({ T }), lock(), onChange(fn) }
     cfg.workers: [{ name, t }] (time each takes alone), cfg.unit ('h' | 'min'), cfg.step (default 1), cfg.max (default
     the slower worker's time), cfg.job (e.g. 'pool'), cfg.at (the time shown in a still picture).
     get() -> { T, shares: ['2/3', '1/3'], total ('1'), full (exactly one job), over, visited, peeks, log }
   G23Tools.<name>.state(cfg, example): the state get() would report, with no DOM (for g23/tools/validate.js).
   G23Fig.rateq(cfg), G23Fig.rqgraph(cfg), G23Fig.ratebar(cfg): still pictures (HTML strings; rqgraph and ratebar need
   no DOM).  G23RatEq: the core (parseEq, model, eqHtml, excluded, lcdOf, valueAt, bruteSolve, ...). */
(function () {
  'use strict';
  /* ---- rational-equation core (pure, no DOM). The same core is in g23/rateq.js, g23/modules/g10-rat-eq.js and
     g23/practice/g10-rat-eq/_kit.js, because each validator loads its file on its own. Exact fractions throughout. ---- */
  var RQ = (function () {
    var M = '−';
    function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
    function lcm(a, b) { return a && b ? Math.abs(a * b) / gcd(a, b) : Math.abs(a || b); }
    function F(n, d) { if (d === undefined) d = 1; if (d === 0) return null; if (d < 0) { n = -n; d = -d; } var g = gcd(n, d) || 1; return { n: n / g, d: d / g }; }
    function fadd(a, b) { return F(a.n * b.d + b.n * a.d, a.d * b.d); }
    function fsub(a, b) { return F(a.n * b.d - b.n * a.d, a.d * b.d); }
    function fmul(a, b) { return F(a.n * b.n, a.d * b.d); }
    function fdiv(a, b) { return b.n === 0 ? null : F(a.n * b.d, a.d * b.n); }
    function feq(a, b) { return !!a && !!b && a.n === b.n && a.d === b.d; }
    function sx(n) { return n < 0 ? M + Math.abs(n) : String(n); }
    function fstr(f) { return f == null ? 'undefined' : f.d === 1 ? sx(f.n) : sx(f.n) + '/' + f.d; }
    function fkey(f) { return f.d === 1 ? String(f.n) : f.n + '/' + f.d; }
    /* polynomials: arrays of integer coefficients, constant first */
    function ptrim(p) { p = p.slice(); while (p.length > 1 && p[p.length - 1] === 0) p.pop(); return p.length ? p : [0]; }
    function padd(a, b) { var o = []; for (var i = 0; i < Math.max(a.length, b.length); i++) o.push((a[i] || 0) + (b[i] || 0)); return ptrim(o); }
    function pscale(p, k) { return ptrim(p.map(function (c) { return c * k; })); }
    function psub(a, b) { return padd(a, pscale(b, -1)); }
    function pmul(a, b) { var o = [], i; for (i = 0; i < a.length + b.length - 1; i++) o.push(0); a.forEach(function (x, i) { b.forEach(function (y, j) { o[i + j] += x * y; }); }); return ptrim(o); }
    function pdeg(p) { return ptrim(p).length - 1; }
    function pval(p, x) { var s = 0; for (var i = p.length - 1; i >= 0; i--) s = s * x + p[i]; return s; }
    function pvalF(p, f) { var s = F(0); for (var i = p.length - 1; i >= 0; i--) s = fadd(fmul(s, f), F(p[i])); return s; }
    function sdiv(p, r) { var n = p.length - 1, out = [], carry = 0; for (var i = n; i >= 1; i--) { carry = p[i] + carry * r; out[i - 1] = carry; } return ptrim(out); }
    function factorPoly(p) {
      var roots = [], q = ptrim(p), guard = 0;
      while (pdeg(q) > 0 && guard++ < 8) { var found = null; for (var r = 0; r <= 60 && found === null; r++) { if (pval(q, r) === 0) found = r; else if (r && pval(q, -r) === 0) found = -r; } if (found === null) break; roots.push(found); q = sdiv(q, found); }
      return { c: pdeg(q) === 0 ? q[0] : null, roots: roots, ok: pdeg(q) === 0 };
    }
    /* reading an equation such as 'x/(x - 3) = 3/(x - 3) + 2' or '1/3 + 1/6 = 1/t' */
    function norm(s) { return String(s).replace(/[−–]/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/[·×*]/g, '').replace(/\s+/g, ''); }
    function parsePoly(src, v) {
      var s = norm(src), i = 0;
      function expr() { var out = [0], g = 1; if (s[i] === '-') { g = -1; i++; } else if (s[i] === '+') i++; out = padd(out, pscale(term(), g)); while (i < s.length && (s[i] === '+' || s[i] === '-')) { g = s[i] === '-' ? -1 : 1; i++; out = padd(out, pscale(term(), g)); } return out; }
      function term() { var p = factor(); while (i < s.length && (s[i] === '(' || s[i] === v || /\d/.test(s[i]))) p = pmul(p, factor()); return p; }
      function factor() {
        var p, m;
        if (s[i] === '(') { i++; p = expr(); if (s[i] !== ')') throw new Error('bad brackets in ' + src); i++; }
        else if (s[i] === v) { i++; p = [0, 1]; }
        else { m = /^\d+/.exec(s.slice(i)); if (!m) throw new Error('cannot read ' + src); i += m[0].length; p = [+m[0]]; }
        if (s[i] === '^') { i++; m = /^\d+/.exec(s.slice(i)); i += m[0].length; var q = [1]; for (var k = 0; k < +m[0]; k++) q = pmul(q, p); p = q; }
        return p;
      }
      var r = expr(); if (i !== s.length) throw new Error('cannot read ' + src); return r;
    }
    function strip(s) { if (s[0] !== '(') return s; var d = 0; for (var i = 0; i < s.length; i++) { if (s[i] === '(') d++; if (s[i] === ')') d--; if (d === 0 && i < s.length - 1) return s; } return s.slice(1, -1); }
    function pretty(s) { return s.replace(/\^2/g, '²').replace(/\^3/g, '³').replace(/([^(\s])([+-])/g, '$1 $2 ').replace(/-/g, M); }
    function splitTerms(s) {
      var out = [], depth = 0, cur = '', sg = 1;
      for (var i = 0; i < s.length; i++) {
        var c = s[i];
        if (c === '(') depth++; if (c === ')') depth--;
        if (depth === 0 && (c === '+' || c === '-')) { if (cur !== '') { out.push({ sg: sg, body: cur }); cur = ''; sg = 1; } if (c === '-') sg = -sg; continue; }
        cur += c;
      }
      if (cur) out.push({ sg: sg, body: cur });
      return out;
    }
    function parseSide(str, v) {
      return splitTerms(norm(str)).map(function (t) {
        var b = t.body, d = 0, at = -1;
        for (var i = 0; i < b.length; i++) { if (b[i] === '(') d++; else if (b[i] === ')') d--; else if (b[i] === '/' && d === 0) { at = i; break; } }
        var ns = at < 0 ? b : b.slice(0, at), ds = at < 0 ? '1' : b.slice(at + 1);
        var tm = { sg: t.sg, num: parsePoly(ns, v), den: parsePoly(ds, v), numS: pretty(strip(ns)), denS: at < 0 ? '' : pretty(strip(ds)), frac: at >= 0 };
        tm.fac = factorPoly(tm.den);
        return tm;
      });
    }
    function parseEq(str, v) { v = v || (String(str).match(/[a-z]/) || ['x'])[0]; var parts = String(str).split('='); return { v: v, src: String(str), L: parseSide(parts[0], v), R: parseSide(parts[1], v) }; }
    function wrap(s) { return / /.test(s) ? '(' + s + ')' : s; }
    function sideStr(ts) { return ts.map(function (t, i) { var body = t.frac ? wrap(t.numS) + '/' + (/^(\d+|[a-z])$/.test(t.denS) ? t.denS : '(' + t.denS + ')') : t.numS; return (i === 0 ? (t.sg < 0 ? M : '') : (t.sg < 0 ? ' ' + M + ' ' : ' + ')) + body; }).join(''); }
    function display(eq) { return sideStr(eq.L) + ' = ' + sideStr(eq.R); }
    // the equation as HTML with stacked fractions (classes rq-fr, rq-nu, rq-de, rq-op from g23/rateq.css)
    function sideHtml(ts) { return ts.map(function (t, i) { var op = i === 0 ? (t.sg < 0 ? '<span class="rq-op">' + M + '</span>' : '') : '<span class="rq-op">' + (t.sg < 0 ? M : '+') + '</span>'; return op + (t.frac ? '<span class="rq-fr"><span class="rq-nu">' + t.numS + '</span><span class="rq-de">' + t.denS + '</span></span>' : '<span class="rq-tm">' + t.numS + '</span>'); }).join(''); }
    function eqHtml(eq) { if (typeof eq === 'string') eq = parseEq(eq); return '<span class="rq-eqn">' + sideHtml(eq.L) + '<span class="rq-op rq-eqs">=</span>' + sideHtml(eq.R) + '</span>'; }
    /* formatting */
    function fmtFactor(r, v, bare) { if (r === 0) return v; var s = v + (r > 0 ? ' ' + M + ' ' : ' + ') + Math.abs(r); return bare ? s : '(' + s + ')'; }
    function pw(k) { return k === 1 ? '' : k === 2 ? '²' : k === 3 ? '³' : '^' + k; }
    function fmtProd(c, roots, v) {
      var cnt = {}, order = [];
      roots.forEach(function (r) { if (!cnt[r]) { cnt[r] = 0; order.push(r); } cnt[r]++; });
      order.sort(function (a, b) { return (a === 0 ? 0 : 1) - (b === 0 ? 0 : 1); });
      var s = order.map(function (r) { return (r === 0 ? v : fmtFactor(r, v)) + pw(cnt[r]); }).join('');
      var cs = c === 1 ? '' : c === -1 ? M : sx(c);
      return (cs + s) || (c === -1 ? M + '1' : sx(c));
    }
    function fmtPoly(p, v) {
      p = ptrim(p); var out = '';
      for (var i = p.length - 1; i >= 0; i--) { var c = p[i]; if (!c) continue; var a = Math.abs(c), body = i === 0 ? String(a) : (a === 1 ? '' : a) + v + pw(i); out += out ? (c < 0 ? ' ' + M + ' ' : ' + ') + body : (c < 0 ? M : '') + body; }
      return out || '0';
    }
    /* excluded values, values, the LCD */
    function excluded(eq) { var vals = []; eq.L.concat(eq.R).forEach(function (t) { t.fac.roots.forEach(function (r) { if (vals.indexOf(r) < 0) vals.push(r); }); }); return vals.sort(function (a, b) { return a - b; }); }
    function bannerText(vals, v) { return vals.length ? vals.map(function (r) { return v + ' ≠ ' + sx(r); }).join(', ') : 'none'; }
    function valueAt(ts, f) { var s = F(0); for (var i = 0; i < ts.length; i++) { var d = pvalF(ts[i].den, f); if (d.n === 0) return null; s = fadd(s, fmul(F(ts[i].sg), fdiv(pvalF(ts[i].num, f), d))); } return s; }
    function valueF(ts, x) { var s = 0; for (var i = 0; i < ts.length; i++) { var d = pval(ts[i].den, x); if (Math.abs(d) < 1e-12) return NaN; s += ts[i].sg * pval(ts[i].num, x) / d; } return s; }
    function bruteSolve(eq, lo, hi) { var out = []; for (var x = lo; x <= hi; x++) { var a = valueAt(eq.L, F(x)), b = valueAt(eq.R, F(x)); if (feq(a, b)) out.push(x); } return out; }
    function lcdOf(eq) {
      var c = 1, mult = {}, order = [];
      eq.L.concat(eq.R).forEach(function (t) { c = lcm(c, Math.abs(t.fac.c || 1)); var m = {}; t.fac.roots.forEach(function (r) { m[r] = (m[r] || 0) + 1; }); Object.keys(m).forEach(function (k) { var r = +k; if (!(k in mult)) order.push(r); mult[k] = Math.max(mult[k] || 0, m[k]); }); });
      var roots = []; order.forEach(function (r) { for (var k = 0; k < mult[r]; k++) roots.push(r); });
      var poly = [c]; roots.forEach(function (r) { poly = pmul(poly, [-r, 1]); });
      return { c: c, roots: roots, poly: poly, str: fmtProd(c, roots, eq.v) };
    }
    function msub(a, b) { var o = a.slice(); b.forEach(function (r) { var i = o.indexOf(r); if (i >= 0) o.splice(i, 1); }); return o; }
    // one term times the LCD, with what cancels already cancelled: { neg, body, poly }
    function piece(t, L, v) {
      var k = L.c / t.fac.c, np = pscale(t.num, k * t.sg), rem = msub(L.roots, t.fac.roots), poly = np;
      rem.forEach(function (r) { poly = pmul(poly, [-r, 1]); });
      var nz = []; np.forEach(function (c, i) { if (c) nz.push(i); });
      var coef = 1, xp = 0, par = '';
      if (nz.length === 1) { coef = np[nz[0]]; xp = nz[0]; }
      else if (!nz.length) coef = 0;
      else { var g = np.reduce(function (s, c) { return gcd(s, c); }, 0) * (np[np.length - 1] < 0 ? -1 : 1); coef = g; par = fmtPoly(np.map(function (c) { return c / g; }), v); }
      var others = rem.filter(function (r) { return r !== 0; }); xp += rem.length - others.length;
      var xs = xp ? v + pw(xp) : '', fs = others.length ? fmtProd(1, others, v) : '', a = Math.abs(coef), body;
      if (coef === 0) body = '0';
      else { var cs = a === 1 && (xs || par || fs) ? '' : String(a); body = cs + xs + (par ? (cs || xs || fs ? '(' + par + ')' : par) : '') + fs; }
      return { neg: coef < 0, body: body, poly: poly };
    }
    function joinPieces(ps) { return ps.map(function (p, i) { return (i === 0 ? (p.neg ? M : '') : (p.neg ? ' ' + M + ' ' : ' + ')) + p.body; }).join(''); }
    function sumPoly(ps) { return ps.reduce(function (s, p) { return padd(s, p.poly); }, [0]); }
    // the polynomial equation Lp = Rp, solved with a justified line for each step
    function solveP(Lp, Rp, v, prev) {
      var P = psub(Lp, Rp), d = pdeg(P), lines = [], cands = [], kind = null;
      if (d <= 0) {
        var s0 = sx(Lp[0] || 0) + ' = ' + sx(Rp[0] || 0);
        if (P[0] === 0) { kind = 'all'; lines.push({ eq: s0, why: 'the ' + v + ' terms cancel and this is always true' }); }
        else { kind = 'none'; lines.push({ eq: s0, why: 'the ' + v + ' terms cancel and this is false: no candidates' }); }
        return { lines: lines, cands: cands, kind: kind };
      }
      if (d === 1) {
        var a = P[1], b = P[0], l1 = a > 0 ? fmtPoly([0, a], v) + ' = ' + sx(-b) : sx(b) + ' = ' + fmtPoly([0, -a], v);
        if (l1 !== prev) lines.push({ eq: l1, why: a > 0 ? 'collect the ' + v + ' terms on one side and the numbers on the other' : 'collect the ' + v + ' terms on the right, where there are more of them' });
        if (Math.abs(a) !== 1 || a < 0) lines.push({ eq: v + ' = ' + fstr(F(-b, a)), why: Math.abs(a) === 1 ? 'the same equation, written the other way round' : 'divide both sides by ' + Math.abs(a) });
        return { lines: lines, cands: [F(-b, a)], kind: 'one' };
      }
      if (d === 2) {
        var why0 = 'bring every term to one side';
        if (P[2] < 0) { P = pscale(P, -1); }
        lines.push({ eq: fmtPoly(P, v) + ' = 0', why: why0 });
        var A = P[2], roots = [];
        for (var q = 1; q <= Math.abs(A) && roots.length < 2; q++) for (var n = -60 * q; n <= 60 * q && roots.length < 2; n++) { var f = F(n, q); if (pvalF(P, f).n === 0 && !roots.some(function (r) { return feq(r, f); })) roots.push(f); }
        if (roots.length === 1) { var other = fsub(F(-P[1], A), roots[0]); if (!feq(other, roots[0])) roots.push(other); }
        if (!roots.length) { lines.push({ eq: 'no real ' + v, why: 'the quadratic has no real roots' }); return { lines: lines, cands: [], kind: 'none' }; }
        roots.sort(function (r, s) { return (r.n === 0 ? -1e9 : -r.n / r.d) - (s.n === 0 ? -1e9 : -s.n / s.d); });
        var ints = roots.every(function (r) { return r.d === 1; });
        if (ints) lines.push({ eq: (A !== 1 ? sx(A) : '') + (roots.length === 1 ? fmtFactor(roots[0].n, v) + '²' : fmtFactor(roots[0].n, v) + fmtFactor(roots[1].n, v)) + ' = 0', why: 'factor' });
        lines.push({ eq: roots.map(function (r) { return v + ' = ' + fstr(r); }).join(' or '), why: roots.length === 1 ? 'the repeated factor must be 0' : ints ? 'zero product: one of the factors must be 0' : 'solve the quadratic' });
        return { lines: lines, cands: roots, kind: 'quad' };
      }
      lines.push({ eq: fmtPoly(P, v) + ' = 0', why: 'degree ' + d + ': not covered here' });
      return { lines: lines, cands: [], kind: 'none' };
    }
    function lcdOptions(eq, L) {
      var v = eq.v, opts = [{ s: L.str, ok: true }];
      var pc = 1, pr = []; eq.L.concat(eq.R).forEach(function (t) { if (!t.frac) return; pc *= Math.abs(t.fac.c || 1); pr = pr.concat(t.fac.roots); });
      var ps = fmtProd(pc, pr, v);
      if (ps !== L.str) opts.push({ s: ps, ok: false, note: 'That clears the fractions too, but it is bigger than it needs to be, so there is more to expand. Use each factor once, at its highest power.' });
      var distinct = []; L.roots.forEach(function (r) { if (distinct.indexOf(r) < 0) distinct.push(r); });
      if (distinct.length > 1 || (distinct.length && L.c > 1)) {
        var drop = distinct[distinct.length - 1], ms = fmtProd(L.c, L.roots.filter(function (r) { return r !== drop; }), v);
        if (opts.every(function (o) { return o.s !== ms; })) opts.push({ s: ms, ok: false, note: fmtFactor(drop, v, true) + ' would still be in a denominator: the LCD must contain every factor of every denominator.' });
      }
      if (opts.length < 2 && !L.roots.length) { var big = sx(L.c * 2); opts.push({ s: big, ok: false, note: 'That clears the fractions too, but the numbers get bigger than they need to be. The LCD is the smallest number every denominator divides into.' }); }
      if (opts.length < 2) { var sq = fmtProd(L.c, L.roots.concat(L.roots), v); opts.push({ s: sq, ok: false, note: 'That clears the fractions too, but it gives a higher power than needed. The LCD uses each factor once.' }); }
      return opts;
    }
    function hash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000003; return h; }
    /* the step-by-step solver: moves 'excl', 'lcd' (or a wrong choice 'lcdx:i'), 'expand', 'solve', 'keep:<x>', 'reject:<x>' */
    function model(cfg, ex) {
      cfg = cfg || {}; ex = ex || {};
      var eq = parseEq(cfg.eq, cfg.v), v = eq.v, EX = excluded(eq), L = lcdOf(eq), opts = lcdOptions(eq, L);
      var at = hash(eq.src) % opts.length, shown = opts.slice(1); shown.splice(at, 0, opts[0]);
      var mL = eq.L.map(function (t) { return piece(t, L, v); }), mR = eq.R.map(function (t) { return piece(t, L, v); });
      var mulStr = joinPieces(mL) + ' = ' + joinPieces(mR), Lp = sumPoly(mL), Rp = sumPoly(mR), expStr = fmtPoly(Lp, v) + ' = ' + fmtPoly(Rp, v);
      var sol = solveP(Lp, Rp, v, expStr === mulStr ? mulStr : expStr);
      var cands = sol.cands.map(function (f) {
        var isEx = f.d === 1 && EX.indexOf(f.n) >= 0, lv = isEx ? null : valueAt(eq.L, f), rv = isEx ? null : valueAt(eq.R, f);
        return { f: f, key: fkey(f), s: fstr(f), ex: isEx, ok: !isEx && feq(lv, rv), lv: lv, rv: rv };
      });
      var pre = { lcd: ['excl'], expand: ['excl', 'lcd'], solve: ['excl', 'lcd', 'expand'], check: ['excl', 'lcd', 'expand', 'solve'] }[cfg.from] || [];
      var S = { stage: 'excl', base: [{ eq: display(eq), why: '' }], banner: null, dec: {}, moves: [], refused: 0, note: null };
      function one(code) {
        var st = S.stage, c = String(code), k = c.indexOf(':'), op = k < 0 ? c : c.slice(0, k), arg = k < 0 ? null : c.slice(k + 1);
        if (op === 'excl') { if (st !== 'excl') return 'The excluded values are already in the banner.'; S.banner = EX.slice(); S.stage = 'lcd'; return null; }
        if (op === 'lcd' || op === 'lcdx') {
          if (st === 'excl') return 'Find the excluded values first: they go in the banner before any multiplying.';
          if (st !== 'lcd') return 'The fractions are already cleared.';
          if (op === 'lcdx') { var o = opts.slice(1)[+arg]; return o ? o.note : 'Choose the LCD.'; }
          S.base.push({ eq: mulStr, why: 'multiply every term by ' + L.str }); S.stage = 'expand'; return null;
        }
        if (op === 'expand') { if (st !== 'expand') return st === 'excl' || st === 'lcd' ? 'Clear the fractions first: multiply every term by the LCD.' : 'That is already done.'; if (expStr !== mulStr) S.base.push({ eq: expStr, why: 'expand and simplify each side' }); S.stage = 'solve'; return null; }
        if (op === 'solve') { if (st !== 'solve') return st === 'expand' ? 'Expand and simplify first.' : st === 'check' || st === 'done' ? 'Already solved: now check each candidate against the banner.' : 'Clear the fractions first: multiply every term by the LCD.'; sol.lines.forEach(function (l) { S.base.push(l); }); S.stage = cands.length ? 'check' : 'done'; return null; }
        if (op === 'keep' || op === 'reject') {
          if (st !== 'check' && st !== 'done') return 'Solve first, then check each candidate against the banner.';
          var cd = cands.filter(function (x) { return x.key === String(arg).replace(/−/g, '-'); })[0]; if (!cd) return 'That is not one of the candidates.';
          S.dec[cd.key] = op; S.stage = cands.every(function (x) { return S.dec[x.key]; }) ? 'done' : 'check'; return null;
        }
        return 'That move is not available.';
      }
      pre.forEach(function (c) { one(c); });
      (ex.moves || []).forEach(function (c) { var n = one(c); if (n) { S.refused++; S.note = n; } else { S.note = null; S.moves.push(c); } });
      var lines = S.base.slice();
      cands.forEach(function (cd) {
        var d = S.dec[cd.key]; if (!d) return;
        var t = cd.ex ? v + ' = ' + cd.s + ' is in the banner (' + (cd.f.n === 0 ? 'a denominator is 0' : fmtFactor(cd.f.n, v, true) + ' = 0') + ')' : v + ' = ' + cd.s + ': not in the banner; both sides = ' + fstr(cd.lv);
        lines.push({ eq: t, why: d === 'keep' ? 'keep' : 'reject', chk: true, bad: (d === 'keep') !== cd.ok });
      });
      var done = S.stage === 'done', kept = cands.filter(function (cd) { return S.dec[cd.key] === 'keep'; });
      var valid = cands.filter(function (cd) { return cd.ok; }), extra = cands.filter(function (cd) { return cd.ex; });
      var solution = null;
      if (done) { solution = sol.kind === 'all' ? 'Every ' + v + ' except the excluded values' : kept.length ? (kept.length === 1 ? 'Solution: ' : 'Solutions: ') + kept.map(function (cd) { return v + ' = ' + cd.s; }).join(' or ') : 'No solution'; lines.push({ eq: solution, why: '', sol: true }); }
      return {
        eq: display(eq), src: eq.src, v: v, stage: S.stage, lines: lines, banner: S.banner, bannerText: S.banner ? bannerText(S.banner, v) : null, excluded: EX, excludedText: bannerText(EX, v),
        lcd: L.str, lcdOptions: shown.map(function (o) { return o.s; }), lcdAt: at, mulLine: mulStr, expLine: expStr, solveLines: sol.lines,
        candidates: cands.map(function (cd) { return cd.s; }), keys: cands.map(function (cd) { return cd.key; }), valid: valid.map(function (cd) { return cd.s; }), extraneous: extra.map(function (cd) { return cd.s; }),
        decisions: JSON.parse(JSON.stringify(S.dec)), done: done, correct: done && cands.every(function (cd) { return (S.dec[cd.key] === 'keep') === cd.ok; }),
        kept: kept.map(function (cd) { return cd.s; }), keptExtraneous: kept.some(function (cd) { return cd.ex; }), rejectedValid: cands.some(function (cd) { return cd.ok && S.dec[cd.key] === 'reject'; }),
        solution: solution, kind: sol.kind === 'all' ? 'all' : valid.length === 0 ? 'none' : valid.length === 1 ? 'one' : 'two', moves: S.moves, refused: S.refused, note: S.note, peeks: 0, log: []
      };
    }
    return { M: M, gcd: gcd, lcm: lcm, F: F, fadd: fadd, fsub: fsub, fmul: fmul, fdiv: fdiv, feq: feq, sx: sx, fstr: fstr, fkey: fkey, ptrim: ptrim, padd: padd, psub: psub, pmul: pmul, pscale: pscale, pdeg: pdeg, pval: pval, pvalF: pvalF,
      parsePoly: parsePoly, parseEq: parseEq, display: display, sideStr: sideStr, eqHtml: eqHtml, sideHtml: sideHtml, fmtFactor: fmtFactor, fmtProd: fmtProd, fmtPoly: fmtPoly, excluded: excluded, bannerText: bannerText,
      valueAt: valueAt, valueF: valueF, bruteSolve: bruteSolve, lcdOf: lcdOf, lcdOptions: lcdOptions, piece: piece, joinPieces: joinPieces, sumPoly: sumPoly, solveP: solveP, model: model };
  })();

  var M = RQ.M, F = RQ.F;
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  // display HTML for a line of plain text: its fractions (5/3, 2/(x + 1)) drawn stacked by G23Frac (engine.js or practice.js)
  function fracH(s) { var Fr = window.G23Frac; return Fr && Fr.auto ? Fr.text(Fr.auto(String(s))) : esc(s); }
  var T = window.G23Tools = window.G23Tools || {}, FG = window.G23Fig = window.G23Fig || {};
  window.G23RatEq = RQ;

  /* ================= 1. the LCD solver ================= */
  function bannerHtml(st, found) {
    if (!found) return '<span class="rq-banlab">Excluded values</span><span class="rq-banval rq-banwait">not found yet</span>';
    return '<span class="rq-banlab">Excluded</span><span class="rq-banval">' + (st.excluded.length ? esc(st.excludedText) : 'none (no ' + st.v + ' in a denominator)') + '</span>';
  }
  T.rateq = function (cfg) {
    cfg = cfg || {};
    var still = !!cfg.still, locked = still, subs = [], log = [], t0 = Date.now(), moves = [], note = '';
    var maxLines = cfg.maxLines || 4;
    function cur() { return RQ.model(cfg, { moves: moves }); }
    function get() { var st = cur(); st.log = log.slice(); st.note = note || null; return st; }
    var st0 = cur();
    var root = el('div', { 'class': 'rq' + (still ? ' rq-still' : ''), role: still ? 'img' : 'group', 'aria-label': (still ? 'Equation: ' : 'Rational equation solver: ') + st0.eq });
    var ban = el('div', { 'class': 'rq-ban', 'aria-live': 'polite' }), eqn = el('div', { 'class': 'rq-eqbig', html: RQ.eqHtml(RQ.parseEq(cfg.eq, cfg.v)) });
    if (cfg.banner !== false && (!still || cfg.banner)) root.appendChild(ban);
    root.appendChild(eqn);
    if (still) { ban.innerHTML = bannerHtml(st0, true); return { node: root, get: get, set: function () { }, lock: function () { }, onChange: function () { } }; }
    var strip = el('ol', { 'class': 'rq-lines', 'aria-label': 'The working so far' }), cands = el('div', { 'class': 'rq-cands' }), noteN = el('div', { 'class': 'rq-note' }), live = el('div', { 'class': 'rq-sr', 'aria-live': 'polite', role: 'status' });
    var acts = el('div', { 'class': 'rq-moves' });
    root.appendChild(strip); root.appendChild(cands); root.appendChild(noteN); root.appendChild(live); root.appendChild(acts);
    function logIt(e) { e.ms = Date.now() - t0; log.push(e); if (log.length > 200) log.shift(); }
    function act(code) {
      if (locked) return;
      var st = RQ.model(cfg, { moves: moves.concat([code]) });
      if (st.refused) { note = st.note; logIt({ a: 'refused', m: code }); paint(); return; }
      // a changed decision replaces the earlier one for that candidate
      var k = code.indexOf(':'); if (/^(keep|reject):/.test(code)) moves = moves.filter(function (m) { return !(/^(keep|reject):/.test(m) && m.slice(m.indexOf(':') + 1) === code.slice(k + 1)); });
      moves.push(code); note = ''; logIt({ a: 'move', m: code }); changed();
    }
    function undo() { if (locked || !moves.length) return; moves.pop(); note = ''; logIt({ a: 'undo' }); changed(); }
    function reset() { if (locked || !moves.length) return; moves = []; note = ''; logIt({ a: 'reset' }); changed(); }
    function changed() { paint(); var st = get(); subs.forEach(function (f) { f(st); }); }
    function btn(txt, code, cls, aria) { return el('button', { type: 'button', 'class': 'rq-btn ' + (cls || ''), 'aria-label': aria || null, onclick: function () { act(code); } }, [txt]); }
    function paint() {
      var st = cur();
      ban.innerHTML = bannerHtml(st, !!st.banner); ban.classList.toggle('rq-banon', !!st.banner);
      strip.innerHTML = '';
      var L = st.lines.slice(1), shownL = L.slice(-maxLines), off = L.length - shownL.length;
      shownL.forEach(function (l, i) {
        var why = l.chk ? (l.bad ? (l.why === 'keep' ? 'kept: but look again' : 'rejected: but look again') : l.why === 'keep' ? 'keep ✓' : 'reject ✗') : l.why;
        strip.appendChild(el('li', { 'class': 'rq-li' + (i === shownL.length - 1 ? ' rq-cur' : '') + (l.chk ? ' rq-chk' : '') + (l.bad ? ' rq-bad' : '') + (l.sol ? ' rq-sol' : ''), value: String(i + off + 1) }, [el('span', { 'class': 'rq-eqn2', html: fracH(l.eq) }), why ? el('span', { 'class': 'rq-why', text: why }) : null]));
      });
      cands.innerHTML = '';
      if (st.stage === 'check' || st.stage === 'done') st.keys.forEach(function (key, i) {
        var d = st.decisions[key], s = st.candidates[i];
        cands.appendChild(el('div', { 'class': 'rq-cand' }, [el('b', { html: fracH(st.v + ' = ' + s) }),
          el('button', { type: 'button', 'class': 'rq-btn rq-keep' + (d === 'keep' ? ' on' : ''), 'aria-pressed': d === 'keep' ? 'true' : 'false', disabled: locked, onclick: function () { act('keep:' + key); } }, ['Keep']),
          el('button', { type: 'button', 'class': 'rq-btn rq-rej' + (d === 'reject' ? ' on' : ''), 'aria-pressed': d === 'reject' ? 'true' : 'false', disabled: locked, onclick: function () { act('reject:' + key); } }, ['Reject'])]));
      });
      acts.innerHTML = '';
      var row = el('div', { 'class': 'rq-row' });
      if (st.stage === 'excl') row.appendChild(btn('Find the excluded values', 'excl', 'rq-main'));
      else if (st.stage === 'lcd') {
        row.appendChild(el('span', { 'class': 'rq-rowlab', text: 'Multiply every term by' }));
        var wrong = 0; st.lcdOptions.forEach(function (s, i) { row.appendChild(btn(s, i === st.lcdAt ? 'lcd' : 'lcdx:' + (wrong++), 'rq-lcd', 'multiply every term by ' + s)); });
      } else if (st.stage === 'expand') row.appendChild(btn('Expand and simplify', 'expand', 'rq-main'));
      else if (st.stage === 'solve') row.appendChild(btn('Solve', 'solve', 'rq-main'));
      if (row.children.length) acts.appendChild(row);
      var row2 = el('div', { 'class': 'rq-row rq-row2' });
      row2.appendChild(el('button', { type: 'button', 'class': 'rq-btn rq-undo', 'aria-label': 'Undo the last move', disabled: locked || !moves.length, onclick: undo }, ['↶ Undo']));
      row2.appendChild(el('button', { type: 'button', 'class': 'rq-btn rq-undo', 'aria-label': 'Start again', disabled: locked || !moves.length, onclick: reset }, ['⟲ Again']));
      acts.appendChild(row2);
      var msg = note;
      if (!msg) msg = { excl: 'First: which values of ' + st.v + ' make a denominator 0? They can never be solutions.', lcd: 'Choose the LCD: it clears every denominator at once.', expand: 'The fractions are gone. Expand the brackets.', solve: 'Now solve the new equation.', check: 'Test each candidate against the banner: keep it or reject it.', done: st.solution }[st.stage];
      noteN.innerHTML = fracH(msg == null ? '' : msg); noteN.classList.toggle('rq-warn', !!note);
      live.textContent = msg;
      acts.hidden = locked; root.classList.toggle('rq-done', st.done && !locked ? true : st.done);
    }
    paint();
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) { s = s || {}; var st = RQ.model(cfg, { moves: s.moves || [] }); moves = st.moves.slice(); note = ''; logIt({ a: 'set' }); changed(); },
      lock: function () { locked = true; paint(); }
    };
  };
  T.rateq.state = function (cfg, ex) { return RQ.model(cfg, ex); };
  FG.rateq = function (cfg) { var c = {}; for (var k in cfg) c[k] = cfg[k]; c.still = true; if (c.banner == null) c.banner = false; return T.rateq(c).node.outerHTML; };

  /* ================= 2. the intersection graph (and guess-and-check table) ================= */
  var COLS = { L: '#1F6FB2', R: '#C2571A' };
  function gview(cfg) {
    var eq = RQ.parseEq(cfg.eq, cfg.v), lo = cfg.lo != null ? cfg.lo : -6, hi = cfg.hi != null ? cfg.hi : 6, ylo = cfg.ylo != null ? cfg.ylo : -6, yhi = cfg.yhi != null ? cfg.yhi : 6;
    var st = RQ.model({ eq: cfg.eq, v: cfg.v }, { moves: ['excl', 'lcd', 'expand', 'solve'] });
    return { eq: eq, lo: lo, hi: hi, ylo: ylo, yhi: yhi, st: st };
  }
  function vstr(ts, x) { var f = RQ.valueAt(ts, F(x)); return f ? RQ.fstr(f) : 'undefined'; }
  function graphState(cfg, ex) {
    cfg = cfg || {}; ex = ex || {};
    var G = gview(cfg), xs = ex.xs ? ex.xs.slice() : [ex.x != null ? ex.x : cfg.start != null ? cfg.start : G.lo];
    var rows = xs.map(function (x) { var a = RQ.valueAt(G.eq.L, F(x)), b = RQ.valueAt(G.eq.R, F(x)); return { x: x, left: a ? RQ.fstr(a) : 'undefined', right: b ? RQ.fstr(b) : 'undefined', match: RQ.feq(a, b) }; });
    var last = rows[rows.length - 1];
    return { x: last.x, left: last.left, right: last.right, defined: last.left !== 'undefined' && last.right !== 'undefined', match: last.match, rows: rows, visited: xs, peeks: 0, log: [] };
  }
  function graphSvg(cfg, traceX) {
    var G = gview(cfg), eq = G.eq, v = eq.v, W = cfg.W || 360, H = cfg.H || 236, pl = 26, pr = 8, pt = 8, pb = 20;
    var X = function (x) { return pl + (x - G.lo) / (G.hi - G.lo) * (W - pl - pr); }, Y = function (y) { return pt + (G.yhi - y) / (G.yhi - G.ylo) * (H - pt - pb); };
    var id = 'rqc' + Math.floor(Math.random() * 1e9), out = [];
    out.push('<svg class="rqg-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc('Graphs of y = ' + RQ.sideStr(eq.L) + ' and y = ' + RQ.sideStr(eq.R)) + '"><defs><clipPath id="' + id + '"><rect x="' + pl + '" y="' + pt + '" width="' + (W - pl - pr) + '" height="' + (H - pt - pb) + '"/></clipPath></defs>');
    out.push('<rect x="' + pl + '" y="' + pt + '" width="' + (W - pl - pr) + '" height="' + (H - pt - pb) + '" class="rqg-bg"/>');
    var span = G.hi - G.lo, tk = span <= 12 ? 1 : span <= 24 ? 2 : 5, yspan = G.yhi - G.ylo, ytk = yspan <= 12 ? 1 : yspan <= 24 ? 2 : yspan <= 60 ? 5 : 10, i;
    for (i = Math.ceil(G.lo / tk) * tk; i <= G.hi; i += tk) out.push('<line class="rqg-grid" x1="' + X(i) + '" x2="' + X(i) + '" y1="' + pt + '" y2="' + (H - pb) + '"/>' + (i % (tk * 2) === 0 || span <= 8 ? '<text class="rqg-tick" x="' + X(i) + '" y="' + (H - 6) + '" text-anchor="middle">' + RQ.sx(i) + '</text>' : ''));
    for (i = Math.ceil(G.ylo / ytk) * ytk; i <= G.yhi; i += ytk) out.push('<line class="rqg-grid" y1="' + Y(i) + '" y2="' + Y(i) + '" x1="' + pl + '" x2="' + (W - pr) + '"/>' + (i % (ytk * 2) === 0 && i !== 0 ? '<text class="rqg-tick" x="' + (pl - 3) + '" y="' + (Y(i) + 4) + '" text-anchor="end">' + RQ.sx(i) + '</text>' : ''));
    if (G.lo <= 0 && G.hi >= 0) out.push('<line class="rqg-axis" x1="' + X(0) + '" x2="' + X(0) + '" y1="' + pt + '" y2="' + (H - pb) + '"/>');
    if (G.ylo <= 0 && G.yhi >= 0) out.push('<line class="rqg-axis" y1="' + Y(0) + '" y2="' + Y(0) + '" x1="' + pl + '" x2="' + (W - pr) + '"/>');
    out.push('<g clip-path="url(#' + id + ')">');
    var marks = [];
    G.st.excluded.forEach(function (r) {
      if (r <= G.lo || r >= G.hi) return;
      var asym = false;
      ['L', 'R'].forEach(function (sd) {
        var ts = eq[sd]; if (!ts.some(function (t) { return t.fac.roots.indexOf(r) >= 0; })) return;
        var a = RQ.valueF(ts, r - 1e-6), b = RQ.valueF(ts, r + 1e-6);
        if (isFinite(a) && isFinite(b) && Math.abs(a - b) < 1e-3 && Math.abs(a) < 1e5) marks.push('<circle class="rqg-hole" cx="' + X(r) + '" cy="' + Y(a) + '" r="5" stroke="' + COLS[sd] + '"/>');
        else asym = true;
      });
      if (asym) out.push('<line class="rqg-asym" x1="' + X(r) + '" x2="' + X(r) + '" y1="' + pt + '" y2="' + (H - pb) + '"/>');
    });
    ['L', 'R'].forEach(function (sd) {
      var ts = eq[sd], N = 480, d = '', pen = false, prevDen = null, cl = function (y) { return Math.max(G.ylo - yspan, Math.min(G.yhi + yspan, y)); };
      for (var k = 0; k <= N; k++) {
        var x = G.lo + (G.hi - G.lo) * k / N, y = RQ.valueF(ts, x), den = ts.map(function (t) { return Math.sign(RQ.pval(t.den, x)); }).join();
        if (!isFinite(y) || (prevDen !== null && den !== prevDen)) { pen = false; prevDen = den; if (!isFinite(y)) continue; }
        d += (pen ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(cl(y)).toFixed(1); pen = true; prevDen = den;
      }
      out.push('<path class="rqg-curve" d="' + d + '" stroke="' + COLS[sd] + '"/>');
    });
    out.push(marks.join(''));
    var mark = cfg.mark || 'solutions', lab = cfg.labels || 'x';
    if (mark !== 'none') G.st.candidates.forEach(function (s, i) {
      var key = G.st.keys[i], parts = key.split('/'), x = parts.length > 1 ? +parts[0] / +parts[1] : +key, f = parts.length > 1 ? F(+parts[0], +parts[1]) : F(+key);
      if (x <= G.lo || x >= G.hi) return;
      if (G.st.valid.indexOf(s) >= 0) {
        var y = RQ.valueAt(eq.L, f), yy = y.n / y.d;
        if (yy < G.ylo || yy > G.yhi) return;
        out.push('<circle class="rqg-dot" cx="' + X(x) + '" cy="' + Y(yy) + '" r="5.5"/>');
        if (lab !== 'none') out.push('<text class="rqg-lab" x="' + (X(x) + (X(x) > W - 80 ? -8 : 8)) + '" y="' + (Y(yy) - 8) + '" text-anchor="' + (X(x) > W - 80 ? 'end' : 'start') + '">' + esc(lab === 'xy' ? '(' + s + ', ' + RQ.fstr(y) + ')' : v + ' = ' + s) + '</text>');
      } else if (mark === 'all') out.push('<text class="rqg-lab rqg-ex" x="' + (X(x) + 5) + '" y="' + (pt + 14) + '">' + esc(v + ' = ' + s + ': not allowed') + '</text>');
    });
    if (traceX != null) {
      out.push('<line class="rqg-trace" x1="' + X(traceX) + '" x2="' + X(traceX) + '" y1="' + pt + '" y2="' + (H - pb) + '"/>');
      ['L', 'R'].forEach(function (sd) { var y = RQ.valueF(eq[sd], traceX); if (isFinite(y) && y >= G.ylo && y <= G.yhi) out.push('<circle class="rqg-tdot" cx="' + X(traceX) + '" cy="' + Y(y) + '" r="4.5" fill="' + COLS[sd] + '"/>'); });
    }
    out.push('</g></svg>');
    return out.join('');
  }
  function legendHtml(cfg) { var eq = RQ.parseEq(cfg.eq, cfg.v); return '<div class="rqg-leg"><span class="rqg-key" style="--c:' + COLS.L + '"><i></i>y =&nbsp;' + RQ.sideHtml(eq.L) + '</span><span class="rqg-key" style="--c:' + COLS.R + '"><i></i>y =&nbsp;' + RQ.sideHtml(eq.R) + '</span></div>'; }
  FG.rqgraph = function (cfg) { return '<div class="rqg rqg-still">' + graphSvg(cfg || {}, null) + legendHtml(cfg || {}) + '</div>'; };
  T.rqgraph = function (cfg) {
    cfg = cfg || {};
    var still = !!cfg.still || !cfg.trace, locked = !!cfg.still, subs = [], log = [], t0 = Date.now(), G = gview(cfg), step = cfg.step || 1;
    var xs = [cfg.start != null ? cfg.start : G.lo];
    var root = el('div', { 'class': 'rqg' + (still ? ' rqg-still' : ''), role: still ? 'img' : 'group', 'aria-label': 'Graph of both sides' });
    var pic = el('div', { 'class': 'rqg-pic' }); root.appendChild(pic); root.appendChild(el('div', { html: legendHtml(cfg) }));
    function get() { var s = graphState(cfg, { xs: xs }); s.log = log.slice(); return s; }
    if (still) { pic.innerHTML = graphSvg(cfg, null); return { node: root, get: get, set: function () { }, lock: function () { }, onChange: function () { } }; }
    var ctl = el('div', { 'class': 'rqg-ctl' }), xv = el('b', { 'class': 'rqg-x' }), tbl = el('table', { 'class': 'rqg-tbl' }), live = el('div', { 'class': 'rq-sr', 'aria-live': 'polite' });
    var lb = el('button', { type: 'button', 'class': 'rq-btn', 'aria-label': 'Smaller ' + G.eq.v, onclick: function () { go(-step); } }, ['◀']), rb = el('button', { type: 'button', 'class': 'rq-btn', 'aria-label': 'Bigger ' + G.eq.v, onclick: function () { go(step); } }, ['▶']);
    ctl.appendChild(lb); ctl.appendChild(xv); ctl.appendChild(rb); root.appendChild(ctl); root.appendChild(tbl); root.appendChild(live);
    function go(d) { if (locked) return; var x = xs[xs.length - 1] + d; if (x < G.lo || x > G.hi) return; xs.push(x); log.push({ a: 'x', x: x, ms: Date.now() - t0 }); changed(); }
    function changed() { paint(); var s = get(); subs.forEach(function (f) { f(s); }); }
    function paint() {
      var s = get(), v = G.eq.v; pic.innerHTML = graphSvg(cfg, s.x); xv.textContent = v + ' = ' + RQ.sx(s.x);
      var seen = [], rows = []; for (var i = s.rows.length - 1; i >= 0 && rows.length < 4; i--) if (seen.indexOf(s.rows[i].x) < 0) { seen.push(s.rows[i].x); rows.push(s.rows[i]); }
      rows.sort(function (a, b) { return a.x - b.x; });
      tbl.innerHTML = '<thead><tr><th>' + v + '</th><th style="color:' + COLS.L + '">left side</th><th style="color:' + COLS.R + '">right side</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr class="' + (r.x === s.x ? 'cur ' : '') + (r.match ? 'match' : '') + '"><td>' + RQ.sx(r.x) + '</td><td>' + fracH(r.left) + '</td><td>' + fracH(r.right) + (r.match ? ' ✓' : '') + '</td></tr>'; }).join('') + '</tbody>';
      live.textContent = v + ' = ' + s.x + ': left ' + s.left + ', right ' + s.right + (s.match ? '. They match.' : '.');
      lb.disabled = locked || s.x - step < G.lo; rb.disabled = locked || s.x + step > G.hi;
    }
    paint();
    return { node: root, get: get, onChange: function (f) { subs.push(f); }, set: function (e) { e = e || {}; xs = e.xs ? e.xs.slice() : [e.x != null ? e.x : cfg.start != null ? cfg.start : G.lo]; changed(); }, lock: function () { locked = true; paint(); } };
  };
  T.rqgraph.state = graphState;

  /* ================= 3. the rate bars ================= */
  function barState(cfg, ex) {
    cfg = cfg || {}; ex = ex || {};
    var ws = cfg.workers || [], Tm = ex.T != null ? ex.T : ex.Ts ? ex.Ts[ex.Ts.length - 1] : cfg.start || 0;
    var shares = ws.map(function (w) { return F(Tm, w.t); }), total = shares.reduce(function (s, f) { return RQ.fadd(s, f); }, F(0));
    return { T: Tm, shares: shares.map(RQ.fstr), total: RQ.fstr(total), full: RQ.feq(total, F(1)), over: total.n > total.d, visited: ex.Ts ? ex.Ts.slice() : [Tm], peeks: 0, log: [] };
  }
  function barHtml(cfg, Tm) {
    var ws = cfg.workers || [], unit = cfg.unit || 'h', job = cfg.job || 'job', cls = ['rqb-a', 'rqb-b', 'rqb-c'], tot = 0, sym = [];
    var lcmT = ws.reduce(function (s, w) { return RQ.lcm(s, w.t); }, 1), parts = lcmT <= 24 ? lcmT : 0;
    var h = '<div class="rqb-rows">';
    ws.forEach(function (w, i) {
      var f = Tm / w.t, cells = w.t <= 24 ? w.t : 0; tot += f; sym.push(RQ.fstr(F(Tm, w.t)));
      h += '<div class="rqb-row"><div class="rqb-name"><b>' + esc(w.name) + '</b><small>' + fracH('alone: ' + w.t + ' ' + unit + ' · 1/' + w.t + ' ' + job + ' per ' + unit) + '</small></div><div class="rqb-bar">' + '<i class="rqb-fill ' + cls[i] + '" style="width:' + Math.min(100, f * 100).toFixed(2) + '%"></i>' + (cells ? new Array(cells).join('.').split('.').map(function (_, k) { return k ? '<u style="left:' + (100 * k / cells).toFixed(2) + '%"></u>' : ''; }).join('') : '') + '</div></div>';
    });
    var acc = 0;
    h += '<div class="rqb-row rqb-tog"><div class="rqb-name"><b>Together</b><small>rates add</small></div><div class="rqb-bar' + (tot > 1 + 1e-9 ? ' rqb-over' : '') + '">';
    ws.forEach(function (w, i) { var f = Tm / w.t, a = Math.min(1, acc), b = Math.min(1, acc + f); if (b > a) h += '<i class="rqb-fill ' + cls[i] + '" style="left:' + (a * 100).toFixed(2) + '%;width:' + ((b - a) * 100).toFixed(2) + '%"></i>'; acc += f; });
    if (parts) for (var k = 1; k < parts; k++) h += '<u style="left:' + (100 * k / parts).toFixed(2) + '%"></u>';
    h += '</div></div></div>';
    var total = ws.reduce(function (s, w) { return RQ.fadd(s, F(Tm, w.t)); }, F(0)), full = RQ.feq(total, F(1));
    h += '<p class="rqb-sym' + (full ? ' ok' : total.n > total.d ? ' over' : '') + '">' + fracH('After ' + Tm + ' ' + unit + ': ' + sym.join(' + ') + ' = ' + RQ.fstr(total) + ' ' + job + (full ? ' ✓ exactly one ' + job : total.n > total.d ? ': more than one ' + job : '')) + '</p>';
    return h;
  }
  FG.ratebar = function (cfg) { return '<div class="rqb rqb-still">' + barHtml(cfg || {}, (cfg || {}).at || 0) + '</div>'; };
  T.ratebar = function (cfg) {
    cfg = cfg || {};
    var still = !!cfg.still, locked = still, subs = [], log = [], t0 = Date.now(), step = cfg.step || 1, unit = cfg.unit || 'h';
    var max = cfg.max || Math.max.apply(null, (cfg.workers || [{ t: 6 }]).map(function (w) { return w.t; })), Ts = [still && cfg.at != null ? cfg.at : cfg.start || 0];
    var root = el('div', { 'class': 'rqb' + (still ? ' rqb-still' : ''), role: still ? 'img' : 'group', 'aria-label': 'Rate bars' }), pic = el('div');
    root.appendChild(pic);
    function get() { var s = barState(cfg, { Ts: Ts }); s.log = log.slice(); return s; }
    if (still) { pic.innerHTML = barHtml(cfg, Ts[0]); return { node: root, get: get, set: function () { }, lock: function () { }, onChange: function () { } }; }
    var lb = el('button', { type: 'button', 'class': 'rq-btn', onclick: function () { go(-step); } }, [M + ' ' + step + ' ' + unit]), rb = el('button', { type: 'button', 'class': 'rq-btn rq-main', onclick: function () { go(step); } }, ['+ ' + step + ' ' + unit]);
    var tv = el('b', { 'class': 'rqb-t' }), live = el('div', { 'class': 'rq-sr', 'aria-live': 'polite' });
    root.appendChild(el('div', { 'class': 'rqg-ctl' }, [lb, tv, rb])); root.appendChild(live);
    function go(d) { if (locked) return; var t = Ts[Ts.length - 1] + d; if (t < 0 || t > max) return; Ts.push(t); log.push({ a: 't', T: t, ms: Date.now() - t0 }); changed(); }
    function changed() { paint(); var s = get(); subs.forEach(function (f) { f(s); }); }
    function paint() { var s = get(); pic.innerHTML = barHtml(cfg, s.T); tv.textContent = s.T + ' ' + unit; live.textContent = 'After ' + s.T + ' ' + unit + ': ' + s.shares.join(' plus ') + ' equals ' + s.total; lb.disabled = locked || s.T - step < 0; rb.disabled = locked || s.T + step > max; }
    paint();
    return { node: root, get: get, onChange: function (f) { subs.push(f); }, set: function (e) { e = e || {}; Ts = e.Ts ? e.Ts.slice() : [e.T != null ? e.T : 0]; changed(); }, lock: function () { locked = true; paint(); } };
  };
  T.ratebar.state = barState;
})();
