/* Skill: Dependent and independent variables (oa-variables).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a situation slider manipulative (choose
   which quantity is independent, slide it, and watch the table and graph; choose wrong and the table columns and graph
   axes swap), guided practice in decide / do steps, then On your own. Every answer is computed from the rule and then
   checked a second way (by adding the rate one step at a time, or by reading the table back). */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  function sg(n) { return (n < 0 ? '−' : '') + Math.abs(n); }
  function X(s) { return '<i class="mv">' + s + '</i>'; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function val(q, v) { return (q.pre || '') + sg(v) + (v === 1 && q.post1 ? q.post1 : q.post || ''); }
  function lin(r, s, xs, ys) { return X(ys) + ' = ' + (r === 1 ? '' : r) + X(xs) + ' + ' + s; }
  function walk(r, s, k) { var v = s; for (var i = 0; i < k; i++) v += r; return v; }   // add the rate k times (the check)

  // situations: y = r·x + s. x and y are the two quantities (name, symbol, how a value is written)
  var SIT = [
    { id: 'taxi', say: function (r, s) { return 'A taxi ride costs $' + s + ' plus $' + r + ' per mile.'; }, desc: 'the cost of a taxi ride', x: { name: 'miles', sym: 'm', post: ' mi', one: 'mile' }, y: { name: 'cost', sym: 'c', pre: '$' } },
    { id: 'gym', say: function (r, s) { return 'A climbing gym charges a $' + s + ' joining fee plus $' + r + ' per visit.'; }, desc: 'the total cost at a climbing gym', x: { name: 'visits', sym: 'v', post: ' visits', post1: ' visit', one: 'visit' }, y: { name: 'cost', sym: 'c', pre: '$' } },
    { id: 'plant', say: function (r, s) { return 'A plant is ' + s + ' cm tall and grows ' + r + ' cm each week.'; }, desc: 'the height of a plant', x: { name: 'weeks', sym: 'w', post: ' wk', one: 'week' }, y: { name: 'height', sym: 'h', post: ' cm' } },
    { id: 'pool', say: function (r, s) { return 'A pool has ' + s + ' L of water, and a hose adds ' + r + ' L each minute.'; }, desc: 'the water in a pool', x: { name: 'minutes', sym: 't', post: ' min', one: 'minute' }, y: { name: 'water', sym: 'V', post: ' L' } },
    { id: 'save', say: function (r, s) { return 'Kim has $' + s + ' saved and adds $' + r + ' each week.'; }, desc: 'Kim\'s savings', x: { name: 'weeks', sym: 'w', post: ' wk', one: 'week' }, y: { name: 'savings', sym: 's', pre: '$' } },
    { id: 'phone', say: function (r, s) { return 'A phone plan costs $' + s + ' a month plus $' + r + ' per gigabyte of data.'; }, desc: 'a monthly phone bill', x: { name: 'gigabytes', sym: 'g', post: ' GB', one: 'gigabyte' }, y: { name: 'cost', sym: 'c', pre: '$' } }
  ];
  var JOB = { say: function () { return 'Ana earns $12 per hour.'; }, x: { name: 'hours worked', sym: 'h', post: ' h', one: 'hour' }, y: { name: 'pay', sym: 'p', pre: '$' } };
  function sitOf(id) { if (id === 'job') return JOB; for (var i = 0; i < SIT.length; i++) if (SIT[i].id === id) return SIT[i]; return JOB; }

  /* ---------------- the manipulative: situation slider, table and graph ----------------
     cfg: { sit (an id above, or 'job'), r, s, xmax, indep: 'x' | 'y' (which quantity is shown as independent),
            choose (buttons to pick the independent variable), slide (a slider for the input), v (slider start),
            rows (fixed x-values for a given table; no slider), keep (stay visible On your own), still, noRead } */
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-oa-variables')) return;
    var s = document.createElement('style'); s.id = 'sk-oa-variables';
    s.textContent = [
      '.va-manip{margin:10px 0;max-width:700px}',
      '.va-pad{background:var(--paper);color:var(--paperink);border-radius:12px;padding:12px 14px}',
      '.va-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font:600 15px var(--ui);min-height:40px}',
      '.va-top button{font:700 14px var(--ui);padding:7px 12px;border-radius:999px;border:2px solid #8C7A4A;background:#fff;color:#1B1A22;cursor:pointer}',
      '.va-top button[aria-pressed=true]{background:#FFF4D6;border-color:#1B1A22;box-shadow:inset 0 0 0 1px #1B1A22}',
      '.va-top button:focus-visible,.va-sl input:focus-visible{outline:3px solid #E8584C;outline-offset:2px}',
      '.va-sl{display:flex;align-items:center;gap:10px;font:600 15px var(--ui);margin:8px 0 4px;min-height:32px}',
      '.va-sl input{width:220px;accent-color:#1F5FA8}',
      '.va-body{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start;margin-top:6px}',
      '.va-table{border-collapse:collapse;font:600 15px var(--ui)}',
      '.va-table th,.va-table td{border:1px solid #C9C2AE;padding:4px 10px;text-align:center;min-width:64px}',
      '.va-table th{background:#EFE7CF;font-size:13px}',
      '.va-table th.ind{background:#DCE9F8}.va-table th.dep{background:#FBE3CF}',
      '.va-table tr.cur td{background:#FFF4D6;font-weight:800}',
      '.va-svg{display:block;width:100%;max-width:330px;height:auto}',
      '.va-gl{stroke:#E0D8C0;stroke-width:1}.va-ax{stroke:#1B1A22;stroke-width:2}',
      '.va-tk{font:600 11px var(--ui);fill:#2A2638}.va-al{font:700 12px var(--ui)}',
      '.va-dot{fill:#1F5FA8;stroke:#fff;stroke-width:1.5}.va-cur{fill:#E8584C;stroke:#1B1A22;stroke-width:2}',
      '.va-warn{font:600 14px var(--ui);color:#8A2A1E;margin-top:6px;min-height:1.3em}',
      '.va-read{font-size:15px;margin-top:6px;min-height:1.4em;color:var(--ink)}'
    ].join('\n');
    document.head.appendChild(s);
  }
  css();
  function niceStep(m) { var c = [1, 2, 5, 10, 20, 25, 50, 100]; for (var i = 0; i < c.length; i++) if (m / c[i] <= 8) return c[i]; return 200; }
  function manip(cfg) {
    cfg = cfg || {}; css();
    var node = document.createElement('div'); node.className = 'va-manip';
    if (cfg.still && !cfg.keep) { node.style.display = 'none'; return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } }; }
    var S = sitOf(cfg.sit || 'job'), r = cfg.r == null ? 12 : cfg.r, s0 = cfg.s == null ? 0 : cfg.s, xmax = cfg.xmax || 6;
    var st = { indep: cfg.indep === undefined ? 'x' : cfg.indep, v: cfg.v == null ? 0 : cfg.v }, locked = !!cfg.still;
    var rows = cfg.rows || null;
    var pad = document.createElement('div'); pad.className = 'va-pad'; node.appendChild(pad);
    var read = document.createElement('div'); read.className = 'va-read'; read.setAttribute('aria-live', 'polite');
    if (!cfg.still && !cfg.noRead) node.appendChild(read);
    function yv(x) { return r * x + s0; }
    function draw() {
      var h = '', sw = st.indep === 'y', xs = rows || [0, 1, 2, 3, 4].filter(function (k) { return k <= xmax; }), A = sw ? S.y : S.x, B = sw ? S.x : S.y;
      if (cfg.choose && !locked) h += '<div class="va-top">Independent variable: <button type="button" data-i="x" aria-pressed="' + (st.indep === 'x') + '">' + cap(S.x.name) + '</button><button type="button" data-i="y" aria-pressed="' + (st.indep === 'y') + '">' + cap(S.y.name) + '</button></div>';
      if (cfg.slide && !rows && !locked) h += '<label class="va-sl">' + cap(S.x.name) + ': <input type="range" min="0" max="' + xmax + '" step="1" value="' + st.v + '" aria-label="' + S.x.name + '"> <b>' + val(S.x, st.v) + '</b></label>';
      // the table: the independent quantity in the first column
      var cell = function (x, side) { return side === 'x' ? val(S.x, x) : val(S.y, yv(x)); };
      var tb = '<table class="va-table"><tr><th class="' + (st.indep ? 'ind' : '') + '">' + cap(A.name) + ' (' + X(A.sym) + ')</th><th class="' + (st.indep ? 'dep' : '') + '">' + cap(B.name) + ' (' + X(B.sym) + ')</th></tr>';
      xs.forEach(function (x) { tb += '<tr' + (cfg.slide && !rows && x === st.v ? ' class="cur"' : '') + '><td>' + cell(x, sw ? 'y' : 'x') + '</td><td>' + cell(x, sw ? 'x' : 'y') + '</td></tr>'; });
      tb += '</table>';
      // the graph: the independent quantity across, the dependent one up
      var W = 330, H = 250, L = 52, Bm = 42, T = 12, Rm = 12, ymaxV = yv(rows ? Math.max.apply(null, xs) + 1 : xmax), gxm = rows ? Math.max.apply(null, xs) + 1 : xmax;
      var hx = sw ? ymaxV : gxm, hy = sw ? gxm : ymaxV, sx = niceStep(hx), sy = niceStep(hy); hx = Math.ceil(hx / sx) * sx; hy = Math.ceil(hy / sy) * sy;
      var PX = function (v) { return L + v / hx * (W - L - Rm); }, PY = function (v) { return H - Bm - v / hy * (H - Bm - T); }, g = '', v;
      for (v = 0; v <= hx; v += sx) g += '<line class="va-gl" x1="' + PX(v) + '" y1="' + PY(0) + '" x2="' + PX(v) + '" y2="' + PY(hy) + '"/><text class="va-tk" x="' + PX(v) + '" y="' + (PY(0) + 14) + '" text-anchor="middle">' + v + '</text>';
      for (v = sy; v <= hy; v += sy) g += '<line class="va-gl" x1="' + PX(0) + '" y1="' + PY(v) + '" x2="' + PX(hx) + '" y2="' + PY(v) + '"/><text class="va-tk" x="' + (PX(0) - 5) + '" y="' + (PY(v) + 4) + '" text-anchor="end">' + v + '</text>';
      g += '<line class="va-ax" x1="' + PX(0) + '" y1="' + PY(0) + '" x2="' + PX(hx) + '" y2="' + PY(0) + '"/><line class="va-ax" x1="' + PX(0) + '" y1="' + PY(0) + '" x2="' + PX(0) + '" y2="' + PY(hy) + '"/>';
      g += '<text class="va-al" fill="#1F4F8A" x="' + ((L + W - Rm) / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + cap(A.name) + '</text>';
      g += '<text class="va-al" fill="#9A4A0E" transform="translate(13,' + ((T + H - Bm) / 2) + ') rotate(-90)" text-anchor="middle">' + cap(B.name) + '</text>';
      var pts = rows || (function () { var a = []; for (var k = 0; k <= xmax; k++) a.push(k); return a; })();
      pts.forEach(function (x) { var gx = sw ? yv(x) : x, gy = sw ? x : yv(x); if (gx <= hx && gy <= hy) g += '<circle class="va-dot" cx="' + PX(gx) + '" cy="' + PY(gy) + '" r="5"/>'; });
      if (cfg.slide && !rows && !locked) { var cx = sw ? yv(st.v) : st.v, cy = sw ? st.v : yv(st.v); g += '<circle class="va-cur" cx="' + PX(cx) + '" cy="' + PY(cy) + '" r="7"/>'; }
      h += '<div class="va-body">' + tb + '<svg class="va-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Graph: ' + A.name + ' across, ' + B.name + ' up">' + g + '</svg></div>';
      if (cfg.choose && !locked) h += '<div class="va-warn">' + (sw ? 'Now ' + S.y.name + ' is across the bottom, as if you choose the ' + S.y.name + ' and the ' + S.x.name + ' follow. Is that how it works?' : '') + '</div>';
      pad.innerHTML = h;
      Array.prototype.forEach.call(pad.querySelectorAll('[data-i]'), function (b) { b.onclick = function () { st.indep = b.getAttribute('data-i'); draw(); var f = pad.querySelector('[data-i="' + st.indep + '"]'); if (f) f.focus(); }; });
      var sl = pad.querySelector('input[type=range]');
      if (sl) sl.addEventListener('input', function () { st.v = +sl.value; draw(); var f = pad.querySelector('input[type=range]'); if (f) f.focus(); });
      if (!cfg.noRead && !cfg.still) {
        if (cfg.slide && !rows) read.innerHTML = val(S.x, st.v) + ' → ' + S.y.name + ' ' + val(S.y, yv(st.v)) + '.' + (cfg.quiet || st.indep === null ? (st.indep === null && cfg.choose ? ' Pick the independent variable above.' : '') : sw ? ' The table and graph treat ' + S.y.name + ' as independent.' : ' ' + cap(S.x.name) + ' is independent; ' + S.y.name + ' is dependent.');
        else read.innerHTML = 'Table and graph of ' + S.y.name + ' against ' + S.x.name + '.';
      }
    }
    draw();
    return { node: node, get: function () { return { indep: st.indep, v: st.v }; },
      set: function (o) { if (o.indep !== undefined) st.indep = o.indep; if (o.v != null) st.v = o.v; draw(); }, lock: function () { locked = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): which variable is independent, and a value. level 2 (Developed): write the equation and say which
     depends on which. level 3 (Deep, stretch): a table and graph that don't start at 0: find the rate, start and equation. */
  function nums(R, rlo, rhi, slo, shi) { var r = R.i(rlo, rhi), s; do { s = R.i(slo, shi); } while (s === r); return [r, s]; }
  function gen(level, R) {
    var en = E(), eq = en.eq, S = R.pick(SIT), rs, r, s, k, yk, x = S.x, y = S.y;
    if (level === 1) {
      rs = nums(R, 2, 9, 2, 20); r = rs[0]; s = rs[1]; k = R.i(3, 9); yk = r * k + s;
      return {
        q: S.say(r, s) + ' Which quantity is the independent variable? Find the ' + y.name + ' for ' + k + ' ' + x.name + '.',
        fig: { manip: { sit: S.id, r: r, s: s, xmax: level === 1 ? 2 : 3, indep: null, choose: true, slide: true, quiet: true } },
        steps: [
          { kind: 'decide', key: 'va-dep', type: 'mc', q: 'Which quantity depends on the other?', choices: ['The ' + y.name + ' depends on the ' + x.name, 'The ' + x.name + ' depend on the ' + y.name, 'Neither depends on the other'], ans: 0,
            hint: 'Which one do you choose first, and which one follows from it?', why: 'The ' + y.name + ' changes because the ' + x.name + ' change.', trap: { choice: 1, say: 'That swaps them. You choose the ' + x.name + '; the ' + y.name + ' follows.' } },
          { kind: 'do', type: 'mc', final: 1, q: 'Which is the independent variable?', choices: [cap(x.name), cap(y.name), 'The rate, ' + r], ans: 0, raw: true,
            hint: 'The independent variable is the one that does not depend on the other.', why: cap(x.name) + ' is independent (the input). ' + cap(y.name) + ' is dependent (the output).',
            trap: [{ choice: 1, say: 'The ' + y.name + ' depends on the ' + x.name + ', so it is the dependent variable.' }, { choice: 2, say: 'The rate is a number in the rule, not a variable.' }] },
          { kind: 'decide', key: 'va-calc', type: 'mc', q: 'How do you find the ' + y.name + ' for ' + k + ' ' + x.name + '?', choices: ['Start at ' + s + ' and add ' + r + ' for each ' + x.one + ': ' + s + ' + ' + r + ' × ' + k, 'Start at ' + r + ' and add ' + s + ' for each: ' + r + ' + ' + s + ' × ' + k, 'Multiply ' + r + ' × ' + k], ans: 0,
            hint: 'Which number is there at the start, and which number is added each time?', why: 'Start value + rate × ' + x.name + '.', trap: [{ choice: 1, say: 'That uses the start as the rate.' }, { choice: 2, say: 'Don\'t forget the starting ' + val(y, s) + '.' }] },
          { kind: 'do', type: 'num', final: 1, lab: cap(y.name) + ' =', unit: y.post ? y.post.trim() : '', q: 'What is the ' + y.name + ' for ' + k + ' ' + x.name + '?' + (y.pre ? ' (in dollars)' : ''), ans: [yk],
            hint: 'Multiply first, then add the start. The slider shows the table if you want to check.', why: eq(s + ' + ' + r + ' × ' + k + ' = ' + yk),
            trap: [{ v: [r * k], say: 'Add the start value too.' }, { v: [r + s * k], say: 'That swaps the rate and the start.' }, { v: [s + r * (k - 1), s + r * (k + 1)], say: 'Off by one ' + x.one + ': use exactly ' + k + ' jumps of ' + r + '.' }] }
        ],
        verify: function () { return walk(r, s, k) === yk; }
      };
    }
    if (level === 2) {
      rs = nums(R, 2, 9, 2, 15); r = rs[0]; s = rs[1]; k = R.i(4, 12); yk = r * k + s;
      return {
        q: S.say(r, s) + ' Write an equation for the ' + y.name + ' ' + X(y.sym) + ' in terms of the ' + x.name + ' ' + X(x.sym) + ', and say which variable depends on which. Then find ' + X(y.sym) + ' when ' + X(x.sym) + ' = ' + k + '.',
        fig: { manip: { sit: S.id, r: r, s: s, xmax: level === 1 ? 2 : 3, indep: null, choose: true, slide: true, quiet: true } },
        steps: [
          { kind: 'decide', key: 'va-first', type: 'mc', q: 'Which quantity do you choose first, so the other one follows?', choices: ['The ' + x.name + ' (' + X(x.sym) + ')', 'The ' + y.name + ' (' + X(y.sym) + ')', 'The rate (' + r + ')'], ans: 0, raw: true,
            hint: 'Think about the situation: what is decided, and what is worked out from it?', why: 'You choose the ' + x.name + ', and the ' + y.name + ' is worked out from it.' },
          { kind: 'do', type: 'mc', final: 1, q: 'Which statement is true?', choices: [X(y.sym) + ' depends on ' + X(x.sym) + ', so ' + X(y.sym) + ' is the dependent variable', X(x.sym) + ' depends on ' + X(y.sym) + ', so ' + X(x.sym) + ' is the dependent variable', X(x.sym) + ' and ' + X(y.sym) + ' are both independent'], ans: 0, raw: true,
            hint: 'The dependent variable is the output: the one that is worked out.', why: X(y.sym) + ' (' + y.name + ') depends on ' + X(x.sym) + ' (' + x.name + '): ' + X(x.sym) + ' is independent, ' + X(y.sym) + ' is dependent.',
            trap: { choice: 1, say: 'That swaps them. The ' + y.name + ' is worked out from the ' + x.name + '.' } },
          { kind: 'do', type: 'num', lab: 'Rate =', q: 'What number is multiplied by ' + X(x.sym) + ' (the amount added for each ' + x.one + ')?', ans: [r], hint: 'Which number comes "per ' + x.one + '" or "each ' + x.one + '"?', why: 'The rate is ' + r + ' for each ' + x.one + ', so it multiplies ' + X(x.sym) + '.',
            trap: { v: [s], say: 'That number is there once, at the start. The rate is the amount for each ' + x.one + '.' } },
          { kind: 'do', type: 'num', lab: 'Start =', q: 'What is the starting value (the ' + y.name + ' when ' + X(x.sym) + ' = 0)?', ans: [s], hint: 'What is there before the first ' + x.one + '?', why: 'At ' + X(x.sym) + ' = 0 the ' + y.name + ' is ' + val(y, s) + ': the constant.', trap: { v: [r, 0], say: 'With no ' + x.name + ' yet, the ' + y.name + ' is the starting amount from the situation.' } },
          { kind: 'do', type: 'mc', final: 1, q: 'Which equation fits?', choices: [lin(r, s, x.sym, y.sym), lin(s, r, x.sym, y.sym), lin(r, s, y.sym, x.sym)], ans: 0, raw: true,
            hint: 'Dependent variable on the left; rate × independent variable, plus the start.', why: eq(lin(r, s, x.sym, y.sym)),
            trap: [{ choice: 1, say: 'That swaps the rate and the start: the ' + val(y, s) + ' happens once.' }, { choice: 2, say: 'That treats ' + X(x.sym) + ' as the dependent variable.' }] },
          { kind: 'do', type: 'num', final: 1, lab: X(y.sym) + ' =', raw: true, q: 'Find ' + X(y.sym) + ' when ' + X(x.sym) + ' = ' + k + '.', ans: [yk], hint: 'Put ' + k + ' in for ' + X(x.sym) + ': multiply, then add.', why: eq(X(y.sym) + ' = ' + r + '(' + k + ') + ' + s) + eq(X(y.sym) + ' = ' + yk),
            trap: [{ v: [s * k + r], say: 'That swaps the rate and the start.' }, { v: [r * (k - 1) + s, r * (k + 1) + s], say: 'Off by one: ' + X(x.sym) + ' = ' + k + ' means exactly ' + k + ' lots of ' + r + '.' }, { v: [r * k], say: 'Add the start value too.' }] }
        ],
        verify: function () { return walk(r, s, k) === yk && r * 0 + s === s; }
      };
    }
    // level 3: a table and graph, from the first rows only
    rs = nums(R, 2, 6, 1, 12); r = rs[0]; s = rs[1];
    var a = R.i(1, 3), d = R.pick([1, 1, 2]), xs = [a, a + d, a + 2 * d, a + 3 * d], ys = xs.map(function (v) { return r * v + s; }), K = R.pick([10, 12, 15]), yK = r * K + s;
    var ya = ys[0], rate0 = ya / a;
    return {
      q: 'The table and graph show ' + S.desc + ': ' + y.name + ' ' + X(y.sym) + ' for ' + x.name + ' ' + X(x.sym) + '. Find the rate, the starting value, and the equation, and use it to find ' + X(y.sym) + ' when ' + X(x.sym) + ' = ' + K + '.',
      fig: { manip: { sit: S.id, r: r, s: s, rows: xs, indep: 'x', keep: true } },
      steps: [
        { kind: 'decide', key: 'va-rate', type: 'mc', q: 'How do you find the rate from the table?', choices: ['Change in ' + X(y.sym) + ' ÷ change in ' + X(x.sym) + ' between two rows', 'Read the first ' + X(y.sym) + '-value in the table', 'Divide ' + X(y.sym) + ' by ' + X(x.sym) + ' in one row'], ans: 0, raw: true,
          hint: 'How much does ' + X(y.sym) + ' go up when ' + X(x.sym) + ' goes up by ' + d + '?', why: 'The rate is how much ' + X(y.sym) + ' changes for each 1 of ' + X(x.sym) + '.',
          trap: [{ choice: 2, say: 'That only works when the line starts at 0. Use the change from one row to the next.' }, { choice: 1, say: 'The first row is not the rate; it is just one point.' }] },
        { kind: 'do', type: 'num', final: 1, lab: 'Rate =', q: 'What is the rate?', ans: [r], hint: (ys[1] - ys[0]) + ' ÷ ' + d + '.', why: eq('(' + ys[1] + ' − ' + ys[0] + ') ÷ (' + xs[1] + ' − ' + xs[0] + ') = ' + r),
          trap: [{ v: [ys[1] - ys[0]].filter(function (v) { return v !== r; }), say: 'The ' + x.name + ' go up by ' + d + ' each row, so divide by ' + d + '.' }, { v: [ya, rate0].filter(function (v) { return v !== r; }), say: 'Use the change between rows, not one row on its own.' }] },
        { kind: 'decide', key: 'va-start', type: 'mc', q: 'How do you find the starting value (' + X(y.sym) + ' when ' + X(x.sym) + ' = 0)?', choices: ['Work back from the first row: take away the rate for each step back to ' + X(x.sym) + ' = 0', 'Use the first ' + X(y.sym) + '-value in the table', 'It is always 0'], ans: 0, raw: true,
          hint: 'The table starts at ' + X(x.sym) + ' = ' + a + ', not 0.', why: 'The first row is ' + X(x.sym) + ' = ' + a + ', so go back ' + a + ' step' + (a > 1 ? 's' : '') + ' of ' + r + '.',
          trap: { choice: 1, say: 'The table starts at ' + X(x.sym) + ' = ' + a + ', so its first value is not the start.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'Start =', q: 'What is the starting value?', ans: [s], hint: ya + ' − ' + r + ' × ' + a + '.', why: eq(ya + ' − ' + r + ' × ' + a + ' = ' + s),
          trap: [{ v: [ya], say: 'That is ' + X(y.sym) + ' when ' + X(x.sym) + ' = ' + a + '. Go back to ' + X(x.sym) + ' = 0.' }, { v: [ya - r].filter(function (v) { return v !== s; }), say: 'Go back ' + a + ' steps, one for each 1 of ' + X(x.sym) + ', down to 0.' }] },
        { kind: 'do', type: 'mc', final: 1, q: 'Which equation matches the table and the graph?', choices: [lin(r, s, x.sym, y.sym), lin(s, r, x.sym, y.sym), lin(r, ya, x.sym, y.sym)], ans: 0, raw: true,
          hint: 'Rate × ' + X(x.sym) + ' + starting value.', why: eq(lin(r, s, x.sym, y.sym)) + 'Check row 1: ' + r + '(' + a + ') + ' + s + ' = ' + ya + ' ✓',
          trap: [{ choice: 1, say: 'That swaps the rate and the start.' }, { choice: 2, say: 'The constant is the value at ' + X(x.sym) + ' = 0, not at the first row.' }] },
        { kind: 'do', type: 'num', final: 1, lab: X(y.sym) + ' =', raw: true, q: 'Find ' + X(y.sym) + ' when ' + X(x.sym) + ' = ' + K + '.', ans: [yK], hint: 'Put ' + K + ' into your equation.', why: eq(X(y.sym) + ' = ' + r + '(' + K + ') + ' + s) + eq(X(y.sym) + ' = ' + yK),
          trap: { v: [r * K + ya, s * K + r], say: 'Use the equation with the starting value at ' + X(x.sym) + ' = 0, and the rate times ' + X(x.sym) + '.' } }
      ],
      verify: function () {
        var rr = (ys[3] - ys[0]) / (xs[3] - xs[0]), ss = ys[0] - rr * xs[0];
        return rr === r && ss === s && walk(rr, ss, K) === yK;
      }
    };
  }
  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }

  SK['oa-variables'] = {
    id: 'oa-variables', area: 'OA', name: 'Dependent and independent variables', full: 'Dependent and independent variables',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'Which sentence makes sense?',
      choices: ['The number of hours you work depends on your pay', 'Your pay depends on the number of hours you work', 'Both sentences make the same sense'], ans: 1,
      after: 'You decide the hours; the pay follows. The hours are the <b>independent</b> variable (the input) and the pay is the <b>dependent</b> variable (the output).'
    },
    notes: [
      { text: 'The independent variable is the one you choose; the dependent variable depends on it. This table has it backwards: make hours worked the independent variable.',
        manip: { sit: 'job', r: 12, s: 0, xmax: 8, indep: 'y', choose: true, slide: true, v: 2 },
        blank: { type: 'manip', check: function (s) { return s.indep === 'x'; }, ans: 'hours worked', fill: function (m) { m.set({ indep: 'x' }); }, no: 'Press "Hours worked": you choose the hours, and the pay follows.' },
        keep: 'Independent variable = the input you choose (hours worked). Dependent variable = the output that follows (pay).' },
      { text: 'Slide the hours and watch the pay follow.',
        manip: { sit: 'job', r: 12, s: 0, xmax: 8, indep: 'x', slide: true, v: 1 },
        blank: { type: 'type', text: '5 hours worked earns ${{0}}', ans: [60], no: '12 × 5. Slide to 5 to check.' },
        keep: 'Ana: 5 hours → ${{0}}. The pay changes <b>because</b> the hours change.' },
      { text: 'The independent variable goes across the bottom of the graph and in the first column of the table.',
        blank: { type: 'choose', choices: ['Pay goes across the bottom', 'Pay goes up the side'], ans: 1, no: 'Pay is dependent, so it goes up the side (the vertical axis).' },
        keep: 'Graph: independent across (horizontal axis), dependent up (vertical axis).' },
      { text: 'Leo says: "Pay is the independent variable, because it changes when the hours change." True or false?',
        blank: { type: 'choose', choices: ['True', 'False: changing because of something else makes it dependent'], ans: 1, no: 'Pay changes because of the hours, so pay depends on hours.' },
        keep: 'Trap: the one that changes <b>because of</b> the other is dependent. Don\'t swap them.' },
      { text: 'A taxi costs $3 plus $2 per mile, so the cost is ' + X('c') + ' = 2' + X('m') + ' + 3. The rate multiplies ' + X('m') + '; the start is added once.',
        manip: { sit: 'taxi', r: 2, s: 3, xmax: 8, indep: 'x', slide: true, v: 0 },
        blank: { type: 'type', text: 'Rate = {{0}} dollars per mile; start = {{1}} dollars', ans: [2, 3], no: '$2 for each mile; $3 once, at 0 miles.' },
        keep: X('c') + ' = 2' + X('m') + ' + 3: rate {{0}} (times ' + X('m') + '), start {{1}} (the value at ' + X('m') + ' = 0).' },
      { text: 'Sam writes ' + X('c') + ' = 3' + X('m') + ' + 2 for the same taxi. Is he right?',
        blank: { type: 'choose', choices: ['Yes', 'No: he swapped the rate and the start'], ans: 1, no: 'The $3 is paid once; the $2 is for each mile.' },
        keep: 'Trap: the rate (per mile) multiplies the variable. Don\'t write the rate as the start.' },
      { text: 'The taxi table starts at 0 miles, where the cost is $3. Slide to check the row for 4 miles.',
        manip: { sit: 'taxi', r: 2, s: 3, xmax: 8, indep: 'x', slide: true, v: 0 },
        blank: { type: 'type', text: '4 miles costs ${{0}}', ans: [11], no: '3 + 2 × 4. The first row is 0 miles, not 1.' },
        keep: '4 miles: 3 + 2 × 4 = {{0}} dollars. The first row is 0 miles, so count rows carefully.' }
    ],
    example: {
      q: 'A pool has 40 L of water, and a hose adds 15 L each minute. Write an equation for the water ' + X('V') + ' after ' + X('t') + ' minutes, and say which variable depends on which.',
      fig: { manip: { sit: 'pool', r: 15, s: 40, xmax: 8, indep: 'x', slide: true, v: 0 } },
      steps: [
        { type: 'mc', q: 'Which is the independent variable?', choices: ['The minutes, ' + X('t'), 'The water, ' + X('V')], ans: 0, raw: true },
        { type: 'num', q: 'What is the rate (liters each minute)?', ans: [15] },
        { type: 'num', q: 'What is the starting value (liters at ' + X('t') + ' = 0)?', ans: [40] },
        { type: 'mc', q: 'Which equation fits?', choices: [lin(15, 40, 't', 'V'), lin(40, 15, 't', 'V'), lin(15, 40, 'V', 't')], ans: 0, raw: true },
        { type: 'num', q: 'How much water is there after 6 minutes?', ans: [130] }
      ],
      whys: ['You choose how long the hose runs; the water depends on the time.', 'The hose adds 15 L each minute, so 15 multiplies ' + X('t') + '.', 'There are 40 L before the hose starts.',
        '<div class="eqln">' + lin(15, 40, 't', 'V') + '</div>' + X('V') + ' depends on ' + X('t') + '.', '<div class="eqln">' + X('V') + ' = 15(6) + 40</div><div class="eqln">' + X('V') + ' = 130</div>']
    },
    summaryTitle: 'Dependent and independent variables'
  };
})();
