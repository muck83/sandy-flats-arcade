/* Deals: the picture for Lesson 15. Each offer is a row of money: over visit x stands everything paid so far. The fee is a
   stack in the offer's colour, and each visit adds gold notes on top, so the tops make a ramp: start = fee, climb = price.
   Drawn on a Tide whose map is the ground: x runs right, the second offer (B, green) is the front row, A (blue) is behind it.
   var P = Deals(T, 12);  P.draw({ Ab, Am, Bb, Bm, Cb, Cm   each offer's fee and price per visit in SAR; C is a third, violet offer
     cop: the third offer shows · aop, bop: how much of the first two shows · u: SAR in one note · hs: height of 1 SAR
     day: the money is there up to this visit · tow, rib: how solid the stacks and the ramps are · ride: two skaters at visit day
     flat, back, ax: 0 to 1, squeezed into a graph, its grid, its numbers · top, st: highest number on the graph, and the step
     gap, gd: the notes between the offers at visit gd · bars: the gap at every visit · meet, cx: the crossing · paint: the ground (or graph) in the
     colour of the cheaper offer · nm: the names on the ramps, with what they have cost so far if cost: 1 · names: ['Join', 'Pay'] · unit: 'visits' · lane })
   P.gapAt(p, visit, op, 'save {} SAR', side, id)   P.lane(crossing, op, y, depth)   P.pipe(t, op)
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
  /* one stack: the fee, then the visits. day: notes fall in as day goes from x - 1 to x */
  Q.stack = function (x, y, b, m, p, col) {
    var u = p.u || 10, hs = p.hs, g = p.day - x + 1, c = b + m * x, i = 0, a = 0, e, W = p.w || .66, k = Math.ceil(b / u - 1e-6) + Math.ceil(m * x / u - 1e-6), was = b + m * (x - 1);
    if (g <= 0) return;
    while (a < c - 1e-6 && i < 90) { e = Math.min(a < b - 1e-6 ? b : c, a + u); var t = ease(g * 1.7 - .7 * i / Math.max(1, k)); if (t > 0) this._note(x, y, a * hs + (1 - t) * 1.4, e * hs - .022 + (1 - t) * 1.4, W * (.5 + .5 * t), a < b - 1e-6 ? col : a >= was - 1e-6 && x === Math.ceil(p.day - .01) && p.fresh ? '#FFE9A8' : C.x); a = e; i++; }
  };
  Q.draw = function (p) {
    var T = this.T, n = this.n, F = p.flat || 0, hs = p.hs = p.hs || Deals.HS, end = Math.max(0, Math.min(n, p.day == null ? n : p.day)), i, x, INK = T.ink || '#C9D5F0', WH = T.ink || '#ffffff', GR = T.sheet ? '#C3D3E2' : '#3A4867', N = p.names || ['Join', 'Pay', 'VIP'], cop = p.cop || 0, top = p.top || 240, st = p.st || 40;
    p.day = p.day == null ? n : p.day; this._mesh(); this.k = 0; var yb = 1.2 + .8 * F, ya = 2.7 - .7 * F, yc = 4.2 - 2.2 * F, O = [['A', p.Ab, p.Am, ya, this.cols[0], p.aop == null ? 1 : p.aop], ['B', p.Bb, p.Bm, yb, this.cols[1], p.bop == null ? 1 : p.bop], ['C', p.Cb || 0, p.Cm || 0, yc, VIP, cop]];
    var L = p.lane == null ? 1 : p.lane, back = 2.12;
    if (p.back > .01) {
      if (T.sheet) T.board('g', -1.9, n + 2.9, -1.75, top * hs + .45, back + .06, T.sheet, p.back * .96);
      for (i = 0; i <= n; i++) T.seg('bv' + i, [i, back, 0], [i, back, top * hs], GR, 1, p.back, .025); for (i = 0; i <= top / st + .01; i++) T.seg('bh' + i, [0, back, i * st * hs], [n, back, i * st * hs], GR, 1, p.back, .025);
      if (p.ax > .01) for (i = 0; i <= top / st + .01; i++) if (!(p.noax && i * st === p.noax)) T.label('sar' + i, String(i * st) + (i === Math.round(top / st) && p.money !== '' ? ' ' + (p.money || 'SAR') : ''), -.3, back, i * st * hs, p.ax * p.back, 'ax lf');
    }
    if (p.paint > .01 && F > .5) { var q = (F - .5) * 2 * p.paint; T.board('pb', 0, Math.min(p.cx, n), 0, top * hs, back - .01, this.cols[1], q * .2); T.board('pa', Math.min(p.cx, n), n, 0, top * hs, back - .01, this.cols[0], q * .24); }
    O.forEach(function (o) {
      var id = o[0], y = o[3], lo = .3 * L * (1 - F) * (p.lall && id !== 'C' ? 1 : o[5]); if (lo > .01) this.slab('ln' + id, -.6, n + .6, -.16, -.03, y, 1.3, o[4], lo);
      if (o[5] < .02) return; var f = function (v) { return (o[1] + o[2] * v) * hs; }, op = o[5];
      if (p.tow > .01) for (x = 0; x <= n; x++) this.stack(x, y, o[1], o[2], p, o[4]);
      if (p.rib > .01 && end > .01) { if (F < .98) T.strip(id, 0, end, f(0), f(end), y, .55, o[4], p.rib * .5 * op); T.seg('e' + id, [0, y, f(0)], [end, y, f(end)], o[4], 1, p.rib * op, F > .5 ? .085 : .09); }
      if (p.nm > .01) { var X = p.nmx == null ? end : p.nmx; T.label('nm' + id, N[id === 'A' ? 0 : id === 'B' ? 1 : 2] + (p.cost > .5 ? ' <b>' + Math.round(o[1] + o[2] * Math.round(X)) + '</b>' : ''), X + (F > .5 ? .25 : id === 'A' && !document.body.classList.contains('arc') ? 1.05 : .5), y, f(X) + (F > .5 ? 0 : -.2) + (p['ny' + id] || 0), p.nm * op, 'nm ' + (id === 'C' ? 'V' : this.cls[id === 'A' ? 0 : 1]) + ' rt'); }
    }, this);
    this.m.count = this.k; this.m.visible = p.tow > .01 && this.k > 0; this.m.material.opacity = p.tow; this.m.material.depthWrite = p.tow > .5; this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true;
    if (p.ride > .01) O.forEach(function (o) { if (o[5] < .5) return; var h = (o[1] + o[2] * end) * hs; this.skater('k' + o[0], end, o[3], h + .02, o[4], p.ride, p.roll ? Math.atan(o[2] * hs) : 0); }, this);
    if (p.gap > .01) this.gapAt(p, p.gd, p.gap, p.gt || 'gap {}', p.gside, '');
    if (p.bars > .01) for (x = 0; x <= n; x++) { var u0 = (p.Ab + p.Am * x) * hs, u1 = (p.Bb + p.Bm * x) * hs; T.seg('br' + x, [x, 1.95, Math.min(u0, u1)], [x, 1.95, Math.max(u0, u1)], WH, clamp(p.bars * 3 - x / 6), .9, .07); }
    if (p.meet > .01) {
      var h = p.mh == null ? (p.Bb + p.Bm * p.cx) * hs : p.mh; T.seg('mv', [p.cx, F > .5 ? 1.98 : yb - .75, .02], [p.cx, F > .5 ? 1.98 : yb - .75, h], WH, 1, p.meet * .85, .05); T.seg('md', [p.cx, yb - .4 * (1 - F) - .06, h], [p.cx, ya + .4 * (1 - F), h], WH, 1, p.meet, .13);
      if (F > .5) T.seg('mg', [p.cx, 1.86, h - .15], [p.cx, 1.86, h + .15], WH, 1, p.meet, .2);
      if (p.mt) T.label('ml', p.mt, p.cx, F > .5 ? 1.9 : p.my || -.75, F > .5 ? -.62 : 0, p.meet, 'fl');
    }
  };
  /* the gap at visit g: the notes you don't have to pay. word: '{}' becomes the amount. vip: 1 compares C with A */
  Q.gapAt = function (p, g, op, word, side, id) {
    if (op < .01) return; var T = this.T, F = p.flat || 0, hs = p.hs || Deals.HS, WH = F > .5 && T.ink || '#ffffff', a = (p.Ab + p.Am * g) * hs, b = (p.vip ? p.Cb + p.Cm * g : p.Bb + p.Bm * g) * hs, z = Math.abs(a - b), lo = Math.min(a, b), y = a < b ? 2.7 - .7 * F : p.vip ? 4.2 - 2.2 * F : 1.2 + .8 * F, w = F > .5 ? .13 : .67; side = side || .5;
    if (z > .02) { T.block('gap' + id, g, y, lo + .02, lo + z, w, WH, op * (F > .5 ? .95 : T.sheet ? .8 : .55)); if (F < .5) T.seg('gt' + id, [g - .33, y - .27, lo + z], [g + .33, y - .27, lo + z], WH, 1, op, .05); }
    T.label('gl' + id, word.replace('{}', Math.round(Math.abs(g * 2 - Math.round(g * 2)) > .001 ? Math.abs((p.vip ? p.Cb - p.Ab : p.Bb - p.Ab) + (p.vip ? p.Cm - p.Am : p.Bm - p.Am) * Math.round(g)) : z / hs)), g + side, y, lo + z / 2, op, 'tag good ' + (side < 0 ? 'lf' : 'rt'));
  };
  /* a half-pipe with one skater who rolls from side to side */
  Q.pipe = function (t, op, col) {
    if (op < .02) return; var T = this.T, r = 2.5, x0 = 1, x1 = 11, w = x1 - x0;
    var o = T._get('pipe', function () { var s = new THREE.Shape(), i, k = 18, a; s.moveTo(-.5, -.3); s.lineTo(w + .5, -.3); s.lineTo(w + .5, r); s.lineTo(w, r); for (i = 1; i <= k; i++) { a = i / k * Math.PI / 2; s.lineTo(w - r + r * Math.cos(a), r - r * Math.sin(a)); } for (i = 0; i <= k; i++) { a = i / k * Math.PI / 2; s.lineTo(r - r * Math.sin(a), r - r * Math.cos(a)); } s.lineTo(-.5, r); s.closePath();
      var g = new THREE.ExtrudeGeometry(s, { depth: 3.4, bevelEnabled: false }), m = new THREE.Mesh(g, [new THREE.MeshLambertMaterial({ color: '#6E7FA8', transparent: true }), new THREE.MeshLambertMaterial({ color: '#4B5B84', transparent: true })]); m.renderOrder = 0; return m; });
    o.position.set(x0, 0, -4); o.material.forEach(function (m) { m.opacity = op; });
    var A1 = r * Math.PI / 2, B1 = w - 2 * r, L = 2 * A1 + B1, q = (.5 - .46 * Math.cos(t * 1.25)) * L, x, h, g; // q: how far along the curve
    if (q < A1) { g = q / r; x = r - r * Math.cos(g); h = r - r * Math.sin(g); g -= Math.PI / 2; } else if (q > A1 + B1) { g = (q - A1 - B1) / r; x = w - r + r * Math.sin(g); h = r - r * Math.cos(g); } else { x = r + q - A1; h = 0; g = 0; }
    this.skater('pp', x0 + x, 2, h, col || '#F6F3EA', op, g);
  };
  Q.axis = function (op, F, name, skip, y0) { for (var i = 0, s = this.n > 8 ? 2 : 1; i <= this.n; i += s) if (i !== skip) this.T.label('dx' + i, String(i), i, (y0 == null ? -.35 : y0) * (1 - F) + 2 * F, -.45 * F, op, 'ax'); if (name) this.T.label('dxn', name, this.n / 2, (y0 == null ? -1.7 : y0 - 1.2) * (1 - F) + 2 * F, -1.25 * F, op, 'an x'); };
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
