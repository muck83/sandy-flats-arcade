/* Skill: Square roots and cube roots; solve x² = p and x³ = p (oa-roots).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a square-and-cube builder (squares
   from unit tiles and cubes from unit cubes: √49 is the side of a 49-tile square, ∛64 the edge of a 64-cube cube),
   guided practice in decide / do steps, then On your own. Every answer is computed and then checked a second way (the
   solutions are put back into the equation). */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  function sg(n) { return (n < 0 ? '−' : '') + Math.abs(n); }
  function X(s) { return '<i class="mv">' + s + '</i>'; }
  function br(v) { return v < 0 ? '(' + sg(v) + ')' : String(v); }
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function rt(h) { return '√<span class="rt-rad">' + h + '</span>'; }
  function cb(h) { return '∛<span class="rt-rad">' + h + '</span>'; }
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  var x2 = X('x') + '<sup>2</sup>', x3 = X('x') + '<sup>3</sup>';

  /* ---------------- the manipulative: square-and-cube builder ----------------
     cfg: { mode: 'sq' | 'cube', n (side), max, goal (a number of tiles or cubes to build), edit, hideVal, still, noRead } */
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-oa-roots')) return;
    var s = document.createElement('style'); s.id = 'sk-oa-roots';
    s.textContent = [
      '.rt-rad{display:inline-block;border-top:1.5px solid currentColor;padding:1px 2px 0;margin-left:1px;line-height:1.15}',
      '.rt-manip{margin:10px 0;max-width:560px}',
      '.rt-pad{background:var(--paper);color:var(--paperink);border-radius:12px;padding:10px 12px}',
      '.rt-svg{display:block;width:100%;max-width:340px;height:auto;margin:0 auto;touch-action:none}',
      '.rt-svg:focus-visible{outline:3px solid #E8584C;border-radius:8px}',
      '.rt-tile{fill:#9CC8F2;stroke:#1F5FA8;stroke-width:1.5}',
      '.rt-top{fill:#F6C08E;stroke:#B25E14;stroke-width:1.2}.rt-front{fill:#9CC8F2;stroke:#1F5FA8;stroke-width:1.2}.rt-side{fill:#7FB0EA;stroke:#1F5FA8;stroke-width:1.2}',
      '.rt-lab{font:italic 700 17px "STIX Two Text",serif;fill:#1B1A22}',
      '.rt-goal{font:700 15px var(--ui);text-align:center;min-height:1.4em}',
      '.rt-ctl{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:8px;align-items:center;font-size:15px}',
      '.rt-ctl b{min-width:2em;text-align:center;font-family:var(--mono)}',
      '.rt-read{font-size:15px;margin-top:6px;min-height:2.8em;color:var(--ink)}'
    ].join('\n');
    document.head.appendChild(s);
  }
  css();
  function manip(cfg) {
    cfg = cfg || {}; css();
    var node = document.createElement('div'); node.className = 'rt-manip';
    if (cfg.still) { node.style.display = 'none'; return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } }; }
    var cube = cfg.mode === 'cube', max = cfg.max || (cube ? 6 : 12), st = { n: cfg.n || 2 }, locked = false;
    var pad = document.createElement('div'); pad.className = 'rt-pad';
    var ctl = document.createElement('div'); ctl.className = 'rt-ctl';
    var read = document.createElement('div'); read.className = 'rt-read'; read.setAttribute('aria-live', 'polite');
    node.appendChild(pad); node.appendChild(ctl); if (!cfg.noRead) node.appendChild(read);
    function count() { return cube ? st.n * st.n * st.n : st.n * st.n; }
    function draw(focus) {
      var n = st.n, h = '', W = 300, i, j;
      if (!cube) {
        var t = Math.min(30, 240 / n), x0 = (W - n * t) / 2 + 10, y0 = 14;
        for (i = 0; i < n; i++) for (j = 0; j < n; j++) h += '<rect class="rt-tile" x="' + (x0 + j * t) + '" y="' + (y0 + i * t) + '" width="' + t + '" height="' + t + '" rx="2"/>';
        h += '<text class="rt-lab" x="' + (x0 + n * t / 2) + '" y="' + (y0 + n * t + 22) + '" text-anchor="middle">' + n + '</text><text class="rt-lab" x="' + (x0 - 10) + '" y="' + (y0 + n * t / 2 + 6) + '" text-anchor="end">' + n + '</text>';
      } else {
        var u = 150 / Math.max(n, 3) * (n <= 3 ? 1 : 1), dx = u * 0.5, dy = u * 0.35, L = (W - n * u - n * dx) / 2 + 6, T = 20 + n * dy;   // front face from (L, T)
        for (i = 0; i < n; i++) for (j = 0; j < n; j++) h += '<rect class="rt-front" x="' + (L + j * u) + '" y="' + (T + i * u) + '" width="' + u + '" height="' + u + '"/>';
        for (i = 0; i < n; i++) for (j = 0; j < n; j++) { var ax = L + j * u + (n - 1 - i) * dx, ay = T - (n - i) * dy; h += '<path class="rt-top" d="M' + (ax) + ',' + (ay + dy) + ' l' + dx + ',' + (-dy) + ' h' + u + ' l' + (-dx) + ',' + dy + ' z"/>'; }
        for (i = 0; i < n; i++) for (j = 0; j < n; j++) { var bx = L + n * u + j * dx, by = T + i * u - j * dy; h += '<path class="rt-side" d="M' + bx + ',' + by + ' l' + dx + ',' + (-dy) + ' v' + u + ' l' + (-dx) + ',' + dy + ' z"/>'; }
        h += '<text class="rt-lab" x="' + (L + n * u / 2) + '" y="' + (T + n * u + 22) + '" text-anchor="middle">' + n + '</text><text class="rt-lab" x="' + (L - 10) + '" y="' + (T + n * u / 2 + 6) + '" text-anchor="end">' + n + '</text>' +
          '<text class="rt-lab" x="' + (L + n * u + n * dx / 2 + 12) + '" y="' + (T + n * u - n * dy / 2 + 12) + '">' + n + '</text>';
      }
      var goal = cfg.goal ? '<div class="rt-goal">Goal: ' + (cube ? 'a cube from ' : 'a square from ') + cfg.goal + (cube ? ' unit cubes' : ' tiles') + '</div>' : '';
      pad.innerHTML = goal + '<svg class="rt-svg" viewBox="0 0 ' + W + ' 300"' + (cfg.edit && !locked ? ' tabindex="0" role="slider" aria-valuemin="1" aria-valuemax="' + max + '" aria-valuenow="' + n + '" aria-label="' + (cube ? 'Cube edge' : 'Square side') + '. Use the arrow keys to change it."' : ' role="img" aria-label="' + (cube ? 'A cube' : 'A square') + ' with side ' + n + '"') + '>' + h + '</svg>';
      var svg = pad.querySelector('svg');
      if (cfg.edit && !locked) svg.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); st.n = Math.max(1, Math.min(max, st.n + d)); draw('svg'); });
      drawCtl();
      if (focus === 'svg') { var s2 = pad.querySelector('svg'); if (s2) s2.focus(); }
      if (cfg.noRead) return;
      var c = count(), msg = '';
      if (cfg.hideVal) msg = (cube ? 'A cube with edge ' : 'A square with side ') + n + '.';
      else {
        msg = cube ? n + ' × ' + n + ' × ' + n + ' = <b>' + c + '</b> unit cubes, so ' + cb(c) + ' = ' + n + '.' : n + ' × ' + n + ' = <b>' + c + '</b> tiles, so ' + rt(c) + ' = ' + n + '.';
        if (cfg.goal) msg += c === cfg.goal ? ' ✓ Exactly ' + cfg.goal + '!' : c < cfg.goal ? ' Too few: make it bigger.' : ' Too many: make it smaller.';
      }
      read.innerHTML = msg;
    }
    function drawCtl() {
      ctl.innerHTML = ''; if (locked || !cfg.edit) return;
      var g = document.createElement('span'); g.textContent = (cube ? 'Edge ' : 'Side ');
      var mi = document.createElement('button'), pl = document.createElement('button'), out = document.createElement('b');
      [mi, pl].forEach(function (b) { b.type = 'button'; b.className = 'btn small'; });
      mi.textContent = '−'; pl.textContent = '+'; mi.setAttribute('aria-label', 'Smaller'); pl.setAttribute('aria-label', 'Bigger'); out.textContent = st.n;
      mi.onclick = function () { st.n = Math.max(1, st.n - 1); draw(); ctl.querySelector('[aria-label=Smaller]').focus(); };
      pl.onclick = function () { st.n = Math.min(max, st.n + 1); draw(); ctl.querySelector('[aria-label=Bigger]').focus(); };
      g.appendChild(mi); g.appendChild(out); g.appendChild(pl); ctl.appendChild(g);
    }
    draw();
    return { node: node, get: function () { return { n: st.n, count: count() }; }, set: function (o) { if (o.n) st.n = o.n; draw(); }, lock: function () { locked = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): √p and ∛q of perfect squares and cubes. level 2 (Developed): solve x² = p (both solutions) and
     x³ = −q, and evaluate √(a²/b²). level 3 (Deep, stretch): kx² = p, x² + c = p, or kx³ = p. */
  function gen(level, R) {
    var en = E(), eq = en.eq;
    if (level === 1) {
      var s = R.i(2, 12), p = s * s, c = R.i(2, 5), q = c * c * c;
      return {
        q: 'Find ' + rt(p) + ' and ' + cb(q) + '.',
        fig: { manip: { mode: 'sq', n: 2, edit: true, goal: p, hideVal: true } },
        steps: [
          { kind: 'decide', key: 'rt-mean', type: 'mc', q: 'What does ' + rt(p) + ' ask?', choices: ['Which number times itself makes ' + p + '? (the side of a ' + p + '-tile square)', 'What is ' + p + ' ÷ 2?', 'What is ' + p + ' × ' + p + '?'], ans: 0,
            hint: 'Build a square from ' + p + ' tiles. How long is each side?', why: rt(p) + ' is the side of a square made of ' + p + ' tiles.', trap: { choice: 1, say: 'A square root is not half: it is the number that times itself makes ' + p + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: rt(p) + ' =', raw: true, q: rt(p) + ' = ?', ans: [s], hint: 'Try side lengths: which one makes ' + p + ' tiles?', why: eq(s + ' × ' + s + ' = ' + p) + eq(rt(p) + ' = ' + s),
            trap: { v: [p / 2, p * p].filter(function (v) { return v !== s; }), say: 'Check by multiplying the number by itself: it should make ' + p + '.' } },
          { kind: 'decide', key: 'rt-cmean', type: 'mc', q: 'What does ' + cb(q) + ' ask?', choices: ['Which number used three times as a factor makes ' + q + '? (the edge of a ' + q + '-cube cube)', 'What is ' + q + ' ÷ 3?', 'Which number times itself makes ' + q + '?'], ans: 0,
            hint: 'A cube root goes with a cube: edge × edge × edge.', why: cb(q) + ' is the edge of a cube made of ' + q + ' unit cubes.', trap: { choice: 1, say: 'A cube root is not a third: it is the number that, cubed, makes ' + q + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: cb(q) + ' =', raw: true, q: cb(q) + ' = ?', ans: [c], hint: 'Try 2 × 2 × 2, then 3 × 3 × 3, …', why: eq(c + ' × ' + c + ' × ' + c + ' = ' + q) + eq(cb(q) + ' = ' + c),
            trap: { v: [q / 3].filter(function (v) { return v !== c; }), say: 'Not ' + q + ' ÷ 3: find the number whose cube is ' + q + '.' } }
        ],
        verify: function () { return s * s === p && Math.round(Math.sqrt(p)) === s && c * c * c === q && Math.round(Math.cbrt(q)) === c; }
      };
    }
    if (level === 2) {
      var s2 = R.i(4, 12), P = s2 * s2, c2 = R.i(2, 6), Q = c2 * c2 * c2, a, b;
      do { a = R.i(1, 8); b = R.i(a + 1, 12); } while (gcd(a, b) !== 1);
      var fa = a * a, fb = b * b;
      return {
        q: 'Solve ' + x2 + ' = ' + P + ' and ' + x3 + ' = −' + Q + '. Then evaluate ' + rt(frac(fa, fb)) + '.',
        fig: { manip: { mode: 'sq', n: 3, edit: true, hideVal: true } },
        steps: [
          { kind: 'decide', key: 'rt-two', type: 'mc', q: 'How many numbers squared give ' + P + '?', choices: ['Two: a positive number and its opposite', 'One: only the positive square root', 'None: you can\'t square a negative'], ans: 0,
            hint: 'What is a negative number times itself?', why: 'A positive squared and a negative squared are both positive, so ' + x2 + ' = ' + P + ' has two solutions.',
            trap: { choice: 1, say: 'Try the negative too: (−' + s2 + ')<sup>2</sup> is also ' + P + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Positive solution: ' + X('x') + ' =', raw: true, q: 'What is the positive solution of ' + x2 + ' = ' + P + '?', ans: [s2], hint: 'Build a ' + P + '-tile square: how long is a side?', why: eq(X('x') + ' = ' + rt(P)) + eq(X('x') + ' = ' + s2),
            trap: { v: [P / 2], say: 'A square root is not half: which number times itself is ' + P + '?' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Negative solution: ' + X('x') + ' =', raw: true, q: 'What is the negative solution?', ans: [-s2], hint: 'Its opposite also works.', why: eq('(−' + s2 + ')<sup>2</sup> = ' + P) + 'So ' + X('x') + ' = ±' + s2 + '.',
            trap: { v: [s2], say: 'That is the positive one. The other solution is its opposite.' } },
          { kind: 'decide', key: 'rt-cneg', type: 'mc', q: x3 + ' = −' + Q + ': which kind of number cubed is negative?', choices: ['A negative number: (−)(−)(−) is negative', 'No number: the cube root of a negative doesn\'t exist', 'A positive number'], ans: 0,
            hint: 'Count the negative signs in three negative factors.', why: 'Three negative factors make a negative, so the cube root of a negative is negative.',
            trap: { choice: 1, say: 'Cube roots of negatives do exist: try (−2)<sup>3</sup>.' } },
          { kind: 'do', type: 'num', final: 1, lab: X('x') + '<sup>3</sup> = −' + Q + ': ' + X('x') + ' =', raw: true, q: 'Solve ' + x3 + ' = −' + Q + '.', ans: [-c2], hint: 'Which number cubed is ' + Q + '? Then make it negative.', why: eq(X('x') + ' = ' + cb('−' + Q)) + eq(X('x') + ' = −' + c2) + 'Check: (−' + c2 + ')<sup>3</sup> = −' + Q + '.',
            trap: [{ v: [c2], say: 'Check the sign: ' + c2 + '<sup>3</sup> is positive. You need a negative.' }, { v: [-Q / 3], say: 'A cube root is not a third.' }] },
          { kind: 'decide', key: 'rt-frac', type: 'mc', q: 'How do you find ' + rt(frac(fa, fb)) + '?', choices: ['Take the square root of the top and of the bottom', 'Halve the top and the bottom', 'Take the square root of the top only'], ans: 0,
            hint: frac('?', '?') + ' × ' + frac('?', '?') + ' = ' + frac(fa, fb) + '.', why: rt(frac(fa, fb)) + ' = ' + frac(rt(fa), rt(fb)) + '.', trap: { choice: 2, say: 'The bottom needs its square root too.' } },
          { kind: 'do', type: 'num', final: 1, lab: rt(frac(fa, fb)) + ' =', raw: true, q: rt(frac(fa, fb)) + ' = ? (type a fraction like 2/3)', ans: [a / b], hint: 'Find ' + rt(fa) + ' and ' + rt(fb) + '.', why: eq(rt(frac(fa, fb)) + ' = ' + frac(a, b)) + 'Check: ' + frac(a, b) + ' × ' + frac(a, b) + ' = ' + frac(fa, fb) + '.',
            trap: [{ v: [a / fb, fa / b].filter(function (v) { return v !== a / b; }), say: 'Take the square root of both the top and the bottom.' }, { v: [fa / 2 / (fb / 2), fa / fb].filter(function (v) { return v !== a / b; }), say: 'That is not a square root: which fraction times itself makes ' + frac(fa, fb) + '?' }] }
        ],
        verify: function () { return s2 * s2 === P && (-s2) * (-s2) === P && Math.pow(-c2, 3) === -Q && Math.abs((a / b) * (a / b) - fa / fb) < 1e-12; }
      };
    }
    // level 3: undo one step first
    var form = R.pick(['k', 'c', 'cube']);
    if (form === 'cube') {
      var k3 = R.i(2, 5), r3 = R.pick([-1, 1]) * R.i(2, 5), N3 = k3 * r3 * r3 * r3, cub = r3 * r3 * r3;
      return {
        q: 'Solve ' + k3 + x3 + ' = ' + sg(N3) + '.',
        fig: { manip: { mode: 'cube', n: 2, edit: true, hideVal: true } },
        steps: [
          { kind: 'decide', key: 'rt-undo', type: 'mc', q: 'What do you do first?', choices: ['Divide both sides by ' + k3, 'Take the cube root of both sides first', 'Subtract ' + k3 + ' from both sides'], ans: 0, hint: 'Get ' + x3 + ' on its own before taking a root.', why: 'Undo the multiplication first: divide both sides by ' + k3 + '.',
            trap: { choice: 2, say: k3 + x3 + ' means ' + k3 + ' × ' + x3 + ', so divide.' } },
          { kind: 'do', type: 'num', lab: x3 + ' =', raw: true, q: x3 + ' = ?', ans: [cub], hint: sg(N3) + ' ÷ ' + k3 + '.', why: eq(x3 + ' = ' + sg(cub)), trap: { v: [N3 - k3], say: 'Divide, don\'t subtract.' } },
          { kind: 'decide', key: 'rt-csol', type: 'mc', q: 'How many solutions does ' + x3 + ' = ' + sg(cub) + ' have?', choices: ['One', 'Two: a positive and a negative', 'None'], ans: 0, hint: 'A positive cubed is positive and a negative cubed is negative.', why: 'Only one number has a cube of ' + sg(cub) + '.',
            trap: { choice: 1, say: 'That is true for squares. A cube keeps the sign, so there is only one solution.' } },
          { kind: 'do', type: 'num', final: 1, lab: X('x') + ' =', raw: true, q: 'Solve for ' + X('x') + '.', ans: [r3], hint: 'Which number cubed is ' + sg(cub) + '?', why: eq(X('x') + ' = ' + cb(sg(cub))) + eq(X('x') + ' = ' + sg(r3)) + 'Check: ' + k3 + br(r3) + '<sup>3</sup> = ' + sg(N3) + ' ✓',
            trap: { v: [-r3], say: 'Check the sign by cubing your answer.' } }
        ],
        verify: function () { return k3 * Math.pow(r3, 3) === N3 && Math.round(Math.cbrt(N3 / k3)) === r3; }
      };
    }
    var s3 = R.i(2, 9), k = R.i(2, 5), cc = R.i(3, 20), sq3 = s3 * s3, lhs, rhs, undo, mid;
    if (form === 'k') { rhs = k * sq3; lhs = k + x2; undo = 'Divide both sides by ' + k; mid = eq(x2 + ' = ' + rhs + ' ÷ ' + k); }
    else { rhs = sq3 + cc; lhs = x2 + ' + ' + cc; undo = 'Subtract ' + cc + ' from both sides'; mid = eq(x2 + ' = ' + rhs + ' − ' + cc); }
    return {
      q: 'Solve ' + lhs + ' = ' + rhs + '. Give both solutions.',
      fig: { manip: { mode: 'sq', n: 2, edit: true, hideVal: true } },
      steps: [
        { kind: 'decide', key: 'rt-undo', type: 'mc', q: 'What do you do first?', choices: [undo, 'Take the square root of both sides first', form === 'k' ? 'Subtract ' + k + ' from both sides' : 'Divide both sides by ' + cc], ans: 0, raw: true,
          hint: 'Get ' + x2 + ' on its own before taking a square root.', why: undo + ' to get ' + x2 + ' alone.', trap: { choice: 1, say: 'Get ' + x2 + ' alone first: the square root of a sum or product is messier.' } },
        { kind: 'do', type: 'num', lab: x2 + ' =', raw: true, q: x2 + ' = ?', ans: [sq3], hint: form === 'k' ? rhs + ' ÷ ' + k + '.' : rhs + ' − ' + cc + '.', why: mid + eq(x2 + ' = ' + sq3),
          trap: { v: form === 'k' ? [rhs - k] : [rhs + cc], say: form === 'k' ? k + x2 + ' means ' + k + ' × ' + x2 + ': divide.' : 'Undo + ' + cc + ' by subtracting ' + cc + '.' } },
        { kind: 'decide', key: 'rt-two', type: 'mc', q: x2 + ' = ' + sq3 + ': how many solutions?', choices: ['Two: a positive number and its opposite', 'One: only the positive square root', 'None'], ans: 0, hint: 'Square a negative number: what sign do you get?', why: 'Both ' + s3 + ' and −' + s3 + ' square to ' + sq3 + '.',
          trap: { choice: 1, say: 'The negative works too: (−' + s3 + ')<sup>2</sup> = ' + sq3 + '.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'Positive solution: ' + X('x') + ' =', raw: true, q: 'What is the positive solution?', ans: [s3], hint: 'Which number times itself is ' + sq3 + '?', why: eq(X('x') + ' = ' + rt(sq3)) + eq(X('x') + ' = ' + s3),
          trap: { v: [Math.sqrt(rhs), rhs / 2, sq3 / 2].filter(function (v) { return v !== s3 && Number.isFinite(v); }), say: 'Undo the first step, then take the square root of what ' + x2 + ' equals.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'Negative solution: ' + X('x') + ' =', raw: true, q: 'What is the negative solution?', ans: [-s3], hint: 'The opposite of the positive one.', why: 'Check: ' + (form === 'k' ? k + '(−' + s3 + ')<sup>2</sup> = ' + k + '(' + sq3 + ') = ' + rhs : '(−' + s3 + ')<sup>2</sup> + ' + cc + ' = ' + sq3 + ' + ' + cc + ' = ' + rhs) + ' ✓',
          trap: { v: [s3], say: 'That is the positive solution. The other is its opposite.' } }
      ],
      verify: function () { return [s3, -s3].every(function (x) { return form === 'k' ? k * x * x === rhs : x * x + cc === rhs; }); }
    };
  }
  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }

  SK['oa-roots'] = {
    id: 'oa-roots', area: 'OA', name: 'Square roots and cube roots', full: 'Square roots and cube roots; solve x² = p and x³ = p',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'A square patio is made of <b>49</b> square tiles. How many tiles long is each side?',
      choices: ['7', '24.5', '12'], ans: 0,
      after: '7 rows of 7 make 49, so each side is 7 tiles. That side length is the <b>square root</b>: ' + rt(49) + ' = 7. Halving (24.5) doesn\'t make a square.'
    },
    notes: [
      { text: 'A perfect square is the number of tiles in a square. Build a square from exactly 49 tiles.',
        manip: { mode: 'sq', n: 3, edit: true, goal: 49 },
        blank: { type: 'manip', check: function (s) { return s.n === 7; }, ans: 'a 7 by 7 square', fill: function (m) { m.set({ n: 7 }); }, no: 'Press + until the side is 7: 7 × 7 = 49.' },
        keep: '49 tiles make a 7 by 7 square, so 49 is a perfect square.' },
      { text: 'The side of that square is the square root: ' + rt(49) + ' = 7, because 7<sup>2</sup> = 49.',
        blank: { type: 'type', text: '√81 = {{0}}', ans: [9], no: '9 × 9 = 81.' },
        keep: rt('<i>p</i>') + ' is the side of a <i>p</i>-tile square. ' + rt(81) + ' = {{0}}.' },
      { text: 'Ben says ' + rt(81) + ' = 40.5, because half of 81 is 40.5. Is he right?',
        blank: { type: 'choose', choices: ['Yes', 'No: a square root times itself makes 81, and 9 × 9 = 81'], ans: 1, no: '40.5 × 40.5 is far more than 81.' },
        keep: 'Trap: a square root is not half. ' + rt(81) + ' = 9, not 40.5.' },
      { text: x2 + ' = 36 asks which numbers squared make 36. Both 6 and −6 work, since (−6)<sup>2</sup> = 36.',
        blank: { type: 'type', text: 'x² = 36: x = {{0}} or x = {{1}}', ans: [6, -6], anyOrder: true, no: '6 × 6 = 36 and (−6) × (−6) = 36.' },
        keep: x2 + ' = 36 has <b>two</b> solutions: ' + X('x') + ' = {{0}} or ' + X('x') + ' = {{1}} (written ±6).' },
      { text: 'A perfect cube is the number of unit cubes in a cube. Build a cube from exactly 64 unit cubes.',
        manip: { mode: 'cube', n: 2, edit: true, goal: 64 },
        blank: { type: 'manip', check: function (s) { return s.n === 4; }, ans: 'a 4 by 4 by 4 cube', fill: function (m) { m.set({ n: 4 }); }, no: 'Make the edge 4: 4 × 4 × 4 = 64.' },
        keep: '64 unit cubes make a 4 by 4 by 4 cube, so ' + cb(64) + ' = 4.' },
      { text: 'True or false: ' + cb('−8') + ' does not exist.',
        blank: { type: 'choose', choices: ['True', 'False: (−2)<sup>3</sup> = −8, so ' + cb('−8') + ' = −2'], ans: 1, no: '(−2)(−2)(−2) = −8: three negatives make a negative.' },
        keep: 'Trap: cube roots of negatives exist. ' + cb('−8') + ' = −2.' },
      { text: x3 + ' = 125 has just one solution, because cubing keeps the sign.',
        manip: { mode: 'cube', n: 3, edit: true },
        blank: { type: 'type', text: 'x³ = 125: x = {{0}}', ans: [5], no: '5 × 5 × 5 = 125.' },
        keep: x3 + ' = 125: ' + X('x') + ' = {{0}} (one solution).' },
      { text: 'For a fraction, take the square root of the top and of the bottom.',
        blank: { type: 'type', text: '√(16/25) = {{0}} (type a fraction like 2/3)', ans: [0.8], no: '√16 = 4 and √25 = 5, so 4/5.' },
        keep: rt(frac(16, 25)) + ' = ' + frac(rt(16), rt(25)) + ' = ' + frac(4, 5) + '.' }
    ],
    example: {
      q: 'Solve ' + x2 + ' = 64 and ' + x3 + ' = −27.',
      steps: [
        { type: 'mc', q: 'How many solutions does ' + x2 + ' = 64 have?', choices: ['Two', 'One', 'None'], ans: 0 },
        { type: 'num', q: 'The positive solution?', ans: [8] },
        { type: 'num', q: 'The negative solution?', ans: [-8] },
        { type: 'mc', q: x3 + ' = −27: what sign is ' + X('x') + '?', choices: ['Negative', 'Positive', 'There is no solution'], ans: 0, raw: true },
        { type: 'num', q: 'Solve ' + x3 + ' = −27.', ans: [-3] }
      ],
      whys: ['A positive and a negative both square to 64.', '<div class="eqln">' + X('x') + ' = ' + rt(64) + '</div><div class="eqln">' + X('x') + ' = 8</div>', '(−8)<sup>2</sup> = 64, so ' + X('x') + ' = ±8.',
        'Three negative factors make a negative.', '<div class="eqln">' + X('x') + ' = ' + cb('−27') + '</div><div class="eqln">' + X('x') + ' = −3</div>Check: (−3)(−3)(−3) = −27.']
    },
    summaryTitle: 'Square roots and cube roots'
  };
})();
