/* Integer Fighters: Bram Bellow. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "bram",
    cpu: false,
    name: "Bram Bellow",
    title: "the Choir Lion",
    special: "CHORUS STEP",
    dance: ["up", "left", "down", "right"],
    style: "Powerhouse",
    len: { th: 15, sh: 15, tor: 25, neck: 3, head: 8, ua: 15, fa: 15, foot: 6 },
    w: { th: 11, sh: 9, ua: 9, fa: 8, tor: 19, glove: 5 },
    col: { out: "#140c1c", skin: "#e9aa54", skinD: "#975222", top: "#ff5260", topD: "#871834", leg: "#481423", legD: "#140c1c", shoe: "#ffc960", glove: "#fff0bd", hair: "#5a1730", acc: "#ffd876" },
    // On all fours his arms are his front legs: a big lean lays the trunk flat and the arm angles take it away again.
    po: {
      st1: { lean: 62, head: -46, aF: [-58, -4], aB: [-36, -14], lF: [58, -92], lB: [30, -66], air: 0, rot: 0, sx: -16 },
      st2: { lean: 58, head: -40, aF: [-54, -4], aB: [-32, -14], lF: [64, -102], lB: [36, -78], air: 0, rot: 0, sx: -16 },
      dash: { lean: 80, head: -66, aF: [-28, -20], aB: [-120, -30], lF: [-50, -20], lB: [60, -60], air: 6, rot: 0, sx: -12 },
      hop: { lean: 50, head: -40, aF: [-20, -40], aB: [-40, -40], lF: [60, -110], lB: [40, -100], air: 8, rot: 0, sx: -14 },
      hit: { lean: 28, head: -52, aF: [30, 30], aB: [10, 40], lF: [44, -60], lB: [-10, -30], air: 0, rot: 0, sx: -20 },
      block: { lean: 66, head: 4, aF: [-20, 40], aB: [-36, 50], lF: [66, -112], lB: [36, -90], air: 0, rot: 0, sx: -14 },
      cheer: { lean: -8, head: 0, aF: [104, 56], aB: [126, 44], lF: [26, -30], lB: [-24, -14], air: 6, rot: 0, sx: 0 },
      cheer2: { lean: 2, head: 2, aF: [76, 76], aB: [98, 66], lF: [40, -58], lB: [-30, -30], air: 0, rot: 0, sx: 0 },
      hide: { lean: 70, head: 40, aF: [10, 90], aB: [0, 90], lF: [80, -140], lB: [60, -130], air: 0, rot: 0, sx: -10 },
      kdFly: { lean: 10, head: -20, aF: [120, 10], aB: [80, 20], lF: [70, -30], lB: [30, -40], air: 22, rot: -56, sx: -6 },
      kdLie: { lean: 6, head: -10, aF: [104, -46], aB: [70, -40], lF: [84, -60], lB: [50, -70], air: 0, rot: -92, sx: -4 },
      kdBounce: { lean: 6, head: -14, aF: [110, -20], aB: [80, -20], lF: [76, -40], lB: [44, -50], air: 6, rot: -84, sx: -4 },
      crouch: { lean: 70, head: -40, aF: [-30, -30], aB: [-46, -20], lF: [76, -124], lB: [56, -112], air: 0, rot: 0, sx: -14 },
      bramSwipeW: { lean: 36, head: -32, aF: [-96, 96], aB: [-30, -4], lF: [54, -84], lB: [10, -50], air: 0, rot: 0, sx: -10 },
      bramSwipe: { lean: 58, head: -52, aF: [26, -4], aB: [-62, 0], lF: [40, -50], lB: [-30, -20], air: 0, rot: 0, sx: 2 },
      bramCoil: { lean: 74, head: -58, aF: [-40, -40], aB: [-54, -30], lF: [80, -134], lB: [62, -124], air: 0, rot: 0, sx: -20 },
      bramRam: { lean: 72, head: -40, aF: [-16, -60], aB: [-34, -56], lF: [-44, -20], lB: [-66, -14], air: 12, rot: 0, sx: 18 },
      bramSkid: { lean: 62, head: -46, aF: [-24, 0], aB: [-40, 6], lF: [70, -100], lB: [50, -90], air: 0, rot: 0, sx: 6 },
      bramBack: { lean: 44, head: -34, aF: [-20, -20], aB: [-40, -10], lF: [70, -120], lB: [40, -100], air: 9, rot: 0, sx: -14 },
      bramInhale: { lean: 40, head: -72, aF: [-30, -10], aB: [-44, 0], lF: [56, -92], lB: [20, -66], air: 0, rot: 0, sx: -18 },
      bramRoar: { lean: 66, head: -54, aF: [-44, -10], aB: [-84, 6], lF: [44, -60], lB: [-10, -40], air: 0, rot: 0, sx: -4 },
      bramRear: { lean: -8, head: 2, aF: [166, 24], aB: [158, 30], lF: [30, -40], lB: [-26, -16], air: 0, rot: 0, sx: -4 },
      bramSlam: { lean: 42, head: -34, aF: [42, 4], aB: [36, 8], lF: [56, -60], lB: [-40, -20], air: 0, rot: 0, sx: 0 },
      bramJar: { lean: -6, head: -16, aF: [110, 60], aB: [96, 70], lF: [36, -44], lB: [-30, -20], air: 0, rot: 0, sx: -8 },
      bramUp: { lean: 14, head: -14, aF: [158, 14], aB: [152, 18], lF: [30, -60], lB: [-10, -50], air: 30, rot: 0, sx: 0 },
      bramSwat: { lean: 44, head: -40, aF: [44, 0], aB: [38, 6], lF: [40, -90], lB: [10, -80], air: 48, rot: 0, sx: 2 },
      bramDrop: { lean: 66, head: -50, aF: [-30, -10], aB: [-44, -6], lF: [50, -100], lB: [30, -90], air: 18, rot: 0, sx: -6 },
      bramLeap: { lean: 34, head: -34, aF: [152, 10], aB: [150, 14], lF: [10, -50], lB: [-30, -40], air: 36, rot: 0, sx: 0 },
      bramPounce: { lean: 56, head: -50, aF: [26, 2], aB: [20, 6], lF: [-20, -40], lB: [-50, -30], air: 16, rot: 0, sx: 6 },
      bramRoarW: { lean: 30, head: 6, aF: [-24, 10], aB: [-36, 14], lF: [60, -90], lB: [10, -60], air: 0, rot: 0, sx: -14 },
      bramRoarS: { lean: -12, head: -10, aF: [150, 20], aB: [152, 16], lF: [36, -34], lB: [-34, -10], air: 0, rot: 0, sx: -2 },
      bramCoilS: { lean: 78, head: -60, aF: [-44, -40], aB: [-58, -30], lF: [84, -140], lB: [66, -130], air: 0, rot: 0, sx: -18 },
      bramSky: { lean: 40, head: -36, aF: [120, 10], aB: [114, 14], lF: [-10, -50], lB: [-46, -30], air: 64, rot: 0, sx: 0 },
      bramLand: { lean: 62, head: -52, aF: [20, 0], aB: [14, 4], lF: [40, -80], lB: [-10, -60], air: 10, rot: 0, sx: 6 },
      bramProud: { lean: 58, head: -58, aF: [-40, -10], aB: [-58, 4], lF: [60, -92], lB: [30, -66], air: 0, rot: 0, sx: -4 },
      bramCough1: { lean: 64, head: -10, aF: [-50, -10], aB: [-70, 8], lF: [60, -94], lB: [30, -66], air: 0, rot: 0, sx: -14 },
      bramCough2: { lean: 52, head: -60, aF: [-40, -10], aB: [-58, 6], lF: [64, -104], lB: [36, -80], air: 3, rot: 0, sx: -18 },
      bramShakeA: { lean: 60, head: -24, aF: [-50, -10], aB: [-70, 8], lF: [58, -92], lB: [30, -66], air: 0, rot: 0, sx: -14 },
      bramShakeB: { lean: 56, head: -64, aF: [-46, -10], aB: [-66, 8], lF: [62, -98], lB: [34, -74], air: 0, rot: 0, sx: -16 }
    },
    moves: {
      light: [ // one great paw swats across
        { p: "bramSwipeW", t: 145, e: "io", dx: -8 },
        { p: "bramSwipe", t: 60, hit: "hF", fx: "swat" },
        { p: "bramSwipe", t: 95 },
        { p: "st1", t: 100, e: "io" }
      ],
      medium: [ // springs from a crouch and rams with his chest and mane
        { p: "bramCoil", t: 165, e: "io", dx: -14 },
        { p: "bramRam", t: 75, dx: 24, hit: "chest", push: 12 },
        { p: "bramSkid", t: 120, dx: 2, fx: "dust" },
        { p: "st1", t: 140, e: "io" }
      ],
      heavy: [ // bounds back, breathes in and roars: rings you can see
        { p: "bramBack", t: 130, e: "io", dx: -36, fx: "breath" },
        { p: "bramInhale", t: 135, e: "io", fx: "roar" },
        { p: "bramRoar", t: 165, hit: "tF", shot: "gust", push: 14, fx: "roar" },
        { p: "bramRoar", t: 85 },
        { p: "st1", t: 85, e: "io" }
      ],
      launcher: [ // rears up, leaps and bats the opponent out of the air with both paws
        { p: "bramCoil", t: 125, e: "io", dx: -12 },
        { p: "bramUp", t: 130, e: "out", dx: 4 },
        { p: "bramSwat", t: 65, dx: 2, hit: "hF", knock: true, fx: "swat" },
        { p: "bramSwat", t: 90 },
        { p: "bramDrop", t: 125, e: "in" },
        { p: "st1", t: 165, e: "io" }
      ],
      blocked: [ // rears up and slams both paws on the guard, and jars them
        { p: "bramRear", t: 160, e: "io", dx: -6 },
        { p: "bramSlam", t: 70, dx: 4, hit: "hF" },
        { p: "bramJar", t: 140 },
        { p: "st1", t: 130, e: "io" }
      ],
      chain: [ // paw, chest, roar, and a two-pawed pounce
        { p: "bramSwipeW", t: 110, e: "io", dx: -8 },
        { p: "bramSwipe", t: 50, hit: "hF", push: 1, fx: "swat" },
        { p: "bramCoil", t: 85 },
        { p: "bramRam", t: 55, dx: 14, hit: "chest", push: 1 },
        { p: "bramBack", t: 110, e: "io", dx: -34, fx: "breath" },
        { p: "bramInhale", t: 75, fx: "roar" },
        { p: "bramRoar", t: 115, hit: "tF", shot: "gust", push: 1 },
        { p: "bramCoil", t: 60 },
        { p: "bramLeap", t: 105, e: "out", dx: 14 },
        { p: "bramPounce", t: 75, dx: 5, hit: "hF", knock: true, fx: "swat" },
        { p: "bramSkid", t: 110, fx: "dust" },
        { p: "st1", t: 150, e: "io" }
      ],
      special: [ // rears against the stained glass, roars to bring the choir in, then one giant pounce
        { p: "bramRoarW", t: 190, e: "io", dx: -16, fx: "breath" },
        { p: "bramRoarS", t: 130, fx: "chorus" },
        { p: "bramRoarS", t: 190, fx: "chorus" },
        { p: "bramCoilS", t: 130, e: "io" },
        { p: "bramSky", t: 230, e: "out", dx: 8 },
        { p: "bramLand", t: 90, dx: 8, hit: "hF", knock: true, push: 14, fx: "finale" },
        { p: "bramProud", t: 210, e: "out", fx: "dust" },
        { p: "st1", t: 130, e: "io" }
      ],
      stumble: [ // a tickle in the throat: coughs a tiny ring, then shakes out the mane
        { p: "bramCough1", t: 230, fx: "cough" },
        { p: "bramCough2", t: 190 },
        { p: "bramCough1", t: 230, fx: "cough" },
        { p: "bramShakeB", t: 170 },
        { p: "bramShakeA", t: 170 },
        { p: "st1", t: 210, e: "io" }
      ],
      hit: [{ p: "hit", t: 65 }, { p: "hit", t: 85 }, { p: "bramShakeA", t: 100 }, { p: "st1", t: 120, e: "io" }],
      knockdown: [
        { p: "kdFly", t: 230, dx: -26 },
        { p: "kdLie", t: 160, e: "in", dx: -12, fx: "dust" },
        { p: "kdBounce", t: 100, dx: -4 },
        { p: "kdLie", t: 170 },
        { p: "crouch", t: 220, e: "io" },
        { p: "st1", t: 140, e: "io" }
      ],
      block: [{ p: "block", t: 120 }, { p: "block", t: 540 }, { p: "st1", t: 160, e: "io" }],
      taunt: [ // tosses his mane
        { p: "bramShakeA", t: 130 },
        { p: "bramShakeB", t: 130 },
        { p: "bramShakeA", t: 130 },
        { p: "bramShakeB", t: 130 },
        { p: "st1", t: 170, e: "io" }
      ],
      victory: [{ p: "cheer", t: 320, e: "io" }, { p: "cheer2", t: 280, e: "io" }]
    },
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
    lines: {
      intro: ["Bram warms up the choir.", "Listen to those hills!"],
      medium: ["Bram comes in on cue.", "A clear note from Bram."],
      heavy: ["That roar carries!", "The front row feels the beat."],
      launcher: ["Up to the high notes!", "Bram lifts the chorus."],
      chain: ["Four notes in tune!", "Bram conducts all four."],
      special: ["Bram brings in the choir!", "Two paws on the last note!"],
      stumble: ["A little hiccup.", "Take another breath.", "The choir can wait."],
      blocked: ["The guard softens the note.", "A quiet finish for Bram."],
      victory: ["Everybody sing!", "What a chorus!"],
      taunt: ["Know the tune?", "Join in?", "From the top?"]
    }
  };
  /* ---------- the drawing: a true lion in a choir bow tie; the skeleton's arms are his front legs ---------- */
  function paw(k, a, near, flat, w) {
    var col = near ? k.C.skin : k.mix(k.C.skin, k.C.skinD, 0.45);
    k.egg(k.at(a, 3.4, flat ? 0 : -0.5), 8.6 * w, 5.8 * w, 0, col, { g: 40 });
    k.line(k.at(a, 6, 0), k.at(a, 6.6, 3.6), 1.2, k.C.skinD); k.line(k.at(a, 9.2, -0.5), k.at(a, 9.6, 2.6), 1.2, k.C.skinD);
  }
  function foreleg(k, s, e, h, near, up) {
    var col = near ? k.C.skin : k.mix(k.C.skin, k.C.skinD, 0.45), v = k.dir(e, h), i;
    k.tube(s, e, 16, 11.5, col, { g: 30 }); k.tube(e, h, 11.5, 9, col, { g: 30 });
    if (!up) { paw(k, h, near, true, 1); return; }
    // a raised paw: broad, with the soft pads showing
    var c = k.along(h, v, 2); k.ball(c, 9.4, col, { g: 40 });
    for (i = -1; i < 2; i++) k.ball(k.along(c, v, 6.6, i * 5), 3.8, col, { g: 40 });
    k.egg(k.along(c, v, -0.5), 3.8, 3.2, 0, k.C.skinD); for (i = -1; i < 2; i++) k.egg(k.along(c, v, 5.6, i * 4.6), 1.7, 1.7, 0, k.C.skinD);
  }
  function draw(k) {
    var C = k.C, P = k.P, i, a, q, down = /^kd/.test(k.pose) || k.mood === 'ko', ground = k.low + Math.max(0, k.cur.air), name = k.pose;
    var roar = /^bram(Roar|RoarS)$/.test(name) || name === 'bramCough1' && k.u < 0.6 || name === 'cheer', rearing = k.cur.lean < 48 || down, far = k.mix(C.skin, C.skinD, 0.45);
    // the mane is wider than the skeleton's head: lying down, the whole lion rests a little higher so that it lies on the sand
    var sink = P.head.y + 21 - ground, n0; if (sink > 0) for (n0 in P) if (P[n0] && P[n0].y != null && n0 !== 'hv') P[n0].y -= sink;
    var hip = P.hip;
    // standing on all fours, his front paws are flat on the sand
    if (!rearing) ['F', 'B'].forEach(function (n) { var h = P['h' + n], up = ground - 5.5 - h.y; if (up > 0 && up < 34) h.y += up < 13 ? up : 13 * (34 - up) / 21; });
    // the tail, with its tuft
    var tl = k.trunk, bx = -tl.up.x, by = -tl.up.y, sw = Math.sin(k.t / 260) * 5, pts = [k.B(-3, -0.1)];
    if (down) { pts.push(k.at(hip, 16, 8), k.at(hip, 28, 9), k.at(hip, 38, 5)); } else pts.push(k.at(hip, bx * 13 - 5, by * 8 - 2), k.at(hip, bx * 17 - 11, by * 6 - 14 + sw * 0.3), k.at(hip, bx * 17 - 9 + sw * 0.5, by * 6 - 27), k.at(hip, bx * 17 - 14 + sw, by * 6 - 36));
    k.curve(pts, 6, 4.2, C.skin); q = pts[pts.length - 1]; k.egg(q, 6.4, 8, down ? 80 : -20, C.top, { g: 60 });
    // far legs
    function hind(n, near) {
      var kn = P['k' + n], f = P['f' + n], col = near ? C.skin : far, h = k.B(near ? 1 : -1, 0.05), w = near ? 1 : 0.94;
      k.egg(k.mid(h, kn, 0.34), 14.5 * w, 11.5 * w, Math.atan2(kn.y - h.y, kn.x - h.x) * 57.3, col, { g: 30 });
      k.tube(k.mid(h, kn, 0.6), kn, 17 * w, 12.5 * w, col, { g: 30 }); k.tube(kn, f, 11.5 * w, 8 * w, col, { g: 30 }); var toe = k.mid(f, P['t' + n], 0.8); k.tube(f, toe, 8 * w, 8 * w, col, { g: 30 }); paw(k, k.at(toe, 0, Math.min(0, ground - 5.6 - toe.y)), near, false, 0.98 * w);
    }
    hind('B', false);
    var sB = k.B(-3, 0.84), sF = k.B(3, 0.84), upF = P.hF.y < ground - 14, upB = P.hB.y < ground - 14, high = P.eF.y < sF.y - 9 && !down;
    foreleg(k, sB, P.eB, P.hB, false, upB);
    // the trunk: deep chest, tucked waist, a pale belly
    k.over(function () { k.tube(k.B(-1, 0.02), k.B(0, 0.45), 24, 25, C.skin, { g: 30 }); k.tube(k.B(0, 0.42), k.B(1, 0.92), 25, 36, C.skin, { g: 30 }); });
    k.egg(k.B(9, 0.4), 6, 15, tl.deg, C.glove);
    k.over(function () { hind('F', true); });
    // the mane: a great ruff of locks round the head, over the shoulders, stirred by his breath
    var hx = k.headDeg * Math.PI / 180, puff = roar ? 2.6 : 0, m = k.H(-4.5, -1), n = 13, wind = Math.sin(k.t / 300) * 1.4;
    function flat(q) { if (down) q.y = Math.min(q.y, ground - 1); return q; } // lying down, the locks spread along the sand
    function lock(r0, r1, w, col, off, cnt) {
      for (i = 0; i < cnt; i++) { a = hx + (i + off) / cnt * 6.283; var c = Math.cos(a), s = Math.sin(a), g = 1 + (s > 0 && !down ? 0.2 * s : 0) - (c * Math.cos(hx) + s * Math.sin(hx) > 0.75 ? 0.14 : 0);
k.tube(k.at(m, c * r0, s * r0), flat(k.at(m, c * (r1 + puff) * g - 1.5 + wind * (i % 2 ? 1 : -1) * 0.5, s * (r1 + puff) * g + wind * (i % 3 ? 0.4 : -0.4))), w, 3.4, col, { g: 60 }); }
    }
    k.over(function () { lock(11, 29, 13, C.topD, 0.5, n); k.ball(m, 21 + puff * 0.5, C.topD); });
    lock(9, 23.5, 11, C.top, 0, n); k.ball(m, 17, C.top, { g: 40 });
    if (k.q) for (i = 0; i < 9; i++) { a = hx + (i + 0.5) / 9 * 6.283; k.line(k.at(m, Math.cos(a) * 14, Math.sin(a) * 14), k.at(m, Math.cos(a) * 20, Math.sin(a) * 20), 1.5, k.mix(C.top, '#ffe9b0', 0.4)); }
    // ears
    [[-7.4, 11.4, 1], [2.6, 12.4, 0]].forEach(function (e) { q = k.H(e[0], e[1]); k.ball(q, 5.2, e[2] ? C.skin : far, { g: 30 }); k.ball(k.at(q, 0.6, 0.8), 2.6, C.skinD); });
    if (high) k.over(function () { foreleg(k, sF, P.eF, P.hF, true, upF); });
    // the face: a broad head, a pale muzzle, a dark nose, and a mouth that really opens
    var R = k.L.head, my = roar ? 1 : 0; k.ball(k.H(1.5, 0.6), R + 0.8, C.skin, { g: 30 });
    if (roar || down || k.mood === 'hurt') {
      var o = roar ? 1 : 0.55; k.egg(k.H(7.6, -7.4 * o - 1), 7.5, 4.6 + 2 * o, k.headDeg + 24 * o, C.skin); k.egg(k.H(8, -5.6 * o - 0.6), 6.6, 2.4 + 4 * o, k.headDeg + 14 * o, '#5a1024');
      k.egg(k.H(7.4, -7 * o - 1), 4, 1.4 + 1.4 * o, k.headDeg + 20 * o, '#ff7a8a');
      if (roar) { k.shape([k.H(11.4, -1), k.H(9, -1), k.H(10.4, -4.4)], '#ffffff'); k.shape([k.H(6.4, -1.6), k.H(4.4, -1.6), k.H(5.4, -4)], '#ffffff'); }
    }
    k.egg(k.H(7.8, -0.4 + my), 7.4, 4.8, k.headDeg, C.glove, { g: 30 }); k.egg(k.H(7.2, 1.8 + my), 6, 3, k.headDeg, C.skin);
    k.egg(k.H(12.2, 2 + my), 3.3, 2.6, k.headDeg, C.out, { g: 200 });
    if (!roar && !down && k.mood !== 'hurt') { k.line(k.H(11.4, 0), k.H(10, -2.8), 1.3, C.out); k.line(k.H(10, -2.8), k.H(5.6, k.mood === 'win' ? -0.6 : -3), 1.3, C.out); }
    k.line(k.H(7, -0.6 + my), k.H(7.4, -0.8 + my), 1.2, C.skinD);
    k.face({ f: 2.6, u: 3.4, mouth: false, scale: 0.95, rim: '#fff3d0' });
    if (!high) k.over(function () { foreleg(k, sF, P.eF, P.hF, true, upF); });
    // the bow tie, tucked under his chin
    var t = k.H(6, -14.5), fw = { x: Math.cos(hx), y: Math.sin(hx) };
    k.slab([t, k.along(t, fw, 11, -6.5), k.along(t, fw, 11, 6)], C.acc, 0.3, -0.3, { g: 120 }); k.slab([t, k.along(t, fw, -11, -6), k.along(t, fw, -11, 6.5)], C.acc, -0.3, -0.3, { g: 120 }); k.ball(t, 3.8, C.shoe, { g: 160 });
  }
  function maw(f) { var h = f.pts.head || [f.x, 100]; return [h[0] + f.face * 14, h[1] + 4]; }
  // sound you can see: broad bands of colour spreading from his mouth, wider as they go
  function bands(c, x, y, d, r, spread, cols, w) { cols.forEach(function (q, i) { var R = r - i * 11; if (R < 3) return; c.strokeStyle = q; c.lineWidth = w - i * 0.6; c.beginPath(); for (var a = -spread; a <= spread + 0.01; a += spread / 8) { var b = R + Math.sin(a * 14 + r * 0.25) * Math.min(1.8, R * 0.05); c.lineTo(x + d * Math.cos(a) * b, y + Math.sin(a) * b); } ink(c); }); }
  // each band has a plum edge, so it shows against the sun
  function ink(c) { var w = c.lineWidth, s = c.strokeStyle; c.strokeStyle = '#7a1546'; c.lineWidth = w + 2.5; c.stroke(); c.strokeStyle = s; c.lineWidth = w; c.stroke(); }
  var GLASS = ['#ff5260', '#ffd876', '#3fb8ff', '#7de07a', '#c07bff', '#ff9d4a'];
  var mouths = {}; // where each side's roar starts, noted every frame: the cone widens from there
  F.art = {
    draw: draw,
    under: function (D, f) { mouths[f.face] = maw(f)[0]; },
    shots: {
      // the roar: a rippling cone, narrow at his mouth and as tall as the opponent when it lands
      gust: function (D, x, y, dir, col, t) {
        var c = D.cx, from = mouths[dir], i, a, r, q; c.lineCap = 'round';
        for (i = 0; i < 6; i++) {
          q = x - dir * i * 11; r = 7 + 0.42 * Math.abs(q - from); if ((q - from) * dir < 6 && i) continue;
          c.strokeStyle = i % 2 ? '#ffffff' : i % 4 ? '#ffd876' : '#ff5260'; c.lineWidth = 5.5 - i * 0.55; c.beginPath();
          for (a = -1; a <= 1.01; a += 0.125) c.lineTo(q - dir * (1 - Math.cos(a * 1.1)) * r * 0.9, y - 2 + Math.sin(a * 1.2) * r + Math.sin(a * 11 + t / 40 + i) * 1.6);
          ink(c);
        }
      }
    },
    fx: {
      // dust and air drawn in towards his mouth
      breath: function (S, f) { var m = maw(f), d = f.face; S.own(230, function (D, g) { var c = D.cx, i, r, a; c.globalAlpha = 0.8 * (1 - g * 0.6); c.strokeStyle = '#fff3d0'; c.lineWidth = 2; for (i = 0; i < 7; i++) { a = (i - 3) * 0.3; r = 44 * (1 - g) + 6; c.beginPath(); c.moveTo(m[0] + d * Math.cos(a) * r, m[1] + Math.sin(a) * r); c.lineTo(m[0] + d * Math.cos(a) * (r + 10), m[1] + Math.sin(a) * (r + 10)); c.stroke(); } }); },
      roar: function (S, f) { var d = f.face; S.own(420, function (D, g) { var m = maw(f); m[0] += d * 6; D.cx.globalAlpha = 1 - g * g; bands(D.cx, m[0], m[1], d, 12 + 100 * g, 0.62, ['#ffffff', '#ff5260', '#ffd876', '#ff5260', '#ffffff'], 6); }); },
      // the special's roar fills the hall: rings of glass colour all round him
      chorus: function (S, f) {
        var m = maw(f), d = f.face; S.own(620, function (D, g) { D.cx.globalAlpha = 1 - g * g; bands(D.cx, m[0], m[1], d, 20 + 170 * g, 0.85, GLASS, 7); D.glow(m[0] + d * 16, m[1], 44, '#ffd876', 0.45 * (1 - g)); });
        S.own(560, function (D, g) { note(D, m[0] + d * (26 + 60 * g), m[1] - 24 - 30 * g, '#ffffff', 1 - g); note(D, m[0] + d * (40 + 80 * g), m[1] + 8 - 8 * g, '#ffd876', 1 - g); note(D, m[0] - d * (30 + 30 * g), m[1] - 16 - 34 * g, '#3fb8ff', 1 - g); });
      },
      cough: function (S, f) { var m = maw(f), d = f.face; S.own(380, function (D, g) { D.cx.globalAlpha = 1 - g; bands(D.cx, m[0], m[1], d, 6 + 12 * g, 0.7, ['#ffffff'], 2.5); note(D, m[0] + d * (12 + 10 * g), m[1] + 6 + 26 * g * g, '#ffd876', 1 - g); }); },
      // the broad sweep of a paw: a soft arc, never a scratch
      swat: function (S, f) { var p = f.pts.hF, d = f.face; if (!p) return; S.own(190, function (D, g) { var c = D.cx; c.globalAlpha = 0.75 * (1 - g); c.strokeStyle = '#fff0bd'; c.lineCap = 'round'; c.lineWidth = 9 * (1 - g) + 1; c.beginPath(); c.arc(p[0] - d * 34, p[1] + 6, 36, d > 0 ? -1.7 : Math.PI - 0.15, d > 0 ? 0.15 : Math.PI + 1.7); c.stroke(); }); },
      // the last note: panes of coloured light burst up round the landing
      finale: function (S, f, foe) {
        var x = foe.x; S.ring(x); S.dust(x, 10); S.dust(x, 6, -1);
        S.own(900, function (D, g) {
          var c = D.cx, i, a, r, q = 1 - Math.pow(1 - Math.min(1, g * 2.2), 3); c.globalAlpha = 1 - g * g;
          for (i = 0; i < 13; i++) { a = -Math.PI * (i + 0.5) / 13; r = (64 + (i % 3) * 16) * q; c.fillStyle = GLASS[i % 6]; c.strokeStyle = '#1c0c2c'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.35, D.GY + Math.sin(a) * r * 0.35); c.lineTo(x + Math.cos(a - 0.1) * r, D.GY + Math.sin(a - 0.1) * r); c.lineTo(x + Math.cos(a) * r * 1.2, D.GY + Math.sin(a) * r * 1.2); c.lineTo(x + Math.cos(a + 0.1) * r, D.GY + Math.sin(a + 0.1) * r); c.closePath(); c.fill(); c.stroke(); }
          D.glow(x, D.GY - 10, 80, '#ffd876', 0.8 * (1 - g));
        }, true);
      }
    },
    // the special's backdrop: a wall of stained glass, a rose window over the stage with tall lancets each side
    backdrop: function (D, t) {
      var c = D.cx, x = D.W / 2, y = 76, i, r, a, n, lead = '#140a24', beat = D.reduce ? 0 : Math.floor(t / 170);
      c.fillStyle = '#2a1450'; c.fillRect(-D.W, -60, D.W * 3, 260); c.lineWidth = 3; c.strokeStyle = lead;
      for (i = -1; i < 9; i++) { // lancets: tall arched windows, three panes each
        var lx = i * 48 + 24, w = 19; if (i >= 2 && i <= 5) continue;
        [[0, 44, 0], [44, 96, 2], [96, 166, 4]].forEach(function (p, j) {
          c.fillStyle = D.mix(GLASS[(i + 6 + p[2] + (beat % 6 === j ? 1 : 0)) % 6], '#2a1450', (i + j + beat) % 3 ? 0.42 : 0.12); c.beginPath();
          if (!j) { c.moveTo(lx - w, 44); c.quadraticCurveTo(lx - w, 10, lx, -4); c.quadraticCurveTo(lx + w, 10, lx + w, 44); } else { c.moveTo(lx - w, p[0]); c.lineTo(lx - w, p[1]); c.lineTo(lx + w, p[1]); c.lineTo(lx + w, p[0]); } c.closePath(); c.fill(); c.stroke();
        });
        c.beginPath(); c.moveTo(lx, -4); c.lineTo(lx, 166); c.moveTo(lx, 44); c.lineTo(lx + w, 70); c.lineTo(lx, 96); c.lineTo(lx - w, 70); c.closePath(); c.stroke();
      }
      [[92, 16, 0.2], [66, 12, 0.05], [38, 8, 0.1]].forEach(function (g, k) { // the rose, ring within ring
        for (i = 0; i < g[1]; i++) { a = i / g[1] * 6.283 + k * 0.2; n = 6.283 / g[1]; r = g[0]; c.fillStyle = D.mix(GLASS[(i + k * 2) % 6], (i + beat + k) % 4 ? '#2a1450' : '#ffffff', (i + beat + k) % 4 ? g[2] + 0.12 : 0.3); c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, a, a + n); c.closePath(); c.fill(); c.stroke(); }
      });
      c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); c.stroke(); c.lineWidth = 5; c.beginPath(); c.arc(x, y, 93, 0, 7); c.stroke(); D.glow(x, y, 110, '#ffd876', 0.45);
      c.fillStyle = '#1c0d36'; c.fillRect(-D.W, 166, D.W * 3, 90);
      c.globalAlpha *= 0.4; for (i = -2; i < 12; i++) { c.fillStyle = GLASS[(i + 6 + beat) % 6]; c.beginPath(); c.moveTo(i * 40, 170); c.lineTo(i * 40 + 26, 170); c.lineTo((i * 40 + 13 - x) * 1.35 + x + 18, 216); c.lineTo((i * 40 + 13 - x) * 1.35 + x - 18, 216); c.fill(); }
    }
  };
  // a quaver
  function note(D, x, y, col, al) { var c = D.cx; if (al <= 0) return; c.globalAlpha = al; c.fillStyle = '#140a24'; c.beginPath(); c.ellipse(x, y, 5, 4, -0.3, 0, 7); c.fill(); c.fillRect(x + 2, y - 15, 4, 15); c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 4, 3, -0.3, 0, 7); c.fill(); c.fillRect(x + 3, y - 14, 2, 14); c.fillRect(x + 3, y - 14, 7, 3.4); }
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).bram = F;
})(this);
