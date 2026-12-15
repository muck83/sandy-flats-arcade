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
  var SC = [['f1', 'f2', 'f3'], ['e1', 'e2', 'e3', 'e4'], ['d1', 'd2', 'd3']];
  var MAX_TEXT = { 1: 90, 2: 110, 3: 140, 4: 140 };   // longer word contexts are too slow to read in a fight
  var MENTAL = 30;      // a typed question's numbers stay this small
  // Answer time = time to think + time to read. Reading: 15 characters a second, the options counting half (they are
  // short or are read once). The reading length is fixed per slot as a band, so `quiz` knows T without the seed.
  // At most 12 s at every level, the Champion's included: a level 4 question too long to read in that is not used.
  var READ_CPS = 15, BANDS = [40, 60, 80, 100, 120, 140, 160, 180], MAX_T = 12000;
  var SHORT_OPT = 45;   // level 4 reasons, cut to a short line each
  var SAMPLE = 40;      // Check questions per skill and level used to learn which forms a skill gives
  var TRIES = 40;
  var FRACTION = /\d\s*\/\s*\(?[−-]?\d/, FRACTION_G = /\d\s*\/\s*\(?[−-]?\d/g;
  // a fraction input such as f(5/2): allowed in the text from level 3
  var FRACTION_INPUT_G = /[A-Za-z]\(−?\d+\/\d+\)/g;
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
  // sentences end at . ? or ! before a space or the end, so 2.5 stays one number
  function sentences(s) { return (s.match(/[\s\S]*?[.?!]+(?=\s|$)|[\s\S]+$/g) || []).map(function (x) { return x.trim(); }).filter(Boolean); }
  function toNum(s) { return parseFloat(String(s).replace(MINUS, '-')); }
  function numText(n) { return n < 0 ? MINUS + (-n) : String(n); }

  /* ---------- the Check's generators ---------- */
  var lib = null;
  function W() { return isNode ? loadInNode() : root; }
  function ready() { var w = W(); return !!(w.CU3 && w.SFA_U3_BATTLE && w.SFA_U3_BATTLE.fromItem); }

  /* ---------- one Check question into fast battle questions ---------- */
  // shorter text for a fight: drop instructions the tap-one options already show, then leading context
  function shorten(t, level) {
    var MAX = MAX_TEXT[level] || 140;
    var m = /^List the domain and range of (\{.*\})\. Use set brackets \{ \}\. What is the (domain|range)\?$/.exec(t);
    if (m) return 'What is the ' + m[2] + ' of ' + m[1] + '?';
    t = t.replace(/(^|\s)Write the (domain and range|domain|range) (of the graph |for this situation )?in interval notation\.\s*(?=What is the (domain|range)\?)/, '$1').trim();
    t = t.replace(/Use the (table|graph) of [a-z]\(x\)\. Use the \1 to find/, 'Use the $1 to find')
      .replace(/^Find the input for this output\.\s*(?=.*Find the value of)/, '').replace(/\s*The number line\.$/, '')
      .replace(/\s*Find the height −?\d+ on the y-axis, go across to the line, and read x\.$/, '')
      .replace(/(Find x when [a-z]\(x\) = −?\d+\.)\s*Which input gives the output −?\d+\?$/, '$1');
    // the Check's two-line question split in two: "Is each line a function? x = 5 and y = −2. x = 5 (the vertical line). Function?"
    // the Deep "break the function" question, shorter: "A function passes through (−3, 0), (−1, 1) and (2, −1).
    // You replace (2, −1) with a new point so that no function could pass through all three. Which new point works?"
    var br = /^A function passes through (.+?)\. You replace (\(.*?\)) with a new point so that no function could pass through all three\. Which new point works\?$/.exec(t);
    if (br) return 'A function goes through ' + br[1] + '. Swap ' + br[2] + ' for which point so no function fits?';
    if (/so that no function could pass through all three/.test(t)) return '';   // its other part needs part a's answer
    // level 4 asks for the reason with the table or graph on screen: a short stem, so it can be read in 12 s
    if (level === 4 && /^Is (the relation in this table|this graph) a function\? Which reason is right\?$/.test(t)) return 'Is it a function? Which reason is right?';
    var ln = /^Is each line a function\? .+?\. ([xy] = −?\d+) \(the (vertical|horizontal) line\)\. Function\?$/.exec(t);
    if (ln) return 'Is the line ' + ln[1] + ' a function?';
    var s = sentences(t);
    // a situation's domain or range comes from its story ("until it is empty"): drop the rule, keep the story
    if (t.length > MAX && /What is the (domain|range)\?$/.test(t) && /until/.test(s[0])) {
      s = s.filter(function (x, k) { return k === 0 || k === s.length - 1 || !/\w\([a-z]\) = /.test(x); }); t = s.join(' ');
    }
    // leading context: keep the sentence that defines the rule, and the question
    while (t.length > MAX && s.length > 2 && /\w\([a-z]\) = /.test(s.slice(1).join(' '))) { s.shift(); t = s.join(' '); }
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
        // "a. Find G(4)." on its own: without the letter, the adapter keeps the stem's "each" as it is
        parts.push(p.kind === 'num' ? Object.assign({}, p, { q: String(p.q).replace(/^\s*[a-d]\.\s*/, '') }) : p);
        whys.push(aligned ? finals[k].why : p.kind === 'num' && p.ans && p.ans.length === 1 && p.labs && p.labs.length === 1 ? plain(p.labs[0]) + ' ' + fracText(p.ans[0]) + '.' : String(it.answer || ''));
      }
    });
    return Object.assign({}, it, { stem: stem, parts: parts, steps: whys.map(function (w) { return { final: true, why: w }; }) });
  }
  // the battle questions from one Check question, as fighter questions with their form
  function adapt(it, sk, level, key) {
    var w = W(), out = [], yesNo = [], reason = false;
    w.SFA_U3_BATTLE.fromItem(splitParts(it), sk, level, key).forEach(function (b) {
      var q = fighterQ(b, level); if (!q) return;
      q.skill = sk;
      // a bare YES / NO when the same question also asks for the reason: the reason teaches more, so the YES / NO
      // is kept only when the reason is too long to read in time
      if ((sk === 'f1' || sk === 'f2') && b.opts && b.opts.join() === 'YES,NO' && it.parts.length > 1) yesNo.push(q);
      else { out.push(q); if (/Which reason is right\?$/.test(q.show.text)) reason = true; }
    });
    // level 4, the Champion fight, asks for the reason (short options) and never just YES / NO
    return reason || level === 4 ? out : out.concat(yesNo);
  }
  // level 4: the Check's reasons as short lines, so the "prove it fails" questions can be read in a fight
  var SHORTER = [
    [/^Input (−?\d+) has two outputs: (\(.*?\)) and (\(.*?\))\. Not a function\.$/, '$2 and $3 share input $1'],
    [/^Input (−?\d+) has two arrows, to (−?\d+) and (−?\d+)\. Not a function\.$/, 'Input $1 goes to $2 and $3'],
    [/^Input (−?\d+) has two arrows, so it is not a function\.$/, 'Input $1 has two arrows: not a function'],
    [/^Every input has exactly one output\. It is a function\.$/, 'Each input has one output: a function'],
    [/^Each input has exactly one arrow\. It is a function\.$/, 'Each input has one arrow: a function'],
    [/^Every vertical line crosses the graph at most once\. It is a function\.$/, 'No vertical line crosses twice: a function'],
    [/^The vertical line (x = −?\d+) crosses it at (\(.*?\)) and (\(.*?\))\. Not a function\.$/, '$1 meets it at $2 and $3'],
    [/^The vertical line (x = −?\d+) crosses it twice, so it is not a function\.$/, '$1 crosses it twice: not a function'],
    [/^The horizontal line (y = [−\d.]+) crosses it.*?, so it is (not )?a function\.$/, '$1 crosses it, so it is $2a function'],
    [/^Output (−?\d+) appears twice, so it is not a function\.$/, 'Output $1 repeats, so not a function'],
    [/^Output (−?\d+) has two arrows landing on it, so it is not a function\.$/, 'Output $1 has two arrows: not a function'],
    [/^Input (−?\d+) appears twice, so it is still a function\.$/, 'Input $1 repeats, but it is a function'],
    [/^The inputs are not in order, so it is not a function\.$/, 'Inputs out of order: not a function'],
    [/^The outputs are bigger than the inputs, so it is not a function\.$/, 'Outputs bigger than inputs: not a function'],
    [/^It goes off the edge of the grid, so it is not a function\.$/, 'It goes off the grid: not a function'],
    [/^It is not a straight line going up, so it is not a function\.$/, 'Not a straight line: not a function'],
    [/^It is curved, so it is a function\.$/, 'It is curved, so it is a function']
  ];
  function shortReason(o) {
    for (var k = 0; k < SHORTER.length; k++) if (SHORTER[k][0].test(o)) return o.replace(SHORTER[k][0], SHORTER[k][1]).replace(/\s+/g, ' ');
    return o;
  }
  function numbersIn(t) { return (t.replace(FRACTION_INPUT_G, '').match(/\d+(\.\d+)?/g) || []).map(parseFloat); }
  // level 1 keeps to small numbers: everything within 20, apart from one fixed total of at most 100 ("holds 80 litres")
  function smallForLevel1(t) { var ns = numbersIn(t); return ns.every(function (n) { return n <= 100 && n === Math.round(n); }) && ns.filter(function (n) { return n > 20; }).length <= 1; }
  // fractions: none at levels 1 and 2; from level 3 only as an input in the text, like f(5/2); never in an option
  // (a fraction answer would need a calculator-sized division, like 420 ÷ 25, in a fight)
  // level 4 options may be halves (500 ÷ 40 = 25/2); nothing that needs a calculator, like 420 ÷ 25 = 84/5
  function optionOK(o, level) { return level < 4 ? !FRACTION.test(o) : !(o.match(/\/\d+/g) || []).some(function (d) { return d !== '/2'; }); }
  function fractionsOK(text, opts, level) {
    if (!opts.every(function (o) { return optionOK(o, level); })) return false;
    if (level < 3) return !FRACTION.test(text);
    return !FRACTION.test(text.replace(FRACTION_INPUT_G, ''));
  }
  // questions at level 4 that are no harder than level 2: plain interval notation of one interval, an easy line
  function tooEasyForLevel4(text, opts) {
    if (/^Write this (set|inequality) in interval notation\..*[<≤]/.test(text) && !opts.some(function (o) { return /∪|∞/.test(o); })) return true;
    return /^Is the line [xy] = −?\d+ a function\?$/.test(text);
  }
  function readLen(text, opts) { return text.length + Math.ceil(opts.reduce(function (a, o) { return a + o.length; }, 0) / 2); }
  function bandOf(n) { for (var k = 0; k < BANDS.length; k++) if (n <= BANDS[k]) return BANDS[k]; return 0; }
  function timeFor(level, form, band) {
    var think = (form.indexOf('tap') === 0 ? 2000 : 3000) + 500 * (level - 1) + (/fig$/.test(form) ? 1500 : 0);
    return Math.ceil((think + band / READ_CPS * 1000) / 500) * 500;
  }
  function fighterQ(it, level) {
    var text = shorten(clean(it.q), level), whyAll = clean(it.why), ask = /What is the (domain|range)\?$/.exec(text), q;
    // "Domain …. Range …": the line for the box asked about
    if (ask) { var at = whyAll.search(new RegExp('\\b' + ask[1].charAt(0).toUpperCase() + ask[1].slice(1) + '\\b')); if (at > 0) whyAll = whyAll.slice(at); }
    var why = firstSentence(whyAll);
    if (!text || text.length > MAX_TEXT[level] || text.indexOf(EMDASH) >= 0 || /²|\^2/.test(text) || !why) return null;
    if (level === 1 && !smallForLevel1(text)) return null;
    if (it.k === 'poll') {
      var opts = (it.opts || []).map(clean);
      if (opts.length < 2 || opts.length > 4 || opts.some(function (o) { return !o || o.indexOf(EMDASH) >= 0; })) return null;
      if (opts.filter(function (o, j) { return opts.indexOf(o) === j; }).length !== opts.length) return null;
      // an interval from a number to itself ("[1, 1]", from a flat graph) is no way to show one value
      if (opts.some(function (o) { return /[([](−?[\d/]+), \1[)\]]/.test(o); })) return null;
      if (level === 1 && !opts.every(function (o) { return numbersIn(o).every(function (n) { return n <= 100; }); })) return null;
      if (!(it.ans >= 0 && it.ans < opts.length && it.ans === Math.floor(it.ans))) return null;
      var ans = it.ans, right0 = opts[ans];
      // a wrong option with a fraction the level doesn't allow is left out (the right one can't be)
      if (!optionOK(right0, level)) return null;
      opts = opts.filter(function (o, k) { return k === ans || optionOK(o, level); }); ans = opts.indexOf(right0);
      if (opts.length < 2) return null;
      if (level === 4 && /Which reason is right\?$/.test(text)) {
        opts = opts.map(shortReason);
        if (opts.some(function (o) { return o.length > SHORT_OPT; }) || opts.filter(function (o, k) { return opts.indexOf(o) === k; }).length !== opts.length) return null;
      }
      // long options (a reason each): the right one and two wrong ones, so it can be read in time
      if (opts.length === 4 && opts.join('').length > 120) { var right = opts[ans]; opts = opts.filter(function (o, k) { return k === ans || k !== (ans + 3) % 4; }); ans = opts.indexOf(right); }
      q = { show: { text: text, choices: opts }, answer: ans };
    } else if (it.k === 'number') {
      var a = it.ans, top = level === 1 ? 20 : 99;
      if (it.tol || a !== Math.round(a) || /\d\.\d/.test(text)) return null;
      why = why.replace(/^The answer is [^.]*\.\s*/, '') || why;
      if (Math.abs(a) <= 20 && mental(text)) q = { show: { text: text }, answer: a };
      else {
        // too big to type in a fight: tap one, with the usual slips; still mental-maths sized (two digits at most,
        // within 20 at level 1)
        var wr = slips(text, a).filter(function (x) { return Math.abs(x) <= top; });
        if (Math.abs(a) > top || wr.length < 3) return null;
        var r = FMT.qrng(FMT.hash(text.length * 7919 + a), 0), list = [a].concat(wr), j, h, t;
        for (j = list.length - 1; j > 0; j--) { h = Math.floor(r() * (j + 1)); t = list[j]; list[j] = list[h]; list[h] = t; }
        q = { show: { text: text, choices: list.map(numText) }, answer: list.indexOf(a) };
      }
    } else return null;
    var ch = q.show.choices || [];
    if (!fractionsOK(text, ch, level)) return null;
    if (level === 4 && tooEasyForLevel4(text, ch)) return null;
    if (it.figHtml) q.show.figHtml = it.figHtml;
    q.why = why; q.lv = level;
    q.form = (q.show.choices ? 'tap' : 'typed') + (it.figHtml ? 'fig' : '');
    q.band = bandOf(readLen(text, ch));
    if (!q.band) return null;
    q.T = timeFor(level, q.form, q.band);
    if (q.T > MAX_T) return null;
    q.kind = q.form + '@' + q.band;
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
    var p = { n: 0, kinds: [], by: {} };
    for (var s = 0; s < SAMPLE; s++) make1(sk, level, 'ptg-profile' + s).forEach(function (q) {
      if (!p.by[q.kind]) { p.by[q.kind] = []; p.kinds.push(q.kind); }
      p.by[q.kind].push(q); p.n++;
    });
    p.kinds.sort();
    return (profiles[key] = p);
  }
  // question i: the criteria take turns (f, e, d); each criterion goes through its skills in an order shuffled per
  // round by (level, round) only. A skill with no fast questions at this level gives its turn to the next one.
  function skillOf(level, i) {
    var c = SC[i % 3], j = Math.floor(i / 3), round = Math.floor(j / c.length), order = c.slice(), k, h, t;
    for (k = order.length - 1; k > 0; k--) { h = FMT.hash(level * 7777 + (i % 3) * 1009 + round * 31 + k) % (k + 1); t = order[k]; order[k] = order[h]; order[h] = t; }
    for (k = 0; k < order.length; k++) { t = order[(j + k) % order.length]; if (profile(t, level).n) return t; }
    return null;
  }
  // the slot's kind: form and reading band, picked by (level, i) in proportion to what the skill gives
  function slot(level, i) {
    var sk = skillOf(level, i) || skillOf(level, i + 1) || skillOf(level, i + 2), p = profile(sk, level);
    var pick = FMT.hash(level * 104729 + i * 7 + 3) % p.n, kd, k;
    for (k = 0; k < p.kinds.length; k++) { kd = p.kinds[k]; if (pick < p.by[kd].length) break; pick -= p.by[kd].length; }
    var q = p.by[kd][0];
    return { skill: sk, kind: kd, form: q.form, T: q.T };
  }

  P.quiz = function (level, i) {
    level = lv(level);
    if (!ready()) return { form: 'tap', bonus: false, T: MAX_T };
    var s = slot(level, i);
    return { form: s.form, bonus: false, T: s.T };
  };

  /* ---------- the questions of a fight ---------- */
  // a fight's questions are built in order and kept (a few fights at a time), so no question comes twice
  var fights = {}, fightKeys = [];
  // a question's identity: its text, options and figure (a figure's element ids differ from build to build)
  function keyOf(q) { return q.show.text + '|' + (q.show.choices || []).join('|') + '|' + String(q.show.figHtml || '').replace(/id="[^"]*"|url\(#[^)]*\)/g, ''); }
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
      cand = make1(s.skill, level, 'ptg' + seed + '|' + level + '|' + i + '|' + t).filter(function (c) { return c.kind === s.kind && !F.used[keyOf(c)]; });
      if (cand.length) q = cand[Math.floor(r() * cand.length)];
    }
    if (!q) {   // fall back on the sample questions of that kind
      var pool = profile(s.skill, level).by[s.kind], start = Math.floor(r() * pool.length);
      for (j = 0; j < pool.length && !q; j++) if (!F.used[keyOf(pool[(start + j) % pool.length])]) q = pool[(start + j) % pool.length];
      if (!q) q = pool[start];
    }
    F.used[keyOf(q)] = 1;
    return q;
  }

  P.make = function (seed, level, i) {
    level = lv(level); seed = seed >>> 0;
    var z = P.quiz(level, i);
    if (!ready()) return { form: z.form, bonus: false, T: z.T, show: { text: 'The Unit 3 questions did not load. Reload the page.', choices: ['OK', 'Reload'] }, answer: -1, why: 'Reload the page.', lv: level };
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
