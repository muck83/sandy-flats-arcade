/* Zoom In: the Lesson 4 homework game. A drone hangs high over the desert. Two camera lines cross at a fallen stone, but from
   up there the lines are wide and soft. Nothing is found by moving about: the player works something out, and then the picture
   shows it. Round types [type, kind, form, help]; help 2 is coached step by step, 1 has less, 0 has none:
     gauge   what goes into the gauge, and does it reach the ring exactly?     findy  x is given: which y fills it exactly?
     odd     three places: which one is not on the line?                       lights test one place in both equations
     match   which place fits these two lights?                                dig    four places: which one makes both true?
     up      the stone's x is given: find y                                    walk   on the blue line: how many steps until
                                                                                      green is right as well?
   Saves as homework game g64 (levels L1-L5). */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, Q = U4Sys, R = Q.R, n = Q.n, pt = Q.pt, C = Tide.COL;
  var T = new Tide($('cv'), { nx: 8, ny: 8, layer: $('layer'), alpha: true }), S = T.S, P = Zoom(T, true); T.ink = '#17324D';
  var LV = [
    { id: 'L1', name: 'Fill the gauge', d: 'Is a place exactly on the line? Work out what the gauge reads.', t: 0, r: [['gauge', 'on', 0, 2], ['gauge', 'off', 0, 1], ['findy', '', 0, 1], ['gauge', 'off', 0, 0], ['odd', '', 0, 0]] },
    { id: 'L2', name: 'Two lights', d: 'Test one place in both equations.', t: 0, r: [['lights', 'A', 1, 2], ['lights', 'both', 1, 1], ['match', 'B', 1, 0], ['lights', 'none', 1, 0], ['lights', 'B', 1, 0]] },
    { id: 'L3', name: 'One of these four', d: 'Four places look right. Only one makes both true.', t: 100, r: [['dig', '', 1, 2], ['dig', '', 1, 1], ['up', '', 1, 0], ['dig', '', 1, 0], ['dig', '', 1, 0]] },
    { id: 'L4', name: 'New looks', d: 'The same test with y = …, take away, and negatives.', t: 110, r: [['lights', 'B', 2, 2], ['dig', '', 2, 0], ['lights', 'both', 3, 1], ['up', '', 2, 0], ['dig', '', 3, 0]] },
    { id: 'L5', name: 'Follow the line', d: 'Stay on blue. How many steps until green is right?', t: 120, boss: true, r: [['walk', '', 1, 2], ['walk', '', 1, 1], ['dig', '', 3, 0], ['walk', '', 2, 1], ['lights', 'both', 3, 0], ['walk', '', 2, 0]] }];
  var FREE = { dig: { name: 'Endless dig', free: 'dig', t: 80 }, lights: { name: 'Endless lights', free: 'lights', t: 60 }, walk: { name: 'Endless walk', free: 'walk', t: 100 } }, DUEL = { name: 'Quick lights', duel: true };
  var A = U4Arcade('g64', LV, 'Zoom In', 'desert'), PR = A.P, calm = A.get('u4.calm', false), G = null, X = {}, last = 0, EX = null;
  function M(s) { return '<span class="m">' + s + '</span>'; } function bl(s) { return '<b class="A">' + s + '</b>'; } function gr(s) { return '<b class="B">' + s + '</b>'; }
  var YES = '<b class="yes">✓</b>', NAY = '<b class="nay">✗</b>';

  /* ---------- quick checks ---------- */
  function sys(a, b) { return { A: Q.dress(a, 'A'), B: Q.dress(b || a, 'B'), box: [0, 8, 0, 8], step: 1, x: 4, y: 4 }; }
  var SK = {
    pair: { tip: 'In (5, 2), the first number is x, across. The second is y, up.', make: function () { var x = R(5, 7), y = R(1, 3); return { q: 'Fly the drone to ' + M('(' + x + ', ' + y + ')') + '.', set: [['x', 'Across', 1, 0, 8, 'x'], ['y', 'Up', 1, 0, 8, 'y']], want: { x: x, y: y }, why: function (v) { return v.x === y && v.y === x ? 'Those two are swapped. ' + SK.pair.tip : SK.pair.tip; } }; } },
    times: { tip: '4x means 4 times x.', make: function () { var k = R(3, 5), x = R(3, 6); if (k * x === k + x) x++; return { q: M('x = ' + x) + '. What is ' + M(k + '<span class="x">x</span>') + '?', o: [[k * x], [k + x, k + 'x means ' + k + ' times x, not ' + k + ' plus x.'], [String(k) + x, 'x is not a digit. ' + k + 'x means ' + k + ' × ' + x + '.']] }; } },
    exact: { tip: 'A place is on the line only when the gauge is exactly right.', make: function () { var c = R(18, 40); return { q: 'The gauge must read ' + bl(c) + '. It reads ' + (c - 1) + '. Is this place on the line?', o: [['No'], ['Yes, it is close', 'From far away it looks right. But only exactly ' + c + ' is on the line.']] }; } },
    order: { tip: 'Put x in for x and y in for y. Keep them in order.', make: function () { var x = R(11, 19), y = R(3, 8); return { q: 'At ' + M('(' + x + ', ' + y + ')') + ', what is ' + M('<span class="x">x</span> + 2<span class="y">y</span>') + '?', o: [[x + 2 * y], [2 * x + y, 'You doubled x. The 2 is with y, and y is ' + y + '.'], [2 * (x + y), 'Only y is doubled, not both.']] }; } },
    one: { tip: 'Each right gauge puts you on one line. You need both.', make: function () { var b = R(0, 1); return { q: 'Blue is ' + (b ? 'right' : 'wrong') + '. Green is ' + (b ? 'wrong' : 'right') + '. Where are you?', o: [[b ? 'On the blue line only' : 'On the green line only'], ['Where they cross', 'That needs both gauges to be right.'], ['On neither line', 'One gauge is right, so you are on that line.']] }; } },
    neg: { tip: 'Use brackets for a negative: 2(−3) = −6.', make: function () { var x = -R(3, 6), k = R(4, 9); return { q: M('x = ' + n(x)) + '. What is ' + M('2<span class="x">x</span> + ' + k) + '?', o: [[n(2 * x + k)], [n(-2 * x + k), '2 times ' + n(x) + ' is ' + n(2 * x) + '. Then add ' + k + '.'], [n(2 * x - k), 'That took ' + k + ' away. It says add.']] }; } },
    minus: { tip: 'Taking away a negative is the same as adding: 5 − (−2) = 7.', make: function () { var x = R(3, 8), y = -R(2, 5); if (x + y === 0) x++; return { q: 'At ' + M('(' + x + ', ' + n(y) + ')') + ', what is ' + M('<span class="x">x</span> − <span class="y">y</span>') + '?', o: [[x - y], [n(x + y), 'It is ' + x + ' − (' + n(y) + '). Taking away a negative makes it bigger.'], [n(y - x), 'Start with x, then take away y.']] }; } },
    along: { tip: 'To stay on x + y = 8: if x goes up 1, y goes down 1.', make: function () { var c = R(7, 9), x = R(2, 4); return { sys: 1, at: [x, c - x], c: c, q: 'You are at ' + M('(' + x + ', ' + (c - x) + ')') + ', on ' + M('<span class="x">x</span> + <span class="y">y</span> = ' + bl(c)) + '. Go 1 right and stay on the line. Where are you?', o: [[M('(' + (x + 1) + ', ' + (c - x - 1) + ')')], [M('(' + (x + 1) + ', ' + (c - x) + ')'), 'That adds up to ' + (c + 1) + '. You have left the line.'], [M('(' + (x + 1) + ', ' + (c - x + 1) + ')'), 'That adds up to ' + (c + 2) + '. x went up, so y must go down.']] }; } }
  };
  var XS = sys({ a: 2, b: 1, c: 10 }, { a: 1, b: 3, c: 15 });
  var W = U4Warm({ key: 'l4', get: A.get, set: A.set, good: A.good, bad: A.bad, skills: SK, need: { L1: ['pair', 'times'], L2: ['exact', 'order'], L3: ['one'], L4: ['neg', 'minus'], L5: ['along'] },
    live: function (v, it) { // the picture behind a check or Explore
      EX = {}; var F = Object.assign(idle(), { spin: 0, ax: 1, stone: 0, el: 90, az: 0, dist: 21, th: 0, blur: 0, oA: 0, oB: 0, cross: 0 }); $('clue').innerHTML = ''; P.system(XS);
      if (it && it.set) Object.assign(F, { pin: 1, px: it.x == null ? v.x : it.x, py: v.y }); else if (it && it.sys) { P.system(sys({ a: 1, b: 1, c: it.c })); Object.assign(F, { oA: 1, pin: 1, px: it.at[0], py: it.at[1] }); } else if (it && it.line) { P.system(sys(it.line)); Object.assign(F, { oA: 1, pin: 1, px: it.at[0], py: it.at[1] }); } else if (!it) { var E2 = sys({ a: 2, b: 1, c: v.c }, { a: 1, b: 3, c: v.d }); P.system(E2); Object.assign(F, { el: 80, az: 0, dist: 22, oA: 1, oB: 1, pin: 1, px: 3, py: 4 }); }
      X = F; Z.px = X.px; Z.py = X.py; $('hud').hidden = !EX.html; $('clue').innerHTML = EX.html || ''; $('live').innerHTML = ''; $('task').hidden = true;
    } });
  function launch(L) { $('menu').innerHTML = ''; W.before(L.id, function (tips) { EX = null; start(L, tips); }); }
  function explore() {
    $('menu').innerHTML = ''; W.explore({ title: 'Explore', say: 'The drone stays at (3, 4). What do 2x + y and x + 3y make there? Set the numbers, and watch the lines.', set: [['c', '2x + y =', 7, 4, 16, 'A'], ['d', 'x + 3y =', 12, 6, 20, 'B']],
      finds: [['Only blue goes through (3, 4)', function (v) { return v.c === 10 && v.d !== 15; }], ['Only green goes through (3, 4)', function (v) { return v.d === 15 && v.c !== 10; }], ['Both lines go through (3, 4)', function (v) { return v.c === 10 && v.d === 15; }]],
      sum: 'At (3, 4), 2x + y is 10 and x + 3y is 15. A line goes through a place only when its number is exactly right.' }, function (play) { EX = null; play ? launch(LV[0]) : menu(); });
  }

  function two(s) { return '<div class="sys2"><div>' + s.A.html + '</div><div>' + s.B.html + '</div></div>'; }
  /* ---------- lock it in: two or three questions after each level, and a sentence for the Notebook ---------- */
  var LOCK = {
    L1: { say: 'To test a place, put its x and its y into the equation. It is on the line only if the total is exactly right.', items: [
      function () { var x = R(2, 5), y = R(2, 5); if (x === y) y++; return { q: 'What does ' + M('3<span class="x">x</span> + 2<span class="y">y</span>') + ' read at ' + M(pt([x, y])) + '?', o: [[3 * x + 2 * y], [3 * y + 2 * x, 'Those are swapped. x is ' + x + ', so 3x is ' + 3 * x + '.'], [3 * x + 2 * y + 5, 'Do it in two parts: 3 × ' + x + ', then 2 × ' + y + '. Then add.']], yes: 3 * x + ' and ' + 2 * y + ' make ' + (3 * x + 2 * y) + '.' }; },
      { q: 'A place reads 29. The line needs 30. Is the place on the line?', o: [['No'], ['Yes', 'One short is still short. The line is only where it is exactly 30.']], yes: 'Close is not on the line.' },
      function () { var x = R(1, 4), y = R(2, 6); return { q: M('<span class="x">x</span> is ' + x) + '. Set y so that ' + M('2<span class="x">x</span> + <span class="y">y</span> = ' + (2 * x + y)) + '.', set: [['y', 'Up, y', 0, 0, 8, 'y']], x: x, want: { y: y }, why: function (v) { return '2x is ' + 2 * x + '. You have put in ' + v.y + ' more, which makes ' + (2 * x + v.y) + '. It must make ' + (2 * x + y) + '.'; }, yes: 2 * x + ' and ' + y + ' make ' + (2 * x + y) + '.' }; }] },
    L2: { say: 'One equation true: you are on one line. Both true: you are where the lines cross. That place is the solution of the system.', items: [
      { q: 'Blue is true and green is false. Where are you?', o: [['On the blue line only'], ['Where they cross', 'At the crossing, both have to be true.'], ['On neither line', 'Blue is true, so you are on the blue line.']], yes: 'One true, one line.' },
      { q: 'Blue is true at a place. What do you do next?', o: [['Test the green equation'], ['Say it is the solution', 'You only know it is on the blue line. The solution makes both true.'], ['Test blue again', 'Blue is already done. It is green that you don\'t know.']], yes: 'A system needs both tests.' }] },
    L3: { say: 'A picture only suggests the solution. Putting the point into both equations proves it.', items: [
      { q: 'On a graph, two lines seem to cross at ' + M('(3, 4)') + '. How can you be sure?', o: [['Put (3, 4) into both equations'], ['Look at a bigger graph', 'That helps, but a tiny gap could still be too small to see.'], ['Put (3, 4) into one equation', 'That only shows it is on one line.']], yes: 'The equations decide, not the picture.' },
      { q: 'A place fails the blue equation. Do you need to test it in green?', o: [['No, it is already out'], ['Yes, green might be true', 'Even if green is true, blue is false. A solution needs both.']], yes: 'One false is enough to cross it out.' },
      { q: M('<span class="x">x</span> + <span class="y">y</span> = 10') + ' and ' + M('<span class="x">x</span> − <span class="y">y</span> = 4') + '. Which is the solution?', o: [[M('(7, 3)')], [M('(6, 4)'), '6 + 4 = 10 is true, but 6 − 4 is 2, not 4.'], [M('(9, 5)'), '9 − 5 = 4 is true, but 9 + 5 is 14, not 10.']], yes: '7 + 3 = 10 and 7 − 3 = 4.' }] },
    L4: { say: 'For y = 2x + 1, work out 2x + 1 and compare it with y. Use brackets when a number is negative.', items: [
      { q: 'Is ' + M('(3, 4)') + ' on ' + M('<span class="y">y</span> = 2<span class="x">x</span> + 1') + '?', o: [['No: 2(3) + 1 is 7, not 4'], ['Yes: 3 + 1 = 4', 'That is only x + 1. There are 2 lots of x.'], ['Yes: 2(4) + 1 = 9', 'That puts y in for x. In (3, 4), x is 3.']], yes: 'The line is at 7 there. The place is at 4.' },
      { q: 'What is ' + M('<span class="x">x</span> − <span class="y">y</span>') + ' at ' + M('(2, −5)') + '?', o: [['7'], ['−3', 'That is 2 − 5. But y is −5, so it is 2 − (−5).'], ['−7', 'Start at 2 and take away −5. That goes up.']], yes: '2 − (−5) is 2 + 5.' }] },
    L5: { say: 'Along the blue line, blue never changes. Green changes by the same amount each step, so only one place makes both right.', items: [
      { q: 'You walk along the blue line. What happens to the blue gauge?', o: [['It stays exactly right'], ['It goes up', 'It would go up if you left the line. On the line it is always right.'], ['It goes up, then down', 'Every place on the blue line makes blue exactly right.']], yes: 'That is what being on the line means.' },
      function () { var p = R(2, 4), k = R(3, 6); if (p === 2 && k === 4) k = 5; return { q: 'Green is ' + p * k + ' too high. Each step along blue takes off ' + p + '. How many steps?', o: [[k], [p * k - p, 'Share ' + p * k + ' into lots of ' + p + '. Don\'t take ' + p + ' away.'], [k + 1, (k + 1) + ' steps take off ' + p * (k + 1) + '. That is too much.']], yes: k + ' lots of ' + p + ' is ' + p * k + '.' }; },
      { q: 'How many places on the blue line make green right as well?', o: [['One: where they cross'], ['All of them', 'They all make blue right. Green changes as you walk.'], ['None', 'The lines cross, so there is one place on both.']], yes: 'Two straight lines like these cross once.' }] }
  };

  /* ---------- the steps of a round. A step is { q, o: [[text, why it is wrong], ...] right one first, go(): what the picture does } ---------- */
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = R(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function numbers(right, wrong, why, lo) { // three different numbers; spare wrong ones are made from the right one
    var o = [[right]], seen = {}; seen[right] = 1; wrong.concat([[right + 2, why], [right - 1, why], [right + 1, why], [right - 2, why]]).forEach(function (w) { if (o.length < 3 && !seen[w[0]] && (lo == null || w[0] >= lo)) { seen[w[0]] = 1; o.push(w); } }); return o.map(function (q) { return [n(q[0]), q[1]]; });
  }
  function cname(k) { return k === 'A' ? bl('Blue') : gr('Green'); }
  function left(e) { return M(e.html.replace(/ = <span class="[AB]">.*$/, '')); } function rule(e) { return M(e.html.replace(/^.*? = /, '')); }
  function readStep(w, k, p) { // what does this gauge read at p?
    var e = w.s[k], t = Q.test(e, p[0], p[1]), wr = [], v = e.f === 'y' ? t.need : t.v, work = Q.work(e, p[0], p[1]).replace(/,.*$/, '');
    if (e.f === 'y') { wr.push([e.m * p[1] + e.k, 'That used y. Put x in: x is ' + n(p[0]) + '.']); if (e.k) wr.push([e.m * p[0] - e.k, 'Look at the sign in front of ' + Math.abs(e.k) + '.']); }
    else { wr.push([e.a * p[1] + e.b * p[0], 'x and y are swapped. x is ' + n(p[0]) + ' and y is ' + n(p[1]) + '.']); if (e.b < 0) wr.push([e.a * p[0] + p[1], 'It says take away y.']); else if (e.a !== e.b) wr.push([Math.max(e.a, e.b) * (p[0] + p[1]), 'Only one of them is doubled.']); }
    return { q: cname(k) + ': at ' + pt(p) + ', what is ' + (e.f === 'y' ? rule(e) : left(e)) + '?', o: numbers(v, wr, work + '.'), go: function () { w['v' + k] = 1; w.rows.push(k === 'A' ? bl(work) : gr(work)); } };
  }
  function trueStep(w, k, p) {
    var e = w.s[k], t = Q.test(e, p[0], p[1]), a = n(e.f === 'y' ? t.need : t.v), b = n(e.f === 'y' ? t.v : t.need), Y = ['✓ Yes', 'It gives ' + a + '. That is not ' + b + '.'], N = ['✗ No', 'It gives ' + a + ', and that is exactly right.'];
    return { q: e.f === 'y' ? 'It gives ' + a + '. y is ' + b + '. Is ' + (k === 'A' ? bl('blue') : gr('green')) + ' true here?' : 'It must be ' + b + ' and it is ' + a + '. Is ' + (k === 'A' ? bl('blue') : gr('green')) + ' true here?', o: t.ok ? [[Y[0]], N] : [[N[0]], Y], keep: 1, go: function () { w.rows[w.rows.length - 1] += ' ' + (t.ok ? YES : NAY); } };
  }
  function whereStep(w, p) {
    var k = Q.kind(w.s, p[0], p[1]), W2 = { both: 'Where they cross', A: 'On blue only', B: 'On green only', none: 'On neither line' }, a = k === 'both' || k === 'A', b = k === 'both' || k === 'B';
    return { q: 'Blue is ' + (a ? 'true' : 'false') + ' and green is ' + (b ? 'true' : 'false') + '. So where is ' + pt(p) + '?', o: [[W2[k]]].concat(['both', 'A', 'B', 'none'].filter(function (q) { return q !== k; }).map(function (q) { return [W2[q], 'A place is on a line when that equation is true. Blue is ' + (a ? 'true' : 'false') + ', green is ' + (b ? 'true' : 'false') + '.']; })), go: function () { } };
  }

  /* ---------- rounds ---------- */
  function deal(r) {
    var w = { type: r[0], form: r[2] || 0, help: r[3] || 0, rows: [], steps: [], at: 0, bad: false, vA: 0, vB: 0, gold: 0, pink: 0, near: 0 }, k = r[1] || ['both', 'A', 'B', 'none'][R(0, 3)], s, e, p, t, q, i;
    if (/gauge|findy|odd/.test(w.type)) {
      do { s = w.s = Q.make({ form: 0 }); p = w.type === 'gauge' && r[1] !== 'on' ? Q.place(s, Math.random() < .5 ? 'B' : 'none') : [s.x, s.y]; e = s.A; t = p && Q.test(e, p[0], p[1]); } while (!p || e.a < 2 || e.b < 2 || e.a === e.b || p[0] < 1 || p[1] < 1 || p[0] === p[1] || t.v > e.c * 1.35 || w.type === 'odd' && !(w.o = trio(s)));
      w.p = p; w.kind = t.ok ? 'on' : 'off'; var g = e.a * p[0], h = e.b * p[1], x = p[0], y = p[1], work = e.a + '(' + x + ') + ' + e.b + '(' + y + ') = ' + t.v;
      if (w.type === 'findy') { w.goal = 'Goal: x is ' + x + '. Find the y that makes the gauge read exactly ' + e.c + '.'; w.gold = 0; w.hideP = 1; w.steps = [
        { q: 'x is ' + x + '. How much ' + gold(e) + ' goes in first?', o: numbers(g, [[e.a + x, e.a + 'x means ' + e.a + ' × ' + x + ', not ' + e.a + ' + ' + x + '.']], e.a + 'x means ' + e.a + ' lots of ' + x + '.', 0), go: function () { w.gold = g; } },
        { q: g + ' so far. How much more to reach ' + e.c + '?', o: numbers(e.c - g, [[e.c + g, 'It has to stop at ' + e.c + '. You already have ' + g + '.']], 'You have ' + g + '. You need ' + e.c + '.', 1), go: function () { w.pink = h; } },
        { q: 'Each y gives ' + e.b + '. You need ' + h + '. So what is y?', o: numbers(y, [[h - e.b, 'Share ' + h + ' into lots of ' + e.b + '. Don\'t take away.'], [h, h + ' is the total. Each y gives ' + e.b + '.']], 'Count in ' + e.b + 's until you reach ' + h + '.', 1), go: function () { w.hideP = 0; } }]; }
      else if (w.type === 'odd') { w.goal = 'Goal: two of these places are on the line. Find the one that is not.'; w.kind = 'off'; w.steps = [{ q: 'Test each one. Which place does not make ' + e.c + '?', o: w.o.map(function (q, j) { return [M(pt(q)), j ? Q.work(e, q[0], q[1]) + '. So ' + pt(q) + ' is on the line.' : '']; }), go: function () { w.p = w.o[0]; w.gold = e.a * w.p[0]; w.pink = e.b * w.p[1]; } }]; w.p = w.o[0]; w.hideP = 1; }
      else { w.goal = 'Goal: find out if ' + pt(p) + ' is exactly on the ' + bl('blue line') + '.';
        var fill = function () { w.gold = g; w.pink = h; }, verdict = { q: t.v + ' in the gauge. It must be ' + e.c + '. Is ' + pt(p) + ' on the line?', keep: 1, o: t.ok ? [['✓ Yes'], ['✗ No', 'It reads ' + t.v + '. That is exactly right.']] : [['✗ No'], ['✓ Yes', t.v + ' is not ' + e.c + '. Close is not on the line.']], go: function () { } };
        if (w.help === 2) w.steps = [{ q: 'x is ' + x + '. The gauge takes ' + e.a + ' for each x. How much ' + gold(e) + ' goes in?', o: numbers(g, [[e.a + x, 'It is ' + e.a + ' for each x: ' + e.a + ' × ' + x + ', not ' + e.a + ' + ' + x + '.'], [e.a * y, 'That used y. In ' + pt(p) + ', x is ' + x + '.']], 'Count ' + x + ' lots of ' + e.a + '.', 0), go: function () { w.gold = g; } },
          { q: g + ' so far. y is ' + y + ', and it takes ' + e.b + ' for each y. How much ' + pink(e) + '?', o: numbers(h, [[e.b + y, 'It is ' + e.b + ' × ' + y + ', not ' + e.b + ' + ' + y + '.'], [e.b * x, 'That used x. In ' + pt(p) + ', y is ' + y + '.']], 'Count ' + y + ' lots of ' + e.b + '.', 0), go: function () { w.pink = h; } }, verdict];
        else if (w.help === 1) w.steps = [{ q: 'Before it fills: what will the gauge read at ' + pt(p) + '?', o: numbers(t.v, [[e.a * y + e.b * x, 'x and y are swapped. x is ' + x + ' and y is ' + y + '.'], [e.a + x + e.b + y, e.a + 'x means ' + e.a + ' times x.']], work + '.', 0), go: fill }, verdict];
        else w.steps = [{ q: 'Is ' + pt(p) + ' on the line? Work it out before the gauge fills.', o: t.ok ? [['Yes, it reads ' + t.v], ['No, it reads ' + (t.v - 1), work + '.'], ['No, it reads ' + (t.v + 2), work + '.']] : [['No, it reads ' + t.v], ['Yes, it reads ' + e.c, work + ', not ' + e.c + '.'], ['No, it reads ' + (t.v + (t.v + 1 === e.c ? 2 : 1)), work + '.']], go: fill }]; }
      return w;
    }
    do s = w.s = Q.make({ form: w.form }); while (w.type === 'walk' && s.B.f || w.form === 2 && w.help === 2 && !(s.A.f ? !s.B.f : s.B.f) || w.type === 'up' && s.A.f && s.B.f);
    if (w.type === 'lights') { w.kind = k; p = w.p = Q.place(s, k); w.l = [null, null]; w.goal = 'Goal: is ' + pt(p) + ' where the lines cross? Test it in both equations.'; if (w.help === 2) w.steps = [readStep(w, 'A', p), trueStep(w, 'A', p), readStep(w, 'B', p), trueStep(w, 'B', p), whereStep(w, p)]; }
    if (w.type === 'match') { w.o = [Q.place(s, k)]; ['both', 'A', 'B', 'none'].forEach(function (z) { if (z !== k) w.o.push(Q.place(s, z)); }); w.o.length = 4; w.kind = k; w.p = w.o[0]; w.hideP = 1; w.goal = 'Goal: find the place where ' + bl('blue') + ' is ' + (k === 'A' || k === 'both' ? 'true' : 'false') + ' and ' + gr('green') + ' is ' + (k === 'B' || k === 'both' ? 'true' : 'false') + '.'; w.steps = [{ q: 'Test them. Which place fits?', o: w.o.map(function (q, j) { return [M(pt(q)), j ? '<div>' + bl(Q.work(s.A, q[0], q[1])) + ' ' + tick(s.A, q) + '</div><div>' + gr(Q.work(s.B, q[0], q[1])) + ' ' + tick(s.B, q) + '</div>' : '']; }), go: function () { } }]; }
    if (w.type === 'dig') {
      w.o = Q.four(s); w.kind = 'both'; w.p = null; w.goal = 'Goal: find the one place that makes both equations true. Dig there.';
      if (w.help) { var on = w.o.filter(function (q) { return Q.test(s.A, q[0], q[1]).ok; }); w.steps = [
        { q: w.help === 2 ? 'Start with ' + bl('blue') + ' only. Two of these make it true. Which two?' : 'First cross out the places that fail ' + bl('blue') + '. Pick the two that pass.', many: on.map(String), o: w.o.map(function (q) { return [M(pt(q)), Q.work(s.A, q[0], q[1]), String(q)]; }), go: function () { w.rows.push(bl('Blue is true at ' + on.map(pt).join(' and '))); } },
        { q: 'Both of these are on the blue line. Which one makes ' + gr('green') + ' true as well?', o: [[M(pt([s.x, s.y]))], [M(pt(on.filter(function (q) { return q[0] !== s.x || q[1] !== s.y; })[0]))]].map(function (q, j) { var z = on.filter(function (c) { return c[0] !== s.x || c[1] !== s.y; })[0]; return j ? [q[0], Q.work(s.B, z[0], z[1]) + '. Green is false there.'] : q; }), go: function () { w.p = [s.x, s.y]; } }]; } }
    if (w.type === 'up') { // use an equation to find y when x is known
      e = s.A.f || !s.B.f ? s.A : s.B; w.kind = 'both'; w.p = [s.x, s.y]; w.hideP = 1; w.goal = 'Goal: the stone is at x = ' + n(s.x) + '. Find its y.'; q = [];
      [1, -1, 2, -2, 3].forEach(function (d) { var z = s.y + d; q.push([z, Q.work(e, s.x, z) + '. That is false.']); }); w.steps = [{ q: 'x is ' + n(s.x) + '. Which y makes both equations true?', o: numbers(s.y, shuffle(q).slice(0, 2), ''), go: function () { } }]; }
    if (w.type === 'walk') { // whole-number steps along the blue line, towards the crossing
      var d = [s.A.b, -s.A.a], o = []; for (i = -6; i <= 6; i++) if (Math.abs(i) >= 3 && inBox(s, [s.x + d[0] * i, s.y + d[1] * i])) o.push(i); if (!o.length) return deal(r);
      i = o[R(0, o.length - 1)]; p = w.p = [s.x + d[0] * i, s.y + d[1] * i]; w.N = Math.abs(i); d = w.d = i > 0 ? [-d[0], -d[1]] : d; w.kind = 'both'; e = s.B; var per = e.a * d[0] + e.b * d[1], v0 = Q.test(e, p[0], p[1]).v, off = v0 - e.c, word = function (z) { return Math.abs(z) + (z > 0 ? ' too high' : ' too low'); }, ch = per > 0 ? 'adds ' : 'takes off ', mv = move(d);
      w.goal = 'Goal: stay on the ' + bl('blue line') + ' until ' + gr('green') + ' is exactly ' + n(e.c) + '.'; w.vA = 1; var how = function (N, gap) { return numbers(N, [[Math.abs(gap) - Math.abs(per), 'Share ' + Math.abs(gap) + ' into lots of ' + Math.abs(per) + '.'], [N + 1, (N + 1) + ' steps ' + (per > 0 ? 'add ' : 'take off ') + Math.abs(per) * (N + 1) + '. That is too much.'], [N - 1, (N - 1) + ' steps ' + (per > 0 ? 'add ' : 'take off ') + Math.abs(per) * (N - 1) + '. That is not enough.']], '', 1); };
      var A1 = { q: gr('Green') + ' reads ' + n(v0) + ' here. It must be ' + n(e.c) + '. How far off is it?', o: [[word(off)], [word(-off), n(v0) + ' is ' + (off > 0 ? 'bigger' : 'smaller') + ' than ' + n(e.c) + '.'], [word(off > 0 ? off + 2 : off - 2), 'Count from ' + n(e.c) + ' to ' + n(v0) + '.']], go: function () { w.rows.push(gr('Green is ' + word(off))); } };
      var A2 = { q: 'One step along blue: ' + mv + '. What does that do to ' + left(e) + '?', o: changes(per, e, d), go: function () { w.p = [p[0] + d[0], p[1] + d[1]]; w.rows = [gr('Each step ' + ch + Math.abs(per)), gr('Green is now ' + word(off + per))]; } };
      var A3 = { q: 'It is ' + word(off + per) + ' now, and each step ' + ch + Math.abs(per) + '. How many more steps?', o: how(w.N - 1, off + per), go: function () { w.p = [s.x, s.y]; } }, A0 = { q: 'One step along blue is: ' + mv + '. How many steps until ' + gr('green') + ' is right?', o: how(w.N, off), go: function () { w.p = [s.x, s.y]; } };
      w.vB = w.help === 2 ? 1 : 0; w.steps = w.help === 2 ? [A1, A2, A3] : w.help === 1 ? [readStep(w, 'B', p), A2, A3] : [A0];
    } return w;
  }
  function gold(e) { return '<b class="x">gold</b> (' + e.a + 'x)'; } function pink(e) { return '<b class="y">pink</b> (' + e.b + 'y)'; }
  function tick(e, q) { return Q.test(e, q[0], q[1]).ok ? YES : NAY; }
  function trio(s) { // one place off the blue line, then two on it
    var on = [], g, x, y, a = Q.place(s, 'none') || Q.place(s, 'B'); for (x = 0; x <= 8; x++) for (y = 0; y <= 8; y++) if (Q.test(s.A, x, y).ok) on.push([x, y]); if (on.length < 2 || !a) return null; shuffle(on); return [a, on[0], on[1]];
  }
  function inBox(s, p) { var b = s.box; return p[0] >= b[0] && p[0] <= b[1] && p[1] >= b[2] && p[1] <= b[3]; }
  function move(d) { return ['x', 'y'].map(function (c, i) { return '<b class="' + c + '">' + c + '</b> goes ' + (d[i] > 0 ? 'up ' : 'down ') + Math.abs(d[i]); }).join(' and '); }
  function changes(per, e, d) { // options for "what does one step do?"
    function say2(z) { return z > 0 ? 'Adds ' + z : z < 0 ? 'Takes off ' + -z : 'Changes nothing'; } var a = e.a * d[0], b = e.b * d[1], why = 'The x part changes by ' + n(a) + ' and the y part by ' + n(b) + '. Put them together.', o = [[per]], seen = {}; seen[per] = 1;
    [[-per, 'Right size, wrong way. ' + why], [a - b, why], [a, 'That is only the x part. ' + why], [b, 'That is only the y part. ' + why], [per + 1, why]].forEach(function (q) { if (o.length < 3 && !seen[q[0]]) { seen[q[0]] = 1; o.push(q); } }); return o.map(function (q) { return [say2(q[0]), q[1]]; });
  }

  /* ---------- one game ---------- */
  function start(L, tips) { G = { L: L, n: 0, hearts: 3, miss: 0, score: 0, combo: 0, p1: 0, p2: 0, f1: 0, f2: 0, tips: tips || [] }; $('menu').innerHTML = ''; $('hud').hidden = true; $('stat').hidden = $('task').hidden = false; $('wave').hidden = !L.t || calm; night = 0; next(); }
  var ENDLESS = { dig: ['dig', 'up', 'dig'], lights: ['lights', 'match', 'lights'], walk: ['walk'] };
  function next() {
    var L = G.L, f = Math.min(3, 1 + (G.n >> 2)), r = L.duel ? ['lights', ['both', 'A', 'B', 'none'][R(0, 3)], Math.min(2, 1 + (G.n >> 2))] : L.free ? [ENDLESS[L.free][G.n % ENDLESS[L.free].length], '', f, L.free === 'walk' && G.n < 2 ? 1 : 0] : L.r[G.n];
    G.w = deal(r); P.system(G.w.s); G.phase = 'play'; G.tm = G.t = calm || !L.t || L.duel || G.w.help === 2 ? 0 : L.free ? Math.max(35, L.t - G.n * 2) : L.t; crab.joy = crab.sad = 0; look(true); draw();
  }
  function look(jump) {
    var w = G.w, big = !/gauge|findy|odd/.test(w.type), b = w.s.box, cx = (b[0] + b[1]) / 2, cy = (b[2] + b[3]) / 2, rev = G.phase === 'show', p = w.p || [w.s.x, w.s.y], coach = w.type === 'walk' || w.type === 'lights' && w.help === 2;
    var B = { zl: 0, fx: p[0], fy: p[1], az: 0, el: 74, dist: big ? 116 : 21, tx: cx, ty: cy, th: 0, ax: 1, names: 1, blur: big ? 1 : 0, oA: 1, oB: 1, pin: big && !w.hideP && w.type !== 'dig' ? 1 : 0, px: p[0], py: p[1], ga: 0, gb: 0, fA: 2, fB: 2, vA: 0, vB: 0, gs: 1, stone: 0, near: 0, spin: 0, cross: 0 };
    if (!big) Object.assign(B, { el: 24, az: -14, dist: 17, tx: p[0], ty: p[1] + .6, th: 1.8, names: 0, oB: 0, oA: rev ? 1 : 0, pin: w.hideP && !rev ? 0 : 1, ga: 1, vA: rev ? 1 : 0, near: w.type === 'odd' && rev ? 1 : 0 });
    if (coach && !rev) Object.assign(B, { el: 38, az: -8, dist: 104, th: 9, ga: 1, gb: 1, vA: w.vA, vB: w.vB, fA: w.vA ? 2 : 0, fB: w.vB ? 2 : 0 }); if (w.type === 'walk' && !rev) Object.assign(B, { zl: .75, fx: w.p[0], fy: w.p[1] });
    if (rev && big) Object.assign(B, { zl: 3, el: 36, az: -12, blur: 0, th: 9.4, pin: 1, near: w.o ? 1 : 0, ga: 1, gb: 1, vA: 1, vB: 1, stone: Q.kind(w.s, p[0], p[1]) === 'both' || w.type === 'dig' ? 1 : 0, cross: 1 });
    X = B; if (jump) { ['px', 'py', 'tx', 'ty', 'blur', 'oA', 'oB', 'ga', 'gb', 'vA', 'vB', 'fA', 'fB', 'dist', 'fx', 'fy', 'near', 'pin', 'zl', 'th', 'el', 'az', 'stone', 'cross'].forEach(function (k) { Z[k] = X[k]; }); if (big) { Z.dist = X.dist * 1.25; Z.pin = 0; } }
    if (rev && (w.type === 'dig' || w.hideP)) { Z.px = p[0]; Z.py = p[1]; Z.fx = p[0]; Z.fy = p[1]; Z.fA = Z.fB = 0; } else if (rev && big && !coach) Z.fA = Z.fB = 0;
  }
  /* the task card: the goal, the equations, what the numbers say so far, and one decision */
  function bar(w) { var c = w.s.A.c, top = Math.max(c * 1.4, (w.gold + w.pink) * 1.05), f = function (q) { return q / top * 100 + '%'; }; return '<div class="hb" role="img" aria-label="The gauge reads ' + (w.gold + w.pink) + '. It must read ' + c + '"><i class="hx" style="width:' + f(w.gold) + '">' + (w.gold > top * .08 ? w.gold : '') + '</i><i class="hy" style="width:' + f(w.pink) + '">' + (w.pink > top * .08 ? w.pink : '') + '</i><b style="left:' + f(c) + '"><span>must be ' + c + '</span></b></div>'; }
  function draw() {
    var w = G.w, s = w.s, h = '', p = w.p, small = /gauge|findy|odd/.test(w.type), st = w.steps[w.at], act = '', ask = ''; hud(); if (G.L.duel) { duel(); return; }
    h = '<p class="tg">' + w.goal.replace('Goal:', '<b>Goal:</b>') + '</p><div class="te">' + (small ? s.A.html : two(s)) + '</div>'; if (small && w.help) h += bar(w);
    var rows = w.rows; if (w.type === 'lights' && w.help === 1 && live()) rows = [bl(Q.work(s.A, p[0], p[1], 1)), gr(Q.work(s.B, p[0], p[1], 1))];
    if (rows.length && live()) h += '<div class="rw">' + rows.map(function (q) { return '<div>' + q + '</div>'; }).join('') + '</div>'; if (w.msg) h += '<div class="tm ' + w.msg[1] + '">' + w.msg[0] + '</div>';
    if (G.phase === 'show') act = '<button class="hi" data-next>Next</button>';
    else if (w.busy) act = '';
    else if (st) { // one step: a question, and its choices
      if (!st.mix) { st.mix = st.keep ? st.o.slice().sort(function (q, z) { return q[0].charCodeAt(0) - z[0].charCodeAt(0); }) : shuffle(st.o.slice()); st.sel = {}; }
      ask = (w.steps.length > 1 ? '<small>Step ' + (w.at + 1) + ' of ' + w.steps.length + '</small>' : '') + st.q; act = st.mix.map(function (q, i) { return '<button data-c="' + i + '"' + (q.out ? ' disabled class="no"' : st.many ? ' aria-pressed="' + !!st.sel[i] + '"' : '') + '>' + q[0] + '</button>'; }).join('') + (st.many ? '<button class="hi" id="chk">Check these</button>' : '');
    } else if (w.type === 'lights') { ask = 'Work out each equation. Is it true at ' + pt(p) + '?'; act = ['Blue', 'Green'].map(function (q, i) { return '<div class="lt ' + (i ? 'B' : 'A') + '"><span>' + q + '</span><button data-t="' + i + '" data-v="1" aria-pressed="' + (w.l[i] === 1) + '" aria-label="' + q + ' is true">✓ true</button><button data-t="' + i + '" data-v="0" aria-pressed="' + (w.l[i] === 0) + '" aria-label="' + q + ' is false">✗ false</button></div>'; }).join('') + '<button class="hi" id="fly"' + (w.l[0] == null || w.l[1] == null ? ' disabled' : '') + '>Fly in and see</button>'; }
    else if (w.type === 'dig') { ask = 'Test them. Where are both true?'; act = w.o.map(function (q, i) { return '<button data-o="' + i + '">Dig at ' + M(pt(q)) + '</button>'; }).join(''); }
    var a = $('task'); a.innerHTML = '<div class="wc">' + h + (ask ? '<p class="ask">' + ask + '</p>' : '') + '<div class="wo">' + act + '</div>' + (G.tips.length ? '<p class="tp">' + G.tips.join(' ') + '</p>' : '') + '</div>'; function on(q, f) { a.querySelectorAll(q).forEach(function (b) { b.onclick = function () { f(b); }; }); }
    on('[data-c]', function (b) { choose(+b.dataset.c); }); on('[data-t]', function (b) { light(+b.dataset.t, +b.dataset.v); }); on('[data-o]', function (b) { dig(+b.dataset.o); }); on('[data-next]', after); if ($('fly')) $('fly').onclick = flyIn; if ($('chk')) $('chk').onclick = check; var f = a.querySelector('[data-next]') || a.querySelector('.wo button:not(:disabled)'); if (f) f.focus({ preventScroll: true });
  }
  /* two players: the same place, the first right answer takes the point */
  function duel() {
    var w = G.w, over1 = G.phase === 'show'; $('task').innerHTML = '<div class="wc"><p class="tg"><b>Is ' + pt(w.p) + ' on both lines, one line or neither?</b> First to 5 wins.</p><div class="te">' + two(w.s) + '</div>' + (w.msg ? '<div class="tm ' + w.msg[1] + '">' + w.msg[0] + '</div>' : '') + (over1 ? '<div class="wo"><button class="hi" data-next>Next</button></div>' : '<div class="dl">' + [1, 2].map(function (i) { return '<div class="dp p' + (i - 1) + '"><b>' + (i === 1 ? 'Red' : 'Blue') + ' · ' + G['p' + i] + '</b>' + ['Both', 'One', 'Neither'].map(function (q, j) { return '<button data-d="' + i + '" data-a="' + j + '">' + q + ' <small>' + 'ASDJKL'[(i - 1) * 3 + j] + '</small></button>'; }).join('') + '</div>'; }).join('') + '</div>') + '</div>';
    $('task').querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { buzz(+b.dataset.d, +b.dataset.a); }; }); var q = $('task').querySelector('[data-next]'); if (q) { q.onclick = after; q.focus({ preventScroll: true }); }
  }
  function buzz(who, i) { if (!live() || performance.now() < G['f' + who]) return; var w = G.w, a = ['both', 'one', 'none'][i], tr = w.kind === 'A' || w.kind === 'B' ? 'one' : w.kind; if (a === tr) { G['p' + who]++; end(true, who); } else { G['f' + who] = performance.now() + 3000; A.bad(); w.msg = ['<b>' + (who === 1 ? 'Red' : 'Blue') + ' waits 3 seconds.</b> Test both equations.', 'no']; duel(); } }
  function live() { return G && G.phase === 'play'; }
  function choose(i) {
    if (!live()) return; var w = G.w, st = w.steps[w.at], q = st && st.mix[i]; if (!q || q.out || w.busy) return;
    if (st.many) { st.sel[i] = !st.sel[i]; A.tone(420, .06, { v: .04 }); draw(); $('task').querySelector('[data-c="' + i + '"]').focus(); return; }
    if (q !== st.o[0]) { q.out = 1; slip(q[1]); draw(); return; } right(st);
  }
  function check() { // the "pick two" step
    var w = G.w, st = w.steps[w.at], wrong = null; if (!live() || !st || w.busy) return; var n1 = Object.keys(st.sel).filter(function (i) { return st.sel[i]; }); if (n1.length !== 2) { w.msg = ['<b>Pick two.</b> Two of these places are on the blue line.', '']; draw(); return; }
    n1.forEach(function (i) { if (st.many.indexOf(st.mix[i][2]) < 0) wrong = wrong || i; }); if (wrong !== null) { st.sel[wrong] = false; st.mix[wrong].out = 1; slip(st.mix[wrong][1] + '. Blue is false there.'); draw(); return; } right(st);
  }
  function slip(why) { G.w.bad = true; A.bad(); G.w.msg = ['<b>Not that one.</b> ' + why, 'no']; }
  function right(st) { // the choice was right, so now the picture may move
    var w = G.w; w.busy = 1; w.msg = null; crab.joy = .5; A.tone(660, .12, { v: .07 }); st.go(); w.at++; look(); if (w.at < w.steps.length) { w.busy = 0; draw(); return; }
    draw(); setTimeout(function () { if (G && G.w === w) end(!w.bad || w.help === 2); }, w.type === 'walk' ? 1500 : /gauge|findy|odd/.test(w.type) ? 900 : 200);
  }
  function light(i, v) { if (!live() || G.w.type !== 'lights' || G.w.steps.length) return; G.w.l[i] = v; A.tone(v ? 620 : 330, .08, { v: .05 }); draw(); var e = $('task').querySelector('[data-t="' + i + '"][data-v="' + v + '"]'); if (e) e.focus(); }
  function flyIn() { var w = G.w; if (!live() || w.steps.length || w.l[0] == null || w.l[1] == null) return; end((w.l[0] ? (w.l[1] ? 'both' : 'A') : w.l[1] ? 'B' : 'none') === w.kind); }
  function dig(i) { if (!live() || G.w.type !== 'dig' || G.w.steps.length || !G.w.o[i]) return; G.w.p = G.w.o[i]; end(Q.kind(G.w.s, G.w.p[0], G.w.p[1]) === 'both'); }
  var WHERE = { both: 'Both are true. This is where the lines cross.', A: 'It is on the blue line only.', B: 'It is on the green line only.', none: 'It is on neither line.' };
  function why(w) { // the reason: the place in each equation
    var s = w.s, p = w.p || [s.x, s.y]; if (/gauge|findy|odd/.test(w.type)) { var t = Q.test(s.A, p[0], p[1]); return 'At ' + pt(p) + ' the gauge reads ' + t.v + '. ' + (t.ok ? 'That is exactly right, so it is on the line.' : 'It must be ' + t.need + ', so it is not on the line.'); }
    return '<div>' + bl('Blue') + ' ' + Q.work(s.A, p[0], p[1]) + ' ' + tick(s.A, p) + '</div><div>' + gr('Green') + ' ' + Q.work(s.B, p[0], p[1]) + ' ' + tick(s.B, p) + '</div>' + WHERE[Q.kind(s, p[0], p[1])];
  }
  function end(good, who) {
    var w = G.w, h; if (who === 'time') { good = false; who = 0; if (w.type !== 'lights') w.p = w.type === 'match' ? w.o[0] : [w.s.x, w.s.y]; } G.phase = 'show'; G.ok = good; look(); G.run = good ? (G.run || 0) + 1 : 0; crab.joy = good ? 1 : 0; crab.sad = good ? 0 : 1; good ? A.good({ streak: G.run, word: w.kind === 'both' ? 'Found it!' : w.type === 'gauge' ? 'Exactly!' : 'Tested!' }) : A.bad(); h = why(w);
    if (!good && w.type === 'dig' && (w.p[0] !== w.s.x || w.p[1] !== w.s.y)) h += ' The stone is at ' + pt([w.s.x, w.s.y]) + '.'; if (w.type === 'findy') h = w.s.A.a + '(' + w.p[0] + ') is ' + w.s.A.a * w.p[0] + ', and ' + w.s.A.b + '(' + w.p[1] + ') is ' + w.s.A.b * w.p[1] + '. That is exactly ' + w.s.A.c + '.';
    if (who) w.msg = ['<b>Point to ' + (who === 1 ? 'Red' : 'Blue') + '.</b> ' + h, 'ok']; else if (good) { G.combo++; G.score += 10 + 5 * Math.min(6, G.combo - 1) + (G.tm ? Math.ceil(G.t / 8) : 0); w.msg = ['<b>' + (w.kind === 'both' ? ['Stone found!', 'Dead centre.', 'Exactly there.'] : ['Exactly right.', 'Good testing.', 'Well read.'])[G.n % 3] + '</b> ' + h, 'ok']; } else { G.miss++; G.hearts--; G.combo = 0; w.msg = ['<b>' + (who === 0 ? 'Out of time.' : w.steps.length ? 'Got there in the end.' : 'Empty hole.') + '</b> ' + h, w.steps.length && who !== 0 ? 'ok' : 'no']; }
    G.rt = 0; draw();
  }
  function after() { if (!G || G.phase !== 'show') return; crab.sad = 0; if (G.hearts <= 0) { over(false); return; } G.n++; if (!G.L.free && !G.L.duel && G.n >= G.L.r.length || G.L.duel && Math.max(G.p1, G.p2) >= 5) { over(true); return; } next(); }
  function hud() { $('hearts').innerHTML = G.L.duel ? '' : [0, 1, 2].map(function (i) { return A.heart(i < G.hearts); }).join(''); $('hearts').setAttribute('aria-label', G.hearts + ' hearts left'); $('score').textContent = G.L.duel ? G.p1 + ' : ' + G.p2 : G.L.free ? G.score + ' pts' : (G.n + 1) + ' / ' + G.L.r.length + ' · ' + G.score + ' pts'; }
  function closeAll() { ['hud', 'stat', 'task', 'wave'].forEach(function (i) { $(i).hidden = true; }); }
  function over(win, locked) {
    var L = G.L, i = LV.indexOf(L), h; closeAll();
    if (L.duel) h = '<h2>' + (G.p1 > G.p2 ? 'Red' : 'Blue') + ' wins!</h2><p>' + G.p1 + ' to ' + G.p2 + '</p><div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>';
    else if (L.free) { var k = 'u4.l4.best.' + L.free, best = A.get(k, 0), nb = G.score > best; if (nb) A.set(k, G.score); h = '<h2>' + (nb ? 'New best!' : 'Lost in the sand') + '</h2><p>' + G.score + ' points from ' + G.n + ' rounds. Best: ' + Math.max(best, G.score) + '.</p><div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>'; }
    else if (win) { var st = !G.miss ? 3 : G.miss === 1 ? 2 : 1; if (!locked) { A.win(L.id, st); var keep = G; G = null; rest(); W.lockIn(LOCK[L.id], L.id, function () { G = keep; EX = null; over(true, true); }); return; } A.party(90); night = 1; h = '<div class="st">' + A.stars(st) + '</div><h2>' + L.name + ' complete</h2><p>' + LOCK[L.id].say + '</p><div class="bt">' + (LV[i + 1] ? '<button class="hi" data-a="next">Next: ' + LV[i + 1].name + '</button>' : '<button class="hi" data-a="free">Endless dig</button>') + '<button data-a="again">Again</button><button data-a="menu">Menu</button></div>'; }
    else h = '<h2>Lost in the sand</h2><p>Put x and y into the first equation. Then into the second. Both have to be exactly true.</p><div class="bt"><button class="hi" data-a="again">Try again</button><button data-a="menu">Menu</button></div>';
    $('menu').innerHTML = '<div class="end">' + h + '</div>'; G = null; rest(); $('menu').querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { var a = b.dataset.a; if (a === 'menu') menu(); else launch(a === 'again' ? L : a === 'free' ? FREE.dig : LV[i + 1]); }; }); $('menu').querySelector('.hi').focus();
  }
  function idle() { return { zl: 0, fx: 3, fy: 4, az: -14, el: 40, dist: 22, tx: 4, ty: 4, th: .4, ax: 0, names: 0, blur: 0, oA: 1, oB: 1, pin: 0, px: 3, py: 4, ga: 0, gb: 0, fA: 2, fB: 2, vA: 0, vB: 0, gs: 1, stone: 1, near: 0, cross: 1, spin: 1 }; }
  function rest() { P.system(XS); X = idle(); Object.assign(Z, X); }
  function best(k) { var b = A.get('u4.l4.best.' + k, 0); return b ? ' · best ' + b : ''; }
  function menu() {
    G = EX = null; night = 0; W.close(); closeAll(); rest();
    $('menu').innerHTML = '<div class="mn"><h1>Zoom In</h1><p>From the sky, every place near the crossing looks right. Put it into both equations, then fly in and see.</p><div class="lv">' + LV.map(function (l, i) { var st = PR.stars[l.id] || 0, open = !i || PR.done[LV[i - 1].id] || PR.done[l.id]; return '<button data-l="' + i + '"' + (open ? '' : ' disabled') + '><b>' + (i + 1) + '. ' + l.name + '</b><small>' + l.d + '</small><span class="st" aria-label="' + st + ' stars">' + A.stars(st) + '</span></button>'; }).join('') + '</div><div class="fr"><button id="exb"' + (W.explored() ? '' : ' class="nw"') + '>Explore the gauges (1 minute)</button><button id="nbk">Notebook</button><b>Keep playing:</b>' + ['dig', 'lights', 'walk'].map(function (k) { return '<button class="hi" data-f="' + k + '">' + FREE[k].name + best(k) + '</button>'; }).join('') + '<button data-f="duel">Quick lights, 2 players</button><label><input type="checkbox" id="calm"' + (calm ? ' checked' : '') + '> Calm (no timer)</label></div><p style="margin:14px 0 0;font-size:16px"><a href="index.html">Lesson 4</a></p></div>'; $('menu').querySelector('.fr').insertAdjacentHTML('afterend', A.shelf()); A.shelfOn($('menu'), T);
    $('menu').querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { launch(LV[+b.dataset.l]); }; }); $('menu').querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { start(FREE[b.dataset.f] || DUEL); }; }); $('exb').onclick = explore; $('nbk').onclick = function () { $('menu').innerHTML = ''; W.notebook(LV.map(function (l) { return [l.id, l.name]; }), menu); }; $('calm').onchange = function () { calm = this.checked; A.set('u4.calm', calm); };
  }
  document.addEventListener('keydown', function (e) {
    if (!G || e.ctrlKey || e.metaKey || e.repeat && !/Arrow/.test(e.key)) return; var k = e.key.toLowerCase(), w = G.w;
    if (G.L.duel) { var i = 'asdjkl'.indexOf(k); if (i >= 0 && k.length === 1) buzz(i < 3 ? 1 : 2, i % 3); return; }
    if (!live()) return;
    if (/^[1-4]$/.test(k)) { if (w.steps.length) choose(+k - 1); else dig(+k - 1); } if (k === 'b') light(0, w.l && w.l[0] ? 0 : 1); if (k === 'g') light(1, w.l && w.l[1] ? 0 : 1); if (k === 'enter' && e.target.tagName !== 'BUTTON') { if (w.steps.length && w.steps[w.at] && w.steps[w.at].many) check(); else if (w.type === 'lights') flyIn(); }
  });
  $('quit').onclick = menu; $('snd').setAttribute('aria-pressed', A.sound); $('snd').onclick = function () { A.setSound(!A.sound); this.setAttribute('aria-pressed', A.sound); };

  /* ---------- drawing ---------- */
  var crab = { joy: 0, sad: 0, tilt: 0 }, night = 0, dusk = 0, Z = idle(), SLOW = { zl: 1.7, el: 2.2, az: 2.2, th: 1.7 };
  function frame(q) {
    requestAnimationFrame(frame); var t = q / 1000, dt = Math.min(.05, t - last), k, u, w; last = t;
    if (live() && G.tm && !document.hidden) { G.t -= dt; if (G.t <= 0) end(false, 'time'); } if (G && G.phase === 'show') { G.rt += dt * 1000; } if (G && !$('wave').hidden) { $('wave').firstElementChild.style.transform = 'scaleX(' + (G.tm ? Math.max(0, G.t / G.tm) : 1) + ')'; $('wave').className = G.tm && G.t < 8 ? 'hot' : ''; } w = G && G.w;
    for (k in X) if (typeof X[k] === 'number') { var z = Z[k] == null ? X[k] : Z[k], sp = SLOW[k] || 5; if ((k === 'fA' || k === 'fB' || k === 'vA' || k === 'vB') && G && G.phase === 'show' && G.w.type !== 'walk' && !G.w.gold && G.rt < 1100) { if (k[0] === 'v') Z[k] = 0; continue; } if (k[0] === 'f' && k.length === 2 && /[AB]/.test(k[1])) sp = 3; Z[k] = Math.abs(X[k] - z) < .0005 ? X[k] : z + (X[k] - z) * (1 - Math.exp(-dt * sp)); }
    for (k in S) if (k in Z) S[k] = Z[k]; var asp = innerWidth / innerHeight, wide = asp > 1.2, V = Object.assign({}, Z); S.az = Z.az + (X.spin ? Math.sin(t * .3) * 14 : 0); V.dist = Z.dist * Math.max(1, .98 / asp) * (asp < 1.2 && w && w.type === 'walk' ? 1.22 : 1); S.sx = wide ? (EX || G ? .17 : .27) : 0; S.sy = EX || G ? (wide ? 0 : EX ? .245 : G.phase === 'show' ? .17 : .2) : wide ? .27 : .1;
    V.step = P.s.step; V.xn = 'x'; V.yn = 'y'; V.ends = 1; V.far = 3; u = Math.pow(2, Z.zl);
    if (w && /gauge|findy|odd/.test(w.type)) { // the gauge fills with what the player has poured in
      var a = w.s.A, f = G.f = G.f && G.f.w === w ? G.f : { w: w, a: 0, b: 0 }, m = 1 - Math.exp(-dt * 9); f.a += (w.gold - f.a) * m; f.b += (w.pink - f.b) * m; V.ga = 0; pour(a, w.p[0], w.p[1], f.a, f.b, G.phase === 'show');
    } else if (Z.ga > .01) V.gs = P.ppu ? 78 / P.ppu * (wide ? .92 : w && w.type === 'walk' ? .44 : .56) : .01;
    V.pcol2 = '#FF6B4A'; V.plab = V.pin > .5 ? pt([Math.round(X.px), Math.round(X.py)]) : ''; if (V.ga > .01) { V.ga = V.ga * Z.pin; V.gb = V.gb * Z.pin; } V.stone = 0; P.draw(V); var h = 78 / P.ppu, s = P.s;
    if (Z.cross > .01) { T.disc('cr', s.x, s.y, .13 * h, P.edge, Z.cross); if (Z.stone > .01) { P.stone(s.x, s.y, .3 * h, Z.stone); var sk = T._pool.stone; sk.position.y = Math.abs(Math.sin(crab.joy * 9)) * .9 * crab.joy * h; sk.rotation.y = crab.joy * 9; } }
    if (w && w.o) { if (Z.near < .9 && !/odd/.test(w.type)) { T.disc('ar', s.x, s.y, 1.02 * h / Math.max(1, u * .55), '#F2492B', 1 - Z.near, 1); T.label('ar', w.type === 'match' ? 'all four are in here' : 'somewhere here', s.x, s.y + 1.4 * h, 0, (1 - Z.near) * (G.phase === 'play' ? 1 : 0), 'tag'); }
      w.o.forEach(function (o, i) { var me = w.p && o[0] === w.p[0] && o[1] === w.p[1]; if (me && w.p) return; T.disc('o' + i, o[0], o[1], .11 * h, P.edge, Z.near); T.label('o' + i, pt(o), o[0], o[1], 0, Z.near * (Z.zl > 1.8 || w.type === 'odd' ? 1 : 0), 'mth ' + (w.p && o[0] < w.p[0] ? 'lf' : 'rt')); }); }
    // the crab digs: it jumps and spins for a right answer, and lands on its back in an empty hole for a wrong one
    crab.joy = Math.max(0, crab.joy - dt * .75); crab.tilt += ((crab.sad ? 2.7 : 0) - crab.tilt) * (1 - Math.exp(-dt * 5)); dusk += (night - dusk) * (1 - Math.exp(-dt * 2)); P.U.day.value = 1 - dusk;
    var menu1 = !G && !EX, showy = G && Z.pin > .5; if (menu1 || showy && !EX) { var ci = (w && /gauge|findy|odd/.test(w.type) ? 1.15 : 1) * (wide || menu1 ? 1 : .7), cx = menu1 ? s.x : V.px, cy = menu1 ? s.y : V.py, e = h * ci; if (w && crab.sad && w.type !== 'gauge') T.disc('hole', V.px, V.py, .34 * h, '#8A5A2B', .8); T.crab(cx + (menu1 ? 1.05 : 1.45) * e, cy - (menu1 ? .55 : .75) * e, (Math.abs(Math.sin(crab.joy * 9)) * 1.3 * crab.joy + (crab.tilt > .5 ? .4 : 0)) * e, Math.sin(t * 2) * .2 + crab.joy * 12.57, 1, 1.05 * e, null, crab.tilt); }
    T.render(t);
  }
  /* L1's gauge: like Zoom.gauge, but the two parts are what the player poured in */
  function pour(e, x, y, a, b, show) { var g = 2, c = e.c, R0 = .34, H = function (q) { return q / c * 3 * g / 2; }, gx = x - .8, gy = y + .35, top = 3 * g / 2, v = Math.round(a + b), good = v === c; T.glass('F', gx, gy, top * 1.42, R0 * 1.15, 1); T.hoop('Fb', gx, gy, .03, R0 * 1.25, .08, P.cA, 1); T.cyl('F1', gx, gy, 0, Math.min(H(a), top * 1.5), R0, C.x, 1); if (H(a) < top * 1.5) T.cyl('F2', gx, gy, H(a), Math.min(H(a + b), top * 1.5), R0, C.y, 1); T.hoop('Fr', gx, gy, top, R0 * 1.3, show && good ? .15 : .08, P.cA, 1); T.seg('Fl', [x, y, .004], [gx, gy, .004], P.cA, 1, .8, .025); T.label('Fm', 'must be ' + n(c), gx - .6, gy, top, 1, 'A lf'); if (show) T.label('Fv', v + (good ? YES : NAY), gx, gy, top * 1.42 + .35, 1, 'tag rd' + (good ? ' good' : '')); }
  function fit() { T.size(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); } addEventListener('resize', fit); fit();
  window.U4G = { SK: SK, W: W, LOCK: LOCK, choose: choose, get G() { return G; }, deal: deal, kind: Q.kind, why: why };
  menu(); requestAnimationFrame(frame);
})();
