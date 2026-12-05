/* Module: Adding and subtracting integers (g7-integers, Grade 7, 7.NS.1). The Grade 7 flagship
   (curriculum/k10/MANIPULATIVES-RESEARCH.md, Grade 7 section).
   Representations, in the research's order: (1) a context on the vertical number line: the C3 line (g23/vline.js) as a
   thermometer from −10 °C to 10 °C, for order and size first; (2) two-colour counters with zero pairs (g23/counters.js):
   a yellow counter is +1, a red one −1, a zero pair is worth 0, and when there are not enough counters to take away the
   student presses "Add a zero pair" (the model's breaking point, named openly); (3) number-line arrows tip to tail,
   linked to the counters (the same tool draws one arrow per action, and an arrows-only mode builds a sum); (4) the
   symbols and "subtracting is adding the opposite", justified by both models. No "two negatives make a positive" talk,
   no walking/facing mnemonics and no balance scale.
   The detective reads wrong answers against the research tags: two-negs-positive (−3 + (−4) = 7), ignore-double-sign
   (5 − (−3) = 2), bigger-minus-smaller (3 − 7 = 4), sign-of-first (−7 + 3 = −10), wrong-sign-of-larger (−2 + 9 = −7),
   neg-minus-pos (−3 − 4 = 1 or −1), order-by-digit (−8 > −2, or the sign dropped when reading or placing), plus
   distance-drop-sign for the transfer (from −3 to 8 is 5). "More than one way" has its own group (twoways): work it out,
   then rewrite it as adding the opposite, or show it on counters and then with arrows.
   Contexts: a winter camp at Jabal Al-Lawz and dawn in Tabuk, Ulaanbaatar and Seoul, a Red Sea dive, a school lunch
   account, a lift with car-park levels, a Moscow evening. Answers are dialled with the signed dial (G23Dial signed: true).
   Every answer is computed from its numbers and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S, M = '−';
  function f(n) { return n < 0 ? M + Math.abs(n) : String(n); }
  function p(n) { return n < 0 ? '(' + f(n) + ')' : String(n); }
  function eq(a, op, b) { return f(a) + ' ' + (op === '+' ? '+' : M) + ' ' + p(b); }
  function val(a, op, b) { return op === '+' ? a + b : a - b; }
  // the spoken form of a caption: signs read aloud ("negative 4", "minus"), degrees in full
  function spoken(cap) {
    return cap.replace(/ − /g, ' minus ').replace(/\(−(\d+)\)/g, 'negative $1').replace(/−(?=\d)/g, 'negative ').replace(/ \+ /g, ' plus ').replace(/\+(?=\d)/g, 'positive ')
      .replace(/ = /g, ' equals ').replace(/°C/g, ' degrees').replace(/ {2,}/g, ' ').replace(/ ([.,?!:])/g, '$1').trim();
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, orig: function (j) { return (j - k + n * 3) % n; } }; }
  function sg(n) { return n < 0 ? -1 : n > 0 ? 1 : 0; }
  var D = { places: ['h', 't', 'o'], signed: true };

  /* ---------- detectors ---------- */
  function detectAdd(a, b) {
    var ans = a + b;
    return function (v) {
      if (a < 0 && b < 0 && v === -ans) return ['two-negs-positive'];
      if (sg(a) * sg(b) < 0) {
        if (v === -ans && ans !== 0) return ['wrong-sign-of-larger'];
        if (v === sg(a) * (Math.abs(a) + Math.abs(b)) || v === Math.abs(a) + Math.abs(b)) return ['sign-of-first'];
      }
      if (Math.abs(v - ans) === 1) return ['slip'];
      return ['count-error'];
    };
  }
  function detectSub(a, b) {
    var ans = a - b;
    return function (v) {
      if (b < 0) { if (v === a + b) return ['ignore-double-sign']; }
      else if (b > 0) {
        if (a >= 0 && a < b && v === b - a) return ['bigger-minus-smaller'];
        if (a < 0 && (v === a + b || v === -(a + b))) return ['neg-minus-pos'];
        if (a < 0 && v === -ans) return ['two-negs-positive'];
      }
      if (Math.abs(v - ans) === 1) return ['slip'];
      return ['count-error'];
    };
  }
  function detectRead(v0) { return function (v) { return v === -v0 ? ['order-by-digit'] : Math.abs(v - v0) === 1 ? ['slip'] : ['count-error']; }; }
  function claimFor(a, op, b) { return op === '+' ? (sg(a) * sg(b) < 0 ? 'add-diff' : 'add-same') : b < 0 ? 'sub-neg' : 'sub-pos'; }

  /* ---------- pictures ---------- */
  function CF(cfg) { return { tool: 'counters', cfg: cfg }; }  // a still counters mat and/or number line
  function TH(c) { return Object.assign({ mode: 'place', step: 1, steps: ['place'], showHalf: false, suffix: '°C', stepHint: false, confirm: false, labelEvery: 5 }, c); }
  function VF(v, label) { return { tool: 'vline', cfg: TH({ value: v, lo: -10, hi: 10, placed: v, label: label, readout: 'hidden' }) }; }
  function lineFor(vals) { var lo = Math.min.apply(null, [0].concat(vals)), hi = Math.max.apply(null, [0].concat(vals)); return { lo: Math.floor((lo - 2) / 2) * 2, hi: Math.ceil((hi + 2) / 2) * 2 }; }
  // the counters after a op b: a's counters, zero pairs added when needed, b put in or taken away (crossed)
  function matFor(a, op, b) {
    var pos = Math.max(a, 0), neg = Math.max(-a, 0), acts = [];
    if (op === '+') acts.push([b > 0 ? 'pos' : 'neg', Math.abs(b)]);
    else { var s = b > 0 ? 'pos' : 'neg', have = b > 0 ? pos : neg, need = Math.max(0, Math.abs(b) - have); if (need) acts.push(['pair', need]); acts.push([b > 0 ? 'takePos' : 'takeNeg', Math.abs(b)]); }
    var cross = op === '-' ? (b > 0 ? { pos: b } : { neg: -b }) : null;
    return { pos: pos, neg: neg, acts: acts, cross: cross };
  }

  /* ---------- questions ---------- */
  function dq(group, a, op, b, say, extra) {
    var it = { group: group, dim: 'procedure', claim: claimFor(a, op, b), kind: 'dial', dial: D, ans: val(a, op, b), data: { calc: [a, op === '+' ? '+' : '-', b] },
      detect: op === '+' ? detectAdd(a, b) : detectSub(a, b), say: T(say || ('What is ' + eq(a, op, b) + '?')) };
    for (var k in extra || {}) it[k] = extra[k];
    return it;
  }
  // counters tool tasks: the student does a op b on the mat; checked by the actions and the value
  function ctask(a, op, b, o) {
    o = o || {}; var ans = val(a, op, b), sub = op === '-';
    var cfg = { pos: sub ? Math.max(a, 0) : 0, neg: sub ? Math.max(-a, 0) : 0, readout: o.readout || 'live', line: o.line === false ? null : lineFor([a, ans, sub ? a - b : a + b]) };
    cfg.allow = sub ? (b > 0 ? { takePos: true, pair: true, cancel: true } : { takeNeg: true, pair: true, cancel: true }) : { pos: true, neg: true, cancel: true };
    var check, example, diag;
    if (sub) {
      var s = b > 0 ? 'pos' : 'neg', need = Math.max(0, Math.abs(b) - (b > 0 ? cfg.pos : cfg.neg));
      check = function (st) { return st.taken[s] === Math.abs(b) && st.value === ans; };
      example = { acts: (need ? [['pair', need]] : []).concat([[b > 0 ? 'takePos' : 'takeNeg', Math.abs(b)]]) };
      diag = function (st) {
        if (st.taken[s] < Math.abs(b)) return T('Take away ' + Math.abs(b) + (b > 0 ? ' yellow' : ' red') + ' counters. ~ Not enough? ~ Add zero pairs first: ~ they are worth 0.');
        if (st.taken[s] > Math.abs(b)) return T('You took away too many. ~ Start again and take away ' + Math.abs(b) + '.');
        return T('Look at what is left on the mat.');
      };
    } else {
      check = function (st) { return st.value === ans && st.pairs === 0 && st.added.neg >= Math.max(-a, 0) + Math.max(-b, 0) && st.added.pos >= Math.max(a, 0) + Math.max(b, 0); };
      example = { acts: [[a > 0 ? 'pos' : 'neg', Math.abs(a)], [b > 0 ? 'pos' : 'neg', Math.abs(b)]].concat(sg(a) * sg(b) < 0 ? [['cancel', 1]] : []) };
      diag = function (st) {
        if (st.pairs) return T('Now remove the zero pairs. ~ They are worth 0.');
        return T('Put in ' + (a < 0 ? Math.abs(a) + ' red' : a + ' yellow') + ' for ' + f(a) + ', ~ then ' + (b < 0 ? Math.abs(b) + ' red' : b + ' yellow') + ' for ' + f(b) + '.');
      };
    }
    var it = { kind: 'tool', tool: 'counters', cfg: cfg, check: check, example: example, diag: diag, claim: o.claim || claimFor(a, op, b), data: { value: ans },
      say: T(o.say || ('Show ' + eq(a, op, b) + ' with the counters.')), done: T(o.done || (eq(a, op, b) + ' = ' + f(ans) + '.')) };
    for (var k in o.extra || {}) it[k] = o.extra[k];
    return it;
  }
  // arrows tool: build a + c as two arrows from 0
  function atask(a, c, say, o) {
    o = o || {}; var L = lineFor([a, a + c]);
    function acts(n) { return [n > 0 ? 'right' : 'left', Math.abs(n)]; }
    return Object.assign({ kind: 'tool', tool: 'counters', cfg: { mat: false, line: L, readout: o.readout || 'live' },
      check: function (st) { return st.arrows.length === 2 && st.arrows[0] === a && st.arrows[1] === c; }, example: { acts: [acts(a), ['arrow', 1], acts(c)] },
      diag: function (st) { return !st.arrows.length || st.arrows[0] !== a ? T('First arrow: from 0 to ' + f(a) + '.') : T('Second arrow: ' + (c > 0 ? c + ' to the right.' : Math.abs(c) + ' to the left.')); },
      say: T(say), done: T(o.done || (f(a) + ' + ' + p(c) + ' = ' + f(a + c) + '.')) }, o.extra || {});
  }
  function support(it) { it.support = true; return it; }

  /* ---------- order (the thermometer) ---------- */
  function orderCities(k) {
    var ch = cyc(['Ulaanbaatar, −8 °C', 'Seoul, −2 °C'], k);
    return { group: 'order', dim: 'concept', claim: 'order', kind: 'choose', fig: CF({ mat: false, line: { lo: -10, hi: 4 }, points: [{ v: -8, lab: 'U' }, { v: -2, lab: 'S' }] }),
      say: T('At 7 am it was −8 °C in Ulaanbaatar ~ and −2 °C in Seoul. ~~ Which city was colder?'), choices: ch.choices, ans: ch.ans, detect: function (i) { return ch.orig(i) === 1 ? ['order-by-digit'] : ['slip']; } };
  }
  function orderGreater(x, y, k) {
    var big = Math.max(x, y), small = Math.min(x, y), ch = cyc([f(big), f(small)], k);
    return { group: 'order', dim: 'concept', claim: 'order', kind: 'choose', big: true, say: T('Which is greater: ~ ' + f(x) + ' or ' + f(y) + '?'), choices: ch.choices, ans: ch.ans,
      detect: function (i) { return ch.orig(i) === 1 ? ['order-by-digit'] : ['slip']; } };
  }
  function orderList(nums, k) {
    var srt = nums.slice().sort(function (a, b) { return a - b; }), bySize = nums.slice().sort(function (a, b) { return Math.abs(a) - Math.abs(b) || a - b; });
    var ch = cyc([srt.map(f).join(', '), bySize.map(f).join(', '), srt.slice().reverse().map(f).join(', ')], k);
    return { group: 'order', dim: 'concept', claim: 'order', kind: 'choose', say: T('Put in order, ~ least to greatest: ~ ' + nums.map(f).join(', ') + '.'), choices: ch.choices, ans: ch.ans,
      detect: function (i) { return ch.orig(i) === 1 ? ['order-by-digit'] : ['slip']; } };
  }
  function readTherm(v, ctx) {
    return { group: 'order', dim: 'procedure', claim: 'order', kind: 'dial', dial: D, ans: v, data: { value: v }, fig: VF(v, false), detect: detectRead(v),
      say: T(ctx + ' ~ What temperature does the thermometer show, in °C?') };
  }
  function placeTherm(v, ctx, sup) {
    var it = { group: 'order', dim: 'procedure', claim: 'order', kind: 'tool', tool: 'vline', cfg: TH({ value: v, lo: -10, hi: 10, readout: sup ? 'live' : 'hidden' }),
      check: function (st) { return st.placed === v; }, example: { placed: v },
      detect: function (st) { if (!st || st.placed == null) return ['slip']; if (st.placed === -v) return ['order-by-digit']; if (Math.abs(st.placed - v) === 1) return ['slip']; return ['count-error']; },
      diag: function (st) { return st.placed == null ? S('Drag the card onto the thermometer.') : st.placed === -v ? T('Below zero means under the 0 mark.') : st.placed > v ? T('Too warm. ~ Go lower.') : T('Too cold. ~ Go higher.'); },
      say: T(ctx + ' ~ Show ' + f(v) + ' °C on the thermometer.') };
    if (sup) { it.support = true; it.say = T('Start at 0. ~ ' + f(v) + ' °C is ' + Math.abs(v) + ' marks below 0. ~ Put the card there.'); }
    return it;
  }

  /* ---------- more than one way ---------- */
  function flexOpp(a, b, k) {
    var c = -b, ch = cyc([f(a) + ' + ' + p(c), f(a) + ' + ' + p(b), f(-a) + ' + ' + p(c)], k);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      dq('twoways', a, '-', b, 'Work out ' + eq(a, '-', b) + ' your way.', { claim: claimFor(a, '-', b) }),
      { kind: 'choose', claim: 'opposite', say: T('Now a second way. ~ Which addition has the same value as ' + eq(a, '-', b) + '?'), choices: ch.choices, ans: ch.ans,
        detect: function (i) { var j = ch.orig(i); return j === 1 ? [b < 0 ? 'ignore-double-sign' : 'neg-minus-pos'] : ['count-error']; } }
    ] };
  }
  function flexModels(a, b) {
    var ans = a - b, it = ctask(a, '-', b, { say: 'Work out ' + eq(a, '-', b) + ' with the counters.' });
    delete it.claim; it.claim = claimFor(a, '-', b);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [it,
      atask(a, -b, 'A second way: ~ adding the opposite. ~ Build ' + f(a) + ' + ' + p(-b) + ' with two arrows from 0.', { extra: { claim: 'opposite' }, done: f(a) + ' + ' + p(-b) + ' = ' + f(ans) + ', ~ the same as ' + eq(a, '-', b) + '.' })] };
  }
  function flexSupport(a, b) {
    var m = matFor(a, '-', b);
    return { group: 'twoways', dim: 'flexible', claim: 'opposite', support: true, kind: 'dial', dial: D, ans: a - b, data: { calc: [a, '+', -b] }, detect: detectAdd(a, -b),
      fig: CF({ pos: m.pos, neg: m.neg, acts: m.acts, cross: m.cross, line: lineFor([a, a - b]), arrows: [a, -b] }),
      say: T('Taking away ' + p(b) + ' from ' + f(a) + ' left the same counters ~ as adding ' + p(-b) + '. ~ What is ' + f(a) + ' + ' + p(-b) + '?') };
  }

  /* ---------- micro-lessons ---------- */
  function microOrder() {
    return { group: 'order', dim: 'concept', support: true, micro: true, microFor: ['order-by-digit'], screens: [
      { kind: 'talk', fig: CF({ mat: false, line: { lo: -10, hi: 4 }, points: [{ v: -8 }, { v: -2 }] }), say: T('−8 is 8 below zero. ~ −2 is only 2 below zero. ~ Further left, or further down a thermometer, ~ means smaller and colder. ~ So −8 is less than −2.') },
      { kind: 'choose', fig: CF({ mat: false, line: { lo: -10, hi: 4 }, points: [{ v: -3 }, { v: -9 }] }), say: T('Which is greater: ~ −3 or −9?'), choices: ['−3', '−9'], ans: 0, right: T('Yes. ~ −3 is closer to zero, ~ so it is greater.') }
    ] };
  }
  function microSame() {
    return { group: 'same', dim: 'concept', support: true, micro: true, microFor: ['two-negs-positive'], screens: [
      { kind: 'talk', fig: CF({ neg: 3, acts: [['neg', 4]], line: { lo: -10, hi: 2 }, arrows: [-3, -4] }), say: T('−3 + (−4). ~ 3 red counters, ~ then 4 more red counters. ~ No yellow, ~ so no zero pairs. ~ 7 red counters: ~ −7. ~ On the line, ~ both arrows go left.') },
      dq('same', -5, '+', -2, 'What is −5 + (−2)?', { fig: CF({ neg: 5, acts: [['neg', 2]] }), done: T('−7. ~ Putting in more negatives makes it more negative.') })
    ] };
  }
  function microDiff() {
    return { group: 'diff', dim: 'concept', support: true, micro: true, microFor: ['wrong-sign-of-larger', 'sign-of-first', 'count-error'], screens: [
      { kind: 'talk', fig: CF({ neg: 7, acts: [['pos', 3]], line: { lo: -8, hi: 2 }, arrows: [-7, 3] }), say: T('−7 + 3. ~ Each yellow counter pairs with a red one: ~ 3 zero pairs, ~ worth 0. ~ 4 red counters are left: ~ −4. ~ On the line: ~ 7 left, ~ then 3 right, ~ and we land on −4.') },
      ctask(-2, '+', 9, { say: 'Show −2 + 9 with the counters. ~ Then remove the zero pairs.', done: '7 yellow are left: ~ −2 + 9 = 7. ~ More yellow than red, ~ so the answer is positive.' })
    ] };
  }
  function microSubPos() {
    return { group: 'subpos', dim: 'concept', support: true, micro: true, microFor: ['bigger-minus-smaller'], screens: [
      { kind: 'talk', fig: CF({ pos: 3, acts: [['pair', 4], ['takePos', 7]], cross: { pos: 7 }, line: { lo: -6, hi: 4 }, arrows: [3, -7] }), say: T('3 − 7. ~ There are only 3 yellow counters to take away 7. ~ Add 4 zero pairs: ~ the value is still 3. ~ Now take away 7 yellow. ~ 4 red are left: ~ 3 − 7 = −4, ~ not 4.') },
      ctask(2, '-', 6, { say: 'Your turn: ~ 2 − 6. ~ Add zero pairs, ~ then take away 6 yellow.', done: '4 red are left: ~ 2 − 6 = −4.' })
    ] };
  }
  function microNegMinusPos() {
    return { group: 'subpos', dim: 'concept', support: true, micro: true, microFor: ['neg-minus-pos'], screens: [
      { kind: 'talk', fig: CF({ neg: 3, acts: [['pair', 4], ['takePos', 4]], cross: { pos: 4 }, line: { lo: -10, hi: 2 }, arrows: [-3, -4] }), say: T('−3 − 4. ~ Take away 4 yellow: ~ add 4 zero pairs first, ~ then take the yellow away. ~ 7 red are left: ~ −7. ~ Taking away a positive moves left, ~ further from zero.') },
      dq('subpos', -2, '-', 5, 'What is −2 − 5?', { fig: CF({ mat: false, line: { lo: -10, hi: 2 }, arrows: [-2, -5], hideEnd: true }), done: T('−7. ~ Start at −2 and go 5 further left.') })
    ] };
  }
  function microSubNeg() {
    return { group: 'subneg', dim: 'concept', support: true, micro: true, microFor: ['ignore-double-sign'], screens: [
      { kind: 'talk', fig: CF({ pos: 5, acts: [['pair', 3], ['takeNeg', 3]], cross: { neg: 3 }, line: { lo: -2, hi: 10 }, arrows: [5, 3] }), say: T('5 − (−3). ~ There are no red counters to take away. ~ Add 3 zero pairs: ~ still worth 5. ~ Take away 3 red. ~ 8 yellow are left. ~ Taking away −3 gave the same as adding 3.') },
      ctask(4, '-', -2, { say: 'Your turn: ~ 4 − (−2). ~ Add zero pairs, ~ then take away 2 red.', done: '6 are left: ~ 4 − (−2) = 6, ~ the same as 4 + 2.' })
    ] };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: CF({ neg: 2, acts: [['pair', 6], ['takeNeg', 6]], cross: { neg: 6 }, line: { lo: -4, hi: 6 }, arrows: [-2, 6] }), say: T('−2 − (−6). ~ On the mat: ~ add zero pairs, ~ take away 6 red, ~ 4 yellow are left. ~ On the line: ~ −2 + 6 lands on 4. ~ Subtracting −6 is adding 6.') },
      { kind: 'dial', dial: D, ans: 4, data: { calc: [-3, '+', 7] }, fig: CF({ mat: false, line: { lo: -4, hi: 6 }, arrows: [-3, 7], hideEnd: true }), say: T('−3 − (−7) is the same as −3 + 7. ~ Where do the arrows land?'), done: T('4. ~ Both ways give 4.') }
    ] };
  }

  /* ---------- transfer ---------- */
  function rise(lo, hi, say, fig) { return { group: 'distance', claim: 'distance', kind: 'dial', dial: D, ans: hi - lo, data: { calc: [hi, '-', lo] }, fig: fig,
    detect: function (v) { if (lo < 0 && hi > 0 && v === hi + lo) return ['distance-drop-sign']; if (lo < 0 && hi < 0 && v === -hi - lo) return ['ignore-double-sign']; if (v === lo - hi) return ['bigger-minus-smaller']; return Math.abs(v - (hi - lo)) === 1 ? ['slip'] : ['count-error']; }, say: T(say) }; }
  function story(calc, say, detect, fig) {
    var v = calc[0]; for (var i = 1; i < calc.length; i += 2) v = calc[i] === '+' ? v + calc[i + 1] : v - calc[i + 1];
    return { group: 'context', claim: 'apply', kind: 'dial', dial: D, ans: v, data: { calc: calc }, detect: detect, fig: fig, say: T(say) };
  }

  G23.module({
    id: 'g7-integers', title: 'Adding and subtracting integers', grade: '7', strand: 'The number system', icon: '±', retainGroups: ['diff', 'subneg', 'twoways'],
    claims: {
      'order': 'Places and orders integers on a thermometer and a number line (−8 < −2)',
      'zero-pair': 'Uses zero pairs: a number and its opposite make 0',
      'add-same': 'Adds integers with the same sign (−3 + (−4) = −7)',
      'add-diff': 'Adds integers with different signs (−7 + 3 = −4)',
      'sub-pos': 'Subtracts a positive, including past zero (3 − 7 = −4)',
      'sub-neg': 'Subtracts a negative, adding zero pairs when needed (5 − (−3) = 8)',
      'opposite': 'Rewrites subtraction as adding the opposite and explains why with counters or arrows',
      'flexible': 'Works out the same calculation two ways (counters and arrows, or adding the opposite)',
      'distance': 'Finds the change or distance between two integers (from −3 to 8 is 11)',
      'apply': 'Uses integer addition and subtraction in contexts (temperature, depth, money)'
    },
    misconceptions: {
      'two-negs-positive': { label: 'Says two negatives make a positive when adding (−3 + (−4) = 7)', foundational: true, warmup: 'g7-two-negs' },
      'ignore-double-sign': { label: 'Treats subtracting a negative as subtracting (5 − (−3) = 2)', foundational: true, warmup: 'g7-zero-pairs' },
      'bigger-minus-smaller': { label: 'Takes the smaller from the bigger whatever the order (3 − 7 = 4)', foundational: true, warmup: 'g7-zero-pairs' },
      'sign-of-first': { label: 'Adds the sizes when the signs differ, keeping a sign (−7 + 3 = −10)', warmup: 'g7-two-negs' },
      'wrong-sign-of-larger': { label: 'Right size, wrong sign when the signs differ (−2 + 9 = −7)' },
      'neg-minus-pos': { label: 'Moves the wrong way subtracting from a negative (−3 − 4 = 1 or −1)' },
      'order-by-digit': { label: 'Orders negatives by their digits or drops the sign (−8 > −2)', foundational: true, warmup: 'g7-order' },
      'distance-drop-sign': { label: 'Finds the distance across zero by subtracting the sizes (from −3 to 8 is 5)' },
      'count-error': { label: 'Counting errors, no clear pattern yet' }
    },
    probes: {
      'order-by-digit': { confirm: [1], screen: { kind: 'choose', say: T('Quick question. ~ Which is colder: ~ −9 °C or −4 °C?'), choices: ['−9 °C', '−4 °C'], ans: 0 } },
      'two-negs-positive': { confirm: [1], alt: { 2: 'sign-of-first' }, screen: { kind: 'choose', fig: CF({ neg: 6 }), say: T('Quick question. ~ 4 red counters and 2 more red counters. ~ What are they worth?'), choices: ['−6', '6', '−2'], ans: 0 } },
      'wrong-sign-of-larger': { confirm: [1], alt: { 2: 'sign-of-first' }, screen: { kind: 'choose', fig: CF({ neg: 2, acts: [['pos', 9]] }), say: T('Quick question. ~ −2 + 9. ~ When the zero pairs go, ~ which counters are left?'), choices: ['7 yellow', '7 red', '11 yellow'], ans: 0 } },
      'sign-of-first': { confirm: [1], screen: { kind: 'choose', say: T('Quick question. ~ In −7 + 3, ~ what happens to the 3 yellow counters?'), choices: ['They make zero pairs with 3 red', 'They join the red: 10 counters', 'Nothing happens to them'], ans: 0 } },
      'bigger-minus-smaller': { confirm: [0], screen: { kind: 'choose', say: T('Quick question. ~ Is 3 − 7 the same as 7 − 3?'), choices: ['Yes, both are 4', 'No: 3 − 7 is −4'], ans: 1 } },
      'neg-minus-pos': { confirm: [1], screen: { kind: 'choose', say: T('Quick question. ~ Start at −3 on a number line ~ and take away 4. ~ Where do you land?'), choices: ['−7, further left', '1, to the right'], ans: 0 } },
      'ignore-double-sign': { confirm: [1], screen: { kind: 'choose', say: T('Quick question. ~ 5 − (−3) takes away negatives. ~ Is the answer more or less than 5?'), choices: ['More than 5', 'Less than 5'], ans: 0 } }
    },
    howOptions: ['I used counters in my head', 'I pictured a number line', 'I added the opposite', 'I just knew it'],
    warmups: {
      'g7-zero-pairs': { title: 'Take away what is not there', skill: 'g7-integers',
        demo: { tool: 'counters', cfg: { pos: 3, allow: { takeNeg: true, takePos: true, pair: true, cancel: true }, line: { lo: -4, hi: 8 } } },
        launch: 'Write 3 − (−2) and 3 − 7. Ask: "Which of these is more than 3? Which is less?" Take votes before any working.',
        steps: ['Show 3 yellow counters. Try to take away 2 red: there are none.', 'Add 2 zero pairs and ask what the mat is worth now (still 3). Take away 2 red: 5 yellow left.', 'Point at the strip: 3 + 0 − (−2) = 5, and the arrows: 3 then 2 more to the right. Do 3 − 7 the same way: add 4 zero pairs, take 7 yellow, −4.'],
        talk: ['Why does adding a zero pair not change the value?', 'Taking away −2 gave the same answer as which addition?'],
        listen: 'Listen for "add zero pairs, it is still worth the same". Students who answer 1 for 3 − (−2) are subtracting 2; students who answer 4 for 3 − 7 take the smaller from the bigger.' },
      'g7-two-negs': { title: 'Is −3 + (−4) really 7?', skill: 'g7-integers',
        demo: { tool: 'counters', cfg: { allow: { pos: true, neg: true, cancel: true }, line: { lo: -10, hi: 10 } } },
        launch: 'Write: Jo says −3 + (−4) = 7 "because two negatives make a positive". Ask the class to agree or disagree.',
        steps: ['Put in 3 red counters, then 4 more red counters. Ask how many zero pairs there are (none).', 'Read the mat: 7 red, −7. Show both arrows going left on the line.', 'Contrast with −7 + 3: three zero pairs disappear, 4 red are left.'],
        talk: ['When do counters disappear, and when do they not?', 'How can you tell the sign of the answer before you work it out?'],
        listen: 'Listen for "zero pairs only happen with one of each colour". Students who say 7 or −10 are using a sign rule without the model.' },
      'g7-order': { title: 'Which is colder?', skill: 'g7-integers',
        demo: { tool: 'vline', cfg: TH({ value: -8, lo: -10, hi: 10, readout: 'live' }) },
        launch: 'Ask: "At dawn it is −8 °C in Ulaanbaatar and −2 °C in Seoul. Where would you rather be?" Then: "Which number is greater?"',
        steps: ['Put −8 °C on the thermometer, then talk through where −2 °C would be.', 'Lower on the thermometer means colder and smaller: −8 < −2.', 'Put 3, −6, 0 and −2 in order from least to greatest.'],
        talk: ['Why is −8 less than −2 even though 8 is more than 2?', 'Which is closer to zero: −1 or −10?'],
        listen: 'Listen for "further below zero is smaller". Students who say −8 > −2 are ordering by the digits.' }
    },
    fb: {
      right: [S('Correct.'), S('Yes, that\'s it.'), S('Well done.')],
      tryAgain: S('Not quite. ~ Have another try.'),
      onePlace: S('Check one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it with a model.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      dialHint: S('Not quite. ~ Picture the counters or the number line, ~ and check the sign.'),
      solveHint: S('Not quite. ~ Picture the counters or the number line.'),
      'hint_two-negs-positive': S('Adding negatives adds more red counters. ~ There are no zero pairs.'),
      'hint_ignore-double-sign': S('Taking away a negative: ~ add zero pairs, then take the red away. ~ Does the value go up or down?'),
      'hint_bigger-minus-smaller': S('There are not enough to take away. ~ Add zero pairs first.'),
      'hint_sign-of-first': S('Different colours make zero pairs. ~ Remove them first.'),
      'hint_wrong-sign-of-larger': S('Which colour is left over after the zero pairs go?'),
      'hint_neg-minus-pos': S('Taking away a positive moves left on the number line.'),
      'hint_order-by-digit': S('Further below zero is smaller and colder.'),
      howAsk: S('You did it without a model. ~ How did you work it out?'),
      howThanks: S('Thank you for telling me how you did it.'),
      sameWay: S('You already found that way.'), anotherWay: S('Another way. ~ Keep going.'),
      noteTry: S('Try another word.'), notesDone: S('Your notes are complete. ~ You wrote them yourself.'),
      probeThanks: S('Thank you. ~ That helps me understand your thinking.'),
      finished: S('Done. ~ Look at everything you showed.'),
      timeUp: S('Time is up for today. ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: S('Welcome back. ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      /* 1. challenge: a winter dawn in the mountains, before any teaching */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: VF(-4, true),
          say: T('Winter camp at Jabal Al-Lawz, in the north of Saudi Arabia. ~ At 6 am it was −4 °C. ~ By noon it was 9 degrees warmer. ~~ About what was the noon temperature?'),
          choices: ['below −10 °C', 'a little above 0 °C', 'about 13 °C'], after: T('Let\'s find out on the thermometer.') }
      ] },
      /* 2. explore: the vertical number line as a thermometer, with negatives below zero */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'vline', cfg: TH({ value: -4, lo: -10, hi: 10, readout: 'live' }), check: function (st) { return st.placed === -4; }, example: { placed: -4 },
          diag: function (st) { return st.placed == null ? S('Drag the card onto the thermometer.') : st.placed === 4 ? T('That is 4 above zero. ~ −4 °C is 4 below zero.') : T('Count the marks from 0.'); },
          say: T('Here is a thermometer. ~ Numbers below zero are negative. ~ Show −4 °C, ~ the 6 am temperature.'), done: T('−4 °C is 4 marks below 0.') },
        { kind: 'dial', dial: D, claim: 'add-diff', ans: 5, data: { calc: [-4, '+', 9] }, fig: VF(-4, true), detect: detectAdd(-4, 9),
          say: T('It warmed up 9 degrees. ~ Count 9 marks up from −4. ~ What was the noon temperature?'), done: T('5 °C. ~ 4 marks up to 0, ~ then 5 more.') }
      ] },
      /* 3. discover: counters, zero pairs, then subtracting more than is there */
      { key: 'discover', screens: [
        { kind: 'talk', fig: CF({ pos: 3, neg: 3 }), say: T('Now a second model. ~ A yellow counter is +1. ~ A red counter is −1. ~ One of each makes a zero pair: ~ together they are worth 0.') },
        ctask(-4, '+', 9, { claim: 'zero-pair', extra: { ev: 'visual' }, say: 'Show −4 + 9: ~ put in 4 red and 9 yellow. ~ Then remove the zero pairs.', done: '5 yellow are left. ~ −4 + 9 = 5, ~ just like the thermometer. ~ The arrows show it too.' }),
        ctask(3, '-', -2, { extra: { ev: 'visual' }, say: '3 − (−2): ~ take away 2 red counters. ~ There are none! ~ Add zero pairs first: ~ they are worth 0.', done: '5 are left. ~ 3 − (−2) = 5.' }),
        { kind: 'choose', ev: 'visual', claim: 'opposite', fig: CF({ mat: false, line: { lo: -2, hi: 8 }, arrows: [3, 2] }), say: T('Taking away −2 left 5, ~ the same as 3 + 2. ~~ Always, sometimes or never: ~ subtracting a number gives the same answer as adding its opposite?'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 0, hint: T('Try 3 − (−2) and 3 + 2. ~ Then 1 − 4 and 1 + (−4).'), right: T('Always. ~ Taking away is the same as putting in the opposite.'), note: 'Subtracting a number is the same as [adding its opposite|subtracting its opposite|adding the number]: 3 − (−2) = 3 + 2.' }
      ] },
      /* 4. interactive notes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'choose', claim: 'zero-pair', fig: CF({ pos: 5, neg: 5 }), say: T('What is 5 + (−5)?'), choices: ['0', '10', '−10'], ans: 0, hint: T('Count the zero pairs.'), right: T('0. ~ Five zero pairs.'), note: 'A number plus its opposite makes [0|double the number|a negative].' },
        { kind: 'choose', claim: 'add-diff', fig: CF({ neg: 6, acts: [['pos', 2]] }), say: T('−6 + 2. ~ After the zero pairs go, ~ what is left?'), choices: ['4 red: −4', '4 yellow: 4', '8 red: −8'], ans: 0, hint: T('2 zero pairs disappear.'), right: T('4 red: −4.'),
          note: 'When the signs are different, the answer has the sign of the number [further from zero|written first|written second].' },
        { kind: 'choose', claim: 'sub-neg', fig: CF({ pos: 2, acts: [['pair', 3]] }), say: T('2 − (−3). ~ There are no red counters. ~ What do we do first?'), choices: ['Add 3 zero pairs', 'Take away 3 yellow', 'Write 0'], ans: 0, hint: T('A zero pair is worth 0.'), right: T('Yes. ~ Then take away 3 red: ~ 5 are left.'),
          note: 'To take away counters that are not there, first add [zero pairs|more yellow|nothing].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      /* 5. guided reasoning */
      { key: 'guided', groups: ['model', 'line', 'mistake', 'twoways'], bank: [
        { group: 'model', dim: 'procedure', claim: 'add-diff', screens: [ctask(-5, '+', 2, { extra: { ev: 'guided' }, say: 'Use the counters. ~ What is −5 + 2?' })] },
        { group: 'model', dim: 'procedure', claim: 'sub-pos', screens: [ctask(2, '-', 5, { extra: { ev: 'guided' }, say: 'Use the counters. ~ What is 2 − 5?' })] },
        { group: 'line', dim: 'procedure', claim: 'add-diff', screens: [atask(-2, 6, 'Build −2 + 6 with arrows: ~ the first from 0 to −2, ~ the second 6 long.', { extra: { ev: 'guided' } })] },
        { group: 'line', dim: 'procedure', claim: 'opposite', screens: [atask(1, -4, '1 − 4 is 1 + (−4). ~ Build it with two arrows.', { extra: { ev: 'guided' }, done: '1 + (−4) = −3, ~ so 1 − 4 = −3.' })] },
        { group: 'mistake', dim: 'concept', claim: 'add-same', screens: [
          { kind: 'choose', ev: 'guided', fig: CF({ neg: 3, acts: [['neg', 4]] }), say: T('Jo wrote −3 + (−4) = 7, ~ "because two negatives make a positive". ~ Kai wrote −7. ~~ Look at the mat. ~ Who is right?'), choices: ['Kai', 'Jo', 'Neither'], ans: 0, data: { n: -7, wrongN: 7 },
            hint: T('Count the counters. ~ Which colour are they?'), right: T('Kai is right. ~ 7 red counters: ~ −7.') },
          { kind: 'choose', ev: 'guided', say: T('What went wrong for Jo?'), choices: ['Putting in negatives makes it more negative', 'Jo should have subtracted', 'Nothing went wrong'], ans: 0, hint: T('Were there any zero pairs?'), right: T('Yes. ~ No zero pairs, ~ just more red.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'sub-pos', screens: [
          { kind: 'choose', ev: 'guided', fig: CF({ pos: 3, acts: [['pair', 4], ['takePos', 7]], cross: { pos: 7 } }), say: T('Mia wrote 3 − 7 = 4. ~ Tom wrote −4. ~~ Who is right?'), choices: ['Tom', 'Mia', 'Neither'], ans: 0, data: { n: -4, wrongN: 4 },
            hint: T('What colour are the counters that are left?'), right: T('Tom is right. ~ 4 red are left.') },
          { kind: 'choose', ev: 'guided', say: T('Why is Mia wrong?'), choices: ['3 − 7 is not the same as 7 − 3', 'You always take the smaller from the bigger', 'Subtracting always makes a number bigger'], ans: 0, hint: T('Is 7 − 3 the same calculation?'), right: T('Yes. ~ Order matters in subtraction.') }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'opposite', screens: [
          { kind: 'choose', ev: 'guided', fig: CF({ pos: 3, acts: [['pair', 2], ['takeNeg', 2]], cross: { neg: 2 }, line: { lo: -2, hi: 8 }, arrows: [3, 2] }), say: T('Sara took 2 red counters away from 3. ~ Ben drew 3 + 2 with arrows. ~~ Do they get the same value?'),
            choices: ['Yes, both get 5', 'No: Sara gets 1', 'No: Ben gets 1'], ans: 0, hint: T('Count what is left on the mat.'), right: T('Yes. ~ Both get 5.') }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'opposite', screens: [
          { kind: 'choose', ev: 'guided', say: T('Which one is not equal to −6 − (−2)?'), choices: ['−6 + (−2)', '−6 + 2', '−4'], ans: 0, hint: T('Subtracting −2 is the same as adding 2.'), right: T('Yes. ~ −6 + (−2) is −8, ~ the others are −4.') }
        ] }
      ] },
      /* 6. on my own: six kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['order', 'same', 'diff', 'subpos', 'subneg', 'twoways'], bank: [
        orderCities(1), orderGreater(-5, -9, 1), orderList([3, -6, 0, -2], 2), readTherm(-6, 'Dawn at the Jabal Al-Lawz camp.'), placeTherm(-7, 'A January night in Tabuk.'),
        placeTherm(-3, '', true), microOrder(),
        dq('same', -3, '+', -4), dq('same', -6, '+', -5), dq('same', -8, '+', -7, 'Lina owes 8 riyals. ~ She borrows 7 more. ~ What is −8 + (−7)?'),
        support(Object.assign(ctask(-4, '+', -3, { line: false }), { group: 'same', dim: 'procedure' })), microSame(),
        dq('diff', -7, '+', 3), dq('diff', -2, '+', 9), dq('diff', 5, '+', -8), dq('diff', -12, '+', 5),
        support(Object.assign(ctask(-6, '+', 2), { group: 'diff', dim: 'procedure' })), microDiff(),
        dq('subpos', 3, '-', 7), dq('subpos', -3, '-', 4), dq('subpos', 2, '-', 9), dq('subpos', -5, '-', 6),
        support(Object.assign(ctask(3, '-', 7), { group: 'subpos', dim: 'procedure' })), microSubPos(), microNegMinusPos(),
        dq('subneg', 5, '-', -3), dq('subneg', -2, '-', -6), dq('subneg', -8, '-', -3), dq('subneg', 1, '-', -7),
        support(Object.assign(ctask(3, '-', -2), { group: 'subneg', dim: 'procedure' })), microSubNeg(),
        flexOpp(4, -6, 0), flexOpp(-3, 5, 1), flexOpp(-7, -2, 2), flexModels(2, 5), flexModels(-1, -4), flexSupport(-5, -8), microTwoWays()
      ] },
      /* 7. transfer: change and distance in contexts, and multi-step stories */
      { key: 'transfer', ev: 'transfer', groups: ['distance', 'context'], bank: [
        rise(-3, 8, 'At dawn in Tabuk it was −3 °C. ~ By 3 pm it was 8 °C. ~~ How many degrees did it warm up?', VF(-3, true)),
        rise(-12, -5, 'A diver in the Red Sea is at −12 m. ~ She swims up to −5 m. ~~ How many metres did she rise?'),
        rise(-3, 6, 'A lift goes from car-park level −3 to floor 6. ~~ How many floors does it rise?'),
        story([-15, '+', 40], 'A school lunch account is at −15 riyals: ~ it owes 15. ~ 40 riyals are paid in. ~~ What is the balance now, in riyals?', detectAdd(-15, 40)),
        story([2, '-', 9], 'At 6 pm in Moscow it was 2 °C. ~ By midnight it had fallen 9 degrees. ~~ What was the temperature at midnight?', detectSub(2, 9)),
        story([-6, '+', 4, '-', 7], 'A submarine is at −6 m. ~ It rises 4 m, ~ then dives 7 m. ~~ Where is it now, in metres?', function (v) { return v === 9 || v === 3 ? ['neg-minus-pos'] : Math.abs(v + 9) === 1 ? ['slip'] : ['count-error']; })
      ] }
    ]
  });
})();
