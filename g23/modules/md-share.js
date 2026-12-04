/* Module: Sharing and grouping: what division means (md-share, Grade 3, 3.OA.2), built for AISR Grade 3 Unit 3,
   "Relating multiplication to division" (after md-groups, from late January 2027).
   Tools: C1 equal groups (deal a pile onto plates: sharing; make groups of a size: grouping) and still arrays.
   Division is met both ways: sharing (we know the number of groups, find how many in each) and grouping (we know the size,
   find how many groups). The detective separates: thinking division only means sharing, sharing unequally without
   noticing, taking away instead of dividing (12 ÷ 3 = 9), and reading 12 ÷ 3 and 3 ÷ 12 as the same.
   Contexts: ma'amoul for guests in a majlis, dates in bags, sports day teams, palm trees in rows; a robot in a Tokyo museum
   and a coach in Nairobi for transfer. Every answer is computed and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  var PL = { 2: 'twos', 3: 'threes', 4: 'fours', 5: 'fives', 6: 'sixes', 7: 'sevens', 8: 'eights', 9: 'nines', 10: 'tens' };
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  function spoken(cap) {
    return cap.replace(/ma'amoul/g, 'ma-MOOL').replace(/majlis/g, 'MAJ-lis').replace(/\b(\d+)s\b/g, function (m, n) { return PL[n] || words(+n) + 's'; })
      .replace(/\b(\d+)([A-Z])\b/g, '$1 $2').replace(/(^|\s)\?(?=\s*$)/, '$1what number?').replace(/(^|\s)\?(?=\s|$)/g, '$1what number').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/=/g, ' equals ').replace(/\+/g, ' plus ').replace(/−/g, ' minus ')
      .replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').trim().replace(/^[a-z]/, function (c) { return c.toUpperCase(); });
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  function arr(r, c, o) { return window.G23Fig && G23Fig.array ? G23Fig.array(r, c, o) : ''; }
  function grp(g, n, o) { return window.G23Fig && G23Fig.groups ? G23Fig.groups(g, n, o) : ''; }
  function uneq(sizes, plates) {
    return '<div class="gp-fig' + (plates ? ' plates' : '') + '" role="img" aria-label="Groups of different sizes" style="--gd:20px">' + sizes.map(function (n) {
      return '<div class="gp-fig-g"><div class="gp-in" style="grid-template-columns:repeat(' + Math.min(n, 3) + ',var(--gd))">' + new Array(n + 1).join('<i class="gp-c"></i>') + '</div></div>';
    }).join('') + '</div>';
  }
  function words2(a) { return '<p class="pv-words">' + a + '</p>'; }
  function twoWays(a, b) { return '<div class="ad-ways" style="grid-template-columns:1fr 1fr"><div>' + a + '</div><div>' + b + '</div></div>'; }
  function addCalc(n, k) { var c = [n]; for (var i = 1; i < k; i++) c.push('+', n); return c; }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, at: function (j) { return (k + j) % n; } }; }
  function q(total, by) { if (total % by) throw new Error(total + ' does not divide by ' + by); return total / by; }
  // a number line from 0 to n, every whole number marked
  function line(n, icon) {
    var W = 440, x0 = 22, x1 = 418, out = '<svg viewBox="0 0 ' + W + ' 92" width="100%" style="max-width:460px" role="img" aria-label="A number line from 0 to ' + n + '"><line x1="' + x0 + '" y1="56" x2="' + x1 + '" y2="56" stroke="#24476B" stroke-width="3"/>';
    for (var i = 0; i <= n; i++) { var x = x0 + (x1 - x0) * i / n; out += '<line x1="' + x + '" y1="48" x2="' + x + '" y2="64" stroke="#24476B" stroke-width="2"/><text x="' + x + '" y="84" font-size="' + (n > 16 ? 12 : 15) + '" font-weight="800" text-anchor="middle" fill="#1F2933">' + i + '</text>'; }
    out += '<text x="' + x0 + '" y="38" font-size="28" text-anchor="middle">' + icon + '</text></svg>';
    return '<div style="background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:10px;text-align:center">' + out + '</div>';
  }

  /* ---------- on my own ---------- */
  // meaning: what the answer of a grouping division tells us (sharing-only thinkers read it as "in each")
  function meaning(total, size, thing, team, teams, k, support) {
    var n = q(total, size), c = cyc([n + ' ' + teams, n + ' ' + thing + ' in each ' + team, n + ' left over'], k);
    var it = { group: 'meaning', dim: 'concept', claim: 'group', kind: 'choose', choices: c.choices, ans: c.ans,
      say: T(total + ' ' + thing + ', ~ ' + size + ' in each ' + team + '. ~ ' + total + ' ÷ ' + size + ' = ' + n + '. ~~ What does the ' + n + ' tell us?'),
      detect: function (i) { return i === c.at(1) ? ['share-only'] : ['slip']; } };
    if (support) { it.support = true; it.fig = { html: grp(n, size) }; it.say = T('Look at the ' + teams + ': ~ ' + size + ' in each ' + team + '. ~ ' + total + ' ÷ ' + size + ' = ' + n + '. ~ What does the ' + n + ' tell us?'); }
    return it;
  }
  function meaningPick(name, total, size, thing, page, k) {
    var c = cyc([total + ' ÷ ' + size, total + ' − ' + size, size + ' ÷ ' + total], k);
    return { group: 'meaning', dim: 'concept', claim: 'sentence', kind: 'choose', choices: c.choices, ans: c.ans, big: true,
      say: T(name + ' has ' + total + ' ' + thing + '. ~ She puts ' + size + ' on each ' + page + '. ~~ Which finds how many ' + page + 's?'),
      detect: function (i) { return i === c.at(1) ? ['div-as-minus'] : ['order-swap']; } };
  }
  // share: deal onto plates (numbers hidden), or a sharing story in symbols
  function shareTool(total, plates, thing, support) {
    var L = { uneq: T('Some plates have more. ~ Make them the same.'), left: T('There are still ' + thing + ' in the pile.') };
    var it = { group: 'share', dim: 'procedure', claim: 'share', kind: 'tool', tool: 'groups', cfg: { mode: 'share', total: total, plates: plates, readout: support ? 'live' : 'hidden' },
      check: function (st) { return st.equal && st.leftover === 0; }, example: { plates: addCalc(q(total, plates), plates).filter(function (x) { return x !== '+'; }) },
      detect: function (st) { if (!st || st.plates == null) return ['slip']; return st.equal ? ['slip'] : ['unequal-share']; },
      diag: function (st) { return st.equal ? L.left : L.uneq; },
      say: T('Share ' + total + ' ' + thing + ' equally ~ onto ' + plates + ' plates.') };
    if (support) { it.support = true; it.say = T('Deal one to each plate, ~ again and again, ~ until the pile is empty. ~ Share ' + total + ' ' + thing + ' onto ' + plates + ' plates.'); }
    return it;
  }
  function shareDial(total, plates, thing, who) {
    var n = q(total, plates);
    return { group: 'share', dim: 'procedure', claim: 'share', kind: 'dial', ans: n, data: { total: total, per: plates }, dial: { places: ['t', 'o'] },
      say: T(total + ' ' + thing + ' are shared equally ~ by ' + plates + ' ' + who + '. ~~ How many does each get?'),
      detect: function (v) { if (v === total - plates) return ['div-as-minus']; if (v === plates) return ['slip']; return [1, 2].indexOf(Math.abs(v - n)) >= 0 ? ['slip'] : ['count-error']; } };
  }
  // group: make groups of a size (the student sets the size; sharing-only thinkers set the number of groups instead)
  function groupTool(total, size, thing, bag, support) {
    var n = q(total, size), L = { size: T('Each ' + bag + ' needs ' + size + '. ~ Change the group size first.'), left: T('Keep making ' + bag + 's ~ until the pile is empty.') };
    var it = { group: 'group', dim: 'procedure', claim: 'group', kind: 'tool', tool: 'groups', cfg: { mode: 'group', total: total, choose: true, readout: support ? 'live' : 'hidden' },
      check: function (st) { return st.size === size && st.leftover === 0; }, example: { size: size, groups: n },
      detect: function (st) { if (!st || st.size == null) return ['slip']; if (st.size === n && st.groups === size && n !== size) return ['share-only']; return ['slip']; },
      diag: function (st) { return st.size !== size ? L.size : L.left; },
      say: T('Put ' + total + ' ' + thing + ' into ' + bag + 's of ' + size + '.') };
    if (support) { it.support = true; it.say = T('Set the group size to ' + size + '. ~ Then make ' + bag + 's ~ until none are left.'); }
    return it;
  }
  function groupDial(total, size, thing, teams) {
    var n = q(total, size);
    return { group: 'group', dim: 'procedure', claim: 'group', kind: 'dial', ans: n, data: { total: total, per: size }, dial: { places: ['t', 'o'] },
      say: T(total + ' ' + thing + ' make ' + teams + ' of ' + size + '. ~~ How many ' + teams + '?'),
      detect: function (v) { if (v === total - size) return ['div-as-minus']; return [1, 2].indexOf(Math.abs(v - n)) >= 0 ? ['slip'] : ['count-error']; } };
  }
  // sentence: which division sentence matches a story or a picture
  function sentence(total, by, say, k, fig, support) {
    var n = q(total, by), c = cyc([total + ' ÷ ' + by + ' = ' + n, by + ' ÷ ' + total + ' = ' + n, total + ' − ' + by + ' = ' + (total - by)], k);
    var it = { group: 'sentence', dim: 'concept', claim: 'sentence', kind: 'choose', choices: c.choices, ans: c.ans, say: T(say), fig: fig ? { html: fig } : null,
      detect: function (i) { return i === c.at(1) ? ['order-swap'] : ['div-as-minus']; } };
    if (support) it.support = true;
    return it;
  }
  // array: rows and columns to divide
  function arrRows(total, rows, thing, support) {
    var n = q(total, rows);
    var it = { group: 'array', dim: 'procedure', claim: 'array-div', kind: 'dial', ans: n, data: { total: total, per: rows }, dial: { places: ['t', 'o'] }, fig: { html: arr(rows, n) },
      say: T(total + ' ' + thing + ' in ' + rows + ' equal rows. ~~ How many in each row?'),
      detect: function (v) { if (v === total - rows) return ['div-as-minus']; if (v === rows) return ['slip']; return ['count-error']; } };
    if (support) { it.support = true; it.say = T(total + ' ' + thing + ' in ' + rows + ' equal rows. ~ Count just one row. ~ How many in each row?'); }
    return it;
  }
  function arrCols(total, cols, thing) {
    var n = q(total, cols);
    return { group: 'array', dim: 'procedure', claim: 'array-div', kind: 'dial', ans: n, data: { total: total, per: cols }, dial: { places: ['t', 'o'] }, fig: { html: arr(n, cols, { mode: 'grid' }) },
      say: T(total + ' ' + thing + ' in rows of ' + cols + '. ~~ How many rows?'),
      detect: function (v) { if (v === total - cols) return ['div-as-minus']; if (v === cols) return ['slip']; return ['count-error']; } };
  }

  /* ---------- more than one way (the Flexible dimension): one division read as sharing and as grouping ---------- */
  function readAs(c) { return function (i) { return i === c.at(1) ? ['div-as-minus'] : i === c.at(2) ? ['order-swap'] : []; }; }
  function flexShare(total, by, thing) { // share it, then say what the same division asks as grouping
    var n = q(total, by), c = cyc(['How many groups of ' + by + ' are in ' + total + '?', 'How many are left after ' + by + ' are taken away?', 'How many groups of ' + total + ' are in ' + by + '?'], total % 3);
    var L = { uneq: T('Some plates have more. ~ Make them the same.'), left: T('There are still ' + thing + ' in the pile.') };
    return { group: 'twoways', dim: 'flexible', claim: 'both-ways', screens: [
      { kind: 'tool', tool: 'groups', cfg: { mode: 'share', total: total, plates: by, readout: 'hidden' }, check: function (st) { return st.equal && st.leftover === 0; }, example: { plates: addCalc(n, by).filter(function (x) { return x !== '+'; }) },
        detect: function (st) { if (!st || st.plates == null) return ['slip']; return st.equal ? ['slip'] : ['unequal-share']; }, diag: function (st) { return st.equal ? L.left : L.uneq; },
        say: T('Show ' + total + ' ÷ ' + by + ' as sharing: ~ share ' + total + ' ' + thing + ' onto ' + by + ' plates.') },
      { kind: 'choose', say: T(total + ' ÷ ' + by + ' = ' + n + '. ~ Now read it a second way, ~ as grouping. ~~ Which question does it answer?'), choices: c.choices, ans: c.ans, detect: readAs(c) }
    ] };
  }
  function flexGroup(total, size, thing, bag) { // group it, then read the same division as sharing
    var n = q(total, size), L = { size: T('Each ' + bag + ' needs ' + size + '. ~ Change the group size first.'), left: T('Keep making ' + bag + 's ~ until the pile is empty.') };
    return { group: 'twoways', dim: 'flexible', claim: 'both-ways', screens: [
      { kind: 'tool', tool: 'groups', cfg: { mode: 'group', total: total, choose: true, readout: 'hidden' }, check: function (st) { return st.size === size && st.leftover === 0; }, example: { size: size, groups: n },
        detect: function (st) { if (!st || st.size == null) return ['slip']; if (st.size === n && st.groups === size && n !== size) return ['share-only']; return ['slip']; }, diag: function (st) { return st.size !== size ? L.size : L.left; },
        say: T('Show ' + total + ' ÷ ' + size + ' as grouping: ~ put ' + total + ' ' + thing + ' into ' + bag + 's of ' + size + '.') },
      { kind: 'dial', ans: n, data: { total: total, per: size }, dial: { places: ['t', 'o'] },
        detect: function (v) { if (v === total - size) return ['div-as-minus']; if (v === size) return ['share-only']; return [1, 2].indexOf(Math.abs(v - n)) >= 0 ? ['slip'] : ['count-error']; },
        say: T('Now read ' + total + ' ÷ ' + size + ' a second way, ~ as sharing: ~ ' + total + ' ' + thing + ' shared onto ' + size + ' plates. ~~ How many on each plate?') }
    ] };
  }
  function flexArray(total, rows, thing) { // an array read by rows (sharing) and as groups of the row size (grouping)
    var n = q(total, rows);
    return { group: 'twoways', dim: 'flexible', claim: 'both-ways', screens: [
      { kind: 'dial', fig: { html: arr(rows, n) }, ans: n, data: { total: total, per: rows }, dial: { places: ['t', 'o'] }, say: T(total + ' ' + thing + ' shared into ' + rows + ' equal rows. ~~ How many in each row?'),
        detect: function (v) { if (v === total - rows) return ['div-as-minus']; if (v === rows) return ['slip']; return ['count-error']; } },
      { kind: 'dial', ans: n, data: { total: total, per: rows }, dial: { places: ['t', 'o'] }, say: T('Now read ' + total + ' ÷ ' + rows + ' a second way, ~ as grouping: ~~ how many groups of ' + rows + ' are in ' + total + '?'),
        detect: function (v) { if (v === total - rows) return ['div-as-minus']; if (v === rows) return ['share-only']; return [1, 2].indexOf(Math.abs(v - n)) >= 0 ? ['slip'] : ['count-error']; } }
    ] };
  }
  function flexSupport(total, by) {
    var n = q(total, by);
    return { group: 'twoways', dim: 'flexible', claim: 'both-ways', support: true, kind: 'dial', fig: { html: grp(by, n, { plates: true }) }, ans: n, data: { total: total, per: by }, dial: { places: ['t', 'o'] },
      detect: function (v) { return v === total - by ? ['div-as-minus'] : ['count-error']; },
      say: T(total + ' shared onto ' + by + ' plates ~ gives ' + n + ' on each. ~ Now read ' + total + ' ÷ ' + by + ' as grouping: ~ how many groups of ' + by + ' are in ' + total + '?') };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: twoWays('<b>Sharing</b>20 onto 5 plates<small>4 on each</small>', '<b>Grouping</b>20 in groups of 5<small>4 groups</small>') },
        say: T('One division, ~ two ways to read it. ~ 20 ÷ 5 shares 20 onto 5 plates: ~ 4 on each. ~ It also asks: ~ how many groups of 5 are in 20? ~ 4 groups. ~ The same answer!') },
      { kind: 'tool', tool: 'groups', cfg: { mode: 'group', total: 20, size: 5, readout: 'live' }, check: function (st) { return st.leftover === 0; }, example: { size: 5, groups: 4 },
        say: T('Show 20 ÷ 5 as grouping: ~ make groups of 5 ~ until none are left.'), diag: function () { return S('Keep making groups of five.'); }, done: T('4 groups of 5. ~ Sharing or grouping, ~ 20 ÷ 5 = 4.') }
    ] };
  }

  /* ---------- micro-lessons ---------- */
  function microMeaning() {
    return { group: 'meaning', dim: 'concept', support: true, micro: true, microFor: ['share-only'], screens: [
      { kind: 'talk', fig: { html: twoWays('<b>Sharing</b>12 onto 3 plates<small>How many on each? 4</small>', '<b>Grouping</b>12 in groups of 3<small>How many groups? 4</small>') },
        say: T('12 ÷ 3 can mean sharing onto 3 plates. ~ It can also mean: ~ how many groups of 3 are in 12?') },
      { kind: 'tool', tool: 'groups', cfg: { mode: 'group', total: 12, size: 3 }, check: function (st) { return st.leftover === 0; }, example: { size: 3, groups: 4 },
        say: T('Make groups of 3 ~ until none are left.'), diag: function () { return S('Keep making groups of three.'); }, done: T('4 groups of 3. ~ 12 ÷ 3 = 4.') }
    ] };
  }
  function microShare() {
    return { group: 'share', dim: 'procedure', support: true, micro: true, microFor: ['unequal-share'], screens: [
      { kind: 'talk', fig: { html: uneq([5, 4, 3], true) }, say: T('Fair sharing means every plate gets the same. ~ 5, 4 and 3 is not fair. ~ Deal one at a time to each plate.') },
      { kind: 'tool', tool: 'groups', cfg: { mode: 'share', total: 12, plates: 3, readout: 'live' }, check: function (st) { return st.equal && st.leftover === 0; }, example: { plates: [4, 4, 4] },
        say: T('Share 12 fairly onto 3 plates.'), diag: function (st) { return st.equal ? S('Keep dealing until the pile is empty.') : S('Some plates have more. ~ Make them the same.'); }, done: T('4 on each plate. ~ Fair!') }
    ] };
  }
  function microGroup() {
    return { group: 'group', dim: 'procedure', support: true, micro: true, microFor: ['count-error'], screens: [
      { kind: 'talk', fig: { html: grp(5, 4) }, say: T('To group, ~ make groups of 4 ~ until none are left. ~ Then count the groups: ~ 5 groups.') },
      { kind: 'dial', fig: { html: grp(4, 5) }, ans: 4, data: { total: 20, per: 5 }, dial: { places: ['t', 'o'] }, say: T('20 in groups of 5. ~ How many groups?'), done: T('4 groups of 5. ~ 20 ÷ 5 = 4.') }
    ] };
  }
  function microSentence() {
    return { group: 'sentence', dim: 'concept', support: true, micro: true, microFor: ['order-swap'], screens: [
      { kind: 'talk', fig: { html: words2('12 ÷ 3 = 4') }, say: T('In a division, ~ the whole comes first. ~ 12 ÷ 3 is 12 shared into 3 groups. ~ 3 ÷ 12 would be 3 shared by 12: ~ a different story!') },
      { kind: 'choose', say: T('Which shows 20 shared by 4?'), choices: ['20 ÷ 4', '4 ÷ 20'], ans: 0, big: true, hint: T('The whole comes first.'), right: T('Yes! ~ The whole, 20, comes first.') }
    ] };
  }
  function microArray() {
    return { group: 'array', dim: 'procedure', support: true, micro: true, microFor: ['div-as-minus'], screens: [
      { kind: 'talk', fig: { html: arr(3, 4) }, say: T('12 ÷ 3 is not 12 − 3. ~ Divide means split into equal groups. ~ 12 in 3 equal rows: ~ 4 in each row.') },
      { kind: 'dial', fig: { html: arr(2, 7) }, ans: 7, data: { total: 14, per: 2 }, dial: { places: ['t', 'o'] }, say: T('14 in 2 equal rows. ~ How many in each row?'), done: T('7 in each row. ~ 14 ÷ 2 = 7.') }
    ] };
  }

  /* ---------- transfer ---------- */
  function jumps(total, step, icon, say) {
    var n = q(total, step);
    return { group: 'line', claim: 'apply', kind: 'dial', ans: n, data: { total: total, per: step }, dial: { places: ['t', 'o'] }, fig: { html: line(total, icon) }, say: T(say),
      detect: function (v) { if (v === total - step) return ['div-as-minus']; if (v === step) return ['slip']; return ['count-error']; } };
  }
  function whole(groups, each, say, fig) {
    return { group: 'whole', claim: 'apply', kind: 'dial', ans: groups * each, data: { calc: addCalc(each, groups) }, dial: { places: ['t', 'o'] }, fig: { html: fig }, say: T(say),
      detect: function (v) { if (v === groups + each) return ['op-confusion']; if (v === each || v === groups) return ['op-confusion']; return ['count-error']; } };
  }

  G23.module({
    id: 'md-share', title: 'Sharing and grouping: what division means', grade: '3', strand: 'Division', icon: '🍽️', retainGroups: ['meaning', 'share', 'group'],
    claims: {
      'share': 'Divides by sharing equally: finds how many in each group',
      'group': 'Divides by grouping: finds how many groups of a given size',
      'sentence': 'Reads and writes a division sentence (12 ÷ 3 = 4) with the whole first',
      'array-div': 'Uses the rows and columns of an array to divide',
      'apply': 'Uses division in new situations (equal jumps on a number line, finding the whole)',
      'both-ways': 'Reads one division both ways: as sharing (how many in each) and as grouping (how many groups)'
    },
    misconceptions: {
      'share-only': { label: 'Thinks division only means sharing (cannot read 12 ÷ 3 as "how many groups of 3")', foundational: true, warmup: 'md-two-meanings' },
      'unequal-share': { label: 'Shares unequally and does not notice', foundational: true, warmup: 'md-fair-share' },
      'div-as-minus': { label: 'Takes away instead of dividing (12 ÷ 3 = 9)', warmup: 'md-not-minus' },
      'order-swap': { label: 'Thinks 12 ÷ 3 and 3 ÷ 12 are the same', warmup: 'md-not-minus' },
      'op-confusion': { label: 'Adds when the story needs equal groups put together' },
      'count-error': { label: 'Counting errors, no clear pattern yet' }
    },
    probes: {
      'share-only': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ Can 12 ÷ 3 mean ~ "how many groups of 3 are in 12?"'), choices: ['No: it only means sharing into 3 groups', 'Yes: it can mean groups of 3'], ans: 1 } },
      'unequal-share': { confirm: [0],
        screen: { kind: 'choose', fig: { html: uneq([5, 4, 3], true) }, say: T('Quick question. ~ Is this a fair share of 12?'), choices: ['Yes: every plate has some', 'No: the plates must be equal'], ans: 1 } },
      'div-as-minus': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ What does 12 ÷ 3 mean?'), choices: ['12 take away 3', '12 split into 3 equal groups', '12 and 3 more'], ans: 1 } },
      'order-swap': { confirm: [0], alt: { 2: 'div-as-minus' },
        screen: { kind: 'choose', say: T('Quick question. ~ Is 12 ÷ 3 the same as 3 ÷ 12?'), choices: ['Yes: they have the same numbers', 'No: the whole comes first', 'No: 12 ÷ 3 is 9'], ans: 1 } }
    },
    warmups: {
      'md-two-meanings': { title: 'Two ways to read 12 ÷ 3', skill: 'md-share',
        demo: { skin: 'blocks', t: 1, o: 2, readout: 'live', tool: 'groups', cfg: { mode: 'group', total: 12, size: 3 } },
        launch: 'Write 12 ÷ 3. Ask: "Tell a story for this." Collect two or three stories on the board.',
        steps: ['Sort the stories: "3 guests share 12 ma\'amoul" (sharing) and "12 children in teams of 3" (grouping).', 'Act out both with 12 counters. Sharing: deal onto 3 plates (4 each). Grouping: make groups of 3 (4 groups).', 'Point out that both answers are 4, but the 4 means different things.'],
        talk: ['In the teams story, what does the 4 tell us? In the guests story?', 'Write a grouping story for 20 ÷ 5.'],
        listen: 'Listen for "how many groups of 3". Students who only tell sharing stories think division only means sharing.' },
      'md-fair-share': { title: 'Is it a fair share?', skill: 'md-share',
        demo: { skin: 'blocks', t: 1, o: 5, readout: 'live', tool: 'groups', cfg: { mode: 'share', total: 15, plates: 3 } },
        launch: 'Deal 15 counters onto 3 plates as 6, 5 and 4. Ask: "Mateo says each guest got 5. Is that fair?"',
        steps: ['Count each plate aloud with the class.', 'Fix it by dealing one at a time to each plate: 5, 5, 5.', 'Write 15 ÷ 3 = 5 and check: 5 + 5 + 5 = 15.'],
        talk: ['How can you check that a share is fair?', 'What could you do with 16 counters on 3 plates?'],
        listen: 'Listen for students checking every group, not just the first one.' },
      'md-not-minus': { title: '12 ÷ 3 or 12 − 3?', skill: 'md-share',
        demo: { skin: 'blocks', t: 1, o: 2, readout: 'live', tool: 'array', cfg: { rows: 3, cols: 4 } },
        launch: 'Write 12 ÷ 3 = 9 on the board. Say: "Arjun wrote this. Is he right?"',
        steps: ['Ask what Arjun did (he took away 3).', 'Show 12 in 3 equal rows: 4 in each row. 12 ÷ 3 = 4.', 'Write 3 ÷ 12 and ask: "Is this the same story?" (3 things shared by 12 people: no.)'],
        talk: ['How is dividing different from taking away?', 'Why does the whole come first in a division?'],
        listen: 'Listen for "split into equal groups". Answers like 9 mean the student is subtracting.' }
    },
    fb: {
      right: [T('Yes! ~ That\'s it.'), T('You got it!'), T('Well done!')],
      tryAgain: T('Not quite. ~ Have another try.'),
      onePlace: T('Try one step at a time.'),
      reveal: T('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: T('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: T('Here is one way. ~ Take a look.'),
      slip: T('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: T('Check which number comes first.'), packOnes: T('Check the ones.'), packTens: T('Check the tens.'),
      checkH: T('Check the hundreds.'), checkT: T('Check the tens.'), checkO: T('Check the ones.'), zeroTens: T('The tens digit is zero.'), zeroOnes: T('The ones digit is zero.'),
      dialHint: T('Not quite. ~ Make equal groups, ~ then count.'),
      solveHint: T('Not quite. ~ Share or group the counters to help.'),
      'hint_div-as-minus': T('Divide means split into equal groups, ~ not take away.'),
      'hint_share-only': T('Do we know how many groups, ~ or how many in each group?'),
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
      /* 1. challenge: guests in the majlis */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🍪</span><b>12</b> ma\'amoul</div><div><span class="pv-ico">👥</span><b>3</b> guests</div></div>' },
          say: T('Noura has 12 ma\'amoul for 3 guests in the majlis. ~ Each guest gets the same. ~~ How many does each guest get?'), choices: ['3', '4', '9'], after: T('Let\'s share them and see.') }
      ] },

      /* 2. explore: sharing, then grouping, with the counters */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'groups', cfg: { mode: 'share', total: 12, plates: 3 }, example: { plates: [4, 4, 4] },
          say: T('Deal the ma\'amoul onto the 3 plates ~ until the pile is empty.'), goal: function (st) { return st.leftover === 0 && st.equal; },
          goalSay: T('Each guest gets 4. ~ 12 shared by 3 is 4.') },
        { kind: 'tool', tool: 'groups', cfg: { mode: 'group', total: 12, size: 4 }, example: { size: 4, groups: 3 },
          say: T('Sports day! ~ 12 children make teams of 4. ~ Make the teams.'), goal: function (st) { return st.leftover === 0; },
          goalSay: T('3 teams of 4. ~ This time we found how many groups.') }
      ] },

      /* 3. two meanings; predict, then see; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'talk', fig: { html: twoWays('<b>Sharing</b>12 ÷ 3<small>3 plates. How many on each? 4</small>', '<b>Grouping</b>12 ÷ 4<small>Teams of 4. How many teams? 3</small>') },
          say: T('Both were division. ~ Sharing: ~ we know the groups, ~ and find how many in each. ~ Grouping: ~ we know the size, ~ and find how many groups.') },
        { kind: 'choose', predict: true, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">🌴</span><b>15</b> dates</div><div><span class="pv-ico">🛍️</span>bags of <b>5</b></div></div>' }, say: T('15 dates, ~ bags of 5. ~~ How many bags?'),
          choices: ['3', '5', '10'], after: T('Let\'s make the bags.') },
        { kind: 'tool', tool: 'groups', cfg: { mode: 'group', total: 15, size: 5 }, check: function (st) { return st.leftover === 0; }, example: { size: 5, groups: 3 },
          say: T('Make bags of 5 ~ until none are left.'), diag: function () { return S('Keep making bags until the pile is empty.'); }, done: T('3 bags. ~ 15 ÷ 5 = 3.') },
        { kind: 'choose', ev: 'visual', claim: 'share', fig: { html: grp(4, 3, { plates: true, leftover: 1 }) }, say: T('Always, sometimes, or never? ~ We can share things equally ~ with none left over.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 1, hint: T('Look: ~ 13 shared onto 4 plates.'), right: T('Sometimes! ~ 12 shares equally onto 4 plates, ~ but 13 leaves 1 over.'),
          note: 'When we share, sometimes some are [left over|added|doubled].' }
      ] },

      /* 4. notes: sharing and grouping in words and symbols */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">➗</span><b>÷</b><small>قسمة · divide</small></div><div><span class="pv-ico">🍽️</span><b>share</b><small>بالتساوي · equally</small></div><div><span class="pv-ico">🛍️</span><b>groups of</b><small>مجموعات · a size</small></div></div>' },
          say: T('The sign ÷ means divide. ~ We say divided by. ~ 12 ÷ 3 = 4.', 'This sign means divide. ~ We read it as divided by. ~ Twelve divided by three equals four.'), note: '÷ means divide into [equal|different|big] groups.' },
        { kind: 'tool', tool: 'groups', claim: 'share', cfg: { mode: 'share', total: 18, plates: 3, readout: 'live' }, check: function (st) { return st.equal && st.leftover === 0; }, example: { plates: [6, 6, 6] },
          say: T('Share 18 dates equally ~ among 3 children.'), diag: function (st) { return st.equal ? S('There are still dates in the pile.') : S('Some plates have more. ~ Make them the same.'); },
          done: T('6 each. ~ 18 ÷ 3 = 6.'), note: 'Sharing: we know how many groups and find how many in [each group|all|the pile].' },
        { kind: 'tool', tool: 'groups', claim: 'group', cfg: { mode: 'group', total: 18, size: 6, readout: 'live' }, check: function (st) { return st.leftover === 0; }, example: { size: 6, groups: 3 },
          say: T('Now put 18 dates in bags of 6.'), diag: function () { return S('Keep making bags until the pile is empty.'); },
          done: T('3 bags. ~ 18 ÷ 6 = 3.'), note: 'Grouping: we know the size of each group and find how many [groups|in each|left].' },
        { kind: 'choose', claim: 'sentence', say: T('Which sentence shows 18 shared by 3?'), choices: ['18 ÷ 3 = 6', '3 ÷ 18 = 6', '18 − 3 = 15'], ans: 0, big: true,
          hint: T('The whole comes first.'), right: T('Yes! ~ The whole, 18, comes first.'), note: 'In 18 ÷ 3 = 6, the [whole|answer|group size] comes first.' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: decide sharing or grouping and do it; arrays; find the mistake */
      { key: 'guided', groups: ['which', 'array', 'mistake', 'twoways'], bank: [
        { group: 'which', dim: 'concept', claim: 'group', screens: [
          { kind: 'choose', ev: 'guided', say: T('Sports day: ~ 20 children, ~ teams of 5. ~~ What do we know?'), choices: ['The size of each team', 'The number of teams'], ans: 0,
            hint: T('Listen again: ~ teams of 5.'), right: T('Yes! ~ We know the size, ~ so we find how many teams.') },
          { kind: 'tool', ev: 'guided', tool: 'groups', cfg: { mode: 'group', total: 20, choose: true, readout: 'live' }, check: function (st) { return st.size === 5 && st.leftover === 0; }, example: { size: 5, groups: 4 },
            say: T('Make teams of 5.'), diag: function (st) { return st.size !== 5 ? S('Each team needs five. ~ Change the group size.') : S('Keep making teams.'); } },
          { kind: 'dial', ev: 'guided', ans: 4, data: { total: 20, per: 5 }, dial: { places: ['t', 'o'] }, say: T('How many teams? ~ 20 ÷ 5 = ?'), done: T('4 teams. ~ 20 ÷ 5 = 4.') }
        ] },
        { group: 'which', dim: 'concept', claim: 'share', screens: [
          { kind: 'choose', ev: 'guided', say: T('16 dates are shared on 4 plates. ~~ What do we know?'), choices: ['How many on each plate', 'The number of plates'], ans: 1,
            hint: T('Listen again: ~ 4 plates.'), right: T('Yes! ~ We know the groups, ~ so we find how many on each.') },
          { kind: 'tool', ev: 'guided', tool: 'groups', cfg: { mode: 'share', total: 16, plates: 4, readout: 'live' }, check: function (st) { return st.equal && st.leftover === 0; }, example: { plates: [4, 4, 4, 4] },
            say: T('Share the 16 dates.'), diag: function (st) { return st.equal ? S('Keep dealing until the pile is empty.') : S('Some plates have more. ~ Make them the same.'); } },
          { kind: 'dial', ev: 'guided', ans: 4, data: { total: 16, per: 4 }, dial: { places: ['t', 'o'] }, say: T('How many on each plate? ~ 16 ÷ 4 = ?'), done: T('4 on each. ~ 16 ÷ 4 = 4.') }
        ] },
        { group: 'array', dim: 'procedure', claim: 'array-div', screens: [
          { kind: 'dial', ev: 'guided', fig: { html: arr(3, 6) }, ans: 6, data: { total: 18, per: 3 }, dial: { places: ['t', 'o'] }, say: T('18 chairs in 3 equal rows. ~ How many in each row?'), done: T('6 in each row.') },
          { kind: 'choose', ev: 'guided', fig: { html: arr(3, 6) }, say: T('Which sentence matches?'), choices: ['18 − 3 = 15', '18 ÷ 3 = 6', '3 ÷ 18 = 6'], ans: 1, big: true,
            hint: T('18 split into 3 equal rows.'), right: T('Yes! ~ 18 ÷ 3 = 6.') }
        ] },
        { group: 'array', dim: 'procedure', claim: 'array-div', screens: [
          { kind: 'dial', ev: 'guided', fig: { html: arr(4, 5, { mode: 'grid' }) }, ans: 4, data: { total: 20, per: 5 }, dial: { places: ['t', 'o'] }, say: T('20 tiles in rows of 5. ~ How many rows?'), done: T('4 rows of 5.') },
          { kind: 'choose', ev: 'guided', fig: { html: arr(4, 5, { mode: 'grid' }) }, say: T('Which sentence matches?'), choices: ['20 ÷ 5 = 4', '5 ÷ 20 = 4', '20 − 5 = 15'], ans: 0, big: true,
            hint: T('20 in groups of 5.'), right: T('Yes! ~ 20 ÷ 5 = 4.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'sentence', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: words2('20 ÷ 5') }, say: T('Arjun says 20 ÷ 5 = 15. ~ Sofia says it is 4. ~~ Who is right?'), choices: ['Arjun', 'Sofia', 'Neither'], ans: 1, data: { n: 4, wrongN: 15 },
            hint: T('How many groups of 5 make 20?'), right: T('Sofia is right. ~ 4 groups of 5 make 20.') },
          { kind: 'choose', ev: 'guided', say: T('What did Arjun do?'), choices: ['He took away 5', 'He shared into 5 groups', 'He made groups of 5'], ans: 0,
            hint: T('What is 20 − 5?'), right: T('Yes. ~ He took away. ~ Dividing makes equal groups.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'share', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: uneq([5, 5, 4], true) }, say: T('Mateo shared 14 dates on 3 plates. ~ He says each plate has 5. ~~ Is he right?'), choices: ['Yes', 'No: one plate has only 4'], ans: 1,
            hint: T('Count every plate.'), right: T('Right! ~ The plates are not equal.') },
          { kind: 'choose', ev: 'guided', say: T('What can Mateo say?'), choices: ['14 does not share equally onto 3 plates', 'Each plate has 5', 'Each plate has 14'], ans: 0,
            hint: T('Is there a way to make them equal?'), right: T('Yes! ~ 14 shared by 3 is 4 each, ~ with 2 left over.') }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'both-ways', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: words2('18 ÷ 6') }, say: T('Lina reads 18 ÷ 6 as 18 shared onto 6 plates. ~ Omar reads it as 18 in bags of 6. ~~ Who is right?'), choices: ['Both of them', 'Only Lina', 'Only Omar'], ans: 0,
            hint: T('Can a division be sharing and grouping?'), right: T('Both! ~ Sharing and grouping are two ways to read the same division.') },
          { kind: 'dial', ev: 'guided', ans: 3, data: { total: 18, per: 6 }, dial: { places: ['t', 'o'] }, say: T('Read it either way. ~ 18 ÷ 6 = ?'), done: T('3 on each plate, ~ or 3 bags. ~ 18 ÷ 6 = 3 both ways.') }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'both-ways', screens: [
          { kind: 'tool', ev: 'guided', tool: 'groups', cfg: { mode: 'group', total: 20, choose: true, readout: 'live' }, check: function (st) { return st.size === 4 && st.leftover === 0; }, example: { size: 4, groups: 5 },
            say: T('Daniel shared 20 dates onto 4 plates: ~ 5 on each. ~ Show 20 ÷ 4 a second way: ~ make bags of 4.'), diag: function (st) { return st.size !== 4 ? S('Each bag needs four. ~ Change the group size.') : S('Keep making bags.'); } },
          { kind: 'dial', ev: 'guided', ans: 5, data: { total: 20, per: 4 }, dial: { places: ['t', 'o'] }, say: T('How many bags of 4?'), done: T('5 bags. ~ Sharing gave 5 on each plate, ~ grouping gave 5 bags. ~ 20 ÷ 4 = 5.') }
        ] }
      ] },

      /* 6. on my own: five kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['meaning', 'share', 'group', 'sentence', 'array', 'twoways'], bank: [
        meaning(20, 5, 'children', 'team', 'teams', 0), meaning(18, 6, 'dates', 'bag', 'bags', 1), meaningPick('Reem', 12, 3, 'stickers', 'page', 2), meaning(24, 8, 'cushions', 'row', 'rows', 2),
        meaning(15, 5, 'children', 'team', 'teams', 1, true), microMeaning(),
        shareTool(15, 3, 'dates'), shareTool(16, 4, 'ma\'amoul'), shareDial(24, 4, 'dates', 'children'), shareDial(35, 5, 'pencils', 'tables'), shareTool(12, 4, 'dates', true), microShare(),
        groupTool(20, 4, 'dates', 'bag'), groupTool(18, 3, 'children', 'team'), groupDial(30, 6, 'players', 'teams'), groupDial(28, 7, 'cushions', 'rows'), groupTool(12, 3, 'dates', 'bag', true), microGroup(),
        sentence(24, 4, '24 cushions are shared equally by 4 rooms. ~~ Which sentence matches?', 0), sentence(21, 3, '21 books, ~ 3 on each shelf. ~~ How many shelves? ~ Which sentence matches?', 1),
        sentence(15, 3, 'Which sentence matches this picture?', 2, grp(5, 3)), sentence(24, 6, '24 dates on 6 plates, ~ the same on each. ~~ Which sentence matches?', 1, grp(6, 4, { plates: true }), true), microSentence(),
        arrRows(28, 4, 'palm trees'), arrCols(24, 6, 'tiles'), arrRows(30, 5, 'chairs'), arrRows(21, 3, 'cars', true), microArray(),
        flexShare(12, 3, 'dates'), flexGroup(20, 4, 'dates', 'bag'), flexArray(24, 4, 'chairs'), flexShare(15, 5, 'ma\'amoul'), flexSupport(12, 4), microTwoWays()
      ] },

      /* 7. transfer: new settings, new kinds of task (equal jumps on a line; find the whole) */
      { key: 'transfer', ev: 'transfer', groups: ['line', 'whole'], bank: [
        jumps(15, 3, '🤖', 'A robot in a Tokyo museum jumps 3 at a time, ~ from 0 to 15. ~~ How many jumps?'),
        jumps(20, 4, '🐸', 'A frog in a pond in Kenya jumps 4 at a time, ~ from 0 to 20. ~~ How many jumps?'),
        whole(5, 6, 'A coach in Nairobi split the players ~ into 5 teams of 6. ~~ How many players were there?', '<div class="pv-shop"><div><span class="pv-ico">⚽</span><b>5</b> teams</div><div><span class="pv-ico">👟</span><b>6</b> in each</div></div>'),
        whole(4, 7, 'Some dates were shared onto 4 plates in Riyadh. ~ Each plate has 7. ~~ How many dates were there?', '<div class="pv-shop"><div><span class="pv-ico">🍽️</span><b>4</b> plates</div><div><span class="pv-ico">🌴</span><b>7</b> on each</div></div>')
      ] }
    ]
  });
})();
