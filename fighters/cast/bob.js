/* Integer Fighters: Bob Loop. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "bob",
    cpu: true,
    boss: true,
    name: "Bob Loop",
    title: "the Practice Clock",
    special: "TICK THEN TOCK",
    dance: ["left", "up", "right", "up"],
    len: { th: 15, sh: 15, tor: 24, neck: 3, head: 9, ua: 12, fa: 12, foot: 6 },
    w: { th: 10, sh: 9, ua: 7, fa: 7, tor: 18, glove: 4.5 },
    col: { out: "#140c1c", skin: "#c2d4db", skinD: "#687993", top: "#95de3d", topD: "#497622", leg: "#30364b", legD: "#140c1c", shoe: "#f77255", glove: "#e8fcff", hair: "#140c1c", acc: "#ff6748" },
    features: { hair: { style: "none" }, headwear: { style: "aerial" }, trail: { style: "none" }, torso: { style: "bib" } },
    po: {
      st1: { lean: 0, head: 0, aF: [62, 40], aB: [-30, 60], lF: [6, -8], lB: [-6, 4], air: 0, rot: 0, sx: 0 },
      st2: { lean: 5, head: -3, aF: [70, 30], aB: [-22, 50], lF: [10, -18], lB: [-4, -8], air: 0, rot: 0, sx: 1 },
      dash: { lean: 26, head: -10, aF: [-60, 10], aB: [-80, 10], lF: [6, -8], lB: [-6, 4], air: 0, rot: 0, sx: 0 },
      hop: { lean: -10, head: 4, aF: [80, 20], aB: [40, 20], lF: [6, -8], lB: [-6, 4], air: 8, rot: 0, sx: 0 },
      hit: { lean: -26, head: -14, aF: [120, 20], aB: [-120, 20], lF: [6, -8], lB: [-6, 4], air: 3, rot: 0, sx: -7 },
      block: { lean: -4, head: 0, aF: [120, 40], aB: [110, 60], lF: [22, -46], lB: [12, -36], air: 0, rot: 0, sx: 0 },
      cheer: { lean: 0, head: 0, aF: [180, 0], aB: [180, 0], lF: [6, -8], lB: [-6, 4], air: 14, rot: 0, sx: 0 },
      cheer2: { lean: 0, head: 0, aF: [90, 0], aB: [-90, 0], lF: [16, -30], lB: [6, -20], air: 0, rot: 0, sx: 0 },
      hide: { lean: 20, head: 10, aF: [46, 120], aB: [52, 120], lF: [30, -64], lB: [20, -50], air: 0, rot: 0, sx: 0 },
      kdFly: { lean: -20, head: 0, aF: [150, 10], aB: [-150, 10], lF: [6, -8], lB: [-6, 4], air: 24, rot: -50, sx: 0 },
      kdLie: { lean: 0, head: 0, aF: [100, 0], aB: [-100, 0], lF: [6, -8], lB: [-6, 4], air: 0, rot: -84, sx: 0 },
      kdBounce: { lean: 0, head: 0, aF: [130, 0], aB: [-130, 0], lF: [6, -8], lB: [-6, 4], air: 7, rot: -70, sx: 0 },
      crouch: { lean: 10, head: 0, aF: [50, 60], aB: [10, 60], lF: [34, -70], lB: [24, -56], air: 0, rot: 0, sx: 0 },
      bobWind: { lean: -10, head: 0, aF: [-20, 20], aB: [-60, 20], lF: [14, -26], lB: [4, -16], air: 0, rot: 0, sx: -3 },
      bobPoke: { lean: 10, head: 0, aF: [90, 0], aB: [-90, 0], lF: [6, -8], lB: [-6, 4], air: 0, rot: 0, sx: 3 },
      bobNoon: { lean: -6, head: 0, aF: [180, 0], aB: [180, 0], lF: [6, -8], lB: [-6, 4], air: 10, rot: 0, sx: 0 },
      bobChop: { lean: 24, head: 0, aF: [82, 0], aB: [70, 0], lF: [18, -34], lB: [8, -24], air: 0, rot: 0, sx: 6 },
      bobCoil: { lean: 4, head: 0, aF: [30, 90], aB: [10, 90], lF: [40, -84], lB: [30, -70], air: 0, rot: 0, sx: 0 },
      bobUp: { lean: -4, head: 0, aF: [90, 0], aB: [-90, 0], lF: [6, -8], lB: [-6, 4], air: 44, rot: 60, sx: 0 },
      bobWhirl: { lean: 0, head: 0, aF: [90, 0], aB: [-90, 0], lF: [6, -8], lB: [-6, 4], air: 48, rot: 300, sx: 4 },
      bobSpun: { lean: 10, head: 0, aF: [90, 0], aB: [-90, 0], lF: [6, -8], lB: [-6, 4], air: 40, rot: 360, sx: 8 },
      bobHome: { lean: 0, head: 0, aF: [62, 40], aB: [-30, 60], lF: [6, -8], lB: [-6, 4], air: 0, rot: 360, sx: 0 },
      bobRise: { lean: 0, head: 0, aF: [120, 0], aB: [-60, 0], lF: [6, -8], lB: [-6, 4], air: 38, rot: 0, sx: 4 },
      bobBong: { lean: 26, head: 0, aF: [170, 0], aB: [-10, 0], lF: [6, -8], lB: [-6, 4], air: 48, rot: 0, sx: 12 },
      tick: { lean: 0, head: 0, aF: [90, 0], aB: [180, 0], lF: [6, -8], lB: [-6, 4], air: 0, rot: 0, sx: 0 },
      tock: { lean: 0, head: 0, aF: [180, 0], aB: [180, 0], lF: [6, -8], lB: [-6, 4], air: 46, rot: 0, sx: 0 },
      stamp: { lean: 30, head: 0, aF: [96, 0], aB: [84, 0], lF: [20, -40], lB: [10, -30], air: 0, rot: 0, sx: 8 },
      bobSlipA: { lean: -18, head: 10, aF: [140, 40], aB: [-140, 40], lF: [6, -8], lB: [-6, 4], air: 0, rot: 0, sx: -4 },
      bobSlipB: { lean: 18, head: -10, aF: [-40, 40], aB: [40, 40], lF: [6, -8], lB: [-6, 4], air: 0, rot: 0, sx: 4 }
    },
    moves: {
      light: [ // the long hand pokes out
        { p: "bobWind", t: 190, e: "io" },
        { p: "bobPoke", t: 70, tool: "long", hit: "hF" },
        { p: "bobPoke", t: 80 },
        { p: "st1", t: 60, e: "io" }
      ],
      medium: [ // both hands to noon, then a chop
        { p: "bobNoon", t: 240, e: "io" },
        { p: "bobChop", t: 70, e: "in", tool: "both", hit: "hF", fx: "chime" },
        { p: "bobChop", t: 100 },
        { p: "st1", t: 90, e: "io" }
      ],
      heavy: [ // springs up and whirls like a clock running fast
        { p: "bobCoil", t: 120, e: "io" },
        { p: "bobUp", t: 110, e: "out" },
        { p: "bobWhirl", t: 150, e: "lin" },
        { p: "bobSpun", t: 60, e: "lin", tool: "long", hit: "hF", push: 12, fx: "chime" },
        { p: "bobHome", t: 160, e: "in" }
      ],
      launcher: [ // the spring leg shoots up and the short hand scoops
        { p: "bobCoil", t: 200, e: "io" },
        { p: "bobRise", t: 110, e: "out" },
        { p: "bobBong", t: 60, tool: "short", hit: "hF", knock: true, fx: "chime" },
        { p: "bobBong", t: 80 },
        { p: "bobRise", t: 90, e: "io" },
        { p: "crouch", t: 90, e: "in" },
        { p: "st1", t: 70, e: "io" }
      ],
      blocked: [
        { p: "bobWind", t: 250, e: "io" },
        { p: "bobPoke", t: 70, tool: "long", hit: "hF", fx: "sprung" },
        { p: "bobWind", t: 100 },
        { p: "st1", t: 80, e: "io" }
      ],
      chain: [ // tick, tock, tick, BONG
        { p: "bobWind", t: 120, e: "io" },
        { p: "bobPoke", t: 60, tool: "long", hit: "hF" },
        { p: "bobWind", t: 100 },
        { p: "bobChop", t: 60, tool: "short", hit: "hF" },
        { p: "bobNoon", t: 130, e: "io" },
        { p: "bobPoke", t: 60, tool: "both", hit: "hF" },
        { p: "bobCoil", t: 120, e: "io" },
        { p: "bobRise", t: 90, e: "out" },
        { p: "bobBong", t: 60, tool: "long", hit: "hF", knock: true, fx: "chime" },
        { p: "bobBong", t: 80 },
        { p: "bobRise", t: 80 },
        { p: "st1", t: 140, e: "in" }
      ],
      special: [ // tick, tock, and the hour strikes
        { p: "tick", t: 190, e: "out" },
        { p: "bobCoil", t: 150, e: "io" },
        { p: "tock", t: 340, e: "out", fx: "chime" },
        { p: "stamp", t: 110, e: "in", tool: "both", hit: "hF", knock: true, push: 16, fx: "midnight" },
        { p: "stamp", t: 300 },
        { p: "st1", t: 210, e: "io" }
      ],
      stumble: [ // winds down, wobbles on the wheel, winds up again
        { p: "bobSlipA", t: 260, e: "io" },
        { p: "bobSlipB", t: 280, e: "io" },
        { p: "bobSlipA", t: 260, e: "io" },
        { p: "crouch", t: 220, e: "io" },
        { p: "st1", t: 180, e: "io" }
      ],
      hit: [{ p: "hit", t: 70 }, { p: "bobSlipB", t: 170, e: "io" }, { p: "st1", t: 130, e: "io" }],
      knockdown: [
        { p: "kdFly", t: 170, dx: -12, e: "out" },
        { p: "kdLie", t: 150, dx: -10, e: "in", fx: "dust" },
        { p: "kdBounce", t: 90, dx: -5 },
        { p: "kdLie", t: 260 },
        { p: "crouch", t: 220, e: "io" },
        { p: "st1", t: 130, e: "io" }
      ],
      block: [{ p: "block", t: 120 }, { p: "block", t: 560 }, { p: "st1", t: 140, e: "io" }],
      taunt: [{ p: "tick", t: 170 }, { p: "bobNoon", t: 170 }, { p: "tick", t: 170 }, { p: "st1", t: 180, e: "io" }],
      victory: [{ p: "cheer", t: 300, e: "out" }, { p: "cheer2", t: 300, e: "in" }]
    },
    // his hands reach a long way, so he stands well back (units from the opponent; the hits land wherever they stand)
    stand: { light: 82, medium: 74, heavy: 70, launcher: 56, blocked: 82, chain: 74, special: 84 },
    reach: {
      light: 48,
      medium: 48,
      heavy: 48,
      launcher: 48,
      blocked: 48,
      chain: 48,
      special: 62,
      stumble: 55
    },
    effects: {
      special: ["ring", "dust"]
    },
    lines: {
      intro: ["Bob starts the clock.", "Practice time with Bob!"],
      medium: ["Bob marks the beat.", "A tidy tick from Bob."],
      heavy: ["Bob swings a boot.", "A loud tock from Bob!"],
      launcher: ["Bob rings the bell.", "Up goes the minute hand!"],
      chain: ["Bob counts four beats.", "Four ticks on time!"],
      special: ["Bob counts down!", "Both boots on the tock!"],
      stumble: ["The clock resets.", "Plenty of time.", "A new beat begins."],
      blocked: ["The guard stops the clock.", "A pause for Bob."],
      victory: ["Time for another!", "Back to zero!"],
      taunt: ["Tick along?", "Set your watch?", "Same time tomorrow?"]
    }
  };
  /* ---------- the drawing: a big clock on a spring leg and one wheel; its two hands are its arms ---------- */
  var R = 25;
  // a telescopic arm: tubes that slide out of each other, with a pointer at the end
  function hand(k, from, to, w, col, tip) {
    var v = k.dir(from, to), l = Math.hypot(to.x - from.x, to.y - from.y), n = 3, i;
    for (i = 0; i < n; i++) k.tube(k.along(from, v, l * i / n), k.along(from, v, l * (i + 1) / n - 2), w - i * 1.3, w - i * 1.3, i % 2 ? k.C.skin : col, { g: 120 });
    k.slab([k.along(to, v, 6), k.along(to, v, -4, tip), k.along(to, v, -2), k.along(to, v, -4, -tip)], k.C.shoe, 0, -0.3, { g: 80 });
    k.ball(from, w * 0.75, k.C.skinD, { g: 120 });
  }
  function draw(k) {
    var C = k.C, P = k.P, T = k.tool, c = k.B(0, 0.8), base = k.low - 9 + Math.max(0, k.cur.air), lying = Math.abs(P.ang || 0) > 40 && k.mood === 'ko' || k.pose === 'kdLie' || k.pose === 'kdBounce' || k.pose === 'kdFly';
    if (lying) c = { x: c.x, y: Math.min(c.y + 30, k.low - R + 6) };
    // the wheel stays on the sand while the spring leg stretches (unless he is knocked over)
    var wheel = lying ? k.at(c, 52, 14) : { x: P.hip.x * 0.4 + (k.pose === 'dash' ? -6 : 0), y: base }, foot = lying ? wheel : { x: wheel.x, y: wheel.y - 4 };
    var root = k.along(c, k.dir(c, foot), R - 3), v = k.dir(root, foot), l = Math.hypot(foot.x - root.x, foot.y - root.y), i, n = 5;
    // the far arm
    var sB = k.along(k.along(c, k.trunk.up, -9), k.trunk.fr, -6), hB = T && (T.kind === 'short' || T.kind === 'both') ? k.mid(P.hB, { x: T.x, y: T.y + 5 }, T.u) : P.hB;
    hand(k, sB, hB, 6.5, k.dark(C.leg, 0.9), 5);
    // the wheel, then the spring coiled from the body down to it
    k.ball(wheel, 9, C.leg, { g: 40 }); k.ball(wheel, 6, C.top, { g: 60 }); k.ball(wheel, 2.4, C.skin, { g: 150 });
    var turn = k.t / 260 + (k.pose === 'dash' ? k.t / 60 : 0);
    for (i = 0; i < 3; i++) { var a = turn + i * 2.094; k.line(wheel, k.at(wheel, Math.cos(a) * 5.4, Math.sin(a) * 5.4), 1.2, k.dark(C.top, 0.5)); }
    k.tube(root, foot, 3.4, 3.4, C.skinD, { g: 120 });
    for (i = 0; i <= n; i++) { var q = k.along(root, v, l * (i + 0.3) / (n + 0.8)); k.tube(k.along(q, v, -0.8, 5.5), k.along(q, v, 0.8, -5.5), 2.8, 2.8, C.skin, { g: 150 }); }
    // two bells and a striker on top, like an alarm clock
    var top = k.trunk.up, side = k.trunk.fr, ring = k.move === 'special' || k.mood === 'win' ? Math.sin(k.t / 22) * 2.5 : 0;
    [-1, 1].forEach(function (s) {
      var b = k.at(k.along(c, top, R + 2), side.x * s * 14, side.y * s * 14);
      k.tube(k.along(b, top, -5), b, 2.4, 2.4, C.skinD); k.egg(b, 8, 6, k.trunk.deg + s * 28, C.glove, { g: 200 });
    });
    k.tube(k.along(c, top, R), k.at(k.along(c, top, R + 10), side.x * ring, side.y * ring), 2, 2, C.skinD); k.ball(k.at(k.along(c, top, R + 11), side.x * ring, side.y * ring), 2.8, C.acc, { g: 160 });
    // the case, its rim and the dial, turned a little towards the opponent
    k.over(function () { k.ball(c, R, C.top, { g: 120 }); });
    var dial = k.along(c, side, 2.5);
    k.egg(dial, R - 4.5, R - 3.5, k.trunk.deg, C.skinD, { g: 60 }); k.egg(dial, R - 6, R - 5, k.trunk.deg, k.mix(C.glove, '#ffffff', 0.2), { g: 30 });
    for (i = 0; i < 12; i++) { var h = k.rad(i * 30 + k.trunk.deg); k.line(k.at(dial, Math.cos(h) * 17, Math.sin(h) * 18), k.at(dial, Math.cos(h) * (i % 3 ? 15.5 : 13.5), Math.sin(h) * (i % 3 ? 16.5 : 14.5)), i % 3 ? 0.8 : 1.6, C.leg); }
    // the face on the dial: two round eyes and a mouth
    var e1 = k.at(k.along(dial, side, 7), top.x * 6, top.y * 6), e2 = k.at(k.along(dial, side, -4), top.x * 6, top.y * 6), m = k.at(k.along(dial, side, 3), -top.x * 3, -top.y * 3);
    [e1, e2].forEach(function (e, j) {
      if (k.mood === 'ko') { k.line(k.at(e, -2.4, -2.4), k.at(e, 2.4, 2.4), 1.6, C.out); k.line(k.at(e, -2.4, 2.4), k.at(e, 2.4, -2.4), 1.6, C.out); return; }
      if (k.mood === 'win') { k.line(k.at(e, -2.6, 1), k.at(e, 0, -1.8), 1.6, C.out); k.line(k.at(e, 0, -1.8), k.at(e, 2.6, 1), 1.6, C.out); return; }
      k.glow(e, k.mood === 'hurt' ? 1.8 : 3.2, C.out); k.glow(k.at(e, 0.9, -0.9), 0.9, '#ffffff');
      if (k.mood === 'fight') k.line(k.at(e, j ? -3 : -3, j ? -5 : -3), k.at(e, 3, j ? -3.4 : -5), 1.6, C.out);
    });
    if (k.mood === 'hurt' || k.mood === 'ko') { k.glow(m, 2.8, C.out); k.glow(k.at(m, 0, 0.8), 1.4, '#ff7a8a'); }
    else { k.line(k.along(m, side, -4), k.along(m, side, 4), 1.8, C.out); if (k.mood === 'win') k.line(k.along(m, side, -3), k.at(k.along(m, side, 3), -top.x * 2, -top.y * 2), 2, C.out); }
    // the near arm: the long hand
    var sF = k.along(k.along(c, top, -12), side, 4), hF = T && (T.kind === 'long' || T.kind === 'both') ? k.mid(P.hF, T, T.u) : P.hF;
    k.over(function () { hand(k, sF, hF, 7.5, C.acc, 6); });
  }
  F.art = {
    draw: draw,
    fx: {
      // sound rings from the bells
      chime: function (S, f) {
        var h = f.pts.head; S.own(420, function (D, g) { for (var i = 0; i < 2; i++) { var r = 8 + (g * 1.2 + i * 0.25) * 34; D.cx.strokeStyle = i ? '#ffffff' : f.col.top; D.cx.globalAlpha = 1 - g; D.cx.lineWidth = 2; D.cx.beginPath(); D.cx.arc(h[0], h[1] - 6, r, -2.6, -0.5); D.cx.stroke(); } });
      },
      // a spring pings loose when the guard stops him
      sprung: function (S, f) {
        var h = f.pts.hF, d = f.face; S.own(520, function (D, g) { D.cx.strokeStyle = '#e8fcff'; D.cx.lineWidth = 1.5; D.cx.beginPath(); for (var i = 0; i < 14; i++) D.cx.lineTo(h[0] - d * (g * 34 + i), h[1] - 40 * g + 70 * g * g + (i % 2 ? 4 : -4)); D.cx.stroke(); });
      },
      // the hour strikes: a giant dial bursts out of the sand under the opponent
      midnight: function (S, f, foe) {
        var x = foe.x, cy = S.GY + 3; S.ring(x); S.dust(x, 8);
        S.own(900, function (D, g) {
          var r = 78 * (1 - Math.pow(1 - Math.min(1, g * 3), 3)), c = D.cx, i, a;
          c.save(); c.translate(x, cy); c.scale(1, 0.24); c.globalAlpha = 1 - g * g; c.strokeStyle = f.col.top; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke();
          c.fillStyle = '#e8fcff'; for (i = 0; i < 12; i++) { a = i / 12 * 6.283; c.save(); c.rotate(a); c.fillRect(r - 16, -3, 10, 6); c.restore(); }
          c.restore(); D.glow(x, S.GY - 10, 60, f.col.top, 0.7 * (1 - g));
        }, true);
      }
    },
    // the special's backdrop: a night full of turning clock hands
    backdrop: function (D, t) {
      var c = D.cx, x = D.W / 2, y = 92, i, a;
      D.glow(x, y, 130, '#95de3d', 0.5);
      c.strokeStyle = '#95de3d'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 84, 0, 7); c.stroke(); c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 76, 0, 7); c.stroke();
      c.fillStyle = '#e8fcff';
      for (i = 0; i < 12; i++) { c.save(); c.translate(x, y); c.rotate(i / 12 * 6.283); c.fillRect(-2, -72, 4, i % 3 ? 8 : 15); c.restore(); }
      [[0.0042, 62, 6, '#ff6748'], [0.0009, 42, 9, '#c2d4db']].forEach(function (h) { a = Math.floor(t * h[0] * 5) / 5; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = h[3]; c.beginPath(); c.moveTo(-h[2] / 2, 8); c.lineTo(0, -h[1]); c.lineTo(h[2] / 2, 8); c.fill(); c.restore(); });
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).bob = F;
})(this);
