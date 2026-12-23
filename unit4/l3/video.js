/* The Lesson 3 video: multiplying is making copies. Player: lib/player.js. Picture: picture.js, scenes.js. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, T = new Tide($('cv'), { nx: 10, ny: 4, layer: $('layer'), keep: true, alpha: true }), S = L3S(Copies(T)), I = S.at, f = Copies.frac, guess = null;
  function x(q) { return '<span class="x">' + q + '</span>'; } function A(q) { return '<span class="A">' + q + '</span>'; } function B(q) { return '<span class="B">' + q + '</span>'; }
  function V(h) { return '<div class="eq"><span class="m">' + h + '</span></div>'; } function E(l, r) { return V(l + ' = ' + r); } function F(d) { return x(f(d)); }
  function n(q) { return '<span class="n">' + q + '</span>'; }   // how many copies: white
  function x2(q) { return '<span class="x2">' + q + '</span>'; } function F2(d) { return x2(f(d)); }   // the second kind of piece
  function wk(a, e) { return '<table class="wk mv"><tr><td>' + a + '</td><td>' + e + '</td></tr></table>'; }
  var COL = 'left:64px;width:430px;';
  U4Player({
    id: 'u4-03', T: T, V: { az: -14, el: 12, sx: .18, sy: 0, scrim: 0, s: 0, op: 0, same: 0, gap: 0, rowf: 0, colf: 0 },
    moves: function (K) {
      function to(id, off, n, sec, more) { K(id, off, sec || 1.6, Object.assign({ s: I[n] }, more || {})); }
      function cut(id, off, n, more) { K(id, off, .25, { op: 0, same: 0, gap: 0, rowf: 0, colf: 0 }); K(id, off + .27, .01, Object.assign({ s: I[n] }, more || {})); K(id, off + .29, .35, { op: 1 }); }
      // the trick, then a first look at copies
      K('open4', 0, .01, { s: I.hk }); K('open4', .3, .6, { op: 1 }); to('open4', '30%', 'hkn', 2.6);
      cut('row1', 0, 'row', { az: -20 }); K('row1', 1, 9, { az: -10 }); to('row2', '34%', 'row3', 2.2);
      K('row4', .1, .5, { rowf: 1 }); K('row4', '46%', .4, { rowf: 0 }); K('row4', '56%', .6, { colf: 1 }); K('row5', 'end', .5, { colf: 0 });
      to('hole2', .1, 'hole', 1.2); to('eq1', .1, 'full', .9); to('eq1', 1.1, 'eq', 1.4); K('eq1', '55%', .6, { same: 1 });
      to('eq2', .3, 'eq2', 1.7); to('eq3', .2, 'eq3', 1.4);
      cut('fr1', 0, 'fr', { az: -18 }); K('fr1', 1, 14, { az: -9 }); K('fr1', '72%', .6, { same: 1 });
      K('fr3', 0, .3, { same: 0 }); to('fr3', .2, 'frL', 1.7); to('fr3', '64%', 'fr3', 1.8); K('fr4', .1, .6, { same: 1 });
      K('fr5', 0, .3, { same: 0 }); to('fr5', '22%', 'frJ', 3.6); K('fr6', .2, .6, { same: 1 }); to('fr7', '42%', 'fr9', 1.7);
      cut('fg1', 0, 'fg0'); to('fg2', .1, 'fg1', .9); to('fg2', 1.25, 'fg2', 2); K('fg2', 2.6, .5, { gap: 1 });
      cut('two1', 0, 'tw', { az: -17 }); K('two1', 1, 20, { az: -9 }); to('two2', .1, 'tw3', 1.5); to('two3', .1, 'tw3J', 2.2); to('two4', .1, 'twB', 1.3);
      to('two5', .1, 'tw6', 1.8); to('two5', 2.1, 'tw6J', 3); K('two5', 'end', .5, { same: 1 }); to('two6', '20%', 'tw1', 1.7);
      cut('de1', 0, 'de'); to('de2', 0, 'de10', 1.7); to('de2', 1.8, 'deJ', 3.2); K('de2', 'end', .5, { same: 1 });
      cut('mi1', 0, 'mi', { az: -22 }); K('mi1', 1, 20, { az: -12 }); to('mi2', .1, 'mi1', 1.5); to('mi2', '78%', 'mi2', 1.2); to('mi2c', '62%', 'mi3', 1.3);
      cut('bk1', 0, 'hk', { az: -14 }); K('bk1', 1, .5, { same: 1 }); K('try2', 0, .2, { same: 0 }); to('try2', 0, 'hkn', 1.8); to('try2', 2, 'hkJ', 3.2); K('try2', 'end', .4, { same: 1 }); to('try3', '30%', 'hk1', 1.7);
      cut('yt1', 0, 'yt'); K('yt1', 1, .5, { same: 1 }); K('yt2', 0, .2, { same: 0 }); to('yt2', 0, 'ytn', 1.8); to('yt2', 2, 'ytJ', 3.2); K('yt2', 'end', .4, { same: 1 }); to('yt3', .3, 'yt1', 1.7);
      cut('end1', 0, 'fr'); to('end1', 1, 'fr3', 2.4); to('end1', '55%', 'frJ', 2.8); K('end1', 'end', .6, { same: 1 });
    },
    words: function (O) {
      var h12 = F(3) + ' + ' + F2(4), yt = F(2) + ' + ' + F2(5);
      O('<div class="bigw">' + E(h12, B('7')) + '</div>', 'left:0;width:1280px;top:130px', 'open1', .2, 'open4', 0);
      O('<p class="hd" style="text-align:center;font-size:52px">× 12</p>', 'left:0;width:1280px;top:310px', 'open2', '20%', 'open4', 0); O('<div class="bigw">' + E(x('4x') + ' + ' + x2('3x'), B('84')) + '</div>', 'left:0;width:1280px;top:390px', 'open2', '50%', 'open4', 0);
      O('<p class="hd" style="text-align:center">Why is that allowed?</p>', 'left:0;width:1280px;top:570px', 'open3', .2, 'open4', 0);
      O('<p class="hd">Copies</p>', COL + 'top:64px', 'open4', .5, 'row1', 0); O('<p>12 copies of one side.<br>12 copies of the other.</p>', COL + 'top:128px', 'open4', '36%', 'row1', 0);
      O('<p class="hd">One row</p>', COL + 'top:64px', 'row1', .3, 'row2', 0); O(V(x('x') + ' + ' + A('2')), COL + 'top:128px', 'row1', '28%', 'row2', .1); O('<p>We don\'t know how long <i class="x">x</i> is.</p>', COL + 'top:226px', 'row1', '66%', 'row2', 0);
      O('<p class="hd">3 copies of the row</p>', COL + 'top:64px', 'row2', .3, 'hole1', 0); O(V(n('3(') + x('x') + ' + ' + A('2') + n(')')), COL + 'top:128px', 'row2', .4, 'hole1', 0);
      O('<p><b>How many <i class="x">x</i> bricks?<br>How many ones?</b></p>', COL + 'top:240px', 'row3', .1, 'row4', 0); O('<p>Along the rows: 3 lots of <span class="m">' + x('x') + ' + 2</span></p>', COL + 'top:240px;width:450px', 'row4', .3, 'hole1', 0); O('<p>Down the columns:</p>', COL + 'top:300px', 'row4', '55%', 'hole1', 0); O(V(x('3x') + ' + ' + A('6')), COL + 'top:336px', 'row4', '72%', 'hole1', 0); O('<p>The same wall.</p>', COL + 'top:436px', 'row5', '38%', 'hole1', 0);
      O('<p class="hd">What about <span class="m">' + x('3x') + ' + ' + A('2') + '</span>?</p>', COL + 'top:64px', 'hole1', .3, 'eq1', 0); O('<p><b>What would that wall look like?</b></p>', COL + 'top:150px', 'hole1', '55%', 'hole2', 0); O('<p>The <i class="x">x</i> was copied 3 times.<br>The 2 was not.</p>', COL + 'top:150px', 'hole2', '18%', 'eq1', 0); O('<p><b>Copy every piece.</b></p>', COL + 'top:250px', 'hole2', '66%', 'eq1', 0);
      O('<p class="hd">Two equal walls</p>', COL + 'top:64px', 'eq1', .3, 'fr1', 0); O('<p>3 rows above, 3 rows below.<br>7 in each row: 3 × 7 = 21</p>', COL + 'top:240px', 'eq1', '46%', 'eq2', 0); O(wk('check', '<div class="eq"><span class="m">3(5 + 2) = 21 ✓</span></div>'), COL + 'top:440px', 'eq3', 'end', 'fr1', 0); O(wk('', E(n('3(') + x('x') + ' + ' + A('2') + n(')'), B('21'))), COL + 'top:140px', 'eq1', '22%', 'fr1', 0); O(wk('open', E(x('3x') + ' + ' + A('6'), B('21'))), COL + 'top:212px', 'eq2', .1, 'fr1', 0); O(wk('− 6', E(x('3x'), B('15'))), COL + 'top:284px', 'eq2', '55%', 'fr1', 0); O(wk('÷ 3', E(x('x'), B('5'))), COL + 'top:356px', 'eq3', '55%', 'fr1', 0);
      O(E(F(3) + ' + ' + A('2'), B('5')), COL + 'top:56px', 'fr1', '30%', 'fr3', 0); O('<p><b>How could you get a whole <i class="x">x</i>?</b></p>', COL + 'top:190px', 'fr2', .1, 'fr3', 0);
      O(wk('', E(F(3) + ' + ' + A('2'), B('5'))), COL + 'top:56px', 'fr3', .1, 'fg1', 0); O('<p><b>3 copies of the top.</b></p>', COL + 'top:170px', 'fr3', .3, 'fr3', '62%'); O('<p><b>3 copies of both.</b></p>', COL + 'top:170px', 'fr3', '68%', 'fr5', 0); O('<p>Equal walls, copied the same number of times, are still equal.</p>', COL + 'top:222px', 'fr4', .2, 'fr5', 0);
      O(wk('× 3', E(x('x') + ' + ' + A('6'), B('15'))), COL + 'top:150px', 'fr6', .2, 'fg1', 0); O(wk('− 6', E(x('x'), B('9'))), COL + 'top:222px', 'fr7', '62%', 'fg1', 0); O(wk('check', '<div class="eq"><span class="m">9 ÷ 3 + 2 = 5 ✓</span></div>'), COL + 'top:306px', 'fr7', 'end', 'fg1', 0); O('<p>One third, two thirds,<br>three thirds: one whole <i class="x">x</i>.</p>', COL + 'top:170px', 'fr5', '30%', 'fr6', 0); O('<p>Mended, not vanished.<br>One whole <i class="x">x</i> is 3 times as long as <span class="m">' + F(3) + '</span>.</p>', COL + 'top:250px', 'fr6', '25%', 'fr7', 0);
      O('<p class="hd">Forget to copy the 2?</p>', COL + 'top:64px', 'fg1', .3, 'two1', 0); O(E(x('x') + ' + ' + A('2'), B('15')), COL + 'top:136px', 'fg1', '30%', 'two1', 0); O('<p><b>Are the walls still equal?</b></p>', COL + 'top:240px', 'fg1', '55%', 'fg2', 0); O('<p>No: 4 ones are missing.</p>', COL + 'top:240px', 'fg2', .4, 'two1', 0); O('<p>x = 13?<br>13 ÷ 3 + 2 is not 5.</p>', COL + 'top:300px', 'fg2', '60%', 'two1', 0);
      O(wk('', E(F(2) + ' + ' + F2(3), B('5'))), COL + 'top:56px', 'two1', .4, 'de1', 0);
      O('<p><b>Do 3 copies mend<br>the halves?</b></p>', COL + 'top:180px', 'two2', .2, 'two3', 0); O('<p>' + x2('3 thirds') + ': one whole <i class="x">x</i>.<br>' + x('3 halves') + ': one and a half.</p>', COL + 'top:180px', 'two3', .3, 'two4', 0); O('<p><b>How many copies<br>mend both?</b></p>', COL + 'top:180px', 'two4', .1, 'two5', 0);
      O('<p>' + x('6 halves') + ' make ' + x('<b>3</b> whole <i>x</i>') + '.<br>' + x2('6 thirds') + ' make ' + x2('<b>2</b> whole <i>x</i>') + '.</p>', COL + 'top:256px', 'two5', '22%', 'two6', 0); O(wk('× 6', E(x('3x') + ' + ' + x2('2x'), B('30'))), COL + 'top:160px', 'two5', '50%', 'de1', 0); O(wk('check', '<div class="eq"><span class="m">3 + 2 = 5 ✓</span></div>'), COL + 'top:540px', 'two6', '70%', 'de1', 0); O(wk('tidy', E(x('5x'), B('30'))), COL + 'top:232px', 'two6', .1, 'de1', 0); O(wk('÷ 5', E(x('x'), B('6'))), COL + 'top:304px', 'two6', '26%', 'de1', 0); O('<p><b>Common denominator:</b> the number of copies that mends every piece.</p>', COL + 'top:410px', 'two6', '46%', 'de1', 0);
      O('<p class="hd">Decimals</p>', COL + 'top:64px', 'de1', .5, 'mi1', 0); O(wk('', E(x('0.3x') + ' + ' + A('1.5'), B('3'))), COL + 'top:140px', 'de1', .6, 'mi1', 0); O('<p>0.3x is 3 tenths of <i class="x">x</i>.</p>', COL + 'top:230px', 'de1', '36%', 'de2', 0); O('<p><b>How many copies?</b></p>', COL + 'top:276px', 'de1', '72%', 'de2', 0); O(wk('× 10', E(x('3x') + ' + ' + A('15'), B('30'))), COL + 'top:212px', 'de2', '30%', 'mi1', 0); O('<p>All whole numbers now.</p>', COL + 'top:310px', 'de2', '80%', 'mi1', 0);
      O('<p class="hd">Taking copies away</p>', COL + 'top:64px', 'mi1', .5, 'bk1', 0); O(V(A('10') + n(' − 2(') + x('x') + ' − ' + A('1') + n(')')), COL + 'top:140px', 'mi1', '30%', 'bk1', 0); O('<p>Say <i class="x">x</i> is as long as 4 ones.</p>', COL + 'top:236px', 'mi1', '78%', 'mi2', 0);
      O(V(A('10') + ' − ' + x('2x')), COL + 'top:226px', 'mi2', '60%', 'mi2c', '66%'); O('<p><b>Too much, or too little?</b></p>', COL + 'top:330px', 'mi2b', .1, 'mi2c', 0); O('<p>1 too many, each time.</p>', COL + 'top:330px', 'mi2c', '30%', 'mi2c', '66%'); O(V(A('10') + ' − ' + x('2x') + ' + 2'), COL + 'top:226px', 'mi2c', '72%', 'bk1', 0); O('<p>Put 1 back, twice.</p>', COL + 'top:330px', 'mi2c', '72%', 'mi4', 0);
      O('<p><b>Test it with <span class="m"><i class="x">x</i> = 4</span></b></p>', COL + 'top:330px', 'mi4', .1, 'bk1', 0);
      [['10 − 2(3) = 4', 'mi4', '26%'], ['10 − 8 + 2 = 4 ✓', 'mi4', '48%'], ['10 − 8 − 2 = 0 ✗', 'mi4', '72%']].forEach(function (r, i) { O('<p class="m" style="font-size:36px">' + r[0] + '</p>', COL + 'top:' + (380 + 52 * i) + 'px', r[1], r[2], 'bk1', 0); });
      O(wk('', E(h12, B('7'))), COL + 'top:56px', 'bk1', .4, 'yt1', 0); O('<p><b>Why 12 copies?</b></p>', COL + 'top:180px', 'bk1', '70%', 'try2', 0); O('<p id="gtxt"></p>', COL + 'top:230px', 'bk1', '72%', 'try2', 0); O('<p id="gtx2"></p>', COL + 'top:470px', 'try3', 'end', 'yt1', 0);
      O(wk('× 12', E(x('4x') + ' + ' + x2('3x'), B('84'))), COL + 'top:160px', 'try2', '45%', 'yt1', 0); O(wk('tidy', E(x('7x'), B('84'))), COL + 'top:232px', 'try3', .1, 'yt1', 0); O(wk('÷ 7', E(x('x'), B('12'))), COL + 'top:304px', 'try3', '50%', 'yt1', 0); O(wk('check', '<div class="eq"><span class="m">4 + 3 = 7 ✓</span></div>'), COL + 'top:388px', 'try3', '92%', 'yt1', 0);
      O('<p class="hd">Your turn</p>', COL + 'top:64px', 'yt1', 0, 'yt1', '27%'); O(wk('', E(yt, B('7'))), COL + 'top:56px', 'yt1', '28%', 'end1', 0); O('<p><b>How many copies?<br>What is <i class="x">x</i>?</b></p>', COL + 'top:180px', 'yt1', '60%', 'yt2', 0);
      O(wk('× 10', E(x('5x') + ' + ' + x2('2x'), B('70'))), COL + 'top:160px', 'yt2', '45%', 'end1', 0); O(wk('tidy', E(x('7x'), B('70'))), COL + 'top:232px', 'yt3', .1, 'end1', 0); O(wk('÷ 7', E(x('x'), B('10'))), COL + 'top:304px', 'yt3', '16%', 'end1', 0); O(wk('check', '<div class="eq"><span class="m">5 + 2 = 7 ✓</span></div>'), COL + 'top:388px', 'yt3', '78%', 'end1', 0);
      O('<p>Fractions don\'t vanish. You mend them.</p>', COL + 'top:64px', 'end1', .1, 'end1', 99); O('<p class="hd">Copy everything,</p>', COL + 'top:160px', 'end1', '38%', 'end1', 99); O('<p class="hd">on both sides,</p>', COL + 'top:212px', 'end1', '54%', 'end1', 99); O('<p class="hd">until every piece is whole.</p>', COL + 'top:264px', 'end1', '70%', 'end1', 99);
    },
    draw: function (v) { S.draw(v.s, { op: v.op, same: v.same, gap: v.gap, rowf: v.rowf, colf: v.colf, colt: ['3x', '6'] }); },
    asks: function (at) { return [
      { t: at('fr2', 'end') + .05, to: at('fr3', 0), q: 'The brick is a third of x. How could you get a whole x?', o: ['Take away 2', 'Make 3 copies', 'Make 2 copies', 'Add a third'], a: 1, ok: 'Yes. Three thirds make a whole.', no: 'How many thirds make one whole?' },
      { t: at('two4', 'end') + .05, to: at('two5', 0), q: 'Halves and thirds. How many copies mend both?', o: ['2', '3', '5', '6'], a: 3, ok: 'Yes. 6 is in the 2s and in the 3s.', no: 'It must be in the 2 times table and the 3 times table.' },
      { t: at('yt1', 'end') + .05, to: at('yt2', 0), q: 'x over 2, plus x over 5, equals 7. What is x?', o: ['x = 1', 'x = 7', 'x = 10', 'x = 70'], a: 2, ok: 'Yes: 5 + 2 = 7.', no: 'Test it. Half of your number, plus a fifth of it, must make 7.' }]; },
    setGuess: function (g) { guess = g; $('gtxt').innerHTML = g == null ? '' : 'Your guess was ' + g + '.'; $('gtx2').innerHTML = g == null ? '' : g === 12 ? '<b>Your guess was right.</b>' : 'Your guess was ' + g + '. It was 12.'; },
    guess: function () { var q = $('gx').value; if (q === '') { $('gx').focus(); return false; } this.setGuess(Math.max(0, Math.min(99, Math.round(+q)))); return true; }
  });
})();
