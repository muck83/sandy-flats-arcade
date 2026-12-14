/* Integer Fighters: the Functions question pack (linear rules f(x) = mx + b as an equation, a table, a graph or a word problem).
   Question i of a match comes from the seed and level alone. `form`, `bonus` and `T` depend on level and i only. */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var FMT = isNode ? require('./fmt.js') : root.SFA_PACKFMT;
  var MINUS = '−';
  var FORMS = ['equation', 'table', 'graph', 'word'];
  var BASE_T = { equation: 6000, table: 5000, graph: 7000, word: 10000 };
  var BONUS_T = 3000;

  var P = {
    id: 'functions',
    name: 'Functions',
    answerType: 'number',
    levels: [
      { id: 1, name: 'One step', blurb: 'Find outputs of one-step rules like f(x) = x + 3 or f(x) = −2x.' },
      { id: 2, name: 'Two steps', blurb: 'Multiply, then add or subtract, from equations, tables, graphs and words.' },
      { id: 3, name: 'Extend the pattern', blurb: 'Bigger slopes, and tables and graphs that go beyond what is shown.' }
    ]
  };

  function lv(level) { return level === 2 || level === 3 ? level : 1; }
  function int(r, lo, hi) { return lo + Math.floor(r() * (hi - lo + 1)); }
  function nz(r, lo, hi) { var v; do { v = int(r, lo, hi); } while (v === 0); return v; }
  function pick(r, list) { return list[Math.floor(r() * list.length)]; }
  function signed(r, n, pNeg) { return r() < (pNeg === undefined ? 0.5 : pNeg) ? -n : n; }
  function abs(n) { return n < 0 ? -n : n; }
  function sgn(n) { return n < 0 ? MINUS + (-n) : String(n); }   // a number given in a sentence, never bracketed
  function pl(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }

  // One bonus in each block of 4 questions, at position 1 or 2. The position is one choice per run of 16
  // (four blocks), so the bonus lands on each of the four forms once per 16. The first run uses position 2,
  // so there is no bonus before question 2. Depends on i only.
  function isBonus(i) {
    var p = i < 16 ? 2 : 1 + FMT.hash(Math.floor(i / 16) + 1) % 2;
    return i % 4 === p;
  }

  P.quiz = function (level, i) {
    var form = FORMS[(i + Math.floor(i / 4)) % 4], bonus = isBonus(i);
    return { form: form, bonus: bonus, T: BASE_T[form] + (bonus ? BONUS_T : 0) };
  };

  // the rule {m, b} for a level
  function newRule(r, level) {
    if (level === 1) return r() < 0.5 ? { m: 1, b: nz(r, -9, 9) } : { m: signed(r, int(r, 2, 5)), b: 0 };
    if (level === 2) return { m: signed(r, int(r, 1, 5)), b: nz(r, -9, 9) };
    return { m: signed(r, int(r, 2, 7)), b: int(r, -12, 12) };
  }
  function out(rule, x) { return rule.m * x + rule.b; }

  /* ---------- equation text ---------- */
  function ruleText(m, b) {
    var s = m === 1 ? 'x' : m === -1 ? MINUS + 'x' : sgn(m) + 'x';
    if (b > 0) s += ' + ' + b;
    else if (b < 0) s += ' ' + MINUS + ' ' + (-b);
    return 'f(x) = ' + s;
  }
  var RE_FWD = /^f\(x\) = (−?)(\d*)x(?: ([+−]) (\d+))?\. Find f\((−?\d+)\)\.$/;
  var RE_INV = /^f\(x\) = (−?)(\d*)x(?: ([+−]) (\d+))?\. Which input gives (−?\d+)\?$/;
  function toInt(s) { return parseInt(s.replace(MINUS, '-'), 10); }
  // the rule and the asked number, read back from the shown text
  function readEquation(text) {
    var bonus = false, g = RE_FWD.exec(text);
    if (!g) { g = RE_INV.exec(text); bonus = true; }
    var m = g[2] === '' ? 1 : parseInt(g[2], 10);
    if (g[1]) m = -m;
    var b = g[4] ? parseInt(g[4], 10) : 0;
    if (g[3] === MINUS) b = -b;
    return { m: m, b: b, asked: toInt(g[5]), bonus: bonus };
  }
  // the input whose output is y, found by trying inputs (-30..30)
  function inputFor(m, b, y) {
    for (var x = -30; x <= 30; x++) if (m * x + b === y) return x;
    return NaN;
  }

  /* ---------- word problems ---------- */
  // Each template: params {b, m, x} (start, change each step, steps), setup/ask/inv text, and its own solve.
  function walk(p) { var v = p.b, k; for (k = 0; k < p.x; k++) v += p.m; return v; }
  function u(n, word) { return sgn(n) + ' ' + word + (abs(n) === 1 ? '' : 's'); }   // a signed amount in words
  // plausibility: the start and the end value of the walk must both be believable for the context
  function belowZero(b, end) { return b <= 0 && end <= 0; }          // submarine, diver, miner stay at or below 0
  function liftFloors(b, end) { return b >= -5 && b <= 30 && end >= -5 && end <= 30; }
  function temperature(b, end) { return b >= -30 && b <= 40 && end >= -30 && end <= 40; }
  function balance(b, end) { return b >= -60 && b <= 200 && end >= -60 && end <= 200; }   // money owed may go negative
  var DOWN = { m: -2, b: -4 }, LIFT_UP = { m: 2, b: 3 };
  var WORDS = [
    { // submarine (sea level is 0)
      ok: belowZero, fallback: DOWN,
      setup: function (p) { return 'A submarine at ' + u(p.b, 'metre') + (p.m > 0 ? ' rises ' : ' dives ') + pl(abs(p.m), 'metre') + ' a minute'; },
      ask: function (p) { return 'what is its height after ' + pl(p.x, 'minute'); },
      invShort: function (p) { return 'how many minutes to reach ' + u(p.y, 'metre'); },
      inv: function (p) { return 'after how many minutes is it at ' + u(p.y, 'metre'); },
      solve: walk
    },
    { // temperature
      ok: temperature, fallback: DOWN,
      setup: function (p) { return 'The temperature is ' + u(p.b, 'degree') + (p.m > 0 ? ', rising ' : ', dropping ') + pl(abs(p.m), 'degree') + ' an hour'; },
      ask: function (p) { return 'what is it after ' + pl(p.x, 'hour'); },
      invShort: function (p) { return 'how many hours to reach ' + u(p.y, 'degree'); },
      inv: function (p) { return 'after how many hours is it ' + u(p.y, 'degree'); },
      solve: walk
    },
    { // money owed is negative
      ok: balance, fallback: DOWN,
      setup: function (p) { return 'Your balance is ' + u(p.b, 'dollar') + (p.m > 0 ? ', rising ' : ', falling ') + pl(abs(p.m), 'dollar') + ' a week'; },
      ask: function (p) { return 'what is it after ' + pl(p.x, 'week'); },
      invShort: function (p) { return 'how many weeks to reach ' + u(p.y, 'dollar'); },
      inv: function (p) { return 'after how many weeks is it ' + u(p.y, 'dollar'); },
      solve: walk
    },
    { // a miner in a shaft (ground is 0)
      ok: belowZero, fallback: DOWN,
      setup: function (p) { return 'A miner at ' + u(p.b, 'metre') + (p.m > 0 ? ' rises ' : ' drops ') + pl(abs(p.m), 'metre') + ' a minute'; },
      ask: function (p) { return 'where are they after ' + pl(p.x, 'minute'); },
      invShort: function (p) { return 'how many minutes to reach ' + u(p.y, 'metre'); },
      inv: function (p) { return 'after how many minutes are they at ' + u(p.y, 'metre'); },
      solve: walk
    },
    { // a lift
      ok: liftFloors, fallback: LIFT_UP,
      setup: function (p) { return 'A lift at floor ' + sgn(p.b) + (p.m > 0 ? ' climbs ' : ' drops ') + pl(abs(p.m), 'floor') + ' a minute'; },
      ask: function (p) { return 'where is it after ' + pl(p.x, 'minute'); },
      invShort: function (p) { return 'how many minutes to reach floor ' + sgn(p.y); },
      inv: function (p) { return 'after how many minutes is it on floor ' + sgn(p.y); },
      solve: walk
    },
    { // a diver (surface is 0)
      ok: belowZero, fallback: DOWN,
      setup: function (p) { return 'A diver at ' + u(p.b, 'metre') + (p.m > 0 ? ' rises ' : ' dives ') + pl(abs(p.m), 'metre') + ' a second'; },
      ask: function (p) { return 'what is their height after ' + pl(p.x, 'second'); },
      invShort: function (p) { return 'how many seconds to reach ' + u(p.y, 'metre'); },
      inv: function (p) { return 'after how many seconds are they at ' + u(p.y, 'metre'); },
      solve: walk
    }
  ];
  // the sentence-start words the templates use (the name test allows only these)
  P.START_WORDS = ['A', 'The', 'Your', 'What', 'Which', 'Where', 'After'];

  function wordQuestion(r, level, bonus) {
    var tpl = pick(r, WORDS), rule, x;
    for (var tries = 0; tries < 200; tries++) {
      rule = newRule(r, level); x = int(r, 1, 10);
      if (tpl.ok(rule.b, out(rule, x))) break;
    }
    if (tries === 200) { rule = tpl.fallback; x = 3; }   // a known-good rule, so this always ends
    var p = { b: rule.b, m: rule.m, x: x }, text, answer, check2, c;
    var tail;
    if (bonus) {
      p.y = out(rule, x);
      tail = level === 3 ? tpl.inv(p) : tpl.invShort(p);
      answer = x;
      for (c = -30; c <= 30; c++) if (tpl.solve({ b: p.b, m: p.m, x: c }) === p.y) { check2 = c; break; }
    } else {
      tail = tpl.ask(p);
      answer = out(rule, x);
      check2 = tpl.solve(p);
    }
    // one sentence at levels 1 and 2, two at level 3
    text = level === 3
      ? tpl.setup(p) + '. ' + tail.charAt(0).toUpperCase() + tail.slice(1) + '?'
      : tpl.setup(p) + ', so ' + tail + '?';
    return { show: { text: text }, answer: answer, check2: check2 };
  }

  /* ---------- table ---------- */
  function tableQuestion(r, level, bonus) {
    var rule = newRule(r, level), x0, xs = [], ys = [], k, ask, text, answer, check2, show;
    // a bonus table skips x values (steps of 2 or 3), so the missing x can't be found by counting
    var step = bonus ? 2 + int(r, 0, 1) : 1;
    if (level === 3) {
      x0 = int(r, -10, 8 - 3 * step);
      for (k = 0; k < 4; k++) { xs.push(x0 + k * step); ys.push(out(rule, x0 + k * step)); }
      ask = xs[3] + 1 + int(r, 0, 1);                       // beyond the shown columns
      text = bonus ? 'Extend the pattern. Which x gives f(x) = ' + sgn(out(rule, ask)) + '?'
                   : 'Extend the pattern. Find f(x) when x = ' + sgn(ask) + '.';
      answer = bonus ? ask : out(rule, ask);
    } else {
      x0 = int(r, -10, 7 - 3 * (step - 1));
      for (k = 0; k < 4; k++) { xs.push(x0 + k * step); ys.push(out(rule, x0 + k * step)); }
      k = int(r, 0, 3);
      answer = bonus ? xs[k] : ys[k];
      if (bonus) xs[k] = '?'; else ys[k] = '?';
      text = bonus ? 'Find the missing value of x.' : 'Find the missing value of f(x).';
    }
    show = { text: text, table: { x: xs, y: ys } };
    return { show: show, answer: answer, check2: checkTable(show) };
  }
  // the rule from the first two complete columns, then the asked cell
  function checkTable(show) {
    var t = show.table, cols = [], k, m, b, g;
    for (k = 0; k < 4; k++) if (typeof t.x[k] === 'number' && typeof t.y[k] === 'number') cols.push([t.x[k], t.y[k]]);
    m = (cols[1][1] - cols[0][1]) / (cols[1][0] - cols[0][0]);
    b = cols[0][1] - m * cols[0][0];
    g = /^Extend the pattern\. Find f\(x\) when x = (−?\d+)\.$/.exec(show.text);
    if (g) return m * toInt(g[1]) + b;
    g = /^Extend the pattern\. Which x gives f\(x\) = (−?\d+)\?$/.exec(show.text);
    if (g) return inputFor(m, b, toInt(g[1]));
    k = t.y.indexOf('?');
    if (k >= 0) return m * t.x[k] + b;
    return inputFor(m, b, t.y[t.x.indexOf('?')]);
  }

  /* ---------- graph ---------- */
  // the longest run of consecutive inputs whose points sit inside the grid, as [lo, hi]
  function gridRun(rule) {
    var best = [0, -1], lo = null, x, ok;
    for (x = -10; x <= 11; x++) {
      ok = x <= 10 && abs(out(rule, x)) <= 10;
      if (ok && lo === null) lo = x;
      if (!ok && lo !== null) { if (x - 1 - lo > best[1] - best[0]) best = [lo, x - 1]; lo = null; }
    }
    return best;
  }
  function graphQuestion(r, level, bonus) {
    var rule, run, len, k, ask, marked = [], xs = [], pts, x, text, answer, show;
    do { rule = newRule(r, level); run = gridRun(rule); len = run[1] - run[0] + 1; } while (len < 4);
    k = len >= 5 && r() < 0.5 ? 4 : 3;
    if (level === 3) {
      x = run[0] + int(r, 0, len - k - 1);                  // marked points run x .. x+k-1, the asked one is next
      for (ask = 0; ask < k; ask++) marked.push(x + ask);
      ask = x + k;
    } else {
      ask = run[0] + int(r, 0, len - 1);
      for (x = run[0]; x <= run[1]; x++) if (x !== ask) xs.push(x);
      while (marked.length < k) marked.push(xs.splice(int(r, 0, xs.length - 1), 1)[0]);
      marked.sort(function (a, b) { return a - b; });
    }
    pts = marked.map(function (v) { return [v, out(rule, v)]; });
    text = bonus ? 'The line shows f(x). Which input gives ' + sgn(out(rule, ask)) + '?'
                 : 'The line shows f(x). Find f(' + sgn(ask) + ').';
    answer = bonus ? ask : out(rule, ask);
    show = { text: text, graph: { m: rule.m, b: rule.b, pts: pts } };
    if (level === 3) show.graph.seg = [marked[0], marked[marked.length - 1]];   // the card draws the line across the marked points only
    return { show: show, answer: answer, check2: checkGraph(show) };
  }
  // the slope from the first two plotted points, then the asked number
  function checkGraph(show) {
    var p = show.graph.pts, m = (p[1][1] - p[0][1]) / (p[1][0] - p[0][0]), b = p[0][1] - m * p[0][0];
    var g = /^The line shows f\(x\)\. Find f\((−?\d+)\)\.$/.exec(show.text);
    if (g) return m * toInt(g[1]) + b;
    g = /^The line shows f\(x\)\. Which input gives (−?\d+)\?$/.exec(show.text);
    return inputFor(m, b, toInt(g[1]));
  }

  /* ---------- equation ---------- */
  function equationQuestion(r, level, bonus) {
    var rule = newRule(r, level), x = nz(r, -10, 10), text;
    text = ruleText(rule.m, rule.b) + (bonus ? '. Which input gives ' + sgn(out(rule, x)) + '?' : '. Find f(' + sgn(x) + ').');
    var read = readEquation(text);
    return { show: { text: text }, answer: bonus ? x : out(rule, x),
      check2: read.bonus ? inputFor(read.m, read.b, read.asked) : read.m * read.asked + read.b };
  }

  var BUILD = { equation: equationQuestion, table: tableQuestion, graph: graphQuestion, word: wordQuestion };

  P.make = function (seed, level, i) {
    level = lv(level);
    var z = P.quiz(level, i), q = BUILD[z.form](FMT.qrng(seed, i), level, z.bonus);
    return { form: z.form, bonus: z.bonus, T: z.T, show: q.show, answer: q.answer, check2: q.check2 };
  };

  P.hint = function (q, given) {
    if (given !== -q.answer || q.answer === 0) return '';
    if (q.bonus) return 'Undo the steps in reverse order.';
    return q.form === 'table' || q.form === 'graph' ? 'Check the sign of the slope.' : 'Multiply first, then add or subtract.';
  };

  if (isNode) module.exports = P;
  else { root.SFA_PACKS = root.SFA_PACKS || {}; root.SFA_PACKS.functions = P; }
})(typeof window !== 'undefined' ? window : this);
