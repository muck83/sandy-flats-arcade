/* Two-colour counters with zero pairs, and a linked number line with arrows (Grade 7 integers, 7.NS.1).
   G23Tools.counters(cfg) -> { node, get(), set(example), lock(), onChange(fn) }
   A yellow counter is +1 and a red counter is −1; one of each is a zero pair, worth 0. On the mat the counters stand in
   columns (yellow above red), so every zero pair is one column and is ringed. Every action writes a term on the equation
   strip under the mat, so the model and the symbols change together:
     put in yellow → "+ 3"   put in red → "+ (−3)"   take away yellow → "− 3"   take away red → "− (−3)"
     add zero pairs → "+ 0" (the value does not change)   remove zero pairs → no term (the value does not change)
   Taking away counters that are not on the mat is refused with a note that names the fix: add zero pairs first. That
   is the explicit move for 2 − 5 or 3 − (−2) (the chip model's breaking point, named openly).
   cfg: { pos, neg: counters on the mat at the start (default 0, 0)
          allow: { pos, neg, takePos, takeNeg, pair, cancel } which buttons are offered (default all of them)
          line: { lo, hi } draws a horizontal number line under the mat with one arrow per action, tip to tail from 0
            (the start value is the first arrow). The arrows follow the counters: taking away red moves right.
          mat: false and line: { lo, hi } is the arrows-only tool: buttons step the current arrow left or right
            (a change of direction starts a new arrow; "New arrow" starts one on purpose), and the strip writes
            the arrows as a sum (−3 + 5). Arrows stay inside lo..hi.
          readout: 'live' (default: the strip ends "= value") | 'hidden' (it ends "= ?") | 'toggle' (a button shows the
            value; each look is counted in peeks)
          strip: false hides the equation strip. max: counters of one colour allowed on the mat (default 20).
          still: a picture, no controls; for a still picture the extra options are
            cross: { pos, neg } (the last counters drawn faded and crossed out: taken away),
            ring: false (no rings round the zero pairs), arrows: [moves] (the arrows to draw, default from the actions),
            hideEnd: true (the line's landing point is "?"), points: [{ v, lab }] (marked points on the line),
            eq: 'text' (a caption strip) }
   get() -> { pos, neg, value, pairs (zero pairs on the mat now), added: { pos, neg }, taken: { pos, neg }, pairsAdded,
              cancelled (zero pairs removed), arrows (arrows mode), moves (the arrows drawn: signed changes, start first),
              expr (the strip's left side), peeks, log }
   set(example) replays an example on the start state: { acts: [['pair', 2], ['takeNeg', 2]] } (each [action, times];
     actions pos, neg, takePos, takeNeg, pair, cancel, right, left, arrow), or { pos, neg } puts counters straight on
     the mat. G23Tools.counters.state(cfg, example) is the same state get() reports after set(example), with no DOM
     (g23/tools/validate.js loads it).
   G23Fig.counters(cfg): the still picture as an HTML string (SVG): no buttons, never a value unless cfg.eq says it.
   log entries: { a: action, ok, v (value after), ms }. */
(function () {
  'use strict';
  var MINUS = '−';
  function fmt(n) { return n < 0 ? MINUS + Math.abs(n) : String(n); }
  function par(n) { return n < 0 ? '(' + fmt(n) + ')' : String(n); }
  var ALL = { pos: true, neg: true, takePos: true, takeNeg: true, pair: true, cancel: true };

  /* ================= the pure model ================= */
  function fresh(cfg) {
    cfg = cfg || {};
    return { pos: +cfg.pos || 0, neg: +cfg.neg || 0, start: (+cfg.pos || 0) - (+cfg.neg || 0), arrows: [], seal: false, groups: [], added: { pos: 0, neg: 0 }, taken: { pos: 0, neg: 0 }, pairsAdded: 0, cancelled: 0 };
  }
  function lineOf(cfg) { return cfg && cfg.line ? { lo: +cfg.line.lo, hi: +cfg.line.hi } : null; }
  function group(M, k) { var g = M.groups[M.groups.length - 1]; if (g && g.k === k && !M.seal) g.n++; else M.groups.push({ k: k, n: 1 }); M.seal = false; }
  // one unit of an action; returns '' when done, or a note saying why it cannot be done
  function apply(M, cfg, a) {
    var max = +cfg.max || 20, L = lineOf(cfg);
    if (a === 'pos' || a === 'neg') { if (M[a] >= max) return 'The mat is full.'; M[a]++; M.added[a]++; group(M, a); return ''; }
    if (a === 'takePos' || a === 'takeNeg') {
      var s = a === 'takePos' ? 'pos' : 'neg';
      if (!M[s]) return 'There are no ' + (s === 'pos' ? 'yellow (+1)' : 'red (−1)') + ' counters to take away. Add a zero pair first: it is worth 0, so the value stays the same.';
      M[s]--; M.taken[s]++; group(M, a); return '';
    }
    if (a === 'pair') { if (M.pos >= max || M.neg >= max) return 'The mat is full.'; M.pos++; M.neg++; M.pairsAdded++; group(M, 'pair'); return ''; }
    if (a === 'cancel') { var p = Math.min(M.pos, M.neg); if (!p) return 'There are no zero pairs on the mat.'; M.pos -= p; M.neg -= p; M.cancelled += p; M.seal = true; return ''; }
    if (a === 'right' || a === 'left') {
      var d = a === 'right' ? 1 : -1, sum = M.arrows.reduce(function (s, x) { return s + x; }, 0);
      if (L && (sum + d > L.hi || sum + d < L.lo)) return 'That would go off the number line.';
      var last = M.arrows.length - 1;
      if (last >= 0 && !M.seal && M.arrows[last] * d > 0) M.arrows[last] += d; else M.arrows.push(d);
      M.seal = false; return '';
    }
    if (a === 'arrow') { M.seal = true; return ''; }
    if (a === 'undo') { M.arrows.pop(); M.seal = false; return ''; }
    return 'Unknown action.';
  }
  var SIGNED = { pos: 1, neg: -1, takePos: -1, takeNeg: 1, pair: 0 };
  function snapshot(M, cfg, peeks, log) {
    var arrowsMode = cfg && cfg.mat === false, value, moves, expr;
    if (arrowsMode) {
      moves = M.arrows.slice(); value = moves.reduce(function (s, x) { return s + x; }, 0);
      expr = moves.map(function (x, i) { return i ? '+ ' + par(x) : fmt(x); }).join(' ');
    } else {
      value = M.pos - M.neg;
      moves = (M.start ? [M.start] : []).concat(M.groups.filter(function (g) { return g.k !== 'pair'; }).map(function (g) { return SIGNED[g.k] * g.n; }));
      var t = (+cfg.pos || 0) || (+cfg.neg || 0) ? [fmt(M.start)] : [];
      M.groups.forEach(function (g) {
        var first = !t.length;
        if (g.k === 'pos') t.push(first ? String(g.n) : '+ ' + g.n);
        else if (g.k === 'neg') t.push(first ? fmt(-g.n) : '+ (' + fmt(-g.n) + ')');
        else if (g.k === 'takePos') t.push('− ' + g.n);
        else if (g.k === 'takeNeg') t.push('− (' + fmt(-g.n) + ')');
        else if (g.k === 'pair') t.push(first ? '0' : '+ 0');
      });
      expr = t.join(' ');
    }
    return { pos: M.pos, neg: M.neg, value: value, pairs: Math.min(M.pos, M.neg), added: { pos: M.added.pos, neg: M.added.neg }, taken: { pos: M.taken.pos, neg: M.taken.neg }, pairsAdded: M.pairsAdded, cancelled: M.cancelled, arrows: M.arrows.slice(), moves: moves, expr: expr, peeks: peeks || 0, log: (log || []).slice() };
  }
  function replay(cfg, ex) {
    var M = fresh(cfg); ex = ex || {};
    (ex.acts || []).forEach(function (x) { var a = Array.isArray(x) ? x[0] : x, n = Array.isArray(x) && x[1] != null ? x[1] : 1; for (var i = 0; i < n; i++) apply(M, cfg || {}, a); });
    if (ex.pos != null) M.pos = +ex.pos; if (ex.neg != null) M.neg = +ex.neg;
    if (ex.arrows) M.arrows = ex.arrows.slice();
    return M;
  }
  function state(cfg, ex) { cfg = cfg || {}; return snapshot(replay(cfg, ex), cfg, 0, []); }

  /* ================= pictures (SVG strings, shared by the tool and the still figure) ================= */
  var CW = 34, ROWH = 34;
  function chip(x, y, s, o) {
    var p = s > 0, cls = 'cn-c ' + (p ? 'cn-p' : 'cn-n') + (o.crossed ? ' cn-x' : '') + (o.going ? ' cn-going' : '');
    var g = '<g class="' + cls + '"' + (o.tap ? ' data-s="' + (p ? 'pos' : 'neg') + '"' : '') + '><circle cx="' + x + '" cy="' + y + '" r="14" fill="' + (p ? '#F4C430' : '#D64541') + '" stroke="' + (p ? '#9A7400' : '#8E2B28') + '" stroke-width="2"/>';
    g += '<text x="' + x + '" y="' + (y + 7) + '" text-anchor="middle" font-size="22" font-weight="900" fill="' + (p ? '#3B2F00' : '#fff') + '">' + (p ? '+' : MINUS) + '</text>';
    if (o.crossed) g += '<line x1="' + (x - 13) + '" y1="' + (y + 13) + '" x2="' + (x + 13) + '" y2="' + (y - 13) + '" stroke="#1F2A37" stroke-width="3"/>';
    return g + '</g>';
  }
  // the mat: columns of yellow over red; o.cross = { pos, neg } crossed-out extras drawn after the live ones
  function matSVG(pos, neg, o) {
    o = o || {}; var cx = o.cross || {}, P = pos + (cx.pos || 0), N = neg + (cx.neg || 0), bands = Math.max(1, Math.ceil(Math.max(P, N) / 10));
    var W = 10 * CW + 20, H = bands * (2 * ROWH + 10) + 8, pairs = Math.min(pos, neg), s = '';
    function X(i) { return 10 + CW / 2 + (i % 10) * CW; }
    function Y(i, sg) { var b = Math.floor(i / 10); return 6 + b * (2 * ROWH + 10) + (sg > 0 ? ROWH / 2 + 2 : ROWH * 1.5 + 2); }
    if (o.ring !== false) for (var r = 0; r < pairs; r++) s += '<rect class="cn-ring' + (o.going ? ' cn-going' : '') + '" x="' + (X(r) - 16) + '" y="' + (Y(r, 1) - 16) + '" width="32" height="' + (ROWH + 32) + '" rx="16" fill="#E7F4EC" stroke="#398266" stroke-width="2" stroke-dasharray="5 3"/>';
    for (var i = 0; i < P; i++) s += chip(X(i), Y(i, 1), 1, { crossed: i >= pos, going: o.going && i < pairs, tap: o.tap });
    for (var j = 0; j < N; j++) s += chip(X(j), Y(j, -1), -1, { crossed: j >= neg, going: o.going && j < pairs, tap: o.tap });
    if (!P && !N) s += '<text x="' + W / 2 + '" y="' + (H / 2 + 6) + '" text-anchor="middle" font-size="16" fill="#7A8491">' + (o.empty || 'Empty mat') + '</text>';
    return '<svg class="cn-matsvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + pos + ' yellow counters and ' + neg + ' red counters' + (pairs && o.ring !== false ? ', ' + pairs + ' zero pairs ringed' : '') + '">' + s + '</svg>';
  }
  // a horizontal number line with arrows tip to tail from 0; o.hideEnd: the landing is "?"; o.points: marked points
  function lineSVG(lo, hi, moves, o) {
    o = o || {}; moves = (moves || []).filter(function (m) { return m; });
    var W = 560, pad = 26, rows = Math.max(1, Math.min(5, moves.length)), base = 26 + rows * 22 + 6, H = base + 34;
    function X(v) { return pad + (v - lo) / (hi - lo) * (W - 2 * pad); }
    var end = moves.reduce(function (a, m) { return a + m; }, 0);
    var range = hi - lo, lab = range <= 14 ? 1 : range <= 28 ? 2 : range <= 70 ? 5 : 10, tick = range <= 40 ? 1 : range <= 100 ? 5 : 10, s = '';
    s += '<line x1="6" y1="' + base + '" x2="' + (W - 6) + '" y2="' + base + '" stroke="#4A5563" stroke-width="2.5"/>';
    s += '<path d="M' + (W - 4) + ' ' + base + ' l-9 -5 v10 z M4 ' + base + ' l9 -5 v10 z" fill="#4A5563"/>';
    for (var v = Math.ceil(lo / tick) * tick; v <= hi; v += tick) {
      var big = v % lab === 0, zero = v === 0;
      s += '<line x1="' + X(v) + '" y1="' + (base - (zero ? 10 : big ? 7 : 4)) + '" x2="' + X(v) + '" y2="' + (base + (zero ? 10 : big ? 7 : 4)) + '" stroke="#4A5563" stroke-width="' + (zero ? 3 : 1.6) + '"/>';
      if (big && !(o.hideEnd && moves.length && v === end)) s += '<text x="' + X(v) + '" y="' + (base + 27) + '" text-anchor="middle" font-size="' + (zero ? 19 : 17) + '" font-weight="' + (zero ? 900 : 700) + '" fill="#1F2A37">' + fmt(v) + '</text>';
    }
    var at = 0;
    moves.forEach(function (m, i) {
      var y = base - 16 - (i % rows) * 22, x1 = X(at), x2 = X(at + m), col = m > 0 ? '#2E6DA4' : '#B03A2E', dir = m > 0 ? 1 : -1;
      s += '<line x1="' + x1 + '" y1="' + y + '" x2="' + (x2 - dir * 8) + '" y2="' + y + '" stroke="' + col + '" stroke-width="4" stroke-linecap="round"/>';
      s += '<path d="M' + x2 + ' ' + y + ' l' + (-dir * 11) + ' -7 v14 z" fill="' + col + '"/>';
      if (o.labels !== false) s += '<text x="' + (x1 + x2) / 2 + '" y="' + (y - 6) + '" text-anchor="middle" font-size="17" font-weight="900" fill="' + col + '">' + (m > 0 ? '+' + m : fmt(m)) + '</text>';
      s += '<line x1="' + x2 + '" y1="' + y + '" x2="' + x2 + '" y2="' + base + '" stroke="' + col + '" stroke-width="1" stroke-dasharray="2 3" opacity=".6"/>';
      at += m;
    });
    // a point's label goes up a row when it would run into the label of the point just left of it (−15 and −14)
    var prevR = -1e9, prevUp = false;
    (o.points || []).slice().sort(function (a, b) { return a.v - b.v; }).forEach(function (p) {
      var t = p.lab != null ? String(p.lab) : fmt(p.v), w = 9.6 * t.length, x = X(p.v), up = x - w / 2 < prevR + 3 && !prevUp;
      if (!up) prevR = x + w / 2; prevUp = up;
      s += '<circle cx="' + x + '" cy="' + base + '" r="7" fill="#1D4E80"/><text x="' + x + '" y="' + (base - 14 - (up ? 18 : 0)) + '" text-anchor="middle" font-size="16" font-weight="900" fill="#1D4E80">' + t + '</text>';
    });
    if (moves.length) {
      s += '<circle cx="' + X(0) + '" cy="' + base + '" r="5" fill="#4A5563"/>';
      s += '<circle cx="' + X(at) + '" cy="' + base + '" r="7" fill="' + (o.hideEnd ? '#fff' : '#1D4E80') + '" stroke="#1D4E80" stroke-width="3"/>';
      if (o.hideEnd) s += '<text x="' + X(at) + '" y="' + (base + 27) + '" text-anchor="middle" font-size="17" font-weight="900" fill="#B03A2E" class="cn-q">?</text>';
    }
    return '<svg class="cn-linesvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Number line from ' + fmt(lo) + ' to ' + fmt(hi) + (moves.length ? ' with arrows ' + moves.map(function (m) { return m > 0 ? '+' + m : fmt(m); }).join(', ') : '') + '">' + s + '</svg>';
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
    var arrowsMode = cfg.mat === false, M = replay(cfg, { acts: cfg.acts }), st = snapshot(M, cfg), L = lineOf(cfg), h = '<div class="cn cn-still">';
    if (!arrowsMode) h += '<div class="cn-mat">' + matSVG(st.pos, st.neg, { cross: cfg.cross, ring: cfg.ring }) + '</div>';
    if (L) h += '<div class="cn-line">' + lineSVG(L.lo, L.hi, cfg.arrows || st.moves, { hideEnd: cfg.hideEnd, points: cfg.points, labels: cfg.labels }) + '</div>';
    if (cfg.eq) h += '<div class="cn-strip">' + cfg.eq + '</div>';
    return h + '</div>';
  }
  F.counters = function (cfg) { return stillHTML(cfg || {}); };

  T.counters = function (cfg) {
    cfg = cfg || {};
    if (cfg.still) { var sn = el('div', { html: stillHTML(cfg) }).firstChild; return { node: sn, get: function () { return state(cfg, {}); }, set: function () { }, lock: function () { }, onChange: function () { } }; }
    var arrowsMode = cfg.mat === false, L = lineOf(cfg), allow = cfg.allow || ALL, readout = cfg.readout === 'hidden' || cfg.readout === 'toggle' ? cfg.readout : 'live';
    var M = fresh(cfg), locked = false, subs = [], log = [], t0 = Date.now(), peeks = 0, shown = readout === 'live', note = '', going = false;
    var root = el('div', { 'class': 'cn' + (arrowsMode ? ' cn-arrows' : ''), role: 'group', 'aria-label': arrowsMode ? 'Number line arrows' : 'Counters mat' });
    var mat = arrowsMode ? null : el('div', { 'class': 'cn-mat' }), line = L ? el('div', { 'class': 'cn-line' }) : null;
    var strip = cfg.strip === false ? null : el('div', { 'class': 'cn-strip', 'aria-live': 'polite' });
    var btns = el('div', { 'class': 'cn-btns' }), noteEl = el('div', { 'class': 'cn-note', 'aria-live': 'polite' });
    [mat, line, strip, btns, noteEl].forEach(function (n) { if (n) root.appendChild(n); });
    function ico(s) { return el('span', { 'class': 'cn-ico ' + (s > 0 ? 'cn-ip' : 'cn-in'), 'aria-hidden': 'true', text: s > 0 ? '+' : MINUS }); }
    function b(cls, kids, a, aria) { return el('button', { type: 'button', 'class': 'cn-btn ' + cls, 'aria-label': aria, onclick: function () { act(a); } }, kids); }
    var B = {};
    if (arrowsMode) {
      B.left = b('cn-l', ['◀ Left 1'], 'left', 'Arrow one step left'); B.right = b('cn-r', ['Right 1 ▶'], 'right', 'Arrow one step right');
      B.arrow = b('cn-new', ['New arrow'], 'arrow', 'Start a new arrow'); B.undo = b('cn-undo', ['↶ Undo arrow'], 'undo', 'Remove the last arrow');
    } else {
      if (allow.pos) B.pos = b('cn-add', ['Put in ', ico(1)], 'pos', 'Put in a yellow counter, plus 1');
      if (allow.neg) B.neg = b('cn-add', ['Put in ', ico(-1)], 'neg', 'Put in a red counter, minus 1');
      if (allow.pair) B.pair = b('cn-pair', ['Add a zero pair ', ico(1), ico(-1)], 'pair', 'Add a zero pair: one yellow and one red');
      if (allow.takePos) B.takePos = b('cn-take', ['Take away ', ico(1)], 'takePos', 'Take away a yellow counter');
      if (allow.takeNeg) B.takeNeg = b('cn-take', ['Take away ', ico(-1)], 'takeNeg', 'Take away a red counter');
      if (allow.cancel) B.cancel = b('cn-cancel', ['Remove zero pairs'], 'cancel', 'Remove all the zero pairs');
    }
    if (readout === 'toggle') B.peek = el('button', { type: 'button', 'class': 'cn-btn cn-peek', text: '👀 Show the value', onclick: function () { if (locked) return; shown = !shown; if (shown) { peeks++; log.push({ a: 'peek', ms: Date.now() - t0 }); } paint(); } });
    B.reset = el('button', { type: 'button', 'class': 'cn-btn cn-reset', text: '↺ Start again', onclick: function () { if (locked) return; M = fresh(cfg); note = ''; log.push({ a: 'reset', ms: Date.now() - t0 }); changed(); } });
    Object.keys(B).forEach(function (k) { btns.appendChild(B[k]); });
    if (mat) mat.addEventListener('click', function (e) {
      var g = e.target.closest && e.target.closest('[data-s]'); if (!g || locked) return;
      var a = g.getAttribute('data-s') === 'pos' ? 'takePos' : 'takeNeg'; if (allow[a]) act(a);
    });

    function act(a) {
      if (locked || going) return;
      if (a === 'cancel' && Math.min(M.pos, M.neg) > 0 && !reduced()) { // let the pairs fade before they go
        going = true; paint(); setTimeout(function () { going = false; run(a); }, 420); return;
      }
      run(a);
    }
    function run(a) { note = apply(M, cfg, a); var st = snapshot(M, cfg); log.push({ a: a, ok: !note, v: st.value, ms: Date.now() - t0 }); if (log.length > 300) log.shift(); changed(); }
    function reduced() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
    function get() { return snapshot(M, cfg, peeks, log); }
    function changed() { paint(); var st = get(); subs.forEach(function (f) { f(st); }); }
    function paint() {
      var st = snapshot(M, cfg);
      if (mat) mat.innerHTML = matSVG(M.pos, M.neg, { going: going, tap: !locked && (allow.takePos || allow.takeNeg), empty: 'Empty mat: worth 0' });
      if (line) line.innerHTML = lineSVG(L.lo, L.hi, st.moves, { hideEnd: !shown });
      if (strip) {
        var left = arrowsMode ? st.expr || 'No arrows yet' : M.groups.length ? st.expr : 'The mat is worth';
        strip.innerHTML = '';
        strip.appendChild(el('span', { 'class': 'cn-expr', text: left }));
        strip.appendChild(el('span', { 'class': 'cn-eqv', text: (arrowsMode || M.groups.length ? ' = ' : ' ') + (shown ? fmt(st.value) : '?') }));
        if (!arrowsMode && st.pairs) strip.appendChild(el('small', { 'class': 'cn-pairs', text: st.pairs + (st.pairs === 1 ? ' zero pair' : ' zero pairs') + ' on the mat' }));
      }
      noteEl.textContent = note; noteEl.hidden = !note;
      Object.keys(B).forEach(function (k) { B[k].disabled = locked; });
      if (B.cancel) B.cancel.disabled = locked || !st.pairs;
      if (B.takePos) B.takePos.classList.toggle('cn-empty', !M.pos);
      if (B.takeNeg) B.takeNeg.classList.toggle('cn-empty', !M.neg);
      if (B.undo) B.undo.disabled = locked || !M.arrows.length;
      if (B.peek) B.peek.textContent = shown ? '🙈 Hide the value' : '👀 Show the value';
      btns.hidden = locked;
      root.classList.toggle('cn-locked', locked);
    }
    paint();
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (ex) { M = replay(cfg, ex || {}); note = ''; log.push({ a: 'set', ms: Date.now() - t0 }); changed(); },
      lock: function () { locked = true; shown = true; paint(); },
      showNumbers: function () { shown = true; paint(); }
    };
  };
  T.counters.state = state;
  T.counters.svg = { mat: matSVG, line: lineSVG, fmt: fmt };
})();
