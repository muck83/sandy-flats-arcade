/* Skill: Evaluate algebraic expressions (oa-evaluate).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a substitution tray manipulative: drop
   a value into every copy of a variable at once (it lands in brackets wherever it multiplies or is negative), then step
   through the order of operations. Guided practice in decide / do steps, then On your own. Every answer is computed
   step by step and then checked a second way (the whole expression evaluated directly). */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  function sg(n) { return (n < 0 ? '−' : '') + Math.abs(n); }
  function X(s) { return '<i class="mv">' + s + '</i>'; }
  function br(v) { return '(' + sg(v) + ')'; }
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function sq(h) { return h + '<sup>2</sup>'; }

  /* ---------------- the manipulative: a substitution tray ----------------
     cfg: { t: tokens, vals: { x: −2, ... }, lines: [html] (the working after substitution, for Next step),
            filled: { x: true } (already dropped), still, noRead }
     tokens: { n: html } a number, { fr: [a, b] } a fraction, { v: 'x', e: 2, s: '1' (subscript) } a variable,
             { o: ' − ' } an operation or bracket written as is */
  var VC = ['#1F5FA8', '#B25E14', '#6B47C7'];
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-oa-evaluate')) return;
    var s = document.createElement('style'); s.id = 'sk-oa-evaluate';
    s.textContent = [
      '.ev-manip{margin:10px 0;max-width:620px}',
      '.ev-pad{background:var(--paper);color:var(--paperink);border-radius:12px;padding:12px 14px}',
      '.ev-ex{font-family:"STIX Two Text","Cambria Math","Times New Roman",serif;font-size:30px;text-align:center;min-height:52px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:2px}',
      '.ev-slot{display:inline-block;border:2px dashed currentColor;border-radius:8px;padding:0 5px;margin:0 1px;line-height:1.2}',
      '.ev-slot.in{border-style:solid;background:#FFF4D6}',
      '.ev-slot sup,.ev-ex sup{font-size:.6em}',
      '.ev-tray{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0 2px}',
      '.ev-chip{font:700 16px var(--ui);padding:7px 12px;border-radius:999px;border:2px solid currentColor;background:#fff;cursor:pointer}',
      '.ev-chip[disabled]{opacity:.55;cursor:default}',
      '.ev-chip:focus-visible{outline:3px solid #E8584C;outline-offset:2px}',
      '.ev-lines{margin-top:6px;border-top:1px solid #D8CFB4;padding-top:4px;overflow:hidden}',
      '.ev-lines .eqln{text-align:center;font-size:24px}',
      '.ev-lines .ev-tag{font:600 12px var(--ui);color:#5A4A10;margin-left:10px}',
      '.ev-ctl{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
      '.ev-read{font-size:15px;margin-top:6px;min-height:1.4em;color:var(--ink)}'
    ].join('\n');
    document.head.appendChild(s);
  }
  css();
  function vname(k) { return X(k.v.charAt(0)) + (k.v.length > 1 ? '<sub>' + k.v.slice(1) + '</sub>' : ''); }
  function render(t, vals, filled, slot) {
    var vs = Object.keys(vals || {});
    return t.map(function (k, i) {
      if (k.n != null) return k.n; if (k.o != null) return k.o; if (k.fr) return frac(k.fr[0], k.fr[1]);
      var p = t[i - 1], mult = p && (p.n != null || p.fr || p.v || (p.o && /\)\s*$/.test(p.o))), sup = k.e ? '<sup>' + k.e + '</sup>' : '';
      var col = VC[vs.indexOf(k.v) % VC.length];
      if (filled && filled[k.v]) { var v = vals[k.v], h = v < 0 || mult ? br(v) : sg(v); return slot ? '<span class="ev-slot in" style="color:' + col + '">' + h + sup + '</span>' : h + sup; }
      return slot ? '<span class="ev-slot" style="color:' + col + '">' + vname(k) + sup + '</span>' : vname(k) + sup;
    }).join('');
  }
  function manip(cfg) {
    cfg = cfg || {}; css();
    var node = document.createElement('div'); node.className = 'ev-manip';
    if (cfg.still) { node.style.display = 'none'; return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } }; }
    var t = cfg.t || [{ n: '3' }, { v: 'x' }, { o: ' + 5' }], vals = cfg.vals || { x: 4 }, lines = cfg.lines || [], vs = Object.keys(vals);
    var st = { filled: {}, step: 0 }, locked = false;
    vs.forEach(function (v) { st.filled[v] = !!(cfg.filled && cfg.filled[v]); });
    var pad = document.createElement('div'); pad.className = 'ev-pad';
    var ctl = document.createElement('div'); ctl.className = 'ev-ctl';
    var read = document.createElement('div'); read.className = 'ev-read'; read.setAttribute('aria-live', 'polite');
    node.appendChild(pad); node.appendChild(ctl); if (!cfg.noRead) node.appendChild(read);
    function all() { return vs.every(function (v) { return st.filled[v]; }); }
    function draw(focus) {
      var h = '<div class="ev-ex" aria-label="' + plain(render(t, vals, st.filled, false)) + '">' + render(t, vals, st.filled, true) + '</div>';
      h += '<div class="ev-tray">' + vs.map(function (v, i) { return '<button type="button" class="ev-chip" data-v="' + v + '" style="color:' + VC[i % VC.length] + '"' + (st.filled[v] || locked ? ' disabled' : '') + '>Drop ' + vname({ v: v }) + ' = ' + sg(vals[v]) + ' into every ' + vname({ v: v }) + '</button>'; }).join('') + '</div>';
      if (lines.length) {
        h += '<div class="ev-lines" style="height:' + (lines.length * 40 + 6) + 'px">';
        for (var i = 0; i < st.step; i++) h += lines[i];
        h += '</div>';
      }
      pad.innerHTML = h;
      Array.prototype.forEach.call(pad.querySelectorAll('.ev-chip'), function (b) { b.onclick = function () { st.filled[b.getAttribute('data-v')] = true; draw('next'); }; });
      ctl.innerHTML = '';
      if (!locked) {
        if (lines.length && all()) { var nx = document.createElement('button'); nx.type = 'button'; nx.className = 'btn small primary'; nx.textContent = st.step < lines.length ? 'Next step ▶' : 'Done ✓'; nx.disabled = st.step >= lines.length; nx.onclick = function () { st.step++; draw('step'); }; ctl.appendChild(nx); }
        var rs = document.createElement('button'); rs.type = 'button'; rs.className = 'btn small'; rs.textContent = '⟲ Empty the tray'; rs.onclick = function () { vs.forEach(function (v) { st.filled[v] = false; }); st.step = 0; draw(); }; ctl.appendChild(rs);
      }
      if (focus) { var f = focus === 'step' ? ctl.querySelector('button') : pad.querySelector('.ev-chip:not([disabled])') || ctl.querySelector('button'); if (f) f.focus(); }
      if (!cfg.noRead) read.innerHTML = all() ? 'Every variable is replaced: ' + render(t, vals, st.filled, false) + (lines.length ? (st.step < lines.length ? '. Press Next step to work it out.' : '. Finished.') : '.') : 'Drop a value in: it fills every copy of its variable at once.';
    }
    function plain(h) { return String(h).replace(/<sup>/g, ' to the power ').replace(/<[^>]+>/g, ''); }
    draw();
    return { node: node, get: function () { return { filled: JSON.parse(JSON.stringify(st.filled)), all: all(), step: st.step, end: st.step >= lines.length }; },
      set: function (o) { if (o.filled) for (var k in o.filled) st.filled[k] = o.filled[k]; if (o.step != null) st.step = o.step; draw(); }, lock: function () { locked = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): ax + by with positive values. level 2 (Developed): ax² − by with a negative x. level 3 (Deep,
     stretch): formulas with fractions: F = 9/5 C + 32, A = ½h(b₁ + b₂), V = ⅓πr²h. */
  var PAIRS = [['x', 'y'], ['a', 'b'], ['m', 'n'], ['p', 'q']];
  function gen(level, R) {
    var en = E(), eq = en.eq;
    if (level === 1) {
      var vv = R.pick(PAIRS), A = R.i(2, 9), B = R.i(2, 9), p = R.i(2, 9), q = R.i(2, 9), u = vv[0], w = vv[1];
      var t1 = A * p, t2 = B * q, tot = t1 + t2, ex = A + X(u) + ' + ' + B + X(w), sub = A + br(p) + ' + ' + B + br(q);
      return {
        q: 'Evaluate ' + ex + ' when ' + X(u) + ' = ' + p + ' and ' + X(w) + ' = ' + q + '.',
        fig: { manip: { t: [{ n: '' + A }, { v: u }, { o: ' + ' }, { n: '' + B }, { v: w }], vals: (function () { var o = {}; o[u] = p; o[w] = q; return o; })() } },
        steps: [
          { kind: 'decide', key: 'ev-sub', type: 'mc', q: 'What does ' + ex + ' look like after you substitute?', choices: [sub, A + '' + p + ' + ' + B + '' + q, A + ' + ' + p + ' + ' + B + ' + ' + q], ans: 0, raw: true,
            hint: A + X(u) + ' means ' + A + ' × ' + X(u) + '. Use the tray: drop each value in.', why: eq(ex + ' = ' + sub) + 'Each value goes in brackets, because it is multiplied.',
            trap: [{ choice: 1, say: 'Writing the digits side by side makes a new number. ' + A + X(u) + ' means ' + A + ' × ' + X(u) + '.' }, { choice: 2, say: 'There is no + between ' + A + ' and ' + X(u) + ': they are multiplied.' }] },
          { kind: 'do', type: 'num', q: A + br(p) + ' = ?', ans: [t1], hint: 'Multiply ' + A + ' × ' + p + '.', why: eq(A + br(p) + ' = ' + t1), trap: { v: [+(A + '' + p), A + p], say: A + br(p) + ' means ' + A + ' × ' + p + '.' } },
          { kind: 'decide', key: 'ev-mult', type: 'mc', q: 'Now ' + t1 + ' + ' + B + br(q) + '. What next?', choices: ['Multiply ' + B + br(q) + ', then add', 'Add ' + t1 + ' + ' + B + ', then multiply by ' + q, 'Add ' + t1 + ' + ' + q], ans: 0, raw: true,
            hint: 'Order of operations: multiply before you add.', why: 'Multiply before adding.', trap: { choice: 1, say: 'That adds before multiplying. Multiplication comes first.' } },
          { kind: 'do', type: 'num', q: B + br(q) + ' = ?', ans: [t2], hint: 'Multiply ' + B + ' × ' + q + '.', why: eq(B + br(q) + ' = ' + t2), trap: { v: [+(B + '' + q), B + q], say: B + br(q) + ' means ' + B + ' × ' + q + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Value =', q: t1 + ' + ' + t2 + ' = ?', ans: [tot], hint: 'Add the two products.', why: eq(t1 + ' + ' + t2 + ' = ' + tot),
            trap: [{ v: [+(A + '' + p) + +(B + '' + q)], say: 'The digits were written side by side. ' + A + X(u) + ' means ' + A + ' × ' + X(u) + '.' }, { v: [(t1 + B) * q], say: 'Multiply ' + B + br(q) + ' before adding.' }] }
        ],
        verify: function () { return Function(u, w, 'return ' + A + '*' + u + '+' + B + '*' + w)(p, q) === tot; }
      };
    }
    if (level === 2) {
      var vv2 = R.pick(PAIRS), x = vv2[0], y = vv2[1], a = R.i(2, 5), b = R.i(2, 6), xv = -R.i(2, 6), yv = R.pick([1, 1, -1]) * R.i(2, 9);
      var x2 = xv * xv, t3 = a * x2, t4 = b * yv, ans = t3 - t4, ex2 = a + X(x) + '<sup>2</sup> − ' + b + X(y), sub2 = a + sq(br(xv)) + ' − ' + b + br(yv);
      var vals = {}; vals[x] = xv; vals[y] = yv;
      return {
        q: 'Evaluate ' + ex2 + ' when ' + X(x) + ' = ' + sg(xv) + ' and ' + X(y) + ' = ' + sg(yv) + '.',
        fig: { manip: { t: [{ n: '' + a }, { v: x, e: 2 }, { o: ' − ' }, { n: '' + b }, { v: y }], vals: vals } },
        steps: [
          { kind: 'decide', key: 'ev-sub', type: 'mc', q: 'What does it look like after you substitute?', choices: [sub2, a + ' − ' + sq(Math.abs(xv)) + ' − ' + b + br(yv), sq('(' + a + br(xv) + ')') + ' − ' + b + br(yv)], ans: 0, raw: true,
            hint: 'Drop the values into the tray. A negative value needs brackets.', why: eq(ex2 + ' = ' + sub2) + 'The brackets keep the negative sign with the number, and the square belongs to ' + X(x) + ' only.',
            trap: [{ choice: 1, say: 'Without brackets the minus sign gets lost. Write ' + sq(br(xv)) + '.' }, { choice: 2, say: 'The exponent belongs only to ' + X(x) + ', not to ' + a + X(x) + '.' }] },
          { kind: 'do', type: 'num', q: sq(br(xv)) + ' = ?', ans: [x2], hint: br(xv) + ' × ' + br(xv) + ': a negative times a negative.', why: eq(sq(br(xv)) + ' = ' + br(xv) + br(xv)) + eq(br(xv) + br(xv) + ' = ' + x2),
            trap: { v: [-x2, 2 * xv], say: 'Squaring multiplies the number by itself: a negative times a negative is positive.' } },
          { kind: 'decide', key: 'ev-pow', type: 'mc', q: 'Now ' + a + br(x2) + ' − ' + b + br(yv) + '. What next?', choices: ['Do both multiplications, then subtract', 'Subtract ' + x2 + ' − ' + b + ' first', 'Go back and square ' + a + ' × ' + br(xv)], ans: 0, raw: true,
            hint: 'Exponents are done. What comes next in the order of operations?', why: 'Multiply before subtracting.', trap: { choice: 2, say: 'The exponent was only on ' + X(x) + '. That is done; now multiply.' } },
          { kind: 'do', type: 'num', q: a + br(x2) + ' = ?', ans: [t3], hint: 'Multiply ' + a + ' × ' + x2 + '.', why: eq(a + br(x2) + ' = ' + t3),
            trap: { v: [-t3, a * a * x2], say: 'Square ' + X(x) + ' only, then multiply by ' + a + '. The square of ' + sg(xv) + ' is positive.' } },
          { kind: 'do', type: 'num', q: b + br(yv) + ' = ?', ans: [t4], hint: 'Multiply ' + b + ' × ' + sg(yv) + ', watching the sign.', why: eq(b + br(yv) + ' = ' + sg(t4)), trap: { v: [-t4, +(b + '' + Math.abs(yv))], say: 'Multiply ' + b + ' × ' + sg(yv) + (yv < 0 ? ': positive × negative is negative.' : '.') } },
          { kind: 'do', type: 'num', final: 1, lab: 'Value =', q: t3 + ' − ' + br(t4) + ' = ?', ans: [ans], hint: yv < 0 ? 'Subtracting a negative is the same as adding.' : 'Subtract.', why: eq(t3 + ' − ' + (t4 < 0 ? br(t4) : t4) + ' = ' + sg(ans)),
            trap: [{ v: [-t3 - t4], say: 'Check the square: ' + sq(br(xv)) + ' is positive ' + x2 + ', so ' + a + X(x) + '<sup>2</sup> is ' + t3 + '.' }, { v: [a * a * x2 - t4], say: 'The exponent belongs only to ' + X(x) + '.' }, { v: yv < 0 ? [t3 + t4] : [], say: 'Subtracting a negative: ' + t3 + ' − ' + br(t4) + ' is ' + t3 + ' + ' + (-t4) + '.' }] }
        ],
        verify: function () { return Function(x, y, 'return ' + a + '*' + x + '**2-' + b + '*' + y)(xv, yv) === ans; }
      };
    }
    // level 3: formulas with fractions
    var kind = R.pick(['F', 'A', 'V']);
    if (kind === 'F') {
      var C = R.pick([-40, -35, -30, -25, -20, -15, -10, -5, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50]), c5 = C / 5, c9 = 9 * c5, Fv = c9 + 32;
      var fx = X('F') + ' = ' + frac(9, 5) + X('C') + ' + 32';
      return {
        q: 'Use the formula ' + fx + ' to change ' + sg(C) + '°C into °F.',
        fig: { manip: { t: [{ fr: [9, 5] }, { v: 'C' }, { o: ' + 32' }], vals: { C: C } } },
        steps: [
          { kind: 'decide', key: 'ev-frac', type: 'mc', q: 'How can you work out ' + frac(9, 5) + br(C) + '?', choices: ['Divide ' + sg(C) + ' by 5, then multiply by 9', 'Multiply 9 × 5, then by ' + sg(C), 'Add ' + frac(9, 5) + ' to ' + sg(C)], ans: 0, raw: true,
            hint: 'A fraction times a number: the bottom divides and the top multiplies.', why: frac(9, 5) + ' of a number: divide by 5, then multiply by 9.' },
          { kind: 'do', type: 'num', q: sg(C) + ' ÷ 5 = ?', ans: [c5], hint: 'Watch the sign.', why: eq(sg(C) + ' ÷ 5 = ' + sg(c5)), trap: { v: [-c5], say: 'A negative divided by a positive is negative.' } },
          { kind: 'do', type: 'num', q: '9 × ' + br(c5) + ' = ?', ans: [c9], hint: 'Multiply, keeping the sign.', why: eq(frac(9, 5) + br(C) + ' = ' + sg(c9)) },
          { kind: 'decide', key: 'ev-add', type: 'mc', q: 'What is left?', choices: ['Add 32', 'Multiply by 32', 'Subtract 32'], ans: 0, hint: 'Look back at the formula.', why: 'The formula ends in + 32.' },
          { kind: 'do', type: 'num', final: 1, lab: X('F') + ' =', raw: true, unit: '°F', q: (c9 < 0 ? br(c9) : c9) + ' + 32 = ?', ans: [Fv], hint: c9 < 0 ? 'Adding 32 to a negative number: count up from ' + sg(c9) + '.' : 'Add.', why: eq(X('F') + ' = ' + (c9 < 0 ? br(c9) : c9) + ' + 32') + eq(X('F') + ' = ' + sg(Fv)),
            trap: [{ v: [-c9 + 32].filter(function (v) { return v !== Fv; }), say: 'Keep the sign of ' + frac(9, 5) + br(C) + '.' }, { v: [C * 5 / 9 + 32].filter(function (v) { return v !== Fv; }), say: 'Divide by 5 and multiply by 9 (not the other way round).' }] }
        ],
        verify: function () { return Math.abs((9 / 5) * C + 32 - Fv) < 1e-9; }
      };
    }
    if (kind === 'A') {
      var h = R.i(2, 12), b1 = R.i(2, 12), b2 = R.i(2, 12); if (b2 === b1) b2++; if ((h * (b1 + b2)) % 2) h++;
      var sum = b1 + b2, Av = h * sum / 2, ax = X('A') + ' = ' + frac(1, 2) + X('h') + '(' + X('b') + '<sub>1</sub> + ' + X('b') + '<sub>2</sub>)';
      return {
        q: 'The area of a trapezoid is ' + ax + '. Find ' + X('A') + ' when ' + X('h') + ' = ' + h + ', ' + X('b') + '<sub>1</sub> = ' + b1 + ' and ' + X('b') + '<sub>2</sub> = ' + b2 + '.',
        fig: { manip: { t: [{ fr: [1, 2] }, { v: 'h' }, { o: '(' }, { v: 'b1' }, { o: ' + ' }, { v: 'b2' }, { o: ')' }], vals: { h: h, b1: b1, b2: b2 } } },
        steps: [
          { kind: 'decide', key: 'ev-group', type: 'mc', q: 'After substituting, what do you work out first?', choices: ['The brackets: ' + b1 + ' + ' + b2, frac(1, 2) + ' × ' + h, frac(1, 2) + ' × ' + h + ' × ' + b1 + ', then add ' + b2], ans: 0, raw: true,
            hint: 'Order of operations starts with grouping symbols.', why: eq(X('A') + ' = ' + frac(1, 2) + br(h) + '(' + b1 + ' + ' + b2 + ')') + 'Brackets first.',
            trap: { choice: 2, say: 'The ' + frac(1, 2) + X('h') + ' multiplies the whole bracket, so add inside it first.' } },
          { kind: 'do', type: 'num', q: b1 + ' + ' + b2 + ' = ?', ans: [sum], hint: 'Add the two bases.', why: eq(X('A') + ' = ' + frac(1, 2) + br(h) + br(sum)) },
          { kind: 'decide', key: 'ev-half', type: 'mc', q: 'How do you work out ' + frac(1, 2) + br(h) + br(sum) + '?', choices: ['Multiply ' + h + ' × ' + sum + ', then halve', 'Add ' + frac(1, 2) + ' + ' + h + ' + ' + sum, 'Halve ' + h + ' and halve ' + sum + ', then multiply'], ans: 0, raw: true,
            hint: 'Taking ' + frac(1, 2) + ' of something means halving it once.', why: 'Multiply, then take half (or halve one factor first).', trap: { choice: 2, say: 'That halves twice: you only take half once.' } },
          { kind: 'do', type: 'num', q: h + ' × ' + sum + ' = ?', ans: [h * sum], hint: 'Multiply.', why: eq(h + ' × ' + sum + ' = ' + h * sum) },
          { kind: 'do', type: 'num', final: 1, lab: X('A') + ' =', raw: true, unit: 'square units', q: 'Half of ' + h * sum + ' = ?', ans: [Av], hint: 'Divide by 2.', why: eq(X('A') + ' = ' + frac(h * sum, 2)) + eq(X('A') + ' = ' + Av),
            trap: [{ v: [h * sum, h * sum / 4].filter(function (v) { return v !== Av; }), say: 'Take half exactly once.' }, { v: [h / 2 * b1 + b2].filter(function (v) { return v !== Av; }), say: 'Add the bases first: the ' + frac(1, 2) + X('h') + ' multiplies the whole bracket.' }] }
        ],
        verify: function () { return 0.5 * h * (b1 + b2) === Av; }
      };
    }
    var r = R.i(2, 6), hh = 3 * R.i(1, 4), r2 = r * r, r2h = r2 * hh, k = r2h / 3, vx = X('V') + ' = ' + frac(1, 3) + 'π' + X('r') + '<sup>2</sup>' + X('h');
    return {
      q: 'The volume of a cone is ' + vx + '. Find ' + X('V') + ' when ' + X('r') + ' = ' + r + ' and ' + X('h') + ' = ' + hh + '. Leave π in your answer.',
      fig: { manip: { t: [{ fr: [1, 3] }, { n: 'π' }, { v: 'r', e: 2 }, { v: 'h' }], vals: { r: r, h: hh } } },
      steps: [
        { kind: 'decide', key: 'ev-pow', type: 'mc', q: 'After substituting, ' + frac(1, 3) + 'π' + sq(br(r)) + br(hh) + '. What do you do first?', choices: ['Square ' + r, 'Multiply ' + frac(1, 3) + ' × ' + r + ', then square', 'Multiply ' + r + ' × 2'], ans: 0, raw: true,
          hint: 'Exponents come before multiplication.', why: 'Exponents first: the square belongs to ' + X('r') + ' only.', trap: { choice: 2, say: 'Squaring means ' + r + ' × ' + r + ', not ' + r + ' × 2.' } },
        { kind: 'do', type: 'num', q: sq(br(r)) + ' = ?', ans: [r2], hint: r + ' × ' + r + '.', why: eq(sq(br(r)) + ' = ' + r2), trap: { v: [2 * r], say: 'Squaring multiplies ' + r + ' by itself.' } },
        { kind: 'decide', key: 'ev-third', type: 'mc', q: 'Now ' + frac(1, 3) + 'π' + br(r2) + br(hh) + '. How do you finish?', choices: ['Multiply ' + r2 + ' × ' + hh + ', then divide by 3, and keep π', 'Replace π with 3 and multiply everything', 'Divide ' + r2 + ' by 3 and multiply by 3 again'], ans: 0, raw: true,
          hint: 'The question says to leave π in the answer.', why: 'Multiply the numbers, take one third, and write π after the number.' },
        { kind: 'do', type: 'num', q: r2 + ' × ' + hh + ' = ?', ans: [r2h], hint: 'Multiply.', why: eq(r2 + ' × ' + hh + ' = ' + r2h) },
        { kind: 'do', type: 'num', final: 1, lab: X('V') + ' =', raw: true, unit: 'π cubic units', show: k + 'π cubic units', q: frac(1, 3) + ' of ' + r2h + ' = ? (the number in front of π)', ans: [k], hint: 'Divide by 3.', why: eq(X('V') + ' = ' + frac(r2h, 3) + 'π') + eq(X('V') + ' = ' + k + 'π'),
          trap: [{ v: [r2h, 2 * r * hh / 3].filter(function (v) { return v !== k; }), say: 'Square ' + X('r') + ' (' + r + ' × ' + r + '), multiply by ' + X('h') + ', then take one third.' }, { v: [k * 3.14, Math.round(k * 3.14159 * 100) / 100], say: 'Leave π as π: type only the number in front of it.' }] }
      ],
      verify: function () { return Math.abs(Math.PI * r * r * hh / 3 / Math.PI - k) < 1e-9 && Number.isInteger(k); }
    };
  }
  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }
  function L(h, tag) { return '<div class="eqln">' + h + (tag ? '<span class="ev-tag">' + tag + '</span>' : '') + '</div>'; }

  SK['oa-evaluate'] = {
    id: 'oa-evaluate', area: 'OA', name: 'Evaluate algebraic expressions', full: 'Evaluate algebraic expressions',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: X('x') + ' = 4. What is 3' + X('x') + '?',
      choices: ['12', '34', '7'], ans: 0,
      after: '3' + X('x') + ' means 3 × ' + X('x') + ', so it is 3(4), which is 12. Writing 34 glues the digits together. To <b>evaluate</b>, replace each variable with its value (in brackets), then follow the order of operations.'
    },
    notes: [
      { text: 'To evaluate, replace every copy of the variable with its value. Drop ' + X('x') + ' = 4 into 3' + X('x') + ' + ' + X('x') + '<sup>2</sup>.',
        manip: { t: [{ n: '3' }, { v: 'x' }, { o: ' + ' }, { v: 'x', e: 2 }], vals: { x: 4 } },
        blank: { type: 'manip', check: function (s) { return s.all; }, ans: '3(4) + 4²', fill: function (m) { m.set({ filled: { x: true } }); }, no: 'Press the "Drop x = 4" button: it fills both copies of x.' },
        keep: 'Evaluate: put the value into <b>every</b> copy of the variable. 3' + X('x') + ' + ' + X('x') + '<sup>2</sup> → 3(4) + 4<sup>2</sup>.' },
      { text: '3' + X('x') + ' means 3 × ' + X('x') + ', so 3' + X('x') + ' with ' + X('x') + ' = 4 is 3(4), not 34. Work out 3(4) + 4<sup>2</sup>.',
        blank: { type: 'type', text: '3(4) + 4² = {{0}}', ans: [28], no: '4² = 16 and 3(4) = 12, so 12 + 16.' },
        keep: 'Brackets show multiplying: 3(4) + 4<sup>2</sup> = 12 + 16 = {{0}}.' },
      { text: 'A negative value always goes in brackets: ' + X('x') + ' = −3 in ' + X('x') + '<sup>2</sup> gives (−3)<sup>2</sup>.',
        blank: { type: 'choose', choices: ['(−3)<sup>2</sup> = 9', '(−3)<sup>2</sup> = −9', '(−3)<sup>2</sup> = −6'], ans: 0, no: '(−3)(−3): a negative times a negative is positive.' },
        keep: 'Negatives in brackets: (−3)<sup>2</sup> = (−3)(−3) = 9.' },
      { text: 'True or false: 3' + X('x') + '<sup>2</sup> with ' + X('x') + ' = −2 is −12.',
        blank: { type: 'choose', choices: ['True', 'False: 3(−2)<sup>2</sup> = 3(4), which is 12'], ans: 1, no: 'Square first: (−2)² = 4. Then 3 × 4 = 12.' },
        keep: 'Trap: 3' + X('x') + '<sup>2</sup> with ' + X('x') + ' = −2 is 3(−2)<sup>2</sup> = 3(4) = 12, not −12.' },
      { text: 'Then follow the order of operations. Drop both values in, then press Next step until 3' + X('x') + '<sup>2</sup> − 2' + X('y') + ' is finished.',
        manip: { t: [{ n: '3' }, { v: 'x', e: 2 }, { o: ' − ' }, { n: '2' }, { v: 'y' }], vals: { x: -2, y: 5 }, lines: [L('3(4) − 2(5)', 'exponent'), L('12 − 10', 'multiply'), L('2', 'subtract')] },
        blank: { type: 'manip', check: function (s) { return s.all && s.end; }, ans: '2', fill: function (m) { m.set({ filled: { x: true, y: true }, step: 3 }); }, no: 'Drop x = −2 and y = 5, then press Next step three times.' },
        keep: 'Order: exponents, then × and ÷, then + and −. 3(−2)<sup>2</sup> − 2(5) = 3(4) − 10 = 2.' },
      { text: 'Try one: evaluate 2' + X('a') + ' + ' + X('b') + '<sup>2</sup> when ' + X('a') + ' = −4 and ' + X('b') + ' = 3.',
        manip: { t: [{ n: '2' }, { v: 'a' }, { o: ' + ' }, { v: 'b', e: 2 }], vals: { a: -4, b: 3 } },
        blank: { type: 'type', text: '2(−4) + 3² = {{0}}', ans: [1], no: '2(−4) = −8 and 3² = 9, so −8 + 9.' },
        keep: '2(−4) + 3<sup>2</sup> = −8 + 9 = {{0}}.' },
      { text: 'Formulas work the same way. To change 10°C to °F, use ' + X('F') + ' = ' + frac(9, 5) + X('C') + ' + 32.',
        blank: { type: 'type', text: '10°C = {{0}}°F', ans: [50], no: '10 ÷ 5 = 2, 9 × 2 = 18, 18 + 32 = 50.' },
        keep: X('F') + ' = ' + frac(9, 5) + '(10) + 32 = 18 + 32 = {{0}}.' }
    ],
    example: {
      q: 'Evaluate 2' + X('x') + '<sup>2</sup> − 3' + X('y') + ' when ' + X('x') + ' = −3 and ' + X('y') + ' = 4.',
      fig: { manip: { t: [{ n: '2' }, { v: 'x', e: 2 }, { o: ' − ' }, { n: '3' }, { v: 'y' }], vals: { x: -3, y: 4 }, filled: { x: true, y: true } } },
      steps: [
        { type: 'mc', q: 'Which shows the substitution?', choices: ['2(−3)<sup>2</sup> − 3(4)', '2 − 3<sup>2</sup> − 34', '(2(−3))<sup>2</sup> − 3(4)'], ans: 0, raw: true },
        { type: 'num', q: '(−3)<sup>2</sup> = ?', ans: [9] },
        { type: 'num', q: '2(9) = ?', ans: [18] },
        { type: 'num', q: '3(4) = ?', ans: [12] },
        { type: 'num', q: '18 − 12 = ?', ans: [6] }
      ],
      whys: ['Brackets around every value; the square belongs to ' + X('x') + ' only.', L('(−3)<sup>2</sup> = 9') + 'Exponent first. A negative times a negative is positive.', L('2(9) = 18'), L('3(4) = 12'), L('18 − 12 = 6')]
    },
    summaryTitle: 'Evaluate algebraic expressions'
  };
})();
