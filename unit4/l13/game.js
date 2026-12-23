/* Radar: the Lesson 13 homework game. Delivery drones leave two pings each. The student works out the path from the numbers,
   and only then the radar draws it. Pings can be placed by tapping the screen. Every round is a list of steps. Round types:
     step   how far across and up from ping to ping, then the slope
     miss   place a missing ping: one step on, one step back, or at a given x
     eq     from two pings to y = mx + b
     spot   three students' working: whose slope is upside down, or has the order mixed?
     call   only numbers: do the paths cross once, never, or are they one path?
     meet   find the exact place where the paths cross
   help: 2 coached one step at a time (a slip costs nothing) · 1 a hint · 0 none.  Saves as homework game g73. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, Q = U4Path, R = Q.R, M = Q.M, n = Q.n, pick = Q.pick, pt = Q.pt, fq = Q.fq, fr = Q.fr;
  var T = new Tide($('cv'), { nx: 10, ny: 8, layer: $('layer'), alpha: true }), S = T.S, PIC = Radar(T); S.floor = 0; S.hill = 0; S.water = 0;
  var LV = [
    { id: 'L1', name: 'Two pings', d: 'Read the step. Find the slope.', r: [['step', 0, 2], ['miss', 'next', 1, 0], ['step', 1, 2, 'down'], ['step', 1, 1], ['miss', 'back', 0, 1]] },
    { id: 'L2', name: 'Name the path', d: 'From two pings to an equation.', r: [['eq', 0, 2], ['spot', 'up', 0], ['eq', 1, 1], ['miss', 'at', 1, 1], ['eq', 1, 0]] },
    { id: 'L3', name: 'Numbers only', d: 'Cross once, never, or one path?', r: [['call', 1, 2, 'one'], ['call', 1, 2, 'none'], ['spot', 'mix', 0], ['call', 1, 1, 'all'], ['call', 1, 0]] },
    { id: 'L4', name: 'Exact place', d: 'Find where the paths cross.', r: [['meet', 0, 2], ['meet', 1, 1], ['call', 2, 1, 'none'], ['meet', 1, 1], ['meet', 1, 0]] },
    { id: 'L5', name: 'Rush hour', d: 'All of it, against the clock.', boss: true, t: 180, r: [['spot', 'mix', 0], ['miss', 'at', 0, 2], ['call', 2, 0], ['eq', 2, 0], ['meet', 1, 0]] }];
  var FREE = { step: { name: 'Endless steps', free: 'step', t: 70 }, call: { name: 'Endless calls', free: 'call', t: 150 }, meet: { name: 'Endless crossings', free: 'meet', t: 200 } }, DUEL = { name: 'First to the slope', duel: true };
  var A = U4Arcade('g73', LV, 'Radar', 'sky'), P = A.P, calm = A.get('u4.calm', false), G = null, EX = null, V = null, last = 0;
  function sA(q) { return '<span class="A">' + q + '</span>'; } function sB(q) { return '<span class="B">' + q + '</span>'; }
  function eq(l, c) { return Q.html(l, c || 'A'); } function mk(p, b, q) { return { p: p, q: q || 1, b: b }; }
  /* right first; the rest are real slips, each with its reason. A third entry is what the picture should draw for that slip */
  function opts(right, wrong) { var o = [[String(right)]], seen = {}; seen[right] = 1; wrong.forEach(function (w) { if (w && !seen[w[0]]) { seen[w[0]] = 1; o.push([String(w[0]), w[1], w[2]]); } }); return o.slice(0, 4); }
  function ud(v) { return n(Math.abs(v)) + (v < 0 ? ' down' : ' up'); } function ab(v) { return n(Math.abs(v)) + (v < 0 ? ' back' : ' across'); }
  function minus(a, b) { return n(a) + ' − ' + Q.br(b); }
  function sub(l, v) { return (l.p === l.q ? '' : l.p === -l.q ? '−' : Q.sl(l)) + (Math.abs(l.p) === l.q ? (l.p > 0 ? n(v) : Q.br(v)) : '(' + n(v) + ')') + (l.b ? (l.b < 0 ? ' − ' : ' + ') + n(Math.abs(l.b)) : ''); } // the path's right side with a number in it

  /* ---------- quick checks: what each level takes for granted ---------- */
  var SK = {
    read: { tip: 'In (x, y), x comes first. x is across, and y is up.', make: function () { var x = R(3, 6), y = -R(1, 2); return { q: 'Put the ping at ' + M(pt([x, y])) + '.', set: [['x', 'x, across', 0, -2, 7, 'x'], ['y', 'y, up', 0, -2, 7, 'y']], want: { x: x, y: y }, why: function (v) { return v.x === y && v.y === x ? 'x comes first. Go ' + x + ' across, not ' + x + ' up.' : v.y === -y ? 'The y is ' + n(y) + '. That is below the gold line.' : SK.read.tip; }, show: function (v) { return { q: 1, qx: v.x, qy: v.y }; } }; } },
    sub: { tip: 'Taking away a negative number is the same as adding.', make: function () { var a = R(2, 5), b = R(1, 4); if (a === b) a++; return { q: 'What is ' + M(a + ' − (−' + b + ')') + '?', o: opts(a + b, [[a - b, 'From −' + b + ' up to ' + a + ' is more than ' + a + ' steps.'], [-a - b, 'You start at ' + a + ' and add. The answer is positive.']].map(function (q) { return [n(q[0]), q[1]]; })) }; } },
    times: { tip: 'A negative times a negative is positive.', make: function () { var a = R(2, 4), b = R(2, 4); if (a === b) b++; return { q: 'What is ' + M('−' + a + ' × (−' + b + ')') + '?', o: opts(a * b, [[n(-a * b), 'Two minus signs. The answer is positive.'], [n(-a - b), 'Multiply. Don\'t add.']]) }; } },
    simp: { tip: 'Divide the top and the bottom by the same number. The slope stays the same.', make: function () { var q = pick([[2, 3], [1, 2], [3, 2], [1, 3]]), k = R(2, 3); return { q: 'Which slope is the same as ' + M(fq(q[0] * k, q[1] * k)) + '?', o: opts(M(fr(q[0], q[1])), [[M(fr(q[1], q[0])), 'That is upside down. Top stays on top.'], [M(fr(q[0] * k, q[1])), 'Divide the top by ' + k + ' as well.']]) }; } },
    both: { tip: 'Do the same thing to both sides.', make: function () { var a = R(3, 5), b = R(1, 4), c = b + 2 * (a - 1); return { q: M(a + Q.X + ' + ' + b + ' = ' + Q.X + ' + ' + c) + '. Take ' + M(Q.X) + ' from both sides.', o: opts(M((a - 1) + Q.X + ' + ' + b + ' = ' + c), [[M((a + 1) + Q.X + ' + ' + b + ' = ' + c), 'You added x on the left. Take it away.'], [M((a - 1) + Q.X + ' + ' + b + ' = ' + (c - 1)), 'Take away x, not 1. The ' + c + ' stays.']]) }; } },
    clear: { tip: '⅔ of 6: share 6 between 3, then take 2 of the shares.', make: function () { var q = pick([[2, 3], [1, 2], [1, 3], [3, 2]]), v = 6 * q[0] / q[1]; return { q: 'What is ' + M('6 × ' + fq(q[0], q[1]) + Q.X) + '?', o: opts(M(v + Q.X), [[M(6 * q[0] + Q.X), 'You multiplied by ' + q[0] + '. Now divide by ' + q[1] + '.'], [M(6 * q[1] / q[0] % 1 ? fr(6, q[1]) + Q.X : 6 * q[1] / q[0] + Q.X), 'Multiply by the top, and divide by the bottom.']]) }; } }
  };
  /* ---------- after each level: three questions, then a line for the Notebook ---------- */
  var LOCK = {
    L1: { items: [
      function () { var m = R(2, 4), d = R(2, 3), x = R(1, 3), y = R(1, 4); return { q: 'What is the slope through ' + M(pt([x, y])) + ' and ' + M(pt([x + d, y + m * d])) + '?', o: opts(m, [[fr(d, m * d), 'That is across over up. Up goes on top.'], [m * d, 'That is ' + m * d + ' up for ' + d + ' across. Share it.']]), yes: 'Yes. ' + m * d + ' up, shared between ' + d + ' across.' }; },
      { q: 'How many straight paths go through two pings?', o: [['Just one'], ['Two', 'If you turn the path, it misses a ping.'], ['As many as you like', 'That is true for one ping. The second ping fixes the path.']], yes: 'Yes. Two pings fix the whole path.' },
      { q: 'On top, Priya takes the first y from the second y. What must she do below?', o: [['Take the first x from the second x'], ['Take the second x from the first x', 'Then only one sign flips, and the slope is wrong.'], ['Take the small x from the big x', 'Only if that is the same order as on top.']], yes: 'Yes. The same order, top and bottom.' }], say: 'Two pings fix one straight path. The slope is up over across, and I subtract in the same order, top and bottom.' },
    L2: { items: [
      function () { var m = R(2, 4), x = R(2, 3), b = R(1, 4), y = m * x + b; return { q: M(pt([x, y])) + ' is on the path ' + M('y = ' + m + 'x + b') + '. What is b?', o: opts(b, [[y, 'That is y when x is ' + x + '. You need y when x is 0.'], [y + m * x, y + ' = ' + m * x + ' + b. So take ' + m * x + ' away.']]), yes: 'Yes. ' + y + ' = ' + m * x + ' + ' + b + '.' }; },
      { q: 'The first ping is (2, 5). Gus says that b is 5. Is he right?', o: [['No. x is 2 there, not 0.'], ['Yes. b is the first y.', 'b is y at x = 0. This ping is 2 across from there.'], ['No. b is 2.', 'The 2 is how far across the ping is.']], yes: 'Yes. b is y only where x is 0.' },
      { q: 'Which ping is on the path ' + M('y = −x + 4') + '?', o: [[M('(1, 3)')], [M('(1, 5)'), 'Put in 1: −1 + 4 is 3, not 5.'], [M('(4, 1)'), 'Put in 4: −4 + 4 is 0, not 1.']], yes: 'Yes. −1 + 4 = 3.' }], say: 'b is where the path crosses the line x = 0. I slide the step back to x = 0, or I put one ping into y = mx + b.' },
    L3: { items: [
      { q: 'Two paths have slopes ' + M(fq(2, 3)) + ' and ' + M(fq(3, 5)) + '. On your screen they look parallel. What do you know?', o: [['They cross somewhere'], ['They never cross', 'The slopes are close, but they are not the same.'], ['You can\'t know without a bigger screen', 'The slopes are different. That is enough to know.']], yes: 'Yes. Different slopes always cross somewhere.' },
      { q: 'Both slopes are 2. How can you tell if it is one path?', o: [['Test a ping from one path in the other equation'], ['You already know. It is one path.', 'It could also be two parallel paths.'], ['Check if the pings are close together', 'Parallel paths can be very close.']], yes: 'Yes. If one ping fits, all of them fit.' },
      { q: 'Lina says: "The paths don\'t cross between the pings, so they never cross." What is wrong?', o: [['A path goes on past its pings'], ['She needs more pings', 'Two pings already give the whole path.'], ['Nothing is wrong', 'The path doesn\'t stop at the second ping.']], yes: 'Yes. The path goes on both ways.' }], say: 'I compare the slopes. Different: the paths cross once. The same: I test one ping in the other equation. If it fits, it is one path. If not, they never cross.' },
    L4: { items: [
      { q: M('y = 2x + 1') + ' and ' + M('y = x + 4') + ' cross where x is 3. What is y there?', o: [['7'], ['3', 'That is x. Put 3 into one of the equations.'], ['5', '2 × 3 is 6, then add 1.']], yes: 'Yes. Both paths give 7.' },
      { q: 'Two paths cross at (3, 7). Will the drones crash?', o: [['Only if they are there at the same time'], ['Yes. The paths cross.', 'One drone can be gone before the other arrives.'], ['No. Drones never crash.', 'They could, if both are at (3, 7) at the same moment.']], yes: 'Yes. A path tells you where, not when.' },
      { q: 'You found the crossing. What is the best way to check it?', o: [['Put x into both equations: y must be the same'], ['Put x into one equation', 'Then you only know that it is on one path.'], ['See if it looks right on the screen', 'Your eyes can be a little wrong. Numbers are exact.']], yes: 'Yes. It must be on both paths.' }], say: 'Where two paths cross, both have the same y. I put the two right sides equal, find x, then find y, and check it in both.' },
    L5: { items: [
      { q: 'What is the slope through (−1, 4) and (1, 0)?', o: [['−2'], ['2', '4 to 0 is down, so the slope is negative.'], [M('−' + fq(1, 2)), 'It goes 4 down for 2 across. Up or down goes on top.']], yes: 'Yes. −4 over 2.' },
      { q: 'Which two slopes mean that the paths can\'t cross just once?', o: [[M(fq(2, 3)) + ' and ' + M(fq(4, 6))], [M(fq(2, 3)) + ' and ' + M(fq(3, 2)), 'One is the other upside down. They are different.'], [M('2') + ' and ' + M('−2'), 'One goes up and one goes down. They are different.']], yes: 'Yes. They are the same slope.' },
      { q: 'What can two pings NOT tell you about a straight path?', o: [['When the drone will be at the crossing'], ['How steep the path is', 'Up over across tells you that.'], ['Where the path crosses x = 0', 'Slide the step back, or solve for b.']], yes: 'Yes. For that you need a clock.' }], say: 'From four pings I can find both slopes, both equations and the exact crossing, even when it is off the screen.' }
  };

  function base() { return Object.assign(Radar.base(), { a1: 0, a2: 0, b1: 0, b2: 0, la: 1, lb: 1, Al: 0, Bl: 0, Ag: .1, Bg: .1, sg: 2, sl: 1, z: 0, cx: .2, cy: .25, dA: 0, dB: 0, fA: 0, fB: 0, wait: 0 }); }
  V = base();
  function set(o) { for (var k in o) V[k] = o[k]; } function view(L) { set(PIC.fit(L)); }
  function pA(a, on) { set({ a1x: a[0][0], a1y: a[0][1], a2x: a[1][0], a2y: a[1][1], a1: on, a2: on }); } function pB(b, on) { set({ b1x: b[0][0], b1y: b[0][1], b2x: b[1][0], b2y: b[1][1], b1: on, b2: on }); }
  function lA(l) { set({ Am: Q.m(l), Ab: l.b }); } function lB(l) { set({ Bm: Q.m(l), Bb: l.b }); }
  function draw1(w) { lA(w.l); set({ a1: 1, a2: 1, Al: 1, Ag: 1, fA: 1, wait: 0 }); } // Blue's path, and Blue flies along it
  function draw2(w) { // both paths, then a bigger screen if the crossing needs one
    lA(w.A); lB(w.B); pA(w.a, 1); pB(w.b, 1); set({ Al: 1, Bl: 1, Ag: 1, Bg: 1, fA: 1, fB: 1, wait: 0, q: 0, so: 0 }); if (w.kind === 'all') set({ same: 1 });
    if (w.kind === 'one') after(700, function () { view(w.a.concat(w.b, [[w.x, w.y]])); set({ spot: 1, la: 0, lb: 0 }); });
  }
  function off(m) { if (m == null) return; if (typeof m === 'object') set({ Cu: 1, Cm: Q.m(m), Cb: m.b, Cl: 1 }); else set({ Cu: 0, Cm: m, Cl: 1 }); } // the path a slip would give
  var W = U4Warm({ key: 'l13', get: A.get, set: A.set, good: function () { A.good({ streak: 0 }); }, bad: A.bad, skills: SK, need: { L1: ['read', 'sub'], L2: ['times'], L3: ['simp'], L4: ['both'], L5: ['clear'] },
    live: function (v, it) { // the picture behind a check, a lock-in or Explore
      EX = {}; V = base(); set({ dA: 1, dB: 1, hov: 1 }); if (it) { if (it.show) set(it.show(v)); return; }
      var a = [[-1, 0], [2, 3]], b = [[1, v.g], [v.x, v.y]], l = Q.of(a[0], a[1]), k = Q.of(b[0], b[1]); set({ hov: 0, dA: 0, dB: 0, soft: 1, Ag: 1, Bg: 1, Al: 1, Bl: 1 }); pA(a, 1); pB(b, 1); lA(l); set({ Bm: (v.y - v.g) / (v.x - 1), Bb: v.g - (v.y - v.g) / (v.x - 1) }); var c = PIC.cross(V);
      set({ same: c === 'all' ? 1 : 0, spot: Array.isArray(c) ? 1 : 0, sl: Array.isArray(c) && (c[0] * 2 % 1 || c[1] * 2 % 1) ? 0 : 1, la: 0, lb: 1 }); view(a.concat(b, Array.isArray(c) && Math.abs(c[0]) < 14 ? [c] : [], [[-3, -2]])); EX.html = eq(l) + '<br>' + eq(k, 'B');
    } });

  /* ---------- the steps of each round ----------
     a step: { goal, coach, o: [[text, why wrong, what to draw], ...] } or { goal, set: [[key, label, start, min, max, class], ...], tap, btn, test(v) → '' or why }
     then(value): what the picture does when it is right · soft: a slip costs nothing · fix: keep the buttons in this order */
  function row(name, c, a) { return '<tr><td class="' + c + '">' + name + '</td><td>' + pt(a[0]) + '</td><td>' + pt(a[1]) + '</td></tr>'; }
  function clue1(w) { w.clue = '<table class="pgs">' + row('Blue', 'A', w.a) + '</table>'; }
  function clue2(w) { // two rows of pings, or two small tables of x and y
    if (!w.tab) { w.clue = '<table class="pgs">' + row('Blue', 'A', w.a) + row('Green', 'B', w.b) + '</table>'; return; }
    w.clue = '<div class="tabs">' + [['Blue', 'A', w.a], ['Green', 'B', w.b]].map(function (q) { return '<table class="txy"><tr><th colspan="3" class="' + q[1] + '">' + q[0] + '</th></tr><tr><th class="x">x</th><td>' + n(q[2][0][0]) + '</td><td>' + n(q[2][1][0]) + '</td></tr><tr><th class="y">y</th><td>' + n(q[2][0][1]) + '</td><td>' + n(q[2][1][1]) + '</td></tr></table>'; }).join('') + '</div>';
  }
  var XY = [['x', 'x, across', 0, -12, 12, 'x'], ['y', 'y, up', 0, -12, 12, 'y']];
  function fresh(f) { var w, s, t = 0; do { w = f(); s = JSON.stringify(w.a) + JSON.stringify(w.b || ''); } while (s === fresh.s && t++ < 20); fresh.s = s; return w; } // never the same pings twice in a row
  function D(a) { return [a[1][0] - a[0][0], a[1][1] - a[0][1]]; }
  function steep(a) { var d = D(a); return Math.abs(d[1]) !== d[0] && d[1] !== 0; } // so that upside down is really different
  function goes(d) { return Math.abs(d[1]) + (d[1] < 0 ? ' down' : ' up') + ' for ' + d[0] + ' across'; }
  function slopeOpts(a) { var d = D(a), s = fr(d[1], d[0]); return opts(s, [[fr(d[0], d[1]), 'That is across over up. It goes ' + goes(d) + ', so the ' + n(d[1]) + ' goes on top.', d[0] / d[1]], [fr(-d[1], d[0]), 'From left to right, this path goes ' + (d[1] < 0 ? 'down, so its slope is negative.' : 'up, so its slope is positive.'), -d[1] / d[0]], d[0] > 1 ? [n(d[1]), 'That is the climb for ' + d[0] + ' across. Share it: the slope is for 1 across.', d[1]] : null]); }
  function miss1(l, a) { return Math.abs(Q.y(l, a[1][0]) - a[1][1]) > .01 ? a[1] : a[0]; } // a ping that a wrong path misses
  function one(k, ok) { return fresh(function () { var o; do { o = Q.one(k); } while (!steep(o.a) || ok && !ok(o)); return o; }); }

  var MAKE = {
    step: function (w) {
      var h = w.help, o = one(w.k, function (o) { var d = D(o.a); return Math.abs(d[1]) < 10 && (h < 2 || d[0] > 1 && Math.abs(d[1]) < 9) && (w.want !== 'down' || d[1] < 0); }), a = w.a = o.a, d = D(a); w.l = o.l; pA(a, 1); view(a); clue1(w);
      var end = { ok: goes(d)[0].toUpperCase() + goes(d).slice(1) + ', so the slope is ' + M(d[0] > 1 ? fq(n(d[1]), d[0]) + (Q.gcd(d[1], d[0]) > 1 ? ' = ' + Q.sl(w.l) : '') : Q.sl(w.l)) + '. The path goes through both pings.' }, s2 = { goal: 'So what is the slope of Blue\'s path?', coach: h ? 'Slope is how far up for each 1 across. Up goes on top.' : '', soft: h > 1, o: slopeOpts(a), then: function () { set({ Cl: 0 }); draw1(w); }, slip: function (i) { off(s2.o[i][2]); }, fail: function () { off(s2.o[this.v][2]); draw1(w); } };
      if (!h) return [s2, end];
      return [{ goal: 'Go from the first ping to the second. How far across, and how far up?', coach: h > 1 ? (d[1] < 0 ? 'Go across first, along the gold line. This path goes down, so "up" is a negative number.' : 'Go across first, along the gold line. Then go up, along the pink line.') : 'Second ping minus first ping, for x and for y.', soft: 1, set: [['x', 'Across', 0, -9, 9, 'x'], ['y', 'Up', 0, -9, 9, 'y']], btn: 'Check the step',
        live: h > 1 ? function (v) { set({ so: 1, px: a[0][0], py: a[0][1], sdx: v.x, sdy: v.y, sg: 2 }); } : null, test: function (v) { return v.x === d[0] && v.y === d[1] ? '' : v.x === d[1] && v.y === d[0] ? 'You swapped them. Across is the change in x. Up is the change in y.' : v.x === d[0] && v.y === -d[1] ? (d[1] < 0 ? 'The path goes down, so up is negative.' : 'The path goes up, so up is positive.') : 'That step ends at ' + M(pt([a[0][0] + v.x, a[0][1] + v.y])) + '. The second ping is at ' + M(pt(a[1])) + '.'; },
        then: function () { set({ so: 1, px: a[0][0], py: a[0][1], sdx: d[0], sdy: d[1], sg: 2 }); } }, s2, end];
    },
    miss: function (w) {
      var k = w.k, h = w.help, X, z, o = one(w.want || 0, function (o) { var d = D(o.a), a = o.a, t = k === 'back' ? [a[0][0] - d[0], a[0][1] - d[1]] : [a[1][0] + d[0], a[1][1] + d[1]]; if (k === 'at') { X = a[1][0] + o.l.q * R(1, o.l.q > 1 ? 2 : 4); t = [X, Q.y(o.l, X)]; if (X - a[1][0] === d[0] || X > 10) return false; } z = t; return Math.abs(t[0]) < 10 && Math.abs(t[1]) < 11 && d[0] < 5; }), a = w.a = o.a, d = D(a), from = k === 'back' ? a[0] : a[1]; w.l = o.l; w.z = z; pA(a, 1); view(a); clue1(w);
      function show() { draw1(w); view(a.concat([z, [V.qx, V.qy]])); } function dn(v) { return v < 0 ? n(-v) + ' down' : n(v) + ' up'; }
      var end = { ok: k === 'at' ? 'From ' + M(pt(from)) + ' to x = ' + n(X) + ' is ' + (X - from[0]) + ' across. The slope is ' + M(Q.sl(w.l)) + ', so that is ' + dn(z[1] - from[1]) + '. The ping is at ' + M(pt(z)) + '.' : 'The same step, ' + goes(d) + ', ' + (k === 'back' ? 'taken backwards from the first ping,' : 'taken again from the second ping,') + ' lands on ' + M(pt(z)) + '.' };
      if (k === 'at') return [{ goal: 'Blue flies on. Where will it be when x = ' + n(X) + '?', coach: h ? 'From the second ping, how far across is that? How far up does the path go for each 1 across?' : '', set: [['y', 'y, up', 0, -12, 12, 'y']], tap: 1, mark: X, btn: 'Place the ping', test: function (v) { return v.y === z[1] ? '' : 'From the second ping, that is ' + dn(v.y - from[1]) + ' for ' + (X - from[0]) + ' across. The slope is ' + M(Q.sl(w.l)) + ', so it should be ' + dn(z[1] - from[1]) + '.'; }, then: show, fail: show }, end];
      return [{ goal: k === 'back' ? 'Blue took the same step before the first ping. Where was it?' : 'Blue takes the same step again. Where is the next ping?', coach: h ? 'First find the step from the first ping to the second. Then take it again. You can tap the screen.' : '', set: XY, tap: 1, btn: 'Place the ping', then: show, fail: show, test: function (v) { if (v.x === z[0] && v.y === z[1]) return ''; var s = k === 'back' ? -1 : 1, e = [v.x - from[0], v.y - from[1]]; return 'From ' + M(pt(from)) + ', that is ' + ab(e[0]) + ' and ' + dn(e[1]) + '. The step ' + (s < 0 ? 'back ' : '') + 'is ' + ab(s * d[0]) + ' and ' + dn(s * d[1]) + '.'; } }, end];
    },
    eq: function (w) {
      var h = w.help, o = one(w.k, function (o) { var d = D(o.a), x = o.a[0][0]; return x && (h !== 2 || x > 0 && x % d[0] === 0 && x < 4 && d[0] < 4 && o.l.p > o.l.q) && (h || o.a[1][0]); }), a = w.a = o.a, d = D(a), l = w.l = o.l, x = a[0][0], y = a[0][1], k = l.p * x / l.q, ml = { p: l.p, q: l.q, b: 0 }; pA(a, 1); view(a.concat([[0, h ? l.b : 0]])); clue1(w);
      var end = { ok: 'The path is ' + eq(l) + '. Check with ' + M(pt(a[1])) + ': ' + M(sub(l, a[1][0]) + ' = ' + n(a[1][1])) + '.' }; function done() { draw1(w); set({ so: 0, st: 1, sty: l.b }); view(a.concat([[0, l.b]])); }
      if (!h) { var bad = function (L, t) { var g = miss1(L, a); return [eq(L), t + ' Test ' + M(pt(g)) + ': this path is at ' + n(Q.y(L, g[0])) + ' there, not ' + n(g[1]) + '.', L]; }, up = { p: l.p < 0 ? -l.q : l.q, q: Math.abs(l.p), b: l.b }, s0;
        return [s0 = { goal: 'What is the equation of Blue\'s path?', coach: '', wide: 1, o: opts(eq(l), [bad(up, 'The slope is upside down.'), bad({ p: l.p, q: l.q, b: y }, n(y) + ' is the height at x = ' + n(x) + ', not at x = 0.'), bad({ p: -l.p, q: l.q, b: l.b }, 'The slope has the wrong sign.')]), then: done, fail: function () { off(s0.o[this.v][2]); done(); } }, end]; }
      var s1 = { goal: 'What is the slope of Blue\'s path?', coach: h > 1 ? 'From the first ping to the second, it goes ' + goes(d) + '.' : 'Second ping minus first ping. y on top, x below.', soft: h > 1, o: slopeOpts(a), then: function () { set({ Cl: 0, so: h > 1 ? 1 : 0, px: x, py: y, sdx: d[0], sdy: d[1], sg: 2 }); w.clue += '<div class="ce">' + M(Q.Y + ' = ' + Q.right(ml, 'A') + ' + <i>b</i>') + '</div>'; }, slip: function (i) { off(s1.o[i][2]); }, fail: function () { off(s1.o[this.v][2]); done(); } };
      return [s1, { goal: h > 1 ? 'Slide the step back until x = 0. Where does the path cross that line?' : 'Now find b. Put ' + M(pt(a[0])) + ' into the equation.', coach: h > 1 ? 'You are at ' + M(pt(a[0])) + '. Go ' + x + ' back. How far down is that?' : M(n(y) + ' = ' + sub(ml, x) + ' + <i>b</i>'), soft: h > 1, set: [['b', M('<i>b</i>'), 0, -12, 12, '']], btn: 'Check', test: function (v) { return v.b === l.b ? '' : v.b === y ? n(y) + ' is the height at the first ping. There, x is ' + n(x) + ', not 0.' : h > 1 ? 'Going ' + x + ' back takes you ' + dnn(k) + '. So start at ' + n(y) + ' and go ' + dnn(k) + '.' : 'Then at x = ' + n(x) + ', the path is at ' + n(k) + (v.b < 0 ? ' − ' : ' + ') + n(Math.abs(v.b)) + ' = ' + n(k + v.b) + '. The ping is at ' + n(y) + '.'; }, then: function () { if (h > 1) set({ px: 0, py: l.b, sdx: x, sdy: y - l.b }); w.clue = w.clue.replace(/<div class="ce">.*/, '<div class="ce">' + eq(l) + '</div>'); set({ st: 1, sty: l.b }); after(500, function () { draw1(w); }); }, fail: function () { this.then(); done(); } }, end];
      function dnn(v) { return v < 0 ? n(-v) + ' up' : n(v) + ' down'; }
    },
    spot: function (w) {
      var up = w.k === 'up', o = one(1, function (o) { return D(o.a)[0] < 6 && D(o.a)[0] > 1; }), a = w.a = o.a, d = D(a), l = w.l = o.l, N = ['Priya', 'Yousef', 'Lina', 'Gus', 'Marcus'], q; for (q = 0; q < 3; q++) { var j = R(q, 4), t = N[q]; N[q] = N[j]; N[j] = t; } pA(a, 1); view(a); clue1(w);
      var x1 = a[0][0], x2 = a[1][0], y1 = a[0][1], y2 = a[1][1], v = up ? d[0] / d[1] : -d[1] / d[0]; function c(nm, p, r, s) { return '<span class="nm">' + nm + '</span>' + M(fq(p, r) + ' = ' + s); }
      return [{ goal: 'Three students worked out this slope. Whose working is wrong?', coach: w.help ? 'Is y on top? Is the order the same, top and bottom?' : '', wide: 1, o: [[up ? c(N[0], minus(x2, x1), minus(y2, y1), fr(d[0], d[1])) : c(N[0], minus(y2, y1), minus(x1, x2), fr(-d[1], d[0]))], [c(N[1], minus(y2, y1), minus(x2, x1), Q.sl(l)), N[1] + ' is right: y on top, and second minus first both times.'], [c(N[2], minus(y1, y2), minus(x1, x2), Q.sl(l)), N[2] + ' is right too. It is first minus second, both times, so both signs change and the slope stays the same.']], then: function () { off(v); draw1(w); }, fail: function () { this.then(); this.why += ' ' + N[0] + '\'s working is wrong.'; } },
        { ok: N[0] + (up ? ' put across on top. The orange path is too ' + (Math.abs(v) > Math.abs(Q.m(l)) ? 'steep' : 'flat') + ', and it misses the second ping.' : ' mixed the order: second minus first on top, first minus second below. The orange path goes the wrong way.') }];
    },
    call: function (w) {
      var k = w.want || pick(['one', 'one', 'none', 'all']), h = w.help, p = fresh(function () { var p; do p = Q.pair(k, w.k); while (!steep(p.a) || !steep(p.b)); return p; }); Object.assign(w, p); w.want = k; w.tab = !h && Math.random() < .6; clue2(w); view([]); set({ hov: 1, dA: 1, dB: 1, wait: 1 });
      var A_ = w.A, B_ = w.B, sa = Q.sl(A_), sb = Q.sl(B_), g = w.b[0], at = Q.y(A_, g[0]), same = k !== 'one', E = 'Both slopes are ' + M(sa) + '. ', F = 'The slopes are ' + M(sa) + ' and ' + M(sb) + '. ', TS = 'Put x = ' + n(g[0]) + ' into Blue\'s equation, and y is ' + n(at) + '. ';
      var NM = { one: 'They cross once', none: 'They never cross', all: 'It is one path' }, why = { one: { none: F + 'Different slopes must cross somewhere, even off the screen.', all: F + 'One path has only one slope.' }, none: { one: E + 'Paths with the same slope can\'t cross just once.', all: E + TS + 'Green pinged at ' + n(g[1]) + ', so it is not one path.' }, all: { one: E + 'Paths with the same slope can\'t cross just once.', none: E + TS + 'That is Green\'s ping! So it is one path.' } }[k], ord = ['one', 'none', 'all'];
      function show() { draw2(w); if (k !== 'one') view(w.a.concat(w.b)); }
      var end = { ok: k === 'one' ? F + 'They are different, so the paths cross once, at ' + M(pt([w.x, w.y])) + '.' : k === 'none' ? E + TS + 'Green pinged at ' + n(g[1]) + '. So the paths are parallel.' : E + TS + 'That is Green\'s ping, so both drones fly one path.' };
      var ver = { goal: 'Do the paths cross once, never, or is it one path?', coach: h === 1 ? 'Find both slopes. If they are the same, test one of Green\'s pings in Blue\'s equation.' : h ? (same ? 'You know the slopes, and you tested a ping.' : 'The slopes are ' + M(sa) + ' and ' + M(sb) + '.') : '', soft: h > 1, fix: 1, order: ord.map(function (q) { return NM[q]; }), o: [[NM[k]]].concat(ord.filter(function (q) { return q !== k; }).map(function (q) { return [NM[q], why[q]]; })), then: show, fail: show };
      if (h < 2) return [ver, end]; function s(nm, a, c) { return { goal: 'What is ' + nm + '\'s slope?', coach: 'Second ping minus first ping: ' + M(fq(minus(a[1][1], a[0][1]), minus(a[1][0], a[0][0]))) + '.', soft: 1, o: slopeOpts(a), then: function () { w.clue = w.clue.replace('</td></tr>' + (c ? '</table>' : ''), '</td><td class="' + (c ? 'B' : 'A') + '"><small>slope</small> ' + M(fr(D(a)[1], D(a)[0])) + '</td></tr>' + (c ? '</table>' : '')); } }; }
      var L = [s('Blue', w.a, 0), s('Green', w.b, 1)]; if (same) L.push({ goal: 'Same slope! Is Green\'s ping ' + M(pt(g)) + ' on Blue\'s path?', coach: 'Blue\'s path is ' + eq(A_) + '. Put in x = ' + n(g[0]) + '. Do you get y = ' + n(g[1]) + '?', soft: 1, fix: 1, order: ['Yes, it fits', 'No, it doesn\'t'], o: k === 'all' ? [['Yes, it fits'], ['No, it doesn\'t', M(sub(A_, g[0]) + ' = ' + n(at)) + '. That is Green\'s y.']] : [['No, it doesn\'t'], ['Yes, it fits', M(sub(A_, g[0]) + ' = ' + n(at)) + ', not ' + n(g[1]) + '.']] }); return L.concat(ver, end);
    },
    meet: function (w) {
      var h = w.help, p = fresh(function () { var p; do p = Q.pair('one', w.k); while (!steep(p.a) || !steep(p.b) || h === 2 && (Q.m(p.A) < Q.m(p.B) || p.B.b < p.A.b) || h && Math.abs(p.x) > 6); return p; }); Object.assign(w, p); w.kind = 'one'; pA(w.a, 1); pB(w.b, 1); view(w.a.concat(w.b)); var a = w.A, b = w.B, x = w.x, y = w.y, z = [x, y];
      function show() { draw2(w); if (V.qx !== x || V.qy !== y) V.q = this && this.v && this.v.x != null && !ok2 ? 1 : 0; } var ok2 = 0, ra = Q.right(a, 'A'), rb = Q.right(b, 'B'), two = '<div class="ce">' + eq(a) + '</div><div class="ce">' + eq(b, 'B') + '</div>';
      var end = { ok: 'At x = ' + n(x) + ', Blue is at ' + M(sub(a, x) + ' = ' + n(y)) + ' and Green is at ' + M(sub(b, x) + ' = ' + n(y)) + '. They cross at ' + M(pt(z)) + '.' };
      if (h === 2) { w.clue = two; var dp = a.p - b.p, db = b.b - a.b; return [
        { goal: 'Where the paths cross, both have the same y. Which line says that?', coach: 'Blue\'s y is ' + M(ra) + '. Green\'s y is ' + M(rb) + '.', soft: 1, wide: 1, o: [[M(ra + ' = ' + rb)], [M(ra + ' + ' + rb + ' = 0'), 'That adds the two heights. We want them to be the same.'], [M(Q.right(mk(a.p, 0), 'A') + ' = ' + Q.right(mk(b.p, 0), 'B')), 'Use the whole right side. Don\'t lose the numbers alone.']], then: function () { w.clue = two + '<div class="ce">' + M(ra + ' = ' + rb) + '</div>'; } },
        { goal: 'Get x alone. What is x?', coach: 'Take ' + M(Q.right(mk(b.p, 0))) + ' from both sides. Then take ' + a.b + ' from both sides.', soft: 1, set: [['x', 'x', 0, -12, 12, 'x']], btn: 'Check x', test: function (v) { return v.x === x ? '' : 'With x = ' + n(v.x) + ', Blue is at ' + n(Q.y(a, v.x)) + ' and Green is at ' + n(Q.y(b, v.x)) + '. They must be the same.'; }, then: function () { w.clue += '<div class="ce">' + M(Q.X + ' = ' + n(x)) + '</div>'; } },
        { goal: 'x is ' + n(x) + '. So what is y?', coach: 'Put x = ' + n(x) + ' into one of the equations.', soft: 1, set: [['y', 'y', 0, -12, 12, 'y']], mark: x, btn: 'Show the crossing', test: function (v) { return v.y === y ? '' : 'Blue\'s y is ' + M(sub(a, x)) + '. Multiply first, then ' + (a.b < 0 ? 'take away ' : 'add ') + Math.abs(a.b) + '.'; }, then: show }, end]; }
      function test(v) { var ya = Q.y(a, v.x), yb = Q.y(b, v.x); return v.x === x && v.y === y ? '' : v.x === x ? 'Your x is right. But at x = ' + n(x) + ', both paths are at ' + n(y) + '.' : 'At x = ' + n(v.x) + ', Blue\'s path is at ' + f1(ya) + ' and Green\'s is at ' + f1(yb) + '. Where they cross, they must be the same.'; } function f1(v) { return (v % 1 ? 'about ' : '') + n(Math.round(v * 10) / 10); }
      var fin = { goal: 'Where do the paths cross? Place a ping there.', coach: h ? 'Put the two right sides equal. Find x, then find y.' : 'Find both equations first. The crossing may be off the screen.', set: XY, tap: 1, btn: 'Place the ping', test: test, then: function () { ok2 = 1; show.call(this); }, fail: function () { show.call(this); } };
      if (!h) { w.tab = Math.random() < .4; clue2(w); return [fin, end]; }
      var B0 = w.b[0], bad = function (L, t) { var g = miss1(L, w.b); return [eq(L, 'B'), t + ' Test ' + M(pt(g)) + ': this gives ' + n(Q.y(L, g[0])) + ', not ' + n(g[1]) + '.']; }; w.clue = '<div class="ce">' + eq(a) + '</div><table class="pgs">' + row('Green', 'B', w.b) + '</table>';
      return [{ goal: 'What is Green\'s equation?', coach: 'First the slope. Then put one ping in to find b.', wide: 1, o: opts(eq(b, 'B'), [bad({ p: b.p < 0 ? -b.q : b.q, q: Math.abs(b.p), b: b.b }, 'The slope is upside down.'), B0[0] ? bad({ p: b.p, q: b.q, b: B0[1] }, n(B0[1]) + ' is not at x = 0.') : null, bad({ p: -b.p, q: b.q, b: b.b }, 'The slope has the wrong sign.')]), then: function () { w.clue = two; }, fail: function () { w.clue = two; draw2(w); } }, fin, end];
    }
  };

  var WORD = { step: 'Good step!', miss: 'Ping!', eq: 'On the path!', spot: 'Spotted!', call: 'Good call!', meet: 'Delivered!' };
  /* ---------- one round, step by step ---------- */
  var snap = 1;
  function deal(r) { var w = { type: r[0], k: r[1], help: r[2] == null ? 0 : r[2], want: r[3] }; V = base(); snap = 1; T.sad = 0; if (G) G.w = w; w.steps = MAKE[w.type](w); w.end = w.steps[w.steps.length - 1]; return w; } // a new round; also used by the tests
  function start(L) { G = { L: L, n: 0, hearts: 3, miss: 0, score: 0, combo: 0, p1: 0, p2: 0, f1: 0, f2: 0 }; $('menu').innerHTML = ''; $('card').hidden = $('stat').hidden = false; next(); }
  function next() {
    var L = G.L, r, k = G.n; EX = null; G.rn = (G.rn || 0) + 1;
    if (L.duel) r = ['step', k < 3 ? 0 : k < 6 ? 1 : 2, 0]; else if (L.free === 'step') r = [['step', k > 4 ? 2 : 1, 0], ['miss', 'next', 0, 1], ['spot', k % 2 ? 'up' : 'mix', 0], ['miss', 'at', 0, k > 6 ? 2 : 1]][k % 4]; else if (L.free === 'call') r = ['call', k > 3 ? 2 : 1, 0]; else if (L.free) r = ['meet', k > 3 ? 2 : k ? 1 : 0, 0]; else r = L.r[k];
    deal(r); G.tm = G.t = calm || !L.t || L.duel ? 0 : L.free ? Math.max(L.t * .5, L.t - k * 4) : L.t; step(G.w.steps[0]);
  }
  function put(v) { // the student's numbers go to the picture
    var s = G.s; if (s.live) s.live(v); if (s.tap || s.mark != null) { set({ q: 1, qx: s.mark != null ? s.mark : v.x, qy: v.y }); if (s.tap) view((G.w.b ? G.w.a.concat(G.w.b) : G.w.a).concat([[V.qx, V.qy]])); }
  }
  function step(s) {
    var w = G.w; G.s = s; G.phase = 'play'; G.vals = {}; hud(); $('goal').innerHTML = s.goal; $('clue').innerHTML = w.clue; $('coach').innerHTML = s.coach || ''; $('fb').innerHTML = ''; $('fb').className = 'wf'; var a = $('act'); a.innerHTML = '';
    if (G.L.duel) { duelCard(); return; }
    if (s.o) { var L = s.o.map(function (q, i) { return [q[0], i]; }); if (s.fix) L.sort(function (x, y) { return s.order.indexOf(x[0]) - s.order.indexOf(y[0]); }); else mix(L); L.forEach(function (q) { var b = document.createElement('button'); b.innerHTML = q[0]; if (s.wide) b.className = 'q'; b.dataset.i = q[1]; b.onclick = function () { answer(q[1], b); }; a.appendChild(b); }); }
    if (s.set) { s.set.forEach(function (z) { G.vals[z[0]] = z[2]; }); a.innerHTML = '<div class="stps">' + s.set.map(function (z) { return '<div class="st2"><span class="' + (z[5] || '') + '">' + z[1] + '</span><button data-k="' + z[0] + '" data-v="-1" aria-label="' + z[0] + ', less">−</button><b aria-live="polite">' + n(z[2]) + '</b><button data-k="' + z[0] + '" data-v="1" aria-label="' + z[0] + ', more">+</button></div>'; }).join('') + '</div><button class="hi" data-go>' + s.btn + '</button>';
      a.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { val(b.dataset.k, G.vals[b.dataset.k] + +b.dataset.v); }; }); a.querySelector('[data-go]').onclick = function () { answer(G.vals); }; put(G.vals); }
    var f = a.querySelector('button'); if (f && innerWidth > 899) f.focus({ preventScroll: true });
  }
  function mix(L) { for (var i = L.length - 1; i > 0; i--) { var j = R(0, i), t = L[i]; L[i] = L[j]; L[j] = t; } return L; }
  function val(k, v) { var z = G.s.set.filter(function (q) { return q[0] === k; })[0]; if (!z || G.phase !== 'play' || v < z[3] || v > z[4]) return; G.vals[k] = v; $('act').querySelector('[data-k="' + k + '"]').parentNode.querySelector('b').textContent = n(v); A.tone(400 + v * 22, .05, { v: .035 }); put(G.vals); }
  $('cv').addEventListener('click', function (e) { // tap the radar to place a ping
    if (!G || G.phase !== 'play' || !G.s.tap) return; var q = T.pick(e.clientX, e.clientY); if (q.x < -.3 || q.y < -.3 || q.x > T.nx + .3 || q.y > T.ny + .3) return; q = PIC.back(q.x, q.y); if (G.s.mark == null) val('x', Math.round(q[0])); val('y', Math.round(q[1]));
  });
  function answer(v, b) {
    var s = G.s; if (G.phase !== 'play') return; s.v = v;
    if (s.o) { if (!v) { b.className += ' ok'; pass(s); } else { b.className += ' no'; s.why = s.o[v][1]; if (s.soft) { b.disabled = true; if (s.slip) s.slip(v); A.bad(); note(s.why, ''); } else fail(s); } return; }
    var why = s.test(v); if (!why) pass(s, v); else if (s.soft) { A.bad(); note(why, ''); } else { s.why = why; fail(s, v); }
  }
  function note(h, c) { $('fb').className = 'wf ' + (c || ''); $('fb').innerHTML = '<p>' + h + '</p>'; }
  function pass(s, v) {
    G.phase = 'move'; if (s.then) s.then(v); A.tone(660, .12); A.tone(990, .1, { at: .1, v: .05 }); var w = G.w, nx = w.steps[w.steps.indexOf(s) + 1]; $('clue').innerHTML = w.clue;
    if (nx && nx !== w.end) { after(850, function () { step(nx); }); return; } after(w.kind === 'one' ? 1500 : 900, function () { finish(true, w.end.ok); });
  }
  function after(ms, f) { var g = G, k = g ? g.rn : 0; setTimeout(function () { if (G && G === g && G.rn === k) f(); }, ms); }
  function fail(s, v) { G.phase = 'move'; if (s.fail) s.fail(v); $('clue').innerHTML = G.w.clue; finish(false, s.why); }
  function finish(ok, h) {
    G.phase = 'show'; G.ok = ok; $('act').innerHTML = ''; $('coach').innerHTML = ''; if (ok) { T.joy = performance.now(); A.good({ streak: G.combo + 1, word: WORD[G.w.type] }); } else { T.sad = performance.now() + 300; A.bad(); }
    if (ok) { G.combo++; G.score += 10 + 5 * Math.min(6, G.combo - 1) + (G.tm ? Math.ceil(G.t / 15) : 0); } else { G.miss++; G.hearts--; G.combo = 0; } $('goal').innerHTML = ok ? 'That\'s right.' : 'Not this time.'; note(h, ok ? 'ok' : ''); hud();
    var b = document.createElement('button'); b.className = 'hi'; b.textContent = G.hearts <= 0 ? 'See result' : ok || G.L.free ? 'Next' : 'Try one like it'; b.id = 'nx'; b.onclick = go; $('fb').appendChild(b); b.focus({ preventScroll: true });
    function go() { if (!G) return; T.sad = 0; if (G.hearts <= 0) { over(false); return; } if (ok || G.L.free) G.n++; if (!G.L.free && G.n >= G.L.r.length) { over(true); return; } next(); }
  }
  /* ---------- two players ---------- */
  function duelCard() {
    var s = G.s; G.ord = mix(s.o.map(function (_, i) { return i; }).slice(0, 3)); $('goal').innerHTML = 'What is the slope of this path?'; $('coach').innerHTML = 'Use your own row. Keys: A, S, D for player 1. J, K, L for player 2. First to 5.';
    $('act').innerHTML = '<div class="dq">' + [1, 2].map(function (p) { return '<div><b>Player ' + p + '</b>' + G.ord.map(function (o, i) { return '<button data-p="' + p + '" data-i="' + i + '">' + M(s.o[o][0]) + '</button>'; }).join('') + '</div>'; }).join('') + '</div>'; $('act').querySelectorAll('button').forEach(function (b) { b.onclick = function () { buzz(+b.dataset.p, +b.dataset.i); }; });
  }
  function buzz(p, i) {
    if (!G || !G.L.duel || G.phase !== 'play' || i >= G.ord.length || performance.now() < G['f' + p]) return; var w = G.w, o = G.ord[i];
    if (o) { G['f' + p] = performance.now() + 4000; A.bad(); note('Player ' + p + ' waits 4 seconds. ' + G.s.o[o][1], ''); return; }
    G['p' + p]++; G.phase = 'show'; draw1(w); T.joy = performance.now(); A.good({ streak: 0 }); $('act').innerHTML = ''; $('coach').innerHTML = ''; $('goal').innerHTML = 'Point to player ' + p + '.'; note(w.end.ok, 'ok'); hud(); var b = document.createElement('button'); b.className = 'hi'; b.id = 'nx'; b.textContent = 'Next'; b.onclick = function () { G.f1 = G.f2 = 0; G.n++; if (Math.max(G.p1, G.p2) >= 5) over(true); else next(); }; $('fb').appendChild(b); b.focus({ preventScroll: true });
  }
  function hud() { $('hearts').innerHTML = G.L.duel ? '' : [0, 1, 2].map(function (i) { return A.heart(i < G.hearts); }).join(''); $('hearts').setAttribute('aria-label', G.hearts + ' hearts left'); $('score').textContent = G.L.duel ? G.p1 + ' : ' + G.p2 : (G.L.free ? '' : (G.n + 1) + ' / ' + G.L.r.length + ' · ') + G.score + ' pts' + (G.combo > 1 ? ' · ×' + G.combo : ''); $('wave').hidden = !G.tm; }

  /* ---------- menus ---------- */
  function clear() { $('card').hidden = $('stat').hidden = $('wave').hidden = true; $('tip').textContent = ''; }
  function panel(h, L) { $('menu').innerHTML = '<div class="end">' + h + '</div>'; idle(); $('menu').querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { var a = b.dataset.a; a === 'menu' ? menu() : launch(a === 'again' ? L : a === 'free' ? FREE.meet : LV[LV.indexOf(L) + 1]); }; }); $('menu').querySelector('.hi').focus(); }
  function over(win) {
    if (win) A.party(60);
    var L = G.L, g = G, i = LV.indexOf(L); G = null; clear();
    if (L.duel) { panel('<h2>Player ' + (g.p1 > g.p2 ? 1 : 2) + ' wins</h2><p>' + g.p1 + ' to ' + g.p2 + '</p><div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>', L); return; }
    if (L.free) { var k = 'u4.l13.best.' + L.free, best = A.get(k, 0), nb = g.score > best; if (nb) A.set(k, g.score); panel('<h2>' + (nb ? 'New best!' : 'Out of hearts') + '</h2><p>' + g.score + ' points from ' + (g.n + 1) + ' rounds. Best: ' + Math.max(best, g.score) + '.</p><div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>', L); return; }
    if (!win) { panel('<h2>Out of hearts</h2><p>Go from ping to ping. Up goes on top, across goes below. Then compare the slopes.</p><div class="bt"><button class="hi" data-a="again">Try again</button><button data-a="menu">Menu</button></div>', L); return; }
    var st = !g.miss ? 3 : g.miss === 1 ? 2 : 1; W.lockIn(LOCK[L.id], L.id, function () { EX = null; A.win(L.id, st); A.party(80); panel('<div class="st">' + A.stars(st) + '</div><h2>' + L.name + ' complete</h2><p>One more line is in your Notebook.</p><div class="bt">' + (LV[i + 1] ? '<button class="hi" data-a="next">Next: ' + LV[i + 1].name + '</button>' : '<button class="hi" data-a="free">Endless crossings</button>') + '<button data-a="again">Again</button><button data-a="menu">Menu</button></div>', L); });
  }
  function launch(L) { $('menu').innerHTML = ''; EX = {}; T.sad = 0; if (L.free || L.duel) { start(L); return; } W.before(L.id, function (tips) { start(L); $('tip').textContent = tips.join(' '); }); }
  function explore() {
    $('menu').innerHTML = ''; snap = 1; W.explore({ title: 'Explore', say: 'Move Green\'s two pings. Can you do all three?', set: [['g', 'Ping 1: up', 4, -2, 7, 'y'], ['x', 'Ping 2: across', 4, 2, 6, 'x'], ['y', 'Ping 2: up', 5, -2, 7, 'y']],
      finds: [['Make the paths never cross', function (v) { return v.y - v.g === v.x - 1 && v.g !== 2; }], ['Make it one path', function (v) { return v.g === 2 && v.y === v.x + 1; }], ['Make them cross where x is less than 0', function (v) { var m = (v.y - v.g) / (v.x - 1), b = v.g - m; return m !== 1 && (b - 1) / (1 - m) < 0; }]],
      sum: 'Two pings fix the whole path. The paths miss each other only when the step has the same slope.' }, function (play) { EX = null; play ? launch(LV[0]) : menu(); });
  }
  function idle() { EX = null; V = base(); snap = 1; T.sad = 0; pA([[3, 1], [6, 3]], 1); pB([[1, 4], [5, 2]], 1); set({ Am: 2 / 3, Ab: -1, Bm: -.5, Bb: 4.5, Al: 1, Bl: 1, Ag: 1, Bg: 1, la: 0, lb: 0, ax: 0, nm: 0, dish: 1, sw: 1, idle: 1, fA: 1, fB: 1 }); T.joy = performance.now(); }
  function best(k) { var b = A.get('u4.l13.best.' + k, 0); return b ? ' · best ' + b : ''; }
  function menu() {
    G = null; W.close(); clear(); idle();
    $('menu').innerHTML = '<div class="mn"><h1>Radar</h1><p>Each delivery drone leaves two pings. Work out its whole path from the numbers. Then the radar shows if you are right.</p><div class="lv">' + LV.map(function (l, i) { var st = P.stars[l.id] || 0, open = !i || P.done[LV[i - 1].id] || P.done[l.id]; return '<button data-l="' + i + '"' + (open ? '' : ' disabled') + '><b>' + (i + 1) + '. ' + l.name + '</b><small>' + l.d + '</small><span class="st" aria-label="' + st + ' stars">' + A.stars(st) + '</span></button>'; }).join('') + '</div><div class="fr"><button id="exb"' + (W.explored() ? '' : ' class="nw"') + '>Explore the pings (1 minute)</button><button id="nbb">Notebook</button><b>Keep playing:</b>' + ['step', 'call', 'meet'].map(function (k) { return '<button class="hi" data-f="' + k + '">' + FREE[k].name + best(k) + '</button>'; }).join('') + '<button data-f="duel">First to the slope, 2 players</button><label><input type="checkbox" id="calm"' + (calm ? ' checked' : '') + '> Calm (no timer)</label></div>' + A.shelf('Your drone') + '<p style="margin:14px 0 0;font-size:16px"><a href="index.html">Lesson 13</a></p></div>';
    $('menu').querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { launch(LV[+b.dataset.l]); }; }); $('menu').querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { launch(FREE[b.dataset.f] || DUEL); }; });
    A.shelfOn($('menu'), T); $('exb').onclick = explore; $('nbb').onclick = function () { $('menu').innerHTML = ''; W.notebook(LV.map(function (l) { return [l.id, l.name]; }), menu); }; $('calm').onchange = function () { calm = this.checked; A.set('u4.calm', calm); };
  }
  document.addEventListener('keydown', function (e) { if (!G || e.ctrlKey || e.metaKey || e.repeat) return; var k = e.key.toLowerCase(), i = 'asdjkl'.indexOf(k); if (G.L.duel) { if (i >= 0 && k.length === 1) buzz(i < 3 ? 1 : 2, i % 3); return; } if (G.phase === 'play' && G.s.o && /^[1-4]$/.test(k)) { var b = $('act').children[+k - 1]; if (b && !b.disabled) b.click(); } });
  $('quit').onclick = menu; $('snd').setAttribute('aria-pressed', A.sound); $('snd').onclick = function () { A.setSound(!A.sound); this.setAttribute('aria-pressed', A.sound); };

  /* ---------- drawing ---------- */
  var Z = base(), CAM = { az: 0, el: 60, d: 25, sx: 0, sy: 0 }, EASE = /^(Al|Bl|Cl|a1|a2|b1|b2|la|lb|spot|same|so|st|q|dA|dB|qx|qy)$/, SLOW = /^(z|cx|cy|Ag|Bg|px|py)$/;
  function flyer(id, a, b, t, ph) { // along the whole path, from the first ping's side to the other, again and again
    var p = PIC.at(a[0], a[1]), q = PIC.at(b[0], b[1]), e = PIC.through(p, q[0] - p[0], q[1] - p[1]), dx = e[1][0] - e[0][0], dy = e[1][1] - e[0][1], len = Math.max(1, Math.sqrt(dx * dx + dy * dy)), u = ((t * 1.5 / len + ph) % 1 + 1) % 1, c = PIC.back(e[0][0] + dx * u, e[0][1] + dy * u); Z['d' + id] = 1; Z['d' + id + 'x'] = c[0]; Z['d' + id + 'y'] = c[1];
  }
  function park(id, k, t) { var c = PIC.back(k ? 6.6 : 3.4, 3.4 + Math.sin(t * .8 + k * 2) * .25); Z['d' + id + 'x'] = c[0]; Z['d' + id + 'y'] = c[1]; }
  function frame(now) {
    requestAnimationFrame(frame); var t = now / 1000, dt = Math.min(.05, t - last), k, f = 1 - Math.exp(-dt * 7), slow = 1 - Math.exp(-dt * 3), asp = innerWidth / innerHeight, side = innerWidth >= 900 && innerHeight > 560; last = t;
    if (G && G.phase === 'play' && G.tm && !document.hidden) { G.t -= dt; if (G.t <= 0) { var s = G.s; s.v = s.o ? 1 : G.vals; if (s.fail) s.fail(s.v); set({ Cl: 0, q: 0 }); G.phase = 'move'; $('clue').innerHTML = G.w.clue; finish(false, 'Out of time. ' + G.w.end.ok); } } if (G) { $('wave').firstElementChild.style.transform = 'scaleX(' + (G.tm ? Math.max(0, G.t / G.tm) : 1) + ')'; $('wave').className = G.tm && G.t < 15 ? 'hot' : ''; }
    for (k in V) if (typeof V[k] === 'number') { var g = EASE.test(k) ? f : SLOW.test(k) || V.soft && /^(Bm|Bb|b1y|b2x|b2y)$/.test(k) ? slow : 1; Z[k] = snap || Z[k] == null || Math.abs(V[k] - Z[k]) < (V.soft ? .012 : .002) ? V[k] : Z[k] + (V[k] - Z[k]) * g; } snap = 0; if (V.soft && V.same && Math.abs(Z.Bb - V.Bb) + Math.abs(Z.Bm - V.Bm) > .03) Z.same = 0; if (V.soft && Math.abs(Z.Bb - V.Bb) + Math.abs(Z.Bm - V.Bm) > .01) Z.sl = 0; else Z.sl = V.sl;
    if (Z.so < .1) { Z.px = V.px; Z.py = V.py; } Z.ds = (side ? 1.05 : 1.3) * (V.idle || V.hov ? 1 : .74); Z.lt = V.soft ? [[1, V.b1y], [V.b2x, V.b2y]] : null; Z.t = t; Z.qlx = V.qx; Z.qly = V.qy; Z.lum = 1; T.now = now;
    var c = { az: V.idle ? -20 + Math.sin(t * .25) * 8 : 0, el: V.idle ? 36 : side ? 74 : 89.9, d: V.idle ? 25 : side ? 24.6 : 27.6 / Math.min(1, asp), sx: V.idle ? 0 : side ? .185 : 0, sy: V.idle ? (asp < 1 ? .1 : .15) : side ? .0 : .235 }, g2 = 1 - Math.exp(-dt * 3.5); if (V.idle && asp < 1) c.d = 50;
    for (k in c) CAM[k] += (c[k] - CAM[k]) * g2; S.az = CAM.az; S.el = CAM.el; S.dist = CAM.d; S.sx = CAM.sx; S.sy = CAM.sy; S.tx = 5; S.ty = 3.9; S.th = 0;
    PIC.x0 = -Z.cx * 10 * (PIC.u = Math.pow(10, Z.z)); PIC.y0 = -Z.cy * 8 * PIC.u; if (V.hov) { park('A', 0, t); park('B', 1, t); } if (V.fA) flyer('A', [Z.a1x, Z.a1y], [Z.a2x, Z.a2y], t, 0); if (V.fB) flyer('B', [Z.b1x, Z.b1y], [Z.b2x, Z.b2y], t, .55); else if (V.fA) Z.dB = 0;
    if (V.wait) ['A', 'B'].forEach(function (q) { var p = PIC.at(Z['d' + q + 'x'], Z['d' + q + 'y']); T.label('wt' + q, '?', p[0] + .1, p[1] + (side ? 1.3 : 1.5), .3, 1, 'fl'); });
    if (!side) Z.nm = 0; PIC.draw(Z);
    if (EX && EX.html) { if (!$('exq')) { var h = document.createElement('p'); h.id = 'exq'; h.className = 'wq'; var e = document.querySelector('#warm .ex1 .stps'); if (e) e.parentNode.insertBefore(h, e); } if ($('exq') && $('exq').innerHTML !== EX.html) $('exq').innerHTML = EX.html; }
    T.render(t);
  }
  function fit() { T.size(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); } addEventListener('resize', fit); fit();
  window.U4G = { SK: SK, W: W, LOCK: LOCK, get G() { return G; }, get V() { return V; }, deal: deal, LV: LV, FREE: FREE };
  menu(); requestAnimationFrame(frame);
})();
