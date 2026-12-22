/* Integer Fighters: Juno Spark. Plain data (the format is described in fighters/roster.js).
   A neon sign come to life: bright tubes on dark glass, with her own plug on a cable. A pose with Gone in its name is
   switched off (nothing is drawn while she moves), so she vanishes and comes back somewhere else. */
(function (root) {
  'use strict';
  function po(lean, head, aF, aB, lF, lB, air, rot, sx) { return { lean: lean, head: head, aF: aF, aB: aB, lF: lF, lB: lB, air: air || 0, rot: rot || 0, sx: sx || 0 }; }
  var F = {
    key: "juno",
    cpu: false,
    boss: true,
    name: "Juno Spark",
    title: "the Neon Flicker",
    special: "LIGHTS ON",
    dance: ["up", "down", "right", "left"],
    len: { th: 16, sh: 16, tor: 20, neck: 3, head: 7.5, ua: 12, fa: 13, foot: 7 },
    w: { th: 8, sh: 7, ua: 6, fa: 5, tor: 14, glove: 3.8 },
    col: { out: "#140c1c", skin: "#6b3a28", skinD: "#45231a", top: "#ff4fcf", topD: "#8f2079", leg: "#2a1a4a", legD: "#170b2c", shoe: "#5cc8ff", glove: "#fff06a", hair: "#140c1c", acc: "#4dffe6", trim: "#5ff0ff" },
    features: { hair: { style: "spikes" }, headwear: { style: "none" }, trail: { style: "none" }, torso: { style: "sash" }, gloves: { style: "glow" } },
    po: {
      st1: po(2, -2, [-56, -60], [66, 60], [22, -16], [-22, -4]),
      st2: po(-3, 4, [-68, -40], [76, 44], [28, -32], [-24, -14]),
      dash: po(30, -16, [-60, -30], [-80, -20], [66, -70], [-56, -34], 4),
      hop: po(-10, 6, [100, 30], [-100, -30], [30, -60], [10, -70], 10),
      hit: po(-28, -18, [120, -50], [-120, 60], [36, -20], [-20, -10], 3, 0, -6),
      block: po(-6, 2, [74, 34], [62, 40], [28, -40], [-28, -20]),
      cheer: po(-2, 0, [-150, 0], [146, 0], [26, 0], [-26, 0], 10),
      cheer2: po(4, -4, [-92, -88], [92, 80], [40, -66], [-34, -34]),
      hide: po(30, 16, [50, 120], [56, 118], [58, -108], [-20, -80]),
      kdFly: po(-22, -16, [130, 40], [-140, -40], [60, -50], [10, -60], 24, -48),
      kdLie: po(0, -4, [30, -20], [150, 30], [12, -20], [-2, -8], 0, -88),
      kdBounce: po(0, -10, [70, 30], [140, 40], [40, -50], [10, -40], 8, -76),
      crouch: po(26, -12, [50, 70], [-40, -60], [58, -108], [-28, -80]),
      junoCharge: po(-12, 4, [-70, 128], [78, 70], [16, -20], [-32, -8], 0, 0, -3),
      junoZap: po(16, -10, [74, 0], [-120, -40], [44, -40], [-40, -8], 0, 0, 6),
      junoGoneA: po(4, 0, [60, 40], [-60, -40], [20, -20], [-20, -10], 10),
      junoBehind: po(-8, 4, [150, 20], [-110, -70], [30, -40], [-24, -12]),
      junoBehindZap: po(18, -10, [72, 0], [84, 0], [46, -46], [-42, -10]),
      junoGoneUp: po(6, 0, [-120, -30], [120, 30], [60, -100], [20, -90], 62),
      junoAbove: po(-6, 4, [-146, -20], [140, 20], [70, -118], [30, -100], 66),
      junoDrop: po(8, 6, [-128, -10], [120, 10], [2, -2], [64, -112], 54),
      junoCoil: po(34, -18, [-40, 100], [-60, 90], [62, -116], [-26, -90]),
      junoRise: po(2, 0, [30, 40], [-30, -40], [24, -50], [-10, -50], 34),
      junoSurge: po(-8, 2, [124, 4], [-150, -10], [10, -10], [-14, -40], 56, 0, 4),
      junoDrift: po(0, 0, [-104, -30], [104, 30], [26, -40], [-10, -50], 26),
      junoShort: po(-18, -10, [110, 80], [-100, -90], [30, -20], [-30, -12], 0, 0, -4),
      junoClapW: po(-10, 4, [120, 10], [-120, -10], [40, -76], [-10, -60], 18),
      junoClap: po(18, -10, [72, 0], [84, 0], [50, -60], [-40, -40], 16, 0, 6),
      junoDark: po(4, 24, [6, 6], [-6, -6], [8, -4], [-8, -2]),
      junoFlash: po(-4, 0, [-162, -4], [156, 4], [20, 0], [-20, 0], 8),
      junoFizzA: po(-14, 18, [120, 70], [-20, -30], [20, -30], [-24, -6]),
      junoFizzB: po(16, -20, [40, 30], [-130, -60], [34, -40], [-20, -24]),
      junoTapA: po(6, 10, [130, 110], [-30, -20], [22, -20], [-22, -8]),
      junoTapB: po(10, 16, [138, 126], [-30, -20], [22, -20], [-22, -8]),
      junoGrinGone: po(4, 8, [-56, -60], [66, 60], [22, -16], [-22, -4])
    },
    moves: {
      light: [ // a crackling arc from her fingertip
        { p: "junoCharge", t: 160, e: "io" },
        { p: "junoZap", t: 60, tool: "arc", hit: "hF" },
        { p: "junoZap", t: 90 },
        { p: "st1", t: 90, e: "io" }
      ],
      medium: [ // blinks out, comes back behind them and zaps
        { p: "junoGoneA", t: 130, e: "io", dx: 94 },
        { p: "junoBehind", t: 80, e: "out" },
        { p: "junoBehindZap", t: 50, tool: "arc", hit: "hF", push: -6 },
        { p: "junoBehindZap", t: 80 },
        { p: "junoGoneA", t: 90, e: "io", dx: -94 },
        { p: "st1", t: 70, e: "io" }
      ],
      heavy: [ // blinks out, comes back overhead and drops like a lightning bolt
        { p: "junoGoneUp", t: 140, e: "io", dx: 46 },
        { p: "junoAbove", t: 110, e: "out" },
        { p: "junoDrop", t: 60, e: "in", tool: "heel", hit: "tF", push: 12, fx: "bolt" },
        { p: "junoDrop", t: 80 },
        { p: "junoGoneA", t: 110, e: "io", dx: -52 },
        { p: "st1", t: 100, e: "io" }
      ],
      launcher: [ // power surge: coils down and shoots up in a pillar of light
        { p: "junoCoil", t: 170, e: "io" },
        { p: "junoRise", t: 110, e: "out", fx: "pillar" },
        { p: "junoSurge", t: 60, tool: "arc", hit: "hF", knock: true },
        { p: "junoSurge", t: 90 },
        { p: "junoDrift", t: 100, e: "io" },
        { p: "crouch", t: 90, e: "in" },
        { p: "st1", t: 80, e: "io" }
      ],
      blocked: [ // the guard earths her and she blows a fuse
        { p: "junoCharge", t: 170, e: "io" },
        { p: "junoZap", t: 60, tool: "arc", hit: "hF", fx: "fuse" },
        { p: "junoShort", t: 150 },
        { p: "st1", t: 120, e: "io" }
      ],
      chain: [ // front, behind, above, and a two-handed flash
        { p: "junoCharge", t: 100, e: "io" },
        { p: "junoZap", t: 50, tool: "arc", hit: "hF", push: 1 },
        { p: "junoGoneA", t: 100, e: "io", dx: 88 },
        { p: "junoBehindZap", t: 70, tool: "arc", hit: "hF", push: -1 },
        { p: "junoGoneUp", t: 100, e: "io", dx: -38 },
        { p: "junoAbove", t: 50, e: "out" },
        { p: "junoDrop", t: 60, e: "in", tool: "heel", hit: "tF", push: 1, fx: "bolt" },
        { p: "junoGoneA", t: 90, e: "io", dx: -50 },
        { p: "junoClapW", t: 80, e: "out" },
        { p: "junoClap", t: 60, tool: "both", hit: "hF", knock: true, fx: "fuse" },
        { p: "junoClap", t: 90 },
        { p: "crouch", t: 90, e: "in" },
        { p: "st1", t: 160, e: "io" }
      ],
      special: [ // everything goes dark, then the sky lights up and she strikes from three places
        { p: "junoDark", t: 180, e: "out" },
        { p: "junoFlash", t: 120, e: "out" },
        { p: "junoZap", t: 70, tool: "arc", hit: "hF", push: 1 },
        { p: "junoGoneUp", t: 120, e: "io", dx: 60, fx: "triple" },
        { p: "junoAbove", t: 180, e: "out" },
        { p: "junoDrop", t: 80, e: "in", tool: "heel", hit: "tF", knock: true, push: 14, fx: "overload" },
        { p: "junoDrop", t: 170 },
        { p: "junoGoneA", t: 110, e: "io", dx: -60 },
        { p: "st1", t: 270, e: "io" }
      ],
      stumble: [ // a loose connection: she fizzes and dims, and taps her head until the light comes back
        { p: "junoFizzA", t: 230, e: "out", fx: "fuse" },
        { p: "junoFizzB", t: 250, e: "io" },
        { p: "junoFizzA", t: 230, e: "io" },
        { p: "junoTapA", t: 150, e: "io" },
        { p: "junoTapB", t: 70, e: "in" },
        { p: "junoTapA", t: 70, e: "out" },
        { p: "st1", t: 200, e: "io" }
      ],
      hit: [{ p: "hit", t: 60 }, { p: "junoFizzB", t: 150, e: "io" }, { p: "st1", t: 160, e: "io" }],
      knockdown: [ // the sign falls and goes out
        { p: "kdFly", t: 200, dx: -14, e: "out" },
        { p: "kdLie", t: 160, dx: -10, e: "in", fx: "dust" },
        { p: "kdBounce", t: 90, dx: -4 },
        { p: "kdLie", t: 230 },
        { p: "crouch", t: 200, e: "io" },
        { p: "st1", t: 140, e: "io" }
      ],
      block: [{ p: "block", t: 120 }, { p: "block", t: 550 }, { p: "st1", t: 150, e: "io" }], // holds up a six-sided sign as a shield
      taunt: [{ p: "junoGrinGone", t: 130 }, { p: "junoGrinGone", t: 360 }, { p: "junoFlash", t: 90, e: "out" }, { p: "st1", t: 110, e: "io" }], // switches off all but her grin
      victory: [{ p: "cheer", t: 300, e: "out" }, { p: "cheer2", t: 300, e: "io" }]
    },
    // her arcs jump the gap (units from the opponent)
    stand: { light: 66, medium: 52, heavy: 46, launcher: 48, blocked: 66, chain: 50, special: 60 },
    reach: {
      light: 44,
      medium: 44,
      heavy: 44,
      launcher: 44,
      blocked: 44,
      chain: 44,
      special: 59,
      stumble: 55
    },
    effects: {
      special: ["ring"]
    },
    lines: {
      intro: ["Juno lights up the flats!", "The Neon Flicker is here."],
      medium: ["A bright jab from Juno.", "Juno flicks it on."],
      heavy: ["Juno flips the switch!", "A glowing kick!"],
      launcher: ["Up into the lights!", "Juno sends it sky high."],
      chain: ["Four flashes in a row!", "Juno blinks through the chain."],
      special: ["Lights on!", "Juno signs it in neon!"],
      stumble: ["A flicker in the wiring.", "Back to full glow.", "Lights coming back."],
      blocked: ["The guard dims it.", "That one stays dark."],
      victory: ["Brightest on the flats!", "Juno is still glowing!"],
      taunt: ["Too bright?", "Can you keep up?", "Watch the gloves!"]
    }
  };
  /* ---------- the drawing ---------- */
  var OFFISH = { junoShort: 1, kdLie: 1, kdBounce: 1 }, FIZZ = { junoFizzA: 1, junoFizzB: 1, junoTapA: 1, crouch: 1, hit: 1 };
  // how brightly she burns: 0 gone, 1 dark glass, 2 lit. Shared by the drawing and the glow round her
  function power(pose, u, t, calm, ko) {
    if (/Gone/.test(pose)) return u < 0.1 ? 2 : u < 0.28 ? 1 : 0;
    if (pose === 'junoDark') return u < 0.65 ? 1 : 2;
    if (ko || OFFISH[pose]) return !calm && Math.floor(t / 70) % 11 === 0 ? 2 : 1;
    if (FIZZ[pose] && !calm) return Math.floor(t / 180) % 2 ? 1 : 2; // slow enough to be safe to watch (under three flashes a second)
    return 2;
  }
  // a jagged line from a to b that jumps about with the clock
  function jag(a, b, n, amp, seed) {
    var out = [a], i, dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, s;
    for (i = 1; i < n; i++) { s = Math.sin(seed * 12.9 + i * 78.2) * amp * (i % 2 ? 1 : -1); s = (Math.abs(s) + amp * 0.35) * (i % 2 ? 1 : -1); out.push({ x: a.x + dx * i / n - dy / l * s, y: a.y + dy * i / n + dx / l * s }); }
    out.push(b); return out;
  }
  function turned(P) { var o = {}, n; for (n in P) o[n] = P[n] && P[n].x != null && n !== 'hv' ? { x: 2 * P.hip.x - P[n].x, y: P[n].y } : P[n]; o.hv = { x: -P.hv.x, y: P.hv.y }; return o; }
  function draw(k) {
    var C = k.C, flip = /Behind/.test(k.pose), P = flip ? turned(k.P) : k.P, T = k.tool, on = power(k.pose, k.u, k.t, k.calm, k.mood === 'ko'), low = k.low + k.cur.air - 2, i;
    var hv = P.hv, fw = flip ? { x: hv.y, y: -hv.x } : { x: -hv.y, y: hv.x }, up = k.dir(P.hip, P.chest), fr = flip ? { x: up.y, y: -up.x } : { x: -up.y, y: up.x }, tl = k.trunk.len;
    function B(f, u) { return { x: P.hip.x + fr.x * f + up.x * tl * u, y: P.hip.y + fr.y * f + up.y * tl * u }; }
    function H(f, u) { return { x: P.head.x + (fw.x * f + hv.x * u) * 1.4, y: P.head.y + (fw.y * f + hv.y * u) * 1.4 }; }
    var win = k.mood === 'win' && !k.calm && Math.floor(k.t / 260) % 2, pink = win ? C.acc : C.top, cyan = win ? C.top : C.acc, gold = C.glove, GLASS = C.legD;
    // a run of tube: dark glass behind, then the light, then its white-hot middle
    function glass(pts, w) { for (var j = 0; j < pts.length - 1; j++) k.tube(pts[j], pts[j + 1], w, w, GLASS, { g: 120 }); }
    function light(pts, w, col, far) {
      var j, c = on > 1 ? (far ? k.dark(col, 0.72) : col) : k.mix(col, '#2b1c48', 0.72);
      for (j = 0; j < pts.length - 1; j++) k[on > 1 ? 'neon' : 'line'](pts[j], pts[j + 1], w, c);
      if (on > 1 && !far && k.q) for (j = 0; j < pts.length - 1; j++) k.neon(pts[j], pts[j + 1], w * 0.36, '#ffffff');
    }
    var grin = k.pose === 'junoGrinGone' && k.u > 0.02;
    if (!on && !grin) return;
    if (on) {
      // the cable and plug she trails
      var q = B(-6, 0.06), c = [q], sway = Math.sin(k.t / 300) * 4;
      for (i = 1; i < 6; i++) c.push({ x: q.x + (flip ? 1 : -1) * i * 7.5, y: Math.min(low, q.y + Math.min(46, low - q.y) * Math.min(1, i * i / 14) + sway * 0.5) });
      k.curve(c, 4, 4, GLASS, { g: 140 }); var e = c[5], ed = flip ? 1 : -1;
      k.tube(e, k.at(e, ed * 6, -1), 8, 9, C.leg, { g: 120 }); k.line(k.at(e, ed * 10, -4), k.at(e, ed * 15, -4), 2, gold); k.line(k.at(e, ed * 10, 1), k.at(e, ed * 15, 1), 2, gold);
      // far limbs
      var sF = B(-9, 0.97), sB = B(9, 0.97), hF = B(-5, 0.02), hB = B(5, 0.02), arm = [sB, P.eB, P.hB], leg = [hB, P.kB, P.fB], ft = k.mid(P.fB, P.tB, 1.5);
      glass(leg, 8.5); glass([P.fB, ft], 8); light(leg, 3.8, cyan, 1); light([P.fB, ft], 3.8, pink, 1);
      glass(arm, 8); light(arm, 3.8, pink, 1); k.ball(P.hB, 5, GLASS); k[on > 1 ? 'glow' : 'ball'](P.hB, 3, on > 1 ? k.dark(gold, 0.8) : C.leg);
      // the body: an hourglass of tube round a lightning bolt
      var loop = [B(11, 1), B(-11, 1), B(-3.5, 0.45), B(-8, 0), B(8, 0), B(3.5, 0.45), B(11, 1)];
      k.slab(loop.slice(0, 6), GLASS, 0, 0); glass(loop, 7.5); light(loop, 3.6, pink);
      light([B(3, 0.92), B(-2.5, 0.62), B(2.5, 0.58), B(-1.5, 0.14)], 2.6, gold);
      k.tube(P.chest, P.neck, 6, 6, GLASS);
      // the head: a round sign with a zigzag crest
      var ring = [], crest = [H(6, 5), H(5, 15), H(0.5, 9.5), H(-4, 19), H(-7, 9), H(-16, 14), H(-9.5, 2)];
      for (i = 0; i <= 8; i++) ring.push(H(Math.cos(i * 0.7854) * 7.7, Math.sin(i * 0.7854) * 7.7));
      k.slab([crest[0], crest[1], crest[2]], GLASS); k.slab([crest[2], crest[3], crest[4]], GLASS); k.slab([crest[4], crest[5], crest[6]], GLASS); glass(crest, 6.5);
      k.ball(P.head, 13.4, GLASS, { g: 150 });
      light(crest, 3.6, cyan); light(ring, 3, pink);
    }
    // the face: two slanted eyes and a mouth, all light
    var ko = k.mood === 'ko', hurt = k.mood === 'hurt', face = grin ? 'win' : k.mood, E = on > 1 || grin ? '#ffffff' : '#a98fd0', put = on > 1 || grin ? k.neon : k.line;
    [4.6, -0.8].forEach(function (f, n) {
      if (ko) { put(H(f - 1.5, 3), H(f + 1.5, 0), 1.8, E); put(H(f - 1.5, 0), H(f + 1.5, 3), 1.8, E); }
      else if (face === 'win') { put(H(f - 1.8, 0.6), H(f, 2.8), 2, E); put(H(f, 2.8), H(f + 1.8, 0.6), 2, E); }
      else if (hurt) { put(H(f - 1.6, 2.8), H(f + 1.4, 1.4), 2, E); put(H(f + 1.4, 1.4), H(f - 1.6, 0), 2, E); }
      else put(H(f - 1.9, n ? 1.2 : 1.4), H(f + 1.7, n ? 0.2 : 2.6), 3, E);
    });
    if (hurt || ko) { if (on > 1) k.glow(H(2.4, -3.6), 2.6, gold); else k.ball(H(2.4, -3.6), 2.4, C.leg); }
    else if (face === 'win') { put(H(-1.4, -2.4), H(1, -4.8), 2.4, gold); put(H(1, -4.8), H(4, -4.6), 2.4, gold); put(H(4, -4.6), H(5.8, -2), 2.4, gold); }
    else put(H(0.4, -3.6), H(5, -3), 2.2, on > 1 ? gold : E);
    if (!on) return;
    // near limbs
    var nl = [hF, P.kF, P.fF], nt = k.mid(P.fF, P.tF, 1.5), na = [sF, P.eF, P.hF];
    glass(nl, 9); glass([P.fF, nt], 8.5); light(nl, 4, cyan); light([P.fF, nt], 4, pink);
    glass(na, 8.5); k.ball(P.hF, 5.6, GLASS, { g: 150 }); light(na, 4, pink); if (on > 1) k.glow(P.hF, 3.5, gold);
    // the shield: a six-sided sign held in front
    if (k.pose === 'block') {
      var o = { x: P.chest.x + 25, y: P.chest.y + 12 }, hex = [];
      for (i = 0; i < 7; i++) hex.push({ x: o.x + Math.cos(i * 1.0472 + 0.5236) * 13, y: o.y + Math.sin(i * 1.0472 + 0.5236) * 31 });
      k.over(function () { glass(hex, 7.5); }); light(hex, 4, cyan); light([k.at(o, 3, -17), k.at(o, -5, 2), k.at(o, 5, -1), k.at(o, -3, 17)], 3.4, gold);
    }
    // the arcs
    if (T) {
      var seed = Math.floor(k.t / 45), aim = { x: T.x + (flip ? 14 : 4), y: T.y }, from = T.kind === 'heel' ? [P.tF] : T.kind === 'both' ? [P.hF, P.hB] : [P.hF];
      from.forEach(function (a, n) {
        var to = k.mid(a, aim, Math.min(1, T.u)), l = Math.hypot(to.x - a.x, to.y - a.y); if (l < 4) return;
        [0, 1].forEach(function (m) { var z = jag(a, to, Math.max(3, Math.min(7, Math.round(l / 10))), m ? 4 : 7, seed + n * 3 + m * 5); for (i = 0; i < z.length - 1; i++) { if (!m) k.line(z[i], z[i + 1], 6, GLASS); } for (i = 0; i < z.length - 1; i++) k.neon(z[i], z[i + 1], m ? 1.8 : 3.4, m ? '#ffffff' : C.acc); });
        k.glow(to, 6, C.acc); k.glow(to, 3.4, '#ffffff');
      });
    }
  }
  // neon strokes straight on the stage: dark glass, colour, white middle
  function strokes(c, runs, w, col, lit) {
    c.lineCap = c.lineJoin = 'round';
    [[w * 2.2, '#170b2c'], [w, lit ? col : '#4a3470'], [w * 0.36, lit ? '#ffffff' : '#5a4484']].forEach(function (s) {
      c.lineWidth = s[0]; c.strokeStyle = s[1];
      runs.forEach(function (r) { c.beginPath(); c.moveTo(r[0], r[1]); for (var i = 2; i < r.length; i += 2) c.lineTo(r[i], r[i + 1]); c.stroke(); });
    });
  }
  function flat(pts) { var o = []; pts.forEach(function (p) { o.push(p.x, p.y); }); return o; }
  function bolt(S, x, y0, y1, col, ms, w) {
    S.own(ms, function (D, g) {
      var n = D.reduce ? 1 : Math.floor(g * 7); D.cx.globalAlpha = g < 0.6 ? 1 : (1 - g) / 0.4;
      strokes(D.cx, [flat(jag({ x: x + 10, y: y0 }, { x: x, y: y1 }, 9, 9, n + 2)), flat(jag({ x: x + 4, y: (y0 + y1) / 2 }, { x: x - 26, y: y1 }, 5, 6, n + 7))], w, col, true);
      D.glow(x, y1 - 10, 60, col, 0.8 * (1 - g));
    }, true);
  }
  // the letters of the sky sign on a 4 x 6 grid
  var ABC = { L: [[0, 0, 0, 6, 4, 6]], I: [[2, 0, 2, 6]], G: [[4, 1, 3, 0, 1, 0, 0, 1, 0, 5, 1, 6, 3, 6, 4, 5, 4, 3, 2.4, 3]], H: [[0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]], T: [[0, 0, 4, 0], [2, 0, 2, 6]],
    S: [[4, 1, 3, 0, 1, 0, 0, 1, 0, 2, 1, 3, 3, 3, 4, 4, 4, 5, 3, 6, 1, 6, 0, 5]], O: [[1, 0, 3, 0, 4, 1, 4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0]], N: [[0, 6, 0, 0, 4, 6, 4, 0]] };
  F.art = {
    draw: draw,
    // the light she throws on the air round her
    under: function (D, f, t) {
      var h = f.pts.chest, key = f.keys && f.keys[f.ki], pose = key ? key.pn : ''; if (!h || power(pose, key ? f.kt / key.t : 0, D.reduce ? 0 : t, D.reduce, f.down) < 2) return;
      D.glow(h[0], h[1], 58, f.col.top, 0.42); D.glow(h[0], h[1] + 44, 40, f.col.acc, 0.3);
    },
    fx: {
      // lightning comes down with her
      bolt: function (S, f, foe) { bolt(S, foe.x, -10, S.GY - 2, f.col.acc, 300, 4); S.dust(foe.x, 6); },
      // a pillar of light shoots up from the sand
      pillar: function (S, f, foe) {
        var x = foe.x; S.dust(x, 6); bolt(S, x, S.GY - 130, S.GY, f.col.top, 380, 5);
        S.own(420, function (D, g) { var c = D.cx, i, y; for (i = 0; i < 4; i++) { y = S.GY - ((g * 1.2 + i * 0.25) % 1) * 110; c.globalAlpha = 1 - g; c.strokeStyle = i % 2 ? '#ffffff' : f.col.acc; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 24, 6, 0, 0, 7); c.stroke(); } });
      },
      // a shower of sparks from a blown fuse
      fuse: function (S, f) {
        var h = f.pts.hF, i; for (i = 0; i < 12; i++) S.add({ k: 'sq', x: h[0], y: h[1], vx: S.rnd(-0.12, 0.12), vy: S.rnd(-0.16, 0.02), g: 0.0005, life: S.rnd(300, 560), max: 560, col: S.pick(['#fff06a', '#ffffff', f.col.acc]), sz: 2, bounce: true });
      },
      // two more of her, drawn in light, one on each side, both firing
      triple: function (S, f, foe) {
        S.own(420, function (D, g) {
          var c = D.cx, x = foe.x, y = S.GY; c.globalAlpha = g > 0.75 ? (1 - g) * 4 : 1;
          [-1, 1].forEach(function (s, n) {
            if (g < 0.08 + n * 0.12) return;
            var o = x + s * 62, col = n ? f.col.acc : f.col.top, i, ring = []; function p(a) { return a.map(function (v, j) { return j % 2 ? y + v : o - s * v; }); }
            for (i = 0; i <= 10; i++) ring.push(Math.cos(i * 0.6283) * 10, -84 + Math.sin(i * 0.6283) * 10);
            c.fillStyle = '#170b2c'; c.beginPath(); c.arc(o, y - 84, 12, 0, 7); c.fill();
            strokes(c, [p([-14, -1, -10, -22, -3, -42]), p([20, -1, 14, -20, 3, -42]), p([10, -68, -10, -68, -3, -54, -7, -42, 7, -42, 3, -54, 10, -68]), p([-8, -68, -18, -80, -24, -98]), p([8, -68, 32, -64]), p(ring), p([7, -92, 5, -106, 0, -96, -6, -110, -10, -92])], 4, col, true);
            strokes(c, [p([1, -87, 6, -84])], 2.4, '#ffffff', true);
            if (g > 0.3) strokes(c, [flat(jag({ x: o - s * 34, y: y - 64 }, { x: x + s * 6, y: y - 56 }, 4, 6, D.reduce ? 1 : Math.floor(g * 14) + n))], 3, '#fff06a', true);
            D.glow(o, y - 55, 60, col, 0.5);
          });
        }, true);
      },
      // all three strikes meet: a starburst of broken light
      overload: function (S, f, foe) {
        var x = foe.x, y = S.GY - 50; bolt(S, x, -10, S.GY - 2, f.col.acc, 420, 7); S.ring(x); S.shock(x, y); S.dust(x, 10);
        S.own(620, function (D, g) {
          var e = 1 - Math.pow(1 - g, 3), i, a, r = [], cols = [f.col.top, f.col.acc, '#fff06a']; D.cx.globalAlpha = 1 - g * g;
          for (i = 0; i < 12; i++) { a = i * 0.5236; r = [x + Math.cos(a) * (18 + e * 62), y + Math.sin(a) * (14 + e * 46), x + Math.cos(a) * (34 + e * 78), y + Math.sin(a) * (24 + e * 58)]; strokes(D.cx, [r], 4, cols[i % 3], true); }
        }, true);
      }
    },
    // the special's backdrop: the whole sky is one sign. It waits dark, then LIGHTS comes on letter by letter, then ON
    backdrop: function (D, t, f) {
      var c = D.cx, W = D.W, ki = f.ki || 0, u = f.keys && f.keys[ki] ? f.kt / f.keys[ki].t : 1, n = ki < 1 ? 0 : ki === 1 ? Math.floor(u * 6.5) : 6, full = ki >= 5, i;
      c.fillStyle = '#0d0722'; c.fillRect(-W, -60, W * 3, 212);
      c.fillStyle = '#1b1038'; for (i = 0; i < 13; i++) for (var j = -9; j < 27; j++) c.fillRect(j * 22 + (i % 2) * 11, i * 12 - 4, 20, 10);
      function word(s, x, y, sx, sy, gap, w, col, lit) {
        s.split('').forEach(function (ch, m) {
          var ok = m < lit && (D.reduce || Math.floor(t / 80 + m * 5) % 29 !== 0), ox = x + m * gap;
          strokes(c, ABC[ch].map(function (r) { return r.map(function (v, q) { return q % 2 ? y + v * sy : ox + v * sx; }); }), w, col, ok); if (ok) D.glow(ox + 2 * sx, y + 3 * sy, sy * 6, col, 0.4);
        });
      }
      word('LIGHTS', 58, 26, 8, 6.5, 48, 5, '#ff4fcf', n);
      word('ON', 134, 80, 15, 10, 78, 8, '#4dffe6', full ? 2 : 0);
      [-1, 1].forEach(function (s) { var x = W / 2 + s * 130; strokes(c, [[x + 14, 78, x - 10, 108, x + 10, 104, x - 12, 142]], 5, '#fff06a', ki >= 2); });
      for (i = 0; i < 46; i++) { var lit = ki >= 2 && (D.reduce || (i + Math.floor(t / 110)) % 3), bx = 20 + (i % 23) * 15.6; c.fillStyle = lit ? '#ffffff' : '#4a3470'; c.beginPath(); c.arc(bx, i < 23 ? 12 : 150, 2.6, 0, 7); c.fill(); }
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).juno = F;
})(this);
