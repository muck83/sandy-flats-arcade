/* Skill: Similar triangles and proportions (g-similar-triangles).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a scale-factor manipulative (two
   triangles, a slider for the scale factor, matching sides in matching colours and their ratios as stacked fractions),
   guided practice in decide / do steps, then On your own. Problems are generated fresh each time; every answer is
   computed and then checked a second way (cross-multiplying the proportion, or comparing the angles the sides make). */
(function () {
  'use strict';
  var ID = 'g-similar-triangles';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {};
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var X = v('x');
  var eq = function (h) { return window.SFA_ENGINE ? window.SFA_ENGINE.eq(h) : '<div class="eqln">' + h + '</div>'; };
  var F = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  function nt(n) {   // a number as text: whole, a short decimal, or a stacked fraction
    if (Math.abs(n - Math.round(n)) < 1e-9) return String(Math.round(n));
    if (Math.abs(n * 100 - Math.round(n * 100)) < 1e-9) return String(+n.toFixed(2));
    for (var d = 2; d <= 60; d++) if (Math.abs(n * d - Math.round(n * d)) < 1e-9) { var u = Math.round(n * d), g = gcd(u, d); return F(u / g, d / g); }
    return String(+n.toFixed(3));
  }
  var near = function (a, b) { return Math.abs(a - b) < 1e-9; };
  var C3 = ['#1F5FA8', '#B85C00', '#1E7A4F'];   // AB ↔ DE, BC ↔ EF, CA ↔ FD

  var CSS = [
    '.gs-manip{margin:10px 0;max-width:560px}',
    '.gs-svg{width:100%;height:auto;display:block;background:var(--paper,#F7F3E3);border-radius:12px;touch-action:none;-webkit-user-select:none;user-select:none}',
    '.gs-tri{fill:#8A2BB0;fill-opacity:.06;stroke:none}',
    '.gs-side{stroke-width:4;stroke-linecap:round;cursor:pointer}.gs-side.hi{stroke-width:8}',
    '.gs-ang{fill:none;stroke:#1B1A22;stroke-width:1.6}.gs-sq{fill:none;stroke:#1B1A22;stroke-width:1.8}',
    '.gs-pt{fill:#1B1A22}',
    '.gs-nm{font:700 17px "STIX Two Text","Times New Roman",serif;fill:#1B1A22;text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:#F7F3E3;stroke-width:4px}',
    '.gs-lab{font:700 15px var(--ui,system-ui,sans-serif);text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:#F7F3E3;stroke-width:5px;stroke-linejoin:round}',
    '.gs-it{font-family:"STIX Two Text","Times New Roman",serif;font-style:italic}',
    '.gs-gnd{stroke:#6B5B3A;stroke-width:3}.gs-obj{stroke:#1B1A22;stroke-width:5;stroke-linecap:round}.gs-ray{stroke:#C79A00;stroke-width:2.5;stroke-dasharray:7 5}.gs-sh{stroke:#5A5468;stroke-width:6;stroke-linecap:round;opacity:.55}',
    '.gs-tree{fill:#2E8F63;fill-opacity:.8}.gs-head{fill:#1B1A22}.gs-sun{fill:#FFC94A;stroke:#C79A00;stroke-width:2}',
    '.gs-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:8px;font-size:15px}',
    '.gs-ctl input[type=range]{width:200px;accent-color:#FFC94A}',
    '.gs-read{font-size:15px;margin-top:6px;min-height:1.3em;line-height:2}.gs-read .frac{font-size:15px}',
    '.gs-read .s0{color:#8FB8FF;font-weight:700}.gs-read .s1{color:#FFB25B;font-weight:700}.gs-read .s2{color:#7FE0AE;font-weight:700}',
    '.gs-tip{font-size:13px;color:var(--muted);margin-top:4px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the manipulative: two similar triangles ----------------
     cfg: { sides: [AB, BC, CA], k (scale factor), slider (k from ½ to 3), flip (draw △DEF mirrored), names: [6 letters],
            labs: { pre: [AB, BC, CA], img: [DE, EF, FD] } ('' hides, null shows the live length unless still or noRead),
            angles (mark matching angles with 1, 2, 3 arcs), mode: 'shadow' with { h, s1, H, s2, obj, labs: { h, s1, H, s2 } },
            still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var W = 560, H = 300, st = { k: cfg.k || 2, hi: -1 };
    var names = cfg.names || ['A', 'B', 'C', 'D', 'E', 'F'], sides = cfg.sides || [4, 5, 3], labs = cfg.labs || {};
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var q in at) e.setAttribute(q, at[q]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'gs-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'gs-read'; read.setAttribute('aria-live', 'polite');
    function labelText(el, s) { String(s).split(/([xh])/).forEach(function (part) { if (!part) return; if (part === 'x' || part === 'h') el.appendChild(sv('tspan', { 'class': 'gs-it' }, part)); else el.appendChild(document.createTextNode(part)); }); }
    function text(x, y, s, cls, color) { var t = sv('text', { 'class': cls, x: x.toFixed(1), y: y.toFixed(1) }); if (color) t.setAttribute('style', 'fill:' + color); labelText(t, s); svg.appendChild(t); }
    function shape() {   // A at the origin, B along the base, C from the side lengths
      var a = sides[0], b = sides[1], c = sides[2], x = (a * a + c * c - b * b) / (2 * a), y = Math.sqrt(Math.max(0, c * c - x * x));
      return [[0, 0], [a, 0], [x, y]];
    }
    function arcAt(V, P1, P2, n, rad) {
      var t1 = Math.atan2(-(P1[1] - V[1]), P1[0] - V[0]), t2 = Math.atan2(-(P2[1] - V[1]), P2[0] - V[0]), d = t2 - t1;
      while (d < 0) d += 2 * Math.PI; if (d > Math.PI) { var t = t1; t1 = t2; t2 = t; d = 2 * Math.PI - d; }
      for (var i = 0; i < n; i++) {
        var rr = rad + i * 5, p0 = [V[0] + rr * Math.cos(t1), V[1] - rr * Math.sin(t1)], p1 = [V[0] + rr * Math.cos(t1 + d), V[1] - rr * Math.sin(t1 + d)];
        svg.appendChild(sv('path', { 'class': 'gs-ang', d: 'M' + p0[0] + ' ' + p0[1] + ' A' + rr + ' ' + rr + ' 0 0 0 ' + p1[0] + ' ' + p1[1] }));
      }
    }
    function drawShadow() {
      var h = cfg.h, s1 = cfg.s1, Hh = cfg.H, s2 = cfg.s2, L = cfg.labs || {};
      // drawn as two similar triangles (the same sun angle), the person big enough to read: not to scale with each other
      var q = s1 / h, hp = 54, Hp = Math.min(205, (W - 150 - hp * q) / q), gy = H - 40;
      svg.appendChild(sv('line', { 'class': 'gs-gnd', x1: 10, y1: gy, x2: W - 10, y2: gy }));
      svg.appendChild(sv('circle', { 'class': 'gs-sun', cx: 26, cy: 26, r: 14 }));
      svg.appendChild(sv('text', { 'class': 'gs-lab', x: W - 14, y: 20, 'text-anchor': 'end', style: 'fill:#5A5468;font-size:12px;text-anchor:end' }, 'Not to scale'));
      [[72, hp, hp * q, L.h, L.s1, 'person'], [72 + hp * q + 60, Hp, Hp * q, L.H, L.s2, cfg.obj || 'tree']].forEach(function (o, i) {
        var bx = o[0], top = gy - o[1], tip = bx + o[2];
        svg.appendChild(sv('line', { 'class': 'gs-sh', x1: bx, y1: gy, x2: tip, y2: gy }));
        svg.appendChild(sv('line', { 'class': 'gs-ray', x1: bx, y1: top, x2: tip, y2: gy }));
        if (o[5] === 'tree') svg.appendChild(sv('ellipse', { 'class': 'gs-tree', cx: bx, cy: top + 22, rx: 22, ry: 26 }));
        svg.appendChild(sv('line', { 'class': 'gs-obj', x1: bx, y1: gy, x2: bx, y2: top }));
        if (o[5] === 'person') svg.appendChild(sv('circle', { 'class': 'gs-head', cx: bx, cy: top, r: 6 }));
        svg.appendChild(sv('path', { 'class': 'gs-sq', d: 'M' + (bx + 11) + ' ' + gy + ' V' + (gy - 11) + ' H' + bx }));
        arcAt([tip, gy], [bx, top], [bx, gy], 1, 22);
        if (o[3]) { text(bx - 10, (gy + top) / 2, o[3], 'gs-lab', '#174C88'); svg.lastChild.style.textAnchor = 'end'; }
        if (o[4]) text((bx + tip) / 2, gy + 20, o[4], 'gs-lab', '#5A4A2A');
      });
      svg.setAttribute('aria-label', 'A person and a ' + (cfg.obj || 'tree') + ' standing on flat ground, each with its shadow; the sun\'s rays make the same angle with the ground.');
      read.innerHTML = '';
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      if (cfg.mode === 'shadow') return drawShadow();
      var k = st.k, P = shape(), Q = P.map(function (p) { return [p[0] * k, p[1] * k]; });
      if (cfg.flip) { var a2 = sides[0] * k; Q = Q.map(function (p) { return [a2 - p[0], p[1]]; }); }
      var wsum = sides[0] * (1 + k) + Math.max(0, -Math.min(P[2][0], 0)) * (1 + k) + Math.max(0, P[2][0] - sides[0]) * (1 + k), hmax = Math.max(P[2][1], P[2][1] * k);
      var sc = Math.min((W - 156) / wsum, (H - 80) / hmax), base = H - 40;
      var x0 = 50 + Math.max(0, -Math.min(P[2][0], 0)) * sc, x1 = x0 + (Math.max(sides[0], P[2][0]) + Math.max(0, -Math.min(P[2][0], 0))) * sc + 66 + Math.max(0, -Math.min(P[2][0], 0)) * k * sc;
      var map = function (pts, ox) { return pts.map(function (p) { return [ox + p[0] * sc, base - p[1] * sc]; }); };
      var tris = [map(P, x0), map(Q, x1)];
      tris.forEach(function (T, ti) {
        svg.appendChild(sv('polygon', { 'class': 'gs-tri', points: T.map(function (p) { return p.join(','); }).join(' ') }));
        var cx = (T[0][0] + T[1][0] + T[2][0]) / 3, cy = (T[0][1] + T[1][1] + T[2][1]) / 3;
        for (var s = 0; s < 3; s++) {
          var p = T[s], q = T[(s + 1) % 3], ln = sv('line', { 'class': 'gs-side' + (st.hi === s ? ' hi' : ''), x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: C3[s], 'data-s': s });
          svg.appendChild(ln);
          var L = (labs[ti ? 'img' : 'pre'] || [])[s];
          if (L == null) L = noRead ? '' : nt((ti ? k : 1) * sides[s]);
          if (L !== '') {
            var mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = mx - cx, dy = my - cy, d = Math.hypot(dx, dy) || 1;
            text(mx + dx / d * 18, my + dy / d * 16, L, 'gs-lab', ['#174C88', '#8F4700', '#16603D'][s]);
          }
        }
        if (cfg.angles) [0, 1, 2].forEach(function (j) { arcAt(T[j], T[(j + 1) % 3], T[(j + 2) % 3], j + 1, 16); });
        T.forEach(function (p, j) {
          svg.appendChild(sv('circle', { 'class': 'gs-pt', cx: p[0], cy: p[1], r: 4 }));
          var dx = p[0] - cx, dy = p[1] - cy, d = Math.hypot(dx, dy) || 1;
          svg.appendChild(sv('text', { 'class': 'gs-nm', x: (p[0] + dx / d * 16).toFixed(1), y: (p[1] + dy / d * 16).toFixed(1) }, names[ti * 3 + j]));
        });
      });
      var nm = function (i, j) { return names[i] + names[j]; };
      var pairs = [[nm(3, 4), nm(0, 1)], [nm(4, 5), nm(1, 2)], [nm(5, 3), nm(2, 0)]];
      svg.setAttribute('aria-label', '△' + names.slice(0, 3).join('') + ' and △' + names.slice(3).join('') + ', similar.' + (noRead ? '' : ' Scale factor ' + k + '. Matching sides: ' + pairs.map(function (p) { return p[0] + ' with ' + p[1]; }).join(', ') + '.'));
      if (noRead) { read.innerHTML = ''; return; }
      read.innerHTML = '△' + names.slice(0, 3).join('') + ' ∼ △' + names.slice(3).join('') + ', scale factor ' + v('k') + ' = <b>' + nt(k) + '</b> · ' + pairs.map(function (p, s) {
        return '<span class="s' + s + '">' + F(p[0], p[1]) + ' = ' + F(nt(k * sides[s]), sides[s]) + '</span>';
      }).join(' &nbsp; ') + ' &nbsp;all equal ' + nt(k) + (st.hi >= 0 ? '<br>Highlighted: <span class="s' + st.hi + '">' + pairs[st.hi][1] + '</span> matches <span class="s' + st.hi + '">' + pairs[st.hi][0] + '</span>.' : '');
    }
    function set(o) { if (locked) return; if (o.k != null) st.k = cfg.slider ? Math.max(0.5, Math.min(3, Math.round(o.k * 2) / 2)) : o.k; if (o.hi != null) st.hi = o.hi; if (rng) rng.value = st.k; draw(); }
    svg.addEventListener('click', function (e) { if (locked || still) return; var s = e.target.getAttribute && e.target.getAttribute('data-s'); if (s != null) set({ hi: st.hi === +s ? -1 : +s }); });
    var rng = null, node = document.createElement('div'); node.className = 'gs-manip'; node.appendChild(svg);
    if (cfg.slider && !still) {
      var ctl = document.createElement('label'); ctl.className = 'gs-ctl';
      ctl.appendChild(document.createTextNode('Scale factor k:'));
      rng = document.createElement('input'); rng.type = 'range'; rng.min = '0.5'; rng.max = '3'; rng.step = '0.5'; rng.value = st.k; rng.setAttribute('aria-label', 'Scale factor');
      rng.addEventListener('input', function () { set({ k: +rng.value }); }); ctl.appendChild(rng); node.appendChild(ctl);
    }
    if (!still && cfg.mode !== 'shadow' && !noRead) {
      var bs = document.createElement('div'); bs.className = 'gs-ctl';
      [0, 1, 2].forEach(function (s) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = 'Match ' + names[s] + names[(s + 1) % 3]; b.onclick = function () { set({ hi: st.hi === s ? -1 : s }); }; bs.appendChild(b); });
      node.appendChild(bs);
    }
    node.appendChild(read);
    if (cfg.slider && !still) { var tip = document.createElement('div'); tip.className = 'gs-tip'; tip.textContent = 'Drag the slider (or use the arrow keys on it). Tap a side, or a Match button, to light up its partner.'; node.appendChild(tip); }
    draw();
    return { node: node, get: function () { return { k: st.k, hi: st.hi }; }, set: set, lock: function () { locked = true; if (rng) rng.disabled = true; [].forEach.call(node.querySelectorAll('button'), function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): a whole-number scale factor; find it and a missing side. level 2 (Developed): sides 6 and 9
     correspond, find x when 8 corresponds to x (a fractional scale factor). level 3 (Deep, stretch): shadow and height
     problems, with the AA reason. */
  function tri(R, lo, hi) {   // a scalene triangle with whole-number sides
    for (var t = 0; t < 200; t++) {
      var a = R.i(lo, hi), b = R.i(lo, hi), c = R.i(lo, hi);
      if (a === b || b === c || a === c) continue;
      if (a + b <= c + 1 || b + c <= a + 1 || a + c <= b + 1) continue;
      return [a, b, c];
    }
    return [6, 5, 4];
  }
  var LET = [['A', 'B', 'C', 'D', 'E', 'F'], ['P', 'Q', 'R', 'X', 'Y', 'Z']];
  function gen(level, R) {
    if (level === 1 || level === 2) {
      var N = level === 1 ? LET[0] : R.pick([LET[0], LET[1]]), s = tri(R, 3, 9), k, num, den;
      if (level === 1) { k = R.i(2, 4); num = k; den = 1; }
      else { var fr = R.pick([[3, 2], [4, 3], [5, 2], [5, 3], [5, 4], [2, 3], [3, 4], [3, 5]]); num = fr[0]; den = fr[1]; k = num / den; }
      // the known pair of matching sides, and the side whose partner is asked for
      var m = level === 1 ? 1 : R.i(1, 3), known = R.i(0, 2), ask = (known + R.i(1, 2)) % 3;
      if (level === 2) {   // the known side is a multiple of the denominator; the answer is whole or a short decimal
        for (var t = 0; t < 300; t++) {
          var mm = R.i(1, 3); if (den * mm < 3) mm = Math.ceil(3 / den);
          s = [0, 0, 0]; s[known] = den * mm; s[ask] = R.i(3, 12); s[3 - known - ask] = R.i(3, 12);
          var valid = s[0] + s[1] > s[2] + 1 && s[1] + s[2] > s[0] + 1 && s[0] + s[2] > s[1] + 1 && new Set(s).size === 3 && (den !== 3 || s[ask] * num % 3 === 0) && s[ask] * k <= 30;
          if (valid) break;
        }
        if (!valid) { s = [6, 8, 7]; known = 0; ask = 1; num = 3; den = 2; k = 1.5; }
      }
      var img = s.map(function (x) { return x * k; }), sn = function (i) { return N[i] + N[(i + 1) % 3]; }, im = function (i) { return N[3 + i] + N[3 + (i + 1) % 3]; };
      var kn = s[known], kd = img[known], given = s[ask], x = img[ask];
      var labsPre = ['', '', ''], labsImg = ['', '', '']; labsPre[known] = String(kn); labsImg[known] = nt(kd); labsPre[ask] = String(given); labsImg[ask] = 'x';
      if (level === 1) labsPre = s.map(String);
      var flip = R.f() < 0.5, fig = { manip: { sides: s, k: k, names: N, flip: flip, labs: { pre: labsPre, img: labsImg }, noRead: true } };
      var sim = '△' + N.slice(0, 3).join('') + ' ∼ △' + N.slice(3).join('');
      var wrongPair = [im((ask + 1) % 3), im((ask + 2) % 3)];
      var steps = [
        { kind: 'decide', key: 'match', type: 'mc', q: sim + '. Which side of △' + N.slice(3).join('') + ' matches ' + sn(ask) + '?', choices: [im(ask), wrongPair[0], wrongPair[1]], ans: 0,
          trap: [{ choice: 1, say: 'Use the letter order: ' + N[ask] + ' ↔ ' + N[3 + ask] + ' and ' + N[(ask + 1) % 3] + ' ↔ ' + N[3 + (ask + 1) % 3] + '. Do not go by where it sits in the picture.' }, { choice: 2, say: 'Use the letter order in ' + sim + ': the 1st letters match, the 2nd match, the 3rd match.' }],
          hint: 'Line up the names: ' + N.slice(0, 3).join('') + ' over ' + N.slice(3).join('') + '.', why: 'Letter order: ' + sn(ask) + ' ↔ ' + im(ask) + ', and ' + sn(known) + ' ↔ ' + im(known) + '.' }
      ];
      if (level === 2) steps.push({ kind: 'decide', key: 'prop-setup', type: 'mc', q: 'Which equation fits? (' + im(ask) + ' = ' + X + ')',
        choices: [F(nt(kd), kn) + ' = ' + F(X, given), F(nt(kd), kn) + ' = ' + F(given, X), F(kn, nt(kd)) + ' = ' + F(X, given), X + ' = ' + given + ' + (' + nt(kd) + ' − ' + kn + ')'], ans: 0,
        trap: [{ choice: 1, say: 'Mismatched: the left fraction is △' + N.slice(3).join('') + ' over △' + N.slice(0, 3).join('') + ', so the right one must be too: ' + X + ' on top.' }, { choice: 2, say: 'Mismatched: one fraction is small over big, the other big over small. Keep the same triangle on top in both.' }, { choice: 3, say: 'Similar sides are multiplied by the scale factor, not increased by the same amount.' }],
        hint: 'Write each fraction as (side of △' + N.slice(3).join('') + ') over (matching side of △' + N.slice(0, 3).join('') + ').', why: 'Same triangle on top in both fractions: ' + F(im(known), sn(known)) + ' = ' + F(im(ask), sn(ask)) + '.' });
      steps.push(
        { kind: 'do', type: 'num', final: level === 1 ? 1 : 0, lab: 'Scale factor ' + v('k') + ' =', q: 'The scale factor from △' + N.slice(0, 3).join('') + ' to △' + N.slice(3).join('') + ' is ' + im(known) + ' ÷ ' + sn(known) + ' = ?', ans: [k], hint: nt(kd) + ' ÷ ' + kn + '. A fraction is fine.',
          why: eq(v('k') + ' = ' + F(nt(kd), kn)) + eq(v('k') + ' = ' + nt(k)), trap: [{ v: [kd - kn].filter(function (z) { return !near(z, k); }), say: 'That is the difference. The scale factor is a ratio: divide.' }, { v: [kn / kd].filter(function (z) { return !near(z, k); }), say: 'Upside down: it is △' + N.slice(3).join('') + ' ÷ △' + N.slice(0, 3).join('') + '.' }] },
        { kind: 'decide', key: 'scale-how', type: 'mc', q: 'How do you get ' + im(ask) + ' from ' + sn(ask) + ' = ' + given + '?', choices: ['Multiply ' + given + ' by the scale factor ' + nt(k), 'Add the difference ' + nt(kd) + ' − ' + kn + ' to ' + given, 'Divide ' + given + ' by the scale factor'], ans: 0,
          trap: [{ choice: 1, say: 'Similar figures scale by multiplying. Adding the same amount changes the shape.' }, { choice: 2, say: 'Going from △' + N.slice(0, 3).join('') + ' to △' + N.slice(3).join('') + ', multiply by ' + v('k') + '.' }],
          hint: 'Every side of △' + N.slice(3).join('') + ' is ' + v('k') + ' times its partner.', why: im(ask) + ' = ' + v('k') + ' × ' + sn(ask) + '.' },
        { kind: 'do', type: 'num', final: 1, lab: im(ask) + ' = ' + v('x') + ' =', q: X + ' = ' + nt(k) + ' × ' + given + ' = ?', ans: [x], hint: 'Multiply. A fraction or decimal is fine.',
          why: eq(X + ' = ' + nt(k) + ' × ' + given) + eq(X + ' = ' + nt(x)) + 'Check: ' + F(nt(x), given) + ' = ' + F(nt(kd), kn) + ' ✓',
          trap: [{ v: [given + kd - kn].filter(function (z) { return !near(z, x); }), say: 'That adds the difference. Similar sides are multiplied by the scale factor.' }, { v: [given / k].filter(function (z) { return !near(z, x); }), say: 'That divides. △' + N.slice(3).join('') + ' is the ' + (k > 1 ? 'bigger' : 'smaller') + ' one here, so multiply by ' + nt(k) + '.' }] });
      return {
        q: sim + '. ' + sn(known) + ' = ' + kn + ' and ' + im(known) + ' = ' + nt(kd) + (level === 1 ? '; the other sides of △' + N.slice(0, 3).join('') + ' are ' + sn((known + 1) % 3) + ' = ' + s[(known + 1) % 3] + ' and ' + sn((known + 2) % 3) + ' = ' + s[(known + 2) % 3] + '. Find the scale factor and ' + im(ask) + '.' : '. ' + sn(ask) + ' = ' + given + ' matches ' + im(ask) + ' = ' + X + '. Find ' + X + '.'),
        fig: fig, steps: steps,
        verify: function () { return near(x * kn, kd * given) && near(img[(ask + 1) % 3] / s[(ask + 1) % 3], k) && x > 0 && Number.isFinite(x) && (level === 1 || Math.abs(x * 100 - Math.round(x * 100)) < 1e-9 || den === 3); }
      };
    }
    // level 3: shadows
    var h = R.pick([1.5, 1.6, 1.8, 2]), s1 = R.pick([2, 2.5, 3, 4]), kk = R.pick([4, 5, 6, 8, 10, 2.5, 3.5]), s2 = s1 * kk, Ht = h * kk, obj = R.pick(['tree', 'flagpole', 'building']);
    var who = obj === 'tree' ? 'a tree' : obj === 'flagpole' ? 'a flagpole' : 'a building';
    return {
      q: 'At the same time of day, a person <b>' + h + ' m</b> tall casts a shadow <b>' + s1 + ' m</b> long, and ' + who + ' casts a shadow <b>' + s2 + ' m</b> long. Why are the two triangles similar, and how tall is the ' + obj + '?',
      fig: { manip: { mode: 'shadow', h: h, s1: s1, H: Ht, s2: s2, obj: obj === 'tree' ? 'tree' : 'pole', labs: { h: h + ' m', s1: s1 + ' m', H: 'h', s2: s2 + ' m' }, noRead: true } },
      steps: [
        { kind: 'decide', key: 'aa-angles', type: 'mc', q: 'Which angles of the two triangles must be equal?', choices: ['The right angles at the ground, and the angles the sun\'s rays make with the ground', 'Only the right angles', 'None: the triangles are different sizes'], ans: 0,
          trap: [{ choice: 1, say: 'The sun\'s rays are parallel, so they hit the ground at the same angle too.' }, { choice: 2, say: 'Different sizes can still have equal angles: that is what similar means.' }], hint: 'Both stand straight up, and the sun is in the same place for both.', why: 'Two pairs of equal angles: 90° at the ground, and the same sun angle.' },
        { kind: 'do', type: 'mc', final: 1, q: 'Why are the triangles similar?', choices: ['AA: two pairs of equal angles', 'They are congruent by AAA', 'SSS: all three sides are equal'], ans: 0,
          trap: [{ choice: 1, say: 'Equal angles prove triangles <i>similar</i>, not congruent: these are clearly different sizes. AAA is not a congruence test.' }, { choice: 2, say: 'The sides are not equal: the ' + obj + ' is much taller than the person.' }],
          hint: 'You know two pairs of equal angles.', why: 'AA similarity: two pairs of equal angles are enough. (Equal angles never prove congruence.)' },
        { kind: 'decide', key: 'shadow-setup', type: 'mc', q: 'Which equation fits? (' + v('h') + ' = height of the ' + obj + ')', choices: [F(v('h'), h) + ' = ' + F(s2, s1), F(v('h'), h) + ' = ' + F(s1, s2), v('h') + ' = ' + h + ' + (' + s2 + ' − ' + s1 + ')'], ans: 0,
          trap: [{ choice: 1, say: 'Mismatched: the left side is ' + obj + ' over person, so the right side must be ' + obj + '\'s shadow over person\'s shadow.' }, { choice: 2, say: 'Heights scale by multiplying, not by adding the same amount.' }], hint: 'Height over height = shadow over shadow, with the ' + obj + ' on top both times.', why: 'Matching sides, same triangle on top: ' + F(v('h'), h) + ' = ' + F(s2, s1) + '.' },
        { kind: 'do', type: 'num', lab: 'Scale factor ' + v('k') + ' =', q: 'Scale factor = ' + s2 + ' ÷ ' + s1 + ' = ?', ans: [kk], hint: 'How many times longer is the ' + obj + '\'s shadow?', why: eq(v('k') + ' = ' + F(s2, s1)) + eq(v('k') + ' = ' + nt(kk)), trap: { v: [s2 - s1], say: 'That is the difference. Divide to compare.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'Height ' + v('h') + ' =', unit: 'm', q: 'Height of the ' + obj + ' = ' + h + ' × ' + nt(kk) + ' = ? m', ans: [Ht], hint: 'Multiply the person\'s height by the scale factor.',
          why: eq(v('h') + ' = ' + h + ' × ' + nt(kk)) + eq(v('h') + ' = ' + nt(Ht) + ' m') + 'Check: ' + F(nt(Ht), h) + ' = ' + F(s2, s1) + ' ✓',
          trap: [{ v: [h + s2 - s1], say: 'That adds the difference. Similar triangles scale by multiplying.' }, { v: [h * s1 / s2], say: 'Mismatched proportion: the ' + obj + ' casts the longer shadow, so it is taller.' }] }
      ],
      verify: function () { return near(Ht * s1, h * s2) && near(Math.atan2(h, s1), Math.atan2(Ht, s2)); }
    };
  }

  SK[ID] = {
    id: ID, area: 'G', name: 'Similar triangles', full: 'Similar triangles and proportions',
    manip: manip, gen: gen,
    hook: {
      q: 'A photo is 4 cm wide and 3 cm tall. You enlarge it so it is 8 cm wide. Which height keeps the picture from looking stretched?',
      fig: { manip: { sides: [4, 5, 3], k: 2, angles: true, labs: { pre: ['4', '', '3'], img: ['8', '', '?'] }, noRead: true } },
      choices: ['7 cm: add 4, like the width', '6 cm: double, like the width', '5 cm: add 2'], ans: 1,
      after: '6 cm. The width doubled, so every length must double: that keeps the angles and the shape the same. Shapes like that are <b>similar</b>, and doubling is a <b>scale factor</b> of 2.'
    },
    notes: [
      { text: '<b>Similar</b> figures have the same shape: equal angles, and every side multiplied by the same <b>scale factor</b> ' + v('k') + '. Move the slider to make △DEF twice as big as △ABC.',
        manip: { sides: [4, 5, 3], k: 1, slider: true, angles: true },
        blank: { type: 'manip', check: function (s) { return s.k === 2; }, ans: '2', fill: function (m) { m.set({ k: 2 }); }, no: 'Slide until the readout says scale factor k = 2.' },
        keep: '<b>Similar</b> (∼): same angles, sides multiplied by one scale factor ' + v('k') + '.' },
      { text: '△ABC ∼ △DEF: the order of the letters shows which parts match (A ↔ D, B ↔ E, C ↔ F). Which side of △DEF matches BC?',
        blank: { type: 'choose', choices: ['EF', 'DE', 'DF'], ans: 0, no: 'B ↔ E and C ↔ F, so BC ↔ EF.' },
        keep: 'Match by letter order: AB ↔ DE, BC ↔ EF, CA ↔ FD.' },
      { text: 'Set the slider to ' + v('k') + ' = 1.5 and tap a <b>Match</b> button. Compare the three fractions in the readout.',
        manip: { sides: [4, 5, 3], k: 1, slider: true },
        blank: { type: 'choose', choices: ['All three fractions equal the scale factor', 'Each pair has a different ratio', 'The sides of △DEF are each 1.5 longer'], ans: 0, no: 'Look at the readout: 6 over 4, 7.5 over 5 and 4.5 over 3 are all 1.5.' },
        keep: 'Matching sides are <b>proportional</b>: ' + F('DE', 'AB') + ' = ' + F('EF', 'BC') + ' = ' + F('FD', 'CA') + ' = ' + v('k') + '.' },
      { text: 'AB = 4 and DE = 6. The scale factor from △ABC to △DEF is ' + F('DE', 'AB') + ' = ' + F(6, 4) + '.',
        blank: { type: 'type', text: v('k') + ' = {{0}}', ans: [1.5], no: '6 ÷ 4.' },
        keep: 'Scale factor ' + v('k') + ' = ' + F('new side', 'matching old side') + ' = ' + F(6, 4) + ' = {{0}}.' },
      { text: 'CA = 5, so its partner FD is 1.5 times as long.',
        blank: { type: 'type', text: 'FD = 1.5 × 5 = {{0}}', ans: [7.5], no: 'Multiply 5 by the scale factor 1.5.' },
        keep: 'Missing side: multiply its partner by ' + v('k') + '. FD = 1.5 × 5 = {{0}}.' },
      { text: 'Leo says: DE is 2 more than AB (4 → 6), so FD = 5 + 2 = 7. What went wrong?',
        blank: { type: 'choose', choices: ['He added the difference. Similar sides are multiplied: 1.5 × 5 = 7.5', 'Nothing: 7 is right', 'He should have subtracted: 5 − 2 = 3'], ans: 0, no: 'Adding the same amount to every side changes the shape. Multiply instead.' },
        keep: 'Trap: adding the difference. Scale by <b>multiplying</b>.' },
      { text: 'To find FD = ' + X + ', which proportion is set up correctly?',
        blank: { type: 'choose', choices: [F(6, 4) + ' = ' + F(X, 5), F(6, 4) + ' = ' + F(5, X), F(4, 6) + ' = ' + F(X, 5)], ans: 0, no: 'Keep the same triangle on top in both fractions: △DEF over △ABC.' },
        keep: 'Trap: mismatched sides. Same triangle on top both times: ' + F(6, 4) + ' = ' + F(X, 5) + '.' },
      { text: 'Move the slider: the angle marks never change, so two triangles with two pairs of equal angles are similar (<b>AA</b>). Do three equal angles prove two triangles <b>congruent</b>?',
        manip: { sides: [6, 5, 3], k: 0.5, slider: true, angles: true },
        blank: { type: 'choose', choices: ['No: equal angles only show the triangles are similar; their sizes can differ', 'Yes: AAA proves triangles are congruent'], ans: 0, fmt: false, no: 'The slider changes the size while every angle stays the same, so equal angles cannot prove equal sizes.' },
        keep: 'AA proves <b>similar</b> (∼). Trap: AAA does not prove congruent (≅): the sizes can differ.' },
      { text: 'At the same moment, a person and a tree make similar triangles with their shadows (the sun\'s angle is the same). A 1.5 m person casts a 2 m shadow; the tree\'s shadow is 12 m.',
        manip: { mode: 'shadow', h: 1.5, s1: 2, H: 9, s2: 12, obj: 'tree', labs: { h: '1.5 m', s1: '2 m', H: '?', s2: '12 m' } },
        blank: { type: 'type', text: v('k') + ' = 12 ÷ 2 = {{0}}, so the tree is 1.5 × 6 = {{1}} m', ans: [6, 9], no: 'The tree\'s shadow is 6 times as long, so the tree is 6 times as tall.' },
        keep: 'Shadows: ' + F('height', 'height') + ' = ' + F('shadow', 'shadow') + '. 12 ÷ 2 = {{0}}, tree = {{1}} m.' }
    ],
    example: {
      q: '△ABC ∼ △DEF. <b>AB = 6</b> matches <b>DE = 9</b>, and <b>BC = 8</b> matches <b>EF = ' + X + '</b>. Find ' + X + '.',
      fig: { manip: { sides: [6, 8, 5], k: 1.5, flip: true, labs: { pre: ['6', '8', ''], img: ['9', 'x', ''] }, noRead: true } },
      steps: [
        { type: 'mc', q: 'Which side of △DEF matches AB?', choices: ['DE', 'EF', 'DF'], ans: 0 },
        { type: 'mc', q: 'Which equation fits?', choices: [F(9, 6) + ' = ' + F(X, 8), F(9, 6) + ' = ' + F(8, X), X + ' = 8 + (9 − 6)'], ans: 0 },
        { type: 'num', lab: 'Scale factor k =', q: 'The scale factor is 9 ÷ 6 = ?', ans: [1.5] },
        { type: 'num', lab: 'x =', q: X + ' = 1.5 × 8 = ?', ans: [12] }
      ],
      whys: ['A ↔ D and B ↔ E, so AB ↔ DE, even though △DEF is drawn flipped.', 'Same triangle on top in both fractions: △DEF over △ABC.', '', '']
    },
    summaryTitle: 'Similar triangles'
  };
  (function () {
    var w = SK[ID].example.whys;
    w[2] = eq(v('k') + ' = ' + F(9, 6)) + eq(v('k') + ' = 1.5');
    w[3] = eq(X + ' = 1.5 × 8') + eq(X + ' = 12') + 'Check: ' + F(12, 8) + ' = ' + F(9, 6) + ' ✓ (not 8 + 3 = 11: similar sides multiply).';
  })();
})();
