/* Skill: Supplementary, complementary, vertical and adjacent angles (g-angle-facts).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a crossing-lines manipulative, guided
   practice in decide / do steps, then On your own. Problems are generated fresh each time; every answer is computed
   and then checked a second way before it is used. */
(function () {
  'use strict';
  var ID = 'g-angle-facts';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };   // an italic variable
  var X = v('x');
  var DEG = Math.PI / 180;

  var CSS = [
    '.gaf-manip{margin:10px 0;max-width:540px}',
    '.gaf-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF7EC);border-radius:12px;touch-action:none;-webkit-user-select:none;user-select:none}',
    '.gaf-ray{stroke:#1B1A22;stroke-width:3;stroke-linecap:round}',
    '.gaf-o{fill:#1B1A22}',
    '.gaf-pt{fill:#1B1A22}',
    '.gaf-nm{font:600 18px "STIX Two Text","Times New Roman",serif;fill:#1B1A22;text-anchor:middle;dominant-baseline:central}',
    '.gaf-arc{fill:none;stroke-width:3}',
    '.gaf-wedge{stroke:none;opacity:.16}',
    '.gaf-c0{stroke:#1F5FA8;fill:#1F5FA8}.gaf-c1{stroke:#B85C00;fill:#B85C00}.gaf-c2{stroke:#1E7A4F;fill:#1E7A4F}.gaf-c3{stroke:#8A2BB0;fill:#8A2BB0}',
    '.gaf-lab{font:700 16px var(--ui,system-ui,sans-serif);text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:#FBF7EC;stroke-width:5px;stroke-linejoin:round}',
    '.gaf-lab.gaf-c0{fill:#174C88}.gaf-lab.gaf-c1{fill:#8F4700}.gaf-lab.gaf-c2{fill:#16603D}.gaf-lab.gaf-c3{fill:#6E2290}',
    '.gaf-x{font-family:"STIX Two Text","Times New Roman",serif;font-style:italic;font-size:18px}',
    '.gaf-sq{fill:none;stroke:#1B1A22;stroke-width:2}',
    '.gaf-h{fill:#FFC94A;stroke:#1B1A22;stroke-width:2.5;cursor:grab}',
    '.gaf-h:focus{outline:none;stroke:#E8584C;stroke-width:4}',
    '.gaf-nts{font:italic 600 13px var(--ui,system-ui,sans-serif);fill:#4A4560}',
    '.gaf-read{font-size:15px;margin-top:6px;min-height:1.3em;line-height:1.5}',
    '.gaf-tip{font-size:13px;color:var(--muted);margin-top:4px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the manipulative: lines and rays through a point ----------------
     cfg: { mode: 'x' (two crossing lines: rays 0, t, 180, 180 + t), 'right' (a right angle split by a ray: 0, t, 90),
            'line3' (three adjacent angles on a line: 0, t, t2, 180), 'xsplit' (crossing lines with a ray splitting one
            angle: 0, t2, t, 180, 180 + t), t, t2, drag, names, labs: [a label per angle, '' to hide, null for the live
            number], only: [which angles to mark], still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', mode = cfg.mode || 'x', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var half = mode === 'right' || mode === 'line3';
    var W = 540, H = half ? 290 : 340, cx = mode === 'right' ? 200 : W / 2, cy = half ? 240 : H / 2, RL = mode === 'right' ? 200 : half ? 210 : 150;
    var st = { t: cfg.t || 50, t2: cfg.t2 || 120 }, canDrag = !!cfg.drag && !still;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'gaf-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'gaf-read'; read.setAttribute('aria-live', 'polite');
    function pt(a, r) { return [cx + r * Math.cos(a * DEG), cy - r * Math.sin(a * DEG)]; }
    function layout() {   // the rays (angles in degrees, counter-clockwise from the right) and the angles between them
      var t = st.t, t2 = st.t2;
      if (mode === 'right') return { rays: [0, t, 90], arcs: [[0, 1], [1, 2]], names: ['A', 'B', 'C'], cols: [0, 1] };
      if (mode === 'line3') return { rays: [0, t, t2, 180], arcs: [[0, 1], [1, 2], [2, 3]], names: ['A', 'B', 'C', 'D'], cols: [0, 1, 2] };
      if (mode === 'xsplit') return { rays: [0, t2, t, 180, 180 + t], arcs: [[0, 1], [1, 2], [3, 4]], names: ['A', 'B', 'C', 'D', 'E'], cols: [0, 1, 3] };
      return { rays: [0, t, 180, 180 + t], arcs: [[0, 1], [1, 2], [2, 3], [3, 0]], names: ['A', 'B', 'C', 'D'], cols: [0, 1, 0, 1] };
    }
    function meas(L, k) { var a = L.rays[L.arcs[k][0]], b = L.rays[L.arcs[k][1]]; var d = ((b - a) % 360 + 360) % 360; return Math.round(d); }
    function angName(L, k) { var n = cfg.names || L.names; return '∠' + n[L.arcs[k][0]] + 'O' + n[L.arcs[k][1]]; }
    function labelText(el, s) {   // a label with an italic x
      String(s).split(/(x)/).forEach(function (part) { if (!part) return; if (part === 'x') el.appendChild(sv('tspan', { 'class': 'gaf-x' }, 'x')); else el.appendChild(document.createTextNode(part)); });
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var L = layout(), names = cfg.names || L.names, only = cfg.only || L.arcs.map(function (_, k) { return k; });
      only.forEach(function (k) {   // shaded wedges and arcs, one colour per angle (vertical pairs share a colour)
        var a0 = L.rays[L.arcs[k][0]], a1 = L.rays[L.arcs[k][1]]; if (a1 < a0) a1 += 360;
        var m = a1 - a0, r = 30 + (k % 2) * 6 + (m < 30 ? 12 : 0), big = m > 180 ? 1 : 0, p0 = pt(a0, r), p1 = pt(a1, r), cl = 'gaf-c' + L.cols[k];
        if (mode === 'right' && false) return;
        svg.appendChild(sv('path', { 'class': 'gaf-wedge ' + cl, d: 'M' + cx + ' ' + cy + ' L' + p0[0] + ' ' + p0[1] + ' A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + p1[0] + ' ' + p1[1] + ' Z' }));
        svg.appendChild(sv('path', { 'class': 'gaf-arc ' + cl, d: 'M' + p0[0] + ' ' + p0[1] + ' A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + p1[0] + ' ' + p1[1] }));
      });
      L.rays.forEach(function (a, i) {
        var e = pt(a, RL);
        svg.appendChild(sv('line', { 'class': 'gaf-ray', x1: cx, y1: cy, x2: e[0], y2: e[1] }));
        var d = pt(a, RL * 0.86); svg.appendChild(sv('circle', { 'class': 'gaf-pt', cx: d[0], cy: d[1], r: 4 }));
        var n = pt(a, RL * 0.86 + 22); n[1] += (Math.abs(Math.sin(a * DEG)) < 0.2 ? -16 : 0);
        svg.appendChild(sv('text', { 'class': 'gaf-nm', x: n[0], y: n[1] }, names[i]));
      });
      if (mode === 'right') { var q = 13; svg.appendChild(sv('path', { 'class': 'gaf-sq', d: 'M' + (cx + q) + ' ' + cy + ' V' + (cy - q) + ' H' + cx })); }
      svg.appendChild(sv('circle', { 'class': 'gaf-o', cx: cx, cy: cy, r: 4.5 }));
      svg.appendChild(sv('text', { 'class': 'gaf-nm', x: cx + (half ? 0 : -16), y: cy + (half ? 20 : 22) }, 'O'));
      only.forEach(function (k) {   // the labels, along the middle of each angle
        var lab = cfg.labs ? cfg.labs[k] : null; if (lab == null) lab = noRead ? '' : meas(L, k) + '°'; if (lab === '') return;
        var a0 = L.rays[L.arcs[k][0]], a1 = L.rays[L.arcs[k][1]]; if (a1 < a0) a1 += 360;
        var m = a1 - a0, len = String(lab).length, r = 62 + (m < 40 ? 40 + len * 2.5 : len * 3), p = pt((a0 + a1) / 2, r);
        var tx = sv('text', { 'class': 'gaf-lab gaf-c' + L.cols[k], x: p[0].toFixed(1), y: p[1].toFixed(1) }); labelText(tx, lab); svg.appendChild(tx);
      });
      if (cfg.nts) svg.appendChild(sv('text', { 'class': 'gaf-nts', x: W - 12, y: H - 12, 'text-anchor': 'end' }, 'Not drawn to scale'));
      if (canDrag && !locked) {
        var hs = mode === 'line3' ? [['t', 1], ['t2', 2]] : mode === 'xsplit' ? [['t', 2]] : [['t', 1]];
        hs.forEach(function (h) {
          var e = pt(L.rays[h[1]], RL * 0.86), el = sv('circle', { 'class': 'gaf-h', cx: e[0], cy: e[1], r: 11, tabindex: '0', role: 'slider', 'data-k': h[0], 'aria-valuenow': st[h[0]], 'aria-label': 'Point ' + names[h[1]] + '. Use the arrow keys to turn the ray one degree (hold Shift for ten).' });
          el.addEventListener('keydown', function (ev) {
            var d = { ArrowLeft: 1, ArrowUp: 1, ArrowRight: -1, ArrowDown: -1 }[ev.key]; if (!d) return;
            ev.preventDefault(); var o = {}; o[h[0]] = st[h[0]] + d * (ev.shiftKey ? 10 : 1); set(o);
            setTimeout(function () { var hh = svg.querySelector('.gaf-h[data-k=' + h[0] + ']'); if (hh) hh.focus(); }, 0);
          });
          svg.appendChild(el);
        });
      }
      var parts = only.map(function (k) { return angName(L, k) + ' = ' + meas(L, k) + '°'; });
      svg.setAttribute('aria-label', (mode === 'x' ? 'Two lines cross at O.' : mode === 'right' ? 'A right angle AOC split by ray OB.' : mode === 'line3' ? 'Three adjacent angles on the straight line AD.' : 'Two lines cross at O, and ray OB splits angle AOC.') + (noRead ? '' : ' ' + parts.join(', ') + '.'));
      if (noRead) { read.innerHTML = ''; return; }
      var tail = mode === 'x' ? ' · ' + angName(L, 0) + ' + ' + angName(L, 1) + ' = <b>180°</b> · ' + angName(L, 0) + ' and ' + angName(L, 2) + ' are equal'
        : mode === 'right' ? ' · together <b>' + (meas(L, 0) + meas(L, 1)) + '°</b>' : mode === 'line3' ? ' · together <b>' + (meas(L, 0) + meas(L, 1) + meas(L, 2)) + '°</b>' : '';
      read.innerHTML = parts.map(function (p) { return p.replace(/= (\d+)°/, '= <b>$1°</b>'); }).join(', ') + tail;
    }
    function set(o) {
      if (locked) return;
      if (o.t != null) st.t = Math.round(o.t);
      if (o.t2 != null) st.t2 = Math.round(o.t2);
      if (mode === 'x') st.t = Math.max(10, Math.min(170, st.t));
      if (mode === 'right') st.t = Math.max(10, Math.min(80, st.t));
      if (mode === 'line3') { st.t = Math.max(10, Math.min(150, st.t)); st.t2 = Math.max(st.t + 10, Math.min(170, st.t2)); if (o.t != null && st.t2 < st.t + 10) st.t2 = st.t + 10; }
      draw();
    }
    var dragK = null;
    function ang(e) { var r = svg.getBoundingClientRect(), sx = W / r.width, x = (e.clientX - r.left) * sx - cx, y = cy - (e.clientY - r.top) * sx; var a = Math.atan2(y, x) / DEG; if (a < -90) a += 360; return a; }
    svg.addEventListener('pointerdown', function (e) { if (!canDrag || locked || !e.target.classList.contains('gaf-h')) return; dragK = e.target.getAttribute('data-k'); try { svg.setPointerCapture(e.pointerId); } catch (er) { } e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) { if (!dragK) return; var o = {}; o[dragK] = ang(e); set(o); });
    svg.addEventListener('pointerup', function () { dragK = null; });
    var node = document.createElement('div'); node.className = 'gaf-manip'; node.appendChild(svg); node.appendChild(read);
    if (canDrag) { var tip = document.createElement('div'); tip.className = 'gaf-tip'; tip.textContent = 'Drag the round point (or tab to it and use the arrow keys).'; node.appendChild(tip); }
    set({});
    return { node: node, get: function () { return { t: st.t, t2: st.t2 }; }, set: set, lock: function () { locked = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): one angle given; find its vertical, supplementary or complementary partner.
     level 2 (Developed): two angle expressions that are supplementary, vertical or complementary: write the equation
     and solve for x. level 3 (Deep, stretch): three adjacent angles on a line, or a split angle opposite a known one. */
  function ex(p, q) { return (p === 1 ? '' : p) + X + (q > 0 ? ' + ' + q : q < 0 ? ' − ' + (-q) : ''); }        // 3x + 10, typeset
  function exT(p, q) { return (p === 1 ? '' : p) + 'x' + (q > 0 ? ' + ' + q : q < 0 ? ' − ' + (-q) : ''); }     // the same, for a figure label
  function cst(n) { return n < 0 ? '− ' + (-n) : '+ ' + n; }
  var REL = ['They are vertical angles, so they are equal', 'They are supplementary, so they add to 180°', 'They are complementary, so they add to 90°'];
  var UNDO = function (c, P, tot) {
    return { kind: 'decide', key: 'undo', type: 'mc', q: 'What do you do next?', choices: [(c > 0 ? 'Subtract ' + c + ' from' : 'Add ' + (-c) + ' to') + ' both sides', 'Divide both sides by ' + P + ' first', (c > 0 ? 'Subtract ' + c + ' from' : 'Add ' + (-c) + ' to') + ' the left side only'], ans: 0,
      hint: 'Get the ' + X + ' term on its own first. Whatever you do to one side, do to the other.', why: 'Undo the ' + (c > 0 ? '+ ' + c : '− ' + (-c)) + ' on both sides so the equation stays balanced.' };
  };
  function gen(level, R) {
    var en = E();
    if (level === 1) {
      var type = R.pick(['vert', 'supp', 'comp']), a, ans, fig, q;
      if (type === 'comp') { a = R.i(12, 78); if (a === 45) a++; ans = 90 - a; fig = { manip: { mode: 'right', t: a, labs: [a + '°', '?'], noRead: true } }; q = '∠<i>AOC</i> is a right angle. ∠<i>AOB</i> = ' + a + '°. Find ∠<i>BOC</i>.'; }
      else { a = R.i(25, 155); if (a === 90) a++; ans = type === 'vert' ? a : 180 - a;
        fig = { manip: { mode: 'x', t: a, labs: type === 'vert' ? [a + '°', '', '?', ''] : [a + '°', '?', '', ''], only: type === 'vert' ? [0, 2] : [0, 1], noRead: true } };
        q = 'Lines <i>AC</i> and <i>BD</i> cross at <i>O</i>. ∠<i>AOB</i> = ' + a + '°. Find ' + (type === 'vert' ? '∠<i>COD</i>' : '∠<i>BOC</i>') + '.'; }
      var ri = { vert: 0, supp: 1, comp: 2 }[type], target = type === 'vert' ? '∠COD' : '∠BOC';
      var eqs = [X + ' = ' + a + '°', X + ' + ' + a + '° = 180°', X + ' + ' + a + '° = 90°'];
      return {
        q: q, fig: fig,
        steps: [
          { kind: 'decide', key: 'rel', type: 'mc', q: 'How are ∠AOB and ' + target + ' related?', choices: REL, ans: ri,
            hint: type === 'vert' ? 'They are opposite each other where the lines cross.' : type === 'supp' ? 'Together they make the straight line AC.' : 'Together they make the right angle AOC.',
            why: ['Opposite angles where two lines cross are vertical angles: they are equal.', 'Side by side on a straight line (a linear pair): supplementary, they add to 180°.', 'Together they make a right angle: complementary, they add to 90°.'][ri] },
          { kind: 'do', type: 'mc', q: 'Let ' + X + ' = ' + target + '. Which equation fits?', choices: eqs, ans: ri, hint: 'Use the relationship from the last step.', why: en.eq(eqs[ri]) },
          { kind: 'do', type: 'num', final: 1, lab: target + ' =', unit: '°', q: 'Solve: ' + target + ' = ?°', ans: [ans], hint: ri === 0 ? 'Equal angles.' : 'Subtract ' + a + ' from ' + (ri === 1 ? 180 : 90) + '.',
            why: ri === 0 ? en.eq(target + ' = ' + a + '°') : en.eq(X + ' = ' + (ri === 1 ? 180 : 90) + ' − ' + a) + en.eq(X + ' = ' + ans + '°'),
            trap: { v: [180 - a, 90 - a, a].filter(function (x) { return x !== ans && x > 0; }), say: ri === 0 ? 'Vertical angles are equal; they do not add to 180°.' : ri === 1 ? 'Supplementary angles add to 180°, not 90°, and these two are not opposite each other.' : 'Complementary angles add to 90° (a right angle), not 180°.' } }
        ],
        verify: function () { return ri === 0 ? ans === a : ri === 1 ? ans + a === 180 : ans + a === 90; }
      };
    }
    if (level === 2) {
      var ty = R.pick(['supp', 'vert', 'comp']), x, p, r, q2, s, n = 0;
      for (;;) {
        n++;
        if (ty === 'vert') { x = R.i(5, 30); p = R.i(3, 7); r = R.i(1, p - 1); q2 = R.i(-20, 20); s = (p - r) * x + q2; var ang1 = p * x + q2; if ((ang1 >= 20 && ang1 <= 160 && s >= -30 && s <= 90 && q2 !== 0 && s !== 0 && s !== q2) || n > 60) break; }
        else { var tot0 = ty === 'supp' ? 180 : 90; x = R.i(ty === 'supp' ? 8 : 4, ty === 'supp' ? 40 : 18); p = R.i(2, 5); r = R.i(1, 4); q2 = R.i(-10, 25); s = tot0 - (p + r) * x - q2;
          var A1 = p * x + q2, A2 = r * x + s; if ((A1 >= 15 && A2 >= 15 && s >= -25 && s <= 50 && q2 !== 0 && s !== 0 && q2 + s !== 0 && A1 !== A2) || n > 60) break; }
      }
      if (n > 60) { ty = 'supp'; x = 35; p = 3; q2 = 10; r = 2; s = -5; }
      var tot = ty === 'supp' ? 180 : 90, a1 = p * x + q2, a2 = r * x + s, e1 = '(' + ex(p, q2) + ')°', e2 = '(' + ex(r, s) + ')°';
      var figL = ty === 'comp' ? { mode: 'right', t: a1, labs: ['(' + exT(p, q2) + ')°', '(' + exT(r, s) + ')°'], noRead: true }
        : ty === 'supp' ? { mode: 'x', t: a1, labs: ['(' + exT(p, q2) + ')°', '(' + exT(r, s) + ')°', '', ''], only: [0, 1], noRead: true }
          : { mode: 'x', t: a1, labs: ['(' + exT(p, q2) + ')°', '', '(' + exT(r, s) + ')°', ''], only: [0, 2], noRead: true };
      var EQS = ['(' + ex(p, q2) + ') + (' + ex(r, s) + ') = 180', ex(p, q2) + ' = ' + ex(r, s), '(' + ex(p, q2) + ') + (' + ex(r, s) + ') = 90'], ei = { supp: 0, vert: 1, comp: 2 }[ty];
      var qtxt = ty === 'supp' ? 'Lines <i>AC</i> and <i>BD</i> cross at <i>O</i>. ∠<i>AOB</i> = ' + e1 + ' and ∠<i>BOC</i> = ' + e2 + '. Find ' + X + '.'
        : ty === 'vert' ? 'Lines <i>AC</i> and <i>BD</i> cross at <i>O</i>. ∠<i>AOB</i> = ' + e1 + ' and ∠<i>COD</i> = ' + e2 + '. Find ' + X + '.'
          : '∠<i>AOC</i> is a right angle. ∠<i>AOB</i> = ' + e1 + ' and ∠<i>BOC</i> = ' + e2 + '. Find ' + X + '.';
      var eqKind = { kind: 'decide', key: 'eq-kind', type: 'mc', q: 'Which equation fits the two angles?', choices: EQS, ans: ei,
        hint: ty === 'vert' ? 'The two angles are opposite each other.' : ty === 'supp' ? 'The two angles sit side by side on a straight line.' : 'The two angles fill a right angle.',
        why: [ 'A linear pair is supplementary: add the angles and set the sum to 180.', 'Vertical angles are equal: set the expressions equal.', 'They fill a right angle: add them and set the sum to 90.'][ei] + en.eq(EQS[ei]) };
      var wrongX = function (v2) { return isFinite(v2) && v2 !== x ? [v2] : []; };
      var trapsX = [].concat(ty === 'vert' ? wrongX((180 - q2 - s) / (p + r)) : wrongX((s - q2) / (p - r)), ty === 'supp' ? wrongX((90 - q2 - s) / (p + r)) : ty === 'comp' ? wrongX((180 - q2 - s) / (p + r)) : []);
      if (ty === 'vert') {
        var P = p - r, C = q2, rhs = s - q2;
        return {
          q: qtxt, fig: { manip: figL },
          steps: [
            eqKind,
            { kind: 'do', type: 'num', q: 'Subtract ' + ex(r, 0) + ' from both sides. The equation becomes ?' + X + ' ' + cst(C) + ' = ' + s + '. What is the number in front of ' + X + '?', ans: [P], hint: p + ' − ' + r, why: en.eq(ex(P, C) + ' = ' + s) },
            UNDO(C, P),
            { kind: 'do', type: 'num', q: 'Now ' + P + X + ' = ?', ans: [rhs], hint: s + ' ' + (C > 0 ? '− ' + C : '+ ' + (-C)), why: en.eq(P + X + ' = ' + rhs) },
            { kind: 'do', type: 'num', final: 1, lab: X + ' =', q: 'Divide both sides by ' + P + ': ' + X + ' = ?', ans: [x], hint: rhs + ' ÷ ' + P, why: en.eq(X + ' = ' + rhs + ' ÷ ' + P) + en.eq(X + ' = ' + x), trap: { v: trapsX, say: 'Vertical angles are equal: set the two expressions equal, do not add them to 180.' } },
            { kind: 'do', type: 'num', q: 'Check: put ' + X + ' = ' + x + ' into both expressions. Each angle = ?°', ans: [a1], hint: p + '(' + x + ') ' + cst(q2), why: en.eq(p + '(' + x + ') ' + cst(q2) + ' = ' + a1 + '°') + en.eq(r + '(' + x + ') ' + cst(s) + ' = ' + a2 + '°') + 'Equal, as vertical angles must be ✓' }
          ],
          verify: function () { return a1 === a2 && P * x + C === s && x > 0; }
        };
      }
      var Pc = p + r, Cc = q2 + s, rhs2 = tot - Cc;
      return {
        q: qtxt, fig: { manip: figL },
        steps: [
          eqKind,
          { kind: 'do', type: 'num', q: 'Combine like terms: ?' + X + ' ' + cst(Cc) + ' = ' + tot + '. What is the number in front of ' + X + '?', ans: [Pc], hint: 'Add the ' + X + ' terms: ' + p + X + ' + ' + ex(r, 0) + '.', why: en.eq(ex(Pc, Cc) + ' = ' + tot) },
          UNDO(Cc, Pc),
          { kind: 'do', type: 'num', q: 'Now ' + Pc + X + ' = ?', ans: [rhs2], hint: tot + ' ' + (Cc > 0 ? '− ' + Cc : '+ ' + (-Cc)), why: en.eq(Pc + X + ' = ' + rhs2) },
          { kind: 'do', type: 'num', final: 1, lab: X + ' =', q: 'Divide both sides by ' + Pc + ': ' + X + ' = ?', ans: [x], hint: rhs2 + ' ÷ ' + Pc, why: en.eq(X + ' = ' + rhs2 + ' ÷ ' + Pc) + en.eq(X + ' = ' + x),
            trap: { v: trapsX, say: ty === 'supp' ? 'Supplementary angles add to 180°. Add the expressions; don\'t set them equal, and don\'t use 90.' : 'Complementary angles add to 90°, not 180°. Add the expressions; don\'t set them equal.' } },
          { kind: 'do', type: 'num', q: 'Check: the two angles are ?° and ?°', ans: [a1, a2], hint: 'Put ' + X + ' = ' + x + ' into each expression.', why: en.eq(p + '(' + x + ') ' + cst(q2) + ' = ' + a1 + '°') + en.eq(r + '(' + x + ') ' + cst(s) + ' = ' + a2 + '°') + 'Check: ' + a1 + ' + ' + a2 + ' = ' + tot + ' ✓' }
        ],
        verify: function () { return a1 + a2 === tot && Pc * x + Cc === tot && a1 > 0 && a2 > 0; }
      };
    }
    // level 3: three adjacent angles on a line, or a split angle opposite a known angle
    var x3, a, b, c, d, m = 0, split = R.f() < 0.5;
    for (;;) {
      m++; x3 = R.i(4, 25); a = R.i(1, 4); b = R.i(1, 4); c = R.i(-10, 25);
      if (split) { d = (a + b) * x3 + c; if ((d >= 50 && d <= 150 && a * x3 >= 15 && b * x3 + c >= 15 && c !== 0) || m > 80) break; }
      else { d = 180 - (a + b) * x3 - c; if ((d >= 20 && d <= 110 && a * x3 >= 15 && b * x3 + c >= 15 && c !== 0 && c + d !== 0) || m > 80) break; }
    }
    if (m > 80) { split = false; x3 = 20; a = 2; b = 1; c = 10; d = 110; }
    var A = a * x3, B = b * x3 + c;
    if (split) {
      var Pp = a + b, rhs3 = d - c;
      return {
        q: 'Lines <i>AD</i> and <i>CE</i> cross at <i>O</i>, and ray <i>OB</i> splits ∠<i>AOC</i>. ∠<i>AOB</i> = (' + ex(a, 0) + ')°, ∠<i>BOC</i> = (' + ex(b, c) + ')° and ∠<i>DOE</i> = ' + d + '°. Find ' + X + ' and ∠<i>BOC</i>.',
        fig: { manip: { mode: 'xsplit', t: d, t2: A, labs: ['(' + exT(a, 0) + ')°', '(' + exT(b, c) + ')°', d + '°'], noRead: true } },
        steps: [
          { kind: 'decide', key: 'vert-whole', type: 'mc', q: 'How are ∠AOC (both parts together) and ∠DOE related?', choices: ['They are vertical angles, so they are equal', 'They are supplementary, so they add to 180°', 'They are adjacent, so they add to 90°'], ans: 0,
            hint: 'Find the angle directly opposite ∠DOE where the lines cross.', why: '∠AOC and ∠DOE are opposite each other: vertical angles are equal.' },
          { kind: 'do', type: 'mc', q: 'Which equation fits?', choices: [ex(a, 0) + ' + (' + ex(b, c) + ') = ' + d, ex(a, 0) + ' + (' + ex(b, c) + ') + ' + d + ' = 180', ex(a, 0) + ' = ' + ex(b, c)], ans: 0,
            hint: 'The two parts add up to the whole ∠AOC.', why: en.eq(ex(a, 0) + ' + (' + ex(b, c) + ') = ' + d) },
          { kind: 'do', type: 'num', q: 'Combine like terms: ?' + X + ' ' + cst(c) + ' = ' + d + '. What is the number in front of ' + X + '?', ans: [Pp], hint: a + ' + ' + b, why: en.eq(ex(Pp, c) + ' = ' + d) },
          UNDO(c, Pp),
          { kind: 'do', type: 'num', final: 1, lab: X + ' =', q: Pp + X + ' = ' + rhs3 + ', so ' + X + ' = ?', ans: [x3], hint: rhs3 + ' ÷ ' + Pp, why: en.eq(Pp + X + ' = ' + rhs3) + en.eq(X + ' = ' + x3), trap: { v: [(180 - d - c) / Pp].filter(function (z) { return z !== x3; }), say: 'The two parts make ∠AOC, which equals ∠DOE (vertical angles). They do not add to 180°.' } },
          { kind: 'decide', key: 'sub', type: 'mc', q: 'How do you find ∠BOC now?', choices: ['Put ' + X + ' = ' + x3 + ' into ' + ex(b, c), '∠BOC = ' + X + ', so it is ' + x3 + '°', 'Subtract ' + x3 + ' from 180'], ans: 0, hint: 'You found ' + X + ', not the angle.', why: 'Substitute ' + X + ' into the expression for ∠BOC.' },
          { kind: 'do', type: 'num', final: 1, lab: '∠BOC =', unit: '°', q: '∠BOC = ' + b + '(' + x3 + ') ' + cst(c) + ' = ?°', ans: [B], hint: 'Multiply first, then ' + (c > 0 ? 'add' : 'subtract') + '.', why: en.eq('∠' + v('BOC') + ' = ' + b + '(' + x3 + ') ' + cst(c)) + en.eq('∠' + v('BOC') + ' = ' + B + '°') + 'Check: ' + A + ' + ' + B + ' = ' + d + ' ✓', trap: { v: [x3].filter(function (z) { return z !== B; }), say: 'That is ' + X + '. Put it into the expression for ∠BOC.' } }
        ],
        verify: function () { return A + B === d && A > 0 && B > 0 && Pp * x3 + c === d; }
      };
    }
    var P3 = a + b, C3 = c + d, rhs4 = 180 - C3;
    return {
      q: 'Points <i>A</i>, <i>O</i> and <i>D</i> are on a straight line. ∠<i>AOB</i> = (' + ex(a, 0) + ')°, ∠<i>BOC</i> = (' + ex(b, c) + ')° and ∠<i>COD</i> = ' + d + '°. Find ' + X + ' and ∠<i>BOC</i>.',
      fig: { manip: { mode: 'line3', t: A, t2: A + B, labs: ['(' + exT(a, 0) + ')°', '(' + exT(b, c) + ')°', d + '°'], noRead: true } },
      steps: [
        { kind: 'decide', key: 'sum3', type: 'mc', q: 'The three angles fill the straight angle AOD. What do they add to?', choices: ['180°', '360°', '90°'], ans: 0, hint: 'A straight line is half of a full turn.', why: 'Adjacent angles that make a straight line add to 180°.' },
        { kind: 'do', type: 'mc', q: 'Which equation fits?', choices: [ex(a, 0) + ' + (' + ex(b, c) + ') + ' + d + ' = 180', ex(a, 0) + ' + (' + ex(b, c) + ') = ' + d, ex(a, 0) + ' + (' + ex(b, c) + ') + ' + d + ' = 360'], ans: 0, hint: 'Add all three angles.', why: en.eq(ex(a, 0) + ' + (' + ex(b, c) + ') + ' + d + ' = 180') },
        { kind: 'do', type: 'num', q: 'Combine like terms: ' + ex(P3, C3) + ' = 180. Type the number in front of ' + X + ', then the constant.', ans: [P3, C3], lab: 'coefficient, constant', hint: X + ' terms: ' + a + ' + ' + b + '. Numbers: ' + c + ' + ' + d + '.', why: en.eq(ex(P3, C3) + ' = 180') },
        UNDO(C3, P3),
        { kind: 'do', type: 'num', final: 1, lab: X + ' =', q: P3 + X + ' = ' + rhs4 + ', so ' + X + ' = ?', ans: [x3], hint: rhs4 + ' ÷ ' + P3, why: en.eq(P3 + X + ' = ' + rhs4) + en.eq(X + ' = ' + x3), trap: { v: [(360 - C3) / P3, (90 - C3) / P3].filter(function (z) { return z !== x3 && z > 0; }), say: 'Angles on a straight line add to 180°.' } },
        { kind: 'decide', key: 'sub', type: 'mc', q: 'How do you find ∠BOC now?', choices: ['Put ' + X + ' = ' + x3 + ' into ' + ex(b, c), '∠BOC = ' + X + ', so it is ' + x3 + '°', 'Subtract ' + x3 + ' from 180'], ans: 0, hint: 'You found ' + X + ', not the angle.', why: 'Substitute ' + X + ' into the expression for ∠BOC.' },
        { kind: 'do', type: 'num', final: 1, lab: '∠BOC =', unit: '°', q: '∠BOC = ' + b + '(' + x3 + ') ' + cst(c) + ' = ?°', ans: [B], hint: 'Multiply first, then ' + (c > 0 ? 'add' : 'subtract') + '.', why: en.eq('∠' + v('BOC') + ' = ' + b + '(' + x3 + ') ' + cst(c)) + en.eq('∠' + v('BOC') + ' = ' + B + '°') + 'Check: ' + A + ' + ' + B + ' + ' + d + ' = 180 ✓', trap: { v: [x3].filter(function (z) { return z !== B; }), say: 'That is ' + X + '. Put it into the expression for ∠BOC.' } }
      ],
      verify: function () { return A + B + d === 180 && A > 0 && B > 0 && P3 * x3 + C3 === 180; }
    };
  }

  SK[ID] = {
    id: ID, area: 'G', name: 'Angle relationships', full: 'Supplementary, complementary, vertical and adjacent angles',
    manip: manip, gen: gen,
    hook: {
      q: 'Open scissors make an X. The blades open to 35°. What is the angle between the handles, directly opposite?',
      fig: { manip: { mode: 'x', t: 35, labs: ['35°', '', '?', ''], only: [0, 2], noRead: true } },
      choices: ['35°', '145°', '55°'], ans: 0,
      after: 'The handles open exactly as wide as the blades: 35°. Opposite angles where two lines cross are always equal. Angle pairs like this have names and rules, and the rules let you find unknown angles without a protractor.'
    },
    notes: [
      { text: 'Two crossing lines make four angles. Drag point <i>B</i> until ∠<i>AOB</i> is <b>40°</b>.',
        manip: { mode: 'x', t: 62, drag: true },
        blank: { type: 'manip', check: function (s) { return s.t === 40; }, ans: '40°', fill: function (m) { m.set({ t: 40 }); }, no: 'Drag the round point (or use the arrow keys) until the readout says ∠AOB = 40°.' },
        keep: 'Two crossing lines make four angles at <i>O</i>.' },
      { text: '∠<i>AOB</i> and ∠<i>COD</i> are opposite each other: they are <b>vertical angles</b>. Drag the line and watch them. Vertical angles are always …',
        manip: { mode: 'x', t: 40, drag: true },
        blank: { type: 'choose', choices: ['equal', 'adding to 180°', 'adding to 90°'], ans: 0, no: 'Watch the readout: ∠AOB and ∠COD always show the same number.' },
        keep: '<b>Vertical angles</b> (opposite, where two lines cross) are <b>equal</b>.' },
      { text: '∠<i>AOB</i> and ∠<i>BOC</i> sit side by side on the straight line <i>AC</i>. Angles that add to 180° are <b>supplementary</b>.',
        blank: { type: 'type', text: '40° + {{0}}° = 180°', ans: [140], no: 'A straight line is 180°. What is left after 40°?' },
        keep: '<b>Supplementary</b> angles add to 180°. A linear pair: 40° + {{0}}° = 180°.' },
      { text: 'Here ∠<i>AOC</i> is a right angle, split by ray <i>OB</i>. Drag <i>B</i>: the two parts always add to 90°. Angles that add to 90° are …',
        manip: { mode: 'right', t: 30, drag: true },
        blank: { type: 'choose', choices: ['supplementary', 'complementary', 'vertical'], ans: 1, no: 'Supplementary is 180°. Two angles that make a right angle are complementary.' },
        keep: '<b>Complementary</b> angles add to 90°. (C before S, 90 before 180.)' },
      { text: 'Sam says, "Vertical angles always add to 180°." True or false?',
        blank: { type: 'choose', choices: ['True', 'False: vertical angles are equal. Angles side by side on a line add to 180°.'], ans: 1, no: 'Drag the crossing lines again: ∠AOB = 40° and ∠COD = 40°, and 40 + 40 is not 180.' },
        keep: 'Trap: vertical angles are <i>equal</i>; a linear pair adds to 180°. Supplementary means 180°, not 90°.' },
      { text: '<b>Adjacent</b> angles share a vertex and a side and don\'t overlap. Drag <i>B</i> and <i>C</i>: three adjacent angles fill the straight line <i>AD</i>.',
        manip: { mode: 'line3', t: 50, t2: 115, drag: true },
        blank: { type: 'type', text: '∠AOB + ∠BOC + ∠COD = {{0}}°', ans: [180], no: 'Watch the "together" total in the readout: they make a straight line.' },
        keep: 'Adjacent angles on a straight line add to {{0}}°.' },
      { text: 'Two supplementary angles measure (3' + X + ' + 10)° and (2' + X + ' − 5)°. Which equation do you solve?',
        blank: { type: 'choose', choices: ['(3' + X + ' + 10) + (2' + X + ' − 5) = 180', '3' + X + ' + 10 = 2' + X + ' − 5', '(3' + X + ' + 10) + (2' + X + ' − 5) = 90'], ans: 0, no: 'Supplementary means the angles ADD to 180. Set them equal only for vertical angles.' },
        keep: 'Supplementary: add and set equal to 180. Vertical: set the expressions equal.' },
      { text: 'Combine like terms: 5' + X + ' + 5 = 180. Undo the + 5, then divide by 5.',
        blank: { type: 'type', text: '5x = {{0}}, so x = {{1}}', ans: [175, 35], no: '180 − 5 = 175, then 175 ÷ 5.' },
        keep: '5' + X + ' + 5 = 180 → 5' + X + ' = {{0}} → ' + X + ' = {{1}}. Check: 115° + 65° = 180° ✓' }
    ],
    example: {
      q: 'Lines <i>AC</i> and <i>BD</i> cross at <i>O</i>. ∠<i>AOB</i> = (4' + X + ' + 8)° and ∠<i>BOC</i> = (2' + X + ' + 10)°. Find ' + X + ' and ∠<i>AOB</i>.',
      fig: { manip: { mode: 'x', t: 116, labs: ['(4x + 8)°', '(2x + 10)°', '', ''], only: [0, 1], noRead: true } },
      steps: [
        { type: 'mc', q: 'How are ∠AOB and ∠BOC related?', choices: REL, ans: 1 },
        { type: 'mc', q: 'Which equation fits?', choices: ['(4' + X + ' + 8) + (2' + X + ' + 10) = 180', '4' + X + ' + 8 = 2' + X + ' + 10', '(4' + X + ' + 8) + (2' + X + ' + 10) = 90'], ans: 0 },
        { type: 'num', q: 'Combine like terms: ?' + X + ' + 18 = 180. The number in front of ' + X + ' is ?', ans: [6] },
        { type: 'num', q: 'Subtract 18 from both sides: 6' + X + ' = ?', ans: [162] },
        { type: 'num', q: 'Divide by 6: ' + X + ' = ?', ans: [27] },
        { type: 'num', q: '∠AOB = 4(27) + 8 = ?°', ans: [116] }
      ],
      whys: ['They sit side by side on the straight line <i>AC</i>: supplementary.', '', '', '', '', '']
    },
    summaryTitle: 'Angle relationships'
  };
  (function () {
    var eq = function (h) { return window.SFA_ENGINE ? window.SFA_ENGINE.eq(h) : '<div class="eqln">' + h + '</div>'; }, w = SK[ID].example.whys;
    w[1] = 'Add the two angles and set the sum to 180.' + eq('(4' + X + ' + 8) + (2' + X + ' + 10) = 180');
    w[2] = eq('6' + X + ' + 18 = 180'); w[3] = eq('6' + X + ' = 162'); w[4] = eq(X + ' = 27');
    w[5] = eq('∠' + v('AOB') + ' = 4(27) + 8') + eq('∠' + v('AOB') + ' = 116°') + 'Check: ∠' + v('BOC') + ' = 2(27) + 10 = 64°, and 116 + 64 = 180 ✓';
  })();
})();
