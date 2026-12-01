/* Skill: Rearrange formulas (oa-rearrange).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a formula balance. Each term of the
   formula is a tile on one of two pans; the student picks a move (− 2w, ÷ 2, × V, ...) and it is done to BOTH sides,
   so the scale stays level. Every move is legal algebra, so an unhelpful move shows what it really makes (A − l = lw − l),
   and the working builds up below, one equals sign per line. The goal: the chosen letter alone on one side. Guided
   practice in decide / do steps, then the rearranged formula is used with numbers. Problems are generated fresh; every
   answer is computed from the rearranged formula and then checked a second, independent way (substituted back into the
   original formula). */
(function () {
  'use strict';
  var ID = 'oa-rearrange', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  function vs(s) { return s.split('').map(v).join(''); }   // a product of letters: lw → l w, each in italics
  function EQ(h) { return '<div class="eqln">' + h + '</div>'; }
  function eq(h) { return E() && E().eq ? E().eq(h) : EQ(h); }
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  function num(n) {
    var r = Math.round(n * 1e9) / 1e9, s = r < 0 ? '−' : '', a = Math.abs(r);
    if (close(a, Math.round(a))) return s + Math.round(a);
    for (var d = 2; d <= 24; d++) { var k = a * d; if (close(k, Math.round(k))) { var g = gcd(Math.round(k), d); return s + frac(Math.round(k) / g, d / g); } }
    return s + String(Math.round(a * 1000) / 1000);
  }
  function txt(n) { var r = Math.round(n * 1e9) / 1e9; if (close(r, Math.round(r))) return (r < 0 ? '−' : '') + Math.abs(Math.round(r)); for (var d = 2; d <= 24; d++) { var k = Math.abs(r) * d; if (close(k, Math.round(k))) { var g = gcd(Math.round(k), d); return (r < 0 ? '−' : '') + Math.round(k) / g + '/' + d / g; } } return String(r); }
  function par(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }
  function shuffle(arr, R) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(right, wrongs, R) {
    var items = [{ t: right, say: null }].concat(wrongs), sh = shuffle(items, R), traps = [];
    sh.forEach(function (it, i) { if (it.say) traps.push({ choice: i, say: it.say }); });
    return { choices: sh.map(function (it) { return it.t; }), ans: sh.indexOf(items[0]), trap: traps };
  }

  /* ---------------- a tiny algebra of formulas ----------------
     term { c: coefficient, f: 'lw' (sorted letters) }; side { t: [terms], d: term or null (the whole side is over d) } */
  function T(c, f) { return { c: c, f: f || '' }; }   // letters keep the order they are written in (lwh), but compare as a set
  function srt(f) { return f.split('').sort().join(''); }
  function same(a, b) { return srt(a.f) === srt(b.f); }
  function has(f, g) { var a = f.split(''); for (var i = 0; i < g.length; i++) { var k = a.indexOf(g[i]); if (k < 0) return false; a.splice(k, 1); } return true; }
  function less(f, g) { var a = f.split(''); g.split('').forEach(function (ch) { var k = a.indexOf(ch); if (k >= 0) a.splice(k, 1); }); return a.join(''); }
  function rnd(c) { return Math.round(c * 1e9) / 1e9; }
  function termH(t, first) {
    var c = Math.abs(t.c), sign = t.c < 0 ? (first ? '−' : ' − ') : (first ? '' : ' + ');
    var ch = !t.f ? num(c) : close(c, 1) ? '' : num(c);
    return sign + ch + vs(t.f);
  }
  function sideH(s) {
    var top = s.t.length ? s.t.map(function (t, i) { return termH(t, i === 0); }).join('') : '0';
    return s.d ? frac(top, termH(s.d, true)) : top;
  }
  function eqH(L, R) { return sideH(L) + ' = ' + sideH(R); }
  function clone(s) { return { t: s.t.map(function (t) { return T(t.c, t.f); }), d: s.d ? T(s.d.c, s.d.f) : null }; }
  function mulT(a, b) { return T(rnd(a.c * b.c), a.f + b.f); }
  // one move, done to one side; returns false if the move can't be shown (subtracting from a fraction side)
  function apply(s, op) {
    var t = op.t;
    if (op.op === 'sub' || op.op === 'add') {
      if (s.d) return false;
      var sg = op.op === 'sub' ? -1 : 1, hit = s.t.filter(function (x) { return same(x, t); })[0];
      if (hit) { hit.c = rnd(hit.c + sg * t.c); if (close(hit.c, 0)) s.t.splice(s.t.indexOf(hit), 1); } else s.t.push(T(sg * t.c, t.f));
      return true;
    }
    if (op.op === 'div') {
      if (!s.d && s.t.length && s.t.every(function (x) { return has(x.f, t.f) && close(x.c / t.c, Math.round(x.c / t.c)) || (s.t.length === 1 && has(x.f, t.f)); })) {
        s.t = s.t.map(function (x) { return T(rnd(x.c / t.c), less(x.f, t.f)); }); return true;
      }
      s.d = s.d ? mulT(s.d, t) : T(t.c, t.f); return true;
    }
    if (op.op === 'mul') {
      if (s.d && has(s.d.f, t.f) && close(s.d.c / t.c, Math.round(s.d.c / t.c))) { var q = T(rnd(s.d.c / t.c), less(s.d.f, t.f)); s.d = (close(q.c, 1) && !q.f) ? null : q; return true; }
      s.t = s.t.map(function (x) { return mulT(x, t); }); return true;
    }
    return false;
  }
  function alone(s, x) { return !s.d && s.t.length === 1 && close(s.t[0].c, 1) && s.t[0].f === x; }
  function mentions(s, x) { return s.t.some(function (t) { return t.f.indexOf(x) >= 0; }) || (s.d && s.d.f.indexOf(x) >= 0); }
  function opLabel(op) { return { sub: '− ', add: '+ ', div: '÷ ', mul: '× ' }[op.op] + termH(T(op.t.c, op.t.f), true); }
  function opWords(op) { return { sub: 'Subtract ', add: 'Add ', div: 'Divide both sides by ', mul: 'Multiply both sides by ' }[op.op] + termH(T(op.t.c, op.t.f), true) + (op.op === 'sub' ? ' from both sides' : op.op === 'add' ? ' to both sides' : ''); }

  /* ---------------- styles (once) ---------------- */
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.ra-manip{margin:10px 0;max-width:640px}',
      '.ra-pad{background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;padding:10px 12px}',
      '.ra-scale{position:relative;height:150px}',
      '.ra-scale svg{position:absolute;left:0;top:0;width:100%;height:100%}',
      '.ra-pan{position:absolute;bottom:58px;width:44%;display:flex;justify-content:center;align-items:flex-end;min-height:60px}',
      '.ra-pan.L{left:2%}.ra-pan.R{right:2%}',
      '.ra-stack{display:inline-flex;flex-direction:column;align-items:center;gap:3px}',
      '.ra-row{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;align-items:center}',
      '.ra-bar{align-self:stretch;height:3px;background:#1B1A22;border-radius:2px}',
      '.ra-tile{display:inline-flex;align-items:center;justify-content:center;min-width:42px;height:38px;padding:0 9px;border-radius:9px;background:#fff;border:2px solid #8A6410;font:21px "STIX Two Text",serif;color:#1B1A22;box-sizing:border-box;white-space:nowrap}',
      '.ra-tile.neg{background:#FFF1EE;border-color:#A8382C}',
      '.ra-tile.div{background:#EAF2FF;border-color:#1D4ED8}',
      '.ra-tile.goal{background:#FFE58A;border:3px solid #1B1A22}',
      '.ra-tile .frac{font-size:.75em}',
      '.ra-plus{font:22px "STIX Two Text",serif;color:#1B1A22}',
      '.ra-eqs{position:absolute;left:50%;bottom:66px;transform:translateX(-50%);font:700 26px "STIX Two Text",serif;color:#1B1A22}',
      '.ra-ops{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px}',
      '.ra-ops span{font:700 13px var(--ui,sans-serif)}',
      '.ra-op{font:20px "STIX Two Text",serif;min-width:52px;padding:3px 12px;border-radius:10px;border:2px solid #9C927A;background:#fff;color:#1B1A22;cursor:pointer}',
      '.ra-op:focus-visible{outline:3px solid #B7791F;outline-offset:2px}',
      '.ra-op[disabled]{opacity:.5;cursor:default}',
      '.ra-hist{margin-top:8px;min-height:7.6em;font:19px/1.6 "STIX Two Text",serif}',
      '.ra-hist div{display:flex;gap:10px;align-items:center}',
      '.ra-hist small{font:600 12px var(--ui,sans-serif);color:#4A4458;min-width:9.5em;text-align:right}',
      '.ra-read{font-size:15px;margin-top:6px;min-height:2.9em;color:var(--ink,#1B1A22);line-height:1.6}',
      '.ra-tip{font-size:13px;color:var(--muted,#5A5468);margin-top:2px}',
      '.ra-f{font:22px "STIX Two Text",serif}'
    ].join('\n');
    document.head.appendChild(s);
  }
  css();

  /* ---------------- the manipulative: a formula balance ----------------
     cfg: { L: [[c, 'letters'], ...], R: [...], Ld / Rd: [c, 'letters'] (a denominator), x (the letter to get alone),
            ops: [{ op: 'sub'|'add'|'div'|'mul', t: [c, 'letters'] }], path (op indexes that solve it, for fill),
            hideStill (On your own shows nothing), still, noRead } */
  function side(list, d) { return { t: (list || []).map(function (p) { return T(p[0], p[1]); }), d: d ? T(d[0], d[1]) : null }; }
  function manip(cfg) {
    cfg = cfg || {}; css();
    var node = document.createElement('div'); node.className = 'ra-manip';
    if (cfg.still && cfg.hideStill) { node.style.display = 'none'; return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } }; }
    var x = cfg.x || 'w', live = !cfg.still, locked = false, ops = (cfg.ops || []).map(function (o) { return { op: o.op, t: T(o.t[0], o.t[1]) }; });
    var S, hist, msg = '';
    function reset() { S = { L: side(cfg.L, cfg.Ld), R: side(cfg.R, cfg.Rd) }; hist = [{ h: eqH(S.L, S.R), w: 'start' }]; msg = ''; }
    reset();
    var pad = document.createElement('div'); pad.className = 'ra-pad'; node.appendChild(pad);
    var sc = document.createElement('div'); sc.className = 'ra-scale'; pad.appendChild(sc);
    sc.innerHTML = '<svg viewBox="0 0 600 150" preserveAspectRatio="none" aria-hidden="true"><polygon points="300,98 280,140 320,140" fill="#6B5A3A"/><rect x="250" y="140" width="100" height="7" rx="3" fill="#6B5A3A"/><rect x="18" y="92" width="564" height="7" rx="3" fill="#3B3226"/><circle cx="300" cy="95" r="6" fill="#C9A23B"/></svg>';
    var pl = document.createElement('div'), pr = document.createElement('div'), es = document.createElement('div');
    pl.className = 'ra-pan L'; pr.className = 'ra-pan R'; es.className = 'ra-eqs'; es.textContent = '=';
    sc.appendChild(pl); sc.appendChild(pr); sc.appendChild(es);
    var opRow = document.createElement('div'); opRow.className = 'ra-ops';
    var hb = document.createElement('div'); hb.className = 'ra-hist'; hb.setAttribute('aria-label', 'Working');
    var read = document.createElement('div'); read.className = 'ra-read'; read.setAttribute('aria-live', 'polite');
    function tiles(s) {
      var goal = alone(s, x);
      var row = '<div class="ra-row">' + (s.t.length ? s.t.map(function (t, i) { return (i && t.c > 0 ? '<span class="ra-plus">+</span>' : '') + '<span class="ra-tile' + (goal ? ' goal' : t.c < 0 ? ' neg' : '') + '">' + termH(t, true) + '</span>'; }).join('') : '<span class="ra-tile">0</span>') + '</div>';
      return '<div class="ra-stack">' + row + (s.d ? '<div class="ra-bar"></div><div class="ra-row"><span class="ra-tile div">' + termH(s.d, true) + '</span></div>' : '') + '</div>';
    }
    function solved() { return (alone(S.L, x) && !mentions(S.R, x)) || (alone(S.R, x) && !mentions(S.L, x)); }
    function draw() {
      pl.innerHTML = tiles(S.L); pr.innerHTML = tiles(S.R);
      sc.setAttribute('role', 'img'); sc.setAttribute('aria-label', ('Balance: ' + eqH(S.L, S.R)).replace(/<span class="frac"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, '($1) over ($2)').replace(/<[^>]+>/g, ''));
      var lines = hist.slice(-4);
      hb.innerHTML = lines.map(function (l) { return '<div><small>' + (l.w === 'start' ? 'formula' : l.w) + '</small><span>' + l.h + '</span></div>'; }).join('');
      if (cfg.noRead || !live) { read.innerHTML = ''; return; }
      read.innerHTML = msg || (solved() ? '✓ ' + v(x) + ' is alone: <b>' + (alone(S.L, x) ? eqH(S.L, S.R) : v(x) + ' = ' + sideH(S.L)) + '</b>' : 'Goal: get ' + v(x) + ' alone on one side. Each move is done to both sides.');
    }
    function doOp(o) {
      if (locked) return;
      var L2 = clone(S.L), R2 = clone(S.R);
      if (!apply(L2, o) || !apply(R2, o)) { msg = 'One side is a fraction. Multiply to clear it before you add or subtract.'; draw(); return; }
      S = { L: L2, R: R2 }; msg = ''; hist.push({ h: eqH(S.L, S.R), w: opLabel(o).replace(/<[^>]+>/g, '') + ' both sides' }); draw();
    }
    if (live) {
      opRow.innerHTML = '<span>Do to both sides:</span>';
      ops.forEach(function (o) { var b = document.createElement('button'); b.type = 'button'; b.className = 'ra-op'; b.innerHTML = opLabel(o); b.setAttribute('aria-label', opWords(o).replace(/<[^>]+>/g, '')); b.onclick = function () { doOp(o); }; opRow.appendChild(b); });
      var rb = document.createElement('button'); rb.type = 'button'; rb.className = 'btn small'; rb.textContent = '↺ Start over'; rb.style.marginLeft = 'auto'; rb.onclick = function () { if (!locked) { reset(); draw(); } }; opRow.appendChild(rb);
      pad.appendChild(opRow); pad.appendChild(hb);
      node.appendChild(read);
      var tip = document.createElement('div'); tip.className = 'ra-tip'; tip.textContent = 'Press a move (or Tab to it and press Enter). It happens to both sides, so the scale stays level.'; node.appendChild(tip);
    }
    function set(o) { if (o && o.path) { reset(); (cfg.path || []).forEach(function (i) { doOp(ops[i]); }); } }
    draw();
    return { node: node, get: function () { return { solved: solved(), eq: eqH(S.L, S.R), moves: hist.length - 1 }; }, set: set, lock: function () { locked = true; [].forEach.call(opRow.querySelectorAll('button'), function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): one move (A = lw for w, d = rt for t, V = lwh for h), then use it.
     level 2 (Developed): two moves (P = 2l + 2w for l, A = ½bh for h, ax + by = c for y), then use it.
     level 3 (Deep, stretch): the letter in a denominator (D = m/V for V), or appearing twice (ax + bx = c for x). */
  function F2(a, b) { return frac(a, b); }
  function gen(level, R) {
    if (level === 1) {
      var P1 = R.pick([
        { L: 'A', R: 'lw', x: 'w', o: 'l', name: 'the area of a rectangle', u: function (a, b) { return 'A rectangle has area ' + v('A') + ' = ' + a + ' cm² and length ' + v('l') + ' = ' + b + ' cm. Find its width ' + v('w') + '.'; }, unit: 'cm' },
        { L: 'A', R: 'lw', x: 'l', o: 'w', name: 'the area of a rectangle', u: function (a, b) { return 'A rectangle has area ' + v('A') + ' = ' + a + ' m² and width ' + v('w') + ' = ' + b + ' m. Find its length ' + v('l') + '.'; }, unit: 'm' },
        { L: 'd', R: 'rt', x: 't', o: 'r', name: 'distance = rate × time', u: function (a, b) { return 'A train travels ' + v('d') + ' = ' + a + ' km at ' + v('r') + ' = ' + b + ' km per hour. Find the time ' + v('t') + ' in hours.'; }, unit: 'hours' },
        { L: 'd', R: 'rt', x: 'r', o: 't', name: 'distance = rate × time', u: function (a, b) { return 'A cyclist rides ' + v('d') + ' = ' + a + ' km in ' + v('t') + ' = ' + b + ' hours. Find the rate ' + v('r') + ' in km per hour.'; }, unit: 'km/h' },
        { L: 'V', R: 'lwh', x: 'h', o: 'lw', name: 'the volume of a box', u: function (a, b, l2) { return 'A box has volume ' + v('V') + ' = ' + a + ' cm³, length ' + v('l') + ' = ' + b + ' cm and width ' + v('w') + ' = ' + l2 + ' cm. Find its height ' + v('h') + '.'; }, unit: 'cm' }]);
      var ans = R.i(3, 12), k1 = R.i(3, 12), k2 = R.i(2, 6), other = P1.o.length === 2 ? k1 * k2 : k1, tot = ans * other;
      var xs = v(P1.x), os = vs(P1.o), Ls = v(P1.L), orig = Ls + ' = ' + vs(P1.R);
      var d1 = mc('Divide both sides by ' + os, [
        { t: 'Subtract ' + os + ' from both sides', say: xs + ' is multiplied by ' + os + ', not added to it. Undo multiplying with dividing.' },
        { t: 'Multiply both sides by ' + os, say: 'That multiplies again. The inverse of × is ÷.' }], R);
      var d2 = mc(xs + ' = ' + F2(Ls, os), [
        { t: xs + ' = ' + Ls + ' − ' + os, say: 'That subtracts instead of divides. ' + xs + ' is multiplied by ' + os + '.' },
        { t: xs + ' = ' + F2(os, Ls), say: 'Upside down: ' + Ls + ' is divided BY ' + os + '.' }], R);
      var ops1 = [{ op: 'div', t: [1, P1.o] }, { op: 'sub', t: [1, P1.o] }, { op: 'mul', t: [1, P1.o] }];
      return {
        q: 'Solve ' + orig + ' (' + P1.name + ') for ' + xs + '. Then use it: ' + P1.u(tot, k1, k2),
        fig: { manip: { L: [[1, P1.L]], R: [[1, P1.R]], x: P1.x, ops: ops1, path: [0], hideStill: true } },
        steps: [
          { kind: 'decide', key: 'ra-undo-mult', type: 'mc', q: 'In ' + orig + ', ' + xs + ' is multiplied by ' + os + '. What gets ' + xs + ' alone?', choices: d1.choices, ans: d1.ans, trap: d1.trap,
            hint: 'What undoes multiplying? Try it on the balance.', why: 'Undo × ' + os + ' with ÷ ' + os + ', on both sides.' },
          { kind: 'do', type: 'mc', final: 1, q: 'Which formula gives ' + xs + '?', choices: d2.choices, ans: d2.ans, trap: d2.trap, hint: 'Divide both sides by ' + os + ': the ' + os + ' cancels on the side with ' + xs + '.',
            why: eq(F2(Ls, os) + ' = ' + F2(vs(P1.R), os)) + eq(xs + ' = ' + F2(Ls, os)) },
          { kind: 'do', type: 'num', final: 1, lab: xs + ' =', unit: P1.unit, ownq: P1.u(tot, k1, k2).replace(/^.*\. /, ''), q: 'Use it: ' + xs + ' = ' + F2(tot, P1.o.length === 2 ? k1 + ' × ' + k2 : k1) + ' = ?', ans: [ans],
            hint: 'Divide ' + tot + ' by ' + other + '.', why: eq(xs + ' = ' + F2(tot, P1.o.length === 2 ? k1 + ' × ' + k2 : k1)) + eq(xs + ' = ' + ans) + 'Check in ' + orig + ': ' + (P1.o.length === 2 ? k1 + ' × ' + k2 : k1) + ' × ' + ans + ' = ' + tot + ' ✓',
            trap: { v: [tot - other, other / tot].filter(function (w) { return !close(w, ans); }), say: 'Use the rearranged formula: divide.' } }
        ],
        verify: function () { return ans * other === tot && tot / other === ans; }
      };
    }
    if (level === 2) {
      var kind = R.pick(['P', 'A', 'std']);
      if (kind === 'P') {   // P = 2l + 2w, for l or for w
        var forL = R.f() < 0.5, x2 = forL ? 'l' : 'w', o2 = forL ? 'w' : 'l', L2v = R.i(3, 15), W2v = R.i(2, 12), Pv = 2 * L2v + 2 * W2v, want = forL ? L2v : W2v, give = forL ? W2v : L2v;
        var X2 = v(x2), O2 = v(o2), PP = v('P'), orig2 = PP + ' = 2' + v('l') + ' + 2' + v('w');
        var a1 = mc('Subtract 2' + O2 + ' from both sides', [
          { t: 'Divide only ' + PP + ' by 2', say: 'Dividing has to happen to every term on both sides. Take 2' + O2 + ' away first.' },
          { t: 'Subtract 2 from both sides', say: 'The 2 multiplies ' + X2 + '; it isn\'t added. Move the whole 2' + O2 + ' term first.' }], R);
        var a2 = mc(PP + ' − 2' + O2 + ' = 2' + X2, [
          { t: PP + ' + 2' + O2 + ' = 2' + X2, say: 'Subtracting 2' + O2 + ' from the right means subtracting it on the left too: − 2' + O2 + '.' },
          { t: PP + ' − ' + O2 + ' = 2' + X2, say: 'The whole term is 2' + O2 + ', so subtract 2' + O2 + '.' }], R);
        var a3 = mc('Divide both sides by 2 (the whole left side)', [
          { t: 'Divide only ' + PP + ' by 2', say: 'Trap: dividing only one term. (' + PP + ' − 2' + O2 + ') is ALL divided by 2.' },
          { t: 'Subtract 2 from both sides', say: '2' + X2 + ' means 2 × ' + X2 + ': undo it by dividing.' }], R);
        var a4 = mc(X2 + ' = ' + F2(PP + ' − 2' + O2, 2), [
          { t: X2 + ' = ' + F2(PP, 2) + ' − 2' + O2, say: 'Only ' + PP + ' was divided. Divide the whole side: (' + PP + ' − 2' + O2 + ') ÷ 2.' },
          { t: X2 + ' = ' + PP + ' − 2' + O2 + ' − 2', say: 'That subtracts instead of divides.' }], R);
        return {
          q: 'Solve the perimeter formula ' + orig2 + ' for ' + X2 + '. Then find ' + X2 + ' when ' + PP + ' = ' + Pv + ' cm and ' + O2 + ' = ' + give + ' cm.',
          fig: { manip: { L: [[1, 'P']], R: [[2, 'l'], [2, 'w']], x: x2, ops: [{ op: 'sub', t: [2, o2] }, { op: 'sub', t: [2, x2] }, { op: 'div', t: [2, ''] }, { op: 'mul', t: [2, ''] }], path: [0, 2], hideStill: true } },
          steps: [
            { kind: 'decide', key: 'ra-sub-first', type: 'mc', q: 'What do you do first to get ' + X2 + ' alone?', choices: a1.choices, ans: a1.ans, trap: a1.trap, hint: 'Clear away the term without ' + X2 + ' first.', why: 'Take 2' + O2 + ' off both sides.' },
            { kind: 'do', type: 'mc', q: 'What does it look like now?', choices: a2.choices, ans: a2.ans, trap: a2.trap, hint: 'Both sides lose 2' + O2 + '.', why: eq(PP + ' − 2' + O2 + ' = 2' + X2) },
            { kind: 'decide', key: 'ra-div-all', type: 'mc', q: 'Now ' + PP + ' − 2' + O2 + ' = 2' + X2 + '. What next?', choices: a3.choices, ans: a3.ans, trap: a3.trap, hint: X2 + ' is multiplied by 2.', why: 'Divide both sides by 2: all of ' + PP + ' − 2' + O2 + ' is divided.' },
            { kind: 'do', type: 'mc', final: 1, q: 'Which formula gives ' + X2 + '?', choices: a4.choices, ans: a4.ans, trap: a4.trap, hint: 'The fraction bar goes under the whole left side.', why: eq(F2(PP + ' − 2' + O2, 2) + ' = ' + F2('2' + X2, 2)) + eq(X2 + ' = ' + F2(PP + ' − 2' + O2, 2)) },
            { kind: 'do', type: 'num', final: 1, lab: X2 + ' =', unit: 'cm', ownq: 'Find ' + X2 + ' when ' + PP + ' = ' + Pv + ' cm and ' + O2 + ' = ' + give + ' cm.', q: X2 + ' = ' + F2(Pv + ' − 2(' + give + ')', 2) + ' = ?', ans: [want],
              hint: Pv + ' − ' + 2 * give + ' first, then ÷ 2.', why: eq(X2 + ' = ' + F2(Pv + ' − ' + 2 * give, 2)) + eq(X2 + ' = ' + F2(Pv - 2 * give, 2)) + eq(X2 + ' = ' + want) + 'Check: 2(' + L2v + ') + 2(' + W2v + ') = ' + Pv + ' ✓',
              trap: { v: [Pv / 2 - 2 * give, Pv - 2 * give].filter(function (w) { return !close(w, want); }), say: 'Divide ALL of ' + Pv + ' − ' + 2 * give + ' by 2.' } }
          ],
          verify: function () { return 2 * L2v + 2 * W2v === Pv && (Pv - 2 * give) / 2 === want; }
        };
      }
      if (kind === 'A') {   // A = ½bh, for h or for b
        var forH = R.f() < 0.5, x3 = forH ? 'h' : 'b', o3 = forH ? 'b' : 'h', bv = R.i(2, 14), hv = R.i(2, 12); if ((bv * hv) % 2) bv++;
        var Av = bv * hv / 2, want3 = forH ? hv : bv, give3 = forH ? bv : hv, X3 = v(x3), O3 = v(o3), AA = v('A'), half = frac(1, 2), orig3 = AA + ' = ' + half + vs('bh');
        var b1 = mc('Multiply both sides by 2', [
          { t: 'Divide both sides by 2', say: 'The ' + half + ' already divides by 2. Undo it by multiplying by 2.' },
          { t: 'Subtract ' + half + ' from both sides', say: half + ' multiplies ' + vs('bh') + '; it isn\'t added. Undo multiplying.' }], R);
        var b2 = mc('2' + AA + ' = ' + vs('bh'), [
          { t: AA + ' = ' + vs('bh'), say: 'Both sides were multiplied by 2, so the left becomes 2' + AA + '.' },
          { t: '2' + AA + ' = 2' + vs('bh'), say: '2 × ' + half + vs('bh') + ' = ' + vs('bh') + ': the 2 and the ' + half + ' cancel.' }], R);
        var b3 = mc('Divide both sides by ' + O3, [
          { t: 'Subtract ' + O3 + ' from both sides', say: O3 + ' multiplies ' + X3 + '. Undo it by dividing.' },
          { t: 'Divide both sides by 2', say: 'The 2 is on the other side now. ' + X3 + ' is multiplied by ' + O3 + '.' }], R);
        var b4 = mc(X3 + ' = ' + F2('2' + AA, O3), [
          { t: X3 + ' = ' + F2(AA, '2' + O3), say: 'Moving a coefficient across inverts it: the ' + half + ' becomes × 2, on top.' },
          { t: X3 + ' = 2' + AA + ' − ' + O3, say: 'That subtracts instead of divides.' }], R);
        return {
          q: 'The area of a triangle is ' + orig3 + '. Solve it for ' + X3 + '. Then find ' + X3 + ' when ' + AA + ' = ' + Av + ' cm² and ' + O3 + ' = ' + give3 + ' cm.',
          fig: { manip: { L: [[1, 'A']], R: [[0.5, 'bh']], x: x3, ops: [{ op: 'mul', t: [2, ''] }, { op: 'div', t: [2, ''] }, { op: 'div', t: [1, o3] }, { op: 'sub', t: [1, o3] }], path: [0, 2], hideStill: true } },
          steps: [
            { kind: 'decide', key: 'ra-clear-half', type: 'mc', q: 'What do you do first to clear the ' + half + '?', choices: b1.choices, ans: b1.ans, trap: b1.trap, hint: 'What undoes taking half?', why: '2 × ' + half + ' = 1, so multiply both sides by 2.' },
            { kind: 'do', type: 'mc', q: 'What does it look like now?', choices: b2.choices, ans: b2.ans, trap: b2.trap, hint: 'Multiply EVERY side by 2.', why: eq('2' + AA + ' = ' + vs('bh')) },
            { kind: 'decide', key: 'ra-div-other', type: 'mc', q: 'Now 2' + AA + ' = ' + vs('bh') + '. What next?', choices: b3.choices, ans: b3.ans, trap: b3.trap, hint: X3 + ' is multiplied by ' + O3 + '.', why: 'Divide both sides by ' + O3 + '.' },
            { kind: 'do', type: 'mc', final: 1, q: 'Which formula gives ' + X3 + '?', choices: b4.choices, ans: b4.ans, trap: b4.trap, hint: 'Divide 2' + AA + ' by ' + O3 + '.', why: eq(X3 + ' = ' + F2('2' + AA, O3)) },
            { kind: 'do', type: 'num', final: 1, lab: X3 + ' =', unit: 'cm', ownq: 'Find ' + X3 + ' when ' + AA + ' = ' + Av + ' cm² and ' + O3 + ' = ' + give3 + ' cm.', q: X3 + ' = ' + F2('2 × ' + Av, give3) + ' = ?', ans: [want3],
              hint: '2 × ' + Av + ' = ' + 2 * Av + '. Divide by ' + give3 + '.', why: eq(X3 + ' = ' + F2(2 * Av, give3)) + eq(X3 + ' = ' + want3) + 'Check: ' + half + '(' + bv + ')(' + hv + ') = ' + Av + ' ✓',
              trap: { v: [Av / give3, Av / (2 * give3)].filter(function (w) { return !close(w, want3); }), say: 'Multiply ' + AA + ' by 2 first: the ' + half + ' becomes × 2.' } }
          ],
          verify: function () { return close(0.5 * bv * hv, Av) && close(2 * Av / give3, want3); }
        };
      }
      // ax + by = c, for y
      var a = R.i(1, 6), b = R.pick([2, 3, 4, 5]), c = R.pick([6, 8, 10, 12, 15, 20, 24]), xv = R.pick([-4, -2, -1, 1, 2, 3, 5]); if (a === b) a++;
      var yv = (c - a * xv) / b, Xx = v('x'), Yy = v('y'), ax = (a === 1 ? '' : a) + Xx, orig4 = ax + ' + ' + b + Yy + ' = ' + c;
      var c1 = mc('Subtract ' + ax + ' from both sides', [
        { t: 'Divide only ' + c + ' by ' + b, say: 'Dividing must reach every term. Move the ' + Xx + '-term first.' },
        { t: 'Subtract ' + b + ' from both sides', say: b + ' multiplies ' + Yy + '. Move the ' + ax + ' term first.' }], R);
      var c2 = mc(b + Yy + ' = ' + c + ' − ' + ax, [
        { t: b + Yy + ' = ' + c + ' + ' + ax, say: 'Subtracting ' + ax + ' makes it − ' + ax + ' on the other side.' },
        { t: b + Yy + ' = ' + ax + ' − ' + c, say: 'It is ' + c + ' take away ' + ax + ', in that order.' }], R);
      var c3 = mc('Divide both sides by ' + b, [
        { t: 'Subtract ' + b + ' from both sides', say: b + Yy + ' means ' + b + ' × ' + Yy + '. Divide.' },
        { t: 'Divide only ' + c + ' by ' + b, say: 'Trap: divide the whole side, ' + Xx + '-term too.' }], R);
      var c4 = mc(Yy + ' = ' + F2(c + ' − ' + ax, b), [
        { t: Yy + ' = ' + F2(c, b) + ' − ' + ax, say: 'Only ' + c + ' was divided. The ' + ax + ' must be divided by ' + b + ' too.' },
        { t: Yy + ' = ' + c + ' − ' + ax + ' − ' + b, say: 'That subtracts instead of divides.' }], R);
      return {
        q: 'Solve ' + orig4 + ' for ' + Yy + '. Then find ' + Yy + ' when ' + Xx + ' = ' + num(xv) + '.',
        fig: { manip: { L: [[a, 'x'], [b, 'y']], R: [[c, '']], x: 'y', ops: [{ op: 'sub', t: [a, 'x'] }, { op: 'sub', t: [c, ''] }, { op: 'div', t: [b, ''] }, { op: 'sub', t: [b, ''] }], path: [0, 2], hideStill: true } },
        steps: [
          { kind: 'decide', key: 'ra-sub-first', type: 'mc', q: 'What do you do first to get ' + Yy + ' alone?', choices: c1.choices, ans: c1.ans, trap: c1.trap, hint: 'Move the term without ' + Yy + ' first.', why: 'Take ' + ax + ' off both sides.' },
          { kind: 'do', type: 'mc', q: 'What does it look like now?', choices: c2.choices, ans: c2.ans, trap: c2.trap, hint: 'Both sides lose ' + ax + '.', why: eq(b + Yy + ' = ' + c + ' − ' + ax) },
          { kind: 'decide', key: 'ra-div-all', type: 'mc', q: 'Now ' + b + Yy + ' = ' + c + ' − ' + ax + '. What next?', choices: c3.choices, ans: c3.ans, trap: c3.trap, hint: Yy + ' is multiplied by ' + b + '.', why: 'Divide both sides by ' + b + ': the whole right side.' },
          { kind: 'do', type: 'mc', final: 1, q: 'Which formula gives ' + Yy + '?', choices: c4.choices, ans: c4.ans, trap: c4.trap, hint: 'The fraction bar goes under the whole right side.', why: eq(Yy + ' = ' + F2(c + ' − ' + ax, b)) },
          { kind: 'do', type: 'num', final: 1, lab: Yy + ' =', ownq: 'Find ' + Yy + ' when ' + Xx + ' = ' + num(xv) + '.', q: Yy + ' = ' + F2(c + ' − ' + (a === 1 ? '' : a) + '(' + num(xv) + ')', b) + ' = ?', ans: [yv], frac: true,
            hint: 'Work out the top first: ' + c + ' − ' + par(a * xv) + '. A fraction is fine.', why: eq(Yy + ' = ' + F2(c + ' − ' + par(a * xv), b)) + eq(Yy + ' = ' + F2(c - a * xv, b)) + (Number.isInteger(c - a * xv) && gcd(c - a * xv, b) === 1 && !Number.isInteger(yv) ? '' : eq(Yy + ' = ' + num(yv))) + 'Check: ' + (a === 1 ? '' : a) + '(' + num(xv) + ') + ' + b + '(' + num(yv) + ') = ' + c + ' ✓',
            trap: [{ v: [c / b - a * xv].filter(function (w) { return !close(w, yv); }), say: 'Divide the WHOLE top by ' + b + ', not just ' + c + '.' }, { v: [(c + a * xv) / b].filter(function (w) { return !close(w, yv); }), say: 'Check the sign: ' + c + ' − ' + par(a * xv) + '.' }] }
        ],
        verify: function () { return close(a * xv + b * yv, c); }
      };
    }
    // level 3: the letter in a denominator, or appearing twice
    if (R.f() < 0.6) {
      var Dk = R.pick([
        { a: 'D', top: 'm', x: 'V', name: 'density = mass ÷ volume', use: function (p, q) { return 'Find the volume ' + v('V') + ' (in cm³) of a rock with mass ' + v('m') + ' = ' + p + ' g and density ' + v('D') + ' = ' + q + ' g per cm³.'; }, unit: 'cm³' },
        { a: 's', top: 'd', x: 't', name: 'speed = distance ÷ time', use: function (p, q) { return 'Find the time ' + v('t') + ' (in hours) for a trip of ' + v('d') + ' = ' + p + ' km at a speed of ' + v('s') + ' = ' + q + ' km per hour.'; }, unit: 'hours' },
        { a: 'p', top: 'F', x: 'A', name: 'pressure = force ÷ area', use: function (p, q) { return 'Find the area ' + v('A') + ' (in m²) when the force is ' + v('F') + ' = ' + p + ' N and the pressure is ' + v('p') + ' = ' + q + ' N per m².'; }, unit: 'm²' }]);
      var ansD = R.i(2, 12), qv = R.i(2, 15), pv = ansD * qv, Aa = v(Dk.a), Tp = v(Dk.top), Xd = v(Dk.x), orig5 = Aa + ' = ' + F2(Tp, Xd);
      var e1 = mc('Multiply both sides by ' + Xd, [
        { t: 'Divide both sides by ' + Tp, say: Xd + ' is stuck in the denominator. Clear it first: multiply by ' + Xd + '.' },
        { t: 'Subtract ' + Xd + ' from both sides', say: Tp + ' is divided by ' + Xd + ', not take away. Undo dividing by multiplying.' }], R);
      var e2 = mc(Aa + Xd + ' = ' + Tp, [
        { t: Aa + ' = ' + Tp + Xd, say: 'Multiply BOTH sides by ' + Xd + ': the left becomes ' + Aa + Xd + ', and on the right the ' + Xd + ' cancels.' },
        { t: Aa + ' − ' + Xd + ' = ' + Tp, say: 'Undo dividing with multiplying, not subtracting.' }], R);
      var e3 = mc('Divide both sides by ' + Aa, [
        { t: 'Divide both sides by ' + Tp, say: Xd + ' is multiplied by ' + Aa + ', so divide by ' + Aa + '.' },
        { t: 'Subtract ' + Aa + ' from both sides', say: Aa + Xd + ' means ' + Aa + ' × ' + Xd + '. Divide.' }], R);
      var e4 = mc(Xd + ' = ' + F2(Tp, Aa), [
        { t: Xd + ' = ' + F2(Aa, Tp), say: 'Upside down: ' + Tp + ' is divided BY ' + Aa + '.' },
        { t: Xd + ' = ' + Tp + Aa, say: 'Moving ' + Aa + ' across inverts it: × becomes ÷.' }], R);
      return {
        q: 'Solve ' + orig5 + ' (' + Dk.name + ') for ' + Xd + '. Then use it: ' + Dk.use(pv, qv),
        fig: { manip: { L: [[1, Dk.a]], R: [[1, Dk.top]], Rd: [1, Dk.x], x: Dk.x, ops: [{ op: 'mul', t: [1, Dk.x] }, { op: 'div', t: [1, Dk.a] }, { op: 'div', t: [1, Dk.top] }, { op: 'sub', t: [1, Dk.x] }], path: [0, 1], hideStill: true } },
        steps: [
          { kind: 'decide', key: 'ra-clear-den', type: 'mc', q: Xd + ' is in the denominator. What do you do first?', choices: e1.choices, ans: e1.ans, trap: e1.trap, hint: 'Get ' + Xd + ' out from under the fraction bar.', why: 'Multiply both sides by ' + Xd + ': ' + F2(Tp, Xd) + ' × ' + Xd + ' = ' + Tp + '.' },
          { kind: 'do', type: 'mc', q: 'What does it look like now?', choices: e2.choices, ans: e2.ans, trap: e2.trap, hint: 'Both sides × ' + Xd + '.', why: eq(Aa + Xd + ' = ' + Tp) },
          { kind: 'decide', key: 'ra-div-other', type: 'mc', q: 'Now ' + Aa + Xd + ' = ' + Tp + '. What next?', choices: e3.choices, ans: e3.ans, trap: e3.trap, hint: Xd + ' is multiplied by ' + Aa + '.', why: 'Divide both sides by ' + Aa + '.' },
          { kind: 'do', type: 'mc', final: 1, q: 'Which formula gives ' + Xd + '?', choices: e4.choices, ans: e4.ans, trap: e4.trap, hint: Tp + ' divided by ' + Aa + '.', why: eq(Xd + ' = ' + F2(Tp, Aa)) },
          { kind: 'do', type: 'num', final: 1, lab: Xd + ' =', unit: Dk.unit, ownq: Dk.use(pv, qv), q: Xd + ' = ' + F2(pv, qv) + ' = ?', ans: [ansD], hint: 'Divide ' + pv + ' by ' + qv + '.',
            why: eq(Xd + ' = ' + F2(pv, qv)) + eq(Xd + ' = ' + ansD) + 'Check: ' + F2(pv, ansD) + ' = ' + qv + ' ✓', trap: { v: [qv / pv, pv * qv].filter(function (w) { return !close(w, ansD); }), say: 'Use ' + Xd + ' = ' + F2(Tp, Aa) + ': ' + pv + ' ÷ ' + qv + '.' } }
        ],
        verify: function () { return close(pv / ansD, qv); }
      };
    }
    // ax + bx = c for x: the letter appears twice, so factor it out
    var Xv = v('x'), Av2 = v('a'), Bv2 = v('b'), Cv2 = v('c'), aa = R.i(2, 7), bb = R.i(1, 6), xx = R.i(2, 9), cc = (aa + bb) * xx, orig6 = Av2 + Xv + ' + ' + Bv2 + Xv + ' = ' + Cv2;
    var f1 = mc('Factor out ' + Xv + ': ' + Xv + '(' + Av2 + ' + ' + Bv2 + ') = ' + Cv2, [
      { t: 'Divide both sides by ' + Av2, say: 'Only the first term has ' + Av2 + ': you\'d still have ' + Xv + ' in two places.' },
      { t: 'Subtract ' + Bv2 + Xv + ' from both sides', say: 'Then ' + Av2 + Xv + ' = ' + Cv2 + ' − ' + Bv2 + Xv + ': ' + Xv + ' is still on both sides.' }], R);
    var f3 = mc(Xv + ' = ' + F2(Cv2, Av2 + ' + ' + Bv2), [
      { t: Xv + ' = ' + F2(Cv2, Av2) + ' + ' + Bv2, say: 'Divide by the whole bracket (' + Av2 + ' + ' + Bv2 + '), not just by ' + Av2 + '.' },
      { t: Xv + ' = ' + Cv2 + ' − ' + Av2 + ' − ' + Bv2, say: Av2 + ' and ' + Bv2 + ' multiply ' + Xv + '. Undo with dividing, not subtracting.' }], R);
    var f2 = mc('Divide both sides by (' + Av2 + ' + ' + Bv2 + ')', [
      { t: 'Subtract (' + Av2 + ' + ' + Bv2 + ') from both sides', say: Xv + ' is multiplied by the bracket. Divide.' },
      { t: 'Divide both sides by ' + Av2 + ', then by ' + Bv2, say: 'The bracket is a SUM, ' + Av2 + ' + ' + Bv2 + '. Divide by the whole sum at once.' }], R);
    return {
      q: Xv + ' appears twice in ' + orig6 + '. Solve it for ' + Xv + '. Then find ' + Xv + ' when ' + Av2 + ' = ' + aa + ', ' + Bv2 + ' = ' + bb + ' and ' + Cv2 + ' = ' + cc + '.',
      steps: [
        { kind: 'decide', key: 'ra-factor', type: 'mc', q: 'How can you get ' + Xv + ' in just one place?', choices: f1.choices, ans: f1.ans, trap: f1.trap, hint: 'Both terms on the left have ' + Xv + ' in common.', why: eq(Xv + '(' + Av2 + ' + ' + Bv2 + ') = ' + Cv2) + 'The distributive property, backwards.' },
        { kind: 'decide', key: 'ra-div-sum', type: 'mc', q: 'Now ' + Xv + '(' + Av2 + ' + ' + Bv2 + ') = ' + Cv2 + '. What next?', choices: f2.choices, ans: f2.ans, trap: f2.trap, hint: Xv + ' is multiplied by one thing: the bracket.', why: 'Divide both sides by (' + Av2 + ' + ' + Bv2 + ').' },
        { kind: 'do', type: 'mc', final: 1, q: 'Which formula gives ' + Xv + '?', choices: f3.choices, ans: f3.ans, trap: f3.trap, hint: 'The whole sum goes under the bar.', why: eq(Xv + ' = ' + F2(Cv2, Av2 + ' + ' + Bv2)) },
        { kind: 'do', type: 'num', final: 1, lab: Xv + ' =', ownq: 'Find ' + Xv + ' when ' + Av2 + ' = ' + aa + ', ' + Bv2 + ' = ' + bb + ' and ' + Cv2 + ' = ' + cc + '.', q: Xv + ' = ' + F2(cc, aa + ' + ' + bb) + ' = ?', ans: [xx], hint: aa + ' + ' + bb + ' = ' + (aa + bb) + '. Divide ' + cc + ' by it.',
          why: eq(Xv + ' = ' + F2(cc, aa + bb)) + eq(Xv + ' = ' + xx) + 'Check: ' + aa + '(' + xx + ') + ' + bb + '(' + xx + ') = ' + cc + ' ✓', trap: { v: [cc / aa + bb, cc - aa - bb].filter(function (w) { return !close(w, xx); }), say: 'Divide by the whole sum: ' + aa + ' + ' + bb + ' = ' + (aa + bb) + '.' } }
      ],
      verify: function () { return aa * xx + bb * xx === cc; }
    };
  }

  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }
  var A = v('A'), L = v('l'), W = v('w'), P = v('P'), Dd = v('d'), Rr = v('r'), Tt = v('t'), Bb = v('b'), Hh = v('h');
  SK[ID] = {
    id: ID, area: 'OA', name: 'Rearrange formulas', full: 'Rearrange formulas',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'Distance = rate × time: ' + Dd + ' = ' + Rr + Tt + '. A car must go 180 km at 60 km per hour. Which calculation gives the time?',
      choices: ['180 ÷ 60', '180 − 60', '180 × 60'], ans: 0,
      after: '180 ÷ 60 = 3 hours. Dividing undoes the multiplying in ' + Rr + Tt + '. Rearranging ' + Dd + ' = ' + Rr + Tt + ' into ' + Tt + ' = ' + frac(Dd, Rr) + ' does that once, for every trip.'
    },
    notes: [
      { text: 'A formula is an equation with letters. To solve ' + A + ' = ' + L + W + ' for ' + W + ', do the same move to both sides until ' + W + ' is alone. Try a move on the balance.',
        manip: { L: [[1, 'A']], R: [[1, 'lw']], x: 'w', ops: [{ op: 'sub', t: [1, 'l'] }, { op: 'div', t: [1, 'l'] }, { op: 'mul', t: [1, 'l'] }], path: [1] },
        blank: { type: 'manip', check: function (s) { return s.solved; }, ans: 'w alone', fill: function (mp) { mp.set({ path: 1 }); }, no: 'w is multiplied by l, so press ÷ l. (− l gives A − l = lw − l: true, but w is not alone.)' },
        keep: 'Do the same move to <b>both sides</b> until the letter is alone.' },
      { text: 'So what is ' + W + '?',
        blank: { type: 'choose', choices: [W + ' = ' + frac(A, L), W + ' = ' + A + ' − ' + L, W + ' = ' + frac(L, A)], ans: 0, no: 'Dividing both sides by l leaves w on the right and A over l on the left.' },
        keep: A + ' = ' + L + W + ' → ÷ ' + L + ' → <span class="ra-f">' + W + ' = ' + frac(A, L) + '</span>' },
      { text: 'Now use it. A rectangle has ' + A + ' = 24 cm² and ' + L + ' = 6 cm.',
        blank: { type: 'type', text: 'w = 24 ÷ 6 = {{0}} cm', ans: [4], no: '24 ÷ 6 = 4.' },
        keep: 'Use it: ' + W + ' = ' + frac(24, 6) + ' = {{0}} cm.' },
      { text: 'Two moves: solve ' + P + ' = 2' + L + ' + 2' + W + ' for ' + L + '. Take away the term without ' + L + ' first, then undo the 2.',
        manip: { L: [[1, 'P']], R: [[2, 'l'], [2, 'w']], x: 'l', ops: [{ op: 'sub', t: [2, 'w'] }, { op: 'sub', t: [2, 'l'] }, { op: 'div', t: [2, ''] }, { op: 'mul', t: [2, ''] }], path: [0, 2] },
        blank: { type: 'manip', check: function (s) { return s.solved; }, ans: 'l alone', fill: function (mp) { mp.set({ path: 1 }); }, no: 'Press − 2w, then ÷ 2.' },
        keep: P + ' = 2' + L + ' + 2' + W + ' → − 2' + W + ' → ' + P + ' − 2' + W + ' = 2' + L + ' → ÷ 2 → <span class="ra-f">' + L + ' = ' + frac(P + ' − 2' + W, 2) + '</span>' },
      { text: 'Ben does it in one go and writes ' + L + ' = ' + frac(P, 2) + ' − 2' + W + '. What went wrong?',
        blank: { type: 'choose', choices: ['Nothing: it is the same thing', 'He divided only P by 2. The whole side P − 2w is divided by 2'], fmt: true, ans: 1, no: 'Dividing a side means dividing ALL of it: (P − 2w) ÷ 2.' },
        keep: 'Trap: divide <b>every</b> term, or put the whole side over the bar.' },
      { text: 'Solve ' + Dd + ' = ' + Rr + Tt + ' for ' + Tt + '.',
        blank: { type: 'choose', choices: [Tt + ' = ' + frac(Dd, Rr), Tt + ' = ' + Dd + ' − ' + Rr, Tt + ' = ' + Dd + Rr], ans: 0, no: 't is multiplied by r, so divide both sides by r. Subtracting r would be undoing an addition.' },
        keep: Dd + ' = ' + Rr + Tt + ' → ' + Tt + ' = ' + frac(Dd, Rr) + '. Trap: don\'t subtract when the letter is multiplied.' },
      { text: 'Use it: a trip of ' + Dd + ' = 150 km at ' + Rr + ' = 50 km per hour.',
        blank: { type: 'type', text: 't = 150 ÷ 50 = {{0}} hours', ans: [3], no: '150 ÷ 50 = 3.' },
        keep: Tt + ' = ' + frac(150, 50) + ' = {{0}} hours.' },
      { text: 'A triangle: ' + A + ' = ' + frac(1, 2) + Bb + Hh + '. To solve for ' + Hh + ', what do you do first?',
        blank: { type: 'choose', choices: ['Multiply both sides by 2', 'Divide both sides by 2', 'Subtract ½ from both sides'], ans: 0, no: 'The ½ divides by 2. Undo it: × 2 gives 2A = bh. Then ÷ b.' },
        keep: A + ' = ' + frac(1, 2) + Bb + Hh + ' → × 2 → 2' + A + ' = ' + Bb + Hh + ' → ÷ ' + Bb + ' → <span class="ra-f">' + Hh + ' = ' + frac('2' + A, Bb) + '</span>' }
    ],
    example: {
      q: 'Solve 3' + v('x') + ' + 2' + v('y') + ' = 12 for ' + v('y') + '. Then find ' + v('y') + ' when ' + v('x') + ' = 2.',
      fig: { manip: { L: [[3, 'x'], [2, 'y']], R: [[12, '']], x: 'y', ops: [{ op: 'sub', t: [3, 'x'] }, { op: 'sub', t: [12, ''] }, { op: 'div', t: [2, ''] }, { op: 'sub', t: [2, ''] }], path: [0, 2] } },
      steps: [
        { type: 'mc', q: 'What do you do first?', choices: ['Subtract 3x from both sides', 'Divide only 12 by 2', 'Subtract 2 from both sides'], ans: 0 },
        { type: 'mc', q: 'What does it look like now?', choices: ['2y = 12 − 3x', '2y = 12 + 3x', '2y = 3x − 12'], ans: 0 },
        { type: 'mc', q: 'What next?', choices: ['Divide both sides by 2', 'Divide only 12 by 2', 'Subtract 2 from both sides'], ans: 0 },
        { type: 'mc', q: 'Which formula gives ' + v('y') + '?', choices: [v('y') + ' = ' + frac('12 − 3' + v('x'), 2), v('y') + ' = 6 − 3' + v('x'), v('y') + ' = 12 − 3' + v('x') + ' − 2'], ans: 0 },
        { type: 'num', q: 'When ' + v('x') + ' = 2: ' + v('y') + ' = ' + frac('12 − 3(2)', 2) + ' = ?', ans: [3] }
      ],
      whys: ['Move the term without ' + v('y') + ' first: − 3' + v('x') + ' on both sides.',
        EQ('2' + v('y') + ' = 12 − 3' + v('x')),
        v('y') + ' is multiplied by 2: divide the WHOLE of both sides by 2.',
        EQ(v('y') + ' = ' + frac('12 − 3' + v('x'), 2)) + '6 − 3' + v('x') + ' divides only the 12: that is the trap.',
        EQ(v('y') + ' = ' + frac(6, 2)) + EQ(v('y') + ' = 3') + 'Check: 3(2) + 2(3) = 12 ✓']
    },
    summaryTitle: 'Rearrange formulas'
  };
})();
