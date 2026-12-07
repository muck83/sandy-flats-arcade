/* "Fold and shade": the area model for multiplying fractions, with a bar mode for whole numbers (Grade 5 flagship
   g5-frac-mult, 5.NF.4-6). Built from curriculum/k10/MANIPULATIVES-RESEARCH.md, Grade 5 multiplying fractions.
   Area mode: a unit square. The student folds it up and down into b equal columns and shades a of them (a/b), then
   folds it across into d equal rows and shades c of them (c/d). Folds only make equal parts, and shading always runs
   from one edge (a constrained action). The double-shaded overlap is the product, and the equation is rewritten with
   every move: a/b × c/d = ac/bd. Every column is cut by every row, so the square has b × d small parts (why the
   denominators multiply) and the overlap a × c of them (why the numerators multiply).
   Bar mode: a whole number and a fraction, two ways.
     view 'groups': n × a/b as repeated addition. Pieces of a/b are added one group at a time, end to end above a
       number line in b-ths: 2/5 + 2/5 + 2/5 = 3 × 2/5 = 6/5.
     view 'of': a/b of n with a bar model. A bar n wholes long is cut into equal parts (each part labelled with its
       size, n ÷ parts) and some parts are shaded: 2/5 of 3 = 2 × 3/5 = 6/5.
   Scale mode (5.NF.5): a bar of n and a bar of a/b × n on one scale. The factor's numerator steps past b (the factor
   passes 1) and the product bar shrinks or grows against n.

   G23Tools.fmult(cfg):
     area: { a, b, c, d (the task: a/b × c/d; optional), start: { cols, shadeC, rows, shadeR }, max (parts, default 12),
             allow: { first (fold and shade up-down, default true), second (across, default true) },
             readout: 'live' | 'hidden' (the product shows ?), size (largest square side in px) }
     bar:  { mode: 'bar', view: 'groups' | 'of', n, a, b, start: { copies, parts, shaded }, max, maxCopies,
             allow: { copies, parts (cut and shade, default true), view (a button to switch views, default false) },
             readout }
     scale: { mode: 'scale', n, b, start: { a } (default b, the factor 1), maxA (default 2b), allow: { a }, readout }
     still: true draws G23Fig.fmult(cfg) with no controls.
   get() -> area: { mode, cols, shadeC, rows, shadeR, folded (rows > 1), n (overlap parts), d (all parts), value,
              target, first (a/b done), second (c/d done), done, peeks, log }
            bar: { mode, view, n, a, b, copies, parts, shaded, num, den (the product as num/den), value, groupsDone,
              ofDone, done, peeks, log }
            scale: { mode, n, a, b, maxA, num, den, value, cmp (-1 less than n, 0 equal, 1 more), peeks, log }
   Returns { node, get(), set(state), lock(), onChange(fn), showNumbers() }; the log records each move (ms since start).
   G23Tools.fmult.state(cfg, example) is the pure function set(example) uses; g23/tools/validate.js loads it.
   G23Fig.fmult(opts): a still picture (HTML string). opts: the cfg above; by default the task is drawn done (area:
     cols b, shadeC a, rows d, shadeR c; bar: copies n, parts b, shaded a); stage: 1 draws only the first fold; any of
     cols, shadeC, rows, shadeR, copies, parts, shaded override. eq: true (with the product) | 'hide' (product ?) |
     'plain' (the factors only) | false; numbers: true numbers the overlap cells; bracket (bar: '?' over the total);
     width, alt. It never prints the product unless eq is true.
   No DOM work happens at load time, so the validator can load this file in node. */
(function () {
  'use strict';
  var INK = '#1F2A37', COLA = '#9CC1E8', COLB = '#F4CD7E', BOTH = '#4E9A6C', MUTE = '#56606E', GOOD = '#2E7D4F', LIGHT = '#EEF2F6', NAVA = '#2C5F93', NAVB = '#8A5A10';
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
  function modeOf(cfg) { return cfg.mode === 'bar' || cfg.mode === 'scale' ? cfg.mode : 'area'; }

  /* ================= pure state ================= */
  function fmultState(cfg, s) {
    cfg = cfg || {}; s = s || {};
    var st0 = cfg.start || {}, mode = modeOf(cfg), max = cfg.max || 12, out;
    if (mode === 'area') {
      var cols = clamp(pick(s.cols, st0.cols, 1), 1, max), rows = clamp(pick(s.rows, st0.rows, 1), 1, max);
      var shadeC = clamp(pick(s.shadeC, st0.shadeC, 0), 0, cols), shadeR = rows === 1 ? 1 : clamp(pick(s.shadeR, st0.shadeR, 0), 0, rows);
      var t = cfg.b ? { a: +cfg.a, b: +cfg.b, c: +cfg.c, d: +cfg.d } : null;
      var first = t ? cols === t.b && shadeC === t.a : null, second = t ? rows === t.d && shadeR === t.c : null;
      out = { mode: 'area', cols: cols, shadeC: shadeC, rows: rows, shadeR: shadeR, folded: rows > 1, n: shadeC * shadeR, d: cols * rows, target: t, first: first, second: second, done: !!(first && second) };
      out.value = out.n / out.d;
    } else if (mode === 'bar') {
      var N = +cfg.n || 1, a = +cfg.a || 0, b = +cfg.b || 1, view = (s.view || cfg.view) === 'of' ? 'of' : 'groups';
      var maxC = cfg.maxCopies || Math.min(12, Math.max(N + 2, 4));
      var copies = clamp(pick(s.copies, st0.copies, 0), 0, maxC), parts = clamp(pick(s.parts, st0.parts, 1), 1, max), shaded = clamp(pick(s.shaded, st0.shaded, 0), 0, parts);
      var num = view === 'groups' ? copies * a : shaded * N, den = view === 'groups' ? b : parts;
      out = { mode: 'bar', view: view, n: N, a: a, b: b, maxCopies: maxC, copies: copies, parts: parts, shaded: shaded, num: num, den: den, value: num / den,
        groupsDone: copies === N, ofDone: parts === b && shaded === a };
      out.done = view === 'groups' ? out.groupsDone : out.ofDone;
    } else {
      var N2 = +cfg.n || 1, b2 = +cfg.b || 1, maxA = cfg.maxA || 2 * b2, a2 = clamp(pick(s.a, st0.a, b2), 0, maxA);
      out = { mode: 'scale', n: N2, a: a2, b: b2, maxA: maxA, num: a2 * N2, den: b2, value: a2 * N2 / b2, cmp: a2 < b2 ? -1 : a2 > b2 ? 1 : 0 };
    }
    out.peeks = 0; out.log = [];
    return out;
  }

  /* ================= writing it down ================= */
  function frac(n, d, cls) { return '<span class="fr-frac' + (cls ? ' ' + cls : '') + '"><b>' + n + '</b><i>' + d + '</i></span>'; }
  function wholeOrMixed(num, den) { // 15/4 -> 3 3/4, 12/4 -> 3
    if (num % den === 0) return '<span class="fm-w">' + num / den + '</span>';
    return '<span class="fm-mix"><span class="fm-w">' + Math.floor(num / den) + '</span>' + frac(num % den, den) + '</span>';
  }
  function res(num, den) { return '<b class="fm-res">' + frac(num, den) + (num >= den && den > 1 ? '<span class="fm-eqs">=</span>' + wholeOrMixed(num, den) : '') + '</b>'; }
  var Q = '<span class="fm-q">?</span>';
  function eqHTML(st, mode) {
    var hide = mode === 'hide', plain = mode === 'plain', x = ' <span class="fm-op">×</span> ', eq = ' <span class="fm-op">=</span> ';
    if (st.mode === 'area') {
      if (!st.shadeC) return '';
      if (!st.folded) return frac(st.shadeC, st.cols) + ' <span class="fm-of">of the square</span>';
      var left = frac(st.shadeC, st.cols) + x + frac(st.shadeR, st.rows);
      if (plain) return left;
      return left + eq + (hide ? frac('?', '?') : '<b class="fm-res">' + frac(st.n, st.d) + '</b>');
    }
    if (st.mode === 'bar' && st.view === 'groups') {
      if (!st.copies) return '';
      var terms = []; if (st.copies <= 5) for (var i = 0; i < st.copies; i++) terms.push(frac(st.a, st.b));
      var out = (terms.length > 1 ? terms.join(' <span class="fm-op">+</span> ') + eq : '') + '<span class="fm-w">' + st.copies + '</span>' + x + frac(st.a, st.b);
      if (plain) return out;
      return out + eq + (hide ? Q : res(st.num, st.den));
    }
    if (st.mode === 'bar') {
      if (st.parts === 1 && !st.shaded) return '';
      var o2 = frac(st.shaded, st.parts) + ' <span class="fm-of">of</span> <span class="fm-w">' + st.n + '</span>';
      if (plain) return o2;
      var each = st.n % st.parts === 0 ? '<span class="fm-w">' + st.n / st.parts + '</span>' : frac(st.n, st.parts);
      return o2 + eq + '<span class="fm-w">' + st.shaded + '</span>' + x + each + eq + (hide ? Q : st.n % st.parts === 0 ? '<b class="fm-res"><span class="fm-w">' + st.num / st.den + '</span></b>' : res(st.num, st.den));
    }
    var o3 = frac(st.a, st.b) + x + '<span class="fm-w">' + st.n + '</span>';
    if (plain) return o3;
    return o3 + eq + (hide ? Q : res(st.num, st.den));
  }
  function fracTxt(n, d) { return d === 1 ? String(n) : n + '/' + d; }
  function cmpWord(c) { return c < 0 ? 'less than' : c > 0 ? 'more than' : 'equal to'; }

  /* ================= drawing ================= */
  // halo: a colour drawn round the numbers (the part's own colour), so a line passing behind them leaves them readable
  function svgFrac(x, y, n, d, s, col, halo) {
    return '<g transform="translate(' + f1(x) + ' ' + f1(y) + ')" font-size="' + s + '" font-weight="900" text-anchor="middle" fill="' + (col || INK) + '" pointer-events="none"' + (halo ? ' paint-order="stroke" stroke="' + halo + '" stroke-width="4" stroke-linejoin="round"' : '') + '>' +
      '<text y="' + f1(-s * 0.22) + '">' + n + '</text><line x1="' + f1(-s * 0.55) + '" x2="' + f1(s * 0.55) + '" stroke="' + (col || INK) + '" stroke-width="2"/><text y="' + f1(s * 0.92) + '">' + d + '</text></g>';
  }
  function svgOpen(W, H, o, alt) { return '<svg class="fm-svg" viewBox="0 0 ' + f1(W) + ' ' + f1(H) + '" width="100%" style="max-width:' + f1(W) + 'px"' + (o.live ? ' role="img" aria-label="' + alt + '"' : ' aria-hidden="true"') + '>'; }
  // the square: o { tabs (tap strips for the student), live, numbers, labels }
  function areaSVG(st, S, o) {
    var tabs = !!o.tabs, padL = tabs ? 34 : 10, padT = tabs ? 32 : 8, padR = 54, padB = 52, W = padL + S + padR, H = padT + S + padB, x0 = padL, y0 = padT;
    var cw = S / st.cols, rh = S / st.rows, i, j, out = svgOpen(W, H, o, 'A square folded into ' + st.cols + ' columns and ' + st.rows + ' rows');
    out += '<rect x="' + x0 + '" y="' + y0 + '" width="' + S + '" height="' + S + '" fill="#fff"/>';
    if (st.shadeC) out += '<rect x="' + x0 + '" y="' + y0 + '" width="' + f1(st.shadeC * cw) + '" height="' + S + '" fill="' + COLA + '"/>';
    if (st.folded && st.shadeR) {
      out += '<rect x="' + x0 + '" y="' + y0 + '" width="' + S + '" height="' + f1(st.shadeR * rh) + '" fill="' + COLB + '"/>';
      if (st.shadeC) out += '<rect class="fm-both" x="' + x0 + '" y="' + y0 + '" width="' + f1(st.shadeC * cw) + '" height="' + f1(st.shadeR * rh) + '" fill="' + BOTH + '"/>';
    }
    // the folds: up-down solid, across dashed
    for (i = 1; i < st.cols; i++) out += '<line x1="' + f1(x0 + i * cw) + '" x2="' + f1(x0 + i * cw) + '" y1="' + y0 + '" y2="' + (y0 + S) + '" stroke="' + INK + '" stroke-width="2.5"/>';
    for (j = 1; j < st.rows; j++) out += '<line x1="' + x0 + '" x2="' + (x0 + S) + '" y1="' + f1(y0 + j * rh) + '" y2="' + f1(y0 + j * rh) + '" stroke="' + INK + '" stroke-width="2.5" stroke-dasharray="7 4"/>';
    if (o.numbers && st.folded && cw >= 20 && rh >= 18) { var k = 0; for (j = 0; j < st.shadeR; j++) for (i = 0; i < st.shadeC; i++) { k++; out += '<text x="' + f1(x0 + (i + 0.5) * cw) + '" y="' + f1(y0 + (j + 0.5) * rh + 6) + '" text-anchor="middle" font-size="' + (Math.min(cw, rh) >= 30 ? 17 : 13) + '" font-weight="900" fill="#fff" pointer-events="none">' + k + '</text>'; } }
    out += '<rect x="' + x0 + '" y="' + y0 + '" width="' + S + '" height="' + S + '" fill="none" stroke="' + INK + '" stroke-width="3.5"/>';
    // the fractions: a/b under the shaded columns, c/d beside the shaded rows
    if (st.shadeC && o.labels !== false) {
      var bx2 = x0 + st.shadeC * cw, by = y0 + S + 7;
      out += '<path d="M' + x0 + ' ' + by + ' v6 H' + f1(bx2) + ' v-6" fill="none" stroke="' + NAVA + '" stroke-width="2.5"/>';
      out += svgFrac((x0 + bx2) / 2, by + 24, st.shadeC, st.cols, 16, NAVA);
    }
    if (st.folded && st.shadeR && o.labels !== false) {
      var rx = x0 + S + 7, ry2 = y0 + st.shadeR * rh;
      out += '<path d="M' + rx + ' ' + y0 + ' h6 V' + f1(ry2) + ' h-6" fill="none" stroke="' + NAVB + '" stroke-width="2.5"/>';
      out += svgFrac(rx + 28, Math.max((y0 + ry2) / 2 - 4, 18), st.shadeR, st.rows, 16, NAVB);  // (not above the picture for one thin row)
    }
    // tap strips: a column tab shades up to that column, a row tab up to that row
    if (tabs) {
      for (i = 0; i < st.cols; i++) out += '<rect class="fm-tab" data-k="c" data-i="' + i + '" x="' + f1(x0 + i * cw + 1.5) + '" y="' + (y0 - 28) + '" width="' + f1(Math.max(2, cw - 3)) + '" height="22" rx="6" fill="' + (i < st.shadeC ? COLA : LIGHT) + '" stroke="' + (i < st.shadeC ? NAVA : '#C9D2DC') + '" stroke-width="1.5"/>';
      if (st.folded) for (j = 0; j < st.rows; j++) out += '<rect class="fm-tab" data-k="r" data-i="' + j + '" x="' + (x0 - 30) + '" y="' + f1(y0 + j * rh + 1.5) + '" width="24" height="' + f1(Math.max(2, rh - 3)) + '" rx="6" fill="' + (j < st.shadeR ? COLB : LIGHT) + '" stroke="' + (j < st.shadeR ? NAVB : '#C9D2DC') + '" stroke-width="1.5"/>';
    }
    return out + '</svg>';
  }
  // number line under a bar: ticks every 1/den (when they fit), wholes labelled
  function axis(x, y, M, den, L) {
    var out = '<line x1="' + f1(x(0)) + '" x2="' + f1(x(M)) + '" y1="' + y + '" y2="' + y + '" stroke="' + MUTE + '" stroke-width="2"/>', k, sp = L / (M * den), step = M > 12 ? (M > 24 ? 5 : 2) : 1;
    if (den > 1 && sp >= 5) for (k = 1; k < M * den; k++) if (k % den) out += '<line x1="' + f1(x(k / den)) + '" x2="' + f1(x(k / den)) + '" y1="' + (y - 5) + '" y2="' + (y + 5) + '" stroke="' + MUTE + '" stroke-width="1.5"/>';
    for (k = 0; k <= M; k++) { out += '<line x1="' + f1(x(k)) + '" x2="' + f1(x(k)) + '" y1="' + (y - 9) + '" y2="' + (y + 9) + '" stroke="' + MUTE + '" stroke-width="2.5"/>'; if (k % step === 0 || k === M) out += '<text x="' + f1(x(k)) + '" y="' + (y + 27) + '" text-anchor="middle" font-size="16" font-weight="900" fill="' + MUTE + '">' + k + '</text>'; }
    return out;
  }
  function bracket(x1, x2, y, label, col) {
    var out = '<path d="M' + f1(x1) + ' ' + (y + 8) + ' V' + y + ' H' + f1(x2) + ' V' + (y + 8) + '" fill="none" stroke="' + (col || GOOD) + '" stroke-width="2.5"/>';
    return out + '<rect x="' + f1((x1 + x2) / 2 - 20) + '" y="' + (y - 13) + '" width="40" height="22" rx="8" fill="#fff"/><text x="' + f1((x1 + x2) / 2) + '" y="' + (y + 5) + '" text-anchor="middle" font-size="18" font-weight="900" fill="' + (col || GOOD) + '">' + label + '</text>';
  }
  function barSVG(st, W, o) {
    var pad = 22, L = W - 2 * pad, out, h = 42, i, k;
    if (st.view === 'groups') {
      var M = o.max || Math.max(1, Math.ceil(Math.max(st.n, st.copies) * st.a / st.b - 1e-9)), x = function (v) { return pad + v / M * L; };
      var yP = o.bracket ? 32 : 8, yL = yP + h + 16, H = yL + 34;
      out = svgOpen(W, H, o, st.copies + ' pieces of ' + st.a + '/' + st.b + ' end to end on a number line');
      if (o.bracket && st.copies) out += bracket(x(0), x(st.copies * st.a / st.b), yP - 10, '?');
      for (i = 0; i < st.copies; i++) {
        var p1 = x(i * st.a / st.b), p2 = x((i + 1) * st.a / st.b);
        out += '<rect x="' + f1(p1) + '" y="' + yP + '" width="' + f1(p2 - p1) + '" height="' + h + '" fill="' + (i % 2 ? '#C4DBF2' : COLA) + '" stroke="' + INK + '" stroke-width="2.5"/>';
        for (k = 1; k < st.a; k++) { var kx = f1(p1 + k * (p2 - p1) / st.a); out += '<line x1="' + kx + '" x2="' + kx + '" y1="' + yP + '" y2="' + (yP + 8) + '" stroke="' + INK + '" stroke-width="1.5"/><line x1="' + kx + '" x2="' + kx + '" y1="' + (yP + h - 8) + '" y2="' + (yP + h) + '" stroke="' + INK + '" stroke-width="1.5"/>'; }
        if (p2 - p1 >= 30) out += svgFrac((p1 + p2) / 2, yP + h / 2 - 2, st.a, st.b, p2 - p1 >= 40 ? 15 : 12);
      }
      out += axis(x, yL, M, st.b, L);
      return out + '</svg>';
    }
    // 'of': a bar n wholes long, cut into equal parts
    var x2 = function (v) { return pad + v / st.n * L; }, yT = 30, yB = yT + 10, yL2 = yB + h + 16, H2 = yL2 + 34, pw = L / st.parts;
    out = svgOpen(W, H2, o, 'A bar ' + st.n + ' long cut into ' + st.parts + ' equal parts');
    out += bracket(x2(0), x2(st.n), yT - 14, String(st.n), MUTE);
    for (i = 0; i < st.parts; i++) out += '<rect class="fm-part" data-i="' + i + '" x="' + f1(x2(0) + i * pw) + '" y="' + yB + '" width="' + f1(pw) + '" height="' + h + '" fill="' + (i < st.shaded ? COLB : '#fff') + '"/>';
    if (st.n > 1 && st.n <= 24) for (k = 1; k < st.n; k++) out += '<line x1="' + f1(x2(k)) + '" x2="' + f1(x2(k)) + '" y1="' + (yB + 3) + '" y2="' + (yB + h - 3) + '" stroke="' + MUTE + '" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="3 4" pointer-events="none"/>';
    for (i = 1; i < st.parts; i++) out += '<line x1="' + f1(x2(0) + i * pw) + '" x2="' + f1(x2(0) + i * pw) + '" y1="' + yB + '" y2="' + (yB + h) + '" stroke="' + INK + '" stroke-width="2.5" pointer-events="none"/>';
    out += '<rect x="' + f1(x2(0)) + '" y="' + yB + '" width="' + f1(L) + '" height="' + h + '" fill="none" stroke="' + INK + '" stroke-width="3" pointer-events="none"/>';
    if (st.parts > 1 && o.sizes !== false) for (i = 0; i < st.parts; i++) {
      var cx = x2(0) + (i + 0.5) * pw;
      if (st.n % st.parts === 0) { if (pw >= 22) out += '<text x="' + f1(cx) + '" y="' + (yB + h / 2 + 7) + '" text-anchor="middle" font-size="' + (pw >= 34 ? 19 : 15) + '" font-weight="900" fill="' + INK + '" paint-order="stroke" stroke="' + (i < st.shaded ? COLB : '#fff') + '" stroke-width="5" stroke-linejoin="round" pointer-events="none">' + st.n / st.parts + '</text>'; } // the halo, in the part's own colour, hides the unit line behind the number
      else if (pw >= 30) out += svgFrac(cx, yB + h / 2 - 2, st.n, st.parts, pw >= 40 ? 15 : 12, null, i < st.shaded ? COLB : '#fff');
    }
    out += axis(x2, yL2, st.n, 1, L);
    return out + '</svg>';
  }
  function scaleSVG(st, W, o) {
    var pad = 22, L = W - 2 * pad, M = Math.max(st.n * st.maxA / st.b, st.n), x = function (v) { return pad + v / M * L; }, h = 34, yA = 26, yB = yA + h + 30, yL = yB + h + 16, H = yL + 34, i;
    var out = svgOpen(W, H, o, 'A bar of ' + st.n + ' and a bar of ' + st.a + '/' + st.b + ' of ' + st.n);
    var u = st.n / st.b;
    out += '<text x="' + pad + '" y="' + (yA - 8) + '" font-size="15" font-weight="900" fill="' + NAVA + '">' + st.n + '</text>';
    out += '<rect x="' + f1(x(0)) + '" y="' + yA + '" width="' + f1(x(st.n) - x(0)) + '" height="' + h + '" fill="' + COLA + '" stroke="' + INK + '" stroke-width="2.5"/>';
    if ((x(u) - x(0)) >= 6) for (i = 1; i < st.b; i++) out += '<line x1="' + f1(x(i * u)) + '" x2="' + f1(x(i * u)) + '" y1="' + (yA + 4) + '" y2="' + (yA + h - 4) + '" stroke="' + INK + '" stroke-opacity=".5" stroke-width="1.5" stroke-dasharray="4 3"/>';
    out += '<text x="' + pad + '" y="' + (yB - 8) + '" font-size="15" font-weight="900" fill="' + NAVB + '">' + st.a + '/' + st.b + ' × ' + st.n + '</text>';
    if (st.a) {
      out += '<rect x="' + f1(x(0)) + '" y="' + yB + '" width="' + f1(x(st.a * u) - x(0)) + '" height="' + h + '" fill="' + COLB + '" stroke="' + INK + '" stroke-width="2.5"/>';
      if ((x(u) - x(0)) >= 6) for (i = 1; i < st.a; i++) out += '<line x1="' + f1(x(i * u)) + '" x2="' + f1(x(i * u)) + '" y1="' + (yB + 4) + '" y2="' + (yB + h - 4) + '" stroke="' + INK + '" stroke-opacity=".5" stroke-width="1.5" stroke-dasharray="4 3"/>';
    }
    out += '<line x1="' + f1(x(st.n)) + '" x2="' + f1(x(st.n)) + '" y1="' + (yA - 4) + '" y2="' + (yL) + '" stroke="' + (st.cmp === 0 ? GOOD : '#B3261E') + '" stroke-width="2.5" stroke-dasharray="6 4"/>';
    var step = M > 24 ? Math.ceil(M / 8) : M > 12 ? 2 : 1;
    out += '<line x1="' + f1(x(0)) + '" x2="' + f1(x(M)) + '" y1="' + yL + '" y2="' + yL + '" stroke="' + MUTE + '" stroke-width="2"/>';
    var nOff = st.n % step !== 0;
    for (i = 0; i <= Math.floor(M); i += step) out += '<line x1="' + f1(x(i)) + '" x2="' + f1(x(i)) + '" y1="' + (yL - 7) + '" y2="' + (yL + 7) + '" stroke="' + MUTE + '" stroke-width="2"/>' + (nOff && Math.abs(x(i) - x(st.n)) < 22 ? '' : '<text x="' + f1(x(i)) + '" y="' + (yL + 25) + '" text-anchor="middle" font-size="15" font-weight="900" fill="' + MUTE + '">' + i + '</text>');
    if (nOff) out += '<text x="' + f1(x(st.n)) + '" y="' + (yL + 25) + '" text-anchor="middle" font-size="15" font-weight="900" fill="' + MUTE + '">' + st.n + '</text>';
    return out + '</svg>';
  }
  function drawSVG(st, W, o) { return st.mode === 'area' ? areaSVG(st, o.S || 200, o) : st.mode === 'bar' ? barSVG(st, W, o) : scaleSVG(st, W, o); }

  /* ================= still picture ================= */
  function figState(opts) {
    var mode = modeOf(opts), s = {};
    if (mode === 'area') {
      s.cols = pick(opts.cols, opts.b, 1); s.shadeC = pick(opts.shadeC, opts.a, 0);
      if (opts.stage === 1) { s.rows = pick(opts.rows, 1); s.shadeR = 1; } else { s.rows = pick(opts.rows, opts.d, 1); s.shadeR = pick(opts.shadeR, opts.c, 0); }
    } else if (mode === 'bar') { s.view = opts.view; s.copies = pick(opts.copies, opts.n, 0); s.parts = pick(opts.parts, opts.b, 1); s.shaded = pick(opts.shaded, opts.a, 0); }
    else s.a = opts.a;
    var cfg = {}; for (var k in opts) cfg[k] = opts[k];
    if (mode === 'area') { delete cfg.start; cfg.max = Math.max(12, s.cols, s.rows); }
    if (mode === 'bar') cfg.maxCopies = Math.max(12, s.copies);
    if (mode === 'scale') cfg.maxA = Math.max(opts.maxA || 2 * (opts.b || 1), s.a || 0);
    return fmultState(cfg, s);
  }
  var FIG = {
    fmult: function (opts) {
      opts = opts || {};
      var st = figState(opts), eq = opts.eq === true ? eqHTML(st, 'live') : opts.eq === 'hide' ? eqHTML(st, 'hide') : opts.eq === 'plain' ? eqHTML(st, 'plain') : '';
      var alt = opts.alt || (st.mode === 'area' ? 'A square folded into ' + st.cols + ' columns and ' + st.rows + ' rows, with the overlap shaded' : st.mode === 'bar' ? (st.view === 'of' ? 'A bar of ' + st.n + ' cut into ' + st.parts + ' equal parts' : st.copies + ' pieces of ' + st.a + '/' + st.b + ' end to end') : 'A bar of ' + st.n + ' and a bar of ' + st.a + '/' + st.b + ' times ' + st.n);
      var W = opts.width || (st.mode === 'area' ? 0 : 520);
      return '<div class="fm-fig fm-' + st.mode + '" role="img" aria-label="' + alt + '">' + drawSVG(st, W, { S: opts.size || 170, numbers: opts.numbers, bracket: opts.bracket, max: opts.max, sizes: opts.sizes }) + (eq ? '<div class="fm-eq">' + eq + '</div>' : '') + '</div>';
    }
  };
  function mergeFig() { var F = window.G23Fig = window.G23Fig || {}; F.fmult = FIG.fmult; }
  mergeFig();
  if (typeof document !== 'undefined' && document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mergeFig);

  /* ================= the tool ================= */
  var T = window.G23Tools = window.G23Tools || {};
  T.fmult = function (cfg) {
    cfg = cfg || {};
    var mode = modeOf(cfg), st0 = fmultState(cfg, {}), V = {};
    ['cols', 'shadeC', 'rows', 'shadeR', 'view', 'copies', 'parts', 'shaded', 'a'].forEach(function (k) { if (st0[k] != null) V[k] = st0[k]; });
    var allow = { first: true, second: true, copies: true, parts: true, view: false, a: true }; if (cfg.allow) for (var q in cfg.allow) allow[q] = cfg.allow[q];
    var shown = (cfg.readout || 'live') === 'live', log = [], t0 = Date.now(), subs = [], locked = false, peeks = 0;
    function get() { var s = fmultState(cfg, V); s.peeks = peeks; s.log = log.slice(); return s; }
    if (cfg.still) {
      var sn = el('div', { 'class': 'g23fm still', html: FIG.fmult(cfg) });
      return { node: sn, get: get, onChange: function () { }, lock: function () { }, set: function () { }, showNumbers: function () { } };
    }
    function emit() { var s = get(); subs.forEach(function (f) { f(s); }); }
    function note(a, extra) { var e = { a: a, ms: Date.now() - t0 }; for (var k in V) e[k] = V[k]; if (extra) for (var j in extra) e[j] = extra[j]; log.push(e); if (log.length > 200) log.shift(); }
    var label = mode === 'area' ? 'Fold and shade a square' : mode === 'bar' ? 'A bar model for a whole number and a fraction' : 'Scaling: a factor and a whole number';
    var root = el('div', { 'class': 'g23fm fm-' + mode, role: 'group', 'aria-label': label });
    var keysHelp = mode === 'area' ? 'Left and right arrows shade columns, up and down arrows shade rows.' : mode === 'scale' ? 'Left and right arrows change the factor.' : 'Left and right arrows change the bar.';
    var stage = el('div', { 'class': 'fm-stage', tabindex: '0', 'aria-label': label + '. ' + keysHelp });
    var ctrl = el('div', { 'class': 'fm-ctrl' }), eqLine = el('div', { 'class': 'fm-eq' }), msgLine = el('div', { 'class': 'fm-msg' });
    var live = el('div', { 'class': 'sr-only', 'aria-live': 'polite' });
    var side = el('div', { 'class': 'fm-side' }, [ctrl, el('div', { 'class': 'fm-read' }, [eqLine, msgLine])]);
    root.appendChild(el('div', { 'class': 'fm-body' }, [stage, side])); root.appendChild(live);

    // a stepper: [−] value [+], each button 44 px or more
    var steppers = [];
    function stepper(key, word, lo, hi, show) {
      var val = el('span', { 'class': 'fm-val' }), minus = el('button', { type: 'button', 'class': 'fm-btn', 'aria-label': 'Fewer ' + word, onclick: function () { change(key, -1, 'button'); } }, ['−']);
      var plus = el('button', { type: 'button', 'class': 'fm-btn plus', 'aria-label': 'More ' + word, onclick: function () { change(key, 1, 'button'); } }, ['+']);
      var node = el('div', { 'class': 'fm-step', role: 'group', 'aria-label': word }, [minus, el('span', { 'class': 'fm-vbox' }, [val, el('small', { text: word })]), plus]);
      var sp = { key: key, node: node, paint: function () { var l = lo(), h = hi(); val.textContent = V[key]; minus.disabled = locked || !show() || V[key] <= l; plus.disabled = locked || !show() || V[key] >= h; } };
      steppers.push(sp); return sp;
    }
    var max = cfg.max || 12, chipA, chipB, rowA, rowB, viewBtn = null;
    if (mode === 'area') {
      chipA = el('span', { 'class': 'fm-chip a' }); chipB = el('span', { 'class': 'fm-chip b' });
      rowA = el('div', { 'class': 'fm-row' }, [chipA, stepper('cols', 'parts', function () { return 1; }, function () { return max; }, function () { return allow.first; }).node, stepper('shadeC', 'shaded', function () { return 0; }, function () { return V.cols; }, function () { return allow.first; }).node]);
      rowB = el('div', { 'class': 'fm-row' }, [chipB, stepper('rows', 'parts', function () { return 1; }, function () { return max; }, function () { return allow.second; }).node, stepper('shadeR', 'shaded', function () { return 0; }, function () { return V.rows; }, function () { return allow.second && V.rows > 1; }).node]);
      ctrl.appendChild(rowA); ctrl.appendChild(rowB);
    } else if (mode === 'bar') {
      rowA = el('div', { 'class': 'fm-row' }, [stepper('copies', 'groups', function () { return 0; }, function () { return st0.maxCopies; }, function () { return allow.copies; }).node]);
      rowB = el('div', { 'class': 'fm-row' }, [stepper('parts', 'parts', function () { return 1; }, function () { return max; }, function () { return allow.parts; }).node, stepper('shaded', 'shaded', function () { return 0; }, function () { return V.parts; }, function () { return allow.parts; }).node]);
      ctrl.appendChild(rowA); ctrl.appendChild(rowB);
      if (allow.view) { viewBtn = el('button', { type: 'button', 'class': 'fm-tool', onclick: function () { if (locked) return; V.view = V.view === 'of' ? 'groups' : 'of'; note('view', { by: 'button' }); paint(); emit(); } }); ctrl.appendChild(viewBtn); }
    } else {
      chipA = el('span', { 'class': 'fm-chip b' });
      rowA = el('div', { 'class': 'fm-row' }, [chipA, stepper('a', 'top', function () { return 0; }, function () { return st0.maxA; }, function () { return allow.a; }).node]);
      ctrl.appendChild(rowA);
    }
    function change(key, d, by) {
      if (locked) return;
      var before = V[key];
      if (key === 'cols') { if (!allow.first) return; V.cols = clamp(V.cols + d, 1, max); V.shadeC = Math.min(V.shadeC, V.cols); }
      else if (key === 'shadeC') { if (!allow.first) return; V.shadeC = clamp(V.shadeC + d, 0, V.cols); }
      else if (key === 'rows') { if (!allow.second) return; var was = V.rows; V.rows = clamp(V.rows + d, 1, max); if (was === 1 && V.rows > 1) V.shadeR = 0; else if (V.rows === 1) V.shadeR = 1; else V.shadeR = Math.min(V.shadeR, V.rows); }
      else if (key === 'shadeR') { if (!allow.second || V.rows === 1) return; V.shadeR = clamp(V.shadeR + d, 0, V.rows); }
      else if (key === 'copies') { if (!allow.copies) return; V.copies = clamp(V.copies + d, 0, st0.maxCopies); }
      else if (key === 'parts') { if (!allow.parts) return; V.parts = clamp(V.parts + d, 1, max); V.shaded = Math.min(V.shaded, V.parts); }
      else if (key === 'shaded') { if (!allow.parts) return; V.shaded = clamp(V.shaded + d, 0, V.parts); }
      else if (key === 'a') { if (!allow.a) return; V.a = clamp(V.a + d, 0, st0.maxA); }
      if (V[key] === before && key !== 'rows') return;
      note(key, { by: by }); paint(); emit();
    }
    function setTo(key, v, by) { var d = v - V[key]; if (d) change(key, d, by); }
    function message(s) {
      if (s.mode === 'area') {
        if (!s.shadeC) return s.cols === 1 ? 'Fold the square up and down with parts +, then shade some columns.' : 'Shade some of the ' + s.cols + ' columns.';
        if (!s.folded) return 'You shaded ' + s.shadeC + '/' + s.cols + ' of the square. Now fold it across.';
        if (!s.shadeR) return 'Now shade some of the ' + s.rows + ' rows.';
        return shown ? s.cols + ' × ' + s.rows + ' = ' + s.d + ' small parts. ' + s.shadeC + ' × ' + s.shadeR + ' = ' + s.n + ' are shaded twice.' : 'The green parts are shaded twice. How many small parts are there in all?';
      }
      if (s.mode === 'bar' && s.view === 'groups') return !s.copies ? 'Add groups of ' + s.a + '/' + s.b + ' with groups +.' : s.copies + (s.copies === 1 ? ' group' : ' groups') + ' of ' + s.a + '/' + s.b + (shown ? ' make ' + s.num + ' ' + (s.b === 1 ? 'wholes' : 'pieces of 1/' + s.b) + '.' : '.');
      if (s.mode === 'bar') { if (s.parts === 1) return 'Cut the bar of ' + s.n + ' into equal parts.'; var each = fracTxt(s.n % s.parts ? s.n : s.n / s.parts, s.n % s.parts ? s.parts : 1); return !s.shaded ? 'Each part is ' + each + '. Shade some parts.' : 'Each part is ' + each + '. ' + s.shaded + (s.shaded === 1 ? ' part is ' : ' parts are ') + 'shaded.'; }
      if (!shown) return 'Move the factor and watch the bottom bar.';
      return s.a + '/' + s.b + (s.cmp < 0 ? ' is less than 1, so the product is less than ' : s.cmp > 0 ? ' is more than 1, so the product is more than ' : ' is 1, so the product is equal to ') + s.n + '.';
    }
    var lastMsg = '', Wd = 600;
    function paint() {
      var s = get(), w = stage.clientWidth || Wd; Wd = w;
      var S = Math.max(140, Math.min(cfg.size || 236, w - 100, Math.round((window.innerHeight || 800) * (w < 480 ? 0.24 : 0.29))));
      stage.innerHTML = drawSVG(s, Math.max(260, Math.min(w - 4, 680)), { tabs: mode === 'area' && !locked, live: true, S: S, bracket: false });
      steppers.forEach(function (sp) { sp.paint(); });
      if (mode === 'area') {
        chipA.innerHTML = s.shadeC ? frac(s.shadeC, s.cols) : frac('?', s.cols); chipB.innerHTML = s.folded ? frac(s.shadeR, s.rows) : frac('?', '?');
        rowA.hidden = !allow.first; rowB.hidden = !allow.second;
      } else if (mode === 'bar') {
        rowA.hidden = s.view !== 'groups'; rowB.hidden = s.view !== 'of';
        if (viewBtn) viewBtn.textContent = s.view === 'of' ? '⇄ Show as groups' : '⇄ Show as “of”';
      } else chipA.innerHTML = frac(s.a, s.b);
      eqLine.innerHTML = eqHTML(s, shown ? 'live' : 'hide') || '&nbsp;';
      var m = message(s); msgLine.textContent = m;
      root.classList.toggle('done', !!s.done); root.classList.toggle('locked', locked);
      if (m !== lastMsg) { live.textContent = m; lastMsg = m; }
      [].forEach.call(stage.querySelectorAll('.fm-tab'), function (r) { r.addEventListener('click', function () { var i = +r.getAttribute('data-i'), k = r.getAttribute('data-k') === 'c' ? 'shadeC' : 'shadeR'; setTo(k, V[k] === i + 1 ? i : i + 1, 'tap'); }); });
      if (mode === 'bar' && !locked && allow.parts) [].forEach.call(stage.querySelectorAll('.fm-part'), function (r) { r.style.cursor = 'pointer'; r.addEventListener('click', function () { var i = +r.getAttribute('data-i'); setTo('shaded', V.shaded === i + 1 ? i : i + 1, 'tap'); }); });
    }
    stage.addEventListener('keydown', function (e) {
      var k = e.key, map = null;
      if (mode === 'area') map = { ArrowRight: ['shadeC', 1], ArrowLeft: ['shadeC', -1], ArrowDown: ['shadeR', 1], ArrowUp: ['shadeR', -1] };
      else if (mode === 'bar') map = V.view === 'of' ? { ArrowRight: ['shaded', 1], ArrowLeft: ['shaded', -1], ArrowUp: ['parts', 1], ArrowDown: ['parts', -1] } : { ArrowRight: ['copies', 1], ArrowLeft: ['copies', -1] };
      else map = { ArrowRight: ['a', 1], ArrowLeft: ['a', -1], ArrowUp: ['a', 1], ArrowDown: ['a', -1] };
      if (map[k]) { e.preventDefault(); change(map[k][0], map[k][1], 'key'); }
    });
    paint();
    watchSize(stage, function () { var w = stage.clientWidth; if (w && Math.abs(w - Wd) > 1) paint(); });
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) { var ns = fmultState(cfg, s || {}); ['cols', 'shadeC', 'rows', 'shadeR', 'view', 'copies', 'parts', 'shaded', 'a'].forEach(function (k) { if (ns[k] != null) V[k] = ns[k]; }); root.classList.add('shown-me'); note('set'); paint(); emit(); },
      lock: function () { locked = true; paint(); },
      showNumbers: function () { if (!shown) { shown = true; paint(); } }
    };
  };
  T.fmult.state = fmultState;
  T.fmult.eq = function (st, mode) { return eqHTML(st, mode); };
})();
