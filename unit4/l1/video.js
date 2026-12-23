/* The Lesson 1 video. Everything on screen is worked out from one number, the time t, so it can be paused, scrubbed,
   turned with the mouse, or filmed frame by frame (U4V.seek(t), used by tools/film.js).
   K(line, offset, seconds, {values})  moves values of the picture, starting `offset` after that line starts
                                       ('40%' = that far through the line, 'end' = when its words stop)
   O(html, css, in line, offset, out line, offset)   words over the picture, faded in and out */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, IC = window.U4_ICON, stage = $('stage'), HMAX = Tide.H;
  var T = new Tide($('cv'), { nx: 12, ny: 20, layer: $('layer'), keep: true, alpha: true }), S = T.S;
  $('ip').innerHTML = IC.pop; $('ij').innerHTML = IC.jui;

  /* ---------- the clock: when each line starts ---------- */
  var L = [], byId = {}, CH = [], t0 = .4, END;
  U4_SCRIPT.forEach(function (c) { CH.push({ name: c.ch, t: t0 }); c.lines.forEach(function (l) { var o = { id: l[0], cap: l[1], t: t0, d: U4_VOICE[l[0]].d, gap: l[3], ask: l[4] }; L.push(o); byId[o.id] = o; t0 += o.d + o.gap; }); });
  END = t0;
  function at(id, off) { var l = byId[id]; if (typeof off === 'string' && off.slice(0, 4) === 'end+') return l.t + l.d + +off.slice(4); if (typeof off === 'string') return off === 'end' ? l.t + l.d : l.t + l.d * parseFloat(off) / 100; return l.t + (off || 0); }

  /* ---------- the moves ---------- */
  var V = { hill: 0, grow: 1, mix: 0, flat: 0, lvl: 0, water: 0, wet: 0, lineA: 0, lineB: 0, dots: 0, dotOp: 1, towers: 0, towerOp: 1, floor: 0, az: -10, el: 58, dist: 56, tx: 6, ty: 10, th: 0, sx: 0, sy: 0,
    ax: 0, arx: 0, ary: 0, pp: 0, pj: 0, spot: 0, pathOp: 1, t1p: 0, t1j: 0, t2: 0, t3: 0, tOp: 1, ruler: 0, lab: 0, dry: 0, under: 0, run: 0, rx: 4, dash: 0, swA: 0, crab: 0, cx: 4, cy: 12, st: 0, stOp: 1, sols: 0, all: 0, guess: 0, two: 0, tryp: 0, la: 0, lb: 0, pulse: 0, scrim: 0, bend: 0, cut: 0, cutOp: 0 };
  var TR = {}; Object.keys(V).forEach(function (k) { TR[k] = []; });
  function K(id, off, dur, vals) { var a = at(id, off); for (var k in vals) TR[k].push([a, a + dur, vals[k]]); }
  function sorted() { Object.keys(TR).forEach(function (k) { TR[k].sort(function (a, b) { return a[0] - b[0]; }); }); }
  function smooth(p) { return p <= 0 ? 0 : p >= 1 ? 1 : p * p * p * (p * (6 * p - 15) + 10); }
  function val(k, t) { var v = V[k], tr = TR[k]; for (var i = 0; i < tr.length; i++) { var q = tr[i]; if (t < q[0]) break; var stop = i + 1 < tr.length ? tr[i + 1][0] : 1e9, tt = Math.min(t, stop); v = v + (q[2] - v) * smooth(q[1] > q[0] ? (tt - q[0]) / (q[1] - q[0]) : 1); } return v; }

  var BEND = .2 / .27;   // the what-if: x popcorn cost 6x - 0.2x² (the hill's own number is 0.27)
  // The text column is the left 470 px. sx slides the picture to the right of it.
  var R3 = .16, RT = .2;
  // Every guess gets a place
  K('map1', 0, 2, { floor: 1, az: -16, el: 60, dist: 54, sx: .1, ty: 9.4 }); K('map1', 1.2, 1.2, { ax: 1 });
  K('map2', .1, 1.6, { arx: 1 }); K('map2', '48%', 1.8, { ary: 1 });
  K('map3', 0, .6, { arx: 0, ary: 0 }); K('map3', .3, 1.1, { pp: 1 }); K('map3', 1.4, .8, { pj: 1 }); K('map3', 2.2, .5, { spot: 1 });
  K('map4', .2, 2.6, { dots: 1 }); K('map4', '55%', .8, { guess: 1 });
  // Cost is a height
  K('up1', '40%', 3.4, { el: 26, az: -32, dist: 53, th: 2.6, sx: R3, ty: 9.5 }); K('up1', '75%', 1.4, { ruler: 1 }); K('up1', '30%', 1, { guess: 0, dotOp: .4 });
  K('up2', 0, 1.9, { dist: 27, tx: 3.6, ty: 3.6, th: 1.2, el: 28, ruler: 0, sx: .2, scrim: 1 }); K('up2', 0, .8, { pathOp: 0 });
  K('up2', '20%', 1.2, { t1p: 1 }); K('up2', '48%', .8, { t1j: 1 });
  K('up4', .5, 1, { t2: 1 }); K('up5', .5, 1, { t3: 1 });
  K('up6', 0, 2.2, { dist: 53, tx: 6, ty: 9.5, th: 2.6, az: -34, el: 28, spot: 0, sx: R3, ruler: 1, scrim: 0 }); K('up6', .2, 2.6, { towers: 1 }); K('up7', '10%', 1.6, { hill: 1 }); K('up7', '45%', 1, { towerOp: 0, tOp: 0, dotOp: 0 });
  // Flood the hill
  K('sea1', 0, 6, { az: -28, el: 30 }); K('sea1b', 0, 1, { lab: 1 });
  K('sea2b', 'end+3.4', .3, { water: 1, wet: 1 }); K('sea2b', 'end+3.4', 2.5, { lvl: 1 }); K('sea2b', 'end+3.4', .8, { lab: 0 });
  K('sea3', .1, .6, { under: 1, guess: 1 }); K('sea3', '55%', .6, { dry: 1 }); K('cut0', 0, .7, { under: 0, dry: 0, guess: 0 });
  K('cut0', 'end+.6', 2.4, { az: -14, el: 13, dist: 47, th: 3.4, ty: 8 }); K('cut0', 'end+.6', 1.6, { hill: .3, water: .42 }); K('cut1', '8%', .9, { cutOp: 1 });
  K('cut2', .3, 1.9, { cut: 4 }); K('cut2', '58%', 1.9, { cut: 8 }); K('cut2', 0, 5, { az: -20, el: 20 });
  K('cut3', .3, 4.6, { cut: 20 }); K('cut3', .3, 5, { az: -32, el: 32, dist: 53, th: 2.6, ty: 9.5 }); K('cut3', 'end', .8, { hill: 1, water: 1, lineA: 1 }); K('sea5', .2, .8, { cutOp: 0 }); K('sea5', 0, 7, { az: -36, el: 34 });
  // Why is it straight?
  K('why0', 'end+1.6', 2.4, { dist: 26, tx: 5.8, ty: 10.4, th: 3.6, az: -30, el: 36, water: .8, lineA: .8, sx: .17, scrim: 1 }); K('why1', .1, .6, { crab: 1 }); K('why0', 'end+1.6', 1, { ruler: 0, ax: 0 });
  K('why2', .5, 1.4, { cx: 5 }); K('why2', .5, 1.4, { st: 1 });
  K('why3', '58%', .8, { cy: 11, st: 1.5 }); K('why3', '80%', .8, { cy: 10, st: 2 });
  K('why4', '30%', .6, { cx: 6, st: 3 }); K('why4', '62%', .8, { cy: 8, st: 4 }); K('why4c', '4%', .6, { cx: 7, st: 5 }); K('why4c', '34%', .8, { cy: 6, st: 6 });
  K('why5', .3, 1.2, { cx: 8, st: 7 }); K('why5', 1.8, 1.2, { cy: 4, st: 8 }); K('why5', 3.4, 1.1, { cx: 9, st: 9 }); K('why5', 4.7, 1.1, { cy: 2, st: 10 }); K('why5', .3, 5, { dist: 36, ty: 9, tx: 6, th: 3, az: -28, el: 38 });
  K('bend1', 0, 1, { crab: 0, stOp: 0 }); K('bend1', 1, 1, { ax: 1 }); K('bend1', 0, 2.4, { dist: 53, tx: 6, ty: 9.5, th: 2.6, az: -34, el: 38, sx: R3, scrim: 0 }); K('bend2', 0, .4, { dash: 1 }); K('bend2', .2, 2.6, { bend: BEND });
  // the same swap, early (0 to 1 popcorn costs 5.80, about 2 juices) and late (the 8th popcorn costs 3.00, 1 juice)
  K('bend3', 0, 1.6, { dist: 51, az: -30, el: 44, sx: .2 }); K('bend3', '10%', .7, { swA: 1 }); K('bend3', '32%', .9, { swA: 2 }); K('bend3', '60%', .7, { swA: 3 }); K('bend3', '80%', .8, { swA: 4 });
  // From shoreline to equation
  K('eq1', 0, 1.1, { bend: 0, swA: 0, dash: 0 }); K('eq1', 1, 3.2, { el: 90, az: 0, dist: 54, th: 0, tx: 6, ty: 9.2, sx: RT, scrim: 0, bend: 0, cut: 0, cutOp: 0 }); K('eq1', 2.2, 1.6, { water: 0, lineA: 1, ax: 1 });
  K('eq1', 3.2, 1.6, { grow: 0, flat: 1, wet: .35 });
  K('eq3', .2, 1.8, { el: 34, az: -34, dist: 53, th: 2.6, ty: 9.5, sx: R3 }); K('eq3', .2, 1.8, { grow: 1, flat: 0, wet: 0, lineA: 0, water: 0, ruler: 0 }); K('eq3', 'end', .1, { ruler: 0 }); K('eq3', '52%', .8, { water: 1, wet: 1, lineA: 1 });
  K('eq4', 0, 1.8, { el: 90, az: 0, dist: 54, th: 0, ty: 9.2, sx: RT, water: 0 }); K('eq4', .4, 1.4, { grow: 0, flat: 1, wet: .35 });
  K('eq4', '20%', .4, { sols: 1 }); K('eq4', '38%', .4, { sols: 2 }); K('eq4', '49%', .4, { sols: 3 }); K('eq4b', 0, 1.6, { all: 1 }); K('eq4c', 0, .4, { run: 1 }); K('eq4c', '3%', 1.1, { rx: 5 }); K('eq4c', '26%', .9, { rx: 4.5 });
  // A second hill
  K('two1', 0, .8, { all: 0, sols: 0, run: 0 });
  K('two2', .2, 1, { lineA: 0, wet: 0, lvl: 0 }); K('two2', .3, 3, { el: 28, az: -30, dist: 53, th: 3, sx: R3, ty: 9.5 }); K('two2', .3, .5, { mix: 1 }); K('two2', 1.6, 2.4, { grow: 1, flat: 0 }); K('two2', 3, 1, { ruler: 1, lab: 1 });
  K('two3', 'end', .2, { water: 1, wet: 1 }); K('two3', 'end', 1.5, { lvl: 1 }); K('two3', 'end', .8, { lab: 0 });
  K('two3', 'end', 1.6, { lineB: 1 });
  K('two5', 0, 2.4, { el: 90, az: 0, dist: 54, th: 0, sx: RT, ty: 9.2, water: 0, ruler: 0 }); K('two5', .8, 1.6, { grow: 0, flat: 1, wet: 0 }); K('two5', 1.6, 1.2, { lineA: 1 });
  K('two6', .1, .5, { la: 1 }); K('two6', '45%', .5, { lb: 1 }); K('two7b', 'end+3', 1.4, { pulse: 1 }); K('two8', '18%', .5, { two: 1 });
  // Your turn
  K('try1', 0, .8, { two: 0, pulse: 0 }); K('try2', '64%', .6, { tryp: 1 });
  K('end1', 0, .8, { la: 0, lb: 0, two: 0, tryp: 0 }); K('end1', 0, .6, { lineB: 0, mix: 0 }); K('end1', .3, 3, { el: 34, az: -34, dist: 53, sx: R3, ty: 9.5, th: 2.6, grow: 1, flat: 0, wet: 1, water: 1 }); K('end1', 1.5, 1, { guess: 1 });
  K('end2', 0, 1, { guess: 0, water: 0 }); K('end2', 0, 2, { grow: 0, flat: 1, wet: 0, lineB: 1, az: -10, el: 64, th: 0 });

  sorted();

  /* ---------- words over the picture ---------- */
  var OV = [];
  function O(html, css, i, io, o, oo, fx) { var e = document.createElement('div'); e.className = 'ov'; e.style.cssText = css; e.innerHTML = html; $('over').appendChild(e); OV.push({ e: e, a: at(i, io), b: at(o, oo), fx: fx }); }
  var eqA = '<span class="m"><span class="x">6x</span> + <span class="y">3y</span> = <span class="A">60</span></span>', eqB = '<span class="m"><span class="x">x</span> + <span class="y">y</span> = <span class="B">12</span></span>';
  var COLX = 'left:64px;width:420px;';
  function wk(rows) { return '<table class="wk">' + rows.map(function (r) { return '<tr' + (r[0] === 'h' ? ' class="hd"' : r[0] === 's' ? ' class="sum"' : '') + '>' + r.slice(1).map(function (c) { return '<td' + (/^[\d(]/.test(c) ? ' class="n"' : '') + '>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'; }
  var x_ = function (q) { return '<span class="x">' + q + '</span>'; }, y_ = function (q) { return '<span class="y">' + q + '</span>'; };
  O('<div class="eq" style="font-size:120px;text-align:center">' + eqA + '</div>', 'left:0;width:1280px;top:250px', 'open1', .2, 'hook1', 0);
  O('<p class="hd" style="text-align:center">a line?</p>', 'left:0;width:1280px;top:450px', 'open1', '48%', 'hook1', 0);
  // each guess is a bar: gold for popcorn, pink for juice, 8 px for 1 SAR, against a blue mark at 60
  O('<p class="hd">One guess at a time</p><p>' + x_('<i>x</i> popcorn') + ' and ' + y_('<i>y</i> juice') + ' cost <span class="m"><span class="x">6x</span> + <span class="y">3y</span></span> SAR.</p>', 'left:90px;width:1000px;top:44px', 'g1', 0, 'map1', 0);
  O('<div style="position:absolute;left:480px;top:44px;width:5px;height:424px;background:#5CC8F2"></div><p class="A" style="position:absolute;left:380px;width:205px;text-align:center"><b>60 SAR</b></p>', 'left:410px;top:150px', 'g1', .2, 'map1', 0);
  function go(q, y, a, b, w, i, io) { // a, b: when each part grows; w: when the total is said
    O('<div class="gb"><p>' + x_(q[0] + ' popcorn') + ', ' + y_(q[1] + ' juice') + '</p><i class="gx"></i><i class="gy"></i><p class="gw"><b>' + (6 * q[0] + 3 * q[1]) + '</b> ' + (6 * q[0] + 3 * q[1] < 60 ? 'too low' : 'too high') + '</p></div>', 'left:90px;width:1140px;top:' + y + 'px', i, io, 'map1', 0, function (e, t) {
      var k = e.firstChild.children, p = smooth((t - a) / .7), r = smooth((t - b) / .7); k[1].style.width = 48 * q[0] * p + 'px'; k[2].style.width = 24 * q[1] * r + 'px'; k[1].textContent = p > .9 ? 6 * q[0] : ''; k[2].textContent = r > .9 ? 3 * q[1] : ''; k[2].style.left = 320 + 48 * q[0] * p + 'px'; k[3].style.opacity = smooth((t - w) / .4); }); }
  go([6, 6], 212, at('g1', '44%'), at('g1', '58%'), at('g1', '72%'), 'g1', .3); go([9, 5], 290, at('g2b', 0), at('g2b', '20%'), at('g2b', '45%'), 'g2', .3);
  [[5, 9], [10, 4], [2, 11]].forEach(function (q, k) { var a = at('g3', .3 + k * .8); go(q, 368 + 78 * k, a, a + .3, a + .8, 'g3', .1 + k * .8); });
  var SM = '<s class="smg"></s>';
  O('<div class="rcpt" style="width:600px"><h2>Priya\'s Snacks</h2><div>' + IC.pop + 'Popcorn<b>' + SM + ' × 6 SAR</b></div><div>' + IC.jui + 'Juice<b>' + SM + ' × 3 SAR</b></div><div class="tot">Total<b>60 SAR</b></div></div>', 'left:340px;top:108px', 'hook1', .1, 'hook1b', 0);
  O('<div class="ask2"><div>' + IC.pop + '<b class="x" style="font-size:84px"><i>x</i></b>how many popcorn</div><div>' + IC.jui + '<b class="y" style="font-size:84px"><i>y</i></b>how many juice</div></div>', 'left:0;width:1280px;top:100px', 'hook1b', 0, 'g1', 0);
  O('<p id="gtxt"></p>', 'left:0;width:1280px;text-align:center;top:560px', 'hook2', .4, 'g1', 0);
  O('<p class="hd">Every guess gets a place</p>', COLX + 'top:64px', 'map1', .6, 'up1', '60%');
  O('<p>' + x_('Right') + ': one more popcorn</p>', COLX + 'top:180px', 'map2', .1, 'up1', '60%'); O('<p>' + y_('Away') + ': one more juice</p>', COLX + 'top:228px', 'map2', '48%', 'up1', '60%');
  O('<div class="md">(' + x_('4') + ', ' + y_('2') + ')</div><p class="sm">popcorn first, then juice</p>', COLX + 'top:320px', 'map3', 2.2, 'up1', '60%');
  O('<p class="hd">Cost is a height</p>', COLX + 'top:64px', 'up1', '70%', 'sea1', 0);
  O(wk([['', x_('popcorn'), '6 × 4', x_('24')]]), COLX + 'top:180px', 'up2', '20%', 'up6', 0); O(wk([['', y_('juice'), '3 × 2', y_('6')]]), COLX + 'top:240px', 'up2', '48%', 'up6', 0); O(wk([['s', 'height', '24 + 6', '30']]), COLX + 'top:304px', 'up2', '80%', 'up6', 0);
  O('<p>' + x_('One more popcorn') + ': 6 taller</p>', COLX + 'top:430px', 'up4', .9, 'up6', 0); O('<p>' + y_('One more juice') + ': 3 taller</p>', COLX + 'top:478px', 'up5', .9, 'up6', 0);
  O('<p>' + x_('6') + ' for each step right</p><p>' + y_('3') + ' for each step away</p>', COLX + 'top:180px', 'up7', '30%', 'sea1', 0);
  O('<p>Which orders cost exactly 60?</p>', COLX + 'top:64px', 'sea1', '18%', 'sea3', 0); O('<p class="hd">Which places are exactly <span class="A">60</span> high?</p>', COLX + 'top:122px', 'sea1b', .1, 'sea3', 0); O('<p>What shape will the edge of the water make?</p>', COLX + 'top:270px', 'sea2b', .1, 'sea3', 0);
  O('<p class="hd">Flood it to 60</p>', COLX + 'top:64px', 'sea3', 0, 'cut0', 0); O('<p>Under water: <b>less</b> than 60</p>', COLX + 'top:150px', 'sea3', .3, 'cut0', 0); O('<p>Dry land: <b>more</b> than 60</p>', COLX + 'top:198px', 'sea3', '55%', 'cut0', 0);
  O('<p class="hd">Where does the slope meet the water?</p>', COLX + 'top:64px', 'cut0', .1, 'cut3', '62%');
  O('<div class="nar">' + wk([['h', 'slice', 'they meet at']]) + '</div>', COLX + 'top:182px', 'cut1', '84%', 'why0', 0); O('<div class="nar">' + wk([['', '0 juice', '(10, 0)']]) + '</div>', COLX + 'top:224px', 'cut1', '84%', 'why0', 0); O('<div class="nar">' + wk([['', '4 juice', '(8, 4)']]) + '</div>', COLX + 'top:278px', 'cut2', 2.1, 'why0', 0); O('<div class="nar">' + wk([['', '8 juice', '(6, 8)']]) + '</div>', COLX + 'top:332px', 'cut2', 'end', 'why0', 0);
  O('<p class="hd A">The shoreline</p>', COLX + 'top:64px', 'cut3', '70%', 'why0', 0); O('<p class="A">On the edge: <b>exactly</b> 60</p>', COLX + 'top:416px', 'sea5', '12%', 'why0', 0); O('<p>And it is a <b>straight line</b>.</p>', COLX + 'top:464px', 'sea6', '40%', 'why0', 0);
  O('<p class="hd">Why is it straight?</p>', COLX + 'top:64px', 'why0', .1, 'bend1', 0);
  O(wk([['', x_('1 popcorn more'), x_('+6')]]), COLX + 'top:180px', 'why2', .8, 'bend1', 0); O('<p><b>How do we get back down?</b></p>', COLX + 'top:260px', 'why2b', .1, 'why3', '20%'); O(wk([['', y_('1 juice fewer'), y_('−3')]]), COLX + 'top:236px', 'why3', '62%', 'bend1', 0); O(wk([['', y_('1 juice fewer'), y_('−3')]]), COLX + 'top:292px', 'why3', '86%', 'bend1', 0); O(wk([['s', 'back at 60', '0']]), COLX + 'top:352px', 'why4', 0, 'bend1', 0); O('<p>On the map: <b>' + x_('1 right') + ', ' + y_('2 back') + '</b></p>', COLX + 'top:420px', 'why4', '30%', 'bend1', 0);
  O('<p>Same prices, same swap,<br>same direction.</p>', COLX + 'top:474px', 'why5', .2, 'bend1', 0);
  O('<p class="hd">What if popcorn gets cheaper as you buy more?</p>', COLX + 'top:64px', 'bend1', .4, 'eq1', 0); O('<p><b>What happens to the shoreline?</b></p>', COLX + 'top:240px;width:400px', 'bend1b', .1, 'bend2', 0); O('<p style="color:#B7C2DA">Dashed: the old, straight shoreline</p>', COLX + 'top:240px', 'bend2', '30%', 'eq1', 0);
  O('<p><b>Early:</b> ' + x_('1 popcorn') + ' is worth about ' + y_('2&nbsp;juices') + '</p>', COLX + 'top:336px;width:400px', 'bend3', '12%', 'eq1', 0); O('<p><b>Later:</b> ' + x_('1 popcorn') + ' is worth only ' + y_('1&nbsp;juice') + '</p>', COLX + 'top:426px;width:400px', 'bend3', '60%', 'eq1', 0);
  O('<p><b>New swap, new direction.</b></p>', COLX + 'top:530px;width:400px', 'bend4', '10%', 'eq1', 0);
  O('<div class="eq">' + eqA + '</div>', COLX + 'top:56px', 'eq2', .4, 'two2', 0);
  O('<div class="read"><p><b>6x + 3y</b><br>the height of the hill</p></div>', COLX + 'top:190px', 'eq3', .2, 'eq4', '18%'); O('<div class="read a"><p><b>= 60</b><br>the level of the water</p></div>', COLX + 'top:334px', 'eq3', '52%', 'eq4', '18%');
  O(wk([['h', 'solution', '<i>6x</i> + <i>3y</i>', ''], ['', '(4, 12)', '24 + 36', '60 ✓']]), COLX + 'top:180px', 'eq4', '20%', 'two1', 0);
  O(wk([['', '(8, 4)', '48 + 12', '60 ✓']]), COLX + 'top:290px', 'eq4', '38%', 'two1', 0); O(wk([['', '(10, 0)', '60 + 0', '60 ✓']]), COLX + 'top:346px', 'eq4', '49%', 'two1', 0);
  O('<p class="sm">Solution: a pair (x, y) that makes the equation true.</p>', COLX + 'top:466px;width:380px', 'eq4', '68%', 'two1', 0);
  O(wk([['', '(4.5, 11)', '27 + 33', '60 ✓']]), COLX + 'top:402px', 'eq4c', '58%', 'two1', 0); O('<p class="hd" style="font-size:36px">Infinitely many solutions</p>', COLX + 'top:556px;width:470px', 'eq4d', '30%', 'eq5', '30%');
  O('<p class="hd">One equation isn\'t enough</p>', COLX + 'top:556px;width:440px', 'eq5', '70%', 'two1', 0);
  O('<p class="hd">“I sold <span class="B">12 things</span> in total.”</p>', COLX + 'top:210px', 'two1', '40%', 'two2', 0);
  O('<p class="hd">A second clue, a second hill</p>', COLX + 'top:64px', 'two2', .4, 'two5', 0); O('<p>Height is now <span class="B">how many things</span>.</p>', COLX + 'top:180px', 'two2', '55%', 'two5', 0);
  O('<p>' + x_('One more popcorn') + ': up 1</p>', COLX + 'top:270px', 'two3', 0, 'two5', 0); O('<p>' + y_('One more juice') + ': up 1</p>', COLX + 'top:318px', 'two3', '24%', 'two5', 0);
  O('<div class="eq">' + eqB + '</div>', COLX + 'top:400px', 'two3', 'end', 'two5', 0);
  O('<div class="eq">' + eqA + '</div>', COLX + 'top:56px', 'two5', 1, 'sys1', 0); O('<div class="eq">' + eqB + '</div>', COLX + 'top:134px', 'two5', 1, 'sys1', 0);
  O('<p>On <span class="A">blue</span>, the money is right.</p>', COLX + 'top:290px', 'two6', .1, 'two8', .3); O('<p>On <span class="B">green</span>, the count is right.</p>', COLX + 'top:338px', 'two6', '45%', 'two8', .3); O('<p><b>Where are both right?</b></p>', COLX + 'top:420px', 'two7b', .1, 'two8', .3);
  O('<p><b>8 popcorn, 4 juice</b></p>', COLX + 'top:290px', 'two8', '18%', 'sys1', 0);
  O(wk([['', '48 + 12', '60 SAR ✓']]), COLX + 'top:344px', 'two8', '45%', 'sys1', 0); O(wk([['', '8 + 4', '12 things ✓']]), COLX + 'top:400px', 'two8', '70%', 'sys1', 0);
  O('<div class="brace"><div class="eq">' + eqA + '</div><div class="eq">' + eqB + '</div></div>', COLX + 'top:56px', 'sys1', 0, 'end1', 0);
  O('<p><b>A system</b></p><p class="sm">two equations, both true at the same time</p>', COLX + 'top:246px', 'sys1', '40%', 'end1', 0);
  O('<p><b>Could it be (3, 9)?</b></p>', COLX + 'top:400px', 'try1', '30%', 'end1', 0);
  O(wk([['', '3 + 9', '12 things ✓']]), COLX + 'top:454px', 'try2', '8%', 'end1', 0); O(wk([['', '18 + 27', '45 SAR ✗']]), COLX + 'top:510px', 'try2', '36%', 'end1', 0);
  O('<div class="eq">' + eqA + '</div>', COLX + 'top:56px', 'end1', .6, 'end2', 0); O('<p>a hill</p>', COLX + 'top:170px', 'end1', '55%', 'end2', 0); O('<p>a water level</p>', COLX + 'top:216px', 'end1', '68%', 'end2', 0); O('<p class="A">the line where they meet</p>', COLX + 'top:262px', 'end1', '82%', 'end2', 0);
  O('<p class="hd">Do two shorelines always cross?</p>', COLX + 'top:64px', 'end3', .1, 'end3', 1e4);

  // a question's quiet time, shown as a ring that runs down
  L.forEach(function (l) { l.think = l.gap >= 1.6 && (l.ask || l.id === 'hook3' || l.id === 'try1b'); });
  /* ---------- one frame ---------- */
  var guess = null, look = { az: 0, el: 0 }, now = 0, W = 1280;
  function setGuess(x, y) { guess = x == null ? null : [x, y]; $('gtxt').innerHTML = guess ? 'Your guess: <span class="x">' + x + ' popcorn</span>, <span class="y">' + y + ' juice</span>' : 'Your guess: <span class="x">?</span> popcorn, <span class="y">?</span> juice'; }
  setGuess(null);
  /* the height to look for: a mark on the scale only, so the picture does not give the shape away */
  function mark60(op, c, n) { if (op <= .01) return; T.seg('m60', [.15, T.ny, HMAX], [-1, T.ny, HMAX], C0[c], 1, op, .15); T.label('rl2', '<b style="font-size:34px">' + n + '</b>', -1.2, T.ny, HMAX, op, c + ' lf'); }
  /* where the shoreline was when the prices were fixed */
  function dashed(op) { for (var i = 0; i < 20; i += 2) T.seg('dsh' + i, [i / 2, 20 - i, HMAX + .03], [(i + 1) / 2, 19 - i, HMAX + .03], '#DCE6F7', 1, op * .85, .07); }
  var C0 = Tide.COL;
  function draw(t) {
    var v = {}, k, i, C = Tide.COL, Hh = HMAX, w = 8; for (k in V) v[k] = val(k, t);
    for (k in S) if (k in v) S[k] = v[k];
    S.az += look.az; S.el = Math.max(4, Math.min(90, S.el + look.el)); S.floor = v.floor;
    T.setClues({ a: 6, b: 3, c: 60 }, { a: 1, b: 1, c: 12 });
    T.axisLabels(v.ax * (1 - v.scrim), 'popcorn, x', 'juice, y', 2, v.el > 80 ? 2 : 4); $('scrim').style.opacity = v.scrim;
    T.seg('ax', [0, 0, 0], [12, 0, 0], C.x, 1, v.ax, .06); T.seg('ay', [0, 0, 0], [0, 20, 0], C.y, 1, v.ax, .06);
    T.seg('arx', [0, -.02, .05], [12, -.02, .05], C.x, v.arx, v.arx > .02 ? 1 : 0, .16); T.seg('ary', [0, 0, .05], [0, 20, .05], C.y, v.ary, v.ary > .02 ? 1 : 0, .16);
    // the path to (4, 2)
    T.seg('pp', [0, 0, .06], [4, 0, .06], C.x, v.pp, v.pathOp, .13); T.seg('pj', [4, 0, .06], [4, 2, .06], C.y, v.pj, v.pathOp, .13);
    if (v.spot > .01) { var up = v.t1p > .01 || v.pathOp < .5; T.flag('spot', 4, 2, 0, '#F6F3EA', up ? 0 : v.spot, true); T.label('spot', '(<span class="x">4</span>, <span class="y">2</span>)', 4, up ? .75 : 2, up ? 0 : 2.1, v.spot, up ? 'mid' : 'mid'); }
    T.tower('a', 4, 2, v.t1p, v.t1j, v.tOp); T.tower('b', 5, 2, v.t2, v.t2, v.t2 > .01 ? v.tOp : 0); T.tower('c', 4, 3, v.t3, v.t3, v.t3 > .01 ? v.tOp : 0);
    if (v.t2 > .5) T.label('b', '+6', 5, 2, T.hA(5, 2) + .55, v.tOp * (v.towers > 0 ? 0 : 1), 'mid x'); if (v.t3 > .5) T.label('c', '+3', 4, 3, T.hA(4, 3) + .55, v.tOp * (v.towers > 0 ? 0 : 1), 'mid y');
    T.ruler(v.ruler, v.mix > .5 ? 12 : 60, v.mix > .5 ? 'things' : 'SAR'); mark60(v.lab, v.mix > .5 ? 'B' : 'A', v.mix > .5 ? 12 : 60);
    dashed(v.dash);
    T.slice(v.cut, v.cutOp); if (v.cutOp > .5 && v.cut < 9) { T.label('slh', 'water, 60', 12.3, v.cut, Hh, v.cutOp, 'A rt'); T.label('slo', 'slope', 12.3, v.cut, T.hA(12, v.cut) + .55, v.cutOp, 'sl rt'); }
    T.label('under', 'less than 60', 2.6, 5.5, Hh, v.under); T.label('dry', 'more than 60', 8.6, 14, T.h(8.6, 14), v.dry);
    // the crab and its steps
    if (v.crab > .01) {
      var hop = .5 * Math.abs(Math.sin(Math.PI * (v.cx - Math.floor(v.cx)))) + .5 * Math.abs(Math.sin(Math.PI * (v.cy - Math.floor(v.cy))));
      T.crab(v.cx, v.cy, T.h(v.cx, v.cy) + .05 + hop, -.5, v.crab, 1.35);
      var px = 4, py = 12; for (i = 0; i < 10; i++) { var nx = i % 2 ? px : px + 1, ny = i % 2 ? py - 2 : py, g = Math.max(0, Math.min(1, v.st - i)); T.seg('st' + i, [px, py, T.h(px, py) + .06], [nx, ny, T.h(nx, ny) + .06], i % 2 ? C.y : C.x, g, v.stOp * v.crab, .1); px = nx; py = ny; }
    }
    if (v.swA > .01) [[0, 20, 1, 20], [1, 20, 1, 18.07], [7, 9.267, 8, 9.267], [8, 9.267, 8, 8.267]].forEach(function (q, j) { T.seg('sw' + j, [q[0], q[1], T.h(q[0], q[1]) + .07], [q[2], q[3], T.h(q[2], q[3]) + .07], j % 2 ? C.y : C.x, Math.max(0, Math.min(1, v.swA - j)), 1, .2); });
    // solutions on the line
    [[4, 12], [8, 4], [10, 0]].forEach(function (q, j) { var o = Math.max(0, Math.min(1, v.sols - j)) * (j ? 1 : 1 - v.run); T.seg('sol' + j, [q[0], q[1], 0], [q[0], q[1], .12], '#ffffff', 1, o, .3); T.label('sol' + j, '(' + q[0] + ', ' + q[1] + ')', q[0], q[1] + (q[1] ? 0 : .7), .2, o, 'pt'); });
    for (i = 0; i <= 10; i++) T.seg('al' + i, [i, 20 - 2 * i, 0], [i, 20 - 2 * i, .1], C.A, 1, Math.max(0, Math.min(1, v.all * 12 - i)), .22);
    if (v.run > .01) { T.seg('run', [v.rx, 20 - 2 * v.rx, 0], [v.rx, 20 - 2 * v.rx, .16], '#ffffff', 1, v.run, .34); T.label('run', '(' + (Math.round(v.rx * 10) / 10) + ', ' + (Math.round((20 - 2 * v.rx) * 10) / 10) + ')', v.rx, 20 - 2 * v.rx, .2, v.run, 'pt'); }
    // the crossing
    if (v.pulse > 0 && v.pulse < 1) for (i = 0; i < 40; i++) { var r = 2.2 * (1 - v.pulse) + .5, a0 = i / 40 * 6.2832, a1 = (i + 1) / 40 * 6.2832; T.seg('c' + i, [8 + r * Math.cos(a0), 4 + r * Math.sin(a0), .1], [8 + r * Math.cos(a1), 4 + r * Math.sin(a1), .1], '#ffffff', 1, 1, .07); }
    T.seg('X', [8, 4, 0], [8, 4, .15], '#ffffff', 1, v.two, .34); T.label('X', '(<span class="x">8</span>, <span class="y">4</span>)', 8, 4, .2, v.two, 'pt');
    T.seg('try', [3, 9, 0], [3, 9, .15], '#FF6B4A', 1, v.tryp, .34); T.label('try', '(3, 9)', 1.9, 7.9, .2, v.tryp, 'mid');
    T.label('la', '60 SAR', 5.6, 12.6, .1, v.la, 'A'); T.label('lb', '12 things', 2.5, 5.6, .1, v.lb, 'B');
    if (guess) { var gh = S.hill > .5 && S.grow > .1 ? T.h(guess[0], guess[1]) : 0, cost = 6 * guess[0] + 3 * guess[1]; T.flag('g', guess[0], guess[1], gh, '#FF6B4A', v.guess, true); T.label('g', t > at('sea1', 0) ? 'your guess: ' + cost + ' SAR' + (cost === 60 && guess[0] + guess[1] === 12 ? '. Got it!' : '') : 'your guess', guess[0], guess[1], gh + 1.9, v.guess, 'fl'); }
    OV.forEach(function (o) { var p = Math.min(1, Math.max(0, (t - o.a) / .45)) * Math.min(1, Math.max(0, (o.b - t) / .35)); o.e.style.display = p > .005 ? '' : 'none'; o.e.style.opacity = p; if (p > .005) { if (o.fx) o.fx(o.e, t); else o.e.style.transform = 'translateY(' + (1 - Math.min(1, Math.max(0, (t - o.a) / .45))) * 14 + 'px)'; } });
    var ql = L[lineAt(t)], tk = $('think'), gp = ql.id === 'sea2b' ? 3.4 : ql.gap, q0 = ql.t + ql.d, on = ql.think && t > q0 && t < q0 + gp; tk.style.display = on ? '' : 'none';
    if (on) { tk.style.opacity = Math.min(1, (t - q0) / .25, (q0 + gp - t) / .25); $('ring').style.strokeDashoffset = 176 * (t - q0) / gp; }
    T.render(t);
  }

  /* ---------- the player ---------- */
  var playing = false, rate = 1, aud = new Audio(), cur = -1, last = 0, asked = {}, marked = false;
  aud.preload = 'auto';
  var ASK = [
    { t: at('sea2b', 'end') + .05, to: at('sea2b', 'end+3.35'), q: 'Before the flood: what shape will the water\'s edge make on this hill?', o: ['A ring', 'A curve', 'A straight line', 'A zigzag'], a: 2, ok: 'Good call. Watch.', no: 'Good thought. Watch the edge as the water comes up.', any: true },
    { t: at('why2b', 'end') + .05, to: at('why3', 0), q: 'You climbed 6. Each juice you give up takes you down 3. How many juices bring you back to the water?', o: ['1', '2', '3', '6'], a: 1, ok: 'Yes: 3 and 3 makes 6.', no: 'That many threes is not 6. Try again.' },
    { t: at('try1b', 'end') + .05, to: at('try2', 0), q: 'Could the order have been (3, 9)? Test it in both equations.', o: ['Yes, it fits both', 'No, it fails the money', 'No, it fails the count', 'No, it fails both'], a: 1, ok: 'Yes: 12 things is right, but it costs 45 SAR.', no: 'Work out 6(3) + 3(9), then 3 + 9.' }];
  function lineAt(t) { var i = 0; while (i + 1 < L.length && L[i + 1].t <= t) i++; return i; }
  function sync(t) { // point the sound at time t
    var i = lineAt(t), l = L[i], off = t - l.t; if (i !== cur) { cur = i; aud.src = 'voice/' + l.id + '.mp3'; aud.playbackRate = rate; }
    if (playing && off >= 0 && off < l.d) { try { aud.currentTime = off; } catch (e) { } aud.playbackRate = rate; var p = aud.play(); if (p) p.catch(function () { }); } else aud.pause();
  }
  function cap() { $('cap').textContent = L[lineAt(now)].cap; }
  function seek(t) { now = Math.max(0, Math.min(END - .01, t)); cur = -1; $('ask').hidden = true; ASK.forEach(function (a, i) { asked[i] = a.t < now; }); sync(now); ui(); }
  function play(on) { if (on && now >= END - .05) { now = 0; asked = {}; } playing = on; look.back = on; last = performance.now(); sync(now); $('pp').textContent = on ? 'Pause' : 'Play'; }
  function mmss(t) { return Math.floor(t / 60) + ':' + ('0' + Math.floor(t % 60)).slice(-2); }
  function ui() { cap(); $('track').firstElementChild.style.width = now / END * 100 + '%'; $('track').setAttribute('aria-valuenow', Math.round(now / END * 100)); $('track').setAttribute('aria-valuetext', mmss(now)); $('clock').textContent = mmss(now) + ' / ' + mmss(END); [].forEach.call($('chs').children, function (b, i) { b.setAttribute('aria-current', String(CH[i].t <= now && (i + 1 === CH.length || CH[i + 1].t > now))); }); }
  function ask(i) {
    var A = ASK[i], box = $('ask'); asked[i] = true; play(false); box.innerHTML = '<div class="cov"><p class="big">' + A.q + '</p><div class="opts">' + A.o.map(function (x, j) { return '<button data-j="' + j + '">' + x + '</button>'; }).join('') + '</div><p class="fb" aria-live="polite"></p></div>'; box.hidden = false; var fb = box.querySelector('.fb'), shut = false;
    box.querySelectorAll('[data-j]').forEach(function (b) { b.onclick = function () { if (shut) return; var ok = +b.dataset.j === A.a; b.className = ok || A.any ? 'ok' : 'no'; fb.textContent = ok ? A.ok : A.no; if (ok || A.any) { shut = true; setTimeout(function () { if (!box.hidden) { box.hidden = true; if (A.to) { now = A.to; cur = -1; } play(true); } }, 1500); } }; }); box.querySelector('button').focus();
  }
  function done() { if (marked) return; marked = true; $('next').hidden = false; try { SFA_PW.mark('d', 'u4-01'); } catch (e) { } }
  function loop(n) {
    requestAnimationFrame(loop); if (window.U4V.film) return;
    var dt = Math.min(.1, (n - last) / 1000); last = n;
    if (playing) {
      var l = L[cur], prev = now;
      if (l && !aud.paused && aud.currentTime > 0 && now < l.t + l.d) now = Math.max(now, l.t + aud.currentTime); else now += dt * rate;
      var i = lineAt(now); if (i !== cur) sync(now);
      if ($('qs').checked) ASK.some(function (a, j) { if (!asked[j] && prev < a.t && now >= a.t) { now = a.t; ask(j); return true; } });
      if (now >= END - .05) { now = END - .05; play(false); done(); } if (now > END - 8) done(); ui();
    }
    if (look.back) { look.az *= .9; look.el *= .9; }
    draw(now);
  }
  function fit() { var r = $('frame').getBoundingClientRect(), k = r.width / W; stage.style.transform = 'scale(' + k + ')'; T.size(1280, 720, Math.min(2, Math.max(.75, k * (window.devicePixelRatio || 1)))); }
  $('cv').style.width = '1280px'; new ResizeObserver(fit).observe($('frame')); fit();
  CH.forEach(function (c) { var b = document.createElement('button'); b.textContent = c.name; b.onclick = function () { $('cover').hidden = true; seek(c.t); play(true); }; $('chs').appendChild(b); var m = document.createElement('b'); m.style.left = c.t / END * 100 + '%'; $('track').appendChild(m); });
  ASK.forEach(function (a) { var u = document.createElement('u'); u.textContent = '?'; u.style.left = a.t / END * 100 + '%'; $('track').appendChild(u); });
  function begin() { $('cover').hidden = true; play(true); }
  $('gf').onsubmit = function (e) { e.preventDefault(); var x = $('gx').value, y = $('gy').value; if (x === '' || y === '') { ($('gx').value === '' ? $('gx') : $('gy')).focus(); return; } setGuess(Math.max(0, Math.min(12, Math.round(+x))), Math.max(0, Math.min(20, Math.round(+y)))); begin(); };
  $('skip').onclick = begin; $('pp').onclick = function () { $('cover').hidden = true; $('ask').hidden = true; play(!playing); };
  $('bk').onclick = function () { var i = lineAt(now); seek(L[Math.max(0, now - L[i].t < 1.2 ? i - 1 : i)].t); }; $('fw').onclick = function () { var i = lineAt(now); seek(L[Math.min(L.length - 1, i + 1)].t); };
  $('rate').onchange = function () { rate = +this.value; aud.playbackRate = rate; };
  $('full').onclick = function () { try { document.fullscreenElement ? document.exitFullscreen() : $('frame').requestFullscreen(); } catch (e) { } };
  var tr = $('track'); function trk(e) { var r = tr.getBoundingClientRect(); $('cover').hidden = true; seek((e.clientX - r.left) / r.width * END); } tr.onpointerdown = function (e) { trk(e); tr.setPointerCapture(e.pointerId); tr.onpointermove = trk; }; tr.onpointerup = tr.onpointercancel = function () { tr.onpointermove = null; };
  document.addEventListener('keydown', function (e) { if (/INPUT|SELECT|BUTTON/.test(e.target.tagName) || !$('cover').hidden || !$('ask').hidden) return; if (e.key === ' ') { e.preventDefault(); play(!playing); } if (e.key === 'ArrowRight') { e.preventDefault(); seek(now + 5); } if (e.key === 'ArrowLeft') { e.preventDefault(); seek(now - 5); } });
  var dr = null, fr = $('cv'); fr.style.cursor = 'grab'; fr.onpointerdown = function (e) { dr = [e.clientX, e.clientY, look.az, look.el, 0]; fr.setPointerCapture(e.pointerId); }; fr.onpointermove = function (e) { if (!dr) return; dr[4] = Math.max(dr[4], Math.abs(e.clientX - dr[0]) + Math.abs(e.clientY - dr[1])); if (dr[4] > 6) { if (playing) play(false); look.back = false; look.az = dr[2] - (e.clientX - dr[0]) * .35; look.el = dr[3] + (e.clientY - dr[1]) * .3; } }; fr.onpointerup = function () { if (dr && dr[4] <= 6) play(!playing); dr = null; }; fr.onpointercancel = function () { dr = null; };
  document.addEventListener('visibilitychange', function () { if (document.hidden && playing) play(false); });
  window.U4V = { film: false, END: END, L: L, ASK: ASK, at: at, setGuess: setGuess, seek: function (t) { now = t; draw(t); }, start: function () { U4V.film = true; $('cover').hidden = true; } };
  ui(); requestAnimationFrame(loop);
})();
