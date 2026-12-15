/* Integer Fighters: the Unit 3 Functions pack, for the Path to Glory. Every question is built fresh from the Unit 3
   Check's own question makers (CU3.make in check-u3.js, from review-u3.js's generators) for all ten skills, and turned
   into quick battle questions by Lane Clash's part-to-question adapter (SFA_U3_BATTLE.fromItem in clash-u3.js).
   Only the ones that suit a fast fight are kept: tap one of 2 to 4 options (the answer is the option's index), or type
   a whole number from −20 to 20 with mental-maths sized numbers. A typed answer that is too big or needs big numbers
   becomes tap-one, with the usual slips as the wrong options. Level = the Check level (1 Foundation, 2 Emerging,
   3 Developed, 4 Deep).
   The slot decides the skill and the form: question i of a level rotates through the three success criteria (f, e, d)
   and their skills, and its form (tap or typed, with or without a figure) comes from (level, i) only, so `quiz` knows
   the answer time. The seed decides the question: make tries the Check's maker with seeds from (seed, level, i) until
   one gives a question of that form, never one the fight has already asked. */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var FMT = isNode ? require('./fmt.js') : root.SFA_PACKFMT;
  var FORMS = ['tap', 'tapfig', 'typed', 'typedfig'];
  var SC = [['f1', 'f2', 'f3'], ['e1', 'e2', 'e3', 'e4'], ['d1', 'd2', 'd3']];
  var MAX_TEXT = 140;   // longer word contexts are too slow to read in a fight
  var MENTAL = 30;      // a typed question's numbers stay this small
  var SAMPLE = 40;      // Check questions per skill and level used to learn which forms a skill gives
  var TRIES = 40;
  var FRACTION = /\d\s*\/\s*\(?[−-]?\d/;
  var EMDASH = String.fromCharCode(0x2014), MINUS = '−';

  var P = {
    id: 'unit3',
    name: 'Functions (Unit 3)',
    answerType: 'mixed',
    levels: [
      { id: 1, name: 'Foundation', blurb: 'Is it a function? Read f(x), domain and range.' },
      { id: 2, name: 'Emerging', blurb: 'Rules, tables, graphs and interval notation.' },
      { id: 3, name: 'Developed', blurb: 'Solve for x, functions in context, domain and range of a situation.' },
      { id: 4, name: 'Deep', blurb: 'Stretch questions: graphs in pieces, tricky relations, contexts.' }
    ]
  };

  function lv(level) { return level === 2 || level === 3 || level === 4 ? level : 1; }
  function clean(s) { return String(s == null ? '' : s).replace(/\*/g, '').replace(/\s+/g, ' ').trim(); }
  function plain(h) {
    return clean(String(h == null ? '' : h).replace(/<br\s*\/?>/gi, ' ').replace(/<\/?[a-z][^>]*>/gi, '').replace(/\[\[([\s\S]*?)\]\]/g, '$1')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&'));
  }
  // the first sentence of the Check's explanation: one short line for a wrong answer
  function firstSentence(s) { var m = /^[\s\S]*?[.!?](?=\s|$)/.exec(s); return (m ? m[0] : s).trim(); }
  function sentences(s) { return s.match(/[^.?!]+(?:[.?!]+|$)/g).map(function (x) { return x.trim(); }).filter(Boolean); }
  function toNum(s) { return parseFloat(String(s).replace(MINUS, '-')); }
  function numText(n) { return n < 0 ? MINUS + (-n) : String(n); }

  /* ---------- the Check's generators ---------- */
  var lib = null;
  function W() { return isNode ? loadInNode() : root; }
  function ready() { var w = W(); return !!(w.CU3 && w.SFA_U3_BATTLE && w.SFA_U3_BATTLE.fromItem); }

  /* ---------- one Check question into fast battle questions ---------- */
  // shorter text for a fight: drop instructions the tap-one options already show, then leading context
  function shorten(t) {
    var m = /^List the domain and range of (\{.*\})\. Use set brackets \{ \}\. What is the (domain|range)\?$/.exec(t);
    if (m) return 'What is the ' + m[2] + ' of ' + m[1] + '?';
    t = t.replace(/(^|\s)Write the (domain and range|domain|range) (of the graph |for this situation )?in interval notation\.\s*(?=What is the (domain|range)\?)/, '$1').trim();
    t = t.replace(/Use the (table|graph) of [a-z]\(x\)\. Use the \1 to find/, 'Use the $1 to find')
      .replace(/^Find the input for this output\.\s*(?=.*Find the value of)/, '').replace(/\s*The number line\.$/, '');
    var s = sentences(t);
    // a situation's domain or range comes from its story ("until it is empty"): drop the rule, keep the story
    if (t.length > MAX_TEXT && /What is the (domain|range)\?$/.test(t) && /until/.test(s[0])) {
      s = s.filter(function (x, k) { return k === 0 || k === s.length - 1 || !/\w\([a-z]\) = /.test(x); }); t = s.join(' ');
    }
    // leading context: keep the sentence that defines the rule, and the question
    while (t.length > MAX_TEXT && s.length > 2 && /\w\([a-z]\) = /.test(s.slice(1).join(' '))) { s.shift(); t = s.join(' '); }
    return t;
  }
  // a linear rule in the text, as {name, v, m, b}: "C(d) = 2.5d + 6", "V(t) = 600 − 40t"
  function ruleOf(t) {
    var m = /([A-Za-z])\(([a-z])\) = ([−\d.\sa-z+]+?)(?=[.,]\s|\.$|$)/.exec(t);
    if (!m) return null;
    var v = m[2], expr = m[3].replace(/\s+/g, ''), terms = expr.match(/[+−-]?[^+−-]+/g), r = { name: m[1], v: v, m: 0, b: 0 };
    if (!terms) return null;
    for (var k = 0; k < terms.length; k++) {
      var x = terms[k], sg = /^[−-]/.test(x) ? -1 : 1; x = x.replace(/^[+−-]/, '');
      if (x.slice(-1) === v) { var c = x.slice(0, -1); c = c === '' ? 1 : parseFloat(c); if (isNaN(c)) return null; r.m += sg * c; }
      else { if (!/^\d+(\.\d+)?$/.test(x)) return null; r.b += sg * parseFloat(x); }
    }
    return r.m ? r : null;
  }
  // the usual slips for a number question, as wrong options
  function slips(t, a) {
    var r = ruleOf(t), out = [], m;
    if (r && (m = new RegExp(r.name + '\\((−?\\d+)\\)[.?]?$').exec(t))) {
      var n = toNum(m[1]);
      out.push(r.m * n, r.m * (n + 1) + r.b, r.m * (n - 1) + r.b, r.b - r.m * n, r.m * n - r.b);
    } else if (r && (m = new RegExp('when ' + r.name + '\\(' + r.v + '\\) = (−?\\d+)').exec(t))) {
      var y = toNum(m[1]);
      out.push((y + r.b) / r.m, y / r.m, a + 1, a - 1);
    }
    var step = Math.abs(a) >= 50 ? 10 : 1;
    out.push(a + step, a - step, a + 2 * step);
    var seen = {}, list = [];
    // a slip of the other sign is easy to rule out, so it only comes when a slip of the same sign is missing
    out.forEach(function (x) { if (x === Math.round(x) && x !== a && !seen[x] && list.length < 3 && (x < 0) === (a < 0)) { seen[x] = 1; list.push(x); } });
    return list;
  }
  function mental(t) { var ns = t.match(/\d+(\.\d+)?/g) || []; return ns.every(function (x) { return parseFloat(x) <= MENTAL && x.indexOf('.') < 0; }); }
  // a Check part that asks for two numbers ("Find f(−3) and f(0)") becomes one part for each
  // (only for labels that name a value, like "f(−3) ="; a rule written in boxes stays out). Every part gets its own
  // explanation: the Check's when it has one for each part, else "f(0) = −4."
  function fracText(f) { return numText(f[0]) + (f[1] === 1 ? '' : '/' + f[1]); }
  function splitParts(it) {
    var parts = [], whys = [], stem = it.stem, finals = (it.steps || []).filter(function (s) { return s.final; }), aligned = finals.length === it.parts.length;
    function valueLab(l) { return /^\s*[A-Za-z]\([^)]*\)\s*=\s*$/.test(plain(l)); }
    it.parts.forEach(function (p, k) {
      if (p.kind === 'num' && !p.check && p.ans && p.ans.length > 1 && p.labs && p.labs.length === p.ans.length && p.labs.every(valueLab) && String(p.q).indexOf('▢') < 0) {
        p.labs.forEach(function (lab, j) {
          parts.push({ kind: 'num', q: 'What is ' + plain(lab).replace(/\s*=\s*$/, '') + '?', labs: [lab], ans: [p.ans[j]] });
          whys.push(plain(lab) + ' ' + fracText(p.ans[j]) + '.');
        });
        // the stem's "Find f(−3) and f(0)." would read as the question: leave it out
        stem = String(stem).replace(/\s*Find\s[^.]*\band\b[^.]*\.\s*$/, '');
      } else {
        parts.push(p);
        whys.push(aligned ? finals[k].why : p.kind === 'num' && p.ans && p.ans.length === 1 && p.labs && p.labs.length === 1 ? plain(p.labs[0]) + ' ' + fracText(p.ans[0]) + '.' : String(it.answer || ''));
      }
    });
    return Object.assign({}, it, { stem: stem, parts: parts, steps: whys.map(function (w) { return { final: true, why: w }; }) });
  }
  // the battle questions from one Check question, as fighter questions with their form
  function adapt(it, sk, level, key) {
    var w = W(), out = [];
    w.SFA_U3_BATTLE.fromItem(splitParts(it), sk, level, key).forEach(function (b) {
      // a bare YES / NO when the same question also asks for the reason: the reason teaches more
      if ((sk === 'f1' || sk === 'f2') && b.opts && b.opts.join() === 'YES,NO' && it.parts.length > 1) return;
      var q = fighterQ(b, level); if (q) { q.skill = sk; out.push(q); }
    });
    return out;
  }
  function fighterQ(it, level) {
    var text = shorten(clean(it.q)), whyAll = clean(it.why), ask = /What is the (domain|range)\?$/.exec(text), q;
    // "Domain …. Range …": the line for the box asked about
    if (ask) { var at = whyAll.search(new RegExp('\\b' + ask[1].charAt(0).toUpperCase() + ask[1].slice(1) + '\\b')); if (at > 0) whyAll = whyAll.slice(at); }
    var why = firstSentence(whyAll);
    if (!text || text.length > MAX_TEXT || text.indexOf(EMDASH) >= 0 || /²|\^2/.test(text) || !why) return null;
    if (FRACTION.test(text) && level < 3) return null;
    if (it.k === 'poll') {
      var opts = (it.opts || []).map(clean);
      if (opts.length < 2 || opts.length > 4 || opts.some(function (o) { return !o || o.indexOf(EMDASH) >= 0; })) return null;
      if (opts.filter(function (o, j) { return opts.indexOf(o) === j; }).length !== opts.length) return null;
      if (level < 4 && opts.some(function (o) { return FRACTION.test(o); })) return null;
      // an interval from a number to itself ("[1, 1]", from a flat graph) is no way to show one value
      if (opts.some(function (o) { return /[([](−?[\d/]+), \1[)\]]/.test(o); })) return null;
      if (!(it.ans >= 0 && it.ans < opts.length && it.ans === Math.floor(it.ans))) return null;
      q = { show: { text: text, choices: opts }, answer: it.ans };
    } else if (it.k === 'number') {
      var a = it.ans;
      if (it.tol || a !== Math.round(a)) return null;
      why = why.replace(/^The answer is [^.]*\.\s*/, '') || why;
      if (Math.abs(a) <= 20 && mental(text)) q = { show: { text: text }, answer: a };
      else {
        // too big to type in a fight: tap one, with the usual slips
        var wr = slips(text, a);
        if (wr.length < 3) return null;
        var r = FMT.qrng(FMT.hash(text.length * 7919 + a), 0), list = [a].concat(wr), j, h, t;
        for (j = list.length - 1; j > 0; j--) { h = Math.floor(r() * (j + 1)); t = list[j]; list[j] = list[h]; list[h] = t; }
        q = { show: { text: text, choices: list.map(numText) }, answer: list.indexOf(a) };
      }
    } else return null;
    if (it.figHtml) q.show.figHtml = it.figHtml;
    q.why = why; q.lv = level;
    q.form = (q.show.choices ? 'tap' : 'typed') + (it.figHtml ? 'fig' : '');
    return q;
  }
  function make1(sk, level, seedStr) {
    var it = null; try { it = W().CU3.make(sk, level, seedStr); } catch (e) { it = null; }
    return it ? adapt(it, sk, level, seedStr) : [];
  }

  /* ---------- the slots ---------- */
  // which forms a skill gives at a level, learnt from fixed sample seeds (the same on every device)
  var profiles = {};
  function profile(sk, level) {
    var key = sk + level;
    if (profiles[key]) return profiles[key];
    var p = { n: 0 }; FORMS.forEach(function (f) { p[f] = []; });
    for (var s = 0; s < SAMPLE; s++) make1(sk, level, 'ptg-profile' + s).forEach(function (q) { p[q.form].push(q); p.n++; });
    return (profiles[key] = p);
  }
  // question i: the criteria take turns (f, e, d); each criterion goes through its skills in an order shuffled per
  // round by (level, round) only
  function skillOf(level, i) {
    var c = SC[i % 3], j = Math.floor(i / 3), round = Math.floor(j / c.length), order = c.slice(), k, h, t;
    for (k = order.length - 1; k > 0; k--) { h = FMT.hash(level * 7777 + (i % 3) * 1009 + round * 31 + k) % (k + 1); t = order[k]; order[k] = order[h]; order[h] = t; }
    // a skill with no fast questions at this level gives its turn to the next one
    for (k = 0; k < order.length; k++) { t = order[(j + k) % order.length]; if (profile(t, level).n) return t; }
    return null;
  }
  function slot(level, i) {
    var sk = skillOf(level, i) || skillOf(level, i + 1) || skillOf(level, i + 2), p = profile(sk, level);
    var pick = FMT.hash(level * 104729 + i * 7 + 3) % p.n, f, k;
    for (k = 0; k < FORMS.length; k++) { f = FORMS[k]; if (pick < p[f].length) break; pick -= p[f].length; }
    return { skill: sk, form: f };
  }
  function timeFor(level, form) { return (form.indexOf('tap') === 0 ? 6000 : 7000) + 1000 * (level - 1) + (/fig$/.test(form) ? 2000 : 0); }

  P.quiz = function (level, i) {
    level = lv(level);
    var form = ready() ? slot(level, i).form || 'tap' : 'tap';
    return { form: form, bonus: false, T: timeFor(level, form) };
  };

  /* ---------- the questions of a fight ---------- */
  // a fight's questions are built in order and kept (a few fights at a time), so no question comes twice
  var fights = {}, fightKeys = [];
  function keyOf(q) { return q.show.text + '|' + (q.show.choices || []).join('|'); }
  function fight(seed, level) {
    var key = seed + ':' + level;
    if (fights[key]) return fights[key];
    if (fightKeys.length >= 12) delete fights[fightKeys.shift()];
    fightKeys.push(key);
    return (fights[key] = { qs: [], used: {} });
  }
  function build(seed, level, i, F) {
    var s = slot(level, i), r = FMT.qrng(seed, i * 4 + level), t, cand, q = null, j;
    for (t = 0; t < TRIES && !q; t++) {
      cand = make1(s.skill, level, 'ptg' + seed + '|' + level + '|' + i + '|' + t).filter(function (c) { return c.form === s.form && !F.used[keyOf(c)]; });
      if (cand.length) q = cand[Math.floor(r() * cand.length)];
    }
    if (!q) {   // fall back on the sample questions of that form
      var pool = profile(s.skill, level)[s.form], start = Math.floor(r() * pool.length);
      for (j = 0; j < pool.length && !q; j++) if (!F.used[keyOf(pool[(start + j) % pool.length])]) q = pool[(start + j) % pool.length];
      if (!q) q = pool[start];
    }
    F.used[keyOf(q)] = 1;
    return q;
  }

  P.make = function (seed, level, i) {
    level = lv(level); seed = seed >>> 0;
    var z = P.quiz(level, i);
    if (!ready()) return { form: z.form, bonus: false, T: z.T, show: { text: 'The Unit 3 questions did not load.', choices: ['OK', 'Reload'] }, answer: 0, why: 'Reload the page.', lv: level };
    var F = fight(seed, level);
    while (F.qs.length <= i) F.qs.push(build(seed, level, F.qs.length, F));
    var q = F.qs[i], show = { text: q.show.text };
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
