/* Sandy Flats: Unit 3 Check, the adaptive official check for Unit 3 Part 1, Functions (Criterion C1).
   This file is the engine (no page drawing): the item bank, the adaptive rule, the scoring and the compact summary
   that reaches the teacher dashboard. check-u3-app.js draws the student test; check-u3-teacher.html reads the class.
   Both load this file, so a student's levels are worked out the same way on both pages. It is the Unit 2 Check's
   engine (check-u2.js) with Unit 3's skills: the two units' checks work, save and report the same way.

   The ten skills and three success criteria are the Unit 3 Review's (review-u3.js), and every question comes from the
   review's own generators, with a seed. Every skill has four levels of question: 1 Foundation · 2 Emerging-level ·
   3 Developed-level (the unit goal) · 4 Deep-level (like the review's stretch problems and the paper's Part C).

   ADAPTIVE RULE (a staircase). Each success criterion starts at level 2. A right answer moves that criterion's
   staircase up one level, a wrong answer (or "I don't know yet") moves it down one. The first question on a skill is
   asked at its criterion's current level; after that the skill has its own staircase from its last question.
   COVERAGE. Questions 1-10 visit all ten skills once, 11-20 visit them all again, in an order that mixes the three
   criteria. After that the test goes back to the skill it knows least about.
   SCORING. Each answer updates an estimate of the student's level (an EAP estimate under a simple item response
   model: chance of a right answer rises with student level minus question level, with an allowance for lucky
   guesses on tap-to-choose questions). Estimates are reported on the rubric scale, with a scale score of
   500 + 100 x estimate (cut scores 450 Emerging, 550 Developed, 650 Deep) and a plus-or-minus. With too few answers
   the report says "not enough evidence" instead of guessing.
   Results save like a game, under their own keys (below), so they sync and reach the dashboard. The 20-minute quick
   check (check-u3-quick.js, key g83) is separate. */
(function () {
  'use strict';
  var R3 = window.SFA_REVIEW3;
  var CU = window.CU3 = { v: 1, KEY: 'g22' };
  /* Each Check the teacher runs (Check 1 to 10) saves under its own key, so a new Check never replaces an earlier one's
     results. The open session says which Check it is. */
  CU.KEYS = ['g22', 'g23', 'g24', 'g25', 'g26', 'g27', 'g28', 'g29', 'g30', 'g76'];   // Check 1 to 10
  // a practice check: the student starts it themselves (10, 20 or 30 minutes), any time; it saves apart from the real Checks
  CU.PRACTICE = 'p'; CU.PRACTICE_KEY = 'g77';
  CU.keyFor = function (n) { return n === CU.PRACTICE ? CU.PRACTICE_KEY : CU.KEYS[n] || CU.KEYS[0]; };
  CU.ALL_KEYS = CU.KEYS.concat([CU.PRACTICE_KEY]);
  CU.UNIT = 3;   // the unit the teacher's open session must name for this page to start

  /* ---------------- numbers (the same rules as the review) ---------------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function F(n, d) { d = d == null ? 1 : d; if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return [n / g, d / g]; }
  function fs(f) { return (f[0] < 0 ? '−' : '') + Math.abs(f[0]) + (f[1] === 1 ? '' : '/' + f[1]); }
  function feq(a, b) { return !!a && !!b && a[0] * b[1] === b[0] * a[1]; }
  function fv(f) { return f[0] / f[1]; }
  function fadd(a, b) { return F(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); }
  function fmul(a, b) { return F(a[0] * b[0], a[1] * b[1]); }
  function parse(s) {
    if (/\d\s+[\d.\/]/.test(String(s == null ? '' : s))) return null;   // "1 1/2" or "3 4": unreadable, not 11/2 or 34
    s = String(s == null ? '' : s).trim().replace(/[−–—]/g, '-').replace(/\s+/g, '').replace(/^\+/, '').replace(/^\$/, '');
    if (!s) return null;
    var m = s.match(/^(-?)\(?(-?\d+)\)?\/\(?(-?\d+)\)?$/);
    if (m) { var d = +m[3]; if (!d) return null; return F((m[1] ? -1 : 1) * +m[2], d); }
    if (/^-?\d*\.?\d+$/.test(s)) { var p = s.split('.'), k = p[1] ? p[1].length : 0; if (k > 6) return null; var den = Math.pow(10, k); return F(Math.round(parseFloat(s) * den), den); }
    return null;
  }
  function ng(n) { return n < 0 ? '−' + (-n) : String(n); }
  function par(n) { return n < 0 ? '(−' + (-n) + ')' : String(n); }
  function co(f, v, first) {
    if (typeof f === 'number') f = F(f);
    var n = f[0], d = f[1]; if (n === 0) return '';
    var a = Math.abs(n), body = v ? (d === 1 ? (a === 1 ? '' : a) : '(' + a + '/' + d + ')') + v : (d === 1 ? String(a) : a + '/' + d);
    return first ? (n < 0 ? '−' : '') + body : (n < 0 ? ' − ' : ' + ') + body;
  }
  function lineEq(m, b) { if (typeof m === 'number') m = F(m); if (typeof b === 'number') b = F(b); var s = co(m, 'x', true), t = co(b, '', !s); return 'y = ' + (s + t || '0'); }
  function stdEq(A, B, C) { var s = co(A, 'x', true), t = co(B, 'y', !s); return s + t + ' = ' + ng(C); }
  function pt(x, y) { return '(' + ng(x) + ', ' + ng(y) + ')'; }
  function I(s) { return '[[' + s + ']]'; }   // text inside [[ ]] is drawn as ink (a picture), not as selectable text
  function yOn(L, x) { return fadd(fmul(L.m, F(x)), L.b); }
  function onLine(L, x, y) { return feq(yOn(L, x), F(y)); }
  function through(x1, y1, x2, y2) { var m = F(y2 - y1, x2 - x1); return { m: m, b: fadd(F(y1), fmul(m, F(-x1))) }; }
  function stdIs(A, B, C, m, b) { return B !== 0 && feq(F(-A, B), m) && feq(F(C, B), b); }
  CU.num = { F: F, fs: fs, feq: feq, fv: fv, parse: parse, ng: ng, lineEq: lineEq, stdEq: stdEq };

  /* ---------------- seeded randomness: the same seed always gives the same test ---------------- */
  function hash(s) { s = String(s); var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return h >>> 0; }
  function rng(seed) {
    var a = seed >>> 0;
    function f() { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    var R = { f: f };
    R.i = function (lo, hi) { return lo + Math.floor(f() * (hi - lo + 1)); };
    R.nz = function (lo, hi) { var v; do v = R.i(lo, hi); while (!v); return v; };
    R.pick = function (arr) { return arr[Math.floor(f() * arr.length)]; };
    R.shuffle = function (arr) { arr = arr.slice(); for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)), t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; };
    return R;
  }
  CU.hash = hash; CU.rng = rng;

  /* ---------------- skills and criteria (ids are the review's) ---------------- */
  var CRIT = CU.CRIT = [
    { id: 'func', short: 'Identify functions', name: 'Identify whether a relationship is a function using graphs, tables, ordered pairs and mappings', strand: 'C1 · Success criterion 1', skills: ['f1', 'f2', 'f3'] },
    { id: 'eval', short: 'Evaluate f(x)', name: 'Evaluate functions using f(x) notation, equations, tables and graphs', strand: 'C1 · Success criterion 2', skills: ['e1', 'e2', 'e3', 'e4'] },
    { id: 'dr', short: 'Domain and range', name: 'Identify and write the domain and range of a function using interval notation', strand: 'C1 · Success criterion 3', skills: ['d1', 'd2', 'd3'] }
  ];
  var NAMES = { f1: 'Ordered pairs and tables', f2: 'Mappings and graphs', f3: 'Functions in context and missing values', e1: 'Evaluate f(x) from a rule', e2: 'Read f(x) from a table or graph', e3: 'Find x when f(x) = a value', e4: 'Function notation in context and harder rules', d1: 'Interval notation and listing domain and range', d2: 'Domain and range from a graph', d3: 'Domain and range in a real-world situation' };
  var SK = CU.SK = [], CRIT_OF = {};
  CRIT.forEach(function (c) { c.skills.forEach(function (id) { CRIT_OF[id] = c.id; SK.push({ id: id, name: (R3 && R3.T && R3.T[id] && R3.T[id].name) || NAMES[id], crit: c.id }); }); });
  var IDS = CU.IDS = SK.map(function (s) { return s.id; });
  CU.LV = ['Not enough evidence', 'Limited', 'Emerging', 'Developed', 'Deep'];
  CU.DNAME = ['', 'Foundation', 'Emerging-level', 'Developed-level', 'Deep-level'];
  /* Unit 3 has no optional topics (the Unit 2 Check can leave out inequalities); these keep the same calls working. */
  var TOPICS = CU.TOPICS = [];
  CU.REASON_BIT = 0;
  CU.ALL_TOP = 0;
  function offFor() { return {}; }
  CU.uses = function () { return true; };
  CU.active = function () { return IDS.slice(); };
  CU.topText = function () { return ''; };

  /* ---------------- question parts ----------------
     kinds: num (typed numbers), mc (tap one option), row (tap a row of the table or a line of working),
     point (tap a grid point), line (tap two grid points), order (put lines in order), ineq (style and shade a boundary),
     multi (several of these answered together). */
  function mcPart(R, q, opts, n) {
    var seen = {}, list = [];
    opts.forEach(function (o) { if (!o) return; var k = o.t != null ? 't' + o.t : 'g' + JSON.stringify(o.g); if (seen[k]) return; seen[k] = 1; list.push(o); });
    var right = list.filter(function (o) { return o.ok; }), wrong = list.filter(function (o) { return !o.ok; });
    if (right.length !== 1 || wrong.length < 2) return null;
    var use = R.shuffle([right[0]].concat(wrong.slice(0, (n || 4) - 1)));
    return { kind: 'mc', q: q, opts: use.map(function (o) { return o.t != null ? o.t : { g: o.g }; }), truth: use.map(function (o) { return !!o.ok; }), ans: use.indexOf(right[0]) };
  }
  function numPart(q, labs, ans, check) { return { kind: 'num', q: q, labs: labs, ans: ans, check: check || null }; }

  function checkPart(p, r) {
    var i;
    if (r == null) return false;
    if (p.kind === 'num') { var v = (r || []).map(parse); if (v.length !== p.ans.length || v.some(function (x) { return !x; })) return false; return p.check ? !!p.check(v) : v.every(function (x, k) { return feq(x, p.ans[k]); }); }
    if (p.kind === 'mc' || p.kind === 'row') return r === p.ans;
    if (p.kind === 'point') return !!r && Number.isInteger(r.x) && Number.isInteger(r.y) && !!p.ok(r.x, r.y);
    if (p.kind === 'line') return Array.isArray(r) && r.length === 2 && !(r[0].x === r[1].x && r[0].y === r[1].y) && onLine(p.line, r[0].x, r[0].y) && onLine(p.line, r[1].x, r[1].y);
    if (p.kind === 'order') { if (!Array.isArray(r) || r.length !== p.ans.length) return false; for (i = 0; i < r.length; i++) if (r[i] !== p.ans[i]) return false; return true; }
    if (p.kind === 'ineq') return !!r && r.solid === p.ans.solid && r.above === p.ans.above;
    if (p.kind === 'multi') return Array.isArray(r) && p.subs.every(function (s, k) { return checkPart(s, r[k]); });
    // Unit 3: a typed list (the text the student typed) and interval notation (one list of pieces per box)
    if (p.kind === 'set') { var sv = R3.parseSet(r); return !!sv && R3.setEq(sv, p.ans); }
    if (p.kind === 'iv') return Array.isArray(r) && r.length === p.ans.length && r.every(function (x, k) { return Array.isArray(x) && x.length === p.ans[k].length && x.every(Boolean) && R3.ivEq(x, p.ans[k]); });
    return false;
  }
  // the right response to a part (used by the self-check, the simulated students and the teacher's answer key)
  function keyOf(p) {
    if (p.kind === 'num') return p.key || p.ans.map(fs);
    if (p.kind === 'mc' || p.kind === 'row') return p.ans;
    if (p.kind === 'point') return p.key;
    if (p.kind === 'line') return p.key;
    if (p.kind === 'order') return p.ans.slice();
    if (p.kind === 'ineq') return { solid: p.ans.solid, above: p.ans.above };
    if (p.kind === 'multi') return p.subs.map(keyOf);
    if (p.kind === 'set') return p.ans.map(setItem).join(', ');
    if (p.kind === 'iv') return JSON.parse(JSON.stringify(p.ans));
    return null;
  }
  // a wrong response of the same shape (for the self-check and the simulated students)
  function wrongOf(p) {
    if (p.kind === 'num') return p.ans.map(function (a) { return fs(F(a[0] + a[1], a[1])); });
    if (p.kind === 'mc') return (p.ans + 1) % p.opts.length;
    if (p.kind === 'row') return (p.ans + 1) % p.n;
    if (p.kind === 'point') { for (var x = -8; x <= 8; x++) for (var y = -8; y <= 8; y++) if (!p.ok(x, y)) return { x: x, y: y }; return null; }
    if (p.kind === 'line') return [{ x: p.key[0].x, y: p.key[0].y }, { x: p.key[1].x, y: p.key[1].y + 1 }];
    if (p.kind === 'order') return p.ans.slice().reverse();
    if (p.kind === 'ineq') return { solid: !p.ans.solid, above: p.ans.above };
    if (p.kind === 'multi') return p.subs.map(wrongOf);
    if (p.kind === 'set') return p.ans.map(setItem).concat(['99']).join(', ');
    if (p.kind === 'iv') { var w = JSON.parse(JSON.stringify(p.ans)); w[0][0].ac = !w[0][0].ac; return w; }
    return null;
  }
  function partGuess(p) {
    if (p.kind === 'mc') return 1 / p.opts.length; if (p.kind === 'row') return 1 / p.n; if (p.kind === 'ineq') return .25;
    if (p.kind === 'order') { var f = 1; for (var i = 2; i <= p.ans.length; i++) f *= i; return 1 / f; }
    if (p.kind === 'multi') return p.subs.reduce(function (a, s) { return a * partGuess(s); }, 1);
    return 0;
  }
  function setItem(a) { return typeof a === 'number' ? ng(a) : fs(a); }   // the review lists set answers as plain numbers
  CU.checkPart = checkPart; CU.keyOf = keyOf; CU.wrongOf = wrongOf;

  /* ---------------- the item bank: the review's own generators, four levels per skill ----------------
     LEVELS[skill][level - 1] lists the generator calls for that level, as [stretch?, variant, options]; the seed picks
     one. The variants are the review's (review-u3.js), and the levels follow the paper formative: Part A style is
     Emerging-level, Part B style Developed-level, Part C style Deep-level.
     options.keep: which final steps to ask (by number). options.dom: ask only the domain box of an interval answer.
     options.frac: the stopping time must be a fraction (a harder real-world problem). options.whole: no fractions in the
     answer (Developed level and below match the summative's whole-number answers).
     Levels follow the Unit 3 Part 1 summative's Parts: no quadratics; fraction answers only at Deep; f(½) style inputs from
     Developed; the story two-parter, x = a and y = b, and a rule from two values sit where the summative puts them. */
  var LEVELS = CU.LEVELS = {
    f1: [[[0, 'set']], [[0, 'table']], [[1, 'set'], [1, 'table']], [[1, 'no']]],
    f2: [[[0, 'map']], [[0, 'graph']], [[1, 'map']], [[1, 'graph'], [1, 'nopts']]],
    f3: [[[0, 'ctx']], [[0, 'ctx']], [[0, 'ctx'], [1, 'missing']], [[1, 'change'], [0, 'xy']]],
    e1: [[[0, 'pos']], [[0, 'neg']], [[1, 'negzero'], [1, 'frac']], [[1, 'frac']]],
    e2: [[[0, 'table']], [[0, 'graph']], [[1, 'table']], [[1, 'graph']]],
    e3: [[[0, 'table']], [[0, 'graph']], [[0, 'eq'], [0, 'both']], [[1, 'eqfrac']]],
    e4: [[[0, 'ctx', { keep: [0] }]], [[0, 'ctx', { keep: [0] }]], [[0, 'ctx']], [[1, 'shift'], [1, 'two']]],
    d1: [[[0, 'set']], [[0, 'ineq']], [[1, 'ineq']], [[1, 'line']]],
    d2: [[[0, 'seg']], [[0, 'open'], [0, 'ray']], [[1, 'line'], [1, 'para']], [[1, 'union']]],
    d3: [[[0, null, { dom: 1 }]], [[0, null, { whole: 1 }]], [[1, null, { whole: 1 }]], [[1, null, { frac: 1 }]]]
  };
  var EXP = [0, 45, 60, 90, 120];   // seconds a question usually takes, by level (plus 25 for every extra part)
  function strip(h) { return String(h || '').replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'); }
  // an option's text: maths (the review's <span class="m">) becomes ink, other markup goes
  function txt(h) { return strip(String(h == null ? '' : h).replace(/<span class="m">([\s\S]*?)<\/span>/g, '[[$1]]')).replace(/\s+/g, ' ').trim(); }
  // The review's guided prompts can show the working ("Finish: 12 − 2 = ?"). Those ask by the box label instead.
  var LEAK = /^(Finish|Now (add|subtract)|Divide both|Which numbers squared|Multiply)/;
  function plainQ(q, labs) {
    var t = strip(q).replace(/\s+/g, ' ').trim();
    if (!/\d/.test(t)) return q;
    var lab = labs && labs[0] ? String(labs[0]).replace(/\s*=\s*$/, '') : '';
    return lab ? 'What is ' + lab + '?' : 'Your answer:';
  }
  CU.plainQ = plainQ;
  function toPart(s, o, single) {
    var q = single ? String(s.q).replace(/^[ab]\. /, '') : s.q;
    if (s.type === 'num') { var labs = s.labs || [s.lab || 'Answer']; return { kind: 'num', q: LEAK.test(strip(q).trim()) ? plainQ(q, labs) : q, html: 1, labs: labs, ans: s.ans, check: s.check || null, key: s.check ? s.ans.map(fs) : null }; }
    if (s.type === 'mc') return { kind: 'mc', q: q, html: 1, opts: s.choices.map(txt), truth: s.choices.map(function (c, i) { return i === s.ans; }), ans: s.ans, yn: s.yn ? 1 : 0 };
    if (s.type === 'set') return { kind: 'set', q: q, html: 1, lab: s.lab || 'Answer', ans: s.ans, step: s };
    if (s.type === 'int') {
      var st = s;
      if (o.dom) { st = {}; for (var k in s) st[k] = s[k]; st.labs = [s.labs[0]]; st.ans = [s.ans[0]]; st.q = 'Domain (the inputs):'; }
      return { kind: 'iv', q: st.q, html: 1, labs: st.labs, ans: st.ans, step: st };
    }
    return null;
  }
  function hasFrac(p) { return p.kind === 'iv' && p.ans.some(function (L) { return L.some(function (pc) { return (Array.isArray(pc.a) && pc.a[1] !== 1) || (Array.isArray(pc.b) && pc.b[1] !== 1); }); }); }
  var G = {};
  IDS.forEach(function (sk) {
    G[sk] = function (R, d) {
      if (!R3 || !R3.T || !R3.T[sk]) return null;
      var c = R.pick(LEVELS[sk][d - 1]), o = c[2] || {}, g;
      R3.seed(Math.floor(R.f() * 4294967296) >>> 0);
      try { g = R3.T[sk].gen(!!c[0], c[1] || undefined); } finally { R3.seed(null); }
      var finals = g.steps.filter(function (s) { return s.final; });
      if (o.keep) finals = o.keep.map(function (k) { return finals[k]; });
      var parts = finals.map(function (s) { return toPart(s, o, finals.length === 1); });
      if (!parts.length || parts.some(function (p) { return !p; })) return null;
      if (o.frac && !parts.some(hasFrac)) return null;
      if (o.whole && parts.some(hasFrac)) return null;
      var stem = o.dom ? String(g.q).replace(/Write the domain and range for this situation/, 'Write the domain for this situation') : g.q;
      var shown = parts.map(function (p, i) { return p.kind === 'iv' && o.dom ? p.step : finals[i]; });
      return { stem: stem, html: 1, figHtml: g.fig || '', fig: null, exp: EXP[d] + 25 * (parts.length - 1), parts: parts,
        steps: g.steps.map(function (s) { return { q: s.q, why: s.why, final: !!s.final }; }),
        answer: shown.map(function (s) { return strip(R3.ansText(s)); }).join(';  '), verify: function () { return true; }, work: [] };
    };
  });

  /* ---------------- making one checked question ----------------
     validate: the right answer passes, a wrong one fails, and no text is broken. make tries new numbers until one passes. */
  function validate(it) {
    for (var i = 0; i < it.parts.length; i++) {
      var p = it.parts[i]; if (!p) return 'missing part';
      var key = keyOf(p); if (key == null || !checkPart(p, key)) return 'key does not pass (' + p.kind + ')';
      var w = wrongOf(p); if (w != null && checkPart(p, w)) return 'a wrong answer passes (' + p.kind + ')';
      if (p.kind === 'mc' && (p.opts.length < 2 || p.truth.filter(Boolean).length !== 1 || !p.truth[p.ans])) return 'mc options';
      if (p.kind === 'num' && p.ans.some(function (a) { return !isFinite(a[0]) || !isFinite(a[1]) || !Number.isInteger(a[0]) || !Number.isInteger(a[1]); })) return 'bad number';
    }
    if (/NaN|undefined|Infinity/.test(JSON.stringify([it.stem, it.parts.map(function (p) { return [p.q, p.opts, p.labs, p.lab]; })]))) return 'bad text';
    return '';
  }
  CU.validate = validate;
  CU.make = function (sk, d, seed) {
    if (!G[sk]) return null;
    for (var k = 0; k < 60; k++) {
      var it = null; try { it = G[sk](rng(hash(seed + '|' + sk + '|' + d + '|' + k)), d); } catch (e) { it = null; }
      if (it && !validate(it)) { it.skill = sk; it.d = d; it.tries = k; it.c = it.parts.reduce(function (a, p) { return a * partGuess(p); }, 1); return it; }
    }
    return null;
  };
  // the chance of a lucky right answer for a skill and level: tap-to-choose questions can be guessed, typed ones can't
  // (worked out from the item bank itself, so it always matches the questions)
  var GUESS = CU.GUESS = {};
  function guessOf(sk, d) {
    var g = GUESS[sk] || (GUESS[sk] = []);
    if (g[d - 1] == null) { var t = 0, n = 0; for (var k = 0; k < 8; k++) { var it = CU.make(sk, d, 'guess' + k); if (it) { t += it.c; n++; } } g[d - 1] = n ? Math.round(t / n * 100) / 100 : 0; }
    return g[d - 1];
  }
  CU.guessOf = guessOf;
  // Unit 3 has no work-it-out-on-paper questions: every question already comes from the review's own problems
  CU.paperOK = function () { return false; };
  CU.paper = function () { return null; };
  function paperSkills() { return []; }
  CU.paperSkills = paperSkills;

  /* ---------------- the adaptive rule ---------------- */
  // one round visits all ten skills, mixed so the three criteria take turns
  function order(seed, round, top) {
    var R = rng(hash(seed + '|round|' + round)), slots = [], off = offFor(top);
    CRIT.forEach(function (c) {
      var ids = R.shuffle(c.skills.filter(function (id) { return !off[id]; }));
      var n = ids.length; ids.forEach(function (id, k) { slots.push({ id: id, at: (k + .5) / n + (R.f() - .5) * .04 }); });
    });
    slots.sort(function (a, b) { return a.at - b.at; });
    return slots.map(function (s) { return s.id; });
  }
  CU.order = order;
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  // the level of the next question on a skill, from the answers so far
  function levelFor(log, sk) {
    var crit = CRIT_OF[sk], cl = 2, last = null;
    log.forEach(function (e) { if (CRIT_OF[e.s] === crit) cl = clamp(cl + (e.ok ? 1 : -1), 1, 4); if (e.s === sk) last = e; });
    return last ? clamp(last.d + (last.ok ? 1 : -1), 1, 4) : cl;
  }
  CU.levelFor = levelFor;
  CU.MAX_ITEMS = 40;
  // the next question: { i, s (skill), d (level), paper }
  CU.next = function (seed, log, canPaper, top) {
    var i = log.length, sk, act = CU.active(top), N = order(seed, 0, top).length;   // a round: every skill once
    if (i < 2 * N) sk = order(seed, Math.floor(i / N), top)[i % N];
    else {
      var sc = score(log), best = -1, R = rng(hash(seed + '|pick|' + i)), lastS = log[i - 1].s;
      act.forEach(function (id) { if (id === lastS) return; var e = sc.skill[id], v = e.se + (e.n < 3 ? .3 : 0) + R.f() * .05; if (v > best) { best = v; sk = id; } });
    }
    // canPaper: false (none), a number (at most that many: a short Check), or anything else (the usual three)
    var d = levelFor(log, sk), paper = 0, maxP = canPaper === false ? 0 : typeof canPaper === 'number' ? canPaper : 3;
    if (i < N && log.filter(function (e) { return e.p; }).length < maxP && paperSkills(seed).indexOf(sk) >= 0 && CU.paperOK(sk)) { paper = 1; d = d >= 4 ? 4 : 3; }
    return { i: i, s: sk, d: d, paper: paper };
  };

  /* ---------------- scoring ---------------- */
  var BD = [0, -2, -1, 0, 1], DISC = 1.2, CUTS = CU.CUTS = [-0.5, 0.5, 1.5];
  function pRight(th, d, c) { return c + (1 - c) / (1 + Math.exp(-DISC * (th - BD[d]))); }
  CU.pRight = pRight;
  function eap(items, mu, sd) {
    var num = 0, den = 0, sq = 0;
    for (var k = -45; k <= 45; k++) {
      var th = k / 10, w = Math.exp(-0.5 * Math.pow((th - mu) / sd, 2));
      for (var j = 0; j < items.length; j++) { var e = items[j], p = pRight(th, e.d, e.p ? 0 : guessOf(e.s, e.d)); w *= e.ok ? p : 1 - p; }
      num += th * w; sq += th * th * w; den += w;
    }
    var m = num / den; return { th: m, se: Math.sqrt(Math.max(0, sq / den - m * m)) };
  }
  function levelOf(th) { return th < CUTS[0] ? 1 : th < CUTS[1] ? 2 : th < CUTS[2] ? 3 : 4; }
  function scale(th) { return clamp(Math.round((500 + 100 * th) / 5) * 5, 200, 800); }
  CU.levelOf = levelOf; CU.scale = scale;
  // Limited..Deep need a minimum of evidence: 8 answers overall, 3 in a criterion, 2 on a skill. Below that the level is 0, "not enough evidence".
  var NEED = CU.NEED = { all: 8, crit: 3, skill: 2 };
  function score(log) {
    var out = { n: log.length, right: log.filter(function (e) { return e.ok; }).length, crit: {}, skill: {} };
    var o = eap(log, 0, 1.5);
    out.th = o.th; out.se = o.se; out.scale = scale(o.th); out.pm = Math.round(o.se * 100 / 5) * 5; out.level = log.length >= NEED.all ? levelOf(o.th) : 0;
    CRIT.forEach(function (c) {
      var its = log.filter(function (e) { return CRIT_OF[e.s] === c.id; }), e = eap(its, 0, 1.5);
      out.crit[c.id] = { n: its.length, right: its.filter(function (x) { return x.ok; }).length, th: e.th, se: e.se, scale: scale(e.th), pm: Math.round(e.se * 100 / 5) * 5, level: its.length >= NEED.crit ? levelOf(e.th) : 0 };
      c.skills.forEach(function (id) {
        // a skill has only a few answers, so its estimate leans on the criterion's; two plain-sense limits keep it readable:
        // every answer right = at least the level of the hardest question answered; every answer wrong = below the easiest one missed
        var si = its.filter(function (x) { return x.s === id; }), se = eap(si, e.th, 1), right = si.filter(function (x) { return x.ok; }).length;
        var top = si.reduce(function (a, x) { return x.ok ? Math.max(a, x.d) : a; }, 0), low = si.reduce(function (a, x) { return x.ok ? a : Math.min(a, x.d); }, 5), lv = levelOf(se.th);
        if (si.length && right === si.length) lv = Math.max(lv, top);
        if (si.length && right === 0) lv = Math.min(lv, Math.max(1, low - 1));
        out.skill[id] = { n: si.length, right: right, th: se.th, se: se.se, level: si.length >= NEED.skill ? lv : 0, top: top };
      });
    });
    return out;
  }
  CU.score = score;

  /* ---------------- how a result is shown ----------------
     span: the levels inside the ± (one standard error each way). When the ± crosses a cut score the honest result is a
     range, "Limited to Emerging", not one word. isShort: a 20-minute (or shorter) check, or fewer than 12 answers: shown to
     the student as a starting point. explain: one or two plain sentences on why the level is what it is. */
  CU.span = function (o) {
    if (!o || !o.level) return null;
    var lo = levelOf(o.th - o.se), hi = levelOf(o.th + o.se);
    lo = Math.min(lo, o.level); hi = Math.max(hi, o.level);
    return { lo: lo, hi: hi, text: lo === hi ? CU.LV[lo] : CU.LV[lo] + ' to ' + CU.LV[hi] };
  };
  CU.spanText = function (o) { var s = CU.span(o); return s ? s.text : CU.LV[0]; };
  // a 45-minute Check (the summative) always runs to time: no early stop when the results look settled
  CU.noEarlyStop = function (att) { return (LENS[att.lenIdx] || 35) >= 45 && att.code !== 'PRACT'; };
  CU.isShort = function (att) { return (LENS[att.lenIdx] || 35) <= 20 || (att.log || []).length < 12; };
  CU.explain = function (sc, log) {
    if (!log || !log.length) return '';
    var miss = log.filter(function (e) { return !e.ok; }), idk = log.filter(function (e) { return e.idk; }).length;
    var s = 'You got ' + sc.right + ' of ' + sc.n + ' right' + (idk ? ' (' + idk + ' were "I don\'t know yet", which counts as not right)' : '') + '. ';
    if (!miss.length) return s + 'Every answer was right.';
    var by = {}; miss.forEach(function (e) { var c = CRIT_OF[e.s]; by[c] = (by[c] || 0) + 1; });
    var worst = CRIT.filter(function (c) { return by[c.id]; }).sort(function (a, b) { return by[b.id] - by[a.id]; })[0];
    var easy = miss.filter(function (e) { return e.d <= 2; }).length >= miss.length / 2;
    s += (easy ? 'Most of the ones you missed were the earlier, easier steps' : 'Most of the ones you missed were the harder questions') + (worst ? ', especially in the ' + worst.short + ' questions' : '') + '. ';
    s += easy ? 'Your level depends on those steps more than on how many you got right, so start there: they unlock the rest.' : 'The easier steps are in place: the next steps below show what to work on to move up.';
    return s;
  };
  // "stable": two full rounds answered, and the overall estimate and every criterion estimate have settled
  CU.STABLE = { min: 20, se: 0.36, critSe: 0.72 };
  CU.stable = function (log, top) {
    if (log.length < 2 * order(0, 0, top).length) return false;   // two full rounds
    var s = score(log); if (s.se > CU.STABLE.se) return false;
    return CRIT.every(function (c) { return s.crit[c.id].se <= CU.STABLE.critSe; });
  };

  /* ---------------- feedback: what the student can do, and exactly how to improve ----------------
     For every skill, can[k] says what a student at level k+1 can do (each level matches the questions at that level
     in the item bank above), and next[k] says how to reach the level above: the method, the usual trap and an example.
     The student's finish screen and the printed task sheet both use CU.feedback, so they say the same thing. */
  var STRETCH = 'Keep it sharp: do the stretch problems for this skill in the Unit 3 Review, and explain each step out loud or to a classmate.';
  var FB = CU.FB = {
    f1: { can: ['You are starting to tell whether a short list of ordered pairs is a function.',
      'You can tell whether a table is a function by checking the inputs, and give the right reason.',
      'You can decide for longer lists and tables, even when an output repeats, and say why.',
      'You can name exactly which ordered pairs break a function.'],
      next: ['Look only at the inputs (the x-values) first. Circle any input that appears twice. If it has two different outputs, it is NOT a function.',
      'A repeated output is fine: {(1, 4), (2, 4)} is still a function. Only a repeated input with a different output breaks it. Check the reason, not just yes or no.',
      'When it is not a function, name the two ordered pairs that share an input, like (3, 1) and (3, 5). That is your proof.',
      STRETCH] },
    f2: { can: ['You are starting to read a mapping diagram: one arrow from each input means a function.',
      'You can use the vertical line test on a graph and explain your answer.',
      'You can judge bigger mappings, and know that two arrows landing on one output is still a function.',
      'You can prove a graph is not a function by giving two points with the same x-value.'],
      next: ['Count the arrows leaving each input. Every input needs exactly one. Two arrows from one input means NOT a function.',
      'Imagine a vertical line sliding across the graph. If it ever crosses the graph twice, it is not a function. Circles, sideways parabolas and vertical lines fail.',
      'To prove a graph is not a function, find one vertical line that crosses it twice, then name both points: (2, 3) and (2, −3).',
      STRETCH] },
    f3: { can: ['You are starting to decide whether a relationship in words is a function.',
      'You can decide whether two relationships in words are functions.',
      'You can judge relationships in words and find a missing value so a relation stays a function.',
      'You can explain why x = a is not a function and y = b is, and change a point so that no function could pass through the set.'],
      next: ['Ask: if I know the input, is there only one possible output? A person has one birthday (function). A birthday belongs to many people (not a function).',
      'In a puzzle, a repeated input must have the same output. If (2, 5) and (2, m) are both in a function, m must be 5. An input that appears once can have any output.',
      'To break a function, give a new point the same x-value as one you keep but a different y-value. The line x = 4 is vertical: one input, many outputs, so not a function. y = 4 is a function.',
      STRETCH] },
    e1: { can: ['You are starting to evaluate a rule like f(x) = 3x − 2 at a positive whole number.',
      'You can evaluate a rule at a negative number, using brackets.',
      'You can find f(0), f of a negative number and f of a fraction like f(1/2).',
      'You can evaluate rules at any fraction input, positive or negative.'],
      next: ['f(4) means put 4 in for x. Write the rule again with (4) in place of x, multiply first, then add or subtract: f(4) = 3(4) − 2 = 10.',
      'Put negative inputs in brackets: f(−3) = 3(−3) − 2 = −9 − 2 = −11. f(0) is just the number on its own, because the x-term is 0. For f(1/2), multiply first: 4 × 1/2 = 2.',
      'Negative fractions work the same way: 6 × (−3/2) = −9. Multiply first, keep the sign, then add or subtract.',
      STRETCH] },
    e2: { can: ['You are starting to read a value of f(x) from a table.',
      'You can read f(x) from a graph: go to x on the x-axis, then up or down to the graph.',
      'You can read tables where x jumps by 2 or 3, and add two values of f.',
      'You can read values from curved graphs like parabolas.'],
      next: ['g(2) means: find 2 in the x-row, then read the number under it. It is an output, not an input.',
      'On a graph, h(2) is the height of the graph at x = 2. Go to 2 on the x-axis, then straight up or down to the graph, and read the y-value.',
      'Check the x-row carefully: it may jump by 2 or 3. For a curve, the same height can happen at two x-values, so read the exact point asked for.',
      STRETCH] },
    e3: { can: ['You are starting to find the input for a given output in a table.',
      'You can read the input for a given output from a graph.',
      'You can solve f(x) = a value for a linear rule, and find inputs from a rule and from a graph.',
      'You can solve f(x) = a value when the answer is a fraction.'],
      next: ['f(x) = 13 means the output is 13. Find 13 in the f(x) row of the table, then read the x above it. On a graph, find 13 on the y-axis, go across to the line, and read x.',
      'Set the rule equal to the output and solve: 3x − 2 = 13, so 3x = 15 and x = 5. Check by putting 5 back in.',
      'If the division does not come out even, leave a fraction: 3x = 7 gives x = 7/3. Check by putting it back in the rule.',
      STRETCH] },
    e4: { can: ['You are starting to use function notation in a story, like C(8) for the cost of 8 km.',
      'You can evaluate a function in a story, like C(8).',
      'You can tell whether a story question gives you the input or the output, and solve both kinds.',
      'You can put an expression like (a + 2) into a rule and simplify it, and work out a linear rule from two values.'],
      next: ['In C(d) = 2.5d + 4, d is the input (distance) and C(d) is the output (cost). C(8) means put 8 in for d.',
      'Ask: am I given the input or the output? C(8) gives the input. C(d) = 29 gives the output, so solve 2.5d + 4 = 29 for d.',
      'From two values, the rate is change in output ÷ change in input: (16 − 10) ÷ (5 − 3) = 3. Count back to x = 0 for the constant. To put in (a + 2), use brackets: 2(a + 2) − 1 = 2a + 3.',
      STRETCH] },
    d1: { can: ['You are starting to list the domain and range of a set of ordered pairs.',
      'You can write an inequality like −2 ≤ x < 5 in interval notation.',
      'You can write any inequality in interval notation, including ones that go on forever.',
      'You can read a set from a number line and write it in interval notation.'],
      next: ['The domain is every input (first number); the range is every output (second number). List each value once, from smallest to largest, in { }.',
      'Square brackets [ ] include the end (≤ or ≥). Round brackets ( ) leave it out (< or >). Write the smaller number first: −2 ≤ x < 5 is [−2, 5).',
      'No end on one side? Use ∞ or −∞, always with a round bracket: x > 3 is (3, ∞). On a number line, a closed dot is [ or ], an open dot is ( or ).',
      STRETCH] },
    d2: { can: ['You are starting to read the domain and range of a line segment with closed dots.',
      'You can read domain and range from graphs with open dots and arrows.',
      'You can find domain and range for lines and parabolas that go on forever.',
      'You can write domain and range for a graph in two pieces, joined with ∪.'],
      next: ['Domain: read the graph from left to right along the x-axis. Range: read it from bottom to top along the y-axis. Closed dots mean square brackets.',
      'An open dot gives a round bracket on that end. An arrow means the graph keeps going, so that end is ∞ or −∞ with a round bracket.',
      'For a parabola, the vertex is the lowest (or highest) point: the range starts there, with a square bracket. A line with arrows both ways covers every x: (−∞, ∞).',
      STRETCH] },
    d3: { can: ['You are starting to write the domain of a real-world situation.',
      'You can write the domain and range of a real-world situation in interval notation.',
      'You can find when a situation stops by solving an equation, and use it for the domain and range.',
      'You can handle stopping times that are fractions, and situations that go up as well as down.'],
      next: ['Time starts at 0. Find when the situation stops (empty, full or goal reached). The domain runs from 0 to that time, with square brackets.',
      'Find the stopping time by solving the equation: 80 − 5t = 0 gives t = 16. Then the range runs from the smallest output to the largest, even if the function goes down.',
      'If the stopping time does not come out even, keep the exact fraction: 60 ÷ 15 = 4, but 80 ÷ 15 = 16/3. Both ends happen, so use [ ].',
      STRETCH] }
  };
  // One entry per skill: { id, name, crit, level (0-4), n, right, can, next, sure }.
  // level 0 = not enough evidence. Then the answers that were given still shape the message, marked sure: false.
  CU.feedback = function (sc, log, top) {
    log = log || [];
    var off = offFor(top);
    return SK.filter(function (k) { return !off[k.id] || sc.skill[k.id].n; }).map(function (k) {
      var e = sc.skill[k.id], f = FB[k.id], o = { id: k.id, name: k.name, crit: k.crit, level: e.level, n: e.n, right: e.right, sure: !!e.level };
      if (e.level) { o.can = f.can[e.level - 1]; o.next = f.next[e.level - 1]; return o; }
      if (!e.n) { o.can = null; o.next = 'This skill didn\'t come up in the time. Check yourself with its guided practice in the Unit 3 Review. The goal: ' + f.can[2].replace(/^You can /, '').replace(/\.$/, '') + '.'; return o; }
      var mine = log.filter(function (x) { return x.s === k.id; }), top = 0, low = 5;
      mine.forEach(function (x) { if (x.ok) top = Math.max(top, x.d); else low = Math.min(low, x.d); });
      if (top) { o.can = f.can[top - 1]; o.next = f.next[Math.min(3, top - 1)]; }
      else { o.can = null; o.next = f.next[Math.max(0, Math.min(low, 4) - 2)]; }
      return o;
    });
  };
  // the skills to work on first: lowest level first (unsure ones with a wrong answer count as low), at most n
  CU.nextSteps = function (fb, sc, n) {
    var rank = function (x) { var e = sc.skill[x.id]; if (x.level) return x.level * 10 + e.th; if (x.n && x.right < x.n) return 15 + e.th; return 99; };
    return fb.filter(function (x) { return x.level < 3 && (x.level || (x.n && x.right < x.n)); }).sort(function (a, b) { return rank(a) - rank(b); }).slice(0, n || 3);
  };

  /* ---------------- pacing and flags ---------------- */
  CU.FLAG = { away: 1, paste: 2, fast: 4, slow: 8, copy: 16 };
  CU.fast = function (t, exp) { return t < Math.max(4, exp * .2); };
  CU.slow = function (t, exp) { return t > Math.max(240, exp * 3.5); };
  CU.expFor = function (sk, d, paper) { if (paper) return d >= 4 ? 210 : 160; var it = CU.make(sk, d, 'exp'); return it ? it.exp : 90; };

  /* ---------------- the start code ----------------
     The teacher's dashboard makes a 5-letter code from today's date, the time and the test length. The student page
     accepts it only on the same day and only for a short window after it was made, so the test cannot be started
     early, at home, or tomorrow. It is worked out in the browser (no server), so it stops casual misuse, not a
     determined student who reads this file. */
  var LENS = CU.LENS = [35, 45, 52, 70, 20, 10, 30], OPEN_MIN = CU.OPEN_MIN = 25, ALPHA = 'BCDFGHJKLMNPQRSTVWXZ', SPACE = 173;
  // the lengths the dashboard offers: 20, 35, 45. Extra time is per student (set on the dashboard or the My Students page);
  // 52 and 70 (35 × 1.5 and × 2 for a whole class) are no longer offered but old codes and results still read correctly
  CU.LEN_ORDER = [4, 0, 1];
  CU.PRACTICE_LENS = [5, 4, 6];   // 10, 20, 30 minutes
  // the length extra time is worked out from: 52 and 70 are already 35 × 1.5 and × 2 for the whole class
  CU.baseLen = function (lenIdx) { return lenIdx === 2 || lenIdx === 3 ? LENS[0] : LENS[lenIdx] || LENS[0]; };
  // in UTC, not the device's own time zone: a teacher laptop and a student device set to different zones still agree
  // (only the clocks themselves need to be right). The UTC day turns over at 3 am in Riyadh, outside school hours.
  function dayKey(t) { var d = new Date(t); return d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1) + '-' + d.getUTCDate() + 'z'; }
  function slotOf(t) { var d = new Date(t); return Math.floor((d.getUTCHours() * 60 + d.getUTCMinutes()) / 5); }
  // the code holds: the 5-minute slot it was made in, the test length, which Check (1 to 4) and the topics (one bit: inequalities in)
  CU.makeCode = function (t, lenIdx, top, check) {
    var slot = slotOf(t), pay = (((slot * 8 + (lenIdx || 0)) * 4 + ((check || 0) & 3)) * 2) + ((top == null ? CU.ALL_TOP : top) & 1), chk = hash('sfa-u3-check|' + dayKey(t) + '|' + pay) % SPACE, n = pay * SPACE + chk, s = '';
    for (var i = 0; i < 5; i++) { s = ALPHA[n % 20] + s; n = Math.floor(n / 20); }
    return s;
  };
  CU.readCode = function (str, now) {
    str = String(str || '').toUpperCase().replace(/[^A-Z]/g, '');
    if (str.length !== 5) return { ok: false, why: 'The start code has 5 letters.' };
    var n = 0; for (var i = 0; i < 5; i++) { var k = ALPHA.indexOf(str[i]); if (k < 0) return { ok: false, why: 'That code isn\'t right. Check the letters on the board.' }; n = n * 20 + k; }
    var chk = n % SPACE, pay = Math.floor(n / SPACE), top = pay % 2, check = Math.floor(pay / 2) % 4, lenIdx = Math.floor(pay / 8) % 8, slot = Math.floor(pay / 64);
    // the code's UTC day: today, or yesterday/tomorrow (a class that runs across midnight UTC, which is daytime in the Americas)
    var day0 = new Date(now); day0.setUTCHours(0, 0, 0, 0);
    var off = slot > 287 || lenIdx >= LENS.length ? null : [0, -1, 1].filter(function (o) { return hash('sfa-u3-check|' + dayKey(day0.getTime() + o * 864e5 + 36e5) + '|' + pay) % SPACE === chk; })[0];
    if (off == null) return { ok: false, why: 'That code isn\'t right for today. Check the letters on the board.' };
    var start = day0.getTime() + off * 864e5 + slot * 5 * 60000, clock = new Date(now).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    if (now < start - 6 * 60000) return { ok: false, why: 'That code isn\'t open yet. This device\'s clock says ' + clock + ': if that is wrong, fix the time (Settings > Date and time, set automatically) and try again.' };
    if (now > start + (OPEN_MIN + 5) * 60000) return { ok: false, why: 'That code has closed (this device\'s clock says ' + clock + '). Ask Mr. Crowell for a new one.' };
    return { ok: true, code: str, len: LENS[lenIdx], lenIdx: lenIdx, top: top, check: check, opened: start, closes: start + (OPEN_MIN + 5) * 60000 };
  };

  /* ---------------- the summary that reaches the dashboard ----------------
     The class view only returns a game's summary columns, so the whole attempt is packed into the "levels" list:
     10 skill entries a person can read in the Sheet, then header entries (A seed and start code, B start time,
     C paper questions) and one entry for every two answers (skill, level, right or wrong, seconds, flags). */
  function b36(n, len) { var s = Math.max(0, Math.floor(n)).toString(36); while (s.length < len) s = '0' + s; return s.slice(-len); }
  function let26(n, len) { n = Math.max(0, Math.floor(n)); var s = ''; for (var i = 0; i < len; i++) { s = String.fromCharCode(97 + n % 26) + s; n = Math.floor(n / 26); } return s; }
  function un26(s) { var n = 0; for (var i = 0; i < s.length; i++) n = n * 26 + (s.charCodeAt(i) - 97); return n; }
  var TIER = ['nee', 'limited', 'emerging', 'devel', 'deep'];
  // att: { n, code, lenIdx, seed, t0, log, end: {at, why}, ext, reloads, papers: [{s, i, chk}] }
  CU.summary = function (att, now) {
    var log = att.log || [], sc = score(log), levels = [];
    SK.forEach(function (k) { var e = sc.skill[k.id]; levels.push({ id: k.id, tier: e.n ? TIER[e.level] : 'none', name: k.name, done: false, skipped: false }); });
    var st = att.end ? ({ time: 't', stable: 's', max: 'm', left: 'x' })[att.end.why] || 't' : 'r';
    var el = Math.round(((att.end ? att.end.at : now) - att.t0) / 1000);
    levels.push({ id: 'A' + b36(att.seed, 6) + '1', tier: String(att.code || 'zzzzz').toLowerCase().replace(/[^a-z]/g, '').slice(0, 5) + st + let26(att.lenIdx || 0, 1) + let26(att.top == null ? CU.ALL_TOP : att.top, 1), done: false });
    levels.push({ id: 'B' + b36(att.t0 / 60000, 6) + b36(Math.min(35, att.ext || 0), 1), tier: let26(Math.min(17575, el), 3) + let26(Math.min(25, att.n || 1), 1) + let26(Math.min(25, att.reloads || 0), 1), done: false });
    var ps = (att.papers || []).slice(0, 3);
    if (ps.length) levels.push({ id: 'C' + ps.map(function (p) { return b36(IDS.indexOf(p.s), 1) + b36(p.chk, 1); }).join(''), tier: ps.map(function (p) { return let26(Math.min(25, p.i), 1); }).join(''), done: false });
    for (var i = 0; i < log.length && i < 48; i += 2) {
      var id = '', tier = '';
      [log[i], log[i + 1]].forEach(function (e) {
        if (!e) return;
        id += b36(IDS.indexOf(e.s), 1) + b36((e.d - 1) * 8 + (e.ok ? 4 : 0) + (e.p ? 2 : 0) + (e.idk ? 1 : 0), 1) + b36(Math.min(31, e.f || 0), 1) + b36(Math.min(35, Math.ceil((e.a || 0) / 5)), 1);
        tier += let26(Math.min(675, e.t || 0), 2) + let26(Math.min(25, e.b || 0), 1) + let26(Math.min(25, e.r || 0), 1);
      });
      levels.push({ id: id, tier: tier, done: false });
    }
    var flagged = log.filter(function (e) { return e.f; }).length;
    return { levels: levels, levelsDone: 0, levelsTotal: 10, coreDone: sc.right, coreTotal: sc.n, standard: false, specials: [], assisted: flagged, tickets: sc.scale };
  };
  // the summary's levels as the results script stores them in the Sheet (used by the sample class)
  CU.levelsText = function (m) { return (m.levels || []).slice(0, 40).map(function (L) { return String(L.id).replace(/[^A-Za-z0-9]/g, '').slice(0, 8) + '.' + String(L.tier || '').replace(/[^a-z]/g, '').slice(0, 8) + ':' + (L.done ? 'Y' : L.skipped ? 'S' : '-'); }).join(' '); };
  // back from the "levels" text of a class row to an attempt
  CU.decode = function (levelsText) {
    var att = { log: [], papers: [], skills: {}, ok: false };
    String(levelsText || '').split(' ').forEach(function (tok) {
      var m = tok.match(/^([A-Za-z0-9]+)\.([a-z]*):(.)$/); if (!m) return;
      var id = m[1], tier = m[2];
      if (IDS.indexOf(id) >= 0) { att.skills[id] = tier; return; }
      if (id[0] === 'A') { att.seed = parseInt(id.slice(1, 7), 36); att.code = tier.slice(0, 5).toUpperCase(); att.state = tier[5] || 'r'; att.lenIdx = tier[6] ? un26(tier[6]) : 0; att.top = tier[7] ? un26(tier[7]) : CU.ALL_TOP; att.ok = true; return; }
      if (id[0] === 'B') { att.t0 = parseInt(id.slice(1, 7), 36) * 60000; att.ext = parseInt(id[7] || '0', 36); att.elapsed = un26(tier.slice(0, 3)); att.n = un26(tier[3] || 'b'); att.reloads = un26(tier[4] || 'a'); return; }
      if (id[0] === 'C') { for (var k = 0; k + 2 < id.length && k < 6; k += 2) { var si = parseInt(id[1 + k], 36); if (IDS[si]) att.papers.push({ s: IDS[si], chk: parseInt(id[2 + k], 36), i: un26(tier[k / 2] || 'a') }); } return; }
      for (var j = 0; j * 4 < id.length; j++) {
        var a = id.slice(j * 4, j * 4 + 4), t = tier.slice(j * 4, j * 4 + 4); if (a.length < 4) break;
        var v = parseInt(a[1], 36), sk = IDS[parseInt(a[0], 36)]; if (!sk) continue;
        att.log.push({ s: sk, d: (v >> 3) + 1, ok: (v & 4) ? 1 : 0, p: (v & 2) ? 1 : 0, idk: v & 1, f: parseInt(a[2], 36), a: parseInt(a[3], 36) * 5, t: un26(t.slice(0, 2)), b: un26(t[2] || 'a'), r: un26(t[3] || 'a') });
      }
    });
    return att;
  };

  /* ---------------- simulated students (the dashboard's sample class and the self-check use these) ---------------- */
  // ability(skillId) gives the pretend student's true level on the scale; returns a finished attempt
  CU.simulate = function (seed, ability, o) {
    o = o || {}; var R = rng(hash(seed + '|sim')), log = [], t = 0, lim = (o.mins || 35) * 60, why = 'time', papers = [];
    while (true) {
      if (log.length >= CU.MAX_ITEMS) { why = 'max'; break; }
      if ((o.mins || 35) < 45 && CU.stable(log, o.top)) { why = 'stable'; break; }
      var nx = CU.next(seed, log, o.paper, o.top), it = nx.paper ? CU.paper(nx.s, nx.d, seed) : CU.make(nx.s, nx.d, seed + '|' + nx.i);
      if (!it) { if (nx.paper) { it = CU.make(nx.s, nx.d, seed + '|' + nx.i); nx.paper = 0; } if (!it) throw new Error('no item for ' + nx.s + ' level ' + nx.d); }
      var p = pRight(ability(nx.s), nx.d, nx.paper ? 0 : it.c), ok = R.f() < p ? 1 : 0;
      var secs = Math.round(it.exp * (o.pace || 1) * (0.55 + R.f() * 0.9));
      if (t + secs > lim) break;
      t += secs;
      var f = 0; if (o.flag && R.f() < o.flag) f |= R.pick([1, 1, 2, 16]); if (CU.fast(secs, it.exp)) f |= 4; if (CU.slow(secs, it.exp)) f |= 8;
      if (o.cheat && nx.d >= 3 && R.f() < o.cheat) { ok = 1; f |= 1; secs = Math.max(secs, 70); }
      if (nx.paper) papers.push({ s: nx.s, i: nx.i, chk: it.chk });
      log.push({ s: nx.s, d: nx.d, ok: ok, p: nx.paper, idk: 0, t: secs, f: f, a: (f & 1) ? 10 + R.i(0, 60) : 0, b: (f & 1) ? R.i(1, 3) : 0, r: 0 });
    }
    return { n: 1, code: o.code || 'BCDFG', lenIdx: 0, top: o.top, seed: seed, t0: o.t0 || Date.now() - t * 1000, log: log, end: { at: (o.t0 || Date.now() - t * 1000) + t * 1000, why: why }, ext: 0, reloads: 0, papers: papers };
  };

  /* ---------------- self-check: every skill, every level, many sets of numbers ---------------- */
  CU.selfTest = function (n) {
    n = n || 200; var rep = { items: 0, failed: [], retries: 0, maxTries: 0, paper: 0, paperFailed: [], kinds: {} };
    IDS.forEach(function (sk) {
      for (var d = 1; d <= 4; d++) for (var k = 0; k < n; k++) {
        var seed = 'fuzz' + k, it = CU.make(sk, d, seed);
        if (!it) { rep.failed.push(sk + ' L' + d + ' seed ' + k + ': no valid question in 60 tries'); continue; }
        rep.items++; rep.retries += it.tries; rep.maxTries = Math.max(rep.maxTries, it.tries);
        var again = CU.make(sk, d, seed);
        if (JSON.stringify([it.stem, it.fig, it.parts.map(keyOf)]) !== JSON.stringify([again.stem, again.fig, again.parts.map(keyOf)])) rep.failed.push(sk + ' L' + d + ' seed ' + k + ': not the same question on a second build');
        it.parts.forEach(function (p) { rep.kinds[p.kind] = (rep.kinds[p.kind] || 0) + 1; });
        // raw generator output too: how often does a first try need replacing, and why
        try { var raw = G[sk](rng(hash(seed + '|' + sk + '|' + d + '|0')), d), v = raw ? validate(raw, sk, d) : 'null'; if (v && v !== 'null' && !/mc options|guess/.test(v)) rep.failed.push(sk + ' L' + d + ' seed ' + k + ' first try: ' + v); } catch (e) { rep.failed.push(sk + ' L' + d + ' seed ' + k + ' threw: ' + e.message); }
      }
    });
    rep.ok = !rep.failed.length && !rep.paperFailed.length;
    return rep;
  };
  CU.G = G;
})();
