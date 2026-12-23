/* The Lesson 11 video: three glowing roads to one summit. Each road is as long as its number of steps.
   Player: lib/player.js. Picture: picture.js. Small pictures of the earlier lessons: cameo.js. Pairs and working: systems.js. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var T = new Tide($('cv'), { nx: 2, ny: 2, layer: $('layer'), keep: true, alpha: true }), H = Hill(T), Q = Roads, x = Q.L('x'), y = Q.L('y'), guess = null;
  function A(q) { return '<span class="A">' + q + '</span>'; } function B(q) { return '<span class="B">' + q + '</span>'; }
  function E(h, z) { return '<div class="eq" style="font-size:' + (z || 54) + 'px;line-height:1.2"><span class="m">' + h + '</span></div>'; }
  var OK = ' <span class="tick">✓</span>', NO = ' <span class="cross">✗</span>', COL = 'left:64px;width:440px;', S = { 1: Q.S1, 2: Q.S2, 3: Q.S3, 4: Q.S4, 5: Q.S5, 6: Q.S6, 7: Q.S7 }, HT = {};
  function row(l, r, c) { return '<table class="mvt ' + (c || '') + '"><tr><td>' + l + '</td><td>' + r + '</td></tr></table>'; }
  function step(i, l, r, c) { return '<table class="mvt lg ' + (c || 'rs') + '"><tr><td class="nb">' + i + '</td><td class="lb">' + l + '</td><td>' + r + '</td></tr></table>'; }
  function board(k, txt) { var q = k + txt; return HT[q] || (HT[q] = Hill.board(k, txt)); }
  var TOP1 = Hill.over(3, 4, 8, 9), TOP2 = Hill.over(8 / 3, 19 / 3, 6, 10, 1.2), CAM = Object.assign({}, Hill.CAM.hill), REST = { gG: 0, sG: 0, eG: 0 };
  var R5 = Q.sub(S[2], 0, 'x'), R6 = { alone: 'Take 2' + y, divide: 'Divide by 3', swap: 'Swap', times: 'Times 3', tidy: 'Tidy up', solve: 'Solve', back: 'Go back' };
  function hs(L) { return L.slice(0, -1).map(function (l) { return l.h; }); } var EQ = { s1: hs(Q.sub(S[1])), e1: hs(Q.elim(S[1])), s5: hs(Q.sub(S[5])) }, LS5 = [.7, .8, .9, 1], TN = function (h) { return '<span class="m">' + h + '</span>'; };
  U4Player({
    id: 'u4-11', T: T,
    V: { hill: 0, water: 0, dots: 0, floor: 0, az: -10, el: 21, dist: 38, tx: 1, ty: 1, th: 2.2, sx: .19, sy: 0, scrim: 0, op: 1, rise: 1, cloud: 1, peak: 0, bd: 1, lab: 0, grid: 0, ga: 0, gb: 0, px: 3, py: 4, mnx: 8, mny: 9, mu: 1.28, sys: 1, la: 0, lb: 0, m1: 0, m2: 0, mk: 0, sE: 0, eE: 0, sT: -1, eT: -1, sK: 0, eK: 0, hu: 0,
      gN: 4, gG: 0, gO: 0, gD: 1, gW: 1, sN: 4, sG: 0, sO: 0, sD: 1, sW: 1, sF: 0, eN: 4, eG: 0, eO: 0, eD: 1, eW: 1, cT: 0, all: 0, miss: 0, mf: 0, out: 0, nm: 0, lk: 0, lw: 0, tk: 0, ts: 0, sh: 0 },
    moves: function (K, at) {
      // Three roads
      K('open1', 0, 6.5, { az: 0, dist: 34.5 });
      K('open2', 0, .8, { gO: 1 }); K('open2', '28%', .8, { sO: 1 }); K('open2', '52%', .8, { eO: 1 });
      // The same summit
      K('up0', 0, .5, { gD: .35, eD: .35 }); K('up1', 0, .4, { sE: 1 }); K('up1', '14%', 1.4, { sG: 1 }); K('up1', '40%', 1.2, { sG: 2 }); K('up1', '64%', 1.1, { sG: 3 }); K('up1', '80%', 1.2, { sG: 4 });
      K('up2', 0, .5, { sD: .35, eD: 1, sE: 0, eE: 1 }); K('up2', .3, 1.2, { eG: 1 }); K('up2', '28%', 1.6, { eG: 2 }); K('up2', '64%', 1, { eG: 3 }); K('up2', '84%', 1, { eG: 4 });
      K('up3', 0, .5, { eD: .35, eE: 0, gD: 1 }); K('up3', 0, 2, { el: TOP1.el, dist: TOP1.dist, tx: TOP1.tx, ty: TOP1.ty, th: TOP1.th, sx: TOP1.sx, rise: 0, grid: 1, cloud: 0, gG: 4 }); K('up3', 0, .6, { bd: 0 });
      K('up3', 1.9, 1.1, { ga: 1 }); K('up3', 2.6, .4, { la: 1 }); K('up3', 2.9, 1.1, { gb: 1 }); K('up3', 3.6, .4, { lb: 1 }); K('up3', '72%', .5, { peak: 1 }); K('up3', '86%', .5, { nm: 1 });
      K('up4', .1, 2.2, Object.assign({}, CAM, { az: 0, rise: 1, grid: 0, ga: 0, gb: 0 })); K('up4', 0, .4, { la: 0, lb: 0 }); K('up4', 1.6, .6, { bd: 1, sD: 1, eD: 1, gD: 1 });
      K('up5', 0, 0, { eT: 4 }); K('up5', 0, .6, { gD: .3, sD: .3, nm: 0, eE: 1 }); K('up5', '24%', 1.8, { eT: 2 }); K('up5', '78%', 0, { eK: 2 });
      K('up6', 0, 0, { sT: 4 }); K('up6', 0, .5, { eE: 0, eD: .3, sD: 1, sE: 1 }); K('up6', .3, 1.7, { sT: 1 }); K('up6', '70%', 0, { sK: 1 });
      K('up7', 0, .4, { sE: 0, eE: 0, bd: 0 }); K('up7', 0, 2, { el: TOP1.el, dist: TOP1.dist, tx: TOP1.tx, ty: TOP1.ty, th: TOP1.th, sx: TOP1.sx, rise: 0, grid: 1 }); K('up7', 1.6, .7, { ga: 1, gb: 1 }); K('up7', 2, .5, { la: 1, lb: 1 }); K('up7', '40%', 1.1, { m1: 1 }); K('up7', '60%', .5, { nm: 1 }); K('up7', '84%', 1, { m2: 1 });
      // When two roads disagree
      K('slip1', 0, .4, { la: 0, lb: 0, nm: 0, peak: 0 }); K('slip1', 0, 0, { eT: -1, sT: -1, eK: 0, sK: 0, eG: 1, eW: 0, gW: 0 }); K('slip1', 0, 1.8, Object.assign({}, CAM, { az: 0, rise: 1, grid: 0, ga: 0, gb: 0, m1: 0, m2: 0, cloud: 1 })); K('slip1', .9, .7, { bd: 1, eD: 1, sD: 1, gD: .3, mk: 1 }); K('slip1', '46%', 2.2, { miss: 1 }); K('slip2', 0, .5, { mf: 1 });
      K('slip4', '60%', .8, { cloud: 0, peak: 1, nm: 1 });
      // Does it matter?
      K('mat1', 0, .6, { miss: 0, mf: 0, mk: 0, nm: 0, peak: 0, cloud: 1, gG: 0, sG: 0, eG: 0, gW: 1, eW: 1, gD: 1 });
      K('mat2', '30%', .6, { lab: 1 }); K('mat2', '40%', 1.6, { sG: 1 }); K('mat2b', 0, .4, { sG: 0 }); K('mat2b', 0, .3, { sys: 2 }); K('mat2b', '6%', 1.8, { gN: 5, sN: 7, eN: 3 }); K('mat2b', '52%', .5, { gD: .35, sD: .35, cT: 1 });
      K('mat3', 0, 1, { eG: 1 }); K('mat3', '34%', .9, { eG: 2 }); K('mat3', '66%', .9, { eG: 3 }); K('mat3', '72%', .9, { cloud: 0, peak: 1, nm: 1 });
      K('mat4', 0, .6, { sD: 1, eD: .55 }); K('mat5', .1, 1.4, { sG: 1 }); K('mat5', '38%', 1.4, { sG: 2 });
      [36, 45, 71, 81, 89].forEach(function (q, i) { K('mat6', q + '%', .6, { sG: 3 + i }); }); K('mat7', '2%', .6, { eD: 1 });
      // Look before you start
      K('look1', 0, .5, { op: 0 }); K('look1', .5, .01, { gG: 0, sG: 0, eG: 0, gN: 4, sN: 4, eN: 4, cT: 0, lab: 0, nm: 0, peak: 0, cloud: .75, gD: 1, sD: 1, eD: 1, gW: 0, sW: 0, eW: 0 }); K('look1', .55, .6, { op: 1 });
      K('look2', 0, .9, { gD: .3, eD: .3 }); K('look2', '40%', 2.4, { sG: 4 }); K('look3', 0, .9, { sD: .4, eD: 1, eN: 3 }); K('look3', '40%', 2, { eG: 3 }); K('look4', 0, .9, { eD: .4, gD: 1, gN: 3 }); K('look4', '40%', 2.2, { gG: 3 }); K('look4', 'end', .6, { sD: 1, eD: 1 });
      K('big1', 0, .5, { op: 0 }); K('big1', .5, .01, { sys: 4, gN: 4, sN: 4, eN: 4, gG: 0, sG: 0, eG: 0, gW: 1, sW: 1, eW: 1, cloud: 1 }); K('big1', .55, .6, { op: 1 });
      K('big2', 0, 1, { eN: 3, sN: 6, gN: 5, gD: .4, sD: .4 }); K('big2', '32%', 1, { eG: 1, lab: 1, cT: 1 }); K('big2', '58%', .8, { eG: 2 }); K('big2', '74%', .9, { eG: 3, cloud: 0, peak: 1 }); K('big2', '88%', .6, { nm: 1 });
      K('tie1', 0, .5, { op: 0 }); K('tie1', .5, .01, { sys: 7, sN: 4, eN: 4, gN: 4, eG: 0, nm: 0, peak: 0, cloud: 1, sD: 1 }); K('tie1', .55, .6, { op: 1 }); K('tie1', '22%', 1, { sG: 1 }); K('tie1', '56%', 1, { eG: 1 });
      [2, 3, 4].forEach(function (q, i) { K('tie2', 10 + i * 5 + '%', .45, { sG: q }); K('tie2', 27 + i * 5 + '%', .45, { eG: q }); }); K('tie2', '44%', .8, { cloud: 0, peak: 1, nm: 1 });
      // Change roads
      K('tank1', 0, .5, { op: 0 }); K('tank1', .5, .01, Object.assign({}, { sys: 5, gN: 3, sN: 4, eN: 3, sG: 0, eG: 0, gG: 0, nm: 0, peak: 0, cloud: 0, bd: 0, cT: 0, lab: 0, gD: 1, px: 8 / 3, py: 19 / 3, mnx: 6, mny: 10, mu: 1.2, rise: 0, grid: 1, el: TOP2.el, dist: TOP2.dist, tx: TOP2.tx, ty: TOP2.ty, th: TOP2.th, sx: TOP2.sx })); K('tank1', .55, .6, { op: 1, ts: 1 });
      K('tank1b', '44%', 0, { hu: 1 }); K('tank1', '22%', .4, { ga: .035 }); K('tank1', '40%', .8, { ga: .17 }); K('tank1', '68%', .4, { gb: .045 }); K('tank1', '86%', .8, { gb: .22 }); K('tank2', '8%', 1.5, { ga: 1 }); K('tank2', '20%', .4, { la: 1 }); K('tank2', '26%', 1.5, { gb: 1 }); K('tank2', '42%', .4, { lb: 1 }); K('tank2', 0, 4.4, { tk: 8 / 3 }); K('tank2', '60%', .6, { peak: 1, sh: 1 }); K('tank2', '82%', .4, { nm: 1 }); K('tank4', 0, .1, { gG: 2.1, gW: 0, sW: 0, sF: 2.4, sG: 2.4 });
      K('tank5', 0, .3, { nm: 0, sh: 0, ts: 0, la: 0, lb: 0 }); K('tank5', .05, 2.1, Object.assign({}, CAM, { rise: 1, grid: 0, ga: 0, gb: 0, cloud: .9, peak: 0 })); K('tank5', 1.4, .5, { bd: 1, gW: 1 }); K('tank5', 0, .1, { eD: .35, eW: 0 }); K('tank5', '66%', .15, { gW: 0, lw: 1 }); K('tank5', '67%', 1.8, { lk: 1 });
      K('tank5b', 0, .15, { lw: 0, sW: 1 }); K('tank5b', 0, .4, { sE: 1 }); K('tank5b', '34%', 1, { sG: 2.8 }); K('tank5b', '80%', .9, { sG: 3.2 });
      K('tank6', '14%', .9, { sG: 3.6 }); K('tank6', '58%', 1.1, { sG: 4 }); K('tank6', '66%', .9, { cloud: 0, peak: 1, nm: 1 });
      // Your turn
      K('try1', 0, .5, { op: 0 }); K('try1', .5, .01, { sys: 6, lk: 0, sE: 0, gN: 4, sN: 4, eN: 4, sF: 0, sG: 0, gG: 0, gW: 1, eD: 1, eW: 1, nm: 0, peak: 0, cloud: 1, px: 5, py: 3 }); K('try1', .55, .6, { op: 1 });
      K('try3', 0, 1.4, { gN: 5 }); K('try3', .2, .5, { gD: .4, eD: .4 }); K('try4', 0, 1.2, { sG: 1, lab: 1, cT: 1 }); K('try4', '40%', 1.1, { sG: 2 }); K('try4', '66%', .9, { sG: 3 }); K('try4', '82%', 1, { sG: 4 }); K('try4', '90%', .9, { cloud: 0, peak: 1, nm: 1 });
      K('try5', 0, .5, { eD: 1, gD: 1 });
    },
    words: function (O, at, has) {
      var T1 = COL + 'top:40px', T2 = COL + 'top:104px', a, i;
      function pair(k, i, io, o, oo) { O(E(Q.eq(S[k].A, 'A')), T1, i, io, o, oo); O(E(Q.eq(S[k].B, 'B')), T2, i, io, o, oo); }
      function hd(h, i, io, o, oo, tp) { O('<p class="hd">' + h + '</p>', COL + 'top:' + (tp || 196) + 'px', i, io, o, oo); }
      function name(k) { return '<span class="rnm r' + k + '">' + Q.NAME[k] + '</span>'; }
      function cam(h, i, io, o, oo, tp) { O(h, 'left:64px;top:' + tp + 'px', i, io, o, oo); }
      // Three roads
      pair(1, 'open1', .3, 'mat1', 0);
      hd('Three friends.<br>One answer in the mist.', 'open1', '40%', 'open2', 0); hd('Three roads', 'open2', .1, 'open3', 0); O('<p>Lina: ' + name('g') + '</p>', COL + 'top:262px', 'open2', .5, 'open3', 0); O('<p>Gus: ' + name('s') + '</p>', COL + 'top:306px', 'open2', '30%', 'open3', 0); O('<p>Priya: ' + name('e') + '</p>', COL + 'top:350px', 'open2', '54%', 'open3', 0);
      hd('Will they all get the same answer?', 'open3', .1, 'up0', 0);
      // The same summit
      hd('Gus: ' + name('s'), 'up0', .4, 'up2', 0); O('<p>One line of working, one lamp.</p>', COL + 'top:256px', 'up0', '30%', 'up1', 0); O(row('Swap', '2' + x + ' + (' + x + ' + 1) = 10', 'rs'), COL + 'top:256px', 'up1', '20%', 'up2', 0); O(row('Tidy up', '3' + x + ' + 1 = 10', 'rs'), COL + 'top:304px', 'up1', '46%', 'up2', 0); O(row('Solve', '3' + x + ' = 9, ' + x + ' = 3', 'rs'), COL + 'top:352px', 'up1', '68%', 'up2', 0); O(row('Go back', y + ' = 3 + 1 = 4', 'rs'), COL + 'top:400px', 'up1', '84%', 'up2', 0);
      cam(Cameo.scale({ w: 260, h: 230, L: [['x', 3], ['x', 3], ['y', 4]], R: [['b', 10, '10']] }), 'up0', '50%', 'up1', '22%', 470); cam(Cameo.scale({ w: 260, h: 230, L: [['x', 3], ['x', 3], ['x', 3], ['a', 1, '1']], R: [['b', 10, '10']], br: [2, 4] }), 'up1', '22%', 'up2', 0, 470);
      hd('Priya: ' + name('e'), 'up2', .1, 'up3', 0); O(row('Line up', '−' + x + ' + ' + y + ' = 1', 're'), COL + 'top:256px', 'up2', '12%', 'up3', 0); O(row('Take away', '3' + x + ' = 9', 're'), COL + 'top:304px', 'up2', '62%', 'up3', 0); O(row('Solve', x + ' = 3', 're'), COL + 'top:352px', 'up2', '74%', 'up3', 0); O(row('Go back', y + ' = 3 + 1 = 4', 're'), COL + 'top:400px', 'up2', '88%', 'up3', 0);
      function two(cut) { var c = cut ? ' class="cut"' : ''; return '<table class="two"><tr><td>2' + x + '&nbsp;</td><td' + c + '>+ ' + y + '</td><td>&nbsp;= 10</td></tr><tr><td>−' + x + '&nbsp;</td><td' + c + '>+ ' + y + '</td><td>&nbsp;= 1</td></tr></table>'; }
      cam(two(0), 'up2', '20%', 'up2', '46%', 490); cam(two(1), 'up2', '46%', 'up3', 0, 490);
      hd('Lina: ' + name('g'), 'up3', .1, 'up4', 0); O('<p>Two lines of light.</p><p style="margin-top:14px"><b>From above, the hill is her graph.</b></p>', COL + 'top:256px', 'up3', '14%', 'up4', 0); O(row('Read', '(3, 4)', 'rg'), COL + 'top:420px', 'up3', '86%', 'up4', 0);
      hd('Three roads, one summit. Why?', 'up4', .1, 'up5', 0);
      hd('Test (3, 4) at a lamp', 'up5', .1, 'up7', 0); O(row('Priya', '3' + x + ' = 9', 're') + row('', '3(3) = 9' + OK), COL + 'top:280px', 'up5', '56%', 'up7', 0); O(row('Gus', '2' + x + ' + (' + x + ' + 1) = 10', 'rs') + row('', '6 + 4 = 10' + OK), COL + 'top:400px', 'up6', '34%', 'up7', 0);
      hd('Every lamp is a line', 'up7', .1, 'up8', 0); O('<p>All of them go through (3, 4).</p>', COL + 'top:256px', 'up7', '52%', 'up8', 0);
      hd('Priya\'s lines, at (3, 4)', 'up8', .1, 'slip1', 0); O(row('', '6 + 4 = 10' + OK), COL + 'top:262px', 'up8', '4%', 'slip1', 0); O(row('', '−3 + 4 = 1' + OK), COL + 'top:310px', 'up8', '12%', 'slip1', 0); O('<div style="border-top:3px solid var(--ink);width:330px;padding-top:4px">' + row('Take away', '9 = 9' + OK, 're') + '</div>', COL + 'top:360px', 'up8', '24%', 'slip1', 0); O('<p><b>True take away true is true.</b><br>A fair move can\'t lose (3, 4).</p>', COL + 'top:450px', 'up8', '50%', 'slip1', 0);
      // When two roads disagree
      hd('Two different answers', 'slip1', .1, 'slip3', 0); O(row('Line up', '−' + x + ' + ' + y + ' = 1', 're') + row('Take away', x + ' = 9', 're'), COL + 'top:256px', 'slip1', '30%', 'slip3', 0);
      O('<p>Marcus: (9, 10)<br>Gus: (3, 4)</p><p style="margin-top:14px"><b>What does that tell them?</b></p>', COL + 'top:380px', 'slip2', '10%', 'slip3', 0);
      hd('Somebody slipped', 'slip3', .1, 'slip5', 0); O('<p>Test both pairs, in both equations.</p>', COL + 'top:250px', 'slip3', '62%', 'slip5', 0);
      O(row('Marcus', '10 = 9 + 1' + OK, 'rm'), COL + 'top:306px', 'slip4', '6%', 'slip5', 0); O(row('', '18 + 10 = 28' + NO), COL + 'top:354px', 'slip4', '34%', 'slip5', 0); O(row('Gus', '4 = 3 + 1' + OK, 'rs') + row('', '6 + 4 = 10' + OK), COL + 'top:424px', 'slip4', '70%', 'slip5', 0);
      hd('The slip', 'slip5', .1, 'mat1', 0); O(row('Marcus', '2' + x + ' − (−' + x + ') = ' + x + NO, 'rm') + row('Fair', '2' + x + ' − (−' + x + ') = 3' + x + OK, 're'), COL + 'top:256px', 'slip5', '10%', 'mat1', 0); O('<p>A second road: is something wrong?<br><b>Both equations: who is right?</b></p>', COL + 'top:390px', 'slip5', '50%', 'mat1', 0);
      // Does it matter?
      hd('Same answer every time. So does it matter which road you use?', 'mat1', .1, 'mat2', 0, 130); O('<p id="gres"></p>', COL + 'top:270px', 'look1', '40%', 'look2', 0);
      hd('Each new line that you write is one step', 'mat2', '20%', 'mat2b', 0, 130); O('<p>One line, one lamp.</p>', COL + 'top:240px', 'mat2', '62%', 'mat2b', 0);
      pair(2, 'mat2b', '6%', 'look1', 0); hd('Priya looks first', 'mat2b', '30%', 'mat4', 0); cam(Cameo.trays({ w: 400, h: 190, rows: [{ t: [['x', 3], ['y', 2]], p: 17, c: 'A' }, { t: [['x', 5], ['y', -2]], p: 7, c: 'B' }] }), 'mat2b', '50%', 'mat3', 0, 440);
      cam(Cameo.trays({ w: 400, h: 100, rows: [{ t: [['x', 8]], p: 24, c: 'W' }] }).replace(/fW/g, 'fg'), 'mat3', .4, 'mat4', 0, 470);
      O(row('Add', '8' + x + ' = 24', 're'), COL + 'top:256px', 'mat3', '10%', 'mat4', 0); O(row('Solve', x + ' = 3', 're'), COL + 'top:304px', 'mat3', '38%', 'mat4', 0); O(row('Go back', '9 + 2' + y + ' = 17, ' + y + ' = 4', 're'), COL + 'top:352px', 'mat3', '66%', 'mat4', 0); O('<p class="hd re"><span class="rnm">3 steps</span></p>', COL + 'top:412px', 'mat3', '88%', 'mat4', 0);
      hd('Gus always swaps', 'mat4', .1, 'mat5', 0); O('<p>He always starts with ' + x + '.</p>', COL + 'top:256px', 'mat4', '56%', 'mat5', 0);
      a = [['mat5', 4], ['mat5', 40], ['mat6', 38], ['mat6', 47], ['mat6', 73], ['mat6', 83], ['mat6', 91]]; R5.forEach(function (l, i) { O(step(i + 1, R6[l.id], l.h), COL + 'top:' + (190 + i * 51) + 'px', a[i][0], a[i][1] + '%', 'look1', 0); });
      O('<p class="sm">Don\'t follow every line. Just count.</p>', COL + 'top:560px', 'mat6', .1, 'mat7', 0); O('<p class="hd rs"><span class="rnm">7 steps</span></p>', COL + 'top:566px', 'mat7', .1, 'look1', 0); O('<p class="sm">Starting with ' + y + ': 6 steps</p>', 'left:230px;top:576px;width:300px', 'mat7', '66%', 'look1', 0);
      // Look before you start
      function cd(k, r, n) { return '<div class="card2 r' + r + '">' + Q.eq(S[k].A, 'A') + '<br>' + Q.eq(S[k].B, 'B') + '<small>' + Q.NAME[r] + ': ' + n + ' steps</small></div>'; }
      hd('Look before you start', 'look1', .3, 'big1', 0, 48); if (has('mat3')) { O(cd(1, 's', 4), 'left:64px;top:130px', 'look1', .4, 'look2', 0); O(cd(2, 'e', 3), 'left:64px;top:290px', 'look1', .6, 'look2', 0); O('<p><b>What made these roads short?</b></p>', COL + 'top:460px', 'look1', .8, 'look2', 0); }
      else O('<p><b>Which road should you take?</b></p><p style="margin-top:10px">What should you look for?</p>', COL + 'top:140px', 'look1', .6, 'look2', 0);
      function cue(k, h, m) { return '<div class="cue r' + k + '"><span class="ib">' + Cameo.icon(k, 50) + '</span><b>' + Q.NAME[k] + '</b><span>' + h + '<br>' + M(m) + '</span></div>'; } function M(h) { return '<span class="m">' + h + '</span>'; }
      O(cue('s', 'a letter alone, or a 1 in front', y + ' = ' + x + ' + 1 &nbsp; ' + x + ' + 3' + y + ' = 15'), 'left:64px;top:130px', 'look2', .1, 'big1', 0); O(cue('e', 'matching or opposite numbers', '+2' + y + ' and −2' + y), 'left:64px;top:266px', 'look3', '10%', 'big1', 0); O(cue('g', 'both say ' + M(y + ' = ') + ', small numbers', y + ' = 2' + x + ' + 1 &nbsp; ' + y + ' = −' + x + ' + 7'), 'left:64px;top:402px', 'look4', '10%', 'big1', 0);
      pair(4, 'big1', .5, 'tie1', 0); hd('Horrible numbers. Which road?', 'big1', .7, 'big2', 0); hd('Opposites. Add.', 'big2', .1, 'tie1', 0); O(row('Add', '100' + x + ' = 400', 're'), COL + 'top:256px', 'big2', '38%', 'tie1', 0); O(row('Solve', x + ' = 4', 're'), COL + 'top:304px', 'big2', '62%', 'tie1', 0); O(row('Go back', '12 − 58' + y + ' = −46, ' + y + ' = 1', 're'), COL + 'top:352px', 'big2', '78%', 'tie1', 0); hd('Big numbers, short road', 'big2', '84%', 'tie1', 0, 430);
      pair(7, 'tie1', .5, 'tank1', 0); hd('Two roads are open', 'tie1', .7, 'tie2', '44%');
      function two4(k, L, l, i0, a, b) { O('<p class="r' + k + '" style="font-weight:700"><span class="rnm">' + l + '</span></p>', 'left:' + i0 + 'px;top:252px;width:210px', 'tie1', a, 'tank1', 0); L.forEach(function (q, i) { O('<p class="cl4">' + TN(q.h) + '</p>', 'left:' + i0 + 'px;top:' + (296 + i * 44) + 'px;width:230px', i ? 'tie2' : 'tie1', i ? b + i * 5 - 3 + '%' : a, 'tank1', 0); }); }
      two4('s', Q.sub(S[7]), 'Gus', 64, '26%', 8); two4('e', Q.elim(S[7]), 'Priya', 300, '60%', 25);
      hd('4 steps on both', 'tie2', '44%', 'tank1', 0); O('<p><b>Can you say why you chose it?<br>Then it is a good choice.</b></p>', COL + 'top:500px', 'tie2', '64%', 'tank1', 0);
      // Change roads
      hd('Two water tanks', 'tank1', .6, 'tank1b', '80%', 48); O('<p><b class="A">Tank A</b> loses 100 every hour.</p>', COL + 'top:110px', 'tank1', '40%', 'tank1b', 0); O('<p><b class="B">Tank B</b> gains 200.</p>', COL + 'top:152px', 'tank1', '80%', 'tank1b', 0);
      O('<p>' + x + ' is the number of hours.</p>', COL + 'top:110px', 'tank1b', .1, 'tank1b', '80%'); O('<p>' + y + ' is the water, in hundreds of litres.</p>', COL + 'top:152px', 'tank1b', '24%', 'tank1b', '80%');
      pair(5, 'tank1b', '82%', 'try1', 0); O('<div id="tanks"></div>', 'left:64px;top:300px', 'tank1', .6, 'tank5', 0, tanks);
      hd('When are they equal?', 'tank1b', '82%', 'tank3', 0); hd('Is about 2.7 hours good enough?', 'tank3', .1, 'tank4', 0, 190); hd('Roughly: yes.<br>The exact minute: no.', 'tank4', '14%', 'tank5', 0, 190);
      hd('Lina changes roads', 'tank5', '50%', 'try1', 0); O(row('Swap', '−' + x + ' + 9 = 2' + x + ' + 1', 'rs'), COL + 'top:256px', 'tank5b', '40%', 'try1', 0); O(row('Tidy up', '3' + x + ' = 8', 'rs'), COL + 'top:306px', 'tank5b', '82%', 'try1', 0); O(row('Solve', x + ' = 2' + Q.fq(2, 3), 'rs'), COL + 'top:356px', 'tank6', '10%', 'try1', 0); O(row('Go back', y + ' = 6' + Q.fq(1, 3), 'rs'), COL + 'top:406px', 'tank6', '60%', 'try1', 0); O('<p>' + Q.fq(2, 3) + ' of 60 minutes = 40 minutes</p>', COL + 'top:470px', 'tank6', '34%', 'try1', 0); O('<p><b>2 hours 40 minutes, exactly</b></p>', COL + 'top:512px', 'tank6', '66%', 'try1', 0);
      // Your turn
      pair(6, 'try1', .5, 'end1', 0); hd('Don\'t solve it yet. Look.', 'try1', '64%', 'try2', 0); hd('Which road, and why?', 'try2', .1, 'try3', 0); hd(x + ' is alone: ' + name('s') + ' is open', 'try3', .1, 'try4', 0); O('<p><b>Pause the video now.</b><br>What is at the summit?</p>', COL + 'top:312px', 'try3', '40%', 'try4', 0);
      hd('Gus\'s road', 'try4', .1, 'end1', 0); [['Swap', '3(2' + y + ' − 1) + 2' + y + ' = 21', 2], ['Tidy up', '8' + y + ' − 3 = 21', 44], ['Solve', '8' + y + ' = 24, ' + y + ' = 3', 66], ['Go back', x + ' = 2(3) − 1 = 5', 82]].forEach(function (q, i) { O(row(q[0], q[1], 'rs'), COL + 'top:' + (250 + i * 47) + 'px', 'try4', q[2] + '%', 'end1', 0); });
      hd('Check (5, 3) in both', 'try5', .1, 'end1', 0, 460); O(row('', '5 = 2(3) − 1' + OK), COL + 'top:516px', 'try5', '30%', 'end1', 0); O(row('', '15 + 6 = 21' + OK), COL + 'top:563px', 'try5', '62%', 'end1', 0);
      ['Look at the shape', 'Choose, and say why', 'Climb', 'Check in both equations'].forEach(function (w, i) { O('<p class="stpw"><b>' + (i + 1) + '</b>' + w + '</p>', COL + 'top:' + (150 + i * 66) + 'px', 'end1', [2, 24, 54, 66][i] + '%', 'end2', 99); }); O('<p class="sm">A second road is a good check too.</p>', COL + 'top:416px', 'end1', '90%', 'end2', 99); O('<p class="sm">Next: where do the two equations come from?</p>', COL + 'top:480px', 'end2', .2, 'end2', 99);
      function tanks(e) { var h = Math.min(8 / 3, V0.tk), a = 9 - h, b = 1 + 2 * h, k = 17; function tank(n, l, c, X) { return '<rect x="' + X + '" y="14" width="118" height="180" rx="12" class="tkb"/><rect x="' + (X + 5) + '" y="' + (189 - l * k) + '" width="108" height="' + l * k + '" rx="7" fill="' + c + '"/><text x="' + (X + 59) + '" y="' + (l < 2 ? 180 - l * k : 182) + '" text-anchor="middle" font-size="26" font-weight="700" fill="' + (l < 2 ? c : '#0E1320') + '">' + (h > .01 && h < 2.66 ? '' : h > 2 ? '6.3' : V0.hu > .5 ? l : l * 100) + '</text><text x="' + (X + 59) + '" y="224" text-anchor="middle" font-size="24" font-weight="700" fill="' + c + '">' + n + '</text>'; }
        e.style.transform = ''; $('tanks').innerHTML = '<svg width="420" height="232" viewBox="0 0 420 232" style="font-family:var(--sans)">' + tank('Tank A', a, '#5CC8F2', 4) + tank('Tank B', b, '#8DE070', 150) + (V0.hu > .5 ? '<text x="290" y="104" font-size="24" fill="#FF7FA8">hundreds</text><text x="290" y="132" font-size="24" fill="#FF7FA8">of litres</text>' : '<text x="290" y="118" font-size="24" fill="#F6F3EA">litres</text>') + '</svg>'; }
    },
    draw: function (v) {
      V0 = v; var s = S[Math.round(v.sys)] || S[1], A = Q.lin(s.A), B = Q.lin(s.B);
      function rd(k) { var n = v[k + 'N'], g = v[k + 'G'], c = Math.floor(g + .06); return { n: n, go: g, op: v[k + 'O'], dim: v[k + 'D'], bdim: .35 + .65 * v[k + 'D'], walk: v[k + 'W'], lab: v.lab * (g > .1 ? 1 : 0), from: k === 's' ? v.sF : 0, out: k === 'e' && v.mk > .02 ? 3 : 0, at: k !== 'g' && v[k + 'T'] >= 0 ? v[k + 'T'] : null, ok: k === 'g' ? 0 : Math.round(v[k + 'K']), eo: k === 'g' ? 0 : v[k + 'E'], eq: EQ[k + v.sys], ls: k === 's' && v.sys === 5 ? LS5 : null, col: k === 's' && v.sys === 5 ? Q.COL.g : null, html: board(k, k === 'g' && v.sys === 4 && v.cT > .5 ? 'no easy points' : v.cT > .5 && c ? c + (c === 1 ? ' step' : ' steps') : '') }; }
      var rl = v.rise > .5, nm = v.sys === 5 ? (rl ? '(2' + Q.fq(2, 3) + ', 6' + Q.fq(1, 3) + ')' : 'about (2.7, 6.3)') : Q.pt(s.x, s.y);
      H.draw({ op: v.op, rise: v.rise, cloud: v.cloud, peak: v.peak, name: nm, nop: v.nm, boards: v.bd, g: rd('g'), s: rd('s'), e: rd('e'), miss: v.miss, mf: v.mf, ml: '(9, 10)', mk: v.mk, xn: v.sys === 5 ? 'hours, x' : '', yn: v.sys === 5 ? 'hundreds of litres, y' : '', more: v.m1 > 0 ? [{ id: 'm1', e: [3, 0, 9], col: '#FF9E4A', g: v.m1 }, { id: 'm2', e: [0, 1, 4], col: '#F6F3EA', g: v.m2 }] : null, tags: rl ? null : v.sys === 5 ? [{ id: 'a', h: 'Tank A', x: 5, y: 4.9, op: v.la, cls: 'lA' }, { id: 'b', h: 'Tank B', x: 5.2, y: 9.2, op: v.lb, cls: 'lB' }] : [{ id: 'a', h: Q.eq(S[1].A), x: 6.2, y: 8.1, op: v.la, cls: 'lA' }, { id: 'b', h: Q.eq(S[1].B), x: 1.7, y: 8.4, op: v.lb, cls: 'lB' }, { id: 'c', h: '3' + x + ' = 9', x: 3, y: .9, op: v.m1 > .7 ? 1 : 0, cls: 'lE' }, { id: 'd', h: y + ' = 4', x: 7, y: 4, op: v.m2 > .7 ? 1 : 0, cls: 'lW' }], grid: v.grid, px: v.px, py: v.py, nx: Math.round(v.mnx), ny: Math.round(v.mny), u: v.mu, A: A, B: B, ga: v.ga, gb: v.gb, sh: v.sh, link: { a: 'g', b: 's', f: 2.1, g: 2.4, t: v.lk, w: v.lw } });
    },
    asks: function (at) { return [
      { t: at('open3', 'end') + .05, to: at('up0', 0), q: 'Three roads. Will they all get the same answer?', o: ['Yes, always', 'No, three answers', 'Only with easy numbers', 'I am not sure'], a: 0, any: true, ok: 'Let\'s see why.', no: 'Let\'s see.' },
      { t: at('big1', 'end') + .05, to: at('big2', 0), q: '97x + 58y = 446 and 3x − 58y = −46. Which road would you take?', o: ['Graph', 'Substitution', 'Elimination', 'None. The numbers are too big.'], a: 2, any: true, ok: 'You saw the opposites. Watch how short it is.', no: 'Look at the two y terms while you watch.' },
      { t: at('try2', 'end') + .05, to: at('try3', 0), q: 'x = 2y − 1 and 3x + 2y = 21. Which road would you take?', o: ['Substitution, because x is alone', 'Elimination, because the 2y can cancel', 'Graph, to see it'], a: 0, any: true, ok: 'That road takes 4 steps.', no: 'That gets there too. Now look at the letter that is alone.' }]; },
    setGuess: function (g) { guess = g; $('gres').innerHTML = g ? 'You said you use <b class="r' + g + '"><span class="rnm">' + Q.NAME[g] + '</span></b> most.' : ''; },
    guess: function () { this.setGuess(guess); return true; }
  });
  var V0; document.querySelectorAll('#gf .go').forEach(function (b) { b.addEventListener('click', function () { guess = b.dataset.w; }); });
})();
