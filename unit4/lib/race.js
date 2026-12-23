/* Race: the picture for equations with x on both sides. Each side is a ramp over the days x = 0, 1, 2 ...: its height is
   mx + b coins. On each day the two sides stand next to each other: the starting coins (the side's colour) with the x coins
   (gold) on top, a block for each day's saving. So a gap between them can be seen, and nothing hides anything.
   Race(T).draw({ Lm, Lb, Rm, Rb,   the two sides now (any numbers, so a move can be animated)
     day: towers and ramps are there up to this day · tow, rib: how solid the towers and ramps are · run, peg: the two
     savers stand on this day · gd, gap: the missing coins on day gd · gaps: the gap on every day so far, with its number · mx, meet: the meeting marker · back: the graph behind
     coins: the height scale · slab, lift, amt: amt gold coins a day taken from both rows: lit at 1, then lifted away ·
     single: 1 shows the left side only · rx: where the height scale stands (-1.45) · cname: a name over it, such as 'coins' · starts: a dot where each side starts · hide: the meeting day reads "?" })
   Race(T).jarScene(op, pour)   2x + 6 beside two glass jars of x + 3; pour 0 to 1 tips the coins out and sorts them */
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
  /* an upright sheet behind a graph, for bright backgrounds (set T.sheet = '#fff') */
  Tide.prototype.board = function (id, x0, x1, h0, h1, y, col, op) {
    if (op <= .01) return; var o = this._get('bd:' + id, function () { var m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.renderOrder = 0; return m; });
    o.position.set((x0 + x1) / 2, (h0 + h1) / 2, -y); o.scale.set(x1 - x0, h1 - h0, 1); o.material.color.set(col); o.material.opacity = op;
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
    var T = this.T, n = this.n, day = p.day == null ? n : p.day, x, i, same = Math.abs(p.Lm - p.Rm) < .002 && Math.abs(p.Lb - p.Rb) < .002, end = Math.max(0, Math.min(n, day)), F = p.flat || 0, INK = T.ink || '#C9D5F0', WH = T.ink || '#ffffff', GR = T.sheet ? '#C3D3E2' : '#3A4867';
    // flat = 1 squeezes the two rows into one sheet, so the side view is an ordinary graph
    var YL = 2, YR = 2, DX = .23 * (1 - F), W0 = .42 + .2 * F, back = 4 - 1.9 * F, front = 1.7 + .28 * F, rx = (p.rx || -1.45) * (1 - F), ry = 2;
    var fL = function (q) { return (p.Lm * q + p.Lb) * K; }, fR = function (q) { return (p.Rm * q + p.Rb) * K; };
    if (p.back > .01 && T.sheet) T.board('g', -.35, n + .35, p.low ? -1 : -.12, 35 * K + .2, back + .06, T.sheet, p.back * .94);
    if (p.back > .01) { for (i = 0; i <= n; i++) T.seg('bv' + i, [i, back, 0], [i, back, 35 * K], GR, 1, p.back, .025); for (i = 0; i <= 7; i++) T.seg('bh' + i, [0, back, 5 * i * K], [n, back, 5 * i * K], GR, 1, p.back, .025); }
    if (p.coins > .01) { if (p.cname) T.label('cln', p.cname, rx, ry, 35 * K + .4, p.coins, 'ax'); T.seg('cr', [rx, ry, 0], [rx, ry, 35 * K], INK, 1, p.coins, .05); for (i = 1; i <= 3; i++) { T.seg('ct' + i, [rx, ry, 10 * i * K], [rx - .22, ry, 10 * i * K], INK, 1, p.coins, .05); T.label('cl' + i, String(10 * i), rx - .35, ry, 10 * i * K, p.coins, 'ax lf'); } }
    if (p.tow > .01) for (x = 0; x <= n; x++) {
      var g = ease(day - x + 1); if (g <= 0) continue;
      var cl = Math.max(0, p.Lb) * K * g, cr = p.single ? 0 : Math.max(0, p.Rb) * K * g, xl = p.Lm * x * K * g, xr = p.single ? 0 : p.Rm * x * K * g;
      T.block('lc' + x, x - DX, 2, 0, cl, W0, C.A, p.tow); T.block('rc' + x, x + DX, 2.001, 0, cr, W0, C.B, p.tow);
      for (i = 0; i < Math.max(1, x); i++) { // each day's coins are their own block
        var u0 = x ? i / x : 0, u1 = x ? (i + 1) / x : 0, cut = F > .5 ? 0 : .035; T.block('lx' + x + '_' + i, x - DX, 2, cl + xl * u0 + cut, cl + xl * u1, W0, C.x, p.tow); T.block('rx' + x + '_' + i, x + DX, 2.001, cr + xr * u0 + cut, cr + xr * u1, W0, C.x, p.tow);
      }
      if (p.gaps > .01 && F < .5) { var da = cl + xl, db = cr + xr, dv = Math.abs(p.Lm * x + p.Lb - p.Rm * x - p.Rb), gp = p.gaps * ease((day - x + 1) * 2 - 1); T.block('gq' + x, x + (da < db ? -DX : DX), 2, Math.min(da, db) + .04, Math.max(da, db), W0 * .96, WH, gp * .32); T.label('gq' + x, (x ? '' : 'gap ') + Math.round(dv), x, 2, Math.max(da, db) + .42, gp, 'gpn' + (dv < .5 ? ' z' : '')); }
      if (p.slab > .01 && x) { var up = (p.lift || 0) * 2.6, so = p.slab * (1 - Math.max(0, (p.lift || 0) - .35) / .65), sh = p.amt * x * K * g; T.block('sl' + x, x - DX, 2, cl + xl + up, cl + xl + sh + up, W0 + .02, '#FFF0BF', so); T.block('sr' + x, x + DX, 2.001, cr + xr + up, cr + xr + sh + up, W0 + .02, '#FFF0BF', so); }
    }
    if (p.rib > .01) {
      var RY = 2 - .28 * (1 - F);
      if (end > .02) { T.seg('Le', [0, RY, fL(0)], [end, RY, fL(end)], C.A, 1, p.rib, .09); T.seg('Re', [0, RY, fR(0)], [end, RY, fR(end)], C.B, 1, p.rib, same && p.flat > .5 ? .02 : .09); }
      if (same && !p.single && p.flat > .5) for (i = 0; i < 20; i += 2) { var u0 = end * i / 20, u1 = end * (i + 1) / 20; T.seg('sm' + i, [u0, YL - .03, fL(u0)], [u1, YL - .03, fL(u1)], C.B, 1, p.rib, .1); }
    }
    if (p.starts > .01) { T.seg('s1', [0, 1.9, fL(0) - .14], [0, 1.9, fL(0) + .14], C.A, 1, p.starts, .2); T.seg('s2', [0, 1.9, fR(0) - .14], [0, 1.9, fR(0) + .14], C.B, 1, p.starts, .2); T.label('s1', 'start ' + p.Lb, .4, 1.9, fL(0) + .12, p.starts, 'A rt'); T.label('s2', 'start ' + String(p.Rb).replace('-', '−'), .4, 1.9, fR(0), p.starts, 'B rt'); }
    if (p.peg > .01) { T.peg('L', p.run - DX, 2, fL(p.run) + .02, C.A, p.peg); T.peg('R', p.run + DX, 2, fR(p.run) + .02, C.B, p.peg); }
    if (p.gap > .01) {
      var a = fL(p.gd), b = fR(p.gd), z = Math.abs(p.Lm * p.gd + p.Lb - p.Rm * p.gd - p.Rb), gx = p.gd + (a < b ? -DX : DX);
      if (F < .5) T.block('gb', gx, 2, Math.min(a, b) + .04, Math.max(a, b), W0 * .98, WH, p.gap * .5); else if (z > .05) T.seg('gb', [p.gd, 2, Math.min(a, b)], [p.gd, 2, Math.max(a, b)], WH, 1, p.gap, .1);
      T.label('gl', 'gap ' + Math.round(z), p.gd + (F < .5 ? .62 : .3), 2, (a + b) / 2, p.gap, 'tag good rt');
    }
    if (p.meet > .01) { var h = fL(p.mx) + (p.slab > .01 && !p.lift ? p.amt * p.mx * K : 0); T.seg('mv', [p.mx, front, .02], [p.mx, front, h], WH, 1, p.meet * .8, .05); T.seg('md', [p.mx - DX * 2.1, 1.7, h], [p.mx + DX * 2.1, 1.7, h], WH, 1, p.meet, .12); T.seg('mg', [p.mx, 1.68, h - .13], [p.mx, 1.68, h + .13], WH, 1, p.meet, .2); T.label('ml', p.hide ? 'day ?' : 'day ' + p.mx, p.mx, 1.2 * (1 - F) + 2 * F, -.45 * F, p.meet, 'fl'); }
  };
  /* the days along the ground, and their name; skip: a day whose number is covered by a flag */
  Race.prototype.jarScene = function (op, pour) {
    if (op <= .01) return; var T = this.T, h = .27, i, j; pour = pour || 0;
    function coin(id, x, z, y, col, tilt) { var o = T._get('co:' + id, function () { var m = new THREE.Mesh(new THREE.CylinderGeometry(.46, .46, h * .84, 28), new THREE.MeshLambertMaterial({ transparent: true })); m.renderOrder = 1; return m; }); o.position.set(x, y + h / 2, -z); o.rotation.set(tilt, 0, tilt * .6); o.material.color.set(col); o.material.opacity = op; }
    function mix(a, b, t) { return a + (b - a) * t; }
    for (i = 0; i < 14; i++) coin('l' + i, 1.6, 2, i * h, i < 6 ? C.A : C.x, 0);                 // Yousef: 6, then 2x with x = 4
    for (j = 0; j < 2; j++) {
      for (i = 0; i < 7; i++) { var green = i < 3, to = green ? j * 3 + i : 6 + j * 4 + i - 3, t = ease(pour * 1.7 - to * .05), x0 = 5.7 + j * 2.6; coin('r' + j + i, mix(x0 + (i % 2 ? .05 : -.05), 3.5, t), 2, mix(.08 + i * h, to * h, t) + Math.sin(Math.PI * t) * 1.5, green ? C.B : C.x, Math.sin(Math.PI * t) * 1.1 + (1 - t) * (i % 2 ? .05 : -.05)); }
      var jo = op * (1 - ease(pour * 2.2)), g = T._get('jar' + j, function () { var q = new THREE.Group(), gl = function (o2) { return new THREE.MeshBasicMaterial({ color: '#CFE6FF', transparent: true, opacity: o2, side: THREE.DoubleSide, depthWrite: false }); }; var b = new THREE.Mesh(new THREE.CylinderGeometry(.82, .82, 2.5, 36, 1, true), gl(.2)); b.position.y = 1.25; var f = new THREE.Mesh(new THREE.CircleGeometry(.82, 36), gl(.3)); f.rotation.x = -Math.PI / 2; var r = new THREE.Mesh(new THREE.TorusGeometry(.82, .07, 10, 40), gl(.85)); r.rotation.x = Math.PI / 2; r.position.y = 2.5; var r2 = r.clone(); r2.material = gl(.5); r2.position.y = .02; q.add(b, f, r, r2); q.children.forEach(function (m) { m.userData.o = m.material.opacity; m.renderOrder = 9; }); return q; });
      g.position.set(5.7 + j * 2.6, 0, -2); g.rotation.z = -ease(pour * 2.2) * .9; g.children.forEach(function (m) { m.material.opacity = m.userData.o * jo; });
      T.label('jx' + j, 'x', 6.65 + j * 2.6, 2, 5.2 * h, jo, 'mid x rt'); T.label('jn' + j, '3', 6.65 + j * 2.6, 2, 1.5 * h, jo, 'mid B rt');
    }
    T.label('y1', '2x', 1, 2, 10 * h, op, 'mid x lf'); T.label('y2', '6', 1, 2, 3 * h, op, 'mid A lf'); T.label('yn', 'Yousef', 1.6, 2, 14 * h + .5, op, 'A');
    var d = ease(pour * 3 - 2) * op; T.label('l1', '2x', 4.15, 2, 10 * h, d, 'mid x rt'); T.label('l2', '6', 4.15, 2, 3 * h, d, 'mid B rt'); T.label('ln', 'Lina', pour > .5 ? 3.5 : 7, 2, pour > .5 ? 14 * h + .5 : 3.4, op * (pour > .5 ? d : jo), 'B');
  };
  Race.prototype.axis = function (op, F, name, skip, low) {
    for (var i = 0; i <= this.n; i += 2) if (i !== skip) this.T.label('dx' + i, String(i), i, 1.2 * (1 - F) + 2 * F, -.45 * F - (low || 0), op, 'ax'); this.T.label('dxn', name || 'days, x', this.n / 2, 0 * (1 - F) + 2 * F, -1.15 * F - (low || 0), op, 'an x');
  };
  window.Race = Race;
})();
