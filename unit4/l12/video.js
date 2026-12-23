/* The Lesson 12 video: one herd, two counts. Player: lib/player.js. Picture: picture.js. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var T = new Tide($('cv'), { nx: 14, ny: 10, layer: $('layer'), keep: true, alpha: true }), P = Herd(T), guess = null;
  function x(q) { return '<span class="x">' + q + '</span>'; } function y(q) { return '<span class="y">' + q + '</span>'; } function A(q) { return '<span class="A">' + q + '</span>'; } function B(q) { return '<span class="B">' + q + '</span>'; }
  function E(l, r, z) { return '<div class="eq"' + (z ? ' style="font-size:' + z + 'px"' : '') + '><span class="m">' + l + ' = ' + r + '</span></div>'; }
  var c = x('c'), o = y('b'), OK = '<b class="B">✓</b>', COL = 'left:64px;width:424px;', eH = E(c + ' + ' + o, A('10'), 58), eL = E(B('4') + c + ' + ' + B('2') + o, B('28'), 58);
  function hd(h) { return '<p class="hd">' + h + '</p>'; } function p(h) { return '<p>' + h + '</p>'; } function by(t) { return '<p class="by">' + t + '</p>'; }
  var LIST = [[Herd.line('camel', 4, 'ostrich', 6), { camel: 4, ostrich: 2 }, 'heads', 'legs'], [Herd.line('adult', 4, 'student', 6), { adult: 25, student: 10 }, 'tickets', 'SAR'], null, [Herd.line('coin2', 7, 'coin1', 5), { coin1: 1, coin2: 2 }, 'coins', 'SAR']];

  U4Player({
    id: 'u4-12', T: T,
    V: { hill: 0, water: 0, dots: 0, floor: 0, az: 0, el: 31, dist: 32, tx: 7, ty: 4.6, th: .7, sx: .19, sy: 0, scrim: 0,
      hd: 1, vv: 28, cloth: 1, pair: 0, air: 0, join: 0, up: 1, lit: 1, low: 0, hop: 0, gw: 7.7, gd: 6.3,
      gt: 0, m: 0, go: 0, k: 0, bd: 1, cu: 0, cs: 1, cl: 4, ol: 2, tl: 0, tw: 0, many: 0, pp: 0, pay: 0, ext: 0, cut: 0, tag: 0, who: 0, rw: 0, rg: 0, r1: 0, r2: 0, rs: 0, ia: 0, tr: 0, tm: 0, ak: 0 },
    moves: function (K) {
      var HERD = { az: 0, el: 31, dist: 32, ty: 4.6, th: .7, gw: 7.7, gd: 6.3 }, GATE = { az: -24, el: 14, dist: 24, ty: 4.2, th: 2.35, gw: 6, gd: 4.6 }, ROWS = { az: 0, el: 33, dist: 34.5, ty: 4.6, th: 1.1, gw: 7.7, gd: 7 }, TRIP = { az: 0, el: 25, dist: 31.5, ty: 4.2, th: 1.4, gw: 8, gd: 4.2 }, NEAR = { az: 0, el: 12, dist: 16.5, ty: 4, th: 1.75, gw: 4.3, gd: 3.2 };
      K('open1', 0, .1, { az: -9, el: 24 }); K('open1', .1, 7, { az: 0, el: 31 });
      // On two legs
      K('two1', '64%', 1.6, { air: 1, pair: 1 });
      K('two1', 'end+.3', .5, { ia: 1 }); K('two7', 0, .4, { ia: 0 }); K('two7', 0, .9, { join: 1 }); K('two7', .8, 1.1, { cloth: 0 }); K('two7', '62%', .4, { hop: 1 }); K('two7', 'end+.7', .5, { hop: 0 });
      K('two8', '10%', .9, { up: 0, lit: 0 });
      // Two counters
      K('gate2', 0, .5, { hd: 0 }); K('gate2', 0, 1.3, GATE); K('gate2', .5, .7, { gt: 1 });
      K('gate4', 0, 1.3, { m: 1, go: 1 }); K('gate4', '42%', 1.3, { m: 2 }); K('gate5', 0, 4.6, { m: 10 }); K('gate5', 4.7, .2, { go: 0 });
      K('gate5b', 0, .5, { gt: 0 }); K('gate5b', 0, 1.3, ROWS); K('gate5b', .5, .7, { rw: 1 }); K('gate5b', '56%', .5, { rg: 1 }); K('gate7', '26%', 1.1, { r1: 1 }); K('gate7b', '20%', 1.1, { r2: 1 });
      // The same story
      K('same1', 0, .5, { rw: 0, r1: 0, r2: 0, rg: 0 }); K('same1', 0, 1.3, HERD); K('same1', .5, .7, { hd: 1 });
      K('same2', '30%', .8, { up: 1, low: 1 }); K('same3', '22%', .7, { low: 0 }); K('same3', '48%', .7, { lit: 1 });
      K('same4', '70%', .5, { lit: 0 }); K('same5', 0, .7, { up: 0 }); K('same5', '50%', .4, { hop: 1 }); K('same5', 'end+.4', .4, { hop: 0 });
      // Three and a half camels
      K('same6', 0, .5, { hd: 0 }); K('same6', 0, 1.3, ROWS); K('same6', .5, .7, { rw: 1, rg: 1 }); K('same6', '34%', .8, { r1: 1, r2: 1 }); K('same6', '50%', 0, { rs: 1 }); K('same6', .7, 0, { cloth: 1, pair: 0, air: 0, join: 0, vv: 27, up: 1, lit: 1 });
      K('half1', 0, .5, { rw: 0, rg: 0, r1: 0, r2: 0 }); K('half1', 0, 1.3, HERD); K('half1', .5, .7, { hd: 1 }); K('half2', '30%', .4, { ia: 1 }); K('odd1', 0, .3, { ia: 0 });
      K('half2', 0, 1.2, { pair: 1, air: 1 }); K('half2', '45%', 1, { join: 1 });
      // Strange animals
      K('odd1', 0, .5, { hd: 0 }); K('odd1', 0, 1.3, NEAR); K('odd1', .5, .7, { cu: 1 });
      K('odd3', 0, .3, { cs: .1 }); K('odd3', .3, 0, { cl: 2, ol: 4 }); K('odd3', .32, .5, { cs: 1, tl: 1 });
      K('odd4', 0, .3, { cs: .1, tl: 0 }); K('odd4', .3, 0, { cl: 4, ol: 2 }); K('odd4', .32, .5, { cs: 1 });
      K('odd5', '58%', .3, { cs: .1 }); K('odd5', '62%', 0, { ol: 1 }); K('odd5', '63%', .5, { cs: 1, tl: 1 });
      // Twice as many
      K('twi1', 0, .5, { cu: 0, tl: 0 }); K('twi1', 0, 1.3, Object.assign({}, HERD, { dist: 23, ty: 4.2, gw: 5.2, gd: 4.6 })); K('twi1', .5, .1, { tw: 1 }); K('twi1', .7, .8, { many: 1 });
      K('twi4', '18%', 1.3, HERD); K('twi4', '24%', 1.6, { many: 3 });
      // No legs at all
      K('play1', 0, .5, { tw: 0 }); K('play1', 0, 1.3, GATE); K('play1', .45, 0, { k: 1, m: 0, bd: 0 }); K('play1', .5, .7, { gt: 1 });
      K('play2', 0, .5, { bd: 1 }); K('play1', '90%', 0, { ak: 1 }); K('play2b', .1, 0, { ak: 0 }); K('play3', '10%', 4.4, { m: 10, go: 1 }); K('play3', 'end', .2, { go: 0 });
      K('play4', 0, .5, { gt: 0 }); K('play4', 0, 1.3, HERD); K('play4', .5, .7, { pp: 1 }); K('play4', '30%', .9, { pay: 1 }); K('play4', '40%', .4, { tag: 1 });
      K('play5', 0, 1.1, { ext: 1, cut: 1 }); K('play5', '45%', .8, { who: 1 });
      K('play6', 0, .5, { pp: 0, tag: 0 }); K('play6', 0, 1.3, TRIP); K('play6', .5, .7, { tr: 1 }); K('play6', '46%', 2.4, { tm: 3 }); K('play6', '80%', 1.7, { tm: 5 });
      // Your turn
      K('try1', 0, .5, { tr: 0 }); K('try1', 0, 1.3, GATE); K('try1', .5, 0, { k: 3, m: 0, bd: 0 }); K('try1', .55, .7, { gt: 1 });
      K('try3', 0, .5, { bd: 1 }); K('try3', '10%', 5, { m: 12, go: 1 }); K('try3', 'end+.5', .1, { go: 0 });
      K('end1', 0, .5, { gt: 0 }); K('end1', 0, 1.3, HERD); K('end1', .5, 0, { vv: 28, cloth: 0, up: 0, lit: 0, join: 1 }); K('end1', .5, .7, { hd: 1 }); K('end1', '66%', .5, { hop: 1 });
    },
    words: function (O) {
      function at(t, h, a, b, c, d) { O(h, COL + 'top:' + t + 'px', a, b, c, d); }
      // Behind the cloth
      at(56, hd('What is behind the cloth?'), 'open1', .1, 'open2', 0); at(170, p('Some ' + x('camels') + ', and some ' + y('ostriches') + '.'), 'open1', '42%', 'open2', 0);
      at(56, '<div class="big2">' + A('10') + ' heads</div>', 'open2', '16%', 'gate1', 0); at(130, '<div class="big2">' + B('28') + ' legs</div>', 'open2', '56%', 'gate1', 0);
      at(240, hd('How many camels?') + '<p id="gtxt" style="margin-top:14px"></p>', 'open3', .05, 'two1', 0);
      // On two legs
      at(240, p('You could guess and check.'), 'two1', .1, 'two1', '46%'); at(240, hd('Everybody, stand on two legs!'), 'two1', '50%', 'two2', 0); at(240, hd('How many legs are on the ground?'), 'two2', .05, 'two3', 0);
      at(240, p('On the ground:') + E('10 × 2', '20', 52), 'two3', '20%', 'two8', 0); at(366, p('In the air:') + E(B('28') + ' − 20', B('8'), 52), 'two4', '14%', 'two8', 0); at(496, hd('Whose are they?'), 'two4', '72%', 'two5', 0);
      at(496, p('Only a camel has 2 legs to lift.'), 'two5', '38%', 'two6', 0); at(496, hd('How many camels is that?'), 'two6', .05, 'two7', 0);
      at(496, hd(x('4 camels') + '<br>' + y('6 ostriches')), 'two7', '6%', 'two8', 0); at(616, '<p id="gres"></p>', 'two7', '50%', 'two8', 0);
      at(240, hd('No algebra at all'), 'two8', .1, 'gate1', 0); at(310, p('What does it look like when you write it down?'), 'two8', '44%', 'gate1', 0);
      // Two counters
      at(56, hd('Name what you don\'t know'), 'gate1', .1, 'gate5', 0); at(160, '<div class="let">' + c + '<span>the number of camels</span></div>', 'gate1', '20%', 'gate5', 0); at(222, '<div class="let">' + o + '<span>the number of birds</span></div>', 'gate1', '38%', 'gate5', 0); at(278, '<p style="font-size:25px">An ' + y('<i>o</i>') + ' would look like a zero.</p>', 'gate1', '66%', 'gate3', '30%');
      at(330, p('One gate, two counters.'), 'gate2', '10%', 'gate3', 0); at(330, hd('A camel walks through. What will green do?'), 'gate3', '38%', 'gate4', 0);
      at(330, p(x('A camel') + ': 1 head, <b>4 legs</b>'), 'gate4', '6%', 'gate5', 0); at(376, p(y('An ostrich') + ': 1 head, <b>2 legs</b>'), 'gate4', '52%', 'gate5', 0);
      at(56, hd('Now all of them'), 'gate5', .1, 'gate5', '52%');
      at(56, by('Counting <b class="A">heads</b>') + eH, 'gate5', '58%', 'same1', 0); at(200, by('Counting <b class="B">legs</b>'), 'gate6', .05, 'same1', 0); at(250, hd('What is the green equation?'), 'gate6', .05, 'gate7', 0);
      at(234, eL, 'gate7b', '58%', 'same1', 0); at(340, p('Camels: 4 legs, ' + c + ' times: ' + E0(B('4') + c)), 'gate7', '10%', 'gate8', 0); at(390, p('Ostriches: 2 legs, ' + o + ' times: ' + E0(B('2') + o)), 'gate7b', '6%', 'gate8', 0);
      at(350, hd('One herd,<br>two questions,<br>two equations'), 'gate8', '4%', 'same1', 0); at(500, p('This is <b>a system</b>.'), 'gate8', '66%', 'same1', 0);
      // The same story
      at(56, wk('legs', E(B('4') + c + ' + ' + B('2') + o, B('28'), 50)), 'same1', 0, 'half1', 0); at(126, wk('heads × 2', E(A('2') + c + ' + ' + A('2') + o, A('20'), 50)), 'same1', '24%', 'same2', '40%'); at(126, wk('heads × 2', E(B('2') + c + ' + ' + B('2') + o, B('20'), 50)), 'same2', '34%', 'half1', 0);
      at(236, hd('What does this one count?'), 'same1', '74%', 'same2', 0); at(236, p('2 legs for every animal: the legs <b>on the ground</b>.'), 'same2', .1, 'same3', 0);
      at(206, '<div class="rule"></div>' + wk('take away', E(B('2') + c, B('8'), 50)), 'same3', '24%', 'half1', 0); at(296, p('The legs <b>in the air</b>.'), 'same3', '54%', 'same4', 0);
      at(296, wk('', E(c, '4', 50)), 'same4', '4%', 'half1', 0); at(366, wk('', E(o, '6', 50)), 'same4', '22%', 'half1', 0); at(466, hd('There are ' + x('4 camels') + ' and ' + y('6 ostriches') + '.'), 'same5', '44%', 'half1', 0); at(576, p('4 + 6 = 10 heads ' + OK), 'same6', '18%', 'half1', 0); at(618, p('16 + 12 = 28 legs ' + OK), 'same6', '52%', 'half1', 0);
      // Three and a half camels
      at(56, '<div class="big2">' + A('10') + ' heads</div>', 'half1', '34%', 'odd1', 0); at(130, '<div class="big2">' + B('27') + ' legs</div>', 'half1', '54%', 'odd1', 0); at(240, hd('Can Gus be right?'), 'half1', '78%', 'half2', 0);
      at(240, E(B('27') + ' − 20', B('7'), 52), 'half2', '12%', 'odd1', 0); at(320, E(B('7') + ' ÷ 2', '3.5', 52), 'half2', '48%', 'odd1', 0); at(416, hd('Half a camel?'), 'half2', '72%', 'half3', 0); at(416, hd('Does it make sense?') + '<p style="margin-top:12px">You can\'t have half a camel. Gus must count again.</p>', 'half3', '38%', 'odd1', 0);
      // Strange animals
      at(56, by('Our herd') + eL, 'odd1', .1, 'odd3', '20%'); at(200, by('Gus writes') + E(B('2') + c + ' + ' + B('4') + o, B('28'), 58), 'odd1', '44%', 'odd4', 0);
      at(56, by('Our herd') + eL, 'odd3', '20%', 'twi1', 0); at(360, hd('What do his animals look like?'), 'odd2', .05, 'odd3', 0); at(360, hd('He swapped the numbers'), 'odd3', '56%', 'odd4', 0); at(460, p('The number in front says how many legs each one has.'), 'odd3', '64%', 'odd4', 0);
      at(200, by('Gus tries again') + E(B('4') + c + ' + ' + o, B('28'), 58), 'odd4', .1, 'twi1', 0); at(360, hd('What is wrong this time?'), 'odd4', '66%', 'odd5', 0);
      at(360, p(B('4') + c + ' is a number of <b>legs</b>.'), 'odd5', .1, 'odd6', 0); at(406, p(o + ' is a number of <b>birds</b>.'), 'odd5', '34%', 'odd6', 0); at(360, hd('Every part must count the same thing'), 'odd6', '32%', 'twi1', 0);
      // Twice as many
      at(56, hd('A sentence to be careful with'), 'twi1', .1, 'twi1', '42%');
      at(56, hd('There are twice as many ' + x('camels') + ' as ' + y('ostriches') + '.'), 'twi1', '40%', 'play1', 0);
      at(330, p(c + ' is the number of camels.<br>' + o + ' is the number of birds.'), 'twi1', '60%', 'twi3', 0);
      at(226, '<div class="ab">' + E('2' + c, o, 52) + '<i>or</i>' + E(c, '2' + o, 52) + '</div>', 'twi2', .05, 'twi3', 0); at(236, E('2' + c, o, 52), 'twi3', 0, 'twi5', 0); at(312, p('"2 camels, 1 ostrich"?<br>But ' + c + ' is a <b>number</b>.'), 'twi3', '26%', 'twi4', 0);
      at(312, p('Try ' + E2(o, '3') + ' and ' + E2(c, '6') + '.'), 'twi4', '20%', 'twi5', 0); at(362, '<p class="tst">2 × 6 = 3 ? <b class="no">No</b></p>', 'twi4', '50%', 'twi5', 0); at(440, E(c, '2' + o, 52), 'twi4', '64%', 'twi5', 0); at(516, '<p class="tst">6 = 2 × 3 ? <b class="yes">Yes</b></p>', 'twi4', '72%', 'twi5', 0);
      at(226, E(c, '2' + o, 52), 'twi5', 0, 'play1', 0); at(300, by('9 heads') + E(c + ' + ' + o, A('9'), 52), 'twi5', '26%', 'play1', 0); at(414, wk('swap', E('2' + o + ' + ' + o, A('9'), 46)), 'twi5', '50%', 'play1', 0); at(474, wk('', E('3' + o, A('9'), 46)), 'twi5', '62%', 'play1', 0); at(546, hd(y('3 ostriches') + ', ' + x('6 camels')), 'twi5', '76%', 'play1', 0);
      // No legs at all
      at(56, hd('10 tickets for 160 SAR'), 'play1', '16%', 'play3', 0); at(166, p(x('Adult') + ': 25 SAR'), 'play1', '66%', 'play3', 0); at(210, p(y('Student') + ': 10 SAR'), 'play1', '84%', 'play3', 0); at(300, hd('What will the two counters count?'), 'play2', .05, 'play2b', 0); at(300, '<div class="let">' + x('a') + '<span>the number of adults</span></div>', 'play2b', '44%', 'play3', 0); at(360, '<div class="let">' + y('s') + '<span>the number of students</span></div>', 'play2b', '72%', 'play3', 0);
      var a = x('a'), s = y('s');
      at(56, by('Counting <b class="A">tickets</b>') + E(a + ' + ' + s, A('10'), 54), 'play3', '6%', 'play6', 0); at(190, by('Counting <b class="B">riyals</b>') + E(B('25') + a + ' + ' + B('10') + s, B('160'), 54), 'play3', '42%', 'play6', 0);
      at(330, p('Everybody pays 10:') + E('10 × 10', '100', 46), 'play4', '34%', 'play6', 0); at(440, p('Too little by:') + E(B('160') + ' − 100', B('60'), 46), 'play4', '72%', 'play5', 0);
      at(440, p('15 extra for each adult:') + E(B('60') + ' ÷ 15', '4', 46), 'play5', '4%', 'play6', 0); at(556, hd(x('4 adults') + ', ' + y('6 students')), 'play5', '46%', 'play6', 0);
      at(56, hd('A road trip'), 'play6', .1, 'try1', 0); at(116, p('5 hours, 390 km'), 'play6', '26%', 'try1', 0); at(186, p(x('Highway') + ': 110 km each hour'), 'play6', '46%', 'try1', 0); at(230, p(y('Sand') + ': 30 km each hour'), 'play6', '78%', 'try1', 0);
      at(300, '<div class="let">' + x('h') + '<span>the number of highway hours</span></div>', 'play7', '2%', 'try1', 0); at(358, '<div class="let">' + y('t') + '<span>the number of hours on sand</span></div>', 'play7', '26%', 'try1', 0);
      at(440, E(x('h') + ' + ' + y('t'), A('5'), 50), 'play7', '54%', 'try1', 0); at(510, E(B('110') + x('h') + ' + ' + B('30') + y('t'), B('390'), 50), 'play7', '72%', 'try1', 0);
      // Your turn
      at(56, hd('12 coins,<br>worth 19 SAR'), 'try1', '14%', 'try3', '6%'); at(166, '<div class="let">' + x('x') + '<span>the number of 1 SAR coins</span></div>', 'try1', '56%', 'try3', '6%'); at(224, '<div class="let">' + y('y') + '<span>the number of 2 SAR coins</span></div>', 'try1', '78%', 'try3', '6%');
      at(330, hd('Pause the video now') + '<p style="margin-top:12px">What does each equation count?<br>Write both. Then solve.</p>', 'try2', .05, 'try3', 0);
      at(56, by('Counting <b class="A">coins</b>') + E(x('x') + ' + ' + y('y'), A('12'), 54), 'try3', '12%', 'end1', 0); at(190, by('Counting <b class="B">riyals</b>') + E(x('x') + ' + ' + B('2') + y('y'), B('19'), 54), 'try3', '58%', 'end1', 0);
      at(330, wk('take away', E(y('y'), '7', 48)), 'try4', '4%', 'end1', 0); at(394, wk('', E(x('x'), '5', 48)), 'try4', '26%', 'end1', 0); at(480, hd('5 of the 1 SAR coins, 7 of the 2 SAR coins'), 'try4', '46%', 'end1', 0); at(580, p('5 + 7 = 12 ' + OK + ' &nbsp; 5 + 14 = 19 ' + OK), 'try4', '80%', 'end1', 0);
      at(90, hd('Two unknowns?<br>Ask two questions.'), 'end1', '10%', 'end1', 99); at(230, eH, 'end1', '30%', 'end1', 99); at(304, eL, 'end1', '34%', 'end1', 99); at(420, hd('What is each equation counting?'), 'end1', '44%', 'end1', 99);
      function E0(q) { return '<span class="m">' + q + '</span>'; }
      function wk(l, e) { return '<div class="ln"><small>' + l + '</small>' + e + '</div>'; } function E2(l, r) { return '<span class="m">' + l + ' = ' + r + '</span>'; }
    },
    draw: function (v, t) {
      var L = LIST[Math.round(v.k)]; P.ground(1, v.gw, v.gd);
      if (v.hd > .02) P.hidden({ n: 10, v: Math.round(v.vv), op: v.hd, cloth: v.cloth, pair: v.pair, air: v.air, join: v.join, up: v.up, lit: v.lit, low: v.low, hop: v.hop, odd: v.vv < 27.5 && v.join > .01, tag: v.ia, t: t });
      if (v.rw > .02) P.rows({ c: 4, b: 6, op: v.rw, tag: v.rg, br: [v.r1, v.r2], sum: v.rs, t: t });
      if (v.tr > .02) P.trip({ h: 3, t: 2, p: 110, q: 30, m: v.tm, op: v.tr, board: v.tr, time: t });
      if (v.gt > .02) P.march({ list: L[0], val: L[1], one: L[2], many: L[3], m: v.m, op: v.gt, go: v.go > .5, board: v.bd * v.gt, ask: v.ak > .5, t: t });
      if (v.cu > .02) { P.beast('cu', 'camel', 5.2, 4, { s: v.cu * v.cs, legs: Math.round(v.cl), t: t }); P.beast('co', 'ostrich', 8.8, 4, { s: v.cu * v.cs, legs: Math.round(v.ol), t: t, hop: v.ol < 1.5 ? Math.abs(Math.sin(t * 5)) * .35 : 0 }); T.label('cul', Math.round(v.cl) + ' legs', 5.2, 4, 3.15, v.tl * v.cu, 'tag gr'); T.label('col', v.ol < 1.5 ? '1 leg' : Math.round(v.ol) + ' legs', 8.8, 4, 3.9, v.tl * v.cu, 'tag gr'); }
      if (v.tw > .02) P.twice({ k: 3, many: v.many, op: v.tw, t: t });
      if (v.pp > .02) P.people({ n: 10, c: 4, big: 25, small: 10, op: v.pp, pay: v.pay, ext: v.ext, cut: v.cut, tag: v.tag * v.pp, who: v.who, t: t });
    },
    asks: function (at) { return [
      { t: at('half1', 'end') + .05, to: at('half2', 0), q: 'Gus counts 10 heads and 27 legs. Can he be right?', o: ['Yes', 'No, there are too few legs', 'No, one leg is left over'], a: 2, ok: 'Good thinking. Watch the legs.', no: 'Put everybody on two legs. How many are left in the air? Can camels lift that many?' },
      { t: at('twi2', 'end') + .05, to: at('twi3', 0), q: 'There are twice as many camels as ostriches. b is the number of birds. Which equation is right?', o: ['2c = b', 'c = 2b'], a: 1, ok: 'You passed the trap. Here is why.', no: 'Try it with numbers. If there are 3 ostriches, how many camels are there?' },
      { t: at('try2', 'end') + .05, to: at('try3', 0), q: '12 coins are worth 19 SAR. x is the number of 1 SAR coins, and y is the number of 2 SAR coins. Which system is right?', o: ['x + y = 19<br>x + 2y = 12', 'x + y = 12<br>x + 2y = 19', 'x + y = 12<br>2x + y = 19', 'x + y = 12<br>x + y = 19'], a: 1, ok: 'Yes. One counts coins, the other counts riyals.', no: 'Which number is a number of coins? And how much is each y coin worth?' }]; },
    setGuess: function (g) { guess = g; $('gtxt').innerHTML = g == null ? '' : 'Your guess: ' + g + '.'; $('gres').innerHTML = g == null ? '' : g === 4 ? '<b>Your guess was right.</b>' : 'You guessed ' + g + '.'; },
    guess: function () { var a = $('gx'); if (a.value === '') { a.focus(); return false; } this.setGuess(Math.max(0, Math.min(10, Math.round(+a.value)))); return true; }
  });
})();
