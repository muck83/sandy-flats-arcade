/* Skill: Inscribed angles, radii and chords (g-circle-relationships).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a circle manipulative (drag points on
   the circumference to see a central angle, an inscribed angle on the same arc, a diameter and a tangent), guided
   practice in decide / do steps, then On your own. Problems are generated fresh each time; every answer is computed
   and then checked a second way (the angle is measured from the coordinates of the points on the circle). */
(function () {
  'use strict';
  var ID = 'g-circle-relationships';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {};
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return window.SFA_ENGINE ? window.SFA_ENGINE.eq(h) : '<div class="eqln">' + h + '</div>'; };
  var DEG = Math.PI / 180;
  var arcN = function (s) { return 'arc ' + s; };   // arc AB (written as words: no overarc symbol in plain HTML)
  var md = function (x) { return ((x % 360) + 360) % 360; };
  // measure an angle from coordinates: the angle at V between rays V→P and V→Q (the independent check)
  function angAt(V, P, Q) { var a = [P[0] - V[0], P[1] - V[1]], b = [Q[0] - V[0], Q[1] - V[1]]; return Math.acos((a[0] * b[0] + a[1] * b[1]) / (Math.hypot(a[0], a[1]) * Math.hypot(b[0], b[1]))) / DEG; }
  var on = function (d) { return [Math.cos(d * DEG), Math.sin(d * DEG)]; };
  var near = function (a, b) { return Math.abs(a - b) < 1e-6; };

  var CSS = [
    '.gc-manip{margin:10px 0;max-width:470px}.gc-pair{display:flex;flex-wrap:wrap;gap:10px;max-width:900px}.gc-pair>.gc-manip{flex:1 1 300px;margin:0}',
    '.gc-svg{width:100%;height:auto;display:block;background:var(--paper,#F7F3E3);border-radius:12px;touch-action:none;-webkit-user-select:none;user-select:none}',
    '.gc-circ{fill:none;stroke:#1B1A22;stroke-width:2.5}',
    '.gc-arc{fill:none;stroke:#C75F00;stroke-width:7;stroke-linecap:round;opacity:.85}',
    '.gc-rad{stroke:#1F5FA8;stroke-width:2.5}.gc-chd{stroke:#1E7A4F;stroke-width:3}.gc-ext{stroke:#5A5468;stroke-width:2.5}.gc-tan{stroke:#8A2BB0;stroke-width:3}',
    '.gc-w{stroke:none;opacity:.18}.gc-wa{fill:none;stroke-width:2.5}',
    '.gc-c0{fill:#1F5FA8;stroke:#1F5FA8}.gc-c1{fill:#1E7A4F;stroke:#1E7A4F}.gc-c2{fill:#8A2BB0;stroke:#8A2BB0}.gc-c3{fill:#B85C00;stroke:#B85C00}',
    '.gc-sq{fill:none;stroke:#1B1A22;stroke-width:2}',
    '.gc-pt{fill:#1B1A22}.gc-h{fill:#FFC94A;stroke:#1B1A22;stroke-width:2.5;cursor:grab}.gc-h:focus{outline:none;stroke:#E8584C;stroke-width:4}',
    '.gc-nm{font:700 17px "STIX Two Text","Times New Roman",serif;fill:#1B1A22;text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:#F7F3E3;stroke-width:4px}',
    '.gc-lab{font:700 15px var(--ui,system-ui,sans-serif);text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:#F7F3E3;stroke-width:5px;stroke-linejoin:round}',
    '.gc-lab.gc-c0{fill:#174C88;stroke:#F7F3E3}.gc-lab.gc-c1{fill:#16603D;stroke:#F7F3E3}.gc-lab.gc-c2{fill:#6E2290;stroke:#F7F3E3}.gc-lab.gc-c3{fill:#8F4700;stroke:#F7F3E3}',
    '.gc-it{font-family:"STIX Two Text","Times New Roman",serif;font-style:italic}',
    '.gc-read{font-size:15px;margin-top:6px;min-height:1.3em;line-height:1.6}.gc-read .a{color:#FFB25B;font-weight:700}.gc-read .c{color:#8FB8FF;font-weight:700}.gc-read .i{color:#7FE0AE;font-weight:700}',
    '.gc-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
    '.gc-tip{font-size:13px;color:var(--muted);margin-top:4px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the manipulative: a circle with points on it ----------------
     cfg: { mode: 'insc' (points a, b, p on the circle: arc AB, central ∠AOB, inscribed ∠APB), 'tan2' (two tangents from
            P touching at A and B, with C on the major arc), 'tan1' (a tangent at T and a point P on it),
            a, b, p, t (angles in degrees, counterclockwise from the right), apb (tan2), r, tl (tan1 lengths),
            noP (no point P: arc AB is counterclockwise from A to B), central, insc, chordAB, radP, diamBtn,
            drag: ['a', 'b', 'p', 't'], names: { a, b, p, o, t, c }, labs: { arc, central, insc, ... } ('' hides,
            null shows the live measure unless still or noRead), marks: [{ at, from, to, lab, cls }], pair: [cfg, cfg],
            still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    if (cfg.pair) {   // two figures side by side
      var box = document.createElement('div'); box.className = 'gc-pair', subs = [];
      cfg.pair.forEach(function (c) { var cc = JSON.parse(JSON.stringify(c)); if (cfg.still) cc.still = true; if (cfg.noRead) cc.noRead = true; var m = manip(cc); subs.push(m); box.appendChild(m.node); });
      return { node: box, get: function () { return subs[0].get(); }, set: function () { }, lock: function () { subs.forEach(function (m) { m.lock(); }); } };
    }
    var NS = 'http://www.w3.org/2000/svg', mode = cfg.mode || 'insc', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var W = 440, H = mode === 'tan1' ? 300 : 360, cx = W / 2, cy = H / 2, r = 135;
    var st = { a: cfg.a != null ? cfg.a : 210, b: cfg.b != null ? cfg.b : 330, p: cfg.p != null ? cfg.p : 100, t: cfg.t != null ? cfg.t : 90 };
    var nm = { a: 'A', b: 'B', p: 'P', o: 'O', t: 'T', c: 'C' }; for (var k in (cfg.names || {})) nm[k] = cfg.names[k];
    var labs = cfg.labs || {}, drag = still ? [] : (cfg.drag || []);
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var q in at) e.setAttribute(q, at[q]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'gc-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'gc-read'; read.setAttribute('aria-live', 'polite');
    if (mode === 'tan2') { var al = 90 - (cfg.apb || 60) / 2; r = (W - 80) / (1 + 1 / Math.cos(al * DEG)); r = Math.min(r, 140); cx = 30 + r + 10; }
    if (mode === 'tan1' && !drag.length) { var tl = cfg.tl || [3, 4], s = Math.min(105 / tl[0], (W - 90) / (tl[0] + tl[1])); r = tl[0] * s; cx = 45 + r; cy = 34 + r; H = Math.max(300, Math.round(cy + r + 20)); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); }
    if (mode === 'tan1' && drag.length) { r = 95; cx = W / 2; cy = H / 2; }
    function P(d, rr) { rr = rr == null ? r : rr; return [cx + rr * Math.cos(d * DEG), cy - rr * Math.sin(d * DEG)]; }
    function dirOf(V, Q) { return md(Math.atan2(-(Q[1] - V[1]), Q[0] - V[0]) / DEG); }
    function arcInfo() {   // the intercepted arc: from A to B, the way that does not pass P
      var d1 = md(st.b - st.a);
      if (cfg.noP) return { start: st.a, sweep: d1 };
      return md(st.p - st.a) < d1 ? { start: st.b, sweep: 360 - d1 } : { start: st.a, sweep: d1 };
    }
    function labelText(el, s) { String(s).split(/([xy])/).forEach(function (part) { if (!part) return; if (part === 'x' || part === 'y') el.appendChild(sv('tspan', { 'class': 'gc-it' }, part)); else el.appendChild(document.createTextNode(part)); }); }
    function wedge(V, s0, sw, rad, cls, lab, square) {
      if (square && Math.abs(sw - 90) < 0.5) {
        var u = [Math.cos(s0 * DEG), -Math.sin(s0 * DEG)], w = [Math.cos((s0 + 90) * DEG), -Math.sin((s0 + 90) * DEG)], q = 13;
        svg.appendChild(sv('path', { 'class': 'gc-sq', d: 'M' + (V[0] + u[0] * q) + ' ' + (V[1] + u[1] * q) + ' L' + (V[0] + (u[0] + w[0]) * q) + ' ' + (V[1] + (u[1] + w[1]) * q) + ' L' + (V[0] + w[0] * q) + ' ' + (V[1] + w[1] * q) }));
      } else {
        var p0 = [V[0] + rad * Math.cos(s0 * DEG), V[1] - rad * Math.sin(s0 * DEG)], p1 = [V[0] + rad * Math.cos((s0 + sw) * DEG), V[1] - rad * Math.sin((s0 + sw) * DEG)], big = sw > 180 ? 1 : 0;
        svg.appendChild(sv('path', { 'class': 'gc-w ' + cls, d: 'M' + V[0] + ' ' + V[1] + ' L' + p0[0] + ' ' + p0[1] + ' A' + rad + ' ' + rad + ' 0 ' + big + ' 0 ' + p1[0] + ' ' + p1[1] + ' Z' }));
        svg.appendChild(sv('path', { 'class': 'gc-wa ' + cls, d: 'M' + p0[0] + ' ' + p0[1] + ' A' + rad + ' ' + rad + ' 0 ' + big + ' 0 ' + p1[0] + ' ' + p1[1] }));
      }
      if (lab) { var mid = s0 + sw / 2, rr = rad + 12 + String(lab).length * 3.5, tx = sv('text', { 'class': 'gc-lab ' + cls, x: (V[0] + rr * Math.cos(mid * DEG)).toFixed(1), y: (V[1] - rr * Math.sin(mid * DEG)).toFixed(1) }); labelText(tx, lab); svg.appendChild(tx); }
    }
    function between(V, P1, P2, rad, cls, lab, square) {   // the smaller angle at V between rays to P1 and P2
      var t1 = dirOf(V, P1), t2 = dirOf(V, P2), d = md(t2 - t1);
      if (d > 180) wedge(V, t2, 360 - d, rad, cls, lab, square); else wedge(V, t1, d, rad, cls, lab, square);
    }
    function lab(key, live) { var L = labs[key]; if (L == null) return noRead ? '' : live; return L; }
    function name(Q, text, out) { var d = Math.hypot(Q[0] - cx, Q[1] - cy) || 1; svg.appendChild(sv('text', { 'class': 'gc-nm', x: Q[0] + (Q[0] - cx) / d * (out || 18), y: Q[1] + (Q[1] - cy) / d * (out || 18) }, text)); }
    function seg(A, B, cls) { svg.appendChild(sv('line', { 'class': cls, x1: A[0], y1: A[1], x2: B[0], y2: B[1] })); }
    var O = function () { return [cx, cy]; };
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(sv('circle', { 'class': 'gc-circ', cx: cx, cy: cy, r: r }));
      var desc = '', rd = '';
      if (mode === 'insc') {
        var A = P(st.a), B = P(st.b), Pp = P(st.p), ai = arcInfo(), arc = Math.round(ai.sweep), insc = arc / 2;
        var hp = P(ai.start, r), he = P(ai.start + ai.sweep, r);
        svg.appendChild(sv('path', { 'class': 'gc-arc', d: 'M' + hp[0] + ' ' + hp[1] + ' A' + r + ' ' + r + ' 0 ' + (ai.sweep > 180 ? 1 : 0) + ' 0 ' + he[0] + ' ' + he[1] }));
        var am = ai.start + ai.sweep / 2, al2 = lab('arc', arc + '°');
        if (al2) { var ap = P(am, r + 26), tx = sv('text', { 'class': 'gc-lab gc-c3', x: ap[0], y: ap[1] }); labelText(tx, al2); svg.appendChild(tx); }
        if (cfg.central) { seg(O(), A, 'gc-rad'); seg(O(), B, 'gc-rad'); wedge(O(), ai.start, ai.sweep, 30, 'gc-c0', lab('central', arc + '°')); }
        if (cfg.radP && !cfg.noP) seg(O(), Pp, 'gc-rad');
        if (cfg.chordAB) seg(A, B, 'gc-ext');
        if (!cfg.noP && cfg.insc !== false) { seg(Pp, A, 'gc-chd'); seg(Pp, B, 'gc-chd'); between(Pp, A, B, 34, 'gc-c1', lab('insc', (insc % 1 ? insc.toFixed(1) : insc) + '°'), arc === 180); }
        (cfg.marks || []).forEach(function (m) { var pp = { a: A, b: B, p: Pp, o: O() }; between(pp[m.at], pp[m.from], pp[m.to], 30, m.cls || 'gc-c2', m.lab, m.sq); });
        svg.appendChild(sv('circle', { 'class': 'gc-pt', cx: cx, cy: cy, r: 4 }));
        var oDir = P(am + 180, 18); svg.appendChild(sv('text', { 'class': 'gc-nm', x: oDir[0], y: oDir[1], style: 'font-size:15px' }, nm.o));
        [['a', A], ['b', B]].concat(cfg.noP ? [] : [['p', Pp]]).forEach(function (e) {
          if (drag.indexOf(e[0]) >= 0 && !locked) svg.appendChild(sv('circle', { 'class': 'gc-h', cx: e[1][0], cy: e[1][1], r: 10, tabindex: '0', role: 'slider', 'data-k': e[0], 'aria-label': 'Point ' + nm[e[0]] + ' on the circle. Use the arrow keys to move it around (hold Shift for ten degrees).' }));
          else svg.appendChild(sv('circle', { 'class': 'gc-pt', cx: e[1][0], cy: e[1][1], r: 5 }));
          name(e[1], nm[e[0]]);
        });
        desc = 'Circle with center ' + nm.o + ' and points ' + nm.a + ', ' + nm.b + (cfg.noP ? '' : ', ' + nm.p) + ' on it.' + (noRead ? '' : ' Arc ' + nm.a + nm.b + ' is ' + arc + ' degrees' + (cfg.noP ? '.' : '; inscribed angle ' + nm.a + nm.p + nm.b + ' is ' + insc + ' degrees.'));
        if (cfg.noP) rd = '<span class="a">arc ' + nm.a + nm.b + ' = ' + arc + '°</span> · <span class="c">central ∠' + nm.a + nm.o + nm.b + ' = ' + arc + '°</span>: a central angle equals its arc';
        else rd = '<span class="a">arc ' + nm.a + nm.b + ' = ' + arc + '°</span>' + (cfg.central ? ' · <span class="c">∠' + nm.a + nm.o + nm.b + ' = ' + arc + '°</span>' : '') + ' · <span class="i">∠' + nm.a + nm.p + nm.b + ' = ' + insc + '°</span>, half the arc' + (arc === 180 ? ' · ' + nm.a + nm.b + ' is a diameter, so ∠' + nm.a + nm.p + nm.b + ' is a right angle' : '') + (cfg.radP ? '<br>' + nm.o + nm.a + ' = ' + nm.o + nm.b + ' = ' + nm.o + nm.p + ': all radii are equal' : '');
      } else if (mode === 'tan2') {
        var apb = cfg.apb || 60, alp = 90 - apb / 2, Ta = P(alp), Tb = P(-alp), Pe = [cx + r / Math.cos(alp * DEG), cy], Cc = P(180);
        seg(Pe, Ta, 'gc-tan'); seg(Pe, Tb, 'gc-tan'); seg(O(), Ta, 'gc-rad'); seg(O(), Tb, 'gc-rad');
        seg(Cc, Ta, 'gc-chd'); seg(Cc, Tb, 'gc-chd');
        between(Ta, O(), Pe, 14, 'gc-c2', '', true); between(Tb, O(), Pe, 14, 'gc-c2', '', true);
        between(Pe, Ta, Tb, 36, 'gc-c3', labs.p || ''); between(O(), Ta, Tb, 26, 'gc-c0', labs.o || ''); between(Cc, Ta, Tb, 40, 'gc-c1', labs.c || '');
        [[Ta, nm.a], [Tb, nm.b], [Cc, nm.c]].forEach(function (e) { svg.appendChild(sv('circle', { 'class': 'gc-pt', cx: e[0][0], cy: e[0][1], r: 5 })); name(e[0], e[1]); });
        svg.appendChild(sv('circle', { 'class': 'gc-pt', cx: Pe[0], cy: Pe[1], r: 5 })); svg.appendChild(sv('text', { 'class': 'gc-nm', x: Math.min(W - 12, Pe[0] + 14), y: Pe[1] }, nm.p));
        svg.appendChild(sv('circle', { 'class': 'gc-pt', cx: cx, cy: cy, r: 4 })); svg.appendChild(sv('text', { 'class': 'gc-nm', x: cx - 16, y: cy + 2, style: 'font-size:15px' }, nm.o));
        desc = 'Circle with center ' + nm.o + '. Tangents from ' + nm.p + ' touch the circle at ' + nm.a + ' and ' + nm.b + '; radii ' + nm.o + nm.a + ' and ' + nm.o + nm.b + ' meet them at right angles. ' + nm.c + ' is on the far side of the circle.';
      } else {   // tan1
        var T = P(st.t), u = [Math.cos((st.t - 90) * DEG), -Math.sin((st.t - 90) * DEG)], plen = drag.length ? 150 : (cfg.tl ? cfg.tl[1] / cfg.tl[0] * r : 150);
        var Pq = [T[0] + u[0] * plen, T[1] + u[1] * plen];
        if (drag.length) seg([T[0] - u[0] * 170, T[1] - u[1] * 170], [T[0] + u[0] * 170, T[1] + u[1] * 170], 'gc-tan'); else seg(T, Pq, 'gc-tan');
        seg(O(), T, 'gc-rad'); if (!drag.length) seg(O(), Pq, 'gc-ext');
        between(T, O(), Pq, 14, 'gc-c2', '', true);
        var mid = function (A2, B2, off) { return [(A2[0] + B2[0]) / 2 + off[0], (A2[1] + B2[1]) / 2 + off[1]]; };
        if (labs.r) { var m1 = mid(O(), T, [-16, 0]); var t1 = sv('text', { 'class': 'gc-lab gc-c0', x: m1[0], y: m1[1], 'text-anchor': 'end' }); labelText(t1, labs.r); svg.appendChild(t1); }
        if (labs.t) { var m2 = mid(T, Pq, [0, -16]); var t2 = sv('text', { 'class': 'gc-lab gc-c2', x: m2[0], y: m2[1] }); labelText(t2, labs.t); svg.appendChild(t2); }
        if (labs.op) { var m3 = mid(O(), Pq, [14, 16]); var t3 = sv('text', { 'class': 'gc-lab gc-c3', x: m3[0], y: m3[1] }); labelText(t3, labs.op); svg.appendChild(t3); }
        svg.appendChild(sv('circle', { 'class': 'gc-pt', cx: cx, cy: cy, r: 4 })); name([cx, cy + 0.001], '', 0);
        svg.appendChild(sv('text', { 'class': 'gc-nm', x: cx - 14, y: cy + 14, style: 'font-size:15px' }, nm.o));
        if (drag.length && !locked) svg.appendChild(sv('circle', { 'class': 'gc-h', cx: T[0], cy: T[1], r: 10, tabindex: '0', role: 'slider', 'data-k': 't', 'aria-label': 'Point ' + nm.t + ' where the tangent touches. Use the arrow keys to move it.' }));
        else svg.appendChild(sv('circle', { 'class': 'gc-pt', cx: T[0], cy: T[1], r: 5 }));
        name(T, nm.t);
        if (!drag.length) { svg.appendChild(sv('circle', { 'class': 'gc-pt', cx: Pq[0], cy: Pq[1], r: 5 })); svg.appendChild(sv('text', { 'class': 'gc-nm', x: Pq[0] + 4, y: Pq[1] - 16 }, nm.p)); }
        desc = 'Circle with center ' + nm.o + '. A tangent line touches it at ' + nm.t + ', at a right angle to radius ' + nm.o + nm.t + '.';
        rd = 'The tangent at ' + nm.t + ' meets radius ' + nm.o + nm.t + ' at <span class="i">90°</span>, wherever ' + nm.t + ' is.';
      }
      svg.setAttribute('aria-label', desc);
      read.innerHTML = noRead ? '' : rd;
    }
    function set(o) { if (locked) return; for (var q in o) st[q] = md(o[q]); fix(); draw(); }
    function fix() {   // keep the points apart, and P off the endpoints
      if (mode !== 'insc') return;
      if (Math.abs(md(st.b - st.a + 180) - 180) < 20) st.b = md(st.a + (md(st.b - st.a) < 180 ? 20 : -20));
      if (!cfg.noP) ['a', 'b'].forEach(function (q) { if (Math.abs(md(st.p - st[q] + 180) - 180) < 10) st.p = md(st[q] + (md(st.p - st[q]) < 180 ? 10 : -10)); });
    }
    var dk = null;
    svg.addEventListener('pointerdown', function (e) { if (locked || !e.target.getAttribute || !e.target.getAttribute('data-k')) return; dk = e.target.getAttribute('data-k'); try { svg.setPointerCapture(e.pointerId); } catch (er) { } e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) { if (!dk) return; var bb = svg.getBoundingClientRect(), sc = W / bb.width, x = (e.clientX - bb.left) * sc - cx, y = cy - (e.clientY - bb.top) * sc, o = {}; o[dk] = Math.round(Math.atan2(y, x) / DEG); set(o); });
    svg.addEventListener('pointerup', function () { dk = null; });
    svg.addEventListener('keydown', function (e) {
      var q = e.target.getAttribute && e.target.getAttribute('data-k'); if (!q || locked) return;
      var d = { ArrowLeft: 1, ArrowUp: 1, ArrowRight: -1, ArrowDown: -1 }[e.key]; if (!d) return;
      e.preventDefault(); var o = {}; o[q] = st[q] + d * (e.shiftKey ? 10 : 1); set(o);
      setTimeout(function () { var h = svg.querySelector('.gc-h[data-k=' + q + ']'); if (h) h.focus(); }, 0);
    });
    var btns = null, node = document.createElement('div'); node.className = 'gc-manip'; node.appendChild(svg); node.appendChild(read);
    if (cfg.diamBtn && !still) {
      btns = document.createElement('div'); btns.className = 'gc-btns';
      var bd = document.createElement('button'); bd.type = 'button'; bd.className = 'btn small'; bd.textContent = '⌀ Make AB a diameter';
      bd.onclick = function () { set({ b: st.a + 180, p: md(st.a + 180 + 90) === md(st.p) ? st.p : st.a + 90 + (md(st.p - st.a) > 180 ? 180 : 0) }); }; btns.appendChild(bd); node.appendChild(btns);
    }
    if (drag.length) { var tip = document.createElement('div'); tip.className = 'gc-tip'; tip.textContent = 'Drag a yellow point around the circle (or tab to it and use the arrow keys).'; node.appendChild(tip); }
    fix(); draw();
    function info() { var ai = arcInfo(); return { a: st.a, b: st.b, p: st.p, t: st.t, arc: Math.round(ai.sweep), insc: Math.round(ai.sweep) / 2 }; }
    return { node: node, get: info, set: set, lock: function () { locked = true; if (btns) btns.firstChild.disabled = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): an inscribed angle and the central angle on the same arc. level 2 (Developed): an inscribed
     angle from its arc or central angle, then a triangle inscribed in a semicircle. level 3 (Deep, stretch): tangent
     and radius right angles in two-tangent or Pythagorean problems. */
  function placeArc(R, arc) { var m = R.pick([270, 250, 290, 235, 305]), p = m + 180 + R.i(-35, 35); return { a: m - arc / 2, b: m + arc / 2, p: p }; }
  function measInsc(c) { return angAt(on(c.p), on(c.a), on(c.b)); }
  function inscDecide(key, given) {
    return { kind: 'decide', key: key, type: 'mc', q: given === 'central' ? 'The central angle and the inscribed angle stand on the same arc. How are they related?' : 'How is an inscribed angle related to the arc it intercepts?',
      choices: given === 'central' ? ['The inscribed angle is half the central angle', 'They are equal', 'The inscribed angle is double the central angle'] : ['It is half the arc', 'It equals the arc', 'It is double the arc'], ans: 0,
      trap: [{ choice: 1, say: given === 'central' ? 'Only the central angle equals the arc. The inscribed angle, out on the circle, is half of it.' : 'That is the central angle. An inscribed angle (vertex on the circle) is half the arc.' }, { choice: 2, say: 'The vertex on the circle is farther from the arc, so the angle is smaller: half, not double.' }],
      hint: 'Drag P in the notes picture in your head: the angle at the circle is always the smaller one.', why: 'Inscribed angle = half its intercepted arc (and half the central angle on the same arc).' };
  }
  function gen(level, R) {
    if (level === 1) {
      var byArc = R.f() < 0.6, x = R.i(20, 85), arc = 2 * x, c = placeArc(R, arc);
      var labsL = byArc ? { arc: arc + '°', insc: '?', central: '' } : { arc: '', insc: x + '°', central: '' };
      var stp;
      if (byArc) stp = [
        inscDecide('insc-rule'),
        { kind: 'do', type: 'num', final: 1, lab: '∠APB =', unit: '°', q: 'Arc AB is ' + arc + '°. ∠APB = ?', ans: [x], hint: 'Half of ' + arc + '.', why: eq('∠APB = ' + arc + ' ÷ 2') + eq('∠APB = ' + x + '°'), trap: [{ v: [arc], say: 'That is the arc itself. An inscribed angle is half its arc.' }, { v: [2 * arc], say: 'Halve the arc; do not double it.' }] },
        { kind: 'decide', key: 'central-rule', type: 'mc', q: 'How is the central angle ∠AOB related to arc AB?', choices: ['It equals the arc', 'It is half the arc', 'It is double the arc'], ans: 0, trap: [{ choice: 1, say: 'Half the arc is the inscribed angle. A central angle, at the center, equals its arc.' }, { choice: 2, say: 'Arc degrees are measured by the central angle: they are equal.' }], hint: 'An arc\'s measure is defined by the angle at the center.', why: 'Central angle = its arc.' },
        { kind: 'do', type: 'num', final: 1, lab: '∠AOB =', unit: '°', q: '∠AOB = ?', ans: [arc], hint: 'Same as the arc.', why: eq('∠AOB = ' + arc + '°') + 'Check: ∠APB = ' + x + '° is half of ' + arc + '° ✓', trap: { v: [x], say: 'Half the arc is the inscribed angle, not the central angle.' } }
      ];
      else stp = [
        inscDecide('insc-rule'),
        { kind: 'do', type: 'num', final: 1, lab: 'Arc AB =', unit: '°', q: '∠APB is ' + x + '°. Arc AB = ?', ans: [arc], hint: 'The angle is half the arc, so the arc is double the angle.', why: eq('arc AB = 2 × ' + x) + eq('arc AB = ' + arc + '°'), trap: [{ v: [x], say: 'The arc is not equal to the inscribed angle: it is double.' }, { v: [x / 2], say: 'The angle is half the arc, so work backwards: double it.' }] },
        { kind: 'decide', key: 'central-rule', type: 'mc', q: 'How is the central angle ∠AOB related to arc AB?', choices: ['It equals the arc', 'It is half the arc', 'It is double the arc'], ans: 0, trap: [{ choice: 1, say: 'Half the arc is the inscribed angle. A central angle equals its arc.' }, { choice: 2, say: 'Arc degrees are measured by the central angle: they are equal.' }], hint: 'An arc\'s measure is defined by the angle at the center.', why: 'Central angle = its arc.' },
        { kind: 'do', type: 'num', final: 1, lab: '∠AOB =', unit: '°', q: '∠AOB = ?', ans: [arc], hint: 'Same as the arc.', why: eq('∠AOB = ' + arc + '°') + 'It is double the inscribed angle ∠APB ✓', trap: { v: [x], say: 'That is the inscribed angle. The central angle is double it.' } }
      ];
      return {
        q: byArc ? 'Points A, B and P are on circle O, and arc AB (not containing P) measures <b>' + arc + '°</b>. Find the inscribed angle ∠APB and the central angle ∠AOB.' : 'Points A, B and P are on circle O, and the inscribed angle <b>∠APB = ' + x + '°</b>. Find the measure of arc AB and the central angle ∠AOB.',
        fig: { manip: { a: c.a, b: c.b, p: c.p, central: true, labs: labsL, noRead: true } }, steps: stp,
        verify: function () { var ai = md(c.b - c.a); return near(measInsc(c), x) && near(angAt([0, 0], on(c.a), on(c.b)), Math.min(ai, 360 - ai)) && near(Math.min(ai, 360 - ai), arc); }
      };
    }
    if (level === 2) {
      var byC = R.f() < 0.4, x2 = R.i(15, 85), arc2 = 2 * x2, c2 = placeArc(R, arc2), g;
      do { g = R.i(20, 70); } while (g === 45 || Math.abs(g - x2) < 3);
      var semi = { a: 180, b: 0, p: 2 * g };
      return {
        q: 'Left: ' + (byC ? 'the central angle <b>∠AOB = ' + arc2 + '°</b>' : 'arc AB (not containing P) measures <b>' + arc2 + '°</b>') + '. Find the inscribed angle ∠APB. Right: <b>AB is a diameter</b> of circle O, C is on the circle and <b>∠CAB = ' + g + '°</b>. Find ∠ACB and ∠ABC.',
        fig: { manip: { pair: [{ a: c2.a, b: c2.b, p: c2.p, central: true, labs: byC ? { arc: '', central: arc2 + '°', insc: '?' } : { arc: arc2 + '°', central: '', insc: '?' } },
          { a: 180, b: 0, p: 2 * g, names: { a: 'A', b: 'B', p: 'C' }, chordAB: true, labs: { arc: '', insc: '?' }, marks: [{ at: 'a', from: 'p', to: 'b', lab: g + '°', cls: 'gc-c2' }] }], noRead: true } },
        steps: [
          inscDecide(byC ? 'central-insc' : 'insc-rule', byC ? 'central' : 'arc'),
          { kind: 'do', type: 'num', final: 1, lab: '∠APB =', unit: '°', q: '∠APB = ?', ans: [x2], hint: 'Half of ' + arc2 + '.', why: eq('∠APB = ' + arc2 + ' ÷ 2') + eq('∠APB = ' + x2 + '°'), trap: [{ v: [arc2], say: byC ? 'Only the central angle equals the arc. The inscribed angle is half of it.' : 'An inscribed angle is half its arc, not equal to it.' }, { v: [2 * arc2], say: 'Halve; do not double.' }] },
          { kind: 'decide', key: 'semicircle', type: 'mc', q: 'What do you know about ∠ACB?', choices: ['It intercepts a semicircle, 180°, so it is half of 180°', 'It equals arc AB, 180°', 'It equals ∠CAB'], ans: 0,
            trap: [{ choice: 1, say: 'An angle with its vertex on the circle is half its arc, not equal to it.' }, { choice: 2, say: 'Nothing makes those two angles equal. Look at the arc ∠ACB stands on.' }], hint: 'AB is a diameter. What arc does ∠ACB stand on?', why: 'An angle inscribed in a semicircle is half of 180°: a right angle.' },
          { kind: 'do', type: 'num', final: 1, lab: '∠ACB =', unit: '°', q: '∠ACB = ?', ans: [90], hint: 'Half of 180.', why: eq('∠ACB = 180 ÷ 2') + eq('∠ACB = 90°'), trap: { v: [180], say: 'That is the arc. The inscribed angle is half of it.' } },
          { kind: 'decide', key: 'tri-sum', type: 'mc', q: 'How do you find ∠ABC?', choices: ['The angles of △ABC add up to 180°', 'It is equal to ∠CAB', 'It is half of ∠CAB'], ans: 0,
            trap: [{ choice: 1, say: '△ABC is not isosceles here: CA and CB are chords, not radii.' }, { choice: 2, say: 'There is no halving here: use the angle sum of the triangle.' }], hint: 'You know two of the three angles of △ABC.', why: 'Angle sum of a triangle: 180°.' },
          { kind: 'do', type: 'num', final: 1, lab: '∠ABC =', unit: '°', q: '∠ABC = ?', ans: [90 - g], hint: '180 − 90 − ' + g + '.', why: eq('∠ABC = 180 − 90 − ' + g) + eq('∠ABC = ' + (90 - g) + '°'), trap: [{ v: [180 - g], say: 'Subtract the right angle too: 180 − 90 − ' + g + '.' }, { v: [g], say: 'The two acute angles are not equal: they add up to 90°.' }] }
        ],
        verify: function () { return near(measInsc(c2), x2) && near(angAt(on(semi.p), on(semi.a), on(semi.b)), 90) && near(angAt(on(semi.b), on(semi.a), on(semi.p)), 90 - g) && near(angAt(on(semi.a), on(semi.p), on(semi.b)), g); }
      };
    }
    // level 3: tangents
    if (R.f() < 0.55) {
      var apb = 2 * R.i(20, 50), aob = 180 - apb, acb = aob / 2;
      return {
        q: 'PA and PB are tangent to circle O at A and B, and <b>∠APB = ' + apb + '°</b>. C is a point on the circle, on the far side from P. Find ∠AOB and ∠ACB.',
        fig: { manip: { mode: 'tan2', apb: apb, labs: { p: apb + '°', o: '?', c: '?' }, noRead: true } },
        steps: [
          { kind: 'decide', key: 'tan-perp', type: 'mc', q: 'What do you know about the angle between tangent PA and radius OA?', choices: ['It is 90°: a tangent is perpendicular to the radius at the point where it touches', 'It is equal to ∠APB', 'You can\'t tell without measuring'], ans: 0,
            trap: [{ choice: 1, say: 'There is no reason for those to match. Think about the tangent and the radius at A.' }, { choice: 2, say: 'You can tell: a tangent always meets the radius at the point of contact at a right angle.' }], hint: 'The radius to the point where a tangent touches...', why: 'Tangent ⟂ radius, so ∠OAP = ∠OBP = 90°.' },
          { kind: 'do', type: 'num', lab: '∠OAP + ∠OBP =', unit: '°', q: '∠OAP + ∠OBP = ?', ans: [180], hint: 'Two right angles.', why: eq('∠OAP + ∠OBP = 90 + 90') + eq('∠OAP + ∠OBP = 180°') },
          { kind: 'decide', key: 'quad-sum', type: 'mc', q: 'OAPB is a quadrilateral. How do you find ∠AOB?', choices: ['Its angles add to 360°, so subtract the other three from 360', 'Its angles add to 180°', '∠AOB equals ∠APB'], ans: 0,
            trap: [{ choice: 1, say: '180° is for a triangle. A quadrilateral\'s angles add to 360°.' }, { choice: 2, say: 'They are not equal: together they make 180° here.' }], hint: 'A quadrilateral splits into two triangles.', why: 'The angles of a quadrilateral add to 360°.' },
          { kind: 'do', type: 'num', final: 1, lab: '∠AOB =', unit: '°', q: '∠AOB = ?', ans: [aob], hint: '360 − 90 − 90 − ' + apb + '.', why: eq('∠AOB = 360 − 90 − 90 − ' + apb) + eq('∠AOB = ' + aob + '°'), trap: [{ v: [apb], say: '∠AOB is not equal to ∠APB. Use the 360° angle sum.' }, { v: [360 - 90 - apb, 180 - apb / 2].filter(function (z) { return z !== aob; }), say: 'There are two right angles in OAPB: subtract both.' }] },
          { kind: 'decide', key: 'insc-rule3', type: 'mc', q: '∠ACB and the central angle ∠AOB stand on the same arc AB. So ∠ACB is…', choices: ['Half of ∠AOB', 'Equal to ∠AOB', 'Double ∠AOB'], ans: 0, trap: [{ choice: 1, say: 'Only the central angle equals the arc. ∠ACB has its vertex on the circle: half.' }, { choice: 2, say: 'The angle at the circle is the smaller one: half.' }], hint: 'Inscribed angle vs central angle on the same arc.', why: 'Inscribed angle = half the central angle on the same arc.' },
          { kind: 'do', type: 'num', final: 1, lab: '∠ACB =', unit: '°', q: '∠ACB = ?', ans: [acb], hint: 'Half of ' + aob + '.', why: eq('∠ACB = ' + aob + ' ÷ 2') + eq('∠ACB = ' + acb + '°'), trap: [{ v: [aob], say: 'That is the central angle. ∠ACB is half of it.' }, { v: [apb / 2], say: 'Halve the central angle ∠AOB, not ∠APB.' }] }
        ],
        verify: function () {
          var al = (90 - apb / 2) * DEG, A = [Math.cos(al), Math.sin(al)], B = [Math.cos(al), -Math.sin(al)], Pp = [1 / Math.cos(al), 0], C = [-1, 0];
          return near(angAt(Pp, A, B), apb) && near(angAt([0, 0], A, B), aob) && near(angAt(C, A, B), acb) && near(angAt(A, [0, 0], Pp), 90);
        }
      };
    }
    var tri = R.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15], [7, 24, 25]]), swap = R.f() < 0.4 && tri[0] !== 7 && tri[0] !== 5 && tri[0] !== 8;
    var rr = swap ? tri[1] : tri[0], tt = swap ? tri[0] : tri[1], op = tri[2], u = R.pick(['cm', 'm', 'in.']);
    return {
      q: 'PT is tangent to circle O at T. The radius is <b>' + rr + ' ' + u + '</b> and <b>PT = ' + tt + ' ' + u + '</b>. Find OP, then how far P is from the nearest point of the circle.',
      fig: { manip: { mode: 'tan1', tl: [rr, tt], labs: { r: rr + ' ' + u, t: tt + ' ' + u, op: '?' }, noRead: true } },
      steps: [
        { kind: 'decide', key: 'tan-perp', type: 'mc', q: 'What kind of triangle is △OTP?', choices: ['A right triangle: the tangent is perpendicular to radius OT', 'Isosceles: OT = TP', 'You can\'t tell without measuring'], ans: 0,
          trap: [{ choice: 1, say: 'OT and TP have different lengths here. Look at the angle at T instead.' }, { choice: 2, say: 'You can tell: a tangent always meets the radius at the point of contact at a right angle.' }], hint: 'What angle does a tangent make with the radius where it touches?', why: 'Tangent ⟂ radius, so ∠OTP = 90° and △OTP is a right triangle with hypotenuse OP.' },
        { kind: 'do', type: 'num', lab: '∠OTP =', unit: '°', q: '∠OTP = ?', ans: [90], hint: 'Tangent and radius.', why: eq('∠OTP = 90°'), trap: { v: [45, 180], say: 'A tangent and the radius to its point of contact are perpendicular.' } },
        { kind: 'decide', key: 'pyth', type: 'mc', q: 'How do you find the hypotenuse OP?', choices: ['OP² = OT² + PT²', 'OP = OT + PT', 'OP² = PT² − OT²'], ans: 0,
          trap: [{ choice: 1, say: 'Adding the legs is too long: a straight path is shorter than going around the corner.' }, { choice: 2, say: 'OP is the hypotenuse, so it is the longest side: add the squares.' }], hint: 'Right triangle: the Pythagorean theorem.', why: 'Pythagorean theorem with legs OT and PT.' },
        { kind: 'do', type: 'num', final: 1, lab: 'OP =', unit: u, q: 'OP = ?', ans: [op], hint: rr + '² + ' + tt + '² = ' + (rr * rr + tt * tt) + '. Take the square root.', why: eq('OP² = ' + rr + '² + ' + tt + '²') + eq('OP² = ' + (rr * rr + tt * tt)) + eq('OP = ' + op + ' ' + u), trap: { v: [rr + tt], say: 'Square the legs, add, then take the square root. Adding the legs is too long.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'Distance =', unit: u, q: 'The nearest point of the circle to P is on segment OP. How far is it from P?', ans: [op - rr], hint: 'From O to the circle is one radius.', why: eq('distance = ' + op + ' − ' + rr) + eq('distance = ' + (op - rr) + ' ' + u) + 'OP minus the radius.', trap: [{ v: [op], say: 'Part of OP is inside the circle: subtract the radius.' }, { v: [op - tt], say: 'Subtract the radius, not the tangent length.' }] }
      ],
      verify: function () { return near(Math.hypot(rr, tt), op) && rr * rr + tt * tt === op * op && op - rr > 0; }
    };
  }

  SK[ID] = {
    id: ID, area: 'G', name: 'Circle angles', full: 'Inscribed angles, radii and chords',
    manip: manip, gen: gen,
    hook: {
      q: 'Three players stand on the edge of a round pond at P, and two flags stand at A and B on the edge too. The flags make a 100° arc. What angle does a player at P see between the flags?',
      fig: { manip: { a: 220, b: 320, p: 95, labs: { arc: '100°', insc: '?' }, noRead: true } },
      choices: ['100°', '50°', '200°'], ans: 1,
      after: '50°: from the edge of a circle, an angle is <b>half</b> the arc it looks across. From the center it would be the full 100°. Here is why, with radii, chords and tangents.'
    },
    notes: [
      { text: 'A <b>central angle</b> has its vertex at the center O, and it measures the same as its arc. Drag B until arc AB is <b>100°</b>.',
        manip: { a: 200, b: 260, noP: true, central: true, drag: ['b'] },
        blank: { type: 'manip', check: function (s) { return s.arc === 100; }, ans: '100°', fill: function (m) { m.set({ b: 300 }); }, no: 'Move B around until the readout says arc AB = 100°.' },
        keep: '<b>Central angle</b> (vertex at the center) = its arc. ∠AOB = arc AB.' },
      { text: 'Every <b>radius</b> of a circle has the same length. If OA = 7 cm, how long is OB?',
        blank: { type: 'type', text: 'OB = {{0}} cm', ans: [7], no: 'OA and OB are both radii.' },
        keep: 'All radii are equal: OA = OB = OP. A <b>chord</b> joins two points on the circle; a <b>diameter</b> is a chord through O.' },
      { text: 'An <b>inscribed angle</b> has its vertex on the circle and chords for sides. Drag P around the circle (staying off arc AB) and watch ∠APB.',
        manip: { a: 220, b: 320, p: 70, central: true, drag: ['p', 'b'] },
        blank: { type: 'choose', choices: ['∠APB stays the same: half of arc AB', '∠APB gets bigger as P gets closer to A', '∠APB equals arc AB'], ans: 0, no: 'Watch the green angle as P moves: it does not change while P stays off arc AB.' },
        keep: '<b>Inscribed angle</b> (vertex on the circle) = <b>half</b> its intercepted arc, wherever the vertex is.' },
      { text: 'Arc AB is 100°. Find the inscribed angle ∠APB.',
        blank: { type: 'type', text: '∠APB = 100 ÷ 2 = {{0}}°', ans: [50], no: 'Half of the arc.' },
        keep: 'Arc 100° → inscribed angle {{0}}°.' },
      { text: 'Kim says an inscribed angle that intercepts a 70° arc measures 70°. True or false?',
        blank: { type: 'choose', choices: ['True', 'False: it is half the arc, 35°'], ans: 1, no: 'Only a central angle equals its arc.' },
        keep: 'Trap: an inscribed angle does not equal the arc. 70° arc → 35°.' },
      { text: 'A central angle ∠AOB stands on a 120° arc. What is ∠AOB?',
        blank: { type: 'choose', choices: ['120°', '60°', '240°'], ans: 0, no: 'The vertex is at the center: the central angle equals the arc. Halving is for inscribed angles.' },
        keep: 'Trap: a central angle is not half the arc. It equals the arc: 120°.' },
      { text: 'Press <b>⌀ Make AB a diameter</b>. Arc AB is now a semicircle, 180°.',
        manip: { a: 200, b: 320, p: 80, drag: ['p'], diamBtn: true },
        blank: { type: 'manip', check: function (s) { return s.arc === 180; }, ans: 'a diameter', fill: function (m) { m.set({ b: 20, p: 110 }); }, no: 'Press the ⌀ button so AB goes through the center.' },
        keep: 'An angle inscribed in a <b>semicircle</b> is half of 180° = 90°.' },
      { text: 'AB is a diameter and C is on the circle, so ∠ACB = 90°. If ∠CAB = 35°, find ∠ABC.',
        blank: { type: 'type', text: '∠ABC = 180 − 90 − 35 = {{0}}°', ans: [55], no: 'The three angles of △ABC add to 180°.' },
        keep: 'In a semicircle: ∠ACB = 90°, so the other two angles add to 90°. 35° and {{0}}°.' },
      { text: 'A <b>tangent</b> touches the circle at exactly one point T. Drag T around: what angle does the tangent make with radius OT?',
        manip: { mode: 'tan1', t: 70, drag: ['t'] },
        blank: { type: 'choose', choices: ['Always 90°', 'It depends where T is', 'Always 45°'], ans: 0, no: 'Watch the little square at T: it stays a right angle.' },
        keep: 'A tangent is <b>perpendicular</b> to the radius at the point of contact: ∠OTP = 90°.' }
    ],
    example: {
      q: '<b>AB is a diameter</b> of circle O, and C is on the circle with arc BC = <b>64°</b>. Find ∠BAC, ∠ACB and ∠ABC.',
      fig: { manip: { a: 0, b: 64, p: 180, names: { a: 'B', b: 'C', p: 'A' }, chordAB: true, labs: { arc: '64°', insc: '?' }, noRead: true } },
      steps: [
        { type: 'mc', q: '∠BAC is an inscribed angle that intercepts arc BC. So ∠BAC is…', choices: ['half of arc BC', 'equal to arc BC', 'double arc BC'], ans: 0 },
        { type: 'num', lab: '∠BAC =', unit: '°', q: '∠BAC = ?', ans: [32] },
        { type: 'mc', q: '∠ACB stands on the diameter AB. So ∠ACB is…', choices: ['90°', '180°', '64°'], ans: 0 },
        { type: 'num', lab: '∠ABC =', unit: '°', q: '∠ABC = ?', ans: [58] }
      ],
      whys: ['Vertex on the circle: an inscribed angle is half its arc.', '', 'It is inscribed in a semicircle: half of 180°.', '']
    },
    summaryTitle: 'Inscribed angles, radii and chords'
  };
  (function () {
    var w = SK[ID].example.whys;
    w[1] = eq('∠BAC = 64 ÷ 2') + eq('∠BAC = 32°');
    w[3] = eq('∠ABC = 180 − 90 − 32') + eq('∠ABC = 58°') + 'The angles of △ABC add to 180°.';
  })();
})();
