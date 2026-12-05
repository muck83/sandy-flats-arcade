/* Sandy Flats: Unit 4 Check, a 15-minute online check for Unit 4, Linear Systems (Criterion C1).
   It has the paper's shape: three sections (one per success criterion), each with Part A (3 questions), Part B (2) and
   Part C (1), 18 questions in all. Questions come from the Unit 4 Review's generators (review-u4.js), with a seed, so a
   reload rebuilds the same test. No feedback until the end; then the student sees their completed task sheet: a level
   for each success criterion, worked out with the leveling guide's formative rule, and one best-fit C1 level.
     Limited     0-1 Part A right
     Emerging    2-3 Part A, and 0-1 Part B
     Developed   2-3 Part A, and 2 Part B
     Deep        Developed, plus Part C right
     Overall C1: the level that appears most often across the three criteria; if all three differ, the middle one.
   An item with parts counts as right only when every part is right. Results save like a game under g85, so they sync
   to the class Sheet; check-u4-teacher.html reads them. Built from check-u3.js (same rule, same summary format). */
(function () {
  'use strict';
  var SFA = window.SFA, el = SFA.el, R3 = window.SFA_REVIEW4, KEY = 'g85', MINUTES = 15;
  var CU3 = window.CU4 = { KEY: KEY, MINUTES: MINUTES };
  var LV = CU3.LV = ['Incomplete', 'Limited', 'Emerging', 'Developed', 'Deep'];
  var CODE = CU3.CODE = ['INC', 'LM', 'EMG', 'DEV', 'DEP'];
  var TIER = ['none', 'limited', 'emerging', 'devel', 'deep'];

  // the three sections, in the paper's order. Part C picks one of its options from the seed.
  var SECS = CU3.SECS = [
    { id: 'eq', short: 'Linear equations', title: 'Solve linear equations', sc: 'Solve linear equations in one variable, and tell if an equation has one, no or infinitely many solutions.',
      A: [['q1', 0, 'one'], ['q2', 0, 'over'], ['q3', 0, 'none']], B: [['q1', 1, 'both'], ['q2', 1, 'dec']], C: [['q3', 1, 'inf'], ['q3', 1, 'one'], ['q2', 1, 'two']],
      rub: ['Begins to solve simple linear equations; accuracy is developing and will improve with continued practice.', 'Applies appropriate strategies to simple, familiar equations and sometimes reaches correct solutions; consistency and accuracy are improving.', 'Effectively solves linear equations, including brackets, fractions and decimals, in most problems, usually arriving at correct solutions.', 'Skillfully selects, adapts, and transfers equation-solving strategies to unfamiliar problems, including identifying one, no or infinitely many solutions.'] },
    { id: 'sys', short: 'Solve systems', title: 'Solve systems', sc: 'Solve systems of linear equations by graphing, substitution and elimination.',
      A: [['s1', 0, null], ['s2', 0, null], ['s3', 0, 'easy']], B: [['s4', 0, null], ['s3', 1, 'solve']], C: [['s4', 1, 'mult']],
      rub: ['Begins to test and solve simple systems; accuracy is developing and will improve with continued practice.', 'Applies appropriate strategies to simple, familiar systems and sometimes reaches correct solutions; consistency and accuracy are improving.', 'Effectively solves systems by graphing, substitution and elimination in most problems, usually arriving at correct solutions.', 'Skillfully selects, adapts, and transfers methods for solving systems to unfamiliar problems.'] },
    { id: 'app', short: 'Analyse and apply', title: 'Analyse and apply systems', sc: 'Analyse systems (how many solutions) and use them to solve real-world problems.',
      A: [['a1', 0, 'one'], ['a1', 0, 'none'], ['a2', 0, 'total']], B: [['a1', 1, 'inf'], ['a3', 0, null]], C: [['a2', 1, 'more'], ['a3', 1, null], ['a1', 1, 'k']],
      rub: ['Begins to recognise the number of solutions and to set up simple systems from contexts; accuracy is developing.', 'Applies appropriate strategies to simple, familiar contexts and sometimes reaches correct solutions; consistency and accuracy are improving.', 'Effectively analyses systems and writes and solves systems for real-world problems in most familiar contexts, usually arriving at correct solutions.', 'Skillfully selects, adapts, and transfers knowledge of systems to unfamiliar problems and decisions.'] }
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

  /* ---------------- levels, with the leveling guide's formative rule ---------------- */
  // res: array of 18 results (1 right, 0 wrong or skipped, undefined not reached)
  CU3.tally = function (seed, res) {
    var its = CU3.items(seed), t = SECS.map(function () { return { A: 0, B: 0, C: 0, n: 0 }; });
    its.forEach(function (it, i) { if (res[i] != null) t[it.sec].n++; if (res[i] === 1) t[it.sec][it.part]++; });
    return t;
  };
  function levelOf(c, complete) {
    if (!complete) return 0;
    if (c.A <= 1) return 1;
    if (c.B <= 1) return 2;
    return c.C >= 1 ? 4 : 3;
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
    var s = 'Part A ' + c.A + '/3 · Part B ' + c.B + '/2 · Part C ' + c.C + '/1. ';
    if (!L) return s + 'Not finished.';
    if (L === 1) return s + 'Limited: 0 or 1 Part A right.';
    if (L === 2) return s + 'Emerging: Part A secure, Part B not yet (0 or 1 of 2)' + (c.C ? '. Part C right: a strength, but Deep sits on top of a secure Part B.' : '.');
    if (L === 3) return s + 'Developed: Part A secure and both Part B right.';
    return s + 'Deep: Developed, plus Part C right.';
  };
  var NEXT = {
    eq: ['Start with Equations with brackets in the Unit 4 Review: open the brackets by multiplying every term.', 'Practise Part B style: brackets on both sides, and decimals (multiply every term by 10).', 'Try Part C style problems: One, none or infinitely many solutions, and equations with two fractions.', 'Keep it sharp: do the stretch problems in One, none or infinitely many solutions, and explain each answer.'],
    sys: ['Start with Is it a solution of the system?: test the point in both equations.', 'Practise Part B style: Solve a system by elimination, and substitution when you solve for x first.', 'Try Part C style problems: elimination when you must multiply an equation first.', 'Keep it sharp: do the stretch problems in Solve a system by elimination.'],
    app: ['Start with How many solutions does a system have?: compare the slopes and the y-intercepts.', 'Practise Part B style: equations in other forms, and Break-even: choose the better option.', 'Try Part C style problems: "more than" word problems, break-even decisions, and finding k for no solution.', 'Keep it sharp: do the stretch problems in Write and solve a system from a story.']
  };
  var LINK = { eq: ['q1', 'q2', 'q3', 'q3'], sys: ['s1', 's4', 's4', 's4'], app: ['a1', 'a3', 'a2', 'a2'] };

  /* ---------------- the completed task sheet (student page and teacher prints) ---------------- */
  CU3.sheet = function (o) {   // o: { name, cls, when, seed, res, mins, link }
    var L = CU3.levels(o.seed, o.res), box = el('div', { 'class': 'ts3' });
    box.appendChild(el('div', { 'class': 'ts3h' }, [
      el('div', {}, [el('div', { 'class': 'ts3k', text: 'Grade 8 Math · Unit 4 Linear Systems · Criterion C1' }), el('div', { 'class': 'ts3t', text: 'Unit 4 Check: my task sheet' })]),
      el('div', { 'class': 'ts3who' }, [el('div', {}, [el('b', { text: 'Name: ' }), o.name || '']), el('div', {}, [el('b', { text: 'Class: ' }), o.cls || '']), el('div', {}, [el('b', { text: 'Date: ' }), o.when || ''])])
    ]));
    box.appendChild(el('p', { 'class': 'ts3eu' }, [el('b', { text: 'I can ' }), 'solve linear equations and tell how many solutions they have · solve systems by graphing, substitution and elimination · write and solve systems to make decisions in real-world problems.']));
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
    var nx = el('div', { 'class': 'ts3n' }, [el('b', { text: 'My next steps before the paper test' })]), ul = el('ul', {});
    SECS.forEach(function (S, i) {
      var lv = Math.max(1, L.lv[i]), sk = LINK[S.id][lv - 1];
      ul.appendChild(el('li', {}, [el('b', { text: S.short + ': ' }), NEXT[S.id][lv - 1] + ' ', o.link === false ? null : el('a', { href: 'review-u4.html#' + sk, text: 'Open it →' })].filter(Boolean)));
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
    return o;
  };
})();
