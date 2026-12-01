/* Skill: Angle measure is additive (sp-angle-measure).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a protractor manipulative, guided
   practice in decide / do steps, then On your own. Problems are generated fresh each time; every answer is computed
   and then checked a second way before it is used. */
(function () {
  'use strict';
  var ID = 'sp-angle-measure';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };   // an italic variable
  var NAMES = [['A', 'B', 'C', 'O'], ['P', 'S', 'R', 'Q'], ['D', 'E', 'F', 'G'], ['K', 'L', 'M', 'N'], ['T', 'U', 'W', 'V']];

  var CSS = [
    '.am-manip{margin:10px 0;max-width:560px}.am-manip.full{max-width:430px}',
    '.am-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF7EC);border-radius:12px;touch-action:none;-webkit-user-select:none;user-select:none}',
    '.am-pro{fill:rgba(91,150,230,.10);stroke:#55607A;stroke-width:1.5}',
    '.am-tk{stroke:#4A4560;stroke-width:1}',
    '.am-in{font:700 11px var(--ui,system-ui,sans-serif);fill:#1F5FA8;text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:#F3F1EC;stroke-width:3px;stroke-linejoin:round}',
    '.am-out{font:700 11px var(--ui,system-ui,sans-serif);fill:#B0362A;text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:#F3F1EC;stroke-width:3px;stroke-linejoin:round}',
    '.am-key{font:700 12px var(--ui,system-ui,sans-serif);dominant-baseline:central}',
    '.am-ray{stroke:#1B1A22;stroke-width:3;stroke-linecap:round}',
    '.am-ray.dr{stroke:#6B33B8}',
    '.am-o{fill:#1B1A22}',
    '.am-nm{font:700 17px "STIX Two Text","Times New Roman",serif;fill:#1B1A22;text-anchor:middle;dominant-baseline:central}',
    '.am-arc{fill:none;stroke:#2E7D5B;stroke-width:2.5}',
    '.am-arc.wh{stroke:#6B5BA8;stroke-width:2}',
    '.am-arc.q{stroke:#B86A00;stroke-dasharray:5 4}',
    '.am-al{font:700 14px var(--ui,system-ui,sans-serif);fill:#1E6B47;text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:#FBF7EC;stroke-width:5px;stroke-linejoin:round}',
    '.am-al.wh{fill:#4E3F94}.am-al.q{fill:#9A5200}',
    '.am-sq{fill:none;stroke:#1B1A22;stroke-width:2}',
    '.am-h{fill:#FFC94A;stroke:#1B1A22;stroke-width:2.5;cursor:grab}',
    '.am-h:focus{outline:none;stroke:#E8584C;stroke-width:4}',
    '.am-nts{font:italic 600 13px var(--ui,system-ui,sans-serif);fill:#4A4560}',
    '.am-read{font-size:15px;margin-top:6px;min-height:1.3em}',
    '.am-tip{font-size:13px;color:var(--muted);margin-top:4px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the manipulative: rays from a vertex, with an optional protractor ----------------
     cfg: { rays: [degrees, counter-clockwise from the right; rays[0] stays put], names: ['A','B','C'], v: 'O' (vertex),
            drag: [indices of rays the student can drag], protractor (both scales), full (a whole turn instead of a half),
            arcs: [{ f, t, lab ('47°', '?', or 'live'), wh (the whole angle, drawn further out) }], sq (index of an arc
            marked as a right angle), nts (say "not drawn to scale"), rot (turn the whole figure), still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', full = !!cfg.full;
    var W = full ? 440 : 540, H = full ? 440 : 300, cx = W / 2, cy = full ? 220 : 258, RP = full ? 150 : 196, rot = cfg.rot || 0;
    var rays = (cfg.rays || [0, 60]).slice(), names = cfg.names || ['A', 'B', 'C'], V = cfg.v || 'O';
    var drag = cfg.still ? [] : (cfg.drag || []), locked = false;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'am-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'am-read'; read.setAttribute('aria-live', 'polite');
    function P(deg, r) { var t = (deg + rot) * Math.PI / 180; return [cx + r * Math.cos(t), cy - r * Math.sin(t)]; }
    function meas(i, j) { var d = rays[j] - rays[i]; if (d <= 0) d += 360; return d; }   // from ray i counter-clockwise to ray j
    function nm(i, j) { return '∠' + names[i] + V + names[j]; }
    function arcPath(a0, a1, r) { var p = P(a0, r), q = P(a1, r); return 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 0 ' + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }
    function draw() {
      var ae = typeof document !== 'undefined' && document.activeElement, fi = ae && ae.getAttribute && svg.contains(ae) ? ae.getAttribute('data-i') : null;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var d, p, q;
      if (cfg.nts) svg.appendChild(sv('text', { 'class': 'am-nts', x: 12, y: 22 }, 'Not drawn to scale'));
      // arcs and their labels
      (cfg.arcs || []).forEach(function (a) {
        var a0 = rays[a.f], a1 = a0 + meas(a.f, a.t), r = a.wh ? (full ? 96 : 104) : (full ? 64 : 58), m = meas(a.f, a.t);
        var lab = a.lab === 'live' ? m + '°' : a.lab, isQ = lab === '?';
        svg.appendChild(sv('path', { 'class': 'am-arc' + (a.wh ? ' wh' : '') + (isQ ? ' q' : ''), d: arcPath(a0, a1, r) }));
        if (lab) {
          var lr = r + 22 + Math.max(0, 28 - m) * 1.6, pt = P((a0 + a1) / 2, lr);
          svg.appendChild(sv('text', { 'class': 'am-al' + (a.wh ? ' wh' : '') + (isQ ? ' q' : ''), x: pt[0].toFixed(1), y: pt[1].toFixed(1) }, lab));
        }
      });
      if (cfg.sq != null) {   // a right-angle mark
        var s0 = rays[cfg.sq], k = 16, A1 = P(s0, k), A2 = P(s0 + 90, k), A3 = [A1[0] + A2[0] - cx, A1[1] + A2[1] - cy];
        svg.appendChild(sv('path', { 'class': 'am-sq', d: 'M' + A1[0] + ' ' + A1[1] + ' L' + A3[0] + ' ' + A3[1] + ' L' + A2[0] + ' ' + A2[1] }));
      }
      // rays, names, the vertex
      var tip = full ? RP + 6 : RP + 12;
      rays.forEach(function (r, i) {
        var e = P(r, tip);
        svg.appendChild(sv('line', { 'class': 'am-ray' + (drag.indexOf(i) >= 0 ? ' dr' : ''), x1: cx, y1: cy, x2: e[0].toFixed(1), y2: e[1].toFixed(1) }));
        var t = P(r, tip + 22); svg.appendChild(sv('text', { 'class': 'am-nm', x: t[0].toFixed(1), y: t[1].toFixed(1) }, names[i]));
      });
      if (cfg.protractor && !full) {   // a half protractor: inner (blue) scale is 0 on the right, outer (red) scale is 0 on the left
        p = P(0, RP); q = P(180, RP);
        svg.appendChild(sv('path', { 'class': 'am-pro', d: 'M' + p[0] + ' ' + p[1] + ' A' + RP + ' ' + RP + ' 0 0 0 ' + q[0] + ' ' + q[1] + ' Z' }));
        for (d = 0; d <= 180; d++) {
          var len = d % 10 === 0 ? 14 : d % 5 === 0 ? 9 : 5; p = P(d, RP); q = P(d, RP - len);
          svg.appendChild(sv('line', { 'class': 'am-tk', x1: p[0].toFixed(1), y1: p[1].toFixed(1), x2: q[0].toFixed(1), y2: q[1].toFixed(1) }));
          if (d % 10 === 0) {
            var ny = d === 0 || d === 180 ? -9 : 0; p = P(d, RP - 24); p[1] += ny; svg.appendChild(sv('text', { 'class': 'am-out', x: p[0].toFixed(1), y: p[1].toFixed(1) }, String(180 - d)));
            p = P(d, RP - 42); p[1] += ny; svg.appendChild(sv('text', { 'class': 'am-in', x: p[0].toFixed(1), y: p[1].toFixed(1) }, String(d)));
          }
        }
        svg.appendChild(sv('text', { 'class': 'am-key', x: 10, y: H - 12, fill: '#B0362A' }, 'red: outer scale, 0 on the left'));
        svg.appendChild(sv('text', { 'class': 'am-key', x: W - 10, y: H - 12, fill: '#1F5FA8', 'text-anchor': 'end' }, 'blue: inner scale, 0 on the right'));
      }
      svg.appendChild(sv('circle', { 'class': 'am-o', cx: cx, cy: cy, r: 4 }));
      var ov = P(rot + (full ? 0 : 0), 0); svg.appendChild(sv('text', { 'class': 'am-nm', x: ov[0], y: ov[1] + (full ? 20 : 18) }, V));
      if (!locked) drag.forEach(function (i) {
        var e = P(rays[i], tip);
        var h = sv('circle', { 'class': 'am-h', cx: e[0].toFixed(1), cy: e[1].toFixed(1), r: 11, tabindex: '0', role: 'slider', 'data-i': i, 'aria-valuemin': 0, 'aria-valuemax': full ? 359 : 180, 'aria-valuenow': rays[i],
          'aria-label': 'Ray ' + V + names[i] + ' at ' + rays[i] + ' degrees on the inner scale. Up or left arrow turns it 1 degree counter-clockwise, down or right arrow turns it back; Page Up and Page Down move 10.' });
        h.addEventListener('keydown', function (ev) {
          var dd = { ArrowUp: 1, ArrowLeft: 1, ArrowDown: -1, ArrowRight: -1, PageUp: 10, PageDown: -10 }[ev.key]; if (!dd) return;
          ev.preventDefault(); move(i, rays[i] + dd);
        });
        svg.appendChild(h);
      });
      svg.setAttribute('aria-label', 'Rays ' + rays.map(function (r, i) { return V + names[i]; }).join(', ') + ' from vertex ' + V + (cfg.protractor ? ', on a protractor' : '') +
        ((cfg.arcs || []).filter(function (a) { return a.lab && a.lab !== 'live'; }).map(function (a) { return '. ' + nm(a.f, a.t) + (a.lab === '?' ? ' is unknown' : ' is ' + a.lab.replace('°', ' degrees')); }).join('')));
      if (fi != null) { var nf = svg.querySelector('.am-h[data-i="' + fi + '"]'); if (nf) nf.focus(); }
      if (cfg.noRead) { read.innerHTML = ''; return; }
      var bits = [], n = rays.length, hide = cfg.hideRead || [];
      for (var i = 0; i < (full ? n : n - 1); i++) { var j = (i + 1) % n; if (hide.indexOf(i) < 0) bits.push(nm(i, j) + ' = <b>' + meas(i, j) + '°</b>'); }
      if (!full && n > 2) bits.push(nm(0, n - 1) + ' = <b>' + meas(0, n - 1) + '°</b>');
      if (full) bits.push('all the way around: <b>360°</b>');
      read.innerHTML = bits.join(' · ');
    }
    function move(i, deg) {
      if (locked) return; var n = rays.length;
      var lo = i > 0 ? rays[i - 1] + 1 : 0, hi = i < n - 1 ? rays[i + 1] - 1 : (full ? 359 : 180);
      rays[i] = Math.max(lo, Math.min(hi, Math.round(deg))); draw();
    }
    // dragging a ray's round handle: it turns about the vertex and snaps to whole degrees
    var dragging = -1;
    function degAt(e) {
      var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
      var d = Math.atan2(cy - y, x - cx) * 180 / Math.PI - rot; d = ((d % 360) + 360) % 360;
      if (!full && d > 180) d = d > 270 ? 0 : 180;
      return d;
    }
    svg.addEventListener('pointerdown', function (e) {
      if (locked || !drag.length) return;
      var i = e.target.getAttribute && e.target.getAttribute('data-i');
      if (i == null) {   // a press near a draggable ray grabs it
        var d = degAt(e), best = -1, bd = 12; drag.forEach(function (k) { var g = Math.abs(rays[k] - d); if (g < bd) { bd = g; best = k; } }); if (best < 0) return; i = best;
      }
      dragging = +i; svg.setPointerCapture(e.pointerId); move(dragging, degAt(e)); e.preventDefault();
    });
    svg.addEventListener('pointermove', function (e) { if (dragging >= 0) move(dragging, degAt(e)); });
    svg.addEventListener('pointerup', function () { dragging = -1; });
    var node = document.createElement('div'); node.className = 'am-manip' + (full ? ' full' : ''); node.appendChild(svg); node.appendChild(read);
    if (drag.length) { var tp = document.createElement('div'); tp.className = 'am-tip'; tp.textContent = 'Drag a round handle to turn its ray (or tab to it and use the arrow keys).'; node.appendChild(tp); }
    draw();
    return {
      node: node, get: function () { return { rays: rays.slice() }; },
      set: function (o) { if (locked || !o || !o.rays) return; rays = o.rays.slice(); draw(); },
      lock: function () { locked = true; draw(); }
    };
  }

  /* ---------------- helpers for problems ---------------- */
  function shuffle(R, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R.f() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function opts(R, s, right, wrongs) { s.choices = shuffle(R, [right].concat(wrongs)); s.ans = s.choices.indexOf(right); return s; }
  function others(list, ans) { var o = []; list.forEach(function (x) { if (x > 0 && x !== ans && o.indexOf(x) < 0) o.push(x); }); return o; }
  // drawn sizes near the real ones but not equal, so a figure with an unknown is never a ruler for the answer
  function wobble(R, d, lo) { var w = d + (R.f() < .5 ? -1 : 1) * R.i(7, 14); return Math.max(lo, w); }

  /* ---------------- the problems ----------------
     level 1 (Emerging): read two rays on a protractor, then subtract to find the angle between them.
     level 2 (Developed): a whole angle split in two, one part known: find the other.
     level 3 (Deep, stretch): three angles around a point, two known: find the third. */
  function gen(level, R) {
    var en = E(), N = R.pick(NAMES), Vx = N[3], a1 = N[0], b1 = N[1], c1 = N[2];
    var ang = function (p, q) { return '∠' + p + Vx + q; };
    if (level === 1) {
      var a, b, tries = 0;
      do { a = 5 * R.i(4, 22); b = 5 * R.i(4, 30); tries++; } while ((a + b > 170 || a === 90 || a + b === 90 || a === b || b === 90) && tries < 200);
      var AB = ang(a1, b1), AC = ang(a1, c1), BC = ang(b1, c1), rayA = Vx + a1;
      var fig1 = { manip: { rays: [0, a, a + b], names: [a1, b1, c1], v: Vx, protractor: true, noRead: true, arcs: [{ f: 1, t: 2, lab: '?' }] } };
      return {
        q: 'Ray ' + Vx + b1 + ' splits ' + AC + '. Use the protractor to find <b>' + BC + '</b>.',
        fig: fig1,
        steps: [
          opts(R, { kind: 'decide', key: 'which-scale', type: 'mc', q: 'Ray ' + rayA + ' lies along the bottom edge on the right. Which scale do you read?',
            hint: 'Follow ray ' + rayA + ' to the edge of the protractor. Which colour has a 0 there?', why: 'Ray ' + rayA + ' sits on the blue 0, so every reading for this angle uses the blue inner scale.' },
            'The inner (blue) scale: it is 0 where ray ' + rayA + ' is', ['The outer (red) scale: it has the bigger numbers', 'Either one: both scales give the same angle']),
          { kind: 'do', type: 'num', lab: AB + ' =', unit: '°', q: 'Read ' + AB + ' on the inner scale. What is it?', ans: [a],
            hint: 'Find where ray ' + Vx + b1 + ' crosses the blue numbers. Small marks are 1° apart, longer ones every 5°.', why: en.eq(AB + ' = ' + a + '°'),
            trap: { v: [180 - a], say: 'That is the red outer scale. Ray ' + rayA + ' starts at the blue 0, so read the blue numbers.' } },
          { kind: 'do', type: 'num', lab: AC + ' =', unit: '°', q: 'Read ' + AC + ' on the inner scale. What is it?', ans: [a + b],
            hint: 'Now follow ray ' + Vx + c1 + ' to the blue numbers.', why: en.eq(AC + ' = ' + (a + b) + '°'),
            trap: { v: [180 - a - b], say: 'That is the red outer scale. Keep reading the blue numbers, which start at 0 on ray ' + rayA + '.' } },
          opts(R, { kind: 'decide', key: 'subtract', type: 'mc', q: AB + ' and ' + BC + ' together make ' + AC + '. How do you find ' + BC + '?',
            hint: BC + ' is the part of ' + AC + ' that ' + AB + ' does not cover.', why: en.eq(BC + ' = ' + AC + ' − ' + AB) },
            'Subtract: ' + AC + ' − ' + AB, ['Add: ' + AC + ' + ' + AB, 'Read ray ' + Vx + b1 + ' on the outer scale']),
          { kind: 'do', type: 'num', final: 1, lab: BC + ' =', unit: '°', q: BC + ' = ' + (a + b) + '° − ' + a + '°. What is ' + BC + '?', ans: [b],
            hint: 'Count up from ' + a + ' to ' + (a + b) + '.',
            why: '<div>' + en.eq(BC + ' = ' + (a + b) + '° − ' + a + '°') + en.eq(BC + ' = ' + b + '°') + 'Check: ' + a + '° + ' + b + '° = ' + (a + b) + '° ✓</div>',
            trap: { v: [2 * a + b], say: 'You added. ' + BC + ' is only part of ' + AC + ', so subtract.' } }
        ],
        verify: function () { var r = fig1.manip.rays; return r[2] - r[1] === b && a + b === r[2] && b > 0; }
      };
    }
    if (level === 2) {
      var Wh, k, x, t2 = 0;
      do { Wh = R.i(70, 170); k = R.i(15, Wh - 15); x = Wh - k; t2++; } while ((x === 90 || k === 90 || x === k || Math.abs(x - k) < 6) && t2 < 200);
      var unkFirst = R.f() < .4;   // which part is missing
      var KN = unkFirst ? ang(b1, c1) : ang(a1, b1), UN = unkFirst ? ang(a1, b1) : ang(b1, c1), WN = ang(a1, c1);
      var pk = wobble(R, k, 22), px = wobble(R, x, 22), sc = Math.min(1, 172 / (pk + px));
      pk = Math.round(pk * sc); px = Math.round(px * sc);
      var first = unkFirst ? px : pk;
      var arcs = [{ f: 0, t: 2, lab: Wh + '°', wh: 1 }, { f: 0, t: 1, lab: unkFirst ? '?' : k + '°' }, { f: 1, t: 2, lab: unkFirst ? k + '°' : '?' }];
      return {
        q: 'Ray ' + Vx + b1 + ' splits ' + WN + ' into two angles. ' + WN + ' = ' + Wh + '° and ' + KN + ' = ' + k + '°. Find <b>' + UN + '</b>.',
        fig: { manip: { rays: [0, first, pk + px], names: [a1, b1, c1], v: Vx, arcs: arcs, nts: true, noRead: true, rot: R.i(0, 4) * 2 } },
        steps: [
          opts(R, { kind: 'decide', key: 'part-whole', type: 'mc', q: 'How are the three angles related?',
            hint: 'Ray ' + Vx + b1 + ' is inside ' + WN + ': the two smaller angles fill the big one with no gap.', why: en.eq((unkFirst ? UN + ' + ' + KN : KN + ' + ' + UN) + ' = ' + WN) },
            (unkFirst ? UN + ' + ' + KN : KN + ' + ' + UN) + ' = ' + WN, [KN + ' + ' + WN + ' = ' + UN, UN + ' = 90°, because it looks like a right angle']),
          opts(R, { kind: 'do', type: 'mc', q: 'Let ' + v('x') + ' be the size of ' + UN + ' in degrees. Which equation fits the figure?',
            hint: 'The two parts add up to the whole, ' + Wh + '°.', why: '<div>Let ' + v('x') + ' = ' + UN + '.' + en.eq(k + ' + ' + v('x') + ' = ' + Wh) + '</div>' },
            k + ' + ' + v('x') + ' = ' + Wh, [k + ' + ' + Wh + ' = ' + v('x'), v('x') + ' − ' + k + ' = ' + Wh]),
          opts(R, { kind: 'decide', key: 'undo-add', type: 'mc', q: 'How do you get ' + v('x') + ' on its own?',
            hint: v('x') + ' has ' + k + ' added to it. Do the opposite to both sides.', why: en.eq(v('x') + ' = ' + Wh + ' − ' + k) },
            'Subtract ' + k + ' from both sides', ['Add ' + k + ' to both sides', 'Subtract ' + Wh + ' from both sides']),
          { kind: 'do', type: 'num', final: 1, lab: UN + ' =', unit: '°', q: v('x') + ' = ' + Wh + ' − ' + k + '. What is ' + UN + '?', ans: [x],
            hint: 'Count up from ' + k + ' to ' + Wh + '.',
            why: '<div>' + en.eq(v('x') + ' = ' + x) + 'So ' + UN + ' = ' + x + '°. Check: ' + k + '° + ' + x + '° = ' + Wh + '° ✓</div>',
            trap: { v: [Wh + k], say: 'You added. ' + UN + ' is a part of the ' + Wh + '° angle, so it must be smaller than ' + Wh + '°: subtract.' } }
        ],
        verify: function () { return k + x === Wh && Wh - k === x && x > 0 && x < Wh; }
      };
    }
    // level 3: three angles around a point
    var A, B, C, t3 = 0, right = R.f() < .35;
    do { A = right ? 90 : R.i(50, 170); B = R.i(50, 360 - A - 50); C = 360 - A - B; t3++; } while ((C < 50 || C === 90 || C === 180 || B === 90 || A + B === 180 || C === A || C === B || A === B) && t3 < 300);
    var dA = right ? 90 : wobble(R, A, 45), dB = wobble(R, B, 45);
    if (360 - dA - dB < 45) { dB = 360 - dA - 45; }
    var AB3 = ang(a1, b1), BC3 = ang(b1, c1), CA3 = ang(c1, a1);
    return {
      q: 'Three angles meet at point ' + Vx + ' and fill the space all the way around it. ' + (right ? AB3 + ' is a right angle and ' : AB3 + ' = ' + A + '° and ') + BC3 + ' = ' + B + '°. Find <b>' + CA3 + '</b>.',
      fig: { manip: { full: true, rays: [0, dA, dA + dB], names: [a1, b1, c1], v: Vx, nts: true, noRead: true, sq: right ? 0 : null, rot: R.i(0, 35) * 10,
        arcs: (right ? [] : [{ f: 0, t: 1, lab: A + '°' }]).concat([{ f: 1, t: 2, lab: B + '°' }, { f: 2, t: 0, lab: '?' }]) } },
      steps: [
        opts(R, { kind: 'decide', key: 'full-turn', type: 'mc', q: 'The three angles go all the way around point ' + Vx + '. What do they add up to?',
          hint: 'Turn all the way around a point and back to where you started.', why: 'Angles around a point make one full turn: 360°.' },
          '360°', ['180°', '90°']),
        { kind: 'do', type: 'num', lab: 'Sum =', unit: '°', q: 'Add the two angles you know: ' + A + '° + ' + B + '°. What do you get?', ans: [A + B],
          hint: right ? 'A right angle is 90°.' : 'Add the two labels.', why: en.eq(A + '° + ' + B + '° = ' + (A + B) + '°') },
        opts(R, { kind: 'decide', key: 'rest-of-turn', type: 'mc', q: 'How do you find ' + CA3 + '?',
          hint: CA3 + ' is whatever is left of the full turn.', why: '<div>Let ' + v('x') + ' = ' + CA3 + '.' + en.eq(v('x') + ' = 360 − ' + (A + B)) + '</div>' },
          'Subtract ' + (A + B) + '° from 360°', ['Subtract ' + (A + B) + '° from 180°', 'Add ' + (A + B) + '° and 360°']),
        { kind: 'do', type: 'num', final: 1, lab: CA3 + ' =', unit: '°', q: 'What is ' + CA3 + '?', ans: [C],
          hint: 'Subtract the sum from the full turn.',
          why: '<div>' + en.eq(v('x') + ' = ' + C) + 'So ' + CA3 + ' = ' + C + '°. Check: ' + A + '° + ' + B + '° + ' + C + '° = 360° ✓</div>',
          trap: { v: others([180 - A - B, A + B - 180], C), say: 'That uses 180°, the angle on a straight line. These angles go all the way around the point: 360°.' } }
      ],
      verify: function () { return A + B + C === 360 && C === 360 - (A + B) && C > 0; }
    };
  }

  SK[ID] = {
    id: ID, area: 'SP', name: 'Angle measure', full: 'Angle measure is additive',
    manip: manip, gen: gen,
    hook: {
      q: 'Two friends measure this angle with a protractor. Ana says <b>40°</b>. Ben says <b>140°</b>. Who is right?',
      fig: { manip: { rays: [0, 40], names: ['A', 'B'], protractor: true, noRead: true, still: true } },
      choices: ['Ana: 40°', 'Ben: 140°', 'Both: a protractor gives two answers'], ans: 0,
      after: 'Ana. Ray OA sits on the blue 0, so read the blue numbers: 40°. The angle is smaller than a right angle, so 140° can\'t be right. Today: read the right scale, and use the fact that angles <b>add</b>.'
    },
    notes: [
      { text: 'Angles are measured in degrees (°). Put the protractor\'s centre on the vertex O and line one ray up with a 0.',
        manip: { rays: [0, 60], names: ['A', 'B'], protractor: true, noRead: true, still: true },
        blank: { type: 'choose', choices: ['The inner (blue) scale', 'The outer (red) scale'], ans: 0, no: 'Look at the right-hand end of the protractor, where ray OA is: which colour shows 0 there?' },
        keep: 'Line one ray up with 0, then read the scale that is <b>0 on that ray</b>.' },
      { text: 'Now you measure. Drag ray OB so that ∠AOB = 47°.',
        manip: { rays: [0, 20], names: ['A', 'B'], protractor: true, drag: [1] },
        blank: { type: 'manip', check: function (s) { return s.rays[1] - s.rays[0] === 47; }, ans: '47°', fill: function (m) { m.set({ rays: [0, 47] }); }, no: 'Turn ray OB until the readout says ∠AOB = 47°: count up from 40 on the blue scale.' },
        keep: 'To make 47°, start at the 0 on one ray and count up to 47 on that same scale.' },
      { text: 'Sam measures this angle and says it is 130°. Is Sam right?',
        manip: { rays: [0, 50], names: ['A', 'B'], protractor: true, noRead: true, still: true, arcs: [{ f: 0, t: 1, lab: '?' }] },
        blank: { type: 'choose', choices: ['Yes: the ray points to 130', 'No: ray OA is on the blue 0, so it is 50°'], ans: 1, no: 'Sam read the red scale. This angle is smaller than a right angle, so it must be less than 90°.' },
        keep: 'Trap: reading the wrong scale. Check: an angle smaller than a right angle is less than 90°.' },
      { text: 'Ray OB splits ∠AOC = 130° into two angles. Drag OB and watch: the two parts always make 130°.',
        manip: { rays: [0, 30, 130], names: ['A', 'B', 'C'], protractor: true, drag: [1], arcs: [{ f: 0, t: 1, lab: 'live' }, { f: 1, t: 2, lab: 'live' }, { f: 0, t: 2, lab: '130°', wh: 1 }] },
        blank: { type: 'type', text: 'When ∠AOB = 47°, ∠BOC = {{0}}°', ans: [83], no: 'Drag OB to 47° and read ∠BOC, or work out 130 − 47.' },
        keep: 'Split 130° at 47°: the other part is {{0}}°.' },
      { text: 'This works for any ray inside an angle. Which statement is always true?',
        blank: { type: 'choose', choices: ['∠AOB + ∠BOC = ∠AOC', '∠AOB + ∠AOC = ∠BOC', '∠AOB = ∠BOC'], fmt: true, ans: 0, no: 'The two small angles fill the big one: part + part = whole.' },
        keep: '<div class="eqbox">∠AOB + ∠BOC = ∠AOC</div><br>Angle measure is <b>additive</b>: part + part = whole.' },
      { text: 'To find a missing part, subtract the part you know from the whole. ∠AOC = 150° and ∠AOB = 62°.',
        blank: { type: 'type', text: '∠BOC: 150° − 62° = {{0}}°', ans: [88], no: '150 − 62: take 60 away, then 2 more.' },
        keep: 'Missing part = whole − known part. 150° − 62° = {{0}}°.' },
      { text: 'A ray splits a 100° angle. One part looks square, so Lee says that part is 90°. Is Lee right?',
        blank: { type: 'choose', choices: ['Yes: it looks like a right angle', 'No: only a small square mark means 90°'], ans: 1, no: 'Figures are often not drawn to scale. Use the numbers, not how it looks.' },
        keep: 'Trap: don\'t assume a right angle. Only a small square mark (∟) means 90°.' },
      { text: 'All the way around a point is 360°, and a straight line is 180°. Drag rays OB and OC so that ∠AOB = 120° and ∠BOC = 100°.',
        manip: { full: true, rays: [0, 90, 200], names: ['A', 'B', 'C'], drag: [1, 2], arcs: [{ f: 0, t: 1, lab: 'live' }, { f: 1, t: 2, lab: 'live' }, { f: 2, t: 0, lab: 'live' }] },
        blank: { type: 'type', text: '120° + 100° + {{0}}° = 360°', ans: [140], no: 'The three angles make a full turn: 360 − 120 − 100.' },
        keep: 'Angles around a point add to <b>360°</b>; angles on a straight line add to <b>180°</b>. 120° + 100° + {{0}}° = 360°.' }
    ],
    example: {
      q: 'Ray QS splits ∠PQR into two angles. ∠PQR = 145° and ∠PQS = 58°. Find ∠SQR.',
      fig: { manip: { rays: [0, 70, 156], names: ['P', 'S', 'R'], v: 'Q', nts: true, noRead: true, arcs: [{ f: 0, t: 2, lab: '145°', wh: 1 }, { f: 0, t: 1, lab: '58°' }, { f: 1, t: 2, lab: '?' }] } },
      steps: [
        { type: 'mc', q: 'How are the three angles related?', choices: ['∠PQS + ∠SQR = ∠PQR', '∠PQS + ∠PQR = ∠SQR', '∠SQR = 90°'], ans: 0 },
        { type: 'mc', q: 'Let <i class="mv">x</i> be the size of ∠SQR in degrees. Which equation fits?', choices: ['58 + <i class="mv">x</i> = 145', '58 + 145 = <i class="mv">x</i>', '<i class="mv">x</i> − 58 = 145'], ans: 0 },
        { type: 'mc', q: 'How do you get <i class="mv">x</i> on its own?', choices: ['Subtract 58 from both sides', 'Add 58 to both sides', 'Subtract 145 from both sides'], ans: 0 },
        { type: 'num', q: '<i class="mv">x</i> = 145 − 58. What is <i class="mv">x</i>?', ans: [87] },
        { type: 'mc', q: 'Is 87° sensible?', choices: ['Yes: it is smaller than 145°, and 58 + 87 = 145', 'No: a part must be bigger than the whole'], ans: 0 }
      ],
      whys: ['The two parts fill the whole angle.' + '<div class="eqln">∠PQS + ∠SQR = ∠PQR</div>', '<div class="eqln">58 + <i class="mv">x</i> = 145</div>', 'Undo "+ 58" by subtracting 58 from both sides.<div class="eqln"><i class="mv">x</i> = 145 − 58</div>', '<div class="eqln"><i class="mv">x</i> = 87</div>So ∠SQR = 87°.', 'Check: 58° + 87° = 145° ✓ A part is always smaller than the whole.']
    },
    summaryTitle: 'Angle measure is additive'
  };
})();