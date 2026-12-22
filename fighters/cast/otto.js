/* Integer Fighters: Otto Mirage. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "otto",
    cpu: false,
    boss: true,
    name: "Otto Mirage",
    title: "the Heat Haze",
    special: "HEAT HAZE STEP",
    dance: ["left", "down", "up", "right"],
    len: { th: 18, sh: 18, tor: 26, neck: 5, head: 7, ua: 15, fa: 15, foot: 6 },
    w: { th: 9, sh: 7, ua: 6, fa: 6, tor: 15, glove: 3.6 },
    col: { out: "#140c1c", skin: "#8c5636", skinD: "#5c3220", top: "#ffd166", topD: "#a8701a", leg: "#2b3a55", legD: "#140c1c", shoe: "#ffe3b3", glove: "#ffb38a", hair: "#140c1c", acc: "#ff8a5c", trim: "#ffe08a" },
    // The robe hides his legs: they only place its hem. Every pose has a little air, because he never quite touches the sand.
    po: {
      st1: { lean: -3, head: 4, aF: [34, 74], aB: [24, 84], lF: [6, -8], lB: [-8, 2], air: 9, rot: 0, sx: 0 },
      st2: { lean: 1, head: 1, aF: [38, 70], aB: [28, 80], lF: [9, -12], lB: [-4, -4], air: 13, rot: 0, sx: 0 },
      dash: { lean: 24, head: -16, aF: [-50, -10], aB: [-70, -10], lF: [-24, -24], lB: [-34, -20], air: 7, rot: 0, sx: 0 },
      hop: { lean: -14, head: 10, aF: [50, 40], aB: [30, 40], lF: [18, -10], lB: [10, -6], air: 9, rot: 0, sx: 0 },
      hit: { lean: -26, head: -12, aF: [70, 40], aB: [-90, -20], lF: [22, -10], lB: [12, -10], air: 5, rot: 0, sx: -6 },
      block: { lean: -8, head: 6, aF: [104, 50], aB: [92, 64], lF: [8, -12], lB: [-6, 0], air: 5, rot: 0, sx: 0 },
      cheer: { lean: -8, head: 8, aF: [116, 30], aB: [-116, -30], lF: [4, -8], lB: [-6, 0], air: 14, rot: 0, sx: 0 },
      cheer2: { lean: 6, head: 6, aF: [60, 60], aB: [-70, -30], lF: [10, -20], lB: [0, -14], air: 7, rot: 0, sx: 0 },
      hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
      kdFly: { lean: -22, head: -14, aF: [120, 20], aB: [-130, -10], lF: [26, -14], lB: [14, -14], air: 20, rot: -44, sx: 0 },
      kdLie: { lean: 0, head: -4, aF: [140, 20], aB: [100, 20], lF: [6, -6], lB: [-2, -2], air: 0, rot: -87, sx: 0 },
      kdBounce: { lean: 0, head: -10, aF: [130, 10], aB: [110, 10], lF: [16, -16], lB: [6, -10], air: 6, rot: -78, sx: 0 },
      crouch: { lean: 18, head: -8, aF: [30, 70], aB: [20, 80], lF: [70, -128], lB: [40, -110], air: 2, rot: 0, sx: 0 },
      ottoWaft: { lean: -14, head: 10, aF: [-70, -20], aB: [40, 50], lF: [10, -8], lB: [-4, 2], air: 6, rot: 0, sx: -3 },
      ottoWhip: { lean: 14, head: -8, aF: [76, 0], aB: [-60, -20], lF: [-6, -8], lB: [-16, -6], air: 6, rot: 0, sx: 4 },
      ottoArms: { lean: -6, head: 6, aF: [150, 14], aB: [-150, -14], lF: [6, -8], lB: [-6, 2], air: 9, rot: 0, sx: 0 },
      ottoCross: { lean: 12, head: -6, aF: [62, 14], aB: [84, 0], lF: [-4, -8], lB: [-14, -6], air: 6, rot: 0, sx: 4 },
      ottoMelt: { lean: 4, head: 0, aF: [70, 10], aB: [-70, -10], lF: [8, -10], lB: [-8, 0], air: 0, rot: 0, sx: 0 },
      ottoTower: { lean: -4, head: 2, aF: [168, 4], aB: [160, 8], lF: [4, -6], lB: [-4, 0], air: 8, rot: 0, sx: 0 },
      ottoFall: { lean: 26, head: -14, aF: [54, 0], aB: [46, 4], lF: [-10, -10], lB: [-20, -8], air: 7, rot: 0, sx: 8 },
      ottoFill: { lean: 20, head: -10, aF: [30, 40], aB: [-30, -20], lF: [76, -138], lB: [50, -124], air: 2, rot: 0, sx: 0 },
      ottoRise: { lean: 18, head: -10, aF: [40, 20], aB: [-50, -20], lF: [70, -134], lB: [44, -118], air: 26, rot: 0, sx: 0 },
      ottoSoar: { lean: 26, head: -12, aF: [96, 4], aB: [-90, -10], lF: [66, -134], lB: [40, -118], air: 48, rot: 0, sx: 6 },
      ottoSoarS: { lean: 30, head: -14, aF: [50, 4], aB: [42, 8], lF: [66, -134], lB: [40, -118], air: 38, rot: 0, sx: 6 },
      ottoCool: { lean: -8, head: 8, aF: [36, 76], aB: [24, 88], lF: [6, -8], lB: [-8, 2], air: 6, rot: 0, sx: -2 },
      ottoFan: { lean: 14, head: 14, aF: [70, 80], aB: [-20, 30], lF: [10, -14], lB: [-6, -4], air: 2, rot: 0, sx: 0 },
      ottoFanB: { lean: 12, head: 10, aF: [84, 54], aB: [-20, 30], lF: [10, -14], lB: [-6, -4], air: 2, rot: 0, sx: 0 }
    },
    moves: {
      light: [ // a double steps out of him, and a long striped sleeve cracks through it
        { p: "ottoWaft", t: 170, e: "io" },
        { p: "ottoWhip", t: 75, tool: "sleeve", hit: "hF" },
        { p: "ottoWhip", t: 90 },
        { p: "st1", t: 65, e: "io" }
      ],
      medium: [ // which one? He turns as pale as the double behind the opponent, until the sleeve lands
        { p: "ottoArms", t: 215, e: "io" },
        { p: "ottoCross", t: 75, tool: "far", hit: "hB", fx: "reveal" },
        { p: "ottoCross", t: 115 },
        { p: "st1", t: 95, e: "io" }
      ],
      heavy: [ // melts into his own robe while two doubles close in, then towers up and brings both sleeves down
        { p: "ottoMelt", t: 190, e: "io" },
        { p: "ottoTower", t: 150, e: "out" },
        { p: "ottoFall", t: 70, tool: "both", hit: "hB", push: 12, fx: "reveal" },
        { p: "ottoFall", t: 90 },
        { p: "st1", t: 100, e: "io" }
      ],
      launcher: [ // his robe fills with hot air, and he floats up over a double and swings
        { p: "ottoFill", t: 160, e: "io" },
        { p: "ottoRise", t: 130, e: "out" },
        { p: "ottoSoar", t: 70, tool: "sleeve", hit: "hB", knock: true, fx: "reveal" },
        { p: "ottoSoar", t: 110 },
        { p: "ottoRise", t: 90, e: "io" },
        { p: "st1", t: 140, e: "io" }
      ],
      blocked: [ // the guard sees through it: the sleeve goes limp
        { p: "ottoWaft", t: 210, e: "io" },
        { p: "ottoWhip", t: 75, tool: "sleeve", hit: "hF", fx: "fade" },
        { p: "ottoCool", t: 120 },
        { p: "st1", t: 95, e: "io" }
      ],
      chain: [ // three doubles strike in turn, from behind, from above and from below; the fourth is Otto
        { p: "ottoCool", t: 190, e: "io" },
        { p: "ottoCool", t: 65, tool: "double1", hit: "hF", push: 1 },
        { p: "st2", t: 85, e: "io" },
        { p: "ottoCool", t: 65, tool: "double2", hit: "hB", push: 1 },
        { p: "st2", t: 85, e: "io" },
        { p: "ottoFill", t: 65, tool: "double3", hit: "hB", push: 1 },
        { p: "ottoRise", t: 125, e: "out" },
        { p: "ottoSoarS", t: 70, tool: "both", hit: "hB", knock: true, fx: "reveal" },
        { p: "ottoSoarS", t: 90 },
        { p: "ottoRise", t: 90, e: "io" },
        { p: "st1", t: 170, e: "io" }
      ],
      special: [ // five Ottos circle in a mirage; one of them is real, and he drops out of the ring
        { p: "ottoArms", t: 190, e: "io", fx: "mirage" },
        { p: "ottoTower", t: 400, e: "lin", fx: "mirage" },
        { p: "ottoRise", t: 130, e: "out", fx: "mirage" },
        { p: "ottoSoarS", t: 100, tool: "both", hit: "hB", knock: true, push: 14, fx: "oasis" },
        { p: "ottoSoarS", t: 140 },
        { p: "ottoCool", t: 180, e: "io" },
        { p: "st1", t: 160, e: "io" }
      ],
      stumble: [ // sags in his own heat, and fans himself with a sleeve
        { p: "ottoMelt", t: 260, e: "io" },
        { p: "ottoFan", t: 220, e: "io" },
        { p: "ottoFanB", t: 170 },
        { p: "ottoFan", t: 170 },
        { p: "ottoFanB", t: 170 },
        { p: "st1", t: 210, e: "io" }
      ],
      hit: [{ p: "hit", t: 70 }, { p: "ottoFan", t: 150, e: "io" }, { p: "st1", t: 150, e: "io" }],
      knockdown: [
        { p: "kdFly", t: 230, dx: -26 },
        { p: "kdLie", t: 170, e: "in", dx: -12, fx: "dust" },
        { p: "kdBounce", t: 100, dx: -4 },
        { p: "kdLie", t: 170 },
        { p: "ottoMelt", t: 200, e: "io" },
        { p: "st1", t: 150, e: "io" }
      ],
      block: [{ p: "block", t: 120 }, { p: "block", t: 530 }, { p: "st1", t: 170, e: "io" }],
      taunt: [ // fans himself, not a care in the world
        { p: "ottoFan", t: 140 },
        { p: "ottoFanB", t: 125 },
        { p: "ottoFan", t: 125 },
        { p: "ottoFanB", t: 125 },
        { p: "st1", t: 175, e: "io" }
      ],
      victory: [{ p: "cheer", t: 330, e: "io" }, { p: "cheer2", t: 270, e: "io" }]
    },
    // every hit is a sleeve, so he keeps his distance
    stand: { light: 80, medium: 74, heavy: 68, launcher: 62, blocked: 80, chain: 74, special: 74 },
    reach: {
      light: 44,
      medium: 44,
      heavy: 44,
      launcher: 44,
      blocked: 44,
      chain: 44,
      special: 77,
      stumble: 55
    },
    lines: {
      intro: ["Otto shimmers into view.", "Is that Otto, or the heat?"],
      medium: ["Otto was never there!", "A cool tap from Otto."],
      heavy: ["Otto ripples through.", "A kick out of the haze!"],
      launcher: ["Up on the hot air!", "Otto rises like a heat wave."],
      chain: ["Four hits from four Ottos!", "Otto melts through the chain."],
      special: ["Which one is real?", "Otto steps out of the haze!"],
      stumble: ["The heat fades.", "Otto finds his feet.", "Too warm for that."],
      blocked: ["The guard sees through it.", "The mirage meets a wall."],
      victory: ["Cool as a desert night.", "Otto never broke a sweat."],
      taunt: ["Seeing double?", "Over here!", "Hot out today?"]
    }
  };
  /* ---------- the drawing: a tall hat, small round shades and a long striped robe with nothing under its hem ---------- */
  var PALE = '#fff1cf';
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mixP(a, b, t) { return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; }
  // the line of the robe from the shoulders to the hem, the same for him and for his doubles; melt squashes him to the sand
  function robe(P, ground, melt) {
    var n, a = Math.abs(P.ang || 0) % 360 > 40; if (melt) for (n in P) if (P[n] && P[n].y != null && n !== 'hv') P[n].y = ground - (ground - P[n].y) * (1 - 0.66 * melt);
    var feet = mixP(P.fF, P.fB, 0.5), l = Math.hypot(feet.x - P.hip.x, feet.y - P.hip.y) || 1, hem = { x: feet.x + (feet.x - P.hip.x) / l * 5, y: feet.y + (feet.y - P.hip.y) / l * 5 };
    if (!a) hem.y = Math.min(hem.y, ground - 5); return { sh: mixP(P.hip, P.chest, 0.94), hip: P.hip, knee: mixP(P.hip, hem, 0.5), hem: hem, lying: a };
  }
  function melting(name, u, prev) { return name === 'ottoMelt' ? u : prev === 'ottoMelt' ? 1 - u : 0; }
  function draw(k) {
    var C0 = k.C, P = k.P, T = k.tool, ground = k.low + Math.max(0, k.cur.air), i, q, a, down = /^kd/.test(k.pose) || k.mood === 'ko';
    if (k.move === 'special' && (k.key === 1 || k.key === 2)) return; // he is one of the five in the ring (drawn by doubles)
    // before the hit he is as pale as his doubles: which one is real?
    var mv = k.move, pale = mv === 'medium' && k.key < 2 ? (k.key ? 1 - k.u : k.u) : mv === 'heavy' && k.key < 3 ? (k.key === 2 ? 1 - k.u : k.key ? 1 : k.u) : mv === 'chain' && k.key < 8 ? (k.key === 7 ? 1 - k.u : k.key ? 1 : k.u) : 0;
    pale *= 0.62; var C = {}; for (i in C0) C[i] = pale ? k.mix(C0[i], PALE, i === 'skin' || i === 'skinD' ? pale * 0.6 : pale) : C0[i];
    var mt = melting(k.pose, k.u, mv === 'heavy' && k.key === 1 || mv === 'stumble' && k.key === 1 || mv === 'knockdown' && k.key === 5 ? 'ottoMelt' : ''); if (k.pose === 'ottoMelt' && !mv) mt = 1;
    var r = robe(P, ground, mt), sway = Math.sin(k.t / 330) * 2.4, puff = /^otto(Fill|Rise|Soar)/.test(k.pose) ? 7 : 0, swept = k.pose === 'dash' ? 20 : 0, wide = mt * 16;
    function whip(e, col, bow) { // a sleeve that stretches: striped, bowed as it flies, taut as it lands, long fingers at the end
      var u = T.u, end = mixP(e, T, u), v = k.dir(e, end), l = Math.hypot(end.x - e.x, end.y - e.y) - 7, n = 7, p0 = e, s, p; if (l < 8) return false;
      for (i = 1; i <= n; i++) { s = i / n; p = k.along(e, v, l * s, -Math.sin(s * 3.14) * bow * (1.2 - u) + Math.sin(s * 8 + u * 5) * (4 - 3 * u)); if (i === n) p = k.along(e, v, l); k.tube(p0, p, 9 + s * 3, 9 + (s + 0.14) * 3, i % 2 ? col : C.leg, { g: 40 }); p0 = p; }
      for (i = -1; i < 2; i++) k.tube(k.along(p0, v, 1, i * 3), k.along(p0, v, 9, i * 4.4), 4, 2.6, C.skin, { g: 40 });
      k.tube(k.along(p0, v, -4), k.along(p0, v, 2), 13, 19, C.acc, { ends: 0, g: 60 }); return true;
    }
    function sleeve(s, e, h, near, use) {
      var col = near ? C.top : k.mix(C.top, C.topD, 0.55), v = k.dir(e, h);
      k.tube(s, e, 11, 11, col, { g: 30 }); if (use && whip(e, col, near ? 26 : -20)) return;
      var m = k.along(h, v, 4), dr = down ? 0 : 5; // the wide mouth of the sleeve hangs a little
      k.tube(e, m, 11, 21, col, { ends: 0, g: 30 }); k.line(k.along(k.mid(e, m, 0.35), v, 0, 6), k.along(k.mid(e, m, 0.35), v, 0, -6), 3, C.leg); k.line(k.along(k.mid(e, m, 0.68), v, 0, 8), k.along(k.mid(e, m, 0.68), v, 0, -8), 3, C.leg);
      k.tube(k.along(m, v, -2), k.along(k.at(m, 0, dr * 0.4), v, 3), 21, 24, C.acc, { ends: 0, g: 60 }); k.egg(k.along(k.at(m, 0, dr * 0.4), v, 3), 3.4, 11.4, Math.atan2(v.y, v.x) * 57.3, C.legD);
    }
    var sB = k.B(-3, 0.88), sF = k.B(2, 0.88), kind = T && T.kind;
    sleeve(sB, P.eB, P.hB, false, kind === 'far' || kind === 'both');
    // the train of the robe, trailing off behind him into nothing
    if (!r.lying) { q = r.hem; k.curve([k.mid(r.hip, r.knee, 0.7), k.at(q, -9 - swept * 0.6, -6), k.at(q, -19 - swept - wide * 0.4, 1 + sway * 0.5), k.at(q, -30 - swept * 1.5 - wide * 0.5, -3 - sway)], 19, 2.5, C.topD, { g: 20 }); }
    // the robe itself
    var w0 = 18, w1 = 16 + puff, w2 = 20 + puff * 1.6 + wide, w3 = 31 + puff * 0.6 + wide * 1.5;
    k.over(function () {
      k.tube(r.knee, r.hem, w2, w3, C.top, { ends: 0, g: 30 }); k.ball(r.knee, w2 / 2, C.top, { g: 30 }); k.tube(r.hip, r.knee, w1, w2, C.top, { g: 30 }); k.tube(r.sh, r.hip, w0, w1, C.top, { g: 30 }); k.tube(k.B(-5, 0.9), k.B(5, 0.9), 12, 12, C.top, { g: 30 });
    });
    var dn = k.dir(r.knee, r.hem); for (i = 0; i < 5; i++) k.ball(k.along(r.hem, dn, -1 + Math.sin(i * 2.1 + k.t / 210) * 1.6, (i - 2) * w3 * 0.21), w3 * 0.135, i % 2 ? C.acc : C.top, { g: 30 });
    // stripes that wrap round it
    function stripe(p, v, w, col, th) { var m = k.along(p, v, 3); k.line(k.along(p, v, 0, w / 2 - 1), m, th, col); k.line(m, k.along(p, v, 0, -w / 2 + 1), th, col); }
    [[r.sh, r.hip, 0.3, w0, w1], [r.sh, r.hip, 0.66, w0, w1], [r.hip, r.knee, 0.42, w1, w2], [r.hip, r.knee, 0.92, w1, w2], [r.knee, r.hem, 0.42, w2, w3], [r.knee, r.hem, 0.82, w2, w3]].forEach(function (s) { stripe(k.mid(s[0], s[1], s[2]), k.dir(s[0], s[1]), s[3] + (s[4] - s[3]) * s[2], C.leg, 4.2); });
    k.tube(k.along(r.hip, k.dir(r.sh, r.hip), 0, w1 / 2 - 1), k.along(r.hip, k.dir(r.sh, r.hip), 0, 1 - w1 / 2), 5, 5, C.acc, { g: 80 });
    // a long neck, a long face, and shades that only slip when he is hit
    var R = k.L.head, off = k.mood === 'hurt' || k.mood === 'ko'; k.tube(k.B(0, 0.98), P.neck, 8, 7, C.skinD); k.egg(k.at(P.neck, 0, 2), 9, 4.6, k.trunk.deg, C.acc, { g: 60 });
    k.egg(k.H(-1.4, 0.6), R * 0.95, R * 1.14, k.headDeg, C.hair, { g: 80 }); k.egg(k.H(0.6, -0.4), R * 0.94, R * 1.26, k.headDeg, k.mix(C.skin, '#ffd9a8', 0.22), { g: 40 }); k.egg(k.H(7, -1.4), 3.4, 2.4, k.headDeg + 24, C.skin, { g: 40 }); k.ball(k.H(-2.2, -1), 1.8, C.skinD);
    if (off) k.face({ f: 3.4, u: 0 });
    else {
      if (k.mood === 'win') { k.shape([k.H(2, -4.6), k.H(7, -3.6), k.H(5.6, -7), k.H(3.2, -7)], C.out); k.line(k.H(3, -5), k.H(6.4, -4.5), 1.6, '#ffffff'); }
      else { k.line(k.H(2.6, -5.6), k.H(5.4, -5.6), 1.6, C.out); k.line(k.H(5.4, -5.6), k.H(6.6, -4.4), 1.6, C.out); }
    }
    var g = off ? k.H(4.6, 4.6) : k.H(4, 1); k.line(k.H(-3, off ? 4 : 1.6), g, 1.5, C.out); k.glow(k.at(g, 5.6, 0), 3.2, C.trim); k.glow(k.at(g, 5.8, 0), 1.9, C.out); k.glow(g, 4.7, C.trim); k.glow(g, 3.3, C.out); k.line(k.at(g, -1.6, -0.4), k.at(g, 0.2, -1.8), 1.4, '#bfe9ff');
    // the hat: a magician's tall black top hat with a bright band (it pops up when he is hit, and rolls off when he is out)
    var hu = { x: P.hv.x, y: P.hv.y }, h0 = down ? { x: P.head.x - 17, y: ground - 6 } : k.H(-0.6, off ? 9.5 : 7.4), hv = down ? { x: -0.94, y: -0.34 } : hu, tl = 21 * (1 - mt * 0.25), top = k.along(h0, hv, tl, down ? 0 : sway * 0.4 + 2);
    k.over(function () { k.tube(h0, top, 13.5, 16.5, C.leg, { g: 120, ends: 0 }); k.tube(k.along(top, hv, 0, 7), k.along(top, hv, 0, -7), 2.6, 2.6, C.leg, { g: 120 }); k.tube(k.along(h0, hv, 0, 12), k.along(h0, hv, 0, -12), 3.6, 3.6, C.leg, { g: 120 }); });
    k.line(k.along(h0, hv, 4.6, 5.5), k.along(h0, hv, 4.6, -5.5), 4, C.acc);
    k.over(function () { sleeve(sF, P.eF, P.hF, true, kind === 'sleeve' || kind === 'both'); });
  }

  /* ---------- the doubles: the same robe in flat pale paint, blown about in strips like air over hot sand ---------- */
  // Each pose is painted once and kept (a sleeve in flight is painted afresh), so a ring of five costs little.
  var KEPT = {}, KR = 0;
  // o: x, face, pose, a (how solid, 0..1), s (size), y (px above the sand), aim {x, y, u}: its sleeve reaches a point on the stage
  function phantom(D, f, t, o) {
    var SK = root.SFA_SKELETON; if (!SK || !(o.a > 0.03)) return;
    var R = D.q === 2 ? 2 : 1, c, i, p = SK.pose(F, o.pose), P = SK.fk(p, F), oy = 212 - P.low - p.air, r = robe(P, P.low + p.air, 0), S = o.s || 1, col = f.col;
    if (KR !== R) { KEPT = {}; KR = R; }
    var moving = o.aim && o.aim.u > 0.1, id = moving ? 'moving' : [o.pose, o.face, o.solid ? 1 : 0, col.top].join(), CV = KEPT[id], fresh = !CV || moving;
    if (!CV) { CV = KEPT[id] = document.createElement('canvas'); CV.width = CV.height = 230 * R; }
    if (fresh) paint(); show();
    function paint() {
      c = CV.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 230 * R, 230 * R); c.setTransform(R * o.face, 0, 0, R, 115 * R, oy * R); c.lineCap = c.lineJoin = 'round';
      var m = o.solid ? 0.22 : 0.5, main = D.mix(col.top, PALE, m), dark = D.mix(col.leg, PALE, m * 0.8), acc = D.mix(col.acc, PALE, m * 0.8), skin = D.mix(col.skin, PALE, m * 0.8), edge = '#fffdf2'; // solid: in the ring they all look real
      function fill(pts, cl) { c.beginPath(); pts.forEach(function (q, j) { if (j) c.lineTo(q.x, q.y); else c.moveTo(q.x, q.y); }); c.closePath(); c.strokeStyle = edge; c.lineWidth = 3; c.stroke(); c.fillStyle = cl; c.fill(); }
      function bar(a, b, w, cl) { c.strokeStyle = cl; c.lineWidth = w; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
      function off(a, b, s, w) { var l = Math.hypot(b.x - a.x, b.y - a.y) || 1, q = mixP(a, b, s); return { x: q.x - (b.y - a.y) / l * w, y: q.y + (b.x - a.x) / l * w }; }
      function sleeve(s, e, h, aim) {
        if (aim && aim.u > 0.1) { var end = mixP(e, aim, aim.u), n = 7, q, w = e, bow; bar(s, e, 13, edge); bar(s, e, 11, main);
          for (var j = 1; j <= n; j++) { bow = Math.sin(j / n * 3.14) * 22 * (1.1 - aim.u); q = mixP(e, end, j / n); q.y -= bow; bar(w, q, 13, edge); w = q; } w = e;
          for (j = 1; j <= n; j++) { bow = Math.sin(j / n * 3.14) * 22 * (1.1 - aim.u); q = mixP(e, end, j / n); q.y -= bow; c.lineCap = 'butt'; bar(w, q, 11, j === n ? acc : j % 2 ? main : dark); w = q; } c.lineCap = 'round'; return; }
        bar(s, e, 13, edge); fill([off(e, h, 0, 5.5), off(e, h, 1.2, 11), off(e, h, 1.2, -11), off(e, h, 0, -5.5)], main); bar(s, e, 10.5, main); bar(off(e, h, 0.6, 7), off(e, h, 0.6, -7), 3, dark); bar(off(e, h, 1.16, 10), off(e, h, 1.16, -10), 4, acc);
      }
      var aim = o.aim && { x: (o.aim.x - o.x) * o.face / S, y: (o.aim.y - (D.GY - (o.y || 0))) / S + 212 - oy, u: o.aim.u };
      sleeve(r.sh, P.eB, P.hB, null);
      fill([off(r.sh, r.hip, 0, 11), off(r.sh, r.hip, 1, 8), off(r.knee, r.hem, 0, 10), off(r.knee, r.hem, 1, 17), off(r.knee, r.hem, 1.1, 6), off(r.knee, r.hem, 0.96, 0), off(r.knee, r.hem, 1.1, -7), off(r.knee, r.hem, 1, -15), off(r.knee, r.hem, 0, -10), off(r.sh, r.hip, 1, -8), off(r.sh, r.hip, 0, -11)], main);
      [[r.sh, r.hip, 0.3, 8], [r.sh, r.hip, 0.66, 7], [r.hip, r.knee, 0.42, 7.5], [r.hip, r.knee, 0.92, 8.5], [r.knee, r.hem, 0.42, 11], [r.knee, r.hem, 0.82, 13.5]].forEach(function (s) { bar(off(s[0], s[1], s[2], s[3]), off(s[0], s[1], s[2], -s[3]), 4, dark); }); bar(off(r.sh, r.hip, 1, 7), off(r.sh, r.hip, 1, -7), 5, acc);
      var hv = P.hv, h = P.head, fx = -hv.y, fy = hv.x; function H(a, b) { return { x: h.x + fx * a + hv.x * b, y: h.y + fy * a + hv.y * b }; }
      c.fillStyle = edge; c.beginPath(); c.ellipse(h.x, h.y, 10.6, 13, 0, 0, 7); c.fill(); c.fillStyle = skin; c.beginPath(); c.ellipse(h.x, h.y, 9, 11.4, 0, 0, 7); c.fill();
      c.fillStyle = dark; i = H(5, 1.5); c.beginPath(); c.arc(i.x, i.y, 4.4, 0, 7); c.fill(); bar(H(3, -8), H(7.5, -7), 1.6, dark);
      fill([H(-7, 9), H(-8.4, 32), H(8.4, 32), H(7, 9)], dark); bar(H(-13, 9), H(13, 9), 6, edge); bar(H(-13, 9), H(13, 9), 3.6, dark); bar(H(-6, 14), H(6, 14), 4, acc);
      sleeve(r.sh, P.eF, P.hF, aim);
    }
    // on to the stage, a strip at a time, each strip pushed sideways by the heat
    function show() {
      var cx = D.cx, st = D.q === 0 ? 230 : 6, y, dx; cx.globalAlpha *= clamp(o.a, 0, 1) * (o.solid ? 1 : 0.88); cx.imageSmoothingEnabled = false;
      for (y = 0; y < 230; y += st) { dx = D.q === 0 || D.reduce ? 0 : Math.round(Math.sin(y / 11 + t / 95 + o.x) * (1.3 + (1 - o.a) * 7)); cx.drawImage(CV, 0, y * R, 230 * R, st * R, o.x - 115 * S + dx, D.GY - (o.y || 0) - (212 - y) * S, 230 * S, st * S); }
      cx.globalAlpha = 1;
    }
  }
  function aimPoint(foe, side) { var a = foe.pts.chest, b = foe.pts.hip, y = a && b ? a[1] + (b[1] - a[1]) * 0.3 : 144; return { x: foe.x + side * foe.w.tor * 0.4, y: y }; }
  // which doubles are out in this key; front: true draws the ones nearer than him
  function doubles(D, f, t, front) {
    var K = f.keys, k = K && K[f.ki], foe = f.foe; if (!k || !foe || !K[0].mv) return;
    var mv = K[0].mv, i = f.ki, u = clamp(f.kt / k.t, 0, 1), d = f.face, X = f.x, Z = foe.x, tl = f.toolWas, hit = tl ? tl.u : 0, a;
    function ph(o) { phantom(D, f, t, o); }
    function reach(n, side) { var q = aimPoint(foe, side); q.u = tl && tl.kind === n ? hit : 0; return q; }
    if (mv === 'light' || mv === 'blocked') {
      if (front || i > 2) return; a = i === 0 ? u : i === 1 ? 1 : 1 - u; ph({ x: X + d * (i === 0 ? 34 * u : 34 + 8 * (i === 2 ? u : 0)), face: d, pose: i ? 'ottoArms' : 'st1', a: a * 0.8 });
    } else if (mv === 'medium') {
      if (front || i > 2) return; a = i === 0 ? u : i === 1 ? 1 : 1 - u; ph({ x: Z + d * (74 - 18 * a), face: -d, pose: i ? 'ottoWhip' : 'ottoArms', a: a }); ph({ x: X - d * 34 * a, face: d, pose: i ? 'ottoWaft' : 'ottoTower', a: a * 0.8 });
    } else if (mv === 'heavy') {
      if (i > 3) return; a = i === 0 ? u : i < 3 ? 1 : 1 - u;
      if (front) ph({ x: Z - d * (62 - 20 * a), face: d, pose: i < 2 ? 'ottoWaft' : 'ottoArms', a: i > 1 ? a * 0.5 : a, s: 0.92 }); else ph({ x: Z + d * (76 - 24 * a), face: -d, pose: i < 2 ? 'ottoWaft' : 'ottoTower', a: a, s: 0.92 });
    } else if (mv === 'launcher') {
      if (front || i > 4) return; ph({ x: X, face: d, pose: 'st1', a: i === 0 ? u * 0.5 : i < 3 ? 0.9 : i === 3 ? 0.9 - 0.9 * u : 0 });
    } else if (mv === 'chain') {
      if (i < 3 && !front) ph({ x: Z + d * 76, face: -d, pose: i ? 'ottoWhip' : 'ottoWaft', a: i === 0 ? u : i === 1 ? 1 : 1 - u, aim: reach('double1', d) });
      if (i > 1 && i < 5 && front) ph({ x: Z - d * 34, y: 62, s: 0.85, face: d, pose: i === 2 ? 'ottoArms' : 'ottoFall', a: i === 2 ? u : i === 3 ? 1 : 1 - u, aim: reach('double2', -d) });
      if (i > 3 && i < 7 && front) ph({ x: Z - d * 56, face: d, pose: i === 4 ? 'ottoFill' : 'crouch', a: i === 4 ? u : i === 5 ? 1 : 1 - u, aim: reach('double3', -d) });
    } else if (mv === 'special' && front) ringOf(D, f, t, false);
  }
  /* The ring of five in the special. Number 0 is Otto himself: the ring stops with him back at his own place. behind: the
     half of the ring beyond the opponent (drawn first, by the mirage effect). */
  function ringOf(D, f, t, behind) {
    var K = f.keys, k = K && K[f.ki], foe = f.foe; if (!k || !foe || K[0].mv !== 'special' || f.ki < 1 || f.ki > 4) return;
    var i = f.ki, u = clamp(f.kt / k.t, 0, 1), d = f.face, e = i === 1 ? u * u * (3 - 2 * u) : 1, rad = Math.min(Math.abs(foe.x - f.x), 92), list = [], j, a, z;
    for (j = i < 3 ? 0 : 1; j < 5; j++) { a = Math.PI - 0.3 + j * 1.2566 - (1 - e) * 6.283; /* the 0.3 keeps any two from lining up */ z = Math.sin(a) * -1; if ((z < 0) !== behind) continue; list.push({ j: j, x: foe.x + d * Math.cos(a) * rad * (i > 2 ? 1 - 0.25 * (i === 3 ? u : 1) : 1), z: z }); }
    list.sort(function (p, q) { return p.z - q.z; }).forEach(function (o) {
      phantom(D, f, t, { x: o.x, face: o.x < foe.x ? 1 : -1, y: -o.z * 13 + (i === 2 ? 10 * u : i > 2 ? 10 : 0), s: 0.92 + o.z * 0.1, pose: i > 1 ? 'ottoTower' : o.j % 2 ? 'ottoArms' : 'ottoWaft', a: i === 4 ? 1 - u : 1, solid: true });
    });
  }
  // thin threads of hot air wavering up from the sand
  function shimmer(D, f, t) {
    if (D.q === 0 || f.down) return; var c = D.cx, i, y, x, h; c.lineWidth = 1.6; c.lineCap = 'round';
    for (i = 0; i < 6; i++) { x = f.x + (i - 2.5) * 15; h = 46 + (i * 29 % 40); c.strokeStyle = i % 2 ? 'rgba(255,246,214,.34)' : 'rgba(255,190,120,.34)'; c.beginPath(); for (y = 0; y <= h; y += 5) c.lineTo(x + Math.sin(y / 9 - t / 170 + i * 2) * 3.4, D.GY + 2 - y - ((t / 26 + i * 17) % 34)); c.stroke(); }
  }
  // rows of wavering light, as wide as r at the middle
  function haze(c, x, y, r, col, t, n) { c.fillStyle = col; for (var i = 0; i < n; i++) { var v = (i + 0.5) / n * 2 - 1, w = Math.sqrt(1 - v * v) * r; c.fillRect(x - w + Math.sin(i * 1.3 + t / 200) * 5, y + v * r, w * 2, r * 1.3 / n); } }
  F.art = {
    draw: draw,
    under: function (D, f, t) { shimmer(D, f, t); doubles(D, f, t, false); },
    over: function (D, f, t) { doubles(D, f, t, true); },
    fx: {
      // the doubles wash away as the real sleeve lands
      reveal: function (S, f) { var x = f.x, col = f.col.acc; S.own(420, function (D, g) { var c = D.cx, i; c.globalAlpha = 1 - g; c.strokeStyle = g < 0.3 ? '#ffffff' : col; c.lineWidth = 2.5; for (i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x, D.GY - 8 - i * 34 - 16 * g, 22 + 20 * g, 6 + 2 * i, 0, 0, 7); c.stroke(); } }, true); },
      fade: function (S, f) { var h = f.pts.hF, d = f.face; if (!h) return; S.own(460, function (D, g) { var c = D.cx, i, y; c.globalAlpha = 1 - g; c.strokeStyle = '#fff1cf'; c.lineWidth = 2; for (i = 0; i < 4; i++) { c.beginPath(); for (y = 0; y < 22; y += 3) c.lineTo(h[0] + d * (18 + i * 12) + Math.sin(y / 4 + i + g * 6) * 3, h[1] - y - 26 * g); c.stroke(); } }); },
      // starts the far half of the ring; later, a ripple of heat over the sand
      mirage: function (S, f, foe) {
        if (f.keys && f.keys[0] && f.keys[0].mv === 'special' && f.ki === 0) { S.own(1200, function (D, g) { ringOf(D, f, S.reduce ? 0 : g * 2600, true); }, true); return; }
        var x = foe ? foe.x : f.x; S.own(420, function (D, g) { var c = D.cx; c.globalAlpha = 0.8 * (1 - g); c.strokeStyle = '#fff6d6'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, D.GY + 2, 40 + 90 * g, 6 + 14 * g, 0, 0, 7); c.stroke(); }, true);
      },
      // the mirage bursts: a pillar of rippling sunlight, and cool blue water splashing where it stood
      oasis: function (S, f, foe) {
        var x = foe.x; S.ring(x); S.dust(x, 8);
        S.own(880, function (D, g) {
          var c = D.cx, i, q = 1 - Math.pow(1 - Math.min(1, g * 2.6), 3), w; c.globalAlpha = 1 - g * g;
          for (i = 0; i < 17; i++) { w = (30 + 26 * Math.sin(i * 0.9 + g * 9)) * q * (1 - g * 0.4); c.fillStyle = ['#fff6d6', '#ffd166', '#ff8a5c'][i % 3]; c.fillRect(x - w, D.GY - 2 - i * 9 * q, w * 2, 5.5); }
          c.fillStyle = '#39c6c0'; c.beginPath(); c.ellipse(x, D.GY + 4, 74 * q, 11 * q, 0, 0, 7); c.fill(); c.strokeStyle = '#e8fff6'; c.lineWidth = 2.5; for (i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x, D.GY + 4, 74 * q * (0.35 + i * 0.3), 11 * q * (0.35 + i * 0.3), 0, 0, 7); c.stroke(); }
          D.glow(x, D.GY - 40, 90, '#ffd166', 0.7 * (1 - g));
        }, true);
      }
    },
    // the special's backdrop: a mirage. Three suns ripple over an oasis that is not there, and all of it hangs upside down in the water
    backdrop: function (D, t) {
      var c = D.cx, W = D.W, i, x, y, g = c.createLinearGradient(0, 0, 0, 132);
      g.addColorStop(0, '#4a1560'); g.addColorStop(0.5, '#a32a68'); g.addColorStop(1, '#f0744f'); c.fillStyle = g; c.fillRect(-W, -60, W * 3, 194);
      D.glow(W / 2, 60, 130, '#ff8a5c', 0.6); haze(c, W / 2, 62, 46, '#ffb35c', t, 15); haze(c, 56, 44, 24, '#ff7a5c', t + 300, 10); haze(c, W - 56, 44, 24, '#ff7a5c', t + 700, 10);
      c.fillStyle = '#6d2458'; c.beginPath(); c.moveTo(-W, 134); for (x = -60; x <= W + 60; x += 10) c.lineTo(x, 122 + Math.sin(x / 34) * 6 + Math.sin(x / 13) * 1.5); c.lineTo(W * 2, 134); c.fill();
      function palm(px, h, dir, sg, col) { // sg -1 stands, 1 hangs in the reflection
        c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); var n = 7, w; for (i = 0; i <= n; i++) { w = sg > 0 ? Math.sin(i * 1.6 + t / 160) * 3 : 0; c.lineTo(px + dir * 9 * (i / n) * (i / n) + w, 134 + sg * h * i / n); } c.stroke();
        var hx = px + dir * 9, hy = 134 + sg * h; c.lineWidth = 4; for (i = 0; i < 6; i++) { var a = (i + 0.5) / 6 * 3.1416; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(hx + Math.cos(a) * 18, hy + sg * (6 + Math.sin(a) * 12), hx + Math.cos(a) * 30, hy + sg * (-8 + Math.sin(a) * 12)); c.stroke(); }
      }
      g = c.createLinearGradient(0, 134, 0, 216); g.addColorStop(0, '#2fb5b0'); g.addColorStop(1, '#0c4a66'); c.fillStyle = g; c.fillRect(-W, 134, W * 3, 120);
      [[26, 58, 1], [96, 40, -1], [292, 40, 1], [360, 58, -1]].forEach(function (p) { palm(p[0], p[1] * 0.8, p[2], 1, 'rgba(8,52,72,.6)'); palm(p[0], p[1], p[2], -1, '#10343f'); });
      c.fillStyle = 'rgba(255,179,92,.55)'; for (i = 0; i < 9; i++) { x = 40 - i * 3 + Math.sin(i * 1.4 + t / 180) * 8; c.fillRect(W / 2 - x, 139 + i * 8, x * 2, 3); }
      c.fillStyle = 'rgba(190,255,240,.5)'; for (i = 0; i < 12; i++) { y = 140 + (i * 23) % 70; c.fillRect((i * 97) % W + Math.sin(t / 300 + i) * 8, y, 26, 1.6); }
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).otto = F;
})(this);
