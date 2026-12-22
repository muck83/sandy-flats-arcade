/* The Lesson 14 video: Lesson 1's flooded hill, when "exactly 60" becomes "at most 60". Player: lib/player.js. Picture: picture.js.
   Three maps take turns: the party (12 by 20), and an 8 by 8 graph for Gus's shortcut and for "your turn". */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, C = Tide.COL, H = Tide.H, IC = window.U4_ICON;
  var T = new Tide($('cv'), { nx: 12, ny: 20, layer: $('layer'), keep: true, alpha: true }), P = Land(T), guess = null;
  function sp(c, d) { return function (q) { return '<span class="' + c + '">' + (q || d) + '</span>'; }; } var x = sp('x', '<i>x</i>'), y = sp('y', '<i>y</i>'), a = sp('A'), b = sp('B');
  function M(h) { return '<span class="m">' + h + '</span>'; } function E(h, z) { return '<div class="eq" style="font-size:' + (z || 58) + 'px">' + M(h) + '</div>'; }
  function wk(rows) { return '<table class="wk">' + rows.map(function (r) { return '<tr' + (r[0] ? ' class="' + r[0] + '"' : '') + '>' + r.slice(1).map(function (c) { return '<td' + (/^[\d(−]/.test(c) ? ' class="n"' : '') + '>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'; }
  var OK = '<span class="tick">✓</span>', NO = '<span class="cross">✗</span>', COL = 'left:64px;width:430px;';
  var cost = x('6x') + ' + ' + y('3y'), eA = cost + ' ≤ ' + a('60'), eB = x() + ' + ' + y() + ' ≥ ' + b('12');
  function clamp(q) { return Math.max(0, Math.min(1, q)); } function flat(n) { return n < 0 ? '−' + -n : String(n); }
  var ONE = { op: '<=', a: 6, b: 3 }, TWO = { op: '>=', a: 1, b: 1, c: 12 }, GUS = { op: '<=', a: 1, b: -1, c: 2 }, T1 = { op: '<=', a: -1, b: 1, c: 3 }, T2 = { op: '>', a: 2, b: 1, c: 6 };
  var DOTS = []; for (var i = 0; i <= 12; i++) for (var j = 0; j <= 20; j++) if (6 * i + 3 * j <= 60 && i + j >= 12) DOTS.push([i, j]);
  // the crab's walk: it never leaves the allowed side, and in the end it meets the edge
  var WAY = [[0, 0], [3, 4], [1, 9], [4, 8], [6, 8]];
  function way(w) { var k = Math.min(WAY.length - 2, Math.floor(w)), f = w - k, p = WAY[k], q = WAY[k + 1]; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; }
  var SIDE = { az: -34, el: 32, dist: 53, th: 2.6, tx: 6, ty: 9.5, sx: .16 }, TOP = { el: 90, az: 0, dist: 54, th: 0, tx: 6, ty: 9.2, sx: .2 }, ISLE = { az: -40, el: 38, dist: 49, th: .6, tx: 6, ty: 9.6, sx: .17 }, NEAR = { az: -46, el: 35, dist: 48.5, th: .7, tx: 5.9, ty: 10.1, sx: .162 }, SMALL = { el: 90, az: 0, dist: 22.4, th: 0, tx: 4, ty: 3.7, sx: .19 };

  U4Player({
    id: 'u4-14', T: T,
    V: Object.assign({ hill: 1, grow: 1, flat: 0, lvl: 1, water: 1, wet: 1, lineA: 0, floor: 1, sy: 0, scrim: 0, ax: 1, cA: 0, cB: 0, spA: 99, spB: 99, lA: 1, lB: 0, dA: 0, dB: 0, both: 0, isle: 0, gr: 0, ra: 0, rb: 0, c: 60,
      p1: 0, p2: 0, ask: 0, zero: 0, crab: 0, way: 0, g: 0, gz: 0, edge: 0, ring: 0, corner: 0, ch: 0, eg: 0, dots: 0, half: 0, nm: 0, last: 0, sw: 0, vg: 0, gt: 0, t14: 0, fin: 0, spot: 0, ol: 0 }, SIDE),
    moves: function (K) {
      K('open1', 0, 8, { az: -28 }); K('open1', '46%', 2, { ol: 1 }); K('open2', 0, .6, { ol: 0 }); K('open2', 0, 8, { az: -36 }); K('open3', 0, 5, { az: -30 });
      // Not only the edge
      K('reg1', '20%', .5, { p1: 1 }); K('reg2', .2, .5, { p2: 1 }); K('reg5', 0, 6, { az: -37 });
      K('reg6', 0, 1.8, { cA: 1 }); K('reg6', '30%', .5, { p1: 0, p2: 0 }); K('reg6', '50%', .6, { g: 1 }); K('reg7', 0, 5, { az: -32 });
      // Which side? Look down, test, walk, look down again
      K('side1', 0, .8, { g: 0, cA: 0 }); K('side1', .3, 3, TOP); K('side1', 1.2, 1.4, { water: 0 }); K('side1', 1.8, 1.6, { grow: 0, flat: 1, wet: 0 });
      K('side3', '18%', .5, { zero: 1 });
      K('side5', 0, 2.2, Object.assign({}, SIDE, { el: 38 })); K('side5', .2, 1.8, { grow: 1, flat: 0 }); K('side5', 0, .8, { crab: 1, zero: 0 }); K('side5', '18%', 1.4, { way: 1 }); K('side5', '38%', 1.4, { way: 2 }); K('side5', '56%', 1.2, { way: 3 }); K('side5', '76%', 1.3, { way: 4 });
      K('side6', '58%', .6, { zero: 1 }); K('side6', '52%', .6, { crab: 0 }); K('side6', '52%', 2.6, TOP); K('side6', '52%', 1.8, { grow: 0, flat: 1 }); K('side7', 0, .02, { cA: 1, spA: 0 }); K('side7', .1, 3, { spA: 23 });
      // The sign is not a direction (8 by 8)
      K('trap1', 0, .5, { floor: 0, ax: 0, lA: 0, cA: 0, zero: 0, hill: 0 }); K('trap1', .6, .01, Object.assign({ spA: 0 }, SMALL)); K('trap1', .7, .7, { floor: 1, ax: 1 }); K('trap1', '66%', .8, { lA: 1 });
      K('trap3', '4%', .5, { zero: 1 }); K('trap3', '48%', .02, { cA: 1 }); K('trap3', '48%', 2.4, { spA: 13 });
      // Does the edge count?
      K('edge1', 0, .5, { floor: 0, ax: 0, lA: 0, cA: 0, zero: 0 }); K('edge1', .6, .01, Object.assign({ spA: 99 }, SIDE, { dist: 27, tx: 7.4, ty: 5.2, th: 3.4, el: 36, sx: .2, hill: 1, scrim: 1 })); K('edge1', .65, .02, { grow: 1, flat: 0, water: 1, wet: 1 }); K('edge1', .7, .7, { floor: 1, lA: 1 }); K('edge1', '34%', .8, { edge: 1 });
      K('edge3', '10%', .8, { cA: 1 }); K('edge3', '30%', 2, { el: 90, az: 0, th: 0, dist: 24, tx: 7.6, ty: 4.6, grow: 0, flat: 1, water: 0, wet: 0 }); K('edge3', '40%', .7, { edge: 0 }); K('edge3', '46%', .5, { spot: 1 }); K('edge4', 0, .6, { cA: 0 }); K('edge5', '6%', .5, { spot: 0, ring: 1 }); K('edge5', '26%', 1, { cA: 1 }); K('edge5', '72%', .8, { dA: 1 }); K('two1', 0, .5, { ring: 0 });
      // Two rules at once
      K('two1', 0, .8, { cA: 0 }); K('two1', 0, 2.4, Object.assign({ scrim: 0 }, TOP)); K('two1', 1.8, .7, { ax: 1, dA: 0 }); K('two1', '48%', .8, { lB: 1 });
      K('two2', '4%', .5, { zero: 1 }); K('two2', '60%', .02, { cB: 1 }); K('two2', '60%', .02, { spB: 0 }); K('two2', '62%', 2, { spB: 24 });
      K('two3', 0, .7, { cB: 0, zero: 0 }); K('two3', .1, .5, { isle: 1 }); K('two3', 0, 2.2, ISLE); K('two3', .6, 1.4, { gr: 1 }); K('two3', '26%', 1.8, { ra: 1 }); K('two3', '57%', .9, { ra: 0 }); K('two3', '64%', 1.8, { rb: 1 }); K('two3', 'end', .9, { rb: 0 });
      K('two4', 'end+3.4', 2, { ra: 1, rb: 1 }); K('two5', 0, 4, NEAR); K('two5', '40%', .6, { gz: 1 });
      K('two6', 0, .5, { corner: 1, gz: 0 }); K('two7', 0, .5, { corner: 0, eg: 1 }); K('two7', '56%', 1.8, { dots: 1 }); K('two7', '56%', .5, { eg: 0 }); K('two7', 0, 6, { az: -39 }); K('two8', 0, .6, { half: 1 }); K('two8', 'end', .5, { half: 0 });
      // The corner, exactly
      K('cor1', 0, .8, { dots: 0 }); K('cor1', '12%', .5, { corner: 1 }); K('cor1', '46%', 2.6, Object.assign({}, TOP, { dist: 21, tx: 7.6, ty: 5, scrim: 1 })); K('cor1', '46%', 1.6, { gr: 0, ra: 0, rb: 0 }); K('cor1', '70%', .7, { cA: 1, cB: 1, both: 1 }); K('cor1', '60%', .5, { isle: 0, ax: 0 }); K('cor4', '12%', .6, { ch: 1 });
      // Less and less money
      K('none1', 0, .8, { corner: 0, ch: 0, cA: 0, cB: 0, both: 0, isle: 1 }); K('none1', 0, 2, Object.assign({ scrim: 0 }, NEAR)); K('none1', .4, 1.2, { gr: 1, ra: 1, rb: 1, ax: 1 });
      K('none1', '36%', .8, { c: 54 }); K('none1', '47%', .8, { c: 48 }); K('none1', '58%', .8, { c: 42 }); K('none2', 0, 1, { c: 36 }); K('none2', .8, .5, { last: 1 }); K('none2', 'end+3.4', 1.2, { c: 30 }); K('none2', 'end+3.4', .5, { last: 0 }); K('none3', 0, 5, { az: -36 });
      // Your turn (8 by 8)
      K('try1', 0, .5, { isle: 0, floor: 0, ax: 0, lA: 0, lB: 0, ra: 0, rb: 0 }); K('try1', .6, .01, Object.assign({ gr: 0, c: 60, spA: 99, spB: 99, hill: 0 }, SMALL)); K('try1', .7, .7, { floor: 1, ax: 1 }); K('try1', '20%', .8, { lA: 1 }); K('try1', '58%', .8, { lB: 1 });
      K('try3', 'end', .5, { t14: 1 }); K('try4', '50%', .5, { ring: 1 }); K('try4', 'end', .8, { cA: 1, cB: 1, both: 1 }); K('end1', 0, .8, { cA: 1 });
    },
    words: function (O) {
      O('<p class="hd">Exactly 60 SAR</p>', COL + 'top:64px', 'open1', .2, 'open2', 0); O(E(cost + ' = ' + a('60')), COL + 'top:128px', 'open1', '14%', 'open3', 4);
      O('<p class="hd">Now: at most 60 SAR</p>', COL + 'top:64px', 'open2', .1, 'reg1', 0); O('<p style="display:flex;align-items:center;gap:14px">' + IC.pop + '<span>' + x('<i>x</i> popcorn') + ': 6 SAR</span></p>' + '<p style="display:flex;align-items:center;gap:14px;margin-top:10px">' + IC.jui + '<span>' + y('<i>y</i> juice') + ': 3 SAR</span></p>', COL + 'top:216px', 'open2', '26%', 'reg1', 0); O('<p class="hd">What happens to the line?</p>', COL + 'top:390px', 'open3', .1, 'reg1', 0);
      O('<p class="hd">At most 60 SAR</p>', COL + 'top:64px', 'reg1', .1, 'side1', 0);
      O(wk([['', M('(4, 12)'), '60', OK]]), COL + 'top:140px', 'reg1', '40%', 'reg6', 0); O(wk([['', M('(2, 6)'), '30', '']]), COL + 'top:196px', 'reg2', .3, 'reg4', 0); O(wk([['', M('(2, 6)'), '30', OK]]), COL + 'top:196px', 'reg4', 0, 'reg6', 0, function () { });
      O('<p class="hd">Which places are allowed now?</p>', COL + 'top:300px', 'reg5', .1, 'reg6', 0);
      O('<p>The answer is a <b>region</b>: everything under the water, and the shoreline.</p>', COL + 'top:150px', 'reg6', '20%', 'side1', 0); O('<p>The line is only its edge.</p>', COL + 'top:290px', 'reg6', '78%', 'side1', 0); O(E(eA), COL + 'top:370px', 'reg7', .1, 'side1', 0); O('<p>≤ means “at most”</p>', COL + 'top:460px', 'reg7', '40%', 'side1', 0);
      O(E(eA), COL + 'top:56px', 'side1', .5, 'trap1', 0); O('<p class="hd">Which side is allowed?</p>', COL + 'top:170px', 'side2', .1, 'side3', 0); O('<p class="hd">Test (0, 0)</p>', COL + 'top:170px', 'side3', .1, 'side5', 0);
      O(wk([['', '6(0) + 3(0)', '0'], ['', '0 ≤ 60', OK]]), COL + 'top:236px', 'side3', '34%', 'side5', 0); O('<p class="hd">Why should the whole side agree?</p>', COL + 'top:390px', 'side4', .1, 'side5', 0);
      O('<p class="hd">Walk from (0, 0) and watch the price</p>', COL + 'top:170px', 'side5', .1, 'side6', '50%'); O('<p>To get over 60, it has to pass 60.</p>', COL + 'top:290px', 'side5', '66%', 'side7', 0); O('<p>Exactly 60 is only on the <span class="A">line</span>.</p>', COL + 'top:346px', 'side6', '10%', 'side7', 0);
      O('<p class="hd">One point speaks for its whole side</p>', COL + 'top:170px', 'side7', .1, 'trap1', 0);
      O(E(x() + ' − ' + y() + ' ≤ ' + a('2')), COL + 'top:56px', 'trap1', '60%', 'edge1', 0); O('<p>Gus: “Less than, so shade under the line.”</p>', COL + 'top:156px;width:400px', 'trap1', '20%', 'trap4', 0); O('<p class="hd">Test (0, 0). So which side is it?</p>', COL + 'top:270px', 'trap2', .1, 'trap3', 0);
      O(wk([['', '0 − 0', '0'], ['', '0 ≤ 2', OK]]), COL + 'top:264px', 'trap3', .2, 'trap4', 0); O('<p>Shade the side with (0, 0). Here it is <b>above</b> the line.</p>', COL + 'top:400px', 'trap3', '50%', 'trap4', 0);
      O('<div class="mvr2"><span>− <i>x</i></span>' + M('−' + y() + ' ≤ −' + x() + ' + ' + a('2')) + '</div>', COL + 'top:160px', 'trap4', '34%', 'edge1', 0); O('<div class="mvr2"><span>× −1</span>' + M(y() + ' <b class="turn">≥</b> ' + x() + ' − ' + a('2')) + '</div>', COL + 'top:222px', 'trap4', '62%', 'edge1', 0);
      O('<p class="hd">Why does it turn round?</p>', COL + 'top:330px', 'trap5', .1, 'trap6', 0); O(mirror(), COL + 'top:320px', 'trap6', .1, 'edge1', 0, function (e, t) { }); 
      O('<p class="hd">Does the edge count?</p>', COL + 'top:64px', 'edge1', .3, 'two1', 0); O(E(eA, 52), COL + 'top:130px', 'edge1', .9, 'edge4', .2); O(wk([['', '48 + 12', '60'], ['', '60 ≤ 60', '?']]), COL + 'top:230px', 'edge1', '62%', 'edge3', 0); O(wk([['', '48 + 12', '60'], ['', '60 ≤ 60', OK]]), COL + 'top:230px', 'edge3', 0, 'edge4', .2, function () { }); O('<p><b>≤</b> and <b>≥</b>: a solid edge.</p>', COL + 'top:360px', 'edge3', '50%', 'edge4', .2);
      O(E(cost + ' &lt; ' + a('60'), 52), COL + 'top:130px', 'edge4', .5, 'two1', 0); O(wk([['', '48 + 12', '60'], ['', '60 &lt; 60', '?']]), COL + 'top:230px', 'edge4', '50%', 'edge5', 0); O(wk([['', '48 + 12', '60'], ['', '60 &lt; 60', NO]]), COL + 'top:230px', 'edge5', 0, 'two1', 0, function () { }); O('<p><b>&lt;</b> and <b>&gt;</b>: a dashed edge. It is where the region stops, but you can\'t stand on it.</p>', COL + 'top:360px', 'edge5', '56%', 'two1', 0);
      O(E(eA, 52), COL + 'top:56px', 'two1', .1, 'cor1', '46%'); O(E(eB, 52), COL + 'top:124px', 'two1', '46%', 'cor1', '46%'); O('<p class="hd">Which side is at least <span class="B">12</span>?</p>', COL + 'top:230px', 'two1', '80%', 'two2', 0);
      O(wk([['', '0 + 0', '0'], ['', '0 ≥ 12', NO]]), COL + 'top:226px', 'two2', '10%', 'two3', 0); O('<p>So it is the other side.</p>', COL + 'top:356px', 'two2', '62%', 'two3', 0);
      O('<p><b class="A">Blue flood</b>: costs too much</p>', COL + 'top:226px', 'two3', '26%', 'two5', 0); O('<p><b class="B">Green flood</b>: too few things</p>', COL + 'top:274px', 'two3', '64%', 'two5', 0); O('<p class="hd">What will stay dry?</p>', COL + 'top:350px', 'two4', .1, 'two5', 0);
      O('<p class="hd">High ground</p><p>Both rules are true here.</p>', COL + 'top:226px', 'two5', .2, 'two7', 0); O('<p class="hd">Is the corner the only answer?</p>', COL + 'top:350px', 'two6', .1, 'two7', 0);
      O(wk([['', M('(2, 14)'), '12 + 42', '54 ' + OK]]), COL + 'top:226px', 'two7', '8%', 'two8', 0); O(wk([['', '&nbsp;', '2 + 14', '16 ' + OK]]), COL + 'top:282px', 'two7', '26%', 'two8', 0); O('<p class="hd">45 different orders</p>', COL + 'top:370px', 'two7', '62%', 'cor1', 0);
      O('<p>(3.5, 11) is dry too. But you can\'t buy half a popcorn.</p>', COL + 'top:226px', 'two8', .3, 'cor1', 0); O('<p class="sm">Does your answer make sense in the story?</p>', COL + 'top:440px', 'two8', '66%', 'cor1', 0);
      O('<p class="hd">The corner: the most popcorn</p>', COL + 'top:236px', 'cor1', .2, 'cor1', '46%'); O('<p class="hd">Is it really (8, 4)?</p>', COL + 'top:64px', 'cor1', '50%', 'cor3', 0); O('<p>It is on both lines. How can you find it exactly?</p>', COL + 'top:136px', 'cor2', .1, 'cor3', 0);
      O('<p class="hd">The corner is on both lines</p>', COL + 'top:64px', 'cor3', .1, 'none1', 0); O(mv([['', cost + ' = ' + a('60')], ['× 3', x('3x') + ' + ' + y('3y') + ' = ' + b('36')]], 1), COL + 'top:176px', 'cor3', '10%', 'none1', 0); O('<div class="ruled">' + mv([['take away', x('3x') + ' = 24']], 1) + '</div>', COL + 'top:300px', 'cor3', '72%', 'none1', 0); O(mv([['', x() + ' = 8'], ['', y() + ' = 4']], 1), COL + 'top:372px', 'cor4', 0, 'none1', 0);
      O('<p class="hd">Less money</p>', COL + 'top:64px', 'none1', .2, 'try1', 0); O('<div class="eq" style="font-size:52px" id="less"></div>', COL + 'top:128px', 'none1', .3, 'try1', 0); O(E(eB, 52), COL + 'top:196px', 'none1', .3, 'try1', 0); O('<p>Only 12 juices: ' + M('(0, 12)') + '</p>', COL + 'top:300px', 'none2', .8, 'none3', 0); O('<p class="hd">What happens at 30?</p>', COL + 'top:360px', 'none2', '66%', 'none3', 0); O('<p class="hd">No solution</p><p>12 things cost at least 36 SAR.</p>', COL + 'top:300px', 'none3', .2, 'try1', 0);
      var g1 = E(y() + ' ≤ ' + x() + ' + ' + a('3')), g2 = E(y() + ' &gt; −' + x('2x') + ' + ' + b('6')); O(g1, COL + 'top:56px', 'try1', '20%', 'end1', 1e3); O(g2, COL + 'top:134px', 'try1', '58%', 'end1', 1e3); O('<p class="hd">Where is the corner? Is it a solution?</p>', COL + 'top:250px', 'try2', .1, 'try3', 0);
      O(mv([['', x() + ' + 3 = −' + x('2x') + ' + 6'], ['', x('3x') + ' = 3'], ['', x() + ' = 1, ' + y() + ' = 4']]), COL + 'top:240px', 'try3', '20%', 'end1', 0); O(wk([['', '4 ≤ 4', OK]]), COL + 'top:430px;width:300px', 'try4', '20%', 'end1', 0); O(wk([['', '4 &gt; 4', NO]]), COL + 'top:482px;width:300px', 'try4', '48%', 'end1', 0); O('<p>So (1, 4) is left out.</p>', COL + 'top:560px', 'try4', '80%', 'end1', 0);
      O('<p class="stp3"><b>1</b>Draw the edge</p>', COL + 'top:256px', 'end1', .1, 'end1', 1e3); O('<p class="stp3"><b>2</b>Test one point</p>', COL + 'top:322px', 'end1', '24%', 'end1', 1e3); O('<p class="stp3"><b>3</b>Keep what fits every rule</p>', COL + 'top:388px', 'end1', '50%', 'end1', 1e3);
    },
    draw: function (v, t, at) {
      var S = T.S, gus = t >= at('trap1', .55) && t < at('edge1', .55), you = t >= at('try1', .55), small = gus || you, k, h;
      T.setMap(small ? 8 : 12, small ? 8 : 20); T.setClues({ a: 6, b: 3, c: 60 }, { a: 1, b: 1, c: 12 }); S.tx = v.tx; S.ty = v.ty; if (small) { S.hill = 0; S.water = 0; }
      S.dots = 0; S.lineA = 0; S.floor = v.floor * (1 - v.isle); if (S.hill > .01) S.hill = v.hill * v.floor * (1 - v.isle);
      P.draw({ A: gus ? GUS : you ? T1 : Object.assign({ c: v.c }, ONE), B: gus ? null : you ? T2 : TWO, cA: v.cA, cB: v.cB, spA: v.spA, spB: v.spB, lA: v.lA, lB: v.lB, dA: v.dA, dB: you ? 1 : v.dB, both: v.both, isle: v.isle, gr: v.gr, ra: v.ra, rb: v.rb, sl: 3.4, slB: 1.05, cap: 3.4, t: t });
      if (small) P.axes(v.ax * v.floor, 'x', 'y'); else { T.axisLabels(v.ax * v.floor * (1 - v.scrim), 'popcorn', 'juice', 2, v.el > 80 ? 2 : 4); T.seg('ax', [0, 0, 0], [12, 0, 0], C.x, 1, v.ax * v.floor, .06); T.seg('ay', [0, 0, 0], [0, 20, 0], C.y, 1, v.ax * v.floor, .06); }
      function pt(id, px, py, lab, op, col, hh, r) { if (op < .01) return; var z = hh == null ? (S.hill > .5 ? T.h(px, py) : v.isle > .5 ? P.h(px, py) : 0) : hh; r = r || (small ? .13 : .3); T.seg(id, [px, py, z], [px, py, z + .12], col || '#ffffff', 1, op, r); if (lab) T.label(id, lab, px, py, z + .2, op, 'pt'); }
      pt('p1', 4, 12, '(4, 12)', v.p1); pt('p2', 2, 6, '(2, 6)', v.p2, null, H * S.grow * .5 + 0); 
      if (v.p2 > .01) T.seg('p2u', [2, 6, T.h(2, 6)], [2, 6, H], '#ffffff', 1, v.p2 * .6, .05);
      pt('zero', 0, 0, '(0, 0)', v.zero);
      if (v.crab > .01) { var w = way(v.way), cst = Math.round(6 * w[0] + 3 * w[1]); h = T.h(w[0], w[1]); T.crab(w[0], w[1], h + .05 + .25 * Math.abs(Math.sin(v.way * 12)) * (v.way % 1 > .02 && v.way % 1 < .98 ? 1 : 0), -.5, v.crab, 1.7); T.label('cr', cst + ' SAR', w[0], w[1], h + 2.5, v.crab, 'tag' + (cst === 60 ? ' good' : '')); for (k = 0; k < 24; k++) { var u = v.way * k / 24, q0 = way(u), q1 = way(v.way * (k + .55) / 24); T.seg('tr' + k, [q0[0], q0[1], T.h(q0[0], q0[1]) + .05], [q1[0], q1[1], T.h(q1[0], q1[1]) + .05], C.x, 1, v.crab * .8, .07); } T.seg('pole', [w[0], w[1], 0], [w[0], w[1], h], '#ffffff', 1, 0, .05); }
      T.label('la', '60 SAR', 6.5, 11.5, .1, v.ax * (v.el > 80 ? clamp((v.el - 80) / 9) : 0) * v.lA * (v.isle > .5 || small || v.cA > .3 && v.scrim > .5 ? 0 : 1) * (1 - v.grow), 'A'); T.label('lb', '12 things', 2.6, 6.5, .1, (v.el > 80 && !small ? v.lB : 0) * (1 - v.isle) * (1 - v.scrim), 'B');
      if (v.edge > .01) { h = T.h(8, 4); T.crab(8, 4, h + .06, -.3, v.edge, 1.1); T.label('ed', '(8, 4)', 8, 4, h + 1.5, v.edge, 'pt'); }
      if (!small && v.scrim > .5) { pt('sp', 8, 4, '', v.spot, null, 0, .17); if (!v.isle) P.ring('rs', 8, 4, .05, .22, '#ffffff', v.ring, .05); T.label('spl', '(8, 4)', 8.08, 4.05, .1, Math.max(v.spot, v.ring) * (1 - v.isle), 'pt'); }
      [[4, 12], [6, 8], [8, 4]].forEach(function (q, i) { pt('ol' + i, q[0], q[1], '(' + q[0] + ', ' + q[1] + ')', clamp(v.ol * 3 - i)); });
      if (you) { P.ring('rg', 1, 4, .05, .17, '#ffffff', v.ring, .045); if (v.ring < .5) pt('t14', 1, 4, '', v.t14, null, 0); T.label('t14', '(1, 4)', 1.05, 4.05, .1, v.t14, 'pt'); }
      pt('co', 8, 4, v.ch > .5 || v.isle > .5 ? '(8, 4)' : '(8, 4)?', v.corner, null, v.isle > .5 ? .12 : 0, v.scrim > .5 ? .13 : .32);
      if (v.isle > .3) {
        pt('eg', 2, 14, '(2, 14)', v.eg); if (v.eg > .1) P.tent('eg', 2, 14, P.h(2, 14), 0, 0);
        DOTS.forEach(function (d, i) { var o = clamp(v.dots * 13 - d[0] * 1.3); if (o > .01) T.seg('d' + i, [d[0], d[1], Math.max(.04, P.h(d[0], d[1]))], [d[0], d[1], Math.max(.04, P.h(d[0], d[1])) + .1], '#ffffff', 1, o * (1 - v.half * .55), .17); });
        pt('hf', 3.5, 11, '(3.5, 11)', v.half, '#FF6B4A'); if (v.last > .01) { pt('ls', 0, 12, '(0, 12)', v.last, null, .1, .3); }
        T.label('lm', Math.round(v.c) + ' SAR', v.c / 14 + 2.6, v.c / 6 + 1.6, .3, t > at('none1', 0) && t < at('try1', 0) ? v.ra * clamp((v.c - 33) / 3) : 0, 'A');
      }
      if ($('less')) $('less').innerHTML = M(cost + ' ≤ ' + a(String(Math.round(v.c))));
      if (guess) { var gc = 6 * guess[0] + 3 * guess[1], gn = guess[0] + guess[1], o = Math.max(v.g, v.gz), gh = v.isle > .5 ? Math.max(0, P.h(guess[0], guess[1])) : Math.max(H, T.h(guess[0], guess[1])); T.flag('g', guess[0], guess[1], gh, '#FF6B4A', o, true); T.label('g', v.gz > .01 ? 'your order: ' + (gc <= 60 && gn >= 12 ? 'dry!' : gc > 60 ? 'too much money' : 'too few things') : 'your order: ' + gc + ' SAR', guess[0], guess[1], gh + 1.9, o, 'fl'); }
    },
    asks: function (at) { return [
      { t: at('reg5', 'end') + .05, to: at('reg6', 0), q: 'Priya can spend at most 60 SAR. Which places on the hill are allowed now?', o: ['Only the shoreline', 'Under the water, and the shoreline', 'Only under the water', 'All the dry land'], a: 1, ok: 'Yes. Less than 60 is fine, and so is exactly 60.', no: 'Try 30 SAR, 60 SAR and 80 SAR. Which of them can she spend?' },
      { t: at('trap2', 'end') + .05, to: at('trap3', 0), q: 'Put (0, 0) into x − y ≤ 2. What do you find?', o: ['True: shade the side with (0, 0)', 'True: shade the other side', 'False: shade the side with (0, 0)', 'False: shade the other side'], a: 0, ok: 'Yes. 0 − 0 is 0, and 0 is at most 2.', no: 'Work out 0 − 0. Is that at most 2? If it is true, that side is allowed.' },
      { t: at('try2', 'end') + .05, to: at('try3', 0), q: 'y ≤ x + 3 and y > −2x + 6. Where is the corner, and is it a solution?', o: ['(1, 4), and it is a solution', '(1, 4), but it is not a solution', '(3, 6), and it is a solution', '(3, 0), but it is not a solution'], a: 1, ok: 'Yes. Let\'s check it together.', no: 'At the corner, x + 3 = −2x + 6. Then test your point in both rules.' }]; },
    guess: function () { var p = $('gx').value, q = $('gy').value; if (p === '' || q === '') { (p === '' ? $('gx') : $('gy')).focus(); return false; } guess = [Math.max(0, Math.min(12, Math.round(+p))), Math.max(0, Math.min(20, Math.round(+q)))]; return true; },
    setGuess: function (g) { guess = g; }
  });
  function mv(rows, w) { return rows.map(function (r) { return '<div class="mvr2' + (w ? ' w' : '') + '"><span>' + r[0] + '</span>' + M(r[1]) + '</div>'; }).join(''); }
  /* 1 and 3 on a number line, and their reflections in 0 */
  function mirror() {
    var s = '', X = function (n) { return 200 + n * 52; }, i; s += '<path d="M20 120H380" stroke="#A9B4CC" stroke-width="3"/>'; for (i = -3; i <= 3; i++) s += '<path d="M' + X(i) + ' 112v16" stroke="#A9B4CC" stroke-width="3"/><text x="' + X(i) + '" y="158" fill="' + (i === 1 || i === -1 ? '#FFC94D' : i === 3 || i === -3 ? '#FF7FA8' : '#A9B4CC') + '" font-size="' + (i % 2 ? 30 : 22) + '" text-anchor="middle" font-family="STIX Two Text">' + flat(i) + '</text>';
    s += '<path d="M200 20V128" stroke="#fff" stroke-width="3" stroke-dasharray="8 7"/><path d="M' + X(1) + ' 104A52 44 0 0 0 ' + X(-1) + ' 104" fill="none" stroke="#FFC94D" stroke-width="4"/><path d="M' + X(3) + ' 104A156 84 0 0 0 ' + X(-3) + ' 104" fill="none" stroke="#FF7FA8" stroke-width="4"/>';
    [[1, '#FFC94D'], [-1, '#FFC94D'], [3, '#FF7FA8'], [-3, '#FF7FA8']].forEach(function (q) { s += '<circle cx="' + X(q[0]) + '" cy="120" r="10" fill="' + q[1] + '"/>'; });
    return '<svg width="400" height="170" viewBox="0 0 400 170" role="img" aria-label="1 and 3 reflected in 0 become negative 1 and negative 3">' + s + '</svg><div class="md" style="font-size:38px;display:flex;justify-content:space-between;width:400px"><span class="m">−3 &lt; −1</span><span class="m">1 &lt; 3</span></div>';
  }
})();
