/* Integer Fighters: Bea Ripple. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "bea",
    cpu: false,
    name: "Bea Ripple",
    title: "the Gully Guide",
    special: "BANK TO BANK",
    dance: ["right", "left", "right", "down"],
    style: "Zoner",
    len: { th: 17, sh: 17, tor: 21, neck: 3, head: 7.5, ua: 13, fa: 14, foot: 6 },
    w: { th: 7, sh: 6, ua: 5, fa: 5, tor: 14, glove: 3.5 },
    col: { out: "#140c1c", skin: "#583126", skinD: "#371e19", top: "#388aff", topD: "#204793", leg: "#142e55", legD: "#140c1c", shoe: "#aefd71", glove: "#bbefff", hair: "#140c1c", acc: "#bfff63" },
    po: {
      st1: { lean: 6, head: -4, aF: [58, 44], aB: [-72, 34], lF: [26, -30], lB: [-20, -16], air: 5, rot: 0, sx: 0 },
      st2: { lean: 9, head: -6, aF: [68, 30], aB: [-60, 46], lF: [32, -40], lB: [-24, -24], air: 6, rot: 0, sx: 1 },
      dash: { lean: 30, head: -18, aF: [76, 14], aB: [-96, 12], lF: [66, -84], lB: [-46, -44], air: 9, rot: 0, sx: 0 },
      hop: { lean: -12, head: 6, aF: [80, 30], aB: [-40, 40], lF: [40, -60], lB: [-20, -50], air: 9, rot: 0, sx: 0 },
      hit: { lean: -30, head: -14, aF: [40, 70], aB: [-110, 30], lF: [46, -30], lB: [-20, -40], air: 3, rot: 0, sx: -6 },
      block: { lean: -4, head: 2, aF: [104, 60], aB: [92, 76], lF: [36, -50], lB: [-34, -30], air: 4, rot: 0, sx: 0 },
      cheer: { lean: -6, head: -6, aF: [158, 14], aB: [-160, -14], lF: [16, -30], lB: [-14, -30], air: 26, rot: 0, sx: 0 },
      cheer2: { lean: 4, head: -4, aF: [120, 40], aB: [-120, -40], lF: [34, -56], lB: [-26, -40], air: 12, rot: 0, sx: 0 },
      hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
      kdFly: { lean: -24, head: -20, aF: [-110, 20], aB: [-140, 10], lF: [60, -40], lB: [24, -30], air: 22, rot: -46, sx: 0 },
      kdLie: { lean: 0, head: -4, aF: [150, 20], aB: [70, 30], lF: [12, -10], lB: [-4, -8], air: 0, rot: -88, sx: 0 },
      kdBounce: { lean: 0, head: -12, aF: [130, 30], aB: [90, 30], lF: [36, -30], lB: [14, -30], air: 6, rot: -78, sx: 0 },
      crouch: { lean: 30, head: -14, aF: [30, 40], aB: [-30, 60], lF: [70, -118], lB: [-20, -84], air: 0, rot: 0, sx: 0 },
      beaWind: { lean: -14, head: 8, aF: [-104, -30], aB: [60, 30], lF: [22, -30], lB: [-40, -14], air: 5, rot: 0, sx: -4 },
      beaLash: { lean: 22, head: -12, aF: [72, -4], aB: [-96, 10], lF: [52, -50], lB: [-52, -10], air: 5, rot: 0, sx: 6 },
      beaBackW: { lean: 10, head: -4, aF: [30, 130], aB: [-80, 40], lF: [34, -46], lB: [-34, -22], air: 5, rot: 0, sx: 0 },
      beaBack: { lean: -8, head: 4, aF: [100, 0], aB: [-100, 20], lF: [40, -30], lB: [-40, -20], air: 5, rot: 0, sx: 4 },
      beaSurfW: { lean: 34, head: -20, aF: [70, 40], aB: [-90, 30], lF: [74, -120], lB: [-24, -86], air: 6, rot: 0, sx: -4 },
      beaSurf: { lean: -34, head: 26, aF: [74, 20], aB: [-60, 20], lF: [84, -4], lB: [48, -100], air: 9, rot: 0, sx: 2 },
      beaHigh: { lean: -10, head: 0, aF: [172, 10], aB: [164, 20], lF: [26, -30], lB: [-34, -14], air: 7, rot: 0, sx: -2 },
      beaCrack: { lean: 32, head: -20, aF: [58, 0], aB: [50, 6], lF: [58, -60], lB: [-52, -10], air: 5, rot: 0, sx: 6 },
      beaGather: { lean: -12, head: 6, aF: [30, 70], aB: [-10, 100], lF: [36, -60], lB: [-36, -30], air: 6, rot: 0, sx: -4 },
      beaPush: { lean: 24, head: -14, aF: [68, 0], aB: [58, 8], lF: [54, -54], lB: [-54, -10], air: 5, rot: 0, sx: 6 },
      beaDip: { lean: 30, head: -14, aF: [20, 40], aB: [-50, 40], lF: [76, -126], lB: [-14, -92], air: 0, rot: 0, sx: 0 },
      beaRise: { lean: 2, head: -6, aF: [130, 20], aB: [-80, 20], lF: [70, -110], lB: [-10, -40], air: 28, rot: 0, sx: 0 },
      beaGeyser: { lean: -26, head: 14, aF: [70, 30], aB: [-100, 20], lF: [114, -4], lB: [-6, -40], air: 50, rot: 0, sx: 0 },
      beaFall: { lean: 6, head: -4, aF: [110, 30], aB: [-100, 30], lF: [40, -70], lB: [-20, -50], air: 24, rot: 0, sx: 0 },
      beaRoll: { lean: 30, head: 20, aF: [60, 100], aB: [40, 110], lF: [110, -130], lB: [96, -130], air: 48, rot: 200, sx: 0 },
      beaTwin: { lean: 26, head: -14, aF: [64, 0], aB: [54, 6], lF: [50, -80], lB: [-30, -70], air: 40, rot: 360, sx: 4 },
      beaDown: { lean: 30, head: -14, aF: [40, 30], aB: [10, 40], lF: [74, -120], lB: [-20, -86], air: 0, rot: 360, sx: 0 },
      beaHome: { lean: 6, head: -4, aF: [58, 44], aB: [-72, 34], lF: [26, -30], lB: [-20, -16], air: 5, rot: 360, sx: 0 },
      beaCall: { lean: -16, head: 6, aF: [170, 6], aB: [-160, -10], lF: [22, -24], lB: [-32, -14], air: 6, rot: 0, sx: 0 },
      beaClimb: { lean: 18, head: -8, aF: [80, 10], aB: [-84, 10], lF: [60, -90], lB: [-30, -62], air: 46, rot: 0, sx: -6 },
      beaRide: { lean: 24, head: -14, aF: [74, 6], aB: [-98, 6], lF: [66, -88], lB: [-40, -56], air: 74, rot: 0, sx: -4 },
      beaCrash: { lean: -20, head: 16, aF: [96, 10], aB: [-90, 10], lF: [82, -4], lB: [30, -96], air: 26, rot: 0, sx: 10 },
      beaDrip1: { lean: 20, head: 22, aF: [6, 14], aB: [-10, 16], lF: [18, -26], lB: [-22, -20], air: 0, rot: 0, sx: 0 },
      beaDrip2: { lean: -8, head: 10, aF: [70, 110], aB: [60, 118], lF: [30, -40], lB: [-26, -26], air: 2, rot: 0, sx: 0 },
      beaBowl: { lean: -4, head: 8, aF: [76, 60], aB: [-60, 50], lF: [24, -30], lB: [-30, -16], air: 5, rot: 0, sx: 0 },
      beaToss: { lean: -8, head: 14, aF: [130, 26], aB: [-80, 30], lF: [24, -30], lB: [-30, -16], air: 7, rot: 0, sx: 0 }
    },
    moves: {
      light: [ // one long water whip from the front arm
        { p: "beaWind", t: 155, e: "io" },
        { p: "beaLash", t: 75, tool: "whip", hit: "hF", push: 5 },
        { p: "beaLash", t: 80 },
        { p: "st1", t: 90, e: "io" }
      ],
      medium: [ // surfs in feet first on a curling wave
        { p: "beaSurfW", t: 175, e: "io", dx: -4 },
        { p: "beaSurf", t: 85, e: "in", dx: 4, hit: "tF", push: 10, fx: "burst" },
        { p: "beaSurf", t: 105 },
        { p: "st1", t: 135, e: "io" }
      ],
      heavy: [ // both whips crack down together, then she slides back and hurls a water ball
        { p: "beaHigh", t: 125, e: "io" },
        { p: "beaCrack", t: 65, tool: "twin", hit: "hF", push: 3 },
        { p: "beaGather", t: 130, e: "io", dx: -24 },
        { p: "beaPush", t: 130, hit: "hF", shot: "splash", push: 12, fx: "wash" },
        { p: "beaPush", t: 60 },
        { p: "st1", t: 90, e: "io" }
      ],
      launcher: [ // a waterspout throws her up into a high kick
        { p: "beaDip", t: 130, e: "io" },
        { p: "beaRise", t: 110, e: "out", dx: 6 },
        { p: "beaGeyser", t: 60, dx: 4, hit: "tF", knock: true, fx: "burst" },
        { p: "beaGeyser", t: 95 },
        { p: "beaFall", t: 115, e: "in" },
        { p: "beaDip", t: 90 },
        { p: "st1", t: 100, e: "io" }
      ],
      blocked: [ // the whip breaks into drops on the guard
        { p: "beaWind", t: 175, e: "io" },
        { p: "beaLash", t: 80, tool: "whip", hit: "hF", fx: "wash" },
        { p: "beaBackW", t: 125 },
        { p: "st1", t: 120, e: "io" }
      ],
      chain: [ // whip, water ball, surf kick, then a somersault into both whips
        { p: "beaWind", t: 105, e: "io" },
        { p: "beaLash", t: 55, tool: "whip", hit: "hF", push: 1 },
        { p: "beaGather", t: 100, e: "io", dx: -24 },
        { p: "beaPush", t: 95, hit: "hF", shot: "splash", push: 1, fx: "wash" },
        { p: "beaSurfW", t: 85, dx: 20 },
        { p: "beaSurf", t: 60, e: "in", dx: 6, hit: "tF", push: 4, fx: "burst" },
        { p: "beaSurf", t: 30 },
        { p: "beaRoll", t: 135, e: "out", dx: -10 },
        { p: "beaTwin", t: 65, tool: "twin", hit: "hF", knock: true, fx: "wash" },
        { p: "beaTwin", t: 80 },
        { p: "beaDown", t: 120, e: "in" },
        { p: "beaHome", t: 170, e: "io" }
      ],
      special: [ // a water ball, then she calls up a giant wave, surfs its crest and brings it down
        { p: "beaGather", t: 120, e: "io", dx: -24 },
        { p: "beaPush", t: 140, hit: "hF", shot: "splash", push: 2, fx: "wash" },
        { p: "beaCall", t: 170, e: "io", dx: -6 },
        { p: "beaClimb", t: 170, e: "out", dx: 10 },
        { p: "beaRide", t: 260, e: "io", dx: 26 },
        { p: "beaCrash", t: 100, e: "in", dx: 12, hit: "tF", knock: true, push: 16, fx: "crash" },
        { p: "beaCrash", t: 130 },
        { p: "beaDip", t: 100, e: "in" },
        { p: "st1", t: 110, e: "io" }
      ],
      stumble: [ // the water runs off her arms and she shivers until it comes back
        { p: "beaDrip1", t: 270, fx: "drip" },
        { p: "beaDrip2", t: 220 },
        { p: "beaDrip1", t: 240, fx: "drip" },
        { p: "beaDrip2", t: 250 },
        { p: "st1", t: 220, e: "io" }
      ],
      hit: [{ p: "hit", t: 60 }, { p: "hit", t: 90 }, { p: "beaDrip2", t: 90, e: "io" }, { p: "st1", t: 130, e: "io" }],
      knockdown: [
        { p: "kdFly", t: 220, dx: -26 },
        { p: "kdLie", t: 160, e: "in", dx: -12, fx: "dust" },
        { p: "kdBounce", t: 100, dx: -5 },
        { p: "kdLie", t: 160 },
        { p: "crouch", t: 210, e: "io" },
        { p: "st1", t: 170, e: "io" }
      ],
      block: [{ p: "block", t: 110 }, { p: "block", t: 540 }, { p: "st1", t: 170, e: "io" }],
      taunt: [ // bounces a ball of water on one hand
        { p: "beaBowl", t: 130 },
        { p: "beaToss", t: 140 },
        { p: "beaBowl", t: 130, e: "in" },
        { p: "beaToss", t: 130 },
        { p: "st1", t: 160, e: "io" }
      ],
      victory: [{ p: "cheer", t: 310, e: "io" }, { p: "cheer2", t: 290, e: "io" }]
    },
    // the whips reach a long way, so she stands well back for the moves that use only water
    stand: { light: 84, heavy: 74, blocked: 84, chain: 62 },
    reach: {
      light: 44,
      medium: 44,
      heavy: 44,
      launcher: 44,
      blocked: 44,
      chain: 44,
      special: 60,
      stumble: 55
    },
    lines: {
      intro: ["Bea knows the crossing.", "Here comes the tide!"],
      medium: ["Bea changes course.", "A long sweep from the bank!"],
      heavy: ["Bea makes a splash.", "That kick leaves a wake."],
      launcher: ["Bea sends a spray skywards!", "Over the bank!"],
      chain: ["Four stepping stones!", "Bea crosses in four."],
      special: ["Bea rocks back and surges!", "Bank to bank in one rush!"],
      stumble: ["A dry sock at last.", "Both feet steady.", "Try the next stone."],
      blocked: ["The bank holds.", "That stops the flow."],
      victory: ["Dry feet today!", "Made it across!"],
      taunt: ["Fancy a paddle?", "How deep?", "Mind the puddle!"]
    }
  };
  /* ---------- the drawing: a broad-shouldered swimmer carried by the river ---------- */
  var FOAM = '#f4feff';
  function sea(k, f) { return k.mix(k.C.top, '#d8fbff', f); }
  // living water: a thick rope through the points, a paler vein along it and foam at the end
  function rope(k, pts, w0, w1, foam) {
    var i, n = pts.length;
    k.curve(pts, w0, w1, sea(k, 0.25), { g: 200 });
    for (i = 0; i < n - 1; i++) k.line(k.at(pts[i], 0, -w0 * 0.18), k.at(pts[i + 1], 0, -w1 * 0.18), Math.max(1.2, w1 * 0.36), i % 2 ? FOAM : sea(k, 0.7));
    if (foam) { k.ball(pts[n - 1], foam, FOAM, { g: 60 }); if (k.q) { k.ball(k.at(pts[n - 1], -foam * 0.9, -foam * 0.8), foam * 0.6, FOAM); k.ball(k.at(pts[n - 1], -foam * 0.6, foam * 0.9), foam * 0.5, FOAM); } }
  }
  // a bare arm with a thick ribbon of water winding round it, half of each turn passing behind; dry: only the arm
  function arm(k, s, e, h, near, dry) {
    var C = k.C, sk = near ? C.skin : k.mix(C.skin, C.skinD, 0.6), w = near ? 1 : 0.88, n = 11, i, p, v, t, ph = k.t / 230 + (near ? 0 : 2), q = [];
    if (!dry) for (i = 0; i <= n; i++) { t = i / n; p = t < 0.5 ? k.mid(s, e, t * 2) : k.mid(e, h, t * 2 - 1); v = t < 0.4 ? k.dir(s, e) : t > 0.6 ? k.dir(e, h) : k.dir(s, h); q.push({ p: k.along(p, v, 0, Math.sin(t * 13 - ph) * 7 * w), z: Math.cos(t * 13 - ph) }); }
    function turns(front) { for (i = 0; i < n; i++) if ((q[i].z + q[i + 1].z > 0) === front) { k.tube(q[i].p, q[i + 1].p, 6.4 * w, 6.4 * w, front ? sea(k, 0.3) : C.top, { g: 200 }); if (front) k.line(k.at(q[i].p, 0, -1.2), k.at(q[i + 1].p, 0, -1.2), 1.7, FOAM); } }
    if (!dry) turns(false);
    k.tube(s, e, 12 * w, 8 * w, sk, { g: 60 }); k.tube(e, h, 7.6 * w, 5 * w, sk, { g: 60 }); k.ball(h, 3.6 * w, sk, { g: 60 });
    if (!dry) turns(true);
  }
  // the loose end of the ribbon streams away behind the hand
  function streamer(k, h, dx, dy, near) {
    var pts = [h], i, s = near ? 0 : 1.7;
    for (i = 1; i < 6; i++) pts.push(k.at(h, dx * i / 5 + Math.sin(k.t / 210 + s + i) * 1.4, dy * i / 5 + Math.sin(k.t / 170 + s - i * 1.25) * 4.2 * i / 5));
    rope(k, pts, near ? 9 : 7.5, 3, 0); k.ball(pts[5], 2, FOAM);
  }
  // the whip: it uncurls as it flies and is taut as it lands (u = 1 touches)
  function whip(k, h, T, bow) {
    var u = T.u, a = { x: h.x + (T.x - h.x) * u, y: h.y + (T.y - h.y) * u }, v = k.dir(h, a), l = Math.hypot(a.x - h.x, a.y - h.y), pts = [], i, n = 8, s;
    if (l < 4) return;
    for (i = 0; i <= n; i++) { s = i / n; pts.push(k.along(h, v, l * s, -Math.sin(s * 3.14) * bow * (1.25 - u) + Math.sin(s * 9.4 + u * 5) * (6 - u * 3.4))); }
    pts[n] = a; rope(k, pts, 10.5, 6.5, 5.4 + 2 * u);
  }
  function lying(k) { return Math.abs(k.P.ang || 0) > 40 && !k.move || /^kd/.test(k.pose) || k.mood === 'ko'; }
  function draw(k) {
    var C = k.C, P = k.P, T = k.tool, down = lying(k), dry = k.move === 'stumble' && k.key < 4 || down, ground = k.low + Math.max(0, k.cur.air), i, a;
    var fly = Math.max(0, k.cur.air), fx = (P.fF.x + P.fB.x) / 2 + 2, big = k.move === 'special' && k.key >= 3 && k.key < 7;
    // the water she stands on: a turning swirl, and a spout under her when she rises
    if (!down && !big) {
      if (fly > 11) {
        var pts = []; for (i = 0; i <= 5; i++) pts.push({ x: fx + Math.sin(k.t / 110 + i * 1.3) * 3 * (5 - i) / 5, y: ground - 11 - Math.max(0, fly - 9) * i / 5 });
        k.curve(pts, 24, 15, sea(k, 0.2), { g: 200 });
        for (i = 0; i < 5; i++) { a = ((k.t / 330 + i / 5) % 1); k.line({ x: fx - 7, y: ground - 5 - fly * a }, { x: fx + 7, y: ground - 10 - fly * a }, 2, i % 2 ? FOAM : k.mix(C.top, '#ffffff', 0.5)); }
        [-10, -3, 4, 10].forEach(function (x, j) { k.ball({ x: fx + x, y: ground - fly + 1 + (j % 2) * 2 }, 4, FOAM); });
      }
      var r = dry ? 17 : 29; k.egg({ x: fx, y: ground - 2 }, r, 7, 0, C.top, { g: 160 }); k.egg({ x: fx, y: ground - 4 }, r - 4, 5, 0, sea(k, 0.35), { g: 200 }); k.egg({ x: fx + 1, y: ground - 4.6 }, r - 11, 2.6, 0, C.top, { g: 200 });
      for (i = 0; i < 6; i++) { a = i * 1.047 + k.t / 480; if (Math.sin(a) > -0.75) k.ball({ x: fx + Math.cos(a) * (r - 1), y: ground - 3 + Math.sin(a) * 5 }, 2.6 + (i % 2), FOAM); }
      k.line({ x: fx - 9, y: ground - 4 }, { x: fx + 6, y: ground - 5.4 }, 1.3, FOAM);
    }
    if (down) { k.egg({ x: P.hip.x - 6, y: ground - 1 }, 46, 4.4, 0, sea(k, 0.2), { g: 200 }); }
    var swept = k.pose === 'dash' || k.move === 'special', sF = k.B(5, 0.9), sB = k.B(-6, 0.92), two = T && T.kind === 'twin';
    // far arm with its streamer
    if (two) whip(k, P.hB, { x: T.x, y: T.y - 7, u: T.u }, 30);
    else if (!dry) streamer(k, P.hB, swept ? -42 : -26, swept ? 4 : 15, false);
    arm(k, sB, P.eB, P.hB, false, dry);
    // legs: short river shorts, bare shins and bare feet
    [['B', 0.86], ['F', 1]].forEach(function (q) {
      var n = q[0], w = q[1], sk = n === 'F' ? C.skin : k.mix(C.skin, C.skinD, 0.6), kn = P['k' + n], f = P['f' + n], t = P['t' + n], hip = k.B(n === 'F' ? 1 : -2, 0.02);
      function leg() {
        k.tube(kn, f, 7.4 * w, 5 * w, sk, { g: 50 }); k.tube(f, k.at(f, (t.x - f.x) * 1.15, (t.y - f.y) * 1.15), 5 * w, 3.6 * w, sk, { g: 50 });
        k.tube(hip, k.mid(hip, kn, 0.9), 13 * w, 9.4 * w, n === 'F' ? C.leg : C.legD, { g: 120 });
        k.line(k.along(k.mid(hip, kn, 0.86), k.dir(hip, kn), 0, 4), k.along(k.mid(hip, kn, 0.86), k.dir(hip, kn), 0, -4), 2.4, C.acc);
      }
      if (n === 'F') k.over(leg); else leg();
    });
    // a wedge of a swimmer: narrow waist, great shoulders, a sleek suit with a bright flash down the side
    k.over(function () {
      k.tube(k.B(0, 0.04), k.B(0, 0.5), 14, 18, C.leg, { g: 130 }); k.tube(k.B(0, 0.45), k.B(0.5, 0.82), 18, 27, C.leg, { g: 130 });
      k.tube(k.B(-10, 0.88), k.B(10, 0.88), 13, 13, C.leg, { g: 130 });
    });
    k.shape([k.B(10, 0.98), k.B(4, 0.98), k.B(-3, 0.5), k.B(-4, 0.06), k.B(0, 0.06), k.B(2, 0.48)], C.acc);
    k.shape([k.B(11.5, 0.8), k.B(8.4, 0.86), k.B(3.5, 0.5), k.B(6.6, 0.46)], C.top);
    // head: a black bun, a bright band with flying ends
    k.tube(k.B(0, 0.98), P.neck, 9, 8, C.skinD); var R = k.L.head, sw = Math.sin(k.t / 200) * 2;
    var kn = k.H(-6.6, 3); k.curve([kn, k.at(kn, -10, 1 + sw), k.at(kn, -19, -1 - sw + (swept ? -2 : 4))], 4.4, 2, C.acc, { g: 80 });
    k.ball(k.H(-4.6, 9.4), 6.4, C.hair, { g: 120 }); k.ball(k.H(-1, 1.6), R + 1, C.hair, { g: 110 });
    k.ball(k.H(1, 0), R, C.skin, { g: 50 }); k.egg(k.H(-2.4, 5), R * 0.86, R * 0.56, k.headDeg - 14, C.hair, { g: 120 });
    k.line(k.H(-6.8, 2.6), k.H(6.6, 5.2), 3.4, C.acc); k.ball(k.H(-1.6, -1), 1.9, C.skinD);
    k.face({ f: 4.6, u: 0, brow: k.mood !== 'fight' });
    // the near arm, its streamer or its whip
    if (T && T.kind === 'whip' || two) whip(k, P.hF, T, two ? 22 : 30);
    k.over(function () { arm(k, sF, P.eF, P.hF, true, dry); });
    if (!dry && !(T && T.kind === 'whip' || two)) {
      if (k.pose === 'beaWind') streamer(k, P.hF, -34, -10, true); else if (k.pose !== 'beaGather' && k.pose !== 'beaBowl' && k.pose !== 'beaToss' && k.pose !== 'block') streamer(k, P.hF, swept ? -34 : -8, swept ? 2 : 24, true);
    }
    // a guard of water, a ball gathering in her hands, a ball bounced on one hand
    if (k.pose === 'block' && !down) {
      var q = k.mid(P.hF, P.hB, 0.5), sh = []; for (i = 0; i <= 6; i++) { a = -1.45 + i * 0.5; sh.push({ x: q.x - 8 + Math.cos(a) * 20, y: q.y + 6 + Math.sin(a) * 30 + Math.sin(k.t / 130 + i) }); }
      rope(k, sh, 8, 9, 0); k.ball(sh[0], 4.6, FOAM); k.ball(sh[6], 5, FOAM);
    }
    if (k.pose === 'beaGather') { a = 3 + 7 * k.u; q = k.at(k.mid(P.hF, P.hB, 0.5), 4, -2); k.ball(q, a, C.top, { g: 200 }); k.ball(k.at(q, -a * 0.35, -a * 0.4), a * 0.36, FOAM); }
    if (k.pose === 'beaBowl' || k.pose === 'beaToss') { q = k.at(P.hF, 0, -10 - (k.pose === 'beaToss' ? 14 * k.u : 14 * (1 - k.u))); k.ball(q, 7, C.top, { g: 200 }); k.ball(k.at(q, -2.4, -2.6), 2.4, FOAM); }
  }
  // which key of the special is playing, and how far through it
  function part(f) { var K = f.keys, k = K && K[f.ki]; if (!k || K[0].mv !== 'special') return null; return { i: f.ki, u: Math.min(1, f.kt / k.t) }; }
  // how tall the wave behind her is (px), from the move she is in: she surfs in on a small one, and calls up a giant
  function swell(f, D) {
    var s = part(f), K = f.keys, k = K && K[f.ki], prev = K && f.ki > 0 && K[f.ki - 1], u, n;
    if (s && s.i >= 2 && s.i < 8) return s.i === 2 ? 66 * s.u : s.i === 7 ? 40 * (1 - s.u) : Math.max(66 * (s.i === 3 ? 1 : 0), D.GY - (f.pts.fF ? Math.max(f.pts.fF[1], f.pts.fB[1]) : D.GY - 60) + 8);
    if (!k) return 0; u = Math.min(1, f.kt / k.t); n = k.pn;
    if (n === 'dash') return 26 * Math.min(1, u * 3, (1 - u) * 5);
    if (n === 'beaSurfW') return 62 * u;
    if (n === 'beaSurf') return prev && prev.pn === 'beaSurf' ? 62 * (1 - u) : 62;
    return 0;
  }
  /* One wave: h tall, z wide, its middle at x + ox. It rises behind her, curls past her and hangs over the opponent.
     tone 1 is the towering one at the back of the special, darker and simpler. */
  function crest(D, f, t, h, z, ox, tone) {
    var c = D.cx, d = f.face, x = f.x + d * ox, i, w, m = Math.min(2, z);
    function p(a, b) { return [x + d * a * z, D.GY + (tone ? 10 : 0) - b * h]; }
    function path(o) { c.beginPath(); o.forEach(function (q, j) { if (!j) c.moveTo(q[0][0], q[0][1]); else c.bezierCurveTo(q[0][0], q[0][1], q[1][0], q[1][1], q[2][0], q[2][1]); }); }
    path([[p(-190, -0.03)], [p(-120, 0.05), p(-70, 0.86), p(-14, 1)], [p(26, 1.13), p(66, 1.02), p(76, 0.66)], [p(66, 0.84), p(38, 0.8), p(34, 0.5)], [p(32, 0.24), p(52, 0.06), p(84, -0.03)]]); c.closePath();
    var g = c.createLinearGradient(0, D.GY - h, 0, D.GY), base = tone ? D.mix(f.col.top, '#06224e', 0.45) : f.col.top;
    g.addColorStop(0, D.mix(base, '#d8fbff', tone ? 0.4 : 0.55)); g.addColorStop(0.45, D.mix(base, '#d8fbff', 0.15)); g.addColorStop(1, tone ? '#0a2750' : f.col.topD); c.fillStyle = g; c.fill();
    if (!tone) { c.strokeStyle = '#140c2c'; c.lineWidth = 1.5; c.stroke(); }
    // streaks drawn up its back, then the white lip of the curl
    c.lineCap = 'round'; for (i = 0; i < 6; i++) { w = i * 0.13; c.strokeStyle = i % 2 ? (tone ? 'rgba(190,240,255,.35)' : 'rgba(255,255,255,.6)') : D.mix(base, '#0a1c50', 0.3); c.lineWidth = (i % 2 ? 2 : 4) * m; path([[p(-150 + i * 27, 0.02)], [p(-90 + i * 20, 0.1), p(-48 + i * 12, 0.72 - w * 0.5), p(-8 + i * 6, 0.93 - w)]]); c.stroke(); }
    c.strokeStyle = FOAM; c.lineWidth = 6 * m; path([[p(-40, 0.93)], [p(6, 1.12), p(64, 1.06), p(76, 0.66)]]); c.stroke();
    c.fillStyle = FOAM; for (i = 0; i < 7; i++) { w = p(76 - i * 9, 0.66 + 0.4 * Math.sin(i * 0.33)); c.beginPath(); c.arc(w[0], w[1] + Math.sin(t / 80 + i) * 1.5, (7 - i * 0.6) * m, 0, 7); c.fill(); }
    if (!D.reduce) for (i = 0; i < 8; i++) { w = p(78 + (i * 13 % 17), 0.62 - ((t / 500 + i / 8) % 1) * 0.55); c.fillRect(w[0], w[1], 3 * m, 3 * m); }
  }
  function wave(D, f, t, front) {
    var h = swell(f, D), s = part(f), c = D.cx, d = f.face, x = f.x - (s ? 0 : d * 14), i, w, z = s ? 1 : 0.5;
    if (h < 3) return;
    if (front) { // foam boiling along the foot of the wave
      c.fillStyle = FOAM; for (i = 0; i < 11; i++) { w = (5 + (i * 7 % 5) + Math.sin(t / 90 + i * 2) * 2) * (s ? 1 : 0.6); c.beginPath(); c.arc(x + d * (-96 + i * 16.5) * z, D.GY + 1 - (i % 3) * 2, w * Math.min(1, h / 30), 0, 7); c.fill(); }
      return;
    }
    // in the special a wave taller than the sky rolls in behind the one she rides, and falls on the opponent
    if (s && s.i < 7) { var e = s.i === 2 ? s.u * 0.4 : s.i === 3 ? 0.4 + 0.35 * s.u : s.i === 4 ? 0.75 + 0.25 * s.u : s.i === 5 ? 1 - 0.55 * s.u * s.u : 0.45 * (1 - s.u); if (e > 0.05) crest(D, f, t, 215 * e, 1.75, -78 + 40 * Math.min(1, e) + (s.i === 5 ? 40 * s.u : s.i === 6 ? 40 : 0), 1); }
    crest(D, f, t, h, z, s ? 0 : -14, 0);
  }
  function drops(S, x, y, n, v, cols) { for (var i = 0; i < n; i++) S.add({ k: 'sq', x: x + S.rnd(-5, 5), y: y + S.rnd(-5, 5), vx: S.rnd(-0.09, 0.12) * v, vy: -S.rnd(0.04, 0.2) * v, g: 0.0006, life: S.rnd(380, 680), max: 680, col: S.pick(cols), sz: 3 }); }
  F.art = {
    draw: draw,
    under: function (D, f, t) { wave(D, f, t, false); },
    over: function (D, f, t) { wave(D, f, t, true); },
    shots: {
      // a heavy ball of water, wobbling, with a tail of foam
      splash: function (D, x, y, dir, col, t) {
        var c = D.cx, b = x - dir * 11, w = Math.sin(t / 45) * 1.2, i, water = col === F.col.acc ? F.col.top : F.col.acc; // her water's colour, in either palette
        c.fillStyle = FOAM; for (i = 0; i < 5; i++) { c.beginPath(); c.arc(b - dir * (9 + i * 6), y + Math.sin(t / 60 + i * 1.4) * 4, 5.5 - i, 0, 7); c.fill(); }
        c.fillStyle = '#140c2c'; c.beginPath(); c.ellipse(b, y, 13 + w, 12 - w, 0, 0, 7); c.fill();
        c.fillStyle = water; c.beginPath(); c.ellipse(b, y, 11.6 + w, 10.6 - w, 0, 0, 7); c.fill();
        c.fillStyle = D.mix(water, '#ffffff', 0.55); c.beginPath(); c.ellipse(b - 1, y - 2, 8, 6.4, 0, 0, 7); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(b - 3, y - 5, 3.6, 2.4, -0.5, 0, 7); c.fill();
      }
    },
    fx: {
      // water bursting where a kick or a wave lands
      burst: function (S, f, foe) { var y = f.pts.tF ? f.pts.tF[1] : S.GY - 40; drops(S, foe.x - f.face * 8, y, 12, 1.2, [f.col.top, FOAM, '#9fd4ff']); },
      // the whip or the ball breaking over the opponent
      wash: function (S, f, foe) {
        var x = foe.x - f.face * 6, y = foe.pts.chest ? foe.pts.chest[1] + 8 : S.GY - 50, col = f.col.top; drops(S, x, y, 9, 1, [col, FOAM]);
        S.own(300, function (D, g) { var c = D.cx, i, a; c.globalAlpha = 1 - g; for (i = 0; i < 9; i++) { a = i / 9 * 6.283; c.fillStyle = i % 2 ? col : FOAM; c.beginPath(); c.ellipse(x + Math.cos(a) * (8 + 22 * g), y + Math.sin(a) * (7 + 18 * g), 6 * (1 - g * 0.6), 3, a, 0, 7); c.fill(); } });
      },
      // the last of her water drips off
      drip: function (S, f) { ['hF', 'hB'].forEach(function (h) { var p = f.pts[h]; if (p) for (var i = 0; i < 4; i++) S.add({ k: 'sq', x: p[0] + S.rnd(-3, 3), y: p[1], vx: 0, vy: S.rnd(0, 0.03), g: 0.0005, life: 420, max: 420, col: f.col.top, sz: 2 }); }); },
      // the giant wave comes down: a wall of white water and rings running over the sand
      crash: function (S, f, foe) {
        var x = foe.x, d = f.face, col = f.col.top; S.ring(x); drops(S, x, S.GY - 30, 22, 1.7, [col, FOAM, '#9fd4ff']);
        S.own(850, function (D, g) {
          var c = D.cx, i, q = 1 - Math.pow(1 - Math.min(1, g * 2.4), 3), h; c.globalAlpha = 1 - g * g;
          for (i = 0; i < 13; i++) { h = (1 - Math.abs(i - 6) / 7.5) * 86 * q * (1 - g * 0.75) + 6; c.fillStyle = i % 2 ? FOAM : col; c.beginPath(); c.ellipse(x + (i - 6) * (6 + 7 * q), D.GY + 4, 8, h, (i - 6) * 0.05, 0, 7); c.fill(); }
        }, true);
        S.own(900, function (D, g) { var c = D.cx, i; c.globalAlpha = 1 - g; c.fillStyle = FOAM; for (i = 0; i < 12; i++) { c.beginPath(); c.ellipse(x + d * (i - 5) * (5 + 12 * g), D.GY + 5 + (i % 3) * 2, 9 * (1 - g * 0.5), 3.4, 0, 0, 7); c.fill(); } });
      }
    },
    // the special's backdrop: a storm-green sea under a pale moon, rows of swell rolling across the whole sky
    backdrop: function (D, t, f) {
      var c = D.cx, W = D.W, i, x, y, d = f ? f.face : 1;
      var g = c.createLinearGradient(0, 0, 0, 190); g.addColorStop(0, '#052a4a'); g.addColorStop(0.5, '#0b6f86'); g.addColorStop(1, '#7be0c8'); c.fillStyle = g; c.fillRect(-W, -60, W * 3, 250);
      c.fillStyle = '#eafff2'; c.beginPath(); c.arc(W / 2 + d * 70, 58, 26, 0, 7); c.fill(); D.glow(W / 2 + d * 70, 58, 80, '#bfffe8', 0.6);
      [['#0e5c86', 92, 15, 60], ['#0b4778', 118, 14, 78], ['#0a3468', 146, 12, 96]].forEach(function (r, n) {
        var o = (t * 0.05 * (n + 1) * d) % r[3]; c.fillStyle = r[0]; c.beginPath(); c.moveTo(-90, 190);
        for (x = -90; x <= W + 90; x += 6) { i = (((x - o) % r[3]) + r[3]) % r[3] / r[3]; y = r[1] - r[2] * Math.pow(Math.abs(Math.sin(i * 3.1416)), 0.55); c.lineTo(x, y); } c.lineTo(W + 90, 190); c.fill();
c.strokeStyle = 'rgba(190,245,240,' + (0.25 + n * 0.12) + ')'; c.lineWidth = 2; c.stroke();
      });
      c.fillStyle = '#0a2750'; c.fillRect(-W, 160, W * 3, 90); c.fillStyle = 'rgba(159,212,255,.35)'; for (i = 0; i < 14; i++) c.fillRect(((i * 71 + t * 0.06 * d) % (W + 80) + W + 80) % (W + 80) - 40, 166 + (i * 13) % 46, 34, 2);
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).bea = F;
})(this);
