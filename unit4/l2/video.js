/* The Lesson 2 video: an equation with x on both sides is two savers climbing. Player: lib/player.js. Picture: lib/race.js. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, C = Tide.COL, k = Race.K;
  var T = new Tide($('cv'), { nx: 10, ny: 4, layer: $('layer'), keep: true, alpha: true }), R = Race(T, 10), guess = null;
  function x(q) { return '<span class="x">' + q + '</span>'; } function A(q) { return '<span class="A">' + q + '</span>'; } function B(q) { return '<span class="B">' + q + '</span>'; }
  function E(l, r) { return '<div class="eq"><span class="m">' + l + ' = ' + r + '</span></div>'; }
  function wk(rows) { return '<table class="wk mv">' + rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</table>'; }
  var COL = 'left:64px;width:430px;';
  U4Player({
    id: 'u4-02', T: T,
    V: { hill: 0, water: 0, dots: 0, floor: 0, az: -8, el: 8, dist: 27.5, tx: 4.45, ty: 2, th: 2.9, sx: .195, gaps: 0, sy: 0, scrim: 0,
      Lm: 3, Lb: 5, Rm: 1, Rb: 13, day: -1, tow: 1, rib: 0, run: 0, peg: 0, gd: 0, gap: 0, mx: 4, meet: 0, back: 0, coins: 0, jar: 0, pour: 0, slab: 0, lift: 0, amt: 1, starts: 0, low: 0, flat: 0, ax: 0, guess: 0, nm: 0 },
    moves: function (K) {
      var D3 = { az: -8, el: 8, dist: 27.5, th: 2.9, tx: 4.45, ty: 2, flat: 0, back: 0, sx: .195 }, FLAT = { az: 0, el: 0, dist: 28, th: 3.3, flat: 1, back: 1, tx: 5, floor: 0, sx: .185 };
      function plus(a, b) { return Object.assign({}, a, b); }
      // Two savers
      K('jar1', 0, 1.6, { floor: 1 }); K('jar1', .3, .9, { day: 0, peg: 1, nm: 1 }); K('jar2', 0, .8, { ax: 1, coins: 1 }); K('jar3', .2, .8, { guess: 1 });
      K('jar1', .1, 7, { az: -26 });
      // Watch the gap
      K('gap1', '45%', .7, { gaps: 1, nm: 0, peg: 0 }); K('gap2', .1, 1.1, { day: 1, run: 1, gd: 1 }); K('gap2', '52%', 1.1, { day: 2, run: 2, gd: 2 });
      K('gap4', 0, .8, { rib: 1 });  K('gap5', '20%', .8, { day: 3, run: 3, gd: 3 }); K('gap5', '42%', 1, { day: 4, run: 4, gd: 4 });  K('gap5', '72%', .6, { meet: 1 });
      K('gap6', 0, .6, { peg: 1 }); K('gap6', 0, 3, { day: 10, run: 9, gaps: 0, nm: 0 }); K('gap6', 0, .5, { guess: 0 });
      // What solving really does
      K('do1', 0, .6, { peg: 0 }); K('do1', '30%', 2.4, { rib: 0 });
      // x coins from every tower, on both sides: light them, then lift them away
      K('do2', '34%', .01, { Lm: 2, Rm: 0, amt: 1, slab: 1, lift: 0 }); K('do2', '88%', 2.4, { lift: 1 }); K('do2', 'end+2', .01, { slab: 0 }); K('do3', 0, 2.4, FLAT); K('do3', 0, 1.2, { tow: .35, rib: 1 }); K('do6', '8%', 1.2, { Lb: 0, Rb: 8 }); K('do6', '56%', 1.2, { Lm: 1, Rb: 4 }); K('do7', 0, 1, { tow: 0 });
      // When x disappears
      K('non1', 0, .7, { meet: 0, rib: 0, coins: 0, ax: 0, floor: 0, back: 0 }); K('non1', .8, .1, { Lm: 3, Lb: 5, Rm: 3, Rb: 13, day: 0, run: 0, gd: 0 }); K('non1', .8, .1, D3); K('non1', 1, .8, { tow: 1, floor: 1, ax: 1, coins: 1, peg: 1, nm: 1 });
      K('non3', 0, 3.4, { day: 6, run: 6, gd: 6 }); K('non3', 0, .5, { gaps: 1, nm: 0, peg: 0 }); K('non3', '40%', 1, { rib: 1 });
      K('non4', 0, .5, { peg: 0, rib: 0, gaps: 0 }); K('non4', '26%', .01, { Lm: 0, Rm: 0, amt: 3, slab: 1, lift: 0 }); K('non4', '40%', 2.2, { lift: 1 }); K('non4', '72%', 2, FLAT); K('non4', '72%', 1.2, { tow: .35, rib: 1, gap: 1 }); K('non4', '72%', .01, { slab: 0 }); K('non4', '72%', 2, { day: 10, gd: 4 });
      // Always equal
      K('all1', 0, .7, { rib: 0, gap: 0, coins: 0, ax: 0, floor: 0, back: 0, tow: 0 }); K('all1', .8, .1, { Lm: 2, Lb: 6, Rm: 2, Rb: 6, day: 0, run: 0, pour: 0 }); K('all1', .8, .1, plus(D3, { az: -10, el: 9, dist: 20, th: 1.9, tx: 4.9, sx: .17 })); K('all1', 1, .8, { jar: 1 });
      K('all3', '4%', 3.4, { pour: 1 }); K('all4', 0, .6, { jar: 0 }); K('all4', .6, .01, plus(FLAT, { day: -1, tow: 0, back: 0 })); K('all4', .7, .7, { back: 1, ax: 1, coins: 1, tow: .35, rib: 1 }); K('all4', .7, 2.4, { day: 10 }); K('all5', .2, 1.8, { Lm: 0, Rm: 0 });
      // See it before you solve it
      K('see1', 0, .6, { floor: 0, tow: 0, rib: 0, ax: 0, coins: 0, back: 0 });
      // Your turn
      K('try1', 0, .1, { Lm: 4, Lb: 1, Rm: 4, Rb: -3, day: 0, low: .75 }); K('try1', .1, .8, { back: 1, ax: 1, coins: 1 }); K('try1', '62%', .8, { starts: 1 }); K('try2', .1, .7, { rib: 1 }); K('try2', '52%', .5, { starts: 0 }); K('try2', .3, 3, { day: 7 }); K('try2', .3, .1, { gd: 3 }); K('try2', '66%', .6, { gap: 1 });
      K('end1', 0, .5, { gap: 0, rib: 0 }); K('end1', .55, .1, { Lm: 3, Lb: 5, Rm: 3, Rb: 13, day: 9, low: 0 }); K('end1', .7, .6, { rib: 1 }); K('end1', '42%', 2, { Lm: 0, Rm: 0 }); K('end1', '66%', .6, { gap: 1 });
    },
    words: function (O, at) {
      O('<div class="bigw">' + E(x('3x') + ' + ' + A('5'), x('3x') + ' + ' + B('13')) + '</div>', 'left:0;width:1280px;top:190px', 'open1', .2, 'open3', '100%');
      O('<div class="bigw">' + E(A('5'), B('13')) + '</div>', 'left:0;width:1280px;top:330px', 'open1', '72%', 'open3', '100%');
      O('<p class="hd" style="text-align:center">a mistake?</p>', 'left:0;width:1280px;top:480px', 'open2', '55%', 'open3', 0);
      O('<p class="hd">Two savers</p>', COL + 'top:64px', 'jar1', .3, 'gap1', 0);
      O('<p>' + A('<b>Yousef</b>') + ': 5 coins, 3 more a day</p>', COL + 'top:150px', 'jar1', '6%', 'gap1', 0); O('<p>' + B('<b>Lina</b>') + ': 13 coins, 1 more a day</p>', COL + 'top:198px', 'jar1', '55%', 'gap1', 0);
      O(E(x('3x') + ' + ' + A('5'), x('x') + ' + ' + B('13')), COL + 'top:290px', 'jar2', '40%', 'gap1', 0); O('<p><b>On which day are they equal?</b></p>', COL + 'top:400px', 'jar3', .1, 'gap1', 0);
      O('<p id="gtxt"></p>', COL + 'top:446px', 'jar3', .3, 'gap1', 0);
      O(E(x('3x') + ' + ' + A('5'), x('x') + ' + ' + B('13')), COL + 'top:56px', 'gap1', .1, 'do1', 0);
      var tb = [['day', A('Yousef'), B('Lina'), 'gap'], [0, 5, 13, 8], [1, 8, 14, 6], [2, 11, 15, 4], [3, 14, 16, 2], [4, 17, 17, 0]], tm = [['gap1', .1], ['gap1', '30%'], ['gap2', '16%'], ['gap2', '66%'], ['gap5', '30%'], ['gap5', '55%']];
      tb.forEach(function (r, i) { O('<table class="tb4' + (i ? '' : ' h') + (i === 5 ? ' win' : '') + '"><tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr></table>', COL + 'top:' + (156 + i * 50) + 'px', tm[i][0], tm[i][1], 'do1', 0); });
      O('<p><b>What is happening to the gap?</b></p>', COL + 'top:480px', 'gap3', .1, 'gap4', 0); O('<p>It closes by 2 a day: 3 − 1.</p>', COL + 'top:480px', 'gap4', .2, 'gap6', 0); O('<p class="hd">One solution: <span class="m"><i class="x">x</i> = 4</span></p>', COL + 'top:500px;width:470px', 'gap6', '58%', 'do1', 0);
      O('<p class="hd">Same to both sides</p>', COL + 'top:64px', 'do1', .2, 'non1', 0);
      O(wk([['', E(x('3x') + ' + ' + A('5'), x('x') + ' + ' + B('13'))]]), COL + 'top:140px', 'do1', '60%', 'non1', 0); O(wk([['− ' + x('x'), E(x('2x') + ' + ' + A('5'), B('13'))]]), COL + 'top:212px', 'do3', .1, 'non1', 0); O(wk([['− 5', E(x('2x'), B('8'))]]), COL + 'top:284px', 'do6', '14%', 'non1', 0); O(wk([['÷ 2', E(x('x'), B('4'))]]), COL + 'top:356px', 'do6', '66%', 'non1', 0);
      O('<p><b>Did the meeting day move?</b></p>', COL + 'top:480px', 'do4', .1, 'do5', 0); O('<p>Still day 4.</p>', COL + 'top:480px', 'do5', '14%', 'do7', 0); O('<p>Simpler and simpler,<br>and the answer never moves.</p>', COL + 'top:470px', 'do7', '14%', 'non1', 0);
      O('<p class="hd">Now both save 3 a day</p>', COL + 'top:64px', 'non1', .9, 'all1', 0); O(E(x('3x') + ' + ' + A('5'), x('3x') + ' + ' + B('13')), COL + 'top:176px', 'non1', '52%', 'all1', 0);
      O('<p><b>When will they be equal?</b></p>', COL + 'top:290px', 'non2', .1, 'non3', 0); O('<p>Same climb. The gap stays 8.</p>', COL + 'top:290px', 'non3', '45%', 'non4', 0);
      O(wk([['− ' + x('3x'), E(A('5'), B('13'))]]), COL + 'top:280px', 'non4', '62%', 'all1', 0); O('<p>False, on every day.</p>', COL + 'top:380px', 'non5', '50%', 'all1', 0); O('<p class="hd">No solution</p>', COL + 'top:430px', 'non5', '80%', 'all1', 0);
      O('<p class="hd">Lina has two jars</p>', COL + 'top:64px', 'all1', .9, 'all4', 0); O('<p class="hd">One amount, two names</p>', COL + 'top:64px', 'all4', .1, 'see1', 0); O(E(x('2x') + ' + ' + A('6'), B('2(') + x('x') + B(' + 3)')), COL + 'top:176px', 'all1', '60%', 'see1', 0);
      O('<p><b>How will they compare?</b></p>', COL + 'top:290px', 'all2', .1, 'all3', 0); O(wk([['sort', E(x('2x') + ' + ' + A('6'), x('2x') + ' + ' + B('6'))]]), COL + 'top:264px', 'all3', '50%', 'see1', 0); O(wk([['− ' + x('2x'), E(A('6'), B('6'))]]), COL + 'top:336px', 'all5', '18%', 'see1', 0); O('<p>True, on every day.</p>', COL + 'top:430px', 'all5', '40%', 'see1', 0); O('<p class="hd">Infinitely many solutions</p>', COL + 'top:480px', 'all5', '76%', 'see1', 0);
      var P = ['M20 130L180 40|M20 90L180 65', 'M20 90L180 20|M20 140L180 70', 'M20 120L180 40|'], N = ['x = a number', 'false: 5 = 13', 'true: 6 = 6'], W = ['meet once', 'never meet', 'always together'], Z = ['one solution', 'no solution', 'infinitely many'], cl = ['different climbs', 'same climb,<br>different start', 'same climb,<br>same start'], t1 = ['22%', '46%', '70%'], t3 = [['see3', '40%'], ['see4', '40%'], ['see4', '74%']];
      P.forEach(function (d, i) { var q = d.split('|'); O('<div class="card3"><svg viewBox="0 0 200 160"><path d="M20 10V150H190" stroke="#5a6a8c" stroke-width="3" fill="none"/><path d="' + q[0] + '" stroke="#5CC8F2" stroke-width="' + (i === 2 ? 9 : 6) + '" fill="none"/>' + (q[1] ? '<path d="' + q[1] + '" stroke="#8DE070" stroke-width="6" fill="none"/>' : '<path d="M20 120L180 40" stroke="#8DE070" stroke-width="6" stroke-dasharray="16 16" fill="none"/>') + (i ? '' : '<circle cx="100" cy="82" r="10" fill="#fff"/>') + '</svg><p class="mm m">' + N[i] + '</p><p><b>' + W[i] + '</b></p><p class="sm">' + Z[i] + '</p></div>', 'left:' + (92 + i * 376) + 'px;top:80px;width:344px', 'see1', t1[i], 'try1', 0); O('<p class="hd" style="text-align:center;font-size:32px">' + cl[i] + '</p>', 'left:' + (92 + i * 376) + 'px;top:510px;width:344px', t3[i][0], t3[i][1], 'try1', 0); });
      O('<p class="hd" style="text-align:center">Can you tell before you solve?</p>', 'left:0;width:1280px;top:520px', 'see2', .1, 'see3', 0);
      O(E(x('4x') + ' + ' + A('1'), x('4x') + ' − ' + B('3')), COL + 'top:56px', 'try1', '12%', 'end1', 0); O('<p class="hd">Your turn</p>', COL + 'top:64px', 'try1', 0, 'try1', '11%'); O('<p>One solution, none,<br>or infinitely many?</p>', COL + 'top:176px', 'try1', '55%', 'try2', .2); O('<p><b>Picture how each side climbs.</b></p>', COL + 'top:280px', 'try1', 'end', 'try2', .2);
      O('<p>Same climb: 4 and 4</p>', COL + 'top:180px', 'try2', '8%', 'end1', 0); O('<p>Different start: 1 and −3</p>', COL + 'top:228px', 'try2', '34%', 'end1', 0); O('<p class="hd">No solution</p>', COL + 'top:300px', 'try2', '86%', 'end1', 0);
      O('<p class="hd">When x disappears</p>', COL + 'top:64px', 'end1', .1, 'end1', 99); O('<p>both sides climb together.</p>', COL + 'top:166px', 'end1', '38%', 'end1', 99); O('<p>What is left tells you if they <b>started</b> together.</p>', COL + 'top:226px', 'end1', '66%', 'end1', 99);
    },
    draw: function (v, t, at) {
      T.S.towers = 0; T.S.lvl = 0; R.draw(v); R.axis(v.ax, v.flat, 'days, x', v.meet > .5 ? 4 : -1, v.low); R.jarScene(v.jar, v.pour);
      if (v.nm > .01) { T.label('nY', 'Yousef', v.run - .5, 2, (v.Lm * v.run + v.Lb) * k + .75, v.nm, 'A lf'); T.label('nL', 'Lina', v.run + .55, 2, (v.Rm * v.run + v.Rb) * k + .75, v.nm, 'B rt'); }
      if (guess != null) { T.flag('g', guess, 0, 0, '#FF6B4A', v.guess, true); T.label('g', 'your guess', guess, 0, 1.9, v.guess * (v.meet > .5 && guess === 4 ? 0 : 1), 'fl'); if (guess === 4 && v.meet > .5) T.label('g2', 'your guess was right', guess, 0, 1.9, v.guess, 'fl'); }
    },
    asks: function (at) { return [
      { t: at('do4', 'end') + .05, to: at('do5', 0), q: 'You took the same from both sides. Did the day they meet move?', o: ['Yes, it is earlier', 'Yes, it is later', 'No, still day 4', 'They no longer meet'], a: 2, ok: 'Right. Lower, but the same day.', no: 'Look along the bottom. Which day is under the meeting point?' },
      { t: at('non2', 'end') + .05, to: at('non3', 0), q: 'Both save 3 a day. Lina starts 8 ahead. When are they equal?', o: ['Day 4', 'Day 8', 'Every day', 'Never'], a: 3, ok: 'Yes. Watch the gap.', no: 'Does the gap get smaller if they climb at the same speed?' },
      { t: at('try1', 'end') + .05, to: at('try2', 0), q: '4x + 1 = 4x − 3. How many solutions?', o: ['One', 'None', 'Infinitely many'], a: 1, ok: 'Yes: same climb, different start.', no: 'Compare the climbs first. Then compare the starts.' }]; },
    setGuess: function (g) { guess = g; $('gtxt').innerHTML = g == null ? '' : 'Your guess: day ' + g; },
    guess: function () { var q = $('gx').value; if (q === '') { $('gx').focus(); return false; } this.setGuess(Math.max(0, Math.min(10, Math.round(+q)))); return true; }
  });
})();
