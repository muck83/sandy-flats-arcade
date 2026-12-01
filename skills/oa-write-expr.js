/* Skill: Write and interpret expressions (oa-write-expr).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a bar (tape) model manipulative: the
   student builds a phrase from n-blocks and unit pieces, takes pieces away, or swaps the order, and the expression
   assembles term by term. Guided practice in decide / do steps, then On your own. Every answer is computed from the
   phrase and then checked a second way (the expression shown is evaluated at test values and compared with the words). */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  function sg(n) { return (n < 0 ? '−' : '') + Math.abs(n); }
  function X(s) { return '<i class="mv">' + s + '</i>'; }
  function term(a, v) { return (a === 1 ? '' : a === -1 ? '−' : sg(a)) + X(v); }
  // a·v + c, or c − a·v when rev
  function ex(a, c, rev, v) {
    v = v || 'n';
    if (rev) return sg(c) + ' − ' + term(a, v);
    if (!a) return sg(c);
    return term(a, v) + (c > 0 ? ' + ' + c : c < 0 ? ' − ' + (-c) : '');
  }
  // the check: read an expression as text and evaluate it at v = t
  function evalHTML(h, v, t) {
    var s = String(h).replace(/<[^>]+>/g, '').replace(/−/g, '-').replace(/\s+/g, '');
    s = s.replace(new RegExp('(\\d)\\(', 'g'), '$1*(').replace(new RegExp('(\\d)' + v, 'g'), '$1*' + v).replace(new RegExp(v, 'g'), '(' + t + ')');
    if (!/^[\d.+\-*()]+$/.test(s)) return NaN;
    try { return Function('return (' + s + ');')(); } catch (e) { return NaN; }
  }
  var TIMES = { 2: 'twice', 3: 'three times', 4: 'four times', 5: 'five times', 6: 'six times' };

  /* ---------------- the manipulative: a bar model ----------------
     cfg: { a (n-blocks), c (units: negative = taken away), rev (start with c, take a·n away), v (letter), edit, still, noRead } */
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-oa-write-expr')) return;
    var s = document.createElement('style'); s.id = 'sk-oa-write-expr';
    s.textContent = [
      '.we-manip{margin:10px 0;max-width:620px}',
      '.we-pad{background:var(--paper);color:var(--paperink);border-radius:12px;padding:10px 12px}',
      '.we-ex{font-family:"STIX Two Text","Cambria Math","Times New Roman",serif;font-size:30px;text-align:center;min-height:40px}',
      '.we-ex .we-new{background:#FFE7A3;border-radius:6px;padding:0 4px}',
      '.we-svg{display:block;width:100%;height:auto}',
      '.we-nb{fill:#9CC8F2;stroke:#1F5FA8;stroke-width:2}',
      '.we-un{fill:#F6C08E;stroke:#B25E14;stroke-width:2}',
      '.we-tk{stroke:#B25E14;stroke-width:1}',
      '.we-off{fill:url(#weHatch);stroke:#B3261E;stroke-width:2;stroke-dasharray:5 3}',
      '.we-t{font:italic 700 20px "STIX Two Text",serif;fill:#10213A}',
      '.we-u{font:700 16px "STIX Two Text",serif;fill:#3A1D05}',
      '.we-cap{font:600 13px var(--ui);fill:#8A2A1E}',
      '.we-ctl{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:8px;align-items:center}',
      '.we-ctl .we-g{display:flex;align-items:center;gap:4px;font-size:15px}',
      '.we-ctl b{min-width:2em;text-align:center;font-family:var(--mono)}',
      '.we-ctl button[aria-pressed=true]{background:#FFF4D6;border-color:#1B1A22}',
      '.we-read{font-size:15px;margin-top:6px;min-height:1.4em;color:var(--ink)}'
    ].join('\n');
    document.head.appendChild(s);
  }
  css();
  function manip(cfg) {
    cfg = cfg || {}; css();
    var node = document.createElement('div'); node.className = 'we-manip';
    if (cfg.still) { node.style.display = 'none'; return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } }; }
    var v = cfg.v || 'n', st = { a: cfg.a == null ? 1 : cfg.a, c: cfg.c || 0, rev: !!cfg.rev }, locked = false, last = '';
    var pad = document.createElement('div'); pad.className = 'we-pad';
    var ctl = document.createElement('div'); ctl.className = 'we-ctl';
    var read = document.createElement('div'); read.className = 'we-read'; read.setAttribute('aria-live', 'polite');
    node.appendChild(pad); node.appendChild(ctl); if (!cfg.noRead) node.appendChild(read);
    function fix() { st.a = Math.max(0, Math.min(5, st.a)); st.c = Math.max(-9, Math.min(9, st.c)); if (st.rev && (st.c <= 0 || !st.a)) st.rev = false; }
    function exprHTML() {   // the expression, with the part just changed highlighted
      var a = st.a, c = st.c, hl = function (h, k) { return last === k ? '<span class="we-new">' + h + '</span>' : h; };
      if (st.rev) return hl(sg(c), 'c') + ' − ' + hl(term(a, v), 'a');
      if (!a && !c) return '<span style="color:#6B6450;font-size:20px">Add some blocks</span>';
      if (!a) return hl(sg(c), 'c');
      return hl(term(a, v), 'a') + (c ? hl(c > 0 ? ' + ' + c : ' − ' + (-c), 'c') : '');
    }
    function draw() {
      fix();
      var U = 13, NB = 74, x0 = 16, a = st.a, c = st.c, h = '', i, x;
      h += '<defs><pattern id="weHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#FBE1DD"/><line x1="0" y1="0" x2="0" y2="8" stroke="#B3261E" stroke-width="2"/></pattern></defs>';
      var nbs = function (x, y, n, cls) { var o = ''; for (var k = 0; k < n; k++) o += '<rect class="' + cls + '" x="' + (x + k * NB) + '" y="' + y + '" width="' + NB + '" height="40" rx="5"/><text class="we-t" x="' + (x + k * NB + NB / 2) + '" y="' + (y + 27) + '" text-anchor="middle">' + v + '</text>'; return o; };
      var units = function (x, y, n, cls) { var o = '<rect class="' + cls + '" x="' + x + '" y="' + y + '" width="' + n * U + '" height="40" rx="4"/>'; if (cls === 'we-un') for (var k = 1; k < n; k++) o += '<line class="we-tk" x1="' + (x + k * U) + '" y1="' + (y + 28) + '" x2="' + (x + k * U) + '" y2="' + (y + 40) + '"/>'; o += '<text class="we-u" x="' + (x + n * U / 2) + '" y="' + (y + 22) + '" text-anchor="middle">' + n + '</text>'; return o; };
      if (st.rev) {
        h += units(x0, 14, c, 'we-un');
        var w = a * NB, xr = Math.max(x0, x0 + c * U - w);
        h += nbs(xr, 72, a, 'we-off') + '<text class="we-cap" x="' + (xr + w / 2) + '" y="132" text-anchor="middle">take away ' + (a === 1 ? '' : a) + v + '</text>';
      } else {
        h += nbs(x0, 14, a, 'we-nb'); x = x0 + a * NB;
        if (c > 0) h += units(x, 14, c, 'we-un');
        if (c < 0) { var xs = Math.max(x0, x - (-c) * U); h += units(xs, 72, -c, 'we-off') + '<text class="we-cap" x="' + (xs + (-c) * U / 2) + '" y="132" text-anchor="middle">take away ' + (-c) + '</text>'; }
      }
      pad.innerHTML = '<div class="we-ex" aria-hidden="true">' + exprHTML() + '</div><svg class="we-svg" viewBox="0 0 520 140" role="img" aria-label="Bar model of ' + plain() + '">' + h + '</svg>';
      drawCtl();
      if (!cfg.noRead) read.innerHTML = say() + ' Expression: <b>' + (st.a || st.c ? ex(st.a, st.c, st.rev, v) : 'none yet') + '</b>';
    }
    function plain() { return String(st.a || st.c ? ex(st.a, st.c, st.rev, v) : 'nothing').replace(/<[^>]+>/g, ''); }
    function say() {
      if (st.rev) return 'Start with ' + st.c + ', then take away ' + st.a + ' ' + v + '-block' + (st.a > 1 ? 's' : '') + '.';
      return st.a + ' ' + v + '-block' + (st.a === 1 ? '' : 's') + (st.c > 0 ? ', then ' + st.c + ' more' : st.c < 0 ? ', then take away ' + (-st.c) : '') + '.';
    }
    function drawCtl() {
      ctl.innerHTML = ''; if (locked || !cfg.edit) return;
      var grp = function (label, get, step, key) {
        var g = document.createElement('span'); g.className = 'we-g'; g.appendChild(document.createTextNode(label + ' '));
        var mi = document.createElement('button'), pl = document.createElement('button'), out = document.createElement('b');
        [mi, pl].forEach(function (b) { b.type = 'button'; b.className = 'btn small'; });
        mi.textContent = '−'; pl.textContent = '+'; mi.setAttribute('aria-label', label + ' down'); pl.setAttribute('aria-label', label + ' up');
        out.textContent = get();
        mi.onclick = function () { step(-1); last = key; draw(); refocus(label + ' down'); }; pl.onclick = function () { step(1); last = key; draw(); refocus(label + ' up'); };
        g.appendChild(mi); g.appendChild(out); g.appendChild(pl); ctl.appendChild(g);
      };
      grp(v + '-blocks', function () { return st.a; }, function (d) { st.a += d; }, 'a');
      grp('Number', function () { return sg(st.c); }, function (d) { st.c += d; }, 'c');
      var sw = document.createElement('button'); sw.type = 'button'; sw.className = 'btn small'; sw.setAttribute('aria-pressed', st.rev ? 'true' : 'false');
      sw.textContent = '⇄ Swap order'; sw.title = 'Start with the number and take the blocks away';
      sw.onclick = function () { if (!st.rev) { if (st.c < 0) st.c = -st.c; if (!st.c || !st.a) { read.innerHTML = 'Swap needs some blocks and a number first.'; return; } st.rev = true; } else st.rev = false; last = ''; draw(); var b = ctl.querySelector('[aria-pressed]'); if (b) b.focus(); };
      ctl.appendChild(sw);
    }
    function refocus(l) { var b = ctl.querySelector('[aria-label="' + l + '"]'); if (b) b.focus(); }
    draw();
    return { node: node, get: function () { return { a: st.a, c: st.c, rev: st.rev }; },
      set: function (o) { for (var k in o) st[k] = o[k]; last = ''; draw(); }, lock: function () { locked = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): "c more than a times a number". level 2 (Developed): "c less than ..." in either order, and name
     the coefficient and constant of px − q. level 3 (Deep, stretch): what the parts of a context expression mean. */
  function phrase(R, kind, a, c) {
    var A = TIMES[a];
    if (kind === 'add') return R.pick([c + ' more than ' + A + ' a number', A + ' a number, increased by ' + c, 'the sum of ' + A + ' a number and ' + c]);
    if (kind === 'sub') return R.pick([c + ' less than ' + A + ' a number', A + ' a number, decreased by ' + c, A + ' a number minus ' + c]);
    return R.pick([A + ' a number subtracted from ' + c, c + ' minus ' + A + ' a number', c + ', decreased by ' + A + ' a number']);
  }
  var TIMES_CH = function (a) { return [term(a, 'n'), X('n') + ' + ' + a, X('n') + '<sup>' + a + '</sup>']; };
  function gen(level, R) {
    var en = E(), eq = en.eq;
    if (level === 1) {
      var a = R.i(2, 6), c = R.i(2, 9); if (c === a) c++;
      var ph = phrase(R, 'add', a, c), right = ex(a, c, false), ch = [right, ex(c, a, false), a + '(' + X('n') + ' + ' + c + ')'];
      return {
        q: 'Write an expression for "' + ph + '". Use ' + X('n') + ' for the number.',
        fig: { manip: { a: 0, c: 0, edit: true } },
        steps: [
          { kind: 'decide', key: 'we-times', type: 'mc', q: 'What does "' + TIMES[a] + ' a number" become?', choices: TIMES_CH(a), ans: 0, raw: true,
            hint: '"Times" means multiply. Build it with ' + X('n') + '-blocks.', why: '"' + TIMES[a] + ' a number" is ' + a + ' × ' + X('n') + ', written ' + term(a, 'n') + '.',
            trap: [{ choice: 1, say: '"Times" means multiply, not add.' }, { choice: 2, say: 'An exponent means multiplying ' + X('n') + ' by itself. This is ' + a + ' lots of ' + X('n') + '.' }] },
          { kind: 'do', type: 'num', final: 1, lab: 'Coefficient of ' + X('n') + ' =', raw: true, q: 'What will the coefficient of ' + X('n') + ' be (the number multiplied by ' + X('n') + ')?', ans: [a], hint: 'How many ' + X('n') + '-blocks?', why: 'The coefficient is ' + a + '.',
            trap: { v: [c], say: 'That number is added, not multiplied by ' + X('n') + '.' } },
          { kind: 'decide', key: 'we-more', type: 'mc', q: 'What does the ' + c + ' do?', choices: ['Add ' + c + ' to ' + term(a, 'n'), 'Multiply ' + term(a, 'n') + ' by ' + c, 'Take ' + c + ' away'], ans: 0, raw: true,
            hint: '"More than", "increased by" and "sum" all mean add.', why: 'Add ' + c + ': put ' + c + ' unit pieces after the blocks.' },
          { kind: 'do', type: 'mc', final: 1, q: 'Which expression is it?', ownq: 'Which expression means "' + ph + '"?', choices: ch, ans: 0, raw: true,
            hint: 'Blocks first, then the extra ' + c + '.', why: eq(right) + a + ' times ' + X('n') + ', plus ' + c + '.',
            trap: [{ choice: 1, say: 'That swaps the coefficient and the constant: the ' + a + ' multiplies ' + X('n') + '.' }, { choice: 2, say: 'Only ' + X('n') + ' is multiplied by ' + a + '; the ' + c + ' is added after.' }] }
        ],
        verify: function () { return [3, 10].every(function (t) { return evalHTML(right, 'n', t) === a * t + c; }); }
      };
    }
    if (level === 2) {
      var a2 = R.i(2, 6), c2 = R.i(2, 9), rev = R.f() < 0.3; if (c2 === a2) c2++;
      var ph2 = phrase(R, rev ? 'rev' : 'sub', a2, c2), right2 = ex(a2, rev ? c2 : -c2, rev), other = ex(a2, rev ? -c2 : c2, !rev);
      var p = R.i(2, 9), q = R.i(1, 9); if (q === p) q++;
      var e2 = ex(p, -q, false, 'x');
      return {
        q: 'Part 1: Write an expression for "' + ph2 + '". Use ' + X('n') + ' for the number.<br>Part 2: Name the coefficient and the constant in ' + e2 + '.',
        fig: { manip: { a: 0, c: 0, edit: true } },
        steps: [
          { kind: 'decide', key: 'we-times', type: 'mc', q: 'Part 1: what does "' + TIMES[a2] + ' a number" become?', choices: TIMES_CH(a2), ans: 0, raw: true,
            hint: '"Times" means multiply.', why: '"' + TIMES[a2] + ' a number" is ' + term(a2, 'n') + '.', trap: { choice: 1, say: '"Times" means multiply, not add.' } },
          { kind: 'decide', key: 'we-less', type: 'mc', q: 'Which amount do you start with, and which do you take away?', choices: ['Start with ' + term(a2, 'n') + ' and take ' + c2 + ' away', 'Start with ' + c2 + ' and take ' + term(a2, 'n') + ' away', 'Add ' + c2 + ' to ' + term(a2, 'n')], ans: rev ? 1 : 0, raw: true,
            hint: rev ? 'What is it subtracted <b>from</b>? That is where you start.' : '"' + c2 + ' less than" something means that something, with ' + c2 + ' taken off.', why: rev ? 'Start with ' + c2 + ' and take ' + term(a2, 'n') + ' away.' : 'Start with ' + term(a2, 'n') + ', then take ' + c2 + ' away. "Less than" flips the order of the words.',
            trap: { choice: rev ? 0 : 1, say: rev ? 'The ' + term(a2, 'n') + ' is subtracted from ' + c2 + ', so ' + c2 + ' comes first.' : '"' + c2 + ' less than ' + TIMES[a2] + ' a number" starts with ' + term(a2, 'n') + '. The words come in the opposite order.' } },
          { kind: 'do', type: 'mc', final: 1, q: 'Part 1: which expression is it?', ownq: 'Part 1: which expression means "' + ph2 + '"?', choices: [right2, other, ex(a2, c2, false)], ans: 0, raw: true,
            hint: 'Build it with the bar model: blocks, numbers, and the swap button.', why: eq(right2),
            trap: [{ choice: 1, say: rev ? 'Start with ' + c2 + ' and take the blocks away.' : 'That is ' + c2 + ' take away ' + term(a2, 'n') + '. "Less than" flips the order.' }, { choice: 2, say: 'This one subtracts.' }] },
          { kind: 'decide', key: 'we-coef', type: 'mc', q: 'Part 2: in ' + e2 + ', what is a coefficient?', choices: ['The number multiplied by the variable', 'The variable itself', 'The number with no variable'], ans: 0,
            hint: 'Coefficient goes with the variable: it is the number in front of it.', why: 'The coefficient multiplies the variable. A term with no variable is a constant.', trap: { choice: 1, say: X('x') + ' is the variable; the coefficient is the number in front of it.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Coefficient =', q: 'Part 2: what is the coefficient in ' + e2 + '?', ans: [p], hint: 'The number right in front of ' + X('x') + '.', why: 'In ' + e2 + ' the coefficient is ' + p + '.',
            trap: { v: [q, -q], say: 'That is the constant. The coefficient multiplies ' + X('x') + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: 'Constant =', q: 'Part 2: what is the constant in ' + e2 + '? (Keep its sign.)', ans: [-q], hint: e2 + ' is ' + term(p, 'x') + ' + (−' + q + ').', why: e2 + ' = ' + term(p, 'x') + ' + (−' + q + '), so the constant is −' + q + '.',
            trap: [{ v: [q], say: 'Keep the sign: the constant is subtracted, so it is −' + q + '.' }, { v: [p], say: 'That is the coefficient. The constant has no variable.' }] }
        ],
        verify: function () { return [3, 10].every(function (t) { return evalHTML(right2, 'n', t) === (rev ? c2 - a2 * t : a2 * t - c2); }) && evalHTML(e2, 'x', 0) === -q && evalHTML(e2, 'x', 1) + q === p; }
      };
    }
    // level 3: interpret a context expression
    var C = R.pick(CTX), F = R.i(C.F[0], C.F[1]), r = R.pick(C.r), k = R.i(2, 8), e3 = C.sign > 0 ? F + ' + ' + r + X(C.v) : F + ' − ' + r + X(C.v), tot = F + C.sign * r * k;
    return {
      q: C.say(e3) + ' Explain what each part means, and find ' + C.total + ' for ' + X(C.v) + ' = ' + k + '.',
      steps: [
        { kind: 'decide', key: 'we-ctx', type: 'mc', q: 'Which part of ' + e3 + ' changes when ' + X(C.v) + ' changes?', choices: ['The term ' + r + X(C.v), 'The number ' + F, 'Neither part'], ans: 0, raw: true,
          hint: 'Only a term with the variable in it can change.', why: r + X(C.v) + ' changes with ' + X(C.v) + '; ' + F + ' stays the same.' },
        { kind: 'do', type: 'mc', final: 1, q: 'What does ' + r + ' mean?', choices: C.coef, ans: 0, raw: true, hint: 'The ' + r + ' is multiplied by ' + X(C.v) + ': it counts once for each ' + C.unit + '.', why: r + ' is ' + C.coef[0] + '.',
          trap: { choice: 1, say: 'That is the number on its own. ' + r + ' is multiplied by ' + X(C.v) + '.' } },
        { kind: 'do', type: 'mc', final: 1, q: 'What does ' + F + ' mean?', choices: C.cons, ans: 0, raw: true, hint: 'It has no variable, so it is the same whatever ' + X(C.v) + ' is.', why: F + ' is ' + C.cons[0] + '.',
          trap: { choice: 1, say: 'That is the coefficient\'s job. ' + F + ' has no variable.' } },
        { kind: 'do', type: 'num', lab: 'Coefficient of ' + X(C.v) + ' =', raw: true, q: 'What is the coefficient of ' + X(C.v) + ' (keep its sign)?', ans: [C.sign * r], hint: 'The number multiplied by ' + X(C.v) + (C.sign < 0 ? ', with the minus sign in front of it.' : '.'), why: 'The coefficient is ' + sg(C.sign * r) + '.',
          trap: [{ v: [F], say: 'That is the constant.' }, { v: C.sign < 0 ? [r] : [], say: 'Keep the sign: the term is subtracted, so the coefficient is −' + r + '.' }] },
        { kind: 'do', type: 'num', final: 1, lab: cap(C.total) + ' =', unit: C.post, q: 'Find ' + C.total + ' when ' + X(C.v) + ' = ' + k + '.', ans: [tot], hint: 'Multiply ' + r + ' × ' + k + ' first, then ' + (C.sign > 0 ? 'add it to ' : 'take it from ') + F + '.',
          why: eq(F + (C.sign > 0 ? ' + ' : ' − ') + r + '(' + k + ') = ' + F + (C.sign > 0 ? ' + ' : ' − ') + (+(r * k).toFixed(2))) + eq(F + (C.sign > 0 ? ' + ' : ' − ') + (+(r * k).toFixed(2)) + ' = ' + (+tot.toFixed(2))),
          trap: { v: [(F + r) * k, F * k + C.sign * r], say: 'Multiply only the ' + r + ' by ' + k + ', then ' + (C.sign > 0 ? 'add' : 'subtract') + '.' } }
      ],
      verify: function () { return Math.abs(evalHTML(e3, C.v, k) - tot) < 1e-9 && Math.abs(evalHTML(e3, C.v, 0) - F) < 1e-9; }
    };
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  var CTX = [
    { say: function (e) { return 'A bike rental costs ' + e + ' dollars for ' + X('h') + ' hours.'; }, v: 'h', unit: 'hour', sign: 1, F: [8, 15], r: [2.5, 3.5, 4.5], total: 'the cost in dollars', post: '',
      coef: ['the cost for each hour', 'the fee you pay once', 'the number of hours'], cons: ['the fee you pay once, whatever the time', 'the cost for each hour', 'the total cost'] },
    { say: function (e) { return 'Parking costs ' + e + ' dollars for ' + X('t') + ' hours.'; }, v: 't', unit: 'hour', sign: 1, F: [2, 6], r: [1.5, 2.5, 0.75], total: 'the cost in dollars', post: '',
      coef: ['the cost for each hour parked', 'the charge to enter the car park', 'the number of hours parked'], cons: ['the charge to enter the car park', 'the cost for each hour parked', 'the total cost'] },
    { say: function (e) { return 'A phone bill is ' + e + ' dollars for ' + X('g') + ' gigabytes of data.'; }, v: 'g', unit: 'gigabyte', sign: 1, F: [15, 30], r: [1.5, 2.5, 3.5], total: 'the bill in dollars', post: '',
      coef: ['the cost for each gigabyte', 'the monthly charge before any data', 'the number of gigabytes'], cons: ['the monthly charge before any data', 'the cost for each gigabyte', 'the whole bill'] },
    { say: function (e) { return 'A candle is ' + e + ' cm tall after burning for ' + X('t') + ' hours.'; }, v: 't', unit: 'hour', sign: -1, F: [20, 30], r: [1.5, 2.5, 0.5], total: 'the height', post: 'cm',
      coef: ['how many centimeters the candle burns down each hour', 'the height before it is lit', 'the number of hours'], cons: ['the height before it is lit', 'how many centimeters it burns down each hour', 'the height when it burns out'] },
    { say: function (e) { return 'A gift card has ' + e + ' dollars left after ' + X('w') + ' weeks of buying one snack a week.'; }, v: 'w', unit: 'week', sign: -1, F: [30, 50], r: [2.5, 3.5, 4.5], total: 'the dollars left', post: '',
      coef: ['the amount spent each week', 'the amount on the card at the start', 'the number of weeks'], cons: ['the amount on the card at the start', 'the amount spent each week', 'the amount left at the end'] }
  ];
  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }

  SK['oa-write-expr'] = {
    id: 'oa-write-expr', area: 'OA', name: 'Write and interpret expressions', full: 'Write and interpret expressions',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'Start with 10. What is <b>3 less than 10</b>?',
      choices: ['7', '−7', '13'], ans: 0,
      after: '3 less than 10 is 10 − 3, which is 7, not 3 − 10. "Less than" flips the order of the words. Today: turning words into expressions, and reading what each part means.'
    },
    notes: [
      { text: 'Words become symbols: "twice a number" means 2 × ' + X('n') + ', written 2' + X('n') + '. Build twice a number: two ' + X('n') + '-blocks and no number.',
        manip: { a: 0, c: 0, edit: true },
        blank: { type: 'manip', check: function (s) { return s.a === 2 && s.c === 0 && !s.rev; }, ans: '2n', fill: function (m) { m.set({ a: 2, c: 0, rev: false }); }, no: 'Press + next to n-blocks until there are 2, and keep the number at 0.' },
        keep: '"Twice a number" = 2' + X('n') + ' (the 2 multiplies ' + X('n') + ').' },
      { text: '"5 less than twice a number" starts with 2' + X('n') + ' and takes 5 away. Build it: set the number to −5 to take 5 away.',
        manip: { a: 2, c: 0, edit: true },
        blank: { type: 'manip', check: function (s) { return s.a === 2 && s.c === -5 && !s.rev; }, ans: '2n − 5', fill: function (m) { m.set({ a: 2, c: -5, rev: false }); }, no: 'Keep 2 n-blocks and press − next to Number five times.' },
        keep: '"5 less than twice a number" = 2' + X('n') + ' − 5.' },
      { text: 'Kai writes "5 less than twice a number" as 5 − 2' + X('n') + '. His bar starts with 5 and takes 2' + X('n') + ' away. Is he right?',
        manip: { a: 2, c: 5, rev: true },
        blank: { type: 'choose', choices: ['Yes', 'No: "5 less than 2' + X('n') + '" starts with 2' + X('n') + ', so it is 2' + X('n') + ' − 5'], ans: 1, no: '5 less than 10 is 10 − 5. In the same way, 5 less than 2' + X('n') + ' is 2' + X('n') + ' − 5.' },
        keep: 'Trap: "less than" flips the order. 5 less than 2' + X('n') + ' is 2' + X('n') + ' − 5, not 5 − 2' + X('n') + '.' },
      { text: 'In 4' + X('x') + ' − 7, the coefficient is the number multiplied by the variable.',
        blank: { type: 'type', text: 'The coefficient of ' + X('x') + ' is {{0}}', ans: [4], no: 'The number in front of x.' },
        keep: 'Coefficient: the number times the variable. In 4' + X('x') + ' − 7 it is {{0}}.' },
      { text: 'The constant is the term with no variable. Keep its sign: 4' + X('x') + ' − 7 means 4' + X('x') + ' + (−7).',
        blank: { type: 'choose', choices: ['The constant is 7', 'The constant is −7', 'The constant is ' + X('x')], ans: 1, no: 'It is subtracted, so the constant is −7.' },
        keep: 'Constant: the term with no variable, with its sign. In 4' + X('x') + ' − 7 it is −7.' },
      { text: 'True or false: in 4' + X('x') + ' − 7, ' + X('x') + ' is the coefficient.',
        blank: { type: 'choose', choices: ['True', 'False: ' + X('x') + ' is the variable, and 4 is its coefficient'], ans: 1, no: 'The coefficient is a number; x is the variable.' },
        keep: 'Trap: the variable is not the coefficient. Variable ' + X('x') + ', coefficient 4.' },
      { text: 'A bike rental costs 12 + 3.5' + X('h') + ' dollars for ' + X('h') + ' hours. What do 3 hours cost?',
        blank: { type: 'type', text: '3 hours costs {{0}} dollars', ans: [22.5], no: '3.5 × 3 = 10.5, then 12 + 10.5.' },
        keep: 'In 12 + 3.5' + X('h') + ': 3.5 = dollars per hour, 12 = the fee paid once. 3 hours: {{0}} dollars.' }
    ],
    example: {
      q: 'Write an expression for "6 less than 3 times a number", then name its coefficient and constant.',
      fig: { manip: { a: 3, c: -6 } },
      steps: [
        { type: 'mc', q: 'What does "3 times a number" become?', choices: ['3' + X('n'), X('n') + ' + 3', X('n') + '<sup>3</sup>'], ans: 0, raw: true },
        { type: 'mc', q: 'What does "6 less than" do?', choices: ['Takes 6 away from 3' + X('n'), 'Takes 3' + X('n') + ' away from 6', 'Adds 6'], ans: 0, raw: true },
        { type: 'mc', q: 'Which expression is it?', choices: ['3' + X('n') + ' − 6', '6 − 3' + X('n'), '3(' + X('n') + ' − 6)'], ans: 0, raw: true },
        { type: 'num', q: 'What is the coefficient?', ans: [3] },
        { type: 'num', q: 'What is the constant (keep its sign)?', ans: [-6] }
      ],
      whys: ['"Times" means multiply: 3 × ' + X('n') + ' = 3' + X('n') + '.', '"Less than" flips the order: start with 3' + X('n') + ', then take 6 away.', '<div class="eqln">3' + X('n') + ' − 6</div>',
        'The coefficient multiplies ' + X('n') + ': 3.', '3' + X('n') + ' − 6 = 3' + X('n') + ' + (−6), so the constant is −6.']
    },
    summaryTitle: 'Write and interpret expressions'
  };
})();
