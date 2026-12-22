/* Integer Fighters: Cass Quarry. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "cass",
    cpu: false,
    boss: true,
    name: "Cass Quarry",
    title: "the Rockbreaker",
    special: "LANDSLIDE",
    dance: ["down", "left", "down", "right"],
    len: { th: 15, sh: 15, tor: 24, neck: 3, head: 8, ua: 12, fa: 12, foot: 6 },
    w: { th: 11, sh: 9, ua: 8, fa: 8, tor: 19, glove: 4.4 },
    col: { out: "#140c1c", skin: "#f1c8a0", skinD: "#b37d55", top: "#ff9eb0", topD: "#a24a64", leg: "#3b3046", legD: "#140c1c", shoe: "#ffd98a", glove: "#cdbda6", hair: "#140c1c", acc: "#ffe07a", trim: "#5f564e" },
    po: {
      st1: { lean: 20, head: -14, aF: [16, 26], aB: [-52, 26], lF: [32, -34], lB: [-30, -16], air: 0, rot: 0, sx: 0 },
      st2: { lean: 25, head: -18, aF: [8, 34], aB: [-58, 32], lF: [36, -46], lB: [-32, -24], air: 0, rot: 0, sx: 0 },
      dash: { lean: 36, head: -22, aF: [10, 90], aB: [-70, 50], lF: [54, -70], lB: [-46, -30], air: 0, rot: 0, sx: 0 },
      hop: { lean: -4, head: 0, aF: [30, 60], aB: [-30, 40], lF: [40, -70], lB: [-10, -60], air: 5, rot: 0, sx: 0 },
      hit: { lean: -26, head: -16, aF: [-10, 30], aB: [-50, 20], lF: [36, -24], lB: [-34, -10], air: 0, rot: 0, sx: -7 },
      block: { lean: 18, head: 6, aF: [52, 40], aB: [44, 50], lF: [36, -56], lB: [-40, -26], air: 0, rot: 0, sx: -6 },
      cheer: { lean: -4, head: -6, aF: [206, 10], aB: [140, 14], lF: [26, -20], lB: [-26, -12], air: 7, rot: 0, sx: 0 },
      cheer2: { lean: 4, head: -4, aF: [254, -70], aB: [84, 80], lF: [34, -46], lB: [-34, -26], air: 0, rot: 0, sx: 0 },
      hide: { lean: 44, head: 20, aF: [40, 120], aB: [50, 120], lF: [66, -110], lB: [-10, -88], air: 0, rot: 0, sx: 0 },
      crouch: { lean: 34, head: -22, aF: [10, 30], aB: [-20, 30], lF: [62, -100], lB: [-14, -76], air: 0, rot: 0, sx: 0 },
      kdFly: { lean: -6, head: -8, aF: [130, 10], aB: [100, 10], lF: [20, -8], lB: [-10, -6], air: 20, rot: -46, sx: 0 },
      kdLie: { lean: 0, head: 0, aF: [38, 30], aB: [16, 12], lF: [22, -30], lB: [2, -4], air: 0, rot: -88, sx: 0 },
      kdBounce: { lean: 0, head: -6, aF: [70, 10], aB: [40, 10], lF: [34, -20], lB: [10, -10], air: 5, rot: -80, sx: 0 },
      cassCock: { lean: -8, head: 6, aF: [-70, 70], aB: [30, 70], lF: [20, -20], lB: [-34, -20], air: 0, rot: 0, sx: -6 },
      cassKnuckle: { lean: 28, head: -14, aF: [62, 2], aB: [-60, 40], lF: [48, -44], lB: [-44, -6], air: 0, rot: 0, sx: 12 },
      cassHook: { lean: 30, head: -14, aF: [-60, 40], aB: [52, 20], lF: [48, -50], lB: [-46, -8], air: 0, rot: 0, sx: 16 },
      cassNurse: { lean: -4, head: 10, aF: [-60, 20], aB: [70, 90], lF: [24, -24], lB: [-30, -16], air: 0, rot: 0, sx: -8 },
      cassLoad: { lean: 34, head: -18, aF: [-96, 0], aB: [40, 40], lF: [48, -60], lB: [-36, -34], air: 0, rot: 0, sx: -4 },
      cassBowl: { lean: 48, head: -34, aF: [6, 6], aB: [-90, 20], lF: [70, -84], lB: [-58, -14], air: 0, rot: 0, sx: 6 },
      cassHeave: { lean: -14, head: -4, aF: [222, -6], aB: [168, 8], lF: [24, -26], lB: [-28, -12], air: 0, rot: 0, sx: -2 },
      cassPound: { lean: 62, head: -44, aF: [-24, 4], aB: [-34, 6], lF: [58, -92], lB: [-30, -60], air: 0, rot: 0, sx: 2 },
      cassDig: { lean: 44, head: -30, aF: [-50, 4], aB: [10, 60], lF: [66, -104], lB: [-20, -78], air: 0, rot: 0, sx: 0 },
      cassRip: { lean: 18, head: -10, aF: [40, 30], aB: [-60, 40], lF: [30, -50], lB: [-20, -30], air: 28, rot: 0, sx: 6 },
      cassUpper: { lean: 8, head: -16, aF: [100, 12], aB: [-60, 30], lF: [88, -124], lB: [34, -112], air: 50, rot: 0, sx: 14 },
      cassFall: { lean: 14, head: -10, aF: [60, 40], aB: [-40, 40], lF: [40, -60], lB: [-20, -40], air: 20, rot: 0, sx: 4 },
      cassLeap: { lean: -18, head: -6, aF: [222, -6], aB: [172, 8], lF: [50, -90], lB: [20, -90], air: 44, rot: 0, sx: 0 },
      cassSmash: { lean: 50, head: -34, aF: [28, 8], aB: [22, 10], lF: [36, -60], lB: [-34, -40], air: 14, rot: 0, sx: 4 },
      cassOuch: { lean: -14, head: 10, aF: [70, 100], aB: [-40, 40], lF: [20, -20], lB: [-30, -14], air: 0, rot: 0, sx: -6 },
      cassRide: { lean: 2, head: -8, aF: [206, -8], aB: [148, 14], lF: [26, -30], lB: [-28, -20], air: 34, rot: 0, sx: 0 },
      cassHurl: { lean: 40, head: -26, aF: [60, 10], aB: [50, 10], lF: [40, -50], lB: [-40, -20], air: 34, rot: 0, sx: 6 },
      cassHopA: { lean: 16, head: 12, aF: [36, 30], aB: [-70, 30], lF: [86, -120], lB: [-4, -10], air: 7, rot: 0, sx: 0 },
      cassHopB: { lean: 22, head: 16, aF: [30, 20], aB: [-90, 20], lF: [90, -130], lB: [-2, -22], air: 0, rot: 0, sx: 0 },
      cassKnockA: { lean: 4, head: 0, aF: [30, 60], aB: [84, 40], lF: [28, -28], lB: [-30, -16], air: 0, rot: 0, sx: 0 },
      cassKnockB: { lean: 8, head: -6, aF: [56, 40], aB: [56, 44], lF: [30, -32], lB: [-30, -18], air: 0, rot: 0, sx: 0 }
    },
    moves: {
      light: [ // one stone knuckle, straight ahead, with chips flying
        { p: "cassCock", t: 170, e: "io" },
        { p: "cassKnuckle", t: 60, hit: "hF", fx: "chips" },
        { p: "cassKnuckle", t: 80 },
        { p: "st1", t: 90, e: "io" }
      ],
      medium: [ // bowls a boulder along the sand
        { p: "cassLoad", t: 200, e: "io" },
        { p: "cassBowl", t: 170, shot: "boulder", hit: "hF", fx: "chips" },
        { p: "cassBowl", t: 40 },
        { p: "st1", t: 90, e: "io" }
      ],
      heavy: [ // pounds the ground, and a pillar of rock bursts out under the opponent
        { p: "cassHeave", t: 180, e: "io" },
        { p: "cassPound", t: 90, e: "in", fx: "crack" },
        { p: "cassPound", t: 90, tool: "pillar", hit: "hF", push: 12, fx: "chips" },
        { p: "cassPound", t: 150 },
        { p: "st1", t: 90, e: "io" }
      ],
      launcher: [ // digs a fist into the sand and rips it up through the chin
        { p: "cassDig", t: 180, e: "io", fx: "dust" },
        { p: "cassRip", t: 100, e: "in", dx: 4, fx: "furrow" },
        { p: "cassUpper", t: 70, dx: 5, hit: "hF", knock: true, fx: "chips" },
        { p: "cassUpper", t: 90 },
        { p: "cassFall", t: 100, e: "in" },
        { p: "crouch", t: 70, e: "in", fx: "dust" },
        { p: "st1", t: 90, e: "io" }
      ],
      blocked: [ // the guard holds: she shakes a sore stone hand
        { p: "cassCock", t: 190, e: "io" },
        { p: "cassKnuckle", t: 60, hit: "hF", fx: "chips" },
        { p: "cassOuch", t: 140, e: "io" },
        { p: "st1", t: 110, e: "io" }
      ],
      chain: [ // left stone, right stone, a pillar, then both fists from above
        { p: "cassCock", t: 110, e: "io" },
        { p: "cassKnuckle", t: 60, hit: "hF", push: 1, fx: "chips" },
        { p: "cassKnuckle", t: 40 },
        { p: "cassHook", t: 110, e: "out", hit: "hB", push: 1, fx: "chips" },
        { p: "cassHook", t: 40 },
        { p: "cassHeave", t: 120, e: "io" },
        { p: "cassPound", t: 70, e: "in", fx: "crack" },
        { p: "cassPound", t: 80, tool: "pillar", hit: "hF", push: 1, fx: "chips" },
        { p: "cassLeap", t: 150, e: "out", dx: 4 },
        { p: "cassSmash", t: 90, e: "out", dx: 4, hit: "hF", knock: true, fx: "crack" },
        { p: "cassSmash", t: 70 },
        { p: "st1", t: 160, e: "io" }
      ],
      special: [ // splits the mountain, rides a pillar into the sky and throws the biggest boulder of all
        { p: "cassHeave", t: 190, e: "io" },
        { p: "cassPound", t: 120, e: "in", fx: "crack" },
        { p: "cassRide", t: 230, e: "out", dx: -12, fx: "slide" },
        { p: "cassRide", t: 210 },
        { p: "cassHurl", t: 140, e: "in", tool: "mountain", hit: "hF", knock: true, push: 16, fx: "crash" },
        { p: "cassHurl", t: 130 },
        { p: "crouch", t: 120, e: "in", fx: "dust" },
        { p: "st1", t: 160, e: "io" }
      ],
      stumble: [ // a pebble in her boot: hops on one foot and shakes it out
        { p: "cassHopA", t: 210, e: "io" },
        { p: "cassHopB", t: 170, e: "in", fx: "pebble" },
        { p: "cassHopA", t: 190, e: "io" },
        { p: "cassHopB", t: 170, e: "in", fx: "pebble" },
        { p: "crouch", t: 240, e: "io", fx: "dust" },
        { p: "st1", t: 220, e: "io" }
      ],
      hit: [{ p: "hit", t: 80 }, { p: "hit", t: 130 }, { p: "st1", t: 160, e: "io" }],
      knockdown: [ // topples stiff as a statue
        { p: "kdFly", t: 260, dx: -26, e: "in" },
        { p: "kdLie", t: 130, dx: -8, e: "in", fx: "dust" },
        { p: "kdBounce", t: 80, dx: -3 },
        { p: "kdLie", t: 200 },
        { p: "crouch", t: 220, e: "io" },
        { p: "st1", t: 130, e: "io" }
      ],
      block: [{ p: "block", t: 130 }, { p: "block", t: 530 }, { p: "st1", t: 160, e: "io" }], // pulls a slab of rock up for a wall
      taunt: [{ p: "cassKnockA", t: 140 }, { p: "cassKnockB", t: 90, e: "in" }, { p: "cassKnockA", t: 130 }, { p: "cassKnockB", t: 90, e: "in" }, { p: "st1", t: 240, e: "io" }], // knocks her fists together
      victory: [{ p: "cheer", t: 300, e: "out" }, { p: "cheer2", t: 300, e: "in" }]
    },
    // the boulder rolls and the ground does the rest, so she keeps her distance
    stand: { medium: 84, heavy: 66, special: 72 },
    reach: {
      light: 48,
      medium: 48,
      heavy: 48,
      launcher: 48,
      blocked: 48,
      chain: 48,
      special: 66,
      stumble: 55
    },
    lines: {
      intro: ["Cass rolls in from the quarry!", "Stand back, Rockbreaker on the sand."],
      medium: ["Cass chips away.", "A solid knock from Cass."],
      heavy: ["Cass breaks new ground!", "Rock bursts from the sand!"],
      launcher: ["Up like a loose boulder!", "Cass splits the rock."],
      chain: ["Four blows, one wall down!", "Cass digs through the chain."],
      special: ["Landslide!", "The whole hill comes down!"],
      stumble: ["A pebble in the boot.", "Dust off the gauntlets.", "Back to the rock face."],
      blocked: ["Rock meets a wall.", "That guard is solid too."],
      victory: ["Solid as bedrock!", "Another rock broken!"],
      taunt: ["Rock or paper?", "Bring a shovel?", "Feeling solid?"]
    }
  };
  /* ---------- the drawing: a quarry worker whose arms and shoulders are rock, with crystals growing from her hair ---------- */
  var GEM = '#6fe0d2', SAND = '#dcb47c'; // the crystals; the sand heaped round what she raises
  var RAD = [1, 0.84, 1.06, 0.9, 1.02, 0.86, 1.08, 0.92, 0.98];
  // a chiselled boulder: a ring of flat faces round a front face, each lit its own way
  function rock(k, c, r, deg, col, seed, n) {
    var a, i, o = [], m = [], q; n = k.q ? n || 7 : 5;
    for (i = 0; i < n; i++) { a = k.rad(deg + i * 360 / n); q = r * RAD[(i + seed) % 9]; o.push({ x: c.x + Math.cos(a) * q, y: c.y + Math.sin(a) * q }); a += 0.25; q *= 0.5; m.push({ x: c.x + Math.cos(a) * q - r * 0.06, y: c.y + Math.sin(a) * q - r * 0.1 }); }
    for (i = 0; i < n; i++) { a = k.rad(deg + (i + 0.5) * 360 / n); var j = (i + 1) % n; k.slab([o[i], o[j], m[j], m[i]], (i + seed) % 3 ? col : k.dark(col, 0.86), Math.cos(a) * 0.86, Math.sin(a) * 0.86, { g: 30 }); }
    k.slab(m, k.mix(col, '#ffffff', 0.14), -0.05, -0.15);
  }
  // a length of craggy stone: three faces along it, with broken edges
  function crag(k, a, b, w0, w1, col) {
    var v = k.dir(a, b), l = Math.hypot(b.x - a.x, b.y - a.y), h0 = w0 / 2, h1 = w1 / 2, s = { x: -v.y, y: v.x }, p = function (t, y) { return k.along(a, v, l * t, y); };
    k.slab([p(-0.1, -h0), p(0.4, -(h0 + h1) * 0.58), p(1, -h1), p(1, -h1 * 0.3), p(0, -h0 * 0.35)], col, -s.x * 0.85, -s.y * 0.85, { g: 30 });
    k.slab([p(0, -h0 * 0.35), p(1, -h1 * 0.3), p(1.06, h1 * 0.4), p(0, h0 * 0.35)], k.mix(col, '#ffffff', 0.12), 0, 0);
    k.slab([p(0, h0 * 0.35), p(1.06, h1 * 0.4), p(1, h1), p(0.6, (h0 + h1) * 0.56), p(-0.1, h0)], k.dark(col, 0.86), s.x * 0.85, s.y * 0.85);
  }
  function crystal(k, a, deg, l, w, col) {
    var v = { x: Math.cos(k.rad(deg)), y: Math.sin(k.rad(deg)) }, tip = k.along(a, v, l, -w * 0.3), e = k.along(a, v, l * 0.94, w * 0.35), s1 = k.along(a, v, l * 0.74, -w), s2 = k.along(a, v, l * 0.7, w);
    k.slab([k.along(a, v, 0, -w * 0.8), s1, tip, e, a], k.mix(col, '#ffffff', 0.35), v.y * 0.7, -v.x * 0.7, { g: 240 }); k.slab([a, e, s2, k.along(a, v, 0, w * 0.8)], k.dark(col, 0.82), -v.y * 0.7, v.x * 0.7, { g: 120 });
  }
  function arm(k, s, e, h, near) {
    var C = k.C, col = near ? C.glove : k.dark(C.glove, 0.66), v = k.dir(e, h), deg = Math.atan2(v.y, v.x) * 180 / Math.PI;
    crag(k, s, e, 15, 14, k.dark(col, 0.85)); crag(k, e, h, 17, 25, col);
    if (near) { k.neon(k.along(e, v, 3, -2), k.along(e, v, 9, 2), 1.8, C.acc); k.neon(k.along(e, v, 9, 2), k.along(e, v, 14, -3), 1.8, C.acc); }
    rock(k, k.along(h, v, 3), near ? 15 : 13.5, deg + 20, col, near ? 2 : 5, near ? 6 : 5);
  }
  function pillar(k, x, top, ground, lean, col, w) {
    var h = ground - top; if (h < 3) return;
    crag(k, { x: x - lean, y: ground + 3 }, { x: x, y: top + 6 }, w * 1.35, w * 0.8, col);
    k.slab([{ x: x - w * 0.42, y: top + 7 }, { x: x - w * 0.12, y: top - 3 }, { x: x + w * 0.34, y: top }, { x: x + w * 0.44, y: top + 8 }], k.mix(col, '#ffffff', 0.35), 0, -0.9);
    if (h > 20) { crag(k, { x: x - lean - w * 0.75, y: ground + 4 }, { x: x - w * 0.62, y: ground - h * 0.42 }, w * 0.7, w * 0.28, k.dark(col, 0.85)); crag(k, { x: x - lean + w * 0.85, y: ground + 4 }, { x: x + w * 0.9, y: ground - h * 0.32 }, w * 0.6, w * 0.24, k.dark(col, 0.9)); }
    k.egg({ x: x - lean, y: ground + 4 }, w * 1.25, 4.5, 0, SAND);
  }
  function draw(k) {
    var P = k.P, C = k.C, T = k.tool, ground = k.low + Math.max(0, k.cur.air), down = /^kd/.test(k.pose) || (k.mood === 'ko' && Math.abs(P.ang || 0) > 40), up = k.trunk.up, fr = k.trunk.fr, hd = k.headDeg, stone = C.glove, riding = k.move === 'special' && k.cur.air > 6 && (k.pose === 'cassRide' || k.pose === 'cassHurl');
    if (riding) pillar(k, P.hip.x + 1, k.low - 2, ground, 0, k.dark(stone, 0.8), 40); // the pillar she rides up on
    var sB = k.B(down ? 6 : 9, 0.9), sF = k.B(down ? 10 : -5, 0.84), H = function (f, u) { return k.at(k.H(f, u), up.x * 7, up.y * 7); };
    arm(k, sB, P.eB, P.hB, false); rock(k, k.along(sB, up, 2, 3), 16, k.trunk.deg, k.dark(stone, 0.66), 4, 5);
    // legs: canvas trousers and iron-shod boots
    [[P.kB, P.fB, P.tB, 0.72], [P.kF, P.fF, P.tF, 1]].forEach(function (l, i) {
      function part() {
        var c = k.dark(k.mix(C.leg, '#ffffff', 0.16), l[3]), v = k.dir(l[1], l[2]); k.tube(l[0], l[1], 13, 10, c); k.tube(P.hip, l[0], 20, 15, k.dark(C.top, 0.94 * l[3])); k.tube(k.mid(P.hip, l[0], 0.92), l[0], 15.5, 15.5, k.dark(C.topD, l[3]));
        k.tube(k.mid(l[0], l[1], 0.62), l[1], 13, 12, k.dark(C.shoe, 0.6 * l[3])); k.tube(k.along(l[1], v, -2), k.along(l[2], v, 3), 11, 10, k.dark(C.shoe, l[3]), { g: 60 });
      }
      if (i) k.over(part); else part();
    });
    // a narrow waist, a pink work vest, a belt with a crystal buckle
    k.tube(k.B(0, 0.12), k.B(0, 0.44), 17, 19, C.skin); k.tube(k.B(0, 0.42), k.B(0, 0.86), 19, 25, C.top, { g: 30 });
    k.slab([k.B(2, 0.94), k.B(12, 0.84), k.B(9, 0.6)], C.skin, 0.3, -0.2);
    k.tube(k.B(-8, 0.08), k.B(8, 0.08), 7, 7, C.trim, { g: 80 }); k.ball(k.B(8, 0.08), 3.4, C.acc, { g: 200 });
    // the head: dark hair swept back into a crest of crystals
    k.tube(P.neck, H(0, 0), 9, 9, C.skinD);
    var geode = H(-9.5, 5.5); [[-160, 19, 6.4], [-52, 18, 6], [-106, 23, 7.6]].forEach(function (c) { crystal(k, geode, hd + c[0] - 14, c[1], c[2], GEM); }); rock(k, geode, 12, hd, k.dark(stone, 0.8), 6, 5);
    k.egg(H(-1.4, 1.4), 12, 11.4, hd, k.mix(C.hair, C.topD, 0.3), { g: 60 }); k.egg(H(1.6, -1.2), 10, 9.6, hd, C.skin); k.egg(H(3, -5), 6.4, 4.6, hd, C.skin);
    k.egg(H(1, 6), 9, 4.4, hd + 14, k.mix(C.hair, C.topD, 0.3)); // a fringe, and work goggles pushed up over it
    k.line(H(-8, 3.4), H(6, 7.4), 2.6, C.topD); k.egg(H(6, 6.8), 4.6, 3.8, hd - 40, C.trim); k.egg(H(6.6, 7), 2.8, 2.3, hd - 40, C.top, { g: 200 });
    k.egg(H(-5, -4.6), 4, 7.4, hd + 10, k.mix(C.hair, C.topD, 0.3)); k.egg(H(5.4, -2.2), 3, 2, hd, k.mix(C.skin, C.top, 0.6)); sprite(k, H);
    if (k.mood === 'fight' || k.mood === 'hurt') k.line(H(2.2, 2.4), H(0.2, 3.6), 1.6, C.out); // a flick of lash
    k.slab([H(-4.6, -8), H(-2.8, -10), H(-4.6, -13), H(-6.4, -10)], GEM, 0.3, -0.3, { g: 200 }); // a crystal earring
    if (k.pose === 'cassLoad') rock(k, k.at(P.hF, 0, 2), 14 * Math.min(1, 0.3 + k.u), 40, stone, 1);
    // the near arm and its boulder of a shoulder
    k.over(function () { arm(k, sF, P.eF, P.hF, true); });
    k.over(function () { var so = k.along(sF, up, 2, down ? 3 : -2); crystal(k, k.along(so, up, 5, -7), k.trunk.deg - 124, 21, 5, GEM); crystal(k, k.along(so, up, 6, 1), k.trunk.deg - 88, 17, 4.6, GEM); rock(k, so, 20, k.trunk.deg + 12, stone, 0, 7); });
    var c0 = k.along(sF, up, 3, -2); k.neon(k.at(c0, -6, -3), k.at(c0, -1, 1), 1.8, C.acc); k.neon(k.at(c0, -1, 1), k.at(c0, 0, 7), 1.8, C.acc); k.neon(k.at(c0, -1, 1), k.at(c0, 6, -2), 1.8, C.acc);
    // rock she calls out of the ground
    if (T && T.kind === 'pillar') pillar(k, T.x + 2, ground - (ground - T.y + 24) * Math.min(1, T.u * 1.7), ground, 17, stone, 30);
    if (k.pose === 'block') { var g = k.move ? (k.key ? 1 : k.u) : 1; k.over(function () { crag(k, { x: 37, y: ground + 4 }, { x: 35, y: ground - 74 * g }, 36, 27, stone); crag(k, { x: 52, y: ground + 4 }, { x: 50, y: ground - 40 * g }, 18, 10, k.dark(stone, 0.85)); k.egg({ x: 42, y: ground + 4 }, 28, 4.5, 0, SAND); }); }
    var big = k.move === 'special' && (k.key === 3 || T && T.kind === 'mountain');
    if (big) { // the boulder over her head, then on its way
      var o = k.at(k.mid(P.hF, P.hB, 0.5), 0, -26), thrown = T && T.kind === 'mountain'; if (thrown && k.key > 4) return;
      var at = thrown ? k.mid(o, { x: T.x + 6, y: T.y - 4 }, T.u) : o; rock(k, at, thrown ? 30 : 30 * Math.min(1, 0.35 + k.u * 1.4), thrown ? T.u * 90 : 0, stone, 3, 9); k.neon(k.at(at, -9, -5), k.at(at, 2, 3), 2.4, C.acc); k.neon(k.at(at, 2, 3), k.at(at, 10, -4), 2.4, C.acc); k.neon(k.at(at, 2, 3), k.at(at, -1, 14), 2.4, C.acc);
    }
  }
  // the kit's face, moved up with the raised head
  function sprite(k, H) { var hv = k.trunk.up, P = k.P, was = P.head; P.head = { x: was.x + hv.x * 7, y: was.y + hv.y * 7 }; k.face({ f: 4.6, u: 0 }); P.head = was; }
  /* ---------- rock in stage pixels, for what flies and falls ---------- */
  function flat(D, x, y, r, a, col, seed) {
    var c = D.cx, n = 8, i, p = [], q; for (i = 0; i < n; i++) { q = r * RAD[(i + seed) % 9]; p.push([x + Math.cos(a + i * 0.7854) * q, y + Math.sin(a + i * 0.7854) * q]); }
    c.fillStyle = '#1d1220'; c.beginPath(); for (i = 0; i < n; i++) { var w = 1 + 1.4 / r; c.lineTo(x + (p[i][0] - x) * w, y + (p[i][1] - y) * w); } c.fill();
    for (i = 0; i < n; i++) { // each face takes its light from where it points now
      var m = a + (i + 0.5) * 0.7854, l = -Math.sin(m) * 0.8 - Math.cos(m) * 0.25, j = (i + 1) % n; c.fillStyle = l > 0 ? D.mix(col, '#ffe9c4', l * 0.75) : D.mix(col, '#3a2636', -l * 0.75);
      c.beginPath(); c.moveTo(x, y); c.lineTo(p[i][0], p[i][1]); c.lineTo(p[j][0], p[j][1]); c.fill();
    }
  }
  function chips(S, x, y, d, n, pow) { for (var i = 0; i < n; i++) S.add({ k: 'sq', x: x + S.rnd(-5, 5), y: y + S.rnd(-5, 5), vx: d * S.rnd(-0.05, 0.14) * pow, vy: -S.rnd(0.04, 0.17) * pow, g: 0.0006, life: 640, max: 640, col: S.pick(['#d8cfc0', '#b3a99b', '#7b7066', '#ffe07a']), sz: S.rnd(0, 1) > 0.4 ? 3 : 2, bounce: true }); }
  F.art = {
    draw: draw,
    // dust runs off her shoulders and elbows
    over: function (D, f, t) {
      var e = f.pts.eF, c = f.pts.chest, i; if (D.reduce || !D.q || !e) return;
      for (i = 0; i < 6; i++) { var q = (t / 1100 + i / 6) % 1, b = i % 2 ? e : c; D.cx.globalAlpha = 0.85 * (1 - q); D.px(b[0] - f.face * (4 + (i * 7) % 11) + Math.sin(i * 9) * 4, b[1] + 8 + q * q * 44, i % 3 ? '#d8cfc0' : '#8d8176', 2, i % 3 ? 2 : 3); }
    },
    shots: {
      // a boulder that rolls along the sand, whatever height it was thrown from
      boulder: function (D, x, y, dir, col, t) { flat(D, x - dir * 12, D.GY - 14, 16, D.reduce ? 0 : dir * t / 55, '#b3a99b', 1); D.px(x - dir * 34, D.GY - 5, '#f3dcae', 6, 4); D.px(x - dir * 42, D.GY - 9, '#e8cf9a', 4, 4); }
    },
    fx: {
      chips: function (S, f, foe) { var d = f.face, x = foe ? foe.x - d * 12 : f.x + d * 40; chips(S, x, f.pts.chest ? S.GY - 52 : S.GY - 40, d, 10, 1); },
      // the ground splits from her fists towards the opponent
      crack: function (S, f, foe) {
        var x = f.x + f.face * 26, d = f.face, to = Math.max(40, Math.abs(foe.x - x) + 10); S.dust(x, 8); chips(S, x, S.GY - 6, d, 8, 0.9);
        S.own(620, function (D, g) { var c = D.cx, n = 9, i, q = Math.min(1, g * 7); c.globalAlpha = Math.min(1, (1 - g) * 2.5); [['#2a1226', 6], ['#ffe07a', 2]].forEach(function (s) { c.strokeStyle = s[0]; c.lineWidth = s[1]; c.beginPath(); for (i = 0; i <= n * q; i++) c.lineTo(x + d * to * i / n, D.GY + 2 + (i % 2 ? 4 : -2)); c.stroke(); }); }, true);
      },
      // sand ploughed up by the rising fist
      furrow: function (S, f) { var x = f.x + f.face * 18; S.dust(x, 10); chips(S, x, S.GY - 4, f.face, 12, 1.4); },
      // the pebble drops out of the boot, and it is very small
      pebble: function (S, f) { var p = f.pts.tF; S.add({ k: 'sq', x: p[0], y: p[1] + 4, vx: f.face * 0.03, vy: -0.05, g: 0.0006, life: 900, max: 900, col: '#d8cfc0', sz: 3, bounce: true }); },
      // the mountain comes down: boulders pour out of the sky on to the opponent's side
      slide: function (S, f, foe) {
        var d = f.face, i, L = []; for (i = 0; i < 16; i++) L.push({ x: S.rnd(-62, 74), at: i * 22 + S.rnd(0, 20), r: S.rnd(6, 13), s: i % 9 });
        S.own(700, function (D, g) {
          var ms = g * 700; L.forEach(function (p) {
            var q = (ms - p.at) / 210; if (q < 0) return; var land = D.GY - p.r * 0.7, x = foe.x + d * (p.x - 90 * (1 - Math.min(1, q))), y = q < 1 ? land - 210 * (1 - q * q) : land - 12 * Math.abs(Math.sin(Math.min(1, q - 1) * 3.14)); if (q > 1) x += d * 14 * Math.min(1, q - 1);
            D.cx.globalAlpha = Math.min(1, (1 - g) * 6); flat(D, x, y, p.r, D.reduce ? 0 : q * 4 * d + p.s, '#b3a99b', p.s);
          });
        });
      },
      // the big one bursts, and the pieces bury everything
      crash: function (S, f, foe) {
        var x = foe.x, d = f.face, i, L = []; S.ring(x); S.shock(x, S.GY - 44); S.dust(x, 14); chips(S, x, S.GY - 44, d, 16, 1.7);
        for (i = 0; i < 9; i++) L.push({ vx: S.rnd(-70, 90) * d, h: S.rnd(24, 78), r: S.rnd(6, 13) });
        S.own(820, function (D, g) { L.forEach(function (p, j) { var q = Math.min(1, g * 1.7), y0 = D.GY - 46, land = D.GY - p.r * 0.6, y = y0 + (land - y0) * q * q - p.h * 4 * q * (1 - q); D.cx.globalAlpha = Math.min(1, (1 - g) * 4); flat(D, x + p.vx * q, y, p.r, D.reduce ? j : q * 5 * d + j, '#b3a99b', j); }); });
      }
    },
    // the special's backdrop: a mountain fills the sky; when she hits the ground it splits and its face slides away
    backdrop: function (D, t, f) {
      var c = D.cx, W = D.W, i, j = f.ki || 0, u = f.keys && f.keys[j] ? Math.min(1, f.kt / f.keys[j].t) : 0, split = j < 2 ? 0 : Math.min(1, (j - 2 + u) / 2.4), s = split * split;
      function poly(col, p) { c.fillStyle = col; c.beginPath(); p.forEach(function (q) { c.lineTo(q[0], q[1]); }); c.fill(); }
      c.fillStyle = '#ff9d6b'; c.fillRect(-60, -80, W + 120, 250); c.fillStyle = '#ffc27d'; c.fillRect(-60, 84, W + 120, 90); c.fillStyle = '#ffe2a0'; c.fillRect(-60, 126, W + 120, 46);
      poly('#c96a68', [[-60, 172], [-60, 96], [10, 62], [58, 104], [96, 84], [180, 172]]); poly('#c96a68', [[W + 60, 172], [W + 60, 80], [336, 56], [296, 106], [220, 172]]);
      // the half that stands
      poly('#6a4a5c', [[34, 172], [92, 88], [120, 76], [156, 18], [190, 2], [184, 50], [200, 92], [186, 172]]);
      poly('#94697a', [[34, 172], [92, 88], [120, 76], [156, 18], [150, 70], [118, 118], [96, 172]]); poly('#b98a90', [[92, 88], [120, 76], [156, 18], [138, 66], [112, 92]]);
      // the light inside the crack
      if (split > 0) { poly('#ffe07a', [[190, 2], [184, 50], [200, 92], [186, 172], [214 + 30 * s, 172], [222 + 40 * s, 92], [204 + 60 * s, 50], [196 + 20 * s, 6]]); D.glow(204 + 20 * s, 90, 110, '#ffe07a', 0.9 * split); }
      // the half that goes
      c.save(); c.beginPath(); c.rect(-60, -80, W + 120, 253); c.clip(); c.translate(190, 172); c.rotate(s * 0.62); c.translate(-190 + s * 66, -172 + s * 46);
      poly('#553a4e', [[190, 2], [214, 12], [238, 58], [276, 82], [300, 128], [350, 172], [186, 172], [200, 92], [184, 50]]);
      poly('#7c5668', [[190, 2], [214, 12], [230, 62], [216, 100], [232, 172], [186, 172], [200, 92], [184, 50]]); poly('#b98a90', [[190, 2], [214, 12], [224, 44], [204, 34]]); c.restore(); c.save(); c.beginPath(); c.rect(-60, -80, W + 120, 253); c.clip();
      if (split > 0) for (i = 0; i < 14; i++) { var q = (split * 1.9 - i * 0.07); if (q < 0 || q > 1.2) continue; var r = 7 + (i * 5) % 11; flat(D, 180 + (i * 37) % 80 + (i % 2 ? 1 : -0.6) * (20 + i * 5) * q, 10 + (i * 23) % 50 + 170 * q * q, r, i + q * 5, '#94697a', i % 9); }
      c.restore(); c.fillStyle = '#f3c58c'; if (split > 0) { c.save(); c.beginPath(); c.rect(-60, 40, W + 120, 133); c.clip(); for (i = 0; i < 12; i++) { c.beginPath(); c.arc(i * 38 - 14, 200 - 26 * Math.min(1, split * 4) - split * 8, 18 + (i * 7) % 12 + split * 14, 0, 7); c.fill(); } c.restore(); } // the dust it raises
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).cass = F;
})(this);
