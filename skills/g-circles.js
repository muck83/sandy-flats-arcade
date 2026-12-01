/* Skill: Circumference and area of circles (g-circles).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a circle manipulative (a circle that
   rolls along a ruler marked in diameters to unroll its circumference, a circle cut into sectors that rearrange into a
   near-parallelogram, and a plain circle with a radius / diameter toggle), guided practice in decide / do steps, then
   On your own. Colours: radius blue, diameter purple, circumference orange, everywhere in the skill.
   Problems are generated fresh each time; every answer is computed from the formula and then checked a second,
   independent way (the circle is measured again as a 3600-sided polygon: its perimeter and its area). */
(function () {
  'use strict';
  var ID = 'g-circles';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {};
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return window.SFA_ENGINE && window.SFA_ENGINE.eq ? window.SFA_ENGINE.eq(h) : '<div class="eqln">' + h + '</div>'; };
  var SQ = '<sup>2</sup>';
  var r4 = function (x) { return Math.round(x * 10000) / 10000; };
  var ns = function (x) { return String(r4(x)); };
  var piT = function (c) { return (c === 1 ? '' : ns(c)) + 'π'; };
  var UNITS = ['cm', 'm', 'in', 'ft'];
  // the independent check: a regular polygon with many sides is almost a circle
  function polyMeasure(rad) { var n = 3600, a = 2 * Math.PI / n; return { per: n * 2 * rad * Math.sin(a / 2), area: n / 2 * rad * rad * Math.sin(a) }; }
  var close = function (a, b) { return Math.abs(a - b) <= 1e-4 * Math.max(1, Math.abs(b)); };

  var CSS = [
    '.gci-manip{margin:10px 0;max-width:520px;background:var(--paper,#FBF8EE);color:#1B1A22;border-radius:12px;padding:8px}',
    '.gci-svg{width:100%;height:auto;display:block;touch-action:manipulation;-webkit-user-select:none;user-select:none}',
    '.gci-circ{fill:none;stroke:#1B1A22;stroke-width:2.5}.gci-ghost{fill:none;stroke:#8A8398;stroke-width:2;stroke-dasharray:6 5}',
    '.gci-fill{fill:rgba(31,95,168,.12);stroke:#1B1A22;stroke-width:2.5}',
    '.gci-c{fill:none;stroke:#C2410C;stroke-width:6;stroke-linecap:round}',
    '.gci-r{stroke:#1F5FA8;stroke-width:3.5;stroke-linecap:round}.gci-d{stroke:#7A3DB8;stroke-width:3.5;stroke-linecap:round}',
    '.gci-ground{stroke:#5A5468;stroke-width:2}.gci-tick{stroke:#5A5468;stroke-width:2}',
    '.gci-t{font:700 15px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px;stroke-linejoin:round}',
    '.gci-t.r{fill:#174C88}.gci-t.d{fill:#5E2A92}.gci-t.c{fill:#9A3412}.gci-t.sm{font-size:13px;font-weight:600}',
    '.gci-it{font-family:"STIX Two Text","Times New Roman",serif;font-style:italic;font-weight:600;font-size:17px}',
    '.gci-s0{fill:rgba(31,95,168,.32);stroke:#1B1A22;stroke-width:1.2}.gci-s1{fill:rgba(234,120,40,.34);stroke:#1B1A22;stroke-width:1.2}',
    '.gci-dot{fill:#1B1A22}.gci-mark{fill:#C2410C;stroke:#1B1A22;stroke-width:1.5}',
    '.gci-dim{stroke:#1B1A22;stroke-width:1.5;fill:none}',
    '.gci-read{font-size:15px;margin:6px 4px 2px;min-height:3em;line-height:1.5;color:#1B1A22}',
    '.gci-read b.r{color:#174C88}.gci-read b.d{color:#5E2A92}.gci-read b.c{color:#9A3412}',
    '.gci-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:6px 4px;min-height:38px}',
    '.gci-ctl label{font:700 14px var(--ui,sans-serif);color:#1B1A22}.gci-ctl input[type=range]{width:170px;accent-color:#C2410C}',
    '.gci-b{font:600 14px var(--ui,sans-serif);padding:6px 12px;border-radius:10px;border:2px solid #CFC6B2;background:#fff;color:#1B1A22;cursor:pointer}',
    '.gci-b[aria-pressed=true]{background:#FFF4D6;border-color:#E0A91F}.gci-b:disabled{opacity:.55;cursor:default}',
    '.gci-b:focus-visible,.gci-ctl input:focus-visible{outline:3px solid #1F5FA8;outline-offset:2px}',
    '.gci-tip{font-size:13px;color:#5A5468;margin:2px 4px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the manipulative ----------------
     cfg: { mode: 'plain' | 'roll' | 'cut',
            plain: r (value), show: 'r' | 'd', lab (side label text, *x* italic), unit, rCtl (radius slider + toggle),
                   semi (a half circle on its diameter), inside (text in the middle), toggle (radius / diameter button)
            roll:  roll (0 to 1, how far it has rolled), still
            cut:   n (4, 8, 16, 32 sectors), rearr (pieces rearranged)
            still / noRead (On your own: nothing to press, no readout) } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', mode = cfg.mode || 'plain', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var st = { roll: cfg.roll || 0, n: cfg.n || 8, rearr: !!cfg.rearr, show: cfg.show || 'r', r: cfg.r || 4 };
    var u = cfg.unit ? ' ' + cfg.unit : '';
    var W = 480, H = mode === 'roll' ? 250 : mode === 'cut' ? 260 : (cfg.semi ? 230 : 300);
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'gci-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'gci-read'; read.setAttribute('aria-live', 'polite');
    function T(x, y, s, cls, anchor) {
      var t = sv('text', { 'class': 'gci-t ' + (cls || ''), x: x, y: y }); if (anchor) t.style.textAnchor = anchor;
      String(s).split(/\*([^*]+)\*/).forEach(function (p, i) { if (!p) return; if (i % 2) t.appendChild(sv('tspan', { 'class': 'gci-it' }, p)); else t.appendChild(document.createTextNode(p)); });
      svg.appendChild(t); return t;
    }
    function line(x1, y1, x2, y2, cls) { svg.appendChild(sv('line', { 'class': cls, x1: x1, y1: y1, x2: x2, y2: y2 })); }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var desc = '', rd = '';
      if (mode === 'plain') {
        var RP = cfg.rCtl ? 14 * st.r + 8 : 95, cx = W / 2, cy = H / 2;
        var lab = cfg.lab != null ? cfg.lab : (st.show === 'd' ? '*d* = ' + 2 * st.r + u : '*r* = ' + st.r + u);
        if (cfg.semi) {
          RP = 150; cy = 190;
          svg.appendChild(sv('path', { 'class': 'gci-fill', d: 'M' + (cx - RP) + ' ' + cy + ' A' + RP + ' ' + RP + ' 0 0 1 ' + (cx + RP) + ' ' + cy + ' Z' }));
          line(cx - RP, cy, cx + RP, cy, 'gci-d');
          T(cx, cy + 22, lab, 'd');
          if (cfg.inside) T(cx, cy - 60, cfg.inside);
          desc = 'A half circle standing on its diameter, labelled ' + lab.replace(/\*/g, '') + '.';
        } else {
          svg.appendChild(sv('circle', { 'class': 'gci-fill', cx: cx, cy: cy, r: RP }));
          if (st.show === 'd') { line(cx - RP, cy, cx + RP, cy, 'gci-d'); T(cx, cy - 16, lab, 'd'); }
          else {
            line(cx, cy, cx + RP, cy, 'gci-r');
            T(cx + RP + 10, cy, lab, 'r', 'start');
          }
          svg.appendChild(sv('circle', { 'class': 'gci-dot', cx: cx, cy: cy, r: 4 }));
          if (cfg.inside) T(cx, cy + Math.min(46, RP * 0.5), cfg.inside);
          desc = 'A circle with its ' + (st.show === 'd' ? 'diameter' : 'radius') + ' drawn, labelled ' + lab.replace(/\*/g, '') + '.';
          rd = st.show === 'd' ? 'Showing the <b class="d">diameter</b>: ' + v('d') + ' = ' + 2 * st.r + u + '. It is two radii end to end, through the centre.' : 'Showing the <b class="r">radius</b>: ' + v('r') + ' = ' + st.r + u + ', from the centre to the edge.';
        }
      } else if (mode === 'roll') {
        var GY = 205, D = 100, RR = D / 2, x0 = 62, s = Math.PI * D * st.roll, ccx = x0 + s, ccy = GY - RR;
        line(10, GY, 472, GY, 'gci-ground');
        for (var k = 0; k <= 4; k++) { line(x0 + k * D, GY, x0 + k * D, GY + 9, 'gci-tick'); T(x0 + k * D, GY + 24, k === 0 ? '0' : k + ' *d*', 'sm'); }
        if (s > 0.5) line(x0, GY, x0 + s, GY, 'gci-c');
        svg.appendChild(sv('circle', { 'class': 'gci-circ', cx: ccx, cy: ccy, r: RR }));
        var a0 = Math.PI / 2 + s / RR, span = 2 * Math.PI - s / RR;
        var Pp = function (ang) { return [ccx + RR * Math.cos(ang), ccy + RR * Math.sin(ang)]; };
        if (span > 2 * Math.PI - 1e-6) svg.appendChild(sv('circle', { 'class': 'gci-c', cx: ccx, cy: ccy, r: RR }));
        else if (span > 0.02) { var p0 = Pp(a0), p1 = Pp(Math.PI / 2 + 2 * Math.PI); svg.appendChild(sv('path', { 'class': 'gci-c', d: 'M' + p0[0] + ' ' + p0[1] + ' A' + RR + ' ' + RR + ' 0 ' + (span > Math.PI ? 1 : 0) + ' 1 ' + p1[0] + ' ' + p1[1] })); }
        line(ccx - RR, ccy, ccx + RR, ccy, 'gci-d'); T(ccx, ccy - 14, '*d*', 'd');
        var mk = Pp(a0); svg.appendChild(sv('circle', { 'class': 'gci-mark', cx: mk[0], cy: mk[1], r: 6 }));
        desc = 'A circle with diameter d on a ruler marked in diameters. It has rolled ' + (Math.PI * st.roll).toFixed(2) + ' diameters.';
        rd = st.roll >= 0.999 ? 'One full turn: the orange edge has rolled out to <b class="c">3.14</b> diameters (a little more than 3).' : 'Rolled out so far: <b class="c">' + (Math.PI * st.roll).toFixed(2) + '</b> diameters. The orange line is the part of the edge that has touched the ground.';
      } else {
        var n = st.n, th = 2 * Math.PI / n, R2 = 72, lcx = 86, lcy = 130;
        var wedge = function (ax, ay, a1, a2, cls) { var p = [ax + R2 * Math.cos(a1), ay + R2 * Math.sin(a1)], q = [ax + R2 * Math.cos(a2), ay + R2 * Math.sin(a2)]; svg.appendChild(sv('path', { 'class': cls, d: 'M' + ax + ' ' + ay + ' L' + p[0] + ' ' + p[1] + ' A' + R2 + ' ' + R2 + ' 0 0 1 ' + q[0] + ' ' + q[1] + ' Z' })); };
        if (!st.rearr) {
          for (var j = 0; j < n; j++) wedge(lcx, lcy, Math.PI + j * th, Math.PI + (j + 1) * th, j < n / 2 ? 'gci-s0' : 'gci-s1');
          T(330, lcy, 'Press ⇄ Rearrange', 'sm');
        } else {
          svg.appendChild(sv('circle', { 'class': 'gci-ghost', cx: lcx, cy: lcy, r: R2 }));
          var c = 2 * R2 * Math.sin(th / 2), hg = R2 * Math.cos(th / 2), xs = 212, y0 = 70, half = n / 2;
          for (var m = 0; m < half; m++) {
            wedge(xs + c / 2 + m * c, y0 + hg, 1.5 * Math.PI - th / 2, 1.5 * Math.PI + th / 2, 'gci-s0');   // arc on top (from the top half)
            wedge(xs + c + m * c, y0, 0.5 * Math.PI - th / 2, 0.5 * Math.PI + th / 2, 'gci-s1');               // arc on the bottom
          }
          var bulge = R2 - hg, yb = y0 + hg + bulge + 16, xa = xs + c / 2, xb = xs + c / 2 + half * c;
          line(xa, yb, xb, yb, 'gci-dim'); line(xa, yb - 6, xa, yb + 6, 'gci-dim'); line(xb, yb - 6, xb, yb + 6, 'gci-dim');
          T((xa + xb) / 2, yb + 18, 'base: half the circumference', 'c');
          var xl = xs - 12; line(xl, y0, xl, y0 + hg, 'gci-dim'); line(xl - 6, y0, xl + 6, y0, 'gci-dim'); line(xl - 6, y0 + hg, xl + 6, y0 + hg, 'gci-dim');
          T(xl - 14, y0 + hg / 2, '*r*', 'r');
        }
        desc = 'A circle cut into ' + n + ' equal sectors' + (st.rearr ? ', rearranged into a shape close to a parallelogram with height r and base half the circumference.' : '.');
        rd = st.rearr ? '<b>' + n + ' sectors</b> rearranged: nearly a parallelogram. Its height is the <b class="r">radius</b>; its base is <b class="c">half the circumference</b>.' + (n >= 16 ? ' More sectors: even closer.' : ' Try more sectors.')
          : 'The circle is cut into <b>' + n + '</b> equal sectors: half blue, half orange.';
      }
      svg.setAttribute('aria-label', desc);
      read.innerHTML = noRead ? '' : rd;
      syncCtl();
    }
    // ---- controls ----
    var ctl = document.createElement('div'), btns = {}; ctl.className = 'gci-ctl';
    function btn(key, t, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'gci-b'; b.textContent = t; b.onclick = function () { if (!locked) f(); }; ctl.appendChild(b); btns[key] = b; return b; }
    var range = null, anim = null;
    if (!still && mode === 'roll') {
      var lb = document.createElement('label'); lb.textContent = 'Roll'; ctl.appendChild(lb);
      range = document.createElement('input'); range.type = 'range'; range.min = 0; range.max = 100; range.step = 1; range.value = Math.round(st.roll * 100); range.setAttribute('aria-label', 'How far the circle has rolled, in percent of one full turn');
      range.oninput = function () { if (locked) return; stop(); st.roll = +range.value / 100; draw(); }; lb.appendChild(range);
      btn('go', '▶ Roll one full turn', function () {
        stop(); var t0 = null, from = st.roll >= 0.999 ? 0 : st.roll;
        var tick = function (ts) { if (t0 == null) t0 = ts; var f = Math.min(1, from + (ts - t0) / 2200); st.roll = f; draw(); anim = f < 1 ? requestAnimationFrame(tick) : null; };
        anim = requestAnimationFrame(tick);
      });
      btn('back', '↺ Back to the start', function () { stop(); st.roll = 0; draw(); });
    }
    if (!still && mode === 'cut') {
      var sl = document.createElement('label'); sl.textContent = 'Sectors:'; ctl.appendChild(sl);
      [4, 8, 16, 32].forEach(function (k) { btn('n' + k, String(k), function () { st.n = k; draw(); }); });
      btn('re', '⇄ Rearrange', function () { st.rearr = !st.rearr; draw(); });
    }
    if (!still && mode === 'plain' && !cfg.semi && (cfg.rCtl || cfg.toggle)) {
      if (cfg.rCtl) {
        var rl = document.createElement('label'); rl.textContent = 'Radius'; ctl.appendChild(rl);
        range = document.createElement('input'); range.type = 'range'; range.min = 1; range.max = 9; range.step = 1; range.value = st.r; range.setAttribute('aria-label', 'Radius');
        range.oninput = function () { if (locked) return; st.r = +range.value; draw(); }; rl.appendChild(range);
      }
      btn('tg', '', function () { st.show = st.show === 'd' ? 'r' : 'd'; draw(); });
    }
    function stop() { if (anim) cancelAnimationFrame(anim); anim = null; }
    function syncCtl() {
      if (btns.tg) btns.tg.textContent = st.show === 'd' ? 'Show the radius' : 'Show the diameter';
      if (btns.re) { btns.re.textContent = st.rearr ? '⇄ Put it back' : '⇄ Rearrange'; btns.re.setAttribute('aria-pressed', st.rearr ? 'true' : 'false'); }
      [4, 8, 16, 32].forEach(function (k) { if (btns['n' + k]) btns['n' + k].setAttribute('aria-pressed', st.n === k ? 'true' : 'false'); });
      if (range && mode === 'roll' && document.activeElement !== range) range.value = Math.round(st.roll * 100);
      if (range && mode === 'plain') range.value = st.r;
    }
    var node = document.createElement('div'); node.className = 'gci-manip'; node.appendChild(svg);
    if (ctl.childNodes.length) node.appendChild(ctl);
    if (!noRead) node.appendChild(read);
    if (!still && mode === 'roll') { var tip = document.createElement('div'); tip.className = 'gci-tip'; tip.textContent = 'Drag the slider (or use the arrow keys on it), or press Roll.'; node.appendChild(tip); }
    draw();
    return {
      node: node,
      get: function () { return { roll: st.roll, n: st.n, rearr: st.rearr, show: st.show, r: st.r }; },
      set: function (o) { if (locked) return; stop(); for (var k in o) st[k] = o[k]; draw(); },
      lock: function () { stop(); locked = true; [].forEach.call(ctl.querySelectorAll('button,input'), function (b) { b.disabled = true; }); }
    };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): circumference and area from a radius or a diameter, in terms of π.
     level 2 (Developed): a real circle, area and circumference with π ≈ 3.14 (diameter or radius given).
     level 3 (Deep, stretch): the radius from the area, or the area and perimeter of a half circle. */
  var THINGS = ['round table top', 'circular rug', 'pizza', 'circular pond', 'round clock face', 'circular garden'];
  function radiusSteps(d, r, u) {
    return [
      { kind: 'decide', key: 'c-radius', type: 'mc', q: 'You know the diameter. What do you need for the area formula ' + v('A') + ' = π' + v('r') + SQ + '?', choices: ['The radius: half of the diameter', 'The radius: double the diameter', 'Nothing: use the diameter as ' + v('r')], ans: 0,
        trap: { choice: 2, say: 'Using the diameter as the radius is the most common circle mistake: ' + v('r') + ' is only halfway across.' },
        hint: 'The radius goes from the centre to the edge: halfway across.', why: eq(v('r') + ' = ' + v('d') + ' ÷ 2') },
      { kind: 'do', type: 'num', lab: v('r') + ' =', unit: u, q: 'The radius = ' + d + ' ÷ 2 = ?', ans: [r], hint: 'Half of ' + d + '.', why: eq(v('r') + ' = ' + d + ' ÷ 2 = ' + ns(r) + ' ' + u),
        trap: { v: [2 * d], say: 'The radius is half the diameter, not double.' } }
    ];
  }
  function gen(level, R) {
    var u = R.pick(UNITS);
    if (level === 1) {
      var r = R.i(2, 12), givenD = R.f() < 0.5, d = 2 * r;
      var steps = givenD ? radiusSteps(d, r, u) : [];
      steps = steps.concat([
        { kind: 'decide', key: 'c-circ', type: 'mc', q: 'Which formula gives the <b>circumference</b>?', choices: [v('C') + ' = π' + v('d') + ' (the same as 2π' + v('r') + ')', v('C') + ' = π' + v('r') + SQ, v('C') + ' = π' + v('r')], ans: 0,
          trap: [{ choice: 1, say: 'π' + v('r') + SQ + ' is the area: it counts squares, not the distance around.' }, { choice: 2, say: 'π' + v('r') + ' is only half the way around. Use π' + v('d') + ' or 2π' + v('r') + '.' }],
          hint: 'The circumference is about 3.14 diameters: π times the diameter.', why: eq(v('C') + ' = π' + v('d')) },
        { kind: 'do', type: 'num', final: 1, lab: 'Circumference =', unit: 'π ' + u, show: piT(d) + ' ' + u, q: v('C') + ' = π × ' + d + ' = ? Type the number in front of π.', ans: [d],
          hint: givenD ? 'Use the diameter, ' + d + '.' : 'The diameter is 2 × ' + r + '.', why: eq(v('C') + ' = π × ' + d) + eq(v('C') + ' = ' + piT(d) + ' ' + u),
          trap: [{ v: [r], say: 'That is π × ' + v('r') + ': the circumference uses the diameter (or 2' + v('r') + ').' }, { v: [r * r], say: 'That is π' + v('r') + SQ + ', the area. The circumference is π' + v('d') + '.' }, { v: [2 * d], say: 'You doubled the diameter. ' + v('C') + ' = π' + v('d') + ' uses the diameter once.' }] },
        { kind: 'decide', key: 'c-area', type: 'mc', q: 'Which formula gives the <b>area</b>?', choices: [v('A') + ' = π' + v('r') + SQ, v('A') + ' = 2π' + v('r'), v('A') + ' = π' + v('d') + SQ], ans: 0,
          trap: [{ choice: 1, say: '2π' + v('r') + ' is the circumference.' }, { choice: 2, say: 'The area formula uses the radius, not the diameter.' }],
          hint: 'The sectors rearranged into a parallelogram: base π' + v('r') + ', height ' + v('r') + '.', why: eq(v('A') + ' = π' + v('r') + SQ) },
        { kind: 'do', type: 'num', final: 1, lab: 'Area =', unit: 'π ' + u + SQ, show: piT(r * r) + ' ' + u + SQ, q: v('A') + ' = π × ' + r + SQ + ' = ? Type the number in front of π.', ans: [r * r],
          hint: 'Square the radius: ' + r + ' × ' + r + '.', why: eq(v('A') + ' = π × ' + r + SQ) + eq(v('A') + ' = ' + piT(r * r) + ' ' + u + SQ),
          trap: [{ v: [d * d], say: 'You squared the diameter. Square the radius, ' + r + '.' }, { v: [2 * r], say: 'That is 2' + v('r') + ': ' + r + SQ + ' means ' + r + ' × ' + r + '.' }, { v: [d], say: 'That is the circumference. The area is π' + v('r') + SQ + '.' }] }
      ]);
      return {
        q: 'A circle has a ' + (givenD ? '<b>diameter of ' + d + ' ' + u + '</b>' : '<b>radius of ' + r + ' ' + u + '</b>') + '. Find its circumference and its area. Give each answer in terms of π.',
        fig: { manip: { mode: 'plain', noRead: true, r: r, show: givenD ? 'd' : 'r', lab: givenD ? '*d* = ' + d + ' ' + u : '*r* = ' + r + ' ' + u } },
        steps: steps,
        verify: function () { var m = polyMeasure(r); return close(d * Math.PI, m.per) && close(r * r * Math.PI, m.area); }
      };
    }
    if (level === 2) {
      var gd = R.f() < 0.55, rr = gd ? R.i(4, 20) / 2 : R.i(2, 12), dd = 2 * rr, thing = R.pick(THINGS);
      var A2 = r4(3.14 * rr * rr), C2 = r4(3.14 * dd), r2 = r4(rr * rr);
      var st2 = gd ? radiusSteps(dd, rr, u) : [];
      st2 = st2.concat([
        { kind: 'decide', key: 'c-area', type: 'mc', q: 'Which formula gives the <b>area</b>?', choices: [v('A') + ' = π' + v('r') + SQ, v('A') + ' = 2π' + v('r'), v('A') + ' = π' + v('d') + SQ], ans: 0,
          trap: [{ choice: 1, say: '2π' + v('r') + ' is the circumference.' }, { choice: 2, say: 'The area formula uses the radius, not the diameter.' }],
          hint: 'Area counts squares, so something is squared. Which length?', why: eq(v('A') + ' = π' + v('r') + SQ) },
        { kind: 'do', type: 'num', lab: v('r') + SQ + ' =', unit: u + SQ, q: 'First square the radius: ' + ns(rr) + SQ + ' = ?', ans: [r2], hint: ns(rr) + ' × ' + ns(rr) + '.', why: eq(ns(rr) + SQ + ' = ' + ns(r2)),
          trap: { v: [2 * rr], say: 'Squaring means ' + ns(rr) + ' × ' + ns(rr) + ', not ' + ns(rr) + ' × 2.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'Area ≈', unit: u + SQ, q: v('A') + ' ≈ 3.14 × ' + ns(r2) + ' = ?', ans: [A2], hint: 'Multiply by 3.14 (not the π key).',
          why: eq(v('A') + ' ≈ 3.14 × ' + ns(r2)) + eq(v('A') + ' ≈ ' + ns(A2) + ' ' + u + SQ),
          trap: [{ v: [r4(3.14 * dd * dd)], say: 'You squared the diameter. Use the radius, ' + ns(rr) + '.' }, { v: [r4(3.14 * dd)], say: 'That is π' + v('d') + ', the circumference.' }, { v: [r4(3.14 * 3.14 * rr * rr)], say: 'Only the radius is squared, not π: 3.14 × ' + ns(rr) + SQ + '.' }] },
        { kind: 'decide', key: 'c-circ', type: 'mc', q: 'Now the <b>circumference</b>. Which formula?', choices: [v('C') + ' = π' + v('d'), v('C') + ' = π' + v('r') + SQ, v('C') + ' = π' + v('r')], ans: 0,
          trap: [{ choice: 1, say: 'That is the area again.' }, { choice: 2, say: 'π' + v('r') + ' only goes halfway around.' }],
          hint: 'About 3.14 diameters around.', why: eq(v('C') + ' = π' + v('d')) },
        { kind: 'do', type: 'num', final: 1, lab: 'Circumference ≈', unit: u, q: v('C') + ' ≈ 3.14 × ' + ns(dd) + ' = ?', ans: [C2], hint: 'The diameter is ' + ns(dd) + '.',
          why: eq(v('C') + ' ≈ 3.14 × ' + ns(dd)) + eq(v('C') + ' ≈ ' + ns(C2) + ' ' + u),
          trap: [{ v: [r4(3.14 * rr)], say: 'That is π × radius: half the way around. Use the diameter.' }, { v: [A2], say: 'That is the area.' }] }
      ]);
      return {
        q: 'A ' + thing + ' has a ' + (gd ? '<b>diameter of ' + ns(dd) + ' ' + u + '</b>' : '<b>radius of ' + rr + ' ' + u + '</b>') + '. Use <b>π ≈ 3.14</b> to find its area and its circumference.',
        fig: { manip: { mode: 'plain', noRead: true, r: rr, show: gd ? 'd' : 'r', lab: gd ? '*d* = ' + ns(dd) + ' ' + u : '*r* = ' + rr + ' ' + u } },
        steps: st2,
        verify: function () { var m = polyMeasure(rr); return close(A2, m.area / Math.PI * 3.14) && close(C2, m.per / Math.PI * 3.14); }
      };
    }
    // level 3
    if (R.f() < 0.5) {   // the radius from the area
      var r3 = R.i(2, 12), K = r3 * r3, use314 = R.f() < 0.4, Aval = use314 ? r4(3.14 * K) : K;
      var Atxt = use314 ? ns(Aval) + ' ' + u + SQ : piT(K) + ' ' + u + SQ;
      return {
        q: 'A circle has an area of <b>' + Atxt + '</b>' + (use314 ? ' (using π ≈ 3.14)' : '') + '. Find its radius, then its circumference' + (use314 ? ' using π ≈ 3.14.' : ' in terms of π.'),
        fig: { manip: { mode: 'plain', noRead: true, r: r3, show: 'r', lab: '*r* = ?', inside: '*A* = ' + Atxt.replace(/<sup>2<\/sup>/, '²') } },
        steps: [
          { kind: 'decide', key: 'c-back', type: 'mc', q: v('A') + ' = π' + v('r') + SQ + ' and you know ' + v('A') + '. How do you find ' + v('r') + '?', choices: ['Divide by π' + (use314 ? ' (3.14)' : '') + ', then take the square root', 'Divide by 2', 'Divide by π, then divide by 2'], ans: 0,
            trap: [{ choice: 1, say: 'Area is not 2 × radius. Undo the π, then undo the squaring.' }, { choice: 2, say: 'Dividing by 2 does not undo squaring: the square root does.' }],
            hint: 'Undo each step of π × ' + v('r') + ' × ' + v('r') + ' in reverse.', why: eq(v('r') + SQ + ' = ' + v('A') + ' ÷ π') },
          { kind: 'do', type: 'num', lab: v('r') + SQ + ' =', q: v('r') + SQ + ' = ' + (use314 ? ns(Aval) + ' ÷ 3.14' : piT(K) + ' ÷ π') + ' = ?', ans: [K], hint: use314 ? 'Divide by 3.14.' : 'The π cancels.', why: eq(v('r') + SQ + ' = ' + K) },
          { kind: 'do', type: 'num', final: 1, lab: 'Radius =', unit: u, q: v('r') + ' = √' + K + ' = ?', ans: [r3], hint: 'What number times itself is ' + K + '?', why: eq(v('r') + ' = √' + K) + eq(v('r') + ' = ' + r3 + ' ' + u),
            trap: [{ v: [K / 2], say: 'Halving is not a square root: which number times itself makes ' + K + '?' }, { v: [K], say: 'That is ' + v('r') + SQ + '. Take the square root.' }] },
          { kind: 'decide', key: 'c-circ', type: 'mc', q: 'Now the circumference. Which formula?', choices: [v('C') + ' = 2π' + v('r'), v('C') + ' = π' + v('r') + SQ, v('C') + ' = π' + v('r')], ans: 0,
            trap: [{ choice: 1, say: 'That is the area.' }, { choice: 2, say: 'π' + v('r') + ' is half the way around.' }], hint: 'Diameter = 2' + v('r') + '.', why: eq(v('C') + ' = 2π' + v('r')) },
          use314 ? { kind: 'do', type: 'num', final: 1, lab: 'Circumference ≈', unit: u, q: v('C') + ' ≈ 2 × 3.14 × ' + r3 + ' = ?', ans: [r4(6.28 * r3)], hint: 'Diameter ' + 2 * r3 + ', times 3.14.',
              why: eq(v('C') + ' ≈ 3.14 × ' + 2 * r3) + eq(v('C') + ' ≈ ' + ns(6.28 * r3) + ' ' + u), trap: { v: [r4(3.14 * r3)], say: 'Use the diameter: 2 × ' + r3 + '.' } }
            : { kind: 'do', type: 'num', final: 1, lab: 'Circumference =', unit: 'π ' + u, show: piT(2 * r3) + ' ' + u, q: v('C') + ' = 2π × ' + r3 + ' = ? Type the number in front of π.', ans: [2 * r3], hint: '2 × ' + r3 + '.',
              why: eq(v('C') + ' = 2π × ' + r3) + eq(v('C') + ' = ' + piT(2 * r3) + ' ' + u), trap: [{ v: [r3], say: 'That is half the way around.' }, { v: [K], say: 'That is the area.' }] }
        ],
        verify: function () { var m = polyMeasure(r3); return close((use314 ? Aval / 3.14 : Aval) * Math.PI, m.area) && Math.sqrt(K) === r3; }
      };
    }
    var d3 = 2 * R.i(2, 10), rh = d3 / 2, full = r4(3.14 * rh * rh), halfA = r4(full / 2), arc = r4(3.14 * rh), per = r4(arc + d3);
    return {
      q: 'This shape is <b>half of a circle</b> with a diameter of <b>' + d3 + ' ' + u + '</b>. Use <b>π ≈ 3.14</b> to find its area and its perimeter (all the way around the shape).',
      fig: { manip: { mode: 'plain', noRead: true, semi: true, r: rh, lab: d3 + ' ' + u } },
      steps: [
        { kind: 'decide', key: 'semi-area', type: 'mc', q: 'How do you find the area of half a circle?', choices: ['Find the whole circle\'s area, then halve it', 'Use π' + v('r') + SQ + ' with ' + v('r') + ' = ' + d3, 'Multiply π × ' + d3], ans: 0,
          trap: [{ choice: 1, say: d3 + ' is the diameter. The radius is half of it.' }, { choice: 2, say: 'π × diameter is a length (the circumference), not an area.' }],
          hint: 'It is exactly half of a circle.', why: eq(v('A') + ' = π' + v('r') + SQ + ' ÷ 2') },
        { kind: 'do', type: 'num', lab: v('r') + ' =', unit: u, q: 'The radius = ' + d3 + ' ÷ 2 = ?', ans: [rh], hint: 'Half the diameter.', why: eq(v('r') + ' = ' + rh + ' ' + u) },
        { kind: 'do', type: 'num', lab: 'Whole circle ≈', unit: u + SQ, q: 'The whole circle: 3.14 × ' + rh + SQ + ' = ?', ans: [full], hint: rh + SQ + ' = ' + rh * rh + '. Times 3.14.', why: eq('3.14 × ' + rh + SQ + ' = 3.14 × ' + rh * rh) + eq('3.14 × ' + rh * rh + ' = ' + ns(full) + ' ' + u + SQ),
          trap: { v: [r4(3.14 * d3 * d3)], say: 'Square the radius, not the diameter.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'Area ≈', unit: u + SQ, q: 'Half of it: ' + ns(full) + ' ÷ 2 = ?', ans: [halfA], hint: 'Halve the whole circle.', why: eq(v('A') + ' ≈ ' + ns(full) + ' ÷ 2') + eq(v('A') + ' ≈ ' + ns(halfA) + ' ' + u + SQ),
          trap: { v: [full], say: 'That is the whole circle. The shape is half of it.' } },
        { kind: 'decide', key: 'semi-per', type: 'mc', q: 'What makes up the perimeter of the half circle?', choices: ['Half the circumference plus the straight diameter', 'Half the circumference only', 'The whole circumference'], ans: 0,
          trap: [{ choice: 1, say: 'Walk around the shape: after the curve you still come back along the straight edge.' }, { choice: 2, say: 'Only half of the circle is there.' }],
          hint: 'Trace around it with your finger: a curve, then a straight side.', why: eq(v('P') + ' = π' + v('d') + ' ÷ 2 + ' + v('d')) },
        { kind: 'do', type: 'num', lab: 'Curved edge ≈', unit: u, q: 'The curved edge: 3.14 × ' + d3 + ' ÷ 2 = ?', ans: [arc], hint: 'Half of 3.14 × ' + d3 + '.', why: eq('3.14 × ' + d3 + ' ÷ 2 = ' + ns(arc) + ' ' + u) },
        { kind: 'do', type: 'num', final: 1, lab: 'Perimeter ≈', unit: u, q: 'Perimeter = ' + ns(arc) + ' + ' + d3 + ' = ?', ans: [per], hint: 'Add the straight edge.', why: eq(v('P') + ' ≈ ' + ns(arc) + ' + ' + d3) + eq(v('P') + ' ≈ ' + ns(per) + ' ' + u),
          trap: [{ v: [arc], say: 'Don\'t forget the straight edge, the diameter.' }, { v: [r4(3.14 * d3)], say: 'That is the whole circle\'s circumference.' }] }
      ],
      verify: function () { var m = polyMeasure(rh); return close(halfA, m.area / Math.PI * 3.14 / 2) && close(per, m.per / Math.PI * 3.14 / 2 + 2 * rh); }
    };
  }

  SK[ID] = {
    id: ID, area: 'G', name: 'Circles', full: 'Circumference and area of circles',
    manip: manip, gen: gen,
    hook: {
      q: 'A bike wheel is <b>1 m</b> across (its diameter). The wheel rolls forward one full turn. How far does the bike go?',
      fig: { manip: { mode: 'plain', r: 1, show: 'd', lab: '1 m', noRead: true } },
      choices: ['About 1 m', 'About 2 m', 'A bit more than 3 m', 'About 4 m'], ans: 2,
      after: 'A bit more than 3 m: about <b>3.14 m</b>. The distance around any circle is about 3.14 of its diameters. That number is called <b>π</b> (pi), and it gives us both circle formulas.'
    },
    notes: [
      { text: 'The <b>radius</b> goes from the centre to the edge. The <b>diameter</b> goes all the way across, through the centre. Press <b>Show the diameter</b>.',
        manip: { mode: 'plain', r: 4, show: 'r', toggle: true, rCtl: true, unit: 'cm' },
        blank: { type: 'type', text: 'The radius is 4 cm, so the diameter is {{0}} cm.', ans: [8], no: 'The diameter is two radii end to end.' },
        keep: v('d') + ' = 2' + v('r') + ': a radius of 4 cm gives a diameter of {{0}} cm.' },
      { text: 'The <b>circumference</b> is the distance around a circle. Roll this circle along the ruler until it has made one full turn.',
        manip: { mode: 'roll', roll: 0 },
        blank: { type: 'manip', check: function (s) { return s.roll >= 0.999; }, fill: function (m) { m.set({ roll: 1 }); }, ans: 'one full turn', no: 'Press ▶ Roll one full turn, or drag the slider all the way.' },
        keep: 'The <b>circumference</b> is the distance around: one full turn of the edge, rolled out flat.' },
      { text: 'The ruler is marked in diameters. Read off how many diameters one full turn rolled out.',
        manip: { mode: 'roll', roll: 1 },
        blank: { type: 'type', text: 'One turn = {{0}} diameters (to 2 decimal places)', ans: [3.14], no: 'The orange line stops a little past 3 diameters: about 3.14.' },
        keep: 'Every circle\'s circumference is about {{0}} diameters. This number is <b>π</b> (pi).' },
      { text: 'So the circumference is π times the diameter. Which formula is that?',
        blank: { type: 'choose', choices: [v('C') + ' = π' + v('d') + ' (or 2π' + v('r') + ')', v('C') + ' = π' + v('r'), v('C') + ' = π' + v('r') + SQ], ans: 0, no: 'About 3.14 diameters: π × ' + v('d') + '. Two radii make a diameter, so 2π' + v('r') + ' is the same.' },
        keep: '<div class="eqbox">' + v('C') + ' = π' + v('d') + ' = 2π' + v('r') + '</div>' },
      { text: 'For the <b>area</b>, cut the circle into sectors. Choose <b>16</b> or <b>32</b> sectors, then press <b>Rearrange</b>.',
        manip: { mode: 'cut', n: 4 },
        blank: { type: 'manip', check: function (s) { return s.n >= 16 && s.rearr; }, fill: function (m) { m.set({ n: 16, rearr: true }); }, ans: '16 sectors, rearranged', no: 'Press 16 (or 32), then ⇄ Rearrange.' },
        keep: 'Cut into thin sectors, a circle rearranges into a shape that is nearly a <b>parallelogram</b>.' },
      { text: 'The parallelogram\'s height is ' + v('r') + '. Its base is half the circumference, and the circumference is 2π' + v('r') + '. What is the base?',
        manip: { mode: 'cut', n: 32, rearr: true },
        blank: { type: 'choose', choices: ['π' + v('r'), '2π' + v('r'), 'π' + v('r') + SQ, v('r') + SQ], ans: 0, no: 'Half of 2π' + v('r') + ' is π' + v('r') + '.' },
        keep: 'Base = half of 2π' + v('r') + ' = π' + v('r') + '. Height = ' + v('r') + '.' },
      { text: 'Area of a parallelogram = base × height = π' + v('r') + ' × ' + v('r') + '. Which is the area formula?',
        blank: { type: 'choose', choices: [v('A') + ' = π' + v('r') + SQ, v('A') + ' = 2π' + v('r'), v('A') + ' = (π' + v('r') + ')' + SQ], ans: 0, no: 'π' + v('r') + ' × ' + v('r') + ' = π' + v('r') + SQ + '. Only ' + v('r') + ' is squared.' },
        keep: '<div class="eqbox">' + v('A') + ' = π' + v('r') + SQ + '</div>' },
      { text: 'Ben finds the area of a circle with <b>diameter 10</b>: ' + v('A') + ' = π × 10' + SQ + ' = 100π. Is he right?',
        blank: { type: 'choose', choices: ['Yes', 'No: he used the diameter. The radius is 5, so ' + v('A') + ' = 25π'], ans: 1, no: 'π' + v('r') + SQ + ' needs the radius, half the diameter: π × 5' + SQ + ' = 25π.' },
        keep: 'Trap: use the <b>radius</b> in π' + v('r') + SQ + '. Diameter 10 → radius 5 → ' + v('A') + ' = 25π.' },
      { text: 'Radius 3: ' + v('A') + ' = π × 3' + SQ + '. Using π ≈ 3.14, which is right?',
        blank: { type: 'choose', choices: ['9π ≈ 28.26', '(3π)' + SQ + ' ≈ 88.74', '6π ≈ 18.84'], ans: 0, no: 'Square only the 3: 3' + SQ + ' = 9, then 9 × 3.14 = 28.26. 6π is the circumference.' },
        keep: 'Square only ' + v('r') + ', never π: π × 3' + SQ + ' = 9π ≈ 28.26. Area is in square units.' }
    ],
    example: {
      q: 'A circular garden has a <b>diameter of 12 m</b>. Find its circumference and its area, in terms of π.',
      fig: { manip: { mode: 'plain', r: 6, show: 'd', lab: '*d* = 12 m', noRead: true } },
      steps: [
        { type: 'mc', q: 'Which formula gives the circumference?', choices: [v('C') + ' = π' + v('d'), v('C') + ' = π' + v('r') + SQ, v('C') + ' = π' + v('r')], ans: 0 },
        { type: 'num', lab: 'Circumference =', unit: 'π m', q: v('C') + ' = π × 12 = ? (type the number in front of π)', ans: [12] },
        { type: 'mc', q: 'The area formula needs the radius. What is it?', choices: ['6 m: half the diameter', '12 m: the diameter', '24 m: double the diameter'], ans: 0 },
        { type: 'num', lab: 'Area =', unit: 'π m' + SQ, q: v('A') + ' = π × 6' + SQ + ' = ? (type the number in front of π)', ans: [36] },
        { type: 'num', lab: 'Area ≈', unit: 'm' + SQ, q: 'Using π ≈ 3.14, about how big is the area? 36 × 3.14 = ?', ans: [113.04] }
      ],
      whys: ['', '', 'The radius is half the diameter.', '', '']
    },
    summaryTitle: 'Circumference and area of circles'
  };
  (function () {
    var w = SK[ID].example.whys;
    w[0] = eq(v('C') + ' = π' + v('d')) + 'The circumference is about 3.14 diameters.';
    w[1] = eq(v('C') + ' = π × 12') + eq(v('C') + ' = 12π m');
    w[3] = eq(v('A') + ' = π × 6' + SQ) + eq(v('A') + ' = 36π m' + SQ);
    w[4] = eq(v('A') + ' ≈ 36 × 3.14') + eq(v('A') + ' ≈ 113.04 m' + SQ);
  })();
})();
