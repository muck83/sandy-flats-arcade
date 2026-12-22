/* The Lesson 4 video: two lines seem to cross at (3, 4). Fly in, then test it with two gauges.
   Player: lib/player.js. Picture: picture.js. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, C = Tide.COL, N = Zoom.num;
  var T = new Tide($('cv'), { nx: 8, ny: 8, layer: $('layer'), keep: true, alpha: true }), P = Zoom(T), guess = null, zt = null, gt = null;
  var STONE = Zoom.STONE, TRY = { A: { a: -2, b: 1, c: 1, f: 'y', m: 2, k: 1 }, B: { a: 1, b: 1, c: 7 }, x: 2, y: 5, box: [0, 8, 0, 8] };
  function x(q) { return '<span class="x">' + q + '</span>'; } function y(q) { return '<span class="y">' + q + '</span>'; } function A(q) { return '<span class="A">' + q + '</span>'; } function B(q) { return '<span class="B">' + q + '</span>'; }
  var eA = '<span class="m">4' + x('x') + ' + 3' + y('y') + ' = ' + A('24') + '</span>', eB = '<span class="m">2' + x('x') + ' + 14' + y('y') + ' = ' + B('63') + '</span>', YES = '<b class="yes">✓</b>', NAY = '<b class="nay">✗</b>';
  function eq(e, z) { return '<div class="eq" style="font-size:' + (z || 50) + 'px">' + e + '</div>'; }
  function gw(a, b, c) { return '<table class="wk gw"><tr><td class="n">' + a + '</td><td>' + b + '</td><td>' + (c || '') + '</td></tr></table>'; }
  function sum(a, b, c) { return '<table class="wk gw"><tr class="sum"><td class="n">' + a + '</td><td>' + b + '</td><td>' + (c || '') + '</td></tr></table>'; }
  var COL = 'left:64px;width:430px;';
  // the little map on the cover
  (function () { var s = '', i, X = function (q) { return 58 + q * 22; }, Y = function (q) { return 182 - q * 21.5; }; for (i = 0; i <= 8; i++) s += '<path d="M' + X(i) + ' ' + Y(0) + 'V' + Y(8) + 'M' + X(0) + ' ' + Y(i) + 'H' + X(8) + '" stroke="#3D4C6E" stroke-width="1"/>' + (i % 2 ? '' : '<text x="' + X(i) + '" y="195" font-size="12" fill="#A9B4CC" text-anchor="middle">' + i + '</text><text x="50" y="' + (Y(i) + 4) + '" font-size="12" fill="#A9B4CC" text-anchor="end">' + i + '</text>'); $('cvm').innerHTML = s + '<path d="M' + X(0) + ' ' + Y(8) + 'L' + X(6) + ' ' + Y(0) + '" stroke="#5CC8F2" stroke-width="3.5"/><path d="M' + X(0) + ' ' + Y(4.5) + 'L' + X(8) + ' ' + Y(47 / 14) + '" stroke="#8DE070" stroke-width="3.5"/>'; })();

  U4Player({
    id: 'u4-04', T: T,
    V: { az: -6, el: 10, dist: 24, tx: 5.2, ty: 3, th: 3.1, sx: .06, sy: 0, scrim: 0, zl: 0, fx: 2.97, fy: 4.04, gA: 0, gB: 0, oA: 1, oB: 1, band: 0, ax: 0, cams: 0, streak: 0, stone: 0, px: 3, py: 4, pin: 0, pl: 1, ga: 0, gb: 0, fA: 0, fB: 0, vA: 0, vB: 0, gs: 1, ml: 1, rw: 1, names: 1,
      gap: 0, pitch: 0, eqs: 0, guess: 0, k1: 0, k2: 0, k3: 0, k4: 0, sys: 0, cross: 0 },
    moves: function (K) {
      var FLAT = { az: 0, el: 90, dist: 23.6, tx: 4.2, ty: 3.72, th: 0, sx: .175 }, TILT = { az: -20, el: 40, dist: 23, tx: 4.5, ty: 3.5, th: .4, sx: .18 }, NEAR = { az: -14, el: 27, dist: 14.6, tx: 3, ty: 4, th: 1.95, sx: .18 };
      function plus(a, b) { return Object.assign({}, a, b); }
      // A stone from space
      K('open1', 0, .4, { cams: 1 }); K('open1', .3, 2.8, { streak: 1 }); K('open1', 3.1, 1.6, { streak: 1.6 });
      K('open2', 0, 3.2, TILT); K('open2', '55%', 2.4, { gA: 1 }); K('open2', '30%', .8, { ax: 1 }); K('open3', '12%', 2.4, { gB: 1 });
      K('open4', 0, 2, FLAT); K('open5', .2, .5, { pin: 1, guess: 1 });
      // Fly in
      K('fly1', '20%', 2, { zl: 1, scrim: 1 }); K('fly2', 0, 3, { zl: 3.32, cams: 0 }); K('fly3', '40%', 3.2, { zl: 5.64 }); K('fly3', '66%', .8, { stone: 1 }); K('fly3', '82%', .7, { gap: 1 });
      K('fly4', '20%', 3, { zl: 0, stone: 0, gap: 0, scrim: 0 }); K('fly5', .2, 6, { zl: 2.4, scrim: 1 }); K('fly6', '8%', 3.4, { zl: 5.9, fx: 2.94, fy: 4.08 }); K('fly6', 0, .4, { pin: 0, guess: 0 });
      // A line is a test
      K('g1', 0, 2.6, { zl: 0, scrim: 0 }); K('g1', '55%', .7, { eqs: 1 }); K('g1', '30%', .5, { cams: 1 }); K('g2', 0, .8, { oB: .1 }); K('g2', .1, 3, TILT); K('g3', 0, .6, { eqs: 0, cams: 0 }); K('g3', 0, 2.6, NEAR); K('g3', 0, .5, { names: 0 }); K('g3', '24%', .5, { pin: 1 }); K('g3', '10%', .1, { fx: 2.97, fy: 4.04 }); K('g3', '14%', .9, { ga: 1 });
      K('g4', '24%', 1.2, { fA: 1 }); K('g4', '56%', 1.2, { fA: 2 }); K('g4', '88%', .4, { vA: 1 }); K('g5', .1, 6, { az: -24 });
      // One gauge is not enough
      K('h1', '58%', .9, { oB: 1 }); K('h2', '8%', .7, { gb: 1 }); K('h2', '46%', 1.1, { fB: 1 }); K('h2', '68%', 1.1, { fB: 2 }); K('h2', '92%', .4, { vB: 1 });
      K('h3a', 0, 2.2, { dist: 3, tx: 3.7, ty: 4.32, th: 2.93, el: 5, az: 0, sx: .175, rw: .16, ga: 0 });
      K('h4', 0, .5, { ga: 0, gb: 0, pin: 0, vA: 0, vB: 0 }); K('h4', 0, 2.2, FLAT); K('h4', '20%', .5, { names: 1 }); K('h4', .6, .1, { rw: 1 }); K('h4', '62%', 1, { band: 1 }); K('h5', 0, 2.6, { zl: 2.95, scrim: 1, sx: .225 }); K('h5', '48%', .7, { pitch: 1 }); K('h6', 0, .4, { pitch: 0 }); K('h6', '34%', 1.6, { band: 0 }); K('h6', '70%', .6, { cross: 1 });
      // Walk along the line
      K('w1', 0, .4, { cross: 0 }); K('w1', 0, .5, { names: 0, scrim: 0 }); K('h6', 0, 1.6, { sx: .19 }); K('w1', 0, 2.2, { zl: 0, az: -18, el: 31, dist: 16.4, tx: 4, ty: 3.2, th: 1.6, sx: .185 }); K('w1', .5, .01, { px: 5.25, py: 1, fA: 2, fB: 2 }); K('w1', '34%', .6, { pin: 1, pl: 0, ga: 1, gb: 1 }); K('w1', '60%', .4, { vA: 1, vB: 1 });
      K('w1', '78%', 3.2, { px: 4.5, py: 2 }); K('w2', '60%', 4, { px: 3.75, py: 3 }); K('w4', .1, 4, { px: 2.94, py: 4.08 }); K('w4', .1, 4.5, { tx: 3.2, ty: 4, dist: 15.4 }); K('w5', .1, .6, { stone: 1, pl: 1 }); K('w5', '10%', 5, { az: -26 });
      // Four kinds of place
      K('p1', 0, .5, { ga: 0, gb: 0, pin: 0, stone: 0 }); K('p1', 0, 2.4, plus(TILT, { el: 46, az: -10, dist: 22.5, th: .9, ty: 3.8 })); K('p1', '70%', .01, { px: 1, py: 2, gs: .85, pl: 0 });
      K('p2', .1, .6, { pin: 1, ga: 1, gb: 1 }); K('p2', '40%', .5, { k1: 1 }); K('p3', 0, 1.4, { px: 4.5, py: 2 }); K('p3', '60%', .5, { k2: 1 }); K('p4', 0, .4, { pin: 0, ga: 0, gb: 0 }); K('p4', '60%', .01, { px: 7, py: 3.5 }); K('p5', 0, .6, { pin: 1, ga: 1, gb: 1 }); K('p5', '50%', .5, { k3: 1 });
      K('p6', 0, 1.8, { px: 2.94, py: 4.08 }); K('p6', '75%', .5, { k4: 1 });
      // What a solution is
      K('s1', 0, .5, { k1: 0, k2: 0, k3: 0, k4: 0 }); K('s1', 0, 3, plus(NEAR, { az: -20, el: 30, dist: 15.4, tx: 3.1, ty: 4 })); K('s1', 0, 1, { gs: 1 }); K('s2', 0, 9, { az: 2 });
      // Your turn
      K('try1', 0, .5, { oA: 0, oB: 0, ga: 0, gb: 0, pin: 0, vA: 0, vB: 0, ax: 0 }); K('try1', .7, .01, { sys: 1, px: 3, py: 4, fA: 0, fB: 0, ml: 0 }); K('try1', .7, .1, { az: -14, el: 29, dist: 15.4, tx: 3.1, ty: 3.9, th: 1.8 }); K('try1', .9, .6, { ax: 1 }); K('try1b', 0, .6, { pin: 1, pl: 1, ga: 1, gb: 1 });
      K('try2', 0, .4, { ml: 1 }); K('try2', '3%', .9, { fB: 2 }); K('try2', '18%', .4, { vB: 1 }); K('try2', '44%', .8, { fA: 1 }); K('try2', '80%', .4, { vA: 1 }); K('try3', .1, .9, { oB: 1, oA: 1 }); K('try3', .1, 2.6, { el: 48, dist: 18, ty: 4.2, th: 1 });
      K('end1', 0, .5, { ga: 0, gb: 0, pin: 0, vA: 0, vB: 0, oA: 0, oB: 0, ax: 0 }); K('end1', .55, .01, { sys: 0, fA: 2, fB: 2 }); K('end1', .55, .1, FLAT); K('end1', .55, .1, { names: 1 }); K('end1', .7, .6, { oA: 1, oB: 1, ax: 1, pin: 1, cams: 1 }); K('end1', '62%', .6, { eqs: 1 });
      K('end2', 0, .4, { pin: 0, eqs: 0 }); K('end2', 0, 4, plus(TILT, { az: -30, el: 30, tx: 5.1, dist: 25 }));
    },
    words: function (O, at) {
      O('<p class="hd">Last night,<br>outside Riyadh</p>', COL + 'top:64px', 'open1', .1, 'open2', .3); O('<p class="hd">What do we know?</p>', COL + 'top:64px', 'open2', .5, 'open4', 0); O('<p>' + A('<b>Yousef\'s camera</b>') + ':<br>somewhere on the blue line</p>', COL + 'top:150px', 'open2', '58%', 'open4', 0); O('<p>' + B('<b>Lina\'s camera</b>') + ':<br>somewhere on the green line</p>', COL + 'top:250px', 'open3', '20%', 'open4', 0);
      O('<p class="hd">Where is the stone?</p>', COL + 'top:64px', 'open4', .2, 'fly1', 0); O('<p>Read the map. Say it as a point:<br><span class="m" style="font-size:40px">(' + x('x') + ', ' + y('y') + ')</span></p>', COL + 'top:180px', 'open4', .6, 'open5', .1);
      O('<p>It looks like</p><div class="eq">(' + x('3') + ', ' + y('4') + ')</div>', COL + 'top:180px', 'open5', .3, 'fly1', 0); O('<p id="gtxt"></p>', COL + 'top:316px', 'open5', .5, 'fly1', 0); O('<p><b>They dig. Nothing.</b></p>', COL + 'top:380px', 'open5', '82%', 'fly1', 0);
      O('<div class="zt"><span>closer</span><b id="ztn">×1</b></div>', COL + 'top:64px', 'fly1', .1, 'g1', 0);
      O('<p>Still looks like <span class="m">(3, 4)</span>.</p>', COL + 'top:230px', 'fly1', '66%', 'fly2', 0); O('<p><b>What do you notice?</b></p>', COL + 'top:230px', 'fly2', '45%', 'fly3', 0); O('<p>They miss <span class="m">(3, 4)</span>.</p>', COL + 'top:230px', 'fly3', '16%', 'fly4', 0); O('<p>The real crossing is<br><b>100 metres</b> away.</p>', COL + 'top:286px', 'fly3', '82%', 'fly4', 0);
      O('<p>The dot is bigger<br>than the mistake.</p>', COL + 'top:230px', 'fly4', '62%', 'fly5', 0); O('<p><b>Could we zoom<br>until we are sure?</b></p>', COL + 'top:230px', 'fly5', .2, 'fly6', 0);
      O('<p>There could always be<br>a smaller gap.</p>', COL + 'top:230px', 'fly6', '10%', 'g1', 0); O('<p class="hd" style="font-size:34px">A picture can suggest.<br>It can\'t prove.</p>', COL + 'top:340px', 'fly6', '58%', 'g1', 0);
      O('<p class="hd">Better than our eyes</p>', COL + 'top:64px', 'g1', .2, 'g2', 0); O(eq(eA), COL + 'top:180px', 'g1', '62%', 'g2', 0); O(eq(eB), COL + 'top:260px', 'g1', '78%', 'g2', 0);
      O(eq(eA), COL + 'top:56px', 'g2', .1, 'h1', 0); O('<p>True at every place<br>on the blue line.</p>', COL + 'top:150px', 'g2', '30%', 'g3', 0); O('<p>Fill it with ' + x('4 for each x') + '<br>and ' + y('3 for each y') + '.</p><p style="margin-top:14px">It must reach ' + A('<b>24</b>') + '.</p>', COL + 'top:150px', 'g3', '30%', 'g4', 0);
      O('<p>Try <span class="m" style="font-size:36px">(' + x('3') + ', ' + y('4') + ')</span></p>', COL + 'top:150px', 'g4', .1, 'h1', 0); O(gw('4 × ' + x('3'), x('12')), COL + 'top:216px', 'g4', '30%', 'h1', 0); O(gw('3 × ' + y('4'), y('12')), COL + 'top:268px', 'g4', '62%', 'h1', 0); O(sum('reads', '24', YES), COL + 'top:326px', 'g4', '90%', 'h1', 0); O('<p><b>So why was there<br>no stone?</b></p>', COL + 'top:430px', 'g5', '45%', 'h1', 0);
      O('<p class="hd">Only one test</p>', COL + 'top:64px', 'h1', .1, 'h3a', 0); O('<p><span class="m">(3, 4)</span> is on ' + A('<b>the blue line</b>') + ' ' + YES + '</p>', COL + 'top:136px', 'h1', '26%', 'h3a', 0); O(eq(eB, 46), COL + 'top:206px', 'h2', '6%', 'h3a', 0); O(gw('2 × ' + x('3'), x('6')), COL + 'top:290px', 'h2', '48%', 'h3a', 0); O(gw('14 × ' + y('4'), y('56')), COL + 'top:342px', 'h2', '70%', 'h3a', 0); O(sum('reads', '62', NAY), COL + 'top:400px', 'h2', '92%', 'h3a', 0);
      O('<p class="hd">Reads 62.<br>Must be ' + B('63') + '.</p>', COL + 'top:64px', 'h3a', .1, 'h4', 0); O('<p><b>Is close good enough?</b></p>', COL + 'top:190px', 'h3', .1, 'h4', 0);
      O('<p class="hd">What if close counts?</p>', COL + 'top:64px', 'h4', .2, 'h6', 0); O('<p>' + A('23 to 25') + ' passes.<br>' + B('62 to 64') + ' passes.</p>', COL + 'top:180px', 'h4', '30%', 'h6', 0); O('<p>All of the white patch<br>would be “right”.</p>', COL + 'top:290px', 'h5', .3, 'h6', 0);
      O('<p class="hd">Exactly right,<br>or not right</p>', COL + 'top:64px', 'h6', .2, 'w1', 0); O('<p>Exact gives a line.</p>', COL + 'top:190px', 'h6', '40%', 'w1', 0); O('<p>Two exact lines give one point.</p>', COL + 'top:240px;width:460px', 'h6', '74%', 'w1', 0);
      O('<p class="hd">Walk along blue</p>', COL + 'top:64px', 'w1', .2, 'w5', 0); O('<p><b>What is the blue gauge doing?</b></p>', COL + 'top:150px', 'w2', .1, 'w3', 0);
      O('<table class="tb4 h wt"><tr><td>place</td><td>' + x('4x') + ' + ' + y('3y') + '</td><td></td></tr></table>', COL + 'top:140px', 'w3', .1, 'w5', 0); [['(5.25, 1)', '21', '3', '8%'], ['(4.5, 2)', '18', '6', '22%'], ['(3.75, 3)', '15', '9', '40%']].forEach(function (r, i) { O('<table class="tb4 wt"><tr><td>' + r[0] + '</td><td>' + x(r[1]) + ' + ' + y(r[2]) + '</td><td>' + A('24') + '</td></tr></table>', COL + 'top:' + (190 + i * 50) + 'px', 'w3', r[3], 'w5', 0); });
      O('<p>Blue stays right.</p>', COL + 'top:372px', 'w3', '70%', 'w5', 0); O('<p>Green keeps rising,<br>until it reads ' + B('<b>63</b>') + '.</p>', COL + 'top:420px', 'w4', '30%', 'w5', 0);
      O('<p class="hd">Both right</p>', COL + 'top:64px', 'w5', .1, 'p1', 0); O('<div class="eq" style="font-size:50px">(' + x('2.94') + ', ' + y('4.08') + ')</div>', COL + 'top:120px', 'w5', .2, 'p1', 0); O(gw('4 × ' + x('2.94'), x('11.76')) + gw('3 × ' + y('4.08'), y('12.24')) + sum('blue', '24', YES), COL + 'top:210px', 'w5', '42%', 'p1', 0); O(gw('2 × ' + x('2.94'), x('5.88')) + gw('14 × ' + y('4.08'), y('57.12')) + sum('green', '63', YES), COL + 'top:380px', 'w5', '58%', 'p1', 0); O('<p id="gt2"></p>', COL + 'top:560px', 'w5', '90%', 'p1', 0);
      O('<p class="hd">Four kinds of place</p>', COL + 'top:64px;width:460px', 'p1', .2, 's1', 0); O('<table class="tb4 h fk"><tr><td>' + A('blue') + '</td><td>' + B('green') + '</td><td>where you are</td></tr></table>', COL + 'top:140px', 'p1', '50%', 's1', 0);
      [[NAY, NAY, 'neither line', 'p2', .3, 'p2', '55%'], [YES, NAY, 'blue line only', 'p3', '20%', 'p3', '72%'], [NAY, YES, 'green line only', 'p4', '20%', 'p5', '6%'], [YES, YES, '<b>where they cross</b>', 'p6', '8%', 'p6', '76%']].forEach(function (r, i) { var tp = COL + 'top:' + (190 + i * 58) + 'px'; O('<table class="tb4 fk"><tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td></td></tr></table>', tp, r[3], r[4], 's1', 0); O('<table class="tb4 fk nb"><tr><td></td><td></td><td>' + r[2] + '</td></tr></table>', tp, r[5], r[6], 's1', 0); });
      O('<p><b>Where are you?</b></p>', COL + 'top:440px', 'p4', '60%', 'p5', 0);
      O('<p class="hd">A system</p>', COL + 'top:64px', 's1', .2, 'try1', 0); O('<div class="brace">' + eq(eA, 46) + eq(eB, 46) + '</div>', 'left:86px;width:430px;top:132px', 's1', .5, 'try1', 0); O('<p>A <b>solution</b> makes<br>both equations true.</p>', COL + 'top:290px', 's1', '52%', 'try1', 0);
      O('<p>' + YES + ' ' + YES + ' &nbsp;a solution</p>', COL + 'top:400px', 's2', '40%', 'try1', 0); O('<p>' + YES + ' ' + NAY + ' &nbsp;not a solution</p>', COL + 'top:450px', 's2', '72%', 'try1', 0);
      O('<p class="hd">Your turn</p>', COL + 'top:64px', 'try1', .1, 'end1', 0); O('<div class="brace">' + eq('<span class="m">' + y('y') + ' = 2' + x('x') + ' + 1</span>', 50) + '</div>', 'left:86px;width:430px;top:136px', 'try1', '42%', 'end1', 0); O('<div class="brace">' + eq('<span class="m">' + x('x') + ' + ' + y('y') + ' = ' + B('7') + '</span>', 50) + '</div>', 'left:86px;width:430px;top:201px', 'try1', '74%', 'end1', 0); O('<p><b>Is <span class="m">(3, 4)</span> a solution?</b></p>', COL + 'top:296px', 'try1b', .1, 'try2', .1); O('<p>Put it in both.</p>', COL + 'top:342px', 'try1b', 'end', 'try2', .1);
      O(gw(B('green'), x('3') + ' + ' + y('4') + ' = 7', YES), COL + 'top:300px', 'try2', '10%', 'end1', 0); O(gw(A('blue'), '2(' + x('3') + ') + 1 = 7', ''), COL + 'top:356px', 'try2', '50%', 'end1', 0); O(gw('', y('y') + ' is ' + y('4') + ', not 7', NAY), COL + 'top:408px', 'try2', '74%', 'end1', 0); O('<p class="hd">Not a solution</p>', COL + 'top:490px', 'try3', '56%', 'end1', 0);
      O('<p class="hd">“It looks like (3, 4)”</p>', COL + 'top:64px;width:460px', 'end1', .1, 'end2', 0); O('<p>Put it in both equations.</p>', COL + 'top:150px', 'end1', '66%', 'end2', 0); O('<p class="hd">Is there always a place where both are right?</p>', COL + 'top:64px', 'end2', '30%', 'end2', 99);
    },
    draw: function (v, t, at) {
      var sys = v.sys > .5 ? TRY : STONE; if (P.s !== sys) P.system(sys); v.plab = '(' + N(+v.px.toFixed(2)) + ', ' + N(+v.py.toFixed(2)) + ')'; v.pcol2 = '#0E1320';
      P.draw(v); var u = 78 / P.ppu;
      if (v.gap > .01) { T.disc('cr', 2.94, 4.08, .1 * u, '#FFFFFF', v.gap); T.seg('gap', [3, 4, 0], [2.94, 4.08, 0], '#FFFFFF', v.gap, v.gap, .035 * u); T.label('gap', '100 m', 2.97, 4.04, 0, v.gap, 'tag good gp'); T.label('real', '(2.94, 4.08)', 2.94, 4.08, 0, v.gap, 'pt up'); }
      if (v.cross > .01) T.disc('cr2', 2.94, 4.08, .15 * u, '#FFFFFF', v.cross);
      if (v.pitch > .01) { var a = 3.06, b = 4.02, w = .105, h = .068; [[a, b, a + w, b], [a + w, b, a + w, b + h], [a + w, b + h, a, b + h], [a, b + h, a, b], [a + w / 2, b, a + w / 2, b + h]].forEach(function (q, i) { T.seg('pt' + i, [q[0], q[1], 0], [q[2], q[3], 0], '#0E1320', 1, v.pitch, .028 * u); }); T.label('pt', 'the box is one football pitch', 3.1, 3.93, 0, v.pitch, 'rt sm2'); }
      if (v.eqs > .01) { T.label('eA', '4x + 3y = 24', 1.65, 6.6, 0, v.eqs, 'mid A rt'); T.label('eB', '2x + 14y = 63', 5.2, 4.15, 0, v.eqs, 'mid B rt'); }
      [[v.k1, 1, 2, NAY + NAY], [v.k2, 4.5, 2, YES + NAY], [v.k3, 7, 3.5, NAY + YES], [v.k4, 2.94, 4.08, YES + YES]].forEach(function (q, i) { var here = Math.abs(v.px - q[1]) + Math.abs(v.py - q[2]) < .3 ? 1 - Math.min(1, v.pin) : 1; T.disc('k' + i, q[1], q[2], .13 * u, i === 3 ? '#FFFFFF' : '#C9D5F0', q[0]); T.label('k' + i, q[3], q[1], q[2] - .5, 0, q[0] * here, 'tag kk'); });
      if (guess && v.guess > .01) { T.disc('g', guess[0], guess[1], .13 * u, '#FF6B4A', v.guess, 1); var same = Math.hypot(guess[0] - 3, guess[1] - 4) * P.ppu < 60; if (!same && v.zl < .2) T.label('g', 'your guess', guess[0], guess[1] - .45, 0, v.guess, 'fl'); }
      zt = zt || $('ztn'); if (zt) zt.textContent = '×' + Math.max(1, Math.min(50, Math.round(Math.pow(2, v.zl))));
    },
    asks: function (at) { return [
      { t: at('g5', 'end') + .05, to: at('h1', 0), q: 'At (3, 4) the blue gauge is exactly right. So why is the stone not there?', o: ['The gauge is wrong', '24 is too small', 'We only tested one line', 'They dug too far away'], a: 2, ok: 'Yes. There are two lines, so there are two tests.', no: 'The gauge is right. What does a blue gauge tell you about the green line?' },
      { t: at('p4', 'end') + .05, to: at('p5', 0), q: 'Blue is wrong and green is right. Where are you?', o: ['On the blue line only', 'On the green line only', 'Where they cross', 'On neither line'], a: 1, ok: 'Right. A gauge is right when you are on its line.', no: 'Which gauge is right? You are on that line.' },
      { t: at('try1b', 'end') + .05, to: at('try2', 0), q: 'y = 2x + 1 and x + y = 7. Is (3, 4) a solution of the system?', o: ['Yes, both are true', 'No, only one is true', 'No, both are false'], a: 1, ok: 'Yes: 3 + 4 = 7 is true, but 2(3) + 1 is 7, not 4.', no: 'Put x = 3 and y = 4 in each one. Which are true?' }]; },
    setGuess: function (g) { guess = g; $('gtxt').innerHTML = !g ? '' : 'Your guess: (' + N(g[0]) + ', ' + N(g[1]) + ')'; if (g) { var a = 4 * g[0] + 3 * g[1], b = 2 * g[0] + 14 * g[1]; $('gt2').innerHTML = 'Your guess gives ' + A(N(+a.toFixed(2))) + ' and ' + B(N(+b.toFixed(2))) + '.'; } else $('gt2').innerHTML = ''; },
    guess: function () { var a = $('gx').value, b = $('gy').value; if (a === '') { $('gx').focus(); return false; } if (b === '') { $('gy').focus(); return false; } this.setGuess([a, b].map(function (q) { return Math.max(0, Math.min(8, Math.round(q * 100) / 100)); })); return true; }
  });
})();
