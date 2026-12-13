/* Skill: Linear equations with variables on both sides (oa-linear-eq).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a balance-scale manipulative that has
   x-bags and unit blocks on BOTH pans (plus bracketed groups to distribute), guided practice in decide / do steps,
   then On your own. The method is always the same: clear brackets or fractions, collect the x-terms on one side
   (take the same x-bags off both sides), then the units, then split into equal groups. Problems are generated fresh;
   every answer is computed by that method and then checked a second way (substituting it into both original sides). */
(function () {
  'use strict';
  var ID = 'oa-linear-eq', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var X = '<i class="mv">x</i>';
  function EQ(h) { return '<div class="eqln">' + h + '</div>'; }
  function eq(h) { return E() && E().eq ? E().eq(h) : EQ(h); }
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  function num(v) {   // whole, short decimal, or stacked fraction, with a real minus sign
    var r = Math.round(v * 1e9) / 1e9, s = r < 0 ? '−' : '', a = Math.abs(r);
    if (close(a, Math.round(a))) return s + Math.round(a);
    if (close(a * 100, Math.round(a * 100))) return s + String(Math.round(a * 100) / 100);
    for (var d = 2; d <= 60; d++) { var n = a * d; if (close(n, Math.round(n))) { var g = gcd(Math.round(n), d); return s + frac(Math.round(n) / g, d / g); } }
    return s + String(Math.round(a * 1000) / 1000);
  }
  function par(v) { return v < 0 ? '(' + num(v) + ')' : num(v); }
  function xT(a) { return close(a, 1) ? X : close(a, -1) ? '−' + X : num(a) + X; }
  function plus(b) { return (b < 0 ? ' − ' : ' + ') + num(Math.abs(b)); }
  function lin(a, b) { if (close(a, 0)) return num(b); return xT(a) + (close(b, 0) ? '' : plus(b)); }
  // a fraction coefficient: x/4 when the numerator is 1, otherwise (2/3)x written as a stacked 2/3 then x
  function fx(n, d) { return n === 1 ? frac(X, d) : frac(n, d) + X; }
  function shuffle(arr, R) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(right, wrongs, R) {   // right answer + misconception options, shuffled; each wrong one names its mistake
    var items = [{ t: right, say: null }].concat(wrongs), sh = shuffle(items, R), traps = [];
    sh.forEach(function (it, i) { if (it.say) traps.push({ choice: i, say: it.say }); });
    return { choices: sh.map(function (it) { return it.t; }), ans: sh.indexOf(items[0]), trap: traps };
  }

  /* ---------------- styles (once) ---------------- */
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.le-manip{margin:10px 0;max-width:640px}',
      '.le-scale{container-type:inline-size;position:relative;background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;overflow:hidden}',
      '.le-scale svg{display:block;width:100%;height:auto}',
      '.le-pan{position:absolute;bottom:calc(14% + 2px);width:42%;display:flex;flex-wrap:wrap-reverse;justify-content:center;align-items:flex-end;align-content:flex-start;gap:.7cqw;max-height:62%}',
      '.le-pan.L{left:1%}.le-pan.R{right:1%}',
      '.le-bag{display:inline-flex;align-items:center;justify-content:center;min-width:6cqw;height:6.4cqw;padding:0 .8cqw;border-radius:9px 9px 15px 15px;background:#6B47C7;color:#fff;font:600 clamp(12px,3.5cqw,20px) "STIX Two Text",serif;font-style:italic;border:2px solid #3E2780;box-sizing:border-box;white-space:nowrap}',
      '.le-bag .frac{font-style:normal;font-size:.72em}',
      '.le-bag.neg{background:#fff;color:#3E2780;border:2px dashed #3E2780}',
      '.le-u{display:inline-flex;align-items:center;justify-content:center;width:4.2cqw;height:4.2cqw;border-radius:4px;background:#FFD86B;border:2px solid #8A6410;color:#1B1A22;font:700 clamp(12px,2.6cqw,14px) var(--mono,monospace);box-sizing:border-box}',
      '.le-u.neg{background:#F6B3AA;border-color:#A8382C}',
      '.le-wt{display:inline-flex;align-items:center;justify-content:center;min-width:8cqw;height:7cqw;padding:0 1.4cqw;border-radius:7px;background:#FFD86B;color:#1B1A22;border:2px solid #8A6410;font:600 clamp(12px,3.8cqw,20px) "STIX Two Text",serif;box-sizing:border-box;white-space:nowrap}',
      '.le-wt.neg{background:#F6B3AA;border-color:#A8382C}',
      '.le-wt .frac{font-size:.72em}',
      '.le-grp{display:inline-flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.5cqw;padding:.5cqw .9cqw;border:2px solid #1B1A22;border-radius:14px;background:rgba(255,255,255,.7);max-width:100%;box-sizing:border-box}',
      '.le-grp.neg{border:2px dashed #A8382C;background:#FFF1EE}',
      '.le-grp b{font:700 clamp(11px,3.2cqw,17px) var(--ui,sans-serif);color:#A8382C;margin-right:.4cqw}',
      '.le-state{position:absolute;left:0;right:0;top:6px;text-align:center;font:600 clamp(11px,2.8cqw,14px) var(--ui,sans-serif);color:#3A3550}',
      '.le-ctl{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px}',
      '.le-amt{font:600 17px var(--mono,monospace);width:4.6em;padding:6px 8px;border-radius:10px;border:2px solid var(--line,#CFC8B4);background:#fff;color:var(--ink,#1B1A22);text-align:center}',
      '.le-amt:focus{outline:3px solid #B7791F}',
      '.le-ctl .le-sep{width:1px;height:26px;background:var(--line,#CFC8B4);margin:0 2px}',
      '.le-read{font-size:15px;margin-top:6px;min-height:2.8em;color:var(--ink,#1B1A22)}',
      '.le-tip{font-size:13px;color:var(--muted,#5A5468);margin-top:2px}'
    ].join('\n');
    document.head.appendChild(s);
  }
  function parseAmt(s) {
    s = String(s || '').trim().replace(/[−–]/g, '-').replace(/\s+/g, '');
    var m = s.match(/^(-?\d+)\/(\d+)$/); if (m) return +m[2] ? +m[1] / +m[2] : null;
    return /^-?\d*\.?\d+$/.test(s) ? parseFloat(s) : null;
  }

  /* ---------------- the manipulative: a balance with x-bags and units on both pans ----------------
     A side is { P, N, U, V, g }: P x-bags, N "−x" bags, U unit blocks, V "−1" blocks, and g = { p, a, b } for p groups of
     (a·x + b) still in brackets (p < 0 means that many groups are taken away). Its value is (P − N)x + U − V + p(ax + b).
     cfg: { L: { a, b, g }, R: { a, b, g }, X (the hidden solution; the scale only tips if a move breaks equality),
            controls (default true), still, noRead } */
  function side(o) { o = o || {}; var a = o.a || 0, b = o.b || 0; return { P: Math.max(a, 0), N: Math.max(-a, 0), U: Math.max(b, 0), V: Math.max(-b, 0), g: o.g ? { p: o.g.p, a: o.g.a, b: o.g.b } : null }; }
  function netA(s) { return s.P - s.N; } function netB(s) { return s.U - s.V; }
  function value(s, x) { return netA(s) * x + netB(s) + (s.g ? s.g.p * (s.g.a * x + s.g.b) : 0); }
  function pairs(s) { return (s.P > 0 && s.N > 0) || (s.U > 0 && s.V > 0); }
  function combine(s) { var a = netA(s), b = netB(s); s.P = Math.max(a, 0); s.N = Math.max(-a, 0); s.U = Math.max(b, 0); s.V = Math.max(-b, 0); }
  function sideText(s) {   // as written: x-terms, then the brackets, then the units (uncombined terms stay apart)
    var parts = [];
    function add(coef, h) { if (close(coef, 0)) return; parts.push({ neg: coef < 0, h: h(Math.abs(coef)) }); }
    add(s.P, function (c) { return xT(c); }); add(-s.N, function (c) { return xT(c); });
    if (s.g) add(s.g.p, function (c) { return (close(c, 1) ? '' : num(c)) + '(' + lin(s.g.a, s.g.b) + ')'; });
    add(s.U, function (c) { return num(c); }); add(-s.V, function (c) { return num(c); });
    if (!parts.length) return '0';
    return parts.map(function (p, i) { return i === 0 ? (p.neg ? '−' : '') + p.h : (p.neg ? ' − ' : ' + ') + p.h; }).join('');
  }
  var FRAC = false;   // label fraction bags as 2/3 x (set while a scale with fraction coefficients is drawn)
  function numF(n) { if (close(n, Math.round(n))) return num(n); for (var d = 2; d <= 12; d++) { var k = n * d; if (close(k, Math.round(k))) { var g = gcd(Math.round(k), d); return frac(Math.round(k) / g, d / g); } } return num(n); }
  function bagsH(n, neg) {
    if (close(n, 0)) return '';
    if (close(n, Math.round(n)) && n <= 6) { var h = ''; for (var i = 0; i < Math.round(n); i++) h += '<span class="le-bag' + (neg ? ' neg' : '') + '">' + (neg ? '−x' : 'x') + '</span>'; return h; }
    return '<span class="le-bag' + (neg ? ' neg' : '') + '">' + (neg ? '−' : '') + (FRAC ? numF(n) : num(n)) + 'x</span>';
  }
  function unitsH(n, neg) {
    if (close(n, 0)) return '';
    if (close(n, Math.round(n)) && n <= 10) { var h = ''; for (var i = 0; i < Math.round(n); i++) h += '<span class="le-u' + (neg ? ' neg' : '') + '" aria-hidden="true">' + (neg ? '−1' : '1') + '</span>'; return h; }
    return '<span class="le-wt' + (neg ? ' neg' : '') + '">' + (neg ? '−' : '') + num(n) + '</span>';
  }
  function panH(s) {
    var h = bagsH(s.P, false) + bagsH(s.N, true);
    if (s.g) {
      var inner = bagsH(Math.max(s.g.a, 0), false) + bagsH(Math.max(-s.g.a, 0), true) + (Math.abs(s.g.b) > 6 ? unitsH(Math.abs(s.g.b), s.g.b < 0).replace('le-u', 'le-wt') : unitsH(Math.abs(s.g.b), s.g.b < 0));
      if (s.g.p > 0 && s.g.p <= 4) for (var i = 0; i < s.g.p; i++) h += '<span class="le-grp">' + inner + '</span>';
      else h += '<span class="le-grp' + (s.g.p < 0 ? ' neg' : '') + '"><b>' + (s.g.p < 0 ? 'take away ' + Math.abs(s.g.p) + ' ×' : s.g.p + ' ×') + '</b>' + inner + '</span>';
    }
    return h + unitsH(s.U, false) + unitsH(s.V, true);
  }
  function fitScale(w, holder) { var E = window.SFA_ENGINE; if (E && E.fitScale) E.fitScale(w, holder); return w; }
  function scaleNode(Ls, Rs, Xv, fr) {
    FRAC = !!fr;
    var lv = Xv == null ? 0 : value(Ls, Xv), rv = Xv == null ? 0 : value(Rs, Xv), tilt = close(lv, rv) ? 0 : (lv > rv ? -6 : 6);
    var dy = Math.round(Math.sin(tilt * Math.PI / 180) * 140);
    var wrap = document.createElement('div'); wrap.className = 'le-scale';
    var pan = function (cx, d) { return '<g transform="translate(0,' + d + ')"><line x1="' + cx + '" y1="125" x2="' + cx + '" y2="214" stroke="#3B3226" stroke-width="2"/><rect x="' + (cx - 96) + '" y="214" width="192" height="8" rx="4" fill="#3B3226"/></g>'; };
    wrap.innerHTML = '<svg viewBox="0 0 480 260" aria-hidden="true"><polygon points="240,124 214,236 266,236" fill="#6B5A3A"/><rect x="170" y="236" width="140" height="10" rx="4" fill="#6B5A3A"/>' +
      pan(105, -dy) + pan(375, dy) + '<g style="transform:rotate(' + tilt + 'deg);transform-origin:240px 120px"><rect x="20" y="116" width="440" height="9" rx="4" fill="#3B3226"/></g><circle cx="240" cy="120" r="7" fill="#C9A23B"/></svg>';
    var pl = document.createElement('div'), pr = document.createElement('div'); pl.className = 'le-pan L'; pr.className = 'le-pan R';
    pl.innerHTML = panH(Ls); pr.innerHTML = panH(Rs); FRAC = false;
    if (dy) { pl.style.bottom = 'calc(' + (14 + dy / 2.6) + '% + 2px)'; pr.style.bottom = 'calc(' + (14 - dy / 2.6) + '% + 2px)'; }
    wrap.appendChild(pl); wrap.appendChild(pr);
    var st = document.createElement('div'); st.className = 'le-state'; st.textContent = tilt ? 'Tipped: the two sides are not equal.' : 'Level: both sides are equal.'; wrap.appendChild(st);
    wrap.setAttribute('role', 'img');
    wrap.setAttribute('aria-label', ('Balance: ' + sideText(Ls) + ' on the left, ' + sideText(Rs) + ' on the right. ' + st.textContent).replace(/<[^>]+>/g, ''));
    return wrap;
  }
  function manip(cfg) {
    cfg = cfg || {}; css();
    var start = { L: side(cfg.L || { a: 3, b: 2 }), R: side(cfg.R || { a: 1, b: 8 }) }, S = JSON.parse(JSON.stringify(start)), Xv = cfg.X;
    var node = document.createElement('div'); node.className = 'le-manip';
    var pic = document.createElement('div'); node.appendChild(pic);
    if (cfg.still || cfg.controls === false) {
      pic.appendChild(fitScale(scaleNode(S.L, S.R, Xv, cfg.fr), pic));
      return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } };
    }
    var ctl = document.createElement('div'); ctl.className = 'le-ctl';
    var read = document.createElement('div'); read.className = 'le-read'; read.setAttribute('aria-live', 'polite');
    node.appendChild(ctl); node.appendChild(read);
    var hist = [], locked = false, msg = '', moves = 0;
    function eqText() { return sideText(S.L) + ' = ' + sideText(S.R); }
    function draw() {
      pic.innerHTML = ''; pic.appendChild(fitScale(scaleNode(S.L, S.R, Xv, cfg.fr), pic));
      distB.hidden = !(S.L.g || S.R.g); combB.hidden = !(pairs(S.L) || pairs(S.R));
      ctl.style.display = locked ? 'none' : '';
      if (cfg.noRead) { read.innerHTML = ''; return; }
      var both = (netA(S.L) !== 0 || S.L.g) && (netA(S.R) !== 0 || S.R.g);
      read.innerHTML = (msg ? msg + ' ' : '') + 'Now: <b>' + eqText() + '</b>' + (both ? ' · x-bags on both sides' : '');
    }
    function say(m) { msg = m; draw(); }
    function act(kind) {
      var k = parseAmt(amt.value);
      if (k == null) { say('Type an amount first, like 1, 3 or 2/3.'); amt.focus(); return; }
      if (S.L.g || S.R.g) { say('Some ' + X + '-bags are still locked in brackets. Press ⤢ Distribute first.'); return; }
      if (kind === 'div' && close(k, 0)) { say('You can\'t divide by 0.'); return; }
      if ((kind === 'mul' || kind === 'div') && k < 0) { say('Use a positive amount to multiply or divide here.'); return; }
      hist.push(JSON.stringify(S)); moves++;
      ['L', 'R'].forEach(function (w) {
        var s = S[w], a = netA(s), b = netB(s);
        if (kind === 'subx') a -= k; if (kind === 'addx') a += k; if (kind === 'subu') b -= k; if (kind === 'addu') b += k;
        if (kind === 'mul') { a *= k; b *= k; } if (kind === 'div') { a /= k; b /= k; }
        a = Math.round(a * 1e9) / 1e9; b = Math.round(b * 1e9) / 1e9;
        s.P = Math.max(a, 0); s.N = Math.max(-a, 0); s.U = Math.max(b, 0); s.V = Math.max(-b, 0);
      });
      var kt = num(k), what = { subx: 'Took ' + kt + ' ' + X + '-bag' + (close(k, 1) ? '' : 's') + ' off both sides.', addx: 'Added ' + kt + ' ' + X + '-bag' + (close(k, 1) ? '' : 's') + ' to both sides.', subu: 'Took ' + kt + ' off both sides.', addu: 'Added ' + kt + ' to both sides.', mul: 'Multiplied both sides by ' + kt + '.', div: 'Split both sides into ' + kt + ' equal groups (÷ ' + kt + ').' }[kind];
      say(what);
    }
    var amt = document.createElement('input'); amt.type = 'text'; amt.className = 'le-amt'; amt.value = '1'; amt.setAttribute('inputmode', 'decimal'); amt.setAttribute('aria-label', 'Amount for the next move');
    var lab = document.createElement('span'); lab.textContent = 'Amount'; lab.style.fontWeight = '600';
    ctl.appendChild(lab); ctl.appendChild(amt);
    function btn(t, aria, f, cls) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small' + (cls || ''); b.innerHTML = t; b.setAttribute('aria-label', aria); b.onclick = f; ctl.appendChild(b); return b; }
    btn('− ' + X + '-bags', 'take that many x-bags off both sides', function () { act('subx'); });
    btn('+ ' + X + '-bags', 'add that many x-bags to both sides', function () { act('addx'); });
    btn('− units', 'take that many units off both sides', function () { act('subu'); });
    btn('+ units', 'add that many units to both sides', function () { act('addu'); });
    btn('÷', 'divide both sides by the amount (split into equal groups)', function () { act('div'); });
    btn('×', 'multiply both sides by the amount', function () { act('mul'); });
    var distB = btn('⤢ Distribute', 'distribute: multiply out the brackets', function () {
      hist.push(JSON.stringify(S)); moves++;
      ['L', 'R'].forEach(function (w) {
        var s = S[w]; if (!s.g) return; var A = s.g.p * s.g.a, B = s.g.p * s.g.b;
        if (A > 0) s.P += A; else s.N -= A; if (B > 0) s.U += B; else s.V -= B; s.g = null;
      });
      say('Distributed: the number in front multiplies <b>every</b> term in the brackets, sign and all.');
    });
    var combB = btn('Combine like terms', 'combine like terms: cancel zero pairs', function () { hist.push(JSON.stringify(S)); combine(S.L); combine(S.R); moves++; say('Combined: each ' + X + ' and −' + X + ' (and each 1 and −1) cancel out.'); });
    btn('↶ Undo', 'undo the last move', function () { if (hist.length) { S = JSON.parse(hist.pop()); say(''); } });
    btn('⟲ Start over', 'start over', function () { S = JSON.parse(JSON.stringify(start)); hist = []; say(''); });
    var tip = document.createElement('div'); tip.className = 'le-tip'; tip.textContent = 'Every move happens to both sides, so the scale stays level. Type an amount, then choose a move.'; node.appendChild(tip);
    draw();
    return { node: node,
      get: function () { return { La: netA(S.L), Lb: netB(S.L), Ra: netA(S.R), Rb: netB(S.R), Lg: !!S.L.g, Rg: !!S.R.g, pairs: pairs(S.L) || pairs(S.R), moves: moves }; },
      set: function (o) { if (locked) return; if (o.L) S.L = side(o.L); if (o.R) S.R = side(o.R); msg = ''; draw(); },
      lock: function () { locked = true; draw(); } };
  }

  /* ---------------- solving A·x + B = C·x + D: collect the x-terms, then the units, then divide ----------------
     Returns the guided steps after any brackets or fractions are cleared. The x-terms are collected on the side with
     more x (so the coefficient left is positive). */
  function collectSteps(A, B, C, D, R, opts) {
    opts = opts || {};
    var rd = function (v) { return Math.round(v * 1e9) / 1e9; };
    var big = A > C, lo = Math.min(A, C), K = rd(Math.abs(A - C)), M = rd(big ? D - B : B - D), x = rd(M / K), one = close(K, 1);
    var loT = xT(lo), cur = lin(A, B) + ' = ' + lin(C, D);
    var after = big ? lin(K, B) + ' = ' + num(D) : num(B) + ' = ' + lin(K, D);
    var wAdd = big ? lin(A + C, B) + ' = ' + num(D) : num(B) + ' = ' + lin(A + C, D);
    var wOne = big ? lin(A, B) + ' = ' + num(D) : num(B) + ' = ' + lin(C, D);
    var cl = mc('Subtract ' + loT + ' from both sides', [
      { t: 'Add ' + loT + ' to both sides', say: 'Adding ' + loT + ' piles more ' + X + ' on. To get rid of ' + loT + ', do the inverse: subtract it from both sides.' },
      { t: 'Add the ' + X + '-terms: ' + xT(A) + ' + ' + xT(C) + ' = ' + xT(A + C), say: 'The ' + X + '-terms are on opposite sides of the = sign, so you can\'t add them together. Take ' + loT + ' off both sides.' }], R);
    var ce = mc(after, [
      { t: wAdd, say: 'That adds the ' + X + '-terms. Subtracting ' + loT + ' leaves ' + num(Math.max(A, C)) + ' − ' + num(lo) + ' = ' + num(K) + ' on one side.' },
      { t: wOne, say: 'You took the ' + X + '-bags off only one side. The same move must happen to both sides.' }], R);
    var cb = big ? B : D, undo = cb > 0 ? 'Subtract ' + num(cb) + ' from both sides' : 'Add ' + num(-cb) + ' to both sides';
    var ub = mc(undo, [
      { t: cb > 0 ? 'Add ' + num(cb) + ' to both sides' : 'Subtract ' + num(-cb) + ' from both sides', say: 'That does the same operation again instead of undoing it. Use the inverse.' },
      { t: (cb > 0 ? 'Subtract ' + num(cb) : 'Add ' + num(-cb)) + ' on the ' + X + ' side only', say: 'Whatever you do to one side, do to the other, or the scale tips.' }], R);
    var other = big ? D : B, Mwrong = other + cb;
    var dv = mc('Divide both sides by ' + num(K), [
      { t: 'Subtract ' + num(K) + ' from both sides', say: xT(K) + ' means ' + num(K) + ' times ' + X + '. Subtracting doesn\'t undo multiplying.' },
      { t: 'Multiply both sides by ' + num(K), say: 'Multiplying makes it bigger. Undo × ' + num(K) + ' with ÷ ' + num(K) + '.' }], R);
    var KX = xT(K), steps = [
      { kind: 'decide', key: 'le-collect', type: 'mc', q: 'Now ' + cur + '. How do you get the ' + X + '-terms on one side?', choices: cl.choices, ans: cl.ans, trap: cl.trap,
        hint: 'On the scale: take the same number of ' + X + '-bags off both sides. Take off the smaller amount, ' + loT + '.', why: 'Subtract ' + loT + ' from both sides, so all the ' + X + '-bags end up on one side.' },
      { kind: 'do', type: 'mc', q: 'What does it look like now?', choices: ce.choices, ans: ce.ans, trap: ce.trap,
        hint: num(Math.max(A, C)) + ' − ' + num(lo) + ' = ? ' + X + '-bags are left on the side that had more.', why: eq(after) },
      { kind: opts.noUnitDecide ? 'do' : 'decide', key: 'le-units', type: 'mc', q: 'Now ' + after + '. What next?', choices: ub.choices, ans: ub.ans, trap: ub.trap,
        hint: 'The ' + plus(cb).trim() + ' sits with the ' + X + '-bags. What undoes it?', why: 'Undo the ' + plus(cb).trim() + ' on both sides, so ' + KX + ' is alone on its side.' },
      { kind: 'do', type: 'num', lab: KX + ' =', q: 'What does it look like now? ' + (big ? KX + ' = ?' : '? = ' + KX), ans: [M],
        hint: 'Do the same to ' + num(other) + ': ' + num(other) + (cb > 0 ? ' − ' + num(cb) : ' + ' + num(-cb)) + '.', why: big ? eq(KX + ' = ' + num(D) + (cb > 0 ? ' − ' + num(cb) : ' + ' + num(-cb))) + eq(KX + ' = ' + num(M)) : eq(num(B) + (cb > 0 ? ' − ' + num(cb) : ' + ' + num(-cb)) + ' = ' + KX) + eq(num(M) + ' = ' + KX),
        trap: { v: [Mwrong].filter(function (w) { return !close(w, M); }), say: 'Check the sign: undo ' + plus(cb).trim() + ' with the inverse on the other side too.' } },
      { kind: 'decide', key: 'le-div', type: 'mc', q: 'Now ' + (big ? KX + ' = ' + num(M) : num(M) + ' = ' + KX) + '. What gets ' + X + ' alone?', choices: dv.choices, ans: dv.ans, trap: dv.trap,
        hint: KX + ' means ' + num(K) + ' times ' + X + '. On the scale, split into equal groups.', why: 'Divide both sides by ' + num(K) + '.' },
      { kind: 'do', type: 'num', final: 1, lab: X + ' =', q: 'So ' + X + ' = ?', ans: [x], hint: 'Share ' + num(M) + ' into ' + num(K) + ' equal groups. A fraction or decimal is fine.',
        why: eq(X + ' = ' + frac(num(M), num(K))) + (close(M, Math.round(M)) && close(K, Math.round(K)) && gcd(Math.round(M), Math.round(K)) === 1 && !close(x, Math.round(x)) ? '' : eq(X + ' = ' + num(x))),
        trap: { v: [M * K, M - K, -x].filter(function (w) { return !close(w, x); }), say: 'Check the operation and the sign: ' + num(K) + ' groups of ' + X + ' make ' + num(M) + ', so ' + X + ' = ' + num(M) + ' ÷ ' + num(K) + '.' } }
    ];
    if (one) {   // 1x: the x is alone once the units are gone
      steps.splice(4, 2); var u = steps[3];
      u.final = 1; u.lab = X + ' ='; u.q = 'What does it look like now? ' + X + ' = ?'; u.ans = [x];
      u.why = big ? eq(X + ' = ' + num(D) + (cb > 0 ? ' − ' + num(cb) : ' + ' + num(-cb))) + eq(X + ' = ' + num(M)) : eq(num(B) + (cb > 0 ? ' − ' + num(cb) : ' + ' + num(-cb)) + ' = ' + X) + eq(num(M) + ' = ' + X) + eq(X + ' = ' + num(M));
    }
    return { steps: steps, x: x };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): ax + b = cx + d, whole numbers. level 2 (Developed): 5x − 3(x − 2) = 4x + 10 (fraction and
     negative answers allowed), or decimal coefficients. level 3 (Deep, stretch): fraction coefficients,
     (2/3)x − 1 = x/4 + 4: multiply every term by the LCD first. */
  function gen(level, R) {
    if (level === 1) {
      var c = R.i(1, 4), k = R.i(2, 5), a = c + k, x = R.i(-5, 9), b = R.i(-9, 12), d;
      if (x === 0) x = 4; if (b === 0) b = 3; d = k * x + b; if (d === 0 || d === b) { b += 2; d = k * x + b; }
      var swap = R.f() < 0.4, A = swap ? c : a, B = swap ? d : b, C = swap ? a : c, D = swap ? b : d;
      var S1 = collectSteps(A, B, C, D, R), E1 = lin(A, B) + ' = ' + lin(C, D);
      var check = { kind: 'do', type: 'num', q: 'Check: put ' + X + ' = ' + num(x) + ' into the left side, ' + lin(A, B) + '. What do you get?', ans: [A * x + B],
        hint: 'Multiply first: ' + num(A) + ' × ' + par(x) + ', then' + plus(B) + '.', why: eq(num(A) + '(' + num(x) + ')' + plus(B) + ' = ' + num(A * x + B)) + eq(num(C) + '(' + num(x) + ')' + plus(D) + ' = ' + num(C * x + D)) + 'Both sides match ✓' };
      return {
        q: 'Solve ' + E1 + '.', fig: { manip: { L: { a: A, b: B }, R: { a: C, b: D }, X: x } },
        steps: S1.steps.concat([check]),
        verify: function () { return close(A * x + B, C * x + D) && Number.isInteger(x); }
      };
    }
    if (level === 2) {
      if (R.f() < 0.3) {   // decimal coefficients
        var dA = R.pick([1.5, 2.5, 3.5, 0.8, 1.2, 2.4]), dK = R.pick([1, 2, 3]), dC = Math.round((dA - dK) * 10) / 10;
        if (dC <= 0) { dC = dA; dA = Math.round((dC + dK) * 10) / 10; }
        var dx = R.i(-6, 9), dB = R.i(-8, 9) || 2, dD = Math.round((dK * dx + dB) * 10) / 10; if (dx === 0) { dx = 5; dD = dK * dx + dB; }
        if (close(dD, 0) || close(dD, dB)) { dB += 3; dD = dK * dx + dB; }
        var sw = R.f() < 0.4, A2 = sw ? dC : dA, B2 = sw ? dD : dB, C2 = sw ? dA : dC, D2 = sw ? dB : dD;
        var S2 = collectSteps(A2, B2, C2, D2, R);
        S2.steps[1].why += 'Decimals subtract like whole numbers: ' + num(Math.max(A2, C2)) + ' − ' + num(Math.min(A2, C2)) + ' = ' + num(dK) + '.';
        return {
          q: 'Solve ' + lin(A2, B2) + ' = ' + lin(C2, D2) + '.', fig: { manip: { L: { a: A2, b: B2 }, R: { a: C2, b: D2 }, X: dx } },
          steps: S2.steps,
          verify: function () { return close(A2 * dx + B2, C2 * dx + D2) && close(S2.x, dx); }
        };
      }
      // distribute: a·x ± p(x + q) = C·x + D
      var sg = R.f() < 0.7 ? -1 : 1, p = R.i(2, 4), q = R.i(1, 6) * (R.f() < 0.6 ? -1 : 1), P = sg * p;
      var a2 = R.i(Math.max(2, 1 - P), 8), A3 = a2 + P, B3 = P * q, C3 = R.i(1, 6); if (C3 === A3) C3 = A3 + R.pick([1, 2]);
      var K3 = Math.abs(A3 - C3), x0 = R.i(-6, 8), r = K3 >= 2 && R.f() < 0.4 ? R.i(1, K3 - 1) : 0;
      var D3 = A3 > C3 ? K3 * x0 + B3 + r : B3 - K3 * x0 - r; if (D3 === 0) D3 = A3 > C3 ? D3 + K3 : D3 - K3;
      var X3 = (D3 - B3) / (A3 - C3);
      if (close(X3, 0)) { D3 += A3 > C3 ? 2 * K3 : -2 * K3; X3 = (D3 - B3) / (A3 - C3); }
      var grp = num(P < 0 ? -P : P) + '(' + lin(1, q) + ')', LHS = xT(a2) + (P < 0 ? ' − ' : ' + ') + grp, E3 = LHS + ' = ' + lin(C3, D3);
      var dist = lin(P, P * q), dd = mc('Distribute the ' + num(P) + ' to both terms in the brackets', [
        { t: P < 0 ? 'Combine ' + xT(a2) + ' − ' + p + ' first' : 'Combine ' + xT(a2) + ' + ' + p + ' first', say: 'The ' + p + ' multiplies the brackets, so it can\'t be combined with ' + xT(a2) + '. Clear the brackets first.' },
        { t: 'Divide both sides by ' + p, say: 'Only the brackets are multiplied by ' + p + ', not every term, so dividing doesn\'t clear them neatly. Distribute.' }], R);
      var de = mc(dist, [
        { t: lin(P, -P * q), say: 'Check the second sign: ' + num(P) + ' × ' + par(q) + ' = ' + num(P * q) + '.' + (P < 0 && q < 0 ? ' A negative times a negative is positive.' : '') },
        { t: lin(P, q), say: 'The ' + num(P) + ' multiplies <b>every</b> term in the brackets, the ' + num(q) + ' too.' }], R);
      var S3 = collectSteps(A3, B3, C3, D3, R, { noUnitDecide: true });
      var pre = [
        { kind: 'decide', key: 'le-dist', type: 'mc', q: 'Solve ' + E3 + '. What is a good first move?', choices: dd.choices, ans: dd.ans, trap: dd.trap,
          hint: 'Brackets first: the ' + num(P) + ' in front multiplies everything inside. (On the scale: ⤢ Distribute.)', why: 'Clear the brackets first: multiply ' + num(P) + ' by each term inside, sign and all.' },
        { kind: 'do', type: 'mc', q: num(P) + '(' + lin(1, q) + ') = ?', choices: de.choices, ans: de.ans, trap: de.trap,
          hint: num(P) + ' × ' + X + ' and ' + num(P) + ' × ' + par(q) + '. Watch the signs.', why: eq(num(P) + '(' + lin(1, q) + ') = ' + dist) },
        { kind: 'do', type: 'num', lab: 'Coefficient of ' + X + ' =', q: 'Combine the ' + X + '-terms on the left: ' + xT(a2) + (P < 0 ? ' − ' : ' + ') + xT(p) + ' = ?' + X, ans: [A3],
          hint: num(a2) + (P < 0 ? ' − ' : ' + ') + p + '. (On the scale: Combine like terms.)', why: eq(LHS + ' = ' + lin(A3, B3)),
          trap: { v: [a2 - P].filter(function (w) { return w !== A3; }), say: 'Check the sign in front of ' + xT(p) + '.' } }
      ];
      return {
        q: 'Solve ' + E3 + '.', fig: { manip: { L: { a: a2, b: 0, g: { p: P, a: 1, b: q } }, R: { a: C3, b: D3 }, X: X3 } },
        steps: pre.concat(S3.steps),
        verify: function () { return close(a2 * X3 + P * (X3 + q), C3 * X3 + D3) && close(S3.x, X3); }
      };
    }
    // level 3: fraction coefficients
    var DP = R.pick([[2, 3], [3, 4], [2, 5], [4, 6], [3, 6], [2, 4], [2, 6]]); if (R.f() < 0.5) DP = [DP[1], DP[0]];
    var d1 = DP[0], d2 = DP[1], L = lcm(d1, d2);
    function pickN(d) { var c = []; for (var n = 1; n < d; n++) if (gcd(n, d) === 1) c.push(n); return R.pick(c); }
    var n1 = pickN(d1), n2 = pickN(d2); if (close(n1 / d1, n2 / d2)) n2 = d2 === 2 ? n2 : (n2 % (d2 - 1)) + 1;
    var t = R.pick(L >= 10 ? [-1, 1, 2] : [-2, -1, 1, 2, 3]), xx = L * t, b0 = R.i(-6, 6) || -1;
    var d0 = (n1 / d1 - n2 / d2) * xx + b0; d0 = Math.round(d0 * 1e9) / 1e9; if (close(d0, 0)) { b0 += b0 === -2 ? 3 : 2; d0 = Math.round(((n1 / d1 - n2 / d2) * xx + b0) * 1e9) / 1e9; }
    var A4 = L * n1 / d1, C4 = L * n2 / d2, B4 = L * b0, D4 = L * d0;
    var E4 = fx(n1, d1) + plus(b0) + ' = ' + fx(n2, d2) + plus(d0);
    var cf = mc('Multiply every term by the LCD of the denominators', [
      { t: 'Multiply only the fraction terms by the LCD', say: 'Multiplying only some terms unbalances the equation. Every term on both sides gets multiplied, the ' + num(b0) + ' and ' + num(d0) + ' too.' },
      { t: 'Multiply every term by ' + d1 + ' + ' + d2 + ' = ' + (d1 + d2), say: (d1 + d2) + ' is not a multiple of both ' + d1 + ' and ' + d2 + ', so a fraction would be left. Use the least common denominator.' }], R);
    var ae = mc(lin(A4, B4) + ' = ' + lin(C4, D4), [
      { t: lin(A4, b0) + ' = ' + lin(C4, d0), say: 'You multiplied only the ' + X + '-terms. The numbers ' + num(b0) + ' and ' + num(d0) + ' must be multiplied by ' + L + ' too.' },
      { t: lin(A4, B4) + ' = ' + lin(C4, d0), say: 'Every term gets multiplied by ' + L + ', on both sides: ' + num(d0) + ' × ' + L + ' = ' + num(D4) + '.' }], R);
    var S4 = collectSteps(A4, B4, C4, D4, R, { noUnitDecide: true });
    var pre4 = [
      { kind: 'decide', key: 'le-frac', type: 'mc', q: 'Solve ' + E4 + '. How do you clear the fractions?', choices: cf.choices, ans: cf.ans, trap: cf.trap,
        hint: 'Find a number that both ' + d1 + ' and ' + d2 + ' go into, and use it on every term.', why: 'Multiply every term on both sides by the LCD. The fractions disappear and the equation stays balanced.' },
      { kind: 'do', type: 'num', lab: 'LCD =', q: 'What is the least common denominator of ' + d1 + ' and ' + d2 + '?', ans: [L], hint: 'List multiples of ' + Math.max(d1, d2) + ' until ' + Math.min(d1, d2) + ' goes into one.',
        why: 'The LCD of ' + d1 + ' and ' + d2 + ' is ' + L + '.', trap: { v: [d1 * d2].filter(function (w) { return w !== L; }), say: d1 * d2 + ' works, but it isn\'t the least. Try a smaller common multiple.' } },
      { kind: 'do', type: 'mc', q: 'Multiply every term by ' + L + '. What does it look like now?', choices: ae.choices, ans: ae.ans, trap: ae.trap,
        hint: L + ' × ' + frac(n1, d1) + ' = ' + num(A4) + ', and every number gets multiplied by ' + L + ' too.', why: eq(L + '(' + E4.split(' = ')[0] + ') = ' + L + '(' + E4.split(' = ')[1] + ')') + eq(lin(A4, B4) + ' = ' + lin(C4, D4)) }
    ];
    return {
      q: 'Solve ' + E4 + '.', fig: { manip: { L: { a: n1 / d1, b: b0 }, R: { a: n2 / d2, b: d0 }, X: xx, fr: true } },
      steps: pre4.concat(S4.steps),
      verify: function () { return close(n1 / d1 * xx + b0, n2 / d2 * xx + d0) && close(S4.x, xx); }
    };
  }

  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }
  SK[ID] = {
    id: ID, area: 'OA', name: 'Linear equations with variables on both sides', full: 'Linear equations with variables on both sides',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'The scale is level. Every bag holds the same number of marbles, and each small block is 1 marble. How many marbles are in each bag?',
      fig: { manip: { L: { a: 3, b: 2 }, R: { a: 1, b: 8 }, X: 3, controls: false } },
      choices: ['2', '3', '6'], ans: 1,
      after: '3. Take 1 bag off <b>both</b> sides: 2 bags and 2 blocks balance 8 blocks. Take 2 blocks off both sides: 2 bags balance 6, so each bag holds 3. That is how you solve an equation with ' + X + ' on both sides.'
    },
    notes: [
      { text: 'This scale shows 3' + X + ' + 2 = ' + X + ' + 8: there are ' + X + '-bags on both sides. With amount 1, press <b>− ' + X + '-bags</b> so all the bags are on one side.',
        manip: { L: { a: 3, b: 2 }, R: { a: 1, b: 8 }, X: 3 },
        blank: { type: 'manip', check: function (s) { return close(s.La, 2) && close(s.Ra, 0) && close(s.Lb, 2) && close(s.Rb, 8); }, ans: '2x + 2 = 8', fill: function (m) { m.set({ L: { a: 2, b: 2 }, R: { a: 0, b: 8 } }); }, no: 'Type 1 in the amount box, then press − x-bags. It takes 1 bag off each side.' },
        keep: 'First collect the ' + X + '-terms on one side: take the same ' + X + '-bags off <b>both</b> sides. 3' + X + ' + 2 = ' + X + ' + 8 becomes 2' + X + ' + 2 = 8.' },
      { text: 'Now 2' + X + ' + 2 = 8 is a two-step equation. Take 2 units off both sides, then split both sides into 2 equal groups.',
        manip: { L: { a: 2, b: 2 }, R: { a: 0, b: 8 }, X: 3 },
        blank: { type: 'type', text: 'x = {{0}}', ans: [3], no: '8 − 2 = 6, and 6 shared into 2 groups is 3.' },
        keep: 'Then the units, then divide: 2' + X + ' = 6, so ' + X + ' = {{0}}.' },
      { text: 'Without a scale, subtract the smaller ' + X + '-term from both sides. In 7' + X + ' − 4 = 3' + X + ' + 8, what do you do first?',
        blank: { type: 'choose', choices: ['Subtract 3x from both sides', 'Add 3x to both sides', 'Add the x-terms: 7x + 3x = 10x'], fmt: true, ans: 0, no: 'Taking 3' + X + ' off both sides leaves all the ' + X + '-terms on the left. You can\'t add terms across the = sign.' },
        keep: 'Subtract the smaller ' + X + '-term from both sides: 7' + X + ' − 4 = 3' + X + ' + 8 becomes 4' + X + ' − 4 = 8.' },
      { text: 'Finish 4' + X + ' − 4 = 8: add 4 to both sides, then divide both sides by 4.',
        blank: { type: 'type', text: '4x = {{0}}, so x = {{1}}', ans: [12, 3], no: '8 + 4 = 12, and 12 ÷ 4 = 3.' },
        keep: '4' + X + ' − 4 = 8 → 4' + X + ' = {{0}} → ' + X + ' = {{1}}.' },
      { text: 'Ben solves 6' + X + ' + 5 = 2' + X + ' + 17. He moves the 2' + X + ' across and writes 8' + X + ' + 5 = 17. What went wrong?',
        blank: { type: 'choose', choices: ['Nothing: 8x + 5 = 17 is right', 'He kept the sign. Subtracting 2x from both sides gives 4x + 5 = 17'], fmt: true, ans: 1, no: 'Taking 2' + X + ' off the right side means taking 2' + X + ' off the left too: 6' + X + ' − 2' + X + ' = 4' + X + '.' },
        keep: 'Trap: "moving" a term without changing its sign. Do the inverse to both sides: 6' + X + ' − 2' + X + ' = 4' + X + '.' },
      { text: 'Brackets come first. The scale shows 5' + X + ' − 3(' + X + ' − 2) = 4' + X + ' + 10. Press <b>⤢ Distribute</b>: what does −3(' + X + ' − 2) become?',
        manip: { L: { a: 5, b: 0, g: { p: -3, a: 1, b: -2 } }, R: { a: 4, b: 10 }, X: -2 },
        blank: { type: 'choose', choices: ['−3x + 6', '−3x − 6', '−3x − 2'], fmt: true, ans: 0, no: 'The −3 multiplies both terms: −3 × ' + X + ' = −3' + X + ' and −3 × (−2) = +6.' },
        keep: 'Distribute to every term, sign and all: −3(' + X + ' − 2) = −3' + X + ' + 6, because −3 × (−2) = 6.' },
      { text: 'So the left side is 5' + X + ' − 3' + X + ' + 6 = 2' + X + ' + 6, and 2' + X + ' + 6 = 4' + X + ' + 10. The right has more ' + X + ', so subtract 2' + X + ' and then 10 from both sides.',
        blank: { type: 'type', text: '6 − 10 = 2x, so x = {{0}}', ans: [-2], no: '6 − 10 = −4, and −4 ÷ 2 = −2.' },
        keep: '2' + X + ' + 6 = 4' + X + ' + 10 → 6 − 10 = 2' + X + ' → ' + X + ' = {{0}}. Collecting on the side with more ' + X + ' keeps the ' + X + '-term positive.' },
      { text: 'Fractions? Multiply <b>every</b> term by the LCD first. For ' + frac(X, 2) + ' + 1 = ' + frac(X, 3) + ' + 3, multiply every term by 6.',
        blank: { type: 'type', text: '{{0}}x + 6 = {{1}}x + 18', ans: [3, 2], no: '6 × ' + frac(X, 2) + ' = 3' + X + ' and 6 × ' + frac(X, 3) + ' = 2' + X + '. The 1 and the 3 are multiplied by 6 too.' },
        keep: 'Fractions: multiply every term by the LCD. ' + frac(X, 2) + ' + 1 = ' + frac(X, 3) + ' + 3 becomes {{0}}' + X + ' + 6 = {{1}}' + X + ' + 18, so ' + X + ' = 12.' },
      { text: 'Always check in <b>both</b> original sides. Is ' + X + ' = 3 right for 3' + X + ' + 2 = ' + X + ' + 8?',
        blank: { type: 'type', text: '3(3) + 2 = {{0}} and 3 + 8 = {{1}}', ans: [11, 11], no: '9 + 2 = 11 and 3 + 8 = 11: the sides match.' },
        keep: 'Check: 3(3) + 2 = {{0}} and 3 + 8 = {{1}}. Both sides match, so ' + X + ' = 3 ✓' }
    ],
    example: {
      q: 'Solve 4' + X + ' − 2(' + X + ' + 3) = 5' + X + ' + 9.',
      fig: { manip: { L: { a: 4, b: 0, g: { p: -2, a: 1, b: 3 } }, R: { a: 5, b: 9 }, X: -5, controls: false } },
      steps: [
        { type: 'mc', q: 'What does −2(' + X + ' + 3) become?', choices: ['−2x − 6', '−2x + 6', '−2x + 3'], ans: 0 },
        { type: 'num', q: 'Combine the left side: 4' + X + ' − 2' + X + ' − 6 = ?' + X + ' − 6', ans: [2] },
        { type: 'mc', q: 'Now 2' + X + ' − 6 = 5' + X + ' + 9. How do you collect the ' + X + '-terms?', choices: ['Subtract 2x from both sides', 'Add 2x to both sides', 'Add the x-terms: 2x + 5x = 7x'], ans: 0 },
        { type: 'num', q: 'Now −6 = 3' + X + ' + 9. Subtract 9 from both sides: ? = 3' + X, ans: [-15] },
        { type: 'num', q: X + ' = ?', ans: [-5] },
        { type: 'num', q: 'Check: the right side at ' + X + ' = −5 is 5(−5) + 9 = ?', ans: [-16] }
      ],
      whys: ['The −2 multiplies both terms: −2 × ' + X + ' = −2' + X + ' and −2 × 3 = −6.',
        EQ('4' + X + ' − 2' + X + ' − 6 = 2' + X + ' − 6'),
        'The right side has more ' + X + ', so take 2' + X + ' off both sides: −6 = 3' + X + ' + 9.',
        EQ('−6 − 9 = 3' + X) + EQ('−15 = 3' + X),
        EQ(X + ' = ' + frac('−15', 3)) + EQ(X + ' = −5'),
        EQ('5(−5) + 9 = −16') + 'Left side: 4(−5) − 2(−5 + 3) = −20 + 4 = −16. Both sides match ✓']
    },
    summaryTitle: 'Equations with variables on both sides'
  };
})();
