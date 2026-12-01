/* Skill: Convert measurement units (sp-units).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a chain of unit-fraction cards that the
   student adds, flips and multiplies (cancelled units are struck through) and a double number line, guided practice in
   decide / do steps, then On your own. Problems are generated fresh each time; every answer is computed and then checked
   a second way (by converting the answer back to the starting unit) before it is used. */
(function () {
  'use strict';
  var ID = 'sp-units';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var U = function (u) { return '<span class="suc-u">' + u + '</span>'; };   // a unit (kept upright, never read as a variable)
  var S = function (u) { return '<s>' + u + '</s>'; };                        // a cancelled unit
  function num(x) { x = Math.round(x * 1e6) / 1e6; var s = String(x); if (Math.abs(x) >= 10000 && x % 1 === 0) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); return s; }
  function cl(x) { return Math.round(x * 1e6) / 1e6; }
  // exact factors: k small = 1 big
  var F = { 'in-ft': ['in', 'ft', 12], 'ft-yd': ['ft', 'yd', 3], 'cm-m': ['cm', 'm', 100], 'm-km': ['m', 'km', 1000], 'min-h': ['min', 'h', 60], 'g-kg': ['g', 'kg', 1000], 'mL-L': ['mL', 'L', 1000] };
  var NAME = { 'in': 'inches', ft: 'feet', yd: 'yards', cm: 'centimetres', m: 'metres', km: 'kilometres', min: 'minutes', h: 'hours', g: 'grams', kg: 'kilograms', mL: 'millilitres', L: 'litres' };
  function uf(key, up, strikeTop, strikeBot) {   // a unit fraction: up = the big unit on top (1 big over k small)
    var f = F[key], s = f[0], b = f[1], k = num(f[2]);
    var top = up ? '1 ' + (strikeTop ? S(b) : U(b)) : k + ' ' + (strikeTop ? S(s) : U(s));
    var bot = up ? k + ' ' + (strikeBot ? S(s) : U(s)) : '1 ' + (strikeBot ? S(b) : U(b));
    return fr(top, bot);
  }

  var CSS = [
    '.suc-manip{margin:10px 0;max-width:620px}',
    '.suc-paper{background:var(--paper,#F7F3E3);color:#1B1A22;border-radius:12px;padding:12px 14px}',
    '.suc-chain{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font:600 20px "STIX Two Text","Cambria Math","Times New Roman",serif;min-height:74px}',
    '.suc-chain .frac{font-size:20px}',
    '.suc-pill{background:#FFFFFF;border:2px solid #2A2638;border-radius:10px;padding:6px 12px}',
    '.suc-card{display:flex;flex-direction:column;align-items:center;gap:4px;background:#FFF6D6;border:2px solid #9A7A10;border-radius:10px;padding:6px 8px 4px}',
    '.suc-card.bad{border-color:#B0362A;background:#FDE3E0}',
    '.suc-card .suc-cb{display:flex;gap:4px}',
    '.suc-card button{font:700 12px var(--ui,system-ui,sans-serif);border:1.5px solid #6B5B3A;background:#fff;color:#1B1A22;border-radius:7px;padding:2px 7px;cursor:pointer}',
    '.suc-card button:focus{outline:2px solid #6B33B8}',
    '.suc-slot{border:2px dashed #9C93B8;border-radius:10px;padding:10px 14px;color:#5A5470;font:600 15px var(--ui,system-ui,sans-serif)}',
    '.suc-op{color:#2A2638}',
    '.suc-res{background:#E3F1DF;border:2px solid #2E7D4F;border-radius:10px;padding:6px 12px}',
    '.suc-res.q{background:#fff;border-color:#2A2638}',
    '.suc-paper s{color:#B0362A;text-decoration-thickness:2px}',
    '.suc-tray{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px;font:600 14px var(--ui,system-ui,sans-serif)}',
    '.suc-add{font:600 16px "STIX Two Text","Cambria Math",serif;background:#FFFFFF;color:#1B1A22;border:2px solid #6B33B8;border-radius:10px;padding:4px 10px;cursor:pointer;box-shadow:0 2px 0 #6B33B8}',
    '.suc-add:focus,.suc-add:hover{background:#F2EAFF;outline:2px solid #6B33B8}',
    '.suc-dnl{width:100%;height:auto;display:block;background:var(--paper,#F7F3E3);border-radius:12px;margin-top:8px}',
    '.suc-ax{stroke:#2A2638;stroke-width:2.5}',
    '.suc-tk{stroke:#2A2638;stroke-width:1.6}',
    '.suc-n{font:600 14px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle}',
    '.suc-ul{font:700 15px var(--ui,system-ui,sans-serif);fill:#4A4560;text-anchor:end;dominant-baseline:central}',
    '.suc-mk{stroke:#6B33B8;stroke-width:2.5;stroke-dasharray:6 4}',
    '.suc-mn{font:800 15px var(--ui,system-ui,sans-serif);fill:#6B33B8;text-anchor:middle}',
    '.suc-hd{fill:#FFC94A;stroke:#1B1A22;stroke-width:2;cursor:ew-resize}',
    '.suc-hd:focus{outline:none;stroke:#B0362A;stroke-width:3.5}',
    '.suc-read{font-size:15px;margin-top:6px;min-height:1.3em;line-height:1.7}',
    '.suc-tip{font-size:13px;color:var(--muted);margin-top:4px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the manipulative: a chain of unit-fraction cards, and a double number line ----------------
     cfg: { start: { v, u } (the amount to convert), tray: [factor keys] (cards to add: each starts with the big unit on top,
            so the student may need to flip it), chain: [{ f, up }] (cards already in place), val (show the converted value
            in the readout), dnl: { f (factor key), n (whole big units marked), at (a big-unit value marked with ?), drag
            (move the marker), reveal (label the marker's small-unit value) }, still, noRead } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false;
    var st = { chain: (cfg.chain || []).map(function (c) { return { f: c.f, up: !!c.up }; }), at: cfg.dnl ? cfg.dnl.at : 0 };
    function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var node = h('div', 'suc-manip'), read = h('div', 'suc-read'); read.setAttribute('aria-live', 'polite');
    var paper = null, chainEl = null, tray = null, bs = [];
    if (cfg.start) { paper = h('div', 'suc-paper'); chainEl = h('div', 'suc-chain'); paper.appendChild(chainEl); node.appendChild(paper); }
    // what is left after cancelling: the start unit on top, then each card's top and bottom units
    function work() {
      var tops = [cfg.start.u], bots = [], val = cfg.start.v;
      st.chain.forEach(function (c) { var f = F[c.f]; if (c.up) { tops.push(f[1]); bots.push(f[0]); val = val / f[2]; } else { tops.push(f[0]); bots.push(f[1]); val = val * f[2]; } });
      var t = tops.slice(), b = bots.slice(), cut = { t: tops.map(function () { return false; }), b: bots.map(function () { return false; }) };
      b.forEach(function (u, j) { for (var i = 0; i < t.length; i++) if (!cut.t[i] && t[i] === u) { cut.t[i] = true; cut.b[j] = true; break; } });
      var leftT = t.filter(function (u, i) { return !cut.t[i]; }), leftB = b.filter(function (u, j) { return !cut.b[j]; });
      return { cut: cut, unit: leftT.length === 1 && !leftB.length ? leftT[0] : null, leftT: leftT, leftB: leftB, val: cl(val) };
    }
    function drawChain() {
      if (!chainEl) return;
      chainEl.innerHTML = '';
      var w = work();
      chainEl.appendChild(h('span', 'suc-pill')).innerHTML = num(cfg.start.v) + ' ' + (w.cut.t[0] ? S(cfg.start.u) : U(cfg.start.u));
      st.chain.forEach(function (c, i) {
        chainEl.appendChild(h('span', 'suc-op', '×'));
        var f = F[c.f], card = h('span', 'suc-card' + (w.cut.b[i] ? '' : ' bad')), face = h('span');
        face.innerHTML = uf(c.f, c.up, w.cut.t[i + 1], w.cut.b[i]);
        face.setAttribute('aria-label', (c.up ? '1 ' + NAME[f[1]] + ' over ' + f[2] + ' ' + NAME[f[0]] : f[2] + ' ' + NAME[f[0]] + ' over 1 ' + NAME[f[1]]));
        card.appendChild(face);
        if (!still && !locked && !c.fixed) {
          var cb = h('span', 'suc-cb'), b1 = h('button', '', '⇅ Flip'), b2 = h('button', '', '✕');
          b1.type = 'button'; b2.type = 'button'; b1.setAttribute('aria-label', 'Flip card ' + (i + 1)); b2.setAttribute('aria-label', 'Remove card ' + (i + 1));
          b1.onclick = function () { set({ flip: i }); var nb = chainEl.querySelectorAll('.suc-card button')[i * 2]; if (nb) nb.focus(); };
          b2.onclick = function () { set({ remove: i }); };
          cb.appendChild(b1); cb.appendChild(b2); card.appendChild(cb);
        }
        chainEl.appendChild(card);
      });
      if (cfg.slot && !st.chain.length) { chainEl.appendChild(h('span', 'suc-op', '×')); chainEl.appendChild(h('span', 'suc-slot', 'unit fraction')); }
      chainEl.appendChild(h('span', 'suc-op', '='));
      var shown = cfg.val && !noRead && w.unit && st.chain.length;
      var res = h('span', 'suc-res' + (shown ? '' : ' q'));
      res.innerHTML = (shown ? num(w.val) : '?') + ' ' + (st.chain.length && w.unit ? U(w.unit) : cfg.target ? U(cfg.target) : '');
      chainEl.appendChild(res);
    }
    if (cfg.start && cfg.tray && !still) {
      tray = h('div', 'suc-tray'); tray.appendChild(h('span', '', 'Add a card:'));
      cfg.tray.forEach(function (k) { var b = h('button', 'suc-add'); b.type = 'button'; b.innerHTML = uf(k, true); b.setAttribute('aria-label', 'Add the card 1 ' + NAME[F[k][1]] + ' over ' + F[k][2] + ' ' + NAME[F[k][0]]); b.onclick = function () { set({ add: k }); }; tray.appendChild(b); bs.push(b); });
      paper.appendChild(tray);
    }
    // the double number line: big units on top, small units underneath
    var dnl = cfg.dnl, dsvg = null, DL = 70, DR = 530, T0 = 56, B0 = 112, max = 1;
    if (dnl) {
      max = Math.max(dnl.n || 1, Math.ceil(dnl.at || 0), 1);
      dsvg = sv('svg', { 'class': 'suc-dnl', viewBox: '0 0 560 164', role: dnl.drag && !still ? 'group' : 'img' }); node.appendChild(dsvg);
    }
    function DX(x) { return DL + x / max * (DR - DL); }
    function drawDnl() {
      if (!dsvg) return;
      while (dsvg.firstChild) dsvg.removeChild(dsvg.firstChild);
      var f = F[dnl.f], i;
      dsvg.appendChild(sv('line', { 'class': 'suc-ax', x1: DL, y1: T0, x2: DR, y2: T0 })); dsvg.appendChild(sv('line', { 'class': 'suc-ax', x1: DL, y1: B0, x2: DR, y2: B0 }));
      dsvg.appendChild(sv('text', { 'class': 'suc-ul', x: DL - 18, y: T0 }, f[1])); dsvg.appendChild(sv('text', { 'class': 'suc-ul', x: DL - 18, y: B0 }, f[0]));
      for (i = 0; i <= (dnl.n || 1); i++) {
        dsvg.appendChild(sv('line', { 'class': 'suc-tk', x1: DX(i), y1: T0 - 8, x2: DX(i), y2: T0 + 8 })); dsvg.appendChild(sv('line', { 'class': 'suc-tk', x1: DX(i), y1: B0 - 8, x2: DX(i), y2: B0 + 8 }));
        dsvg.appendChild(sv('text', { 'class': 'suc-n', x: DX(i), y: T0 - 14 }, num(i))); dsvg.appendChild(sv('text', { 'class': 'suc-n', x: DX(i), y: B0 + 26 }, num(i * f[2])));
      }
      if (st.at > 0 && !dnl.drag) {
        dsvg.appendChild(sv('line', { 'class': 'suc-mk', x1: DX(st.at), y1: T0 - 4, x2: DX(st.at), y2: B0 + 4 }));
        dsvg.appendChild(sv('text', { 'class': 'suc-mn', x: DX(st.at), y: T0 - 30 }, num(st.at)));
        dsvg.appendChild(sv('text', { 'class': 'suc-mn', x: DX(st.at), y: B0 + 44 }, dnl.reveal && !noRead ? num(st.at * f[2]) : '?'));
      }
      if (dnl.drag && !still && !locked) {
        var hd = sv('circle', { 'class': 'suc-hd', cx: DX(st.at), cy: (T0 + B0) / 2, r: 10, tabindex: '0', role: 'slider', 'aria-valuemin': 0, 'aria-valuemax': max, 'aria-valuenow': st.at, 'aria-label': 'Marker at ' + num(st.at) + ' ' + NAME[f[1]] + '. Left and right arrows move it by a half.' });
        hd.addEventListener('keydown', function (e) { var d = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5 }[e.key]; if (!d) return; e.preventDefault(); set({ at: st.at + d }); var h2 = dsvg.querySelector('.suc-hd'); if (h2) h2.focus(); });
        dsvg.appendChild(hd);
      }
      dsvg.setAttribute('aria-label', 'Double number line: ' + NAME[f[1]] + ' on top, ' + NAME[f[0]] + ' underneath. 1 ' + f[1] + ' lines up with ' + f[2] + ' ' + f[0] + '.' + (st.at ? ' A marker at ' + num(st.at) + ' ' + f[1] + '.' : ''));
    }
    if (dsvg && dnl.drag && !still) {
      var dragging = false, xAt = function (e) { var r = dsvg.getBoundingClientRect(); return ((e.clientX - r.left) * 560 / r.width - DL) / (DR - DL) * max; };
      dsvg.addEventListener('pointerdown', function (e) { if (locked) return; dragging = true; dsvg.setPointerCapture(e.pointerId); set({ at: xAt(e) }); e.preventDefault(); });
      dsvg.addEventListener('pointermove', function (e) { if (dragging) set({ at: xAt(e) }); });
      dsvg.addEventListener('pointerup', function () { dragging = false; });
    }
    node.appendChild(read);
    if (dnl && dnl.drag && !still) node.appendChild(h('div', 'suc-tip', 'Drag the yellow marker along the lines (or tab to it and use the arrow keys).'));
    function draw() {
      drawChain(); drawDnl();
      if (noRead) { read.innerHTML = ''; return; }
      var bits = [];
      if (cfg.start) {
        var w = work();
        if (!st.chain.length) bits.push('Add a card so that ' + U(cfg.start.u) + ' cancels.');
        else if (w.unit) bits.push('Units left: <b>' + U(w.unit) + '</b>' + (cfg.val ? ' · ' + num(cfg.start.v) + ' ' + U(cfg.start.u) + ' = <b>' + num(w.val) + ' ' + U(w.unit) + '</b>' : '') + '.');
        else bits.push('The units don\'t cancel yet: ' + (w.leftB.length ? U(w.leftB.join(', ')) + ' is still on the bottom' : 'more than one unit is left on top') + '. Try flipping a card.');
      }
      if (dnl && dnl.drag) { var f = F[dnl.f]; bits.push('Marker: <b>' + num(st.at) + ' ' + U(f[1]) + '</b> lines up with <b>' + num(st.at * f[2]) + ' ' + U(f[0]) + '</b>.'); }
      read.innerHTML = bits.join('<br>');
    }
    function set(o) {
      if (locked) return;
      if (o.add) st.chain.push({ f: o.add, up: true });
      if (o.flip != null && st.chain[o.flip]) st.chain[o.flip].up = !st.chain[o.flip].up;
      if (o.remove != null) st.chain.splice(o.remove, 1);
      if (o.chain) st.chain = o.chain.map(function (c) { return { f: c.f, up: !!c.up }; });
      if (o.at != null && dnl) st.at = Math.max(0, Math.min(max, Math.round(o.at * 2) / 2));
      draw();
    }
    draw();
    return { node: node, get: function () { var w = cfg.start ? work() : {}; return { unit: w.unit || null, value: w.val, cards: st.chain.length, at: st.at }; }, set: set, lock: function () { locked = true; bs.forEach(function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): one big-to-small and one small-to-big conversion, whole numbers.
     level 2 (Developed): km to m with a decimal, small to big with a decimal answer, and hours to minutes.
     level 3 (Deep, stretch): a two-step word problem: convert to one unit, then divide. */
  var KEYS = Object.keys(F);
  function wrongK(key) { var k = F[key][2]; return key === 'min-h' ? 100 : k === 1000 ? 100 : k === 100 ? 10 : k === 12 ? 10 : 10; }
  // one conversion as a decide step (which unit fraction) and a do step (the value)
  function conv(key, v, down, en, dk, final) {
    var f = F[key], s = f[0], b = f[1], k = f[2], wk = wrongK(key), from = down ? b : s, to = down ? s : b;
    var ans = cl(down ? v * k : v / k), wrongOp = cl(down ? v / k : v * k), wrongPow = cl(down ? v * wk : v / wk);
    var right = down ? uf(key, false) : uf(key, true), flipped = down ? uf(key, true) : uf(key, false);
    var wrongCard = down ? fr(wk + ' ' + U(s), '1 ' + U(b)) : fr('1 ' + U(b), wk + ' ' + U(s));
    var line = num(v) + ' ' + S(from) + ' × ' + (down ? fr(k + ' ' + U(s), '1 ' + S(b)) : fr('1 ' + U(b), num(k) + ' ' + S(s))) + ' = ' + num(ans) + ' ' + U(to);
    return [
      { kind: 'decide', key: dk, type: 'mc', q: 'To change ' + num(v) + ' ' + U(from) + ' into ' + U(to) + ', which unit fraction do you multiply by?', choices: [right, flipped, wrongCard], ans: 0,
        trap: [{ choice: 1, say: 'Upside down: ' + U(from) + ' must be on the bottom so it cancels. With this card you would ' + (down ? 'divide' : 'multiply') + ' when you should ' + (down ? 'multiply' : 'divide') + '.' }, { choice: 2, say: key === 'min-h' ? 'An hour is 60 minutes, not 100.' : 'Wrong factor: 1 ' + U(b) + ' = ' + num(k) + ' ' + U(s) + ', not ' + wk + '.' }],
        hint: 'Put ' + U(from) + ' on the bottom of the card, so it cancels the ' + U(from) + ' you start with.', why: 'Multiply by ' + right + ': ' + U(from) + ' cancels and ' + U(to) + ' is left. ' + (down ? 'Big unit to small unit, so the number gets bigger.' : 'Small unit to big unit, so the number gets smaller.') },
      { kind: 'do', type: 'num', final: final ? 1 : 0, lab: num(v) + ' ' + U(from) + ' =', unit: to, q: num(v) + ' ' + U(from) + ' × ' + right + ' = ? ' + U(to), ans: [ans],
        trap: [{ v: [wrongOp], say: down ? 'You divided. Going to a smaller unit, the number gets bigger: multiply by ' + k + '.' : 'You multiplied. Going to a bigger unit, the number gets smaller: divide by ' + num(k) + '.' }, { v: [wrongPow, cl(down ? v * k * 10 : v / k / 10), cl(down ? v * k / 10 : v / k * 10)], say: key === 'min-h' ? 'Check the factor: 1 h = 60 min, not 100.' : 'Check the factor: 1 ' + U(b) + ' = ' + num(k) + ' ' + U(s) + '. Count the zeros.' }],
        hint: down ? 'Multiply ' + num(v) + ' by ' + num(k) + '.' : 'Divide ' + num(v) + ' by ' + num(k) + '.', why: en.eq(line) },
    ];
  }
  function back(ans, key, down) { var k = F[key][2]; return cl(down ? ans / k : ans * k); }   // convert the answer back

  function gen(level, R) {
    var en = E(), k1, k2, v1, v2, a1, a2;
    if (level === 1) {
      k1 = R.pick(KEYS); do { k2 = R.pick(KEYS); } while (k2 === k1);
      v1 = R.i(2, 9); v2 = F[k2][2] * R.i(2, 9); a1 = v1 * F[k1][2]; a2 = v2 / F[k2][2];
      var s1 = conv(k1, v1, true, en, 'uf-down', true), s2 = conv(k2, v2, false, en, 'uf-up', true);
      return {
        q: 'Convert: (a) <b>' + v1 + ' ' + U(F[k1][1]) + '</b> to ' + NAME[F[k1][0]] + ' (b) <b>' + num(v2) + ' ' + U(F[k2][0]) + '</b> to ' + NAME[F[k2][1]] + '.',
        fig: { manip: { start: { v: v1, u: F[k1][1] }, target: F[k1][0], tray: [k1], slot: true } },
        steps: s1.concat(s2),
        verify: function () { return back(a1, k1, true) === v1 && back(a2, k2, false) === v2 && a1 % 1 === 0 && a2 % 1 === 0; }
      };
    }
    if (level === 2) {
      v1 = R.pick([1.5, 3.5, 2.4, 4.2, 6.5, 1.8, 2.75, 0.6, 5.25, 7.3]); a1 = cl(v1 * 1000);
      k2 = R.pick(['cm-m', 'g-kg', 'mL-L']);
      v2 = F[k2][2] === 100 ? R.pick([250, 175, 340, 90, 425, 760, 1250]) : R.pick([2500, 750, 1250, 3400, 600, 4750, 1800]); a2 = cl(v2 / F[k2][2]);
      var v3 = R.pick([2.4, 1.5, 3.2, 0.75, 1.25, 2.5, 0.4, 4.5, 1.2, 3.1]), a3 = cl(v3 * 60);
      var st1 = conv('m-km', v1, true, en, 'uf-down', true), st2 = conv(k2, v2, false, en, 'uf-up', true), st3 = conv('min-h', v3, true, en, 'uf-time', true);
      return {
        q: 'Convert: (a) <b>' + num(v1) + ' ' + U('km') + '</b> to metres (b) <b>' + num(v2) + ' ' + U(F[k2][0]) + '</b> to ' + NAME[F[k2][1]] + ' (c) How many minutes are in <b>' + num(v3) + ' hours</b>?',
        steps: st1.concat(st2, st3),
        verify: function () { return back(a1, 'm-km', true) === v1 && back(a2, k2, false) === v2 && back(a3, 'min-h', true) === v3 && a3 % 1 === 0; }
      };
    }
    // level 3: two steps in a word problem
    var T = R.pick(['ribbon', 'laps', 'bottle', 'flour', 'bus']), D, p, keys, big, small, total, count, story, piece;
    if (T === 'ribbon') { D = R.i(2, 6); p = R.pick([4, 6, 8, 9, 12]); keys = ['ft-yd', 'in-ft']; big = 'yd'; small = 'in'; total = D * 36; story = 'A ribbon is <b>' + D + ' ' + U('yd') + '</b> long. You cut it into pieces <b>' + p + ' ' + U('in') + '</b> long. How many inches long is the ribbon, and how many pieces can you cut?'; piece = 'pieces'; }
    else if (T === 'laps') { D = R.pick([2, 3, 4, 5, 6, 8, 1.2, 2.4, 3.6]); p = R.pick([200, 400]); keys = ['m-km']; big = 'km'; small = 'm'; total = cl(D * 1000); story = 'One lap of the track is <b>' + p + ' ' + U('m') + '</b>. Kim runs <b>' + num(D) + ' ' + U('km') + '</b>. How many metres is that, and how many laps does she run?'; piece = 'laps'; }
    else if (T === 'bottle') { D = R.pick([1.5, 2, 3, 4.5, 6]); p = R.pick([250, 125, 500]); keys = ['mL-L']; big = 'L'; small = 'mL'; total = cl(D * 1000); story = 'A jug holds <b>' + num(D) + ' ' + U('L') + '</b> of juice. Each glass holds <b>' + p + ' ' + U('mL') + '</b>. How many millilitres are in the jug, and how many glasses can you fill?'; piece = 'glasses'; }
    else if (T === 'flour') { D = R.pick([1.5, 2, 2.5, 3, 4.5]); p = R.pick([125, 250, 500]); keys = ['g-kg']; big = 'kg'; small = 'g'; total = cl(D * 1000); story = 'A bag holds <b>' + num(D) + ' ' + U('kg') + '</b> of flour. One batch of bread uses <b>' + p + ' ' + U('g') + '</b>. How many grams are in the bag, and how many batches can you make?'; piece = 'batches'; }
    else { D = R.pick([1.5, 2, 2.5, 3, 1.25, 4]); p = R.pick([10, 15, 20, 30]); keys = ['min-h']; big = 'h'; small = 'min'; total = cl(D * 60); story = 'A bus trip takes <b>' + num(D) + ' hours</b>. The bus stops every <b>' + p + ' ' + U('min') + '</b>. How many minutes is the trip, and how many stops does the bus make (the last one at the end of the trip)?'; piece = 'stops'; }
    if (total % p !== 0) { p = T === 'bus' ? 15 : T === 'ribbon' ? 6 : 100; }
    count = total / p;
    var chainLine = num(D) + ' ' + S(big) + ' × ' + keys.map(function (kk, i) { var f = F[kk], top = f[2] + ' ' + (i === keys.length - 1 ? U(f[0]) : S(f[0])), bot = '1 ' + S(f[1]); return fr(top, bot); }).join(' × ') + ' = ' + num(total) + ' ' + U(small);
    var wrongTot = T === 'ribbon' ? D * 12 : T === 'bus' ? cl(D * 100) : cl(D * 100);
    var cards = keys.map(function (kk) { return uf(kk, false); }).join(' × ');
    return {
      q: story,
      fig: { manip: { start: { v: D, u: big }, target: small, tray: keys.slice().reverse(), slot: true } },
      steps: [
        { kind: 'decide', key: 'multi-first', type: 'mc', q: 'The amounts are in different units. What do you do first?', choices: ['Convert ' + num(D) + ' ' + U(big) + ' into ' + U(small) + ', the unit of one ' + piece.replace(/s$/, '').replace(/glasse$/, 'glass').replace(/batche$/, 'batch'), 'Divide ' + num(D) + ' by ' + p + ' straight away', 'Convert ' + p + ' ' + U(small) + ' into ' + U(big) + ' by multiplying'], ans: 0,
          trap: [{ choice: 1, say: num(D) + ' and ' + p + ' are in different units, so dividing them gives nonsense. Make the units match first.' }, { choice: 2, say: 'Going from a small unit to a big unit you would divide, and it gives an awkward decimal. Convert the big amount into the small unit.' }],
          hint: 'You can only divide amounts that are in the same unit.', why: 'Change everything into ' + NAME[small] + ' first.' },
        { kind: 'decide', key: 'multi-cards', type: 'mc', q: 'Which unit fraction' + (keys.length > 1 ? 's' : '') + ' turn' + (keys.length > 1 ? '' : 's') + ' ' + U(big) + ' into ' + U(small) + '?', choices: [cards, keys.map(function (kk) { return uf(kk, true); }).join(' × '), keys.length > 1 ? uf(keys[1], false) : fr(wrongK(keys[0]) + ' ' + U(small), '1 ' + U(big))], ans: 0,
          trap: [{ choice: 1, say: 'Upside down: ' + U(big) + ' must be on the bottom to cancel. That would divide when you should multiply.' }, { choice: 2, say: keys.length > 1 ? 'There is no card from yards straight to inches here: go yards → feet → inches.' : keys[0] === 'min-h' ? 'An hour is 60 minutes, not 100.' : 'Wrong power of 10: 1 ' + U(big) + ' = ' + num(F[keys[0]][2]) + ' ' + U(small) + '.' }],
          hint: 'Each card needs the unit you are leaving on the bottom.', why: en.eq(chainLine) },
        { kind: 'do', type: 'num', final: 1, lab: 'Total:', unit: small, q: 'How many ' + NAME[small] + ' is ' + num(D) + ' ' + U(big) + '?', ans: [total],
          trap: [{ v: [wrongTot].filter(function (x) { return x !== total; }), say: T === 'ribbon' ? 'That only goes to feet. 1 yd = 3 ft, and each foot is 12 in: 1 yd = 36 in.' : T === 'bus' ? 'An hour is 60 minutes, not 100.' : 'Wrong power of 10: 1 ' + U(big) + ' = 1000 ' + U(small) + '.' }, { v: [cl(D / (keys.length > 1 ? 36 : F[keys[0]][2]))], say: 'You divided. Going to a smaller unit, the number gets bigger.' }],
          hint: 'Multiply by ' + (keys.length > 1 ? '3, then by 12' : num(F[keys[0]][2])) + '.', why: en.eq(chainLine) },
        { kind: 'decide', key: 'multi-then', type: 'mc', q: 'Now everything is in ' + NAME[small] + '. How do you find the number of ' + piece + '?', choices: ['Divide: ' + num(total) + ' ÷ ' + p, 'Multiply: ' + num(total) + ' × ' + p, 'Subtract: ' + num(total) + ' − ' + p], ans: 0,
          trap: [{ choice: 1, say: 'Multiplying gives a far bigger number. How many groups of ' + p + ' fit into ' + num(total) + '?' }, { choice: 2, say: 'Subtracting once takes away only one of the ' + piece + '.' }],
          hint: 'How many ' + p + 's fit into ' + num(total) + '?', why: 'Divide the total by the size of one.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Number of ' + piece + ':', q: num(total) + ' ÷ ' + p + ' = ?', ans: [count],
          trap: [{ v: [cl(D / p), cl(wrongTot / p)].filter(function (x) { return x !== count; }), say: 'Convert first: ' + num(D) + ' ' + U(big) + ' = ' + num(total) + ' ' + U(small) + '.' }],
          hint: 'Divide.', why: en.eq(num(total) + ' ÷ ' + p + ' = ' + count) + 'Check: ' + count + ' × ' + p + ' = ' + num(total) + ' ' + U(small) + ' = ' + num(D) + ' ' + U(big) + ' ✓' }
      ],
      verify: function () { var k = keys.reduce(function (a, kk) { return a * F[kk][2]; }, 1); return count % 1 === 0 && count > 1 && cl(count * p / k) === D && total === cl(D * k); }
    };
  }

  SK[ID] = {
    id: ID, area: 'SP', name: 'Convert units', full: 'Convert measurement units',
    manip: manip, gen: gen,
    hook: {
      q: 'Which is longer: a board <b>3 feet</b> long, or a board <b>30 inches</b> long?',
      choices: ['3 feet', '30 inches: 30 is bigger than 3', 'They are the same'], ans: 0,
      after: '3 feet: each foot is 12 inches, so 3 feet is 36 inches. You can only compare amounts in the <b>same unit</b>. Converting gets them there.'
    },
    notes: [
      { text: 'A <b>unit fraction</b> has equal amounts on top and bottom, like ' + fr('12 ' + U('in'), '1 ' + U('ft')) + ', so it is equal to 1. Multiplying by it changes the …',
        blank: { type: 'choose', choices: ['units, but not the amount', 'amount, but not the units'], ans: 0, no: 'Multiplying by 1 never changes the amount: 1 ft and 12 in are the same length.' },
        keep: '<b>Unit fraction</b>: ' + fr('12 ' + U('in'), '1 ' + U('ft')) + ' = 1. It changes the units, not the amount.' },
      { text: 'Convert 3 ' + U('km') + ' to metres. Add the card, then flip it if you need to, until ' + U('km') + ' cancels (the readout says "Units left: m").',
        manip: { start: { v: 3, u: 'km' }, target: 'm', tray: ['m-km'], val: true, slot: true },
        blank: { type: 'manip', check: function (s) { return s.unit === 'm' && Math.abs(s.value - 3000) < 1e-9; }, ans: 'm left', fill: function (m) { m.set({ chain: [{ f: 'm-km', up: false }] }); }, no: 'Put ' + U('km') + ' on the bottom of the card: ' + fr('1000 ' + U('m'), '1 ' + U('km')) + '.' },
        keep: '3 ' + S('km') + ' × ' + fr('1000 ' + U('m'), '1 ' + S('km')) + ' = 3000 ' + U('m') + '. The unit you leave goes on the <b>bottom</b>.' },
      { text: 'Going from a small unit to a big unit, use the card the other way up: ' + fr('1 ' + U('m'), '100 ' + U('cm')) + '. That divides by 100.',
        blank: { type: 'type', text: '250 ' + U('cm') + ' = {{0}} ' + U('m'), ans: [2.5], no: '250 ÷ 100 = 2.5: going to a bigger unit, the number gets smaller.' },
        keep: 'Big → small: <b>multiply</b> (the number grows). Small → big: <b>divide</b> (250 ' + U('cm') + ' = {{0}} ' + U('m') + ').' },
      { text: 'Jay converts 4000 ' + U('g') + ' to kilograms: 4000 × 1000 = 4,000,000 ' + U('kg') + '. Spot the mistake.',
        blank: { type: 'choose', choices: ['No mistake', 'He multiplied. Grams to kilograms is small to big, so divide: 4000 ÷ 1000 = 4 ' + U('kg') + '.', 'He should multiply by 100'], ans: 1, no: 'A kilogram is bigger than a gram, so there are fewer of them: divide.' },
        keep: 'Trap: multiplying when you should divide. Ask: should the number get bigger or smaller?' },
      { text: 'Lia says 2.4 hours = 240 minutes, "because you move the decimal point". True or false?',
        blank: { type: 'choose', choices: ['True', 'False: 1 hour is 60 minutes, not 100, so 2.4 × 60 = 144 minutes'], ans: 1, no: 'Time does not use powers of 10: 1 h = 60 min.' },
        keep: 'Trap: 1 ' + U('h') + ' = <b>60</b> ' + U('min') + ', not 100. 2.4 ' + U('h') + ' = 2.4 × 60 = 144 ' + U('min') + '.' },
      { text: 'Metric units use powers of 10, so count the zeros: 1 ' + U('km') + ' = 1000 ' + U('m') + ' (three zeros, not two).',
        blank: { type: 'type', text: '3.5 ' + U('km') + ' = {{0}} ' + U('m'), ans: [3500], no: '3.5 × 1000 = 3500. Using 100 by mistake gives 350.' },
        keep: '<div class="eqbox" style="font-size:18px">12 in = 1 ft · 3 ft = 1 yd · 100 cm = 1 m · 1000 m = 1 km · 60 min = 1 h · 1000 g = 1 kg · 1000 mL = 1 L</div>' },
      { text: 'A <b>double number line</b> lines the two units up. Drag the marker to 2.5 ' + U('ft') + ' and read the inches underneath.',
        manip: { dnl: { f: 'in-ft', n: 3, at: 1, drag: true } },
        blank: { type: 'type', text: '2.5 ' + U('ft') + ' = {{0}} ' + U('in'), ans: [30], no: '2 ft is 24 in and half a foot is 6 in: 30 in.' },
        keep: 'Double number line: 1 ' + U('ft') + ' ↔ 12 ' + U('in') + ', so 2.5 ' + U('ft') + ' ↔ {{0}} ' + U('in') + '.' },
      { text: 'Some conversions need two cards. Change 2 ' + U('yd') + ' to inches: yards → feet → inches, until only ' + U('in') + ' is left.',
        manip: { start: { v: 2, u: 'yd' }, target: 'in', tray: ['ft-yd', 'in-ft'], val: true, slot: true },
        blank: { type: 'manip', check: function (s) { return s.unit === 'in' && Math.abs(s.value - 72) < 1e-9; }, ans: 'in left', fill: function (m) { m.set({ chain: [{ f: 'ft-yd', up: false }, { f: 'in-ft', up: false }] }); }, no: 'Use ' + fr('3 ' + U('ft'), '1 ' + U('yd')) + ' then ' + fr('12 ' + U('in'), '1 ' + U('ft')) + ': each unit you leave goes on the bottom.' },
        keep: '2 ' + S('yd') + ' × ' + fr('3 ' + S('ft'), '1 ' + S('yd')) + ' × ' + fr('12 ' + U('in'), '1 ' + S('ft')) + ' = 72 ' + U('in') + '.' }
    ],
    example: {
      q: 'One lap of a track is <b>400 ' + U('m') + '</b>. How many laps make <b>6 ' + U('km') + '</b>?',
      fig: { manip: { start: { v: 6, u: 'km' }, target: 'm', slot: true, noRead: true } },
      steps: [
        { type: 'mc', q: 'What do you do first?', choices: ['Change 6 ' + U('km') + ' into metres', 'Divide 6 by 400', 'Multiply 6 × 400'], ans: 0 },
        { type: 'mc', q: 'Which unit fraction?', choices: [fr('1000 ' + U('m'), '1 ' + U('km')), fr('1 ' + U('km'), '1000 ' + U('m')), fr('100 ' + U('m'), '1 ' + U('km'))], ans: 0 },
        { type: 'num', q: '6 ' + U('km') + ' = ? ' + U('m'), ans: [6000] },
        { type: 'mc', q: 'How many 400 ' + U('m') + ' laps fit into 6000 ' + U('m') + '?', choices: ['6000 ÷ 400', '6000 × 400', '6000 − 400'], ans: 0 },
        { type: 'num', q: '6000 ÷ 400 = ?', ans: [15] }
      ],
      whys: ['6 and 400 are in different units. Make them match first.', 'Kilometres go on the bottom so they cancel.', '', 'Divide the total by the length of one lap.', '']
    },
    summaryTitle: 'Converting units'
  };
  (function () { var eq = function (s) { return window.SFA_ENGINE ? window.SFA_ENGINE.eq(s) : '<div class="eqln">' + s + '</div>'; }, w = SK[ID].example.whys;
    w[2] = eq('6 ' + S('km') + ' × ' + fr('1000 ' + U('m'), '1 ' + S('km')) + ' = 6000 ' + U('m')); w[4] = eq('6000 ÷ 400 = 15') + 'Check: 15 × 400 = 6000 ' + U('m') + ' = 6 ' + U('km') + ' ✓'; })();
})();
