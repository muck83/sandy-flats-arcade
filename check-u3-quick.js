/* Sandy Flats: Unit 3 Check, a 15-minute online version of the Unit 3 Part 1 formative (Criterion C1).
   It has the paper's shape: three sections (one per success criterion), each with Part A (3 questions), Part B (2) and
   Part C (1), 18 questions in all. Questions come from the Unit 3 Review's generators (review-u3.js), with a seed, so a
   reload rebuilds the same test. No feedback until the end; then the student sees their completed task sheet: a level
   for each success criterion, worked out from points, and one best-fit C1 level. Harder questions are worth more:
   Part A 1 point each, Part B 2 each, Part C 3, so 10 points per criterion.
     Limited     0-1 points
     Emerging    2-5 points
     Developed   6-8 points
     Deep        9-10 points (everything right, or everything but one Part A question)
   (The first version used the paper's rule, where one missed Part B question meant Emerging even with Part C right.
   Saved results are re-levelled with these points when they are read, so earlier attempts follow the new rule too.)
     Overall C1: the level that appears most often across the three criteria; if all three differ, the middle one.
   An item with parts counts as right only when every part is right. Results save like a game under g83, so they sync
   to the class Sheet; check-u3-teacher.html reads them. */
(function () {
  'use strict';
  var SFA = window.SFA, el = SFA.el, R3 = window.SFA_REVIEW3, KEY = 'g83', MINUTES = 15;
  var CU3 = window.CU3 = { KEY: KEY, MINUTES: MINUTES };
  var LV = CU3.LV = ['Incomplete', 'Limited', 'Emerging', 'Developed', 'Deep'];
  var CODE = CU3.CODE = ['INC', 'LM', 'EMG', 'DEV', 'DEP'];
  var TIER = ['none', 'limited', 'emerging', 'devel', 'deep'];

  // the three sections, in the paper's order. Part C picks one of its options from the seed.
  var SECS = CU3.SECS = [
    { id: 'func', short: 'Identify functions', title: 'Is it a function?', sc: 'Identify whether a relationship is a function using graphs, tables, ordered pairs, and mappings.',
      A: [['f1', 0, 'set'], ['f2', 0, 'map'], ['f2', 0, 'graph']], B: [['f1', 1, 'table'], ['f2', 1, 'graph']], C: [['f3', 1, 'missing'], ['f3', 1, 'change']],
      rub: ['Begins to show application of the function concepts in simple, familiar problems; accuracy is developing and will improve with continued practice.', 'Applies appropriate strategies to simple, familiar problems and sometimes reaches correct solutions; consistency and accuracy are improving.', 'Effectively identifies if a relationship is a function in most problems in familiar contexts, usually arriving at correct solutions.', 'Skillfully selects, adapts, and transfers knowledge of functions to unfamiliar problems.'] },
    { id: 'eval', short: 'Evaluate f(x)', title: 'Evaluate functions', sc: 'Evaluate functions using f(x) notation, equations, tables, and graphs.',
      A: [['e1', 0, 'pos'], ['e2', 0, 'table'], ['e2', 0, 'graph']], B: [['e1', 0, 'negzero'], ['e3', 0, 'both']], C: [['e4', 1, 'shift'], ['e4', 1, 'two'], ['e3', 1, 'quad']],
      rub: ['Begins to show understanding of f(x) notation in simple, familiar problems; accuracy is developing and will improve with continued practice.', 'Applies appropriate strategies to simple, familiar problems and sometimes reaches correct solutions; consistency and accuracy are improving.', 'Effectively evaluates values using function notation in most problems in familiar contexts, usually arriving at correct solutions.', 'Skillfully selects, adapts, and transfers knowledge of function notation in unfamiliar problems.'] },
    { id: 'dr', short: 'Domain and range', title: 'Domain and range', sc: 'Identify and write the domain and range of a function using interval notation.',
      A: [['d1', 0, 'set'], ['d1', 0, 'ineq'], ['d2', 0, 'seg']], B: [['d2', 0, 'open'], ['d2', 0, 'ray']], C: [['d3', 1, null]],
      rub: ['Begins to show understanding of domain and range in simple, familiar problems; accuracy is developing and will improve with continued practice.', 'Applies appropriate strategies to simple, familiar problems and sometimes reaches correct solutions; consistency and accuracy are improving.', 'Effectively uses interval notation to accurately represent the domain and range of a function in most problems in familiar contexts, usually arriving at correct solutions.', 'Skillfully selects, adapts, and transfers knowledge of domain and range in unfamiliar problems.'] }
  ];
  // the 18 items for a seed: {sec, part, k (number within the part), skill, h, v}
  CU3.items = function (seed) {
    var out = [];
    SECS.forEach(function (S, si) {
      ['A', 'B', 'C'].forEach(function (part) {
        var list = part === 'C' ? [S.C[(seed >>> (3 + si * 2)) % S.C.length]] : S[part];
        list.forEach(function (x, k) { out.push({ sec: si, part: part, k: k, skill: x[0], h: !!x[1], v: x[2] }); });
      });
    });
    return out;
  };
  CU3.N = 18;
  CU3.make = function (seed, i) {
    var it = CU3.items(seed)[i]; R3.seed((seed * 131 + i * 977 + 17) >>> 0);
    var g; try { g = R3.T[it.skill].gen(it.h, it.v); } finally { R3.seed(null); }
    g.finals = g.steps.filter(function (s) { return s.final; });
    return { it: it, g: g };
  };

  /* ---------------- levels: points per criterion (A 1, B 2, C 3; out of 10) ---------------- */
  // res: array of 18 results (1 right, 0 wrong or skipped, undefined not reached)
  CU3.tally = function (seed, res) {
    var its = CU3.items(seed), t = SECS.map(function () { return { A: 0, B: 0, C: 0, n: 0 }; });
    its.forEach(function (it, i) { if (res[i] != null) t[it.sec].n++; if (res[i] === 1) t[it.sec][it.part]++; });
    return t;
  };
  var PTS = CU3.PTS = { A: 1, B: 2, C: 3 }, CUTS = CU3.CUTS = [2, 6, 9];   // Emerging from 2 points, Developed from 6, Deep from 9
  function points(c) { return c.A * PTS.A + c.B * PTS.B + c.C * PTS.C; }
  CU3.points = points;
  function levelOf(c, complete) {
    if (!complete) return 0;
    var p = points(c);
    return p >= CUTS[2] ? 4 : p >= CUTS[1] ? 3 : p >= CUTS[0] ? 2 : 1;
  }
  CU3.levelOf = levelOf;
  CU3.overall = function (lv) {
    var g = lv.filter(Boolean); if (g.length < 3) return 0;
    for (var L = 4; L >= 1; L--) if (g.filter(function (x) { return x === L; }).length >= 2) return L;
    return g.slice().sort()[1];
  };
  CU3.levels = function (seed, res) {
    var t = CU3.tally(seed, res), lv = t.map(function (c) { return levelOf(c, c.n === 6); });
    return { t: t, lv: lv, c1: CU3.overall(lv) };
  };
  // the reason for each level, in the guide's words
  CU3.reason = function (c, L) {
    var s = 'Part A ' + c.A + '/3 · Part B ' + c.B + '/2 · Part C ' + c.C + '/1 = ' + points(c) + ' of 10 points. ';
    if (!L) return 'Part A ' + c.A + '/3 · Part B ' + c.B + '/2 · Part C ' + c.C + '/1. Not finished.';
    return s + ['', 'Limited: 0 or 1 points.', 'Emerging: 2 to 5 points.', 'Developed: 6 to 8 points.', 'Deep: 9 or 10 points.'][L];
  };
  var NEXT = {
    func: ['Start with Ordered pairs and tables in the Unit 3 Review: circle repeated inputs.', 'Practise Part A style: Ordered pairs and tables, then Mappings and graphs (vertical line test).', 'Try Part C style problems: Functions in context and missing values (find m, change one point).', 'Keep it sharp: do the stretch problems in Functions in context and missing values, and explain each answer out loud.'],
    eval: ['Start with Evaluate f(x) from a rule: replace x with the number, in brackets.', 'Practise Part B style: negative inputs, f(0), and Find x when f(x) = a value.', 'Try Part C style problems: f(a + 2), solving p(x) = 12, and a rule from two values.', 'Keep it sharp: do the stretch problems in Function notation in context and harder rules.'],
    dr: ['Start with Interval notation: [ ] includes the end, ( ) leaves it out, ∞ always ( ).', 'Practise Part B style: graphs with open dots and arrows in Domain and range from a graph.', 'Try Part C style problems: Domain and range in a real-world situation (when does it stop?).', 'Keep it sharp: do the stretch problems in Domain and range from a graph (parabolas, ∪).']
  };
  var LINK = { func: ['f1', 'f2', 'f3', 'f3'], eval: ['e1', 'e3', 'e4', 'e4'], dr: ['d1', 'd2', 'd3', 'd2'] };

  /* ---------------- the completed task sheet (student page and teacher prints) ---------------- */
  CU3.sheet = function (o) {   // o: { name, cls, when, seed, res, mins, link }
    var L = CU3.levels(o.seed, o.res), box = el('div', { 'class': 'ts3' });
    box.appendChild(el('div', { 'class': 'ts3h' }, [
      el('div', {}, [el('div', { 'class': 'ts3k', text: 'Grade 8 Math · Unit 3 Functions and Graphing · Criterion C1' }), el('div', { 'class': 'ts3t', text: 'Unit 3 Check: my task sheet' })]),
      el('div', { 'class': 'ts3who' }, [el('div', {}, [el('b', { text: 'Name: ' }), o.name || '']), el('div', {}, [el('b', { text: 'Class: ' }), o.cls || '']), el('div', {}, [el('b', { text: 'Date: ' }), o.when || ''])])
    ]));
    box.appendChild(el('p', { 'class': 'ts3eu' }, [el('b', { text: 'I can ' }), 'interpret key features of functions, such as domain and range, in various contexts · apply functions to model real-world problems · interpret inputs and outputs of various function types.']));
    var tb = el('table', { 'class': 'ts3r' }), hr = el('tr', {}, [el('th', { text: 'Success criteria' })].concat(['Limited', 'Emerging', 'Developed', 'Deep'].map(function (x) { return el('th', { text: x }); })));
    tb.appendChild(hr);
    SECS.forEach(function (S, i) {
      var lv = L.lv[i], tr = el('tr', {});
      tr.appendChild(el('td', { 'class': 'sc' }, [el('b', { text: (i + 1) + '. ' + S.sc }), el('div', { 'class': 'ts3why', text: CU3.reason(L.t[i], lv) }), el('div', { 'class': 'ts3lv l' + lv, text: lv ? 'My level: ' + LV[lv] : 'Not finished' })]));
      S.rub.forEach(function (d, k) { tr.appendChild(el('td', { 'class': 'rc' + (lv === k + 1 ? ' on' : '') }, [lv === k + 1 ? el('span', { 'class': 'tick', text: '✓ ' }) : null, d].filter(Boolean))); });
      tb.appendChild(tr);
    });
    box.appendChild(el('div', { 'class': 'scroll' }, [tb]));
    box.appendChild(el('div', { 'class': 'ts3o' }, [el('b', { text: 'Overall C1 level (best fit): ' }), el('span', { 'class': 'ts3lv big l' + L.c1, text: L.c1 ? LV[L.c1] : 'Not finished' }), el('span', { 'class': 'muted', text: L.c1 ? '  The level that appears most often across the three criteria (the middle one if all three differ).' : '' })]));
    box.appendChild(el('p', { 'class': 'ts3why', text: 'How levels work: Part A questions are worth 1 point, Part B 2 points and Part C 3 points, so 10 points for each criterion. Limited 0 to 1 · Emerging 2 to 5 · Developed 6 to 8 · Deep 9 to 10.' }));
    var nx = el('div', { 'class': 'ts3n' }, [el('b', { text: 'My next steps before the paper test' })]), ul = el('ul', {});
    SECS.forEach(function (S, i) {
      var lv = Math.max(1, L.lv[i]), sk = LINK[S.id][lv - 1];
      ul.appendChild(el('li', {}, [el('b', { text: S.short + ': ' }), NEXT[S.id][lv - 1] + ' ', o.link === false ? null : el('a', { href: 'review-u3.html#' + sk, text: 'Open it →' })].filter(Boolean)));
    });
    nx.appendChild(ul); box.appendChild(nx);
    return box;
  };

  /* ---------------- saving, and the summary the class Sheet keeps ---------------- */
  function b36(n, len) { var s = Math.max(0, Math.floor(n)).toString(36); while (s.length < len) s = '0' + s; return s.slice(-len); }
  function let26(n, len) { n = Math.max(0, Math.floor(n)); var s = ''; for (var i = 0; i < len; i++) { s = String.fromCharCode(97 + n % 26) + s; n = Math.floor(n / 26); } return s; }
  function un26(s) { var n = 0; for (var i = 0; i < s.length; i++) n = n * 26 + (s.charCodeAt(i) - 97); return n; }
  CU3.summary = function (a) {
    var L = CU3.levels(a.seed, a.res), its = CU3.items(a.seed), levels = [];
    SECS.forEach(function (S, i) { levels.push({ id: S.id, tier: TIER[L.lv[i]], name: S.short, done: L.lv[i] >= 3 }); });
    levels.push({ id: 'C1', tier: TIER[L.c1], name: 'C1 overall', done: L.c1 >= 3 });
    SECS.forEach(function (S, si) { levels.push({ id: 'r' + S.id, tier: its.map(function (it, i) { return it.sec === si ? (a.res[i] === 1 ? 'y' : a.res[i] === 0 ? (a.skip && a.skip[i] ? 's' : 'n') : 'x') : ''; }).join(''), done: false }); });
    var secs = Math.round(((a.end || Date.now()) - a.t0) / 1000);
    levels.push({ id: 'T' + b36(a.t0 / 60000, 6) + b36(a.seed % 36, 1), tier: (a.end ? 'd' : 'r') + let26(Math.min(17575, secs), 3) + let26(Math.min(25, a.reloads || 0), 1), done: false });
    var right = a.res.filter(function (x) { return x === 1; }).length, n = a.res.filter(function (x) { return x != null; }).length;
    return { levels: levels, levelsDone: L.lv.filter(function (x) { return x >= 3; }).length, levelsTotal: 3, coreDone: right, coreTotal: n, standard: L.c1 >= 3, specials: [], assisted: 0, tickets: 0 };
  };
  // back from a class row's levels text: { done, t0, secs, res per section (y/n/s/x), lv, c1 }
  CU3.decode = function (text) {
    var o = { ok: false, lv: [0, 0, 0], c1: 0, rs: {}, done: false };
    String(text || '').split(' ').forEach(function (tok) {
      var m = tok.match(/^([A-Za-z0-9]+)\.([a-z]*):(.)$/); if (!m) return;
      var id = m[1], tier = m[2], k = SECS.map(function (S) { return S.id; }).indexOf(id);
      if (k >= 0) { o.lv[k] = TIER.indexOf(tier) > 0 ? TIER.indexOf(tier) : 0; return; }
      if (id === 'C1') { o.c1 = Math.max(0, TIER.indexOf(tier)); return; }
      if (id[0] === 'r') { o.rs[id.slice(1)] = tier; return; }
      if (id[0] === 'T') { o.ok = true; o.t0 = parseInt(id.slice(1, 7), 36) * 60000; o.done = tier[0] === 'd'; o.secs = un26(tier.slice(1, 4)); o.reloads = un26(tier[4] || 'a'); }
    });
    o.counts = SECS.map(function (S) { var s = o.rs[S.id] || '', c = { A: 0, B: 0, C: 0, n: 0 }; for (var i = 0; i < s.length; i++) { var part = i < 3 ? 'A' : i < 5 ? 'B' : 'C'; if (s[i] !== 'x') c.n++; if (s[i] === 'y') c[part]++; } return c; });
    // re-level from the saved answers, so attempts saved under the old rule show the current one
    if (o.done && o.counts.every(function (c) { return c.n === 6; })) { o.lv = o.counts.map(function (c) { return levelOf(c, true); }); o.c1 = CU3.overall(o.lv); }
    return o;
  };
})();
