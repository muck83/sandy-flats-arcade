/* Skill: Right-triangle trigonometry (g-trig).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a right-triangle manipulative (drag the
   top corner to change the angle θ, slide the scale to grow or shrink the triangle; the sides are named opposite,
   adjacent and hypotenuse from θ, and the ratios opp/hyp, adj/hyp and opp/adj stay the same at every scale), guided
   practice in decide / do steps, then On your own. Colours: opposite orange, adjacent blue, hypotenuse purple,
   everywhere. No calculator needed: problems use Pythagorean triples, or give the trig value as a decimal.
   Problems are generated fresh each time; every answer is computed and then checked a second, independent way
   (against Math.sin / Math.cos / Math.tan of the real angle, or the Pythagorean theorem). */
(function () {
  'use strict';
  var ID = 'g-trig';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {};
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var TH = v('θ');
  var eq = function (h) { return window.SFA_ENGINE && window.SFA_ENGINE.eq ? window.SFA_ENGINE.eq(h) : '<div class="eqln">' + h + '</div>'; };
  var F = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var SQ = '<sup>2</sup>';
  var RAD = Math.PI / 180;
  var O = function (s) { return '<b class="gtr-o">' + s + '</b>'; }, A = function (s) { return '<b class="gtr-a">' + s + '</b>'; }, Hy = function (s) { return '<b class="gtr-h">' + s + '</b>'; };
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  function nt(n) {   // a number as text: whole, a short decimal, or a stacked fraction
    if (Math.abs(n - Math.round(n)) < 1e-9) return String(Math.round(n));
    if (Math.abs(n * 100 - Math.round(n * 100)) < 1e-9) return String(+n.toFixed(2));
    for (var d = 2; d <= 60; d++) if (Math.abs(n * d - Math.round(n * d)) < 1e-9) { var u = Math.round(n * d), g = gcd(u, d); return F(u / g, d / g); }
    return String(+n.toFixed(3));
  }
  function r2(x) { return Math.round(x * 100) / 100; }
  function d3(x) { return String(+x.toFixed(3)); }
  function rw(name, p, q) { var a = F(p, q), b = nt(p / q); return eq(name + ' = ' + a) + (b !== a ? eq(name + ' = ' + b) : ''); }

  var CSS = [
    '.gtr-manip{margin:10px 0;max-width:520px;background:var(--paper,#FBF8EE);color:#1B1A22;border-radius:12px;padding:8px}',
    '.gtr-svg{width:100%;height:auto;display:block;touch-action:none;-webkit-user-select:none;user-select:none}',
    '.gtr-tri{fill:rgba(107,51,184,.06);stroke:none}',
    '.gtr-e{stroke-width:4;stroke-linecap:round}.gtr-e.o{stroke:#C2410C}.gtr-e.a{stroke:#1F5FA8}.gtr-e.h{stroke:#6B33B8}.gtr-e.n{stroke:#1B1A22;stroke-width:2.6}',
    '.gtr-sqm,.gtr-arc{fill:none;stroke:#1B1A22;stroke-width:1.8}',
    '.gtr-t{font:700 15px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px;stroke-linejoin:round}',
    '.gtr-t.o{fill:#9A3412}.gtr-t.a{fill:#174C88}.gtr-t.h{fill:#5A2A9C}',
    '.gtr-it{font-family:"STIX Two Text","Times New Roman",serif;font-style:italic;font-weight:600;font-size:18px}',
    '.gtr-vx{font:italic 600 18px "STIX Two Text","Times New Roman",serif;fill:#1B1A22;text-anchor:middle;dominant-baseline:central}',
    '.gtr-hd{fill:#FFC94A;stroke:#1B1A22;stroke-width:2.5;cursor:grab}.gtr-hd:focus{outline:none;stroke:#C2392B;stroke-width:4}',
    '.gtr-read{font-size:15px;margin:6px 4px 2px;min-height:4.4em;line-height:1.9;color:#1B1A22}.gtr-read .frac{font-size:14px}',
    '.gtr-o{color:#9A3412}.gtr-a{color:#174C88}.gtr-h{color:#5A2A9C}',
    '.gtr-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:6px 4px;min-height:38px;font:600 14px var(--ui,sans-serif)}',
    '.gtr-ctl input[type=range]{width:180px;accent-color:#6B33B8}',
    '.gtr-b{font:600 14px var(--ui,sans-serif);padding:6px 12px;border-radius:10px;border:2px solid #CFC6B2;background:#fff;color:#1B1A22;cursor:pointer}',
    '.gtr-b[aria-pressed=true]{background:#FFF4D6;border-color:#E0A91F}.gtr-b:disabled{opacity:.55;cursor:default}.gtr-b:focus-visible{outline:3px solid #1F5FA8;outline-offset:2px}',
    '.gtr-tip{font-size:13px;color:#5A5468;margin:2px 4px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the manipulative: a right triangle, sides named from the angle θ ----------------
     The right angle is at the bottom right. The bottom-left angle is "ang" degrees.
     cfg: { drag (drag the top corner: ang from 10° to 80°), scale (a slider: hypotenuse 3 to 10), ang, hyp,
            a, b (a fixed shape: vertical leg a, horizontal leg b), at: 'L' (θ marked at the bottom-left corner, default)
            or 'T' (at the top corner), swap (a button to mark the other acute angle), roles (name and colour the sides
            opposite / adjacent / hypotenuse from θ), angLab (the label in the marked angle, default θ; '*A*' italic),
            ang2 (a label for the other acute angle), verts (letter the corners: A at θ, B, C at the right angle),
            labs { v, h, d } (vertical, horizontal, slanted side labels), trig (readout uses sin / cos / tan),
            still / noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var drag = !!cfg.drag && !still, slide = !!cfg.scale && !still, free = drag || slide;
    var st = { ang: cfg.ang || 37, hyp: cfg.hyp || 5, at: cfg.at || 'L' };
    if (!free && cfg.a && cfg.b) { st.ang = Math.atan2(cfg.a, cfg.b) / RAD; st.hyp = Math.hypot(cfg.a, cfg.b); }
    var W = 480, H = 300, labs = cfg.labs || {}, roles = !!cfg.roles;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'gtr-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'gtr-read'; read.setAttribute('aria-live', 'polite');
    function T(x, y, s, cls, anchor) {
      var t = sv('text', { 'class': 'gtr-t ' + (cls || ''), x: x.toFixed(1), y: y.toFixed(1) }); if (anchor) t.style.textAnchor = anchor;
      String(s).split(/\*([^*]+)\*/).forEach(function (p, i) { if (!p) return; if (i % 2) t.appendChild(sv('tspan', { 'class': 'gtr-it' }, p)); else t.appendChild(document.createTextNode(p)); });
      svg.appendChild(t); return t;
    }
    function line(p, q, cls) { svg.appendChild(sv('line', { 'class': cls, x1: p[0].toFixed(1), y1: p[1].toFixed(1), x2: q[0].toFixed(1), y2: q[1].toFixed(1) })); }
    var Lp, Tp, Cp, u;
    function geom() {
      var t = st.ang * RAD, hw = st.hyp * Math.cos(t), hh = st.hyp * Math.sin(t);
      if (free) { u = 24; Lp = [100, 268]; }
      else { u = Math.min((W - 220) / hw, (H - 84) / hh); Lp = [(W - hw * u) / 2, H - 38 - ((H - 84) - hh * u) / 2]; }
      Cp = [Lp[0] + hw * u, Lp[1]]; Tp = [Cp[0], Lp[1] - hh * u];
    }
    function arc(P, d1, d2, r) {   // an angle arc at P from direction d1 to d2 (unit vectors on screen)
      var p1 = [P[0] + d1[0] * r, P[1] + d1[1] * r], p2 = [P[0] + d2[0] * r, P[1] + d2[1] * r];
      var cross = d1[0] * d2[1] - d1[1] * d2[0];
      svg.appendChild(sv('path', { 'class': 'gtr-arc', d: 'M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 0 ' + (cross > 0 ? 1 : 0) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1) }));
      var bx = d1[0] + d2[0], by = d1[1] + d2[1], bl = Math.hypot(bx, by) || 1; return [bx / bl, by / bl];
    }
    function sides() {   // the real lengths: vertical, horizontal, slanted
      var t = st.ang * RAD; return { v: st.hyp * Math.sin(t), h: st.hyp * Math.cos(t), d: st.hyp };
    }
    function f1(x) { return Math.abs(x - Math.round(x)) < 0.05 ? String(Math.round(x)) : x.toFixed(1); }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      geom();
      var atL = st.at === 'L', len = sides();
      // which geometric side plays which role, seen from θ
      var roleV = atL ? 'o' : 'a', roleH = atL ? 'a' : 'o';
      svg.appendChild(sv('polygon', { 'class': 'gtr-tri', points: [Lp, Cp, Tp].map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') }));
      line(Cp, Tp, 'gtr-e ' + (roles ? roleV : 'n')); line(Lp, Cp, 'gtr-e ' + (roles ? roleH : 'n')); line(Lp, Tp, 'gtr-e ' + (roles ? 'h' : 'n'));
      var q = 14; svg.appendChild(sv('path', { 'class': 'gtr-sqm', d: 'M' + (Cp[0] - q) + ' ' + Cp[1] + ' L' + (Cp[0] - q) + ' ' + (Cp[1] - q) + ' L' + Cp[0] + ' ' + (Cp[1] - q) }));
      var t = st.ang * RAD, dLT = [Math.cos(t), -Math.sin(t)], dTL = [-Math.cos(t), Math.sin(t)];
      var minSide = Math.min(len.v, len.h) * u, r = Math.max(18, Math.min(36, minSide * 0.4));
      var angLab = cfg.angLab != null ? cfg.angLab : '*θ*';
      // the marked angle θ, and (optionally) a label in the other acute angle
      var Pm = atL ? Lp : Tp, bis = atL ? arc(Lp, [1, 0], dLT, r) : arc(Tp, [0, 1], dTL, r);
      var ang2 = cfg.ang2, Po = atL ? Tp : Lp;
      if (angLab) { var thA = atL ? st.ang : 90 - st.ang, wide = String(angLab).replace(/\*/g, '').length > 1, ex = wide ? (thA < 35 ? 28 : 18) : (thA < 25 ? 16 : 13); T(Pm[0] + bis[0] * (r + ex), Pm[1] + bis[1] * (r + ex), angLab); }
      if (ang2) { var b2 = atL ? arc(Tp, [0, 1], dTL, r - 4) : arc(Lp, [1, 0], dLT, r - 4); T(Po[0] + b2[0] * (r + 10), Po[1] + b2[1] * (r + 10), ang2); }
      // side labels: role names (notes) or given lengths
      var nm = { o: 'opposite', a: 'adjacent', h: 'hypotenuse' };
      var lv = labs.v != null ? labs.v : roles ? nm[roleV] : '', lh = labs.h != null ? labs.h : roles ? nm[roleH] : '', ld = labs.d != null ? labs.d : roles ? nm.h : '';
      var cV = roles ? roleV : '', cH = roles ? roleH : '', cD = roles ? 'h' : '';
      if (lv) T(Cp[0] + 12, (Cp[1] + Tp[1]) / 2, lv, cV, 'start');
      if (lh) T((Lp[0] + Cp[0]) / 2, Lp[1] + 18, lh, cH);
      if (ld) { var nx = -Math.sin(t), ny = -Math.cos(t), mx = (Lp[0] + Tp[0]) / 2 + nx * 16, my = (Lp[1] + Tp[1]) / 2 + ny * 16; T(mx, my, ld, cD, nx < -0.45 ? 'end' : 'middle'); }
      if (cfg.verts) {   // A at θ, C at the right angle, B at the other corner
        var PA = atL ? Lp : Tp, PB = atL ? Tp : Lp;
        svg.appendChild(sv('text', { 'class': 'gtr-vx', x: (atL ? PA[0] - 14 : PA[0] + 2), y: (atL ? PA[1] + 4 : PA[1] - 16) }, 'A'));
        svg.appendChild(sv('text', { 'class': 'gtr-vx', x: (atL ? PB[0] + 2 : PB[0] - 14), y: (atL ? PB[1] - 16 : PB[1] + 4) }, 'B'));
        svg.appendChild(sv('text', { 'class': 'gtr-vx', x: Cp[0] + 12, y: Cp[1] + 12 }, 'C'));
      }
      if (drag && !locked) svg.appendChild(sv('circle', { 'class': 'gtr-hd', cx: Tp[0].toFixed(1), cy: Tp[1].toFixed(1), r: 11, tabindex: '0', role: 'slider', 'data-k': 'ang', 'aria-valuemin': '10', 'aria-valuemax': '80', 'aria-valuenow': String(Math.round(st.ang)), 'aria-label': 'Top corner: the angle θ is ' + Math.round(st.ang) + ' degrees. Arrow keys change it.' }));
      var th = atL ? st.ang : 90 - st.ang, lo = atL ? len.v : len.h, la = atL ? len.h : len.v;
      svg.setAttribute('aria-label', 'A right triangle' + (roles ? ' with the angle θ marked; the side across from θ is the opposite, the side touching θ is the adjacent, and the slanted side across from the right angle is the hypotenuse.' : '. Sides: ' + [lv, lh, ld].map(function (x) { return String(x || '?').replace(/\*/g, ''); }).join(', ') + '.'));
      if (noRead) { read.innerHTML = ''; }
      else {
        var nmS = cfg.trig ? ['sin ' + TH + ' = ', 'cos ' + TH + ' = ', 'tan ' + TH + ' = '] : ['', '', ''];
        var showTh = free ? TH + ' = ' + Math.round(th) + '° · ' : '';
        read.innerHTML = showTh + O('opposite ' + f1(lo)) + ' · ' + A('adjacent ' + f1(la)) + ' · ' + Hy('hypotenuse ' + f1(len.d)) + '<br>' +
          nmS[0] + F(O('opp'), Hy('hyp')) + ' = ' + (lo / len.d).toFixed(2) + ' &nbsp;·&nbsp; ' + nmS[1] + F(A('adj'), Hy('hyp')) + ' = ' + (la / len.d).toFixed(2) + ' &nbsp;·&nbsp; ' + nmS[2] + F(O('opp'), A('adj')) + ' = ' + (lo / la).toFixed(2);
      }
      if (swapB) swapB.setAttribute('aria-pressed', atL ? 'false' : 'true');
      if (rng) { rng.value = String(st.hyp); rlab.textContent = 'Scale: hypotenuse = ' + st.hyp; }
    }
    function set(o) { if (locked) return; for (var k in o) st[k] = o[k]; st.ang = Math.max(10, Math.min(80, Math.round(st.ang))); st.hyp = Math.max(3, Math.min(10, Math.round(st.hyp))); if (!free && o.a && o.b) { st.ang = Math.atan2(o.a, o.b) / RAD; st.hyp = Math.hypot(o.a, o.b); } draw(); }
    function setFree(o) { if (locked) return; for (var k in o) st[k] = o[k]; if (free) { st.ang = Math.max(10, Math.min(80, Math.round(st.ang))); st.hyp = Math.max(3, Math.min(10, Math.round(st.hyp))); } draw(); }
    var dragging = false;
    function at(e) { var b = svg.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; }
    svg.addEventListener('pointerdown', function (e) { if (!drag || locked || !e.target.getAttribute('data-k')) return; dragging = true; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) { if (!dragging) return; var p = at(e); setFree({ ang: Math.atan2(Lp[1] - p[1], p[0] - Lp[0]) / RAD }); });
    svg.addEventListener('pointerup', function () { if (dragging) { dragging = false; refocus(); } });
    svg.addEventListener('keydown', function (e) {
      if (!e.target.getAttribute || !e.target.getAttribute('data-k') || locked) return;
      var d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }[e.key]; if (!d) return;
      e.preventDefault(); setFree({ ang: Math.round(st.ang) + d }); refocus();
    });
    function refocus() { setTimeout(function () { var h = svg.querySelector('[data-k]'); if (h) h.focus(); }, 0); }
    var ctl = document.createElement('div'); ctl.className = 'gtr-ctl';
    var swapB = null, rng = null, rlab = null;
    if (cfg.swap && !still && !drag) {
      swapB = document.createElement('button'); swapB.type = 'button'; swapB.className = 'gtr-b'; swapB.textContent = '↻ Move θ to the other angle';
      swapB.onclick = function () { if (!locked) setFree({ at: st.at === 'L' ? 'T' : 'L' }); }; ctl.appendChild(swapB);
    }
    if (slide) {
      rlab = document.createElement('label'); rng = document.createElement('input'); rng.type = 'range'; rng.min = '3'; rng.max = '10'; rng.step = '1';
      var id = 'gtr-r' + Math.floor(Math.random() * 1e9); rng.id = id; rlab.htmlFor = id;
      rng.oninput = function () { setFree({ hyp: +rng.value }); };
      ctl.appendChild(rlab); ctl.appendChild(rng);
    }
    var node = document.createElement('div'); node.className = 'gtr-manip'; node.appendChild(svg);
    if (ctl.childNodes.length) node.appendChild(ctl);
    if (!noRead) node.appendChild(read);
    if (drag) { var tip = document.createElement('div'); tip.className = 'gtr-tip'; tip.textContent = 'Drag the round corner to change θ (or tab to it and use the arrow keys).'; node.appendChild(tip); }
    draw();
    return { node: node, get: function () { return { ang: Math.round(st.ang), hyp: st.hyp, at: st.at, theta: Math.round(st.at === 'L' ? st.ang : 90 - st.ang) }; }, set: free ? setFree : set,
      lock: function () { locked = true; dragging = false; if (swapB) swapB.disabled = true; if (rng) rng.disabled = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): one trig ratio (sin, cos or tan) from a right triangle with all three sides given.
     level 2 (Developed): opposite and hypotenuse given: find the adjacent side, then sin, cos and tan; or find a side
       using a given trig value such as sin 35° ≈ 0.57.
     level 3 (Deep, stretch): angle of elevation problems (multiply or divide by the trig value), or
       sin A = cos(90° − A) for the two acute angles of a right triangle. */
  var TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [20, 21, 29]];
  var UNITS = ['cm', 'm', 'in', 'ft'];
  var FN = {
    sin: { r: ['o', 'h'], f: Math.sin, w: F('opposite', 'hypotenuse'), s: F('opp', 'hyp') },
    cos: { r: ['a', 'h'], f: Math.cos, w: F('adjacent', 'hypotenuse'), s: F('adj', 'hyp') },
    tan: { r: ['o', 'a'], f: Math.tan, w: F('opposite', 'adjacent'), s: F('opp', 'adj') }
  };
  var RN = { o: 'opposite', a: 'adjacent', h: 'hypotenuse' };
  var ANGS = [20, 25, 30, 35, 40, 50, 55, 60, 65, 70];
  // a figure: o = opposite length (to θ), a = adjacent, at = where θ sits; labels by role
  function trifig(o, a, at, lab, angLab, extra) {
    var c = { at: at, angLab: angLab, noRead: true, labs: {} };
    if (at === 'L') { c.a = o; c.b = a; c.labs = { v: lab.o, h: lab.a, d: lab.h }; } else { c.a = a; c.b = o; c.labs = { v: lab.a, h: lab.o, d: lab.h }; }
    for (var k in extra || {}) c[k] = extra[k];
    return { manip: c };
  }
  function gen(level, R) {
    var u = R.pick(UNITS), at = R.f() < 0.65 ? 'L' : 'T';
    if (level === 1) {
      var t = R.pick(TRIPLES), sw = R.f() < 0.5, o = sw ? t[1] : t[0], a = sw ? t[0] : t[1], h = t[2];
      var fn = R.pick(['sin', 'cos', 'tan']), D = FN[fn], len = { o: o, a: a, h: h };
      var ans = len[D.r[0]] / len[D.r[1]];
      var wrongs = { sin: [a / h, o / a], cos: [o / h, a / o], tan: [a / o, o / h] }[fn];
      var ch = [FN.sin.w, FN.cos.w, FN.tan.w], ai = ['sin', 'cos', 'tan'].indexOf(fn);
      var other = fn === 'tan' ? 'h' : D.r[0] === 'o' ? 'a' : 'o';
      return {
        q: 'Find <b>' + fn + ' ' + TH + '</b> in this right triangle. (Type a fraction or a decimal.)',
        fig: trifig(o, a, at, { o: String(o), a: String(a), h: String(h) }, '*θ*'),
        steps: [
          { kind: 'decide', key: 'tr-ratio', type: 'mc', q: fn + ' ' + TH + ' is which ratio? (Think SOH-CAH-TOA.)', choices: ch, ans: ai,
            trap: ch.map(function (_, i) { return i === ai ? null : { choice: i, say: i === 0 ? 'Opposite over hypotenuse is sine (SOH).' : i === 1 ? 'Adjacent over hypotenuse is cosine (CAH).' : 'Opposite over adjacent is tangent (TOA).' }; }).filter(Boolean),
            hint: 'SOH: sine = opposite ÷ hypotenuse. CAH: cosine = adjacent ÷ hypotenuse. TOA: tangent = opposite ÷ adjacent.', why: fn + ' ' + TH + ' = ' + D.w },
          { kind: 'do', type: 'num', lab: RN[D.r[0]] + ', ' + RN[D.r[1]] + ' =', raw: true, q: 'Read the two sides from the triangle. ' + RN[D.r[0]].replace(/^./, function (s) { return s.toUpperCase(); }) + ' = ? and ' + RN[D.r[1]] + ' = ?', ans: [len[D.r[0]], len[D.r[1]]],
            hint: 'Hypotenuse: across from the right angle. Opposite: across from ' + TH + '. Adjacent: touches ' + TH + ' (and is not the hypotenuse).',
            why: 'Opposite ' + o + ' (across from ' + TH + '), adjacent ' + a + ' (touches ' + TH + '), hypotenuse ' + h + ' (across from the right angle).',
            trap: [{ v: [len[other]], say: 'That side is the ' + RN[other] + '. Look from ' + TH + ' again.' }].concat(fn === 'tan' ? [{ v: [o, a], say: 'Check which is which: opposite is across from ' + TH + ', adjacent touches it.' }] : []) },
          { kind: 'do', type: 'num', final: 1, lab: fn + ' ' + TH + ' =', q: fn + ' ' + TH + ' = ' + F(len[D.r[0]], len[D.r[1]]) + ' = ?', ans: [ans], hint: 'Divide, or leave it as a fraction.',
            why: eq(fn + ' ' + TH + ' = ' + D.s) + rw(fn + ' ' + TH, len[D.r[0]], len[D.r[1]]),
            trap: { v: wrongs.filter(function (x) { return Math.abs(x - ans) > 1e-9; }), say: 'That uses the wrong pair of sides. ' + fn + ' = ' + RN[D.r[0]] + ' ÷ ' + RN[D.r[1]] + '.' } }
        ],
        verify: function () { var th = Math.atan2(o, a); return Math.abs(D.f(th) - ans) < 1e-9 && o * o + a * a === h * h; }
      };
    }
    if (level === 2) {
      if (R.f() < 0.5) {   // opposite and hypotenuse given: the adjacent side first, then all three ratios
        var t2 = R.pick(TRIPLES), sw2 = R.f() < 0.5, o2 = sw2 ? t2[1] : t2[0], a2 = sw2 ? t2[0] : t2[1], h2 = t2[2];
        var sA = o2 / h2, cA = a2 / h2, tA = o2 / a2;
        return {
          q: 'In right triangle ABC, ∠C = 90°. The side opposite ∠' + v('A') + ' is <b>' + o2 + ' ' + u + '</b> and the hypotenuse is <b>' + h2 + ' ' + u + '</b>. Find sin ' + v('A') + ', cos ' + v('A') + ' and tan ' + v('A') + '.',
          fig: trifig(o2, a2, at, { o: o2 + ' ' + u, a: '', h: h2 + ' ' + u }, '', { verts: true }),
          steps: [
            { kind: 'decide', key: 'tr-missing', type: 'mc', q: 'cos ' + v('A') + ' and tan ' + v('A') + ' need the adjacent side AC, which is not given. How do you find it?', choices: ['The Pythagorean theorem: AC' + SQ + ' = ' + h2 + SQ + ' − ' + o2 + SQ, 'Subtract the sides: AC = ' + h2 + ' − ' + o2, 'Add the squares: AC' + SQ + ' = ' + h2 + SQ + ' + ' + o2 + SQ], ans: 0,
              trap: [{ choice: 1, say: 'Lengths don\'t subtract like that: work with their squares.' }, { choice: 2, say: 'The hypotenuse is the longest side, so its square is the sum. Subtract to find a leg.' }],
              hint: 'It is a right triangle with two sides known.', why: eq('AC' + SQ + ' = ' + h2 + SQ + ' − ' + o2 + SQ) },
            { kind: 'do', type: 'num', lab: 'AC =', unit: u, q: 'AC' + SQ + ' = ' + h2 * h2 + ' − ' + o2 * o2 + ' = ' + a2 * a2 + ', so AC = ?', ans: [a2], hint: 'Which number times itself is ' + a2 * a2 + '?', why: eq('AC = √' + a2 * a2) + eq('AC = ' + a2 + ' ' + u),
              trap: [{ v: [a2 * a2], say: 'That is AC' + SQ + '. Take the square root.' }, { v: [h2 - o2], say: 'Subtract the squares, then take the square root.' }] },
            { kind: 'do', type: 'num', final: 1, lab: 'sin ' + v('A') + ' =', q: 'sin ' + v('A') + ' = ' + F('opposite', 'hypotenuse') + ' = ?', ans: [sA], hint: 'SOH: the side across from ' + v('A') + ' over the hypotenuse.', why: rw('sin ' + v('A'), o2, h2),
              trap: { v: [cA, h2 / o2].filter(function (x) { return Math.abs(x - sA) > 1e-9; }), say: 'Sine is opposite over hypotenuse (SOH).' } },
            { kind: 'do', type: 'num', final: 1, lab: 'cos ' + v('A') + ' =', q: 'cos ' + v('A') + ' = ' + F('adjacent', 'hypotenuse') + ' = ?', ans: [cA], hint: 'CAH: the leg touching ' + v('A') + ' over the hypotenuse.', why: rw('cos ' + v('A'), a2, h2),
              trap: { v: [sA].filter(function (x) { return Math.abs(x - cA) > 1e-9; }), say: 'That is sine. Cosine uses the adjacent side (CAH).' } },
            { kind: 'decide', key: 'tr-tan', type: 'mc', q: 'Which two sides does tan ' + v('A') + ' use?', choices: [F('opposite', 'adjacent'), F('adjacent', 'opposite'), F('opposite', 'hypotenuse')], ans: 0,
              trap: [{ choice: 1, say: 'That is upside down. TOA: opposite on top.' }, { choice: 2, say: 'That is sine. Tangent leaves out the hypotenuse.' }], hint: 'TOA.', why: 'tan ' + v('A') + ' = ' + F('opposite', 'adjacent') },
            { kind: 'do', type: 'num', final: 1, lab: 'tan ' + v('A') + ' =', q: 'tan ' + v('A') + ' = ' + F(o2, a2) + ' = ?', ans: [tA], hint: 'Opposite ÷ adjacent.', why: rw('tan ' + v('A'), o2, a2),
              trap: { v: [a2 / o2].filter(function (x) { return Math.abs(x - tA) > 1e-9; }), say: 'Upside down: tangent is opposite over adjacent.' } }
          ],
          verify: function () { var th = Math.atan2(o2, Math.sqrt(h2 * h2 - o2 * o2)); return Math.abs(Math.sin(th) - sA) < 1e-9 && Math.abs(Math.cos(th) - cA) < 1e-9 && Math.abs(Math.tan(th) - tA) < 1e-9; }
        };
      }
      return sideProblem(R, u, at, false);
    }
    // level 3
    if (R.f() < 0.6) return sideProblem(R, u, 'L', true);
    var Aa = R.pick([20, 25, 28, 32, 35, 40, 50, 55, 62, 65, 70]), Bb = 90 - Aa, sv = r2(Math.sin(Aa * RAD));
    var useCos = R.f() < 0.5, given = useCos ? r2(Math.cos(Aa * RAD)) : sv;   // cos A given → find sin B, or sin A given → find cos B
    var gF = useCos ? 'cos' : 'sin', wF = useCos ? 'sin' : 'cos', SX = useCos ? 'AC' : 'BC';
    return {
      q: 'In right triangle ABC, ∠C = 90° and ∠' + v('A') + ' = ' + Aa + '°. ' + gF + ' ' + Aa + '° ≈ ' + given + '. Find ∠' + v('B') + ' and ' + wF + ' ' + v('B') + '.',
      fig: trifig(Math.tan(Aa * RAD) * 10, 10, 'L', { o: '', a: '', h: '' }, Aa + '°', { verts: true, ang2: '?' }),
      steps: [
        { kind: 'decide', key: 'tr-angsum', type: 'mc', q: 'How do you find ∠' + v('B') + '?', choices: ['The angles add to 180°, so ∠' + v('B') + ' = 90° − ' + Aa + '°', '∠' + v('B') + ' = ' + Aa + '°: the acute angles are equal', '∠' + v('B') + ' = 180° − ' + Aa + '°'], ans: 0,
          trap: [{ choice: 1, say: 'Only in a 45°-45°-90° triangle. Here the acute angles add to 90°.' }, { choice: 2, say: 'Remember the right angle: 180° − 90° − ' + Aa + '°.' }], hint: 'The right angle already uses 90° of the 180°.', why: eq('∠' + v('B') + ' = 90° − ' + Aa + '°') },
        { kind: 'do', type: 'num', final: 1, lab: '∠' + v('B') + ' =', unit: '°', q: '∠' + v('B') + ' = 90° − ' + Aa + '° = ?', ans: [Bb], hint: 'Subtract.', why: eq('∠' + v('B') + ' = ' + Bb + '°'), trap: { v: [180 - Aa], say: 'Take away the right angle too: 180 − 90 − ' + Aa + '.' } },
        { kind: 'decide', key: 'tr-comp', type: 'mc', q: 'Side ' + SX + ' is ' + (useCos ? 'adjacent to' : 'opposite') + ' ∠' + v('A') + '. What is ' + SX + ' for ∠' + v('B') + '?', choices: [useCos ? 'The opposite side' : 'The adjacent side', useCos ? 'The adjacent side' : 'The opposite side', 'The hypotenuse'], ans: 0,
          trap: [{ choice: 1, say: 'Stand at ∠' + v('B') + ': ' + SX + (useCos ? ' is across from it.' : ' touches it.') }, { choice: 2, say: 'The hypotenuse is AB, across from the right angle.' }],
          hint: 'Opposite and adjacent swap when you move to the other acute angle.', why: 'The legs swap roles: what is opposite ∠' + v('A') + ' is adjacent to ∠' + v('B') + ', and the other way round.' },
        { kind: 'do', type: 'num', final: 1, lab: wF + ' ' + v('B') + ' ≈', q: wF + ' ' + v('B') + ' uses the same two sides as ' + gF + ' ' + v('A') + '. ' + wF + ' ' + v('B') + ' ≈ ?', ans: [given], hint: 'Write both ratios as fractions of sides: they are the same fraction.',
          why: eq(gF + ' ' + v('A') + ' = ' + F(SX, 'AB')) + eq(wF + ' ' + v('B') + ' = ' + F(SX, 'AB')) + eq(wF + ' ' + Bb + '° ≈ ' + given) + 'In general, sin ' + v('A') + ' = cos(90° − ' + v('A') + ').',
          trap: { v: [r2(1 - given), r2(useCos ? Math.cos(Bb * RAD) : Math.sin(Bb * RAD))].filter(function (x) { return Math.abs(x - given) > 1e-9; }), say: 'Write both as fractions of sides: ' + wF + ' ' + v('B') + ' is the same fraction as ' + gF + ' ' + v('A') + '.' } }
      ],
      verify: function () { var real = useCos ? Math.sin(Bb * RAD) : Math.cos(Bb * RAD); return Aa + Bb === 90 && Math.abs(real - given) < 0.0051; }
    };
  }
  // find a side using a given trig value. stretch: an angle of elevation story, sometimes dividing to find the hypotenuse
  function sideProblem(R, u, at, story) {
    if (story) u = R.pick(['m', 'ft']);
    var ang = R.pick(ANGS), fn = R.pick(['sin', 'cos', 'tan']), val = r2(FN[fn].f(ang * RAD)), D = FN[fn];
    var known = R.pick([10, 20, 30, 40, 50]), divide = story && fn !== 'tan' && R.f() < 0.5, kRole, wRole, ans, kv;
    if (story && !divide) fn = 'tan', D = FN.tan, val = r2(Math.tan(ang * RAD));
    if (story && fn === 'cos' && divide) { fn = 'sin'; D = FN.sin; val = r2(Math.sin(ang * RAD)); }
    if (divide) { kRole = 'o'; wRole = 'h'; ans = known; kv = Math.round(known * val * 100) / 100; }
    else { kRole = D.r[1]; wRole = D.r[0]; kv = known; ans = Math.round(known * val * 100) / 100; }
    var X = v('x'), th = ang * RAD, real = { o: Math.sin(th), a: Math.cos(th), h: 1 };
    var scale = divide ? ans : kv / real[kRole], ln = { o: real.o * scale, a: real.a * scale };
    var lab = { o: '', a: '', h: '' }; lab[kRole] = kv + ' ' + u; lab[wRole] = '*x*';
    var q, wLab = 'x =';
    if (story) {
      var S = divide ? R.pick([
        { q: 'A kite is flying <b>' + kv + ' ' + u + '</b> above the ground. Its string makes a <b>' + ang + '°</b> angle with the ground. sin ' + ang + '° ≈ ' + val + '. How long is the string?', lab: 'String =' },
        { q: 'A ramp rises <b>' + kv + ' ' + u + '</b> and makes a <b>' + ang + '°</b> angle with the ground. sin ' + ang + '° ≈ ' + val + '. How long is the ramp?', lab: 'Ramp =' }])
        : R.pick([
          { q: 'You stand <b>' + kv + ' ' + u + '</b> from the base of a tree. The angle of elevation to the top of the tree is <b>' + ang + '°</b>. tan ' + ang + '° ≈ ' + val + '. How tall is the tree?', lab: 'Height =' },
          { q: 'A surveyor is <b>' + kv + ' ' + u + '</b> from a building. The angle of elevation to its roof is <b>' + ang + '°</b>. tan ' + ang + '° ≈ ' + val + '. How tall is the building?', lab: 'Height =' }]);
      q = S.q; wLab = S.lab;
    } else q = 'Find ' + X + '. ' + fn + ' ' + ang + '° ≈ ' + val + '.';
    var swp = function (r) { return r === 'o' ? 'a' : r === 'a' ? 'o' : 'h'; };
    var opts = [[kRole, wRole], [swp(kRole), swp(wRole)], [wRole, kRole]];
    if (opts[1][0] === opts[2][0] && opts[1][1] === opts[2][1]) opts[1] = ['h', wRole];
    var SN = function (r) { return r === 'h' ? 'the hypotenuse' : 'the ' + RN[r] + ' side'; };
    var sideCh = opts.map(function (p) { return 'Known: ' + SN(p[0]) + '. Wanted: ' + SN(p[1]) + '.'; });
    var eqCh = divide ? [X + ' = ' + kv + ' ÷ ' + val, X + ' = ' + kv + ' × ' + val, X + ' = ' + val + ' ÷ ' + kv] : [X + ' = ' + kv + ' × ' + val, X + ' = ' + kv + ' ÷ ' + val, X + ' = ' + val + ' ÷ ' + kv];
    var setup = divide ? fn + ' ' + ang + '° = ' + F(kv, X) : fn + ' ' + ang + '° = ' + F(X, kv);
    var wrongVals = divide ? [Math.round(kv * val * 1000) / 1000] : [Math.round(kv / val * 100) / 100];
    var fnCh = ['sin', 'cos', 'tan'].map(function (f) { return f + ' = ' + FN[f].w; }), fi = ['sin', 'cos', 'tan'].indexOf(fn);
    return {
      q: q,
      fig: trifig(ln.o, ln.a, at, lab, ang + '°'),
      steps: [
        { kind: 'decide', key: 'tr-sides', type: 'mc', q: 'Stand at the ' + ang + '° angle. Which sides are you working with?', choices: sideCh, ans: 0,
          trap: [{ choice: 1, say: 'Look again from the ' + ang + '° angle: opposite is across from it, adjacent touches it.' }, { choice: 2, say: 'Known and wanted are the wrong way round: ' + kv + ' is the side you know.' }],
          hint: story ? 'The angle is at the ground. The height is across from it.' : 'Opposite: across from the angle. Adjacent: touches it. Hypotenuse: across from the right angle.', why: 'Known: ' + SN(kRole) + ' (' + kv + '). Wanted: ' + SN(wRole) + ' (' + X + ').' },
        { kind: 'decide', key: 'tr-pick', type: 'mc', q: 'Which ratio links the ' + RN[kRole] + ' and the ' + RN[wRole] + '?', choices: fnCh, ans: fi,
          trap: fnCh.map(function (_, i) { return i === fi ? null : { choice: i, say: 'That ratio uses the ' + RN[FN[['sin', 'cos', 'tan'][i]].r[0]] + ' and the ' + RN[FN[['sin', 'cos', 'tan'][i]].r[1]] + '.' }; }).filter(Boolean),
          hint: 'SOH-CAH-TOA: find the one with both of your sides.', why: setup },
        { kind: 'do', type: 'mc', q: setup + '. Solve for ' + X + ':', choices: eqCh, ans: 0,
          trap: [{ choice: 1, say: divide ? X + ' is on the bottom: multiply both sides by ' + X + ', then divide by ' + val + '.' : X + ' is on top: multiply both sides by ' + kv + '.' }, { choice: 2, say: 'That is upside down.' }],
          hint: divide ? X + ' is in the denominator.' : 'Undo the division by ' + kv + '.', why: eq(setup) + eq(eqCh[0]) },
        { kind: 'do', type: 'num', final: 1, lab: wLab, unit: u, q: eqCh[0] + ' = ?', ans: [ans], hint: divide ? 'Divide ' + kv + ' by ' + val + ' (multiply both by 100 first if that helps).' : 'Multiply ' + kv + ' by ' + val + '.',
          why: eq(eqCh[0]) + eq(X + ' = ' + d3(ans) + ' ' + u),
          trap: { v: wrongVals.filter(function (x) { return Math.abs(x - ans) > 1e-6; }), say: divide ? 'You multiplied. ' + X + ' is in the denominator, so divide.' : 'You divided. ' + X + ' is on top, so multiply.' } }
      ],
      verify: function () { if (divide) return Math.abs(kv / val - ans) < 1e-9 && Math.abs(val - Math.sin(th)) <= 0.0051; var r = fn === 'sin' ? Math.sin(th) : fn === 'cos' ? Math.cos(th) : Math.tan(th); return Math.abs(ans - kv * r) <= kv * 0.0051 + 1e-9; }
    };
  }

  SK[ID] = {
    id: ID, area: 'G', name: 'Right-triangle trig', full: 'Right-triangle trigonometry',
    manip: manip, gen: gen,
    hook: {
      q: 'A small ramp is <b>5 ft</b> long and rises <b>3 ft</b>. A big ramp at the <b>same angle</b> is <b>15 ft</b> long. How high does it rise?',
      fig: { manip: { a: 3, b: 4, labs: { v: '3 ft', h: '', d: '5 ft' }, angLab: '*θ*', noRead: true } },
      choices: ['9 ft', '13 ft', '15 ft', '5 ft'], ans: 0,
      after: '9 ft. Same angle means similar triangles: every side is 3 times as long, so rise ÷ length stays ' + F(3, 5) + ' = ' + F(9, 15) + '. For each angle these side ratios never change. They are called sine, cosine and tangent.'
    },
    notes: [
      { text: 'In a right triangle, the <b>hypotenuse</b> is across from the right angle. The <b>opposite</b> side is across from the angle ' + TH + ', and the <b>adjacent</b> side touches ' + TH + '.',
        manip: { a: 3, b: 4, roles: true, noRead: true },
        blank: { type: 'choose', choices: ['The bottom side, because it touches ' + TH, 'The right-hand side, because it is across from ' + TH, 'The slanted side, because it is the longest'], ans: 1, no: 'Opposite means across from ' + TH + ': the side that does not touch ' + TH + ' at all.' },
        keep: O('Opposite') + ': across from ' + TH + '. ' + A('Adjacent') + ': touches ' + TH + '. ' + Hy('Hypotenuse') + ': across from the right angle.' },
      { text: 'Opposite and adjacent depend on where you stand. Press <b>↻ Move θ to the other angle</b> and watch the colours.',
        manip: { a: 3, b: 4, roles: true, swap: true },
        blank: { type: 'manip', check: function (s) { return s.at === 'T'; }, fill: function (m) { m.set({ at: 'T' }); }, ans: 'θ moved', no: 'Press the ↻ button under the triangle.' },
        keep: 'Trap: move ' + TH + ' to the other acute angle and opposite and adjacent swap. The hypotenuse never changes.' },
      { text: 'Drag the top corner until ' + TH + ' = 30°. Then read the ratio ' + F(O('opp'), Hy('hyp')) + ' in the readout.',
        manip: { drag: true, scale: true, ang: 45, hyp: 6, roles: true },
        blank: { type: 'type', text: 'At 30°: ' + F('opp', 'hyp') + ' = {{0}}', ans: [0.5], no: 'Make the readout say θ = 30°, then read opp ÷ hyp. The opposite side is half the hypotenuse.' },
        keep: 'At 30°, the opposite side is half the hypotenuse: ' + F('opp', 'hyp') + ' = {{0}}.' },
      { text: 'Keep ' + TH + ' = 30° and move the <b>scale</b> slider until the hypotenuse is 8. Do the ratios change?',
        manip: { drag: true, scale: true, ang: 30, hyp: 4, roles: true },
        blank: { type: 'manip', check: function (s) { return s.hyp === 8 && s.ang === 30; }, fill: function (m) { m.set({ ang: 30, hyp: 8 }); }, ans: 'hypotenuse 8 at 30°', no: 'Slide the scale to 8 and keep θ at 30° (the readout shows both).' },
        keep: 'Same angle, any size: the triangles are <b>similar</b>, so the side ratios stay the same.' },
      { text: 'These fixed ratios have names: <b>sine</b>, <b>cosine</b> and <b>tangent</b>. Remember them as SOH-CAH-TOA. Which one is cosine?',
        blank: { type: 'choose', choices: ['cos ' + TH + ' = ' + F('adjacent', 'hypotenuse'), 'cos ' + TH + ' = ' + F('opposite', 'hypotenuse'), 'cos ' + TH + ' = ' + F('opposite', 'adjacent')], ans: 0, no: 'CAH: Cosine = Adjacent ÷ Hypotenuse.' },
        keep: '<div class="eqbox">sin ' + TH + ' = ' + F('opp', 'hyp') + ' &nbsp; cos ' + TH + ' = ' + F('adj', 'hyp') + ' &nbsp; tan ' + TH + ' = ' + F('opp', 'adj') + '</div> SOH-CAH-TOA' },
      { text: 'This 3-4-5 triangle has opposite 3, adjacent 4 and hypotenuse 5. Write the three ratios.',
        manip: { a: 3, b: 4, roles: true, labs: { v: '3', h: '4', d: '5' }, noRead: true },
        blank: { type: 'type', text: 'sin ' + TH + ' = {{0}}, cos ' + TH + ' = {{1}}, tan ' + TH + ' = {{2}}', ans: [0.6, 0.8, 0.75], no: 'sin = 3 ÷ 5, cos = 4 ÷ 5, tan = 3 ÷ 4. Fractions like 3/5 are fine.' },
        keep: '3-4-5: sin ' + TH + ' = {{0}}, cos ' + TH + ' = {{1}}, tan ' + TH + ' = {{2}}.' },
      { text: 'A triangle has opposite 5, adjacent 12 and hypotenuse 13. Omar writes sin ' + TH + ' = ' + F(12, 13) + '. Spot the mistake.',
        blank: { type: 'choose', choices: ['No mistake', 'He used the adjacent side. sin ' + TH + ' = ' + F('opposite', 'hypotenuse') + ' = ' + F(5, 13), 'He should write ' + F(13, 12)], ans: 1, no: 'SOH: sine uses the opposite side. 12 touches θ, so it is adjacent.' },
        keep: 'Trap: sine uses the ' + O('opposite') + ' side (SOH). ' + F(12, 13) + ' is cos ' + TH + '.' },
      { text: 'To find a side, write the ratio as an equation. The hypotenuse is 20 and sin 35° ≈ 0.57, so ' + F('opp', '20') + ' = 0.57.',
        blank: { type: 'type', text: 'opp = 20 × 0.57 = {{0}}', ans: [11.4], no: 'Multiply both sides by 20: 20 × 0.57 = 11.4.' },
        keep: 'Find a side: sin 35° = ' + F('opp', '20') + ' → opp = 20 × 0.57 = {{0}}. If the unknown is on the bottom, divide.' }
    ],
    example: {
      q: 'In right triangle ABC, ∠C = 90°, BC = 8, AC = 15 and AB = 17. Find sin ' + v('A') + ', cos ' + v('A') + ' and tan ' + v('A') + '.',
      fig: { manip: { a: 8, b: 15, verts: true, angLab: '', labs: { v: '8', h: '15', d: '17' }, noRead: true } },
      steps: [
        { type: 'mc', q: 'Which side is opposite ∠' + v('A') + '?', choices: ['BC = 8', 'AC = 15', 'AB = 17'], ans: 0 },
        { type: 'mc', q: 'Which side is the hypotenuse?', choices: ['AB = 17', 'AC = 15', 'BC = 8'], ans: 0 },
        { type: 'num', lab: 'sin ' + v('A') + ' =', q: 'sin ' + v('A') + ' = ' + F('opposite', 'hypotenuse') + ' = ?', ans: [8 / 17] },
        { type: 'num', lab: 'cos ' + v('A') + ' =', q: 'cos ' + v('A') + ' = ' + F('adjacent', 'hypotenuse') + ' = ?', ans: [15 / 17] },
        { type: 'num', lab: 'tan ' + v('A') + ' =', q: 'tan ' + v('A') + ' = ' + F('opposite', 'adjacent') + ' = ?', ans: [8 / 15] }
      ],
      whys: ['', '', '', '', '']
    },
    summaryTitle: 'Right-triangle trigonometry'
  };
  (function () {
    var w = SK[ID].example.whys, a = v('A');
    w[0] = 'BC does not touch ∠' + a + ': it is across from it. AC touches ∠' + a + ', so it is adjacent.';
    w[1] = 'AB is across from the right angle at C, and it is the longest side.';
    w[2] = eq('sin ' + a + ' = ' + F(8, 17));
    w[3] = eq('cos ' + a + ' = ' + F(15, 17));
    w[4] = eq('tan ' + a + ' = ' + F(8, 15)) + 'Check: 8' + SQ + ' + 15' + SQ + ' = 17' + SQ + ' ✓';
  })();
})();
