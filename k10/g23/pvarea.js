/* Area model / partial-products builder (Grade 4 multi-digit multiplication, 4.NBT.5). Extends the Grade 3 area grid
   (g23/arrays.js, md-area-model) to an open rectangle with no tiles.
   G23Tools.pvarea(cfg) -> { node, get(), set(example), lock(), onChange(fn), showNumbers() }
   The top side is the factor a (up to four digits), the left side is b (one or two digits). The student splits a factor
   into place-value parts by tapping the ✂ between two digits, or by dragging a cut across the rectangle (a vertical drag
   cuts the top factor, a horizontal drag the side factor; the cut snaps to the nearest place-value boundary). Only
   place-value cuts exist, so 23 can become 20 + 3 but never 21 + 2 (a constrained action). Every split redraws the
   rectangle, one cell per partial product, each cell showing its fact (20 × 4) and its product (80), and rewrites the
   equation strip: 23 × 14 = (20 + 3) × (10 + 4) = 200 + 30 + 80 + 12 = 322. Cells are drawn to scale where the numbers
   allow (one unit for both sides, every cell big enough to read); otherwise widths and heights are kept in order but
   stretched, and the picture says "not to scale".
   cfg: { a, b: the factors
          start: { aParts, bParts } or { full: true }: the split at the start (default: not split)
          allow: { a, b }: which factors may be split (default: any factor with two or more digits)
          cells: 'live' (default: fact and product) | 'facts' (fact, product "?") | 'none' (empty cells)
          total: 'live' (default) | 'hide' (the strip ends "= ?") | 'toggle' (a button shows it; each look is a peek)
          record: true shows the vertical written record of the partial products beside the rectangle
          strip: false hides the equation strip; still: a picture, no controls }
   get() -> { a, b, aParts, bParts, cutsA, cutsB, cells: [{ r, c, x, y, p }] (row by row, left to right), products,
              n (cells), total (a × b), fullA, fullB, full, splitA, splitB, scaled, peeks, log }
   set(example): { aParts, bParts } (parts that are not place-value parts of the factor are ignored), { full: true },
     or { cutsA, cutsB } (cut k sits between the 10^k place and the place below it).
   G23Tools.pvarea.state(cfg, example) is the state get() reports after set(example), with no DOM (g23/tools/validate.js).
   G23Fig.pvarea(cfg): the still picture as an HTML string. Extra options: aParts/bParts or full, hide: [[r, c]] cells
     whose product is "?", mark: [[r, c]] ringed cells, faded: [[r, c]] cells drawn dashed (forgotten parts),
     strip: true (the computed strip, total per cfg.total) or a string, record: true or 'hide' (record with "?" total).
   log entries: { a: 'cut'|'join'|'drag'|'reset'|'peek'|'set', f: 'a'|'b', k, ms }.
   Division mode (g4-divide, 4.NBT.6), cfg.mode: 'divide'. The area a (the dividend, up to four digits) and the left
   side b (a one-digit divisor) are known; the top side is the unknown quotient. "Take" buttons add 1,000, 100, 10 or 1
   groups of b (a button is off while that many groups no longer fit, so the area left never goes below zero and a place
   that cannot be taken shows as a zero in the quotient). Each place gets one column (100 × 6 = 600), the area still to
   share is a dashed column ("12 left"), and the strip reads 6 × (100 + 2) = 600 + 12 = 612 / 612 ÷ 6 = 102. The work is
   done when less than one group is left: that is the remainder, always smaller than b.
   cfg: { mode: 'divide', a, b, start: { q } | { counts } | { full }, places: [k] (which take buttons, default every
          place that fits), cells, total ('live' | 'hide' | 'toggle': the quotient), record (the partial-quotients
          record), strip, still }
   get() -> { mode: 'divide', a, b, counts (groups taken per place, ones first), qParts (biggest first), q, used (q × b),
              rem (a − used), done (rem < b), quotient, remainder, standard (done with one digit per place), cells, products,
              n, places, peeks, log }
   set(example): { q: [100, 2] } (partial quotients, each one digit times a power of ten; repeats add up), { counts },
     or { full: true } (the place-value quotient). A set that takes more than fits is ignored.
   G23Fig.pvarea({ mode: 'divide', a, b, q | full, hide, mark, faded: [[0, i]] column i, hideTop: [[0, i]] column i's
     partial quotient shown as ?, strip, record, total }). Log entries: { a: 'take'|'undo'|'reset'|'peek'|'set', k, ms }. */
(function () {
  'use strict';
  var X = '×';
  function fmt(n) { n = Math.round(n); var s = String(Math.abs(n)); if (s.length > 3) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (n < 0 ? '−' : '') + s; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* ================= the pure model ================= */
  function len(n) { return String(n).length; }
  // the place-value parts of n for a set of cuts (k = 1 .. len-1); zero parts are left out
  function partsOf(n, cuts) {
    var s = String(n), L = s.length, idx = (cuts || []).filter(function (k) { return k >= 1 && k < L; }).map(function (k) { return L - k; }).sort(function (x, y) { return x - y; }), out = [], prev = 0;
    idx.concat([L]).forEach(function (i) { if (i <= prev) return; var seg = s.slice(prev, i), v = +seg * Math.pow(10, L - i); if (v) out.push(v); prev = i; });
    return out.length ? out : [n];
  }
  function fullCuts(n) { var c = []; for (var k = 1; k < len(n); k++) c.push(k); return c; }
  function sameList(x, y) { return x.length === y.length && x.every(function (v, i) { return v === y[i]; }); }
  // the cuts that give these parts, or null when they are not place-value parts of n
  function cutsFor(n, parts) {
    if (!parts || !parts.length) return null;
    var c = [], rest = parts.reduce(function (s, p) { return s + p; }, 0);
    if (rest !== n) return null;
    for (var i = 0; i < parts.length - 1; i++) { rest -= parts[i]; c.push(len(rest)); }
    return sameList(partsOf(n, c), parts) ? c : null;
  }
  function allowOf(cfg) { var al = cfg.allow || {}; return { a: al.a != null ? !!al.a : len(cfg.a) > 1, b: al.b != null ? !!al.b : len(cfg.b) > 1 }; }
  function fresh(cfg) {
    var M = { ca: [], cb: [] }, s = cfg.start || {};
    apply(M, cfg, s);
    return M;
  }
  function apply(M, cfg, ex) {
    if (!ex) return;
    if (ex.full) { M.ca = fullCuts(cfg.a); M.cb = fullCuts(cfg.b); }
    if (ex.cutsA) M.ca = ex.cutsA.slice(); if (ex.cutsB) M.cb = ex.cutsB.slice();
    var x = ex.aParts && cutsFor(cfg.a, ex.aParts), y = ex.bParts && cutsFor(cfg.b, ex.bParts);
    if (x) M.ca = x; if (y) M.cb = y;
  }
  function snapshot(M, cfg, peeks, log) {
    var a = +cfg.a, b = +cfg.b, ap = partsOf(a, M.ca), bp = partsOf(b, M.cb), cells = [];
    bp.forEach(function (y, r) { ap.forEach(function (x, c) { cells.push({ r: r, c: c, x: x, y: y, p: x * y }); }); });
    var fa = sameList(ap, partsOf(a, fullCuts(a))), fb = sameList(bp, partsOf(b, fullCuts(b)));
    return { a: a, b: b, aParts: ap, bParts: bp, cutsA: M.ca.slice().sort(), cutsB: M.cb.slice().sort(), cells: cells, products: cells.map(function (q) { return q.p; }), n: cells.length, total: a * b,
      fullA: fa, fullB: fb, full: fa && fb, splitA: ap.length > 1, splitB: bp.length > 1, scaled: layout(a, b, ap, bp, cfg.cells).scaled, peeks: peeks || 0, log: (log || []).slice() };
  }
  function state(cfg, ex) { cfg = cfg || {}; if (cfg.mode === 'divide') return divState(cfg, ex); var M = fresh(cfg); apply(M, cfg, ex); return snapshot(M, cfg, 0, []); }

  /* ---------- division mode: a known area and a known side, the other side built in place-value parts ---------- */
  function divPlaces(cfg) { var a = +cfg.a, b = +cfg.b, out = []; for (var k = 3; k >= 0; k--) if (b * Math.pow(10, k) <= a && (!cfg.places || cfg.places.indexOf(k) >= 0)) out.push(k); return out; }
  function divCounts(cfg, ex, prev) {
    var a = +cfg.a, b = +cfg.b, c = prev ? prev.slice() : [0, 0, 0, 0];
    if (!ex) return c;
    if (ex.full) { var Q = Math.floor(a / b); c = [Q % 10, Math.floor(Q / 10) % 10, Math.floor(Q / 100) % 10, Math.floor(Q / 1000)]; }
    if (ex.counts) c = [0, 1, 2, 3].map(function (k) { return Math.max(0, Math.floor(+ex.counts[k] || 0)); });
    if (ex.q) { // partial quotients, each a single digit times a power of ten (10, 10 and 2 are fine)
      var d = [0, 0, 0, 0], ok = true;
      ex.q.forEach(function (v) { v = +v; var s = String(v), k = s.length - 1; if (!(v > 0) || k > 3 || +s.slice(1) !== 0) ok = false; else d[k] += +s[0]; });
      if (ok) c = d;
    }
    var q = c[0] + c[1] * 10 + c[2] * 100 + c[3] * 1000;
    return q * b <= a ? c : (prev ? prev.slice() : [0, 0, 0, 0]);
  }
  function divSnap(cfg, c, peeks, log) {
    var a = +cfg.a, b = +cfg.b, q = c[0] + c[1] * 10 + c[2] * 100 + c[3] * 1000, rem = a - q * b, parts = [], cells = [];
    for (var k = 3; k >= 0; k--) if (c[k]) parts.push(c[k] * Math.pow(10, k));
    parts.forEach(function (x, i) { cells.push({ r: 0, c: i, x: x, y: b, p: x * b }); });
    var done = rem < b;
    return { mode: 'divide', a: a, b: b, counts: c.slice(), qParts: parts, q: q, used: q * b, rem: rem, done: done, quotient: Math.floor(a / b), remainder: a % b,
      standard: done && c.every(function (v) { return v <= 9; }), cells: cells, products: cells.map(function (x) { return x.p; }), n: cells.length, places: divPlaces(cfg), peeks: peeks || 0, log: (log || []).slice() };
  }
  function divState(cfg, ex) { return divSnap(cfg, divCounts(cfg, ex, divCounts(cfg, cfg.start || null)), 0, []); }
  // the rectangle: the divisor on the left, one column per partial quotient, then the area still to share (dashed)
  function divSVG(st, o) {
    o = o || {}; var cellsMode = o.cells || 'live', left = st.rem > 0, parts = st.qParts.slice(), H = 112, lw = Math.max(46, tw(fmt(st.b), LAB) + 18), th = 32, maxW = 500;
    var mins = parts.map(function (x) { return Math.max(56, tw(fmt(x), LAB) + 14, tw(fmt(x * st.b), PROD) + 14, Math.min(tw(factText(x, st.b), FACT), tw(factText(x, st.b), 11)) + 10); });
    var remTxt = st.done ? (st.rem ? 'R ' + fmt(st.rem) : '') : fmt(st.rem) + ' left';
    if (left) { parts.push(st.rem / st.b); mins.push(Math.max(st.done ? 52 : 70, tw(remTxt, 18) + 14)); }
    var u = maxW * st.b / st.a, ws = parts.map(function (p) { return p * u; }), scaled = ws.every(function (w, i) { return w >= mins[i]; });
    if (!scaled) ws = fill(parts, mins, maxW);
    var W = lw + ws.reduce(function (s, w) { return s + w; }, 0) + 4, Ht = th + H + (scaled ? 4 : 22), s = '', xs = [lw];
    ws.forEach(function (w) { xs.push(xs[xs.length - 1] + w); });
    var y0 = th, aria = [];
    s += '<text class="pva-lab" x="' + (lw - 8) + '" y="' + (y0 + H / 2 + 7) + '" text-anchor="end" font-size="' + LAB + '" font-weight="900" fill="#7A3FB0">' + fmt(st.b) + '</text>';
    st.cells.forEach(function (q, i) {
      var x0 = xs[i], w = ws[i], cx = x0 + w / 2, cy = y0 + H / 2, hide = cellsMode === 'facts' || has(o.hide, 0, i), fd = has(o.faded, 0, i);
      s += '<text class="pva-lab" x="' + cx.toFixed(1) + '" y="' + (th - 9) + '" text-anchor="middle" font-size="' + LAB + '" font-weight="900" fill="#1D4E80">' + (has(o.hideTop, 0, i) ? '?' : fmt(q.x)) + '</text>';
      s += '<rect x="' + x0.toFixed(1) + '" y="' + y0 + '" width="' + w.toFixed(1) + '" height="' + H + '" fill="' + (fd ? '#fff' : tint(q.p)) + '" stroke="' + (fd ? '#C0392B' : '#22313F') + '" stroke-width="' + (fd ? 2.5 : 2) + '"' + (fd ? ' stroke-dasharray="7 5"' : '') + '/>';
      if (cellsMode !== 'none') {
        var fz = Math.max(11, Math.min(FACT, (w - 8) / (factText(q.x, q.y).length * 0.58)));
        s += '<text x="' + cx.toFixed(1) + '" y="' + (cy - 5).toFixed(1) + '" text-anchor="middle" font-size="' + fz.toFixed(1) + '" font-weight="700" fill="' + (fd ? '#C0392B' : '#33404F') + '">' + esc(has(o.hideTop, 0, i) ? '? × ' + fmt(q.y) : factText(q.x, q.y)) + '</text>';
        s += '<text x="' + cx.toFixed(1) + '" y="' + (cy + 20).toFixed(1) + '" text-anchor="middle" font-size="' + PROD + '" font-weight="900" fill="' + (hide ? '#B03A2E' : '#1F2A37') + '">' + (hide ? '?' : fmt(q.p)) + '</text>';
        aria.push(factText(q.x, q.y) + (hide ? '' : ' = ' + fmt(q.p)));
      }
      if (has(o.mark, 0, i)) s += '<rect x="' + (x0 + 3).toFixed(1) + '" y="' + (y0 + 3) + '" width="' + (w - 6).toFixed(1) + '" height="' + (H - 6) + '" fill="none" stroke="#E08A1E" stroke-width="4" rx="6"/>';
    });
    if (left) {
      var i = st.cells.length, x0 = xs[i], w = ws[i], cx = x0 + w / 2;
      s += '<rect x="' + x0.toFixed(1) + '" y="' + y0 + '" width="' + w.toFixed(1) + '" height="' + H + '" fill="' + (st.done ? '#FFF6E5' : '#F7F5EF') + '" stroke="' + (st.done ? '#E08A1E' : '#8B95A1') + '" stroke-width="2.5" stroke-dasharray="7 5"/>';
      if (!st.done) s += '<text class="pva-lab" x="' + cx.toFixed(1) + '" y="' + (th - 9) + '" text-anchor="middle" font-size="' + LAB + '" font-weight="900" fill="#B03A2E">?</text>';
      s += '<text x="' + cx.toFixed(1) + '" y="' + (y0 + H / 2 + 7) + '" text-anchor="middle" font-size="18" font-weight="900" fill="' + (st.done ? '#B5650D' : '#56606E') + '">' + esc(remTxt) + '</text>';
      aria.push(st.done ? 'remainder ' + fmt(st.rem) : fmt(st.rem) + ' still to share');
    }
    s += '<rect x="' + lw + '" y="' + y0 + '" width="' + (xs[st.cells.length] - lw).toFixed(1) + '" height="' + H + '" fill="none" stroke="#22313F" stroke-width="3.5"/>';
    if (!scaled) s += '<text x="' + (W - 4).toFixed(1) + '" y="' + (Ht - 5) + '" text-anchor="end" font-size="13" font-style="italic" fill="#6B7684">not to scale</text>';
    var label = 'Area model for ' + fmt(st.a) + ' ÷ ' + fmt(st.b) + ': side ' + fmt(st.b) + ', area ' + fmt(st.a) + (st.qParts.length ? ', other side so far ' + st.qParts.map(fmt).join(' + ') : '') + (aria.length ? '; ' + aria.join(', ') : '');
    return { svg: '<svg class="pva-svg" viewBox="0 0 ' + W.toFixed(1) + ' ' + Ht.toFixed(1) + '" role="img" aria-label="' + esc(label) + '">' + s + '</svg>', W: W, H: Ht, scaled: scaled };
  }
  function divStrip(st, cells, shown) {
    var head = fmt(st.a) + ' ÷ ' + fmt(st.b);
    if (!st.n) return [head + ' = ?', fmt(st.b) + ' ' + X + ' ? = ' + fmt(st.a)];
    var side = st.qParts.length > 1 ? '(' + st.qParts.map(fmt).join(' + ') + ')' : fmt(st.qParts[0]);
    var terms = cells === 'live' ? st.cells.map(function (q) { return fmt(q.p); }) : st.cells.map(function (q) { return factText(q.x, q.y); });
    var l1 = fmt(st.b) + ' ' + X + ' ' + side + ' = ' + terms.join(' + ') + (cells === 'live' && st.n > 1 ? ' = ' + fmt(st.used) : '');
    var l2 = st.done ? head + ' = ' + (shown ? fmt(st.q) + (st.rem ? ' R ' + fmt(st.rem) : '') : '?') : fmt(st.rem) + ' left to share';
    return [l1, l2];
  }
  // the partial-quotients record: the dividend, one subtraction per part (biggest first), the remainder, the parts added
  function divRecordHTML(st, shown) {
    var h = '<table class="pva-rec pva-drec" aria-label="Partial-quotients record"><tbody><tr><td></td><td class="pva-rn">' + fmt(st.a) + '</td><td></td></tr>', left = st.a;
    st.cells.forEach(function (q) { left -= q.p; h += '<tr class="pva-rl"><td class="pva-rop">−</td><td class="pva-rn">' + fmt(q.p) + '</td><td class="pva-rw">' + fmt(q.x) + ' ' + X + ' ' + fmt(st.b) + '</td></tr><tr><td></td><td class="pva-rn">' + fmt(left) + '</td><td class="pva-rw">' + (left < st.b ? (left ? 'R' : '') : 'left') + '</td></tr>'; });
    if (st.done && st.n) h += '<tr class="pva-rt"><td></td><td class="pva-rn">' + (shown ? fmt(st.q) : '?') + '</td><td class="pva-rw">' + (st.n > 1 ? st.qParts.map(fmt).join(' + ') : 'groups') + '</td></tr>';
    return h + '</tbody></table>';
  }

  /* ================= layout and pictures ================= */
  var FACT = 17, PROD = 22, LAB = 20;
  function tw(s, px) { return String(s).length * px * 0.58; }
  function factText(x, y) { return fmt(x) + ' ' + X + ' ' + fmt(y); }
  // widths and heights of the cells; to scale when one unit fits both sides and every cell is readable
  function layout(a, b, ap, bp, cells) {
    var two = cells !== 'none', minH = two ? 56 : 44, maxW = 500, maxH = 250;
    var minW = ap.map(function (x) { var m = tw(fmt(x), LAB) + 14; bp.forEach(function (y) { if (two) m = Math.max(m, tw(fmt(x * y), PROD) + 14, Math.min(tw(factText(x, y), FACT), tw(factText(x, y), 11)) + 10); }); return Math.max(44, m); });
    var u = Math.min(maxW / a, maxH / b), ws = ap.map(function (x) { return x * u; }), hs = bp.map(function (y) { return y * u; });
    var ok = ws.every(function (w, i) { return w >= minW[i]; }) && hs.every(function (h) { return h >= minH; });
    if (ok) return { ws: ws, hs: hs, scaled: true };
    // stretched: widths keep their order (bigger part, wider column) with a readable minimum
    ws = fill(ap, minW, maxW);
    var H = bp.length > 1 ? 170 : 110; hs = fill(bp, bp.map(function () { return minH; }), H);
    return { ws: ws, hs: hs, scaled: false };
  }
  function fill(parts, mins, total) {
    var n = parts.length, w = parts.map(function () { return 0; }), fixed = parts.map(function () { return false; });
    for (var it = 0; it < n + 1; it++) {
      var left = total, sum = 0;
      parts.forEach(function (p, i) { if (fixed[i]) left -= mins[i]; else sum += p; });
      var changed = false;
      parts.forEach(function (p, i) { if (!fixed[i]) { w[i] = Math.max(0, left) * p / sum; if (w[i] < mins[i]) { fixed[i] = true; changed = true; } } else w[i] = mins[i]; });
      if (!changed) break;
    }
    // keep the order: a bigger part never gets a narrower column than a smaller one
    for (var i = 0; i < n; i++) { if (w[i] < mins[i]) w[i] = mins[i]; for (var j = 0; j < n; j++) if (parts[j] > parts[i] && w[j] < w[i]) w[j] = w[i]; }
    return w;
  }
  function tint(p) { return p >= 1000 ? '#C9DCF2' : p >= 100 ? '#DCEAF8' : p >= 10 ? '#E6F2DF' : '#FFF1CF'; }
  function has(list, r, c) { return (list || []).some(function (q) { return q[0] === r && q[1] === c; }); }
  // the rectangle as an SVG string; o: { cells, hide, mark, faded, tapA, tapB }
  function rectSVG(st, o) {
    o = o || {}; var L = layout(st.a, st.b, st.aParts, st.bParts, o.cells), ws = L.ws, hs = L.hs;
    var lw = Math.max(46, Math.max.apply(null, st.bParts.map(function (y) { return tw(fmt(y), LAB); })) + 18), th = 32;
    var W = lw + ws.reduce(function (s, w) { return s + w; }, 0) + 4, H = th + hs.reduce(function (s, h) { return s + h; }, 0) + (L.scaled ? 4 : 22), s = '';
    var xs = [lw], ys = [th]; ws.forEach(function (w) { xs.push(xs[xs.length - 1] + w); }); hs.forEach(function (h) { ys.push(ys[ys.length - 1] + h); });
    st.aParts.forEach(function (x, c) { s += '<text class="pva-lab" x="' + ((xs[c] + xs[c + 1]) / 2).toFixed(1) + '" y="' + (th - 9) + '" text-anchor="middle" font-size="' + LAB + '" font-weight="900" fill="#1D4E80">' + fmt(x) + '</text>'; });
    st.bParts.forEach(function (y, r) { s += '<text class="pva-lab" x="' + (lw - 8) + '" y="' + ((ys[r] + ys[r + 1]) / 2 + 7).toFixed(1) + '" text-anchor="end" font-size="' + LAB + '" font-weight="900" fill="#7A3FB0">' + fmt(y) + '</text>'; });
    var aria = [];
    st.cells.forEach(function (q) {
      var x0 = xs[q.c], y0 = ys[q.r], w = ws[q.c], h = hs[q.r], cx = x0 + w / 2, cy = y0 + h / 2, fd = has(o.faded, q.r, q.c);
      s += '<rect x="' + x0.toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + (fd ? '#fff' : tint(q.p)) + '" stroke="' + (fd ? '#C0392B' : '#22313F') + '" stroke-width="' + (fd ? 2.5 : 2) + '"' + (fd ? ' stroke-dasharray="7 5"' : '') + '/>';
      if (o.cells !== 'none') {
        var hide = o.cells === 'facts' || has(o.hide, q.r, q.c) || (st.n === 1 && o.totalShown === false), two = h >= 50, fz = Math.max(11, Math.min(FACT, (w - 8) / (factText(q.x, q.y).length * 0.58)));
        s += '<text x="' + cx.toFixed(1) + '" y="' + (two ? cy - 5 : cy + 6).toFixed(1) + '" text-anchor="middle" font-size="' + fz.toFixed(1) + '" font-weight="700" fill="' + (fd ? '#C0392B' : '#33404F') + '">' + esc(factText(q.x, q.y)) + '</text>';
        if (two) s += '<text x="' + cx.toFixed(1) + '" y="' + (cy + 20).toFixed(1) + '" text-anchor="middle" font-size="' + PROD + '" font-weight="900" fill="' + (hide ? '#B03A2E' : '#1F2A37') + '">' + (hide ? '?' : fmt(q.p)) + '</text>';
        aria.push(factText(q.x, q.y) + (hide ? '' : ' = ' + fmt(q.p)));
      }
      if (has(o.mark, q.r, q.c)) s += '<rect x="' + (x0 + 3).toFixed(1) + '" y="' + (y0 + 3).toFixed(1) + '" width="' + (w - 6).toFixed(1) + '" height="' + (h - 6).toFixed(1) + '" fill="none" stroke="#E08A1E" stroke-width="4" rx="6"/>';
    });
    s += '<rect x="' + lw + '" y="' + th + '" width="' + (xs[xs.length - 1] - lw).toFixed(1) + '" height="' + (ys[ys.length - 1] - th).toFixed(1) + '" fill="none" stroke="#22313F" stroke-width="3.5"/>';
    if (!L.scaled) s += '<text x="' + (W - 4).toFixed(1) + '" y="' + (H - 5) + '" text-anchor="end" font-size="13" font-style="italic" fill="#6B7684">not to scale</text>';
    var label = 'Area model for ' + fmt(st.a) + ' ' + X + ' ' + fmt(st.b) + ': top side ' + st.aParts.map(fmt).join(' + ') + ', left side ' + st.bParts.map(fmt).join(' + ') + (aria.length ? '; cells ' + aria.join(', ') : '');
    return { svg: '<svg class="pva-svg" viewBox="0 0 ' + W.toFixed(1) + ' ' + H.toFixed(1) + '" role="img" aria-label="' + esc(label) + '">' + s + '</svg>', xs: xs, ys: ys, W: W, H: H };
  }
  // the equation strip: [first line, second line]
  function stripLines(st, cells, totalShown) {
    var head = fmt(st.a) + ' ' + X + ' ' + fmt(st.b);
    if (st.n === 1) return [head + ' = ' + (totalShown ? fmt(st.total) : '?'), ''];
    var side = function (p) { return p.length > 1 ? '(' + p.map(fmt).join(' + ') + ')' : fmt(p[0]); };
    var l1 = head + ' = ' + side(st.aParts) + ' ' + X + ' ' + side(st.bParts);
    var terms = cells === 'live' ? st.cells.map(function (q) { return fmt(q.p); }) : st.cells.map(function (q) { return factText(q.x, q.y); });
    return [l1, '= ' + terms.join(' + ') + ' = ' + (totalShown ? fmt(st.total) : '?')];
  }
  // the written record: one line per cell (ones row first, right to left), then the total
  function recordHTML(st, totalShown) {
    var rows = st.cells.slice().reverse(), h = '<table class="pva-rec" aria-label="Written record of the partial products"><tbody>';
    h += '<tr><td></td><td class="pva-rn">' + fmt(st.a) + '</td><td></td></tr><tr class="pva-rl"><td class="pva-rop">' + X + '</td><td class="pva-rn">' + fmt(st.b) + '</td><td></td></tr>';
    rows.forEach(function (q) { h += '<tr><td></td><td class="pva-rn">' + (st.n === 1 && !totalShown ? '?' : fmt(q.p)) + '</td><td class="pva-rw">' + esc(factText(q.x, q.y)) + '</td></tr>'; });
    h += '<tr class="pva-rt"><td></td><td class="pva-rn">' + (totalShown ? fmt(st.total) : '?') + '</td><td></td></tr></tbody></table>';
    return h;
  }

  var T = window.G23Tools = window.G23Tools || {};
  var F = window.G23Fig = window.G23Fig || {};
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function stillHTML(cfg) {
    var st = state(cfg, { aParts: cfg.aParts, bParts: cfg.bParts, full: cfg.full }), cells = cfg.cells || 'live', shown = cfg.total !== 'hide';
    var h = '<div class="pva pva-still' + (cfg.record ? ' pva-hasrec' : '') + '"><div class="pva-main"><div class="pva-rect">' + rectSVG(st, { cells: cells, hide: cfg.hide, mark: cfg.mark, faded: cfg.faded, totalShown: shown }).svg + '</div>';
    if (cfg.record) h += recordHTML(st, cfg.record !== 'hide' && shown);
    h += '</div>';
    if (cfg.strip === true) { var l = stripLines(st, cells, shown); h += '<div class="pva-strip"><span class="pva-l1">' + esc(l[0]) + '</span>' + (l[1] ? '<span class="pva-l2">' + esc(l[1]) + '</span>' : '') + '</div>'; }
    else if (cfg.strip) h += '<div class="pva-strip"><span class="pva-l2">' + esc(cfg.strip) + '</span></div>';
    return h + '</div>';
  }
  function divStillHTML(cfg) {
    var st = divState(cfg, { q: cfg.q, full: cfg.full }), cells = cfg.cells || 'live', shown = cfg.total !== 'hide';
    var h = '<div class="pva pva-still pva-div' + (cfg.record ? ' pva-hasrec' : '') + '"><div class="pva-main"><div class="pva-rect">' + divSVG(st, { cells: cells, hide: cfg.hide, mark: cfg.mark, faded: cfg.faded, hideTop: cfg.hideTop }).svg + '</div>';
    if (cfg.record) h += divRecordHTML(st, cfg.record !== 'hide' && shown);
    h += '</div>';
    if (cfg.strip === true) { var l = divStrip(st, cells, shown); h += '<div class="pva-strip"><span class="pva-l1">' + esc(l[0]) + '</span>' + (l[1] ? '<span class="pva-l2">' + esc(l[1]) + '</span>' : '') + '</div>'; }
    else if (cfg.strip) h += '<div class="pva-strip"><span class="pva-l2">' + esc(cfg.strip) + '</span></div>';
    return h + '</div>';
  }
  F.pvarea = function (cfg) { cfg = cfg || {}; return cfg.mode === 'divide' ? divStillHTML(cfg) : stillHTML(cfg); };

  // the division builder: "take" buttons add 1,000, 100, 10 or 1 groups of the divisor (only while that many fit)
  function divTool(cfg) {
    if (cfg.still) { var sn = el('div', { html: divStillHTML(cfg) }).firstChild; return { node: sn, get: function () { return divState(cfg, {}); }, set: function () { }, lock: function () { }, onChange: function () { } }; }
    var cells = cfg.cells === 'facts' || cfg.cells === 'none' ? cfg.cells : 'live', total = cfg.total === 'hide' || cfg.total === 'toggle' ? cfg.total : 'live', b = +cfg.b;
    var start = function () { return divCounts(cfg, cfg.start || null); };
    var C = start(), stack = [], locked = false, subs = [], log = [], t0 = Date.now(), peeks = 0, shown = total === 'live';
    var root = el('div', { 'class': 'pva pva-div' + (cfg.record ? ' pva-hasrec' : ''), role: 'group', 'aria-label': 'Area model for ' + fmt(cfg.a) + ' divided by ' + fmt(b) });
    var takes = el('div', { 'class': 'pva-takes', role: 'group', 'aria-label': 'Take groups of ' + fmt(b) }), main = el('div', { 'class': 'pva-main' }), rect = el('div', { 'class': 'pva-rect' }), rec = cfg.record ? el('div', { 'class': 'pva-recbox' }) : null;
    var strip = cfg.strip === false ? null : el('div', { 'class': 'pva-strip', 'aria-live': 'polite' }), btns = el('div', { 'class': 'pva-btns' });
    main.appendChild(rect); if (rec) main.appendChild(rec);
    [takes, main, strip, btns].forEach(function (n) { if (n) root.appendChild(n); });
    takes.appendChild(el('span', { 'class': 'pva-cutlab', text: 'Take' }));
    var tb = divPlaces(cfg).map(function (k) {
      var g = Math.pow(10, k), bn = el('button', { type: 'button', 'class': 'pva-take', 'aria-label': 'Take ' + fmt(g) + ' group' + (g > 1 ? 's' : '') + ' of ' + fmt(b) + ', that is ' + fmt(g * b), onclick: function () { take(k); } }, [el('b', { text: '+' + fmt(g) }), el('small', { text: g > 1 ? 'groups' : 'group' })]);
      bn._k = k; takes.appendChild(bn); return bn;
    });
    var B = {};
    if (total === 'toggle') B.peek = el('button', { type: 'button', 'class': 'pva-btn pva-peek', text: '👀 Show the answer', onclick: function () { if (locked) return; shown = !shown; if (shown) { peeks++; log.push({ a: 'peek', ms: Date.now() - t0 }); } paint(); } });
    B.undo = el('button', { type: 'button', 'class': 'pva-btn pva-undo', text: '↶ Undo', onclick: function () { if (locked || !stack.length) return; var k = stack.pop(); C[k]--; log.push({ a: 'undo', k: k, ms: Date.now() - t0 }); changed(); } });
    B.reset = el('button', { type: 'button', 'class': 'pva-btn pva-reset', text: '↺ Start again', onclick: function () { if (locked) return; C = start(); stack = []; log.push({ a: 'reset', ms: Date.now() - t0 }); changed(); } });
    Object.keys(B).forEach(function (k) { btns.appendChild(B[k]); });
    function take(k) {
      if (locked) return; var st = divSnap(cfg, C); if (Math.pow(10, k) * b > st.rem) return;
      C[k]++; stack.push(k); log.push({ a: 'take', k: k, ms: Date.now() - t0 }); if (log.length > 300) log.shift(); changed();
    }
    function get() { return divSnap(cfg, C, peeks, log); }
    function changed() { paint(); var st = get(); subs.forEach(function (fn) { fn(st); }); }
    function paint() {
      var st = divSnap(cfg, C), show = shown || locked;
      rect.innerHTML = divSVG(st, { cells: cells }).svg;
      if (rec) rec.innerHTML = divRecordHTML(st, show);
      if (strip) { var l = divStrip(st, cells, show); strip.innerHTML = ''; strip.appendChild(el('span', { 'class': 'pva-l1', text: l[0] })); if (l[1]) strip.appendChild(el('span', { 'class': 'pva-l2', text: l[1] })); }
      tb.forEach(function (bn) { bn.disabled = locked || Math.pow(10, bn._k) * b > st.rem; });
      B.undo.disabled = locked || !stack.length; B.reset.disabled = locked; if (B.peek) { B.peek.disabled = locked || !st.done; B.peek.textContent = shown ? '🙈 Hide the answer' : '👀 Show the answer'; }
      takes.hidden = locked; btns.hidden = locked; root.classList.toggle('pva-locked', locked);
    }
    paint();
    return {
      node: root, get: get, onChange: function (fn) { subs.push(fn); },
      set: function (ex) { C = divCounts(cfg, ex || {}, start()); stack = []; [3, 2, 1, 0].forEach(function (k) { for (var i = 0; i < C[k]; i++) stack.push(k); }); log.push({ a: 'set', ms: Date.now() - t0 }); changed(); },
      lock: function () { locked = true; shown = true; paint(); },
      showNumbers: function () { shown = true; paint(); }
    };
  }

  T.pvarea = function (cfg) {
    cfg = cfg || {};
    if (cfg.mode === 'divide') return divTool(cfg);
    if (cfg.still) { var sn = el('div', { html: stillHTML(cfg) }).firstChild; return { node: sn, get: function () { return state(cfg, {}); }, set: function () { }, lock: function () { }, onChange: function () { } }; }
    var allow = allowOf(cfg), cells = cfg.cells === 'facts' || cfg.cells === 'none' ? cfg.cells : 'live', total = cfg.total === 'hide' || cfg.total === 'toggle' ? cfg.total : 'live';
    var M = fresh(cfg), locked = false, subs = [], log = [], t0 = Date.now(), peeks = 0, shown = total === 'live', geo = null;
    var root = el('div', { 'class': 'pva' + (cfg.record ? ' pva-hasrec' : ''), role: 'group', 'aria-label': 'Area model for ' + fmt(cfg.a) + ' times ' + fmt(cfg.b) });
    var cutters = el('div', { 'class': 'pva-cutters' }), main = el('div', { 'class': 'pva-main' }), rect = el('div', { 'class': 'pva-rect' }), rec = cfg.record ? el('div', { 'class': 'pva-recbox' }) : null;
    var strip = cfg.strip === false ? null : el('div', { 'class': 'pva-strip', 'aria-live': 'polite' }), btns = el('div', { 'class': 'pva-btns' });
    main.appendChild(rect); if (rec) main.appendChild(rec);
    [cutters, main, strip, btns].forEach(function (n) { if (n) root.appendChild(n); });
    var cutBtns = { a: [], b: [] };
    ['a', 'b'].forEach(function (f) {
      if (!allow[f]) return;
      var n = +cfg[f], s = String(n), g = el('div', { 'class': 'pva-cut pva-cut-' + f, role: 'group', 'aria-label': 'Split ' + fmt(n) });
      g.appendChild(el('span', { 'class': 'pva-cutlab', text: f === 'a' ? 'Top' : 'Side' }));
      for (var i = 0; i < s.length; i++) {
        g.appendChild(el('span', { 'class': 'pva-dig', text: s[i] }));
        if (i < s.length - 1) (function (k) {
          var bn = el('button', { type: 'button', 'class': 'pva-scis', 'aria-pressed': 'false', onclick: function () { toggle(f, k, 'tap'); } }, [el('span', { 'aria-hidden': 'true', text: '✂' })]);
          bn._k = k; cutBtns[f].push(bn); g.appendChild(bn);
        })(s.length - 1 - i);
      }
      cutters.appendChild(g);
    });
    if (!cutters.children.length) cutters.hidden = true;
    var B = {};
    if (total === 'toggle') B.peek = el('button', { type: 'button', 'class': 'pva-btn pva-peek', text: '👀 Show the total', onclick: function () { if (locked) return; shown = !shown; if (shown) { peeks++; log.push({ a: 'peek', ms: Date.now() - t0 }); } paint(); } });
    B.reset = el('button', { type: 'button', 'class': 'pva-btn pva-reset', text: '↺ Start again', onclick: function () { if (locked) return; M = fresh(cfg); log.push({ a: 'reset', ms: Date.now() - t0 }); changed(); } });
    Object.keys(B).forEach(function (k) { btns.appendChild(B[k]); });

    function name(f, k) { var n = +cfg[f]; return fmt(n) + ' between the ' + ['ones', 'tens', 'hundreds', 'thousands'][k] + ' and the ' + ['ones', 'tens', 'hundreds', 'thousands'][k - 1]; }
    function toggle(f, k, how) {
      if (locked || !allow[f]) return;
      var key = f === 'a' ? 'ca' : 'cb', i = M[key].indexOf(k), on = i < 0;
      if (on) M[key].push(k); else M[key].splice(i, 1);
      log.push({ a: on ? 'cut' : 'join', f: f, k: k, how: how, ms: Date.now() - t0 }); if (log.length > 300) log.shift();
      changed();
    }
    // drag a cut across the rectangle: vertical for the top factor, horizontal for the side factor
    var drag = null;
    function svgPt(e) { var svg = rect.querySelector('svg'); if (!svg || !geo) return null; var r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) * geo.W / r.width, y: (e.clientY - r.top) * geo.H / r.height }; }
    rect.addEventListener('pointerdown', function (e) { if (locked) return; var p = svgPt(e); if (p) { drag = p; try { rect.setPointerCapture(e.pointerId); } catch (x) { } } });
    rect.addEventListener('pointerup', function (e) {
      if (!drag || locked) { drag = null; return; } var p = svgPt(e), d0 = drag; drag = null; if (!p) return;
      var dx = p.x - d0.x, dy = p.y - d0.y, f = Math.abs(dy) > Math.abs(dx) ? 'a' : 'b';
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24 || !allow[f]) return;
      var at = f === 'a' ? (p.x + d0.x) / 2 : (p.y + d0.y) / 2, k = nearest(f, at); if (k) toggle(f, k, 'drag');
    });
    rect.addEventListener('pointercancel', function () { drag = null; });
    // the cut (place k) whose boundary would sit nearest to this point
    function nearest(f, at) {
      var n = +cfg[f], key = f === 'a' ? 'ca' : 'cb', best = null, bd = Infinity;
      for (var k = 1; k < len(n); k++) {
        var cuts = M[key].indexOf(k) >= 0 ? M[key] : M[key].concat([k]), st = snapshot(f === 'a' ? { ca: cuts, cb: M.cb } : { ca: M.ca, cb: cuts }, cfg), g = rectSVG(st, { cells: cells });
        var parts = f === 'a' ? st.aParts : st.bParts, j = parts.filter(function (v) { return v >= Math.pow(10, k); }).length, pos = (f === 'a' ? g.xs : g.ys)[j];
        if (pos != null && Math.abs(pos - at) < bd) { bd = Math.abs(pos - at); best = k; }
      }
      return best;
    }
    function get() { return snapshot(M, cfg, peeks, log); }
    function changed() { paint(); var st = get(); subs.forEach(function (fn) { fn(st); }); }
    function paint() {
      var st = snapshot(M, cfg), g = rectSVG(st, { cells: cells, totalShown: shown || locked }); geo = g;
      rect.innerHTML = g.svg;
      if (rec) rec.innerHTML = recordHTML(st, shown || locked);
      if (strip) { var l = stripLines(st, cells, shown); strip.innerHTML = ''; strip.appendChild(el('span', { 'class': 'pva-l1', text: l[0] })); if (l[1]) strip.appendChild(el('span', { 'class': 'pva-l2', text: l[1] })); }
      ['a', 'b'].forEach(function (f) { var key = f === 'a' ? 'ca' : 'cb'; cutBtns[f].forEach(function (bn) { var on = M[key].indexOf(bn._k) >= 0; bn.setAttribute('aria-pressed', on ? 'true' : 'false'); bn.setAttribute('aria-label', (on ? 'Join ' : 'Split ') + name(f, bn._k)); bn.classList.toggle('on', on); bn.disabled = locked; }); });
      Object.keys(B).forEach(function (k) { B[k].disabled = locked; });
      if (B.peek) B.peek.textContent = shown ? '🙈 Hide the total' : '👀 Show the total';
      btns.hidden = locked; root.classList.toggle('pva-locked', locked);
    }
    paint();
    return {
      node: root, get: get, onChange: function (fn) { subs.push(fn); },
      set: function (ex) { M = fresh(cfg); apply(M, cfg, ex || {}); log.push({ a: 'set', ms: Date.now() - t0 }); changed(); },
      lock: function () { locked = true; shown = true; paint(); },
      showNumbers: function () { shown = true; paint(); }
    };
  };
  T.pvarea.state = state;
  T.pvarea.parts = function (n) { return partsOf(n, fullCuts(n)); };
  T.pvarea.fmt = fmt;
})();
