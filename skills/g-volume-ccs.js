/* Skill: Volume of cylinders, cones and spheres (g-volume-ccs).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a "pour" manipulative (a cylinder, a
   cone and a sphere with the same radius; pour the cone or the sphere into the cylinder and watch how full it gets),
   guided practice in decide / do steps, then On your own. Answers are given in terms of π (the number in front of π),
   or as a decimal using π ≈ 3.14 when the question says so. Problems are generated fresh each time; every volume is
   computed from its formula and then checked a second, independent way (from the matching cylinder: a cone is a third
   of it, a sphere two thirds of the cylinder that just holds it). */
(function () {
  'use strict';
  var ID = 'g-volume-ccs', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  function fr(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  var SQ = '<sup>2</sup>', CU = '<sup>3</sup>', PI = 'π', UNITS = ['cm', 'm', 'in', 'ft'], THIRD = fr(1, 3), FOUR3 = fr(4, 3);
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function near(a, b) { return Math.abs(a - b) < 1e-7; }
  // the number in front of π: whole, or a stacked fraction n/3
  function coefH(n, d) { var g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : fr(n, d); }
  function piH(n, d) { var g = gcd(n, d); return (n / g === 1 && d / g === 1 ? '' : coefH(n, d)) + PI; }
  function dec(x) { return String(+x.toFixed(2)); }
  function approx(x) { return near(x * 100, Math.round(x * 100)) ? dec(x) : x.toFixed(2); }
  function shuffle(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(R, opts, extra) {
    var idx = shuffle(opts.map(function (_, i) { return i; }), R), o = { type: 'mc', choices: idx.map(function (k) { return opts[k][0]; }), ans: idx.indexOf(0), trap: [] };
    idx.forEach(function (k, i) { if (opts[k][1]) o.trap.push({ choice: i, say: opts[k][1] }); });
    for (var key in extra) o[key] = extra[key];
    return o;
  }
  var R2 = v('r') + SQ, R3 = v('r') + CU;
  var F_CYL = v('V') + ' = ' + PI + R2 + v('h'), F_CONE = v('V') + ' = ' + THIRD + PI + R2 + v('h'), F_SPH = v('V') + ' = ' + FOUR3 + PI + R3;

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.gvc-manip{margin:10px 0;max-width:620px}',
      '.gvc-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF8EE);border-radius:12px}',
      '.gvc-glass{fill:#E4EDF8;stroke:#1F3F78;stroke-width:2.2;stroke-linejoin:round}',
      '.gvc-rim{fill:none;stroke:#1F3F78;stroke-width:2.2}',
      '.gvc-back{fill:none;stroke:#6B7690;stroke-width:1.5;stroke-dasharray:5 4}',
      '.gvc-water{fill:#5B9BE0;opacity:.85}.gvc-wtop{fill:#8DBDF0;stroke:#2F6DB5;stroke-width:1.2}',
      '.gvc-cone{fill:#F6CF74;stroke:#7A5300;stroke-width:2.2;stroke-linejoin:round}',
      '.gvc-sph{fill:#F2B3AE;stroke:#8E2A22;stroke-width:2.2}',
      '.gvc-eqf{fill:none;stroke:#8E2A22;stroke-width:1.5}',
      '.gvc-m{stroke:#1B1A22;stroke-width:2}.gvc-md{stroke:#1B1A22;stroke-width:1.6;stroke-dasharray:4 3}',
      '.gvc-dot{fill:#1B1A22}',
      '.gvc-t{font:700 15px var(--ui,system-ui,sans-serif);fill:#1B1A22;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px;stroke-linejoin:round}',
      '.gvc-n{font:600 14px var(--ui,system-ui,sans-serif);fill:#4A4560;text-anchor:middle}',
      '.gvc-read{font-size:15px;margin-top:6px;min-height:1.5em;line-height:1.7}',
      '.gvc-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
      '.gvc-tip{font-size:13px;color:var(--muted);margin-top:4px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: pour a cone or a sphere into a cylinder ----------------
     cfg: { r, h (the cylinder and the cone; the sphere always has radius r), show: ['cyl', 'cone', 'sph'], pour (Pour
            buttons and the water level), lab: { cyl: [r text, h text], cone: [...], sph: [r text] } (null = no label),
            dia: { cone: 1, sph: 1, cyl: 1 } (label a diameter instead of a radius), names (false: no names under), unit,
            still / noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, pour = !!cfg.pour && !still, locked = still;
    var r = cfg.r || 3, h = cfg.h || 6, show = cfg.show || ['cyl', 'cone', 'sph'], lab = cfg.lab || {}, dia = cfg.dia || {};
    var st = { level: 0, cones: 0, spheres: 0 }, anim = 0;   // level: the water in the cylinder, in thirds
    var VW = 600, VH = 300, BY = VH - 50;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'gvc-svg', viewBox: '0 0 ' + VW + ' ' + VH, role: 'img' });
    var read = document.createElement('div'); read.className = 'gvc-read'; read.setAttribute('aria-live', 'polite');
    function T(x, y, t, anc) { if (t == null || t === '') return; svg.appendChild(sv('text', { 'class': 'gvc-t', x: x, y: y, 'text-anchor': anc || 'middle' }, t)); }
    function path(d, cls) { svg.appendChild(sv('path', { 'class': cls, d: d })); }
    function L(x1, y1, x2, y2, cls) { svg.appendChild(sv('line', { 'class': cls, x1: x1, y1: y1, x2: x2, y2: y2 })); }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var n = show.length, slot = VW / n, Hm = 0;
      show.forEach(function (s) { Hm = Math.max(Hm, s === 'sph' ? 2 * r : h); });
      var U = Math.min((slot - 90) / (2 * r), (VH - 110) / Hm, 34), rx = r * U, ry = Math.max(6, rx * 0.3);
      BY = VH - ry - (cfg.names === false ? 30 : 40);
      show.forEach(function (s, i) {
        var cx = slot * (i + 0.5) - (n === 1 ? 20 : 0), lb = lab[s] || [];
        if (s === 'cyl') {
          var top = BY - h * U;
          path('M' + (cx - rx) + ',' + top + ' L' + (cx - rx) + ',' + BY + ' A' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ',' + BY + ' L' + (cx + rx) + ',' + top + ' Z', 'gvc-glass');
          path('M' + (cx - rx) + ',' + BY + ' A' + rx + ' ' + ry + ' 0 0 1 ' + (cx + rx) + ',' + BY, 'gvc-back');
          var lv = Math.min(st.level + anim, 3);
          if (lv > 0) {
            var wl = BY - h * U * lv / 3;
            path('M' + (cx - rx) + ',' + wl + ' L' + (cx - rx) + ',' + BY + ' A' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ',' + BY + ' L' + (cx + rx) + ',' + wl + ' Z', 'gvc-water');
            svg.appendChild(sv('ellipse', { 'class': 'gvc-wtop', cx: cx, cy: wl, rx: rx, ry: ry }));
            if (pour) for (var k = 1; k < 3; k++) { var y3 = BY - h * U * k / 3; L(cx + rx - 10, y3, cx + rx, y3, 'gvc-m'); }
          }
          svg.appendChild(sv('ellipse', { 'class': 'gvc-rim', cx: cx, cy: top, rx: rx, ry: ry }));
          if (pour && lv <= 0) for (var k2 = 1; k2 < 3; k2++) { var y4 = BY - h * U * k2 / 3; L(cx + rx - 10, y4, cx + rx, y4, 'gvc-m'); }
          if (dia.cyl) { L(cx - rx, top, cx + rx, top, 'gvc-m'); T(cx, top - ry - 7, lb[0]); }
          else if (lb[0] != null) { L(cx, top, cx + rx, top, 'gvc-m'); svg.appendChild(sv('circle', { 'class': 'gvc-dot', cx: cx, cy: top, r: 3 })); T(cx + rx / 2, top - ry - 7, lb[0]); }
          if (lb[1] != null) { L(cx + rx + 14, top, cx + rx + 14, BY, 'gvc-m'); L(cx + rx + 9, top, cx + rx + 19, top, 'gvc-m'); L(cx + rx + 9, BY, cx + rx + 19, BY, 'gvc-m'); T(cx + rx + 24, (top + BY) / 2 + 5, lb[1], 'start'); }
        } else if (s === 'cone') {
          var ax = cx, ay = BY - h * U;
          path('M' + (cx - rx) + ',' + BY + ' L' + ax + ',' + ay + ' L' + (cx + rx) + ',' + BY + ' A' + rx + ' ' + ry + ' 0 0 1 ' + (cx - rx) + ',' + BY + ' Z', 'gvc-cone');
          path('M' + (cx - rx) + ',' + BY + ' A' + rx + ' ' + ry + ' 0 0 1 ' + (cx + rx) + ',' + BY, 'gvc-back');
          if (lb[1] != null) { L(ax, ay, ax, BY, 'gvc-md'); T(ax - 8, (ay + BY) / 2 + 12, lb[1], 'end'); }
          if (dia.cone) { L(cx - rx, BY, cx + rx, BY, 'gvc-m'); T(cx, BY + ry + 18, lb[0]); }
          else if (lb[0] != null) { L(cx, BY, cx + rx, BY, 'gvc-m'); svg.appendChild(sv('circle', { 'class': 'gvc-dot', cx: cx, cy: BY, r: 3 })); T(cx + rx / 2, BY + ry + 18, lb[0]); }
        } else {
          var cy = BY - r * U;
          svg.appendChild(sv('circle', { 'class': 'gvc-sph', cx: cx, cy: cy, r: rx }));
          path('M' + (cx - rx) + ',' + cy + ' A' + rx + ' ' + ry + ' 0 0 1 ' + (cx + rx) + ',' + cy, 'gvc-back');
          path('M' + (cx - rx) + ',' + cy + ' A' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ',' + cy, 'gvc-eqf');
          if (dia.sph) { L(cx - rx, cy, cx + rx, cy, 'gvc-m'); T(cx, cy - 9, lb[0]); }
          else if (lb[0] != null) { L(cx, cy, cx + rx, cy, 'gvc-m'); svg.appendChild(sv('circle', { 'class': 'gvc-dot', cx: cx, cy: cy, r: 3 })); T(cx + rx / 2, cy - 9, lb[0]); }
        }
        if (cfg.names !== false) svg.appendChild(sv('text', { 'class': 'gvc-n', x: cx, y: VH - 10 }, s === 'cyl' ? 'cylinder' : s === 'cone' ? 'cone' : 'sphere'));
      });
      svg.setAttribute('aria-label', show.map(function (s) { return s === 'cyl' ? 'a cylinder' : s === 'cone' ? 'a cone' : 'a sphere'; }).join(', ') + (pour ? '. The cylinder is ' + (st.level >= 3 ? 'full' : st.level + ' thirds full') + '.' : '.'));
      if (noRead || (!pour && show.length < 2)) { read.innerHTML = ''; read.style.display = 'none'; return; }
      var bits = [];
      if (pour) {
        bits.push('Cylinder: <b>' + (st.level === 0 ? 'empty' : st.level >= 3 ? 'full' : fr(st.level, 3) + ' full') + '</b>');
        if (st.cones) bits.push('cones poured: <b>' + st.cones + '</b>');
        if (st.spheres) bits.push('spheres poured: <b>' + st.spheres + '</b>');
        if (st.level > 3) bits.push('<b>it overflows!</b>');
      } else bits.push('Same radius' + (show.indexOf('sph') >= 0 && h === 2 * r ? ', and the cylinder is as tall as the sphere' : ''));
      read.innerHTML = bits.join(' · ');
    }
    function rise(add, then) {   // the water rises a little at a time
      var n = 0;
      (function f() { n++; anim = add * n / 8; draw(); if (n < 8) setTimeout(f, 40); else { anim = 0; then(); draw(); } })();
    }
    function set(o) { if (locked) return; for (var k in o) st[k] = o[k]; draw(); }
    var node = document.createElement('div'); node.className = 'gvc-manip'; node.appendChild(svg); node.appendChild(read);
    var buttons = [];
    if (pour) {
      var box = document.createElement('div'); box.className = 'gvc-btns';
      var mk = function (t, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; b.onclick = function () { if (!locked && !anim) f(); }; box.appendChild(b); buttons.push(b); };
      if (show.indexOf('cone') >= 0) mk('🍦 Pour a cone in', function () { rise(1, function () { st.level += 1; st.cones += 1; }); });
      if (show.indexOf('sph') >= 0 && h === 2 * r) mk('⚪ Pour the sphere in', function () { rise(2, function () { st.level += 2; st.spheres += 1; }); });
      mk('↺ Empty the cylinder', function () { set({ level: 0, cones: 0, spheres: 0 }); });
      node.appendChild(box);
      var tip = document.createElement('div'); tip.className = 'gvc-tip'; tip.textContent = 'Each solid is full of water. Press a button (or Tab to it and press Enter) to pour it into the cylinder.'; node.appendChild(tip);
    }
    draw();
    return { node: node, get: function () { return { level: st.level, cones: st.cones, spheres: st.spheres }; }, set: set,
      lock: function () { locked = true; buttons.forEach(function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): a cylinder, in terms of π. level 2 (Developed): a cone (radius or diameter given) or a sphere
     from its diameter, in terms of π and then using π ≈ 3.14. level 3 (Deep, stretch): a cone's or cylinder's height
     from its volume, or a cone compared with the cylinder on the same base. */
  var PIQ = ' Give it in terms of π: type the number in front of π (like 36 or 32/3).';
  function approxStep(n, d, u) {
    var val = n / d * 3.14;
    return { kind: 'do', type: 'num', final: 1, lab: v('V') + ' ≈', unit: u + CU, q: 'Now use π ≈ 3.14. About how much is that? (to the nearest hundredth)', ownq: 'Using π ≈ 3.14, the volume to the nearest hundredth:',
      ans: [val], show: '≈ ' + approx(val) + ' ' + u + CU, hint: 'Multiply the number in front of π by 3.14.',
      why: eq(v('V') + ' ≈ ' + coefH(n, d) + ' × 3.14') + eq(v('V') + ' ≈ ' + approx(val) + ' ' + u + CU) };
  }
  function gen(level, R) {
    var u = R.pick(UNITS);
    if (level === 1) {
      var r, h, t = 0; do { r = R.i(2, 7); h = R.i(2, 10); t++; } while (t < 50 && (r === h || 2 * r === h));
      var B = r * r, V = B * h;
      return {
        q: 'A cylinder has a radius of <b>' + r + ' ' + u + '</b> and a height of <b>' + h + ' ' + u + '</b>. Find its volume.' + PIQ,
        fig: { manip: { show: ['cyl'], r: r, h: h, lab: { cyl: [r + ' ' + u, h + ' ' + u] }, names: false } },
        steps: [
          mc(R, [[F_CYL, null], [v('V') + ' = 2' + PI + v('r') + v('h'), 'That is the area of the curved side (the label), not the space inside.'], [v('V') + ' = ' + PI + v('r') + v('h'), 'The base is a circle: its area is π' + v('r') + SQ + '. Square the radius.']],
            { kind: 'decide', key: 'vc-cyl', q: 'Which formula gives the volume of a cylinder?', hint: 'Volume = base area × height, and the base is a circle.', why: eq(F_CYL) + 'Base area (π' + R2 + ') times the height.' }),
          { kind: 'do', type: 'num', lab: v('B') + ' =', unit: PI + ' ' + u + SQ, q: 'Base area = π(' + r + ')' + SQ + ' = ?π', ans: [B], show: B + PI + ' ' + u + SQ, hint: 'Square the radius: ' + r + ' × ' + r + '.',
            why: eq(v('B') + ' = ' + PI + '(' + r + ')' + SQ) + eq(v('B') + ' = ' + B + PI + ' ' + u + SQ), trap: { v: [2 * r], say: 'Squaring means ' + r + ' × ' + r + ', not ' + r + ' × 2.' } },
          mc(R, [['Multiply the base area by the height', null], ['Multiply the base area by the radius again', 'The layers stack up the height, so multiply by ' + v('h') + '.'], ['Divide by 3', 'Dividing by 3 is for a cone. A cylinder is the full base × height.']],
            { kind: 'decide', key: 'vc-byh', q: 'You have the base area. What next?', hint: 'Picture stacking circles of area ' + B + 'π up the height.', why: 'Stack the base up the height: ' + v('V') + ' = ' + v('B') + v('h') + '.' }),
          { kind: 'do', type: 'num', final: 1, lab: v('V') + ' =', unit: PI + ' ' + u + CU, q: 'Volume = ' + B + 'π × ' + h + ' = ?π', ownq: 'Volume in terms of π:', ans: [V], show: V + PI + ' ' + u + CU, hint: 'Multiply ' + B + ' by ' + h + ' and keep the π.',
            why: eq(v('V') + ' = ' + PI + '(' + r + ')' + SQ + '(' + h + ')') + eq(v('V') + ' = ' + V + PI + ' ' + u + CU),
            trap: [{ v: [2 * r * h], say: 'That is 2π' + v('r') + v('h') + ', the curved side’s area. Use π' + R2 + v('h') + '.' }, { v: [r * h], say: 'Square the radius: π' + R2 + v('h') + '.' }, { v: [V / 3], say: 'Only a cone has the ' + THIRD + '. A cylinder is the whole base × height.' }, { v: [4 * r * r * h], say: 'That used the diameter. The radius is ' + r + '.' }] }
        ],
        verify: function () { return near(V * 3, 3 * Math.PI * r * r * h / Math.PI) && near(V, r * r * h); }
      };
    }
    if (level === 2) {
      if (R.f() < 0.55) {   // a cone
        var rc, hc, k = 0; do { rc = R.i(2, 6); hc = R.i(3, 12); k++; } while (k < 60 && ((rc * rc * hc) % 3 !== 0 || rc === hc));
        var useD = R.f() < 0.5, Bc = rc * rc, Cyl = Bc * hc, Vc = Cyl / 3, dTxt = 2 * rc + ' ' + u;
        var stepsC = [
          mc(R, [[F_CONE, null], [F_CYL, 'That is the cylinder. A cone holds only a third of the cylinder with the same base and height.'], [v('V') + ' = 3' + PI + R2 + v('h'), 'A cone is smaller than its cylinder: a third of it, not three times.']],
            { kind: 'decide', key: 'vc-cone', q: 'Which formula gives the volume of a cone?', hint: 'Three cones of water fill the cylinder with the same base and height.', why: eq(F_CONE) })
        ];
        if (useD) stepsC.push({ kind: 'do', type: 'num', lab: v('r') + ' =', unit: u, q: 'The diameter is ' + dTxt + '. The radius = ?', ans: [rc], hint: 'The radius is half the diameter.', why: eq(v('r') + ' = ' + 2 * rc + ' ÷ 2') + eq(v('r') + ' = ' + rc + ' ' + u), trap: { v: [2 * rc], say: 'That is the diameter. The radius is half of it.' } });
        stepsC.push(
          { kind: 'do', type: 'num', lab: 'cylinder =', unit: PI + ' ' + u + CU, q: 'The cylinder with the same base and height: π(' + rc + ')' + SQ + '(' + hc + ') = ?π', ans: [Cyl], show: Cyl + PI + ' ' + u + CU, hint: 'Square the radius, then multiply by the height.',
            why: eq(PI + '(' + rc + ')' + SQ + '(' + hc + ') = ' + Cyl + PI), trap: [{ v: [2 * rc * hc], say: 'Square the radius (' + rc + ' × ' + rc + '), don’t double it.' }, { v: [4 * rc * rc * hc], say: 'That used the diameter. Use the radius, ' + rc + '.' }] },
          mc(R, [['Divide by 3: the cone is a third of the cylinder', null], ['Multiply by 3', 'The cone is smaller than the cylinder, so the answer must be less.'], ['Nothing: the cone holds the same', 'Pour it and see: it takes 3 cones to fill the cylinder.']],
            { kind: 'decide', key: 'vc-third', q: 'That is the cylinder. What do you do for the cone?', hint: 'How many cones fill the cylinder?', why: 'Three cones fill the cylinder, so one cone is ' + THIRD + ' of it.' }),
          { kind: 'do', type: 'num', final: 1, lab: v('V') + ' =', unit: PI + ' ' + u + CU, q: 'Cone: ' + THIRD + ' × ' + Cyl + 'π = ?π', ownq: 'Volume in terms of π:', ans: [Vc], show: Vc + PI + ' ' + u + CU, hint: 'A third of ' + Cyl + '.',
            why: eq(v('V') + ' = ' + THIRD + PI + '(' + rc + ')' + SQ + '(' + hc + ')') + eq(v('V') + ' = ' + THIRD + ' × ' + Cyl + PI) + eq(v('V') + ' = ' + Vc + PI + ' ' + u + CU),
            trap: [{ v: [Cyl], say: 'You forgot the ' + THIRD + ': that is the cylinder. A cone is a third of it.' }, { v: [4 * Cyl / 3, 4 * Cyl], say: 'That used the diameter as the radius. Halve the diameter first.' }, { v: [2 * rc * hc / 3], say: 'Square the radius: ' + rc + SQ + ' = ' + Bc + '.' }] },
          approxStep(Vc, 1, u)
        );
        return {
          q: 'A cone has a ' + (useD ? 'diameter of <b>' + dTxt : 'radius of <b>' + rc + ' ' + u) + '</b> and a height of <b>' + hc + ' ' + u + '</b>. Find its volume.' + PIQ + ' Then use π ≈ 3.14.',
          fig: { manip: { show: ['cone'], r: rc, h: hc, lab: { cone: [useD ? dTxt : rc + ' ' + u, hc + ' ' + u] }, dia: useD ? { cone: 1 } : {}, names: false } },
          steps: stepsC,
          verify: function () { return near(3 * Vc, Cyl) && near(Vc * Math.PI, Math.PI * rc * rc * hc / 3); }
        };
      }
      // a sphere from its diameter
      var rs = R.pick([2, 3, 3, 4, 5, 6, 6]), ds = 2 * rs, cube = rs * rs * rs, Vn = 4 * cube, Vs = Vn / 3;
      return {
        q: 'A sphere has a diameter of <b>' + ds + ' ' + u + '</b>. Find its volume.' + PIQ + ' Then use π ≈ 3.14.',
        fig: { manip: { show: ['sph'], r: rs, h: ds, lab: { sph: [ds + ' ' + u] }, dia: { sph: 1 }, names: false } },
        steps: [
          { kind: 'do', type: 'num', lab: v('r') + ' =', unit: u, q: 'The formula uses the radius. The diameter is ' + ds + ' ' + u + ', so the radius = ?', ans: [rs], hint: 'The radius is half the diameter.', why: eq(v('r') + ' = ' + ds + ' ÷ 2') + eq(v('r') + ' = ' + rs + ' ' + u), trap: { v: [ds], say: 'That is the diameter. The radius goes from the centre to the edge: half of it.' } },
          mc(R, [[F_SPH, null], [v('V') + ' = ' + FOUR3 + PI + R2, 'Volume needs three lengths multiplied: ' + R3 + ', not ' + R2 + '.'], [v('V') + ' = 4' + PI + R2, 'That is the surface area of a sphere, not its volume.']],
            { kind: 'decide', key: 'vc-sph', q: 'Which formula gives the volume of a sphere?', hint: 'Volume is in cubic units, so the radius is used three times.', why: eq(F_SPH) + 'It is ' + fr(2, 3) + ' of the cylinder that just holds it: ' + fr(2, 3) + ' × π' + R2 + '(2' + v('r') + ').' }),
          { kind: 'do', type: 'num', lab: R3 + ' =', q: 'Cube the radius: ' + rs + CU + ' = ?', ans: [cube], hint: rs + ' × ' + rs + ' × ' + rs + '.', why: eq(rs + CU + ' = ' + rs + ' × ' + rs + ' × ' + rs) + eq(rs + CU + ' = ' + cube),
            trap: [{ v: [rs * rs], say: 'That is ' + rs + SQ + '. Cubing multiplies three ' + rs + 's.' }, { v: [3 * rs], say: 'Cubing is ' + rs + ' × ' + rs + ' × ' + rs + ', not ' + rs + ' × 3.' }] },
          { kind: 'do', type: 'num', final: 1, lab: v('V') + ' =', unit: PI + ' ' + u + CU, q: 'Volume = ' + FOUR3 + ' × ' + cube + 'π = ?π (a fraction is fine)', ownq: 'Volume in terms of π:', ans: [Vs], show: piH(Vn, 3) + ' ' + u + CU,
            hint: 'Multiply ' + cube + ' by 4, then divide by 3.',
            why: eq(v('V') + ' = ' + FOUR3 + PI + '(' + rs + ')' + CU) + eq(v('V') + ' = ' + fr(4 + ' × ' + cube, 3) + PI) + eq(v('V') + ' = ' + piH(Vn, 3) + ' ' + u + CU),
            trap: [{ v: [4 * ds * ds * ds / 3], say: 'That used the diameter. Use the radius, ' + rs + '.' }, { v: [4 * rs * rs / 3], say: 'Use ' + R3 + ' (three lengths), not ' + R2 + '.' }, { v: [4 * rs * rs], say: 'That is the surface area, 4π' + R2 + '.' }, { v: [cube], say: 'Don’t forget the ' + FOUR3 + '.' }] },
          approxStep(Vn, 3, u)
        ],
        verify: function () { return near(Vs, (2 / 3) * (rs * rs * ds)) && near(Vs * 3, 4 * cube); }
      };
    }
    // level 3
    var kind = R.pick(['cone', 'cone', 'cyl', 'cmp']);
    if (kind === 'cmp') {   // a cone and a cylinder on the same base, the cylinder's volume given with π ≈ 3.14
      var r4, h4, q = 0; do { r4 = R.i(2, 6); h4 = R.i(3, 12); q++; } while (q < 60 && (r4 * r4 * h4) % 3 !== 0);
      var CylD = 3.14 * r4 * r4 * h4, ConeD = CylD / 3;
      return {
        q: 'A cone and a cylinder have the same radius and the same height. The cylinder holds <b>' + dec(CylD) + ' ' + u + CU + '</b> of water. How much water does the cone hold? How much more does the cylinder hold than the cone?',
        fig: { manip: { show: ['cyl', 'cone'], r: 3, h: 5 } },
        steps: [
          mc(R, [['The cone holds ' + THIRD + ' of the cylinder', null], ['The cone holds the same as the cylinder', 'Pour it and see: 3 cones fill the cylinder.'], ['The cone holds ' + fr(1, 2) + ' of the cylinder', 'It takes 3 cones, not 2, to fill the cylinder.']],
            { kind: 'decide', key: 'vc-cmp', q: 'How do the two volumes compare?', hint: 'How many cones of water fill the cylinder?', why: eq(THIRD + PI + R2 + v('h') + ' is ' + THIRD + ' of ' + PI + R2 + v('h')) }),
          { kind: 'do', type: 'num', final: 1, lab: 'cone =', unit: u + CU, q: 'Cone = ' + dec(CylD) + ' ÷ 3 = ?', ownq: 'The cone holds:', ans: [ConeD], show: dec(ConeD) + ' ' + u + CU, hint: 'Divide the cylinder’s volume by 3.',
            why: eq(dec(CylD) + ' ÷ 3 = ' + dec(ConeD) + ' ' + u + CU), trap: [{ v: [CylD * 3], say: 'The cone is smaller: divide by 3, don’t multiply.' }, { v: [CylD / 2], say: 'It takes 3 cones to fill the cylinder, so divide by 3.' }] },
          mc(R, [['Subtract: cylinder − cone', null], ['Divide: cylinder ÷ cone', 'Dividing tells how many times as much (3). “How much more” is a difference.'], ['Add: cylinder + cone', '“How much more” is a difference, so subtract.']],
            { kind: 'decide', key: 'vc-more', q: '“How much more” does the cylinder hold. What do you do?', hint: 'More than means the difference.', why: 'The difference is the cylinder minus the cone, which is ' + fr(2, 3) + ' of the cylinder.' }),
          { kind: 'do', type: 'num', final: 1, lab: 'difference =', unit: u + CU, q: dec(CylD) + ' − ' + dec(ConeD) + ' = ?', ownq: 'The cylinder holds this much more:', ans: [CylD - ConeD], show: dec(CylD - ConeD) + ' ' + u + CU, hint: 'Take the cone away from the cylinder.',
            why: eq(dec(CylD) + ' − ' + dec(ConeD) + ' = ' + dec(CylD - ConeD) + ' ' + u + CU) + 'That is ' + fr(2, 3) + ' of the cylinder.', trap: { v: [ConeD], say: 'That is the cone itself. Subtract it from the cylinder.' } }
        ],
        verify: function () { return near(ConeD * 3, CylD) && near(CylD - ConeD, 2 * CylD / 3); }
      };
    }
    var r3, h3, z = 0, cone = kind === 'cone';
    do { r3 = R.i(2, 6); h3 = R.i(3, 15); z++; } while (z < 60 && (r3 === h3 || (cone && (r3 * r3 * h3) % 3 !== 0)));
    var Bk = r3 * r3, Vk = cone ? Bk * h3 / 3 : Bk * h3, name = cone ? 'cone' : 'cylinder';
    var st3 = [
      mc(R, cone ? [['Write ' + F_CONE + ', put in what you know, then solve for ' + v('h'), null], ['Divide the volume by the radius', 'The formula uses ' + R2 + ' and the ' + THIRD + '. Put the numbers into the formula first.'], ['Divide the volume by 3', 'The ' + THIRD + ' means you multiply the volume by 3 to undo it.']]
        : [['Write ' + F_CYL + ', put in what you know, then solve for ' + v('h'), null], ['Divide the volume by the radius', 'The formula uses ' + R2 + '. Divide by the whole base area.'], ['Subtract the radius from the volume', 'Volume is made by multiplying, so undo it by dividing.']],
        { kind: 'decide', key: 'vc-back', q: 'You know the volume and the radius. How do you find the height?', hint: 'Start from the formula and undo each step.', why: eq(cone ? F_CONE : F_CYL) })
    ];
    st3.push({ kind: 'do', type: 'num', lab: v('B') + ' =', unit: PI + ' ' + u + SQ, q: 'Base area = π(' + r3 + ')' + SQ + ' = ?π', ans: [Bk], show: Bk + PI + ' ' + u + SQ, hint: 'Square the radius.', why: eq(v('B') + ' = ' + Bk + PI + ' ' + u + SQ), trap: { v: [2 * r3], say: 'Squaring is ' + r3 + ' × ' + r3 + '.' } });
    if (cone) st3.push(
      mc(R, [['Multiply both sides by 3', null], ['Divide both sides by 3', 'To undo “× ' + THIRD + '”, multiply by 3.'], ['Ignore the ' + THIRD, 'The ' + THIRD + ' changes the answer: undo it by multiplying by 3.']],
        { kind: 'decide', key: 'vc-undo3', q: Vk + 'π = ' + THIRD + ' × ' + Bk + 'π × ' + v('h') + '. How do you undo the ' + THIRD + '?', hint: 'What undoes taking a third?', why: eq('3 × ' + Vk + PI + ' = ' + Bk + PI + v('h')) + 'Multiplying by 3 undoes taking a third.' }),
      { kind: 'do', type: 'num', lab: '3' + v('V') + ' =', unit: PI + ' ' + u + CU, q: '3 × ' + Vk + 'π = ?π (the matching cylinder)', ans: [3 * Vk], show: 3 * Vk + PI + ' ' + u + CU, hint: 'Three cones make the cylinder.', why: eq('3 × ' + Vk + PI + ' = ' + 3 * Vk + PI) + 'That is the cylinder with the same base and height.' });
    st3.push({ kind: 'do', type: 'num', final: 1, lab: v('h') + ' =', unit: u, q: 'Height = ' + (cone ? 3 * Vk : Vk) + 'π ÷ ' + Bk + 'π = ?', ownq: 'The height:', ans: [h3], hint: 'The π cancels. Divide ' + (cone ? 3 * Vk : Vk) + ' by ' + Bk + '.',
      why: eq((cone ? 3 * Vk : Vk) + PI + ' = ' + Bk + PI + v('h')) + eq(v('h') + ' = ' + (cone ? 3 * Vk : Vk) + ' ÷ ' + Bk) + eq(v('h') + ' = ' + h3 + ' ' + u) + 'Check: ' + (cone ? THIRD : '') + 'π(' + r3 + ')' + SQ + '(' + h3 + ') = ' + Vk + 'π ✓',
      trap: cone ? [{ v: [Vk / Bk], say: 'You left out the ' + THIRD + '. Multiply the volume by 3 first.' }, { v: [3 * Vk / r3, Vk / r3], say: 'Divide by ' + R2 + ' = ' + Bk + ', not by ' + r3 + '.' }] : [{ v: [Vk / r3], say: 'Divide by ' + R2 + ' = ' + Bk + ', not by ' + r3 + '.' }, { v: [Vk / (4 * Bk)], say: 'That used the diameter. The radius is ' + r3 + '.' }] });
    return {
      q: 'A ' + name + ' has a volume of <b>' + Vk + 'π ' + u + CU + '</b> and a radius of <b>' + r3 + ' ' + u + '</b>. Find its height.',
      fig: { manip: { show: [cone ? 'cone' : 'cyl'], r: r3, h: h3, lab: cone ? { cone: [r3 + ' ' + u, '?'] } : { cyl: [r3 + ' ' + u, '?'] }, names: false } },
      steps: st3,
      verify: function () { return near((cone ? 1 / 3 : 1) * Math.PI * Bk * h3, Vk * Math.PI) && near((cone ? 3 : 1) * Vk / Bk, h3); }
    };
  }

  SK[ID] = {
    id: ID, area: 'G', name: 'Volume of cylinders, cones and spheres', full: 'Volume of cylinders, cones and spheres',
    manip: manip, gen: gen,
    hook: {
      q: 'An ice-cream cone and a cup (a cylinder) have the same radius and the same height. How many cones of water would it take to fill the cup?',
      fig: { manip: { show: ['cyl', 'cone'], r: 2, h: 5, noRead: true } },
      choices: ['2 cones', '3 cones', '4 cones'], ans: 1,
      after: 'Three: a cone holds exactly ' + THIRD + ' of the cylinder with the same base and height. Pouring is how these volume formulas were found. Let’s pour.'
    },
    notes: [
      { text: 'A cylinder is a stack of circles, so its volume is base area × height. The base is a circle with area π' + R2 + '. For radius 3:',
        blank: { type: 'type', text: 'base area = π(3)' + SQ + ' = {{0}}π', ans: [9], no: 'Square the radius: 3 × 3 = 9.' },
        keep: 'The base of a cylinder is a circle: ' + v('B') + ' = π' + R2 + '. Radius 3: {{0}}π.' },
      { text: 'Stack that base up a height of 5.',
        blank: { type: 'type', text: 'volume = 9π × 5 = {{0}}π', ans: [45], no: '9 × 5 = 45, and the π stays.' },
        keep: '<div class="eqbox">' + F_CYL + '</div> Radius 3, height 5: {{0}}π.' },
      { text: 'This cone has the same radius and height as the cylinder. Pour cones of water in until the cylinder is full.',
        manip: { show: ['cyl', 'cone'], r: 2, h: 5, pour: true },
        blank: { type: 'manip', check: function (s) { return s.level === 3 && s.cones === 3; }, ans: '3 cones', fill: function (m) { m.set({ level: 3, cones: 3 }); }, no: 'Press 🍦 Pour a cone in until the readout says full (press ↺ to start again if it overflows).' },
        keep: 'Pouring: cones of water fill the cylinder with the same base and height.' },
      { text: 'How many cones did it take?', blank: { type: 'type', text: '{{0}} cones fill the cylinder.', ans: [3], no: 'Each cone filled one third of the cylinder.' },
        keep: '{{0}} cones fill the cylinder, so one cone is ' + THIRD + ' of it.' },
      { text: 'So a cone is one third of its cylinder. Which is the cone formula?',
        blank: { type: 'choose', choices: [F_CONE, F_CYL, v('V') + ' = 3' + PI + R2 + v('h')], ans: 0, no: 'The cone is a third of π' + R2 + v('h') + '.' },
        keep: '<div class="eqbox">' + F_CONE + '</div>' },
      { text: 'A sphere fits exactly inside a cylinder that is as tall as the sphere (height 2' + v('r') + '). Pour the sphere in. How full is the cylinder?',
        manip: { show: ['cyl', 'sph'], r: 2.5, h: 5, pour: true },
        blank: { type: 'choose', choices: [fr(1, 3) + ' full', fr(2, 3) + ' full', fr(1, 2) + ' full', 'completely full'], ans: 1, no: 'Press ⚪ Pour the sphere in and read the level: two of the three marks.' },
        keep: 'A sphere fills ' + fr(2, 3) + ' of the cylinder that just holds it.' },
      { text: 'That cylinder holds π' + R2 + '(2' + v('r') + ') = 2π' + R3 + '. Two thirds of it is the sphere.',
        blank: { type: 'type', text: fr(2, 3) + ' × 2 = ' + fr('{{0}}', 3) + ', so V = ' + fr(4, 3) + 'π' + v('r') + CU, ans: [4], no: fr(2, 3) + ' × 2 = ' + fr(4, 3) + '.' },
        keep: '<div class="eqbox">' + F_SPH + '</div> (' + fr(2, 3) + ' × 2 = ' + fr('{{0}}', 3) + ')' },
      { text: 'Spot the mistake. A ball has a diameter of 10 cm. Sam writes ' + v('V') + ' = ' + FOUR3 + 'π(10)' + CU + '. Is he right?',
        blank: { type: 'choose', choices: ['Yes', 'No: the radius is 5, so ' + v('V') + ' = ' + FOUR3 + 'π(5)' + CU, 'No: it should be ' + FOUR3 + 'π(10)' + SQ], ans: 1, no: 'The formulas use the radius, half the diameter. And a volume always cubes: ' + R3 + '.' },
        keep: 'Trap: the formulas use the <b>radius</b>. Halve a diameter first. A sphere uses ' + R3 + ', not ' + R2 + '.' },
      { text: 'You can leave π in the answer (45π cm' + CU + '), or use π ≈ 3.14 for a decimal.',
        blank: { type: 'type', text: '45π ≈ 45 × 3.14 = {{0}}', ans: [141.3], no: '45 × 3.14 = 141.3.' },
        keep: 'Exact: 45π cm' + CU + '. Approximate (π ≈ 3.14): {{0}} cm' + CU + '.' }
    ],
    example: {
      q: 'A cone has a radius of 3 cm and a height of 8 cm. Find its volume in terms of π.',
      fig: { manip: { show: ['cone'], r: 3, h: 8, lab: { cone: ['3 cm', '8 cm'] }, names: false, noRead: true } },
      steps: [
        { type: 'mc', q: 'Which formula?', choices: [F_CONE, F_CYL, F_SPH], ans: 0 },
        { type: 'num', q: 'Base area: π(3)' + SQ + ' = ?π', ans: [9] },
        { type: 'num', q: 'The matching cylinder: 9π × 8 = ?π', ans: [72] },
        { type: 'num', q: 'The cone is a third of it: ' + THIRD + ' × 72π = ?π', ans: [24] },
        { type: 'num', q: 'Using π ≈ 3.14: 24 × 3.14 ≈ ? cm' + CU, ans: [75.36] }
      ],
      whys: [
        eq(F_CONE) + 'A cone is a third of its cylinder.',
        eq(v('B') + ' = ' + PI + '(3)' + SQ) + eq(v('B') + ' = 9π cm' + SQ),
        eq('9π × 8 = 72π cm' + CU) + 'That is the cylinder with the same base and height.',
        eq(v('V') + ' = ' + THIRD + ' × 72π') + eq(v('V') + ' = 24π cm' + CU),
        eq(v('V') + ' ≈ 24 × 3.14') + eq(v('V') + ' ≈ 75.36 cm' + CU)
      ]
    },
    summaryTitle: 'Volume of cylinders, cones and spheres'
  };
})();
