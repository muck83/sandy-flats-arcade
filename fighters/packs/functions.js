/* Integer Fighters: the Functions question pack. Three quick ideas, each an equation, a table or a graph:
   level 1 reads an output off the representation, level 2 finds the rate of change and the start value,
   level 3 mixes them (two-step evaluation, rate from a table that goes up in twos, negative slopes).
   Question i of a match comes from the seed and level alone. `form`, `bonus` and `T` depend on level and i only. */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var FMT = isNode ? require('./fmt.js') : root.SFA_PACKFMT;
  var MINUS = '−';
  var FORMS = ['equation', 'table', 'graph'];
  var BASE_T = { equation: 5000, table: 5000, graph: 5000 };
  var TWO_STEP_T = 1000;     // level 3 equations and tables need a second step
  var BONUS_T = 3000;

  var P = {
    id: 'functions',
    name: 'Functions',
    answerType: 'number',
    levels: [
      { id: 1, name: 'Inputs and outputs', blurb: 'Read f(x) from an equation, a table or a graph.' },
      { id: 2, name: 'Rate and start', blurb: 'Find the rate of change and the start value, f(0).' },
      { id: 3, name: 'Mixed', blurb: 'Two-step rules, tables that go up in twos, and graphs that fall.' }
    ]
  };

  function lv(level) { return level === 2 || level === 3 ? level : 1; }
  function int(r, lo, hi) { return lo + Math.floor(r() * (hi - lo + 1)); }
  function nz(r, lo, hi) { var v; do { v = int(r, lo, hi); } while (v === 0); return v; }
  function sgn(n) { return n < 0 ? MINUS + (-n) : String(n); }   // a number given in a sentence, never bracketed
  function abs(n) { return n < 0 ? -n : n; }
  function toInt(s) { return parseInt(s.replace(MINUS, '-'), 10); }

  // One bonus in each block of 4 questions, at position 1 or 2. The form is FORMS[i % 3] and 12 is a whole number
  // of blocks and of form cycles, so the bonus lands on each of the three forms once per run of 12. The position
  // is one choice per run of 12; the first run uses position 2, so there is no bonus before question 2.
  // Depends on i only.
  function isBonus(i) {
    var p = i < 12 ? 2 : 1 + FMT.hash(Math.floor(i / 12) + 1) % 2;
    return i % 4 === p;
  }

  P.quiz = function (level, i) {
    level = lv(level);
    var form = FORMS[i % 3], bonus = isBonus(i);
    var T = BASE_T[form] + (level === 3 && form !== 'graph' ? TWO_STEP_T : 0) + (bonus ? BONUS_T : 0);
    return { form: form, bonus: bonus, T: T };
  };

  // the rule {m, b}. neg: true for a negative slope, false for a positive one, anything else for either.
  function newRule(r, level, neg) {
    var m;
    if (level === 1) return r() < 0.5 ? { m: 1, b: int(r, 1, 5) } : { m: int(r, 2, 3), b: 0 };
    m = level === 2 ? int(r, 1, 4) : int(r, 2, 4);
    if (neg === true || (neg !== false && r() < 0.5)) m = -m;
    return { m: m, b: nz(r, -6, 6) };
  }
  function out(rule, x) { return rule.m * x + rule.b; }
  function inputFor(m, b, y) {
    for (var x = -30; x <= 30; x++) if (m * x + b === y) return x;
    return NaN;
  }

  /* ---------- equation ---------- */
  function ruleText(m, b) {
    var s = m === 1 ? 'x' : m === -1 ? MINUS + 'x' : sgn(m) + 'x';
    if (b > 0) s += ' + ' + b;
    else if (b < 0) s += ' ' + MINUS + ' ' + (-b);
    return 'f(x) = ' + s;
  }
  var RE_EQ = /^f\(x\) = (−?)(\d*)x(?: ([+−]) (\d+))?\. (.+)$/;
  // the answer worked out again from the shown text alone
  function checkEquation(text) {
    var g = RE_EQ.exec(text), m = g[2] === '' ? 1 : parseInt(g[2], 10), b = g[4] ? parseInt(g[4], 10) : 0, q = g[5], h;
    if (g[1]) m = -m;
    if (g[3] === MINUS) b = -b;
    if (q === 'What is the rate of change?') return m;
    if (q === 'What is the start value, f(0)?') return b;
    h = /^Find f\((−?\d+)\)\.$/.exec(q);
    if (h) return m * toInt(h[1]) + b;
    h = /^Which x gives f\(x\) = (−?\d+)\?$/.exec(q);
    return inputFor(m, b, toInt(h[1]));
  }
  function equationQuestion(r, level, bonus) {
    var rule, x, text, answer, kind;
    if (level === 1) {
      rule = newRule(r, 1); x = int(r, 0, 5);
      kind = bonus ? 'inv' : 'eval';
    } else if (level === 2) {
      rule = newRule(r, 2, bonus ? true : undefined);
      kind = bonus || r() < 0.5 ? 'rate' : 'start';
      if (kind === 'rate' && !bonus) rule.m = abs(rule.m);   // only the bonus asks for a negative rate
    } else {
      rule = newRule(r, 3); x = nz(r, -3, 3);
      kind = bonus ? 'inv' : 'eval';
    }
    text = ruleText(rule.m, rule.b) + '. ';
    if (kind === 'rate') { text += 'What is the rate of change?'; answer = rule.m; }
    else if (kind === 'start') { text += 'What is the start value, f(0)?'; answer = rule.b; }
    else if (kind === 'inv') { text += 'Which x gives f(x) = ' + sgn(out(rule, x)) + '?'; answer = x; }
    else { text += 'Find f(' + sgn(x) + ').'; answer = out(rule, x); }
    return { show: { text: text }, answer: answer, check2: checkEquation(text), kind: kind };
  }

  /* ---------- table ---------- */
  function checkTable(show) {
    var t = show.table, cols = [], k, m, b, g;
    for (k = 0; k < t.x.length; k++) if (typeof t.y[k] === 'number') cols.push([t.x[k], t.y[k]]);
    m = (cols[cols.length - 1][1] - cols[0][1]) / (cols[cols.length - 1][0] - cols[0][0]);
    b = cols[0][1] - m * cols[0][0];
    if (/^How much does f\(x\) change when x goes up 1\?$/.test(show.text)) return m;
    if (show.text === 'What is f(0)?') return b;
    if (show.text === 'Find the missing value of f(x).') return m * t.x[t.y.indexOf('?')] + b;
    g = /^Which x gives f\(x\) = (−?\d+)\?$/.exec(show.text);
    return t.x[t.y.indexOf(toInt(g[1]))];
  }
  function tableQuestion(r, level, bonus) {
    var rule, x0, n = 4, step = 1, xs = [], ys = [], k, kind, text, answer, show;
    if (level === 1) {
      rule = newRule(r, 1); x0 = int(r, 0, 2);
      kind = bonus ? 'inv' : 'read';
    } else if (level === 2) {
      kind = bonus || r() < 0.5 ? 'rate' : 'start';
      rule = newRule(r, 2, bonus ? true : kind === 'rate' ? false : undefined);
      x0 = kind === 'rate' ? int(r, -2, 2) : (r() < 0.3 ? 0 : 1);   // f(0) is one step back unless the 0 column shows
    } else {
      n = 3; step = 2; rule = newRule(r, 3);
      kind = bonus ? 'start' : 'rate';
      x0 = kind === 'rate' ? int(r, -4, 2) : 2;                    // f(0) is one step back
    }
    for (k = 0; k < n; k++) { xs.push(x0 + k * step); ys.push(out(rule, xs[k])); }
    if (kind === 'read') { k = int(r, 1, 2); answer = ys[k]; ys[k] = '?'; text = 'Find the missing value of f(x).'; }
    else if (kind === 'inv') { k = int(r, 0, 3); answer = xs[k]; text = 'Which x gives f(x) = ' + sgn(ys[k]) + '?'; }
    else if (kind === 'rate') { answer = rule.m; text = 'How much does f(x) change when x goes up 1?'; }
    else { answer = rule.b; text = 'What is f(0)?'; }
    show = { text: text, table: { x: xs, y: ys } };
    return { show: show, answer: answer, check2: checkTable(show), kind: kind };
  }

  /* ---------- graph ---------- */
  // the longest run of consecutive inputs in -5..5 whose points sit inside the -6..6 grid, as [lo, hi]
  function gridRun(rule) {
    var best = [0, -1], lo = null, x, ok;
    for (x = -5; x <= 6; x++) {
      ok = x <= 5 && abs(out(rule, x)) <= 6;
      if (ok && lo === null) lo = x;
      if (!ok && lo !== null) { if (x - 1 - lo > best[1] - best[0]) best = [lo, x - 1]; lo = null; }
    }
    return best;
  }
  // the answer worked out again from the dots alone
  function checkGraph(show) {
    var p = show.graph.pts, g, x, k, m = (p[p.length - 1][1] - p[0][1]) / (p[p.length - 1][0] - p[0][0]);
    if (show.text === 'What is the slope?') return m;
    if (/^It crosses the y-axis/.test(show.text)) return p[0][1] - m * p[0][0];
    g = /^Find f\((−?\d+)\)\.$/.exec(show.text);
    if (g) { x = toInt(g[1]); for (k = 0; k < p.length; k++) if (p[k][0] === x) return p[k][1]; return NaN; }
    g = /^Which x gives f\(x\) = (−?\d+)\?$/.exec(show.text);
    for (k = 0; k < p.length; k++) if (p[k][1] === toInt(g[1])) return p[k][0];
    return NaN;
  }
  function graphQuestion(r, level, bonus) {
    var rule, run, len, kind, marked = [], pool = [], x, d, ask, text, answer, show;
    if (level === 1) {
      kind = bonus ? 'inv' : 'read';
      do { rule = newRule(r, 1); run = gridRun(rule); len = run[1] - run[0] + 1; } while (len < 4);
      for (x = run[0]; x <= run[1]; x++) pool.push(x);
      while (marked.length < (len >= 5 && r() < 0.5 ? 4 : 3)) marked.push(pool.splice(int(r, 0, pool.length - 1), 1)[0]);
      marked.sort(function (a, b) { return a - b; });
      ask = marked[int(r, 0, marked.length - 1)];
      text = bonus ? 'Which x gives f(x) = ' + sgn(out(rule, ask)) + '?' : 'Find f(' + sgn(ask) + ').';
      answer = bonus ? ask : out(rule, ask);
    } else {
      // two clear dots one or two steps apart; a start-value graph keeps the y-axis crossing unmarked
      kind = level === 3 ? (bonus ? 'start' : 'rate') : bonus ? 'rate' : (r() < 0.5 ? 'rate' : 'start');
      var neg = level === 3 || bonus ? true : kind === 'rate' ? false : undefined;
      do {
        rule = newRule(r, level, neg); run = gridRun(rule); d = int(r, 1, 2);
        pool = [];
        for (x = run[0]; x + d <= run[1]; x++) if (kind === 'rate' || (x !== 0 && x + d !== 0)) pool.push(x);
      } while (!pool.length);
      x = pool[int(r, 0, pool.length - 1)];
      marked = [x, x + d];
      text = kind === 'rate' ? 'What is the slope?' : 'It crosses the y-axis at y = ?';
      answer = kind === 'rate' ? rule.m : rule.b;
    }
    show = { text: text, graph: { m: rule.m, b: rule.b, pts: marked.map(function (v) { return [v, out(rule, v)]; }) } };
    return { show: show, answer: answer, check2: checkGraph(show), kind: kind };
  }

  var BUILD = { equation: equationQuestion, table: tableQuestion, graph: graphQuestion };

  P.make = function (seed, level, i) {
    level = lv(level);
    var z = P.quiz(level, i), q = BUILD[z.form](FMT.qrng(seed, i), level, z.bonus);
    return { form: z.form, bonus: z.bonus, kind: q.kind, T: z.T, show: q.show, answer: q.answer, check2: q.check2 };
  };

  var HINT = {
    rate: 'Rate of change: how much f(x) changes when x goes up 1.',
    start: 'The start value is f(0), where the line crosses the y-axis.',
    eval: 'Multiply first, then add or subtract.',
    read: 'Read the value straight from the table or graph.'
  };
  P.hint = function (q, given) {
    if (given !== -q.answer || q.answer === 0) return '';
    var kind = q.kind;
    if (!kind) kind = q.bonus ? 'inv' : 'eval';
    if (kind === 'inv') return q.form === 'equation' ? 'Undo the steps in reverse order.' : 'Find that f(x) value, then read its x.';
    return HINT[kind] || '';
  };

  if (isNode) module.exports = P;
  else { root.SFA_PACKS = root.SFA_PACKS || {}; root.SFA_PACKS.functions = P; }
})(typeof window !== 'undefined' ? window : this);
