/* Skill: Greatest common factor and least common multiple (ns-gcf-lcm).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with two manipulatives in one (a prime-factor
   Venn diagram with draggable primes, and multiples lists that highlight common multiples), guided practice in
   decide / do steps, then On your own. Problems are generated fresh each time; each GCF / LCM is computed from prime
   factors and then checked a second way (Euclid's algorithm, and GCF × LCM = a × b). */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var ID = 'ns-gcf-lcm';
  function EQ(h) { return '<div class="eqln">' + h + '</div>'; }   // static working lines (same markup as SFA_ENGINE.eq)

  if (typeof document !== 'undefined' && document.head && !document.getElementById('sk-' + ID)) {
    var css = document.createElement('style'); css.id = 'sk-' + ID;
    css.textContent = [
      '.ng-manip{margin:10px 0;max-width:560px}',
      '.ng-svg{width:100%;height:auto;display:block;background:var(--paper,#F7F3E3);border-radius:12px;touch-action:none}',
      '.ng-cl{fill:rgba(79,143,224,.16);stroke:#1F5FA8;stroke-width:2.5}',
      '.ng-cr{fill:rgba(232,140,60,.16);stroke:#B4561A;stroke-width:2.5}',
      '.ng-name{font:800 22px var(--mono,monospace);text-anchor:middle}',
      '.ng-sub{font:600 12px var(--ui,sans-serif);fill:#5A5470;text-anchor:middle}',
      '.ng-chip circle{fill:#FFFFFF;stroke:#5B3FA0;stroke-width:2.5}',
      '.ng-chip text{font:700 17px var(--mono,monospace);fill:#1B1A22;text-anchor:middle}',
      '.ng-chip.drag{cursor:grab}.ng-chip:focus{outline:none}.ng-chip:focus circle{stroke:#E8584C;stroke-width:4}',
      '.ng-tray{fill:#EFE7CF;stroke:#CFC6AC}',
      '.ng-trayt{font:600 12px var(--ui,sans-serif);fill:#6A6480}',
      '.ng-lists{background:var(--paper,#F7F3E3);color:#1B1A22;border-radius:12px;padding:10px 12px}',
      '.ng-row{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin:4px 0}',
      '.ng-rl{font:700 14px var(--ui,sans-serif);min-width:118px}',
      '.ng-m{font:700 15px var(--mono,monospace);min-width:40px;padding:5px 3px;border-radius:8px;border:2px solid #CFC6AC;background:#FFFFFF;color:#1B1A22;cursor:pointer}',
      '.ng-m[aria-pressed=true]{border-color:#5B3FA0;background:#E6DCFF}',
      '.ng-m.hi{background:#FFD86B;border-color:#B88A12}',
      '.ng-m:focus{outline:3px solid #E8584C;outline-offset:1px}',
      '.ng-read{font-size:15px;margin-top:6px}',
      '.ng-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
      '.ng-tip{font-size:13px;color:var(--muted);margin-top:4px}'
    ].join('\n');
    document.head.appendChild(css);
  }

  /* ---------------- numbers ---------------- */
  function euclid(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  function pf(n) { var out = [], p = 2; while (n > 1) { while (n % p === 0) { out.push(p); n /= p; } p++; } return out; }
  function count(list) { var c = {}; list.forEach(function (p) { c[p] = (c[p] || 0) + 1; }); return c; }
  // the Venn: shared primes (each the smaller number of times) in the middle, the rest on each side
  function venn(a, b) {
    var ca = count(pf(a)), cb = count(pf(b)), L = [], M = [], Rt = [], ps = {};
    Object.keys(ca).concat(Object.keys(cb)).forEach(function (p) { ps[p] = 1; });
    Object.keys(ps).map(Number).sort(function (x, y) { return x - y; }).forEach(function (p) {
      var x = ca[p] || 0, y = cb[p] || 0, m = Math.min(x, y), i;
      for (i = 0; i < m; i++) M.push(p); for (i = m; i < x; i++) L.push(p); for (i = m; i < y; i++) Rt.push(p);
    });
    return { L: L, M: M, R: Rt, chips: L.concat(M, Rt).sort(function (x, y) { return x - y; }) };
  }
  function prod(list) { return list.reduce(function (s, p) { return s * p; }, 1); }
  function times(list) { return list.length ? list.join(' × ') : '1'; }
  function shuffle(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(right, wrongs, R) { var all = shuffle([right].concat(wrongs), R); return { choices: all, ans: all.indexOf(right) }; }
  function sameMultiset(x, y) { return x.slice().sort().join(',') === y.slice().sort().join(','); }

  /* ---------------- the manipulative ----------------
     kind 'venn': a prime-factor Venn diagram for A and B. cfg: A, B, chips (the primes), at (where each chip is:
                  -1 tray, 0 A only, 1 both, 2 B only), drag, prod (the readout multiplies each region).
     kind 'mult': multiples of A and B in two rows. cfg: A, B, n (how many of each), hi (a button highlights common
                  multiples). Tap a number to circle it.
     cfg.still (On your own): no figure: the Venn or the lists would be the working, or show the answer. */
  function manip(cfg) {
    cfg = cfg || {};
    var node = document.createElement('div'); node.className = 'ng-manip';
    if (cfg.still) return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } };
    var read = document.createElement('div'); read.className = 'ng-read'; read.setAttribute('aria-live', 'polite');
    var btns = document.createElement('div'), locked = false; btns.className = 'ng-btns';
    var A = cfg.A, B = cfg.B;

    if (cfg.kind === 'mult') {
      var n = cfg.n || 10, marked = {}, hiOn = false, box = document.createElement('div'); box.className = 'ng-lists';
      var cells = [];
      var mdraw = function () {
        cells.forEach(function (c) { c.b.setAttribute('aria-pressed', marked[c.k] ? 'true' : 'false'); c.b.classList.toggle('hi', hiOn && c.common); c.b.disabled = locked; });
        if (cfg.noRead) { read.innerHTML = ''; return; }
        var ms = Object.keys(marked).filter(function (k) { return marked[k]; }).map(function (k) { return k.split(':')[1]; });
        read.innerHTML = (ms.length ? 'Circled: <b>' + ms.join(', ') + '</b>' : 'Tap a number to circle it.') + (hiOn ? ' · Highlighted: the numbers in <b>both</b> lists.' : '');
      };
      [A, B].forEach(function (v, r) {
        var row = document.createElement('div'); row.className = 'ng-row';
        var l = document.createElement('span'); l.className = 'ng-rl'; l.textContent = 'Multiples of ' + v + ':'; row.appendChild(l);
        for (var i = 1; i <= n; i++) (function (m) {
          var b = document.createElement('button'); b.type = 'button'; b.className = 'ng-m'; b.textContent = String(m);
          var k = r + ':' + m, other = r ? A : B;
          b.setAttribute('aria-label', m + ', a multiple of ' + v);
          b.onclick = function () { if (locked) return; marked[k] = !marked[k]; mdraw(); };
          cells.push({ b: b, k: k, common: m % other === 0 }); row.appendChild(b);
        })(v * i);
        box.appendChild(row);
      });
      node.appendChild(box); node.appendChild(read);
      if (cfg.hi) {
        var hb = document.createElement('button'); hb.type = 'button'; hb.className = 'btn small'; hb.textContent = '✨ Highlight common multiples';
        hb.onclick = function () { if (locked) return; hiOn = !hiOn; hb.textContent = hiOn ? '✨ Hide highlights' : '✨ Highlight common multiples'; mdraw(); };
        btns.appendChild(hb); node.appendChild(btns);
      }
      mdraw();
      return { node: node, get: function () { return { marked: Object.keys(marked).filter(function (k) { return marked[k]; }), hi: hiOn }; },
        set: function (o) { if (o.hi != null) hiOn = o.hi; mdraw(); }, lock: function () { locked = true; btns.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); mdraw(); } };
    }

    // the Venn diagram
    var NS = 'http://www.w3.org/2000/svg', W = 560, H = 340, CL = { x: 210, y: 150 }, CR = { x: 350, y: 150 }, RAD = 122;
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var chips = (cfg.chips || []).slice(), at = (cfg.at || chips.map(function () { return -1; })).slice(), canDrag = !!cfg.drag;
    var svg = sv('svg', { 'class': 'ng-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'group', 'aria-label': 'Prime-factor Venn diagram for ' + A + ' and ' + B });
    var dragI = -1, dragP = null;
    function regionOf(x, y) {
      var inL = Math.hypot(x - CL.x, y - CL.y) <= RAD, inR = Math.hypot(x - CR.x, y - CR.y) <= RAD;
      return inL && inR ? 1 : inL ? 0 : inR ? 2 : -1;
    }
    function slots(region, k, tot) {   // where the k-th chip of a region sits
      if (region === -1) return { x: 120 + (k + 0.5) * 400 / Math.max(tot, 1), y: 306 };
      var cx = [148, 280, 412][region], cols = tot > 5 ? 2 : 1, per = Math.ceil(tot / cols), c = Math.floor(k / per), r = k % per, n = c === cols - 1 ? tot - c * per : per;
      return { x: cx + (cols > 1 ? (c ? 21 : -21) : 0), y: 150 + (r - (n - 1) / 2) * 40 };
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(sv('circle', { 'class': 'ng-cl', cx: CL.x, cy: CL.y, r: RAD }));
      svg.appendChild(sv('circle', { 'class': 'ng-cr', cx: CR.x, cy: CR.y, r: RAD }));
      svg.appendChild(sv('text', { 'class': 'ng-name', x: 112, y: 30, fill: '#1F5FA8' }, String(A)));
      svg.appendChild(sv('text', { 'class': 'ng-name', x: 448, y: 30, fill: '#B4561A' }, String(B)));
      svg.appendChild(sv('text', { 'class': 'ng-sub', x: 280, y: 18 }, 'both'));
      var trayN = at.filter(function (r) { return r === -1; }).length;
      if (trayN || canDrag) { svg.appendChild(sv('rect', { 'class': 'ng-tray', x: 100, y: 284, width: 440, height: 44, rx: 12 })); svg.appendChild(sv('text', { 'class': 'ng-trayt', x: 16, y: 311 }, canDrag && !locked ? 'Drag up ↑' : 'Tray')); }
      var seen = { '-1': 0, 0: 0, 1: 0, 2: 0 }, tot = { '-1': 0, 0: 0, 1: 0, 2: 0 };
      at.forEach(function (r) { tot[r]++; });
      chips.forEach(function (p, i) {
        var pos = i === dragI && dragP ? dragP : slots(at[i], seen[at[i]]++, tot[at[i]]);
        var g = sv('g', { 'class': 'ng-chip' + (canDrag && !locked ? ' drag' : ''), 'data-i': i });
        if (canDrag && !locked) { g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', 'Prime ' + p + ', ' + ['in the tray', 'in ' + A + ' only', 'in both', 'in ' + B + ' only'][at[i] + 1] + '. Left and right arrow keys move it; Escape sends it to the tray.'); }
        g.appendChild(sv('circle', { cx: pos.x, cy: pos.y, r: 17 }));
        g.appendChild(sv('text', { x: pos.x, y: pos.y + 6 }, String(p)));
        svg.appendChild(g);
      });
      if (cfg.noRead) { read.innerHTML = ''; return; }
      var reg = function (r) { return chips.filter(function (p, i) { return at[i] === r; }); };
      var show = function (list) { return list.length ? list.join(' × ') + (cfg.prod && list.length > 1 ? ' = ' + prod(list) : '') : '(empty)'; };
      read.innerHTML = A + ' only: <b>' + show(reg(0)) + '</b> · both: <b>' + show(reg(1)) + '</b> · ' + B + ' only: <b>' + show(reg(2)) + '</b>' + (trayN ? ' · ' + trayN + ' in the tray' : '');
    }
    function pt(e) { var r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
    svg.addEventListener('pointerdown', function (e) {
      if (!canDrag || locked) return; var g = e.target.closest ? e.target.closest('.ng-chip') : null; if (!g) return;
      dragI = +g.getAttribute('data-i'); dragP = pt(e); svg.setPointerCapture(e.pointerId); e.preventDefault(); draw();
    });
    svg.addEventListener('pointermove', function (e) { if (dragI < 0) return; dragP = pt(e); draw(); });
    svg.addEventListener('pointerup', function (e) { if (dragI < 0) return; var p = pt(e); at[dragI] = regionOf(p.x, p.y); dragI = -1; dragP = null; draw(); });
    svg.addEventListener('keydown', function (e) {
      if (!canDrag || locked) return; var g = e.target.closest ? e.target.closest('.ng-chip') : null; if (!g) return; var i = +g.getAttribute('data-i');
      if (e.key === 'ArrowRight') at[i] = Math.min(2, at[i] + 1); else if (e.key === 'ArrowLeft') at[i] = at[i] === -1 ? 0 : Math.max(0, at[i] - 1);
      else if (e.key === 'Escape' || e.key === 'ArrowDown') at[i] = -1; else return;
      e.preventDefault(); draw(); setTimeout(function () { var h = svg.querySelector('.ng-chip[data-i="' + i + '"]'); if (h) h.focus(); }, 0);
    });
    node.appendChild(svg); node.appendChild(read);
    if (canDrag) { var tip = document.createElement('div'); tip.className = 'ng-tip'; tip.textContent = 'Drag each prime into a part of the diagram (or tab to a prime and use the left and right arrow keys; Escape sends it back).'; node.appendChild(tip); }
    draw();
    return { node: node, get: function () {
        var reg = function (r) { return chips.filter(function (p, i) { return at[i] === r; }); };
        return { L: reg(0), M: reg(1), R: reg(2), tray: reg(-1) };
      },
      set: function (o) {   // o: {L, M, R} lists of primes; chips are assigned to match
        var used = chips.map(function () { return false; }); at = chips.map(function () { return -1; });
        [[o.L || [], 0], [o.M || [], 1], [o.R || [], 2]].forEach(function (pr) { pr[0].forEach(function (p) { for (var i = 0; i < chips.length; i++) if (!used[i] && chips[i] === p) { used[i] = true; at[i] = pr[1]; break; } }); });
        draw();
      },
      lock: function () { locked = true; draw(); } };
  }
  function vennFig(a, b) { return { manip: { kind: 'venn', A: a, B: b, chips: venn(a, b).chips, drag: true } }; }

  /* ---------------- the problems ----------------
     level 1 (Emerging): the GCF or the LCM of two small numbers. level 2 (Developed): the GCF and LCM of a pair like 36
     and 60, or factor a sum like 24 + 36 = 12(2 + 3). level 3 (Deep, stretch): a word problem where you choose GCF or
     LCM (kits, packs, schedules). */
  var COP = [[1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 3], [3, 7], [2, 7], [5, 6], [4, 7], [5, 7]];
  function pair(R, gs, cops, maxB) {
    for (var t = 0; t < 80; t++) { var g = R.pick(gs), c = R.pick(cops), a = g * c[0], b = g * c[1]; if (b <= maxB && a > 3 && a !== b && g > 1) return { a: a, b: b, g: g, l: g * c[0] * c[1] }; }
    return { a: 12, b: 18, g: 6, l: 36 };
  }
  function lesserCommon(g) {   // common factors that are not the greatest (for the trap)
    var out = []; for (var d = 2; d < g; d++) if (g % d === 0) out.push(d); return out;
  }
  // each reason is wrapped in one block, so its working lines stack in the full solution too
  function gen(level, R) { var p = gen0(level, R); p.steps.forEach(function (st) { st.why = '<div>' + st.why + '</div>'; }); return p; }
  function gen0(level, R) {
    var en = E(), P, V, steps;
    if (level === 1) {
      if (R.f() < 0.5) {   // GCF
        P = pair(R, [2, 3, 4, 5, 6, 7, 8], COP.slice(0, 6), 40); V = venn(P.a, P.b);
        var gm = mc('The greatest number that divides both ' + P.a + ' and ' + P.b, ['The smallest number that both ' + P.a + ' and ' + P.b + ' divide into', P.a + ' × ' + P.b], R);
        var gh = mc('Write both as products of primes, and multiply the primes they share', ['Multiply the two numbers', 'Take only the smallest prime they share'], R);
        steps = [
          { kind: 'decide', key: 'gcf-mean', type: 'mc', q: 'What does the GCF of ' + P.a + ' and ' + P.b + ' mean?', choices: gm.choices, ans: gm.ans,
            hint: 'F is for factor: a number that divides in exactly.', why: 'GCF = greatest common <b>factor</b>: the biggest number that divides both.' },
          { kind: 'decide', key: 'gcf-how', type: 'mc', q: 'How can you find it?', choices: gh.choices, ans: gh.ans,
            hint: 'Try the Venn: put the primes they share in the middle.', why: 'The shared primes (the middle of the Venn) build the greatest common factor.' },
          { kind: 'do', type: 'num', q: P.a + ' = ' + times(pf(P.a)) + ' and ' + P.b + ' = ' + times(pf(P.b)) + '. How many primes do they share (count repeats)?', ans: [V.M.length],
            hint: 'Match the primes in pairs: one from ' + P.a + ' and one from ' + P.b + '.', why: 'Shared: ' + times(V.M) + ' (' + V.M.length + ' prime' + (V.M.length > 1 ? 's' : '') + ').' },
          { kind: 'do', type: 'num', final: 1, lab: 'GCF =', q: 'Multiply the shared primes: GCF = ?', ans: [P.g],
            hint: 'Multiply everything in the middle of the Venn.', why: en.eq('GCF = ' + (V.M.length > 1 ? times(V.M) + ' = ' : '') + P.g) + 'Check: ' + P.a + ' ÷ ' + P.g + ' = ' + P.a / P.g + ' and ' + P.b + ' ÷ ' + P.g + ' = ' + P.b / P.g + ' share no factor but 1 ✓',
            trap: { v: lesserCommon(P.g).concat([P.a * P.b, P.l]).filter(function (z) { return z !== P.g; }), say: 'That is a common factor or a multiple, but not the <b>greatest</b> common factor. Multiply <i>all</i> the shared primes.' } }
        ];
        return { q: 'Find the <b>greatest common factor</b> (GCF) of <b>' + P.a + '</b> and <b>' + P.b + '</b>.', fig: vennFig(P.a, P.b), steps: steps,
          verify: function () { return euclid(P.a, P.b) === P.g && prod(V.M) === P.g; } };
      }
      P = pair(R, [2, 3, 4, 5], [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]], 30);
      var lm = mc('The smallest number that both ' + P.a + ' and ' + P.b + ' divide into', ['The greatest number that divides both', P.a + ' × ' + P.b + ', always'], R);
      var lh = mc('List multiples of ' + P.b + ' until you reach one that ' + P.a + ' also divides into', ['Multiply ' + P.a + ' × ' + P.b, 'List the factors of ' + P.b], R);
      steps = [
        { kind: 'decide', key: 'lcm-mean', type: 'mc', q: 'What does the LCM of ' + P.a + ' and ' + P.b + ' mean?', choices: lm.choices, ans: lm.ans,
          hint: 'M is for multiple: what you get when you count by a number.', why: 'LCM = least common <b>multiple</b>: the smallest number in both times tables.' },
        { kind: 'decide', key: 'lcm-how', type: 'mc', q: 'How can you find it?', choices: lh.choices, ans: lh.ans,
          hint: 'Count by the bigger number and check each one. Try the lists.', why: 'Count by ' + P.b + ': ' + [1, 2, 3, 4].map(function (k) { return P.b * k; }).join(', ') + ', … and stop at the first one ' + P.a + ' divides into.' },
        { kind: 'do', type: 'num', q: 'Counting by ' + P.b + ', how many steps until you reach a multiple of ' + P.a + '? (' + P.b + ' × ? )', ans: [P.l / P.b],
          hint: 'Is ' + P.b + ' a multiple of ' + P.a + '? Is ' + 2 * P.b + '?', why: en.eq(P.b + ' × ' + P.l / P.b + ' = ' + P.l) + P.l + ' ÷ ' + P.a + ' = ' + P.l / P.a + ', so ' + P.a + ' divides it.' },
        { kind: 'do', type: 'num', final: 1, lab: 'LCM =', q: 'So the LCM of ' + P.a + ' and ' + P.b + ' = ?', ans: [P.l],
          hint: 'The first number in both lists.', why: en.eq('LCM = ' + P.l) + P.l + ' is in both lists: ' + P.a + ' × ' + P.l / P.a + ' and ' + P.b + ' × ' + P.l / P.b + '.',
          trap: { v: [P.a * P.b, P.g].filter(function (z) { return z !== P.l; }), say: 'The product ' + P.a + ' × ' + P.b + ' = ' + P.a * P.b + ' is a common multiple, but not always the <b>least</b> one (and a number that divides both is a factor, not a multiple).' } }
      ];
      return { q: 'Find the <b>least common multiple</b> (LCM) of <b>' + P.a + '</b> and <b>' + P.b + '</b>.', fig: { manip: { kind: 'mult', A: P.a, B: P.b, n: 8 } }, steps: steps,
        verify: function () { return P.l * euclid(P.a, P.b) === P.a * P.b && P.l % P.a === 0 && P.l % P.b === 0; } };
    }
    if (level === 2) {
      if (R.f() < 0.55) {   // GCF and LCM of a pair, from prime factors
        P = pair(R, [4, 6, 8, 9, 10, 12, 14, 15, 18], COP, 100); V = venn(P.a, P.b);
        var p1 = mc('Write each number as a product of primes', ['Multiply ' + P.a + ' × ' + P.b, 'Divide ' + P.b + ' by ' + P.a], R);
        var p2 = mc('The shared primes once, times everything left over on both sides', ['Every prime from both lists, repeats and all', 'Only the shared primes'], R);
        steps = [
          { kind: 'decide', key: 'pf-first', type: 'mc', q: 'What do you do first?', choices: p1.choices, ans: p1.ans,
            hint: 'Both GCF and LCM can be read off a Venn of prime factors.', why: en.eq(P.a + ' = ' + times(pf(P.a))) + en.eq(P.b + ' = ' + times(pf(P.b))) },
          { kind: 'do', type: 'num', final: 1, lab: 'GCF =', q: 'They share ' + times(V.M) + '. Multiply the shared primes: GCF = ?', ans: [P.g],
            hint: 'Multiply all the primes in the middle of the Venn.', why: en.eq('GCF = ' + (V.M.length > 1 ? times(V.M) + ' = ' : '') + P.g),
            trap: { v: lesserCommon(P.g).concat([P.a * P.b]).filter(function (z) { return z !== P.g; }), say: 'That divides both, but it is not the <b>greatest</b> common factor: use every shared prime.' } },
          { kind: 'decide', key: 'lcm-how2', type: 'mc', q: 'For the LCM, which primes do you multiply?', choices: p2.choices, ans: p2.ans,
            hint: 'The LCM needs every prime of ' + P.a + ' and every prime of ' + P.b + ', but shared ones only once.', why: 'LCM = the whole Venn: middle × left side × right side. Using every prime from both lists counts the shared ones twice (that gives ' + P.a + ' × ' + P.b + ').' },
          { kind: 'do', type: 'num', final: 1, lab: 'LCM =', q: 'LCM = ' + times(V.M) + ' × ' + times(V.L.concat(V.R)) + ' = ?', ans: [P.l],
            hint: 'Multiply the GCF, ' + P.g + ', by what is left on each side.', why: en.eq('LCM = ' + P.g + ' × ' + times(V.L.concat(V.R)) + ' = ' + P.l) + 'Check: ' + P.l + ' ÷ ' + P.a + ' = ' + P.l / P.a + ' and ' + P.l + ' ÷ ' + P.b + ' = ' + P.l / P.b + ' ✓',
            trap: { v: [P.a * P.b, P.g].filter(function (z) { return z !== P.l; }), say: P.a + ' × ' + P.b + ' = ' + P.a * P.b + ' is a common multiple, but the shared primes got counted twice. Use them once.' } }
        ];
        return { q: 'Find the <b>GCF</b> and the <b>LCM</b> of <b>' + P.a + '</b> and <b>' + P.b + '</b>.', fig: vennFig(P.a, P.b), steps: steps,
          verify: function () { return euclid(P.a, P.b) === P.g && P.g * P.l === P.a * P.b && prod(V.M.concat(V.L, V.R)) === P.l; } };
      }
      // factor a sum with the GCF
      P = pair(R, [3, 4, 5, 6, 7, 8, 9, 10, 12], [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [2, 7], [3, 7], [5, 6], [5, 7], [4, 9], [7, 8]], 99); V = venn(P.a, P.b);
      var x = P.a / P.g, y = P.b / P.g;
      var d1 = mc('The GCF of ' + P.a + ' and ' + P.b, [lesserCommon(P.g).length ? 'Any common factor, like ' + lesserCommon(P.g)[0] : 'The smaller number, ' + P.a, 'The LCM of ' + P.a + ' and ' + P.b], R);
      var d2 = mc('Divide each number by the GCF', ['Subtract the GCF from each number', 'Multiply each number by the GCF'], R);
      steps = [
        { kind: 'decide', key: 'dist-what', type: 'mc', q: 'To write ' + P.a + ' + ' + P.b + ' as a product, what do you take out?', choices: d1.choices, ans: d1.ans,
          hint: 'Take out the biggest number you can, so nothing is left to factor.', why: 'Take out the GCF, so the numbers left inside share no factor.' },
        { kind: 'do', type: 'num', final: 1, lab: 'GCF =', q: 'The GCF of ' + P.a + ' and ' + P.b + ' = ?', ans: [P.g],
          hint: P.a + ' = ' + times(pf(P.a)) + ', ' + P.b + ' = ' + times(pf(P.b)) + '. Multiply the primes they share.', why: en.eq('GCF = ' + (V.M.length > 1 ? times(V.M) + ' = ' : '') + P.g),
          trap: { v: lesserCommon(P.g).concat([P.l]).filter(function (z) { return z !== P.g; }), say: 'That divides both, but it is not the <b>greatest</b> common factor.' } },
        { kind: 'decide', key: 'dist-div', type: 'mc', q: 'How do you find the numbers inside the parentheses?', choices: d2.choices, ans: d2.ans,
          hint: P.g + ' times what makes ' + P.a + '?', why: 'Each number = GCF × something, so divide by the GCF.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Inside the parentheses, in order:', q: P.a + ' + ' + P.b + ' = ' + P.g + '( ? + ? ). Type the two numbers in order.', ans: [x, y],
          hint: P.a + ' ÷ ' + P.g + ', then ' + P.b + ' ÷ ' + P.g + '.', why: en.eq(P.a + ' + ' + P.b + ' = ' + P.g + ' × ' + x + ' + ' + P.g + ' × ' + y) + en.eq('= ' + P.g + '(' + x + ' + ' + y + ')') + 'Check: ' + P.g + ' × ' + (x + y) + ' = ' + (P.a + P.b) + ' ✓',
          trap: { v: [P.a - P.g], say: 'Divide by the GCF (don’t subtract it): ' + P.g + ' × ? = ' + P.a + '.' } }
      ];
      return { q: 'Use the GCF to write <b>' + P.a + ' + ' + P.b + '</b> as a product, like 24 + 36 = 12(2 + 3).', fig: vennFig(P.a, P.b), steps: steps,
        verify: function () { return euclid(P.a, P.b) === P.g && P.g * (x + y) === P.a + P.b && euclid(x, y) === 1; } };
    }
    // level 3: word problems: choose GCF or LCM
    var kind = R.pick(['kits', 'bus', 'packs']), G = mcGL(R, kind);
    if (kind === 'kits') {
      P = pair(R, [4, 6, 8, 9, 12], [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 7]], 90); V = venn(P.a, P.b);
      var things = R.pick([['pencils', 'erasers'], ['markers', 'notebooks'], ['apples', 'granola bars'], ['red beads', 'blue beads']]);
      steps = [
        { kind: 'decide', key: 'gl-which', type: 'mc', q: 'Identical kits, nothing left over, as many kits as possible. Which do you need?', choices: G.choices, ans: G.ans,
          hint: 'The number of kits must divide both ' + P.a + ' and ' + P.b + ' exactly.', why: 'Splitting both amounts into equal groups means a common <b>factor</b>; the most kits is the <b>greatest</b> one.' },
        { kind: 'do', type: 'num', final: 1, lab: 'Kits =', q: 'GCF of ' + P.a + ' and ' + P.b + ': ' + P.a + ' = ' + times(pf(P.a)) + ', ' + P.b + ' = ' + times(pf(P.b)) + '. Number of kits = ?', ans: [P.g],
          hint: 'Multiply the primes they share.', why: en.eq('GCF = ' + (V.M.length > 1 ? times(V.M) + ' = ' : '') + P.g) + P.g + ' kits.',
          trap: { v: [P.l].concat(lesserCommon(P.g)).filter(function (z) { return z !== P.g; }), say: 'Kits split the items, so you need a factor of both, and the greatest one. (A multiple would need more items than you have.)' } },
        { kind: 'do', type: 'num', final: 1, lab: things[0] + ' per kit =', q: 'How many ' + things[0] + ' go in each kit? ' + P.a + ' ÷ ' + P.g + ' = ?', ans: [P.a / P.g],
          hint: 'Share ' + P.a + ' ' + things[0] + ' among ' + P.g + ' kits.', why: en.eq(P.a + ' ÷ ' + P.g + ' = ' + P.a / P.g) + 'Each kit: ' + P.a / P.g + ' ' + things[0] + ' and ' + P.b / P.g + ' ' + things[1] + '.' }
      ];
      return { q: 'You have <b>' + P.a + ' ' + things[0] + '</b> and <b>' + P.b + ' ' + things[1] + '</b>. You pack them into identical kits with nothing left over. What is the greatest number of kits you can make, and how many ' + things[0] + ' are in each?',
        fig: vennFig(P.a, P.b), steps: steps, verify: function () { return euclid(P.a, P.b) === P.g && P.a % P.g === 0 && P.b % P.g === 0; } };
    }
    P = pair(R, [2, 3, 4, 5, 6], [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6]], kind === 'bus' ? 40 : 24); V = venn(P.a, P.b);
    var bus = kind === 'bus', last = bus
      ? { lab: 'Minutes =', q: 'Bus A leaves every <b>' + P.a + ' minutes</b> and Bus B every <b>' + P.b + ' minutes</b>. Both leave the station at 8:00. How many minutes until they next leave together?', unit: 'min' }
      : { lab: 'Packs of buns =', q: 'Hot dogs come in packs of <b>' + P.a + '</b> and buns in packs of <b>' + P.b + '</b>. You want the same number of hot dogs and buns, as few as possible. What is that number, and how many packs of buns do you buy?' };
    steps = [
      { kind: 'decide', key: 'gl-which', type: 'mc', q: bus ? 'Each bus repeats its schedule. Which do you need?' : 'You can only buy whole packs. Which do you need?', choices: G.choices, ans: G.ans,
        hint: bus ? 'The times when Bus A leaves are multiples of ' + P.a + '.' : 'The number of hot dogs you can buy is a multiple of ' + P.a + '.', why: 'The answer must be in both lists of <b>multiples</b>, and as small as possible: the <b>least</b> common multiple.' },
      { kind: 'do', type: 'num', q: 'Count by ' + P.b + ': ' + P.b + ', ' + 2 * P.b + ', ' + 3 * P.b + ', … Which multiple of ' + P.b + ' is the first one ' + P.a + ' also divides into? (' + P.b + ' × ?)', ans: [P.l / P.b],
        hint: 'Check each one: does ' + P.a + ' divide it with nothing left over?', why: en.eq(P.b + ' × ' + P.l / P.b + ' = ' + P.l) + P.l + ' ÷ ' + P.a + ' = ' + P.l / P.a + ' exactly.' },
      { kind: 'do', type: 'num', final: 1, lab: bus ? 'Minutes =' : 'Number =', unit: bus ? 'min' : '', q: 'LCM of ' + P.a + ' and ' + P.b + ' = ?', ans: [P.l],
        hint: 'Count by ' + P.b + ' until you reach a multiple of ' + P.a + '.', why: en.eq('LCM = ' + P.g + ' × ' + times(V.L.concat(V.R)) + ' = ' + P.l) + (bus ? 'They next leave together after ' + P.l + ' minutes.' : P.l + ' hot dogs and ' + P.l + ' buns.'),
        trap: { v: [P.a * P.b, P.g].filter(function (z) { return z !== P.l; }), say: P.a * P.b + ' (the product) works, but it is not the <b>least</b>. And ' + P.g + ' is a factor, which is too small to be in both lists.' } }
    ];
    if (!bus) steps.push({ kind: 'do', type: 'num', final: 1, lab: 'Packs of buns =', q: 'Packs of buns: ' + P.l + ' ÷ ' + P.b + ' = ?', ans: [P.l / P.b],
      hint: 'Each pack has ' + P.b + ' buns.', why: en.eq(P.l + ' ÷ ' + P.b + ' = ' + P.l / P.b) + 'And ' + P.l / P.a + ' packs of hot dogs.' });
    return { q: last.q, fig: { manip: { kind: 'mult', A: P.a, B: P.b, n: 8 } }, steps: steps,
      verify: function () { return P.l * euclid(P.a, P.b) === P.a * P.b && P.l % P.a === 0 && P.l % P.b === 0; } };
  }
  function mcGL(R, kind) {
    var g = 'GCF: the greatest number that divides both', l = 'LCM: the smallest number both divide into', p = 'Multiply the two numbers';
    return kind === 'kits' ? mc(g, [l, p], R) : mc(l, [g, p], R);
  }

  var V3660 = venn(36, 60);
  SK[ID] = {
    id: ID, area: 'NS', name: 'GCF and LCM', full: 'Greatest common factor and least common multiple',
    manip: manip, gen: gen,
    hook: {
      q: 'Hot dogs come in packs of <b>8</b> and buns in packs of <b>12</b>. What is the fewest hot dogs you can buy so that every hot dog gets a bun, with no buns left over?',
      choices: ['24', '96', '4'], ans: 0,
      after: '24: three packs of hot dogs and two packs of buns. 96 works too, but it is not the fewest. 24 is the <b>least common multiple</b> of 8 and 12. Today: the GCF and the LCM, and when to use each.'
    },
    notes: [
      { text: 'Every whole number greater than 1 is a product of <b>primes</b> (numbers whose only factors are 1 and themselves).',
        blank: { type: 'type', text: '12 = 2 × 2 × {{0}}', ans: [3], no: '2 × 2 = 4, and 4 × 3 = 12.' }, keep: 'Prime factorisation: 12 = 2 × 2 × {{0}}.' },
      { text: '36 = 2 × 2 × 3 × 3 and 60 = 2 × 2 × 3 × 5. Drag the primes: the ones they share go in the middle (once per pair), the rest on their own side.',
        manip: { kind: 'venn', A: 36, B: 60, chips: V3660.chips, drag: true },
        blank: { type: 'manip', ans: 'Venn', check: function (s) { return !s.tray.length && sameMultiset(s.M, V3660.M) && sameMultiset(s.L, V3660.L) && sameMultiset(s.R, V3660.R); },
          fill: function (m) { m.set({ L: V3660.L, M: V3660.M, R: V3660.R }); }, no: 'Both have 2, 2 and 3: those go in the middle. The extra 3 is only in 36; the 5 is only in 60.' },
        keep: 'Venn of primes: shared primes in the middle, the rest on each side.' },
      { text: 'The <b>GCF</b> (greatest common factor) is the product of the middle.',
        manip: { kind: 'venn', A: 36, B: 60, chips: V3660.chips, at: [1, 1, 1, 0, 2] },
        blank: { type: 'type', text: 'GCF = 2 × 2 × 3 = {{0}}', ans: [12], no: '2 × 2 = 4 and 4 × 3 = 12.' }, keep: 'GCF of 36 and 60 = 2 × 2 × 3 = {{0}}' },
      { text: 'Spot the mistake. Ben says the GCF of 36 and 60 is 6, because 6 divides both. Is he right?',
        blank: { type: 'choose', choices: ['Yes', 'No: 6 is a common factor, but 12 is greater'], ans: 1, no: '12 also divides both, and 12 > 6.' },
        keep: 'Trap: a common factor is not always the <i>greatest</i> one.' },
      { text: 'The <b>LCM</b> (least common multiple) is the first number in both times tables. Press the button to highlight the common multiples of 8 and 12.',
        manip: { kind: 'mult', A: 8, B: 12, n: 8, hi: true },
        blank: { type: 'type', text: 'LCM of 8 and 12 = {{0}}', ans: [24], no: 'The first highlighted number is 24.' }, keep: 'LCM of 8 and 12 = {{0}} (the first number in both lists).' },
      { text: 'True or false? The LCM of 8 and 12 is 8 × 12 = 96.',
        blank: { type: 'choose', choices: ['True', 'False: 96 is a common multiple, but 24 is the least'], ans: 1, no: '24 comes first in both lists.' },
        keep: 'Trap: the product is a common multiple, but not always the <i>least</i>.' },
      { text: 'From the Venn, the LCM is everything in the diagram, each prime once: middle × left × right.',
        manip: { kind: 'venn', A: 36, B: 60, chips: V3660.chips, at: [1, 1, 1, 0, 2], prod: true },
        blank: { type: 'type', text: 'LCM of 36 and 60 = 12 × 3 × 5 = {{0}}', ans: [180], no: '12 × 3 = 36, and 36 × 5 = 180.' }, keep: 'LCM of 36 and 60 = 12 × 3 × 5 = {{0}}' },
      { text: 'The GCF factors a sum: 24 + 36 = 12 × 2 + 12 × 3. Write it with parentheses.',
        blank: { type: 'type', text: '24 + 36 = 12({{0}} + {{1}})', ans: [2, 3], no: '24 ÷ 12 = 2 and 36 ÷ 12 = 3.' }, keep: '24 + 36 = 12({{0}} + {{1}})' },
      { text: 'Buses leave every 12 and every 18 minutes. To find when they next leave together, which do you need?',
        blank: { type: 'choose', choices: ['GCF', 'LCM'], ans: 1, no: 'Bus times repeat: you need a number in both lists of multiples.' },
        keep: 'Sharing into equal groups → GCF. Repeating events that meet again → LCM.' }
    ],
    example: {
      q: 'Find the GCF and the LCM of <b>18</b> and <b>24</b>.',
      fig: { manip: { kind: 'venn', A: 18, B: 24, chips: venn(18, 24).chips, drag: true } },
      steps: [
        { type: 'mc', q: 'What do you do first?', choices: ['Write each as a product of primes', 'Multiply 18 × 24', 'List every factor up to 100'], ans: 0 },
        { type: 'num', q: '18 = 2 × 3 × 3 and 24 = 2 × 2 × 2 × 3. They share 2 and 3. GCF = 2 × 3 = ?', ans: [6] },
        { type: 'num', q: 'Left over: 3 on the 18 side, 2 × 2 on the 24 side. LCM = 6 × 3 × 4 = ?', ans: [72] },
        { type: 'mc', q: 'Is 18 × 24 = 432 the LCM?', choices: ['Yes', 'No: it is a common multiple, but not the least'], ans: 1 },
        { type: 'num', q: 'Check: 72 ÷ 18 = ?', ans: [4] }
      ],
      whys: [
        EQ('18 = 2 × 3 × 3') + EQ('24 = 2 × 2 × 2 × 3'),
        EQ('GCF = 2 × 3 = 6') + 'The shared primes, from the middle of the Venn.',
        EQ('LCM = 6 × 3 × 4 = 72') + 'Every prime in the Venn, once.',
        '432 counts the shared 2 and 3 twice. 72 is smaller and is still a multiple of both.',
        EQ('72 ÷ 18 = 4') + 'And 72 ÷ 24 = 3, so 72 is a multiple of both ✓'
      ]
    },
    summaryTitle: 'GCF and LCM'
  };
})();