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
      setTimeout(function () { var body = box.closest && box.closest('.pr-body'); if (body && body.querySelector('.pr-why') && b.parentNode) { b.remove(); box.appendChild(n); } }, 0);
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
  function boardLines(title, lines, check, tiles) {
    var steps = [], n = lines.length, gap = tiles ? 58 : 52, y0 = 44;
    if (n + 1 > 6) gap = Math.floor(280 / (n + 1));
    lines.forEach(function (l, i) {
      var y = y0 + i * gap, ink = [TX(30, y, l.eq, i === n - 1 ? 'at-mid good' : 'at-mid')];
      if (l.why) ink.push(TX(tiles ? 34 : 330, tiles ? y + 20 : y, l.why, 'at-why'));
      if (tiles) { var sides = l.eq.split(' = '), P = parseSide(sides[0]), Q = parseSide(sides[1]); if (P && Q && Math.abs(P[0]) + Math.abs(Q[0]) <= 10 && Math.abs(P[1]) <= 15 && Math.abs(Q[1]) <= 15) [].push.apply(ink, tileInk(P[0], P[1], Q[0], Q[1], 340, y + 6)); }
      var first = l.why.split(/[ :]/)[0], say = i === 0 ? 'Let’s solve ' + l.eq + '.' : 'Next: ' + l.why + '. ' + (WHYQ[first] || '');
      steps.push({ say: say, ink: ink });
    });
    if (check) { var yc = Math.min(330, y0 + n * gap + (tiles ? 6 : 0)); steps.push({ say: 'Always check: substitute into the first line. Both sides match, so it is right.', ink: [TX(30, yc, check + ' ✓', 'at-sm good')] }); }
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
    steps.push({ say: 'What did ' + wrong.name + ' do wrong, and why does it matter? ' + why, ink: [{ t: 'rect', x: L - 8, y: by - 28, width: 278, height: 38, rx: 10, cls: 'at-x' }, TX(270, by, '✗', 'at-sm at-bad', 'end'), TX(Rx + 270, y0 + 40 + (right.lines.length - 1) * gap, '✓', 'at-sm good', 'end')] });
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
