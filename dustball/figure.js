/* Dustball: a character as a moving picture for the 3D park. The cast and the way they are drawn and lit come from Integer
   Fighters (fighters/cast, fighters/skeleton.js, fighters/paint.js); the baseball poses, the running, and the gear a
   player wears are here. A figure draws itself facing right into its own canvas; the park mirrors it when it must. */
(function (root) {
  'use strict';
  var SK = root.SFA_SKELETON, PT = root.SFA_PAINT, SC = SK.SC, OFF = 230, OGY = 212;
  function po(lean, head, aF, aB, lF, lB, air, sx) { return { lean: lean, head: head, aF: aF, aB: aB, lF: lF, lB: lB, air: air || 0, rot: 0, sx: sx || 0 }; }
  var P = {
    ready: po(14, -8, [34, 52], [10, 60], [34, -50], [-22, -42]), ready2: po(18, -10, [38, 56], [14, 64], [40, -60], [-26, -50]),
    bat: po(10, -4, [26, 124], [-14, 146], [26, -36], [-24, -26]), bat2: po(13, -6, [30, 120], [-10, 142], [30, -44], [-26, -32]),
    load: po(2, 2, [6, 132], [-44, 140], [40, -70], [-26, -30], 0, -5),
    swing: po(18, -14, [84, 8], [72, 14], [38, -18], [-38, -22], 0, 6), follow: po(4, -6, [150, 42], [128, 56], [32, -14], [-34, -34], 0, 5),
    // the same two for a low ball (down on the knees) and a high one (up on the toes)
    swingLo: po(44, -34, [22, 14], [12, 20], [74, -92], [-48, -62], 0, 8), followLo: po(26, -22, [112, 40], [92, 54], [66, -80], [-50, -58], 0, 7),
    swingHi: po(-4, 4, [128, 6], [118, 12], [22, -8], [-24, -6], 5, 4), followHi: po(-12, 8, [176, 34], [158, 48], [20, -8], [-26, -14], 6, 3),
    spin1: po(30, 10, [170, 60], [150, 70], [60, -70], [-60, -20], 0, 8), spin2: po(-26, 20, [-120, 20], [120, -10], [20, -60], [-46, -10], 5, -4), spin3: po(22, 26, [60, 40], [-70, 30], [44, -60], [-20, -50], 0, 3),
    set: po(0, 0, [30, 110], [22, 118], [8, -8], [-8, -6]), kick: po(-14, 8, [58, 60], [-64, -50], [84, -92], [-6, -4], 0, -4),
    hurl: po(-4, 0, [80, 10], [-150, -46], [52, -26], [-30, -20], 0, 4), release: po(34, -18, [-30, 70], [112, 6], [52, -40], [-54, -26], 0, 12),
    after: po(46, -26, [-50, 40], [26, 30], [50, -46], [-60, -40], 0, 14),
    run1: po(20, -10, [-52, 78], [58, 84], [58, -56], [-46, -34], 4), run2: po(20, -10, [2, 80], [6, 84], [8, -84], [2, -16], 1),
    run3: po(20, -10, [58, 84], [-52, 78], [-46, -34], [58, -56], 4), run4: po(20, -10, [6, 84], [2, 80], [2, -16], [8, -84], 1),
    reach: po(-6, -14, [160, 8], [140, 14], [24, -20], [-24, -12], 6), stab: po(44, -20, [66, 4], [54, 10], [62, -70], [-50, -30]), dive: po(74, -52, [104, 0], [94, 6], [-70, -8], [-84, -10], 10),
    slide: po(-52, 30, [30, 40], [-60, 20], [84, 2], [58, -70]), cheer: po(-2, 4, [158, 8], [-158, -8], [16, -20], [-16, -10], 12), cheer2: po(2, -2, [128, 30], [-128, -30], [30, -50], [-26, -40]),
    sad: po(16, 26, [10, 14], [-4, 14], [10, -12], [-10, -8]), sad2: po(18, 30, [12, 16], [-2, 16], [10, -12], [-10, -8])
  };
  // [pose, ms, ease]; loop: plays again; hold: stays on the last pose
  var ANIMS = {
    ready: { loop: 1, k: [['ready', 420, 'io'], ['ready2', 420, 'io']] }, bat: { loop: 1, k: [['bat', 330, 'io'], ['bat2', 330, 'io']] },
    load: { hold: 1, k: [['load', 160]] }, swing: { hold: 1, k: [['swing', 70, 'out'], ['swing', 60], ['follow', 190, 'out'], ['follow', 500]] },
    whiff: { hold: 1, k: [['spin1', 130], ['spin2', 190, 'io'], ['spin1', 190, 'io'], ['spin3', 200, 'io'], ['sad', 260, 'io']] },
    set: { loop: 1, k: [['set', 600, 'io'], ['ready', 600, 'io']] }, pitch: { hold: 1, k: [['set', 180], ['kick', 380, 'io'], ['hurl', 190, 'io'], ['release', 110, 'in'], ['after', 260], ['ready', 420, 'io']] },
    run: { loop: 1, k: [['run1', 85, 'lin'], ['run2', 85, 'lin'], ['run3', 85, 'lin'], ['run4', 85, 'lin']] },
    'throw': { hold: 1, k: [['hurl', 200, 'io'], ['release', 100, 'in'], ['after', 200], ['ready', 300, 'io']] },
    reach: { hold: 1, k: [['reach', 130]] }, stab: { hold: 1, k: [['stab', 120]] }, dive: { hold: 1, k: [['dive', 160]] }, slide: { hold: 1, k: [['slide', 150]] },
    cheer: { loop: 1, k: [['cheer', 190], ['cheer2', 190, 'in']] }, sad: { loop: 1, k: [['sad', 700, 'io'], ['sad2', 700, 'io']] }
  };
  var RELEASE_MS = 180 + 380 + 190 + 60;       // from the start of 'pitch' to the ball leaving the hand
  var METAL = [null, '#d58a4c', '#d5deec', '#ffd23f'], GLOW = '#4dfff0';

  /* R: canvas pixels to a unit (a figure is about 95 units tall). It draws two canvases: canvas, the colours, and ncanvas, which
     way each point faces, at half the size. smooth.js lights them. */
  function Figure(def, gear, mirror, R) {
    var k; this.d = def; this.gear = gear || {}; this.R = R || 3; this.canvas = PT.mkc(OFF * this.R, OFF * this.R); this.o = this.canvas.getContext('2d');
    this.ncanvas = PT.mkc(OFF * this.R / 2, OFF * this.R / 2); this.n = this.ncanvas.getContext('2d');
    this.w = {}; for (k in def.w) this.w[k] = def.w[k] * SC; this.L = {}; for (k in def.len) this.L[k] = def.len[k] * SC; this.col = {}; for (k in def.col) this.col[k] = def.col[k];
    if (mirror) { this.col.top = def.col.acc; this.col.acc = def.col.top; this.col.topD = PT.darken(def.col.acc, 0.55); }
    this.kit = PT.kit(this.o, this.n, def, this.w, this.L, this.col); this.old = null; this.mood = 'fight'; this.t = Math.random() * 1000; this.play('ready'); this.cur = P.ready; this.from = P.ready; this.mitt = false; this.hands = { x: 0, y: 0 };
  }
  Figure.prototype.play = function (name) { if (this.name === name && ANIMS[name].loop) return; this.name = name; this.a = ANIMS[name]; this.i = 0; this.kt = 0; this.from = this.cur || P.ready; };
  // a swing's poses bend to its height: level -1 (low) to 1 (high)
  Figure.prototype.pose = function (n) { var l = this.level || 0; return (n === 'swing' || n === 'follow') && l ? SK.mix(P[n], P[n + (l < 0 ? 'Lo' : 'Hi')], Math.min(1, Math.abs(l))) : P[n]; };
  Figure.prototype.step = function (ms) {
    this.t += ms; this.kt += ms; var key = this.a.k[this.i];
    while (this.kt >= key[1]) {
      if (this.i === this.a.k.length - 1 && !this.a.loop) { this.kt = key[1]; break; }
      this.kt -= key[1]; this.from = this.pose(key[0]); this.i = (this.i + 1) % this.a.k.length; key = this.a.k[this.i];
    }
    this.cur = SK.mix(this.from, this.pose(key[0]), SK.ease(key[2] || 'out', Math.min(1, this.kt / key[1])));
  };
  Figure.prototype.draw = function () {
    var R = this.R, h2 = R / 2, o = this.o, n = this.n, q = SK.fk(this.cur, this.d), hy = OGY + q.gy, ox = OFF / 2, g = this.gear, w = this.w;
    o.setTransform(1, 0, 0, 1, 0, 0); n.setTransform(1, 0, 0, 1, 0, 0);
    o.clearRect(0, 0, OFF * R, OFF * R); n.clearRect(0, 0, OFF * R, OFF * R);
    o.setTransform(R, 0, 0, R, ox * R, hy * R); n.setTransform(h2, 0, 0, h2, ox * h2, hy * h2);
    var k = this.kit.begin(q, { t: this.t, calm: false, mood: this.mood, q: 2, R: R, cur: this.cur, low: q.low, move: null, key: 0, u: 0, pose: 'st1', tool: null });
    try { this.d.art.draw(k); } catch (e) { if (!this.bad && root.console) console.error('Dustball figure ' + this.d.key, e); this.bad = true; }
    // the gear, on top of the character's own clothes: bronze, silver, then gold that glows
    if (g.arm) { k.over(function () { k.tube(q.sh, q.eF, w.ua + 4, w.ua + 3, METAL[g.arm], { g: 190 }); k.ball(q.sh, w.ua * 0.6 + 3, METAL[g.arm], { g: 200 }); }); if (g.arm > 2) k.glow(q.sh, 2.6, GLOW); }
    if (g.bat) { k.over(function () { k.tube(q.eF, k.mid(q.eF, q.hF, 0.8), w.fa + 4, w.fa + 3, METAL[g.bat], { g: 180 }); }); if (g.bat > 2) k.neon(q.eF, k.mid(q.eF, q.hF, 0.7), 1.6, '#ff5d8f'); }
    if (g.boots) [['fB', 'tB'], ['fF', 'tF']].forEach(function (f) { k.boot(q[f[0]], q[f[1]], w.sh * 1.5 + 2, METAL[g.boots]); if (g.boots > 2) k.glow(q[f[0]], 2.4, GLOW); });
    if (this.mitt) { var m = q.hB; k.over(function () { k.egg(m, 8 + (g.glove || 0), 9 + (g.glove || 0), 0, g.glove ? METAL[g.glove] : '#9a5528', { g: g.glove ? 190 : 40 }); k.line(k.at(m, -3, -6), k.at(m, -3, 2), 1.2, '#4a2310'); k.line(k.at(m, 2, -7), k.at(m, 2, 1), 1.2, '#4a2310'); }); }
    this.hands = { x: (q.hF.x + q.hB.x) / 2, y: OGY - (hy + (q.hF.y + q.hB.y) / 2) }; this.old = null;
    var b = k.end(); if (!b) return;
    var x0 = Math.max(0, Math.floor(ox + b.x0) - 2), x1 = Math.min(OFF, Math.ceil(ox + b.x1) + 2), y0 = Math.max(0, Math.floor(hy + b.y0) - 2), y1 = Math.min(OFF, Math.ceil(hy + b.y1) + 2);
    if (x1 <= x0 || y1 <= y0) return;
    this.old = [x0, y0, x1 - x0, y1 - y0]; // the part of the canvas in use
  };
  // a still picture for the menus (data URL)
  var PICS = {};
  function picture(def, gear, anim, mitt) {
    var id = def.key + JSON.stringify(gear || {}) + anim + !!mitt; if (PICS[id]) return PICS[id];
    var R = 4, f = new Figure(def, gear, false, R); f.mitt = !!mitt; f.mood = anim === 'cheer' ? 'win' : 'fight'; f.play(anim || 'ready'); f.step(1); f.step(80); f.cur = P[ANIMS[anim || 'ready'].k[0][0]]; f.draw();
    var b = f.old, s = Math.max(b[2], b[3]) + 6, c = PT.mkc(s * R, s * R); f.o.setTransform(1, 0, 0, 1, 0, 0); root.DB_SMOOTH.light(f.o, f.n, R, b[0] * R, b[1] * R, b[2] * R, b[3] * R, 1, 0, 0, null, R / 2); c.getContext('2d').drawImage(f.canvas, -(b[0] - (s - b[2]) / 2) * R, -(b[1] - (s - b[3]) + 3) * R);
    return (PICS[id] = c.toDataURL());
  }
  root.DB_FIGURE = { Figure: Figure, picture: picture, OFF: OFF, OGY: OGY, RELEASE_MS: RELEASE_MS, POSES: P, ANIMS: ANIMS };
})(window);
