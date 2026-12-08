/* "Share and deal": fractions as division (Grade 5 module g5-frac-div, 5.NF.3 and 5.NF.7). Built from
   curriculum/k10/MANIPULATIVES-RESEARCH.md, Grade 5 fractions as division.
   Share mode (5.NF.3): a wholes (flatbreads, ribbons, bars) shared fairly by b people. The student may first give out
   whole ones (while every person can still get one), then chooses how many equal pieces to cut each remaining whole
   into, and deals the pieces one round at a time: a round gives one piece to every person, so shares are always fair,
   and a round that would not go round is refused (a constrained action). Pieces not yet dealt stay visible. Re-cutting
   collects the pieces back. The symbols are rewritten with every move: 7 ÷ 3 = 2 1/3 = 7/3. The operation keeps its
   ÷ sign and the share is a stacked fraction.
   Unit mode (5.NF.7a): one whole bar cut into n parts; one part (1/n) is shared by k people. The student cuts that part
   into equal pieces; dashed lines carry the cut across the other parts, so the whole shows n × pieces equal parts and a
   share can be named: 1/3 ÷ 4 = 1/12, with the check 1/12 × 4 = 1/3.
   How-many mode (5.NF.7b): k whole bars; the student cuts every bar into equal parts and the pieces are numbered, so
   "how many 1/n are in k?" is counted: 4 ÷ 1/3 = 12, with the check 12 × 1/3 = 4.

   G23Tools.fshare(cfg):
     share:   { a (wholes, 1-8), b (people, 2-8), item ('flatbreads'), start: { whole, cuts, rounds }, maxCuts (12),
                allow: { whole (default false: the "whole ones each" stepper), cuts (true), deal (true) },
                readout: 'live' | 'hidden' (the share shows ? until the check), size }
     unit:    { mode: 'unit', n (the unit fraction 1/n), k (people), start: { split }, maxSplit (12), readout }
     howmany: { mode: 'howmany', k (wholes, 1-6), n (the unit fraction 1/n), start: { cuts }, maxCuts (12), readout }
     still: true draws G23Fig.fshare(cfg) with no controls.
   get() -> share: { mode, a, b, whole, cuts, rem (wholes left to cut), rounds, maxRounds, pieces, dealt, left,
              eachNum, eachDen (the share as eachNum/eachDen), value, fair (nothing left), done, peeks, log }
            unit: { mode, n, k, split, d (n × split), value (1/d), done (split === k), peeks, log }
            howmany: { mode, k, n, cuts, count (k × cuts), done (cuts === n), peeks, log }
   Returns { node, get(), set(state), lock(), onChange(fn), showNumbers() }; the log records each move (ms since start).
   G23Tools.fshare.state(cfg, example) is the pure function set(example) uses; g23/tools/validate.js loads it.
   G23Fig.fshare(opts): a still picture (HTML string). opts: the cfg above; by default the task is drawn done (share:
     cuts b, every piece dealt, or with wholesFirst: true whole ones first; unit: split k; howmany: cuts n); any of
     whole, cuts, rounds, split override. eq: true (with the result) | 'hide' (result ?) | 'plain' (the division only) |
     false; plates (share: false hides the people's plates); note (share: false hides the line about whole ones given out); check (true adds the multiplication check, with eq true);
     width, alt. It never prints the result unless eq is true.
   Measure mode (added for the Grade 6 module g6-frac-div, 6.NS.1: "how many groups of b fit in a?"). The dividend a is a
     shaded bar on a scale of whole numbers; the divisor b is a separate piece above it. The student chooses a unit (pieces
     in each whole) and groups can be laid only once that unit cuts both a and b exactly (a common denominator, a
     constrained action). Groups of b are laid along a one at a time and numbered; a last group that only partly fits
     stops where a ends and the rest of it stays outlined with dashes, so the fraction of a group can be named. A number
     line under the bar shows one hop per group. The symbols: 3/4 ÷ 1/2 = 3/4 ÷ 2/4 = 3 ÷ 2 = 1 1/2 (check 1 1/2 × 1/2 = 3/4).
     cfg: { mode: 'measure', a, b ([n, d], a whole number, or { w, n, d }), unit (start pieces in each whole, default 1),
            maxUnit (24), start: { unit, groups }, allow: { unit, groups }, line (default true: the number line),
            readout }
     get() -> { mode, a, b ([n, d]), A, B (values), unit, maxUnit, common (least common denominator), fits, P, G (a and b
            in units, null unless fits), full (whole groups), part (pieces of the last group, null unless fits), need
            (groups to lay), groups, wholes (on the scale), qn, qd (the quotient, lowest terms), value, done, peeks, log }
   Per mode (added for g6-frac-div: "how much fills one?", the partitive meaning). One whole container (a jar) is a bar
     cut into b's denominator d; the known amount a fills b's numerator c of those parts. The student splits the amount
     into parts (only c parts line up with the jar), then fills the rest of the jar part by part; each part holds a ÷ c,
     the jar holds d × that: 2/3 ÷ 3/4 = (2/3 ÷ 3) × 4 = 8/9, the reciprocal made visible. b is a proper fraction.
     cfg: { mode: 'per', a, b ([c, d], c < d), item ('jar'), unitWord ('cups'), maxSplit (12), start: { split, fill },
            allow: { split, fill }, readout }
     get() -> { mode, a, b, c, d, split, maxSplit, splitOk (split === c), fill (parts filled, c to d), pn, pd (one part),
            tn, td (the whole container, lowest terms), value, done, peeks, log }
     G23Fig.fshare for both: drawn done by default (measure: unit = common, every group laid; per: split c, fill d); unit,
     groups, split, fill override; eq true | 'hide' | 'plain' as above; check adds the multiplication check; line false
     hides the number line (measure); item, unitWord (per).
     Everything above is unchanged when cfg.mode is not 'measure' or 'per'.
   No DOM work happens at load time, so the validator can load this file in node. */
(function () {
  'use strict';
  var INK = '#1F2A37', MUTE = '#56606E', GOOD = '#2E7D4F', BREAD = '#F6E7C8', BREADL = '#C9A66B', COLA = '#9CC1E8', NAVA = '#2C5F93', SHARE = '#4E9A6C';
  var BAD = '#B3261E', GRPC = ['#F4CD7E', '#F2A7A0'], GRPD = ['#8A5A10', '#A33E36'], FILLC = '#A8D5B5';
  var PCOL = ['#9CC1E8', '#F4CD7E', '#A8D5B5', '#F2A7A0', '#C9B6E4', '#F7C59F', '#9ED8DB', '#D9D27E'];
  function f1(x) { return (Math.round(x * 10) / 10).toString(); }
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function watchSize(node, fn) {
    if (window.ResizeObserver) new ResizeObserver(function () { fn(); }).observe(node); else window.addEventListener('resize', fn);
    var tries = 0; (function first() { if (node.isConnected && node.clientWidth) fn(); else if (tries++ < 120) requestAnimationFrame(first); })();
  }
  function clamp(v, lo, hi) { v = Math.round(+v); if (isNaN(v)) v = lo; return Math.max(lo, Math.min(hi, v)); }
  function pick(a, b, c) { return a != null ? a : b != null ? b : c; }
  function modeOf(cfg) { return cfg.mode === 'unit' || cfg.mode === 'howmany' || cfg.mode === 'measure' || cfg.mode === 'per' ? cfg.mode : 'share'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function red(n, d) { var g = gcd(n, d); return [n / g, d / g]; }
  // a fraction given as [n, d], a whole number, or { w, n, d }: [n, d] improper
  function pair(v, def) {
    if (v == null) return def.slice();
    if (typeof v === 'number') return [v, 1];
    if (Array.isArray(v)) return [Math.max(0, +v[0] || 0), Math.max(1, +v[1] || 1)];
    var d = Math.max(1, +v.d || 1); return [(+v.w || 0) * d + (+v.n || 0), d];
  }

  /* ================= pure state ================= */
  function fshareState(cfg, s) {
    cfg = cfg || {}; s = s || {};
    var st0 = cfg.start || {}, mode = modeOf(cfg), out;
    if (mode === 'share') {
      var a = Math.max(1, +cfg.a || 1), b = Math.max(1, +cfg.b || 2), maxCuts = cfg.maxCuts || 12;
      var whole = clamp(pick(s.whole, st0.whole, 0), 0, Math.floor(a / b)), rem = a - whole * b;
      var cuts = clamp(pick(s.cuts, st0.cuts, 1), 1, maxCuts), pieces = rem * cuts, maxRounds = Math.floor(pieces / b);
      var rounds = clamp(pick(s.rounds, st0.rounds, 0), 0, maxRounds), dealt = rounds * b, left = pieces - dealt;
      out = { mode: 'share', a: a, b: b, whole: whole, rem: rem, cuts: cuts, maxCuts: maxCuts, pieces: pieces, maxRounds: maxRounds, rounds: rounds, dealt: dealt, left: left,
        eachNum: whole * cuts + rounds, eachDen: cuts };
      out.value = out.eachNum / out.eachDen;
      out.fair = left === 0;
      out.done = left === 0 && Math.abs(out.value * b - a) < 1e-9;
    } else if (mode === 'unit') {
      var n = Math.max(1, +cfg.n || 2), k = Math.max(1, +cfg.k || 2), maxS = cfg.maxSplit || 12, split = clamp(pick(s.split, st0.split, 1), 1, maxS);
      out = { mode: 'unit', n: n, k: k, split: split, maxSplit: maxS, d: n * split, value: 1 / (n * split), done: split === k };
    } else if (mode === 'measure') {
      var MA = pair(cfg.a, [3, 4]), MB = pair(cfg.b, [1, 4]), maxU = cfg.maxUnit || 24;
      if (MB[0] === 0) MB = [1, MB[1]];
      var u = clamp(pick(s.unit, st0.unit, cfg.unit != null ? cfg.unit : 1), 1, maxU);
      var fits = (u * MA[0]) % MA[1] === 0 && (u * MB[0]) % MB[1] === 0;
      var mP = fits ? u * MA[0] / MA[1] : null, mG = fits ? u * MB[0] / MB[1] : null;
      var qr = red(MA[0] * MB[1], MA[1] * MB[0]), full = Math.floor(qr[0] / qr[1]), need = full + (qr[0] % qr[1] ? 1 : 0);
      var groups = clamp(pick(s.groups, st0.groups, 0), 0, fits ? need : 0);
      out = { mode: 'measure', a: MA, b: MB, A: MA[0] / MA[1], B: MB[0] / MB[1], unit: u, maxUnit: maxU, common: lcm(MA[1], MB[1]), fits: fits, P: mP, G: mG,
        full: full, part: fits ? mP - full * mG : null, need: need, groups: groups, wholes: Math.max(1, Math.ceil(Math.max(MA[0] / MA[1], need * MB[0] / MB[1]) - 1e-9)),
        qn: qr[0], qd: qr[1], value: qr[0] / qr[1], done: fits && groups === need };
    } else if (mode === 'per') {
      var PA = pair(cfg.a, [2, 3]), PB = pair(cfg.b, [1, 2]), pc = Math.max(1, PB[0]), pd = Math.max(pc, PB[1]), maxSp = cfg.maxSplit || 12;
      var psplit = clamp(pick(s.split, st0.split, 1), 1, maxSp), pok = psplit === pc;
      var pfill = clamp(pick(s.fill, st0.fill, pc), pc, pok ? pd : pc), per1 = red(PA[0], PA[1] * pc), tot = red(PA[0] * pd, PA[1] * pc);
      out = { mode: 'per', a: PA, b: [pc, pd], c: pc, d: pd, split: psplit, maxSplit: maxSp, splitOk: pok, fill: pfill, pn: per1[0], pd: per1[1], tn: tot[0], td: tot[1],
        value: tot[0] / tot[1], done: pok && pfill === pd };
    } else {
      var K = Math.max(1, +cfg.k || 1), N = Math.max(1, +cfg.n || 2), maxC = cfg.maxCuts || 12, c = clamp(pick(s.cuts, st0.cuts, 1), 1, maxC);
      out = { mode: 'howmany', k: K, n: N, cuts: c, maxCuts: maxC, count: K * c, done: c === N };
    }
    out.peeks = 0; out.log = [];
    return out;
  }

  /* ================= writing it down ================= */
  function frac(n, d, cls) { return '<span class="fr-frac' + (cls ? ' ' + cls : '') + '"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function W_(n) { return '<span class="fs-w">' + n + '</span>'; }
  // a share num/den as a fraction, and as a mixed or whole number when it is more than 1: 7/3 = 2 1/3
  function amount(num, den, both) {
    if (den === 1) return W_(num);
    if (num < den) return frac(num, den);
    var w = Math.floor(num / den), r = num % den, mixed = r ? '<span class="fs-mix">' + W_(w) + frac(r, den) + '</span>' : W_(w);
    return both === false ? mixed : mixed + ' <span class="fs-op">=</span> ' + frac(num, den);
  }
  var Q = '<span class="fs-q">?</span>', DIV = ' <span class="fs-op">÷</span> ', EQ = ' <span class="fs-op">=</span> ', X = ' <span class="fs-op">×</span> ';
  function eqHTML(st, mode, check) {
    var hide = mode === 'hide', plain = mode === 'plain';
    if (st.mode === 'measure') {
      var lm = amount(st.a[0], st.a[1], false) + DIV + amount(st.b[0], st.b[1], false);
      if (plain) return lm;
      var ren = st.fits && st.unit > 1 && !(st.a[1] === st.unit && st.b[1] === st.unit) ? EQ + frac(st.P, st.unit) + DIV + frac(st.G, st.unit) : '';
      if (hide || !st.done) return lm + ren + EQ + Q;
      return lm + ren + EQ + W_(st.P) + DIV + W_(st.G) + EQ + '<b class="fs-res">' + amount(st.qn, st.qd, false) + '</b>' +
        (check ? '<span class="fs-chk">' + amount(st.qn, st.qd, false) + X + amount(st.b[0], st.b[1], false) + EQ + amount(st.a[0], st.a[1], false) + '</span>' : '');
    }
    if (st.mode === 'per') {
      var lp = amount(st.a[0], st.a[1], false) + DIV + frac(st.c, st.d);
      if (plain) return lp;
      if (hide || !st.done) return lp + EQ + Q;
      return lp + EQ + '<b class="fs-res">' + amount(st.tn, st.td, false) + '</b>' +
        (check ? '<span class="fs-chk">' + amount(st.tn, st.td, false) + X + frac(st.c, st.d) + EQ + amount(st.a[0], st.a[1], false) + '</span>' : '');
    }
    if (st.mode === 'share') {
      var left = W_(st.a) + DIV + W_(st.b);
      if (plain) return left;
      if (hide || !st.done) return left + EQ + Q;
      // a fraction first when it came from cutting every whole into b (3 ÷ 4 = 3/4); the mixed number first after whole ones
      var g = st.eachDen, n = st.eachNum;
      if (n % g === 0) return left + EQ + '<b class="fs-res">' + W_(n / g) + '</b>';
      if (st.whole) return left + EQ + '<b class="fs-res">' + amount(n, g) + '</b>';
      return left + EQ + '<b class="fs-res">' + frac(n, g) + (n > g ? ' <span class="fs-op">=</span> ' + amount(n, g, false) : '') + '</b>';
    }
    if (st.mode === 'unit') {
      var l2 = frac(1, st.n) + DIV + W_(st.k);
      if (plain) return l2;
      if (hide || !st.done) return l2 + EQ + Q;
      return l2 + EQ + '<b class="fs-res">' + frac(1, st.d) + '</b>' + (check ? '<span class="fs-chk">' + frac(1, st.d) + X + W_(st.k) + EQ + frac(1, st.n) + '</span>' : '');
    }
    var l3 = W_(st.k) + DIV + frac(1, st.n);
    if (plain) return l3;
    if (hide || !st.done) return l3 + EQ + Q;
    return l3 + EQ + '<b class="fs-res">' + W_(st.count) + '</b>' + (check ? '<span class="fs-chk">' + W_(st.count) + X + frac(1, st.n) + EQ + W_(st.k) + '</span>' : '');
  }
  // the message line (HTML: fractions stacked)
  function message(st, shown, item, word) {
    if (st.mode === 'measure') {
      var fa = amount(st.a[0], st.a[1], false), fb = amount(st.b[0], st.b[1], false);
      if (!st.fits) return st.unit === 1 ? 'Cut the wholes into equal pieces that measure both ' + fa + ' and ' + fb + ' exactly.' : 'Pieces of ' + frac(1, st.unit) + ' do not measure both exactly. Try other pieces.';
      if (!st.groups) return shown ? fa + ' is ' + st.P + (st.P === 1 ? ' piece' : ' pieces') + '; one group is ' + st.G + '. Lay groups of ' + fb + ' along it.' : 'Lay groups of ' + fb + ' along ' + fa + '.';
      if (!st.done) return st.groups + (st.groups === 1 ? ' group' : ' groups') + ' so far. Keep going.';
      if (!st.part) return shown ? st.full + ' whole groups fit exactly.' : 'Count the groups.';
      var pf = red(st.part, st.G);
      return shown ? (st.full ? st.full + (st.full === 1 ? ' whole group and ' : ' whole groups and ') : 'Not one whole group: ') + st.part + ' of the ' + st.G + ' pieces of a group, ' + frac(pf[0], pf[1]) + ' of a group.' : 'Count the groups, and the part of a group.';
    }
    if (st.mode === 'per') {
      item = item || 'jar'; word = word || 'cups';
      var fa2 = amount(st.a[0], st.a[1], false), one = amount(st.pn, st.pd, false);
      if (!st.splitOk) return st.split === 1 ? 'The ' + fa2 + ' ' + word + ' fill ' + st.c + ' parts of the ' + item + '. Split the amount into those parts.' : 'The amount is split into ' + st.split + ', but it fills ' + st.c + ' parts.';
      if (st.fill < st.d) return shown ? 'Each part holds ' + one + ' ' + word + '. Fill the rest of the ' + item + '.' : 'Fill the rest of the ' + item + ', one part at a time.';
      return shown ? st.d + ' parts × ' + one + ' = ' + amount(st.tn, st.td, false) + ' ' + word + ' for the whole ' + item + '.' : 'How much fills the whole ' + item + '?';
    }
    item = item || 'wholes';
    if (st.mode === 'share') {
      var each = st.whole ? st.whole + ' whole' + (st.whole > 1 ? 's' : '') + ' each' : '';
      if (st.rem === 0) return st.done ? 'Fair shares: ' + st.whole + ' each, nothing left.' : 'Give out whole ' + item + '.';
      if (st.cuts === 1) return (each ? each + '. ' : '') + (st.rem < st.b ? st.rem + ' left: not enough for everyone. Cut ' + (st.rem === 1 ? 'it' : 'them') + ' into equal pieces.' : 'Cut the ' + item + ' into equal pieces, or deal them whole.');
      if (!st.rounds) return st.pieces + ' pieces of ' + frac(1, st.cuts) + ' for ' + st.b + ' people. Deal them out.';
      if (st.left && st.rounds < st.maxRounds) return 'Each has ' + (st.whole ? st.whole + ' and ' : '') + st.rounds + (st.rounds === 1 ? ' piece' : ' pieces') + ' so far. Keep dealing.';
      if (st.left) return st.left + (st.left === 1 ? ' piece is' : ' pieces are') + ' left: not enough to go round. Cut into different pieces?';
      return shown ? 'Fair shares! Each gets ' + (st.whole ? st.whole + ' and ' : '') + st.rounds + (st.rounds === 1 ? ' piece' : ' pieces') + ' of ' + frac(1, st.cuts) + '.' : 'Fair shares! Nothing is left over.';
    }
    if (st.mode === 'unit') {
      if (st.split === 1) return 'Cut the shaded ' + frac(1, st.n) + ' into ' + st.k + ' equal pieces, one for each person.';
      if (!st.done) return 'The ' + frac(1, st.n) + ' is cut into ' + st.split + ' pieces, but there are ' + st.k + ' people.';
      return shown ? 'Every part is cut the same way: ' + st.n + ' × ' + st.k + ' = ' + st.d + ' pieces in the whole.' : 'One piece each. What part of the whole is one piece?';
    }
    if (st.cuts === 1) return 'Cut every whole into pieces of ' + frac(1, st.n) + '.';
    if (!st.done) return 'These pieces are ' + frac(1, st.cuts) + ', not ' + frac(1, st.n) + '.';
    return shown ? st.k + ' wholes × ' + st.n + ' pieces each = ' + st.count + ' pieces of ' + frac(1, st.n) + '.' : 'Count the pieces of ' + frac(1, st.n) + '.';
  }

  /* ================= drawing ================= */
  function svgFrac(x, y, n, d, s, col, halo) {
    return '<g transform="translate(' + f1(x) + ' ' + f1(y) + ')" font-size="' + s + '" font-weight="900" text-anchor="middle" fill="' + (col || INK) + '" pointer-events="none"' + (halo ? ' paint-order="stroke" stroke="' + halo + '" stroke-width="4" stroke-linejoin="round"' : '') + '>' +
      '<text y="' + f1(-s * 0.22) + '">' + n + '</text><line x1="' + f1(-s * 0.55) + '" x2="' + f1(s * 0.55) + '" stroke="' + (col || INK) + '" stroke-width="2"/><text y="' + f1(s * 0.92) + '">' + d + '</text></g>';
  }
  function txt(x, y, s, size, col, halo, anchor) { return '<text x="' + f1(x) + '" y="' + f1(y) + '" text-anchor="' + (anchor || 'middle') + '" font-size="' + size + '" font-weight="900" fill="' + (col || INK) + '"' + (halo ? ' paint-order="stroke" stroke="' + halo + '" stroke-width="4" stroke-linejoin="round"' : '') + ' pointer-events="none">' + s + '</text>'; }
  function svgOpen(W, H, o, alt) { return '<svg class="fs-svg" viewBox="0 0 ' + f1(W) + ' ' + f1(H) + '" width="100%" style="max-width:' + f1(W) + 'px"' + (o.live ? ' role="img" aria-label="' + alt + '"' : ' aria-hidden="true"') + '>'; }
  function rect(x, y, w, h, fill, stroke, sw, extra) { return '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(Math.max(0, w)) + '" height="' + f1(h) + '" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + (sw || 2) + '"' : '') + (extra || '') + '/>'; }
  function vline(x, y1, y2, col, sw, dash) { return '<line x1="' + f1(x) + '" x2="' + f1(x) + '" y1="' + f1(y1) + '" y2="' + f1(y2) + '" stroke="' + (col || INK) + '" stroke-width="' + (sw || 2) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' pointer-events="none"/>'; }

  // share: the wholes as bars, one per row, then the plates
  function shareSVG(st, W, o) {
    // whole ones already given out are not drawn as bars: they sit on the plates (a long tile each), with a note above
    var pad = 12, L = W - 2 * pad, a = st.a, b = st.b, given = st.whole * b, rows = Math.max(1, a - given), maxH = o.maxH || 230;
    var h = Math.max(20, Math.min(34, Math.floor((maxH - (rows - 1) * 6) / rows))), gap = h < 26 ? 5 : 7, y0 = given ? 28 : 6, i, j, out;
    var plates = o.plates !== false, pg = 6, pw = Math.min(84, (L - (b - 1) * pg) / b), ph = 46, yP = y0 + rows * h + (rows - 1) * gap + 14, H = plates ? yP + ph + 6 : yP - 6;
    out = svgOpen(W, H, o, a + ' ' + (o.item || 'wholes') + ' shared by ' + b + ' people');
    if (given && o.note !== false) out += txt(pad + L / 2, 18, given + ' whole ' + (o.item || 'wholes') + ' given out: ' + st.whole + ' each', 14, MUTE);
    for (i = given; i < a; i++) {
      var r = i - given, y = y0 + r * (h + gap), pwid = L / st.cuts;
      out += rect(pad, y, L, h, BREAD, null, 0, ' rx="8"');
      for (j = 0; j < st.cuts; j++) {
        var k = r * st.cuts + j; // the piece's place in dealing order
        if (k < st.dealt) {
          var p = k % b, x1 = pad + j * pwid;
          out += rect(x1 + 1, y + 1, pwid - 2, h - 2, PCOL[p], null, 0, j === 0 ? ' rx="7"' : j === st.cuts - 1 ? ' rx="7"' : '');
          if (pwid >= 17) out += txt(x1 + pwid / 2, y + h / 2 + 5, String(p + 1), pwid >= 26 && h >= 26 ? 15 : 12, INK, PCOL[p]);
        }
      }
      for (j = 1; j < st.cuts; j++) out += vline(pad + j * pwid, y, y + h, INK, 2.5);
      out += rect(pad, y, L, h, 'none', BREADL, 3, ' rx="8"');
    }
    if (plates) {
      var x0 = pad + (L - (b * pw + (b - 1) * pg)) / 2;
      for (i = 0; i < b; i++) {
        var px = x0 + i * (pw + pg), cx = px + pw / 2;
        out += rect(px, yP, pw, ph, '#fff', PCOL[i], 3, ' rx="12"');
        out += rect(px + 3, yP + 3, pw - 6, 12, PCOL[i], null, 0, ' rx="5"');
        out += txt(cx, yP + 13, String(i + 1), 11, INK);
        var cnt = st.rounds, wh = st.whole;
        if (o.shown && st.done) {
          var n = st.eachNum, d = st.eachDen, sz = pw >= 50 ? 14 : 12;
          if (n % d === 0) out += txt(cx, yP + 38, String(n / d), 18, GOOD);
          else if (n > d && pw >= 54) { out += txt(cx - 11, yP + 38, String(Math.floor(n / d)), 18, GOOD); out += svgFrac(cx + 9, yP + 31, n % d, d, 12, GOOD); }
          else out += svgFrac(cx, yP + 31, n, d, sz, GOOD);
        } else if (cnt || wh) {
          // what is on the plate, drawn small: a long tile per whole one, a short tile per piece
          var units = wh * 3 + cnt, tw = Math.min(10, (pw - 10 - (wh + cnt - 1) * 2) / Math.max(1, units)), tx = cx - (units * tw + (wh + cnt - 1) * 2) / 2;
          for (j = 0; j < wh; j++) { out += rect(tx, yP + 22, 3 * tw, 16, PCOL[i], INK, 1.5, ' rx="3"'); tx += 3 * tw + 2; }
          for (j = 0; j < cnt; j++) { out += rect(tx, yP + 22, tw, 16, PCOL[i], INK, 1.5, ' rx="2"'); tx += tw + 2; }
        }
      }
    }
    return out + '</svg>';
  }
  // unit: one whole bar, n parts, the first part cut into split pieces, the cut carried across with dashes
  function unitSVG(st, W, o) {
    var pad = 16, L = W - 2 * pad, h = 52, yT = 48, H = yT + h + 46, pw = L / st.n, sp = pw / st.split, i, j, out;
    out = svgOpen(W, H, o, 'A whole bar cut into ' + st.n + ' parts; one part cut into ' + st.split + ' pieces');
    out += rect(pad, yT, L, h, '#fff');
    out += rect(pad, yT, pw, h, COLA);
    if (st.split > 1) out += rect(pad, yT, sp, h, SHARE);
    // carried cuts (dashed) in the other parts
    if (st.split > 1) for (i = 1; i < st.n; i++) for (j = 1; j < st.split; j++) out += vline(pad + i * pw + j * sp, yT + 4, yT + h - 4, MUTE, 1.5, '4 4');
    for (j = 1; j < st.split; j++) out += vline(pad + j * sp, yT, yT + h, INK, 2.5);
    for (i = 1; i < st.n; i++) out += vline(pad + i * pw, yT, yT + h, INK, 3);
    out += rect(pad, yT, L, h, 'none', INK, 3.5);
    // the shared part named above it, the whole below
    out += '<path d="M' + f1(pad) + ' ' + (yT - 6) + ' v-6 H' + f1(pad + pw) + ' v6" fill="none" stroke="' + NAVA + '" stroke-width="2.5"/>';
    out += svgFrac(pad + pw / 2, yT - 33, 1, st.n, 13, NAVA, '#fff');
    out += '<path d="M' + f1(pad) + ' ' + (yT + h + 6) + ' v6 H' + f1(pad + L) + ' v-6" fill="none" stroke="' + MUTE + '" stroke-width="2"/>';
    out += txt(pad + L / 2, yT + h + 32, '1 whole', 15, MUTE, '#fff');
    if (o.shown && st.done && sp >= 26) out += svgFrac(pad + sp / 2, yT + h / 2 - 2, 1, st.d, sp >= 34 ? 13 : 11, '#fff', SHARE);
    return out + '</svg>';
  }
  // howmany: k whole bars, each cut into pieces, the pieces numbered
  function howSVG(st, W, o) {
    var pad = 12, L = W - 2 * pad, k = st.k, maxH = o.maxH || 220, h = Math.max(k > 5 ? 14 : 22, Math.min(40, Math.floor((maxH - (k - 1) * (k > 5 ? 5 : 8)) / k))), gap = k > 5 ? 5 : 8, y0 = 6, i, j, out, n = 0, pwid = L / st.cuts;
    var H = y0 + k * h + (k - 1) * gap + 6;
    out = svgOpen(W, H, o, k + ' whole bars, each cut into ' + st.cuts + ' pieces');
    for (i = 0; i < k; i++) {
      var y = y0 + i * (h + gap);
      out += rect(pad, y, L, h, i % 2 ? '#E3EFFB' : '#F1F7FD', null, 0, ' rx="6"');
      for (j = 0; j < st.cuts; j++) { n++; if (st.cuts > 1 && pwid >= 18 && h >= 20 && (o.numbers !== false)) out += txt(pad + (j + 0.5) * pwid, y + h / 2 + 5, String(n), pwid >= 28 && h >= 28 ? 15 : 12, NAVA, i % 2 ? '#E3EFFB' : '#F1F7FD'); }
      for (j = 1; j < st.cuts; j++) out += vline(pad + j * pwid, y, y + h, INK, 2.5);
      out += rect(pad, y, L, h, 'none', INK, 3, ' rx="6"');
    }
    return out + '</svg>';
  }
  // an amount (a whole number, a fraction or a mixed number) centred at x; y is the height of the fraction bar
  function amtSVG(x, y, n, d, s, col, halo) {
    if (d === 1 || n % d === 0) return txt(x, y + s * 0.4, String(n / d), s + 3, col, halo);
    if (n > d) return txt(x - s * 0.5, y + s * 0.42, String(Math.floor(n / d)), s + 3, col, halo) + svgFrac(x + s * 0.5, y, n % d, d, s, col, halo);
    return svgFrac(x, y, n, d, s, col, halo);
  }
  function amtW(n, d, s) { return d === 1 || n % d === 0 ? s * 0.7 * String(n / d).length : n > d ? s * 2.1 : s * 1.2; }
  function arc(x1, x2, y, h, col, dash) { return '<path d="M' + f1(x1) + ' ' + f1(y) + ' Q' + f1((x1 + x2) / 2) + ' ' + f1(y - 2 * h) + ' ' + f1(x2) + ' ' + f1(y) + '" fill="none" stroke="' + col + '" stroke-width="2.5"' + (dash ? ' stroke-dasharray="5 4"' : '') + ' pointer-events="none"/>'; }
  // measure: the divisor piece, the dividend bar with groups laid along it, and a number line with one hop per group
  function measSVG(st, W, o) {
    var pad = 16, L = W - 2 * pad, sc = L / st.wholes, u = st.unit, i, j, out, A = st.A, B = st.B, sh = o.shown;
    function X(v) { return pad + v * sc; }
    var yP = 8, hP = 30, yB = 56, hB = 44, line = o.line !== false, yL = yB + hB + 38, H = line ? yL + 42 : yB + hB + 8;
    out = svgOpen(W, H, o, 'How many groups of ' + st.b[0] + '/' + st.b[1] + ' fit in ' + st.a[0] + '/' + st.a[1]);
    // the divisor piece, named beside it (or inside it when there is no room)
    var pw = B * sc, bw = amtW(st.b[0], st.b[1], 13);
    out += rect(X(0), yP, pw, hP, GRPC[0], GRPD[0], 2, ' rx="4"');
    if (st.fits && u > 1) for (j = 1; j < st.G; j++) out += vline(X(j / u), yP + 2, yP + hP - 2, INK, 1.5);
    if (!st.fits && u > 1 && Math.abs(B * u - Math.round(B * u)) > 1e-9) for (j = 1; j < B * u; j++) out += vline(X(j / u), yP + 2, yP + hP - 2, BAD, 1.5, '3 3');
    if (W - pad - (X(0) + pw) >= bw + 86) { out += amtSVG(X(0) + pw + 10 + bw / 2, yP + hP / 2 - 1, st.b[0], st.b[1], 13, INK); out += txt(X(0) + pw + 18 + bw, yP + hP / 2 + 5, '= 1 group', 14, MUTE, null, 'start'); }
    else out += amtSVG(X(0) + pw / 2, yP + hP / 2 - 1, st.b[0], st.b[1], 13, INK, GRPC[0]);
    // the dividend bar
    out += rect(pad, yB, L, hB, '#fff');
    out += rect(X(0), yB, A * sc, hB, COLA);
    var labs = '';
    for (i = 0; i < st.groups; i++) {
      var g1 = Math.min((i + 1) * B, A), x1 = X(i * B), x2 = X(g1), partial = (i + 1) * B > A + 1e-9, c = i % 2;
      out += rect(x1 + 1, yB + 5, x2 - x1 - 2, hB - 10, GRPC[c], GRPD[c], 2, ' rx="4"');
      if (partial) out += rect(x2 + 1, yB + 5, X((i + 1) * B) - x2 - 2, hB - 10, 'none', GRPD[c], 2, ' rx="4" stroke-dasharray="5 4"');
      if (!partial && x2 - x1 >= 20) labs += txt((x1 + x2) / 2, yB + hB / 2 + 6, String(i + 1), x2 - x1 >= 28 ? 16 : 13, INK, GRPC[c]);
      else if (partial && sh && x2 - x1 >= 30) { var pf = red(st.part, st.G); labs += amtSVG((x1 + x2) / 2, yB + hB / 2 - 1, pf[0], pf[1], 12, INK, GRPC[c]); }
    }
    var nCut = st.wholes * u;
    // inside a laid group a cut is drawn short at the top and bottom, so the group's number in the middle stays clear of it
    var inGroup = function (v) { var k = v / B, r = k - Math.round(k); return k < st.groups && Math.abs(r) > 1e-9 && v < A + 1e-9; };
    if (u > 1 && nCut <= 96) for (j = 1; j < nCut; j++) if (j % u) out += inGroup(j / u) ? vline(X(j / u), yB, yB + 9, INK, 1.5) + vline(X(j / u), yB + hB - 9, yB + hB, INK, 1.5) : vline(X(j / u), yB, yB + hB, INK, 1.5);
    for (j = 1; j < st.wholes; j++) out += inGroup(j) ? vline(X(j), yB, yB + 12, INK, 3) + vline(X(j), yB + hB - 12, yB + hB, INK, 3) : vline(X(j), yB, yB + hB, INK, 3);
    out += rect(pad, yB, L, hB, 'none', INK, 3);
    var offA = !st.fits && u > 1 && Math.abs(A * u - Math.round(A * u)) > 1e-9;
    out += vline(X(A), yB - 5, yB + hB + 5, offA ? BAD : NAVA, 3.5, offA ? '5 3' : null);
    out += labs;
    if (line) {
      out += '<line x1="' + f1(X(0)) + '" x2="' + f1(X(st.wholes)) + '" y1="' + yL + '" y2="' + yL + '" stroke="' + INK + '" stroke-width="2.5"/>';
      if (u > 1 && nCut <= 96) for (j = 1; j < nCut; j++) if (j % u) out += vline(X(j / u), yL - 5, yL + 5, MUTE, 1.5);
      var aInt = Math.abs(A - Math.round(A)) < 1e-9, aw = amtW(st.a[0], st.a[1], 13) / 2 + 10;
      for (j = 0; j <= st.wholes; j++) {
        out += vline(X(j), yL - 10, yL + 10, INK, 2.5);
        if (aInt || Math.abs(X(j) - X(A)) >= aw) out += txt(X(j), yL + 30, String(j), 15, aInt && j === Math.round(A) ? NAVA : INK);
      }
      for (i = 0; i < st.groups; i++) { var h1 = X(i * B), h2 = X(Math.min((i + 1) * B, A)); out += arc(h1, h2, yL - 3, Math.min(22, (h2 - h1) * 0.45 + 3), GRPD[i % 2], (i + 1) * B > A + 1e-9); }
      out += '<circle cx="' + f1(X(A)) + '" cy="' + yL + '" r="6" fill="' + NAVA + '"/>';
      if (!aInt) out += amtSVG(X(A), yL + 22, st.a[0], st.a[1], 13, NAVA, '#fff');
    }
    return out + '</svg>';
  }
  // per: one container cut into d parts; the known amount fills c of them, is split into those parts, then the rest are filled
  function perSVG(st, W, o) {
    var pad = 16, L = W - 2 * pad, d = st.d, c = st.c, pw = L / d, yB = 56, hB = 50, H = yB + hB + 40, j, out, item = o.item || 'jar', word = o.unitWord || 'cups';
    out = svgOpen(W, H, o, st.a[0] + '/' + st.a[1] + ' ' + word + ' fill ' + c + ' of ' + d + ' parts of a ' + item);
    out += rect(pad, yB, L, hB, '#fff');
    if (st.fill > c) out += rect(pad + c * pw, yB, (st.fill - c) * pw, hB, FILLC);
    out += rect(pad, yB, c * pw, hB, COLA);
    if (st.split > 1 && !st.splitOk) for (j = 1; j < st.split; j++) out += vline(pad + j * c * pw / st.split, yB, yB + hB, BAD, 2.5);
    for (j = 1; j < d; j++) {
      var x = pad + j * pw;
      if (j < c) out += st.splitOk ? vline(x, yB, yB + hB, INK, 2.5) : vline(x, yB + 4, yB + hB - 4, MUTE, 1.5, '4 4');
      else if (j < st.fill || j === c) out += vline(x, yB, yB + hB, INK, 2.5);
      else out += vline(x, yB + 4, yB + hB - 4, MUTE, 1.5, '4 4');
    }
    out += rect(pad, yB, L, hB, 'none', INK, 3);
    if (o.shown && st.splitOk && pw >= amtW(st.pn, st.pd, 13) + 10) for (j = 0; j < st.fill; j++) out += amtSVG(pad + (j + 0.5) * pw, yB + hB / 2 - 1, st.pn, st.pd, 13, INK, j < c ? COLA : FILLC);
    // the known amount, bracketed above its parts
    var bx2 = pad + c * pw, aw = amtW(st.a[0], st.a[1], 13), ww = word.length * 7.6, tw = aw + 6 + ww;
    out += '<path d="M' + f1(pad) + ' ' + (yB - 6) + ' v-7 H' + f1(bx2) + ' v7" fill="none" stroke="' + NAVA + '" stroke-width="2.5"/>';
    var lx = Math.max(pad, Math.min(W - pad - tw, (pad + bx2) / 2 - tw / 2));
    out += amtSVG(lx + aw / 2, yB - 34, st.a[0], st.a[1], 13, NAVA, '#fff') + txt(lx + aw + 6, yB - 28, word, 14, NAVA, '#fff', 'start');
    // the whole container below
    out += '<path d="M' + f1(pad) + ' ' + (yB + hB + 6) + ' v6 H' + f1(pad + L) + ' v-6" fill="none" stroke="' + MUTE + '" stroke-width="2"/>';
    out += txt(pad + L / 2, yB + hB + 32, '1 ' + item, 15, MUTE, '#fff');
    return out + '</svg>';
  }
  function drawSVG(st, W, o) { return st.mode === 'measure' ? measSVG(st, W, o) : st.mode === 'per' ? perSVG(st, W, o) : st.mode === 'share' ? shareSVG(st, W, o) : st.mode === 'unit' ? unitSVG(st, W, o) : howSVG(st, W, o); }

  /* ================= still picture ================= */
  function figState(opts) {
    var mode = modeOf(opts), s = {}, cfg = {};
    for (var k in opts) cfg[k] = opts[k];
    delete cfg.start;
    if (mode === 'share') {
      var a = +opts.a, b = +opts.b, w = opts.wholesFirst ? Math.floor(a / b) : 0;
      s.whole = pick(opts.whole, w); s.cuts = pick(opts.cuts, b); cfg.maxCuts = Math.max(12, s.cuts);
      var rem = a - s.whole * b; s.rounds = pick(opts.rounds, Math.floor(rem * s.cuts / b));
    } else if (mode === 'unit') { s.split = pick(opts.split, opts.k); cfg.maxSplit = Math.max(12, s.split); }
    else if (mode === 'measure') { var ma = pair(opts.a, [3, 4]), mb = pair(opts.b, [1, 4]); s.unit = pick(opts.unit, lcm(ma[1], mb[1])); cfg.maxUnit = Math.max(24, s.unit); s.groups = pick(opts.groups, 99); }
    else if (mode === 'per') { var pb = pair(opts.b, [1, 2]); s.split = pick(opts.split, pb[0]); cfg.maxSplit = Math.max(12, s.split); s.fill = pick(opts.fill, pb[1]); }
    else { s.cuts = pick(opts.cuts, opts.n); cfg.maxCuts = Math.max(12, s.cuts); }
    return fshareState(cfg, s);
  }
  var FIG = {
    fshare: function (opts) {
      opts = opts || {};
      var st = figState(opts), eq = opts.eq === true ? eqHTML(st, 'live', opts.check) : opts.eq === 'hide' ? eqHTML(st, 'hide') : opts.eq === 'plain' ? eqHTML(st, 'plain') : '';
      var alt = opts.alt || (st.mode === 'measure' ? 'Groups of ' + st.b[0] + '/' + st.b[1] + ' laid along ' + st.a[0] + '/' + st.a[1] : st.mode === 'per' ? st.a[0] + '/' + st.a[1] + ' ' + (opts.unitWord || 'cups') + ' fill ' + st.c + '/' + st.d + ' of a ' + (opts.item || 'jar') : st.mode === 'share' ? st.a + ' ' + (opts.item || 'wholes') + ' shared by ' + st.b + ' people' : st.mode === 'unit' ? 'One part of ' + st.n + ' shared by ' + st.k + ' people' : st.k + ' wholes cut into pieces of 1/' + st.n);
      return '<div class="fs-fig fs-' + st.mode + '" role="img" aria-label="' + alt + '">' + drawSVG(st, opts.width || 520, { shown: opts.eq === true || opts.labels === true, plates: opts.plates, note: opts.note, item: opts.item, maxH: opts.maxH, numbers: opts.numbers, line: opts.line, unitWord: opts.unitWord }) + (eq ? '<div class="fs-eq">' + eq + '</div>' : '') + '</div>';
    }
  };
  function mergeFig() { var F = window.G23Fig = window.G23Fig || {}; F.fshare = FIG.fshare; }
  mergeFig();
  if (typeof document !== 'undefined' && document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mergeFig);

  /* ================= the tool ================= */
  var T = window.G23Tools = window.G23Tools || {};
  var KEYS = { share: ['whole', 'cuts', 'rounds'], unit: ['split'], howmany: ['cuts'], measure: ['unit', 'groups'], per: ['split', 'fill'] };
  T.fshare = function (cfg) {
    cfg = cfg || {};
    var mode = modeOf(cfg), V = {}, st0 = fshareState(cfg, {});
    KEYS[mode].forEach(function (k) { V[k] = st0[k]; });
    var allow = { whole: false, cuts: true, deal: true, split: true, unit: true, groups: true, fill: true }; if (cfg.allow) for (var q in cfg.allow) allow[q] = cfg.allow[q];
    var shown = (cfg.readout || 'live') === 'live', log = [], t0 = Date.now(), subs = [], locked = false, peeks = 0, item = cfg.item || (mode === 'per' ? 'jar' : 'wholes'), word = cfg.unitWord || 'cups';
    function get() { var s = fshareState(cfg, V); s.peeks = peeks; s.log = log.slice(); return s; }
    if (cfg.still) {
      var sn = el('div', { 'class': 'g23fs still', html: FIG.fshare(cfg) });
      return { node: sn, get: get, onChange: function () { }, lock: function () { }, set: function () { }, showNumbers: function () { } };
    }
    function emit() { var s = get(); subs.forEach(function (f) { f(s); }); }
    function note(a, extra) { var e = { a: a, ms: Date.now() - t0 }; for (var k in V) e[k] = V[k]; if (extra) for (var j in extra) e[j] = extra[j]; log.push(e); if (log.length > 200) log.shift(); }
    var label = mode === 'measure' ? 'How many groups of ' + st0.b[0] + '/' + st0.b[1] + ' fit in ' + st0.a[0] + '/' + st0.a[1] : mode === 'per' ? st0.a[0] + '/' + st0.a[1] + ' ' + word + ' fill ' + st0.c + '/' + st0.d + ' of a ' + item + '. How much fills the whole ' + item : mode === 'share' ? 'Share ' + st0.a + ' ' + item + ' fairly among ' + st0.b + ' people' : mode === 'unit' ? 'Share 1/' + st0.n + ' among ' + st0.k + ' people' : 'How many pieces of 1/' + st0.n + ' are in ' + st0.k;
    var root = el('div', { 'class': 'g23fs fs-' + mode, role: 'group', 'aria-label': label });
    var keysHelp = mode === 'measure' ? 'Up and down arrows change the pieces, right and left arrows lay a group or take one back.' : mode === 'per' ? 'Up and down arrows split the amount, right and left arrows fill a part or empty one.' : mode === 'share' ?'Up and down arrows change the pieces, right and left arrows deal a round or take one back.' : 'Up and down arrows change the pieces.';
    var stage = el('div', { 'class': 'fs-stage', tabindex: '0', 'aria-label': label + '. ' + keysHelp });
    var ctrl = el('div', { 'class': 'fs-ctrl' }), eqLine = el('div', { 'class': 'fs-eq' }), msgLine = el('div', { 'class': 'fs-msg' });
    var live = el('div', { 'class': 'sr-only', 'aria-live': 'polite' });
    root.appendChild(el('div', { 'class': 'fs-body' }, [stage, el('div', { 'class': 'fs-side' }, [ctrl, el('div', { 'class': 'fs-read' }, [eqLine, msgLine])])])); root.appendChild(live);

    var steppers = [];
    function stepper(key, word, lo, hi, show, minusWord, plusWord) {
      var val = el('span', { 'class': 'fs-val' }), minus = el('button', { type: 'button', 'class': 'fs-btn', 'aria-label': minusWord || 'Fewer ' + word, onclick: function () { change(key, -1, 'button'); } }, ['−']);
      var plus = el('button', { type: 'button', 'class': 'fs-btn plus', 'aria-label': plusWord || 'More ' + word, onclick: function () { change(key, 1, 'button'); } }, ['+']);
      var node = el('div', { 'class': 'fs-step', role: 'group', 'aria-label': word }, [minus, el('span', { 'class': 'fs-vbox' }, [val, el('small', { text: word })]), plus]);
      var sp = { key: key, node: node, paint: function (s) { var l = lo(s), h = hi(s); val.textContent = V[key]; minus.disabled = locked || !show() || V[key] <= l; plus.disabled = locked || !show() || V[key] >= h; node.hidden = !show(); } };
      steppers.push(sp); return sp;
    }
    var row = el('div', { 'class': 'fs-row' });
    if (mode === 'share') {
      if (allow.whole && Math.floor(st0.a / st0.b) > 0) row.appendChild(stepper('whole', 'whole each', function () { return 0; }, function (s) { return Math.floor(s.a / s.b); }, function () { return allow.whole; }, 'Take back whole ones', 'Give everyone a whole one').node);
      row.appendChild(stepper('cuts', 'pieces', function () { return 1; }, function (s) { return s.maxCuts; }, function () { return allow.cuts; }, 'Bigger pieces', 'Cut into more pieces').node);
      row.appendChild(stepper('rounds', 'dealt', function () { return 0; }, function (s) { return s.maxRounds; }, function () { return allow.deal; }, 'Take back a round', 'Deal a round').node);
    } else if (mode === 'unit') row.appendChild(stepper('split', 'pieces', function () { return 1; }, function (s) { return s.maxSplit; }, function () { return allow.split; }, 'Fewer pieces', 'More pieces').node);
    else if (mode === 'measure') {
      row.appendChild(stepper('unit', 'pieces per whole', function () { return 1; }, function (s) { return s.maxUnit; }, function () { return allow.unit; }, 'Bigger pieces', 'Smaller pieces').node);
      row.appendChild(stepper('groups', 'groups', function () { return 0; }, function (s) { return s.fits ? s.need : 0; }, function () { return allow.groups; }, 'Take back a group', 'Lay a group').node);
    } else if (mode === 'per') {
      if (st0.c > 1) row.appendChild(stepper('split', 'split into', function () { return 1; }, function (s) { return s.maxSplit; }, function () { return allow.split; }, 'Fewer parts', 'More parts').node);
      row.appendChild(stepper('fill', 'parts filled', function (s) { return s.c; }, function (s) { return s.splitOk ? s.d : s.c; }, function () { return allow.fill; }, 'Empty a part', 'Fill a part').node);
    }
    else row.appendChild(stepper('cuts', 'pieces in each', function () { return 1; }, function (s) { return s.maxCuts; }, function () { return allow.cuts; }, 'Fewer pieces', 'More pieces').node);
    ctrl.appendChild(row);
    function change(key, d, by) {
      if (locked) return;
      var s = get(), before = V[key];
      if (key === 'whole') { if (!allow.whole) return; V.whole = clamp(V.whole + d, 0, Math.floor(s.a / s.b)); V.rounds = 0; }
      else if (key === 'cuts') { if (!allow.cuts) return; V.cuts = clamp(V.cuts + d, 1, s.maxCuts); if (mode === 'share') V.rounds = 0; }
      else if (key === 'rounds') { if (!allow.deal) return; V.rounds = clamp(V.rounds + d, 0, s.maxRounds); }
      else if (key === 'split') { if (!allow.split) return; V.split = clamp(V.split + d, 1, s.maxSplit); if (mode === 'per') V.fill = s.c; }
      else if (key === 'unit') { if (!allow.unit) return; V.unit = clamp(V.unit + d, 1, s.maxUnit); V.groups = 0; }
      else if (key === 'groups') { if (!allow.groups) return; V.groups = clamp(V.groups + d, 0, s.fits ? s.need : 0); }
      else if (key === 'fill') { if (!allow.fill) return; V.fill = clamp(V.fill + d, s.c, s.splitOk ? s.d : s.c); }
      if (V[key] === before) return;
      note(key, { by: by }); paint(); emit();
    }
    var lastMsg = '', Wd = 600;
    function paint() {
      var s = get(), w = stage.clientWidth || Wd; Wd = w;
      var maxH = Math.max(120, Math.round((window.innerHeight || 800) * (w < 480 ? 0.26 : 0.3)));
      stage.innerHTML = drawSVG(s, Math.max(280, Math.min(w - 4, 640)), { live: true, shown: shown, item: item, maxH: maxH, line: cfg.line, unitWord: word });
      steppers.forEach(function (sp) { sp.paint(s); });
      eqLine.innerHTML = eqHTML(s, shown ? 'live' : 'hide', true) || '&nbsp;';
      var m = message(s, shown, item, word); msgLine.innerHTML = m;
      root.classList.toggle('done', !!s.done); root.classList.toggle('locked', locked);
      var plain = m.replace(/<span class="fr-frac"><b>([^<]*)<\/b><i>([^<]*)<\/i><\/span>/g, '$1/$2').replace(/<[^>]*>/g, '');
      if (plain !== lastMsg) { live.textContent = plain; lastMsg = plain; }
    }
    stage.addEventListener('keydown', function (e) {
      var map = mode === 'measure' ? { ArrowUp: ['unit', 1], ArrowDown: ['unit', -1], ArrowRight: ['groups', 1], ArrowLeft: ['groups', -1] } : mode === 'per' ? { ArrowUp: ['split', 1], ArrowDown: ['split', -1], ArrowRight: ['fill', 1], ArrowLeft: ['fill', -1] } : mode === 'share' ?{ ArrowUp: ['cuts', 1], ArrowDown: ['cuts', -1], ArrowRight: ['rounds', 1], ArrowLeft: ['rounds', -1], PageUp: ['whole', 1], PageDown: ['whole', -1] } : mode === 'unit' ? { ArrowUp: ['split', 1], ArrowDown: ['split', -1], ArrowRight: ['split', 1], ArrowLeft: ['split', -1] } : { ArrowUp: ['cuts', 1], ArrowDown: ['cuts', -1], ArrowRight: ['cuts', 1], ArrowLeft: ['cuts', -1] };
      if (map[e.key]) { e.preventDefault(); change(map[e.key][0], map[e.key][1], 'key'); }
    });
    paint();
    watchSize(stage, function () { var w = stage.clientWidth; if (w && Math.abs(w - Wd) > 1) paint(); });
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) { var ns = fshareState(cfg, s || {}); KEYS[mode].forEach(function (k) { if (ns[k] != null) V[k] = ns[k]; }); root.classList.add('shown-me'); note('set'); paint(); emit(); },
      lock: function () { locked = true; paint(); },
      showNumbers: function () { if (!shown) { shown = true; paint(); } }
    };
  };
  T.fshare.state = fshareState;
  T.fshare.eq = function (st, mode, check) { return eqHTML(st, mode, check); };
  T.fshare.gcd = gcd;
})();
