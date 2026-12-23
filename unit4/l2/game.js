/* Catch-Up: the Lesson 2 homework game. Two crabs climb ramps; each ramp is one side of an equation. Will they be level
   once (and on which day), never, or always? Round types:
     flag   the first days are shown: put the flag on the day they are level
     strip  solve by moves on both sides; the ramps drop, the meeting day never changes
     call   only the equation: call once + the day, never, or always, then watch the race
     build  set one side's climb and start so the crabs do what is asked
   Saves as homework game g62 (levels L1-L5). */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, Q = U4Eq, K = Race.K, N = 10;
  var T = new Tide($('cv'), { nx: N, ny: 4, layer: $('layer'), alpha: true }), S = T.S, RC = Race(T, N); T.sheet = '#FFFDF5'; T.ink = '#17324D';
  var LV = [
    { id: 'L1', name: 'Head start', d: 'Watch two days. Flag the day they are level.', t: 0, r: [['flag', 'one', 0], ['flag', 'one', 0], ['flag', 'one', 0], ['flag', 'none', 0], ['flag', 'one', 0]] },
    { id: 'L2', name: 'Same to both', d: 'Solve by moves. Watch the ramps drop.', t: 0, r: [['strip', 'one', 0], ['strip', 'none', 0], ['strip', 'one', 0], ['strip', 'all', 0], ['strip', 'one', 0]] },
    { id: 'L3', name: 'Call it', d: 'Only the equation. Once, never or always?', t: 60, r: [['call', 'none', 0], ['call', 'one', 0], ['call', 'all', 1], ['call', 'one', 0], ['call', 'none', 1], ['call', 'one', 1]] },
    { id: 'L4', name: 'Disguises', d: 'Brackets and mixed-up terms.', t: 75, r: [['call', 'all', 2], ['call', 'none', 2], ['call', 'one', 2], ['call', 'all', 1], ['call', 'one', 3], ['call', 'none', 2]] },
    { id: 'L5', name: 'Crab engineer', d: 'Build the ramps yourself, then a mixed finish.', t: 80, boss: true, r: [['build', 'none'], ['build', 'all'], ['build', 'one'], ['strip', 'one', 0], ['call', 'all', 3], ['call', 'none', 3], ['build', 'one']] }];
  var FREE = { call: { name: 'Endless call', free: 'call', t: 50 }, build: { name: 'Endless build', free: 'build', t: 70 }, strip: { name: 'Endless solve', free: 'strip', t: 90 } }, DUEL = { name: 'Quick call', duel: true };
  var A = U4Arcade('g62', LV, 'Catch-Up', 'hills'), P = A.P, calm = A.get('u4.calm', false), G = null, X = {}, last = 0;
  /* ---------- quick checks: what each level takes for granted ---------- */
  var EX = null;   // the ramps on show while there is no round: a quick check or Explore
  function R(a, z) { return Q.R(a, z); } function M(s) { return '<span class="m">' + s + '</span>'; } function sd(m, b) { return M(Q.side({ m: m, b: b }, 'A')); }
  var SK = {
    read: { tip: 'The number with x is the climb each day. The number alone is the start.', make: function () { var m = R(2, 3), b = R(4, 9); return { q: 'Build the ramp for ' + sd(m, b) + '.', set: [['m', 'Climb each day', 1, 0, 5], ['b', 'Start', 1, 0, 12]], want: { m: m, b: b }, why: function (v) { return v.m === b && v.b === m ? 'Those two are swapped. ' + SK.read.tip : SK.read.tip; } }; } },
    at: { tip: '3x means 3 times x. Multiply first, then add the start.', make: function () { var m, b = R(4, 9), d; do { m = R(2, 3); d = R(3, 5); } while (m + d + b === m * d); return { ramp: [m, b, d], q: 'How high is ' + sd(m, b) + ' on day ' + d + '?', o: [[m * d + b], [m + d + b, m + 'x means ' + m + ' times x, not ' + m + ' plus x.'], [m * d, 'That is the climb. Now add the ' + b + ' it started with.']] }; } },
    take: { tip: 'Take away the number that is with x, from both sides.', make: function () { var b = R(3, 8), x = R(3, 7); return { q: M(Q.side({ m: 1, b: b }, 'A') + ' = <span class="B">' + (x + b) + '</span>') + '. Which move leaves x on its own?', o: [['− ' + b], ['− ' + (x + b), 'That empties the other side, but x still has its + ' + b + '.'], ['+ ' + b, 'That makes the + ' + b + ' bigger. You want it gone.']] }; } },
    split: { tip: 'If 3 equal x’s make 12, share the 12 into 3.', make: function () { var m = R(2, 4), x = R(3, 6); if (m === 2 && x === 4) x = 5; return { q: M(Q.side({ m: m, b: 0 }, 'A') + ' = <span class="B">' + m * x + '</span>') + '. What is x?', o: [[x], [m * x - m, 'It is ' + m + ' times x, so divide by ' + m + '. Don\'t subtract.'], [m * x * m, 'That is going the wrong way. Share ' + m * x + ' into ' + m + '.']] }; } },
    one: { tip: 'x on its own means 1x: it climbs 1 a day.', make: function () { var b = R(6, 14); return { ramp: [1, b, 0], q: 'How much does ' + sd(1, b) + ' climb each day?', o: [[1], [0, 'There is an x, so it does climb. x means 1x.'], [b, 'That is where it starts. The climb is the number of x.']] }; } },
    truth: { tip: 'An equation with no x is just true or false.', make: function () { var a = R(3, 9), t = Math.random() < .5, c = t ? a : a + R(2, 5); return { q: M(a + ' = ' + c) + '. True or false?', o: t ? [['True'], ['False', 'Both sides are ' + a + ', so it is true.']] : [['False'], ['True', a + ' and ' + c + ' are different numbers, so it is false.']] }; } },
    open: { tip: 'The number outside multiplies everything in the bracket.', make: function () { var k = R(2, 3), c = R(2, 5); return { q: 'Which is the same as ' + M(k + '(' + Q.X(1, 1) + ' + ' + c + ')') + '?', o: [[M(Q.side({ m: k, b: k * c }, ''))], [M(Q.side({ m: k, b: c }, '')), 'There are ' + k + ' lots of ' + c + ' as well as ' + k + ' lots of x.'], [M(Q.side({ m: 1, b: k * c }, '')), 'There are ' + k + ' lots of x as well as ' + k + ' lots of ' + c + '.']] }; } },
    like: { tip: 'Add the x terms together. Keep the numbers separate.', make: function () { var b = R(4, 8), m = R(2, 3); return { q: 'Tidy up ' + M(Q.X(1, 1) + ' + ' + b + Q.X(m)) + '.', o: [[M(Q.side({ m: m + 1, b: b }, ''))], [M(Q.side({ m: m, b: b }, '')), 'x on its own is 1x. So there is 1x and ' + m + 'x.'], [M(Q.X(m + 1 + b, 1)), 'The ' + b + ' has no x, so it can\'t join them.']] }; } },
    same: { tip: 'Same number of x means the same climb.', make: function () { var m = R(2, 3), b = R(4, 7); return { q: 'Which climbs at the same speed as ' + sd(m, b) + '?', o: [[M(Q.side({ m: m, b: b + 5 }, 'B'))], [M(Q.side({ m: m + 1, b: b }, 'B')), 'That has the same start. Look at the number of x.'], [M(Q.side({ m: 1, b: m }, 'B')), 'x on its own climbs 1 a day.']] }; } }
  };
  var W = U4Warm({ key: 'l2', get: A.get, set: A.set, good: A.good, bad: A.bad, skills: SK, need: { L1: ['read', 'at'], L2: ['take', 'split'], L3: ['one', 'truth'], L4: ['open', 'like'], L5: ['same'] },
    live: function (v, it) { // the picture behind a check or Explore
      EX = { hill: 0 }; var F = { az: 0, el: 0, flat: 1, back: 1, floor: 0, coins: 1, ax: 1, tow: 0, rib: 1, peg: 0, bk: 0, cxo: 0, day: N, run: 0, gap: 0, meet: 0, slab: 0 };
      if (it && it.set) X = Object.assign(F, { Lm: v.m, Lb: v.b, Rm: v.m, Rb: v.b, single: 1 }); else if (it && it.ramp) X = Object.assign(F, { Lm: it.ramp[0], Lb: it.ramp[1], Rm: it.ramp[0], Rb: it.ramp[1], single: 1, day: Math.max(.01, it.ramp[2] ? 2 : 0) }); else if (it) X = Object.assign(F, { tow: 0, rib: 0, single: 1 });
      else { var d = v.a - v.c, m = d ? (v.d - v.b) / d : -1; EX.html = Q.show({ m: v.a, b: v.b }, { m: v.c, b: v.d }); X = Object.assign(F, { Lm: v.a, Lb: v.b, Rm: v.c, Rb: v.d, single: 0, gap: !d && v.b !== v.d ? 1 : 0, gd: 5, meet: d && m >= 0 && m <= N && m % 1 === 0 ? 1 : 0, mx: Math.max(0, m) }); }
      if (it && G && G.phase === 'lock') $('goal').textContent = ''; $('hud').hidden = !EX.html; $('goal').innerHTML = ''; $('clue').innerHTML = EX.html || ''; $('live').innerHTML = ''; $('tip').textContent = '';
    } });
  function launch(L) { $('menu').innerHTML = ''; W.before(L.id, function (tips) { EX = null; start(L); $('tip').textContent = tips.join(' '); }); }
  function explore() {
    $('menu').innerHTML = ''; W.explore({ title: 'Explore', say: 'Change the two ramps. Can you find all three?', set: [['a', 'Blue climb', 3, 0, 3, 'A'], ['b', 'Blue start', 4, 0, 15, 'A'], ['c', 'Green climb', 1, 0, 3, 'B'], ['d', 'Green start', 9, 0, 15, 'B']],
      finds: [['They meet on day 3', function (v) { return v.a !== v.c && (v.a - v.c) * 3 === v.d - v.b; }], ['They never meet', function (v) { return v.a === v.c && v.b !== v.d; }], ['They are one ramp', function (v) { return v.a === v.c && v.b === v.d; }]],
      sum: 'The climbs decide if they meet. If the climbs match, the starts decide the rest.' }, function (play) { EX = null; play ? launch(LV[0]) : menu(); });
  }
  /* what each level was about, and the sentence for the Notebook */
  function e(l, r) { return M(l + ' = ' + r); } function s1(m, b, c) { return Q.side({ m: m, b: b }, c || 'A'); }
  var LOCK = {
    L1: { items: [{ q: 'One crab climbs 3 a day, the other climbs 1. The gap is 8. How much does it close each day?', o: [['2'], ['4', 'That is 3 + 1. They climb the same way, so the faster one gains 3 − 1.'], ['8', 'That is the whole gap. How much goes each day?']] }, { q: 'So a gap of 8 is gone on which day?', set: [['d', 'Day', 0, 0, 10]], want: { d: 4 }, why: function (v) { return 'After ' + v.d + ' days the gap is ' + (8 - 2 * v.d) + '.'; }, yes: 'Yes. 8, 6, 4, 2, 0.' }, { q: 'After they are level, can they be level again?', o: [['No'], ['Yes, later', 'The faster crab keeps pulling away.']] }], say: 'If the climbs are different, the gap closes by the same amount every day. They are level exactly once.' },
    L2: { items: [{ q: 'You take 5 from both sides of ' + e(s1(2, 5), '13') + '. What changes?', o: [['Both sides get lower'], ['The day they are level', 'Equal things stay equal when you take the same from both.'], ['Only the left side', 'It came off both.']] }, { q: 'Solve ' + e(s1(3, 4), s1(1, 14, 'B')) + '.', set: [['x', 'x', 0, 0, 10, 'x']], want: { x: 5 }, why: function (v) { return 'With x = ' + v.x + ' the sides are ' + (3 * v.x + 4) + ' and ' + (v.x + 14) + '. Take x from both sides first.'; }, yes: 'Yes. 19 = 19.' }, { q: 'You are left with ' + e('4', '9') + '. What does it mean?', o: [['They are never level'], ['You made a mistake', 'You didn’t. Both sides climbed the same, so x went. What is left is the gap.'], ['x is 5', 'There is no x left.']] }], say: 'Do the same to both sides and the answer never moves. If x disappears, what is left tells you about the gap.' },
    L3: { items: [{ q: e(s1(4, 1), s1(4, 6, 'B')) + '. How many solutions?', o: [['None'], ['One', 'Compare the climbs. Both are 4.'], ['Infinitely many', 'The starts are 1 and 6, so they are never level.']] }, { q: e(s1(5, 2), s1(3, 2, 'B')) + '. How many solutions?', o: [['One'], ['None', 'The climbs are 5 and 3, so they meet once: at the start, x = 0.'], ['Infinitely many', 'The climbs are different, so only once.']], yes: 'Yes. x = 0, and 0 is a number.' }, { q: 'Which ending means every number works?', o: [[M('6 = 6')], [M('x = 6'), 'That is one number.'], [M('6 = 2'), 'That is false, so no number works.']] }], say: 'Look at the climbs first. Different: once. Same climb, different start: never. Same climb, same start: always.' },
    L4: { items: [{ q: 'Which is the same as ' + M('3(' + Q.X(1, 1) + ' + 2)') + '?', o: [[M(s1(3, 6))], [M(s1(3, 2)), '3 lots of 2 as well.'], [M(s1(1, 6)), '3 lots of x as well.']] }, { q: e('2(' + Q.X(1, 1) + ' + 4)', s1(2, 8, 'B')) + '. How many solutions?', o: [['Infinitely many'], ['None', 'Open the bracket: 2x + 8. That is the same as the other side.'], ['One', 'Open the bracket, then compare the climbs.']] }, { q: 'What should you do before you compare the climbs?', o: [['Tidy up both sides'], ['Compare the starts', 'The start can be hidden inside a bracket too.'], ['Guess and test', 'One test can’t tell you never or always.']] }], say: 'Open brackets and collect the x terms first. Then compare the climbs and the starts.' },
    L5: { items: [{ q: 'Make ' + e(s1(3, 7), '?x + 7') + ' always true.', set: [['m', 'Number of x', 0, 0, 6, 'x']], want: { m: 3 }, why: function (v) { return v.m + 'x + 7 climbs ' + v.m + ' a day. The other side climbs 3.'; }, yes: 'Yes. The same on both sides.' }, { q: 'You want an equation with no solution. What must you do?', o: [['Same climb, different start'], ['Different climbs', 'Then they meet once.'], ['Same climb, same start', 'Then they are always level.']] }], say: 'You can build any kind you like: the climbs decide if the ramps meet, and the starts decide the rest.' }
  };
  function show(s) { return Q.show({ m: s.a, b: s.b }, { m: s.c, b: s.d }); }

  /* ---------- rounds ---------- */
  function deal(r) {
    var w = { type: r[0], kind: r[1], form: r[2] || 0 };
    if (w.type === 'build') { do { w.L = { m: Q.R(1, 3), b: Q.R(2, 9) }; w.x = Q.R(2, 6); w.R = { m: Q.R(0, 3), b: Q.R(0, 14) }; } while (goalMet(w) || w.kind === 'one' && ![0, 1, 2, 3].some(function (m) { var b = w.L.m * w.x + w.L.b - m * w.x; return m !== w.L.m && b >= 0 && b <= 20; })); return w; }
    // the higher start goes in the back row, where both can be seen
    var q; do q = Q.make({ kind: w.kind, form: w.form }); while (w.type !== 'strip' && q.L.b > q.R.b || w.type === 'flag' && q.x !== null && q.x < 4); w.kind = q.kind; w.L = q.L; w.R = q.R; w.x = q.x; w.html = q.html; if (w.type === 'strip') { w.s = { a: q.L.m, b: q.L.b, c: q.R.m, d: q.R.b }; w.s0 = w.s; w.par = par(w.s); w.k = 0; w.hist = []; } return w;
  }
  function goalMet(w) { var L = w.L, q = w.R; if (w.kind === 'none') return L.m === q.m && L.b !== q.b; if (w.kind === 'all') return L.m === q.m && L.b === q.b; return L.m !== q.m && (L.m - q.m) * w.x === q.b - L.b; }
  /* moves on both sides */
  function moves(s) {
    var o = [], seen = {}; function add(l, f) { if (!seen[l]) { seen[l] = 1; o.push({ l: l, to: f }); } }
    function t(n) { return '<span class="x">' + (Math.abs(n) === 1 ? '' : Math.abs(n)) + 'x</span>'; }
    if (over(s)) return o;
    [s.a, s.c].forEach(function (n) { if (n) add((n > 0 ? '− ' : '+ ') + t(n), { a: s.a - n, b: s.b, c: s.c - n, d: s.d }); });
    [s.b, s.d].forEach(function (n) { if (n) add((n > 0 ? '− ' : '+ ') + Math.abs(n), { a: s.a, b: s.b - n, c: s.c, d: s.d - n }); });
    var k = !s.c && !s.b ? s.a : !s.a && !s.d ? s.c : 0; if (k && k !== 1) add('÷ ' + (k < 0 ? '(−' + -k + ')' : k), { a: s.a / k, b: s.b / k, c: s.c / k, d: s.d / k }); return o;
  }
  function over(s) { if (!s.a && !s.c) return s.b === s.d ? 'all' : 'none'; if (s.a === 1 && !s.b && !s.c || s.c === 1 && !s.d && !s.a) return 'one'; return null; }
  function par(s) { var f = [s], n = 0, seen = {}; while (n < 8) { for (var i = 0; i < f.length; i++) if (over(f[i])) return n; var g = []; f.forEach(function (q) { moves(q).forEach(function (m) { var k = JSON.stringify(m.to); if (!seen[k]) { seen[k] = 1; g.push(m.to); } }); }); f = g; n++; } return n; }

  /* ---------- one game ---------- */
  function start(L) { G = { L: L, n: 0, hearts: 3, miss: 0, score: 0, combo: 0, p1: 0, p2: 0, f1: 0, f2: 0 }; $('menu').innerHTML = ''; ['hud', 'stat', 'ctl'].forEach(function (i) { $(i).hidden = false; }); if (L.duel) say('<b>Quick call</b>Player 1: A once, S never, D always.<br>Player 2: J once, K never, L always. First to 5.', 6000); next(); }
  function next() {
    var L = G.L, r; if (L.duel) r = ['call', null, Math.min(3, G.n >> 1)]; else if (L.free) r = [L.free, Q.R(0, 1) ? 'one' : ['none', 'all'][Q.R(0, 1)], L.free === 'call' ? Math.min(3, G.n >> 2) : 0]; else r = L.r[G.n];
    G.w = deal(r); G.day = 5; G.phase = 'play'; G.tm = G.t = calm || !L.t || L.duel ? 0 : L.free ? Math.max(18, L.t - G.n * 1.5) : L.t; look(true); draw();
    if (L === LV[0] && !G.n) say('<b>When are they level?</b>The gap is shown. Work out the day it reaches 0, set the flag, then press Go.', 6000); if (L === LV[1] && !G.n) say('<b>Same to both sides</b>Pick a move. Both ramps change, but the meeting line stays put. Which day is it on?', 5200); if (L === LV[4] && !G.n) say('<b>You are the engineer</b>Change the green ramp until it does the job.', 4200);
  }
  function look(jump) {
    var w = G.w, B = { az: -9, el: 9, flat: 0, back: 0, floor: 1, coins: 1, ax: 1, tow: 1, rib: 1, peg: 1, day: 2, run: 2, gd: 2, gap: 0, gaps: 1, meet: 0, bk: 0, cxo: 0, mx: w.x || 0, Lm: w.L.m, Lb: w.L.b, Rm: w.R.m, Rb: w.R.b }, FL = { az: 0, el: 0, flat: 1, back: 1, floor: 0, peg: 0, tow: 0, day: N, gap: 0, gaps: 0 }, rev = G.phase === 'show';
    if (w.type === 'call') { B.day = B.run = 0; B.gap = 0; B.tow = B.peg = 0; B.rib = 0; } if (w.type === 'strip') { Object.assign(B, FL, { Lm: w.s.a, Lb: w.s.b, Rm: w.s.c, Rb: w.s.d, meet: w.kind === 'one' ? 1 : 0, mx: w.x || 0 }); if (w.kind === 'none') { B.gap = 1; B.gd = 5; } } if (w.type === 'build') { Object.assign(B, FL); if (!rev && G.L.free && G.n > 5) B.rib = B.tow = 0; }
    if (rev && !G.ok && !G.L.duel && (w.type === 'flag' || w.type === 'call')) { // a miss: show the day they chose, or the first days, but not the answer
      var d = G.a === 'one' ? G.day : 2, same = w.L.m * d + w.L.b === w.R.m * d + w.R.b; Object.assign(B, { tow: 1, rib: 1, peg: 1, day: d, run: d, gd: d, gaps: 1, gap: G.a === 'one' && !same ? 1 : 0 }); if (B.gap) B.gaps = 0;
    } else if (rev && w.type !== 'strip') { B.tow = w.type === 'build' ? 0 : 1; B.rib = 1; B.peg = w.type === 'build' ? 0 : 1; B.day = N; B.run = w.kind === 'one' && w.type !== 'build' ? w.x : N - 1; B.gap = 0; if (w.L.m === w.R.m && w.L.b !== w.R.b) { B.gap = 1; B.gd = 5; } var m = (w.R.b - w.L.b) / (w.L.m - w.R.m); if (w.L.m !== w.R.m && m >= 0 && m <= N && m % 1 === 0) { B.meet = 1; B.mx = m; } if (w.type === 'build' && w.L.m !== w.R.m && m < 0) { B.bk = 1; if (m >= -6 && w.L.m * m + w.L.b >= -5) { B.cxo = 1; B.cx = Z.cx = m; } } if (w.type === 'call' && w.L.m === w.R.m && w.L.b === w.R.b) { B.az = -40; B.el = 24; } }
    X = B; if (jump) { ['Lm', 'Lb', 'Rm', 'Rb', 'mx', 'meet'].forEach(function (k) { Z[k] = X[k]; }); if (w.type === 'call' || w.type === 'flag') { Z.day = Z.run = Z.gd = w.type === 'flag' ? -.5 : 0; } }
  }
  function goalText(w) { return w.kind === 'none' ? 'Make them <b>never</b> level' : w.kind === 'all' ? 'Make them <b>always</b> level' : 'Make them level <b>once, on day ' + w.x + '</b>'; }
  function goal(w) { return { flag: 'Work out the day the gap reaches 0. Set the flag, then press Go.', strip: 'Do the same to both sides until x is on its own, or gone.', call: 'Will the two crabs be level <b>once</b>, <b>never</b> or <b>always</b>?', build: 'Change the green ramp. ' + goalText(w) + '.' }[w.type]; }
  function draw() { // the words and buttons
    $('goal').innerHTML = G.L.duel ? '' : goal(G.w);
    var w = G.w; $('g').className = w.type + (G.phase === 'show' ? ' shw' : ''); var h = '', c = $('clue'), l = $('live'); l.innerHTML = ''; hud();
    if (w.type === 'strip') { c.innerHTML = show(w.s); l.innerHTML = '<div id="hist">' + w.hist.map(function (q) { return '<div><small>' + q[0] + '</small></div>'; }).join('') + '</div>'; l.innerHTML = '<div id="hist"><div><small>start</small>' + w.html + '</div>' + w.hist.map(function (q) { return '<div><small>' + q[0] + '</small>' + q[1] + '</div>'; }).join('') + '</div>'; }
    else if (w.type === 'build') { c.innerHTML = Q.show(w.L, w.R); } else c.innerHTML = w.html;
    if (G.phase === 'show' && !G.L.duel) { $('act').innerHTML = '<button class="hi" data-next>' + (G.ok || G.hearts <= 0 ? 'Next' : 'Try again') + '</button>'; var nx = $('act').firstChild; nx.onclick = after; nx.focus({ preventScroll: true }); return; }
    if (G.phase !== 'play' || G.L.duel) { $('act').innerHTML = ''; return; }
    var day = '<div class="day"><button data-d="-1" aria-label="One day earlier">◀</button><button class="hi" data-go="one">' + (w.type === 'flag' ? 'Go! Level on day ' : 'Once, on day ') + '<b id="dy">' + G.day + '</b></button><button data-d="1" aria-label="One day later">▶</button></div>';
    if (w.type === 'flag' || w.type === 'call') h = day + '<button data-go="none">Never level</button>' + (w.type === 'call' ? '<button data-go="all">Always level</button>' : '');
    if (w.type === 'strip') { var o = over(w.s); h = o === null ? moves(w.s).map(function (m, i) { return '<button data-m="' + i + '"><span class="m">' + m.l + '</span></button>'; }).join('') : ''; if (o && o !== 'one') h = '<button data-end="all">True: always level</button><button data-end="none">False: never level</button>'; }
    if (w.type === 'build') h = ['m', 'b'].map(function (k) { return '<div class="st2"><span>' + (k === 'm' ? 'Green climb' : 'Green start') + '</span><button data-k="' + k + '" data-v="-1" aria-label="less">−</button><b>' + w.R[k] + '</b><button data-k="' + k + '" data-v="1" aria-label="more">+</button></div>'; }).join('') + '<button class="hi" data-go="build">Go!</button>';
    var a = $('act'); a.innerHTML = h; a.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { flag(+b.dataset.d); }; }); a.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { call(b.dataset.go); }; });
    a.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { move(moves(w.s)[+b.dataset.m]); }; }); a.querySelectorAll('[data-end]').forEach(function (b) { b.onclick = function () { end(b.dataset.end === w.kind, b.dataset.end); }; });
    a.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { var k = b.dataset.k, n = w.R[k] + +b.dataset.v; if (n < 0 || n > (k === 'm' ? 3 : 20)) return; w.R[k] = n; A.tone(300 + n * 20, .06, { v: .04 }); look(); draw(); var f = $('act').querySelector('[data-k="' + k + '"][data-v="' + b.dataset.v + '"]'); if (f) f.focus(); }; });
  }
  function flag(d) { if (!G || G.phase !== 'play' || G.w.type !== 'flag' && G.w.type !== 'call') return; G.day = Math.max(0, Math.min(N, G.day + d)); var e = $('dy'); if (e) e.textContent = G.day; A.tone(320 + G.day * 25, .06, { v: .04 }); }
  function move(m) {
    var w = G.w; w.s = m.to; w.k++; w.hist.push([m.l, show(w.s)]); if (w.hist.length > 5) w.hist.shift(); A.tone(220, .18, { to: 140, v: .07 }); look(); draw(); var o = over(w.s);
    if (o === 'one') { G.phase = 'wait'; $('act').innerHTML = ''; setTimeout(function () { if (G && G.w === w) end(w.k <= w.par + 2, 'one'); }, 700); } else if (o) say('<b>x has gone</b>Is what is left true or false?', 2600);
  }
  function why(w) { // the reason, in climbs and starts
    var L = w.L, q = w.R, gap = Math.abs(L.b - q.b), dm = Math.abs(L.m - q.m), m = (q.b - L.b) / (L.m - q.m), s = 'Climbs ' + L.m + ' and ' + q.m + ' are different, ';
    if (L.m === q.m) return 'Both climb ' + L.m + ' a day. ' + (gap ? 'They start at ' + L.b + ' and ' + q.b + ', so the gap stays ' + gap + '.' : 'Both start at ' + L.b + '.');
    if (!gap) return s + 'and they are level on day 0. After that, the faster one pulls away.';
    if (m < 0) return 'The higher crab also climbs faster, so the gap of ' + gap + ' grows by ' + dm + ' a day. The lines crossed at x = ' + L2X.num(m) + ', before day 0. That is still one solution.';
    return s + 'so the gap of ' + gap + ' closes by ' + dm + ' a day' + (m % 1 ? '. They are level at x = ' + L2X.num(m) + ', between two days.' : m > N ? '. They are level on day ' + m + ', off this picture.' : '.');
  }
  function hint(w, a) { // after a miss: what is wrong with this answer, without giving the right one away
    var L = w.L, q = w.R, d = G.day, l = L.m * d + L.b, r = q.m * d + q.b; if (a === 'time') return 'Time is up. Compare the climbs first. Then compare the starts.';
    if (w.type === 'build') return why(w) + (w.kind === 'one' && L.m !== q.m ? ' They need to be level on day ' + w.x + '.' : '');
    if (w.type === 'strip') return over(w.s) === 'one' ? 'You found x = ' + w.x + ', but it took ' + w.k + ' moves. It can be done in ' + w.par + '. Before each move, ask what is next to x.' : 'Look at what is left: ' + show(w.s) + '. Are those the same number?';
    if (a === 'one') return l !== r ? 'On day ' + d + ' they are at ' + l + ' and ' + r + '. The gap is still ' + Math.abs(l - r) + '.' : 'They are level on day ' + d + '. But compare the climbs and the starts. Is that the only day?';
    if (a === 'none') return L.m !== q.m ? 'The climbs are ' + L.m + ' and ' + q.m + '. They are different, so the gap changes every day.' : 'Tidy up both sides first. Then compare the climbs and the starts.';
    return L.m !== q.m ? 'The climbs are ' + L.m + ' and ' + q.m + '. They are different, so they cannot stay level.' : 'The climbs are the same. But the starts are ' + L.b + ' and ' + q.b + '.';
  }
  function call(a) { if (!G || G.phase !== 'play') return; var w = G.w; if (w.type === 'build') { end(goalMet(w), 'build'); return; } end(a === w.kind && (a !== 'one' || G.day === w.x), a); }
  function end(ok, a, who) {
    var w = G.w, h; G.phase = 'show'; G.ok = ok; G.a = a; look(); $('act').innerHTML = ''; G.combo2 = ok ? (G.combo2 || 0) + 1 : 0; ok ? A.good({ streak: G.combo2, word: w.type === 'build' ? 'Built it!' : w.type === 'strip' ? 'Solved!' : w.kind === 'none' ? 'Never!' : w.kind === 'all' ? 'Always!' : 'Level!' }) : A.bad();
    if (!ok) h = hint(w, a); else if (w.type === 'build') h = why(w); else if (w.type === 'strip') h = w.kind === 'one' ? 'Solved in ' + w.k + ' moves. The day never changed: x = ' + w.x + '.' : (w.kind === 'all' ? 'It is true, so every number works.' : 'It is false, so no number works.') + ' ' + why(w); else h = (w.kind === 'one' ? 'They are level on day ' + w.x + '. ' : '') + why(w);
    if (who) say('<b>Point to player ' + who + '</b>' + h, 3000); else if (ok) { G.combo++; G.score += 10 + 5 * Math.min(6, G.combo - 1) + (G.tm ? Math.ceil(G.t / 6) : 0); say('<b>' + ['Level headed!', 'Spot on', 'Exactly right', 'Good reading'][G.n % 4] + '</b>' + h, 2e9); } else { G.miss++; G.hearts--; G.combo = 0; say('<b>Not yet</b>' + h, 2e9); }
    G.wait = 3400; G.rt = 0; if (!G.L.duel) draw(); hud();
  }
  function after() { if (!G || G.phase !== 'show') return; $('msg').className = ''; if (G.hearts <= 0) { over2(false); return; }
    if (!G.ok && !G.L.duel) { // the same round again
      var w = G.w; if (w.type === 'strip' && (over(w.s) === 'one' || !over(w.s))) { w.s = w.s0; w.k = 0; w.hist = []; } G.phase = 'play'; G.t = G.tm; look(); draw(); var f = $('act').querySelector('button.hi') || $('act').querySelector('button'); if (f) f.focus({ preventScroll: true }); return; }
    G.n++; if (!G.L.free && !G.L.duel && G.n >= G.L.r.length) { lock(); return; } if (G.L.duel && Math.max(G.p1, G.p2) >= 5) { over2(true); return; } next(); }
  function hud() { $('hearts').innerHTML = G.L.duel ? '' : [0, 1, 2].map(function (i) { return A.heart(i < G.hearts); }).join(''); $('hearts').setAttribute('aria-label', G.hearts + ' hearts left'); $('score').textContent = G.L.duel ? G.p1 + ' : ' + G.p2 : G.L.free ? String(G.score) : (G.n + 1) + ' / ' + G.L.r.length + ' · ' + G.score + ' pts'; }
  var mt = null; function say(h, ms) { $('msg').innerHTML = h; $('msg').className = 'on'; clearTimeout(mt); mt = setTimeout(function () { $('msg').className = ''; }, ms); }
  function lock() { var L = G.L; ['hud', 'stat', 'ctl'].forEach(function (q) { $(q).hidden = true; }); $('msg').className = ''; G.phase = 'lock'; W.lockIn(LOCK[L.id], L.id, function () { EX = null; over2(true); }); }
  function over2(win) {
    var L = G.L, i = LV.indexOf(L), h; ['hud', 'stat', 'ctl'].forEach(function (q) { $(q).hidden = true; }); $('msg').className = '';
    if (L.duel) h = '<h2>Player ' + (G.p1 > G.p2 ? 1 : 2) + ' wins</h2><p>' + G.p1 + ' to ' + G.p2 + '</p><div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>';
    else if (L.free) { var k = 'u4.l2.best.' + L.free, best = A.get(k, 0), nb = G.score > best; if (nb) A.set(k, G.score); h = '<h2>' + (nb ? 'New best!' : 'Out of hearts') + '</h2><p>' + G.score + ' points from ' + G.n + ' rounds. Best: ' + Math.max(best, G.score) + '.</p><div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>'; }
    else if (win) { var st = !G.miss ? 3 : G.miss === 1 ? 2 : 1; A.win(L.id, st); A.party(90); h = '<div class="st">' + A.stars(st) + '</div><h2>' + L.name + ' complete</h2><p>' + LOCK[L.id].say + '</p><div class="bt">' + (LV[i + 1] ? '<button class="hi" data-a="next">Next: ' + LV[i + 1].name + '</button>' : '<button class="hi" data-a="free">Endless call</button>') + '<button data-a="again">Again</button><button data-a="menu">Menu</button></div>'; }
    else h = '<h2>Out of hearts</h2><p>Compare the climbs first (the number of x). Then compare the starts.</p><div class="bt"><button class="hi" data-a="again">Try again</button><button data-a="menu">Menu</button></div>';
    $('menu').innerHTML = '<div class="end">' + h + '</div>'; G = null; X = idle(); $('menu').querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { var a = b.dataset.a; if (a === 'menu') menu(); else launch(a === 'again' ? L : a === 'free' ? FREE.call : LV[i + 1]); }; }); $('menu').querySelector('.hi').focus();
  }
  function idle() { return { bk: 0, cxo: 0, gaps: 0, single: 0, slab: 0, az: -28, el: 18, flat: 0, back: 0, floor: 1, coins: 0, ax: 0, tow: 1, rib: 1, peg: 1, day: 9, run: 9, gap: 0, meet: 0, Lm: 3, Lb: 5, Rm: 1, Rb: 13, spin: 1 }; }
  function best(k) { var b = A.get('u4.l2.best.' + k, 0); return b ? ' · best ' + b : ''; }
  function menu() {
    G = EX = null; W.close(); $('tip').textContent = ''; ['hud', 'stat', 'ctl'].forEach(function (i) { $(i).hidden = true; }); $('msg').className = ''; X = idle();
    $('menu').innerHTML = '<div class="mn"><h1>Catch-Up</h1><p>Each crab climbs one side of the equation. Will they be level once, never or always?</p><div class="lv">' + LV.map(function (l, i) { var st = P.stars[l.id] || 0, open = !i || P.done[LV[i - 1].id] || P.done[l.id]; return '<button data-l="' + i + '"' + (open ? '' : ' disabled') + '><b>' + (i + 1) + '. ' + l.name + '</b><small>' + l.d + '</small><span class="st" aria-label="' + st + ' stars">' + A.stars(st) + '</span></button>'; }).join('') + '</div><div class="fr"><button id="exb"' + (W.explored() ? '' : ' class="nw"') + '>Explore the ramps (1 minute)</button><button id="nbk">Notebook</button><b>Keep playing:</b>' + ['call', 'build', 'strip'].map(function (k) { return '<button class="hi" data-f="' + k + '">' + FREE[k].name + best(k) + '</button>'; }).join('') + '<button data-f="duel">Quick call, 2 players</button><label><input type="checkbox" id="calm"' + (calm ? ' checked' : '') + '> Calm (no timer)</label></div><p style="margin:14px 0 0;font-size:16px"><a href="index.html">Lesson 2</a></p></div>'; $('nbk').onclick = function () { $('menu').innerHTML = ''; W.notebook(LV.map(function (l) { return [l.id, l.name]; }), menu); };
    $('menu').querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { launch(LV[+b.dataset.l]); }; }); $('menu').querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { start(FREE[b.dataset.f] || DUEL); }; }); $('exb').onclick = explore; $('calm').onchange = function () { calm = this.checked; A.set('u4.calm', calm); };
  }
  document.addEventListener('keydown', function (e) {
    if (!G || e.ctrlKey || e.metaKey || e.repeat && !/Arrow/.test(e.key)) return; var k = e.key.toLowerCase();
    if (G.L.duel) { var i = 'asdjkl'.indexOf(k); if (i < 0 || k.length > 1 || G.phase !== 'play') return; var who = i < 3 ? 1 : 2, a = ['one', 'none', 'all'][i % 3]; if (performance.now() < G['f' + who]) return; if (a === G.w.kind) { G['p' + who]++; end(true, a, who); } else { G['f' + who] = performance.now() + 3000; A.bad(); say('<b>Player ' + who + ' waits 3 seconds</b>', 1500); } return; }
    if (e.key === 'ArrowLeft') { e.preventDefault(); flag(-1); } if (e.key === 'ArrowRight') { e.preventDefault(); flag(1); } if ((e.key === 'Enter' || e.key === ' ') && e.target.tagName !== 'BUTTON' && G.phase === 'play' && G.w.type !== 'strip') { e.preventDefault(); call('one'); }
  });
  $('quit').onclick = menu; $('snd').setAttribute('aria-pressed', A.sound); $('snd').onclick = function () { A.setSound(!A.sound); this.setAttribute('aria-pressed', A.sound); };
  $('cv').onclick = function (e) { if (!G || G.phase !== 'play' || S.el < 5) { return; } var p = T.pick(e.clientX, e.clientY), x = Math.round(p.x); if (x >= 0 && x <= N && p.y > -2 && p.y < 5) flag(x - G.day); };

  /* ---------- drawing ---------- */
  var Z = Object.assign({ hill: 0, water: 0, dots: 0, lvl: 0, towers: 0, mx: 0, gd: 0 }, idle());
  function crab(id, x, y, h, col, t) { T.crab(x, y, h, Math.sin(t * 2 + y) * .15 - .2, 1, .72, col); }
  function frame(n) {
    requestAnimationFrame(frame); var t = n / 1000, dt = Math.min(.05, t - last), k, f = 1 - Math.exp(-dt * 5); last = t;
    if (G && G.phase === 'play' && G.tm && !document.hidden) { G.t -= dt; if (G.t <= 0) end(false, 'time'); } if (G && G.phase === 'show' && G.L.duel) { G.rt += dt * 1000; if (G.rt > G.wait) after(); } if (G) { $('wave').firstElementChild.style.transform = 'scaleX(' + (G.tm ? Math.max(0, G.t / G.tm) : 1) + ')'; $('wave').className = G.tm && G.t < 8 ? 'hot' : ''; }
    for (k in X) if (typeof X[k] === 'number') { var z = Z[k] == null ? X[k] : Z[k]; Z[k] = Math.abs(X[k] - z) < .004 ? X[k] : z + (X[k] - z) * (k === 'day' || k === 'run' ? Math.min(f, 5 * dt / Math.max(.001, Math.abs(X[k] - z))) : f); }
    for (k in S) if (k in Z) S[k] = Z[k]; var asp = innerWidth / innerHeight; S.az = Z.az + (X.spin ? Math.sin(t * .3) * 14 : 0); S.tx = 5; S.ty = 2; S.th = 3; S.tx -= 2.7 * Z.bk; S.dist = (Z.flat > .5 ? 30 : 31) * Math.max(1, .95 / asp) * (1 + .38 * Z.bk); S.sx = asp > 1.2 ? (EX ? .17 : G ? .13 : 0) : 0; S.sy = EX ? (asp < 1.2 ? .18 : -.02) : G ? (asp < 1 && G.phase === 'show' ? .07 : 0) : asp < 1 ? .1 : .12; if (!G && !EX && asp > 1.2) S.sx = .2;
    var pg = Z.peg; Z.peg = 0; Z.single = X.single; Z.hide = G && G.phase !== 'show' && G.w.type === 'strip'; Z.cname = Z.flat > .5 ? 'coins' : ''; RC.draw(Z); L2X.back(T, { bk: Z.bk, far: 6, low: 5, Lm: Z.Lm, Lb: Z.Lb, Rm: Z.Rm, Rb: Z.Rb, cx: Z.cx || 0, cxo: Z.cxo }); if (G && G.w.type === 'strip' && G.w.kind === 'one' && G.w.k) L2X.was(T, G.w.x, G.w.L.m * G.w.x + G.w.L.b, 1); Z.peg = pg; var hid = G && G.phase !== 'show' && G.w.type === 'strip'; RC.axis(hid ? 0 : Z.ax, Z.flat, 'days, x', Z.meet > .5 ? Math.round(Z.mx) : -1);
    if (pg > .3) { crab('l', Z.run - .28, 1.99, (Z.Lm * Z.run + Z.Lb) * K + .02, '#4FB8EA', t); crab('r', Z.run + .28, 2.01, (Z.Rm * Z.run + Z.Rb) * K + .02, '#7BD35E', t); }
    if (G && G.phase === 'play' && (G.w.type === 'flag' || G.w.type === 'call') && !G.L.duel) { T.flag('f', G.day, 1.1, 0, '#FF6B4A', 1); T.label('f', 'day ' + G.day, G.day, 1.1, 2.15, 1, 'fl'); }
    T.render(t);
  }
  function fit() { T.size(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); } addEventListener('resize', fit); fit();
  window.U4G = { LOCK: LOCK, SK: SK, W: W, get G() { return G; }, moves: moves, over: over, par: par, goalMet: goalMet, deal: deal, why: why };
  menu(); requestAnimationFrame(frame);
})();
