/* The Lesson 13 video: two pings from each drone, the one straight path through them, and where the paths cross.
   Player: lib/player.js. Picture: picture.js. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var T = new Tide($('cv'), { nx: 10, ny: 8, layer: $('layer'), keep: true, alpha: true }), P = Radar(T), guess = null;
  function sp(c, d) { return function (q) { return '<span class="' + c + '">' + (q || d) + '</span>'; }; } var x = sp('x', 'x'), y = sp('y', 'y'), A = sp('A'), B = sp('B');
  function fq(a, b) { return '<span class="fq"><span>' + a + '</span><s>/</s><span>' + b + '</span></span>'; }
  function M(h) { return '<span class="m">' + h + '</span>'; } function E(l, r, z) { return '<div class="eq"' + (z ? ' style="font-size:' + z + 'px"' : '') + '>' + M(l + ' = ' + r) + '</div>'; }
  function hd(h) { return '<p class="hd">' + h + '</p>'; } function p(h) { return '<p>' + h + '</p>'; }
  function wks(r) { return '<table class="wks">' + r.map(function (q) { return '<tr><td>' + q[0] + '</td><td>' + q[1] + '</td></tr>'; }).join('') + '</table>'; }
  function pings(n, a, b) { return '<table class="pgs"><tr><td>' + n + '</td><td>' + a + '</td>' + (b ? '<td>' + b + '</td>' : '') + '</tr></table>'; }
  function gt(i, a, b) { return ['<div class="gt"><div>' + x(a) + '</div><div>' + y(b) + '</div></div>', 'left:' + (148 + i * 62) + 'px;top:372px']; }
  var PSN = '<div class="psn"><svg viewBox="0 0 44 44" aria-hidden="true"><rect x="1" y="1" width="42" height="42" rx="11" fill="#FFC94D"/><path d="M16 12V32M28 12V32" stroke="#0E1320" stroke-width="6" stroke-linecap="round"/></svg>Pause the video now</div>';
  var COL = 'left:64px;width:420px;', eA = E(y(), A(fq(2, 3)) + x() + ' − ' + A(1), 54), eB = E(y(), B(fq(1, 2)) + x() + ' + ' + B(1), 54);

  U4Player({
    id: 'u4-13', T: T,
    V: Object.assign(Radar.base(), { hill: 0, water: 0, dots: 0, floor: 0, az: -9, el: 50, dist: 24.6, tx: 5, ty: 3.8, th: 0, sx: .172, sy: 0, scrim: 0, ax: 0, nm: 0, a1: 0, a2: 0, b1: 0, b2: 0, la: 0, lb: 0, min: 0, dish: 1, sw: 1, stl: 1, sl: 0 }),
    moves: function (K, at, has) {
      var TOP = { az: 0, el: 89.9, dist: 23.4, sx: .185 };
      // Four dots
      K('open1', 0, 12, { az: -4 }); K('open1', '28%', .5, { dA: 1, dB: 1 }); K('open1', '52%', .3, { a1: 1, b1: 1 }); K('open1', '56%', 2, { min: 1 }); K('open1', '80%', .3, { a2: 1, b2: 1 }); K('open1', '92%', .6, { dA: 0, dB: 0 });
      K('open2', 0, 2.4, TOP); K('open2', 0, .6, { ax: 1, nm: 1 }); K('open2', '5%', .5, { la: 1 }); K('open2', '42%', .5, { lb: 1 });
      // One dot, two dots
      K('one1', 0, .5, { b1: 0, b2: 0, a2: 0, sw: 0 }); /* the sweep means: pings arrive. After that it stops */ K('one2', '20%', 2, { fan: 1 }); K('one3', 0, .5, { fan: 0 }); K('one3', '14%', .5, { a2: 1 });
      K('one4', 0, .01, { Ag: .09 }); K('one4', .1, .3, { Al: 1 }); K('one4', .5, 1.4, { Ag: 1 }); K('one4', '26%', .01, { Cm: .667 }); K('one4', '27%', .3, { Cl: 1 }); K('one4', '29%', 1, { Cm: 1.05 }); K('one4', '44%', 1.2, { Cm: .3 }); K('one4', '64%', .4, { Cl: 0 }); K('one4', '64%', .01, { Ag: .3 }); K('one4', '65%', 1.8, { Ag: 1 });
      K('one5', .1, .6, { Al: 0, cur: 1 }); K('one5', .8, 3, { amp: 2 }); K('one5', 3.9, 1.6, { amp: .7 }); K('one5', '76%', .7, { cur: 0, Al: 1 });
      // The step
      K('step1', '30%', .4, { so: 1 }); K('step1', '56%', .7, { sg: 1 }); K('step1', '70%', .6, { sg: 2 });
      K('step2', '34%', .6, { tri: 1 }); K('step2', '40%', 3, { trn: 3 });
      K('step4', 0, .4, { so: 0, tri: 0 }); K('step4', 0, .01, { Cm: 1.5 }); K('step4', .3, .3, { bo: 1 }); K('step4', '6%', .7, { bg: 1 }); K('step4', '16%', .7, { bg: 2 }); K('step4', '46%', .6, { Cl: 1 }); K('step4', '62%', .5, { ms: 1 }); K('step4', 'end+.6', .5, { Cl: 0, bo: 0, ms: 0 });
      // Back to the start
      K('st1', 0, .8, { Ag: .1, dish: 0 }); K('st2', 0, .4, { so: 1 }); K('st2', '16%', .3, { bk: 1 }); K('st2', '20%', 2, { px: 0, py: -1 }); K('st2', '62%', 1.6, { Ag: 1 }); K('st3', 0, .4, { st: 1 });
      K('st4', 0, .4, { so: 0, st: 0 }); K('st4', .4, .01, { sB: 1, px: 2, py: 2, sdx: 2, sdy: 1, sg: 0, bk: 0 }); K('st4', .1, .5, { b1: 1, b2: 1, Al: .25, a1: .35, a2: .35, la: 0 }); K('st4', '40%', .3, { so: 1 }); K('st4', '42%', .6, { sg: 1 }); K('st4', '58%', .6, { sg: 2 });
      K('st5', 0, .01, { Bg: .08 }); K('st5', 0, .3, { bk: 1 }); K('st5', .05, .4, { Bl: 1 }); K('st5', .1, 1.3, { px: 0, py: 1 }); K('st5', .9, 1.4, { Bg: 1 }); K('st5', 1.3, .01, { sty: 1 }); K('st5', 1.35, .4, { st: 1 });
      // Off the screen
      K('off1', 0, .6, { so: 0, st: 0, Al: 1, a1: 1, a2: 1, la: 1 }); K('off2', '40%', .4, { gp: has('gap1') ? 1 : 0, la: 0, lb: 0 }); K('off2', '42%', .1, { gn: 0 }); K('off2', '60%', .8, { gn: 3 }); K('off2', '80%', .8, { gn: 6 }); K('gap3', '12%', 1.8, { z: .19, cx: .12, cy: .2 }); K('gap3', '46%', .7, { gn: 9 }); K('gap3', '64%', .7, { gn: 12 }); K(has('gap3') ? 'gap3' : 'off7', '78%', .5, { spot: 1 });
      K('off7', '74%', .5, { gp: 0, sl: 1 });
      // Wait a minute
      K('w1', 0, .01, { min: 0 }); K('w1', .1, .5, { dA: 1, dB: 1, sl: 0 }); K('w2', 0, .4, { tk: 1, a1: .8, a2: .8, b1: .8, b2: .8 }); K('w2', '20%', 2.6, { min: 3 }); K('w2', '68%', 2.2, { min: 5 });
      // Numbers first
      K('np1', 0, .5, { dA: 0, dB: 0, tk: 0, Al: 0, Bl: 0, a1: 0, a2: 0, b1: 0, b2: 0, spot: 0 }); K('np1', 0, 1.5, { z: .19, cx: .45, cy: .5 }); K('np1', .6, .01, { a1x: -1, a1y: 5, a2x: 3, a2y: -3, b1x: 1, b1y: 1, b2x: 4, b2y: -5, Am: -2, Ab: 3, Bm: -2, Bb: 3, sB: 0, px: -1, py: 5, sdx: 4, sdy: -8, sg: 0, sty: 3, sl: 1, bk: 0 });
      K('np2', '4%', .5, { a1: 1, a2: 1, la: 1 }); K('np2', '26%', .3, { so: 1 }); K('np2', '30%', 1.1, { sg: 2 }); K('np2', '76%', .5, { Al: 1 });
      K('np3', 0, .4, { so: 0 }); K('np3', 0, .01, { Cm: 2 }); K('np3', '42%', .5, { Cl: 1 }); K('np3', 'end', .5, { Cl: 0 }); K('np4', '88%', .4, { st: 1 });
      K('np5', 0, .4, { st: 0 }); K('np6', '40%', .5, { b1: 1, lb: 1 }); K('np6', '78%', .5, { b2: 1, Bl: 1, same: 1 });
      K('np7', 0, .5, { b1: 0, b2: 0, Bl: 0, lb: 0 }); K('np7', .55, .01, { b1y: 4, b2y: -2, Bb: 6, same: 0 }); K('np7', '14%', .5, { b1: 1, lb: 1 }); K('np7', '24%', .5, { b2: 1 }); K('np7', '66%', .5, { Bl: 1 });
      // Your turn
      K('try1', 0, .5, { a1: 0, a2: 0, b1: 0, b2: 0, Al: 0, Bl: 0, la: 0, lb: 0 }); K('try1', .55, .01, { a1x: -2, a1y: -3, a2x: 1, a2y: 3, b1x: 1, b1y: 6, b2x: 5, b2y: 2, Am: 2, Ab: 1, Bm: -1, Bb: 7 }); K('try1', 0, 1.2, { cx: .36, cy: .36 }); K('try1', '18%', .5, { a1: 1, a2: 1, la: 1 }); K('try1', '44%', .5, { b1: 1, b2: 1, lb: 1 });
      K('try2', '12%', .6, { Al: 1 }); K('try2', '50%', .6, { Bl: 1 }); K('try2', '86%', .4, { la: 0, lb: 0 }); K('try3', '78%', .5, { spot: 1 });
      K('end1', 0, .5, { a1: 0, a2: 0, b1: 0, b2: 0, Al: 0, Bl: 0, spot: 0 }); K('end1', .55, .01, { a1x: 3, a1y: 1, a2x: 6, a2y: 3, b1x: 2, b1y: 2, b2x: 4, b2y: 3, Am: 2 / 3, Ab: -1, Bm: .5, Bb: 1, Ag: .09, Bg: .08, min: 1, gn: 0 }); K('end1', 0, 1.2, { z: 0, cx: .2, cy: .25 }); K('end1', .7, .5, { a1: 1, a2: 1, b1: 1, b2: 1 });
      K('end1', '30%', .4, { Al: 1, Bl: 1 }); K('end1', '32%', 2.4, { Ag: 1, Bg: 1 }); K('end1', '60%', 2.6, { z: .19, cx: .12, cy: .2 }); K('end1', '84%', .5, { spot: 1 }); K('end1', '60%', 4.6, { az: -7, el: 54, dist: 24.2, sx: .175 });
    },
    words: function (O, at_, has) {
      function at(t, h, a, b, c, d) { O(h, COL + 'top:' + t + 'px', a, b, c, d); }
      // Four dots
      at(56, hd('Two drones,<br>two pings each'), 'open1', .1, 'one1', 0); at(190, pings(A('Blue'), A('(3, 1)'), A('(6, 3)')), 'open2', '6%', 'one1', 0); at(250, pings(B('Green'), B('(2, 2)'), B('(4, 3)')), 'open2', '44%', 'one1', 0);
      at(350, hd('Will their paths cross?') + '<p id="gtxt" style="margin-top:14px"></p>', 'open3', .05, 'open4', 0); at(350, hd('Can four dots really tell you?'), 'open4', '56%', 'one1', 0);
      // One dot, two dots
      at(56, hd('One dot'), 'one1', .1, 'one3', 0); at(130, p('Which way was it going?'), 'one1', '34%', 'one2', 0); at(130, p('You can\'t tell. Any direction is possible.'), 'one2', .1, 'one3', 0);
      at(56, hd('Two dots'), 'one3', .1, 'one5', 0); at(130, p('How many straight paths go through both?'), 'one3', '38%', 'one4', 0); at(130, hd('Just one'), 'one4', .05, 'one5', 0); at(196, p('Turn it, and it misses a dot.'), 'one4', '32%', 'one5', 0); at(290, p('Two pings give you the <b>whole path</b>.'), 'one4', '66%', 'one5', 0);
      at(56, hd('What if it can curve?'), 'one5', .05, 'step1', 0); at(130, p('Then it could go almost anywhere.'), 'one5', '28%', 'step1', 0); at(230, p('This only works because the path is <b>straight</b>.'), 'one5', '70%', 'step1', 0);
      // The step
      at(56, hd('The step'), 'step1', '10%', 'step3', 0); at(130, p(x('3 across') + ', then ' + y('2 up')), 'step1', '58%', 'step3', 0);
      at(220, '<div class="sl"><span>slope = </span>' + fq(y('up'), x('across')) + '</div>', 'step2', .2, 'st1', 0); at(336, '<div class="sl"><span>slope = </span>' + fq(y(2), x(3)) + '</div>', 'step2', '78%', 'st1', 0);
      at(56, hd('What if you turn it upside down?'), 'step3', .1, 'step4', 0); at(460, '<div class="sl bad"><span>slope = </span>' + fq(3, 2) + '</div>', 'step3', '55%', 'st1', 0); at(56, hd('Too steep: it misses the second ping'), 'step4', '44%', 'st1', 0); at(576, hd('Up goes on top'), 'step4', '86%', 'st1', 0);
      // Back to the start
      at(56, hd('Where does it cross ' + M(x() + ' = 0') + '?'), 'st1', '12%', 'st2', 0); at(56, hd('Slide the step back'), 'st2', .05, 'st4', 0); at(130, p(x('3 back') + ', ' + y('2 down')), 'st2', '46%', 'st4', 0); at(196, p('It lands on (0, −1), so ' + M('<i>b</i> = −1') + '.'), 'st3', '6%', 'st4', 0); at(290, eA, 'st3', '50%', 'off1', 0);
      at(56, hd('Now Green'), 'st4', .05, 'off1', 0); at(130, p(x('2 across') + ', ' + y('1 up')), 'st4', '44%', 'off1', 0); at(196, p('One step back: (0, 1)'), 'st5', '12%', 'off1', 0); at(382, eB, 'st5', '58%', 'off1', 0);
      // Off the screen
      at(56, eA, 'off1', .1, 'off4', 0); at(144, eB, 'off1', .1, 'off4', 0); at(250, hd('Will the paths cross?'), 'off1', '45%', 'off2', 0); at(250, hd('Different slopes: they must cross'), 'off2', '14%', 'gap1', 0);
      if (has('gap1')) { O('<div class="gt h"><div>km east</div><div>gap</div></div>', 'left:64px;top:372px', 'off2', '38%', 'off4', 0); [['0', '2', 'off2', '42%'], ['3', '1.5', 'off2', '64%'], ['6', '1', 'off2', '84%'], ['9', '0.5', 'gap3', '48%'], ['12', '0', 'gap3', '66%']].forEach(function (q, i) { var g = gt(i, q[0], q[1]); O(g[0], g[1], q[2], q[3], 'off4', 0); }); }
      at(250, hd('It closes by a half every 3 km'), 'gap1', '6%', 'gap2', 0); at(500, p('There is ' + y('1') + ' left to close.'), 'gap1', '60%', 'gap3', 0); at(250, hd('How much further is the crossing?'), 'gap2', .05, 'gap3', 0); at(250, hd('6 more km'), 'gap3', .1, 'off4', 0); at(500, hd('They cross where ' + M(x() + ' = 12')), 'gap3', '80%', 'off4', 0);
      at(52, hd('Where they cross, ' + y('<i>y</i>') + ' is the same'), 'off4', '14%', 'w1', 0); at(154, E(A(fq(2, 3)) + x() + ' − ' + A(1), B(fq(1, 2)) + x() + ' + ' + B(1), 46), 'off4', '76%', 'w1', 0);
      at(236, wks([['× 6', M(A(4) + x() + ' − ' + A(6) + ' = ' + B(3) + x() + ' + ' + B(6))]]), 'off5', '58%', 'w1', 0); at(296, wks([['− 3x', M(x() + ' − ' + A(6) + ' = ' + B(6))]]), 'off6', '18%', 'w1', 0); at(356, wks([['+ 6', M(x() + ' = 12')]]), 'off6', '48%', 'w1', 0);
      at(420, wks([[A('Blue'), M(A(fq(2, 3)) + ' × 12 − ' + A(1) + ' = 7')], [B('Green'), M(B(fq(1, 2)) + ' × 12 + ' + B(1) + ' = 7')]]), 'off7', '28%', 'off8', 0); at(592, hd('They cross at (12, 7)'), 'off7', '74%', 'w1', 0); at(650, '<p id="gres"></p>', 'off7', '90%', 'w1', 0);
      // Wait a minute
      at(56, hd('Wait a minute …'), 'w1', .05, 'np1', 0); at(130, hd('Will the drones crash?'), 'w1', '58%', 'w2', 0); at(130, '<div class="clk"><b class="mn">0</b><span class="mw">minutes</span></div>', 'w2', .05, 'np1', 0);
      at(290, p('Minute 3: ' + A('Blue') + ' is at the crossing.'), 'w2', '42%', 'np1', 0); at(340, p('Minute 5: ' + B('Green') + ' is there.'), 'w2', '84%', 'np1', 0); at(430, hd('A path tells you where, not when'), 'w3', '30%', 'np1', 0);
      // Numbers first
      at(52, hd('Numbers first'), 'np1', .1, 'np5', 0); at(116, pings(A('Blue'), A('(−1, 5)'), A('(3, −3)')), 'np1', '20%', 'try1', 0); at(200, hd('What is the slope?'), 'np1', '78%', 'np2', 0);
      at(190, '<div class="sl"><span>slope = </span>' + fq(y('−3 − 5'), x('3 − (−1)')) + '</div>', 'np2', '28%', 'np4', 0); at(300, '<div class="sl"><span>slope = </span>' + fq(y('−8'), x('4')) + '<span class="r">= −2</span></div>', 'np2', '68%', 'np4', 0);
      at(420, '<div class="sl bad"><span>mixed: </span>' + fq('5 − (−3)', '3 − (−1)') + '<span class="r">= 2</span></div>', 'np3', '10%', 'np4', 0); at(546, hd('Use the same order, top and bottom'), 'np3', '64%', 'np4', 0);
      at(190, E(y(), A('−2') + x() + ' + <i>b</i>', 50), 'np4', '20%', 'np5', 0); at(268, p('Put in ' + M(x() + ' = −1') + ', ' + M(y() + ' = 5')), 'np4', '40%', 'np5', 0); at(326, E('5', '−2(−1) + <i>b</i>', 44), 'np4', '64%', 'np5', 0); at(388, E('5', '2 + <i>b</i>', 44), 'np4', '70%', 'np5', 0); at(450, E('<i>b</i>', '3', 44), 'np4', '88%', 'np5', 0);
      at(42, E(y(), A('−2') + x() + ' + ' + A(3), 50), 'np5', .1, 'try1', 0); at(176, pings(B('Green'), B('(1, 1)'), B('(4, −5)')), 'np5', '14%', 'np7', 0); at(248, '<div class="sl"><span>slope = </span>' + fq(y('−6'), x('3')) + '<span class="r">= −2</span></div>', 'np5', '56%', 'try1', 0);
      at(380, hd('Do the paths cross?'), 'np5b', .05, 'np6', 0); at(380, hd('Same slope: parallel, or one path?'), 'np6', '10%', 'np7', 0); at(486, p('Test (1, 1) in Blue: ' + M('−2(1) + 3 = 1')), 'np6', '54%', 'np7', 0); at(550, hd('It fits: one path'), 'np6', '82%', 'np7', 0);
      at(176, pings(B('Green'), B('(1, 4)'), B('(4, −2)')), 'np7', .1, 'try1', 0); at(380, p('Test (1, 4) in Blue: ' + M('−2(1) + 3 = 1') + ', not 4'), 'np7', '52%', 'try1', 0); at(486, hd('Parallel: they never cross'), 'np7', '76%', 'try1', 0);
      // Your turn
      at(52, hd('Your turn'), 'try1', .05, 'end1', 0); at(116, pings(A('Blue'), A('(−2, −3)'), A('(1, 3)')), 'try1', '12%', 'end1', 0); at(172, pings(B('Green'), B('(1, 6)'), B('(5, 2)')), 'try1', '40%', 'end1', 0); at(470, PSN + '<p style="margin-top:12px">Work it out on paper.</p>', 'try1', '66%', 'try2', 0); at(270, hd('Do they cross? Where?'), 'try1b', .05, 'try2', 0);
      at(250, '<div class="sl"><span>' + A('Blue') + '&ensp;</span>' + fq(y(6), x(3)) + '<span class="r">= 2</span></div>', 'try2', '20%', 'try3', 0); at(350, '<div class="sl"><span>' + B('Green') + '&ensp;</span>' + fq(y('−4'), x(4)) + '<span class="r">= −1</span></div>', 'try2', '58%', 'try3', 0); at(470, hd('Different slopes: they cross'), 'try2', '82%', 'try3', 0);
      at(236, E(y(), A(2) + x() + ' + ' + A(1), 46), 'try3', '4%', 'end1', 0); at(294, E(y(), '−' + x() + ' + ' + B(7), 46), 'try3', '28%', 'end1', 0); at(362, E(A(2) + x() + ' + ' + A(1), '−' + x() + ' + ' + B(7), 46), 'try3', '50%', 'end1', 0); at(420, E('3' + x() + ' + 1', '7', 46), 'try3', '57%', 'end1', 0); at(478, E('3' + x(), '6', 46), 'try3', '64%', 'end1', 0); at(566, hd('They cross at (2, 5)'), 'try3', '84%', 'end1', 0);
      at(90, hd('Two dots are enough, when the path is straight'), 'end1', '6%', 'end1', 99); at(256, p('How steep it is.'), 'end1', '34%', 'end1', 99); at(302, p('Where it starts.'), 'end1', '46%', 'end1', 99); at(348, p('Exactly where it crosses another path.'), 'end1', '56%', 'end1', 99); at(452, hd('Even off your screen'), 'end1', '78%', 'end1', 99);
    },
    draw: function (v, t) {
      var m = v.min; v.t = t; v.dAx = 3 + 3 * m; v.dAy = 1 + 2 * m; v.dBx = 2 + 2 * m; v.dBy = 2 + m; if (v.sl < .5) { v.sl = 0; v.ds = .8; } P.draw(v);
      var n = String(Math.floor(m + .02)); document.querySelectorAll('.mn').forEach(function (e) { if (e.textContent !== n) { e.textContent = n; e.nextSibling.textContent = n === '1' ? 'minute' : 'minutes'; } });
    },
    asks: function (at) { return [
      { t: at('step3', 'end') + .05, to: at('step4', 0), q: 'What goes wrong if you write the slope as 3 over 2?', o: ['Nothing. It is the same slope.', 'The path is too steep', 'The path goes down', 'The path is not steep enough'], a: 1, ok: 'Right. Watch where it goes.', no: '3 over 2 means 3 up for only 2 across. Is that more steep, or less steep?' },
      { t: at('np1', 'end') + .05, to: at('np2', 0), q: 'Blue pings at (−1, 5), then at (3, −3). What is the slope?', o: ['2', '−2', '−½', '−4'], a: 1, ok: 'Yes. Here is how.', no: 'How far across from −1 to 3? How far up or down from 5 to −3? Up goes on top.' },
      { t: at('try1b', 'end') + .05, to: at('try2', 0), q: 'Blue: (−2, −3) and (1, 3). Green: (1, 6) and (5, 2). Do the paths cross?', o: ['No, never', 'Yes, at (2, 5)', 'Yes, at (5, 2)', 'It is one path'], a: 1, ok: 'Yes. Let\'s check it.', no: 'Find both slopes first. Then write both equations, and put them equal.' }]; },
    setGuess: function (g) { guess = g; $('gtxt').innerHTML = !g ? '' : 'Your guess: ' + g + '.'; $('gres').innerHTML = !g ? '' : /off/.test(g) ? '<b>You guessed it:</b> yes, but off this screen.' : 'You guessed: ' + g + '. Four dots can fool your eyes.'; },
    guess: function () { return true; }
  });
  document.querySelectorAll('#gf [data-g]').forEach(function (b) { b.onclick = function () { U4V.setGuess(b.dataset.g); $('skip').click(); }; });
})();
