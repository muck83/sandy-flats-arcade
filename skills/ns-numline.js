/* Skill: Rational numbers on the number line and opposites (ns-numline).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a number-line manipulative (draggable
   points that snap to the ticks, a reflection across 0 that shows the opposite, and a zoom between two integers for
   tenths), guided practice in decide / do steps, then On your own. Problems are generated fresh each time; every value
   is computed from the scale and then checked a second, independent way (by counting tick positions, or with whole-
   number arithmetic on the scale). */
(function () {
  'use strict';
  var ID = 'ns-numline', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  function EQ(h) { return '<div class="eqln">' + h + '</div>'; }
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  function rnd(v) { return Math.round(v * 1e9) / 1e9; }
  // a value as a fraction [n, d] in lowest terms (d up to 60)
  function asFrac(v) { for (var d = 1; d <= 60; d++) { var n = v * d; if (Math.abs(n - Math.round(n)) < 1e-7) { var g = gcd(Math.round(n), d); return [Math.round(n) / g, d / g]; } } return null; }
  function terminates(d) { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; }
  // textbook text for a value: −3, −2.5, or a stacked fraction (−5/3) when the decimal would repeat
  function txt(v, mode) {
    var f = asFrac(v), s = v < 0 ? '−' : '';
    if (!f || f[1] === 1) return s + Math.abs(Math.round(v));
    if (mode !== 'frac' && terminates(f[1])) return s + String(Math.abs(rnd(v)));
    return s + frac(Math.abs(f[0]), f[1]);
  }
  function both(v) {   // −2.5 = −5/2, or just −5/3
    var f = asFrac(v); if (!f || f[1] === 1) return txt(v);
    return terminates(f[1]) ? txt(v) + ' = ' + txt(v, 'frac') : txt(v, 'frac');
  }
  function par(v) { return v < 0 ? '(' + txt(v) + ')' : txt(v); }
  function shuffle(arr, R) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(right, wrongs, R) {
    var items = [{ t: right, say: null }].concat(wrongs), sh = shuffle(items, R), traps = [];
    sh.forEach(function (it, i) { if (it.say) traps.push({ choice: i, say: it.say }); });
    return { choices: sh.map(function (it) { return it.t; }), ans: sh.indexOf(items[0]), trap: traps };
  }

  /* ---------------- styles (once) ---------------- */
  function css() {
    if (document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.nl-manip{margin:10px 0;max-width:640px}',
      '.nl-svg{width:100%;height:auto;display:block;background:var(--paper,#F7F3E3);border-radius:12px;touch-action:none}',
      '.nl-ax{stroke:#1B1A22;stroke-width:2.5}',
      '.nl-arr{fill:#1B1A22}',
      '.nl-tk{stroke:#1B1A22;stroke-width:1.5}.nl-tk.big{stroke-width:2.5}',
      '.nl-tl{font:600 15px var(--mono,monospace);fill:#2A2638;text-anchor:middle}',
      '.nl-fb{stroke:#2A2638;stroke-width:1.4}',
      '.nl-zero{stroke:#7A7290;stroke-width:1.5;stroke-dasharray:4 4}',
      '.nl-pt{fill:#C0392B;stroke:#1B1A22;stroke-width:2}',
      '.nl-pt.drag{fill:#FFC94A;cursor:grab}',
      '.nl-pt.drag:focus{outline:none;stroke:#C0392B;stroke-width:4}',
      '.nl-pl{font:italic 700 18px "STIX Two Text",serif;fill:#1B1A22;text-anchor:middle}',
      '.nl-ghost{fill:#FFFFFF;stroke:#2A62B8;stroke-width:2.5;stroke-dasharray:3 2}',
      '.nl-gl{font:italic 700 18px "STIX Two Text",serif;fill:#2A62B8;text-anchor:middle}',
      '.nl-arc{fill:none;stroke:#2A62B8;stroke-width:2;stroke-dasharray:6 4}',
      '.nl-read{font-size:15px;margin-top:6px;min-height:1.4em}',
      '.nl-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
      '.nl-tip{font-size:13px;color:var(--muted);margin-top:4px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: a number line ----------------
     cfg: { lo, hi (the view), step (tick value), labels (values to label; default every integer), lab ('frac' labels
            non-integers as fractions, 'dec' as decimals), pts: [{ v, lab, drag }], oppBtn (Show opposite and Reflect
            buttons), opp (start with the opposite showing), zoom (Zoom in between two integers), zstep (tick value when
            zoomed, default 0.1), still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', W = 600, H = 132, AY = 72, X0 = 34, X1 = 566;
    var still = !!cfg.still, locked = still, pts = (cfg.pts || []).map(function (p) { return { v: p.v, lab: p.lab || '', drag: !!p.drag && !still }; });
    var showOpp = !!cfg.opp, zoomed = false, zl = 0, drag = -1, sel = 0;
    pts.forEach(function (p, i) { if (p.drag && sel === 0 && !pts[0].drag) sel = i; });
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    var svg = sv('svg', { 'class': 'nl-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'group' });
    var read = document.createElement('div'); read.className = 'nl-read'; read.setAttribute('aria-live', 'polite');
    var btns = document.createElement('div'); btns.className = 'nl-btns';
    function view() { return zoomed ? { lo: zl, hi: zl + 1, step: cfg.zstep || 0.1 } : { lo: cfg.lo, hi: cfg.hi, step: cfg.step || 1 }; }
    function X(v) { var w = view(); return X0 + (v - w.lo) / (w.hi - w.lo) * (X1 - X0); }
    function V(x) { var w = view(); return w.lo + (x - X0) / (X1 - X0) * (w.hi - w.lo); }
    function snap(v) { var w = view(); return rnd(Math.max(w.lo, Math.min(w.hi, Math.round(v / w.step) * w.step))); }
    function numLabel(v, x) {   // a tick label: whole number, decimal, or stacked fraction
      var f = asFrac(v), neg = v < 0;
      if (!f || f[1] === 1 || (cfg.lab === 'dec' || (zoomed && terminates(f[1])))) { svg.appendChild(sv('text', { 'class': 'nl-tl', x: x, y: AY + 26 }, (neg ? '−' : '') + String(Math.abs(rnd(v))))); return; }
      var a = String(Math.abs(f[0])), b = String(f[1]), w = Math.max(a.length, b.length) * 9 + 4, dx = neg ? 5 : 0;
      if (neg) svg.appendChild(sv('text', { 'class': 'nl-tl', x: x - w / 2 - 3, y: AY + 32 }, '−'));
      svg.appendChild(sv('text', { 'class': 'nl-tl', x: x + dx, y: AY + 24 }, a));
      svg.appendChild(sv('line', { 'class': 'nl-fb', x1: x + dx - w / 2, x2: x + dx + w / 2, y1: AY + 28, y2: AY + 28 }));
      svg.appendChild(sv('text', { 'class': 'nl-tl', x: x + dx, y: AY + 44 }, b));
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var w = view(), n = Math.round((w.hi - w.lo) / w.step), i, v;
      svg.appendChild(sv('line', { 'class': 'nl-ax', x1: X0 - 22, x2: X1 + 22, y1: AY, y2: AY }));
      svg.appendChild(sv('polygon', { 'class': 'nl-arr', points: (X0 - 30) + ',' + AY + ' ' + (X0 - 18) + ',' + (AY - 6) + ' ' + (X0 - 18) + ',' + (AY + 6) }));
      svg.appendChild(sv('polygon', { 'class': 'nl-arr', points: (X1 + 30) + ',' + AY + ' ' + (X1 + 18) + ',' + (AY - 6) + ' ' + (X1 + 18) + ',' + (AY + 6) }));
      var labs = zoomed ? [w.lo, w.hi] : (cfg.labels || null);
      for (i = 0; i <= n; i++) {
        v = rnd(w.lo + i * w.step);
        var big = close(v, Math.round(v)) && !(cfg.labels && !zoomed), lab = labs ? labs.some(function (L) { return close(L, v); }) : big;
        svg.appendChild(sv('line', { 'class': 'nl-tk' + (big || lab ? ' big' : ''), x1: X(v), x2: X(v), y1: AY - (big || lab ? 11 : 7), y2: AY + (big || lab ? 11 : 7) }));
        if (lab) numLabel(v, X(v));
      }
      var sp = pts[sel];
      if (showOpp && sp && !close(sp.v, 0) && w.lo <= -sp.v && -sp.v <= w.hi && w.lo <= 0 && 0 <= w.hi) {
        var xa = X(sp.v), xb = X(-sp.v), x0 = X(0);
        svg.appendChild(sv('line', { 'class': 'nl-zero', x1: x0, x2: x0, y1: 8, y2: AY + 12 }));
        svg.appendChild(sv('path', { 'class': 'nl-arc', d: 'M' + xa + ' ' + (AY - 12) + ' Q ' + x0 + ' ' + (AY - 70) + ' ' + xb + ' ' + (AY - 12) }));
        svg.appendChild(sv('circle', { 'class': 'nl-ghost', cx: xb, cy: AY, r: 8 }));
        svg.appendChild(sv('text', { 'class': 'nl-gl', x: xb, y: AY - 18 }, sp.lab + '′'));
      }
      pts.forEach(function (p, k) {
        if (p.v < w.lo - 1e-9 || p.v > w.hi + 1e-9) return;
        svg.appendChild(sv('text', { 'class': 'nl-pl', x: X(p.v), y: AY - 18 }, p.lab));
        var c = sv('circle', { 'class': 'nl-pt' + (p.drag && !locked ? ' drag' : ''), cx: X(p.v), cy: AY, r: p.drag && !locked ? 11 : 8, 'data-k': k });
        if (p.drag && !locked) {
          c.setAttribute('tabindex', '0'); c.setAttribute('role', 'slider'); c.setAttribute('aria-label', 'Point ' + p.lab + '. Left and right arrow keys move it one tick; with Shift, one whole unit.');
          c.setAttribute('aria-valuenow', String(p.v)); c.setAttribute('aria-valuetext', (p.v < 0 ? 'negative ' : '') + Math.abs(rnd(p.v)));
          c.addEventListener('keydown', function (e) {
            var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return;
            e.preventDefault(); sel = k; move(k, p.v + d * (e.shiftKey ? 1 : view().step));
            setTimeout(function () { var h = svg.querySelector('circle[data-k="' + k + '"]'); if (h) h.focus(); }, 0);
          });
        }
        svg.appendChild(c);
      });
      svg.setAttribute('aria-label', 'Number line from ' + w.lo + ' to ' + w.hi + (pts.length && cfg.noRead ? ' with point' + (pts.length > 1 ? 's ' : ' ') + pts.map(function (p) { return p.lab; }).join(', ') + ' marked' : ''));
      if (cfg.noRead || still) { read.innerHTML = ''; return; }
      if (!sp) { read.innerHTML = ''; return; }
      var dist = Math.abs(sp.v);
      read.innerHTML = 'Point <i>' + sp.lab + '</i> is at <b>' + both(sp.v) + '</b>' + (close(sp.v, 0) ? '.' : ', ' + txt(dist) + ' unit' + (close(dist, 1) ? '' : 's') + ' ' + (sp.v < 0 ? 'left' : 'right') + ' of 0, so |' + txt(sp.v) + '| = ' + txt(dist) + '.') +
        (showOpp && !close(sp.v, 0) ? ' Its opposite, <i>' + sp.lab + '</i>′, is at <b>' + txt(-sp.v) + '</b>: −' + par(sp.v) + ' = ' + txt(-sp.v) + '.' : '') + (zoomed ? ' (Zoomed in: each tick is ' + txt(view().step) + '.)' : '');
    }
    function move(k, v) { if (locked) return; pts[k].v = snap(v); draw(); }
    function nearest(x) { var best = -1, bd = 1e9; pts.forEach(function (p, k) { if (!p.drag) return; var d = Math.abs(X(p.v) - x); if (d < bd) { bd = d; best = k; } }); return bd < 60 ? best : -1; }
    function at(e) { var r = svg.getBoundingClientRect(); return (e.clientX - r.left) * W / r.width; }
    svg.addEventListener('pointerdown', function (e) { if (locked) return; var k = nearest(at(e)); if (k < 0) return; drag = k; sel = k; svg.setPointerCapture(e.pointerId); move(k, V(at(e))); e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) { if (drag >= 0) move(drag, V(at(e))); });
    svg.addEventListener('pointerup', function () { drag = -1; });
    function btn(t, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; b.onclick = f; btns.appendChild(b); return b; }
    if (!still && cfg.oppBtn) {
      btn(showOpp ? '↔ Hide opposite' : '↔ Show opposite', function () { showOpp = !showOpp; this.textContent = showOpp ? '↔ Hide opposite' : '↔ Show opposite'; draw(); });
      if (pts[sel] && pts[sel].drag) btn('⇋ Reflect across 0', function () { var p = pts[sel]; if (!p || locked) return; var w = view(); if (-p.v < w.lo || -p.v > w.hi) { zoomed = false; zb.textContent = '🔍 Zoom in'; } p.v = rnd(-p.v); draw(); });
    }
    var zb = null;
    if (!still && cfg.zoom) zb = btn('🔍 Zoom in', function () {
      if (zoomed) { zoomed = false; this.textContent = '🔍 Zoom in'; }
      else { var p = pts[sel]; zl = Math.floor(p ? p.v + 1e-9 : 0); if (p && close(p.v, zl) && p.v > cfg.lo) zl -= 1; zoomed = true; this.textContent = '🔎 Zoom out'; }
      draw();
    });
    var node = document.createElement('div'); node.className = 'nl-manip'; node.appendChild(svg);
    if (!still && !cfg.noRead) node.appendChild(read);
    if (btns.childNodes.length) node.appendChild(btns);
    if (!still && pts.some(function (p) { return p.drag; })) { var tip = document.createElement('div'); tip.className = 'nl-tip'; tip.textContent = 'Drag the yellow point (or tab to it and use the arrow keys; Shift + arrow moves one whole unit).'; node.appendChild(tip); }
    draw();
    return { node: node,
      get: function () { return { v: pts[sel] ? pts[sel].v : null, vals: pts.map(function (p) { return p.v; }), opp: showOpp, zoomed: zoomed }; },
      set: function (o) { if (o.v != null && pts[sel]) { pts[sel].v = rnd(o.v); var w = view(); if (o.v < w.lo || o.v > w.hi) zoomed = false; } if (o.opp != null) showOpp = o.opp; draw(); },
      lock: function () { locked = true; btns.style.display = 'none'; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): a whole number on a line with labels every 5, and its opposite. level 2 (Developed): name a
     point on a line with fraction ticks, or find −2.5 and its opposite among four points. level 3 (Deep, stretch): an
     uneven scale (ticks worth 2, 5 or a fraction, 0 not labelled) or a line between two negative fractions. */
  var LET = ['A', 'B', 'C', 'D'];
  function oppSteps(v, name, eq, R, finalLab) {
    var o = mc('Reflect it across 0: the same distance from 0, on the other side', [
      { t: 'Keep the sign: the opposite of ' + txt(v) + ' is ' + txt(v), say: 'A number is not its own opposite (except 0). The opposite is on the other side of 0.' },
      { t: 'Move one tick to the ' + (v < 0 ? 'right' : 'left'), say: 'One tick is a different number, not the opposite. Opposites are the same distance from 0.' }], R);
    return [
      { kind: 'decide', key: 'nl-opp', type: 'mc', q: 'How do you find the opposite of ' + name + '?', choices: o.choices, ans: o.ans, trap: o.trap,
        hint: 'Try ↔ Show opposite on the number line. Where does the arc land?', why: 'Opposites are the same distance from 0 on opposite sides: they are mirror images across 0.' },
      { kind: 'do', type: 'num', final: 1, lab: finalLab, q: 'The opposite of ' + name + ' is ?', ans: [rnd(-v)], hint: name + ' is ' + txt(Math.abs(v)) + ' from 0. Go the same distance on the other side.',
        why: eq('−(' + txt(v) + ') = ' + txt(-v)) + 'Same distance from 0: |' + txt(v) + '| = |' + txt(-v) + '| = ' + txt(Math.abs(v)) + '.', show: both(-v),
        trap: { v: [v], say: v < 0 ? 'The opposite of a negative is positive: −' + par(v) + ' = ' + txt(-v) + '.' : 'The opposite of a positive number is negative.' } }
    ];
  }
  function gen(level, R) {
    var eq = E().eq;
    if (level === 1) {
      var m = R.pick([1, 2, 3, 4, 6, 7, 8, 9]), v = R.f() < .7 ? -m : m;
      var how = mc('Count the spaces from 0 to the point, then use the sign for its side of 0', [
        { t: 'Count the tick marks from 0 to the point, including the one at 0', say: 'Counting tick marks counts one too many. Count the spaces (jumps) between ticks.' },
        { t: 'Read the nearest label', say: 'The nearest label is only close. Count the spaces from a label to the point.' }], R);
      return {
        q: 'What number is point <i>P</i>? What is the opposite of <i>P</i>?',
        fig: { manip: { lo: -10, hi: 10, step: 1, labels: [-10, -5, 0, 5, 10], pts: [{ v: v, lab: 'P' }], noRead: true, oppBtn: true } },
        steps: [
          { kind: 'decide', key: 'nl-how', type: 'mc', q: 'How will you find the value of <i>P</i>?', choices: how.choices, ans: how.ans, trap: how.trap,
            hint: 'Each tick is 1. A number tells you how many jumps it is from 0.', why: 'A value is a distance from 0 (count the spaces) and a direction (left of 0 is negative).' },
          { kind: 'do', type: 'num', q: 'How many spaces is <i>P</i> from 0?', ans: [m], lab: 'Spaces:', hint: 'Count jumps from 0, not tick marks. Labels at 5 and −5 can save counting.',
            why: '<i>P</i> is ' + m + ' space' + (m > 1 ? 's' : '') + ' ' + (v < 0 ? 'left' : 'right') + ' of 0.', trap: { v: [m + 1], say: 'You counted the tick mark at 0 too. Count the spaces between ticks.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'P =', q: 'So <i>P</i> = ?', ans: [v], hint: 'Is <i>P</i> left or right of 0?', why: eq('<i>P</i> = ' + txt(v)) + (v < 0 ? 'Left of 0, so negative.' : 'Right of 0, so positive.'),
            trap: { v: [-v, v < 0 ? v - 1 : v + 1], say: 'Check the side (left of 0 is negative) and count spaces, not tick marks.' } }
        ].concat(oppSteps(v, '<i>P</i>', eq, R, 'Opposite of P =')),
        verify: function () { var ticks = []; for (var t = -10; t <= 10; t++) ticks.push(t); return ticks.indexOf(v) - ticks.indexOf(0) === v && m === Math.abs(v); }
      };
    }
    if (level === 2) {
      if (R.f() < .5) {   // name a point on a line with fraction ticks
        var d = R.pick([2, 3, 4, 4, 5, 10]), lo = d >= 5 ? -2 : -3, hi = d >= 5 ? 2 : 3, nn;
        do { nn = R.i(lo * d + 1, hi * d - 1); } while (nn % d === 0 || (R.f() < .6 && nn > 0));
        var pv = rnd(nn / d), sp = Math.abs(nn), wk = function (k) { return k === 1 ? '1' : frac(1, k); };
        var u = mc(frac(1, d), [
          { t: wk(d + 1), say: 'You counted the ' + (d + 1) + ' tick marks from 0 to 1. Count the spaces between them: ' + d + '.' },
          { t: wk(d - 1), say: 'You counted only the ' + (d - 1) + ' ticks in between. Count the spaces between 0 and 1: ' + d + '.' }], R);
        var near = nn < 0 ? Math.ceil(pv) : Math.floor(pv), extra = Math.abs(nn - near * d);
        return {
          q: 'What number is point <i>P</i>? What is the opposite of <i>P</i>? (Type a fraction like 5/3 or a decimal.)',
          fig: { manip: { lo: lo, hi: hi, step: 1 / d, pts: [{ v: pv, lab: 'P' }], noRead: true, oppBtn: true } },
          steps: [
            { kind: 'decide', key: 'nl-unit', type: 'mc', q: 'What is each space between two ticks worth?', choices: u.choices, ans: u.ans, trap: u.trap,
              hint: 'Look between 0 and 1. Count the spaces (jumps), not the tick marks.', why: 'There are ' + d + ' equal spaces between 0 and 1, so each space is ' + frac(1, d) + '.' },
            { kind: 'do', type: 'num', lab: 'Spaces:', q: near === 0 ? 'How many spaces is <i>P</i> from 0?' : '<i>P</i> is past ' + txt(near) + '. How many spaces past ' + txt(near) + ' (moving away from 0)?', ans: [extra], hint: 'Start at the tick for ' + txt(near) + ' and count jumps toward <i>P</i>.',
              why: '<i>P</i> is ' + extra + ' space' + (extra > 1 ? 's' : '') + ' of ' + frac(1, d) + (near === 0 ? ' from 0.' : ' past ' + txt(near) + ': ' + sp + ' spaces from 0 in all.'), trap: { v: [extra + 1], say: 'Count the jumps, not the tick marks.' } },
            { kind: 'do', type: 'num', final: 1, lab: 'P =', q: 'So <i>P</i> = ?', ans: [pv], hint: (nn < 0 ? 'Left of 0, so negative. ' : '') + 'It is ' + sp + ' spaces of ' + frac(1, d) + ' from 0.',
              why: eq('<i>P</i> = ' + (nn < 0 ? '−' : '') + frac(sp, d)) + (terminates(d) && asFrac(pv)[1] !== 1 ? eq('<i>P</i> = ' + txt(pv)) : ''), show: both(pv),
              trap: { v: [-pv, rnd((nn < 0 ? -sp : sp) / (d + 1)), rnd((nn < 0 ? -sp : sp) / (d - 1))].filter(function (w) { return !close(w, pv); }), say: 'Check the side of 0, and that each space is ' + frac(1, d) + ' (count spaces, not ticks).' } }
          ].concat(oppSteps(pv, '<i>P</i>', eq, R, 'Opposite of P =')),
          verify: function () { var ticks = [], i; for (i = 0; i <= (hi - lo) * d; i++) ticks.push(lo + i / d); var ip = -1, i0 = -1; ticks.forEach(function (t, k) { if (close(t, pv)) ip = k; if (close(t, 0)) i0 = k; }); return ip >= 0 && i0 >= 0 && ip - i0 === nn && close(nn / d, pv); }
        };
      }
      // find −k.5 (or −k.25 / −k.75) and its opposite among four points
      var k = R.i(1, 3), f = R.pick([0.5, 0.5, 0.25, 0.75]), tv = -(k + f), vals = [tv, tv + 1, -tv, -(tv + 1)].sort(function (a, b) { return a - b; });
      var letter = function (x) { return LET[vals.indexOf(x)]; }, T0 = txt(tv);
      var bt = mc('−' + (k + 1) + ' and −' + k, [
        { t: (k === 1 ? '−1 and 0' : '−' + k + ' and −' + (k - 1)), say: T0 + ' is ' + txt(k + f) + ' units left of 0, so it is past −' + k + ', between −' + (k + 1) + ' and −' + k + '.' },
        { t: k + ' and ' + (k + 1), say: 'Those are positive. ' + T0 + ' is negative, so it is left of 0.' }], R);
      var pick = function (target, lead, sayFor) {
        var right = lead + ' point ' + letter(target), wr = vals.filter(function (x) { return !close(x, target); }).map(function (x) { return { t: lead + ' point ' + letter(x), say: sayFor(x) }; });
        var items = [{ t: right }].concat(wr), sorted = items.slice().sort(function (a, b) { return a.t < b.t ? -1 : 1; }), traps = [];
        sorted.forEach(function (it, i) { if (it.say) traps.push({ choice: i, say: it.say }); });
        return { choices: sorted.map(function (it) { return it.t; }), ans: sorted.indexOf(items[0]), trap: traps };
      };
      var s1 = pick(tv, T0 + ' is at', function (x) { return close(x, tv + 1) ? 'That point is between −' + k + ' and −' + (k - 1) + ' (' + txt(x) + '). ' + T0 + ' is farther left, between −' + (k + 1) + ' and −' + k + '.' : x > 0 ? 'That point is right of 0, so it is positive. ' + T0 + ' is left of 0.' : 'Check the labels on the line.'; });
      var s2 = pick(-tv, 'Its opposite is at', function (x) { return close(x, tv) ? 'That is ' + T0 + ' itself. The opposite of a negative is positive.' : x < 0 ? 'The opposite of a negative number is positive, right of 0.' : 'That point is ' + txt(x) + ', not the same distance from 0 as ' + T0 + '.'; });
      return {
        q: 'Which point is at ' + T0 + '? Which point is at its opposite?',
        fig: { manip: { lo: -4, hi: 4, step: f === 0.5 ? 0.5 : 0.25, pts: vals.map(function (x, i) { return { v: x, lab: LET[i] }; }), noRead: true } },
        steps: [
          { kind: 'decide', key: 'nl-between', type: 'mc', q: T0 + ' is between which two whole numbers?', choices: bt.choices, ans: bt.ans, trap: bt.trap,
            hint: T0 + ' is ' + txt(k + f) + ' units left of 0. Count whole units left from 0 first.', why: '−' + k + ' &gt; ' + T0 + ' &gt; −' + (k + 1) + ': ' + T0 + ' is ' + txt(f) + ' past −' + k + ', going left.' },
          { kind: 'do', type: 'mc', final: 1, q: 'Which point is at ' + T0 + '?', choices: s1.choices, ans: s1.ans, trap: s1.trap, hint: 'Find −' + k + ' and −' + (k + 1) + ' on the line. Which point is between them?',
            why: 'Point ' + letter(tv) + ' is ' + txt(f) + ' to the left of −' + k + ', so it is at ' + T0 + '.' },
          { kind: 'decide', key: 'nl-opp', type: 'mc', q: 'How do you find the opposite of ' + T0 + '?', choices: ['Reflect it across 0: the same distance from 0, on the other side', 'Keep the sign: it stays ' + T0, 'Move one unit to the right'], ans: 0,
            trap: [{ choice: 1, say: 'The opposite of a negative is positive: it is on the other side of 0.' }, { choice: 2, say: 'Opposites are the same distance from 0, not one unit apart.' }], hint: 'Opposites are mirror images across 0.', why: 'Same distance from 0, other side.' },
          { kind: 'do', type: 'num', q: 'What is the opposite of ' + T0 + '? −(' + T0 + ') = ?', ans: [-tv], lab: '−(' + T0 + ') =', hint: T0 + ' is ' + txt(k + f) + ' from 0. Go the same distance right of 0.',
            why: eq('−(' + T0 + ') = ' + txt(-tv)), trap: { v: [tv], say: 'The opposite of a negative is positive: −(' + T0 + ') = ' + txt(-tv) + '.' } },
          { kind: 'do', type: 'mc', final: 1, q: 'Which point is at the opposite of ' + T0 + '?', choices: s2.choices, ans: s2.ans, trap: s2.trap, hint: 'Find ' + k + ' and ' + (k + 1) + ' on the right side of 0.',
            why: 'Point ' + letter(-tv) + ' is at ' + txt(-tv) + ', the same distance from 0 as point ' + letter(tv) + ': |' + T0 + '| = ' + txt(-tv) + '.' }
        ],
        verify: function () { return vals.length === 4 && vals[0] === tv && close(vals[3], -tv) && tv < -k && tv > -(k + 1) && new Set(vals).size === 4; }
      };
    }
    // level 3: an uneven scale, or a line between two negative fractions
    var Lv, Hv, n, j, s, kind = R.f() < .5 ? 'uneven' : 'negfrac', labMode, lo3, hi3;
    if (kind === 'uneven') {
      s = R.pick([2, 5, 0.5, 2, 5, 3]); n = R.i(4, 7); var a0 = R.i(1, n - 1); Lv = -a0 * s; Hv = (n - a0) * s;
      do { j = R.i(-1, n + 1); } while (j === 0 || j === n || j === a0);
      labMode = 'dec';
    } else {
      var dd = R.pick([3, 4, 5, 6, 8]), mm = R.pick([1, 2]), A2 = R.i(2, dd + 3), B2 = R.i(1, A2 - 1);
      if (A2 - B2 > 4) B2 = A2 - R.i(1, 4);
      Lv = -A2 / dd; Hv = -B2 / dd; n = (A2 - B2) * mm; s = 1 / (dd * mm);
      do { j = R.i(-1, n); } while (j === 0 || j === n);
      labMode = 'frac';
    }
    var P3 = rnd(Lv + j * s), span = rnd(Hv - Lv);
    lo3 = rnd(Lv - 2 * s); hi3 = rnd(Hv + 2 * s);
    var sc = mc('Find the distance between the two labels, then divide it by the number of spaces between them', [
      { t: 'Count the tick marks between the labels and divide by that', say: 'Count the spaces (jumps) between the labels, not the tick marks: there is one more space than in-between tick.' },
      { t: 'Each space is 1, as usual', say: 'Not on this line: check with the labels. The spaces are not worth 1 here.' }], R);
    var LT = txt(Lv, labMode), HT = txt(Hv, labMode);
    return {
      q: 'Only two ticks are labelled on this number line. What number is point <i>P</i>? What is its opposite?',
      fig: { manip: { lo: lo3, hi: hi3, step: s, labels: [Lv, Hv], lab: labMode, pts: [{ v: P3, lab: 'P' }], noRead: true, oppBtn: false } },
      steps: [
        { kind: 'decide', key: 'nl-scale', type: 'mc', q: 'The labels are ' + LT + ' and ' + HT + '. How do you find what each space is worth?', choices: sc.choices, ans: sc.ans, trap: sc.trap,
          hint: 'Use the two labels: how far apart are they, and how many equal jumps does it take?', why: 'Each space = (distance between the labels) ÷ (number of spaces between them).' },
        { kind: 'do', type: 'num', lab: 'Distance:', q: 'How far apart are the labels? ' + HT + ' − ' + par(Lv).replace(txt(Lv), LT) + ' = ?', ans: [span], hint: 'Subtracting a negative adds: ' + HT + ' − (−a) = ' + HT + ' + a.',
          why: eq(HT + ' − ' + (Lv < 0 ? '(' + LT + ')' : LT) + ' = ' + txt(span, labMode)), show: both(span),
          trap: { v: [rnd(Hv + Lv), rnd(Math.abs(Hv) - Math.abs(Lv))].filter(function (w) { return !close(w, span); }), say: 'Distance = right label − left label, and subtracting a negative adds.' } },
        { kind: 'do', type: 'num', lab: 'Spaces:', q: 'How many spaces are between the two labelled ticks?', ans: [n], hint: 'Count jumps from one labelled tick to the other.', why: 'There are ' + n + ' equal spaces between ' + LT + ' and ' + HT + '.',
          trap: { v: [n + 1, n - 1], say: 'Count the jumps between the labelled ticks, not the tick marks.' } },
        { kind: 'do', type: 'num', lab: 'Each space =', q: 'What is each space worth?', ans: [s], hint: 'Divide the distance by the number of spaces.', show: both(s),
          why: eq(txt(span, labMode) + ' ÷ ' + n + ' = ' + txt(s, labMode)), trap: { v: [rnd(span / (n + 1)), rnd(span / (n - 1)), 1].filter(function (w) { return !close(w, s); }), say: 'Divide the distance, ' + txt(span) + ', by the ' + n + ' spaces.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'P =', q: 'So <i>P</i> = ?', ans: [P3], show: both(P3),
          hint: 'Start at ' + LT + ' and count spaces to <i>P</i>, adding ' + txt(s, labMode) + ' for each jump to the right.',
          why: eq('<i>P</i> = ' + LT + (j >= 0 ? ' + ' + j + ' × ' + txt(s, labMode) : ' − ' + txt(s, labMode))) + eq('<i>P</i> = ' + txt(P3, labMode)),
          trap: { v: [rnd(Lv + (j + 1) * s), rnd(Lv + (j - 1) * s), -P3].filter(function (w) { return !close(w, P3); }), say: 'Count spaces (jumps) from a labelled tick, and keep track of the sign.' } }
      ].concat([oppSteps(P3, '<i>P</i>', eq, R, 'Opposite of P =')[1]]),
      verify: function () {
        // whole-number check: scale everything by the tick denominator
        var f = asFrac(s), D = f[1] * (asFrac(Lv)[1]), Li = Math.round(Lv * D), Hi = Math.round(Hv * D), Pi = Math.round(P3 * D), si = Math.round(s * D);
        return close(Li / D, Lv) && close(Pi / D, P3) && (Hi - Li) === n * si && (Pi - Li) === j * si && !close(P3, 0);
      }
    };
  }

  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }
  SK[ID] = {
    id: ID, area: 'NS', name: 'Number lines and opposites', full: 'Rational numbers on the number line and opposites',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'One morning it is −2.5 °C in Oslo and −1.5 °C in Riga. Which city is colder?',
      fig: { manip: { lo: -4, hi: 4, step: 0.5, pts: [{ v: -2.5, lab: 'O' }, { v: -1.5, lab: 'R' }], noRead: true } },
      choices: ['Oslo, at −2.5 °C', 'Riga, at −1.5 °C', 'They are the same'], ans: 0,
      after: 'Oslo: −2.5 is farther left on the number line, farther below 0, so it is colder. Today you will place numbers like −2.5 on a number line and find their opposites.'
    },
    notes: [
      { text: 'Every number has a place on the number line: negatives to the left of 0, positives to the right. Drag point <i>A</i> to −2.5.',
        manip: { lo: -4, hi: 4, step: 0.5, pts: [{ v: 1, lab: 'A', drag: true }] },
        blank: { type: 'manip', check: function (s) { return close(s.v, -2.5); }, ans: '−2.5', fill: function (m) { m.set({ v: -2.5 }); }, no: '−2.5 is two and a half units left of 0: halfway between −3 and −2.' },
        keep: '−2.5 is 2.5 units <b>left</b> of 0, halfway between −3 and −2.' },
      { text: 'Kai puts −2.5 between −1 and −2. Is he right?',
        blank: { type: 'choose', choices: ['Yes', 'No: −2.5 is past −2, between −3 and −2'], ans: 1, no: 'Going left from 0 you pass −1, then −2, then reach −2.5 before −3.' },
        keep: 'Trap: −2.5 is between −3 and −2, not between −2 and −1.' },
      { text: 'The <b>opposite</b> of a number is the same distance from 0 on the other side. Press <b>↔ Show opposite</b>, then try <b>⇋ Reflect across 0</b>.',
        manip: { lo: -4, hi: 4, step: 0.5, pts: [{ v: -2.5, lab: 'A', drag: true }], oppBtn: true },
        blank: { type: 'type', text: 'The opposite of −2.5 is {{0}}', ans: [2.5], no: '−2.5 is 2.5 left of 0, so its opposite is 2.5 right of 0: 2.5.' },
        keep: 'Opposites are the same distance from 0: −(−2.5) = {{0}}.' },
      { text: 'Jo says the opposite of −7 is −7, because it is already negative. True or false?',
        blank: { type: 'choose', choices: ['True', 'False: −(−7) = 7'], ans: 1, no: '−7 is 7 left of 0. Its mirror image across 0 is 7, right of 0.' },
        keep: 'Trap: the opposite of a negative is <b>positive</b>. −(−7) = 7.' },
      { text: 'The <b>absolute value</b> |−4| is the distance from −4 to 0. Opposites always have the same absolute value.',
        blank: { type: 'type', text: '|−4| = {{0}} and |4| = {{1}}', ans: [4, 4], no: 'Both −4 and 4 are 4 units from 0.' },
        keep: '|−4| = {{0}} and |4| = {{1}}: a distance from 0 is never negative.' },
      { text: 'This line has 4 equal spaces between 0 and 1 (and 5 tick marks). What is each space worth?',
        manip: { lo: -2, hi: 2, step: 0.25, pts: [], noRead: true },
        blank: { type: 'choose', choices: [frac(1, 4), frac(1, 5), frac(1, 3)], ans: 0, no: 'Count the spaces, not the tick marks: 5 tick marks make 4 spaces, so each is one quarter.' },
        keep: 'Count <b>spaces</b>, not tick marks: 4 spaces between 0 and 1 means each space is ' + frac(1, 4) + '.' },
      { text: 'Point <i>P</i> is 1 space to the left of −1 on this line. What number is it?',
        manip: { lo: -2, hi: 2, step: 0.25, pts: [{ v: -1.25, lab: 'P' }], noRead: true },
        blank: { type: 'type', text: 'P = {{0}}', ans: [-1.25], no: 'One space is ' + frac(1, 4) + ' = 0.25, so it is −1 − 0.25 = −1.25 (or −' + frac(5, 4) + ').' },
        keep: 'Start at a labelled tick and count spaces: one space left of −1 is {{0}} = −' + frac(5, 4) + '.' },
      { text: 'To place a decimal like −0.7, zoom in between two whole numbers so each tick is one tenth. Press <b>🔍 Zoom in</b>, then drag <i>A</i> to −0.7.',
        manip: { lo: -2, hi: 2, step: 0.5, pts: [{ v: -1, lab: 'A', drag: true }], zoom: true, zstep: 0.1 },
        blank: { type: 'manip', check: function (s) { return close(s.v, -0.7); }, ans: '−0.7', fill: function (m) { m.set({ v: -0.7 }); }, no: 'Zoom in, then move A to 7 tenths left of 0 (3 tenths right of −1).' },
        keep: 'Zoom in between two integers for tenths: −0.7 is 7 tenths left of 0.' }
    ],
    example: {
      q: 'What number is point <i>P</i>? What is its opposite?',
      fig: { manip: { lo: -3, hi: 1, step: 1 / 3, pts: [{ v: -5 / 3, lab: 'P' }], noRead: true } },
      steps: [
        { type: 'mc', q: 'What is each space worth?', choices: [frac(1, 3), frac(1, 4), frac(1, 2)], ans: 0 },
        { type: 'num', q: 'How many spaces is <i>P</i> from 0?', ans: [5] },
        { type: 'mc', q: 'Which side of 0 is <i>P</i> on?', choices: ['Left, so it is negative', 'Right, so it is positive'], ans: 0 },
        { type: 'num', q: '<i>P</i> = ? (type a fraction like 5/3)', ans: [-5 / 3] },
        { type: 'num', q: 'The opposite of <i>P</i> = ?', ans: [5 / 3] }
      ],
      whys: ['3 spaces between 0 and 1 (4 tick marks), so each space is ' + frac(1, 3) + '.',
        '<i>P</i> is 5 jumps of ' + frac(1, 3) + ' from 0.',
        'Left of 0 means negative.',
        EQ('<i>P</i> = −' + frac(5, 3)) + 'That is −1' + frac(2, 3) + ', between −2 and −1.',
        EQ('−(−' + frac(5, 3) + ') = ' + frac(5, 3)) + 'Same distance from 0, on the other side.']
    },
    summaryTitle: 'Number lines and opposites'
  };
})();
