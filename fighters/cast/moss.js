/* Integer Fighters: Moss Mere. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "moss",
    cpu: false,
    name: "Moss Mere",
    title: "the Pond Tortoise",
    special: "RIPPLE COUNT",
    dance: ["right", "down", "left", "up"],
    style: "Wall",
    len: { th: 11, sh: 11, tor: 22, neck: 2, head: 8, ua: 11, fa: 11, foot: 6 },
    w: { th: 10, sh: 9, ua: 7, fa: 7, tor: 19, glove: 4.4 },
    col: { out: "#140c1c", skin: "#a8c878", skinD: "#55723d", top: "#47cf85", topD: "#095038", leg: "#153b31", legD: "#140c1c", shoe: "#ffdf83", glove: "#d7fa8a", hair: "#140c1c", acc: "#ffd969" },
    po: {
      /* A tortoise on all fours, so his numbers are read his own way by draw() below: lean 68 is a level shell (less rears up,
         more dips the nose), the first number of each limb is how that leg points, the second number of aF is how far his
         head is drawn in (0 out, 100 hidden) and the second of aB is the same for his legs. */
      st1: { lean: 66, head: -34, aF: [-52, 0], aB: [-68, 0], lF: [10, 0], lB: [-14, 0], air: 0, rot: 0, sx: 0 },
      st2: { lean: 69, head: -42, aF: [-56, 0], aB: [-72, 0], lF: [12, 0], lB: [-12, 0], air: 0, rot: 0, sx: 2 },
      dash: { lean: 72, head: -60, aF: [-24, 0], aB: [-110, 0], lF: [-34, 0], lB: [34, 0], air: 0, rot: 0, sx: 0 },
      hop: { lean: 64, head: -40, aF: [-90, 0], aB: [-40, 0], lF: [28, 0], lB: [-30, 0], air: 5, rot: 0, sx: 0 },
      hit: { lean: 44, head: -70, aF: [10, 0], aB: [-10, 0], lF: [24, 0], lB: [2, 0], air: 2, rot: 0, sx: -8 },
      block: { lean: 76, head: 0, aF: [-68, 100], aB: [-68, 100], lF: [0, 0], lB: [0, 0], air: 0, rot: 0, sx: 0 },
      cheer: { lean: 26, head: 0, aF: [70, 0], aB: [40, 0], lF: [14, 0], lB: [-10, 0], air: 2, rot: 0, sx: 0 },
      cheer2: { lean: 60, head: -60, aF: [-40, 0], aB: [-60, 0], lF: [10, 0], lB: [-14, 0], air: 0, rot: 0, sx: 0 },
      hide: { lean: 70, head: 0, aF: [-68, 80], aB: [-68, 100], lF: [0, 0], lB: [0, 0], air: 0, rot: 0, sx: 0 },
      crouch: { lean: 70, head: -20, aF: [-50, 40], aB: [-70, 50], lF: [20, 0], lB: [-20, 0], air: 0, rot: 0, sx: 0 },
      kdFly: { lean: 68, head: -50, aF: [-20, 0], aB: [-90, 0], lF: [30, 0], lB: [-30, 0], air: 26, rot: -100, sx: 0 },
      kdLie: { lean: 68, head: -36, aF: [-48, 0], aB: [-80, 0], lF: [24, 0], lB: [-20, 0], air: 0, rot: -180, sx: 0 },
      kdBounce: { lean: 68, head: -36, aF: [-30, 0], aB: [-100, 0], lF: [34, 0], lB: [-30, 0], air: 9, rot: -164, sx: 0 },
      mossDraw: { lean: 60, head: -30, aF: [-56, 70], aB: [-70, 0], lF: [20, 0], lB: [-6, 0], air: 0, rot: 0, sx: -5 },
      mossButt: { lean: 74, head: -30, aF: [-76, 0], aB: [-94, 0], lF: [-16, 0], lB: [-34, 0], air: 0, rot: 0, sx: 5 },
      mossTuck: { lean: 68, head: 0, aF: [-60, 100], aB: [-66, 100], lF: [6, 0], lB: [0, 0], air: 0, rot: 0, sx: -3 },
      mossSkimA: { lean: 68, head: 0, aF: [-60, 100], aB: [-66, 100], lF: [20, 0], lB: [-10, 0], air: 0, rot: 200, sx: 0 },
      mossSkim: { lean: 68, head: 0, aF: [-60, 100], aB: [-66, 100], lF: [72, -66], lB: [-50, 0], air: 0, rot: 360, sx: 14 },
      mossSkimB: { lean: 68, head: 0, aF: [-60, 100], aB: [-66, 100], lF: [20, 0], lB: [-10, 0], air: 0, rot: 720, sx: 0 },
      mossSkimC: { lean: 68, head: 0, aF: [-60, 100], aB: [-66, 100], lF: [72, -66], lB: [-50, 0], air: 12, rot: 720, sx: 14 },
      mossUp360: { lean: 66, head: -34, aF: [-52, 0], aB: [-68, 0], lF: [10, 0], lB: [-14, 0], air: 0, rot: 360, sx: 0 },
      mossUp720: { lean: 66, head: -34, aF: [-52, 0], aB: [-68, 0], lF: [10, 0], lB: [-14, 0], air: 0, rot: 720, sx: 0 },
      mossLob: { lean: 68, head: 0, aF: [-60, 100], aB: [-66, 100], lF: [0, 0], lB: [0, 0], air: 56, rot: 100, sx: 0 },
      mossCannon: { lean: 68, head: 0, aF: [-60, 100], aB: [-66, 100], lF: [-70, 0], lB: [0, 0], air: 42, rot: 200, sx: 8 },
      mossCarom: { lean: 68, head: 0, aF: [-60, 100], aB: [-66, 100], lF: [0, 0], lB: [0, 0], air: 58, rot: 300, sx: 0 },
      mossRock: { lean: 62, head: -30, aF: [-30, 0], aB: [-50, 0], lF: [40, 0], lB: [20, 0], air: 0, rot: -60, sx: 0 },
      mossSpring: { lean: 40, head: 0, aF: [40, 0], aB: [20, 0], lF: [40, 0], lB: [0, 0], air: 30, rot: 0, sx: 0 },
      mossBelly: { lean: 50, head: -40, aF: [52, 0], aB: [40, 0], lF: [-30, 0], lB: [-50, 0], air: 50, rot: 0, sx: 4 },
      mossDrop: { lean: 84, head: -60, aF: [10, 0], aB: [-10, 0], lF: [-40, 0], lB: [-60, 0], air: 24, rot: 0, sx: 0 },
      mossSquash: { lean: 70, head: -60, aF: [0, 0], aB: [-120, 0], lF: [50, 0], lB: [-60, 0], air: 0, rot: 0, sx: 0 },
      mossLeap: { lean: 40, head: 0, aF: [40, 30], aB: [20, 40], lF: [-20, 0], lB: [-40, 0], air: 62, rot: 720, sx: 0 },
      mossSlam: { lean: 74, head: -50, aF: [-62, 0], aB: [0, 0], lF: [-50, 0], lB: [-70, 0], air: 40, rot: 720, sx: 8 },
      mossFlat: { lean: 70, head: -60, aF: [0, 0], aB: [-120, 0], lF: [50, 0], lB: [-60, 0], air: 0, rot: 720, sx: 0 },
      mossSkip1: { lean: 68, head: 0, aF: [-60, 100], aB: [-66, 100], lF: [10, 0], lB: [-10, 0], air: 0, rot: 360, sx: 0 },
      mossArc1: { lean: 64, head: 0, aF: [-60, 100], aB: [-66, 100], lF: [10, 0], lB: [-10, 0], air: 30, rot: 540, sx: 0 },
      mossSkip2: { lean: 70, head: 0, aF: [-60, 100], aB: [-66, 100], lF: [10, 0], lB: [-10, 0], air: 0, rot: 720, sx: 0 },
      mossArc2: { lean: 64, head: 0, aF: [-60, 100], aB: [-66, 100], lF: [10, 0], lB: [-10, 0], air: 22, rot: 900, sx: 0 },
      mossSkip3: { lean: 70, head: 0, aF: [-60, 100], aB: [-66, 100], lF: [72, -66], lB: [-50, 0], air: 0, rot: 1080, sx: 14 },
      mossSky: { lean: 60, head: 0, aF: [-60, 100], aB: [-66, 100], lF: [10, 0], lB: [-10, 0], air: 96, rot: 1440, sx: 8 },
      mossCrash: { lean: 76, head: 0, aF: [-60, 100], aB: [-66, 100], lF: [10, 0], lB: [-10, 0], air: 44, rot: 1800, sx: 18 },
      mossSit: { lean: 68, head: 0, aF: [-60, 100], aB: [-66, 100], lF: [10, 0], lB: [-10, 0], air: 0, rot: 1800, sx: 0 },
      mossOut: { lean: 66, head: -34, aF: [-52, 0], aB: [-68, 0], lF: [10, 0], lB: [-14, 0], air: 0, rot: 1800, sx: 0 },
      mossTipA: { lean: 68, head: -36, aF: [-30, 0], aB: [-100, 0], lF: [40, 0], lB: [-34, 0], air: 0, rot: -166, sx: 0 },
      mossTipB: { lean: 68, head: -20, aF: [-90, 0], aB: [-40, 0], lF: [-10, 0], lB: [20, 0], air: 0, rot: -196, sx: 0 },
      mossPeek: { lean: 70, head: -10, aF: [-60, 45], aB: [-66, 100], lF: [6, 0], lB: [0, 0], air: 0, rot: 0, sx: 0 }
    },
    moves: {
      light: [ // the head goes in, then the long neck shoots out: bonk
        { p: "mossDraw", t: 180, e: "io" },
        { p: "mossButt", t: 60, tool: "neck", hit: "hF" },
        { p: "mossButt", t: 90 },
        { p: "st1", t: 70, e: "io" }
      ],
      medium: [ // shuts the shell and skims it into their ankles
        { p: "mossTuck", t: 130, e: "io" },
        { p: "mossSkimA", t: 90, e: "in", dx: 4 },
        { p: "mossSkim", t: 90, e: "out", dx: 14, hit: "tF", fx: "spray" },
        { p: "mossUp360", t: 190, e: "io", dx: -6 }
      ],
      heavy: [ // jumps, shuts, and drops in as a tumbling cannonball, then bounces off
        { p: "mossTuck", t: 110, e: "io" },
        { p: "mossLob", t: 150, e: "out", dx: 8 },
        { p: "mossCannon", t: 90, e: "out", dx: 12, hit: "tF", push: 12, fx: "knock" },
        { p: "mossCarom", t: 100, e: "out", dx: -16 },
        { p: "mossUp360", t: 150, e: "in", fx: "dust" }
      ],
      launcher: [ // rocks back on the dome like a rocking chair and springs up belly first
        { p: "mossRock", t: 190, e: "io" },
        { p: "mossSpring", t: 120, e: "out", dx: 4 },
        { p: "mossBelly", t: 70, dx: 5, hit: "hF", knock: true, fx: "knock" },
        { p: "mossBelly", t: 80 },
        { p: "mossDrop", t: 90, e: "in" },
        { p: "mossSquash", t: 60, e: "in", fx: "dust" },
        { p: "st1", t: 90, e: "io" }
      ],
      blocked: [ // the headbutt meets the guard, and he hides
        { p: "mossDraw", t: 190, e: "io" },
        { p: "mossButt", t: 60, tool: "neck", hit: "hF" },
        { p: "block", t: 150, fx: "knock" },
        { p: "st1", t: 100, e: "io" }
      ],
      chain: [ // headbutt, ankle skim, a ricochet off the edge of the pond, then a belly slam from above
        { p: "mossDraw", t: 100, e: "io" },
        { p: "mossButt", t: 60, tool: "neck", hit: "hF", push: 1 },
        { p: "mossTuck", t: 90, e: "io" },
        { p: "mossSkim", t: 90, e: "out", dx: 14, hit: "tF", push: 1, fx: "spray" },
        { p: "mossSkimB", t: 130, e: "out", dx: -26, fx: "carom" },
        { p: "mossSkimC", t: 100, e: "out", dx: 28, hit: "tF", push: 1, fx: "knock" },
        { p: "mossLeap", t: 150, e: "out", dx: -2 },
        { p: "mossSlam", t: 80, e: "out", dx: 8, hit: "hF", knock: true, fx: "knock" },
        { p: "mossFlat", t: 100, e: "in", fx: "dust" },
        { p: "mossUp720", t: 200, e: "io" }
      ],
      special: [ // the shell skips like a stone over water: one, two, three, and a crash from the sky
        { p: "mossTuck", t: 160, e: "io", dx: -30 },
        { p: "mossSkip1", t: 110, e: "in", dx: 12, fx: "one" },
        { p: "mossArc1", t: 90, e: "out", dx: 11 },
        { p: "mossSkip2", t: 80, e: "in", dx: 11, fx: "two" },
        { p: "mossArc2", t: 80, e: "out", dx: 11 },
        { p: "mossSkip3", t: 70, e: "out", dx: 11, hit: "tF", push: 1, fx: "three" },
        { p: "mossSky", t: 200, e: "out", dx: 4 },
        { p: "mossCrash", t: 90, e: "out", dx: 13, hit: "hip", knock: true, push: 14, fx: "splashdown" },
        { p: "mossSit", t: 140, e: "in" },
        { p: "mossOut", t: 280, e: "io" }
      ],
      stumble: [ // tips over on his back, rocks with his legs in the air, and rolls up again
        { p: "mossTipA", t: 260, e: "io", fx: "dust" },
        { p: "mossTipB", t: 220, e: "io" },
        { p: "mossTipA", t: 220, e: "io" },
        { p: "mossTipB", t: 200, e: "io" },
        { p: "st2", t: 160, e: "io", fx: "dust" },
        { p: "st1", t: 140, e: "io" }
      ],
      hit: [{ p: "hit", t: 80 }, { p: "mossPeek", t: 150, e: "io" }, { p: "st1", t: 140, e: "io" }], // reels, then ducks in
      knockdown: [ // flips right over on to the dome
        { p: "kdFly", t: 230, dx: -24 },
        { p: "kdLie", t: 170, dx: -8, e: "in", fx: "dust" },
        { p: "kdBounce", t: 100, dx: -4 },
        { p: "kdLie", t: 200 },
        { p: "crouch", t: 190, e: "io" },
        { p: "st1", t: 130, e: "io" }
      ],
      block: [{ p: "block", t: 110 }, { p: "block", t: 500 }, { p: "mossPeek", t: 90 }, { p: "st1", t: 120, e: "io" }], // nobody home
      taunt: [{ p: "block", t: 120 }, { p: "mossPeek", t: 150 }, { p: "block", t: 110 }, { p: "mossPeek", t: 130 }, { p: "st1", t: 180, e: "io" }], // peekaboo
      victory: [{ p: "cheer", t: 300, e: "io" }, { p: "cheer2", t: 300, e: "io" }]
    },
    // a stretching neck strikes from a step away
    stand: { light: 74, blocked: 74 },
    reach: {
      light: 48,
      medium: 48,
      heavy: 48,
      launcher: 48,
      blocked: 48,
      chain: 48,
      special: 60,
      stumble: 55
    },
    lines: {
      intro: ["Moss is awake!", "Still water at the ponds."],
      medium: ["Moss sweeps low.", "A neat tap from Moss."],
      heavy: ["The shell rolls in!", "A big splash at the bank!"],
      launcher: ["Up above the reeds!", "Moss bounces off the shell!"],
      chain: ["Four ripples reach the edge.", "Moss keeps count."],
      special: ["Moss spins across the pond!", "See those circles grow!"],
      stumble: ["A little rest helps.", "Eyes open again.", "Take your time."],
      blocked: ["The surface stays still.", "The guard holds steady."],
      victory: ["Time for a nap!", "Peace and quiet!"],
      taunt: ["Count the ripples?", "Quiet enough?", "Room for two?"]
    }
  };
  /* ---------- the drawing: a great plated dome on four elephant legs, with a long neck ---------- */
  var RX = 41, RY = 28;
  function draw(k) {
    var P = k.P, C = k.C, cur = k.cur, ground = k.low + Math.max(0, cur.air), spin = /^moss(Skim|Skip|Arc|Sky|Crash|Sit)/.test(k.pose) || (k.pose === 'mossUp360' && k.move !== 'heavy') || /^moss(Up720|Out|Leap|Slam|Flat)/.test(k.pose);
    var into = Math.max(0, Math.min(1, cur.aF[1] / 100)), legsIn = Math.max(0, Math.min(1, cur.aB[1] / 100)), T = k.tool;
    var turn = spin ? 0 : (P.ang || 0), tilt = (cur.lean - 68) * (spin ? 0.8 : 1) + turn, a = k.rad(tilt), u = { x: Math.cos(a), y: Math.sin(a) }, v = { x: u.y, y: -u.x }; // u towards the head, v out through the top of the dome
    var phase = k.rad(spin ? cur.rot : 0), over = Math.cos(a) < 0.35;
    // rest the shell on the sand: its lowest point, plus the legs when they are out and under him
    var i, lowest = 0, b; for (i = 0; i < 16; i++) { b = i / 16 * 6.283; var ex = Math.cos(b) * (RX + 2), ey = Math.sin(b) * (Math.sin(b) > 0 ? RY + 3 : 17); lowest = Math.max(lowest, ex * u.y + ey * v.y); }
    var stand = over ? 0 : 11 * (1 - legsIn), c0 = { x: P.hip.x + 4, y: ground - Math.max(0, cur.air) - lowest - stand };
    function S(x, y) { return { x: c0.x + u.x * x + v.x * y, y: c0.y + u.y * x + v.y * y }; }
    // a leg: a thick column with pale nails; the foot stays on the sand when he stands
    function leg(x, ang, far) {
      if (legsIn > 0.9) return;
      var top = S(x, -5), out = 1 - legsIn, w = k.rad(ang) - (spin ? 0 : k.rad(turn)), l = 24 * out, col = far ? C.skinD : C.skin, f = { x: top.x + Math.sin(w) * l, y: top.y + Math.cos(w) * l };
      if (!over && cur.air < 4 && (x < 0 || tilt > -16)) f.y = Math.max(f.y, ground - 6); f.y = Math.min(f.y, ground - 6);
      k.tube(top, f, 15, 14, col); var d = k.dir(top, f); k.tube(k.along(f, d, 1, -5), k.along(f, d, 1, 5), 9, 9, col);
      if (!far) { k.ball(k.along(f, d, 3, -7), 2.2, C.shoe); k.ball(k.along(f, d, 4.4, -2), 2.4, C.shoe); }
    }
    var aF = cur.aF[0] + cur.lean, aB = cur.aB[0] + cur.lean;
    leg(20, aB, true); leg(-26, cur.lB[0], true);
    // the tail, then the neck and head, drawn before the shell so that they slide into it
    if (legsIn < 0.9) k.curve([S(-34, -6), S(-44, -9), S(-51, -14)], 9, 3, C.skin);
    var root = S(30, -2), nod = k.rad(cur.lean + cur.head + turn), out = 1 - into, head;
    head = { x: root.x + Math.sin(nod) * 31 * out, y: root.y - Math.cos(nod) * 31 * out };
    var aim = { x: Math.cos(k.rad(tilt * 0.4)), y: Math.sin(k.rad(tilt * 0.4)) }; if (over) aim = { x: u.x, y: u.y };
    if (T && T.kind === 'neck') { head = k.mid(head, { x: T.x - 9, y: T.y }, T.u); aim = { x: 1, y: 0 }; }
    if (out > 0.08) {
      var bend = k.at(k.mid(root, head, 0.5), 3, T ? 7 * (1 - T.u) : 6 * out);
      k.curve([root, bend, head], 15, 11, C.skin);
      if (k.q) for (i = 1; i < 4; i++) { var r = k.mid(i < 2 ? root : bend, i < 2 ? bend : head, i === 1 ? 0.6 : i === 2 ? 0.2 : 0.6); k.line(k.at(r, -3, -4), k.at(r, 1, 5), 1.3, C.skinD); } // folds of skin
      face(k, head, aim);
    }
    // the under-shell, the dome, its rim and its plates
    k.over(function () {
      k.tube(S(-29, -9), S(29, -9), 15, 15, C.acc);
      k.egg(S(0, 0), RX - 1, RY - 2, tilt, k.mix(C.topD, C.leg, 0.4), { g: 90 });
    });
    function dome(lon, lat) { var o = Math.cos(lat); return { p: S((RX - 1) * o * Math.sin(lon), (RY + 4) * Math.sin(lat) - 4), n: { x: o * Math.sin(lon), y: Math.sin(lat) } }; }
    [[0.36, 0.5, 0.3, 6], [1.02, 0.95, 0.34, 4]].forEach(function (row, ri) {
      for (var j = 0; j < row[3] * 2; j++) {
        var lon = (j / row[3] / 2) * 6.283 + phase + ri * 0.26, z = Math.cos(lon); if (z < 0.1) continue;
        var pts = [], inn = [], m = dome(lon, row[0]), hw = 3.1416 / row[3] / 2 * 0.86, q;
        [[-1, -0.45], [-0.45, -1], [0.45, -1], [1, -0.45], [0.8, 0.9], [-0.8, 0.9]].forEach(function (h) { q = dome(lon + h[0] * hw, row[0] + h[1] * row[2]).p; pts.push(q); inn.push(k.mid(m.p, q, 0.52)); });
        var nx = u.x * m.n.x + v.x * m.n.y, ny = u.y * m.n.x + v.y * m.n.y;
        k.slab(pts, C.top, nx, ny, { g: 110 }); if (z > 0.3) k.slab(inn, k.mix(C.top, C.acc, 0.6), nx, ny, { g: 60 });
      }
    });
    k.slab([S(-8, RY - 1), S(8, RY - 1), S(5, RY + 1.5), S(-5, RY + 1.5)], C.top, v.x, v.y, { g: 110 });
    k.over(function () { k.tube(S(-39, -6), S(39, -6), 9, 9, C.acc, { g: 80 }); });
    if (k.q) for (i = -5; i <= 5; i++) { var off = spin ? ((phase * 12) % 7.4) : 0; var x = i * 7.4 + off; if (Math.abs(x) < 38) k.line(S(x, -2.5), S(x, -9.5), 1.4, C.topD); }
    // two eyes in the dark when he is shut in
    if (out <= 0.12 && !spin) { var e = S(34, -8); k.egg(e, 7, 5.5, tilt, C.leg); if (k.mood !== 'ko') { k.glow(k.along(e, u, 0), 1.9, '#ffffff'); k.glow(k.along(e, u, 4.6), 1.7, '#ffffff'); k.glow(k.along(e, u, 0.6), 0.9, C.out); k.glow(k.along(e, u, 5), 0.9, C.out); } }
    k.over(function () { leg(-20, cur.lF[0], false); leg(24, aF, false); });
  }
  // his head: a blunt beak, a heavy brow, and eyes that look half asleep. h: its middle, d: the way it points
  function face(k, h, d) {
    var C = k.C, up = { x: d.y, y: -d.x }, deg = Math.atan2(d.y, d.x) * 180 / Math.PI;
    function at(f, y) { return { x: h.x + d.x * f + up.x * y, y: h.y + d.y * f + up.y * y }; }
    k.egg(at(0, 0), 13, 10.5, deg, C.skin); k.egg(at(7, -2.5), 8, 6.5, deg, k.mix(C.skin, C.glove, 0.45));
    k.shape([at(11, 3), at(16.5, -1), at(15, -5), at(11, -3)], C.shoe); // the beak
    k.egg(at(-3, 6.5), 8, 3.6, deg + 8, C.skinD);
    var e = at(3.5, 3.4);
    if (k.mood === 'ko') { k.line(at(0.6, 6), at(6, 0.8), 1.8, C.out); k.line(at(0.6, 0.8), at(6, 6), 1.8, C.out); }
    else if (k.mood === 'win') { k.line(at(0, 2.4), at(3, 5), 1.8, C.out); k.line(at(3, 5), at(6.4, 2.4), 1.8, C.out); }
    else {
      k.glow(e, k.mood === 'hurt' ? 4.4 : 3.8, '#ffffff'); k.glow(at(4.8, 3), k.mood === 'hurt' ? 1.4 : 2.1, C.out);
      if (k.mood === 'fight') { k.shape([at(-1.4, 8), at(7.6, 8), at(8, 4), at(-1, 5.4)], C.skinD); k.line(at(-1, 5.6), at(8, 4), 1.4, C.out); } // a heavy lid
    }
    if (k.mood === 'hurt' || k.mood === 'ko') { k.shape([at(6, -5), at(13, -5), at(12, -9.5), at(7, -9)], C.out); k.shape([at(7.5, -7), at(11.5, -7), at(11, -9), at(8, -8.8)], '#ff7a8a'); }
    else { k.line(at(4.5, -5.6), at(13.5, -4.6), 1.5, C.out); if (k.mood === 'win') k.line(at(4.5, -5.6), at(3, -3.4), 1.5, C.out); }
  }
  /* ---------- water ---------- */
  var DIG = { 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '111', '001', '111'] };
  function rings(D, x, g, r, n, col) {
    var c = D.cx, i; for (i = 0; i < n; i++) { var q = g * 1.25 - i * 0.16; if (q <= 0 || q >= 1) continue; c.globalAlpha = 1 - q; c.strokeStyle = i % 2 ? '#ffffff' : col; c.lineWidth = 4 - q * 2; c.beginPath(); c.ellipse(x, D.GY + 5, 8 + r * q, 2 + r * q * 0.24, 0, 0, 7); c.stroke(); }
  }
  function crown(S, x, n, h) { for (var i = 0; i < n; i++) S.add({ k: 'sq', x: x + S.rnd(-12, 12), y: S.GY - 2, vx: S.rnd(-0.1, 0.1), vy: -S.rnd(0.08, h), g: 0.0006, life: 620, max: 620, col: S.pick(['#7fe3ff', '#ffffff', '#3fa9e0']), sz: 2, ground: true }); }
  // one skip on the water: rings as many as the count, and the count itself rising out of them
  function count(n) {
    return function (S, f) {
      var x = f.x; crown(S, x, 8, 0.2);
      S.own(720, function (D, g) { rings(D, x, g, 34 + n * 12, n, '#7fe3ff'); }, true);
      S.own(640, function (D, g) {
        var z = 6, y = D.GY - 104 - (D.reduce ? 0 : 16 * Math.min(1, g * 3)), x0 = Math.round(x - z * 1.5), c = D.cx; c.globalAlpha = Math.min(1, (1 - g) * 3);
        [['#06323f', 2], ['#ffffff', 0]].forEach(function (p) { DIG[n].forEach(function (row, j) { for (var i = 0; i < 3; i++) if (row[i] === '1') { c.fillStyle = p[0]; c.fillRect(x0 + i * z - p[1], y + j * z - p[1], z + 0.6 + p[1] * 2, z + 0.6 + p[1] * 2); } }); });
      });
    };
  }
  F.art = {
    draw: draw,
    fx: {
      one: count(1), two: count(2), three: count(3),
      // sand thrown up from under the skimming shell
      spray: function (S, f) { var x = f.x, d = f.face; for (var i = 0; i < 12; i++) S.add({ k: 'sq', x: x - d * S.rnd(10, 34), y: S.GY - 3, vx: -d * S.rnd(0.04, 0.14), vy: -S.rnd(0.03, 0.12), g: 0.0005, life: 420, max: 420, col: S.pick(['#fff1d0', '#e8cf9a', '#d9bb85']), sz: 2, ground: true }); },
      // the hollow knock of a shell: two hard arcs
      knock: function (S, f) {
        var x = f.x + f.face * 34, y = f.pts.chest[1], d = f.face;
        S.own(300, function (D, g) { var c = D.cx; c.globalAlpha = 1 - g; c.lineWidth = 3; [0, 1].forEach(function (i) { c.strokeStyle = i ? '#ffffff' : f.col.acc; c.beginPath(); c.arc(x, y, 10 + i * 8 + g * 16, d > 0 ? -1 : 2.14, d > 0 ? 1 : 4.14); c.stroke(); }); });
      },
      // the unseen bank he bounces off
      carom: function (S, f) {
        var x = f.x - f.face * 42, y = S.GY - 22; S.dust(x, 6, f.face); S.shock(x, y);
        S.own(260, function (D, g) { D.cx.globalAlpha = 1 - g; D.cx.fillStyle = '#ffffff'; for (var i = -2; i <= 2; i++) D.cx.fillRect(x - 2, y + i * 12 - 4, 3 + (2 - Math.abs(i)) * 2, 8); });
      },
      // the last splash: a wall of water with the shell in the middle of it
      splashdown: function (S, f, foe) {
        var x = foe.x; crown(S, x, 22, 0.34); S.shock(x, S.GY - 40);
        S.own(900, function (D, g) { rings(D, x, g, 150, 4, '#7fe3ff'); }, true);
        S.own(560, function (D, g) {
          var c = D.cx, up = Math.sin(Math.min(1, g * 1.25) * Math.PI); if (g > 0.8) return;
          for (var i = -4; i <= 4; i++) { var h = (132 - Math.abs(i) * 11 + (i & 1) * 16) * up, w = 9, lx = x + i * 13 + i * g * 14; c.globalAlpha = 0.9; c.fillStyle = i & 1 ? '#7fe3ff' : '#d8f8ff'; c.beginPath(); c.moveTo(lx - w, D.GY + 4); c.quadraticCurveTo(lx - w + 2 + i, D.GY - h * 0.6, lx + i * 5, D.GY - h); c.quadraticCurveTo(lx + w + i, D.GY - h * 0.6, lx + w, D.GY + 4); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(Math.round(lx + i * 5) - 3, D.GY - h - 5, 6, 6); }
        }, true);
      }
    },
    // the special's backdrop: a still pond at moonrise with rings that spread over the whole of it, and reeds
    backdrop: function (D, t) {
      var c = D.cx, W = D.W, i, y;
      c.fillStyle = '#0b3b4a'; c.fillRect(-60, -80, W + 120, 180); c.fillStyle = '#125a63'; c.fillRect(-60, 40, W + 120, 60); c.fillStyle = '#1c7c78'; c.fillRect(-60, 72, W + 120, 28);
      D.glow(W / 2, 54, 100, '#d7fa8a', 0.6); c.fillStyle = '#f4ffcf'; c.beginPath(); c.arc(W / 2, 54, 30, 0, 7); c.fill(); c.fillStyle = '#d7ee9c'; c.beginPath(); c.arc(W / 2 - 9, 47, 6, 0, 7); c.arc(W / 2 + 10, 60, 8, 0, 7); c.fill();
      c.fillStyle = '#062a36'; c.beginPath(); c.moveTo(-60, 100); for (i = -60; i <= W + 60; i += 12) c.lineTo(i, 84 + Math.sin(i / 31) * 7 + Math.sin(i / 11) * 3); c.lineTo(W + 60, 100); c.fill(); // the far bank
      c.fillStyle = '#0f6d86'; c.fillRect(-60, 97, W + 120, 125); c.fillStyle = '#1787a0'; c.fillRect(-60, 128, W + 120, 94);
      c.fillStyle = '#f4ffcf'; for (i = 0; i < 9; i++) { y = 101 + i * 8; var w = 44 - i * 3 + Math.sin(t / 260 + i * 1.7) * 9; c.globalAlpha *= 0.94; c.fillRect(W / 2 - w / 2, y, w, 3); } c.globalAlpha = 1; // the moon in the water
      c.lineWidth = 3; for (i = 0; i < 5; i++) { var q = ((t / 2600 + i / 5) % 1); c.globalAlpha = 0.75 * (1 - q); c.strokeStyle = i & 1 ? '#ffffff' : '#7fe3ff'; c.beginPath(); c.ellipse(W / 2, 162, 20 + q * 230, 5 + q * 50, 0, 0, 7); c.stroke(); } c.globalAlpha = 1;
      [[10, 1], [26, 0.8], [42, 1.15], [344, 1.1], [360, 0.85], [376, 1]].forEach(function (r, j) { var h = 104 * r[1], s = Math.sin(t / 700 + j) * 4; c.strokeStyle = '#05212b'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(r[0], 172); c.quadraticCurveTo(r[0], 172 - h / 2, r[0] + s, 172 - h); c.stroke(); c.fillStyle = '#05212b'; c.fillRect(r[0] + s - 4, 172 - h - 2, 8, 24); });
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).moss = F;
})(this);
