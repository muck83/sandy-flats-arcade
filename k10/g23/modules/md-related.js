/* Module: Multiplication and division are partners (md-related, Grade 3, 3.OA.6 and 3.OA.4), built for AISR Grade 3
   Unit 3, "Relating multiplication to division" (after md-share, early February 2027).
   Tools: the C1 array builder with the rows fixed (find the missing number of columns) and still arrays. One array gives a
   fact family of four facts; a division is a missing-factor multiplication (24 ÷ 6 = ? because 6 × ? = 24); the unknown can
   be in any place. The detective separates: not finding a missing factor (copying the product, adding or subtracting),
   not trusting that 3 × 4 and 4 × 3 are the same, and seeing a fact family only one way (no division facts from a
   multiplication fact).
   Contexts: cushions and guests in a majlis, chairs in a school hall, classrooms in Riyadh; a toy shop in Tokyo and a park
   in Cairo for transfer. Every answer is computed and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  var PL = { 2: 'twos', 3: 'threes', 4: 'fours', 5: 'fives', 6: 'sixes', 7: 'sevens', 8: 'eights', 9: 'nines', 10: 'tens' };
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  function spoken(cap) {
    return cap.replace(/majlis/g, 'MAJ-lis').replace(/\b(\d+)s\b/g, function (m, n) { return PL[n] || words(+n) + 's'; })
      .replace(/\b(\d+)([A-Z])\b/g, '$1 $2').replace(/(^|\s)\?(?=\s*$)/, '$1what number?').replace(/(^|\s)\?(?=\s|$)/g, '$1what number').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/=/g, ' equals ').replace(/\+/g, ' plus ').replace(/−/g, ' minus ')
      .replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').trim().replace(/^[a-z]/, function (c) { return c.toUpperCase(); });
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  function arr(r, c, o) { return window.G23Fig && G23Fig.array ? G23Fig.array(r, c, o) : ''; }
  function words2(a) { return '<p class="pv-words">' + a + '</p>'; }
  function addCalc(n, k) { var c = [n]; for (var i = 1; i < k; i++) c.push('+', n); return c; }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, at: function (j) { return (k + j) % n; } }; }
  function q(total, by) { if (total % by) throw new Error(total + ' does not divide by ' + by); return total / by; }
  // the four facts of a family, as a card
  function family(a, b) {
    var p = a * b, f = [a + ' × ' + b + ' = ' + p, b + ' × ' + a + ' = ' + p, p + ' ÷ ' + a + ' = ' + b, p + ' ÷ ' + b + ' = ' + a];
    return '<div style="background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:12px;text-align:center"><div style="font:900 22px/1.2 Nunito,system-ui,sans-serif;color:var(--nav);margin-bottom:8px">' + a + ' · ' + b + ' · ' + p + '</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:22px;font-weight:800">' + f.map(function (x) { return '<div style="background:#fff;border:2px solid var(--line);border-radius:12px;padding:8px">' + x + '</div>'; }).join('') + '</div></div>';
  }
  function twoArrays(a, b) { var o = { cell: 24 }; return '<div style="display:flex;gap:14px;justify-content:center;align-items:center;flex-wrap:wrap">' + arr(a, b, o) + arr(b, a, o) + '</div>'; }
  function table(per, rows, target, head) { // a ratio table; the last row gives the total and asks for the count
    var td = 'border:2px solid var(--line);padding:6px 16px;text-align:center';
    return '<div style="background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:14px"><table style="margin:0 auto;border-collapse:collapse;font-size:24px;font-weight:800;background:#fff" aria-label="A table of ' + head[0] + ' and ' + head[1] + '">' +
      '<tr>' + head.map(function (h) { return '<th style="' + td + ';background:var(--paper);font-size:18px">' + h + '</th>'; }).join('') + '</tr>' +
      rows.map(function (r) { return '<tr><td style="' + td + '">' + r + '</td><td style="' + td + '">' + r * per + '</td></tr>'; }).join('') +
      '<tr><td style="' + td + ';color:var(--accent-d)">?</td><td style="' + td + '">' + target + '</td></tr></table></div>';
  }

  /* ---------- detectors ---------- */
  // a missing factor: a × ? = p (copying p, or adding on / taking away, is the misconception)
  function detectUnknown(a, p) {
    var ans = q(p, a);
    return function (v) { if (v === p || v === p - a || v === p + a) return ['missing-factor']; if (Math.abs(v - ans) === 1) return ['slip']; return ['count-error']; };
  }

  /* ---------- on my own ---------- */
  // family: from a multiplication fact, find a division fact in the same family
  function famPick(a, b, k, support) {
    var p = a * b, c = cyc([p + ' ÷ ' + b + ' = ' + a, b + ' ÷ ' + p + ' = ' + a, p + ' − ' + b + ' = ' + (p - b)], k);
    var it = { group: 'family', dim: 'concept', claim: 'family', kind: 'choose', choices: c.choices, ans: c.ans, big: true,
      say: T(a + ' × ' + b + ' = ' + p + '. ~~ Which division fact is in the same family?'),
      detect: function (i) { return i === c.at(1) ? ['family-one-way'] : ['slip']; } };
    if (support) { it.support = true; it.fig = { html: arr(a, b) }; it.say = T(a + ' rows of ' + b + ' is ' + p + '. ~ The same array shows a division. ~ Which division fact is in the family?'); }
    return it;
  }
  function famMissing(a, b, k) {
    var p = a * b, c = cyc([p + ' ÷ ' + a + ' = ' + b, a + ' ÷ ' + p + ' = ' + b, a + ' + ' + b + ' = ' + (a + b)], k);
    return { group: 'family', dim: 'concept', claim: 'family', kind: 'choose', choices: c.choices, ans: c.ans, big: true,
      say: T('Which fact belongs in the family of ' + a + ', ' + b + ' and ' + p + '?'),
      detect: function (i) { return i === c.at(1) ? ['family-one-way'] : ['slip']; } };
  }
  // unknown: a × ? = p
  function unknown(a, p, support) {
    var it = { group: 'unknown', dim: 'procedure', claim: 'unknown', kind: 'dial', ans: q(p, a), data: { total: p, per: a }, dial: { places: ['t', 'o'] }, fig: { html: words2(a + ' × ? = ' + p) },
      say: T(a + ' × ? = ' + p + '. ~~ What is the missing number?'), detect: detectUnknown(a, p) };
    if (support) { it.support = true; it.fig = { html: arr(a, q(p, a)) }; it.say = T(a + ' rows make ' + p + '. ~ How many in each row? ~ ' + a + ' × ? = ' + p); }
    return it;
  }
  function unknownBuild(a, p) {
    var n = q(p, a), L = { more: T('Not ' + p + ' yet. ~ Add columns.'), less: T('More than ' + p + '. ~ Take a column away.') };
    return { group: 'unknown', dim: 'procedure', claim: 'unknown', kind: 'tool', tool: 'array', cfg: { rows: a, cols: 0, allow: { rows: false }, readout: 'hidden' },
      check: function (st) { return st.rows === a && st.cols === n; }, example: { rows: a, cols: n },
      detect: function (st) { if (!st || st.cols == null) return ['slip']; if (st.cols === p || st.cols === p - a) return ['missing-factor']; return Math.abs(st.cols - n) === 1 ? ['slip'] : ['count-error']; },
      diag: function (st) { return st.cols < n ? L.more : L.less; },
      say: T(a + ' × ? = ' + p + '. ~ The ' + a + ' rows are fixed. ~ Build ' + p + ' and find the missing number.') };
  }
  // divide: think of the missing factor
  function divide(p, a, support) {
    var n = q(p, a);
    var it = { group: 'divide', dim: 'procedure', claim: 'div-as-mult', kind: 'dial', ans: n, data: { total: p, per: a }, dial: { places: ['t', 'o'] }, fig: { html: words2(p + ' ÷ ' + a + ' = ?') },
      say: T('What is ' + p + ' ÷ ' + a + '?'),
      detect: function (v) { if (v === p - a || v === p) return ['missing-factor']; if (v === a) return ['slip']; return Math.abs(v - n) === 1 ? ['slip'] : ['count-error']; } };
    if (support) { it.support = true; it.fig = { html: words2(p + ' ÷ ' + a + ' = ? &nbsp;→&nbsp; ' + a + ' × ? = ' + p) }; it.say = T('What is ' + p + ' ÷ ' + a + '? ~ Think: ~ ' + a + ' times what is ' + p + '?'); }
    return it;
  }
  // position: the unknown in any place
  function posFirst(b, p) { // ? × b = p
    return { group: 'position', dim: 'procedure', claim: 'any-position', kind: 'dial', ans: q(p, b), data: { total: p, per: b }, dial: { places: ['t', 'o'] }, fig: { html: words2('? × ' + b + ' = ' + p) },
      say: T('? × ' + b + ' = ' + p + '. ~~ What is the missing number?'), detect: detectUnknown(b, p) };
  }
  function posWhole(a, n, support) { // ? ÷ a = n
    var it = { group: 'position', dim: 'procedure', claim: 'any-position', kind: 'dial', ans: a * n, data: { calc: addCalc(n, a) }, dial: { places: ['t', 'o'] }, fig: { html: words2('? ÷ ' + a + ' = ' + n) },
      say: T('? ÷ ' + a + ' = ' + n + '. ~~ What is the missing number?'),
      detect: function (v) { if (v === n + a || v === n - a || v === n || (n % a === 0 && v === n / a)) return ['missing-factor']; return Math.abs(v - a * n) === 1 ? ['slip'] : ['count-error']; } };
    if (support) { it.support = true; it.say = T('? ÷ ' + a + ' = ' + n + '. ~ Think: ~ ' + a + ' groups of ' + n + '. ~ What is the whole?'); }
    return it;
  }
  function posDivisor(p, n) { // p ÷ ? = n
    return { group: 'position', dim: 'procedure', claim: 'any-position', kind: 'dial', ans: q(p, n), data: { total: p, per: n }, dial: { places: ['t', 'o'] }, fig: { html: words2(p + ' ÷ ? = ' + n) },
      say: T(p + ' ÷ ? = ' + n + '. ~~ What is the missing number?'), detect: detectUnknown(n, p) };
  }
  // turn: trust that a × b = b × a
  function turnDial(a, b, support) {
    var p = a * b;
    var it = { group: 'turn', dim: 'concept', claim: 'commute', kind: 'dial', ans: p, data: { calc: addCalc(a, b) }, dial: { places: ['t', 'o'] }, fig: { html: words2(a + ' × ' + b + ' = ' + p + ' &nbsp;·&nbsp; ' + b + ' × ' + a + ' = ?') },
      say: T(a + ' × ' + b + ' = ' + p + '. ~~ What is ' + b + ' × ' + a + '?'),
      // recounting the turned fact from scratch and landing one group off shows it was not trusted; other misses have no clear pattern
      detect: function (v) { if (v === a + b) return ['times-as-plus']; if (v === p + a || v === p - a || v === p + b || v === p - b) return ['no-commute']; return Math.abs(v - p) === 1 ? ['slip'] : ['count-error']; } };
    if (support) { it.support = true; it.fig = { html: twoArrays(a, b) }; it.say = T('Here is ' + a + ' × ' + b + ', ~ and the same array turned. ~ ' + a + ' × ' + b + ' = ' + p + '. ~ What is ' + b + ' × ' + a + '?'); }
    return it;
  }
  function turnChoose(a, b, k) {
    var p = a * b, c = cyc(['Yes: both are ' + p, 'No: ' + a + ' × ' + b + ' is more', 'Only sometimes'], k);
    return { group: 'turn', dim: 'concept', claim: 'commute', kind: 'choose', choices: c.choices, ans: c.ans,
      say: T('Is ' + a + ' × ' + b + ' the same as ' + b + ' × ' + a + '?'), detect: function () { return ['no-commute']; } };
  }

  /* ---------- more than one way (the Flexible dimension): one situation told by two equations of the same family ---------- */
  function flexStory(a, b, thing, who, k) { // a division story: the division equation, then the same story as a multiplication
    var p = a * b, c1 = cyc([p + ' ÷ ' + a + ' = ?', p + ' − ' + a + ' = ?', a + ' ÷ ' + p + ' = ?'], k), c2 = cyc([a + ' × ? = ' + p, a + ' + ? = ' + p, p + ' × ' + a + ' = ?'], k + 1);
    var say = who + ' puts ' + p + ' ' + thing + ' in ' + a + ' equal rows. ~ ';
    var fig = { html: words2(p + ' ' + thing + ' · ' + a + ' equal rows') };
    return { group: 'twoways', dim: 'flexible', claim: 'two-ways', screens: [
      { kind: 'choose', big: true, fig: fig, say: T(say + 'How many in each row? ~~ Which division matches?'), choices: c1.choices, ans: c1.ans, detect: function (i) { return i === c1.at(1) ? ['missing-factor'] : ['slip']; } },
      { kind: 'choose', big: true, fig: fig, say: T('Now tell the same story a second way, ~ as a multiplication. ~~ Which one matches?'), choices: c2.choices, ans: c2.ans, detect: function (i) { return i === c2.at(1) ? ['missing-factor'] : ['family-one-way']; } }
    ] };
  }
  function flexArray(a, b) { // one array: a multiplication, then the same array as a division
    var p = a * b;
    return { group: 'twoways', dim: 'flexible', claim: 'two-ways', screens: [
      { kind: 'dial', fig: { html: arr(a, b) }, ans: p, data: { calc: addCalc(b, a) }, dial: { places: ['t', 'o'] }, say: T(a + ' rows of ' + b + '. ~~ ' + a + ' × ' + b + ' = ?'),
        detect: function (v) { if (v === a + b) return ['times-as-plus']; return Math.abs(v - p) === a || Math.abs(v - p) === b ? ['slip'] : ['count-error']; } },
      { kind: 'dial', fig: { html: arr(a, b) }, ans: b, data: { total: p, per: a }, dial: { places: ['t', 'o'] }, say: T('Read the same array a second way, ~ as a division. ~~ ' + p + ' ÷ ' + a + ' = ?'),
        detect: function (v) { if (v === p || v === p - a || v === p + a) return ['missing-factor']; if (v === a || Math.abs(v - b) === 1) return ['slip']; return ['count-error']; } }
    ] };
  }
  function flexPair(a, b, thing, k) { // find the number, then pick the pair of equations that both tell it
    var p = a * b, c = cyc([a + ' × ' + b + ' = ' + p + ' and ' + p + ' ÷ ' + a + ' = ' + b, a + ' + ' + b + ' = ' + (a + b) + ' and ' + p + ' − ' + a + ' = ' + (p - a), a + ' × ' + p + ' = ' + b + ' and ' + b + ' ÷ ' + a + ' = ' + p], k);
    return { group: 'twoways', dim: 'flexible', claim: 'two-ways', screens: [
      { kind: 'dial', fig: { html: words2(p + ' ' + thing + ' · ' + a + ' equal rows') }, ans: b, data: { total: p, per: a }, dial: { places: ['t', 'o'] }, say: T(p + ' ' + thing + ' in ' + a + ' equal rows. ~~ How many in each row?'), detect: detectUnknown(a, p) },
      { kind: 'choose', fig: { html: words2(p + ' ' + thing + ' · ' + a + ' equal rows · ' + b + ' in each') }, say: T('Which two equations both tell this story?'), choices: c.choices, ans: c.ans, detect: function (i) { return i === c.at(1) ? ['missing-factor'] : ['family-one-way']; } }
    ] };
  }
  function flexSupport(a, b) {
    var p = a * b;
    return { group: 'twoways', dim: 'flexible', claim: 'two-ways', support: true, kind: 'dial', fig: { html: arr(a, b) }, ans: b, data: { total: p, per: a }, dial: { places: ['t', 'o'] }, detect: detectUnknown(a, p),
      say: T('This array shows ' + a + ' × ' + b + ' = ' + p + '. ~ The same array shows a division too. ~ ' + p + ' in ' + a + ' rows. ~ ' + p + ' ÷ ' + a + ' = ?') };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: arr(3, 6) }, say: T('One story, ~ two equations. ~ 18 chairs in 3 equal rows. ~ As a multiplication: ~ 3 × 6 = 18. ~ As a division: ~ 18 ÷ 3 = 6. ~ Both tell the same story.') },
      { kind: 'choose', fig: { html: arr(3, 6) }, say: T('3 × 6 = 18 tells this story. ~ Which division tells it too?'), choices: ['18 ÷ 3 = 6', '18 − 3 = 15', '3 ÷ 18 = 6'], ans: 0, big: true, hint: T('Use the same three numbers: ~ 3, 6 and 18.'), right: T('Yes! ~ 3 × 6 = 18 and 18 ÷ 3 = 6. ~ Two ways, one story.') }
    ] };
  }

  /* ---------- micro-lessons ---------- */
  function microFamily() {
    return { group: 'family', dim: 'concept', support: true, micro: true, microFor: ['family-one-way'], screens: [
      { kind: 'talk', fig: { html: family(4, 6) }, say: T('One array, ~ four facts. ~ 4 rows of 6 is 24. ~ So 24 ÷ 4 = 6, ~ and 24 ÷ 6 = 4. ~ The family goes both ways.') },
      { kind: 'dial', fig: { html: arr(3, 7) }, ans: 7, data: { total: 21, per: 3 }, dial: { places: ['t', 'o'] }, say: T('3 × 7 = 21. ~ So what is 21 ÷ 3?'), done: T('7. ~ 3, 7 and 21 are a family.') }
    ] };
  }
  function microUnknown() {
    return { group: 'unknown', dim: 'procedure', support: true, micro: true, microFor: ['missing-factor'], screens: [
      { kind: 'talk', fig: { html: arr(4, 7) }, say: T('4 × ? = 28 asks: ~ 4 rows of how many make 28? ~ Count by 4s to 28: ~ 4, 8, 12, 16, 20, 24, 28. ~ That is 7 fours.') },
      { kind: 'tool', tool: 'array', cfg: { rows: 3, cols: 0, allow: { rows: false }, readout: 'live' }, check: function (st) { return st.cols === 6; }, example: { rows: 3, cols: 6 },
        say: T('3 × ? = 18. ~ Add columns until there are 18.'), diag: function (st) { return st.cols < 6 ? S('Not eighteen yet. ~ Add columns.') : S('More than eighteen. ~ Take a column away.'); },
        done: T('3 × 6 = 18. ~ The missing number is 6, ~ not 18.') }
    ] };
  }
  function microDivide() {
    return { group: 'divide', dim: 'procedure', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: words2('32 ÷ 4 = ? &nbsp;→&nbsp; 4 × 8 = 32') }, say: T('To divide, ~ think multiplication. ~ 32 ÷ 4: ~ 4 times what is 32? ~ 4 × 8 = 32, ~ so 32 ÷ 4 = 8.') },
      { kind: 'dial', fig: { html: words2('30 ÷ 5 = ? &nbsp;→&nbsp; 5 × ? = 30') }, ans: 6, data: { total: 30, per: 5 }, dial: { places: ['t', 'o'] }, say: T('Now you. ~ 30 ÷ 5. ~ 5 times what is 30?'), done: T('5 × 6 = 30, ~ so 30 ÷ 5 = 6.') }
    ] };
  }
  function microPosition() {
    return { group: 'position', dim: 'procedure', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: family(5, 7) }, say: T('Any number in a family can be missing. ~ 35 ÷ ? = 7: ~ which fact has 35 and 7? ~ 35 ÷ 5 = 7. ~ The missing number is 5.') }
    ] };
  }
  function microTurn() {
    return { group: 'turn', dim: 'concept', support: true, micro: true, microFor: ['no-commute', 'times-as-plus'], screens: [
      { kind: 'talk', fig: { html: twoArrays(2, 5) }, say: T('2 rows of 5 ~ and 5 rows of 2. ~ It is the same array, turned. ~ Both are 10. ~ The order does not change the product.') },
      { kind: 'tool', tool: 'array', cfg: { rows: 2, cols: 5, readout: 'live' }, check: function (st) { return st.rows === 5 && st.cols === 2; }, example: { rows: 5, cols: 2 },
        say: T('Turn it: ~ make 5 rows of 2. ~ Watch the total.'), diag: function (st) { return st.rows !== 5 ? S('Make five rows.') : S('Two in each row.'); }, done: T('Still 10. ~ 2 × 5 = 5 × 2.') }
    ] };
  }

  /* ---------- transfer ---------- */
  function ratio(per, rows, target, head, say) {
    var n = q(target, per);
    return { group: 'table', claim: 'apply', kind: 'dial', ans: n, data: { total: target, per: per }, dial: { places: ['t', 'o'] }, fig: { html: table(per, rows, target, head) },
      say: T(say), detect: function (v) { if (v === target - per || v === target) return ['missing-factor']; if (v === rows[rows.length - 1] + 1) return ['slip']; return ['count-error']; } };
  }
  function balance(a, b, c, say) {
    var p = a * b, n = q(p, c);
    return { group: 'balance', claim: 'apply', kind: 'dial', ans: n, data: { total: p, per: c }, dial: { places: ['t', 'o'] }, fig: { html: words2(a + ' × ' + b + ' = ' + c + ' × ?') }, say: T(say),
      detect: function (v) { if (v === b || v === a) return ['missing-factor']; if (v === p || v === a + b - c) return ['missing-factor']; return ['count-error']; } };
  }

  G23.module({
    id: 'md-related', title: 'Multiplication and division are partners', grade: '3', strand: 'Multiplication and division', icon: '🔁', retainGroups: ['family', 'unknown', 'turn'],
    claims: {
      'family': 'Writes the facts of a fact family from one array, both multiplication and division',
      'unknown': 'Finds an unknown factor (4 × ? = 28)',
      'div-as-mult': 'Solves a division by thinking of the missing factor (32 ÷ 4 = ? because 4 × ? = 32)',
      'any-position': 'Finds the unknown in any place of a multiplication or division equation',
      'commute': 'Trusts that the order of the factors does not change the product (3 × 4 = 4 × 3)',
      'apply': 'Uses missing factors in new situations (a table, two equal products)',
      'two-ways': 'Tells one situation with two equations from the same family (5 × ? = 30 and 30 ÷ 5 = ?)'
    },
    misconceptions: {
      'missing-factor': { label: 'Cannot find a missing factor: gives the product, or adds or subtracts (4 × ? = 28 → 28 or 24)', foundational: true, warmup: 'md-missing' },
      'no-commute': { label: 'Does not trust that 3 × 4 and 4 × 3 are the same', warmup: 'md-turn' },
      'family-one-way': { label: 'Sees a fact family only one way: no division facts from a multiplication fact', foundational: true, warmup: 'md-family' },
      'times-as-plus': { label: 'Reads 5 × 3 as 5 + 3' },
      'count-error': { label: 'Fact or counting errors, no clear pattern yet' }
    },
    probes: {
      // which number does the ? stand for: the product (the misconception), the factor, or "add on" (also the misconception)
      'missing-factor': { confirm: [0, 2],
        screen: { kind: 'choose', fig: { html: words2('3 × ? = 12') }, say: T('Quick question. ~ 3 rows of chairs, ~ 12 chairs in all. ~ 3 × ? = 12. ~~ What does the ? stand for?', 'Quick question. ~ Three rows of chairs, ~ twelve chairs in all. ~ Three times what number equals twelve. ~~ What does the question mark stand for?'),
          choices: ['The chairs in all', 'How many chairs in each row', 'How many more to add'], ans: 1 } },
      'no-commute': { confirm: [0, 1],
        screen: { kind: 'choose', say: T('Quick question. ~ 4 rows of 6 cushions, ~ or 6 rows of 4. ~~ Which has more?'), choices: ['4 rows of 6', '6 rows of 4', 'They are the same'], ans: 2 } },
      'family-one-way': { confirm: [1],
        screen: { kind: 'choose', say: T('Quick question. ~ You know 4 × 5 = 20. ~~ Does that help you find 20 ÷ 4?'), choices: ['Yes: 20 ÷ 4 = 5', 'No: I have to start again'], ans: 0 } }
    },
    warmups: {
      'md-missing': { title: 'What is hiding? 4 × ? = 28', skill: 'md-related',
        demo: { skin: 'blocks', t: 2, o: 8, readout: 'live', tool: 'array', cfg: { rows: 4, cols: 0, allow: { rows: false } } },
        launch: 'Write 4 × ? = 28. Say: "Mateo says the ? is 24, because 4 + 24 = 28. Amara says 7. Who is right?"',
        steps: ['Take votes.', 'Draw 4 rows (or put 4 rows of chairs at the front). Add one chair to each row at a time, counting by fours to 28.', 'Seven columns: 4 × 7 = 28. Check Mateo\'s 24: 4 × 24 is far more than 28.'],
        talk: ['What does the ? stand for in 4 × ? = 28?', 'How can a division help? (28 ÷ 4 = ?)'],
        listen: 'Listen for "4 rows of how many". Students who say 24 or 28 are adding on or copying the product.' },
      'md-turn': { title: 'Turn the array', skill: 'md-related',
        demo: { skin: 'blocks', t: 2, o: 4, readout: 'live', tool: 'array', cfg: { rows: 4, cols: 6 } },
        launch: 'Ask: "Omar sets 4 rows of 6 cushions. Reem sets 6 rows of 4. Who needs more?" Vote first.',
        steps: ['Lay out 4 rows of 6 counters on a sheet of paper.', 'Turn the paper a quarter turn: now it is 6 rows of 4. Nothing was added or taken away.', 'Write 4 × 6 = 24 = 6 × 4.'],
        talk: ['If you know 7 × 3, what else do you know?', 'Does turning work for 9 × 2? For every multiplication?'],
        listen: 'Listen for "it is the same array turned". Students who count again from 1 do not yet trust the turn.' },
      'md-family': { title: 'One array, four facts', skill: 'md-related',
        demo: { skin: 'blocks', t: 1, o: 5, readout: 'live', tool: 'array', cfg: { rows: 3, cols: 5 } },
        launch: 'Show 3 rows of 5 chairs. Ask: "How many facts can you write about this picture?"',
        steps: ['Collect facts: 3 × 5 = 15 and 5 × 3 = 15.', 'Cover the total and ask: "15 chairs in 3 rows: how many in each row?" Write 15 ÷ 3 = 5, then 15 ÷ 5 = 3.', 'Draw a fact triangle with 3, 5 and 15.'],
        talk: ['Which number is the whole in every fact?', 'Make a family for 4, 8 and 32.'],
        listen: 'Listen for students turning a multiplication into a division. Students who stop after the multiplication see the family only one way.' }
    },
    fb: {
      right: [T('Yes! ~ That\'s it.'), T('You got it!'), T('Well done!')],
      tryAgain: T('Not quite. ~ Have another try.'),
      onePlace: T('Try one step at a time.'),
      reveal: T('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: T('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: T('Here is one way. ~ Take a look.'),
      slip: T('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: T('Check the rows and the columns.'), packOnes: T('Check the ones.'), packTens: T('Check the tens.'),
      checkH: T('Check the hundreds.'), checkT: T('Check the tens.'), checkO: T('Check the ones.'), zeroTens: T('The tens digit is zero.'), zeroOnes: T('The ones digit is zero.'),
      dialHint: T('Not quite. ~ Think of the fact family.'),
      solveHint: T('Not quite. ~ Think of a multiplication that helps.'),
      'hint_missing-factor': T('The ? is one of the factors, ~ not the product.', 'The question mark is one of the factors, ~ not the product.'),
      'hint_no-commute': T('Turn the array in your head. ~ Does the total change?'),
      switchAsk: T('Yes! ~ Now show it a different way.'), switchAskTool: T('Yes! ~ Now show it with a tool.'), switchDifferent: T('Try a different way.'), switchLand: T('Use the tool to reach the answer, ~ then check.'), switchDone: T('Two different ways!'),
      howAsk: T('You did it without a tool! ~ How did you work it out?'), howThanks: T('Thank you for telling me how you did it.'),
      sameWay: T('You already found that way.'), anotherWay: T('Another way! ~ Keep going.'),
      noteTry: T('Try another word.'), notesDone: T('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: T('Thank you! ~ That helps me understand your thinking.'),
      finished: T('You did it! ~ Look at everything you can do.'),
      timeUp: T('Time is up for today! ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: T('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      /* 1. challenge: cushions in the majlis */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🛋️</span><b>4</b> rows of <b>6</b><small>Omar</small></div><div><span class="pv-ico">🛋️</span><b>6</b> rows of <b>4</b><small>Reem</small></div></div>' },
          say: T('Omar sets 4 rows of 6 cushions in the majlis. ~ Reem sets 6 rows of 4. ~~ Who needs more cushions?'), choices: ['Omar', 'Reem', 'They need the same'], after: T('Let\'s build them and see.') }
      ] },

      /* 2. explore: turn an array */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'array', cfg: { rows: 4, cols: 6 }, example: { rows: 6, cols: 4 },
          say: T('Here are Omar\'s 4 rows of 6. ~ Change them into Reem\'s 6 rows of 4.'), goal: function (st) { return st.rows === 6 && st.cols === 4; },
          goalSay: T('Still 24 cushions! ~ Turning an array does not change the total.') }
      ] },

      /* 3. predict, then see: division hides in an array; the fact family; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: { html: arr(3, 5) }, say: T('3 rows of 5 is 15. ~ 3 × 5 = 15. ~~ So what is 15 ÷ 3?'), choices: ['5', '3', '12'], after: T('Let\'s see in an array.') },
        { kind: 'tool', tool: 'array', cfg: { rows: 3, cols: 0, allow: { rows: false }, readout: 'live' }, check: function (st) { return st.rows === 3 && st.cols === 5; }, example: { rows: 3, cols: 5 },
          say: T('15 chairs in 3 equal rows. ~ Add columns until there are 15.'), diag: function (st) { return st.cols < 5 ? S('Not fifteen yet. ~ Add columns.') : S('More than fifteen. ~ Take a column away.'); },
          done: T('5 in each row. ~ 3 × 5 = 15, ~ so 15 ÷ 3 = 5.') },
        { kind: 'talk', fig: { html: family(3, 5) }, say: T('3, 5 and 15 are a fact family. ~ 3 × 5 = 15. ~ 5 × 3 = 15. ~ 15 ÷ 3 = 5. ~ 15 ÷ 5 = 3.') },
        { kind: 'choose', ev: 'visual', claim: 'commute', say: T('Always, sometimes, or never? ~ Changing the order in a multiplication ~ changes the answer.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 2, hint: T('Think of Omar\'s and Reem\'s cushions.'), right: T('Never! ~ 4 × 6 and 6 × 4 are both 24.'),
          note: 'The order of the factors [does not change|changes|doubles] the product.' }
      ] },

      /* 4. notes: factors, products, missing factors and families */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🔢</span><b>factor</b><small>عامل · 3 and 5</small></div><div><span class="pv-ico">🎯</span><b>product</b><small>ناتج الضرب · 15</small></div><div><span class="pv-ico">👪</span><b>fact family</b><small>عائلة الحقائق</small></div></div>' },
          say: T('In 3 × 5 = 15, ~ 3 and 5 are factors. ~ 15 is the product.'), note: 'In 3 × 5 = 15, 15 is the [product|factor|sum].' },
        { kind: 'tool', tool: 'array', claim: 'unknown', cfg: { rows: 4, cols: 0, allow: { rows: false }, readout: 'live' }, check: function (st) { return st.rows === 4 && st.cols === 7; }, example: { rows: 4, cols: 7 },
          say: T('4 × ? = 28. ~ Make 28 with 4 rows.'), diag: function (st) { return st.cols < 7 ? S('Not twenty-eight yet. ~ Add columns.') : S('More than twenty-eight. ~ Take a column away.'); },
          done: T('4 × 7 = 28, ~ so 28 ÷ 4 = 7.'), note: 'A division is a missing [factor|sum|row] problem: 28 ÷ 4 = ? means 4 × ? = 28.' },
        { kind: 'choose', claim: 'family', say: T('Which fact is in the family of 4, 7 and 28?'), choices: ['28 ÷ 7 = 4', '28 − 7 = 21', '7 + 4 = 11'], ans: 0, big: true,
          hint: T('A family uses the same three numbers.'), right: T('Yes! ~ 28 ÷ 7 = 4.'), note: 'A fact family has 2 multiplications and 2 [divisions|additions|subtractions].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: array to family, find a missing factor, find the mistake and decide what to do */
      { key: 'guided', groups: ['family', 'unknown', 'mistake', 'twoways'], bank: [
        { group: 'family', dim: 'concept', claim: 'family', screens: [
          { kind: 'dial', ev: 'guided', fig: { html: arr(4, 5) }, ans: 5, data: { total: 20, per: 4 }, dial: { places: ['t', 'o'] }, say: T('4 rows of 5 is 20. ~ So 20 ÷ 4 = ?'), done: T('5. ~ 20 ÷ 4 = 5.') },
          { kind: 'choose', ev: 'guided', fig: { html: arr(4, 5) }, say: T('Which fact is also in this family?'), choices: ['20 ÷ 5 = 4', '20 ÷ 4 = 16', '5 ÷ 20 = 4'], ans: 0, big: true,
            hint: T('Use 4, 5 and 20.'), right: T('Yes! ~ 20 ÷ 5 = 4.') }
        ] },
        { group: 'family', dim: 'concept', claim: 'family', screens: [
          { kind: 'dial', ev: 'guided', fig: { html: arr(3, 8) }, ans: 8, data: { total: 24, per: 3 }, dial: { places: ['t', 'o'] }, say: T('3 rows of 8 is 24. ~ So 24 ÷ 3 = ?'), done: T('8. ~ 24 ÷ 3 = 8.') },
          { kind: 'choose', ev: 'guided', fig: { html: arr(3, 8) }, say: T('Which fact is also in this family?'), choices: ['8 + 3 = 11', '8 × 3 = 24', '24 ÷ 8 = 24'], ans: 1, big: true,
            hint: T('Use 3, 8 and 24.'), right: T('Yes! ~ 8 × 3 = 24.') }
        ] },
        { group: 'unknown', dim: 'procedure', claim: 'unknown', screens: [
          { kind: 'tool', ev: 'guided', tool: 'array', cfg: { rows: 6, cols: 0, allow: { rows: false }, readout: 'live' }, check: function (st) { return st.rows === 6 && st.cols === 5; }, example: { rows: 6, cols: 5 },
            say: T('6 × ? = 30. ~ Build it with 6 rows.'), diag: function (st) { return st.cols < 5 ? S('Not thirty yet. ~ Add columns.') : S('More than thirty. ~ Take a column away.'); } },
          { kind: 'dial', ev: 'guided', ans: 5, data: { total: 30, per: 6 }, dial: { places: ['t', 'o'] }, fig: { html: words2('6 × 5 = 30') }, say: T('So 30 ÷ 6 = ?'), done: T('5. ~ 6 × 5 = 30, ~ so 30 ÷ 6 = 5.') }
        ] },
        { group: 'unknown', dim: 'procedure', claim: 'unknown', screens: [
          { kind: 'tool', ev: 'guided', tool: 'array', cfg: { rows: 3, cols: 0, allow: { rows: false }, readout: 'live' }, check: function (st) { return st.rows === 3 && st.cols === 9; }, example: { rows: 3, cols: 9 },
            say: T('3 × ? = 27. ~ Build it with 3 rows.'), diag: function (st) { return st.cols < 9 ? S('Not twenty-seven yet. ~ Add columns.') : S('More than twenty-seven. ~ Take a column away.'); } },
          { kind: 'dial', ev: 'guided', ans: 9, data: { total: 27, per: 3 }, dial: { places: ['t', 'o'] }, fig: { html: words2('3 × 9 = 27') }, say: T('So 27 ÷ 3 = ?'), done: T('9. ~ 3 × 9 = 27, ~ so 27 ÷ 3 = 9.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'unknown', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: words2('5 × ? = 35') }, say: T('Mateo says the missing number is 30, ~ because 5 + 30 = 35. ~ Amara says it is 7. ~~ Who is right?'), choices: ['Mateo', 'Amara', 'Neither'], ans: 1, data: { n: 7, wrongN: 30 },
            hint: T('Is it 5 plus, ~ or 5 times?'), right: T('Amara is right. ~ 5 × 7 = 35.') },
          { kind: 'choose', ev: 'guided', fig: { html: words2('5 × ? = 35') }, say: T('How can Mateo check his answer?'), choices: ['Work out 5 × 30', 'Work out 5 + 7', 'Count to 35'], ans: 0,
            hint: T('Put his number in place of the ?', 'Put his number in place of the question mark.'), right: T('Yes! ~ 5 × 30 is far more than 35, ~ so 30 cannot be right.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'commute', screens: [
          { kind: 'choose', ev: 'guided', say: T('Lina knows 7 × 3 = 21. ~ To find 3 × 7, ~ she starts counting from 1. ~~ What could she do instead?'), choices: ['Use 7 × 3 = 21: the order does not matter', 'Add 3 and 7', 'Guess'], ans: 0,
            hint: T('Turn the array in your head.'), right: T('Yes! ~ 3 × 7 is the same array turned.') },
          { kind: 'dial', ev: 'guided', ans: 21, data: { calc: addCalc(7, 3) }, dial: { places: ['t', 'o'] }, fig: { html: words2('7 × 3 = 21 &nbsp;·&nbsp; 3 × 7 = ?') }, say: T('So what is 3 × 7?'), done: T('21. ~ 3 × 7 = 7 × 3.') }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'two-ways', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: arr(5, 4) }, say: T('20 desks in 5 rows of 4. ~ Sofia writes 5 × 4 = 20. ~ Arjun writes 20 ÷ 5 = 4. ~~ Who is right?'), choices: ['Both of them', 'Only Sofia', 'Only Arjun'], ans: 0,
            hint: T('Do both use 5, 4 and 20?'), right: T('Both! ~ One array, ~ told two ways.') }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'two-ways', screens: [
          { kind: 'tool', ev: 'guided', tool: 'array', cfg: { rows: 5, cols: 0, allow: { rows: false }, readout: 'live' }, check: function (st) { return st.rows === 5 && st.cols === 6; }, example: { rows: 5, cols: 6 },
            say: T('Ji-woo puts 30 chairs in 5 equal rows. ~ Build it.'), diag: function (st) { return st.cols < 6 ? S('Not thirty yet. ~ Add columns.') : S('More than thirty. ~ Take a column away.'); } },
          { kind: 'choose', ev: 'guided', say: T('Which two equations both tell Ji-woo\'s story?'), choices: ['5 + 6 = 11 and 30 − 5 = 25', '5 × 6 = 30 and 30 ÷ 5 = 6', '5 × 30 = 6 and 6 ÷ 5 = 30'], ans: 1,
            hint: T('Use 5, 6 and 30.'), right: T('Yes! ~ 5 × 6 = 30 and 30 ÷ 5 = 6. ~ The same story, two ways.') }
        ] }
      ] },

      /* 6. on my own: five kinds, symbols only; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['family', 'unknown', 'divide', 'position', 'turn', 'twoways'], bank: [
        famPick(3, 6, 0), famPick(4, 7, 1), famMissing(5, 8, 2), famPick(6, 3, 2), famPick(2, 9, 1, true), microFamily(),
        unknown(4, 28), unknown(6, 42), unknown(3, 24), unknownBuild(5, 35), unknown(2, 16, true), microUnknown(),
        divide(32, 4), divide(42, 7), divide(36, 9), divide(40, 8), divide(18, 3, true), microDivide(),
        posFirst(5, 40), posWhole(3, 6), posDivisor(35, 7), posFirst(9, 27), posWhole(4, 5, true), microPosition(),
        turnDial(8, 3), turnDial(9, 4), turnChoose(6, 4, 0), turnChoose(7, 2, 2), turnDial(6, 5, true), microTurn(),
        flexStory(4, 6, 'cushions', 'Noura', 0), flexArray(3, 7), flexPair(6, 4, 'chairs', 2), flexStory(5, 3, 'water bottles', 'Faisal', 1), flexSupport(4, 5), microTwoWays()
      ] },

      /* 7. transfer: new settings and new kinds of task (a pattern table; two equal products) */
      { key: 'transfer', ev: 'transfer', groups: ['table', 'balance'], bank: [
        ratio(6, [1, 2, 3], 30, ['Boxes', 'Cars'], 'A toy shop in Tokyo packs 6 cars in each box. ~~ How many boxes hold 30 cars?'),
        ratio(3, [1, 2, 3], 27, ['Tricycles', 'Wheels'], 'A park in Cairo rents tricycles. ~ Each has 3 wheels. ~~ How many tricycles have 27 wheels?'),
        balance(4, 6, 3, 'Class 3A in Riyadh has 4 rows of 6 desks. ~ Class 3B has the same number of desks ~ in 3 rows. ~~ How many desks in each row of 3B?'),
        balance(2, 9, 3, 'Grandma\'s majlis has 2 rows of 9 cushions. ~ Yousef\'s majlis has the same number ~ in 3 rows. ~~ How many cushions in each row?')
      ] }
    ]
  });
})();
