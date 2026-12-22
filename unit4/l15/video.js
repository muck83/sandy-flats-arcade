/* The Lesson 15 video: two offers, two ramps of money, and the place where the advice changes.
   Player: lib/player.js. Picture: picture.js. The unit's old pictures: cameos.js. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, C = Tide.COL;
  var T = new Tide($('cv'), { nx: 12, ny: 4, layer: $('layer'), keep: true, alpha: true }), P = Deals(T, 12), vote = null;
  function sp(c) { return function (q) { return '<span class="' + c + '">' + q + '</span>'; }; } var x = sp('x'), y = sp('y'), A = sp('A'), B = sp('B'), V = sp('V');
  function E(l, r, z) { return '<div class="eq" style="font-size:' + (z || 56) + 'px"><span class="m">' + l + ' = ' + r + '</span></div>'; }
  function hd(h) { return '<p class="hd">' + h + '</p>'; } function p(h) { return '<p>' + h + '</p>'; } function by(t) { return '<p class="by">' + t + '</p>'; }
  function wk(l, e) { return '<table class="wk mv"><tr><td>' + l + '</td><td>' + e + '</td></tr></table>'; }
  function offer(c, n, a, b) { return '<div class="offer ' + c + '"><h3>' + n + '</h3><p>' + a + '</p><p>' + b + '</p></div>'; }
  var COL = 'left:64px;width:424px;', Y = '<i class="y">y</i>', eJ = E(Y, x('10x') + ' + ' + A('80')), eP = E(Y, x('20x')), DOT = [956, 284]; // DOT: where the crossing sits in the last shot
  var D3 = { az: -7, el: 7, dist: 31.5, tx: 7.5, ty: 2, th: 3.4, sx: .195, flat: 0, back: 0, hs: Deals.HS }, FL = { az: 0, el: 0, dist: 30.5, tx: 7.2, ty: 2, th: 3.55, sx: .2, flat: 1, back: 1, hs: .035 }, PIPE = { az: 0, el: 9, dist: 27, tx: 6, ty: 2, th: 3.6, sx: .19, flat: 0, back: 0 };
  function plus() { return Object.assign.apply(null, [{}].concat([].slice.call(arguments))); }

  U4Player({
    id: 'u4-15', T: T,
    V: plus(PIPE, { hill: 0, water: 0, dots: 0, floor: 0, sy: 0, scrim: 0, pipe: 1,
      Ab: 80, Am: 10, Bb: 0, Bm: 20, Cb: 120, Cm: 10, cop: 0, bop: 1, u: 10, hs: Deals.HS, day: -1.01, lane: 0, tow: 1, rib: 0, ride: 0, nm: 0, cost: 1, fresh: 1, ax: 0,
      gap: 0, gaps: 0, gd: 0, vip: 0, bars: 0, meet: 0, cx: 8, paint: 0, ln: 0, crowd: 0, turn: 0, lina: 0, marc: 0, lt: 0, mt: 0, mx: 12, sv: 0, zm: 0, zc: 0, ph: 0 }),
    moves: function (K) {
      K('open1', 0, 6, { dist: 25.5 });
      // Watch the money
      K('pile1', 0, .6, { pipe: 0 }); K('pile1', .65, 0, plus(D3, { dist: 24, tx: 4.9, th: 2.6 })); K('pile1', .7, .7, { lane: 1, ax: 1 }); K('pile1', '34%', .9, { day: 0 }); K('pile1', '40%', .7, { nm: 1 });
      K('pile2', '8%', .9, { day: 1 }); K('pile2', '30%', .9, { day: 2 }); K('pile2', '46%', .9, { day: 3 });
      K('pile3', '2%', .8, { gaps: 1 });
      K('pile6', '4%', 3.6, { day: 8 }); K('pile6', '52%', .6, { meet: 1 });
      K('pile7', 0, 2.4, { day: 12, gaps: 0 }); K('pile7', 0, 1.8, D3); K('pile7', .6, 1, { rib: 1 });
      // Two equations
      K('alg1', 0, .5, { meet: 0, fresh: 0, bop: 0, lane: 0, nm: 0 }); K('alg1', .2, 1.6, FL); K('alg1', .4, 1, { tow: .1 }); K('alg1', 1.8, .5, { nm: 1 }); K('alg3', '10%', .8, { bop: 1 });
      K('alg4', 0, .5, { bop: 0, nm: 0 }); K('alg5', 0, 1.4, { Ab: 10, Am: 80 }); K('alg6', 0, 1, { Ab: 80, Am: 10, bop: 1 }); K('alg6', 1, .5, { nm: 1, meet: 1, tow: 0 });
      K('alg7', 0, .3, { gd: 0 }); K('alg7', '16%', .4, { gap: 1, meet: 0 }); K('alg7', '26%', 3, { gd: 8 }); K('alg7', '80%', .5, { gap: 0, meet: 1 });
      // The answer changes here
      K('dec1', 0, 1.5, D3); K('dec1', .3, 1, { tow: 1, lane: 1, ln: .15 }); K('dec1', .8, .7, { lina: 1 }); K('dec3', 0, .5, { lina: 0 });
      K('dec4', '14%', .5, { sv: 1 }); K('dec4', '58%', .5, { sv: 2 }); K('dec5', 0, .4, { sv: 0 }); K('dec5', 0, .6, { crowd: 1 }); K('dec5', '8%', 6.6, { turn: 1 }); K('dec5', '8%', 2, { ln: .6 });
      // Same graph, different advice
      K('who1', 0, .5, { crowd: 0, meet: 0, turn: 0 }); K('who1', .2, .6, { ln: .15 }); K('who1', '4%', .6, { lina: 1 }); K('who1', '42%', .6, { marc: 1 });
      K('who2', '4%', .5, { lt: 1 }); K('who2', '30%', .4, { zm: 1 }); K('who2', '52%', .5, { mt: 1 }); K('who2', '70%', .4, { zm: 2 });
      K('who4', 0, .5, { lina: 0, marc: 0, zm: 0, lane: 0, ln: 0, tow: 0 }); K('who4', 0, 1.5, FL); K('who4', '20%', 1.3, { bars: 1 }); K('who4', '30%', .5, { gd: 9 }); K('who4', '42%', .4, { gap: 1 }); K('who4', '74%', 1.2, { gd: 0 });
      // Seven and a half visits
      K('half1', 0, .5, { gap: 0, bars: 0 }); K('half1', '28%', 1.4, { Ab: 75, cx: 7.5 }); K('half1', '40%', .5, { meet: 1 });
      K('half2', 0, 1.6, { dist: 9.4, tx: 7.62, th: 5.25, nm: 0, ax: 0, scrim: 1 }); K('half2', .8, .7, { zc: 1 }); K('half3', '46%', .6, { zc: 2 });
      // The deal for nobody
      K('vip1', 0, .6, { zc: 0, meet: 0, scrim: 0 }); K('vip1', 0, 1.5, D3); K('vip1', '6%', 1, { Ab: 80 }); K('vip1', 1, 0, { cx: 8, day: 12 }); K('vip1', .6, .7, { tow: 1, lane: 1, ax: 1, nm: 1 }); K('vip1', '44%', 1.2, { cop: 1 });
      K('vip3', 0, 1.5, FL); K('vip3', 0, .8, { tow: 0, lane: 0, bop: 0 }); K('vip3', .2, 0, { vip: 1, gd: 0 }); K('vip3', '16%', .4, { gap: 1 }); K('vip3', '24%', 6, { gd: 12 });
      K('lim1', 0, .5, { gap: 0, cop: 0 }); K('lim1', .5, 0, { vip: 0 }); K('lim1', 0, 1.5, D3); K('lim1', .4, .8, { tow: 1, lane: 1, bop: 1, ln: .6 }); K('lim1', .8, .6, { marc: 1, mt: 1 }); K('lim2', '4%', 1.6, { mx: 4 }); K('lim2', '14%', .4, { mt: 2 }); K('lim2', '30%', .5, { zm: 3 });
      // Your turn
      K('try1', 0, .5, { rib: 0, tow: 0, lane: 0, ln: 0, marc: 0, zm: 0, nm: 0, ax: 0 }); K('try1', .6, 0, plus(FL, { Ab: 30, Am: 5, Bb: 0, Bm: 10, cx: 6, hs: .07, ph: 1, back: 0, mt: 0, mx: 12 }));
      K('try3', 0, .6, { back: 1, ax: 1, rib: 1, nm: 1 }); K('try3', '14%', .5, { meet: 1 }); K('try3', '36%', .8, { paint: 1 });
      // The whole unit
      K('uni1', 0, .5, { back: 0, ax: 0, rib: 0, nm: 0, meet: 0, paint: 0 }); K('uni1', .6, 0, plus(D3, { Ab: 80, Am: 10, Bm: 20, cx: 8, ph: 0, day: 12 }));
      K('end1', 0, 1, { rib: 1, tow: 1, nm: 1, lane: 1, ln: .6, crowd: 1, meet: 1 }); K('end1', .6, 2.2, { turn: 1 });
    },
    words: function (O, at) {
      function w(t, h, a, b, c, d) { O(h, COL + 'top:' + t + 'px', a, b, c, d); }
      var J = A('Join') + '<span>: 80 SAR, then 10 a visit</span>', Q = B('Pay') + '<span>: 20 SAR a visit</span>';
      // Which deal is better?
      w(56, hd('A new skate park'), 'open1', .1, 'open3', 0); w(56, hd('Which deal is better?'), 'open3', .05, 'pile1', 0); w(160, '<p id="gtxt"></p>', 'open3', .3, 'open4', 0);
      O(offer('A', 'Join', '<b class="big3">80 SAR</b> once,', 'then 10 SAR a visit'), 'left:540px;top:60px', 'open2', '4%', 'pile1', 0); O(offer('B', 'Pay each time', '<b class="big3">20 SAR</b>', 'a visit, and no fee'), 'left:898px;top:60px', 'open2', '50%', 'pile1', 0);
      w(180, p('"' + A('Join') + '. 10 is less than 20."'), 'open4', '6%', 'pile1', 0); w(240, p('"' + B('Pay') + '. 80 is a lot to lose."'), 'open4', '52%', 'pile1', 0); w(340, hd('It depends.'), 'open5', '34%', 'pile1', 0); w(394, hd('But on what?'), 'open5', '60%', 'pile1', 0);
      // Watch the money
      w(56, '<p class="two">' + J + '<br>' + Q + '</p>', 'pile1', .3, 'alg1', 0); w(166, p('Each note is 10 SAR.'), 'pile1', '10%', 'pile2', 0); w(230, '<p class="key"><i style="background:#35748C"></i>the fee</p>', 'pile1', '40%', 'pile2', 0); O('<p class="key"><i style="background:#ADE3F8"></i><i style="background:#C6EFB7"></i>paid for this visit</p>', 'left:700px;top:60px', 'pile2', .1, 'pile3', 0); O('<p class="key"><i class="e"></i>the gap between the two costs</p>', 'left:700px;top:60px', 'pile3', .1, 'pile7', 0);
      [['visits', A('Join'), B('Pay'), 'gap'], [0, 80, 0, 80], [1, 90, 20, 70], [2, 100, 40, 60], [3, 110, 60, 50]].forEach(function (r, i) { var t = [['pile2', 0], ['pile2', .1], ['pile2', '18%'], ['pile2', '40%'], ['pile2', '58%']][i]; w(160 + i * 50, '<table class="tb4' + (i ? '' : ' h') + '"><tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr></table>', t[0], t[1], 'pile6', 0); });
      w(440, hd('Why does the gap get smaller?'), 'pile3', '58%', 'pile4', 0); w(440, p('Paying climbs 20. Joining climbs 10. The gap closes by <b>10</b> a visit.'), 'pile4', .1, 'pile5', 0); w(440, hd('When will it be gone?'), 'pile5', .05, 'pile6', 0);
      w(170, p('A gap of 80 that closes by 10:') + E('80 ÷ 10', '8', 56), 'pile6', .1, 'pile7', 0); w(330, hd('Break-even point'), 'pile6', '70%', 'pile7', 0); w(384, p('8 visits, 160 SAR'), 'pile6', '76%', 'pile7', 0);
      w(180, hd(B('Green') + ' is higher now.'), 'pile7', .4, 'pile8', 0); w(240, hd('Is it the better deal?'), 'pile7q', .05, 'pile8', 0); w(180, hd('Higher means you paid more.'), 'pile8', '10%', 'alg1', 0); w(300, hd('Look for the lower ramp.'), 'pile8', '56%', 'alg1', 0);
      // Two equations
      w(56, '<p>' + x('<i class="m">x</i>') + ' : the number of visits</p><p>' + y('<i class="m">y</i>') + ' : the total cost in SAR</p>', 'alg1', .1, 'alg2', 0); w(176, hd('What is the equation for joining?'), 'alg1', '55%', 'alg2', 0);
      w(56, by('Join') + eJ, 'alg2', '50%', 'alg6', '14%'); w(176, p('Start at ' + A('80') + '. Climb ' + x('10') + ' a visit.'), 'alg2', .1, 'alg4', 0); w(256, by('Pay each time') + eP, 'alg3', '56%', 'alg4', 0); w(376, p('Start at 0. Climb ' + x('20') + ' a visit.'), 'alg3', .1, 'alg4', 0);
      w(220, by('Gus writes') + E(Y, x('80x') + ' + ' + A('10')), 'alg4', '40%', 'alg6', 0); w(350, hd('What would he pay?'), 'alg4', '72%', 'alg5', 0); w(350, hd('80 SAR for every visit!'), 'alg5', .1, 'alg6', 0); w(460, p('You only join once,<br>so the 80 has no ' + x('<i class="m">x</i>') + '.'), 'alg5', '56%', 'alg6', 0);
      w(56, wk('equal', E(x('20x'), x('10x') + ' + ' + A('80'), 38)), 'alg6', '30%', 'dec1', 0); w(126, wk('− ' + x('10x'), E(x('10x'), A('80'), 38)), 'alg6', '78%', 'dec1', 0);
      w(216, p('The gap closes by ' + x('10') + ' a visit,<br>and it starts at ' + A('80') + '.'), 'alg7', '30%', 'dec1', 0); w(320, wk('÷ 10', E(x('x'), '8', 38)), 'alg7', '82%', 'dec1', 0);
      // The answer changes here
      w(56, by('Lina asks') + hd('"Which offer should I choose?"'), 'dec1', .1, 'dec3', 0); w(220, by('You say') + E('', '', 1).replace(/<span.*span>/, '<span class="m" style="font-size:60px">"(8, 160)"</span>'), 'dec1', '60%', 'dec3', 0); w(380, hd('Does that help her?'), 'dec2', .05, 'dec3', 0);
      w(56, hd('The crossing is where the answer <span style="text-decoration:underline">changes</span>.'), 'dec3', '30%', 'dec5', 0); w(230, hd('Test each side'), 'dec4', .1, 'dec5', 0);
      [['h', ['visits', A('Join'), B('Pay')], '10%'], ['', [3, '110', '*60'], '34%'], ['', [12, '+200', '240'], '78%']].forEach(function (r, i) { w(290 + i * 54, '<table class="tb4 ' + r[0] + '" style="width:330px"><tr>' + r[1].map(function (c) { c = String(c); return '<td' + (c[0] === '*' ? ' class="lo"' : c[0] === '+' ? ' class="loA"' : '') + '>' + c.replace(/^[*+]/, '') + '</td>'; }).join('') + '</tr></table>', 'dec4', r[2], 'dec5', 0); });
      w(56, hd('Now it helps:'), 'dec5', .1, 'who1', 0); [['b', 'Fewer than 8 visits?<br><b class="B">Pay each time.</b>', '20%'], ['a', 'More than 8 visits?<br><b class="A">Join.</b>', '52%'], ['w', 'Exactly 8? <b>No difference.</b>', '78%']].forEach(function (r, i) { w(132 + i * 100, '<div class="adv"><p class="' + r[0] + '">' + r[1] + '</p></div>', 'dec5', r[2], 'who1', 0); });
      w(420, '<p id="gres"></p>', 'dec5', '86%', 'who1', 0);
      // Same graph, different advice
      w(56, hd('Lina: 3 visits'), 'who1', '4%', 'who4', 0); w(200, hd('Marcus: 12 visits'), 'who1', '36%', 'who4', 0); w(344, hd('What do you tell them?'), 'who1', '70%', 'who2', 0);
      w(106, p(B('<b>Pay each time.</b>') + ' You save 50 SAR.'), 'who2', '6%', 'who4', 0); w(250, p(A('<b>Join.</b>') + ' You save 40 SAR.'), 'who2', '56%', 'who4', 0); w(344, p('Same two equations.<br>Two people, two answers.'), 'who3', .1, 'who4', 0);
      w(56, hd('The gap is the cost of a bad choice'), 'who4', '6%', 'half1', 0); w(190, p('9 visits: only 10 SAR.'), 'who4', '46%', 'half1', 0); w(238, p('0 visits: all 80 SAR.'), 'who4', '82%', 'half1', 0);
      // Seven and a half visits
      w(56, '<p class="two">' + A('Join') + '<span>: <b>75</b> SAR, then 10 a visit</span><br>' + Q + '</p>', 'half1', .1, 'vip1', 0); w(160, E(x('20x'), x('10x') + ' + ' + A('75'), 50) , 'half1', '46%', 'vip1', 0); w(232, E(x('x'), '7.5', 50), 'half1', '78%', 'vip1', 0);
      w(340, hd('What do 7.5 visits mean?'), 'half2', .05, 'half3', 0); w(330, '<div class="adv"><p class="b">7 visits or fewer?<br><b class="B">Pay each time.</b></p></div>', 'half3', '56%', 'vip1', 0); w(430, '<div class="adv"><p class="a">8 visits or more?<br><b class="A">Join.</b></p></div>', 'half3', '78%', 'vip1', 0);
      // The deal for nobody
      w(56, '<p class="two">' + J + '</p>', 'vip1', .3, 'lim1', 0); w(100, '<p class="two">' + V('VIP') + '<span>: 120 SAR, then 10 a visit</span></p>', 'vip1', '50%', 'lim1', 0); w(200, hd('Who should buy the VIP card?'), 'vip2', .05, 'vip3', 0);
      w(200, hd('Nobody.'), 'vip3', .05, 'lim1', 0); w(262, p('Same climb, higher start.<br>They never cross.'), 'vip3', '30%', 'lim1', 0); w(356, p('It is always 40 SAR more.'), 'vip3', '78%', 'lim1', 0);
      w(56, hd('What does the graph leave out?'), 'lim1', '44%', 'try1', 0); w(190, p('Marcus joined for 12 visits.<br>He only went 4 times.'), 'lim2', '18%', 'try1', 0); w(290, p(x('<i class="m">x</i>') + ' is a guess.<br><b>So be honest about it.</b>'), 'lim2', '56%', 'try1', 0);
      // Your turn
      O(offer('A', 'Monthly plan', '<b class="big3">30 SAR</b> a month,', 'then 5 SAR a gigabyte'), 'left:540px;top:210px', 'try1', '18%', 'try3', 0); O(offer('B', 'No fee', '<b class="big3">10 SAR</b>', 'a gigabyte'), 'left:898px;top:210px', 'try1', '64%', 'try3', 0);
      w(56, hd('Your turn'), 'try1', .1, 'try3', 0); w(130, p('Two phone plans.<br>Write both equations.<br>Find the crossing.<br>Then give your advice.'), 'try1', '14%', 'try3', 0);
      w(56, wk('equal', E(x('10x'), x('5x') + ' + ' + A('30'), 38)), 'try3', .1, 'uni1', 0); w(126, wk('', E(x('x'), '6', 38)), 'try3', '20%', 'uni1', 0); [['b', 'Under 6 GB?<br><b class="B">No fee.</b>', '34%'], ['a', 'Over 6 GB?<br><b class="A">Monthly plan.</b>', '60%'], ['w', 'Exactly 6? <b>No difference.</b>', '78%']].forEach(function (r, i) { w(220 + i * 100, '<div class="adv"><p class="' + r[0] + '">' + r[1] + '</p></div>', 'try3', r[2], 'uni1', 0); });
      // The whole unit: eight cards, then only their white dots, which meet at the crossing
      var L = U4Cameo.LIST, W0 = [['uni2', '14%'], ['uni2', '56%'], ['uni2', '78%'], ['uni3', '10%'], ['uni3', '56%'], ['uni4', '8%'], ['uni4', '42%'], ['uni4', '66%']];
      O(hd('The whole unit'), 'left:64px;width:1152px;top:44px', 'uni1', .3, 'uni5', 0); O('<p class="hd" style="text-align:center">Where are two things both true?</p>', 'left:64px;width:1152px;top:44px', 'uni5', '40%', 'end1', 0);
      L.forEach(function (c, i) { var X = 64 + (i % 4) * 296, Y0 = 130 + (i > 3 ? 272 : 0); O('<div class="cam f"></div>', 'left:' + X + 'px;top:' + Y0 + 'px', 'uni1', 1.1 + i * .12, 'uni5', .4); O('<div class="cam">' + U4Cameo(i) + c.n + '</div>', 'left:' + X + 'px;top:' + Y0 + 'px', W0[i][0], W0[i][1], 'end1', .2, function (e, t) { e.firstChild.style.opacity = t < at('uni5', 0) ? 1 : Math.max(.3, 1 - (t - at('uni5', 0)) / 1.2 * .7); });
        var sx = X + 12 + c.d[0] * 238 / 240, sy = Y0 + 12 + c.d[1] * 238 / 240; O('<div class="camd"></div>', 'left:-11px;top:-11px', W0[i][0], W0[i][1], 'end1', 1.9, function (e, t) { var k = Math.max(0, Math.min(1, (t - at('end1', .1)) / 1.5)); k = k * k * (3 - 2 * k); e.style.transform = 'translate(' + (sx + (DOT[0] - sx) * k) + 'px,' + (sy + (DOT[1] - sy) * k) + 'px)'; }); });
      w(110, hd('A system asks where two things are both true.'), 'end1', .8, 'end1', 99); w(280, hd('Now you can use it to decide.'), 'end1', 1.3, 'end1', 99);
    },
    draw: function (v, t) {
      var F = v.flat, cx = Math.round(v.cx * 2) / 2, ph = v.ph > .5; if (v.pipe > .02) P.pipe(t, v.pipe);
      P.draw(plus(v, { names: ph ? ['Monthly', 'No fee', ''] : ['Join', 'Pay', 'VIP'], top: ph ? 120 : 240, st: ph ? 20 : 40, u: ph ? 5 : 10, cost: ph ? 0 : 1, mt: v.meet > .02 && v.pipe < .1 ? (ph ? '6 GB' : cx + ' visits') : '', nyA: F < .5 ? null : 0, nyB: 0, nyC: 0, my: v.ln > .02 ? -1.75 : 0, money: 'SAR' }));
      P.axis(v.ax * (1 - Math.min(1, v.ln * 9 + v.lina + v.marc)), F, ph ? 'gigabytes, x' : 'visits, x', v.meet > .3 ? cx : -1);
      var on = Math.min(1, v.ln * 9); if (on > .02) { P.lane(cx, v.ln, -.55, 1.3); P.axis(on * (F < .5 ? 1 - F * 2 : 0), 0, 'visits, x', v.meet > .3 ? cx : -1, -1.55); }
      if (v.crowd > .02) P.crowd(8, v.turn, v.crowd, { y: -.45 });
      if (v.lina > .02) { P.person('L', 3, { col: v.lt > .5 ? C.B : '#E8E2D2', op: v.lina, z: 1.35, y: -.5, h: Math.sin(Math.PI * Math.min(1, v.lt)) * .5 }); T.label('L', 'Lina', 3.45, -.5, .7, v.lina, 'rt'); }
      if (v.marc > .02) { var bad = v.mx < 11.9; P.person('M', v.mx, { col: v.mt > .5 ? C.A : '#E8E2D2', op: v.marc, z: 1.35, y: -.5, sad: Math.max(0, Math.min(1, v.mt - 1)), h: v.mt <= 1 ? Math.sin(Math.PI * Math.min(1, v.mt)) * .5 : 0 }); T.label('M', 'Marcus', v.mx - (bad ? -.45 : .45), -.5, .7, v.marc, bad ? 'rt' : 'lf'); }
      if (v.sv > .02) { P.person('t3', 3, { col: C.B, op: Math.min(1, v.sv), y: -.5, z: 1.2 }); P.person('t12', 12, { col: C.A, op: Math.max(0, v.sv - 1), y: -.5, z: 1.2 }); }
      if (v.zm > .02) { if (v.zm < 2.5) { P.gapAt(v, 3, Math.min(1, v.zm), 'saves {} SAR', .5, 'z1'); P.gapAt(v, 12, Math.max(0, Math.min(1, v.zm - 1)), 'saves {} SAR', -.5, 'z2'); } else P.gapAt(v, 4, Math.min(1, v.zm - 2), 'lost {} SAR', .5, 'z3'); }
      if (v.zc > .02) T.label('zx', '7.5', 7.5, 1.85, 172 * v.hs, Math.min(1, v.zc), 'tag good'); if (v.zc > .02) [[7, 145, 140], [8, 155, 160]].forEach(function (q, i) { var a = v.zc > 1 ? Math.min(1, v.zc - 1) : 0, z1 = Math.min(1, v.zc); T.label('zn' + i, q[0] + ' visits', q[0], 1.9, 122.5 * v.hs, z1, 'fl'); T.seg('zd' + i, [q[0], 1.9, 125 * v.hs], [q[0], 1.9, 176 * v.hs], '#fff', 1, z1 * .5, .02);
        [[q[1], 'A'], [q[2], 'B']].forEach(function (c) { var up = c[0] === Math.max(q[1], q[2]); T.seg('zp' + i + c[1], [q[0], 1.85, c[0] * v.hs - .05], [q[0], 1.85, c[0] * v.hs + .05], '#fff', 1, z1, .05); T.label('zt' + i + c[1], (c[1] === 'A' ? 'Join ' : 'Pay ') + c[0], q[0] + (i ? .12 : -.12), 1.85, c[0] * v.hs + (up ? .14 : -.14), a, c[1] + (i ? ' rt' : ' lf')); }); });
    },
    asks: function (at) { return [
      { t: at('pile5', 'end') + .05, to: at('pile6', 0), q: 'The gap starts at 80. Each visit closes it by 10. After how many visits is it gone?', o: ['4', '8', '10', '80'], a: 1, ok: 'Yes. Watch them meet.', no: 'How many 10s make 80?' },
      { t: at('half2', 'end') + .05, to: at('half3', 0), q: 'The lines cross at 7.5 visits. What does that tell you?', o: ['Go 7 and a half times', 'The answer changes between 7 and 8', 'Somebody made a mistake', 'The two offers never cost the same, so either is fine'], a: 1, ok: 'Yes. 7 is on one side, 8 is on the other.', no: 'You can go 7 times, or 8 times. Which side of 7.5 is each one on?' },
      { t: at('try2', 'end') + .05, to: at('try3', 0), q: '30 SAR and then 5 a gigabyte, or no fee and 10 a gigabyte. Which advice is right?', o: ['(6, 60)', 'Always take the plan with no fee', 'Under 6 GB: no fee. Over 6 GB: pay the fee.', 'Under 6 GB: pay the fee. Over 6 GB: no fee.'], a: 2, ok: 'Yes. That is advice that somebody can use.', no: 'Test it with 1 gigabyte, and with 10. Which plan is cheaper each time?' }]; },
    setGuess: function (g) { vote = g; $('gtxt').innerHTML = !g ? '' : 'Your vote: ' + (g === 'join' ? A('<b>join</b>') : B('<b>pay each time</b>')) + '.'; $('gres').innerHTML = !g ? '' : 'You voted ' + (g === 'join' ? A('<b>join</b>') + '. That is right<br>if you go more than 8 times.' : B('<b>pay each time</b>') + '. That is<br>right if you go fewer than 8 times.'); },
    guess: function () { this.setGuess(pick); return true; }
  });
  var pick = null; document.querySelectorAll('#gf button').forEach(function (b) { b.onclick = function () { pick = b.value; }; });
})();
