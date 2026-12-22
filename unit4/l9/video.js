/* The Lesson 9 video: two trays. Player: lib/player.js. Picture: picture.js, scenes.js. Equations: eqs.js. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, T = new Tide($('cv'), { nx: 10, ny: 4, layer: $('layer'), keep: true, alpha: true }), S = L9S(Trays(T)), I = S.at, Q = U4Eq, eq = Q.eq, guess = null, X = '<i class="x">x</i>', Y = '<i class="y">y</i>';
  function sys(top, R, cls) { return ['<div class="big1">' + Q.tab(R, cls) + '</div>', 'left:64px;width:440px;top:' + top + 'px']; }
  U4Player({
    id: 'u4-09', T: T, V: { az: -10, el: 12, sx: .193, sy: 0, scrim: 0, s: 0, op: 0 },
    moves: function (K) {
      function to(id, off, n, sec) { K(id, off, sec || 1.6, { s: I[n] }); }
      function cut(id, off, n) { K(id, off, .25, { op: 0 }); K(id, off + .27, .01, { s: I[n] }); K(id, off + .29, .4, { op: 1 }); }
      K('open1', 0, .01, { s: I.one }); K('open1', .1, .6, { op: 1 }); K('open1', 1, 24, { az: -15 }); to('open2', .1, 'two');
      to('dif1', '25%', 'same', 1.3); to('dif3', .1, 'more', .9); to('dif3', '72%', 'left', 1.5); to('dif4', 0, 'each', 1); to('dif4', 1.05, 'juice', .9); K('dif1', 0, 9, { az: -9 });
      cut('alg1', 0, 'two2'); to('alg3', .6, 'minus', 2.6); to('alg4', 0, 'left2', 1.2); K('alg1', 1, 30, { az: -14 });
      cut('fair1', 0, 'fair'); to('fair1', '22%', 'his', .9); to('fair2', 0, 'inside', .9); to('fair2', '34%', 'lift', 2.6); to('fair3', '45%', 'left3', 1.4); K('fair1', 1, 22, { az: -8 });
      cut('half1', 0, 'gus0'); to('half1', '38%', 'gus', 1.6); to('half3', 0, 'gus2', .8); to('half3', '66%', 'gus3', 1.6);
      cut('back1', 0, 'x5'); cut('back2', 1.6, 'back'); to('back3', .1, 'back2', 1.1); to('back3', '58%', 'back3', 1); to('back4', 0, 'check', 1.3);
      cut('add1', 0, 'lina'); to('add2', .1, 'marcus', 1.4); to('add4', .2, 'sum', 2.2); to('add4', '66%', 'sum2', 1.3); to('add6', '30%', 'sumx', 1.4); K('add1', 1, 34, { az: -14 });
      cut('min1', 0, 'm0'); K('min1', 1, 26, { az: -6 }); to('min3', '24%', 'm1', .5); to('min3', '50%', 'm2', .4); to('min3', '58%', 'm3', .4); to('min3', '66%', 'm4', .4); to('min4', '36%', 'mL', 1.6); to('min4', '84%', 'mE', 1.2);
      cut('how1', 0, 'two2'); cut('how1', 4.1, 'marcus'); K('how1', 0, 2, { az: -11 });
      cut('try1', 0, 't0'); to('try3', .2, 't1', 1.8); to('try3', '48%', 't2', 1.1); to('try3', '80%', 't3', 1); to('try4', 0, 't4', 1.3);
      cut('end1', 0, 'inside'); to('end1', 1.2, 'lift', 2.2); cut('end2', 0, 'n0');
    },
    words: function (O) {
      function hd(t, i, a, u, b, top) { O('<p class="hd">' + t + '</p>', 'left:64px;width:440px;top:' + (top || 64) + 'px', i, a, u, b); } function p(t, top, i, a, u, b) { O('<p>' + t + '</p>', 'left:64px;width:430px;top:' + top + 'px', i, a, u, b); }
      function s(top, R, i, a, u, b, c) { var q = sys(top, R, c); O(q[0], q[1], i, a, u, b); }
      hd('Two orders', 'open1', .3, 'open3', 0); p('Priya pays 23 SAR.', 134, 'open1', '60%', 'open3', 0); p('Yousef pays 13 SAR.', 178, 'open2', '60%', 'open3', 0);
      hd('What does one juice cost?', 'open3', '40%', 'dif1', 0); p('Look at the two trays.', 170, 'open3', '70%', 'dif1', 0);
      hd('What is the same?', 'dif1', .1, 'dif2', '55%'); p('1 juice and 2 doughnuts', 134, 'dif1', '55%', 'dif2', '55%'); hd('Why did Priya<br>pay more?', 'dif2', '62%', 'dif3', 0);
      hd('What is different?', 'dif3', .1, 'alg1', 0); p('2 more juices', 134, 'dif3', '18%', 'alg1', 0); p('10 SAR more', 178, 'dif3', '58%', 'alg1', 0); p('<b>2 juices cost 10 SAR.</b>', 240, 'dif3', '78%', 'alg1', 0); p('<b>1 juice costs 5 SAR.</b>', 284, 'dif4', .3, 'alg1', 0); O('<p id="gtxt"></p>', 'left:64px;width:430px;top:350px', 'dif4', '40%', 'alg1', 0);
      p(X + ' is the price of one juice.', 64, 'alg1', '17%', 'alg3', 0); p(Y + ' is the price of one doughnut.', 108, 'alg1', '40%', 'alg3', 0); s(176, [{ a: 3, b: 2, c: 23, col: 'A' }], 'alg1', '68%', 'fair1', 0); s(238, [{ a: 1, b: 2, c: 13, col: 'B' }], 'alg2', .4, 'fair1', 0); s(238, [{ op: '−', html: '' }], 'alg3', 0, 'fair1', 0); s(300, [{ a: 2, b: 0, c: 10, ln: 1 }], 'alg3', '86%', 'fair1', 0);
      hd('Take away', 'alg3', 0, 'alg4', 0); hd('Elimination', 'alg4', '50%', 'alg5', 0); hd('Are you allowed<br>to do that?', 'alg5', '55%', 'fair1', 0);
      hd('Why is it fair?', 'fair1', .2, 'fair4', 0); p('Yousef\'s things: 13 SAR', 134, 'fair1', '26%', 'fair2', 0); p('Yousef\'s coins: 13 SAR', 178, 'fair1', '50%', 'fair2', 0); p('Off the tray: 13 SAR of food', 134, 'fair2', '26%', 'fair4', 0); p('Off the pile: 13 coins', 178, 'fair2', '62%', 'fair4', 0); p('<b>Both sides lose the same.</b>', 240, 'fair3', .2, 'fair4', 0); s(290, [{ a: 2, b: 0, c: 10 }], 'fair3', '76%', 'fair4', 0);
      hd('Not magic', 'fair4', .1, 'half1', 0); p('The ' + Y + ' cancelled because it was <b>the same on both trays</b>.', 134, 'fair4', '36%', 'half1', 0);
      s(56, [{ a: 3, b: 2, c: 23, col: 'A' }, { op: '−', a: 1, b: 2, c: 13, col: 'B' }], 'half1', .3, 'back1', 0); s(180, [{ a: 2, b: 0, c: 23, ln: 1 }], 'half1', '82%', 'half3', '66%'); hd('What did Gus forget?', 'half2', .1, 'half3', 0, 270); p('He took 13 SAR of food and <b>no money</b>.', 270, 'half3', '10%', 'back1', 0); s(180, [{ a: 2, b: 0, c: 10, ln: 1 }], 'half3', '74%', 'back1', 0); p('<b>Take away the whole order.</b>', 372, 'half3', '80%', 'back1', 0);
      s(56, [{ html: Q.M(X + ' = 5') }], 'back1', .2, 'add1', 0); hd('Finished?', 'back1', '45%', 'back2', 0, 150); p('We still need ' + Y + '. Go back to one order.', 134, 'back2', .2, 'back3', 0); s(134, [{ html: Q.M('5 + <span class="y">2y</span> = <span class="B">13</span>') }], 'back3', .2, 'add1', 0); s(196, [{ html: Q.M('<span class="y">2y</span> = 8') }], 'back3', '46%', 'add1', 0); s(258, [{ html: Q.M(Y + ' = 4') }], 'back3', '78%', 'add1', 0);
      p('<b>Check both</b>', 344, 'back4', .1, 'add1', 0); p('5 + 8 = 13 <span class="tick">✓</span>', 388, 'back4', '20%', 'add1', 0); p('15 + 8 = 23 <span class="tick">✓</span>', 432, 'back4', '46%', 'add1', 0); hd('(5, 4)', 'back4', '74%', 'add1', 0, 494);
      s(56, [{ a: 2, b: 2, c: 18, col: 'A' }], 'add1', '58%', 'min1', 0); s(118, [{ a: 4, b: -2, c: 12, col: 'B' }], 'add2', '76%', 'min1', 0); hd('How could you make the doughnuts cancel?', 'add3', '52%', 'add4', 0, 220); s(118, [{ op: '+', html: '' }], 'add4', .1, 'min1', 0); p('2 doughnuts fill 2 gaps.<br>That makes 0.', 280, 'add4', '40%', 'add5', 0); p('Every tray brings its own coins. So it is fair.', 280, 'add5', '30%', 'min1', 0); s(180, [{ a: 6, b: 0, c: 30, ln: 1 }], 'add6', 0, 'min1', 0); p('<b>' + X + ' = 5</b>', 380, 'add6', '60%', 'min1', 0);
      s(56, [{ a: 2, b: 3, c: 22, col: 'A' }], 'min1', '30%', 'how1', 0); s(118, [{ a: 2, b: -1, c: 6, col: 'B' }], 'min1', '58%', 'how1', 0); s(118, [{ op: '−', html: '' }], 'min1', '88%', 'how1', 0); hd('How many doughnuts apart?', 'min2', '62%', 'min3', 0, 220); p('What must Marcus add, to have the same as Priya?', 220, 'min3', .1, 'min4', 0); hd('4 apart, not 2', 'min3', '76%', 'min4', 0, 320);
      p('Taking away a minus<br>means adding.', 268, 'min4', .1, 'how1', 0); O('<div class="big1">' + Q.M('<span class="y">3y</span> − (<span class="y">−y</span>) = <span class="y">4y</span>') + '</div>', 'left:64px;width:440px;top:350px', 'min4', '26%', 'how1', 0); s(180, [{ a: 0, b: 4, c: 16, ln: 1 }], 'min4', '66%', 'how1', 0); p('<b>' + Y + ' = 4</b>', 424, 'min4', '86%', 'how1', 0);
      hd('Look first', 'how1', .1, 'try1', 0); O('<div class="rule"><p>The same in both<br><b>Take away</b></p><p>' + Q.M('<span class="y">2y</span>, <span class="y">2y</span>') + '</p></div>', 'left:64px;width:420px;top:140px', 'how1', '24%', 'try1', 0); O('<div class="rule"><p>Opposite<br><b>Add</b></p><p>' + Q.M('<span class="y">2y</span>, <span class="y">−2y</span>') + '</p></div>', 'left:64px;width:420px;top:264px', 'how1', '64%', 'try1', 0);
      s(56, [{ a: 3, b: 2, c: 19, col: 'A' }], 'try1', '20%', 'end1', 0); s(118, [{ a: 1, b: -2, c: 1, col: 'B' }], 'try1', '62%', 'end1', 0); hd('Add, or take away?', 'try2', .1, 'try3', 0, 220); p('Then find ' + X + ' and ' + Y + ' on paper.', 280, 'try2', '45%', 'try3', 0);
      s(118, [{ op: '+', html: '' }], 'try3', '30%', 'end1', 0); s(180, [{ a: 4, b: 0, c: 20, ln: 1 }], 'try3', '66%', 'end1', 0); s(242, [{ a: 1, b: 0, c: 5 }], 'try3', '86%', 'end1', 0); s(304, [{ a: 0, b: 1, c: 2 }], 'try4', '40%', 'end1', 0); p('15 + 4 = 19 <span class="tick">✓</span>', 390, 'try4', '52%', 'end1', 0); p('5 − 4 = 1 <span class="tick">✓</span>', 434, 'try4', '76%', 'end1', 0); hd('(5, 2)', 'try4', '92%', 'end1', 0, 494);
      hd('You make it cancel', 'end1', .1, 'end2', 0); p('The same: take away.', 134, 'end1', '20%', 'end2', 0); p('Opposite: add.', 178, 'end1', '46%', 'end2', 0); p('<b>Things and coins,<br>every time.</b>', 236, 'end1', '74%', 'end2', 0);
      s(56, [{ a: 2, b: 1, c: 11, col: 'A' }, { a: 3, b: 2, c: 18, col: 'B' }], 'end2', .1, 'end2', 99); hd('What if nothing matches?', 'end2', .3, 'end2', 99, 210); p('Next: Lesson 10', 320, 'end2', '70%', 'end2', 99);
    },
    draw: function (v) { S.draw(v.s, { op: v.op }); },
    asks: function (at) { return [
      { t: at('half2', 'end') + .05, to: at('half3', 0), q: 'Gus writes 2x = 23. What did he forget?', o: ['To take away the coins', 'To take away the doughnuts', 'To take away another juice', 'Nothing'], a: 0, ok: 'Yes. The tray lost 13 SAR of food, but the pile lost nothing.', no: 'Compare the two sides of his order. What came off each one?' },
      { t: at('min2', 'end') + .05, to: at('min3', 0), q: 'One tray has 3 doughnuts. The other has given 1 back. How far apart are they?', o: ['2', '3', '4', '5'], a: 2, ok: 'Yes. 1 to fill the gap, and 3 more.', no: 'Count up from the lower tray. First, fill the gap.' },
      { t: at('try2', 'end') + .05, to: at('try3', 0), q: '3x + 2y = 19 and x − 2y = 1. What is the solution?', o: ['(5, 2)', '(9, −4)', '(2, 5)', '(6, 0.5)'], a: 0, ok: 'Yes. 15 + 4 = 19, and 5 − 4 = 1.', no: 'Test your pair in both equations. The first number is x.' }]; },
    setGuess: function (g) { guess = g; $('gtxt').innerHTML = g == null ? '' : 'Your guess was ' + g + ' SAR.'; },
    guess: function () { var q = $('gx').value; if (q === '') { $('gx').focus(); return false; } this.setGuess(Math.max(0, Math.min(99, Math.round(+q)))); return true; }
  });
})();
