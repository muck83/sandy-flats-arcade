/* Skill: Equivalent expressions: combine like terms, distribute, factor (oa-equivalent).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with algebra tiles (combine like terms with
   zero pairs, open k groups of a bracket to distribute, split tiles into equal groups to factor, and a test-a-value strip
   that shows two expressions are equivalent when they match), guided practice in decide / do steps, then On your own.
   Problems are generated fresh each time; every answer is computed from coefficient lists and checked a second,
   independent way by evaluating the question and the answer at several values of x. */
(function () {
  'use strict';
  var ID = 'oa-equivalent', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var X = v('x');
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function num(x) {
    var r = Math.round(x * 1e9) / 1e9, s = r < 0 ? '−' : '', a = Math.abs(r);
    if (close(a, Math.round(a))) return s + Math.round(a);
    for (var d = 2; d <= 24; d++) { var n = a * d; if (Math.abs(n - Math.round(n)) < 1e-6) { var g = gcd(Math.round(n), d); return s + frac(Math.round(n) / g, d / g); } }
    return s + String(Math.round(a * 1000) / 1000);
  }
  function par(x) { return x < 0 ? '(' + num(x) + ')' : num(x); }
  function xp(d) { return d === 0 ? '' : d === 1 ? X : X + '<sup>' + d + '</sup>'; }
  // a polynomial from coefficients [c0, c1, c2], highest power first: 2x² − x + 5
  function poly(c) {
    var s = '';
    for (var k = c.length - 1; k >= 0; k--) {
      var co = c[k]; if (!co || close(co, 0)) continue;
      var mag = Math.abs(co), body = (close(mag, 1) && k > 0) ? xp(k) : num(mag) + xp(k);
      s += s ? (co < 0 ? ' − ' : ' + ') + body : (co < 0 ? '−' : '') + body;
    }
    return s || '0';
  }
  // an expression from parts: { k, c } is k(c) (a bracket), { c } is plain terms; joined with proper signs
  function kTxt(k) { return close(k, 1) ? '' : close(k, -1) ? '−' : num(k); }
  function expr(parts, showOne) {
    var s = '';
    parts.forEach(function (p, i) {
      var t;
      if (p.k != null) {
        var kk = (showOne && close(p.k, 1)) ? '1' : kTxt(p.k);
        t = kk + '(' + poly(p.c) + ')';
      } else t = poly(p.c);
      if (i === 0) s = t; else s += t.charAt(0) === '−' ? ' − ' + t.slice(1) : ' + ' + t;
    });
    return s;
  }
  function total(parts) { var r = [0, 0, 0]; parts.forEach(function (p) { var k = p.k != null ? p.k : 1; p.c.forEach(function (co, i) { r[i] += k * co; }); }); return r.map(function (x) { return Math.round(x * 1e9) / 1e9; }); }
  function val(parts, x) { return parts.reduce(function (s, p) { var k = p.k != null ? p.k : 1; return s + k * p.c.reduce(function (t, co, i) { return t + co * Math.pow(x, i); }, 0); }, 0); }
  function valC(c, x) { return c.reduce(function (t, co, i) { return t + co * Math.pow(x, i); }, 0); }
  function nz(R, lo, hi) { var n = 0; while (!n) n = R.i(lo, hi); return n; }
  function mc(R, right, wrongs) {
    var seen = {}, items = [{ t: right, say: null }].concat(wrongs).filter(function (it) { var k = String(it.t); if (seen[k]) return false; seen[k] = 1; return true; });
    for (var i = items.length - 1; i > 0; i--) { var j = R.i(0, i), tmp = items[i]; items[i] = items[j]; items[j] = tmp; }
    var traps = []; items.forEach(function (it, k) { if (it.say) traps.push({ choice: k, say: it.say }); });
    return { choices: items.map(function (it) { return it.t; }), ans: items.findIndex(function (it) { return it.t === right; }), trap: traps };
  }

  /* ---------------- styles (once) ---------------- */
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.eqv-manip{margin:10px 0;max-width:640px;background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;padding:10px 12px}',
      '.eqv-lab{font:600 21px "STIX Two Text","Cambria Math","Times New Roman",serif;text-align:center;margin:2px 0 6px;min-height:30px}',
      '.eqv-lab .mv{color:inherit}.eqv-lab sup{font-size:.62em}',
      '.eqv-area{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:center;gap:8px;min-height:120px;padding:6px;border:1.5px dashed #B9B09A;border-radius:10px;align-content:center}',
      '.eqv-grp{display:inline-flex;flex-wrap:wrap;align-items:flex-end;gap:3px;padding:5px 6px;border:2px solid #1B1A22;border-radius:10px;background:rgba(255,255,255,.7);max-width:46%}',
      '.eqv-grp.opp{border-style:dashed;border-color:#A3271B}',
      '.eqv-loose{display:inline-flex;flex-wrap:wrap;align-items:flex-end;gap:3px;padding:3px}',
      '.eqv-sep{font:600 20px "STIX Two Text",serif;align-self:center;color:#3A3550}',
      '.eqv-t{display:inline-block;border:1.5px solid #1B1A22;border-radius:3px;box-sizing:border-box}',
      '.eqv-t.d2{width:38px;height:38px;background:#5B8FD6}.eqv-t.d1{width:12px;height:38px;background:#4FB286}.eqv-t.d0{width:12px;height:12px;background:#F2C94C}',
      '.eqv-t.neg{background:#E07A6E}.eqv-t.gone{opacity:.22}',
      '.eqv-key{font-size:13px;color:#4A4458;margin:4px 0 2px;text-align:center}',
      '.eqv-btns{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;margin-top:6px}',
      '.eqv-btns .btn{background:#fff;color:#1B1A22;border-color:#B9B09A}.eqv-btns .btn:disabled{opacity:.45}',
      '.eqv-step{display:inline-flex;align-items:center;gap:4px;font:600 14px var(--ui,sans-serif)}',
      '.eqv-step b{min-width:1.6em;text-align:center;font:700 17px var(--mono,monospace)}',
      '.eqv-test{margin-top:6px;padding:6px 8px;border-radius:8px;background:#F2ECDB;font-size:15px;line-height:1.5}',
      '.eqv-read{font-size:15px;line-height:1.45;margin-top:6px;min-height:2.9em}.eqv-read b{color:#1F4F8A}',
      '.eqv-ok{color:#1C6B3C;font-weight:700}.eqv-bad{color:#A3271B;font-weight:700}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: algebra tiles ----------------
     mode 'expr': { parts: [{ k, c }, { c }...] (k(c) is k groups of a bracket; c = [c0, c1, c2]), kLive (a groups stepper),
                    test (a test-a-value strip: the original against the tiles now), cmp (parts to compare against instead) }
     mode 'factor': { p, q (the tiles p·x + q), g (groups) }: split the tiles into g equal groups.
     cfg.parts2: [cfg, cfg] shows two at once. still / noRead (On your own): the setup only, no buttons, no readout. */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var node = document.createElement('div'); node.className = 'eqv-manip';
    if (cfg.pair) {
      var subs = cfg.pair.map(function (p) { p.still = cfg.still; p.noRead = cfg.noRead; var m = manip(p); m.node.style.margin = '0 0 6px'; m.node.style.padding = '0'; node.appendChild(m.node); return m; });
      return { node: node, get: function () { return subs[0].get(); }, set: function (o) { subs[0].set(o); }, lock: function () { subs.forEach(function (m) { m.lock(); }); } };
    }
    var live = !cfg.still && !cfg.bare, locked = false;
    var lab = document.createElement('div'); lab.className = 'eqv-lab';
    var area = document.createElement('div'); area.className = 'eqv-area';
    var key = document.createElement('div'); key.className = 'eqv-key'; key.textContent = 'Key: green bar = x, small yellow square = 1, blue square = x², red = negative. A red and a matching coloured tile make zero.';
    var btns = document.createElement('div'); btns.className = 'eqv-btns';
    var tst = document.createElement('div'); tst.className = 'eqv-test';
    var read = document.createElement('div'); read.className = 'eqv-read'; read.setAttribute('aria-live', 'polite');
    node.appendChild(lab); node.appendChild(area); node.appendChild(key);
    if (live) node.appendChild(btns);
    if (live && cfg.test) node.appendChild(tst);
    if (live && !cfg.noRead) node.appendChild(read);
    function tile(d, neg, gone) { var t = document.createElement('span'); t.className = 'eqv-t d' + d + (neg ? ' neg' : '') + (gone ? ' gone' : ''); t.setAttribute('aria-hidden', 'true'); return t; }
    function tiles(box, c, goneCount) {   // c = [c0, c1, c2]: x² first, then x, then units
      [2, 1, 0].forEach(function (d) { var n = Math.round(Math.abs(c[d] || 0)); for (var i = 0; i < n; i++) box.appendChild(tile(d, (c[d] || 0) < 0, goneCount && i < goneCount[d])); });
    }
    function words(c) { var out = []; [2, 1, 0].forEach(function (d) { var n = Math.round(c[d] || 0); if (n) out.push(Math.abs(n) + (n < 0 ? ' negative ' : ' ') + ['unit', 'x', 'x-squared'][d] + ' tile' + (Math.abs(n) > 1 ? 's' : '')); }); return out.join(', ') || 'no tiles'; }
    function btn(t, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; b.onclick = function () { if (!locked) { f(); draw(); } }; btns.appendChild(b); return b; }
    function stepper(label, get, setv, lo, hi) {
      var w = document.createElement('span'); w.className = 'eqv-step';
      var minus = document.createElement('button'), plus = document.createElement('button'), out = document.createElement('b');
      [minus, plus].forEach(function (b, i) { b.type = 'button'; b.className = 'btn small'; b.textContent = i ? '+' : '−'; b.setAttribute('aria-label', (i ? 'more ' : 'fewer ') + label.toLowerCase()); b.onclick = function () { if (!locked) { setv(Math.max(lo, Math.min(hi, get() + (i ? 1 : -1)))); draw(); } }; });
      out.setAttribute('aria-live', 'polite');
      w.appendChild(document.createTextNode(label + ': ')); w.appendChild(minus); w.appendChild(out); w.appendChild(plus); btns.appendChild(w);
      return out;
    }
    var draw, get, set, xt = 2;
    if ((cfg.mode || 'expr') === 'expr') {
      var parts = JSON.parse(JSON.stringify(cfg.parts || [{ k: 3, c: [2, 1] }])), st = { open: false, combined: false };
      var gi = parts.findIndex(function (p) { return p.k != null; });
      var kOut = live && cfg.kLive && gi >= 0 ? stepper('Groups', function () { return parts[gi].k; }, function (n) { parts[gi].k = n; st.open = false; st.combined = false; }, 1, 6) : null;
      var bD = live && gi >= 0 ? btn('⤢ Distribute (open the brackets)', function () { st.open = true; }) : null;
      var bC = live ? btn('🧲 Combine like terms', function () { st.open = true; st.combined = true; }) : null;
      if (live) btn('↺ Reset', function () { st.open = false; st.combined = false; if (kOut) parts[gi].k = (cfg.parts[gi] || {}).k; });
      // the expression as the tiles show it now
      var nowParts = function () {
        if (!st.open) return parts;
        var out = []; parts.forEach(function (p) { if (p.k != null) { [2, 1, 0].forEach(function (d) { var co = p.k * (p.c[d] || 0); if (co) { var c = [0, 0, 0]; c[d] = co; out.push({ c: c, d: d }); } }); out[out.length - 1] && (out[out.length - 1].endG = 1); } else out.push({ c: p.c }); });
        // distributed: x-terms written first within each bracket, as a student would write k·ax + k·b
        return out.map(function (o) { return { c: o.c }; });
      };
      draw = function () {
        area.innerHTML = '';
        var np = nowParts(), res = total(parts);
        if (st.combined) {
          lab.innerHTML = poly(res);
          var pos = [0, 0, 0], neg = [0, 0, 0];
          parts.forEach(function (p) { var k = p.k != null ? p.k : 1; [0, 1, 2].forEach(function (d) { var co = k * (p.c[d] || 0); if (co > 0) pos[d] += co; else neg[d] -= co; }); });
          var box = document.createElement('span'); box.className = 'eqv-loose';
          [2, 1, 0].forEach(function (d) {
            var z = Math.min(pos[d], neg[d]), r = pos[d] - neg[d];
            for (var i = 0; i < z; i++) { box.appendChild(tile(d, false, true)); box.appendChild(tile(d, true, true)); }
            for (var j = 0; j < Math.abs(r); j++) box.appendChild(tile(d, r < 0));
          });
          area.appendChild(box);
          area.setAttribute('aria-label', 'Combined: ' + words(res) + '. Zero pairs are faded out.');
        } else {
          lab.innerHTML = expr(np, kOut && !st.open);
          var lab2 = [];
          parts.forEach(function (p, i) {
            if (p.k != null && !st.open) {
              for (var g = 0; g < Math.abs(p.k); g++) { var b = document.createElement('span'); b.className = 'eqv-grp' + (p.k < 0 ? ' opp' : ''); tiles(b, p.c); area.appendChild(b); }
              lab2.push(Math.abs(p.k) + (p.k < 0 ? ' opposite' : '') + ' group' + (Math.abs(p.k) > 1 ? 's' : '') + ' of ' + words(p.c));
            } else {
              var c = p.k != null ? p.c.map(function (co) { return co * p.k; }) : p.c, l = document.createElement('span'); l.className = 'eqv-loose'; tiles(l, c); area.appendChild(l);
              lab2.push(words(c));
            }
          });
          area.setAttribute('aria-label', 'Tiles: ' + lab2.join('; then ') + '.');
        }
        area.setAttribute('role', 'img');
        if (kOut) kOut.textContent = String(parts[gi].k);
        if (bD) bD.disabled = locked || st.open;
        if (bC) bC.disabled = locked || st.combined;
        if (live && cfg.test) {
          var A = cfg.parts, vA = val(A, xt), Bp = cfg.cmp || (st.combined ? [{ c: res }] : np), vB = val(Bp, xt), same = close(vA, vB);
          tst.innerHTML = '';
          var tb = document.createElement('span'); tb.className = 'eqv-btns'; tb.style.margin = '0'; tb.style.justifyContent = 'flex-start';
          tst.appendChild(tb);
          var info = document.createElement('div');
          info.innerHTML = 'Test a value, ' + X + ' = <b>' + num(xt) + '</b>: ' + expr(A) + ' = <b>' + num(vA) + '</b> · ' + (cfg.cmp ? expr(Bp) : st.combined ? poly(res) : expr(np)) + ' = <b>' + num(vB) + '</b> ' + (same ? '<span class="eqv-ok">✓ same</span>' : '<span class="eqv-bad">✗ different</span>');
          var mi = document.createElement('button'), pl = document.createElement('button');
          [mi, pl].forEach(function (b, i) { b.type = 'button'; b.className = 'btn small'; b.textContent = i ? 'x + 1' : 'x − 1'; b.setAttribute('aria-label', i ? 'increase the test value' : 'decrease the test value'); b.onclick = function () { if (!locked) { xt = Math.max(-5, Math.min(6, xt + (i ? 1 : -1))); draw(); } }; tb.appendChild(b); });
          tst.appendChild(info);
        }
        if (cfg.noRead || !live) { read.innerHTML = ''; return; }
        read.innerHTML = st.combined ? 'Like terms combined; zero pairs cancel. Result: <b>' + poly(res) + '</b>.'
          : st.open ? 'Brackets opened: every tile inside each group came out. Now <b>' + expr(np) + '</b>.'
            : gi >= 0 ? 'Now: <b>' + expr(parts, !!kOut) + '</b>. Each box is one group of (' + poly(parts[gi].c) + ').' : 'Now: <b>' + expr(parts) + '</b>. Press 🧲 to put like tiles together.';
      };
      get = function () { return { k: gi >= 0 ? parts[gi].k : null, open: st.open, combined: st.combined, result: total(parts) }; };
      set = function (o) { if (locked) return; if ('k' in o && gi >= 0) parts[gi].k = o.k; if ('open' in o) st.open = o.open; if ('combined' in o) st.combined = o.combined; draw(); };
    } else {
      var P = cfg.p, Q = cfg.q, fs = { g: cfg.g || 1 };
      var gOut = live ? stepper('Equal groups', function () { return fs.g; }, function (n) { fs.g = n; }, 1, 9) : null;
      var G = gcd(P, Q);
      draw = function () {
        area.innerHTML = ''; var g = fs.g, fits = P % g === 0 && Q % g === 0;
        if (g > 1 && fits) {
          lab.innerHTML = g + '(' + poly([Q / g, P / g]) + ')';
          for (var i = 0; i < g; i++) { var b = document.createElement('span'); b.className = 'eqv-grp'; tiles(b, [Q / g, P / g]); area.appendChild(b); }
          area.setAttribute('aria-label', g + ' equal groups, each ' + words([Q / g, P / g]));
        } else {
          lab.innerHTML = poly([Q, P]);
          var l = document.createElement('span'); l.className = 'eqv-loose'; tiles(l, [Q, P]); area.appendChild(l);
          area.setAttribute('aria-label', 'Tiles: ' + words([Q, P]));
        }
        area.setAttribute('role', 'img');
        if (gOut) gOut.textContent = String(g);
        if (cfg.noRead || !live) { read.innerHTML = ''; return; }
        if (g === 1) read.innerHTML = 'One group: all the tiles together. Press + to share them into equal groups.';
        else if (!fits) read.innerHTML = '<span class="eqv-bad">✗</span> ' + P + ' bars and ' + Math.abs(Q) + ' squares don\'t share equally into ' + g + ' groups.';
        else read.innerHTML = '<span class="eqv-ok">✓</span> ' + g + ' equal groups of (' + poly([Q / g, P / g]) + '): <b>' + poly([Q, P]) + ' = ' + g + '(' + poly([Q / g, P / g]) + ')</b>.' + (g === G ? ' Each group can\'t share any further: ' + g + ' is the <b>greatest</b> common factor.' : ' Each group could still be shared further. Try more groups.');
      };
      get = function () { return { g: fs.g }; };
      set = function (o) { if (locked) return; if ('g' in o) fs.g = o.g; draw(); };
    }
    draw();
    return { node: node, get: get, set: set, lock: function () { locked = true; [].forEach.call(node.querySelectorAll('button'), function (b) { b.disabled = true; }); } };
  }

  /* ---------------- shared steps ---------------- */
  // distribute k over (a·x + b): the bracket, the right result, and the typical slips
  function distSteps(R, k, a, b, rest, kShow) {
    var right = [k * b, k * a], rT = poly(right), restT = rest ? (rest.charAt(0) === '−' ? ' − ' + rest.slice(1) : ' + ' + rest) : '';
    var d = mc(R, 'Distribute ' + kShow + ' to <b>both</b> terms in the brackets', [
      { t: 'Multiply ' + kShow + ' by the ' + X + '-term only', say: 'The ' + kShow + ' multiplies everything inside the brackets, the number too.' },
      { t: 'Combine the terms outside the brackets with the ones inside first', say: 'Terms inside the brackets are tied to the ' + kShow + '. Open the brackets first.' },
      { t: 'Add ' + kShow + ' to each term in the brackets', say: kShow + '(…) means multiply, not add.' }]);
    var wrongs = [{ t: poly([b, k * a]) + restT, say: 'Distribute to the second term too: ' + kShow + ' × ' + par(b) + ' = ' + num(k * b) + '.' }];
    if (k < 0) wrongs.push({ t: poly([-k * b, k * a]) + restT, say: 'Watch the sign: ' + num(k) + ' × ' + par(b) + ' = ' + num(k * b) + '. A negative times a negative is positive.' });
    else wrongs.push({ t: poly([k + b, k * a]) + restT, say: kShow + ' × ' + par(b) + ' is ' + num(k * b) + ', not ' + kShow + ' + ' + par(b) + '.' });
    wrongs.push({ t: poly([k * b, k + a]) + restT, say: 'Multiply: ' + kShow + ' × ' + num(a) + X + ' = ' + num(k * a) + X + '.' });
    var m = mc(R, rT + restT, wrongs);
    return [
      { kind: 'decide', key: 'eq-dist', type: 'mc', q: 'What do you do first?', choices: d.choices, ans: d.ans, trap: d.trap,
        hint: 'Brackets first. On the tiles, press ⤢ Distribute: every tile inside every group comes out.', why: 'Distribute: ' + kShow + ' multiplies <b>every</b> term inside the brackets.' },
      { kind: 'do', type: 'mc', q: 'What does it look like after distributing?', choices: m.choices, ans: m.ans, trap: m.trap,
        hint: kShow + ' × ' + num(a) + X + ', then ' + kShow + ' × ' + par(b) + '.', why: eq(rT + restT) }
    ];
  }
  function likeStep(R) {
    var m = mc(R, 'Combine like terms: ' + X + '-terms together, numbers together', [
      { t: 'Add every coefficient and number together into one number', say: X + '-terms and numbers are not like terms: they can\'t be added together.' },
      { t: 'Multiply the like terms', say: 'Like terms are combined by adding (or subtracting) their coefficients.' }]);
    return { kind: 'decide', key: 'eq-like', type: 'mc', q: 'What next?', choices: m.choices, ans: m.ans, trap: m.trap,
      hint: 'Press 🧲 on the tiles: same-shape tiles go together, and a red with a matching coloured tile makes zero.', why: 'Only like terms combine: ' + X + '-terms with ' + X + '-terms, numbers with numbers.' };
  }
  function coefSteps(res, xParts, cParts, trapsX, trapsC, unit) {
    return [
      { kind: 'do', type: 'num', final: 1, lab: 'Coefficient of ' + X + ':', q: 'Combine the ' + X + '-terms. What is the coefficient of ' + X + '?', ans: [res[1]],
        hint: 'Add the ' + X + '-coefficients with their signs: ' + xParts + '.', why: eq(xParts + ' = ' + num(res[1])), trap: trapsX },
      { kind: 'do', type: 'num', final: 1, lab: 'Constant term:', q: 'Combine the numbers. What is the constant term?', ans: [res[0]],
        hint: 'Add the numbers with their signs: ' + cParts + '.', why: eq(cParts + ' = ' + num(res[0])) + eq('Simplified: ' + poly(res)), trap: trapsC }
    ];
  }
  function sumTxt(list) { return list.map(function (n, i) { return i === 0 ? num(n) : (n < 0 ? ' − ' + num(-n) : ' + ' + num(n)); }).join(''); }
  function checkStep(parts, res, xv, orig) {
    var A = val(parts, xv);
    return { kind: 'do', type: 'num', lab: 'Value:', q: 'Test a value: put ' + X + ' = ' + num(xv) + ' into the original, ' + (orig || expr(parts)) + '. What do you get?', ans: [A],
      hint: 'Brackets first, then multiply, then add and subtract.',
      why: eq(poly(res).replace(/<i class="mv">x<\/i>/g, '(' + num(xv) + ')') + ' = ' + num(valC(res, xv))) + 'The simplified expression gives ' + num(valC(res, xv)) + ' too ✓ Equivalent expressions match for every ' + X + '.' };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): k(ax + b) + cx (+ d) with whole numbers. level 2 (Developed): a(bx − c) − dx + e, and factor
     px + q by its greatest common factor. level 3 (Deep, stretch): rational coefficients, e.g. −(1/2)(6x − 4) + 2x. */
  function gen(level, R) {
    if (level === 1) {
      var k = R.i(2, 5), a = R.pick([1, 1, 2]), b = R.i(1, 6), c = R.i(1, 5), d = R.pick([0, R.i(1, 7)]);
      var parts = [{ k: k, c: [b, a] }, { c: [0, c] }].concat(d ? [{ c: [d] }] : []), res = total(parts), rest = expr(parts.slice(1));
      var steps = distSteps(R, k, a, b, rest, String(k)).concat([likeStep(R)]).concat(coefSteps(res, sumTxt([k * a, c]), d ? sumTxt([k * b, d]) : num(k * b),
        { v: [k * a, a + c].filter(function (w) { return w !== res[1]; }), say: 'Include every ' + X + '-term: ' + num(k * a) + X + ' from the brackets and ' + num(c) + X + '.' },
        { v: [b + d, k + b + d].filter(function (w) { return w !== res[0]; }), say: 'The ' + k + ' multiplies the ' + b + ' too: ' + k + ' × ' + b + ' = ' + k * b + '.' }));
      steps.push(checkStep(parts, res, R.i(1, 3)));
      return {
        q: 'Simplify ' + expr(parts) + '.',
        fig: { manip: { parts: parts, test: true } },
        steps: steps,
        verify: function () { return [-2, 0, 1, 3, 7].every(function (x) { return close(val(parts, x), valC(res, x)); }) && res[1] === k * a + c && res[0] === k * b + d; }
      };
    }
    if (level === 2) {
      var A, Bc, C, D, E2, res2, parts2;
      do { A = R.i(2, 5); Bc = R.i(1, 4); C = R.i(1, 6); D = R.i(1, 9); E2 = nz(R, -6, 9); parts2 = [{ k: A, c: [-C, Bc] }, { c: [E2, -D] }]; res2 = total(parts2); } while (res2[1] === 0 || res2[0] === 0 || A * Bc === D);
      var rest2 = expr(parts2.slice(1));
      var steps2 = distSteps(R, A, Bc, -C, rest2, String(A)).concat([likeStep(R)]).concat(coefSteps(res2, sumTxt([A * Bc, -D]), sumTxt([-A * C, E2]),
        { v: [A * Bc + D, A * Bc].filter(function (w) { return w !== res2[1]; }), say: 'The − ' + D + X + ' subtracts: ' + num(A * Bc) + ' − ' + D + ' = ' + num(res2[1]) + '.' },
        { v: [-C + E2, A * C + E2, -A * C - E2].filter(function (w) { return w !== res2[0]; }), say: 'Distribute the ' + A + ' to the − ' + C + ' too: ' + A + ' × (−' + C + ') = −' + A * C + '. Then add ' + par(E2) + '.' }));
      // factor part
      var g = R.pick([2, 3, 4, 5, 6]), u, w;
      do { u = R.i(1, 4); w = nz(R, -7, 7); } while (gcd(u, w) !== 1 || (u === 1 && Math.abs(w) === 1) || g * (u + Math.abs(w)) > 36);
      var p = g * u, q = g * w, fT = g + '(' + poly([w, u]) + ')', small = g === 4 ? 2 : g === 6 ? R.pick([2, 3]) : 1;
      var fw = [{ t: g + '(' + poly([q, u]) + ')', say: 'Divide <b>both</b> terms by ' + g + ': ' + num(q) + ' ÷ ' + g + ' = ' + num(w) + '.' },
        { t: g + '(' + poly([w, p]) + ')', say: 'Divide both terms by ' + g + ': ' + p + X + ' ÷ ' + g + ' = ' + poly([0, u]) + '.' },
        { t: g + X + '(' + poly([0, u]).replace(X, '') + (u === 1 ? '1' : '') + (w < 0 ? ' − ' : ' + ') + Math.abs(w) + ')', say: num(q) + ' has no ' + X + ', so ' + X + ' is not a common factor.' }];
      if (small > 1) fw.unshift({ t: small + '(' + poly([q / small, p / small]) + ')', say: 'That is a common factor, but not the greatest: ' + poly([q / small, p / small]) + ' still shares a factor of ' + g / small + '.' });
      var fm = mc(R, fT, fw), gm = mc(R, 'Find the greatest common factor of ' + p + ' and ' + Math.abs(q), [
        { t: 'Take out ' + X + ' from both terms', say: num(q) + ' has no ' + X + ', so ' + X + ' is not common to both terms.' },
        { t: 'Divide only the first term by 2', say: 'Whatever you take out must divide <b>every</b> term.' }]);
      steps2 = steps2.concat([
        { kind: 'decide', key: 'eq-gcf', type: 'mc', q: 'Now factor ' + poly([q, p]) + '. What do you do first?', choices: gm.choices, ans: gm.ans, trap: gm.trap,
          hint: 'On the second set of tiles, share them into equal groups. What is the most groups that work?', why: 'Factoring takes out the greatest common factor of all the terms.' },
        { kind: 'do', type: 'num', lab: 'GCF:', q: 'What is the greatest common factor of ' + p + ' and ' + Math.abs(q) + '?', ans: [g],
          hint: 'List the factors of ' + p + '. Which is the biggest that also divides ' + Math.abs(q) + '?', why: 'GCF(' + p + ', ' + Math.abs(q) + ') = ' + g + '.',
          trap: { v: [small, gcd(p, q) === g ? 0 : g].filter(function (x) { return x > 1 && x !== g; }), say: 'That is a common factor, but a bigger one works too.' } },
        { kind: 'do', type: 'mc', final: 1, lab: 'Factored', q: 'Divide each term by ' + g + '. What is the factored form?', ownq: 'Which is ' + poly([q, p]) + ' factored completely?', choices: fm.choices, ans: fm.ans, trap: fm.trap,
          hint: p + X + ' ÷ ' + g + ' and ' + num(q) + ' ÷ ' + g + '.', why: eq(poly([q, p]) + ' = ' + fT) + 'Check by distributing: ' + g + ' × ' + poly([0, u]) + ' = ' + p + X + ' and ' + g + ' × ' + par(w) + ' = ' + num(q) + ' ✓' }
      ]);
      return {
        q: 'Simplify ' + expr(parts2) + '. Then factor ' + poly([q, p]) + '.',
        fig: { manip: { pair: [{ parts: parts2, test: true }, { mode: 'factor', p: p, q: q, g: 1 }] } },
        steps: steps2,
        verify: function () {
          return [-2, 0, 1, 3, 7].every(function (x) { return close(val(parts2, x), valC(res2, x)) && close(g * (u * x + w), p * x + q); }) && gcd(u, w) === 1 && res2[1] === A * Bc - D;
        }
      };
    }
    // level 3: rational coefficients
    var F = R.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [3, 2]]), sg = R.f() < 0.6 ? -1 : 1, den = F[1], nu = F[0], f = sg * nu / den;
    var ia = den * R.i(1, 3), ib = den * nz(R, -3, 3), px, e3;
    do { px = nz(R, -4, 5); e3 = R.pick([0, nz(R, -6, 6)]); } while (close(f * ia + px, 0) || close(f * ib + e3, 0));
    var fH = (sg < 0 ? '−' : '') + frac(nu, den), parts3 = [{ k: f, c: [ib, ia] }, { c: [e3, px] }], res3 = total(parts3);
    var q3 = fH + '(' + poly([ib, ia]) + ')' + (function () { var t = poly([e3, px]); return t.charAt(0) === '−' ? ' − ' + t.slice(1) : ' + ' + t; })();
    var rest3 = expr(parts3.slice(1)), ds = distSteps(R, f, ia, ib, rest3, fH);
    ds[0].hint = fH + ' multiplies every term inside the brackets, sign included.';
    var steps3 = ds.concat([likeStep(R)]).concat(coefSteps(res3, sumTxt([f * ia, px]), e3 ? sumTxt([f * ib, e3]) : num(f * ib),
      { v: [f * ia, -f * ia + px].filter(function (w) { return !close(w, res3[1]); }), say: 'Include the ' + poly([0, px]) + ' term, and keep the sign of ' + fH + '.' },
      { v: [-f * ib + e3, ib + e3].filter(function (w) { return !close(w, res3[0]); }), say: 'Distribute ' + fH + ' to the second term too, sign included: ' + fH + ' × ' + par(ib) + ' = ' + num(f * ib) + '.' }));
    steps3.push(checkStep(parts3, res3, R.pick([2, 4, 6]), q3));
    return {
      q: 'Simplify ' + q3 + '.',
      steps: steps3,
      verify: function () { return [-3, 0, 1, 2, 5].every(function (x) { return close(f * (ia * x + ib) + px * x + e3, valC(res3, x)); }) && close(res3[1], f * ia + px); }
    };
  }

  // in a finished guided step the "why" is a flex row: keep each sentence in one span so its words and symbols stay together
  function tidy(h) { return String(h).split(/(<div class="eqln">[\s\S]*?<\/div>)/).map(function (part) { return !part || /^<div class="eqln">/.test(part) || /^\s*$/.test(part) ? part : '<span>' + part + '</span>'; }).join(''); }
  function tidyGen(g) { return function (level, R) { var p = g(level, R); if (p && p.steps) p.steps.forEach(function (s) { if (s.why) s.why = tidy(s.why); }); return p; }; }

  var M = '−';
  SK[ID] = {
    id: ID, area: 'OA', name: 'Equivalent expressions', full: 'Equivalent expressions: combine like terms, distribute, factor',
    manip: manip, gen: tidyGen(gen),
    hook: {
      q: 'Are 3(' + X + ' + 2) and 3' + X + ' + 2 the same? Try ' + X + ' = 4 in each.',
      fig: { manip: { pair: [{ parts: [{ k: 3, c: [2, 1] }], bare: true }, { parts: [{ c: [0, 3] }, { c: [2] }], bare: true }] } },
      choices: ['The same: both are 14', 'Different: 18 and 14'], ans: 1,
      after: 'Different: 3(4 + 2) = 18 but 3(4) + 2 = 14. The tiles show it: 3 groups of (' + X + ' + 2) hold six 1s, not two. <b>Equivalent</b> expressions match for every value of ' + X + '. Here is how to make them.'
    },
    notes: [
      { text: '<b>Like terms</b> have exactly the same variable part: 3' + X + ' and ' + M + '5' + X + ' are like terms; 4 and 9 are like terms. Which pair are like terms?',
        blank: { type: 'choose', choices: ['2' + X + ' and 7' + X, '2' + X + ' and 2', '2' + X + ' and 2' + X + '<sup>2</sup>'], ans: 0, no: 'Same variable, same power: both must be ' + X + '-terms.' },
        keep: '<b>Like terms</b>: same variable, same power (3' + X + ' and ' + M + '5' + X + '; 4 and 9).' },
      { text: 'Combine like terms with the tiles: press <b>🧲 Combine like terms</b>. A red tile and a matching coloured tile make zero.',
        manip: { parts: [{ c: [0, 2] }, { c: [4] }, { c: [0, 3] }, { c: [-1] }] },
        blank: { type: 'type', text: '2x + 4 + 3x − 1 = {{0}}x + {{1}}', ans: [5, 3], no: 'Green bars: 2 + 3 = 5. Yellow squares: 4, and one red cancels one, leaving 3.' },
        keep: '2' + X + ' + 4 + 3' + X + ' ' + M + ' 1 = {{0}}' + X + ' + {{1}}' },
      { text: 'Jo says 3' + X + ' + 2' + X + '<sup>2</sup> = 5' + X + '<sup>3</sup>. True or false?',
        blank: { type: 'choose', choices: ['True', 'False: ' + X + ' and ' + X + '<sup>2</sup> are different tiles, so they can\'t combine'], ans: 1, no: 'A green bar and a blue square are different shapes. Unlike terms stay separate: 2' + X + '<sup>2</sup> + 3' + X + '.' },
        keep: 'Trap: ' + X + ' and ' + X + '<sup>2</sup> are <i>not</i> like terms. 2' + X + '<sup>2</sup> + 3' + X + ' is already simplified.' },
      { text: '3(' + X + ' + 2) means 3 groups of (' + X + ' + 2). Set the groups to <b>3</b>, then press <b>⤢ Distribute</b>.',
        manip: { parts: [{ k: 1, c: [2, 1] }], kLive: true },
        blank: { type: 'manip', check: function (s) { return s.k === 3 && s.open; }, ans: '3 groups, distributed', fill: function (m) { m.set({ k: 3, open: true }); }, no: 'Press + until Groups says 3, then press ⤢ Distribute.' },
        keep: '3(' + X + ' + 2) is 3 groups of (' + X + ' + 2). Opening them is <b>distributing</b>.' },
      { text: 'Count the tiles that came out of the 3 groups.',
        blank: { type: 'type', text: '3(x + 2) = {{0}}x + {{1}}', ans: [3, 6], no: 'Each group has one x and two 1s. Three groups: 3 x-bars and 6 ones.' },
        keep: 'Distribute: multiply <b>every</b> term inside. 3(' + X + ' + 2) = {{0}}' + X + ' + {{1}}' },
      { text: 'Spot the mistake. Ana wrote 4(2' + X + ' ' + M + ' 3) = 8' + X + ' ' + M + ' 3.',
        blank: { type: 'choose', choices: ['She multiplied only the first term: it is 8' + X + ' ' + M + ' 12', 'No mistake', 'It should be 6' + X + ' ' + M + ' 3'], ans: 0, no: 'The 4 multiplies the ' + M + '3 too: 4 × (' + M + '3) = ' + M + '12.' },
        keep: 'Trap: distribute to the <i>last</i> term too. 4(2' + X + ' ' + M + ' 3) = 8' + X + ' ' + M + ' 12.' },
      { text: M + '(' + X + ' ' + M + ' 5) means ' + M + '1 times every term, so every sign changes.',
        blank: { type: 'type', text: '−(x − 5) = −x + {{0}}', ans: [5], no: '−1 × (−5) = +5. A negative times a negative is positive.' },
        keep: 'Distributing ' + M + '1 changes <b>every</b> sign: ' + M + '(' + X + ' ' + M + ' 5) = ' + M + X + ' + {{0}}' },
      { text: '<b>Factoring</b> undoes distributing. Share the tiles of 6' + X + ' + 9 into the greatest number of equal groups.',
        manip: { mode: 'factor', p: 6, q: 9, g: 1 },
        blank: { type: 'manip', check: function (s) { return s.g === 3; }, ans: '3 equal groups', fill: function (m) { m.set({ g: 3 }); }, no: '6 bars and 9 squares both share into 3 equal groups, and no more: set Equal groups to 3.' },
        keep: 'Factor with the GCF: 6' + X + ' + 9 = 3(2' + X + ' + 3). Check by distributing.' },
      { text: 'Are 2(' + X + ' + 3) and 2' + X + ' + 3 equivalent? Change the test value and compare.',
        manip: { parts: [{ k: 2, c: [3, 1] }], test: true, cmp: [{ c: [0, 2] }, { c: [3] }] },
        blank: { type: 'choose', choices: ['Not equivalent: one value of ' + X + ' gives different answers', 'Equivalent: they look alike'], ans: 0, no: 'At ' + X + ' = 2: 2(5) = 10 but 2(2) + 3 = 7. One mismatch is enough.' },
        keep: 'Equivalent expressions give the same value for <b>every</b> ' + X + '. One different value proves they are not.' }
    ],
    example: {
      q: 'Simplify 5(' + X + ' ' + M + ' 2) ' + M + ' 3' + X + ' + 4.',
      fig: { manip: { parts: [{ k: 5, c: [-2, 1] }, { c: [4, -3] }], test: true } },
      steps: [
        { type: 'mc', q: 'What do you do first?', choices: ['Distribute 5 to both terms in the brackets', 'Multiply 5 by ' + X + ' only', 'Combine ' + M + '3' + X + ' + 4 first'], ans: 0 },
        { type: 'num', q: '5 × (' + M + '2) = ?', ans: [-10] },
        { type: 'num', q: 'Combine the ' + X + '-terms: 5' + X + ' ' + M + ' 3' + X + ' = ?' + X, ans: [2] },
        { type: 'num', q: 'Combine the numbers: ' + M + '10 + 4 = ?', ans: [-6] },
        { type: 'mc', q: 'Test ' + X + ' = 1: the original gives 5(' + M + '1) ' + M + ' 3 + 4 = ' + M + '4. Does 2' + X + ' ' + M + ' 6 give ' + M + '4 too?', choices: ['Yes: 2 ' + M + ' 6 = ' + M + '4', 'No'], ans: 0 }
      ],
      whys: [
        'Brackets first: the 5 multiplies every term inside.',
        eq('5(' + X + ' ' + M + ' 2) = 5' + X + ' ' + M + ' 10') + 'So the expression is 5' + X + ' ' + M + ' 10 ' + M + ' 3' + X + ' + 4.',
        eq('5' + X + ' ' + M + ' 3' + X + ' = 2' + X),
        eq(M + '10 + 4 = ' + M + '6') + eq('Simplified: 2' + X + ' ' + M + ' 6'),
        'Both give ' + M + '4 at ' + X + ' = 1 ✓ A test value is a quick check that the expressions are equivalent.'
      ]
    },
    summaryTitle: 'Equivalent expressions'
  };
  SK[ID].example.whys = SK[ID].example.whys.map(tidy);
})();
