/* Skill: Write and graph simple inequalities (oa-ineq-write).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a number-line manipulative (drag the
   boundary point, make it open or closed, choose the shading), guided practice in decide / do steps, then On your own.
   Problems are generated fresh each time; every answer is computed and then checked a second, independent way. */
(function () {
  'use strict';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var NEG = function (n) { return n < 0 ? '−' + Math.abs(n) : String(n); };
  var SYM = { ge: '≥', le: '≤', gt: '&gt;', lt: '&lt;' };
  var REL = ['ge', 'le', 'gt', 'lt'];
  var holds = function (rel, a, b) { return rel === 'ge' ? a >= b : rel === 'le' ? a <= b : rel === 'gt' ? a > b : a < b; };
  var ineq = function (x, rel, n) { return v(x) + ' ' + SYM[rel] + ' ' + NEG(n); };

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-oa-ineq-write')) return;
    var s = document.createElement('style'); s.id = 'sk-oa-ineq-write';
    s.textContent = '.iw-manip{margin:10px 0;max-width:580px;background:var(--paper,#F7F3E3);color:var(--paperink,#1B1A22);border-radius:12px;padding:8px 10px 10px}' +
      '.iw-svg{width:100%;height:auto;display:block;touch-action:none}' +
      '.iw-svg:focus{outline:3px solid #B88A1A;outline-offset:2px;border-radius:8px}' +
      '.iw-axis{stroke:#1B1A22;stroke-width:2.5}.iw-tick{stroke:#1B1A22;stroke-width:1.5}' +
      '.iw-tl{font:600 13px var(--mono,monospace);fill:#2A2638;text-anchor:middle}' +
      '.iw-ray{stroke:#1F5FA8;stroke-width:7;stroke-linecap:round}.iw-arrow{fill:#1F5FA8}' +
      '.iw-pt{stroke:#1F5FA8;stroke-width:3.5;cursor:ew-resize}.iw-pt.closed{fill:#1F5FA8}.iw-pt.open{fill:#F7F3E3}' +
      '.iw-hit{fill:transparent;cursor:pointer}' +
      '.iw-read{font-size:16px;margin-top:4px;min-height:1.3em}.iw-read b{color:#1F5FA8}' +
      '.iw-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}' +
      '.iw-btns .btn{background:#fff;color:#1B1A22;border-color:#B9B09A}.iw-btns .btn[aria-pressed=true]{background:#1F5FA8;color:#fff;border-color:#1F5FA8}' +
      '.iw-tip{font-size:13px;color:#5A5468;margin-top:4px}';
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: a number line ----------------
     cfg: { min, max, b (boundary, or null for no point yet), closed, dir ('left' | 'right' | null), x (variable letter),
            drag (interactive), still / noRead (On your own: no buttons, no readout) } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', W = 580, H = 92, PADX = 34, Y0 = 44;
    var min = cfg.min != null ? cfg.min : -8, max = cfg.max != null ? cfg.max : 8, x = cfg.x || 'x';
    var st = { b: cfg.b == null ? null : cfg.b, closed: !!cfg.closed, dir: cfg.dir || null }, locked = false;
    var live = cfg.drag && !cfg.still;
    var sc = (W - 2 * PADX) / (max - min), every = (max - min) > 16 ? 2 : 1;
    function X(n) { return PADX + (n - min) * sc; }
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = sv('svg', { 'class': 'iw-svg', viewBox: '0 0 ' + W + ' ' + H, role: live ? 'slider' : 'img' });
    if (live) { svg.setAttribute('tabindex', '0'); }
    var read = document.createElement('div'); read.className = 'iw-read'; read.setAttribute('aria-live', 'polite');
    function words() {
      if (st.b == null) return 'Tap the line (or press an arrow key) to place the boundary point.';
      var circ = st.closed ? 'closed circle' : 'open circle';
      if (!st.dir) return circ + ' at ' + NEG(st.b) + '. Now pick a shading direction.';
      var rel = st.dir === 'right' ? (st.closed ? 'ge' : 'gt') : (st.closed ? 'le' : 'lt');
      return '<b>' + ineq(x, rel, st.b) + '</b> · ' + circ + ' at ' + NEG(st.b) + ', shading ' + st.dir + ': ' + (st.closed ? NEG(st.b) + ' and every number ' : 'every number ') + (st.dir === 'right' ? 'greater' : 'less') + (st.closed ? '' : ' than ' + NEG(st.b));
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(sv('line', { 'class': 'iw-axis', x1: PADX - 22, y1: Y0, x2: W - PADX + 22, y2: Y0 }));
      svg.appendChild(sv('polygon', { 'class': 'iw-arrow', points: (W - PADX + 28) + ',' + Y0 + ' ' + (W - PADX + 16) + ',' + (Y0 - 7) + ' ' + (W - PADX + 16) + ',' + (Y0 + 7), style: 'fill:#1B1A22' }));
      svg.appendChild(sv('polygon', { 'class': 'iw-arrow', points: (PADX - 28) + ',' + Y0 + ' ' + (PADX - 16) + ',' + (Y0 - 7) + ' ' + (PADX - 16) + ',' + (Y0 + 7), style: 'fill:#1B1A22' }));
      for (var n = min; n <= max; n++) {
        svg.appendChild(sv('line', { 'class': 'iw-tick', x1: X(n), y1: Y0 - 7, x2: X(n), y2: Y0 + 7 }));
        if ((n - min) % every === 0) svg.appendChild(sv('text', { 'class': 'iw-tl', x: X(n), y: Y0 + 28 }, NEG(n)));
      }
      if (st.b != null && st.dir) {
        var end = st.dir === 'right' ? W - PADX + 14 : PADX - 14;
        svg.appendChild(sv('line', { 'class': 'iw-ray', x1: X(st.b), y1: Y0, x2: end, y2: Y0 }));
        var tip = st.dir === 'right' ? W - PADX + 28 : PADX - 28, back = st.dir === 'right' ? tip - 16 : tip + 16;
        svg.appendChild(sv('polygon', { 'class': 'iw-arrow', points: tip + ',' + Y0 + ' ' + back + ',' + (Y0 - 11) + ' ' + back + ',' + (Y0 + 11) }));
      }
      if (st.b != null) svg.appendChild(sv('circle', { 'class': 'iw-pt ' + (st.closed ? 'closed' : 'open'), cx: X(st.b), cy: Y0, r: 9 }));
      if (live && !locked) svg.appendChild(sv('rect', { 'class': 'iw-hit', x: 0, y: 0, width: W, height: H }));
      svg.setAttribute('aria-label', 'Number line from ' + NEG(min) + ' to ' + NEG(max) + (st.b == null ? ', no point placed' : ', ' + (st.closed ? 'closed' : 'open') + ' circle at ' + NEG(st.b) + (st.dir ? ', shaded ' + st.dir : '')) + (live ? '. Left and right arrows move the point, space toggles open or closed.' : ''));
      if (cfg.noRead || cfg.still) { read.innerHTML = ''; read.style.display = 'none'; } else read.innerHTML = words();
      if (bOpen) { bOpen.textContent = st.closed ? '● Closed circle' : '○ Open circle'; bL.setAttribute('aria-pressed', st.dir === 'left' ? 'true' : 'false'); bR.setAttribute('aria-pressed', st.dir === 'right' ? 'true' : 'false'); }
    }
    function set(o) { if (locked) return; if ('b' in o) st.b = o.b == null ? null : Math.max(min, Math.min(max, o.b)); if ('closed' in o) st.closed = !!o.closed; if ('dir' in o) st.dir = o.dir; draw(); }
    var dragging = false;
    function at(e) { var r = svg.getBoundingClientRect(); return Math.round(((e.clientX - r.left) * (W / r.width) - PADX) / sc) + min; }
    if (live) {
      svg.addEventListener('pointerdown', function (e) { if (locked) return; dragging = true; try { svg.setPointerCapture(e.pointerId); } catch (er) { } set({ b: at(e) }); e.preventDefault(); });
      svg.addEventListener('pointermove', function (e) { if (dragging) set({ b: at(e) }); });
      svg.addEventListener('pointerup', function () { dragging = false; });
      svg.addEventListener('keydown', function (e) {
        if (locked) return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); set({ b: st.b == null ? Math.round((min + max) / 2) : st.b + (e.key === 'ArrowRight' ? 1 : -1) }); }
        else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); set({ closed: !st.closed }); }
      });
    }
    var btns = document.createElement('div'), bOpen = null, bL = null, bR = null; btns.className = 'iw-btns';
    function btn(t, f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; b.onclick = function () { if (!locked) f(); }; btns.appendChild(b); return b; }
    if (live) {
      bOpen = btn('○ Open circle', function () { set({ closed: !st.closed }); });
      bL = btn('◀ Shade left', function () { set({ dir: 'left' }); });
      bR = btn('Shade right ▶', function () { set({ dir: 'right' }); });
    }
    var node = document.createElement('div'); node.className = 'iw-manip'; node.appendChild(svg); node.appendChild(read);
    if (live) { node.appendChild(btns); var tp = document.createElement('div'); tp.className = 'iw-tip'; tp.textContent = 'Drag along the line to move the point (or focus the line and use the arrow keys; space switches open/closed).'; node.appendChild(tp); }
    draw();
    return { node: node, get: function () { return { b: st.b, closed: st.closed, dir: st.dir }; }, set: set, lock: function () { locked = true; btns.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); draw(); } };
  }

  /* ---------------- problem helpers ---------------- */
  function shuffle(R, arr, right) {   // shuffle choices, keep track of the right one
    var idx = arr.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(R.f() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    return { choices: idx.map(function (k) { return arr[k]; }), ans: idx.indexOf(right) };
  }
  var MEAN = {
    ge: 'the boundary counts, and so does everything bigger', le: 'the boundary counts, and so does everything smaller',
    gt: 'only numbers bigger than the boundary (the boundary does not count)', lt: 'only numbers smaller than the boundary (the boundary does not count)'
  };
  var WRONGSAY = { ge: 'not &gt; (that leaves the number out) and not ≤ (wrong direction)', le: 'not &lt; (that leaves the number out) and not ≥ (wrong direction)', gt: 'not ≥ (that would let the number itself in)', lt: 'not ≤ (that would let the number itself in)' };
  // contexts: a sentence with a phrase slot, the variable, what it stands for, and which relations make sense
  var CTX = [
    { x: 'p', t: function (ph, n) { return 'The elevator can safely carry <b>' + ph + ' ' + n + '</b> people.'; }, what: 'the number of people', rel: ['le', 'lt'], lo: 8, hi: 20 },
    { x: 's', t: function (ph, n) { return 'To pass the test, you need a score of <b>' + ph + ' ' + n + '</b> points.'; }, what: 'your score', rel: ['ge', 'gt'], lo: 50, hi: 80 },
    { x: 'h', t: function (ph, n) { return 'To ride the roller coaster, you must be <b>' + ph + ' ' + n + '</b> inches tall.'; }, what: 'your height in inches', rel: ['ge', 'gt'], lo: 40, hi: 54 },
    { x: 'd', t: function (ph, n) { return 'You can spend <b>' + ph + ' $' + n + '</b> on a gift.'; }, what: 'the dollars you spend', rel: ['le', 'lt'], lo: 15, hi: 40 },
    { x: 'p', t: function (ph, n) { return 'The school trip runs only if <b>' + ph + ' ' + n + '</b> students sign up.'; }, what: 'the number of students', rel: ['ge', 'gt'], lo: 12, hi: 30 },
    { x: 'k', t: function (ph, n) { return 'A carry-on bag can weigh <b>' + ph + ' ' + n + '</b> kg.'; }, what: 'the bag’s mass in kg', rel: ['le', 'lt'], lo: 7, hi: 12 }
  ];
  var PH = { ge: ['at least', 'no less than'], le: ['at most', 'no more than'], gt: ['more than'], lt: ['less than', 'fewer than'] };
  PH.ltFor = function (c) { return c.x === 'p' || c.x === 's' ? ['fewer than'] : ['less than', 'under']; };
  // stretch contexts: the rule is wrapped in a verb, sometimes with a "not" (must not be below = at least)
  var CTX3 = [
    { x: 'h', s: 'A rider’s height', u: ' inches', lo: 40, hi: 54, what: 'the rider’s height in inches' },
    { x: 't', s: 'The freezer’s temperature', u: ' °F', lo: -6, hi: 5, what: 'the temperature in °F' },
    { x: 'w', s: 'A suitcase’s weight', u: ' lb', lo: 30, hi: 50, what: 'the weight in pounds' },
    { x: 'g', s: 'The number of guests', u: '', lo: 15, hi: 40, what: 'the number of guests' }
  ];
  var VERB = { ge: ['must not be below', 'must be no less than'], le: ['must not go above', 'must not exceed'], gt: ['must be above', 'must be greater than'], lt: ['must stay below', 'must be less than'] };

  function inequalityStep(R, x, rel, n, extra) {
    var opts = REL.map(function (r) { return ineq(x, r, n); }), sh = shuffle(R, opts, REL.indexOf(rel));
    return { kind: 'do', type: 'mc', final: 1, lab: 'Inequality', q: (extra || 'Which inequality matches?'), choices: sh.choices, ans: sh.ans,
      hint: 'Ask two things: does ' + NEG(n) + ' itself count? Are the solutions bigger or smaller?', why: eq(ineq(x, rel, n)) + 'This means ' + MEAN[rel] + '.' };
  }
  function symbolStep(R, ph, rel, key) {
    var labs = ['≥ (greater than or equal to)', '≤ (less than or equal to)', '&gt; (greater than)', '&lt; (less than)'], sh = shuffle(R, labs, REL.indexOf(rel));
    return { kind: 'decide', key: key || 'iw-symbol', type: 'mc', q: 'Which symbol matches “' + ph + '”?', choices: sh.choices, ans: sh.ans,
      hint: 'Does the number itself count (is it allowed)? Then ask: are the allowed values bigger or smaller?', why: '“' + ph + '” means ' + MEAN[rel] + ', so use ' + SYM[rel] + ', ' + WRONGSAY[rel] + '.' };
  }
  function circleStep(R, rel, n, final) {
    var closed = rel === 'ge' || rel === 'le';
    return { kind: final ? 'do' : 'decide', key: final ? undefined : 'iw-circle', final: final ? 1 : undefined, type: 'mc', lab: 'Circle',
      q: 'On a number line, what kind of circle goes at ' + NEG(n) + '?', choices: ['Closed (filled) circle: ' + NEG(n) + ' is a solution', 'Open (empty) circle: ' + NEG(n) + ' is not a solution'], ans: closed ? 0 : 1,
      hint: 'Is the boundary number itself allowed? ≤ and ≥ include it; &lt; and &gt; leave it out.', why: (closed ? 'Closed circle: ' + SYM[rel] + ' includes ' + NEG(n) + '.' : 'Open circle: ' + SYM[rel] + ' leaves ' + NEG(n) + ' out. A closed circle would wrongly include it.') };
  }
  function dirStep(rel, n) {
    var right = rel === 'ge' || rel === 'gt';
    return { kind: 'do', type: 'mc', final: 1, lab: 'Shading', q: 'Which way do you shade from ' + NEG(n) + '?', choices: ['To the right: greater numbers', 'To the left: smaller numbers'], ans: right ? 0 : 1,
      hint: 'Pick a number to the right of ' + NEG(n) + '. Is it allowed?', why: 'Shade ' + (right ? 'right' : 'left') + ': the solutions are the numbers ' + (right ? 'greater' : 'less') + ' than ' + NEG(n) + '.' };
  }
  function lineFig(n, x) { return { manip: { min: n - 8, max: n + 8, b: null, x: x, drag: true } }; }

  /* ---------------- the problems ----------------
     level 1 (Emerging): "x is at least 6" style, then the circle. level 2 (Developed): a context, the inequality, and
     whether a test value is a solution. level 3 (Deep, stretch): a context worded with a verb (must not be below ...):
     choose the circle, the shading and the inequality. */
  function gen(level, R) {
    if (level === 1) {
      var rel = R.pick(REL), n = R.i(-6, 9), ph = { ge: 'at least', le: 'at most', gt: 'greater than', lt: 'less than' }[rel], x = R.pick(['x', 'y', 'n']);
      return {
        q: 'Write an inequality for: <b>a number ' + v(x) + ' is ' + ph + ' ' + NEG(n) + '</b>. Then say what circle it gets on a number line.',
        fig: lineFig(n, x),
        steps: [
          symbolStep(R, ph, rel),
          inequalityStep(R, x, rel, n),
          circleStep(R, rel, n, true)
        ],
        verify: function () { return holds(rel, n, n) === (rel === 'ge' || rel === 'le') && holds(rel, n + 1, n) === (rel === 'ge' || rel === 'gt'); }
      };
    }
    if (level === 2) {
      var c = R.pick(CTX), r2 = R.pick(c.rel), n2 = R.i(c.lo, c.hi), p2 = R.pick(r2 === 'lt' ? PH.ltFor(c) : PH[r2]);
      var t = n2 + R.pick([-1, 0, 1]), sol = holds(r2, t, n2);
      return {
        q: c.t(p2, n2) + ' Let ' + v(c.x) + ' be ' + c.what + '. Write an inequality, then decide: is <b>' + t + '</b> a solution?',
        fig: lineFig(n2, c.x),
        steps: [
          symbolStep(R, p2, r2),
          { kind: 'do', type: 'num', q: 'What is the boundary number?', ans: [n2], hint: 'It is the number in the rule.', why: 'The boundary is ' + n2 + ': the edge between allowed and not allowed.' },
          inequalityStep(R, c.x, r2, n2),
          { kind: 'decide', key: 'iw-test', type: 'mc', q: 'How do you check whether ' + t + ' is a solution?', choices: ['Put ' + t + ' in for ' + v(c.x) + ' and see if the inequality is true', 'It can’t be: only ' + n2 + ' is a solution', 'See if ' + t + ' is close to ' + n2],
            ans: 0, hint: 'An inequality has many solutions. Test the number.', why: 'Substitute and check: a solution makes the inequality true.' },
          { kind: 'do', type: 'mc', final: 1, lab: 'Is ' + t + ' a solution?', q: 'Is ' + t + ' a solution?', choices: ['Yes: it makes the inequality true', 'No: it makes the inequality false'], ans: sol ? 0 : 1,
            hint: 'Write ' + t + ' ' + SYM[r2] + ' ' + n2 + '. Is that statement true?', why: eq(t + ' ' + SYM[r2] + ' ' + n2) + (sol ? 'True, so ' + t + ' is a solution.' : 'False, so ' + t + ' is not a solution.') + (t === n2 ? ' The boundary counts only with ≤ or ≥.' : '') }
        ],
        verify: function () { return sol === (r2 === 'ge' ? t - n2 >= 0 : r2 === 'le' ? n2 - t >= 0 : r2 === 'gt' ? t - n2 > 0 : n2 - t > 0) && c.rel.indexOf(r2) >= 0; }
      };
    }
    var c3 = R.pick(CTX3), r3 = R.pick(REL), n3 = R.i(c3.lo, c3.hi), vb = R.pick(VERB[r3]);
    var closed3 = r3 === 'ge' || r3 === 'le', right3 = r3 === 'ge' || r3 === 'gt';
    return {
      q: c3.s + ' <b>' + vb + ' ' + NEG(n3) + c3.u + '</b>. Let ' + v(c3.x) + ' be ' + c3.what + '. Write the inequality and describe its graph: the circle and the shading.',
      fig: lineFig(n3, c3.x),
      steps: [
        { kind: 'decide', key: 'iw-verb', type: 'mc', q: 'Is ' + NEG(n3) + ' itself allowed?', choices: ['Yes', 'No'], ans: closed3 ? 0 : 1,
          hint: 'Read the words carefully. “Not below” means it may equal the number.', why: '“' + vb + ' ' + NEG(n3) + '”: ' + NEG(n3) + (closed3 ? ' is allowed.' : ' is not allowed.') },
        circleStep(R, r3, n3, true),
        { kind: 'decide', key: 'iw-dir', type: 'mc', q: 'Are the allowed values greater or less than ' + NEG(n3) + '?', choices: ['Greater', 'Less'], ans: right3 ? 0 : 1,
          hint: 'Test a number a little bigger than ' + NEG(n3) + ' in the sentence. Is it allowed?', why: (right3 ? 'Greater' : 'Less') + ': “' + vb + '” allows values ' + (right3 ? 'above' : 'below') + ' ' + NEG(n3) + '.' },
        dirStep(r3, n3),
        inequalityStep(R, c3.x, r3, n3, 'Which inequality matches the rule?')
      ],
      verify: function () { return holds(r3, n3, n3) === closed3 && holds(r3, n3 + 0.5, n3) === right3 && holds(r3, n3 - 0.5, n3) === !right3; }
    };
  }

  // each "why" in one block, so the solution list (a flex row) keeps the working lines stacked, one equals sign per line
  function wrapWhys(g) { return function (level, R) { var p = g(level, R); if (p && p.steps) p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }

  SK['oa-ineq-write'] = {
    id: 'oa-ineq-write', area: 'OA', name: 'Write and graph inequalities', full: 'Write and graph simple inequalities',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'A sign says: <b>Riders must be at least 48 inches tall.</b> Mia is exactly 48 inches tall. Can she ride?',
      choices: ['Yes', 'No', 'You can’t tell'], ans: 0,
      after: 'Yes: “at least 48” includes 48 itself. An <b>inequality</b> says exactly which numbers are allowed, edge included or not. Here is how to write and graph one.'
    },
    notes: [
      { text: 'An <b>inequality</b> compares two amounts with &lt;, &gt;, ≤ or ≥. The open side of the symbol faces the bigger amount. Which says “' + v('x') + ' is greater than 3”?',
        blank: { type: 'choose', choices: [v('x') + ' &gt; 3', v('x') + ' &lt; 3', '3 &gt; ' + v('x')], ans: 0, no: 'Read it left to right: x, then “is greater than”, then 3.' },
        keep: 'Symbols: &gt; greater than, &lt; less than, ≥ greater than or equal to, ≤ less than or equal to.' },
      { text: '“At least 18” means 18 or more: 18 is allowed. Which symbol matches “at least”?',
        blank: { type: 'choose', choices: ['≥', '&gt;', '≤', '&lt;'], ans: 0, no: '18 itself counts (so the symbol has the equals bar), and the other values are bigger.' },
        keep: '“At least” / “no less than” → ≥. “At most” / “no more than” → ≤.' },
      { text: 'On a number line, a <b>closed</b> circle means the boundary counts; an <b>open</b> circle means it does not. Build ' + v('x') + ' ≥ 3: put the point on 3, make it closed, shade right.',
        manip: { min: -4, max: 8, b: null, drag: true },
        blank: { type: 'manip', check: function (s) { return s.b === 3 && s.closed && s.dir === 'right'; }, ans: 'closed at 3, shading right', fill: function (m) { m.set({ b: 3, closed: true, dir: 'right' }); }, no: 'The readout should say x ≥ 3: point on 3, ● closed, shade right.' },
        keep: 'Closed circle ● for ≤ and ≥ (the boundary counts). Open circle ○ for &lt; and &gt;.' },
      { text: 'Now build ' + v('x') + ' &lt; 2. Watch the readout as you change the circle and the shading.',
        manip: { min: -4, max: 8, b: 5, closed: true, dir: 'right', drag: true },
        blank: { type: 'manip', check: function (s) { return s.b === 2 && !s.closed && s.dir === 'left'; }, ans: 'open at 2, shading left', fill: function (m) { m.set({ b: 2, closed: false, dir: 'left' }); }, no: 'Less than 2: an open circle (2 is not allowed) and shading left.' },
        keep: 'Shade right for greater (&gt;, ≥), left for less (&lt;, ≤).' },
      { text: 'Jo says ' + v('x') + ' &gt; 4 has just one solution, 5. True or false?',
        blank: { type: 'choose', choices: ['True', 'False: 4.5, 6, 10 and 100 all work too'], ans: 1, no: 'The shading covers a whole ray of numbers, not one point.' },
        keep: 'Trap: an inequality has <i>many</i> solutions, every number in the shaded part.' },
      { text: 'Spot the mistake: Ana wrote “at most 12 people” as ' + v('p') + ' &lt; 12.',
        blank: { type: 'choose', choices: ['Use ≤: at most means 12 people is allowed', 'Nothing: it is right', 'Use >: at most means more'], ans: 0, no: 'Can exactly 12 people go? “At most 12” says yes.' },
        keep: 'Trap: “at most” and “at least” include the number, so they need ≤ or ≥, never &lt; or &gt;.' },
      { text: 'To test a number, substitute it. Is 17 a solution of ' + v('p') + ' ≥ 18?',
        blank: { type: 'choose', choices: ['Yes', 'No: 17 ≥ 18 is false'], ans: 1, no: 'Put 17 in: is 17 ≥ 18 true?' },
        keep: 'Test a value: substitute it. True → it is a solution. 17 ≥ 18 is false.' },
      { text: 'The boundary itself is a solution only with ≤ or ≥. For ' + v('p') + ' ≥ 18, the smallest whole number that works is…',
        blank: { type: 'type', text: 'smallest whole number: {{0}}', ans: [18], no: '18 ≥ 18 is true, because ≥ includes equal.' },
        keep: 'For ' + v('p') + ' ≥ 18 the smallest whole-number solution is {{0}}.' }
    ],
    example: {
      q: 'The club needs <b>more than 15</b> members to start. Let ' + v('m') + ' be the number of members. Write the inequality, and decide: is 15 a solution?',
      fig: { manip: { min: 7, max: 23, b: null, x: 'm' } },
      steps: [
        { type: 'mc', q: 'Which symbol matches “more than”?', choices: ['&gt;', '≥', '&lt;', '≤'], ans: 0 },
        { type: 'num', q: 'What is the boundary number?', ans: [15] },
        { type: 'mc', q: 'Which inequality?', choices: [v('m') + ' &gt; 15', v('m') + ' ≥ 15', v('m') + ' &lt; 15'], ans: 0 },
        { type: 'mc', q: 'Open or closed circle at 15?', choices: ['Open', 'Closed'], ans: 0 },
        { type: 'mc', q: 'Is 15 a solution?', choices: ['Yes', 'No'], ans: 1 }
      ],
      whys: ['“More than” leaves 15 itself out, so use &gt;.', 'The boundary is 15.', eq(v('m') + ' &gt; 15'), 'Open circle: 15 is not allowed.', eq('15 &gt; 15') + 'False, so 15 is not a solution. 16 members would be.']
    },
    summaryTitle: 'Writing and graphing inequalities'
  };
})();
