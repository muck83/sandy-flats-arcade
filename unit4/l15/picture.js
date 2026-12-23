/* Deals: the picture for Lesson 15. Over each visit x, the offers stand side by side: everything paid so far, in 10 SAR notes.
   Colour says whose money it is (A blue, B green, C violet). Dark notes are the fee; light notes are what this visit added.
   The tops make a ramp: start = fee, climb = price. Nothing hides anything, so a gap can be seen and counted.
   var P = Deals(T, 12);  P.draw({ Ab, Am, Bb, Bm, Cb, Cm   each offer's fee and price per visit in SAR; C is a third, violet offer
     cop: the third offer shows · aop, bop: how much of the first two shows · u: SAR in one note · hs: height of 1 SAR
     pf, pv, pur            the first scene: two purses. pf: fee notes dropped so far (0 to Ab / u), pv: 0 to 1, the notes of visit 1, pur: how big
     gus, gm                Gus's line y = 80x + 10 in broken orange, and his cost for 3 visits beside the true one
     low: [[x0, x1, 'A' 'B' or 'C', y0, y1], ...] the lowest path in white, each part of the ground in the cheapest offer's colour (lo: how solid)
     gup: how far above the stacks the gap's number stands (left out: beside the gap) · nml: 1 puts the names at the left end · yname: the name of the cost axis
     day: the money is there up to this visit · tow, rib: how solid the stacks and the ramps are · ride: two skaters at visit day
     flat, back, ax: 0 to 1, squeezed into a graph, its grid, its numbers · top, st: highest number on the graph, and the step
     gap, gd: the notes between the offers at visit gd · bars: the gap at every visit (on the graph) · gaps: the gap at every visit as empty notes, with its number · meet, cx: the crossing · paint: the ground (or graph) in the
     colour of the cheaper offer · nm: the names on the ramps, with what they have cost so far if cost: 1 · names: ['Join', 'Pay'] · unit: 'visits' · lane })
   P.gapAt(p, visit, op, 'save {} SAR', side, id)   P.lane(crossing, op, y, depth)   P.pipe(t, op, colour, run)   run 0 to 1: one roll from the left edge to the right one
   P.person(id, x, { col, op, y, h, sad, z })   P.crowd(cx, turn, op, n)
   P.cols, P.cls: the colours of A and B, so the game can swap them.
   Everything is worked out from these numbers, so it can be scrubbed backwards. */
(function () {
  'use strict';
  var C = Tide.COL, VIP = '#C9A7FF', M4 = new THREE.Matrix4(), KOL = new THREE.Color(), MAX = 2600;
  function clamp(t) { return Math.max(0, Math.min(1, t)); } function ease(t) { t = clamp(t); return t * t * (3 - 2 * t); }
  function Deals(T, n) { if (!(this instanceof Deals)) return new Deals(T, n); this.T = T; this.n = n || 12; this.k = 0; this.cols = [C.A, C.B]; this.cls = ['A', 'B']; }
  Deals.VIP = VIP; Deals.HS = .03;
  var Q = Deals.prototype;
  /* all the notes are one instanced mesh */
  Q._mesh = function () {
    var T = this.T; if (this.m && this.m.parent) return; var g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, .5, 0);
    var m = this.m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ transparent: true }), MAX); m.frustumCulled = false; m.renderOrder = 1; m.setColorAt(0, KOL.set('#fff')); T.root.add(m);
  };
  Q._note = function (x, y, h0, h1, w, col) { if (this.k >= MAX || h1 - h0 < .002) return; M4.makeScale(w, h1 - h0, w * .8); M4.setPosition(x, h0, -y); this.m.setMatrixAt(this.k, M4); this.m.setColorAt(this.k++, KOL.set(col)); };
  function shade(col, k) { var c = new THREE.Color(col); return k < 0 ? c.multiplyScalar(1 + k) : c.lerp(new THREE.Color('#fff'), k); }
  /* one stack: the fee, then the visits. day: the stack grows from the ground as day goes from x - 1 to x */
  Q.stack = function (X, y, b, m, p, col, x) { if (x == null) x = X;
    var u = p.u || 10, hs = p.hs, g = p.day - x + 1, c = b + m * x, i = 0, a = 0, e, z, W = p.w || .4, was = b + m * (x - 1), fee = shade(col, -.42), add = shade(col, .5), full = c * ease(g);
    if (g <= 0) return;
    while (a < full - 1e-6 && i++ < 90) { e = Math.min(a < b - 1e-6 ? b : c, a + u); z = Math.min(e, full); this._note(X, y, a * hs, Math.max(a * hs + .001, z * hs - .022), W, a < b - 1e-6 ? fee : x > 0 && p.fresh !== 0 && a >= was - 1e-6 ? add : col); a = e; }
  };
  /* where offer id stands beside its visit */
  Q.at = function (id, p) { var c = p.cop || 0; return id === 'A' ? -.21 - .08 * c : id === 'B' ? .21 + .08 * c : 0; };
  Q.draw = function (p) {
    var T = this.T, n = this.n, F = p.flat || 0, hs = p.hs = p.hs || Deals.HS, end = Math.max(0, Math.min(n, p.day == null ? n : p.day)), i, x, INK = T.ink || '#C9D5F0', WH = T.ink || '#ffffff', GR = T.sheet ? '#C3D3E2' : '#3A4867', N = p.names || ['Join', 'Pay', 'VIP'], cop = p.cop || 0, top = p.top || 240, st = p.st || 40;
    p.day = p.day == null ? n : p.day; this._mesh(); this.k = 0; var yb = 1.2 + .8 * F, ya = yb, yc = yb, O = [['A', p.Ab, p.Am, ya, this.cols[0], p.aop == null ? 1 : p.aop], ['B', p.Bb, p.Bm, yb, this.cols[1], p.bop == null ? 1 : p.bop], ['C', p.Cb || 0, p.Cm || 0, yc, VIP, cop]];
    var L = p.lane == null ? 1 : p.lane, back = 2.12;
    if (p.back > .01) {
      if (T.sheet) T.board('g', -1.9, n + 2.9, -1.75, top * hs + .45, back + .06, T.sheet, p.back * .96);
      for (i = 0; i <= n; i++) T.seg('bv' + i, [i, back, 0], [i, back, top * hs], GR, 1, p.back, .025); for (i = 0; i <= top / st + .01; i++) T.seg('bh' + i, [0, back, i * st * hs], [n, back, i * st * hs], GR, 1, p.back, .025);
      if (p.ax > .01) for (i = 0; i <= top / st + .01; i++) if (!(p.noax && i * st === p.noax)) T.label('sar' + i, String(i * st) + (i === Math.round(top / st) && p.money !== '' ? ' ' + (p.money || 'SAR') : ''), -.3, back, i * st * hs, p.ax * p.back, 'ax lf');
      if (p.ax > .01 && p.yname !== '') T.label('dyn', p.yname || 'total cost, <i>y</i>', -.2, back, top * hs + .5, p.ax * p.back * clamp(F * 2 - 1), 'an y rt');
    }
    if (p.paint > .01 && F > .5) { var q = (F - .5) * 2 * p.paint; T.board('pb', 0, Math.min(p.cx, n), 0, top * hs, back - .01, this.cols[1], q * .2); T.board('pa', Math.min(p.cx, n), n, 0, top * hs, back - .01, this.cols[0], q * .24); }
    if (p.low && p.lo > .01 && F > .5) p.low.forEach(function (q, i) { var c = q[2] === 'A' ? this.cols[0] : q[2] === 'B' ? this.cols[1] : VIP; T.board('lo' + i, q[0], q[1], 0, top * hs, back - .01, c, p.lo * .26); T.seg('lw' + i, [q[0], 1.9, q[3] * hs], [q[1], 1.9, q[4] * hs], WH, 1, p.lo, .17); if (i) { T.seg('lv' + i, [q[0], 1.92, 0], [q[0], 1.92, q[3] * hs], WH, 1, p.lo * .85, .04); T.label('lf' + i, String(q[0]), q[0], 1.9, -.45, p.lo, 'fl'); T.label('lp' + i, '(' + q[0] + ', ' + q[3] + ')', q[0] + .15, 1.85, q[3] * hs - .42, p.lo, 'pt2 rt'); } }, this);
    if (p.gus > .01 && F > .5) { // his line: 80 for every visit, and 10 once
      var gy = function (v) { return (80 * v + 10) * hs; }, ge = (top - 10) / 80; for (i = 0; i < 15; i++) T.seg('gu' + i, [ge * i / 15, 1.9, gy(ge * i / 15)], [ge * (i + .6) / 15, 1.9, gy(ge * (i + .6) / 15)], '#FF8A5C', 1, p.gus, .09);
      if (p.gm > .01) { T.seg('gm', [3, 1.88, 110 * hs], [3, 1.88, 250 * hs], '#FF5A5A', 1, p.gm, .06); T.seg('gm1', [3, 1.86, 250 * hs - .12], [3, 1.86, 250 * hs + .12], '#FF8A5C', 1, p.gm, .22); T.seg('gm2', [3, 1.86, 110 * hs - .12], [3, 1.86, 110 * hs + .12], C.A, 1, p.gm, .22); T.label('gm1', '250 SAR', 3.3, 1.85, 250 * hs, p.gm, 'tag or rt'); T.label('gm2', '110 SAR', 3.3, 1.85, 110 * hs - .35, p.gm, 'tag bl rt'); }
    }
    p.w = .4 - .13 * cop; if (L > .01) this.slab('ln', -.7, n + .7, -.16, -.03, yb, 1.1, T.sheet ? '#FFF6DF' : '#7F93C4', (T.sheet ? .9 : .34) * Math.min(1, L) * (1 - F));
    if (p.pur > .01) [[2.95, p.Ab, p.Am, this.cols[0]], [8.8, p.Bb, p.Bm, this.cols[1]]].forEach(function (o, k) { // two purses: what has fallen out so far
      var nf = o[1] / 10, nv = o[2] / 10, i, f, h = .3; for (i = 0; i < nf + nv; i++) { f = i < nf ? clamp((p.pf || 0) - i) : clamp((p.pv || 0) * nv - (i - nf)); if (f > .01) this._note(o[0], .4, i * h + (1 - ease(f)) * 1.6, i * h + h - .045 + (1 - ease(f)) * 1.6, 1.5 * p.pur, i < nf ? shade(o[3], -.42) : shade(o[3], .5)); }
      var pd = Math.round(Math.min(nf, p.pf || 0)) * 10 + Math.round((p.pv || 0) * nv) * 10; T.label('pu' + k, pd + ' SAR', o[0], .4, pd / 10 * h + .5, p.pur, 'nm ' + this.cls[k]);
    }, this);
    /* names beside the last visit, kept apart */
    var Xn = p.nmx == null ? end : p.nmx, low = -9, sep = p.sep || .62; if (F < .5 && p.nyA == null) O.filter(function (o) { return o[5] > .3; }).map(function (o) { return [o[0], (o[1] + o[2] * Xn) * hs - .1]; }).sort(function (a, b) { return a[1] - b[1]; }).forEach(function (q) { var h = Math.max(q[1], low + sep); p['ny' + q[0]] = h - q[1] + .1; low = h; });
    O.forEach(function (o) {
      var id = o[0], y = o[3];
      if (o[5] < .02) return; var f = function (v) { return (o[1] + o[2] * v) * hs; }, op = o[5];
      if (p.tow > .01) for (x = 0; x <= n; x++) if (op > .5) this.stack(x + this.at(id, p), y, o[1], o[2], p, o[4], x);
      if (p.rib > .01 && end > .01) { var fy = y - .3 * (1 - F); T.seg('e' + id, [0, fy, f(0)], [end, fy, f(end)], o[4], 1, p.rib * op, F > .5 ? .085 : .09); }
      if (p.nm > .01) { var X = p.nmx == null ? end : p.nmx; T.label('nm' + id, N[id === 'A' ? 0 : id === 'B' ? 1 : 2] + (p.cost > .5 ? ' <b>' + Math.round(o[1] + o[2] * Math.round(X)) + '</b>' : ''), X + (p.nml ? -.55 : F > .5 ? .25 : .62), y, f(X) + (F > .5 ? 0 : -.2) + (p['ny' + id] || 0), p.nm * op, 'nm ' + (id === 'C' ? 'V' : this.cls[id === 'A' ? 0 : 1]) + (p.nml ? ' lf' : ' rt')); }
    }, this);
    this.m.count = this.k; this.m.visible = p.tow > .01 && this.k > 0; this.m.material.opacity = p.tow; this.m.material.depthWrite = p.tow > .5; this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true;
    if (p.ride > .01) O.forEach(function (o) { if (o[5] < .5) return; var h = (o[1] + o[2] * end) * hs; this.skater('k' + o[0], end, o[3], h + .02, o[4], p.ride, p.roll ? Math.atan(o[2] * hs) : 0); }, this);
    if (p.gaps > .01) for (x = 0; x <= Math.min(n, Math.ceil(end)); x++) {
      var va = p.Ab + p.Am * x, vb = p.Bb + p.Bm * x, d0 = Math.min(va, vb), d1 = Math.max(va, vb), uu = p.u || 10, q0 = p.gaps * ease((end - x + 1) * 2 - 1), sx = x + this.at(va < vb ? 'A' : 'B', p); if (q0 < .01) continue;
      for (i = 0; d0 + i * uu < d1 - 1e-6; i++) T.block('gn' + x + '_' + i, sx, yb, (d0 + i * uu) * hs + .03, Math.min(d1, d0 + (i + 1) * uu) * hs - .03, p.w * .94, WH, q0 * .3);
      T.label('gn' + x, (x ? '' : 'gap ') + Math.round(d1 - d0), x, yb, d1 * hs + .33, q0, 'gpn' + (d1 - d0 < .01 ? ' z' : ''));
    }
    if (p.gap > .01) this.gapAt(p, p.gd, p.gap, p.gt || 'gap {}', p.gside, '');
    if (p.bars > .01) for (x = 0; x <= n; x++) { var u0 = (p.Ab + p.Am * x) * hs, u1 = (p.Bb + p.Bm * x) * hs; T.seg('br' + x, [x, 1.95, Math.min(u0, u1)], [x, 1.95, Math.max(u0, u1)], WH, clamp(p.bars * 3 - x / 6), .9, .07); }
    if (p.meet > .01) {
      var h = p.mh == null ? (p.Bb + p.Bm * p.cx) * hs : p.mh; T.seg('mv', [p.cx, F > .5 ? 1.98 : yb - .75, .02], [p.cx, F > .5 ? 1.98 : yb - .75, h], WH, 1, p.meet * .85, .05); T.seg('md', [p.cx - .46 * (1 - F), yb - .34 * (1 - F) - .06, h], [p.cx + .46 * (1 - F), yb - .34 * (1 - F), h], WH, 1, p.meet, .13);
      if (F > .5) T.seg('mg', [p.cx, 1.86, h - .15], [p.cx, 1.86, h + .15], WH, 1, p.meet, .2);
      if (p.mt) T.label('ml', p.mt, p.cx, F > .5 ? 1.9 : p.my || -.75, F > .5 ? -.62 : 0, p.meet, 'fl');
    }
  };
  /* the gap at visit g: the notes you don't have to pay. word: '{}' becomes the amount. vip: 1 compares C with A */
  Q.gapAt = function (p, g, op, word, side, id) {
    if (op < .01) return; var T = this.T, F = p.flat || 0, hs = p.hs || Deals.HS, WH = F > .5 && T.ink || '#ffffff', a = (p.Ab + p.Am * g) * hs, b = (p.vip ? p.Cb + p.Cm * g : p.Bb + p.Bm * g) * hs, z = Math.abs(a - b), lo = Math.min(a, b), y = 1.2 + .8 * F, w = F > .5 ? .13 : .4 - .13 * (p.cop || 0), gx = g + (F > .5 ? 0 : this.at(a < b ? 'A' : p.vip ? 'C' : 'B', p)); side = side || .5;
    if (z > .02) { T.block('gap' + id, gx, y, lo + .02, lo + z, w, WH, op * (F > .5 ? .95 : T.sheet ? .8 : .55)); if (F < .5) T.seg('gt' + id, [gx - .2, y - .2, lo + z], [gx + .2, y - .2, lo + z], WH, 1, op, .05); }
    T.label('gl' + id, word.replace('{}', Math.round(Math.abs(g * 2 - Math.round(g * 2)) > .001 ? Math.abs((p.vip ? p.Cb - p.Ab : p.Bb - p.Ab) + (p.vip ? p.Cm - p.Am : p.Bm - p.Am) * Math.round(g)) : z / hs)), p.gup ? g : g + side, y, p.gup ? lo + z + p.gup : lo + z / 2, op, 'tag good' + (p.gup ? '' : side < 0 ? ' lf' : ' rt'));
  };
  /* a half-pipe with one skater who rolls from side to side */
  Q.pipe = function (t, op, col, run) {
    if (op < .02) return; var T = this.T, r = 2.5, x0 = 1, x1 = 11, w = x1 - x0;
    var o = T._get('pipe', function () { var s = new THREE.Shape(), i, k = 18, a; s.moveTo(-.5, -.3); s.lineTo(w + .5, -.3); s.lineTo(w + .5, r); s.lineTo(w, r); for (i = 1; i <= k; i++) { a = i / k * Math.PI / 2; s.lineTo(w - r + r * Math.cos(a), r - r * Math.sin(a)); } for (i = 0; i <= k; i++) { a = i / k * Math.PI / 2; s.lineTo(r - r * Math.sin(a), r - r * Math.cos(a)); } s.lineTo(-.5, r); s.closePath();
      var g = new THREE.ExtrudeGeometry(s, { depth: 3.4, bevelEnabled: false }), m = new THREE.Mesh(g, [new THREE.MeshLambertMaterial({ color: '#6E7FA8', transparent: true }), new THREE.MeshLambertMaterial({ color: '#4B5B84', transparent: true })]); m.renderOrder = 0; return m; });
    o.position.set(x0, 0, -4); o.material.forEach(function (m) { m.opacity = op; });
    var A1 = r * Math.PI / 2, B1 = w - 2 * r, L = 2 * A1 + B1, q = (run == null ? .5 - .46 * Math.cos(t * 1.25) : .04 + .92 * run) * L, x, h, g; // q: how far along the curve
    if (q < A1) { g = q / r; x = r - r * Math.cos(g); h = r - r * Math.sin(g); g -= Math.PI / 2; } else if (q > A1 + B1) { g = (q - A1 - B1) / r; x = w - r + r * Math.sin(g); h = r - r * Math.cos(g); } else { x = r + q - A1; h = 0; g = 0; }
    this.skater('pp', x0 + x, 2, h, col || '#F6F3EA', op, g);
  };
  Q.axis = function (op, F, name, skip, y0) { for (var i = 0, s = this.n > 8 ? 2 : 1; i <= this.n; i += s) if (Math.abs(i - skip) > .6) this.T.label('dx' + i, String(i), i, (y0 == null ? -.35 : y0) * (1 - F) + 2 * F, -.45 * F, op, 'ax'); if (name) this.T.label('dxn', name, F < .5 && skip > 4 && skip < 9 ? 3.3 : this.n / 2, (y0 == null ? -1.7 : y0 - 1.2) * (1 - F) + 2 * F, -1.25 * F, op, 'an x'); };
  /* a glass column with a question mark: how much money will stand here? */
  Q.ask = function (id, x, y, h, op) { this.T.block('ask' + id, x, y, 0, h, .78, '#ffffff', op * .34); this.T.label('ask' + id, '?', x, y, h * .55, op, 'ask'); };
  /* a flat box: the ground under a row, or a painted lane */
  Q.slab = function (id, x0, x1, h0, h1, y, d, col, op) {
    if (op <= .01 || x1 - x0 < .01) return; var o = this.T._get('sb:' + id, function () { var g = new THREE.BoxGeometry(1, 1, 1); g.translate(.5, .5, 0); var m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ transparent: true })); m.renderOrder = 0; return m; });
    o.position.set(x0, h0, -y); o.scale.set(x1 - x0, h1 - h0, d); o.material.color.set(col); o.material.opacity = op; o.material.depthWrite = op > .6;
  };
  /* the ground in front, in the colour of the cheaper offer: green up to the crossing, blue after it */
  Q.lane = function (cx, op, y, d) { var n = this.n; this.slab('pB', -.6, Math.max(-.6, Math.min(n + .6, cx)), -.1, -.01, y, d, this.cols[1], op); this.slab('pA', Math.max(-.6, Math.min(n + .6, cx)), n + .6, -.1, -.01, y, d, this.cols[0], op); };
  Q.skater = function (id, x, y, h, col, op, tilt) {
    var T = this.T; T.peg(id, x, y, h + .2, col, op); T._get('p:' + id, function () { }).rotation.z = tilt || 0;
    var o = T._get('bd2:' + id, function () { var g = new THREE.Group(), w = new THREE.MeshLambertMaterial({ color: '#FFFFFF' }), k = new THREE.MeshLambertMaterial({ color: '#FF6B4A' }), b = new THREE.Mesh(new THREE.BoxGeometry(1.02, .08, .34), k); b.position.y = .16; g.add(b); [-.34, .34].forEach(function (a) { var c = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .36, 14), w); c.rotation.x = Math.PI / 2; c.position.set(a, .07, 0); g.add(c); }); g.traverse(function (q) { q.renderOrder = 7; }); return g; });
    o.position.set(x, h, -y); o.rotation.z = tilt || 0; o.scale.setScalar(op);
  };
  /* somebody on the ground. sad: 0 to 1, leans over */
  Q.person = function (id, x, o) { var T = this.T, s = (o.z || 1) * (o.op == null ? 1 : o.op); if (s < .02) return; T.peg(id + o.col, x, o.y == null ? -.7 : o.y, o.h || 0, o.col, s); T._get('p:' + id + o.col, function () { }).rotation.set((o.sad || 0) * .55, o.turn || 0, 0); };
  /* one person for every number of visits; turn (0 to 1) gives each one the colour of the best advice, from left to right */
  Q.crowd = function (cx, turn, op, o) {
    o = o || {}; for (var x = 0; x <= this.n; x++) { if (x === 0) continue; var on = turn * (this.n + 2) - x, c = on <= 0 ? '#E8E2D2' : Math.abs(x - cx) < .01 ? '#FFFFFF' : x < cx ? this.cols[1] : this.cols[0]; this.person('w' + x, x, { col: c, op: op, y: o.y, h: on > 0 && on < 1.5 ? Math.sin(Math.PI * on / 1.5) * .45 : 0, z: o.z }); }
  };
  window.Deals = Deals;
})();
