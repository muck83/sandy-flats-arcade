/* Skill: Integer exponents (oa-exponents).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a repeated-multiplication tile
   manipulative, guided practice in decide / do steps, then On your own. Problems are generated fresh each time; every
   answer is computed with the exponent rules and then checked a second way (by multiplying the factors out). */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  function sg(n) { return (n < 0 ? '−' : '') + Math.abs(n); }
  function base(b) { return b < 0 ? '(' + sg(b) + ')' : String(b); }
  function pw(b, e) { return base(b) + '<sup>' + sg(e) + '</sup>'; }
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function times(b, n) { var a = []; for (var i = 0; i < n; i++) a.push(base(b)); return a.join(' × '); }
  // the value of b^e by multiplying factors one at a time (the independent check), and how to write it
  function mult(b, e) { var v = 1, i; for (i = 0; i < Math.abs(e); i++) v *= b; return e < 0 ? 1 / v : v; }
  function val(b, e) { return e < 0 ? frac(1, sg(mult(b, -e))) : sg(mult(b, e)); }

  /* ---------------- the manipulative: factor tiles ----------------
     cfg: { op: 'one' (b^m), 'mul' (b^m × b^n), 'div' (b^m ÷ b^n), 'pow' ((b^m)^n), b, m, n, edit (buttons to change),
            hideVal (no values in the readout, for problems), still, noRead } */
  function css() {
    if (document.getElementById('sk-oa-exponents')) return;
    var s = document.createElement('style'); s.id = 'sk-oa-exponents';
    s.textContent = [
      '.ex-manip{margin:10px 0;max-width:640px}',
      '.ex-pad{background:var(--paper);color:var(--paperink);border-radius:12px;padding:14px 14px 16px}',
      '.ex-expr{font-family:"STIX Two Text","Cambria Math","Times New Roman",serif;font-size:30px;text-align:center;margin-bottom:8px}',
      '.ex-expr sup{font-size:.6em}',
      '.ex-row{display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:4px 2px}',
      '.ex-t{display:inline-flex;flex-direction:column;align-items:center;gap:3px}',
      '.ex-tile{min-width:40px;height:40px;padding:0 4px;box-sizing:border-box;border-radius:8px;display:flex;align-items:center;justify-content:center;font:600 19px "STIX Two Text",serif;color:#10213A;background:#9CC8F2;border:2px solid #1F5FA8}',
      '.ex-tile.o{background:#F6C08E;border-color:#B25E14;color:#3A1D05}',
      '.ex-tile.x{opacity:.4;text-decoration:line-through;text-decoration-thickness:2px}',
      '.ex-x{font:600 18px "STIX Two Text",serif;align-self:center;padding:0 2px;height:40px;display:flex;align-items:center}',
      '.ex-run{font:600 12px var(--mono);color:#5A4A10}',
      '.ex-grp{display:inline-flex;align-items:center;gap:2px;border:2px dashed #8E5BD6;border-radius:10px;padding:4px 5px}',
      '.ex-frac{display:flex;flex-direction:column;align-items:center;gap:6px}',
      '.ex-bar{align-self:stretch;height:2px;background:#1B1A22}',
      '.ex-one{font:600 24px "STIX Two Text",serif;padding:6px 0}',
      '.ex-note{font-size:14px;color:#4A4458;text-align:center;margin-top:6px}',
      '.ex-ctl{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:8px;align-items:center}',
      '.ex-ctl .ex-g{display:flex;align-items:center;gap:4px;font-size:15px}',
      '.ex-ctl b{min-width:2.2em;text-align:center;font-family:var(--mono)}',
      '.ex-read{font-size:15px;margin-top:6px;min-height:1.4em}',
      '.ex-read .frac{font-size:.95em}'
    ].join('\n');
    document.head.appendChild(s);
  }
  function manip(cfg) {
    cfg = cfg || {}; css();
    var node = document.createElement('div'); node.className = 'ex-manip';
    if (cfg.still) { node.style.display = 'none'; return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } }; }   // a free tool: nothing to show On your own
    var st = { op: cfg.op || 'one', b: cfg.b == null ? 2 : cfg.b, m: cfg.m == null ? 3 : cfg.m, n: cfg.n == null ? 2 : cfg.n }, locked = false, cancel = !!cfg.cancel;
    var BASES = cfg.bases || [2, 3, 4, 5, 10, -2, -3];
    var pad = document.createElement('div'); pad.className = 'ex-pad';
    var read = document.createElement('div'); read.className = 'ex-read'; read.setAttribute('aria-live', 'polite');
    var ctl = document.createElement('div'); ctl.className = 'ex-ctl';
    node.appendChild(pad); node.appendChild(read); node.appendChild(ctl);
    function lim() {
      var lo = st.op === 'pow' ? 1 : st.op === 'one' ? -4 : st.op === 'mul' ? -6 : 0, hi = st.op === 'pow' ? 4 : 8;
      st.m = Math.max(st.op === 'one' ? -4 : st.op === 'pow' ? 1 : 0, Math.min(hi, st.m)); st.n = Math.max(lo, Math.min(st.op === 'pow' ? 3 : hi, st.n));
    }
    function tile(cls, run) { return '<span class="ex-t"><span class="ex-tile ' + cls + '">' + base(st.b) + '</span>' + (run != null && !cfg.hideVal ? '<span class="ex-run">' + run + '</span>' : '') + '</span>'; }
    function strip(list) {   // list of {cls, x(crossed)} → tiles joined by ×
      return list.map(function (t) { return tile(t.cls + (t.x ? ' x' : ''), t.run); }).join('<span class="ex-x">×</span>');
    }
    function result() { return st.op === 'one' ? st.m : st.op === 'mul' ? st.m + st.n : st.op === 'div' ? st.m - st.n : st.m * st.n; }
    function draw() {
      lim();
      var b = st.b, m = st.m, n = st.n, ex, body = '', note = '', r = result(), i;
      if (st.op === 'one') ex = pw(b, m); else if (st.op === 'mul') ex = pw(b, m) + ' × ' + pw(b, n); else if (st.op === 'div') ex = pw(b, m) + ' ÷ ' + pw(b, n); else ex = '(' + pw(b, m) + ')<sup>' + n + '</sup>';
      if (st.op === 'pow') {
        var gs = []; for (i = 0; i < n; i++) { var one = []; for (var j = 0; j < m; j++) one.push({ cls: i % 2 ? 'o' : '' }); gs.push('<span class="ex-grp">' + strip(one) + '</span>'); }
        body = '<div class="ex-row">' + gs.join('<span class="ex-x">×</span>') + '</div>';
        note = n + ' groups of ' + m + ' factors: ' + (m * n) + ' factors of ' + base(b) + ' in all.';
      } else {
        // top and bottom tiles: positive counts on top, negative counts underneath (as 1 over ...)
        var top = [], bot = [];
        var add = function (cnt, cls, inv) { for (var k = 0; k < Math.abs(cnt); k++) ((cnt > 0) !== !!inv ? top : bot).push({ cls: cls }); };
        add(m, '', false); if (st.op !== 'one') add(n, 'o', st.op === 'div');
        var pairs = Math.min(top.length, bot.length);
        if (cancel) { for (i = 0; i < pairs; i++) { top[i].x = 1; bot[i].x = 1; } }
        if (st.op === 'one' && m > 0) { var run = 1; top.forEach(function (t) { run *= b; t.run = sg(run); }); }
        var topH = top.length ? '<div class="ex-row">' + strip(top) + '</div>' : '<div class="ex-one">1</div>';
        body = bot.length ? '<div class="ex-frac">' + topH + '<div class="ex-bar"></div><div class="ex-row">' + strip(bot) + '</div></div>' : topH;
        if (st.op === 'one') note = m > 0 ? m + ' factor' + (m > 1 ? 's' : '') + ' of ' + base(b) + ' multiplied.' : m === 0 ? 'No factors of ' + base(b) + ' at all: the product is just 1.' : 'A negative exponent puts the ' + (-m) + ' factor' + (m < -1 ? 's' : '') + ' under the fraction bar.';
        else note = (bot.length ? top.length + ' on top, ' + bot.length + ' underneath.' : top.length + ' factors of ' + base(b) + ' in all.') + (pairs ? (cancel ? ' ' + pairs + ' matching pair' + (pairs > 1 ? 's' : '') + ' cancel (each pair makes 1).' : ' Matching tiles above and below can cancel.') : '');
      }
      pad.innerHTML = '<div class="ex-expr">' + ex + '</div>' + body + '<div class="ex-note">' + note + '</div>';
      pad.setAttribute('aria-label', strip0(ex) + '. ' + note);
      if (cfg.noRead) read.innerHTML = '';
      else if (cfg.hideVal) read.innerHTML = ex + (st.op === 'one' ? ' as factors: ' + (m > 0 ? times(b, m) : m === 0 ? 'none' : '1 over ' + times(b, -m)) : '');
      else read.innerHTML = ex + (st.op !== 'one' ? ' → ' + pw(b, r) : '') + (st.op === 'one' && m > 1 ? ' → ' + times(b, m) : '') + ' → value ' + val(b, r);
      drawCtl();
    }
    function strip0(h) { return String(h).replace(/<sup>/g, ' to the power ').replace(/<[^>]+>/g, ''); }
    function drawCtl() {
      ctl.innerHTML = ''; if (locked || !cfg.edit) { if (st.op !== 'one' && st.op !== 'pow' && !locked) addCancel(); return; }
      var grp = function (label, get, step) {
        var g = document.createElement('span'); g.className = 'ex-g'; g.appendChild(document.createTextNode(label + ' '));
        var minus = document.createElement('button'), plus = document.createElement('button'), out = document.createElement('b');
        [minus, plus].forEach(function (x) { x.type = 'button'; x.className = 'btn small'; });
        minus.textContent = '−'; plus.textContent = '+'; minus.setAttribute('aria-label', label + ' down'); plus.setAttribute('aria-label', label + ' up');
        out.innerHTML = get(); minus.onclick = function () { step(-1); draw(); focusBack(label + ' down'); }; plus.onclick = function () { step(1); draw(); focusBack(label + ' up'); };
        g.appendChild(minus); g.appendChild(out); g.appendChild(plus); ctl.appendChild(g);
      };
      grp('Base', function () { return base(st.b); }, function (d) { var i = BASES.indexOf(st.b); st.b = BASES[(i + d + BASES.length) % BASES.length]; });
      grp(st.op === 'one' ? 'Exponent' : 'First exponent', function () { return sg(st.m); }, function (d) { st.m += d; });
      if (st.op !== 'one') grp(st.op === 'pow' ? 'Outer exponent' : 'Second exponent', function () { return sg(st.n); }, function (d) { st.n += d; });
      if (st.op !== 'one' && st.op !== 'pow') addCancel();
    }
    function addCancel() { var c = document.createElement('button'); c.type = 'button'; c.className = 'btn small'; c.textContent = cancel ? '↺ Uncancel pairs' : '✂ Cancel matching pairs'; c.onclick = function () { cancel = !cancel; draw(); var cc = ctl.querySelector('button:last-child'); if (cc) cc.focus(); }; ctl.appendChild(c); }
    function focusBack(label) { var b = ctl.querySelector('[aria-label="' + label + '"]'); if (b) b.focus(); }
    draw();
    return { node: node, get: function () { return { op: st.op, b: st.b, m: st.m, n: st.n, result: result() }; },
      set: function (o) { if (locked) return; for (var k in o) st[k] = o[k]; draw(); }, lock: function () { locked = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): b^m × b^n with whole-number exponents. level 2 (Developed): b^m × b^−n, and (c^p)^q ÷ c^r.
     level 3 (Deep, stretch): (−a)^m × (−a)^n ÷ (−a)^k + c^0. */
  var TOOL = function (b) { return { manip: { op: 'mul', b: b, m: 1, n: 1, edit: true, hideVal: true } }; };
  function gen(level, R) {
    var en = E(), eq = en.eq;
    if (level === 1) {
      var b = R.pick([2, 2, 3, 3, 5, 10]), cap = { 2: 9, 3: 6, 5: 4, 10: 4 }[b], ee = R.i(3, cap), m = R.i(1, ee - 1), n = ee - m, v = mult(b, ee);
      return {
        q: 'Simplify ' + pw(b, m) + ' × ' + pw(b, n) + '. Write it as one power, then find its value.', fig: TOOL(b),
        steps: [
          { kind: 'decide', key: 'ex-prod', type: 'mc', q: 'Same base, multiplied. What do you do with the exponents?', choices: ['Add them: ' + m + ' + ' + n, 'Multiply them: ' + m + ' × ' + n, 'Multiply the bases too: ' + (b * b) + ' to a power'], ans: 0,
            hint: 'Write out the factors: ' + times(b, m) + ' and then ' + times(b, n) + '. How many factors of ' + b + ' is that?', why: eq(pw(b, m) + ' × ' + pw(b, n) + ' = ' + b + '<sup>' + m + ' + ' + n + '</sup>') + 'Joining the factors adds the exponents. The base stays ' + b + '.' },
          { kind: 'do', type: 'num', final: 1, lab: 'As one power, the exponent is', q: pw(b, m) + ' × ' + pw(b, n) + ' = ' + b + ' to what power?', ans: [ee], hint: 'Count all the factors of ' + b + '.', why: eq(pw(b, m) + ' × ' + pw(b, n) + ' = ' + pw(b, ee)),
            trap: { v: [m * n].filter(function (x) { return x !== ee; }), say: 'That multiplies the exponents. For a product of powers, add them.' } },
          { kind: 'decide', key: 'ex-value', type: 'mc', q: 'How do you find the value of ' + pw(b, ee) + '?', choices: ['Multiply ' + ee + ' factors of ' + b, 'Multiply ' + b + ' × ' + ee, 'Add ' + b + ' to itself ' + ee + ' times'], ans: 0,
            hint: 'An exponent counts factors, not how many to add.', why: eq(pw(b, ee) + ' = ' + times(b, ee)) },
          { kind: 'do', type: 'num', final: 1, lab: 'Value =', q: pw(b, ee) + ' = ?', ans: [v], hint: 'Multiply one factor at a time and keep a running product.', why: eq(pw(b, ee) + ' = ' + sg(v)),
            trap: { v: [b * ee, mult(b, m * n)].filter(function (x) { return x !== v; }), say: 'Check: ' + pw(b, ee) + ' is ' + ee + ' factors of ' + b + ' multiplied (not ' + b + ' × ' + ee + ', and add the exponents, don\'t multiply them).' } }
        ],
        verify: function () { return mult(b, m) * mult(b, n) === v && Math.pow(b, m + n) === v; }
      };
    }
    if (level === 2) {
      var bk = R.pick([[2, 1], [2, 2], [2, 3], [2, 4], [4, 1], [4, 2], [5, 1], [5, 2], [10, 1], [10, 2], [10, 3]]), B = bk[0], K = bk[1];
      var M = R.i(2, 6), Nn = M + K, v1 = 1 / mult(B, K);
      var c = R.pick([2, 3, 5]), p = R.i(2, 4), q = R.i(2, 3), pq = p * q, maxE = { 2: 3, 3: 3, 5: 2 }[c], e2 = R.i(0, maxE), r = pq - e2, v2 = mult(c, e2);
      return {
        q: 'Simplify each one and find its value.<br>Part 1: ' + pw(B, M) + ' × ' + pw(B, -Nn) + '&nbsp;&nbsp;&nbsp; Part 2: ' + frac('(' + pw(c, p) + ')<sup>' + q + '</sup>', pw(c, r)), fig: TOOL(B),
        steps: [
          { kind: 'decide', key: 'ex-prod', type: 'mc', q: 'Part 1: ' + pw(B, M) + ' × ' + pw(B, -Nn) + ': same base, multiplied. What do you do with the exponents?', choices: ['Add them: ' + M + ' + (−' + Nn + ')', 'Multiply them: ' + M + ' × (−' + Nn + ')', 'Subtract them: ' + M + ' − (−' + Nn + ')'], ans: 0,
            hint: 'A product of powers with the same base joins the factors. The negative ones sit under a fraction bar and cancel some of the top ones.', why: 'Product of powers: add the exponents.' },
          { kind: 'do', type: 'num', q: M + ' + (−' + Nn + ') = ?', ans: [-K], hint: 'Adding a negative is like subtracting.', why: eq(pw(B, M) + ' × ' + pw(B, -Nn) + ' = ' + pw(B, -K)),
            trap: { v: [-M * Nn, M + Nn], say: 'Add the exponents, and keep the sign: ' + M + ' + (−' + Nn + ').' } },
          { kind: 'decide', key: 'ex-neg', type: 'mc', q: 'What does ' + pw(B, -K) + ' mean?', choices: ['1 over ' + pw(B, K) + ': ' + frac(1, pw(B, K)), 'A negative number: −' + pw(B, K), B + ' × (−' + K + ')'], ans: 0,
            hint: 'A negative exponent says where the factors go, not that the answer is negative.', why: eq(pw(B, -K) + ' = ' + frac(1, pw(B, K))) + 'The factors move under the fraction bar.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Part 1 value =', q: pw(B, -K) + ' as a number (you can type a fraction like 1/8) = ?', ans: [v1], hint: 'Work out ' + pw(B, K) + ' and put it under 1.', why: eq(frac(1, pw(B, K)) + ' = ' + frac(1, mult(B, K))),
            trap: { v: [-mult(B, K), mult(B, K), -B * K], say: 'A negative exponent makes a fraction, not a negative number: ' + pw(B, -K) + ' is 1 over ' + pw(B, K) + '.' } },
          { kind: 'decide', key: 'ex-pow', type: 'mc', q: 'Part 2: first the top, (' + pw(c, p) + ')<sup>' + q + '</sup>. What do you do with the exponents?', choices: ['Multiply them: ' + p + ' × ' + q, 'Add them: ' + p + ' + ' + q, 'Raise ' + p + ' to the power ' + q], ans: 0,
            hint: '(' + pw(c, p) + ')<sup>' + q + '</sup> is ' + q + ' groups of ' + pw(c, p) + '. How many factors of ' + c + ' in all?', why: 'Power of a power: ' + q + ' groups of ' + p + ' factors, so multiply.' },
          { kind: 'do', type: 'num', q: p + ' × ' + q + ' = ?', ans: [pq], hint: q + ' groups of ' + p + '.', why: eq('(' + pw(c, p) + ')<sup>' + q + '</sup> = ' + pw(c, pq)), trap: { v: [p + q], say: 'That adds. A power of a power multiplies the exponents.' } },
          { kind: 'decide', key: 'ex-quot', type: 'mc', q: 'Now ' + frac(pw(c, pq), pw(c, r)) + '. What do you do with the exponents?', choices: ['Subtract: ' + pq + ' − ' + r, 'Divide: ' + pq + ' ÷ ' + r, 'Add: ' + pq + ' + ' + r], ans: 0,
            hint: 'Dividing cancels matching factors on the top and bottom.', why: 'Quotient of powers: subtract the exponents (each matching pair cancels to 1).' },
          { kind: 'do', type: 'num', q: pq + ' − ' + r + ' = ?', ans: [e2], hint: 'How many factors are left after the pairs cancel?', why: eq(frac(pw(c, pq), pw(c, r)) + ' = ' + pw(c, e2)) },
          { kind: 'do', type: 'num', final: 1, lab: 'Part 2 value =', q: pw(c, e2) + ' = ?', ans: [v2], hint: e2 === 0 ? 'Every factor cancelled. What is left when everything cancels?' : 'Multiply ' + e2 + ' factor' + (e2 > 1 ? 's' : '') + ' of ' + c + '.', why: eq(pw(c, e2) + ' = ' + v2) + (e2 === 0 ? 'Any nonzero number to the power 0 is 1.' : ''),
            trap: { v: e2 === 0 ? [0] : [c * e2].filter(function (x) { return x !== v2; }), say: e2 === 0 ? 'Not 0: when every factor cancels, 1 is left, so ' + pw(c, 0) + ' is 1.' : pw(c, e2) + ' means ' + e2 + ' factors of ' + c + ' multiplied, not ' + c + ' × ' + e2 + '.' } }
        ],
        verify: function () { return Math.abs(mult(B, M) * mult(B, -Nn) - v1) < 1e-12 && mult(mult(c, p), q) / mult(c, r) === v2 && Math.pow(c, pq - r) === v2; }
      };
    }
    // level 3: negative base and a zero exponent
    var a = R.pick([2, 2, 3]), ng = -a, m3, n3, k3, e3, tries = 0, maxE3 = a === 2 ? 5 : 4;
    do { m3 = R.i(2, 6); n3 = R.i(1, 5); e3 = R.i(1, maxE3); k3 = m3 + n3 - e3; tries++; } while ((k3 < 1 || k3 === m3 || k3 === n3) && tries < 50);
    if (k3 < 1) { m3 = 4; n3 = 2; e3 = 3; k3 = 3; }
    var v3 = mult(ng, e3), cz = R.i(4, 9), ans3 = v3 + 1, odd = e3 % 2 === 1;
    return {
      q: 'Evaluate ' + pw(ng, m3) + ' × ' + pw(ng, n3) + ' ÷ ' + pw(ng, k3) + ' + ' + pw(cz, 0) + '.', fig: TOOL(ng),
      steps: [
        { kind: 'decide', key: 'ex-same', type: 'mc', q: 'The three powers share the base ' + base(ng) + '. How do you combine them?', choices: ['Add the two multiplied exponents, subtract the divided one: ' + m3 + ' + ' + n3 + ' − ' + k3, 'Add all three: ' + m3 + ' + ' + n3 + ' + ' + k3, 'Multiply the first two: ' + m3 + ' × ' + n3 + ', then subtract ' + k3], ans: 0,
          hint: '× joins factors (add). ÷ cancels factors (subtract).', why: 'Multiplying adds exponents; dividing subtracts them.' },
        { kind: 'do', type: 'num', q: m3 + ' + ' + n3 + ' − ' + k3 + ' = ?', ans: [e3], hint: 'Left to right.', why: eq(pw(ng, m3) + ' × ' + pw(ng, n3) + ' ÷ ' + pw(ng, k3) + ' = ' + pw(ng, e3)), trap: { v: [m3 + n3 + k3, m3 * n3 - k3].filter(function (x) { return x !== e3; }), say: 'Multiplying adds exponents and dividing subtracts them. Don\'t multiply exponents for a product.' } },
        { kind: 'decide', key: 'ex-sign', type: 'mc', q: 'Is ' + pw(ng, e3) + ' positive or negative?', choices: ['Positive: an even number of negative factors', 'Negative: an odd number of negative factors', 'Always negative, because the base is negative'], ans: odd ? 1 : 0,
          hint: 'Each pair of negative factors makes a positive. Is there one left over?', why: e3 + ' negative factors: ' + (odd ? 'odd, so the result is negative.' : 'even, so the result is positive.') },
        { kind: 'do', type: 'num', q: pw(ng, e3) + ' = ?', ans: [v3], hint: 'Multiply ' + e3 + ' factors of ' + base(ng) + ', watching the sign.', why: eq(pw(ng, e3) + ' = ' + times(ng, e3)) + eq(times(ng, e3) + ' = ' + sg(v3)),
          trap: { v: [-v3, ng * e3], say: 'Count the negative factors for the sign, and multiply ' + e3 + ' factors (not ' + base(ng) + ' × ' + e3 + ').' } },
        { kind: 'decide', key: 'ex-zero', type: 'mc', q: 'What is ' + pw(cz, 0) + '?', choices: ['1: any nonzero number to the power 0 is 1', '0: there are no factors', cz + ': the base stays the same'], ans: 0,
          hint: 'Think of ' + pw(cz, 2) + ' ÷ ' + pw(cz, 2) + ': every factor cancels. What is left?', why: eq(pw(cz, 0) + ' = 1') + 'It is ' + pw(cz, 2) + ' ÷ ' + pw(cz, 2) + ', and a number divided by itself is 1.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Value =', q: sg(v3) + ' + 1 = ?', ans: [ans3], hint: 'Add 1.', why: eq((v3 < 0 ? '(' + sg(v3) + ')' : sg(v3)) + ' + 1 = ' + sg(ans3)),
          trap: { v: [v3, -v3 + 1, cz + v3].filter(function (x) { return x !== ans3; }), say: 'Check the zero exponent (' + pw(cz, 0) + ' is 1, not 0) and the sign of ' + pw(ng, e3) + '.' } }
      ],
      verify: function () { return mult(ng, m3) * mult(ng, n3) / mult(ng, k3) + Math.pow(cz, 0) === ans3 && Math.pow(ng, e3) + 1 === ans3; }
    };
  }

  // each why is one block, so several lines of working stack in a column in the full solution
  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }
  SK['oa-exponents'] = {
    id: 'oa-exponents', area: 'OA', name: 'Integer exponents', full: 'Integer exponents',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'Which is bigger: <b>2<sup>10</sup></b> or <b>10<sup>2</sup></b>?',
      choices: ['2<sup>10</sup>', '10<sup>2</sup>', 'They are the same: both use a 2 and a 10'], ans: 0,
      after: '2<sup>10</sup> is ten 2s multiplied: 1024. 10<sup>2</sup> is only 10 × 10, which is 100. The exponent counts <b>factors</b>, so it changes everything. Here is how exponents work, and the rules that save you writing out factors.'
    },
    notes: [
      { text: 'An exponent counts how many times the base is used as a factor. Build 2<sup>5</sup>: set the base to 2 and the exponent to 5.',
        manip: { op: 'one', b: 3, m: 2, edit: true }, blank: { type: 'manip', check: function (s) { return s.b === 2 && s.m === 5; }, ans: '2 to the power 5', fill: function (m) { m.set({ b: 2, m: 5 }); }, no: 'Use the Base buttons until it shows 2, and the Exponent buttons until it shows 5.' },
        keep: '2<sup>5</sup> means 2 × 2 × 2 × 2 × 2: five factors of 2.' },
      { text: 'Watch the running product under the tiles. Now find 3<sup>4</sup>.', blank: { type: 'type', text: '3 × 3 × 3 × 3 is {{0}}', ans: [81], no: '3, then 9, then 27, then 81.' },
        keep: '3<sup>4</sup> = 3 × 3 × 3 × 3, which is {{0}}. Not 3 × 4.' },
      { text: 'Multiplying powers of the same base joins the two strips of tiles. Look at 2<sup>3</sup> × 2<sup>2</sup>.',
        manip: { op: 'mul', b: 2, m: 3, n: 2, edit: true }, blank: { type: 'type', text: '2³ × 2² is a product of {{0}} factors of 2', ans: [5], no: 'Count the blue tiles and the orange tiles together.' },
        keep: '<div class="eqbox"><i class="mv">a</i><sup><i class="mv">m</i></sup> × <i class="mv">a</i><sup><i class="mv">n</i></sup> = <i class="mv">a</i><sup><i class="mv">m</i> + <i class="mv">n</i></sup></div> Same base, multiply: <b>add</b> the exponents (2<sup>3</sup> × 2<sup>2</sup> has {{0}} factors).' },
      { text: 'Lena writes 3<sup>4</sup> × 3<sup>2</sup> = 3<sup>8</sup>. Is she right?', blank: { type: 'choose', choices: ['Yes: 4 × 2 is 8', 'No: the strips join, so add the exponents. It is 3<sup>6</sup>'], ans: 1, no: 'Four factors of 3, then two more: six factors in all.' },
        keep: 'Trap: for a product, don\'t multiply the exponents. 3<sup>4</sup> × 3<sup>2</sup> = 3<sup>6</sup>.' },
      { text: '(2<sup>3</sup>)<sup>2</sup> means 2<sup>3</sup> used twice as a factor: two groups of three tiles.',
        manip: { op: 'pow', b: 2, m: 3, n: 2, edit: true }, blank: { type: 'type', text: '(2³)² has {{0}} factors of 2', ans: [6], no: 'Two groups of three tiles.' },
        keep: '<div class="eqbox">(<i class="mv">a</i><sup><i class="mv">m</i></sup>)<sup><i class="mv">n</i></sup> = <i class="mv">a</i><sup><i class="mv">mn</i></sup></div> Power of a power: <b>multiply</b> the exponents ({{0}} factors).' },
      { text: 'Dividing cancels matching tiles on the top and the bottom. Press ✂ to cancel the pairs in 2<sup>5</sup> ÷ 2<sup>3</sup>.',
        manip: { op: 'div', b: 2, m: 5, n: 3 }, blank: { type: 'type', text: '2⁵ ÷ 2³ leaves {{0}} factors of 2', ans: [2], no: 'Three pairs cancel, so 5 − 3 factors are left.' },
        keep: '<div class="eqbox"><i class="mv">a</i><sup><i class="mv">m</i></sup> ÷ <i class="mv">a</i><sup><i class="mv">n</i></sup> = <i class="mv">a</i><sup><i class="mv">m</i> − <i class="mv">n</i></sup></div> Same base, divide: <b>subtract</b> ({{0}} factors left).' },
      { text: 'In 2<sup>3</sup> ÷ 2<sup>3</sup> every tile cancels, and a number divided by itself is 1. So what is 2<sup>0</sup>?', blank: { type: 'choose', choices: ['0', '1', '2'], ans: 1, no: 'Everything cancels, leaving 1, not 0.' },
        keep: 'Zero exponent: 2<sup>0</sup> = 1 (any nonzero base). Trap: it is not 0.' },
      { text: 'A negative exponent puts the factors under a fraction bar: 3<sup>−2</sup> means ' + frac(1, '3 × 3') + '. True or false: 3<sup>−2</sup> = −9.', blank: { type: 'choose', choices: ['True', 'False: 3<sup>−2</sup> = ' + frac(1, 9)], ans: 1, no: 'A negative exponent makes a fraction, not a negative number.' },
        keep: 'Negative exponent: 3<sup>−2</sup> = ' + frac(1, '3<sup>2</sup>') + ', which is ' + frac(1, 9) + '. Trap: it is not −9.' }
    ],
    example: {
      q: 'Simplify 5<sup>3</sup> × 5<sup>−5</sup> and find its value.',
      fig: { manip: { op: 'mul', b: 5, m: 3, n: -5 } },
      steps: [
        { type: 'mc', q: 'Same base, multiplied. What happens to the exponents?', choices: ['Add them: 3 + (−5)', 'Multiply them: 3 × (−5)', 'Subtract them: 3 − (−5)'], ans: 0 },
        { type: 'num', q: '3 + (−5) = ?', ans: [-2] },
        { type: 'mc', q: 'What does 5<sup>−2</sup> mean?', choices: ['1 over 5<sup>2</sup>', '−25', '5 × (−2)'], ans: 0 },
        { type: 'num', q: '5<sup>2</sup> = ?', ans: [25] },
        { type: 'num', q: 'So 5<sup>−2</sup> as a number (type a fraction like 1/4) = ?', ans: [1 / 25] }
      ],
      whys: ['Product of powers: add the exponents. On the tiles, 3 on top cancel 3 of the 5 underneath.', '<div class="eqln">5<sup>3</sup> × 5<sup>−5</sup> = 5<sup>−2</sup></div>',
        '<div class="eqln">5<sup>−2</sup> = ' + frac(1, '5<sup>2</sup>') + '</div>The two leftover factors are under the bar.', '<div class="eqln">5<sup>2</sup> = 25</div>', '<div class="eqln">5<sup>−2</sup> = ' + frac(1, 25) + '</div>']
    },
    summaryTitle: 'Integer exponents'
  };
})();
