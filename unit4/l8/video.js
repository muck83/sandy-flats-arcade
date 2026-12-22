/* The Lesson 8 video: make a package (one letter alone), keep it in brackets, and swap it in.
   Player: lib/player.js. Picture: ../l7/picture.js. v.s walks through the states in states.js. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var T = new Tide($('cv'), { nx: 2, ny: 2, layer: $('layer'), keep: true, alpha: true }), P = Swap(T), guess = null;
  function x(q) { return '<i class="x">' + (q || 'x') + '</i>'; } function y(q) { return '<i class="y">' + (q || 'y') + '</i>'; } function A(q) { return '<span class="A">' + q + '</span>'; } function B(q) { return '<span class="B">' + q + '</span>'; }
  function E(h, z) { return '<div class="eq" style="font-size:' + (z || 56) + 'px"><span class="m">' + h + '</span></div>'; }
  var OK = '<span class="tick">✓</span>', COL = 'left:64px;width:440px;';
  function W(a, b) { return Object.assign({}, a, b); } var SS = U4Deals.SS, q = U4Deals.eq, c1 = q.c1, e1 = q.e1, f1 = q.f1, g1 = q.g1, f2 = q.f2, h1 = q.h1, k1 = q.k1, h2 = q.h2, n2 = q.n2, r1 = q.r1, q1 = q.q1, r2 = q.r2, f2s = q.f2s, r2s = q.r2s;
  var C2 = Object.assign({ sx: .195 }, Swap.CAM.two), CC = { tx: -5.975, dist: 13.4, th: 2.5, sx: .19 }, CG = Object.assign({ sx: .2 }, Swap.CAM.graph);
  U4Player({
    id: 'u4-08', T: T,
    V: { hill: 0, water: 0, dots: 0, floor: 0, az: 2, el: 8, dist: 26.5, tx: -2.55, ty: 0, th: 4.55, sx: .195, sy: 0, scrim: 0, s: 0, x: 3, y: 5, H: 21.6, op: 1, cop: 1, lev: 0, hold: 0, seam: 0, gr: 0, gk: 0, cx: 4.1, cy: 4.1, hs: 4.2, g3: 0, gx: 0 },
    moves: function (K) {
      // Why brackets?
      K('open2', '6%', 3.4, { s: 1 }); K('open4', '60%', 1.6, { s: 2 }); K('open5', '66%', 1.4, { s: 3 }); K('open5', '88%', .5, { lev: 1 });
      // Make a package
      K('pk1', 0, .4, { op: 0, lev: 0 }); K('pk1', .42, .01, { s: 4, x: 7, y: 3, H: 23.8 }); K('pk1', .44, .5, { op: 1 });
      K('pk4', 0, 2, CC); K('pk5', '12%', 1.8, { s: 5 }); K('pk5', 'end+.2', 1.6, C2);
      // Where does it go?
      K('wh2', 0, .4, { op: 0 }); K('wh2', .42, .01, { s: 6, H: 13.6 }); K('wh2', .45, .6, { op: 1 }); K('wh2', '72%', 1.1, { s: 7 });
      K('wh4', 0, .4, { op: 0 }); K('wh4', .42, .01, { s: 8, H: 23.8 }); K('wh4', .45, .5, { op: 1 }); K('wh4', '34%', 2.2, { s: 9 }); K('wh5', '6%', 1.2, { s: 10 }); K('wh5', '70%', 1.5, { s: 11 }); K('wh5', 'end+.1', .5, { lev: 1 });
      // A minus in front
      K('mi1', 0, .45, { op: 0, lev: 0 }); K('mi1', .5, .01, { s: 12, x: 4, y: 3, H: 16.4 }); K('mi1', .55, .7, { op: 1 }); K('mi2', '16%', 1.4, { s: 13 });
      K('mi4', '4%', 1.2, { s: 14 }); K('mi4', '76%', 1.6, { s: 15 }); K('mi6', '26%', 1.4, { s: 16 }); K('mi6', '76%', 1.5, { s: 17 }); K('mi6', 'end+.2', .5, { lev: 1 });
      // When the letters vanish
      K('no1', 0, .45, { op: 0, lev: 0 }); K('no1', .5, .01, { s: 18, x: 3, y: 5, H: 17.4, hold: 1 }); K('no1', .55, .7, { op: 1 }); K('no1', '66%', 2.2, { s: 19 }); K('no2', 0, .7, { s: 20 });
      K('no3', 0, 1.2, { s: 21 }); K('no3', 1.2, 1, { hold: 0 }); K('no3', '46%', 1, { s: 22 }); K('no3', '58%', 1.7, { x: 3.6, y: 5.6 }); K('no3', '82%', 2, { x: 1, y: 3 });
      K('no4', '26%', .5, { op: 0 }); K('no4', '32%', .01, CG); K('no4', '34%', .8, { gr: 1 });
      K('no5', 0, .4, { gr: 0 }); K('no5', .42, .01, W(C2, { x: 3, y: 5 })); K('no5', .45, .6, { op: 1 });
      K('no6', 0, 1.3, { s: 23 }); K('no6', 1.5, .5, { lev: 1 }); K('no6', '26%', 1.5, { x: 5, y: 7 }); K('no6', '46%', 2, { x: 1.5, y: 3.5 }); K('no6', '72%', .4, { lev: 0 }); K('no6', '76%', 1.2, { s: 24 });
      // The stone from space
      K('st1', 0, .45, { op: 0, lev: 0 }); K('st1', .46, .01, W(CG, { gk: 1 })); K('st1', .5, .8, { gr: 1 }); K('st1', '46%', .5, { g3: 1 });
      K('st4', '4%', 4.4, { cx: 2.96, cy: 4.05, hs: .3 }); K('st4', '34%', .6, { gx: 1 });
      // Your turn
      K('try0', 0, .5, { gr: 0, gx: 0, g3: 0 }); K('try0', .5, .01, W(C2, { s: 25, x: 3, y: 2, H: 13.4 })); K('try0', .55, .7, { op: 1 });
      K('try2', '16%', 1.4, { s: 26 }); K('try2', '46%', 1.8, { s: 27 }); K('try2', '68%', 1, { s: 28 }); K('try3', '4%', 1.5, { s: 29 }); K('try3', '70%', .5, { lev: 1 });
      K('end1', 0, .4, { op: 0, lev: 0 }); K('end1', .42, .01, { s: 30, x: 7, y: 3, H: 23.8 }); K('end1', .45, .5, { op: 1 }); K('end1', '46%', 2.6, { s: 31 }); K('end1', 'end', .5, { lev: 1 });
    },
    words: function (O, at) {
      var T1 = COL + 'top:52px', T2 = COL + 'top:124px', H = COL + 'top:236px'; function R(i) { return COL + 'top:' + (222 + i * 48) + 'px'; } function row(l, r) { return '<table class="mvt"><tr><td>' + l + '</td><td>' + r + '</td></tr></table>'; } function hd(h) { return '<p class="hd">' + h + '</p>'; }
      // Why brackets?
      O(E(c1), T1, 'open1', '14%', 'pk1', 0); O(E(e1), T2, 'open1', '50%', 'pk1', 0);
      O(hd('Gus writes'), H, 'open2', .1, 'open4', 0); O(E('2' + x() + ' + 3' + x() + ' + ' + A(2), 50), COL + 'top:290px', 'open2', '30%', 'open4', 0); O(hd('Why does it need brackets?'), COL + 'top:390px', 'open3', .1, 'open4', 0);
      O(hd('3' + y() + ' is 3 whole packages'), H, 'open4', .1, 'pk1', 0); O('<p>Gus put in only one of the 2s.</p>', COL + 'top:340px', 'open4', '66%', 'open5', 0);
      O(E('3(' + x() + ' + ' + A(2) + ') = 3' + x() + ' + ' + A(6), 46), COL + 'top:346px', 'open5', '14%', 'pk1', 0); O('<p>The 3 multiplies <b>everything</b> inside.</p>', COL + 'top:430px', 'open5', '38%', 'pk1', 0);
      // Make a package
      O(hd('What if nobody gives you a package?'), H, 'pk1', .1, 'pk1', '84%'); O(E(f1), T1, 'pk1', '38%', 'mi1', 0); O(E(f2), T2, 'pk1', '60%', 'mi1', 0); O(hd('No letter is alone'), H, 'pk1', '86%', 'pk2', 0);
      O(hd('Which letter is the cheapest to get alone?'), H, 'pk2', .1, 'pk3', 0);
      O(hd('Look for a 1 in front'), H, 'pk3', .1, 'pk4', 0); O('<table class="cost"><tr><td>' + x() + ' in the first</td><td class="B">free</td></tr><tr><td>−2' + y() + '</td><td>÷ −2</td></tr><tr><td>2' + x() + '</td><td>÷ 2</td></tr><tr><td>3' + y() + '</td><td>÷ 3</td></tr></table>', COL + 'top:306px', 'pk3', '34%', 'pk4', 0);
      O(hd('Cut off 2' + y() + ', and 1 is left'), H, 'pk4', '20%', 'pk5', 0); O(hd('Put them back'), H, 'pk5', .1, 'wh1', 0); O(row('+ 2' + y(), x() + ' = 2' + y() + ' + ' + A(1)), COL + 'top:300px', 'pk5', '30%', 'wh1', 0); O('<p>That is your package.</p>', COL + 'top:366px', 'pk5', '80%', 'wh1', 0);
      // Where does it go?
      O(E(g1, 46), COL + 'top:226px', 'wh1', 0, 'wh4', 0); O(hd('Which equation do you put it in?'), COL + 'top:310px', 'wh1', .1, 'wh2', 0);
      O(hd('Back in the first one?'), COL + 'top:310px', 'wh2', .1, 'wh4', 0); O(E('(2' + y() + ' + ' + A(1) + ') − 2' + y() + ' = ' + A(1), 44), COL + 'top:368px', 'wh2', '40%', 'wh4', 0); O(E('1 = 1', 44), COL + 'top:430px', 'wh2', '84%', 'wh4', 0); O('<p>True, but it tells you nothing.<br>Use the <b>other</b> equation.</p>', COL + 'top:510px', 'wh3', '10%', 'wh4', 0);
      O(row('Package', g1), R(0), 'wh4', 0, 'mi1', 0); O(row('Swap', f2s), R(1), 'wh4', '44%', 'mi1', 0); O(row('Open', '4' + y() + ' + ' + A(2) + ' + 3' + y() + ' = ' + B(23)), R(2), 'wh5', '6%', 'mi1', 0); O(row('Count', '7' + y() + ' + ' + A(2) + ' = ' + B(23)), R(3), 'wh5', '24%', 'mi1', 0); O(row('Solve', '7' + y() + ' = 21, ' + y() + ' = 3'), R(4), 'wh5', '46%', 'mi1', 0); O(row('Go back', x() + ' = 2(3) + 1 = 7'), R(5), 'wh5', '72%', 'mi1', 0); O('<p><b>Solution: (7, 3)</b> <span id="gres"></span></p>', COL + 'top:528px', 'wh5', '94%', 'mi1', 0);
      // A minus in front
      O(E(h1), T1, 'mi1', '38%', 'no1', 0); O(E(h2), T2, 'mi1', '66%', 'no1', 0); O(row('Package', k1), R(0), 'mi2', '20%', 'no1', 0); O(row('Swap', '3' + x() + ' − (' + A(7) + ' − ' + x() + ') = ' + B(9)), R(1), 'mi2', '62%', 'no1', 0);
      O(hd('What happens to the ' + x() + ' inside?'), COL + 'top:350px', 'mi3', .1, 'mi4', 0); O(hd('Take away 7: too much'), COL + 'top:350px', 'mi4', .1, 'mi5', 0); O(hd('So put ' + x() + ' back'), COL + 'top:404px', 'mi4', '78%', 'mi5', 0);
      O(row('Open', '3' + x() + ' − ' + A(7) + ' + ' + x() + ' = ' + B(9)), R(2), 'mi5', .1, 'no1', 0); O('<p><b>A minus in front changes every sign inside.</b></p>', COL + 'top:400px', 'mi5', '40%', 'mi6', 0);
      O(row('Count', '4' + x() + ' − ' + A(7) + ' = ' + B(9)), R(3), 'mi6', .1, 'no1', 0); O(row('+ 7', '4' + x() + ' = 16'), R(4), 'mi6', '34%', 'no1', 0); O(row('÷ 4', x() + ' = 4'), R(5), 'mi6', '62%', 'no1', 0); O(row('Go back', y() + ' = 7 − 4 = 3'), R(6), 'mi6', '78%', 'no1', 0); O('<p><b>Solution: (4, 3)</b></p>', COL + 'top:576px', 'mi6', '94%', 'no1', 0);
      // When the letters vanish
      O(E(c1), T1, 'no1', '28%', 'no4', 0); O(E(n2), T2, 'no1', '46%', 'no4', 0); O(row('Swap', '2(' + x() + ' + ' + A(2) + ') = 2' + x() + ' + ' + B(10)), R(0), 'no1', '86%', 'no4', 0); O(row('Open', '2' + x() + ' + ' + A(4) + ' = 2' + x() + ' + ' + B(10)), R(1), 'no2', .2, 'no4', 0); O(hd('Take 2' + x() + ' from both. What is left?'), COL + 'top:350px', 'no2', .3, 'no3', 0);
      O(row('− 2' + x(), A(4) + ' = ' + B(10) + ' <span class="cross">false</span>'), R(2), 'no3', .3, 'no4', 0); O('<p>The gap is always 6,<br>however tall ' + x() + ' is.</p>', COL + 'top:400px', 'no3', '62%', 'no4', 0);
      O(E(y() + ' = ' + A(x() + ' + 2')), T1, 'no4', .1, 'no5', 0); O(E(y() + ' = ' + B(x() + ' + 5')), T2, 'no4', .1, 'no5', 0); O(hd('False: no solution'), H, 'no4', .2, 'no5', 0); O('<p>Same climb, different start.<br>The lines never meet.</p>', COL + 'top:300px', 'no4', '44%', 'no5', 0);
      O(E(c1), T1, 'no5', .1, 'st1', 0); O(hd('What if the 10 was a 4?'), H, 'no5', .1, 'no6', 0);
      O(E('2' + y() + ' = 2' + x() + ' + ' + B(4)), T2, 'no6', .2, 'st1', 0); O(row('Open', '2' + x() + ' + ' + A(4) + ' = 2' + x() + ' + ' + B(4)), R(0), 'no6', .4, 'st1', 0); O(row('− 2' + x(), A(4) + ' = ' + B(4) + ' <span class="tick">true</span>'), R(1), 'no6', '10%', 'st1', 0); O(hd('True: infinitely many'), COL + 'top:350px', 'no6', '76%', 'st1', 0); O('<p>One equation, written in two ways.</p>', COL + 'top:404px', 'no6', '80%', 'st1', 0);
      // The stone from space
      O(E('4' + x() + ' + 3' + y() + ' = ' + A(24)), T1, 'st1', '30%', 'try0', 0); O(E('2' + x() + ' + 14' + y() + ' = ' + B(63)), T2, 'st1', '30%', 'try0', 0); O(hd('So where was it, exactly?'), H, 'st1', '64%', 'st2', 0);
      O(row('÷ 2', x() + ' + 7' + y() + ' = 31.5'), R(0), 'st2', '46%', 'try0', 0); O(row('Package', x() + ' = 31.5 − 7' + y()), R(1), 'st2', '78%', 'try0', 0);
      O(row('Swap', '4(31.5 − 7' + y() + ') + 3' + y() + ' = 24'), R(2), 'st3', '4%', 'try0', 0); O(row('Open', '126 − 28' + y() + ' + 3' + y() + ' = 24'), R(3), 'st3', '26%', 'try0', 0); O(row('Count', '25' + y() + ' = 102'), R(4), 'st3', '64%', 'try0', 0); O(row('÷ 25', y() + ' = 4.08'), R(5), 'st3', '84%', 'try0', 0); O(row('Go back', x() + ' = 31.5 − 28.56 = 2.94'), R(6), 'st4', '8%', 'try0', 0); O(hd('Exactly (2.94, 4.08)'), COL + 'top:590px', 'st4', '36%', 'try0', 0);
      // Your turn
      O(E(r1), T1, 'try0', '30%', 'end1', 0); O(E(r2), T2, 'try0', '62%', 'end1', 0); O(hd('What are ' + x() + ' and ' + y() + '?') + '<p style="margin-top:12px">Make a package first. Work on paper.</p>', H, 'try1', .1, 'try2', 0);
      O(row('Package', q1), R(0), 'try2', '22%', 'end1', 0); O(row('Swap', r2s), R(1), 'try2', '46%', 'end1', 0); O(row('Count', '5' + y() + ' + ' + A(2) + ' = ' + B(12)), R(2), 'try2', '66%', 'end1', 0); O(row('Solve', y() + ' = 2'), R(3), 'try2', '88%', 'end1', 0);
      O(row('Go back', x() + ' = 2 + 1 = 3'), R(4), 'try3', '6%', 'end1', 0); O(row('Check', '3 − 2 = 1 ' + OK), R(5), 'try3', '46%', 'end1', 0); O(row('', '2(3) + 3(2) = 12 ' + OK), R(6), 'try3', '74%', 'end1', 0); O('<p><b>Solution: (3, 2)</b></p>', COL + 'top:576px', 'try3', '94%', 'end1', 0);
      O(hd('No letter alone?'), COL + 'top:80px', 'end1', '4%', 'end2', 99); ['Make a package', 'Keep it in brackets', 'Use the other equation'].forEach(function (w, i) { O('<p class="stpw"><b>' + (i + 1) + '</b>' + w + '</p>', COL + 'top:' + (150 + i * 54) + 'px', 'end1', 26 + i * 24 + '%', 'end2', 99); });
      O(hd('Letters vanish?'), COL + 'top:360px', 'end2', .1, 'end2', 99); O('<p>False: <b>never</b>, no solution</p>', COL + 'top:420px', 'end2', '50%', 'end2', 99); O('<p>True: <b>always</b>, infinitely many</p>', COL + 'top:462px', 'end2', '76%', 'end2', 99);
    },
    draw: function (v) {
      var i = Math.min(SS.length - 1, Math.floor(v.s + 1e-6)), f = v.s - i; P.draw({ a: SS[i], b: f > 1e-4 ? SS[i + 1] : null, t: f, x: v.x, y: v.y, H: v.H, op: v.op, cop: v.cop, lev: v.lev, hold: v.hold, sign: v.hold > .5 ? '?' : null, seam: v.seam });
      if (v.gr < .01) return; var stone = v.gk > .5; P.graph({ cx: v.cx, cy: v.cy, hs: v.hs, op: v.gr, lines: stone ? [[4, 3, 24, Tide.COL.A], [2, 14, 63, Tide.COL.B]] : [[-1, 1, 2, Tide.COL.A], [-1, 1, 5, Tide.COL.B]], pt: [2.94, 4.08, '(2.94, 4.08)', v.gx] });
      if (stone && v.g3 > .01) { var X0 = (3 - v.cx) / v.hs * 4.1, h = 5 + (4 - v.cy) / v.hs * 4.1; T.seg('g3', [X0, -.18, h - .1], [X0, -.18, h + .1], '#FF6B4A', 1, v.gr * v.g3, .14); T.label('g3', '(3, 4)', X0 + .15, -.2, h - .42, v.gr * v.g3, 'fl rt'); }
    },
    asks: function (at) { return [
      { t: at('pk2', 'end') + .05, to: at('pk3', 0), q: 'x − 2y = 1 and 2x + 3y = 23. Which letter is the cheapest to get alone?', o: ['x in the first', 'y in the first', 'x in the second', 'y in the second'], a: 0, ok: 'Yes. It has a 1 in front.', no: 'That one has a number stuck to it, so you would have to divide. Is there a letter with nothing to divide?' },
      { t: at('mi3', 'end') + .05, to: at('mi4', 0), q: 'You take away (7 − x). What is it the same as?', o: ['− 7 − x', '− 7 + x', '+ 7 − x', '− 7x'], a: 1, ok: 'Yes. Let\'s see why x goes back.', no: 'If you take away all 7, have you taken too much or too little?' },
      { t: at('try1', 'end') + .05, to: at('try2', 0), q: 'x − y = 1 and 2x + 3y = 12. What is the solution?', o: ['(2, 3)', '(3, 2)', '(4, 3)', '(6, 0)'], a: 1, ok: 'Yes. Both ticks.', no: 'Put your pair into both equations. x comes first. Do you get two ticks?' }]; },
    setGuess: function (g) { guess = g; $('gres').innerHTML = !g ? '' : g[0] === 7 && g[1] === 3 ? 'Your guess was right.' : 'You guessed (' + g[0] + ', ' + g[1] + ').'; },
    guess: function () { var a = $('gx'), b = $('gy'); if (a.value === '') { a.focus(); return false; } if (b.value === '') { b.focus(); return false; } this.setGuess([a, b].map(function (e) { return Math.max(0, Math.min(15, Math.round(+e.value))); })); return true; }
  });
})();
