/* Skill: Events: union, intersection and complement (sp-events).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a Venn diagram of a sample space that
   the student sorts outcomes into and shades, guided practice in decide / do steps, then On your own. Problems are
   generated fresh each time; every answer is computed and then checked a second way (by listing the whole sample space
   and counting the outcomes in each event) before it is used. */
(function () {
  'use strict';
  var ID = 'sp-events';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var Pr = function (x) { return v('P') + '(' + x + ')'; };
  var A = v('A'), B = v('B'), AuB = A + ' ∪ ' + B, AnB = A + ' ∩ ' + B, Ac = A + '′', Bc = B + '′';
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function low(n, d) { var g = gcd(n, d); return [n / g, d / g]; }
  function frl(n, d) { var r = low(n, d); return r[1] === 1 ? String(r[0]) : fr(r[0], r[1]); }
  function frs(n, d) { var r = low(n, d); return fr(n, d) + (r[1] !== d ? ' = ' + frl(n, d) : ''); }
  function askFmt(n, d) { var q = low(n, d)[1]; while (q % 2 === 0) q /= 2; while (q % 5 === 0) q /= 5; return q === 1 ? '(lowest terms or a decimal)' : '(type a fraction in lowest terms, like 3/8)'; }
  function d2(x) { return String(+x.toFixed(4)); }
  var uid = 0;

  var CSS = [
    '.sev-manip{margin:10px 0;max-width:600px}',
    '.sev-svg{width:100%;height:auto;display:block;background:var(--paper,#F7F3E3);border-radius:12px;-webkit-user-select:none;user-select:none}',
    '.sev-u{fill:none;stroke:#2A2638;stroke-width:2.5}',
    '.sev-c{fill:none;stroke:#2A2638;stroke-width:2.5}',
    '.sev-ca{fill:rgba(47,111,192,.07)}',
    '.sev-cb{fill:rgba(216,70,59,.07)}',
    '.sev-sh{fill:#FFC94A;opacity:.62}',
    '.sev-L{font:800 22px "STIX Two Text","Cambria Math","Times New Roman",serif;font-style:italic;fill:#2A2638;text-anchor:middle}',
    '.sev-S{font:800 18px "STIX Two Text","Cambria Math","Times New Roman",serif;font-style:italic;fill:#2A2638}',
    '.sev-n{font:700 15px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle;dominant-baseline:central}',
    '.sev-k{font:800 26px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle;dominant-baseline:central}',
    '.sev-k.q{fill:#B0362A}',
    '.sev-leg{font:600 13.5px var(--ui,system-ui,sans-serif);fill:#2A2638;text-anchor:middle}',
    '.sev-card{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:8px 0 0;font:600 15px var(--ui,system-ui,sans-serif)}',
    '.sev-chip{display:inline-block;background:#FFFFFF;border:2px solid #6B33B8;border-radius:10px;padding:4px 14px;color:#1B1A22;font-weight:800;font-size:18px;box-shadow:0 2px 0 #6B33B8}',
    '.sev-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
    '.sev-btns .btn[aria-pressed=true]{outline:2px solid var(--marquee,#FFC94A)}',
    '.sev-read{font-size:15px;margin-top:6px;min-height:1.3em;line-height:1.8}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  // events on the numbers 1 to N
  var RULES = {
    even: ['even', function (n) { return n % 2 === 0; }], odd: ['odd', function (n) { return n % 2 === 1; }],
    m3: ['a multiple of 3', function (n) { return n % 3 === 0; }], m4: ['a multiple of 4', function (n) { return n % 4 === 0; }],
    m5: ['a multiple of 5', function (n) { return n % 5 === 0; }], prime: ['prime', function (n) { return [2, 3, 5, 7, 11, 13, 17, 19].indexOf(n) >= 0; }],
    lt6: ['less than 6', function (n) { return n < 6; }], gt10: ['greater than 10', function (n) { return n > 10; }], sq: ['a perfect square', function (n) { return [1, 4, 9, 16].indexOf(n) >= 0; }]
  };
  function region(n, a, b) { var x = RULES[a][1](n), y = RULES[b][1](n); return x && y ? 'ab' : x ? 'a' : y ? 'b' : 'n'; }

  /* ---------------- the manipulative: a Venn diagram of a sample space ----------------
     cfg: { N (sample space 1 to N), a, b (rule codes), sort (start with every number unsorted and sort them one by one),
            shade (buttons to shade A ∪ B, A ∩ B, A′, B′), show (a region to shade from the start: 'u' | 'i' | 'ac' | 'bc'),
            counts: { a, ab, b, n } (counts or probabilities in each region instead of numbers; null leaves it empty),
            hide: [region keys shown as ?], aLab, bLab (legend text), still, noRead } */
  var GEO = { W: 560, H: 334, x0: 16, y0: 14, x1: 544, y1: 296, ax: 226, bx: 334, cy: 158, r: 106 };
  function inA(x, y) { return Math.hypot(x - GEO.ax, y - GEO.cy) <= GEO.r; }
  function inB(x, y) { return Math.hypot(x - GEO.bx, y - GEO.cy) <= GEO.r; }
  var SLOTS = (function () {   // places for numbers in each region, nearest the middle of the region first
    var out = { a: [], ab: [], b: [], n: [] }, m = 16, x, y, da, db;
    for (y = GEO.y0 + 22; y <= GEO.y1 - 16; y += 30) for (x = GEO.x0 + 24; x <= GEO.x1 - 20; x += 32) {
      da = Math.hypot(x - GEO.ax, y - GEO.cy); db = Math.hypot(x - GEO.bx, y - GEO.cy);
      if (Math.hypot(x - 104, y - 54) < 28 || Math.hypot(x - 456, y - 54) < 28 || (x < 70 && y < 50)) continue;   // keep clear of the A, B and S labels
      if (da <= GEO.r - m && db <= GEO.r - m) out.ab.push([x, y]);
      else if (da <= GEO.r - m && db >= GEO.r + m - 4) out.a.push([x, y]);
      else if (db <= GEO.r - m && da >= GEO.r + m - 4) out.b.push([x, y]);
      else if (da >= GEO.r + m && db >= GEO.r + m) out.n.push([x, y]);
    }
    var mid = { a: [168, 158], ab: [280, 158], b: [392, 158], n: [280, 600] };
    Object.keys(out).forEach(function (k) { out[k].sort(function (p, q) { return Math.hypot(p[0] - mid[k][0], p[1] - mid[k][1]) - Math.hypot(q[0] - mid[k][0], q[1] - mid[k][1]); }); });
    return out;
  })();
  var ANCH = { a: [166, 158], ab: [280, 158], b: [394, 158], n: [490, 268] };
  var SHN = { u: AuB + ' (' + A + ' or ' + B + ')', i: AnB + ' (' + A + ' and ' + B + ')', ac: Ac + ' (not ' + A + ')', bc: Bc + ' (not ' + B + ')' };
  var SHT = { u: 'A ∪ B', i: 'A ∩ B', ac: 'A′', bc: 'B′' };
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false, id = 'sev' + (++uid);
    var N = cfg.N || 12, ra = cfg.a || 'even', rb = cfg.b || 'm3', counts = cfg.counts || null, hide = cfg.hide || [];
    var sorting = !!cfg.sort && !still && !counts, st = { next: sorting ? 1 : N + 1, shade: still ? null : (cfg.show || null), miss: '' };
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    var node = h('div', 'sev-manip'), svg = sv('svg', { 'class': 'sev-svg', viewBox: '0 0 ' + GEO.W + ' ' + GEO.H, role: sorting ? 'group' : 'img' });
    node.appendChild(svg);
    var card = h('div', 'sev-card'), read = h('div', 'sev-read'); read.setAttribute('aria-live', 'polite');
    var aLab = cfg.aLab || ('even numbers'.indexOf(ra) === 0 ? 'even' : RULES[ra][0]), bLab = cfg.bLab || RULES[rb][0];
    function members(k) { var out = []; for (var n = 1; n <= N; n++) if (region(n, ra, rb) === k) out.push(n); return out; }
    function inShade(k, sh) { return sh === 'u' ? k !== 'n' : sh === 'i' ? k === 'ab' : sh === 'ac' ? (k === 'b' || k === 'n') : sh === 'bc' ? (k === 'a' || k === 'n') : false; }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var defs = sv('defs'), G = GEO;
      var cA = function (cls) { return sv('circle', { 'class': cls, cx: G.ax, cy: G.cy, r: G.r }); }, cB = function (cls) { return sv('circle', { 'class': cls, cx: G.bx, cy: G.cy, r: G.r }); };
      var clipB = sv('clipPath', { id: id + 'cb' }); clipB.appendChild(cB('')); defs.appendChild(clipB);
      ['A', 'B'].forEach(function (w) { var mk = sv('mask', { id: id + 'm' + w }); mk.appendChild(sv('rect', { x: 0, y: 0, width: G.W, height: G.H, fill: '#fff' })); var c = w === 'A' ? cA('') : cB(''); c.setAttribute('fill', '#000'); mk.appendChild(c); defs.appendChild(mk); });
      svg.appendChild(defs);
      svg.appendChild(sv('rect', { x: G.x0, y: G.y0, width: G.x1 - G.x0, height: G.y1 - G.y0, rx: 6, fill: '#FFFDF6' }));
      svg.appendChild(cA('sev-ca')); svg.appendChild(cB('sev-cb'));
      var sh = st.shade;
      if (sh === 'u') { svg.appendChild(cA('sev-sh')); var c2 = cB('sev-sh'); c2.setAttribute('mask', 'url(#' + id + 'mA)'); svg.appendChild(c2); }
      if (sh === 'i') { var c3 = cA('sev-sh'); c3.setAttribute('clip-path', 'url(#' + id + 'cb)'); svg.appendChild(c3); }
      if (sh === 'ac' || sh === 'bc') svg.appendChild(sv('rect', { 'class': 'sev-sh', x: G.x0, y: G.y0, width: G.x1 - G.x0, height: G.y1 - G.y0, rx: 6, mask: 'url(#' + id + 'm' + (sh === 'ac' ? 'A' : 'B') + ')' }));
      svg.appendChild(sv('rect', { 'class': 'sev-u', x: G.x0, y: G.y0, width: G.x1 - G.x0, height: G.y1 - G.y0, rx: 6 }));
      svg.appendChild(cA('sev-c')); svg.appendChild(cB('sev-c'));
      svg.appendChild(sv('text', { 'class': 'sev-L', x: 104, y: 62 }, 'A')); svg.appendChild(sv('text', { 'class': 'sev-L', x: 456, y: 62 }, 'B'));
      svg.appendChild(sv('text', { 'class': 'sev-S', x: 26, y: 38 }, 'S'));
      svg.appendChild(sv('text', { 'class': 'sev-leg', x: G.W / 2, y: G.H - 12 }, (counts ? '' : 'S = the numbers 1 to ' + N + '   ·   ') + 'A: ' + aLab + '   ·   B: ' + bLab));
      if (counts) ['a', 'ab', 'b', 'n'].forEach(function (k) {
        var val = counts[k], q = hide.indexOf(k) >= 0; if (val == null && !q) return;
        svg.appendChild(sv('text', { 'class': 'sev-k' + (q ? ' q' : ''), x: ANCH[k][0], y: ANCH[k][1] }, q ? '?' : String(val)));
      });
      else ['a', 'ab', 'b', 'n'].forEach(function (k) { members(k).filter(function (n) { return n < st.next; }).forEach(function (n, i) { var p = SLOTS[k][i] || ANCH[k]; svg.appendChild(sv('text', { 'class': 'sev-n', x: p[0], y: p[1] }, String(n))); }); });
      svg.setAttribute('aria-label', 'Venn diagram. Sample space S' + (counts ? '' : ', the numbers 1 to ' + N) + '. Circle A: ' + aLab + '. Circle B: ' + bLab + '.' + (counts ? ' ' + ['a', 'ab', 'b', 'n'].map(function (k) { return { a: 'only A', ab: 'A and B', b: 'only B', n: 'neither' }[k] + ': ' + (hide.indexOf(k) >= 0 ? 'unknown' : counts[k] == null ? 'blank' : counts[k]); }).join(', ') : ''));
      // the card to sort
      card.innerHTML = '';
      if (sorting && st.next <= N && !locked) { card.appendChild(h('span', '', 'Number ' + st.next + ' of ' + N + ':')); card.appendChild(h('span', 'sev-chip', String(st.next))); card.appendChild(h('span', '', 'Where does it go? Click its region, or use a button.')); }
      rbs.forEach(function (b) { b.hidden = !(sorting && st.next <= N) || locked; });
      sbs.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === st.shade ? 'true' : 'false'); });
      if (noRead) { read.innerHTML = ''; return; }
      var msg = '';
      if (sorting && st.next <= N) msg = st.miss || (st.next - 1) + ' of ' + N + ' sorted.';
      else if (sorting) msg = 'All ' + N + ' numbers sorted.';
      if (sh && !counts) { var c = 0; for (var n = 1; n <= N; n++) if (inShade(region(n, ra, rb), sh)) c++; msg += (msg ? ' ' : '') + 'Shaded: ' + SHN[sh] + ', <b>' + c + '</b> of ' + N + ' outcomes, so ' + Pr(SHT[sh].replace('A', A).replace('B', B)) + ' = ' + fr(c, N) + '.'; }
      else if (sh) msg = 'Shaded: ' + SHN[sh] + '.';
      read.innerHTML = msg;
    }
    function place(k) {
      if (locked || !sorting || st.next > N) return;
      var n = st.next, want = region(n, ra, rb);
      if (k === want) { st.next++; st.miss = ''; }
      else {
        var ia = RULES[ra][1](n), ib = RULES[rb][1](n);
        st.miss = 'Not there: ' + n + ' is ' + (ia ? '' : 'not ') + aLab + ' and ' + (ib ? '' : 'not ') + bLab + ', so it goes ' + { a: 'in A only', ab: 'in the overlap (both A and B)', b: 'in B only', n: 'outside both circles' }[want] + '.';
      }
      draw();
    }
    svg.addEventListener('click', function (e) {
      if (!sorting || locked) return;
      var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * GEO.W / r.width, y = (e.clientY - r.top) * GEO.H / r.height;
      if (x < GEO.x0 || x > GEO.x1 || y < GEO.y0 || y > GEO.y1) return;
      var a = inA(x, y), b = inB(x, y); place(a && b ? 'ab' : a ? 'a' : b ? 'b' : 'n');
    });
    node.appendChild(card);
    var btns = h('div', 'sev-btns'), rbs = [], sbs = [];
    if (sorting) [['a', 'In A only'], ['ab', 'In both (overlap)'], ['b', 'In B only'], ['n', 'In neither']].forEach(function (x) { var b = h('button', 'btn small', x[1]); b.type = 'button'; b.onclick = function () { place(x[0]); }; btns.appendChild(b); rbs.push(b); });
    if (cfg.shade && !still) [['u', 'Shade A ∪ B'], ['i', 'Shade A ∩ B'], ['ac', 'Shade A′'], ['bc', 'Shade B′'], [null, 'Clear']].forEach(function (x) { var b = h('button', 'btn small', x[1]); b.type = 'button'; b.dataset.k = x[0] || ''; b.onclick = function () { set({ shade: x[0] }); }; btns.appendChild(b); sbs.push(b); });
    if (btns.childNodes.length) node.appendChild(btns);
    node.appendChild(read);
    function set(o) { if (locked) return; if ('shade' in o) st.shade = o.shade; if (o.sortAll) { st.next = N + 1; st.miss = ''; } draw(); }
    draw();
    return { node: node, get: function () { return { placed: Math.min(N, st.next - 1), total: N, shade: st.shade }; }, set: set, lock: function () { locked = true; rbs.concat(sbs).forEach(function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): numbers 1 to N sorted in a Venn diagram: P(A ∩ B) and P(A′).
     level 2 (Developed): P(A), P(B) and P(A and B) given: P(A or B) and P(not A).
     level 3 (Deep, stretch): Venn diagram counts to probabilities: P(A ∪ B) and P(B′). */
  var PAIRS = [['even', 'm3'], ['even', 'm5'], ['odd', 'm3'], ['odd', 'prime'], ['even', 'prime'], ['m3', 'gt10'], ['even', 'gt10'], ['m4', 'm3'], ['prime', 'lt6'], ['odd', 'sq'], ['m3', 'lt6'], ['even', 'sq']];
  var CTX3 = [
    { who: 'students', a: 'play a sport', b: 'play an instrument', aL: 'plays a sport', bL: 'plays an instrument' },
    { who: 'families', a: 'have a dog', b: 'have a cat', aL: 'has a dog', bL: 'has a cat' },
    { who: 'students', a: 'like pizza', b: 'like tacos', aL: 'likes pizza', bL: 'likes tacos' },
    { who: 'students', a: 'walk to school', b: 'eat breakfast at school', aL: 'walks to school', bL: 'eats breakfast at school' }
  ];
  function gen(level, R) {
    var en = E(), tries = 0;
    if (level === 1) {
      var N, pr, cnt;
      do {
        N = R.pick([10, 12, 15, 20]); pr = R.pick(PAIRS); if (R.f() < 0.5) pr = [pr[1], pr[0]];
        cnt = { a: 0, ab: 0, b: 0, n: 0 }; for (var n = 1; n <= N; n++) cnt[region(n, pr[0], pr[1])]++; tries++;
      } while ((cnt.ab < 1 || cnt.a < 1 || cnt.b < 1 || cnt.n < 1 || cnt.a + cnt.b + cnt.ab === cnt.b + cnt.n || cnt.b + cnt.n === cnt.a + cnt.n || cnt.ab === cnt.b + cnt.n) && tries < 300);
      var aT = RULES[pr[0]][0], bT = RULES[pr[1]][0], nI = cnt.ab, nAc = cnt.b + cnt.n, nU = cnt.a + cnt.ab + cnt.b, nBc = cnt.a + cnt.n, nA = cnt.a + cnt.ab;
      return {
        q: 'A number from 1 to ' + N + ' is picked at random. Event ' + A + ': the number is ' + aT + '. Event ' + B + ': the number is ' + bT + '. Find ' + Pr(AnB) + ' and ' + Pr(Ac) + '.',
        fig: { manip: { N: N, a: pr[0], b: pr[1], noRead: true } },
        steps: [
          { kind: 'decide', key: 'and-means', type: 'mc', q: 'Where are the outcomes in ' + AnB + ' (' + A + ' and ' + B + ')?', choices: ['In the overlap of the two circles', 'Anywhere inside either circle', 'Outside both circles'], ans: 0,
            trap: [{ choice: 1, say: 'That is ' + AuB + ' (or). "And" needs both events at once.' }, { choice: 2, say: 'Outside both circles is neither ' + A + ' nor ' + B + '.' }],
            hint: '∩ means "and": the number must be in ' + A + ' and in ' + B + ' at the same time.', why: AnB + ' = outcomes in both events: the overlap.' },
          { kind: 'do', type: 'num', lab: 'In ' + AnB + ':', q: 'How many numbers are in the overlap?', ans: [nI], hint: 'Count only the numbers inside both circles.',
            trap: { v: [nU], say: 'That counts everything in either circle (or). Count only the overlap (and).' }, why: 'Numbers that are ' + aT + ' and ' + bT + ': ' + nI + '.' },
          { kind: 'do', type: 'num', final: 1, lab: Pr(AnB) + ' =', q: Pr(AnB) + ' = ' + fr(nI, N) + ' = ? ' + askFmt(nI, N), ans: [nI / N], show: frl(nI, N),
            trap: [{ v: [nU / N], say: 'That is ' + Pr(AuB) + ', "or". "And" is only the overlap.' }, { v: [nI], say: 'That is a count. Put it over all ' + N + ' outcomes.' }],
            hint: 'Overlap count over the whole sample space.', why: en.eq(Pr(AnB) + ' = ' + frs(nI, N)) },
          { kind: 'decide', key: 'comp-means', type: 'mc', q: 'Which outcomes are in ' + Ac + ' (not ' + A + ')?', choices: ['Everything outside circle ' + A + ': ' + B + ' only, and neither', 'Everything outside circle ' + B, 'Only the numbers outside both circles'], ans: 0,
            trap: [{ choice: 1, say: 'That is ' + Bc + '. The complement of ' + A + ' is everything not in ' + A + '.' }, { choice: 2, say: 'Numbers in ' + B + ' only are also not in ' + A + '. Count them too.' }],
            hint: 'Not ' + A + ' = the whole sample space, minus circle ' + A + '.', why: Ac + ' is everything in ' + v('S') + ' that is not in ' + A + '.' },
          { kind: 'do', type: 'num', lab: 'In ' + Ac + ':', q: 'How many numbers are not in ' + A + '? (Circle ' + A + ' holds ' + nA + '.)', ans: [nAc], hint: 'All ' + N + ' numbers, take away the ones in circle ' + A + '.',
            trap: [{ v: [cnt.n].filter(function (x) { return x !== nAc; }), say: 'Numbers in ' + B + ' only are also not in ' + A + '.' }, { v: [nBc].filter(function (x) { return x !== nAc; }), say: 'That counts not ' + B + '. You want not ' + A + '.' }], why: en.eq(N + ' − ' + nA + ' = ' + nAc) },
          { kind: 'do', type: 'num', final: 1, lab: Pr(Ac) + ' =', q: Pr(Ac) + ' = ' + fr(nAc, N) + ' = ? ' + askFmt(nAc, N), ans: [nAc / N], show: frl(nAc, N),
            trap: [{ v: [nBc / N], say: 'That is 1 − ' + Pr(B) + '. The complement of ' + A + ' uses ' + Pr(A) + '.' }, { v: [nA / N], say: 'That is ' + Pr(A) + ' itself. Not ' + A + ' is everything else.' }],
            hint: 'Or use 1 − ' + Pr(A) + '.', why: en.eq(Pr(Ac) + ' = ' + frs(nAc, N)) + 'Check: 1 − ' + fr(nA, N) + ' = ' + fr(nAc, N) + ' ✓' }
        ],
        verify: function () { var S = [], k; for (k = 1; k <= N; k++) S.push(k); var fa = RULES[pr[0]][1], fb = RULES[pr[1]][1]; return S.filter(function (x) { return fa(x) && fb(x); }).length === nI && S.filter(function (x) { return !fa(x); }).length === nAc && nI > 0 && nAc > 0 && nAc < N; }
      };
    }
    if (level === 2) {
      var a, b, c, U;   // in hundredths
      do { a = 5 * R.i(4, 14); b = 5 * R.i(4, 14); c = 5 * R.i(1, Math.min(a, b) / 5 - 1); U = a + b - c; tries++; }
      while ((U >= 100 || a === b || a + b === 100 || U === 100 - b || c === 100 - a || 100 - a === U || a + b > 100 && R.f() < 0.5) && tries < 400);
      if (tries >= 400) { a = 40; b = 50; c = 20; U = 70; }
      var pa = a / 100, pb = b / 100, pc = c / 100, pu = U / 100, pna = (100 - a) / 100;
      return {
        q: 'For two events, ' + Pr(A) + ' = ' + d2(pa) + ', ' + Pr(B) + ' = ' + d2(pb) + ' and ' + Pr(A + ' and ' + B) + ' = ' + d2(pc) + '. Find ' + Pr(A + ' or ' + B) + ' and ' + Pr('not ' + A) + '.',
        fig: { manip: { counts: { ab: d2(pc) }, aLab: Pr(A).replace(/<[^>]+>/g, '') + ' = ' + d2(pa), bLab: 'P(B) = ' + d2(pb) } },
        steps: [
          { kind: 'decide', key: 'or-how', type: 'mc', q: 'How do you find ' + Pr(A + ' or ' + B) + '?', choices: [Pr(A) + ' + ' + Pr(B) + ' − ' + Pr(A + ' and ' + B), Pr(A) + ' + ' + Pr(B), Pr(A) + ' × ' + Pr(B), Pr(A + ' and ' + B)], ans: 0,
            trap: [{ choice: 1, say: 'Adding counts the overlap (' + A + ' and ' + B + ') twice. Subtract it once.' }, { choice: 2, say: '"Or" is about adding the events, then removing the double count, not multiplying.' }, { choice: 3, say: 'That is "and". "Or" covers everything in either event.' }],
            hint: 'Picture the two circles. When you add them, which part is counted twice?', why: '<div class="eqbox">' + Pr(AuB) + ' = ' + Pr(A) + ' + ' + Pr(B) + ' − ' + Pr(AnB) + '</div>' },
          { kind: 'do', type: 'num', q: Pr(A) + ' + ' + Pr(B) + ' = ' + d2(pa) + ' + ' + d2(pb) + ' = ?', ans: [(a + b) / 100], hint: 'Add the two decimals.', why: en.eq(d2(pa) + ' + ' + d2(pb) + ' = ' + d2((a + b) / 100)) + (a + b > 100 ? 'More than 1, so the overlap must be taken away.' : 'This counts the overlap twice.') },
          { kind: 'do', type: 'num', final: 1, lab: Pr(A + ' or ' + B) + ' =', q: 'Subtract the overlap: ' + d2((a + b) / 100) + ' − ' + d2(pc) + ' = ?', ans: [pu],
            trap: [{ v: [(a + b) / 100], say: 'That still counts the overlap twice. Subtract ' + Pr(A + ' and ' + B) + ' once.' }, { v: [pc], say: 'That is ' + Pr(A + ' and ' + B) + '. "Or" is bigger.' }, { v: [(a + b + c) / 100], say: 'Subtract the overlap, don\'t add it.' }],
            hint: 'Take ' + Pr(A + ' and ' + B) + ' away once.', why: en.eq(Pr(AuB) + ' = ' + d2(pa) + ' + ' + d2(pb) + ' − ' + d2(pc) + ' = ' + d2(pu)) },
          { kind: 'decide', key: 'not-how', type: 'mc', q: 'How do you find ' + Pr('not ' + A) + '?', choices: ['1 − ' + Pr(A), '1 − ' + Pr(B), '1 − ' + Pr(A + ' and ' + B), Pr(B)], ans: 0,
            trap: [{ choice: 1, say: 'That is not ' + B + '. The complement of ' + A + ' takes ' + Pr(A) + ' from 1.' }, { choice: 2, say: 'Not ' + A + ' leaves out all of ' + A + ', not just the overlap.' }, { choice: 3, say: 'Not ' + A + ' includes outcomes in neither event as well as ' + B + '.' }],
            hint: 'Every outcome is either in ' + A + ' or not in ' + A + '.', why: Pr(A) + ' + ' + Pr('not ' + A) + ' = 1, so ' + Pr('not ' + A) + ' = 1 − ' + Pr(A) + '.' },
          { kind: 'do', type: 'num', final: 1, lab: Pr('not ' + A) + ' =', q: '1 − ' + d2(pa) + ' = ?', ans: [pna],
            trap: [{ v: [(100 - b) / 100], say: 'That is 1 − ' + Pr(B) + '. Use ' + Pr(A) + '.' }, { v: [pa], say: 'That is ' + Pr(A) + ' itself.' }, { v: [(100 - c) / 100], say: 'Take all of ' + Pr(A) + ' from 1, not just the overlap.' }],
            hint: 'Subtract ' + Pr(A) + ' from 1.', why: en.eq(Pr(Ac) + ' = 1 − ' + d2(pa) + ' = ' + d2(pna)) }
        ],
        verify: function () {   // a sample space of 100 equally likely outcomes with these shares, counted one by one
          var S = [], k; for (k = 0; k < 100; k++) S.push(k < c ? 'ab' : k < a ? 'a' : k < a + b - c ? 'b' : 'n');
          var cA = S.filter(function (x) { return x === 'a' || x === 'ab'; }).length, cB = S.filter(function (x) { return x === 'b' || x === 'ab'; }).length, cU = S.filter(function (x) { return x !== 'n'; }).length;
          return cA === a && cB === b && Math.abs(cU / 100 - pu) < 1e-9 && Math.abs((100 - cA) / 100 - pna) < 1e-9 && pu <= 1;
        }
      };
    }
    // level 3: Venn diagram counts to probabilities
    var cx = R.pick(CTX3), T, oa, ab, ob, nn;
    do { T = R.pick([20, 25, 30, 40, 50]); ab = R.i(2, Math.round(T * 0.25)); oa = R.i(2, Math.round(T * 0.35)); ob = R.i(2, Math.round(T * 0.35)); nn = T - oa - ab - ob; tries++; }
    while ((nn < 2 || oa === ob || oa === nn || ob === nn || ab === nn || oa + ab === ob + ab || oa + nn === ob + nn || low(oa + ab + ob, T)[1] === T && tries < 60) && tries < 400);
    if (nn < 2 || oa === ob) { T = 30; oa = 9; ab = 4; ob = 7; nn = 10; }
    var nU3 = oa + ab + ob, nBc3 = oa + nn, nAc3 = ob + nn;
    return {
      q: 'The Venn diagram shows ' + T + ' ' + cx.who + '. ' + A + ': ' + cx.aL + '. ' + B + ': ' + cx.bL + '. One is picked at random. Find ' + Pr(AuB) + ' and ' + Pr(Bc) + '.',
      fig: { manip: { counts: { a: oa, ab: ab, b: ob, n: nn }, aLab: cx.aL, bLab: cx.bL } },
      steps: [
        { kind: 'decide', key: 'total', type: 'mc', q: 'What goes on the bottom of each probability?', choices: ['All ' + T + ' ' + cx.who + ': every region, including outside the circles', 'Only the ' + cx.who + ' inside the circles', 'The number in the overlap'], ans: 0,
          trap: [{ choice: 1, say: 'The ' + nn + ' outside both circles are part of the sample space too.' }, { choice: 2, say: 'The overlap is one region. The whole is everyone surveyed.' }],
          hint: 'The sample space is everyone in the rectangle.', why: en.eq(oa + ' + ' + ab + ' + ' + ob + ' + ' + nn + ' = ' + T) },
        { kind: 'decide', key: 'union-count', type: 'mc', q: 'How many are in ' + AuB + '?', choices: ['Add the three regions inside the circles: ' + oa + ' + ' + ab + ' + ' + ob, 'Add circle ' + A + ' and circle ' + B + ': (' + oa + ' + ' + ab + ') + (' + ab + ' + ' + ob + ')', 'Just the overlap: ' + ab], ans: 0,
          trap: [{ choice: 1, say: 'That counts the ' + ab + ' in the overlap twice.' }, { choice: 2, say: 'The overlap is "and". "Or" is everything inside either circle.' }],
          hint: 'Each person should be counted once.', why: 'Count each region inside the circles once.' },
        { kind: 'do', type: 'num', lab: 'In ' + AuB + ':', q: oa + ' + ' + ab + ' + ' + ob + ' = ?', ans: [nU3], trap: { v: [nU3 + ab], say: 'The overlap is counted twice.' }, hint: 'Add the three numbers inside the circles.', why: en.eq(oa + ' + ' + ab + ' + ' + ob + ' = ' + nU3) },
        { kind: 'do', type: 'num', final: 1, lab: Pr(AuB) + ' =', q: Pr(AuB) + ' = ' + fr(nU3, T) + ' = ? ' + askFmt(nU3, T), ans: [nU3 / T], show: frl(nU3, T),
          trap: [{ v: [(nU3 + ab) / T], say: 'The overlap is counted twice: (' + oa + ' + ' + ab + ') + (' + ab + ' + ' + ob + ') is too many.' }, { v: [nU3 / (nU3)].filter(function () { return false; }), say: '' }, { v: [ab / T], say: 'That is ' + Pr(AnB) + ', "and".' }, { v: [nU3 / (T - nn)], say: 'Divide by all ' + T + ', including the ' + nn + ' outside the circles.' }],
          hint: 'Inside the circles, over everyone.', why: en.eq(Pr(AuB) + ' = ' + frs(nU3, T)) },
        { kind: 'decide', key: 'notB', type: 'mc', q: 'Which regions are in ' + Bc + ' (not ' + B + ')?', choices: [A + ' only, and outside both circles', 'Outside both circles only', B + ' only, and outside both circles'], ans: 0,
          trap: [{ choice: 1, say: A + ' only is also outside circle ' + B + '. Include it.' }, { choice: 2, say: 'That is not ' + A + '. You want everything outside circle ' + B + '.' }],
          hint: 'Cover circle ' + B + ' with your hand. What is left?', why: Bc + ' = everything outside circle ' + B + ': ' + oa + ' + ' + nn + ' = ' + nBc3 + '.' },
        { kind: 'do', type: 'num', final: 1, lab: Pr(Bc) + ' =', q: Pr(Bc) + ' = (' + oa + ' + ' + nn + ') over ' + T + ' = ? ' + askFmt(nBc3, T), ans: [nBc3 / T], show: frl(nBc3, T),
          trap: [{ v: [nAc3 / T], say: 'That is not ' + A + '. Use everything outside circle ' + B + '.' }, { v: [nn / T], say: A + ' only is also not in ' + B + '.' }, { v: [(ab + ob) / T], say: 'That is ' + Pr(B) + '. Not ' + B + ' is everything else.' }],
          hint: 'Or work out 1 − ' + Pr(B) + '.', why: en.eq(Pr(Bc) + ' = ' + frs(nBc3, T)) + 'Check: 1 − ' + fr(ab + ob, T) + ' = ' + fr(nBc3, T) + ' ✓' }
      ],
      verify: function () { var S = [], k; for (k = 0; k < oa; k++) S.push([1, 0]); for (k = 0; k < ab; k++) S.push([1, 1]); for (k = 0; k < ob; k++) S.push([0, 1]); for (k = 0; k < nn; k++) S.push([0, 0]);
        return S.length === T && S.filter(function (s) { return s[0] || s[1]; }).length === nU3 && S.filter(function (s) { return !s[1]; }).length === nBc3; }
    };
  }

  SK[ID] = {
    id: ID, area: 'SP', name: 'Events: and, or, not', full: 'Events: union, intersection and complement',
    manip: manip, gen: gen,
    hook: {
      q: 'In a club of 10 students, 6 play soccer and 5 play basketball. Can that be right?',
      choices: ['No: 6 + 5 = 11, more than 10 students', 'Yes: some students play both', 'Only if someone plays neither'], ans: 1,
      after: 'Yes: if 1 student plays both, 6 + 5 counts that student twice. Events can <b>overlap</b>. A Venn diagram shows the overlap, so you count each outcome once.'
    },
    notes: [
      { text: 'The <b>sample space</b> ' + v('S') + ' is every possible outcome: here the numbers 1 to 12. Event ' + A + ' is "even" and event ' + B + ' is "a multiple of 3"; sort each number into the Venn diagram.',
        manip: { N: 12, a: 'even', b: 'm3', sort: true },
        blank: { type: 'manip', check: function (s) { return s.placed >= s.total; }, ans: 'all 12 sorted', fill: function (m) { m.set({ sortAll: true }); }, no: 'Put each number where it belongs: in ' + A + ' only, in both, in ' + B + ' only, or outside both circles.' },
        keep: 'A Venn diagram sorts the sample space ' + v('S') + ': in ' + A + ' only, in both (the overlap), in ' + B + ' only, or in neither.' },
      { text: 'The overlap is ' + AnB + ', said "' + A + ' and ' + B + '": outcomes in both events at once. Here that is 6 and 12.',
        manip: { N: 12, a: 'even', b: 'm3', show: 'i', noRead: true },
        blank: { type: 'type', text: Pr(AnB) + ' = {{0}} out of 12', ans: [2], no: 'Only 6 and 12 are even and a multiple of 3.' },
        keep: AnB + ' (' + A + ' <b>and</b> ' + B + '): in both. ' + Pr(AnB) + ' = ' + fr(2, 12) + '.' },
      { text: AuB + ', said "' + A + ' or ' + B + '", is every outcome in ' + A + ', in ' + B + ', or in both. Press <b>Shade A ∪ B</b> and count the shaded numbers.',
        manip: { N: 12, a: 'even', b: 'm3', shade: true },
        blank: { type: 'type', text: Pr(AuB) + ' = {{0}} out of 12', ans: [8], no: 'Shaded: 2, 3, 4, 6, 8, 9, 10, 12. That is 8 numbers.' },
        keep: AuB + ' (' + A + ' <b>or</b> ' + B + '): in either one. ' + Pr(AuB) + ' = ' + fr(8, 12) + '.' },
      { text: 'Adding ' + Pr(A) + ' + ' + Pr(B) + ' counts the overlap twice, so take it away once.',
        blank: { type: 'type', text: fr(6, 12) + ' + ' + fr(4, 12) + ' − {{0}} out of 12 = ' + fr(8, 12), ans: [2], no: 'The overlap, 6 and 12, was counted in both ' + A + ' and ' + B + ': take away 2 twelfths.' },
        keep: '<div class="eqbox">' + Pr(AuB) + ' = ' + Pr(A) + ' + ' + Pr(B) + ' − ' + Pr(AnB) + '</div>' },
      { text: 'Zoe says ' + Pr(A + ' or ' + B) + ' = ' + fr(6, 12) + ' + ' + fr(4, 12) + ' = ' + fr(10, 12) + '. Spot the mistake.',
        blank: { type: 'choose', choices: ['No mistake: "or" means add', 'She counted 6 and 12 twice. Subtract the overlap: ' + fr(10, 12) + ' − ' + fr(2, 12) + ' = ' + fr(8, 12) + '.', 'She should multiply'], ans: 1, no: 'Look at the shaded diagram: only 8 numbers are in ' + AuB + '.' },
        keep: 'Trap: ' + Pr(A + ' or ' + B) + ' = ' + Pr(A) + ' + ' + Pr(B) + ' only when the events do not overlap.' },
      { text: 'The <b>complement</b> ' + Ac + ' ("not ' + A + '") is every outcome that is not in ' + A + '. Press <b>Shade A′</b> and count.',
        manip: { N: 12, a: 'even', b: 'm3', shade: true, show: 'ac' },
        blank: { type: 'type', text: Pr(Ac) + ' = {{0}} out of 12', ans: [6], no: 'The odd numbers: 1, 3, 5, 7, 9, 11.' },
        keep: Pr(Ac) + ' = 1 − ' + Pr(A) + ' = ' + fr(6, 12) + '. Not ' + A + ' includes ' + B + ' only and neither.' },
      { text: Pr(A) + ' = 0.4 and ' + Pr(B) + ' = 0.5. Ben says ' + Pr('not ' + A) + ' = 1 − 0.5 = 0.5. True or false?',
        blank: { type: 'choose', choices: ['True', 'False: not ' + A + ' uses ' + Pr(A) + ', so it is 1 − 0.4 = 0.6'], ans: 1, no: 'The complement of ' + A + ' takes ' + Pr(A) + ' from 1, not ' + Pr(B) + '.' },
        keep: 'Trap: ' + Pr('not ' + A) + ' = 1 − ' + Pr(A) + ', never 1 − ' + Pr(B) + '.' },
      { text: 'Without a diagram: ' + Pr(A) + ' = 0.4, ' + Pr(B) + ' = 0.5 and ' + Pr(A + ' and ' + B) + ' = 0.2. Use the "or" rule.',
        blank: { type: 'type', text: Pr(A + ' or ' + B) + ' = 0.4 + 0.5 − 0.2 = {{0}}', ans: [0.7], no: '0.4 + 0.5 = 0.9, then take away the overlap 0.2.' },
        keep: Pr(A + ' or ' + B) + ' = 0.4 + 0.5 − 0.2 = {{0}}. "And" is the overlap (0.2); "or" is bigger.' }
    ],
    example: {
      q: Pr(A) + ' = 0.6, ' + Pr(B) + ' = 0.3 and ' + Pr(A + ' and ' + B) + ' = 0.1. Find ' + Pr(A + ' or ' + B) + ' and ' + Pr('not ' + B) + '.',
      fig: { manip: { counts: { ab: '0.1' }, aLab: 'P(A) = 0.6', bLab: 'P(B) = 0.3' } },
      steps: [
        { type: 'mc', q: 'Which rule gives ' + Pr(A + ' or ' + B) + '?', choices: [Pr(A) + ' + ' + Pr(B) + ' − ' + Pr(A + ' and ' + B), Pr(A) + ' + ' + Pr(B), Pr(A) + ' × ' + Pr(B)], ans: 0 },
        { type: 'num', q: '0.6 + 0.3 = ?', ans: [0.9] },
        { type: 'num', q: '0.9 − 0.1 = ?', ans: [0.8] },
        { type: 'mc', q: 'How do you find ' + Pr('not ' + B) + '?', choices: ['1 − ' + Pr(B), '1 − ' + Pr(A), Pr(A)], ans: 0 },
        { type: 'num', q: '1 − 0.3 = ?', ans: [0.7] }
      ],
      whys: ['Adding counts the overlap twice, so subtract it once.', '', '', 'Not ' + B + ' is everything outside ' + B + ': 1 − ' + Pr(B) + '.', '']
    },
    summaryTitle: 'Events: and, or, not'
  };
  (function () { var eq = function (s) { return window.SFA_ENGINE ? window.SFA_ENGINE.eq(s) : '<div class="eqln">' + s + '</div>'; }, w = SK[ID].example.whys;
    w[1] = eq('0.6 + 0.3 = 0.9') + 'This counts the overlap twice.'; w[2] = eq(Pr(AuB) + ' = 0.9 − 0.1 = 0.8'); w[4] = eq(Pr(Bc) + ' = 1 − 0.3 = 0.7'); })();
})();
