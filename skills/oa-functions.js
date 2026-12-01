/* Skill: What a function is (oa-functions).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a function-machine manipulative that has
   two faces: a mapping diagram (draw arrows from inputs to outputs; an input with two outputs breaks the function) and a
   graph with a vertical line the student slides across (the vertical line test). Guided practice in decide / do steps,
   then On your own. Every answer is computed from the relation and then checked a second way (pairs regrouped by input;
   graphs probed numerically along vertical lines). */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  function sg(n) { return (n < 0 ? '−' : '') + Math.abs(n); }
  function pr(p) { return '(' + sg(p[0]) + ', ' + sg(p[1]) + ')'; }
  function rel(ps) { return '{' + ps.map(pr).join(', ') + '}'; }
  function X(s) { return '<i class="mv">' + s + '</i>'; }
  // the outputs of each input, grouped (used for answers), and an independent check that scans every pair against every other
  function outsOf(ps, x) { var o = []; ps.forEach(function (p) { if (p[0] === x && o.indexOf(p[1]) < 0) o.push(p[1]); }); return o; }
  function isFnScan(ps) { for (var i = 0; i < ps.length; i++) for (var j = i + 1; j < ps.length; j++) if (ps[i][0] === ps[j][0] && ps[i][1] !== ps[j][1]) return false; return true; }
  function distinct(a) { return a.filter(function (v, i) { return a.indexOf(v) === i; }); }
  function shuffle(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------------- graphs: the curve families ----------------
     line y = mx + b, parab y = a(x − h)² + k, abs y = a|x − h| + k (functions); side x = a(y − k)² + h, circle (not). */
  function F(g, x, y) {   // implicit form: zero on the curve
    if (g.t === 'line') return y - (g.m * x + g.b);
    if (g.t === 'parab') return y - (g.a * (x - g.h) * (x - g.h) + g.k);
    if (g.t === 'abs') return y - (g.a * Math.abs(x - g.h) + g.k);
    if (g.t === 'side') return x - (g.a * (y - g.k) * (y - g.k) + g.h);
    if (g.t === 'circle') return (x - g.h) * (x - g.h) + (y - g.k) * (y - g.k) - g.r * g.r;
    if (g.t === 'pts') return 1;
    return 1;
  }
  function hits(g, vx) {   // how many points of the graph lie on the vertical line x = vx (exact)
    if (g.t === 'pts') return g.p.filter(function (p) { return p[0] === vx; }).length;
    if (g.t === 'side') { var q = (vx - g.h) / g.a; return q > 1e-9 ? 2 : Math.abs(q) <= 1e-9 ? 1 : 0; }
    if (g.t === 'circle') { var d = Math.abs(vx - g.h); return d < g.r - 1e-9 ? 2 : Math.abs(d - g.r) <= 1e-9 ? 1 : 0; }
    return 1;
  }
  function maxV(g) { if (g.t === 'pts') return Math.max.apply(null, g.p.map(function (p) { return hits(g, p[0]); })); return g.t === 'side' || g.t === 'circle' ? 2 : 1; }
  function maxH(g) { return g.t === 'parab' || g.t === 'abs' || g.t === 'circle' ? 2 : 1; }   // what a horizontal line test would (wrongly) count
  function probe(g, vx) {   // the independent check: count sign changes of F walking up the vertical line
    var n = 0, prev = F(g, vx, -30); for (var y = -30 + 0.01; y <= 30; y += 0.01) { var c = F(g, vx, y); if ((c > 0) !== (prev > 0)) n++; prev = c; } return n;
  }

  /* ---------------- the manipulative ----------------
     cfg: { mode: 'map' | 'vlt',
            map: ins, outs (values), arrows ([[input, output]] already drawn), edit (student draws arrows), hideVerdict,
            vlt: g (a curve or { t: 'pts', p }), vx (where the vertical line starts),
            still, noRead } */
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-oa-functions')) return;
    var s = document.createElement('style'); s.id = 'sk-oa-functions';
    s.textContent = [
      '.fn-manip{margin:10px 0;max-width:560px}',
      '.fn-pad{background:var(--paper);color:var(--paperink);border-radius:12px;padding:10px 12px}',
      '.fn-svg{display:block;width:100%;height:auto;max-width:440px;margin:0 auto;touch-action:none;user-select:none}',
      '.fn-svg:focus-visible,.fn-chip:focus-visible{outline:none}',
      '.fn-chip:focus-visible rect{stroke:#E8584C;stroke-width:4}',
      '.fn-oval{fill:#FFF9E6;stroke:#8C7A4A;stroke-width:2}',
      '.fn-head{font:700 14px var(--ui);fill:#1B1A22}',
      '.fn-chip rect{fill:#fff;stroke:#1F5FA8;stroke-width:2}',
      '.fn-chip.o rect{stroke:#B25E14}',
      '.fn-chip.sel rect{fill:#FFE7A3;stroke:#1B1A22;stroke-width:3}',
      '.fn-chip.bad rect{fill:#FBE1DD;stroke:#B3261E;stroke-width:3}',
      '.fn-chip text{font:700 17px "STIX Two Text",serif;fill:#1B1A22;pointer-events:none}',
      '.fn-chip{cursor:pointer}',
      '.fn-arr{stroke:#1F5FA8;stroke-width:2.5;fill:none}',
      '.fn-arr.bad{stroke:#B3261E;stroke-width:3.5}',
      '.fn-gl{stroke:#E0D8C0;stroke-width:1}.fn-ax{stroke:#1B1A22;stroke-width:2}',
      '.fn-tk{font:600 11px var(--ui);fill:#2A2638;paint-order:stroke;stroke:#FBF8EE;stroke-width:3px}.fn-al{font:italic 700 15px "STIX Two Text",serif;fill:#1B1A22}',
      '.fn-curve{stroke:#1F5FA8;stroke-width:3;fill:none}',
      '.fn-pt{fill:#1F5FA8;stroke:#fff;stroke-width:1.5}',
      '.fn-vl{stroke:#B3261E;stroke-width:3;stroke-dasharray:7 5}',
      '.fn-vh{fill:#B3261E;cursor:ew-resize}',
      '.fn-hit{fill:#FFE7A3;stroke:#B3261E;stroke-width:2.5}',
      '.fn-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
      '.fn-read{font-size:15px;margin-top:6px;min-height:2.8em;color:var(--ink)}'
    ].join('\n');
    document.head.appendChild(s);
  }
  css();
  var NS = 'http://www.w3.org/2000/svg';
  function manip(cfg) {
    cfg = cfg || {}; css();
    var node = document.createElement('div'); node.className = 'fn-manip';
    var pad = document.createElement('div'); pad.className = 'fn-pad'; node.appendChild(pad);
    var btns = document.createElement('div'); btns.className = 'fn-btns';
    var read = document.createElement('div'); read.className = 'fn-read'; read.setAttribute('aria-live', 'polite');
    var still = !!cfg.still, locked = still, mode = cfg.mode || 'map';
    if (!still) { node.appendChild(btns); if (!cfg.noRead) node.appendChild(read); }
    var st = { arrows: (cfg.arrows || []).map(function (a) { return a.slice(); }), sel: null, vx: cfg.vx == null ? -4 : cfg.vx };
    var ins = cfg.ins || [], outs = cfg.outs || [];

    /* ---- mapping diagram ---- */
    var rows = Math.max(ins.length, outs.length, 3), MW = 400, MH = 56 + rows * 48;
    function yOf(i, n) { var top = 50, span = rows * 48; return top + span / 2 + (i - (n - 1) / 2) * 48; }
    function badInputs() { return ins.filter(function (x) { return outsOf(st.arrows, x).length > 1; }); }
    function drawMap() {
      var bad = cfg.hideVerdict ? [] : badInputs(), h = '';
      h += '<defs><marker id="fnA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#1F5FA8"/></marker>' +
        '<marker id="fnB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#B3261E"/></marker></defs>';
      h += '<text class="fn-head" x="90" y="22" text-anchor="middle">Input</text><text class="fn-head" x="310" y="22" text-anchor="middle">Output</text>';
      h += '<ellipse class="fn-oval" cx="90" cy="' + (50 + rows * 24) + '" rx="62" ry="' + (rows * 24 + 4) + '"/><ellipse class="fn-oval" cx="310" cy="' + (50 + rows * 24) + '" rx="62" ry="' + (rows * 24 + 4) + '"/>';
      st.arrows.forEach(function (a) {
        var i = ins.indexOf(a[0]), j = outs.indexOf(a[1]); if (i < 0 || j < 0) return;
        var b = bad.indexOf(a[0]) >= 0;
        h += '<line class="fn-arr' + (b ? ' bad' : '') + '" x1="122" y1="' + yOf(i, ins.length) + '" x2="276" y2="' + yOf(j, outs.length) + '" marker-end="url(#' + (b ? 'fnB' : 'fnA') + ')"/>';
      });
      var chip = function (v, side, k, n) {
        var cx = side ? 310 : 90, cy = yOf(k, n), cls = 'fn-chip' + (side ? ' o' : '') + (!side && st.sel === v ? ' sel' : '') + (!side && bad.indexOf(v) >= 0 ? ' bad' : '');
        var act = cfg.edit && !locked;
        return '<g class="' + cls + '" data-s="' + side + '" data-v="' + v + '"' + (act ? ' tabindex="0" role="button" aria-label="' + (side ? 'Output ' : 'Input ') + sg(v) + '"' : '') + '><rect x="' + (cx - 30) + '" y="' + (cy - 17) + '" width="60" height="34" rx="9"/><text x="' + cx + '" y="' + (cy + 6) + '" text-anchor="middle">' + sg(v) + '</text></g>';
      };
      ins.forEach(function (v, k) { h += chip(v, 0, k, ins.length); });
      outs.forEach(function (v, k) { h += chip(v, 1, k, outs.length); });
      pad.innerHTML = '<svg class="fn-svg" viewBox="0 0 ' + MW + ' ' + MH + '" role="img" aria-label="Mapping diagram. ' + arrowText() + '">' + h + '</svg>';
      if (cfg.edit && !locked) Array.prototype.forEach.call(pad.querySelectorAll('.fn-chip'), function (g) {
        var go = function () { tap(+g.getAttribute('data-s'), +g.getAttribute('data-v')); };
        g.addEventListener('click', go);
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      });
    }
    function arrowText() { return st.arrows.length ? 'Arrows: ' + st.arrows.map(function (a) { return sg(a[0]) + ' → ' + sg(a[1]); }).join(', ') + '.' : 'No arrows yet.'; }
    function tap(side, v) {
      if (!side) { st.sel = st.sel === v ? null : v; }
      else if (st.sel != null) {
        var k = -1; st.arrows.forEach(function (a, i) { if (a[0] === st.sel && a[1] === v) k = i; });
        if (k >= 0) st.arrows.splice(k, 1); else st.arrows.push([st.sel, v]);
        st.sel = null;
      } else { msg = 'Pick an input first, then its output.'; }
      draw(); var f = pad.querySelector('.fn-chip[data-s="' + side + '"][data-v="' + v + '"]'); if (f) f.focus();
    }

    /* ---- graph with a vertical line ---- */
    var GW = 360, L = 30, U = 25, g = cfg.g || { t: 'line', m: 1, b: 0 };
    function px(x) { return L + (x + 6) * U; } function py(y) { return L + (6 - y) * U; }
    function path() {
      var d = '', pen = false, t, x, y;
      var add = function (x, y) { if (Math.abs(y) > 7 || Math.abs(x) > 7) { pen = false; return; } d += (pen ? 'L' : 'M') + px(x).toFixed(1) + ',' + py(y).toFixed(1); pen = true; };
      if (g.t === 'side') { for (t = -7; t <= 7.001; t += 0.05) add(g.a * (t - g.k) * (t - g.k) + g.h, t); }
      else for (t = -7; t <= 7.001; t += 0.05) { x = t; y = g.t === 'line' ? g.m * x + g.b : g.t === 'parab' ? g.a * (x - g.h) * (x - g.h) + g.k : g.a * Math.abs(x - g.h) + g.k; add(x, y); }
      return d;
    }
    function hitPts(vx) {
      if (g.t === 'pts') return g.p.filter(function (p) { return p[0] === vx; }).map(function (p) { return p[1]; });
      if (g.t === 'side') { var q = (vx - g.h) / g.a; if (q < -1e-9) return []; var r = Math.sqrt(Math.max(0, q)); return r < 1e-9 ? [g.k] : [g.k - r, g.k + r]; }
      if (g.t === 'circle') { var d = g.r * g.r - (vx - g.h) * (vx - g.h); if (d < -1e-9) return []; var s2 = Math.sqrt(Math.max(0, d)); return s2 < 1e-9 ? [g.k] : [g.k - s2, g.k + s2]; }
      return [-F(g, vx, 0)];
    }
    function drawGraph() {
      var h = '<defs><clipPath id="fnClip"><rect x="' + px(-6) + '" y="' + py(6) + '" width="' + 12 * U + '" height="' + 12 * U + '"/></clipPath></defs>', v;
      for (v = -6; v <= 6; v++) {
        h += '<line class="fn-gl" x1="' + px(v) + '" y1="' + py(-6) + '" x2="' + px(v) + '" y2="' + py(6) + '"/><line class="fn-gl" x1="' + px(-6) + '" y1="' + py(v) + '" x2="' + px(6) + '" y2="' + py(v) + '"/>';
        if (v && v % 2 === 0) h += '<text class="fn-tk" x="' + px(v) + '" y="' + (py(0) + 15) + '" text-anchor="middle">' + sg(v) + '</text><text class="fn-tk" x="' + (px(0) - 5) + '" y="' + (py(v) + 4) + '" text-anchor="end">' + sg(v) + '</text>';
      }
      h += '<line class="fn-ax" x1="' + px(-6) + '" y1="' + py(0) + '" x2="' + px(6) + '" y2="' + py(0) + '"/><line class="fn-ax" x1="' + px(0) + '" y1="' + py(-6) + '" x2="' + px(0) + '" y2="' + py(6) + '"/>';
      h += '<text class="fn-al" x="' + (px(6) + 8) + '" y="' + (py(0) + 5) + '">x</text><text class="fn-al" x="' + (px(0) + 7) + '" y="' + (py(6) - 8) + '">y</text>';
      h += '<g clip-path="url(#fnClip)">';
      if (g.t === 'pts') g.p.forEach(function (p) { h += '<circle class="fn-pt" cx="' + px(p[0]) + '" cy="' + py(p[1]) + '" r="6"/>'; });
      else if (g.t === 'circle') h += '<circle class="fn-curve" cx="' + px(g.h) + '" cy="' + py(g.k) + '" r="' + g.r * U + '"/>';
      else h += '<path class="fn-curve" d="' + path() + '"/>';
      h += '</g>';
      if (!still) {
        h += '<line class="fn-vl" x1="' + px(st.vx) + '" y1="' + py(6.6) + '" x2="' + px(st.vx) + '" y2="' + py(-6.6) + '"/>';
        hitPts(st.vx).forEach(function (y) { if (Math.abs(y) <= 6.5) h += '<circle class="fn-hit" cx="' + px(st.vx) + '" cy="' + py(y) + '" r="7"/>'; });
        if (!locked) h += '<rect class="fn-vh" x="' + (px(st.vx) - 9) + '" y="' + (py(6.6) - 8) + '" width="18" height="16" rx="4"/>';
      }
      pad.innerHTML = '<svg class="fn-svg" viewBox="0 0 ' + GW + ' ' + (GW + 8) + '"' + (!locked ? ' tabindex="0" role="slider" aria-valuemin="-6" aria-valuemax="6" aria-valuenow="' + st.vx + '" aria-label="Vertical line. Drag it, or use the left and right arrow keys."' : ' role="img" aria-label="Graph on a coordinate grid"') + '>' + h + '</svg>';
      if (!locked) wireGraph();
    }
    function wireGraph() {
      var svg = pad.querySelector('svg'), drag = false;
      var at = function (e) { var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * GW / r.width; return Math.max(-6, Math.min(6, Math.round(((x - L) / U - 6) * 2) / 2)); };
      svg.addEventListener('pointerdown', function (e) { drag = true; try { svg.setPointerCapture(e.pointerId); } catch (er) { } move(at(e)); });
      svg.addEventListener('pointermove', function (e) { if (drag) move(at(e)); });
      svg.addEventListener('pointerup', function () { drag = false; });
      svg.addEventListener('keydown', function (e) { var d = { ArrowRight: 0.5, ArrowLeft: -0.5, ArrowUp: 0.5, ArrowDown: -0.5 }[e.key]; if (!d) return; e.preventDefault(); move(Math.max(-6, Math.min(6, st.vx + d))); });
    }
    function move(v) {
      if (v === st.vx) return; st.vx = v;
      // redraw only the line parts, so a drag keeps its pointer capture
      var svg = pad.querySelector('svg'), vl = svg.querySelector('.fn-vl'), vh = svg.querySelector('.fn-vh');
      vl.setAttribute('x1', px(v)); vl.setAttribute('x2', px(v)); if (vh) vh.setAttribute('x', px(v) - 9);
      Array.prototype.forEach.call(svg.querySelectorAll('.fn-hit'), function (c) { c.parentNode.removeChild(c); });
      hitPts(v).forEach(function (y) { if (Math.abs(y) <= 6.5) { var c = document.createElementNS(NS, 'circle'); c.setAttribute('class', 'fn-hit'); c.setAttribute('cx', px(v)); c.setAttribute('cy', py(y)); c.setAttribute('r', 7); svg.insertBefore(c, vh || null); } });
      svg.setAttribute('aria-valuenow', v); readout();
    }

    var msg = '';
    function readout() {
      if (cfg.noRead || still) { read.innerHTML = ''; return; }
      if (mode === 'vlt') { var n = hitPts(st.vx).filter(function (y) { return Math.abs(y) <= 6.5; }).length; read.innerHTML = 'The vertical line ' + X('x') + ' = ' + sg(st.vx) + ' crosses the graph at <b>' + n + '</b> point' + (n === 1 ? '' : 's') + '.'; return; }
      var t = msg || '';
      if (!t) {
        t = arrowText();
        if (cfg.edit && !locked) t += st.sel != null ? ' Input <b>' + sg(st.sel) + '</b> picked: now tap its output (tap an arrow\'s output again to remove it).' : ' Tap an input, then an output, to draw an arrow.';
        if (!cfg.hideVerdict && st.arrows.length) { var bd = badInputs(); t += bd.length ? ' <b>Input ' + sg(bd[0]) + ' has two outputs, so this is not a function.</b>' : ' Every input so far has one output.'; }
      }
      msg = ''; read.innerHTML = t;
    }
    function drawBtns() {
      btns.innerHTML = ''; if (locked || mode !== 'map' || !cfg.edit) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = '⟲ Clear arrows';
      b.onclick = function () { st.arrows = []; st.sel = null; draw(); }; btns.appendChild(b);
    }
    function draw() { if (mode === 'vlt') drawGraph(); else drawMap(); drawBtns(); readout(); }
    draw();
    return { node: node,
      get: function () { return { arrows: st.arrows.map(function (a) { return a.slice(); }), isFn: badInputs().length === 0, vx: st.vx, hits: mode === 'vlt' ? hitPts(st.vx).length : 0 }; },
      set: function (o) { if (o.arrows) st.arrows = o.arrows.map(function (a) { return a.slice(); }); if (o.vx != null) st.vx = o.vx; st.sel = null; draw(); },
      lock: function () { locked = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): a set of ordered pairs: the domain, and is it a function? level 2 (Developed): ordered pairs, and a
     graph with the vertical line test. level 3 (Deep, stretch): rules and real situations: does each input have one output? */
  var CHECK = function () {
    return { kind: 'decide', key: 'fn-check', type: 'mc', q: 'To decide whether a relation is a function, what do you check?',
      choices: ['Whether any input (' + X('x') + ') is paired with two different outputs', 'Whether any output (' + X('y') + ') appears more than once', 'Whether the ' + X('x') + '-values are in order'], ans: 0,
      hint: 'A function is like a fair machine: one button, one snack. Which part is the button?', why: 'A function gives each input exactly one output. Outputs are allowed to repeat.',
      trap: { choice: 1, say: 'Repeated outputs are fine (two buttons can give the same snack). Look at the inputs.' } };
  };
  var FNQ = ['Yes: every input has exactly one output', 'No: an input is paired with two different outputs', 'No: an output appears more than once'];
  function pairs(R, n, fn) {
    var xs = shuffle([-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8], R).slice(0, fn ? n : n - 1), ps = xs.map(function (x) { return [x, R.i(-3, 9)]; });
    if (fn) { if (R.f() < 0.7) ps[1][1] = ps[0][1]; }   // a repeated output, to test the trap
    else { var y2; do { y2 = R.i(-3, 9); } while (y2 === ps[0][1]); ps.push([ps[0][0], y2]); }
    var out = shuffle(ps, R);
    // keep the repeated input apart, so the two pairs are not side by side every time
    return out;
  }
  function fnSteps(ps, part) {
    var fn = isFnScan(ps), xs = distinct(ps.map(function (p) { return p[0]; }));
    var rep = xs.filter(function (x) { return outsOf(ps, x).length > 1; })[0];
    var ys = ps.map(function (p) { return p[1]; }), ry = ys.filter(function (y, i) { return ys.indexOf(y) !== i; })[0];
    var probeX = rep != null ? rep : ry != null ? ps.filter(function (p) { return p[1] === ry; })[0][0] : ps[0][0], no = outsOf(ps, probeX);
    var pfx = part ? 'Part 1: ' : '';
    return { fn: fn, xs: xs, steps: [
      { kind: 'do', type: 'num', q: pfx + 'Find every pair with input ' + sg(probeX) + '. How many <b>different</b> outputs does input ' + sg(probeX) + ' have?', ans: [no.length],
        hint: 'Read the first number of each pair. Which pairs start with ' + sg(probeX) + '?', why: 'Input ' + sg(probeX) + ' goes to ' + no.map(sg).join(' and ') + ': ' + (no.length > 1 ? 'two different outputs.' : 'just one output' + (ry != null && rep == null ? ' (another input shares it, which is fine).' : '.')),
        trap: { v: [ps.filter(function (p) { return p[1] === ps.filter(function (q) { return q[0] === probeX; })[0][1]; }).length].filter(function (v) { return v !== no.length; }), say: 'That counts the pairs with the same output. Count the outputs of this input instead.' } },
      { kind: 'do', type: 'mc', final: 1, q: pfx + 'Is the relation a function?', choices: FNQ, ans: fn ? 0 : 1,
        hint: 'Does any input point to two different outputs? (Outputs may repeat.)', why: fn ? 'Each input has exactly one output, so it is a function' + (ry != null ? ' (the output ' + sg(ry) + ' repeating is allowed).' : '.') : 'Input ' + sg(rep) + ' has two outputs (' + outsOf(ps, rep).map(sg).join(' and ') + '), so it is not a function.',
        trap: [{ choice: 2, say: 'Two inputs may share an output. A function only fails when one input has two outputs.' }, { choice: fn ? 1 : 0, say: fn ? 'Check again: does any input really appear with two different outputs?' : 'Look again at input ' + sg(rep) + '.' }] }
    ] };
  }
  function graphPick(R, fn) {
    if (fn) return R.pick([{ t: 'line', m: R.pick([-2, -1, 1, 2, 3]), b: R.i(-3, 3) }, { t: 'parab', a: R.pick([1, -1, 0.5]), h: R.i(-2, 2), k: R.i(-3, 3) }, { t: 'abs', a: R.pick([1, -1]), h: R.i(-2, 2), k: R.i(-2, 2) }]);
    return R.pick([{ t: 'side', a: R.pick([1, -1, 0.5, -0.5]), h: R.i(-2, 2), k: R.i(-2, 2) }, { t: 'circle', h: R.i(-1, 1), k: R.i(-1, 1), r: R.i(2, 4) }]);
  }
  var NAME = { line: 'a straight line', parab: 'a U-shaped curve', abs: 'a V shape', side: 'a U-shaped curve on its side', circle: 'a circle' };
  function probeOK(g) {
    var want = maxV(g), xs = g.t === 'side' ? [g.h + g.a] : g.t === 'circle' ? [g.h] : [-5, -2.5, 0, 1.5, 4], m = 0;
    xs.forEach(function (x) { m = Math.max(m, probe(g, x)); }); return m === want;
  }
  function gen(level, R) {
    var en = E(), eq = en.eq;
    if (level === 1) {
      var fn = R.f() < 0.5, ps = pairs(R, 4, fn), S = fnSteps(ps, false), nx = S.xs.length;
      return {
        q: 'Is the relation ' + rel(ps) + ' a function? How many inputs are in its domain?',
        fig: { manip: { mode: 'map', ins: S.xs.slice().sort(function (a, b) { return a - b; }), outs: distinct(ps.map(function (p) { return p[1]; })).sort(function (a, b) { return a - b; }), edit: true, hideVerdict: true } },
        steps: [CHECK(),
          { kind: 'do', type: 'num', final: 1, lab: 'Number of inputs in the domain =', q: 'The domain is the set of inputs. How many different inputs are there?', ans: [nx],
            hint: 'The inputs are the first numbers in the pairs. Count each different one once.', why: 'Domain: {' + S.xs.slice().sort(function (a, b) { return a - b; }).map(sg).join(', ') + '}, so ' + nx + ' inputs.',
            trap: [{ v: [ps.length].filter(function (v) { return v !== nx; }), say: 'An input that appears twice is still one input. Count each different first number once.' },
              { v: [distinct(ps.map(function (p) { return p[1]; })).length].filter(function (v) { return v !== nx; }), say: 'Those are the outputs (the range). The domain is the inputs: the first numbers.' }] },
          { kind: 'decide', key: 'fn-draw', type: 'mc', q: 'How can you see each input\'s outputs?', choices: ['Draw an arrow from each input to its output and look for an input with two arrows', 'Draw an arrow from each output back to the smallest input', 'Add up the outputs'], ans: 0,
            hint: 'Use the mapping diagram: one arrow per pair.', why: 'One arrow per pair. An input with two arrows to different outputs breaks the function.' }
        ].concat(S.steps),
        verify: function () { var d = {}; ps.forEach(function (p) { d[p[0]] = 1; }); return Object.keys(d).length === nx && isFnScan(ps) === fn; }
      };
    }
    if (level === 2) {
      var fn1 = R.f() < 0.5, ps2 = pairs(R, R.i(3, 4), fn1), S2 = fnSteps(ps2, true), fn2 = R.f() < 0.5, g = graphPick(R, fn2), mv = maxV(g), mh = maxH(g);
      return {
        q: 'Part 1: Is ' + rel(ps2) + ' a function?<br>Part 2: The graph shows ' + NAME[g.t] + '. Is the graph a function?',
        fig: { manip: { mode: 'vlt', g: g, vx: -5 } },
        steps: [CHECK()].concat(S2.steps).concat([
          { kind: 'decide', key: 'fn-vlt', type: 'mc', q: 'Part 2: which test tells you whether a graph is a function?', choices: ['The vertical line test: no vertical line crosses the graph more than once', 'The horizontal line test: no horizontal line crosses it more than once', 'Check that the graph goes through (0, 0)'], ans: 0,
            hint: 'On a graph the input is ' + X('x') + '. Every point with the same ' + X('x') + ' sits on one vertical line.', why: 'A vertical line is one input. Two crossings would mean one ' + X('x') + ' with two ' + X('y') + '-values.',
            trap: { choice: 1, say: 'A horizontal line is one output, and outputs may repeat. Use vertical lines.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Most crossings =', ownq: 'Part 2: the most points one vertical line can cross', q: 'Part 2: slide the vertical line across the graph. What is the greatest number of points one vertical line crosses?', ans: [mv],
            hint: 'Slide the red line slowly from left to right and watch the crossing points.', why: mv > 1 ? 'Some vertical lines cross ' + NAME[g.t] + ' at 2 points.' : 'Every vertical line crosses ' + NAME[g.t] + ' at just 1 point.',
            trap: { v: [mh].filter(function (v) { return v !== mv; }), say: 'That is what a horizontal line crosses. Slide a vertical line instead.' } },
          { kind: 'do', type: 'mc', final: 1, q: 'Part 2: Is the graph a function?', choices: ['Yes: every vertical line crosses it at most once', 'No: a vertical line crosses it twice', 'No: a horizontal line crosses it twice'], ans: fn2 ? 0 : 1,
            hint: 'Use your answer for the most crossings by a vertical line.', why: fn2 ? 'It passes the vertical line test, so it is a function.' : 'It fails the vertical line test: one ' + X('x') + ' has two ' + X('y') + '-values, so it is not a function.',
            trap: [{ choice: 2, say: 'Horizontal lines don\'t matter: outputs may repeat. Use a vertical line.' }, { choice: fn2 ? 1 : 0, say: fn2 ? 'Slide the vertical line again: does it ever cross twice?' : 'Some vertical line crosses twice. Look again.' }] }
        ]),
        verify: function () { return isFnScan(ps2) === fn1 && probeOK(g) && (mv === 1) === fn2; }
      };
    }
    // level 3: rules and situations
    var n = R.i(2, 9), sq = n * n, C = R.pick(CTX);
    return {
      q: 'Decide whether each rule is a function.<br>Rule A: the input is a number, and the output is its square.<br>Rule B: the input is a positive number, and the output is a number whose square is the input.<br>Rule C: ' + C.t,
      fig: { manip: { mode: 'map', ins: [-n, n, sq], outs: [-n, n, sq, sq * sq].filter(function (v, i, a) { return a.indexOf(v) === i; }).sort(function (a, b) { return a - b; }), edit: true, hideVerdict: true } },
      steps: [CHECK(),
        { kind: 'do', type: 'num', q: 'Rule A: what are the outputs for the inputs ' + sg(-n) + ' and ' + n + '?', ans: [sq, sq], hint: 'Square each input: a negative times a negative is positive.', why: eq('(' + sg(-n) + ')<sup>2</sup> = ' + sq) + eq(n + '<sup>2</sup> = ' + sq) + 'Two inputs share the output ' + sq + ', which is allowed.',
          trap: { v: [-sq], say: 'A negative number times itself is positive.' } },
        { kind: 'do', type: 'mc', final: 1, q: 'Is Rule A a function?', ownq: 'Rule A (the output is the square of the input): is it a function?', choices: FNQ, ans: 0, hint: 'Each input has exactly one square. Does it matter that two inputs share an output?', why: 'Every number has exactly one square, so Rule A is a function.',
          trap: { choice: 2, say: 'Two inputs sharing an output is fine. Rule A gives each input one output.' } },
        { kind: 'do', type: 'num', q: 'Rule B: how many numbers have a square of ' + sq + '?', ans: [2], hint: 'Try ' + n + ' and ' + sg(-n) + '.', why: eq(n + '<sup>2</sup> = ' + sq) + eq('(' + sg(-n) + ')<sup>2</sup> = ' + sq) + 'So the input ' + sq + ' has two outputs, ' + n + ' and ' + sg(-n) + '.',
          trap: { v: [1], say: 'A negative number squared is positive too: ' + sg(-n) + ' also works.' } },
        { kind: 'do', type: 'mc', final: 1, q: 'Is Rule B a function?', ownq: 'Rule B (the output is a number whose square is the input): is it a function?', choices: FNQ, ans: 1, hint: 'Use your count: how many outputs does the input ' + sq + ' have?', why: 'The input ' + sq + ' has two outputs (' + n + ' and ' + sg(-n) + '), so Rule B is not a function.',
          trap: { choice: 0, say: 'Look at the input ' + sq + ': it goes to two different outputs.' } },
        { kind: 'decide', key: 'fn-ctx', type: 'mc', q: 'Rule C: what question decides it?', choices: ['Can one input ever have two different outputs?', 'Can two inputs ever have the same output?', 'Are the outputs numbers?'], ans: 0, hint: 'Same test as always, just with words.', why: 'Ask: could one input have more than one output?' },
        { kind: 'do', type: 'mc', final: 1, q: 'Is Rule C a function?', ownq: 'Rule C: is it a function?', choices: ['Yes: each input has exactly one output', 'No: one input can have more than one output', 'No: two inputs can have the same output'], ans: C.fn ? 0 : 1, hint: 'Picture one input. Could it ever give two outputs?', why: C.why,
          trap: { choice: 2, say: 'Sharing an output is allowed. Only one input with two outputs breaks a function.' } }
      ],
      verify: function () {
        var A = [[-n, (-n) * (-n)], [n, n * n]], B = [[sq, Math.sqrt(sq)], [sq, -Math.sqrt(sq)]];
        return isFnScan(A) && !isFnScan(B) && Math.round(Math.sqrt(sq)) === n;
      }
    };
  }
  var CTX = [
    { t: 'the input is a student in your class, and the output is that student\'s birthday.', fn: true, why: 'Each student has exactly one birthday (two students sharing a birthday is fine), so Rule C is a function.' },
    { t: 'the input is a month, and the output is a student in your class born in that month.', fn: false, why: 'One month can match several students, so one input has more than one output: not a function.' },
    { t: 'the input is the number of $8 tickets bought, and the output is the total cost.', fn: true, why: 'Each number of tickets has exactly one total cost, so Rule C is a function.' },
    { t: 'the input is a time on Monday, and the output is the temperature outside at that time.', fn: true, why: 'At any one moment there is exactly one temperature, so Rule C is a function.' },
    { t: 'the input is a temperature, and the output is a time on Monday when it was that temperature.', fn: false, why: 'The same temperature can happen at several times, so one input can have more than one output: not a function.' },
    { t: 'the input is an age in years, and the output is the height of a student who is that age.', fn: false, why: 'Many students are 13, with different heights, so one input has many outputs: not a function.' },
    { t: 'the input is a library book, and the output is the number of pages in it.', fn: true, why: 'Each book has exactly one number of pages, so Rule C is a function.' },
    { t: 'the input is a last name, and the output is a student in the school with that last name.', fn: false, why: 'Several students can share a last name, so one input can have more than one output: not a function.' }
  ];
  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }

  SK['oa-functions'] = {
    id: 'oa-functions', area: 'OA', name: 'What a function is', full: 'What a function is',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'You press <b>B4</b> on a vending machine. Sometimes you get chips, and sometimes you get a cookie. Is something wrong with the machine?',
      choices: ['Yes: one button should always give the same snack', 'No: a machine can give anything', 'Only if two buttons give the same snack'], ans: 0,
      after: 'A fair machine gives each button exactly one snack. Two buttons giving the same snack is fine. That is a <b>function</b>: each input has exactly one output.'
    },
    notes: [
      { text: 'A function is a rule that gives each input exactly one output. Draw the arrows for the rule "add 3": tap an input, then its output.',
        manip: { mode: 'map', ins: [1, 2, 3], outs: [4, 5, 6, 7], edit: true },
        blank: { type: 'manip', check: function (s) { var want = { '1': 4, '2': 5, '3': 6 }; return s.arrows.length === 3 && s.arrows.every(function (a) { return want[a[0]] === a[1]; }); }, ans: '1 → 4, 2 → 5, 3 → 6', fill: function (m) { m.set({ arrows: [[1, 4], [2, 5], [3, 6]] }); }, no: 'Add 3 to each input: 1 → 4, 2 → 5 and 3 → 6. Use Clear arrows to start again.' },
        keep: 'Function: each input has <b>exactly one</b> output. "Add 3": 1 → 4, 2 → 5, 3 → 6.' },
      { text: 'Here is the relation {(2, 3), (4, 5), (2, 7)} as arrows. Input 2 points to two outputs.',
        manip: { mode: 'map', ins: [2, 4], outs: [3, 5, 7], arrows: [[2, 3], [4, 5], [2, 7]], hideVerdict: true },
        blank: { type: 'choose', choices: ['It is a function', 'It is not a function: input 2 has two outputs'], ans: 1, no: 'Input 2 goes to 3 and to 7: one input, two outputs.' },
        keep: '{(2, 3), (4, 5), (2, 7)} is <b>not</b> a function: input 2 has two outputs.' },
      { text: 'In {(1, 5), (2, 5), (3, 8)} two inputs share the output 5. True or false: it is not a function.',
        manip: { mode: 'map', ins: [1, 2, 3], outs: [5, 8], arrows: [[1, 5], [2, 5], [3, 8]], hideVerdict: true },
        blank: { type: 'choose', choices: ['True', 'False: each input still has one output'], ans: 1, no: 'Each input has one arrow. Outputs may repeat.' },
        keep: 'Trap: repeated outputs are fine. {(1, 5), (2, 5), (3, 8)} <b>is</b> a function.' },
      { text: 'The domain is the set of inputs; the range is the set of outputs. Use {(1, 5), (2, 5), (3, 8)}.',
        blank: { type: 'type', text: 'The domain has {{0}} numbers and the range has {{1}} numbers', ans: [3, 2], no: 'Domain {1, 2, 3}; range {5, 8} (list 5 once).' },
        keep: 'Domain = inputs ({{0}} numbers here). Range = outputs ({{1}} numbers here).' },
      { text: 'On a graph the input is ' + X('x') + '. All the points with one ' + X('x') + ' sit on one vertical line: drag the red line until it crosses this curve twice.',
        manip: { mode: 'vlt', g: { t: 'side', a: 0.5, h: -2, k: 0 }, vx: -5 },
        blank: { type: 'manip', check: function (s) { return s.hits >= 2; }, ans: 'a vertical line with two crossings', fill: function (m) { m.set({ vx: 2 }); }, no: 'Drag the line (or press → ) to the right of −2.' },
        keep: 'Vertical line test: if a vertical line crosses the graph twice, one ' + X('x') + ' has two ' + X('y') + '-values, so it is <b>not</b> a function.' },
      { text: 'Mia draws a horizontal line across ' + X('y') + ' = ' + X('x') + '<sup>2</sup> and it crosses twice, so she says it is not a function. Slide the vertical line. Is she right?',
        manip: { mode: 'vlt', g: { t: 'parab', a: 1, h: 0, k: -3 }, vx: -4 },
        blank: { type: 'choose', choices: ['Yes: two crossings means not a function', 'No: use vertical lines, and each one crosses only once'], ans: 1, no: 'A horizontal line is one output, and outputs may repeat. Every vertical line crosses once.' },
        keep: 'Trap: don\'t use a horizontal line. ' + X('y') + ' = ' + X('x') + '<sup>2</sup> passes the vertical line test: it is a function.' },
      { text: 'The vertical line test works for points too. These are (1, 2), (3, 4), (3, −1) and (−2, 5).',
        manip: { mode: 'vlt', g: { t: 'pts', p: [[1, 2], [3, 4], [3, -1], [-2, 5]] }, vx: -5 },
        blank: { type: 'type', text: 'The vertical line ' + X('x') + ' = {{0}} crosses two points', ans: [3], no: 'Two points share the input 3: (3, 4) and (3, −1).' },
        keep: 'Points (3, 4) and (3, −1) sit on ' + X('x') + ' = {{0}}, so those points are not a function.' }
    ],
    example: {
      q: 'Is {(−1, 4), (0, 2), (1, 4), (2, 6)} a function? What is its domain?',
      fig: { manip: { mode: 'map', ins: [-1, 0, 1, 2], outs: [2, 4, 6], arrows: [[-1, 4], [0, 2], [1, 4], [2, 6]], hideVerdict: true } },
      steps: [
        { type: 'mc', q: 'What do you check?', choices: ['Whether an input has two different outputs', 'Whether an output repeats', 'Whether the inputs are in order'], ans: 0 },
        { type: 'num', q: 'How many inputs are in the domain?', ans: [4] },
        { type: 'num', q: 'How many outputs does the input 1 have?', ans: [1] },
        { type: 'num', q: 'How many different numbers are in the range?', ans: [3] },
        { type: 'mc', q: 'Is it a function?', choices: ['Yes: each input has one output', 'No: the output 4 appears twice'], ans: 0 }
      ],
      whys: ['A function fails only when one input has two outputs.', 'Domain: {−1, 0, 1, 2}.', 'Input 1 has one arrow, to 4.', 'Range: {2, 4, 6}. The 4 is listed once.', 'Each input has one arrow. The output 4 is shared by −1 and 1, which is allowed.']
    },
    summaryTitle: 'What a function is'
  };
})();
