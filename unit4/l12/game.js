/* Desert Count: the Lesson 12 homework game. A herd, a cloth and a gate with two counters. The student says what each part of
   an equation counts, or builds the equation, and only then do the animals walk. A wrong number in front makes an animal with
   the wrong number of legs. Every round is a list of steps. Round types:
     stand  heads and legs behind a cloth: everybody on two legs, and count the legs in the air
     let    what does the letter stand for · term: what does 4c count
     build  put the numbers into the two equations · match: which system tells the story
     fix    Gus's system has a mistake: say what it is, then repair it
     times  "3 times as many", "4 more than": which equation, then how many
     sense  can this be the answer? · full: write it, solve it, say what it means
   help: 2 coached one step at a time (a slip costs nothing) · 1 a hint · 0 none.  Saves as homework game g72. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, Q = U4Story, R = Q.R, pick = Q.pick, L_ = Q.L, KD = Q.KINDS;
  var T = new Tide($('cv'), { nx: 14, ny: 10, layer: $('layer'), alpha: true }), S = T.S, PIC = Herd(T); S.floor = 0; S.hill = 0; S.water = 0;
  var LV = [
    { id: 'L1', name: 'On two legs', d: 'Heads, legs and a trick.', r: [['stand', 'herd', 2], ['stand', 'herd', 1], ['sense', 'herd', 1, 'frac'], ['stand', 'herd', 1], ['stand', 'herd', 0]] },
    { id: 'L2', name: 'Two counters', d: 'Each equation counts one thing.', r: [['let', 'herd', 1], ['build', 'herd', 2], ['term', 'herd', 1], ['build', 'play', 1], ['term', 'any', 0]] },
    { id: 'L3', name: 'Strange animals', d: 'Gus made a mistake. Find it.', r: [['fix', 'herd', 2, 'swap'], ['fix', 'herd', 1, 'mix'], ['times', 'herd', 1, 'times'], ['fix', 'play', 0, 'tot'], ['times', 'herd', 0, 'more']] },
    { id: 'L4', name: 'New stories', d: 'Coins, juice, trips and baskets.', r: [['match', 'coins', 1], ['build', 'juice', 1], ['match', 'road', 0], ['build', 'hoop', 0], ['sense', 'any', 0]] },
    { id: 'L5', name: 'The big count', d: 'Write it, solve it, say it.', boss: true, t: 180, r: [['full', 'play', 1], ['fix', 'any', 0], ['full', 'coins', 0], ['times', 'herd', 0], ['sense', 'any', 0], ['full', 'any', 0]] }];
  var FREE = { stand: { name: 'Endless herds', free: 'stand', t: 80 }, build: { name: 'Endless systems', free: 'build', t: 110 }, fix: { name: 'Endless repairs', free: 'fix', t: 100 } }, DUEL = { name: 'First to call it', duel: true };
  var A = U4Arcade('g72', LV, 'Desert Count', 'desert'), P = A.P, calm = A.get('u4.calm', false), G = null, EX = null, V = null, last = 0;
  function M(s) { return '<span class="m">' + s + '</span>'; } function cap(s) { return s[0].toUpperCase() + s.slice(1); }
  function opts(right, wrong) { var o = [[String(right)]], seen = {}; seen[right] = 1; wrong.forEach(function (w) { if (w && !seen[w[0]]) { seen[w[0]] = 1; o.push([String(w[0]), w[1]]); } }); return o.slice(0, 4); }
  function let_(w, i) { return L_(i ? 'y' : 'x', i ? w.K.b : w.K.a); } function n_(w, i) { return i ? w.K.ny : w.K.nx; } function num(c, v) { return L_(c, v); }
  function ln_(w, i) { return w.kind === 'herd' && i ? 'birds' : n_(w, i); } // what the letter counts: b is for birds, because an o looks like a zero
  function are(n, w, i) { var t = n_(w, i); if (n === 1) t = t.replace(/^(\d) SAR coins/, '$1 SAR coin').replace(/^hours/, 'hour').replace(/^litres/, 'litre').replace(/ostriches/, 'ostrich').replace(/baskets$/, 'basket').replace(/^(camel|adult|student)s$/, '$1'); return (/^\d/.test(t) ? n + ' of the ' + n_(w, i) : n + ' ' + t); }
  function an(n, s) { return n + ' ' + (n === 1 ? s.replace(/ostriches/, 'ostrich').replace(/camels/, 'camel') : s); }
  function both(w) { return are(w.x, w, 0) + ' and ' + are(w.y, w, 1); }

  /* ---------- quick checks: what each level takes for granted ---------- */
  var SK = {
    heads: { tip: 'Every animal has one head. So the number of heads is the number of animals.', make: function () { var c = R(1, 3), o = c + R(1, 3), n = c + o; return { q: 'Make a herd with ' + n + ' heads. ' + c + (c === 1 ? ' is a camel.' : ' are camels.'), set: [['c', 'Camels', 0, 0, 6, 'x'], ['o', 'Ostriches', 0, 0, 7, 'y']], want: { c: c, o: o }, why: function (v) { return v.o === n ? 'Camels have heads too. That herd has ' + (v.c + v.o) + ' heads.' : v.c !== c ? 'You need ' + c + (c === 1 ? ' camel.' : ' camels.') : SK.heads.tip; } }; } },
    half: { tip: 'If each camel lifts 2 legs, divide the legs in the air by 2.', make: function () { var k = R(3, 7); return { q: 2 * k + ' legs are in the air. Each camel lifts 2 legs. How many camels are there?', o: opts(k, [[2 * k, 'That is the number of legs. Each camel lifts 2.'], [4 * k, 'You multiplied. How many 2s are in ' + 2 * k + '?'], [2 * k - 2, 'Divide by 2. Don\'t take away 2.']]) }; } },
    each: { tip: 'If one ticket costs 25 SAR, then a tickets cost 25 times a. We write 25a.', make: function () { var p = pick([15, 20, 25, 30]), a = M('<span class="x">a</span>'); return { q: 'One ticket costs ' + p + ' SAR. How much do ' + a + ' tickets cost?', o: opts(M(p + '<span class="x">a</span>'), [[M(p + ' + <span class="x">a</span>'), 'That adds the number of tickets to the price of one. Try it with 3 tickets.'], [M('<span class="x">a</span>'), 'That is the number of tickets, not the money.'], [M('<span class="x">a</span> ÷ ' + p), 'More tickets cost more. So multiply.']]) }; } },
    put: { tip: 'A number next to a letter means times. 4c is 4 times c.', make: function () { var c = R(2, 7), k = R(3, 5); return { q: M('<span class="x">c</span> = ' + c) + '. What is ' + M(k + '<span class="x">c</span>') + '?', o: opts(k * c, [[+('' + k + c), k + 'c means ' + k + ' times c. Don\'t write the numbers side by side.'], [k + c, k + 'c means ' + k + ' times c, not ' + k + ' plus c.']]) }; } },
    times: { tip: '3 times as many means multiply. 3 more means add.', make: function () { var a = R(4, 7), k = R(2, 3); return { q: 'There are ' + a + ' ostriches. There are ' + (k === 2 ? 'twice' : '3 times') + ' as many camels. How many camels?', o: opts(k * a, [[a + k, 'That is ' + k + ' more. ' + (k === 2 ? 'Twice' : '3 times') + ' as many means multiply.'], [a, 'That is the number of ostriches.']]) }; } },
    speed: { tip: 'At 90 km/h, every hour adds 90 km. So multiply the speed by the hours.', make: function () { var s = pick([60, 80, 90, 100]), h = R(2, 4); return { q: 'A car drives at ' + s + ' km/h for ' + h + ' hours. How far does it go?', o: opts(s * h + ' km', [[(s + h) + ' km', 'Every hour adds ' + s + ' km. So multiply.'], [s + ' km', 'That is only 1 hour.']]) }; } },
    take: { tip: 'Take away the same letters: 4c take away 2c is 2c. Then take away the totals too.', make: function () { var c = R(2, 5), o = R(2, 6), n = c + o, C = '<span class="x">c</span>', O = '<span class="y">b</span>', v = 4 * c + 2 * o; return { q: 'Take ' + M('2' + C + ' + 2' + O + ' = ' + 2 * n) + ' from ' + M('4' + C + ' + 2' + O + ' = ' + v) + '. What is left?', o: opts(M('2' + C + ' = ' + (v - 2 * n)), [[M('2' + C + ' = ' + v), 'Take away the totals as well: ' + v + ' − ' + 2 * n + '.'], [M('6' + C + ' = ' + (v + 2 * n)), 'You added. Take away.'], [M('2' + C + ' + 4' + O + ' = ' + (v - 2 * n)), '2b take away 2b is nothing.']]) }; } }
  };
  /* ---------- after each level: three questions, then a line for the Notebook ---------- */
  var C_ = '<span class="x">c</span>', O_ = '<span class="y">b</span>';
  var LOCK = {
    L1: { items: [
      function () { var w = Q.make('herd', { max: 10 }); return { q: w.n + ' animals all stand on two legs. How many legs are on the ground?', o: opts(2 * w.n, [[4 * w.n, 'Then every animal would have 4 legs down.'], [w.n, 'Each one stands on 2 legs.']]), yes: 'Yes. 2 for each head.' }; },
      { q: 'The herd is on two legs. Whose legs are in the air?', o: [['Only the camels\''], ['Only the ostriches\'', 'An ostrich has 2 legs, and it is standing on both.'], ['Some of each', 'An ostrich has no legs left to lift.']], yes: 'Yes. Each camel lifts 2.' },
      { q: 'Marcus counts 8 heads and 21 legs. What do you tell him?', o: [['Count again. That can\'t be right.'], ['There are 2 camels.', '2 camels and 6 ostriches have 20 legs.'], ['There are two and a half camels.', 'What would half a camel look like?']], yes: 'Yes. 5 legs in the air can\'t be shared out in 2s.' }], say: 'Put every animal on two legs. The legs that are left over belong to the camels, 2 each. If the answer is not a whole animal, somebody counted wrong.' },
    L2: { items: [
      { q: 'What does ' + M(C_) + ' stand for in ' + M(C_ + ' + ' + O_ + ' = 10') + '?', o: [['The number of camels'], ['Camels', 'A letter stands for a number, not for a thing.'], ['The legs of a camel', 'Those are always 4. We don\'t need a letter for that.']], yes: 'Yes. It is a number that we don\'t know yet.' },
      { q: 'Why does the legs equation have a 4 in it?', o: [['Each camel adds 4 legs'], ['There are 4 camels', 'We don\'t know that yet. The 4 is there for any herd.'], ['There are 4 animals', 'The number of animals is in the other equation.']], yes: 'Yes. The number in front says what one of them adds.' },
      { q: 'One equation has the total 160 SAR. What must every other part of it be?', o: [['An amount of money'], ['A number of tickets', 'You can\'t add tickets and get riyals.'], ['A price', 'The price of one ticket is only the number in front.']], yes: 'Yes. Every part counts the same thing as the total.' }], say: 'One equation counts how many there are. The other counts what they add up to. In each equation, every part counts the same thing.' },
    L3: { items: [
      { q: M('4' + C_ + ' + ' + O_ + ' = 26') + ' is meant to count legs. What is wrong?', o: [['Each ostrich gets only 1 leg'], ['Each camel gets 4 legs', 'That is right. A camel has 4 legs.'], ['The total should be heads', 'It is meant to count legs, so the total is legs.']], yes: 'Yes. b alone is a number of birds. It should be 2b.' },
      { q: 'There are 5 times as many camels as ostriches. Which number is bigger, ' + M(C_) + ' or ' + M(O_) + '?', o: [[M(C_)], [M(O_), 'There are more camels.'], ['You can\'t tell', '5 times as many camels means more camels.']], yes: 'Yes. So you multiply the smaller one: ' + M(C_ + ' = 5' + O_) + '.' },
      { q: 'How can you test an equation like ' + M(C_ + ' = 5' + O_) + '?', o: [['Put in numbers that fit the story'], ['Read it aloud', 'Reading it aloud is how people get it the wrong way round.'], ['Look for the word "times"', 'That tells you to multiply, but not which letter.']], yes: 'Yes. 1 ostrich and 5 camels: 5 = 5 × 1.' }], say: 'I test an equation with numbers. In the legs equation, the number in front is how many legs that animal has. For "3 times as many camels", I multiply the ostriches: c = 3b.' },
    L4: { items: [
      { q: 'A trip has two parts. Which of these can you add up?', o: [['Hours and hours'], ['Hours and kilometres', 'They are different things.'], ['The two speeds', '110 km/h and 30 km/h do not make 140 km/h. They are not driving both at once.']], yes: 'Yes. Hours add up. Kilometres add up too.' },
      function () { var w = Q.make('hoop'); return { q: M('2<span class="x">x</span> + 3<span class="y">y</span> = ' + w.v) + '. What does ' + w.v + ' count?', o: [['Points'], ['Baskets', 'x and y count baskets. The 2 and the 3 turn them into points.'], ['Games', 'There is only one game in this story.']], yes: 'Yes. So 2x and 3y are points too.' }; },
      { q: '1 litre of guava costs 5 SAR. ' + M('<span class="y">g</span>') + ' is the number of litres. What goes in the money equation?', o: [[M('5<span class="y">g</span>')], [M('<span class="y">g</span>'), 'That is litres, not money.'], [M('5'), 'That is the price of 1 litre only.']], yes: 'Yes. 5 for each litre.' }], say: 'In a new story, I find the two totals first. I ask: what is this a total of? Then every part of that equation counts the same thing.' },
    L5: { items: [
      { q: 'You solve a system and get ' + M('<span class="x">a</span> = 7') + '. Are you finished?', o: [['No. Find the other number, and say what they mean.'], ['Yes', 'The question was not "what is a?". What did the story ask?'], ['No. Draw a graph.', 'You don\'t need one. But is 7 the answer to the story?']], yes: 'Yes. Then check that it makes sense.' },
      { q: 'Which answer can be right?', o: [['2.5 hours on the highway'], ['2.5 ostriches', 'You can\'t have half an ostrich.'], ['−2 tickets', 'You can\'t have fewer than 0 tickets.']], yes: 'Yes. Time does not have to be a whole number.' },
      { q: 'How do you check your answer?', o: [['Put it into both facts of the story'], ['Put it into one equation', 'A wrong answer can fit one of them. Check both.'], ['Solve it again in the same way', 'You might make the same mistake again.']], yes: 'Yes. It must fit both facts.' }], say: 'Name the letters. Write one equation for each total. Solve. Then say the answer in words, and check that it fits both facts and makes sense.' }
  };

  /* ---------- the picture for a round ---------- */
  function base() { return { view: 'gate', kind: 'herd', op: 1, n: 6, c: 2, v: 16, cloth: 1, pair: 0, air: 0, join: 0, up: 0, lit: 0, hop: 0, m: 0, board: 1, cl: 4, ol: 2, tl: 0, many: 1, k: 3, per: 2 }; }
  V = base(); function set(o) { for (var k in o) V[k] = o[k]; }
  function cloth(n, v, c) { set({ view: 'cloth', n: n, v: v, c: c }); } function gate(w) { set({ view: 'gate', kind: w.kind, w: w, list: Herd.line(w.K.k[0], w.x, w.K.k[1], w.y), val: Q.val(w), m: 0 }); }
  function reveal() { set({ pair: 1, air: 1, join: 1, up: 1, lit: 1 }); after(700, function () { set({ cloth: 0 }); }); after(1300, function () { set({ hop: 1 }); }); after(2300, function () { set({ hop: 0, up: 0, lit: 0 }); }); }
  function parade(w, a, b) { gate(w); if (a != null) { var o = {}; o[w.K.k[0]] = a; o[w.K.k[1]] = b; V.val = o; if (w.kind === 'herd') V.legs = { camel: Math.min(6, a), ostrich: Math.min(6, b) }; } V.mGo = w.n; }
  var W = U4Warm({ key: 'l12', get: A.get, set: A.set, good: function () { A.good({ streak: 0 }); }, bad: A.bad, skills: SK, need: { L1: ['heads', 'half'], L2: ['put', 'each'], L3: ['times'], L4: ['speed'], L5: ['take'] },
    live: function (v, it) { EX = {}; if (!v) { if (!V.idle) idle(); return; } V = base(); set({ view: 'herd', c: v.c, n: v.c + v.o, soft: 1 }); var h = v.c + v.o, l = 4 * v.c + 2 * v.o; if (!it) EX.html = '<span class="ctr A"><b>' + h + '</b><small>' + (h === 1 ? 'head' : 'heads') + '</small></span><span class="ctr B"><b>' + l + '</b><small>legs</small></span>'; } });

  /* ---------- the steps of each round ----------
     a step: { goal, coach, o: [[text, why wrong], ...] } · { goal, set: [[key, label, start, min, max, class]], btn, test(v) } ·
     { goal, build: 1 or 2 (which equation), chips, btn, test(v) }    test gives '' when right, or the reason
     then(value): what the picture does when it is right · fail(value) when it is wrong · soft: a slip costs nothing */
  function kindOf(k) { return k === 'any' ? pick(['play', 'coins', 'juice', 'road', 'hoop']) : k; }
  function chips(w) { /* five numbers that belong in the equations, and one that does not */ var a = [1, w.p, w.q, w.n, w.v], o = [], ex = [w.p + w.q, w.v - w.n, w.n + w.p, w.v + 1].filter(function (v) { return v > 1 && a.indexOf(v) < 0; })[0]; a.push(ex); a.sort(function (x, y) { return x - y; }).forEach(function (v) { if (o.indexOf(v) < 0) o.push(v); }); return o; }
  function legsOf(w) { return w.K.many === 'SAR' ? 'riyals' : w.K.many === 'km' ? 'kilometres' : w.K.many; }
  /* why is [a]x + [b]y = t not the equation that counts heads (k 1) or legs (k 2)? '' if it is */
  function why(w, k, a, b, t) {
    var K = w.K, one = K.one, many = legsOf(w), A1 = cap(K.n1), B1 = cap(K.m1);
    if (k === 1) { if (a === 1 && b === 1 && t === w.n) return ''; if (a !== 1 || b !== 1) { var z = a !== 1; return (z ? A1 : B1) + ' adds only 1 to the number of ' + one + '. So the number in front of ' + M(let_(w, z ? 0 : 1)) + ' is 1.'; } return t === w.v ? w.v + ' is the number of ' + many + '. This equation counts ' + one + '.' : 'The total number of ' + one + ' is ' + w.n + '.'; }
    if (a === w.p && b === w.q && t === w.v) return ''; if (w.p !== w.q && a === w.q && b === w.p) return 'Swapped! That gives ' + K.n1 + ' ' + unit(w, a) + ', and ' + K.m1 + ' ' + unit(w, b) + '.';
    if (a !== w.p) return A1 + ' adds ' + unit(w, w.p) + ', not ' + a + '.'; if (b !== w.q) return B1 + ' adds ' + unit(w, w.q) + ', not ' + b + '.'; return t === w.n ? w.n + ' is the number of ' + one + '. This equation counts ' + many + '.' : 'The total number of ' + many + ' is ' + w.v + '.';
  }
  function unit(w, n) { var m = legsOf(w); return n + ' ' + (n === 1 ? m.replace(/s$/, '') : m); }
  function sys(w, a, b, t1, t2, a1, b1) { return Q.eq(w, a1 || 1, b1 || 1, t1, 'A') + '<br>' + Q.eq(w, a, b, t2, 'B'); }
  function buildStep(w, k, help) {
    var K = w.K, many = legsOf(w), n = k === 1 ? K.one : many; return { goal: 'Build the equation that counts <b class="' + (k === 1 ? 'A' : 'B') + '">' + n + '</b>.', build: k, chips: chips(w), btn: 'Open the gate', soft: help === 2,
      coach: help === 2 ? (k === 1 ? 'One camel has 1 head. So how much does it add? And one ostrich?' : '1c is just c. Now the legs. How many does 1 camel add? And 1 ostrich?') : help === 1 ? (k === 1 ? 'What does ' + K.n1 + ' add to the number of ' + K.one + '?' : 'What does ' + K.n1 + ' add to the number of ' + many + '?') : '',
      test: function (v) { return why(w, k, v.a, v.b, v.t); }, then: function () { w.clue = (k === 1 ? '' : w.clue + '<br>') + (k === 1 ? Q.e1(w) : Q.e2(w)); if (k === 1) V.mGo = 2; else parade(w); }, fail: function (v) { w.clue = k === 1 ? Q.e1(w) : Q.e1(w) + '<br>' + Q.e2(w); if (k === 1) parade(w); else if (v && v.b != null) parade(w, v.a, v.b); }, slip: function (v) { if (w.kind === 'herd' && k === 2) V.legs = { camel: Math.min(6, v.a), ostrich: Math.min(6, v.b) }; } };
  }
  function matchStep(w, help) {
    var many = legsOf(w), K = w.K, i = w.q === 1 ? 0 : 1, bad = [[sys(w, w.p, w.q, w.v, w.n), 'The totals are swapped. ' + w.n + ' is the number of ' + K.one + ', and ' + w.v + ' is the number of ' + many + '.'], [sys(w, w.q, w.p, w.n, w.v), 'The numbers in front are swapped. ' + cap(K.n1) + ' adds ' + unit(w, w.p) + '.'],
      w.p === 1 ? [sys(w, 1, 1, w.n, w.v), 'Both equations have the same left side, but different totals. A ' + K.who[1] + ' adds ' + unit(w, w.q) + '.'] : [sys(w, w.p, 1, w.n, w.v), 'In the second equation, ' + M(let_(w, 1)) + ' is a number of ' + ln_(w, 1) + ', not of ' + many + '. ' + cap(K.m1) + ' adds ' + unit(w, w.q) + '.']];
    return { goal: 'Which system tells this story?', coach: help ? 'Find the two totals first. ' + cap(K.one) + ' or ' + many + '?' : '', wide: 1, o: [[sys(w, w.p, w.q, w.n, w.v)]].concat(bad) };
  }
  function defs(w) { return '<span class="df">' + M(let_(w, 0)) + ' is the number of ' + w.K.nx + '. ' + M(let_(w, 1)) + ' is the number of ' + ln_(w, 1) + (w.kind === 'herd' ? ' (the ostriches)' : '') + '.</span>'; }

  var MAKE = {
    stand: function (w) {
      Object.assign(w, Q.make('herd', { max: w.help === 2 ? 7 : 10, min: w.help ? 5 : 7 })); var n = w.n, v = w.v, e = v - 2 * n, x = w.x; cloth(n, v, x); w.story = w.text;
      var end = { ok: 'On two legs, ' + 2 * n + ' legs are on the ground. ' + v + ' − ' + 2 * n + ' = ' + e + ' are in the air. Each camel lifts 2, so there ' + (x === 1 ? 'is ' : 'are ') + both(w) + '.' };
      if (w.help === 2) return [{ goal: 'Everybody, stand on two legs! How many legs are on the ground?', coach: 'Each of the ' + n + ' animals stands on 2 legs.', soft: 1, o: opts(2 * n, [[v, 'That is all the legs. The camels are lifting some of theirs.'], [n, 'That is the number of heads. Each one stands on 2 legs.']]), then: function () { set({ pair: 1, air: 1 }); } },
        { goal: 'How many legs are in the air?', coach: 'There are ' + v + ' legs, and ' + 2 * n + ' are on the ground.', soft: 1, o: opts(e, [[v - n, 'Take away the legs on the ground, not the heads.'], [2 * n, 'Those are on the ground.'], [v, 'That is all the legs.']]) },
        { goal: 'So how many camels are there?', coach: 'An ostrich needs both legs to stand. A camel lifts 2.', soft: 1, o: opts(x, [[e, 'That is the number of legs in the air. Each camel lifts 2.'], [w.y, 'That is how many ostriches there are.'], [x + 1, 'Then ' + 2 * (x + 1) + ' legs would be in the air.']]), then: reveal }, end];
      return [{ goal: 'How many camels are behind the cloth?', coach: w.help ? 'Put everybody on two legs. How many legs are left in the air?' : '', set: [['c', 'Camels', 0, 0, 10, 'x']], btn: 'Drop the cloth', test: function (g) { g = g.c; if (g === x) return ''; if (g > n) return 'There are only ' + n + ' heads, so there can\'t be ' + g + ' camels.'; var o = n - g; return g + (g === 1 ? ' camel' : ' camels') + ' and ' + o + (o === 1 ? ' ostrich' : ' ostriches') + ' have ' + (4 * g + 2 * o) + ' legs, not ' + v + '. ' + e + ' legs are in the air, and each camel lifts 2.'; }, then: reveal, fail: reveal }, end];
    },
    let: function (w) {
      Object.assign(w, Q.make(kindOf(w.k))); gate(w); w.story = w.text; w.clue = Q.e1(w); var i = R(0, 1), l = M(let_(w, i)), nm = ln_(w, i), th = nm === 'birds' ? 'bird' : w.K.who[i];
      return [{ goal: 'What does ' + l + ' stand for?', coach: w.help ? 'In algebra, a letter stands for something that you don\'t know yet.' : '', wide: 1, o: [['The number of ' + nm], [cap(nm), 'A letter stands for a number. You can\'t add ' + nm + ' to something, but you can add how many there are.'], ['One ' + th, 'We are asking how many there are. ' + cap(w.K.a === 'c' ? 'one ' + th + ' is not a number.' : 'a letter is a number.')], [cap(w.K.unit[i]), 'You know that already: it is ' + (i ? w.q : w.p) + '. You don\'t need a letter for it.']], then: function () { V.mGo = 2; } }, { ok: l + ' is the number of ' + nm + '. It is a number that you don\'t know yet.' + (nm === 'birds' ? ' We don\'t use o for ostriches, because it looks like a zero.' : '') }];
    },
    term: function (w) {
      var k = kindOf(w.k); Object.assign(w, Q.make(k)); gate(w); w.story = w.text + defs(w); w.clue = Q.e2(w); var i = w.p === 1 ? 1 : w.q === 1 ? 0 : R(0, 1), p = i ? w.q : w.p, t = M(num('B', p) + let_(w, i)), nm = ln_(w, i);
      return [{ goal: 'What does ' + t + ' count?', coach: w.help ? 'Look at the total. It counts ' + legsOf(w) + '. So every part counts ' + legsOf(w) + '.' : '', wide: 1, o: [[cap(w.K.sum[i])], ['The number of ' + nm, 'That is ' + M(let_(w, i)) + ' alone. ' + t + ' is ' + p + ' for each of them.'], [cap(w.K.unit[i]), 'That is the ' + p + ' alone. Then you multiply it by how many there are.'], [/^\d/.test(nm) ? p + ' of the ' + nm : p + ' ' + nm, 'If ' + M(let_(w, i) + ' = 5') + ', then ' + t + ' is ' + 5 * p + '. It is not ' + p + ' of anything.']], then: function () { parade(w); }, fail: function () { parade(w); } }, { ok: cap(i ? w.K.m1 : w.K.n1) + ' adds ' + unit(w, p) + '. So ' + t + ' is ' + w.K.sum[i] + '.' }];
    },
    build: function (w) {
      Object.assign(w, Q.make(kindOf(w.k), { max: w.help === 2 ? 7 : 12 })); gate(w); w.story = w.text + defs(w); w.clue = ''; return [buildStep(w, 1, w.help), buildStep(w, 2, w.help), { ok: 'One equation counts ' + w.K.one + '. The other counts ' + legsOf(w) + '. When they are all through, the counters say ' + w.n + ' and ' + w.v + '.' }];
    },
    match: function (w) {
      Object.assign(w, Q.make(kindOf(w.k))); gate(w); w.story = w.text + defs(w); var s = matchStep(w, w.help); s.then = s.fail = function () { parade(w); }; return [s, { ok: 'The first equation counts ' + w.K.one + '. The second counts ' + legsOf(w) + ': ' + unit(w, w.p) + ' for ' + w.K.n1 + ', and ' + unit(w, w.q) + ' for ' + w.K.m1 + '.' }];
    },
    fix: function (w) {
      var t = w.want || pick(['swap', 'mix', 'tot']), k = kindOf(w.k); if (k === 'coins' && t !== 'tot') k = 'hoop'; Object.assign(w, Q.make(k)); var K = w.K, many = legsOf(w), j = w.p === 1 || w.p === w.q ? 1 : w.q === 1 ? 0 : R(0, 1); // which letter has lost its number
      var a = t === 'swap' ? w.q : t === 'mix' && !j ? 1 : w.p, b = t === 'swap' ? w.p : t === 'mix' && j ? 1 : w.q, t1 = t === 'tot' ? w.v : w.n, t2 = t === 'tot' ? w.n : w.v; w.t = t; w.bad = [a, b, t1, t2];
      w.story = w.text + defs(w); w.clue = sys(w, a, b, t1, t2); if (w.kind === 'herd') { set({ view: 'pair', cl: a, ol: b, tl: 1 }); if (!w.help) set({ cl: 4, ol: 2, tl: 0 }); } else gate(w); w.K = K;
      var one = j ? K.m1 : K.n1, T_ = { swap: 'Two numbers in front are swapped', mix: 'One part does not count ' + many, tot: 'The two totals are swapped' }, chk = { swap: 'Look again: ' + cap(K.n1) + ' adds ' + unit(w, w.p) + ', and ' + (t === 'mix' && !j ? 'the number in front of ' + M(let_(w, 1)) + ' is right.' : w.p + ' is in front of ' + M(let_(w, 0)) + '.'), mix: 'Both letters have the right number in front. Look somewhere else.', tot: 'The total for ' + K.one + ' is ' + w.n + ', and for ' + many + ' it is ' + w.v + '. Those are right.' };
      if (t === 'swap') chk.mix = 'Both parts do count ' + many + '. But they give ' + K.n1 + ' ' + unit(w, w.q) + '.'; if (t === 'tot') chk.mix = 'Every part on the left is right. Look at the totals.';
      var ok = { swap: cap(K.n1) + ' adds ' + unit(w, w.p) + ', and ' + K.m1 + ' adds ' + unit(w, w.q) + '.', mix: M(let_(w, j)) + ' alone is a number of ' + ln_(w, j) + '. ' + cap(one) + ' adds ' + unit(w, j ? w.q : w.p) + '.', tot: w.n + ' is the number of ' + K.one + ', and ' + w.v + ' is the number of ' + many + '.' }, fx = buildStep(w, 2, w.help); fx.goal = 'Repair it. Build the equation that counts <b class="B">' + many + '</b>.'; fx.coach = w.help ? ok[t] : ''; fx.btn = 'Repair it';
      fx.then = function () { w.clue = Q.e1(w) + '<br>' + Q.e2(w); if (w.kind === 'herd') { set({ cl: 4, ol: 2, tl: 1, hop: 1, view: 'pair' }); after(1100, function () { set({ hop: 0 }); }); } else parade(w); }; fx.fail = function (v) { w.clue = Q.e1(w) + '<br>' + Q.e2(w); if (w.kind === 'herd' && v && v.b != null) set({ cl: Math.min(6, v.a), ol: Math.min(6, v.b), tl: 1 }); }; fx.slip = function (v) { if (w.kind === 'herd') set({ cl: Math.min(6, v.a), ol: Math.min(6, v.b), tl: 1 }); };
      return [{ goal: 'Gus wrote this system. What is wrong with it?', coach: w.help === 2 ? 'These are the animals that Gus\'s equation makes. Look at their legs.' : w.help ? 'Look at the animals that his equation makes. Then ask what each part counts.' : '', wide: 1, soft: w.help === 2, o: [[T_[t]]].concat(['swap', 'mix', 'tot'].filter(function (q) { return q !== t; }).map(function (q) { return [T_[q], chk[q]]; })), then: function () { if (w.kind === 'herd') set({ cl: a, ol: b, tl: 1 }); }, fail: function () { w.clue = Q.e1(w) + '<br>' + Q.e2(w); if (w.kind === 'herd') set({ cl: a, ol: b, tl: 1 }); this.why = this.why + ' ' + ok[t]; } }, fx, { ok: ok[t] + ' Now each equation counts one thing.' }];
    },
    times: function (w) {
      var t = w.want || pick(['times', 'more']), sw = R(0, 1), big = sw ? 'ostriches' : 'camels', small = sw ? 'camels' : 'ostriches', b = M(sw ? O_ : C_), s = M(sw ? C_ : O_), bi = sw ? O_ : C_, si = sw ? C_ : O_, k, y, x; do { k = t === 'times' ? R(2, 4) : R(2, 5); y = R(1, 4); x = t === 'times' ? k * y : y + k; } while (x + y > 10 || y === k || x === y + k && t === 'times' || y === 1 && t === 'times' && k < 3 || k * y === y + k);
      if (t === 'times' && sw) { sw = 0; big = 'camels'; small = 'ostriches'; b = M(C_); s = M(O_); bi = C_; si = O_; } Object.assign(w, { kind: 'herd', K: KD.herd, p: 4, q: 2, t: t, kk: k, sw: sw, big: x, small: y, n: x + y }); w.x = sw ? y : x; w.y = sw ? x : y; w.v = 4 * w.x + 2 * w.y; w.clue = '';
      var many = k === 2 ? 'twice' : k + ' times', ex = y > 1 ? y : 2, exb = t === 'times' ? k * ex : ex + k; w.story = t === 'times' ? 'There are ' + many + ' as many ' + big + ' as ' + small + '.' : 'There are ' + k + ' more ' + big + ' than ' + small + '.'; w.story += defs(w); if (t === 'times') set({ view: 'twice', k: y, many: 1, per: k }); else set({ view: 'pair', cl: 4, ol: 2, tl: 0 });
      var test = 'Test it with ' + ex + ' ' + small + '. Then there are ' + exb + ' ' + big + ', and ', right = t === 'times' ? M(bi + ' = ' + k + si) : M(bi + ' = ' + si + ' + ' + k), all = t === 'times' ? [[M(k + bi + ' = ' + si), test + k + ' × ' + exb + ' is not ' + ex + '.'], [M(bi + ' = ' + si + ' + ' + k), 'That says ' + k + ' more, not ' + many + ' as many.'], [M(bi + ' + ' + si + ' = ' + k), 'That says there are ' + k + ' animals in total.']] : [[M(si + ' = ' + bi + ' + ' + k), test + exb + ' + ' + k + ' is not ' + ex + '. That gives more ' + small + '.'], [M(bi + ' = ' + k + si), 'That says ' + many + ' as many, not ' + k + ' more.'], [M(bi + ' + ' + si + ' = ' + k), 'That says there are ' + k + ' animals in total.']];
      function show() { if (t === 'times') set({ many: y }); else set({ view: 'herd', n: w.n, c: w.x }); }
      var st = [{ goal: 'Which equation says that?', coach: w.help ? 'The letters are numbers. Try it with ' + ex + ' ' + small + '. How many ' + big + ' are there?' : '', o: [[right]].concat(all), then: function () { w.clue = right; }, fail: function () { w.clue = right; show(); } }];
      st.push({ goal: 'There are ' + w.n + ' heads. How many ' + big + ' are there?', coach: w.help ? 'The other equation counts heads: ' + M(C_ + ' + ' + O_ + ' = ' + w.n) + '. Swap ' + b + ' for ' + (t === 'times' ? M(k + si) : M(si + ' + ' + k)) + '.' : '', set: [['g', cap(big), 0, 0, 10, sw ? 'y' : 'x']], btn: 'Call the herd', test: function (v) { v = v.g; if (v === x) return ''; var o = w.n - v; if (v === y) return y + ' is the number of ' + small + '.'; return o < 0 ? 'There are only ' + w.n + ' heads.' : an(v, big) + ' and ' + an(o, small) + ' make ' + w.n + ' heads. But ' + (t === 'times' ? v + ' is not ' + many + ' ' + o : v + ' is not ' + k + ' more than ' + o) + '.'; }, then: function () { w.clue = right + '<br>' + M(C_ + ' + ' + O_ + ' = ' + num('A', w.n)); show(); set({ hop: 1 }); after(1100, function () { set({ hop: 0 }); }); }, fail: function () { w.clue = right + '<br>' + M(C_ + ' + ' + O_ + ' = ' + num('A', w.n)); show(); } });
      return st.concat({ ok: (t === 'times' ? x + ' is ' + many + ' ' + y : x + ' is ' + k + ' more than ' + y) + ', and ' + x + ' + ' + y + ' = ' + w.n + '. So there are ' + x + ' ' + big + ' and ' + an(y, small) + '.' });
    },
    sense: function (w) {
      var t = w.want || pick(['ok', 'frac', 'neg', 'miss', 'half']), k = t === 'half' ? 'road' : t === 'frac' ? (w.k === 'herd' ? 'herd' : pick(['herd', 'play'])) : t === 'neg' ? pick(['herd', 'play']) : w.k === 'herd' ? 'herd' : kindOf('any'); Object.assign(w, Q.make(k, k === 'play' ? { rate: [20, 10] } : {})); w.t = t;
      if (t === 'half' || t === 'frac') { w.x = R(1, 4) + .5; do w.y = R(1, 4) + .5; while (w.y === w.x); } if (t === 'neg') { var d = R(1, 3); w.n = R(4, 8); w.x = w.n + d; w.y = -d; } w.n = w.x + w.y; w.v = w.p * w.x + w.q * w.y; w.text = w.K.text(w); w.gx = w.x; w.gy = w.y; if (t === 'miss') { var up = w.y > 1 ? 1 : -1; w.gx = w.x + up; w.gy = w.y - up; }
      var K = w.K, nm = [K.nx, K.ny], whole = !(w.kind === 'road' || w.kind === 'juice'), sh = function (n) { return String(n).replace('-', '−'); }; w.story = w.text + defs(w); w.clue = '<span class="gs">Gus says: </span>' + M(L_('x', K.a) + ' = ' + sh(w.gx) + ', ' + L_('y', K.b) + ' = ' + sh(w.gy));
      if (w.kind === 'herd') { cloth(Math.round(w.n), Math.round(w.v), w.x); V.nojoin = t === 'neg'; } else { var z = { kind: w.kind, K: K, p: w.p, q: w.q, x: 1, y: 1, n: 2, v: w.p + w.q }; gate(z); if (t === 'half' || t === 'neg' || t === 'frac') V.board = 0; }
      var fits = 'It fits both facts: ' + sh(w.gx) + ' + ' + (w.gy < 0 ? '(' + sh(w.gy) + ')' : sh(w.gy)) + ' = ' + sh(w.gx + w.gy) + ', and the ' + legsOf(w) + ' make ' + sh(w.p * w.gx + w.q * w.gy) + '.', TX = { yes: 'Yes, it can', frac: 'No, you can\'t have part of one', neg: 'No, a number is below 0', miss: 'No, it does not fit the story' }, ans = t === 'ok' || t === 'half' ? 'yes' : t, whyNo = {
        yes: t === 'frac' ? sh(w.gx) + ' ' + nm[0] + '? What would half of one look like?' : t === 'neg' ? sh(w.gy) + ' ' + nm[1] + '? You can\'t have fewer than none.' : 'The number of ' + K.one + ' is right. But count the ' + legsOf(w) + ': ' + w.p + ' × ' + sh(w.gx) + ' + ' + w.q + ' × ' + sh(w.gy) + ' = ' + (w.p * w.gx + w.q * w.gy) + ', not ' + w.v + '.',
        frac: t === 'half' ? 'You can drive for half an hour. Time does not have to be a whole number.' : 'Both numbers are whole.', neg: 'Neither of the numbers is below 0.', miss: t === 'ok' || t === 'half' ? fits : fits + ' But look at the numbers themselves.' };
      var S0 = { goal: 'Can that be the answer?', coach: w.help ? 'Think about real animals. And check both facts.' : '', wide: 1, fix: 1, order: [TX.yes, TX.frac, TX.neg, TX.miss], o: [[TX[ans]]].concat(['yes', 'frac', 'neg', 'miss'].filter(function (q) { return q !== ans; }).map(function (q) { return [TX[q], whyNo[q]]; })) };
      S0.then = S0.fail = function () { if (w.kind === 'herd') { if (t === 'frac') set({ pair: 1, air: 1, join: 1, odd: 1 }); else if (t === 'neg') set({ pair: 1, air: 1 }); else reveal(); } else if (t === 'ok' || t === 'miss') parade(w); else V.mGo = 2; };
      return [S0, { ok: t === 'frac' ? 'You can\'t have ' + sh(w.gx) + ' ' + nm[0] + '. So somebody counted wrong.' : t === 'neg' ? 'You can\'t have ' + sh(w.gy) + ' ' + nm[1] + '. So somebody counted wrong.' : t === 'miss' ? whyNo.yes : t === 'half' ? fits + ' And you can drive for half an hour.' : fits + ' And they are all whole.' }];
    },
    full: function (w) {
      Object.assign(w, Q.make(kindOf(w.k))); gate(w); w.story = w.text + defs(w); w.clue = ''; var K = w.K, i = R(0, 1), g = i ? w.y : w.x, o = i ? w.x : w.y, l = M(let_(w, i)), s = matchStep(w, w.help), many = legsOf(w), p = i ? w.q : w.p; s.goal = 'Write the system. Which one is right?'; s.then = function () { w.clue = sys(w, w.p, w.q, w.n, w.v); }; s.fail = function () { this.then(); parade(w); };
      var lo = Math.min(w.p, w.q), nl = w.p < w.q ? K.ny : K.nx, thing = w.kind === 'road' ? 'drove for ' : '';
      var say = w.kind === 'road' ? 'They drove for ' + are(g, w, i) + '.' : 'There ' + (g === 1 ? 'is ' : 'are ') + are(g, w, i) + '.', wr = [[cap(i ? K.m1 : K.n1) + ' adds ' + unit(w, g) + '.', 'That is ' + p + ', the number in front.'], [(g === 1 ? 'There is ' : 'There are ') + unit(w, g) + ' in total.', 'The total is ' + w.v + '. And ' + l + ' counts ' + K.one + '.'], [w.kind === 'road' ? 'They drove for ' + are(g, w, 1 - i) + '.' : 'There ' + (g === 1 ? 'is ' : 'are ') + are(g, w, 1 - i) + '.', 'That is what ' + M(let_(w, 1 - i)) + ' counts, not ' + l + '.']];
      return [s, { goal: 'Now solve it. What is ' + l + '?', coach: w.help ? 'Multiply the first equation by ' + lo + '. Then take it away. Or use the two-legs trick.' : '', set: [['g', l, 0, 0, 12, '']], btn: 'Check it', test: function (v) { v = v.g; if (v === g) return ''; if (v === o) return o + ' is ' + M(let_(w, 1 - i)) + '. You need ' + l + '.'; var r = w.n - v, a = i ? r : v, b = i ? v : r; return r < 0 ? 'There are only ' + w.n + ' ' + K.one + ' in total.' : 'Then ' + M(let_(w, 1 - i) + ' = ' + r) + ', and the ' + many + ' make ' + (w.p * a + w.q * b) + ', not ' + w.v + '.'; }, then: function () { w.clue += '<br>' + M(let_(w, i) + ' = ' + g); }, fail: function () { this.then(); parade(w); } },
        { goal: 'What does ' + M(let_(w, i) + ' = ' + g) + ' tell you?', coach: '', wide: 1, o: [[say]].concat(wr), then: function () { parade(w); }, fail: function () { parade(w); } }, { ok: (w.kind === 'road' ? 'They drove for ' : 'There ' + (w.x === 1 ? 'is ' : 'are ')) + both(w) + '. ' + w.p + ' × ' + w.x + ' + ' + w.q + ' × ' + w.y + ' = ' + w.v + '.' }];
    }
  };
  var WORD = { stand: 'Hop!', let: 'Yes!', term: 'Counted!', build: 'Open!', match: 'Match!', fix: 'Repaired!', times: 'Spot on!', sense: 'Good sense!', full: 'Full count!' };

  /* ---------- one round, step by step ---------- */
  function deal(r) { var w = { type: r[0], k: r[1], help: r[2] == null ? 0 : r[2], want: r[3], clue: '', story: '' }; V = base(); fresh = 1; if (G) G.w = w; w.steps = MAKE[w.type](w); w.end = w.steps[w.steps.length - 1]; return w; }
  var fresh = 1;
  function start(L) { G = { L: L, n: 0, hearts: 3, miss: 0, score: 0, combo: 0, p1: 0, p2: 0, f1: 0, f2: 0 }; $('menu').innerHTML = ''; $('card').hidden = $('stat').hidden = false; next(); }
  function next() {
    var L = G.L, r, k = G.n; EX = null; G.rn = (G.rn || 0) + 1;
    if (L.duel) { duelDeal(); return; }
    if (L.free === 'stand') r = ['stand', 'herd', k < 1 ? 1 : 0]; else if (L.free === 'build') r = ['build', k < 1 ? 'herd' : 'any', k < 2 ? 1 : 0]; else if (L.free) r = ['fix', k % 2 ? 'any' : 'herd', k < 1 ? 1 : 0]; else r = L.r[k];
    deal(r); G.tm = G.t = calm || !L.t ? 0 : L.free ? Math.max(35, L.t - k * 2) : L.t; step(G.w.steps[0]);
  }
  function words(goal, story, clue, coach) { $('goal').innerHTML = goal; $('story').innerHTML = story || ''; $('clue').innerHTML = clue || ''; $('coach').innerHTML = coach || ''; $('work').innerHTML = ''; $('fb').innerHTML = ''; $('fb').className = 'wf'; $('act').innerHTML = ''; $('card').scrollTop = 0; }
  function step(s) {
    var w = G.w, a = $('act'); G.s = s; G.phase = 'play'; G.vals = {}; hud(); words(s.goal, w.story, w.clue, s.coach);
    if (s.o) { var L = s.o.map(function (q, i) { return [q[0], i]; }); if (s.fix) L.sort(function (x, y) { return s.order.indexOf(x[0]) - s.order.indexOf(y[0]); }); else for (var i = L.length - 1; i > 0; i--) { var j = R(0, i), t = L[i]; L[i] = L[j]; L[j] = t; } L.forEach(function (q) { var b = document.createElement('button'); b.innerHTML = q[0]; if (s.wide) b.className = /<br>/.test(q[0]) ? 'sy' : 'q'; b.dataset.i = q[1]; b.onclick = function () { answer(q[1], b); }; a.appendChild(b); }); }
    if (s.set) { s.set.forEach(function (z) { G.vals[z[0]] = z[2]; }); a.innerHTML = '<div class="stps">' + s.set.map(function (z) { return '<div class="st2"><span class="' + z[5] + '">' + z[1] + '</span><button data-k="' + z[0] + '" data-v="-1" aria-label="less">−</button><b aria-live="polite">' + z[2] + '</b><button data-k="' + z[0] + '" data-v="1" aria-label="more">+</button></div>'; }).join('') + '</div><button class="hi" data-go>' + s.btn + '</button>';
      a.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { var z = s.set.filter(function (q) { return q[0] === b.dataset.k; })[0], v = G.vals[z[0]] + +b.dataset.v; if (v < z[3] || v > z[4] || G.phase !== 'play') return; G.vals[z[0]] = v; b.parentNode.querySelector('b').textContent = v; A.tone(400 + v * 22, .05, { v: .035 }); }; }); a.querySelector('[data-go]').onclick = function () { answer(Object.assign({}, G.vals)); }; }
    if (s.build) builder(s, a, w);
    var f = a.querySelector('button'); if (f && innerWidth > 899) f.focus({ preventScroll: true });
  }
  /* the equation with three boxes: tap a number and it goes into the marked box */
  function builder(s, a, w) {
    var K = ['a', 'b', 't'], cur = 0, B = G.vals = { a: null, b: null, t: null }, col = s.build === 1 ? 'A' : 'B';
    a.innerHTML = '<div class="bld m">' + ['<button class="slot" data-s="0"></button>' + let_(w, 0), ' + <button class="slot" data-s="1"></button>' + let_(w, 1), ' = <button class="slot" data-s="2"></button>'].join('') + '</div><div class="chips">' + s.chips.map(function (n) { return '<button data-n="' + n + '">' + n + '</button>'; }).join('') + '</div><button class="hi" data-go>' + s.btn + '</button>';
    function draw() { a.querySelectorAll('.slot').forEach(function (e, i) { var v = B[K[i]]; e.innerHTML = v == null ? '?' : num(col, v); e.className = 'slot' + (i === cur ? ' cur' : '') + (v == null ? '' : ' on'); e.setAttribute('aria-label', ['number in front of ' + w.K.a, 'number in front of ' + w.K.b, 'total'][i] + (v == null ? ', empty' : ', ' + v)); }); a.querySelector('[data-go]').disabled = K.some(function (k) { return B[k] == null; }); }
    a.querySelectorAll('.slot').forEach(function (e, i) { e.onclick = function () { if (G.phase !== 'play') return; cur = i; draw(); }; }); a.querySelectorAll('[data-n]').forEach(function (e) { e.onclick = function () { if (G.phase !== 'play') return; B[K[cur]] = +e.dataset.n; var k = [1, 2, 0].map(function (d) { return (cur + d) % 3; }).filter(function (q) { return B[K[q]] == null; })[0]; if (k != null) cur = k; A.tone(520, .05, { v: .04 }); draw(); }; });
    a.querySelector('[data-go]').onclick = function () { answer(Object.assign({}, B)); }; draw();
  }
  function answer(v, b) {
    var s = G.s; if (G.phase !== 'play') return; s.v = v;
    if (s.o) { if (!v) { b.className += ' ok'; pass(s); } else { b.className += ' no'; s.why = s.o[v][1]; if (s.soft) { b.disabled = true; A.bad(); note(s.why, ''); } else fail(s); } return; }
    var y = s.test(v); if (!y) pass(s, v); else { s.why = y; if (s.soft) { if (s.slip) s.slip(v); A.bad(); note(y, ''); } else fail(s, v); }
  }
  function note(h, c) { $('fb').className = 'wf ' + (c || ''); $('fb').innerHTML = '<p>' + h + '</p>'; }
  function pass(s, v) {
    G.phase = 'move'; if (s.slip) V.legs = null; if (s.then) s.then(v); A.tone(660, .12); var w = G.w, nx = w.steps[w.steps.indexOf(s) + 1]; $('clue').innerHTML = w.clue;
    if (nx && nx !== w.end) { after(950, function () { step(nx); }); return; } after(V.mGo > 2 ? 900 : w.type === 'stand' ? 1100 : 700, function () { finish(true, w.end.ok); });
  }
  function after(ms, f) { var g = G, k = g ? g.rn : 0; setTimeout(function () { if (G && G === g && G.rn === k) f(); }, ms); }
  function fail(s, v) { G.phase = 'move'; if (s.fail) s.fail(v); $('clue').innerHTML = G.w.clue; finish(false, s.why); }
  function finish(ok, h) {
    G.phase = 'show'; G.ok = ok; $('act').innerHTML = ''; $('coach').innerHTML = ''; if (ok) { A.good({ streak: G.combo + 1, word: WORD[G.w.type] }); } else A.bad();
    if (ok) { G.combo++; G.score += 10 + 5 * Math.min(6, G.combo - 1) + (G.tm ? Math.ceil(G.t / 15) : 0); } else { G.miss++; G.hearts--; G.combo = 0; } $('goal').innerHTML = ok ? 'That\'s right.' : 'Not this time.'; note(h, ok ? 'ok' : ''); hud();
    var b = document.createElement('button'); b.className = 'hi'; b.textContent = G.hearts <= 0 ? 'See result' : ok || G.L.free ? 'Next' : 'Try one like it'; b.id = 'nx'; b.onclick = go; $('fb').appendChild(b); b.focus({ preventScroll: true });
    function go() { if (!G) return; if (G.hearts <= 0) { over(false); return; } if (ok || G.L.free) G.n++; if (!G.L.free && G.n >= G.L.r.length) { over(true); return; } next(); }
  }
  /* ---------- two players: what does this equation count? ---------- */
  function duelRound(k) {
    var kind = k < 2 ? 'herd' : pick(['herd', 'play', 'hoop', 'juice', 'road']), w = Q.make(kind), t = pick(['one', 'many', 'mix']), many = legsOf(w), K = w.K, f = t === 'one' ? [1, 1, w.n] : t === 'many' ? [w.p, w.q, w.v] : pick([[w.p, 1, w.v], [1, w.q, w.v], [w.p, w.q, w.n], [1, 1, w.v]]); w.t = t; w.f = f; w.type = 'duel'; w.clue = Q.eq(w, f[0], f[1], f[2], 'I'); w.names = [cap(K.one), cap(many), 'Mixed up']; w.story = w.text + defs(w);
    w.ok = t === 'one' ? 'Each part is a number of ' + K.one + ', and ' + w.n + ' is the total.' : t === 'many' ? unit(w, w.p) + ' for ' + K.n1 + ', ' + unit(w, w.q) + ' for ' + K.m1 + ', and ' + w.v + ' in total.' : f[2] === w.n ? 'The left side counts ' + many + ', but ' + w.n + ' is the number of ' + K.one + '.' : f[0] === 1 && f[1] === 1 ? 'The left side counts ' + K.one + ', but ' + w.v + ' is the number of ' + many + '.' : M(let_(w, f[0] === 1 ? 0 : 1)) + ' alone counts ' + K.one + '. The rest counts ' + many + '.'; w.end = { ok: w.ok }; w.steps = [w.end]; return w;
  }
  var DK = ['one', 'many', 'mix'];
  function duelDeal() { V = base(); fresh = 1; var w = G.w = duelRound(G.n); G.s = { goal: '' }; G.phase = 'play'; G.tm = 0; gate(w); hud(); words('What does this equation count?', w.story, w.clue, 'Use your own row. Keys: A, S, D for player 1. J, K, L for player 2. First to 5.');
    $('act').innerHTML = '<div class="dq">' + [1, 2].map(function (p) { return '<div><b>Player ' + p + '</b>' + w.names.map(function (t, i) { return '<button data-p="' + p + '" data-i="' + i + '">' + t + '</button>'; }).join('') + '</div>'; }).join('') + '</div>'; $('act').querySelectorAll('button').forEach(function (b) { b.onclick = function () { buzz(+b.dataset.p, +b.dataset.i); }; }); }
  function buzz(p, i) {
    if (!G || !G.L.duel || G.phase !== 'play' || performance.now() < G['f' + p]) return; var w = G.w;
    if (DK[i] !== w.t) { G['f' + p] = performance.now() + 4000; A.bad(); note('Player ' + p + ' waits 4 seconds. Look at each part, and at the total.', ''); return; }
    G['p' + p]++; G.phase = 'show'; parade(w); A.good({ streak: 0 }); $('act').innerHTML = ''; $('coach').innerHTML = ''; $('goal').innerHTML = 'Point to player ' + p + '. ' + w.names[i] + '.'; note(w.ok, 'ok'); hud(); var b = document.createElement('button'); b.className = 'hi'; b.id = 'nx'; b.textContent = 'Next'; b.onclick = function () { G.f1 = G.f2 = 0; G.n++; if (Math.max(G.p1, G.p2) >= 5) over(true); else next(); }; $('fb').appendChild(b); b.focus({ preventScroll: true });
  }
  function hud() { $('hearts').innerHTML = G.L.duel ? '' : [0, 1, 2].map(function (i) { return A.heart(i < G.hearts); }).join(''); $('hearts').setAttribute('aria-label', G.hearts + ' hearts left'); $('score').textContent = G.L.duel ? G.p1 + ' : ' + G.p2 : (G.L.free ? '' : Math.min(G.n + 1, G.L.r.length) + ' / ' + G.L.r.length + ' · ') + G.score + (innerWidth < 500 ? '' : ' pts') + (G.combo > 1 ? ' · ×' + G.combo : ''); $('wave').hidden = !G.tm; }

  /* ---------- menus ---------- */
  function off() { $('card').hidden = $('stat').hidden = $('wave').hidden = true; $('tip').textContent = ''; }
  function panel(h, L) { $('menu').innerHTML = '<div class="end">' + h + '</div>'; idle(); $('menu').querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { var a = b.dataset.a; a === 'menu' ? menu() : launch(a === 'again' ? L : a === 'free' ? FREE.build : LV[LV.indexOf(L) + 1]); }; }); $('menu').querySelector('.hi').focus(); }
  function over(win) {
    if (win) A.party(60); var L = G.L, g = G, i = LV.indexOf(L); G = null; off();
    if (L.duel) { panel('<h2>Player ' + (g.p1 > g.p2 ? 1 : 2) + ' wins</h2><p>' + g.p1 + ' to ' + g.p2 + '</p><div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>', L); return; }
    if (L.free) { var k = 'u4.l12.best.' + L.free, best = A.get(k, 0), nb = g.score > best; if (nb) A.set(k, g.score); panel('<h2>' + (nb ? 'New best!' : 'Out of hearts') + '</h2><p>' + g.score + ' points from ' + (g.n + 1) + ' rounds. Best: ' + Math.max(best, g.score) + '.</p><div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>', L); return; }
    if (!win) { panel('<h2>Out of hearts</h2><p>For each equation, ask what it counts. Then ask what one of each thing adds to that count.</p><div class="bt"><button class="hi" data-a="again">Try again</button><button data-a="menu">Menu</button></div>', L); return; }
    var st = !g.miss ? 3 : g.miss === 1 ? 2 : 1; idle(); W.lockIn(LOCK[L.id], L.id, function () { EX = null; A.win(L.id, st); A.party(80); panel('<div class="st">' + A.stars(st) + '</div><h2>' + L.name + ' complete</h2><p>One more line is in your Notebook.</p><div class="bt">' + (LV[i + 1] ? '<button class="hi" data-a="next">Next: ' + LV[i + 1].name + '</button>' : '<button class="hi" data-a="free">Endless systems</button>') + '<button data-a="again">Again</button><button data-a="menu">Menu</button></div>', L); V.hop = 1; });
  }
  function launch(L) { $('menu').innerHTML = ''; EX = {}; if (L.free || L.duel) { start(L); return; } W.before(L.id, function (tips) { start(L); $('tip').textContent = tips.join(' '); }); }
  function explore() {
    $('menu').innerHTML = ''; fresh = 1; var one = ''; W.explore({ title: 'Explore', say: 'Build a herd. Can you do all three?', set: [['c', 'Camels', 1, 0, 5, 'x'], ['o', 'Ostriches', 2, 0, 9, 'y']],
      finds: [['Make 18 legs', function (v) { if (4 * v.c + 2 * v.o === 18) { one = v.c + ',' + v.o; return true; } }], ['Make 18 legs in another way', function (v) { return one && 4 * v.c + 2 * v.o === 18 && v.c + ',' + v.o !== one; }], ['Make 18 legs and 7 heads', function (v) { return v.c === 2 && v.o === 5; }]],
      sum: 'Many herds have 18 legs. Only one has 18 legs and 7 heads. You need two facts, so you need two equations.' }, function (play) { EX = null; play ? launch(LV[0]) : menu(); });
  }
  function idle() { V = base(); fresh = 1; set({ view: 'herd', n: 9, c: 3, idle: 1 }); }
  function best(k) { var b = A.get('u4.l12.best.' + k, 0); return b ? ' · best ' + b : ''; }
  function menu() {
    G = null; EX = null; W.close(); off(); idle(); set({ view: 'pair', tl: 0 });
    $('menu').innerHTML = '<div class="mn"><h1>Desert Count</h1><p>Count the heads. Count the legs. Two questions about one herd make two equations.</p><div class="lv">' + LV.map(function (l, i) { var st = P.stars[l.id] || 0, open = !i || P.done[LV[i - 1].id] || P.done[l.id]; return '<button data-l="' + i + '"' + (open ? '' : ' disabled') + '><b>' + (i + 1) + '. ' + l.name + '</b><small>' + l.d + '</small><span class="st" aria-label="' + st + ' stars">' + A.stars(st) + '</span></button>'; }).join('') + '</div><div class="fr"><button id="exb"' + (W.explored() ? '' : ' class="nw"') + '>Explore the herd (1 minute)</button><button id="nbb">Notebook</button><b>Keep playing:</b>' + ['stand', 'build', 'fix'].map(function (k) { return '<button class="hi" data-f="' + k + '">' + FREE[k].name + best(k) + '</button>'; }).join('') + '<button data-f="duel">First to call it, 2 players</button><label><input type="checkbox" id="calm"' + (calm ? ' checked' : '') + '> Calm (no timer)</label></div>' + A.shelf('Your camels') + '<p style="margin:14px 0 0;font-size:16px"><a href="index.html">Lesson 12</a></p></div>';
    $('menu').querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { launch(LV[+b.dataset.l]); }; }); $('menu').querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { launch(FREE[b.dataset.f] || DUEL); }; });
    A.shelfOn($('menu'), T); $('exb').onclick = explore; $('nbb').onclick = function () { $('menu').innerHTML = ''; W.notebook(LV.map(function (l) { return [l.id, l.name]; }), menu); }; $('calm').onchange = function () { calm = this.checked; A.set('u4.calm', calm); };
  }
  document.addEventListener('keydown', function (e) { if (!G || e.ctrlKey || e.metaKey || e.repeat) return; var k = e.key.toLowerCase(), i = 'asdjkl'.indexOf(k); if (G.L.duel) { if (i >= 0 && k.length === 1) buzz(i < 3 ? 1 : 2, i % 3); return; } if (G.phase === 'play' && G.s.o && /^[1-4]$/.test(k)) { var b = $('act').children[+k - 1]; if (b && !b.disabled) b.click(); } if (G.phase === 'play' && G.s.build && /^[1-6]$/.test(k)) { var c = $('act').querySelectorAll('[data-n]')[+k - 1]; if (c) c.click(); } });
  $('quit').onclick = menu; $('snd').setAttribute('aria-pressed', A.sound); $('snd').onclick = function () { A.setSound(!A.sound); this.setAttribute('aria-pressed', A.sound); };

  /* ---------- drawing ---------- */
  var Z = {}, CAM = null, shown = '', box = null, tick = 0;
  function free() { // the part of the screen that no card covers
    var e = !$('card').hidden ? $('card') : document.querySelector('#warm .wc'), W_ = innerWidth, H = innerHeight, side = W_ >= 900 && H > 560; if (side && !$('menu').firstChild) return { x0: 470, x1: W_ - 14, y0: 66, y1: H - 14 };
    if ($('menu').firstChild && V.view === 'pair') return side ? { x0: W_ * .74, x1: W_ - 10, y0: H * .1, y1: H * .5 } : { x0: W_ * .5, x1: W_, y0: 0, y1: 150 }; if ($('menu').firstChild) return { x0: 0, x1: W_, y0: side ? 10 : 40, y1: side ? H * .5 : H * .5 }; var r = e ? e.getBoundingClientRect().top : H * .5; return { x0: 4, x1: W_ - 4, y0: $('stat').hidden ? 12 : 54, y1: Math.max(200, r - 4) };
  }
  function frame(now) {
    requestAnimationFrame(frame); var t = now / 1000, dt = Math.min(.05, t - last), k, f = 1 - Math.exp(-dt * 5); last = t;
    if (G && G.phase === 'play' && G.tm && !document.hidden) { G.t -= dt; if (G.t <= 0) { G.phase = 'move'; if (G.s.fail) G.s.fail(null); G.s.why = 'Out of time. ' + G.w.end.ok; $('clue').innerHTML = G.w.clue; finish(false, G.s.why); } } if (G) { $('wave').firstElementChild.style.transform = 'scaleX(' + (G.tm ? Math.max(0, G.t / G.tm) : 1) + ')'; $('wave').className = G.tm && G.t < 15 ? 'hot' : ''; }
    if (V.mGo) V.m = Math.min(V.mGo, V.m + dt * Math.max(1.1, (V.mGo - 1) / 3.2));
    if (V.idle) { var q = Math.max(0, Math.min(1, Math.sin(t * .7) * 2 + .4)); V.up = V.lit = q * q * (3 - 2 * q); }
    if (V.view !== shown || fresh) { if (V.view !== shown || !(V.soft || V.idle)) Z.op = V.soft && shown === V.view ? 1 : 0; shown = V.view; for (k in V) if (typeof V[k] === 'number' && k !== 'op') Z[k] = V[k]; fresh = 0; }
    for (k in V) if (typeof V[k] === 'number') Z[k] = /^(op|cloth|pair|air|join|up|lit|hop|many|tl|board)$/.test(k) && Math.abs(V[k] - (Z[k] || 0)) > .004 ? (Z[k] || 0) + (V[k] - (Z[k] || 0)) * f : V[k];
    if (!box || tick++ % 6 === 0) box = free();
    var W_ = innerWidth, H = innerHeight, bw = box.x1 - box.x0, bh = box.y1 - box.y0, vw = V.view, cols = vw === 'herd' || vw === 'cloth' ? Math.max(3, Math.ceil(Math.max(V.n, V.soft ? 6 : 0) / 2)) : 5, gw, gd, w, h, c;
    if (vw === 'gate') { c = { az: -24, el: 14, ty: 4.2, th: 2.45 }; w = 10.6; h = 8.2; gw = 5; gd = 3.9; } else if (vw === 'pair') { c = { az: 0, el: 12, ty: 4, th: 1.65 }; w = 9; h = 6.2; gw = 4.3; gd = 3.2; } else { c = { az: V.idle ? Math.sin(t * .25) * 8 : 0, el: V.idle ? 22 : 30, ty: 4.6, th: .9 }; w = cols * 2.75 + 1.7; h = V.idle ? 8.5 : 10.2; gw = w / 2; gd = 6.2; if (vw === 'twice') { w = 15; gw = 7.4; } }
    c.d = Math.max(w * H / (.4617 * bw * .97), h * H / (.4617 * bh * .97)); c.sx = (box.x0 + box.x1) / 2 / W_ - .5; c.sy = .5 - (box.y0 + box.y1) / 2 / H; if (!CAM || CAM.v !== vw) CAM = Object.assign({ v: vw }, c); var g2 = 1 - Math.exp(-dt * 4); for (k in c) CAM[k] += (c[k] - CAM[k]) * g2;
    S.az = CAM.az; S.el = CAM.el; S.dist = CAM.d; S.sx = CAM.sx; S.sy = CAM.sy; S.tx = 7; S.ty = CAM.ty; S.th = CAM.th;
    PIC.ground(1, gw, gd); var op = Math.max(.03, Z.op);
    if (vw === 'cloth') PIC.hidden({ n: V.n, v: V.v, op: op, cloth: Z.cloth, pair: Z.pair, air: Z.air, join: Z.join, up: Z.up, lit: Z.lit, hop: Z.hop, odd: V.odd, t: t });
    if (vw === 'herd') PIC.herd({ n: V.n, c: V.c, op: op, up: Z.up, lit: Z.lit, hop: Z.hop, t: t });
    if (vw === 'gate' && V.list) PIC.march({ list: V.list, val: V.val, legs: V.legs, m: V.m, go: V.mGo && V.m < V.mGo, one: V.w.K.one, many: V.w.K.many, op: op, board: Z.board, far: 5.8, hop: V.mGo > 2 && V.m >= V.mGo ? 1 : 0, t: t });
    if (vw === 'pair') { var a = Math.round(V.cl), o = Math.round(V.ol), hp = Math.abs(Math.sin(t * 6)) * .5 * Z.hop; PIC.beast('cu' + a, 'camel', 4.9, 4, { s: op, legs: a, t: t, hop: hp, up: Z.up, lit: Z.lit }); PIC.beast('co' + o, 'ostrich', 8.9, 4, { s: op, legs: o, t: t, hop: o === 1 ? Math.abs(Math.sin(t * 5)) * .35 : hp }); T.label('cul', a + (a === 1 ? ' leg' : ' legs'), 4.9, 4, 3.15, Z.tl, 'tag gr'); T.label('col', o + (o === 1 ? ' leg' : ' legs'), 8.9, 4, 3.85, Z.tl, 'tag gr'); }
    if (vw === 'twice') PIC.twice({ k: V.k, per: V.per, many: Z.many, op: op, t: t });
    if (EX && EX.html) { if (!$('exq')) { var n = document.createElement('p'); n.id = 'exq'; var z = document.querySelector('#warm .ex1 .stps'); if (z) z.parentNode.insertBefore(n, z.nextSibling); } if ($('exq') && $('exq').innerHTML !== EX.html) $('exq').innerHTML = EX.html; }
    T.render(t);
  }
  function fit() { T.size(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); } addEventListener('resize', fit); fit();
  window.U4G = { SK: SK, W: W, LOCK: LOCK, get G() { return G; }, get V() { return V; }, deal: deal, duelRound: duelRound, LV: LV, why: why };
  menu(); requestAnimationFrame(frame);
})();
