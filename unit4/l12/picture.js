/* The Lesson 12 picture: camels (gold) and ostriches (pink) on a sand island. Drawn on a Tide (lib/tide.js); map 14 by 10.
   var P = Herd(T); call any of these each frame, they are all plain functions of numbers:
     P.ground(op, wide, deep)
     P.beast(id, kind, x, y, { s size, up 0-1 standing on two legs, lit: raised legs glow, low: standing legs glow, hop, legs, t, turn })
     P.hidden({ n heads, v legs, op, cloth 1 up to 0 fallen, pair 0-1 two legs under each head, air 0-1 the rest rise, join 0-1 they
        go to their owners, odd: the last leg is red, tag 0-1: the words "in the air", t })   the counting puzzle: blue heads above a cloth, green legs below
     P.herd({ n, c, op, up, lit, low, cl, ol: legs drawn on a camel, an ostrich, hop, t })   the same places as hidden()
     P.march({ list: [kinds], m: how many are through the gate, op, legs: {kind: n}, one, many: names, blue, green: shown totals, t })
     P.rows({ c, b, op, tag, br, sum, t })   the same herd in two rows: tag: the legs of each animal, br: brackets 4c and 2b,
        sum: what each bracket comes to · lit: green legs. br may be [camels, ostriches]
     P.trip({ h, t, p, q, m hours gone, op, time })   one car on one road made of hour blocks: h long ones of p km, t short ones of q
     P.people({ n, c, op, cut 0-1, big, small, hop, t })   ticket buyers on their prices, in the same places as the herd
     P.thing(id, kind, x, y, s, t)   camel, ostrich, adult, student, coin1, coin2, mango, guava, road, track, two, three
   Herd.camels(n, c): which of the n places hold camels */
(function () {
  'use strict';
  var C = Tide.COL, G = {}, M = {}, GOLD = '#E2AC55', DK = '#B98236', PINK = '#FF9DBD', CHAR = '#4B4560', WHT = '#FFF8EC', BLK = '#14171F';
  function geo(k) { return G[k] || (G[k] = k === 'ball' ? new THREE.SphereGeometry(1, 20, 14) : k === 'rod' ? new THREE.CylinderGeometry(1, 1, 1, 12).translate(0, .5, 0) : k === 'cone' ? new THREE.ConeGeometry(1, 1, 18).translate(0, .5, 0) : k === 'box' ? new THREE.BoxGeometry(1, 1, 1) : new THREE.CylinderGeometry(1, 1, 1, 48).translate(0, .5, 0)); }
  function lam(c) { return M[c] || (M[c] = new THREE.MeshLambertMaterial({ color: c })); }
  function put(g, k, m, x, y, z, sx, sy, sz) { var o = new THREE.Mesh(geo(k), typeof m === 'string' ? lam(m) : m); o.position.set(x, y, z); o.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz); g.add(o); return o; }
  var U = new THREE.Vector3(0, 1, 0), VA = new THREE.Vector3(), VB = new THREE.Vector3();
  function limb(g, a, b, r, m) { VA.set(a[0], a[1], a[2]); VB.set(b[0], b[1], b[2]).sub(VA); var L = VB.length(), o = put(g, 'rod', m, a[0], a[1], a[2], r, L, r); o.quaternion.setFromUnitVectors(U, VB.normalize()); put(g, 'ball', m, b[0], b[1], b[2], r); return o; }
  function grp(p, x, y, z) { var g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); if (p) p.add(g); return g; }
  function clamp(q) { return Math.max(0, Math.min(1, q)); } function ease(t) { t = clamp(t); return t * t * (3 - 2 * t); } function mix(a, b, t) { return a + (b - a) * t; }
  /* where n legs go under a body: pairs at the back, the front, then the middle; an odd one stands alone */
  function feet(n, d) { var P = n === 1 ? [[0, 0]] : n === 2 ? [[0, -1], [0, 1]] : [[-d, -1], [-d, 1], [d, -1], [d, 1], [0, -1], [0, 1]]; if (n === 3) return [[-d, -1], [-d, 1], [d, 0]]; if (n === 5) return P.slice(0, 4).concat([[0, 0]]); return P.slice(0, n); }
  function legC(g, x, z, m, top) { limb(g, [x, top, z], [x + .04, top * .52, z], .1, m); limb(g, [x + .04, top * .52, z], [x, .08, z], .072, m); put(g, 'ball', m, x + .05, .06, z, .15, .07, .13); }
  function legO(g, x, z, m, top) { limb(g, [x, top, z], [x - .1, top * .55, z], .085, m); limb(g, [x - .1, top * .55, z], [x + .02, .07, z], .05, m); put(g, 'ball', m, x + .1, .045, z, .17, .045, .08); }
  function glow() { return new THREE.MeshLambertMaterial({ color: '#fff' }); }
  function camel(n) {
    var g = grp(), hip = grp(g, -.5, 1.15, 0), b = grp(hip, .5, -1.15, 0), f; g.lb = glow(); g.lf = glow(); g.hip = hip; g.c0 = DK;
    put(b, 'ball', GOLD, 0, 1.42, 0, .84, .43, .4); put(b, 'ball', GOLD, -.06, 1.66, 0, .5, .4, .34); put(b, 'ball', GOLD, -.06, 1.86, 0, .32, .4, .24); put(b, 'ball', '#8A2F3A', .02, 1.6, 0, .3, .3, .425); put(b, 'ball', WHT, .02, 1.6, 0, .32, .07, .432);
    g.neck = grp(b, .62, 1.45, 0); limb(g.neck, [0, 0, 0], [.34, -.02, 0], .2, lam(GOLD)); limb(g.neck, [.34, -.02, 0], [.56, .35, 0], .155, lam(GOLD)); limb(g.neck, [.56, .35, 0], [.62, .8, 0], .13, lam(GOLD));
    put(g.neck, 'ball', GOLD, .72, .9, 0, .25, .17, .16); put(g.neck, 'ball', '#EFC883', .95, .84, 0, .17, .125, .14); put(g.neck, 'ball', BLK, 1.09, .88, .05, .025); put(g.neck, 'ball', BLK, 1.09, .88, -.05, .025);
    [-1, 1].forEach(function (d) { put(g.neck, 'ball', WHT, .8, .99, d * .12, .07); put(g.neck, 'ball', BLK, .83, 1, d * .16, .042); var e = put(g.neck, 'cone', DK, .56, 1, d * .12, .055, .16, .04); e.rotation.x = d * .5; });
    limb(b, [-.8, 1.5, 0], [-1, .95, 0], .035, lam(DK)); put(b, 'ball', DK, -1.01, .9, 0, .07, .13, .07);
    if (n === 4) { g.fr = grp(b, .5, 1.2, 0); legC(g, -.5, -.24, g.lb, 1.2); legC(g, -.5, .24, g.lb, 1.2); f = grp(g.fr, 0, -1.2, 0); legC(f, 0, -.24, g.lf, 1.2); legC(f, 0, .24, g.lf, 1.2); } else feet(n, .5).forEach(function (q) { legC(g, q[0], q[1] * .24, g.lb, 1.2); });
    return g;
  }
  function ostrich(n) {
    var g = grp(), b = grp(g); g.lb = glow(); g.lf = glow(); g.hip = grp(g); g.c0 = '#F58BAE';
    put(b, 'ball', CHAR, 0, 1.5, 0, .58, .42, .42); [-1, 1].forEach(function (d) { put(b, 'ball', '#5D5674', -.06, 1.56, d * .3, .42, .27, .17); put(b, 'ball', WHT, -.4, 1.5, d * .33, .2, .13, .1); }); put(b, 'ball', WHT, -.62, 1.68, 0, .24, .22, .2); put(b, 'ball', WHT, -.72, 1.5, 0, .17, .15, .15);
    g.neck = grp(b, .42, 1.62, 0); var p = lam(PINK); limb(g.neck, [0, 0, 0], [.2, .22, 0], .13, p); limb(g.neck, [.2, .22, 0], [.16, .72, 0], .085, p); limb(g.neck, [.16, .72, 0], [.24, 1.25, 0], .07, p); put(g.neck, 'ball', WHT, .1, .1, 0, .2, .12, .19);
    put(g.neck, 'ball', PINK, .29, 1.36, 0, .165, .14, .13); var k = put(g.neck, 'cone', '#F0A040', .4, 1.33, 0, .1, .27, .07); k.rotation.z = -1.65; [-1, 1].forEach(function (d) { put(g.neck, 'ball', WHT, .33, 1.42, d * .1, .075); put(g.neck, 'ball', BLK, .36, 1.43, d * .15, .045); });
    feet(n, .3).forEach(function (q) { legO(g, q[0], q[1] * .19, g.lb, 1.3); }); return g;
  }
  var CA = new THREE.Color(), CB = new THREE.Color();
  function Herd(T) { if (!(this instanceof Herd)) return new Herd(T); this.T = T; }
  Herd.camels = function (n, c) { if (!n) return {}; // c places out of n: both rows get about the same, spread out
    var a = Math.ceil(n / 2), k0 = Math.min(a, Math.ceil(c / 2)), out = {}, ord = [[0], [1, 0], [1, 2, 0], [1, 2, 3, 0], [1, 3, 0, 4, 2], [1, 4, 2, 5, 0, 3], [1, 4, 2, 6, 0, 3, 5]]; if (c - k0 > n - a) k0 = c - (n - a);
    ord[a - 1].slice(0, k0).forEach(function (i) { out[i] = 1; }); if (n > a) { var q = ord[n - a - 1].map(function (i) { return n - a - 1 - i; }); q.slice(0, c - k0).forEach(function (i) { out[a + i] = 1; }); } return out;
  };
  var GAP = 2.75, Y0 = 1.2, Y1 = 8.2;
  function place(i, n) { var a = Math.ceil(n / 2), r = i < a ? 0 : 1, k = r ? n - a : a, j = r ? i - a : i, w = Math.min(GAP, 13.4 / Math.max(a, 1)); return [7 + (j - (k - 1) / 2) * w, r ? Y1 : n <= 4 && n === a ? 4 : Y0, r, w]; }
  Herd.place = place;
  var Q = Herd.prototype;
  Q.ground = function (op, w, d, x, y) {
    if (op <= .01) return; var o = this.T._get('sand', function () { var g = grp(); put(g, 'disc', '#D9AE6C', 0, -.3, 0, 1, .3, 1); put(g, 'disc', '#A87A42', 0, -.62, 0, .97, .4, .97); [[-.6, .3, .1], [.55, -.5, .13], [.1, .72, .09], [-.35, -.66, .12], [.78, .25, .08]].forEach(function (q) { put(g, 'ball', '#E4BE80', q[0], 0, q[1], q[2], .1, q[2] * .7); }); return g; });
    o.position.set(x == null ? 7 : x, 0, -(y == null ? 4.6 : y)); o.scale.set((w || 7.7) * op, 1, (d || 6.3) * op);
  };
  Q.shade = function (id, x, y, r) { var o = this.T._get('sh:' + id, function () { var m = new THREE.Mesh(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#3A2410', transparent: true, opacity: .3, depthWrite: false })); m.renderOrder = 1; return m; }); o.position.set(x, .02, -y); o.scale.set(r, 1, r * .55); };
  Q.beast = function (id, kind, x, y, o) {
    o = o || {}; var s = o.s == null ? 1 : o.s; if (s <= .02) return; var T = this.T, n = o.legs == null ? (kind === 'camel' ? 4 : 2) : o.legs, t = o.t || 0, up = o.up || 0, h = o.hop || 0, k = id.length + x * 1.7 + y, g = T._get('z:' + id + kind + n, function () { return kind === 'camel' ? camel(n) : ostrich(n); });
    g.position.set(x, h - (n ? 0 : 1), -y); g.scale.setScalar(s); g.rotation.set(0, o.turn == null ? -.42 : o.turn, 0); if (kind === 'camel') { g.hip.rotation.z = up * .98; if (g.fr) g.fr.rotation.z = up * .02 + Math.sin(t * 3 + k) * .1 * up; }
    g.neck.rotation.z = Math.sin(t * 1.3 + k) * .035 - up * (kind === 'camel' ? .62 : 0) + (kind === 'camel' ? 0 : Math.sin(t * 2 + k) * .03);
    if (kind === 'camel' && (T.hat || '') !== (g.hat || '')) { if (g.hg) g.neck.remove(g.hg); g.hat = T.hat; g.hg = T.hat ? Tide.makeHat(T.hat) : null; if (g.hg) { g.hg.position.set(.7, .4, 0); g.hg.rotation.y = Math.PI / 2; g.hg.scale.setScalar(.95); g.neck.add(g.hg); } }
    CA.set(g.c0); CB.set(C.B); g.lb.color.copy(CA).lerp(CB, o.low || 0); g.lf.color.copy(CA).lerp(CB, o.lit || 0); g.lb.emissive.copy(CB).multiplyScalar((o.low || 0) * .35); g.lf.emissive.copy(CB).multiplyScalar((o.lit || 0) * .35);
    if (o.shade !== 0) this.shade(id, x, y, (kind === 'camel' ? 1.05 : .75) * s);
  };
  /* one simple thing for each of the other stories */
  function make(kind) {
    var g = grp(), a = /^(adult|coin1|mango|road|two)$/.test(kind) ? '#FFC23A' : '#FF7FA8', S = '#F2C9A0';
    if (kind === 'adult' || kind === 'student') { var z = kind === 'adult' ? 1 : .74; put(g, 'cone', a, 0, 0, 0, .52 * z, 1.75 * z, .46 * z); put(g, 'ball', S, 0, 1.75 * z, 0, .34 * z); [-1, 1].forEach(function (d) { put(g, 'ball', BLK, d * .11 * z, 1.8 * z, .3 * z, .045 * z); }); put(g, 'ball', kind === 'adult' ? WHT : '#5B2B3C', 0, 1.86 * z, -.06, .35 * z, .3 * z, .32 * z); if (kind === 'adult') put(g, 'disc', BLK, 0, 2.0 * z, -.05, .3, .06, .28); else put(g, 'box', '#7FD6FF', 0, .85 * z, -.4 * z, .5, .6, .3); }
    if (/^coin/.test(kind)) { var r = kind === 'coin1' ? .72 : .92, q = put(g, 'disc', a, 0, r, -.1, r, .2, r); q.rotation.x = Math.PI / 2; q = put(g, 'disc', '#FFF4D8', 0, r, 0, r * .74, .13, r * .74); q.rotation.x = Math.PI / 2; g.num = r; }
    if (kind === 'mango' || kind === 'guava') { put(g, 'disc', a, 0, .06, 0, .5, 1.15, .5); put(g, 'ball', a, 0, 1.2, 0, .5, .3, .5); put(g, 'disc', WHT, 0, 1.4, 0, .22, .42, .22); put(g, 'disc', '#2F7D6C', 0, 1.8, 0, .27, .18, .27); put(g, 'disc', WHT, 0, .4, 0, .515, .5, .515); put(g, 'ball', a, 0, .65, .5, .16, .18, .08); }
    if (kind === 'road' || kind === 'track') { put(g, 'box', kind === 'road' ? '#4A5160' : '#C48A4A', 0, .06, 0, 2.3, .12, 1.4); if (kind === 'road') [-.7, 0, .7].forEach(function (x) { put(g, 'box', WHT, x, .13, 0, .36, .02, .09); }); else [[-.8, .5], [.7, -.5], [.1, .6]].forEach(function (q) { put(g, 'ball', '#A8743A', q[0], .14, q[1], .16, .08, .13); }); put(g, 'box', a, 0, .62, 0, 1.5, .42, .8); put(g, 'box', a, -.12, 1, 0, .95, .42, .72); put(g, 'box', '#20304A', -.12, 1.02, 0, .8, .27, .74); [-1, 1].forEach(function (x) { [-1, 1].forEach(function (d) { var w = put(g, 'disc', BLK, x * .48, .36, d * .42 - .07, .23, .14, .23); w.rotation.x = Math.PI / 2; }); }); }
    if (kind === 'car') { a = '#F6F3EA'; put(g, 'box', a, 0, .5, 0, 1.5, .42, .8); put(g, 'box', a, -.12, .88, 0, .95, .42, .72); put(g, 'box', '#20304A', -.12, .9, 0, .8, .27, .74); [-1, 1].forEach(function (x) { [-1, 1].forEach(function (d) { var w = put(g, 'disc', BLK, x * .48, .24, d * .42 - .07, .23, .14, .23); w.rotation.x = Math.PI / 2; }); }); }
    if (kind === 'two' || kind === 'three') { put(g, 'ball', a, 0, .7, 0, .7); [0, 1].forEach(function (i) { var w = put(g, 'disc', BLK, 0, .7, 0, .712, .035, .712); if (i) w.rotation.z = Math.PI / 2; w.position.set(i ? .02 : 0, i ? .7 : .68, 0); }); }
    return g;
  }
  Q.thing = function (id, kind, x, y, s, t, h, o) {
    if (s <= .02) return; if (kind === 'camel' || kind === 'ostrich') { this.beast(id, kind, x, y, Object.assign({ s: s, t: t, hop: h }, o)); return; }
    var g = this.T._get('z:' + id + kind, function () { return make(kind); }); g.position.set(x, h || 0, -y); g.scale.setScalar(s); g.rotation.y = /coin|adult|student/.test(kind) ? -.1 : -.42; if (!(h > .3)) this.shade(id, x, y, .85 * s);
    if (g.num) this.T.label('nm' + id, kind.slice(4), x, y - .15 * s, (h || 0) + g.num * s, s > .5 ? 1 : 0, 'coin');
  };
  /* the striped cloth */
  var tex; function cloth() {
    if (!tex) { var c = document.createElement('canvas'), x = c.getContext('2d'), i; c.width = 512; c.height = 96; x.fillStyle = '#8A2F3A'; x.fillRect(0, 0, 512, 96); x.fillStyle = '#FFF1D6'; x.fillRect(0, 10, 512, 6); x.fillRect(0, 80, 512, 6); for (i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#FFF1D6' : '#1E1A24'; x.beginPath(); x.moveTo(i * 32, 48); x.lineTo(i * 32 + 16, 26); x.lineTo(i * 32 + 32, 48); x.lineTo(i * 32 + 16, 70); x.fill(); x.fillStyle = '#8A2F3A'; x.beginPath(); x.moveTo(i * 32 + 9, 48); x.lineTo(i * 32 + 16, 38); x.lineTo(i * 32 + 23, 48); x.lineTo(i * 32 + 16, 58); x.fill(); } tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace || ''; tex.anisotropy = 4; }
    var g = grp(), m = new THREE.Mesh(geo('box'), new THREE.MeshLambertMaterial({ map: tex })); g.m = m; g.add(m); g.p = [-1, 1].map(function () { return put(g, 'rod', '#6B4A2A', 0, 0, 0, .09, 2.75, .09); }); return g;
  }
  Q.hidden = function (p) {
    var T = this.T, n = p.n, v = p.v, op = p.op == null ? 1 : p.op, cl = p.cloth == null ? 1 : p.cloth, i, S = this, a = Math.ceil(n / 2), ex = Math.max(0, v - 2 * n), e0 = 2 * Math.ceil(Math.ceil(ex / 2) / 2), own = Herd.camels(n, Math.ceil(ex / 2)); op = ease((op - .25) / .75); if (op <= .02) return;
    e0 = 0; for (i = 0; i < a; i++) if (own[i]) e0 += 2; if (ex % 2 && n - a > 0 && e0 > ex) e0 = ex; var x1 = ex - e0; if (x1 < 0) x1 = 0;
    var pr = p.pair || 0, air = p.air || 0, jn = p.join || 0, sil = op * clamp((cl - .55) * 5);
    [[a, 0, e0], [n - a, a, x1]].forEach(function (q, r) {
      var k = q[0]; if (!k) return; var y = place(q[1], n)[1], w = place(0, n)[3], W = (k + (n > 6 ? 0 : .3)) * w, nl = 2 * k + q[2], j, ow = [], z = y - .5;
      var o = T._get('cloth' + r, cloth), top = mix(.12, 2.55, cl), bot = mix(0, 1.05, cl); var cv = op * ease((cl - .08) * 5); if (cv < .02) o.visible = false; else { o.position.set(7, 0, -(y - .12)); o.m.scale.set(W * op, Math.max(.05, (top - bot) * op), .1 * cv); o.m.position.y = (top + bot) / 2 * op; o.p.forEach(function (m, i) { m.position.x = (i ? 1 : -1) * (W / 2 + .05) * op; m.scale.y = 2.75 * cv; }); }
      for (j = 0; j < k; j++) if (own[q[1] + j]) ow.push(j);
      if (sil > .02) for (j = 0; j < k; j++) { var c = place(q[1] + j, n); T.ballAt('hd' + r + j, c[0], y - .05, 2.86, .33 * sil, C.A); T.seg('hn' + r + j, [c[0], y, 2.2], [c[0], y, 2.8], C.A, 1, 1, .13 * sil); }
      if (sil > .02) for (j = 0; j < nl; j++) {
        var even = 7 - W / 2 + W * (j + .5) / nl, gnd = j - (q[2] ? extraBefore(j, nl, q[2]) : 0), isX = q[2] && isExtra(j, nl, q[2]), h = 0, xx = even, col = C.B, f = 1;
        if (!isX) { var hd = place(q[1] + (gnd >> 1), n)[0]; xx = mix(even, hd + (gnd % 2 ? .27 : -.27), ease(pr)); }
        else { var e = extraBefore(j, nl, q[2]), g0 = Math.max(1, k - 1), sl = Math.floor(e * g0 / q[2] + 1e-9), cnt = 0, at0 = 0, ee; for (ee = 0; ee < q[2]; ee++) if (Math.floor(ee * g0 / q[2] + 1e-9) === sl) { if (ee < e) at0++; cnt++; } /* spread between the heads, so that nobody's head has a leg beside it */
          if (q[2] < g0) sl = Math.round((e + .5) * g0 / q[2] - .5); var ax = 7 + (sl - (g0 - 1) / 2) * w + (at0 - (cnt - 1) / 2) * Math.min(.62, 1.5 / cnt), who = ow[e >> 1]; h = 2.2 * ease(air); xx = mix(even, ax, ease(air)); if (who != null) xx = mix(xx, place(q[1] + who, n)[0] + (e % 2 ? .62 : -.62), ease(jn)); col = air > .3 ? '#A9F57C' : col; if (p.odd && r === 1 && e === q[2] - 1) { col = '#FF6B4A'; f = 1 + .25 * Math.sin((p.t || 0) * 5); } }
        var zz = isX && air > .02 ? y + .12 : y - .3, bn = isX ? ease(air * 2 - 1) : 0, sd = e % 2 ? 1 : -1; if (!isX) sd = 1;
        /* a lifted leg pokes out over the top of the cloth, bent at the knee, with the foot hanging down */
        T.seg('lg' + r + j, [xx, zz, h + .06], [xx, zz, h + 1.12], col, sil, 1, .1 * f); if (bn > .02) T.seg('lk' + r + j, [xx, zz, h + 1.12], [xx + .42 * bn * sd, zz - .1, h + 1.12 - .42 * bn], col, sil, 1, .1 * f);
        if (isX && air > .02) T.ballAt('ft' + r + j, xx + .05 + .4 * bn * sd, zz - .1, mix(h + .08, h + .7, bn), .17 * sil * f, col, .6); else T.ballAt('ft' + r + j, xx + .05, zz - .04, h + .08, .17 * sil * f, col, .5);
      }
    });
    if (p.tag > .01) T.label('airt', 'in the air', 7, Y1, 4.35, op * p.tag * sil, 'tag gr');
    if (cl < .98) this.herd({ n: n, c: ex / 2, op: op * clamp((1 - cl) * 2.6), up: p.up == null ? 1 : p.up, lit: p.lit == null ? 1 : p.lit, low: p.low, hop: p.hop, t: p.t });
  };
  /* spread the q extra legs evenly through a row of n */
  function extraBefore(j, n, q) { return Math.floor(j * q / n + 1e-9) - 0; }
  function isExtra(j, n, q) { return Math.floor((j + 1) * q / n + 1e-9) > Math.floor(j * q / n + 1e-9); }
  Tide.prototype.ballAt = function (id, x, y, h, r, col, flat) { if (r <= .01) return; var o = this._get('ba:' + id, function () { return new THREE.Mesh(geo('ball'), new THREE.MeshLambertMaterial({ color: col })); }); o.position.set(x, h, -y); o.scale.set(r, r * (flat || 1), r); o.material.color.set(col); };
  Q.herd = function (p) {
    var own = Herd.camels(p.n, p.c), op = p.op == null ? 1 : p.op, i, t = p.t || 0; if (op <= .02) return;
    for (i = 0; i < p.n; i++) { var q = place(i, p.n), cm = own[i], s = op * (p.s || 1) * Math.min(1, q[3] / 2.4), hp = p.hop ? Math.abs(Math.sin(t * 5 + i * .9)) * .55 * p.hop : 0; this.beast('h' + i, cm ? 'camel' : 'ostrich', q[0] - (cm ? .15 : 0), q[1], { s: s * (cm ? 1 : .98), up: cm ? p.up : 0, lit: p.lit, low: p.low, hop: hp, legs: cm ? p.cl : p.ol, t: t }); }
  };
  /* k ostriches, each with its own camels (per: how many, 2 if not given (many: how many of them are there yet, 0 to k) */
  Q.twice = function (p) {
    var op = p.op == null ? 1 : p.op, k = p.k, i, w = 13.6 / k, N = p.per || 2, s = Math.min(.95, w / (N * 2.35)), D = []; for (i = 0; i < N; i++) D.push((i - (N - 1) / 2) * w * .94 / N); if (op <= .02) return;
    for (i = 0; i < k; i++) { var g = op * s * ease((p.many == null ? k : p.many) - (k === 3 ? [1, 0, 2][i] : i)), x = 7 + (i - ((k === 3 || p.many == null ? k : Math.max(1, Math.min(k, p.many))) - 1) / 2) * w; if (g < .02) continue; this.beast('tw' + i, 'ostrich', x, 1.6, { s: g, t: p.t }); D.forEach(function (d, j) { this.beast('tc' + i + j, 'camel', x + d, 7.2, { s: g, t: p.t }); }, this); }
  };
  /* the gate: every animal that walks through moves both counters */
  Herd.gx = 7;
  Q.march = function (p) {
    var T = this.T, op = p.op == null ? 1 : p.op, gx = 7, y = 4, m = p.m || 0, i, sp = p.sp || 3.1, S = this, wood = '#7A4E2A', far = p.far || 6.6; if (op <= .02) return;
    var g = T._get('gate', function () { var g = grp(); put(g, 'rod', wood, 0, 0, 1.5, .13, 4.1, .13); put(g, 'rod', wood, 0, 0, -1.5, .13, 4.1, .13); put(g, 'box', wood, 0, 4.1, 0, .3, .26, 3.7); put(g, 'box', '#8A2F3A', 0, 3.75, 0, .08, .45, 2.9); return g; }); g.position.set(gx, 0, -y); g.scale.setScalar(op);
    for (i = 0; i < p.list.length; i++) { var k = p.list[i], x = gx + (m - i - .5) * sp, d = Math.abs(x - gx), s = op * ease((far - d) / 1.1) * (p.s || 1); if (s <= .02) continue; var mv = p.go ? Math.abs(Math.sin(m * 6.28 + i)) * .12 : 0; this.thing('m' + i, k, x, y, s, p.t, mv + (p.hop ? Math.abs(Math.sin((p.t || 0) * 5 + i)) * .5 * p.hop : 0), p.legs && p.legs[k] != null ? { legs: p.legs[k] } : null); }
    var h = 0, v = 0; for (i = 0; i < p.list.length; i++) if (m > i + .45) { h++; v += p.val[p.list[i]]; }
    T.label('gt', '<span class="ctr A"><b>' + (p.ask ? '?' : p.blue == null ? h : p.blue) + '</b><small>' + (p.ask ? '?' : p.one) + '</small></span><span class="ctr B"><b>' + (p.ask ? '?' : p.green == null ? v : p.green) + '</b><small>' + (p.ask ? '?' : p.many) + '</small></span>', gx, y, 5.35, op * (p.board == null ? 1 : p.board), 'gate'); return [h, v];
  };
  /* ticket buyers: each one stands on the price, in the places where the animals stood */
  Q.people = function (p) {
    var T = this.T, own = Herd.camels(p.n, p.c), op = p.op == null ? 1 : p.op, i, K = p.k || .075, cut = p.cut || 0; if (op <= .02) return;
    for (i = 0; i < p.n; i++) { var q = place(i, p.n), a = own[i], v = a ? p.big : p.small, h0 = p.small * K * op * (p.pay == null ? 1 : p.pay), h1 = h0 + (v - p.small) * K * op * (p.ext == null ? 1 : p.ext), w = 1.15, wh = p.who == null ? 1 : p.who, up = h1 + .06 * cut;
      if (wh < .98) { var z = op * .82 * (1 - wh); T.ballAt('pn' + i, q[0], q[1], up + 1.25 * z, .38 * z, C.A); T.ballAt('pm' + i, q[0], q[1], up + .5 * z, .42 * z, C.A, 1.3); }
      T.block('pa' + i, q[0], q[1], 0, h0, w, '#5FA94A', 1); if (h1 > h0 + .01) T.block('pb' + i, q[0], q[1], h0 + .06 * cut, h1 + .06 * cut, w, cut > .3 ? C.B : '#5FA94A', 1);
      this.thing('p' + i, a ? 'adult' : 'student', q[0], q[1], op * .82 * wh, p.t, h1 + .06 * cut + (p.hop ? Math.abs(Math.sin((p.t || 0) * 5 + i)) * .4 * p.hop : 0)); if (p.tag > .01) { T.label('pt' + i, a && (p.ext == null || p.ext > .5) ? p.big : p.small, q[0], q[1] - w / 2, h1 * .5, p.tag * (1 - cut) * (h1 > .3 ? 1 : 0), 'pay'); if (cut > .01) { T.label('pq' + i, p.small, q[0], q[1] - w / 2, h0 * .5, p.tag * cut, 'pay'); if (a && h1 - h0 > .5) T.label('pr' + i, '+' + (p.big - p.small), q[0], q[1] - w / 2, (h0 + h1) / 2, p.tag * cut, 'pay'); } } }
  };
  /* the herd in two rows, so that every leg can be counted */
  Q.rows = function (p) {
    var T = this.T, op = p.op == null ? 1 : p.op, S = this; if (op <= .02) return;
    [['camel', p.c, 7.9, 2.95, 4], ['ostrich', p.b, 1.7, 2.12, 2]].forEach(function (r, j) {
      var i, X = function (i) { return 7 + (i - (r[1] - 1) / 2) * r[3]; }, a = X(0) - 1, b = X(r[1] - 1) + 1, y = j ? r[2] - 1.75 : r[2], h = j ? .05 : 3.35, br = (p.br == null ? 0 : p.br.length ? p.br[j] : p.br) * op, d = j ? .4 : -.3;
      for (i = 0; i < r[1]; i++) { S.beast('rw' + j + i, r[0], X(i), r[2], { s: op * .95, low: p.lit == null ? 1 : p.lit, lit: p.lit == null ? 1 : p.lit, t: p.t }); T.label('rt' + j + i, String(r[4]), X(i) + (j ? -.1 : -.15), r[2] - (j ? .85 : .8), j ? 0 : .02, op * (p.tag || 0), 'lgn'); }
      if (br > .02) { var c = j ? '#FF7FA8' : '#FFC94D'; T.seg('rb' + j, [a, y, h], [mix(a, b, br), y, h], c, 1, br, .06); T.seg('rc' + j, [a, y, h], [a, j ? y + d : y, j ? h : h + d], c, 1, br, .06); T.seg('rd' + j, [b, y, h], [b, j ? y + d : y, j ? h : h + d], c, 1, br, .06);
        T.label('rl' + j, (j ? '<span class="B">2</span><span class="y">b</span>' : '<span class="B">4</span><span class="x">c</span>') + (p.sum > .5 ? ' = <span class="B">' + r[1] * r[4] + '</span>' : ''), 7, j ? y - .75 : y, j ? h : h + .75, br, 'brl'); }
    });
  };
  /* one trip: an hour on the highway is a long piece of road, an hour on the sand is a short one */
  Q.trip = function (p) {
    var T = this.T, op = p.op == null ? 1 : p.op, km = p.h * p.p + p.t * p.q, u = 12.2 / km, x = .9, i, n = p.h + p.t, m = Math.max(0, Math.min(n, p.m || 0)), cx = x, done = Math.floor(m + .02), d = 0; if (op <= .02) return;
    for (i = 0; i < n; i++) { var hi = i < p.h, L = (hi ? p.p : p.q) * u, on = i < done; T.strip('tr' + i, x + .05, x + L - .05, 0, .14, 4.2, 1.9, hi ? '#4A5160' : '#B98246', op); T.strip('ts' + i, x + .05, x + L - .05, .14, .2, 3.1, .34, hi ? '#FFC94D' : '#FF7FA8', op * (on ? 1 : .3)); T.label('tl' + i, '1 h', x + L / 2, 2.55, 0, op * (on ? 1 : .45), 'lgn' + (hi ? ' x' : ' y')); if (on) T.label('tk' + i, '+' + (hi ? p.p : p.q), x + L / 2, 6, (hi || (i - p.h) % 2 === 0) ? 0 : .75, op, 'lgn'); if (i < Math.floor(m)) cx += L; else if (i === Math.floor(m)) cx += L * (m - i); x += L; if (on) d += hi ? p.p : p.q; }
    this.thing('trc', 'car', cx, 4.2, op * .95, p.time, .14); var g = T._get('z:trccar', function () { return make('car'); }); g.rotation.y = 0;
    T.label('gt', '<span class="ctr A"><b>' + done + '</b><small>hours</small></span><span class="ctr B"><b>' + d + '</b><small>km</small></span>', 7, 4.2, 4.3, op * (p.board == null ? 1 : p.board), 'gate');
  };
  /* a walking order: first one of each, then well mixed */
  Herd.line = function (k, c, q, o) { var L = [], a = 0, b = 0, n = c + o; while (L.length < n) { if (a < c && (a === 0 || a / c <= b / o || b >= o)) { L.push(k); a++; } else { L.push(q); b++; } } return L; };
  window.Herd = Herd;
})();
