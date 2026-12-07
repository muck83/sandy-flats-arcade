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
   No DOM work happens at load time, so the validator can load this file in node. */
(function () {
  'use strict';
  var INK = '#1F2A37', MUTE = '#56606E', GOOD = '#2E7D4F', BREAD = '#F6E7C8', BREADL = '#C9A66B', COLA = '#9CC1E8', NAVA = '#2C5F93', SHARE = '#4E9A6C';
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
  function modeOf(cfg) { return cfg.mode === 'unit' || cfg.mode === 'howmany' ? cfg.mode : 'share'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }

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
  function message(st, shown, item) {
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
  function drawSVG(st, W, o) { return st.mode === 'share' ? shareSVG(st, W, o) : st.mode === 'unit' ? unitSVG(st, W, o) : howSVG(st, W, o); }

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
    else { s.cuts = pick(opts.cuts, opts.n); cfg.maxCuts = Math.max(12, s.cuts); }
    return fshareState(cfg, s);
  }
  var FIG = {
    fshare: function (opts) {
      opts = opts || {};
      var st = figState(opts), eq = opts.eq === true ? eqHTML(st, 'live', opts.check) : opts.eq === 'hide' ? eqHTML(st, 'hide') : opts.eq === 'plain' ? eqHTML(st, 'plain') : '';
      var alt = opts.alt || (st.mode === 'share' ? st.a + ' ' + (opts.item || 'wholes') + ' shared by ' + st.b + ' people' : st.mode === 'unit' ? 'One part of ' + st.n + ' shared by ' + st.k + ' people' : st.k + ' wholes cut into pieces of 1/' + st.n);
      return '<div class="fs-fig fs-' + st.mode + '" role="img" aria-label="' + alt + '">' + drawSVG(st, opts.width || 520, { shown: opts.eq === true, plates: opts.plates, note: opts.note, item: opts.item, maxH: opts.maxH, numbers: opts.numbers }) + (eq ? '<div class="fs-eq">' + eq + '</div>' : '') + '</div>';
    }
  };
  function mergeFig() { var F = window.G23Fig = window.G23Fig || {}; F.fshare = FIG.fshare; }
  mergeFig();
  if (typeof document !== 'undefined' && document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mergeFig);

  /* ================= the tool ================= */
  var T = window.G23Tools = window.G23Tools || {};
  var KEYS = { share: ['whole', 'cuts', 'rounds'], unit: ['split'], howmany: ['cuts'] };
  T.fshare = function (cfg) {
    cfg = cfg || {};
    var mode = modeOf(cfg), V = {}, st0 = fshareState(cfg, {});
    KEYS[mode].forEach(function (k) { V[k] = st0[k]; });
    var allow = { whole: false, cuts: true, deal: true, split: true }; if (cfg.allow) for (var q in cfg.allow) allow[q] = cfg.allow[q];
    var shown = (cfg.readout || 'live') === 'live', log = [], t0 = Date.now(), subs = [], locked = false, peeks = 0, item = cfg.item || 'wholes';
    function get() { var s = fshareState(cfg, V); s.peeks = peeks; s.log = log.slice(); return s; }
    if (cfg.still) {
      var sn = el('div', { 'class': 'g23fs still', html: FIG.fshare(cfg) });
      return { node: sn, get: get, onChange: function () { }, lock: function () { }, set: function () { }, showNumbers: function () { } };
    }
    function emit() { var s = get(); subs.forEach(function (f) { f(s); }); }
    function note(a, extra) { var e = { a: a, ms: Date.now() - t0 }; for (var k in V) e[k] = V[k]; if (extra) for (var j in extra) e[j] = extra[j]; log.push(e); if (log.length > 200) log.shift(); }
    var label = mode === 'share' ? 'Share ' + st0.a + ' ' + item + ' fairly among ' + st0.b + ' people' : mode === 'unit' ? 'Share 1/' + st0.n + ' among ' + st0.k + ' people' : 'How many pieces of 1/' + st0.n + ' are in ' + st0.k;
    var root = el('div', { 'class': 'g23fs fs-' + mode, role: 'group', 'aria-label': label });
    var keysHelp = mode === 'share' ? 'Up and down arrows change the pieces, right and left arrows deal a round or take one back.' : 'Up and down arrows change the pieces.';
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
    else row.appendChild(stepper('cuts', 'pieces in each', function () { return 1; }, function (s) { return s.maxCuts; }, function () { return allow.cuts; }, 'Fewer pieces', 'More pieces').node);
    ctrl.appendChild(row);
    function change(key, d, by) {
      if (locked) return;
      var s = get(), before = V[key];
      if (key === 'whole') { if (!allow.whole) return; V.whole = clamp(V.whole + d, 0, Math.floor(s.a / s.b)); V.rounds = 0; }
      else if (key === 'cuts') { if (!allow.cuts) return; V.cuts = clamp(V.cuts + d, 1, s.maxCuts); if (mode === 'share') V.rounds = 0; }
      else if (key === 'rounds') { if (!allow.deal) return; V.rounds = clamp(V.rounds + d, 0, s.maxRounds); }
      else if (key === 'split') { if (!allow.split) return; V.split = clamp(V.split + d, 1, s.maxSplit); }
      if (V[key] === before) return;
      note(key, { by: by }); paint(); emit();
    }
    var lastMsg = '', Wd = 600;
    function paint() {
      var s = get(), w = stage.clientWidth || Wd; Wd = w;
      var maxH = Math.max(120, Math.round((window.innerHeight || 800) * (w < 480 ? 0.26 : 0.3)));
      stage.innerHTML = drawSVG(s, Math.max(280, Math.min(w - 4, 640)), { live: true, shown: shown, item: item, maxH: maxH });
      steppers.forEach(function (sp) { sp.paint(s); });
      eqLine.innerHTML = eqHTML(s, shown ? 'live' : 'hide', true) || '&nbsp;';
      var m = message(s, shown, item); msgLine.innerHTML = m;
      root.classList.toggle('done', !!s.done); root.classList.toggle('locked', locked);
      var plain = m.replace(/<span class="fr-frac"><b>([^<]*)<\/b><i>([^<]*)<\/i><\/span>/g, '$1/$2').replace(/<[^>]*>/g, '');
      if (plain !== lastMsg) { live.textContent = plain; lastMsg = plain; }
    }
    stage.addEventListener('keydown', function (e) {
      var map = mode === 'share' ? { ArrowUp: ['cuts', 1], ArrowDown: ['cuts', -1], ArrowRight: ['rounds', 1], ArrowLeft: ['rounds', -1], PageUp: ['whole', 1], PageDown: ['whole', -1] } : mode === 'unit' ? { ArrowUp: ['split', 1], ArrowDown: ['split', -1], ArrowRight: ['split', 1], ArrowLeft: ['split', -1] } : { ArrowUp: ['cuts', 1], ArrowDown: ['cuts', -1], ArrowRight: ['cuts', 1], ArrowLeft: ['cuts', -1] };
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
