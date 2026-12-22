/* Skill: Systems of linear equations (oa-systems).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a two-line grapher: line 1 (purple) and
   line 2 (teal) each have sliders for m and b; where they cross is marked, and the readout checks that point in both
   equations. Parallel lines (no solution) and the same line twice (infinitely many) are named. Guided practice solves by
   substitution and by elimination in decide / do steps, then On your own. Problems are generated fresh; every answer is
   computed by the method taught and then checked a second, independent way (Cramer's rule on the original coefficients,
   or the point substituted into both original equations). */
(function () {
  'use strict';
  var ID = 'oa-systems', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x'), Y = v('y');
  function EQ(h) { return '<div class="eqln">' + h + '</div>'; }
  function eq(h) { return E() && E().eq ? E().eq(h) : EQ(h); }
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  function num(n) {
    var r = Math.round(n * 1e9) / 1e9, s = r < 0 ? '−' : '', a = Math.abs(r);
    if (close(a, Math.round(a))) return s + Math.round(a);
    for (var d = 2; d <= 24; d++) { var k = a * d; if (close(k, Math.round(k))) { var g = gcd(Math.round(k), d); return s + frac(Math.round(k) / g, d / g); } }
    return s + String(Math.round(a * 1000) / 1000);
  }
  function txt(n) { var r = Math.round(n * 1e9) / 1e9; if (close(r, Math.round(r))) return (r < 0 ? '−' : '') + Math.abs(Math.round(r)); for (var d = 2; d <= 24; d++) { var k = Math.abs(r) * d; if (close(k, Math.round(k))) { var g = gcd(Math.round(k), d); return (r < 0 ? '−' : '') + Math.round(k) / g + '/' + d / g; } } return String(r); }
  function par(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }
  function plus(b) { return (b < 0 ? ' − ' : ' + ') + num(Math.abs(b)); }
  function xT(a, V) { V = V || X; return close(a, 1) ? V : close(a, -1) ? '−' + V : num(a) + V; }
  function lin(m, b) { return close(m, 0) ? num(b) : xT(m) + (close(b, 0) ? '' : plus(b)); }
  function cm(m, x) { return (close(m, 1) ? '' : close(m, -1) ? '−' : num(m)) + '(' + num(x) + ')'; }   // m(x) for substituting: 2(3), −(3), (3)
  function line(m, b) { return Y + ' = ' + lin(m, b); }
  // ax + by = c, written properly (coefficient 1 hidden, − for a negative y-coefficient)
  function std(a, b, c, V1, V2) { V1 = V1 || X; V2 = V2 || Y; return xT(a, V1) + (b < 0 ? ' − ' : ' + ') + xT(Math.abs(b), V2) + ' = ' + num(c); }
  function L1(h) { return '<span class="sy-c1">' + h + '</span>'; } function L2(h) { return '<span class="sy-c2">' + h + '</span>'; }
  function shuffle(arr, R) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(right, wrongs, R) {
    var items = [{ t: right, say: null }].concat(wrongs), sh = shuffle(items, R), traps = [];
    sh.forEach(function (it, i) { if (it.say) traps.push({ choice: i, say: it.say }); });
    return { choices: sh.map(function (it) { return it.t; }), ans: sh.indexOf(items[0]), trap: traps };
  }
  function nz(R, lo, hi) { var k = 0; do { k = R.i(lo, hi); } while (k === 0); return k; }

  /* ---------------- styles (once) ---------------- */
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.sy-c1{color:#5B3AB5;font-weight:700}.sy-c2{color:#0B6B5F;font-weight:700}',
      '.sy-manip{margin:10px 0;max-width:620px}',
      '.sy-pad{background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;padding:10px}',
      '.sy-svg{display:block;width:100%;max-width:360px;height:auto;margin:0 auto;touch-action:none;user-select:none}',
      '.sy-gl{stroke:#D9D1BB;stroke-width:1}.sy-ax{stroke:#1B1A22;stroke-width:2}',
      '.sy-tl{font:600 12px var(--mono,monospace);fill:#3A3550;paint-order:stroke;stroke:#FBF8EE;stroke-width:3px}',
      '.sy-axl{font:italic 700 16px "STIX Two Text",serif;fill:#1B1A22}',
      '.sy-l1{stroke:#6B47C7;stroke-width:3.5}.sy-l2{stroke:#0F8A7A;stroke-width:3.5}.sy-l2.same{stroke-dasharray:10 8;stroke-width:3}',
      '.sy-pt{fill:#D92D20;stroke:#fff;stroke-width:2.5}',
      '.sy-ptl{font:700 14px var(--ui,sans-serif);fill:#9B1C13;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
      '.sy-sl{display:grid;grid-template-columns:auto 1fr auto;gap:2px 10px;align-items:center;margin-top:8px}',
      '.sy-sl label{font:600 14px var(--ui,sans-serif)}',
      '.sy-sl input[type=range]{width:100%}.sy-sl .s1{accent-color:#6B47C7}.sy-sl .s2{accent-color:#0F8A7A}',
      '.sy-sl output{font:700 17px "STIX Two Text",serif;min-width:2.6em;text-align:right}',
      '.sy-sl .sy-h{grid-column:1 / -1;font:700 13px var(--ui,sans-serif);margin-top:4px}',
      '.sy-read{font-size:15px;margin-top:6px;min-height:4.4em;color:var(--ink,#1B1A22);line-height:1.7}',
      '.sy-tip{font-size:13px;color:var(--muted,#5A5468);margin-top:2px}',
      '.sy-sys{display:inline-flex;flex-direction:column;border-left:2px solid currentColor;padding-left:10px;margin:4px 0;font:19px "STIX Two Text",serif;line-height:1.5}'
    ].join('\n');
    document.head.appendChild(s);
  }
  css();
  function sys(a, b) { return '<span class="sy-sys"><span>' + a + '</span><span>' + b + '</span></span>'; }

  /* ---------------- the manipulative: two lines on one grid ----------------
     cfg: { l1: { m, b }, l2: { m, b }, fix1 / fix2 (no sliders for that line), noPoint (the crossing is drawn but its
            coordinates are not printed: the student reads them), hideStill (On your own shows nothing), still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var node = document.createElement('div'); node.className = 'sy-manip';
    if (cfg.still && cfg.hideStill) { node.style.display = 'none'; return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } }; }
    var NS = 'http://www.w3.org/2000/svg', lo = -6, hi = 6, C = 24, P = 26, S = (hi - lo) * C + 2 * P;
    var a1 = cfg.l1 || { m: 1, b: 0 }, a2 = cfg.l2 || { m: -1, b: 2 };
    var st = { m1: a1.m, b1: a1.b, m2: a2.m, b2: a2.b }, locked = false, live = !cfg.still;
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    function gx(x) { return P + (x - lo) * C; } function gy(y) { return P + (hi - y) * C; }
    var pad = document.createElement('div'); pad.className = 'sy-pad'; node.appendChild(pad);
    var svg = sv('svg', { 'class': 'sy-svg', viewBox: '0 0 ' + S + ' ' + S, role: 'img' }); pad.appendChild(svg);
    var read = document.createElement('div'); read.className = 'sy-read'; read.setAttribute('aria-live', 'polite');
    var cid = 'syc' + Math.floor(Math.random() * 1e9);
    function seg(m, b, cls) { return sv('line', { 'class': cls, x1: gx(lo), y1: gy(m * lo + b), x2: gx(hi), y2: gy(m * hi + b), 'clip-path': 'url(#' + cid + ')' }); }
    function kind() { if (close(st.m1, st.m2)) return close(st.b1, st.b2) ? 'same' : 'parallel'; return 'one'; }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var cp = sv('clipPath', { id: cid }); cp.appendChild(sv('rect', { x: gx(lo), y: gy(hi), width: (hi - lo) * C, height: (hi - lo) * C })); var df = sv('defs', {}); df.appendChild(cp); svg.appendChild(df);
      var i;
      for (i = lo; i <= hi; i++) { svg.appendChild(sv('line', { 'class': 'sy-gl', x1: gx(i), y1: gy(lo), x2: gx(i), y2: gy(hi) })); svg.appendChild(sv('line', { 'class': 'sy-gl', x1: gx(lo), y1: gy(i), x2: gx(hi), y2: gy(i) })); }
      svg.appendChild(sv('line', { 'class': 'sy-ax', x1: gx(lo), y1: gy(0), x2: gx(hi), y2: gy(0) })); svg.appendChild(sv('line', { 'class': 'sy-ax', x1: gx(0), y1: gy(lo), x2: gx(0), y2: gy(hi) }));
      for (i = lo; i <= hi; i += 2) if (i) { svg.appendChild(sv('text', { 'class': 'sy-tl', x: gx(i), y: gy(0) + 15, style: 'text-anchor:middle' }, txt(i))); svg.appendChild(sv('text', { 'class': 'sy-tl', x: gx(0) - 5, y: gy(i) + 4, style: 'text-anchor:end' }, txt(i))); }
      svg.appendChild(sv('text', { 'class': 'sy-axl', x: gx(hi) + 4, y: gy(0) - 7, style: 'text-anchor:end' }, 'x'));
      svg.appendChild(sv('text', { 'class': 'sy-axl', x: gx(0) + 8, y: gy(hi) + 13 }, 'y'));
      var k = kind();
      svg.appendChild(seg(st.m1, st.b1, 'sy-l1'));
      svg.appendChild(seg(st.m2, st.b2, 'sy-l2' + (k === 'same' ? ' same' : '')));
      var px = null, py = null;
      if (k === 'one') {
        px = (st.b2 - st.b1) / (st.m1 - st.m2); py = st.m1 * px + st.b1;
        if (px >= lo && px <= hi && py >= lo && py <= hi) {
          svg.appendChild(sv('circle', { 'class': 'sy-pt', cx: gx(px), cy: gy(py), r: 6.5 }));
          if (!cfg.noPoint && !cfg.still) {
            var right = px < 2, up = py < 4;   // the label goes where there is room, away from the edges
            svg.appendChild(sv('text', { 'class': 'sy-ptl', x: gx(px) + (right ? 11 : -11), y: gy(py) + (up ? -10 : 20), style: 'text-anchor:' + (right ? 'start' : 'end') }, '(' + txt(px) + ', ' + txt(py) + ')'));
          }
        }
      }
      svg.setAttribute('aria-label', ('Line 1: y = ' + txt(st.m1) + 'x + ' + txt(st.b1) + '. Line 2: y = ' + txt(st.m2) + 'x + ' + txt(st.b2) + '. ' + (k === 'one' ? (cfg.noPoint ? 'They cross at one point.' : 'They cross at (' + txt(px) + ', ' + txt(py) + ').') : k === 'same' ? 'They are the same line.' : 'They are parallel.')).replace(/\+ −/g, '− '));
      outs.forEach(function (o) { o.out.innerHTML = num(st[o.k]); o.inp.value = String(st[o.k]); o.inp.setAttribute('aria-valuetext', o.k.charAt(0) + ' = ' + txt(st[o.k])); });
      if (cfg.noRead || cfg.still) { read.innerHTML = ''; return; }
      var h = L1('Line 1: ' + line(st.m1, st.b1)) + ' &nbsp;·&nbsp; ' + L2('Line 2: ' + line(st.m2, st.b2)) + '<br>';
      if (k === 'same') h += '<b>Same line.</b> Every point on it works in both equations: <b>infinitely many solutions</b>.';
      else if (k === 'parallel') h += '<b>Parallel:</b> same slope, different y-intercepts. They never meet: <b>no solution</b>.';
      else if (cfg.noPoint) h += 'The lines cross at <b>one point</b>: one solution. Read it from the grid.';
      else {
        var on = px >= lo && px <= hi && py >= lo && py <= hi;
        h += 'They cross at <b>(' + num(px) + ', ' + num(py) + ')</b>' + (on ? '' : ' (off this grid)') + '. Check it in both: ' + L1(cm(st.m1, px) + plus(st.b1) + ' = ' + num(py) + ' ✓') + ' and ' + L2(cm(st.m2, px) + plus(st.b2) + ' = ' + num(py) + ' ✓');
      }
      read.innerHTML = h;
    }
    var sl = document.createElement('div'), outs = []; sl.className = 'sy-sl';
    function slider(lab, k, min, max, step, cls) {
      var l = document.createElement('label'), i = document.createElement('input'), o = document.createElement('output');
      i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = st[k]; i.className = cls; var idn = 'sy' + Math.floor(Math.random() * 1e9); i.id = idn; l.htmlFor = idn; l.innerHTML = lab;
      i.addEventListener('input', function () { var o2 = {}; o2[k] = +i.value; set(o2); });
      sl.appendChild(l); sl.appendChild(i); sl.appendChild(o); outs.push({ k: k, inp: i, out: o });
    }
    function head(h) { var d = document.createElement('div'); d.className = 'sy-h'; d.innerHTML = h; sl.appendChild(d); }
    if (!cfg.fix1) { head(L1('Line 1')); slider('slope ' + v('m'), 'm1', -4, 4, 0.5, 's1'); slider('y-intercept ' + v('b'), 'b1', -6, 6, 1, 's1'); }
    if (!cfg.fix2) { head(L2('Line 2')); slider('slope ' + v('m'), 'm2', -4, 4, 0.5, 's2'); slider('y-intercept ' + v('b'), 'b2', -6, 6, 1, 's2'); }
    if (live) {
      if (outs.length) pad.appendChild(sl);
      node.appendChild(read);
      if (outs.length) { var tip = document.createElement('div'); tip.className = 'sy-tip'; tip.textContent = 'Drag the sliders (or tab to one and use the arrow keys). The red dot marks where the lines cross.'; node.appendChild(tip); }
    }
    function set(o) {
      if (locked) return;
      ['m1', 'm2'].forEach(function (k) { if (o[k] != null) st[k] = Math.max(-4, Math.min(4, Math.round(o[k] * 2) / 2)); });
      ['b1', 'b2'].forEach(function (k) { if (o[k] != null) st[k] = Math.max(-6, Math.min(6, Math.round(o[k]))); });
      draw();
    }
    draw();
    return { node: node, get: function () { return { m1: st.m1, b1: st.b1, m2: st.m2, b2: st.b2 }; }, set: set, lock: function () { locked = true; outs.forEach(function (o) { o.inp.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): two equations in y = mx + b form: set them equal, then find y.
     level 2 (Developed): y = mx + b and ax + by = c: substitution.
     level 3 (Deep, stretch): elimination, a ticket problem in context, or how many solutions (parallel / same line). */
  var NEUTRAL = { manip: { l1: { m: 1, b: 0 }, l2: { m: -1, b: 0 }, noPoint: true, hideStill: true } };
  function findY(x0, eqName, R) {
    return mc('No: put ' + X + ' = ' + num(x0) + ' into one of the equations to find ' + Y, [
      { t: 'Yes: the answer is ' + X + ' = ' + num(x0), say: 'A solution of a system is a point (' + X + ', ' + Y + '). You still need ' + Y + '.' },
      { t: 'No: put ' + X + ' = ' + num(x0) + ' back into the equation you just solved', say: 'That equation has no ' + Y + ' in it, so it only checks ' + X + '. Use ' + eqName + '.' }], R);
  }
  function gen(level, R) {
    if (level === 1) {
      var x0 = nz(R, -3, 4), m1 = R.pick([1, 2, 3, -1, -2]), m2 = R.pick([-3, -2, -1, 1, 2, 3, 4].filter(function (w) { return w !== m1; }));
      var b1 = R.i(-5, 6), y0 = m1 * x0 + b1, b2 = y0 - m2 * x0;
      var d1 = mc('Set the two right sides equal: ' + lin(m1, b1) + ' = ' + lin(m2, b2), [
        { t: 'Add the two y-intercepts: ' + num(b1) + ' + ' + par(b2), say: 'Adding numbers from different lines doesn\'t find where they meet. Both equations say what ' + Y + ' is, so those must be equal.' },
        { t: 'Put ' + X + ' = 0 into both equations', say: 'That gives each line\'s y-intercept, not the point where the lines meet.' }], R);
      var fs = findY(x0, 'one of the original equations', R);
      var K = m1 - m2, D = b2 - b1;
      return {
        q: 'Solve the system: ' + sys(L1(line(m1, b1)), L2(line(m2, b2))),
        fig: NEUTRAL,
        steps: [
          { kind: 'decide', key: 'sy-equal', type: 'mc', q: 'Both equations say what ' + Y + ' equals. What do you do first?', choices: d1.choices, ans: d1.ans, trap: d1.trap,
            hint: 'Where the lines meet, both ' + Y + '-values are the same number.', why: 'At the solution both lines have the same ' + Y + ', so ' + lin(m1, b1) + ' = ' + lin(m2, b2) + '.' },
          { kind: 'do', type: 'num', q: 'Solve ' + lin(m1, b1) + ' = ' + lin(m2, b2) + '. ' + X + ' = ?', ans: [x0],
            hint: 'Collect the ' + X + '-terms on one side: ' + (m2 > 0 ? 'subtract ' + xT(m2) + ' from' : 'add ' + xT(-m2) + ' to') + ' both sides.',
            why: eq(lin(m1, b1) + ' = ' + lin(m2, b2)) + eq(lin(K, b1) + ' = ' + num(b2)) + eq(xT(K) + ' = ' + num(D)) + eq(X + ' = ' + num(x0)),
            trap: { v: [(b2 + b1) / K, D / (m1 + m2 || 0.5), -x0].filter(function (w) { return isFinite(w) && !close(w, x0); }), say: 'Check the signs: move each term with the inverse operation, then divide by ' + num(K) + '.' } },
          { kind: 'decide', key: 'sy-findy', type: 'mc', q: X + ' = ' + num(x0) + '. Is the system solved?', choices: fs.choices, ans: fs.ans, trap: fs.trap,
            hint: 'A solution is a point on both lines. What does a point need?', why: 'A solution is a pair (' + X + ', ' + Y + '): put ' + X + ' = ' + num(x0) + ' into either equation for ' + Y + '.' },
          { kind: 'do', type: 'num', q: Y + ' = ' + cm(m1, x0) + plus(b1) + ' = ?', ans: [y0], hint: 'Multiply first: ' + num(m1) + ' × ' + par(x0) + '.',
            why: eq(Y + ' = ' + cm(m1, x0) + plus(b1)) + eq(Y + ' = ' + num(y0)) + 'Check in line 2: ' + cm(m2, x0) + plus(b2) + ' = ' + num(y0) + ' ✓',
            trap: { v: [x0].filter(function (w) { return !close(w, y0); }), say: 'That is ' + X + '. Now work out ' + Y + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Solution (x, y) =', q: 'Write the solution as an ordered pair.', ans: [x0, y0], hint: X + ' first, then ' + Y + '.',
            why: '(' + num(x0) + ', ' + num(y0) + ') is on both lines: it makes both equations true.', trap: close(x0, y0) ? undefined : { v: [y0], say: 'Order matters: ' + X + ' comes first, then ' + Y + '.' } }
        ],
        verify: function () { var det = -m1 + m2, xs = (b1 - b2) / det, ys = (-m1 * b2 + m2 * b1) / det; return close(xs, x0) && close(ys, y0) && close(m2 * x0 + b2, y0); }
      };
    }
    if (level === 2) {
      var X0 = nz(R, -4, 5), m = R.pick([2, 3, -2, -1, 4, -3]), b = R.i(-6, 6), Y0 = m * X0 + b;
      var A = R.pick([1, 2, 3, 4, 5, -2, -3]), B = R.pick([1, 1, 2, -1]); if (A + B * m === 0) A = A + 1 === 0 ? 2 : A + 1; if (A === 0) A = 2; if (A + B * m === 0) A += 1;
      var Cc = A * X0 + B * Y0, Kc = A + B * m, Bb = B * b, SE = std(A, B, Cc);
      var subd = xT(A) + (B < 0 ? ' − ' : ' + ') + (Math.abs(B) === 1 ? '' : Math.abs(B)) + '(' + lin(m, b) + ') = ' + num(Cc);
      var s1 = mc('Replace ' + Y + ' in ' + SE + ' with (' + lin(m, b) + ')', [
        { t: 'Replace ' + Y + ' in ' + line(m, b) + ' with (' + lin(m, b) + ')', say: 'That puts the first equation into itself and gives ' + Y + ' = ' + Y + '. Substitute into the OTHER equation.' },
        { t: 'Add the two equations as they are', say: 'Nothing cancels that way. The first equation already tells you what ' + Y + ' is: use it.' }], R);
      var f2 = findY(X0, line(m, b), R);
      return {
        q: 'Solve the system: ' + sys(L1(line(m, b)), L2(SE)),
        fig: NEUTRAL,
        steps: [
          { kind: 'decide', key: 'sy-sub', type: 'mc', q: 'The first equation says ' + Y + ' = ' + lin(m, b) + '. What do you do?', choices: s1.choices, ans: s1.ans, trap: s1.trap,
            hint: 'Swap ' + Y + ' for something equal to it, in the equation that still has two variables.', why: 'Substitute: ' + Y + ' is the same as (' + lin(m, b) + '), so put that into the second equation.' },
          { kind: 'do', type: 'num', q: subd + '. Distribute and collect the ' + X + '-terms. What is the coefficient of ' + X + '?', ans: [Kc],
            hint: 'Multiply every term in the brackets by ' + num(B) + ', then add the ' + X + '-terms: ' + num(A) + ' + ' + par(B * m) + '.',
            why: eq(subd) + eq(xT(A) + (B * m < 0 ? ' − ' : ' + ') + xT(Math.abs(B * m)) + plus(Bb) + ' = ' + num(Cc)) + eq(lin(Kc, Bb) + ' = ' + num(Cc)),
            trap: [{ v: [A + m].filter(function (w) { return B !== 1 && !close(w, Kc); }), say: 'Distribute: multiply BOTH terms in the brackets by ' + num(B) + '.' }, { v: [A - B * m].filter(function (w) { return !close(w, Kc); }), say: 'Check the sign of ' + num(B) + ' × ' + par(m) + '.' }] },
          { kind: 'do', type: 'num', q: lin(Kc, Bb) + ' = ' + num(Cc) + '. ' + X + ' = ?', ans: [X0], hint: (Bb === 0 ? '' : (Bb > 0 ? 'Subtract ' + num(Bb) + ' from' : 'Add ' + num(-Bb) + ' to') + ' both sides, then ') + 'divide by ' + num(Kc) + '.',
            why: (Bb === 0 ? '' : eq(xT(Kc) + ' = ' + num(Cc - Bb))) + eq(X + ' = ' + num(X0)),
            trap: { v: [(Cc + Bb) / Kc, Cc - Bb].filter(function (w) { return !close(w, X0); }), say: 'Undo the ' + plus(Bb).trim() + ' with the inverse, then divide every term by ' + num(Kc) + '.' } },
          { kind: 'decide', key: 'sy-findy', type: 'mc', q: X + ' = ' + num(X0) + '. Is the system solved?', choices: f2.choices, ans: f2.ans, trap: f2.trap,
            hint: 'A solution is a point on both lines.', why: 'Put ' + X + ' = ' + num(X0) + ' into ' + line(m, b) + ': it is the easiest one.' },
          { kind: 'do', type: 'num', q: Y + ' = ' + cm(m, X0) + plus(b) + ' = ?', ans: [Y0], hint: 'Multiply first: ' + num(m) + ' × ' + par(X0) + '.',
            why: eq(Y + ' = ' + cm(m, X0) + plus(b)) + eq(Y + ' = ' + num(Y0)) + 'Check in ' + SE + ': ' + cm(A, X0) + (B < 0 ? ' − ' : ' + ') + cm(Math.abs(B), Y0) + ' = ' + num(Cc) + ' ✓',
            trap: { v: [X0].filter(function (w) { return !close(w, Y0); }), say: 'That is ' + X + '. Now work out ' + Y + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Solution (x, y) =', q: 'Write the solution as an ordered pair.', ans: [X0, Y0], hint: X + ' first, then ' + Y + '.',
            why: '(' + num(X0) + ', ' + num(Y0) + ') makes both equations true.', trap: close(X0, Y0) ? undefined : { v: [Y0], say: 'Order matters: ' + X + ' comes first, then ' + Y + '.' } }
        ],
        verify: function () { var det = -m * B - A, xs = (b * B - Cc) / det, ys = (-m * Cc - A * b) / det; return close(xs, X0) && close(ys, Y0) && close(A * X0 + B * Y0, Cc) && Kc !== 0; }
      };
    }
    // level 3: elimination, a ticket problem, or how many solutions
    var kind3 = R.pick(['elim', 'tickets', 'count']);
    if (kind3 === 'elim') {
      var x3, y3, a1, a2, k, add, c1, c2, n = 0;
      do { x3 = nz(R, -4, 5); y3 = nz(R, -4, 5); a1 = R.i(1, 5); a2 = R.i(1, 5); k = R.i(1, 4); add = R.f() < 0.55; c1 = a1 * x3 + k * y3; c2 = a2 * x3 + (add ? -k : k) * y3; n++; } while ((a1 === a2 || c2 === 0 || (a1 + (add ? a2 : -a2)) === 0) && n < 50);
      var Ae = add ? a1 + a2 : a1 - a2, Ce = add ? c1 + c2 : c1 - c2, Aw = add ? a1 - a2 : a1 + a2, Cw = add ? c1 - c2 : c1 + c2;
      var E1 = std(a1, k, c1), E2 = std(a2, add ? -k : k, c2);
      var de = mc(add ? 'Add the equations' : 'Subtract the second equation from the first', [
        { t: add ? 'Subtract the second equation from the first' : 'Add the equations', say: add ? xT(k, Y) + ' − (−' + xT(k, Y) + ') = ' + xT(2 * k, Y) + ': the ' + Y + '-terms don\'t cancel. Opposites cancel when you add.' : xT(k, Y) + ' + ' + xT(k, Y) + ' = ' + xT(2 * k, Y) + ': they don\'t cancel. Equal terms cancel when you subtract.' },
        { t: 'Multiply the two equations together', say: 'That makes ' + X + '<sup>2</sup> terms. Add or subtract so one variable cancels.' }], R);
      var dd = mc(xT(Ae) + ' = ' + num(Ce), [
        { t: xT(Ae) + ' = ' + num(Cw), say: 'Do the same to the numbers: ' + num(c1) + (add ? ' + ' : ' − ') + par(c2) + ' = ' + num(Ce) + '.' },
        { t: xT(Aw) + ' = ' + num(Ce), say: 'Do the same to the ' + X + '-terms: ' + xT(a1) + (add ? ' + ' : ' − ') + xT(a2) + ' = ' + xT(Ae) + '.' }], R);
      var f3 = findY(x3, E1, R);
      var ky = c1 - a1 * x3;
      return {
        q: 'Solve the system by elimination: ' + sys(L1(E1), L2(E2)),
        fig: NEUTRAL,
        steps: [
          { kind: 'decide', key: add ? 'sy-elim-add' : 'sy-elim-sub', type: 'mc', q: 'The ' + Y + '-terms are ' + xT(k, Y) + ' and ' + (add ? '−' : '') + xT(k, Y) + '. What makes ' + Y + ' cancel?', choices: de.choices, ans: de.ans, trap: de.trap,
            hint: add ? 'Opposites add to zero.' : 'A number minus itself is zero.', why: add ? xT(k, Y) + ' + (−' + xT(k, Y) + ') = 0, so adding eliminates ' + Y + '.' : xT(k, Y) + ' − ' + xT(k, Y) + ' = 0, so subtracting eliminates ' + Y + '.' },
          { kind: 'do', type: 'mc', q: 'What equation is left?', choices: dd.choices, ans: dd.ans, trap: dd.trap, hint: (add ? 'Add' : 'Subtract') + ' every part: the ' + X + '-terms, the ' + Y + '-terms and the numbers.',
            why: eq('(' + E1.split(' = ')[0] + ')' + (add ? ' + ' : ' − ') + '(' + E2.split(' = ')[0] + ') = ' + num(c1) + (add ? ' + ' : ' − ') + par(c2)) + eq(xT(Ae) + ' = ' + num(Ce)) },
          { kind: 'do', type: 'num', q: xT(Ae) + ' = ' + num(Ce) + '. ' + X + ' = ?', ans: [x3], hint: 'Divide both sides by ' + num(Ae) + '.', why: eq(X + ' = ' + frac(num(Ce), num(Ae))) + eq(X + ' = ' + num(x3)),
            trap: { v: [Ce - Ae, Ae / Ce].filter(function (w) { return isFinite(w) && !close(w, x3); }), say: Ae + X + ' means ' + num(Ae) + ' × ' + X + ': divide.' } },
          { kind: 'decide', key: 'sy-findy', type: 'mc', q: X + ' = ' + num(x3) + '. Is the system solved?', choices: f3.choices, ans: f3.ans, trap: f3.trap,
            hint: 'A solution is a point on both lines.', why: 'Put ' + X + ' = ' + num(x3) + ' into ' + E1 + ' and solve for ' + Y + '.' },
          { kind: 'do', type: 'num', q: cm(a1, x3) + (k === 1 ? ' + ' + Y : ' + ' + k + Y) + ' = ' + num(c1) + '. ' + Y + ' = ?', ans: [y3], hint: 'Work out ' + num(a1) + ' × ' + par(x3) + ', move it across, then divide by ' + k + '.',
            why: eq(num(a1 * x3) + ' + ' + xT(k, Y) + ' = ' + num(c1)) + eq(xT(k, Y) + ' = ' + num(ky)) + (k === 1 ? '' : eq(Y + ' = ' + num(y3))) + 'Check in ' + E2 + ': ' + cm(a2, x3) + (add ? ' − ' : ' + ') + cm(k, y3) + ' = ' + num(c2) + ' ✓',
            trap: { v: [x3, (c1 + a1 * x3) / k].filter(function (w) { return !close(w, y3); }), say: 'Move ' + num(a1 * x3) + ' to the other side with the opposite sign, then divide by ' + k + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Solution (x, y) =', q: 'Write the solution as an ordered pair.', ans: [x3, y3], hint: X + ' first, then ' + Y + '.',
            why: '(' + num(x3) + ', ' + num(y3) + ') makes both equations true.', trap: close(x3, y3) ? undefined : { v: [y3], say: 'Order matters: ' + X + ' comes first, then ' + Y + '.' } }
        ],
        verify: function () { var b2 = add ? -k : k, det = a1 * b2 - k * a2, xs = (c1 * b2 - k * c2) / det, ys = (a1 * c2 - a2 * c1) / det; return det !== 0 && close(xs, x3) && close(ys, y3); }
      };
    }
    if (kind3 === 'tickets') {
      var CTX = R.pick([
        { what: 'the school play', A: 'adult', S: 'student', av: 'a', sv: 's', unit: 'tickets' },
        { what: 'the science museum', A: 'adult', S: 'child', av: 'a', sv: 'c', unit: 'tickets' },
        { what: 'the bake sale', A: 'large', S: 'small', one: 'large pie', av: 'p', sv: 's', unit: 'pies' }]);
      var pa = R.i(8, 15), ps = R.i(3, pa - 2), na = R.i(12, 60), ns = R.i(12, 60); if (na === ns) ns++;
      var Nt = na + ns, Tt = pa * na + ps * ns, va = v(CTX.av), vs = v(CTX.sv), diff = pa - ps, rhs = Tt - ps * Nt;
      var S1 = va + ' + ' + vs + ' = ' + Nt, S2 = pa + va + ' + ' + ps + vs + ' = ' + Tt;
      var ms = mc(S1 + ' and ' + S2, [
        { t: S1 + ' and ' + ps + va + ' + ' + pa + vs + ' = ' + Tt, say: 'The prices are swapped: each ' + (CTX.one || CTX.A) + ' costs $' + pa + ', so ' + pa + va + '.' },
        { t: pa + va + ' + ' + ps + vs + ' = ' + Nt + ' and ' + va + ' + ' + vs + ' = ' + Tt, say: 'The ' + Nt + ' counts ' + CTX.unit + '; the $' + Tt + ' is money. Match each total to its equation.' }], R);
      var me = mc('Multiply ' + S1 + ' by ' + ps + ', then subtract it from the money equation', [
        { t: 'Subtract the equations as they are', say: vs + ' − ' + ps + vs + ' doesn\'t cancel. Make the ' + vs + '-terms match first.' },
        { t: 'Add the equations as they are', say: 'Adding makes ' + (ps + 1) + vs + ', which doesn\'t cancel.' }], R);
      return {
        q: 'At ' + CTX.what + ', ' + CTX.A + ' ' + CTX.unit + ' cost <b>$' + pa + '</b> and ' + CTX.S + ' ' + CTX.unit + ' cost <b>$' + ps + '</b>. They sold <b>' + Nt + '</b> ' + CTX.unit + ' and took in <b>$' + Tt + '</b>. How many of each did they sell? Let ' + va + ' = ' + CTX.A + ' ' + CTX.unit + ' and ' + vs + ' = ' + CTX.S + ' ' + CTX.unit + '.',
        steps: [
          { kind: 'decide', key: 'sy-ctx-eqs', type: 'mc', q: 'Which system matches the story?', choices: ms.choices, ans: ms.ans, trap: ms.trap,
            hint: 'One equation counts ' + CTX.unit + '. The other adds up money: price × number.', why: sys(L1(S1 + ' (' + CTX.unit + ')'), L2(S2 + ' (dollars)')) },
          { kind: 'decide', key: 'sy-ctx-elim', type: 'mc', q: 'How can you eliminate ' + vs + '?', choices: me.choices, ans: me.ans, trap: me.trap,
            hint: 'The ' + vs + '-terms must match before they cancel.', why: eq(ps + va + ' + ' + ps + vs + ' = ' + ps * Nt) + 'Now both equations have ' + ps + vs + ', so subtracting cancels it.' },
          { kind: 'do', type: 'num', q: '(' + S2 + ') − (' + ps + va + ' + ' + ps + vs + ' = ' + ps * Nt + ') leaves ' + diff + va + ' = ?', ans: [rhs], hint: Tt + ' − ' + ps * Nt + '.',
            why: eq(diff + va + ' = ' + Tt + ' − ' + ps * Nt) + eq(diff + va + ' = ' + rhs), trap: { v: [Tt - Nt, Tt - ps * na].filter(function (w) { return w !== rhs; }), say: 'Multiply all of ' + S1 + ' by ' + ps + ' first: ' + ps + ' × ' + Nt + ' = ' + ps * Nt + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: CTX.A + ' ' + CTX.unit + ' =', raw: 1, q: diff + va + ' = ' + rhs + '. How many ' + CTX.A + ' ' + CTX.unit + '?', ans: [na], hint: 'Divide by ' + diff + '.',
            why: eq(va + ' = ' + frac(rhs, diff)) + eq(va + ' = ' + na), trap: { v: [rhs - diff].filter(function (w) { return w !== na; }), say: diff + va + ' means ' + diff + ' × ' + va + ': divide.' } },
          { kind: 'do', type: 'num', final: 1, lab: CTX.S + ' ' + CTX.unit + ' =', raw: 1, q: va + ' + ' + vs + ' = ' + Nt + '. How many ' + CTX.S + ' ' + CTX.unit + '?', ans: [ns], hint: Nt + ' − ' + na + '.',
            why: eq(vs + ' = ' + Nt + ' − ' + na) + eq(vs + ' = ' + ns) + 'Check the money: ' + pa + '(' + na + ') + ' + ps + '(' + ns + ') = ' + Tt + ' ✓', trap: { v: [na].filter(function (w) { return w !== ns; }), say: 'That is the ' + CTX.A + ' ' + CTX.unit + '. Subtract it from ' + Nt + '.' } }
        ],
        verify: function () { var det = 1 * ps - 1 * pa, aa = (Nt * ps - 1 * Tt) / det, ss = (1 * Tt - pa * Nt) / det; return close(aa, na) && close(ss, ns) && na > 0 && ns > 0; }
      };
    }
    // how many solutions: y = mx + b against ax + by = c
    var mm = nz(R, -3, 3), bb = R.i(-5, 5), Bq = R.pick([2, 3]), typ = R.pick(['none', 'inf', 'one']), m2c = mm, b2c = bb;
    if (typ === 'none') b2c = bb + R.pick([-4, -3, -2, 2, 3, 4]);
    if (typ === 'one') { m2c = mm + R.pick([1, -1, 2, -2]); if (m2c === 0) m2c = mm + 3; b2c = R.i(-5, 5); }
    var A2 = -m2c * Bq, C2 = b2c * Bq, SE2 = std(A2, Bq, C2), ansI = { one: 0, none: 1, inf: 2 }[typ];
    var dc = mc('Write both in ' + Y + ' = ' + v('m') + X + ' + ' + v('b') + ' form and compare slopes and y-intercepts', [
      { t: 'Compare only the numbers after the = signs', say: 'Those numbers don\'t tell you the slopes. Rewrite in ' + Y + ' = ' + v('m') + X + ' + ' + v('b') + ' form first.' },
      { t: 'Nothing: two equations always have exactly one solution', say: 'Parallel lines never meet, and a line meets itself everywhere.' }], R);
    var cTraps = [], why4 = { one: 'Different slopes, so the lines cross once: exactly one solution.', none: 'Same slope, different y-intercepts: parallel lines never meet. No solution.', inf: 'Same slope and same y-intercept: it is the same line twice. Every point on it works: infinitely many solutions.' }[typ];
    [0, 1, 2].forEach(function (c) { if (c !== ansI) cTraps.push({ choice: c, say: ['Same slope means the lines are parallel or the same, so they don\'t cross once.', typ === 'inf' ? 'The y-intercepts are equal too: it is the same line.' : 'Different slopes always cross, once.', typ === 'none' ? 'The y-intercepts are different, so it is not the same line.' : 'Different slopes: they are not the same line.'][c] }); });
    return {
      q: 'How many solutions does this system have? ' + sys(L1(line(mm, bb)), L2(SE2)),
      fig: NEUTRAL,
      steps: [
        { kind: 'decide', key: 'sy-count', type: 'mc', q: 'How can you tell how many solutions there are without solving?', choices: dc.choices, ans: dc.ans, trap: dc.trap,
          hint: 'Lines with the same slope never cross unless they are the same line.', why: 'Compare slopes first, then y-intercepts.' },
        { kind: 'do', type: 'num', final: 1, lab: 'slope of line 2 =', q: 'Rewrite ' + SE2 + ' as ' + Y + ' = ' + v('m') + X + ' + ' + v('b') + '. Its slope is ?', ans: [m2c],
          hint: (A2 > 0 ? 'Subtract ' + xT(A2) + ' from' : 'Add ' + xT(-A2) + ' to') + ' both sides, then divide every term by ' + Bq + '.',
          why: eq(xT(Bq, Y) + ' = ' + lin(-A2, C2)) + eq(line(m2c, b2c)),
          trap: [{ v: [-m2c].filter(function (w) { return !close(w, m2c); }), say: 'Moving the ' + X + '-term across changes its sign.' }, { v: [-A2].filter(function (w) { return !close(w, m2c); }), say: 'Divide every term by ' + Bq + '.' }] },
        { kind: 'do', type: 'num', final: 1, lab: 'y-intercept of line 2 =', q: 'And its y-intercept is ?', ans: [b2c], hint: 'Divide ' + num(C2) + ' by ' + Bq + '.',
          why: 'Line 1: slope ' + num(mm) + ', y-intercept ' + num(bb) + '. Line 2: slope ' + num(m2c) + ', y-intercept ' + num(b2c) + '.', trap: { v: [C2].filter(function (w) { return !close(w, b2c); }), say: 'Divide every term by ' + Bq + ', the number too.' } },
        { kind: 'do', type: 'mc', final: 1, q: 'So how many solutions does the system have?', ownq: 'How many solutions does the system have?', choices: ['Exactly one', 'No solution', 'Infinitely many'], ans: ansI, trap: cTraps,
          hint: 'Same slope? Then compare the y-intercepts.', why: why4 }
      ],
      verify: function () { var det = -mm * Bq - A2, k2 = det !== 0 ? 'one' : (close(C2, Bq * bb) ? 'inf' : 'none'); return k2 === typ; }
    };
  }

  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }
  SK[ID] = {
    id: ID, area: 'OA', name: 'Systems of linear equations', full: 'Systems of linear equations',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'Phone plan A costs $20 plus $5 per GB of data. Plan B costs $35 plus $2 per GB. For how many GB do the two plans cost the same?',
      choices: ['3 GB', '5 GB', '7 GB'], ans: 1,
      after: 'At 5 GB: A costs 20 + 5(5) = $45 and B costs 35 + 2(5) = $45. Each plan is a line; 5 GB is where the two lines <b>cross</b>. Two equations at once are a <b>system</b>, and the crossing point is its <b>solution</b>.'
    },
    notes: [
      { text: 'A <b>system</b> is two equations together. Line 1 is ' + L1(line(2, 1)) + '. Use the sliders to draw line 2, ' + L2(line(-1, 4)) + '.',
        manip: { l1: { m: 2, b: 1 }, l2: { m: 1, b: -2 }, fix1: true, noPoint: true },
        blank: { type: 'manip', check: function (s) { return close(s.m2, -1) && close(s.b2, 4); }, ans: 'm = −1, b = 4', fill: function (mp) { mp.set({ m2: -1, b2: 4 }); }, no: 'Slide line 2\'s m to −1 and its b to 4.' },
        keep: 'A <b>system</b>: two equations at once, like ' + L1(line(2, 1)) + ' and ' + L2(line(-1, 4)) + '.' },
      { text: 'The red dot marks where the lines cross. Read its coordinates from the grid.',
        manip: { l1: { m: 2, b: 1 }, l2: { m: -1, b: 4 }, fix1: true, fix2: true, noPoint: true },
        blank: { type: 'type', text: 'The lines cross at ({{0}}, {{1}})', ans: [1, 3], no: 'Go across to x = 1, then up to y = 3.' },
        keep: 'The lines cross at ({{0}}, {{1}}): that point is the <b>solution</b>.' },
      { text: 'The solution has to work in <b>both</b> equations. Check (1, 3) in each one.',
        blank: { type: 'type', text: 'y = 2(1) + 1 = {{0}} and y = −(1) + 4 = {{1}}', ans: [3, 3], no: '2 × 1 + 1 = 3, and −1 + 4 = 3.' },
        keep: 'Check: ' + L1('2(1) + 1 = {{0}}') + ' ✓ and ' + L2('−(1) + 4 = {{1}}') + ' ✓. The point makes both equations true.' },
      { text: 'Now make line 2 <b>parallel</b> to line 1: give it the same slope but a different y-intercept. Watch the readout.',
        manip: { l1: { m: 2, b: 1 }, l2: { m: -1, b: 4 }, fix1: true },
        blank: { type: 'manip', check: function (s) { return close(s.m2, 2) && !close(s.b2, 1); }, ans: 'm = 2, b ≠ 1', fill: function (mp) { mp.set({ m2: 2, b2: -2 }); }, no: 'Slide line 2\'s m to 2 and its b to anything except 1.' },
        keep: 'Same slope, different y-intercept: <b>parallel</b> lines never meet. <b>No solution.</b>' },
      { text: 'What about ' + L1(line(2, 1)) + ' and ' + L2('2' + Y + ' = 4' + X + ' + 2') + '? Divide the second one by 2 first.',
        blank: { type: 'choose', choices: ['The same line twice: infinitely many solutions', 'Parallel: no solution', 'Exactly one solution, at (0, 1)'], ans: 0, no: '2' + Y + ' = 4' + X + ' + 2 divided by 2 is ' + line(2, 1) + ': the same line, so every point on it works.' },
        keep: 'Same slope AND same y-intercept: the same line. <b>Infinitely many solutions.</b>' },
      { text: 'You can solve without graphing. In ' + L1(line(2, 1)) + ' and ' + L2('3' + X + ' + ' + Y + ' = 16') + ', the first equation says what ' + Y + ' is, so <b>substitute</b> it into the second.',
        blank: { type: 'choose', choices: ['3' + X + ' + (2' + X + ' + 1) = 16', '2' + X + ' + 1 = 16', '3' + X + ' + 2' + X + ' = 16 + 1'], ans: 0, no: 'Replace ' + Y + ' in 3' + X + ' + ' + Y + ' = 16 with the whole of (2' + X + ' + 1).' },
        keep: '<b>Substitution:</b> replace ' + Y + ' in the other equation: 3' + X + ' + (2' + X + ' + 1) = 16.' },
      { text: 'That gives 5' + X + ' + 1 = 16. Solve for ' + X + ', then put it back into ' + Y + ' = 2' + X + ' + 1.',
        blank: { type: 'type', text: 'x = {{0}}, and y = 2({{0}}) + 1 = {{1}}', ans: [3, 7], no: '5x = 15, so x = 3. Then y = 2(3) + 1 = 7.' },
        keep: '5' + X + ' = 15, so ' + X + ' = {{0}} and ' + Y + ' = {{1}}. Solution: (3, 7).' },
      { text: 'Kai solves the same system and writes "' + X + ' = 3. Done." What is wrong?',
        blank: { type: 'choose', choices: ['Nothing: x = 3 is the answer', 'He found x but not y: the solution is a point, (3, 7)', 'He should have found y first'], ans: 1, no: 'A solution of a system is a point (' + X + ', ' + Y + '). Find both.' },
        keep: 'Trap: finding ' + X + ' is only halfway. The solution is a point (' + X + ', ' + Y + ').' },
      { text: '<b>Elimination:</b> in ' + X + ' + ' + Y + ' = 10 and ' + X + ' − ' + Y + ' = 4, the ' + Y + '-terms are opposites. Add the equations so ' + Y + ' cancels.',
        blank: { type: 'type', text: '2x = {{0}}, so x = {{1}}', ans: [14, 7], no: '(x + y) + (x − y) = 2x and 10 + 4 = 14, so x = 7.' },
        keep: '<b>Elimination:</b> add (or subtract) so one variable cancels: 2' + X + ' = {{0}}, ' + X + ' = {{1}}, then ' + Y + ' = 3.' }
    ],
    example: {
      q: 'Solve by substitution: ' + sys(L1(line(1, 2)), L2('2' + X + ' + ' + Y + ' = 11')),
      steps: [
        { type: 'mc', q: 'What do you do first?', choices: ['Replace y in 2x + y = 11 with (x + 2)', 'Replace y in y = x + 2 with (x + 2)', 'Add the two equations'], ans: 0 },
        { type: 'num', q: '2' + X + ' + (' + X + ' + 2) = 11 becomes ?' + X + ' + 2 = 11. What is the coefficient of ' + X + '?', ans: [3] },
        { type: 'num', q: '3' + X + ' + 2 = 11. ' + X + ' = ?', ans: [3] },
        { type: 'num', q: Y + ' = (3) + 2 = ?', ans: [5] },
        { type: 'mc', q: 'Which is the solution?', choices: ['(3, 5)', 'x = 3', '(5, 3)'], ans: 0 }
      ],
      whys: ['Substitute into the OTHER equation: ' + Y + ' is the same as (' + X + ' + 2).',
        EQ('2' + X + ' + ' + X + ' + 2 = 11') + EQ('3' + X + ' + 2 = 11'),
        EQ('3' + X + ' = 9') + EQ(X + ' = 3'),
        EQ(Y + ' = 3 + 2') + EQ(Y + ' = 5'),
        'The solution is the point (3, 5). Check: 2(3) + 5 = 11 ✓ and 5 = 3 + 2 ✓']
    },
    summaryTitle: 'Systems of linear equations'
  };
})();
