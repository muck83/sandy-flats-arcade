/* The Lesson 5 video: each equation is directions for a walker, and the trail it leaves is every answer to that equation.
   Player: lib/player.js. Picture: picture.js. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var T = new Tide($('cv'), { nx: 8, ny: 8, layer: $('layer'), keep: true, alpha: true }), R = Trails(T, 0, 0), guess = null;
  function x(q) { return '<span class="x">' + (q || 'x') + '</span>'; } function y(q) { return '<span class="y">' + (q || 'y') + '</span>'; } function A(q) { return '<span class="A">' + q + '</span>'; } function B(q) { return '<span class="B">' + q + '</span>'; }
  function E(l, r) { return '<div class="eq"><span class="m">' + l + ' = ' + r + '</span></div>'; }
  function ord(m, b, c, n) { // the equation with its two orders marked
    return '<div class="ord ' + (c === 'B' ? 'gr' : '') + '">' + y() + '<span class="g"></span>=<span class="g"></span><span class="k"><span class="' + c + '">' + m + '</span>' + x() + (n > 1 ? '<small>climb</small>' : '') + '</span><span class="g"></span>+<span class="g"></span><span class="k"><span class="' + c + '">' + b + '</span>' + (n ? '<small>start</small>' : '') + '</span></div>';
  }
  var OK = '<span class="tick">✓</span>', NO = '<span class="cross">✗</span>', COL = 'left:64px;width:440px;';
  var eA = E(y(), A('2') + x() + ' + ' + A('1')), eB = E(x() + ' + ' + y(), B('7'));
  function small(h) { return h.replace('class="eq"', 'class="eq" style="font-size:46px"'); }
  U4Player({
    id: 'u4-05', T: T,
    V: { hill: 0, water: 0, dots: 0, dotOp: 1, floor: .9, az: -24, el: 38, dist: 22.5, tx: 4, ty: 3.8, th: 0, sx: .17, sy: 0, scrim: 0,
      Am: 2, Ab: 1, Ac: 1, Ax: 0, Ag: 0, Aw: 0, At: 0, As: 0, Al: 0, Ad: 0, Bm: -1, Bb: 7, Bc: 1, Bx: 0, Bg: 0, Bw: 0, Bt: 0, Bs: 0, Bl: 0, Bd: 0,
      Gm: 1, Gb: 2, Gx: 0, Gt: 0, ax: 0, nm: 0, pt: 0, px: 0, py: 0, leg: 0, want: 0, fine: 0, fineOp: 1, sum: 0, meet: 0, mx: 2, my: 5, guess: 0, ed: 0, half: 0, lA: 1, lAx: 4.5, lAy: 2.5, lB: 0, lBx: 5, lBy: 3 },
    moves: function (K) {
      var D3 = { az: -18, el: 40, dist: 21.8, tx: 4, ty: 3.8, sx: .17 }, TOP = { az: 0, el: 89.9, dist: 21.6, tx: 4, ty: 3.72, sx: .19 };
      function plus(a, b) { return Object.assign({}, a, b); }
      // Where do you walk?
      K('open1', 0, .1, { floor: .9 }); K('open1', 0, 14, { az: -14, el: 38 });
      K('open3', 0, .6, { lA: 0 }); K('open3', 0, 1.4, { dots: 1 }); K('open3', '62%', .7, { ax: 1, nm: 1 }); K('open3', '58%', 0, { px: 0, py: 0 });
      K('open4', 0, .3, { pt: 1, leg: 1 }); K('open4', '4%', 1, { px: 3 }); K('open4', '24%', 1.1, { py: 4 }); K('open4', 'end', .6, { pt: 0, nm: 0 });
      // Start, then climb
      K('walk1', 0, .8, { lA: 1, dotOp: .35 }); K('walk1', 0, 5, { az: -18, el: 40, dist: 21.8 });
      K('walk3', '62%', 2, { lAx: 0, lAy: 1 }); K('walk3', '88%', .01, { lA: 0, Aw: 1 });
      K('walk3', '88%', .5, { Ad: 1 }); K('walk4', '5%', .4, { As: 1, Al: 1, At: 1 }); K('walk4', '18%', 4.6, { Ax: 1 });
      K('walk5', 0, 2.2, { Ax: 2 }); K('walk5', '46%', 2, { Ax: 3 }); K('walk5', '92%', 1, { Al: 0, As: .45, Ag: 1 });
      // What is the trail?
      K('tr1', 0, .1, { Ag: 1, leg: 0 }); K('tr1', 0, .5, { As: 0, Ad: 0, Aw: 0, Ax: 3.5 }); K('tr1', 0, 1.6, { el: 50, az: -10, dist: 22.5 }); K('tr1', 0, .1, { px: 3, py: 7 }); K('tr1', '26%', .5, { pt: 1 });
      K('tr2', '6%', 1.2, { py: 4 }); K('tr3', '20%', .6, { want: 1 }); K('tr4', 0, .5, { pt: 0, want: 0, dotOp: 0 }); K('tr4', 0, .1, { fine: 0 });
      K('tr4', '6%', .5, { half: 1 }); K('tr4', '58%', 2.2, { half: 4 }); K('tr5', 0, 1, { fineOp: 0, dotOp: .8 }); K('tr5', '30%', 1, { Ad: 1 }); K('tr5', '44%', 2, { dotOp: 0 });
      // Mixed up
      K('mix1', 0, .8, { At: .35, Ad: 0 }); K('mix1', '30%', 2.6, { Gx: 6 }); K('mix1', '30%', .2, { Gt: 1 });
      K('mix2', 0, .1, { px: 3, py: 5 }); K('mix2', '4%', .4, { pt: 1 }); K('mix2', '62%', .5, { want: 1 }); K('mix2', '62%', .4, { At: 1 });
      K('mix3', 0, .5, { pt: 0, want: 0 }); K('mix3', '34%', .8, { Gt: 0 });
      // No directions yet
      K('sum1', 0, .7, { At: 0, dotOp: .35, lB: 1 }); K('sum1', 0, 1.8, { az: -14, el: 44, dist: 23.4, tx: 4.5, sx: .18 }); K('sum3', 0, 1.2, { lBx: 0, lBy: 7 }); K('sum3', 1.2, .01, { lB: 0, Bw: 1 }); K('sum3', 1.2, .7, { sum: 1, Bd: 1 });
      K('sum5', 0, .4, { Bs: 1, Bl: 1, Bt: 1 }); K('sum5', '4%', 2.4, { Bx: 1 }); K('sum5', '52%', .5, { Bl: 0 }); K('sum5', '52%', 5.4, { Bx: 7 });
      K('sum6', 0, .6, { Bw: 0 }); K('sum6', '3%', .01, { Bx: 7 });
      K('sum7', 0, .6, { sum: 0, Bs: 0, Bt: 0, Bd: 0 }); K('sum7', '26%', .5, { ed: 1 }); K('sum7', '52%', .5, { ed: 2 }); K('sum7', '66%', .01, { Bg: 1, Bx: 0 }); K('sum7', '70%', 1.6, { Bx: 7 }); K('sum7', '69%', .1, { Bt: 1 });
      // Two trails
      K('two1', 0, .5, { ed: 0, Bt: 0 }); K('two1', 0, 1.6, D3); K('two1', .6, .01, { Ax: 0, Bx: 0, Ag: 0, Bg: 0 }); K('two1', '14%', .6, { Aw: 1 }); K('two1', '58%', .6, { Bw: 1 }); K('two2', .1, .6, { guess: 1 });
      K('two3', 0, .3, { At: 1, Bt: 1, As: 1, Bs: 1 }); K('two3', 0, 2.2, { Ax: 1, Bx: 1 }); K('two3', '52%', 2, { Ax: 2, Bx: 2 }); K('two3', '86%', .7, { meet: 1 });
      K('two4', 0, .5, { As: 0, Bs: 0 }); K('two4', 0, .01, { Ag: 1, Bg: 1 }); K('two4', .1, 3.4, { Ax: 3.5, Bx: 7 }); K('two4', '10%', 3, TOP); K('two4', '34%', .6, { Aw: 0, Bw: 0 }); K('two4', 0, 1, { guess: 0, dotOp: 0 });
      // Prove it
      K('chk1', 0, 1.2, { At: .6, Bt: .6 }); K('chk2', 0, .8, { At: 1, Bt: 1 }); K('chk3', 0, .1, { px: 3, py: 4 }); K('chk3', '18%', .5, { pt: 1, meet: 0 }); K('chk4', '30%', .6, { want: 1 });
      // Awkward walkers
      K('frac1', 0, .6, { pt: 0, want: 0, At: 0, Bt: 0 }); K('frac1', .7, .01, { Am: .5, Ab: 1, Ax: 0, Ag: 0, Bm: 0, Bb: 3, Bx: 0, Bg: 0, mx: 4, my: 3 }); K('frac1', .1, 1.8, { az: -14, el: 46, dist: 21.8, ty: 3.8, sx: .17 }); K('frac1', 1, .6, { Aw: 1, dotOp: .35 });
      K('frac1', '48%', .3, { As: 1, Al: 1, At: 1, Ad: 1 }); K('frac1', '50%', 2.6, { Ax: 1 }); K('frac2', '4%', 2, { Ax: 2 });
      K('frac3', 0, .5, { At: 0, As: 0, Al: 0, Ad: 0, Aw: 0 }); K('frac3', .55, .01, { Ax: 0, Ac: 2 }); K('frac3', .6, .5, { Aw: 1, As: 1, Al: 1, At: 1, Ad: 1 }); K('frac3', '18%', 2.4, { Ax: 2 }); K('frac3', '60%', 4, { Ax: 8 });
      K('flat1', 0, .6, { Aw: 0, As: 0, Al: 0, Ad: 0, At: 0 }); K('flat1', '20%', .6, { Bw: 1 });
      K('flat2', 0, .3, { Bt: 1 }); K('flat2', 0, .01, { Bg: 1 }); K('flat2', '4%', 3.6, { Bx: 8 }); K('flat3', 0, .8, { At: 1, Bw: 0 }); K('flat3', '12%', .7, { meet: 1 }); K('flat3', 0, 1.8, { el: 60, az: -6 });
      // Your turn
      K('try1', 0, .5, { At: 0, Bt: 0, meet: 0 }); K('try1', .6, .01, { Am: 3, Ab: 1, Ax: 0, Ac: 1, Ag: 0, Bm: -1, Bb: 5, Bx: 0, Bg: 0, mx: 1, my: 4 }); K('try1', .6, 1.6, D3);
      K('try2', 0, .5, { Aw: 1, Bw: 1 }); K('try2', '50%', .3, { At: 1, Bt: 1, As: 1, Bs: 1 }); K('try2', '56%', 2.2, { Ax: 1, Bx: 1 }); K('try2', '86%', .6, { meet: 1 });
      K('try3', 0, .5, { As: 0, Bs: 0 }); K('try3', 0, .01, { Ag: 1, Bg: 1 }); K('try3', .1, 2.6, { Ax: 2.33, Bx: 5 }); K('try3', '30%', .6, { Aw: 0, Bw: 0 });
      K('end1', 0, .5, { At: 0, Bt: 0, meet: 0 }); K('end1', .55, .01, { Am: 2, Ab: 1, Ax: 0, Bm: -1, Bb: 7, Bx: 0, mx: 2, my: 5 }); K('end1', .6, .5, { Aw: 1, Bw: 1, At: 1, Bt: 1 }); K('end1', .7, 5.4, { Ax: 3.5, Bx: 7 }); K('end1', '62%', 1, { meet: 1 }); K('end1', '40%', .7, { Aw: 0, Bw: 0 }); K('end1', 0, 9, { az: -8, el: 42 });
    },
    words: function (O, at) {
      // Where do you walk?
      O(eA.replace('class="eq"', 'class="eq" style="font-size:78px"'), COL + 'top:150px', 'open1', '30%', 'open3', 0);
      O('<p class="hd">How can this tell you where to walk?</p>', COL + 'top:300px', 'open2', .1, 'open3', 0);
      O('<p class="hd">Every place is a pair of numbers</p>', COL + 'top:64px', 'open3', '20%', 'walk1', 0);
      O('<p>' + x('<b>x</b>') + ' is how far across</p>', COL + 'top:190px', 'open3', '64%', 'walk1', 0); O('<p>' + y('<b>y</b>') + ' is how far up</p>', COL + 'top:236px', 'open3', '84%', 'walk1', 0);
      O('<p class="hd">3 across, 4 up:</p><div class="eq"><span class="m">(' + x('3') + ', ' + y('4') + ')</span></div>', COL + 'top:320px', 'open4', '14%', 'walk1', 0);
      // Start, then climb
      O(ord(2, 1, 'A', 0), COL + 'top:56px', 'walk1', .1, 'walk3', '56%'); O(ord(2, 1, 'A', 1), COL + 'top:56px', 'walk3', '53%', 'walk4', '30%'); O(ord(2, 1, 'A', 2), COL + 'top:56px', 'walk4', '27%', 'tr1', 0);
      O('<p class="hd">Two orders for Blue</p><p style="margin-top:14px">1. Where to start<br>2. How far to climb for each step</p>', COL + 'top:200px', 'walk1', '36%', 'walk2', 0);
      O('<p class="hd">Which number is the start?</p>', COL + 'top:200px', 'walk2', .05, 'walk3', 0);
      O('<p>At the start, ' + x('<i>x</i>') + ' = 0:</p>', COL + 'top:210px', 'walk3', '22%', 'walk4', 0); O(small(E(y(), A('2') + '(' + x('0') + ') + ' + A('1'))) + small(E(y(), '1')), COL + 'top:250px', 'walk3', '34%', 'walk4', 0);
      O('<p class="hd">Start at 1</p>', COL + 'top:210px', 'walk4', .1, 'tr1', 0); O('<p class="hd"><span class="x">1 across</span>, <span class="y">2 up</span></p>', COL + 'top:266px', 'walk4', '66%', 'tr1', 0);
      O('<table class="tx"><tr><th class="x"><i>x</i></th><td>0</td><td>1</td></tr><tr><th class="y"><i>y</i></th><td>1</td><td>3</td></tr></table>', COL + 'top:370px', 'walk4', 'end', 'walk5', '30%');
      O('<table class="tx"><tr><th class="x"><i>x</i></th><td>0</td><td>1</td><td>2</td></tr><tr><th class="y"><i>y</i></th><td>1</td><td>3</td><td>5</td></tr></table>', COL + 'top:370px', 'walk5', '27%', 'walk5', '78%');
      O('<table class="tx"><tr><th class="x"><i>x</i></th><td>0</td><td>1</td><td>2</td><td>3</td></tr><tr><th class="y"><i>y</i></th><td>1</td><td>3</td><td>5</td><td>7</td></tr></table>', COL + 'top:370px', 'walk5', '74%', 'tr1', 0);
      // What is the trail?
      O(eA, COL + 'top:56px', 'tr1', .1, 'mix1', 0);
      O('<table class="chk"><tr><td>(3, 7)</td><td>7 = 2(3) + 1</td><td class="t">' + OK + '</td></tr></table>', COL + 'top:180px', 'tr1', '58%', 'tr5', 0);
      O('<table class="chk"><tr><td>(3, 4)</td><td>4 = 2(3) + 1</td><td class="t">?</td></tr></table>', COL + 'top:240px', 'tr2', '30%', 'tr3', .3); O('<table class="chk"><tr><td>(3, 4)</td><td>4 = 2(3) + 1</td><td class="t">' + NO + '</td></tr></table>', COL + 'top:240px', 'tr3', 0, 'tr5', 0);
      O('<p class="hd">Is it still true?</p>', COL + 'top:330px', 'tr2', '60%', 'tr3', 0);
      O('<p>Half steps: <span class="x">½ across</span>, <span class="y">1 up</span></p>', COL + 'top:340px', 'tr4', '18%', 'tr5', 0); O('<p>Smaller steps: no gaps</p>', COL + 'top:390px', 'tr4', '66%', 'tr5', 0);
      O('<p class="hd">The trail is <span class="A">every pair</span> that makes the equation true</p>', COL + 'top:190px', 'tr5', '28%', 'mix1', 0); O('<p>On the trail: true.<br>Off the trail: false.</p>', COL + 'top:370px', 'tr5', '72%', 'mix1', 0);
      // Mixed up
      O(eA, COL + 'top:56px', 'mix1', .1, 'sum1', 0); O('<p class="hd">Mixed up?</p>', COL + 'top:180px', 'mix1', .1, 'mix3', 0); O('<p>Start at 2, climb 1</p>', COL + 'top:240px', 'mix1', '45%', 'mix3', 0);
      O('<p>At ' + x('<i>x</i>') + ' = 3 the red trail says 5</p>', COL + 'top:320px', 'mix2', '22%', 'mix3', 0); O('<p>The equation: 2(3) + 1 = 7</p>', COL + 'top:366px', 'mix2', '66%', 'mix3', 0);
      O('<p class="hd">Start: the number alone</p>', COL + 'top:200px', 'mix3', '40%', 'sum1', 0); O('<p class="hd">Climb: the number next to ' + x('<i>x</i>') + '</p>', COL + 'top:310px', 'mix3', '66%', 'sum1', 0);
      // No directions yet
      O(eB, COL + 'top:56px', 'sum1', '10%', 'two1', 0); O('<p>It does not say where to start. It only gives the total.</p>', COL + 'top:160px', 'sum1', '45%', 'sum2', 0);
      O('<p class="hd">When ' + x('<i>x</i>') + '&nbsp;is&nbsp;0, how far up is Green?</p>', COL + 'top:170px', 'sum2', .1, 'sum3', 0); O('<p class="hd">Start at 7</p>', COL + 'top:170px', 'sum3', .1, 'sum4', 0);
      O('<p class="hd">1 step right. What happens to ' + y('<i>y</i>') + '?</p>', COL + 'top:170px', 'sum4', .1, 'sum5', 0);
      O('<p class="hd">' + x('1 more') + ', so ' + y('1 less') + '</p><p style="margin-top:12px">The total is always 7.</p>', COL + 'top:170px', 'sum5', '30%', 'sum6', 0);
      O('<p>Take ' + x('<i>x</i>') + ' from both sides:</p>', COL + 'top:170px', 'sum6', '16%', 'sum7', 0); O(E(y(), '−' + x() + ' + ' + B('7')), COL + 'top:212px', 'sum6', '34%', 'sum7', 0); O('<p>Start at 7.</p><p>Climb −1: that is 1 down.</p>', COL + 'top:320px', 'sum6', '60%', 'sum7', 0);
      O('<p class="hd">Or use the two edges</p>', COL + 'top:170px', 'sum7', .1, 'two1', 0); O('<p>' + x('<i>x</i>') + ' = 0 gives ' + y('<i>y</i>') + ' = 7</p>', COL + 'top:240px', 'sum7', '28%', 'two1', 0); O('<p>' + y('<i>y</i>') + ' = 0 gives ' + x('<i>x</i>') + ' = 7</p>', COL + 'top:286px', 'sum7', '50%', 'two1', 0); O('<p>Join them.</p>', COL + 'top:332px', 'sum7', '72%', 'two1', 0);
      // Two trails
      O(eA, COL + 'top:52px', 'two1', .3, 'frac1', 0); O(eB, COL + 'top:126px', 'two1', .5, 'frac1', 0);
      O('<p>' + A('<b>Blue</b>') + ': start at 1, 2 up</p>', COL + 'top:226px', 'two1', '34%', 'two3', 0); O('<p>' + B('<b>Green</b>') + ': start at 7, 1 down</p>', COL + 'top:268px', 'two1', '74%', 'two3', 0);
      O('<p class="hd">Where will their trails cross?</p><p id="gtxt" style="margin-top:12px"></p>', COL + 'top:350px', 'two2', .1, 'two3', 0);
      O('<table class="tx"><tr><th class="x"><i>x</i></th><td>0</td><td>1</td></tr><tr><th class="A">' + 'Blue' + '</th><td>1</td><td>3</td></tr><tr><th class="B">Green</th><td>7</td><td>6</td></tr></table>', COL + 'top:240px', 'two3', '14%', 'two3', '80%');
      O('<table class="tx"><tr><th class="x"><i>x</i></th><td>0</td><td>1</td><td class="w">2</td></tr><tr><th class="A">Blue</th><td>1</td><td>3</td><td class="w">5</td></tr><tr><th class="B">Green</th><td>7</td><td>6</td><td class="w">5</td></tr></table>', COL + 'top:240px', 'two3', '76%', 'two4', 0); O('<p id="gres"></p>', COL + 'top:430px', 'two3', '88%', 'two4', 0);
      O('<p>' + A('<b>Blue trail</b>') + ': every answer to the first equation</p>', COL + 'top:226px', 'two4', '42%', 'chk1', 0); O('<p>' + B('<b>Green trail</b>') + ': every answer to the second</p>', COL + 'top:318px', 'two4', '72%', 'chk1', 0);
      O('<p class="hd">Why is this place special?</p>', COL + 'top:420px', 'two5', .1, 'two6', 0); O('<p class="hd">On both trails: both are true</p>', COL + 'top:420px', 'two6', '16%', 'chk1', 0); O('<p>The <b>solution</b> is (2, 5)</p>', COL + 'top:530px', 'two6', '76%', 'chk1', 0);
      // Prove it
      O('<p class="hd">Check it in both</p>', COL + 'top:230px', 'chk1', '66%', 'frac1', 0);
      O('<table class="chk"><tr><td>(2, 5)</td><td>5 = 2(2) + 1</td><td class="t">' + OK + '</td></tr></table>', COL + 'top:300px', 'chk2', '36%', 'frac1', 0); O('<table class="chk"><tr><td style="color:transparent">(2, 5)</td><td>2 + 5 = 7</td><td class="t">' + OK + '</td></tr></table>', COL + 'top:352px', 'chk2', '64%', 'frac1', 0);
      O('<table class="chk"><tr><td>(3, 4)</td><td>3 + 4 = 7</td><td class="t">' + OK + '</td></tr></table>', COL + 'top:430px', 'chk3', '40%', 'frac1', 0); O('<p><b>Is one tick enough?</b></p>', COL + 'top:496px', 'chk3', '76%', 'chk4', 0);
      O('<table class="chk"><tr><td style="color:transparent">(3, 4)</td><td>4 = 2(3) + 1</td><td class="t">' + NO + '</td></tr></table>', COL + 'top:482px', 'chk4', '50%', 'frac1', 0); O('<p>You need <b>both</b> ticks.</p>', COL + 'top:556px', 'chk4', '84%', 'frac1', 0);
      // Awkward walkers
      O(E(y(), A('½') + x() + ' + ' + A('1')), COL + 'top:56px', 'frac1', '8%', 'try1', 0);
      O('<p class="hd">1 across, ½ up</p>', COL + 'top:180px', 'frac1', '62%', 'frac3', 0); O('<p>It lands between the lines.<br><b>What could you do instead?</b></p>', COL + 'top:250px', 'frac2', '30%', 'frac3', 0);
      O('<p class="hd">Take 2 steps at once:<br><span class="x">2 across</span>, <span class="y">1 up</span></p>', COL + 'top:180px', 'frac3', '8%', 'flat1', 0); O('<p>Same trail. Easy corners.</p>', COL + 'top:290px', 'frac3', '62%', 'flat1', 0);
      O(E(y(), B('3')), COL + 'top:130px', 'flat1', '14%', 'try1', 0); O('<p class="hd">No ' + x('<i>x</i>') + '. How will Green walk?</p>', COL + 'top:240px', 'flat1', '50%', 'flat2', 0);
      O('<p class="hd">Start at 3, never climb</p>', COL + 'top:240px', 'flat2', '20%', 'flat3', 0);
      O('<table class="chk"><tr><td>(4, 3)</td><td>3 = ½(4) + 1</td><td class="t">' + OK + '</td></tr></table>', COL + 'top:240px', 'flat3', '30%', 'try1', 0); O('<table class="chk"><tr><td style="color:transparent">(4, 3)</td><td>3 = 3</td><td class="t">' + OK + '</td></tr></table>', COL + 'top:292px', 'flat3', '72%', 'try1', 0);
      // Your turn
      O(E(y(), A('3') + x() + ' + ' + A('1')), COL + 'top:52px', 'try1', '16%', 'end1', 0); O(E(x() + ' + ' + y(), B('5')), COL + 'top:126px', 'try1', '44%', 'end1', 0); O('<p class="hd">Where do they cross?</p><p style="margin-top:12px">Sketch it on paper. Then check.</p>', COL + 'top:240px', 'try1', '78%', 'try2', 0);
      O('<p>' + A('<b>Blue</b>') + ': start at 1, 3 up</p>', COL + 'top:226px', 'try2', '6%', 'end1', 0); O('<p>' + B('<b>Green</b>') + ': start at 5, 1 down</p>', COL + 'top:268px', 'try2', '36%', 'end1', 0);
      O('<table class="chk"><tr><td>(1, 4)</td><td>4 = 3(1) + 1</td><td class="t">' + OK + '</td></tr></table>', COL + 'top:340px', 'try3', '24%', 'end1', 0); O('<table class="chk"><tr><td style="color:transparent">(1, 4)</td><td>1 + 4 = 5</td><td class="t">' + OK + '</td></tr></table>', COL + 'top:392px', 'try3', '58%', 'end1', 0);
      O('<p class="hd">An equation is directions</p>', COL + 'top:110px', 'end1', '8%', 'end1', 99); O('<p>Its trail is <b>all</b> of its answers.</p>', COL + 'top:230px', 'end1', '38%', 'end1', 99); O('<p>Where two trails cross is the answer they <b>share</b>.</p>', COL + 'top:300px', 'end1', '64%', 'end1', 99);
    },
    draw: function (v, t) {
      v.pn = '(' + Math.round(v.px) + ', ' + Math.round(v.py) + ')'; v.lAw = (4.5 - v.lAx) * .9; v.lBw = (5 - v.lBx) * .9;
      v.fine = v.half; v.gx = guess && guess[0]; v.gy = guess && guess[1]; v.g = guess ? v.guess * (guess[0] === 2 && guess[1] === 5 ? 1 - v.meet : 1) : 0; R.draw(v);
      if (v.ed > .01) { v.pt = Math.min(1, v.ed); R.draw({ pt: v.pt, px: 0, py: 7, Aw: 0, Bw: 0 }); if (v.ed > 1) R.beam('e2', 7, 0, v.ed - 1); }
    },
    asks: function (at) { return [
      { t: at('walk2', 'end') + .05, to: at('walk3', 0), q: 'y = 2x + 1. Which number tells Blue where to start?', o: ['2', '1', 'x', '3'], a: 1, ok: 'Yes. Let\'s see why.', no: 'At the start, no steps are taken, so x is 0. What is left?' },
      { t: at('two2', 'end') + .05, to: at('two3', 0), q: 'Blue: start at 1, 2 up each step. Green: start at 7, 1 down each step. Where will they cross?', o: ['(1, 3)', '(2, 5)', '(3, 4)', '(5, 2)'], a: 1, ok: 'Good thinking. Watch them walk.', no: 'Count the steps for both walkers. Are they in the same place?' },
      { t: at('try1', 'end') + .05, to: at('try2', 0), q: 'y = 3x + 1 and x + y = 5. Where do they cross?', o: ['(1, 4)', '(2, 3)', '(4, 1)', '(0, 5)'], a: 0, ok: 'Yes. Both ticks.', no: 'Put the two numbers into both equations. Do you get two ticks?' }]; },
    setGuess: function (g) { guess = g; $('gtxt').innerHTML = g ? 'Your guess: (' + g[0] + ', ' + g[1] + ')' : ''; $('gres').innerHTML = !g ? '' : g[0] === 2 && g[1] === 5 ? '<b>Your guess was right.</b>' : 'Your guess was (' + g[0] + ', ' + g[1] + ').'; },
    guess: function () { var a = $('gx'), b = $('gy'); if (a.value === '') { a.focus(); return false; } if (b.value === '') { b.focus(); return false; } this.setGuess([Math.max(0, Math.min(8, Math.round(+a.value))), Math.max(0, Math.min(8, Math.round(+b.value)))]); return true; }
  });
})();
