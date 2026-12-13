/* Skill: Two-step equations (oa-two-step).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a balance-scale manipulative (bags of x,
   unit weights and bracketed groups) that tips unless both sides get the same treatment, guided practice in decide /
   do steps, then On your own. Problems are generated fresh each time; every answer is computed by undoing the steps in
   reverse order and then checked a second way (by substituting it back into the original equation). */
(function () {
  'use strict';
  var ID = 'oa-two-step', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var X = '<i class="mv">x</i>';
  function EQ(h) { return '<div class="eqln">' + h + '</div>'; }   // static working lines (the engine loads after the skills)
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  // a number as a student would write it: whole, a short decimal, or a stacked fraction
  function num(v) {
    var r = Math.round(v * 1e9) / 1e9, s = r < 0 ? '−' : '', a = Math.abs(r);
    if (Math.abs(a - Math.round(a)) < 1e-9) return s + Math.round(a);
    if (Math.abs(a * 100 - Math.round(a * 100)) < 1e-7) return s + String(Math.round(a * 100) / 100);
    for (var d = 2; d <= 24; d++) { var n = a * d; if (Math.abs(n - Math.round(n)) < 1e-7) { var g = gcd(Math.round(n), d); return s + frac(Math.round(n) / g, d / g); } }
    return s + String(Math.round(a * 1000) / 1000);
  }
  function par(v) { return v < 0 ? '(' + num(v) + ')' : num(v); }          // wrap a negative when it is substituted
  function xT(a) { return close(a, 1) ? X : close(a, -1) ? '−' + X : num(a) + X; }
  function lin(a, b) {   // a·x + b, written properly: 3x − 4, −2x + 7, x
    if (close(a, 0)) return num(b);
    return xT(a) + (close(b, 0) ? '' : (b < 0 ? ' − ' : ' + ') + num(Math.abs(b)));
  }
  function lhs(p, a, b) { return close(p, 1) ? lin(a, b) : num(p) + '(' + lin(a, b) + ')'; }
  function plus(b) { return (b < 0 ? ' − ' : ' + ') + num(Math.abs(b)); }   // " + 6" or " − 6"
  function shuffle(arr, R) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // a choice step: the right answer first in the list, then shuffled; trap feedback follows each wrong choice
  function mc(right, wrongs, R) {
    var items = [{ t: right, say: null }].concat(wrongs), sh = shuffle(items, R), traps = [];
    sh.forEach(function (it, i) { if (it.say) traps.push({ choice: i, say: it.say }); });
    return { choices: sh.map(function (it) { return it.t; }), ans: sh.indexOf(items[0]), trap: traps };
  }

  /* ---------------- styles (once) ---------------- */
  function css() {
    if (document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.ts-manip{margin:10px 0;max-width:640px}',
      '.ts-scale{container-type:inline-size;position:relative;background:var(--paper,#F7F3E3);color:var(--paperink,#1B1A22);border-radius:12px;overflow:hidden}',
      '.ts-scale svg{display:block;width:100%;height:auto}',
      '.ts-beam{transition:transform .45s ease;transform-origin:240px 130px}',
      '.ts-pan{position:absolute;width:38%;display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-end;gap:.8cqw;transition:bottom .45s ease}',
      '.ts-pan.L{left:.5%;width:42%}.ts-pan.R{right:1.8%}',
      '.ts-bag{display:inline-flex;align-items:center;justify-content:center;min-width:8cqw;height:7.5cqw;padding:0 1cqw;border-radius:9px 9px 15px 15px;background:#8E5BD6;color:#fff;font:600 clamp(12px,4.2cqw,22px) "STIX Two Text",serif;font-style:italic;border:2px solid #4A2C7A;box-sizing:border-box}',
      '.ts-bag.neg{background:#FFFFFF;color:#4A2C7A;border:2px dashed #4A2C7A}',
      '.ts-u{display:inline-flex;align-items:center;justify-content:center;width:4.4cqw;height:4.4cqw;border-radius:4px;background:#FFD86B;border:2px solid #A07A12;color:#1B1A22;font:700 clamp(8px,2.4cqw,13px) var(--mono,monospace);box-sizing:border-box}',
      '.ts-u.neg{background:#F2A49B;border-color:#A8382C}',
      '.ts-wt{display:inline-flex;align-items:center;justify-content:center;min-width:9cqw;height:7.5cqw;padding:0 1.6cqw;border-radius:7px;background:#FFD86B;color:#1B1A22;border:2px solid #A07A12;font:600 clamp(12px,4cqw,20px) "STIX Two Text",serif;box-sizing:border-box;white-space:nowrap}',
      '.ts-wt.neg{background:#F2A49B;border-color:#A8382C}',
      '.ts-grp{display:inline-flex;flex-wrap:wrap;align-items:flex-end;justify-content:center;gap:.6cqw;padding:.6cqw 1cqw;border:2px solid #1B1A22;border-radius:14px;background:rgba(255,255,255,.65);max-width:100%}',
      '.ts-state{position:absolute;right:10px;top:6px;text-align:right;font:600 clamp(10px,2.8cqw,13px) var(--ui,sans-serif);color:#3A3550}',
      '.ts-tabs{display:flex;gap:6px;margin-bottom:6px;flex-wrap:wrap}',
      '.ts-ctl{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px}',
      '.ts-ctl .ts-op[aria-pressed=true]{border-color:var(--marquee);background:#2E2712}',
      '.ts-amt{font:600 17px var(--mono);width:5em;padding:6px 8px;border-radius:10px;border:2px solid var(--line);background:var(--panel2,#F6F3EC);color:var(--ink,#1F1B2D);text-align:center}',
      '.ts-amt:focus{outline:3px solid var(--marquee)}',
      '.ts-read{font-size:15px;margin-top:6px;min-height:1.4em}',
      '.ts-eqs{display:grid;gap:8px;max-width:520px}'
    ].join('\n');
    document.head.appendChild(s);
  }
  function parseAmt(s) {
    s = String(s || '').trim().replace(/[−–]/g, '-').replace(/\s+/g, '');
    var m = s.match(/^(-?\d+)\/(\d+)$/); if (m) return +m[2] ? +m[1] / +m[2] : null;
    return /^-?\d*\.?\d+$/.test(s) ? parseFloat(s) : null;
  }

  /* ---------------- the manipulative: a balance with x-bags, unit weights and bracketed groups ----------------
     An equation p(a·x + b) = c sits on the scale: p groups, each with a bags of x and b unit weights; c on the right.
     cfg: { eqs: [{ p, a, b, c, X }] (X is the hidden solution that sets the tilt), hide (the right side keeps its working,
            e.g. 27 − 6, instead of working it out, so the scale never does a problem's arithmetic), controls, still, noRead } */
  function units(n, cls) {
    var h = '', k = Math.abs(Math.round(n));
    if (close(n, 0)) return '';
    if (close(n, Math.round(n)) && k <= 12) { for (var i = 0; i < k; i++) h += '<span class="ts-u' + (n < 0 ? ' neg' : '') + '" aria-hidden="true">' + (n < 0 ? '−1' : '1') + '</span>'; return h; }
    return '<span class="ts-wt' + (n < 0 ? ' neg' : '') + (cls || '') + '">' + num(n) + '</span>';
  }
  function bags(a) {
    var h = '', k = Math.abs(Math.round(a));
    if (close(a, Math.round(a)) && k >= 1 && k <= 6) { for (var i = 0; i < k; i++) h += '<span class="ts-bag' + (a < 0 ? ' neg' : '') + '">' + (a < 0 ? '−x' : 'x') + '</span>'; return h; }
    return close(a, 0) ? '' : '<span class="ts-bag' + (a < 0 ? ' neg' : '') + '">' + xT(a).replace(/<[^>]+>/g, '') + '</span>';
  }
  function fitScale(w, holder) { var E = window.SFA_ENGINE; if (E && E.fitScale) E.fitScale(w, holder); return w; }
  function scale(e, rText) {
    var L = e.p * (e.a * e.X + e.b), tilt = close(L, e.c) ? 0 : (L > e.c ? -7 : 7);
    var dy = Math.round(Math.sin(tilt * Math.PI / 180) * 140 * 10) / 10;
    var wrap = document.createElement('div'); wrap.className = 'ts-scale';
    var pan = function (cx, d) { return '<g transform="translate(0,' + d + ')"><line x1="' + cx + '" y1="135" x2="' + cx + '" y2="212" stroke="#3B3226" stroke-width="2"/><rect x="' + (cx - 86) + '" y="212" width="172" height="8" rx="4" fill="#3B3226"/></g>'; };
    wrap.innerHTML = '<svg viewBox="0 -40 480 280" aria-hidden="true">' +
      '<polygon points="240,134 212,226 268,226" fill="#6B5A3A"/><rect x="170" y="226" width="140" height="10" rx="4" fill="#6B5A3A"/>' +
      pan(100, -dy) + pan(380, dy) +
      '<g class="ts-beam" style="transform:rotate(' + tilt + 'deg)"><rect x="30" y="126" width="420" height="9" rx="4" fill="#3B3226"/></g>' +
      '<circle cx="240" cy="130" r="7" fill="#C9A23B"/></svg>';
    var pl = document.createElement('div'), pr = document.createElement('div'); pl.className = 'ts-pan L'; pr.className = 'ts-pan R';
    var inner = bags(e.a) + (e.p >= 3 && Math.abs(e.b) > 3 ? '<span class="ts-wt' + (e.b < 0 ? ' neg' : '') + '">' + num(e.b) + '</span>' : units(e.b));
    if (close(e.p, 1)) pl.innerHTML = inner;
    else if (close(e.p, Math.round(e.p)) && e.p > 1 && e.p <= 6) { var g = ''; for (var i = 0; i < e.p; i++) g += '<span class="ts-grp">' + inner + '</span>'; pl.innerHTML = g; }
    else pl.innerHTML = '<span class="ts-wt">' + lhs(e.p, e.a, e.b).replace(/<[^>]+>/g, '') + '</span>';
    pr.innerHTML = rText != null ? '<span class="ts-wt' + (e.c < 0 && !/ /.test(rText) ? ' neg' : '') + '">' + rText + '</span>' : units(e.c);
    pl.style.bottom = 'calc(' + (10.2 + dy / 2.8) + '% + 2px)'; pr.style.bottom = 'calc(' + (10.2 - dy / 2.8) + '% + 2px)';
    wrap.appendChild(pl); wrap.appendChild(pr);
    var lab = document.createElement('div'); lab.className = 'ts-state'; lab.textContent = tilt ? 'Tipped: the two sides are not equal.' : 'Level: both sides are equal.'; wrap.appendChild(lab);
    wrap.setAttribute('role', 'img');
    wrap.setAttribute('aria-label', ('Balance: ' + lhs(e.p, e.a, e.b) + ' on the left, ' + (rText != null ? rText : num(e.c)) + ' on the right. ').replace(/<[^>]+>/g, '') + lab.textContent);
    return wrap;
  }
  function manip(cfg) {
    cfg = cfg || {}; css();
    var eqs = (cfg.eqs || [{ p: 1, a: 2, b: 3, c: 11, X: 4 }]).map(function (e) { return { p: e.p == null ? 1 : e.p, a: e.a, b: e.b || 0, c: e.c, X: e.X, rs: num(e.c) }; });
    var node = document.createElement('div'); node.className = 'ts-manip';
    if (cfg.still || cfg.controls === false) {   // a still picture of each equation: no buttons, no readout
      var g = document.createElement('div'); g.className = 'ts-eqs'; eqs.forEach(function (e) { g.appendChild(fitScale(scale(e, cfg.hide ? e.rs : null))); }); node.appendChild(g);
      return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } };
    }
    var cur = 0, op = '−', locked = false, hist = [], start = JSON.parse(JSON.stringify(eqs)), msg = '';
    var tabs = document.createElement('div'); tabs.className = 'ts-tabs';
    var pic = document.createElement('div'), read = document.createElement('div'); read.className = 'ts-read'; read.setAttribute('aria-live', 'polite');
    var ctl = document.createElement('div'); ctl.className = 'ts-ctl';
    if (eqs.length > 1) node.appendChild(tabs);
    node.appendChild(pic); node.appendChild(ctl); node.appendChild(read);
    function bal(e) { return close(e.p * (e.a * e.X + e.b), e.c); }
    function solved(e) { return close(e.p, 1) && close(e.a, 1) && close(e.b, 0) && bal(e); }
    function draw() {
      var e = eqs[cur];
      tabs.innerHTML = '';
      if (eqs.length > 1) eqs.forEach(function (_, i) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = 'Equation ' + (i + 1); b.setAttribute('aria-pressed', i === cur ? 'true' : 'false'); if (i === cur) b.style.borderColor = 'var(--marquee)'; b.onclick = function () { cur = i; msg = ''; draw(); }; tabs.appendChild(b); });
      pic.innerHTML = ''; pic.appendChild(fitScale(scale(e, cfg.hide ? e.rs : null), pic));
      dist.hidden = close(e.p, 1);
      var eqH = lhs(e.p, e.a, e.b) + ' = ' + (cfg.hide ? e.rs : num(e.c));
      if (cfg.noRead) read.innerHTML = '';
      else read.innerHTML = (msg ? msg + ' ' : '') + 'Now: <b>' + eqH + '</b>. ' + (bal(e) ? (solved(e) ? '✓ ' + X + ' is alone and the scale is level.' : 'Level.') : '⚠ Tipped: undo that, and do the same to both sides.');
      ctl.style.display = locked ? 'none' : '';
    }
    function say(m) { msg = m; draw(); }
    function apply(side) {
      var a = parseAmt(amt.value), e = eqs[cur];
      if (a == null) { say('Type an amount first, like 3 or 4.'); amt.focus(); return; }
      if (op === '÷' && close(a, 0)) { say('You can\'t divide by 0.'); return; }
      var aT = num(a), before = JSON.stringify(eqs);
      if (side !== 'R') {   // the left side
        if (op === '+' || op === '−') {
          if (!close(e.p, 1)) { say('The units on the left are locked inside the brackets. Split the groups (÷ ' + num(e.p) + ') or distribute first.'); return; }
          e.b = op === '+' ? e.b + a : e.b - a;
        } else {
          if (!close(e.p, 1) && close(e.p / a, Math.round(e.p / a))) e.p = e.p / a;
          else if (close(e.p, 1) && close(e.a / a, Math.round(e.a / a)) && close(e.b / a, Math.round(e.b / a))) { e.a = e.a / a; e.b = e.b / a; }
          else { say('The left side can\'t be shared into ' + aT + ' equal groups yet. Take the loose units off first.'); return; }
        }
      }
      if (side !== 'L') {
        var wrapped = / /.test(e.rs) && op === '÷' ? '(' + e.rs + ')' : e.rs;
        e.c = op === '+' ? e.c + a : op === '−' ? e.c - a : e.c / a;
        e.rs = wrapped + ' ' + op + ' ' + (a < 0 ? '(' + aT + ')' : aT);
      }
      hist.push(before);
      say((op === '+' ? 'Added ' : op === '−' ? 'Took away ' : 'Split into equal groups: divided by ') + aT + (side === 'B' ? ' on both sides.' : side === 'L' ? ' on the left side only.' : ' on the right side only.'));
    }
    var opBtns = ['+', '−', '÷'].map(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small ts-op'; b.textContent = o;
      b.setAttribute('aria-label', { '+': 'add', '−': 'take away', '÷': 'divide by (split into equal groups)' }[o]); b.setAttribute('aria-pressed', o === op ? 'true' : 'false');
      b.onclick = function () { op = o; opBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); amt.focus(); }; ctl.appendChild(b); return b;
    });
    var amt = document.createElement('input'); amt.type = 'text'; amt.className = 'ts-amt'; amt.setAttribute('inputmode', 'decimal'); amt.setAttribute('aria-label', 'Amount'); amt.placeholder = 'amount'; ctl.appendChild(amt);
    amt.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') apply('B'); });
    [['Both sides', 'B'], ['Left only', 'L'], ['Right only', 'R']].forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small' + (x[1] === 'B' ? ' primary' : ''); b.textContent = x[0]; b.onclick = function () { apply(x[1]); }; ctl.appendChild(b); });
    var dist = document.createElement('button'); dist.type = 'button'; dist.className = 'btn small'; dist.textContent = '⤢ Distribute';
    dist.onclick = function () { var e = eqs[cur]; if (close(e.p, 1)) return; hist.push(JSON.stringify(eqs)); var p = e.p; e.a *= p; e.b *= p; e.p = 1; say('Distributed: ' + num(p) + ' times the ' + X + ' and ' + num(p) + ' times the units.'); };
    ctl.appendChild(dist);
    var ub = document.createElement('button'); ub.type = 'button'; ub.className = 'btn small'; ub.textContent = '↶ Undo'; ub.onclick = function () { if (hist.length) { eqs = JSON.parse(hist.pop()); say(''); } }; ctl.appendChild(ub);
    var rb = document.createElement('button'); rb.type = 'button'; rb.className = 'btn small'; rb.textContent = '⟲ Start over'; rb.onclick = function () { eqs = JSON.parse(JSON.stringify(start)); hist = []; say(''); }; ctl.appendChild(rb);
    draw();
    return { node: node,
      get: function () { var e = eqs[cur]; return { p: e.p, a: e.a, b: e.b, c: e.c, balanced: bal(e), solved: solved(e), changed: hist.length }; },
      set: function (o) { if (locked) return; var e = eqs[cur]; for (var k in o) e[k] = o[k]; e.rs = num(e.c); msg = ''; draw(); },
      lock: function () { locked = true; draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): a·x + b = c with whole numbers. level 2 (Developed): 3(x + 4) = 27 and −2x + 7 = 19.
     level 3 (Deep, stretch): a story that becomes (n/d)(x + q) = r; write it, then solve it. */
  var FR = [[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 8], [5, 8]];
  function gen(level, R) {
    var eq = E().eq;
    if (level === 1) {
      var a = R.i(2, 9), x = R.i(1, 12), b = R.i(1, 15) * (R.f() < .5 ? -1 : 1);
      if (a * x + b <= 0) b = -b;
      var c = a * x + b, m = c - b, L = lin(a, b), und = b > 0 ? 'Subtract ' + b + ' from both sides' : 'Add ' + (-b) + ' to both sides';
      var s1 = mc(und, [
        { t: 'Divide only ' + xT(a) + ' by ' + a, say: 'Dividing only the ' + X + '-term leaves the' + plus(b) + ' untouched, so the sides stop being equal. Undo the' + plus(b) + ' first.' },
        { t: b > 0 ? 'Add ' + b + ' to both sides' : 'Subtract ' + (-b) + ' from both sides', say: 'That piles more on instead of undoing it. Use the inverse operation.' }], R);
      var s3 = mc('Divide both sides by ' + a, [
        { t: 'Subtract ' + a + ' from both sides', say: xT(a) + ' means ' + a + ' times ' + X + ', so subtracting ' + a + ' does not undo it.' },
        { t: 'Multiply both sides by ' + a, say: 'Multiplying makes it ' + (a * a) + X + '. Undo × ' + a + ' with ÷ ' + a + '.' }], R);
      return {
        q: 'Solve ' + L + ' = ' + c + '.', fig: { manip: { eqs: [{ p: 1, a: a, b: b, c: c, X: x }], hide: true } },
        steps: [
          { kind: 'decide', key: 'ts-first', type: 'mc', q: 'What do you undo first in ' + L + ' = ' + c + '?', choices: s1.choices, ans: s1.ans, trap: s1.trap,
            hint: X + ' was multiplied by ' + a + ' and then ' + (b > 0 ? b + ' was added' : (-b) + ' was taken away') + '. Undo in reverse order, on both sides.',
            why: 'Undo in reverse order: the' + plus(b) + ' was done last, so undo it first, on both sides.' },
          { kind: 'do', type: 'num', q: 'What does it look like now? ' + xT(a) + ' = ?', ans: [m], lab: xT(a) + ' =',
            hint: 'Do the same thing to ' + c + ' on the right side.', why: eq(xT(a) + ' = ' + c + (b > 0 ? ' − ' + b : ' + ' + (-b))) + eq(xT(a) + ' = ' + m),
            trap: { v: [c + b], say: 'That does the opposite to the right side. Whatever you do to the left, do the same to the right.' } },
          { kind: 'decide', key: 'ts-div', type: 'mc', q: 'Now ' + xT(a) + ' = ' + m + '. What gets ' + X + ' alone?', choices: s3.choices, ans: s3.ans, trap: s3.trap,
            hint: xT(a) + ' means ' + a + ' times ' + X + '. What undoes multiplying?', why: 'Division undoes multiplication: divide both sides by ' + a + '.' },
          { kind: 'do', type: 'num', final: 1, lab: X + ' =', q: 'So ' + X + ' = ?', ans: [x], hint: 'Share ' + m + ' equally into ' + a + ' groups.',
            why: eq(X + ' = ' + frac(m, a)) + eq(X + ' = ' + x),
            trap: { v: [m * a, m - a, c / a - b].filter(function (w) { return !close(w, x); }), say: 'Check the operation: ' + xT(a) + ' = ' + m + ' means ' + a + ' groups make ' + m + ', so divide.' } },
          { kind: 'do', type: 'num', q: 'Check: put ' + X + ' = ' + x + ' back into ' + L + '. What does it equal?', ans: [c], hint: 'Multiply ' + a + ' × ' + x + ' first, then' + (b > 0 ? ' add ' + b : ' subtract ' + (-b)) + '.',
            why: eq(a + '(' + x + ')' + plus(b) + ' = ' + c) + 'It matches the right side, so ' + X + ' = ' + x + ' ✓' }
        ],
        verify: function () { return a * x + b === c && close((c - b) / a, x); }
      };
    }
    if (level === 2) {
      var p = R.i(2, 6), q = R.i(1, 9) * (R.f() < .35 ? -1 : 1), x1 = R.i(-5, 10); if (x1 + q === 0) x1++;
      var r = p * (x1 + q), g1 = x1 + q;
      var A = R.i(2, 6), B = R.i(1, 12), x2 = R.i(-8, 8); if (x2 === 0) x2 = 3;
      var C = -A * x2 + B, m2 = C - B;
      var E1 = lhs(p, 1, q) + ' = ' + r, E2 = lin(-A, B) + ' = ' + C;
      var d1 = mc('Divide both sides by ' + p, [
        { t: (q > 0 ? 'Subtract ' + q + ' from' : 'Add ' + (-q) + ' to') + ' both sides', say: 'The ' + num(q) + ' is inside the brackets, so it is multiplied by ' + p + ' too. Split the ' + p + ' groups first (or distribute to every term).' },
        { t: 'Distribute only to ' + X + ': ' + xT(p) + plus(q) + ' = ' + r, say: 'Distribute to every term in the brackets: ' + p + '(' + lin(1, q) + ') = ' + xT(p) + plus(p * q) + ', not ' + xT(p) + plus(q) + '.' }], R);
      var d2 = mc((q > 0 ? 'Subtract ' + q + ' from' : 'Add ' + (-q) + ' to') + ' both sides', [
        { t: (q > 0 ? 'Add ' + q + ' to' : 'Subtract ' + (-q) + ' from') + ' both sides', say: 'That does the same operation again. Use the inverse.' },
        { t: 'Divide both sides by ' + Math.abs(q), say: 'The ' + num(q) + ' is added, not multiplied. Undo adding with subtracting.' }], R);
      var d3 = mc('Subtract ' + B + ' from both sides', [
        { t: 'Divide only ' + xT(-A) + ' by ' + (-A === -1 ? '−1' : '−' + A), say: 'Dividing only the ' + X + '-term leaves the + ' + B + ' untouched. Undo the + ' + B + ' first.' },
        { t: 'Add ' + B + ' to both sides', say: 'That piles more on. Undo + ' + B + ' with − ' + B + '.' }], R);
      var d4 = mc('Divide both sides by −' + A, [
        { t: 'Divide both sides by ' + A, say: 'The coefficient is −' + A + ', sign and all. Dividing by ' + A + ' leaves −' + X + ', not ' + X + '.' },
        { t: 'Add ' + A + ' to both sides', say: xT(-A) + ' means −' + A + ' times ' + X + '. Undo multiplying with dividing.' }], R);
      return {
        q: 'Solve each equation.<br>Equation 1: ' + E1 + '&nbsp;&nbsp;&nbsp; Equation 2: ' + E2,
        fig: { manip: { eqs: [{ p: p, a: 1, b: q, c: r, X: x1 }, { p: 1, a: -A, b: B, c: C, X: x2 }], hide: true } },
        steps: [
          { kind: 'decide', key: 'ts-brk', type: 'mc', q: 'Equation 1: ' + E1 + '. What is a good first move?', choices: d1.choices, ans: d1.ans, trap: d1.trap,
            hint: p + '(' + lin(1, q) + ') means ' + p + ' equal groups of (' + lin(1, q) + '). On the scale, split the groups.',
            why: 'Dividing both sides by ' + p + ' leaves one group: ' + lin(1, q) + '. (Distributing every term, ' + xT(p) + plus(p * q) + ' = ' + r + ', works too.)' },
          { kind: 'do', type: 'num', lab: lin(1, q) + ' =', q: 'What does it look like now? ' + lin(1, q) + ' = ?', ans: [g1], hint: 'Share ' + r + ' into ' + p + ' equal groups.',
            why: eq(lin(1, q) + ' = ' + frac(num(r), p)) + eq(lin(1, q) + ' = ' + num(g1)),
            trap: { v: [r - q, r * p].filter(function (w) { return !close(w, g1); }), say: 'Divide the whole right side by ' + p + ': ' + num(r) + ' ÷ ' + p + '.' } },
          { kind: 'decide', key: 'ts-undo-q', type: 'mc', q: 'Now ' + lin(1, q) + ' = ' + num(g1) + '. What next?', choices: d2.choices, ans: d2.ans, trap: d2.trap,
            hint: 'What undoes' + plus(q) + '?', why: 'Use the inverse on both sides to leave ' + X + ' alone.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Equation 1: ' + X + ' =', q: 'So ' + X + ' = ?', ans: [x1], hint: 'Do it to ' + num(g1) + '.',
            why: eq(X + ' = ' + num(g1) + (q > 0 ? ' − ' + q : ' + ' + (-q))) + eq(X + ' = ' + num(x1)) + 'Check: ' + p + '(' + num(x1) + plus(q) + ') = ' + p + '(' + num(g1) + ') = ' + r + ' ✓',
            trap: { v: [g1 + q, r / p, (r - q) / p].filter(function (w) { return !close(w, x1); }), say: 'Undo the' + plus(q) + ' with the inverse, and make sure you divided all of ' + num(r) + ' by ' + p + '.' } },
          { kind: 'decide', key: 'ts-neg-first', type: 'mc', q: 'Equation 2: ' + E2 + '. What do you undo first?', choices: d3.choices, ans: d3.ans, trap: d3.trap,
            hint: X + ' was multiplied by −' + A + ' and then ' + B + ' was added. Undo in reverse order.', why: 'The + ' + B + ' was done last, so undo it first: subtract ' + B + ' from both sides.' },
          { kind: 'do', type: 'num', lab: xT(-A) + ' =', q: 'What does it look like now? ' + xT(-A) + ' = ?', ans: [m2], hint: 'Take ' + B + ' away from ' + num(C) + '. Watch the sign.',
            why: eq(xT(-A) + ' = ' + num(C) + ' − ' + B) + eq(xT(-A) + ' = ' + num(m2)),
            trap: { v: [C + B, B - C].filter(function (w) { return !close(w, m2); }), say: 'Subtract ' + B + ' from the right side: ' + num(C) + ' − ' + B + '.' } },
          { kind: 'decide', key: 'ts-neg-div', type: 'mc', q: 'Now ' + xT(-A) + ' = ' + num(m2) + '. What gets ' + X + ' alone?', choices: d4.choices, ans: d4.ans, trap: d4.trap,
            hint: 'The number multiplying ' + X + ' is −' + A + ', including its sign.', why: 'Divide both sides by −' + A + ': the whole coefficient, sign included.' },
          { kind: 'do', type: 'num', final: 1, lab: 'Equation 2: ' + X + ' =', q: 'So ' + X + ' = ?', ans: [x2], hint: 'Divide ' + num(m2) + ' by −' + A + '. Same signs give a positive, different signs a negative.',
            why: eq(X + ' = ' + frac(num(m2), '−' + A)) + eq(X + ' = ' + num(x2)) + 'Check: −' + A + '(' + num(x2) + ') + ' + B + ' = ' + num(C) + ' ✓',
            trap: { v: [-x2].filter(function (w) { return !close(w, x2); }), say: 'Sign error: you divided by ' + A + ' instead of −' + A + ' (or lost a negative). Check: −' + A + '(' + num(-x2) + ')' + ' + ' + B + ' is not ' + num(C) + '.' } }
        ],
        verify: function () { return p * (x1 + q) === r && -A * x2 + B === C && close(r / p - q, x1) && close((C - B) / -A, x2); }
      };
    }
    // level 3: a story that becomes (n/d)(x + q) = r
    var f = R.pick(FR), n = f[0], d = f[1], T, qq, xx, rr, fr = frac(n, d), rc = frac(d, n), story, unit;
    qq = R.i(2, 15); T = d * R.i(Math.ceil((qq + 1) / d), Math.ceil((qq + 1) / d) + 6); xx = T - qq; rr = n * T / d;
    var kind = R.pick(['jar', 'tank', 'number']);
    if (kind === 'jar') { story = 'Leo adds <b>$' + qq + '</b> to the money in his jar. Then he gives ' + fr + ' of the total to a food bank. The food bank gets <b>$' + rr + '</b>. How much was in the jar to start? Let ' + X + ' be that amount in dollars.'; unit = ''; }
    else if (kind === 'tank') { story = 'A tank has some water in it. <b>' + qq + ' litres</b> are poured in. Then ' + fr + ' of all the water is used to fill a pond, which takes <b>' + rr + ' litres</b>. How much water was in the tank at the start? Let ' + X + ' be that amount in litres.'; unit = 'litres'; }
    else { story = 'Add <b>' + qq + '</b> to a number. Then take ' + fr + ' of the result. You get <b>' + rr + '</b>. What is the number? Let ' + X + ' be the number.'; unit = ''; }
    var right = fr + '(' + X + ' + ' + qq + ') = ' + rr;
    var w1 = mc(right, [
      { t: fr + X + ' + ' + qq + ' = ' + rr, say: 'Without brackets only ' + X + ' is multiplied by ' + fr + ', but the story takes ' + fr + ' of the <i>total</i>, ' + X + ' + ' + qq + '.' },
      { t: X + ' + ' + qq + ' = ' + fr + ' × ' + rr, say: rr + ' is ' + fr + ' of the total, so the total is bigger than ' + rr + ', not ' + fr + ' of it.' }], R);
    var w2 = mc('Multiply both sides by ' + rc, [
      { t: 'Subtract ' + qq + ' from both sides', say: 'The ' + qq + ' is inside the brackets, multiplied by ' + fr + '. Undo the ' + fr + ' first.' },
      { t: 'Multiply both sides by ' + fr, say: 'That takes ' + fr + ' again. Multiply by the reciprocal, ' + rc + ', so ' + fr + ' × ' + rc + ' = 1.' }], R);
    return {
      q: story,
      steps: [
        { kind: 'decide', key: 'ts-write', type: 'mc', q: 'Which equation fits the story?', choices: w1.choices, ans: w1.ans, trap: w1.trap,
          hint: 'What is ' + fr + ' taken of: just ' + X + ', or the total after adding ' + qq + '?', why: 'The total is ' + X + ' + ' + qq + ', and ' + fr + ' of the total is ' + rr + ': ' + right + '.' },
        { kind: 'decide', key: 'ts-recip', type: 'mc', q: 'What do you do first to solve ' + right + '?', choices: w2.choices, ans: w2.ans, trap: w2.trap,
          hint: 'Undo in reverse order. The last thing done was taking ' + fr + ' of the total.', why: 'Multiply both sides by the reciprocal, ' + rc + ': ' + fr + ' × ' + rc + ' = 1, which leaves ' + X + ' + ' + qq + '.' },
        { kind: 'do', type: 'num', lab: X + ' + ' + qq + ' =', q: 'What does it look like now? ' + X + ' + ' + qq + ' = ?', ans: [T], hint: rr + ' × ' + rc + ': divide by ' + n + ', then multiply by ' + d + '.',
          why: eq(X + ' + ' + qq + ' = ' + rr + ' × ' + rc) + eq(X + ' + ' + qq + ' = ' + T),
          trap: { v: [rr * n / d, rr - qq].filter(function (w) { return !close(w, T); }), say: 'Multiply ' + rr + ' by the reciprocal ' + rc + ', not by ' + fr + '.' } },
        { kind: 'do', type: 'num', final: 1, lab: X + ' =', unit: unit, q: 'So ' + X + ' = ?', ans: [xx], hint: 'Undo the + ' + qq + '.',
          why: eq(X + ' = ' + T + ' − ' + qq) + eq(X + ' = ' + xx),
          trap: { v: [T + qq, rr - qq, rr * d / n].filter(function (w) { return !close(w, xx); }), say: 'Two steps: multiply by ' + rc + ', then subtract ' + qq + ' from both sides.' } },
        { kind: 'do', type: 'num', q: 'Check: ' + fr + '(' + xx + ' + ' + qq + ') = ?', ans: [rr], hint: xx + ' + ' + qq + ' first, then take ' + fr + ' of it.',
          why: eq(fr + '(' + xx + ' + ' + qq + ') = ' + fr + ' × ' + T) + eq(fr + ' × ' + T + ' = ' + rr) + 'It matches the story ✓' }
      ],
      verify: function () { return close(n / d * (xx + qq), rr) && close(rr * d / n - qq, xx) && xx > 0; }
    };
  }

  // each why is one block, so several lines of working stack in a column in the full solution
  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }
  SK[ID] = {
    id: ID, area: 'OA', name: 'Two-step equations', full: 'Two-step equations',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'The scale is level. Each bag holds the same number of marbles, and every small block is 1 marble. How many marbles are in each bag?',
      fig: { manip: { eqs: [{ p: 1, a: 3, b: 2, c: 14, X: 4 }], controls: false } },
      choices: ['4', '12', '16'], ans: 0,
      after: '4. You took the 2 loose blocks off <b>both</b> sides (12 left), then shared 12 among the 3 bags. Undo the adding, then the multiplying: that is how you solve a two-step equation.'
    },
    notes: [
      { text: 'This scale shows 2' + X + ' + 3 = 11. Choose −, type 3 and press <b>Both sides</b>, so only the bags are left on the left.',
        manip: { eqs: [{ p: 1, a: 2, b: 3, c: 11, X: 4 }] },
        blank: { type: 'manip', check: function (s) { return close(s.p, 1) && close(s.a, 2) && close(s.b, 0) && s.balanced; }, ans: '2x = 8', fill: function (m) { m.set({ b: 0, c: 8 }); }, no: 'Choose −, type 3 and press Both sides. The scale must stay level.' },
        keep: 'Take the loose units off <b>both</b> sides first: 2' + X + ' + 3 = 11 becomes 2' + X + ' = 8.' },
      { text: 'Now 2 bags balance 8. Choose ÷, type 2 and press <b>Both sides</b> to split each side into 2 equal groups.',
        manip: { eqs: [{ p: 1, a: 2, b: 0, c: 8, X: 4 }] },
        blank: { type: 'type', text: 'x = {{0}}', ans: [4], no: '8 shared into 2 equal groups is 4.' },
        keep: 'Then split both sides into equal groups: 2' + X + ' = 8 gives ' + X + ' = {{0}}.' },
      { text: '2' + X + ' + 3 means "times 2, then add 3", so you undo in <b>reverse order</b>. To solve 5' + X + ' − 4 = 21, what do you undo first?',
        blank: { type: 'choose', choices: ['The − 4: add 4 to both sides', 'The × 5: divide 5' + X + ' by 5'], ans: 0, no: 'The − 4 was done last, so it comes off first.' },
        keep: 'Undo in reverse order: first the + or −, then the × or ÷.' },
      { text: 'Ana solves 3' + X + ' + 6 = 27 by dividing first and writes ' + X + ' + 6 = 9, so ' + X + ' = 3. What went wrong?',
        blank: { type: 'choose', choices: ['Nothing: ' + X + ' = 3 is right', 'She divided only 3' + X + ' by 3. Subtract 6 first: 3' + X + ' = 21, so ' + X + ' = 7'], ans: 1, no: 'Check: 3(3) + 6 = 15, not 27. Dividing must divide every term.' },
        keep: 'Trap: dividing only the ' + X + '-term. Undo the + 6 first (or divide <i>every</i> term).' },
      { text: 'In −2' + X + ' + 7 = 19, subtracting 7 from both sides gives −2' + X + ' = 12. Divide both sides by −2, sign and all.',
        blank: { type: 'type', text: 'x = {{0}}', ans: [-6], no: '12 ÷ (−2) = −6: a positive divided by a negative is negative.' },
        keep: '−2' + X + ' = 12: divide by −2, so ' + X + ' = {{0}}. Trap: dividing by 2 loses the sign.' },
      { text: 'This scale shows 3(' + X + ' + 4) = 27: 3 equal groups of (' + X + ' + 4). Choose ÷, type 3 and press <b>Both sides</b>.',
        manip: { eqs: [{ p: 3, a: 1, b: 4, c: 27, X: 5 }] },
        blank: { type: 'type', text: 'x + 4 = {{0}}', ans: [9], no: '27 shared into 3 groups is 9, so one group, ' + X + ' + 4, balances 9.' },
        keep: '3(' + X + ' + 4) = 27: divide both sides by 3, so ' + X + ' + 4 = {{0}} and ' + X + ' = 5.' },
      { text: 'You can also distribute first: the 3 multiplies <b>both</b> terms in the brackets. Which is right? (Try ⤢ Distribute on the scale.)',
        manip: { eqs: [{ p: 3, a: 1, b: 4, c: 27, X: 5 }] },
        blank: { type: 'choose', choices: ['3(' + X + ' + 4) = 3' + X + ' + 12', '3(' + X + ' + 4) = 3' + X + ' + 4'], ans: 0, no: '3 groups of (' + X + ' + 4) hold 3 bags and 3 × 4 = 12 units.' },
        keep: 'Distribute to every term: 3(' + X + ' + 4) = 3' + X + ' + 12, not 3' + X + ' + 4.' },
      { text: 'Always check by putting your answer back in. Is ' + X + ' = 5 right for 3(' + X + ' + 4) = 27?',
        blank: { type: 'type', text: '3(5 + 4) = {{0}}', ans: [27], no: '5 + 4 = 9, and 3 × 9 = 27.' },
        keep: 'Check: 3(5 + 4) = {{0}}, so ' + X + ' = 5 is right.' }
    ],
    example: {
      q: 'Solve −3' + X + ' + 5 = 26.',
      fig: { manip: { eqs: [{ p: 1, a: -3, b: 5, c: 26, X: -7 }], hide: true } },
      steps: [
        { type: 'mc', q: 'What do you undo first?', choices: ['Subtract 5 from both sides', 'Divide only −3' + X + ' by −3', 'Add 5 to both sides'], ans: 0 },
        { type: 'num', q: '−3' + X + ' = ?', ans: [21] },
        { type: 'mc', q: 'What next?', choices: ['Divide both sides by −3', 'Divide both sides by 3', 'Add 3 to both sides'], ans: 0 },
        { type: 'num', q: X + ' = ?', ans: [-7] },
        { type: 'num', q: 'Check: −3(−7) + 5 = ?', ans: [26] }
      ],
      whys: ['The + 5 was done last, so undo it first, on both sides.',
        EQ('−3' + X + ' = 26 − 5') + EQ('−3' + X + ' = 21'),
        'The coefficient is −3, sign and all, so divide both sides by −3.',
        EQ(X + ' = ' + frac(21, '−3')) + EQ(X + ' = −7'),
        EQ('−3(−7) + 5 = 26') + 'It matches the right side ✓']
    },
    summaryTitle: 'Two-step equations'
  };
})();
