/* Module: Earning, spending and saving (me-financial, Grades 2-3 extension; financial literacy, not Common Core).
   After me-money. Saving towards a goal in a savings jar, spending at the school canteen and the school fair, Eid money,
   needs and wants, simple budgets in riyals, deposits and withdrawals, and borrowing from family (paid back; no interest,
   following CONTEXT-AISR.md). Tool: C8 coins and notes (g23/money.js) for the savings jar and the money left over.
   The detective separates: confusing needs with wants, thinking "spend first, save what is left" works out the same as
   saving first, planning to spend more than you have, thinking borrowed money need not be paid back, and thinking a bank
   keeps the exact coins you put in. Every answer is computed from the item's numbers and re-derived by validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  function spoken(cap) {
    return cap.replace(/\$(\d+)/g, function (m, d) { return words(+d) + (+d === 1 ? ' dollar' : ' dollars'); }).replace(/souq/g, 'sook')
      .replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ').replace(/×/g, ' times ').replace(/\d+/g, function (n) { return words(+n); })
      .replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').trim();
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  function R(n) { return n + (n === 1 ? ' riyal' : ' riyals'); }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, at: function (j) { return (k + j) % n; } }; }
  function calc(list) { var acc = list[0]; for (var i = 1; i < list.length; i += 2) { var op = list[i], b = list[i + 1]; acc = op === '+' ? acc + b : op === '-' ? acc - b : op === '×' ? acc * b : op === '÷' ? acc / b : NaN; } return acc; }
  function q(total, per) { if (total % per) throw new Error(total + ' is not a whole number of ' + per + 's'); return total / per; }
  function ok(st) { return st && typeof st.total === 'number'; }
  function tile(icon, top, bottom) { return '<div><span class="pv-ico">' + icon + '</span><b style="font-size:24px">' + top + '</b>' + (bottom ? '<small>' + bottom + '</small>' : '') + '</div>'; }
  function shop(list) { return '<div class="pv-shop">' + list.join('') + '</div>'; }
  function line(t) { return '<p class="pv-words">' + t + '</p>'; }
  // a savings table: one row per plan, one column per week
  function jars(rows, weeks) {
    var h = '<table style="border-collapse:collapse;margin:0 auto;font-size:19px;background:var(--paper);border:2px solid var(--line);border-radius:12px"><tr><th style="padding:6px 10px;text-align:left">Week</th>';
    for (var w = 1; w <= weeks; w++) h += '<th style="padding:6px 10px">' + w + '</th>';
    h += '</tr>';
    rows.forEach(function (r) { h += '<tr><th style="padding:6px 10px;text-align:left">🫙 ' + r[0] + '</th>'; for (var w = 1; w <= weeks; w++) h += '<td style="padding:6px 10px;text-align:center;font-weight:800">' + r[1] * w + '</td>'; h += '</tr>'; });
    return h + '</table>';
  }

  /* ---------- needs and wants ---------- */
  var NEED = { water: ['💧', 'water'], bread: ['🍞', 'bread'], shoes: ['👟', 'school shoes'], medicine: ['💊', 'medicine'], notebook: ['📓', 'a school notebook'] };
  var WANT = { toy: ['🧸', 'a new toy'], sweets: ['🍬', 'sweets'], game: ['🎮', 'a video game'], stickers: ['⭐', 'stickers'], ball: ['⚽', 'a second football'] };
  var ICON = {}; [NEED, WANT].forEach(function (D) { Object.keys(D).forEach(function (k) { ICON[D[k][1]] = D[k][0]; }); });
  function needOrWant(need, wantA, wantB, k, support) {
    var c = cyc([NEED[need][1], WANT[wantA][1], WANT[wantB][1]], k);
    var it = { group: 'needs', dim: 'concept', claim: 'needs', kind: 'choose', choices: c.choices, ans: c.ans,
      fig: { html: shop(c.choices.map(function (x) { return tile(ICON[x], '', x); })) },
      say: T('Which one is a need?'), detect: function (i) { return i === c.ans ? ['slip'] : ['needs-wants']; } };
    if (support) { it.support = true; it.say = T('A need is something we must have to live and learn. ~ Which one is a need?'); }
    return it;
  }
  function needFirst(name, money, need, needCost, want, wantCost, k) {
    if (needCost + wantCost <= money) throw new Error('should not afford both');
    var c = cyc([NEED[need][1], WANT[want][1]], k);
    return { group: 'needs', dim: 'concept', claim: 'needs', kind: 'choose', choices: c.choices, ans: c.ans,
      fig: { html: shop([tile(NEED[need][0], R(needCost), NEED[need][1]), tile(WANT[want][0], R(wantCost), WANT[want][1])]) },
      say: T(name + ' has ' + R(money) + '. ~ That is not enough for both. ~~ Which should come first?'), detect: function (i) { return i === c.ans ? ['slip'] : ['needs-wants']; } };
  }
  /* ---------- saving towards a goal ---------- */
  function saveWeeks(goal, per, name, thing, icon, support) {
    var n = q(goal, per);
    var it = { group: 'save', dim: 'procedure', claim: 'save', kind: 'dial', ans: n, data: { total: goal, per: per }, dial: { places: ['t', 'o'] },
      fig: { html: shop([tile(icon, R(goal), thing), tile('🫙', R(per), 'saved each week')]) },
      say: T(name + ' saves ' + R(per) + ' each week ~ for ' + thing + '. ~~ How many weeks until ' + (name === 'You' ? 'you have' : 'there is') + ' enough?'),
      detect: function (v) { return v === goal - per || v === goal || v === goal + per ? ['count-error'] : Math.abs(v - n) === 1 ? ['slip'] : ['count-error']; } };
    if (support) { var steps = []; for (var s = per; s <= goal; s += per) steps.push(s); it.support = true; it.fig = { html: line(steps.join(', ')) }; it.say = T('Count in ' + per + 's to ' + goal + ', ~ one step for each week. ~ How many weeks?', 'Count in ' + words(per) + 's to ' + words(goal) + ', ~ one step for each week. ~ How many weeks?'); }
    return it;
  }
  function jarTool(per, weeks, name, support) {
    var total = per * weeks * 100;
    var it = { group: 'save', dim: 'procedure', claim: 'save', kind: 'tool', tool: 'money', data: { value: total },
      cfg: { currency: 'SAR', allow: ['n10', 'n5', 'r1'], target: total, readout: support ? 'live' : 'toggle', goal: 'Fill the savings jar.' },
      check: function (st) { return st.total === total; }, example: { total: total },
      detect: function (st) { return ok(st) && st.total && Math.abs(st.total - total) <= 100 ? ['slip'] : ['count-error']; },
      say: T(name + ' puts ' + R(per) + ' in a savings jar each week. ~~ Show the jar after ' + weeks + ' weeks.') };
    if (support) { it.support = true; it.say = T('Add ' + R(per) + ' for each week. ~ Show the jar after ' + weeks + ' weeks.'); }
    return it;
  }
  /* ---------- budgets: what fits in the money we have ---------- */
  var PRICE = { book: ['📘', 'book', 9], pen: ['🖊️', 'pen', 4], game: ['🎲', 'game', 7], ball: ['⚽', 'ball', 10], kite: ['🪁', 'kite', 12], juice: ['🧃', 'juice', 3], popcorn: ['🍿', 'popcorn', 6], sandwich: ['🥪', 'sandwich', 6], cake: ['🍰', 'cake', 5] };
  function cost(list) { return list.reduce(function (s, k) { return s + PRICE[k][2]; }, 0); }
  function label(list) { var n = list.map(function (k) { return PRICE[k][1]; }); return n.length === 1 ? n[0] : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1]; }
  function budgetPick(name, money, baskets, k, support) {
    var fits = baskets.filter(function (b) { return cost(b) <= money; });
    if (fits.length !== 1) throw new Error('exactly one basket must fit');
    var order = [fits[0]].concat(baskets.filter(function (b) { return b !== fits[0]; })), c = cyc(order.map(label), k);
    var items = []; baskets.forEach(function (b) { b.forEach(function (x) { if (items.indexOf(x) < 0) items.push(x); }); });
    var it = { group: 'budget', dim: 'procedure', claim: 'budget', kind: 'choose', choices: c.choices, ans: c.ans,
      fig: { html: shop(items.map(function (x) { return tile(PRICE[x][0], R(PRICE[x][2]), PRICE[x][1]); })) },
      say: T(name + ' has ' + R(money) + ' at the school fair. ~~ Which can ' + (name === 'You' ? 'you' : 'she') + ' buy?'), detect: function (i) { return i === c.ans ? ['slip'] : ['over-budget']; } };
    if (support) { it.support = true; it.say = T('Add the prices in each choice. ~ Which costs ' + R(money) + ' or less?'); }
    return it;
  }
  function leftTool(money, buys, support) {
    var left = money - cost(buys), spent = cost(buys);
    if (left <= 0) throw new Error('nothing left');
    var it = { group: 'budget', dim: 'procedure', claim: 'budget', kind: 'tool', tool: 'money', data: { value: left * 100 },
      cfg: { currency: 'SAR', allow: ['n5', 'r2', 'r1'], readout: support ? 'live' : 'toggle', goal: 'Put the money left over in the tray.' },
      fig: null, check: function (st) { return st.total === left * 100; }, example: { total: left * 100 },
      detect: function (st) { return !ok(st) ? ['count-error'] : st.total === spent * 100 || st.total > money * 100 ? ['over-budget'] : st.total && Math.abs(st.total - left * 100) <= 100 ? ['slip'] : ['count-error']; },
      say: T('You have ' + R(money) + '. ~ You buy a ' + label(buys) + ' ~ for ' + buys.map(function (k) { return R(PRICE[k][2]); }).join(' and ') + '. ~~ How much is left?') };
    if (support) { it.support = true; it.say = T('You have ' + R(money) + '. ~ Take away ' + R(spent) + ' for the ' + label(buys) + '. ~ Show what is left.'); }
    return it;
  }
  /* ---------- save first, or spend first? ---------- */
  function planChoose(income, save, spent, weeks, a, b, k) {
    var A = save * weeks, B = (income - spent) * weeks;
    if (!(A > B)) throw new Error('saving first should save more here');
    var c = cyc([a, b, 'They save the same'], k);
    return { group: 'plan', dim: 'concept', claim: 'plan', kind: 'choose', choices: c.choices, ans: c.ans, data: { A: A, B: B },
      fig: { html: shop([tile('🫙', a, 'saves ' + R(save) + ' first'), tile('🛍️', b, 'spends ' + R(spent) + ' first')]) },
      say: T('Each gets ' + R(income) + ' a week. ~ ' + b + ' saves what is left. ~~ After ' + weeks + ' weeks, who has saved more?'),
      detect: function (i) { return i === c.ans ? ['slip'] : ['spend-first']; } };
  }
  function planDial(income, save, spent, weeks, a, b) {
    var list = [save, '-', income - spent, '×', weeks], ans = calc(list);
    return { group: 'plan', dim: 'procedure', claim: 'plan', kind: 'dial', ans: ans, data: { calc: list }, dial: { places: ['t', 'o'] },
      fig: { html: shop([tile('🫙', a, 'saves ' + R(save) + ' a week'), tile('🛍️', b, 'spends ' + R(spent) + ' of ' + R(income) + ' first')]) },
      say: T(b + ' saves what is left. ~~ After ' + weeks + ' weeks, ~ how many more riyals has ' + a + ' saved?'),
      detect: function (v) { return v === 0 ? ['spend-first'] : v === save - (income - spent) ? ['count-error'] : Math.abs(v - ans) === 1 ? ['slip'] : ['count-error']; } };
  }
  function leftToSave(income, spent, name, support) {
    var list = [income, '-', spent], ans = calc(list);
    var it = { group: 'plan', dim: 'procedure', claim: 'plan', kind: 'dial', ans: ans, data: { calc: list }, dial: { places: ['t', 'o'] },
      fig: { html: shop([tile('💵', R(income), 'this week'), tile('🛍️', R(spent), 'spent first')]) },
      say: T(name + ' gets ' + R(income) + ' and spends ' + R(spent) + ' first. ~~ How much is left to save?'),
      detect: function (v) { return Math.abs(v - ans) === 1 ? ['slip'] : ['count-error']; } };
    if (support) { it.support = true; it.say = T(name + ' spends first. ~ ' + R(income) + ' take away ' + R(spent) + '. ~ How much is left to save?'); }
    return it;
  }
  /* ---------- banks, borrowing and lending ---------- */
  function borrow(name, from, amount, k) {
    var c = cyc(['Pay back ' + R(amount), 'Keep it: it is hers now', 'Pay back 1 riyal'], k);
    return { group: 'bank', dim: 'concept', claim: 'bank', kind: 'choose', choices: c.choices, ans: c.ans,
      say: T(name + ' borrows ' + R(amount) + ' from ' + from + ' ~ for the canteen. ~~ What must she do later?'), detect: function (i) { return i === c.at(1) ? ['borrow-keep'] : i === c.ans ? ['slip'] : ['count-error']; } };
  }
  function bankSame(name, amount, k) {
    var c = cyc([R(amount) + ', in any notes or coins', 'The exact coins he put in', 'Nothing: the bank keeps it'], k);
    return { group: 'bank', dim: 'concept', claim: 'bank', kind: 'choose', choices: c.choices, ans: c.ans,
      say: T(name + ' puts ' + R(amount) + ' of coins in the bank. ~ Later he takes out ' + R(amount) + '. ~~ What does he get?'), detect: function (i) { return i === c.ans ? ['slip'] : ['bank-same']; } };
  }
  function account(name, start, op, amount) {
    var list = [start, op, amount], ans = calc(list);
    return { group: 'bank', dim: 'procedure', claim: 'bank', kind: 'dial', ans: ans, data: { calc: list }, dial: { places: ['t', 'o'] },
      fig: { html: shop([tile('🏦', R(start), 'in the bank'), tile(op === '+' ? '⬆️' : '⬇️', R(amount), op === '+' ? 'deposit (put in)' : 'withdrawal (take out)')]) },
      say: T(name + ' has ' + R(start) + ' in the bank ~ and ' + (op === '+' ? 'puts in' : 'takes out') + ' ' + R(amount) + '. ~~ How much is in the bank now?'),
      detect: function (v) { return Math.abs(v - ans) === 1 || Math.abs(v - ans) === 10 ? ['slip'] : ['count-error']; } };
  }

  /* ---------- more than one way (the Flexible dimension): the same saving or spending with numbers and with money ---------- */
  function flat(x) { delete x.group; delete x.dim; delete x.claim; delete x.support; return x; } // a screen inside a twoways item takes the item's group, dim and claim
  // two screens, both scored: how many weeks on the dials, then the savings jar after those weeks
  function flexSave(goal, per, name, thing, icon) {
    var n = q(goal, per), jar = flat(jarTool(per, n, name));
    jar.say = T('Show it a second way. ~ ' + name + ' puts ' + R(per) + ' in the jar each week. ~ Fill the jar for ' + n + ' weeks.');
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [flat(saveWeeks(goal, per, name, thing, icon)), jar] };
  }
  // what is left on the dials, then the same amount shown with money
  function flexLeft(money, buys) {
    var spent = cost(buys), list = [money, '-', spent], ans = calc(list);
    var d = { kind: 'dial', ans: ans, data: { calc: list }, dial: { places: ['t', 'o'] }, fig: { html: shop(buys.map(function (k) { return tile(PRICE[k][0], R(PRICE[k][2]), PRICE[k][1]); })) },
      say: T('You have ' + R(money) + '. ~ You buy a ' + label(buys) + '. ~~ How many riyals are left?'),
      detect: function (v) { return v === money + spent || v === spent || v > money ? ['over-budget'] : Math.abs(v - ans) === 1 ? ['slip'] : ['count-error']; } };
    var t = flat(leftTool(money, buys)); t.say = T('Now show the ' + R(ans) + ' left a second way: ~ with money. ~ Put it in the tray.');
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [d, t] };
  }
  function flexSupport() { var it = saveWeeks(15, 5, 'Reem', 'a puzzle', '🧩', true); it.group = 'twoways'; it.dim = 'flexible'; it.claim = 'flexible'; return it; }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: jars([['Noura', 5]], 4) }, say: T('Noura saves 5 riyals a week for 20 riyals. ~ With numbers: ~ count in 5s, ~ 4 weeks. ~ With money: ~ the jar after 4 weeks ~ holds 20 riyals. ~ The same plan, ~ two ways.') },
      Object.assign(jarTool(5, 2, 'Noura', true), { group: null, done: T('10 riyals: ~ 5 and 5.') })
    ] };
  }

  G23.module({
    id: 'me-financial', title: 'Earning, spending and saving', grade: '3', strand: 'Measurement', icon: '🫙', retainGroups: ['save', 'budget', 'plan'],
    claims: {
      'needs': 'Tells needs (food, water, school things) from wants, and puts needs first',
      'save': 'Works out how long it takes to save for a goal',
      'budget': 'Plans spending that stays within the money they have, and finds what is left',
      'plan': 'Explains with numbers why saving first saves more than saving what is left',
      'bank': 'Explains deposits, withdrawals and borrowing (borrowed money is paid back)',
      'apply': 'Uses saving and spending ideas in new situations',
      'flexible': 'Shows the same saving or spending plan more than one way: with numbers and with money'
    },
    misconceptions: {
      'needs-wants': { label: 'Confuses needs with wants', foundational: true, warmup: 'fi-needs' },
      'spend-first': { label: 'Thinks spending first and saving what is left works out the same as saving first', foundational: true, warmup: 'fi-save-first' },
      'over-budget': { label: 'Plans to spend more than they have (does not add up the prices first)', warmup: 'fi-budget' },
      'borrow-keep': { label: 'Thinks borrowed money does not need to be paid back', warmup: 'fi-bank' },
      'bank-same': { label: 'Thinks a bank keeps the exact coins you put in', warmup: 'fi-bank' },
      'count-error': { label: 'Calculation errors, no clear pattern yet' }
    },
    probes: {
      'needs-wants': { confirm: [0],
        screen: { kind: 'choose', fig: { html: shop([tile('🧸', '', 'a new toy')]) }, say: T('Quick question. ~ Is a new toy a need or a want?'), choices: ['A need', 'A want'], ans: 1 } },
      'spend-first': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ Reem spends first, ~ then saves what is left. ~ Can she save less than she planned?'), choices: ['No: it always comes out the same', 'Yes, if she spends a lot'], ans: 1 } },
      'over-budget': { confirm: [0],
        screen: { kind: 'choose', fig: { html: shop([tile('📘', R(6), 'book'), tile('🖊️', R(5), 'pen')]) }, say: T('Quick question. ~ You have 10 riyals. ~ Can you buy the book and the pen?'), choices: ['Yes', 'No: they cost 11 riyals'], ans: 1 } },
      'borrow-keep': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ When you borrow money, ~ do you give it back?'), choices: ['No: it is yours now', 'Yes: you pay it back'], ans: 1 } }
    },
    warmups: {
      'fi-needs': { title: 'Need it or want it?', skill: 'me-financial',
        demo: { tool: 'money', cfg: { currency: 'SAR', allow: ['n10', 'n5', 'r1'], total: 'show' } },
        launch: 'Show picture cards: water, bread, school shoes, a video game, sweets, stickers. Ask pairs to sort them into "need" and "want".',
        steps: ['Collect the sorts on the board. Discuss any card that pairs disagree on.', 'Give a budget: "The family has 20 riyals left this week." Price the cards and buy needs first.', 'Show what is left for wants.'],
        talk: ['What makes something a need?', 'Can a want become a need? (A second football, no; shoes that no longer fit, yes.)'],
        listen: 'Listen for "we must have it to live and learn". Students who put toys under "need" are mixing needs and wants.' },
      'fi-save-first': { title: 'Save first or spend first?', skill: 'me-financial',
        demo: { tool: 'money', cfg: { currency: 'SAR', allow: ['n5', 'r1'], total: 'show' } },
        launch: 'Say: "Omar and Lina each get 10 riyals a week. Omar puts 5 in his savings jar first. Lina buys snacks first and saves what is left. Who reaches 20 riyals first?"',
        steps: ['Take predictions.', 'Make a table for 4 weeks. Lina spends 8 riyals a week, so she saves 2: 2, 4, 6, 8. Omar: 5, 10, 15, 20.', 'Ask: what would Lina need to do to catch up?'],
        talk: ['Why does saving first help?', 'When could spending first still work? (Only if you spend no more than you planned.)'],
        listen: 'Listen for "what is left can be less than you planned". "It is the same" means the student has not compared the totals.' },
      'fi-budget': { title: 'Will it fit in the budget?', skill: 'me-financial',
        demo: { tool: 'money', cfg: { currency: 'SAR', allow: ['n10', 'n5', 'r2', 'r1'], target: 1500, total: 'toggle' } },
        launch: 'Write a school fair price list: book 9 riyals, pen 4, game 7, ball 10. Say: "Sofia has 15 riyals. She wants the book and the game." Can she?',
        steps: ['Add 9 + 7 = 16 together. Compare with 15.', 'Find a choice that fits: book and pen, 13 riyals; 2 riyals left.', 'Show the 15 riyals with the money tool and take away each price.'],
        talk: ['Why add the prices before you buy?', 'What can you do if your choice costs too much?'],
        listen: 'Listen for students adding first and comparing with the budget.' },
      'fi-bank': { title: 'What happens to money in a bank?', skill: 'me-financial',
        demo: { tool: 'money', cfg: { currency: 'SAR', allow: ['n10', 'n5', 'r1'], start: ['r1', 'r1', 'r1', 'r1', 'r1'], total: 'show', exchange: true } },
        launch: 'Ask: "Daniel puts 5 riyal coins in the bank. A month later he takes out 5 riyals. Does he get his own coins back?"',
        steps: ['Explain: the bank keeps a record of how much you have, not your coins.', 'Use the tool: change five 1-riyal coins for one 5-riyal note. Same amount, different money.', 'Talk about borrowing from family: you pay back the same amount.'],
        talk: ['Why does it not matter which coins you get back?', 'Why must borrowed money be paid back?'],
        listen: 'Listen for "the same amount". Students who expect their own coins think the bank stores them.' }
    },
    fb: {
      right: [T('Yes! ~ That\'s it.'), T('You got it!'), T('Well done!')],
      tryAgain: T('Not quite. ~ Have another try.'), onePlace: T('Try one step at a time.'),
      reveal: T('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: T('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: T('Here is one way. ~ Take a look.'),
      slip: T('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: T('Check the digits.'), packOnes: T('Check the ones.'), packTens: T('Check the tens.'), checkH: T('Check the hundreds.'), checkT: T('Check the tens.'), checkO: T('Check the ones.'), zeroTens: T('The tens digit is zero.'), zeroOnes: T('The ones digit is zero.'),
      dialHint: T('Not quite. ~ Read it again, ~ one step at a time.'),
      solveHint: T('Not quite. ~ Try counting on.'),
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
        { kind: 'choose', predict: true, fig: { html: shop([tile('🫙', 'Omar', 'saves 5 riyals first'), tile('🛍️', 'Lina', 'spends 8 riyals first')]) },
          say: T('Omar and Lina each get 10 riyals a week. ~~ Who will save 20 riyals first?'), choices: ['Omar', 'Lina', 'Both at the same time'], after: T('Let\'s watch their savings jars.') },
        { kind: 'talk', fig: { html: jars([['Omar', 5], ['Lina', 10 - 8]], 4) },
          say: T('Lina spends 8 riyals first, ~ so only 2 are left to save. ~ After 4 weeks, ~ Omar has 20 riyals. ~ Lina has 8.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'money', cfg: { currency: 'SAR', allow: ['n10', 'n5', 'r1'], total: 'show', goal: 'Your savings jar' },
          say: T('Eid money! ~ You decide to save 15 riyals. ~ Put 15 riyals in your savings jar, ~ any way you like.'), goal: function (st) { return st.total === 1500; }, example: { total: 1500 },
          goalSay: T('15 riyals saved! ~ That is the first step to a goal.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: { html: shop([tile('⚽', R(40), 'a football'), tile('🫙', R(5), 'each week')]) }, say: T('Faisal saves 5 riyals a week ~ for a 40-riyal football. ~~ About how long will it take?'), choices: ['About 1 week', 'About 8 weeks', 'About 40 weeks'], after: T('Let\'s count in fives.') },
        { kind: 'tool', tool: 'money', cfg: { currency: 'SAR', allow: ['n5'], total: 'show', goal: 'Faisal\'s savings jar' },
          say: T('Add one 5-riyal note for each week. ~ Count the weeks ~ until the jar has 40 riyals.'), goal: function (st) { return st.total === 4000; }, example: { total: 4000 },
          goalSay: T('8 notes, ~ so 8 weeks. ~ 5, 10, 15, 20, 25, 30, 35, 40.') },
        { kind: 'choose', ev: 'visual', claim: 'plan', say: T('Always, sometimes, or never? ~ If you spend all your money first, ~ there is money left to save.'), choices: ['Always', 'Sometimes', 'Never'], ans: 2,
          hint: T('What is left after you spend it all?'), right: T('Never! ~ That is why many people save first.'), note: 'To reach a goal sooner, save [first|last|only sometimes].' },
        { kind: 'talk', fig: { html: shop([tile('🏦', 'deposit', 'put money in'), tile('🏧', 'withdrawal', 'take money out')]) }, say: T('A bank keeps money safe. ~ A deposit puts money in. ~ A withdrawal takes money out. ~ The bank keeps a record of how much is yours.') }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        Object.assign(needOrWant('water', 'toy', 'stickers', 1), { group: null, hint: T('Which do we need to live?'), right: T('Yes! ~ Water is a need. ~ The others are wants.'), note: 'A need is something we [must have|would like|can buy twice].' }),
        Object.assign(leftTool(20, ['game'], true), { group: null, say: T('You have 20 riyals at the school fair. ~ The game costs 7 riyals. ~ Show what is left.'), done: T('13 riyals left. ~ You stayed in your budget.'), note: 'A budget helps us spend [no more than|more than|double] the money we have.' }),
        Object.assign(saveWeeks(30, 5, 'Reem', 'a book', '📘'), { group: null, done: T('6 weeks! ~ 5, 10, 15, 20, 25, 30.'), note: 'To find how long saving takes, count up in [equal steps|ones|hundreds] to the goal.' }),
        Object.assign(borrow('Lina', 'Omar', 5, 0), { group: null, hint: T('Borrowing is not a gift.'), right: T('Yes! ~ Borrowed money is paid back.'), note: 'Borrowed money must be [paid back|kept|spent].' }),
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['needs', 'save', 'mistake'], bank: [
        { group: 'needs', dim: 'concept', claim: 'needs', screens: [
          Object.assign(needFirst('Noura', 10, 'notebook', 6, 'stickers', 5, 0), { ev: 'guided', hint: T('Which one does she need for school?'), right: T('Yes! ~ Needs come first.') }),
          { kind: 'dial', ev: 'guided', ans: calc([10, '-', 6]), data: { calc: [10, '-', 6] }, dial: { places: ['t', 'o'] }, say: T('She buys the notebook for 6 riyals. ~~ How much does she have left?'), done: T('4 riyals left. ~ Not enough for the stickers yet.') }
        ] },
        { group: 'save', dim: 'procedure', claim: 'save', screens: [
          { kind: 'choose', ev: 'guided', say: T('Yousef saves 4 riyals a week ~ for a 24-riyal kite. ~~ What should he do?'), choices: ['Count up in 4s to 24', 'Add 4 and 24', 'Count in ones to 24'], ans: 0, hint: T('He adds the same amount each week.'), right: T('Yes! ~ One jump of 4 for each week.', 'Yes! ~ One jump of four for each week.') },
          Object.assign(saveWeeks(24, 4, 'Yousef', 'a kite', '🪁'), { ev: 'guided', say: T('Count in 4s: ~ how many weeks to 24 riyals?', 'Count in fours: ~ how many weeks to twenty-four riyals?') })
        ] },
        { group: 'mistake', dim: 'concept', claim: 'plan', kind: 'choose', ev: 'guided', fig: { html: jars([['save 5 first', 5], ['spend 8 first', 2]], 3) },
          say: T('Arjun says: ~ spending first and saving what is left ~ comes out the same. ~~ Is he right?'), choices: ['Yes, it is the same', 'No: spending first left less to save'], ans: 1,
          data: { n: 15, wrongN: 6 }, hint: T('Look at week 3 in each row.'), right: T('Right! ~ After 3 weeks: ~ 15 riyals ~ or only 6.') },
        { group: 'mistake', dim: 'concept', claim: 'budget', kind: 'choose', ev: 'guided', fig: { html: shop([tile('📘', R(9), 'book'), tile('🎲', R(7), 'game')]) },
          say: T('Sofia has 15 riyals. ~ She says she can buy the book and the game. ~~ Is she right?'), choices: ['Yes', 'No: they cost ' + R(cost(['book', 'game']))], ans: 1,
          data: { n: cost(['book', 'game']), wrongN: 15 }, hint: T('Add the two prices first.'), right: T('Right! ~ 9 and 7 make 16. ~ That is more than 15.') }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['needs', 'save', 'budget', 'plan', 'bank', 'twoways'], bank: [
        needOrWant('bread', 'sweets', 'game', 2), needOrWant('shoes', 'ball', 'toy', 0), needFirst('Faisal', 8, 'medicine', 6, 'game', 5, 1),
        needOrWant('notebook', 'stickers', 'sweets', 1, true),
        { group: 'needs', dim: 'concept', support: true, micro: true, microFor: ['needs-wants'], screens: [
          { kind: 'talk', fig: { html: shop([tile('💧🍞👟', 'Needs', 'we must have them'), tile('🧸🍬🎮', 'Wants', 'nice to have')]) }, say: T('Needs are things we must have: ~ food, water, clothes, ~ a home and school things. ~ Wants are nice to have. ~ We pay for needs first.') },
          Object.assign(needOrWant('medicine', 'game', 'toy', 2), { group: null, say: T('Now you. ~ Which one is a need?'), right: T('Yes! ~ Medicine helps us stay well. ~ It is a need.') })
        ] },
        saveWeeks(40, 5, 'Faisal', 'a football', '⚽'), saveWeeks(30, 3, 'Noura', 'a board game', '🎲'), jarTool(5, 3, 'Lina'),
        saveWeeks(20, 5, 'Omar', 'a puzzle', '🧩', true),
        { group: 'save', dim: 'procedure', support: true, micro: true, microFor: [], screens: [
          { kind: 'talk', fig: { html: jars([['Amara', 4]], 6) }, say: T('Amara saves 4 riyals every week. ~ Each week the jar grows by 4. ~ To reach 24 riyals, ~ count in 4s: ~ 6 weeks.', 'Amara saves four riyals every week. ~ Each week the jar grows by four. ~ To reach twenty-four riyals, ~ count in fours: ~ six weeks.') },
          Object.assign(jarTool(4, 3, 'Amara', true), { group: null, done: T('12 riyals: ~ 4, 8, 12.') })
        ] },
        budgetPick('Sofia', 15, [['book', 'pen'], ['book', 'game'], ['game', 'ball']], 1), budgetPick('Reem', 20, [['kite', 'popcorn'], ['kite', 'juice', 'game'], ['ball', 'kite']], 2), leftTool(20, ['game', 'cake']),
        budgetPick('Lina', 10, [['juice', 'sandwich'], ['sandwich', 'cake'], ['cake', 'juice', 'sandwich']], 0, true),
        { group: 'budget', dim: 'concept', support: true, micro: true, microFor: ['over-budget'], screens: [
          { kind: 'talk', fig: { html: line('9 + 7 = 16 &nbsp;·&nbsp; 16 > 15 ✗') }, say: T('Before you buy, ~ add the prices. ~ 9 and 7 make 16. ~ 16 is more than 15, ~ so it does not fit.') },
          Object.assign(budgetPick('You', 12, [['popcorn', 'cake'], ['popcorn', 'book'], ['kite', 'juice']], 1), { group: null, say: T('Now you. ~ You have 12 riyals. ~ Add each choice. ~ Which fits?') })
        ] },
        planChoose(10, 5, 8, 4, 'Omar', 'Lina', 0), planChoose(20, 10, 17, 3, 'Ji-woo', 'Mateo', 2), planDial(10, 5, 8, 4, 'Omar', 'Lina'),
        leftToSave(10, 8, 'Lina', true),
        { group: 'plan', dim: 'concept', support: true, micro: true, microFor: ['spend-first'], screens: [
          { kind: 'talk', fig: { html: jars([['save 5 first', 5], ['spend first', 2]], 4) }, say: T('Saving first: ~ 5 riyals in the jar every week. ~ Spending first: ~ only what is left, ~ 2 riyals. ~ After 4 weeks: ~ 20 riyals or 8. ~ Not the same!') },
          Object.assign(planDial(10, 6, 9, 3, 'Daniel', 'Amara'), { group: null, done: T('15 riyals more. ~ Saving first saved more.') })
        ] },
        borrow('Reem', 'her brother', 5, 1), bankSame('Daniel', 20, 2), account('Omar', 30, '+', 15), account('Noura', 50, '-', 20),
        Object.assign(account('Sofia', 12, '+', 10), { support: true, say: T('A deposit puts money in, ~ so the amount grows. ~ Sofia has 12 riyals and deposits 10. ~ How much now?') }),
        { group: 'bank', dim: 'concept', support: true, micro: true, microFor: ['borrow-keep', 'bank-same'], screens: [
          { kind: 'talk', fig: { html: shop([tile('🏦', 'Bank', 'keeps a record of your amount'), tile('🤝', 'Borrow', 'pay back the same amount')]) }, say: T('A bank does not keep your own coins. ~ It keeps a record of how much is yours. ~ When you borrow money, ~ you pay back the same amount.') },
          Object.assign(borrow('Amara', 'her aunt', 10, 2), { group: null, right: T('Yes! ~ She pays back 10 riyals.') })
        ] },
        flexSave(30, 5, 'Faisal', 'a kite', '🪁'), flexSave(24, 4, 'Reem', 'a book', '📘'), flexLeft(20, ['book', 'pen']), flexLeft(15, ['popcorn', 'juice']),
        flexSupport(), microTwoWays()
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['goal', 'choice'], bank: [
        { group: 'goal', claim: 'apply', kind: 'dial', ans: calc([40, '-', 12, '÷', 4]), data: { calc: [40, '-', 12, '÷', 4] }, dial: { places: ['t', 'o'] },
          fig: { html: shop([tile('🫙', R(12), 'in the jar now'), tile('➕', R(4), 'each week'), tile('🎁', R(40), 'goal')]) },
          say: T('Reem already has 12 riyals in her jar. ~ She saves 4 riyals a week. ~~ How many weeks until she has 40?'),
          detect: function (v) { return v === 10 ? ['count-error'] : ['slip']; } },
        (function () { var have = 4 * 7, price = 30, c = cyc(have >= price ? ['Yes, enough', 'No, not yet'] : ['No, not yet', 'Yes, enough'], 1);
          return { group: 'goal', claim: 'apply', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: shop([tile('🪁', '$' + price, 'a kite'), tile('🫙', '$4', 'saved each week')]) },
            say: T('In Chicago, ~ Daniel saves $4 a week ~ for a $30 kite. ~~ After 7 weeks, does he have enough?'), detect: function (i) { return i === c.ans ? ['slip'] : ['over-budget']; } }; })(),
        (function () { var c = cyc(['He cannot buy the ball too', 'He can buy both', 'The ball is free'], 2);
          return { group: 'choice', claim: 'apply', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: shop([tile('💶', '10 euros', 'Mateo has'), tile('📘', '10 euros', 'book'), tile('⚽', '10 euros', 'ball')]) },
            say: T('At a fair in Madrid, ~ Mateo has 10 euros. ~ A book and a ball cost 10 euros each. ~~ If he buys the book, what happens?'), detect: function (i) { return i === c.ans ? ['slip'] : ['over-budget']; } }; })(),
        (function () { var c = cyc(['Some people will not get one', 'Everyone gets one'], 1);
          return { group: 'choice', claim: 'apply', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: shop([tile('🥖', '20', 'loaves left'), tile('🧑‍🤝‍🧑', '30', 'people want one')]) },
            say: T('A bakery in Cairo has 20 loaves left. ~ 30 people want one. ~~ What will happen?'), detect: function (i) { return i === c.ans ? ['slip'] : ['over-budget']; } }; })()
      ] }
    ]
  });
})();
