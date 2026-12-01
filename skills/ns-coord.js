/* Skill: Points in all four quadrants and distances on a grid line (ns-coord).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a four-quadrant plane where the student
   drags a point and sees "across, then up or down", guided practice in decide / do steps, then On your own. Problems are
   generated fresh each time; every answer is computed and then checked a second way before it is used. */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return '<div class="eqln">' + h + '</div>'; };   // a line of working (the engine's eq, usable before it loads)
  var fm = function (n) { return n < 0 ? '−' + (-n) : String(n); };       // a real minus sign
  var pt = function (x, y) { return '(' + fm(x) + ', ' + fm(y) + ')'; };
  var pr = function (n) { return n < 0 ? '(' + fm(n) + ')' : fm(n); };   // wrap a negative in parentheses when it is subtracted
  var ab = function (n) { return '|' + fm(n) + '|'; };
  var QN = ['Quadrant I', 'Quadrant II', 'Quadrant III', 'Quadrant IV'];
  function quad(x, y) { return x > 0 && y > 0 ? 0 : x < 0 && y > 0 ? 1 : x < 0 && y < 0 ? 2 : x > 0 && y < 0 ? 3 : -1; }
  // the quadrant again, a second way: angle measured counterclockwise from the positive x-axis
  function quadByAngle(x, y) { var a = Math.atan2(y, x) * 180 / Math.PI; if (a < 0) a += 360; return Math.floor(a / 90); }

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-ns-coord')) return;
    var s = document.createElement('style'); s.id = 'sk-ns-coord';
    s.textContent = '.nc-manip{margin:10px 0;max-width:470px}' +
      '.nc-svg{width:100%;height:auto;display:block;background:var(--paper,#F7F3E3);border-radius:12px;touch-action:none}' +
      '.nc-gl{stroke:#D6CFBB;stroke-width:1}.nc-ax{stroke:#2A2638;stroke-width:2}.nc-ax.mir{stroke:#8E5BD6;stroke-width:4;stroke-dasharray:9 5}' +
      '.nc-tn{font:600 11px var(--mono,monospace);fill:#5A5468;text-anchor:middle}.nc-axl{font:italic 700 16px "STIX Two Text","Times New Roman",serif;fill:#2A2638}' +
      '.nc-q{font:800 20px "STIX Two Text","Times New Roman",serif;fill:#6B3FB5;fill-opacity:.85;text-anchor:middle}' +
      '.nc-pt{fill:#1B1A22}.nc-plab{font:700 14px var(--ui,sans-serif);fill:#1B1A22;paint-order:stroke;stroke:#F7F3E3;stroke-width:4px}' +
      '.nc-seg{stroke:#2E8F63;stroke-width:4;stroke-linecap:round}' +
      '.nc-ax-x{stroke:#C75F00;stroke-width:4}.nc-ax-y{stroke:#1F5FA8;stroke-width:4}.nc-ahx{fill:#C75F00}.nc-ahy{fill:#1F5FA8}' +
      '.nc-P{fill:#FFC94A;stroke:#1B1A22;stroke-width:3;cursor:move}.nc-P:focus{outline:none;stroke:#E8584C;stroke-width:4}' +
      '.nc-read{font-size:15px;margin-top:6px}.nc-read .cx{color:#FFB25B;font-weight:700}.nc-read .cy{color:#8FB8FF;font-weight:700}' +
      '.nc-tip{font-size:13px;color:var(--muted);margin-top:4px}';
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: a four-quadrant coordinate plane ----------------
     cfg: { R (axes run −R to R), grid, ticks, quads (label I–IV), drag (a draggable point P), p: {x, y},
            pts: [{x, y, lab}], seg: [i, j] (a segment between two of pts), mirror: 'x' | 'y', still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', R = cfg.R || 8, C = R > 6 ? 24 : 30, PAD = 30, N = 2 * R, S = N * C + 2 * PAD;
    var st = { x: cfg.p ? cfg.p.x : 1, y: cfg.p ? cfg.p.y : 1 }, locked = false, drag = !!cfg.drag && !cfg.still;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'nc-svg', viewBox: '0 0 ' + S + ' ' + S, role: 'img' });
    var read = document.createElement('div'); read.className = 'nc-read'; read.setAttribute('aria-live', 'polite');
    function X(x) { return PAD + (x + R) * C; } function Y(y) { return PAD + (R - y) * C; }
    function arrow(x1, y1, x2, y2, cls, head) {
      svg.appendChild(sv('line', { 'class': cls, x1: x1, y1: y1, x2: x2, y2: y2 }));
      var a = Math.atan2(y2 - y1, x2 - x1), L = 10;
      svg.appendChild(sv('polygon', { 'class': head, points: [x2, y2, x2 - L * Math.cos(a - .45), y2 - L * Math.sin(a - .45), x2 - L * Math.cos(a + .45), y2 - L * Math.sin(a + .45)].join(',') }));
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var i;
      if (cfg.grid !== false) for (i = -R; i <= R; i++) { svg.appendChild(sv('line', { 'class': 'nc-gl', x1: X(i), y1: Y(-R), x2: X(i), y2: Y(R) })); svg.appendChild(sv('line', { 'class': 'nc-gl', x1: X(-R), y1: Y(i), x2: X(R), y2: Y(i) })); }
      svg.appendChild(sv('line', { 'class': 'nc-ax' + (cfg.mirror === 'x' ? ' mir' : ''), x1: X(-R), y1: Y(0), x2: X(R), y2: Y(0) }));
      svg.appendChild(sv('line', { 'class': 'nc-ax' + (cfg.mirror === 'y' ? ' mir' : ''), x1: X(0), y1: Y(-R), x2: X(0), y2: Y(R) }));
      svg.appendChild(sv('text', { 'class': 'nc-axl', x: X(R) - 4, y: Y(0) - 8, 'text-anchor': 'end' }, 'x'));
      svg.appendChild(sv('text', { 'class': 'nc-axl', x: X(0) + 8, y: Y(R) + 14 }, 'y'));
      if (cfg.ticks !== false) for (i = -R; i <= R; i++) if (i) {
        svg.appendChild(sv('text', { 'class': 'nc-tn', x: X(i), y: Y(0) + 15 }, fm(i)));
        svg.appendChild(sv('text', { 'class': 'nc-tn', x: X(0) - 12, y: Y(i) + 4 }, fm(i)));
      }
      if (cfg.quads) [['I', 1, 1], ['II', -1, 1], ['III', -1, -1], ['IV', 1, -1]].forEach(function (q) { svg.appendChild(sv('text', { 'class': 'nc-q', x: X(q[1] * R / 2), y: Y(q[2] * R / 2) + 6 }, q[0])); });
      var pts = cfg.pts || [];
      if (cfg.seg) { var a = pts[cfg.seg[0]], b = pts[cfg.seg[1]]; svg.appendChild(sv('line', { 'class': 'nc-seg', x1: X(a.x), y1: Y(a.y), x2: X(b.x), y2: Y(b.y) })); }
      pts.forEach(function (p) {
        svg.appendChild(sv('circle', { 'class': 'nc-pt', cx: X(p.x), cy: Y(p.y), r: 5.5 }));
        if (p.lab) { var right = p.x <= R - 3 || p.x < 0; svg.appendChild(sv('text', { 'class': 'nc-plab', x: X(p.x) + (right ? 9 : -9), y: Y(p.y) + (p.y >= R - 1 ? 18 : -9), 'text-anchor': right ? 'start' : 'end' }, p.lab)); }
      });
      if (drag) {   // the point P, with "across, then up or down" arrows from the origin
        if (st.x) arrow(X(0), Y(0), X(st.x), Y(0), 'nc-ax-x', 'nc-ahx');
        if (st.y) arrow(X(st.x), Y(0), X(st.x), Y(st.y), 'nc-ax-y', 'nc-ahy');
        var h = sv('circle', { 'class': 'nc-P', cx: X(st.x), cy: Y(st.y), r: 10, tabindex: locked ? '-1' : '0', role: 'slider', 'aria-label': 'Point P at ' + pt(st.x, st.y).replace(/−/g, 'minus ') + '. Use the arrow keys to move it.' });
        h.addEventListener('keydown', function (e) {
          var d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return;
          e.preventDefault(); set({ x: st.x + d[0], y: st.y + d[1] }); setTimeout(function () { var x = svg.querySelector('.nc-P'); if (x) x.focus(); }, 0);
        });
        svg.appendChild(h);
        svg.appendChild(sv('text', { 'class': 'nc-plab', x: X(st.x) + 13, y: Y(st.y) - 11 }, 'P'));
      }
      svg.setAttribute('aria-label', 'Coordinate plane from ' + fm(-R) + ' to ' + R + '.' + pts.map(function (p) { return ' Point ' + (p.lab || '') + '.'; }).join(''));
      if (cfg.noRead || !drag) { read.innerHTML = ''; return; }
      var q = quad(st.x, st.y), dir = (st.x ? '<span class="cx">' + Math.abs(st.x) + (st.x > 0 ? ' right' : ' left') + '</span>' : '<span class="cx">0 across</span>') + ', then ' + (st.y ? '<span class="cy">' + Math.abs(st.y) + (st.y > 0 ? ' up' : ' down') + '</span>' : '<span class="cy">0 up or down</span>');
      read.innerHTML = 'P = (<span class="cx">' + fm(st.x) + '</span>, <span class="cy">' + fm(st.y) + '</span>): ' + dir + (cfg.quads ? ' · ' + (q < 0 ? 'on an axis' : QN[q]) : '');
    }
    function set(o) { if (locked) return; st.x = Math.max(-R, Math.min(R, o.x)); st.y = Math.max(-R, Math.min(R, o.y)); draw(); }
    var dragging = false;
    function at(e) { var r = svg.getBoundingClientRect(), sx = S / r.width; return { x: Math.round(((e.clientX - r.left) * sx - PAD) / C - R), y: Math.round(R - ((e.clientY - r.top) * sx - PAD) / C) }; }
    svg.addEventListener('pointerdown', function (e) { if (!drag || locked) return; dragging = true; svg.setPointerCapture(e.pointerId); set(at(e)); e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) { if (dragging) set(at(e)); });
    svg.addEventListener('pointerup', function () { dragging = false; });
    var node = document.createElement('div'); node.className = 'nc-manip'; node.appendChild(svg); node.appendChild(read);
    if (drag) { var tip = document.createElement('div'); tip.className = 'nc-tip'; tip.textContent = 'Drag point P or tap where it should go (or tab to it and use the arrow keys).'; node.appendChild(tip); }
    draw();
    return { node: node, get: function () { return { x: st.x, y: st.y }; }, set: set, lock: function () { locked = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): read a point and name its quadrant. level 2 (Developed): the distance between two points on a
     grid line, and a quadrant. level 3 (Deep, stretch): reflect a point across an axis and find the distance to the
     original point. */
  function nz(R, lo, hi) { var n; do { n = R.i(lo, hi); } while (!n); return n; }
  var quadSteps = function (x, y, final) {
    var q = quad(x, y);
    return [
      { kind: 'decide', key: 'quad-how', type: 'mc', q: 'How do you name the quadrant of ' + pt(x, y) + '?', choices: ['Use the signs of ' + v('x') + ' and ' + v('y') + ': I, II, III, IV go counterclockwise from the top right', 'Number them I, II, III, IV clockwise from the top right', 'Number them I, II, III, IV from the top left, like reading'], ans: 0,
        hint: 'Quadrant I is where both coordinates are positive. Then turn the other way from a clock.', why: 'Counterclockwise from the top right: I (+, +), II (−, +), III (−, −), IV (+, −).' },
      { kind: 'do', type: 'mc', final: final ? 1 : 0, q: 'Which quadrant is ' + pt(x, y) + ' in?', choices: QN.slice(), ans: q, hint: v('x') + ' is ' + (x > 0 ? 'positive' : 'negative') + ', ' + v('y') + ' is ' + (y > 0 ? 'positive' : 'negative') + '. Which quadrant has those signs?',
        why: pt(x, y) + ' has signs (' + (x > 0 ? '+' : '−') + ', ' + (y > 0 ? '+' : '−') + '), so it is in ' + QN[q] + '.' }
    ];
  };
  function gen(level, R) {
    var en = E();
    if (level === 1) {
      var x, y; do { x = nz(R, -7, 7); y = nz(R, -7, 7); } while (Math.abs(x) === Math.abs(y));
      return {
        q: 'Write the coordinates of point P.',
        fig: { manip: { R: 8, pts: [{ x: x, y: y, lab: 'P' }], noRead: true } },
        steps: [
          { kind: 'decide', key: 'read-order', type: 'mc', q: 'How do you read the coordinates of P?', choices: ['Across first (' + v('x') + '), then up or down (' + v('y') + ')', 'Up or down first, then across', 'Count squares from the nearest corner of the grid'], ans: 0,
            hint: 'An ordered pair is (' + v('x') + ', ' + v('y') + '). Which axis goes across?', why: 'Start at the origin (0, 0). ' + v('x') + ': how far across. ' + v('y') + ': how far up or down.' },
          { kind: 'do', type: 'num', final: 1, lab: '(x, y) =', q: 'What are the coordinates of P?', ans: [x, y], hint: 'From the origin, go across to be under (or over) P, then up or down. Left and down are negative.',
            why: 'P is ' + Math.abs(x) + (x > 0 ? ' right' : ' left') + ', then ' + Math.abs(y) + (y > 0 ? ' up' : ' down') + ': ' + pt(x, y) + '.', trap: { v: [y], say: 'Looks like ' + v('x') + ' and ' + v('y') + ' are swapped. The across number comes first.' } }
        ].concat(quadSteps(x, y, false)),
        verify: function () { return quad(x, y) === quadByAngle(x, y) && x !== 0 && y !== 0; }
      };
    }
    if (level === 2) {
      var vert = R.f() < 0.35, opp = R.f() < 0.7, c1, c2, k, guard = 0;
      do {
        c1 = nz(R, -7, 7); c2 = nz(R, -7, 7); if (opp) c2 = -Math.sign(c1) * Math.abs(c2); else c2 = Math.sign(c1) * Math.abs(c2);
        k = nz(R, -6, 6); guard++;
      } while ((Math.abs(c1) === Math.abs(c2) || Math.abs(c1 - c2) < 2) && guard < 50);
      if (Math.abs(c1) === Math.abs(c2) || Math.abs(c1 - c2) < 2) { c1 = opp ? -3 : 2; c2 = opp ? 5 : 7; }
      var A = vert ? { x: k, y: c1 } : { x: c1, y: k }, B = vert ? { x: k, y: c2 } : { x: c2, y: k };
      var d = Math.abs(c1 - c2), wrongD = opp ? Math.abs(Math.abs(c1) - Math.abs(c2)) : Math.abs(c1) + Math.abs(c2), cx, cy;
      cx = A.x; cy = A.y;
      var w = vert ? v('y') : v('x'), axis = vert ? v('x') + '-axis' : v('y') + '-axis';
      return {
        q: 'Find the distance between <b>A' + pt(A.x, A.y) + '</b> and <b>B' + pt(B.x, B.y) + '</b>.',
        fig: { manip: { R: 8, grid: false, ticks: false, pts: [{ x: A.x, y: A.y, lab: 'A' + pt(A.x, A.y) }, { x: B.x, y: B.y, lab: 'B' + pt(B.x, B.y) }], noRead: true } },
        steps: [
          { kind: 'do', type: 'mc', q: 'Which coordinates are the same for A and B?', choices: ['The ' + v('x') + '-coordinates', 'The ' + v('y') + '-coordinates', 'Neither'], ans: vert ? 0 : 1, hint: 'Compare the first numbers, then the second numbers.',
            why: 'Both have ' + (vert ? v('x') : v('y')) + ' = ' + fm(k) + ', so A and B are on the same ' + (vert ? 'vertical' : 'horizontal') + ' line. The distance is the change in ' + w + '.' },
          { kind: 'decide', key: 'dist-how', type: 'mc', q: 'How do you find the distance from ' + fm(c1) + ' to ' + fm(c2) + '?', choices: ['They are on opposite sides of the ' + axis + ': add their distances from it', 'They are on the same side of the ' + axis + ': subtract their distances from it', 'Subtract the coordinates that are the same'], ans: opp ? 0 : 1,
            hint: 'Look at the signs of ' + fm(c1) + ' and ' + fm(c2) + '. Same sign means same side.', why: opp ? 'Opposite signs: the path crosses the axis, so add the two distances.' : 'Same sign: the closer point is part of the way to the farther one, so subtract.' },
          { kind: 'do', type: 'num', lab: 'Distances from the axis:', q: 'How far is each one from the ' + axis + '? ' + ab(c1) + ' and ' + ab(c2), ans: [Math.abs(c1), Math.abs(c2)], hint: 'Distance is never negative: drop the sign.', why: eq(ab(c1) + ' = ' + Math.abs(c1) + ' and ' + ab(c2) + ' = ' + Math.abs(c2)) },
          { kind: 'do', type: 'num', final: 1, lab: 'AB =', unit: 'units', q: 'The distance AB = ?', ans: [d], hint: opp ? 'Add the two distances.' : 'Subtract the smaller distance from the larger.',
            why: en.eq('AB = ' + (opp ? Math.abs(c1) + ' + ' + Math.abs(c2) : Math.max(Math.abs(c1), Math.abs(c2)) + ' − ' + Math.min(Math.abs(c1), Math.abs(c2))) + ' = ' + d) + 'Check: ' + fm(Math.max(c1, c2)) + ' − ' + pr(Math.min(c1, c2)) + ' = ' + d + ' ✓',
            trap: { v: [wrongD], say: opp ? 'That ignores the sign: ' + fm(c1) + ' and ' + fm(c2) + ' are on opposite sides of the axis, so the distances add.' : 'Both points are on the same side of the axis, so subtract the distances.' } }
        ].concat(quadSteps(cx, cy, false)),
        verify: function () { var n = 0; for (var t = Math.min(c1, c2); t < Math.max(c1, c2); t++) n++; return n === d && quad(cx, cy) === quadByAngle(cx, cy); }
      };
    }
    // level 3: reflect A across an axis; the image's coordinates and its distance from A
    var ax = R.pick(['x', 'y']), a, b;
    do { a = nz(R, -7, 7); b = nz(R, -7, 7); } while (Math.abs(a) === Math.abs(b));
    var ia = ax === 'y' ? -a : a, ib = ax === 'x' ? -b : b, far = ax === 'x' ? Math.abs(b) : Math.abs(a), D = 2 * far;
    var axn = v(ax) + '-axis';
    return {
      q: 'Point <b>A' + pt(a, b) + '</b> is reflected across the <b>' + axn + '</b> to make A′. Find the coordinates of A′ and the distance AA′.',
      fig: { manip: { R: 8, grid: false, ticks: false, mirror: ax, pts: [{ x: a, y: b, lab: 'A' + pt(a, b) }], noRead: true } },
      steps: [
        { kind: 'decide', key: 'reflect-how', type: 'mc', q: 'What happens to the coordinates when you reflect across the ' + axn + '?', choices: ['Keep ' + v('x') + ', change the sign of ' + v('y'), 'Keep ' + v('y') + ', change the sign of ' + v('x'), 'Swap ' + v('x') + ' and ' + v('y')], ans: ax === 'x' ? 0 : 1,
          hint: 'The ' + axn + ' is the mirror. A′ is straight ' + (ax === 'x' ? 'above or below' : 'across from') + ' A, on the other side.', why: ax === 'x' ? 'Across the ' + axn + ': A flips up or down, so ' + v('y') + ' changes sign and ' + v('x') + ' stays.' : 'Across the ' + axn + ': A flips left or right, so ' + v('x') + ' changes sign and ' + v('y') + ' stays.' },
        { kind: 'do', type: 'num', final: 1, lab: 'A′ (x, y) =', q: 'What are the coordinates of A′?', ans: [ia, ib], hint: 'Change only one sign.',
          why: 'A' + pt(a, b) + ' → A′' + pt(ia, ib) + '.', trap: { v: ax === 'x' ? [-a, b] : [a, b], say: ax === 'x' ? 'Check which sign changes: across the ' + axn + ', ' + v('x') + ' stays ' + fm(a) + ' and ' + v('y') + ' changes sign.' : 'Check which sign changes: across the ' + axn + ', ' + v('x') + ' changes sign and ' + v('y') + ' stays ' + fm(b) + '.' } },
        { kind: 'decide', key: 'refl-dist', type: 'mc', q: 'How far is A′ from A?', choices: ['Twice the distance from A to the ' + axn, 'The same as the distance from A to the ' + axn, 'The sum of A\'s two coordinates'], ans: 0,
          hint: 'The mirror is halfway between A and A′.', why: 'A and A′ are the same distance from the mirror, on opposite sides: double it.' },
        { kind: 'do', type: 'num', lab: 'A to the axis =', unit: 'units', q: 'How far is A from the ' + axn + '? ' + ab(ax === 'x' ? b : a) + ' = ?', ans: [far], hint: 'Use the coordinate that changes sign, without its sign.', why: eq(ab(ax === 'x' ? b : a) + ' = ' + far) },
        { kind: 'do', type: 'num', final: 1, lab: 'AA′ =', unit: 'units', q: 'The distance AA′ = ?', ans: [D], hint: 'A to the mirror, then the same again to A′.',
          why: en.eq('AA′ = ' + far + ' + ' + far + ' = ' + D) + 'Check: ' + (ax === 'x' ? fm(Math.max(b, ib)) + ' − ' + pr(Math.min(b, ib)) : fm(Math.max(a, ia)) + ' − ' + pr(Math.min(a, ia))) + ' = ' + D + ' ✓',
          trap: { v: [far, 0], say: 'That is only the distance to the axis (or none). A′ is just as far on the other side, so double it.' } }
      ],
      verify: function () { return Math.abs(ia - a) + Math.abs(ib - b) === D && (ax === 'x' ? ia === a && ib === -b : ib === b && ia === -a); }
    };
  }

  SK['ns-coord'] = {
    id: 'ns-coord', area: 'NS', name: 'Coordinate plane', full: 'Points in all four quadrants and distances on a grid line',
    manip: manip, gen: gen,
    hook: {
      q: 'A treasure clue says "Dig at <b>(2, 5)</b>". Ava walks 2 right, then 5 up. Ben walks 5 right, then 2 up. Who digs in the right spot?',
      fig: { manip: { R: 6, pts: [{ x: 2, y: 5, lab: 'Ava' }, { x: 5, y: 2, lab: 'Ben' }] } },
      choices: ['Ava', 'Ben', 'Both: the order does not matter'], ans: 0,
      after: 'Ava. In an ordered pair the order matters: the first number is how far <b>across</b>, the second is how far <b>up or down</b>. Here is how to find any point, even with negatives.'
    },
    notes: [
      { text: 'The <b>coordinate plane</b> has an ' + v('x') + '-axis (across) and a ' + v('y') + '-axis (up and down) that cross at the <b>origin</b>, (0, 0). In the ordered pair (' + v('x') + ', ' + v('y') + '), what does the first number tell you?',
        blank: { type: 'choose', choices: ['How far across: right or left', 'How far up or down', 'Which quadrant'], ans: 0, no: 'The first number is ' + v('x') + ', and the ' + v('x') + '-axis goes across.' },
        keep: 'In (' + v('x') + ', ' + v('y') + '): ' + v('x') + ' = how far <b>across</b>, then ' + v('y') + ' = how far <b>up or down</b>, from the origin (0, 0).' },
      { text: 'Left of the origin, ' + v('x') + ' is negative. Drag P to <b>(−3, 4)</b>: 3 <b>left</b>, then 4 <b>up</b>, and watch the two arrows.',
        manip: { R: 6, drag: true, p: { x: 1, y: 1 } },
        blank: { type: 'manip', check: function (s) { return s.x === -3 && s.y === 4; }, ans: '(−3, 4)', fill: function (m) { m.set({ x: -3, y: 4 }); }, no: 'Go across first: 3 to the left of the origin. Then 4 up.' },
        keep: '(−3, 4): 3 <b>left</b> (negative ' + v('x') + '), then 4 <b>up</b>.' },
      { text: 'Below the origin, ' + v('y') + ' is negative. Which point is 2 right, then 5 down?',
        blank: { type: 'choose', choices: ['(2, −5)', '(−5, 2)', '(5, −2)', '(−2, 5)'], ans: 0, no: 'Across first: right 2 is ' + v('x') + ' = 2. Then down 5 is ' + v('y') + ' = −5.' },
        keep: 'Right and up are positive; left and down are negative. 2 right, 5 down is (2, −5).' },
      { text: 'The axes cut the plane into four <b>quadrants</b>, numbered I, II, III, IV <b>counterclockwise</b> from the top right. Drag P into <b>Quadrant III</b>.',
        manip: { R: 6, drag: true, quads: true, p: { x: 2, y: 2 } },
        blank: { type: 'manip', check: function (s) { return s.x < 0 && s.y < 0; }, ans: 'Quadrant III', fill: function (m) { m.set({ x: -3, y: -2 }); }, no: 'Go counterclockwise from I (top right): II is top left, III is bottom left.' },
        keep: 'Quadrants go counterclockwise: I (+, +), II (−, +), III (−, −), IV (+, −).' },
      { text: 'Kai says (−2, −6) is in Quadrant II, because he numbered the quadrants clockwise. Is he right?',
        blank: { type: 'choose', choices: ['Yes', 'No: quadrants go counterclockwise, so (−, −) is Quadrant III'], ans: 1, no: 'Both signs negative is bottom left. Counting counterclockwise from the top right, that is III.' },
        keep: 'Trap: quadrants are numbered <b>counterclockwise</b>, not clockwise.' },
      { text: 'A(−3, 4) and B(5, 4) have the same ' + v('y') + ', so AB goes straight across. A is 3 left of the ' + v('y') + '-axis and B is 5 right of it.',
        manip: { R: 6, pts: [{ x: -3, y: 4, lab: 'A' }, { x: 5, y: 4, lab: 'B' }], seg: [0, 1] },
        blank: { type: 'type', text: 'Opposite sides, so add: AB = 3 + 5 = {{0}} units', ans: [8], no: 'Count the squares from A to B: 3 to the axis, then 5 more.' },
        keep: 'Opposite sides of the axis: <b>add</b> the distances. (−3, 4) to (5, 4) is 3 + 5 = {{0}}.' },
      { text: 'Mo says the distance from (−3, 4) to (5, 4) is 5 − 3 = 2. What went wrong?',
        blank: { type: 'choose', choices: ['He ignored the sign: −3 is on the other side of the axis, so the distances add', 'Nothing: 2 is right', 'He should have subtracted the ' + v('y') + '-values'], ans: 0, no: 'Look at the picture: AB is 8 squares long, not 2.' },
        keep: 'Trap: 5 − 3 ignores the sign. Check which side of the axis each point is on.' },
      { text: '(2, −1) and (2, −7) have the same ' + v('x') + ' and are both below the ' + v('x') + '-axis: the same side.',
        manip: { R: 8, pts: [{ x: 2, y: -1, lab: '(2, −1)' }, { x: 2, y: -7, lab: '(2, −7)' }], seg: [0, 1] },
        blank: { type: 'type', text: 'Same side, so subtract: 7 − 1 = {{0}} units', ans: [6], no: 'Both are below the axis: 7 down minus 1 down.' },
        keep: 'Same side of the axis: <b>subtract</b> the distances. (2, −1) to (2, −7) is 7 − 1 = {{0}}.' }
    ],
    example: {
      q: 'Find the distance between <b>A(−6, −2)</b> and <b>B(3, −2)</b>. Which quadrant is A in?',
      fig: { manip: { R: 8, grid: false, ticks: false, pts: [{ x: -6, y: -2, lab: 'A(−6, −2)' }, { x: 3, y: -2, lab: 'B(3, −2)' }] } },
      steps: [
        { type: 'mc', q: 'Which coordinates are the same?', choices: ['The ' + v('y') + '-coordinates, −2', 'The ' + v('x') + '-coordinates', 'Neither'], ans: 0 },
        { type: 'mc', q: 'A is at −6 and B is at 3. How do you find the distance?', choices: ['Opposite sides: add the distances from the y-axis', 'Subtract 6 − 3', 'Subtract the y-values'], ans: 0 },
        { type: 'num', q: '|−6| = ?', ans: [6] },
        { type: 'num', q: 'AB = 6 + 3 = ? units', ans: [9] },
        { type: 'mc', q: 'Which quadrant is A(−6, −2) in?', choices: ['Quadrant I', 'Quadrant II', 'Quadrant III', 'Quadrant IV'], ans: 2 }
      ],
      whys: ['Both have ' + v('y') + ' = −2, so AB is horizontal: the distance is the change in ' + v('x') + '.', '−6 is left of the ' + v('y') + '-axis and 3 is right of it, so the path crosses the axis: add.', eq('|−6| = 6') + 'A is 6 units from the ' + v('y') + '-axis.', eq('AB = 6 + 3 = 9') + 'Check: 3 − (−6) = 9 ✓', '(−6, −2) has signs (−, −): bottom left, Quadrant III.']
    },
    summaryTitle: 'The coordinate plane'
  };
})();
