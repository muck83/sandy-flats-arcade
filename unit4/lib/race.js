/* Race: the picture for equations with x on both sides. Each side is a ramp over the days x = 0, 1, 2 ...: its height is
   mx + b coins. On each day stands a tower: the starting coins (the side's colour) with the x coins (gold) on top.
   Drawn on a Tide whose map is the ground: x runs right, the left side of the equation is the front row.
   Race(T).draw({ Lm, Lb, Rm, Rb,   the two sides now (any numbers, so a move can be animated)
     day: towers and ramps are there up to this day · tow, rib: how solid the towers and ramps are · run, peg: the two
     savers stand on this day · gd, gap: the gap bar on day gd · mx, meet: the meeting marker · back: the graph behind
     coins: the height scale · jars: 1 shows the right side as two jars of (x + 3), 0 sorted · same: both ramps are one }) */
(function () {
  'use strict';
  var C = Tide.COL, K = .22, YL = 1, YR = 3;
  Tide.prototype.block = function (id, x, y, h0, h1, w, col, op) {
    if (op <= .01 || h1 - h0 < .004) return; var T = this;
    var o = T._get('b:' + id, function () { var m = new THREE.Mesh(T.box, new THREE.MeshLambertMaterial({ transparent: true })); m.renderOrder = 1; return m; });
    o.position.set(x, h0, -y); o.scale.set(w, h1 - h0, w); o.material.color.set(col); o.material.opacity = op; o.material.depthWrite = op > .5;
  };
  Tide.prototype.strip = function (id, x0, x1, h0, h1, y, w, col, op) {
    if (op <= .01 || x1 - x0 < .01) return;
    var o = this._get('r:' + id, function () { var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3)); var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 3; return m; });
    var a = [x0, h0, -(y - w / 2)], b = [x1, h1, -(y - w / 2)], c = [x1, h1, -(y + w / 2)], d = [x0, h0, -(y + w / 2)], p = o.geometry.attributes.position; p.array.set([].concat(a, b, c, a, c, d)); p.needsUpdate = true; o.material.color.set(col); o.material.opacity = op;
  };
  Tide.prototype.peg = function (id, x, y, h, col, op) {
    if (op <= .01) return;
    var o = this._get('p:' + id, function () { var g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color: col }), s = new THREE.MeshLambertMaterial({ color: '#F2C9A0' }), k = new THREE.MeshBasicMaterial({ color: '#131722' }); var b = new THREE.Mesh(new THREE.ConeGeometry(.3, .75, 20), m); b.position.y = .38; var hd = new THREE.Mesh(new THREE.SphereGeometry(.23, 20, 16), s); hd.position.y = .86; g.add(b, hd); [-1, 1].forEach(function (q) { var e = new THREE.Mesh(new THREE.SphereGeometry(.04, 8, 8), k); e.position.set(q * .08, .9, .2); g.add(e); }); var cap = new THREE.Mesh(new THREE.SphereGeometry(.245, 20, 10, 0, 6.3, 0, 1.25), m); cap.position.y = .89; g.add(cap); g.traverse(function (q) { q.renderOrder = 7; }); return g; });
    o.position.set(x, h, -y); o.scale.setScalar(op);
  };
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function Race(T, n) { if (!(this instanceof Race)) return new Race(T, n); this.T = T; this.n = n || 10; }
  Race.K = K; Race.YL = YL; Race.YR = YR;
  Race.prototype.draw = function (p) {
    var T = this.T, n = this.n, day = p.day == null ? n : p.day, x, i, same = Math.abs(p.Lm - p.Rm) < .002 && Math.abs(p.Lb - p.Rb) < .002, end = Math.max(0, Math.min(n, day)), J = p.jars || 0, F = p.flat || 0;
    // flat = 1 squeezes the two rows into one sheet, so the side view is an ordinary graph
    var YL = 1 + F, YR = 3 - F, back = 4 - 1.9 * F, front = 2 * F - .02 * F, rx = -.8 * (1 - F), ry = 3.9 - 1.9 * F;
    var fL = function (q) { return (p.Lm * q + p.Lb) * K; }, fR = function (q) { return (p.Rm * q + p.Rb) * K; };
    if (p.back > .01) { for (i = 0; i <= n; i++) T.seg('bv' + i, [i, back, 0], [i, back, 35 * K], '#3A4867', 1, p.back, .025); for (i = 0; i <= 7; i++) T.seg('bh' + i, [0, back, 5 * i * K], [n, back, 5 * i * K], '#3A4867', 1, p.back, .025); }
    if (p.coins > .01) { T.seg('cr', [rx, ry, 0], [rx, ry, 35 * K], '#C9D5F0', 1, p.coins, .05); for (i = 1; i <= 3; i++) { T.seg('ct' + i, [rx, ry, 10 * i * K], [rx - .22, ry, 10 * i * K], '#C9D5F0', 1, p.coins, .05); T.label('cl' + i, String(10 * i), rx - .35, ry, 10 * i * K, p.coins, 'ax lf'); } }
    if (p.tow > .01) for (x = 0; x <= n; x++) {
      var g = ease(day - x + 1); if (g <= 0) continue;
      var cl = Math.max(0, p.Lb) * K * g, cr = Math.max(0, p.Rb) * K * g, xl = p.Lm * x * K * g, xr = p.Rm * x * K * g;
      T.block('lc' + x, x, YL, 0, cl, .62, C.A, p.tow); T.block('lx' + x, x, YL, cl, cl + xl, .62, C.x, p.tow);
      if (J > .001) { // two jars: 3 then x, 3 then x; sorting slides them into 3, 3, x, x
        var c = cr / 2, q = xr / 2, s = 1 - J, gp = J * .16; T.block('rc' + x, x, YR, 0, c, .62, C.B, p.tow); T.block('rx' + x, x, YR, c + s * c, c + s * c + q, .62, C.x, p.tow);
        T.block('rd' + x, x, YR, c + J * q + gp, 2 * c + J * q + gp, .62, C.B, p.tow); T.block('ry' + x, x, YR, 2 * c + q + gp, 2 * c + 2 * q + gp, .62, C.x, p.tow);
      } else { T.block('rc' + x, x, YR, 0, cr, .62, C.B, p.tow); T.block('rx' + x, x, YR, cr, cr + xr, .62, C.x, p.tow); }
    }
    if (p.rib > .01) {
      T.strip('L', 0, end, fL(0), fL(end), YL, .8, C.A, p.rib * .5); T.strip('R', 0, end, fR(0), fR(end), YR, .8, C.B, p.rib * .5);
      if (end > .02) { T.seg('Le', [0, YL, fL(0)], [end, YL, fL(end)], C.A, 1, p.rib, .09); T.seg('Re', [0, YR, fR(0)], [end, YR, fR(end)], C.B, 1, p.rib, same && p.flat > .5 ? .02 : .09); }
      if (same && p.flat > .5) for (i = 0; i < 20; i += 2) { var u0 = end * i / 20, u1 = end * (i + 1) / 20; T.seg('sm' + i, [u0, YL - .03, fL(u0)], [u1, YL - .03, fL(u1)], C.B, 1, p.rib, .1); }
    }
    if (p.peg > .01) { T.peg('L', p.run, YL, fL(p.run) + .02, C.A, p.peg); T.peg('R', p.run, YR, fR(p.run) + .02, C.B, p.peg); }
    if (p.gap > .01) {
      var a = fL(p.gd), b = fR(p.gd), z = Math.abs(p.Lm * p.gd + p.Lb - p.Rm * p.gd - p.Rb), w = p.gd + .5 * (1 - F); T.seg('g1', [p.gd, YL, a], [w, 2, a], '#fff', 1, p.gap * .7, .04); T.seg('g2', [p.gd, YR, b], [w, 2, b], '#fff', 1, p.gap * .7, .04);
      if (z > .05) T.seg('gb', [w, 2, Math.min(a, b)], [w, 2, Math.max(a, b)], '#ffffff', 1, p.gap, .1); T.label('gl', 'gap ' + Math.round(z), w + .3, 2, (a + b) / 2, p.gap, 'tag good rt');
    }
    if (p.meet > .01) { var h = fL(p.mx); T.seg('mv', [p.mx, front, .02], [p.mx, front, h], '#ffffff', 1, p.meet * .8, .05); T.seg('md', [p.mx, YL, h], [p.mx, YR, h], '#ffffff', 1, p.meet, .12); T.seg('mg', [p.mx, YL - .3 * (1 - F) - .05, h - .13], [p.mx, YL - .3 * (1 - F) - .05, h + .13], '#ffffff', 1, p.meet, .2); T.label('ml', 'day ' + p.mx, p.mx, -.85 * (1 - F) + 2 * F, -.45 * F, p.meet, 'fl'); }
  };
  /* the days along the ground, and their name; skip: a day whose number is covered by a flag */
  Race.prototype.axis = function (op, F, name, skip) {
    for (var i = 0; i <= this.n; i += 2) if (i !== skip) this.T.label('dx' + i, String(i), i, -.85 * (1 - F) + 2 * F, -.45 * F, op, 'ax'); this.T.label('dxn', name || 'days, x', this.n / 2, -2.1 * (1 - F) + 2 * F, -1.15 * F, op, 'an x');
  };
  window.Race = Race;
})();
