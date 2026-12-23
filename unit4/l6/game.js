/* Lighthouse: the Lesson 6 homework game. A boat wants to sit in both lights. The student reads the two equations, says what
   the beams will do, and only then switches the lights on. Every round is a list of steps. Round types:
     call   how many places are in both lights: one, none or infinitely many
     far    how many steps out do they cross? the gap, how much it closes each step, then divide
     aim    write Green's slope and intercept: never cross, one beam, or cross at a chosen place
     spot   three beams: which one never crosses Blue, or is Blue in disguise
     mask   Green's equation is in disguise: get y alone, then call it
     fix    one number is missing: choose it so that the beams are one, or never cross
   help: 2 coached one step at a time (a slip costs nothing) · 1 a hint · 0 none.  Saves as homework game g66. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, Q = U4Beam, R = Q.R, M = Q.M, n = Q.n, pick = Q.pick;
  var T = new Tide($('cv'), { nx: 10, ny: 8, layer: $('layer'), alpha: true }), S = T.S, PIC = Beams(T); S.floor = 0; S.hill = 0; S.water = 0;
  var LV = [
    { id: 'L1', name: 'Read the beams', d: 'Slopes first, then intercepts.', r: [['call', 0, 2, 'one'], ['call', 0, 2, 'none'], ['spot', 'none', 1], ['call', 1, 1, 'all'], ['call', 1, 0]] },
    { id: 'L2', name: 'Chase the crossing', d: 'It can be a long way out. How far?', r: [['far', 0, 2], ['far', 0, 1], ['call', 1, 0, 'one'], ['far', 1, 1], ['far', 1, 0]] },
    { id: 'L3', name: 'Set the lamp', d: 'Write Green\'s equation yourself.', r: [['aim', 'none', 1], ['aim', 'cross', 1], ['aim', 'all', 1], ['aim', 'cross', 0], ['aim', 'none', 0]] },
    { id: 'L4', name: 'In disguise', d: 'Get y alone before you compare.', r: [['mask', 2, 2, 'all'], ['mask', 2, 2, 'none'], ['mask', 2, 1], ['call', 'left', 1], ['spot', 'all', 0], ['mask', 2, 0]] },
    { id: 'L5', name: 'Storm night', d: 'All of it, against the clock.', boss: true, t: 120, r: [['fix', 'all', 1], ['far', 2, 1], ['mask', 3, 0], ['aim', 'cross', 0], ['fix', 'none', 0], ['mask', 3, 0]] }];
  var FREE = { call: { name: 'Endless calls', free: 'call', t: 70 }, far: { name: 'Endless chase', free: 'far', t: 80 }, aim: { name: 'Endless lamps', free: 'aim', t: 90 } }, DUEL = { name: 'First to call it', duel: true };
  var A = U4Arcade('g66', LV, 'Lighthouse', 'city'), P = A.P, calm = A.get('u4.calm', false), G = null, EX = null, V = null, last = 0;
  function sA(q) { return '<span class="A">' + q + '</span>'; } function sB(q) { return '<span class="B">' + q + '</span>'; }
  function eq(l, c, f, k) { return Q.html(l, c || 'A', f, k); } function mk(p, b, q) { return { p: p, q: q || 1, b: b }; }
  function pt(x, y) { return '(' + n(x) + ',\u00a0' + n(y) + ')'; }
  function opts(right, wrong) { var o = [[String(right)]], seen = {}; seen[right] = 1; wrong.forEach(function (w) { if (w && !seen[w[0]]) { seen[w[0]] = 1; o.push([String(w[0]), w[1]]); } }); return o.slice(0, 4); }
  var NUM = { one: 'One place', none: 'No place', all: 'Infinitely many places' };

  /* ---------- quick checks: what each level takes for granted ---------- */
  var SK = {
    inter: { tip: 'The intercept is the number alone. It is where the lighthouse stands on the coast.', make: function () { var m = R(2, 4), b; do b = R(1, 7); while (b === m); return { q: 'Put the lighthouse where ' + eq(mk(m, b)) + ' starts.', set: [['b', 'Stands at', 0, 0, 7]], want: { b: b }, why: function (v) { return v.b === m ? m + ' is the slope. It is the number with x.' : SK.inter.tip; }, show: function (v) { return { Am: m, Ab: v.b, At: 1, Al: 0 }; } }; } },
    slope: { tip: 'The slope is the number with x, and it keeps its sign.', make: function () { var m = R(2, 5), b; do b = R(1, 9); while (b === m); return { q: 'What is the slope of ' + M(Q.Y + ' = ' + b + ' − ' + m + Q.X) + '?', o: opts('−' + m, [[b, b + ' is alone, so it is the intercept.'], [m, 'Nearly. The x part has a minus sign in front.']]) }; } },
    apart: { tip: 'To find a gap, take the lower number from the higher one.', make: function () { var a = R(2, 5), g = R(4, 9); return { q: 'Blue stands at ' + a + '. Green stands at ' + (a + g) + '. How big is the gap?', o: opts(g, [[2 * a + g, 'Don\'t add them. How far is it from ' + a + ' to ' + (a + g) + '?'], [a + g, 'That is where Green stands. Count from Blue.']]), show: function () { return { Ab: a, Bb: a + g, At: 1, Bt: 1, Am: 0, Bm: 0, z: .22 }; } }; } },
    share: { tip: 'If a gap loses 2 each step, divide the gap by 2 to find the number of steps.', make: function () { var c = R(2, 4), k = R(3, 6); return { q: 'A gap of ' + c * k + ' loses ' + c + ' each step. How many steps until it is 0?', o: opts(k, [[c * k - c, 'That is the gap after one step. Keep going.'], [c * k * c, 'Divide. How many ' + c + 's are in ' + c * k + '?']]) }; } },
    turn: { tip: 'The slope turns the beam. The intercept slides the lighthouse along the coast.', make: function () { var m = R(2, 4), b = m + R(1, 4); return { q: 'In ' + eq(mk(m, b)) + ', which number do you change to turn the beam?', o: opts('The ' + m, [['The ' + b, 'That moves the lighthouse along the coast. The beam still points the same way.']]), show: function () { return { Am: m / 4, Ab: 2, At: 1, Al: 1 }; } }; } },
    take: { tip: 'Take the x part from both sides. On the other side it becomes negative.', make: function () { var a = R(2, 5), c = R(6, 12); return { q: M(a + Q.X + ' + ' + Q.Y + ' = ' + c) + '. Take ' + M(a + Q.X) + ' from both sides. What is y?', o: opts(eq(mk(-a, c)), [[eq(mk(a, c)), 'You took ' + a + 'x away, so it is −' + a + 'x.'], [M(Q.Y + ' = ' + sA(c - a) + Q.X), 'You can\'t join ' + c + ' and ' + a + 'x. They are different things.']]) }; } },
    halve: { tip: 'When you divide, divide every part.', make: function () { var a = R(2, 4), b = R(2, 5); if (a === b) b++; return { q: M('2' + Q.Y + ' = ' + 2 * a + Q.X + ' + ' + 2 * b) + '. Halve it. What is y?', o: opts(eq(mk(a, b)), [[eq(mk(a, 2 * b)), 'Halve the ' + 2 * b + ' as well.'], [eq(mk(2 * a, b)), 'Halve the ' + 2 * a + 'x as well.']]) }; } },
    tenth: { tip: '4 ÷ 0.5 asks: how many halves are in 4? There are 8.', make: function () { var g = R(2, 6), d = pick([.5, .1]); return { q: 'What is ' + M(g + ' ÷ ' + d) + '?', o: opts(Q.r2(g / d), [[Q.r2(g * d), 'You multiplied. How many lots of ' + d + ' are in ' + g + '?'], [d === .5 ? g : g * 100, d === .5 ? 'There are 2 halves in every 1.' : 'There are 10 tenths in every 1, not 100.']]) }; } }
  };
  /* ---------- after each level: three questions, then a line for the Notebook ---------- */
  var LOCK = {
    L1: { items: [
      function () { var m = R(2, 4), a = R(1, 3), b = a + R(2, 5); return { q: 'What do the beams ' + eq(mk(m, a)) + ' and ' + eq(mk(m, b), 'B') + ' do?', o: [['They never cross'], ['They cross once', 'Look at the slopes. Both are ' + m + ', so the gap never changes.'], ['They are one beam', 'They stand at different places: ' + a + ' and ' + b + '.']], yes: 'Yes. Same slope, different intercepts: parallel.' }; },
      { q: 'You see two different slopes. Do you need to look at the intercepts?', o: [['No. They must cross once.'], ['Yes. They could be parallel.', 'Parallel beams have the same slope.'], ['Yes. They could be one beam.', 'One beam has only one slope.']], yes: 'Yes. Different slopes always means one solution.' },
      { q: 'Lina says: "Same slope, so it is the same line." What did Lina forget?', o: [['To compare the intercepts'], ['To draw it', 'A drawing is not needed. One more number is.'], ['To check if x is positive', 'That does not matter here. Where does each beam start?']], yes: 'Yes. Same slope can mean parallel, or the same line.' }], say: 'Compare the slopes first. Different: one solution. The same: compare the intercepts. Different intercepts: none. Same intercept: infinitely many.' },
    L2: { items: [
      { q: 'Two lines don\'t cross on your graph. The slopes are 2 and 1.9. What do you know?', o: [['They cross, somewhere off the page'], ['There is no solution', 'Your page has edges. The gap still changes by 0.1 each step.'], ['They are the same line', 'Then the slopes would be the same.']], yes: 'Yes. Different slopes always cross somewhere.' },
      function () { var c = R(2, 3), k = R(4, 7); return { q: 'The gap is ' + c * k + ' and it closes by ' + c + ' each step. Where do the beams cross?', o: opts(k + ' steps out', [[c * k + ' steps out', 'That is for a gap that closes by 1 each step.'], [(c * k - c) + ' steps out', 'Divide the gap by ' + c + '.']]), yes: 'Yes. ' + c * k + ' ÷ ' + c + ' = ' + k + '.' }; },
      { q: 'Green turns a little closer to Blue\'s direction. What happens to the crossing point?', o: [['It moves further out'], ['It moves closer to the coast', 'The gap now closes more slowly. So it needs more steps.'], ['It disappears at once', 'Only when the slopes are exactly the same.']], yes: 'Yes. It runs away, until the slopes match.' }], say: 'The gap at the coast, divided by how much it closes each step, tells me how far out the lines cross. If the slopes are different, they always cross somewhere.' },
    L3: { items: [
      { q: 'You want a line that never crosses ' + M('y = 4x − 1') + '. What do you keep?', o: [['The 4'], ['The −1', 'Then both lines go through −1 on the coast, so they meet there.'], ['Both numbers', 'Then it is the same line. They share every place.']], yes: 'Yes. Keep the slope and change the intercept.' },
      { q: 'Two lines have the same intercept, but different slopes. How many solutions?', o: [['One'], ['None', 'Both lighthouses stand at the same place. That place is in both lights.'], ['Infinitely many', 'They start together, but then they point different ways.']], yes: 'Yes. They cross on the coast, where x is 0.' },
      { q: 'Which line is always 3 above ' + M('y = 2x + 1') + '?', o: [[M('y = 2x + 4')], [M('y = 5x + 1'), 'That adds 3 to the slope, so the gap grows.'], [M('y = 2x + 3'), 'Its gap is only 2.']], yes: 'Yes. The gap is 3 at every step.' }], say: 'To make parallel lines, I keep the slope and change the intercept. If the slopes are different, the lines cross once, even when they start at the same place.' },
    L4: { items: [
      { q: 'What is the slope of ' + M('6x + 2y = 10') + '?', o: [['−3'], ['6', 'y is not alone yet. Take 6x from both sides, then halve.'], ['3', 'When you take 6x from both sides, it becomes −6x.']], yes: 'Yes. ' + M('y = −3x + 5') + '.' },
      { q: M('x + 4y = 3') + ' and ' + M('x + 4y = 8') + '. How many solutions?', o: [['None'], ['One', 'The left sides are the same. Can that be 3 and 8 at the same time?'], ['Infinitely many', 'The right sides are different, so it is not the same line.']], yes: 'Yes. The same thing can\'t be 3 and 8.' },
      { q: 'Which one is ' + M('x + y = 4') + ' in disguise?', o: [[M('3x + 3y = 12')], [M('3x + 3y = 4'), 'The 4 must be multiplied by 3 too.'], [M('3x + y = 12'), 'The y must be multiplied by 3 too.']], yes: 'Yes. Everything is multiplied by 3.' }], say: 'I can read the slope and the intercept only when y is alone. If every number is multiplied by the same amount, it is still the same line.' },
    L5: { items: [
      { q: M('y = 0.5x + 1') + ' and ' + M('y = 0.49x + 3') + '. How far out do they cross?', o: [['200 steps'], ['2 steps', 'The gap is 2, but it closes by only 0.01 each step.'], ['Never', 'The slopes are not the same. 0.5 − 0.49 is 0.01.']], yes: 'Yes. 2 ÷ 0.01 = 200.' },
      { q: 'How can you be sure that two lines never cross?', o: [['The slopes are the same and the intercepts are different'], ['You drew them on a very big page', 'They could cross just past the edge of it.'], ['The lines look parallel', 'Slopes 2 and 2.01 look parallel too.']], yes: 'Yes. The numbers prove it. A drawing can\'t.' },
      { q: 'You get y alone in both equations, and both say ' + M('y = 2x + 3') + '. How many solutions?', o: [['Infinitely many'], ['One: (2, 3)', '2 is the slope and 3 is the intercept. They are not a place.'], ['None', 'Every place on that line makes both equations true.']], yes: 'Yes. It is one line, written in two ways.' }], say: 'A drawing can\'t prove that two lines never cross, because a crossing can be far away. Comparing the slopes and the intercepts can.' }
  };
  function base() { return { Am: 1, Ab: 1, Bm: 1, Bb: 5, Al: 0, Bl: 0, At: 0, Bt: 0, z: 0, cx: .12, cy: 0, ax: 1, nm: 1, spot: 0, boat: 1, same: 0, gap: 0, gn: 0, gt: 2, bo: 1, bx: 5, by: 4, nA: 0, nB: 0 }; }
  V = base();
  function set(o) { for (var k in o) V[k] = o[k]; } function lineA(l) { set({ Am: Q.m(l), Ab: l.b }); } function lineB(l) { set({ Bm: Q.m(l), Bb: l.b }); }
  function coast(a, b) { var f = PIC.fit({ Am: 1, Ab: a, Bm: 1, Bb: b == null ? a : b }, .12); set({ z: f.z, cx: f.cx, cy: f.cy }); boatAt(); }
  function boatAt() { // until the lights go on, the boat waits in the harbour: close to the coast, at the bottom of the chart
    var u = Math.pow(10, V.z); V.bx = 1.35 * u; V.by = (.06 - V.cy) * 8 * u; }
  var W = U4Warm({ key: 'l6', get: A.get, set: A.set, good: function () { A.good({ streak: 0 }); }, bad: A.bad, skills: SK, need: { L1: ['inter', 'slope'], L2: ['apart', 'share'], L3: ['turn'], L4: ['take', 'halve'], L5: ['tenth'] },
    live: function (v, it) { // the picture behind a check, a lock-in or Explore
      EX = {}; V = base(); boatAt(); if (it) { if (it.show) set(it.show(v)); boatAt(); return; }
      var b = mk(v.m, v.b); lineA(mk(1, 2)); lineB(b); set({ At: 1, Al: 1, Bt: 1, Bl: 1, bo: 0, soft: 1 }); var c = PIC.cross(V), f = PIC.fit(V, .14); set({ z: f.z, cx: f.cx, cy: Array.isArray(c) && c[1] < 1 ? Math.max(.16, f.cy) : f.cy, spot: Array.isArray(c) ? 1 : 0, same: c === 'all' ? 1 : 0, pts: 1 }); EX.html = eq(mk(1, 2)) + '<br>' + eq(b, 'B');
    } });

  /* ---------- the steps of each round ----------
     a step: { goal, coach, work, o: [[text, why wrong], ...] } or { goal, set: [[key, label, start, min, max, words, class, by]], btn, test(v) → '' or why }
     then(value): what the picture does when it is right · soft: a slip costs nothing · fix: keep the buttons in this order */
  function table(w, k) { // what has been read so far
    var a = w.A, b = w.B; return '<table id="rd"><tr><th></th><th>slope</th><th>intercept</th></tr><tr><th class="A">Blue</th><td>' + Q.sl(a) + '</td><td>' + (k > 0 ? n(a.b) : '') + '</td></tr><tr><th class="B">Green</th><td>' + Q.sl(b) + '</td><td>' + (k > 0 ? n(b.b) : '') + '</td></tr></table>';
  }
  function saw(w) { // why the answer is what it is
    var a = w.A, b = w.B, s = Q.sl(a), t = Q.sl(b); return w.kind === 'one' ? 'The slopes are ' + s + ' and ' + t + '. They are different, so the beams cross once' + (w.x == null ? '.' : ', at ' + pt(w.x, w.y) + '.') : w.kind === 'none' ? 'Both slopes are ' + s + ', but the intercepts are ' + n(a.b) + ' and ' + n(b.b) + '. The gap is always ' + n(Math.abs(a.b - b.b)) + ', so they never cross.' : 'Both slopes are ' + s + ' and both intercepts are ' + n(a.b) + '. It is one beam, so every place on it is in both lights.';
  }
  /* switch on: the beams light up, then the chart zooms out until the crossing is on it */
  function light(w, o) {
    lineA(w.A); lineB(w.B); coast(w.A.b, w.B.b); set({ At: 1, Bt: 1, Al: 1, Bl: 1, pts: 1 }); var k = Q.kind(w.A, w.B); if (k === 'all') { set({ same: 1, bo: 1, glide: 1 }); steep(); return; }
    if (k === 'none') { set({ gap: 1, gn: 0, gnGo: 12, gt: 2 }); var y = (w.A.b + w.B.b) / 2, m = Q.m(w.A), x = m > 0 ? 1.4 : m < 0 ? 1.4 : 5; set({ bo: 1, bx: x, by: m * x + y, gap: Math.abs(w.A.b - w.B.b) > 1 ? 1 : 0, bs: .6 }); steep(); return; }
    after(750, function () { var f = PIC.fit(V, .12); set({ z: f.z, cx: f.cx, cy: f.cy, spot: 1, bo: 0 }); if (o) set(o); });
  }
  function steep() { if (Math.abs(V.Am) >= 2) V.cx = .34; } // a steep beam leaves the chart quickly: make room on both sides
  function verdict(w, coach, goal) {
    var k = w.kind, a = w.A, b = w.B, D = 'The slopes are different: ' + Q.sl(a) + ' and ' + Q.sl(b) + '. ', E = 'The slopes are the same: both ' + Q.sl(a) + '. ', F = w.fB === 'std' ? 'Get y alone and Green is ' + eq(b, 'B') + '. ' : '';
    var why = { one: { none: D + 'So the gap closes, and they must cross once.', all: D + 'So they are two beams, and they cross once.' }, none: { one: E + 'So the gap never closes. They can\'t cross.', all: E + 'But they stand at ' + n(a.b) + ' and ' + n(b.b) + ', so it is not one beam.' }, all: { one: E + 'The intercepts are the same too. It is one beam.', none: E + 'But the intercepts are also the same: ' + n(a.b) + '. It is one beam.' } }[k];
    return { goal: goal || 'How many places are in both lights?', coach: coach || '', fix: 1, v: 1, o: [[NUM[k]]].concat(['one', 'none', 'all'].filter(function (q) { return q !== k; }).map(function (q) { return [NUM[q], F + why[q]]; })), order: ['one', 'none', 'all'].map(function (q) { return NUM[q]; }), then: function () { light(w); }, fail: function () { light(w); } };
  }
  function fresh(f) { var w, s, t = 0; do { w = f(); s = w.A.p + '/' + w.A.q + ',' + w.A.b + ',' + w.B.p + ',' + w.B.b; } while (s === fresh.s && t++ < 20); fresh.s = s; return w; } // never the same pair twice in a row
  function show(w) { w.clue = eq(w.A, 'A', w.fA, w.kA) + '<br>' + eq(w.B, 'B', w.fB, w.kB); }

  var MAKE = {
    call: function (w) {
      var k = w.want || pick(['one', 'none', 'all']), p;
      if (w.k === 'left') { do { p = Q.pair(k = w.want || pick(['none', 'all']), 3); } while (k === 'none' && (Q.std(p.A)[2] === Q.std(p.B)[2])); p.kA = 1; p.kB = k === 'none' ? 1 : pick([2, 3]); if (Math.abs(Q.std(p.B, p.kB)[2]) > 24) p.kB = 2; }
      else p = fresh(function () { return Q.pair(k, w.k); });
      Object.assign(w, p); show(w); coast(w.A.b, w.B.b); var end = { ok: w.k === 'left' ? (k === 'none' ? 'The left sides are the same, but one is ' + n(Q.std(w.A)[2]) + ' and the other is ' + n(Q.std(w.B)[2]) + '. Both can\'t be true.' : 'Every number is multiplied by ' + w.kB + ', so it is the same beam.') : saw(w) };
      if (w.help === 2) { var L = [{ goal: 'Look at the slopes. Are they the same?', coach: 'The slope is the number with x. It is where the beam points.', soft: 1, fix: 1, o: w.kind === 'one' ? [['Different'], ['The same', 'Blue has ' + Q.sl(w.A) + ' with x. Green has ' + Q.sl(w.B) + '.']] : [['The same'], ['Different', 'Look at the numbers with x: both are ' + Q.sl(w.A) + '.']], order: ['The same', 'Different'] }];
        if (w.kind !== 'one') L.push({ goal: 'Same direction. Do they stand at the same place?', coach: 'The intercept is the number alone. It is where the lighthouse stands.', work: table(w, 0), soft: 1, fix: 1, order: ['The same place', 'Different places'], o: w.kind === 'none' ? [['Different places'], ['The same place', 'Blue stands at ' + n(w.A.b) + '. Green stands at ' + n(w.B.b) + '.']] : [['The same place'], ['Different places', 'Both stand at ' + n(w.A.b) + '.']], then: function () { lineA(w.A); lineB(w.B); set({ At: 1, Bt: 1 }); } });
        var v = verdict(w, w.kind === 'one' ? 'The beams point in different directions. So the gap between them changes with every step.' : w.kind === 'none' ? 'They point the same way from different places. Will the gap ever close?' : 'Same place, same direction.'); v.soft = 1; v.work = table(w, w.kind === 'one' ? 0 : 1); return L.concat(v, end); }
      return [verdict(w, w.help ? (w.k === 'left' ? 'Look at the two left sides first. Is one of them just the other one, or the other one times a number?' : 'Compare the slopes first. If they are the same, compare the intercepts.') : ''), end];
    },
    mask: function (w) {
      var p = fresh(function () { return Q.pair(w.want || pick(['one', 'none', 'all']), w.k); }); if (w.help === 2) while (p.kB !== 2 || p.B.q > 1) p = Q.pair(w.want, w.k); if (w.help === 1) while (Q.std(p.B, p.kB)[1] === 1) p = Q.pair(p.kind, w.k); Object.assign(w, p); show(w); coast(w.A.b, w.B.b);
      var s = Q.std(w.B, w.kB), a = s[0], b = s[1], c = s[2], by = function (v, x) { return (Math.abs(v) === 1 ? (v < 0 ? '−' : '') : sB(n(v))) + x; }, X = M((a === 1 ? '' : a) + Q.X), right = eq(w.B, 'B'), end = { ok: (w.fA === 'std' ? 'Blue is ' + eq(w.A, 'A') + '. ' : '') + 'Green is ' + right + '. ' + saw(w) };
      function add(t) { return function () { w.clue += '<br>' + t; }; } function row(x1, k1) { return M(by(b, Q.Y) + ' = ' + by(x1, Q.X) + (k1 < 0 ? ' − ' : ' + ') + sB(Math.abs(k1))); }
      var bad = [[eq(mk(-w.B.p, w.B.b, w.B.q), 'B'), 'You took ' + X + ' from both sides, so check the sign of the x part.'], [eq(mk(-a, w.B.b), 'B'), 'Divide the x part by ' + n(b) + ' as well.'], [eq(mk(w.B.p, c, w.B.q), 'B'), 'Divide the ' + n(c) + ' by ' + n(b) + ' as well.'], [eq(mk(w.B.p, -w.B.b, w.B.q), 'B'), 'Look at the sign of the number alone: ' + n(c) + ' ÷ ' + (b < 0 ? '(' + n(b) + ')' : b) + '.']];
      if (w.help === 2) return [{ goal: 'Green is in disguise. Take ' + X + ' from both sides. What is left?', coach: 'You can\'t read a slope yet. First, get y alone.', soft: 1, o: opts(row(-a, c), [[row(a, c), 'You took it away, so on the other side it is −' + (a === 1 ? '' : a) + 'x.'], [row(-a, -c), 'The ' + n(c) + ' has not changed.']]), then: add(row(-a, c)) },
        { goal: 'Now divide every part by ' + n(b) + '. What is y?', coach: 'Every part means the x part and the number alone.', soft: 1, o: opts(right, [bad[1], bad[2], bad[0]]), then: add(right) }, verdict(w, 'Now you can compare. Slopes first.'), end];
      if (w.help === 1) return [{ goal: 'Get y alone in Green\'s equation. Which one is right?', coach: 'Take ' + X + ' from both sides. Then divide every part by ' + n(b) + '.', o: opts(right, bad), then: add(right), fail: function () { this.then(); light(w); } }, verdict(w), end];
      return [verdict(w), end];
    },
    far: function (w) {
      var p = fresh(function () { return Q.far(w.k); }); if (w.help === 2) while (p.cl !== 1 || p.A.p < 2 || p.gap === p.B.b || p.B.p < 1) p = Q.far(0); if (!w.help && w.k && Math.random() < .3) { p.B = mk(p.A.p, p.B.b); p.kind = 'none'; } Object.assign(w, p); show(w); coast(w.A.b, w.B.b); lineA(w.A); lineB(w.B); set({ At: 1, Bt: 1, bo: 1 }); V.gt = w.x > 16 ? 1 : 2;
      var g = w.gap, c = w.cl, x = w.x, a = w.A, b = w.B, fin = { gap: 1, gn: 0, gnGo: x, pts: 0 }, end = { ok: 'The gap is ' + g + '. It closes by ' + n(a.p) + ' − ' + n(b.p) + ' = ' + n(c) + ' each step. ' + M(g + ' ÷ ' + n(c) + ' = ' + n(x)) + ', so they cross ' + x + ' steps out.' }; function on() { light(w, fin); }
      if (w.kind === 'none') return [{ goal: 'How many steps out do the beams cross?', coach: '', o: opts('They never cross', [[g + ' steps', 'The gap is ' + g + ', but both slopes are ' + n(a.p) + '. So it never closes.'], [x + ' steps', 'Both slopes are ' + n(a.p) + '. The gap stays ' + g + ' for ever.'], [b.b + ' steps', 'That is where Green stands. Compare the slopes.']]), then: on, fail: on }, { ok: 'Both slopes are ' + n(a.p) + ', so the gap is always ' + g + '. The beams are parallel.' }];
      if (w.help === 2) return [{ goal: 'Look at the coast. How far apart are the lighthouses?', coach: 'Blue stands at ' + a.b + '. Green stands at ' + b.b + '.', soft: 1, o: opts(g, [[b.b, 'That is where Green stands. Count from Blue, at ' + a.b + '.'], [a.b + b.b, 'Don\'t add them. How far is it from ' + a.b + ' to ' + b.b + '?']]), then: function () { set({ gap: 1, gn: 0 }); } },
        { goal: 'The gap is ' + g + '. How much does it close each step?', coach: 'Each step, Blue goes up ' + n(a.p) + ' and Green goes up ' + n(b.p) + '. So Blue catches up a little.', soft: 1, o: opts(n(c), [[n(a.p + b.p), 'Green goes up too, so Blue gains only the difference.'], [n(a.p), 'Green also goes up ' + n(b.p) + ' each step.'], [n(c + 1), n(a.p) + ' − ' + n(b.p) + ' is ' + n(c) + '.']]), then: function () { set({ Al: 1, Bl: 1, gnGo: 2 }); } },
        { goal: 'So how many steps until the gap is 0?', coach: 'The gap is ' + g + ' at the coast. It loses ' + n(c) + ' each step.', soft: 1, o: opts(x + ' steps', [[(x - c) + ' steps', 'After ' + (x - c) + ' steps, the gap is still ' + n(c * c) + '.'], [(x + a.b) + ' steps', 'You don\'t need where Blue stands. Only the gap matters.'], ['They never cross', 'The gap loses ' + n(c) + ' every step, so it must run out.']]), then: on }, end];
      var many = Q.r2(g / Q.r2(a.p + b.p)); return [{ goal: 'How many steps out do the beams cross?', coach: w.help ? 'Find the gap at the coast. Then find how much it closes each step.' : '', o: opts(x + ' steps', [['They never cross', 'The slopes are different, so the gap closes by ' + n(c) + ' each step. It must run out.'], c !== 1 ? [g + ' steps', 'The gap is ' + g + ', but it closes by ' + n(c) + ' each step, not 1.'] : [b.b + ' steps', 'That is where Green stands. The gap is only ' + g + '.'], many % 1 === 0 && many !== x ? [many + ' steps', 'Green goes up too. Use the difference of the slopes, not the total.'] : [(x + (x > 9 ? -2 : 3)) + ' steps', 'Divide the gap by how much it closes each step: ' + g + ' ÷ ' + n(c) + '.'], c < 1 ? [n(g * c) + ' steps', 'Divide, don\'t multiply: ' + g + ' ÷ ' + n(c) + '.'] : null].filter(Boolean)), then: on, fail: on }, end];
    },
    spot: function (w) {
      var want = w.k, L, a, F = 'y'; do { a = Q.pair('one', 1).A; } while (a.q > 1 || Math.abs(a.p) < 2); w.A = a; function other(b0) { var b; do b = R(-4, 6); while (!b || b === a.b || b === b0 || Math.abs(b - a.b) < 2); return b; }
      var turn = [mk(-a.p, a.b), mk(a.p + pick([1, -1]), other())], h = function (l, k) { return want === 'all' ? eq(l, 'B', 'std', k) : eq(l, 'B', 'rev'); };
      if (want === 'none') { w.B = mk(a.p, other()); w.L = [w.B].concat(turn); L = [[h(w.B)], [h(turn[0]), 'Its slope is ' + n(turn[0].p) + '. Blue\'s is ' + n(a.p) + ', so they cross.'], [h(turn[1]), 'Its slope is ' + n(turn[1].p) + ', close to ' + n(a.p) + ' but not the same. They cross.']]; }
      else { w.B = mk(a.p, a.b); var up = mk(a.p, other()); w.L = [w.B, up, mk(-a.p, a.b)]; L = [[h(w.B, 2)], [h(up, 2), 'That is ' + eq(up, 'B') + '. It points the same way, but it stands at ' + n(up.b) + '.'], [h(mk(-a.p, a.b), 2), 'That is ' + eq(mk(-a.p, a.b), 'B') + '. It points another way.']]; }
      w.kind = want; w.clue = eq(a); lineA(a); coast(a.b, w.B.b); set({ At: 1, Al: 1 });
      return [{ goal: want === 'none' ? 'Three green beams. Which one never crosses Blue?' : 'Which of these is Blue\'s own beam, in disguise?', coach: w.help ? 'It must point the same way as Blue. Read the number with x.' : '', wide: 1, o: L, then: function () { light(w); }, fail: function () { this.why += ' The one to choose was ' + L[0][0] + '.'; light({ A: a, B: w.L[this.v] }); } }, { ok: (want === 'all' ? 'Get y alone, and it is ' + eq(a) + '. ' : '') + saw(w) }];
    },
    aim: function (w) {
      var a, x0, y0, st, m, want = w.k; do { a = Q.pair('one', 1).A; } while (a.q > 1 || a.b < -2 || a.b > 5); w.A = a; w.clue = eq(a); lineA(a); var fixed = 0;
      if (want === 'cross') { do { x0 = R(2, 4); m = R(-3, 3); st = a.b + (a.p - m) * x0; y0 = a.p * x0 + a.b; } while (m === a.p || Math.abs(st) > 8 || !st || Math.abs(y0) > 12); w.x = x0; w.y = y0; fixed = w.help ? st : null; }
      coast(a.b, want === 'cross' ? st : a.b); set({ At: 1, Al: 1 }); if (want === 'cross' && w.help) { set({ Bt: 1, Bb: st }); }
      function L(v) { return mk(v.m, fixed && want === 'cross' ? fixed : v.b); } function run(v) { w.B = L(v); w.kind = Q.kind(a, w.B); light(w); }
      function why(v) { var b = L(v), k = Q.kind(a, b), X = k === 'one' ? (b.b - a.b) / (a.p - b.p) : 0;
        if (want === 'none') return k === 'none' ? '' : k === 'all' ? 'Both numbers are the same, so it is Blue\'s own beam. Move the lighthouse.' : 'Slopes ' + n(a.p) + ' and ' + n(b.p) + ' are different, so they must cross. Point Green the same way as Blue.';
        if (want === 'all') return k === 'all' ? '' : k === 'none' ? 'Green points the right way, but it stands at ' + n(b.b) + '. Blue stands at ' + n(a.b) + '.' : 'Slopes ' + n(a.p) + ' and ' + n(b.p) + ' are different, so they cross once. One beam needs one slope.';
        if (k === 'one' && Math.abs(X - x0) < 1e-9) return ''; if (k === 'all') return 'That is Blue\'s own beam, so they share every place, not one.'; if (k === 'none') return 'Same slope as Blue, so they never cross. The gap must close.'; var g = b.b - a.b, d = a.p - b.p; return g === 0 ? 'Both stand at ' + n(a.b) + ', so they cross at the coast, not ' + x0 + ' steps out.' : 'The gap is ' + Math.abs(g) + ' and it ' + (g * d > 0 ? 'closes' : 'grows') + ' by ' + Math.abs(d) + ' each step. ' + (g * d > 0 ? 'So they cross ' + (X % 1 ? 'about ' + Math.round(X * 10) / 10 : X) + ' steps out.' : 'So they cross on the other side of the coast.'); }
      var gp = Math.abs((st || 0) - a.b), set2 = [['m', 'Slope', 0, -9, 9, n, 'B'], ['b', 'Intercept', 0, -9, 9, n, 'B']], end = { get ok() { return want === 'cross' ? 'At ' + x0 + ' steps out, both beams are at ' + n(y0) + '. ' + eq(w.B, 'B') + ' and ' + eq(a) + ' cross at ' + pt(x0, y0) + '.' : eq(w.B, 'B') + ': ' + saw(w); } };
      return [{ goal: want === 'none' ? 'Set Green so that it never crosses Blue.' : want === 'all' ? 'Set Green so that every place in Blue\'s light is in Green\'s too.' : w.help ? 'Green stands at ' + n(st) + '. Choose its slope so that they cross ' + x0 + ' steps out.' : 'Set Green so that they cross at ' + pt(x0, y0) + '.', coach: !w.help ? (want === 'cross' ? 'There is more than one way. Green must also pass through ' + pt(x0, y0) + '.' : '') : want === 'none' ? 'Which number says where the beam points? Which number says where the lighthouse stands?' : want === 'all' ? 'One beam has one direction and one starting place.' : 'The gap is ' + gp + '. To close it in ' + x0 + ' steps, it must lose ' + gp / x0 + ' each step. Blue\'s slope is ' + n(a.p) + '.', set: want === 'cross' && w.help ? [set2[0]] : set2, btn: 'Switch on', test: why, then: run, fail: run }, end];
    },
    fix: function (w) {
      var a, k = pick([2, 3]), s, box = '<b class="bx6">?</b>'; do { a = Q.pair('one', 1).A; s = Q.std(a, k); } while (a.q > 1 || Math.abs(a.p) < 2 || Math.abs(s[2]) > 24 || Math.abs(a.b) < 2 || Math.abs(a.b) === k); w.A = a; lineA(a); coast(a.b, a.b); set({ At: 1, Al: 1 });
      function co(v, x, first) { return (first ? '' : v < 0 ? ' − ' : ' + ') + sB(Math.abs(v)) + x; }
      if (w.k === 'all') { w.B = mk(a.p, a.b); w.kind = 'all'; w.clue = eq(a) + '<br>' + M(co(s[0], Q.X, 1) + co(s[1], Q.Y) + ' = ' + box); return [{ goal: 'One number is missing. Which one makes them the same beam?', coach: w.help ? 'Blue is ' + eq(a, 'A', 'std') + '. Every number in it is multiplied by ' + k + '.' : '', o: opts(n(s[2]), [[n(Q.std(a)[2]), 'That number was not multiplied by ' + k + '. The others were.'], [n(-s[2]), 'Check the sign. Put x = 0 in Blue: y is ' + n(a.b) + '. Then ' + M(n(s[1]) + 'y') + ' is ' + n(s[2]) + '.'], [n(Q.std(a)[2] + (s[2] > 0 ? k : -k)), 'Multiply by ' + k + ', don\'t add ' + k + '.']]), then: function () { w.clue = w.clue.replace(box, sB(n(s[2]))); light(w); }, fail: function () { this.then(); } }, { ok: 'Every number is multiplied by ' + k + ', so it is Blue\'s own beam. Every place on it works.' }]; }
      var c; do c = R(2, 8) * k; while (c === a.b * k); w.B = mk(a.p, c / k); w.kind = 'none'; var A0 = -a.p * k, neg = A0 < 0; w.clue = eq(a) + '<br>' + M(box + Q.X + ' + ' + sB(k) + Q.Y + ' = ' + sB(c));
      return [{ goal: 'One number is missing. Which one makes sure that they never cross?', coach: w.help ? 'Get y alone in Green. Its slope must be ' + n(a.p) + '.' : '', o: opts(n(A0), [[n(-A0), 'Take it from both sides and it changes sign. The slope would be ' + n(-a.p) + '.'], [n(-a.p), 'You also divide it by ' + k + '. The slope would be ' + n(-a.p) + ' ÷ ' + k + ' with its sign changed, not ' + n(a.p) + '.'], [n(a.p), 'That is Blue\'s slope, but Green\'s y is not alone yet.']]), then: function () { w.clue = w.clue.replace(box, sB(n(A0))); light(w); }, fail: function () { this.then(); } }, { ok: 'Get y alone, and Green is ' + eq(w.B, 'B') + '. ' + saw(w) }];
    }
  };

  var WORD = { call: 'Good call!', far: 'Found it!', aim: 'Lights on!', spot: 'Spotted!', mask: 'Unmasked!', fix: 'Fixed it!' };
  /* ---------- one round, step by step ---------- */
  var NEXT = null;
  function deal(r) { // a new round; also used by the tests
    var w = { type: r[0], k: r[1], help: r[2] == null ? 0 : r[2], want: r[3] }; V = base(); snap = 1; T.sad = 0; if (G) G.w = w; w.steps = MAKE[w.type](w); w.end = w.steps[w.steps.length - 1]; return w;
  }
  var snap = 1;
  function start(L) { G = { L: L, n: 0, hearts: 3, miss: 0, score: 0, combo: 0, p1: 0, p2: 0, f1: 0, f2: 0 }; $('menu').innerHTML = ''; $('card').hidden = $('stat').hidden = false; next(); }
  function next() {
    var L = G.L, r, k = G.n; EX = null; G.rn = (G.rn || 0) + 1;
    if (L.duel) r = ['call', Math.min(2, k >> 1), 0]; else if (L.free === 'call') r = [k > 2 ? 'mask' : 'call', k > 6 ? 3 : k > 2 ? 2 : 1, 0]; else if (L.free === 'far') r = ['far', k > 3 ? 2 : k > 1 ? 1 : 0, 0]; else if (L.free) r = ['aim', ['none', 'cross', 'all', 'cross'][k % 4], k < 2 ? 1 : 0]; else r = L.r[k];
    deal(r); G.slip = 0; G.tm = G.t = calm || !L.t || L.duel ? 0 : L.free ? Math.max(30, L.t - k * 2) : L.t; step(G.w.steps[0]);
  }
  function step(s) {
    var w = G.w; G.s = s; G.phase = 'play'; G.vals = {}; hud(); $('goal').innerHTML = s.goal; $('clue').innerHTML = w.clue; $('work').innerHTML = s.work || ''; $('coach').innerHTML = s.coach || ''; $('fb').innerHTML = ''; $('fb').className = 'wf'; var a = $('act'); a.innerHTML = '';
    if (G.L.duel) { duelCard(); return; }
    if (s.o) { var L = s.o.map(function (q, i) { return [q[0], i]; }); if (s.fix) L.sort(function (x, y) { return s.order.indexOf(x[0]) - s.order.indexOf(y[0]); }); else for (var i = L.length - 1; i > 0; i--) { var j = R(0, i), t = L[i]; L[i] = L[j]; L[j] = t; } L.forEach(function (q) { var b = document.createElement('button'); b.innerHTML = q[0]; if (s.wide) b.className = 'q'; b.dataset.i = q[1]; b.onclick = function () { answer(q[1], b); }; a.appendChild(b); }); }
    if (s.set) { s.set.forEach(function (z) { G.vals[z[0]] = z[2]; }); a.innerHTML = '<div class="stps">' + s.set.map(function (z) { return '<div class="st2"><span class="' + (z[6] || '') + '">' + z[1] + '</span><button data-k="' + z[0] + '" data-v="-1" aria-label="' + z[1] + ', less">−</button><b aria-live="polite">' + z[5](z[2]) + '</b><button data-k="' + z[0] + '" data-v="1" aria-label="' + z[1] + ', more">+</button></div>'; }).join('') + '</div><button class="hi" data-go>' + s.btn + '</button>';
      a.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { var z = s.set.filter(function (q) { return q[0] === b.dataset.k; })[0], v = G.vals[z[0]] + +b.dataset.v; if (v < z[3] || v > z[4] || G.phase !== 'play') return; G.vals[z[0]] = v; b.parentNode.querySelector('b').textContent = z[5](v); A.tone(400 + v * 22, .05, { v: .035 }); }; }); a.querySelector('[data-go]').onclick = function () { answer(G.vals); }; }
    var f = a.querySelector('button'); if (f && innerWidth > 899) f.focus({ preventScroll: true });
  }
  function answer(v, b) {
    var s = G.s; if (G.phase !== 'play') return; s.v = v;
    if (s.o) { if (!v) { b.className += ' ok'; pass(s); } else { b.className += ' no'; s.why = s.o[v][1]; if (s.soft) { b.disabled = true; A.bad(); note(s.why, ''); } else fail(s); } return; }
    var why = s.test(v); if (!why) pass(s, v); else { s.why = why; fail(s, v); }
  }
  function note(h, c) { $('fb').className = 'wf ' + (c || ''); $('fb').innerHTML = '<p>' + h + '</p>'; }
  function pass(s, v) {
    G.phase = 'move'; if (s.then) s.then(v); A.tone(660, .12); var w = G.w, nx = w.steps[w.steps.indexOf(s) + 1]; $('clue').innerHTML = w.clue;
    if (nx && nx !== w.end) { after(850, function () { step(nx); }); return; } after(w.type === 'far' || w.kind === 'one' ? 1500 : 800, function () { finish(true, w.end.ok); });
  }
  function after(ms, f) { var g = G, k = g ? g.rn : 0; setTimeout(function () { if (G && G === g && G.rn === k) f(); }, ms); }
  function fail(s, v) { G.phase = 'move'; if (s.fail) s.fail(v); $('clue').innerHTML = G.w.clue; finish(false, s.why); }
  function finish(ok, h) {
    G.phase = 'show'; G.ok = ok; $('act').innerHTML = ''; $('coach').innerHTML = ''; $('work').innerHTML = ''; if (ok) { T.joy = performance.now(); A.good({ streak: G.combo + 1, word: WORD[G.w.type] }); } else { T.sad = performance.now() + 700; A.bad(); }
    if (ok) { G.combo++; G.score += 10 + 5 * Math.min(6, G.combo - 1) + (G.tm ? Math.ceil(G.t / 10) : 0); } else { G.miss++; G.hearts--; G.combo = 0; } $('goal').innerHTML = ok ? 'That\'s right.' : 'Not this time.'; note(h, ok ? 'ok' : ''); hud();
    var b = document.createElement('button'); b.className = 'hi'; b.textContent = G.hearts <= 0 ? 'See result' : ok || G.L.free ? 'Next' : 'Try one like it'; b.id = 'nx'; b.onclick = go; $('fb').appendChild(b); b.focus({ preventScroll: true });
    function go() { if (!G) return; T.sad = 0; if (G.hearts <= 0) { over(false); return; } if (ok || G.L.free) G.n++; if (!G.L.free && G.n >= G.L.r.length) { over(true); return; } next(); } NEXT = go;
  }
  /* ---------- two players ---------- */
  var DK = ['one', 'none', 'all'], DN = ['One', 'None', 'Infinitely many'];
  function duelCard() { $('coach').innerHTML = 'How many places? Use your own row. Keys: A, S, D for player 1. J, K, L for player 2. First to 5.'; $('act').innerHTML = '<div class="dq">' + [1, 2].map(function (p) { return '<div><b>Player ' + p + '</b>' + DN.map(function (t, i) { return '<button data-p="' + p + '" data-i="' + i + '">' + t + '</button>'; }).join('') + '</div>'; }).join('') + '</div>'; $('act').querySelectorAll('button').forEach(function (b) { b.onclick = function () { buzz(+b.dataset.p, +b.dataset.i); }; }); }
  function buzz(p, i) {
    if (!G || !G.L.duel || G.phase !== 'play' || performance.now() < G['f' + p]) return; var w = G.w;
    if (DK[i] !== w.kind) { G['f' + p] = performance.now() + 4000; A.bad(); note('Player ' + p + ' waits 4 seconds. Compare the slopes, then the intercepts.', ''); return; }
    G['p' + p]++; G.phase = 'show'; light(w); A.good({ streak: 0 }); $('act').innerHTML = ''; $('coach').innerHTML = ''; $('goal').innerHTML = 'Point to player ' + p + '.'; note(w.end.ok, 'ok'); hud(); var b = document.createElement('button'); b.className = 'hi'; b.id = 'nx'; b.textContent = 'Next'; b.onclick = function () { G.f1 = G.f2 = 0; G.n++; if (Math.max(G.p1, G.p2) >= 5) over(true); else next(); }; $('fb').appendChild(b); b.focus({ preventScroll: true });
  }
  function hud() { $('hearts').innerHTML = G.L.duel ? '' : [0, 1, 2].map(function (i) { return A.heart(i < G.hearts); }).join(''); $('hearts').setAttribute('aria-label', G.hearts + ' hearts left'); $('score').textContent = G.L.duel ? G.p1 + ' : ' + G.p2 : (G.L.free ? '' : (G.n + 1) + ' / ' + G.L.r.length + ' · ') + G.score + ' pts' + (G.combo > 1 ? ' · ×' + G.combo : ''); $('wave').hidden = !G.tm; }

  /* ---------- menus ---------- */
  function off() { $('card').hidden = $('stat').hidden = $('wave').hidden = true; $('tip').textContent = ''; }
  function panel(h, L) { $('menu').innerHTML = '<div class="end">' + h + '</div>'; idle(); $('menu').querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { var a = b.dataset.a; a === 'menu' ? menu() : launch(a === 'again' ? L : a === 'free' ? FREE.call : LV[LV.indexOf(L) + 1]); }; }); $('menu').querySelector('.hi').focus(); }
  function over(win) {
    if (win) A.party(60);
    var L = G.L, g = G, i = LV.indexOf(L); G = null; off();
    if (L.duel) { panel('<h2>Player ' + (g.p1 > g.p2 ? 1 : 2) + ' wins</h2><p>' + g.p1 + ' to ' + g.p2 + '</p><div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>', L); return; }
    if (L.free) { var k = 'u4.l6.best.' + L.free, best = A.get(k, 0), nb = g.score > best; if (nb) A.set(k, g.score); panel('<h2>' + (nb ? 'New best!' : 'Out of hearts') + '</h2><p>' + g.score + ' points from ' + (g.n + 1) + ' rounds. Best: ' + Math.max(best, g.score) + '.</p><div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>', L); return; }
    if (!win) { panel('<h2>Out of hearts</h2><p>Look at the slopes first. If they are different, the beams cross. If they are the same, look at the intercepts.</p><div class="bt"><button class="hi" data-a="again">Try again</button><button data-a="menu">Menu</button></div>', L); return; }
    var st = !g.miss ? 3 : g.miss === 1 ? 2 : 1; W.lockIn(LOCK[L.id], L.id, function () { EX = null; A.win(L.id, st); A.party(80); panel('<div class="st">' + A.stars(st) + '</div><h2>' + L.name + ' complete</h2><p>One more line is in your Notebook.</p><div class="bt">' + (LV[i + 1] ? '<button class="hi" data-a="next">Next: ' + LV[i + 1].name + '</button>' : '<button class="hi" data-a="free">Endless calls</button>') + '<button data-a="again">Again</button><button data-a="menu">Menu</button></div>', L); idle(1); });
  }
  function launch(L) { $('menu').innerHTML = ''; EX = {}; T.sad = 0; if (L.free || L.duel) { start(L); return; } W.before(L.id, function (tips) { start(L); $('tip').textContent = tips.join(' '); }); }
  function explore() {
    $('menu').innerHTML = ''; snap = 1; W.explore({ title: 'Explore', say: 'Change Green. Can you do all three?', set: [['m', 'Slope', -1, -3, 3, 'B'], ['b', 'Intercept', 6, -4, 8, 'B']],
      finds: [['Make them never cross', function (v) { return v.m === 1 && v.b !== 2; }], ['Make them one beam', function (v) { return v.m === 1 && v.b === 2; }], ['Make them cross behind the coast', function (v) { return v.m !== 1 && (v.b - 2) / (1 - v.m) < 0; }]],
      sum: 'The slope turns the beam. The intercept slides it. They miss each other only when the slopes are the same.' }, function (play) { EX = null; play ? launch(LV[0]) : menu(); });
  }
  function idle(show) { EX = null; V = base(); snap = 1; T.sad = 0; set({ At: 1, Bt: 1, Al: 1, Bl: 1, Am: .35, Ab: 1.6, Bb: 5.4, Bm: -.3, spot: 1, bo: 0, ax: 0, nm: 0, idle: 1, show: show ? 1 : 0 }); if (show) T.joy = performance.now(); }
  function best(k) { var b = A.get('u4.l6.best.' + k, 0); return b ? ' · best ' + b : ''; }
  function menu() {
    G = null; W.close(); off(); idle();
    $('menu').innerHTML = '<div class="mn"><h1>Lighthouse</h1><p>The boat is safe where both lights fall. Is there one such place, none, or infinitely many? Read the numbers. Then switch on.</p><div class="lv">' + LV.map(function (l, i) { var st = P.stars[l.id] || 0, open = !i || P.done[LV[i - 1].id] || P.done[l.id]; return '<button data-l="' + i + '"' + (open ? '' : ' disabled') + '><b>' + (i + 1) + '. ' + l.name + '</b><small>' + l.d + '</small><span class="st" aria-label="' + st + ' stars">' + A.stars(st) + '</span></button>'; }).join('') + '</div><div class="fr"><button id="exb"' + (W.explored() ? '' : ' class="nw"') + '>Explore the beams (1 minute)</button><button id="nbb">Notebook</button><b>Keep playing:</b>' + ['call', 'far', 'aim'].map(function (k) { return '<button class="hi" data-f="' + k + '">' + FREE[k].name + best(k) + '</button>'; }).join('') + '<button data-f="duel">First to call it, 2 players</button><label><input type="checkbox" id="calm"' + (calm ? ' checked' : '') + '> Calm (no timer)</label></div>' + A.shelf('Your captain') + '<p style="margin:14px 0 0;font-size:16px"><a href="index.html">Lesson 6</a></p></div>';
    $('menu').querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { launch(LV[+b.dataset.l]); }; }); $('menu').querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { launch(FREE[b.dataset.f] || DUEL); }; });
    A.shelfOn($('menu'), T); $('exb').onclick = explore; $('nbb').onclick = function () { $('menu').innerHTML = ''; W.notebook(LV.map(function (l) { return [l.id, l.name]; }), menu); }; $('calm').onchange = function () { calm = this.checked; A.set('u4.calm', calm); };
  }
  document.addEventListener('keydown', function (e) { if (!G || e.ctrlKey || e.metaKey || e.repeat) return; var k = e.key.toLowerCase(), i = 'asdjkl'.indexOf(k); if (G.L.duel) { if (i >= 0 && k.length === 1) buzz(i < 3 ? 1 : 2, i % 3); return; } if (G.phase === 'play' && G.s.o && /^[1-4]$/.test(k)) { var b = $('act').children[+k - 1]; if (b && !b.disabled) b.click(); } });
  $('quit').onclick = menu; $('snd').setAttribute('aria-pressed', A.sound); $('snd').onclick = function () { A.setSound(!A.sound); this.setAttribute('aria-pressed', A.sound); };

  /* ---------- drawing ---------- */
  var Z = base(), CAM = { az: 0, el: 60, d: 25, sx: 0, sy: 0 }, EASE = /^(Al|Bl|At|Bt|spot|same|gap|bo|ax|nm)$/, VIEW = /^(z|cx|cy|bx|by)$/;
  function frame(now) {
    requestAnimationFrame(frame); var t = now / 1000, dt = Math.min(.05, t - last), k, f = 1 - Math.exp(-dt * 7), slow = 1 - Math.exp(-dt * 3), asp = innerWidth / innerHeight, side = innerWidth >= 900 && innerHeight > 560; last = t;
    if (G && G.phase === 'play' && G.tm && !document.hidden) { G.t -= dt; if (G.t <= 0) { G.s.why = 'Out of time. ' + (G.w.B ? G.w.end.ok : 'Keep Blue\'s slope in mind: ' + Q.sl(G.w.A) + '.'); G.phase = 'move'; if (G.w.B) light(G.w); finish(false, G.s.why); } } if (G) { $('wave').firstElementChild.style.transform = 'scaleX(' + (G.tm ? Math.max(0, G.t / G.tm) : 1) + ')'; $('wave').className = G.tm && G.t < 10 ? 'hot' : ''; }
    if (V.gnGo) V.gn = Math.min(V.gnGo, V.gn + dt * Math.max(3, V.gnGo / 2.4)); if (V.idle) V.Bm = V.show ? Math.tan(((t * 1.6) % 3.14159) - 1.5708) : Math.tan(-.5 + Math.sin(t * .35) * .75);
    if (V.glide) { var u = Math.pow(10, V.z), hi = PIC.ray(V.Am, V.Ab, 1)[1][0] * u + PIC.x0, a0 = Math.sin(t * .9) * .5 + .5; V.bx = (hi - .8 * u) * (.2 + .75 * a0); V.by = V.Am * V.bx + V.Ab; }
    if (V.pts == null) V.pts = 0;
    for (k in V) if (typeof V[k] === 'number') { var g = EASE.test(k) ? f : VIEW.test(k) || V.soft && /^(Am|Ab|Bm|Bb)$/.test(k) ? (V.glide && k[0] === 'b' ? f : slow) : 1; Z[k] = snap || Z[k] == null || Math.abs(V[k] - Z[k]) < (V.soft ? .03 : .002) ? V[k] : Z[k] + (V[k] - Z[k]) * g; } snap = 0;
    Z.bs = V.bs || (side ? .85 : 1.15); if (!V.gap) Z.gn = V.gn; if (V.soft && V.same && Math.abs(Z.Bb - Z.Ab) + Math.abs(Z.Bm - Z.Am) > .02) Z.same = 0;
    var c = { az: V.idle ? -20 + Math.sin(t * .25) * 8 : 0, el: V.idle ? 34 : side ? 72 : 89.9, d: V.idle ? 23 : side ? 23 : 25.5 / Math.min(1, asp), sx: V.idle ? 0 : side ? .185 : .012, sy: V.idle ? (asp < 1 ? .1 : .16) : side ? .0 : .235 }, g2 = 1 - Math.exp(-dt * 3.5); if (V.idle && asp < 1) c.d = 46;
    for (k in c) CAM[k] += (c[k] - CAM[k]) * g2; S.az = CAM.az; S.el = CAM.el; S.dist = CAM.d; S.sx = CAM.sx; S.sy = CAM.sy; S.tx = 5; S.ty = 3.75; S.th = 0;
    Z.t = t; Z.lum = 1; T.now = now; if (G && G.phase === 'play' && Z.bo > .5 && !V.idle) { var bq = PIC.at(Z.bx, Z.by); T.label('ask', '?', bq[0] + .1, bq[1] + (side ? 1.25 : 1.5), .1, Z.bo, 'fl'); } if (!side) Z.nm = 0; Z.sl = V.idle ? 0 : undefined; PIC.draw(Z);
    if (EX && EX.html) { if (!$('exq')) { var h = document.createElement('p'); h.id = 'exq'; h.className = 'wq'; var q = document.querySelector('#warm .ex1 .stps'); if (q) q.parentNode.insertBefore(h, q); } if ($('exq') && $('exq').innerHTML !== EX.html) $('exq').innerHTML = EX.html; }
    T.render(t);
  }
  function fit() { T.size(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); } addEventListener('resize', fit); fit();
  window.U4G = { SK: SK, W: W, LOCK: LOCK, get G() { return G; }, get V() { return V; }, deal: deal, LV: LV };
  menu(); requestAnimationFrame(frame);
})();
