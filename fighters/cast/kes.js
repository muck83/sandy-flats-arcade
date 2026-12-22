/* Integer Fighters: Kes Vane. Plain data (the format is described in fighters/roster.js).
   A wiry scout with kite wings strapped along the arms: a bent arm folds its wing, a straight arm snaps it open. */
(function (root) {
  'use strict';
  function po(lean, head, aF, aB, lF, lB, air, rot, sx) { return { lean: lean, head: head, aF: aF, aB: aB, lF: lF, lB: lB, air: air || 0, rot: rot || 0, sx: sx || 0 }; }
  var F = {
    key: "kes",
    cpu: false,
    name: "Kes Vane",
    title: "the Wind Scout",
    special: "CROSSWIND SKIP",
    dance: ["up", "right", "up", "left"],
    style: "Acrobat",
    build: { shoulders: 1.15, hips: 0.8, belly: 0, chest: 0, neck: 0.8 },
    len: { th: 15, sh: 15, tor: 20, neck: 3, head: 7.5, ua: 14, fa: 13, foot: 6 },
    w: { th: 6, sh: 5, ua: 4, fa: 4, tor: 12, glove: 3 },
    col: { out: "#140c1c", skin: "#b9784a", skinD: "#83442a", top: "#19c5af", topD: "#116860", leg: "#2c3f86", legD: "#140c1c", shoe: "#fff6d3", glove: "#ffd75e", hair: "#140c1c", acc: "#ff495b" },
    features: { hair: { style: "spikes" }, headwear: { style: "band" }, trail: { style: "scarf" }, torso: { style: "vest" } },
    po: {
      st1: po(10, -8, [-62, -52], [74, 50], [34, -62], [-14, -48], 8),
      st2: po(6, -4, [-44, -40], [56, 40], [26, -46], [-8, -34], 13),
      dash: po(62, -44, [-96, -8], [40, 6], [-58, -14], [-72, -8], 20),
      hop: po(-16, 10, [-100, -10], [120, 10], [30, -70], [6, -60], 22),
      hit: po(-30, -14, [-66, -30], [96, 50], [46, -30], [20, -40], 8, 0, -6),
      block: po(4, -4, [60, 100], [52, 110], [34, -66], [-18, -52], 0),
      cheer: po(-4, 2, [-128, -6], [128, 6], [18, -40], [-12, -30], 32),
      cheer2: po(4, -4, [-62, -14], [62, 14], [30, -64], [-4, -58], 20),
      hide: po(30, 16, [40, 118], [48, 120], [58, -108], [-20, -80], 0),
      kdFly: po(-24, -20, [-80, -20], [130, 20], [50, -30], [20, -44], 26, -46),
      kdLie: po(0, -4, [24, 8], [146, 14], [10, -6], [-4, -12], 0, -88),
      kdBounce: po(0, -10, [60, 20], [140, 20], [34, -30], [14, -30], 9, -78),
      crouch: po(30, -12, [-40, -80], [40, 90], [58, -104], [-20, -80], 0),
      kesCock: po(-6, 0, [-40, -118], [58, 60], [40, -66], [-20, -40], 10),
      kesSlap: po(24, -14, [66, 0], [-100, -10], [46, -50], [-46, -30], 12, 0, 4),
      kesCockB: po(2, -2, [30, 80], [-30, -110], [30, -60], [-20, -50], 14),
      kesSlapB: po(28, -16, [-110, -10], [66, 0], [30, -60], [-50, -30], 14, 0, 6),
      kesRear: po(-20, 12, [-116, 0], [152, 0], [36, -70], [4, -60], 26),
      kesBuffet: po(20, -12, [78, 0], [58, 0], [24, -50], [-34, -40], 16),
      kesTumble: po(-46, 0, [-70, -60], [130, 50], [64, -40], [30, -50], 22),
      kesSet: po(40, -20, [-60, -40], [-40, -30], [56, -96], [-28, -66], 0),
      kesLoopA: po(10, 10, [-88, 0], [88, 0], [-10, -14], [-22, -10], 54, -150),
      kesLoopB: po(-8, 14, [-88, 0], [88, 0], [40, -40], [20, -50], 60, -300),
      kesTalon: po(-34, 20, [-86, 0], [150, 0], [88, 0], [76, -8], 34, -360, 2),
      kesHome: po(10, -8, [-62, -52], [74, 50], [34, -62], [-14, -48], 8, -360),
      kesThermal: po(4, 0, [-34, 0], [30, 0], [16, -50], [-8, -40], 34),
      kesPeak: po(-8, 4, [118, 0], [-128, 0], [40, -70], [-10, -30], 54, 0, 6),
      kesFloat: po(0, 0, [-104, -4], [104, 4], [16, -30], [-10, -24], 30),
      kesSoar: po(-10, 6, [-108, 0], [112, 0], [10, -24], [-10, -20], 56),
      kesSwoop: po(74, -48, [22, 0], [-128, 0], [-74, -6], [-84, -4], 30),
      kesZoom: po(48, -34, [-76, 0], [30, 0], [-42, -10], [-56, -6], 56),
      kesBack: po(76, -50, [-70, 0], [34, 0], [-76, -6], [-86, -4], 74),
      kesStoop: po(-14, 10, [-150, -40], [160, 40], [60, -80], [40, -80], 58),
      kesBomb: po(-30, 20, [-120, 0], [170, 0], [52, 0], [40, -8], 14),
      kesInsideA: po(-16, 16, [-104, -8], [112, 8], [30, -30], [-6, -44], 0),
      kesInsideB: po(16, -14, [-118, -8], [100, 8], [10, -44], [-24, -20], 4),
      kesShake: po(26, 6, [-30, -110], [30, 110], [50, -96], [-20, -70], 0),
      kesLounge: po(-72, 40, [-158, -80], [150, 96], [84, -26], [70, 16], 34),
      kesLounge2: po(-72, 34, [-158, -80], [150, 96], [84, -6], [70, -20], 40)
    },
    moves: {
      light: [ // wing slap: one wing snaps open like a fan
        { p: "kesCock", t: 170, e: "io" },
        { p: "kesSlap", t: 60, tool: "wing", hit: "hF" },
        { p: "kesSlap", t: 80 },
        { p: "st1", t: 90, e: "io" }
      ],
      medium: [ // wing buffet: rears up and claps both wings, and the gust flies
        { p: "kesRear", t: 180, e: "io" },
        { p: "kesBuffet", t: 50, e: "in" },
        { p: "kesBuffet", t: 120, shot: "buffet", hit: "hF" },
        { p: "st1", t: 150, e: "io" }
      ],
      heavy: [ // loops the loop and comes out of it with both feet
        { p: "kesSet", t: 90, e: "io" },
        { p: "kesLoopA", t: 130, e: "out", dx: 2 },
        { p: "kesLoopB", t: 120, e: "lin", dx: 2 },
        { p: "kesTalon", t: 70, e: "in", dx: 6, hit: "tF", push: 12, fx: "puffs" },
        { p: "kesTalon", t: 70 },
        { p: "kesHome", t: 120, e: "io" }
      ],
      launcher: [ // rides a thermal: a whirlwind lifts both of them
        { p: "crouch", t: 160, e: "io" },
        { p: "kesThermal", t: 120, e: "out", fx: "thermal" },
        { p: "kesPeak", t: 70, tool: "wing", hit: "hF", knock: true },
        { p: "kesPeak", t: 90 },
        { p: "kesFloat", t: 130, e: "io" },
        { p: "st1", t: 130, e: "io" }
      ],
      blocked: [ // the gust bounces off the guard and blows him back
        { p: "kesRear", t: 170, e: "io" },
        { p: "kesBuffet", t: 50, e: "in" },
        { p: "kesBuffet", t: 110, shot: "buffet", hit: "hF" },
        { p: "kesTumble", t: 90, dx: -10 },
        { p: "st1", t: 80, e: "io" }
      ],
      chain: [ // left wing, right wing, buffet, loop the loop
        { p: "kesCock", t: 110, e: "io" },
        { p: "kesSlap", t: 60, tool: "wing", hit: "hF", push: 1 },
        { p: "kesCockB", t: 90, e: "io" },
        { p: "kesSlapB", t: 60, tool: "wingB", hit: "hB", push: 1 },
        { p: "kesRear", t: 130, e: "io" },
        { p: "kesBuffet", t: 40, e: "in" },
        { p: "kesBuffet", t: 80, shot: "buffet", hit: "hF", push: 1 },
        { p: "kesLoopA", t: 110, e: "out", dx: 3 },
        { p: "kesLoopB", t: 90, e: "lin", dx: 3 },
        { p: "kesTalon", t: 70, e: "in", dx: 6, hit: "tF", knock: true, fx: "puffs" },
        { p: "kesTalon", t: 90 },
        { p: "kesHome", t: 170, e: "io" }
      ],
      special: [ // rides the crosswind: swoops through, sweeps back overhead, then dive-bombs
        { p: "crouch", t: 140, e: "io" },
        { p: "kesSoar", t: 190, e: "out", dx: -6, fx: "crosswind" },
        { p: "kesSwoop", t: 140, e: "in", dx: 44, tool: "wing", hit: "hF", push: 1 },
        { p: "kesZoom", t: 110, e: "lin", dx: 40 },
        { p: "kesBack", t: 160, e: "io", dx: -62 },
        { p: "kesStoop", t: 70, e: "io" },
        { p: "kesBomb", t: 90, e: "in", dx: 6, hit: "tF", knock: true, push: 16, fx: "gale" },
        { p: "kesBomb", t: 160 },
        { p: "st1", t: 240, e: "io" }
      ],
      stumble: [ // the wind turns his wings inside out like an old umbrella
        { p: "kesInsideA", t: 240, e: "out" },
        { p: "kesInsideB", t: 260, e: "io" },
        { p: "kesInsideA", t: 260, e: "io" },
        { p: "kesShake", t: 220, e: "io" },
        { p: "st1", t: 220, e: "io" }
      ],
      hit: [{ p: "hit", t: 70 }, { p: "kesTumble", t: 140, e: "io" }, { p: "st1", t: 160, e: "io" }],
      knockdown: [ // the kite falls out of the sky
        { p: "kdFly", t: 190, dx: -16, e: "out" },
        { p: "kdLie", t: 160, dx: -10, e: "in", fx: "dust" },
        { p: "kdBounce", t: 100, dx: -4 },
        { p: "kdLie", t: 230 },
        { p: "crouch", t: 200, e: "io" },
        { p: "st1", t: 140, e: "io" }
      ],
      block: [{ p: "block", t: 120 }, { p: "block", t: 560 }, { p: "st1", t: 140, e: "io" }], // shuts both wings into a kite shield
      taunt: [{ p: "kesLounge", t: 200, e: "io" }, { p: "kesLounge2", t: 160, e: "io" }, { p: "kesLounge", t: 150, e: "io" }, { p: "st1", t: 180, e: "io" }], // lies back on the breeze
      victory: [{ p: "cheer", t: 300, e: "io" }, { p: "cheer2", t: 300, e: "io" }]
    },
    // his gusts and wing tips reach further than his feet (units from the opponent)
    stand: { light: 50, medium: 74, launcher: 44, blocked: 74 },
    reach: {
      light: 43,
      medium: 43,
      heavy: 43,
      launcher: 43,
      blocked: 43,
      chain: 43,
      special: 50,
      stumble: 55
    },
    effects: {
      special: ["tornado"]
    },
    lines: {
      intro: ["Wind from the west!", "Kes has the kite line clear."],
      medium: ["Kes cuts across.", "A cross on the breeze!"],
      heavy: ["Kes kicks up sand.", "A gust from Kes!"],
      launcher: ["Up on the wind!", "Kes finds a thermal."],
      chain: ["Four gusts in a row!", "Kes rides the whole chain."],
      special: ["Kes skips through a twister!", "Crosswind on the flats!"],
      stumble: ["The scarf is free.", "Feet steady again.", "Catch the next breeze."],
      blocked: ["The wind meets a wall.", "That guard holds."],
      victory: ["Best wind all week!", "Clear skies!"],
      taunt: ["Race a cloud?", "Feel that breeze?", "Kites up!"]
    }
  };
  /* ---------- the drawing ---------- */
  var GOGGLES = { dash: 1, kesSet: 1, kesLoopA: 1, kesLoopB: 1, kesTalon: 1, kesSwoop: 1, kesZoom: 1, kesBack: 1, kesStoop: 1, kesBomb: 1 };
  var DOWN = { kdLie: 1, kdBounce: 1, kdFly: 1 };
  // the skeleton's points turned to face the other way, for the pass back over the opponent
  function turned(P) { var o = {}, n; for (n in P) o[n] = P[n] && P[n].x != null && n !== 'hv' ? { x: 2 * P.hip.x - P[n].x, y: P[n].y } : P[n]; o.hv = { x: -P.hv.x, y: P.hv.y }; return o; }
  /* One kite wing on an arm: spar along the arm and past the hand, three panels hanging from it. open 0..1; side 1, or -1
     when blown inside out; aim: where the tip strikes. */
  function wing(k, S, E, H, open, ref, side, near, aim, floor) {
    var C = k.C, f = near ? 1 : 0.68, a = k.dir(k.mid(S, E, 0.5), H), T = k.along(H, a, 6 + 27 * open), c = (11 + 27 * open) * (side < 0 ? 0.62 : 1), i;
    if (aim) T = k.mid(T, aim, aim.u);
    a = k.dir(S, T); var p = { x: -a.y, y: a.x }; if (p.x * ref.x + p.y * ref.y < 0) p = { x: a.y, y: -a.x }; p = { x: p.x * side, y: p.y * side };
    function hang(q, d, back) { return { x: q.x + p.x * d - a.x * (back || 0), y: q.y + p.y * d - a.y * (back || 0) }; }
    var q1 = hang(H, c * 0.82, -3), q2 = hang(E, c * 1.12, 0), q3 = hang(S, c * 0.86, 0), n1 = hang(k.mid(H, T, 0.55), c * 0.3, 0), n2 = hang(k.mid(E, H, 0.5), c * 0.74, 0), n3 = hang(k.mid(S, E, 0.5), c * 0.78, 0), all = [T, q1, q2, q3, n1, n2, n3];
    for (i = 0; i < all.length; i++) all[i].y = Math.min(all[i].y, floor);
    var A = k.dark(C.acc, f), W = k.dark(C.shoe, f), G = k.dark(C.glove, f), nx = p.x * 0.35, ny = p.y * 0.35;
    k.slab([S, E, q2, n3, q3], A, nx - 0.2, ny + 0.1);
    k.slab([E, H, q1, n2, q2], W, nx, ny - 0.15);
    k.slab([H, T, n1, q1], A, nx + a.x * 0.45, ny - 0.35);
    k.line(E, q2, 1.8, G); k.line(H, q1, 1.8, G);
    k.curve([S, E, H, T], near ? 5 : 4.4, 2.4, G, { g: 90 });
    k.ball(H, 3.2, k.dark(C.skin, f));
  }
  function draw(k) {
    var C = k.C, flip = k.pose === 'kesBack' || k.pose === 'kesStoop' && k.u < 0.4, P = flip ? turned(k.P) : k.P, c = k.cur, T = k.tool, low = k.low + c.air - 1, i;
    var up = k.dir(P.hip, P.chest), fr = flip ? { x: up.y, y: -up.x } : { x: -up.y, y: up.x }, hv = P.hv, fw = flip ? { x: hv.y, y: -hv.x } : { x: -hv.y, y: hv.x }, tl = k.trunk.len;
    function B(f, u) { return { x: P.hip.x + fr.x * f + up.x * tl * u, y: P.hip.y + fr.y * f + up.y * tl * u }; }
    function H(f, u) { return { x: P.head.x + (fw.x * f + hv.x * u) * 1.4, y: P.head.y + (fw.y * f + hv.y * u) * 1.4 }; }
    var down = DOWN[k.pose], shield = k.pose === 'block' || k.pose === 'hide', inside = k.pose === 'kesInsideA' || k.pose === 'kesInsideB' ? -1 : 1, ref = { x: -up.x - fr.x * 0.35, y: -up.y - fr.y * 0.35 };
    var oF = 1 - Math.min(1, Math.abs(c.aF[1]) / 105), oB = 1 - Math.min(1, Math.abs(c.aB[1]) / 105);
    // the kite's tail streams out behind him, with bows on it
    var pts = [B(-4, 0.12)], fast = k.pose === 'dash' || k.move === 'special', sgn = flip ? 1 : -1, ang, q;
    for (i = 1; i < 8; i++) {
      ang = (down ? 0.15 : fast ? 0.05 : 0.42 - i * 0.07) + Math.sin(k.t / 210 - i * 0.95) * (0.18 + i * 0.05); q = pts[i - 1];
      pts.push({ x: q.x + sgn * Math.cos(ang) * 8.5, y: Math.min(low, q.y + Math.sin(ang) * 8.5) });
    }
    k.curve(pts, 2.6, 1.8, C.shoe);
    [3, 5, 7].forEach(function (n, j) {
      var o = pts[n], d = k.dir(pts[n - 1], o), col = j % 2 ? C.top : C.acc;
      [-1, 1].forEach(function (s) { k.slab([o, k.along(o, d, -5, 5.5 * s), k.along(o, d, 3.5, 6 * s)], col, 0, s * 0.4); });
    });
    // far wing, far leg
    var sB = B(3, 0.97), sF = B(-2, 0.95);
    if (!shield) wing(k, sB, P.eB, P.hB, oB, ref, inside, false, T && T.kind === 'wingB' ? T : null, low);
    var dk = k.dark(C.leg, 0.66);
    k.tube(P.hip, P.kB, 8, 6, dk); k.tube(P.kB, P.fB, 6, 4.5, dk); k.tube(P.fB, k.mid(P.fB, P.tB, 1.35), 6, 3, k.dark(C.shoe, 0.7));
    // wiry body: a short vest with a strap across it and a pale sash
    k.tube(B(0, 0.05), B(0, 0.3), 10, 11, C.leg);
    k.tube(B(0, 0.34), B(0.5, 0.9), 11.5, 16, C.top, { g: 40 });
    k.line(B(-6, 0.95), B(6, 0.4), 2.6, C.shoe);
    k.tube(B(-5, 0.27), B(5, 0.27), 4.6, 4.6, C.glove);
    k.tube(B(0.5, 1), P.neck, 6, 5.5, C.skinD);
    // head: a close hood with a swept crest, and a peak like a small beak
    var dive = GOGGLES[k.pose] || flip;
    function crest(f, u) { var q = H(f, u); q.y = Math.min(q.y, low); return q; }
    k.slab([H(-1, 8), crest(-19, 12), H(-6, 4)], C.acc, -0.2, -0.5); k.slab([H(-4, 6), crest(-20, 4.5), H(-6.5, 0)], C.top, -0.3, -0.2); k.slab([H(-5, 2), crest(-16, -2.5), H(-5, -4)], C.acc, -0.3, 0.3);
    k.ball(H(-0.6, 0.6), 11.4, C.top, { g: 50 });
    k.egg(H(1.8, -1.2), 8.6, 9.2, k.headDeg, C.skin);
    if (!dive) k.face({ f: 3.8, u: 0 });
    else { var m = H(5.4, -5); k.line(H(3, -4.6), H(7, -4.2), 1.8, C.out); if (k.mood === 'win') k.line(m, H(7, -3), 1.8, '#ffffff'); }
    // goggles: up on the hood, or pulled down for a dive
    var g = dive ? 0.2 : 5.6;
    k.line(H(-7, g + 0.4), H(6, g), 3, C.out); k.tube(H(3, g), H(6.6, g), 7.5, 7.5, C.glove, { g: 160 }); k.glow(H(5.4, g), 2.5, dive ? '#e8fcff' : '#7fd8ff');
    if (!dive) k.slab([H(5, 4), H(14, 2.4), H(6, 1.8)], C.glove, 0.2, -0.6);
    // near leg
    k.tube(P.hip, P.kF, 9, 6.5, C.leg); k.tube(P.kF, P.fF, 6.5, 5, C.leg); k.tube(k.mid(P.kF, P.fF, 0.72), P.fF, 6.6, 6.6, C.acc); k.tube(P.fF, k.mid(P.fF, P.tF, 1.45), 7, 3, C.shoe, { g: 60 });
    // near wing, or both wings shut into a kite-shaped shield
    if (shield) k.over(function () {
      var o = { x: P.chest.x + 19, y: P.chest.y + 14 }, t = k.at(o, -3, -31), b = k.at(o, -3, Math.min(42, low - o.y)), l = k.at(o, -19, -4), r = k.at(o, 15, -4);
      k.slab([t, r, o], C.acc, 0.55, -0.5); k.slab([t, o, l], C.shoe, -0.2, -0.5); k.slab([o, r, b], C.shoe, 0.5, 0.2); k.slab([l, o, b], C.acc, -0.3, 0.3);
      k.tube(t, b, 3.2, 3.2, C.glove, { g: 90 }); k.tube(l, r, 3.2, 3.2, C.glove, { g: 90 }); k.ball(k.at(o, 0, -4), 3.6, C.skin);
    });
    else k.over(function () { wing(k, sF, P.eF, P.hF, oF, ref, inside, true, T && T.kind === 'wing' ? T : null, low); });
  }
  // a kite in the sky, for the backdrop
  function kite(c, x, y, s, a, u, v) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
    [[u, 0, -12, 8, -2, 0, -2], [v, 0, -12, 0, -2, -8, -2], [v, 8, -2, 0, 14, 0, -2], [u, 0, -2, 0, 14, -8, -2]].forEach(function (q) { c.fillStyle = q[0]; c.beginPath(); c.moveTo(q[1], q[2]); c.lineTo(q[3], q[4]); c.lineTo(q[5], q[6]); c.fill(); });
    c.strokeStyle = '#fff6d3'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 14); c.quadraticCurveTo(8, 20, 0, 26); c.quadraticCurveTo(-8, 32, 0, 38); c.stroke(); c.restore();
  }
  F.art = {
    draw: draw,
    shots: {
      // the buffet: three tall crescents of air
      buffet: function (D, x, y, dir, col) {
        var c = D.cx; c.lineCap = 'round';
        [[0, 19, 4, '#ffffff'], [8, 15, 3.4, col], [16, 10, 2.6, '#fff6d3']].forEach(function (q) { c.strokeStyle = q[3]; c.lineWidth = q[2]; c.beginPath(); c.moveTo(x - dir * (q[0] + 9), y - q[1]); c.quadraticCurveTo(x - dir * (q[0] - 9), y, x - dir * (q[0] + 9), y + q[1]); c.stroke(); });
      }
    },
    fx: {
      puffs: function (S, f, foe) { S.dust(foe.x, 6, f.face); },
      // a whirlwind climbs under the opponent
      thermal: function (S, f, foe) {
        var x = foe.x; S.dust(x, 8);
        S.own(520, function (D, g) {
          var c = D.cx, i, r, y, h = Math.min(1, g * 2.4); c.lineCap = 'round';
          for (i = 0; i < 7; i++) { y = S.GY - 2 - i * 15 * h; r = 9 + i * 4.5; c.globalAlpha = (1 - g) * 0.95; c.strokeStyle = i % 2 ? '#ffffff' : f.col.top; c.lineWidth = 4 - i * 0.25; c.beginPath(); c.ellipse(x + Math.sin(i + g * 12) * 3, y, r, r * 0.28, 0, g * 16 + i, g * 16 + i + 4.4); c.stroke(); }
        });
      },
      // two winds cross over the arena
      crosswind: function (S, f) {
        S.own(620, function (D, g) {
          var c = D.cx, i, s, x, y; c.lineCap = 'round'; c.globalAlpha = Math.sin(Math.PI * Math.min(1, g * 1.1));
          for (i = 0; i < 10; i++) { s = i % 2 ? 1 : -1; x = S.W / 2 + s * (g * 420 - 210 - (i * 37) % 90); y = 50 + i * 12; c.strokeStyle = i % 3 ? '#ffffff' : f.col.top; c.lineWidth = 1.5 + i % 3; c.beginPath(); c.moveTo(x - s * 60, y - 12); c.quadraticCurveTo(x, y + 6, x + s * 26, y); c.stroke(); }
        });
      },
      // the dive-bomb: a ring of wind bursts outwards and the sand flies
      gale: function (S, f, foe) {
        var x = foe.x; S.dust(x, 12); S.ring(x);
        S.own(700, function (D, g) {
          var c = D.cx, e = 1 - Math.pow(1 - g, 3), i, a, r; c.lineCap = 'round'; c.globalAlpha = 1 - g;
          for (i = 0; i < 3; i++) { r = 14 + e * (52 + i * 22); c.strokeStyle = i === 1 ? f.col.top : '#ffffff'; c.lineWidth = 5 - i; c.beginPath(); c.ellipse(x, S.GY - 4 - i * 9 * e, r, r * 0.26, 0, i * 2 + g * 5, i * 2 + g * 5 + 4.6); c.stroke(); }
          for (i = 0; i < 9; i++) { a = -Math.PI * (i + 0.5) / 9; r = 20 + e * 70; c.strokeStyle = i % 2 ? '#ffe2a0' : '#ffffff'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + Math.cos(a) * r, S.GY - 6 + Math.sin(a) * r * 0.8); c.lineTo(x + Math.cos(a) * (r + 14), S.GY - 6 + Math.sin(a) * (r + 14) * 0.8); c.stroke(); }
        }, true);
      }
    },
    // the special's backdrop: a clear high sky, two rivers of wind crossing in an X, and kites riding them
    backdrop: function (D, t) {
      var c = D.cx, W = D.W, i, s, u, x, y, g = c.createLinearGradient(0, 0, 0, 170);
      g.addColorStop(0, '#0b3f6b'); g.addColorStop(0.6, '#138f9c'); g.addColorStop(1, '#8fe3c4'); c.fillStyle = g; c.fillRect(-W, -60, W * 3, 212);
      c.lineCap = 'round';
      [-1, 1].forEach(function (s) {
        for (i = 0; i < 6; i++) { c.strokeStyle = ['#ffffff', '#c8fff2', '#5fd6d0'][i % 3]; c.lineWidth = [9, 5, 3][i % 3]; c.globalAlpha = i % 3 ? 0.8 : 0.55; y = i * 13 - 30; c.beginPath(); c.moveTo(W / 2 - s * 260, 6 + y); c.bezierCurveTo(W / 2 - s * 90, 14 + y, W / 2 + s * 40, 120 + y, W / 2 + s * 260, 128 + y); c.stroke(); }
        c.globalAlpha = 1;
      });
      for (i = 0; i < 8; i++) { s = i % 2 ? 1 : -1; u = (t / 2600 + i * 0.27) % 1; x = W / 2 + s * (u * 460 - 230); y = 22 + u * 78 + Math.sin(u * 9 + i) * 10; c.globalAlpha = 0.85; kite(c, x, y, 0.6 + (i % 3) * 0.35, s * 0.5 + Math.sin(u * 14 + i) * 0.2, i % 3 ? '#ff495b' : '#ffd75e', i % 3 ? '#fff6d3' : '#253568'); }
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).kes = F;
})(this);
