/* Skill: One, none or infinitely many solutions (oa-num-solutions).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with an algebra-tile manipulative (two sides
   that the student simplifies by distributing and taking the same tiles off both sides, plus an x-tester that tries
   values), guided practice in decide / do steps, then On your own. Problems are generated fresh each time; every answer
   is worked out by simplifying, then checked a second, independent way (by evaluating both sides at two values of x). */
(function () {
  'use strict';
  var ID = 'oa-num-solutions', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var X = '<i class="mv">x</i>', BOX = '<span class="nsol-box" aria-label="box"></span>';
  function EQ(h) { return '<div class="eqln">' + h + '</div>'; }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  function num(v) { var r = Math.round(v * 1e6) / 1e6; return (r < 0 ? '−' : '') + Math.abs(r); }
  function par(v) { return v < 0 ? '(' + num(v) + ')' : num(v); }
  function xT(a) { return close(a, 1) ? X : close(a, -1) ? '−' + X : num(a) + X; }
  function lin(a, b) { if (close(a, 0)) return num(b); return xT(a) + (close(b, 0) ? '' : (b < 0 ? ' − ' : ' + ') + num(Math.abs(b))); }
  function sideH(s) { return close(s.p, 1) ? lin(s.a, s.b) : num(s.p) + '(' + lin(s.a, s.b) + ')'; }
  function val(s, x) { return s.p * (s.a * x + s.b); }
  function shuffle(arr, R) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(right, wrongs, R) {
    var items = [{ t: right, say: null }].concat(wrongs), sh = shuffle(items, R), traps = [];
    sh.forEach(function (it, i) { if (it.say) traps.push({ choice: i, say: it.say }); });
    return { choices: sh.map(function (it) { return it.t; }), ans: sh.indexOf(items[0]), trap: traps };
  }

  /* ---------------- styles (once, at load, so the box symbol in a problem shows even with no figure) ---------------- */
  if (typeof document !== 'undefined' && document.head && !document.getElementById('sk-' + ID)) {
    var st = document.createElement('style'); st.id = 'sk-' + ID;
    st.textContent = [
      '.nsol-box{display:inline-block;width:1.3em;height:1.15em;border:2px solid currentColor;border-radius:4px;vertical-align:-0.2em;margin:0 .12em}',
      '.nsol-manip{margin:10px 0;max-width:660px}',
      '.nsol-card{container-type:inline-size;background:var(--paper,#F7F3E3);color:var(--paperink,#1B1A22);border-radius:12px;padding:10px 10px 8px}',
      '.nsol-sides{display:grid;grid-template-columns:1fr auto 1fr;gap:1.5cqw;align-items:stretch}',
      '.nsol-side{border:2px dashed #9C9480;border-radius:10px;padding:1.4cqw;display:flex;flex-direction:column;justify-content:flex-end;min-height:20cqw}',
      '.nsol-tiles{display:flex;flex-wrap:wrap;gap:.8cqw;align-items:flex-end;justify-content:center;flex:1;align-content:flex-end}',
      '.nsol-eqs{display:flex;align-items:center;font:600 clamp(20px,6cqw,34px) "STIX Two Text",serif;color:#1B1A22}',
      '.nsol-expr{text-align:center;font:500 clamp(14px,3.6cqw,20px) "STIX Two Text",serif;margin-top:1cqw;color:#1B1A22}',
      '.nsol-x{display:inline-flex;align-items:center;justify-content:center;width:10cqw;height:4.6cqw;border-radius:5px;background:#3C8C5A;border:2px solid #1F5434;color:#fff;font:italic 600 clamp(11px,3.2cqw,17px) "STIX Two Text",serif;box-sizing:border-box}',
      '.nsol-x.neg{background:#FFFFFF;color:#1F5434;border-style:dashed}',
      '.nsol-u{display:inline-block;width:4.2cqw;height:4.2cqw;border-radius:4px;background:#FFD86B;border:2px solid #A07A12;box-sizing:border-box}',
      '.nsol-u.neg{background:#F2A49B;border-color:#A8382C}',
      '.nsol-wt{display:inline-flex;align-items:center;justify-content:center;min-width:9cqw;height:5cqw;padding:0 1.2cqw;border-radius:6px;background:#FFD86B;border:2px solid #A07A12;color:#1B1A22;font:600 clamp(12px,3.4cqw,18px) "STIX Two Text",serif;box-sizing:border-box}',
      '.nsol-wt.neg{background:#F2A49B;border-color:#A8382C}',
      '.nsol-grp{display:inline-flex;flex-wrap:wrap;gap:.6cqw;align-items:flex-end;justify-content:center;padding:.6cqw .9cqw;border:2px solid #1B1A22;border-radius:10px;background:rgba(255,255,255,.7);max-width:100%}',
      '.nsol-gone{text-align:center;font:600 clamp(18px,5cqw,28px) "STIX Two Text",serif;margin-top:1.2cqw;color:#1B1A22}',
      '.nsol-test{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px;padding-top:8px;border-top:1px solid #CFC8B4;font:600 15px var(--ui,sans-serif);color:#1B1A22}',
      '.nsol-test input[type=range]{flex:1 1 180px;accent-color:#3C8C5A}',
      '.nsol-test output{font-weight:500}',
      '.nsol-tabs{display:flex;gap:6px;margin-bottom:6px;flex-wrap:wrap}',
      '.nsol-ctl{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px}',
      '.nsol-ctl .nsol-op[aria-pressed=true]{border-color:var(--marquee);background:#2E2712}',
      '.nsol-amt{font:600 17px var(--mono);width:4.5em;padding:6px 8px;border-radius:10px;border:2px solid var(--line);background:var(--panel2,#F6F3EC);color:var(--ink,#1F1B2D);text-align:center}',
      '.nsol-amt:focus{outline:3px solid var(--marquee)}',
      '.nsol-read{font-size:15px;margin-top:6px;min-height:1.4em}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ---------------- the manipulative: two sides of algebra tiles ----------------
     cfg: { eqs: [{ L: {p, a, b}, R: {p, a, b} }] (each side is p(a·x + b); p = 1 means no brackets), test (an x-tester
            slider that evaluates both sides), controls (default true), still, noRead } */
  function tiles(s) {
    function inner(a, b) {
      var h = '', i, k = Math.abs(Math.round(a));
      if (close(a, Math.round(a)) && k <= 8) for (i = 0; i < k; i++) h += '<span class="nsol-x' + (a < 0 ? ' neg' : '') + '">' + (a < 0 ? '−x' : 'x') + '</span>';
      else if (!close(a, 0)) h += '<span class="nsol-x' + (a < 0 ? ' neg' : '') + '">' + num(a) + 'x</span>';
      k = Math.abs(Math.round(b));
      if (close(b, Math.round(b)) && k <= 15) for (i = 0; i < k; i++) h += '<span class="nsol-u' + (b < 0 ? ' neg' : '') + '"></span>';
      else if (!close(b, 0)) h += '<span class="nsol-wt' + (b < 0 ? ' neg' : '') + '">' + num(b) + '</span>';
      return h;
    }
    if (close(s.p, 1)) return inner(s.a, s.b);
    var g = '', one = '<span class="nsol-grp">' + inner(s.a, s.b) + '</span>';
    for (var i = 0; i < Math.min(s.p, 6); i++) g += one;
    return g;
  }
  function manip(cfg) {
    cfg = cfg || {};
    var cp = function (o) { return JSON.parse(JSON.stringify(o)); };
    var eqs = cp(cfg.eqs || [{ L: { p: 1, a: 1, b: 3 }, R: { p: 1, a: 1, b: 5 } }]);
    eqs.forEach(function (e) { ['L', 'R'].forEach(function (k) { if (e[k].p == null) e[k].p = 1; }); });
    var still = !!cfg.still, ctlOn = !still && cfg.controls !== false, testOn = !still && !!cfg.test;
    var node = document.createElement('div'); node.className = 'nsol-manip';
    var tabs = document.createElement('div'); tabs.className = 'nsol-tabs';
    var card = document.createElement('div'); card.className = 'nsol-card';
    var ctl = document.createElement('div'); ctl.className = 'nsol-ctl';
    var read = document.createElement('div'); read.className = 'nsol-read'; read.setAttribute('aria-live', 'polite');
    var cur = 0, op = '−x', hist = [], start = cp(eqs), msg = '', locked = false, tx = 0;
    if (eqs.length > 1 && !still) node.appendChild(tabs);
    node.appendChild(card);
    if (ctlOn) node.appendChild(ctl);
    if (!still && !cfg.noRead) node.appendChild(read);
    function gone(e) { return close(e.L.a, 0) && close(e.R.a, 0) && close(e.L.p, 1) && close(e.R.p, 1); }
    function picture(e) {
      var w = document.createElement('div');
      w.innerHTML = '<div class="nsol-sides"><div class="nsol-side"><div class="nsol-tiles">' + tiles(e.L) + '</div><div class="nsol-expr">' + sideH(e.L) + '</div></div>' +
        '<div class="nsol-eqs">=</div><div class="nsol-side"><div class="nsol-tiles">' + tiles(e.R) + '</div><div class="nsol-expr">' + sideH(e.R) + '</div></div></div>' +
        (gone(e) && !still ? '<div class="nsol-gone">' + num(e.L.b) + ' = ' + num(e.R.b) + '</div>' : '');
      w.setAttribute('role', 'img');
      w.setAttribute('aria-label', ('Left side ' + sideH(e.L) + ', right side ' + sideH(e.R)).replace(/<[^>]+>/g, '') + '. Green bars are x, yellow squares are 1, red squares are −1.');
      return w;
    }
    if (still) {   // a still picture of each equation: no buttons, no tester, no readout
      eqs.forEach(function (e, i) { if (i) card.appendChild(document.createElement('hr')); card.appendChild(picture(e)); });
      return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } };
    }
    var pic = document.createElement('div'); card.appendChild(pic);
    var test = document.createElement('div'); test.className = 'nsol-test';
    var rng = document.createElement('input'); rng.type = 'range'; rng.min = -6; rng.max = 6; rng.step = 1; rng.value = 0; rng.setAttribute('aria-label', 'Try a value of x');
    var out = document.createElement('output'); out.setAttribute('aria-live', 'polite');
    var tl = document.createElement('span'); tl.textContent = 'Try x:';
    test.appendChild(tl); test.appendChild(rng); test.appendChild(out);
    rng.addEventListener('input', function () { tx = +rng.value; showTest(); });
    if (testOn) card.appendChild(test);
    function showTest() {
      var e = eqs[cur], l = val(e.L, tx), r = val(e.R, tx);
      out.innerHTML = '<i class="mv">x</i> = ' + num(tx) + ': left side = <b>' + num(l) + '</b>, right side = <b>' + num(r) + '</b>. ' + (close(l, r) ? '✓ Equal.' : '✗ Not equal.');
    }
    function draw() {
      var e = eqs[cur];
      tabs.innerHTML = '';
      if (eqs.length > 1) eqs.forEach(function (_, i) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = 'Equation ' + (i + 1); b.setAttribute('aria-pressed', i === cur ? 'true' : 'false'); if (i === cur) b.style.borderColor = 'var(--marquee)'; b.onclick = function () { cur = i; msg = ''; draw(); }; tabs.appendChild(b); });
      pic.innerHTML = ''; pic.appendChild(picture(e));
      dL.hidden = close(e.L.p, 1); dR.hidden = close(e.R.p, 1);
      if (testOn) showTest();
      read.innerHTML = (msg ? msg + ' ' : '') + 'Now: <b>' + (gone(e) ? num(e.L.b) + ' = ' + num(e.R.b) : sideH(e.L) + ' = ' + sideH(e.R)) + '</b>.' + (gone(e) ? ' The ' + X + '-terms are gone.' : '');
      ctl.style.display = locked ? 'none' : '';
    }
    function say(m) { msg = m; draw(); }
    function parseAmt(s) { s = String(s || '').trim().replace(/[−–]/g, '-'); return /^-?\d+$/.test(s) ? parseInt(s, 10) : null; }
    function apply() {
      var a = parseAmt(amt.value), e = eqs[cur];
      if (a == null || a === 0) { say('Type a whole number first, like 2.'); amt.focus(); return; }
      if (!close(e.L.p, 1) || !close(e.R.p, 1)) { say('Open the brackets first: press ⤢ Distribute.'); return; }
      var before = cp(eqs);
      if (op === '÷') {
        var ok = ['L', 'R'].every(function (k) { return close(e[k].a / a, Math.round(e[k].a / a)) && close(e[k].b / a, Math.round(e[k].b / a)); });
        if (!ok) { say('The tiles can\'t be shared into ' + a + ' equal groups.'); return; }
        ['L', 'R'].forEach(function (k) { e[k].a /= a; e[k].b /= a; });
      } else ['L', 'R'].forEach(function (k) {
        if (op === '−x') e[k].a -= a; else if (op === '+x') e[k].a += a; else if (op === '−1') e[k].b -= a; else e[k].b += a;
      });
      hist.push(before);
      say({ '−x': 'Took ' + a + ' ' + X + '-tile' + (a === 1 ? '' : 's') + ' off both sides.', '+x': 'Added ' + a + ' ' + X + '-tile' + (a === 1 ? '' : 's') + ' to both sides.', '−1': 'Took ' + a + ' off both sides.', '+1': 'Added ' + a + ' to both sides.', '÷': 'Split both sides into ' + a + ' equal groups.' }[op]);
    }
    var dL = document.createElement('button'), dR = document.createElement('button');
    [[dL, 'L', 'left'], [dR, 'R', 'right']].forEach(function (x) {
      x[0].type = 'button'; x[0].className = 'btn small'; x[0].textContent = '⤢ Distribute (' + x[2] + ')';
      x[0].onclick = function () { var s = eqs[cur][x[1]]; hist.push(cp(eqs)); var p = s.p; s.a *= p; s.b *= p; s.p = 1; say('Distributed on the ' + x[2] + ': ' + num(p) + ' times every term in the brackets.'); };
      ctl.appendChild(x[0]);
    });
    var opBtns = [['−x', '− ' + 'x', 'take x-tiles off'], ['+x', '+ x', 'add x-tiles'], ['−1', '− 1s', 'take units off'], ['+1', '+ 1s', 'add units'], ['÷', '÷', 'split into equal groups']].map(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small nsol-op'; b.textContent = o[1]; b.setAttribute('aria-label', o[2]); b.setAttribute('aria-pressed', o[0] === op ? 'true' : 'false');
      b.onclick = function () { op = o[0]; opBtns.forEach(function (y) { y.setAttribute('aria-pressed', y === b ? 'true' : 'false'); }); amt.focus(); }; ctl.appendChild(b); return b;
    });
    var amt = document.createElement('input'); amt.type = 'text'; amt.className = 'nsol-amt'; amt.setAttribute('inputmode', 'numeric'); amt.setAttribute('aria-label', 'How many'); amt.placeholder = 'how many'; ctl.appendChild(amt);
    amt.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') apply(); });
    var both = document.createElement('button'); both.type = 'button'; both.className = 'btn small primary'; both.textContent = 'Both sides'; both.onclick = apply; ctl.appendChild(both);
    var ub = document.createElement('button'); ub.type = 'button'; ub.className = 'btn small'; ub.textContent = '↶ Undo'; ub.onclick = function () { if (hist.length) { eqs = hist.pop(); say(''); } }; ctl.appendChild(ub);
    var rb = document.createElement('button'); rb.type = 'button'; rb.className = 'btn small'; rb.textContent = '⟲ Start over'; rb.onclick = function () { eqs = cp(start); hist = []; say(''); }; ctl.appendChild(rb);
    draw();
    return { node: node,
      get: function () { var e = eqs[cur]; return { L: cp(e.L), R: cp(e.R), gone: gone(e), stmt: gone(e) ? close(e.L.b, e.R.b) : null, x: tx, changed: hist.length }; },
      set: function (o) { if (locked) return; var e = eqs[cur]; if (o.L) e.L = cp(o.L); if (o.R) e.R = cp(o.R); msg = ''; draw(); },
      lock: function () { locked = true; rng.disabled = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): a·x + b = k·x + c, already without brackets. level 2 (Developed): 2(x + 3) = 2x + 5 and
     2(x + 3) = 2x + 6 (one is always "infinitely many", the other "none" or "one"). level 3 (Deep, stretch): fill in
     the boxes so an equation has infinitely many solutions, then say what changing a box does. */
  // the type an equation really has, found independently by evaluating both sides at x = 0 and x = 1
  function classify(L, Rt) {
    var f0 = val(L, 0) - val(Rt, 0), f1 = val(L, 1) - val(Rt, 1);
    if (close(f0, f1)) return close(f0, 0) ? { t: 'inf' } : { t: 'none' };
    return { t: 'one', x: -f0 / (f1 - f0) };
  }
  // the guided steps for one equation L = R (R has no brackets); pre labels the equation ("Equation 1: ")
  function eqSteps(L, Rt, pre, R, eq) {
    var A = L.p * L.a, B = L.p * L.b, k = Rt.a, c = Rt.b, E0 = sideH(L) + ' = ' + sideH(Rt), steps = [], type, x0, sols = 0;
    type = close(A, k) ? (close(B, c) ? 'inf' : 'none') : 'one';
    if (type === 'one') x0 = (c - B) / (A - k);
    if (!close(L.p, 1)) {
      var d = mc('Distribute the ' + L.p + ' to both terms in the brackets', [
        { t: 'Distribute the ' + L.p + ' only to ' + X, say: 'The ' + L.p + ' multiplies every term in the brackets, the ' + num(L.b) + ' too.' },
        { t: 'Drop the brackets: ' + lin(L.a, L.b), say: L.p + '(' + lin(L.a, L.b) + ') means ' + L.p + ' groups of it. Dropping the brackets throws away the × ' + L.p + '.' }], R);
      steps.push({ kind: 'decide', key: 'ns-dist', type: 'mc', q: pre + E0 + '. What do you do first?', choices: d.choices, ans: d.ans, trap: d.trap,
        hint: 'Simplify each side before you compare them. Brackets come first.', why: 'Simplify each side first: distribute, so you can compare the two sides.' });
      steps.push({ kind: 'do', type: 'num', q: 'Distribute: ' + sideH(L) + ' = ' + xT(A) + ' + ' + BOX + '. What number goes in the box?', ans: [B], lab: 'Box =',
        hint: 'Multiply ' + L.p + ' by ' + num(L.b) + '. Keep the sign.', why: eq(sideH(L) + ' = ' + lin(A, B)),
        trap: { v: [L.b], say: 'That distributes only to ' + X + '. The ' + num(L.b) + ' is multiplied by ' + L.p + ' too.' } });
    }
    var E1 = lin(A, B) + ' = ' + lin(k, c), m = Math.min(A, k);
    var dx = mc('Subtract ' + xT(m) + ' from both sides', [
      { t: 'Subtract ' + xT(m) + ' from the left side only', say: 'Changing one side only gives an equation that is no longer equal. Do it to both sides.' },
      { t: 'Add ' + xT(m) + ' to both sides', say: 'Adding piles on more ' + X + '-terms. Take them away to see what is left.' }], R);
    steps.push({ kind: 'decide', key: 'ns-xoff', type: 'mc', q: 'Now ' + E1 + '. What next?', choices: dx.choices, ans: dx.ans, trap: dx.trap,
      hint: 'Get the ' + X + '-terms together: take the same number of ' + X + '-tiles off both sides.', why: 'Take the same ' + X + '-terms off both sides and see what is left.' });
    if (type !== 'one') {
      steps.push({ kind: 'do', type: 'num', lab: 'left side, right side:', q: 'The ' + X + '-terms cancel. What is left on each side? (left side, then right side)', ans: [B, c],
        hint: 'Take ' + xT(A) + ' away from each side. Only the numbers stay.', why: eq(lin(A, B) + ' − ' + xT(A) + ' = ' + lin(k, c) + ' − ' + xT(k)) + eq(num(B) + ' = ' + num(c)) });
    } else {
      var left = A > k ? lin(A - k, B) + ' = ' + num(c) : num(B) + ' = ' + lin(k - A, c);
      steps.push({ kind: 'do', type: 'num', lab: X + '-terms left:', q: 'After subtracting ' + xT(m) + ' from both sides, how many ' + X + '’s are left?', ans: [Math.abs(A - k)],
        hint: 'Compare ' + xT(A) + ' and ' + xT(k) + ': which side has more, and by how many?', why: eq(left) + 'The ' + X + '-terms did not cancel, so you can keep solving.' });
      steps.push({ kind: 'do', type: 'num', lab: X + ' =', q: 'Finish solving. ' + X + ' = ?', ans: [x0], hint: 'Undo the number on the ' + X + ' side, then divide by how many ' + X + '’s are left.',
        why: (A > k ? eq(xT(A - k) + ' = ' + num(c) + ' − ' + par(B)) + eq(xT(A - k) + ' = ' + num(c - B)) : eq(num(B) + ' − ' + par(c) + ' = ' + xT(k - A)) + eq(num(B - c) + ' = ' + xT(k - A))) + eq(X + ' = ' + num(x0)),
        trap: { v: [-x0].filter(function (w) { return !close(w, x0); }), say: 'Check the sign: put it back in and both sides must match.' } });
    }
    // the final: how many solutions; two "one solution" options so choosing one means solving it
    var tv = type === 'one' ? -x0 : type === 'none' ? 0 : B, tv2 = type === 'one' ? null : (type === 'none' ? c - B : 0);
    var oneR = 'one solution, ' + X + ' = ' + num(type === 'one' ? x0 : tv), oneW = 'one solution, ' + X + ' = ' + num(type === 'one' ? tv : tv2);
    var lead = pre ? pre.replace(/: $/, '') + ' has ' : 'It has ';
    var opts = [
      { k: 'one', t: lead + oneR }, { k: 'oneW', t: lead + oneW },
      { k: 'none', t: lead + 'no solution' }, { k: 'inf', t: lead + 'infinitely many solutions' }];
    var say = {
      inf: { one: 'The statement left, ' + num(B) + ' = ' + num(c) + ', is true for every ' + X + ', not just one value.', oneW: 'Not every equation has exactly one solution. ' + num(B) + ' = ' + num(c) + ' is true, so every ' + X + ' works.', none: 'The ' + X + '-terms disappearing does not mean no solution. ' + num(B) + ' = ' + num(c) + ' is TRUE, so every ' + X + ' works.' },
      none: { one: num(B) + ' = ' + num(c) + ' is false. It does not mean ' + X + ' = 0: no value of ' + X + ' can make it true.', oneW: num(B) + ' = ' + num(c) + ' is false for every ' + X + '. The equation has no solution.', inf: 'Infinitely many needs a TRUE statement, like 6 = 6. ' + num(B) + ' = ' + num(c) + ' is false.' },
      one: { oneW: 'Check it: put that value into both sides. They do not match.', none: 'The ' + X + '-terms did not cancel (' + xT(A) + ' and ' + xT(k) + '), so there is exactly one solution.', inf: 'The ' + X + '-terms did not cancel (' + xT(A) + ' and ' + xT(k) + '), so there is exactly one solution.' }
    }[type];
    var sh = shuffle(opts, R), traps = [], ansK = type === 'one' ? 'one' : type;
    sh.forEach(function (o, i) { if (o.k !== ansK && say[o.k]) traps.push({ choice: i, say: say[o.k] }); });
    var why = type === 'inf' ? num(B) + ' = ' + num(c) + ' is always true: the two sides are the same expression, so <b>every</b> value of ' + X + ' is a solution.'
      : type === 'none' ? num(B) + ' = ' + num(c) + ' is never true, whatever ' + X + ' is, so there is <b>no solution</b>.'
      : 'The ' + X + '-terms did not cancel, so there is <b>exactly one</b> solution: ' + X + ' = ' + num(x0) + '. Check: both sides equal ' + num(A * x0 + B) + ' ✓';
    steps.push({ kind: 'decide', key: 'ns-count', type: 'mc', final: 1, lab: pre ? pre.replace(/: $/, '') : 'Solutions', q: 'So how many solutions does ' + E0 + ' have?', choices: sh.map(function (o) { return o.t; }), ans: sh.map(function (o) { return o.k; }).indexOf(ansK), trap: traps,
      hint: type === 'one' ? 'Did the ' + X + '-terms cancel? If not, you found one value.' : 'Is ' + num(B) + ' = ' + num(c) + ' true or false? Does ' + X + ' still appear?', why: why });
    return { steps: steps, type: type, x0: x0 };
  }
  function gen(level, R) {
    var eq = E().eq;
    if (level === 1) {
      var t = R.pick(['none', 'none', 'inf', 'inf', 'one', 'one', 'one']), a = R.i(2, 7), b = R.i(1, 12) * (R.f() < .3 ? -1 : 1), L = { p: 1, a: a, b: b }, Rt, x0;
      if (t === 'inf') Rt = { p: 1, a: a, b: b };
      else if (t === 'none') { var c = b + R.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]); if (c === 0) c = b + 6; Rt = { p: 1, a: a, b: c }; }
      else { var k = R.i(1, 7); if (k === a) k = a + 1; x0 = R.i(1, 7) * (R.f() < .3 ? -1 : 1); Rt = { p: 1, a: k, b: (a - k) * x0 + b }; }
      // an equation that already looks the same on both sides gets its right side written the other way round
      var rTxt = t === 'inf' || R.f() < .3 ? (close(Rt.b, 0) ? xT(Rt.a) : num(Rt.b) + ' + ' + xT(Rt.a)) : sideH(Rt);
      var s = eqSteps(L, Rt, '', R, eq), E0 = sideH(L) + ' = ' + rTxt;
      s.steps.forEach(function (st) { st.q = st.q.replace(sideH(L) + ' = ' + sideH(Rt), E0); });
      return {
        q: 'How many solutions does ' + E0 + ' have? If it has one, which value is it?', fig: { manip: { eqs: [{ L: L, R: Rt }] } }, steps: s.steps,
        verify: function () { var cl = classify(L, Rt); return cl.t === s.type && (cl.t !== 'one' || close(cl.x, x0) && close(cl.x, s.x0)); }
      };
    }
    if (level === 2) {
      var p = R.i(2, 5), q = R.i(1, 6) * (R.f() < .3 ? -1 : 1), L2 = { p: p, a: 1, b: q }, inf = { p: 1, a: p, b: p * q }, other, xo;
      if (R.f() < .6) { var off = R.pick([-4, -3, -2, -1, 1, 2, 3, 4]), rr = p * q + off; if (rr === q) rr = p * q + (off > 0 ? off + 1 : off - 1); other = { p: 1, a: p, b: rr }; }
      else { var kk = R.i(1, 6); if (kk === p) kk = p + 1; xo = R.i(1, 6) * (R.f() < .4 ? -1 : 1); other = { p: 1, a: kk, b: (p - kk) * xo + p * q }; }
      var first = R.f() < .5, e1 = first ? inf : other, e2 = first ? other : inf;
      var s1 = eqSteps(L2, e1, 'Equation 1: ', R, eq), s2 = eqSteps(L2, e2, 'Equation 2: ', R, eq);
      return {
        q: 'How many solutions does each equation have? If one, which value is it?<br>Equation 1: ' + sideH(L2) + ' = ' + sideH(e1) + '&nbsp;&nbsp;&nbsp; Equation 2: ' + sideH(L2) + ' = ' + sideH(e2),
        fig: { manip: { eqs: [{ L: L2, R: e1 }, { L: L2, R: e2 }] } },
        steps: s1.steps.concat(s2.steps),
        verify: function () { var c1 = classify(L2, e1), c2 = classify(L2, e2); return c1.t === s1.type && c2.t === s2.type && (c1.t !== 'one' || close(c1.x, s1.x0)) && (c2.t !== 'one' || close(c2.x, s2.x0)) && (c1.t === 'inf' || c2.t === 'inf'); }
      };
    }
    // level 3: p(x + q) − mx = [ ]x + [ ] with infinitely many solutions; then change the second box
    var P = R.i(3, 7), M = R.i(1, P - 1), Q = R.i(1, 8) * (R.f() < .4 ? -1 : 1), co = P - M, cn = P * Q, dlt = R.pick([-3, -2, -1, 1, 2, 3]), cn2 = cn + dlt;
    var lh = P + '(' + lin(1, Q) + ') − ' + xT(M), Eb = lh + ' = ' + BOX + X + ' + ' + BOX;
    var r1 = mc('Both sides are exactly the same expression', [
      { t: 'The ' + X + '-coefficients are different', say: 'Different ' + X + '-coefficients give exactly one solution.' },
      { t: 'Only the constant numbers match', say: 'Same constants but different ' + X + '-terms still gives one solution. Both parts must match.' }], R);
    // the change: a new second box leaves no solution; a new first box leaves one, x = 0
    var first = R.f() < 0.5, co2 = co + 1, c2 = first ? mc('One solution, ' + X + ' = 0', [
      { t: 'Infinitely many solutions', say: 'The ' + X + '-terms no longer match, so the two sides are not the same expression.' },
      { t: 'No solution', say: 'Different ' + X + '-terms always meet once: subtract ' + num(cn) + ' from both sides and solve.' }], R) : mc('No solution', [
      { t: 'Infinitely many solutions', say: 'Now the sides simplify to ' + num(cn) + ' = ' + num(cn2) + ', which is false.' },
      { t: 'One solution, ' + X + ' = 0', say: num(cn) + ' = ' + num(cn2) + ' is false. A false statement means no solution, not ' + X + ' = 0.' }], R);
    return {
      q: 'Fill in both boxes so that ' + Eb + ' has <b>infinitely many</b> solutions. Then: ' + (first ? 'keep the second box, but change the first box to ' + num(co2) : 'keep the first box, but change the second box to ' + num(cn2)) + '. How many solutions does it have now?',
      steps: [
        { kind: 'decide', key: 'ns-inf-rule', type: 'mc', q: 'For infinitely many solutions, what must be true after you simplify both sides?', choices: r1.choices, ans: r1.ans, trap: r1.trap,
          hint: 'Infinitely many means every ' + X + ' works, so the two sides always give the same value.', why: 'Every ' + X + ' works only when the two sides are the same expression: same ' + X + '-term and same constant.' },
        { kind: 'do', type: 'num', lab: 'Box =', q: 'Distribute: ' + P + '(' + lin(1, Q) + ') = ' + xT(P) + ' + ' + BOX + '. What goes in the box?', ans: [cn], hint: 'Multiply ' + P + ' by ' + num(Q) + '.',
          why: eq(P + '(' + lin(1, Q) + ') = ' + lin(P, cn)), trap: { v: [Q], say: 'That distributes only to ' + X + '. Multiply the ' + num(Q) + ' by ' + P + ' too.' } },
        { kind: 'do', type: 'num', lab: 'Box =', q: 'Combine the ' + X + '-terms: ' + xT(P) + ' − ' + xT(M) + ' = ' + BOX + X + '. What goes in the box?', ans: [co], hint: P + ' ' + X + '’s take away ' + M + ' ' + X + '’s.',
          why: eq(lh + ' = ' + lin(co, cn)), trap: { v: [P + M, P], say: 'Subtract the ' + X + '-terms: ' + P + ' − ' + M + '.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'The boxes:', q: 'So the equation is ' + lh + ' = ' + BOX + X + ' + ' + BOX + '. Fill in both boxes (first box, then second).', ans: [co, cn], hint: 'Make the right side match the simplified left side exactly.',
          why: eq(lh + ' = ' + lin(co, cn)) + 'Both sides are the same expression, so every ' + X + ' works.', show: num(co) + ' and ' + num(cn),
          trap: { v: [Q, P, P + M], say: 'Simplify the left side fully: distribute to both terms, then combine the ' + X + '-terms.' } },
        { kind: 'decide', key: 'ns-change', type: 'mc', final: 1, lab: 'After the change:', ownq: 'After the change, how many solutions does it have?', q: 'Now change the ' + (first ? 'first box to ' + num(co2) : 'second box to ' + num(cn2)) + ': ' + lh + ' = ' + (first ? lin(co2, cn) : lin(co, cn2)) + '. How many solutions?', choices: c2.choices, ans: c2.ans, trap: c2.trap,
          hint: 'Subtract ' + xT(co) + ' from both sides. Is what is left true?', why: first ? eq(lin(co, cn) + ' = ' + lin(co2, cn)) + eq('0 = ' + X) + 'Only ' + X + ' = 0 works, so there is one solution.' : eq(lin(co, cn) + ' = ' + lin(co, cn2)) + eq(num(cn) + ' = ' + num(cn2)) + 'False for every ' + X + ', so there is no solution.' }
      ],
      verify: function () {
        var L3 = function (x) { return P * (x + Q) - M * x; };
        for (var x = -2; x <= 3; x++) { if (!close(L3(x), co * x + cn)) return false; if (!first && close(L3(x), co * x + cn2)) return false; if (first && close(L3(x), co2 * x + cn) !== (x === 0)) return false; }
        return co >= 1 && dlt !== 0;
      }
    };
  }

  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }
  var T = function (L, Rt) { return { eqs: [{ L: L, R: Rt }] }; };
  SK[ID] = {
    id: ID, area: 'OA', name: 'One, none or infinitely many solutions', full: 'One, none or infinitely many solutions',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'Which value of ' + X + ' makes ' + X + ' + 2 = ' + X + ' + 5 true? Slide the tester to try some values.',
      fig: { manip: { eqs: [{ L: { p: 1, a: 1, b: 2 }, R: { p: 1, a: 1, b: 5 } }], controls: false, test: true, noRead: true } },
      choices: [X + ' = 3', X + ' = 0', 'No value works'], ans: 2,
      after: 'No value works: ' + X + ' + 5 is always 3 more than ' + X + ' + 2. Some equations have <b>no solution</b>, some have <b>infinitely many</b>, and most have exactly one. Here is how to tell.'
    },
    notes: [
      { text: 'This shows ' + X + ' + 3 = ' + X + ' + 5. Choose <b>− x</b>, type 1 and press <b>Both sides</b> to take an ' + X + '-tile off each side.',
        manip: T({ p: 1, a: 1, b: 3 }, { p: 1, a: 1, b: 5 }),
        blank: { type: 'manip', check: function (s) { return s.gone; }, ans: '3 = 5', fill: function (m) { m.set({ L: { p: 1, a: 0, b: 3 }, R: { p: 1, a: 0, b: 5 } }); }, no: 'Choose − x, type 1 and press Both sides, until no x-tiles are left.' },
        keep: 'Take the same ' + X + '-terms off both sides: ' + X + ' + 3 = ' + X + ' + 5 becomes 3 = 5.' },
      { text: 'The ' + X + ' is gone and 3 = 5 is false. Slide the tester: is there any ' + X + ' that makes the two sides equal?',
        manip: { eqs: [{ L: { p: 1, a: 1, b: 3 }, R: { p: 1, a: 1, b: 5 } }], controls: false, test: true },
        blank: { type: 'choose', choices: ['No: the right side is always 2 more, so there is no solution', 'Yes: ' + X + ' = 0 works'], ans: 0, no: 'Try ' + X + ' = 0: the left side is 3 and the right side is 5. Not equal.' },
        keep: 'A <b>false</b> statement like 3 = 5 means <b>no solution</b>.' },
      { text: 'This shows 2(' + X + ' + 3) = 2' + X + ' + 6. Press <b>⤢ Distribute (left)</b>, then take 2 ' + X + '-tiles off both sides.',
        manip: T({ p: 2, a: 1, b: 3 }, { p: 1, a: 2, b: 6 }),
        blank: { type: 'type', text: '{{0}} = {{1}}', ans: [6, 6], no: '2(' + X + ' + 3) = 2' + X + ' + 6. Take 2' + X + ' off both sides: 6 = 6.' },
        keep: '2(' + X + ' + 3) = 2' + X + ' + 6 simplifies to {{0}} = {{1}}.' },
      { text: '6 = 6 is true whatever ' + X + ' is: the two sides were the same expression all along. How many solutions?',
        blank: { type: 'choose', choices: ['Infinitely many: every value of ' + X + ' works', 'None: the ' + X + ' disappeared', 'One: ' + X + ' = 6'], ans: 0, no: 'Try any ' + X + ' in 2(' + X + ' + 3) and 2' + X + ' + 6: they always match.' },
        keep: 'A <b>true</b> statement like 6 = 6 means <b>infinitely many solutions</b>.' },
      { text: 'Sam simplifies an equation to 0 = 1 and writes "' + X + ' = 0". True or false: ' + X + ' = 0 is a solution.',
        blank: { type: 'choose', choices: ['True', 'False: 0 = 1 is never true, so there is no solution'], ans: 1, no: '0 = 1 has no ' + X + ' in it, and it is false. No value of ' + X + ' can fix it.' },
        keep: 'Trap: 0 = 1 does <b>not</b> mean ' + X + ' = 0. It means no solution.' },
      { text: 'Mia simplifies an equation to ' + X + ' = ' + X + ' and says there is no solution. Is she right?',
        blank: { type: 'choose', choices: ['Yes', 'No: ' + X + ' = ' + X + ' is true for every ' + X + ', so there are infinitely many'], ans: 1, no: 'Is 4 = 4? Is 10 = 10? Every value works.' },
        keep: 'Trap: ' + X + ' = ' + X + ' is always true, so there are infinitely many solutions.' },
      { text: 'When the ' + X + '-terms do <b>not</b> cancel, there is exactly one solution. Solve 3' + X + ' + 1 = ' + X + ' + 9 (subtract ' + X + ', then 1, then divide).',
        manip: T({ p: 1, a: 3, b: 1 }, { p: 1, a: 1, b: 9 }),
        blank: { type: 'type', text: 'x = {{0}}', ans: [4], no: '2' + X + ' + 1 = 9, so 2' + X + ' = 8 and ' + X + ' = 4.' },
        keep: 'Different ' + X + '-coefficients: exactly one solution (3' + X + ' + 1 = ' + X + ' + 9 gives ' + X + ' = {{0}}).' },
      { text: 'Shortcut: simplify both sides, then compare the ' + X + '-terms and the numbers. How many solutions has 4' + X + ' − 2 = 4' + X + ' + 7?',
        blank: { type: 'choose', choices: ['No solution', 'Exactly one', 'Infinitely many'], ans: 0, no: 'Same ' + X + '-term, different numbers: −2 = 7 is false.' },
        keep: 'Same ' + X + '-term and same number: infinitely many. Same ' + X + '-term, different number: none. Different ' + X + '-terms: one.' }
    ],
    example: {
      q: 'How many solutions does 3(' + X + ' − 2) = 3' + X + ' − 5 have?',
      fig: { manip: T({ p: 3, a: 1, b: -2 }, { p: 1, a: 3, b: -5 }) },
      steps: [
        { type: 'mc', q: 'What do you do first?', choices: ['Distribute the 3 to both terms in the brackets', 'Distribute the 3 only to ' + X, 'Subtract 3' + X + ' from the left side only'], ans: 0 },
        { type: 'num', q: '3(' + X + ' − 2) = 3' + X + ' + ' + BOX + '. What number goes in the box?', ans: [-6] },
        { type: 'mc', q: 'Now 3' + X + ' − 6 = 3' + X + ' − 5. What next?', choices: ['Subtract 3' + X + ' from both sides', 'Add 3' + X + ' to both sides', 'Divide both sides by 3' + X], ans: 0 },
        { type: 'num', q: 'What is left? (left side, then right side)', ans: [-6, -5] },
        { type: 'mc', q: 'So how many solutions?', choices: ['No solution', 'One solution, ' + X + ' = 0', 'Infinitely many solutions'], ans: 0 }
      ],
      whys: ['Simplify each side first, so you can compare them.',
        EQ('3(' + X + ' − 2) = 3' + X + ' − 6') + 'The 3 multiplies the −2 too: 3 × (−2) = −6.',
        'Take the same ' + X + '-terms off both sides and see what is left.',
        EQ('3' + X + ' − 6 − 3' + X + ' = 3' + X + ' − 5 − 3' + X) + EQ('−6 = −5'),
        '−6 = −5 is false for every ' + X + ', so there is <b>no solution</b>. (It does not mean ' + X + ' = 0.)']
    },
    summaryTitle: 'One, none or infinitely many solutions'
  };
})();
