/* Skill: Describe and sketch qualitative graphs (oa-qual-graphs).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a story-to-graph builder (the student
   sets each piece up, down or flat, steep or gentle, and plays the story to watch each piece light up), guided practice
   in decide / do steps, then On your own. Problems are generated fresh each time; every answer is computed and then
   checked a second way before it is used. */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return '<div class="eqln">' + h + '</div>'; };   // a line of working (the engine's eq, usable before it loads)
  var LET = ['A', 'B', 'C', 'D'], YM = 6;
  var SL = { '2': 'goes up steeply', '1': 'goes up gently', '0': 'stays flat', '-1': 'goes down gently', '-2': 'goes down steeply' };
  var SL3 = { '1': 'goes up', '0': 'stays flat', '-1': 'goes down' };

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-oa-qual-graphs')) return;
    var s = document.createElement('style'); s.id = 'sk-oa-qual-graphs';
    s.textContent = '.qg-manip{margin:10px 0;max-width:560px}' +
      '.qg-svg{width:100%;height:auto;display:block;background:var(--paper,#F7F3E3);border-radius:12px;touch-action:none}' +
      '.qg-svg:focus{outline:3px solid var(--marquee,#FFC94A);outline-offset:2px}' +
      '.qg-ax{stroke:#2A2638;stroke-width:2.2;fill:none}.qg-gl{stroke:#DDD6C2;stroke-width:1}' +
      '.qg-axl{font:700 13px var(--ui,sans-serif);fill:#2A2638}.qg-tn{font:600 12px var(--mono,monospace);fill:#4A4458;text-anchor:middle}' +
      '.qg-pc{stroke:#1F5FA8;stroke-width:4.5;stroke-linecap:round;stroke-linejoin:round;fill:none}' +
      '.qg-pc.sel{stroke:#C75F00;stroke-width:6}.qg-pc.on{stroke:#E8584C;stroke-width:7}' +
      '.qg-band{fill:#FFC94A;fill-opacity:.22}.qg-pn{font:700 12px var(--ui,sans-serif);fill:#6B6478;text-anchor:middle}.qg-pn.sel{fill:#C75F00}' +
      '.qg-ttl{font:800 15px var(--ui,sans-serif);fill:#2A2638}' +
      '.qg-read{font-size:15px;margin-top:6px}.qg-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}' +
      '.qg-story{margin:8px 0 0;padding-left:22px;font-size:15px}.qg-story li{padding:2px 6px;border-radius:6px}.qg-story li.on{background:#3A2A12;color:#FFD86B}' +
      '.qg-tip{font-size:13px;color:var(--muted);margin-top:4px}';
    document.head.appendChild(s);
  }
  function ysOf(y0, s) { var ys = [y0]; s.forEach(function (d, i) { ys.push(Math.max(0, Math.min(YM, ys[i] + d))); }); return ys; }
  function segsOf(ys) { var o = []; for (var i = 0; i + 1 < ys.length; i++) o.push([ys[i], ys[i + 1]]); return o; }

  /* ---------------- the manipulative: a story-to-graph builder ----------------
     cfg: { build (the student sets each piece's slope), n, y0, s (slopes, each −2..2, per unit of time),
            ys (points) or segs ([[start, end], ...]: pieces need not join, a jump is drawn), ws (piece widths),
            multi: [{ ys | segs, ws }, ...] (small panels Graph A, B, ...), story: [text per piece] (▶ Play the story),
            ylab, xlab, xt (x tick labels at the piece ends), yt (y gridlines with numbers), nums (piece numbers), still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', build = !!cfg.build && !cfg.still, locked = false, sel = 0, playAt = -1;
    var st = { s: (cfg.s || [0, 0, 0]).slice(), y0: cfg.y0 || 0 };
    var multi = cfg.multi, W = 560, H = multi ? (multi.length > 2 ? 2 : 1) * 190 + 10 : 300;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'qg-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'qg-read'; read.setAttribute('aria-live', 'polite');
    var story = null;
    function segsNow(g) { return g.segs || segsOf(g.ys || ysOf(st.y0, st.s)); }
    // one graph inside a box: axes, labels, pieces
    function plot(g, bx, by, bw, bh, small, title) {
      var L = bx + (small ? 30 : 58), Rr = bx + bw - 14, T = by + (title ? 30 : 16), B = by + bh - (small ? 22 : g.xt ? 54 : 40);
      var segs = segsNow(g), ws = g.ws || segs.map(function () { return 1; }), tot = ws.reduce(function (a, b) { return a + b; }, 0), ym = g.ym || YM;
      var X = function (t) { return L + (Rr - L) * t / tot; }, Y = function (y) { return B - (B - T) * y / ym; };
      if (title) svg.appendChild(sv('text', { 'class': 'qg-ttl', x: bx + 10, y: by + 20 }, title));
      if (g.yt) for (var k = 1; k <= ym; k++) { svg.appendChild(sv('line', { 'class': 'qg-gl', x1: L, y1: Y(k), x2: Rr, y2: Y(k) })); if (k % (g.ytStep || 1) === 0) svg.appendChild(sv('text', { 'class': 'qg-tn', x: L - 14, y: Y(k) + 4 }, String(k))); }
      var t0 = 0, starts = ws.map(function (w) { var a = t0; t0 += w; return a; });
      if (build && !small) segs.forEach(function (sg, i) { if (i === sel && !locked) svg.appendChild(sv('rect', { 'class': 'qg-band', x: X(starts[i]), y: T, width: X(starts[i] + ws[i]) - X(starts[i]), height: B - T })); });
      // the pieces as one path, with a jump drawn where a piece does not start where the last one ended
      segs.forEach(function (sg, i) {
        var cls = 'qg-pc' + (playAt === i ? ' on' : build && i === sel && !locked && !small ? ' sel' : '');
        var d = 'M' + X(starts[i]) + ' ' + Y(sg[0]) + ' L' + X(starts[i] + ws[i]) + ' ' + Y(sg[1]);
        if (i > 0 && segs[i - 1][1] !== sg[0]) d = 'M' + X(starts[i]) + ' ' + Y(segs[i - 1][1]) + ' L' + X(starts[i]) + ' ' + Y(sg[0]) + ' L' + X(starts[i] + ws[i]) + ' ' + Y(sg[1]);
        svg.appendChild(sv('path', { 'class': cls, d: d }));
        if (cfg.nums && !small) svg.appendChild(sv('text', { 'class': 'qg-pn' + (build && i === sel && !locked ? ' sel' : ''), x: (X(starts[i]) + X(starts[i] + ws[i])) / 2, y: B + 16 }, 'piece ' + (i + 1)));
      });
      svg.appendChild(sv('path', { 'class': 'qg-ax', d: 'M' + L + ' ' + (T - 6) + ' L' + L + ' ' + B + ' L' + (Rr + 4) + ' ' + B }));
      if (g.xt) { var tt = 0; svg.appendChild(sv('text', { 'class': 'qg-tn', x: X(0), y: B + 16 }, '0')); ws.forEach(function (w) { tt += w; svg.appendChild(sv('text', { 'class': 'qg-tn', x: X(tt), y: B + 16 }, String(tt))); }); }
      var yl = sv('text', { 'class': 'qg-axl', x: 0, y: 0, 'text-anchor': 'middle', transform: 'translate(' + (L - (g.yt ? 34 : small ? 12 : 22)) + ' ' + (T + B) / 2 + ') rotate(-90)' }, cfg.ylab || 'Amount');
      svg.appendChild(yl);
      svg.appendChild(sv('text', { 'class': 'qg-axl', x: Rr, y: B + (small ? 16 : (g.xt ? 46 : cfg.nums ? 34 : 18)), 'text-anchor': 'end' }, cfg.xlab || 'Time'));
      return { X: X, Y: Y, T: T, B: B, L: L, Rr: Rr, starts: starts, ws: ws };
    }
    var geo = null;
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      if (multi) {
        multi.forEach(function (g, i) { var c = i % 2, r = Math.floor(i / 2); plot(g, c * (W / 2) + 4, r * 190 + 4, W / 2 - 8, 186, true, 'Graph ' + LET[i]); });
        svg.setAttribute('aria-label', multi.length + ' graphs, labelled ' + LET.slice(0, multi.length).join(', ') + '.');
        read.innerHTML = ''; return;
      }
      var g = cfg.build ? { ys: ysOf(st.y0, st.s), ws: cfg.ws, yt: cfg.yt, xt: cfg.xt } : { ys: cfg.ys, segs: cfg.segs, ws: cfg.ws, yt: cfg.yt, xt: cfg.xt, ym: cfg.ym, ytStep: cfg.ytStep };
      geo = plot(g, 0, 0, W, H, false, null);
      var sg = segsNow(g);
      svg.setAttribute('aria-label', 'Graph of ' + (cfg.ylab || 'an amount') + ' over time: ' + sg.map(function (p, i) { return 'piece ' + (i + 1) + ' ' + (SL[String(p[1] - p[0])] || (p[1] > p[0] ? 'goes up' : p[1] < p[0] ? 'goes down' : 'stays flat')); }).join(', ') + '.' + (build ? ' Left and right arrows pick a piece; up and down arrows change its slope.' : ''));
      if (story) Array.prototype.forEach.call(story.children, function (li, i) { li.className = i === playAt || (build && i === sel && playAt < 0 && !locked) ? 'on' : ''; });
      if (cfg.noRead || !build) { read.innerHTML = ''; return; }
      var ys = ysOf(st.y0, st.s), AR = { '2': '↗↗', '1': '↗', '0': '→', '-1': '↘', '-2': '↘↘' };
      read.innerHTML = ys.slice(1).map(function (y, i) { var d = String(y - ys[i]), t = 'piece ' + (i + 1) + ' ' + AR[d] + ' ' + SL[d].replace('goes ', '').replace('stays ', ''); return i === sel && !locked ? '<b>' + t + '</b>' : t; }).join(' · ');
    }
    function eff() { var ys = ysOf(st.y0, st.s); return ys.slice(1).map(function (y, i) { return y - ys[i]; }); }
    function set(o) { if (locked) return; if (o.s) st.s = o.s.slice(); if (o.sel != null) sel = Math.max(0, Math.min(st.s.length - 1, o.sel)); st.s = eff(); draw(); }
    function setSlope(d) { var s = st.s.slice(); s[sel] = Math.max(-2, Math.min(2, d)); var ys = ysOf(st.y0, s); s = ys.slice(1).map(function (y, i) { return y - ys[i]; }); set({ s: s }); }
    var node = document.createElement('div'); node.className = 'qg-manip'; node.appendChild(svg); node.appendChild(read);
    if (build) {
      svg.setAttribute('tabindex', '0'); svg.setAttribute('role', 'group');
      svg.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); set({ sel: sel + (e.key === 'ArrowRight' ? 1 : -1) }); }
        else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); setSlope(st.s[sel] + (e.key === 'ArrowUp' ? 1 : -1)); }
      });
      // drag: press on a piece, then move up or down to set where it ends
      var dragging = false;
      function loc(e) { var r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
      svg.addEventListener('pointerdown', function (e) {
        if (locked || !geo) return; var p = loc(e), t = (p.x - geo.L) / (geo.Rr - geo.L) * st.s.length; if (t < 0 || t > st.s.length) return;
        dragging = true; svg.setPointerCapture(e.pointerId); set({ sel: Math.min(st.s.length - 1, Math.floor(t)) }); e.preventDefault();
      });
      svg.addEventListener('pointermove', function (e) {
        if (!dragging) return; var p = loc(e), ys = ysOf(st.y0, st.s), yv = Math.round((geo.B - p.y) / (geo.B - geo.T) * YM);
        setSlope(yv - ys[sel]);
      });
      svg.addEventListener('pointerup', function () { dragging = false; });
      var btns = document.createElement('div'); btns.className = 'qg-btns';
      [['↗↗ steep up', 2], ['↗ gentle up', 1], ['→ flat', 0], ['↘ gentle down', -1], ['↘↘ steep down', -2]].forEach(function (x) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = x[0]; b.setAttribute('aria-label', 'Make piece ' + 'slope ' + x[0]);
        b.onclick = function () { setSlope(x[1]); }; btns.appendChild(b);
      });
      node.appendChild(btns);
    }
    if (cfg.story && !cfg.still) {
      story = document.createElement('ol'); story.className = 'qg-story';
      cfg.story.forEach(function (t, i) { var li = document.createElement('li'); li.textContent = t; if (build) li.addEventListener('click', function () { set({ sel: i }); }); story.appendChild(li); });
      node.appendChild(story);
      var pb = document.createElement('button'); pb.type = 'button'; pb.className = 'btn small'; pb.textContent = '▶ Play the story';
      pb.onclick = function () { pb.disabled = true; playAt = -1; (function step() { playAt++; if (playAt >= cfg.story.length) { playAt = -1; pb.disabled = false; draw(); return; } draw(); setTimeout(step, 1100); })(); };
      var row = document.createElement('div'); row.className = 'qg-btns'; row.appendChild(pb); node.appendChild(row);
    }
    if (build) { var tip = document.createElement('div'); tip.className = 'qg-tip'; tip.textContent = 'Pick a piece (tap it, or arrow keys left and right), then drag it up or down, use the buttons, or the up and down arrow keys.'; node.appendChild(tip); }
    draw();
    return { node: node, get: function () { return { s: eff() }; }, set: set, lock: function () { locked = true; draw(); node.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): match a three-part story to a graph (up, down or flat). level 2 (Developed): steep and gentle
     too, for example "fill a tank, pause, then drain it quickly". level 3 (Deep, stretch): read the intervals of
     increase, decrease and constant from a graph with times. */
  var TH = [
    { who: 'The tank', it: 'it', up: 'fills', down: 'drains', flat: 'is left alone', ylab: 'Water in tank', unit: 'litres' },
    { who: 'Maya', it: 'she', up: 'walks away from home', down: 'walks back toward home', flat: 'stops to talk to a friend', ylab: 'Distance from home', unit: 'km' },
    { who: 'The phone', it: 'it', up: 'charges', down: 'runs its battery down', flat: 'is switched off', ylab: 'Battery charge', unit: 'bars' },
    { who: 'The kite', it: 'it', up: 'rises', down: 'sinks', flat: 'hovers at the same height', ylab: 'Height of kite', unit: 'm' },
    { who: 'The bath', it: 'it', up: 'fills', down: 'drains', flat: 'sits while Sam washes', ylab: 'Water in bath', unit: 'litres' }
  ];
  function pieceText(t, d, speed) { return (d > 0 ? t.up : d < 0 ? t.down : t.flat) + (speed && d ? (Math.abs(d) === 2 ? ' quickly' : ' slowly') : ''); }
  function storyOf(t, s, speed) {
    var w = ['First', 'Then', 'Then', 'Finally'];
    return s.map(function (d, i) { var lead = i === s.length - 1 && i > 0 ? 'Finally' : w[i]; return lead + ' ' + (i === 0 ? t.who.charAt(0).toLowerCase() + t.who.slice(1) : t.it) + ' ' + pieceText(t, d, speed) + '.'; }).join(' ').replace(/^First (the|maya)/, function (m, x) { return 'First ' + (x === 'maya' ? 'Maya' : 'the'); });
  }
  function y0For(s) { var c = 0, lo = 0, hi = 0; s.forEach(function (d) { c += d; lo = Math.min(lo, c); hi = Math.max(hi, c); }); return hi - lo <= YM - 1 ? -lo : null; }
  function key(g) { return JSON.stringify(g.segs); }
  function options(R, s, y0, speed) {
    var right = { segs: segsOf(ysOf(y0, s)) }, cands = [];
    // 1) one moving piece turned the other way
    var mv = s.map(function (d, i) { return d ? i : -1; }).filter(function (i) { return i >= 0; });
    if (mv.length) { var i = R.pick(mv), f = s.slice(); f[i] = -f[i]; var y1 = y0For(f); if (y1 != null) cands.push({ segs: segsOf(ysOf(y1, f)), why: 'turns piece ' + (i + 1) + ' the wrong way' }); }
    // 2) a flat piece drawn at zero (the trap: "flat means zero")
    var fl = s.indexOf(0);
    if (fl >= 0) { var ys = ysOf(y0, s), sg = segsOf(ys); if (ys[fl] > 0) { sg[fl] = [0, 0]; cands.push({ segs: sg, why: 'drops to zero for the flat part' }); } }
    // 3) steep and gentle swapped (the trap: "steeper means slower")
    if (speed) { var sw = s.map(function (d) { return Math.abs(d) === 2 ? d / 2 : d * 2; }), y2 = y0For(sw); if (y2 != null) cands.push({ segs: segsOf(ysOf(y2, sw)), why: 'swaps quick and slow' }); }
    // 4) the story backwards
    var rv = s.slice().reverse(), y3 = y0For(rv); if (y3 != null) cands.push({ segs: segsOf(ysOf(y3, rv)), why: 'tells the story backwards' });
    // 5) every piece the other way
    var ng = s.map(function (d) { return -d; }), y4 = y0For(ng); if (y4 != null) cands.push({ segs: segsOf(ysOf(y4, ng)), why: 'turns every piece the other way' });
    var seen = {}, out = [right]; seen[key(right)] = 1;
    cands.forEach(function (c) { if (out.length < 4 && !seen[key(c)]) { seen[key(c)] = 1; out.push(c); } });
    // shuffle the order, remember where the right graph went
    for (var k = out.length - 1; k > 0; k--) { var j = R.i(0, k), tmp = out[k]; out[k] = out[j]; out[j] = tmp; }
    return { list: out, ans: out.indexOf(right) };
  }
  function gen(level, R) {
    var en = E(), t = R.pick(TH);
    if (level === 1 || level === 2) {
      var speed = level === 2, n = 3, s, y0, guard = 0;
      do {
        s = []; for (var i = 0; i < n; i++) s.push(speed ? R.pick([2, 1, 0, -1, -2]) : R.pick([1, 0, -1]));
        y0 = y0For(s); guard++;
      } while ((y0 == null || s[0] === s[1] || s[1] === s[2] || s.every(function (d) { return d; }) || (speed && !s.some(function (d) { return Math.abs(d) === 2; })) || (speed && !s.some(function (d) { return Math.abs(d) === 1; }))) && guard < 200);
      if (y0 == null || s[1] === s[2]) { s = speed ? [1, 0, -2] : [1, 0, -1]; y0 = y0For(s); }
      var sc = s.map(function (d) { return speed ? d : d * 2; });   // Emerging: one steepness, drawn clearly
      y0 = y0For(sc); var op = options(R, sc, y0, speed);
      if (op.list.length < 3) { sc = speed ? [1, 0, -2] : [2, 0, -2]; y0 = y0For(sc); op = options(R, sc, y0, speed); }
      var storyTxt = storyOf(t, sc, speed), lines = sc.map(function (d) { return pieceText(t, d, speed); });
      var dirCh = speed ? ['Goes up steeply', 'Goes up gently', 'Stays flat', 'Goes down gently', 'Goes down steeply'] : ['Goes up', 'Stays flat', 'Goes down'];
      var dirAns = function (d) { return speed ? [2, 1, 0, -1, -2].indexOf(d) : [1, 0, -1].indexOf(Math.sign(d)); };
      var steps = [
        { kind: 'decide', key: 'match-how', type: 'mc', q: 'How do you match the story to a graph?', choices: ['Go piece by piece: is the amount going up, going down or staying the same?', 'Look for the graph shaped like the place in the story', 'Pick the graph that ends highest'], ans: 0,
          hint: 'The graph shows the amount (' + t.ylab.toLowerCase() + ') as time goes on, not a picture of a place.', why: 'Read each part of the story as a change in ' + t.ylab.toLowerCase() + ': up, down or flat.' }
      ];
      sc.forEach(function (d, i) {
        if (speed && i === 1) steps.push({ kind: 'decide', key: 'steep', type: 'mc', q: 'Some parts say "quickly" or "slowly". How does speed show on a graph?', choices: ['Quicker change: a steeper line', 'Quicker change: a gentler line', 'Speed does not show on the graph'], ans: 0,
          hint: 'Quick means a big change in a short time.', why: 'Steeper means faster: more change in the same time. Gentle means slower.' });
        steps.push({ kind: 'do', type: 'mc', q: 'Part ' + (i + 1) + ': "' + lines[i] + '". What does the graph do?', choices: dirCh.slice(), ans: dirAns(d),
          hint: d === 0 ? 'Nothing is changing. Does the amount go up, go down or stay at the same value?' : 'Is ' + t.ylab.toLowerCase() + ' getting bigger or smaller?' + (speed ? ' Quickly or slowly?' : ''),
          why: '"' + lines[i] + '": ' + t.ylab.toLowerCase() + ' ' + (d > 0 ? 'increases' : d < 0 ? 'decreases' : 'stays the same, so the graph is flat at the height it had reached (not at zero)') + (d && speed ? (Math.abs(d) === 2 ? ' quickly, so the piece is steep.' : ' slowly, so the piece is gentle.') : '.') });
      });
      var wrongWhy = op.list.map(function (g, k) { return k === op.ans ? null : 'Graph ' + LET[k] + ' ' + g.why; }).filter(Boolean).join('; ');
      steps.push({ kind: 'do', type: 'mc', final: 1, q: 'Which graph matches the story?', choices: op.list.map(function (_, k) { return 'Graph ' + LET[k]; }), ans: op.ans,
        hint: 'Check each graph piece by piece against your answers above.', why: 'Graph ' + LET[op.ans] + ': ' + sc.map(function (d) { return speed ? SL[String(d)] : SL3[String(Math.sign(d))]; }).join(', then ') + '. ' + wrongWhy + '.' });
      return {
        q: storyTxt + ' Which graph shows the ' + t.ylab.toLowerCase() + '?',
        fig: { manip: { multi: op.list.map(function (g) { return { segs: g.segs }; }), ylab: t.ylab } },
        steps: steps,
        verify: function () {   // the right graph, rebuilt from the story's slopes a second way, is the one marked
          var g = op.list[op.ans].segs; if (!g || g.length !== sc.length) return false;
          var ok = g.every(function (p, k) { return p[1] - p[0] === sc[k] && (k === 0 || g[k - 1][1] === p[0]); });
          var dupe = op.list.filter(function (x) { return key(x) === key(op.list[op.ans]); }).length === 1;
          return ok && dupe && op.list.length >= 3;
        }
      };
    }
    // level 3: intervals of increase, decrease and constant, read from a graph with times
    var pat, ws, ys, guard3 = 0;
    do {
      pat = [1, 1, 0, -1]; for (var a = pat.length - 1; a > 0; a--) { var b = R.i(0, a), tt = pat[a]; pat[a] = pat[b]; pat[b] = tt; }
      ws = pat.map(function () { return R.i(1, 3); });
      ys = [0]; var okp = true;
      pat.forEach(function (d, k) { var step = d * R.i(2, 4); ys.push(ys[k] + step); });
      var lo = Math.min.apply(null, ys); ys = ys.map(function (y) { return y - lo; }); guard3++;
      okp = Math.max.apply(null, ys) <= 8 && pat[0] !== 0;
    } while (!okp && guard3 < 100);
    if (Math.max.apply(null, ys) > 8 || pat[0] === 0) { pat = [1, 0, -1, 1]; ws = [2, 3, 1, 2]; ys = [0, 4, 4, 1, 5]; }
    var times = [0]; ws.forEach(function (w, k) { times.push(times[k] + w); });
    var di = pat.indexOf(-1), fi = pat.indexOf(0), ups = pat.map(function (d, k) { return d > 0 ? k : -1; }).filter(function (k) { return k >= 0; });
    var t3 = R.pick(TH), upMin = ups.reduce(function (s0, k) { return s0 + ws[k]; }, 0);
    return {
      q: 'The graph shows the ' + t3.ylab.toLowerCase() + ' (' + t3.unit + ') over ' + times[4] + ' minutes. On which interval is it <b>decreasing</b>? For how many minutes is it <b>constant</b>?',
      fig: { manip: { ys: ys, ws: ws, xt: true, yt: true, ym: Math.max(4, Math.ceil((Math.max.apply(null, ys) + 1) / 2) * 2), ytStep: 1, ylab: t3.ylab + ' (' + t3.unit + ')', xlab: 'Time (min)' } },
      steps: [
        { kind: 'decide', key: 'read-dir', type: 'mc', q: 'How do you tell increasing from decreasing?', choices: ['Read left to right: rising is increasing, falling is decreasing', 'Read right to left', 'High parts are increasing, low parts are decreasing'], ans: 0,
          hint: 'Time goes left to right.', why: 'Read left to right, the way time goes: rising means increasing, falling means decreasing, flat means constant.' },
        { kind: 'do', type: 'mc', q: 'Which piece falls from left to right?', choices: ['Piece 1 (0 to ' + times[1] + ' min)', 'Piece 2 (' + times[1] + ' to ' + times[2] + ' min)', 'Piece 3 (' + times[2] + ' to ' + times[3] + ' min)', 'Piece 4 (' + times[3] + ' to ' + times[4] + ' min)'], ans: di,
          hint: 'Look for the piece that ends lower than it starts.', why: 'Piece ' + (di + 1) + ' goes from ' + ys[di] + ' down to ' + ys[di + 1] + ' ' + t3.unit + '.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Decreasing from, to (min):', q: 'The decreasing interval runs from ? to ? minutes.', ans: [times[di], times[di + 1]], hint: 'Read the times under the start and the end of that piece.',
          why: 'Decreasing from ' + times[di] + ' to ' + times[di + 1] + ' minutes.', trap: { v: ups.map(function (k) { return times[k]; }), say: 'That piece rises from left to right, so it is increasing. Find the piece that falls.' } },
        { kind: 'decide', key: 'flat-zero', type: 'mc', q: 'Piece ' + (fi + 1) + ' is flat. What is the amount during it?', choices: ['It stays at ' + ys[fi] + ' ' + t3.unit + ' the whole time', 'It is 0', 'It is going down slowly'], ans: 0,
          hint: 'Flat means no change. Read its height on the vertical axis.', why: 'Flat means constant: the amount stays at ' + ys[fi] + ' ' + t3.unit + '. It is not zero unless the flat piece is on the time axis.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Constant for', unit: 'minutes', q: 'For how many minutes is it constant? ' + times[fi + 1] + ' − ' + times[fi] + ' = ?', ans: [ws[fi]], hint: 'End time minus start time of the flat piece.',
          why: en.eq(times[fi + 1] + ' − ' + times[fi] + ' = ' + ws[fi]) + 'Constant for ' + ws[fi] + ' minutes. (It is increasing for ' + upMin + ' minutes in all.)',
          trap: { v: [ys[fi], times[fi + 1], upMin].filter(function (x) { return x !== ws[fi]; }), say: 'Read the time axis: the length of the flat piece is its end time minus its start time, not its height or its end time.' } }
      ],
      verify: function () { var down = 0, flat = 0; for (var k = 0; k < 4; k++) { if (ys[k + 1] < ys[k]) down++; if (ys[k + 1] === ys[k]) flat++; } return down === 1 && flat === 1 && ys[di + 1] < ys[di] && times[fi + 1] - times[fi] === ws[fi] && ys.every(function (y) { return y >= 0; }); }
    };
  }

  SK['oa-qual-graphs'] = {
    id: 'oa-qual-graphs', area: 'OA', name: 'Qualitative graphs', full: 'Describe and sketch qualitative graphs',
    manip: manip, gen: gen,
    hook: {
      q: 'This graph shows the water in a bathtub. What is happening during the flat part in the middle?',
      fig: { manip: { ys: [0, 4, 4, 0], ws: [2, 2, 1], ylab: 'Water in bath' } },
      choices: ['The tub is empty', 'The water level is not changing', 'The water is draining'], ans: 1,
      after: 'Flat means <b>no change</b>: the taps are off and the plug is in. A graph like this, with no numbers, is a <b>qualitative graph</b>: it shows how an amount changes over time. Here is how to read and draw one.'
    },
    notes: [
      { text: 'A <b>qualitative graph</b> shows how an amount changes over time, without exact numbers. Time runs left to right. Reading left to right, a line going up means the amount is…',
        manip: { ys: [1, 5], ylab: 'Amount' },
        blank: { type: 'choose', choices: ['increasing', 'decreasing', 'staying the same'], ans: 0, no: 'Up means the amount is getting bigger as time goes on.' },
        keep: 'Read left to right: <b>up</b> = increasing, <b>down</b> = decreasing, <b>flat</b> = constant.' },
      { text: 'This tank fills, then sits, then drains. True or false: during the flat part, the tank is empty.',
        manip: { ys: [0, 4, 4, 0], ylab: 'Water in tank' },
        blank: { type: 'choose', choices: ['True', 'False: flat means no change, and the height shows how much water is in it'], ans: 1, no: 'The flat part is high up: the tank is full and nothing is changing.' },
        keep: 'Trap: flat does <b>not</b> mean zero. It means the amount is not changing.' },
      { text: 'Build a graph for the story: set each piece going up, flat or down. Press <b>▶ Play the story</b> to check each piece.',
        manip: { build: true, s: [0, 0, 0], y0: 1, nums: true, ylab: 'Water in tank', story: ['The tank fills.', 'It is left alone.', 'It drains.'] },
        blank: { type: 'manip', check: function (st) { return st.s[0] > 0 && st.s[1] === 0 && st.s[2] < 0; }, ans: 'up, flat, down', fill: function (m) { m.set({ s: [2, 0, -2] }); }, no: 'Piece 1 goes up (fills), piece 2 is flat (left alone), piece 3 goes down (drains).' },
        keep: 'A story becomes a graph one piece at a time: fills = up, left alone = flat, drains = down.' },
      { text: 'Both pieces show the tank filling. One fills faster: more water in the same time.',
        manip: { ys: [0, 1, 5], nums: true, ylab: 'Water in tank' },
        blank: { type: 'choose', choices: ['Piece 1 fills faster', 'Piece 2 fills faster'], ans: 1, no: 'Piece 2 rises more in the same amount of time: it is steeper.' },
        keep: '<b>Steeper</b> = faster change. Gentler = slower change.' },
      { text: 'Now build: the tank fills <b>slowly</b>, then fills <b>quickly</b>, then drains <b>quickly</b>.',
        manip: { build: true, s: [2, -2, 1], y0: 0, nums: true, ylab: 'Water in tank', story: ['It fills slowly.', 'It fills quickly.', 'It drains quickly.'] },
        blank: { type: 'manip', check: function (st) { return st.s[0] === 1 && st.s[1] === 2 && st.s[2] === -2; }, ans: 'gentle up, steep up, steep down', fill: function (m) { m.set({ s: [1, 2, -2] }); }, no: 'Slowly is gentle (↗), quickly is steep (↗↗ or ↘↘).' },
        keep: 'Slowly → gentle slope. Quickly → steep slope.' },
      { text: 'Kai walks over a hill to a friend\'s house, moving away from home the whole time. Jen draws his distance from home as a hill shape. Is she right?',
        blank: { type: 'choose', choices: ['Yes: the graph should look like the hill', 'No: his distance from home keeps increasing, so the graph keeps going up'], ans: 1, no: 'The graph shows distance from home, not the shape of the ground.' },
        keep: 'Trap: a graph is not a picture of the path. Ask what the amount on the vertical axis is doing.' },
      { text: 'With times on the axis you can name intervals. Piece 2 runs from 2 to 5 minutes and is flat.',
        manip: { ys: [0, 4, 4, 1], ws: [2, 3, 2], xt: true, nums: false, ylab: 'Water', xlab: 'Time (min)' },
        blank: { type: 'type', text: 'Constant from 2 to 5 minutes: that is 5 − 2 = {{0}} minutes', ans: [3], no: 'End time minus start time: 5 − 2.' },
        keep: 'Intervals: constant from 2 to 5 min, for 5 − 2 = {{0}} minutes.' }
    ],
    example: {
      q: 'Ben rides away from home <b>quickly</b>, stops at a shop, then rides home <b>slowly</b>. Which graph shows his distance from home?',
      fig: { manip: { multi: [{ segs: [[0, 2], [2, 2], [2, 0]], ws: [2, 1, 1] }, { segs: [[0, 4], [4, 4], [4, 0]], ws: [1, 1, 2] }, { segs: [[0, 4], [0, 0], [4, 0]], ws: [1, 1, 2] }], ylab: 'Distance from home' } },
      steps: [
        { type: 'mc', q: 'What does the vertical axis measure?', choices: ['His distance from home', 'The height of the road', 'His speed'], ans: 0 },
        { type: 'mc', q: '"Rides away quickly": what does piece 1 do?', choices: ['Goes up steeply', 'Goes up gently', 'Goes down'], ans: 0 },
        { type: 'mc', q: '"Stops at a shop": what does piece 2 do?', choices: ['Stays flat at the same distance', 'Drops to zero', 'Goes down'], ans: 0 },
        { type: 'mc', q: '"Rides home slowly": what does piece 3 do?', choices: ['Goes down gently, back to zero', 'Goes down steeply', 'Goes up'], ans: 0 },
        { type: 'mc', q: 'Which graph matches?', choices: ['Graph A', 'Graph B', 'Graph C'], ans: 1 }
      ],
      whys: ['The graph shows distance from home over time, not the shape of the road.', 'Away from home = distance increasing; quickly = steep.', 'Stopped = no change in distance, so flat. He is still away from home, so not at zero.', 'Toward home = decreasing, back to zero at home; slowly = gentle.', 'Graph B. Graph A is slow going out and quick coming home (steep and gentle swapped). Graph C drops to zero for the stop.']
    },
    summaryTitle: 'Qualitative graphs'
  };
})();
