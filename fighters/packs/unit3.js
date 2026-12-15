/* Integer Fighters: the Unit 3 Functions pack, for the Path to Glory. The questions are Lane Clash's Unit 3 battle
   questions (clash-u3.js, built from the Unit 3 Check's generators in check-u3.js and review-u3.js), kept to the ones
   that suit a fast fight: tap one of 2 to 4 options (the answer is the option's index), or type a whole number
   from −20 to 20. Level = the question's Check level (1 Foundation, 2 Emerging, 3 Developed, 4 Deep).
   Forms by slot, items by seed (as integers.js does): the form of question i (tap or typed, with or without a figure)
   depends on (level, i) only, so `quiz` knows the answer time; the seed picks which question of that form. Each block
   of a level's slots uses every question of the level once, so a fight has no repeats. */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var FMT = isNode ? require('./fmt.js') : root.SFA_PACKFMT;
  var FORMS = ['tap', 'tapfig', 'typed', 'typedfig'];
  var MAX_TEXT = 140;   // longer word contexts are too slow to read in a fight
  var FRACTION = /\d\s*\/\s*\(?[−-]?\d/;
  var EMDASH = String.fromCharCode(0x2014);

  var P = {
    id: 'unit3',
    name: 'Functions (Unit 3)',
    answerType: 'mixed',
    levels: [
      { id: 1, name: 'Foundation', blurb: 'Is it a function? Read f(x), domain and range.' },
      { id: 2, name: 'Emerging', blurb: 'Graphs, tables and interval notation.' },
      { id: 3, name: 'Developed', blurb: 'Missing values, interval notation and the function rule.' },
      { id: 4, name: 'Deep', blurb: 'Stretch questions: graphs in pieces, tricky relations, contexts.' }
    ]
  };

  function lv(level) { return level === 2 || level === 3 || level === 4 ? level : 1; }
  function clean(s) { return String(s == null ? '' : s).replace(/\*/g, '').replace(/\s+/g, ' ').trim(); }
  // the first sentence of the Check's explanation: one short line for a wrong answer
  function firstSentence(s) { var m = /^[\s\S]*?[.!?](?=\s|$)/.exec(s); return (m ? m[0] : s).trim(); }

  /* ---------- the questions ---------- */
  var lib = null, byLevel = null;
  function battleItems() {
    if (isNode) return loadInNode().SFA_U3_BATTLE.items();
    return root.SFA_U3_BATTLE ? root.SFA_U3_BATTLE.items() : [];
  }
  // keep a battle item, as a fighter question, or null when it doesn't suit a fast fight
  function adapt(it) {
    var text = clean(it.q), why = firstSentence(clean(it.why)), q;
    if (!text || text.length > MAX_TEXT || FRACTION.test(text) || text.indexOf(EMDASH) >= 0 || !why) return null;
    if (!(it.lv >= 1 && it.lv <= 4)) return null;
    if (it.k === 'poll') {
      var opts = (it.opts || []).map(clean);
      if (opts.length < 2 || opts.length > 4 || opts.some(function (o) { return !o || o.indexOf(EMDASH) >= 0; })) return null;
      if (opts.filter(function (o, j) { return opts.indexOf(o) === j; }).length !== opts.length) return null;
      if (it.lv < 4 && opts.some(function (o) { return FRACTION.test(o); })) return null;
      if (!(it.ans >= 0 && it.ans < opts.length && it.ans === Math.floor(it.ans))) return null;
      q = { show: { text: text, choices: opts }, answer: it.ans };
    } else if (it.k === 'number') {
      if (it.tol || it.ans !== Math.round(it.ans) || Math.abs(it.ans) > 20) return null;
      q = { show: { text: text }, answer: it.ans };
    } else return null;
    if (it.figHtml) q.show.figHtml = it.figHtml;
    q.why = why; q.lv = it.lv; q.skill = it.skill;
    q.form = (q.show.choices ? 'tap' : 'typed') + (it.figHtml ? 'fig' : '');
    return q;
  }
  // the kept questions, by level and form, in the battle list's order (the same on every device)
  function bank() {
    if (byLevel) return byLevel;
    var items = battleItems(), b = {};
    [1, 2, 3, 4].forEach(function (l) { b[l] = {}; FORMS.forEach(function (f) { b[l][f] = []; }); });
    items.forEach(function (it) { var q = adapt(it); if (q) b[q.lv][q.form].push(q); });
    if (items.length) byLevel = b;   // not loaded yet: try again next time
    return b;
  }

  /* ---------- the slots ---------- */
  // A level's slots go in blocks as long as its question list. A block holds each form as many times as the level
  // has questions of that form, in an order shuffled by (level, block) only, never the seed.
  var orders = {};
  function blockSize(level) { var b = bank()[level]; return FORMS.reduce(function (a, f) { return a + b[f].length; }, 0); }
  function blockOrder(level, block) {
    var key = level + ':' + block;
    if (orders[key]) return orders[key];
    var b = bank()[level], order = [], j, h, t;
    FORMS.forEach(function (f) { for (var k = 0; k < b[f].length; k++) order.push(f); });
    for (j = order.length - 1; j > 0; j--) {
      h = FMT.hash(block * 64 + level * 8 + j * 4099 + 17) % (j + 1);
      t = order[j]; order[j] = order[h]; order[h] = t;
    }
    return (orders[key] = order);
  }
  function slot(level, i) {
    var n = blockSize(level), block = Math.floor(i / n), at = i % n, order = blockOrder(level, block), form = order[at], k = 0;
    for (var j = 0; j < at; j++) if (order[j] === form) k++;
    return { form: form, block: block, k: k };
  }
  function timeFor(level, form) { return (form.indexOf('tap') === 0 ? 6000 : 7000) + 1000 * (level - 1) + (/fig$/.test(form) ? 2000 : 0); }

  P.quiz = function (level, i) {
    level = lv(level);
    if (!blockSize(level)) return { form: 'tap', bonus: false, T: timeFor(level, 'tap') };
    var form = slot(level, i).form;
    return { form: form, bonus: false, T: timeFor(level, form) };
  };

  // the seed's order of one form's questions in one block
  function picks(seed, level, block, form) {
    var list = bank()[level][form].map(function (q, j) { return j; }), r = FMT.qrng(seed, 100000 + level * 10000 + block * 8 + FORMS.indexOf(form)), j, h, t;
    for (j = list.length - 1; j > 0; j--) { h = Math.floor(r() * (j + 1)); t = list[j]; list[j] = list[h]; list[h] = t; }
    return list;
  }

  P.make = function (seed, level, i) {
    level = lv(level);
    var z = P.quiz(level, i);
    if (!blockSize(level)) return { form: z.form, bonus: false, T: z.T, show: { text: 'The Unit 3 questions did not load.', choices: ['OK', 'Reload'] }, answer: 0, why: 'Reload the page.', lv: level };
    var s = slot(level, i), q = bank()[level][s.form][picks(seed >>> 0, level, s.block, s.form)[s.k]];
    var show = { text: q.show.text };
    if (q.show.choices) show.choices = q.show.choices.slice();
    if (q.show.figHtml) show.figHtml = q.show.figHtml;
    return { form: z.form, bonus: false, T: z.T, show: show, answer: q.answer, why: q.why, lv: q.lv, skill: q.skill };
  };

  // a wrong answer: the Check's own explanation, one line
  P.hint = function (q, given) { return given === q.answer ? '' : q.why || ''; };

  /* ---------- node: load the Unit 3 generators as a library, as lessons/L99.js does (window.SFA_R3_LIB = 1) ---------- */
  function loadInNode() {
    if (lib) return lib;
    var vm = require('vm'), fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', '..');
    var noop = function () { }, win = { SFA_R3_LIB: 1, addEventListener: noop, scrollTo: noop, location: { hash: '', search: '' } };
    win.SFA = { el: function () { return {}; }, store: { get: function () { return null; }, set: noop }, toast: noop, sync: null };
    win.document = { getElementById: function () { return null; }, querySelector: function () { return null; }, addEventListener: noop };
    win.window = win;
    var ctx = vm.createContext(win);
    ['review-u3.js', 'check-u3.js', 'clash-u3.js'].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f }); });
    return (lib = win);
  }

  if (isNode) { P._lib = loadInNode; module.exports = P; }
  else { root.SFA_PACKS = root.SFA_PACKS || {}; root.SFA_PACKS.unit3 = P; }
})(typeof window !== 'undefined' ? window : this);
