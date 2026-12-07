/* Skill: One-step equations (oa-one-step).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a balance-scale manipulative that tips
   unless both sides get the same treatment, guided practice in decide / do steps, then On your own. Problems are
   generated fresh each time; every answer is computed with the inverse operation and then checked a second way (by
   substituting it back into the original equation). */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var X = '<i class="mv">x</i>';
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  // a number as a student would write it: whole, a short decimal, or a stacked fraction
  function num(v) {
    var r = Math.round(v * 1e9) / 1e9, s = r < 0 ? '−' : '', a = Math.abs(r);
    if (Math.abs(a - Math.round(a)) < 1e-9) return s + Math.round(a);
    if (Math.abs(a * 100 - Math.round(a * 100)) < 1e-7) return s + String(Math.round(a * 100) / 100);
    for (var d = 2; d <= 24; d++) { var n = a * d; if (Math.abs(n - Math.round(n)) < 1e-7) { var g = gcd(Math.round(n), d); return s + frac(Math.round(n) / g, d / g); } }
    return s + String(Math.round(a * 1000) / 1000);
  }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  // the x term: x, 3x, (3/4)x shown as a stacked fraction times x, and x/5 for one-fifth of x
  function xTerm(c) {
    if (close(c, 1)) return X; if (close(c, -1)) return '−' + X;
    var inv = 1 / c; if (Math.abs(inv - Math.round(inv)) < 1e-9 && Math.abs(inv) > 1) return (inv < 0 ? '−' : '') + frac(X, Math.abs(Math.round(inv)));
    return num(c) + X;
  }
  function left(c, k) { return xTerm(c) + (close(k, 0) ? '' : (k > 0 ? ' + ' : ' − ') + num(Math.abs(k))); }

  /* ---------------- the manipulative: a balance scale ----------------
     cfg: { eqs: [{ c, k, r, X }] (c·x + k = r; X is the hidden solution), hide (the right side keeps the working,
            e.g. 12 − 4.5, instead of working it out, so the scale never does the arithmetic for a problem), controls
            (default true), still, noRead } */
  function css() {
    if (document.getElementById('sk-oa-one-step')) return;
    var s = document.createElement('style'); s.id = 'sk-oa-one-step';
    s.textContent = [
      '.os-manip{margin:10px 0;max-width:640px}',
      '.os-scale{container-type:inline-size;position:relative;background:var(--paper);color:var(--paperink);border-radius:12px;overflow:hidden}',
      '.os-scale svg{display:block;width:100%;height:auto}',
      '.os-beam{transition:transform .45s ease;transform-origin:240px 92px}',
      '.os-pan{position:absolute;bottom:calc(50% + 2px);width:36%;display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-end;gap:1cqw;transition:bottom .45s ease}',
      '.os-pan.L{left:2.5%}.os-pan.R{right:2.5%}',
      '.os-bag{display:inline-flex;align-items:center;justify-content:center;min-width:10cqw;min-height:8.5cqw;padding:1px 2cqw;border-radius:10px 10px 16px 16px;background:#8E5BD6;color:#fff;font:600 clamp(13px,5cqw,24px) "STIX Two Text",serif;border:2px solid #4A2C7A}',
      '.os-bag .frac>span:first-child{border-color:#fff}',
      '.os-wt{display:inline-flex;align-items:center;justify-content:center;min-width:8cqw;min-height:7cqw;padding:1px 1.6cqw;border-radius:7px;background:#FFD86B;color:#1B1A22;border:2px solid #A07A12;font:600 clamp(12px,4.2cqw,20px) "STIX Two Text",serif}',
      '.os-wt.neg{background:#F2A49B;border-color:#A8382C}',
      '.os-state{position:absolute;left:0;right:0;top:5px;text-align:center;font:600 clamp(10px,2.8cqw,13px) var(--ui);color:#4A4458}',
      '.os-tabs{display:flex;gap:6px;margin-bottom:6px}',
      '.os-ctl{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px}',
      '.os-ctl .os-op[aria-pressed=true]{border-color:var(--marquee);background:#2E2712}',
      '.os-amt{font:600 17px var(--mono);width:5em;padding:6px 8px;border-radius:10px;border:2px solid var(--line);background:var(--panel2,#F6F3EC);color:var(--ink,#1F1B2D);text-align:center}',
      '.os-amt:focus{outline:3px solid var(--marquee)}',
      '.os-read{font-size:15px;margin-top:6px;min-height:1.4em}',
      '.os-eqs{display:grid;gap:8px;max-width:480px}'
    ].join('\n');
    document.head.appendChild(s);
  }
  function parseAmt(s) {
    s = String(s || '').trim().replace(/[−–]/g, '-').replace(/\s+/g, '');
    var m = s.match(/^(-?\d+)\/(\d+)$/); if (m) return +m[2] ? +m[1] / +m[2] : null;
    return /^-?\d*\.?\d+$/.test(s) ? parseFloat(s) : null;
  }
  function scale(eq, rText) {   // one balance picture for c·x + k = r
    var L = eq.c * eq.X + eq.k, tilt = close(L, eq.r) ? 0 : (L > eq.r ? -7 : 7);
    var wrap = document.createElement('div'); wrap.className = 'os-scale';
    var dy = Math.round(Math.sin(tilt * Math.PI / 180) * 140 * 10) / 10;   // how far each pan moves (svg units); the left pan rises when the beam turns the other way
    var pan = function (cx, d) { return '<g transform="translate(0,' + d + ')"><line x1="' + cx + '" y1="97" x2="' + cx + '" y2="140" stroke="#3B3226" stroke-width="2"/><rect x="' + (cx - 80) + '" y="140" width="160" height="8" rx="4" fill="#3B3226"/></g>'; };
    wrap.innerHTML = '<svg viewBox="0 60 480 160" aria-hidden="true">' +
      '<polygon points="240,96 214,200 266,200" fill="#6B5A3A"/><rect x="170" y="200" width="140" height="10" rx="4" fill="#6B5A3A"/>' +
      pan(100, -dy) + pan(380, dy) +
      '<g class="os-beam" style="transform:rotate(' + tilt + 'deg)"><rect x="30" y="88" width="420" height="9" rx="4" fill="#3B3226"/></g>' +
      '<circle cx="240" cy="92" r="7" fill="#C9A23B"/></svg>';
    var pl = document.createElement('div'), pr = document.createElement('div'); pl.className = 'os-pan L'; pr.className = 'os-pan R';
    pl.innerHTML = '<span class="os-bag">' + xTerm(eq.c) + '</span>' + (close(eq.k, 0) ? '' : '<span class="os-wt' + (eq.k < 0 ? ' neg' : '') + '">' + (eq.k < 0 ? '−' : '+') + ' ' + num(Math.abs(eq.k)) + '</span>');
    pr.innerHTML = '<span class="os-wt">' + (rText || num(eq.r)) + '</span>';
    pl.style.bottom = 'calc(' + (50 + dy / 1.6) + '% + 2px)'; pr.style.bottom = 'calc(' + (50 - dy / 1.6) + '% + 2px)';
    wrap.appendChild(pl); wrap.appendChild(pr);
    var lab = document.createElement('div'); lab.className = 'os-state'; lab.textContent = tilt ? 'The scale is tipped: the sides are not equal.' : 'Level: both sides are equal.'; wrap.appendChild(lab);
    wrap.setAttribute('role', 'img'); wrap.setAttribute('aria-label', 'Balance: ' + (left(eq.c, eq.k) + ' on the left, ' + (rText || num(eq.r)) + ' on the right. ').replace(/<[^>]+>/g, ' ') + lab.textContent);
    return wrap;
  }
  function manip(cfg) {
    cfg = cfg || {}; css();
    var eqs = (cfg.eqs || [{ c: 1, k: 3, r: 10, X: 7 }]).map(function (e) { return { c: e.c, k: e.k, r: e.r, X: e.X, rt: num(e.r), rs: num(e.r) }; });
    var node = document.createElement('div'); node.className = 'os-manip';
    if (cfg.still || cfg.controls === false) {   // a still picture of each equation: no buttons, no readout
      var g = document.createElement('div'); g.className = 'os-eqs'; eqs.forEach(function (e) { g.appendChild(scale(e)); }); node.appendChild(g);
      return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } };
    }
    var cur = 0, op = '−', locked = false, hist = [], start = JSON.parse(JSON.stringify(eqs)), msg = '';
    var tabs = document.createElement('div'); tabs.className = 'os-tabs';
    var pic = document.createElement('div'), read = document.createElement('div'); read.className = 'os-read'; read.setAttribute('aria-live', 'polite');
    var ctl = document.createElement('div'); ctl.className = 'os-ctl';
    if (eqs.length > 1) node.appendChild(tabs);
    node.appendChild(pic); node.appendChild(ctl); node.appendChild(read);
    function bal(e) { return close(e.c * e.X + e.k, e.r); }
    function solved(e) { return close(e.c, 1) && close(e.k, 0) && bal(e); }
    function draw() {
      var e = eqs[cur];
      tabs.innerHTML = ''; if (eqs.length > 1) eqs.forEach(function (_, i) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = 'Equation ' + (i + 1); b.setAttribute('aria-pressed', i === cur ? 'true' : 'false'); if (i === cur) b.style.borderColor = 'var(--marquee)'; b.onclick = function () { cur = i; msg = ''; draw(); }; tabs.appendChild(b); });
      pic.innerHTML = ''; pic.appendChild(scale(e, cfg.hide ? e.rs : null));
      var eqH = left(e.c, e.k) + ' = ' + (cfg.hide ? e.rs : num(e.r));
      if (cfg.noRead) read.innerHTML = '';
      else read.innerHTML = (msg ? msg + ' ' : '') + 'Now: <b>' + eqH + '</b>. ' + (bal(e) ? (solved(e) ? '✓ ' + X + ' is alone and the scale is level.' : 'Level.') : '⚠ Tipped: undo that, and do the same to both sides.');
      ctl.style.display = locked ? 'none' : '';
    }
    function apply(side) {
      var a = parseAmt(amt.value), e = eqs[cur];
      if (a == null) { msg = 'Type an amount first, like 3, 4.5 or 4/3.'; draw(); amt.focus(); return; }
      if ((op === '÷' || op === '×') && close(a, 0)) { msg = op === '÷' ? 'You can\'t divide by 0.' : 'Multiplying by 0 wipes out the equation.'; draw(); return; }
      hist.push(JSON.stringify(eqs));
      var f = function (v) { return op === '+' ? v + a : op === '−' ? v - a : op === '×' ? v * a : v / a; }, aT = num(a);
      if (side !== 'R') { e.c = op === '+' || op === '−' ? e.c : f(e.c); e.k = f(e.k); }
      if (side !== 'L') { var wrapped = /[ ]/.test(e.rs) && (op === '×' || op === '÷') ? '(' + e.rs + ')' : e.rs; e.r = f(e.r); e.rs = wrapped + ' ' + op + ' ' + (a < 0 ? '(' + aT + ')' : aT); }
      msg = (op === '+' ? 'Added ' : op === '−' ? 'Subtracted ' : op === '×' ? 'Multiplied by ' : 'Divided by ') + aT + (side === 'B' ? ' on both sides.' : side === 'L' ? ' on the left side only.' : ' on the right side only.');
      draw();
    }
    var opBtns = ['+', '−', '×', '÷'].map(function (o) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small os-op'; b.textContent = o; b.setAttribute('aria-label', { '+': 'add', '−': 'subtract', '×': 'multiply by', '÷': 'divide by' }[o]); b.setAttribute('aria-pressed', o === op ? 'true' : 'false'); b.onclick = function () { op = o; opBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); }; ctl.appendChild(b); return b; });
    var amt = document.createElement('input'); amt.type = 'text'; amt.className = 'os-amt'; amt.setAttribute('inputmode', 'decimal'); amt.setAttribute('aria-label', 'Amount'); amt.placeholder = 'amount'; ctl.appendChild(amt);
    amt.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') apply('B'); });
    [['Both sides', 'B'], ['Left only', 'L'], ['Right only', 'R']].forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small' + (x[1] === 'B' ? ' primary' : ''); b.textContent = x[0]; b.onclick = function () { apply(x[1]); }; ctl.appendChild(b); });
    var ub = document.createElement('button'); ub.type = 'button'; ub.className = 'btn small'; ub.textContent = '↶ Undo'; ub.onclick = function () { if (hist.length) { eqs = JSON.parse(hist.pop()); msg = ''; draw(); } }; ctl.appendChild(ub);
    var rb = document.createElement('button'); rb.type = 'button'; rb.className = 'btn small'; rb.textContent = '⟲ Start over'; rb.onclick = function () { eqs = JSON.parse(JSON.stringify(start)); hist = []; msg = ''; draw(); }; ctl.appendChild(rb);
    draw();
    return { node: node,
      get: function () { var e = eqs[cur]; return { c: e.c, k: e.k, r: e.r, balanced: bal(e), solved: solved(e), changed: hist.length }; },
      set: function (o) { if (locked) return; var e = eqs[cur]; for (var k in o) e[k] = o[k]; e.rs = num(e.r); msg = ''; draw(); },
      lock: function () { locked = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): one equation with whole numbers (x + a, x − a, ax or x/a). level 2 (Developed): x + 4.5 = 12 and
     (3/4)x = 18 style. level 3 (Deep, stretch): write the equation for a context, then solve it. */
  var DEC = [1.5, 2.5, 3.5, 4.5, 0.75, 1.25, 2.25, 3.75, 5.5, 6.5];
  var FR = [[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 8], [5, 8]];
  function gen(level, R) {
    var en = E(), eq = en.eq;
    if (level === 1) {
      var t = R.pick(['add', 'sub', 'mul', 'div']), a = R.i(2, 12), x = R.i(2, 15), c = 1, k = 0, r, inv, same, lhs, solve, check, wrongs;
      if (t === 'add') { k = a; r = x + a; inv = 'Subtract ' + a + ' from both sides'; same = 'Add ' + a + ' to both sides'; solve = eq(X + ' = ' + r + ' − ' + a) + eq(X + ' = ' + x); wrongs = [r + a]; }
      else if (t === 'sub') { k = -a; r = x; x = r + a; inv = 'Add ' + a + ' to both sides'; same = 'Subtract ' + a + ' from both sides'; solve = eq(X + ' = ' + r + ' + ' + a) + eq(X + ' = ' + x); wrongs = [r - a]; }
      else if (t === 'mul') { a = R.i(2, 9); c = a; r = a * x; inv = 'Divide both sides by ' + a; same = 'Multiply both sides by ' + a; solve = eq(X + ' = ' + r + ' ÷ ' + a) + eq(X + ' = ' + x); wrongs = [r * a, r - a]; }
      else { a = R.i(2, 9); x = a * R.i(2, 9); c = 1 / a; r = x / a; inv = 'Multiply both sides by ' + a; same = 'Divide both sides by ' + a; solve = eq(X + ' = ' + r + ' × ' + a) + eq(X + ' = ' + x); wrongs = [r / a, r + a]; }
      lhs = left(c, k);
      var undoes = { add: 'subtraction undoes adding ' + a, sub: 'addition undoes subtracting ' + a, mul: 'division undoes multiplying by ' + a, div: 'multiplication undoes dividing by ' + a }[t];
      var oneSide = inv.replace(' both sides', ' the left side only');
      return {
        q: 'Solve ' + lhs + ' = ' + r + '.', fig: { manip: { eqs: [{ c: c, k: k, r: r, X: x }], hide: true } },
        steps: [
          { kind: 'decide', key: 'os-inv1', type: 'mc', q: 'What gets ' + X + ' alone?', choices: [inv, same, oneSide], ans: 0,
            hint: 'Use the opposite of what is being done to ' + X + ', and keep the scale level.', why: 'Use the inverse: ' + undoes + '. Do it to both sides so they stay equal.' },
          { kind: 'do', type: 'num', final: 1, lab: X + ' =', q: 'So ' + X + ' = ?', ans: [x], hint: 'Do that to the number on the right side.', why: solve,
            trap: { v: wrongs.filter(function (w) { return !close(w, x); }), say: 'That does the same operation again instead of the inverse. Undo it.' } },
          { kind: 'decide', key: 'os-check', type: 'mc', q: 'How can you check your answer?', choices: ['Put it back into ' + lhs + ' = ' + r + ' and see if it is true', 'Solve it again the same way', 'Make sure ' + X + ' is bigger than ' + r], ans: 0,
            hint: 'A solution makes the equation true.', why: 'Substitute: a solution makes both sides equal.' },
          { kind: 'do', type: 'num', q: 'Put ' + X + ' = ' + x + ' into the left side, ' + lhs + '. What does it equal?', ans: [r], hint: 'Replace ' + X + ' with ' + x + '.', why: eq(lhs.replace(X, t === 'mul' ? '(' + x + ')' : String(x)) + ' = ' + r) + 'It matches the right side, so ' + X + ' = ' + x + ' ✓' }
        ],
        verify: function () { return close(c * x + k, r) && x === Math.round(x); }
      };
    }
    if (level === 2) {
      var dA = R.pick(DEC), bA = R.i(Math.ceil(dA) + 2, 20), xA = bA - dA;
      var f = R.pick(FR.slice(2)), p = f[0], q = f[1], xB = q * R.i(2, 10), nB = p * xB / q, fr = frac(p, q), rc = frac(q, p);
      return {
        q: 'Solve each equation.<br>Equation 1: ' + X + ' + ' + dA + ' = ' + bA + '&nbsp;&nbsp;&nbsp; Equation 2: ' + fr + X + ' = ' + nB,
        fig: { manip: { eqs: [{ c: 1, k: dA, r: bA, X: xA }, { c: p / q, k: 0, r: nB, X: xB }], hide: true } },
        steps: [
          { kind: 'decide', key: 'os-add', type: 'mc', q: 'Equation 1: ' + X + ' + ' + dA + ' = ' + bA + '. What do you do?', choices: ['Subtract ' + dA + ' from both sides', 'Add ' + dA + ' to both sides', 'Subtract ' + dA + ' from the left side only'], ans: 0,
            hint: 'What undoes adding ' + dA + '? And what keeps the scale level?', why: 'Subtraction undoes addition. Do it to both sides.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Equation 1: ' + X + ' =', q: X + ' = ' + bA + ' − ' + dA + ' = ?', ans: [xA], hint: 'Line up the decimal points when you subtract.', why: eq(X + ' + ' + dA + ' − ' + dA + ' = ' + bA + ' − ' + dA) + eq(X + ' = ' + num(xA)) + 'Check: ' + num(xA) + ' + ' + dA + ' = ' + bA + ' ✓',
            trap: { v: [bA + dA], say: 'That adds ' + dA + ' again. Undo + ' + dA + ' with − ' + dA + '.' } },
          { kind: 'decide', key: 'os-frac', type: 'mc', q: 'Equation 2: ' + fr + X + ' = ' + nB + '. What do you do?', choices: ['Multiply both sides by ' + rc, 'Multiply both sides by ' + fr, 'Subtract ' + fr + ' from both sides'], ans: 0,
            hint: X + ' is being multiplied by ' + fr + '. Which number times ' + fr + ' makes 1?', why: 'Multiply by the reciprocal, ' + rc + ', because ' + fr + ' × ' + rc + ' = 1.' },
          { kind: 'do', type: 'num', q: 'To multiply ' + nB + ' × ' + rc + ', first divide: ' + nB + ' ÷ ' + p + ' = ?', ans: [nB / p], hint: p === 1 ? 'Dividing by 1 changes nothing.' : p + ' × ? = ' + nB, why: eq(nB + ' ÷ ' + p + ' = ' + nB / p) },
          { kind: 'do', type: 'num', final: 1, lab: 'Equation 2: ' + X + ' =', q: 'Then multiply: ' + nB / p + ' × ' + q + ' = ?', ans: [xB], hint: q + ' groups of ' + nB / p + '.', why: eq(X + ' = ' + nB + ' × ' + rc) + eq(X + ' = ' + xB) + 'Check: ' + fr + ' × ' + xB + ' = ' + nB + ' ✓',
            trap: { v: [nB * p / q, nB - p / q].filter(function (w) { return !close(w, xB); }), say: 'That multiplies by ' + fr + ' (or subtracts it). Multiply by its reciprocal, ' + rc + '.' } }
        ],
        verify: function () { return close(xA + dA, bA) && close(p / q * xB, nB) && nB === Math.round(nB); }
      };
    }
    // level 3: a context; write the equation, then solve it
    var kind = R.pick(['frac', 'cost', 'spend', 'rise']), story, right, wrong1, wrong2, ans, why, unit, traps, label, hint;
    if (kind === 'frac') {
      var f3 = R.pick(FR.slice(2)), p3 = f3[0], q3 = f3[1], tot = q3 * R.i(3, 9), part = p3 * tot / q3, fr3 = frac(p3, q3), rc3 = frac(q3, p3);
      story = fr3 + ' of the students in a club signed up for a trip. That is <b>' + part + '</b> students. How many students are in the club? Let ' + X + ' be the number of students in the club.';
      right = fr3 + X + ' = ' + part; wrong1 = X + ' = ' + fr3 + ' × ' + part; wrong2 = X + ' + ' + fr3 + ' = ' + part; ans = tot; unit = 'students'; label = 'students in the club';
      why = eq(fr3 + X + ' = ' + part) + eq(X + ' = ' + part + ' × ' + rc3) + eq(X + ' = ' + tot); traps = [part * p3 / q3]; hint = 'Undo × ' + fr3 + ' by multiplying by its reciprocal.';
    } else if (kind === 'cost') {
      var cst = R.pick([0.25, 0.5, 0.75, 1.25, 1.5, 2.5]), n3 = R.i(4, 16), T = cst * n3;
      story = 'Pens cost <b>$' + cst.toFixed(2) + '</b> each. Mia spent <b>$' + T.toFixed(2) + '</b> on pens. How many pens did she buy? Let ' + X + ' be the number of pens.';
      right = num(cst) + X + ' = ' + num(T); wrong1 = X + ' + ' + num(cst) + ' = ' + num(T); wrong2 = frac(X, num(cst)) + ' = ' + num(T); ans = n3; unit = 'pens'; label = 'pens';
      why = eq(num(cst) + X + ' = ' + num(T)) + eq(X + ' = ' + num(T) + ' ÷ ' + num(cst)) + eq(X + ' = ' + n3); traps = [T * cst, T - cst]; hint = 'Undo × ' + num(cst) + ' by dividing both sides by ' + num(cst) + '.';
    } else if (kind === 'spend') {
      var sp = R.i(3, 15) + R.pick([0, 0.5, 0.25, 0.75]), lf = R.i(4, 30), st0 = sp + lf;
      story = 'Ben spent <b>$' + sp.toFixed(2) + '</b> on lunch and has <b>$' + lf.toFixed(2) + '</b> left. How much money did he have before lunch? Let ' + X + ' be that amount in dollars.';
      right = X + ' − ' + num(sp) + ' = ' + lf; wrong1 = X + ' + ' + num(sp) + ' = ' + lf; wrong2 = num(sp) + ' − ' + X + ' = ' + lf; ans = st0; unit = 'dollars'; label = 'dollars before lunch';
      why = eq(X + ' − ' + num(sp) + ' = ' + lf) + eq(X + ' = ' + lf + ' + ' + num(sp)) + eq(X + ' = ' + num(st0)); traps = [lf - sp]; hint = 'Undo − ' + num(sp) + ' by adding ' + num(sp) + ' to both sides.';
    } else {
      var rs = R.pick(DEC), end = R.i(Math.ceil(rs) + 3, 25), stt = end - rs;
      story = 'The temperature rose <b>' + rs + '°C</b> during the morning and reached <b>' + end + '°C</b>. What was the temperature at the start? Let ' + X + ' be the starting temperature.';
      right = X + ' + ' + rs + ' = ' + end; wrong1 = X + ' − ' + rs + ' = ' + end; wrong2 = X + ' = ' + end + ' + ' + rs; ans = stt; unit = '°C'; label = 'starting temperature';
      why = eq(X + ' + ' + rs + ' = ' + end) + eq(X + ' = ' + end + ' − ' + rs) + eq(X + ' = ' + num(stt)); traps = [end + rs]; hint = 'Undo + ' + rs + ' by subtracting ' + rs + ' from both sides.';
    }
    var order = R.f() < .5 ? [right, wrong1, wrong2] : [wrong1, right, wrong2];
    return {
      q: story,
      steps: [
        { kind: 'decide', key: 'os-write', type: 'mc', q: 'Which equation fits the story?', choices: order, ans: order.indexOf(right),
          hint: 'Read it as a sentence: what happens to ' + X + ', and what is it equal to?', why: 'The story says: ' + right + '.' },
        { kind: 'do', type: 'num', final: 1, lab: X + ' =', unit: unit === 'dollars' ? '' : unit, q: 'Solve ' + right + '. ' + X + ' = ?', ans: [ans], hint: hint, why: why,
          trap: { v: traps.filter(function (w) { return !close(w, ans); }), say: 'That does the same operation again (or uses the wrong number). Use the inverse on both sides.' } },
        { kind: 'decide', key: 'os-sense', type: 'mc', q: 'Does ' + num(ans) + ' make sense as the ' + label + '?', choices: ['Yes: it makes the equation and the story true', 'No: the answer should be smaller than every number in the story', 'You can\'t tell without a calculator'], ans: 0,
          hint: 'Put it back into the story and see if it works.', why: 'Substitute it into the equation: both sides match.' },
        { kind: 'do', type: 'num', q: 'Check: put ' + X + ' = ' + num(ans) + ' into the left side of ' + right + '. What does it equal?', ans: [kind === 'frac' ? part : kind === 'cost' ? T : kind === 'spend' ? lf : end], hint: 'Replace ' + X + ' with ' + num(ans) + '.', why: 'It matches the right side ✓' }
      ],
      verify: function () {
        if (kind === 'frac') return close(p3 / q3 * ans, part); if (kind === 'cost') return close(cst * ans, T);
        if (kind === 'spend') return close(ans - sp, lf); return close(ans + rs, end);
      }
    };
  }

  // each why is one block, so several lines of working stack in a column in the full solution
  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }
  SK['oa-one-step'] = {
    id: 'oa-one-step', area: 'OA', name: 'One-step equations', full: 'One-step equations',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'The scale is level. The bag holds some marbles, and every block is worth 1 marble. How many marbles are in the bag?',
      fig: { manip: { eqs: [{ c: 1, k: 3, r: 10, X: 7 }], controls: false } },
      choices: ['7', '13', '3'], ans: 0,
      after: '7. In your head you took 3 off <b>both</b> sides, so the scale stayed level. That is exactly how you solve an equation.'
    },
    notes: [
      { text: 'An equation is a balance: both sides have the same value. This scale shows ' + X + ' + 3 = 10. Choose −, type 3, and press <b>Left only</b>. What happens?',
        manip: { eqs: [{ c: 1, k: 3, r: 10, X: 7 }] }, blank: { type: 'choose', choices: ['The scale stays level', 'The scale tips: the two sides are no longer equal'], ans: 1, no: 'Taking 3 off one side only makes that side lighter.' },
        keep: 'An equation is a balance. Change one side only and it tips.' },
      { text: 'Press Undo, then subtract 3 from <b>both</b> sides until ' + X + ' is alone on a level scale.',
        manip: { eqs: [{ c: 1, k: 3, r: 10, X: 7 }] }, blank: { type: 'manip', check: function (s) { return s.solved; }, ans: 'x = 7', fill: function (m) { m.set({ c: 1, k: 0, r: 7 }); }, no: 'Choose −, type 3, and press Both sides.' },
        keep: 'Do the same thing to <b>both</b> sides: ' + X + ' + 3 = 10 becomes ' + X + ' = 7.' },
      { text: 'Inverse operations undo each other: subtraction undoes addition, and addition undoes subtraction. To solve ' + X + ' − 5 = 8, add 5 to both sides.', blank: { type: 'type', text: 'x = {{0}}', ans: [13], no: '8 + 5.' },
        keep: 'Undo − 5 with + 5: ' + X + ' − 5 = 8 gives ' + X + ' = {{0}}.' },
      { text: 'Division undoes multiplication. 4' + X + ' = 28 means 4 times ' + X + ', so divide both sides by 4.', blank: { type: 'type', text: 'x = {{0}}', ans: [7], no: '28 ÷ 4.' },
        keep: 'Undo × 4 with ÷ 4: 4' + X + ' = 28 gives ' + X + ' = {{0}}.' },
      { text: 'Ravi solves ' + X + ' + 6 = 15 by adding 6 to both sides and gets ' + X + ' = 21. What went wrong?', blank: { type: 'choose', choices: ['Nothing: he did the same to both sides', 'He did the same operation instead of the inverse: subtract 6, so ' + X + ' = 9'], ans: 1, no: 'Adding 6 again does not undo + 6. Check: 21 + 6 is not 15.' },
        keep: 'Trap: use the <b>inverse</b>. Undo + 6 with − 6, not + 6.' },
      { text: 'To undo multiplying by a fraction, multiply by its reciprocal: flip it, so the two make 1. Which is the reciprocal of ' + frac(3, 4) + '?', blank: { type: 'choose', choices: [frac(4, 3), frac(3, 4), '−' + frac(3, 4)], ans: 0, no: 'Flip the fraction: ' + frac(3, 4) + ' × ' + frac(4, 3) + ' = 1.' },
        keep: 'The reciprocal of ' + frac(3, 4) + ' is ' + frac(4, 3) + ', because ' + frac(3, 4) + ' × ' + frac(4, 3) + ' = 1.' },
      { text: 'Solve ' + frac(3, 4) + X + ' = 18 by multiplying both sides by ' + frac(4, 3) + ' (18 ÷ 3, then × 4).', blank: { type: 'type', text: 'x = {{0}}', ans: [24], no: '18 ÷ 3 is 6, and 6 × 4 is 24. Multiplying by 3/4 instead gives 13.5, which is the trap.' },
        keep: frac(3, 4) + X + ' = 18: multiply by ' + frac(4, 3) + ', so ' + X + ' = {{0}}. Trap: don\'t multiply by ' + frac(3, 4) + '.' },
      { text: 'Always check by putting your answer back in. Is ' + frac(3, 4) + ' × 24 really 18?', blank: { type: 'type', text: frac(3, 4) + ' × 24 is {{0}}', ans: [18], no: '24 ÷ 4 is 6, and 6 × 3 is 18.' },
        keep: 'Check: ' + frac(3, 4) + ' × 24 is {{0}}, so ' + X + ' = 24 is right.' }
    ],
    example: {
      q: 'Solve ' + frac(2, 5) + X + ' = 12.',
      fig: { manip: { eqs: [{ c: 0.4, k: 0, r: 12, X: 30 }], hide: true } },
      steps: [
        { type: 'mc', q: 'What do you do to both sides?', choices: ['Multiply by ' + frac(5, 2), 'Multiply by ' + frac(2, 5), 'Subtract ' + frac(2, 5)], ans: 0 },
        { type: 'num', q: '12 × ' + frac(5, 2) + ': first 12 ÷ 2 = ?', ans: [6] },
        { type: 'num', q: 'Then 6 × 5 = ?', ans: [30] },
        { type: 'num', q: 'Check: ' + frac(2, 5) + ' × 30 = ?', ans: [12] }
      ],
      whys: ['The reciprocal of ' + frac(2, 5) + ' is ' + frac(5, 2) + ', and ' + frac(2, 5) + ' × ' + frac(5, 2) + ' = 1, which leaves ' + X + ' alone.',
        '<div class="eqln">12 ÷ 2 = 6</div>', '<div class="eqln">' + X + ' = 12 × ' + frac(5, 2) + '</div><div class="eqln">' + X + ' = 30</div>', '<div class="eqln">' + frac(2, 5) + ' × 30 = 12</div>It matches the right side ✓']
    },
    summaryTitle: 'One-step equations'
  };
})();
