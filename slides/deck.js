/* Sandy Flats lesson slides: the projector deck engine.
   A lesson file (slides/u3-01.js …) calls SFA_DECK({...}) with its slides. slides.html?l=u3-01 shows it.

   Reveal model: every element with data-f="n" appears at step n of its slide. Next (Space, →, PageDown, a clicker or a
   click) reveals the next step, then moves to the next slide. Back (←) goes back one step.

   Game rounds (t: 'round') all follow the same routine, whatever the template:
     step 0 Scenario + Solve (a timer starts) · step 1 Commit (boards up / 1-4 fingers) · step 2 Defend · step 3 Reveal.
   Templates: liar (Spot the Liar), wire (Cut the Wire), heist (Museum Heist), vault (Crack the Vault), temple (Temple of
   Doom). In the four "pick 1 of 4" templates, clicking an option or pressing 1-4 plays what happens if the class chose
   it: a wrong choice gets its own funny consequence, the right one is the reveal. See slides/README.md. */
(function () {
  'use strict';
  var D = null, idx = 0, step = 0, steps = 0, stageEl, slideEl, scale = 1, muted = false;
  window.SFA_DECK = function (d) { D = d; };
  var ROUTE = ['Scenario', 'Solve', 'Commit', 'Defend', 'Reveal'];
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('sfa.slides.' + k)); localStorage.setItem('sfa.slides.' + k, JSON.stringify(v)); } catch (e) { return null; } }

  /* ---------- sound: small synthesized effects, no files ---------- */
  var AC = null;
  function ac() { if (muted) return null; try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
  function tone(f, d, o) {
    var c = ac(); if (!c) return; o = o || {}; var t = c.currentTime + (o.at || 0), g = c.createGain(), s = c.createOscillator();
    s.type = o.type || 'square'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + d);
    g.gain.setValueAtTime(o.vol || 0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(g); g.connect(c.destination); s.start(t); s.stop(t + d + 0.02);
  }
  function noise(d, o) {
    var c = ac(); if (!c) return; o = o || {}; var t = c.currentTime + (o.at || 0), n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0);
    for (var i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.setValueAtTime(o.f || 900, t); if (o.fto) f.frequency.exponentialRampToValueAtTime(o.fto, t + d);
    g.gain.setValueAtTime(o.vol || 0.3, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f); f.connect(g); g.connect(c.destination); s.start(t);
  }
  var SND = {
    tick: function () { tone(1200, 0.05, { vol: 0.04 }); },
    pop: function () { tone(500, 0.12, { to: 900, type: 'triangle', vol: 0.1 }); },
    commit: function () { tone(330, 0.15, { vol: 0.06 }); tone(440, 0.15, { at: 0.16, vol: 0.06 }); tone(660, 0.3, { at: 0.32, vol: 0.07 }); },
    drum: function () { for (var i = 0; i < 14; i++) noise(0.06, { at: i * 0.07, f: 600, vol: 0.18 + i * 0.01 }); noise(0.5, { at: 1.0, f: 3000, vol: 0.35 }); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.25, { at: i * 0.12, type: 'triangle', vol: 0.12 }); }); tone(1047, 0.6, { at: 0.5, type: 'triangle', vol: 0.1 }); },
    buzz: function () { tone(140, 0.5, { type: 'sawtooth', vol: 0.1 }); tone(110, 0.5, { at: 0.05, type: 'sawtooth', vol: 0.08 }); },
    boom: function () { noise(1.6, { f: 1200, fto: 60, vol: 0.6 }); tone(90, 0.8, { to: 30, type: 'sine', vol: 0.3 }); },
    snip: function () { noise(0.08, { f: 6000, vol: 0.3 }); tone(2200, 0.05, { at: 0.02, vol: 0.05 }); },
    alarm: function () { for (var i = 0; i < 6; i++) { tone(880, 0.22, { at: i * 0.45, type: 'square', vol: 0.06 }); tone(660, 0.22, { at: i * 0.45 + 0.22, type: 'square', vol: 0.06 }); } },
    zap: function () { tone(1400, 0.6, { to: 300, type: 'sawtooth', vol: 0.04 }); },
    rumble: function () { noise(2.4, { f: 180, vol: 0.7 }); },
    creak: function () { tone(90, 1.2, { to: 140, type: 'sawtooth', vol: 0.05 }); },
    click: function () { tone(1800, 0.03, { vol: 0.06 }); },
    whoosh: function () { noise(0.6, { f: 400, fto: 4000, vol: 0.2 }); },
    siren: function () { for (var i = 0; i < 4; i++) tone(700, 0.4, { at: i * 0.4, to: 1000, type: 'triangle', vol: 0.06 }); }
  };

  /* ---------- graphs ---------- */
  function gmap(o) {
    var x = o.x || [-5, 5], y = o.y || [-5, 5], w = o.w || 460, h = o.h || w * (y[1] - y[0]) / (x[1] - x[0]), p = o.pad == null ? 8 : o.pad;
    return { x: x, y: y, w: w, h: h, sx: function (v) { return p + (v - x[0]) / (x[1] - x[0]) * (w - 2 * p); }, sy: function (v) { return p + (y[1] - v) / (y[1] - y[0]) * (h - 2 * p); } };
  }
  // every item as polylines and points in data coordinates (used for drawing and for the laser)
  function shapes(o) {
    var M = gmap(o), out = [];
    (o.items || []).forEach(function (it) {
      var pl = [];
      if (it.fn) { var a = it.from != null ? it.from : M.x[0], b = it.to != null ? it.to : M.x[1], n = it.n || 160; for (var i = 0; i <= n; i++) { var xx = a + (b - a) * i / n, yy = it.fn(xx); if (isFinite(yy)) pl.push([xx, yy]); } }
      if (it.path) { var t0 = it.t[0], t1 = it.t[1], m = it.n || 220; for (var j = 0; j <= m; j++) pl.push(it.path(t0 + (t1 - t0) * j / m)); }
      if (it.seg) pl = it.seg.slice();
      if (it.vline != null) pl = [[it.vline, M.y[0]], [it.vline, M.y[1]]];
      out.push({ it: it, pl: pl, pts: it.pts || [] });
    });
    return out;
  }
  function G(o) {
    var M = gmap(o), s = '', st = o.step || 1, X = M.x, Y = M.y, dark = o.dark, ink = dark ? '#cfd5ff' : '#1b1f23';
    s += '<svg class="gr" width="' + M.w + '" height="' + M.h + '" viewBox="0 0 ' + M.w + ' ' + M.h + '">';
    s += '<defs><clipPath id="c' + (G.n = (G.n || 0) + 1) + '"><rect x="0" y="0" width="' + M.w + '" height="' + M.h + '"/></clipPath></defs>';
    var sx = o.stepX || st, sy = o.stepY || st;
    if (o.grid !== false) { s += '<g class="grid">'; for (var gx = Math.ceil(X[0] / sx) * sx; gx <= X[1]; gx += sx) s += '<line x1="' + M.sx(gx) + '" x2="' + M.sx(gx) + '" y1="' + M.sy(Y[0]) + '" y2="' + M.sy(Y[1]) + '"/>'; for (var gy = Math.ceil(Y[0] / sy) * sy; gy <= Y[1]; gy += sy) s += '<line y1="' + M.sy(gy) + '" y2="' + M.sy(gy) + '" x1="' + M.sx(X[0]) + '" x2="' + M.sx(X[1]) + '"/>'; s += '</g>'; }
    if (X[0] <= 0 && X[1] >= 0) s += '<line class="axis" x1="' + M.sx(0) + '" x2="' + M.sx(0) + '" y1="' + M.sy(Y[0]) + '" y2="' + M.sy(Y[1]) + '"/>';
    if (Y[0] <= 0 && Y[1] >= 0) s += '<line class="axis" y1="' + M.sy(0) + '" y2="' + M.sy(0) + '" x1="' + M.sx(X[0]) + '" x2="' + M.sx(X[1]) + '"/>';
    if (o.ticks) {
      var tx = o.ticks.x || o.ticks, ty = o.ticks.y || o.ticks;
      (tx.length ? tx : []).forEach(function (v) { s += '<text class="tick" x="' + M.sx(v) + '" y="' + (M.sy(Math.max(Y[0], 0)) + 22) + '" text-anchor="middle">' + v + '</text>'; });
      (ty.length ? ty : []).forEach(function (v) { if (v) s += '<text class="tick" x="' + (M.sx(Math.max(X[0], 0)) - 8) + '" y="' + (M.sy(v) + 6) + '" text-anchor="end">' + v + '</text>'; });
    }
    if (o.xl) s += '<text class="tick" x="' + M.w + '" y="' + (M.h + 26) + '" text-anchor="end">' + o.xl + '</text>';
    if (o.yl) s += '<text class="tick" x="0" y="-12">' + o.yl + '</text>';
    s += '<g clip-path="url(#c' + G.n + ')">';
    shapes(o).forEach(function (sh) {
      var it = sh.it, col = it.color || (dark ? '#5cc8ff' : '#0e6b70'), wd = it.w || 5;
      if (sh.pl.length) s += '<polyline points="' + sh.pl.map(function (p) { return M.sx(p[0]).toFixed(1) + ',' + M.sy(p[1]).toFixed(1); }).join(' ') + '" fill="none" stroke="' + col + '" stroke-width="' + wd + '" stroke-linecap="round" stroke-linejoin="round"' + (it.dash ? ' stroke-dasharray="12 10" opacity=".7"' : '') + '/>';
      (it.ends || []).forEach(function (e, k) { if (!e || !sh.pl.length) return; var q = k ? sh.pl[sh.pl.length - 1] : sh.pl[0];
        if (e === 'arrow') { var q2 = k ? sh.pl[sh.pl.length - 2] : sh.pl[1], ddx = M.sx(q[0]) - M.sx(q2[0]), ddy = M.sy(q[1]) - M.sy(q2[1]), dd = Math.hypot(ddx, ddy) || 1, ux = ddx / dd, uy = ddy / dd, tx = M.sx(q[0]) + ux * 6, ty = M.sy(q[1]) + uy * 6, L = 22, Wd = 11;
          s += '<path d="M' + tx.toFixed(1) + ',' + ty.toFixed(1) + ' L' + (tx - ux * L - uy * Wd).toFixed(1) + ',' + (ty - uy * L + ux * Wd).toFixed(1) + ' L' + (tx - ux * L + uy * Wd).toFixed(1) + ',' + (ty - uy * L - ux * Wd).toFixed(1) + 'Z" fill="' + col + '"/>'; return; }
        s += '<circle cx="' + M.sx(q[0]) + '" cy="' + M.sy(q[1]) + '" r="' + (it.r || 9) + '" fill="' + (e === 'open' ? (dark ? '#080b1a' : '#fff') : col) + '" stroke="' + col + '" stroke-width="4"/>'; });
      sh.pts.forEach(function (p, k) { var op = it.open && it.open[k]; s += '<circle cx="' + M.sx(p[0]) + '" cy="' + M.sy(p[1]) + '" r="' + (it.r || 10) + '" fill="' + (op ? (dark ? '#080b1a' : '#fff') : col) + '" stroke="' + col + '" stroke-width="4"/>'; });
      if (it.label) { var lp = it.at || sh.pl[sh.pl.length - 1] || sh.pts[0]; s += '<text class="lbl" fill="' + col + '" x="' + (M.sx(lp[0]) + (it.dx || 8)) + '" y="' + (M.sy(lp[1]) + (it.dy || -10)) + '">' + it.label + '</text>'; }
    });
    s += '</g><g class="fx"></g></svg>';
    return s;
  }
  // where the vertical line x = v meets the graph (data coordinates)
  function hitsAt(o, v) {
    var out = [];
    shapes(o).forEach(function (sh) {
      var pl = sh.pl;
      for (var i = 0; i + 1 < pl.length; i++) {
        var a = pl[i], b = pl[i + 1];
        if (a[0] === b[0]) { if (Math.abs(a[0] - v) < 1e-9) { out.push([v, Math.min(a[1], b[1])], [v, Math.max(a[1], b[1])]); } continue; }
        if ((a[0] - v) * (b[0] - v) <= 0) { var t = (v - a[0]) / (b[0] - a[0]); out.push([v, a[1] + t * (b[1] - a[1])]); }
      }
      sh.pts.forEach(function (p, k) { if (Math.abs(p[0] - v) < 1e-9 && !(sh.it.open && sh.it.open[k])) out.push(p); });
    });
    out.sort(function (p, q) { return p[1] - q[1]; });
    return out.filter(function (p, i) { return !i || Math.abs(p[1] - out[i - 1][1]) > 0.05; });
  }
  // sweep a laser across the svg inside `box`; stop at o.fail (a number) or sweep the whole way
  function laser(box, o, fail, done) {
    var svg = $('svg.gr', box); if (!svg) return; var M = gmap(o), fx = $('.fx', svg), beam = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    beam.setAttribute('class', 'beam'); beam.setAttribute('y1', M.sy(M.y[1])); beam.setAttribute('y2', M.sy(M.y[0])); fx.appendChild(beam);
    var a = M.x[0], b = fail == null ? M.x[1] : fail, t0 = null, dur = 1800 * (b - a) / (M.x[1] - M.x[0]) + 300;
    function fr(t) {
      if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / dur), v = a + (b - a) * k;
      beam.setAttribute('x1', M.sx(v)); beam.setAttribute('x2', M.sx(v));
      if (k < 1) return requestAnimationFrame(fr);
      if (fail == null) { beam.setAttribute('class', 'beam ok'); done && done(false); return; }
      hitsAt(o, fail).forEach(function (p) {
        var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('class', 'hit'); c.setAttribute('cx', M.sx(p[0])); c.setAttribute('cy', M.sy(p[1])); c.setAttribute('r', 13); fx.appendChild(c);
      });
      done && done(true);
    }
    requestAnimationFrame(fr);
  }

  /* ---------- characters (the films' cut-paper sprites, when available) ---------- */
  var COLORS = { zero: '#7a5cff', one: '#ff8a3d', gus: '#2f9e60', priya: '#e04f8f', marcus: '#2f7fd1' };
  var NAMES = { zero: 'Zero', one: 'One', gus: 'Gus', priya: 'Priya', marcus: 'Marcus' }, IMG = {};
  function fig(who) {
    if (!(who in IMG)) { IMG[who] = null; try { var sp = window.SFA_SPRITES && SFA_SPRITES.get(who); if (sp && sp.frames[0]) IMG[who] = sp.frames[0].toDataURL(); } catch (e) { } }
    return IMG[who] ? '<img alt="" src="' + IMG[who] + '">' : '<div class="ph" style="background:' + (COLORS[who] || '#666') + '">' + (NAMES[who] || who).charAt(0) + '</div>';
  }

  /* ---------- text helpers ---------- */
  var fN = 0;
  function F() { return ++fN; }
  // [[answer]] becomes a blank that fills in at the given step
  function blanks(s, f) { return String(s).replace(/\[\[(.+?)\]\]/g, function (_, a) { return '<span class="bk" data-f="' + f + '"><b>' + a + '</b></span>'; }); }
  function head(sl, kick) { return '<div class="top"><div><div class="kick">' + (kick || D.kick) + '</div><h2 class="h">' + sl.head + '</h2></div>' + (sl.side || '') + '</div>'; }
  function foot() { return '<div class="foot"><span>Grade 8 Math · Unit ' + D.unit + ' · Lesson ' + D.n + ' · ' + D.title + '</span><span>' + (idx + 1) + ' / ' + D.slides.length + '</span></div>'; }

  /* ---------- lesson slide types ---------- */
  var R = {};
  R.title = function (sl) {
    return '<div class="sl title"><div class="kick">Grade 8 Math · Unit ' + D.unit + ' · Lesson ' + D.n + '</div><h1 class="h">' + D.title + '</h1>' +
      '<div class="ican"><b>I can</b> ' + D.ican + '</div><div class="plan">' + (sl.plan || ['Notes · 5 min', 'Investigation · 25 min', 'Game', 'Exit question']).map(function (p) { return '<span>' + p + '</span>'; }).join('') + '</div>' +
      (sl.art ? '<div class="art">' + sl.art.map(function (w) { return '<div class="sus"><div class="fig">' + fig(w) + '</div></div>'; }).join('') + '</div>' : '') + '</div>';
  };
  R.hook = function (sl) {
    var f = F();
    return '<div class="sl">' + head(sl, sl.kick || 'Think first') + '<div style="display:grid;grid-template-columns:1fr auto;gap:40px;flex:1;align-items:center"><div style="display:flex;flex-direction:column;gap:24px"><div class="rqq" style="font-size:44px">' + sl.q + '</div>' +
      '<div class="board"><i>✍️</i> On your whiteboard</div><div class="box t fr" data-f="' + f + '"><div class="lab">' + (sl.alab || 'What we notice') + '</div>' + sl.a + '</div></div>' + (sl.graph ? G(sl.graph) : '') + '</div>' + foot() + '</div>';
  };
  R.notes = function (sl) {
    return '<div class="sl notes">' + head(sl, sl.kick || 'Notes · fill in as we go') + '<ol>' + sl.items.map(function (s, i) { var f = F(); return '<li><span class="n">' + (sl.start ? sl.start + i : i + 1) + '</span><span>' + blanks(s, f) + '</span></li>'; }).join('') + '</ol>' +
      (sl.box ? '<div class="box t fr" data-f="' + F() + '"><div class="lab">' + sl.box[0] + '</div>' + sl.box[1] + '</div>' : '') + foot() + '</div>';
  };
  R.picture = function (sl) {
    return '<div class="sl">' + head(sl, sl.kick || 'Picture it') + '<div class="panels" style="grid-template-columns:repeat(' + sl.panels.length + ',1fr)">' +
      sl.panels.map(function (p) { return '<div class="panel fr" data-f="' + F() + '">' + (p.graph ? G(p.graph) : p.html) + '<div class="cap">' + p.cap + '</div></div>'; }).join('') + '</div>' + (sl.note ? '<div class="box a fr" data-f="' + F() + '">' + sl.note + '</div>' : '') + foot() + '</div>';
  };
  R.example = function (sl) {
    var rows = sl.rows.map(function (r, i) { return '<tr class="fr' + (i === sl.rows.length - 1 ? ' big' : '') + '" data-f="' + F() + '"><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('');
    return '<div class="sl">' + head(sl, sl.kick || 'Worked example') + '<div class="prob">' + sl.prob + '</div><div class="ex"><table class="moves"><tr><th>' + (sl.c1 || 'Move I choose') + '</th><th>' + (sl.c2 || 'What it gives me') + '</th></tr>' + rows + '</table>' +
      (sl.graph ? '<div class="fr" data-f="' + (sl.graphAt === 0 ? 0 : F()) + '">' + G(sl.graph) + '</div>' : '') + '</div>' + (sl.hint ? '<div class="box a fr" data-f="' + F() + '"><div class="lab">Hint</div>' + sl.hint + '</div>' : '') + foot() + '</div>';
  };
  R.quick = function (sl) {
    var cols = sl.cols || sl.items.length;
    return '<div class="sl">' + head(sl, sl.kick || 'Your turn · on your notes') + '<div class="quick" style="grid-template-columns:repeat(' + cols + ',1fr)">' +
      sl.items.map(function (it) { var f = F(); return '<div class="it"><div class="l">' + it.l + '</div><div>' + it.q + '</div>' + (it.graph ? G(it.graph) : '') + '<div class="a bk2" data-f="' + f + '"><span>' + it.a + '</span></div></div>'; }).join('') + '</div>' + foot() + '</div>';
  };
  R.practice = function (sl) {
    var st = (sl.steps || []).map(function (s, i, A) { var last = i === A.length - 1; return '<div class="fr' + (last ? ' ans' : '') + '" data-f="' + F() + '">' + s + '</div>'; }).join('');
    return '<div class="sl">' + head(sl, sl.kick || 'Practice · work it out, then we check') + '<div class="prac"><div><div class="q"><span class="tag">' + (sl.tag || 'Problem') + '</span><br>' + sl.q + '</div>' +
      '<div class="board" style="margin-top:14px"><i>✍️</i> Whiteboards · show your moves</div><div class="steps">' + st + '</div></div>' + (sl.graph ? '<div' + (sl.graphLate ? ' class="fr" data-f="' + F() + '"' : '') + '>' + G(sl.graph) + '</div>' : '') + '</div>' + foot() + '</div>';
  };
  R.launch = function (sl) {
    return '<div class="sl">' + head(sl, 'Investigation · ' + (sl.minutes || 25) + ' min') + '<div class="launch"><div style="display:flex;flex-direction:column;gap:22px"><div class="sit"><b>The situation.</b> ' + sl.sit + '</div><ol>' + sl.tasks.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol></div>' +
      '<div class="box t" style="display:flex;flex-direction:column;gap:14px;align-items:flex-start"><div class="lab">Timer</div><div class="bigtimer" id="lt">' + (sl.minutes || 25) + ':00</div><div style="font-size:24px;color:var(--muted)">Press <b>T</b> to start the timer on screen. Notes pages ' + (sl.pages || '2 and 3') + '.</div>' +
      (sl.check ? '<div class="lab" style="margin-top:12px">Check yourself</div><ul class="check" style="margin:0;padding-left:28px">' + sl.check.map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ul>' : '') + '</div></div>' + foot() + '</div>';
  };
  R.discover = function (sl) { sl.kick = sl.kick || 'What did you discover?'; return R.notes(sl); };
  R.exit = function (sl) {
    var lv = [['em', 'Emerging'], ['dv', 'Developed'], ['dp', 'Deep']];
    return '<div class="sl exit">' + head(sl, 'Exit question · on paper, on your own') + '<div class="lv">' + sl.qs.map(function (q, i) { var f = F(); return '<div><span class="lvl ' + lv[i][0] + '">' + lv[i][1] + '</span><div>' + q[0] + '</div>' + (q[2] ? G(q[2]) : '') + '<div class="a fr" data-f="' + f + '">' + q[1] + '</div></div>'; }).join('') + '</div>' + foot() + '</div>';
  };
  /* Sweep: a line slides across the graph one stop per click. The axis fills in behind it, and at each end the slide
     shows what kind of end it is: closed dot (included, [ ]), open dot (not included, ( )), or an arrow (∞, always ( )).
     { t: 'sweep', head, mode: 'x' | 'y', graph, stops: [{ v, kind: 'closed' | 'open' | 'inf', side: 0 | 1, at: [x, y], title, say }], ans, ineq } */
  R.sweep = function (sl) {
    var n = sl.stops.length, y = sl.mode === 'y';
    var list = sl.stops.map(function (st, i) { return '<div class="swst fr ' + st.kind + '" data-f="' + (i + 1) + '"><b>' + st.title + '</b><span>' + st.say + '</span></div>'; }).join('');
    return '<div class="sl">' + head(sl, sl.kick || (y ? 'See it · sweep up and down for the range' : 'See it · sweep left to right for the domain')) + '<div class="swgrid"><div class="swg">' + G(Object.assign({ w: 600 }, sl.graph)) + '</div><div class="swside">' + (sl.q ? '<div class="swq">' + sl.q + '</div>' : '') + list +
      '<div class="box t fr swans" data-f="' + (n + 1) + '"><div class="lab">' + (y ? 'Range' : 'Domain') + '</div><div class="swbig">' + sl.ans + '</div>' + (sl.ineq ? '<div class="swin">' + sl.ineq + '</div>' : '') + '</div></div></div>' + foot() + '</div>';
  };
  var SWC = { line: '#D97706', band: '#6D28D9', yes: '#0F766E', no: '#B3261E', paper: '#fff' };
  function svgE(tag, at, par) { var e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (var k in at) e.setAttribute(k, at[k]); if (par) par.appendChild(e); return e; }
  function svgT(t, at, par) { var e = svgE('text', at, par); e.textContent = t; return e; }
  var STEP = {};
  STEP.sweep = function (root, sl, k, back) {
    var svg = $('.swg svg.gr', root); if (!svg) return;
    var o = Object.assign({ w: 600 }, sl.graph), HB = o.dark ? '#14121f' : '#fff', YES = o.dark ? '#5fd3b8' : SWC.yes, NO = o.dark ? '#ff8a80' : SWC.no, M = gmap(o), fx = $('.fx', svg), y = sl.mode === 'y', n = sl.stops.length;
    var lo = y ? M.y[0] : M.x[0], hi = y ? M.y[1] : M.x[1], ax = Math.min(Math.max(0, M.x[0]), M.x[1]), ay = Math.min(Math.max(0, M.y[0]), M.y[1]);
    function val(st) { return st.kind === 'inf' ? (st.side ? hi : lo) : st.v; }
    function P(v) { return y ? [M.sx(ax), M.sy(v)] : [M.sx(v), M.sy(ay)]; }
    if (!root._sw) {
      root._sw = { pos: lo, band: svgE('line', { stroke: SWC.band, 'stroke-width': 14, opacity: 0.55 }, fx), marks: svgE('g', {}, fx), pops: svgE('g', {}, fx), line: svgE('line', { stroke: SWC.line, 'stroke-width': 5, 'stroke-dasharray': '12 8' }, fx) };
    }
    var S = root._sw, from = S.pos, to = k === 0 ? lo : val(sl.stops[Math.min(k, n) - 1]), start = val(sl.stops[0]);
    function draw(v) {
      S.pos = v;
      if (y) { S.line.setAttribute('x1', M.sx(M.x[0])); S.line.setAttribute('x2', M.sx(M.x[1])); S.line.setAttribute('y1', M.sy(v)); S.line.setAttribute('y2', M.sy(v)); }
      else { S.line.setAttribute('y1', M.sy(M.y[0])); S.line.setAttribute('y2', M.sy(M.y[1])); S.line.setAttribute('x1', M.sx(v)); S.line.setAttribute('x2', M.sx(v)); }
      var on = k >= 1 && v >= start - 1e-9, a = P(start), b = P(v);
      S.band.setAttribute('x1', a[0]); S.band.setAttribute('y1', a[1]); S.band.setAttribute('x2', on ? b[0] : a[0]); S.band.setAttribute('y2', on ? b[1] : a[1]);
      S.line.setAttribute('stroke-dasharray', on ? 'none' : '12 8');
    }
    function marks(fresh) {
      while (S.marks.firstChild) S.marks.removeChild(S.marks.firstChild);
      while (S.pops.firstChild) S.pops.removeChild(S.pops.firstChild);
      sl.stops.slice(0, Math.min(k, n)).forEach(function (st, i) {
        var p = P(val(st)), brk = st.kind === 'closed' ? (st.side ? ']' : '[') : (st.side ? ')' : '('), lab = (st.kind === 'inf' ? (st.side ? '∞ ' : '−∞ ') : '') + brk;
        if (st.kind === 'inf') { var d = st.side ? 1 : -1; svgE('path', { d: y ? 'M' + p[0] + ',' + (p[1] - d * 10) + ' l-13,' + (d * 22) + ' l26,0Z' : 'M' + (p[0] + d * 10) + ',' + p[1] + ' l' + (-d * 22) + ',-13 l0,26Z', fill: SWC.band }, S.marks); }
        else svgE('circle', { cx: p[0], cy: p[1], r: 11, fill: st.kind === 'closed' ? SWC.band : SWC.paper, stroke: SWC.band, 'stroke-width': 5 }, S.marks);
        var inf = st.kind === 'inf', lx = y ? p[0] - 44 : inf ? p[0] + (st.side ? -62 : 62) : p[0] + (st.side ? 26 : -26), ly = y ? p[1] + (inf ? (st.side ? 56 : -30) : 13) : inf ? p[1] - 24 : p[1] + 14;
        svgT(lab, { x: lx, y: ly, 'text-anchor': 'middle', 'font-size': 40, 'font-weight': 700, fill: o.dark ? '#c4a5ff' : SWC.band, 'font-family': 'IBM Plex Mono,monospace', 'paint-order': 'stroke', stroke: HB, 'stroke-width': 6, 'class': i === k - 1 && fresh ? 'swpop' : '' }, S.marks);
        if (i !== k - 1 || !fresh) return;
        // the moment at this end
        if (st.at) {
          var gx = M.sx(st.at[0]), gy = M.sy(st.at[1]);
          if (st.kind === 'closed') { svgE('circle', { cx: gx, cy: gy, r: 14, fill: 'none', stroke: YES, 'stroke-width': 5, 'class': 'swpulse' }, S.pops); svgT('✓ included', { x: gx, y: gy - 26, 'text-anchor': 'middle', 'font-size': 28, 'font-weight': 700, fill: YES, 'paint-order': 'stroke', stroke: HB, 'stroke-width': 6 }, S.pops); }
          if (st.kind === 'open') { svgE('circle', { cx: gx, cy: gy, r: 15, fill: 'none', stroke: NO, 'stroke-width': 5, 'class': 'swshake' }, S.pops); svgE('circle', { cx: gx, cy: gy, r: 7, fill: NO, 'class': 'swfall' }, S.pops); svgT('✗ not included', { x: gx, y: gy - 26, 'text-anchor': 'middle', 'font-size': 28, 'font-weight': 700, fill: NO, 'paint-order': 'stroke', stroke: HB, 'stroke-width': 6 }, S.pops); }
        }
        if (st.kind === 'inf') { var f = svgT('∞', { x: p[0], y: p[1] - (y ? 0 : 30), 'text-anchor': 'middle', 'font-size': 56, 'font-weight': 700, fill: o.dark ? '#c4a5ff' : SWC.band, 'class': 'swfly' }, S.pops); f.style.setProperty('--dx', y ? '0px' : (st.side ? '90px' : '-90px')); f.style.setProperty('--dy', y ? (st.side ? '-90px' : '90px') : '0px'); }
        if (st.kind === 'closed') SND.pop(); else if (st.kind === 'open') SND.whoosh(); else SND.zap();
      });
    }
    cancelAnimationFrame(S.raf);
    if (back || from === to) { draw(to); marks(false); return; }
    marks(false); var t0 = null, dur = Math.min(1400, 400 + 900 * Math.abs(to - from) / (hi - lo));
    (function fr(t) { if (t0 == null) t0 = t; var q = Math.min(1, (t - t0) / dur), e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2; draw(from + (to - from) * e); if (q < 1) S.raf = requestAnimationFrame(fr); else marks(true); })(performance.now());
  };

  /* ---------- Unit 4: the balance scale and the clue plane (sfa-algebra.js) ----------
     balance: each click does the next move to both pans and writes the line it gives.
       { t: 'balance', head, q, eq: '3x + 5 = x + 13', moves: [['sub', 'x', 'Take x off both sides'], ['open'], ['div', '2']], dec, end }
     tilt: each click tries the next value of x; every x tile shows it and the scale tips unless both sides are equal.
       { t: 'tilt', head, q, eq, xs: [2, 5, -1], end }
     clue: each click tests the next point in the clues (✓ dot or ✗ ring), draws a clue's line, or rings where they meet.
       { t: 'clue', head, q, graph, clues: [{ a, b, c } or { m, b, y: 1 }], steps: [{ pt: [3, 2], c: [0] }, { line: 0 }, { meet: [8, 4] }], end } */
  var ALG = function () { return window.SFA_ALG; };
  function bmv(m) { var A = ALG(); return { op: m[0], v: m[0] === 'add' || m[0] === 'sub' ? A.parseSide(m[1])[0] : m[1] != null ? A.qparse(m[1]) : null }; }
  function beq(S, dec) { return ALG().eqHtml(S, dec).replace(' = ', '<span class="q"> = </span>'); }
  R.balance = function (sl) {
    var A = ALG(), S = A.parseEq(sl.eq), n = sl.moves.length, rows = '';
    sl.moves.forEach(function (m, i) { var mv = bmv(m); S = A.apply(S, mv.op, mv.v); rows += '<div class="bmv fr" data-f="' + (i + 1) + '"><span class="bt">' + (m[2] || (mv.op === 'open' ? 'Open the brackets' : mv.op === 'collect' ? 'Collect like terms' : A.tagOf(mv.op, mv.v, sl.dec))) + '</span><span class="be">' + beq(S, sl.dec) + '</span></div>'; });
    return '<div class="sl">' + head(sl, sl.kick || 'See it · on the balance') + '<div class="balgrid"><div class="balL"><div class="bscale"></div><div class="aeq beq"></div></div><div class="balR">' + (sl.q ? '<div class="swq">' + sl.q + '</div>' : '') +
      '<div class="bmv start"><span class="bt">Start</span><span class="be">' + beq(A.parseEq(sl.eq), sl.dec) + '</span></div>' + rows + (sl.end ? '<div class="box t fr bend" data-f="' + (n + 1) + '">' + sl.end + '</div>' : '') + '</div></div>' + foot() + '</div>';
  };
  function bScale(root) { if (!root._b) root._b = { sc: ALG().Scale($('.bscale', root), { max: 1.5 }), k: -1 }; return root._b; }
  function bsnd(n) { if (n === 'coin') SND.pop(); else SND.click(); }
  STEP.balance = function (root, sl, k, back) {
    var A = ALG(), B = bScale(root), n = sl.moves.length, S = A.parseEq(sl.eq), eqEl = $('.beq', root);
    for (var i = 0; i < Math.min(k, n); i++) { var mv = bmv(sl.moves[i]); if (i === k - 1 && !back && B.k === k - 1 && B.S) { var from = B.S; B.S = A.play(B.sc, from, mv.op, mv.v, sl.dec, { draw: function (st, o) { B.sc.draw(st, Object.assign({ dec: sl.dec }, o)); eqEl.innerHTML = beq(st, sl.dec); }, sfx: bsnd }).after; B.k = k; return; } S = A.apply(S, mv.op, mv.v); }
    B.sc.gen = (B.sc.gen || 0) + 1; B.S = S; B.k = k; B.sc.draw(S, { dec: sl.dec }); eqEl.innerHTML = beq(S, sl.dec);
    if (k === n + 1 && !back) SND.win();
  };
  R.tilt = function (sl) {
    var A = ALG(), S = A.parseEq(sl.eq), Q = A.Q;
    var rows = sl.xs.map(function (x, i) {
      var v = Q(x), l = A.ev(S.L, v), r = A.ev(S.R, v), ok = l.n === r.n && l.d === r.d;
      return '<div class="bmv tl fr ' + (ok ? 'ok' : 'no') + '" data-f="' + (i + 1) + '"><span class="bt">x = ' + A.qtxt(v) + '</span><span class="be">' + A.subst(S.L, v) + ' = <b>' + A.qtxt(l) + '</b>&nbsp;&nbsp;·&nbsp;&nbsp;' + A.subst(S.R, v) + ' = <b>' + A.qtxt(r) + '</b> ' + (ok ? '<i>✓ balanced</i>' : '<i>✗ not balanced</i>') + '</span></div>';
    }).join('');
    return '<div class="sl">' + head(sl, sl.kick || 'Test it · try values of x') + '<div class="balgrid"><div class="balL"><div class="bscale"></div><div class="aeq beq"></div></div><div class="balR">' + (sl.q ? '<div class="swq">' + sl.q + '</div>' : '') +
      '<div class="bmv start"><span class="bt">Equation</span><span class="be">' + beq(S) + '</span></div>' + rows + (sl.end ? '<div class="box t fr bend" data-f="' + (sl.xs.length + 1) + '">' + sl.end + '</div>' : '') + '</div></div>' + foot() + '</div>';
  };
  STEP.tilt = function (root, sl, k, back) {
    var A = ALG(), B = bScale(root), S = A.parseEq(sl.eq), eqEl = $('.beq', root), x = sl.xs[Math.min(k, sl.xs.length) - 1];
    if (k === 0) { B.sc.draw(S); B.sc.tilt(0); eqEl.innerHTML = beq(S); return; }
    var v = A.Q(x), l = A.ev(S.L, v), r = A.ev(S.R, v), d = l.n / l.d - r.n / r.d, ok = Math.abs(d) < 1e-9;
    B.sc.draw(S, { val: A.qtxt(v) }); B.sc.tilt(ok ? 0 : -Math.max(-12, Math.min(12, d * 1.5 + (d > 0 ? 3 : -3))));
    eqEl.innerHTML = A.subst(S.L, v) + '<span class="q"> ' + (ok ? '=' : '≠') + ' </span>' + A.subst(S.R, v);
    if (!back && k <= sl.xs.length) { if (ok) SND.pop(); else SND.creak(); }
  };
  var CLC = ['#1D4ED8', '#C2410C'];
  R.clue = function (sl) {
    var A = ALG(), tag = ['A', 'B'];
    var cl = sl.clues.map(function (c, i) { return '<div class="cleq"><span class="ctag" style="background:' + CLC[i] + '">' + tag[i] + '</span>' + A.clueTxt(c) + (c.say ? ' <small>' + c.say + '</small>' : '') + '</div>'; }).join('');
    var rows = sl.steps.map(function (st, i) {
      var h;
      if (st.pt) { h = '<b>(' + st.pt.join(', ').replace(/-/g, '−') + ')</b> ' + (st.c || [0]).map(function (ci) { var r = A.clueSub(sl.clues[ci], st.pt[0], st.pt[1]); return '<span class="cs ' + (r.ok ? 'ok' : 'no') + '">' + (sl.clues.length > 1 ? tag[ci] + ': ' : '') + r.s + (r.ok ? ' ✓' : ' ✗') + '</span>'; }).join((st.c || [0]).length > 1 ? '<br>' : ' '); }
      else if (st.line != null) h = st.say || 'All the ✓ points lie on one line. Every point on it works.';
      else h = st.say || '(' + st.meet.join(', ') + ') is on both lines: it makes both true.';
      return '<div class="clrow fr" data-f="' + (i + 1) + '">' + h + '</div>';
    }).join('');
    return '<div class="sl">' + head(sl, sl.kick || 'Test it · put the numbers in') + '<div class="swgrid"><div class="swg clg">' + G(Object.assign({ w: 560 }, sl.graph)) + '</div><div class="swside">' + (sl.q ? '<div class="swq">' + sl.q + '</div>' : '') + cl + rows +
      (sl.end ? '<div class="box t fr" data-f="' + (sl.steps.length + 1) + '">' + sl.end + '</div>' : '') + '</div></div>' + foot() + '</div>';
  };
  function clueSeg(c, M) {
    var P = [], X = M.x, Y = M.y, f = function (x) { return c.y ? c.m * x + c.b : (c.c - c.a * x) / c.b; };
    if (c.y || c.b) { P.push([X[0], f(X[0])], [X[1], f(X[1])]); if (f(X[0]) !== f(X[1])) [Y[0], Y[1]].forEach(function (y) { P.push([c.y ? (y - c.b) / c.m : (c.c - c.b * y) / c.a, y]); }); }
    else P.push([c.c / c.a, Y[0]], [c.c / c.a, Y[1]]);
    P = P.filter(function (p) { return p[0] >= X[0] - 1e-9 && p[0] <= X[1] + 1e-9 && p[1] >= Y[0] - 1e-9 && p[1] <= Y[1] + 1e-9; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    return P.length > 1 ? [P[0], P[P.length - 1]] : null;
  }
  STEP.clue = function (root, sl, k, back) {
    var A = ALG(), svg = $('.clg svg.gr', root); if (!svg) return; var o = Object.assign({ w: 560 }, sl.graph), M = gmap(o), fx = $('.fx', svg);
    while (fx.firstChild) fx.removeChild(fx.firstChild);
    var upto = sl.steps.slice(0, k).map(function (st, i) { return [st, i]; });
    upto.filter(function (p) { return p[0].line != null; }).concat(upto.filter(function (p) { return p[0].line == null; })).forEach(function (pr) {
      var st = pr[0], i = pr[1], fresh = i === k - 1 && !back;
      if (st.line != null) { var sg = clueSeg(sl.clues[st.line], M); if (!sg) return; var L = svgE('line', { x1: M.sx(sg[0][0]), y1: M.sy(sg[0][1]), x2: M.sx(sg[1][0]), y2: M.sy(sg[1][1]), stroke: CLC[st.line], 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.85 }, fx); if (fresh) { var len = Math.hypot(M.sx(sg[1][0]) - M.sx(sg[0][0]), M.sy(sg[1][1]) - M.sy(sg[0][1])); L.setAttribute('stroke-dasharray', len); L.style.setProperty('--len', len); L.setAttribute('class', 'cldraw'); SND.whoosh(); } var top = sg[0][1] >= sg[1][1] ? sg[0] : sg[1]; svgT(['A', 'B'][st.line], { x: M.sx(top[0]) + (top === sg[1] ? -30 : 14), y: Math.min(M.h - 30, M.sy(top[1]) + 34), 'font-size': 30, 'font-weight': 800, fill: CLC[st.line], 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 6 }, fx); return; }
      if (st.meet) { var mx = M.sx(st.meet[0]), my = M.sy(st.meet[1]); svgE('circle', { cx: mx, cy: my, r: 16, fill: '#6D28D9', stroke: '#fff', 'stroke-width': 4 }, fx); svgE('circle', { cx: mx, cy: my, r: 16, fill: 'none', stroke: '#6D28D9', 'stroke-width': 5, 'class': fresh ? 'swpulse' : '' }, fx); svgT('(' + st.meet.join(', ') + ')', { x: mx + 22, y: my - 18, 'font-size': 30, 'font-weight': 800, fill: '#6D28D9', 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 6 }, fx); if (fresh) SND.win(); return; }
      var ok = (st.c || [0]).every(function (ci) { return A.clueOk(sl.clues[ci], st.pt[0], st.pt[1]); }), px = M.sx(st.pt[0]), py = M.sy(st.pt[1]), col = ok ? '#0F766E' : '#B3261E';
      if (ok) svgE('circle', { cx: px, cy: py, r: 11, fill: col, stroke: '#fff', 'stroke-width': 3, 'class': fresh ? 'swpop' : '' }, fx);
      else { svgE('circle', { cx: px, cy: py, r: 11, fill: '#fff', stroke: col, 'stroke-width': 4, 'class': fresh ? 'swshake' : '' }, fx); svgT('✗', { x: px, y: py + 7, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: col }, fx); }
      if (fresh) { if (ok) SND.pop(); else SND.buzz(); }
    });
  };

  R.text = function (sl) { return '<div class="sl">' + head(sl, sl.kick) + '<div style="font-size:38px;flex:1">' + sl.html + '</div>' + foot() + '</div>'; };

  /* ---------- game slides ---------- */
  R.gintro = function (sl) {
    var how = [['1', 'Look at the scenario.'], ['2', 'Solve it on your own: whiteboard or paper.'], ['3', sl.commit || 'Commit: hold up 1, 2, 3 or 4 fingers.'], ['4', 'Defend it: one person explains why.'], ['5', 'Then we see what happens…']];
    return '<div class="sl dark gtitle" style="justify-content:center;gap:30px"><div class="kick">Whole-class game · ' + sl.rounds + ' rounds</div><div class="gname">' + sl.name + '</div><div class="gtag">' + sl.tag + '</div>' +
      '<div class="why" style="max-width:1200px">' + sl.story + '</div><div class="how">' + how.map(function (h) { return '<div><b>' + h[0] + '</b><span>' + h[1] + '</span></div>'; }).join('') + '</div>' +
      (sl.art ? '<div class="art" style="position:absolute;right:80px;bottom:60px;display:flex;gap:6px;align-items:flex-end">' + sl.art.map(function (w) { return '<div class="sus"><div class="fig" style="height:230px">' + fig(w) + '</div></div>'; }).join('') + '</div>' : '') + '</div>';
  };
  R.gend = function (sl) {
    return '<div class="sl dark" style="justify-content:center;align-items:center;text-align:center;gap:24px"><div class="kick">Game over</div><div class="gname">' + (sl.name || 'Case closed!') + '</div><div class="why" style="max-width:1100px">' + (sl.say || 'Add up the crew points. Press S to show the scoreboard.') + '</div>' +
      (sl.big ? '<div class="box" style="background:rgba(255,255,255,.08);border-color:var(--gold);color:#fff;max-width:1200px;font-size:36px"><div class="lab" style="color:var(--gold)">The big idea</div>' + sl.big + '</div>' : '') + '</div>';
  };

  function routeBar(k) { return '<div class="route">' + ROUTE.map(function (r, i) { var cur = k === 0 ? (i <= 1 ? 1 : 0) : (i === k + 1); var was = !cur && i < (k === 0 ? 0 : k + 1); return (i ? '<i>›</i>' : '') + '<span class="' + (cur ? 'on' : was ? 'was' : '') + '" data-r="' + i + '">' + r + '</span>'; }).join('') + '</div>'; }
  var T = {}; // templates: render(sl) → html; reveal(root, sl); pick(root, sl, i)
  R.round = function (sl) {
    var tp = T[sl.tpl];
    return '<div class="sl dark round tpl-' + sl.tpl + '"><div class="rhead"><div class="rnd">' + (sl.label || 'Round') + '</div><div class="rt">' + routeBar(0) + '</div></div>' + tp.render(sl) + '<div class="ribbon hidden"></div>' + '</div>';
  };
  function whyBox(sl, vd) { return '<div class="whybox"><div class="vd">' + (vd || '✓') + '</div><div style="flex:1">' + sl.why + '</div>' + (sl.whyG ? G(Object.assign({}, sl.whyG, { w: 190, dark: true, pad: 4, ticks: null })) : '') + '</div>'; }
  function confetti(n) { var c = mk('div', 'confetti'), cols = ['#ffc94a', '#3bff8a', '#ff5d8f', '#5cc8ff', '#fff']; for (var i = 0; i < (n || 120); i++) { var p = mk('i'); p.style.left = Math.random() * 100 + '%'; p.style.background = cols[i % 5]; p.style.animationDuration = (1.6 + Math.random() * 1.8) + 's'; p.style.animationDelay = Math.random() * 0.6 + 's'; c.appendChild(p); } stageEl.appendChild(c); setTimeout(function () { c.remove(); }, 4200); }
  function smoke() { var c = mk('div', 'smoke'); for (var i = 0; i < 26; i++) { var p = mk('i'), s = 260 + Math.random() * 380; p.style.width = p.style.height = s + 'px'; p.style.left = (Math.random() * 1600 - s / 2) + 'px'; p.style.top = (Math.random() * 900 - s / 2) + 'px'; p.style.animationDelay = Math.random() * 0.5 + 's'; c.appendChild(p); } stageEl.appendChild(c); setTimeout(function () { c.remove(); }, 3600); }
  function boomWord(word, sub) { var b = mk('div', 'boomword', word + (sub ? '<small>' + sub + '</small>' : '')); stageEl.appendChild(b); setTimeout(function () { b.remove(); }, 2500); }
  function shake() { slideEl.classList.remove('shake'); void slideEl.offsetWidth; slideEl.classList.add('shake'); }
  function siren() { var s = mk('div', 'siren'); slideEl.appendChild(s); setTimeout(function () { s.remove(); }, 3200); }
  function addWhy(root, sl, vd) { if ($('.whybox', root)) return; var w = mk('div'); w.innerHTML = whyBox(sl, vd); root.appendChild(w.firstChild); }

  /* Spot the Liar: four suspects, one false statement */
  T.liar = {
    render: function (sl) {
      return '<div class="case"><div class="file">' + (sl.file || 'Case file') + '</div><div class="eq">' + sl.eq + '</div><div class="rq" style="font-size:32px;color:#c9c6ef">' + (sl.ask || 'Three are telling the truth. Who is lying?') + '</div></div>' +
        '<div class="lineup" style="grid-template-columns:repeat(' + sl.opts.length + ',1fr)">' + sl.opts.map(function (o, i) {
          return '<div class="sus" data-o="' + i + '"><div class="said">' + o.say + '</div><div class="fig">' + fig(o.who) + '</div><div class="nm"><i>' + (i + 1) + '</i>' + (NAMES[o.who] || o.who) + '</div></div>';
        }).join('') + '</div>';
    },
    pick: function (root, sl, i) {
      if (i === sl.ans) return reveal(root);
      var s = $$('.sus', root)[i]; if (!s || $('.halo', s)) return; SND.buzz();
      s.insertAdjacentHTML('beforeend', '<div class="halo"></div><div class="badge ok">Innocent!</div>');
    },
    reveal: function (root, sl) {
      var L = $('.lineup', root), s = $$('.sus', root)[sl.ans]; SND.siren(); siren();
      L.classList.add('shown'); s.classList.add('liar'); s.insertAdjacentHTML('beforeend', '<div class="stamp">LIAR!</div><div class="cuffs">🔗</div>');
      setTimeout(function () { addWhy(root, sl, 'The truth'); }, 900);
    }
  };

  /* Cut the Wire: a countdown on the bomb, four wires, cut the right one */
  var WC = ['#e5383b', '#2f7fd1', '#f2c230', '#2f9e60'], WN = ['Red', 'Blue', 'Yellow', 'Green'];
  function bombSVG() {
    return '<svg viewBox="0 0 400 420" width="400" height="420"><path d="M250 70 q40 -50 90 -30" stroke="#8a6d2b" stroke-width="10" fill="none"/><circle cx="345" cy="38" r="12" fill="#ffc94a" class="fuse"/>' +
      '<rect x="215" y="60" width="70" height="50" rx="8" fill="#2c2f38"/><circle cx="200" cy="240" r="175" fill="#22252e"/><circle cx="140" cy="170" r="40" fill="#3a3f4d" opacity=".7"/></svg><div class="readout">1:00</div>';
  }
  function wirePath(i, cut) {
    var y = 55, c = WC[i];
    if (!cut) return '<path d="M-110 ' + (y + (1.5 - i) * 30) + ' L0 ' + y + ' C 80 ' + (y - 50 + i * 30) + ', 180 ' + (y + 50 - i * 30) + ', 300 ' + y + '" stroke="' + c + '" stroke-width="16" fill="none" stroke-linecap="round"/>';
    return '<path d="M-110 ' + (y + (1.5 - i) * 30) + ' L0 ' + y + ' C 60 ' + (y - 40) + ', 100 ' + (y + 20) + ', 130 ' + (y + 40) + '" stroke="' + c + '" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M175 ' + (y + 40) + ' C 200 ' + (y + 20) + ', 240 ' + (y - 10) + ', 300 ' + y + '" stroke="' + c + '" stroke-width="16" fill="none" stroke-linecap="round"/>';
  }
  var BOOMS = ['Just smoke… and very messy hair.', 'Your eyebrows will grow back.', 'The snack machine is now covered in laban.', 'Confetti everywhere. Gus is not happy.', 'The bomb tech needs a new hat.', 'Doctor Undefined is laughing somewhere.'];
  // a graph in a wire round (sl.g), and the line that sweeps it at the reveal (sl.sweep: { mode, stops } as in a sweep slide)
  function wgOpts(sl) { return Object.assign({ x: [-6, 6], y: [-6, 6], w: 540, h: 540, step: 1, dark: true, ticks: { x: [-4, -2, 2, 4], y: [-4, -2, 2, 4] } }, sl.g); }
  function wireSweep(root, sl) {
    if (!sl.g || !sl.sweep) return;
    var ps = { mode: sl.sweep.mode, graph: wgOpts(sl), stops: sl.sweep.stops }, k = 0;
    (function go() { if (!document.body.contains(root)) return; STEP.sweep(root, ps, k); if (k++ < ps.stops.length) setTimeout(go, k === 1 ? 500 : 1900); })();
  }
  T.wire = {
    render: function (sl) {
      return '<div class="rq">' + sl.q + '</div><div class="bombzone' + (sl.g ? ' wg' : '') + '">' + (sl.g ? '<div class="swg wgraph">' + G(wgOpts(sl)) + '</div>' : '') + '<div class="bomb">' + bombSVG() + '</div><div class="wires">' + sl.opts.map(function (o, i) {
        return '<div class="wire" data-o="' + i + '" style="--wc:' + WC[i] + '"><svg viewBox="0 0 300 110">' + wirePath(i) + '</svg><div class="card"><span class="wn">' + (i + 1) + ' · ' + WN[i] + '</span><span>' + o + '</span></div></div>';
      }).join('') + '</div></div>';
    },
    enter: function (root, sl) { var r = $('.readout', root), left = sl.sec || 60; clearInterval(T.wire.iv); function show() { r.textContent = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2); } show(); T.wire.iv = setInterval(function () { if (r.classList.contains('safe') || !document.body.contains(r)) return clearInterval(T.wire.iv); if (left > 1) { left--; show(); if (left <= 10) SND.tick(); } else r.classList.add('blink'); }, 1000); },
    cut: function (root, i) { var w = $$('.wire', root)[i]; if (!w || w.classList.contains('cut')) return null; w.classList.add('cut'); $('svg', w).innerHTML = wirePath(i, true); w.insertAdjacentHTML('beforeend', '<div class="spark">✨</div>'); SND.snip(); return w; },
    pick: function (root, sl, i) {
      if (i === sl.ans) return reveal(root);
      if (!T.wire.cut(root, i)) return;
      setTimeout(function () { SND.boom(); smoke(); shake(); boomWord('BOOM!', (sl.boom && sl.boom[i]) || BOOMS[(idx + i) % BOOMS.length]); }, 250);
    },
    reveal: function (root, sl) {
      var r = $('.readout', root); clearInterval(T.wire.iv); var w = T.wire.cut(root, sl.ans) || $$('.wire', root)[sl.ans]; w.classList.add('good');
      setTimeout(function () { r.classList.remove('blink'); r.classList.add('safe'); r.textContent = 'SAFE'; SND.win(); confetti(); addWhy(root, sl, 'Defused!'); wireSweep(root, sl); }, 400);
    }
  };

  /* Museum Heist: four display cases; the vertical laser alarm only stays quiet on a function */
  T.heist = {
    render: function (sl) {
      return '<div class="rq">' + (sl.q || 'Which case can the agent open? The laser scans straight up and down. If it ever touches the graph twice, the alarm goes off.') + '</div><div class="cases">' + sl.opts.map(function (o, i) {
        var g = Object.assign({ w: 320, dark: true }, o.g); return '<div class="case4" data-o="' + i + '"><span class="optn">' + (i + 1) + '</span><div class="plaque">' + (o.name || 'Case ' + (i + 1)) + '</div>' + G(g) + '</div>';
      }).join('') + '</div><div class="agent">🕵️</div>';
    },
    scan: function (root, sl, i, cb) {
      var c = $$('.case4', root)[i], o = sl.opts[i]; if (!c || c.dataset.done) return; c.dataset.done = 1;
      laser(c, Object.assign({ w: 320, dark: true }, o.g), o.fail, function (bad) {
        if (bad) { c.classList.add('alarm'); c.insertAdjacentHTML('beforeend', '<div class="badge bad">ALARM</div>'); } else { c.classList.add('safe'); c.insertAdjacentHTML('beforeend', '<div class="badge ok">SAFE</div>'); }
        cb && cb(bad, c);
      });
    },
    pick: function (root, sl, i) {
      if (i === sl.ans) return reveal(root);
      SND.zap(); T.heist.scan(root, sl, i, function (bad, c) { SND.alarm(); siren(); c.insertAdjacentHTML('beforeend', '<div class="cage"></div>'); });
    },
    reveal: function (root, sl) {
      SND.zap(); var bad = 0;
      sl.opts.forEach(function (_, i) { T.heist.scan(root, sl, i, function (b, c) { if (b) bad++; if (i === sl.ans) { c.insertAdjacentHTML('beforeend', '<div class="gem">💎</div>'); setTimeout(function () { SND.win(); confetti(80); addWhy(root, sl, 'Got it!'); }, 900); } }); });
    }
  };

  /* Crack the Vault: three problems give the three numbers of the combination */
  T.vault = {
    render: function (sl) {
      return '<div class="rq">Solve all three. The answers, in order, are the combination.</div><div class="vaultzone"><div class="vbox"><div class="inside"><div class="pz">' + sl.prize[0] + '</div><div class="pt">' + sl.prize[1] + '</div></div>' +
        '<div class="vdoor"><div class="dials">' + sl.qs.map(function () { return '<div>??</div>'; }).join('') + '</div><div class="wheel"></div></div></div><div class="vqs">' + sl.qs.map(function (q, i) {
          return '<div class="vq"><span class="dn">Dial ' + (i + 1) + '</span>' + q.q + '<div class="w hidden">' + q.w + '</div></div>';
        }).join('') + '</div></div>';
    },
    reveal: function (root, sl) {
      var ds = $$('.dials div', root), vq = $$('.vq', root), door = $('.vdoor', root);
      sl.qs.forEach(function (q, i) {
        setTimeout(function () {
          var n = 0, iv = setInterval(function () { ds[i].textContent = Math.floor(Math.random() * 90 + 10); SND.click(); if (++n > 9) { clearInterval(iv); ds[i].textContent = q.a; ds[i].classList.add('set'); SND.pop(); vq[i].classList.add('done'); $('.w', vq[i]).classList.remove('hidden'); } }, 70);
        }, i * 1300);
      });
      setTimeout(function () { door.classList.add('spin'); SND.creak(); }, sl.qs.length * 1300 + 300);
      setTimeout(function () { door.classList.add('open'); SND.drum(); }, sl.qs.length * 1300 + 1500);
      setTimeout(function () { (sl.prize[2] === 'sad' ? SND.buzz : SND.win)(); if (sl.prize[2] !== 'sad') confetti(90); }, sl.qs.length * 1300 + 2700);
    }
  };

  /* Temple of Doom: four doors, one leads to the treasure */
  var DOOM = [['🪨', 'BOULDER!'], ['🐍', 'Snakes. Why is it always snakes?'], ['🕷️', 'Giant spider. It wants a hug.'], ['🦇', 'Bats! So many bats.'], ['🐊', 'A crocodile having lunch.'], ['🦂', 'A scorpion. A desert classic.']];
  T.temple = {
    render: function (sl) {
      return '<div class="rq">' + sl.q + '</div><div class="temple">' + sl.opts.map(function (o, i) {
        return '<div class="door" data-o="' + i + '"><div class="behind"></div><div class="slab"><span class="gl">' + (i + 1) + '</span>' + (o.g ? G(Object.assign({ w: 240 }, o.g)) : '') + '<span>' + (o.t != null ? o.t : o) + '</span></div></div>';
      }).join('') + '</div>';
    },
    open: function (root, i, good, sl) {
      var d = $$('.door', root)[i]; if (!d || d.classList.contains('open')) return null;
      var b = $('.behind', d), k = (sl.doom && sl.doom[i] != null) ? sl.doom[i] : (i + (sl.seed || 0)) % DOOM.length;
      b.innerHTML = good ? '<div class="bz">💰</div>Treasure!' : '<div class="bz">' + DOOM[k][0] + '</div>' + DOOM[k][1];
      if (good) d.classList.add('good'); d.classList.add('open'); SND.creak(); return k;
    },
    pick: function (root, sl, i) {
      if (i === sl.ans) return reveal(root);
      var k = T.temple.open(root, i, false, sl); if (k == null) return;
      setTimeout(function () {
        if (k === 0) { SND.rumble(); shake(); var b = mk('div', 'boulder'), r = mk('div', 'run', '🏃'); slideEl.appendChild(r); slideEl.appendChild(b); setTimeout(function () { b.remove(); r.remove(); }, 2600); }
        else SND.buzz();
      }, 900);
    },
    reveal: function (root, sl) { T.temple.open(root, sl.ans, true, sl); setTimeout(function () { SND.win(); confetti(); addWhy(root, sl, 'Safe!'); }, 1000); }
  };

  function svgEl(n, a) { var e = document.createElementNS('http://www.w3.org/2000/svg', n); for (var k in a) e.setAttribute(k, a[k]); return e; }
  function cardHTML(o, g) { if (o == null) return ''; if (typeof o !== 'object') return String(o); return (o.g ? G(Object.assign({}, g || {}, o.g)) : '') + (o.t != null ? '<div class="mt">' + o.t + '</div>' : ''); }

  /* Zombie Checkpoint: four travellers at the gate; stop the one that does not belong (flip: let in the only one that does) */
  var HUMAN = ['Very offended. Wants to see a manager.', 'Was just tired from the bus.', 'Is a dentist. Has very normal teeth.', 'Asks for a refund on your gate.', 'Is Gus’s cousin. Gus will hear about this.', 'Only wanted a karak tea.'];
  T.zombie = {
    render: function (sl) {
      return '<div class="rq">' + (sl.q || 'One traveller is a zombie: it is <b>not linear</b>. Who do you stop at the gate?') + '</div><div class="gate">' + sl.opts.map(function (o, i) {
        return '<div class="trav" data-o="' + i + '"><span class="optn">' + (i + 1) + '</span><div class="pp"><div class="pph">Passport · traveller ' + (i + 1) + '</div><div class="ppc">' + cardHTML(o, { w: 250, h: 190, pad: 6 }) + '</div></div><div class="face">🧍</div></div>';
      }).join('') + '</div>';
    },
    mark: function (root, i, zed) {
      var t = $$('.trav', root)[i]; if (!t || t.dataset.done) return null; t.dataset.done = 1;
      t.classList.add(zed ? 'zed' : 'human'); $('.face', t).textContent = zed ? '🧟' : '🙋';
      t.insertAdjacentHTML('beforeend', '<div class="badge ' + (zed ? 'bad">ZOMBIE!' : 'ok">HUMAN') + '</div>'); return t;
    },
    pick: function (root, sl, i) {
      if (i === sl.ans) return reveal(root);
      var t = T.zombie.mark(root, i, !!sl.flip); if (!t) return;
      if (sl.flip) { SND.buzz(); shake(); setTimeout(function () { boomWord('AAARGH!', 'You let a zombie in. It wants your lunch.'); }, 300); }
      else { SND.buzz(); t.insertAdjacentHTML('beforeend', '<div class="tline">' + HUMAN[(idx + i) % HUMAN.length] + '</div>'); setTimeout(function () { boomWord('🧟', 'The zombie got one step closer…'); }, 700); }
    },
    reveal: function (root, sl) {
      var t = T.zombie.mark(root, sl.ans, !sl.flip) || $$('.trav', root)[sl.ans];
      if (sl.flip) { t.classList.add('good'); SND.win(); confetti(); t.insertAdjacentHTML('beforeend', '<div class="tline">The only human. Welcome!</div>'); }
      else { SND.siren(); siren(); t.insertAdjacentHTML('beforeend', '<div class="net"></div>'); setTimeout(function () { SND.win(); confetti(70); }, 1100); }
      setTimeout(function () { addWhy(root, sl, sl.flip ? 'Let in!' : 'Caught!'); }, 900);
    }
  };

  /* Roller Coaster Engineer: the stations are fixed points; only the right equation's track goes through all of them */
  T.coaster = {
    go: function (sl) { return Object.assign({ w: 560, h: 430, dark: true }, sl.g, { items: [{ pts: sl.pts, color: '#ffc94a', r: 12 }] }); },
    render: function (sl) {
      return '<div class="rq">' + sl.q + '</div><div class="coast"><div class="cg">' + G(T.coaster.go(sl)) + '</div><div class="plans">' + sl.opts.map(function (o, i) {
        return '<div class="tplan" data-o="' + i + '"><span class="optn">' + (i + 1) + '</span><div class="bp">Track plan ' + (i + 1) + '</div><div class="pe">' + o.t + '</div></div>';
      }).join('') + '</div></div>';
    },
    ride: function (root, sl, i, cb) {
      var o = sl.opts[i], go = T.coaster.go(sl), M = gmap(go), svg = $('.cg svg.gr', root); if (!svg || svg.dataset.busy) return; svg.dataset.busy = 1;
      var clip = $('g[clip-path]', svg), fx = $('.fx', svg), f = function (x) { return o.m * x + o.b; }, x0 = M.x[0], x1 = M.x[1], pts = [];
      $$('.trk,.cart', svg).forEach(function (e) { e.remove(); });
      for (var j = 0; j <= 80; j++) { var xx = x0 + (x1 - x0) * j / 80; pts.push(M.sx(xx).toFixed(1) + ',' + M.sy(f(xx)).toFixed(1)); }
      clip.appendChild(svgEl('polyline', { points: pts.join(' '), 'class': 'trk' + (i === sl.ans ? ' ok' : '') }));
      var cart = svgEl('text', { 'class': 'cart', 'text-anchor': 'middle' }); cart.textContent = '🚋'; fx.appendChild(cart);
      var lo = M.y[0], hi = M.y[1], t0 = null, dur = 2600; SND.whoosh();
      function fr(t) {
        if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / dur), x = x0 + (x1 - x0) * k, y = Math.max(lo, Math.min(hi, f(x)));
        cart.setAttribute('x', M.sx(x)); cart.setAttribute('y', M.sy(y) - 8);
        if (k < 1) return requestAnimationFrame(fr);
        svg.dataset.busy = ''; var miss = sl.pts.filter(function (p) { return Math.abs(f(p[0]) - p[1]) > (sl.tol || 1e-6); }).length; cb(miss, cart, svg, M);
      }
      requestAnimationFrame(fr);
    },
    pick: function (root, sl, i) {
      if (i === sl.ans) return reveal(root);
      var c = $$('.tplan', root)[i]; if (!c || c.dataset.done) return; c.dataset.done = 1;
      T.coaster.ride(root, sl, i, function (miss, cart) {
        cart.classList.add('fly'); SND.boom(); shake(); c.classList.add('bad'); c.insertAdjacentHTML('beforeend', '<div class="badge bad">Missed ' + miss + ' station' + (miss === 1 ? '' : 's') + '</div>');
        boomWord('AAAAH!', (sl.boom && sl.boom[i]) || ['The riders landed in the fountain.', 'The cart is now in orbit.', 'Gus wants his money back.', 'The riders are fine. Their hats are not.'][(idx + i) % 4]);
      });
    },
    reveal: function (root, sl) {
      var c = $$('.tplan', root)[sl.ans]; c.classList.add('good');
      T.coaster.ride(root, sl, sl.ans, function (miss, cart, svg, M) {
        sl.pts.forEach(function (p) { $('.fx', svg).appendChild(svgEl('circle', { 'class': 'hit ok', cx: M.sx(p[0]), cy: M.sy(p[1]), r: 18 })); });
        SND.win(); confetti(); addWhy(root, sl, 'Smooth ride!');
      });
    }
  };

  /* Ridiculous Race: two racers (functions in any form); bet on the answer, then watch the race */
  var RC = ['#ffc94a', '#5cc8ff'], EXCUSE = ['Gus stopped for shawarma.', 'One racer took a selfie with a camel.', 'Somebody went the wrong way. Very confidently.', 'A cat walked onto the track. Everyone stopped to pet it.', 'The referee was asleep.', 'Doctor Undefined moved the finish line.'];
  T.race = {
    pos: function (sl, v) { var r = sl.range || [0, 100]; return Math.max(0, Math.min(100, (v - r[0]) / (r[1] - r[0]) * 100)); },
    render: function (sl) {
      var marks = (sl.marks || []).map(function (v) { return '<span class="mk" style="left:' + T.race.pos(sl, v) + '%">' + v + '</span>'; }).join('');
      return '<div class="rq">' + sl.q + '</div><div class="racers">' + sl.racers.map(function (r, j) { return '<div class="rc" style="--rc:' + RC[j] + '"><div class="rn">' + r.icon + ' ' + r.name + '</div><div class="rs">' + r.show + '</div></div>'; }).join('') + '</div>' +
        '<div class="track"><div class="lanes">' + sl.racers.map(function (r, j) { return '<div class="lane" style="--rc:' + RC[j] + '"><span class="ln">' + r.name + '</span><div class="runner" style="left:' + T.race.pos(sl, r.f(0)) + '%">' + r.icon + '</div></div>'; }).join('') +
        (sl.finish != null ? '<div class="fin" style="left:' + T.race.pos(sl, sl.finish) + '%"></div>' : '') + '<div class="marks">' + marks + '</div></div><div class="clock">' + (sl.tl || 't') + ' = 0</div></div>' +
        '<div class="bets">' + sl.opts.map(function (o, i) { return '<div class="bet" data-o="' + i + '"><span class="optn">' + (i + 1) + '</span>' + o + '</div>'; }).join('') + '</div>';
    },
    pick: function (root, sl, i) {
      if (i === sl.ans) return reveal(root);
      var b = $$('.bet', root)[i]; if (!b || b.dataset.done) return; b.dataset.done = 1; b.classList.add('lost'); SND.buzz();
      b.insertAdjacentHTML('beforeend', '<div class="badge bad">LOST BET</div>'); boomWord('NOPE!', EXCUSE[(idx + i) % EXCUSE.length]);
    },
    reveal: function (root, sl) {
      var rs = $$('.runner', root), ck = $('.clock', root), b = $$('.bet', root)[sl.ans], T1 = sl.T, t0 = null, dur = sl.dur || 4500, met = false;
      root.classList.add('racing'); SND.drum();
      function fr(t) {
        if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / dur), tt = T1 * k;
        sl.racers.forEach(function (r, j) { rs[j].style.left = T.race.pos(sl, r.f(tt)) + '%'; });
        ck.textContent = (sl.tl || 't') + ' = ' + (Math.round(tt * 10) / 10) + (sl.tu ? ' ' + sl.tu : '');
        if (sl.meet != null && !met && tt >= sl.meet) { met = true; SND.pop(); var m = mk('div', 'meet', sl.meetText || 'CAUGHT UP!'); $('.track', root).appendChild(m); }
        if (k < 1) return requestAnimationFrame(fr);
        ck.textContent = (sl.tl || 't') + ' = ' + T1 + (sl.tu ? ' ' + sl.tu : ''); b.classList.add('won'); SND.win(); confetti(); addWhy(root, sl, sl.vd || 'Winner!');
      }
      setTimeout(function () { requestAnimationFrame(fr); }, 900);
    }
  };

  /* Terrible Magician: "Is THIS your graph?" Only the right card makes the rabbit appear */
  var FLOP = [['🐔', 'A chicken. That is not a rabbit.'], ['🧦', 'One old sock. Ew.'], ['🐸', 'A frog. It looks annoyed.'], ['💨', 'Smoke. The magician has run away.'], ['🥔', 'A potato. Again.'], ['🕊️', 'A pigeon. It flew into the lights.']];
  T.magic = {
    render: function (sl) {
      return '<div class="rq">' + sl.q + '</div><div class="magic"><div class="mag' + (sl.qg ? ' wg' : '') + '">' + (sl.qg ? '<div class="qg">' + G(Object.assign({ w: 300, h: 210, pad: 8, grid: false }, sl.qg)) + '</div>' : '<div class="mfig">' + fig(sl.who || 'zero') + '</div>') + '<div class="hat">🎩<div class="out"></div></div><div class="ml">' + (sl.mag || 'The Great Zero') + '</div></div><div class="cards4">' + sl.opts.map(function (o, i) {
        return '<div class="mcard" data-o="' + i + '"><span class="optn">' + (i + 1) + '</span>' + cardHTML(o, { w: 300, h: 190, pad: 8, grid: false }) + '</div>';
      }).join('') + '</div></div>';
    },
    pull: function (root, html, cls) { var o = $('.hat .out', root); o.className = 'out ' + (cls || ''); o.innerHTML = html; void o.offsetWidth; o.classList.add('up'); },
    pick: function (root, sl, i) {
      if (i === sl.ans) return reveal(root);
      var c = $$('.mcard', root)[i]; if (!c || c.dataset.done) return; c.dataset.done = 1; c.classList.add('flop');
      var f = FLOP[(idx + i) % FLOP.length]; SND.creak(); T.magic.pull(root, '<b>' + f[0] + '</b>');
      setTimeout(function () { SND.buzz(); boomWord('Ta… da?', f[1]); }, 700);
    },
    reveal: function (root, sl) {
      var c = $$('.mcard', root)[sl.ans]; c.classList.add('ta'); SND.drum();
      setTimeout(function () { T.magic.pull(root, '<b>🐇</b>', 'win'); SND.win(); confetti(); boomWord('TA-DA!'); }, 1200);
      setTimeout(function () { addWhy(root, sl, 'The trick!'); }, 2000);
    }
  };

  /* Monster Mutation: g(x) = f(x) + k. Pick the mutant; the reveal slides the monster up or down by k */
  var MUT = [['🦆', 'It turned into a rubber duck.'], ['👀', 'It grew six extra eyes. Still wrong.'], ['🦄', 'A unicorn?! That is not a translation.'], ['🍮', 'It melted into a pudding.'], ['🌵', 'It is a cactus now. Ouch.'], ['🐙', 'Tentacles. So many tentacles.']];
  T.mutate = {
    go: function (sl) { return Object.assign({ w: 440, h: 400, dark: true }, sl.g, { items: [{ fn: sl.f, color: '#3bff8a', w: 6, label: sl.fl || 'f', at: sl.fat }] }); },
    render: function (sl) {
      var small = Object.assign({}, sl.g, { w: 250, h: 160, dark: true, pad: 4, ticks: null, xl: null, yl: null });
      return '<div class="rq">' + sl.q + '</div><div class="mlab"><div class="tank"><div class="tl">🧪 The lab · <span style="color:#3bff8a">' + (sl.ft || 'f(x)') + '</span></div>' + G(T.mutate.go(sl)) + '</div><div class="muts">' + sl.opts.map(function (o, i) {
        return '<div class="mut" data-o="' + i + '"><span class="optn">' + (i + 1) + '</span>' + cardHTML(o, small) + '</div>';
      }).join('') + '</div></div>';
    },
    pick: function (root, sl, i) {
      if (i === sl.ans) return reveal(root);
      var c = $$('.mut', root)[i]; if (!c || c.dataset.done) return; c.dataset.done = 1; c.classList.add('bad');
      var f = MUT[(idx + i) % MUT.length]; c.insertAdjacentHTML('beforeend', '<div class="blob">' + f[0] + '</div>'); SND.zap(); shake();
      setTimeout(function () { SND.buzz(); boomWord('MUTATION FAILED', f[1]); }, 500);
    },
    reveal: function (root, sl) {
      var go = T.mutate.go(sl), M = gmap(go), svg = $('.tank svg.gr', root), clip = $('g[clip-path]', svg), c = $$('.mut', root)[sl.ans], pts = [];
      c.classList.add('good'); var gf = sl.gf || function (x) { return sl.f(x) + sl.k; }, src = sl.k != null ? sl.f : gf;
      for (var j = 0; j <= 120; j++) { var xx = M.x[0] + (M.x[1] - M.x[0]) * j / 120; pts.push(M.sx(xx).toFixed(1) + ',' + M.sy(src(xx)).toFixed(1)); }
      var pl = svgEl('polyline', { points: pts.join(' '), 'class': 'mutl' }); clip.appendChild(pl); SND.zap();
      if (sl.k != null) { var px = sl.k * (M.h - 2 * (go.pad == null ? 8 : go.pad)) / (M.y[1] - M.y[0]); setTimeout(function () { SND.whoosh(); pl.style.transform = 'translateY(' + (-px) + 'px)'; }, 400); }
      else pl.classList.add('grow');
      setTimeout(function () { SND.win(); confetti(); addWhy(root, sl, 'Mutated!'); }, 2200);
    }
  };

  // the four steps of a round
  function roundStep(root, sl, k) {
    var rt = $('.rt', root); if (rt) rt.innerHTML = routeBar(Math.min(k, 3));
    var rb = $('.ribbon', root);
    if (k === 1) { stopTimer(); SND.commit(); rb.className = 'ribbon'; var c = 3; rb.innerHTML = '<div>' + (sl.commit || (T[sl.tpl].pick ? 'Hold up 1, 2, 3 or 4 fingers' : 'Boards up! Write the combination')) + ' <span class="cd">3</span><small>On my signal: everyone, at the same time.</small></div>'; var iv = setInterval(function () { var e = $('.cd', rb); if (!e) return clearInterval(iv); c--; if (c > 0) { e.textContent = c; SND.tick(); } else { e.textContent = 'NOW!'; SND.pop(); clearInterval(iv); } }, 900); }
    else if (k === 2) { rb.className = 'ribbon def'; rb.innerHTML = '<div>Defend it!<small>' + (sl.defend || 'One person explains: “I think it is … because …”') + '</small></div>'; }
    else rb.className = 'ribbon hidden';
    if (k >= 3 && !root.dataset.revealed) reveal(root);
  }
  function reveal(root) {
    var sl = D.slides[idx]; if (root.dataset.revealed) return; root.dataset.revealed = 1; stopTimer();
    var rb = $('.ribbon', root); if (rb) rb.className = 'ribbon hidden'; var rt = $('.rt', root); if (rt) rt.innerHTML = routeBar(3);
    if (step < 3) { step = 3; }
    T[sl.tpl].reveal(root, sl);
  }

  /* ---------- navigation ---------- */
  function render(back) {
    var sl = D.slides[idx]; fN = 0; G.n = 0;
    stageEl.querySelectorAll('.confetti,.smoke,.boomword').forEach(function (e) { e.remove(); });
    var html = R[sl.t](sl); var w = mk('div'); w.innerHTML = html; var el = w.firstChild;
    if (back) el.classList.add('back');
    if (slideEl) slideEl.remove(); stageEl.insertBefore(el, stageEl.firstChild); slideEl = el;
    if (sl.t === 'round') { steps = 3; } else { steps = 0; $$('[data-f]', el).forEach(function (e) { steps = Math.max(steps, +e.dataset.f); }); }
    step = back ? (sl.t === 'round' ? 0 : steps) : 0;
    apply.back = !!back; apply(); apply.back = false;
    if (sl.t === 'round') { if (T[sl.tpl].enter) T[sl.tpl].enter(el, sl); if (sl.tpl !== 'wire') startTimer(sl.sec || (sl.tpl === 'vault' ? 120 : 60)); else stopTimer(); }
    $$('[data-o]', el).forEach(function (o) { o.addEventListener('click', function (e) { e.stopPropagation(); pick(+o.dataset.o); }); });
    try { history.replaceState(null, '', '#' + (idx + 1)); } catch (e) { }
    $('#pos').textContent = (idx + 1) + ' / ' + D.slides.length;
    $('#tn').innerHTML = '<b>Teacher notes · slide ' + (idx + 1) + '</b><br>' + (sl.say || (sl.t === 'round' ? 'Next: Commit → Defend → Reveal. Before the reveal, click (or press 1–4) the answer the class picked to play its consequence.' : 'No notes for this slide.'));
    $$('#ov button').forEach(function (b, i) { b.classList.toggle('cur', i === idx); });
  }
  function apply() {
    var sl = D.slides[idx];
    if (sl.t === 'round') return roundStep(slideEl, sl, step);
    $$('[data-f]', slideEl).forEach(function (e) { e.classList.toggle('on', +e.dataset.f <= step); });
    if (STEP[sl.t]) STEP[sl.t](slideEl, sl, step, apply.back);
    else if (step > 0) { var nw = $$('[data-f="' + step + '"]', slideEl); if (nw.length) SND.pop(); }
  }
  function pick(i) { var sl = D.slides[idx]; if (sl.t !== 'round' || !T[sl.tpl].pick || !sl.opts || i >= sl.opts.length) return; if (slideEl.dataset.revealed) return; T[sl.tpl].pick(slideEl, sl, i); }
  function next() { if (step < steps) { step++; apply(); } else if (idx < D.slides.length - 1) { idx++; render(); } }
  function prev() { var sl = D.slides[idx]; if (sl.t !== 'round' && step > 0) { step--; apply.back = true; apply(); apply.back = false; } else if (idx > 0) { idx--; render(true); } }
  function go(i) { idx = Math.max(0, Math.min(D.slides.length - 1, i)); render(); }

  /* ---------- timer ---------- */
  var tLeft = 0, tIv = null, tEl;
  function showT() { tEl.textContent = Math.floor(tLeft / 60) + ':' + ('0' + tLeft % 60).slice(-2); tEl.classList.toggle('low', tLeft > 0 && tLeft <= 10); tEl.classList.toggle('done', tLeft === 0); var lt = $('#lt'); if (lt) lt.textContent = tEl.textContent; }
  function startTimer(sec) { clearInterval(tIv); tLeft = sec; tEl.classList.add('on'); showT(); tIv = setInterval(function () { if (tLeft > 0) { tLeft--; showT(); if (tLeft <= 5 && tLeft > 0) SND.tick(); if (tLeft === 0) { SND.buzz(); clearInterval(tIv); } } }, 1000); }
  function stopTimer() { clearInterval(tIv); tIv = null; tEl.classList.remove('on'); }
  function toggleTimer() { if (tEl.classList.contains('on')) return stopTimer(); var sl = D.slides[idx]; startTimer(sl.t === 'launch' ? (sl.minutes || 25) * 60 : sl.sec || 60); }

  /* ---------- scoreboard ---------- */
  var SC = null, TCOL = ['#ffc94a', '#5cc8ff', '#ff5d8f', '#3bff8a', '#c08bff', '#ff9a3d'];
  function scores() { if (!SC) SC = store('score.' + D.id) || { n: 4, p: [0, 0, 0, 0, 0, 0] }; return SC; }
  function drawScore() {
    var s = scores(), b = $('#score'); b.innerHTML = '';
    for (var i = 0; i < s.n; i++) (function (i) {
      var t = mk('div', 'tm', '<div class="nm">Crew ' + (i + 1) + '</div><div class="pt">' + s.p[i] + '</div><button>−</button> <button>+</button>'); t.style.setProperty('--c', TCOL[i]);
      var bs = t.querySelectorAll('button'); bs[0].onclick = function (e) { e.stopPropagation(); s.p[i] = Math.max(0, s.p[i] - 1); store('score.' + D.id, s); drawScore(); };
      bs[1].onclick = function (e) { e.stopPropagation(); s.p[i]++; store('score.' + D.id, s); SND.pop(); drawScore(); var pt = $$('#score .pt')[i]; pt.classList.add('bump'); };
      b.appendChild(t);
    })(i);
    var cfg = mk('div', 'tm', '<div class="nm">Crews</div><div class="pt" style="font-size:30px">' + s.n + '</div><button>−</button> <button>+</button><div class="key">reset: R</div>'); cfg.style.setProperty('--c', '#8a93c0');
    var cb = cfg.querySelectorAll('button'); cb[0].onclick = function (e) { e.stopPropagation(); s.n = Math.max(2, s.n - 1); store('score.' + D.id, s); drawScore(); }; cb[1].onclick = function (e) { e.stopPropagation(); s.n = Math.min(6, s.n + 1); store('score.' + D.id, s); drawScore(); };
    b.appendChild(cfg);
  }

  /* ---------- overview ---------- */
  function label(sl, i) {
    var k = { title: 'Title', hook: 'Warm-up', notes: 'Notes', picture: 'Picture it', example: 'Worked example', quick: 'Your turn', practice: 'Practice', launch: 'Investigation', discover: 'Discover', exit: 'Exit', balance: 'Balance', tilt: 'Test values', clue: 'Test points', sweep: 'Sweep', gintro: 'Game', round: 'Game round', gend: 'Game end', text: 'Slide' }[sl.t] || sl.t;
    var t = sl.head || sl.name || sl.label || (sl.t === 'title' ? D.title : '') || ''; return '<small>' + (i + 1) + ' · ' + k + '</small>' + String(t).replace(/<[^>]+>/g, '');
  }

  /* ---------- start ---------- */
  function fit() { var w = innerWidth, h = innerHeight; scale = Math.min(w / 1600, h / 900); stageEl.style.transform = 'translate(' + (w - 1600 * scale) / 2 + 'px,' + (h - 900 * scale) / 2 + 'px) scale(' + scale + ')'; }
  function start() {
    document.title = 'Slides · U' + D.unit + ' L' + D.n + ' ' + D.title.replace(/<[^>]+>/g, '');
    document.body.innerHTML = '<div id="stage"><div id="score"></div><div id="timer"></div></div>' +
      '<div id="bar"><button id="bp" title="Back (←)">◀</button><span class="pos" id="pos"></span><button id="bn" title="Next (Space, →)">▶</button><button id="bo" title="All slides (O)">Slides</button><button id="bt" title="Timer (T)">Timer</button><button id="bs" title="Scoreboard (S)">Scores</button><button id="bm" title="Sound (M)">Sound on</button><button id="bnn" title="Teacher notes (N)">Notes</button><button id="bf" title="Full screen (F)">Full screen</button><a href="slides.html" style="color:#fff;text-decoration:none;padding:8px 13px">All decks</a></div>' +
      '<div id="ov"><h2>' + D.title + ' · all slides</h2><p>Click a slide to jump to it. Esc closes.</p><div class="g">' + D.slides.map(function (s, i) { return '<button class="' + (/round|gintro|gend/.test(s.t) ? 'game' : '') + '" data-i="' + i + '">' + label(s, i) + '</button>'; }).join('') + '</div></div><div id="tn"></div><div id="blk"></div>';
    stageEl = $('#stage'); tEl = $('#timer'); muted = !!store('muted'); $('#bm').textContent = muted ? 'Sound off' : 'Sound on';
    fit(); addEventListener('resize', fit); drawScore();
    var h = parseInt((location.hash || '').slice(1), 10); idx = h > 0 && h <= D.slides.length ? h - 1 : 0; render();
    stageEl.addEventListener('click', function (e) { if (e.target.closest('#score,button,a')) return; next(); });
    $('#bp').onclick = prev; $('#bn').onclick = next; $('#bo').onclick = function () { $('#ov').classList.toggle('on'); }; $('#bt').onclick = toggleTimer;
    $('#bs').onclick = function () { $('#score').classList.toggle('on'); }; $('#bnn').onclick = function () { $('#tn').classList.toggle('on'); };
    $('#bm').onclick = function () { muted = !muted; store('muted', muted); this.textContent = muted ? 'Sound off' : 'Sound on'; };
    $('#bf').onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(function () { }); };
    $$('#ov button').forEach(function (b) { b.onclick = function () { $('#ov').classList.remove('on'); go(+b.dataset.i); }; });
    var mv; addEventListener('mousemove', function () { document.body.classList.add('mv'); clearTimeout(mv); mv = setTimeout(function () { document.body.classList.remove('mv'); }, 2200); });
    addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key;
      if ($('#ov').classList.contains('on') && k !== 'o' && k !== 'O' && k !== 'Escape') return;
      if (k === ' ' || k === 'ArrowRight' || k === 'PageDown' || k === 'Enter' || k === 'ArrowDown') { e.preventDefault(); next(); }
      else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace' || k === 'ArrowUp') { e.preventDefault(); prev(); }
      else if (k >= '1' && k <= '4') pick(+k - 1);
      else if (k === 'o' || k === 'O') $('#ov').classList.toggle('on');
      else if (k === 'Escape') { $('#ov').classList.remove('on'); $('#tn').classList.remove('on'); }
      else if (k === 't' || k === 'T') toggleTimer();
      else if (k === 's' || k === 'S') $('#score').classList.toggle('on');
      else if (k === 'n' || k === 'N') $('#tn').classList.toggle('on');
      else if (k === 'f' || k === 'F') $('#bf').onclick();
      else if (k === 'm' || k === 'M') $('#bm').onclick();
      else if (k === 'b' || k === 'B' || k === '.') $('#blk').classList.toggle('on');
      else if ((k === 'r' || k === 'R') && $('#score').classList.contains('on')) { if (confirm('Reset all crew scores to 0?')) { var s = scores(); s.p = [0, 0, 0, 0, 0, 0]; store('score.' + D.id, s); drawScore(); } }
      else if (k === 'Home') go(0); else if (k === 'End') go(D.slides.length - 1);
    });
  }

  /* ---------- the list of decks (slides.html with no ?l=) ---------- */
  var LIST = [
    ['u3-01', 'Transformation Mystery', 'Spot the Liar'], ['u3-02', 'Function Machines', 'Cut the Wire'], ['u3-03', 'Graphs That Are Functions', 'Museum Heist'],
    ['u3-04', 'Function Notation', 'Crack the Vault'], ['u3-05', 'Domain and Range', 'Temple of Doom'], ['u3-05b', 'Domain and Range from a Graph', 'Cut the Wire', '5.5'],
    ['u3-06', 'Linear or Not?', 'Zombie Checkpoint'], ['u3-07', 'Build a Linear Model', 'Roller Coaster Engineer'], ['u3-08', 'Compare Two Functions', 'Ridiculous Race'],
    ['u3-09', 'Tell the Story of a Graph', 'The Terrible Magician'], ['u3-10', 'Shift It Up or Down', 'Monster Mutation'],
    ['u4-01', 'One Equation Isn\'t Enough', 'Spot the Liar'], ['u4-02', 'One, None or Infinitely Many', 'Zombie Checkpoint'], ['u4-03', 'Brackets and Fractions', 'Crack the Vault']
  ];
  function index() {
    document.title = 'Lesson Slides · Sandy Flats';
    document.body.innerHTML = '<div class="idx"><div class="w"><div class="kick">Grade 8 Math · Units 3 and 4</div><h1>Lesson slides</h1><p style="font-size:18px;max-width:70ch">Projector decks that follow the printed notes, step by step, with practice problems and a whole-class game in each lesson. Students work on paper and mini whiteboards; nothing is needed on their devices.</p>' +
      [['u3', 'Unit 3 · Functions &amp; Graphing'], ['u4', 'Unit 4 · Linear Systems']].map(function (u) { return '<h2 style="margin:28px 0 0;font:800 26px var(--head)">' + u[1] + '</h2><div class="cards">' + LIST.filter(function (l) { return l[0].indexOf(u[0]) === 0; }).map(function (l) { return '<a class="c" href="slides.html?l=' + l[0] + '"><div class="k">Lesson ' + (l[3] || +l[0].slice(3)) + '</div><h3>' + l[1] + '</h3><div style="font-size:15px;color:#56606a">Notes, worked example, Your turn, practice, investigation launch, discover, exit question</div><span class="gm">🎮 ' + l[2] + '</span></a>'; }).join('') + '</div>'; }).join('') +
      '<div class="keys"><b>Running a deck.</b> <kbd>Space</kbd> or <kbd>→</kbd> next (reveals one step at a time) · <kbd>←</kbd> back · <kbd>O</kbd> all slides · <kbd>T</kbd> timer · <kbd>S</kbd> crew scoreboard · <kbd>N</kbd> teacher notes · <kbd>F</kbd> full screen · <kbd>B</kbd> blank screen · <kbd>M</kbd> sound on/off.<br><br>' +
      '<b>Every game round has the same routine:</b> Scenario → Solve (a timer starts) → <kbd>Space</kbd> Commit (whiteboards or 1–4 fingers, with a 3-2-1 countdown) → <kbd>Space</kbd> Defend (one student explains) → <kbd>Space</kbd> Reveal. Before the reveal, click the answer the class chose (or press <kbd>1</kbd>–<kbd>4</kbd>) to play what happens if they are wrong.</div>' +
      '<p style="margin-top:20px"><a href="teacher.html">Teacher page</a> · <a href="family.html">Learning pathway</a></p></div></div>';
  }

  function boot() {
    var l = (location.search.match(/[?&]l=([\w-]+)/) || [])[1];
    if (!l) return index();
    var s = document.createElement('script'); s.src = 'slides/' + l + '.js?v=20261211a';
    s.onload = function () { if (D) start(); else document.body.textContent = 'This deck did not load.'; };
    s.onerror = function () { document.body.innerHTML = '<p style="color:#fff;font:20px sans-serif;padding:40px">No slides for "' + l + '". <a style="color:#5cc8ff" href="slides.html">All decks</a></p>'; };
    document.head.appendChild(s);
  }
  window.SFA_SLIDES = { G: G, hitsAt: hitsAt };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
