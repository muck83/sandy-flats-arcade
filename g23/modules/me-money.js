/* Module: Coins and notes (me-money, Grades 2-3, 2.MD.8). Riyals and halalas first (100 halalas = 1 riyal), at the souq,
   the school canteen and with Eid money; then US coins and bills, which the standards and MAP require.
   Tool: C8 coins and notes (g23/money.js): make an amount, make it with the fewest coins, make change (price and paid),
   count a collection (amount entry), and exchange pieces for smaller or bigger money.
   The detective separates: counting every piece as one whatever its value, thinking a bigger coin is worth more (a dime
   is smaller than a nickel), adding the price when making change, mixing riyals and halalas or dollars and cents
   (1 riyal 5 halalas written 1.5; 45¢ written $45), and not starting with the biggest piece when asked for the fewest.
   Every amount is in the smallest unit (halalas or cents) and every answer is computed from the pieces or the numbers. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) {
    if (n >= 1000) return NUM[Math.floor(n / 1000)] + ' thousand' + (n % 1000 ? ' ' + words(n % 1000) : '');
    var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero';
  }
  // the spoken form of a caption: amounts and numbers in words, the souq said "sook"
  function spoken(cap) {
    return cap.replace(/\$(\d+)\.(\d\d)/g, function (m, d, c) { return words(+d) + (+d === 1 ? ' dollar' : ' dollars') + (+c ? ' and ' + words(+c) + (+c === 1 ? ' cent' : ' cents') : ''); })
      .replace(/\$(\d+)/g, function (m, d) { return words(+d) + (+d === 1 ? ' dollar' : ' dollars'); })
      .replace(/(\d+)¢/g, function (m, c) { return words(+c) + (+c === 1 ? ' cent' : ' cents'); })
      .replace(/(\d+)\.(\d+)/g, function (m, a, b) { return words(+a) + ' point ' + b.split('').map(function (d) { return NUM[+d]; }).join(' '); })
      .replace(/(\d+)-(halala|riyal)/g, '$1 $2').replace(/souq/g, 'sook')
      .replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ')
      .replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').trim();
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }

  /* ---------- the money: values and drawn sizes (the same as g23/money.js) ---------- */
  var V = { h5: 5, h10: 10, h25: 25, h50: 50, r1: 100, r2: 200, n1: 100, n5: 500, n10: 1000, n50: 5000, c1: 1, c5: 5, c10: 10, c25: 25, b1: 100, b5: 500, b10: 1000 };
  var SIZE = { h5: 44, h10: 47, h25: 50, h50: 54, r1: 52, r2: 56, c1: 48, c5: 52, c10: 44, c25: 58 };
  var NAME = { c1: 'penny', c5: 'nickel', c10: 'dime', c25: 'quarter', h5: '5-halala coin', h10: '10-halala coin', h25: '25-halala coin', h50: '50-halala coin', r1: '1-riyal coin', r2: '2-riyal coin' };
  var HALALA = { h5: 1, h10: 1, h25: 1, h50: 1 };
  function sum(items) { return items.reduce(function (s, d) { return s + V[d]; }, 0); }
  // what a student who swaps the nickel and dime would count (the bigger coin taken as worth more)
  function swapped(items) { return items.reduce(function (s, d) { return s + (d === 'c5' ? 10 : d === 'c10' ? 5 : V[d]); }, 0); }
  // what a student who reads a halala coin's number as riyals would count (25 halalas taken as 25 riyals)
  function halalasAsRiyals(items) { return items.reduce(function (s, d) { return s + (HALALA[d] ? V[d] * 100 : V[d]); }, 0); }
  // 3 riyals 5 halalas read as 3.5 riyals (3 riyals 50 halalas): halalas treated as tenths
  function asTenths(v) { var M = Math.floor(v / 100), m = v % 100; return m > 0 && m < 10 ? M * 100 + m * 10 : null; }
  function sar(v) { var M = Math.floor(v / 100), m = v % 100, a = []; if (M) a.push(M + (M === 1 ? ' riyal' : ' riyals')); if (m || !M) a.push(m + (m === 1 ? ' halala' : ' halalas')); return a.join(' '); }
  function usd(v) { return v < 100 ? v + '¢' : v % 100 === 0 ? '$' + v / 100 : '$' + Math.floor(v / 100) + '.' + (v % 100 < 10 ? '0' : '') + v % 100; }
  function amt(cur, v) { return cur === 'USD' ? usd(v) : sar(v); }
  function pic(items, opts) { return window.G23Fig && G23Fig.money ? G23Fig.money(items, opts || {}) : ''; }
  function card(items, label, opts) { return '<div style="background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:6px 10px;text-align:center;flex:1 1 150px"><div style="font-weight:900;font-size:19px;color:var(--nav)">' + label + '</div>' + pic(items, opts) + '</div>'; }
  function pair(a, la, b, lb, opts) { return '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">' + card(a, la, opts) + card(b, lb, opts) + '</div>'; }
  function line(t) { return '<p class="pv-words">' + t + '</p>'; }
  // rotate choices so the right one (list[0]) lands at position k; at(j) is where list[j] ended up
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, at: function (j) { return (k + j) % n; } }; }
  function ok(st) { return st && typeof st.total === 'number'; }
  function near(a, b, allow) { return Math.abs(a - b) <= 10 || !!allow && allow.some(function (d) { return Math.abs(a - b) === V[d]; }); } // within 10, or one allowed coin off (SAR tasks without small coins)

  /* ---------- count a collection (count mode: tap each piece, type the amount) ---------- */
  function detectCount(items) {
    var total = sum(items), n = items.length;
    return function (st) {
      if (!st || st.answer == null) return ['count-error'];
      var a = st.answer;
      if (a === n || a === n * 100) return ['counts-pieces'];
      if (swapped(items) !== total && a === swapped(items)) return ['bigger-more'];
      if (halalasAsRiyals(items) !== total && a === halalasAsRiyals(items)) return ['mixes-units'];
      if (asTenths(total) === a) return ['mixes-units'];
      return near(a, total) ? ['slip'] : ['count-error'];
    };
  }
  function countItem(cur, items, cfgx, support) {
    var total = sum(items), cfg = Object.assign({ currency: cur, mode: 'count', start: items }, cfgx || {});
    var it = { group: 'count', dim: 'procedure', claim: 'count', kind: 'tool', tool: 'money', cfg: cfg, data: { value: total },
      check: function (st) { return st.answer === total; }, example: { answer: total }, detect: detectCount(items),
      say: T('How much money is here? ~ Count it, ~ then type the amount.') };
    if (cfg.labels === false) it.say = T('These coins have no numbers. ~ How much money is here?');
    if (support) { it.support = true; it.say = T('Sort it, biggest first. ~ Then count on. ~ How much is here?'); }
    return it;
  }
  /* ---------- make an amount (any way, or with the fewest pieces) ---------- */
  function detectMake(cur, target, allow) {
    return function (st) {
      if (!ok(st)) return ['count-error'];
      if (st.total === target && st.fewest === false) return ['not-fewest'];
      if (st.items && st.items.length && (st.count === target || st.count * 100 === target)) return ['counts-pieces'];
      if (st.items && swapped(st.items) === target && st.total !== target) return ['bigger-more'];
      if (st.items && halalasAsRiyals(st.items) === target && st.total !== target) return ['mixes-units'];
      if (cur === 'SAR' && st.total === asTenths(target)) return ['mixes-units'];
      return st.total && near(st.total, target, allow) ? ['slip'] : ['count-error'];
    };
  }
  function makeItem(cur, allow, target, fewest, support) {
    var it = { group: 'make', dim: 'procedure', claim: fewest ? 'fewest' : 'make', kind: 'tool', tool: 'money', data: { value: target },
      cfg: { currency: cur, allow: allow, target: target, readout: support ? 'live' : 'toggle' },
      check: fewest ? function (st) { return st.total === target && st.fewest; } : function (st) { return st.total === target; },
      example: { total: target }, detect: detectMake(cur, target, allow),
      say: fewest ? T('Make ' + amt(cur, target) + ' ~ with the fewest coins you can.') : T('Make ' + amt(cur, target) + '.') };
    if (fewest) it.diag = function (st) { return st.total === target ? L.fewer : L.notYet; };
    if (support) { it.support = true; it.say = fewest ? T('Start with the biggest coin that fits. ~ Make ' + amt(cur, target) + ' with the fewest coins.') : T('Watch the total as you go. ~ Make ' + amt(cur, target) + '.'); }
    return it;
  }
  /* ---------- make change: price and paid; the change goes in the tray ---------- */
  function detectChange(price, paid, allow) {
    return function (st) {
      if (!ok(st)) return ['count-error'];
      if (st.total === paid + price) return ['adds-for-change'];
      return st.total && near(st.total, paid - price, allow) ? ['slip'] : ['count-error'];
    };
  }
  function changeItem(cur, allow, price, paid, thing, support) {
    var ch = paid - price;
    var it = { group: 'change', dim: 'procedure', claim: 'change', kind: 'tool', tool: 'money', data: { value: ch, price: price, paid: paid },
      cfg: { currency: cur, allow: allow, price: price, paid: paid, readout: support ? 'live' : 'hidden' },
      check: function (st) { return st.total === paid - price; }, example: { total: ch }, detect: detectChange(price, paid, allow),
      diag: function (st) { return st.total > paid - price ? L.tooMuch : L.notYet; },
      say: T(thing + ' costs ' + amt(cur, price) + '. ~ You pay ' + amt(cur, paid) + '. ~~ Put your change in the tray.') };
    if (support) { it.support = true; it.say = T('Count up from ' + amt(cur, price) + ' to ' + amt(cur, paid) + '. ~ Put the change in the tray.'); }
    return it;
  }
  /* ---------- which is worth more (the coins drawn at their real relative sizes) ---------- */
  function worthMore(a, b, k, labels, support) {
    if (V[a] === V[b]) throw new Error('same value');
    var hi = V[a] > V[b] ? a : b, lo = hi === a ? b : a, c = cyc([NAME[hi], NAME[lo]], k);
    var it = { group: 'value', dim: 'concept', claim: 'value', kind: 'choose', choices: c.choices, ans: c.ans, data: { aVal: V[a], bVal: V[b] },
      fig: { html: pair([a], NAME[a], [b], NAME[b], { labels: labels }) },
      say: T('A ' + NAME[a] + ' and a ' + NAME[b] + '. ~~ Which is worth more?'),
      detect: function (i) { return i === c.at(1) ? (SIZE[lo] > SIZE[hi] ? ['bigger-more'] : ['mixes-units']) : ['slip']; } };
    // keep the validator's comparison key in the order the choices show
    it.data = c.at(0) === 0 ? { aVal: V[hi], bVal: V[lo] } : { aVal: V[lo], bVal: V[hi] };
    if (support) { it.support = true; it.fig = { html: pair([a], NAME[a], [b], NAME[b], { labels: true }) }; it.say = T('Read the number on each coin. ~ Which is worth more?'); }
    return it;
  }
  // a few pieces against one piece: counting pieces picks the many
  function manyOrOne(cur, many, one, k) {
    var vm = sum(many), vo = V[one], name1 = 'the ' + NAME[one], nameM = many.length + ' coins';
    if (vm === vo) throw new Error('same value');
    var c = cyc(vm > vo ? [nameM, name1] : [name1, nameM], k);
    var it = { group: 'value', dim: 'concept', claim: 'value', kind: 'choose', choices: c.choices, ans: c.ans,
      fig: { html: pair(many, nameM, [one], name1) },
      say: T('Which is worth more? ~ ' + many.length + ' coins, ~ or one coin?'),
      detect: function (i) { return i === c.at(1) ? (vo > vm ? ['counts-pieces'] : ['bigger-more']) : ['slip']; } };
    it.data = c.at(0) === 0 ? { aVal: Math.max(vm, vo), bVal: Math.min(vm, vo) } : { aVal: Math.min(vm, vo), bVal: Math.max(vm, vo) };
    return it;
  }
  /* ---------- writing amounts ---------- */
  function point(v) { return Math.floor(v / 100) + '.' + (v % 100 < 10 ? '0' : '') + v % 100; }
  function writeSar(v, k, support) {
    var M = Math.floor(v / 100), m = v % 100;
    if (!(m > 0 && m < 10)) throw new Error('pick halalas from 1 to 9');
    var c = cyc([point(v) + ' riyals', M + '.' + m + ' riyals', (M * 100 + m) + ' riyals'], k);
    var it = { group: 'notation', dim: 'concept', claim: 'notation', kind: 'choose', big: true, choices: c.choices, ans: c.ans, data: { value: v },
      say: T('Which shows ' + sar(v) + '?'), detect: function (i) { return i === c.ans ? ['slip'] : ['mixes-units']; } };
    if (support) { it.support = true; it.fig = { html: line('100 halalas = 1 riyal') }; it.say = T('100 halalas make 1 riyal. ~ Which shows ' + sar(v) + '?'); }
    return it;
  }
  function readSar(v, name, k) {
    var M = Math.floor(v / 100), m = v % 100;
    if (!(m >= 10 && m % 10 === 0)) throw new Error('pick halalas in tens');
    var c = cyc([sar(v), sar(M * 100 + m / 10), (M * 100 + m) + ' riyals'], k);
    return { group: 'notation', dim: 'concept', claim: 'notation', kind: 'choose', choices: c.choices, ans: c.ans, data: { value: v },
      fig: { html: line(point(v) + ' riyals') }, say: T(name + ' writes ' + point(v) + ' riyals. ~~ How much is that?'), detect: function (i) { return i === c.ans ? ['slip'] : ['mixes-units']; } };
  }
  function writeUsd(v, k) {
    if (v >= 100) throw new Error('cents only');
    var c = cyc(['$0.' + (v < 10 ? '0' : '') + v, '$' + v, '$' + Math.floor(v / 10) + '.' + v % 10 + '0'], k);
    return { group: 'notation', dim: 'concept', claim: 'notation', kind: 'choose', big: true, choices: c.choices, ans: c.ans, data: { value: v },
      say: T('Which is the same as ' + v + '¢?'), detect: function (i) { return i === c.ans ? ['slip'] : ['mixes-units']; } };
  }
  function readUsd(v, k) {
    var D = Math.floor(v / 100), m = v % 100;
    if (!(m > 0 && m < 10)) throw new Error('pick cents from 1 to 9');
    var c = cyc([D + ' dollar' + (D === 1 ? '' : 's') + ' ' + m + ' cents', D + ' dollar' + (D === 1 ? '' : 's') + ' ' + m * 10 + ' cents', v + ' dollars'], k);
    return { group: 'notation', dim: 'concept', claim: 'notation', kind: 'choose', choices: c.choices, ans: c.ans, data: { value: v },
      fig: { html: line(usd(v)) }, say: T('What does ' + usd(v) + ' mean?'), detect: function (i) { return i === c.ans ? ['slip'] : ['mixes-units']; } };
  }
  /* ---------- transfer: enough money? and money stories ---------- */
  function enough(items, price, who, place, thing, k) {
    var have = sum(items), cur = items.some(function (d) { return d.charAt(0) === 'c' || d.charAt(0) === 'b'; }) ? 'USD' : 'SAR', yes = have >= price;
    var c = cyc(yes ? ['Yes, enough', 'No, not enough'] : ['No, not enough', 'Yes, enough'], k);
    return { group: 'enough', claim: 'apply', kind: 'choose', choices: c.choices, ans: c.ans, data: { value: have, price: price },
      fig: { html: pic(items) + line(thing + ': ' + amt(cur, price)) },
      say: T(who + ' is ' + place + '. ~ ' + thing + ' costs ' + amt(cur, price) + '. ~~ Are these coins enough?'),
      detect: function (i) { return i === c.ans ? ['slip'] : !yes && price % 100 === 0 && items.length * 100 >= price ? ['counts-pieces'] : ['count-error']; } };
  }
  function story(list, say, fig) {
    var ans = list[1] === '+' ? list[0] + list[2] : list[0] - list[2], other = list[1] === '+' ? Math.abs(list[0] - list[2]) : list[0] + list[2];
    return { group: 'story', claim: 'apply', kind: 'dial', ans: ans, data: { calc: list }, dial: { places: ['t', 'o'] }, fig: fig ? { html: fig } : null, say: T(say),
      detect: function (v) { if (list[1] === '-' && v === other) return ['adds-for-change']; return Math.abs(v - ans) === 1 || Math.abs(v - ans) === 10 ? ['slip'] : ['count-error']; } };
  }

  // lines used inside feedback functions (made at load so the narration script voices them)
  var L = { fewer: T('That makes it! ~ Can you use fewer coins? ~ Try a bigger coin.'), notYet: T('Not yet. ~ Check the total.'), tooMuch: T('That is too much change. ~ Count up from the price.'), swap: T('Tap a 10-halala coin, ~ then trade 10 of them for 1 riyal.') };

  /* ---------- more than one way (the Flexible dimension): the same amount made with different coins ---------- */
  function flat(x) { delete x.group; delete x.dim; delete x.claim; delete x.support; return x; } // a screen inside a twoways item takes the item's group, dim and claim
  function names(cur, allow) { return allow.map(function (d) { return NAME[d] + 's'; }).join(', ').replace(/, ([^,]*)$/, ' and $1'); }
  // two screens, both scored: make the amount one way, then again with a different set of coins
  function flexMake(cur, target, allowA, allowB) {
    var a = flat(makeItem(cur, allowA, target, false)), b = flat(makeItem(cur, allowB, target, false));
    b.say = T('Now make the same ' + amt(cur, target) + ' a second way. ~ This time use ' + names(cur, allowB) + '.');
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [a, b] };
  }
  // count a collection, then make the same amount with other coins
  function flexCount(cur, items, allowB, cfgx) {
    var total = sum(items), b = flat(makeItem(cur, allowB, total, false));
    b.say = T('Now make the same ' + amt(cur, total) + ' a second way, ~ with ' + names(cur, allowB) + '.');
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [flat(countItem(cur, items, cfgx)), b] };
  }
  function flexSupport() {
    var it = makeItem('USD', ['c10', 'c5'], 25, false, true); it.group = 'twoways'; it.dim = 'flexible'; it.claim = 'flexible';
    it.say = T('A quarter is 25¢. ~ Make 25¢ another way, ~ with dimes and nickels. ~ Watch the total as you go.'); return it;
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: pair(['h50', 'h50'], '2 coins', ['h25', 'h25', 'h25', 'h25'], '4 coins') }, say: T('Two ways to make 1 riyal. ~ Two 50-halala coins, ~ or four 25-halala coins. ~ Different coins, ~ the same amount: ~ 100 halalas.') },
      Object.assign(makeItem('SAR', ['h25', 'h10', 'h5'], 50, false, true), { group: null, say: T('Make 50 halalas ~ without a 50-halala coin.'), done: T('50 halalas, ~ made a different way.') })
    ] };
  }

  G23.module({
    id: 'me-money', title: 'Coins and bills', grade: '2', strand: 'Measurement', icon: '🪙', retainGroups: ['count', 'make', 'change'],
    claims: {
      'value': 'Knows what each coin is worth, whatever its size',
      'count': 'Counts a mix of coins and notes by value, biggest first, counting on',
      'make': 'Makes an amount with riyals and halalas or dollars and cents',
      'fewest': 'Makes an amount with the fewest coins by starting with the biggest',
      'change': 'Makes change by counting up from the price to the amount paid',
      'notation': 'Writes amounts correctly (1 riyal 5 halalas is 1.05 riyals; 45¢ is $0.45)',
      'apply': 'Uses money in new problems: enough money, and money stories',
      'flexible': 'Makes the same amount more than one way, with different coins and notes'
    },
    misconceptions: {
      'counts-pieces': { label: 'Counts each coin or note as one, whatever it is worth (7 pieces → 7)', foundational: true, warmup: 'mo-value' },
      'bigger-more': { label: 'Thinks a bigger coin is worth more (a nickel more than a dime)', foundational: true, warmup: 'mo-size' },
      'adds-for-change': { label: 'Adds the price to the amount paid when making change', warmup: 'mo-change' },
      'mixes-units': { label: 'Mixes riyals and halalas, or dollars and cents (1 riyal 5 halalas written 1.5; 45¢ as $45)', warmup: 'mo-notation' },
      'not-fewest': { label: 'Makes the amount, but not with the fewest coins (does not start with the biggest)', warmup: 'mo-value' },
      'count-error': { label: 'Counting errors, no clear pattern yet' }
    },
    probes: {
      'counts-pieces': { confirm: [0],
        screen: { kind: 'choose', fig: { html: pair(['n5'], 'Faisal', ['r1', 'r1', 'r1'], 'Lina') }, say: T('Quick question. ~ Faisal has one note. ~ Lina has 3 coins. ~ Who has more money?'), choices: ['Lina: she has more pieces', 'Faisal', 'They have the same'], ans: 1 } },
      'bigger-more': { confirm: [0], alt: { 2: 'counts-pieces' },
        screen: { kind: 'choose', fig: { html: pair(['c10'], 'dime', ['c5'], 'nickel', { labels: false }) }, say: T('Quick question. ~ A dime is 10¢. ~ A nickel is 5¢. ~ Which is worth more?'), choices: ['The nickel: it is bigger', 'The dime', 'They are the same: one coin each'], ans: 1 } },
      'adds-for-change': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ A juice costs 3 riyals. ~ You pay with a 5-riyal note. ~ Is your change more or less than 5 riyals?'), choices: ['More than 5 riyals', 'Less than 5 riyals'], ans: 1 } },
      'mixes-units': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ How many halalas make 1 riyal?'), choices: ['10', '100', '1'], ans: 1 } }
    },
    warmups: {
      'mo-value': { title: 'More coins, more money?', skill: 'me-money',
        demo: { tool: 'money', cfg: { currency: 'SAR', allow: ['n5', 'r1', 'h50', 'h25', 'h10'], start: ['h10', 'h10', 'h10', 'h10', 'h10', 'h10'], total: 'toggle', exchange: true } },
        launch: 'Show six 10-halala coins and one 5-riyal note. Ask: "Noura has 6 coins, Faisal has 1 note. Who can buy more at the souq?" Thumbs for Noura or Faisal.',
        steps: ['Take votes before counting.', 'Count the coins by tens: 10, 20 … 60 halalas. Then show that 5 riyals is 500 halalas.', 'Make 1 riyal two ways (one coin; four 25-halala coins). Ask which way uses the fewest coins.'],
        talk: ['Why is one note worth more than six coins here?', 'When does more coins mean more money? When does it not?'],
        listen: 'Listen for "it depends what each one is worth". Students who say Noura are counting pieces, not value.' },
      'mo-size': { title: 'Is the bigger coin worth more?', skill: 'me-money',
        demo: { tool: 'money', cfg: { currency: 'USD', allow: ['c25', 'c10', 'c5', 'c1'], start: ['c10', 'c5', 'c1'], labels: false, total: 'toggle' } },
        launch: 'Show a dime, a nickel and a penny with no numbers. Ask: "Line them up from most to least money." Let pairs decide.',
        steps: ['Turn on the numbers (labels) and check: dime 10¢, nickel 5¢, penny 1¢.', 'Point out that the dime is the smallest coin but worth the most of the three.', 'Do the same with riyal coins: the 50-halala coin is bigger than the 1-riyal coin, but the riyal is worth more.'],
        talk: ['How can you tell what a coin is worth if not by its size?', 'Why might a small coin be worth more?'],
        listen: 'Listen for "you have to know the coin, or read it". Students who pick the nickel are judging by size.' },
      'mo-change': { title: 'Count up for change', skill: 'me-money',
        demo: { tool: 'money', cfg: { currency: 'SAR', allow: ['n5', 'r1', 'h50', 'h25'], price: 350, paid: 1000, total: 'toggle' } },
        launch: 'Say: "At the canteen a sandwich costs 3 riyals 50 halalas. Omar pays with a 10-riyal note. Reem says the change is 13 riyals 50 halalas. Is she right?"',
        steps: ['Ask: can the change be more than what Omar paid? (No.)', 'Count up from the price: 3.50 → 4 riyals (50 halalas), → 5 riyals (1 riyal), → 10 riyals (5 riyals).', 'Add the change pieces: 6 riyals 50 halalas. Check: 3.50 + 6.50 = 10.'],
        talk: ['Why is change always less than the money you paid?', 'How do shopkeepers count change?'],
        listen: 'Listen for "count up from the price". Answers bigger than the amount paid mean the student added the price.' },
      'mo-notation': { title: 'Where do the halalas go?', skill: 'me-money',
        demo: { tool: 'money', cfg: { currency: 'SAR', allow: ['r1', 'h50', 'h25', 'h10', 'h5'], target: 105, total: 'show' } },
        launch: 'Write "1.5 riyals" and "1.05 riyals". Ask: "Which one is 1 riyal and 5 halalas?"',
        steps: ['Build 1 riyal 5 halalas with the coins. Then build 1 riyal 50 halalas.', 'Remind: 100 halalas make 1 riyal, so halalas take two places after the point, like cents.', 'Do the same with US money: 45¢ is $0.45, not $45.'],
        talk: ['Why does 5 halalas need a zero in front of it?', 'What would $45 buy compared with 45¢?'],
        listen: 'Listen for "two places for the halalas". Students who write 1.5 think halalas are tenths.' }
    },
    fb: {
      right: [T('Yes! ~ That\'s it.'), T('You got it!'), T('Well done!')],
      tryAgain: T('Not quite. ~ Have another try.'), onePlace: T('Try one step at a time.'),
      reveal: T('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: T('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: T('Here is one way. ~ Take a look.'),
      slip: T('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: T('Check the digits.'), packOnes: T('Check the ones.'), packTens: T('Check the tens.'), checkH: T('Check the hundreds.'), checkT: T('Check the tens.'), checkO: T('Check the ones.'), zeroTens: T('The tens digit is zero.'), zeroOnes: T('The ones digit is zero.'),
      dialHint: T('Not quite. ~ Read the story again.'),
      solveHint: T('Not quite. ~ Try counting on.'),
      'hint_adds-for-change': T('Change is what you get back. ~ It is less than what you paid.'),
      switchAsk: T('Yes! ~ Now show it a different way.'), switchAskTool: T('Yes! ~ Now show it with a tool.'), switchDifferent: T('Try a different tool.'), switchLand: T('Use the tool to reach the answer, ~ then check.'), switchDone: T('Two different ways!'),
      howAsk: T('You did it without a tool! ~ How did you work it out?'), howThanks: T('Thank you for telling me how you did it.'),
      sameWay: T('You already found that way.'), anotherWay: T('Another way! ~ Keep going.'),
      noteTry: T('Try another word.'), notesDone: T('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: T('Thank you! ~ That helps me understand your thinking.'),
      finished: T('You did it! ~ Look at everything you can do.'),
      timeUp: T('Time is up for today! ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: T('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: pair(['h50', 'h25', 'h25', 'h10', 'h10', 'h5'], 'Faisal', ['n5'], 'Noura') },
          say: T('At the souq, ~ Faisal has 6 coins. ~ Noura has 1 note. ~~ Who has more money?'), choices: ['Faisal', 'Noura', 'The same'], after: T('Let\'s count and see.') },
        { kind: 'talk', fig: { html: pair(['h50', 'h25', 'h25', 'h10', 'h10', 'h5'], sar(125), ['n5'], sar(500)) },
          say: T('Faisal\'s coins make ' + sar(125) + '. ~ Noura\'s note is 5 riyals. ~ Noura has more! ~ Count what money is worth, ~ not how many pieces.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'money', cfg: { currency: 'SAR', allow: ['n5', 'r2', 'r1', 'h50', 'h25'], total: 'show', exchange: true },
          say: T('Make 10 riyals ~ any way you like. ~ Watch the total.'), goal: function (st) { return st.total === 1000; }, example: { total: 1000 },
          goalSay: T('10 riyals! ~ There are lots of ways to make it.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'talk', fig: { html: '<div class="pv-shop"><div><b>100</b> halalas <small>هللة</small></div><div><b>=</b></div><div><b>1</b> riyal <small>ريال</small></div></div>' },
          say: T('In Saudi Arabia, ~ we pay with riyals and halalas. ~ 100 halalas make 1 riyal.') },
        { kind: 'choose', predict: true, fig: { html: pic(['r1']) }, say: T('How many 25-halala coins ~ make 1 riyal?'), choices: ['2', '4', '25'], after: T('Let\'s swap and see.') },
        { kind: 'tool', tool: 'money', cfg: { currency: 'SAR', allow: ['r1', 'h25'], start: ['r1'], total: 'show', exchange: true },
          say: T('Tap the riyal coin. ~ Change it for 25-halala coins.'), goal: function (st) { return (st.counts.h25 || 0) === 4; }, example: { items: ['h25', 'h25', 'h25', 'h25'], exchanges: 1 },
          goalSay: T('4 coins: ~ 25, 50, 75, 100 halalas. ~ The same money as 1 riyal.') },
        { kind: 'choose', ev: 'visual', claim: 'value', say: T('Always, sometimes, or never? ~ More coins means more money.'), choices: ['Always', 'Sometimes', 'Never'], ans: 1,
          hint: T('Think of 4 coins of 25 halalas, ~ and 1 riyal.'), right: T('Sometimes! ~ It depends what each coin is worth.'), note: 'More coins [does not always mean|always means|never means] more money.' },
        { kind: 'talk', fig: { html: pic(['b1', 'c25', 'c10', 'c5', 'c1']) }, say: T('In the United States, ~ people use dollars and cents. ~ 100 cents make 1 dollar.') }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        Object.assign(countItem('SAR', ['n5', 'r1', 'h50', 'h25', 'h25'], { readout: 'hidden' }), { group: null, say: T('Count biggest first: ~ 5 riyals, ~ 6 riyals, ~ then the halalas. ~ How much?'), done: T('7 riyals! ~ The halalas made 1 more riyal.'), note: 'Count money by [what each piece is worth|how many pieces|how big each coin is].' }),
        { kind: 'tool', tool: 'money', claim: 'value', cfg: { currency: 'SAR', allow: ['h10', 'r1'], start: { h10: 10 }, total: 'show', exchange: true }, data: { value: 100 },
          check: function (st) { return (st.counts.r1 || 0) === 1 && st.total === 100; }, example: { items: ['r1'], exchanges: 1 },
          diag: function () { return L.swap; }, say: T('Here are ten 10-halala coins. ~ Tap one, ~ then trade them all for 1 riyal.'), done: T('Ten 10-halala coins make 1 riyal.'), note: '100 halalas make [1 riyal|10 riyals|1 halala].' },
        { kind: 'choose', claim: 'value', fig: { html: pair(['c10'], 'dime: 10¢', ['c5'], 'nickel: 5¢', { labels: false }) }, say: T('The dime is smaller. ~ Which is worth more?'), choices: ['The dime', 'The nickel'], ans: 0, data: { aVal: 10, bVal: 5 },
          hint: T('Read what each coin is worth.'), right: T('Yes! ~ The dime is small, ~ but it is worth more.'), note: 'A bigger coin is [not always|always|never] worth more.' },
        Object.assign(changeItem('SAR', ['n5', 'r1', 'h50'], 350, 1000, 'A sandwich', true), { group: null, say: T('A sandwich costs ' + sar(350) + '. ~ You pay 10 riyals. ~ Count up from the price.'), done: T('Your change is ' + sar(650) + '.'), note: 'To find change, count up from the [price|amount paid|biggest coin].' }),
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['count', 'change', 'mistake'], bank: [
        Object.assign(countItem('SAR', ['n10', 'r2', 'r1', 'h50', 'h25', 'h25'], { readout: 'toggle' }), { ev: 'guided', say: T('Sort the money, ~ then count on from the biggest. ~ How much?') }),
        Object.assign(countItem('USD', ['c25', 'c25', 'c10', 'c5', 'c1', 'c1'], { readout: 'toggle', notation: 'cents' }), { ev: 'guided', say: T('Start with the quarters, ~ then count on. ~ How many cents?') }),
        { group: 'change', dim: 'procedure', claim: 'change', screens: [
          { kind: 'choose', ev: 'guided', say: T('Eid money! ~ Omar buys a toy for 6 riyals. ~ He pays with a 10-riyal note. ~~ What should he do first?'),
            choices: ['Count up from 6 riyals to 10', 'Add 6 and 10', 'Count all his coins'], ans: 0, hint: T('Change is what he gets back.'), right: T('Yes! ~ Start at the price ~ and count up.') },
          Object.assign(changeItem('SAR', ['n5', 'r2', 'r1'], 600, 1000, 'The toy', false), { ev: 'guided', cfg: { currency: 'SAR', allow: ['n5', 'r2', 'r1'], price: 600, paid: 1000, readout: 'toggle' }, say: T('Count up from 6 to 10. ~ Put Omar\'s change in the tray.') })
        ] },
        { group: 'change', dim: 'procedure', claim: 'change', screens: [
          { kind: 'choose', ev: 'guided', say: T('A notebook costs 65¢. ~ Sofia pays $1. ~~ Is her change more or less than $1?'), choices: ['Less than $1', 'More than $1'], ans: 0, hint: T('She gets some money back, ~ not more.'), right: T('Less! ~ Change is part of what she paid.') },
          Object.assign(changeItem('USD', ['c25', 'c10', 'c5'], 65, 100, 'The notebook', false), { ev: 'guided', cfg: { currency: 'USD', allow: ['c25', 'c10', 'c5'], price: 65, paid: 100, readout: 'toggle' }, say: T('Count up from 65¢ to $1. ~ Put Sofia\'s change in the tray.') })
        ] },
        { group: 'mistake', dim: 'concept', claim: 'count', kind: 'choose', ev: 'guided', fig: { html: pic(['r2', 'r1', 'h50', 'h50', 'h25']) },
          say: T('Yousef counted: ~ 1, 2, 3, 4, 5. ~ He says 5 riyals. ~~ Is he right?'), choices: ['Yes, 5 riyals', 'No: it is ' + sar(sum(['r2', 'r1', 'h50', 'h50', 'h25'])), 'No: it is 5 halalas'], ans: 1,
          data: { n: sum(['r2', 'r1', 'h50', 'h50', 'h25']), wrongN: 500 }, hint: T('Did he count what each coin is worth?'), right: T('Right! ~ Yousef counted the coins, ~ not what they are worth.') },
        { group: 'mistake', dim: 'concept', claim: 'notation', kind: 'choose', ev: 'guided', fig: { html: pic(['r1', 'h5']) + line('Reem wrote: 1.5 riyals') },
          say: T('Reem has 1 riyal and 5 halalas. ~ She wrote 1.5 riyals. ~~ Is she right?'), choices: ['Yes', 'No: it is ' + point(105) + ' riyals', 'No: it is 15 riyals'], ans: 1,
          data: { n: 105, wrongN: 150 }, hint: T('How many halalas make 1 riyal?'), right: T('Right! ~ 1.5 riyals is 1 riyal 50 halalas. ~ 5 halalas is ' + point(105) + '.') }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['count', 'make', 'change', 'value', 'notation', 'twoways'], bank: [
        countItem('SAR', ['n10', 'h50', 'r1', 'h25', 'n5', 'h25', 'h10']), countItem('SAR', ['r2', 'h10', 'r1', 'h50', 'h25', 'h50', 'h10']),
        countItem('USD', ['c25', 'c10', 'c1', 'c10', 'c5', 'c1'], { notation: 'cents' }), countItem('USD', ['c10', 'c10', 'c5', 'c10', 'c1', 'c1'], { notation: 'cents', labels: false }),
        countItem('USD', ['b1', 'c25', 'c10', 'c25', 'c5', 'c5']),
        countItem('SAR', ['h50', 'r1', 'n5', 'r1'], null, true),
        { group: 'count', dim: 'concept', support: true, micro: true, microFor: ['counts-pieces'], screens: [
          { kind: 'talk', fig: { html: pair(['h10', 'h10', 'h10', 'h10', 'h10'], '5 coins', ['r1'], '1 coin') }, say: T('5 coins ~ or 1 coin? ~ Five 10-halala coins make 50 halalas. ~ The 1-riyal coin is 100 halalas. ~ Count the value, ~ not the pieces.') },
          Object.assign(countItem('SAR', ['n5', 'r2', 'h50', 'h10', 'h10']), { group: null, say: T('Count on from the biggest: ~ 5 riyals, ~ 7 riyals, ~ then the halalas.'), done: T('7 riyals 70 halalas. ~ You counted the value of each piece.') })
        ] },
        makeItem('SAR', ['n5', 'r2', 'r1', 'h50', 'h25'], 750, false), makeItem('SAR', ['r2', 'r1', 'h50', 'h25', 'h10'], 375, true),
        makeItem('USD', ['c25', 'c10', 'c5', 'c1'], 41, true), makeItem('USD', ['c25', 'c10', 'c5', 'c1'], 68, false),
        makeItem('USD', ['c25', 'c10', 'c5'], 30, false, true),
        { group: 'make', dim: 'concept', support: true, micro: true, microFor: ['not-fewest'], screens: [
          { kind: 'talk', fig: { html: pair(['h10', 'h10', 'h10', 'h10', 'h10', 'h10'], '6 coins', ['h50', 'h10'], '2 coins') }, say: T('Both make 60 halalas. ~ For the fewest coins, ~ start with the biggest coin that fits, ~ then the next biggest.') },
          makeItem('SAR', ['h50', 'h25', 'h10', 'h5'], 85, true, true)
        ] },
        changeItem('SAR', ['n5', 'n1', 'r1', 'h50', 'h25', 'h10'], 350, 1000, 'Dates at the souq'), changeItem('SAR', ['n5', 'r2', 'r1', 'h50', 'h25'], 1250, 2000, 'A book'),
        changeItem('USD', ['c25', 'c10', 'c5', 'c1'], 65, 100, 'A pencil'), changeItem('USD', ['b1', 'c25', 'c10', 'c5'], 340, 500, 'A ball'),
        changeItem('SAR', ['r2', 'r1', 'h50'], 300, 500, 'A juice', true),
        { group: 'change', dim: 'concept', support: true, micro: true, microFor: ['adds-for-change'], screens: [
          { kind: 'talk', fig: { html: line('7.50 → 8 → 10') }, say: T('Change is the money you get back, ~ so it is less than you paid. ~ Price 7 riyals 50, ~ paid 10 riyals. ~ Count up: ~ 50 halalas to 8 riyals, ~ 2 riyals to 10.') },
          Object.assign(changeItem('SAR', ['r2', 'r1', 'h50'], 750, 1000, 'A kite', true), { group: null, say: T('Now you. ~ Count up from ' + sar(750) + ' to 10 riyals. ~ Put the change in the tray.'), done: T(sar(250) + '. ~ Less than you paid, ~ as change should be.') })
        ] },
        worthMore('c10', 'c5', 1, false), worthMore('c1', 'c10', 0, false), worthMore('h50', 'r1', 1, true), manyOrOne('USD', ['c5', 'c5', 'c5', 'c5'], 'c25', 0), manyOrOne('SAR', ['h10', 'h10', 'h10', 'h10', 'h10', 'h10'], 'r1', 1),
        worthMore('c5', 'c10', 0, false, true),
        { group: 'value', dim: 'concept', support: true, micro: true, microFor: ['bigger-more'], screens: [
          { kind: 'talk', fig: { html: pair(['c10'], 'dime: 10¢', ['c5'], 'nickel: 5¢') }, say: T('The dime is small, ~ but it is worth 10¢. ~ The nickel is bigger, ~ but it is worth 5¢. ~ Size does not tell us the value.') },
          { kind: 'talk', fig: { html: pair(['h50'], '50 halalas', ['r1'], '1 riyal = 100 halalas') }, say: T('The 50-halala coin is bigger, ~ but the 1-riyal coin is worth more. ~ Read the coin, ~ or learn each one.') }
        ] },
        writeSar(105, 1), readSar(250, 'Lina', 0), writeUsd(45, 2), readUsd(108, 1), writeSar(305, 0, true),
        { group: 'notation', dim: 'concept', support: true, micro: true, microFor: ['mixes-units'], screens: [
          { kind: 'talk', fig: { html: '<div class="pv-shop"><div><small>riyals</small><b>1</b></div><div><b>.</b></div><div><small>halalas</small><b>05</b></div></div>' }, say: T('100 halalas make 1 riyal, ~ so halalas use two places after the point. ~ 1 riyal 5 halalas is 1.05. ~ 1.5 would be 1 riyal 50 halalas.') },
          { kind: 'talk', fig: { html: line('45¢ = $0.45') }, say: T('Dollars and cents work the same way. ~ 45¢ is $0.45, ~ not $45.') }
        ] },
        flexMake('SAR', 150, ['r1', 'h50', 'h25'], ['h50', 'h25', 'h10']), flexMake('USD', 50, ['c25', 'c10', 'c5'], ['c10', 'c5', 'c1']),
        flexCount('USD', ['c25', 'c25', 'c10', 'c5'], ['c10', 'c5'], { notation: 'cents' }), flexCount('SAR', ['r2', 'r1', 'h50'], ['r1', 'h50', 'h25']),
        flexSupport(), microTwoWays()
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['enough', 'story'], bank: [
        enough(['h25', 'h10', 'h10', 'h10', 'h5', 'h5', 'h5', 'h10', 'h10'], 100, 'Amara', 'at the school canteen', 'A juice', 1),
        enough(['c25', 'c25', 'c10', 'c10', 'c5'], 80, 'Daniel', 'at a market in New York', 'A toy boat', 0),
        story([35, '+', 48], 'In Boston, ~ Sofia buys a pencil for 35¢ ~ and an eraser for 48¢. ~~ How many cents is that?', '<div class="pv-shop"><div><span class="pv-ico">✏️</span><b>35¢</b></div><div><span class="pv-ico">🧽</span><b>48¢</b></div></div>'),
        story([100, '-', 45], 'In Chicago, ~ Mateo pays $1 for an apple. ~ It costs 45¢. ~~ How many cents of change?', '<div class="pv-shop"><div><span class="pv-ico">🍎</span><b>45¢</b></div><div><span class="pv-ico">💵</span><b>$1</b> paid</div></div>')
      ] }
    ]
  });
})();
