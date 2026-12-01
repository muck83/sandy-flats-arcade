/* Skill: Add and subtract integers and rational numbers (ns-int-add).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a signed-number manipulative that has
   two views: a number line with hops (a walker who turns around to subtract, and walks backwards for a negative) and
   two-colour counters that make zero pairs. Guided practice in decide / do steps, then On your own. Problems are
   generated fresh each time; every answer is computed with the sign rules and then checked a second, independent way
   (in hundredths, as whole numbers of steps on the number line). */
(function () {
  'use strict';
  var ID = 'ns-int-add', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  function fr(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  function rnd(x) { return Math.round(x * 1e9) / 1e9; }
  function near(a, b) { return Math.abs(a - b) < 1e-9; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  // a signed number as text: −3, 2.25, or (frac) a mixed number with a stacked fraction
  function txt(x, asFrac) {
    x = rnd(x); var s = x < 0 ? '−' : '', a = Math.abs(x);
    if (!asFrac || a % 1 === 0) return s + String(a);
    var w = Math.floor(a), d = 4, n = Math.round((a - w) * 4), g = gcd(n, d); n /= g; d /= g;
    return s + (w ? w : '') + fr(n, d);
  }
  function plain(x) { x = rnd(x); return (x < 0 ? '−' : '') + String(Math.abs(x)); }
  function par(x, f) { return x < 0 ? '(' + txt(x, f) + ')' : txt(x, f); }
  function shuffle(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(R, opts, extra) {
    var idx = shuffle(opts.map(function (_, i) { return i; }), R), o = { type: 'mc', choices: idx.map(function (k) { return opts[k][0]; }), ans: idx.indexOf(0), trap: [] };
    idx.forEach(function (k, i) { if (opts[k][1]) o.trap.push({ choice: i, say: opts[k][1] }); });
    for (var key in extra) o[key] = extra[key];
    return o;
  }

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.nia-manip{margin:10px 0;max-width:640px}',
      '.nia-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF8EE);border-radius:12px;touch-action:none}',
      '.nia-ax{stroke:#1B1A22;stroke-width:2.5}.nia-arr{fill:#1B1A22}',
      '.nia-tk{stroke:#1B1A22;stroke-width:1.3}.nia-tk.big{stroke-width:2.4}',
      '.nia-tl{font:600 14px var(--mono,monospace);fill:#2A2638;text-anchor:middle}',
      '.nia-zero{font-weight:800}',
      '.nia-st{fill:#1B1A22}',
      '.nia-hop{fill:none;stroke:#2A62B8;stroke-width:2.6}.nia-hop.back{stroke:#B3261E;stroke-dasharray:6 4}',
      '.nia-ah{fill:#2A62B8}.nia-ah.back{fill:#B3261E}',
      '.nia-end{fill:#FFC94A;stroke:#1B1A22;stroke-width:2}.nia-end.drag{cursor:grab}.nia-end.drag:focus{outline:none;stroke:#B3261E;stroke-width:4}',
      '.nia-pt{fill:#1B1A22}.nia-pl{font:italic 700 17px "STIX Two Text",serif;fill:#1B1A22;text-anchor:middle}',
      '.nia-wk{fill:#6B47C7;stroke:#1B1A22;stroke-width:1.5}',
      '.nia-wl{font:700 13px var(--ui,sans-serif);fill:#4A2E9C;text-anchor:middle}',
      '.nia-pos{fill:#F6C94A;stroke:#7A5300;stroke-width:2}.nia-neg{fill:#E2665B;stroke:#7A1F17;stroke-width:2}',
      '.nia-sg{font:800 18px var(--ui,sans-serif);fill:#1B1A22;text-anchor:middle;pointer-events:none}',
      '.nia-pair{fill:#E9E2F7;stroke:#6B47C7;stroke-width:1.2;stroke-dasharray:3 3}',
      '.nia-rl{font:700 13px var(--ui,sans-serif);fill:#4A4560}',
      '.nia-read{font-size:15px;margin-top:6px;min-height:1.5em;line-height:1.6}',
      '.nia-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
      '.nia-tip{font-size:13px;color:var(--muted);margin-top:4px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative ----------------
     line view (default): cfg { lo, hi, step (tick value), a (the start), b and op ('+' or '−') for the Walk button,
       walk (▶ Walk it: face right, turn around to subtract, walk backwards for a negative), drag (drag the landing
       point from a), pts: [{ v, lab }] (marked points, no start), still / noRead }
     counters view: cfg { mode: 'chips', pos, neg (counters), take: { neg: 1 | 0, n } (a Take away button), still } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    return cfg.mode === 'chips' ? chips(cfg) : line(cfg);
  }
  function svgEl(NS) { return function (tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }; }
  function btnRow(node) { var b = document.createElement('div'); b.className = 'nia-btns'; node.appendChild(b); return b; }

  function line(cfg) {
    var sv = svgEl('http://www.w3.org/2000/svg'), still = !!cfg.still, noRead = !!cfg.noRead || still, locked = still;
    var lo = cfg.lo != null ? cfg.lo : -10, hi = cfg.hi != null ? cfg.hi : 10, step = cfg.step || 1, W = 600, H = 150, AY = 104, X0 = 40, X1 = 560;
    var a = cfg.a, drag = !!cfg.drag && !still, pts = cfg.pts || [];
    var st = { end: a, walked: false, pos: a, dir: 1, back: false, msg: '' }, busy = false;
    var svg = sv('svg', { 'class': 'nia-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'group' });
    var read = document.createElement('div'); read.className = 'nia-read'; read.setAttribute('aria-live', 'polite');
    function X(x) { return X0 + (x - lo) / (hi - lo) * (X1 - X0); }
    function Vx(px) { return lo + (px - X0) / (X1 - X0) * (hi - lo); }
    function snap(x) { return rnd(Math.max(lo, Math.min(hi, Math.round(x / step) * step))); }
    function arc(x1, x2, cls, lift) {
      if (near(x1, x2)) return;
      var p1 = X(x1), p2 = X(x2), top = AY - 14 - lift, mid = (p1 + p2) / 2;
      svg.appendChild(sv('path', { 'class': 'nia-hop' + (cls ? ' ' + cls : ''), d: 'M' + p1 + ' ' + (AY - 8) + ' Q ' + mid + ' ' + (top - 26) + ' ' + p2 + ' ' + (AY - 8) }));
      var dx = p2 > p1 ? -1 : 1;
      svg.appendChild(sv('polygon', { 'class': 'nia-ah' + (cls ? ' ' + cls : ''), points: p2 + ',' + (AY - 6) + ' ' + (p2 + dx * 10) + ',' + (AY - 16) + ' ' + (p2 + dx * 2) + ',' + (AY - 18) }));
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(sv('line', { 'class': 'nia-ax', x1: X0 - 22, x2: X1 + 22, y1: AY, y2: AY }));
      svg.appendChild(sv('polygon', { 'class': 'nia-arr', points: (X0 - 30) + ',' + AY + ' ' + (X0 - 18) + ',' + (AY - 6) + ' ' + (X0 - 18) + ',' + (AY + 6) }));
      svg.appendChild(sv('polygon', { 'class': 'nia-arr', points: (X1 + 30) + ',' + AY + ' ' + (X1 + 18) + ',' + (AY - 6) + ' ' + (X1 + 18) + ',' + (AY + 6) }));
      var n = Math.round((hi - lo) / step), every = (hi - lo) > 20 ? 2 : 1;
      for (var i = 0; i <= n; i++) {
        var x = rnd(lo + i * step), whole = near(x, Math.round(x)), lab = whole && Math.round(x) % every === 0;
        svg.appendChild(sv('line', { 'class': 'nia-tk' + (whole ? ' big' : ''), x1: X(x), x2: X(x), y1: AY - (whole ? 9 : 5), y2: AY + (whole ? 9 : 5) }));
        if (lab) svg.appendChild(sv('text', { 'class': 'nia-tl' + (x === 0 ? ' nia-zero' : ''), x: X(x), y: AY + 28 }, plain(x)));
      }
      pts.forEach(function (p) { svg.appendChild(sv('circle', { 'class': 'nia-pt', cx: X(p.v), cy: AY, r: 7 })); svg.appendChild(sv('text', { 'class': 'nia-pl', x: X(p.v), y: AY - 16 }, p.lab)); });
      if (a == null) { svg.setAttribute('aria-label', 'Number line from ' + plain(lo) + ' to ' + plain(hi) + (pts.length ? ' with points ' + pts.map(function (p) { return p.lab; }).join(' and ') + ' marked' : '')); read.innerHTML = ''; return; }
      svg.appendChild(sv('circle', { 'class': 'nia-st', cx: X(a), cy: AY, r: 6 }));
      if (drag || (st.walked && !busy)) arc(a, drag ? st.end : st.pos, st.back && !drag ? 'back' : '', 0);
      if (busy || st.walked) {   // the walker: a purple arrow pointing the way it faces
        var wx = X(st.pos), wy = AY - 52, d = st.dir;
        svg.appendChild(sv('polygon', { 'class': 'nia-wk', points: (wx + 14 * d) + ',' + wy + ' ' + (wx - 10 * d) + ',' + (wy - 11) + ' ' + (wx - 10 * d) + ',' + (wy + 11) }));
        svg.appendChild(sv('text', { 'class': 'nia-wl', x: wx, y: wy - 16 }, d > 0 ? 'facing +' : 'facing −'));
      }
      if (drag) {
        var h = sv('circle', { 'class': 'nia-end' + (locked ? '' : ' drag'), cx: X(st.end), cy: AY, r: 11, tabindex: locked ? '-1' : '0', role: 'slider', 'aria-valuenow': String(st.end),
          'aria-label': 'Landing point at ' + plain(st.end) + '. Left and right arrow keys move it.' });
        h.addEventListener('keydown', function (e) { var k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!k || locked) return; e.preventDefault(); move(st.end + k * step); setTimeout(function () { var q = svg.querySelector('.nia-end'); if (q) q.focus(); }, 0); });
        svg.appendChild(h);
      }
      svg.setAttribute('aria-label', 'Number line from ' + plain(lo) + ' to ' + plain(hi) + ', starting at ' + plain(a) + '.');
      if (noRead) { read.innerHTML = ''; return; }
      if (drag) { var mv = rnd(st.end - a); read.innerHTML = 'Start at <b>' + plain(a) + '</b>' + (near(mv, 0) ? '. Drag the yellow point.' : ', move <b>' + plain(Math.abs(mv)) + '</b> to the ' + (mv > 0 ? 'right' : 'left') + ', land on <b>' + plain(st.end) + '</b>.'); }
      else read.innerHTML = st.msg || 'Start at <b>' + plain(a) + '</b>. Press ▶ Walk it to see ' + plain(a) + ' ' + cfg.op + ' ' + (cfg.b < 0 ? '(' + plain(cfg.b) + ')' : plain(cfg.b)) + '.';
    }
    function move(x) { if (locked) return; st.end = snap(x); draw(); }
    if (drag) {
      var dragging = false;
      var at = function (e) { var r = svg.getBoundingClientRect(); return Vx((e.clientX - r.left) * W / r.width); };
      svg.addEventListener('pointerdown', function (e) { if (locked) return; dragging = true; svg.setPointerCapture(e.pointerId); move(at(e)); e.preventDefault(); });
      svg.addEventListener('pointermove', function (e) { if (dragging) move(at(e)); });
      svg.addEventListener('pointerup', function () { dragging = false; });
    }
    function walk() {
      if (busy || locked) return; busy = true; st.walked = false; st.pos = a; st.dir = 1;
      var b = cfg.b, sub = cfg.op === '−', end = rnd(sub ? a - b : a + b), back = b < 0;
      var plan = [function () { st.msg = 'Start at <b>' + plain(a) + '</b>, facing the positive way.'; }];
      if (sub) plan.push(function () { st.dir = -1; st.msg = 'Subtract: <b>turn around</b> (now facing the negative way).'; });
      plan.push(function () { st.back = back; st.msg = (back ? plain(b) + ' is negative: walk <b>backwards</b> ' : plain(b) + ' is positive: walk <b>forwards</b> ') + plain(Math.abs(b)) + '.'; });
      var k = 0;
      (function nextPhase() {
        if (k < plan.length) { plan[k++](); draw(); setTimeout(nextPhase, 900); return; }
        var f = 0, from = a;
        (function stepF() { f++; st.pos = rnd(from + (end - from) * f / 14); draw(); if (f < 14) setTimeout(stepF, 50); else { busy = false; st.walked = true; st.pos = end; st.msg = plain(a) + ' ' + cfg.op + ' ' + (b < 0 ? '(' + plain(b) + ')' : plain(b)) + ': you land on <b>' + plain(end) + '</b>.'; draw(); } })();
      })();
    }
    var node = document.createElement('div'); node.className = 'nia-manip'; node.appendChild(svg); node.appendChild(read);
    var wb = null;
    if (cfg.walk && !still && a != null) { var row = btnRow(node); wb = document.createElement('button'); wb.type = 'button'; wb.className = 'btn small'; wb.textContent = '▶ Walk it'; wb.onclick = walk; row.appendChild(wb); }
    if (drag) { var tip = document.createElement('div'); tip.className = 'nia-tip'; tip.textContent = 'Drag the yellow point along the line (or tab to it and use the arrow keys).'; node.appendChild(tip); }
    draw();
    return { node: node, get: function () { return { end: st.end, walked: st.walked, pos: st.pos }; },
      set: function (o) { if (locked) return; if (o.end != null) st.end = snap(o.end); if (o.walked) { st.walked = true; st.pos = rnd(cfg.op === '−' ? a - cfg.b : a + cfg.b); st.dir = cfg.op === '−' ? -1 : 1; st.back = cfg.b < 0; } draw(); },
      lock: function () { locked = true; if (wb) wb.disabled = true; draw(); } };
  }

  function chips(cfg) {
    var sv = svgEl('http://www.w3.org/2000/svg'), still = !!cfg.still, locked = still, noRead = !!cfg.noRead || still;
    var st = { pos: cfg.pos || 0, neg: cfg.neg || 0, taken: false }, take = cfg.take, W = 600, H = 150;
    var svg = sv('svg', { 'class': 'nia-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img' });
    var read = document.createElement('div'); read.className = 'nia-read'; read.setAttribute('aria-live', 'polite');
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var n = Math.max(st.pos, st.neg, 1), gap = Math.min(40, 470 / n), r = Math.min(15, gap * 0.42), x0 = 112, pairs = Math.min(st.pos, st.neg), i;
      svg.appendChild(sv('text', { 'class': 'nia-rl', x: 14, y: 50 }, 'positive'));
      svg.appendChild(sv('text', { 'class': 'nia-rl', x: 14, y: 110 }, 'negative'));
      for (i = 0; i < pairs; i++) svg.appendChild(sv('rect', { 'class': 'nia-pair', x: x0 + i * gap - gap / 2 + 2, y: 22, width: gap - 4, height: 106, rx: 8 }));
      for (i = 0; i < st.pos; i++) { svg.appendChild(sv('circle', { 'class': 'nia-pos', cx: x0 + i * gap, cy: 45, r: r })); svg.appendChild(sv('text', { 'class': 'nia-sg', x: x0 + i * gap, y: 51 }, '+')); }
      for (i = 0; i < st.neg; i++) { svg.appendChild(sv('circle', { 'class': 'nia-neg', cx: x0 + i * gap, cy: 105, r: r })); svg.appendChild(sv('text', { 'class': 'nia-sg', x: x0 + i * gap, y: 111 }, '−')); }
      svg.setAttribute('aria-label', st.pos + ' positive counters and ' + st.neg + ' negative counters.');
      if (noRead) { read.innerHTML = ''; return; }
      read.innerHTML = '<b>' + st.pos + '</b> positive, <b>' + st.neg + '</b> negative' + (pairs ? ' · zero pairs: <b>' + pairs + '</b>' : '') + ' · value: <b>' + plain(st.pos - st.neg) + '</b>' + (st.taken ? ' · took away ' + take.n + ' ' + (take.neg ? 'negatives' : 'positives') : '');
    }
    function set(o) { if (locked) return; for (var k in o) st[k] = o[k]; draw(); }
    var node = document.createElement('div'); node.className = 'nia-manip'; node.appendChild(svg); node.appendChild(read);
    var buttons = [];
    if (!still) {
      var row = btnRow(node);
      var mk = function (t, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; b.onclick = function () { if (!locked) f(); }; row.appendChild(b); buttons.push(b); return b; };
      mk('＋ Add a zero pair', function () { if (st.pos < 12 && st.neg < 12) set({ pos: st.pos + 1, neg: st.neg + 1 }); });
      mk('⊘ Cancel the zero pairs', function () { var p = Math.min(st.pos, st.neg); set({ pos: st.pos - p, neg: st.neg - p }); });
      if (take) mk('✋ Take away ' + take.n + ' ' + (take.neg ? 'negatives' : 'positives'), function () {
        if (st.taken) return;
        var have = take.neg ? st.neg : st.pos;
        if (have < take.n) { read.innerHTML = 'There are only <b>' + have + '</b> ' + (take.neg ? 'negatives' : 'positives') + ' to take. Add zero pairs first: they don’t change the value.'; return; }
        var o = { taken: true }; if (take.neg) o.neg = st.neg - take.n; else o.pos = st.pos - take.n; set(o);
      });
      var tip = document.createElement('div'); tip.className = 'nia-tip'; tip.textContent = 'Yellow + and red − counters. A + and a − together make a zero pair: they cancel. Buttons work with Tab and Enter.'; node.appendChild(tip);
    }
    draw();
    return { node: node, get: function () { return { pos: st.pos, neg: st.neg, taken: st.taken, value: st.pos - st.neg }; }, set: set,
      lock: function () { locked = true; buttons.forEach(function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): add two integers with different signs. level 2 (Developed): subtract a negative, like
     −7 − (−12), or add decimals with different signs, like −3.5 + 1.25. level 3 (Deep, stretch): the distance between
     two rational numbers as |p − q|. */
  function sumSteps(R, a, b, f, finalLab) {   // a + b with different signs
    var far = Math.abs(a) > Math.abs(b) ? a : b, diff = rnd(Math.abs(Math.abs(a) - Math.abs(b))), ans = rnd(a + b);
    return [
      mc(R, [['Subtract the distances from 0: bigger − smaller', null], ['Add the distances from 0', 'Adding the distances is for two numbers with the same sign. Here one is positive and one negative: they partly cancel.'], ['Keep the sign of the first number and add', 'The first number’s sign doesn’t decide anything. The two numbers pull in opposite directions.']],
        { kind: 'decide', key: 'ia-diff', q: 'One number is positive and one is negative. What do you do?', hint: 'Think of zero pairs: the positives and negatives cancel each other out.', why: 'Opposite signs cancel: the zero pairs disappear, and what is left over is the difference of the distances.' }),
      { kind: 'do', type: 'num', lab: 'difference =', q: 'Distances from 0: ' + txt(Math.abs(a), f) + ' and ' + txt(Math.abs(b), f) + '. Bigger − smaller = ?', ans: [diff], hint: 'Take the smaller distance away from the larger one.',
        why: eq(txt(Math.max(Math.abs(a), Math.abs(b)), f) + ' − ' + txt(Math.min(Math.abs(a), Math.abs(b)), f) + ' = ' + txt(diff, f)), trap: { v: [rnd(Math.abs(a) + Math.abs(b))], say: 'That adds the distances. Opposite signs cancel, so subtract.' } },
      mc(R, [[far < 0 ? 'Negative' : 'Positive', null], [far < 0 ? 'Positive' : 'Negative', 'The answer takes the sign of the number farther from 0: ' + txt(far, f) + '.']],
        { kind: 'decide', key: 'ia-sign', q: 'Is the answer positive or negative?', hint: 'Which number is farther from 0? Its side wins.', why: txt(far, f) + ' is farther from 0, so the answer is ' + (far < 0 ? 'negative' : 'positive') + '.' }),
      { kind: 'do', type: 'num', final: 1, lab: finalLab, q: txt(a, f) + ' + ' + par(b, f) + ' = ?', ownq: txt(a, f) + ' + ' + par(b, f) + ' =', ans: [ans], hint: 'Put the sign on the difference.',
        why: eq(txt(a, f) + ' + ' + par(b, f) + ' = ' + txt(ans, f)) + 'Check on the number line: start at ' + txt(a, f) + ' and move ' + txt(Math.abs(b), f) + ' to the ' + (b > 0 ? 'right' : 'left') + '.',
        trap: [{ v: [-ans], say: 'Check the sign: it comes from the number farther from 0, ' + txt(far, f) + '.' }, { v: [rnd(a < 0 ? -(Math.abs(a) + Math.abs(b)) : Math.abs(a) + Math.abs(b)), rnd(-(Math.abs(a) + Math.abs(b))), rnd(Math.abs(a) + Math.abs(b))], say: 'Opposite signs cancel: subtract the distances, don’t add them.' }] }
    ];
  }
  function gen(level, R) {
    if (level === 1) {
      var a, b, t = 0; do { a = R.i(-9, 9); b = R.i(-9, 9); t++; } while (t < 80 && (a === 0 || b === 0 || (a > 0) === (b > 0) || Math.abs(a) === Math.abs(b)));
      var s1 = a + b;
      return {
        q: 'Work out ' + txt(a) + ' + ' + par(b) + '.',
        fig: { manip: { lo: -10, hi: 10, a: a, drag: true } },
        steps: sumSteps(R, a, b, false, 'Answer:').map(function (s, i) { if (i === 0) s.hint += ' On the number line, drag from ' + txt(a) + ' and move ' + Math.abs(b) + (b > 0 ? ' right.' : ' left.'); return s; }),
        verify: function () { var pos = a; for (var k = 0; k < Math.abs(b); k++) pos += b > 0 ? 1 : -1; return pos === s1 && Math.abs(s1) === Math.abs(Math.abs(a) - Math.abs(b)); }
      };
    }
    if (level === 2) {
      if (R.f() < 0.6) {   // a − (−c)
        var a2, c, z = 0; do { a2 = R.i(-12, 9); c = R.i(2, 15); z++; } while (z < 80 && (a2 === 0 || a2 === -c || Math.abs(a2) === c));
        var res = a2 + c, wrong = a2 - c;
        var stepsS = [
          mc(R, [['Add its opposite: ' + txt(a2) + ' − (−' + c + ') = ' + txt(a2) + ' + ' + c, null],
            ['Drop the brackets: ' + txt(a2) + ' − ' + c, 'That subtracts a positive ' + c + '. Taking away a negative is the same as adding a positive.'],
            ['Subtracting makes it smaller, so the answer is less than ' + txt(a2), 'Not when you subtract a negative: taking away debt makes you richer.']],
            { kind: 'decide', key: 'ia-subneg', q: 'You are subtracting a negative. What do you do?', hint: 'On the number line: subtract means turn around, and a negative means walk backwards.', why: eq(v('a') + ' − (−' + v('b') + ') = ' + v('a') + ' + ' + v('b')) + 'Turn around and walk backwards: you end up moving right.' }),
          { kind: 'do', type: 'num', lab: txt(a2) + ' + ', q: txt(a2) + ' − (−' + c + ') = ' + txt(a2) + ' + ?', ans: [c], hint: 'The opposite of −' + c + '.', why: eq(txt(a2) + ' − (−' + c + ') = ' + txt(a2) + ' + ' + c), trap: { v: [-c], say: 'Change subtracting −' + c + ' into adding its opposite, +' + c + '.' } }
        ];
        if (a2 < 0) stepsS = stepsS.concat(sumSteps(R, a2, c, false, 'Answer:').slice(0, 3));
        stepsS.push({ kind: 'do', type: 'num', final: 1, lab: 'Answer:', q: 'So ' + txt(a2) + ' − (−' + c + ') = ?', ownq: txt(a2) + ' − (−' + c + ') =', ans: [res], hint: a2 < 0 ? 'The difference, with the sign of the number farther from 0.' : 'Add ' + a2 + ' + ' + c + '.',
          why: eq(txt(a2) + ' − (−' + c + ') = ' + txt(a2) + ' + ' + c) + eq(txt(a2) + ' + ' + c + ' = ' + txt(res)),
          trap: [{ v: [wrong], say: 'That is ' + txt(a2) + ' − ' + c + '. Subtracting −' + c + ' means adding ' + c + '.' }, { v: [-res], say: 'Check the sign: you moved right from ' + txt(a2) + '.' }, { v: [-(Math.abs(a2) + c)], say: 'Subtracting a negative moves right, not left.' }] });
        return {
          q: 'Work out ' + txt(a2) + ' − (−' + c + ').',
          fig: { manip: { lo: -16, hi: 16, a: a2, drag: true } },
          steps: stepsS,
          verify: function () { var pos = a2 * 4; for (var k = 0; k < 4 * c; k++) pos -= -1; return pos / 4 === res && res > a2; }
        };
      }
      var x, y, q = 0;
      do { x = -(R.i(1, 8) + R.pick([0.5, 0.25, 0.75])); y = R.i(0, 7) + R.pick([0.25, 0.5, 0.75]); if (R.f() < 0.5) { var tmp = -x; x = -y; y = tmp; x = -x; y = -y; } q++; }
      while (q < 80 && (near(Math.abs(x), Math.abs(y)) || (x > 0) === (y > 0) || near(y, 0)));
      var sum = rnd(x + y);
      return {
        q: 'Work out ' + txt(x) + ' + ' + par(y) + '.',
        fig: { manip: { lo: -10, hi: 10, step: 0.25, a: x, drag: true } },
        steps: sumSteps(R, x, y, false, 'Answer:'),
        verify: function () { return Math.round(x * 100) + Math.round(y * 100) === Math.round(sum * 100); }
      };
    }
    // level 3: distance between two rational numbers
    var p, q3, w = 0, asF = R.f() < 0.4;
    do { p = rnd(R.i(-8, 3) + R.pick([0, 0.25, 0.5, 0.75])); q3 = rnd(R.i(-3, 7) + R.pick([0, 0.5, 0.25, 0.75])); w++; } while (w < 80 && (p >= q3 || p >= 0 || q3 <= 0 || p % 1 === 0 && q3 % 1 === 0));
    if (R.f() < 0.3) { var tq = p; p = q3; q3 = tq; }   // sometimes p is the larger one, so p − q is already positive
    var diffPQ = rnd(p - q3), dist = Math.abs(diffPQ), lo3 = Math.floor(Math.min(p, q3)) - 1, hi3 = Math.ceil(Math.max(p, q3)) + 1;
    return {
      q: 'Point ' + v('p') + ' is at ' + txt(p, asF) + ' and point ' + v('q') + ' is at ' + txt(q3, asF) + '. Find the distance between them' + (asF ? ' (a fraction, mixed number or decimal).' : '.'),
      fig: { manip: { lo: lo3, hi: hi3, pts: [{ v: p, lab: 'p' }, { v: q3, lab: 'q' }] } },
      steps: [
        mc(R, [['Find |' + v('p') + ' − ' + v('q') + '|: subtract, then take the absolute value', null], ['Add them: ' + v('p') + ' + ' + v('q'), 'Adding a negative and a positive partly cancels. Distance needs the gap between them.'], ['Subtract the distances from 0: |' + v('p') + '| − |' + v('q') + '|', 'That only works when both points are on the same side of 0. Here 0 is between them.']],
          { kind: 'decide', key: 'ia-dist', q: 'How do you find the distance between two points on a number line?', hint: 'Distance is how far apart they are, and it is never negative.', why: eq('distance = |' + v('p') + ' − ' + v('q') + '|') }),
        { kind: 'do', type: 'num', lab: v('p') + ' − ' + v('q') + ' =', q: v('p') + ' − ' + v('q') + ' = ' + txt(p, asF) + ' − ' + par(q3, asF) + ' = ?', ans: [diffPQ], hint: q3 < 0 ? 'Subtracting a negative: add its opposite.' : 'Start at ' + txt(p, asF) + ' and move ' + txt(q3, asF) + ' to the left.',
          why: eq(txt(p, asF) + ' − ' + par(q3, asF) + ' = ' + txt(diffPQ, asF)), trap: [{ v: [rnd(p + q3)], say: 'That adds them. Subtract: ' + v('p') + ' − ' + v('q') + '.' }, { v: [-diffPQ], say: 'Check the sign: work out ' + v('p') + ' − ' + v('q') + ' (you can take the absolute value next).' }] },
        mc(R, [['Take the absolute value: a distance is never negative', null], ['Keep the negative sign: it shows the direction', 'A distance has no direction: 2 km is 2 km either way.'], ['Start again and add instead', 'Subtracting was right. Just drop the sign with the absolute value.']],
          { kind: 'decide', key: 'ia-abs', q: v('p') + ' − ' + v('q') + ' came out ' + (diffPQ < 0 ? 'negative' : 'positive') + '. What is the distance?', hint: 'How far apart are they, ignoring direction?', why: 'Absolute value is distance from 0: |' + txt(diffPQ, asF) + '| = ' + txt(dist, asF) + '.' }),
        { kind: 'do', type: 'num', final: 1, lab: 'distance =', q: 'distance = |' + txt(diffPQ, asF) + '| = ?', ownq: 'The distance:', ans: [dist], hint: 'Drop the sign.',
          why: eq('distance = |' + txt(p, asF) + ' − ' + par(q3, asF) + '|') + eq('distance = |' + txt(diffPQ, asF) + '|') + eq('distance = ' + txt(dist, asF)) + 'Check: |' + v('q') + ' − ' + v('p') + '| = ' + txt(dist, asF) + ' too.',
          trap: [{ v: [diffPQ].filter(function (z2) { return z2 < 0; }), say: 'A distance is never negative. Take the absolute value.' }, { v: [rnd(Math.abs(Math.abs(p) - Math.abs(q3)))].filter(function (z2) { return !near(z2, dist); }), say: '0 is between the points, so their distances from 0 add: use |' + v('p') + ' − ' + v('q') + '|.' }] }
      ],
      verify: function () { return near(Math.abs(Math.round(p * 4) - Math.round(q3 * 4)) / 4, dist) && near(Math.abs(q3 - p), dist); }
    };
  }

  SK[ID] = {
    id: ID, area: 'NS', name: 'Add and subtract integers', full: 'Add and subtract integers and rational numbers',
    manip: manip, gen: gen,
    hook: {
      q: 'It is −7 °C at night. By noon the temperature is 12 degrees warmer. Which calculation gives the noon temperature, and what is it?',
      choices: ['−7 + 12 = 5 °C', '−7 − 12 = −19 °C', '7 + 12 = 19 °C'], ans: 0,
      after: 'Warmer means move up (right) 12 from −7, which lands on 5 °C. Moving along the number line is how adding and subtracting signed numbers works, and zero pairs explain why. Let’s try both.'
    },
    notes: [
      { text: 'Adding a positive number moves <b>right</b> on the number line. Show −3 + 5: drag the yellow point from −3 to where you land.',
        manip: { lo: -10, hi: 10, a: -3, drag: true },
        blank: { type: 'manip', check: function (s) { return s.end === 2; }, ans: '2', fill: function (m) { m.set({ end: 2 }); }, no: 'Start at −3 and move 5 to the right: −2, −1, 0, 1, 2.' },
        keep: 'Adding a positive moves right: −3 + 5 = 2.' },
      { text: 'Adding a negative number moves <b>left</b>.', blank: { type: 'type', text: '4 + (−6) = {{0}}', ans: [-2], no: 'From 4, move 6 to the left: you pass 0 and land on −2.' },
        keep: 'Adding a negative moves left: 4 + (−6) = {{0}}.' },
      { text: 'With counters, a + and a − make a <b>zero pair</b>: together they are worth 0. This shows 4 + (−6). Press <b>⊘ Cancel the zero pairs</b>.',
        manip: { mode: 'chips', pos: 4, neg: 6 },
        blank: { type: 'manip', check: function (s) { return s.pos === 0 && s.neg === 2; }, ans: '2 negatives left', fill: function (m) { m.set({ pos: 0, neg: 2 }); }, no: 'Press ⊘ Cancel the zero pairs: 4 pairs cancel and 2 negatives are left.' },
        keep: 'A zero pair (+ and −) is worth 0. 4 + (−6): 4 pairs cancel, 2 negatives are left.' },
      { text: 'So when the signs are different, the numbers partly cancel. What is the rule?',
        blank: { type: 'choose', choices: ['Subtract the distances from 0; the answer takes the sign of the number farther from 0', 'Add the distances; keep the sign of the first number', 'The answer is always negative'], ans: 0, no: 'The zero pairs cancel, and the leftovers are the kind there were more of.' },
        keep: 'Different signs: subtract the distances, and keep the sign of the number farther from 0.' },
      { text: 'Subtracting means <b>turn around</b>. A negative number means walk <b>backwards</b>. Press <b>▶ Walk it</b> to watch 2 − (−3).',
        manip: { lo: -6, hi: 8, a: 2, b: -3, op: '−', walk: true },
        blank: { type: 'type', text: '2 − (−3) = {{0}}', ans: [5], no: 'Facing left and walking backwards takes you to the right: 2 + 3 = 5.' },
        keep: 'Subtract = turn around; negative = walk backwards. 2 − (−3) = {{0}}.' },
      { text: 'Counters agree. To take 3 negatives away from 2 positives, first add zero pairs (they are worth 0). Add 3 zero pairs, then press <b>✋ Take away</b>.',
        manip: { mode: 'chips', pos: 2, neg: 0, take: { neg: 1, n: 3 } },
        blank: { type: 'manip', check: function (s) { return s.taken; }, ans: '5 positives', fill: function (m) { m.set({ pos: 5, neg: 0, taken: true }); }, no: 'Press ＋ Add a zero pair three times, then ✋ Take away 3 negatives. 5 positives are left.' },
        keep: 'Taking away negatives leaves positives: 2 − (−3) = 5.' },
      { text: 'So subtracting a negative is the same as adding its opposite. Which matches −7 − (−12)?',
        blank: { type: 'choose', choices: ['−7 + 12', '−7 − 12', '7 + 12'], ans: 0, no: 'Change “− (−12)” into “+ 12”. The −7 stays as it is.' },
        keep: '<div class="eqbox">' + v('a') + ' − (−' + v('b') + ') = ' + v('a') + ' + ' + v('b') + '</div> −7 − (−12) = −7 + 12 = 5' },
      { text: 'Spot the mistake. Ben says −7 − (−12) = −19, because “subtracting makes it smaller.” Is he right?',
        blank: { type: 'choose', choices: ['Yes', 'No: −7 − (−12) = −7 + 12 = 5. Subtracting a negative makes it bigger'], ans: 1, no: '−19 is −7 − 12. Taking away −12 moves you 12 to the right.' },
        keep: 'Trap: subtracting does not always make a number smaller. −7 − (−12) = 5, not −19.' },
      { text: 'The same rules work for decimals. In −3.5 + 1.25 the signs differ: 3.5 − 1.25 = 2.25, and −3.5 is farther from 0.',
        blank: { type: 'type', text: '−3.5 + 1.25 = {{0}}', ans: [-2.25], no: 'The difference is 2.25, and it takes the sign of −3.5: negative.' },
        keep: 'Decimals too: −3.5 + 1.25 = {{0}}.' }
    ],
    example: {
      q: 'Work out −8 − (−5).',
      fig: { manip: { lo: -10, hi: 4, a: -8, b: -5, op: '−', walk: true } },
      steps: [
        { type: 'mc', q: 'What do you do first?', choices: ['Change it to −8 + 5', 'Change it to −8 − 5', 'Change it to 8 + 5'], ans: 0 },
        { type: 'num', q: 'The signs differ. Distances 8 and 5: bigger − smaller = ?', ans: [3] },
        { type: 'mc', q: 'Positive or negative?', choices: ['Negative: −8 is farther from 0', 'Positive: we added'], ans: 0 },
        { type: 'num', q: '−8 − (−5) = ?', ans: [-3] }
      ],
      whys: [
        eq('−8 − (−5) = −8 + 5') + 'Subtracting a negative = adding its opposite.',
        eq('8 − 5 = 3') + 'Five zero pairs cancel; 3 negatives are left.',
        'The sign of the number farther from 0 wins.',
        eq('−8 − (−5) = −3') + 'On the number line: from −8, turn around and walk backwards 5, so you move right to −3.'
      ]
    },
    summaryTitle: 'Add and subtract signed numbers'
  };
})();
