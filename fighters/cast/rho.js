/* Integer Fighters: Rhonda Rivet. Plain data (the format is described in fighters/roster.js).
   A small woman harnessed between two enormous hydraulic arms: she stands, walks and strikes on them. */
(function (root) {
  'use strict';
  function po(lean, head, aF, aB, lF, lB, air, rot, sx) { return { lean: lean, head: head, aF: aF, aB: aB, lF: lF, lB: lB, air: air || 0, rot: rot || 0, sx: sx || 0 }; }
  var F = {
    key: "rho",
    cpu: false,
    name: "Rhonda Rivet",
    title: "the Yard Boss",
    special: "YARD AFTERSHOCK",
    dance: ["down", "up", "down", "left"],
    style: "Grappler",
    build: { shoulders: 1.75, hips: 1.05, belly: 0.2, chest: 0.7, neck: 1.5 },
    len: { th: 12, sh: 12, tor: 19, neck: 4, head: 8, ua: 17, fa: 27, foot: 6 },
    w: { th: 11, sh: 10, ua: 9, fa: 10, tor: 20, glove: 5.2 },
    col: { out: "#140c1c", skin: "#f0c39a", skinD: "#b97350", top: "#ff8520", topD: "#a94810", leg: "#553063", legD: "#241430", shoe: "#83ebff", glove: "#dcf03c", hair: "#6b2436", acc: "#8befff" },
    features: { hair: { style: "bun" }, headwear: { style: "goggles" }, trail: { style: "none" }, torso: { style: "bib" } },
    po: {
      st1: po(4, -2, [98, -90], [-112, 98], [24, -34], [-24, -14]),
      st2: po(7, -3, [90, -80], [-106, 92], [30, -46], [-28, -24]),
      dash: po(24, -14, [44, -30], [-10, 34], [64, -84], [-6, -96]),
      hop: po(-8, 4, [30, -10], [-20, 30], [60, -80], [40, -80], 6),
      hit: po(-24, -14, [96, -30], [-80, 40], [36, -30], [-26, -8], 0, 0, -7),
      block: po(-4, 4, [78, 100], [66, 112], [28, -46], [-28, -24]),
      cheer: po(-4, 0, [-146, -10], [146, 12], [24, -20], [-24, -6], 8),
      cheer2: po(2, -2, [-100, -70], [100, 66], [34, -50], [-32, -26]),
      hide: po(18, 14, [80, 90], [70, 100], [50, -96], [-26, -70]),
      kdFly: po(-20, -12, [120, 10], [-150, -30], [50, -40], [20, -50], 24, -48),
      kdLie: po(0, -4, [52, -40], [140, 84], [14, -20], [2, -10], 0, -88),
      kdBounce: po(0, -10, [80, -30], [130, 70], [40, -50], [20, -40], 8, -76),
      crouch: po(20, -10, [100, -84], [-108, 72], [54, -98], [-28, -72]),
      rhoCock: po(-10, 4, [-34, 112], [-130, 104], [16, -26], [-32, -14], 0, 0, -4),
      rhoPunch: po(18, -10, [66, 6], [-140, 96], [44, -44], [-44, -12], 0, 0, 7),
      rhoCockB: po(-4, 0, [130, -110], [-44, 112], [30, -36], [-28, -14]),
      rhoPunchB: po(22, -12, [-120, 96], [62, 6], [46, -46], [-46, -14], 0, 0, 9),
      rhoJar: po(-22, -8, [128, 40], [-110, 90], [36, -36], [-30, -6], 6, 0, -6),
      rhoReach: po(8, -6, [112, -20], [60, 64], [38, -56], [-34, -30]),
      rhoClamp: po(18, -10, [100, -56], [92, -34], [46, -48], [-44, -14], 0, 0, 4),
      rhoSqueeze: po(4, 6, [112, -44], [98, -24], [34, -40], [-36, -16], 0, 0, 2),
      rhoShove: po(22, -12, [62, 30], [60, 26], [52, -48], [-50, -14], 0, 0, 1),
      rhoDip: po(32, -14, [50, -20], [40, -10], [58, -104], [-34, -70]),
      rhoHoist: po(-6, 2, [204, -4], [172, 4], [28, -26], [-28, -8], 4),
      rhoSlam: po(40, -18, [22, 0], [14, 4], [58, -78], [-46, -30], 0, 0, 0),
      rhoScoop: po(28, -14, [40, 10], [34, 16], [54, -86], [-40, -44], 0, 0, -3),
      rhoWindBack: po(-24, 12, [236, 10], [208, 12], [40, -24], [-34, -14], 0, 0, -6),
      rhoToss: po(24, -14, [88, 6], [96, 8], [62, -70], [-40, -40], 18, 0, -3),
      rhoHoistJ: po(-6, 2, [204, -4], [172, 4], [54, -100], [30, -96], 40),
      rhoDrop: po(36, -16, [38, 0], [30, 4], [60, -96], [-20, -80], 14, 0, -1),
      rhoLand: po(26, -12, [40, -10], [-30, 40], [58, -104], [-34, -72]),
      rhoWide: po(-8, 0, [-140, -20], [140, 20], [30, -26], [-30, -10]),
      rhoLoad: po(28, -12, [-60, 40], [-70, 40], [58, -108], [-34, -80]),
      rhoSky: po(-10, 6, [228, -66], [150, 40], [56, -110], [30, -100], 50),
      rhoPound: po(46, -20, [0, -4], [-6, 0], [66, -110], [-30, -84], 0, 0, 4),
      rhoQuake: po(40, -20, [8, -2], [2, 0], [60, -96], [-36, -66], 0, 0, 3),
      rhoLimpA: po(14, -8, [6, -8], [-120, 96], [30, -40], [-30, -20]),
      rhoLimpB: po(-10, 14, [22, -6], [-112, 86], [20, -30], [-26, -10]),
      rhoBang: po(8, 8, [30, -20], [150, 20], [30, -40], [-30, -20]),
      rhoBang2: po(20, 6, [40, -34], [70, -20], [36, -50], [-32, -26]),
      rhoLift: po(-4, 4, [34, -18], [-34, 26], [74, -40], [58, -30]),
      rhoLift2: po(-4, -4, [34, -18], [-34, 26], [74, -84], [58, -84])
    },
    moves: {
      light: [ // piston punch: the claw shoots out on its ram
        { p: "rhoCock", t: 160, e: "io" },
        { p: "rhoPunch", t: 60, tool: "ram", hit: "hF" },
        { p: "rhoPunch", t: 90 },
        { p: "st1", t: 90, e: "io" }
      ],
      medium: [ // the crusher: clamps both claws on, squeezes, shoves away
        { p: "rhoReach", t: 120, e: "io" },
        { p: "rhoClamp", t: 60, dx: 2, hit: "hF", grab: true, push: 1 },
        { p: "rhoSqueeze", t: 100, e: "io" },
        { p: "rhoShove", t: 60, hit: "hB", throw: 12, fx: "steam" },
        { p: "rhoShove", t: 70 },
        { p: "st1", t: 90, e: "io" }
      ],
      heavy: [ // forklift: picks up, lifts overhead, slams down
        { p: "rhoDip", t: 100, e: "io" },
        { p: "rhoClamp", t: 60, dx: 2, hit: "hF", grab: true, push: 1 },
        { p: "rhoHoist", t: 150, e: "io" },
        { p: "rhoSlam", t: 80, e: "io" },
        { p: "rhoSlam", t: 40, hit: "hF", throw: 14, fx: "thump" },
        { p: "rhoSlam", t: 70 },
        { p: "st1", t: 100, e: "io" }
      ],
      launcher: [ // the catapult: scoops up, swings right back, hurls
        { p: "rhoDip", t: 140, e: "io" },
        { p: "rhoScoop", t: 70, dx: 2, hit: "hF", grab: true, push: 1 },
        { p: "rhoWindBack", t: 150, e: "io" },
        { p: "rhoToss", t: 80, e: "io", dx: 6 },
        { p: "rhoToss", t: 40, hit: "hF", knock: true, fx: "steam" },
        { p: "rhoToss", t: 80 },
        { p: "st1", t: 140, e: "io" }
      ],
      blocked: [ // the ram clangs off the guard and jolts her back
        { p: "rhoCock", t: 160, e: "io" },
        { p: "rhoPunch", t: 60, tool: "ram", hit: "hF", fx: "steam" },
        { p: "rhoJar", t: 130 },
        { p: "st1", t: 150, e: "io" }
      ],
      chain: [ // left ram, right ram, grab, jumping slam
        { p: "rhoCock", t: 110, e: "io" },
        { p: "rhoPunch", t: 60, tool: "ram", hit: "hF", push: 1 },
        { p: "rhoCockB", t: 80, e: "io" },
        { p: "rhoPunchB", t: 60, tool: "ramB", hit: "hB", push: 1 },
        { p: "rhoReach", t: 70, dx: 1 },
        { p: "rhoClamp", t: 60, dx: 1, hit: "hF", grab: true, push: 1 },
        { p: "rhoHoistJ", t: 170, e: "out" },
        { p: "rhoDrop", t: 80, e: "io" },
        { p: "rhoDrop", t: 40, hit: "hF", knock: true, fx: "thump" },
        { p: "rhoDrop", t: 40 },
        { p: "rhoLand", t: 150, e: "in", fx: "dust" },
        { p: "st1", t: 180, e: "io" }
      ],
      special: [ // leaps, pounds the sand with both arms, and slabs of the yard burst up
        { p: "rhoWide", t: 190, e: "out" },
        { p: "rhoLoad", t: 130, e: "io" },
        { p: "rhoSky", t: 220, e: "out", dx: 16 },
        { p: "rhoPound", t: 90, e: "in", fx: "ring" },
        { p: "rhoQuake", t: 60, dx: 2, hit: "hF", knock: true, push: 14, fx: "slabs" },
        { p: "rhoQuake", t: 260 },
        { p: "st1", t: 350, e: "io" }
      ],
      stumble: [ // one arm loses its pressure and hangs; she thumps it until it works
        { p: "rhoLimpA", t: 240, e: "out", fx: "steam" },
        { p: "rhoLimpB", t: 260, e: "io" },
        { p: "rhoBang", t: 220, e: "io" },
        { p: "rhoBang2", t: 160, e: "in", fx: "steam" },
        { p: "rhoBang", t: 120, e: "out" },
        { p: "st1", t: 200, e: "io" }
      ],
      hit: [{ p: "hit", t: 60 }, { p: "hit", t: 130 }, { p: "st1", t: 180, e: "io" }],
      knockdown: [
        { p: "kdFly", t: 210, dx: -14, e: "out" },
        { p: "kdLie", t: 160, dx: -8, e: "in", fx: "dust" },
        { p: "kdBounce", t: 90, dx: -4 },
        { p: "kdLie", t: 220 },
        { p: "crouch", t: 210, e: "io" },
        { p: "st1", t: 130, e: "io" }
      ],
      block: [{ p: "block", t: 110 }, { p: "block", t: 560 }, { p: "st1", t: 150, e: "io" }], // both forearms shut like gates
      taunt: [{ p: "rhoLift", t: 190, e: "io" }, { p: "rhoLift2", t: 150, e: "io" }, { p: "rhoLift", t: 150, e: "io" }, { p: "st1", t: 200, e: "io" }], // sits in the air on her own arms, legs swinging
      victory: [{ p: "cheer", t: 300, e: "out" }, { p: "cheer2", t: 300, e: "in" }]
    },
    // the rams reach further than the claws (units from the opponent)
    stand: { light: 60, blocked: 60 },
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
    effects: {
      special: ["ring", "bolts"]
    },
    lines: {
      intro: ["The yard gates open!", "Rhonda clocks in."],
      medium: ["Rhonda leans in.", "Rhonda gets a grip!"],
      heavy: ["Rhonda shifts the sand.", "Lifted and dropped!"],
      launcher: ["Rhonda lifts the roof!", "Up past the gates!"],
      chain: ["Four beats from the yard.", "Rhonda joins the links."],
      special: ["Rhonda shakes the yard!", "The sand jumps twice!"],
      stumble: ["Goggles straight again.", "Take a little pause.", "Ready for another go."],
      blocked: ["The guard stands firm.", "That stops the press."],
      victory: ["Good as new!", "That should hold!"],
      taunt: ["Need a spring?", "Tea break?", "Hear that squeak?"]
    }
  };
  /* ---------- the drawing ---------- */
  var SHUT = { rhoSqueeze: 1, rhoShove: 1, rhoHoist: 1, rhoWindBack: 1, rhoHoistJ: 1, rhoClamp: 0.8, rhoPound: 1, rhoQuake: 1, rhoSky: 1, rhoSlam: 1, rhoDrop: 1, block: 1, dash: 1, hop: 1, rhoLift: 1, rhoLift2: 1, rhoBang: 1, rhoBang2: 1 };
  /* One machine arm: a round housing at the shoulder, an upper beam with a ram beside it, a great barrel of a forearm
     and a two-jawed claw round the hand. aim: the claw slides out of the barrel on a chrome rod to that point. */
  function arm(k, S, E, H, near, open, aim, limp) {
    var C = k.C, f = near ? 1 : 0.66, O = k.dark(C.top, f), D = k.dark(C.leg, f * 0.9), St = k.dark(k.mix(C.acc, '#ffffff', 0.55), f), Y = k.dark(C.glove, f), a = k.dir(E, H), l = Math.hypot(H.x - E.x, H.y - E.y), p = k.along(E, a, l - 13), h = H, u = k.dir(S, E);
    if (aim) { h = k.mid(H, { x: aim.x - 9, y: aim.y }, aim.u); a = k.dir(E, h); p = k.along(E, a, l - 13); }
    var w = k.along(h, a, -9);
    k.tube(k.along(S, u, 4, 6), k.along(E, u, -3, 5), 4, 4, St, { g: 180 });
    k.tube(S, E, 14, 13, D, { g: 60 });
    if (aim) { k.tube(p, w, 7, 7, St, { g: 200 }); }
    // the claw: a wrist and two hooked jaws
    [-1, 1].forEach(function (s) { k.curve([w, k.along(w, a, 8, s * (10 + open * 6)), k.along(w, a, 19, s * (8 + open * 7)), k.along(w, a, 26, s * (1.5 + open * 6))], 10, 5.5, St, { g: 180 }); });
    k.ball(w, 10, D, { g: 80 });
    // the barrel, with a warning band and a gauge
    k.tube(k.along(E, a, 3), p, 21, 28, O, { g: 90 });
    k.tube(k.along(E, a, l * 0.42), k.along(E, a, l * 0.42 + 6.5), 25.4, 26.4, near ? C.legD : k.dark(C.legD, 0.8), { ends: 0 });
    k.tube(k.along(E, a, l * 0.42 + 1.8), k.along(E, a, l * 0.42 + 4.6), 25.8, 26.2, Y, { ends: 0 });
    if (near && k.q) k.line(k.along(E, a, 5, -2), k.along(E, a, l * 0.36, -2), 2.6, limp ? C.legD : C.acc);
    k.ball(E, 10.5, D, { g: 90 }); k.ball(E, 5.8, near ? C.acc : k.dark(C.acc, 0.6), { g: 180 });
    k.ball(S, near ? 10.5 : 9.5, O, { g: 110 }); k.ball(S, 4.5, D, { g: 120 });
  }
  function draw(k) {
    var C = k.C, P = k.P, T = k.tool, down = k.pose === 'kdLie' || k.pose === 'kdBounce', shut = SHUT[k.pose] || 0, open = 1 - shut, rum = k.calm || down ? 0 : Math.sin(k.t / 38) * 0.5, B = k.B, H = k.H;
    var sF = B(-6, 0.92), sB = B(5, 0.98), limp = k.pose === 'rhoLimpA' || k.pose === 'rhoLimpB', dk = k.dark(C.leg, 0.68);
    arm(k, sB, P.eB, P.hB, false, open, T && T.kind === 'ramB' ? T : null);
    // the engine on her back, with its chimney
    var e0 = B(-15 + rum, 0.35), e1 = B(-15 + rum, 1.02), st = B(-19 + rum, 1.75);
    k.tube(B(-19 + rum, 0.95), st, 6, 6, C.legD, { g: 90 }); k.tube(st, B(-22 + rum, 1.95), 7.5, 7.5, k.dark(C.top, 0.8));
    k.tube(e0, e1, 17, 17, C.legD, { g: 50 }); k.line(B(-20 + rum, 0.5), B(-11 + rum, 0.5), 2, C.top); k.line(B(-20 + rum, 0.75), B(-11 + rum, 0.75), 2, C.top);
    // short legs and stout boots
    k.tube(P.hip, P.kB, 11, 10, dk); k.tube(P.kB, P.fB, 10, 9, dk); k.boot(P.fB, P.tB, 13, C.legD);
    k.tube(P.hip, P.kF, 12.5, 11, C.leg); k.tube(P.kF, P.fF, 11, 10, C.leg); k.boot(P.fF, P.tF, 14, k.dark(C.leg, 0.45));
    // the hi-vis jacket with two pale bands, and the harness
    k.tube(B(0, 0.12), B(0.5, 0.86), 19, 21, C.glove);
    k.tube(B(0, 0.3), B(0, 0.42), 20.5, 20.8, '#f4f7ff', { ends: 0 });
    k.line(B(2, 0.98), B(6, 0.42), 3, '#f4f7ff'); k.tube(B(0, 0.02), B(0, 0.12), 19, 19, C.legD, { ends: 0 });
    // her head: hair in a bun, goggles up on the forehead
    k.ball(H(-6, 8.4), 6.5, C.hair, { g: 60 }); k.ball(H(-1.2, 0.8), 11.8, C.hair, { g: 60 });
    k.egg(H(1.6, -0.8), 9.8, 10.4, k.headDeg, C.skin);
    k.slab([H(-3, 7.4), H(5.4, 7), H(7.6, 3.4), H(1, 4.4), H(-3, 0.5)], C.hair, 0, -0.5);
    k.face({ f: 4.4, u: 0 });
    k.line(H(-8, 4), H(5, 5.6), 3, C.legD); k.tube(H(1.8, 5.6), H(6.6, 4.8), 8, 8, C.legD, { g: 120 }); k.glow(H(1.9, 5.6), 2.7, C.acc); k.glow(H(6.6, 4.8), 2.7, C.acc);
    k.over(function () { arm(k, sF, P.eF, P.hF, true, open, T && T.kind === 'ram' ? T : null, limp); });
  }
  function box(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  F.art = {
    draw: draw,
    fx: {
      // white steam hisses out of the shoulder
      steam: function (S, f) {
        var h = f.pts.neck, d = f.face;
        S.own(520, function (D, g) { for (var i = 0; i < 7; i++) { D.cx.globalAlpha = (1 - g) * 0.75; D.cx.fillStyle = i % 2 ? '#ffffff' : '#d8e6f4'; D.cx.beginPath(); D.cx.arc(h[0] - d * (12 + g * (16 + i * 6)), h[1] + 4 - g * (10 + (i * 13) % 34), 3 + g * 7 + i % 3, 0, 7); D.cx.fill(); } });
      },
      // a heavy landing: cracks run out along the sand
      thump: function (S, f, foe) {
        var x = foe.x; S.dust(x, 10);
        S.own(620, function (D, g) {
          var c = D.cx, i, r = 58 * Math.min(1, g * 4), s; c.globalAlpha = 1 - g; c.strokeStyle = '#4a1f3a'; c.lineWidth = 3;
          for (i = 0; i < 6; i++) { s = i % 2 ? 1 : -1; c.beginPath(); c.moveTo(x, S.GY + 2); c.lineTo(x + s * r * 0.4, S.GY + 2 + (i - 2.5) * 2.5); c.lineTo(x + s * r * 0.6, S.GY - 1 + (i - 2.5) * 5); c.lineTo(x + s * r, S.GY + 2 + (i - 2.5) * 6); c.stroke(); }
        }, true);
      },
      // the aftershock: slabs of the yard heave out of the ground, one after another, away from her
      slabs: function (S, f, foe) {
        var x = foe.x, d = f.face; S.dust(x, 14);
        [[-34, 26, 17, -0.24, 0, 1], [38, 50, 24, 0.3, 0.1, 1], [2, 62, 27, 0.06, 0.03, 1], [72, 34, 20, 0.42, 0.18, 1], [22, 20, 20, 0.2, 0.06, 0], [-14, 15, 18, -0.3, 0.02, 0]].forEach(function (q) {
          S.own(960, function (D, g) {
            var c = D.cx, u = Math.max(0, Math.min(1, (g - q[4]) * 7)), out = Math.max(0, (g - 0.62) / 0.38), h = q[1] * 1.35 * (1 - Math.pow(1 - u, 3)) * (1 - out * out), w = q[2] * 1.2; if (h < 1) return;
            c.translate(x + d * q[0], S.GY + (q[5] ? 0 : 7)); c.rotate(d * q[3]); c.scale(d, 1);
            c.fillStyle = '#5a2946'; c.beginPath(); c.moveTo(-w / 2 - 2, 3); c.lineTo(-w / 2, -h + 5); c.lineTo(-w * 0.1, -h - 3); c.lineTo(w / 2, -h + 2); c.lineTo(w / 2 + 3, 3); c.fill();
            c.fillStyle = '#c98a5c'; c.beginPath(); c.moveTo(-w / 2, 3); c.lineTo(-w / 2 + 1.5, -h + 6); c.lineTo(-w * 0.1, -h - 1); c.lineTo(w * 0.14, -h + 5); c.lineTo(w * 0.05, 3); c.fill();
            c.fillStyle = '#ffd79a'; c.beginPath(); c.moveTo(-w / 2 + 1, -h + 6); c.lineTo(-w * 0.1, -h - 2); c.lineTo(w / 2, -h + 2); c.lineTo(w * 0.12, -h + 6); c.fill();
          }, !!q[5]);
        });
      }
    },
    // the special's backdrop: the yard at full work, cranes over a furnace-orange sky between two warning tapes
    backdrop: function (D, t) {
      var c = D.cx, W = D.W, i, x, y, s, g = c.createLinearGradient(0, 0, 0, 152);
      g.addColorStop(0, '#5b1a3a'); g.addColorStop(0.5, '#d9502c'); g.addColorStop(1, '#ffc23e'); c.fillStyle = g; c.fillRect(-W, -60, W * 3, 212);
      c.lineCap = 'butt';
      [[40, 1, 0.9, '#8d2c3a'], [330, -1, 1, '#8d2c3a'], [150, 1, 1.25, '#3a1030']].forEach(function (q, n) { // tower cranes, each with a swinging load
        var h = 96 * q[2], top = 152 - h, col = q[3], sw = Math.sin(t / 700 + n * 2) * 7, hx; x = q[0]; s = q[1]; c.strokeStyle = col; c.lineWidth = 3;
        c.beginPath(); c.moveTo(x - 6, 152); c.lineTo(x - 6, top); c.moveTo(x + 6, 152); c.lineTo(x + 6, top); for (y = 152; y > top + 8; y -= 12) { c.moveTo(x - 6, y); c.lineTo(x + 6, y - 12); } c.stroke();
        c.lineWidth = 6; c.beginPath(); c.moveTo(x - s * 40, top); c.lineTo(x + s * 130, top); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(x - s * 40, top); c.lineTo(x, top - 20); c.lineTo(x + s * 110, top); c.stroke();
        box(c, x - s * 40 - 8, top, 16, 14, col); hx = x + s * 92; c.beginPath(); c.moveTo(hx, top); c.lineTo(hx + sw, top + 32); c.stroke();
        box(c, hx + sw - 17, top + 32, 34, 16, n === 2 ? '#83ebff' : '#c8452f'); c.fillStyle = 'rgba(30,8,40,.35)'; for (i = 0; i < 5; i++) c.fillRect(hx + sw - 14 + i * 7, top + 34, 2, 12);
      });
      for (i = -4; i < 14; i++) { x = i * 44 + (i % 2) * 8; box(c, x, 134 - (i * 7 % 3 + 3) % 3 * 6, 42, 24, ['#3a1030', '#742344', '#53183a'][(i + 9) % 3]); }
      [[-6, 18], [146, 9]].forEach(function (b, n) { // warning tape along the top and the ground, running opposite ways
        box(c, -W, b[0], W * 3, b[1], '#ffd21f'); c.fillStyle = '#1c0f26'; var o = (n ? 1 : -1) * (t / 26 % 32);
        for (i = -14; i < 30; i++) { x = i * 32 + o; c.beginPath(); c.moveTo(x, b[0] + b[1]); c.lineTo(x + 16, b[0] + b[1]); c.lineTo(x + 16 + b[1], b[0]); c.lineTo(x + b[1], b[0]); c.fill(); }
      });
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).rho = F;
})(this);
