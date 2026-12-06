/* Shared kit for the g9-equations Practice to 100 skills (g23/practice/g9-equations/*.js): equation formatting, the
   lesson's misconception tags (so practice slips and lesson evidence speak the same language), tips, worked steps with
   a justification on every line (A.REI.1), the algebra-tile picture for questions, and the whiteboard sketches:
   justified lines with small tile pictures beside them (faded at higher scores), and a correct and an incorrect worked
   solution side by side (Booth et al., 2013). Exposed as window.G23Eq. Our own questions: no IXL or textbook wording.
   Levels follow the research: L1 (score 0-39) tiles shown, L2 (40-69) tiles on request, L3 (70-89) symbols only,
   L4 (90-100) negatives, fractions and harder forms. */
(function () {
  var M = '−';
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function nz(a, b, R) { var v; do { v = ri(a, b, R); } while (v === 0); return v; }
  // gen(R) -> question or null; tries until its key is not among the recent ones
  function fresh(gen, R, recent) { var q = null; for (var g = 0; g < 120; g++) { q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } for (g = 0; g < 50 && !q; g++) q = gen(R); return q; }
  function levelOf(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function sx(n) { return n < 0 ? M + Math.abs(n) : String(n); }
  function term(k) { return k === 1 ? 'x' : k === -1 ? M + 'x' : sx(k) + 'x'; }
  // ax + b written the usual way
  function side(a, b) {
    var s = a === 0 ? '' : term(a);
    if (b) s += s ? (b < 0 ? ' ' + M + ' ' : ' + ') + Math.abs(b) : sx(b);
    return s || '0';
  }
  function spoken(s) { return String(s).replace(/(\d)x/g, '$1 x').replace(/x\/(\d)/g, 'x over $1').replace(/(\d)\(/g, '$1 times (').replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ').replace(/÷/g, ' divided by ').replace(/ {2,}/g, ' ').trim(); }
  function ascii(s) { return String(s).replace(/−/g, '-'); }
  function is(e, v) { return isFinite(e) && Math.abs(e - v) < 1e-9; }

  /* ---------- the misconception a wrong value points to (the lesson's tags) ---------- */
  // ax + b = cx + d
  function detLin(a, b, c, d, v) {
    var den = a - c, x0 = (d - b) / den;
    if (v === x0) return null;
    if (c !== 0) { if (a + c !== 0 && is((d - b) / (a + c), v)) return 'sign-drop-moving'; if (b && is((d + b) / den, v)) return 'sign-drop-moving'; }
    else { if (b && is((d + b) / a, v)) return 'same-op-not-inverse'; if (b && is(d / a, v)) return 'one-side-only'; }
    if (den < 0 && is(-x0, v)) return 'neg-coefficient';
    if (den !== 1 && den !== -1 && (is(d - b, v) || is((d - b) * den, v) || is(d - b - den, v))) return 'divide-wrong';
    if (Math.abs(v - x0) === 1) return 'slip';
    return 'calc-error';
  }
  // k(x + m) = n
  function detDist(k, m, n, v) {
    var x0 = n / k - m;
    if (v === x0) return null;
    if (is((n - m) / k, v)) return 'distribute-first-only';
    if (is(n / k + m, v)) return 'same-op-not-inverse';
    if (is(n - k * m, v) || is(n - m, v)) return 'divide-wrong';
    if (k < 0 && is(-x0, v)) return 'neg-coefficient';
    if (Math.abs(v - x0) === 1) return 'slip';
    return 'calc-error';
  }
  var TIP = {
    'same-op-not-inverse': function () { return 'Undo each operation with its inverse: to undo + 5, subtract 5; to undo − 5, add 5. Do it to both sides.'; },
    'one-side-only': function () { return 'You changed only one side. Whatever you add, subtract, multiply or divide, do it to both sides.'; },
    'sign-drop-moving': function (q) { return 'Do not move a term across and keep it. Subtract it from both sides' + (q && q.c ? ': ' + term(q.a) + ' − ' + term(q.c).replace(M, '(' + M) + (q.c < 0 ? ')' : '') + ' = ' + term(q.a - q.c) + '.' : '.'); },
    'neg-coefficient': function () { return 'The coefficient of x is negative. Divide by it, sign and all (or take the opposite of both sides at the end).'; },
    'divide-wrong': function () { return 'To undo multiplying x by a number, divide both sides by that number (and to undo dividing, multiply).'; },
    'distribute-first-only': function () { return 'The number outside the bracket multiplies every term inside: 3(x + 2) = 3x + 6, not 3x + 2.'; },
    'combine-unlike': function () { return 'Only like terms combine: x terms with x terms, numbers with numbers. 2x + 3 stays 2x + 3.'; },
    'equals-as-answer': function () { return '= means both sides have the same value. It does not mean "write the answer next".'; },
    'no-solution-as-zero': function () { return 'When the x terms cancel, x has not become 0. A false statement left (1 = 5) means no solution; a true one (6 = 6) means every number works.'; },
    'special-mixup': function () { return 'Look at what is left once the x terms cancel: a false statement means no solution, a true statement means every number is a solution.'; },
    'wrong-model': function () { return 'Match each number to its role: the fixed amount is added once, the rate is multiplied by the unknown.'; },
    'slip': function () { return 'Nearly. Check the arithmetic in your last step, then substitute your answer to check.'; },
    'calc-error': function () { return 'Write each step as a new equation, doing the same to both sides, then substitute your answer into the first line to check.'; }
  };
  function tip(tag, q) { return TIP[tag] ? TIP[tag](q) : ''; }

  /* ---------- worked steps with justifications ---------- */
  // lines [{ eq, why }] for ax + b = cx + d (after any first lines in pre), collecting x on the side with the larger coefficient
  function linLines(a, b, c, d) {
    var out = [], A = a, B = b, C = c, D = d, x0 = (d - b) / (a - c);
    function push(why) { out.push({ eq: side(A, B) + ' = ' + side(C, D), why: why }); }
    if (C !== 0 && A !== 0) {
      if (A > C) { push((C > 0 ? 'subtract ' + term(C) + ' from' : 'add ' + term(-C) + ' to') + ' both sides'); A -= C; C = 0; out[out.length - 1].eq = side(A, B) + ' = ' + side(C, D); }
      else { push((A > 0 ? 'subtract ' + term(A) + ' from' : 'add ' + term(-A) + ' to') + ' both sides'); C -= A; A = 0; out[out.length - 1].eq = side(A, B) + ' = ' + side(C, D); }
    }
    if (A !== 0 && B !== 0) { var w = (B > 0 ? 'subtract ' + B + ' from' : 'add ' + -B + ' to') + ' both sides'; D -= B; B = 0; push(w); }
    if (C !== 0 && D !== 0) { var w2 = (D > 0 ? 'subtract ' + D + ' from' : 'add ' + -D + ' to') + ' both sides'; B -= D; D = 0; push(w2); }
    var k = A || C;
    if (k !== 1) out.push({ eq: A ? 'x = ' + sx(x0) : sx(x0) + ' = x', why: k === -1 ? 'take the opposite of both sides' : 'divide both sides by ' + sx(k) });
    return out;
  }
  function checkLine(l, r, valL, valR, x0) { return 'Check x = ' + sx(x0) + ': ' + subst(l, x0) + ' = ' + sx(valL) + ' and ' + subst(r, x0) + ' = ' + sx(valR); }
  function subst(str, v) {
    var vs = v < 0 ? '(' + M + Math.abs(v) + ')' : String(v);
    return String(str).replace(/(\d+)x/g, function (_, c) { return c + (v < 0 ? vs : '(' + v + ')'); }).replace(/x\/(\d+)/g, function (_, k) { return vs + ' ÷ ' + k; }).replace(/x/g, v < 0 ? vs : String(v));
  }
  function stepsText(lines) { return lines.map(function (l) { return l.eq + (l.why ? '   (' + l.why + ')' : ''); }); }

  /* ---------- the tile picture for a question ---------- */
  // level 1: shown; level 2: behind a "Show the tiles" button (shown at once on the worked-answer screen); 3+: none
  function tilesFig(L, R, level) {
    if (level > 2) return null;
    return { node: function () {
      var n = G23Tools.algtiles({ still: true, left: ascii(L), right: ascii(R) }).node;
      if (level === 1) return n;
      var box = document.createElement('div'); box.className = 'g9-tilebox';
      var b = document.createElement('button'); b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = 'Show the tiles';
      b.onclick = function () { b.remove(); box.appendChild(n); };
      box.appendChild(b);
      setTimeout(function () { var body = box.closest && box.closest('.pr-body'); if (body && body.querySelector('.pr-why') && b.parentNode && window.innerWidth >= 700) { b.remove(); box.appendChild(n); } }, 0);
      return box;
    } };
  }

  /* ---------- a "solve for x" question ---------- */
  // o: { key, kind, level, L, R (display), pre: [{ eq, why }] (first lines, e.g. distribute), det(v), tiles: [L, R] }
  function linQ(a, b, c, d, o) {
    o = o || {};
    var L = o.L || side(a, b), R = o.R || side(c, d), x0 = (d - b) / (a - c);
    var q = { key: o.key || L + '=' + R, kind: o.kind || 'solve', level: o.level || 1, a: a, b: b, c: c, d: d, ans: x0, L: L, R: R, eq: [L, '=', R],
      text: o.text || 'Solve for x.', say: o.say || 'Solve ' + spoken(L + ' = ' + R) + '.', places: ['t', 'o'], signed: true, tools: [] };
    q.check = function (v) { return v === x0; };
    q.detect = o.det || function (v) { return detLin(a, b, c, d, v); };
    q.tip = function (tag) { return tip(tag, q); };
    var lines = [{ eq: L + ' = ' + R, why: '' }].concat(o.pre || [], linLines(a, b, c, d));
    q.lines = lines;
    q.explain = { steps: stepsText(lines).concat([checkLine(L, R, o.valL != null ? o.valL : a * x0 + b, o.valR != null ? o.valR : c * x0 + d, x0)]) };
    var tl = o.tiles === false ? null : tilesFig(o.tiles ? o.tiles[0] : L, o.tiles ? o.tiles[1] : R, q.level);
    if (tl) q.fig = tl;
    return q;
  }
  // k(x + m) = n, distribute first in the worked steps
  function distQ(k, m, n, o) {
    o = o || {};
    var L = sx(k) + '(' + side(1, m) + ')';
    return linQ(k, k * m, 0, n, { key: L + '=' + n, kind: o.kind || 'dist', level: o.level, L: L, R: String(n), pre: [{ eq: side(k, k * m) + ' = ' + n, why: 'distribute: multiply each term in the bracket by ' + sx(k) }], det: function (v) { return detDist(k, m, n, v); }, valL: k * (n / k), tiles: k > 0 ? null : false });
  }

  /* ---------- whiteboard ---------- */
  function TX(x, y, txt, cls, anchor) { return { t: 'text', x: x, y: y, 'text-anchor': anchor || 'start', cls: cls || 'at-mid', txt: txt }; }
  // small tiles for ax + b (left) = cx + d (right), drawn from x0 at baseline y
  function tileInk(a, b, c, d, x0, y) {
    var ink = [], x = x0;
    function sideInk(A, B) {
      for (var i = 0; i < Math.abs(A); i++) { ink.push({ t: 'rect', x: x, y: y - 26, width: 10, height: 26, rx: 2, cls: A < 0 ? 'at-wbn' : 'at-wbx' }); x += 13; }
      var n = Math.abs(B), cols = Math.min(5, n), rows = Math.ceil(n / 5);
      for (var j = 0; j < n; j++) ink.push({ t: 'rect', x: x + (j % 5) * 12, y: y - 10 - Math.floor(j / 5) * 12 + (rows - 1) * 0, width: 10, height: 10, rx: 2, cls: B < 0 ? 'at-wbn' : 'at-wbu' });
      x += cols * 12 + (n ? 4 : 0);
      if (!A && !n) { ink.push(TX(x, y, '0', 'at-sm')); x += 16; }
    }
    sideInk(a, b); ink.push(TX(x + 4, y - 4, '=', 'at-sm')); x += 26; sideInk(c, d);
    return ink;
  }
  function parseSide(s) { var t = ascii(s).replace(/\s/g, ''), m = t.match(/^(-?\d*)x([+-]\d+)?$/); if (m) return [m[1] === '' ? 1 : m[1] === '-' ? -1 : +m[1], m[2] ? +m[2] : 0]; m = t.match(/^(-?\d+)$/); return m ? [0, +m[1]] : null; }
  var WHYQ = {
    'subtract': 'Why subtract it from both sides? To clear it from one side; doing it to both sides keeps them equal.',
    'add': 'Why add it to both sides? Adding the opposite makes zero pairs, and both sides stay equal.',
    'divide': 'Why divide both sides? To undo multiplying x; equal amounts split into equal groups stay equal.',
    'distribute': 'Why distribute? The number outside multiplies every term inside the bracket.',
    'combine': 'Why combine? Like terms can be added together; unlike terms cannot.',
    'take': 'Why take the opposite? If −x is 4, then x is −4.'
  };
  // a solved problem, line by line with a "why" prompt for each step, then a substitution check.
  // lines: [{ eq, why }]; tiles: draw small tiles beside each line when it can (the first examples); check: string
  function boardLines(title, lines, check, tiles, checkSay) {
    var steps = [], n = lines.length, gap = tiles ? 58 : 52, y0 = 44;
    if (n + 1 > 6) gap = Math.floor(280 / (n + 1));
    lines.forEach(function (l, i) {
      var y = y0 + i * gap, ink = [TX(30, y, l.eq, (l.eq.length > 30 ? 'at-sm' : 'at-mid') + (i === n - 1 ? ' good' : ''))]; // a long line (a word problem) is written smaller so it fits the board
      if (l.why) ink.push(TX(tiles ? 34 : 330, tiles ? y + 20 : y, l.why, 'at-why'));
      if (tiles) { var sides = l.eq.split(' = '), P = parseSide(sides[0]), Q = parseSide(sides[1]); if (P && Q && Math.abs(P[0]) + Math.abs(Q[0]) <= 10 && Math.abs(P[1]) <= 15 && Math.abs(Q[1]) <= 15) [].push.apply(ink, tileInk(P[0], P[1], Q[0], Q[1], 340, y + 6)); }
      var first = l.why.split(/[ :]/)[0], say = l.say ? l.say : i === 0 ? 'Let’s solve ' + l.eq + '.' : 'Next: ' + l.why + '. ' + (WHYQ[first] || '');
      steps.push({ say: say, ink: ink });
    });
    if (check) { var yc = Math.min(330, y0 + n * gap + (tiles ? 6 : 0)); steps.push({ say: checkSay || 'Always check: substitute into the first line. Both sides match, so it is right.', ink: [TX(30, yc, check + ' ✓', 'at-sm good')] }); }
    return { title: title, steps: steps };
  }
  // a correct and an incorrect worked solution side by side; bad: index of the wrong line; why: what went wrong
  function boardCompare(title, wrong, right, why, checks) {
    var steps = [], L = 20, Rx = 312, y0 = 46, gap = 44;
    steps.push({ say: wrong.name + ' and ' + right.name + ' both solved ' + wrong.lines[0] + '. They got different answers.', ink: [TX(L, y0, wrong.name, 'at-head'), TX(Rx, y0, right.name, 'at-head'), { t: 'line', x1: 300, y1: 24, x2: 300, y2: 330, cls: 'at-div' }] });
    steps.push({ say: 'Here is ' + wrong.name + '’s working.', ink: wrong.lines.map(function (l, i) { return TX(L, y0 + 40 + i * gap, l, 'at-sm'); }) });
    steps.push({ say: 'And here is ' + right.name + '’s working.', ink: right.lines.map(function (l, i) { return TX(Rx, y0 + 40 + i * gap, l, 'at-sm'); }) });
    var by = y0 + 40 + wrong.bad * gap;
    steps.push({ say: 'Substitute to see who is right. ' + checks[0] + ' ' + checks[1], ink: [TX(L, 300, checks[0], 'at-why at-bad'), TX(Rx, 300, checks[1], 'at-why')] });
    steps.push({ say: 'What did ' + wrong.name + ' do wrong, and why does it matter? ' + why, ink: [{ t: 'rect', x: L - 8, y: by - 28, width: 278, height: 38, rx: 10, cls: 'at-wbbad' }, TX(270, by, '✗', 'at-sm at-bad', 'end'), TX(Rx + 270, y0 + 40 + (right.lines.length - 1) * gap, '✓', 'at-sm good', 'end')] });
    return { title: title, steps: steps };
  }
  // a solve-for-x example on other numbers: tiles beside the lines at levels 1-2, symbols only after
  function boardLin(a, b, c, d, level, title) {
    var L = side(a, b), R = side(c, d), x0 = (d - b) / (a - c);
    var lines = [{ eq: L + ' = ' + R, why: '' }].concat(linLines(a, b, c, d));
    return boardLines(title || 'Solving step by step', lines, checkLine(L, R, a * x0 + b, c * x0 + d, x0), level <= 2);
  }

  /* ---------- number generators ---------- */
  // ax + b = cx + d with an integer solution; f(R) gives { a, b, c, x } and d is worked out
  function makeLin(a, b, c, x) { return { a: a, b: b, c: c, d: (a - c) * x + b }; }
  window.G23Eq = { M: M, ri: ri, pick: pick, shuffle: shuffle, nz: nz, fresh: fresh, levelOf: levelOf, sx: sx, term: term, side: side, spoken: spoken, ascii: ascii,
    detLin: detLin, detDist: detDist, tip: tip, TIP: TIP, linLines: linLines, checkLine: checkLine, subst: subst, stepsText: stepsText, tilesFig: tilesFig,
    linQ: linQ, distQ: distQ, TX: TX, tileInk: tileInk, boardLines: boardLines, boardCompare: boardCompare, boardLin: boardLin, makeLin: makeLin };
})();

/* ---------- the question makers and whiteboards for every skill (here, so the mixed review can interleave them) ---------- */
(function () {
  var K = window.G23Eq, ri = K.ri, pick = K.pick, nz = K.nz, sx = K.sx, side = K.side, term = K.term, M = K.M, linQ = K.linQ, TX = K.TX;
  var NAMES = ['Sam', 'Noor', 'Omar', 'Lina', 'Mei', 'Jonas', 'Rami', 'Ji-woo', 'Sofia', 'Faisal'];
  function small(a, b, c, d) { return Math.abs(a) + Math.abs(c) <= 8 && Math.abs(b) <= 12 && Math.abs(d) <= 12; }
  function noTiles(q) { delete q.fig; return q; }
  function choiceQ(q, opts, R, keepOrder) {
    var o = keepOrder ? opts : K.shuffle(opts, R);
    q.input = 'choice'; q.choices = o.map(function (x) { return x.t; }); q.ans = o.map(function (x) { return !!x.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return o[i] && !o[i].ok ? o[i].tag || 'calc-error' : null; };
    q.tip = function (tag) { return K.tip(tag, q); };
    q.places = null; q.signed = false;
    return q;
  }
  // x/k + b = d
  function fracQ(k, b, d, o) {
    o = o || {};
    var x0 = (d - b) * k, L = 'x/' + k + (b ? (b < 0 ? ' ' + M + ' ' + -b : ' + ' + b) : ''), R = sx(d);
    var q = { key: L + '=' + R, kind: o.kind || 'frac', level: o.level || 4, k: k, b: b, d: d, ans: x0, L: L, R: R, eq: [L, '=', R], text: 'Solve for x.', say: 'Solve ' + K.spoken(L + ' = ' + R) + '.', places: ['t', 'o'], signed: true, tools: [] };
    q.check = function (v) { return v === x0; };
    q.detect = function (v) { if (v === x0) return null; if (Math.abs((d - b) / k - v) < 1e-9) return 'divide-wrong'; if (b && v === (d + b) * k) return 'same-op-not-inverse'; if (b && v === d * k - b) return 'one-side-only'; if (Math.abs(v - x0) === 1) return 'slip'; return 'calc-error'; };
    q.tip = function (tag) { return K.tip(tag, q); };
    var lines = [{ eq: L + ' = ' + R, why: '' }];
    if (b) lines.push({ eq: 'x/' + k + ' = ' + sx(d - b), why: (b > 0 ? 'subtract ' + b + ' from' : 'add ' + -b + ' to') + ' both sides' });
    lines.push({ eq: 'x = ' + sx(x0), why: 'multiply both sides by ' + k });
    q.lines = lines;
    q.explain = { steps: K.stepsText(lines).concat(['Check x = ' + sx(x0) + ': ' + sx(x0) + ' ÷ ' + k + (b ? (b < 0 ? ' − ' + -b : ' + ' + b) : '') + ' = ' + sx(d)]) };
    return q;
  }
  K.fracQ = fracQ;

  /* ===== Is it true? (= means the same value; substitution) ===== */
  function genTrue(score, R) {
    var L = K.levelOf(score), form = L === 1 ? (R() < 0.5 ? 'box' : 'tf') : L === 2 ? (R() < 0.35 ? 'box' : 'sol') : (R() < 0.3 ? 'sol' : 'which');
    if (form === 'box') {
      var op = R() < 0.5 ? '+' : '-', a = ri(6, 18, R), b = ri(2, 9, R); if (op === '-' && b >= a) b = a - 2;
      var lv = op === '+' ? a + b : a - b, c = ri(1, Math.max(1, lv - 1), R), ans = lv - c; if (ans < 1) return null;
      var A = a + ' ' + (op === '+' ? '+' : M) + ' ' + b;
      var q = { key: 'box:' + A + '=' + c, kind: 'true-box', level: L, ans: ans, lv: lv, c: c, eq: [A, '=', '□ + ' + c], text: 'What number goes in the box?', say: 'What number goes in the box? ' + K.spoken(A + ' = box + ' + c), places: ['t', 'o'], signed: false, tools: [] };
      q.check = function (v) { return v === ans; };
      q.detect = function (v) { return v === ans ? null : v === lv || v === lv + c ? 'equals-as-answer' : Math.abs(v - ans) === 1 ? 'slip' : 'calc-error'; };
      q.tip = function (tag) { return K.tip(tag, q); };
      q.explain = { steps: ['The left side, ' + A + ', is ' + lv + '.', '= means the right side has the same value: □ + ' + c + ' = ' + lv + '.', 'So □ = ' + ans + '.'] };
      return q;
    }
    if (form === 'tf') {
      var x = ri(4, 12, R), y = ri(3, 9, R), s = x + y, isTrue = R() < 0.5, right, rv;
      if (isTrue) { var u = ri(2, s - 2, R); if (u === x) u = Math.max(1, u - 1); right = u + ' + ' + (s - u); rv = s; if (u === x || s - u === y) return null; }
      else { var e = ri(2, 6, R); right = s + ' + ' + e; rv = s + e; }
      var lft = x + ' + ' + y, q2 = { key: 'tf:' + lft + '=' + right, kind: 'true-tf', level: L, eq: [lft, '=', right], text: 'Is this equation true or false?', say: 'Is ' + K.spoken(lft + ' = ' + right) + ' true or false?', tools: [], truth: isTrue };
      choiceQ(q2, [{ t: 'True', ok: isTrue, tag: 'equals-as-answer' }, { t: 'False', ok: !isTrue, tag: 'equals-as-answer' }], R, true);
      q2.explain = { steps: ['Left side: ' + lft + ' = ' + s + '.', 'Right side: ' + right + ' = ' + rv + '.', s === rv ? 'Both sides have the same value, so it is true.' : s + ' is not ' + rv + ', so it is false. = means the same value on both sides, not "the answer comes next".'] };
      return q2;
    }
    var neg4 = L === 4;
    var a1 = ri(2, 7, R), c1 = ri(1, a1 - 1, R), x1 = neg4 ? nz(-6, 9, R) : ri(1, 9, R), b1 = neg4 ? nz(-9, 9, R) : ri(-6, 9, R), d1 = (a1 - c1) * x1 + b1;
    var Ls = side(a1, b1), Rs = side(c1, d1);
    if (form === 'sol') {
      var good = R() < 0.5, v = good ? x1 : x1 + (R() < 0.5 ? 1 : -1), lv1 = a1 * v + b1, rv1 = c1 * v + d1;
      var q3 = { key: 'sol:' + Ls + '=' + Rs + ':' + v, kind: 'true-sol', level: L, a: a1, b: b1, c: c1, d: d1, v: v, eq: [Ls, '=', Rs], text: 'Is x = ' + sx(v) + ' a solution? Substitute to check.', say: 'Is x equals ' + K.spoken(sx(v)) + ' a solution of ' + K.spoken(Ls + ' = ' + Rs) + '?', tools: [] };
      choiceQ(q3, [{ t: 'Yes, it is a solution', ok: good, tag: 'calc-error' }, { t: 'No, it is not a solution', ok: !good, tag: 'calc-error' }], R, true);
      q3.explain = { steps: ['Left side with x = ' + sx(v) + ': ' + K.subst(Ls, v) + ' = ' + sx(lv1) + '.', 'Right side: ' + K.subst(Rs, v) + ' = ' + sx(rv1) + '.', lv1 === rv1 ? 'Same value, so x = ' + sx(v) + ' is a solution.' : sx(lv1) + ' is not ' + sx(rv1) + ', so it is not a solution.'] };
      return q3;
    }
    var w1 = (d1 - b1) / (a1 + c1), w2 = d1 - b1, opts = [{ t: 'x = ' + sx(x1), ok: true }], used = [x1];
    if (Number.isInteger(w1) && used.indexOf(w1) < 0) { opts.push({ t: 'x = ' + sx(w1), tag: 'sign-drop-moving' }); used.push(w1); }
    if (used.indexOf(w2) < 0) { opts.push({ t: 'x = ' + sx(w2), tag: 'divide-wrong' }); used.push(w2); }
    var w3 = -x1; if (opts.length < 3 && used.indexOf(w3) < 0) { opts.push({ t: 'x = ' + sx(w3), tag: 'calc-error' }); used.push(w3); }
    for (var e3 = 2; opts.length < 3; e3++) if (used.indexOf(x1 + e3) < 0) { opts.push({ t: 'x = ' + sx(x1 + e3), tag: 'calc-error' }); used.push(x1 + e3); }
    var q4 = { key: 'which:' + Ls + '=' + Rs, kind: 'true-which', level: L, a: a1, b: b1, c: c1, d: d1, eq: [Ls, '=', Rs], text: 'Which value of x makes this true?', say: 'Which value of x makes ' + K.spoken(Ls + ' = ' + Rs) + ' true?', tools: [] };
    choiceQ(q4, opts, R);
    q4.explain = { steps: ['Substitute x = ' + sx(x1) + ': ' + K.subst(Ls, x1) + ' = ' + sx(a1 * x1 + b1) + ' and ' + K.subst(Rs, x1) + ' = ' + sx(c1 * x1 + d1) + '.', 'Both sides match, so x = ' + sx(x1) + ' makes it true.'] };
    return q4;
  }
  function boardTrue(q, R) {
    if (q.kind === 'true-box' || q.kind === 'true-tf') {
      var a, b, c, lv, ans; do { a = ri(6, 14, R); b = ri(2, 9, R); lv = a + b; c = ri(1, lv - 2, R); ans = lv - c; } while (q.eq && (a + ' + ' + b) === q.eq[0]);
      return K.boardLines('What = means', [{ eq: a + ' + ' + b + ' = □ + ' + c, why: '', say: 'What number goes in the box? Remember: = means both sides have the same value.' }, { eq: a + ' + ' + b + ' = ' + lv, why: 'find the value of the left side' }, { eq: '□ + ' + c + ' = ' + lv, why: 'the right side must have the same value' }, { eq: '□ = ' + ans, why: 'not ' + lv + ': = is not "the answer next"' }], null, false);
    }
    var A, C, X, B, D; do { A = ri(2, 6, R); C = ri(1, A - 1, R); X = ri(1, 8, R); B = ri(-5, 9, R); D = (A - C) * X + B; } while (side(A, B) === q.eq[0]);
    var Ls = side(A, B), Rs = side(C, D);
    return K.boardLines('Checking a solution', [{ eq: Ls + ' = ' + Rs, why: '', say: 'Is x = ' + X + ' a solution of ' + Ls + ' = ' + Rs + '? Substitute and compare the two sides.' }, { eq: K.subst(Ls, X) + ' = ' + sx(A * X + B), why: 'substitute x = ' + X + ' into the left side' }, { eq: K.subst(Rs, X) + ' = ' + sx(C * X + D), why: 'substitute x = ' + X + ' into the right side' }, { eq: 'x = ' + X + ' is a solution', why: 'both sides have the same value' }], null, false);
  }

  /* ===== One-step equations ===== */
  function genOne(score, R) {
    var L = K.levelOf(score), forms = L === 1 ? ['add', 'sub'] : L === 2 ? ['add', 'sub', 'mul', 'div'] : L === 3 ? ['add', 'sub', 'mul', 'div'] : ['add', 'sub', 'mul', 'div', 'neg', 'neg'];
    var f = pick(forms, R), negOK = L >= 3, x = negOK && R() < 0.5 ? ri(-12, -1, R) : ri(1, 15, R), q;
    if (f === 'add') { var b = ri(2, 12, R); q = linQ(1, b, 0, x + b, { kind: 'one-add', level: L }); }
    else if (f === 'sub') { var b2 = ri(2, 12, R); q = linQ(1, -b2, 0, x - b2, { kind: 'one-sub', level: L }); }
    else if (f === 'mul') { var a = ri(2, 9, R); if (Math.abs(x) > 11) x = x > 0 ? ri(1, 11, R) : -ri(1, 11, R); q = linQ(a, 0, 0, a * x, { kind: 'one-mul', level: L }); }
    else if (f === 'neg') { var a2 = ri(2, 9, R); if (Math.abs(x) > 11) x = ri(-9, 9, R) || 3; q = linQ(-a2, 0, 0, -a2 * x, { kind: 'one-neg', level: L }); }
    else { var k = ri(2, 6, R), y = negOK && R() < 0.5 ? ri(-9, -1, R) : ri(1, 12, R); q = fracQ(k, 0, y, { kind: 'one-div', level: L }); }
    if (q.fig && !small(q.a || 0, q.b || 0, q.c || 0, q.d || 0)) noTiles(q);
    if (q.ans === 0 || Math.abs(q.ans) > 99) return null;
    return q;
  }
  function boardOne(q, R) {
    for (var g = 0; g < 40; g++) { var p = genOne(q.level === 1 ? 10 : q.level === 2 ? 50 : q.level === 3 ? 80 : 95, R); if (p && p.kind === q.kind && p.key !== q.key) break; }
    if (!p || p.kind !== q.kind || p.key === q.key) p = linQ(1, 7, 0, 12);
    return boardFor(p, 'One step: undo it on both sides');
  }
  function boardFor(p, title) {
    if (p.kind === 'one-div' || p.kind === 'frac') return K.boardLines(title, p.lines, 'Check x = ' + sx(p.ans) + ': ' + sx(p.ans) + ' ÷ ' + p.k + (p.b ? (p.b < 0 ? ' − ' + -p.b : ' + ' + p.b) : '') + ' = ' + sx(p.d), false);
    return K.boardLines(title, p.lines, p.explain.steps[p.explain.steps.length - 1], p.level <= 2 && small(p.a, p.b, p.c, p.d));
  }

  /* ===== Two-step equations ===== */
  function genTwo(score, R) {
    var L = K.levelOf(score), a, b, x, q;
    if (L === 4 && R() < 0.4) { var k = ri(2, 5, R), bb = nz(-8, 9, R), y = ri(-6, 9, R) || 2; return fracQ(k, bb, y + bb, { kind: 'two-frac', level: L }); }
    a = L === 1 ? ri(2, 5, R) : ri(2, 9, R); if (L === 4) a = -a;
    b = L === 1 ? ri(1, 9, R) : nz(-12, 12, R);
    x = L >= 3 ? nz(-9, 9, R) : ri(1, L === 1 ? 6 : 9, R);
    q = linQ(a, b, 0, a * x + b, { kind: a < 0 ? 'two-neg' : 'two', level: L });
    if (q.fig && !small(a, b, 0, a * x + b)) noTiles(q);
    return q;
  }
  function boardTwo(q, R) {
    var p; for (var g = 0; g < 40; g++) { p = genTwo(q.level === 1 ? 10 : q.level === 2 ? 50 : q.level === 3 ? 80 : 95, R); if (p && p.kind === q.kind && p.key !== q.key && (q.level > 1 || small(p.a, p.b, 0, p.d))) break; }
    return boardFor(p, 'Two steps: undo the last operation first');
  }

  /* ===== Combine like terms, then solve ===== */
  function termsStr(list) { return list.map(function (t, i) { var a = Math.abs(t.n), body = t.x ? (a === 1 ? 'x' : a + 'x') : String(a); return i === 0 ? (t.n < 0 ? M : '') + body : (t.n < 0 ? ' ' + M + ' ' : ' + ') + body; }).join(''); }
  function genLike(score, R) {
    var L = K.levelOf(score), p = ri(2, 7, R), qn = L === 1 ? ri(1, 4, R) : -ri(1, p - 1, R), b = ri(1, 9, R), e = L >= 3 && R() < 0.6 ? nz(-6, 6, R) : 0;
    if (L === 1 && p + qn > 7) p = 7 - qn;
    if (p + qn === 0) return null;
    var list = [{ x: 1, n: p }, { n: b }, { x: 1, n: qn }].concat(e ? [{ n: e }] : []), expr = termsStr(list), A = p + qn, B = b + e;
    if (A < 1) return null;
    if (L >= 2 && R() < 0.3) {
      var w = [{ t: side(A, B), ok: true }, { t: term(A + B), tag: 'combine-unlike' }, { t: side(p - qn, B), tag: 'calc-error' }], seen = {};
      w = w.filter(function (o) { if (seen[o.t]) return false; seen[o.t] = 1; return true; });
      if (w.length < 3) w.push({ t: side(A, b), tag: 'calc-error' });
      var qc = { key: 'simp:' + expr, kind: 'like-simplify', level: L, eq: [expr], text: 'Which is this written more simply?', say: 'Which is ' + K.spoken(expr) + ' written more simply?', tools: [], A: A, B: B, expr: expr };
      choiceQ(qc, w, R);
      qc.explain = { steps: ['x terms: ' + termsStr(list.filter(function (t) { return t.x; })) + ' = ' + term(A) + '.', 'Numbers: ' + termsStr(list.filter(function (t) { return !t.x; })) + ' = ' + sx(B) + '.', 'So ' + expr + ' = ' + side(A, B) + '. An x term and a number are unlike terms, so they stay apart.'] };
      return qc;
    }
    var x = L === 4 ? nz(-9, 9, R) : ri(1, 9, R), d = A * x + B;
    var q = linQ(A, B, 0, d, { kind: 'like', level: L, L: expr, R: sx(d), pre: [{ eq: side(A, B) + ' = ' + sx(d), why: 'combine like terms' }],
      det: function (v) { if (v === x) return null; if (p + qn + b + e !== 0 && Math.abs(d / (p + qn + b + e) - v) < 1e-9) return 'combine-unlike'; return K.detLin(A, B, 0, d, v); },
      tiles: small(Math.abs(p) + Math.abs(qn), Math.abs(b) + Math.abs(e), 0, d) ? [expr, sx(d)] : false, valL: d });
    if (q.fig && !small(Math.abs(p) + Math.abs(qn), Math.abs(b) + Math.abs(e), 0, d)) noTiles(q);
    return q;
  }
  function boardLike(q, R) {
    var p; for (var g = 0; g < 60; g++) { p = genLike(q.level >= 3 ? 75 : 45, R); if (p && p.kind === 'like' && p.key !== q.key) break; }
    if (!p || p.kind !== 'like') p = linQ(3, 3, 0, 18, { L: '5x + 3 − 2x', R: '18', pre: [{ eq: '3x + 3 = 18', why: 'combine like terms' }] });
    return K.boardLines('Combine like terms first', p.lines, p.explain.steps[p.explain.steps.length - 1], false);
  }

  /* ===== Distribute, then solve ===== */
  function genDist(score, R) {
    var L = K.levelOf(score), k = L === 1 ? ri(2, 4, R) : ri(2, 6, R), m = L === 1 ? ri(1, 6, R) : nz(-7, 7, R), x = L >= 3 ? nz(-8, 9, R) : ri(1, 8, R);
    if (L === 4 && R() < 0.5) {
      if (R() < 0.5) { k = -k; var q0 = K.distQ(k, m, k * (x + m), { kind: 'dist-neg', level: L }); return q0; }
      var c = ri(1, k - 1, R), e = (k - c) * x + k * m, Lb = k + '(' + side(1, m) + ')', Rb = side(c, e);
      if (e === 0) return null;
      return linQ(k, k * m, c, e, { kind: 'dist-both', level: L, L: Lb, R: Rb, pre: [{ eq: side(k, k * m) + ' = ' + Rb, why: 'distribute: multiply each term in the bracket by ' + k }],
        det: function (v) { if (v === x) return null; if (Math.abs((e - m) / (k - c) - v) < 1e-9) return 'distribute-first-only'; return K.detLin(k, k * m, c, e, v); }, valL: k * (x + m), tiles: false });
    }
    var n = k * (x + m); if (n === 0) return null;
    var q = K.distQ(k, m, n, { kind: 'dist', level: L });
    if (q.fig && !(Math.abs(n) <= 16 && k * Math.abs(m) <= 16)) noTiles(q);
    return q;
  }
  function boardDist(q, R) {
    var k, m, x, n; do { k = ri(2, 4, R); m = ri(1, 5, R); x = ri(1, 6, R); n = k * (x + m); } while (q.eq[0] === k + '(' + side(1, m) + ')' && q.eq[2] === String(n));
    var inner = side(1, m), L = k + '(' + inner + ')';
    if (R() < 0.5) return K.boardLines('Distribute first', [{ eq: L + ' = ' + n, why: '' }, { eq: side(k, k * m) + ' = ' + n, why: 'distribute: multiply each term by ' + k }, { eq: side(k, 0) + ' = ' + (n - k * m), why: 'subtract ' + k * m + ' from both sides' }, { eq: 'x = ' + x, why: 'divide both sides by ' + k }], 'Check x = ' + x + ': ' + k + '(' + x + ' + ' + m + ') = ' + n, q.level <= 2 && n <= 16);
    // two correct ways side by side (compare methods)
    var steps = [{ say: 'Two correct ways to solve ' + L + ' = ' + n + '.', ink: [TX(20, 46, 'Divide first', 'at-head'), TX(312, 46, 'Distribute first', 'at-head'), { t: 'line', x1: 300, y1: 24, x2: 300, y2: 330, cls: 'at-div' }, TX(20, 90, L + ' = ' + n, 'at-sm'), TX(312, 90, L + ' = ' + n, 'at-sm')] },
      { say: 'Divide both sides by ' + k + ': ' + inner + ' = ' + n / k + '. Then subtract ' + m + '.', ink: [TX(20, 134, inner + ' = ' + n / k, 'at-sm'), TX(20, 178, 'x = ' + x, 'at-sm good')] },
      { say: 'Or distribute: ' + side(k, k * m) + ' = ' + n + '. Subtract ' + k * m + ', then divide by ' + k + '.', ink: [TX(312, 134, side(k, k * m) + ' = ' + n, 'at-sm'), TX(312, 178, side(k, 0) + ' = ' + (n - k * m), 'at-sm'), TX(312, 222, 'x = ' + x, 'at-sm good')] },
      { say: 'Both give x = ' + x + '. Dividing first was shorter here because ' + n + ' splits into ' + k + ' equal groups. When it does not, distribute first.', ink: [TX(20, 290, 'Both: x = ' + x + '. Which is shorter here?', 'at-why')] }];
    return { title: 'Two ways to remove the brackets', steps: steps };
  }

  /* ===== Variables on both sides ===== */
  function genBoth(score, R) {
    var L = K.levelOf(score), a, c, b, x;
    if (L === 1) { a = ri(2, 6, R); c = ri(1, a - 1, R); b = ri(1, 9, R); x = ri(1, 6, R); }
    else if (L === 2) { a = ri(2, 8, R); c = ri(1, a - 1, R); b = nz(-9, 9, R); x = ri(1, 9, R); }
    else if (L === 3) { a = ri(1, 8, R); c = ri(1, 8, R); if (a === c) return null; b = nz(-9, 9, R); x = nz(-8, 9, R); }
    else { a = nz(-6, 8, R); c = nz(-6, 8, R); if (a === c || (a > 0 && c > 0)) return null; b = nz(-12, 12, R); x = nz(-9, 9, R); }
    var d = (a - c) * x + b, q = linQ(a, b, c, d, { kind: 'both', level: L });
    if (q.fig && !small(a, b, c, d)) noTiles(q);
    return q;
  }
  function signDropCompare(R) {
    var a, c, x, d, w; for (var g = 0; g < 200; g++) { a = ri(3, 9, R); c = ri(1, a - 1, R); x = ri(2, 9, R); d = (a - c) * x; w = d / (a + c); if (Number.isInteger(w) && w !== x) break; }
    if (!Number.isInteger(w) || w === x) { a = 5; c = 2; x = 7; d = 21; w = 3; }
    var n1 = pick(NAMES, R), n2 = pick(NAMES.filter(function (n) { return n !== n1; }), R), E = side(a, 0) + ' = ' + side(c, d);
    return K.boardCompare('Find the mistake', { name: n1, bad: 1, lines: [E, side(a + c, 0) + ' = ' + d, 'x = ' + w] }, { name: n2, lines: [E, side(a - c, 0) + ' = ' + d, 'x = ' + x] },
      n1 + ' moved ' + term(c) + ' across and kept it positive, so the equation changed. Subtract ' + term(c) + ' from both sides instead: ' + term(a - c) + ' = ' + d + '.',
      ['x = ' + w + ': ' + a * w + ' ≠ ' + (c * w + d) + ' ✗', 'x = ' + x + ': ' + a * x + ' = ' + (c * x + d) + ' ✓']);
  }
  function boardBoth(q, R) {
    if (q.level >= 3 && R() < 0.5) return signDropCompare(R);
    var p; for (var g = 0; g < 60; g++) { p = genBoth(q.level === 1 ? 10 : q.level === 2 ? 50 : q.level === 3 ? 80 : 95, R); if (p && p.key !== q.key && (q.level > 1 || small(p.a, p.b, p.c, p.d))) break; }
    return boardFor(p, 'x on both sides: subtract an x term from both sides');
  }

  /* ===== One, none or infinitely many ===== */
  function genSpecial(score, R) {
    var L = K.levelOf(score), kind = pick(['one', 'none', 'all'], R), Ls, Rs, lines, v = null, a = ri(2, 6, R);
    if (L === 1 || (L === 2 && R() < 0.4)) {
      var b = nz(-9, 9, R), d;
      if (kind === 'all') d = b; else if (kind === 'none') { d = nz(-9, 9, R); if (d === b) d = b + 3; } else { var c = ri(1, a - 1, R); v = nz(-6, 9, R); d = (a - c) * v + b; Ls = side(a, b); Rs = side(c, d); lines = [{ eq: Ls + ' = ' + Rs, why: '' }].concat(K.linLines(a, b, c, d)); }
      if (kind !== 'one') { Ls = side(a, b); Rs = kind === 'all' ? (b ? sx(b) + ' + ' + term(a) : term(a)) : side(a, d); lines = [{ eq: Ls + ' = ' + Rs, why: '' }, { eq: sx(b) + ' = ' + sx(d), why: 'subtract ' + term(a) + ' from both sides' }]; }
    } else {
      var k = ri(2, 5, R), m = nz(-6, 6, R), e;
      if (kind === 'one') { var c2 = ri(1, k - 1, R); v = nz(-6, 9, R); e = (k - c2) * v + k * m; Ls = k + '(' + side(1, m) + ')'; Rs = side(c2, e); lines = [{ eq: Ls + ' = ' + Rs, why: '' }, { eq: side(k, k * m) + ' = ' + Rs, why: 'distribute' }].concat(K.linLines(k, k * m, c2, e)); }
      else { e = kind === 'all' ? k * m : k * m + nz(-5, 5, R); Ls = k + '(' + side(1, m) + ')'; Rs = side(k, e); lines = [{ eq: Ls + ' = ' + Rs, why: '' }, { eq: side(k, k * m) + ' = ' + Rs, why: 'distribute' }, { eq: sx(k * m) + ' = ' + sx(e), why: 'subtract ' + term(k) + ' from both sides' }]; }
    }
    if (kind === 'one' && v === 0) return null;
    var last = lines[lines.length - 1].eq, opts;
    if (kind === 'one') opts = [{ t: 'x = ' + sx(v), ok: true }, { t: 'x = 0', tag: 'no-solution-as-zero' }, { t: 'No solution', tag: 'calc-error' }, { t: 'Every number is a solution', tag: 'calc-error' }];
    else opts = [{ t: 'No solution', ok: kind === 'none', tag: 'special-mixup' }, { t: 'Every number is a solution', ok: kind === 'all', tag: 'special-mixup' }, { t: 'x = 0', tag: 'no-solution-as-zero' }];
    var q = { key: 'sp:' + Ls + '=' + Rs, kind: 'special-' + kind, level: L, sol: kind, v: v, eq: [Ls, '=', Rs], text: 'How many solutions? Solve to find out.', say: 'Solve ' + K.spoken(Ls + ' = ' + Rs) + '. How many solutions are there?', tools: [], lines: lines };
    choiceQ(q, opts, R);
    q.explain = { steps: K.stepsText(lines).concat([kind === 'one' ? 'One solution: x = ' + sx(v) + '.' : kind === 'none' ? 'The x terms cancel and ' + last + ' is false for every x: no solution.' : 'The x terms cancel and ' + last + ' is true for every x: every number is a solution.']) };
    return q;
  }
  function boardSpecial(q, R) {
    var p; for (var g = 0; g < 60; g++) { p = genSpecial(q.level >= 3 ? 80 : 20, R); if (p && p.sol === q.sol && p.key !== q.key) break; }
    if (!p || p.sol !== q.sol) p = q;
    var last = p.lines[p.lines.length - 1].eq;
    return K.boardLines(p.sol === 'none' ? 'When x disappears: no solution' : p.sol === 'all' ? 'When x disappears: every number' : 'One solution', p.lines,
      p.sol === 'one' ? 'One solution: x = ' + sx(p.v) : p.sol === 'none' ? last + ' is false for every x: no solution' : last + ' is true for every x: every number works', false,
      p.sol === 'one' ? 'x is left on its own, so there is exactly one solution.' : p.sol === 'none' ? 'The x terms are gone and ' + last + ' is false. No value of x can make it true, so there is no solution. It is not x = 0.' : 'The x terms are gone and ' + last + ' is true whatever x is, so every number is a solution.');
  }

  /* ===== Write and solve from a situation ===== */
  var CTX = [
    { s: function (f, r, T) { return 'A taxi charges ' + f + ' SAR to start, plus ' + r + ' SAR per kilometre. A ride costs ' + T + ' SAR. How many kilometres, k, was the ride?'; }, v: 'k' },
    { s: function (f, r, T) { return 'Noura has ' + f + ' SAR and saves ' + r + ' SAR a week. After w weeks she has ' + T + ' SAR. How many weeks, w?'; }, v: 'w' },
    { s: function (f, r, T) { return 'A print shop charges ' + f + ' SAR for set-up, plus ' + r + ' SAR per poster. An order costs ' + T + ' SAR. How many posters, p?'; }, v: 'p' },
    { s: function (f, r, T) { return 'A school trip costs ' + f + ' SAR for the bus, plus ' + r + ' SAR per student. The total is ' + T + ' SAR. How many students, n?'; }, v: 'n' },
    { s: function (f, r, T) { return 'A water tank holds ' + f + ' L and fills at ' + r + ' L a minute. After m minutes it holds ' + T + ' L. How many minutes, m?'; }, v: 'm' }
  ];
  var PLANS = [
    function (f1, r1, f2, r2) { return 'Phone plan A costs ' + f1 + ' SAR plus ' + r1 + ' SAR per GB. Plan B costs ' + f2 + ' SAR plus ' + r2 + ' SAR per GB. For how many GB do they cost the same?'; },
    function (f1, r1, f2, r2) { return 'Gym A: ' + f1 + ' SAR to join, then ' + r1 + ' SAR a month. Gym B: ' + f2 + ' SAR to join, then ' + r2 + ' SAR a month. After how many months do they cost the same?'; },
    function (f1, r1, f2, r2) { return 'Bike hire A: ' + f1 + ' SAR plus ' + r1 + ' SAR an hour. Bike hire B: ' + f2 + ' SAR plus ' + r2 + ' SAR an hour. For how many hours do they cost the same?'; }
  ];
  function genContext(score, R) {
    var L = K.levelOf(score);
    if (L === 4 && R() < 0.6) {
      var r1 = ri(1, 6, R), r2 = r1 + ri(1, 5, R), n0 = ri(2, 12, R), f2 = ri(0, 30, R), f1 = f2 + (r2 - r1) * n0, ti = Math.floor(R() * PLANS.length);
      var qp = { key: 'plan:' + ti + ':' + f1 + ':' + r1 + ':' + f2 + ':' + r2, kind: 'compare-plans', level: L, ans: n0, eq: [f1 + ' + ' + r1 + 'n', '=', f2 + ' + ' + r2 + 'n'], text: PLANS[ti](f1, r1, f2, r2), places: ['t', 'o'], signed: false, tools: [] };
      qp.say = qp.text;
      qp.check = function (v) { return v === n0; };
      qp.detect = function (v) { if (v === n0) return null; if (r1 + r2 && Math.abs((f1 - f2) / (r1 + r2) - v) < 1e-9) return 'sign-drop-moving'; if (Math.abs((f1 + f2) / (r2 - r1) - v) < 1e-9) return 'sign-drop-moving'; if (v === f1 - f2) return 'divide-wrong'; return Math.abs(v - n0) === 1 ? 'slip' : 'calc-error'; };
      qp.tip = function (tag) { return K.tip(tag, qp); };
      qp.explain = { steps: ['Cost A = cost B: ' + f1 + ' + ' + r1 + 'n = ' + f2 + ' + ' + r2 + 'n.', (f1 - f2) + ' = ' + (r2 - r1) + 'n   (subtract ' + f2 + ' and ' + r1 + 'n from both sides)', 'n = ' + n0 + '   (divide both sides by ' + (r2 - r1) + ')', 'Check: ' + (f1 + r1 * n0) + ' SAR and ' + (f2 + r2 * n0) + ' SAR.'] };
      return qp;
    }
    var ci = Math.floor(R() * CTX.length), C = CTX[ci], f = ri(5, 60, R), r = ri(2, 9, R), n = ri(2, 15, R), T = f + r * n, vv = C.v;
    if (r === f) return null;
    var right = f + ' + ' + r + vv + ' = ' + T;
    if (L <= 2) {
      var q = { key: 'write:' + ci + ':' + f + ':' + r + ':' + T, kind: 'story-write', level: L, eq: [right], text: C.s(f, r, T) + ' Which equation fits?', tools: [] };
      q.say = q.text;
      choiceQ(q, [{ t: right, ok: true }, { t: r + ' + ' + f + vv + ' = ' + T, tag: 'wrong-model' }, { t: (f + r) + vv + ' = ' + T, tag: 'combine-unlike' }], R);
      q.explain = { steps: ['The ' + f + ' is paid once: it is added.', 'The ' + r + ' is paid for each one: it multiplies ' + vv + ', giving ' + r + vv + '.', 'So ' + right + ' (and ' + vv + ' = ' + n + ').'] };
      return q;
    }
    var qs = { key: 'solve:' + ci + ':' + f + ':' + r + ':' + T, kind: 'story-solve', level: L, ans: n, eq: [right], text: C.s(f, r, T), places: ['t', 'o'], signed: false, tools: [] };
    qs.say = qs.text;
    qs.check = function (v) { return v === n; };
    qs.detect = function (v) { if (v === n) return null; if (Math.abs((T + f) / r - v) < 1e-9) return 'same-op-not-inverse'; if (Math.abs(T / r - v) < 1e-9) return 'one-side-only'; if (v === T - f) return 'divide-wrong'; if (Math.abs((T - r) / f - v) < 1e-9) return 'wrong-model'; return Math.abs(v - n) === 1 ? 'slip' : 'calc-error'; };
    qs.tip = function (tag) { return K.tip(tag, qs); };
    qs.explain = { steps: ['Write it: ' + right + '.', r + vv + ' = ' + (T - f) + '   (subtract ' + f + ' from both sides)', vv + ' = ' + n + '   (divide both sides by ' + r + ')', 'Check: ' + f + ' + ' + r + ' × ' + n + ' = ' + T + '.'] };
    return qs;
  }
  function boardContext(q, R) {
    var f, r, n, T; do { f = ri(5, 40, R); r = ri(2, 8, R); n = ri(2, 12, R); T = f + r * n; } while (q.eq && q.eq[0] === f + ' + ' + r + 'k = ' + T);
    return K.boardLines('From words to an equation', [{ eq: 'Taxi: ' + f + ' SAR + ' + r + ' SAR per km = ' + T + ' SAR', why: '', say: 'A taxi charges ' + f + ' SAR to start and ' + r + ' SAR per kilometre. A ride cost ' + T + ' SAR. How far was it?' }, { eq: f + ' + ' + r + 'k = ' + T, why: 'fixed amount once, the rate times k' }, { eq: r + 'k = ' + (T - f), why: 'subtract ' + f + ' from both sides' }, { eq: 'k = ' + n, why: 'divide both sides by ' + r }], 'Check: ' + f + ' + ' + r + ' × ' + n + ' = ' + T, false);
  }

  /* ===== Find and fix the error (Booth et al.) ===== */
  var ERR = {
    'same-op-not-inverse': 'added the number instead of subtracting it (the same operation, not the inverse)',
    'one-side-only': 'subtracted from one side only',
    'distribute-first-only': 'multiplied only the first term in the bracket',
    'sign-drop-moving': 'moved the x term across without subtracting it from both sides',
    'neg-coefficient': 'ignored the negative sign on the coefficient'
  };
  function faulty(type, R) {
    for (var g = 0; g < 300; g++) {
      if (type === 'same-op-not-inverse' || type === 'one-side-only') {
        var a = ri(2, 6, R), x = ri(1, 9, R), b = a * ri(1, 4, R), d = a * x + b, E = side(a, b) + ' = ' + d;
        if (type === 'same-op-not-inverse') return { type: type, x: x, det: function (v) { return K.detLin(a, b, 0, d, v); }, eq0: E, wrong: [E, side(a, 0) + ' = ' + (d + b), 'x = ' + (d + b) / a], bad: 1, right: [E, side(a, 0) + ' = ' + (d - b), 'x = ' + x] };
        return { type: type, x: x, det: function (v) { return K.detLin(a, b, 0, d, v); }, eq0: E, wrong: [E, side(a, 0) + ' = ' + d, 'x = ' + d / a], bad: 1, right: [E, side(a, 0) + ' = ' + (d - b), 'x = ' + x], ok: d % a === 0 };
      }
      if (type === 'distribute-first-only') {
        var k = ri(2, 4, R), m = k * ri(1, 3, R), x2 = ri(1, 8, R), n = k * (x2 + m), E2 = k + '(' + side(1, m) + ') = ' + n;
        return { type: type, x: x2, det: function (v) { return K.detDist(k, m, n, v); }, eq0: E2, wrong: [E2, side(k, m) + ' = ' + n, side(k, 0) + ' = ' + (n - m), 'x = ' + (n - m) / k], bad: 1, right: [E2, side(k, k * m) + ' = ' + n, side(k, 0) + ' = ' + (n - k * m), 'x = ' + x2] };
      }
      if (type === 'sign-drop-moving') {
        var A = ri(3, 9, R), C = ri(1, A - 1, R), X = ri(2, 9, R), D = (A - C) * X, w = D / (A + C);
        if (!Number.isInteger(w) || w === X) continue;
        var E3 = side(A, 0) + ' = ' + side(C, D);
        return { type: type, x: X, det: function (v) { return K.detLin(A, 0, C, D, v); }, eq0: E3, wrong: [E3, side(A + C, 0) + ' = ' + D, 'x = ' + w], bad: 1, right: [E3, side(A - C, 0) + ' = ' + D, 'x = ' + X] };
      }
      var a4 = ri(2, 6, R), b4 = ri(1, 12, R), x4 = -ri(1, 8, R), d4 = -a4 * x4 + b4, E4 = side(-a4, b4) + ' = ' + d4;
      return { type: 'neg-coefficient', x: x4, det: function (v) { return K.detLin(-a4, b4, 0, d4, v); }, eq0: E4, wrong: [E4, side(-a4, 0) + ' = ' + (d4 - b4), 'x = ' + sx(-x4)], bad: 2, right: [E4, side(-a4, 0) + ' = ' + (d4 - b4), 'x = ' + sx(x4)] };
    }
    return faulty('same-op-not-inverse', R);
  }
  function workNode(name, lines, bad) {
    return { node: function () { var d = document.createElement('div'); d.className = 'at-cmp g9-one'; d.innerHTML = '<div class="at-cmpcol"><b>' + name + '’s working</b><ol>' + lines.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ol></div>'; return d; } };
  }
  function genFix(score, R) {
    var L = K.levelOf(score), types = L === 1 ? ['same-op-not-inverse', 'one-side-only'] : L === 2 ? ['same-op-not-inverse', 'one-side-only', 'distribute-first-only'] : L === 3 ? ['one-side-only', 'distribute-first-only', 'sign-drop-moving'] : ['distribute-first-only', 'sign-drop-moving', 'neg-coefficient'];
    var t = pick(types, R), F = faulty(t, R), name = pick(NAMES, R);
    if (F.ok === false) return null;
    var form = L <= 2 ? 'where' : L === 3 ? 'what' : (R() < 0.5 ? 'what' : 'fix');
    var q = { key: 'fix:' + form + ':' + F.wrong.join('|'), kind: 'fix-' + form, level: L, err: F.type, bad: F.bad, wrongLines: F.wrong, rightLines: F.right, eq: null, tools: [], fig: workNode(name, F.wrong), name: name, x: F.x };
    q.errDesc = 'In line ' + (F.bad + 1) + ', ' + name + ' ' + ERR[F.type] + '.';
    TIPX[q.key] = q.errDesc;
    var fixSteps = ['The first mistake is in line ' + (F.bad + 1) + ': ' + name + ' ' + ERR[F.type] + '.', 'Correct working: ' + F.right.join(',  ') + '.'];
    if (form === 'where') {
      q.text = name + ' solved ' + F.eq0 + '. Which line has the first mistake?'; q.say = q.text;
      choiceQ(q, F.wrong.slice(1).map(function (_, i) { return { t: 'Line ' + (i + 2), ok: i + 1 === F.bad, tag: 'missed-error' }; }), R, true);
    } else if (form === 'what') {
      q.text = name + ' solved ' + F.eq0 + '. What went wrong in line ' + (F.bad + 1) + '?'; q.say = q.text;
      var others = K.shuffle(Object.keys(ERR).filter(function (k) { return k !== F.type; }), R).slice(0, 2);
      choiceQ(q, [{ t: 'They ' + ERR[F.type], ok: true }].concat(others.map(function (k) { return { t: 'They ' + ERR[k], tag: 'missed-error' }; })), R);
    } else {
      q.text = name + ' solved ' + F.eq0 + ' but made a mistake. What is the correct value of x?'; q.say = q.text;
      q.ans = F.x; q.places = ['t', 'o']; q.signed = true;
      q.check = function (v) { return v === F.x; };
      q.detect = function (v) { if (v === F.x) return null; var t2 = F.det(v); return t2 === F.type ? F.type : t2; };
      q.tip = function (tag) { return K.tip(tag, q); };
    }
    q.explain = { steps: fixSteps };
    return q;
  }
  var TIPX = {};
  // (the worked steps already say what went wrong in which line, so the tip does not repeat it: on a phone the miss
  // screen would no longer fit)
  K.TIP['missed-error'] = function () { return 'Check each line against the one before: was the same thing done to both sides?'; };
  function boardFix(q, R) {
    var F; for (var g = 0; g < 40; g++) { F = faulty(q.err, R); if (F.ok !== false && F.wrong.join('|') !== q.wrongLines.join('|')) break; }
    var n1 = pick(NAMES, R), n2 = pick(NAMES.filter(function (n) { return n !== n1; }), R), wx = +String(F.wrong[F.wrong.length - 1]).replace('x = ', '').replace(M, '-');
    return K.boardCompare('Correct and incorrect, side by side', { name: n1, bad: F.bad, lines: F.wrong }, { name: n2, lines: F.right },
      n1 + ' ' + ERR[F.type] + '. ' + (F.type === 'one-side-only' ? 'Both sides must change together.' : F.type === 'distribute-first-only' ? 'The number outside multiplies every term inside.' : F.type === 'sign-drop-moving' ? 'Subtract the x term from both sides instead.' : F.type === 'neg-coefficient' ? 'Divide by the negative number, sign and all.' : 'Undo + with −, on both sides.'),
      [isFinite(wx) ? 'x = ' + sx(wx) + ' does not check ✗' : 'It does not check ✗', 'x = ' + sx(F.x) + ' checks ✓']);
  }

  K.gen = { 'true': genTrue, one: genOne, two: genTwo, like: genLike, dist: genDist, both: genBoth, special: genSpecial, context: genContext, fix: genFix };
  K.board = { 'true': boardTrue, one: boardOne, two: boardTwo, like: boardLike, dist: boardDist, both: boardBoth, special: boardSpecial, context: boardContext, fix: boardFix };
  // make(score, R, recent) for one skill: a fresh question tagged with its skill
  // at level 1 the tiles are always shown, so a question whose numbers are too big for tiles is drawn again
  var TILEKIND = /^(one-(add|sub|mul|neg)|two|two-neg|like|dist|both)$/;
  K.maker = function (name) { return function (score, R, recent) {
    var q = null;
    for (var g = 0; g < 400; g++) { var c = K.gen[name](score, R); if (!c || recent.indexOf(c.key) >= 0) continue; if (c.level === 1 && TILEKIND.test(c.kind) && !c.fig) continue; q = c; break; }
    if (!q) q = K.fresh(function (R) { return K.gen[name](score, R); }, R, recent);
    // autoFrac: g23/practice.js draws x/3 and the checks written 12 ÷ 3 (div) stacked in what the student reads, the
    // whiteboard included; q.choices and q.say stay plain text
    if (q) { q.skill = name; q.autoFrac = { div: true }; } return q; }; };
  K.boarder = function (name) { return function (q, R) { return K.board[name](q, R); }; };
  // audit: re-derive the answer from the question's own numbers
  K.audit = function (q) {
    if (q.input === 'choice') { if (!(q.ans >= 0)) return 'no right choice'; return ''; }
    if (q.a !== undefined && q.c !== undefined && q.d !== undefined && /^(solve|one-(add|sub|mul|neg)|two|two-neg|like|dist|dist-neg|dist-both|both)$/.test(q.kind)) {
      if ((q.d - q.b) / (q.a - q.c) !== q.ans) return 'answer ' + q.ans + ' is not (d − b)/(a − c)';
      if (!Number.isInteger(q.ans)) return 'not a whole-number answer';
    }
    if (q.k !== undefined && /frac|one-div/.test(q.kind) && (q.d - q.b) * q.k !== q.ans) return 'fraction answer';
    return '';
  };
})();
