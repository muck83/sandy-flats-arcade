/* Shared kit for the g10-rat-expr Practice to 100 skills (g23/practice/g10-rat-expr/*.js): factor and polynomial
   arithmetic, stacked-fraction text and HTML, the lesson's misconception tags and tips (so practice slips and lesson
   evidence speak the same language), the question picture and the whiteboard sketches. Exposed as window.G23RatX.
   Our own questions: no IXL or textbook wording.
   Levels follow the research (Grade 10 Integrated Math, Module B): L1 (score 0-39) the factor chips shown (the
   g23/ratexpr.js still picture) with a numerical twin in the caption (12/18 = 2/3, 2/7 + 3/7, 2/3 ÷ 4/5); the
   component's live "check with x = 2" row is shown only where it cannot give the answer away (which part divides out),
   because evaluating the choices at x = 2 would otherwise pick the answer; the number check is in every worked answer
   and whiteboard instead; L2 (40-69) the factored strip only; L3 (70-89) symbols, often expanded so factoring is part of the work;
   L4 (90-100) opposites, trinomials and three-term LCDs.
   Answers: choices of expressions, shown as stacked fractions, or a dial (signed) for excluded values, coefficients
   and values. g23/practice.js writes choice buttons as plain text, so the picture (fig.node) re-draws the buttons of its
   own card as stacked fractions once they exist (q.choicesHtml; the plain text stays as the accessible label).
   Whiteboards (research step 5): factor the top and the bottom in colour, write the excluded values in a box at the top
   that stays to the end, divide out factor pairs in matching colours, multiply out, and check one x-value in both
   forms; incorrect examples (cancel-terms with a number check, subtract-sign with the missing brackets, add-across
   beside 1/2 + 1/3 ≠ 2/5) and two correct methods for adding compared for efficiency. */
(function () {
  var M = '−', SUP = ['', '', '²', '³', '⁴'];
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function nz(a, b, R) { var v; do { v = ri(a, b, R); } while (v === 0); return v; }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function levelOf(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function sx(n) { return n < 0 ? M + Math.abs(n) : String(n); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function lcm(a, b) { return Math.abs(a * b) / gcd(a, b); }
  // distinct nonzero integers in [lo, hi]
  function distinct(n, lo, hi, R, avoid) { var out = [], g = 0; avoid = avoid || []; while (out.length < n && g++ < 500) { var v = ri(lo, hi, R); if (v && out.indexOf(v) < 0 && avoid.indexOf(v) < 0) out.push(v); } return out; }

  /* ---------- factors and polynomials ---------- */
  // a linear factor ax + b; rev: written number first (2 − x)
  function F(a, b, rev) { return { a: a, b: b, rev: !!rev }; }
  function X(b) { return F(1, b); }
  function lt(f) {
    if (!f.a) return sx(f.b);
    var xa = Math.abs(f.a) === 1 ? 'x' : Math.abs(f.a) + 'x';
    if (f.rev && f.b) return sx(f.b) + (f.a < 0 ? ' ' + M + ' ' : ' + ') + xa;
    var xs = (f.a < 0 ? M : '') + xa;
    return f.b ? xs + (f.b < 0 ? ' ' + M + ' ' : ' + ') + Math.abs(f.b) : xs;
  }
  function same(f, g) { return f.a === g.a && f.b === g.b; }
  function root(f) { return f.a ? -f.b / f.a + 0 : null; }
  // a product of factors as text: '2(x + 3)', 'x²(x − 1)', '(x + 1)²', '−(x + 4)'
  function prod(k, list) {
    var lins = [];
    (list || []).forEach(function (f) { if (!f.a) k *= f.b; else lins.push(f); });
    var nx = lins.filter(function (f) { return f.a === 1 && !f.b; }).length, groups = [];
    lins.filter(function (f) { return !(f.a === 1 && !f.b); }).forEach(function (f) { var g = groups.filter(function (h) { return same(h.f, f) && h.f.rev === f.rev; })[0]; if (g) g.n++; else groups.push({ f: f, n: 1 }); });
    var many = groups.length + (nx ? 1 : 0) + (k !== 1 ? 1 : 0) > 1;
    var body = (nx ? 'x' + SUP[nx > 1 ? nx : 0] : '') + groups.map(function (g) { var t = lt(g.f); return (many || g.n > 1) && g.f.b ? '(' + t + ')' + SUP[g.n > 1 ? g.n : 0] : t + SUP[g.n > 1 ? g.n : 0]; }).join('');
    if (!body) return sx(k);
    return (k === 1 ? '' : k === -1 ? M : sx(k)) + body;
  }
  function pOf(f) { return f.a ? [f.b, f.a] : [f.b]; }
  function trim(p) { p = p.slice(); while (p.length > 1 && !p[p.length - 1]) p.pop(); for (var i = 0; i < p.length; i++) p[i] = p[i] || 0; return p; }
  function pMul(p, q) { var r = []; for (var i = 0; i < p.length; i++) for (var j = 0; j < q.length; j++) r[i + j] = (r[i + j] || 0) + p[i] * q[j]; return trim(r); }
  function pAdd(p, q, s) { var r = []; for (var i = 0; i < Math.max(p.length, q.length); i++) r[i] = (p[i] || 0) + (s == null ? 1 : s) * (q[i] || 0); return trim(r); }
  function pProd(k, list) { return (list || []).reduce(function (acc, f) { return pMul(acc, pOf(f)); }, [k == null ? 1 : k]); }
  function pEval(p, t) { var v = 0; for (var i = p.length - 1; i >= 0; i--) v = v * t + p[i]; return v; }
  function pText(p) {
    p = trim(p); var out = [];
    for (var i = p.length - 1; i >= 0; i--) { var c = p[i]; if (!c) continue; var a = Math.abs(c), body = i === 0 ? String(a) : (a === 1 ? '' : a) + 'x' + SUP[i]; out.push(out.length ? (c < 0 ? ' ' + M + ' ' : ' + ') + body : (c < 0 ? M : '') + body); }
    return out.length ? out.join('') : '0';
  }
  function topPM(s) { s = String(s); var d = 0; for (var i = 0; i < s.length; i++) { var c = s[i]; if (c === '(') d++; else if (c === ')') d--; else if (!d && (c === '+' || c === M) && s[i - 1] === ' ') return true; } return false; }
  function wrapN(s) { return topPM(s) ? '(' + s + ')' : s; }
  function wrapD(s) { if (topPM(s)) return '(' + s + ')'; if (/^−?\d+$/.test(s) || /^x[²³]?$/.test(s) || /^\([^()]*\)[²³]?$/.test(s)) return s; return '(' + s + ')'; }
  // an expression {t (plain text, the accessible label), h (stacked HTML)} from a top and a bottom (strings)
  function frH(n, d, cls) { return '<span class="rx-f' + (cls ? ' ' + cls : '') + '"><span class="rx-n">' + n + '</span><span class="rx-d">' + d + '</span></span>'; }
  // q: the same expression for display text (question, steps, tips, whiteboards), a {{frac:top|bottom}} token that
  // g23/practice.js and whiteboard.js draw stacked; t stays plain (choices compare and read it)
  function Q(n, d) { return d == null || String(d) === '1' ? String(n) : '{{frac:' + n + '|' + d + '}}'; }
  function E(n, d) { if (d == null || d === '1') return { t: String(n), h: String(n), q: String(n) }; return { t: wrapN(n) + '/' + wrapD(d), h: frH(n, d), q: Q(n, d) }; }
  function fracAt(n, d) { if (!d) return 'undefined'; var g = gcd(n, d) || 1; n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return d === 1 ? sx(n) : sx(n) + '/' + d; }
  // fracAt for display: a stacked token
  function fracQ(n, d) { if (!d) return 'undefined'; var g = gcd(n, d) || 1; n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return d === 1 ? sx(n) : Q(sx(n), d); }
  function spoken(s) { return String(s).replace(/≠/g, ' is not ').replace(/²/g, ' squared').replace(/³/g, ' cubed').replace(/\//g, ' over ').replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ').replace(/÷/g, ' divided by ').replace(/×/g, ' times ').replace(/ {2,}/g, ' ').trim(); }
  // an x for number checks that keeps every listed factor nonzero
  function safeT(fs, avoid) { var c = [2, 3, 4, 5, 1, 6, 7, -1, -2]; for (var i = 0; i < c.length; i++) { var t = c[i]; if (fs.every(function (f) { return f.a * t + f.b !== 0; }) && (avoid || []).indexOf(t) < 0) return t; } return 10; }

  /* ---------- the lesson's misconception tags ---------- */
  var TIP = {
    'cancel-terms': 'Only factors (things multiplied) divide out, never terms (things added). Check with a number: at x = 2, {{frac:x + 3|x + 5}} is {{frac:5|7}}, not {{frac:3|5}}.',
    'cancel-partial': 'Dividing by a number divides EVERY term on top: {{frac:2x + 6|2}} = x + 3. Take the number out as a factor first: {{frac:2(x + 3)|2}}.',
    'cancel-to-zero': 'A factor divided by itself is 1, not 0. When every factor on top has gone, the top is 1.',
    'excluded-dropped': 'Excluded values come from the ORIGINAL denominators (and, when dividing, the divisor’s top), found before anything divides out. They stay excluded.',
    'excluded-numerator': 'Only a denominator cannot be 0. A zero of the numerator just makes the value 0.',
    'opposite-not-seen': '(a − x) is the opposite of (x − a): at any x they are like 3 and −3. Opposite factors divide to −1.',
    'add-across': 'Fractions add only when the pieces are the same size: make the denominators the same, then add the numerators. {{frac:1|2}} + {{frac:1|3}} is {{frac:5|6}}, not {{frac:2|5}}.',
    'subtract-sign': 'Subtract EVERY term of the second numerator: put it in brackets, then −(x − 2) = −x + 2.',
    'divide-no-reciprocal': 'To divide, keep the first fraction and multiply by the reciprocal of the second (flip the second, not the first).',
    'lcd-product-only': 'The LCD needs each factor only as often as it appears in one denominator. The product of the denominators works, but it repeats the shared factor.',
    'missed-error': 'Check each line against the one before: was only a whole factor divided out, and was every term of a subtracted top changed?',
    'slip': 'Nearly. Check the arithmetic in your last step.',
    'calc-error': 'Factor first, then check your answer with one value of x in both forms.'
  };
  function tip(tag) { return TIP[tag] || ''; }

  /* ---------- question helpers ---------- */
  function base(key, kind, level, text, say) { return { key: key, kind: kind, level: level, text: text, say: say || spoken(text), tools: [] }; }
  // opts: [{ t, h, ok, tag }] (from E(...) plus ok/tag); keepOrder for yes/no
  function choiceQ(q, opts, R, keepOrder) {
    var seen = {}; opts = opts.filter(function (o) { if (seen[o.t]) return false; seen[o.t] = 1; return true; });
    var o = keepOrder ? opts : shuffle(opts, R);
    q.input = 'choice'; q.choices = o.map(function (x) { return x.t; }); q.choicesHtml = o.map(function (x) { return x.h || x.t; }); q.ans = o.map(function (x) { return !!x.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return o[i] && !o[i].ok ? o[i].tag || 'calc-error' : null; };
    q.tip = tip; q.places = null; q.signed = false;
    return q;
  }
  function opt(e, ok, tag) { return { t: e.t, h: e.h, ok: !!ok, tag: tag }; }
  function dialQ(q, ans, det) {
    q.input = 'dial'; q.ans = ans; q.places = ['t', 'o']; q.signed = true;
    q.check = function (v) { return v === ans; };
    q.detect = function (v) { if (v === ans) return null; var t = det && det(v); return t || (Math.abs(v - ans) === 1 ? 'slip' : 'calc-error'); };
    q.tip = tip;
    return q;
  }
  // the question's picture: html (stacked) or, at L1-L2, the component's still picture of cfg; caption under it
  function figQ(q, html, cfg, cap) {
    q.figHtml = html;
    q.fig = { node: function () {
      var box = document.createElement('div'); box.className = 'rx-q';
      box.innerHTML = (cfg && window.G23Fig && G23Fig.ratexpr ? G23Fig.ratexpr(cfg) : html) + (cap ? '<span class="rx-cap">' + (window.G23Frac ? G23Frac.html(cap) : cap) + '</span>' : '');
      setTimeout(function () {
        var card = box.closest && box.closest('.pr-card'); if (!card || !q.choicesHtml) return;
        var bs = card.querySelectorAll('.pr-choices .g23-choice');
        if (bs.length !== q.choicesHtml.length) return;
        [].forEach.call(bs, function (b, i) { if (q.choicesHtml[i] !== q.choices[i]) { b.innerHTML = '<span class="rx-inline">' + (window.G23Frac ? G23Frac.html(q.choicesHtml[i]) : q.choicesHtml[i]) + '</span>'; b.setAttribute('aria-label', q.choices[i]); } });
      }, 0);
      return box;
    } };
    return q;
  }
  // a ratexpr cfg from factor lists (expand: 'n', 'd' or 'nd')
  function cfgOf(n, d, o) { o = o || {}; var c = { num: n.map(lt), den: d.map(lt) }; if (o.expand) c.expand = o.expand; c.twin = !!o.twin; c.excl = o.excl !== false; return c; }
  function fracHtml(n, d, o) { o = o || {}; var top = o.expandN ? pText(pProd(1, n)) : prod(1, n), bot = o.expandD ? pText(pProd(1, d)) : prod(1, d); return frH(top, bot); }

  /* ---------- whiteboard drawing ---------- */
  var CW = 12.4, CWS = 10.6;
  function TX(x, y, txt, cls, anchor) { return { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': anchor || 'start', cls: cls || 'rx-wb', txt: txt }; }
  // the width of a string in the whiteboard hand font, by character class (em = 27 px, or 22 px when small)
  function wOf(s, cw) {
    // a {{frac:n|d}} token (drawn stacked by g23/whiteboard.js at 0.82 size) is as wide as its wider part, plus padding
    var em0 = cw === CWS ? 22 : 27, tw = 0; s = String(s).replace(/\{\{frac:([^{}|]*)\|([^{}]*)\}\}/g, function (_, n, d) { tw += Math.max(wOf(n, cw), wOf(d, cw)) * 0.82 + em0 * 0.3; return ''; });
    return tw + wOf0(s, cw);
  }
  function wOf0(s, cw) { var em = cw === CWS ? 22 : 27, w = 0; String(s).split('').forEach(function (c) { w += c === ' ' ? 0.26 : /[()·.,:;'’|1il]/.test(c) ? 0.3 : /[²³]/.test(c) ? 0.3 : /[−+=≠×÷<>→]/.test(c) ? 0.56 : /[A-Zmw]/.test(c) ? 0.6 : 0.47; }); return w * em; }
  // a part (top or bottom) is a string or a list of pieces { t, c (colour 0-2), id }
  function pieces(p) { return typeof p === 'string' || typeof p === 'number' ? [{ t: String(p) }] : p; }
  function partW(p, cw) { return pieces(p).reduce(function (a, x) { return a + wOf(x.t, cw); }, 0); }
  // a row: segments (strings or { n, d } fractions) laid out from x at baseline-ish y; returns { ink, pos, w }
  function row(segs, x, y, small) {
    var cw = small ? CWS : CW, cls = small ? 'rx-wbs' : 'rx-wb', ink = [], pos = {}, cx = x;
    segs.forEach(function (s) {
      if (typeof s === 'string') { var lead = s.match(/^ */)[0]; if (s.trim()) ink.push(TX(cx + wOf(lead, cw), y + 9, s.trim(), cls)); cx += wOf(s, cw); return; }
      var nw = partW(s.n, cw), dw = partW(s.d, cw), W = Math.max(nw, dw) + 12;
      [['n', nw, y - 9], ['d', dw, y + 27]].forEach(function (pp) { var px = cx + (W - pp[1]) / 2; pieces(s[pp[0]]).forEach(function (pc) { ink.push(TX(px, pp[2], pc.t, cls + (pc.c != null ? ' rx-wbt' + pc.c : ''))); if (pc.id) pos[pc.id] = { x: px, y: pp[2], w: wOf(pc.t, cw), c: pc.c }; px += wOf(pc.t, cw); }); });
      ink.push({ t: 'line', x1: Math.round(cx + 2), y1: y, x2: Math.round(cx + W - 2), y2: y, cls: 'rx-wbbar' });
      cx += W + 6;
    });
    return { ink: ink, pos: pos, w: cx - x };
  }
  function strike(p) { return { t: 'line', x1: Math.round(p.x - 2), y1: Math.round(p.y - 2), x2: Math.round(p.x + p.w + 2), y2: Math.round(p.y - 14), cls: 'rx-wbc' + (p.c || 0) }; }
  function exclBox(vals, x) { var t = vals.length ? vals.map(function (v) { return 'x ≠ ' + numT(v); }).join(',  ') : 'none'; x = x || 600 - 16 - wOf(t, CWS) - 20; return [{ t: 'rect', x: Math.round(x), y: 8, width: Math.round(wOf(t, CWS) + 24), height: 34, rx: 8, cls: 'rx-wbbox' }, TX(x + 12, 31, t, 'rx-wbs rx-wbx')]; }
  function numT(v) { if (Number.isInteger(v)) return sx(v); return fracAt(Math.round(v * 6), 6); }
  // a board from rows: [{ segs, why, say, small, extra(ink) }]; rows stack down the board
  function boardRows(title, rows, o) {
    o = o || {}; var steps = [], y = o.y0 || 70, x0 = o.x0 || 24;
    rows.forEach(function (r) {
      var hasFrac = r.segs.some(function (s) { return typeof s !== 'string'; }), h = hasFrac ? (r.small ? 68 : 72) : (r.small ? 34 : 40);
      var yy = y + (hasFrac ? 0 : -4), L = row(r.segs, x0, yy, r.small), ink = L.ink.slice();
      if (r.why) ink.push(TX(Math.min(590, x0 + L.w + 14), yy + (hasFrac ? 8 : 9), r.why, 'rx-wbw'));
      if (r.extra) ink = ink.concat(r.extra(L.pos));
      steps.push({ say: r.say, ink: ink, pos: L.pos });
      y += h;
    });
    return { title: title, steps: steps.map(function (s) { return { say: s.say, ink: s.ink }; }) };
  }

  window.G23RatX = { M: M, ri: ri, nz: nz, pick: pick, shuffle: shuffle, levelOf: levelOf, sx: sx, gcd: gcd, lcm: lcm, distinct: distinct,
    F: F, X: X, lt: lt, same: same, root: root, prod: prod, pOf: pOf, pMul: pMul, pAdd: pAdd, pProd: pProd, pEval: pEval, pText: pText, wrapN: wrapN, wrapD: wrapD,
    frH: frH, E: E, Q: Q, fracAt: fracAt, fracQ: fracQ, spoken: spoken, safeT: safeT, TIP: TIP, tip: tip, base: base, choiceQ: choiceQ, opt: opt, dialQ: dialQ, figQ: figQ, cfgOf: cfgOf, fracHtml: fracHtml,
    TX: TX, row: row, strike: strike, exclBox: exclBox, numT: numT, boardRows: boardRows, CW: CW };
})();

/* ---------- the question makers and whiteboards for every skill (here, so the mixed review can interleave them) ---------- */
(function () {
  var K = window.G23RatX, ri = K.ri, nz = K.nz, pick = K.pick, sx = K.sx, M = K.M, F = K.F, X = K.X, lt = K.lt, prod = K.prod, E = K.E, opt = K.opt, TX = K.TX;
  var NAMES = ['Sam', 'Noor', 'Omar', 'Lina', 'Mei', 'Jonas', 'Rami', 'Ji-woo', 'Sofia', 'Faisal', 'Dana', 'Yusuf'];
  function lvScore(L) { return L === 1 ? 10 : L === 2 ? 50 : L === 3 ? 80 : 95; }

  /* ---- dividing out: pairs of the same (or opposite) factor, numbers by their common factor ---- */
  function cancelAll(n, d) {
    var top = n.map(function (f) { return { f: f, gone: false }; }), bot = d.map(function (f) { return { f: f, gone: false }; }), k = 1, pairs = [];
    top.forEach(function (t, i) {
      if (!t.f.a) return;
      for (var j = 0; j < bot.length; j++) { var b = bot[j]; if (b.gone || !b.f.a) continue;
        if (K.same(t.f, b.f)) { t.gone = b.gone = true; pairs.push([i, j, 1]); return; }
        if (t.f.a === -b.f.a && t.f.b === -b.f.b) { t.gone = b.gone = true; k = -k; pairs.push([i, j, -1]); return; } }
    });
    top.forEach(function (t, i) { if (t.f.a || t.gone) return; for (var j = 0; j < bot.length; j++) { var b = bot[j]; if (!b.gone && !b.f.a && b.f.b === t.f.b) { t.gone = b.gone = true; pairs.push([i, j, 1]); return; } } });
    var kn = 1, kd = 1; top.forEach(function (t) { if (!t.gone && !t.f.a) { kn *= t.f.b; t.gone = true; } }); bot.forEach(function (b) { if (!b.gone && !b.f.a) { kd *= b.f.b; b.gone = true; } });
    var g = K.gcd(kn, kd); kn /= g; kd /= g; if (kd < 0) { kn = -kn; kd = -kd; }
    var n2 = top.filter(function (t) { return !t.gone; }).map(function (t) { return t.f; }), d2 = bot.filter(function (b) { return !b.gone; }).map(function (b) { return b.f; });
    return { k: k * kn, kd: kd, n: n2, d: d2, pairs: pairs };
  }
  function resultE(c) { var top = prod(c.k, c.n), bot = c.d.length || c.kd !== 1 ? prod(c.kd, c.d) : null; return E(top, bot); }
  function exprE(n, d, o) { o = o || {}; var top = o.expN ? K.pText(K.pProd(1, n)) : prod(1, n), bot = o.expD ? K.pText(K.pProd(1, d)) : prod(1, d); return E(top, bot === '1' ? null : bot); }
  // a number fraction as an expression, reduced: 3/5, −2, 1/4
  function numE(n, d) { var s = K.fracAt(n, d), m = /^(−?\d+)\/(\d+)$/.exec(s); return m ? { t: s, h: K.frH(m[1], m[2]), q: K.Q(m[1], m[2]) } : { t: s, h: s, q: s }; }
  function roots(fs) { var out = []; fs.forEach(function (f) { var r = K.root(f); if (r != null && out.indexOf(r) < 0) out.push(r); }); return out.sort(function (a, b) { return a - b; }); }
  function valAt(n, d, t) { return K.fracAt(K.pEval(K.pProd(1, n), t), K.pEval(K.pProd(1, d), t)); }
  // valAt for display (a stacked token)
  function valQ(n, d, t) { return K.fracQ(K.pEval(K.pProd(1, n), t), K.pEval(K.pProd(1, d), t)); }

  // whiteboard: simplify n/d step by step (expanded parts first when expN/expD)
  function boardSimplify(title, n, d, o) {
    o = o || {}; var c = cancelAll(n, d), steps = [], col = {}, ci = 0;
    c.pairs.forEach(function (p) { col['n' + p[0]] = col['d' + p[1]] = ci++ % 3; });
    function piecesOf(list, side) { var out = []; var many = list.filter(function (f) { return f.a; }).length > 1 || list.some(function (f) { return !f.a; }); list.forEach(function (f, i) { var t = f.a && f.b && (many || list.length > 1) ? '(' + lt(f) + ')' : lt(f); out.push({ t: t, c: col[side + i], id: side + i }); }); return out.length ? out : [{ t: '1' }]; }
    var start = exprE(n, d, o), x0 = 24;
    var r1 = K.row([{ n: o.expN ? K.pText(K.pProd(1, n)) : prod(1, n), d: o.expD ? K.pText(K.pProd(1, d)) : prod(1, d) }], x0, 92);
    steps.push({ say: 'Simplify ' + start.q + '.', ink: r1.ink });
    var r2 = K.row(['= ', { n: piecesOf(n, 'n'), d: piecesOf(d, 'd') }], x0 + r1.w + 10, 92);
    steps.push({ say: o.expN || o.expD ? 'Factor the top and the bottom. Each bracket is now one factor.' : 'The top and the bottom are already factored. Each bracket is one factor.', ink: r2.ink.concat(c.pairs.length ? [TX(x0, 160, 'matching colours: the same factor on top and bottom', 'rx-wbw')] : []) });
    var ex = roots(d);
    steps.push({ say: 'Before anything divides out, write the excluded values: the bottom cannot be 0, so ' + (ex.length ? ex.map(function (v) { return 'x ≠ ' + K.numT(v); }).join(' and ') : 'nothing is excluded') + '. They stay in the box to the end.', ink: K.exclBox(ex) });
    var sk = []; c.pairs.forEach(function (p) { if (r2.pos['n' + p[0]]) sk.push(K.strike(r2.pos['n' + p[0]])); if (r2.pos['d' + p[1]]) sk.push(K.strike(r2.pos['d' + p[1]])); });
    var opp = c.pairs.some(function (p) { return p[2] < 0; });
    steps.push({ say: c.pairs.length ? 'Divide out each pair: a factor over itself is 1' + (opp ? ', and an opposite pair is −1' : '') + '. Terms are never crossed out.' : 'No factor is on both the top and the bottom, so nothing divides out. Terms are never crossed out.', ink: sk });
    var res = resultE(c), r3 = K.row(['= ', res.t.indexOf('/') >= 0 ? { n: prod(c.k, c.n), d: prod(c.kd, c.d) } : res.t], x0, 210);
    steps.push({ say: 'What is left: ' + res.q + ', with the excluded values still in the box.', ink: r3.ink.map(function (s) { if (s.t === 'text') s.cls += ' good'; return s; }) });
    var t = K.safeT(n.concat(d)), a = valQ(n, d, t), b = valQ(c.n.concat([F(0, c.k)]), c.d.concat([F(0, c.kd)]), t);
    steps.push({ say: 'Check with x = ' + t + ': the start is ' + a + ' and the answer is ' + b + '. They match.', ink: [TX(x0, 300, 'Check x = ' + t + ':  start = ' + a + ',  answer = ' + b + '  ✓', 'rx-wbs good')] });
    return { title: title, steps: steps };
  }
  // whiteboard: a correct and an incorrect worked example side by side; lines are segment lists
  function boardCompare(title, wrong, right, why, checks) {
    var steps = [], L = 16, Rx = 312, y0 = 50, gap = 64;
    steps.push({ say: wrong.name + ' and ' + right.name + ' both worked on the same expression. They got different answers.', ink: [TX(L, 30, wrong.name, 'rx-wbs'), TX(Rx, 30, right.name, 'rx-wbs'), { t: 'line', x1: 300, y1: 14, x2: 300, y2: 330, cls: 'rx-wbdiv' }] });
    function col(c, x) { var ink = [], y = y0 + 30; c.lines.forEach(function (l, i) { var r = K.row(l, x, y, true); ink = ink.concat(r.ink); c.ys = c.ys || []; c.ys.push(y); y += gap; }); return ink; }
    steps.push({ say: 'Here is ' + wrong.name + '’s working.', ink: col(wrong, L) });
    steps.push({ say: 'And here is ' + right.name + '’s working.', ink: col(right, Rx) });
    steps.push({ say: 'Check with a number. ' + checks[0] + ' ' + checks[1], ink: [TX(L, 322, checks[0], 'rx-wbs rx-wbbad'), TX(Rx, 322, checks[1], 'rx-wbs good')] });
    var by = wrong.ys[wrong.bad];
    steps.push({ say: 'What went wrong? ' + why, ink: [{ t: 'rect', x: L - 8, y: by - 34, width: 280, height: 72, rx: 10, cls: 'rx-wbring' }, TX(286, by + 8, '✗', 'rx-wb rx-wbbad', 'end'), TX(590, right.ys[right.ys.length - 1] + 8, '✓', 'rx-wb good', 'end')] });
    return { title: title, steps: steps };
  }

  /* ===== 1. Excluded values ===== */
  function genExcl(score, R) {
    var L = K.levelOf(score), b = K.distinct(3, -9, 9, R), q;
    if (L === 1) {
      var a = R() < 0.3 ? pick([2, 3], R) : 1, bb = a === 1 ? b[0] : a * pick([-4, -3, -2, -1, 1, 2, 3, 4], R), den = F(a, bb), num = X(b[1]), r = -bb / a;
      if (r === -b[1]) return null;
      q = K.base('ex1:' + lt(num) + '/' + lt(den), 'excl-one', L, 'What value of x is excluded?');
      K.dialQ(q, r, function (v) { return v === -b[1] ? 'excluded-numerator' : v === -r ? 'calc-error' : null; });
      q.n = [num]; q.d = [den];
      K.figQ(q, K.frH(lt(num), lt(den)), L === 1 ? K.cfgOf([num], [den], { excl: false }) : null);
      q.explain = { steps: ['The denominator ' + lt(den) + ' cannot be 0.', lt(den) + ' = 0 when x = ' + sx(r) + '.', 'So x = ' + sx(r) + ' is excluded. The numerator may be 0: that only makes the value 0.'] };
      return q;
    }
    var f1 = X(b[0]), f2 = X(b[1]), num2 = X(b[2]), r1 = -b[0], r2 = -b[1];
    if (L === 4 && R() < 0.6) {
      var c = F(1, b[2]), st = E(prod(1, [f1, c]), prod(1, [f1, f2])), sm = E(lt(c), lt(f2));
      q = K.base('ex4:' + st.t, 'excl-simplified', L, st.q + ' simplifies to ' + sm.q + '. Which values are excluded?');
      K.choiceQ(q, [{ t: 'x ≠ ' + sx(Math.min(r1, r2)) + ' and x ≠ ' + sx(Math.max(r1, r2)), ok: true }, { t: 'x ≠ ' + sx(r2) + ' only', tag: 'excluded-dropped' }, { t: 'x ≠ ' + sx(r2) + ' and x ≠ ' + sx(-b[2]), tag: 'excluded-numerator' }], R);
      q.n = [f1, c]; q.d = [f1, f2];
      K.figQ(q, st.h + ' = ' + sm.h, null);
      q.explain = { steps: ['Excluded values come from the original bottom ' + prod(1, [f1, f2]) + '.', 'x ≠ ' + sx(r1) + ' and x ≠ ' + sx(r2) + '.', 'x = ' + sx(r1) + ' stays excluded after ' + lt(f1) + ' divides out: the start is undefined there.'] };
      return q;
    }
    var exp = L >= 3, dpol = K.pProd(1, [f1, f2]), dtxt = exp ? K.pText(dpol) : prod(1, [f1, f2]);
    q = K.base('ex2:' + lt(num2) + '/' + dtxt + ':' + r1, exp ? 'excl-expanded' : 'excl-factored', L, 'One excluded value of ' + E(lt(num2), dtxt).q + ' is ' + sx(r1) + '. What is the other?');
    K.dialQ(q, r2, function (v) { return v === -b[2] ? 'excluded-numerator' : v === -r2 ? 'calc-error' : null; });
    q.n = [num2]; q.d = [f1, f2];
    K.figQ(q, K.frH(lt(num2), dtxt), L === 2 ? K.cfgOf([num2], [f1, f2], { excl: false }) : null);
    q.explain = { steps: (exp ? ['Factor the bottom: ' + dtxt + ' = ' + prod(1, [f1, f2]) + '.'] : []).concat(['Each factor of the bottom gives an excluded value: x ≠ ' + sx(r1) + ' and x ≠ ' + sx(r2) + '.', 'The top, ' + lt(num2) + ', may be 0: it does not exclude anything.']) };
    return q;
  }
  function boardExcl(q, R) {
    var b; do { b = K.distinct(3, -8, 8, R); } while (q.d && q.d[0] && q.d[0].b === b[0]);
    var f1 = X(b[0]), f2 = X(b[1]), num = X(b[2]), dp = K.pProd(1, [f1, f2]);
    return K.boardRows('Excluded values: factor the bottom first', [
      { segs: [{ n: lt(num), d: K.pText(dp) }], say: 'Which values of x are excluded from ' + E(lt(num), K.pText(dp)).q + '? Only the bottom matters.' },
      { segs: ['bottom = ' + K.pText(dp) + ' = ' + prod(1, [f1, f2])], say: 'Factor the bottom: ' + prod(1, [f1, f2]) + '.', small: true },
      { segs: [lt(f1) + ' = 0 → x = ' + sx(-b[0]) + ',   ' + lt(f2) + ' = 0 → x = ' + sx(-b[1])], say: 'A product is 0 when a factor is 0. Each factor gives one excluded value.', small: true, extra: function () { return K.exclBox([-b[0], -b[1]].sort(function (a, c) { return a - c; })); } },
      { segs: ['top = 0 at x = ' + sx(-b[2]) + ': allowed (the value is 0)'], say: 'The top is 0 at x = ' + sx(-b[2]) + '. That is allowed: 0 divided by a number is 0.', small: true },
      { segs: ['excluded: x ≠ ' + sx(-b[0]) + ' and x ≠ ' + sx(-b[1])], say: 'So the excluded values are ' + sx(-b[0]) + ' and ' + sx(-b[1]) + '. They stay excluded even if a factor later divides out.', small: true }
    ], { y0: 80 });
  }

  /* ===== 2. Factor or term? (quick-fire, with number checks) ===== */
  function genFactor(score, R) {
    var L = K.levelOf(score), forms = L === 1 ? ['which', 'equal'] : L === 2 ? ['which', 'equal', 'partial', 'mono'] : L === 3 ? ['partial', 'mono', 'equal', 'over'] : ['opp', 'partial', 'over', 'mono', 'which'];
    var f = pick(forms, R), b = K.distinct(3, 1, 9, R), q;
    if (f === 'which') {
      var A = X(b[0]), B = X(b[1]), C = X(b[2] === b[1] ? b[1] + 1 : b[2]), e = E(prod(1, [A, B]), prod(1, [A, C]));
      q = K.base('fw:' + e.t, 'factor-which', L, 'Which can be divided out of this expression?');
      K.choiceQ(q, [{ t: '(' + lt(A) + ')', ok: true }, { t: 'x', tag: 'cancel-terms' }, { t: B.b + ' and ' + C.b, tag: 'cancel-terms' }], R);
      K.figQ(q, e.h, L === 1 ? K.cfgOf([A, B], [A, C], { twin: true }) : null);
      q.explain = { steps: ['(' + lt(A) + ') is multiplied on the top and on the bottom: it is a factor of both.', 'x, ' + B.b + ' and ' + C.b + ' are terms inside brackets: they are added, so they cannot divide out.'] };
      return q;
    }
    if (f === 'equal') {
      var a = b[0], c = b[1], t = 2, v = K.fracAt(t + a, t + c), e2 = E(lt(X(a)), lt(X(c)));
      q = K.base('fe:' + e2.t, 'factor-equal', L, 'Is ' + e2.q + ' equal to ' + K.Q(a, c) + '?');
      K.choiceQ(q, [{ t: L === 1 ? 'No: at x = 2 it is ' + v + ', not ' + a + '/' + c : 'No', h: L === 1 ? 'No: at x = 2 it is ' + K.fracQ(t + a, t + c) + ', not ' + K.Q(a, c) : 'No', ok: true }, { t: 'Yes: the x’s cancel', tag: 'cancel-terms' }], R, true);
      K.figQ(q, e2.h + ' &nbsp;?&nbsp; ' + K.frH(a, c), null, L === 1 ? 'Try x = 2' : null);
      q.explain = { steps: ['Check with x = 2: ' + K.Q('2 + ' + a, '2 + ' + c) + ' = ' + K.fracQ(t + a, t + c) + '.', K.Q(a, c) + ' = ' + K.fracQ(a, c) + '. They are different.', 'x is a term (added), not a factor, so it cannot be crossed out.'] };
      return q;
    }
    if (f === 'partial') {
      var k = pick([2, 3, 4, 5], R), m = nz(-6, 7, R), t2 = ri(1, 6, R), e3 = E(K.pText([k * m, k]), String(k));
      q = K.base('fp:' + e3.t + ':' + t2, 'factor-partial', L, 'What is the value of ' + e3.q + ' at x = ' + t2 + '?');
      K.dialQ(q, t2 + m, function (v) { return v === t2 + k * m || v === k * t2 + m ? 'cancel-partial' : null; });
      if (Math.abs(t2 + m) > 99) return null;
      K.figQ(q, e3.h, null, 'x = ' + t2);
      q.explain = { steps: ['Substitute: ' + K.Q(k + '·' + t2 + (m < 0 ? ' − ' + -k * m : ' + ' + k * m), k) + ' = ' + K.Q(sx(k * t2 + k * m), k) + ' = ' + sx(t2 + m) + '.', 'Or factor first: ' + e3.q + ' = ' + K.Q(k + '(' + lt(X(m)) + ')', k) + ' = ' + lt(X(m)) + ', so the value is ' + sx(t2 + m) + '.', 'Dividing by ' + k + ' divides every term on top.'] };
      return q;
    }
    if (f === 'mono') {
      var aa = nz(-8, 9, R), e4 = E(K.pText([0, aa, 1]), 'x');
      q = K.base('fm:' + e4.t, 'factor-mono', L, 'Simplify ' + e4.q + ', for x ≠ 0.');
      var sgn = aa < 0 ? ' − ' : ' + ';
      K.choiceQ(q, [{ t: lt(X(aa)), ok: true }, { t: 'x²' + sgn + Math.abs(aa), tag: 'cancel-partial' }, { t: 'x' + sgn + Math.abs(aa) + 'x', tag: 'cancel-partial' }], R);
      K.figQ(q, e4.h, null);
      q.explain = { steps: ['Factor the top: ' + K.pText([0, aa, 1]) + ' = x(' + lt(X(aa)) + ').', 'x is a factor of the top and the bottom: {{frac:x|x}} = 1.', 'So it is ' + lt(X(aa)) + ', with x ≠ 0.'] };
      return q;
    }
    if (f === 'over') {
      var c2 = b[0] + 1, e5 = E(lt(X(c2)), String(c2));
      q = K.base('fo:' + e5.t, 'factor-over', L, 'Simplify ' + e5.q + '.');
      K.choiceQ(q, [{ t: 'It is already simplest (it equals x/' + c2 + ' + 1)', h: 'It is already simplest (it equals ' + K.Q('x', c2) + ' + 1)', ok: true }, { t: 'x', tag: 'cancel-terms' }, { t: 'x + 1', tag: 'cancel-partial' }], R);
      K.figQ(q, e5.h, null);
      q.explain = { steps: [c2 + ' is a term on top, not a factor of the whole top.', 'Check x = 2: ' + K.Q('2 + ' + c2, c2) + ' = ' + K.fracQ(2 + c2, c2) + ', not 2 and not 3.', 'So ' + e5.q + ' does not simplify (it can be split as ' + K.Q('x', c2) + ' + 1).'] };
      return q;
    }
    var a2 = b[0], e6 = E(lt(F(-1, a2, true)), lt(X(-a2)));
    q = K.base('fq:' + e6.t, 'factor-opp', L, 'Simplify ' + e6.q + ', for x ≠ ' + a2 + '.');
    K.choiceQ(q, [{ t: '−1', ok: true }, { t: '1', tag: 'opposite-not-seen' }, { t: '0', tag: 'cancel-to-zero' }], R);
    K.figQ(q, e6.h, null);
    q.explain = { steps: [lt(F(-1, a2, true)) + ' = −(' + lt(X(-a2)) + '): they are opposites.', 'Check x = ' + (a2 + 2) + ': {{frac:−2|2}} = −1.', 'Opposite factors divide to −1.'] };
    return q;
  }
  function boardFactor(q, R) {
    var a, c; do { a = ri(1, 8, R); c = ri(1, 8, R); } while (a === c || q.key === 'fe:' + E(lt(X(a)), lt(X(c))).t);
    var n1 = K.pick(NAMES, R), n2 = K.pick(NAMES.filter(function (x) { return x !== n1; }), R), e = E(lt(X(a)), lt(X(c)));
    return boardCompare('Factors divide out, terms do not', { name: n1, bad: 1, lines: [[{ n: lt(X(a)), d: lt(X(c)) }], ['= ', { n: [{ t: 'x', c: 1 }, { t: ' + ' + a }], d: [{ t: 'x', c: 1 }, { t: ' + ' + c }] }, ' = ', { n: String(a), d: String(c) }]] },
      { name: n2, lines: [[{ n: lt(X(a)), d: lt(X(c)) }], ['already simplest'], ['({{frac:12|18}} = {{frac:6·2|6·3}}: 6 is a factor)']] },
      n1 + ' crossed out x, but x is a term: it is added, not multiplied. Only a factor of the whole top and the whole bottom divides out, like the 6 in {{frac:12|18}}.',
      ['x = 2 gives ' + K.fracQ(2 + a, 2 + c) + ', not ' + K.fracQ(a, c) + ' ✗', 'x = 2 gives ' + K.fracQ(2 + a, 2 + c) + ' ✓']);
  }

  /* ===== 3. Simplify by factoring ===== */
  function genSimplify(score, R) {
    var L = K.levelOf(score), forms = L === 1 ? ['mono', 'partial'] : L === 2 ? ['bin', 'bin', 'one', 'partial'] : L === 3 ? ['tri', 'tri', 'trid', 'bin'] : ['opp', 'opp', 'tri', 'trid'], f = pick(forms, R), q;
    if (f === 'mono') {
      var g = pick([2, 3, 4, 5], R), p = ri(1, 6, R), s = ri(1, 6, R); while (K.gcd(p, s) !== 1 || p === s) { p = ri(1, 6, R); s = ri(1, 6, R); }
      var xp = ri(1, 3, R), xq = ri(1, 3, R); if (xp === xq) xq = xp === 3 ? 1 : xp + 1;
      var xs = function (k) { return k === 0 ? '' : k === 1 ? 'x' : 'x' + ['', '', '²', '³'][k]; };
      var top = g * p + xs(xp), bot = g * s + xs(xq), rn = (p === 1 && xp > xq ? '' : p) + xs(Math.max(0, xp - xq)) || '1', rd = (s === 1 && xq > xp ? '' : s) + xs(Math.max(0, xq - xp));
      if (rn === '') rn = String(p);
      var right = rd === '1' || rd === '' ? E(rn, null) : E(rn, rd);
      q = K.base('sm:' + top + '/' + bot, 'simp-mono', L, 'Simplify ' + K.Q(top, bot) + ', for x ≠ 0.');
      var w1 = rd === '1' || rd === '' ? E(rn, 'x') : E(rd, rn), w2 = E(String(p), s === 1 ? null : String(s));
      K.choiceQ(q, [opt(right, true), opt(w1, false, 'calc-error'), opt(w2, false, 'calc-error')], R);
      if (q.choices.length < 3) return null;
      K.figQ(q, K.frH(top, bot), null, L === 1 ? 'numbers first: ' + K.Q(g * p, g * s) + ' = ' + K.fracQ(p, s) : null);
      q.explain = { steps: [K.Q(g * p, g * s) + ' = ' + K.Q(p, s) + ': divide out the common factor ' + g + '.', 'Powers of x: ' + K.Q(xs(xp) || '1', xs(xq) || '1') + ' leaves ' + (xp > xq ? xs(xp - xq) + ' on top' : xs(xq - xp) + ' underneath') + '.', 'Answer: ' + right.q + ', with x ≠ 0.'] };
      return q;
    }
    if (f === 'partial') {
      var k = pick([2, 3, 4, 5, 6], R), m = nz(-7, 9, R), top2 = K.pText([k * m, k]), e = E(top2, String(k));
      q = K.base('sp:' + e.t, 'simp-partial', L, 'Simplify ' + e.q + '.');
      K.choiceQ(q, [opt(E(lt(X(m)), null), true), opt(E(lt(X(k * m)), null), false, 'cancel-partial'), opt(E(lt(F(k, m)), null), false, 'cancel-partial')], R);
      q.n = [F(0, k), X(m)]; q.d = [F(0, k)];
      K.figQ(q, e.h, L === 1 ? K.cfgOf([F(0, k), X(m)], [F(0, k)], { expand: 'n' }) : null);
      q.explain = { steps: ['Factor the top: ' + top2 + ' = ' + k + '(' + lt(X(m)) + ').', K.Q(k, k) + ' = 1.', 'Answer: ' + lt(X(m)) + '. Dividing by ' + k + ' divides every term.'] };
      return q;
    }
    var b = K.distinct(3, -8, 8, R), A = X(b[0]), B = X(b[1]), C = X(b[2]), n, d, o = {};
    if (f === 'bin') { n = [A, B]; d = [A, C]; }
    else if (f === 'one') { n = [A]; d = [A, C]; }
    else if (f === 'tri') { n = [A, B]; d = [A, C]; o = { expN: true, expD: true }; }
    else if (f === 'trid') { n = [A, B]; d = [A]; o = { expN: true }; }
    else { var a0 = ri(1, 7, R); if (b[1] === -a0 || b[2] === -a0) return null; A = X(-a0); n = [F(-1, a0, true), B]; d = [A, C]; }
    var c = cancelAll(n, d), st = exprE(n, d, o), res = resultE(c);
    if (f === 'trid') {
      q = K.base('st:' + st.t, 'simp-dial', L, st.q + ' simplifies to x + □. What number goes in the box?');
      K.dialQ(q, b[1], function (v) { var pp = K.pProd(1, n); return v === pp[1] || v === pp[0] ? 'cancel-terms' : v === -b[1] ? 'calc-error' : null; });
    } else {
      q = K.base('s' + f + ':' + st.t, 'simp-' + f, L, 'Simplify ' + st.q + '.');
      var wrong = [];
      if (f === 'bin' || f === 'tri') wrong.push(opt(numE(o.expN ? K.pProd(1, n)[0] : B.b, o.expD ? K.pProd(1, d)[0] : C.b), false, 'cancel-terms'), opt(E(lt(C), lt(B)), false, 'calc-error'));
      if (f === 'one') wrong.push(opt(E('0', null), false, 'cancel-to-zero'), opt(E(lt(C), null), false, 'calc-error'));
      if (f === 'opp') wrong.push(opt(E(lt(B), lt(C)), false, 'opposite-not-seen'), opt(E('It is already simplest', null), false, 'opposite-not-seen'));
      K.choiceQ(q, [opt(res, true)].concat(wrong), R);
      if (q.choices.length < 3) return null;
    }
    q.n = n; q.d = d; q.o = o; q.res = res.t;
    K.figQ(q, K.fracHtml(n, d, { expandN: o.expN, expandD: o.expD }), L === 2 ? K.cfgOf(n, d, { expand: (o.expN ? 'n' : '') + (o.expD ? 'd' : '') }) : null);
    var ex = roots(d);
    q.explain = { steps: [(o.expN || o.expD ? 'Factor: ' : 'Factored: ') + E(prod(1, n), prod(1, d)).q + '.', 'Excluded first: ' + ex.map(function (v) { return 'x ≠ ' + K.numT(v); }).join(', ') + '.', c.pairs.map(function (p) { return p[2] < 0 ? lt(n[p[0]]) + ' and ' + lt(d[p[1]]) + ' are opposites: −1' : '(' + lt(n[p[0]]) + ') divides out'; }).join('; ') + '.', 'Answer: ' + res.q + ' (the excluded values still apply).'] };
    return q;
  }
  function boardSimplifyQ(q, R) {
    var L = q.level, b, n, d, o = {};
    for (var g = 0; g < 30; g++) { b = K.distinct(3, -7, 7, R); if (!q.d || q.d.length < 2 || q.d[1].b !== b[2]) break; }
    var A = X(b[0]), B = X(b[1]), C = X(b[2]);
    if (q.kind === 'simp-mono' || q.kind === 'simp-partial') { var k = pick([2, 3, 4], R); n = [F(0, k), X(b[1])]; d = [F(0, k), C]; o = { expN: true }; }
    else if (q.kind === 'simp-opp') { var a0 = ri(1, 6, R); n = [F(-1, a0, true), B]; d = [X(-a0), C]; }
    else { n = [A, B]; d = [A, C]; if (L >= 3) o = { expN: true, expD: true }; }
    return boardSimplify('Simplify: factor, exclude, divide out, check', n, d, o);
  }

  /* ===== 4. Multiply ===== */
  function genMultiply(score, R) {
    var L = K.levelOf(score), b = K.distinct(4, -8, 8, R), A = X(b[0]), B = X(b[1]), C = X(b[2]), D = X(b[3]), q, n1, d1, n2, d2, o = {};
    if (L === 1) { n1 = [A]; d1 = [B]; n2 = [B]; d2 = [C]; }
    else if (L === 2) { var k1 = pick([2, 3], R), k2 = k1 * pick([2, 3], R); n1 = [F(0, k1), X(0)]; d1 = [A]; n2 = [A]; d2 = [F(0, k2), X(0), X(0)]; }
    else if (L === 3) { var m = ri(1, 6, R), cc = b[2] === m || b[2] === -m ? 9 : b[2]; n1 = [X(-m), X(m)]; d1 = [X(cc)]; n2 = [X(cc)]; d2 = [X(m)]; o = { exp1: true }; }
    else { var a0 = ri(1, 6, R); n1 = [F(-1, a0, true)]; d1 = [B]; n2 = [B]; d2 = [X(-a0)]; }
    var all = cancelAll(n1.concat(n2), d1.concat(d2)), res = resultE(all);
    var e1 = o.exp1 ? E(K.pText(K.pProd(1, n1)), prod(1, d1)) : E(prod(1, n1), prod(1, d1)), e2 = E(prod(1, n2), prod(1, d2));
    var key = 'mu:' + e1.t + '*' + e2.t;
    if (L === 3) {
      q = K.base(key, 'mul-dial', L, e1.q + ' × ' + e2.q + ' simplifies to x + □. What number goes in the box?');
      K.dialQ(q, -m, function (v) { return v === m ? 'calc-error' : v === m * m ? 'cancel-terms' : null; });
    } else if (L === 4) {
      q = K.base(key, 'mul-opp', L, 'Simplify ' + e1.q + ' × ' + e2.q + '. It is a single number.');
      K.dialQ(q, -1, function (v) { return v === 1 ? 'opposite-not-seen' : v === 0 ? 'cancel-to-zero' : null; });
    } else {
      q = K.base(key, 'mul', L, 'Multiply and simplify: ' + e1.q + ' × ' + e2.q + '.');
      var wr = L === 1 ? [opt(numE(A.b, C.b), false, 'cancel-terms'), opt(E(lt(C), lt(A)), false, 'calc-error')] : [opt(E(String(d2[0].b / n1[0].b), null), false, 'calc-error'), opt(E(String(d2[0].b / n1[0].b), 'x'), false, 'calc-error')];
      K.choiceQ(q, [opt(res, true)].concat(wr), R);
      if (q.choices.length < 3) return null;
    }
    q.n = n1.concat(n2); q.d = d1.concat(d2);
    K.figQ(q, (o.exp1 ? K.frH(K.pText(K.pProd(1, n1)), prod(1, d1)) : K.fracHtml(n1, d1)) + ' × ' + K.fracHtml(n2, d2), L === 1 ? { fracs: [{ num: n1.map(lt), den: d1.map(lt) }, { num: n2.map(lt), den: d2.map(lt) }], op: '×', twin: false } : null);
    q.explain = { steps: [(o.exp1 ? 'Factor ' + K.pText(K.pProd(1, n1)) + ' = ' + prod(1, n1) + '. ' : '') + 'Write one fraction: ' + E(prod(1, q.n), prod(1, q.d)).q + '.', 'Excluded: ' + roots(q.d).map(function (v) { return 'x ≠ ' + K.numT(v); }).join(', ') + '.', 'Divide out the shared factors' + (L === 4 ? ' (an opposite pair gives −1)' : '') + '.', 'Answer: ' + (q.input === 'dial' && L === 3 ? 'x ' + (q.ans < 0 ? '− ' + -q.ans : '+ ' + q.ans) : res.q) + '.'] };
    return q;
  }
  function boardMultiply(q, R) {
    var b = K.distinct(3, -7, 7, R), A = X(b[0]), B = X(b[1]), C = X(b[2]), k = pick([2, 3, 5], R);
    var n = [F(0, k), A, B], d = [F(0, 2 * k), B, C];
    var B1 = boardSimplify('Multiply: one fraction, then divide out', n, d, {});
    B1.steps[0].say = 'Multiply ' + E(prod(1, [F(0, k), A]), lt(B)).q + ' × ' + E(lt(B), prod(1, [F(0, 2 * k), C])).q + '. Multiply the tops and the bottoms, but keep them factored.';
    return B1;
  }

  /* ===== 5. Divide ===== */
  function genDivide(score, R) {
    var L = K.levelOf(score), b = K.distinct(3, -8, 8, R), A = X(b[0]), B = X(b[1]), C = X(b[2]), q;
    var e1 = E(lt(A), lt(B)), e2 = E(lt(A), lt(C)), key = 'dv' + L + ':' + e1.t + '/' + e2.t;
    if (L === 1) {
      q = K.base(key, 'div-start', L, 'Which line correctly starts ' + e1.q + ' ÷ ' + e2.q + '?');
      K.choiceQ(q, [{ t: e1.t + ' × ' + E(lt(C), lt(A)).t, h: e1.h + ' × ' + K.frH(lt(C), lt(A)), ok: true }, { t: e1.t + ' × ' + e2.t, h: e1.h + ' × ' + e2.h, tag: 'divide-no-reciprocal' }, { t: E(lt(B), lt(A)).t + ' × ' + e2.t, h: K.frH(lt(B), lt(A)) + ' × ' + e2.h, tag: 'divide-no-reciprocal' }], R);
      K.figQ(q, e1.h + ' ÷ ' + e2.h, { fracs: [{ num: [lt(A)], den: [lt(B)] }, { num: [lt(A)], den: [lt(C)] }], op: '÷', twin: false }, 'numbers: {{frac:2|3}} ÷ {{frac:4|5}} = {{frac:2|3}} × {{frac:5|4}}');
    } else if (L === 2) {
      q = K.base(key, 'div', L, 'Divide and simplify: ' + e1.q + ' ÷ ' + e2.q + '.');
      K.choiceQ(q, [opt(E(lt(C), lt(B)), true), opt(E(prod(1, [A, A]), prod(1, [B, C])), false, 'divide-no-reciprocal'), opt(E(lt(B), lt(C)), false, 'divide-no-reciprocal')], R);
      K.figQ(q, e1.h + ' ÷ ' + e2.h, null);
    } else if (L === 3) {
      var hm = R() < 0.5;
      if (hm) {
        q = K.base(key + 'n', 'div-count', L, 'How many values of x are excluded from ' + e1.q + ' ÷ ' + e2.q + '?');
        K.dialQ(q, 3, function (v) { return v === 2 ? 'excluded-dropped' : v === 1 ? 'excluded-dropped' : null; });
      } else {
        q = K.base(key + 'w', 'div-new', L, e1.q + ' ÷ ' + e2.q + ': which excluded value comes from the division itself?');
        K.dialQ(q, -b[0], function (v) { return v === -b[1] || v === -b[2] ? 'excluded-dropped' : v === b[0] ? 'calc-error' : null; });
      }
      K.figQ(q, e1.h + ' ÷ ' + e2.h, null);
    } else {
      var m = ri(1, 6, R), cc = b[2] === m || b[2] === -m ? 9 : b[2], top = K.pText(K.pProd(1, [X(-m), X(m)]));
      e1 = E(top, lt(X(cc))); e2 = E(lt(X(-m)), lt(X(cc)));
      q = K.base('dv4:' + e1.t + '/' + e2.t, 'div-dial', L, e1.q + ' ÷ ' + e2.q + ' simplifies to x + □. What number goes in the box?');
      K.dialQ(q, m, function (v) { return v === -m ? 'calc-error' : v === m * m ? 'cancel-terms' : null; });
      K.figQ(q, e1.h + ' ÷ ' + e2.h, null);
      q.explain = { steps: ['Flip the second and multiply: ' + E(top, lt(X(cc))).q + ' × ' + E(lt(X(cc)), lt(X(-m))).q + '.', 'Factor: ' + top + ' = ' + prod(1, [X(-m), X(m)]) + '.', 'Divide out ' + lt(X(cc)) + ' and ' + lt(X(-m)) + ': x + ' + m + '.', 'Excluded: x ≠ ' + sx(-cc) + ' and x ≠ ' + m + ' (the divisor’s top).'] };
      return q;
    }
    q.explain = { steps: ['Flip the second and multiply: ' + e1.q + ' × ' + E(lt(C), lt(A)).q + '.', 'Excluded: x ≠ ' + sx(-b[1]) + ', ' + sx(-b[2]) + ' and ' + sx(-b[0]) + ' (the divisor’s top).', '(' + lt(A) + ') divides out: ' + E(lt(C), lt(B)).q + '.'] };
    return q;
  }
  function boardDivide(q, R) {
    var b = K.distinct(3, -7, 7, R), A = X(b[0]), B = X(b[1]), C = X(b[2]), e1 = E(lt(A), lt(B)), e2 = E(lt(A), lt(C));
    return K.boardRows('Divide: flip the second, then multiply', [
      { segs: [{ n: '2', d: '3' }, ' ÷ ', { n: '4', d: '5' }, ' = ', { n: '2', d: '3' }, ' × ', { n: '5', d: '4' }], say: 'With numbers: dividing by {{frac:4|5}} is multiplying by {{frac:5|4}}. The same rule works for expressions.', small: true },
      { segs: [{ n: lt(A), d: lt(B) }, ' ÷ ', { n: lt(A), d: lt(C) }, ' = ', { n: lt(A), d: lt(B) }, ' × ', { n: lt(C), d: lt(A) }], say: 'Keep the first fraction, flip the second: ' + e1.q + ' × ' + E(lt(C), lt(A)).q + '.', small: true,
        extra: function () { return K.exclBox(roots([B, C, A])); } },
      { segs: ['excluded: both bottoms and the divisor’s top, ' + lt(A)], say: 'Excluded values: x ≠ ' + sx(-b[1]) + ' and x ≠ ' + sx(-b[2]) + ' from the bottoms, and x ≠ ' + sx(-b[0]) + ', because ' + lt(A) + ' is now a bottom.', small: true },
      { segs: ['= ', { n: [{ t: '(' + lt(A) + ')', c: 0 }, { t: '(' + lt(C) + ')' }], d: [{ t: '(' + lt(B) + ')' }, { t: '(' + lt(A) + ')', c: 0 }] }, ' = ', { n: lt(C), d: lt(B) }], say: 'Write one fraction and divide out (' + lt(A) + '). The answer is ' + E(lt(C), lt(B)).q + ', with all three excluded values.', small: true }
    ], { y0: 66 });
  }

  /* ===== 6. Add and subtract with the same denominator ===== */
  function genSame(score, R) {
    var L = K.levelOf(score), q, dd = pick([X(0), X(nz(-6, 6, R))], R), D = lt(dd);
    if (L === 1) {
      var a = ri(1, 9, R), b = ri(1, 9, R), add = R() < 0.6 || a === b, top = add ? a + b : a - b;
      var e = E(String(a), D), e2 = E(String(b), D);
      q = K.base('sa:' + a + (add ? '+' : '-') + b + '/' + D, 'same-num', L, (add ? 'Add: ' : 'Subtract: ') + e.q + (add ? ' + ' : ' − ') + e2.q + '.');
      K.choiceQ(q, [opt(E(sx(top), D), true), opt(E(sx(top), dd.b ? '2(' + D + ')' : '2x'), false, 'add-across'), opt(E(String(a * b), D), false, 'calc-error')], R);
      if (q.choices.length < 3) return null;
      K.figQ(q, e.h + (add ? ' + ' : ' − ') + e2.h, null, 'like ' + K.Q(a, 7) + ' ' + (add ? '+' : '−') + ' ' + K.Q(b, 7) + ' = ' + K.Q(sx(top), 7));
      q.explain = { steps: ['The pieces are the same size (' + D + ' underneath), so ' + (add ? 'add' : 'subtract') + ' the tops: ' + a + (add ? ' + ' : ' − ') + b + ' = ' + sx(top) + '.', 'Keep the denominator: ' + E(sx(top), D).q + '.', 'Like ' + a + (a === 1 ? ' seventh ' : ' sevenths ') + (add ? '+ ' : '− ') + b + (b === 1 ? ' seventh' : ' sevenths') + ' = ' + sx(top) + (Math.abs(top) === 1 ? ' seventh.' : ' sevenths.')] };
      return q;
    }
    var p = ri(3, 8, R), r = ri(1, p - 1, R), qq = nz(-7, 7, R), s = nz(-7, 7, R);
    if (qq === s || qq === -s) s = s > 0 ? s + 1 : s - 1;
    var t1 = K.pText([qq, p]), t2 = K.pText([s, r]), res = K.pText([qq - s, p - r]);
    if (L === 2) {
      q = K.base('sd:' + t1 + '-' + t2 + '/' + D, 'same-dial', L, E(t1, D).q + ' − ' + E(t2, D).q + ' = ' + K.Q(K.pText([0, p - r]) + ' + □', D) + '. What number goes in the box?');
      K.dialQ(q, qq - s, function (v) { return v === qq + s ? 'subtract-sign' : null; });
      K.figQ(q, K.frH(t1, D) + ' − ' + K.frH(t2, D), null);
    } else if (L === 3) {
      q = K.base('sc:' + t1 + '-' + t2 + '/' + D, 'same-choice', L, 'Subtract: ' + E(t1, D).q + ' − ' + E(t2, D).q + '.');
      K.choiceQ(q, [opt(E(res, D), true), opt(E(K.pText([qq + s, p - r]), D), false, 'subtract-sign'), opt(E(res, '0'), false, 'add-across')], R);
      if (q.choices.length < 3) return null;
      K.figQ(q, K.frH(t1, D) + ' − ' + K.frH(t2, D), null);
    } else {
      var k = nz(-5, 5, R), a1 = nz(-8, 8, R), b1 = -2 * k - a1, f = X(-k);
      if (!b1 || a1 === b1) return null;
      var u1 = lt(X(a1)), u2 = lt(X(b1));
      q = K.base('s4:' + u1 + '+' + u2 + '/' + lt(f), 'same-simplify', L, E(u1, lt(f)).q + ' + ' + E(u2, lt(f)).q + ' simplifies to a whole number. What is it?');
      K.dialQ(q, 2, function (v) { return v === 1 ? 'add-across' : v === 0 ? 'cancel-to-zero' : null; });
      K.figQ(q, K.frH(u1, lt(f)) + ' + ' + K.frH(u2, lt(f)), null);
      q.explain = { steps: ['Same denominator: add the tops: (' + u1 + ') + (' + u2 + ') = ' + K.pText([a1 + b1, 2]) + '.', 'Factor: ' + K.pText([a1 + b1, 2]) + ' = 2(' + lt(f) + ').', K.Q('2(' + lt(f) + ')', lt(f)) + ' = 2, with x ≠ ' + sx(k) + '.'] };
      return q;
    }
    q.explain = { steps: ['Same denominator: one fraction, with the second top in brackets: ' + K.Q(t1 + ' − (' + t2 + ')', D) + '.', 'Subtract every term: ' + t1 + ' − ' + K.pText([0, r]) + (s < 0 ? ' + ' + -s : ' − ' + s) + ' = ' + res + '.', 'Answer: ' + E(res, D).q + '.'] };
    return q;
  }
  function boardSame(q, R) {
    var p = ri(4, 8, R), r = ri(1, p - 1, R), qq = ri(1, 7, R), s = ri(1, 6, R), d = nz(-5, 5, R), D = lt(X(d));
    var t1 = K.pText([qq, p]), t2 = K.pText([-s, r]), res = K.pText([qq + s, p - r]), wrongT = K.pText([qq - s, p - r]);
    var n1 = pick(NAMES, R), n2 = pick(NAMES.filter(function (x) { return x !== n1; }), R);
    if (q.kind === 'same-num') return K.boardRows('Same-sized pieces', [
      { segs: [{ n: '2', d: '7' }, ' + ', { n: '3', d: '7' }, ' = ', { n: '5', d: '7' }], say: '2 sevenths plus 3 sevenths is 5 sevenths: the pieces stay sevenths.', small: true },
      { segs: [{ n: '2', d: 'x' }, ' + ', { n: '3', d: 'x' }, ' = ', { n: '5', d: 'x' }], say: 'The same with x underneath: add the tops, keep the bottom.', small: true },
      { segs: [{ n: '1', d: '2' }, ' + ', { n: '1', d: '3' }, ' ≠ ', { n: '2', d: '5' }, '   (it is {{frac:5|6}})'], say: 'Adding across is never right: {{frac:1|2}} + {{frac:1|3}} is not {{frac:2|5}}. Check: {{frac:2|5}} is less than {{frac:1|2}} alone.', small: true }
    ], { y0: 66 });
    return boardCompare('Subtract every term of the second top', { name: n1, bad: 1, lines: [[{ n: t1, d: D }, ' − ', { n: t2, d: D }], ['= ', { n: t1 + ' − ' + K.pText([0, r]) + ' − ' + s, d: D }], ['= ', { n: wrongT, d: D }]] },
      { name: n2, lines: [[{ n: t1, d: D }, ' − ', { n: t2, d: D }], ['= ', { n: [{ t: t1 + ' − ' }, { t: '(' + t2 + ')', c: 0 }], d: D }], ['= ', { n: res, d: D }]] },
      n1 + ' subtracted only the first term of ' + t2 + '. The whole top is subtracted, so it needs brackets: −(' + t2 + ') = ' + K.pText([s, -r]) + '.',
      ['x = 0 gives ' + K.fracQ(qq - s, d) + ' ✗', 'x = 0 gives ' + K.fracQ(qq + s, d) + ' ✓']);
  }

  /* ===== 7. Find the LCD ===== */
  function genLcd(score, R) {
    var L = K.levelOf(score), q;
    if (L === 1) {
      var pairs = [[4, 6], [6, 8], [6, 9], [4, 10], [8, 12], [6, 10], [9, 12], [10, 15], [12, 18], [4, 14]], pr = pick(pairs, R), sw = R() < 0.5, a = sw ? pr[1] : pr[0], b = sw ? pr[0] : pr[1], l = K.lcm(a, b);
      q = K.base('l1:' + a + ',' + b, 'lcd-num', L, 'The LCD of ' + K.Q(1, a + 'x') + ' and ' + K.Q(1, b + 'x²') + ' is □x². What number goes in the box?');
      K.dialQ(q, l, function (v) { return v === a * b && a * b < 100 ? 'lcd-product-only' : v === K.gcd(a, b) ? 'calc-error' : null; });
      K.figQ(q, K.frH('1', a + 'x') + ' , ' + K.frH('1', b + 'x²'), null, a + ' = ' + fac(a) + ',  ' + b + ' = ' + fac(b));
      q.explain = { steps: [a + ' = ' + fac(a) + ' and ' + b + ' = ' + fac(b) + '.', 'Take each prime as often as it appears in one number: ' + l + '. For x: x² covers x.', 'LCD = ' + l + 'x². The product ' + a * b + 'x³ also works, but it is bigger than needed.'] };
      return q;
    }
    var bb = K.distinct(3, -7, 7, R), A = X(bb[0]), B = X(bb[1]), C = X(bb[2]), d1, d2, d3, right, wr;
    if (L === 2) { d1 = [A, B]; d2 = [B, C]; right = prod(1, [A, B, C]); wr = [opt(E(prod(1, [A, B, B, C]), null), false, 'lcd-product-only'), opt(E(lt(B), null), false, 'calc-error')]; }
    else if (L === 3) { var m = ri(1, 7, R), sg = R() < 0.5 ? 1 : -1, cc = nz(-8, 8, R); if (cc === m || cc === -m) cc = 9; A = X(-m); B = X(m); var S2 = X(sg * m), Cc = X(cc); d1 = [A, B]; d2 = [S2, Cc]; right = prod(1, [A, B, Cc]); wr = [opt(E('(' + K.pText(K.pProd(1, [A, B])) + ')' + prod(1, [S2, Cc]), null), false, 'lcd-product-only'), opt(E(prod(1, [A, B]), null), false, 'calc-error')]; }
    else { d1 = [X(0)]; d2 = [X(0), A]; d3 = [A, B]; right = prod(1, [X(0), A, B]); wr = [opt(E(prod(1, [X(0), X(0), A, A, B]), null), false, 'lcd-product-only'), opt(E(prod(1, [X(0), A]), null), false, 'calc-error')]; }
    var dens = [d1, d2].concat(d3 ? [d3] : []), show = dens.map(function (d, i) { return L === 3 && i === 0 ? K.pText(K.pProd(1, d)) : prod(1, d); });
    q = K.base('l' + L + ':' + show.join(','), 'lcd', L, 'What is the LCD of ' + show.map(function (s) { return K.Q(1, s); }).join(', ') + '?');
    K.choiceQ(q, [opt(E(right, null), true)].concat(wr), R);
    if (q.choices.length < 3) return null;
    q.dens = dens;
    K.figQ(q, show.map(function (s) { return K.frH('1', s); }).join(' , '), null);
    q.explain = { steps: (L === 3 ? ['Factor: ' + show[0] + ' = ' + prod(1, d1) + '.'] : []).concat(['List each factor as often as it appears in any ONE denominator.', 'LCD = ' + right + '.', 'Multiplying all the denominators repeats the shared factor: correct but not the least.']) };
    return q;
  }
  function fac(n) { var out = [], p = 2; while (n > 1) { while (n % p === 0) { out.push(p); n /= p; } p++; } return out.join('·'); }
  function boardLcd(q, R) {
    var b = K.distinct(3, -6, 6, R), A = X(b[0]), B = X(b[1]), C = X(b[2]);
    return K.boardRows('The LCD: a union of factors', [
      { segs: [{ n: '1', d: '4' }, ' and ', { n: '1', d: '6' }, '    4 = 2·2,  6 = 2·3  →  LCD 2·2·3 = 12'], say: 'Numbers first: 4 is 2 times 2 and 6 is 2 times 3. The LCD takes 2 twice and 3 once: 12, not 24.', small: true },
      { segs: [{ n: '1', d: prod(1, [A, B]) }, ' , ', { n: '1', d: prod(1, [B, C]) }], say: 'Now expressions. Each denominator is already a list of factors.', small: true },
      { segs: ['factors: ' + lt(A) + ',  ' + lt(B) + ' (in both),  ' + lt(C)], say: lt(B) + ' is in both denominators, but the LCD needs it only once.', small: true },
      { segs: ['LCD = ' + prod(1, [A, B, C]) + '   not ' + prod(1, [A, B, B, C])], say: 'So the LCD is ' + prod(1, [A, B, C]) + '. The product of the denominators, with ' + lt(B) + ' twice, works too, but it gives a bigger expression to simplify later.', small: true }
    ], { y0: 66 });
  }

  /* ===== 8. Add and subtract with unlike denominators ===== */
  function genUnlike(score, R) {
    var L = K.levelOf(score), q, sub = R() < 0.5, op = sub ? ' − ' : ' + ', sg = sub ? -1 : 1;
    var a = ri(1, 6, R), b = ri(1, 6, R), pq = K.distinct(2, -6, 6, R), p = pq[0], qv = pq[1], P = X(p), Q = X(qv);
    var e1 = E(String(a), lt(P)), e2 = E(String(b), lt(Q)), Dt = prod(1, [P, Q]);
    var Acoef = a + sg * b, Bc = a * qv + sg * b * p, numer = K.pText([Bc, Acoef]);
    if (L === 1) {
      P = X(0); p = 0; e1 = E(String(a), 'x'); Dt = prod(1, [P, Q]); Acoef = a + sg * b; Bc = a * qv; numer = K.pText([Bc, Acoef]);
      if (!Acoef) return null;
      q = K.base('u1:' + a + op + b + '/' + lt(Q), 'unlike-a', L, e1.q + op + e2.q + ' = ' + K.Q('□x ' + (Bc < 0 ? '− ' + -Bc : '+ ' + Bc), Dt) + '. What number goes in the box?');
      K.dialQ(q, Acoef, function (v) { return sub && v === a + b ? 'subtract-sign' : v === a * b ? 'calc-error' : null; });
    } else if (L === 2) {
      if (!Acoef || !Bc) return null;
      q = K.base('u2:' + a + op + b + '/' + Dt, 'unlike-b', L, e1.q + op + e2.q + ' = ' + K.Q(K.pText([0, Acoef]) + ' + □', Dt) + '. What number goes in the box?');
      K.dialQ(q, Bc, function (v) { return sub && v === a * qv + b * p && b * p ? 'subtract-sign' : v === a * p + sg * b * qv ? 'calc-error' : null; });
      if (Math.abs(Bc) > 99) return null;
    } else if (L === 3) {
      if (!Acoef && !Bc) return null;
      q = K.base('u3:' + a + op + b + '/' + Dt, 'unlike-choice', L, (sub ? 'Subtract: ' : 'Add: ') + e1.q + op + e2.q + '.');
      var wrongS = K.pText([a * qv + b * p, a - b]);
      K.choiceQ(q, [opt(E(numer, Dt), true), opt(E(sx(a + sg * b), K.pText([p + qv, 2])), false, 'add-across'), opt(E(sub ? wrongS : sx(a + b), Dt), false, sub ? 'subtract-sign' : 'calc-error')], R);
      if (q.choices.length < 3) return null;
    } else {
      // shared factor: a/((x + p)(x + q)) + b/(x + q) = (b x + a + b p)/((x + p)(x + q))
      e1 = E(String(a), Dt); Acoef = sg * b; Bc = a + sg * b * p;
      if (!Bc) return null;
      q = K.base('u4:' + a + op + b + '/' + Dt, 'unlike-shared', L, e1.q + op + e2.q + ' = ' + K.Q(K.pText([0, Acoef]) + ' + □', Dt) + '. What number goes in the box?');
      K.dialQ(q, Bc, function (v) { return sub && v === a + b * p ? 'subtract-sign' : v === a * qv + sg * b * p * qv ? 'lcd-product-only' : null; });
      if (Math.abs(Bc) > 99) return null;
    }
    q.parts = { a: a, b: b, p: p, q: qv, sub: sub };
    K.figQ(q, K.frH(e1.t.split('/')[0], e1.t.indexOf('/') >= 0 ? (L === 4 ? Dt : (L === 1 ? 'x' : lt(P))) : '1') + op + K.frH(String(b), lt(Q)), L === 1 ? { mode: 'lcd', fracs: [{ num: [String(a)], den: ['x'] }, { num: [String(b)], den: [lt(Q)] }], op: sub ? '-' : '+', twin: false } : null);
    var l1 = L === 4 ? 'The LCD is ' + Dt + ': only the second fraction needs × (' + lt(P) + ').' : 'The LCD is ' + Dt + ': multiply each fraction, top and bottom, by the factor it is missing.';
    var top = L === 4 ? a + op + b + '(' + lt(P) + ')' : a + '(' + lt(Q) + ')' + op + b + (L === 1 ? 'x' : '(' + lt(P) + ')');
    q.explain = { steps: [l1, 'One fraction: ' + K.Q(top, Dt) + (sub ? ': the whole second top is subtracted.' : '.'), 'Multiply out and collect: ' + K.pText([Bc, Acoef]) + '.', 'Answer: ' + E(K.pText([Bc, Acoef]), Dt).q + '.'] };
    return q;
  }
  function boardUnlike(q, R) {
    var a = ri(1, 5, R), b = ri(1, 5, R), pq = K.distinct(2, -5, 5, R), P = X(pq[0]), Q = X(pq[1]), sub = q.parts ? q.parts.sub : R() < 0.5, sg = sub ? -1 : 1, op = sub ? ' − ' : ' + ';
    var Dt = prod(1, [P, Q]), t1 = K.pText([a * pq[1], a]), t2 = K.pText([b * pq[0], b]), res = K.pText(K.pAdd([a * pq[1], a], [b * pq[0], b], sg));
    var t = K.safeT([P, Q]), v1 = K.fracQ(a, t + pq[0]), v2 = K.fracQ(b, t + pq[1]).replace(/^−.*/, function (m) { return '(' + m + ')'; }), vr = K.fracQ(K.pEval(K.pAdd([a * pq[1], a], [b * pq[0], b], sg), t), (t + pq[0]) * (t + pq[1]));
    return K.boardRows('Unlike denominators: build the LCD', [
      { segs: [{ n: String(a), d: lt(P) }, op, { n: String(b), d: lt(Q) }], say: (sub ? 'Subtract ' : 'Add ') + E(String(a), lt(P)).q + ' ' + op.trim() + ' ' + E(String(b), lt(Q)).q + '. The denominators are different, so the pieces are different sizes.', small: true, extra: function () { return K.exclBox(roots([P, Q])); } },
      { segs: ['= ', { n: [{ t: a + '(' + lt(Q) + ')' }], d: [{ t: '(' + lt(P) + ')' }, { t: '(' + lt(Q) + ')', c: 0 }] }, op, { n: [{ t: b + '(' + lt(P) + ')' }], d: [{ t: '(' + lt(P) + ')', c: 1 }, { t: '(' + lt(Q) + ')' }] }], say: 'LCD ' + Dt + '. Multiply the first fraction by ' + lt(Q) + ' over itself, and the second by ' + lt(P) + ' over itself: each is multiplying by 1.', small: true },
      { segs: ['= ', { n: t1 + op + (sub ? '(' + t2 + ')' : t2), d: Dt }, ' = ', { n: res, d: Dt }], say: (sub ? 'One fraction. The second top goes in brackets, because all of it is subtracted. ' : 'One fraction over the LCD: add the tops. ') + 'Collect like terms: ' + res + '. The excluded values are still in the box.', small: true },
      { segs: ['check x = ' + t + ':  ' + v1 + op + v2 + ' = ' + vr + '  ✓'], say: 'Check with x = ' + t + ': ' + v1 + ' ' + op.trim() + ' ' + v2 + ' is ' + vr + ', and the answer gives ' + vr + ' too.', small: true }
    ], { y0: 66 });
  }

  /* ===== 9. Complex fractions (brief) ===== */
  function genComplex(score, R) {
    var L = K.levelOf(score), q;
    if (L === 1) {
      var bq = ri(2, 6, R), k = ri(2, 9, R), a = bq * k, d = pick(['x', 'x + 1', 'x − 2', '2x'], R);
      q = K.base('c1:' + a + '/' + bq + '/' + d, 'cx-num', L, 'Simplify ' + K.Q(a, d) + ' ÷ ' + K.Q(bq, d) + '. It is a whole number.');
      K.dialQ(q, k, function (v) { return v === a * bq % 100 && a * bq < 100 ? 'divide-no-reciprocal' : null; });
      K.figQ(q, K.frH(K.frH(a, d, 'rx-sm'), K.frH(bq, d, 'rx-sm')), null);
      q.explain = { steps: ['Multiply by the reciprocal: ' + K.Q(a, d) + ' × ' + K.Q(d, bq) + '.', K.wrapD(d) + ' divides out: ' + K.Q(a, bq) + ' = ' + k + '.'] };
      return q;
    }
    if (L === 2) {
      var b2 = ri(2, 6, R), k2 = ri(2, 6, R), a2 = b2 * k2;
      q = K.base('c2:' + a2 + '/' + b2, 'cx-mono', L, 'Simplify ' + K.Q(K.Q(a2, 'x'), K.Q(b2, 'x²')) + ', for x ≠ 0.');
      K.choiceQ(q, [opt(E(k2 + 'x', null), true), opt(E(String(k2), 'x'), false, 'divide-no-reciprocal'), opt(E(String(k2), null), false, 'calc-error')], R);
      K.figQ(q, K.frH(K.frH(a2, 'x', 'rx-sm'), K.frH(b2, 'x²', 'rx-sm')), null);
      q.explain = { steps: ['Multiply the top and the bottom by x² (the LCD of the small fractions).', 'Top: ' + a2 + 'x. Bottom: ' + b2 + '.', K.Q(a2 + 'x', b2) + ' = ' + k2 + 'x.'] };
      return q;
    }
    var c = ri(1, 7, R);
    if (L === 3) {
      var dd = ri(1, 7, R);
      q = K.base('c3:' + c + ':' + dd, 'cx-one', L, 'Simplify ' + K.Q('1 + ' + K.Q(c, 'x'), '1 − ' + K.Q(dd, 'x')) + '.');
      K.choiceQ(q, [opt(E(lt(X(c)), lt(X(-dd))), true), opt(E(lt(X(-dd)), lt(X(c))), false, 'divide-no-reciprocal'), opt(numE(c, -dd), false, 'cancel-terms')], R);
      if (q.choices.length < 3) return null;
      K.figQ(q, K.frH('1 + ' + K.frH(c, 'x', 'rx-sm'), '1 − ' + K.frH(dd, 'x', 'rx-sm')), null);
      q.explain = { steps: ['Multiply the top and the bottom by x.', 'Top: x + ' + c + '. Bottom: x − ' + dd + '.', 'Answer: ' + E(lt(X(c)), lt(X(-dd))).q + ', with x ≠ 0 and x ≠ ' + dd + '.'] };
      return q;
    }
    var ty = pick(['a', 'b', 'c'], R), top, bot, ans, mult;
    if (ty === 'a') { top = K.frH('x', c, 'rx-sm') + ' − ' + K.frH(c, 'x', 'rx-sm'); bot = K.frH('1', 'x', 'rx-sm') + ' + ' + K.frH('1', c, 'rx-sm'); ans = -c; mult = c + 'x'; q = K.base('c4a:' + c, 'cx-dial', L, 'Simplify ' + K.Q(K.Q('x', c) + ' − ' + K.Q(c, 'x'), K.Q(1, 'x') + ' + ' + K.Q(1, c)) + '.'); }
    else { top = 'x − ' + K.frH(c * c, 'x', 'rx-sm'); bot = '1 ' + (ty === 'b' ? '+' : '−') + ' ' + K.frH(c, 'x', 'rx-sm'); ans = ty === 'b' ? -c : c; mult = 'x'; q = K.base('c4' + ty + ':' + c, 'cx-dial', L, 'Simplify ' + K.Q('x − ' + K.Q(c * c, 'x'), '1 ' + (ty === 'b' ? '+' : '−') + ' ' + K.Q(c, 'x')) + '.'); }
    q.text += ' It simplifies to x + □. What number goes in the box?'; q.say = K.spoken(q.text);
    K.dialQ(q, ans, function (v) { return v === -ans ? 'calc-error' : v === c * c ? 'cancel-terms' : null; });
    K.figQ(q, K.frH(top, bot), null);
    q.explain = { steps: ['Multiply the top and the bottom by ' + mult + '.', 'The top becomes ' + (ty === 'a' ? '' : '') + 'x² − ' + c * c + ' = (x − ' + c + ')(x + ' + c + ').', 'The bottom becomes ' + (ty === 'a' ? c + ' + x' : ty === 'c' ? 'x − ' + c : 'x + ' + c) + '. Divide out the shared factor: x ' + (ans < 0 ? '− ' + -ans : '+ ' + ans) + '.'] };
    return q;
  }
  function boardComplex(q, R) {
    var c = ri(2, 6, R);
    return K.boardRows('A complex fraction, two ways', [
      { segs: [{ n: '1 + ' + c + '/x', d: '1 − ' + c + '/x' }], say: 'A complex fraction has fractions inside it: ' + K.Q('1 + ' + K.Q(c, 'x'), '1 − ' + K.Q(c, 'x')) + '. Excluded: x ≠ 0 at once.', small: true, extra: function () { return K.exclBox([0, c]); } },
      { segs: ['way 1:  × {{frac:x|x}}  →  ', { n: 'x + ' + c, d: 'x − ' + c }], say: 'Way 1: multiply the top and the bottom by x, the LCD of the small fractions. That is multiplying by 1.', small: true },
      { segs: ['way 2:  ', { n: 'x + ' + c, d: 'x' }, ' ÷ ', { n: 'x − ' + c, d: 'x' }, ' = ', { n: 'x + ' + c, d: 'x' }, ' × ', { n: 'x', d: 'x − ' + c }], say: 'Way 2: write the top and the bottom as single fractions, then divide by multiplying by the reciprocal.', small: true },
      { segs: ['both: ', { n: 'x + ' + c, d: 'x − ' + c }, '   (way 1 is shorter here)'], say: 'Both give ' + K.Q('x + ' + c, 'x − ' + c) + ', with x ≠ 0 and x ≠ ' + c + '. Way 1 has fewer steps here.', small: true }
    ], { y0: 66 });
  }

  /* ===== 10. Find the error, and the quotient form a(x)/b(x) = q(x) + r/b(x) ===== */
  var ERR = { 'cancel-terms': 'crossed out a term, not a factor', 'cancel-partial': 'divided only one term by the number', 'subtract-sign': 'subtracted only the first term of the second top', 'add-across': 'added the tops and the bottoms', 'opposite-not-seen': 'treated opposite factors as equal', 'divide-no-reciprocal': 'did not flip the second fraction' };
  // a line made of expressions and plain text: { t, h }
  function J() { var t = '', h = ''; [].forEach.call(arguments, function (x) { if (typeof x === 'string') { t += x; h += x; } else { t += x.t; h += x.h; } }); return { t: t, h: h }; }
  function faulty(type, R) {
    var b = K.distinct(3, 1, 8, R), A = X(b[0]), B = X(b[1]), C = X(b[2]), w, r, bad = 1;
    if (type === 'cancel-terms') { w = [E(prod(1, [A, B]), prod(1, [A, C])), E(lt(B), lt(C)), E(String(B.b), String(C.b))]; bad = 2; r = E(lt(B), lt(C)); }
    else if (type === 'cancel-partial') { var k = pick([2, 3, 4], R); w = [E(K.pText([k * b[0], k * b[1]]), String(k)), E(K.pText([k * b[0], b[1]]), null)]; r = E(K.pText([b[0], b[1]]), null); }
    else if (type === 'subtract-sign') { var t1 = K.pText([b[0], 3]), t2 = K.pText([-b[1], 1]); w = [J(E(t1, 'x'), ' − ', E(t2, 'x')), E(t1 + ' − x − ' + b[1], 'x'), E(K.pText([b[0] - b[1], 2]), 'x')]; r = E(K.pText([b[0] + b[1], 2]), 'x'); }
    else if (type === 'add-across') { w = [J(E(String(b[0]), 'x'), ' + ', E(String(b[1]), lt(C))), E(String(b[0] + b[1]), K.pText([b[2], 2]))]; r = E(K.pText([b[0] * b[2], b[0] + b[1]]), prod(1, [X(0), C])); }
    else if (type === 'opposite-not-seen') { var a0 = b[0]; w = [E(prod(1, [F(-1, a0, true), B]), prod(1, [X(-a0), C])), E(lt(B), lt(C))]; r = E(prod(-1, [B]), lt(C)); }
    else { w = [J(E(lt(A), lt(B)), ' ÷ ', E(lt(A), lt(C))), J(E(lt(A), lt(B)), ' × ', E(lt(A), lt(C))), E(prod(1, [A, A]), prod(1, [B, C]))]; r = E(lt(C), lt(B)); }
    return { eq0: w[0].t, wrong: w.map(function (x) { return x.t; }), wrongH: w.map(function (x) { return x.h; }), bad: bad, right: r.t, rightQ: r.q };
  }
  function genFix(score, R) {
    var L = K.levelOf(score), name = pick(NAMES, R), q;
    if (L >= 3 && R() < 0.45) {
      // A-APR.6: (x² + s x + p)/(x + d) = x + m + r/(x + d)
      var d = nz(-6, 6, R), m = nz(-6, 6, R), r = nz(-9, 9, R), s = m + d, p = r + d * m, top = K.pText([p, s, 1]);
      if (!s || !p) return null;
      q = K.base('qf:' + top + '/' + lt(X(d)), 'fix-quotient', L, 'Write ' + E(top, lt(X(d))).q + ' as x ' + (m < 0 ? '− ' + -m : '+ ' + m) + ' + ' + K.Q('□', lt(X(d))) + '. What number goes in the box?');
      K.dialQ(q, r, function (v) { return v === p ? 'cancel-terms' : v === p + d * m ? 'calc-error' : null; });
      if (Math.abs(p + d * m) > 99) return null;
      K.figQ(q, K.frH(top, lt(X(d))), null);
      q.explain = { steps: ['(x ' + (m < 0 ? '− ' + -m : '+ ' + m) + ')(' + lt(X(d)) + ') = ' + K.pText([d * m, s, 1]) + '.', 'Remainder: ' + top + ' − (' + K.pText([d * m, s, 1]) + ') = ' + sx(r) + '.', 'So ' + E(top, lt(X(d))).q + ' = x ' + (m < 0 ? '− ' + -m : '+ ' + m) + (r < 0 ? ' − ' : ' + ') + K.Q(Math.abs(r), lt(X(d))) + '.'] };
      return q;
    }
    var types = L === 1 ? ['cancel-terms', 'add-across', 'cancel-partial'] : L === 2 ? ['cancel-terms', 'cancel-partial', 'subtract-sign', 'add-across'] : ['subtract-sign', 'opposite-not-seen', 'divide-no-reciprocal', 'cancel-partial', 'cancel-terms'];
    var type = pick(types, R), Fz = faulty(type, R), form = pick(L === 1 ? ['what'] : ['what', 'where', 'what'], R);
    q = K.base('fx:' + form + ':' + Fz.wrong.join('|'), 'fix-' + form, L, '');
    q.err = type; q.wrongLines = Fz.wrong; q.errDesc = name + ' ' + ERR[type] + '.';
    if (form === 'where' && Fz.wrong.length >= 3) {
      q.text = 'Which line of ' + name + '’s working has the first mistake?'; q.say = K.spoken(q.text);
      K.choiceQ(q, Fz.wrong.slice(1).map(function (_, i) { return { t: 'Line ' + (i + 2), ok: i + 1 === Fz.bad, tag: 'missed-error' }; }).concat([{ t: 'There is no mistake', tag: 'missed-error' }]), R, true);
    } else {
      q.kind = 'fix-what';
      q.text = 'What went wrong in ' + name + '’s working?'; q.say = K.spoken(q.text);
      var others = K.shuffle(Object.keys(ERR).filter(function (k) { return k !== type; }), R).slice(0, 2);
      K.choiceQ(q, [{ t: 'They ' + ERR[type], ok: true }].concat(others.map(function (k) { return { t: 'They ' + ERR[k], tag: 'missed-error' }; })), R);
    }
    q.bad = Fz.bad;
    K.figQ(q, '<ol class="rx-work">' + Fz.wrongH.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ol>', null, name + '’s working');
    q.explain = { steps: ['The mistake is in line ' + (Fz.bad + 1) + ': ' + name + ' ' + ERR[type] + '.', 'Correct result: ' + Fz.rightQ + '.'] };
    return q;
  }
  function boardFix(q, R) {
    if (q.kind === 'fix-quotient') {
      var d = nz(-5, 5, R), m = nz(-5, 5, R), r = nz(-7, 7, R), s = m + d, p = r + d * m, top = K.pText([p, s, 1]), D = lt(X(d)), mm = 'x ' + (m < 0 ? '− ' + -m : '+ ' + m);
      return K.boardRows('Quotient and remainder', [
        { segs: [{ n: top, d: D }], say: 'Write ' + E(top, D).q + ' as a polynomial plus a fraction. Like {{frac:17|5}} = 3 + {{frac:2|5}}.', small: true },
        { segs: ['(' + mm + ')(' + D + ') = ' + K.pText([d * m, s, 1])], say: 'Find what times ' + D + ' gives the x² and x terms: ' + mm + '.', small: true },
        { segs: [top + ' − (' + K.pText([d * m, s, 1]) + ') = ' + sx(r)], say: 'The remainder is what is left: ' + sx(r) + '.', small: true },
        { segs: ['= ' + mm + ' + ', { n: sx(r), d: D }], say: 'So ' + E(top, D).q + ' = ' + mm + ' + ' + K.Q(sx(r), D) + ', with x ≠ ' + sx(-d) + '.', small: true }
      ], { y0: 66 });
    }
    var type = q.err === 'opposite-not-seen' || q.err === 'divide-no-reciprocal' ? 'subtract-sign' : q.err || 'cancel-terms';
    if (type === 'cancel-terms') return boardFactor(q, R);
    if (type === 'subtract-sign') return boardSame({ kind: 'same-choice' }, R);
    var a = ri(1, 6, R), b = ri(1, 6, R);
    if (type === 'add-across') return boardCompare('Never add across', { name: pick(NAMES, R), bad: 1, lines: [[{ n: '1', d: '2' }, ' + ', { n: '1', d: '3' }], ['= ', { n: '2', d: '5' }]] }, { name: pick(NAMES, R), lines: [[{ n: '1', d: '2' }, ' + ', { n: '1', d: '3' }], ['= ', { n: '3', d: '6' }, ' + ', { n: '2', d: '6' }, ' = ', { n: '5', d: '6' }]] },
      'Adding the tops and the bottoms gives {{frac:2|5}}, which is less than {{frac:1|2}} on its own. Same-sized pieces first: sixths. With expressions it is the same: ' + K.Q(a, 'x') + ' + ' + K.Q(b, 'x + 1') + ' needs the LCD x(x + 1).', ['{{frac:2|5}} < {{frac:1|2}} ✗', '{{frac:5|6}} ✓']);
    var k = pick([2, 3, 4], R);
    return boardCompare('Divide every term', { name: pick(NAMES, R), bad: 1, lines: [[{ n: K.pText([k * a, k]), d: String(k) }], ['= ' + K.pText([k * a, 1])]] }, { name: pick(NAMES, R), lines: [[{ n: K.pText([k * a, k]), d: String(k) }], ['= ', { n: k + '(' + lt(X(a)) + ')', d: String(k) }], ['= ' + lt(X(a))]] },
      'Dividing by ' + k + ' divides every term on top. Take ' + k + ' out as a factor first, then ' + K.Q(k, k) + ' = 1.', ['x = 1: ' + (1 + k * a) + ' ✗', 'x = 1: ' + (1 + a) + ' ✓']);
  }

  K.gen = { excl: genExcl, factor: genFactor, simplify: genSimplify, multiply: genMultiply, divide: genDivide, same: genSame, lcd: genLcd, unlike: genUnlike, complex: genComplex, fix: genFix };
  K.board = { excl: boardExcl, factor: boardFactor, simplify: boardSimplifyQ, multiply: boardMultiply, divide: boardDivide, same: boardSame, lcd: boardLcd, unlike: boardUnlike, complex: boardComplex, fix: boardFix };
  K.maker = function (name) { return function (score, R, recent) {
    var q = null;
    for (var g = 0; g < 300; g++) { var c = null; try { c = K.gen[name](score, R); } catch (e) { c = null; } if (!c || recent.indexOf(c.key) >= 0) continue; q = c; break; }
    if (!q) for (var h = 0; h < 200 && !q; h++) q = K.gen[name](score, R);
    if (q) { q.skill = name; if (q.figHtml && q.explain && !q.explain.fig) { var h = q.figHtml; q.explain.fig = { node: function () { var d = document.createElement('div'); d.className = 'rx-q rx-qsm'; d.innerHTML = h; return d; } }; } }
    return q; }; };
  K.boarder = function (name) { return function (q, R) { return K.board[name](q, R); }; };
  K.cancelAll = cancelAll; K.resultE = resultE; K.roots = roots;
  // audit: the answer is keyed right and every distractor is really different from it
  K.audit = function (q) {
    if (q.input === 'choice') { if (!(q.ans >= 0)) return 'no right choice'; if (q.choicesHtml && q.choicesHtml.length !== q.choices.length) return 'html choices'; return ''; }
    if (!Number.isInteger(q.ans)) return 'not a whole-number answer';
    return '';
  };
})();
