/* Module: Solving rational equations (g10-rat-eq, Grade 10 Integrated Math, A-REI.2, A-REI.11, A-CED.1). Module C of
   the three rational-function modules. Follows curriculum/k10/MANIPULATIVES-RESEARCH.md (Grade 10 Integrated Math,
   Module C). Order of representations: a guess-and-check table (both sides evaluated for several x: what a solution
   means), the intersection graph (solutions are the x-coordinates where y = left meets y = right; an excluded value is
   drawn as an asymptote or a hole, so an extraneous candidate is seen sitting on it), the LCD solver (g23/rateq.js:
   excluded values are found first and pinned in a banner above the work; every term is multiplied by the LCD; the
   tool accepts no answer until each candidate has been kept or rejected against the banner), the rate-bar model for
   work problems (rates add, times do not), then symbols with the check step. Cross-multiplying appears only for
   proportions, justified as multiplying both sides by bd, beside an equation where it is not allowed. Correct and
   incorrect worked solutions are compared (Booth et al., 2013): keeping an extraneous solution, multiplying only the
   fractions by the LCD, adding the times in a work problem.
   Misconception tags: the research's seven (extraneous-kept, valid-rejected, lcd-partial, cross-multiply-misuse,
   work-times-add, expression-vs-equation, intersection-y) plus excluded-missed (an excluded value missed: one
   denominator only, a sign slip, or a numerator's zero), extraneous-as-slip (thinks an extraneous candidate comes from
   an arithmetic mistake rather than from multiplying by an expression that can be 0) and calc-error.
   Every dial answer is re-derived by brute force from the equation itself (exact fractions, every integer from −40 to
   40: data.value), and every solver task is replayed by the component's own model (G23Tools.rateq.state).
   Contexts: pumps filling an AISR pool, painting a mural, a dhow on a current, sharing a minibus to Diriyah, cycling. */
(function () {
  var S = G23.S;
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
  var M = RQ.M, sx = RQ.sx;
  function sp(cap) {
    return cap.replace(/(\d)([a-z])\b/g, '$1 $2').replace(/\//g, ' over ').replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/≠/g, ' is not ').replace(/²/g, ' squared')
      .replace(/=/g, ' equals ').replace(/×/g, ' times ').replace(/ {2,}/g, ' ').replace(/ ([.,?!:])/g, '$1').trim();
  }
  function T(cap) { var s = sp(cap); return s === cap ? S(cap) : S(cap, s); }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, orig: function (j) { return (j - k + n * 3) % n; } }; }
  function D(eq, v) { return RQ.display(RQ.parseEq(eq, v)); }
  var SDIAL = { places: ['t', 'o'], signed: true }, UDIAL = { places: ['t', 'o'] };
  var ALL = ['excl', 'lcd', 'expand', 'solve'];
  function solved(eq, v) { return RQ.model({ eq: eq, v: v }, { moves: ALL }); }
  // the one solution, found by brute force over the integers (independent of the solver)
  function only(eq, v, positive) { var s = RQ.bruteSolve(RQ.parseEq(eq, v), -40, 40).filter(function (x) { return !positive || x > 0; }); if (s.length !== 1) throw new Error(eq + ' has ' + s.length + ' integer solutions'); return s[0]; }

  /* ---------- pictures ---------- */
  function banHtml(eq, v) { var st = solved(eq, v); return '<div class="rq-ban rq-banon"><span class="rq-banlab">Excluded</span><span class="rq-banval">' + (st.excluded.length ? st.excludedText : 'none') + '</span></div>'; }
  function eqFig(eq, v, banner) { return { html: '<div class="rq-figeq">' + (banner ? banHtml(eq, v) : '') + RQ.eqHtml(RQ.parseEq(eq, v)) + '</div>' }; }
  function graph(eq, win, extra) { var c = { eq: eq, lo: win[0], hi: win[1], ylo: win[2], yhi: win[3] }; for (var k in extra || {}) c[k] = extra[k]; return { tool: 'rqgraph', cfg: c }; }
  function bars(a, b, names, unit, job, at) { return { tool: 'ratebar', cfg: { workers: [{ name: names[0], t: a }, { name: names[1], t: b }], unit: unit || 'h', job: job || 'job', at: at || 0 } }; }
  function card(rows) { return { html: '<div class="rq-card">' + rows.map(function (r) { return '<div><b>' + r[0] + '</b><span>' + r[1] + '</span></div>'; }).join('') + '</div>' }; }
  function compare(a, b) {
    function col(c) { return '<div class="rq-cmpcol' + (c.bad != null ? ' rq-cmpbad' : '') + '"><b>' + c.name + '</b><ol>' + c.lines.map(function (l, i) { return '<li' + (c.bad === i ? ' class="rq-cmpx"' : '') + '>' + l + '</li>'; }).join('') + '</ol></div>'; }
    return { html: '<div class="rq-cmp">' + col(a) + col(b) + '</div>' };
  }
  function H(eq) { return RQ.eqHtml(eq); }

  /* ---------- detectors ---------- */
  // multiplying only the fractions by the LCD (the whole-number terms left alone): the integer roots that gives
  function partialRoots(eq, v) {
    var E = RQ.parseEq(eq, v), L = RQ.lcdOf(E), side = function (ts) { return ts.reduce(function (s, t) { return RQ.padd(s, t.frac ? RQ.piece(t, L, v).poly : RQ.pscale(t.num, t.sg)); }, [0]); };
    var P = RQ.psub(side(E.L), side(E.R)), out = []; if (RQ.pdeg(P) < 1) return out;
    for (var x = -40; x <= 40; x++) if (RQ.pval(P, x) === 0) out.push(x); return out;
  }
  function detSolve(eq, v) {
    var st = solved(eq, v), ans = only(eq, v, false), part = partialRoots(eq, v);
    return function (n) {
      if (n === ans) return [];
      if (st.extraneous.indexOf(sx(n)) >= 0) return ['extraneous-kept'];
      if (part.indexOf(n) >= 0) return ['lcd-partial'];
      if (n === -ans || Math.abs(n - ans) === 1) return ['slip'];
      return ['calc-error'];
    };
  }
  var HINT = {
    'extraneous-kept': T('Check that value against the excluded values: it makes a denominator 0.'),
    'valid-rejected': T('A negative value is fine, as long as it is not an excluded value. Check it in both sides.'),
    'lcd-partial': T('Multiply every term by the LCD, the whole-number terms too.'),
    'cross-multiply-misuse': T('Cross-multiplying only works when each side is one single fraction.'),
    'work-times-add': T('Add the rates, not the times: each hour, A does 1/a of the job and B does 1/b.'),
    'intersection-y': T('A solution is a value of x: read where the graphs meet across, on the x-axis.'),
    'excluded-missed': T('Set every denominator equal to 0, on both sides, and solve each one.'),
    'calc-error': T('Not quite. Write each step as a new equation, then substitute to check.'),
    'slip': T('Close. Check the last step.')
  };
  function diagFrom(det) { return function (v) { return HINT[det(v)[0]] || null; }; }

  /* ---------- question makers ---------- */
  // a "solve it" dial question (the brute-force solution is the key)
  function solveItem(group, claim, eq, v, say, extra) {
    var det = detSolve(eq, v), it = { group: group, dim: 'procedure', claim: claim, kind: 'dial', ans: only(eq, v, false), data: { value: only(eq, v, false) }, dial: SDIAL, fig: eqFig(eq, v, false), say: T(say || 'Solve ' + D(eq, v) + '. What is ' + (v || 'x') + '?'), detect: det, diag: diagFrom(det) };
    for (var k in extra || {}) it[k] = extra[k]; return it;
  }
  // is x = val a solution?
  function isSol(eq, val, k) {
    var E = RQ.parseEq(eq), a = RQ.valueAt(E.L, RQ.F(val)), b = RQ.valueAt(E.R, RQ.F(val)), truth = !a || !b ? 2 : RQ.feq(a, b) ? 0 : 1;
    var list = ['Yes, it is a solution', 'No: the two sides are not equal', 'No: x = ' + sx(val) + ' makes a denominator 0'];
    var ch = cyc(list, k);
    return { group: 'check', dim: 'concept', claim: truth === 2 ? 'excluded' : 'solution', kind: 'choose', fig: eqFig(eq), say: T('Is x = ' + sx(val) + ' a solution of ' + D(eq) + '? Substitute to check.'), choices: ch.choices, ans: (function () { for (var i = 0; i < 3; i++) if (ch.orig(i) === truth) return i; })(),
      detect: function (i) { var j = ch.orig(i); return j === truth ? [] : truth === 2 && j === 0 ? ['extraneous-kept'] : truth === 0 ? ['valid-rejected'] : truth === 1 && j === 2 ? ['excluded-missed'] : ['calc-error']; },
      right: T(truth === 2 ? 'Right: x = ' + sx(val) + ' is an excluded value.' : truth === 0 ? 'Right: both sides are ' + RQ.fstr(a) + '.' : 'Right: the left side is ' + RQ.fstr(a) + ' and the right side is ' + RQ.fstr(b) + '.') };
  }
  // which values are excluded? (the right set, one side only, signs flipped, a numerator's zero)
  function exclItem(eq, wrong, k) {
    var st = solved(eq), list = [st.excludedText].concat(wrong.map(function (w) { return w; })), ch = cyc(list, k);
    return { group: 'check', dim: 'concept', claim: 'excluded', kind: 'choose', fig: eqFig(eq), say: T('Which values of x are excluded for ' + D(eq) + '?'), choices: ch.choices, ans: (function () { for (var i = 0; i < list.length; i++) if (ch.orig(i) === 0) return i; })(),
      detect: function (i) { return ch.orig(i) === 0 ? [] : ['excluded-missed']; } };
  }
  // the solution set after solving (choices name each candidate)
  function setItem(group, eq, k, say) {
    var st = solved(eq), c = st.candidates, list = [], key;
    var right = st.valid.length === 0 ? 'No solution' : st.valid.length === 1 ? 'x = ' + st.valid[0] + ' only' : 'x = ' + st.valid[0] + ' and x = ' + st.valid[1];
    list.push(right);
    if (c.length === 2) { list.push('x = ' + c[0] + ' and x = ' + c[1]); c.forEach(function (s) { list.push('x = ' + s + ' only'); }); list.push('No solution'); }
    else { list.push('x = ' + c[0] + ' only'); list.push('No solution'); list.push('Every x except ' + c[0]); }
    var uniq = []; list.forEach(function (s) { if (uniq.indexOf(s) < 0) uniq.push(s); }); uniq = uniq.slice(0, 4);
    var ch = cyc(uniq, k);
    function tag(s) { if (s === right) return []; var keepsEx = st.extraneous.some(function (e) { return new RegExp('x = ' + e.replace('−', '−') + '( |$)').test(s); }); if (keepsEx) return ['extraneous-kept']; if (st.valid.some(function (vv) { return s.indexOf('x = ' + vv) < 0; })) return ['valid-rejected']; return ['calc-error']; }
    return { group: group, dim: 'concept', claim: 'extraneous', kind: 'choose', fig: eqFig(eq, 'x', true), say: T(say || 'Solving ' + D(eq) + ' gives ' + (c.length === 2 ? 'x = ' + c[0] + ' or x = ' + c[1] : 'x = ' + c[0]) + '. What is the solution?'),
      choices: ch.choices, ans: (function () { for (var i = 0; i < uniq.length; i++) if (ch.orig(i) === 0) return i; })(), detect: function (i) { return tag(ch.choices[i]); } };
  }
  // read an intersection: the x-coordinate, not the y-coordinate
  function graphItem(eq, win, ask, k) {
    var st = solved(eq), xs = st.valid.map(function (s) { return +s.replace(M, '-'); }), x0 = ask === 'neg' ? Math.min.apply(null, xs) : Math.max.apply(null, xs);
    var y = RQ.valueAt(RQ.parseEq(eq).L, RQ.F(x0)), yv = y.n / y.d, br = RQ.bruteSolve(RQ.parseEq(eq), -40, 40);
    var data = { value: ask === 'neg' ? Math.min.apply(null, br) : Math.max.apply(null, br) }; // brute force: the solution the question names
    return { group: 'graph', dim: 'concept', claim: 'graph', kind: 'dial', ans: x0, data: data, dial: SDIAL, fig: graph(eq, win, { labels: 'none' }),
      say: T('The graphs of y = ' + RQ.sideStr(RQ.parseEq(eq).L) + ' and y = ' + RQ.sideStr(RQ.parseEq(eq).R) + ' are shown. ' + (xs.length > 1 ? 'Read the ' + (ask === 'neg' ? 'negative' : 'positive') + ' solution of ' : 'Read the solution of ') + D(eq) + ' from the graph.'),
      detect: function (v) { return v === x0 ? [] : v === yv ? ['intersection-y'] : ['calc-error']; }, diag: function (v) { return v === yv ? HINT['intersection-y'] : null; } };
  }
  // the LCD solver as a task
  function solverTask(group, claim, eq, moves, say, extra) {
    var it = { group: group, dim: 'procedure', claim: claim, kind: 'tool', tool: 'rateq', cfg: { eq: eq }, example: { moves: moves }, say: T(say),
      check: function (st) { return !!st.done && !!st.correct; },
      diag: function (st) { if (!st.done) return T(st.stage === 'check' ? 'Decide about every candidate: keep it or reject it.' : 'Keep going: banner, LCD, expand, solve, then check each candidate.'); if (st.keptExtraneous) return HINT['extraneous-kept']; if (st.rejectedValid) return HINT['valid-rejected']; return null; },
      detect: function (st) { return st && st.keptExtraneous ? ['extraneous-kept'] : st && st.rejectedValid ? ['valid-rejected'] : ['calc-error']; },
      done: T('Every candidate is checked against the banner.') };
    for (var k in extra || {}) it[k] = extra[k]; return it;
  }
  function decide(eq) { var st = solved(eq); return ALL.concat(st.keys.map(function (k, i) { return (st.valid.indexOf(st.candidates[i]) >= 0 ? 'keep:' : 'reject:') + k; })); }
  function support(it) { it.support = true; return it; }

  /* ---------- more than one way ---------- */
  function flexProp(eq, k) {
    var E = RQ.parseEq(eq), a = E.L[0], b = E.R[0], ans = only(eq);
    function simple(p) { return /^(\d+|[a-z])$/.test(p); }
    function prod(p, q) { if (/^\d+$/.test(p) && /^\d+$/.test(q)) return p + ' · ' + q; if (/^\d+$/.test(p)) return p + (simple(q) ? q : '(' + q + ')'); return (simple(p) ? p : '(' + p + ')') + (simple(q) ? q : '(' + q + ')'); }
    function sum(p, q) { return p + ' + ' + (simple(q) ? q : '(' + q + ')'); }
    var cross = prod(a.numS, b.denS) + ' = ' + prod(b.numS, a.denS);
    var ch = cyc([cross, prod(a.numS, b.numS) + ' = ' + prod(a.denS, b.denS), sum(a.numS, b.denS) + ' = ' + sum(b.numS, a.denS)], k);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', ans: ans, data: { value: ans }, dial: SDIAL, fig: eqFig(eq), detect: detSolve(eq), say: T('Solve ' + D(eq) + ' by multiplying both sides by the LCD, ' + solved(eq).lcd + '. What is x?') },
      { kind: 'choose', fig: eqFig(eq), say: T('Now the other way: each side is one fraction, so you may cross-multiply (that is multiplying both sides by both denominators). Which line do you get?'), choices: ch.choices, ans: ch.ans,
        detect: function (i) { return ch.orig(i) === 0 ? [] : ['cross-multiply-misuse']; } }
    ] };
  }
  function flexWhen(eq, k) {
    var ch = cyc(['No: the left side is two terms, so multiply every term by the LCD instead', 'Yes: cross-multiplying always works', 'Yes, but only if you do it twice'], k);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', ans: only(eq), data: { value: only(eq) }, dial: SDIAL, fig: eqFig(eq), detect: detSolve(eq), diag: diagFrom(detSolve(eq)), say: T('Solve ' + D(eq) + '. What is x?') },
      { kind: 'choose', fig: eqFig(eq), say: T('Could you have cross-multiplied ' + D(eq) + '?'), choices: ch.choices, ans: ch.ans, detect: function (i) { return ch.orig(i) === 0 ? [] : ['cross-multiply-misuse']; } }
    ] };
  }

  /* ---------- micro-lessons ---------- */
  function microCheck() {
    return { group: 'check', dim: 'concept', support: true, micro: true, microFor: ['excluded-missed', 'calc-error'], screens: [
      { kind: 'talk', fig: eqFig('1 + 6/(x - 3) = 18/(x^2 - 3x)', 'x', true), say: T('Before solving, look at every denominator. x − 3 is 0 when x = 3. x² − 3x = x(x − 3) is 0 when x = 0 or x = 3. So x ≠ 0 and x ≠ 3: these go in the banner and can never be solutions.') },
      { kind: 'tool', tool: 'rqgraph', cfg: { eq: '12/x = x - 1', lo: -5, hi: 6, ylo: -8, yhi: 8, trace: true, start: 1, mark: 'none' }, example: { xs: [1, 2, 3, 4] }, check: function (st) { return !!st.match; },
        diag: function (st) { return st.left === 'undefined' ? T('At x = 0 the left side is undefined: 12/0 has no value. Try other values.') : T('The sides do not match yet. Step x along and watch both columns.'); }, say: T('A solution makes both sides equal. Step x along until the two sides of 12/x = x − 1 match.'), done: T('x = 4: both sides are 3.') },
      exclItem('2/(x + 4) = 5/(x - 1)', ['x ≠ 4, x ≠ −1', 'x ≠ −4 only', 'x ≠ 2, x ≠ 5'], 1)
    ] };
  }
  function microProp() {
    return { group: 'proportion', dim: 'concept', support: true, micro: true, microFor: ['cross-multiply-misuse'], screens: [
      { kind: 'talk', fig: compare({ name: 'Cross-multiply', lines: [H('3/x = 6/(x+2)'), '3(x + 2) = 6x', '3x + 6 = 6x', 'x = 2'] }, { name: 'Multiply by the LCD x(x + 2)', lines: [H('3/x = 6/(x+2)'), '3(x + 2) = 6x', '3x + 6 = 6x', 'x = 2'] }),
        say: T('Cross-multiplying is the same as multiplying both sides by both denominators. It is allowed here because each side is one single fraction.') },
      { kind: 'talk', fig: eqFig('2/x + 1 = 3/(x + 1)', 'x', true), say: T('2/x + 1 is two terms. Cross-multiplying 2 and 3 with the denominators ignores the + 1. Here you must multiply every term by the LCD, x(x + 1).') },
      solveItem('proportion', 'proportion', '5/(x - 1) = 3/(x + 1)', 'x', null, { support: undefined })
    ] };
  }
  function microLcd() {
    return { group: 'lcd', dim: 'concept', support: true, micro: true, microFor: ['lcd-partial', 'expression-vs-equation'], screens: [
      { kind: 'talk', fig: compare({ name: 'Omar', bad: 1, lines: [H('2/(x+1) + 1 = 5/(x+1)'), '2 + 1 = 5', 'no solution?'] }, { name: 'Lina', lines: [H('2/(x+1) + 1 = 5/(x+1)'), '2 + (x + 1) = 5', 'x + 3 = 5', 'x = 2'] }),
        say: T('Omar multiplied the fractions by x + 1 but left the 1 alone. Every term must be multiplied, or the two sides are no longer equal. Lina did that: x = 2.') },
      solverTask('lcd', 'lcd', '4/(x - 1) - 1 = 2/(x - 1)', decide('4/(x - 1) - 1 = 2/(x - 1)'), 'Use the solver. Watch every term get multiplied by the LCD.'),
      solveItem('lcd', 'lcd', '6/x + 2 = 5', 'x', null, { done: T('x = 2: 6 + 2x = 5x, so 3x = 6.') })
    ] };
  }
  function microExtra() {
    return { group: 'extraneous', dim: 'concept', support: true, micro: true, microFor: ['extraneous-kept', 'valid-rejected', 'extraneous-as-slip'], screens: [
      { kind: 'talk', fig: graph('x/(x - 3) = 3/(x - 3) + 2', [-3, 9, -4, 8], { mark: 'all' }), say: T('x/(x − 3) = 3/(x − 3) + 2 leads to x = 3. But both graphs blow up at x = 3: they never meet there. Multiplying by x − 3 was multiplying by 0 at x = 3, so it let in a candidate that is not a solution.') },
      solverTask('extraneous', 'extraneous', '1 + 2/(x - 1) = 4/(x^2 - 1)', ['reject:1', 'keep:-3'], 'The candidates are ready. Keep or reject each one against the banner.', { cfg: { eq: '1 + 2/(x - 1) = 4/(x^2 - 1)', from: 'check' } }),
      setItem('extraneous', 'x/(x - 4) = 4/(x - 4) + 3', 1)
    ] };
  }
  function microGraph() {
    return { group: 'graph', dim: 'concept', support: true, micro: true, microFor: ['intersection-y'], screens: [
      { kind: 'talk', fig: graph('4/(x - 1) = 2', [-3, 7, -4, 6], { labels: 'xy' }), say: T('The graphs meet at (3, 2). The solution of 4/(x − 1) = 2 is the x-coordinate, x = 3: substitute it and both sides are 2. The 2 is the shared y-value, not the solution.') },
      graphItem('6/(x + 1) = 3', [-4, 5, -4, 7], 'pos', 0)
    ] };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: compare({ name: 'Cross-multiply', lines: [H('2/x = 8/(x+9)'), '2(x + 9) = 8x', 'x = 3'] }, { name: 'LCD x(x + 9)', lines: [H('2/x = 8/(x+9)'), '2(x + 9) = 8x', 'x = 3'] }), say: T('For a proportion both ways give the same line, because cross-multiplying is multiplying by both denominators.') },
      { kind: 'choose', fig: eqFig('1/x + 1/(2x) = 3/4'), say: T('Which method works for 1/x + 1/(2x) = 3/4?'), choices: ['Multiply every term by the LCD, 4x', 'Cross-multiply'], ans: 0, right: T('Yes. 4 + 2 = 3x, so x = 2.'), detect: function (i) { return i === 1 ? ['cross-multiply-misuse'] : []; } }
    ] };
  }

  /* ---------- transfer ---------- */
  function work(a, b, who, job, unit, say) {
    var t = a * b / (a + b), eq = '1/' + a + ' + 1/' + b + ' = 1/t';
    return { group: 'work', claim: 'rates', kind: 'dial', ans: t, data: { value: only(eq, 't', true) }, dial: UDIAL, fig: card([[who[0], a + ' ' + unit + ' alone'], [who[1], b + ' ' + unit + ' alone'], ['Together', '? ' + unit]]), say: T(say),
      detect: function (v) { return v === t ? [] : v === a + b || v === (a + b) / 2 || v === Math.abs(a - b) ? ['work-times-add'] : ['calc-error']; }, diag: function (v) { return v === a + b || v === (a + b) / 2 ? HINT['work-times-add'] : null; } };
  }

  G23.module({
    id: 'g10-rat-eq', title: 'Solving rational equations', grade: '10', strand: 'Algebra', icon: '🟰', retainGroups: ['lcd', 'extraneous', 'proportion'],
    autoFrac: true, // g23/engine.js draws the plain fractions in captions, feedback, choices and notes stacked (3/4, 2/(x + 1))
    claims: {
      'solution': 'Checks whether a value solves an equation by substituting into both sides',
      'excluded': 'Finds the excluded values from every denominator, on both sides, before solving',
      'lcd': 'Clears the denominators by multiplying every term by the LCD, then solves the new equation',
      'extraneous': 'Checks every candidate against the excluded values and explains why an extraneous one appears (A-REI.2)',
      'proportion': 'Solves proportions, cross-multiplying only when each side is a single fraction',
      'graph': 'Reads solutions of f(x) = g(x) as the x-coordinates of the intersections, and sees extraneous candidates on a hole or asymptote (A-REI.11)',
      'rates': 'Models a work problem by adding rates: 1/a + 1/b = 1/t',
      'flexible': 'Solves a proportion two ways (cross-multiply or LCD) and knows when only the LCD method works',
      'apply': 'Writes and solves a rational equation for a situation (A-CED.1)'
    },
    misconceptions: {
      'extraneous-kept': { label: 'Keeps a candidate that is an excluded value (x/(x − 3) = 3/(x − 3) + 2 gives x = 3, accepted)', foundational: true, warmup: 'rq-extra' },
      'valid-rejected': { label: 'Rejects a valid solution, e.g. thinks a negative answer must be extraneous', warmup: 'rq-extra' },
      'lcd-partial': { label: 'Multiplies only the fractions by the LCD (the + 1 stays 1)', warmup: 'rq-lcd' },
      'cross-multiply-misuse': { label: 'Cross-multiplies when a side has more than one term (a/x + 1 = b/(x + 1))', warmup: 'rq-lcd' },
      'work-times-add': { label: 'Adds or averages the times in a work problem (3 h and 6 h gives 9 h or 4.5 h)', warmup: 'rq-work' },
      'expression-vs-equation': { label: 'Multiplies through by the LCD while simplifying an expression, and loses the denominator', warmup: 'rq-lcd' },
      'intersection-y': { label: 'Reports the y-coordinate of an intersection as the solution', warmup: 'rq-graph' },
      'excluded-missed': { label: 'Misses an excluded value (one denominator only, a sign slip, or a numerator set to 0)', foundational: true, warmup: 'rq-extra' },
      'extraneous-as-slip': { label: 'Thinks an extraneous candidate comes from an arithmetic mistake', warmup: 'rq-extra' },
      'calc-error': { label: 'Algebra slips, no clear pattern yet' }
    },
    probes: {
      'extraneous-kept': { confirm: [0], alt: { 2: 'excluded-missed' },
        screen: { kind: 'choose', fig: eqFig('x/(x - 3) = 3/(x - 3) + 2', 'x', true), say: T('Quick question. Solving x/(x − 3) = 3/(x − 3) + 2 gives x = 3. Is x = 3 a solution?'), choices: ['Yes: the algebra produced it', 'No: x = 3 makes the denominators 0', 'Yes: 3 is not in any denominator'], ans: 1 } },
      'valid-rejected': { confirm: [0],
        screen: { kind: 'choose', fig: eqFig('1 + 2/(x - 1) = 4/(x^2 - 1)', 'x', true), say: T('Quick question. The banner says x ≠ 1 and x ≠ −1. A candidate is x = −3. What do you do with it?'), choices: ['Reject it: negative answers are extraneous', 'Keep it: it is not in the banner and both sides match', 'Reject it: it is too far from 1'], ans: 1 } },
      'lcd-partial': { confirm: [0],
        screen: { kind: 'choose', fig: eqFig('2/(x + 1) + 1 = 5/(x + 1)'), say: T('Quick question. Multiply every term of 2/(x + 1) + 1 = 5/(x + 1) by (x + 1). What is the new left side?'), choices: ['2 + 1', '2 + (x + 1)', '2(x + 1) + 1'], ans: 1 } },
      'cross-multiply-misuse': { confirm: [0],
        screen: { kind: 'choose', fig: eqFig('2/x + 1 = 3/(x + 1)'), say: T('Quick question. Can you cross-multiply 2/x + 1 = 3/(x + 1)?'), choices: ['Yes: 2(x + 1) = 3x', 'No: the left side has two terms, so multiply every term by x(x + 1)'], ans: 1 } },
      'work-times-add': { confirm: [0, 2],
        screen: { kind: 'choose', fig: bars(3, 6, ['Pump A', 'Pump B'], 'h', 'pool', 0), say: T('Quick question. Pump A fills the pool in 3 h, pump B in 6 h. Working together, how long?'), choices: ['9 h', '2 h', '4.5 h'], ans: 1 } },
      'expression-vs-equation': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. Simplify the expression 1/x + 1/2. (There is no = sign.)'), choices: ['2 + x', '(2 + x)/(2x)'], ans: 1 } },
      'intersection-y': { confirm: [0],
        screen: { kind: 'choose', fig: graph('4/(x - 1) = 2', [-3, 7, -4, 6], { labels: 'xy' }), say: T('Quick question. The graphs of y = 4/(x − 1) and y = 2 meet at (3, 2). What is the solution of 4/(x − 1) = 2?'), choices: ['2', 'x = 3', 'x = 3 and x = 2'], ans: 1 } },
      'excluded-missed': { confirm: [0, 2],
        screen: { kind: 'choose', fig: eqFig('2/(x + 4) = 5/(x - 1)'), say: T('Quick question. Which values of x are excluded for 2/(x + 4) = 5/(x − 1)?'), choices: ['x ≠ 4, x ≠ −1', 'x ≠ −4, x ≠ 1', 'x ≠ −4 only'], ans: 1 } },
      'extraneous-as-slip': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. Why can solving give an extraneous candidate?'), choices: ['Someone made an arithmetic mistake', 'Multiplying by an expression that can be 0 can add candidates'], ans: 1 } }
    },
    warmups: {
      'rq-extra': { title: 'Check against the banner', skill: 'g10-rat-eq', demo: { tool: 'rateq', cfg: { eq: 'x/(x - 3) = 3/(x - 3) + 2' } },
        launch: 'Write x/(x − 3) = 3/(x − 3) + 2. Say: "Maya solved it and got x = 3. Is she done?"',
        steps: ['Find the excluded values first: x − 3 = 0 when x = 3. Pin x ≠ 3 in a banner.', 'Multiply every term by x − 3 and solve: x = 3.', 'Check the candidate against the banner: it is excluded, so the equation has no solution. Show the graph: both sides blow up at x = 3.'],
        talk: ['Did Maya make a mistake in her algebra?', 'Which step allowed x = 3 to appear?'],
        listen: 'Listen for "multiplying by x − 3 is multiplying by 0 when x = 3". Students who keep x = 3 trust the algebra over the banner.' },
      'rq-lcd': { title: 'Every term, every time', skill: 'g10-rat-eq', demo: { tool: 'rateq', cfg: { eq: '2/(x + 1) + 1 = 5/(x + 1)' } },
        launch: 'Write 2/(x + 1) + 1 = 5/(x + 1) and two first lines: "2 + 1 = 5" and "2 + (x + 1) = 5". Ask which is right.',
        steps: ['Multiplying an equation by x + 1 means multiplying every term: draw an arrow to each one.', 'Solve: x = 2, then check it against the banner x ≠ −1.', 'Contrast 2/x + 1 = 3/(x + 1), where cross-multiplying would ignore the + 1, with the proportion 3/x = 6/(x + 2), where it is allowed.'],
        talk: ['Why is 2 + 1 = 5 not equivalent to the first equation?', 'When is cross-multiplying the same as multiplying by the LCD?'],
        listen: 'Listen for "each side must be multiplied by the same thing". Students who leave the 1 alone multiplied only the fractions.' },
      'rq-work': { title: 'Rates add, times do not', skill: 'g10-rat-eq', demo: { tool: 'ratebar', cfg: { workers: [{ name: 'Pump A', t: 3 }, { name: 'Pump B', t: 6 }], unit: 'h', job: 'pool' } },
        launch: 'Pump A fills the school pool in 3 hours, pump B in 6 hours. Ask for a quick guess: together?',
        steps: ['Show the rate bars. After 1 hour, A has done 1/3 and B 1/6: together 1/2 of the pool.', 'After 2 hours: 2/3 + 2/6 = 1 pool. Write 1/3 + 1/6 = 1/t.', 'Multiply every term by 6t: 2t + t = 6, so t = 2.'],
        talk: ['Why can the answer not be 9 hours?', 'Should two pumps together be faster than the faster one alone?'],
        listen: 'Listen for "per hour" and "faster than 3 hours". Students who say 9 or 4.5 are adding or averaging times.' },
      'rq-graph': { title: 'Where the graphs meet', skill: 'g10-rat-eq', demo: { tool: 'rqgraph', cfg: { eq: 'x + 6/x = 5', lo: -4, hi: 8, ylo: -6, yhi: 12, trace: true, start: -1, mark: 'none' } },
        launch: 'Show y = x + 6/x and y = 5 on one grid. Ask: "Where is x + 6/x equal to 5?"',
        steps: ['Step x along and fill a table of both sides. At x = 0 the left side is undefined.', 'The sides match at x = 2 and x = 3: these are where the graphs meet.', 'Read the x-coordinates, not the height 5.'],
        talk: ['Why is the solution not 5?', 'What would an extraneous candidate look like on this graph?'],
        listen: 'Listen for "the x where they meet". Students who answer 5 are reading the y-coordinate.' }
    },
    fb: {
      right: [S('Correct.'), S('Yes, that is right.'), S('Well done.')],
      tryAgain: S('Not quite. Have another go.'),
      onePlace: S('Check one step at a time.'),
      reveal: S('Not this time. Here is the answer. Take a look.'),
      supportNext: S('Not this time. Here is the answer. Next, we will look at it with a picture.'),
      showMe: S('Here is one way. Take a look.'),
      slip: S('That looks like a small slip. Here is the answer. Try another one.'),
      dialHint: S('Not quite. Write each step as a new equation, then substitute to check.'),
      solveHint: S('Not quite.'),
      probeThanks: S('Thanks. That helps me see your thinking.'),
      noteTry: S('Try another word.'), notesDone: S('Your notes are complete.'),
      finished: S('Finished. Here is what you showed.'),
      timeUp: S('Time is up for today. Your work is saved.'),
      retainIntro: S('Welcome back. A few questions to see what you remember.')
    },
    parts: [
      /* 1. challenge */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: card([['Pump A', 'fills the AISR pool in 3 h'], ['Pump B', 'fills it in 6 h'], ['Both pumps', '? h']]),
          say: T('Two pumps fill the school pool. Working together, how long will they take?'), choices: ['About 2 hours', '4.5 hours', '9 hours'], after: T('A rational equation will tell us exactly. We will come back to it.') }
      ] },
      /* 2. explore: what a solution is (guess and check on the graph), and rates adding */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'rqgraph', cfg: { eq: 'x + 6/x = 5', lo: -4, hi: 8, ylo: -6, yhi: 12, trace: true, start: -2, mark: 'none' }, example: { xs: [-2, -1, 0, 1, 2] }, goal: function (st) { return !!st.match; },
          say: T('The blue graph is y = x + 6/x, the orange one is y = 5. Step x along and watch both sides in the table. Find an x where they are equal.'), goalSay: T('Both sides are 5: that x is a solution. At x = 0 the left side was undefined: 6/0 has no value.') },
        { kind: 'tool', tool: 'ratebar', cfg: { workers: [{ name: 'Pump A', t: 3 }, { name: 'Pump B', t: 6 }], unit: 'h', job: 'pool', max: 6 }, example: { T: 2 }, goal: function (st) { return !!st.full; },
          say: T('Pump A fills 1/3 of the pool each hour, pump B 1/6. Add an hour at a time. When is exactly one pool filled?'), goalSay: T('2 hours: 2/3 + 2/6 = 1. Their rates add: 1/3 + 1/6 = 1/2 a pool per hour.') }
      ] },
      /* 3. discover: the LCD solver, and a candidate that is not a solution */
      { key: 'discover', screens: [
        { kind: 'tool', ev: 'visual', claim: 'lcd', tool: 'rateq', cfg: { eq: '2/(x + 1) + 1 = 5/(x + 1)' }, example: { moves: decide('2/(x + 1) + 1 = 5/(x + 1)') }, goal: function (st) { return st.done && st.correct; },
          say: T('Solve 2/(x + 1) + 1 = 5/(x + 1) with the solver. First find the excluded values, then multiply every term by the LCD, then solve and check.'), goalSay: T('x = 2. It is not in the banner, and both sides are 5/3.') },
        { kind: 'tool', ev: 'visual', claim: 'extraneous', tool: 'rateq', cfg: { eq: 'x/(x - 3) = 3/(x - 3) + 2' }, example: { moves: decide('x/(x - 3) = 3/(x - 3) + 2') }, goal: function (st) { return st.done && st.correct; },
          say: T('Now x/(x − 3) = 3/(x − 3) + 2. Do the same steps. Look hard at the candidate.'), goalSay: T('x = 3 is in the banner, so it is rejected: this equation has no solution.') },
        { kind: 'choose', ev: 'visual', claim: 'graph', fig: graph('x/(x - 3) = 3/(x - 3) + 2', [-3, 9, -4, 8], { mark: 'all' }), say: T('Here are both sides as graphs. Why is x = 3 not a solution?'), choices: ['The graphs never meet at x = 3: both sides are undefined there', 'The graphs cross at x = 3', 'The solution is the height where they meet'], ans: 0,
          hint: T('Look at the dashed line at x = 3. Is either graph there?'), right: T('Yes. Every intersection is a solution, and there is none at x = 3.'), note: 'A candidate that makes a denominator 0 is [extraneous|a solution|an asymptote]: reject it.' },
        { kind: 'choose', ev: 'visual', claim: 'extraneous', say: T('Always, sometimes or never? Multiplying both sides of an equation by x − 3 keeps exactly the same solutions.'), choices: ['Always', 'Sometimes', 'Never'], ans: 1,
          hint: T('What is x − 3 when x = 3? What does multiplying by 0 do?'), right: T('Sometimes. For x = 3 you multiplied by 0, and 0 = 0 is true whatever was there: that is how extraneous candidates get in.'), note: 'Multiplying by an expression that can be 0 can add [extraneous candidates|solutions|denominators].',
          detect: function (i) { return i === 1 ? [] : i === 0 ? ['extraneous-kept'] : ['calc-error']; } }
      ] },
      /* 4. interactive notes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'choose', claim: 'excluded', fig: eqFig('1 + 6/(x - 3) = 18/(x^2 - 3x)'), say: T('What comes first when you solve 1 + 6/(x − 3) = 18/(x² − 3x)?'), choices: ['Find the excluded values: x ≠ 0, x ≠ 3', 'Cross-multiply', 'Multiply only the fractions by x'], ans: 0,
          hint: T('Which values could never be solutions?'), right: T('Yes. They go in the banner first.'), note: 'First find the [excluded values|LCD|answer]: every value that makes a denominator 0.' },
        { kind: 'choose', claim: 'lcd', fig: eqFig('1 + 6/(x - 3) = 18/(x^2 - 3x)', 'x', true), say: T('Multiply by the LCD, x(x − 3). What happens to the 1?'), choices: ['It becomes x(x − 3)', 'It stays 1', 'It disappears'], ans: 0,
          hint: T('Every term is multiplied, not just the fractions.'), right: T('Yes: x(x − 3) + 6x = 18.'), note: 'Multiply [every term|only the fractions|only the left side] by the LCD.',
          detect: function (i) { return i === 1 ? ['lcd-partial'] : ['calc-error']; } },
        { kind: 'choose', claim: 'extraneous', fig: eqFig('1 + 6/(x - 3) = 18/(x^2 - 3x)', 'x', true), say: T('Solving gives x = 3 or x = −6. What is the solution?'), choices: ['x = −6 only', 'x = 3 and x = −6', 'No solution'], ans: 0,
          hint: T('Which candidate is in the banner?'), right: T('Yes. x = 3 is excluded; x = −6 is not, and both sides are 1/3.'), note: 'Check every candidate against the [banner|graph paper|answer key] before you state the solution.',
          detect: function (i) { return i === 1 ? ['extraneous-kept'] : ['valid-rejected']; } },
        { kind: 'choose', claim: 'proportion', fig: eqFig('3/x = 6/(x + 2)'), say: T('When may you cross-multiply?'), choices: ['When each side is one single fraction', 'Always', 'Never'], ans: 0,
          hint: T('Cross-multiplying is multiplying both sides by both denominators.'), right: T('Yes: a proportion such as 3/x = 6/(x + 2).'), note: 'Cross-multiply only when [each side is one fraction|there are two sides|x is on top].',
          detect: function (i) { return i === 1 ? ['cross-multiply-misuse'] : ['calc-error']; } },
        { kind: 'choose', claim: 'rates', fig: bars(4, 12, ['Huda', 'Ali'], 'h', 'mural', 3), say: T('Huda paints the mural in 4 h, Ali in 12 h. Which equation gives the time together, t?'), choices: ['1/4 + 1/12 = 1/t', '4 + 12 = t', '(4 + 12)/2 = t'], ans: 0,
          hint: T('Each hour Huda paints 1/4 of the mural.'), right: T('Yes. Then t = 3 hours.'), note: 'In a work problem the [rates|times|workers] add.',
          detect: function (i) { return i === 0 ? [] : ['work-times-add']; } },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. Choose the missing words.') }
      ] },
      /* 5. guided: the solver, correct and incorrect examples, two ways */
      { key: 'guided', groups: ['model', 'mistake', 'twoways'], bank: [
        { group: 'model', dim: 'procedure', claim: 'lcd', screens: [solverTask('model', 'lcd', '1/x + 1/(2x) = 3/4', decide('1/x + 1/(2x) = 3/4'), 'Use the solver: 1/x + 1/(2x) = 3/4.', { ev: 'guided' })] },
        { group: 'model', dim: 'procedure', claim: 'extraneous', screens: [solverTask('model', 'extraneous', '1 + 6/(x - 3) = 18/(x^2 - 3x)', decide('1 + 6/(x - 3) = 18/(x^2 - 3x)'), 'Use the solver: 1 + 6/(x − 3) = 18/(x² − 3x). This one has two candidates.', { ev: 'guided' })] },
        { group: 'mistake', dim: 'concept', claim: 'extraneous', screens: [
          { kind: 'choose', ev: 'guided', fig: compare({ name: 'Sam', lines: [H('x/(x-3) = 3/(x-3) + 2'), 'x = 3 + 2(x − 3)', 'x = 2x − 3', 'x = 3', 'Solution: x = 3'] }, { name: 'Noor', lines: [H('x/(x-3) = 3/(x-3) + 2'), 'x ≠ 3 (banner)', 'x = 3 + 2(x − 3)', 'x = 3: excluded', 'No solution'] }), say: T('Sam and Noor both solve x/(x − 3) = 3/(x − 3) + 2. Who is right?'), choices: ['Sam', 'Noor', 'Both'], ans: 1,
            hint: T('Substitute x = 3 into the first line. What is 3 − 3?'), right: T('Noor. At x = 3 both sides divide by 0, so x = 3 cannot be a solution.'), detect: function (i) { return i === 1 ? [] : ['extraneous-kept']; } },
          { kind: 'choose', ev: 'guided', fig: compare({ name: 'Sam', bad: 4, lines: [H('x/(x-3) = 3/(x-3) + 2'), 'x = 3 + 2(x − 3)', 'x = 2x − 3', 'x = 3', 'Solution: x = 3'] }, { name: 'Noor', lines: [H('x/(x-3) = 3/(x-3) + 2'), 'x ≠ 3 (banner)', 'x = 3 + 2(x − 3)', 'x = 3: excluded', 'No solution'] }), say: T('Did Sam make an algebra mistake?'),
            choices: ['No: his algebra is right, but he skipped the check against the excluded values', 'Yes: he expanded wrongly', 'Yes: he should have cross-multiplied'], ans: 0, hint: T('Check each of Sam’s lines. Which step is missing?'), right: T('Right. The candidate is fine algebra; the check is what rejects it.'),
            detect: function (i) { return i === 0 ? [] : i === 1 ? ['extraneous-as-slip'] : ['cross-multiply-misuse']; } }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'rates', screens: [
          { kind: 'choose', ev: 'guided', fig: compare({ name: 'Omar', lines: ['A: 3 h, B: 6 h', '3 + 6 = 9', 'Together: 9 h'] }, { name: 'Lina', lines: ['A: 3 h, B: 6 h', H('1/3 + 1/6 = 1/t'), '2t + t = 6', 'Together: 2 h'] }), say: T('Omar and Lina find how long the two pumps take together. Who is right?'), choices: ['Omar', 'Lina', 'Both'], ans: 1,
            hint: T('Should two pumps be slower than pump A on its own?'), right: T('Lina. Together they must be faster than the faster pump: under 3 hours.'), detect: function (i) { return i === 1 ? [] : ['work-times-add']; } }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
          { kind: 'choose', ev: 'guided', fig: compare({ name: 'Mei: cross-multiply', lines: [H('3/x = 6/(x+2)'), '3(x + 2) = 6x', 'x = 2'] }, { name: 'Jonas: LCD x(x + 2)', lines: [H('3/x = 6/(x+2)'), '3(x + 2) = 6x', 'x = 2'] }), say: T('Both are correct. Why do they get the same line?'),
            choices: ['Cross-multiplying is multiplying both sides by both denominators', 'It is a coincidence', 'Jonas copied Mei'], ans: 0, hint: T('What do you multiply 3/x by to clear it?'), right: T('Yes. That is why it only works when each side is one fraction.') }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
          { kind: 'choose', ev: 'guided', fig: compare({ name: 'Rami: cross-multiply', lines: [H('2/x + 1 = 3/(x+1)'), '2(x + 1) = 3x', 'x = 2'] }, { name: 'Sofia: LCD x(x + 1)', lines: [H('2/x + 1 = 3/(x+1)'), '2(x + 1) + x(x + 1) = 3x', 'x² + 2 = 0', 'no real solution'] }), say: T('Rami cross-multiplied 2/x + 1 = 3/(x + 1). Check x = 2 in the first line. Who is right?'),
            choices: ['Sofia: the left side has two terms, so cross-multiplying is not allowed', 'Rami: cross-multiplying always works', 'Both'], ans: 0, hint: T('At x = 2 the left side is 2/2 + 1 = 2. The right side is 3/3 = 1.'), right: T('Sofia. Rami lost the + 1.'),
            detect: function (i) { return i === 0 ? [] : ['cross-multiply-misuse']; } }
        ] }
      ] },
      /* 6. on my own */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['check', 'proportion', 'lcd', 'extraneous', 'graph', 'twoways'], bank: [
        isSol('x/(x - 3) = 3/(x - 3) + 2', 3, 1), isSol('x + 6/x = 5', 2, 2), isSol('12/x = x - 1', -3, 0), isSol('4/(x - 1) = 2', 1, 2),
        exclItem('3/(x - 5) = x/(x + 2)', ['x ≠ 5 only', 'x ≠ −5, x ≠ 2', 'x ≠ 0, x ≠ 3'], 2), exclItem('1 + 6/(x - 3) = 18/(x^2 - 3x)', ['x ≠ 3 only', 'x ≠ −3, x ≠ 0', 'x ≠ 0, x ≠ 3, x ≠ 6'], 0),
        support({ group: 'check', dim: 'concept', claim: 'solution', kind: 'tool', tool: 'rqgraph', cfg: { eq: '6/(x + 1) = 3', lo: -4, hi: 5, ylo: -4, yhi: 7, trace: true, start: -3, mark: 'none' }, example: { xs: [-3, -2, -1, 0, 1] }, check: function (st) { return !!st.match; },
          diag: function () { return T('Step x along until both columns are equal.'); }, say: T('Step x along until both sides of 6/(x + 1) = 3 are equal.'), done: T('x = 1: 6/2 = 3.') }), microCheck(),
        solveItem('proportion', 'proportion', '3/x = 6/(x + 2)'), solveItem('proportion', 'proportion', '(x + 1)/4 = (x - 2)/3'), solveItem('proportion', 'proportion', '2/x = 8/(x + 9)'), solveItem('proportion', 'proportion', '(x + 4)/6 = x/2'),
        { group: 'proportion', dim: 'concept', claim: 'proportion', kind: 'choose', fig: eqFig('5/x - 1 = 2/(x + 3)'), say: T('Can you cross-multiply 5/x − 1 = 2/(x + 3)?'), choices: ['Yes: 5(x + 3) = 2x', 'No: the left side has two terms', 'Yes, after moving the 1 nowhere'], ans: 1, detect: function (i) { return i === 1 ? [] : ['cross-multiply-misuse']; } },
        support(solverTask('proportion', 'proportion', '3/x = 6/(x + 2)', decide('3/x = 6/(x + 2)'), 'Use the solver: 3/x = 6/(x + 2). The LCD does what cross-multiplying does.')), microProp(),
        solveItem('lcd', 'lcd', '6/x + 2 = 5'), solveItem('lcd', 'lcd', '1/x + 1/(2x) = 3/4'), solveItem('lcd', 'lcd', '4/(x - 1) - 1 = 2/(x - 1)'), solveItem('lcd', 'lcd', 'x/(x + 4) + 3/x = 1'), solveItem('lcd', 'lcd', '3/(x - 2) + 1 = 4'),
        { group: 'lcd', dim: 'concept', claim: 'lcd', kind: 'choose', fig: { html: '<div class="rq-figeq">' + H('1/x + 1/2 = 1/x + 1/2').split('<span class="rq-op rq-eqs">')[0] + '</span></div>' }, say: T('Simplify the expression 1/x + 1/2. There is no equals sign.'), choices: ['(2 + x)/(2x)', '2 + x', 'x = −2'], ans: 0,
          detect: function (i) { return i === 0 ? [] : ['expression-vs-equation']; } },
        support(solverTask('lcd', 'lcd', '2/(x + 1) + 1 = 5/(x + 1)', decide('2/(x + 1) + 1 = 5/(x + 1)'), 'Use the solver: 2/(x + 1) + 1 = 5/(x + 1).')), microLcd(),
        setItem('extraneous', 'x/(x - 1) - 2 = 1/(x - 1)', 0), setItem('extraneous', '1 + 6/(x - 3) = 18/(x^2 - 3x)', 2), setItem('extraneous', '12/x = x - 1', 1), setItem('extraneous', '1 + 2/(x - 1) = 4/(x^2 - 1)', 3), setItem('extraneous', '(x^2 - 4)/(x - 2) = 4', 1),
        { group: 'extraneous', dim: 'concept', claim: 'extraneous', kind: 'choose', fig: eqFig('x/(x - 4) = 4/(x - 4) + 3', 'x', true), say: T('Ana solves x/(x − 4) = 4/(x − 4) + 3 correctly and gets the candidate x = 4. Why does it appear?'), choices: ['Multiplying by x − 4 is multiplying by 0 when x = 4', 'Ana made an arithmetic mistake', 'x = 4 is a real solution'], ans: 0,
          detect: function (i) { return i === 1 ? ['extraneous-as-slip'] : i === 2 ? ['extraneous-kept'] : []; } },
        support(solverTask('extraneous', 'extraneous', '1 + 6/(x - 3) = 18/(x^2 - 3x)', ['reject:3', 'keep:-6'], 'The candidates are ready: x = 3 and x = −6. Keep or reject each one.', { cfg: { eq: '1 + 6/(x - 3) = 18/(x^2 - 3x)', from: 'check' } })), microExtra(),
        graphItem('4/(x - 1) = 2', [-3, 7, -4, 6], 'pos', 0), graphItem('(x + 5)/x = 2', [-4, 8, -4, 6], 'pos', 0), graphItem('12/x = x - 1', [-6, 7, -8, 8], 'neg', 0), graphItem('6/(x + 1) = 3', [-4, 5, -4, 7], 'pos', 0),
        { group: 'graph', dim: 'concept', claim: 'graph', kind: 'choose', fig: graph('(x^2 - 4)/(x - 2) = 4', [-3, 6, -2, 8], { mark: 'all' }), say: T('Solving (x² − 4)/(x − 2) = 4 gives x = 2. The graphs are shown. How many solutions are there?'), choices: ['None: at x = 2 the left graph has a hole', 'One: x = 2', 'One: x = 4'], ans: 0,
          detect: function (i) { return i === 1 ? ['extraneous-kept'] : ['intersection-y']; } },
        support({ group: 'graph', dim: 'concept', claim: 'graph', kind: 'tool', tool: 'rqgraph', cfg: { eq: '4/(x - 1) = 2', lo: -3, hi: 7, ylo: -4, yhi: 6, trace: true, start: -2, mark: 'none' }, example: { xs: [-2, -1, 0, 1, 2, 3] }, check: function (st) { return !!st.match; },
          diag: function () { return T('Move the dashed line to where the graphs meet.'); }, say: T('Move the dashed line to where the graphs of y = 4/(x − 1) and y = 2 meet.'), done: T('x = 3: the solution is the x-coordinate. Both sides are 2 there.') }), microGraph(),
        flexProp('3/x = 6/(x + 2)', 0), flexProp('2/x = 8/(x + 9)', 1), flexWhen('6/x + 2 = 5', 2), flexWhen('4/(x - 1) - 1 = 2/(x - 1)', 1),
        support(solverTask('twoways', 'flexible', '2/x = 8/(x + 9)', decide('2/x = 8/(x + 9)'), 'Use the solver on the proportion 2/x = 8/(x + 9). Compare its first line with cross-multiplying.', { dim: 'flexible' })), microTwoWays()
      ] },
      /* 7. transfer: write and solve */
      { key: 'transfer', ev: 'transfer', groups: ['work', 'travel'], bank: [
        work(3, 6, ['Pump A', 'Pump B'], 'pool', 'h', 'Pump A fills the AISR pool in 3 hours, pump B in 6 hours. How many hours do they take together?'),
        work(4, 12, ['Huda', 'Ali'], 'mural', 'h', 'Huda can paint the art-room mural in 4 hours; Ali takes 12 hours. Working together, how many hours?'),
        work(10, 15, ['Printer A', 'Printer B'], 'job', 'min', 'One printer prints the yearbook proofs in 10 minutes, another in 15 minutes. Together, how many minutes?'),
        { group: 'work', claim: 'rates', kind: 'choose', fig: card([['Faster worker', '5 h alone'], ['Slower worker', '20 h alone']]), say: T('Two workers take 5 h and 20 h alone. Which is a sensible time for both together?'), choices: ['4 h', '12.5 h', '25 h'], ans: 0, detect: function (i) { return i === 0 ? [] : ['work-times-add']; } },
        { group: 'travel', claim: 'apply', kind: 'dial', ans: 2, data: { value: only('24/(10 + c) = 16/(10 - c)', 'c', true) }, dial: UDIAL, fig: card([['Still water', '10 km/h'], ['Downstream', '24 km'], ['Upstream, same time', '16 km']]),
          say: T('A dhow moves at 10 km/h in still water. It goes 24 km with the current in the same time as 16 km against it. How fast is the current, in km/h? (24/(10 + c) = 16/(10 − c))'), detect: function (v) { return v === 2 ? [] : ['calc-error']; } },
        { group: 'travel', claim: 'apply', kind: 'dial', ans: 6, data: { value: only('120/n - 120/(n + 2) = 5', 'n', true) }, dial: UDIAL, fig: card([['Minibus to Diriyah', '120 SAR shared'], ['If 2 more join', 'each pays 5 SAR less']]),
          say: T('A group shares a 120 SAR minibus to Diriyah. If 2 more friends joined, each would pay 5 SAR less. How many are in the group? (120/n − 120/(n + 2) = 5)'), detect: function (v) { return v === 6 ? [] : v === 8 ? ['valid-rejected'] : ['calc-error']; } },
        { group: 'travel', claim: 'apply', kind: 'dial', ans: 9, data: { value: only('36/s - 36/(s + 3) = 1', 's', true) }, dial: UDIAL, fig: card([['Ride', '36 km'], ['3 km/h faster', '1 hour less']]),
          say: T('Reem cycles 36 km. If she rode 3 km/h faster, she would take 1 hour less. What is her speed in km/h? (36/s − 36/(s + 3) = 1)'), detect: function (v) { return v === 9 ? [] : v === 12 ? ['valid-rejected'] : ['calc-error']; } }
      ] }
    ]
  });
})();
