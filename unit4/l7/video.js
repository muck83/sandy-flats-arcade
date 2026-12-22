/* The Lesson 7 video: a scale made of blocks. Swap a block for something exactly as tall and it still balances.
   Player: lib/player.js. Picture: picture.js. The picture walks through the states in SS: v.s = 3.5 is half-way from 3 to 4. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var T = new Tide($('cv'), { nx: 2, ny: 2, layer: $('layer'), keep: true, alpha: true }), P = Swap(T), X = Swap.X, Y = Swap.Y, N = Swap.N, guess = null;
  function x(q) { return '<i class="x">' + (q || 'x') + '</i>'; } function y(q) { return '<i class="y">' + (q || 'y') + '</i>'; } function A(q) { return '<span class="A">' + q + '</span>'; } function B(q) { return '<span class="B">' + q + '</span>'; }
  function E(h, z) { return '<div class="eq" style="font-size:' + (z || 56) + 'px"><span class="m">' + h + '</span></div>'; }
  var OK = '<span class="tick">✓</span>', NO = '<span class="cross">✗</span>', COL = 'left:64px;width:440px;';
  function a1(n, f, o) { return N(n, Object.assign({ id: 'k', c: 'A', from: f || 0 }, o)); } function t(n, f) { return N(n, { id: 't', from: f || 0 }); }
  var p = { p: 'p' }, q = { p: 'q' }, e1 = '2' + x() + ' + ' + y() + ' = ' + B(15), c1 = y() + ' = ' + x() + ' + ' + A(3), c2 = y() + ' = ' + x() + ' + ' + A(1), e2 = x() + ' + 2' + y() + ' = ' + B(11), c3 = y() + ' = 2' + x() + ' + ' + A(1), e3 = x() + ' + ' + y() + ' = ' + B(16);
  var clue = [[Y('cy')], [X('cx'), a1(3)]], two = [X('x1'), X('x2')];
  var D1 = [[Y('ey')], [X('ex'), N(1, { id: 'e', c: 'A' })]], swap2 = [X('a'), X('b1', { p: 'p', src: 'ex', w: [.25, .75] }), N(1, { id: 'f', c: 'A', p: 'p', src: 'e', w: [.25, .75] }), X('b2', { p: 'q', src: 'ex', w: [.5, 1] }), N(1, { id: 'g', c: 'A', p: 'q', src: 'e', w: [.5, 1] })];
  var D2 = [[Y('hy')], [X('h1'), X('h2'), N(1, { id: 'h', c: 'A' })]];
  function low(e, ce, d) { return { m: [[X('x1')], [t(4)]], c: [[Y('cy', d > 1 ? { lab: '7' } : {})], [X('cx', d ? { lab: '4' } : {}), a1(3)]], e: e, ce: ce }; }
  var got = { p: 'p', w: [.05, 1] }, e1s = '2' + x() + ' + (' + x() + ' + ' + A(3) + ') = ' + B(15), hole = '2' + x() + ' + ? = ' + B(15);
  // the clue scale is never used up: what goes into the big scale is always a copy
  var SS = [
    { m: [two.concat(Y('y1')), [t(15)]], c: clue, e: e1, ce: c1 },                                                                                      // 0
    { m: [two, [t(15)]], c: clue, f: [{ X: -1.95, h: 11.2, L: [Y('y1')] }], e: hole, ce: c1 },                                                            // 1 y is lifted out
    { m: [two, [t(15)]], c: clue, f: [{ X: -1.95, h: 10.7, L: [X('px', { p: 'p', src: 'cx', w: [.35, 1] }), N(3, { id: 'pk', c: 'A', p: 'p', src: 'k', w: [.35, 1] })] }], e: hole, ce: c1 },   // 2 a copy of x + 3 waits above
    { m: [two.concat(X('px', p), N(3, { id: 'pk', c: 'A', p: 'p' })), [t(15)]], c: clue, e: e1s, ce: c1 },                                                // 3 in it goes
    { m: [two.concat(X('px', p), N(2, { id: 'pk', c: 'A', p: 'p' })), [t(15)]], c: clue, e: '2' + x() + ' + (' + x() + ' + ' + A(2) + ')', ce: c1 },      // 4 only close
    { m: [two.concat(X('px', p), N(3, { id: 'pk', c: 'A', p: 'p' })), [t(15)]], c: clue, e: e1s, ce: c1 },                                                // 5
    { m: [two.concat(X('px'), N(3, { id: 'pk', c: 'A' })), [t(15)]], c: clue, e: '3' + x() + ' + ' + A(3) + ' = ' + B(15), ce: c1 },                      // 6
    { m: [two.concat(X('px')), [t(12)]], c: clue, e: '3' + x() + ' = ' + B(12), ce: c1 },                                                                // 7 take 3 from both
    { m: [two.concat(X('px')), [t(4), t(4, 4), t(4, 8)]], c: clue, e: '3' + x() + ' = ' + B(12), ce: c1 },                                                // 8 share
    low(x() + ' = ' + B(4), c1), low(x() + ' = ' + B(4), y() + ' = 4 + ' + A(3), 1), low(x() + ' = ' + B(4), y() + ' = 7', 2),                              // 9, 10, 11 back to the clue
    { m: [[X('x1', { lab: '4' }), X('x2', { lab: '4' }), Y('y1', { lab: '7' })], [t(15)]], c: [[Y('cy', { lab: '7' })], [X('cx', { lab: '4' }), a1(3)]], e: '2(4) + 7 = ' + B(15), ce: '7 = 4 + ' + A(3) }, // 12
    { m: [[X('a'), Y('u1'), Y('u2')], [t(11)]], c: D1, e: e2, ce: c2 },                                                                                  // 13 two pink blocks
    { m: [swap2, [t(11)]], c: D1, e: x() + ' + 2(' + x() + ' + ' + A(1) + ') = ' + B(11), ce: c2 },                                                      // 14 two swaps
    { m: [[X('a'), X('b1'), X('b2'), N(1, { id: 'f', c: 'A' })], [t(11)]], c: D1, e: x() + ' + 2' + x() + ' + ' + A(1), ce: c2 },                          // 15 Gus: no brackets, and a 1 is missing
    { m: [[X('a'), X('b1', p), N(1, { id: 'f', c: 'A', p: 'p' }), X('b2', q), N(1, { id: 'g', c: 'A', p: 'q' })], [t(11)]], c: D1, e: x() + ' + 2(' + x() + ' + ' + A(1) + ') = ' + B(11), ce: c2 }, // 16 the brackets
    { m: [[X('a'), X('b1'), X('b2'), N(1, { id: 'f', c: 'A' }), N(1, { id: 'g', c: 'A' })], [t(11)]], c: D1, e: '3' + x() + ' + ' + A(2) + ' = ' + B(11), ce: c2 }, // 17
    { m: [[X('a'), X('b1'), X('b2')], [t(3), t(3, 3), t(3, 6)]], c: D1, e: '3' + x() + ' = ' + B(9), ce: c2 },                                             // 18
    { m: [[X('a', { lab: '3' }), Y('u1', { lab: '4' }), Y('u2', { lab: '4' })], [t(11)]], c: [[Y('ey', { lab: '4' })], [X('ex', { lab: '3' }), N(1, { id: 'e', c: 'A' })]], e: '3 + 2(4) = ' + B(11), ce: '4 = 3 + ' + A(1) }, // 19
    { m: [[X('a'), Y('u1')], [t(16)]], c: D2, e: e3, ce: c3 },                                                                                            // 20 your turn
    { m: [[X('a'), X('b1', { p: 'p', src: 'h1', w: [.3, 1] }), X('b2', { p: 'p', src: 'h2', w: [.3, 1] }), N(1, { id: 'f', c: 'A', p: 'p', src: 'h', w: [.3, 1] })], [t(16)]], c: D2, e: x() + ' + (2' + x() + ' + ' + A(1) + ') = ' + B(16), ce: c3 }, // 21
    { m: [[X('a'), X('b1'), X('b2')], [t(5), t(5, 5), t(5, 10)]], c: D2, e: '3' + x() + ' = ' + B(15), ce: c3 },                                           // 22
    { m: [[X('a', { lab: '5' }), Y('u1', { lab: '11' })], [t(16)]], c: [[Y('hy', { lab: '11' })], [X('h1', { lab: '5' }), X('h2', { lab: '5' }), N(1, { id: 'h', c: 'A' })]], e: '5 + 11 = ' + B(16), ce: '11 = 2(5) + ' + A(1) }, // 23
    { m: [two.concat(Y('y1')), [t(15)]], c: clue, e: e1, ce: c1 },                                                                                      // 24 once more
    { m: [two.concat(X('px', Object.assign({ src: 'cx' }, got)), N(3, Object.assign({ id: 'pk', c: 'A', src: 'k' }, got))), [t(15)]], c: clue, e: e1s, ce: c1 } // 25
  ];
  var C1 = Object.assign({ sx: .19 }, Swap.CAM.one), C2 = Object.assign({ sx: .195 }, Swap.CAM.two), CG = Object.assign({ sx: .2 }, Swap.CAM.graph);
  U4Player({
    id: 'u4-07', T: T,
    V: { hill: 0, water: 0, dots: 0, floor: 0, az: -4, el: 8, dist: 24.5, tx: 0, ty: 0, th: 4.55, sx: .19, sy: 0, scrim: 0, s: 0, x: 4, H: 15, yy: 0, op: 1, cop: 0, lev: 0, hold: 0, gap: 0, cap: 0, gr: 0, gx: 0, gop: 0, gpt: 0, gex: 0, seam: 0 },
    moves: function (K) {
      // Two unknowns
      K('open1', 0, 7, { az: 4 }); K('open2', '68%', .5, { cap: 1 });
      K('open3', 0, 1.2, { x: 4.6 }); K('open3', '18%', 2.6, { x: 2 }); K('open3', '60%', 3, { x: 6 }); K('open3', '40%', .5, { lev: 1 }); K('open4', '4%', 1.6, { x: 4 }); K('open4', '40%', .5, { lev: 0 });
      // A clue
      K('clue1', 0, 1.6, C2); K('clue1', '12%', 1, { cop: 1 }); K('clue2', 0, .1, { cap: 1 });
      // The swap
      K('swap1', 0, 2.2, { s: 1 }); K('swap1', 0, 1.8, { dist: 30, th: 5.5 }); K('swap3', .8, 1.6, { dist: 26.5, th: 4.55 }); K('swap2', 0, 2.8, { s: 2 }); K('swap3', 0, 1.3, { s: 3 }); K('swap3', 1.4, .6, { lev: 1 }); K('swap4', '92%', .5, { lev: 0 });
      K('near1', '40%', .3, { hold: 1 }); K('near1', '58%', 1.6, { s: 4 }); K('near2', '42%', .5, { gap: 1 }); K('near2', '86%', .8, { hold: 0 }); K('near3', 'end', .9, { s: 5 }); K('near3', 'end', .5, { gap: 0 });
      // One letter left
      K('one2', '8%', .8, { s: 6 }); K('one3', 0, .8, { seam: 1 }); K('one3', '4%', 1.8, { s: 7 }); K('one4', '4%', 1, { s: 8 }); K('one4', '64%', 1.4, { s: 9 });
      K('one7', '30%', .7, { s: 10 }); K('one7', '70%', .7, { s: 11 }); K('one8', '40%', 1.8, { s: 12 }); K('one8', '74%', .6, { lev: 1 }); K('one8', 'end+.6', .5, { lev: 0 });
      // Two pink blocks
      K('two1', 0, .4, { op: 0, cap: 0 }); K('two1', .45, .01, { s: 13, x: 3, H: 11.6, seam: 0 }); K('two6', '50%', .6, { seam: 1 }); K('two1', .5, .6, { op: 1, cap: 1 });
      K('two3', 0, 3.4, { s: 14 }); K('two4', 0, .2, { hold: 1 }); K('two4', '14%', 1.2, { s: 15 }); K('two5', 0, .5, { gap: 1 }); K('two5', '47%', .8, { hold: 0 }); K('two5', '66%', 1.2, { s: 16 }); K('two5', '66%', .5, { gap: 0 });
      K('two6', '6%', 1.4, { s: 17 }); K('two6', '62%', 1.6, { s: 18 }); K('two7', '4%', 1.6, { s: 19 }); K('two7', '66%', .5, { lev: 1 });
      // Better than a graph
      K('gr1', 0, .5, { op: 0, lev: 0, cop: 0 }); K('gr1', .5, .01, Object.assign({}, CG)); K('gr1', .55, .8, { gr: 1 }); K('gr1', '56%', .6, { gpt: 1 });
      K('gr3', 0, .5, { gpt: 0 }); K('gr3', '6%', .6, { gop: 1 }); K('gr3b', '4%', 1.7, { gx: 1 }); K('gr3b', '48%', 1.5, { gx: 5 / 3 }); K('gr6', '4%', .6, { gex: 1 }); K('gr6', '4%', .6, { gop: .35 });
      // Your turn
      K('try0', 0, .5, { gr: 0, gex: 0, gop: 0 }); K('try0', .5, .01, Object.assign({ s: 20, x: 5, H: 16.5, yy: 1, seam: 0 }, C2)); K('try0', .55, .7, { op: 1, cop: 1 });
      K('try2', 0, 2.4, { s: 21 }); K('try2', '58%', .6, { seam: 1 }); K('try2', '72%', 1.4, { s: 22 }); K('try3', '6%', 1.6, { s: 23 }); K('try3', '70%', .5, { lev: 1 });
      K('end1', 0, .4, { op: 0, lev: 0 }); K('end1', .42, .01, { s: 24, x: 4, H: 15, yy: 0, seam: 0 }); K('end1', .45, .5, { op: 1 }); K('end1', '30%', 2.8, { s: 25 }); K('end1', 'end', .5, { lev: 1 });
    },
    words: function (O, at) {
      var S1 = E(e1), S0 = E(c1), CO = COL + 'top:52px', CO2 = COL + 'top:124px';
      function row(l, r) { return '<table class="mvt"><tr><td>' + l + '</td><td>' + r + '</td></tr></table>'; }
      // Two unknowns
      O('<p class="hd">The scale balances:<br>both sides are equal</p>', COL + 'top:120px', 'open1', '10%', 'open2', '20%');
      O(E(e1, 64), CO, 'open2', '64%', 'clue1', 0); O('<p class="hd">' + x() + ': the height of a gold block</p><p class="hd" style="margin-top:8px">' + y() + ': the height of a pink block</p>', COL + 'top:180px', 'open2', .2, 'open2q', 0); O('<p class="hd">How tall is a gold block?</p>', COL + 'top:180px', 'open2q', .1, 'open3', 0);
      O('<p class="hd">We can\'t tell</p><p id="wob" style="margin-top:14px"></p>', COL + 'top:180px', 'open3', .1, 'open4', 0, function (e, tm) { var a = Math.round(xNow * 10) / 10; e.style.transform = ''; $('wob').innerHTML = x() + ' = ' + a.toFixed(1) + ' &nbsp; ' + y() + ' = ' + (15 - 2 * a).toFixed(1) + '<br>Always 15 in total.'; });
      O('<p class="hd">Two unknowns. How could you get rid of one?</p>', COL + 'top:180px', 'open4', .1, 'clue1', 0);
      // A clue
      O(S0, CO, 'clue1', '40%', 'two1', 0); O(S1, CO2, 'clue1', '40%', 'two1', 0);
      O('<p class="hd">One pink block is exactly as tall as ' + x() + ' + 3</p>', COL + 'top:236px', 'clue2', '10%', 'clue3', 0);
      O('<p class="hd">What could you lift out? What could you put in?</p>', COL + 'top:236px', 'clue3', .1, 'swap1', 0);
      // The swap
      O('<p class="hd">Lift out ' + y() + '</p>', COL + 'top:236px', 'swap1', .1, 'swap3', 0); O('<p class="hd">Drop in ' + x() + ' + 3</p><p style="margin-top:14px"><b>Will it balance again?</b></p>', COL + 'top:296px', 'swap2', '20%', 'swap3', 0);
      O('<p class="hd">Same height,<br>so nothing changed</p>', COL + 'top:236px', 'swap3', .4, 'swap4', '40%'); O(E('2' + x() + ' + (' + x() + ' + ' + A(3) + ') = ' + B(15), 46), COL + 'top:360px', 'swap3', '40%', 'near1', 0);
      O('<p class="hd">Equal things can stand in each other\'s place</p>', COL + 'top:236px', 'swap4', '32%', 'near1', 0); O('<p>This is <b>substitution</b>.</p>', COL + 'top:450px', 'swap4', '80%', 'near1', 0);
      O('<p class="hd">Only close: ' + x() + ' + 2</p>', COL + 'top:236px', 'near1', '30%', 'one1', 0); O('<p><b>1 too short</b>, so it tips.</p>', COL + 'top:300px', 'near2', '56%', 'one1', 0); O('<p>Close is not equal.</p>', COL + 'top:342px', 'near3', .1, 'one1', 0);
      // One letter left
      O('<p class="hd">Which letters are left?</p>', COL + 'top:236px', 'one1', .1, 'one2', 0);
      O(row('Swap', '2' + x() + ' + (' + x() + ' + ' + A(3) + ') = ' + B(15)), COL + 'top:222px', 'one2', 0, 'two1', 0); O(row('Count', '3' + x() + ' + ' + A(3) + ' = ' + B(15)), COL + 'top:270px', 'one2', '34%', 'two1', 0);
      O(row('− 3', '3' + x() + ' = 12'), COL + 'top:318px', 'one3', '40%', 'two1', 0); O(row('÷ 3', x() + ' = 4'), COL + 'top:366px', 'one4', '66%', 'two1', 0);
      O('<p class="hd">Are we finished?</p>', COL + 'top:450px', 'one5', .1, 'one6', 0); O('<p class="hd">We still need ' + y() + '</p>', COL + 'top:450px', 'one6', '30%', 'one7', '20%');
      O(row('Go back', y() + ' = 4 + ' + A(3)), COL + 'top:414px', 'one7', '36%', 'two1', 0); O(row('', y() + ' = 7'), COL + 'top:462px', 'one7', '74%', 'two1', 0);
      O(row('Check', '7 = 4 + 3 ' + OK), COL + 'top:530px', 'one8', '36%', 'two1', 0); O(row('', '2(4) + 7 = 15 ' + OK), COL + 'top:578px', 'one8', '56%', 'two1', 0); O('<p><b>Solution: (4, 7)</b> <span id="gres"></span></p>', COL + 'top:640px', 'one8', '80%', 'two1', 0);
      // Two pink blocks
      O(E(c2), CO, 'two1', '30%', 'gr1', 0); O(E(e2), CO2, 'two1', '56%', 'gr1', 0);
      O('<p class="hd">2 pink blocks. What must you put in?</p>', COL + 'top:236px', 'two2', '20%', 'two3', 0);
      O('<p class="hd">' + x() + ' + 1, twice</p>', COL + 'top:236px', 'two3', .1, 'two4', 0); O(E(x() + ' + 2(' + x() + ' + ' + A(1) + ') = ' + B(11), 46), COL + 'top:310px', 'two3', '66%', 'two4', 0);
      O('<p class="hd">Gus forgets the brackets</p>', COL + 'top:236px', 'two4', .1, 'two6', 0); O(E(x() + ' + 2' + x() + ' + ' + A(1), 46), COL + 'top:350px', 'two4', '26%', 'two6', 0); O('<p><b>What is missing?</b></p>', COL + 'top:430px', 'two4', '68%', 'two5', 0);
      O('<p>2 gold blocks went in,<br>but only 1 of the ones.</p>', COL + 'top:430px', 'two5', '14%', 'two6', 0); O('<p><b>The brackets keep the whole swap together.</b></p>', COL + 'top:506px', 'two5', '68%', 'two6', 0);
      O(row('Swap', x() + ' + 2(' + x() + ' + ' + A(1) + ') = ' + B(11)), COL + 'top:222px', 'two6', .1, 'gr1', 0); O(row('Open', x() + ' + 2' + x() + ' + ' + A(2) + ' = ' + B(11)), COL + 'top:270px', 'two6', '16%', 'gr1', 0); O(row('Count', '3' + x() + ' + ' + A(2) + ' = ' + B(11)), COL + 'top:318px', 'two6', '40%', 'gr1', 0); O(row('− 2', '3' + x() + ' = 9'), COL + 'top:366px', 'two6', '66%', 'gr1', 0); O(row('÷ 3', x() + ' = 3'), COL + 'top:414px', 'two6', '88%', 'gr1', 0);
      O(row('Go back', y() + ' = 3 + ' + A(1) + ' = 4'), COL + 'top:462px', 'two7', '14%', 'gr1', 0); O(row('Check', '4 = 3 + 1 ' + OK), COL + 'top:520px', 'two7', '42%', 'gr1', 0); O(row('', '3 + 2(4) = 11 ' + OK), COL + 'top:568px', 'two7', '60%', 'gr1', 0); O('<p><b>Solution: (3, 4)</b></p>', COL + 'top:626px', 'two7', '90%', 'gr1', 0);
      // Better than a graph
      O(E(y() + ' = ' + A(x() + ' + 1')), CO, 'gr1', .5, 'try0', 0); O(E(y() + ' = ' + B('−2' + x() + ' + 6')), CO2, 'gr1', .5, 'try0', 0);
      O('<p class="hd">A graph can only estimate</p>', COL + 'top:236px', 'gr1', '40%', 'gr2', 0); O('<p class="hd">How could you find the exact place?</p>', COL + 'top:236px', 'gr2', .1, 'gr3', 0);
      O('<p class="hd">' + y() + ' is a height</p>', COL + 'top:236px', 'gr3', .1, 'gr4', 0); O('<p>One ' + x() + ', two heights.<br>The red gap is how far<br>apart they are.</p>', COL + 'top:300px', 'gr3', '54%', 'gr3b', '46%'); O('<p>At the crossing, the gap is gone: the two heights are <b>equal</b>.</p>', COL + 'top:300px', 'gr3b', '52%', 'gr4', 0);
      O(row('Swap', x() + ' + 1 = −2' + x() + ' + 6'), COL + 'top:222px', 'gr4', '40%', 'try0', 0); O(row('+ 2<i class="x">x</i>', '3' + x() + ' + 1 = 6'), COL + 'top:270px', 'gr5', '10%', 'try0', 0); O(row('− 1', '3' + x() + ' = 5'), COL + 'top:318px', 'gr5', '38%', 'try0', 0); O(row('÷ 3', x() + ' = ⁵⁄₃ = 1⅔'), COL + 'top:366px', 'gr5', '66%', 'try0', 0);
      O(row('Go back', y() + ' = 1⅔ + 1 = 2⅔'), COL + 'top:414px', 'gr6', '8%', 'try0', 0); O(row('Check', '−2(1⅔) + 6 = 2⅔ ' + OK), COL + 'top:462px', 'gr6', '30%', 'try0', 0); O('<p class="hd">Graph: roughly where.<br>Substitution: exactly.</p>', COL + 'top:530px', 'gr6', '44%', 'try0', 0);
      // Your turn
      O(E(c3), CO, 'try0', '16%', 'end1', 0); O(E(e3), CO2, 'try0', '42%', 'end1', 0); O('<p class="hd">What are ' + x() + ' and ' + y() + '?</p><p style="margin-top:12px"><b>Pause the video now.</b><br>Solve it on paper. Then check.</p>', COL + 'top:236px', 'try1', .1, 'try2', 0);
      O(row('Swap', x() + ' + (2' + x() + ' + ' + A(1) + ') = ' + B(16)), COL + 'top:222px', 'try2', '12%', 'end1', 0); O(row('Count', '3' + x() + ' + ' + A(1) + ' = ' + B(16)), COL + 'top:270px', 'try2', '44%', 'end1', 0); O(row('− 1', '3' + x() + ' = 15'), COL + 'top:318px', 'try2', '72%', 'end1', 0); O(row('÷ 3', x() + ' = 5'), COL + 'top:366px', 'try2', '88%', 'end1', 0);
      O(row('Go back', y() + ' = 2(5) + ' + A(1) + ' = 11'), COL + 'top:414px', 'try3', '14%', 'end1', 0); O(row('Check', '11 = 2(5) + 1 ' + OK), COL + 'top:476px', 'try3', '48%', 'end1', 0); O(row('', '5 + 11 = 16 ' + OK), COL + 'top:524px', 'try3', '76%', 'end1', 0); O('<p><b>Solution: (5, 11)</b></p>', COL + 'top:584px', 'try3', '92%', 'end1', 0);
      O('<p class="hd">Equal things can stand in each other\'s place</p>', COL + 'top:100px', 'end1', '4%', 'end2', 99);
      ['Swap', 'Solve', 'Go back', 'Check'].forEach(function (w, i) { O('<p class="stpw"><b>' + (i + 1) + '</b>' + w + '</p>', COL + 'top:' + (262 + i * 54) + 'px', 'end1', 60 + i * 11 + '%', 'end2', 99); }); O('<p class="sm">Next: what if no letter is alone yet?</p>', COL + 'top:510px', 'end2', .3, 'end2', 99);
    },
    draw: function (v) {
      xNow = v.x; var i = Math.min(SS.length - 1, Math.floor(v.s + 1e-6)), f = v.s - i, k = SS[Math.min(i + 1, SS.length - 1)], yv = v.yy > .5 ? 2 * v.x + 1 : v.H < 12 ? v.x + 1 : v.cop > .01 || Math.abs(v.x - 4) < .001 && v.s > 0 ? v.x + 3 : 15 - 2 * v.x;
      P.draw({ a: SS[i], b: f > 1e-4 ? k : null, t: f, x: v.x, y: yv, H: v.H, op: v.op, cop: v.cop, lev: v.lev, hold: v.hold, gap: v.gap, sign: v.hold > .5 && v.gap < .05 && v.s > 14 ? '?' : null, capop: v.cap, seam: v.seam });
      if (v.gr > .01) P.graph({ cx: 3, cy: 3, hs: 3.2, op: v.gr, lines: [[-1, 1, 1, Tide.COL.A], [2, 1, 6, Tide.COL.B]], gx: v.gx, gop: v.gop, pt: [5 / 3, 8 / 3, v.gex > .01 ? '(1⅔, 2⅔)' : '(1.7, 2.7)?', Math.max(v.gpt, v.gex)] });
    },
    asks: function (at) { return [
      { t: at('swap2', 'end') + .05, to: at('swap3', 0), q: 'y = x + 3. Lift out y, and drop in x + 3. What will the scale do?', o: ['Balance', 'Tip to the left', 'Tip to the right', 'It depends on x'], a: 0, ok: 'Yes. Let\'s see why.', no: 'How tall is y? How tall is x + 3?' },
      { t: at('two2', 'end') + .05, to: at('two3', 0), q: 'y = x + 1. What goes in the place of 2 pink blocks, 2y?', o: ['x + 1', '2x + 1', '2(x + 1)', 'x + 2'], a: 2, ok: 'Yes. One x + 1 for each pink block.', no: 'Each pink block needs its own x + 1. What do 2 of them make?' },
      { t: at('try1', 'end') + .05, to: at('try2', 0), q: 'y = 2x + 1 and x + y = 16. What is the solution?', o: ['(4, 9)', '(5, 11)', '(11, 5)', '(6, 10)'], a: 1, ok: 'Yes. Both ticks.', no: 'Put your pair into both equations. x comes first. Do you get two ticks?' }]; },
    setGuess: function (g) { guess = g; $('gres').innerHTML = !g ? '' : g[0] === 4 && g[1] === 7 ? 'Your guess was right.' : 'You guessed (' + g[0] + ', ' + g[1] + ').'; },
    guess: function () { var a = $('gx'), b = $('gy'); if (a.value === '') { a.focus(); return false; } if (b.value === '') { b.focus(); return false; } this.setGuess([a, b].map(function (e) { return Math.max(0, Math.min(15, Math.round(+e.value))); })); return true; }
  });
  var xNow;
})();
