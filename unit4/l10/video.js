/* The Lesson 10 video: copies of a whole order. Player: lib/player.js. Picture: ../l9/picture.js, scenes.js. Equations: ../l9/eqs.js. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, T = new Tide($('cv'), { nx: 10, ny: 4, layer: $('layer'), keep: true, alpha: true }), S = L10S(Trays(T)), I = S.at, Q = U4Eq, X = '<i class="x">x</i>', Y = '<i class="y">y</i>', OK = ' <span class="tick">✓</span>';
  U4Player({
    id: 'u4-10', T: T, V: { az: -10, el: 12, sx: .193, sy: 0, scrim: 0, s: 0, op: 0, gop: 0, ga: 0, gb: 0, gc: 0, gcg: 0, gx: 0, gd: 0, gp: 0 },
    moves: function (K) {
      function to(id, off, n, sec) { K(id, off, sec || 1.6, { s: I[n] }); }
      function cut(id, off, n) { K(id, off, .25, { op: 0 }); K(id, off + .27, .01, { s: I[n] }); K(id, off + .29, .4, { op: 1 }); }
      K('no1', 0, .01, { s: I.one }); K('no1', .1, .6, { op: 1 }); K('no1', 1, 28, { az: -15 }); to('no2', .1, 'two'); to('no3', '46%', 'try', 2.2); to('no4', .2, 'stuck', 1.3); cut('no5', 0, 'two2');
      to('tw1', '58%', 'copy0', 2); to('tw3', 0, 'copy', .5); to('tw3', '78%', 'merge', 1.8); to('tw4', .1, 'same', .9); to('tw4', '26%', 'left', 2); to('tw4', '86%', 'x4', .7); K('tw1', 0, 24, { az: -7 });
      cut('tw5', 0, 'back'); to('tw5', '10%', 'back2', .8); to('tw5', '42%', 'back3', 1.3);
      cut('wh1', 0, 'gus0'); to('wh1', '16%', 'gus', 1.8); cut('wh4', 0, 'lina0'); to('wh4', '14%', 'lina', 1); to('wh4', '66%', 'lina2', 1.4); K('wh1', 1, 24, { az: -13 });
      K('ln1', 0, .3, { op: 0 }); K('ln1', .35, .01, { s: I.merge }); K('ln1', .4, .4, { op: 1 }); K('ln2', 0, .3, { op: 0 }); K('ln2', .3, .6, { gop: 1, ga: 1 }); K('ln2', '62%', .4, { gd: 1 }); K('ln2', '84%', .4, { gp: 1 });
      K('ln4', '46%', 1.8, { gcg: 1 }); K('ln4', '46%', .3, { gc: 1 }); K('ln5', .1, .8, { gb: 1 }); K('ln5', 0, .3, { gd: 0 }); K('ln6', '26%', .8, { gx: 1 });
      K('bo1', 0, .25, { gop: 0 }); K('bo1', .28, .01, { s: I.b0 }); K('bo1', .3, .5, { op: 1 }); to('bo3', .1, 'b1', 2.6); to('bo3', '58%', 'b2', .7); to('bo4', '32%', 'b3', 2.2); to('bo4', 'end', 'b4', 1); K('bo1', 1, 26, { az: -8 });
      cut('ez1', 0, 'e0'); to('ez3', .1, 'e1', 1.4); to('ez3', '22%', 'e2', 1.4); to('ez3', '44%', 'e3', 1.8); to('ez3', '68%', 'e4', 1); to('ez3', '92%', 'e5', .9); K('ez1', 1, 26, { az: -13 });
      cut('al1', 0, 'g0'); to('al2', .1, 'g1', 1.5); to('al3', 0, 'g2', 1); to('al3', 1.05, 'g3', 1.6); cut('al4', 0, 'g4'); to('al4', '28%', 'g5', 1.8);
      cut('try1', 0, 't0'); to('try3', .1, 't1', 1.5); to('try3', '34%', 't2', 1.4); to('try3', '66%', 't3', 1.6); cut('try4', 0, 't4'); cut('end1', 0, 'two2'); to('end1', 1.2, 'copy0', 1.6); to('end1', '60%', 'copy', .5); K('end2', 0, .3, { op: 0 });
    },
    words: function (O) {
      function hd(t, i, a, u, b, top) { O('<p class="hd">' + t + '</p>', 'left:64px;width:440px;top:' + (top || 64) + 'px', i, a, u, b); } function p(t, top, i, a, u, b) { O('<p>' + t + '</p>', 'left:64px;width:430px;top:' + top + 'px', i, a, u, b); }
      function s(top, R, i, a, u, b) { O('<div class="big1">' + Q.tab(R) + '</div>', 'left:64px;width:440px;top:' + top + 'px', i, a, u, b); }
      function e(a, b, c, col, o) { return [Object.assign({ a: a, b: b, c: c, col: col }, o)]; }
      hd('A new day,<br>new prices', 'no1', .2, 'no1', '74%'); s(56, e(2, 1, 11, 'A'), 'no1', '78%', 'wh1', 0); s(118, e(3, 2, 18, 'B'), 'no2', '55%', 'wh1', 0); s(200, e(1, 1, 7), 'no4', '18%', 'no5', 0); p('Yousef\'s take away Priya\'s', 200, 'no3', '46%', 'no4', 0); p('True, but still two letters.', 280, 'no4', '58%', 'no5', 0);
      hd('How could you make something match?', 'no5', '30%', 'tw1', 0, 220); p('1 doughnut and 2 doughnuts', 212, 'tw1', .3, 'tw2', 0); hd('Order it again', 'tw1', '62%', 'tw2', 0, 256); hd('What does she pay now?', 'tw2', '52%', 'tw3', 0, 220);
      p('2 copies of Priya\'s order', 212, 'tw3', .1, 'wh1', 0); s(248, e(4, 2, 22, 'A'), 'tw3', .5, 'wh1', 0); p('Copy both sides:<br>they are still equal.', 330, 'tw3', '60%', 'tw4', 0); s(310, e(3, 2, 18, 'B', { op: '−' }), 'tw4', '24%', 'wh1', 0); s(372, e(1, 0, 4, '', { ln: 1 }), 'tw4', '62%', 'wh1', 0);
      O('<p id="gtxt"></p>', 'left:64px;width:430px;top:600px', 'tw5', '46%', 'wh1', 0); s(434, e(0, 1, 3), 'tw5', '38%', 'wh1', 0); p('8 + 3 = 11' + OK, 512, 'tw5', '46%', 'wh1', 0); p('12 + 6 = 18' + OK, 552, 'tw5', '70%', 'wh1', 0);
      s(56, e(2, 1, 11, 'A'), 'wh1', .3, 'wh4', 0); p('Gus makes 2 copies:', 132, 'wh1', '30%', 'wh4', 0); s(168, e(4, 2, 11, 'A'), 'wh1', '54%', 'wh4', 0); hd('What is wrong?', 'wh2', .1, 'wh3', 0, 260); p('2 trays, but only 1 price.', 256, 'wh3', .2, 'wh4', 0); s(300, e(3, 2, 18, 'B', { op: '−' }), 'wh3', '44%', 'wh4', 0); s(362, e(1, 0, -7, '', { ln: 1 }), 'wh3', '66%', 'wh4', 0);
      s(56, e(2, 1, 11, 'A'), 'wh4', .3, 'ln1', 0); p('Lina copies only the doughnut:', 132, 'wh4', .3, 'wh4', '62%'); s(168, e(2, 2, 22, 'A'), 'wh4', '16%', 'wh4', '62%'); p('Everything, and the price:', 132, 'wh4', '66%', 'ln1', 0); s(168, e(4, 2, 22, 'A'), 'wh4', '66%', 'ln1', 0);
      s(56, e(2, 1, 11, 'A'), 'ln1', .3, 'bo1', 0); s(118, e(4, 2, 22, 'A'), 'ln1', .5, 'bo1', 0); hd('Is the answer still the same?', 'ln1', '50%', 'ln2', 0, 220); p('Every point on the line is a pair of prices that makes 11.', 220, 'ln2', '28%', 'ln3', 0); hd('Which prices make 2 trays cost 22?', 'ln3', .1, 'ln4', 0, 220); p('The same ones.', 220, 'ln4', .1, 'ln5', 0); hd('A copy is the same line', 'ln4', '66%', 'ln5', 0, 262);
      p('The crossing has not moved.', 220, 'ln5', '40%', 'ln6', 0); p('Take one from the other, and you get a new line.', 220, 'ln6', .2, 'bo1', 0); p('<b>It goes through the same point.</b>', 304, 'ln6', '50%', 'bo1', 0);
      s(56, e(3, 2, 18, 'A'), 'bo1', '8%', 'ez1', 0); s(118, e(2, 3, 17, 'B'), 'bo1', '62%', 'ez1', 0); hd('How many copies of each?', 'bo2', .2, 'bo3', 0, 220); p('Make the doughnuts match.', 322, 'bo2', '50%', 'bo3', 0);
      p('3 copies and 2 copies', 212, 'bo3', .1, 'ez1', 0); p('2, 4, <b>6</b> &nbsp; and &nbsp; 3, <b>6</b>', 256, 'bo3', '66%', 'bo4', 0); s(248, e(9, 6, 54, 'A'), 'bo4', .1, 'ez1', 0); s(310, e(4, 6, 34, 'B', { op: '−' }), 'bo4', '26%', 'ez1', 0); s(372, e(5, 0, 20, '', { ln: 1 }), 'bo4', '62%', 'ez1', 0); s(434, e(1, 0, 4), 'bo4', '86%', 'ez1', 0);
      s(56, e(3, 2, 18, 'A'), 'ez1', '36%', 'al1', 0); s(118, e(2, -1, 5, 'B'), 'ez1', '56%', 'al1', 0); hd('Which letter is easier to cancel?', 'ez1', '80%', 'ez2', 0, 220); p('Juices, 3 and 2:<br>copies of <b>both</b> orders', 212, 'ez2', .2, 'ez3', 0); p('Doughnuts, 2 and 1:<br>copies of <b>just one</b>', 304, 'ez2', '50%', 'ez3', 0);
      s(212, e(3, 2, 18, 'A'), 'ez3', .1, 'al1', 0); s(274, e(4, -2, 10, 'B'), 'ez3', '10%', 'al1', 0); s(274, [{ op: '+', html: '' }], 'ez3', '46%', 'al1', 0); s(336, e(7, 0, 28, '', { ln: 1 }), 'ez3', '74%', 'al1', 0); s(398, e(1, 0, 4), 'ez3', '92%', 'al1', 0);
      s(56, e(2, 4, 22, 'A'), 'al1', '62%', 'al4', 0); s(118, e(1, 2, 10, 'B'), 'al1', '18%', 'al3', .1); hd('What will be left?', 'al2', '72%', 'al3', 0, 220); s(118, e(2, 4, 20, 'B', { op: '−' }), 'al3', .3, 'try1', 0); s(180, e(0, 0, 2, '', { ln: 1 }), 'al3', '26%', 'al4', 0); p('Impossible.', 262, 'al3', '38%', 'al4', 0); p('<b>No solution</b>', 306, 'al3', '86%', 'al4', 0); p('Lesson 6: parallel lines', 350, 'al3', '90%', 'al4', 0);
      s(56, e(2, 4, 20, 'A'), 'al4', .3, 'try1', 0); s(180, e(0, 0, 0, '', { ln: 1 }), 'al4', '32%', 'try1', 0); p('True, but nothing new.', 262, 'al4', '46%', 'try1', 0); p('<b>Infinitely many solutions</b>', 306, 'al4', '86%', 'try1', 0); p('Lesson 6: the same line', 350, 'al4', '90%', 'try1', 0);
      s(56, e(1, 3, 10, 'A'), 'try1', '20%', 'end1', 0); s(118, e(2, 5, 18, 'B'), 'try1', '60%', 'end1', 0); hd('What will you copy?', 'try2', .1, 'try3', 0, 220); p('Then find ' + X + ' and ' + Y + ' on paper.', 280, 'try2', '55%', 'try3', 0);
      p('2 copies of the first', 212, 'try3', .1, 'end1', 0); s(248, e(2, 6, 20, 'A'), 'try3', '26%', 'end1', 0); s(310, e(2, 5, 18, 'B', { op: '−' }), 'try3', '62%', 'end1', 0); s(372, e(0, 1, 2, '', { ln: 1 }), 'try3', '86%', 'end1', 0); s(434, e(1, 0, 4), 'try4', '40%', 'end1', 0); p('4 + 6 = 10' + OK, 512, 'try4', '46%', 'end1', 0); p('8 + 10 = 18' + OK, 552, 'try4', '80%', 'end1', 0);
      hd('Nothing matches?', 'end1', .1, 'end2', 0); p('Make copies until it does.', 134, 'end1', '26%', 'end2', 0); p('<b>The whole order:<br>things and coins.</b>', 192, 'end1', '54%', 'end2', 0);
      O('<p class="hd" style="text-align:center;font-size:52px">Three ways to solve</p>', 'left:0;width:1280px;top:150px', 'end2', .2, 'end2', 99); O('<div class="ways"><b>Graph</b><b>Substitution</b><b>Elimination</b></div>', 'left:140px;width:1000px;top:270px', 'end2', '14%', 'end2', 99); O('<p style="text-align:center">Which one, and when? Next: Lesson 11</p>', 'left:0;width:1280px;top:440px', 'end2', '56%', 'end2', 99);
    },
    draw: function (v) { if (v.gop > .01) { T.S.az = v.az * .2; T.S.el = 3; S.graph({ op: v.gop, a: v.ga, b: v.gb, c: v.gc, cg: v.gcg, x: v.gx, d: v.gd, p: v.gp }, { box: [.56, .9] }); } else S.draw(v.s, { op: v.op, box: [.585, .9] }); },
    asks: function (at) { return [
      { t: at('tw2', 'end') + .05, to: at('tw3', 0), q: 'Priya orders the same tray again. What does she pay for both?', o: ['11 SAR', '13 SAR', '22 SAR', '18 SAR'], a: 2, ok: 'Yes. 2 trays, so 2 lots of 11.', no: 'One tray costs 11. She has two of them.' },
      { t: at('bo2', 'end') + .05, to: at('bo3', 0), q: '2 doughnuts and 3 doughnuts. How many copies of each order make them match?', o: ['2 copies of both', '3 of the first, 2 of the second', '2 of the first, 3 of the second', '6 copies of both'], a: 1, ok: 'Yes. Then both have 6 doughnuts.', no: 'Multiply it out. How many doughnuts are on each side?' },
      { t: at('try2', 'end') + .05, to: at('try3', 0), q: 'x + 3y = 10 and 2x + 5y = 18. What is the solution?', o: ['(2, 4)', '(4, 2)', '(1, 3)', '(7, 1)'], a: 1, ok: 'Yes. 4 + 6 = 10, and 8 + 10 = 18.', no: 'Test your pair in both equations. The first number is x.' }]; },
    setGuess: function (g) { $('gtxt').innerHTML = g == null ? '' : 'Your guess was ' + g + ' SAR.'; },
    guess: function () { var q = $('gx').value; if (q === '') { $('gx').focus(); return false; } this.setGuess(Math.max(0, Math.min(99, Math.round(+q)))); return true; }
  });
})();
