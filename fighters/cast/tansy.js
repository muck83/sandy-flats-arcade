/* Integer Fighters: Tansy Track. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "tansy",
    cpu: false,
    name: "Tansy Track",
    title: "the Parcel Hare",
    special: "RETURN ADDRESS",
    dance: ["left", "down", "right", "down"],
    style: "Kicker",
    len: { th: 18, sh: 18, tor: 21, neck: 3, head: 7, ua: 9, fa: 9, foot: 17 },
    w: { th: 6, sh: 5, ua: 4, fa: 4, tor: 11, glove: 3 },
    col: { out: "#140c1c", skin: "#c08b69", skinD: "#805445", top: "#f8eee0", topD: "#947d73", leg: "#542449", legD: "#140c1c", shoe: "#ffd5ad", glove: "#e62f63", hair: "#140c1c", acc: "#c53265" },
    po: {
      // long bent legs under a hunched body; the toes end far in front of the ankles, so the feet are huge
      st1: { lean: 20, head: -14, aF: [20, 100], aB: [0, 100], lF: [68, -104], lB: [30, -92], air: 0, rot: 0, sx: 0 },
      st2: { lean: 24, head: -18, aF: [26, 96], aB: [6, 96], lF: [78, -120], lB: [42, -108], air: 0, rot: 0, sx: 1 },
      dash: { lean: 46, head: -34, aF: [-60, 40], aB: [-90, 40], lF: [-20, -40], lB: [-46, -30], air: 14, rot: 0, sx: 0 },
      hop: { lean: 6, head: -8, aF: [40, 90], aB: [20, 90], lF: [70, -80], lB: [50, -80], air: 16, rot: 0, sx: 0 },
      hit: { lean: -30, head: -30, aF: [90, 30], aB: [70, 30], lF: [64, -40], lB: [10, -70], air: 5, rot: 0, sx: -6 },
      block: { lean: -14, head: 24, aF: [60, 110], aB: [50, 120], lF: [112, -96], lB: [44, -106], air: 0, rot: 0, sx: 0 },
      cheer: { lean: -8, head: -4, aF: [150, 10], aB: [-150, 10], lF: [84, -10], lB: [-84, 10], air: 36, rot: 0, sx: 0 },
      cheer2: { lean: 16, head: -20, aF: [120, 30], aB: [110, 30], lF: [86, -128], lB: [50, -110], air: 0, rot: 0, sx: 0 },
      hide: { lean: 50, head: 20, aF: [40, 130], aB: [50, 130], lF: [100, -146], lB: [84, -140], air: 0, rot: 0, sx: 0 },
      crouch: { lean: 44, head: -26, aF: [30, 60], aB: [0, 60], lF: [100, -146], lB: [70, -134], air: 0, rot: 0, sx: 0 },
      kdFly: { lean: -20, head: -20, aF: [150, 20], aB: [120, 20], lF: [90, -30], lB: [50, -20], air: 26, rot: -50, sx: 0 },
      kdLie: { lean: 0, head: -8, aF: [150, 10], aB: [190, 10], lF: [50, -80], lB: [10, -20], air: 0, rot: -88, sx: 0 },
      kdBounce: { lean: 0, head: -14, aF: [140, 10], aB: [120, 10], lF: [80, -30], lB: [40, -30], air: 8, rot: -76, sx: 0 },
      tansyCock: { lean: -8, head: 0, aF: [10, 90], aB: [-20, 80], lF: [116, -140], lB: [34, -86], air: 0, rot: 0, sx: -2 },
      tansyThump: { lean: -34, head: 22, aF: [-20, 70], aB: [-50, 50], lF: [86, -4], lB: [14, -50], air: 0, rot: 0, sx: 2 },
      tansyToss: { lean: -6, head: 0, aF: [82, 40], aB: [30, 90], lF: [-46, -60], lB: [40, -92], air: 0, rot: 0, sx: 0 },
      tansyPunt: { lean: -36, head: 26, aF: [-60, 30], aB: [60, 60], lF: [104, -8], lB: [16, -56], air: 4, rot: 0, sx: 2 },
      tansySpring: { lean: 10, head: -6, aF: [120, 20], aB: [100, 20], lF: [30, -50], lB: [-10, -40], air: 26, rot: 0, sx: 0 },
      tansyTuck: { lean: 40, head: 20, aF: [30, 110], aB: [20, 110], lF: [120, -140], lB: [96, -136], air: 50, rot: 190, sx: 0 },
      tansyHeel: { lean: -14, head: 4, aF: [-40, 40], aB: [-70, 40], lF: [40, -100], lB: [70, -2], air: 18, rot: 360, sx: 4 },
      tansyLand: { lean: 44, head: -26, aF: [30, 60], aB: [0, 60], lF: [100, -146], lB: [70, -134], air: 0, rot: 360, sx: 0 },
      tansyHome: { lean: 20, head: -14, aF: [20, 100], aB: [0, 100], lF: [68, -104], lB: [30, -92], air: 0, rot: 360, sx: 0 },
      tansyBound: { lean: 0, head: 0, aF: [100, 20], aB: [80, 20], lF: [96, -120], lB: [80, -120], air: 26, rot: 0, sx: 0 },
      tansyDouble: { lean: -58, head: 40, aF: [-30, 30], aB: [-60, 30], lF: [98, -6], lB: [88, -6], air: 52, rot: 0, sx: 2 },
      tansyDrop: { lean: 10, head: -10, aF: [80, 40], aB: [50, 40], lF: [60, -70], lB: [40, -70], air: 20, rot: 0, sx: 0 },
      tansyStepA: { lean: -22, head: 14, aF: [-20, 60], aB: [60, 60], lF: [84, -4], lB: [-20, -60], air: 14, rot: 0, sx: 0 },
      tansyStepB: { lean: -26, head: 16, aF: [60, 60], aB: [-30, 60], lF: [10, -90], lB: [88, -4], air: 20, rot: 0, sx: 0 },
      tansyBoing: { lean: 20, head: -30, aF: [130, 20], aB: [-130, 20], lF: [90, -60], lB: [50, -60], air: 20, rot: 0, sx: -4 },
      tansySend: { lean: -12, head: -16, aF: [150, 10], aB: [130, 10], lF: [90, -128], lB: [44, -104], air: 0, rot: 0, sx: 0 },
      tansySky: { lean: -46, head: 20, aF: [-40, 30], aB: [40, 40], lF: [146, -4], lB: [14, -52], air: 6, rot: 0, sx: 0 },
      tansyPoint: { lean: 4, head: -10, aF: [130, 0], aB: [-10, 110], lF: [68, -104], lB: [30, -92], air: 0, rot: 0, sx: 0 },
      tansySoar: { lean: 26, head: -4, aF: [150, 10], aB: [130, 10], lF: [110, -130], lB: [96, -130], air: 70, rot: 0, sx: 0 },
      tansyStamp: { lean: 12, head: 4, aF: [150, 0], aB: [-150, 0], lF: [24, -26], lB: [10, -14], air: 34, rot: 0, sx: -5 },
      tansyPlant: { lean: 40, head: -20, aF: [70, 20], aB: [-70, 20], lF: [96, -140], lB: [66, -126], air: 0, rot: 0, sx: 0 },
      tansyTripA: { lean: 50, head: 0, aF: [120, 10], aB: [-100, 20], lF: [20, -60], lB: [-50, -40], air: 2, rot: 0, sx: 6 },
      tansyTripB: { lean: -28, head: -6, aF: [120, 20], aB: [-110, 20], lF: [86, -20], lB: [30, -80], air: 3, rot: 0, sx: -4 },
      tansySit: { lean: -8, head: 16, aF: [30, 60], aB: [-20, 30], lF: [92, -30], lB: [84, -30], air: 0, rot: 0, sx: 0 },
      tansyTapA: { lean: -6, head: 4, aF: [64, 120], aB: [-30, 90], lF: [66, -60], lB: [30, -80], air: 0, rot: 0, sx: 0 }
    },
    moves: {
      light: [ // thumps with one enormous foot
        { p: "tansyCock", t: 130, e: "io" },
        { p: "tansyThump", t: 60, hit: "tF" },
        { p: "tansyThump", t: 90 },
        { p: "st1", t: 120, e: "io" }
      ],
      medium: [ // tosses a parcel up and boots it like a football
        { p: "tansyToss", t: 190, e: "io" },
        { p: "tansyPunt", t: 130, shot: "parcel", hit: "tF" },
        { p: "tansyPunt", t: 60 },
        { p: "st1", t: 120, e: "io" }
      ],
      heavy: [ // somersaults and brings a spinning heel down
        { p: "crouch", t: 90, e: "io" },
        { p: "tansySpring", t: 90, e: "out" },
        { p: "tansyTuck", t: 130, e: "lin" },
        { p: "tansyHeel", t: 100, e: "out", dx: 2, hit: "tB", push: 12, fx: "dust" },
        { p: "tansyLand", t: 90, e: "in" },
        { p: "tansyHome", t: 100, e: "io" }
      ],
      launcher: [ // bounds off the sand and kicks upwards with both feet at once
        { p: "crouch", t: 170, e: "io" },
        { p: "tansyBound", t: 110, e: "out" },
        { p: "tansyDouble", t: 70, hit: "tF", knock: true, fx: "thump" },
        { p: "tansyDouble", t: 90 },
        { p: "tansyDrop", t: 110, e: "in" },
        { p: "crouch", t: 70, e: "in" },
        { p: "st1", t: 80, e: "io" }
      ],
      blocked: [ // the kick springs off the guard and parcels fall out of the bag
        { p: "tansyCock", t: 150, e: "io" },
        { p: "tansyThump", t: 60, hit: "tF", fx: "spill" },
        { p: "tansyBoing", t: 150, dx: -14 },
        { p: "st1", t: 140, e: "in" }
      ],
      chain: [ // left foot, right foot, a parcel, then a somersault heel
        { p: "tansyCock", t: 110, e: "io" },
        { p: "tansyStepA", t: 60, hit: "tF", push: 1 },
        { p: "tansyStepA", t: 50 },
        { p: "tansyStepB", t: 90, e: "out", hit: "tB", push: 1 },
        { p: "tansyStepB", t: 50 },
        { p: "tansyToss", t: 130, e: "io" },
        { p: "tansyPunt", t: 80, shot: "parcel", hit: "tF", push: 1 },
        { p: "tansySpring", t: 90, e: "out" },
        { p: "tansyTuck", t: 110, e: "lin" },
        { p: "tansyHeel", t: 90, e: "out", hit: "tB", knock: true, fx: "thump" },
        { p: "tansyHeel", t: 60 },
        { p: "tansyLand", t: 90, e: "in" },
        { p: "tansyHome", t: 90, e: "io" }
      ],
      special: [ // kicks the whole post into the sky, it rains down, then she lands on top like a rubber stamp
        { p: "tansySend", t: 160, e: "io", fx: "sendup" },
        { p: "tansySky", t: 130, dx: -12, fx: "rain" },
        { p: "tansyPoint", t: 120, tool: "rain", hit: "tF", push: 1 },
        { p: "tansyPoint", t: 90, tool: "rain", hit: "tF", push: 1 },
        { p: "tansyPoint", t: 90, tool: "rain", hit: "tF", push: 1 },
        { p: "crouch", t: 90, e: "io" },
        { p: "tansySoar", t: 170, dx: 38, e: "out" },
        { p: "tansyStamp", t: 90, dx: 6, e: "out", hit: "tF", knock: true, push: 14, fx: "postmark" },
        { p: "tansyPlant", t: 160, e: "in", fx: "ring" },
        { p: "st1", t: 200, e: "io" }
      ],
      stumble: [ // trips over her own feet, sits down hard, and the post goes everywhere
        { p: "tansyTripA", t: 200, dx: 6, fx: "spill" },
        { p: "tansyTripB", t: 240, e: "io", dx: -6 },
        { p: "tansySit", t: 200, e: "in", fx: "dust" },
        { p: "tansySit", t: 260 },
        { p: "crouch", t: 160, e: "io" },
        { p: "st1", t: 140, e: "io" }
      ],
      hit: [{ p: "hit", t: 70 }, { p: "tansyTripB", t: 150, e: "io" }, { p: "st1", t: 150, e: "io" }],
      knockdown: [ // feet over ears, flat on her back with one foot twitching
        { p: "kdFly", t: 210, dx: -26 },
        { p: "kdLie", t: 160, dx: -10, e: "in", fx: "dust" },
        { p: "kdBounce", t: 110, dx: -4 },
        { p: "kdLie", t: 200 },
        { p: "crouch", t: 200, e: "io" },
        { p: "st1", t: 140, e: "io" }
      ],
      block: [{ p: "block", t: 110 }, { p: "block", t: 540 }, { p: "st1", t: 170, e: "io" }], // a raised sole for a shield
      taunt: [{ p: "tansyTapA", t: 150 }, { p: "st1", t: 110 }, { p: "tansyTapA", t: 130 }, { p: "st1", t: 110 }, { p: "tansyTapA", t: 90 }, { p: "st1", t: 100 }], // taps a foot
      victory: [{ p: "cheer", t: 300, e: "out" }, { p: "cheer2", t: 300, e: "in" }]
    },
    // the parcel flies, so she kicks it from well back
    stand: { medium: 82 },
    reach: {
      light: 43,
      medium: 43,
      heavy: 43,
      launcher: 43,
      blocked: 43,
      chain: 43,
      special: 46,
      stumble: 55
    },
    lines: {
      intro: ["Post from Marker Nine!", "Tansy knows a shortcut."],
      medium: ["Tansy turns the corner.", "Straight to the gate!"],
      heavy: ["Tansy clears the kerb.", "A long stride from Tansy!"],
      launcher: ["Up over the hedge!", "Tansy takes the high route."],
      chain: ["Four stops on one street!", "Tansy makes every stop."],
      special: ["Tansy doubles back!", "The return trip lands!"],
      stumble: ["Time to check the map.", "Found the street.", "The next gate is close."],
      blocked: ["The gate stays shut.", "The guard signs for it."],
      victory: ["Post delivered!", "Home before lunch!"],
      taunt: ["Which way?", "Race the post?", "Next stop?"]
    }
  };
  /* ---------- the drawing: a tall hare in a post waistcoat, all haunch and foot, with a bag of parcels on her back ---------- */
  var PAPER = '#d9a066', EDGE = '#8a5638';
  // a parcel tied with string, turned by deg
  function box(k, c, w, h, deg, string) {
    var a = k.rad(deg), u = { x: Math.cos(a), y: Math.sin(a) }, v = { x: -u.y, y: u.x };
    function p(x, y) { return { x: c.x + u.x * x + v.x * y, y: c.y + u.y * x + v.y * y }; }
    k.slab([p(-w, -h), p(w, -h), p(w, h), p(-w, h)], PAPER, 0.1, 0.1);
    k.slab([p(-w, -h), p(w, -h), p(w, -h * 0.55), p(-w, -h * 0.55)], k.mix(PAPER, '#ffffff', 0.35), v.x * -0.7, v.y * -0.7);
    k.line(p(0, -h), p(0, h), 1.7, string); k.line(p(-w, 0.5), p(w, 0.5), 1.7, string);
  }
  function lying(k) { return /^kd/.test(k.pose) || (k.mood === 'ko' && Math.abs(k.P.ang || 0) > 40); }
  // a hare's hind leg: a great haunch, a shin that slopes back to a high heel, and a foot nearly as long as the shin
  function leg(k, ankle, toe, ground, far) {
    var P = k.P, C = k.C, hip = k.at(P.hip, far ? -2 : 1, 0), g = lying(k) ? 0 : Math.max(0, Math.min(1, 1.6 - (ground - 2 - toe.y) / 12)) * Math.max(0, 1 - Math.max(0, k.cur.air - 3) / 8), f = far ? 0.72 : 1;
    if (Math.abs(((P.ang || 0) % 360 + 540) % 360 - 180) > 25) g = 0;
    var heel = k.mid(ankle, { x: toe.x - 23, y: ground - 8 }, g), tip = k.mid(toe, { x: toe.x + 2, y: ground - 4.5 }, g);
    // the knee always bends towards the opponent
    var dx = heel.x - hip.x, dy = heel.y - hip.y, l = Math.min(49.5, Math.hypot(dx, dy) || 1), b = Math.sqrt(Math.max(0, 625 - l * l / 4)), v = k.dir(hip, heel);
    var knee = { x: hip.x + v.x * l / 2 + v.y * b, y: hip.y + v.y * l / 2 - v.x * b }, dk = function (c) { return far ? k.dark(c, f) : c; };
    k.tube(knee, heel, 10, 6.5, dk(C.skin)); k.ball(heel, 4, dk(C.skin));
    var foot = k.dir(heel, tip); k.tube(k.along(heel, foot, -2), k.along(tip, foot, -2), 8, 11.5, dk(C.shoe)); k.ball(tip, 6, dk(C.shoe));
    if (!far && k.q) { k.line(k.along(tip, foot, 5, -3), k.along(tip, foot, 0, -2), 1.2, k.S.shoe); k.line(k.along(tip, foot, 5.5, 1), k.along(tip, foot, 0, 1), 1.2, k.S.shoe); }
    k.tube(k.along(heel, foot, 5, -4), k.along(heel, foot, 5, 4), 3.4, 3.4, dk(C.glove)); // a strap round the foot
    var m = k.mid(hip, knee, 0.42); k.egg(m, 18, 12.5, Math.atan2(knee.y - hip.y, knee.x - hip.x) * 180 / Math.PI, dk(k.mix(C.leg, '#ffffff', 0.12)), { g: 30 });
  }
  function ear(k, base, deg, len, far) {
    var a = k.rad(deg), sway = Math.sin(k.t / 340 + (far ? 1 : 0)) * 0.08, pts = [base], i, p = base;
    for (i = 1; i <= 3; i++) { var b = a + (i - 1) * (0.16 + sway) * (deg > 60 ? 1.6 : 1); p = { x: p.x - Math.sin(b) * len / 3, y: p.y - Math.cos(b) * len / 3 }; pts.push(p); }
    var col = far ? k.C.skinD : k.C.skin;
    k.tube(pts[0], pts[1], 6, 10, col); k.tube(pts[1], pts[2], 10, 9, col); k.tube(pts[2], pts[3], 9, 4, k.mix(col, k.C.hair, 0.55));
    if (!far) { k.line(k.mid(pts[0], pts[1], 0.4), pts[2], 3.4, k.C.glove); }
  }
  function draw(k) {
    var P = k.P, C = k.C, H = k.H, ground = k.low + Math.max(0, k.cur.air), down = lying(k), hd = k.headDeg, T = Math.sin(k.t / 170);
    // far arm, far leg
    k.tube(P.sh, P.eB, 6, 5, C.skinD); k.tube(P.eB, P.hB, 5, 5, C.skinD); k.ball(P.hB, 3.8, C.skinD);
    leg(k, P.fB, P.tB, ground, true);
    // the bag, stuffed until it will not close (it lands on her tummy when she falls)
    var bag = down ? k.B(15, 0.35) : k.B(-17, 0.42), bd = k.trunk.deg, up = k.trunk.up, fr = k.trunk.fr, empty = k.pose === 'tansySit' || k.move === 'special' && k.key > 0;
    if (!empty) { box(k, k.along(k.along(bag, up, 13), fr, -5), 6.5, 6, bd - 18, C.acc); box(k, k.along(k.along(bag, up, 15), fr, 6), 5.5, 7, bd + 14, C.leg); }
    k.tube(k.along(bag, fr, -6), k.along(bag, fr, 6), 23, 23, C.top, { g: 40 });
    k.slab([k.along(k.along(bag, up, 9), fr, -14), k.along(k.along(bag, up, 9), fr, 11), k.along(k.along(bag, up, -2), fr, 6), k.along(k.along(bag, up, -2), fr, -11)], C.topD, up.x * 0.5, up.y * 0.5);
    k.ball(k.along(bag, up, -2, 2), 2.4, C.shoe, { g: 160 });
    k.ball(k.along(P.hip, fr, -14, 1), 6, k.mix(C.top, '#ffffff', 0.4)); // the scut
    // body: a waistcoat over a pale furry chest
    k.tube(k.B(-1, 0.05), k.B(0, 0.86), 21, 17, C.skin);
    k.tube(k.B(-3, 0.14), k.B(-2, 0.86), 19, 17, C.acc, { g: 40 });
    k.egg(k.B(7, 0.72), 5.5, 9, bd, k.mix(C.shoe, '#ffffff', 0.35));
    k.line(k.B(-8, 0.98), k.B(9, 0.28), 3.4, C.topD); // the bag's strap
    // ears first, then the head over their roots
    var e = { hurt: 95, ko: 128, win: -4, fight: 16 }[k.mood]; if (k.pose === 'dash' || k.pose === 'tansyThump' || k.pose === 'tansyDouble') e = 78; if (k.pose === 'block') e = 66; if (k.pose === 'tansyStamp' || k.pose === 'tansyDrop') e = -8;
    ear(k, H(-3.2, 5), e + 20 - hd * 0.9, 33, true);
    k.tube(P.neck, P.head, 11, 12, C.skin);
    k.egg(P.head, 12.5, 11, hd - 8, C.skin);
    ear(k, H(-0.6, 6.4), e - hd * 0.9, 35, false);
    k.egg(H(6.6, -2.4), 8, 6, hd + 8, k.mix(C.shoe, '#ffffff', 0.25)); // the muzzle
    k.egg(H(2, -4.6), 5, 4.2, hd, k.mix(C.shoe, '#ffffff', 0.25));
    k.ball(H(11.6, -0.8), 2.6, C.glove, { g: 160 });
    k.face({ mouth: false, f: 3.9, u: 2.2 });
    if (k.mood === 'fight') { k.line(H(10.6, -4.2), H(5.6, -5), 1.4, C.out); }
    else { k.shape([H(10.8, -4), H(5, -4.6), H(6, k.mood === 'win' ? -8 : -7.6), H(9.4, -7.4)], C.out); k.shape([H(9.6, -5.8), H(6.6, -6), H(7, -7.4), H(9, -7)], '#ff7a8a'); }
    k.shape([H(10.4, -3.8), H(7.8, -4.1), H(8.1, -6.8), H(10.3, -6.4)], '#ffffff'); // two front teeth
    k.line(H(9.2, -4.2), H(9.2, -6.4), 0.7, C.topD);
    // near leg and near arm
    k.over(function () { leg(k, P.fF, P.tF, ground, false); });
    k.over(function () {
      var s = k.B(2, 0.86); k.tube(s, P.eF, 7.5, 5.5, C.acc); k.tube(P.eF, P.hF, 5.5, 4.5, C.skin); k.ball(P.hF, 4.2, C.skin);
      if (k.pose === 'tansyToss') box(k, k.at(P.hF, 5, -7 - 6 * k.u), 7, 6, 20 + 40 * k.u, C.acc);
    });
  }
  // a parcel in stage pixels, for the ones that fly
  function flat(D, x, y, w, h, a, string) {
    var c = D.cx; c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(a);
    c.fillStyle = '#24102c'; c.fillRect(-w - 1, -h - 1, w * 2 + 2, h * 2 + 2); c.fillStyle = PAPER; c.fillRect(-w, -h, w * 2, h * 2);
    c.fillStyle = '#f4cf9a'; c.fillRect(-w, -h, w * 2, h * 0.6); c.fillStyle = EDGE; c.fillRect(-w, h - 2, w * 2, 2);
    c.fillStyle = string; c.fillRect(-1, -h, 2, h * 2); c.fillRect(-w, -1, w * 2, 2); c.restore();
  }
  F.art = {
    draw: draw,
    shots: {
      // a parcel booted flat and hard, spinning
      parcel: function (D, x, y, dir, col, t) { flat(D, x - dir * 7, y, 8, 6.5, D.reduce ? 0.3 : dir * t / 45, col); }
    },
    fx: {
      // a ring of air off the soles
      thump: function (S, f) {
        var d = f.face, a = f.pts.tF, b = f.pts.tB, p = (b[0] - a[0]) * d > 0 ? b : a, x = p[0], y = p[1]; S.shock(x, y);
        S.own(300, function (D, g) { D.cx.globalAlpha = 1 - g; D.cx.strokeStyle = '#ffffff'; D.cx.lineWidth = 3 * (1 - g) + 1; D.cx.beginPath(); D.cx.ellipse(x + d * g * 18, y, 5 + g * 8, 10 + g * 24, 0, 0, 7); D.cx.stroke(); });
      },
      // parcels tumble out of the bag and bounce on the sand
      spill: function (S, f) {
        var h = f.pts.chest, d = f.face, i, L = []; for (i = 0; i < 4; i++) L.push({ v: S.rnd(18, 52), h: S.rnd(24, 44), w: S.rnd(4, 6), a: S.rnd(-1, 1) });
        S.own(900, function (D, g) {
          D.cx.globalAlpha = Math.min(1, (1 - g) * 4);
          L.forEach(function (p, j) { var q = Math.min(1, g * 1.7), y0 = h[1], land = D.GY - p.w, y = q < 0.6 ? y0 - p.h * 4 * (q / 0.6) * (1 - q / 0.6) * 0.6 + (land - y0) * q * q / 0.36 : land - 9 * Math.sin((q - 0.6) / 0.4 * Math.PI); flat(D, h[0] - d * 10 - d * p.v * q, y, p.w + 1, p.w, p.a * (D.reduce ? 0.2 : q * 7), j % 2 ? f.col.acc : f.col.leg); });
        });
      },
      // the whole bag goes up
      sendup: function (S, f) {
        var x = f.x, y = f.pts.chest[1] - 46;
        S.own(300, function (D, g) { for (var i = 0; i < 8; i++) { var dx = (i - 3.5) * 9, q = Math.max(0, g * 1.4 - (i % 3) * 0.12); flat(D, x + dx * (0.4 + q * 1.6), y - q * 200, 6 + i % 3, 5 + i % 2, D.reduce ? 0 : i + g * 6, i % 2 ? f.col.acc : f.col.leg); } });
      },
      // and comes down on the opponent: three big ones land with the three hits, small ones all round
      rain: function (S, f, foe) {
        var i, L = [], LAND = [120, 210, 300]; // ms after this key ends, as the next three keys do
        for (i = 0; i < 14; i++) L.push({ dx: S.rnd(-110, 100), at: S.rnd(80, 420), s: S.rnd(5, 7), a: S.rnd(0, 6) });
        S.own(620, function (D, g) {
          var ms = g * 620;
          L.forEach(function (p, j) { var q = (ms - p.at + 200) / 200; if (q < 0) return; var y = q < 1 ? D.GY - 5 - (1 - q) * 210 : D.GY - 5 - Math.abs(Math.sin(Math.min(1, q - 1) * 3.14)) * 10; D.cx.globalAlpha = Math.min(1, (1 - g) * 5); flat(D, foe.x + p.dx, y, p.s, p.s - 1, D.reduce || q > 1 ? 0.1 : p.a + q * 3, j % 2 ? f.col.acc : f.col.leg); });
          LAND.forEach(function (at, j) {
            var q = (ms - at + 170) / 170, h = foe.pts.head, y1 = (h ? h[1] : D.GY - 80) - 6, side = [-1, 1, -0.3][j]; if (q < 0 || q > 2.2) return; D.cx.globalAlpha = 1;
            if (q < 1) { D.cx.globalAlpha = 0.45; D.cx.fillStyle = '#fff6c8'; D.cx.fillRect(foe.x + side * 5 - 7, y1 - (1 - q) * 190 - 46, 3, 36); D.cx.fillRect(foe.x + side * 5 + 5, y1 - (1 - q) * 190 - 38, 3, 28); D.cx.globalAlpha = 1; flat(D, foe.x + side * 5, y1 - (1 - q) * 190, 14, 11, side * 0.25, f.col.acc); }
            else flat(D, foe.x + side * (5 + (q - 1) * 34), y1 - 30 * (q - 1) + 60 * (q - 1) * (q - 1), 14, 11, side * (0.25 + (q - 1) * 3), f.col.acc);
          });
        });
      },
      // the landing prints a giant round postmark on the air and on the sand
      postmark: function (S, f, foe) {
        var x = foe.x, y = S.GY - 52, d = f.face, col = f.col.glove; S.ring(x); S.dust(x, 10); S.shock(x, S.GY - 40);
        S.own(620, function (D, g) {
          var c = D.cx, s = D.reduce ? 1 : 1 + 0.5 * Math.pow(1 - Math.min(1, g * 5), 2), i, j;
          c.globalAlpha = Math.min(1, (1 - g) * 2.2); c.save(); c.translate(x, y); c.rotate(-0.16 * d); c.scale(s, s);
          c.strokeStyle = '#fff3dc'; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 48, 0, 7); c.stroke(); c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 48, 0, 7); c.stroke(); c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, 38, 0, 7); c.stroke();
          for (i = 0; i < 4; i++) { c.lineWidth = 4; c.beginPath(); for (j = 0; j <= 12; j++) c.lineTo(-d * (54 + j * 5), -22 + i * 14 + (j % 4 < 2 ? 3 : -3)); c.stroke(); }
          c.restore();
        }, true);
        S.own(900, function (D, g) { var c = D.cx; c.globalAlpha = 1 - g; c.translate(x, D.GY + 4); c.scale(1, 0.26); c.strokeStyle = col; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 40 + 40 * Math.min(1, g * 3), 0, 7); c.stroke(); }, true);
      }
    },
    // the special's backdrop: the whole sky is an airmail envelope, with a hare on its stamp
    backdrop: function (D, t) {
      var c = D.cx, i, W = D.W, y0 = -2, y1 = 166, a = '#c53265', b = '#542449';
      c.fillStyle = '#f1d9b8'; c.fillRect(-60, y0, W + 120, y1 - y0);
      c.save(); c.beginPath(); c.rect(-60, y0, W + 120, 15); c.rect(-60, y1 - 15, W + 120, 15); c.clip(); // the striped edge
      for (i = -4; i < 22; i++) { var x = i * 26 + (t / 40) % 52; c.fillStyle = i & 1 ? a : b; c.beginPath(); c.moveTo(x, y0 - 1); c.lineTo(x + 15, y0 - 1); c.lineTo(x + 3, y1 + 1); c.lineTo(x - 12, y1 + 1); c.fill(); }
      c.restore();
      c.strokeStyle = '#d0ad86'; c.lineWidth = 3; c.beginPath(); c.moveTo(-60, y0 + 15); c.lineTo(W / 2, 112); c.lineTo(W + 60, y0 + 15); c.stroke(); // the flap's fold
      // two lines of address and the wavy bars of a postmark
      c.fillStyle = b; [[262, 100, 92], [262, 114, 70], [262, 128, 84]].forEach(function (l) { c.fillRect(l[0], l[1], l[2], 4); });
      c.strokeStyle = a; c.lineWidth = 4; for (i = 0; i < 4; i++) { c.beginPath(); for (var j = 0; j <= 14; j++) c.lineTo(36 + j * 7, 52 + i * 13 + Math.sin(j * 1.3) * 4); c.stroke(); }
      c.lineWidth = 3; c.beginPath(); c.arc(48, 72, 30, 0, 7); c.stroke();
      // the stamp, with toothed edges and the sun behind a hare's head
      var sx = W / 2 - 34, sy = 34; c.fillStyle = '#fffaf0'; c.fillRect(sx, sy, 68, 80); c.fillStyle = '#d0ad86';
      for (i = 0; i < 9; i++) { c.fillRect(sx + 1 + i * 8, sy - 1, 3, 4); c.fillRect(sx + 1 + i * 8, sy + 77, 3, 4); if (i < 9) { c.fillRect(sx - 1, sy + 3 + i * 9, 4, 3); c.fillRect(sx + 65, sy + 3 + i * 9, 4, 3); } }
      c.fillStyle = '#ef8a4f'; c.fillRect(sx + 7, sy + 7, 54, 66); c.fillStyle = '#ffdf83'; c.beginPath(); c.arc(W / 2, sy + 44, 23, 0, 7); c.fill();
      c.fillStyle = b; [[-7, -0.16], [7, 0.16]].forEach(function (e) { c.save(); c.translate(W / 2 + e[0], sy + 42); c.rotate(e[1]); c.beginPath(); c.ellipse(0, -14, 5, 17, 0, 0, 7); c.fill(); c.restore(); });
      c.beginPath(); c.ellipse(W / 2, sy + 51, 15, 13, 0, 0, 7); c.fill(); c.fillRect(W / 2 - 20, sy + 62, 40, 11);
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).tansy = F;
})(this);
