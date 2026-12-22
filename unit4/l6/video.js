/* The Lesson 6 video: two beams of light, and the point where they cross. Turn one beam and the point runs away.
   Player: lib/player.js. Picture: picture.js. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var T = new Tide($('cv'), { nx: 10, ny: 8, layer: $('layer'), keep: true, alpha: true }), P = Beams(T), guess = null, L4 = Math.log(4) / Math.LN10;
  function x(q) { return '<span class="x">' + (q || 'x') + '</span>'; } function y(q) { return '<span class="y">' + (q || 'y') + '</span>'; } function A(q) { return '<span class="A">' + q + '</span>'; } function B(q) { return '<span class="B">' + q + '</span>'; }
  function E(l, r, z) { return '<div class="eq"' + (z ? ' style="font-size:' + z + 'px"' : '') + '><span class="m">' + l + ' = ' + r + '</span></div>'; }
  var COL = 'left:64px;width:412px;', eA = E(y(), A('0.5') + x() + ' + ' + A('1'), 54), live = E(y(), B('<span class="ls"></span>') + x() + ' + ' + B('5'), 54);
  function hd(h) { return '<p class="hd">' + h + '</p>'; } function p(h) { return '<p>' + h + '</p>'; }
  function ord(n) { return '<div class="ord">' + y() + '<span class="g"></span>=<span class="g"></span><span class="k">' + A('<span class="as">0.5</span>') + x() + (n > 1 ? '<small>slope<i>the climb</i></small>' : '') + '</span><span class="g"></span>+<span class="g"></span><span class="k">' + A('<span class="ab">1</span>') + '<small>y-intercept<i>the start</i></small></span></div>'; }
  function far(n, last) { return '<table class="far"><tr><th>' + B('Green') + '\'s slope</th><th>steps out</th></tr>' + [['0.1', '10'], ['0.46', '100'], ['0.496', '1,000'], ['0.5', last]].slice(0, n).map(function (r) { return '<tr><td>' + B(r[0]) + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</table>'; }
  function cases(n) { return '<table class="cs">' + [['Different slopes', 'one solution'], ['Same slope,<br>different intercepts', 'no solution'], ['Same slope,<br>same intercept', 'infinitely many']].slice(0, n).map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</table>'; }
  function wks(r) { return '<table class="wks">' + r.map(function (q) { return '<tr><td>' + q[0] + '</td><td>' + q[1] + '</td></tr>'; }).join('') + '</table>'; }
  function lens(id) { return '<svg class="lens" width="330" height="250" viewBox="0 0 330 250"><path d="M66 192L-16 436" stroke="#fff" stroke-width="3"/><circle cx="130" cy="112" r="102" fill="#0c2740" stroke="#fff" stroke-width="4"/><clipPath class="lc" id="' + id + '"><circle cx="130" cy="112" r="99"/></clipPath><g clip-path="url(#' + id + ')"><path d="M62 0V240" stroke="#C9A977" stroke-width="14"/><path d="M20 113L250 -2" stroke="#8DE070" stroke-width="7"/><path d="M20 197L250 82" stroke="#5CC8F2" stroke-width="7"/><path d="M130 58V142" stroke="#FF7FA8" stroke-width="5"/></g><text x="139" y="88" fill="#FF7FA8" font-family="Atkinson Hyperlegible" font-weight="700" font-size="22">still 4</text></svg>'; }

  U4Player({
    id: 'u4-06', T: T,
    V: { hill: 0, water: 0, dots: 0, floor: 0, az: -10, el: 50, dist: 24, tx: 5, ty: 3.7, th: 0, sx: .178, sy: 0, scrim: 0,
      Am: .5, Ab: 1, Bm: .3, Bb: 5, Al: 1, Bl: 1, At: 1, Bt: 1, z: 0, cx: .08, cy: 0, ax: 0, nm: 0, sea: 1, spot: 1, boat: 1, bo: 0, bx: 6, by: 1.6, gap: 0, gn: 0, gt: 2, tri: 0, tx: 4, same: 0, flag: 0, nA: 0, nB: 0, wA: 0, wB: 0, bp: 0,
      by_: 0, d: L4, sd: 1, th2: -50, lab: 1 },
    moves: function (K) {
      var TOP = { az: 0, el: 89.9, dist: 22.3, tx: 5, ty: 3.75, sx: .185 }, D3 = { az: -8, el: 54, dist: 23.6, tx: 5, ty: 3.7, sx: .18 };
      // The edge of the map
      K('open0', 0, .1, { bo: 1 }); K('open1', 0, 15, { az: -8, el: 54 }); K('open2', 0, 4, { bx: 8.2, by: 6.3 }); K('open2', '30%', .8, { ax: 1, nm: 1 }); K('open3', 0, .5, { flag: 1 });
      K('open4', 0, .6, { bo: 0 }); K('open4', 0, 1.8, TOP); K('open4', .1, 2.4, { z: .4 }); K('open5', '20%', .6, { flag: 0 });
      // Two numbers
      K('num1', 0, .5, { spot: 0, Bl: 0, Bt: 0 }); K('num1', 0, 1.6, { z: 0 }); K('num1', 0, 1.8, D3); K('num1', '30%', .6, { nA: 1 });
      K('num2', '30%', .8, { tri: 1 }); K('num3', 0, .4, { tri: 0 });
      K('num3', '6%', 1, { Am: 1 }); K('num3', '28%', .9, { Am: .1 }); K('num3', '46%', .7, { Am: .5 }); K('num3', '62%', .9, { Ab: 4 }); K('num3', '92%', .9, { Ab: 1 });
      // The runaway point
      K('run1', 0, .01, { Bm: -.5 }); K('run1', 0, .6, { Bt: 1, nA: 0 }); K('run1', '14%', .8, { Bl: 1 }); K('run1', '44%', .7, { spot: 1 }); K('run1', 0, 2.5, TOP); K('run2', 0, .01, { by_: 1 });
      K('run3', 0, 1.7, { d: 1 }); K('run3', '58%', 1.6, { z: .12 });
      K('run5', 0, 2, { d: 2 }); K('run5', .25, 2.2, { z: 1.12 }); K('run6', 0, 2, { d: 3 }); K('run6', .25, 2.2, { z: 2.12 });
      // Close the gap
      K('gap1', 0, 2.2, { d: 1 }); K('gap1', 0, 2.4, { z: 0 }); K('gap1', '42%', .6, { gap: 1 });
      K('gap2', '2%', 1.5, { z: .12 }); K('gap2', '16%', 6.5, { gn: 10 });
      K('gap3', 0, 1.6, { d: 2 }); K('gap3', '58%', .5, { gap: 0 }); K('gap3', '60%', 2, { z: 1.12 });
      K('gap5', '20%', 2, { d: 3 }); K('gap5', '24%', 2.2, { z: 2.12 });
      // Gone
      K('gone1', 0, 3, { d: 5.5 }); K('gone1', 3, .01, { by_: 0, Bm: .5, spot: 0 }); K('gone3', 0, 2, { z: 0 }); K('gone3', 0, .01, { gn: 0 }); K('gone3', '14%', .5, { gap: 1 }); K('gone3', '20%', 3.6, { gn: 9 });
      K('gone5', 0, .4, { gap: 0 }); K('gone5', 0, .01, { sd: -1, d: 4 }); K('gone5', .02, 1.8, { z: 1.12, cx: .9, cy: .62 }); K('gone5', .5, .01, { by_: 1 }); K('gone5', .6, 2, { d: 2 }); K('gone5', .6, .3, { spot: 1 }); K('gone5', '62%', 2, { d: 1, z: .16, cy: .5 });
      K('gone6', 0, .3, { spot: 0, Bl: 0 }); K('gone6', 0, 1.4, { z: .1, cx: .5, cy: .3 }); K('gone6', .4, .01, { by_: 2 }); K('gone6', .9, .4, { Bl: 1, spot: 1, lab: 0 }); K('gone6', .9, 6.2, { th2: 70 }); K('gone6', 7.2, 1.6, { th2: 26.565 });
      // Slide it over
      K('sl1', 0, .5, { spot: 0 }); K('sl1', .1, .01, { by_: 0, Bm: .5 }); K('sl1', 0, 1.4, { z: 0, cx: .08, cy: 0 }); K('sl1', 0, .01, { gn: 9 }); K('sl1', .8, .5, { gap: 1 });
      K('sl1', '52%', .7, { Bb: 4 }); K('sl1', '72%', .6, { Bb: 3 }); K('sl1', '88%', .6, { Bb: 2 });
      K('sl3', 0, .9, { Bb: 1 }); K('sl3', .3, .5, { gap: 0 }); K('sl3', .8, .6, { same: 1 }); K('sl3', '36%', 0, { bx: 1.5, by: 1.75, bp: 1 }); K('sl3', '38%', .5, { bo: 1 }); K('sl3', '44%', 4.5, { bx: 8.2, by: 5.1 });
      K('sl4', 0, .4, { bo: 0 }); K('sl4', '20%', .5, { same: 0 }); K('sl4', '20%', 1.1, { Bb: 4 }); K('sl4', '20%', 0, { gn: 9 }); K('sl4', '52%', .4, { gap: 1 });
      // In disguise
      K('rule1', 0, .4, { gap: 0 }); K('rule1', '20%', 1.1, { Bm: -.5, Bb: 5 }); K('rule1', '30%', .5, { spot: 1 }); K('rule1', '42%', .3, { spot: 0 }); K('rule1', '43%', 1.1, { Bm: .5, Bb: 4 }); K('rule1', '80%', .9, { Bb: 1 }); K('rule1', '92%', .5, { same: 1 });
      K('dis1', 0, .5, { Al: 0, Bl: 0, At: 0, Bt: 0 }); K('dis1', .5, .01, { Am: -2, Ab: 5, Bm: -2, Bb: 5, wA: 1, wB: 1, same: 0 }); K('dis1', .6, .6, { At: 1, Bt: 1 }); K('dis1', 0, 1.6, { z: .045, cx: .1, cy: .13, dist: 26, sx: .215, ty: 3.8 });
      K('dis3', '66%', 1.2, { wA: 0 }); K('dis3', '92%', .7, { Al: 1 }); K('dis4', '64%', 1.2, { wB: 0 }); K('dis4', '92%', .7, { Bl: 1 }); K('dis4', '92%', .7, { same: 1 });
      K('dis6', 0, .5, { Bl: 0, same: 0 }); K('dis6', .1, 1.1, { wB: 1 }); K('dis7', '50%', .01, { Bb: 6 }); K('dis7', '44%', 1.1, { wB: 0 }); K('dis7', '66%', .7, { Bl: 1 }); K('dis7', '80%', .01, { gn: 3 }); K('dis7', '82%', .5, { gap: 1 });
      // Your turn
      K('try1', 0, .4, { Bl: 0, Bt: 0, Al: 0, At: 0, gap: 0 }); K('try1', .45, .01, { Am: 4, Ab: 1, Bm: 4, Bb: -3, gn: 1, wB: 1 }); K('try1', 0, 1.4, { z: .15, cx: .3, cy: .5 }); K('try1', '22%', .6, { At: 1, Al: 1 }); K('try1', '40%', .6, { Bt: 1 });
      K('try2', '76%', 1.1, { wB: 0 }); K('try2', '96%', .7, { Bl: 1 }); K('try3', '46%', .5, { gap: 1 });
      K('end1', 0, .4, { Al: 0, Bl: 0, At: 0, Bt: 0, gap: 0 }); K('end1', .45, .01, { Am: .5, Ab: 1, Bb: 5, by_: 1, sd: 1, d: L4, lab: 1, z: 0, cx: .08, cy: 0, wB: 0 }); K('end1', 0, .01, TOP); K('end1', .5, .6, { Al: 1, Bl: 1, At: 1, Bt: 1, spot: 1 });
      K('end1', 1.3, 6.4, { d: 3 }); K('end1', 1.9, 6.6, { z: 2.12 }); K('end1', 'end', 2, { d: 5 });
    },
    words: function (O) {
      function at(t, h, a, b, c, d) { O(h, COL + 'top:' + t + 'px', a, b, c, d); }
      // The edge of the map
      at(56, hd('Is there always a place where both are true?'), 'open0', .1, 'open1', 0); at(56, hd('Two lighthouses,<br>two beams'), 'open1', .1, 'open1', '58%'); at(56, eA, 'open1', '56%', 'num1', 0); at(130, E(y(), B('0.3') + x() + ' + ' + B('5'), 54), 'open1', '70%', 'num1', 0);
      at(240, hd('On this map, they never cross.'), 'open2', '44%', 'open4', 0); at(350, hd('So is there no such place?') + '<p id="gtxt" style="margin-top:14px"></p>', 'open3', .05, 'open4', 0);
      at(240, hd('They cross 20 steps out') , 'open4', '34%', 'num1', 0); at(340, '<p id="gres"></p>', 'open4', '62%', 'open5', 0); at(350, p('Not crossing on your page proves nothing.'), 'open5', '14%', 'num1', 0); at(450, hd('How can you be sure?'), 'open6', .05, 'num1', 0);
      // Two numbers
      at(56, eA, 'num1', .1, 'num1', '34%'); at(56, ord(1), 'num1', '32%', 'num2', '66%'); at(56, ord(2), 'num2', '63%', 'run1', 0);
      at(230, p('<b>Intercept</b>: where the lighthouse stands. Blue stands at 1.'), 'num1', '62%', 'num3', 0); at(330, p('<b>Slope</b>: where the beam points. ' + '<span style="white-space:nowrap">' + x('1 across') + ', ' + y('0.5 up') + '.</span>'), 'num2', '34%', 'num3', 0);
      at(230, hd('Change the slope: it turns'), 'num3', .1, 'run1', 0); at(345, hd('Change the intercept: it slides'), 'num3', '52%', 'run1', 0);
      // The runaway point
      at(56, eA, 'run1', .1, 'rule1', 0); at(130, live, 'run1', '12%', 'sl1', 0);
      at(240, hd('They cross 4 steps out'), 'run1', '50%', 'run2', 0); at(240, hd('Turn Green towards Blue\'s direction. What will the crossing point do?'), 'run2', '20%', 'run3', 0); at(240, hd('It runs away!'), 'run3', .05, 'run4', 0);
      at(240, far(1), 'run4', '40%', 'run5', '45%'); at(240, far(2), 'run5', '40%', 'run6', '30%'); at(240, far(3), 'run6', '27%', 'gap1', 0); at(500, hd('Why does it run so far?'), 'run7', .05, 'gap1', 0);
      O(lens('lc1'), 'left:614px;top:150px', 'run6', '56%', 'gap1', 0); O(lens('lc2'), 'left:614px;top:150px', 'gone1', '42%', 'gone3', 0);
      // Close the gap
      at(240, hd('Look at the ' + y('gap')), 'gap1', '20%', 'gap2', 0); at(300, p('At the coast, the gap is ' + y('4') + '.'), 'gap1', '62%', 'gap2', 0);
      at(236, wks([['Blue', 'up ' + A('0.5') + ' a step'], ['Green', 'up ' + B('0.1') + ' a step']]), 'gap2', '8%', 'gap3', 0); at(350, hd('The ' + y('gap') + ' closes by 0.4 a step'), 'gap2', '48%', 'gap3', 0); at(462, E(y('4') + ' ÷ 0.4', '10 steps', 48), 'gap2', '72%', 'gap3', 0);
      at(236, wks([['Blue', 'up ' + A('0.5') + ' a step'], ['Green', 'up ' + B('0.46') + ' a step']]), 'gap3', '14%', 'gap4', 0); at(350, hd('Now it closes by only 0.04 a step'), 'gap3', '42%', 'gap4', 0); at(462, E(y('4') + ' ÷ 0.04', '100 steps', 48), 'gap3', '76%', 'gap4', 0);
      at(240, hd('Could it close so slowly that it never gets to 0?'), 'gap4', .05, 'gap5', 0);
      at(240, p('It loses the same bit every step. So it must run out.'), 'gap5', '10%', 'gone1', 0); at(350, hd('Different slopes: they always cross, somewhere'), 'gap5', '64%', 'gone1', 0);
      // Gone
      at(240, hd('The same slope as Blue'), 'gone1', '52%', 'gone2', 0); at(240, hd('Where is the crossing now?'), 'gone2', .05, 'gone3', 0);
      at(240, hd('It\'s gone'), 'gone3', .05, 'gone4', 0); at(300, p('The ' + y('gap') + ' is always 4.'), 'gone3', '16%', 'gone4', 0); at(360, p('The beams are <b>parallel</b>.'), 'gone3', '56%', 'gone4', 0); at(420, hd('No solution'), 'gone3', '84%', 'gone4', 0);
      at(240, hd('What if you turn a little too far?'), 'gone4', .05, 'gone5', 0); at(240, hd('It comes back from the other side'), 'gone5', .05, 'gone6', 0); at(360, p('The lamps shine both ways.'), 'gone5', '38%', 'gone6', 0);
      at(240, hd('Any direction: they cross'), 'gone6', '12%', 'sl1', 0); at(350, hd('Only one direction: no crossing'), 'gone6', '56%', 'sl1', 0);
      // Slide it over
      at(130, E(y(), B('0.5') + x() + ' + ' + B('<span class="lb"></span>'), 54), 'sl1', 0, 'rule1', 0); at(240, hd('Same slope. Now slide Green.'), 'sl1', .2, 'sl2', 0);
      at(240, hd('What happens when the ' + y('gap') + ' is 0?'), 'sl2', .05, 'sl3', 0); at(240, hd('It is the same line'), 'sl3', '8%', 'sl4', 0); at(306, p('Every place is in both lights.'), 'sl3', '46%', 'sl4', 0); at(370, hd('Infinitely many solutions'), 'sl3', '82%', 'sl4', 0);
      at(240, hd('Same slope is not enough'), 'sl4', .1, 'rule1', 0); at(350, p('Look at the <b>intercepts</b> too.'), 'sl4', '60%', 'rule1', 0);
      // In disguise
      at(60, hd('No map needed'), 'rule1', .1, 'dis1', 0); at(150, cases(1), 'rule1', '28%', 'rule1', '56%'); at(150, cases(2), 'rule1', '53%', 'rule1', '92%'); at(150, cases(3), 'rule1', '90%', 'dis1', 0);
      var d1 = E(A('2') + x() + ' + ' + y(), A('5'), 50), d2 = E(B('4') + x() + ' + ' + B('2') + y(), B('10'), 50);
      at(52, d1, 'dis1', '8%', 'try1', 0); at(196, d2, 'dis1', '42%', 'dis6', '70%'); at(390, hd('Are the slopes different?'), 'dis1', '74%', 'dis2', 0);
      at(390, hd('You can\'t tell yet'), 'dis2', .05, 'dis3', 0); at(450, p('The slope is next to ' + x('<i>x</i>') + '<br>only when ' + y('<i>y</i>') + ' is alone.'), 'dis2', '48%', 'dis3', 0);
      at(120, wks([['− 2x', '<span class="m">' + y() + ' = −' + A('2') + x() + ' + ' + A('5') + '</span>']]), 'dis3', '66%', 'try1', 0);
      at(264, wks([['− 4x', '<span class="m">' + B('2') + y() + ' = −' + B('4') + x() + ' + ' + B('10') + '</span>']]), 'dis4', '34%', 'dis6', '70%'); at(318, wks([['÷ 2', '<span class="m">' + y() + ' = −' + B('2') + x() + ' + ' + B('5') + '</span>']]), 'dis4', '70%', 'dis6', '70%');
      at(420, hd('One beam, in disguise'), 'dis5', '40%', 'dis6', 0); at(522, p('Infinitely many solutions'), 'dis5', '82%', 'dis6', 0);
      at(196, E(B('4') + x() + ' + ' + B('2') + y(), '<span class="B" style="border-bottom:5px solid #FFC94D">12</span>', 50), 'dis6', '66%', 'try1', 0); at(420, hd('How many solutions now?'), 'dis6', '40%', 'dis7', 0);
      at(264, wks([['÷ 2', '<span class="m">' + B('2') + x() + ' + ' + y() + ' = ' + B('6') + '</span>']]), 'dis7', '14%', 'try1', 0); at(370, p('<span class="m">2<i>x</i> + <i>y</i></span> can\'t be 5 and 6.'), 'dis7', '62%', 'try1', 0); at(430, hd('No solution'), 'dis7', '88%', 'try1', 0);
      // Your turn
      at(52, E(y(), A('4') + x() + ' + ' + A('1'), 50), 'try1', '14%', 'end1', 0); at(126, E(B('8') + x() + ' − ' + B('2') + y(), B('6'), 50), 'try1', '36%', 'end1', 0); at(230, hd('One, none, or infinitely many?') + '<p style="margin-top:12px"><b>Pause the video now.</b><br>Work it out on paper.</p>', 'try1', '66%', 'try2', 0);
      at(196, wks([['− 8x', '<span class="m">−' + B('2') + y() + ' = −' + B('8') + x() + ' + ' + B('6') + '</span>']]), 'try2', '38%', 'end1', 0); at(250, wks([['÷ −2', '<span class="m">' + y() + ' = ' + B('4') + x() + ' − ' + B('3') + '</span>']]), 'try2', '72%', 'end1', 0);
      at(350, p('Slopes: ' + A('4') + ' and ' + B('4')), 'try3', '8%', 'end1', 0); at(394, p('Intercepts: ' + A('1') + ' and ' + B('−3')), 'try3', '40%', 'end1', 0); at(456, hd('Parallel: no solution'), 'try3', '70%', 'end1', 0);
      at(90, hd('A crossing can hide a long way out'), 'end1', '10%', 'end1', 99); at(210, p('It is only gone when the slopes are <b>exactly</b> the same.'), 'end1', '42%', 'end1', 99); at(320, hd('Don\'t trust the edge of your page. Trust the numbers.'), 'end1', '68%', 'end1', 99);
    },
    draw: function (v, t) {
      if (v.by_ > 1.5) v.Bm = Math.tan(v.th2 * Math.PI / 180); else if (v.by_ > .5) v.Bm = .5 - v.sd * 4 / Math.pow(10, v.d);
      v.t = t; v.sl = v.lab < .5 ? 0 : undefined; if (v.bo > .01 && v.spot > .5) v.boat = 0; v.fx = guess > 0 ? guess : 0; if (!(guess > 0)) v.flag = 0; v.fl = 'your guess'; if (Math.abs(v.Ab - v.Bb) < .001 && v.same < .01 && v.Bl > .5) v.same = .01; P.draw(v);
      // the numbers in the equations move in clean steps
      function q(m, s) { return Beams.num(Math.round(m / s) * s, 3); } function put(c, n) { document.querySelectorAll('.' + c).forEach(function (e) { if (e.textContent !== n) e.textContent = n; }); }
      var m = v.Bm; put('ls', q(m, v.by_ !== 1 ? .1 : v.sd < 0 ? .02 : m < .101 ? .1 : m < .4601 ? .02 : m < .4961 ? .004 : .001)); put('lb', String(Math.round(v.Bb))); put('as', q(v.Am, .1).replace(/^1$/, '')); put('ab', String(Math.round(v.Ab)));
    },
    asks: function (at) { return [
      { t: at('run2', 'end') + .05, to: at('run3', 0), q: 'Green turns slowly, until it points the same way as Blue. What will the crossing point do?', o: ['Stay where it is', 'Come back to the coast', 'Move further and further out', 'Slide up and down the coast'], a: 2, ok: 'Good thinking. Watch it go.', no: 'Picture the two beams getting closer to the same direction. Where do they meet?' },
      { t: at('dis1', 'end') + .05, to: at('dis2', 0), q: '2x + y = 5 and 4x + 2y = 10. Are the slopes different?', o: ['Yes: 2 and 4', 'No, they are the same', 'You can\'t tell yet'], a: 2, ok: 'Right. Something has to happen first.', no: 'Is y alone in these equations? You need that before you can read a slope.' },
      { t: at('try1b', 'end') + .05, to: at('try2', 0), q: 'y = 4x + 1 and 8x − 2y = 6. How many solutions?', o: ['One', 'None', 'Infinitely many'], a: 1, ok: 'Yes. Let\'s check it.', no: 'Get y alone in the second one. Then compare the slopes, and the intercepts.' }]; },
    setGuess: function (g) { guess = g; $('gtxt').innerHTML = !g ? '' : g < 0 ? 'Your guess: they never cross.' : 'Your guess: ' + Beams.big(g) + ' steps out.'; $('gres').innerHTML = !g ? '' : g < 0 ? 'You guessed never. It needed a bigger map.' : Math.abs(g - 20) < 1 ? '<b>Your guess was right.</b>' : 'You guessed ' + Beams.big(g) + ' steps.'; },
    guess: function () { var a = $('gx'); if (a.value === '') { a.focus(); return false; } this.setGuess(Math.max(1, Math.min(2000, Math.round(+a.value)))); return true; }
  });
  $('gn').onclick = function () { U4V.setGuess(-1); $('skip').click(); };
})();
