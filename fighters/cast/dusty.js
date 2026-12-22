/* Integer Fighters: Dusty Gale. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "dusty",
    cpu: false,
    boss: true,
    name: "Dusty Gale",
    title: "the Dust Devil",
    special: "DRIFT LINE",
    dance: ["right", "up", "left", "down"],
    len: { th: 16, sh: 16, tor: 22, neck: 3, head: 7, ua: 12, fa: 12, foot: 6 },
    w: { th: 7, sh: 6, ua: 5, fa: 5, tor: 12, glove: 3.3 },
    col: { out: "#140c1c", skin: "#d39a68", skinD: "#93583a", top: "#f2b440", topD: "#96601f", leg: "#4a3478", legD: "#140c1c", shoe: "#ffe9c4", glove: "#ff7a3c", hair: "#140c1c", acc: "#3fd8c8", trim: "#fff1d0" },
    // Dusty has no legs: the front leg only sets how high the waist rides, and the back leg's first angle sets the size
    // of the whirlwind (-90 as usual, -150 a full tornado over the head, -60 nearly blown out)
    po: {
      st1: { lean: 6, head: -4, aF: [58, 62], aB: [-34, 60], lF: [18, -24], lB: [-90, 0], air: 0, rot: 0, sx: 0 },
      st2: { lean: 13, head: -9, aF: [66, 50], aB: [-44, 50], lF: [26, -40], lB: [-96, 0], air: 0, rot: 0, sx: 3 },
      dash: { lean: 40, head: -26, aF: [-50, -10], aB: [-80, -10], lF: [40, -50], lB: [-98, 0], air: 0, rot: 0, sx: 4 },
      hop: { lean: -12, head: 6, aF: [80, 30], aB: [-90, -20], lF: [10, -10], lB: [-104, 0], air: 10, rot: 0, sx: -4 },
      hit: { lean: -34, head: -20, aF: [96, 20], aB: [70, 30], lF: [20, -30], lB: [-76, 0], air: 0, rot: 0, sx: -8 },
      block: { lean: -8, head: 8, aF: [104, 60], aB: [92, 76], lF: [34, -50], lB: [-128, 0], air: 0, rot: 0, sx: -3 },
      cheer: { lean: -6, head: -6, aF: [128, 6], aB: [-132, -6], lF: [4, -4], lB: [-112, 0], air: 14, rot: 0, sx: 0 },
      cheer2: { lean: 14, head: 8, aF: [40, 90], aB: [-60, -40], lF: [34, -50], lB: [-94, 0], air: 0, rot: 0, sx: 3 },
      hide: { lean: 34, head: 24, aF: [120, 80], aB: [110, 90], lF: [70, -110], lB: [-120, 0], air: 0, rot: 0, sx: 0 },
      kdFly: { lean: -30, head: -20, aF: [110, 10], aB: [-140, 10], lF: [30, -20], lB: [24, -14], air: 26, rot: -50, sx: 0 },
      kdLie: { lean: 0, head: -4, aF: [150, 10], aB: [160, 10], lF: [4, 0], lB: [6, 0], air: 0, rot: -88, sx: 0 },
      kdBounce: { lean: 0, head: -10, aF: [130, 20], aB: [-140, 20], lF: [16, -10], lB: [18, -10], air: 7, rot: -74, sx: 0 },
      crouch: { lean: 28, head: -4, aF: [30, 50], aB: [-20, 60], lF: [72, -116], lB: [-90, 0], air: 0, rot: 0, sx: 0 },
      dustyScoop: { lean: 26, head: -14, aF: [-40, -16], aB: [-20, 40], lF: [56, -84], lB: [-92, 0], air: 0, rot: 0, sx: -6 },
      dustyThrow: { lean: 20, head: -10, aF: [84, 4], aB: [-90, -10], lF: [22, -30], lB: [-92, 0], air: 0, rot: 0, sx: 6 },
      dustyLean: { lean: -30, head: 20, aF: [60, 40], aB: [-60, -20], lF: [40, -54], lB: [-100, 0], air: 0, rot: 0, sx: -8 },
      dustySlide: { lean: 46, head: -30, aF: [70, 0], aB: [-96, 0], lF: [54, -76], lB: [-112, 0], air: 0, rot: 0, sx: 8 },
      dustyPast: { lean: -20, head: 10, aF: [100, 10], aB: [-100, -10], lF: [44, -60], lB: [-108, 0], air: 0, rot: 0, sx: 0 },
      dustyTight: { lean: 6, head: 6, aF: [30, 120], aB: [10, 120], lF: [50, -80], lB: [-110, 0], air: 0, rot: 0, sx: -4 },
      dustyGrow: { lean: 0, head: -6, aF: [126, 10], aB: [-130, -10], lF: [2, -2], lB: [-150, 0], air: 8, rot: 0, sx: 0 },
      dustyStorm: { lean: 18, head: -10, aF: [86, 0], aB: [-90, 0], lF: [10, -12], lB: [-154, 0], air: 4, rot: 0, sx: 6 },
      dustyRise: { lean: -4, head: -4, aF: [110, 30], aB: [-110, -30], lF: [4, -4], lB: [-100, 0], air: 34, rot: 0, sx: 0 },
      dustyTop: { lean: 10, head: -12, aF: [128, 0], aB: [-120, 0], lF: [4, -4], lB: [-104, 0], air: 52, rot: 0, sx: 0 },
      dustyHover: { lean: 24, head: -18, aF: [120, 20], aB: [100, 20], lF: [4, -4], lB: [-110, 0], air: 30, rot: 0, sx: 0 },
      dustyFling: { lean: 26, head: -14, aF: [96, 0], aB: [80, 0], lF: [10, -14], lB: [-116, 0], air: 24, rot: 0, sx: 6 },
      dustyWind: { lean: -16, head: 6, aF: [-70, -30], aB: [60, 40], lF: [30, -40], lB: [-94, 0], air: 0, rot: 0, sx: -4 },
      dustyWhip: { lean: 24, head: -14, aF: [78, 0], aB: [-80, 0], lF: [26, -34], lB: [-96, 0], air: 0, rot: 0, sx: 6 },
      dustyDizzyA: { lean: -26, head: -14, aF: [130, 30], aB: [-120, 30], lF: [30, -36], lB: [-70, 0], air: 0, rot: 0, sx: -8 },
      dustyDizzyB: { lean: 26, head: 18, aF: [-30, 30], aB: [50, 30], lF: [44, -60], lB: [-66, 0], air: 0, rot: 0, sx: 8 },
      dustyWipe: { lean: 10, head: 14, aF: [96, 104], aB: [-30, 40], lF: [30, -40], lB: [-80, 0], air: 0, rot: 0, sx: 0 },
      dustyBeckon: { lean: -10, head: 4, aF: [92, 60], aB: [-50, 70], lF: [20, -26], lB: [-96, 0], air: 0, rot: 0, sx: -2 }
    },
    moves: {
      light: [ // scoops up sand and throws a gust of it
        { p: "dustyScoop", t: 150, e: "io" },
        { p: "dustyThrow", t: 100, shot: "sand", hit: "hF" },
        { p: "dustyThrow", t: 60 },
        { p: "st1", t: 90, e: "io" }
      ],
      medium: [ // drifts clean through the opponent, brakes behind them and swings back
        { p: "dustyLean", t: 130, e: "io", dx: -8 },
        { p: "dustySlide", t: 80, e: "in", dx: 13, hit: "hF", fx: "skid" },
        { p: "dustyPast", t: 130, e: "out", dx: 80, fx: "skid" },
        { p: "st1", t: 160, e: "io", dx: -80 }
      ],
      heavy: [ // spins up into a full tornado and ploughs in
        { p: "dustyTight", t: 130, e: "io" },
        { p: "dustyGrow", t: 160, e: "io" },
        { p: "dustyStorm", t: 90, e: "in", dx: 12, hit: "hF", push: 12, fx: "blast" },
        { p: "dustyStorm", t: 90, dx: 6 },
        { p: "st1", t: 130, e: "io", dx: -10 }
      ],
      launcher: [ // rides the whirlwind up while an updraught lifts the opponent off the sand
        { p: "dustyTight", t: 150, e: "io" },
        { p: "dustyRise", t: 130, e: "out" },
        { p: "dustyTop", t: 90, e: "out", tool: "updraught", hit: "hF", knock: true, fx: "blast" },
        { p: "dustyTop", t: 100 },
        { p: "dustyRise", t: 90, e: "io" },
        { p: "crouch", t: 70, e: "in" },
        { p: "st1", t: 70, e: "io" }
      ],
      blocked: [ // the scarf cracks against the guard and the wind goes out of the whirl
        { p: "dustyWind", t: 210, e: "io" },
        { p: "dustyWhip", t: 80, tool: "scarf", hit: "hF", fx: "skid" },
        { p: "dustyDizzyA", t: 110 },
        { p: "st1", t: 100, e: "io" }
      ],
      chain: [ // a gust of sand, a scarf crack, a drift, then the tornado
        { p: "dustyScoop", t: 120, e: "io" },
        { p: "dustyThrow", t: 80, shot: "sand", hit: "hF", push: 1 },
        { p: "dustyWind", t: 120, e: "io" },
        { p: "dustyWhip", t: 70, tool: "scarf", hit: "hF", push: 1 },
        { p: "dustyLean", t: 100, e: "io" },
        { p: "dustySlide", t: 70, e: "in", dx: 5, hit: "hF", push: 1, fx: "skid" },
        { p: "dustyTight", t: 110, e: "io", dx: -8 },
        { p: "dustyGrow", t: 110, e: "out" },
        { p: "dustyFling", t: 80, e: "in", tool: "updraught", hit: "hF", knock: true, fx: "blast" },
        { p: "dustyFling", t: 90 },
        { p: "st1", t: 150, e: "in" }
      ],
      special: [ // a towering twister swallows the opponent, carries them round and round, and flings them out
        { p: "dustyTight", t: 180, e: "io", fx: "skid" },
        { p: "dustyGrow", t: 170, e: "out", fx: "twister" },
        { p: "dustyTop", t: 330, e: "io" },
        { p: "dustyFling", t: 110, e: "in", tool: "wind", hit: "hF", knock: true, push: 16, fx: "blast" },
        { p: "dustyFling", t: 240 },
        { p: "st1", t: 270, e: "io" }
      ],
      stumble: [ // gets dizzy, the whirl nearly dies, wipes the sand off the goggles
        { p: "dustyDizzyA", t: 240, e: "io" },
        { p: "dustyDizzyB", t: 250, e: "io", fx: "skid" },
        { p: "dustyDizzyA", t: 230, e: "io" },
        { p: "dustyWipe", t: 290, e: "io" },
        { p: "st1", t: 190, e: "io" }
      ],
      hit: [ // bends right over backwards on the whirl and springs back
        { p: "hit", t: 80 },
        { p: "dustyDizzyB", t: 150, e: "io" },
        { p: "st1", t: 140, e: "io" }
      ],
      knockdown: [ // the wind gives out and Dusty lands flat at the end of a trail of sand
        { p: "kdFly", t: 220, dx: -30 },
        { p: "kdLie", t: 170, e: "in", dx: -10, fx: "dust" },
        { p: "kdBounce", t: 100, dx: -4 },
        { p: "kdLie", t: 150 },
        { p: "crouch", t: 220, e: "io" },
        { p: "st1", t: 160, e: "io" }
      ],
      block: [ // whips the whirl up round the waist as a wall of wind
        { p: "block", t: 120 },
        { p: "block", t: 560 },
        { p: "st1", t: 140, e: "io" }
      ],
      taunt: [ // waves them on into the wind
        { p: "dustyBeckon", t: 170, e: "io" },
        { p: "dustyPast", t: 170, e: "io" },
        { p: "dustyBeckon", t: 170, e: "io" },
        { p: "st1", t: 180, e: "io" }
      ],
      victory: [ // up on the whirl with both arms out, then a sweeping bow
        { p: "cheer", t: 300, e: "out" },
        { p: "cheer2", t: 300, e: "io" }
      ]
    },
    // how far off to stop for the gusts, the scarf and the big winds (units from the opponent)
    stand: { light: 78, launcher: 56, blocked: 66, chain: 46, special: 66 },
    reach: {
      light: 43,
      medium: 43,
      heavy: 43,
      launcher: 43,
      blocked: 43,
      chain: 43,
      special: 72,
      stumble: 55
    },
    lines: {
      intro: ["Dusty rides in on the wind!", "Here comes the Dust Devil."],
      medium: ["Dusty cuts through the haze.", "A quick gust from Dusty!"],
      heavy: ["Dusty spins up a dust cloud.", "A whirl of sand!"],
      launcher: ["Up with the dust!", "Dusty lifts off the dunes."],
      chain: ["Four gusts, one storm!", "Dusty blows straight through."],
      special: ["Dusty draws a line in the sand!", "The drift lands!"],
      stumble: ["Sand in the goggles.", "The scarf settles.", "Wait for the next wind."],
      blocked: ["The dust clears on a guard.", "That wall holds the wind."],
      victory: ["The dust settles. Dusty stands!", "Nothing but blue sky!"],
      taunt: ["Feel the breeze?", "Hold on to your hat!", "Catch me in the haze!"]
    }
  };
  /* ---------- the drawing: a goggled racer from the waist up, a whirlwind of sand from the waist down ---------- */
  function bez(a, b, c, u) { var v = 1 - u; return { x: v * v * a.x + 2 * v * u * b.x + u * u * c.x, y: v * v * a.y + 2 * v * u * b.y + u * u * c.y }; }
  /* A stack of n thin, turning rings of sand from the tip a to the top b, r0 and r1 wide there, flaring like a trumpet.
     ph: how far it has turned; wob: how far the rings swing out of line. Wisps fly off the rims, so it reads as wind. */
  function whirl(k, a, b, r0, r1, n, ph, wob) {
    var C = k.C, v = k.dir(a, b), l = Math.hypot(b.x - a.x, b.y - a.y), th = l / n, lt = k.mix(C.top, '#ffffff', 0.62), deg = Math.atan2(v.x, -v.y) * 180 / Math.PI, i;
    k.tube(a, k.along(b, v, -th), r0 * 1.5, r1 * 1.05, k.mix(C.top, C.topD, 0.4), { ends: 0 });
    for (i = 0; i < n; i++) {
      var u = (i + 0.6) / n, off = Math.sin(ph * 0.5 + i * 0.9) * wob * (0.4 + u * 0.6), c = k.along(a, v, l * u, off), r = r0 + (r1 - r0) * Math.pow(u, 1.35), up = i % 2 ? 9 : -7;
      if (k.q > 0 && i % (k.q > 1 ? 2 : 3) === 1) { var sd = Math.sin(ph * 0.32 + i) > 0 ? 1 : -1, w = k.along(c, v, 1, sd * r * 0.8); k.curve([w, k.along(w, v, 3, sd * r * 0.42), k.along(w, v, 7, sd * r * 0.62)], 3, 1.2, lt); }
      k.egg(c, r, Math.max(2.4, r * 0.24), deg + up, i % 2 ? lt : C.top);
      if (k.q === 0) continue;
      var s = ((ph * 0.32 + i * 0.37) % 1 + 1) % 1 * 1.5 - 1, e = s + 0.5; // a streak running round the front of the ring
      k.line(k.along(c, v, -r * 0.13, r * 0.86 * s), k.along(c, v, -r * 0.13, r * 0.86 * e), 1.5, i % 2 ? C.top : '#ffffff');
    }
    return deg;
  }
  function draw(k) {
    var C = k.C, P = k.P, T = k.tool, G = k.low + Math.max(0, k.cur.air), down = k.trunk.up.y > -0.45, swell = Math.max(-0.4, (-k.cur.lB[0] - 90) / 60), ph = k.calm ? 1 : k.t / 62, i;
    var big = Math.max(0, swell), waist = k.B(0, 0.12), tip = down ? k.at(P.fF, 0, 3) : { x: P.hip.x * 0.4 + (k.pose === 'dash' ? -8 : 0), y: G - 2 }, r1 = 28 + swell * 14;
    if (down) { waist.y = Math.min(waist.y, G - 9); tip.y = Math.min(tip.y, G - 5); r1 = 10; }
    // an updraught under the opponent, drawn first so that they are seen riding it
    if (T && T.kind === 'updraught') { var h = (G - T.y + 26) * T.u + 6; whirl(k, { x: T.x + 8, y: G - 1 }, { x: T.x + 8, y: G - h }, 6, 8 + 22 * T.u, 8, ph + 2, 4); }
    // the scarf: out of the neck, back, and down into the spin
    var nk = k.B(-3, 1.02), sw = k.calm ? 0 : Math.sin(k.t / 120) * 3, back = down ? [k.at(nk, -6, -12), k.at(nk, 8, -20 + sw), k.at(nk, 22, -16)] : k.pose === 'dash' || k.pose === 'dustySlide' ? [k.at(nk, -14, 0), k.at(nk, -28, 5 + sw), k.at(nk, -42, 1 - sw), k.at(nk, -54, 6 + sw)]
      : [k.at(nk, -12, -4), k.at(nk, -24, 1 + sw), k.at(nk, -35, 10), k.at(nk, -47, 8 - sw), k.at(nk, -57, 15 + sw)];
    if (!(T && T.kind === 'scarf')) scarf([nk].concat(back));
    function scarf(p) { // a ribbon: a dark underside, cream bands and a forked end
      var n = p.length - 1, z = p[n], v = k.dir(p[n - 1], z), m, d; if (k.q > 1) k.curve(p.map(function (q) { return k.at(q, 0, 3); }), 5, 7, k.dark(C.acc, 0.6)); k.curve(p, 6, 8.5, C.acc, { g: 40 });
      k.slab([k.along(z, v, -2, -4.5), k.along(z, v, 12, -8), k.along(z, v, 6, 0), k.along(z, v, 11, 7), k.along(z, v, -2, 4.5)], C.acc, 0, -0.3);
      for (m = n - 1; m < n; m++) { d = k.mid(p[m], z, 0.55); k.line(k.along(d, v, 0, -4), k.along(d, v, 0, 4), 3, C.trim); }
    }
    // the far arm, behind everything
    k.tube(P.sh, P.eB, 8, 7, k.S.leg); k.tube(P.eB, P.hB, 8, 9, k.S.glove, { g: 60 }); k.ball(k.along(P.hB, k.dir(P.eB, P.hB), 2), 4.4, k.S.glove);
    whirl(k, tip, waist, down ? 3 : 4, r1, down ? 5 : k.q === 0 ? 6 : 8, ph, down ? 1.5 : 4);
    if (k.q > 0 && !down) for (i = 0; i < 4; i++) { // pebbles caught in the spin
      var a = ph * 0.32 + i * 1.57, pu = 0.2 + i * 0.22, pr = 9 + (r1 + 5) * pu; k.ball({ x: tip.x + (waist.x - tip.x) * pu + Math.cos(a) * pr, y: tip.y + (waist.y - tip.y) * pu + Math.sin(a) * 3 }, 1.8, i % 2 ? C.shoe : C.topD);
    }
    // the racing jacket: broad at the shoulders, with a cream stripe and a high collar
    k.over(function () { k.tube(k.B(0, 0.1), k.B(0.5, 0.9), 15, 25, C.leg, { g: 50 }); });
    k.line(k.B(4.5, 0.18), k.B(5.5, 0.9), 3, C.trim); k.tube(k.B(-4, 1), k.B(5, 1), 6, 6, C.acc);
    // the near side of the whirl laps over the waist
    if (!down) { k.egg(k.along(waist, k.trunk.up, -4), r1 * 0.94, 5.5, k.trunk.deg * 0.5, C.top); k.line(k.along(waist, k.trunk.fr, -r1 * 0.6, 3), k.along(waist, k.trunk.fr, r1 * 0.2, 4), 1.6, k.mix(C.top, '#ffffff', 0.4)); }
    // the head: a cream racing helmet with an orange fin, big goggles, and a grin
    k.over(function () { k.ball(k.H(0.6, -1), 10.4, C.skin); });
    k.egg(k.H(-1.6, 2.4), 12, 10.4, k.headDeg, C.shoe, { g: 150 }); k.egg(k.H(-4, -2.4), 7.6, 9, k.headDeg, C.shoe, { g: 60 });
    k.curve([k.H(6, 8.6), k.H(0, 10.8), k.H(-6, 9), k.H(-10, 4.5)], 4.5, 6, C.glove, { g: 120 }); k.slab([k.H(-3, 10.5), k.H(-9, 14), k.H(-17, 11), k.H(-10.5, 4)], C.glove, -0.3, -0.6);
    k.line(k.H(-9.4, 1.6), k.H(2, 1.2), 5, C.leg);
    [[1, 1.2], [8, 1]].forEach(function (q, j) { // goggles: the lens takes the mood
      var e = k.H(q[0], q[1]), z = j ? 4.6 : 5.6, o = C.out; k.ball(e, z + 1.9, C.trim, { g: 120 }); k.ball(e, z, C.acc, { g: 200 });
      if (k.mood === 'ko') { k.line(k.at(e, -2.2, -2.2), k.at(e, 2.2, 2.2), 1.6, o); k.line(k.at(e, -2.2, 2.2), k.at(e, 2.2, -2.2), 1.6, o); }
      else if (k.mood === 'win') { k.line(k.at(e, -2.4, 1.2), k.at(e, 0, -1.4), 1.7, o); k.line(k.at(e, 0, -1.4), k.at(e, 2.4, 1.2), 1.7, o); }
      else if (k.mood === 'hurt') { k.line(k.at(e, j ? 2.2 : -2.2, -2), k.at(e, j ? -1.6 : 1.6, 0), 1.6, o); k.line(k.at(e, j ? 2.2 : -2.2, 2), k.at(e, j ? -1.6 : 1.6, 0), 1.6, o); }
      else { k.glow(k.at(e, 1, 0.8), 1.7, o); k.line(k.at(e, -z, j ? -2.6 : -4), k.at(e, z, j ? -4 : -2), 2.2, o); }
      k.glow(k.at(e, -1.8, -1.6), 0.9, '#ffffff');
    });
    var md = k.H(5.6, -5.6);
    if (k.mood === 'hurt' || k.mood === 'ko') { k.glow(md, 2.4, C.out); k.glow(k.at(md, 0, 0.6), 1.2, '#ff7a8a'); }
    else { k.line(k.H(2.4, -5), k.H(6, -6), 1.8, C.out); k.line(k.H(6, -6), k.H(8.6, -4.4), 1.8, C.out); if (k.mood === 'win') k.line(k.H(3.6, -5.6), k.H(7, -5.8), 1.4, '#ffffff'); }
    // the near arm with its long racing glove, and the scarf when it is a whip
    k.over(function () { k.tube(P.sh, P.eF, 9, 8, C.leg, { g: 50 }); k.tube(P.eF, P.hF, 9, 10.5, C.glove, { g: 70 }); k.ball(k.along(P.hF, k.dir(P.eF, P.hF), 2.5), 4.8, C.glove, { g: 70 }); });
    k.line(k.along(P.eF, k.dir(P.eF, P.hF), 2, 4.6), k.along(P.eF, k.dir(P.eF, P.hF), 2, -4.6), 2.2, C.trim);
    if (T && T.kind === 'scarf') {
      var end = k.mid(P.hF, T, T.u), pts = []; for (i = 0; i <= 8; i++) { var w = i / 8, q = k.mid(P.hF, end, w); pts.push(k.at(q, 0, Math.sin(w * 9 + 0.6) * 9 * (1 - T.u * 0.75) * Math.sin(w * 3.14))); }
      k.curve([nk, k.at(k.mid(nk, P.hF, 0.5), 0, -7), P.hF], 6, 6, C.acc); k.curve(pts, 7, 5, C.acc, { g: 60 }); k.ball(end, 4.4, C.trim);
    }
    // the full tornado closes round Dusty: only the goggles look out over the top
    if (big > 0.55 && !down && k.move !== 'special') {
      var f = Math.min(1, (big - 0.55) / 0.45), top = k.along(P.chest, k.trunk.up, -4 * f), low = k.mid(waist, top, 0);
      k.over(function () { whirl(k, k.at(low, 0, 6), k.mid(low, top, f), r1, r1 + 9 * f, 5, ph + 1.6, 3); });
    }
  }
  // a tornado in stage pixels for the big effects: r(u) gives its half width from the sand (0) to the top (1)
  function twist(D, x, y0, h, r, n, ph, cols, wob) {
    var c = D.cx, i, j, pass;
    function ringAt(i, grow) { var u = (i + 0.5) / n; c.beginPath(); c.ellipse(x + Math.sin(ph * 0.5 + i * 0.7) * wob * (0.4 + u), y0 - h * u, r(u) + grow, h / n * 0.95 + grow, i % 2 ? 0.1 : -0.07, 0, 7); }
    for (pass = 0; pass < 2; pass++) for (i = 0; i < n; i++) { // one dark outline round the lot, then the bands
      ringAt(i, pass ? 0 : 2); c.fillStyle = pass ? cols[i % 3] : '#5a3414'; c.fill();
      if (!pass) continue;
      for (j = 0; j < 4; j++) {
        var u = (i + 0.5) / n, a = (ph * 0.3 + i * 0.7 + j * 0.8) % 3.14; c.strokeStyle = j % 2 ? '#fff6e0' : cols[3]; c.lineWidth = j % 2 ? 2.4 : 1.6; c.beginPath();
        c.ellipse(x + Math.sin(ph * 0.5 + i * 0.7) * wob * (0.4 + u), y0 - h * u, r(u) * (j > 1 ? 1.06 : 0.86), h / n * 0.7, i % 2 ? 0.1 : -0.07, a, Math.min(3.3, a + 0.55)); c.stroke();
      }
    }
  }
  F.art = {
    shotLight: '#f2b440',
    draw: draw,
    shots: {
      sand: function (D, x, y, dir, col, t) { // a rolling clump of sand with grit streaming behind
        var c = D.cx, i; [[6, 0, 9], [15, -5, 6.5], [17, 5, 6], [26, 0, 4.5]].forEach(function (q) { c.fillStyle = '#5a3414'; c.beginPath(); c.arc(x - dir * q[0], y + q[1], q[2] + 1.2, 0, 7); c.fill(); });
        [[6, 0, 9, '#f2b440'], [15, -5, 6.5, '#d99a3a'], [17, 5, 6, '#c98a30'], [26, 0, 4.5, '#f2b440']].forEach(function (q) { c.fillStyle = q[3]; c.beginPath(); c.arc(x - dir * q[0], y + q[1], q[2], 0, 7); c.fill(); });
        c.fillStyle = '#fff1d0'; c.beginPath(); c.arc(x - dir * 4, y - 3, 3.4, 0, 7); c.fill();
        for (i = 0; i < 6; i++) D.px(x - dir * (10 + i * 5), y - 10 + (i * 7) % 20 + Math.sin(t / 40 + i) * 2, i % 2 ? '#fff1d0' : '#d99a3a', 3, 2);
      }
    },
    fx: {
      // sand thrown up by a skid
      skid: function (S, f) { S.dust(f.x, 9, -f.face); },
      // a burst of sand at the opponent's feet
      blast: function (S, f, foe) {
        var x = foe.x; S.dust(x, 12);
        S.own(420, function (D, g) { var c = D.cx, i, a, r; c.globalAlpha = 1 - g; for (i = 0; i < 12; i++) { a = i / 12 * 3.14; r = 12 + g * 60; c.fillStyle = i % 3 ? '#f2b440' : '#fff1d0'; c.beginPath(); c.arc(x + Math.cos(a) * r * 1.2, S.GY - 6 - Math.sin(a) * r * 0.75, 6 * (1 - g) + 1.5, 0, 7); c.fill(); } });
      },
      /* The towering twister: it rises over the opponent, and their own picture goes round it, now in front, now behind.
         It hides the real one until the hit throws them clear (440 ms: the two keys up to the hit), then blows away. */
      twister: function (S, f, foe) {
        S.hide(foe, 440); // the twister draws them
        var x = foe.x, off = foe.off, sz = off ? off.width / (foe.R || 1) : 0, cols = null;
        S.own(900, function (D, g) {
          cols = cols || [D.mix(f.col.top, '#ffffff', 0.35), f.col.top, D.mix(f.col.top, f.col.topD, 0.3), f.col.topD]; var ms = g * 900, up = Math.min(1, ms / 130), out = Math.max(0, (ms - 440) / 460), ph = D.reduce ? 2 : ms / 34, c = D.cx, a = ph * 0.42, h = 172 * up;
          function r(u) { return (30 + 50 * u * u + 8 * u) * (1 + out * 0.5) * (0.5 + 0.5 * up); }
          function victim() {
            if (!sz || out > 0 || up < 1) return; var p = Math.min(1, (ms - 130) / 310), y = p * 34;
            c.save(); c.translate(x + Math.cos(a) * (46 + p * 14), S.GY - 48 - y); c.rotate(D.reduce ? 0 : a * 0.8); c.scale(0.82, 0.82); c.drawImage(foe.off, -sz / 2, -164, sz, sz); c.restore();
          }
          c.globalAlpha = 1 - out;
          if (Math.sin(a) < 0) victim();
          twist(D, x, S.GY + 2, h, r, 13, ph, cols, 5);
          for (var i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#fff1d0' : f.col.top; c.beginPath(); c.arc(x - 48 + i * 16, S.GY + 1 + (i % 2) * 3, 10 + (i % 3) * 2, 0, 7); c.fill(); }
          if (Math.sin(a) >= 0) victim();
        });
      }
    },
    // the special's backdrop: a storm that fills the sky from side to side, funnelling down behind the fight
    backdrop: function (D, t) {
      var c = D.cx, i, j, n = D.q === 0 ? 7 : 11, ph = t / 130;
      c.fillStyle = '#7a3f1c'; c.fillRect(-60, -40, D.W + 120, 190);
      for (i = 0; i < n; i++) {
        var u = i / (n - 1), y = 150 - u * 168, w = 26 + 250 * Math.pow(u, 1.5), x = D.W / 2 + Math.sin(ph * 0.35 + i * 0.7) * (5 + 9 * u);
        c.fillStyle = i % 2 ? '#b8701f' : '#8f4f1a'; c.beginPath(); c.ellipse(x, y, w, 15 + u * 8, 0, 0, 7); c.fill();
        c.lineWidth = 2.5; for (j = 0; j < 4; j++) { var a = (ph * 0.22 + i * 0.8 + j * 0.8) % 3.14; c.strokeStyle = j % 2 ? '#ffd98a' : '#d99a3a'; c.beginPath(); c.ellipse(x, y, w * 0.9, 10 + u * 7, 0, a, Math.min(3.14, a + 0.35)); c.stroke(); }
      }
      D.glow(D.W / 2, 140, 120, '#ffb54a', 0.4);
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).dusty = F;
})(this);
