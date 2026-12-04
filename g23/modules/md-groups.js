/* Module: Equal groups and arrays (md-groups, Grade 3, 3.OA.1; also 2.OA.4, 2.G.2), built for AISR Grade 3 Unit 3,
   "Relating multiplication to division" (first weeks, from 24 January 2027; also the January readiness weeks).
   Tools: the C1 array builder (rows × columns, a corner handle and buttons) and equal groups (making groups of a size).
   The picture fades from counters to arrays to symbols. The detective separates: reading 5 × 3 as 5 + 3, counting every
   object one by one instead of using the groups (a strategy, seen in small miscounts and counting-on by ones), and
   thinking groups need not be equal.
   Contexts: palm trees on a farm near Riyadh, courtyard tiles, egg trays, ma'amoul on plates, majlis cushions; a sports
   day photo in Seoul and a chocolate bar in Zurich for transfer. Every answer is computed and re-derived by
   g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  var PL = { 2: 'twos', 3: 'threes', 4: 'fours', 5: 'fives', 6: 'sixes', 7: 'sevens', 8: 'eights', 9: 'nines', 10: 'tens' };
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  // the spoken form of a caption: numbers in words, signs read aloud, a lone ? read as "what number"
  function spoken(cap) {
    return cap.replace(/ma'amoul/g, 'ma-MOOL').replace(/\b(\d+)s\b/g, function (m, n) { return PL[n] || words(+n) + 's'; })
      .replace(/\b(\d+)([A-Z])\b/g, '$1 $2').replace(/(^|\s)\?(?=\s*$)/, '$1what number?').replace(/(^|\s)\?(?=\s|$)/g, '$1what number').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/=/g, ' equals ').replace(/\+/g, ' plus ').replace(/−/g, ' minus ')
      .replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').trim().replace(/^[a-z]/, function (c) { return c.toUpperCase(); });
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  // still pictures (the module also loads on pages without the C1 component, so fall back to nothing there)
  function arr(r, c, o) { return window.G23Fig && G23Fig.array ? G23Fig.array(r, c, o) : ''; }
  function grp(g, n, o) { return window.G23Fig && G23Fig.groups ? G23Fig.groups(g, n, o) : ''; }
  function uneq(sizes, plates) { // unequal groups, drawn like G23Fig.groups
    return '<div class="gp-fig' + (plates ? ' plates' : '') + '" role="img" aria-label="Groups of different sizes" style="--gd:20px">' + sizes.map(function (n) {
      return '<div class="gp-fig-g"><div class="gp-in" style="grid-template-columns:repeat(' + Math.min(n, 3) + ',var(--gd))">' + new Array(n + 1).join('<i class="gp-c"></i>') + '</div></div>';
    }).join('') + '</div>';
  }
  function icons(r, c, icon, label) {
    var cells = ''; for (var i = 0; i < r * c; i++) cells += '<span>' + icon + '</span>';
    return '<div role="img" aria-label="' + label + '" style="display:grid;grid-template-columns:repeat(' + c + ',auto);gap:4px 14px;justify-content:center;font-size:34px;line-height:1.15;background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:12px">' + cells + '</div>';
  }
  function words2(a) { return '<p class="pv-words">' + a + '</p>'; }
  function rep(n, k) { var a = []; for (var i = 0; i < k; i++) a.push(n); return a.join(' + '); }
  function addCalc(n, k) { var c = [n]; for (var i = 1; i < k; i++) c.push('+', n); return c; } // k groups of n, as an addition
  // three choices in a fixed cycle: the right one, then the misconception, then another wrong one (rotated by k)
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, at: function (j) { return (k + j) % n; } }; }

  /* ---------- detectors ---------- */
  // "how many in all" for g groups (rows) of n
  function detectTotal(g, n) {
    var ans = g * n;
    return function (v) {
      if (v === g + n) return ['times-as-plus'];
      if (v !== ans && Math.abs(v - ans) <= 2) return ['counts-all'];      // a small miscount: probably counted one by one
      if (v === ans + n || v === ans - n || v === ans + g || v === ans - g) return ['slip']; // one group too many or too few
      return ['count-error'];
    };
  }

  /* ---------- on my own ---------- */
  // meaning: which addition is the same as a × b (symbols only)
  function meaning(a, b, k, support) {
    var c = cyc([rep(b, a), a + ' + ' + b, rep(a, a)], k);
    var it = { group: 'meaning', dim: 'concept', claim: 'times', kind: 'choose', say: T('Which is the same as ' + a + ' × ' + b + '?'), choices: c.choices, ans: c.ans,
      detect: function (i) { return i === c.at(1) ? ['times-as-plus'] : ['slip']; } };
    if (support) { it.support = true; it.fig = { html: grp(a, b) }; it.say = T('Look at the groups. ~ ' + a + ' groups of ' + b + '. ~ Which is the same as ' + a + ' × ' + b + '?'); }
    return it;
  }
  function meaningWords(a, b, k) {
    var c = cyc([a + ' × ' + b, a + ' + ' + b, '' + a + b], k);
    return { group: 'meaning', dim: 'concept', claim: 'times', kind: 'choose', say: T('Which means ' + a + ' groups of ' + b + '?'), choices: c.choices, ans: c.ans,
      detect: function (i) { return i === c.at(1) ? ['times-as-plus'] : ['slip']; } };
  }
  // array: how many in this array (picture), or build r × c (numbers hidden)
  function arrayCount(r, c, thing, support) {
    var it = { group: 'array', dim: 'procedure', claim: 'array', kind: 'dial', ans: r * c, data: { calc: addCalc(c, r) }, dial: { places: ['t', 'o'] }, fig: { html: arr(r, c) }, detect: detectTotal(r, c),
      say: T('How many ' + thing + ' are in this array?') };
    if (support) { it.support = true; it.say = T('Each row has ' + c + '. ~ Count by ' + c + 's, ~ one row at a time. ~ How many?'); }
    return it;
  }
  function arrayBuild(r, c) {
    var L = { plus: T('That is ' + r + ' + ' + c + '. ~ Make ' + r + ' rows of ' + c + '.') };
    return { group: 'array', dim: 'procedure', claim: 'array', kind: 'tool', tool: 'array', cfg: { rows: 0, cols: 0, readout: 'hidden' },
      check: function (st) { return (st.rows === r && st.cols === c) || (st.rows === c && st.cols === r); }, example: { rows: r, cols: c },
      detect: function (st) { if (!st || st.rows == null) return ['slip']; if (st.total === r + c) return ['times-as-plus']; return st.rows === r || st.cols === c ? ['slip'] : ['count-error']; },
      diag: function (st) { return st.total === r + c ? L.plus : null; },
      say: T('Build ' + r + ' × ' + c + ': ~ ' + r + ' rows of ' + c + '.') };
  }
  // groups: make g groups of n (the student chooses the group size), or count groups in a picture
  function groupsBuild(g, n, support) {
    var L = { size: T('Each group needs ' + n + '. ~ Change the group size first.'), more: T('Make ' + g + ' groups of ' + n + '.') };
    var it = { group: 'groups', dim: 'procedure', claim: 'equal-groups', kind: 'tool', tool: 'groups', cfg: { mode: 'group', total: g * n + n + 2, choose: true, readout: support ? 'live' : 'hidden' },
      check: function (st) { return st.size === n && st.groups === g; }, example: { size: n, groups: g },
      detect: function (st) { if (!st || st.size == null) return ['slip']; if (st.size === g && st.groups === n) return ['slip']; return ['count-error']; },
      diag: function (st) { return st.size !== n ? L.size : L.more; },
      say: T('Make ' + g + ' groups of ' + n + '.') };
    if (support) { it.support = true; it.say = T('Set the group size to ' + n + '. ~ Then make ' + g + ' groups.'); }
    return it;
  }
  function groupsCount(g, n, thing) {
    return { group: 'groups', dim: 'procedure', claim: 'repeated', kind: 'dial', ans: g * n, data: { calc: addCalc(n, g) }, dial: { places: ['t', 'o'] }, fig: { html: grp(g, n, { plates: true }) }, detect: detectTotal(g, n),
      say: T(g + ' plates, ~ ' + n + ' ' + thing + ' on each. ~ How many ' + thing + '?') };
  }
  // equal: which plates show g equal groups (a different total for the wrong ones would give it away, so all make the same total)
  function equalPick(g, n, k, support) {
    var even = rep(n, g).split(' + ').join(', '), bumpy = [], fewer = [];
    for (var i = 0; i < g; i++) bumpy.push(n + (i === 0 ? 1 : i === g - 1 ? -1 : 0));
    var t = g * n, h = g - 1; for (var j = 0; j < h; j++) fewer.push(t / h);
    var c = cyc([even, bumpy.join(', '), fewer.join(', ')], k);
    var it = { group: 'equal', dim: 'concept', claim: 'equal-groups', kind: 'choose', say: T('Which plates show ' + g + ' equal groups?'), choices: c.choices, ans: c.ans,
      detect: function (i) { return i === c.at(1) ? ['unequal-groups'] : ['slip']; } };
    if (support) { it.support = true; it.fig = { html: grp(g, n, { plates: true }) }; it.say = T('Here are ' + g + ' equal groups. ~ Every plate has ' + n + '. ~ Which plates show ' + g + ' equal groups?'); }
    return it;
  }
  function equalJudge(name, sizes, k) {
    var g = sizes.length, t = sizes.reduce(function (a, b) { return a + b; }, 0);
    var c = cyc(['No: the groups are not equal', 'Yes: there are ' + g + ' groups', 'Yes: there are ' + t + ' in all'], k);
    return { group: 'equal', dim: 'concept', claim: 'equal-groups', kind: 'choose', fig: { html: uneq(sizes, true) }, choices: c.choices, ans: c.ans,
      say: T(name + ' says these plates show ' + g + ' × ' + (t / g) + '. ~~ Is that right?'), detect: function (i) { return i === c.ans ? [] : ['unequal-groups']; } };
  }
  // skip: count on by the group size (counting on by ones shows up as one more than the last number)
  function skip(k, n, thing, box, support) {
    var seq = []; for (var i = 1; i < k; i++) seq.push(i * n);
    var it = { group: 'skip', dim: 'procedure', claim: 'skip', kind: 'dial', ans: k * n, data: { calc: addCalc(n, k) }, dial: { places: ['t', 'o'] }, fig: { html: words2(seq.join(', ') + ', ?') },
      detect: function (v) { if (v === (k - 1) * n + 1) return ['counts-all']; if (v === k + n) return ['times-as-plus']; if (Math.abs(v - k * n) === n) return ['slip']; return ['count-error']; },
      say: T(k + ' ' + box + ', ~ ' + n + ' ' + thing + ' in each. ~ Count on by ' + n + 's. ~ How many ' + thing + '?') };
    if (support) { it.support = true; it.fig = { html: grp(k, n) }; it.say = T('Count by ' + n + 's: ~ one group at a time. ~ How many ' + thing + '?'); }
    return it;
  }

  /* ---------- more than one way (the Flexible dimension): the same total read by rows and by columns ---------- */
  // two screens, both scored: find the total one way, then show the same counters a second way
  function flexTurn(r, c, thing) {
    var t = r * c, L = { same: T('That is the same way. ~ Turn it: ~ make ' + c + ' rows of ' + r + '.'), rows: T('Make ' + c + ' rows of ' + r + '.') };
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', fig: { html: arr(r, c) }, ans: t, data: { calc: addCalc(c, r) }, dial: { places: ['t', 'o'] }, detect: detectTotal(r, c), say: T(r + ' rows of ' + c + ' ' + thing + '. ~ How many ' + thing + '?') },
      { kind: 'tool', tool: 'array', cfg: { rows: 0, cols: 0, readout: 'hidden' }, check: function (st) { return st.rows === c && st.cols === r; }, example: { rows: c, cols: r },
        detect: function (st) { if (!st || st.rows == null) return ['slip']; if (st.total === r + c) return ['times-as-plus']; return st.total === t ? ['slip'] : ['count-error']; },
        diag: function (st) { return st.rows === r && st.cols === c ? L.same : L.rows; },
        say: T('Show the same ' + t + ' a second way. ~ Turn the array: ~ build ' + c + ' rows of ' + r + '.') }
    ] };
  }
  function flexAdd(r, c, thing, k) {
    var t = r * c, ch = cyc([rep(r, c), r + ' + ' + c, rep(r, r)], k);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', fig: { html: arr(r, c) }, ans: t, data: { calc: addCalc(c, r) }, dial: { places: ['t', 'o'] }, detect: detectTotal(r, c), say: T('Count by rows. ~ How many ' + thing + '?') },
      { kind: 'choose', fig: { html: arr(r, c) }, say: T('Now count the same ' + thing + ' by columns. ~ Which addition is that?'), choices: ch.choices, ans: ch.ans,
        detect: function (i) { return i === ch.at(1) ? ['times-as-plus'] : ['slip']; } }
    ] };
  }
  function flexPlates(g, n, k) {
    var t = g * n, ch = cyc([g + ' rows of ' + n, g + ' rows of ' + g, (g + n) + ' rows of 1'], k);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', fig: { html: grp(g, n, { plates: true }) }, ans: t, data: { calc: addCalc(n, g) }, dial: { places: ['t', 'o'] }, detect: detectTotal(g, n), say: T(g + ' plates, ~ ' + n + ' dates on each. ~ How many dates?') },
      { kind: 'choose', fig: { html: grp(g, n, { plates: true }) }, say: T('The same dates go in an array instead. ~ Which array shows them?'), choices: ch.choices, ans: ch.ans,
        detect: function (i) { return i === ch.at(2) ? ['times-as-plus'] : ['slip']; } }
    ] };
  }
  function flexSupport(r, c) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', support: true, kind: 'dial', fig: { html: arr(r, c) }, ans: r * c, data: { calc: addCalc(r, c) }, dial: { places: ['t', 'o'] }, detect: detectTotal(c, r),
      say: T('Count this array by columns this time. ~ Each column has ' + r + '. ~ Count by ' + r + 's. ~ How many?') };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: arr(3, 4) }, say: T('One array, two ways to see it. ~ By rows: ~ 4 + 4 + 4 = 12. ~ By columns: ~ 3 + 3 + 3 + 3 = 12. ~ 3 × 4 and 4 × 3 are both 12.') },
      { kind: 'tool', tool: 'array', cfg: { rows: 0, cols: 0, readout: 'live' }, check: function (st) { return st.rows === 4 && st.cols === 3; }, example: { rows: 4, cols: 3 },
        say: T('Now turn it. ~ Build 4 rows of 3.'), diag: function (st) { return st.rows !== 4 ? S('Check the rows.') : S('Check the columns.'); }, done: T('4 rows of 3 is 12 too. ~ Same counters, ~ turned around.') }
    ] };
  }

  /* ---------- micro-lessons ---------- */
  function microMeaning() {
    return { group: 'meaning', dim: 'concept', support: true, micro: true, microFor: ['times-as-plus'], screens: [
      { kind: 'talk', fig: { html: grp(4, 3) }, say: T('4 × 3 means 4 groups of 3. ~ Not 4 and 3 more. ~ 3 + 3 + 3 + 3 = 12.') },
      { kind: 'tool', tool: 'groups', cfg: { mode: 'group', total: 15, size: 3 }, check: function (st) { return st.groups === 4; }, example: { size: 3, groups: 4 },
        say: T('Now you make 4 × 3: ~ 4 groups of 3.'), diag: function (st) { return st.groups > 4 ? S('That is too many groups. ~ Undo one.') : S('Make another group.'); },
        done: T('4 groups of 3 is 12. ~ 4 + 3 is only 7.') }
    ] };
  }
  function microArray() {
    return { group: 'array', dim: 'procedure', support: true, micro: true, microFor: ['count-error'], screens: [
      { kind: 'talk', fig: { html: arr(3, 5) }, say: T('Read an array row by row. ~ Each row has 5. ~ 5, 10, 15. ~ 3 rows of 5 is 15.') },
      { kind: 'tool', tool: 'array', cfg: { rows: 0, cols: 0, readout: 'live' }, check: function (st) { return st.rows === 2 && st.cols === 6; }, example: { rows: 2, cols: 6 },
        say: T('Build 2 rows of 6. ~ Watch the numbers.'), diag: function (st) { return st.rows !== 2 ? S('Check the rows.') : S('Check the columns.'); }, done: T('2 rows of 6. ~ 6, 12. ~ 2 × 6 = 12.') }
    ] };
  }
  function microGroups() {
    return { group: 'groups', dim: 'procedure', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: grp(3, 4, { plates: true }) }, say: T('3 plates, 4 on each. ~ Add the groups: ~ 4 + 4 + 4 = 12. ~ That is 3 × 4.') },
      { kind: 'dial', fig: { html: grp(5, 2, { plates: true }) }, ans: 10, data: { calc: addCalc(2, 5) }, dial: { places: ['t', 'o'] }, say: T('5 plates, 2 on each. ~ Count by 2s. ~ How many?'), done: T('2, 4, 6, 8, 10. ~ 5 × 2 = 10.') }
    ] };
  }
  function microEqual() {
    return { group: 'equal', dim: 'concept', support: true, micro: true, microFor: ['unequal-groups'], screens: [
      { kind: 'talk', fig: { html: uneq([5, 4, 3], true) }, say: T('These plates have 5, 4 and 3. ~ They are not equal, ~ so this is not 3 × 4. ~ Multiplication needs equal groups.') },
      { kind: 'tool', tool: 'groups', cfg: { mode: 'share', total: 12, plates: 3 }, check: function (st) { return st.equal && st.leftover === 0; }, example: { plates: [4, 4, 4] },
        say: T('Put the 12 on the 3 plates ~ so that every plate is the same.'), diag: function (st) { return st.leftover ? S('Use all of them.') : S('Some plates have more. ~ Make them the same.'); },
        done: T('4 on every plate. ~ Now it is 3 × 4.') }
    ] };
  }
  function microSkip() {
    return { group: 'skip', dim: 'procedure', support: true, micro: true, microFor: ['counts-all'], screens: [
      { kind: 'talk', fig: { html: grp(4, 5) }, say: T('Counting one by one is slow, ~ and easy to get wrong. ~ Count by the group: ~ 5, 10, 15, 20.') },
      { kind: 'dial', fig: { html: words2('3, 6, 9, 12, ?') }, ans: 15, data: { calc: addCalc(3, 5) }, dial: { places: ['t', 'o'] }, say: T('5 bags, 3 in each bag. ~ Count by 3s. ~ What comes next?'), done: T('15. ~ 5 groups of 3 is 15.') }
    ] };
  }

  /* ---------- transfer ---------- */
  // a bar with pieces eaten: only the edges are left, so the whole must be worked out from the rows and columns
  function bitten(r, c) {
    var cells = '';
    for (var i = 0; i < r; i++) for (var j = 0; j < c; j++) cells += (i === 0 || j === 0) ? '<i style="background:#7B4A22;border-radius:4px"></i>' : '<i></i>';
    return '<div style="text-align:center;background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:16px"><div role="img" aria-label="A bar with only the top row and the left column of pieces left" style="display:inline-grid;grid-template-columns:repeat(' + c + ',34px);grid-auto-rows:34px;gap:3px;padding:6px;border:3px dashed #A07850;border-radius:8px;background:#fff">' + cells + '</div></div>';
  }
  function bar(r, c, say) {
    var seen = r + c - 1;
    return { group: 'bar', claim: 'apply', kind: 'dial', ans: r * c, data: { calc: addCalc(c, r) }, dial: { places: ['t', 'o'] }, fig: { html: bitten(r, c) }, say: T(say),
      detect: function (v) { if (v === seen) return ['counts-all']; if (v === r + c) return ['times-as-plus']; return Math.abs(v - r * c) <= 2 ? ['counts-all'] : ['count-error']; } };
  }
  function photo(n, ex, say) {
    return { group: 'photo', dim: 'flexible', claim: 'apply', kind: 'tool', tool: 'array', cfg: { rows: 0, cols: 0, readout: 'hidden' }, data: { n: n },
      check: function (st) { return st.total === n && st.rows > 1 && st.cols > 1; }, example: ex, say: T(say),
      detect: function (st) { if (!st || st.rows == null) return ['slip']; if (st.total === n) return ['slip']; return ['count-error']; } };
  }

  G23.module({
    id: 'md-groups', title: 'Equal groups and arrays', grade: '3', strand: 'Multiplication', icon: '🟦', retainGroups: ['meaning', 'array', 'equal'],
    claims: {
      'equal-groups': 'Recognises and makes equal groups: says how many groups and how many in each',
      'array': 'Builds and reads arrays as equal rows and columns',
      'repeated': 'Finds a total of equal groups by repeated addition',
      'times': 'Reads a multiplication as groups: 5 × 3 means 5 groups of 3, not 5 + 3',
      'skip': 'Counts on by the group size instead of counting one by one',
      'apply': 'Uses rows and columns in new situations (a bitten bar, a photo line-up)',
      'flexible': 'Shows the same total more than one way: by rows or by columns, as an array or as equal groups'
    },
    misconceptions: {
      'times-as-plus': { label: 'Reads 5 × 3 as 5 + 3', foundational: true, warmup: 'md-groups-of' },
      'counts-all': { label: 'Counts every object one by one instead of using the groups (a strategy to move on from)', warmup: 'md-skip' },
      'unequal-groups': { label: 'Thinks groups need not be equal', foundational: true, warmup: 'md-equal' },
      'count-error': { label: 'Counting errors, no clear pattern yet' }
    },
    probes: {
      'times-as-plus': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ What does 4 × 2 mean?'), choices: ['4 and 2 more', '4 groups of 2', '42'], ans: 1 } },
      // a right answer here does not rule the strategy out, so only "count every egg" confirms it; adding 3 and 6 points elsewhere
      'counts-all': { confirm: [0], alt: { 2: 'times-as-plus' },
        screen: { kind: 'choose', fig: { html: grp(3, 6) }, say: T('Quick question. ~ 3 trays, 6 eggs in each. ~ How would you find how many?'), choices: ['Count every egg: 1, 2, 3 …', 'Count by sixes: 6, 12, 18', 'Add 3 and 6'], ans: 1 } },
      'unequal-groups': { confirm: [0],
        screen: { kind: 'choose', fig: { html: uneq([4, 5, 3], true) }, say: T('Quick question. ~ Is this 3 groups of 4?'), choices: ['Yes: there are 3 groups', 'No: the groups are not equal'], ans: 1 } }
    },
    warmups: {
      'md-groups-of': { title: 'Is 5 × 3 the same as 5 + 3?', skill: 'md-groups',
        demo: { skin: 'blocks', t: 1, o: 5, readout: 'live', tool: 'array', cfg: { rows: 5, cols: 3 } },
        launch: 'Write 5 × 3. Say: "Faisal says it is 8. Noura says it is 15. Who is right?" Thumbs for Faisal or Noura.',
        steps: ['Take votes before showing anything.', 'Draw 5 plates and put 3 dates on each. Count by threes together: 3, 6, 9, 12, 15.', 'Write 3 + 3 + 3 + 3 + 3 = 15 under 5 × 3 = 15. Then show 5 + 3 = 8 is a different picture: one group of 5 and one of 3.'],
        talk: ['What does the 5 tell us? What does the 3 tell us?', 'Draw a picture of 2 × 6 and a picture of 2 + 6. How are they different?'],
        listen: 'Listen for "5 groups of 3". Students who say 8 are reading × as +.' },
      'md-skip': { title: 'Count by the group, not by ones', skill: 'md-groups',
        demo: { skin: 'blocks', t: 2, o: 0, readout: 'live', tool: 'array', cfg: { rows: 4, cols: 5 } },
        launch: 'Show 4 rows of 5 palm trees (or chairs). Ask: "How did you count them?" Collect ways without judging.',
        steps: ['Time a volunteer counting one by one, then count by fives together: 5, 10, 15, 20.', 'Cover all but the first row. Ask: "How many in one row? How many rows?"', 'Try 3 rows of 6: count by sixes. Use fingers to keep track of the rows.'],
        talk: ['Which way was quicker? Which way is easier to check?', 'When is counting by twos, fives or tens useful at home?'],
        listen: 'Listen for students using the row or group as the unit. Counting by ones is a strategy to move on from, not an error.' },
      'md-equal': { title: 'Are these really 3 groups of 4?', skill: 'md-groups',
        demo: { skin: 'blocks', t: 1, o: 2, readout: 'live', tool: 'groups', cfg: { mode: 'share', total: 12, plates: 3 } },
        launch: 'Put 12 counters on 3 plates as 5, 4 and 3. Say: "Yousef says this is 3 × 4. Do you agree?"',
        steps: ['Let pairs decide and give one reason.', 'Move counters until every plate has 4. Now write 3 × 4 = 12.', 'Ask: "Could 5, 4 and 3 ever be written as a multiplication?" (No: the groups must be equal.)'],
        talk: ['Why do the groups have to be the same?', 'Is 2 plates of 6 also 12? Is it 3 × 4?'],
        listen: 'Listen for "every group has the same number". Students who agree with Yousef count the groups but not what is in them.' }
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
      dialHint: T('Not quite. ~ Count by the rows or groups, ~ not one by one.'),
      solveHint: T('Not quite. ~ Count by the size of each group.'),
      'hint_times-as-plus': T('Times means groups of. ~ How many groups? ~ How many in each?'),
      'hint_counts-all': T('Count by the group size, ~ not one by one.'),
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
      /* 1. challenge: rows of palm trees before any teaching */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: icons(4, 5, '🌴', 'Palm trees in 4 rows of 5') }, say: T('A farm near Riyadh has rows of palm trees. ~~ What is the quickest way to count them?'),
          choices: ['Count them one by one', 'Count by fives', 'Count the rows only'], after: T('Let\'s find out.') },
        { kind: 'talk', fig: { html: icons(4, 5, '🌴', 'Palm trees in 4 rows of 5') }, say: T('Each row has 5 trees. ~ Count by fives: ~ 5, 10, 15, 20. ~ 4 rows of 5 is 20 trees!') }
      ] },

      /* 2. explore: free play with the array builder toward a goal */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'array', cfg: { rows: 1, cols: 1, maxRows: 6, maxCols: 8 }, example: { rows: 3, cols: 4 },
          say: T('Drag the corner, ~ or use the buttons. ~ Make an array of 12 counters ~ with more than one row.'), goal: function (st) { return st.total === 12 && st.rows > 1 && st.cols > 1; },
          goalSay: T('12 in equal rows! ~ Every row has the same number. ~ That is an array.') }
      ] },

      /* 3. predict, then discover; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: { html: grp(3, 4) }, say: T('Faisal says 3 groups of 4 makes 7, ~ because 3 + 4 = 7. ~~ What do you think?'),
          choices: ['7', '12', '34'], after: T('Let\'s make the groups and see.') },
        { kind: 'tool', tool: 'groups', cfg: { mode: 'group', total: 20, size: 4 }, check: function (st) { return st.groups === 3 && st.size === 4; }, example: { size: 4, groups: 3 },
          say: T('Make 3 groups of 4. ~ Then check.'), diag: function (st) { return st.groups > 3 ? S('That is too many groups. ~ Undo one.') : S('Make another group of four.'); },
          done: T('3 groups of 4 is 4 + 4 + 4 = 12. ~ Not 7!') },
        { kind: 'choose', ev: 'visual', claim: 'equal-groups', say: T('Always, sometimes, or never? ~ In a multiplication, ~ every group has the same number.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 0, hint: T('Think of 3 × 4: ~ 3 groups of 4.'), right: T('Always! ~ Multiplication is about equal groups.'), note: 'Multiplication needs [equal|different|big] groups.' }
      ] },

      /* 4. notes: counters to arrays to symbols; the student completes the notes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">➡️</span><b>row</b><small>صف · goes across</small></div><div><span class="pv-ico">⬇️</span><b>column</b><small>عمود · goes down</small></div><div><span class="pv-ico">✖️</span><b>×</b><small>ضرب · times, groups of</small></div></div>' },
          say: T('An array has rows across ~ and columns down. ~ The sign × means groups of. ~ We say times.', 'An array has rows across ~ and columns down. ~ This sign means groups of. ~ We read it as times.'), note: 'Rows go across and columns go [down|across|around].' },
        { kind: 'tool', tool: 'array', claim: 'array', cfg: { rows: 0, cols: 0, readout: 'live' }, check: function (st) { return st.rows === 4 && st.cols === 5; }, example: { rows: 4, cols: 5 },
          say: T('Build 4 rows of 5.'), diag: function (st) { return st.rows !== 4 ? S('Check the rows: ~ they go across.') : S('Check how many in each row.'); },
          done: T('4 rows of 5. ~ 5 + 5 + 5 + 5 = 20. ~ We write 4 × 5 = 20.'), note: 'An array has [equal|different|empty] rows.' },
        { kind: 'choose', claim: 'times', fig: { html: arr(4, 5) }, say: T('Which means 4 rows of 5?'), choices: ['4 × 5', '4 + 5', '45'], ans: 0, big: true,
          hint: T('Times means groups of.'), right: T('Yes! ~ 4 × 5 means 4 groups of 5.'), note: '4 × 5 means 4 groups of [5|4|9].' },
        { kind: 'dial', claim: 'repeated', fig: { html: grp(3, 6) }, ans: 18, data: { calc: addCalc(6, 3) }, dial: { places: ['t', 'o'] }, say: T('3 groups of 6. ~ 6 + 6 + 6 = ?'),
          done: T('18. ~ 6 + 6 + 6 is 3 × 6.'), note: '6 + 6 + 6 is the same as [3 × 6|3 + 6|6 × 6].' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: build and count, match the multiplication, find the mistake and decide what to do */
      { key: 'guided', groups: ['build', 'write', 'mistake', 'twoways'], bank: [
        { group: 'build', dim: 'procedure', claim: 'array', screens: [
          { kind: 'tool', ev: 'guided', tool: 'array', cfg: { rows: 0, cols: 0, readout: 'live' }, check: function (st) { return st.rows === 3 && st.cols === 6; }, example: { rows: 3, cols: 6 },
            say: T('Daniel\'s family tiles a courtyard: ~ 3 rows of 6 tiles. ~ Build it.'), diag: function (st) { return st.rows !== 3 ? S('Check the rows.') : S('Check how many in each row.'); } },
          { kind: 'dial', ev: 'guided', fig: { html: arr(3, 6, { mode: 'grid' }) }, ans: 18, data: { calc: addCalc(6, 3) }, dial: { places: ['t', 'o'] }, say: T('How many tiles? ~ Count by 6s.'), done: T('6, 12, 18. ~ 3 × 6 = 18 tiles.') }
        ] },
        { group: 'build', dim: 'procedure', claim: 'array', screens: [
          { kind: 'tool', ev: 'guided', tool: 'array', cfg: { rows: 0, cols: 0, readout: 'live' }, check: function (st) { return st.rows === 5 && st.cols === 4; }, example: { rows: 5, cols: 4 },
            say: T('Sofia sets out cushions in a majlis: ~ 5 rows of 4. ~ Build it.', 'Sofia sets out cushions in a MAJ-lis: ~ five rows of four. ~ Build it.'), diag: function (st) { return st.rows !== 5 ? S('Check the rows.') : S('Check how many in each row.'); } },
          { kind: 'dial', ev: 'guided', fig: { html: arr(5, 4) }, ans: 20, data: { calc: addCalc(4, 5) }, dial: { places: ['t', 'o'] }, say: T('How many cushions? ~ Count by 4s.'), done: T('4, 8, 12, 16, 20. ~ 5 × 4 = 20 cushions.') }
        ] },
        { group: 'write', dim: 'concept', claim: 'times', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: grp(4, 3, { plates: true }) }, say: T('4 plates, ~ 3 ma\'amoul on each. ~~ Which multiplication shows this?'), choices: ['4 × 3', '4 + 3', '3 + 3'], ans: 0, big: true,
            hint: T('How many groups? ~ How many in each?'), right: T('Yes! ~ 4 groups of 3 is 4 × 3.') },
          { kind: 'dial', ev: 'guided', fig: { html: grp(4, 3, { plates: true }) }, ans: 12, data: { calc: addCalc(3, 4) }, dial: { places: ['t', 'o'] }, say: T('How many ma\'amoul? ~ 3 + 3 + 3 + 3 = ?'), done: T('12. ~ 4 × 3 = 12.') }
        ] },
        { group: 'write', dim: 'concept', claim: 'times', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: grp(2, 6) }, say: T('2 egg boxes, ~ 6 eggs in each. ~~ Which multiplication shows this?'), choices: ['2 + 6', '6 + 6 + 6', '2 × 6'], ans: 2, big: true,
            hint: T('How many groups? ~ How many in each?'), right: T('Yes! ~ 2 groups of 6 is 2 × 6.') },
          { kind: 'dial', ev: 'guided', fig: { html: grp(2, 6) }, ans: 12, data: { calc: addCalc(6, 2) }, dial: { places: ['t', 'o'] }, say: T('How many eggs? ~ 6 + 6 = ?'), done: T('12. ~ 2 × 6 = 12.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'times', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: arr(3, 5) }, say: T('Omar says this array shows 3 × 5 = 8. ~ Reem says 3 × 5 = 15. ~~ Who is right?'), choices: ['Omar', 'Reem', 'Neither'], ans: 1, data: { n: 15, wrongN: 8 },
            hint: T('Count by the rows: ~ 5, 10 …'), right: T('Reem is right. ~ 3 rows of 5 is 15.') },
          { kind: 'choose', ev: 'guided', say: T('What did Omar do?'), choices: ['He added 3 and 5', 'He counted the rows', 'He counted by fives'], ans: 0,
            hint: T('What is 3 + 5?'), right: T('Yes. ~ He added. ~ But 3 × 5 means 3 groups of 5.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'equal-groups', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: uneq([5, 3, 4], true) }, say: T('Yousef says these plates show 3 groups of 4. ~~ Is he right?'), choices: ['Yes: there are 3 plates', 'No: the groups are not equal'], ans: 1,
            hint: T('Count each plate.'), right: T('Right! ~ 5, 3 and 4 are not equal groups.') },
          { kind: 'choose', ev: 'guided', fig: { html: uneq([5, 3, 4], true) }, say: T('What should Yousef do?'), choices: ['Move one from the 5 to the 3', 'Add another plate', 'Nothing: it is fine'], ans: 0,
            hint: T('Which plate has too many? ~ Which has too few?'), right: T('Yes! ~ Then every plate has 4: ~ 3 × 4.') }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: arr(3, 6) }, say: T('Ji-woo counts by rows: ~ 6, 12, 18. ~ Arjun counts by columns: ~ 3, 6, 9, 12, 15, 18. ~~ Who is right?'), choices: ['Both of them', 'Only Ji-woo', 'Only Arjun'], ans: 0,
            hint: T('Did they both reach the same number?'), right: T('Both! ~ Rows or columns, ~ it is the same 18 counters.') }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
          { kind: 'tool', ev: 'guided', tool: 'array', cfg: { rows: 0, cols: 0, readout: 'live' }, check: function (st) { return (st.rows === 4 && st.cols === 3) || (st.rows === 3 && st.cols === 4); }, example: { rows: 4, cols: 3 }, fig: null,
            say: T('Reem has 4 plates of 3 ma\'amoul. ~ Show the same ma\'amoul a second way: ~ as an array.'), diag: function (st) { return st.total !== 12 ? S('Use 4 rows of 3.', 'Use four rows of three.') : S('Each row needs the same number.'); },
            done: T('4 rows of 3. ~ Plates or an array, ~ it is still 12.') }
        ] }
      ] },

      /* 6. on my own: five kinds, the picture fading to symbols; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['meaning', 'array', 'groups', 'equal', 'skip', 'twoways'], bank: [
        meaning(4, 3, 0), meaning(5, 2, 1), meaning(3, 6, 2), meaningWords(6, 2, 1), meaning(2, 5, 0, true), microMeaning(),
        arrayCount(3, 6, 'counters'), arrayCount(4, 5, 'counters'), arrayBuild(3, 7), arrayBuild(4, 4), arrayCount(2, 7, 'counters', true), microArray(),
        groupsBuild(3, 5), groupsBuild(4, 2), groupsCount(5, 3, 'dates'), groupsCount(3, 7, 'dates'), groupsBuild(2, 4, true), microGroups(),
        equalPick(3, 4, 0), equalPick(4, 3, 2), equalJudge('Lina', [6, 4, 2], 1), equalPick(2, 5, 1, true), microEqual(),
        skip(4, 6, 'eggs', 'trays'), skip(5, 4, 'dates', 'bags'), skip(6, 5, 'pencils', 'boxes'), skip(3, 10, 'markers', 'packs', true), microSkip(),
        flexTurn(3, 5, 'tiles'), flexAdd(4, 6, 'counters', 1), flexPlates(5, 3, 2), flexSupport(3, 6), microTwoWays()
      ] },

      /* 7. transfer: new settings and new kinds of task (a whole from its edges; an open array for a total) */
      { key: 'transfer', ev: 'transfer', groups: ['bar', 'photo'], bank: [
        bar(4, 6, 'A chocolate bar in Zurich. ~ Someone ate some pieces! ~~ How many pieces were in the whole bar?'),
        bar(3, 8, 'A sheet of stamps in Tokyo. ~ Some stamps are used. ~~ How many stamps were on the whole sheet?'),
        photo(18, { rows: 3, cols: 6 }, 'Sports day in Seoul: ~ 18 children stand in equal rows for a photo. ~ Build one way. ~ Use more than one row.'),
        photo(24, { rows: 4, cols: 6 }, 'A shop in Riyadh stacks 24 water bottles in equal rows. ~ Build one way. ~ Use more than one row.')
      ] }
    ]
  });
})();
