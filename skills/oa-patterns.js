/* Skill: Number patterns from rules (oa-patterns).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a tile-pattern manipulative (build the
   next stage, watch the table grow, plot matching terms as points), guided practice in decide / do steps, then On your
   own. Problems are generated fresh each time; every answer is computed from the rule and then checked a second way
   (by listing the terms one at a time). */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  function term(s, d, n) { return s + (n - 1) * d; }   // the nth term: the 1st term is the start
  function list(s, d, n) { var a = [], v = s; for (var i = 0; i < n; i++) { a.push(v); v += d; } return a; }   // one at a time (the check)
  function ord(n) { return n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'); }
  function pair(a, b) { return '(' + a + ', ' + b + ')'; }
  var COL = ['#3D7FD1', '#E07B2A'];

  /* ---------------- the manipulative: growing tile patterns, a table and a graph ----------------
     cfg: { pats: [{ s, d, name }], done (stages already built), build (the student builds the next stage tile by tile),
            table, graph (plot (A, B) pairs; needs two patterns), pick (a point the student moves on the graph),
            gx, gy (graph size), max, still, noRead } */
  function css() {
    if (document.getElementById('sk-oa-patterns')) return;
    var s = document.createElement('style'); s.id = 'sk-oa-patterns';
    s.textContent = [
      '.pt-manip{margin:10px 0;max-width:700px}',
      '.pt-pad{background:var(--paper);color:var(--paperink);border-radius:12px;padding:12px 14px}',
      '.pt-pat{margin:4px 0 10px}',
      '.pt-name{font:700 14px var(--ui);margin-bottom:4px}',
      '.pt-stages{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}',
      '.pt-stage{display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px;border-radius:8px;border:2px solid #D8CFB4;min-width:48px}',
      '.pt-stage.bld{border-style:dashed;border-color:#8C7A4A;background:#FFF9E6}',
      '.pt-tiles{display:flex;gap:2px;align-items:flex-end;min-height:12px}',
      '.pt-col{display:flex;flex-direction:column-reverse;gap:2px}',
      '.pt-t{width:10px;height:10px;border-radius:2px;display:block}',
      '.pt-cap{font:600 12px var(--ui);color:#4A4458;white-space:nowrap}',
      '.pt-zero{font:600 12px var(--ui);color:#6B6450;height:12px}',
      '.pt-pm{display:flex;gap:4px}',
      '.pt-pm button{font:700 15px var(--ui);width:30px;height:28px;border-radius:8px;border:2px solid #8C7A4A;background:#fff;color:#1B1A22;cursor:pointer}',
      '.pt-pm button:focus-visible{outline:3px solid #E8584C}',
      '.pt-table{border-collapse:collapse;margin-top:6px;font:600 15px var(--ui)}',
      '.pt-table th,.pt-table td{border:1px solid #C9C2AE;padding:3px 9px;text-align:center}',
      '.pt-table th{background:#EFE7CF;font-size:13px}',
      '.pt-table td.q{color:#8C7A4A}',
      '.pt-svg{display:block;width:100%;max-width:440px;height:auto;margin:0 auto;touch-action:none}',
      '.pt-svg:focus-visible{outline:3px solid #E8584C;border-radius:8px}',
      '.pt-gl{stroke:#D8CFB4;stroke-width:1}.pt-ax{stroke:#1B1A22;stroke-width:2}',
      '.pt-tk{font:600 11px var(--ui);fill:#2A2638}.pt-al{font:700 13px var(--ui);fill:#1B1A22}',
      '.pt-dot{fill:#1F5FA8;stroke:#fff;stroke-width:1.5}.pt-cur{fill:#E8584C;stroke:#1B1A22;stroke-width:2}',
      '.pt-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
      '.pt-read{font-size:15px;margin-top:6px;min-height:1.4em}'
    ].join('\n');
    document.head.appendChild(s);
  }
  function tilesHTML(s, d, count, color) {   // the start's tiles (grey) in one column, then a column of d for each step
    if (count <= 0) return '<div class="pt-zero">0 tiles</div>';
    var cols = [], left = count, first = Math.min(s, left);
    if (first > 0) { cols.push({ n: first, c: '#8A8577' }); left -= first; }
    var k = 0; while (left > 0) { var n = Math.min(d || left, left); cols.push({ n: n, c: k % 2 ? shade(color) : color }); left -= n; k++; }
    return '<div class="pt-tiles">' + cols.map(function (c) { var t = ''; for (var i = 0; i < c.n; i++) t += '<i class="pt-t" style="background:' + c.c + '"></i>'; return '<span class="pt-col">' + t + '</span>'; }).join('') + '</div>';
  }
  function shade(c) { return c === COL[0] ? '#7FB0EA' : '#F2AA6B'; }
  function manip(cfg) {
    cfg = cfg || {}; css();
    var pats = cfg.pats || [{ s: 0, d: 3, name: 'A' }], max = cfg.max || 6, still = !!cfg.still, locked = still;
    var done = Math.max(1, cfg.done || 2), bld = [], msg = '', cur = { x: 0, y: 0 }, placed = false;
    function resetBld() { bld = pats.map(function (p) { return term(p.s, p.d, done); }); }
    resetBld();
    var node = document.createElement('div'); node.className = 'pt-manip';
    var pad = document.createElement('div'); pad.className = 'pt-pad'; node.appendChild(pad);
    var read = document.createElement('div'); read.className = 'pt-read'; read.setAttribute('aria-live', 'polite');
    var btns = document.createElement('div'); btns.className = 'pt-btns';
    if (!still) { node.appendChild(btns); if (!cfg.noRead) node.appendChild(read); }
    var canBuild = function () { return cfg.build && !locked && done < max; };
    var gx = cfg.gx || 12, gy = cfg.gy || 24;
    function niceStep(m) { var c = [1, 2, 4, 5, 10, 20]; for (var i = 0; i < c.length; i++) if (m / c[i] <= 12) return c[i]; return 25; }
    function graph() {
      var W = 440, H = 300, L = 46, B = 40, T = 14, Rr = 16, sx = niceStep(gx), sy = niceStep(gy);
      var X = function (v) { return L + v / gx * (W - L - Rr); }, Y = function (v) { return H - B - v / gy * (H - B - T); }, h = '', v;
      for (v = 0; v <= gx; v += sx) h += '<line class="pt-gl" x1="' + X(v) + '" y1="' + Y(0) + '" x2="' + X(v) + '" y2="' + Y(gy) + '"/><text class="pt-tk" x="' + X(v) + '" y="' + (Y(0) + 15) + '" text-anchor="middle">' + v + '</text>';
      for (v = 0; v <= gy; v += sy) h += '<line class="pt-gl" x1="' + X(0) + '" y1="' + Y(v) + '" x2="' + X(gx) + '" y2="' + Y(v) + '"/><text class="pt-tk" x="' + (X(0) - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + (v ? v : '') + '</text>';
      h += '<line class="pt-ax" x1="' + X(0) + '" y1="' + Y(0) + '" x2="' + X(gx) + '" y2="' + Y(0) + '"/><line class="pt-ax" x1="' + X(0) + '" y1="' + Y(0) + '" x2="' + X(0) + '" y2="' + Y(gy) + '"/>';
      h += '<text class="pt-al" x="' + ((L + W - Rr) / 2) + '" y="' + (H - 6) + '" text-anchor="middle">Pattern ' + pats[0].name + ' term</text>';
      h += '<text class="pt-al" transform="translate(13,' + ((T + H - B) / 2) + ') rotate(-90)" text-anchor="middle">Pattern ' + pats[1].name + ' term</text>';
      for (var n = 1; n <= done; n++) { var a = term(pats[0].s, pats[0].d, n), b = term(pats[1].s, pats[1].d, n); if (a <= gx && b <= gy) h += '<circle class="pt-dot" cx="' + X(a) + '" cy="' + Y(b) + '" r="6"/>'; }
      if (cfg.pick && !locked && placed) h += '<circle class="pt-cur" cx="' + X(cur.x) + '" cy="' + Y(cur.y) + '" r="7"/>';
      return { svg: '<svg class="pt-svg" viewBox="0 0 ' + W + ' ' + H + '"' + (cfg.pick && !locked ? ' tabindex="0" role="application" aria-label="Graph. Click a point, or use the arrow keys to move your point."' : ' role="img" aria-label="Graph of matching terms"') + '>' + h + '</svg>', X: X, Y: Y, W: W, H: H, sx: sx, sy: sy };
    }
    var G = null;
    function draw() {
      var h = '';
      if (!cfg.graph) {
        pats.forEach(function (p, pi) {
          h += '<div class="pt-pat"><div class="pt-name" style="color:' + (pi ? '#9A4A0E' : '#1F4F8A') + '">Pattern ' + p.name + ': start at ' + p.s + ', add ' + p.d + '</div><div class="pt-stages">';
          for (var n = 1; n <= done; n++) h += '<div class="pt-stage">' + tilesHTML(p.s, p.d, term(p.s, p.d, n), COL[pi]) + '<div class="pt-cap">Stage ' + n + (cfg.noRead ? '' : ': ' + term(p.s, p.d, n)) + '</div></div>';
          if (canBuild()) h += '<div class="pt-stage bld">' + tilesHTML(p.s, p.d, bld[pi], COL[pi]) + '<div class="pt-pm"><button type="button" data-pm="' + pi + ',-1" aria-label="Pattern ' + p.name + ': remove a tile">−</button><button type="button" data-pm="' + pi + ',1" aria-label="Pattern ' + p.name + ': add a tile">+</button></div><div class="pt-cap">Stage ' + (done + 1) + ': ' + bld[pi] + '?</div></div>';
          h += '</div></div>';
        });
        if (cfg.table) {
          var cols = done + (canBuild() ? 1 : 0), i;
          h += '<table class="pt-table"><tr><th>Term number</th>'; for (i = 1; i <= cols; i++) h += '<th>' + i + '</th>'; h += '</tr>';
          pats.forEach(function (p, pi) { h += '<tr><th>Pattern ' + p.name + '</th>'; for (i = 1; i <= cols; i++) h += i <= done ? '<td>' + term(p.s, p.d, i) + '</td>' : '<td class="q">' + bld[pi] + '?</td>'; h += '</tr>'; });
          h += '</table>';
        }
      } else { G = graph(); h += G.svg; }
      pad.innerHTML = h;
      Array.prototype.forEach.call(pad.querySelectorAll('[data-pm]'), function (b) { b.onclick = function () { var a = b.getAttribute('data-pm').split(','); bld[+a[0]] = Math.max(0, bld[+a[0]] + (+a[1])); msg = ''; draw(); var f = pad.querySelector('[data-pm="' + a.join(',') + '"]'); if (f) f.focus(); }; });
      if (cfg.graph && cfg.pick && !locked) wireGraph();
      drawBtns();
      if (cfg.noRead) { read.innerHTML = ''; return; }
      if (cfg.graph) read.innerHTML = msg || (cfg.pick ? (placed ? 'Your point: <b>' + pair(cur.x, cur.y) + '</b>.' : 'Click the graph (or use the arrow keys) to place a point.') : '');
      else read.innerHTML = msg || (canBuild() ? 'Building stage ' + (done + 1) + ': ' + pats.map(function (p, i) { return 'Pattern ' + p.name + ' has ' + bld[i] + ' tiles'; }).join(', ') + '. Add tiles, then press Add stage.' : done + ' stages built.');
    }
    function wireGraph() {
      var svg = pad.querySelector('svg'); if (!svg) return;
      var snap = function (e) { var r = svg.getBoundingClientRect(), px = (e.clientX - r.left) * G.W / r.width, py = (e.clientY - r.top) * G.H / r.height;
        var x = (px - G.X(0)) / (G.X(gx) - G.X(0)) * gx, y = (G.Y(0) - py) / (G.Y(0) - G.Y(gy)) * gy; return { x: Math.max(0, Math.min(gx, Math.round(x))), y: Math.max(0, Math.min(gy, Math.round(y))) }; };
      svg.addEventListener('pointerdown', function (e) { cur = snap(e); placed = true; msg = ''; draw(); var s2 = pad.querySelector('svg'); if (s2) s2.focus(); });
      svg.addEventListener('keydown', function (e) {
        var d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return; e.preventDefault();
        cur = { x: Math.max(0, Math.min(gx, cur.x + d[0])), y: Math.max(0, Math.min(gy, cur.y + d[1])) }; placed = true; msg = ''; draw(); var s2 = pad.querySelector('svg'); if (s2) s2.focus();
      });
    }
    function drawBtns() {
      btns.innerHTML = ''; if (locked) return;
      var mk = function (t, f, cls) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small' + (cls || ''); b.textContent = t; b.onclick = f; btns.appendChild(b); };
      if (canBuild()) mk('Add stage ' + (done + 1) + ' ▸', function () {
        var bad = pats.map(function (p, i) { var want = term(p.s, p.d, done + 1), have = bld[i]; return have === want ? null : 'Pattern ' + p.name + ' adds ' + p.d + ' each stage, and stage ' + (done + 1) + ' has ' + (have - term(p.s, p.d, done)) + ' more than stage ' + done + '.'; }).filter(Boolean);
        if (bad.length) { msg = '✋ Not yet. ' + bad.join(' '); draw(); return; }
        done++; resetBld(); msg = '✓ Stage ' + done + ' added.'; draw(); var b = btns.querySelector('button'); if (b) b.focus();
      }, ' primary');
      if (cfg.build) mk('⟲ Start over', function () { done = Math.max(1, cfg.done || 2); resetBld(); msg = ''; draw(); });
    }
    draw();
    return { node: node, get: function () { return { done: done, bld: bld.slice(), point: placed ? [cur.x, cur.y] : null }; },
      set: function (o) { if (o.done) { done = o.done; resetBld(); } if (o.point) { cur = { x: o.point[0], y: o.point[1] }; placed = true; } msg = ''; draw(); }, lock: function () { locked = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): one rule; the 4th and 6th terms. level 2 (Developed): start at 0, add a / start at 0, add b; how
     the terms compare. level 3 (Deep, stretch): graph the pairs of matching terms and describe the relationship. */
  function gen(level, R) {
    var en = E(), eq = en.eq;
    if (level === 1) {
      var s = R.i(1, 9), d = R.i(2, 6); if (d === s) s++;
      var t3 = term(s, d, 3), t4 = term(s, d, 4), t6 = term(s, d, 6), L = list(s, d, 6);
      return {
        q: 'A pattern starts at <b>' + s + '</b> and adds <b>' + d + '</b> each time. The 1st term is ' + s + '. Find the 4th term and the 6th term.',
        fig: { manip: { pats: [{ s: s, d: d, name: 'A' }], done: 2, build: true, max: 6 } },
        steps: [
          { kind: 'decide', key: 'pt-rule', type: 'mc', q: 'How do you get from one term to the next?', choices: ['Add ' + d, 'Multiply by ' + d, 'Add ' + s], ans: 0, hint: 'Read the rule again: what happens "each time"?', why: 'The rule: start at ' + s + ', then add ' + d + ' each time.' },
          { kind: 'do', type: 'num', final: 1, lab: '4th term =', q: 'The terms so far are ' + s + ', ' + (s + d) + ', ' + t3 + '. What is the 4th term?', ans: [t4], hint: 'Use the rule on the 3rd term.', why: eq(t3 + ' + ' + d + ' = ' + t4),
            trap: { v: [t3 * d, t3 + s], say: 'That uses the wrong rule. Each term is the one before plus ' + d + '.' } },
          { kind: 'decide', key: 'pt-far', type: 'mc', q: 'How do you find the 6th term?', choices: ['Keep adding ' + d + ': two more times after the 4th term', 'Double the 3rd term, because 6 is double 3', 'Add 6 to the start'], ans: 0,
            hint: 'Patterns that add the same amount don\'t double. Count the jumps.', why: 'Keep using the rule, one jump at a time (or add ' + d + ' × 2 to the 4th term).' },
          { kind: 'do', type: 'num', final: 1, lab: '6th term =', q: 'What is the 6th term?', ans: [t6], hint: 'From the 4th term, add ' + d + ', then add ' + d + ' again.', why: eq(t4 + ' + ' + d + ' = ' + (t4 + d)) + eq(t4 + d + ' + ' + d + ' = ' + t6) + 'The pattern: ' + L.join(', ') + '.',
            trap: { v: [2 * t3, s + 6 * d, 6 * d].filter(function (x) { return x !== t6; }), say: 'Count the jumps: the 6th term is 5 jumps of ' + d + ' after the start (the 1st term is the start). Doubling doesn\'t work for an adding pattern.' } }
        ],
        verify: function () { return L[3] === t4 && L[5] === t6; }
      };
    }
    var a = R.i(2, level === 3 ? 4 : 5), k = R.i(2, level === 3 ? 4 : 3), b = a * k;
    var A = list(0, a, 7), B = list(0, b, 7);
    if (level === 2) {
      return {
        q: 'Pattern A: start at 0, add <b>' + a + '</b>. Pattern B: start at 0, add <b>' + b + '</b>. The 1st term of each is 0. How do the terms compare?',
        fig: { manip: { pats: [{ s: 0, d: a, name: 'A' }, { s: 0, d: b, name: 'B' }], done: 2, build: true, table: true, max: 6 } },
        steps: [
          { kind: 'decide', key: 'pt-make', type: 'mc', q: 'How do you make the terms of Pattern A?', choices: ['Start at 0 and keep adding ' + a, 'Multiply each term by ' + a, 'Add ' + a + ' to the term number'], ans: 0, hint: 'The rule says what to do each time.', why: 'Start at 0, add ' + a + ' each time.' },
          { kind: 'do', type: 'num', q: 'Pattern A: the 1st term is 0. Type the 2nd, 3rd, 4th and 5th terms.', ans: A.slice(1, 5), hint: 'Each one is the one before plus ' + a + '.', why: 'Pattern A: ' + A.slice(0, 5).join(', ') + ' …', trap: { v: [1, 2], say: 'That is a term number, not a term. The 2nd term is the 1st term plus ' + a + '.' } },
          { kind: 'do', type: 'num', q: 'Pattern B: the 1st term is 0. Type the 2nd, 3rd, 4th and 5th terms.', ans: B.slice(1, 5), hint: 'Each one is the one before plus ' + b + '.', why: 'Pattern B: ' + B.slice(0, 5).join(', ') + ' …', trap: { v: [a, 1, 2], say: 'Use Pattern B\'s rule: add ' + b + '.' } },
          { kind: 'decide', key: 'pt-compare', type: 'mc', q: 'How should you compare the two patterns?', choices: ['Match terms in the same position: 2nd with 2nd, 3rd with 3rd', 'Match the 2nd term of A with the 3rd term of B', 'Compare each term with the next one in its own pattern'], ans: 0,
            hint: 'Line them up in the table, one column at a time.', why: 'Compare terms in the same position: ' + A.slice(1, 4).map(function (x, i) { return x + ' and ' + B[i + 1]; }).join(', ') + '.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Each term of B is', unit: 'times the matching term of A', q: 'Each term of Pattern B is how many times the matching term of Pattern A?', ans: [k], hint: 'Try one column: ' + A[3] + ' and ' + B[3] + '. Then check another.', why: eq(B[3] + ' ÷ ' + A[3] + ' = ' + k) + 'Every column works: B adds ' + b + ', which is ' + k + ' × ' + a + ', and both start at 0.',
            trap: { v: [b - a, b, a].filter(function (x) { return x !== k; }), say: 'Compare matching terms by dividing, like ' + B[3] + ' ÷ ' + A[3] + '. Taking the rules apart (or comparing out of order) gives that.' } },
          { kind: 'do', type: 'num', final: 1, lab: '10th term of B =', q: 'What is the 10th term of Pattern B?', ans: [term(0, b, 10)], hint: 'The 1st term is 0, so how many jumps of ' + b + ' get to the 10th?', why: eq('9 × ' + b + ' = ' + term(0, b, 10)) + '9 jumps after the start. Check: it is ' + k + ' times the 10th term of A, ' + term(0, a, 10) + '.',
            trap: { v: [10 * b], say: 'The 1st term is 0, so the 10th term is 9 jumps of ' + b + ', not 10. That mixes up the term number and the value.' } }
        ],
        verify: function () { for (var i = 1; i < 7; i++) if (B[i] !== k * A[i]) return false; return list(0, b, 10)[9] === 9 * b; }
      };
    }
    // level 3: graph the pairs
    var gx = 6 * a, gy = 6 * b;
    return {
      q: 'Pattern A: start at 0, add <b>' + a + '</b>. Pattern B: start at 0, add <b>' + b + '</b>. Each pair of matching terms makes a point (A term, B term). The first three points are graphed. Find the 4th point, how the coordinates compare, and the 7th point.',
      fig: { manip: { pats: [{ s: 0, d: a, name: 'A' }, { s: 0, d: b, name: 'B' }], done: 3, graph: true, pick: true, gx: gx, gy: gy } },
      steps: [
        { kind: 'decide', key: 'pt-pair', type: 'mc', q: 'Which numbers make each point?', choices: ['(term of A, term of B) from the same position', '(term number, term of A)', '(term of A, the next term of B)'], ans: 0, hint: 'The question says what goes first and what goes second.', why: 'Each point pairs matching terms: ' + pair(A[0], B[0]) + ', ' + pair(A[1], B[1]) + ', ' + pair(A[2], B[2]) + '.' },
        { kind: 'do', type: 'num', lab: '4th point: (', unit: ')', q: 'What is the 4th point?', ans: [A[3], B[3]], hint: 'Find the 4th term of each pattern. Move your point on the graph to see where it lands.', why: eq(pair(A[3], B[3])) + 'The 4th terms: ' + A[3] + ' in A and ' + B[3] + ' in B.',
          trap: { v: [4, 3, A[2]], say: 'Use the terms, not the term numbers, and keep them in the same position.' } },
        { kind: 'decide', key: 'pt-line', type: 'mc', q: 'What do the points look like?', choices: ['A straight line through (0, 0)', 'A curve that gets steeper', 'A straight line that misses (0, 0)'], ans: 0, hint: 'Each point is the same step up and the same step across from the last.', why: 'Each step goes ' + a + ' across and ' + b + ' up, starting at (0, 0): a straight line through (0, 0).' },
        { kind: 'do', type: 'num', final: 1, lab: 'Each B term is', unit: 'times its A term', q: 'Each <i class="mv">y</i>-coordinate is how many times its <i class="mv">x</i>-coordinate?', ans: [k], hint: 'Divide one point\'s B term by its A term, then check another point.', why: eq(B[3] + ' ÷ ' + A[3] + ' = ' + k) + 'Every point has <i class="mv">y</i> = ' + k + '<i class="mv">x</i>.',
          trap: { v: [b - a, b, a].filter(function (x) { return x !== k; }), say: 'Divide matching terms (B ÷ A). Subtracting the rules, or comparing out of order, gives that.' } },
        { kind: 'do', type: 'num', final: 1, lab: '7th point: (', unit: ')', q: 'What is the 7th point?', ans: [A[6], B[6]], hint: 'The 1st term is 0, so the 7th term is 6 jumps from the start.', why: eq(pair('6 × ' + a, '6 × ' + b) + ' = ' + pair(A[6], B[6])) + 'Check: ' + B[6] + ' is ' + k + ' × ' + A[6] + ' ✓',
          trap: { v: [7 * a, 7], say: 'The 1st term is 0, so the 7th term is 6 jumps, not 7. Don\'t mix up the term number and the value.' } }
      ],
      verify: function () { return B[6] === k * A[6] && A[6] === 6 * a && term(0, b, 4) === B[3]; }
    };
  }
  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }

  SK['oa-patterns'] = {
    id: 'oa-patterns', area: 'OA', name: 'Number patterns', full: 'Number patterns from rules',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'Ana saves <b>$3</b> a week. Ben saves <b>$6</b> a week. Both start with $0. As the weeks go by, how does Ben\'s total compare with Ana\'s?',
      choices: ['Always $3 more', 'Always twice as much', 'It changes from week to week'], ans: 1,
      after: 'Week by week: 3 and 6, 6 and 12, 9 and 18. Ben always has <b>twice</b> as much, because his rule adds twice as much from the same start. Rules make patterns, and you can compare the patterns.'
    },
    notes: [
      { text: 'A pattern rule says where to start and what to do each time. This is "start at 2, add 3". Build stage 4: press + to add tiles, then press <b>Add stage 4</b>.',
        manip: { pats: [{ s: 2, d: 3, name: 'A' }], done: 3, build: true, table: true, max: 6 },
        blank: { type: 'manip', check: function (s) { return s.done >= 4; }, ans: 'stage 4 built', fill: function (m) { m.set({ done: 4 }); }, no: 'Stage 4 needs 3 more tiles than stage 3: press + three times, then Add stage 4.' },
        keep: 'A rule gives a start and a step: start at 2, add 3.' },
      { text: 'Write the pattern as numbers.', blank: { type: 'type', text: 'Start at 2, add 3: 2, 5, 8, {{0}}, {{1}}', ans: [11, 14], no: 'Each term is the one before plus 3.' },
        keep: 'Start at 2, add 3: 2, 5, 8, {{0}}, {{1}}, …' },
      { text: 'The term number is the position. The term is the value in that position. In 2, 5, 8, 11, what is the 3rd term?', blank: { type: 'type', text: '3rd term = {{0}}', ans: [8], no: 'Count positions: 1st is 2, 2nd is 5, 3rd is …' },
        keep: 'Term number = position. Term = the value there. The 3rd term of 2, 5, 8, 11 is {{0}}.' },
      { text: 'Jo says the 10th term of "start at 0, add 3" is 30. Is she right?', blank: { type: 'choose', choices: ['Yes: 10 × 3 is 30', 'No: the 1st term is 0, so the 10th term is 9 jumps of 3, which is 27'], ans: 1, no: 'List them: 0, 3, 6, … The 1st term is 0, the 2nd is 3, so the 10th is 9 × 3.' },
        keep: 'Trap: don\'t confuse term number and value. "Start at 0, add 3": the 10th term is 9 × 3 = 27.' },
      { text: 'Here are "start at 0, add 3" and "start at 0, add 6" side by side. Build stage 4 of both patterns.',
        manip: { pats: [{ s: 0, d: 3, name: 'A' }, { s: 0, d: 6, name: 'B' }], done: 3, build: true, table: true, max: 6 },
        blank: { type: 'type', text: 'Stage 4: A has {{0}} tiles and B has {{1}} tiles', ans: [9, 18], no: 'A adds 3 to 6. B adds 6 to 12.' },
        keep: 'Stage 4: A has {{0}} tiles, B has {{1}}.' },
      { text: 'Compare terms in the same position: 3 and 6, 6 and 12, 9 and 18.', blank: { type: 'type', text: 'Each term of B is {{0}} times the matching term of A', ans: [2], no: '6 ÷ 3, 12 ÷ 6, 18 ÷ 9.' },
        keep: 'Compare matching terms: each term of B is {{0}} times the term of A.' },
      { text: 'Why is B always double A?', blank: { type: 'choose', choices: ['B adds 6, which is 2 × 3, every step, from the same start of 0', 'B has more terms than A', 'Because 6 − 3 is 3'], ans: 0, no: 'Both start at 0, and each step B adds double what A adds.' },
        keep: 'Same start (0), and B\'s step is 2 × A\'s step, so every term of B is 2 × A.' },
      { text: 'Pair matching terms as points (A term, B term): (0, 0), (3, 6), (6, 12). Place your own point on the graph. Which pair comes next?',
        manip: { pats: [{ s: 0, d: 3, name: 'A' }, { s: 0, d: 6, name: 'B' }], done: 3, graph: true, pick: true, gx: 15, gy: 30 },
        blank: { type: 'choose', choices: ['(9, 18)', '(9, 12)', '(4, 18)'], ans: 0, no: 'The 4th terms are 9 (A) and 18 (B). Mixing positions or using the term number gives the others.' },
        keep: 'Points (A, B): (0, 0), (3, 6), (6, 12), (9, 18) lie on a straight line through (0, 0).' }
    ],
    example: {
      q: 'Pattern A: start at 0, add 4. Pattern B: start at 0, add 12. How do the terms compare?',
      fig: { manip: { pats: [{ s: 0, d: 4, name: 'A' }, { s: 0, d: 12, name: 'B' }], done: 2, table: true } },
      steps: [
        { type: 'num', q: 'Pattern A: the 2nd, 3rd and 4th terms?', ans: [4, 8, 12] },
        { type: 'num', q: 'Pattern B: the 2nd, 3rd and 4th terms?', ans: [12, 24, 36] },
        { type: 'mc', q: 'Which terms do you compare?', choices: ['The ones in the same position', 'Each term with the next one', 'The 2nd of A with the 3rd of B'], ans: 0 },
        { type: 'num', q: 'Each term of B is how many times the matching term of A?', ans: [3] },
        { type: 'num', q: 'So the 6th term of B is?', ans: [60] }
      ],
      whys: ['A: 0, 4, 8, 12 … (add 4 each time).', 'B: 0, 12, 24, 36 … (add 12 each time).', 'Line them up by position: 4 and 12, 8 and 24, 12 and 36.',
        '<div class="eqln">12 ÷ 4 = 3</div>Every column: B adds 12, which is 3 × 4, from the same start.', '<div class="eqln">5 × 12 = 60</div>The 6th term is 5 jumps after the start. Check: 3 × 20 = 60 ✓']
    },
    summaryTitle: 'Number patterns'
  };
})();
