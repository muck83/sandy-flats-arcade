/* Shared kit for the g10-rat-eq Practice to 100 skills (g23/practice/g10-rat-eq/*.js): equation generators with
   integer solutions, the lesson's misconception tags and tips (so practice slips and lesson evidence speak the same
   language), worked steps with a justification on every line (from the same step-by-step solver the lesson uses),
   question pictures (the intersection graph, the excluded-values banner and the rate bars from g23/rateq.js, drawn only
   when shown) and the whiteboard sketches. Every whiteboard example follows the research order: the excluded values in
   a box that stays on the board; the LCD from the factored denominators; an arrow to EVERY term; solve; check each
   candidate against the box; state the solution set. Incorrect examples to critique: keeping an extraneous solution,
   multiplying only the fractions by the LCD, adding the times in a work problem (Booth et al., 2013); the comparison
   pair: a proportion by cross-multiplying and by the LCD (IES Rec. 3).
   Levels (curriculum/k10/MANIPULATIVES-RESEARCH.md, Module C): L1 (score 0-39) graph view and banner shown; L2 (40-69)
   banner only; L3 (70-89) symbols, check required; L4 (90-100) contexts and quadratic results.
   Every answer is re-derived in audit(): dial answers by brute force over the integers (exact fractions), solution
   sets from the solver's candidates checked against the excluded values. Exposed as window.G23RQ. Our own questions:
   no IXL or textbook wording. */
(function () {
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
  var M = RQ.M, sx = RQ.sx, F = RQ.F;
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function nz(a, b, R) { var v; do { v = ri(a, b, R); } while (v === 0); return v; }
  function fresh(gen, R, recent) { var q = null; for (var g = 0; g < 150; g++) { q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } for (g = 0; g < 50 && !q; g++) q = gen(R); return q; }
  function levelOf(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  var ALL = ['excl', 'lcd', 'expand', 'solve'];
  function solved(eq, v) { return RQ.model({ eq: eq, v: v }, { moves: ALL }); }
  function decide(eq, v) { var st = solved(eq, v); return ALL.concat(st.keys.map(function (k, i) { return (st.valid.indexOf(st.candidates[i]) >= 0 ? 'keep:' : 'reject:') + k; })); }
  function full(eq, v) { return RQ.model({ eq: eq, v: v }, { moves: decide(eq, v) }); }
  function D(eq, v) { return RQ.display(RQ.parseEq(eq, v)); }
  function spoken(s) { return String(s).replace(/(\d)([a-z])\b/g, '$1 $2').replace(/\//g, ' over ').replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/≠/g, ' is not ').replace(/²/g, ' squared').replace(/=/g, ' equals ').replace(/ {2,}/g, ' ').trim(); }
  // a linear factor written for the parser: lin(3) = 'x - 3', lin(-2) = 'x + 2', lin(0) = 'x'
  function lin(r, v) { v = v || 'x'; return r === 0 ? v : v + (r > 0 ? ' - ' + r : ' + ' + -r); }
  function par(r, v) { return r === 0 ? (v || 'x') : '(' + lin(r, v) + ')'; }
  function brute(eq, v) { return RQ.bruteSolve(RQ.parseEq(eq, v), -60, 60); }
  // choices: list[0] is right; shuffled; returns { choices, ans, orig(i) }
  function choose(list, R) { var idx = shuffle(list.map(function (_, i) { return i; }), R); return { choices: idx.map(function (i) { return list[i]; }), ans: idx.indexOf(0), orig: function (i) { return idx[i]; } }; }

  /* ---------- tags and tips (the lesson's tags, plus two practice-only ones) ---------- */
  var TIP = {
    'extraneous-kept': 'That value is an excluded value: it makes a denominator 0, so the original equation has no value there. Reject it.',
    'valid-rejected': 'Only excluded values are rejected. A candidate that is not excluded and makes both sides equal is a solution, even if it is negative or 0.',
    'lcd-partial': 'Multiply EVERY term by the LCD, the whole-number terms too. Otherwise the two sides are no longer equal.',
    'cross-multiply-misuse': 'Cross-multiplying is multiplying both sides by both denominators. It only works when each side is one single fraction; otherwise multiply every term by the LCD.',
    'work-times-add': 'Add the rates, not the times: each hour A does 1/a of the job and B does 1/b. Together they must be faster than the faster one alone.',
    'expression-vs-equation': 'With no equals sign there is nothing to multiply both sides of. Rewrite with a common denominator and keep it.',
    'intersection-y': 'A solution is a value of x: read the x-coordinate where the graphs meet, not the height.',
    'excluded-missed': 'Set every denominator, on both sides, equal to 0 and solve. Factor first; watch the sign: x − 3 = 0 when x = 3.',
    'extraneous-as-slip': 'An extraneous candidate is not an arithmetic mistake: multiplying by an expression that can be 0 can add a candidate that the original equation does not allow.',
    'context-reject': 'The equation also has a negative root, but a number of people or a speed cannot be negative: the context rejects it.',
    'slip': 'Nearly. Check the last step, then substitute your answer into both sides.',
    'calc-error': 'Work one step at a time, then substitute into both sides of the original equation to check.'
  };
  function tip(tag) { return TIP[tag] || ''; }

  /* ---------- pictures (drawn only when shown, from g23/rateq.js) ---------- */
  function htmlNode(html, cls) { var d = document.createElement('div'); d.className = cls || 'rqp-fig'; d.innerHTML = html; return d; }
  function knum(k) { var p = String(k).split('/'); return p.length > 1 ? +p[0] / +p[1] : +p[0]; }
  function window4(eq, v) {
    var st = solved(eq, v), E = RQ.parseEq(eq, v), xs = st.excluded.concat(st.keys.map(knum)).concat([0]), ys = [0];
    st.keys.forEach(function (k, i) { if (st.valid.indexOf(st.candidates[i]) < 0) return; var y = RQ.valueF(E.L, knum(k)); if (isFinite(y)) ys.push(y); });
    return [Math.floor(Math.min.apply(null, xs)) - 3, Math.ceil(Math.max.apply(null, xs)) + 3, Math.floor(Math.min.apply(null, ys)) - 5, Math.ceil(Math.max.apply(null, ys)) + 5];
  }
  function figGraph(eq, v, extra) { return { graph: true, node: function () { var w = window4(eq, v), c = { eq: eq, v: v, lo: w[0], hi: w[1], ylo: w[2], yhi: w[3], mark: 'none', labels: 'none' }; for (var k in extra || {}) c[k] = extra[k]; return htmlNode(G23Fig.rqgraph(c)); } }; }
  function banHtml(eq, v) { var st = solved(eq, v); return '<div class="rq-ban rq-banon"><span class="rq-banlab">Excluded</span><span class="rq-banval">' + (st.excluded.length ? st.excludedText : 'none') + '</span></div>'; }
  function figBanner(eq, v) { return { node: function () { return htmlNode('<div class="rq-figeq">' + banHtml(eq, v) + RQ.eqHtml(RQ.parseEq(eq, v)) + '</div>'); } }; }
  function figBars(a, b, names, unit, job, at) { return { node: function () { return htmlNode(G23Fig.ratebar({ workers: [{ name: names[0], t: a }, { name: names[1], t: b }], unit: unit, job: job, at: at })); } }; }
  function figCard(rows) { return { node: function () { return htmlNode('<div class="rq-card">' + rows.map(function (r) { return '<div><b>' + r[0] + '</b><span>' + r[1] + '</span></div>'; }).join('') + '</div>'); } }; }
  function figCompare(a, b) {
    function col(c) { return '<div class="rq-cmpcol"><b>' + c.name + '</b><ol>' + c.lines.map(function (l, i) { return '<li>' + (i === 0 ? RQ.eqHtml(RQ.parseEq(l, c.v)) : l) + '</li>'; }).join('') + '</ol></div>'; }
    return { node: function () { return htmlNode('<div class="rq-cmp">' + col(a) + (b ? col(b) : '') + '</div>'); } };
  }
  // the picture by level: L1 graph (banner on top), L2 equation under the banner (eq line hidden), L3+ none
  function levelFig(q, eq, v) {
    // L1: the banner, and the graphs of both sides on request, so the
    // picture supports the reasoning without reading the answer off for the student
    if (q.level === 1) { q.fig = { node: function () {
      var w = window4(eq, v), box = htmlNode(banHtml(eq, v), 'rqp-fig rqp-l1'), b = document.createElement('button'), g = function () { b.remove(); box.appendChild(htmlNode(G23Fig.rqgraph({ eq: eq, v: v, lo: w[0], hi: w[1], ylo: w[2], yhi: w[3], mark: 'none' }))); };
      b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = 'Show the graphs of both sides'; b.onclick = g; box.appendChild(b);
      return box; } }; }
    else if (q.level === 2) { q.fig = figBanner(eq, v); q.showEq = false; }
  }

  /* ---------- worked steps ---------- */
  // short justifications, so the worked answer fits a phone screen
  function shortWhy(w) {
    w = String(w || '');
    if (/^multiply every term by /.test(w)) return '× ' + w.slice(23);
    if (/^expand/.test(w)) return 'expand';
    if (/^collect/.test(w)) return 'collect the ' + (w.split(' ')[2] || 'x') + ' terms';
    if (/^divide both sides by /.test(w)) return '÷ ' + w.slice(21);
    if (/^bring/.test(w)) return 'one side 0';
    if (/^zero product/.test(w)) return 'zero product';
    if (/written the other way round/.test(w)) return null;
    return w;
  }
  function stepsOf(eq, v) {
    var st = full(eq, v), out = ['Excluded: ' + (st.excluded.length ? st.excludedText : 'none') + '.'];
    st.lines.forEach(function (l, i) {
      if (i === 0 || l.sol) return;
      if (l.chk) { out.push(l.eq + (l.why === 'keep' ? ' ✓' : ' ✗')); return; }
      var w = shortWhy(l.why); if (w === null) return; out.push(l.eq + (w ? '   (' + w + ')' : ''));
    });
    out.push(st.solution || 'No solution');
    return out;
  }
  /* ---------- whiteboard ink ---------- */
  function TX(x, y, txt, cls, anchor) { return { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': anchor || 'start', cls: cls || 'rq-mid', txt: txt }; }
  function wid(s, size) { var w = 0; String(s).split('').forEach(function (c) { w += /\s/.test(c) ? 0.28 : /[()]/.test(c) ? 0.36 : /[²³]/.test(c) ? 0.38 : /[−+=]/.test(c) ? 0.62 : /[1]/.test(c) ? 0.5 : 0.6; }); return w * size; }
  var SIZE = { 'rq-big': 28, 'rq-mid': 23, 'rq-sm': 19 };
  // an equation with stacked fractions, centred on the line yc; returns { ink, w, centers }
  function eqInk(x0, yc, eq, v, cls) {
    var E = typeof eq === 'string' ? RQ.parseEq(eq, v) : eq, size = SIZE[cls] || 23, ink = [], x = x0, centers = [];
    function op(s) { ink.push(TX(x + 4, yc + size * 0.34, s, cls)); x += wid(s, size) + 8; }
    function side(ts) {
      ts.forEach(function (t, i) {
        if (i > 0) op(t.sg < 0 ? M : '+'); else if (t.sg < 0) op(M);
        if (t.frac) { var w = Math.max(wid(t.numS, size), wid(t.denS, size)) + 10; ink.push(TX(x + w / 2, yc - size * 0.3, t.numS, cls, 'middle')); ink.push({ t: 'line', x1: Math.round(x), y1: yc, x2: Math.round(x + w), y2: yc, cls: 'rq-wbbar' }); ink.push(TX(x + w / 2, yc + size * 1.0, t.denS, cls, 'middle')); centers.push(x + w / 2); x += w + 4; }
        else { var w2 = wid(t.numS, size) + 4; ink.push(TX(x + 2, yc + size * 0.34, t.numS, cls)); centers.push(x + w2 / 2); x += w2 + 2; }
      });
    }
    side(E.L); op('='); side(E.R);
    return { ink: ink, w: x - x0, centers: centers };
  }
  function arrowInk(cx, yTop) { return { t: 'path', d: 'M' + Math.round(cx) + ' ' + (yTop + 22) + ' L' + Math.round(cx) + ' ' + yTop + ' M' + Math.round(cx - 6) + ' ' + (yTop + 8) + ' L' + Math.round(cx) + ' ' + yTop + ' L' + Math.round(cx + 6) + ' ' + (yTop + 8), cls: 'rq-wbarrow' }; }
  function bannerInk(text) { return [{ t: 'rect', x: 352, y: 8, width: 238, height: 42, rx: 10, cls: 'rq-wbban' }, TX(366, 36, 'Excluded: ' + text, 'rq-ban')]; }
  var WHY = {
    multiply: 'Multiply every term by the LCD. Each denominator cancels, and the whole-number terms are multiplied too.',
    expand: 'Expand the brackets and simplify each side.',
    collect: 'Collect the x terms on one side and the numbers on the other.',
    divide: 'Divide both sides by the coefficient.',
    bring: 'Bring every term to one side, so the other side is 0.',
    factor: 'Factor the quadratic.',
    zero: 'If a product is 0, one of the factors is 0. These are only candidates until they are checked.'
  };
  function whySay(why) { var w = String(why || ''); for (var k in WHY) if (w.indexOf(k) === 0 || (k === 'zero' && /zero product/.test(w))) return WHY[k]; return w ? 'Next: ' + w + '.' : ''; }
  // a full solved example: the box, the LCD with an arrow to every term, the working, the check panel, the solution
  function boardSolve(title, eq, v, level, extra) {
    v = v || 'x'; var st = full(eq, v), E = RQ.parseEq(eq, v), steps = [], top = eqInk(20, 50, E, v, 'rq-mid');
    steps.push({ say: 'Let’s solve ' + st.eq + '.', ink: top.ink });
    steps.push({ say: 'First the excluded values: set each denominator equal to 0. ' + (st.excluded.length ? st.excludedText + ' goes in a box that stays on the board.' : 'There are none.'), ink: bannerInk(st.excluded.length ? st.excludedText : 'none') });
    steps.push({ say: 'The LCD is ' + st.lcd + '. ' + WHY.multiply, ink: top.centers.map(function (c) { return arrowInk(c, 94); }).concat([TX(20, 140, '× ' + st.lcd + ' (every term)', 'rq-why')]) });
    var work = st.lines.filter(function (l, i) { return i > 0 && !l.chk && !l.sol; }), gap = work.length > 4 ? 32 : 36, y = 176, grp = level >= 3 ? 2 : 1;
    for (var i = 0; i < work.length; i += grp) {
      var ink = [], say = [];
      work.slice(i, i + grp).forEach(function (l) { ink.push(TX(20, y, l.eq, i + grp >= work.length && l === work[work.length - 1] ? 'rq-mid rq-ok' : 'rq-mid')); y += gap; say.push(whySay(l.why)); });
      steps.push({ say: say.join(' '), ink: ink });
    }
    var cy = 90, chk = [TX(352, cy, 'Check against the box:', 'rq-head')];
    st.keys.forEach(function (k, j) { var s = st.candidates[j], ok = st.valid.indexOf(s) >= 0; cy += 32; chk.push(TX(352, cy, v + ' = ' + s + (ok ? ': ✓ keep' : ': in the box ✗'), 'rq-sm ' + (ok ? 'rq-ok' : 'rq-bad'))); });
    if (st.keys.length) steps.push({ say: st.keys.map(function (k, j) { var s = st.candidates[j]; return st.valid.indexOf(s) >= 0 ? v + ' = ' + s + ' is not in the box, and both sides match: keep it.' : v + ' = ' + s + ' is in the box: it makes a denominator 0, so reject it.'; }).join(' '), ink: chk });
    steps.push({ say: (st.solution || 'No solution') + '. Every candidate was checked before the answer was written.', ink: [TX(352, Math.min(cy + 48, 330), st.solution || 'No solution', 'rq-mid rq-ok')] });
    if (extra) extra(steps, st);
    return { title: title, steps: steps };
  }
  // a correct and an incorrect worked solution side by side (wrong.bad: the wrong line's index)
  function boardCompare(title, wrong, right, why, checkSay, v) {
    var L = 16, Rx = 312, y0 = 34, gap = 40, steps = [];
    function col(c, x) { var ink = [TX(x, y0, c.name, 'rq-head')]; c.lines.forEach(function (l, i) { if (i === 0) [].push.apply(ink, eqInk(x, y0 + 40, l, v, 'rq-sm').ink); else ink.push(TX(x, y0 + 52 + i * gap, l, 'rq-sm')); }); return ink; }
    steps.push({ say: wrong.name + ' and ' + right.name + ' both worked on the same problem. They got different answers.', ink: [{ t: 'line', x1: 300, y1: 16, x2: 300, y2: 330, cls: 'rq-wbaxis' }] });
    steps.push({ say: 'Here is ' + wrong.name + '’s working.', ink: col(wrong, L) });
    steps.push({ say: 'And here is ' + right.name + '’s working.', ink: col(right, Rx) });
    steps.push({ say: checkSay, ink: [TX(L, 318, wrong.verdict, 'rq-sm rq-bad'), TX(Rx, 318, right.verdict, 'rq-sm rq-ok')] });
    var by = y0 + 52 + wrong.bad * gap;
    steps.push({ say: 'What did ' + wrong.name + ' do wrong, and why does it matter? ' + why, ink: [{ t: 'rect', x: L - 8, y: by - 26, width: 284, height: 36, rx: 10, cls: 'rq-wbbad' }] });
    return { title: title, steps: steps };
  }
  // a small graph of both sides: a curve each, the asymptotes dashed, holes open, dots at the solutions
  function graphInk(eq, v, box, win) {
    var E = RQ.parseEq(eq, v), st = solved(eq, v), x0 = box[0], y0 = box[1], W = box[2], H = box[3], lo = win[0], hi = win[1], ylo = win[2], yhi = win[3];
    var X = function (x) { return x0 + (x - lo) / (hi - lo) * W; }, Y = function (y) { return y0 + (yhi - y) / (yhi - ylo) * H; }, ink = [], r6 = function (n) { return Math.round(n * 10) / 10; };
    if (lo < 0 && hi > 0) ink.push({ t: 'line', x1: r6(X(0)), y1: y0, x2: r6(X(0)), y2: y0 + H, cls: 'rq-wbaxis' });
    if (ylo < 0 && yhi > 0) ink.push({ t: 'line', x1: x0, y1: r6(Y(0)), x2: x0 + W, y2: r6(Y(0)), cls: 'rq-wbaxis' });
    var holes = [];
    st.excluded.forEach(function (r) { if (r <= lo || r >= hi) return; var asym = false; ['L', 'R'].forEach(function (sd) { if (!E[sd].some(function (t) { return t.fac.roots.indexOf(r) >= 0; })) return; var a = RQ.valueF(E[sd], r - 1e-6), b = RQ.valueF(E[sd], r + 1e-6); if (isFinite(a) && Math.abs(a - b) < 1e-3 && Math.abs(a) < 1e5) { if (a > ylo && a < yhi) holes.push({ t: 'circle', cx: r6(X(r)), cy: r6(Y(a)), r: 6, cls: 'rq-ring', stroke: sd === 'L' ? '#1F6FB2' : '#C2571A' }); } else asym = true; }); if (asym) ink.push({ t: 'line', x1: r6(X(r)), y1: y0, x2: r6(X(r)), y2: y0 + H, cls: 'rq-wbasym' }); });
    ['L', 'R'].forEach(function (sd) {
      var d = '', pen = false, prev = null, N = 160;
      for (var k = 0; k <= N; k++) { var x = lo + (hi - lo) * k / N, y = RQ.valueF(E[sd], x), den = E[sd].map(function (t) { return Math.sign(RQ.pval(t.den, x)); }).join();
        if (!isFinite(y) || y < ylo - 0.5 || y > yhi + 0.5 || (prev !== null && den !== prev)) { pen = false; prev = den; continue; }
        d += (pen ? 'L' : 'M') + r6(X(x)) + ' ' + r6(Y(y)) + ' '; pen = true; prev = den; }
      if (d) ink.push({ t: 'path', d: d.trim(), cls: sd === 'L' ? 'rq-wbL' : 'rq-wbR' });
    });
    return { ink: ink.concat(holes), X: X, Y: Y };
  }

  window.G23RQ = { RQ: RQ, M: M, sx: sx, F: F, ri: ri, pick: pick, shuffle: shuffle, nz: nz, fresh: fresh, levelOf: levelOf, knum: knum, solved: solved, full: full, decide: decide, D: D, spoken: spoken, lin: lin, par: par, brute: brute, choose: choose,
    TIP: TIP, tip: tip, figGraph: figGraph, figBanner: figBanner, figBars: figBars, figCard: figCard, figCompare: figCompare, levelFig: levelFig, banHtml: banHtml, window4: window4, stepsOf: stepsOf,
    TX: TX, wid: wid, eqInk: eqInk, arrowInk: arrowInk, bannerInk: bannerInk, boardSolve: boardSolve, boardCompare: boardCompare, graphInk: graphInk, WHY: WHY, whySay: whySay };
})();

/* ---------- the question makers and whiteboards for every skill (here, so the mixed review can interleave them) ---------- */
(function () {
  var K = window.G23RQ, RQ = K.RQ, M = K.M, sx = K.sx, F = K.F, ri = K.ri, pick = K.pick, nz = K.nz, lin = K.lin, par = K.par, TX = K.TX;
  var NAMES = ['Sam', 'Noor', 'Omar', 'Lina', 'Mei', 'Jonas', 'Rami', 'Sofia', 'Faisal', 'Huda'];
  function two(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }
  function base(o) {
    var q = { key: o.key, kind: o.kind, level: o.level, eqs: o.eq || null, v: o.v || 'x', text: o.text, say: o.say || K.spoken(o.text), tools: [] };
    if (o.eq && o.showEq !== false) q.eq = [RQ.eqHtml(RQ.parseEq(o.eq, o.v))];
    q.tip = function (t) { return K.tip(t); };
    return q;
  }
  function dialQ(q, ans, det) { q.input = 'dial'; q.ans = ans; q.places = ['t', 'o']; q.signed = true; q.check = function (v) { return v === ans; }; q.detect = function (v) { return v === ans ? null : det(v); }; return q; }
  // choicesHtml: the same text, escaped (g23/practice.js currently blanks a choice button's text when choicesHtml is absent)
  function escH(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function choiceQ(q, list, tags, R) { var c = K.choose(list, R); q.input = 'choice'; q.choices = c.choices; q.choicesHtml = c.choices.map(escH); q.ans = c.ans; q.check = function (i) { return i === c.ans; }; q.detect = function (i) { return i === c.ans ? null : tags[c.orig(i)] || 'calc-error'; }; return q; }
  function uniq(list) { var o = []; list.forEach(function (s) { if (o.indexOf(s) < 0) o.push(s); }); return o; }
  function partialRoots(eq, v) {
    var E = RQ.parseEq(eq, v), L = RQ.lcdOf(E), side = function (ts) { return ts.reduce(function (s, t) { return RQ.padd(s, t.frac ? RQ.piece(t, L, E.v).poly : RQ.pscale(t.num, t.sg)); }, [0]); };
    var P = RQ.psub(side(E.L), side(E.R)), out = []; if (RQ.pdeg(P) < 1) return out;
    for (var x = -60; x <= 60; x++) if (RQ.pval(P, x) === 0) out.push(x); return out;
  }
  function detSolve(eq, v, ans) {
    var st = K.solved(eq, v), part = partialRoots(eq, v);
    return function (n) { if (st.extraneous.indexOf(sx(n)) >= 0) return 'extraneous-kept'; if (part.indexOf(n) >= 0) return 'lcd-partial'; if (n === -ans || Math.abs(n - ans) === 1) return 'slip'; return 'calc-error'; };
  }
  function fit(n) { return Number.isInteger(n) && Math.abs(n) <= 99; }
  function setText(st) { return st.valid.length === 0 ? 'No solution' : st.valid.length === 1 ? 'x = ' + st.valid[0] + ' only' : 'x = ' + st.valid[0] + ' and x = ' + st.valid[1]; }

  /* ---------- equation templates (strings for the parser; every one has integer candidates) ---------- */
  var TPL = {
    // a/(x − p) = c: one solution x = p + k
    simple: function (R) { var c = ri(1, 4, R), k = nz(-5, 5, R), p = nz(-4, 5, R); if (p + k === 0) return null; return { eq: c * k + '/(' + lin(p) + ') = ' + c }; },
    // x/(x − r) = r/(x − r) + m: the only candidate is r, which is excluded
    none: function (R) { var r = ri(2, 7, R), m = ri(2, 4, R); return { eq: 'x/(' + lin(r) + ') = ' + r + '/(' + lin(r) + ') + ' + m }; },
    // x + c/x = d: two valid solutions p and q
    both: function (R) { var p = nz(-6, 7, R), q = nz(-6, 7, R); if (p === q) return null; var c = p * q, d = p + q; return { eq: 'x ' + (c < 0 ? '- ' + -c : '+ ' + c) + '/x = ' + d }; },
    // 1 + a/(x − r) = b/(x² − r²): r is extraneous, −r − a is valid
    sq: function (R) { var r = ri(1, 4, R), a = ri(1, 5, R), o = -r - a; if (o === r || o === -r || o === 0) return null; return { eq: '1 + ' + a + '/(' + lin(r) + ') = ' + 2 * a * r + '/(x^2 - ' + r * r + ')' }; },
    // 1 + a/(x − r) = b/(x² − rx): r is extraneous, s is valid
    xr: function (R) { var r = ri(1, 5, R), s = ri(-7, -1, R); return { eq: '1 + ' + -s + '/(' + lin(r) + ') = ' + -r * s + '/(x^2 - ' + (r === 1 ? '' : r) + 'x)' }; }
  };
  function tpl(names, R) { for (var g = 0; g < 50; g++) { var t = TPL[pick(names, R)](R); if (t) return t.eq; } return 'x/(x - 3) = 3/(x - 3) + 2'; }

  var G = {}, B = {};

  /* ---------- 1. is it a solution? ---------- */
  G.check = function (score, R) {
    var L = K.levelOf(score), eq = tpl(L <= 2 ? ['simple', 'none', 'simple'] : L === 3 ? ['simple', 'none', 'both'] : ['both', 'sq', 'xr'], R), st = K.solved(eq), E = RQ.parseEq(eq);
    var pool = st.valid.map(function (s) { return +s.replace(M, '-'); }).concat(st.excluded.slice(0, 1));
    var wrongV = (st.keys.length ? K.knum(st.keys[0]) : 0) + nz(-3, 3, R); if (st.excluded.indexOf(wrongV) < 0 && !RQ.feq(RQ.valueAt(E.L, F(wrongV)), RQ.valueAt(E.R, F(wrongV)))) pool.push(wrongV);
    var val = pick(pool, R), a = RQ.valueAt(E.L, F(val)), b = RQ.valueAt(E.R, F(val)), truth = !a || !b ? 2 : RQ.feq(a, b) ? 0 : 1;
    var q = base({ key: 'chk:' + eq + '@' + val, kind: 'check', level: L, eq: eq, text: 'Is x = ' + sx(val) + ' a solution? Substitute to check.' });
    var list = ['Yes, it is a solution', 'No: the two sides are not equal', 'No: it makes a denominator 0'], order = [truth].concat([0, 1, 2].filter(function (i) { return i !== truth; }));
    var tags = order.map(function (j) { return truth === 2 && j === 0 ? 'extraneous-kept' : truth === 0 ? 'valid-rejected' : truth === 1 && j === 2 ? 'excluded-missed' : 'calc-error'; });
    choiceQ(q, order.map(function (j) { return list[j]; }), tags, R);
    q.truth = truth; q.val = val;
    K.levelFig(q, eq);
    q.explain = { steps: ['Excluded values: ' + st.excludedText + '.', truth === 2 ? 'x = ' + sx(val) + ' is excluded: a denominator is 0, so the equation has no value there.' : 'Left side at x = ' + sx(val) + ': ' + RQ.fstr(a) + '.', truth === 2 ? 'Not a solution.' : 'Right side at x = ' + sx(val) + ': ' + RQ.fstr(b) + '.', truth === 0 ? 'Both sides are equal: it is a solution.' : truth === 1 ? 'The sides are different: not a solution.' : 'Reject it, whatever the algebra says.'] };
    return q;
  };
  function subst(side, val) { return side.replace(/(\d)x/g, '$1(' + sx(val) + ')').replace(/x/g, val < 0 ? '(' + sx(val) + ')' : sx(val)); }
  B.check = function (q, R) {
    var eq = tpl(['simple', 'both'], R), st = K.solved(eq), E = RQ.parseEq(eq), val = K.knum(st.keys[0]), ex = st.excluded[0], steps = [], top = K.eqInk(20, 50, E, 'x', 'rq-mid');
    steps.push({ say: 'Is x = ' + sx(val) + ' a solution of ' + st.eq + '? Look at the excluded values first.', ink: top.ink.concat(K.bannerInk(st.excludedText)) });
    var a = RQ.valueAt(E.L, F(val)), b = RQ.valueAt(E.R, F(val));
    steps.push({ say: 'x = ' + sx(val) + ' is not in the box, so substitute it into the left side.', ink: [TX(20, 140, 'Left: ' + subst(RQ.sideStr(E.L), val) + ' = ' + RQ.fstr(a), 'rq-sm')] });
    steps.push({ say: 'And into the right side.', ink: [TX(20, 180, 'Right: ' + subst(RQ.sideStr(E.R), val) + ' = ' + RQ.fstr(b), 'rq-sm')] });
    steps.push({ say: 'Both sides are ' + RQ.fstr(a) + ', so x = ' + sx(val) + ' is a solution.', ink: [TX(20, 222, 'Equal: x = ' + sx(val) + ' is a solution ✓', 'rq-mid rq-ok')] });
    steps.push({ say: 'Now test x = ' + sx(ex) + ', the excluded value. A denominator becomes 0, so the left side has no value. It can never be a solution, whatever the algebra says.', ink: [TX(20, 280, 'x = ' + sx(ex) + ': a denominator is 0 → not a solution ✗', 'rq-sm rq-bad')] });
    return { title: 'Substitute into both sides', steps: steps };
  };

  /* ---------- 2. excluded values ---------- */
  G.excluded = function (score, R) {
    var L = K.levelOf(score), p = nz(-6, 6, R), q2, eq, numRoot = null, kind = 'excl';
    do { q2 = nz(-6, 6, R); } while (q2 === p || q2 === -p);
    if (L <= 2) { var useX = R() < 0.5, n = nz(-5, 5, R); if (useX && n !== p) { numRoot = n; eq = '(' + lin(n) + ')/(' + lin(p) + ') = ' + ri(2, 7, R) + '/(' + lin(q2) + ')'; } else eq = ri(1, 9, R) + '/(' + lin(p) + ') = ' + ri(1, 9, R) + '/(' + lin(q2) + ')'; }
    else if (R() < 0.5) { var k = ri(2, 6, R); eq = ri(1, 9, R) + '/(x^2 - ' + k * k + ') = ' + ri(1, 5, R) + '/(' + lin(q2 === k || q2 === -k ? k + 1 : q2) + ')'; kind = 'excl-sq'; }
    else { var m = ri(2, 7, R); eq = '1 + ' + ri(1, 9, R) + '/(' + lin(p === m ? -m : p) + ') = ' + ri(2, 20, R) + '/(x^2 - ' + m + 'x)'; kind = 'excl-xm'; }
    var st = K.solved(eq), E = RQ.parseEq(eq), right = st.excludedText;
    var leftOnly = RQ.bannerText(RQ.excluded({ L: E.L, R: [] }), 'x'), flip = RQ.bannerText(st.excluded.map(function (r) { return -r; }).sort(function (a, b) { return a - b; }), 'x');
    var wrong = [leftOnly, flip];
    if (numRoot !== null) wrong.push(RQ.bannerText([numRoot].concat(st.excluded.slice(1)).sort(function (a, b) { return a - b; }), 'x'));
    wrong.push(RQ.bannerText(st.excluded.slice(1), 'x')); wrong.push(RQ.bannerText(st.excluded.concat([st.excluded[0] === 0 ? 1 : 0]).sort(function (a, b) { return a - b; }), 'x'));
    var list = uniq([right].concat(wrong.filter(function (w) { return w !== right && w !== 'none'; }))).slice(0, 4);
    var q = base({ key: 'ex:' + eq, kind: kind, level: L, eq: eq, text: 'Which values of x are excluded?' });
    choiceQ(q, list, list.map(function () { return 'excluded-missed'; }), R);
    q.explain = { steps: E.L.concat(E.R).filter(function (t) { return t.frac; }).map(function (t) { return 'Denominator ' + t.denS + ' = 0 when x = ' + t.fac.roots.map(sx).join(' or x = ') + '.'; }).concat(['Excluded: ' + right + '. These can never be solutions.']) };
    return q;
  };
  B.excluded = function (q, R) {
    var r = ri(2, 6, R), s = nz(-5, 5, R); if (s === r || s === -r) s = r + 1;
    var eq = ri(1, 9, R) + '/(x^2 - ' + r * r + ') = ' + ri(1, 9, R) + '/(' + lin(s) + ')', st = K.solved(eq), E = RQ.parseEq(eq), steps = [];
    steps.push({ say: 'Which values of x are excluded from ' + st.eq + '? Look at every denominator, on both sides.', ink: K.eqInk(20, 50, E, 'x', 'rq-mid').ink });
    steps.push({ say: 'Factor the first denominator: x² − ' + r * r + ' = (x − ' + r + ')(x + ' + r + '). It is 0 when x = ' + r + ' or x = −' + r + '.', ink: [TX(20, 140, 'x² − ' + r * r + ' = (x − ' + r + ')(x + ' + r + ') = 0', 'rq-sm'), TX(20, 172, '→ x = ' + r + ' or x = −' + r, 'rq-sm')] });
    steps.push({ say: 'The second denominator, ' + E.R[0].denS + ', is 0 when x = ' + sx(s) + '. Watch the sign.', ink: [TX(20, 222, E.R[0].denS + ' = 0 → x = ' + sx(s), 'rq-sm')] });
    steps.push({ say: 'All of them go in the box, and the box stays for the whole problem.', ink: K.bannerInk(st.excludedText) });
    steps.push({ say: 'A numerator can be 0, that is fine. Only denominators give excluded values.', ink: [TX(20, 290, 'Only denominators count.', 'rq-mid rq-ok')] });
    return { title: 'Excluded values: every denominator', steps: steps };
  };

  /* ---------- 3. proportions ---------- */
  G.prop = function (score, R) {
    var L = K.levelOf(score);
    if (L >= 3 && R() < 0.25) {
      var a = ri(2, 9, R), b = ri(2, 9, R), p = nz(-5, 5, R), eqc = a + '/x + 1 = ' + b + '/(' + lin(p) + ')';
      var qc = base({ key: 'cross:' + eqc, kind: 'prop-when', level: L, eq: eqc, text: 'Can you cross-multiply this equation?' });
      choiceQ(qc, ['No: the left side has two terms, so multiply every term by the LCD', 'Yes: cross-multiplying always works', 'Yes: each side has a fraction in it'], ['', 'cross-multiply-misuse', 'cross-multiply-misuse'], R);
      qc.explain = { steps: ['Cross-multiplying is multiplying both sides by both denominators.', 'That only works when each side is ONE fraction.', 'Here the left side is ' + a + '/x + 1: two terms. Multiply every term by the LCD, ' + RQ.lcdOf(RQ.parseEq(eqc)).str + '.'] };
      return qc;
    }
    for (var g = 0; g < 60; g++) {
      var x0 = nz(L >= 4 ? -9 : 1, 12, R), eq;
      if (R() < 0.5) { var pp = ri(-6, 6, R), qq = ri(-6, 6, R); if (pp === qq || x0 + pp <= 0 || x0 + qq <= 0 || pp === 0 && qq === 0) continue; var gg = RQ.gcd(x0 + pp, x0 + qq), A = (x0 + pp) / gg, Bn = (x0 + qq) / gg; if (A > 12 || Bn > 12 || A === Bn) continue; eq = A + '/(' + lin(-pp) + ') = ' + Bn + '/(' + lin(-qq) + ')'; }
      else { var a2 = ri(2, 6, R), b2 = ri(2, 6, R); if (a2 === b2) continue; var m = nz(-3, 4, R), p2 = a2 * m - x0, q3 = b2 * m - x0; if (Math.abs(p2) > 20 || Math.abs(q3) > 20) continue; eq = '(' + lin(-p2) + ')/' + a2 + ' = (' + lin(-q3) + ')/' + b2; }
      var sol = K.brute(eq); if (sol.length !== 1 || sol[0] !== x0 || !fit(x0)) continue;
      var q = base({ key: 'prop:' + eq, kind: 'prop', level: L, eq: eq, text: 'Solve the proportion. What is x?' });
      dialQ(q, x0, detSolve(eq, 'x', x0)); K.levelFig(q, eq);
      q.explain = { steps: K.stepsOf(eq).concat(['Cross-multiplying gives the same first line.']) };
      return q;
    }
    return null;
  };
  B.prop = function (q, R) {
    var x0 = ri(2, 6, R), p = ri(1, 6, R), gg = RQ.gcd(x0, x0 + p), a = x0 / gg, b = (x0 + p) / gg; if (a === b) { a = 1; b = 2; x0 = 2; p = 2; }
    var eq = a + '/x = ' + b + '/(' + lin(-p) + ')', st = K.full(eq), E = RQ.parseEq(eq), steps = [], top = K.eqInk(150, 50, E, 'x', 'rq-mid');
    steps.push({ say: 'Two ways to solve the proportion ' + st.eq + '. First the excluded values.', ink: top.ink.concat(K.bannerInk(st.excludedText)) });
    steps.push({ say: 'Way 1: each side is one fraction, so cross-multiply.', ink: [TX(20, 130, 'Cross-multiply', 'rq-head'), TX(20, 168, st.mulLine, 'rq-mid')] });
    steps.push({ say: 'Way 2: multiply every term by the LCD, ' + st.lcd + '. The denominators cancel and you get the same line: cross-multiplying IS multiplying by both denominators.', ink: [{ t: 'line', x1: 300, y1: 104, x2: 300, y2: 250, cls: 'rq-wbaxis' }, TX(320, 130, '× LCD ' + st.lcd, 'rq-head'), TX(320, 168, st.mulLine, 'rq-mid')] });
    steps.push({ say: 'Solve: ' + st.solveLines.map(function (l) { return l.eq; }).join(', then ') + '. It is not in the box, and both sides match.', ink: [TX(20, 220, st.expLine + '  →  x = ' + x0 + ' ✓', 'rq-mid rq-ok')] });
    steps.push({ say: 'But for 2/x + 1 = 3/(x + 1) the left side is two terms. Cross-multiplying would lose the + 1: only the LCD method works there.', ink: K.eqInk(20, 288, '2/x + 1 = 3/(x + 1)', 'x', 'rq-sm').ink.concat([TX(300, 296, 'two terms: LCD only', 'rq-sm rq-bad')]) });
    return { title: 'A proportion two ways', steps: steps };
  };

  /* ---------- 4. multiply every term by the LCD (linear result) ---------- */
  G.lcd = function (score, R) {
    var L = K.levelOf(score);
    for (var g = 0; g < 80; g++) {
      var t = L <= 1 ? pick(['A', 'B'], R) : L === 2 ? pick(['A', 'B', 'C'], R) : pick(['A', 'B', 'C', 'D'], R), eq, x0;
      if (t === 'A') { x0 = nz(-8, 9, R); var b = ri(1, 5, R), a = ri(1, 9, R), c = a + b * x0; if (!c) continue; eq = a + '/x + ' + b + ' = ' + c + '/x'; }
      else if (t === 'B') { var p = nz(-6, 6, R); x0 = nz(-8, 9, R); var k = x0 - p; if (!k) continue; var b2 = ri(1, 4, R), a2 = ri(1, 9, R), c2 = a2 + b2 * k; if (!c2) continue; eq = a2 + '/(' + lin(p) + ') + ' + b2 + ' = ' + c2 + '/(' + lin(p) + ')'; }
      else if (t === 'C') { x0 = ri(1, 6, R); var m = ri(2, 4, R), a3 = ri(1, 3, R), b3 = ri(1, 3, R), num = a3 * m + b3, den = m * x0, gg = RQ.gcd(num, den); eq = a3 + '/x + ' + b3 + '/(' + m + 'x) = ' + (den / gg === 1 ? num / gg : num / gg + '/' + den / gg); }
      else { var pp = nz(-6, 6, R), qq = nz(-6, 6, R); if (pp === qq) continue; x0 = qq * pp / (pp - qq); if (!Number.isInteger(x0) || x0 === 0 || x0 === -pp) continue; eq = 'x/(' + lin(-pp) + ') + ' + (qq < 0 ? '' : '') + qq + '/x = 1'; eq = eq.replace('+ -', '- '); }
      var sol = K.brute(eq); if (sol.length !== 1 || sol[0] !== x0 || !fit(x0)) continue;
      var q = base({ key: 'lcd:' + eq, kind: 'lcd', level: L, eq: eq, text: 'Solve. Multiply every term by the LCD. What is x?' });
      dialQ(q, x0, detSolve(eq, 'x', x0)); K.levelFig(q, eq); q.explain = { steps: K.stepsOf(eq) };
      return q;
    }
    return null;
  };
  B.lcd = function (q, R) {
    var p = ri(1, 5, R), x0 = ri(1, 7, R), k = x0 + p, b = ri(1, 3, R), a = ri(1, 6, R), c = a + b * k, eq = a + '/(' + lin(-p) + ') + ' + b + ' = ' + c + '/(' + lin(-p) + ')';
    if (R() < 0.4) {
      var nm = two(R), st = K.full(eq), part = a + ' + ' + b + ' = ' + c;
      return K.boardCompare('Multiply every term', { name: nm[0], bad: 1, lines: [eq, part, '?'], verdict: b === c - a ? '' : 'the ' + b + ' was not multiplied' }, { name: nm[1], lines: [eq, st.mulLine, st.expLine, 'x = ' + x0], verdict: 'x = ' + x0 + ' ✓' },
        'The ' + b + ' is a term too. Multiplying an equation by ' + st.lcd + ' means multiplying every term, or the two sides stop being equal.', 'Substitute x = ' + x0 + ' into the first line: both sides are equal, so ' + nm[1] + ' is right.');
    }
    return K.boardSolve('Multiply every term by the LCD', eq, 'x', q.level);
  };

  /* ---------- 5. quadratic results: check both candidates ---------- */
  G.quad = function (score, R) {
    var L = K.levelOf(score), eq = tpl(L <= 2 ? ['both', 'xr', 'none'] : ['both', 'sq', 'xr'], R), st = K.solved(eq), c = st.candidates;
    var right = setText(st), list = [right];
    if (c.length === 2) { list.push('x = ' + c[0] + ' and x = ' + c[1]); c.forEach(function (s) { list.push('x = ' + s + ' only'); }); list.push('No solution'); }
    else { list.push('x = ' + c[0] + ' only'); list.push('No solution'); list.push('Every x except ' + c[0]); }
    list = uniq(list).slice(0, 4);
    var tags = list.map(function (s) { if (s === right) return ''; if (st.extraneous.some(function (e) { return (' ' + s + ' ').indexOf(' x = ' + e + ' ') >= 0; })) return 'extraneous-kept'; if (st.valid.some(function (vv) { return (' ' + s + ' ').indexOf(' x = ' + vv + ' ') < 0; })) return 'valid-rejected'; return 'calc-error'; });
    var q = base({ key: 'quad:' + eq, kind: 'quad', level: L, eq: eq, text: (L <= 2 ? 'Solving gives ' + c.map(function (s) { return 'x = ' + s; }).join(' or ') + '. ' : 'Solve and check every candidate. ') + 'What is the solution?' });
    choiceQ(q, list, tags, R); K.levelFig(q, eq); q.explain = { steps: K.stepsOf(eq) }; q.sol = right;
    return q;
  };
  B.quad = function (q, R) { return K.boardSolve('Two candidates, two checks', tpl(['xr', 'sq', 'both'], R), 'x', q.level); };

  /* ---------- 6. extraneous solutions: which one, and why ---------- */
  G.extra = function (score, R) {
    var L = K.levelOf(score), kind = pick(L <= 2 ? ['which', 'which', 'why', 'graph'] : ['which', 'why', 'graph'], R), eq, st, q, nm = pick(NAMES, R);
    if (kind === 'which') {
      eq = tpl(['sq', 'xr', 'both'], R); st = K.solved(eq); var c = st.candidates;
      q = base({ key: 'xw:' + eq, kind: 'extra-which', level: L, eq: eq, text: 'Solving gives x = ' + c[0] + ' or x = ' + c[1] + '. Which candidate is extraneous?' });
      var right = st.extraneous.length ? 'x = ' + st.extraneous[0] : 'Neither', others = ['x = ' + c[0], 'x = ' + c[1], 'Neither', 'Both'].filter(function (s) { return s !== right; });
      choiceQ(q, [right].concat(others), [''].concat(others.map(function (s) { return s === 'Neither' ? 'extraneous-kept' : 'valid-rejected'; })), R);
      K.levelFig(q, eq);
      q.explain = { steps: ['Excluded values: ' + st.excludedText + '.'].concat(c.map(function (s) { return 'x = ' + s + (st.extraneous.indexOf(s) >= 0 ? ' is excluded: extraneous, reject it.' : ' is not excluded, and both sides match: keep it.'); })) };
    } else if (kind === 'why') {
      eq = tpl(['none'], R); st = K.solved(eq); var r = st.extraneous[0];
      q = base({ key: 'xy:' + eq + nm, kind: 'extra-why', level: L, eq: eq, text: nm + ' solves this correctly and gets the candidate x = ' + r + '. Why does x = ' + r + ' appear if it is not a solution?' });
      choiceQ(q, ['Multiplying by ' + RQ.fmtFactor(r, 'x', true) + ' is multiplying by 0 when x = ' + r, nm + ' made an arithmetic mistake', 'It is a solution: the algebra produced it'], ['', 'extraneous-as-slip', 'extraneous-kept'], R);
      q.explain = { steps: K.stepsOf(eq).concat(['The algebra is right. The step "multiply by ' + RQ.fmtFactor(r, 'x', true) + '" is not reversible when ' + RQ.fmtFactor(r, 'x', true) + ' = 0, so it let in x = ' + r + '.']) };
    } else {
      eq = tpl(['none', 'xr'], R); st = K.solved(eq); var r2 = st.extraneous[0];
      q = base({ key: 'xg:' + eq, kind: 'extra-graph', level: L, eq: eq, text: 'The candidate is x = ' + r2 + '. What do the graphs show there?' });
      choiceQ(q, ['They do not meet: x = ' + r2 + ' is not allowed', 'They cross there: a solution', 'They meet at height ' + r2], ['', 'extraneous-kept', 'intersection-y'], R);
      q.fig = K.figGraph(eq, 'x');
      q.explain = { steps: ['At x = ' + r2 + ' a denominator is 0: the graph has an asymptote or a hole there.', 'Solutions are where the graphs meet. They do not meet at x = ' + r2 + '.', 'So x = ' + r2 + ' is extraneous.'] };
    }
    return q;
  };
  B.extra = function (q, R) {
    var r = ri(2, 5, R), m = ri(2, 3, R), eq = 'x/(' + lin(r) + ') = ' + r + '/(' + lin(r) + ') + ' + m, st = K.full(eq), steps = [];
    var gi = K.graphInk(eq, 'x', [20, 20, 290, 300], [r - 6, r + 6, m - 8, m + 8]);
    steps.push({ say: 'Solve ' + st.eq + '. The box first: ' + st.excludedText + '.', ink: K.eqInk(330, 70, eq, 'x', 'rq-sm').ink.concat(K.bannerInk(st.excludedText)) });
    steps.push({ say: 'Multiply every term by ' + st.lcd + ' and solve: the only candidate is x = ' + r + '.', ink: [TX(330, 130, st.mulLine, 'rq-sm'), TX(330, 162, st.expLine, 'rq-sm'), TX(330, 194, 'x = ' + r, 'rq-sm')] });
    steps.push({ say: 'Here are both sides as graphs: blue is the left side, orange the right side.', ink: gi.ink });
    steps.push({ say: 'At x = ' + r + ' both graphs shoot off along the dashed asymptote. They never meet there.', ink: [TX(gi.X(r) + 6, 44, 'x = ' + r + '?', 'rq-sm rq-bad')] });
    steps.push({ say: 'x = ' + r + ' is in the box. It is extraneous: the equation has no solution. Multiplying by ' + st.lcd + ' was multiplying by 0 at x = ' + r + '.', ink: [TX(330, 240, 'x = ' + r + ' is in the box ✗', 'rq-sm rq-bad'), TX(330, 284, 'No solution', 'rq-mid rq-ok')] });
    return { title: 'Why the graph disagrees', steps: steps };
  };

  /* ---------- 7. solve graphically ---------- */
  G.graph = function (score, R) {
    var L = K.levelOf(score);
    if (L >= 3 && R() < 0.3) {
      var k = ri(1, 5, R), hole = R() < 0.5, mm = hole ? 2 * k : 2 * k + nz(-3, 3, R), eqh = '(x^2 - ' + k * k + ')/(' + lin(k) + ') = ' + mm, sth = K.solved(eqh);
      if (!hole && mm - k === k) mm += 1;
      eqh = '(x^2 - ' + k * k + ')/(' + lin(k) + ') = ' + mm; sth = K.solved(eqh);
      var qh = base({ key: 'hole:' + eqh, kind: 'graph-hole', level: L, eq: eqh, text: 'Use the graphs of both sides. How many solutions are there?' });
      var right = sth.valid.length ? 'One: x = ' + sth.valid[0] : 'None: the meeting point is a hole';
      var others = sth.valid.length ? ['None: the meeting point is a hole', 'One: x = ' + mm] : ['One: x = ' + k, 'One: x = ' + mm];
      choiceQ(qh, [right].concat(others), ['', sth.valid.length ? 'valid-rejected' : 'extraneous-kept', 'intersection-y'], R);
      qh.fig = K.figGraph(eqh, 'x'); qh.explain = { steps: ['The left side is (x − ' + k + ')(x + ' + k + ')/(x − ' + k + '): the line y = x + ' + k + ' with a hole at x = ' + k + ' (excluded).', 'It meets y = ' + mm + ' where x + ' + k + ' = ' + mm + ', so at x = ' + (mm - k) + '.', sth.valid.length ? 'x = ' + (mm - k) + ' is not excluded: one solution.' : 'But x = ' + k + ' is the hole: no solution.'] };
      return qh;
    }
    for (var g = 0; g < 60; g++) {
      var eq, x0, y0, ask = '';
      if (R() < 0.6) { var c = nz(-4, 4, R), kk = nz(-5, 5, R), p = nz(-4, 4, R); x0 = p + kk; y0 = c; eq = c * kk + '/(' + lin(p) + ') = ' + c; }
      else { var r1 = ri(1, 6, R), r2 = ri(-6, -1, R), d = r1 + r2, cc = -r1 * r2; ask = R() < 0.5 ? 'pos' : 'neg'; x0 = ask === 'pos' ? r1 : r2; y0 = cc / x0; eq = cc + '/x = x' + (d === 0 ? '' : d > 0 ? ' - ' + d : ' + ' + -d); }
      if (x0 === y0 || !Number.isInteger(y0)) continue;
      var sol = K.brute(eq); if (sol.indexOf(x0) < 0) continue;
      var q = base({ key: 'gr:' + eq + ask, kind: 'graph', level: L, eq: eq, text: 'The graphs of both sides are drawn. Read ' + (ask ? 'the ' + (ask === 'pos' ? 'positive' : 'negative') + ' solution' : 'the solution') + ' from the graph.' });
      dialQ(q, x0, function (v) { return v === y0 ? 'intersection-y' : Math.abs(v - x0) === 1 ? 'slip' : 'calc-error'; });
      q.fig = K.figGraph(eq, 'x'); q.showEq = false; q.y0 = y0; q.explain = { steps: ['The graphs meet at (' + sx(x0) + ', ' + sx(y0) + ').', 'The solution is the x-coordinate: x = ' + sx(x0) + '.', 'Check: both sides are ' + sx(y0) + ' when x = ' + sx(x0) + '.'] };
      return q;
    }
    return null;
  };
  B.graph = function (q, R) {
    var c = ri(2, 4, R), k = ri(1, 3, R), p = ri(-2, 1, R), x0 = p + k, eq = c * k + '/(' + lin(p) + ') = ' + c, win = [p - 5, p + 6, -4, c + 5], gi = K.graphInk(eq, 'x', [20, 20, 300, 300], win), steps = [];
    steps.push({ say: 'Solve ' + K.D(eq) + ' with a graph. Draw y = ' + RQ.sideStr(RQ.parseEq(eq).L) + ' in blue and y = ' + c + ' in orange.', ink: gi.ink.concat(K.eqInk(350, 60, eq, 'x', 'rq-sm').ink) });
    steps.push({ say: 'The solution is where the graphs meet.', ink: [{ t: 'circle', cx: Math.round(gi.X(x0)), cy: Math.round(gi.Y(c)), r: 7 }] });
    steps.push({ say: 'Read the x-coordinate: go straight down to the x-axis. x = ' + x0 + '. The height, ' + c + ', is the value both sides share, not the solution.', ink: [{ t: 'line', x1: Math.round(gi.X(x0)), y1: Math.round(gi.Y(c)), x2: Math.round(gi.X(x0)), y2: Math.round(gi.Y(0)), cls: 'rq-wbasym' }, TX(gi.X(x0) + 6, gi.Y(0) + 24, 'x = ' + x0, 'rq-sm rq-ok')] });
    steps.push({ say: 'Check: substitute x = ' + x0 + '. The left side is ' + c * k + '/' + k + ' = ' + c + ', the same as the right side.', ink: [TX(350, 150, 'x = ' + x0 + ': ' + c * k + '/' + k + ' = ' + c + ' ✓', 'rq-sm rq-ok'), TX(350, 200, 'Solution: x = ' + x0, 'rq-mid rq-ok')] });
    return { title: 'Where the graphs meet', steps: steps };
  };

  /* ---------- 8. work and rate ---------- */
  var PAIRS = [[3, 6], [4, 12], [6, 12], [10, 15], [12, 24], [6, 3], [20, 30], [12, 6], [5, 20], [15, 10], [8, 24], [30, 20], [9, 18], [36, 12], [40, 10], [12, 4], [24, 12], [18, 9], [14, 35], [21, 28]];
  var JOBS = [['Pump A', 'Pump B', 'fill the AISR pool', 'pool', 'h'], ['Huda', 'Ali', 'paint the art-room mural', 'mural', 'h'], ['The old printer', 'The new printer', 'print the yearbook proofs', 'job', 'min'], ['Faisal', 'Mei', 'mark the quiz papers', 'job', 'min'], ['Tap A', 'Tap B', 'fill the water tank', 'tank', 'min'], ['Noor', 'Jonas', 'set up the science fair', 'job', 'h']];
  G.work = function (score, R) {
    var L = K.levelOf(score), pr = pick(PAIRS, R), a = pr[0], b = pr[1], t = a * b / (a + b), j = pick(JOBS, R), u = j[4], unit = u === 'h' ? 'hours' : 'minutes';
    if (L >= 4 && R() < 0.5) {
      var q4 = base({ key: 'wk2:' + a + ',' + b + j[0], kind: 'work-other', level: L, text: j[0] + ' and ' + j[1] + ' together ' + j[2] + ' in ' + t + ' ' + unit + '. ' + j[0] + ' alone takes ' + a + ' ' + unit + '. How many ' + unit + ' does ' + j[1] + ' take alone?' });
      dialQ(q4, b, function (v) { return v === a - t || v === t - a || v === a + t || v === 2 * t - a ? 'work-times-add' : Math.abs(v - b) === 1 ? 'slip' : 'calc-error'; });
      q4.a = a; q4.b = b; q4.t = t; q4.find = 'b';
      q4.explain = { steps: ['Rates add: 1/' + a + ' + 1/b = 1/' + t + '.', 'Multiply every term by the LCD, ' + a * t + 'b: ' + t + 'b + ' + a * t + ' = ' + a + 'b.', (a - t) + 'b = ' + a * t + ', so b = ' + b + '.', 'Check: 1/' + a + ' + 1/' + b + ' = 1/' + t + ' ✓'] };
      return q4;
    }
    var q = base({ key: 'wk:' + a + ',' + b + j[0], kind: 'work', level: L, text: j[0] + ' can ' + j[2] + ' in ' + a + ' ' + unit + '. ' + j[1] + ' takes ' + b + ' ' + unit + '. Working together, how many ' + unit + ' will it take?' });
    dialQ(q, t, function (v) { return v === a + b || v === (a + b) / 2 || v === Math.abs(a - b) ? 'work-times-add' : Math.abs(v - t) === 1 ? 'slip' : 'calc-error'; });
    q.a = a; q.b = b; q.t = t;
    if (L === 1) q.fig = K.figBars(a, b, [j[0], j[1]], u, j[3], 1); else if (L === 2) q.fig = K.figCard([[j[0], a + ' ' + u + ' alone'], [j[1], b + ' ' + u + ' alone'], ['Together', '? ' + u]]);
    var lc = RQ.lcm(RQ.lcm(a, b), 1);
    q.explain = { steps: ['Each ' + (u === 'h' ? 'hour' : 'minute') + ': ' + j[0] + ' does 1/' + a + ' of the ' + j[3] + ', ' + j[1] + ' does 1/' + b + '.', 'Rates add: 1/' + a + ' + 1/' + b + ' = 1/t.', 'Multiply every term by the LCD, ' + lc + 't: ' + (lc / a === 1 ? '' : lc / a) + 't + ' + (lc / b === 1 ? '' : lc / b) + 't = ' + lc + '.', (lc / a + lc / b) + 't = ' + lc + ', so t = ' + t + '.', 'Reasonable: ' + t + ' is less than ' + Math.min(a, b) + ', the faster one alone.'] };
    return q;
  };
  B.work = function (q, R, cmp) {
    var pr = pick([[3, 6], [4, 12], [6, 12], [6, 3], [12, 4]], R), a = pr[0], b = pr[1], t = a * b / (a + b), steps = [], cw = 300 / Math.max(a, b), y1 = 40, y2 = 100, y3 = 160;
    function bar(y, n, fill, cls) { var ink = [], w = 300 / n; for (var i = 0; i < n; i++) ink.push({ t: 'rect', x: Math.round(130 + i * w), y: y, width: Math.round(w), height: 34, cls: i < fill ? cls : 'rq-wbcell' }); return ink; }
    if (cmp || R() < 0.35) {
      var nm = two(R);
      return K.boardCompare('Rates add, times do not', { name: nm[0], bad: 1, lines: ['1/' + a + ' + 1/' + b + ' = 1/t', a + ' + ' + b + ' = ' + (a + b), 'together: ' + (a + b) + ' h'], verdict: (a + b) + ' h: slower than alone?' }, { name: nm[1], lines: ['1/' + a + ' + 1/' + b + ' = 1/t', (a * b / a) + 't + ' + (a * b / b) + 't = ' + a * b, (a + b) + 't = ' + a * b, 't = ' + t + ' h'], verdict: t + ' h ✓' },
        'Adding the times makes two workers slower than one. Each hour their RATES add: 1/' + a + ' + 1/' + b + ' of the job.', 'Is it reasonable? Two workers together must be faster than the faster one alone, ' + Math.min(a, b) + ' h. Only ' + nm[1] + '’s answer is.');
    }
    steps.push({ say: 'A takes ' + a + ' hours alone, so each hour A does 1/' + a + ' of the job: one of ' + a + ' cells.', ink: [TX(20, y1 + 24, 'A: ' + a + ' h', 'rq-sm')].concat(bar(y1, a, 1, 'rq-wbA')) });
    steps.push({ say: 'B takes ' + b + ' hours, so each hour B does 1/' + b + '.', ink: [TX(20, y2 + 24, 'B: ' + b + ' h', 'rq-sm')].concat(bar(y2, b, 1, 'rq-wbB')) });
    var ink3 = [TX(20, y3 + 24, 'Together', 'rq-sm')], x = 130; for (var h = 0; h < t; h++) { ink3.push({ t: 'rect', x: Math.round(x), y: y3, width: Math.round(300 / a), height: 34, cls: 'rq-wbA' }); x += 300 / a; ink3.push({ t: 'rect', x: Math.round(x), y: y3, width: Math.round(300 / b), height: 34, cls: 'rq-wbB' }); x += 300 / b; }
    steps.push({ say: 'Together, each hour fills 1/' + a + ' + 1/' + b + '. After ' + t + ' hours the bar is exactly full: the rates add.', ink: ink3 });
    steps.push({ say: 'As an equation: 1/' + a + ' + 1/' + b + ' = 1/t. Multiply every term by the LCD, ' + a * b / RQ.gcd(a, b) + 't, and solve.', ink: K.eqInk(20, 240, '1/' + a + ' + 1/' + b + ' = 1/t', 't', 'rq-sm').ink.concat([TX(220, 250, '→  t = ' + t + ' h', 'rq-mid rq-ok')]) });
    steps.push({ say: 'Reasonable? ' + t + ' hours is faster than A alone, ' + Math.min(a, b) + ' hours, as two workers should be. ' + (a + b) + ' hours would be slower than either one.', ink: [TX(20, 316, t + ' h < ' + Math.min(a, b) + ' h ✓    not ' + (a + b) + ' h ✗', 'rq-sm rq-ok')] });
    return { title: 'Rates add', steps: steps };
  };

  /* ---------- 9. distance, speed and shared cost ---------- */
  G.travel = function (score, R) {
    var L = K.levelOf(score), kind = pick(L <= 2 ? ['current', 'current', 'cost'] : ['current', 'cost', 'speed'], R), q, eq, v, ans, neg = null;
    if (kind === 'current') {
      var s = pick([8, 10, 12, 15, 20], R), c = ri(1, Math.min(5, s - 2), R), T = ri(2, 3, R), d1 = T * (s + c), d2 = T * (s - c); v = 'c'; ans = c;
      eq = d1 + '/(' + s + ' + c) = ' + d2 + '/(' + s + ' - c)';
      q = base({ key: 'tr:' + eq, kind: 'travel', level: L, text: 'A dhow sails at ' + s + ' km/h in still water. It goes ' + d1 + ' km with the current in the same time as ' + d2 + ' km against it. How fast is the current, in km/h?' });
    } else if (kind === 'cost') {
      for (var g = 0; g < 40; g++) { var n = ri(3, 8, R), k = ri(1, 3, R), diff = ri(2, 10, R), tot = diff * n * (n + k) / k; if (Number.isInteger(tot) && tot <= 400) break; }
      v = 'n'; ans = n; neg = -n - k; eq = tot + '/n - ' + tot + '/(n + ' + k + ') = ' + diff;
      q = base({ key: 'tr:' + eq, kind: 'travel', level: L, text: 'Some friends share a ' + tot + ' SAR minibus to Diriyah equally. If ' + k + ' more joined, each would pay ' + diff + ' SAR less. How many friends are there?' });
    } else {
      for (var g2 = 0; g2 < 40; g2++) { var sp = ri(4, 15, R), kk = ri(1, 4, R), hh = ri(1, 2, R), dd = hh * sp * (sp + kk) / kk; if (Number.isInteger(dd) && dd <= 200) break; }
      v = 's'; ans = sp; neg = -sp - kk; eq = dd + '/s - ' + dd + '/(s + ' + kk + ') = ' + hh;
      q = base({ key: 'tr:' + eq, kind: 'travel', level: L, text: 'Reem cycles ' + dd + ' km. If she rode ' + kk + ' km/h faster, the ride would take ' + hh + (hh === 1 ? ' hour' : ' hours') + ' less. What is her speed, in km/h?' });
    }
    var brute = K.brute(eq, v).filter(function (x) { return x > 0; }); if (brute.length !== 1 || brute[0] !== ans) return null;
    dialQ(q, ans, function (x) { return neg !== null && (x === -neg || x === neg) ? 'context-reject' : Math.abs(x - ans) === 1 ? 'slip' : 'calc-error'; });
    q.eqs = eq; q.v = v; q.neg = neg;
    if (L <= 2) q.fig = K.figCard([['Equation', K.D(eq, v)], ['Unknown', v]]);
    var steps = K.stepsOf(eq, v).filter(function (l) { return !/[✓✗]$/.test(l) && !/^Solution/.test(l); });
    steps.push(neg !== null ? v + ' = ' + sx(neg) + ' is not excluded, but ' + (kind === 'cost' ? 'a number of people' : 'a speed') + ' cannot be negative: ' + v + ' = ' + ans + '.' : 'Not excluded, and both sides match: ' + v + ' = ' + ans + '.');
    q.explain = { steps: ['Equation: ' + K.D(eq, v)].concat(steps) };
    return q;
  };
  B.travel = function (q, R) {
    var n = ri(3, 6, R), k = 2, diff = pick([4, 6, 8], R), tot = diff * n * (n + k) / k, eq = tot + '/n - ' + tot + '/(n + ' + k + ') = ' + diff, st = K.solved(eq, 'n'), steps = [];
    steps.push({ say: 'A ' + tot + ' SAR minibus is shared by n friends: each pays ' + tot + '/n. With ' + k + ' more, each pays ' + tot + '/(n + ' + k + '), which is ' + diff + ' SAR less.', ink: K.eqInk(20, 50, eq, 'n', 'rq-mid').ink.concat(K.bannerInk(st.excludedText)) });
    steps.push({ say: 'Multiply every term by the LCD, ' + st.lcd + '.', ink: [TX(20, 130, st.mulLine, 'rq-sm')] });
    var y = 166; st.lines.slice(2).forEach(function (l) { if (l.chk || l.sol) return; steps.push({ say: K.whySay(l.why), ink: [TX(20, y, l.eq, 'rq-sm')] }); y += 34; });
    steps.push({ say: 'Neither candidate is in the box. But the context matters too: there cannot be ' + sx(-n - k) + ' friends. So n = ' + n + '.', ink: [TX(330, 140, 'n = ' + sx(-n - k) + ': not a number of people ✗', 'rq-sm rq-bad'), TX(330, 176, 'n = ' + n + ' ✓', 'rq-mid rq-ok')] });
    return { title: 'From a story to an equation', steps: steps };
  };

  /* ---------- 10. find the error; expression or equation? ---------- */
  G.fix = function (score, R) {
    var L = K.levelOf(score), kind = pick(L <= 2 ? ['expr', 'line', 'cross'] : ['expr', 'line', 'kept', 'cross', 'work'], R), q, nm = pick(NAMES, R);
    if (kind === 'expr') {
      var a = ri(1, 7, R), c = ri(2, 6, R), b = ri(1, 5, R), ex = a + '/x + ' + b + '/' + c;
      q = base({ key: 'fx:' + ex, kind: 'fix-expr', level: L, text: 'Simplify the expression ' + ex + '. (There is no equals sign.)' });
      q.eq = ['<span class="rq-eqn">' + RQ.sideHtml(RQ.parseEq(ex + ' = 0').L) + '</span>'];
      choiceQ(q, ['(' + a * c + ' + ' + b + 'x)/(' + c + 'x)', a * c + ' + ' + b + 'x', 'x = ' + sx(-a * c) + '/' + b, '(' + (a + b) + ')/(x + ' + c + ')'], ['', 'expression-vs-equation', 'expression-vs-equation', 'calc-error'], R);
      q.explain = { steps: ['An expression: no equals sign, so nothing to multiply both sides of.', 'Use a common denominator, ' + c + 'x: ' + a * c + '/(' + c + 'x) + ' + b + 'x/(' + c + 'x).', 'Add the numerators and keep the denominator: (' + a * c + ' + ' + b + 'x)/(' + c + 'x), with x ≠ 0.'] };
    } else if (kind === 'line') {
      for (var g = 0; g < 40; g++) { var x0 = nz(-6, 7, R), cc = ri(2, 6, R), bb = ri(1, 5, R); if (cc === bb) continue; var aa = (cc - bb) * x0; if (aa > 0) break; }
      var eq = aa + '/x + ' + bb + ' = ' + cc, wrong = RQ.fstr(F(aa + bb, cc));
      q = base({ key: 'fl:' + eq + nm, kind: 'fix-line', level: L, eq: eq, text: nm + ' writes: Line 1: ' + K.D(eq) + '. Line 2: ' + (aa + bb) + ' = ' + cc + 'x. Line 3: x = ' + wrong + '. Where is the mistake?' });
      choiceQ(q, ['Line 2: the ' + bb + ' was not multiplied by x', 'Line 3: the division is wrong', 'There is no mistake'], ['', 'calc-error', 'lcd-partial'], R);
      q.explain = { steps: ['Multiply EVERY term by x: ' + aa + ' + ' + bb + 'x = ' + cc + 'x.', 'Collect: ' + aa + ' = ' + (cc - bb) + 'x, so x = ' + x0 + '.', nm + ' left the ' + bb + ' alone, so Line 2 is not equivalent to Line 1.'] };
      q.err = { eq: eq, partial: (aa + bb) + ' = ' + cc + 'x', wrong: wrong, x0: x0 };
    } else if (kind === 'kept') {
      var eq2 = tpl(['none'], R), st = K.full(eq2), r = st.extraneous[0];
      q = base({ key: 'fk:' + eq2 + nm, kind: 'fix-kept', level: L, eq: eq2, text: nm + ' solves this: ' + st.mulLine + ', ' + st.expLine + ', so x = ' + r + '. ' + nm + ' writes "Solution: x = ' + r + '". Is that right?' });
      choiceQ(q, ['No: x = ' + r + ' is excluded, so there is no solution', 'Yes: the algebra is right', 'No: the LCD was wrong'], ['', 'extraneous-kept', 'calc-error'], R);
      q.explain = { steps: K.stepsOf(eq2) };
    } else if (kind === 'cross') {
      var a2 = ri(2, 9, R), b2 = ri(2, 9, R), p2 = nz(-5, 5, R), eq3 = a2 + '/x + 1 = ' + b2 + '/(' + lin(p2) + ')';
      q = base({ key: 'fc:' + eq3 + nm, kind: 'fix-cross', level: L, eq: eq3, text: nm + ' cross-multiplies and writes ' + a2 + RQ.fmtFactor(p2, 'x') + ' = ' + b2 + 'x. Is that a correct first step?' });
      choiceQ(q, ['No: the + 1 was lost; multiply every term by the LCD instead', 'Yes: cross-multiplying always works', 'Yes: there is one fraction on each side'], ['', 'cross-multiply-misuse', 'cross-multiply-misuse'], R);
      q.explain = { steps: ['Cross-multiplying only works when each side is one fraction.', 'The left side is ' + a2 + '/x + 1: two terms.', 'Multiply every term by ' + RQ.lcdOf(RQ.parseEq(eq3)).str + ': ' + a2 + RQ.fmtFactor(p2, 'x') + ' + x' + RQ.fmtFactor(p2, 'x') + ' = ' + b2 + 'x.'] };
    } else {
      var pr = pick(PAIRS, R);
      q = base({ key: 'fw:' + pr + nm, kind: 'fix-work', level: L, text: nm + ' says: "One pump fills the tank in ' + pr[0] + ' h and another in ' + pr[1] + ' h, so together they take ' + (pr[0] + pr[1]) + ' h." What is wrong?' });
      choiceQ(q, ['Together they must be faster than either one: add rates, 1/' + pr[0] + ' + 1/' + pr[1] + ' = 1/t', 'Nothing is wrong', 'The times should be averaged: ' + (pr[0] + pr[1]) / 2 + ' h'], ['', 'work-times-add', 'work-times-add'], R);
      q.explain = { steps: ['Rates add, not times.', '1/' + pr[0] + ' + 1/' + pr[1] + ' = 1/t, so t = ' + pr[0] * pr[1] / (pr[0] + pr[1]) + ' h.', 'That is faster than ' + Math.min(pr[0], pr[1]) + ' h, the faster pump alone, as it should be.'] };
    }
    return q;
  };
  B.fix = function (q, R) {
    var nm = two(R);
    if (q.kind === 'fix-work') return B.work(q, R, true);
    if (q.kind === 'fix-expr') {
      var a = ri(1, 5, R), c = ri(2, 5, R), steps = [];
      steps.push({ say: 'Expression or equation? 1/x + ' + a + '/' + c + ' has no equals sign: it is an expression.', ink: [TX(20, 60, '1/x + ' + a + '/' + c, 'rq-big')] });
      steps.push({ say: nm[0] + ' multiplied through by ' + c + 'x and wrote 1·' + c + ' + ' + a + 'x. That changes the value: there are no two sides to keep equal.', ink: [TX(20, 130, nm[0] + ': ' + c + ' + ' + a + 'x', 'rq-mid rq-bad'), TX(330, 130, '✗ value changed', 'rq-sm rq-bad')] });
      steps.push({ say: nm[1] + ' used the common denominator ' + c + 'x and kept it.', ink: [TX(20, 200, nm[1] + ': ' + c + '/(' + c + 'x) + ' + a + 'x/(' + c + 'x) = (' + c + ' + ' + a + 'x)/(' + c + 'x)', 'rq-sm rq-ok')] });
      steps.push({ say: 'Multiplying every term by the LCD is for equations. For an expression, rewrite over a common denominator and keep it.', ink: [TX(20, 280, 'Equation: × LCD.  Expression: keep the denominator.', 'rq-sm')] });
      return { title: 'Expression or equation?', steps: steps };
    }
    if (q.kind === 'fix-kept') {
      var r = ri(2, 6, R), m = ri(2, 4, R), eq = 'x/(' + lin(r) + ') = ' + r + '/(' + lin(r) + ') + ' + m, st = K.full(eq);
      return K.boardCompare('Check against the box', { name: nm[0], bad: 3, lines: [eq, st.mulLine, 'x = ' + r, 'Solution: x = ' + r], verdict: 'x = ' + r + ' makes ÷ 0' }, { name: nm[1], lines: [eq, 'box: x ≠ ' + r, st.mulLine, 'x = ' + r + ': in the box', 'No solution'], verdict: 'No solution ✓' },
        'The algebra is fine, but x = ' + r + ' makes the denominators 0. ' + nm[0] + ' skipped the check against the excluded values, so kept an extraneous solution.', 'Substitute x = ' + r + ' into the first line: ' + r + ' − ' + r + ' = 0 in a denominator. The left side has no value, so ' + nm[1] + ' is right.');
    }
    var x0 = ri(2, 5, R), cc = ri(3, 6, R), bb = ri(1, cc - 1, R), aa = (cc - bb) * x0, eq2 = aa + '/x + ' + bb + ' = ' + cc;
    return K.boardCompare('Multiply every term', { name: nm[0], bad: 1, lines: [eq2, (aa + bb) + ' = ' + cc + 'x', 'x = ' + RQ.fstr(F(aa + bb, cc))], verdict: 'the ' + bb + ' was skipped' }, { name: nm[1], lines: [eq2, aa + ' + ' + bb + 'x = ' + cc + 'x', aa + ' = ' + (cc - bb) + 'x', 'x = ' + x0], verdict: 'x = ' + x0 + ' ✓' },
      'Multiplying an equation by x means multiplying every term. ' + nm[0] + ' did not multiply the ' + bb + ', so Line 2 is a different equation.', 'Substitute x = ' + x0 + ': ' + aa + '/' + x0 + ' + ' + bb + ' = ' + cc + '. ' + nm[1] + ' is right.');
  };

  // make(score, R, recent) for one skill: a fresh question tagged with its skill
  K.gen = G; K.board = B; K.partialRoots = partialRoots;
  K.maker = function (name) { return function (score, R, recent) {
    var q = K.fresh(function (R2) { return G[name](score, R2); }, R, recent); if (!q) return q; q.skill = name;
    // a question about a graph: the legend names both sides, so the equation line is not repeated; on a phone the
    // worked answer leaves the graph out so it fits the screen
    if (q.fig && q.fig.graph) q.showEq = false;
    if (q.fig && !q.explain.fig) { var gf = q.fig; q.explain.fig = { node: function () { return window.innerWidth < 700 ? document.createElement('div') : gf.node(); } }; }
    return stack(q); }; };
  K.boarder = function (name) { return function (q, R) { return stackBoard(B[name](q, R)); }; };
  // display text shows fractions stacked: plain 3/4 or 2/(x + 1) become {{frac}} tokens (G23Frac.auto, g23/practice.js)
  // in the question, the worked steps, the tips, the drawn choices and the whiteboard; choices and say stay plain text
  function A(s) { var Fr = window.G23Frac; return Fr && Fr.auto ? Fr.auto(s) : s; }
  function stack(q) {
    q.text = A(q.text);
    if (q.explain && q.explain.steps) q.explain.steps = q.explain.steps.map(A);
    if (q.choicesHtml) q.choicesHtml = q.choicesHtml.map(A);
    var tp = q.tip; if (tp) q.tip = function (t) { return A(tp(t)); };
    return q;
  }
  function stackBoard(b) {
    if (!b || !b.steps) return b;
    b.title = A(b.title);
    b.steps.forEach(function (s) { s.say = A(s.say); (s.ink || []).forEach(function (k) { if (k.t === 'text' && k.txt != null) k.txt = A(k.txt); }); });
    return b;
  }
  // audit: re-derive the answer from the question's own equation
  K.audit = function (q) {
    if (q.input === 'choice') {
      if (!(q.ans >= 0 && q.ans < q.choices.length)) return 'no right choice';
      var right = q.choices[q.ans];
      if (q.kind === 'check') { var E = RQ.parseEq(q.eqs), a = RQ.valueAt(E.L, F(q.val)), b = RQ.valueAt(E.R, F(q.val)), t = !a || !b ? 2 : RQ.feq(a, b) ? 0 : 1; if (right !== ['Yes, it is a solution', 'No: the two sides are not equal', 'No: it makes a denominator 0'][t]) return 'check keyed wrong'; }
      if (/^excl/.test(q.kind) && right !== K.solved(q.eqs).excludedText) return 'excluded keyed wrong';
      if (q.kind === 'quad') { var br = K.brute(q.eqs), want = br.length === 0 ? 'No solution' : br.length === 1 ? 'x = ' + sx(br[0]) + ' only' : null; if (want && right !== want) return 'solution set keyed wrong: ' + right + ' vs ' + want; if (!want && br.some(function (x) { return right.indexOf('x = ' + sx(x)) < 0; })) return 'solution set misses a solution'; }
      if (q.kind === 'extra-which') { var st = K.solved(q.eqs); if (right !== (st.extraneous.length ? 'x = ' + st.extraneous[0] : 'Neither')) return 'extraneous keyed wrong'; if (st.extraneous.some(function (e) { return K.brute(q.eqs).indexOf(+e.replace(M, '-')) >= 0; })) return 'extraneous is a solution'; }
      if (q.kind === 'graph-hole') { var b2 = K.brute(q.eqs); if ((b2.length === 0) !== /^None/.test(right)) return 'hole keyed wrong'; }
      return '';
    }
    if (!Number.isInteger(q.ans)) return 'not a whole-number answer';
    if (q.eqs && /^(prop|lcd|travel)$/.test(q.kind)) { var s = K.brute(q.eqs, q.v).filter(function (x) { return q.kind !== 'travel' || x > 0; }); if (s.length !== 1 || s[0] !== q.ans) return 'brute force gives ' + s.join(',') + ', key ' + q.ans; }
    if (q.kind === 'graph' && K.brute(q.eqs).indexOf(q.ans) < 0) return 'graph answer is not a solution';
    if (q.kind === 'work' && K.brute('1/' + q.a + ' + 1/' + q.b + ' = 1/t', 't').join() !== String(q.ans)) return 'work answer';
    if (q.kind === 'work-other' && K.brute('1/' + q.a + ' + 1/b = 1/' + q.t, 'b').join() !== String(q.ans)) return 'work answer (other worker)';
    return '';
  };
})();
