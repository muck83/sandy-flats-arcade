/* Light Trails: the Lesson 5 homework game. The student gives a walker its directions, then watches it follow them.
   Every round is a list of steps; nothing moves until a step is answered. Round types:
     walk   write the directions for an equation: start, across, climb
     at     given x, find y          odd    three places are on the trail: find the one that is not
     cross  predict where two trails cross, then test the place in both equations yourself
     both   which of three places is on both trails
     turn   change x + y = 7 into directions          edge   find both edges, then join them
     make   write directions that cross blue at a chosen place
   help: 2 coached one step at a time (a slip costs nothing) · 1 a hint · 0 none.  Saves as homework game g65. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, Q = U4Walk, R = Q.R, M = Q.M, n = Q.n, num = Trails.num;
  var T = new Tide($('cv'), { nx: 8, ny: 8, layer: $('layer'), alpha: true }), S = T.S, PIC = Trails(T, 0, 0);
  var LV = [
    { id: 'L1', name: 'Give directions', d: 'Start, then climb. You write it, Blue walks it.', r: [['walk', 0, 2], ['walk', 0, 1], ['at', 0, 1], ['odd', 0, 1], ['walk', 0, 0]] },
    { id: 'L2', name: 'Down, flat, half', d: 'Climbs that go down, stay flat or need big steps.', r: [['walk', 'down', 2], ['walk', 'half', 2], ['walk', 'flat', 1], ['odd', 1, 0], ['walk', 'half', 0], ['at', 1, 0]] },
    { id: 'L3', name: 'Two trails', d: 'Predict the crossing. Prove it in both.', r: [['cross', 0, 2], ['cross', 1, 1], ['both', 1, 1], ['cross', 1, 0], ['cross', 2, 0]] },
    { id: 'L4', name: 'Make the directions', d: 'x + y = 7 has no directions yet. Find them.', r: [['turn', 1, 2], ['edge', 0, 2], ['turn', 1, 1], ['edge', 0, 0], ['cross', 'std', 1]] },
    { id: 'L5', name: 'Trail engineer', d: 'Aim a trail yourself. Some starts are below zero.', boss: true, t: 120, r: [['make', 1, 1], ['walk', 'low', 1], ['odd', 'std', 0], ['cross', 'std', 0], ['make', 1, 0], ['walk', 'low', 0]] }];
  var FREE = { walk: { name: 'Endless directions', free: 'walk', t: 70 }, cross: { name: 'Endless crossings', free: 'cross', t: 120 }, odd: { name: 'Endless odd one out', free: 'odd', t: 60 } }, DUEL = { name: 'Both trails', duel: true };
  var A = U4Arcade('g65', LV, 'Light Trails', 'city'), P = A.P, calm = A.get('u4.calm', false), G = null, EX = null, V = null, last = 0;
  function sA(q) { return '<span class="A">' + q + '</span>'; } function sB(q) { return '<span class="B">' + q + '</span>'; } function pt(x, y) { return '(' + n(x) + ', ' + n(y) + ')'; }
  function eq(l, c, f) { return Q.html(l, c || 'A', f); }
  function mk(p, q, b) { return { p: p, q: q, b: b }; }
  function opts(right, wrong) { var o = [[right]], seen = {}; seen[right] = 1; wrong.forEach(function (w) { if (!seen[w[0]]) { seen[w[0]] = 1; o.push(w); } }); return o; }
  function put(l, x) { // the right side with a number in place of x
    if (!l.p) return n(l.b); var k = Q.co(l.p, l.q, 1); return (k === '' || k === '−' ? k + (k ? '(' + n(x) + ')' : n(x)) : k + '(' + n(x) + ')') + (l.b ? (l.b < 0 ? ' − ' : ' + ') + Math.abs(l.b) : '');
  }
  function putStd(l, x, y) { var a = -l.p, b = l.q, d = l.b * l.q; if (a < 0) { a = -a; b = -b; d = -d; } function t(k, v) { return Math.abs(k) === 1 ? n(v) : Math.abs(k) + '(' + n(v) + ')'; } return t(a, x) + (b < 0 ? ' − ' : ' + ') + t(b, y) + ' = ' + n(d); }
  function test(l, f, x, y) { return f === 'std' && l.p ? putStd(l, x, y) : n(y) + ' = ' + put(l, x); }
  function ud(p) { return !p ? 'flat' : Math.abs(p) + (p > 0 ? ' up' : ' down'); }

  /* ---------- quick checks: what each level takes for granted ---------- */
  var SK = {
    start: { tip: 'At the start x is 0, so only the number alone is left. That is the start.', make: function () { var m = R(2, 4), b; do b = R(1, 7); while (b === m); return { q: 'Put Blue at the start of ' + eq(mk(m, 1, b)) + '.', set: [['b', 'Start', 0, 0, 8]], want: { b: b }, why: function (v) { return v.b === m ? m + ' is the number with x. That is the climb.' : SK.start.tip; }, show: function (v) { return { Am: m, Ab: v.b, Aw: 1 }; } }; } },
    times: { tip: '3x means 3 times x.', make: function () { var m = R(2, 4), x = R(3, 6); return { q: 'x is ' + x + '. What is ' + M(m + Q.X) + '?', o: opts(m * x, [[m + x, m + 'x means ' + m + ' times x, not ' + m + ' plus x.'], [+('' + m + x), 'Don\'t write the numbers side by side. ' + m + 'x means ' + m + ' times ' + x + '.']]) }; } },
    neg: { tip: '−x + 7 is the same as 7 − x.', make: function () { var b = R(6, 9), x = R(1, 4); return { q: 'x is ' + x + '. What is ' + M('−' + Q.X + ' + ' + b) + '?', o: opts(b - x, [[b + x, 'The minus sign takes x away: ' + b + ' − ' + x + '.'], [n(-b - x), 'Only the x is negative. The ' + b + ' is added.']]) }; } },
    half: { tip: '½x is half of x. Halve first, then add.', make: function () { var x = R(2, 5) * 2, b = R(1, 4); return { q: 'x is ' + x + '. What is ' + M('½' + Q.X + ' + ' + b) + '?', o: opts(x / 2 + b, [[2 * x + b, 'That is double ' + x + '. ½x is half of it.'], [x + b, 'Halve the ' + x + ' before you add ' + b + '.']]) }; } },
    pair: { tip: 'In (3, 5), go 3 across first. Then go 5 up.', make: function () { var x = R(1, 7), y; do y = R(1, 7); while (y === x); return { q: 'Put the light at ' + M(pt(x, y)) + '.', set: [['x', 'Across, x', 0, 0, 8, 'x'], ['y', 'Up, y', 0, 0, 8, 'y']], want: { x: x, y: y }, why: function (v) { return v.x === y && v.y === x ? 'Those are swapped. ' + SK.pair.tip : SK.pair.tip; }, show: function (v) { return { pt: 1, px: v.x, py: v.y, leg: 1 }; } }; } },
    test: { tip: 'A place is on the trail only if its two numbers make the equation true.', make: function () { var m = R(2, 3), b = R(1, 3), x = R(1, 2), t = R(0, 1), y = m * x + b, z = t ? y : y - 1; return { q: 'Is ' + M(pt(x, z)) + ' on the trail of ' + eq(mk(m, 1, b)) + '?', o: t ? [['Yes'], ['No', put(mk(m, 1, b), x) + ' is ' + y + ', and y is ' + z + '. So it is true.']] : [['No'], ['Yes', put(mk(m, 1, b), x) + ' is ' + y + ', but y is ' + z + '.']] }; } },
    zero: { tip: 'When x is 0, the x part disappears.', make: function () { var k = R(2, 3), y = R(2, 4); if (k === 2 && y === 2) y = 5; return { q: 'x is 0 in ' + M(Q.X + ' + ' + k + Q.Y + ' = ' + k * y) + '. What is y?', o: opts(y, [[k * y, k + ' lots of y make ' + k * y + '. What is one y?'], [k * y - k, 'It is ' + k + ' times y, so divide by ' + k + '. Don\'t subtract.']]) }; } },
    below: { tip: 'A minus sign in front of the number alone puts the start below 0.', make: function () { var m = R(2, 4), b; do b = R(1, 4); while (b === m); return { q: 'Where does ' + eq(mk(m, 1, -b)) + ' start?', o: opts(n(-b), [[b, 'Look at the sign. x is 0, so y is 0 − ' + b + '.'], [m, 'That is the climb: the number with x.']]) }; } }
  };
  /* ---------- after each level: three questions, then a line for the Notebook ---------- */
  var LOCK = {
    L1: { items: [
      function () { var m = R(2, 4), b = m + R(1, 3); return { q: 'What are the directions for ' + eq(mk(m, 1, b)) + '?', o: [['Start at ' + b + '. 1 across, ' + m + ' up.'], ['Start at ' + m + '. 1 across, ' + b + ' up.', 'Those are swapped. The number with x is the climb.'], ['Start at 0. ' + b + ' across, ' + m + ' up.', 'When x is 0, y is ' + b + '. So the start is ' + b + '.']], yes: 'Yes. Number alone: start. Number with x: climb.' }; },
      { q: M('4 = 2(1) + 2') + ' is true. What does that tell you about (1, 4)?', o: [['It is on the trail of y = 2x + 2.'], ['It is where y = 2x + 2 starts.', 'The start is where x is 0. Here x is 1.'], ['Nothing, until you draw it.', 'You don\'t need the drawing. Every true pair is on the trail.']], yes: 'Yes. True pairs are on the trail, and only true pairs.' },
      { q: 'Gus walks ' + M('y = 5x + 2') + ' from a start of 5. How can Gus find the mistake?', o: [['Put x = 0 in the equation'], ['Make the line longer', 'A longer wrong line is still wrong.'], ['Use a sharper pencil', 'The line is neat. The start is the problem.']], yes: 'Yes. 5(0) + 2 is 2, so the start is 2.' }], say: 'The number alone is the start. The number with x is the climb for each step across. The trail is every pair that makes the equation true.' },
    L2: { items: [
      function () { var b = R(6, 9); return { q: 'Blue follows ' + eq(mk(-2, 1, b)) + '. Where is Blue after 1 step?', o: opts(pt(1, b - 2), [[pt(1, b + 2), 'The climb is negative 2, so Blue goes down.'], [pt(b - 2, 1), 'x comes first: 1 across.']]), yes: 'Yes. Start at ' + b + ', then 2 down.' }; },
      { q: 'What is the easiest way to draw ' + M('y = ⅓x + 2') + '?', o: [['3 across, 1 up'], ['1 across, 3 up', 'That is a climb of 3. A third is much less steep.'], ['1 across, ⅓ up', 'True, but it lands between the lines. Take more steps at once.']], yes: 'Yes. Three thirds make 1 whole climb.' },
      { q: 'Which place is on the trail ' + M('y = 4') + '?', o: [['(7, 4)'], ['(4, 7)', 'That has x = 4. Here y must be 4.'], ['None. There is no x.', 'x can be any number. Only y is fixed.']], yes: 'Yes. x can be anything, but y is always 4.' }], say: 'A negative climb goes down. For ½x, take 2 across and 1 up. With no x at all, the trail is flat.' },
    L3: { items: [
      { q: 'Two trails cross at (3, 5). What do you know?', o: [['x = 3 and y = 5 make both equations true'], ['Both walkers started at 3', 'The start is where x is 0. They met later, at x = 3.'], ['Both walkers climb 5', 'They have different climbs. That is why they cross.']], yes: 'Yes. That is what a solution is.' },
      { q: 'A pair fits the first equation but not the second. Where is it?', o: [['On the first trail only'], ['Where the trails cross', 'The crossing fits both equations.'], ['On no trail', 'It makes one equation true, so it is on that trail.']], yes: 'Yes. One tick means one trail.' },
      { q: 'You read (2, 3) for ' + M('y = x + 1') + ' and ' + M('y = 3x − 2') + '. Is it the solution?', o: [['No. It only fits the first one.'], ['Yes. 3 = 2 + 1.', 'That is one tick. Now try 3(2) − 2.'], ['Yes. It fits both.', '3(2) − 2 is 4, not 3.']], yes: 'Yes. Always check both.' }], say: 'Where two trails cross, both equations are true. Read the place, then prove it with two ticks.' },
    L4: { items: [
      function () { var b = R(5, 9); return { q: M(Q.X + ' + ' + Q.Y + ' = ' + b) + '. What are the directions?', o: [['Start at ' + b + '. 1 across, 1 down.'], ['Start at ' + b + '. 1 across, 1 up.', 'Then the total would grow. It must stay ' + b + '.'], ['Start at 0. 1 across, ' + b + ' up.', 'When x is 0, y must be ' + b + '.']], yes: 'Yes. 1 more x means 1 less y.' }; },
      { q: 'Where does ' + M('2x + 3y = 12') + ' touch the bottom edge?', o: [['(6, 0)'], ['(0, 4)', 'That is the left edge, where x is 0. At the bottom, y is 0.'], ['(12, 0)', 'y is 0, so 2x is 12. What is one x?']], yes: 'Yes. y is 0 there, and 2(6) = 12.' },
      { q: 'Lina knows two places on a straight trail. What can Lina do?', o: [['Join them. That is the whole trail.'], ['Nothing. She needs ten.', 'It is straight, so two places are enough.'], ['Guess the rest.', 'No guess needed. A ruler does it.']], yes: 'Yes. Two places fix a straight line.' }], say: 'x + y = 7 only gives a total. Get y alone to find the directions, or find the two edges (x = 0, then y = 0) and join them.' },
    L5: { items: [
      { q: 'Green starts at 7 and must reach (3, 1). What climb?', o: [['2 down for each step'], ['6 down for each step', 'It drops 6 in 3 steps. How much is that for one step?'], ['3 down for each step', 'After 3 steps that is 9 down. It needs 6.']], yes: 'Yes. 6 down shared over 3 steps.' },
      { q: 'Where does ' + M('y = 3x − 4') + ' start?', o: [['At −4, below zero'], ['At 4', 'Look at the sign: 3(0) − 4 is −4.'], ['At 3', 'That is the climb.']], yes: 'Yes. x is 0 there.' },
      { q: 'Your two lines cross close to (4, 2). What next?', o: [['Put x = 4 and y = 2 in both equations'], ['Write it down. It looks right.', 'Close is not enough. Numbers can prove it.'], ['Draw thinner lines.', 'That helps you read it, but it proves nothing.']], yes: 'Yes. The graph finds it. The check proves it.' }], say: 'I can aim a trail: find the total climb and share it over the steps. I can prove a crossing by testing it in both equations.' }
  };
  function base() { return { floor: .92, ax: 1, nm: 1, Aw: 0, At: 0, As: 0, Al: 0, Ad: 0, Ax: 0, Ag: 0, Am: 1, Ab: 0, Ac: 1, Bw: 0, Bt: 0, Bs: 0, Bl: 0, Bd: 0, Bx: 0, Bg: 0, Bm: 1, Bb: 0, Bc: 1, Gt: 0, Gx: 0, Gm: 1, Gb: 0, meet: 0, mx: 0, my: 0, lA: 0, lAx: null, lAy: 3.4, lB: 0, lBx: null, lBy: 3.4, lq: 1, pt: 0, px: 0, py: 0, leg: 0, want: 0, spots: null, col: null }; }
  V = base();
  function set(o) { for (var k in o) V[k] = o[k]; } function lineA(l) { set({ Am: l.p / l.q, Ab: l.b, Ac: l.q }); } function lineB(l) { set({ Bm: l.p / l.q, Bb: l.b, Bc: l.q }); }
  var W = U4Warm({ key: 'l5', get: A.get, set: A.set, good: function () { A.good({ streak: 0 }); }, bad: A.bad, skills: SK, need: { L1: ['start', 'times'], L2: ['neg', 'half'], L3: ['pair', 'test'], L4: ['zero'], L5: ['below'] },
    live: function (v, it) { // the picture behind a check, a lock-in or Explore
      EX = {}; V = base(); PIC.ox = PIC.oy = 0; run.A = run.B = 0;
      if (it) { if (it.show) set(it.show(v)); else set({ lA: 1 }); return; }
      lineA(mk(v.up, v.ac, v.b)); run.A = run.goA = 8; set({ At: 1, As: 1, Ad: 1, Aw: 0, pt: 1, px: 4, py: 6 }); EX.html = eq(mk(v.up, v.ac, v.b));
    } });

  /* ---------- the steps of each round ----------
     a step: { goal, coach, work, o: [[text, why wrong], ...] } or { goal, set: [[key, label, start, min, max, words]], btn, test(v) → '' or why }
     then(value): what the picture does when it is right · soft: a slip costs nothing */
  var SLOPE = { down: [[-1, 1], [-2, 1], [-3, 1]], half: [[1, 2], [-1, 2], [1, 3], [2, 3]], flat: [[0, 1]] };
  function pickLine(k) { if (k === 'low') return Q.line(2, { low: true }); if (SLOPE[k]) return Q.line(1, { s: Q.pick(SLOPE[k]) }); return easy(k); }
  function easy(k) { return k ? Q.line(k) : Q.line(0, { s: Q.pick([[2, 1], [2, 1], [3, 1], [1, 1]]) }); } // a climb of 1 hides its number, so it is rare
  function stdLine() { for (; ;) { var l = Q.line(1, { s: Q.pick([[-1, 1], [-1, 1], [-2, 1], [-1, 2], [-3, 1], [-2, 3]]) }), xe = -l.b * l.q / l.p; if (l.b >= 2 && xe % 1 === 0 && xe >= 1 && xe <= 8) return l; } }
  function edgeLine() { var l; do l = stdLine(); while (l.p === -1 && l.q === 1); return l; }
  function walkWhy(l, v) { // the directions v were wrong: say how, with the first place that fails
    var b = v.b, m = v.up / v.ac, c = l.p / l.q; if (b === l.p && l.q === 1 && v.up / v.ac === l.b) return 'The start and the climb are swapped. ' + SK.start.tip;
    if (b !== l.b) return 'When x is 0, y is ' + M(put(l, 0)) + ', which is ' + n(l.b) + '. So the start is ' + n(l.b) + ', not ' + n(b) + '.';
    if (m === -c && c) return 'The start is right. But the climb is ' + (c < 0 ? 'negative, so the trail goes down.' : 'positive, so the trail goes up.');
    if (l.q > 1) return 'The start is right. ' + l.q + ' across gives ' + M(put(l, l.q)) + ' = ' + n(Q.at(l, l.q)) + '. That is ' + ud(l.p) + ' for ' + l.q + ' across.'; if (!l.p) return 'There is no x, so y never changes. The trail is flat.';
    return 'The start is right. 1 across gives ' + M(put(l, 1)) + ' = ' + n(l.b + l.p) + '. That is ' + ud(l.p) + ' from ' + n(l.b) + '.';
  }
  var UP = function (v) { return ud(v); };
  function dirs(c, low) { return [['b', 'Start at', 0, low ? -4 : 0, 8, n], ['ac', 'Across', 1, 1, 3, n], ['up', 'Climb', 0, -4, 4, UP]].map(function (s) { s[6] = c; return s; }); }
  function sayW(l, c) { return (c || 'Blue') + ': start at ' + n(l.b) + ', then ' + Q.stride(l); }

  var MAKE = {
    walk: function (w) {
      var l; do l = w.l = pickLine(w.k); while (w.help === 2 && l.p === 1 && l.q === 1); var y1 = Q.at(l, l.q); w.low = w.k === 'low'; w.clue = eq(l); lineA(l); set({ lA: 1 });
      var end = { ok: sayW(l) + '. Every place on this trail makes ' + eq(l) + ' true.' };
      if (w.help === 2) return [
        { goal: 'Where does Blue start?', coach: 'Blue has taken no steps yet, so x is 0. Work out ' + M(put(l, 0)) + '.', soft: 1, o: opts('At ' + l.b, [['At ' + n(l.p / l.q === l.p ? l.p : l.q), (l.q > 1 ? l.q + ' is part of the climb.' : n(l.p) + ' is the number with x.') + ' x is 0, so that part is 0.'], ['At 0', 'x is 0, but y is ' + M(put(l, 0)) + '.'], ['At ' + (l.b + 1), 'Put 0 in place of x: ' + M(put(l, 0)) + '.']]), then: function () { set({ lA: 0, Aw: 1, Ad: 1 }); } },
        l.q > 1 ? { goal: 'Choose steps that land on a corner of the grid.', coach: '1 across would only be ' + num(Math.abs(l.p)) + '⁄' + l.q + (l.p > 0 ? ' up' : ' down') + ': between the lines. Take ' + l.q + ' across at once. ' + M(put(l, l.q)) + ' = ' + y1 + ', and Blue is at ' + l.b + ' now.', soft: 1, o: opts(l.q + ' across, ' + ud(l.p), [[l.q + ' across, ' + ud(l.p * l.q), 'That is a whole climb of ' + Math.abs(l.p) + ' for every step. It is only a part of 1.'], [Math.abs(l.p) + ' across, ' + ud(l.p < 0 ? -l.q : l.q), 'Upside down. The bottom number is how many steps across.'], [l.q + ' across, ' + ud(-l.p), 'Look at the sign of the climb.']]), then: go }
          : { goal: 'Blue goes 1 across. How far up or down?', coach: 'Now x is 1. ' + M(put(l, 1)) + ' = ' + n(y1) + ', and Blue is at ' + l.b + ' now.', soft: 1, o: opts(ud(l.p), [[ud(-l.p), 'From ' + l.b + ' to ' + n(y1) + ' is the other way.'], [ud(l.b), l.b + ' was the start. The climb is the number with x.'], [ud(l.p + (l.p > 0 ? 1 : -1)), 'Count from ' + l.b + ' to ' + n(y1) + '.']]), then: go }].concat(end);
      function go() { set({ At: 1, As: 1, Al: 1, Ad: 1 }); run.goA = 8; }
      return [{ goal: 'Write Blue\'s directions. Then press Walk.', coach: w.help ? (w.low ? 'The number alone can be below zero. ' : 'The number alone is the start. ') + 'The number with x is the climb.' + (w.k === 'flat' ? ' What if there is no x?' : '') : '', set: dirs('A', w.low), btn: 'Walk',
        test: function (v) { return v.b === l.b && v.up * l.q === l.p * v.ac ? '' : walkWhy(l, v); }, then: function (v) { set({ lA: 0, Aw: 1, At: 1, As: 1, Al: 1, Ad: 1, Ac: v.up ? v.ac : 1 }); run.goA = 8; }, fail: wrongWalk }, end];
    },
    at: function (w) {
      var l, x; do { l = w.k ? Q.line(R(1, 2)) : easy(0); x = R(2, 6); } while (!l.p || !Q.whole(l, x) || Q.at(l, x) < 0 || Q.at(l, x) > 8 || x === Q.at(l, x)); w.l = l; var y = Q.at(l, x); w.clue = eq(l); lineA(l); set({ lA: 1, lAx: x, lAy: 0, col: x });
      return [{ goal: 'Blue is ' + x + ' across. How far up is the trail there?', coach: w.help ? 'Put ' + x + ' in place of x: ' + M(put(l, x)) + '.' : '', o: opts('y = ' + y, [['y = ' + n(y - l.b), 'You have the climb. Now count the start too: ' + n(l.b) + '.'], ['y = ' + n(x + l.b), 'Use the climb: ' + M(put(l, x)) + '.'], ['y = ' + (y + (y > 6 ? -1 : 1)), 'Work it out: ' + M(put(l, x)) + ' = ' + y + '.'], ['y = ' + (y > 1 ? y - 2 : y + 2), 'Work it out: ' + M(put(l, x)) + ' = ' + y + '.']].filter(function (q) { return q[0].indexOf('−') < 0; }).slice(0, 3)), then: function () { set({ lAy: y, At: 1, Ag: 1, pt: 1, px: x, py: y }); run.goA = 8; }, fail: function () { this.then(); } }, { ok: M(n(y) + ' = ' + put(l, x)) + ' is true, so ' + pt(x, y) + ' is on the trail.' }];
    },
    odd: function (w) {
      var l, f = w.k === 'std' ? 'std' : 'y', c, o, i; for (; ;) { l = f === 'std' ? stdLine() : easy(w.k ? R(1, 2) : 0); c = []; for (i = 0; i <= 8; i++) if (Q.whole(l, i) && Q.at(l, i) >= 0 && Q.at(l, i) <= 8) c.push([i, Q.at(l, i)]); if (c.length < 3) continue; while (c.length > 3) c.splice(R(0, c.length - 1), 1); o = [R(1, 7), R(1, 7)]; var g = o[1] - Q.at(l, o[0]); if (Math.abs(g) >= 1 && Math.abs(g) <= 3 && c.every(function (q) { return Math.abs(q[0] - o[0]) + Math.abs(q[1] - o[1]) > 1; })) break; }
      c.push(o); c.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); w.l = l; w.odd = o; w.clue = eq(l, 'A', f); lineA(l); set({ spots: c.map(function (q, j) { return { x: q[0], y: q[1], t: 'ABCD'[j], hit: 0, bad: q === o }; }) });
      return [{ goal: 'Three of these places are on Blue\'s trail. Which one is not?', coach: w.help ? 'Test each pair in the equation. Three are true and one is false.' : '', keep: 1, o: [V.spots.filter(function (q) { return q.bad; })[0]].concat(V.spots.filter(function (q) { return !q.bad; })).map(function (q) { return [q.t + ' ' + pt(q.x, q.y), M(test(l, f, q.x, q.y)) + ' is true, so ' + q.t + ' is on the trail.']; }),
        then: function () { V.spots.forEach(function (q) { q.hit = q.bad ? 0 : 1; }); set({ At: 1, Ag: 1, Aw: 1 }); run.goA = 8; }, fail: function () { this.then(); } }, { ok: 'For ' + pt(o[0], o[1]) + ', ' + M(test(l, f, o[0], o[1])) + ' is false. So it is off the trail.' }];
    },
    cross: function (w) {
      var q, std = w.k === 'std'; if (w.help === 2) do q = Q.pair(1); while (q.x !== 2 || q.A.q > 1 || q.B.q > 1 || q.A.b === q.B.b); else do q = Q.pair(std ? 1 : w.k, { std: std }); while (q.A.b === q.B.b || q.x < 2 && w.k); w.q = q; w.f = std ? 'std' : 'y';
      w.clue = eq(q.A, 'A') + '<br>' + eq(q.B, 'B', w.f); lineA(q.A); lineB(q.B); set({ Aw: 1, Bw: 1 });
      function walk() { set({ At: 1, Bt: 1, As: 1, Bs: 1, Ad: 1, Bd: 1 }); }
      var fin = { ok: pt(q.x, q.y) + ' is on both trails. It makes both equations true, so it is the solution.', done: function () { set({ As: 0, Bs: 0, Al: 0, Bl: 0, At: 1, Bt: 1, Ag: 1, Bg: 1, Aw: 1, Bw: 1, meet: 1, mx: q.x, my: q.y, pt: 0 }); run.goA = run.goB = 8; } };
      if (w.help === 2) { var a1 = Q.at(q.A, 1), b1 = Q.at(q.B, 1), tb = function (k) { var h = function (c, t, v) { return '<tr><th class="' + c + '">' + t + '</th>' + v.map(function (z) { return '<td>' + z + '</td>'; }).join('') + '</tr>'; }; return '<table class="tx">' + h('x', '<i>x</i>', [0, 1, 2]) + h('A', 'Blue', [q.A.b, k > 0 ? a1 : '', k > 2 ? q.y : '']) + h('B', 'Green', [q.B.b, k > 1 ? b1 : '', k > 2 ? q.y : '']) + '</table>'; }, off = function (l, y) { return [['' + n(Q.at(l, 1) - 2 * l.p), 'Blue and Green each have a sign on their climb. This one goes ' + (l.p > 0 ? 'up.' : 'down.')], ['' + n(l.b), 'That is the start. Now take 1 step.'], ['' + (y + 1), 'Start at ' + l.b + ', then ' + ud(l.p) + '.'], ['' + (y + 2), 'Start at ' + l.b + ', then ' + ud(l.p) + '.']].slice(0, 3); };
        return [{ goal: 'Blue starts at ' + q.A.b + '. Where is Blue after 1 step?', coach: 'Blue\'s climb is the number with x.', work: tb(0), soft: 1, o: opts('' + a1, off(q.A, a1)), then: function () { walk(); run.goA = 1; } },
          { goal: 'Green starts at ' + q.B.b + '. Where is Green after 1 step?', coach: 'Green goes ' + (q.B.p > 0 ? 'up' : 'down') + ' for every step.', work: tb(1), soft: 1, o: opts('' + b1, off(q.B, b1)), then: function () { run.goB = 1; } },
          { goal: 'Take one more step each. Where are they?', coach: 'Blue: ' + a1 + ', then ' + ud(q.A.p) + '. Green: ' + b1 + ', then ' + ud(q.B.p) + '.', work: tb(2), soft: 1, o: opts('Both at ' + q.y, [['Blue ' + q.y + ', Green ' + b1, 'Green steps too: ' + b1 + ', then ' + ud(q.B.p) + '.'], ['Blue ' + a1 + ', Green ' + q.y, 'Blue steps too: ' + a1 + ', then ' + ud(q.A.p) + '.']]), then: function () { run.goA = run.goB = 2; } },
          { goal: 'So where do the trails cross?', coach: '2 steps across, and both are ' + q.y + ' up.', work: tb(3), soft: 1, o: opts(pt(2, q.y), [[pt(q.y, 2), 'x comes first: how far across.'], [pt(0, q.y), 'They took 2 steps across.'], [pt(1, a1), 'After 1 step they were not together yet.']]) }].concat(fin); }
      function pred(again) { return { goal: again ? 'Choose another place, and test it again.' : 'Predict: where will the two trails cross?', coach: (w.help || again > 1 ? sA(sayW(q.A)) + '.<br>' + sB(sayW(q.B, 'Green')) + '.' : again ? 'Hint: work out both walkers one step at a time.' : ''), set: [['x', 'Across, x', 0, 0, 8, n, 'x'], ['y', 'Up, y', 0, 0, 8, n, 'y']], btn: 'Test this place', test: function () { return ''; }, then: function (v) { w.g = v; set({ pt: 1, px: v.x, py: v.y }); }, next: function () { return judge(again || 0); } }; }
      function judge(again) { var g = w.g, tA = Q.on(q.A, g.x, g.y), tB = Q.on(q.B, g.x, g.y); return { goal: 'Is ' + pt(g.x, g.y) + ' true in both equations?', coach: '', judge: [[eq(q.A, 'A'), test(q.A, 'y', g.x, g.y), tA], [eq(q.B, 'B', w.f), test(q.B, w.f, g.x, g.y), tB]], both: tA && tB, next: function () { return tA && tB ? null : pred(again + 1); }, then: function () { if (tA && tB) { walk(); run.goA = run.goB = q.x; } }, fail: function () { fin.done(); } }; }
      return [pred(0), fin];
    },
    both: function (w) {
      var q, p; do { q = Q.pair(w.k, { std: w.std }); p = Q.places(q); } while (!p); w.q = q; w.p = p; w.clue = eq(q.A) + '<br>' + eq(q.B, 'B', w.std ? 'std' : 'y'); lineA(q.A); lineB(q.B); set({ spots: p.map(function (z, i) { return { x: z.x, y: z.y, t: 'ABC'[i], hit: 0, bad: z.k !== 'both' }; }) });
      var L = V.spots; function why(z, i) { return z.k === 'both' ? '' : 'ABC'[i] + ' is only on ' + (z.k === 'A' ? 'Blue' : 'Green') + '\'s trail. For ' + (z.k === 'A' ? 'Green' : 'Blue') + ', ' + M(test(z.k === 'A' ? q.B : q.A, z.k === 'A' && w.std ? 'std' : 'y', z.x, z.y)) + ' is false.'; }
      var o = p.map(function (z, i) { return ['ABC'[i] + ' ' + pt(z.x, z.y), why(z, i), z.k]; }); w.ans = o.findIndex(function (z) { return z[2] === 'both'; }); o.sort(function (a, b) { return (b[2] === 'both') - (a[2] === 'both'); });
      return [{ goal: 'Which place is on both trails?', coach: w.help ? 'Each wrong place fits only one equation. Test the pairs.' : '', keep: 1, o: o, then: function () { L.forEach(function (z) { z.hit = z.bad ? 0 : 1; }); set({ At: 1, Bt: 1, Ag: 1, Bg: 1, Aw: 1, Bw: 1 }); run.goA = run.goB = 8; }, fail: function () { this.then(); } }, { ok: pt(q.x, q.y) + ' makes both equations true.' }];
    },
    turn: function (w) {
      var l; do l = stdLine(); while (l.q > 1 || w.help === 2 && l.p !== -1); w.l = l; w.clue = eq(l, 'A', 'std'); lineA(l); set({ lA: 1 }); var c = l.b, k = -l.p, X = M((k > 1 ? k : '') + Q.X), done = { ok: eq(l, 'A', 'std') + ' and ' + eq(l) + ' are the same trail. ' + sayW(l) + '.' };
      function go() { set({ lA: 0, Aw: 1, At: 1, As: 1, Al: 1, Ad: 1 }); run.goA = 8; }
      if (w.help === 2) return [{ goal: 'This only gives a total. At the start x is 0. How far up is Blue?', coach: '0 and what make ' + c + '?', soft: 1, o: opts('' + c, [['0', 'Then the total would be 0. It must be ' + c + '.'], ['1', '0 + 1 is only 1. The total must be ' + c + '.']]), then: function () { set({ lA: 0, Aw: 1, Ad: 1 }); } },
        { goal: 'Blue goes 1 across. What must happen to y?', coach: 'x is 1 more. The total must stay ' + c + '.', soft: 1, o: [['1 down'], ['1 up', 'Then the total would be ' + (c + 2) + '. It must stay ' + c + '.'], ['It stays the same', 'Then the total would be ' + (c + 1) + '. It must stay ' + c + '.']], then: function () { go(); run.goA = 1; } },
        { goal: 'Take x from both sides. Which equation gives these directions?', coach: 'Start at ' + c + '. 1 across, 1 down.', soft: 1, o: opts(eq(l), [[eq(mk(1, 1, c)), 'That climbs 1 up. You took x away, so it is −x.'], [eq(mk(-1, 1, -c)), 'That starts at −' + c + '. The start is ' + c + '.']]), then: go }].concat(done);
      return [{ goal: 'Get y alone. Which one is right?', coach: 'Take ' + X + ' from both sides.', o: opts(eq(l), [[eq(mk(k, 1, c)), 'You took ' + (k > 1 ? k : '') + 'x away, so it must be negative.'], [k > 1 ? eq(mk(-1, 1, c)) : eq(mk(-1, 1, -c)), k > 1 ? 'Take all ' + k + ' of the x, not just one.' : 'The ' + c + ' did not change its sign.'], [eq(mk(-c, 1, k)), 'The start and the climb are swapped.']]), then: function () { w.clue += '<br>' + eq(l); }, fail: function () { this.then(); go(); } },
        { goal: 'Now write Blue\'s directions, and press Walk.', coach: '', set: dirs('A'), btn: 'Walk', test: function (v) { return v.b === l.b && v.up * l.q === l.p * v.ac ? '' : walkWhy(l, v); }, then: function (v) { go(); set({ Ac: v.ac }); }, fail: wrongWalk }, done];
    },
    edge: function (w) {
      var l = w.l = edgeLine(), a = -l.p, b = l.q, d = l.b * l.q, xe = d / a; w.clue = eq(l, 'A', 'std'); lineA(l); set({});
      var done = { ok: 'Two places fix a straight trail: ' + pt(0, l.b) + ' and ' + pt(xe, 0) + '.' }; function join() { set({ At: 1, Ag: 1, Aw: 1, e1: 1, e2: 1 }); run.goA = 8; }
      function T1(k) { return (k > 1 ? k : ''); }
      if (w.help === 2) return [{ goal: 'Find the left edge. There, x is 0. What is y?', coach: 'The x part is 0, so ' + M(T1(b) + Q.Y + ' = ' + d) + '.', soft: 1, o: opts('y = ' + l.b, [['y = ' + d, b + 'y is ' + d + '. What is one y?'], ['y = ' + xe, 'That is for the other edge. Here x is 0.'], ['y = 0', 'x is 0 here, not y.']]), then: function () { set({ e1: 1 }); } },
        { goal: 'Find the bottom edge. There, y is 0. What is x?', coach: 'The y part is 0, so ' + M(T1(a) + Q.X + ' = ' + d) + '.', soft: 1, o: opts('x = ' + xe, [['x = ' + d, a + 'x is ' + d + '. What is one x?'], ['x = ' + l.b, 'That was the left edge. Here y is 0.'], ['x = 0', 'y is 0 here, not x.']]), then: join }].concat(done);
      return [{ goal: 'Find where the trail touches both edges. Then join them.', coach: '', set: [['y', 'x is 0, so y =', 0, 0, 12, n, 'y'], ['x', 'y is 0, so x =', 0, 0, 12, n, 'x']], btn: 'Join them', test: function (v) { return v.x === xe && v.y === l.b ? '' : v.x === l.b && v.y === xe ? 'Those two are swapped. When x is 0, look at the y part.' : v.y !== l.b ? 'When x is 0, ' + M(T1(b) + 'y = ' + d) + '. So y is ' + l.b + '.' : 'When y is 0, ' + M(T1(a) + 'x = ' + d) + '. So x is ' + xe + '.'; }, then: join, fail: join }, done];
    },
    make: function (w) {
      var q; do q = Q.pair(1); while (q.x < 2 || q.B.p === 0 || Math.abs(q.B.p) > 3); w.q = q; w.clue = eq(q.A); lineA(q.A); lineB(q.B); set({ At: 1, Ag: 1, Ax: 8, Bw: w.help ? 1 : 0, lB: w.help ? 0 : 1, spots: [{ x: q.x, y: q.y, t: pt(q.x, q.y), hit: 0 }] }); run.A = run.goA = 8; var rise = q.y - q.B.b;
      function why(v) { var b = w.help ? q.B.b : v.b, e = b + v.up * q.x; if (b + v.up * q.x === q.y) return Q.same(q.A, mk(v.up, 1, 0)) ? 'That is Blue\'s own trail. Two trails that lie on top of each other don\'t cross at one place.' : ''; return q.x + ' steps of ' + ud(v.up) + ' from ' + b + ' end at ' + n(e) + '. You need ' + q.y + '.'; }
      return [{ goal: w.help ? 'Green starts at ' + q.B.b + '. Choose the climb that crosses Blue at ' + pt(q.x, q.y) + '.' : 'Write directions for Green that cross Blue at ' + pt(q.x, q.y) + '.', coach: w.help ? 'From ' + q.B.b + ' to ' + q.y + ' is ' + ud(rise) + ', in ' + q.x + ' steps. How much is that for each step?' : 'There is more than one way.', set: (w.help ? [] : [['b', 'Start at', 0, 0, 8, n, 'B']]).concat([['up', 'Climb for each step', 0, -4, 4, UP, 'B']]), btn: 'Walk', test: why,
        then: function (v) { if (!w.help) lineB(mk(v.up, 1, v.b)); else lineB(mk(v.up, 1, q.B.b)); set({ lB: 0, Bw: 1, Bt: 1, Bs: 1, Bd: 1 }); run.goB = 8; w.mine = mk(v.up, 1, w.help ? q.B.b : v.b); this.end.ok = eq(w.mine, 'B') + ' and ' + eq(q.A) + ' are both true at ' + pt(q.x, q.y) + '.'; },
        fail: function (v) { wrongWalk(v, w.help ? q.B.b : v.b, 'B'); if (w.help) set({ Bw: 1 }); } }, { ok: '' }];
    }
  };
  /* a walker follows wrong directions: red dashes, then the true trail */
  function wrongWalk(v, b, who) { var m = v.up / (v.ac || 1); if (b == null) b = v.b; run.G = 0; set({ Gm: m, Gb: b, Gt: 1, lA: 0, lB: 0, Al: 0, ghost: who || 'A', Aw: 0, Bw: 0, late: 1 }); if (who === 'B') lineB(G.w.q.B); }

  var WORD = { walk: 'Lit up!', at: 'On the trail!', odd: 'Spotted!', cross: 'They meet!', both: 'Both true!', turn: 'New route!', edge: 'Edge to edge!', make: 'Bullseye!' };
  /* ---------- one round, step by step ---------- */
  var run = { A: 0, B: 0, G: 0, goA: 0, goB: 0 }, NEXT = null;
  function view(low) { PIC.ox = low ? -2 : 0; PIC.oy = low ? -4 : 0; }
  function deal(r) { // a new round; also used by the tests
    var w = { type: r[0], k: r[1], help: r[2] == null ? 0 : r[2], std: r[3] }; V = base(); run = { A: 0, B: 0, G: 0, goA: 0, goB: 0 }; if (G) G.w = w; view(r[1] === 'low'); w.low = r[1] === 'low'; w.steps = MAKE[w.type](w); w.end = w.steps[w.steps.length - 1]; w.steps[0].end = w.end; return w;
  }
  function start(L) { G = { L: L, n: 0, hearts: 3, miss: 0, score: 0, combo: 0, p1: 0, p2: 0, f1: 0, f2: 0 }; $('menu').innerHTML = ''; $('card').hidden = $('stat').hidden = false; next(); }
  function next() {
    var L = G.L, r; EX = null; G.rn = (G.rn || 0) + 1;
    if (L.duel) r = ['both', Math.min(2, 1 + (G.n >> 2)), 0, G.n > 5]; else if (L.free === 'walk') r = ['walk', G.n < 2 ? 1 : G.n % 5 === 4 ? 'low' : 2, 0]; else if (L.free === 'cross') r = ['cross', G.n > 3 && G.n % 2 ? 'std' : Math.min(2, 1 + (G.n >> 2)), 0]; else if (L.free) r = ['odd', G.n > 3 && G.n % 2 ? 'std' : G.n > 1 ? 1 : 0, 0]; else r = L.r[G.n];
    deal(r); G.slip = 0; G.tm = G.t = calm || !L.t || L.duel ? 0 : L.free ? Math.max(25, L.t - G.n * 2) : L.t; step(G.w.steps[0]);
  }
  function step(s) {
    var w = G.w; G.s = s; G.phase = 'play'; G.vals = {}; hud(); $('goal').innerHTML = s.goal; $('clue').innerHTML = w.clue; $('work').innerHTML = s.work || ''; $('coach').innerHTML = s.coach || ''; $('fb').innerHTML = ''; $('fb').className = 'wf'; var a = $('act'); a.innerHTML = '';
    if (G.L.duel) { duelCard(); return; }
    if (s.o) { var L = s.o.map(function (q, i) { return [q[0], i]; }); if (s.keep) L.sort(function (x, y) { return x[0] < y[0] ? -1 : 1; }); else for (var i = L.length - 1; i > 0; i--) { var j = R(0, i), t = L[i]; L[i] = L[j]; L[j] = t; } L.forEach(function (q) { var b = document.createElement('button'); b.innerHTML = q[0]; b.dataset.i = q[1]; b.onclick = function () { answer(q[1], b); }; a.appendChild(b); }); }
    if (s.set) { s.set.forEach(function (z) { G.vals[z[0]] = z[2]; }); a.innerHTML = '<div class="stps">' + s.set.map(function (z) { return '<div class="st2"><span class="' + (z[6] || '') + '">' + z[1] + '</span><button data-k="' + z[0] + '" data-v="-1" aria-label="' + z[1] + ', less">−</button><b aria-live="polite">' + z[5](z[2]) + '</b><button data-k="' + z[0] + '" data-v="1" aria-label="' + z[1] + ', more">+</button></div>'; }).join('') + '</div><button class="hi" data-go>' + s.btn + '</button>';
      a.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { var z = s.set.filter(function (q) { return q[0] === b.dataset.k; })[0], v = G.vals[z[0]] + +b.dataset.v; if (v < z[3] || v > z[4] || G.phase !== 'play') return; G.vals[z[0]] = v; b.parentNode.querySelector('b').textContent = z[5](v); A.tone(320 + v * 22, .05, { v: .035 }); }; }); a.querySelector('[data-go]').onclick = function () { answer(G.vals); }; }
    if (s.judge) { s.said = [null, null]; s.judge.forEach(function (q, i) { var d = document.createElement('div'); d.className = 'jd'; d.innerHTML = '<span>' + (w.help ? M(q[1]) : q[0]) + '</span><button data-t="1">True</button><button data-t="0">False</button>'; d.querySelectorAll('button').forEach(function (b) { b.onclick = function () { if (G.phase !== 'play' || s.said[i] !== null) return; var say = b.dataset.t === '1'; if (say !== q[2]) { b.className = 'no'; s.why = M(q[1]) + ' is ' + (q[2] ? 'true.' : 'false.'); fail(s); return; } b.className = 'ok'; s.said[i] = say; A.tone(620, .1); if (s.said[0] !== null && s.said[1] !== null) pass(s); }; }); a.appendChild(d); }); }
    var f = a.querySelector('button'); if (f && innerWidth > 899) f.focus({ preventScroll: true });
  }
  function answer(v, b) {
    var s = G.s; if (G.phase !== 'play') return;
    if (s.o) { if (!v) { b.className = 'ok'; pass(s); } else { b.className = 'no'; s.why = s.o[v][1]; if (s.soft) { b.disabled = true; A.bad(); note(s.why, ''); } else fail(s); } return; }
    var why = s.test(v); if (!why) pass(s, v); else { s.why = why; fail(s, v); }
  }
  function note(h, c) { $('fb').className = 'wf ' + (c || ''); $('fb').innerHTML = '<p>' + h + '</p>'; }
  function pass(s, v) {
    G.phase = 'move'; if (s.then) s.then(v); A.tone(660, .12); var w = G.w, nx = s.next ? s.next() : w.steps[w.steps.indexOf(s) + 1]; $('clue').innerHTML = w.clue;
    if (nx && nx !== w.end && nx.goal) { if (s.judge) { note('Right: it is not true in both. So it is not the crossing.', 'ok'); after(1600, function () { step(nx); }); } else after(s.set ? 250 : 900, function () { step(nx); }); return; }
    var e = w.end; after(e.done && s.judge ? 1700 : 500, function () { if (e.done) e.done(); finish(true, e.ok); });
  }
  function after(ms, f) { var g = G, k = G.rn; setTimeout(function () { if (G === g && G.rn === k) f(); }, ms); }
  function fail(s, v) { G.phase = 'move'; if (s.fail) s.fail(v); finish(false, s.why); }
  function finish(ok, h) {
    G.phase = 'show'; G.ok = ok; $('act').innerHTML = ''; $('coach').innerHTML = ''; if (ok) { T.joy = performance.now(); A.good({ streak: G.combo + 1, word: WORD[G.w.type] }); } else A.bad();
    if (ok) { G.combo++; G.score += 10 + 5 * Math.min(6, G.combo - 1) + (G.tm ? Math.ceil(G.t / 10) : 0); } else { G.miss++; G.hearts--; G.combo = 0; } $('goal').innerHTML = ok ? 'That\'s right.' : 'Not this time.'; note(h, ok ? 'ok' : ''); hud();
    var b = document.createElement('button'); b.className = 'hi'; b.textContent = G.hearts <= 0 ? 'See result' : ok || G.L.free ? 'Next' : 'Try one like it'; b.id = 'nx'; b.onclick = go; $('fb').appendChild(b); b.focus({ preventScroll: true });
    function go() { if (!G) return; if (G.hearts <= 0) { over(false); return; } if (ok || G.L.free) G.n++; if (!G.L.free && G.n >= G.L.r.length) { over(true); return; } next(); } NEXT = go;
  }
  /* ---------- two players ---------- */
  function duelCard() { $('coach').innerHTML = 'Use your own row. Keys: A, S, D for player 1. J, K, L for player 2. First to 5.'; $('act').innerHTML = '<div class="dq">' + [1, 2].map(function (p) { return '<div><b>Player ' + p + '</b>' + [0, 1, 2].map(function (i) { return '<button data-p="' + p + '" data-i="' + i + '">' + 'ABC'[i] + ' ' + pt(G.w.p[i].x, G.w.p[i].y) + '</button>'; }).join('') + '</div>'; }).join('') + '</div>'; $('act').querySelectorAll('button').forEach(function (b) { b.onclick = function () { buzz(+b.dataset.p, +b.dataset.i); }; }); }
  function buzz(p, i) {
    if (!G || !G.L.duel || G.phase !== 'play' || performance.now() < G['f' + p]) return; var w = G.w;
    if (i !== w.ans) { G['f' + p] = performance.now() + 3000; A.bad(); note('Player ' + p + ' waits 3 seconds. That place is not on both trails.', ''); return; }
    G['p' + p]++; G.phase = 'show'; w.steps[0].then(); A.good({ streak: 0 }); $('act').innerHTML = ''; $('coach').innerHTML = ''; $('goal').innerHTML = 'Point to player ' + p + '.'; note(w.end.ok, 'ok'); hud(); var b = document.createElement('button'); b.className = 'hi'; b.id = 'nx'; b.textContent = 'Next'; b.onclick = function () { G.f1 = G.f2 = 0; G.n++; if (Math.max(G.p1, G.p2) >= 5) over(true); else next(); }; $('fb').appendChild(b); b.focus({ preventScroll: true });
  }
  function hud() { $('hearts').innerHTML = G.L.duel ? '' : [0, 1, 2].map(function (i) { return A.heart(i < G.hearts); }).join(''); $('hearts').setAttribute('aria-label', G.hearts + ' hearts left'); $('score').textContent = G.L.duel ? G.p1 + ' : ' + G.p2 : (G.L.free ? '' : (G.n + 1) + ' / ' + G.L.r.length + ' · ') + G.score + ' pts' + (G.combo > 1 ? ' · ×' + G.combo : ''); $('wave').hidden = !G.tm; }

  /* ---------- menus ---------- */
  function off() { $('card').hidden = $('stat').hidden = $('wave').hidden = true; $('tip').textContent = ''; }
  function panel(h, L) { $('menu').innerHTML = '<div class="end">' + h + '</div>'; idle(); $('menu').querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { var a = b.dataset.a; a === 'menu' ? menu() : launch(a === 'again' ? L : a === 'free' ? FREE.cross : LV[LV.indexOf(L) + 1]); }; }); $('menu').querySelector('.hi').focus(); }
  function over(win) {
    if (win) A.party(60);
    var L = G.L, g = G, i = LV.indexOf(L); G = null; off();
    if (L.duel) { panel('<h2>Player ' + (g.p1 > g.p2 ? 1 : 2) + ' wins</h2><p>' + g.p1 + ' to ' + g.p2 + '</p><div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>', L); return; }
    if (L.free) { var k = 'u4.l5.best.' + L.free, best = A.get(k, 0), nb = g.score > best; if (nb) A.set(k, g.score); panel('<h2>' + (nb ? 'New best!' : 'Out of hearts') + '</h2><p>' + g.score + ' points from ' + (g.n + 1) + ' rounds. Best: ' + Math.max(best, g.score) + '.</p><div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>', L); return; }
    if (!win) { panel('<h2>Out of hearts</h2><p>Find the start first: put 0 in place of x. Then take one step and work out y again.</p><div class="bt"><button class="hi" data-a="again">Try again</button><button data-a="menu">Menu</button></div>', L); return; }
    var st = !g.miss ? 3 : g.miss === 1 ? 2 : 1; W.lockIn(LOCK[L.id], L.id, function () { EX = null; A.win(L.id, st); A.party(80); panel('<div class="st">' + A.stars(st) + '</div><h2>' + L.name + ' complete</h2><p>One more line is in your Notebook.</p><div class="bt">' + (LV[i + 1] ? '<button class="hi" data-a="next">Next: ' + LV[i + 1].name + '</button>' : '<button class="hi" data-a="free">Endless crossings</button>') + '<button data-a="again">Again</button><button data-a="menu">Menu</button></div>', L); idle(1); });
  }
  function launch(L) { $('menu').innerHTML = ''; EX = {}; if (L.free || L.duel) { start(L); return; } W.before(L.id, function (tips) { start(L); $('tip').textContent = tips.join(' '); }); }
  function explore() {
    $('menu').innerHTML = ''; W.explore({ title: 'Explore', say: 'Change the directions. Can you do all three?', set: [['b', 'Start', 3, 0, 8, 'A'], ['ac', 'Across', 1, 1, 3, 'x'], ['up', 'Climb', 2, -3, 3, 'y']],
      finds: [['Make it go down', function (v) { return v.up < 0; }], ['Make it flat', function (v) { return v.up === 0; }], ['Go up through (4, 6)', function (v) { return v.up > 0 && v.b * v.ac + v.up * 4 === 6 * v.ac; }]],
      sum: 'The start is the number alone. The climb for 1 step across is the number with x.' }, function (play) { EX = null; play ? launch(LV[0]) : menu(); });
  }
  function idle(show) { EX = null; view(); V = base(); run = { A: 0, B: 0, G: 0, goA: 8, goB: 8 }; lineA(mk(2, 1, 1)); lineB(mk(-1, 1, 7)); set({ Aw: 1, Bw: 1, At: 1, Bt: 1, ax: 0, nm: 0, idle: 1, show: show ? 1 : 0 }); if (show) T.joy = performance.now(); }
  function best(k) { var b = A.get('u4.l5.best.' + k, 0); return b ? ' · best ' + b : ''; }
  function menu() {
    G = null; W.close(); off(); idle();
    $('menu').innerHTML = '<div class="mn"><h1>Light Trails</h1><p>An equation is directions. Tell the walker where to start and how far to climb. Then watch it draw every answer.</p><div class="lv">' + LV.map(function (l, i) { var st = P.stars[l.id] || 0, open = !i || P.done[LV[i - 1].id] || P.done[l.id]; return '<button data-l="' + i + '"' + (open ? '' : ' disabled') + '><b>' + (i + 1) + '. ' + l.name + '</b><small>' + l.d + '</small><span class="st" aria-label="' + st + ' stars">' + A.stars(st) + '</span></button>'; }).join('') + '</div><div class="fr"><button id="exb"' + (W.explored() ? '' : ' class="nw"') + '>Explore the trails (1 minute)</button><button id="nbb">Notebook</button><b>Keep playing:</b>' + ['walk', 'cross', 'odd'].map(function (k) { return '<button class="hi" data-f="' + k + '">' + FREE[k].name + best(k) + '</button>'; }).join('') + '<button data-f="duel">Both trails, 2 players</button><label><input type="checkbox" id="calm"' + (calm ? ' checked' : '') + '> Calm (no timer)</label></div>' + A.shelf().replace('Your crab', 'Your robot') + '<p style="margin:14px 0 0;font-size:16px"><a href="index.html">Lesson 5</a></p></div>';
    $('menu').querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { launch(LV[+b.dataset.l]); }; }); $('menu').querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { launch(FREE[b.dataset.f] || DUEL); }; });
    A.shelfOn($('menu'), T); $('exb').onclick = explore; $('nbb').onclick = function () { $('menu').innerHTML = ''; W.notebook(LV.map(function (l) { return [l.id, l.name]; }), menu); }; $('calm').onchange = function () { calm = this.checked; A.set('u4.calm', calm); };
  }
  document.addEventListener('keydown', function (e) { if (!G || e.ctrlKey || e.metaKey || e.repeat) return; var k = e.key.toLowerCase(), i = 'asdjkl'.indexOf(k); if (G.L.duel) { if (i >= 0 && k.length === 1) buzz(i < 3 ? 1 : 2, i % 3); return; } if (G.phase === 'play' && G.s.o && /^[1-4]$/.test(k)) { var b = $('act').children[+k - 1]; if (b && !b.disabled) b.click(); } });
  $('quit').onclick = menu; $('snd').setAttribute('aria-pressed', A.sound); $('snd').onclick = function () { A.setSound(!A.sound); this.setAttribute('aria-pressed', A.sound); };
  /* tap a lettered place on the floor instead of its button */
  $('cv').onclick = function (e) { if (!G || G.phase !== 'play' || !V.spots || !G.s.o || G.L.duel) return; var p = T.pick(e.clientX, e.clientY), b = null; V.spots.forEach(function (q) { if (Math.abs(p.x + PIC.ox - q.x) < .6 && Math.abs(p.y + PIC.oy - q.y) < .6) b = q; }); if (b) [].forEach.call($('act').children, function (c) { if (c.textContent[0] === b.t[0]) c.click(); }); };

  /* ---------- drawing ---------- */
  var Z = base(), CAM = { az: 0, el: 60, d: 25, sx: 0, sy: 0 };
  function frame(now) {
    requestAnimationFrame(frame); var t = now / 1000, dt = Math.min(.05, t - last), k, f = 1 - Math.exp(-dt * 7), asp = innerWidth / innerHeight, side = innerWidth >= 900 && innerHeight > 560; last = t;
    if (G && G.phase === 'play' && G.tm && !document.hidden) { G.t -= dt; if (G.t <= 0) { G.s.why = 'Out of time. ' + (G.w.l ? sayW(G.w.l) + '.' : 'The crossing is ' + pt(G.w.q.x, G.w.q.y) + '.'); G.phase = 'move'; if (G.w.end.done) G.w.end.done(); else if (G.w.l) { set({ lA: 0, At: 1, Ag: 1 }); run.goA = 8; } finish(false, G.s.why); } } if (G) { $('wave').firstElementChild.style.transform = 'scaleX(' + (G.tm ? Math.max(0, G.t / G.tm) : 1) + ')'; $('wave').className = G.tm && G.t < 10 ? 'hot' : ''; }
    ['A', 'B'].forEach(function (q) { var g = run['go' + q], c = V[q + 'c'] || 1; if (V.idle && run[q] >= PIC.end(V[q + 'm'], V[q + 'b']) - .01) g = run['go' + q] = 8; run[q] = run[q] > g ? g : Math.min(g, run[q] + dt * (V[q + 'g'] ? 6 : V.idle ? .8 : 1.5 * c)); run[q] = Math.min(run[q], Math.max(0, PIC.end(V[q + 'm'], V[q + 'b']))); });
    if (V.late) { var ge = PIC.end(V.Gm, V.Gb); run.G = Math.min(ge, run.G + dt * 2.6); V.Gx = run.G; if (run.G >= ge - .01) { V.late = 0; T.sad = now; set(V.ghost === 'B' ? { Bt: 1, Bg: 1 } : { At: 1, Ag: 1 }); run[V.ghost === 'B' ? 'goB' : 'goA'] = 8; } }
    for (k in V) if (typeof V[k] === 'number') Z[k] = /^(Aw|At|As|Al|Ad|Bw|Bt|Bs|Bl|Bd|Gt|lA|lB|meet|pt|leg|ax|nm|e1|e2|want)$/.test(k) && Z[k] != null ? (Math.abs(V[k] - Z[k]) < .01 ? V[k] : Z[k] + (V[k] - Z[k]) * f) : V[k]; ['e1', 'e2'].forEach(function (q) { if (V[q] == null) Z[q] = 0; }); if (!V.late && !V.Gt) Z.Gt = 0;
    var flat = V.idle ? 0 : V.meet || V.At && V.Ag || !side ? 1 : V.spots ? .75 : .35, c = { az: V.idle ? -20 + Math.sin(t * .25) * 10 : -14 * (1 - flat), el: V.idle ? 30 : 46 + 43.9 * flat, d: V.idle ? 25 : side ? 24.4 + (1 - flat) * .8 : 22.6 / Math.min(1, asp * .87), sx: V.idle ? 0 : side ? .17 : 0, sy: V.idle ? (asp < 1 ? .12 : .17) : side ? -.025 : .222 }, g2 = 1 - Math.exp(-dt * 3.5); if (V.idle && asp < 1) c.d = 44;
    for (k in c) CAM[k] += (c[k] - CAM[k]) * g2; S.az = CAM.az; S.el = CAM.el; S.dist = CAM.d; S.sx = CAM.sx; S.sy = CAM.sy; S.tx = 4; S.ty = 3.8; S.th = 0; S.floor = Z.floor; S.dots = 0;
    Z.Ax = run.A; Z.Bx = run.B; if (Z.Gt > .01 && V.late) { Z['l' + V.ghost] = 1; Z['l' + V.ghost + 'x'] = run.G; Z['l' + V.ghost + 'y'] = V.Gm * run.G + V.Gb; Z['l' + V.ghost + 'w'] = run.G; } else { Z.lAw = Z.lBw = 0; if (V.Gt) { Z['l' + V.ghost] = 1; Z['l' + V.ghost + 'x'] = run.G; Z['l' + V.ghost + 'y'] = V.Gm * run.G + V.Gb; } else T.sad = 0; }
    // a walker with no directions yet waits beside the floor, with a question mark
    if (V.lAx == null && !(V.Gt && V.ghost !== 'B')) Z.lAx = PIC.ox - 1.3; if (V.lBx == null && !(V.Gt && V.ghost === 'B')) Z.lBx = PIC.ox - 1.3; Z.lq = V.Gt || V.late || V.lAx != null ? 0 : 1;
    if (!side) Z.nm = 0; PIC.draw(Z); if (V.spots) V.spots.forEach(function (q, i) { PIC.spot(i, q.x, q.y, q.t, 1, q.hit); }); if (V.col != null && !V.pt) T.seg('col', [V.col - PIC.ox, 0, .05], [V.col - PIC.ox, 8, .05], '#ffffff', 1, .5, .03);
    if (Z.e1 > .01 && G && G.w.l) PIC.beam('e1', 0, G.w.l.b, Z.e1); if (Z.e2 > .01 && G && G.w.l) PIC.beam('e2', -G.w.l.b * G.w.l.q / G.w.l.p, 0, Z.e2);
    if (EX && EX.html) { if (!$('exq')) { var h = document.createElement('p'); h.id = 'exq'; h.className = 'wq'; var u = document.querySelector('#warm .ex1 .stps'); if (u) u.parentNode.insertBefore(h, u); } if ($('exq') && $('exq').innerHTML !== EX.html) $('exq').innerHTML = EX.html; }
    if (V.show) for (k = 0; k < 7; k++) { var an = t * .5 + k * Math.PI / 7, ca = Math.cos(an) * 5.4, sa = Math.sin(an) * 5.4; PIC.light('sh' + k, [4 - ca, 4 - sa], [4 + ca, 4 + sa], ['#FFC94D', '#FF7FA8', '#5CC8F2', '#8DE070', '#FF6B4A', '#C58CFF', '#ffffff'][k], .75 + .25 * Math.sin(t * 4 + k), 1.1); } // a level is won: a light show on the floor
    T.now = now; T.render(t);
  }
  function fit() { T.size(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); } addEventListener('resize', fit); fit();
  window.U4G = { SK: SK, W: W, LOCK: LOCK, get G() { return G; }, get V() { return V; }, deal: deal, LV: LV };
  menu(); requestAnimationFrame(frame);
})();
