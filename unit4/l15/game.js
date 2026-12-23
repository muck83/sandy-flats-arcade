/* Break Even: the Lesson 15 homework game, and the last one in the unit. You give advice at an offers desk. The student decides
   first, and then the money piles up visit by visit: the customer is happy, or the wallet gets lighter. Every round is a list
   of steps. Round types:
     advise  one customer, two offers · wrong: what did the bad choice cost
     eq      put the numbers into y = [ ]x + [ ] · cross: after how many visits do they cost the same
     say     build the advice: fewer than, more than, exactly · sides: four customers, send each to an offer
     half    the crossing is not a whole number · never: which offer is never worth it · three: three offers, one customer
     design  set the fee or the price so that the answer changes at a given number · full: equations, crossing, advice
   help: 2 coached one step at a time (a slip costs nothing) · 1 a hint · 0 none.  Saves as homework game g75. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, D = U4Deals, R = D.R, pick = D.pick, cost = D.cost, HI = '#5CC8F2';
  var T = new Tide($('cv'), { nx: 12, ny: 4, layer: $('layer'), alpha: true }), S = T.S, PIC = Deals(T, 12); S.floor = S.hill = S.water = 0; T.ink = '#17324D'; T.sheet = '#FFFDF5';
  var LV = [
    { id: 'L1', name: 'First customers', d: 'What will each one pay?', r: [['advise', 'skate', 2], ['advise', 'bike', 1], ['advise', 'camp', 1], ['wrong', 'skate', 1], ['advise', 'any', 0]] },
    { id: 'L2', name: 'Price lists', d: 'Write it. Find where it changes.', r: [['eq', 'skate', 2], ['cross', 'skate', 2], ['eq', 'shirt', 1], ['cross', 'phone', 1], ['eq', 'any', 0]] },
    { id: 'L3', name: 'Two answers', d: 'Good advice has two sides.', r: [['say', 'skate', 2], ['sides', 'bike', 1], ['say', 'camp', 1], ['half', 'skate', 1], ['sides', 'any', 0]] },
    { id: 'L4', name: 'Tricky offers', d: 'VIP cards, and your own deals.', r: [['never', 'skate', 1], ['design', 'skate', 1, 'fee'], ['half', 'any', 0], ['three', 'phone', 1], ['design', 'any', 0, 'price']] },
    { id: 'L5', name: 'The grand finale', d: 'The last level of the unit.', boss: true, t: 200, r: [['full', 'any', 1], ['never', 'any', 0], ['design', 'any', 0, 'fee'], ['three', 'any', 0], ['wrong', 'any', 0], ['full', 'any', 0]] }];
  var FREE = { advise: { name: 'Endless customers', free: 'advise', t: 80 }, say: { name: 'Endless advice', free: 'say', t: 120 }, design: { name: 'Endless deals', free: 'design', t: 110 } }, DUEL = { name: 'Fast advice', duel: true };
  var A = U4Arcade('g75', LV, 'Break Even', 'city'), P = A.P, calm = A.get('u4.calm', false), G = null, EX = null, V = null, last = 0, NAMES = ['Priya', 'Yousef', 'Lina', 'Gus', 'Marcus'];
  function M(s) { return '<span class="m">' + s + '</span>'; } var X_ = '<i class="x">x</i>', Y_ = '<i class="y">y</i>';
  /* right answer first; no repeats; each wrong one has its reason */
  function opts(right, wrong) { var o = [[String(right)]], seen = {}; seen[right] = 1; wrong.forEach(function (w) { if (w && !seen[w[0]]) { seen[w[0]] = 1; o.push([String(w[0]), w[1]]); } }); return o.slice(0, 4); }
  function nm(o) { return '<b class="' + o.c + '">' + o.n + '</b>'; } function sar(n) { return n + ' SAR'; }
  function un(d, n) { return D.units(d, n); } function other(d, o) { return o === d.hi ? d.lo : d.hi; } function by(d, c) { return d.hi.c === c ? d.hi : d.lo; }
  function sum(d, o, n) { return (o.b ? o.b + ' + ' : '') + n + ' × ' + o.m + ' = ' + cost(o, n); }

  /* ---------- quick checks: what each level takes for granted ---------- */
  var SK = {
    stack: { tip: 'You pay the fee once. You pay the price every time.', make: function () { var f = R(3, 6), n = R(2, 4); return { q: 'It costs ' + 10 * f + ' SAR to join, then 10 SAR a visit. Stack up the money for ' + n + ' visits. Each note is 10 SAR.', set: [['f', 'Fee notes', 0, 0, 8, 'A'], ['v', 'Visit notes', 0, 0, 8, 'x']], want: { f: f, v: n }, n: n, why: function (v) { return v.f !== f ? 'The fee is ' + 10 * f + ' SAR. That is ' + f + ' notes, and you pay it once.' : n + ' visits at 10 SAR each need ' + n + ' notes.'; } }; } },
    times: { tip: 'Multiply the price of one by how many there are.', make: function () { var m = pick([12, 15, 20, 25]), n = R(3, 6); return { q: 'One visit costs ' + m + ' SAR. How much do ' + n + ' visits cost?', o: opts(sar(m * n), [[sar(m + n), 'That adds. ' + n + ' visits cost ' + m + ' SAR each.'], [sar(m), 'That is only 1 visit.'], [sar(m * (n - 1)), 'That is ' + (n - 1) + ' visits.']]) }; } },
    climb: { tip: 'In y = mx + b, the number with x is the climb. The number alone is the start.', make: function () { var m = R(4, 9), b = R(20, 50); return { q: M(Y_ + ' = ' + m + X_ + ' + ' + b) + '. How much does ' + M(Y_) + ' go up when ' + M(X_) + ' goes up by 1?', o: opts(m, [[b, b + ' is the start. It is only added once.'], [m + b, 'Only the ' + m + ' is paid again when x goes up.']]) }; } },
    sub: { tip: 'Take the same from both sides: 20x take away 10x is 10x.', make: function () { var a = R(2, 5), c = R(2, 4), k = R(3, 6), l = a + c; return { q: 'Take ' + M(a + X_) + ' from both sides of ' + M(l + X_ + ' = ' + a + X_ + ' + ' + c * k) + '.', o: opts(M(c + X_ + ' = ' + c * k), [[M((l + a) + X_ + ' = ' + c * k), 'You added on the left. Take away.'], [M(c + X_ + ' = ' + a + X_ + ' + ' + c * k), 'Take it from the right side too.'], [M(c + X_ + ' = ' + (c * k - a)), 'Only the ' + a + 'x goes. The ' + c * k + ' stays.']]) }; } },
    lower: { tip: 'The height is the money you pay. So lower is cheaper.', make: function () { var hiA = R(0, 1), n = R(2, 9); return { q: 'At ' + n + ' visits, the ' + (hiA ? 'blue' : 'green') + ' ramp is higher than the ' + (hiA ? 'green' : 'blue') + ' one. Which offer is cheaper there?', o: [[hiA ? 'Green' : 'Blue'], [hiA ? 'Blue' : 'Green', 'Higher means you pay more.'], ['You can\'t tell', 'The height is the cost. The lower ramp costs less.']] }; } },
    between: { tip: '7.5 is between 7 and 8.', make: function () { var k = R(3, 9); return { q: 'Which two whole numbers is ' + k + '.5 between?', o: opts(k + ' and ' + (k + 1), [[(k - 1) + ' and ' + k, k + '.5 is more than ' + k + '.'], [(k + 1) + ' and ' + (k + 2), k + '.5 is less than ' + (k + 1) + '.']]) }; } },
    same: { tip: 'Two lines with the same climb never cross, if they start in different places.', make: function () { var m = R(4, 9), b = 5 * R(3, 6), c = b + 5 * R(2, 5); return { q: M(Y_ + ' = ' + m + X_ + ' + ' + b) + ' and ' + M(Y_ + ' = ' + m + X_ + ' + ' + c) + '. Where do the lines cross?', o: opts('Never', [['At ' + M(X_ + ' = ' + (c - b)), 'The gap is ' + (c - b) + ', and it never gets smaller.'], ['At ' + M(X_ + ' = 0'), 'One starts at ' + b + ', and the other at ' + c + '.']]) }; } }
  };
  /* ---------- after each level: three questions, then a line for the Notebook ---------- */
  var LOCK = {
    L1: { items: [
      { q: 'You pay 50 SAR to join, and 10 SAR a visit. You go 4 times. What do you pay?', o: [['90 SAR'], ['240 SAR', 'You only join once.'], ['60 SAR', 'That is only 1 visit.'], ['40 SAR', 'Don\'t forget the fee.']], yes: 'Yes. 50, and then 4 tens.' },
      { q: 'Who gets a good deal from a big fee with a small price?', o: [['Someone who goes often'], ['Someone who goes once', 'They pay the whole fee for 1 visit.'], ['Everybody', 'It depends on how many times you go.']], yes: 'Yes. The small price saves a little every time.' },
      { q: 'The gap between two costs is 30 SAR. What does the gap tell you?', o: [['What a bad choice costs'], ['The price of one visit', 'It is the difference between the two totals.'], ['The fee', 'The gap is the fee only at 0 visits, if the other offer has no fee.']], yes: 'Yes. And it is what good advice saves.' }], say: 'The better offer depends on how many times you will go. I work out both costs for that number and compare them.' },
    L2: { items: [
      { q: '60 SAR to join, 5 SAR a visit. Which equation?', o: [[M(Y_ + ' = 5' + X_ + ' + 60')], [M(Y_ + ' = 60' + X_ + ' + 5'), 'That is 60 SAR for every visit.'], [M(Y_ + ' = 65' + X_), 'That pays the fee again every time.']], yes: 'Yes. 5 for each visit, and 60 once.' },
      { q: 'One offer starts 40 SAR higher. The gap closes by 5 SAR a visit. When do they cost the same?', o: [['After 8 visits'], ['After 5 visits', 'That closes only 25 SAR of the gap.'], ['After 35 visits', 'Don\'t take away. How many 5s make 40?'], ['After 40 visits', 'The gap closes by 5 each time, not by 1.']], yes: 'Yes. 40 ÷ 5 = 8.' },
      { q: 'Why can you write the two costs as one equation, ' + M('20' + X_ + ' = 10' + X_ + ' + 80') + '?', o: [['At the crossing, the two costs are equal'], ['The two costs are always equal', 'Only at the crossing. Anywhere else there is a gap.'], ['The two offers have the same price', 'One costs 20 a visit, and the other costs 10.']], yes: 'Yes. That is what the crossing means.' }], say: 'The price for each visit goes with x. The fee stands alone, because it is paid once. At the break-even point, the two costs are equal.' },
    L3: { items: [
      { q: 'Two offers break even at 6 visits. Somebody asks which one to choose. What do you say?', o: [['"How many times will you go?"'], ['"6"', 'That is where the answer changes. It is not advice.'], ['"The one with no fee"', 'Only if they go fewer than 6 times.']], yes: 'Yes. The advice depends on them.' },
      { q: 'You know the crossing. How can you check which offer is cheaper before it?', o: [['Test one number before it'], ['Look for the steeper line', 'Test a number. Then you can be sure.'], ['Put the crossing in both equations', 'There, they cost the same. It does not tell you which side is which.']], yes: 'Yes. One number on each side is enough.' },
      { q: 'The lines cross at ' + M(X_ + ' = 4.5') + ' visits. Which offer is best for 5 visits?', o: [['The one that is cheaper after the crossing'], ['The one that is cheaper before the crossing', '5 is more than 4.5.'], ['It makes no difference', 'Only at exactly 4.5, and nobody goes half a time.']], yes: 'Yes. 5 is after 4.5.' }], say: 'The crossing is not the answer. It is where the answer changes. So good advice has two sides: fewer than, and more than.' },
    L4: { items: [
      { q: 'Two offers cost 10 SAR a visit. One fee is 80 SAR, and the other is 120. Who should buy the 120 one?', o: [['Nobody'], ['People who go often', 'Both climb 10 a visit. The gap stays 40.'], ['People who go once', 'They pay 130, not 90.']], yes: 'Yes. Same climb, higher start.' },
      { q: 'The fee goes up, and the price per visit stays the same. What happens to the crossing?', o: [['It moves to more visits'], ['It moves to fewer visits', 'A bigger gap takes longer to close.'], ['It stays where it is', 'The start of one line has moved.']], yes: 'Yes. A bigger gap takes longer to close.' },
      { q: 'What can the graph NOT tell you?', o: [['If you will really go 12 times'], ['What 12 visits cost', 'Read the height at 12.'], ['Where the two costs are equal', 'That is the crossing.']], yes: 'Yes. x is your own best guess.' }], say: 'An offer with the same climb and a higher start is never the best. If the fee grows, the crossing moves to more visits.' },
    L5: { items: [
      { q: 'Which of these is good advice?', o: [['Under 8 visits, pay each time. Over 8, join.'], ['The answer is (8, 160).', 'That is where the answer changes. What should they do?'], ['Always join.', 'Not if they only go once.']], yes: 'Yes. It says what to do, and when.' },
      { q: 'What does every system of two equations ask?', o: [['Where are two things both true?'], ['Which equation is bigger?', 'That depends on x.'], ['What is the slope?', 'Each line has its own slope. A system asks about both lines together.']], yes: 'Yes. That was the whole unit.' },
      { q: 'You find the crossing. What do you do next?', o: [['Test each side, and say what it means'], ['Stop', 'A point is not a decision.'], ['Draw it again', 'Check it with numbers, then say what it means.']], yes: 'Yes. Then somebody can use it.' }], say: 'A system asks where two things are both true. I can use it to decide: I find the crossing, test each side, and give advice with an "if".' }
  };

  /* ---------- the picture for a round ---------- */
  function base() { return { op: 1, day: 0, tow: 1, rib: 0, flat: 0, back: 0, ax: 1, nm: 1, cost: 0, ride: 0, aop: 1, bop: 1, cop: 0, gap: 0, gd: 0, meet: 0, ln: 0, paint: 0, wal: 6, sad: 0, joy: 0, unit: 1 }; }
  V = base(); function set(o) { for (var k in o) V[k] = o[k]; }
  function show(d, o) { V.d = d; set(o || {}); }
  function people(L) { V.ppl = L; }
  /* the customer rides up to visit n; then the gap says what the choice saved or cost */
  function ride(w, ok, side) { var d = w.d, n = w.n, z = Math.abs(cost(d.hi, n) - cost(d.lo, n)); set({ goDay: n, ride: side ? 1 : .001, side: side, rib: 1, cost: 1, gd: n, gside: n > 7 ? -.5 : .5, gt: ok ? 'saves {} SAR' : 'lost {} SAR' }); after(n * 130 + 500, function () { set({ gap: z ? 1 : 0, sad: ok ? 0 : 1, joy: ok ? 1 : 0, wal: ok ? 6 : 2 }); }); }
  function graph(d, more) { set(Object.assign({ goDay: 12, gap: 0, flat: 1, back: 1, tow: .12, rib: 1, cost: 0, cx: d.cx, meet: 1, paint: 1 }, more || {})); }

  var W = U4Warm({ key: 'l15', get: A.get, set: A.set, good: function () { A.good({ streak: 0 }); }, bad: A.bad, skills: SK, need: { L1: ['stack', 'times'], L2: ['climb', 'sub'], L3: ['lower'], L4: ['between'], L5: ['same'] },
    live: function (v, it) {
      EX = {}; if (!v) { if (!V.idle) idle(); return; } V = base(); fresh = 2;
      if (it) { show({ hi: { b: v.f * 10, m: v.v * 10 / it.n, n: 'Join', s: 'Join', c: 'A' }, lo: { b: 0, m: 0, n: '', s: '', c: 'B' }, u: 10, top: 160, st: 20, sw: 0, cx: 0, K: D.K.skate }, { pile: { b: v.f * 10, m: v.v * 10 }, bop: 0, nm: 0, ax: 0 }); return; }
      var d = exDeal(v); show(d, { day: 12, flat: 1, back: 1, tow: 0, rib: 1, cx: d.cx, meet: d.cx > 0 && d.cx <= 12 ? 1 : 0, paint: 1 }); EX.html = 'Join: ' + (d.hi.b ? d.hi.b + ' SAR, then ' : '') + d.hi.m + ' a visit. Pay: ' + d.lo.m + ' a visit.<br><span>' + exText(d, v) + '</span>'; } });
  function exDeal(v) { var hi = { n: 'Join', s: 'Join', b: v.f * 10, m: v.a * 5, c: 'A', key: 'hi' }, lo = { n: 'Pay each time', s: 'Pay', b: 0, m: v.b * 5, c: 'B', key: 'lo' }, d = { k: 'skate', K: D.K.skate, hi: hi, lo: lo, u: 5, sw: 0, cx: lo.m > hi.m ? hi.b / (lo.m - hi.m) : hi.b ? 99 : lo.m < hi.m ? 0 : 99 }; d.top = 300; d.st = 50; return d; }
  function exText(d, v) { if (d.hi.b === 0 && d.hi.m === d.lo.m) return 'They always cost the same.'; if (d.cx > 12) return d.lo.m > d.hi.m ? 'They meet after more than 12 visits.' : 'They never meet. Paying is always cheaper.'; if (d.hi.b === 0) return 'Both start at 0. The lower price wins every time.'; var c = Math.round(d.cx * 100) / 100, f = Math.floor(d.cx); return d.cx % 1 ? 'Up to ' + un(d, f) + ': pay. From ' + un(d, f + 1) + ': join.' : 'Under ' + un(d, c) + ': pay. Over ' + un(d, c) + ': join.'; }

  /* ---------- the steps of each round ----------
     a step: { goal, coach, o: [[text, why wrong], ...], fix: keep the order } · { goal, set: [[key, label, start, min, max, class, step]], btn, test(v) } ·
     { goal, build: offer, chips, btn, test(v) } · { goal, say: crossing or null, test(v) } · { goal, who: customers, test(v) }
     test gives '' when right, or the reason · then(value), fail(value): what the picture does · soft: a slip costs nothing */
  function offers(d, C) { return '<span class="ofs">' + D.list(d).concat(C || []).map(function (o) { return '<span class="of ' + o.c + '"><b>' + o.n + '</b><span>' + D.text(d, o) + '</span></span>'; }).join('') + '</span>'; }
  function deal_(k, o) { return D.make(k, o); }
  function which(d, right, why) { return D.list(d).map(function (o) { return [nm(o), o.key]; }).concat([['No difference', 'same']]).sort(function (a, b) { return a[1] === right ? -1 : b[1] === right ? 1 : 0; }).map(function (q) { return q[1] === right ? [q[0]] : [q[0], typeof why === 'function' ? why(q[1]) : why, q[1]]; }); }
  function both(d, n) { return D.list(d).map(function (o) { return nm(o) + ' costs ' + sar(cost(o, n)); }).join('. ') + '.'; }
  function customer(d, w) { w.who = w.who || pick(NAMES); return '<span class="q">' + w.who + ': "' + D.says(d, w.n) + '"</span>'; }
  function costStep(d, o, w, first) { var n = w.n, c = cost(o, n); return { goal: 'What will ' + w.who + ' pay with ' + nm(o) + '?', soft: 1, coach: o.b ? 'Pay the ' + o.b + ' once. Then add ' + un(d, n) + ' at ' + o.m + ' SAR each.' : 'There is no fee. Just ' + un(d, n) + ' at ' + o.m + ' SAR each.',
    o: opts(sar(c), [o.b ? [sar((o.b + o.m) * n), 'That pays the fee again every time. You pay it once.'] : [sar(o.m + n), 'Multiply: ' + n + ' × ' + o.m + '.'], o.b ? [sar(o.m * n), 'Don\'t forget the fee of ' + sar(o.b) + '.'] : [sar(o.m * (n + 1)), 'That is ' + un(d, n + 1) + '.'], [sar(o.b + o.m * (n - 1) || o.m * (n + 2)), 'Count again. It is ' + un(d, n) + '.']]), then: function () { set(o === d.hi ? { aop: 1 } : { bop: 1 }); set({ goDay: n, rib: 1, cost: 1 }); } }; }
  function builder_(d, o, w) {
    var z = other(d, o), c = []; [o.m, o.b, z.m, z.b, o.m + o.b].forEach(function (v) { if (c.indexOf(v) < 0) c.push(v); }); c.sort(function (a, b) { return a - b; });
    return { goal: 'Write the equation for ' + nm(o) + '.', build: o, chips: c, btn: 'Build the ramp', soft: w.help === 2, coach: w.help === 2 ? M(X_) + ' is the number of ' + d.K.many + '. Which number do you pay for every one of them?' : w.help ? 'Which number do you pay once? Which one do you pay again and again?' : '',
      test: function (v) { return whyEq(d, o, v.m, v.b); },
      then: function () { w.clue = (w.clue ? w.clue + '<br>' : '') + D.eq(o); set(o === d.hi ? { aop: 1 } : { bop: 1 }); set({ goDay: 12, rib: 1, flat: 1, back: 1, tow: .3 }); }, fail: function () { this.then(); }, slip: function (v) { tryLine(d, o, v); } };
  }
  function whyEq(d, o, m, b) {
    if (m === o.m && b === o.b) return ''; var per = D.per(d);
    if (m === o.b && b === o.m) return 'Swapped! That is ' + m + ' SAR for every ' + d.K.one + ', and ' + b + ' SAR once.'; if (m === o.m + o.b) return 'That pays the fee again for every ' + d.K.one + '. The fee is paid once.';
    if (m !== o.m) return m === 0 ? 'Then every ' + d.K.one + ' is free. It costs ' + o.m + ' SAR ' + per + '.' : 'The number with ' + M(X_) + ' is the price of one ' + d.K.one + '. For this offer, that is ' + o.m + ' SAR.';
    return o.b ? 'The number alone is the start: what you pay before the first ' + d.K.one + '. That is ' + o.b + ' SAR.' : 'This offer has no fee. So it starts at 0.';
  }
  function tryLine(d, o, v) { V.d = Object.assign({}, d); V.d[o.key] = Object.assign({}, o, { b: v.b, m: Math.min(v.m, d.top) }); set(o === d.hi ? { aop: 1 } : { bop: 1 }); set({ day: 12, goDay: 12, rib: 1, flat: 1, back: 1, tow: 0 }); after(2200, function () { V.d = d; }); }
  function crossStep(d, w) { return { goal: 'After how many ' + d.K.many + ' do they cost the same?', set: [['x', d.K.many, 0, 0, 12, 'x']], btn: 'Check it', coach: w.help ? 'The gap at the start is ' + (d.hi.b - d.lo.b) + ' SAR. It closes by ' + (d.lo.m - d.hi.m) + ' SAR ' + D.per(d) + '.' : '',
    test: function (v) { v = v.x; if (v === d.cx) return ''; var a = cost(d.hi, v), b = cost(d.lo, v); return 'At ' + un(d, v) + ', ' + both(d, v) + ' ' + (a > b ? 'A gap of ' + sar(a - b) + ' is left.' : 'They have crossed already.'); }, then: function () { w.clue = M(X_ + ' = ' + d.cx); graph(d, { mt: 1 }); }, fail: function () { this.then(); } }; }
  function sayStep(d, w, shown) { return { goal: 'Write the advice. Choose the missing parts.', say: shown ? d.cx : null, btn: 'Give the advice', soft: w.help === 2, coach: w.help === 2 ? 'Test 1 ' + d.K.one + ' to see who is cheaper before ' + d.cx + '. Then test 12 to see who is cheaper after it.' : w.help ? 'Find the crossing first. Then test a number on each side.' : '', test: function (v) { return whySay(d, v); }, then: function () { graph(d, { mt: 1 }); }, fail: function () { graph(d, { mt: 1 }); } }; }
  function whySay(d, v) {
    if (v.n !== d.cx) return 'The answer does not change at ' + v.n + '. There, ' + both(d, v.n); if (v.e !== 'same') return 'At exactly ' + un(d, d.cx) + ', they both cost ' + sar(d.cy) + '.';
    var lo = Math.max(0, Math.min(1, d.cx - 1)); if (v.f !== 'lo') return 'Test ' + un(d, 1) + '. ' + both(d, 1) + ' So ' + d.lo.n + ' is cheaper there.'; if (v.g !== 'hi') return 'Test ' + un(d, 12) + '. ' + both(d, 12) + ' So ' + d.hi.n + ' is cheaper there.'; return '';
  }
  function adviceText(d) { var c = d.cx, f = Math.floor(c); return c % 1 ? 'For ' + un(d, f) + ' or fewer, choose ' + nm(d.lo) + '. For ' + un(d, f + 1) + ' or more, choose ' + nm(d.hi) + '.' : 'Fewer than ' + un(d, c) + ': ' + nm(d.lo) + '. More than ' + un(d, c) + ': ' + nm(d.hi) + '. Exactly ' + c + ': no difference.'; }
  function kept(d) { return d.K.place; }

  var MAKE = {
    advise: function (w) {
      var d = w.d = deal_(w.k), h = w.help, n; do n = h === 2 ? R(2, 5) : R(2, 12); while (n === d.cx && (h || Math.random() < .5) || h === 2 && n === d.cx || h === 1 && Math.abs(n - d.cx) < 1); w.n = n; w.who = pick(NAMES); var b = w.right = D.best(d, n);
      show(d, h === 2 ? { aop: d.sw ? 0 : 1, bop: d.sw ? 1 : 0, nm: 0 } : {}); if (h === 2) set({ aop: 0, bop: 0 }); people([{ x: n, n: w.who }]); w.story = customer(d, w) + offers(d);
      var adv = { goal: 'What is your advice for ' + w.who + '?', fix: 1, order: ['A', 'B', 's'], coach: h === 2 ? 'Which one is cheaper for ' + un(d, n) + '?' : h ? 'Work out both costs for ' + un(d, n) + '. Then compare.' : '', soft: 0, o: which(d, b, function () { return both(d, n) + ' For ' + un(d, n) + ', ' + (b === 'same' ? 'it makes no difference.' : nm(d[b]) + ' is cheaper.'); }),
        then: function () { set({ aop: 1, bop: 1, nm: 1 }); ride(w, true, b === 'same' ? 'lo' : b); }, fail: function (v) { set({ aop: 1, bop: 1, nm: 1 }); var q = this.o[v || 0][2]; ride(w, false, q === 'same' || !q ? (b === 'lo' ? 'hi' : 'lo') : q); } };
      var z = Math.abs(cost(d.hi, n) - cost(d.lo, n)), end = { ok: both(d, n) + (z ? ' ' + w.who + ' saves ' + sar(z) + '.' : ' For ' + un(d, n) + ', it makes no difference.') };
      return h === 2 ? [costStep(d, D.list(d)[0], w), costStep(d, D.list(d)[1], w), adv, end] : [adv, end];
    },
    wrong: function (w) {
      var d = w.d = deal_(w.k), n; do n = R(2, 12); while (Math.abs(n - d.cx) < 2); w.n = n; w.who = pick(NAMES); var b = D.best(d, n), bad = d[b === 'hi' ? 'lo' : 'hi'], good = d[b], z = cost(bad, n) - cost(good, n); show(d); people([{ x: n, n: w.who, c: bad.c }]);
      w.story = '<span class="q">' + w.who + ' did not ask you. ' + w.who + ' chose ' + nm(bad) + ' for ' + un(d, n) + '.</span>' + offers(d);
      return [{ goal: 'How much did the bad choice cost ' + w.who + '?', coach: w.help ? 'Work out both costs for ' + un(d, n) + '. The gap is the money that ' + w.who + ' lost.' : '', o: opts(sar(z), [[sar(cost(bad, n)), 'That is all ' + w.who + ' paid. With the better offer, it is ' + sar(cost(good, n)) + '. How much more is that?'], [sar(cost(good, n)), 'That is what the better offer costs. How much more did ' + w.who + ' pay?'], [sar(d.lo.b ? z + d.lo.b : z + d.u), both(d, n) + ' Take away.'], [sar(Math.abs(z - d.u) || z + 2 * d.u), both(d, n) + ' Take away.']]), then: function () { ride(w, false, bad.key); }, fail: function () { ride(w, false, bad.key); } }, { ok: both(d, n) + ' So ' + w.who + ' paid ' + sar(z) + ' too much.' }];
    },
    eq: function (w) {
      var d = w.d = deal_(w.k, { fee: !w.help }); show(d, { aop: 0, bop: 0, nm: 1, day: 0 }); w.story = '<span class="q">' + M(X_) + ' is the number of ' + d.K.many + '. ' + M(Y_) + ' is the cost in SAR.</span>' + offers(d); w.clue = ''; return [builder_(d, d.hi, w), builder_(d, d.lo, w), { ok: 'The price of one ' + d.K.one + ' goes with ' + M(X_) + '. The fee is paid once, so it stands alone' + (d.lo.b ? '.' : '. No fee means it starts at 0.') }];
    },
    cross: function (w) {
      var d = w.d = deal_(w.k), g = d.hi.b - d.lo.b, c = d.lo.m - d.hi.m; show(d); w.story = '<span class="q">' + d.K.place + '</span>' + offers(d); w.clue = w.help === 1 ? M('<span class="x">' + d.lo.m + '<i>x</i></span> ' + (d.lo.b ? '+ ' + d.lo.b + ' ' : '') + '= <span class="x">' + d.hi.m + '<i>x</i></span> + ' + d.hi.b) : '';
      var end = { ok: 'At ' + un(d, d.cx) + ', both cost ' + sar(d.cy) + '. That is the break-even point: a gap of ' + g + ', closing by ' + c + ' each time. ' + g + ' ÷ ' + c + ' = ' + d.cx + '.' };
      if (w.help === 2) return [{ goal: 'Before the first ' + d.K.one + ', how big is the gap?', soft: 1, coach: 'Look at the two starts.', o: opts(sar(g), [[sar(d.hi.m), 'That is a price for one ' + d.K.one + '. Look at the start.'], [sar(d.hi.b + d.lo.b + d.lo.m), 'Compare the two starts: ' + d.hi.b + ' and ' + d.lo.b + '.'], [sar(d.lo.m), 'That is a price for one ' + d.K.one + '. Look at the start.']]), then: function () { set({ gap: 1, gd: 0, gt: 'gap {}' }); } },
        { goal: 'By how much does the gap close with each ' + d.K.one + '?', soft: 1, coach: d.lo.n + ' climbs ' + d.lo.m + '. ' + d.hi.n + ' climbs ' + d.hi.m + '.', o: opts(sar(c), [[sar(d.lo.m), 'The other one climbs too, by ' + d.hi.m + '.'], [sar(d.lo.m + d.hi.m), 'Both climb in the same direction. Take away.'], [sar(g), 'That is the whole gap.']]), then: function () { set({ gap: 0, goDay: 2, rib: 1 }); after(420, function () { set({ gap: 1, gd: 2 }); }); } }, crossStep(d, w), end];
      return [crossStep(d, w), end];
    },
    say: function (w) {
      var d = w.d = deal_(w.k); show(d); w.story = offers(d); if (w.help === 2) set({ goDay: 12, rib: 0 }); return [sayStep(d, w, w.help === 2), { ok: adviceText(d) }];
    },
    sides: function (w) {
      var d, L; do { d = deal_(w.k); L = []; while (L.length < 4) { var n = R(1, 12); if (L.indexOf(n) < 0 && n !== d.cx) L.push(n); } } while (!L.some(function (n) { return n < d.cx; }) || !L.some(function (n) { return n > d.cx; })); L.sort(function (a, b) { return a - b; });
      w.d = d; show(d); if (w.help) set({ cx: d.cx, meet: 1, mt: 1 }); var N = NAMES.slice(); w.who4 = L.map(function (n) { return { n: n, name: N.splice(R(0, N.length - 1), 1)[0] }; }); people(w.who4.map(function (q) { return { x: q.n, n: q.name }; })); w.story = offers(d);
      function done(v) { set({ goDay: 12, rib: 1, ln: 1, cx: d.cx, meet: 1, mt: 1, joy: 1 }); people(w.who4.map(function (q, i) { var b = D.best(d, q.n); return { x: q.n, n: q.name, c: d[b].c, sad: v && v[i] !== b ? 1 : 0 }; })); }
      return [{ goal: 'Send each customer to the cheaper offer.', who: w.who4, btn: 'Send them in', coach: w.help ? 'They cost the same at ' + un(d, d.cx) + '. Who is before that, and who is after it?' : 'Where does the answer change?', test: function (v) { for (var i = 0; i < 4; i++) { var b = D.best(d, w.who4[i].n); if (v[i] !== b) return w.who4[i].name + ' needs ' + un(d, w.who4[i].n) + '. ' + both(d, w.who4[i].n) + ' So ' + nm(d[b]) + ' is better.'; } return ''; }, then: done, fail: done }, { ok: adviceText(d) }];
    },
    half: function (w) {
      var d = w.d = deal_(w.k, { half: 1 }), f = Math.floor(d.cx), g = f + 1; show(d); w.story = offers(d); function line(a, b, n1, n2) { return un(d, n1) + ' or fewer: ' + nm(a) + '<br>' + un(d, n2) + ' or more: ' + nm(b); } function z() { graph(d, { mt: 1, zoom: 1 }); }
      return [{ goal: 'The two costs are equal at ' + d.cx + ' ' + d.K.many + '. ' + ({ skate: 'You can\'t go half a time.', shirt: 'You can\'t print half a shirt.' }[d.k] || 'You can only pay for whole ' + d.K.many + '.') + ' What is your advice?', wide: 1, coach: w.help ? 'Test ' + f + ', and then test ' + g + '.' : '',
        o: [[line(d.lo, d.hi, f, g)], [line(d.hi, d.lo, f, g), 'Test ' + un(d, f) + '. ' + both(d, f)], [line(d.lo, d.hi, g, g + 1), 'Test ' + un(d, g) + '. ' + both(d, g)], ['It never makes a difference', 'Test ' + un(d, f) + '. ' + both(d, f)]], then: z, fail: z }, { ok: 'At ' + un(d, f) + ', ' + both(d, f) + ' At ' + un(d, g) + ', ' + both(d, g) + ' The answer changes between them.' }];
    },
    never: function (w) {
      var d, C; do { d = deal_(w.k); C = D.third(d, 'never'); } while (!C); w.d = d; w.C = C; D.scale(d, Math.max(cost(C, 12), d.top)); show(d, { C: C, cop: 1 }); w.story = offers(d, [C]); var L = C.like;
      function z() { graph(d, { cop: 1, meet: 0, paint: 0 }); } function win(o) { for (var n = 1; n <= 12; n++) if (cost(o, n) < cost(other(d, o), n)) return n; }
      return [{ goal: 'Which offer is never the best one?', fix: 1, order: ['A', 'B', 'V'], coach: w.help ? 'Look for two offers with the same price ' + D.per(d) + '. Which one starts higher?' : '', o: [[nm(C), '', 'c']].concat(D.list(d).map(function (o) { var n = o === d.hi ? 12 : win(o); return [nm(o), 'For ' + un(d, n) + ', it is the cheapest of the three.']; })), then: z, fail: z },
        { ok: nm(C) + ' climbs just as fast as ' + nm(L) + ', but it starts ' + sar(C.b - L.b) + ' higher. So it always costs ' + sar(C.b - L.b) + ' more.' }];
    },
    three: function (w) {
      var d, C, n, b, a; do { d = deal_(w.k); C = D.third(d, 'mid'); if (!C) continue; n = R(1, 12); a = [[cost(d.hi, n), d.hi], [cost(d.lo, n), d.lo], [cost(C, n), C]].sort(function (p, q) { return p[0] - q[0]; }); } while (!C || a[0][0] === a[1][0] || (w.mid = w.mid == null ? R(0, 2) > 0 : w.mid) !== (a[0][1] === C)); b = a[0][1]; w.d = d; w.C = C; w.n = n; w.who = pick(NAMES);
      D.scale(d, Math.max(cost(C, 12), d.top)); show(d, { C: C, cop: 1 }); people([{ x: n, n: w.who }]); w.story = customer(d, w) + offers(d, [C]); var all = D.list(d).concat(C), txt = all.map(function (o) { return nm(o) + ' ' + sar(cost(o, n)); }).join(', '); function z() { graph(d, { cop: 1, meet: 0, paint: 0, at: n }); }
      return [{ goal: 'Three offers. What is your advice for ' + w.who + '?', fix: 1, order: ['A', 'B', 'V'], coach: w.help ? 'Work out all three costs for ' + un(d, n) + '.' : '', o: [[nm(b)]].concat(all.filter(function (o) { return o !== b; }).map(function (o) { return [nm(o), 'For ' + un(d, n) + ': ' + txt + '.']; })), then: z, fail: z }, { ok: 'For ' + un(d, n) + ': ' + txt + '. So ' + nm(b) + ' is the cheapest.' }];
    },
    design: function (w) {
      var t = w.want || pick(['fee', 'price']), d; do d = deal_(w.k); while (t === 'price' && d.hi.m >= d.lo.m || d.cx < 3); w.d = d; w.t = t; var k = d.cx, H = Object.assign({}, d.hi), dd = Object.assign({}, d, { hi: H }), key = t === 'fee' ? 'b' : 'm'; H[key] = 0; show(dd); V.live = 1; w.dd = dd;
      function txt() { return offers(Object.assign({}, d, { hi: Object.assign({}, d.hi, { q: t }) })).replace(D.text(d, d.hi), t === 'fee' ? '<b>?</b> SAR ' + d.K.fee + ', then ' + d.hi.m + ' SAR ' + D.per(d) : d.hi.b + ' SAR ' + d.K.fee + ', then <b>?</b> SAR ' + D.per(d)); } w.story = txt();
      function put(v) { H[key] = v; dd.cx = d.lo.m > H.m ? (H.b - d.lo.b) / (d.lo.m - H.m) : 99; }
      return [{ goal: 'You are the boss now. Set the <b>' + (t === 'fee' ? 'fee' : 'price of one ' + d.K.one) + '</b> so that the two offers cost the same at <b>' + un(d, k) + '</b>.', set: [['v', t === 'fee' ? 'Fee, SAR' : 'SAR ' + D.per(d), 0, 0, t === 'fee' ? d.u * 18 : d.lo.m + d.u * 2, d.hi.c, d.u]], btn: 'Open the doors', move: function (v) { put(v.v); },
        coach: w.help ? 'At ' + un(d, k) + ', ' + d.lo.n + ' costs ' + sar(d.cy) + '. Your offer must cost ' + d.cy + ' there too.' : '', test: function (v) { v = v.v; if (v === d.hi[key]) return ''; put(v); var c = cost(H, k); return 'At ' + un(d, k) + ', your offer costs ' + sar(c) + ', and ' + nm(d.lo) + ' costs ' + sar(d.cy) + '. ' + (c > d.cy ? 'Yours is ' + sar(c - d.cy) + ' too much.' : 'Yours is ' + sar(d.cy - c) + ' too little.'); },
        then: function () { put(d.hi[key]); w.story = offers(d); graph(d, { mt: 1 }); }, fail: function (v) { if (v) put(v.v); graph(dd, { mt: 0, meet: 0, paint: 0, at: k }); } }, { ok: 'At ' + un(d, k) + ', both cost ' + sar(d.cy) + '. ' + (t === 'fee' ? 'Without the fee, yours costs ' + k + ' × ' + d.hi.m + ' = ' + k * d.hi.m + '. So the fee is ' + d.cy + ' − ' + k * d.hi.m + ' = ' + d.hi.b + '.' : 'After the fee, ' + sar(d.cy - d.hi.b) + ' is left for ' + un(d, k) + '. ' + (d.cy - d.hi.b) + ' ÷ ' + k + ' = ' + d.hi.m + '.') }];
    },
    full: function (w) {
      var d = w.d = deal_(w.k), L = D.list(d); show(d); w.story = offers(d); w.clue = ''; function sys(f) { return L.map(function (o) { return D.eq(Object.assign({}, o, f(o))); }).join('<br>'); }
      var a = crossStep(d, w), b = sayStep(d, w, true); a.then = function () { w.clue = M(X_ + ' = ' + d.cx); set({ cx: d.cx, meet: 0 }); }; a.fail = function () { w.clue = M(X_ + ' = ' + d.cx); graph(d, { mt: 1 }); }; b.goal = 'So what is your advice?'; b.coach = '';
      return [{ goal: 'Which system is right?', wide: 1, coach: w.help ? 'The price goes with ' + M(X_) + '. The fee stands alone.' : '', o: [[sys(function () { return {}; })], [sys(function (o) { return o.b ? { m: o.b, b: o.m } : {}; }), 'The fee has an ' + M(X_) + ' here. That pays it again for every ' + d.K.one + '.'], [sys(function (o) { return { m: other(d, o).m }; }), 'The prices are with the wrong offers.'], [sys(function (o) { return o.b ? { m: o.m + o.b, b: 0 } : {}; }), 'That adds the fee to the price. You would pay the fee every time.']], then: function () { w.clue = this.o[0][0]; set({ goDay: 1 }); }, fail: function () { w.clue = this.o[0][0]; graph(d, { mt: 1 }); } }, a, b, { ok: adviceText(d) }];
    }
  };
  var WORD = { advise: 'Happy!', wrong: 'Spotted!', eq: 'Built!', cross: 'Break even!', say: 'Wise!', sides: 'All happy!', half: 'Sharp!', never: 'No deal!', three: 'Best deal!', design: 'Open!', full: 'Expert!' };

  /* ---------- one round, step by step ---------- */
  var fresh = 1;
  function deal(r) { var w = { type: r[0], k: r[1], help: r[2] == null ? 0 : r[2], want: r[3], clue: '', story: '' }; V = base(); fresh = 1; if (G) G.w = w; w.steps = MAKE[w.type](w); w.end = w.steps[w.steps.length - 1]; return w; }
  function start(L) { G = { L: L, n: 0, hearts: 3, miss: 0, score: 0, combo: 0, p1: 0, p2: 0, f1: 0, f2: 0 }; $('menu').innerHTML = ''; $('card').hidden = $('stat').hidden = false; next(); }
  function next() {
    var L = G.L, r, k = G.n; EX = null; G.rn = (G.rn || 0) + 1; if (L.duel) { duelDeal(); return; }
    r = L.free ? [L.free, 'any', k < 1 ? 1 : 0] : L.r[k]; deal(r); G.tm = G.t = calm || !L.t ? 0 : L.free ? Math.max(35, L.t - k * 2) : L.t; step(G.w.steps[0]);
  }
  function words(goal, story, clue, coach) { $('goal').innerHTML = goal; $('story').innerHTML = story || ''; $('clue').innerHTML = clue || ''; $('coach').innerHTML = coach || ''; $('work').innerHTML = ''; $('fb').innerHTML = ''; $('fb').className = 'wf'; $('act').innerHTML = ''; $('card').scrollTop = 0; }
  function mark(q) { return /class="A"/.test(q) ? 'A' : /class="B"/.test(q) ? 'B' : /class="V"/.test(q) ? 'V' : 's'; }
  function step(s) {
    var w = G.w, a = $('act'); G.s = s; G.phase = 'play'; G.vals = {}; hud(); words(s.goal, w.story, w.clue, s.coach);
    if (s.o) { var L = s.o.map(function (q, i) { return [q[0], i]; }); if (s.fix) L.sort(function (p, q) { var o = 'ABVs'; return o.indexOf(mark(p[0])) - o.indexOf(mark(q[0])); }); else for (var i = L.length - 1; i > 0; i--) { var j = R(0, i), t = L[i]; L[i] = L[j]; L[j] = t; } L.forEach(function (q) { var b = document.createElement('button'); b.innerHTML = q[0]; b.className = s.wide ? (/class="m"/.test(q[0]) ? 'sy' : 'q') : s.fix ? 'pk ' + mark(q[0]) : ''; b.dataset.i = q[1]; b.onclick = function () { answer(q[1], b); }; a.appendChild(b); }); }
    if (s.set) { s.set.forEach(function (z) { G.vals[z[0]] = z[2]; }); a.innerHTML = '<div class="stps">' + s.set.map(function (z) { return '<div class="st2"><span class="' + z[5] + '">' + z[1] + '</span><button data-k="' + z[0] + '" data-v="-1" aria-label="less">−</button><b aria-live="polite">' + z[2] + '</b><button data-k="' + z[0] + '" data-v="1" aria-label="more">+</button></div>'; }).join('') + '</div><button class="hi" data-go>' + s.btn + '</button>';
      a.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { var z = s.set.filter(function (q) { return q[0] === b.dataset.k; })[0], v = G.vals[z[0]] + b.dataset.v * (z[6] || 1); if (v < z[3] || v > z[4] || G.phase !== 'play') return; G.vals[z[0]] = v; b.parentNode.querySelector('b').textContent = v; if (s.move) s.move(G.vals); A.tone(400 + v / (z[6] || 1) * 22, .05, { v: .035 }); }; }); a.querySelector('[data-go]').onclick = function () { answer(Object.assign({}, G.vals)); }; }
    if (s.build) builder(s, a); if (s.say !== undefined) sayer(s, a, w); if (s.who) sender(s, a, w);
    var f = a.querySelector('button'); if (f && innerWidth > 899) f.focus({ preventScroll: true });
  }
  /* y = [ ]x + [ ]: tap a number and it goes into the marked box */
  function builder(s, a) {
    var K = ['m', 'b'], cur = 0, B = G.vals = { m: null, b: null }, c = s.build.c;
    a.innerHTML = '<div class="bld m">' + Y_ + ' = <button class="slot" data-s="0"></button>' + X_ + ' + <button class="slot" data-s="1"></button></div><div class="chips">' + s.chips.map(function (n) { return '<button data-n="' + n + '">' + n + '</button>'; }).join('') + '</div><button class="hi" data-go>' + s.btn + '</button>';
    function draw() { a.querySelectorAll('.slot').forEach(function (e, i) { var v = B[K[i]]; e.innerHTML = v == null ? '?' : '<span class="' + (i ? c : 'x') + '">' + v + '</span>'; e.className = 'slot' + (i === cur ? ' cur' : '') + (v == null ? '' : ' on'); e.setAttribute('aria-label', (i ? 'number alone' : 'number with x') + (v == null ? ', empty' : ', ' + v)); }); a.querySelector('[data-go]').disabled = B.m == null || B.b == null; }
    a.querySelectorAll('.slot').forEach(function (e, i) { e.onclick = function () { if (G.phase !== 'play') return; cur = i; draw(); }; }); a.querySelectorAll('[data-n]').forEach(function (e) { e.onclick = function () { if (G.phase !== 'play') return; B[K[cur]] = +e.dataset.n; if (B[K[1 - cur]] == null) cur = 1 - cur; A.tone(520, .05, { v: .04 }); draw(); }; });
    a.querySelector('[data-go]').onclick = function () { answer(Object.assign({}, B)); }; draw();
  }
  /* the advice as a sentence with missing parts */
  function sayer(s, a, w) {
    var d = w.d, B = G.vals = { n: s.say == null ? 1 : s.say, f: null, g: null, e: null }, L = D.list(d);
    function row(k, t) { return '<div class="sy2"><p>' + t + '</p><div>' + L.map(function (o) { return '<button class="pk ' + o.c + '" data-r="' + k + '" data-c="' + o.key + '"><b class="' + o.c + '">' + o.s + '</b></button>'; }).join('') + (k === 'e' ? '<button class="pk s" data-r="e" data-c="same">Same</button>' : '') + '</div></div>'; }
    var num = '<b class="nn">' + B.n + '</b>'; a.innerHTML = (s.say == null ? '<div class="stps"><div class="st2"><span class="x">Changes at</span><button data-v="-1" aria-label="less">−</button><b class="nn" aria-live="polite">1</b><button data-v="1" aria-label="more">+</button></div></div>' : '') + row('f', 'Fewer than ' + num + ' ' + d.K.many) + row('g', 'More than ' + num + ' ' + d.K.many) + row('e', 'Exactly ' + num) + '<button class="hi" data-go disabled>' + s.btn + '</button>';
    a.querySelectorAll('[data-v]').forEach(function (b) { b.onclick = function () { var n = B.n + +b.dataset.v; if (n < 1 || n > 12 || G.phase !== 'play') return; B.n = n; a.querySelectorAll('.nn').forEach(function (e) { e.textContent = n; }); A.tone(400 + n * 22, .05, { v: .035 }); }; });
    a.querySelectorAll('[data-r]').forEach(function (b) { b.onclick = function () { if (G.phase !== 'play') return; B[b.dataset.r] = b.dataset.c; a.querySelectorAll('[data-r="' + b.dataset.r + '"]').forEach(function (q) { q.setAttribute('aria-pressed', q === b); }); a.querySelector('[data-go]').disabled = !B.f || !B.g || !B.e; A.tone(520, .05, { v: .04 }); }; }); a.querySelector('[data-go]').onclick = function () { answer(Object.assign({}, B)); };
  }
  function sender(s, a, w) {
    var d = w.d, B = G.vals = [null, null, null, null], L = D.list(d);
    a.innerHTML = s.who.map(function (q, i) { return '<div class="sy2 one"><p>' + q.name + ': <b>' + un(d, q.n) + '</b></p><div>' + L.map(function (o) { return '<button class="pk ' + o.c + '" data-r="' + i + '" data-c="' + o.key + '"><b class="' + o.c + '">' + o.s + '</b></button>'; }).join('') + '</div></div>'; }).join('') + '<button class="hi" data-go disabled>' + s.btn + '</button>';
    a.querySelectorAll('[data-r]').forEach(function (b) { b.onclick = function () { if (G.phase !== 'play') return; var i = +b.dataset.r; B[i] = b.dataset.c; V.ppl[i].c = d[B[i]].c; a.querySelectorAll('[data-r="' + i + '"]').forEach(function (q) { q.setAttribute('aria-pressed', q === b); }); a.querySelector('[data-go]').disabled = B.some(function (q) { return !q; }); A.tone(520, .05, { v: .04 }); }; }); a.querySelector('[data-go]').onclick = function () { answer(B.slice()); };
  }
  function answer(v, b) {
    var s = G.s; if (G.phase !== 'play') return; s.v = v;
    if (s.o) { if (!v) { b.className += ' ok'; pass(s); } else { b.className += ' no'; s.why = s.o[v][1]; if (s.soft) { b.disabled = true; A.bad(); note(s.why, ''); } else fail(s, v); } return; }
    var y = s.test(v); if (!y) pass(s, v); else { s.why = y; if (s.soft) { if (s.slip) s.slip(v); A.bad(); note(y, ''); } else fail(s, v); }
  }
  function note(h, c) { $('fb').className = 'wf ' + (c || ''); $('fb').innerHTML = '<p>' + h + '</p>'; }
  function pass(s, v) {
    G.phase = 'move'; if (s.slip) V.d = G.w.d; if (s.then) s.then(v); A.tone(660, .12); var w = G.w, nx = w.steps[w.steps.indexOf(s) + 1]; $('clue').innerHTML = w.clue;
    if (nx && nx !== w.end) { after(V.goDay ? 1100 : 800, function () { step(nx); }); return; } after(w.type === 'advise' || w.type === 'wrong' ? w.n * 130 + 700 : 1100, function () { finish(true, w.end.ok); });
  }
  function after(ms, f) { var g = G, k = g ? g.rn : 0; setTimeout(function () { if (G && G === g && G.rn === k) f(); }, ms); }
  function fail(s, v) { G.phase = 'move'; if (s.fail) s.fail(v); $('clue').innerHTML = G.w.clue; finish(false, s.why); }
  function finish(ok, h) {
    G.phase = 'show'; G.ok = ok; $('act').innerHTML = ''; $('coach').innerHTML = ''; if (ok) A.good({ streak: G.combo + 1, word: WORD[G.w.type] }); else A.bad();
    if (ok) { G.combo++; G.score += 10 + 5 * Math.min(6, G.combo - 1) + (G.tm ? Math.ceil(G.t / 15) : 0); } else { G.miss++; G.hearts--; G.combo = 0; } $('goal').innerHTML = ok ? 'That\'s right.' : 'Not this time.'; $('story').innerHTML = G.w.story; note(h, ok ? 'ok' : ''); hud();
    var b = document.createElement('button'); b.className = 'hi'; b.textContent = G.hearts <= 0 ? 'See result' : ok || G.L.free ? 'Next' : 'Try one like it'; b.id = 'nx'; b.onclick = go; $('fb').appendChild(b); b.focus({ preventScroll: true });
    function go() { if (!G) return; if (G.hearts <= 0) { over(false); return; } if (ok || G.L.free) G.n++; if (!G.L.free && G.n >= G.L.r.length) { over(true); return; } next(); }
  }
  /* ---------- two players: which offer is cheaper for this customer? ---------- */
  function duelRound(k) { var d, n; d = deal_(k < 2 ? 'skate' : 'any'); n = Math.random() < .2 && d.cx <= 12 ? d.cx : R(2, 12); var w = { type: 'duel', d: d, n: n, who: pick(NAMES), clue: '' }, b = D.best(d, n); w.right = b === 'same' ? 's' : d[b].c; w.story = customer(d, w) + offers(d); w.ok = both(d, n) + (b === 'same' ? ' They cost the same.' : ''); w.end = { ok: w.ok }; w.steps = [w.end]; return w; }
  var DK = ['A', 'B', 's'];
  function duelDeal() { V = base(); fresh = 1; var w = G.w = duelRound(G.n), L = D.list(w.d); G.s = { goal: '' }; G.phase = 'play'; G.tm = 0; show(w.d); people([{ x: w.n, n: w.who }]); hud(); words('Which offer is cheaper for ' + w.who + '?', w.story, '', 'Use your own row. Keys: A, S, D for player 1. J, K, L for player 2. First to 5.');
    $('act').innerHTML = '<div class="dq">' + [1, 2].map(function (p) { return '<div><b>Player ' + p + '</b>' + [L[0].s, L[1].s, 'Same'].map(function (t, i) { return '<button class="pk ' + DK[i] + '" data-p="' + p + '" data-i="' + i + '">' + t + '</button>'; }).join('') + '</div>'; }).join('') + '</div>'; $('act').querySelectorAll('button').forEach(function (b) { b.onclick = function () { buzz(+b.dataset.p, +b.dataset.i); }; }); }
  function buzz(p, i) {
    if (!G || !G.L.duel || G.phase !== 'play' || performance.now() < G['f' + p]) return; var w = G.w;
    if (DK[i] !== w.right) { G['f' + p] = performance.now() + 4000; A.bad(); note('Player ' + p + ' waits 4 seconds. Work out both costs for ' + un(w.d, w.n) + '.', ''); return; }
    G['p' + p]++; G.phase = 'show'; ride(w, true, w.right === 's' ? 'lo' : by(w.d, w.right).key); A.good({ streak: 0 }); $('act').innerHTML = ''; $('coach').innerHTML = ''; $('goal').innerHTML = 'Point to player ' + p + '.'; note(w.ok, 'ok'); hud(); var b = document.createElement('button'); b.className = 'hi'; b.id = 'nx'; b.textContent = 'Next'; b.onclick = function () { G.f1 = G.f2 = 0; G.n++; if (Math.max(G.p1, G.p2) >= 5) over(true); else next(); }; $('fb').appendChild(b); b.focus({ preventScroll: true });
  }
  function hud() { $('hearts').innerHTML = G.L.duel ? '' : [0, 1, 2].map(function (i) { return A.heart(i < G.hearts); }).join(''); $('hearts').setAttribute('aria-label', G.hearts + ' hearts left'); $('score').textContent = G.L.duel ? G.p1 + ' : ' + G.p2 : (G.L.free ? '' : Math.min(G.n + 1, G.L.r.length) + ' / ' + G.L.r.length + ' · ') + G.score + (innerWidth < 500 ? '' : ' pts') + (G.combo > 1 ? ' · ×' + G.combo : ''); $('wave').hidden = !G.tm; }

  /* ---------- the end of the unit: all fifteen games, all the stars, and fireworks ---------- */
  var ALL = ['Shoreline', 'Catch-Up', 'Copy Shop', 'Zoom In', 'Light Trails', 'Lighthouse', 'Swap Shop', 'Package Deal', 'Cancel Out', 'Match Maker', 'Three Roads', 'Desert Count', 'Radar', 'High Ground', 'Break Even'];
  function starsOf(i) { var p = i === 14 ? P : A.get('hw.g' + (61 + i), null), n = 0; if (p && p.stars) for (var k in p.stars) n += p.stars[k] || 0; return Math.min(15, n); }
  function finale(st) {
    var tot = 0, f = $('fin'), n; for (n = 0; n < 15; n++) tot += starsOf(n); idle(); f.hidden = false;
    f.innerHTML = '<div class="fw" aria-hidden="true">' + [[12, 22], [84, 16], [30, 10], [66, 24], [50, 8], [92, 38], [6, 44]].map(function (q, i) { var c = ['#FFC94D', '#FF7FA8', '#5CC8F2', '#8DE070'][i % 4]; return '<div class="bst" style="left:' + q[0] + '%;top:' + q[1] + '%;--d:' + i * .43 + 's">' + Array.from({ length: 14 }, function (_, j) { return '<i style="--a:' + j * 360 / 14 + 'deg;background:' + c + '"></i>'; }).join('') + '</div>'; }).join('') + '</div>'
      + '<div class="end"><p class="wh"><b>Level 5 complete</b></p><div class="st">' + A.stars(st) + '</div><h2>You finished the unit!</h2><div class="par" aria-hidden="true"><div>' + [0, 1].map(function () { return U4Cameo.both.map(function (i) { return '<span>' + U4Cameo(i, 1) + U4Cameo.LIST[i].n + '</span>'; }).join(''); }).join('') + '</div></div><p class="wys"><b>Ways to find it</b>' + U4Cameo.ways.map(function (i) { return '<span>' + U4Cameo(i) + '</span>'; }).join('') + '</p><p class="tot"><b id="cnt">0</b> of 225 stars, from all 15 games</p><div class="cab">' + ALL.map(function (t, i) { var s = starsOf(i); return '<span class="' + (s >= 15 ? 'g' : s ? 'l' : '') + '" title="' + t + '">' + (i + 1) + '<small>' + s + ' ★</small></span>'; }).join('') + '</div><p>A system asks where two things are both true. Now you can use it to decide.</p><div class="bt"><button class="hi" data-z="menu">Menu</button><button data-z="say">Endless advice</button><a class="lk" href="../index.html">All 15 games</a></div></div>';
    var c = 0, go = setInterval(function () { c = Math.min(tot, c + Math.max(1, Math.ceil(tot / 30))); var e = $('cnt'); if (!e || f.hidden) { clearInterval(go); return; } e.textContent = c; if (c >= tot) clearInterval(go); }, 45);
    [0, 700, 1500, 2300].forEach(function (t, i) { setTimeout(function () { if (!f.hidden) { A.party(50); [523, 659, 784, 1046].forEach(function (h, j) { A.tone(h * (1 + i * .12), .25, { at: j * .1 }); }); } }, t); }); set({ joy: 1 });
    f.querySelectorAll('[data-z]').forEach(function (b) { b.onclick = function () { f.hidden = true; f.innerHTML = ''; b.dataset.z === 'menu' ? menu() : launch(FREE.say); }; }); f.querySelector('.hi').focus({ preventScroll: true });
  }

  /* ---------- menus ---------- */
  function off() { $('card').hidden = $('stat').hidden = $('wave').hidden = true; $('tip').textContent = ''; }
  function panel(h, L) { $('menu').innerHTML = '<div class="end">' + h + '</div>'; idle(); $('menu').querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { var a = b.dataset.a; a === 'menu' ? menu() : launch(a === 'again' ? L : LV[LV.indexOf(L) + 1]); }; }); $('menu').querySelector('.hi').focus(); }
  function over(win) {
    if (win) A.party(60); var L = G.L, g = G, i = LV.indexOf(L); G = null; off();
    if (L.duel) { panel('<h2>Player ' + (g.p1 > g.p2 ? 1 : 2) + ' wins</h2><p>' + g.p1 + ' to ' + g.p2 + '</p><div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>', L); return; }
    if (L.free) { var k = 'u4.l15.best.' + L.free, best = A.get(k, 0), nb = g.score > best; if (nb) A.set(k, g.score); panel('<h2>' + (nb ? 'New best!' : 'Out of hearts') + '</h2><p>' + g.score + ' points from ' + (g.n + 1) + ' rounds. Best: ' + Math.max(best, g.score) + '.</p><div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>', L); return; }
    if (!win) { panel('<h2>Out of hearts</h2><p>Work out both costs for the customer\'s own number. The lower one is the better deal.</p><div class="bt"><button class="hi" data-a="again">Try again</button><button data-a="menu">Menu</button></div>', L); return; }
    var st = !g.miss ? 3 : g.miss === 1 ? 2 : 1; idle(); W.lockIn(LOCK[L.id], L.id, function () { EX = null; A.win(L.id, st); A.party(80); if (L.boss) { finale(st); return; } panel('<div class="st">' + A.stars(st) + '</div><h2>' + L.name + ' complete</h2><p>One more line is in your Notebook.</p><div class="bt"><button class="hi" data-a="next">Next: ' + LV[i + 1].name + '</button><button data-a="again">Again</button><button data-a="menu">Menu</button></div>', L); });
  }
  function launch(L) { $('menu').innerHTML = ''; EX = {}; if (L.free || L.duel) { start(L); return; } W.before(L.id, function (tips) { start(L); $('tip').textContent = tips.join(' '); }); }
  function explore() {
    $('menu').innerHTML = ''; fresh = 1; W.explore({ title: 'Explore', say: 'You set the prices. Can you do all three?', set: [['f', 'Fee: × 10 SAR', 6, 0, 15, 'A'], ['a', 'Join visit: × 5 SAR', 2, 0, 5, 'x'], ['b', 'Pay visit: × 5 SAR', 5, 1, 5, 'x']],
      finds: [['Make the answer change at 5 visits', function (v) { return exDeal(v).cx === 5 && v.f > 0; }], ['Make a joining deal that is never cheaper', function (v) { return v.f > 0 && v.a >= v.b; }], ['Make them cross between two whole numbers', function (v) { var c = exDeal(v).cx; return c < 12 && c > 0 && c % 1 > .01; }]],
      sum: 'A bigger fee moves the crossing to more visits. If the climbs are the same, there is no crossing at all.' }, function (play) { EX = null; play ? launch(LV[0]) : menu(); });
  }
  function idle() { V = base(); fresh = 1; var d = { k: 'skate', K: D.K.skate, u: 10, sw: 0, cx: 8, cy: 160, top: 240, st: 40, hi: { n: 'Join', s: 'Join', b: 80, m: 10, c: 'A', key: 'hi' }, lo: { n: 'Pay each time', s: 'Pay', b: 0, m: 20, c: 'B', key: 'lo' } }; show(d, { day: 12, rib: 1, ln: 1, cx: 8, idle: 1, crowd: 1, nm: 0 }); }
  function best(k) { var b = A.get('u4.l15.best.' + k, 0); return b ? ' · best ' + b : ''; }
  function menu() {
    G = null; EX = null; W.close(); off(); idle(); $('fin').hidden = true;
    $('menu').innerHTML = '<div class="mn"><h1>Break Even</h1><p>Which deal is better? It depends on the customer. Give good advice, and watch the money.</p><div class="lv">' + LV.map(function (l, i) { var st = P.stars[l.id] || 0, open = !i || P.done[LV[i - 1].id] || P.done[l.id]; return '<button data-l="' + i + '"' + (open ? '' : ' disabled') + '><b>' + (i + 1) + '. ' + l.name + '</b><small>' + l.d + '</small><span class="st" aria-label="' + st + ' stars">' + A.stars(st) + '</span></button>'; }).join('') + '</div><div class="fr"><button id="exb"' + (W.explored() ? '' : ' class="nw"') + '>Explore the prices (1 minute)</button><button id="nbb">Notebook</button><b>Keep playing:</b>' + ['advise', 'say', 'design'].map(function (k) { return '<button class="hi" data-f="' + k + '">' + FREE[k].name + best(k) + '</button>'; }).join('') + '<button data-f="duel">Fast advice, 2 players</button><label><input type="checkbox" id="calm"' + (calm ? ' checked' : '') + '> Calm (no timer)</label></div>' + A.shelf('Your crab · unit total') + '<p style="margin:14px 0 0;font-size:16px"><a href="index.html">Lesson 15</a></p></div>';
    $('menu').querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { launch(LV[+b.dataset.l]); }; }); $('menu').querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { launch(FREE[b.dataset.f] || DUEL); }; });
    A.shelfOn($('menu'), T); $('exb').onclick = explore; $('nbb').onclick = function () { $('menu').innerHTML = ''; W.notebook(LV.map(function (l) { return [l.id, l.name]; }), menu); }; $('calm').onchange = function () { calm = this.checked; A.set('u4.calm', calm); };
  }
  document.addEventListener('keydown', function (e) { if (!G || e.ctrlKey || e.metaKey || e.repeat) return; var k = e.key.toLowerCase(), i = 'asdjkl'.indexOf(k); if (G.L.duel) { if (i >= 0 && k.length === 1) buzz(i < 3 ? 1 : 2, i % 3); return; } if (G.phase !== 'play') return; if (G.s.o && /^[1-4]$/.test(k)) { var b = $('act').children[+k - 1]; if (b && !b.disabled) b.click(); } if (G.s.build && /^[1-5]$/.test(k)) { var c = $('act').querySelectorAll('[data-n]')[+k - 1]; if (c) c.click(); } });
  $('quit').onclick = menu; $('snd').setAttribute('aria-pressed', A.sound); $('snd').onclick = function () { A.setSound(!A.sound); this.setAttribute('aria-pressed', A.sound); };

  /* ---------- drawing ---------- */
  var Z = {}, CAM = null, box = null, tick = 0, EASE = /^(tow|rib|flat|back|ax|nm|ride|aop|bop|cop|gap|meet|ln|paint|wal|sad|joy|zoom|Ab|Am|Bb|Bm|Cb|Cm|cx)$/;
  function free() { // the part of the screen that no card covers
    var e = !$('card').hidden ? $('card') : document.querySelector('#warm .wc'), W_ = innerWidth, H = innerHeight, side = W_ >= 900 && H > 560; if (side && !$('menu').firstChild && $('fin').hidden) return { x0: 470, x1: W_ - 12, y0: 74, y1: H - 14 };
    if ($('menu').firstChild) return { x0: side ? W_ * .58 : 0, x1: W_, y0: side ? 10 : 6, y1: side ? H * .46 : 118 }; if (!$('fin').hidden) return { x0: 0, x1: W_, y0: H * .5, y1: H }; var r = e ? e.getBoundingClientRect().top : H * .5; return { x0: 4, x1: W_ - 4, y0: $('stat').hidden ? 12 : 56, y1: Math.max(190, r - 4) };
  }
  var GREY = '#F6EBD2', COLS = { A: '#5CC8F2', B: '#8DE070' };
  function frame(now) {
    requestAnimationFrame(frame); var t = now / 1000, dt = Math.min(.05, t - last), k, f = 1 - Math.exp(-dt * 5.5), d = V.d; last = t;
    if (G && G.phase === 'play' && G.tm && !document.hidden) { G.t -= dt; if (G.t <= 0) { G.phase = 'move'; if (G.s.fail) G.s.fail(null); $('clue').innerHTML = G.w.clue; finish(false, 'Out of time. ' + G.w.end.ok); } } if (G) { $('wave').firstElementChild.style.transform = 'scaleX(' + (G.tm ? Math.max(0, G.t / G.tm) : 1) + ')'; $('wave').className = G.tm && G.t < 15 ? 'hot' : ''; }
    if (!d) { T.render(t); return; } if (V.goDay && V.day < V.goDay) V.day = Math.min(V.goDay, V.day + dt * 8); if (V.goDay && V.day > V.goDay) V.day = V.goDay;
    var tg = { Ab: d.hi.b, Am: d.hi.m, Bb: d.lo.b, Bm: d.lo.m, Cb: V.C ? V.C.b : 0, Cm: V.C ? V.C.m : 0 }; for (k in tg) V[k] = tg[k];
    if (fresh) { for (k in V) if (typeof V[k] === 'number' && !(fresh === 2 && /^(Ab|Am|Bb|Bm|cx)$/.test(k) && Z[k] != null)) Z[k] = V[k]; fresh = 0; } if (V.cx == null) V.cx = d.cx;
    for (k in V) if (typeof V[k] === 'number') Z[k] = EASE.test(k) && Z[k] != null && Math.abs(V[k] - Z[k]) > .003 ? Z[k] + (V[k] - Z[k]) * f : V[k]; if (Z.cx > 13 || V.cx > 13) Z.cx = V.cx > 13 ? 13 : Z.cx;
    if (!box || tick++ % 6 === 0) box = free();
    var W_ = innerWidth, H = innerHeight, bw = box.x1 - box.x0, bh = box.y1 - box.y0, F = Z.flat, sm = bw < 500, warm = !!V.pile, one = V.ppl && V.ppl.length === 1 && V.flat < .5 ? V.ppl[0].x : 0, big = one ? Math.max(cost(d.hi, one), cost(d.lo, one), V.C ? cost(V.C, one) : 0, d.hi.b) : 0, hs = 7.4 / d.top * (warm ? .62 : 1), w = V.idle ? 15 : sm ? 16.4 + F * 2 : 17.6 - F * .4, h = V.idle ? 11 : 11 - F * .8, c = { az: -9 * (1 - F), el: 9 * (1 - F), tx: 6.7 - F * (sm ? -.55 : .2), ty: 2, th: 3.5 - F * .35 }; if (V.idle) { c.az = -9 + Math.sin(t * .25) * 5; c.tx = 6; } if (warm) { w = 9; h = 7.5; c.tx = 3; c.th = 2.6; }
    PIC.n = one ? Math.min(12, one + 1) : 12; if (one) { hs = 6 / big; w = Math.max(10, one + (sm ? 12 : 8)); h = 10.4; c.tx = (one + (sm ? 2.6 : .6)) / 2; c.th = 2.35; c.az *= .6; } // close enough to count the notes, up to one visit more than the customer needs
    c.d = Math.max(w * H / (.4617 * bw), h * H / (.4617 * bh)); c.sx = (box.x0 + box.x1) / 2 / W_ - .5; c.sy = .5 - (box.y0 + box.y1) / 2 / H; if (!CAM) CAM = Object.assign({}, c); var g2 = 1 - Math.exp(-dt * 5); for (k in c) CAM[k] += (c[k] - CAM[k]) * g2;
    S.az = CAM.az; S.el = CAM.el; S.dist = CAM.d; S.sx = CAM.sx; S.sy = CAM.sy; S.tx = CAM.tx; S.ty = CAM.ty; S.th = CAM.th;
    PIC.cols = d.sw ? [COLS.B, COLS.A] : [COLS.A, COLS.B]; PIC.cls = d.sw ? ['B', 'A'] : ['A', 'B'];
    if (warm) { PIC._mesh(); PIC.k = 0; PIC.stack(3, 2, V.pile.b, V.pile.m, { u: 10, hs: hs, day: 3, w: 1.8 }, COLS.A); var N = 1; /* one stack for the quick check */ var pp = { u: 10, hs: hs, day: 9, w: 1.8 }; PIC.k = 0; for (var i = 0, y = 0; i < (V.pile.b + V.pile.m) / 10; i++, y += 10) PIC._note(3, 2, y * hs, (y + 10) * hs - .04, 1.8, y < V.pile.b ? COLS.A : '#FFC94D'); PIC.m.count = PIC.k; PIC.m.visible = PIC.k > 0; PIC.m.material.opacity = 1; PIC.m.material.depthWrite = true; PIC.m.instanceMatrix.needsUpdate = true; if (PIC.m.instanceColor) PIC.m.instanceColor.needsUpdate = true; PIC.slab('wl', 1.2, 4.8, -.16, -.03, 2, 1.9, '#FFFDF5', .95); T.label('wt', (V.pile.b + V.pile.m) + ' SAR', 4.6, 2, (V.pile.b + V.pile.m) * hs, 1, 'tag good rt'); T.render(t); return; }
    var p = Object.assign({}, Z, { u: d.u, hs: hs, top: d.top, st: d.st, names: [d.hi.s, d.lo.s, V.C ? V.C.s : ''], day: Z.day, lane: 1, fresh: 0, ride: 0, gap: V.gap ? Z.gap : 0, gt: V.gt, mt: V.mt ? un(d, V.d.cx) : '', my: Z.ln > .1 ? -1.75 : 0, money: sm ? '' : 'SAR', yname: sm ? '' : null, gside: V.gside, mh: V.day < 1 && F < .4 ? .02 : null, nm: Z.nm, paint: Z.paint * (F > .6 ? 1 : 0) }); if (V.day < 1 && F < .5) p.nmx = 0;
    if (one) { p.gup = sm ? 1.25 : .6; if (V.day < 1) p.nml = 1; } // one customer: the gap's number sits on top, and the names wait at the left end
    /* keep the names on the ramps apart */
    var X = p.nmx == null ? Z.day : p.nmx, L = [['nyA', p.Ab + p.Am * X, p.aop], ['nyB', p.Bb + p.Bm * X, p.bop], ['nyC', p.Cb + p.Cm * X, p.cop]].filter(function (q) { return q[2] > .3; }).sort(function (a, b) { return a[1] - b[1]; }), low = -9, gp = sm ? 1.02 : .68; L.forEach(function (q) { var y0 = q[1] * hs + (X < 1 && F < .4 ? .45 : 0), y1 = Math.max(y0, low + gp); p[q[0]] = y1 - q[1] * hs; low = y1; });
    PIC.draw(p); if (one) T.label('dxn', d.K.many + ', x', -1.6, -.6, -1.4, 1, 'an x rt'); PIC.axis(Z.ax * (1 - Math.min(1, Z.ln * 3) * (1 - F)) * (F > .3 && F < .7 ? 0 : 1), F, one || sm && (F < .4 || V.mt) ? '' : d.K.many + ', x', V.meet > .5 && V.mt ? d.cx : -1, one ? null : V.ppl || V.idle ? -1.75 : null);
    if (V.day < 1 && !V.goDay && F < .4 && !V.idle && !V.ex) { var qx = V.ppl && V.ppl.length === 1 ? V.ppl[0].x : V.ppl ? 0 : 6, qo = 1; if (qx) [-.24, .24].concat(V.C ? [0] : []).forEach(function (q, i) { PIC.ask(i, qx + (V.C ? q * 1.3 : q), 1.2, 5.2 - i * .9, qo); }); }
    if (Z.ln > .05 && F < .5) { PIC.lane(d.cx, Z.ln * .92, -.55, 1.35); if (!V.idle) PIC.axis(Z.ln, 0, sm || V.mt ? '' : d.K.many + ', x', V.meet > .5 ? d.cx : -1, -1.55); }
    if (V.crowd) PIC.crowd(8, Math.min(1, (t * .22) % 1.6), 1, { y: -.45, z: 1.15 });
    if (V.idle) T.crab(12, 1.2, (d.lo.b + 12 * d.lo.m) * hs + .1 + Math.abs(Math.sin(t * 3)) * .3 * (Z.joy ? 2 : .4), 0, 1, 2.1);
    if (V.at && F > .5) { T.seg('at', [V.at, 1.92, 0], [V.at, 1.92, d.top * hs], '#F2492B', 1, .9, .06); T.label('atl', un(d, V.at), V.at, 1.9, d.top * hs + .02, F, 'fl'); }
    if (V.ppl && F < .4) V.ppl.forEach(function (q, i) { var one = V.ppl.length === 1, low = one ? -2.15 : 0, /* one customer stands below the floor, so that no money is hidden */ sad = q.sad || (one ? Z.sad : 0), joy = !sad && V.joy, col = q.c ? COLS[q.c] : GREY, py = -.6; PIC.person('c' + i, q.x, { col: col, y: py, z: 1.4, sad: sad, h: low + (joy ? Math.abs(Math.sin(t * 6 + i)) * .5 * Math.max(Z.joy, q.c ? .6 : 0) : 0) });
      T.label('c' + i, q.n, q.x + (one ? .6 : 0), py, one ? low + .75 : 1.8 + i % 2 * .62, 1, 'who' + (one ? ' rt' : '')); if (one) for (var j = 0; j < Math.round(Z.wal); j++) T.block('wal' + j, q.x - .8, py, low + j * .13, low + j * .13 + .1, .5, '#4CB86A', 1); });
    if (V.ride && V.side && F < .4) { var o = d[V.side], u = V.day, hi = o === d.hi; PIC.skater('r' + o.c, u, 1.2, (o.b + o.m * u) * hs + .02, COLS[o.c], 1 - Z.gap * .99, V.day < V.goDay ? Math.atan(o.m * hs) : 0); }
    if (EX && EX.html) { if (!$('exq')) { var n = document.createElement('p'); n.id = 'exq'; var z = document.querySelector('#warm .ex1 .stps'); if (z) z.parentNode.insertBefore(n, z.nextSibling); } if ($('exq') && $('exq').innerHTML !== EX.html) $('exq').innerHTML = EX.html; }
    T.render(t);
  }
  function fit() { T.size(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); } addEventListener('resize', fit); fit();
  window.U4G = { SK: SK, W: W, LOCK: LOCK, get G() { return G; }, get V() { return V; }, deal: deal, duelRound: duelRound, LV: LV, finale: finale };
  menu(); requestAnimationFrame(frame);
})();
