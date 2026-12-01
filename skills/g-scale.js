/* Skill: Scale drawings (g-scale).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a plan on centimetre grid paper and a
   ruler the student drags to measure, guided practice in decide / do steps, then On your own. Problems are generated
   fresh each time; every answer is computed and then checked a second way before it is used. */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var eq = function (h) { return '<div class="eqln">' + h + '</div>'; };   // a line of working (the engine's eq, usable before it loads)
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var SQ = '<sup>2</sup>';
  function r2(x) { return Math.round(x * 1000) / 1000; }
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  function frac(n, d) { var g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : fr(n, d); }

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-g-scale')) return;
    var s = document.createElement('style'); s.id = 'sk-g-scale';
    s.textContent = '.gs-manip{margin:10px 0;max-width:560px}' +
      '.gs-svg{width:100%;height:auto;display:block;background:var(--paper,#F7F3E3);border-radius:12px;touch-action:none}' +
      '.gs-g1{stroke:#C9C2AE;stroke-width:1}.gs-g2{stroke:#E4DECB;stroke-width:.7}' +
      '.gs-room{fill:rgba(91,180,255,.18);stroke:#1F5FA8;stroke-width:3}' +
      '.gs-line{stroke:#1F5FA8;stroke-width:4;stroke-linecap:round}.gs-dot{fill:#1F5FA8}' +
      '.gs-lab{font:700 15px var(--ui,sans-serif);fill:#2A2638}' +
      '.gs-bar{fill:#2A2638}.gs-bar2{fill:#fff;stroke:#2A2638;stroke-width:1.5}.gs-bt{font:600 12px var(--ui,sans-serif);fill:#2A2638;text-anchor:middle}' +
      '.gs-ruler{fill:#FFD86B;fill-opacity:.88;stroke:#9C7A1C;stroke-width:1.5}.gs-tk{stroke:#5A4A10;stroke-width:1.2}.gs-tn{font:600 10px var(--mono,monospace);fill:#5A4A10;text-anchor:middle}' +
      '.gs-handle{fill:#E8584C;stroke:#1B1A22;stroke-width:2.5;cursor:ew-resize}.gs-handle.v{cursor:ns-resize}.gs-handle:focus{outline:none;stroke:#FFC94A;stroke-width:4}' +
      '.gs-read{font-size:15px;margin-top:6px}.gs-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.gs-tip{font-size:13px;color:var(--muted);margin-top:4px}';
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: a plan on centimetre grid paper, with a scale bar and a ruler ----------------
     cfg: { w, h (plan size in cm), s (real units per cm), unit ('m' or 'km'), line (draw segment AB of length w),
            labels: [top, side] text (false: no labels), ruler (a draggable ruler), convert (readout gives the real length),
            len, dir ('h' or 'v'), still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', C = 38, PAD = 46, w = cfg.w || 4, h = cfg.line ? 0 : (cfg.h || 3), s = cfg.s || 2, u = cfg.unit || 'm';
    var ruler = !!cfg.ruler && !cfg.still, st = { len: cfg.len || 1, dir: cfg.dir || 'h' }, locked = false;
    var cols = Math.max(Math.ceil(w) + 2, 8), rows = cfg.line ? 2 : Math.ceil(h) + 2, Wpx = cols * C + 2 * PAD, Hpx = rows * C + PAD + 70;
    var ox = PAD + (cfg.line ? 0.5 : 0.5) * C, oy = PAD + (cfg.line ? 1 : 0.5) * C;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'gs-svg', viewBox: '0 0 ' + Wpx + ' ' + Hpx, role: 'img', style: 'max-width:' + Wpx + 'px' });
    var read = document.createElement('div'); read.className = 'gs-read'; read.setAttribute('aria-live', 'polite');
    var maxLen = function () { return st.dir === 'h' ? cols - 1 : rows - 1; };
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var i;
      for (i = 0; i <= cols * 2; i++) svg.appendChild(sv('line', { 'class': i % 2 ? 'gs-g2' : 'gs-g1', x1: PAD + i * C / 2, y1: PAD, x2: PAD + i * C / 2, y2: PAD + rows * C }));
      for (i = 0; i <= rows * 2; i++) svg.appendChild(sv('line', { 'class': i % 2 ? 'gs-g2' : 'gs-g1', x1: PAD, y1: PAD + i * C / 2, x2: PAD + cols * C, y2: PAD + i * C / 2 }));
      var lab = cfg.labels === false ? ['', ''] : (cfg.labels || [w + ' cm', h + ' cm']);
      if (cfg.line) {
        svg.appendChild(sv('line', { 'class': 'gs-line', x1: ox, y1: oy, x2: ox + w * C, y2: oy }));
        svg.appendChild(sv('circle', { 'class': 'gs-dot', cx: ox, cy: oy, r: 6 })); svg.appendChild(sv('circle', { 'class': 'gs-dot', cx: ox + w * C, cy: oy, r: 6 }));
        svg.appendChild(sv('text', { 'class': 'gs-lab', x: ox - 8, y: oy - 12, 'text-anchor': 'middle' }, cfg.names ? cfg.names[0] : 'A'));
        svg.appendChild(sv('text', { 'class': 'gs-lab', x: ox + w * C + 8, y: oy - 12, 'text-anchor': 'middle' }, cfg.names ? cfg.names[1] : 'B'));
        if (lab[0]) svg.appendChild(sv('text', { 'class': 'gs-lab', x: ox + w * C / 2, y: oy - 12, 'text-anchor': 'middle' }, lab[0]));
      } else {
        svg.appendChild(sv('rect', { 'class': 'gs-room', x: ox, y: oy, width: w * C, height: h * C }));
        if (lab[0]) svg.appendChild(sv('text', { 'class': 'gs-lab', x: ox + w * C / 2, y: oy - 8, 'text-anchor': 'middle' }, lab[0]));
        if (lab[1]) svg.appendChild(sv('text', { 'class': 'gs-lab', x: ox + 8, y: oy + h * C / 2 + 5, 'text-anchor': 'start' }, lab[1]));
      }
      // the scale bar: 3 cm, alternating, labelled in real units
      var by = PAD + rows * C + 26;
      for (i = 0; i < 3; i++) svg.appendChild(sv('rect', { 'class': i % 2 ? 'gs-bar2' : 'gs-bar', x: PAD + i * C, y: by, width: C, height: 9 }));
      for (i = 0; i <= 3; i++) svg.appendChild(sv('text', { 'class': 'gs-bt', x: PAD + i * C, y: by + 24 }, i === 3 ? r2(i * s) + ' ' + u : String(r2(i * s))));
      svg.appendChild(sv('text', { 'class': 'gs-lab', x: PAD + 3 * C + 46, y: by + 10 }, 'Scale  1 cm : ' + s + ' ' + u));
      if (ruler) {   // the ruler sits under the room (or beside it) and is stretched from its red end
        var hz = st.dir === 'h', rx = ox, ry = hz ? oy + h * C + 0.25 * C : oy, L = st.len * C, g = sv('g', {});
        if (cfg.line) ry = oy + 0.3 * C;
        g.appendChild(sv('rect', { 'class': 'gs-ruler', x: hz ? rx : ox + w * C + 0.25 * C, y: hz ? ry : ry, width: hz ? L : 24, height: hz ? 24 : L, rx: 3 }));
        for (i = 0; i <= st.len * 2 + 1e-9; i++) {
          var full = i % 2 === 0, t = full ? 10 : 6;
          if (hz) { g.appendChild(sv('line', { 'class': 'gs-tk', x1: rx + i * C / 2, y1: ry, x2: rx + i * C / 2, y2: ry + t })); if (full) g.appendChild(sv('text', { 'class': 'gs-tn', x: rx + i * C / 2, y: ry + 21 }, String(i / 2))); }
          else { var vx = ox + w * C + 0.25 * C; g.appendChild(sv('line', { 'class': 'gs-tk', x1: vx, y1: ry + i * C / 2, x2: vx + t, y2: ry + i * C / 2 })); if (full) g.appendChild(sv('text', { 'class': 'gs-tn', x: vx + 17, y: ry + i * C / 2 + 4 }, String(i / 2))); }
        }
        svg.appendChild(g);
        if (!locked) {
          var hx = hz ? rx + L : ox + w * C + 0.25 * C + 12, hy = hz ? ry + 12 : ry + L;
          var hd = sv('circle', { 'class': 'gs-handle' + (hz ? '' : ' v'), cx: hx, cy: hy, r: 10, tabindex: '0', role: 'slider', 'aria-valuemin': '0.5', 'aria-valuemax': String(maxLen()), 'aria-valuenow': String(st.len), 'aria-label': 'Ruler end: ' + st.len + ' cm. Use the arrow keys to stretch it.' });
          hd.addEventListener('keydown', function (e) {
            var d = { ArrowRight: 0.5, ArrowUp: hz ? 0.5 : -0.5, ArrowLeft: -0.5, ArrowDown: hz ? -0.5 : 0.5 }[e.key]; if (!d) return;
            e.preventDefault(); set({ len: st.len + d }); setTimeout(function () { var x = svg.querySelector('.gs-handle'); if (x) x.focus(); }, 0);
          });
          svg.appendChild(hd);
        }
      }
      svg.setAttribute('aria-label', (cfg.line ? 'A line segment' : 'A plan of a room') + ' on centimetre grid paper. Scale 1 cm : ' + s + ' ' + u + '.');
      if (cfg.noRead || !ruler) { read.innerHTML = ''; return; }
      read.innerHTML = 'Ruler (' + (st.dir === 'h' ? 'across' : 'down') + '): <b>' + st.len + ' cm</b> on the plan' + (cfg.convert ? ' → ' + st.len + ' × ' + s + ' = <b>' + r2(st.len * s) + ' ' + u + '</b> in real life' : '');
    }
    function set(o) { if (locked) return; if (o.dir) st.dir = o.dir; if (o.len != null) st.len = Math.max(0.5, Math.min(maxLen(), Math.round(o.len * 2) / 2)); draw(); }
    var dragging = false;
    function at(e) { var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * Wpx / r.width, y = (e.clientY - r.top) * Hpx / r.height; return st.dir === 'h' ? (x - ox) / C : (y - oy) / C; }
    svg.addEventListener('pointerdown', function (e) { if (!ruler || locked) return; if (e.target.classList.contains('gs-handle') || e.target.classList.contains('gs-ruler')) { dragging = true; svg.setPointerCapture(e.pointerId); set({ len: at(e) }); e.preventDefault(); } });
    svg.addEventListener('pointermove', function (e) { if (dragging) set({ len: at(e) }); });
    svg.addEventListener('pointerup', function () { dragging = false; });
    var node = document.createElement('div'); node.className = 'gs-manip'; node.appendChild(svg); node.appendChild(read);
    if (ruler && !cfg.line) {
      var btns = document.createElement('div'), b = document.createElement('button'); btns.className = 'gs-btns';
      b.type = 'button'; b.className = 'btn small'; b.textContent = '↻ Turn the ruler'; b.onclick = function () { set({ dir: st.dir === 'h' ? 'v' : 'h', len: 1 }); };
      btns.appendChild(b); node.appendChild(btns);
    }
    if (ruler) { var tip = document.createElement('div'); tip.className = 'gs-tip'; tip.textContent = 'Drag the red end of the ruler (or tab to it and use the arrow keys).'; node.appendChild(tip); }
    draw();
    return { node: node, get: function () { return { len: st.len, dir: st.dir }; }, set: set, lock: function () { locked = true; draw(); node.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): plan lengths to real lengths. level 2 (Developed): a half-centimetre length, then the real area.
     level 3 (Deep, stretch): redraw at a new scale and find the area scale factor. */
  var ROOMS = ['bedroom', 'classroom', 'kitchen', 'garden', 'garage', 'library'];
  function gen(level, R) {
    var en = E(), room = R.pick(ROOMS);
    if (level === 1) {
      var s = R.i(2, 5), w = R.i(3, 8), h = R.i(2, Math.min(5, w - 1));
      return {
        q: 'A plan of a ' + room + ' uses the scale <b>1 cm : ' + s + ' m</b>. On the plan the ' + room + ' is <b>' + w + ' cm</b> long and <b>' + h + ' cm</b> wide. Find its real length and width.',
        fig: { manip: { w: w, h: h, s: s, ruler: true, len: 1 } },
        steps: [
          { kind: 'decide', key: 'plan-real', type: 'mc', q: 'Each 1 cm on the plan is ' + s + ' m in real life. How do you change ' + w + ' cm to real metres?', choices: ['Multiply ' + w + ' by ' + s, 'Divide ' + w + ' by ' + s, 'Add ' + s + ' to ' + w], ans: 0,
            hint: 'Every one of the ' + w + ' centimetres stands for ' + s + ' m.', why: 'Plan to real: multiply by the scale. ' + w + ' groups of ' + s + ' m.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Real length =', unit: 'm', q: 'Real length = ' + w + ' × ' + s + ' = ? m', ans: [w * s], hint: 'Count ' + w + ' jumps of ' + s + ' along the scale bar.', why: en.eq(w + ' × ' + s + ' = ' + w * s) + 'The real length is ' + w * s + ' m.',
            trap: { v: [r2(w / s), w + s, w], say: 'Each centimetre is ' + s + ' m, so multiply. Dividing, adding or keeping ' + w + ' (that is still cm) does not convert.' } },
          { kind: 'decide', key: 'same-scale', type: 'mc', q: 'Now the width. Which scale do you use?', choices: ['The same one: 1 cm : ' + s + ' m', 'A new one for the width', 'No scale: the width is ' + h + ' m'], ans: 0, hint: 'A scale drawing shrinks every length by the same factor.', why: 'One scale for the whole drawing.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Real width =', unit: 'm', q: 'Real width = ' + h + ' × ' + s + ' = ? m', ans: [h * s], hint: h + ' groups of ' + s + ' m.', why: en.eq(h + ' × ' + s + ' = ' + h * s) + 'The real width is ' + h * s + ' m.',
            trap: { v: [r2(h / s), h + s, h], say: 'Multiply by the scale: each centimetre stands for ' + s + ' m.' } }
        ],
        verify: function () { return (w * s) / (h * s) === w / h && w * s / s === w; }
      };
    }
    if (level === 2) {
      var half = R.f() < 0.6, s2 = half ? R.pick([2, 4, 6]) : R.i(2, 6), L = R.i(3, 8) + (half ? 0.5 : 0), W = R.i(2, Math.min(5, Math.floor(L) - (half ? 0 : 1)));
      var RL = r2(L * s2), RW = W * s2, RA = r2(RL * RW), PA = r2(L * W);
      return {
        q: 'A plan of a ' + room + ' uses the scale <b>1 cm : ' + s2 + ' m</b>. On the plan the ' + room + ' is <b>' + L + ' cm</b> by <b>' + W + ' cm</b>. Find its real length and its real area.',
        fig: { manip: { w: L, h: W, s: s2, ruler: true, len: 1 } },
        steps: [
          { kind: 'decide', key: 'plan-real', type: 'mc', q: 'How do you change the plan length, ' + L + ' cm, to real metres?', choices: ['Multiply ' + L + ' by ' + s2, 'Divide ' + L + ' by ' + s2, 'Use ' + L + ' m: same number, new unit'], ans: 0,
            hint: 'Each centimetre on the plan stands for ' + s2 + ' m.', why: 'Plan to real: multiply by the scale.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Real length =', unit: 'm', q: 'Real length = ' + L + ' × ' + s2 + ' = ? m', ans: [RL], hint: Math.floor(L) + ' × ' + s2 + (half ? ', plus half of ' + s2 : '') + '.', why: en.eq(L + ' × ' + s2 + ' = ' + RL) + 'The real length is ' + RL + ' m.',
            trap: { v: [r2(L / s2), L], say: 'Check the operation and the unit: ' + L + ' cm on the plan is ' + L + ' groups of ' + s2 + ' m.' } },
          { kind: 'do', type: 'num', lab: 'Real width =', unit: 'm', q: 'Real width = ' + W + ' × ' + s2 + ' = ? m', ans: [RW], hint: 'Same scale, same move.', why: en.eq(W + ' × ' + s2 + ' = ' + RW), trap: { v: [r2(W / s2), W], say: 'Multiply by the scale, as for the length.' } },
          { kind: 'decide', key: 'area-real', type: 'mc', q: 'How do you find the real area?', choices: ['Multiply the real length by the real width', 'Find the plan area, then multiply it by ' + s2, 'Add the real length and width'], ans: 0,
            hint: 'Area is length × width. Which lengths are in metres?', why: 'Use real lengths: ' + RL + ' m × ' + RW + ' m. (The plan area × ' + s2 + ' scales only one direction.)' },
          { kind: 'do', type: 'num', final: 1, lab: 'Real area =', unit: 'm²', q: 'Real area = ' + RL + ' × ' + RW + ' = ? m' + SQ, ans: [RA], hint: 'Multiply the two real lengths.', why: en.eq(RL + ' × ' + RW + ' = ' + RA) + 'The real area is ' + RA + ' m' + SQ + '. Check: plan area ' + PA + ' cm' + SQ + ' × ' + s2 + ' × ' + s2 + ' = ' + RA + ' ✓',
            trap: { v: [r2(PA * s2), PA], say: 'That multiplies the area by the scale only once. Area scales in two directions: × ' + s2 + ' × ' + s2 + ', or use the real length and width.' } }
        ],
        verify: function () { return Math.abs(PA * s2 * s2 - RA) < 1e-9 && Math.abs(RL / s2 - L) < 1e-9; }
      };
    }
    // level 3: redraw at a new scale (1 cm : a m becomes 1 cm : b m), then the area scale factor
    var P = R.pick([[2, 4], [4, 2], [3, 6], [6, 3], [2, 6], [6, 2]]), a = P[0], b = P[1], l = a * b / gcd(a, b), lo = Math.min(a, b), X, Y, guard = 0;
    do { X = l * R.i(1, 4); Y = l * R.i(1, 3); guard++; } while ((X <= Y || X / lo > 9 || Y / lo > 5 || Math.max(X, Y) / Math.max(a, b) < 1) && guard < 60);
    if (X <= Y || X / lo > 9 || Y / lo > 5) { X = l * 2; Y = l; }
    var oL = X / a, oW = Y / a, nL = X / b, nW = Y / b, f = a / b, F = f * f, fT = frac(a, b), FT = frac(a * a, b * b);
    return {
      q: 'A ' + room + ' plan is drawn at <b>1 cm : ' + a + ' m</b>, <b>' + oL + ' cm</b> by <b>' + oW + ' cm</b>. It is redrawn at <b>1 cm : ' + b + ' m</b>. Find the new plan length and width, and how many times the old plan\'s area the new plan\'s area is.',
      fig: { manip: { w: oL, h: oW, s: a, ruler: true, len: 1 } },
      steps: [
        { kind: 'decide', key: 'redraw', type: 'mc', q: 'What do you find first?', choices: ['The real sizes, using the old scale', 'The new plan sizes, by multiplying by ' + b, 'The new plan sizes, by adding ' + (b - a)], ans: 0,
          hint: 'The real ' + room + ' does not change. Get to real metres, then back to a plan.', why: 'Go through the real size: old plan → real → new plan.' },
        { kind: 'do', type: 'num', lab: 'Real length =', unit: 'm', q: 'Real length = ' + oL + ' × ' + a + ' = ? m', ans: [X], hint: 'Old plan to real: multiply by ' + a + '.', why: en.eq(oL + ' × ' + a + ' = ' + X) + 'Real width: ' + oW + ' × ' + a + ' = ' + Y + ' m.' },
        { kind: 'decide', key: 'real-plan', type: 'mc', q: 'Now real to the new plan (1 cm : ' + b + ' m). What do you do to ' + X + ' m?', choices: ['Divide by ' + b, 'Multiply by ' + b, 'Subtract ' + b], ans: 0,
          hint: 'How many ' + b + ' m pieces fit in ' + X + ' m? Each piece is 1 cm.', why: 'Real to plan: divide by the scale.' },
        { kind: 'do', type: 'num', final: 1, lab: 'New length =', unit: 'cm', q: 'New plan length = ' + X + ' ÷ ' + b + ' = ? cm', ans: [nL], hint: 'Count the ' + b + ' m pieces in ' + X + ' m.', why: en.eq(X + ' ÷ ' + b + ' = ' + nL) + 'The new length is ' + nL + ' cm.',
          trap: { v: [X * b, oL * b], say: 'Real to plan divides by the scale, and you start from the real length.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'New width =', unit: 'cm', q: 'New plan width = ' + Y + ' ÷ ' + b + ' = ? cm', ans: [nW], hint: 'Same move as the length.', why: en.eq(Y + ' ÷ ' + b + ' = ' + nW), trap: { v: [Y * b, oW * b], say: 'Divide the real width by the new scale.' } },
        { kind: 'do', type: 'num', lab: 'Length factor =', q: 'Each new length is how many times the old one? ' + nL + ' ÷ ' + oL + ' = ? (A fraction like 1/2 is fine.)', ans: [f], hint: 'New length over old length.', why: eq(nL + ' ÷ ' + oL + ' = ' + fT) },
        { kind: 'decide', key: 'area-factor', type: 'mc', q: 'Lengths are × ' + fT + '. What happens to the area?', choices: ['× ' + fT + ' × ' + fT + ': both length and width change', '× ' + fT + ', the same as the lengths', '× 2 × ' + fT], ans: 0,
          hint: 'Area is length × width, and both of them change.', why: 'Area uses two lengths, so the area factor is the length factor squared.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Area factor =', q: 'The new plan\'s area is how many times the old? ' + fT + ' × ' + fT + ' = ?', ans: [F], hint: 'Square the length factor.', why: eq('(' + fT + ')' + SQ + ' = ' + FT) + 'Check: ' + nL + ' × ' + nW + ' = ' + nL * nW + ' cm' + SQ + ', and ' + oL * oW + ' × ' + FT + ' = ' + nL * nW + ' ✓',
          trap: { v: [f], say: 'That is the length factor. Area uses two lengths, so square it.' } }
      ],
      verify: function () { return Math.abs(nL * nW / (oL * oW) - F) < 1e-9 && nL * b === oL * a && Number.isInteger(nL) && Number.isInteger(oL); }
    };
  }

  SK['g-scale'] = {
    id: 'g-scale', area: 'G', name: 'Scale drawings', full: 'Scale drawings',
    manip: manip, gen: gen,
    hook: {
      q: 'On a map, <b>1 cm</b> stands for <b>2 km</b>. Two towns are <b>6 cm</b> apart on the map. How far apart are they really?',
      fig: { manip: { line: true, w: 6, s: 2, unit: 'km', labels: ['6 cm'], names: ['Ash', 'Bay'] } },
      choices: ['3 km', '12 km', '8 km'], ans: 1,
      after: '12 km: each of the 6 centimetres stands for 2 km, so 6 × 2 = 12. A map is a <b>scale drawing</b>: every length is shrunk by the same scale. Here is how to use one.'
    },
    notes: [
      { text: 'A <b>scale drawing</b> shows a real object with every length shrunk by the same amount. The scale 1 cm : 3 m means 1 cm on the plan stands for 3 m in real life.',
        blank: { type: 'type', text: 'At 1 cm : 3 m, each centimetre on the plan stands for {{0}} m', ans: [3], no: 'Read the scale: the number after the colon is the real length for 1 cm.' },
        keep: 'Scale 1 cm : 3 m: each 1 cm on the plan stands for {{0}} m in real life.' },
      { text: 'Measure the room on this plan: drag the red end of the ruler to the end of the room\'s length.',
        manip: { w: 5, h: 3, s: 3, labels: false, ruler: true, len: 1 },
        blank: { type: 'manip', check: function (st) { return st.dir === 'h' && st.len === 5; }, ans: '5 cm', fill: function (m) { m.set({ dir: 'h', len: 5 }); }, no: 'Stretch the ruler until its end lines up with the right side of the room.' },
        keep: 'Measure the plan in cm first.' },
      { text: 'Your ruler says 5 cm. Each centimetre is 3 m.', blank: { type: 'type', text: 'Real length = 5 × 3 = {{0}} m', ans: [15], no: '5 groups of 3 m.' },
        keep: 'Plan 5 cm at 1 cm : 3 m → real 5 × 3 = {{0}} m.' },
      { text: 'Press <b>↻ Turn the ruler</b> and measure the room\'s width the same way.',
        manip: { w: 5, h: 3, s: 3, labels: false, ruler: true, convert: true, len: 1 },
        blank: { type: 'type', text: 'Width: {{0}} cm on the plan, so {{1}} m in real life', ans: [3, 9], no: 'Turn the ruler, stretch it down the room\'s side, then multiply by 3.' },
        keep: 'Width: {{0}} cm on the plan → {{1}} m real.' },
      { text: 'Going from the plan to real life makes numbers bigger; going from real life to the plan makes them smaller. Which is right?',
        blank: { type: 'choose', choices: ['Plan → real: multiply by the scale. Real → plan: divide', 'Plan → real: divide by the scale. Real → plan: multiply', 'Plan → real: add the scale'], ans: 0, no: 'At 1 cm : 3 m, 5 cm became 15 m: that was × 3.' },
        keep: 'Plan → real: <b>× the scale</b>. Real → plan: <b>÷ the scale</b>.' },
      { text: 'The scale is 1 cm : 2 m. Ana says a 4 cm wall on the plan is 8 cm long in real life. Spot the mistake.',
        blank: { type: 'choose', choices: ['There is no mistake', 'The unit: 4 cm on the plan is 8 m in real life', 'The number: it should be 2 cm'], ans: 1, no: 'The scale turns centimetres on the plan into metres in real life.' },
        keep: 'Trap: keep track of units. Plan lengths are in cm, real lengths in m.' },
      { text: 'The room is 15 m by 9 m in real life. Area is length × width, using the real lengths.',
        blank: { type: 'type', text: 'Real area = 15 × 9 = {{0}} m' + SQ, ans: [135], no: 'Multiply the two real lengths: 15 × 9.' },
        keep: 'Real area = real length × real width = 15 × 9 = {{0}} m' + SQ + '.' },
      { text: 'The plan area is 5 × 3 = 15 cm' + SQ + '. Sam says the real area is 15 × 3 = 45 m' + SQ + '. What went wrong?',
        blank: { type: 'choose', choices: ['Both the length and the width are × 3, so the area is × 3 × 3 = × 9', 'Nothing: the area is × 3 like the lengths', 'He should divide by 3'], ans: 0, no: '15 × 9 = 135, not 45. Each direction is scaled by 3.' },
        keep: 'Trap: area scales by the scale <b>squared</b> (× 3 × 3), not by the scale.' }
    ],
    example: {
      q: 'A park plan uses the scale <b>1 cm : 5 m</b>. On the plan the park is <b>4.5 cm</b> by <b>2 cm</b>. Find its real length, width and area.',
      fig: { manip: { w: 4.5, h: 2, s: 5 } },
      steps: [
        { type: 'mc', q: 'What comes first?', choices: ['Multiply each plan length by 5', 'Divide each plan length by 5', 'Find the plan area and multiply by 5'], ans: 0 },
        { type: 'num', q: 'Real length = 4.5 × 5 = ? m', ans: [22.5] },
        { type: 'num', q: 'Real width = 2 × 5 = ? m', ans: [10] },
        { type: 'mc', q: 'How do you find the real area?', choices: ['Real length × real width', 'Plan area × 5', 'Real length + real width'], ans: 0 },
        { type: 'num', q: 'Real area = 22.5 × 10 = ? m' + SQ, ans: [225] }
      ],
      whys: ['Plan to real: multiply by the scale, one length at a time.', eq('4.5 × 5 = 22.5') + 'The real length is 22.5 m.', eq('2 × 5 = 10') + 'The real width is 10 m.', 'Area uses the real lengths. (Plan area × 5 would scale only one direction.)', eq('22.5 × 10 = 225') + 'The real area is 225 m' + SQ + '. Check: 9 cm' + SQ + ' × 5 × 5 = 225 ✓']
    },
    summaryTitle: 'Scale drawings'
  };
})();
