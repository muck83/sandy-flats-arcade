/* Integer Fighters: Tex Anvil. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "tex",
    cpu: false,
    boss: true,
    name: "Tex Anvil",
    title: "the Ironworker",
    special: "ANVIL DROP",
    dance: ["down", "right", "up", "left"],
    len: { th: 15, sh: 15, tor: 24, neck: 3, head: 8, ua: 12, fa: 12, foot: 6 },
    w: { th: 11, sh: 10, ua: 8, fa: 8, tor: 19, glove: 4.6 },
    col: { out: "#140c1c", skin: "#b07048", skinD: "#774428", top: "#8fd0ff", topD: "#3d6b98", leg: "#3d4a6e", legD: "#140c1c", shoe: "#7a4a30", glove: "#ffd9a0", hair: "#140c1c", acc: "#ffcf4a", trim: "#a8673f" },
    // the near hand holds the chain: arm low and back, the anvil rests on the sand behind; arm up or out, it flies
    po: {
      st1: { lean: 6, head: -4, aF: [-38, 6], aB: [46, 70], lF: [30, -30], lB: [-28, -10], air: 0, rot: 0, sx: 0 },
      st2: { lean: 11, head: -6, aF: [-34, 10], aB: [52, 62], lF: [36, -44], lB: [-32, -18], air: 0, rot: 0, sx: 1 },
      dash: { lean: 30, head: -22, aF: [-66, -4], aB: [40, 80], lF: [54, -62], lB: [-46, -24], air: 0, rot: 0, sx: 0 },
      hop: { lean: -6, head: 0, aF: [-46, 0], aB: [60, 60], lF: [26, -54], lB: [-14, -58], air: 7, rot: 0, sx: 0 },
      hit: { lean: -24, head: -16, aF: [-4, -6], aB: [100, 20], lF: [34, -20], lB: [-34, -18], air: 0, rot: 0, sx: -6 },
      block: { lean: -4, head: 12, aF: [70, 20], aB: [76, 40], lF: [40, -56], lB: [-30, -30], air: 0, rot: 0, sx: -3 },
      cheer: { lean: -4, head: -4, aF: [142, 8], aB: [-118, -50], lF: [30, -30], lB: [-28, -12], air: 4, rot: 0, sx: 0 },
      cheer2: { lean: 2, head: 0, aF: [134, 14], aB: [-104, -76], lF: [36, -46], lB: [-32, -22], air: 0, rot: 0, sx: 0 },
      hide: { lean: 34, head: 22, aF: [60, 70], aB: [66, 90], lF: [64, -106], lB: [-20, -76], air: 0, rot: 0, sx: 0 },
      kdFly: { lean: -24, head: -20, aF: [120, 10], aB: [-150, 10], lF: [40, -20], lB: [10, -30], air: 20, rot: -44, sx: 0 },
      kdLie: { lean: 0, head: -4, aF: [100, 0], aB: [150, 12], lF: [10, -4], lB: [-4, -4], air: 0, rot: -88, sx: 0 },
      kdBounce: { lean: 0, head: -12, aF: [110, 10], aB: [150, 20], lF: [30, -20], lB: [10, -20], air: 5, rot: -78, sx: 0 },
      crouch: { lean: 28, head: -10, aF: [-10, 10], aB: [50, 60], lF: [62, -104], lB: [-20, -74], air: 0, rot: 0, sx: 0 },
      texStrike: { lean: -12, head: 6, aF: [-40, 6], aB: [130, 50], lF: [40, -56], lB: [-30, -20], air: 0, rot: 0, sx: -3 },
      texSparks: { lean: 24, head: -12, aF: [-58, 0], aB: [66, 0], lF: [50, -50], lB: [-44, -8], air: 0, rot: 0, sx: 6 },
      texHaul: { lean: -18, head: 10, aF: [-84, -6], aB: [70, 20], lF: [34, -40], lB: [-44, -30], air: 0, rot: 0, sx: -6 },
      texSwing: { lean: 26, head: -14, aF: [64, 0], aB: [40, 10], lF: [56, -56], lB: [-50, -6], air: 0, rot: 0, sx: 10 },
      texLow: { lean: 34, head: -16, aF: [44, 0], aB: [-60, -10], lF: [66, -84], lB: [-50, -20], air: 0, rot: 0, sx: 8 },
      texWhirl: { lean: -6, head: 0, aF: [168, 4], aB: [148, 10], lF: [36, -46], lB: [-38, -20], air: 0, rot: 0, sx: 0 },
      texSlam: { lean: 38, head: -18, aF: [46, 0], aB: [38, 0], lF: [66, -92], lB: [-46, -30], air: 0, rot: 0, sx: 10 },
      texBarge: { lean: 34, head: -10, aF: [-70, -10], aB: [20, 120], lF: [62, -58], lB: [-54, -4], air: 0, rot: 0, sx: 14 },
      texSquat: { lean: 32, head: -14, aF: [-30, 0], aB: [40, 40], lF: [70, -122], lB: [-10, -90], air: 0, rot: 0, sx: 0 },
      texRise: { lean: 4, head: -6, aF: [30, 0], aB: [-50, -20], lF: [48, -78], lB: [-10, -60], air: 32, rot: 0, sx: 2 },
      texTop: { lean: 8, head: -12, aF: [118, 0], aB: [-80, -20], lF: [40, -70], lB: [-24, -50], air: 50, rot: 0, sx: 4 },
      texLeap: { lean: -12, head: 4, aF: [172, 0], aB: [160, 6], lF: [54, -90], lB: [-16, -76], air: 34, rot: 0, sx: 0 },
      texDrop: { lean: 34, head: -18, aF: [52, 0], aB: [44, 0], lF: [40, -70], lB: [-20, -60], air: 14, rot: 0, sx: 8 },
      texClang: { lean: -24, head: -14, aF: [110, 20], aB: [-80, -20], lF: [34, -20], lB: [-38, -20], air: 0, rot: 0, sx: -6 },
      texFlip: { lean: 4, head: 14, aF: [-36, 6], aB: [110, 100], lF: [34, -40], lB: [-32, -16], air: 0, rot: 0, sx: 0 },
      texLetGo: { lean: -14, head: -22, aF: [172, 0], aB: [166, 0], lF: [24, -20], lB: [-26, -10], air: 6, rot: 0, sx: 0 },
      texPoint: { lean: 2, head: -26, aF: [-30, -50], aB: [150, 0], lF: [28, -26], lB: [-28, -12], air: 0, rot: 0, sx: 0 },
      texJolt: { lean: -14, head: -4, aF: [70, 30], aB: [-90, -20], lF: [50, -70], lB: [-30, -50], air: 18, rot: 0, sx: -4 },
      texTugA: { lean: 38, head: -14, aF: [-70, 0], aB: [-54, 0], lF: [56, -66], lB: [-60, -10], air: 0, rot: 0, sx: 12 },
      texTugB: { lean: 24, head: 16, aF: [-60, 0], aB: [-46, 0], lF: [40, -40], lB: [-48, -20], air: 0, rot: 0, sx: 4 },
      texSit: { lean: -16, head: 14, aF: [-14, 0], aB: [50, 40], lF: [76, -4], lB: [66, 6], air: 0, rot: 0, sx: -14 }
    },
    moves: {
      light: [ // strikes a gauntlet on the other and throws a shower of sparks
        { p: "texStrike", t: 170, e: "io" },
        { p: "texSparks", t: 90, shot: "sparks", hit: "hB" },
        { p: "texSparks", t: 60 },
        { p: "st1", t: 80, e: "io" }
      ],
      medium: [ // heaves the anvil round on its chain
        { p: "texHaul", t: 220, e: "io" },
        { p: "texSwing", t: 100, e: "in", tool: "swing", hit: "hF", push: 9, fx: "clang" },
        { p: "texSwing", t: 80 },
        { p: "st1", t: 100, e: "io" }
      ],
      heavy: [ // whirls the anvil overhead and slams it down
        { p: "texWhirl", t: 110, e: "io" },
        { p: "texWhirl", t: 220, e: "lin" },
        { p: "texSlam", t: 90, e: "in", tool: "slam", hit: "hF", push: 12, fx: "slam" },
        { p: "texSlam", t: 80 },
        { p: "st1", t: 100, e: "io" }
      ],
      launcher: [ // jumps and hauls the anvil up under the opponent
        { p: "texSquat", t: 180, e: "io" },
        { p: "texRise", t: 120, e: "out" },
        { p: "texTop", t: 80, tool: "scoop", hit: "hF", knock: true, fx: "clang" },
        { p: "texTop", t: 80 },
        { p: "texRise", t: 90, e: "io" },
        { p: "texSquat", t: 80, e: "in", fx: "dust" },
        { p: "st1", t: 70, e: "io" }
      ],
      blocked: [ // the anvil clangs off the guard and jars Tex to the boots
        { p: "texHaul", t: 210, e: "io" },
        { p: "texSwing", t: 90, e: "in", tool: "swing", hit: "hF", fx: "clang" },
        { p: "texClang", t: 110 },
        { p: "st1", t: 90, e: "io" }
      ],
      chain: [ // sparks, a low swing, a shoulder barge, then the anvil comes over the top
        { p: "texStrike", t: 130, e: "io" },
        { p: "texSparks", t: 70, shot: "sparks", hit: "hB", push: 1 },
        { p: "texHaul", t: 130, e: "io" },
        { p: "texLow", t: 80, e: "in", tool: "low", hit: "hF", push: 1, fx: "clang" },
        { p: "texLow", t: 60 },
        { p: "texBarge", t: 80, e: "in", dx: 19, hit: "chest", push: 1 },
        { p: "texSquat", t: 90, e: "io", dx: -12 },
        { p: "texLeap", t: 120, e: "out" },
        { p: "texDrop", t: 90, e: "in", tool: "slam", hit: "hF", knock: true, fx: "slam" },
        { p: "texDrop", t: 70 },
        { p: "texSquat", t: 80, e: "in" },
        { p: "st1", t: 100, e: "io" }
      ],
      special: [ // mask down, whirls the anvil up out of sight, points, and a giant one falls
        { p: "texFlip", t: 160, e: "io" },
        { p: "texWhirl", t: 90, e: "io" },
        { p: "texWhirl", t: 230, e: "lin" },
        { p: "texLetGo", t: 130, e: "out", fx: "giant" },
        { p: "texPoint", t: 220, e: "io", tool: "giant", hit: "hF", knock: true, push: 16, fx: "crater" },
        { p: "texJolt", t: 100, e: "out" },
        { p: "crouch", t: 130, e: "in" },
        { p: "st1", t: 240, e: "io" }
      ],
      stumble: [ // the anvil will not budge: two great tugs and a sit down
        { p: "texTugA", t: 230, e: "io" },
        { p: "texTugB", t: 160, e: "io" },
        { p: "texTugA", t: 230, e: "io" },
        { p: "texSit", t: 330, e: "io", fx: "dust" },
        { p: "st1", t: 250, e: "io" }
      ],
      hit: [ // rocks back on the heels, held up by the anvil
        { p: "hit", t: 80 },
        { p: "texTugB", t: 150, e: "io" },
        { p: "st1", t: 140, e: "io" }
      ],
      knockdown: [ // down like a felled tree, with the anvil thudding down alongside
        { p: "kdFly", t: 240, dx: -26 },
        { p: "kdLie", t: 170, e: "in", dx: -10, fx: "dust" },
        { p: "kdBounce", t: 90, dx: -4 },
        { p: "kdLie", t: 150 },
        { p: "crouch", t: 220, e: "io" },
        { p: "st1", t: 150, e: "io" }
      ],
      block: [ // mask down, behind the anvil held up on its short chain
        { p: "block", t: 120 },
        { p: "block", t: 560 },
        { p: "st1", t: 140, e: "io" }
      ],
      taunt: [ // flips the mask down and up again
        { p: "texFlip", t: 170, e: "io" },
        { p: "texPoint", t: 170, e: "io" },
        { p: "texFlip", t: 170, e: "io" },
        { p: "st1", t: 180, e: "io" }
      ],
      victory: [ // holds the anvil overhead in one hand
        { p: "cheer", t: 300, e: "out" },
        { p: "cheer2", t: 300, e: "io" }
      ]
    },
    // how far off to stop for the sparks and the chain (units from the opponent)
    stand: { light: 74, medium: 70, heavy: 66, launcher: 56, blocked: 70, special: 76 },
    reach: {
      light: 48,
      medium: 48,
      heavy: 48,
      launcher: 48,
      blocked: 48,
      chain: 48,
      special: 68,
      stumble: 55
    },
    lines: {
      intro: ["Tex clocks in at the forge!", "The Ironworker steps up."],
      medium: ["Tex swings it home.", "A clang from Tex!"],
      heavy: ["Round and round, then down!", "That anvil means business."],
      launcher: ["Up goes the hot iron!", "Tex strikes while it is hot."],
      chain: ["Four strikes on the anvil!", "Tex forges the whole chain."],
      special: ["Anvil drop!", "Look up! Too late!"],
      stumble: ["Tex wipes the soot off.", "Back to the forge.", "Let the iron cool."],
      blocked: ["Iron meets iron.", "The guard takes the heat."],
      victory: ["Built to last!", "Shift done, job done!"],
      taunt: ["Need a hand?", "Hot enough?", "Clock in?"]
    }
  };
  /* ---------- the drawing: a broad ironworker in a leather apron and a flip-up mask, with an anvil on a chain ---------- */
  function smooth(v) { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }
  function bez(a, b, c, u) { var v = 1 - u; return { x: v * v * a.x + 2 * v * u * b.x + u * u * c.x, y: v * v * a.y + 2 * v * u * b.y + u * u * c.y }; }
  // the anvil's side view, horn to the right, about 46 wide and 30 tall, its middle at 0, 0
  var FACE = [[-20, -15], [12, -15], [12, -6], [-20, -6]], HORN = [[11, -15], [19, -13.5], [27, -9.5], [19, -6.5], [11, -5]], WAIST = [[-13, -7], [9, -7], [5, -1], [5, 5], [9, 9], [-12, 9], [-8, 5], [-8, -1]], BASE = [[-12, 7], [9, 7], [16, 11], [16, 16], [-19, 16], [-19, 11]];
  function anvil(k, c, s, deg) {
    var a = k.rad(deg), cs = Math.cos(a) * s, sn = Math.sin(a) * s, I = '#8d99b3', dk = '#566079';
    function p(q) { return { x: c.x + q[0] * cs - q[1] * sn, y: c.y + q[0] * sn + q[1] * cs }; }
    k.slab(WAIST.map(p), dk, -0.3, 0.1, { g: 60 }); k.slab(BASE.map(p), I, -0.1, -0.1, { g: 60 }); k.slab([[-19, 11], [-12, 7], [9, 7], [16, 11]].map(p), k.mix(I, '#ffffff', 0.2), 0, -0.8);
    k.slab(HORN.map(p), I, 0.35, 0.1, { g: 120 }); k.slab(FACE.map(p), I, -0.1, 0, { g: 80 }); k.slab([[-20, -15], [12, -15], [19, -13.5], [12, -11.6], [-20, -11.6]].map(p), '#d5def0', 0, -0.75, { g: 120 });
    k.line(p([-15.5, -9]), p([-12.5, -9]), 2, '#3a4256');
  }
  function chain(k, a, b, sag) { // links, flat and edge-on in turn
    var l = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(2, Math.min(14, Math.round(l / 6))), i, m = k.at(k.mid(a, b, 0.5), 0, sag || 0), q, z, v;
    for (i = 0; i < n; i++) { q = bez(a, m, b, i / n); z = bez(a, m, b, (i + 1) / n); v = k.dir(q, z); if (i % 2) k.tube(q, z, 2.2, 2.2, '#aeb8cc', { g: 160 }); else { k.tube(k.along(q, v, -0.6), k.along(z, v, 0.6), 5, 5, '#8d99b3', { g: 160 }); k.line(k.along(q, v, 1.2), k.along(z, v, -1.2), 1.4, '#2b2f42'); } }
  }
  function eye(k, e, j) {
    var o = k.C.out;
    if (k.mood === 'ko') { k.line(k.at(e, -1.8, -1.8), k.at(e, 1.8, 1.8), 1.5, o); k.line(k.at(e, -1.8, 1.8), k.at(e, 1.8, -1.8), 1.5, o); }
    else if (k.mood === 'win') { k.line(k.at(e, -2, 0.8), k.at(e, 0, -1.3), 1.6, o); k.line(k.at(e, 0, -1.3), k.at(e, 2, 0.8), 1.6, o); }
    else if (k.mood === 'hurt') { k.line(k.at(e, j ? 2 : -2, -1.7), k.at(e, j ? -1.5 : 1.5, 0), 1.5, o); k.line(k.at(e, j ? 2 : -2, 1.7), k.at(e, j ? -1.5 : 1.5, 0), 1.5, o); }
    else { k.glow(e, 2.4, '#ffffff'); k.glow(k.at(e, 0.7, 0.3), 1.4, o); k.line(k.at(e, -2.8, j ? -2.4 : -3.4), k.at(e, 2.8, j ? -3.4 : -1.8), 2, o); }
  }
  // how far down the mask is, 0 to 1: down for the big hits and the guard, up again for the last key
  function mask(k) {
    var m = k.move, n = m && F.moves[m] ? F.moves[m].length : 0;
    if (k.mood === 'ko' || k.mood === 'hurt' || k.mood === 'win') return 0;
    if (k.pose === 'block') return m ? (k.key === 0 ? smooth(k.u * 1.5) : 1) : 1;
    if (m === 'taunt') return k.pose === 'texFlip' ? smooth(k.u * 1.6) : k.key === 1 || k.key === 3 ? 1 - smooth(k.u * 2) : 0;
    if (m === 'heavy' || m === 'launcher' || m === 'chain' || m === 'special' || m === 'medium') return k.key === 0 ? smooth(k.u * 1.6) : k.key === n - 1 ? 1 - smooth(k.u * 1.4) : 1;
    return 0;
  }
  function draw(k) {
    var C = k.C, P = k.P, T = k.tool, G = k.low + Math.max(0, k.cur.air), down = k.trunk.up.y > -0.45, i, M = mask(k), fr = k.trunk.fr;
    // where the anvil is: resting behind while the arm hangs back, or out along the arm on a taut chain; knocked down,
    // Tex flies back and it stays put in front, too heavy to move
    var h = k.along(P.hF, k.dir(P.eF, P.hF), 3), v = k.dir(P.sh, P.hF), felled = k.move === 'knockdown', ahead = !felled ? (down ? 1 : 0) : k.key === 0 ? smooth(k.u) : k.key < 5 ? 1 : 1 - smooth(k.u), rest = down || felled ? 1 : smooth((v.y - 0.25) / 0.45), lay = { x: (h.x + (v.x < 0.1 || felled ? -42 : 10)) * (1 - ahead) + (P.hip.x + 74) * ahead, y: G - 14 }, fly = k.along(h, v, 26), A = k.mid(fly, lay, rest), spin = (1 - rest) * Math.max(-50, Math.min(50, v.x * 60)), sag = 10 * rest, front = false, gone = false, size = 1;
    if (k.pose === 'cheer' || k.pose === 'cheer2') { A = k.mid(A, k.at(h, 0, -17), k.move === 'victory' && k.key === 0 ? k.u : 1); spin = 0; }
    if (k.pose === 'block' && !down) { A = k.mid(A, k.at(h, 12, 2), k.move && k.key === 0 ? k.u : 1); spin = 0; front = true; }
    if (k.pose === 'texWhirl' && (k.key === 1 && k.move === 'heavy' || k.key === 2)) { // round and round overhead
      var turn = -Math.PI / 2 - k.u * Math.PI * (k.move === 'special' ? 6 : 4), w = 44 + (k.move === 'special' ? 10 * k.u : 0); A = { x: h.x + Math.cos(turn) * w * Math.min(1, k.u * 4 + 0.2), y: h.y - 20 + Math.sin(turn) * 11 }; spin = Math.cos(turn) * 26; front = Math.sin(turn) > 0; sag = 0;
    }
    if (k.move === 'special' && k.key === 3) { A = k.mid(k.at(h, 0, -26), { x: h.x + 34, y: h.y - 190 }, k.u * k.u); spin = k.u * 200; gone = k.u > 0.12; }
    if (k.move === 'special' && k.key > 3) { A = null; if (k.key === 7) A = { x: lay.x, y: G - 14 - 150 * Math.pow(1 - Math.min(1, k.u * 1.8), 2) }; gone = k.key < 7 || k.u < 0.5; }
    if (T && T.kind !== 'giant') {
      front = true; sag = 0;
      if (T.kind === 'swing') { A = bez(A, { x: T.x * 0.45, y: G + 26 }, { x: T.x - 21, y: T.y }, T.u); spin = -34 + 26 * T.u; }
      if (T.kind === 'low') { A = bez(A, { x: T.x * 0.4, y: G + 6 }, { x: T.x - 20, y: Math.min(G - 18, T.y + 20) }, T.u); spin = -14; }
      if (T.kind === 'slam') { A = bez(A, { x: T.x * 0.75, y: P.sh.y - 100 }, { x: T.x - 10, y: T.y - 20 }, T.u); spin = 30 * (1 - T.u) - 10; }
      if (T.kind === 'scoop') { A = bez(A, { x: T.x * 0.8, y: G + 30 }, { x: T.x - 10, y: T.y + 20 }, T.u); spin = -24; }
    }
    function iron() { if (!A) return; var ring = k.along(A, { x: Math.sin(k.rad(spin)), y: -Math.cos(k.rad(spin)) }, 13); if (!gone) chain(k, h, ring, sag); anvil(k, A, size, spin); }
    if (!front) iron(); else if (A && rest < 0.4) front = true;
    // the far arm in a long leather gauntlet, then heavy boots and wide trousers
    k.tube(k.along(P.sh, fr, 7), P.eB, 12, 11, k.S.skin); k.tube(P.eB, P.hB, 10, 13, k.dark(C.trim, 0.7)); k.ball(k.along(P.hB, k.dir(P.eB, P.hB), 3), 5.6, k.dark(C.trim, 0.7));
    [[P.kB, P.fB, P.tB, k.S.leg, k.S.shoe, -6], [P.kF, P.fF, P.tF, C.leg, C.shoe, 5]].forEach(function (l, n) {
      var hp = k.B(l[5], 0), flat = !down && l[1].y > G - 9, d = flat ? { x: 1, y: 0 } : k.dir(l[1], l[2]), f = flat ? { x: l[1].x, y: G - 6 } : l[1], toe = k.along(f, d, 11);
      k.tube(hp, l[0], 16, 14, l[3]); k.tube(l[0], k.mid(l[0], f, 0.6), 13, 13, l[3]); k.tube(k.mid(l[0], f, 0.5), f, 14.5, 13, l[4], { g: 40 });
      k.tube(f, toe, 12, 11, l[4], { g: 40 }); k.ball(k.along(toe, d, 1), 5.8, n ? '#b9c4d8' : '#7d879c', { g: 180 }); if (n) k.tube(k.along(k.mid(l[0], f, 0.5), fr, -7), k.along(k.mid(l[0], f, 0.5), fr, 7), 4, 4, k.dark(l[4], 0.7));
    });
    // a barrel of a body: work shirt, great round shoulders, then the leather apron with its straps and pocket
    k.over(function () { k.tube(k.B(0, 0.08), k.B(-1, 0.7), 31, 43, C.top); });
    k.egg(k.B(-2, 0.92), 24, 9, k.trunk.deg, C.top);
    k.slab([k.B(-3, 0.98), k.B(14, 0.98), k.B(20.5, 0.66), k.B(19, 0.36), k.B(19, -0.42), k.B(-8, -0.42), k.B(-9, 0.42)], C.trim, 0.25, 0, { g: 50 });
    k.line(k.B(-2, 0.95), k.B(-8, 1.14), 3.4, k.dark(C.trim, 0.7)); k.line(k.B(11, 0.95), k.B(8, 1.12), 3.4, k.dark(C.trim, 0.7));
    k.line(k.B(-8.5, 0.24), k.B(18, 0.24), 3, k.dark(C.trim, 0.6)); k.slab([k.B(1, 0.08), k.B(12, 0.08), k.B(12, -0.2), k.B(1, -0.2)], k.dark(C.trim, 0.78), 0.2, 0.1); k.ball(k.B(4, 0.24), 2.6, C.acc, { g: 200 });
    // the head: a square jaw, stubble, and the welding mask on its hinge
    k.over(function () { k.egg(k.H(0, 0.6), 11, 11.4, k.headDeg, C.skin); });
    k.tube(k.H(-1, -4.6), k.H(4.4, -4.6), 11, 9.5, C.skin); k.egg(k.H(-3.6, 3), 9, 9, k.headDeg, C.hair);
    k.egg(k.H(2.8, -5.2), 6.6, 4.2, k.headDeg, k.mix(C.skin, C.out, 0.42));
    if (M < 0.75) {
      eye(k, k.H(1.6, 0.8), 0); eye(k, k.H(6.4, 0.8), 1); var m = k.H(4.6, -5.4);
      if (k.mood === 'hurt' || k.mood === 'ko') { k.glow(m, 2.5, C.out); k.glow(k.at(m, 0, 0.6), 1.2, '#ff7a8a'); }
      else if (k.mood === 'win') { k.shape([k.H(1.4, -4), k.H(7.8, -4), k.H(6, -7), k.H(2.8, -7)], C.out); k.line(k.H(2.4, -4.6), k.H(6.8, -4.6), 1.5, '#ffffff'); }
      else k.line(k.H(2, -5.6), k.H(7, -5.2), 1.8, C.out);
    }
    k.curve([k.H(-9, 3.4), k.H(-2, 8.6), k.H(6, 6.4)], 4, 4, k.dark(C.acc, 0.7));
    var R = (1 - M) * -96, ca = Math.cos(k.rad(R)), sa = Math.sin(k.rad(R)); // the mask turns about its hinge by the ear
    function q(f, u) { var x = f + 2, y = u - 3; return k.H(-2 + x * ca - y * -sa * -1, 3 + y * ca - x * sa); }
    k.over(function () { k.slab([q(-3, 8), q(6, 9.4), q(11.4, 6), q(12, -3), q(9, -10.4), q(3, -11.4), q(-3, -7)], C.acc, 0.3, -0.3, { g: 150 }); });
    k.slab([q(-3, 8), q(1.4, 8.4), q(1, -10), q(-3, -7)], k.dark(C.acc, 0.68), -0.6, 0);
    k.slab([q(2.6, 4.6), q(11.6, 4.2), q(11.8, -1), q(2.6, -1)], C.out, 0, 0); if (M > 0.5) k.neon(q(4.6, 1.8), q(10, 1.7), 2.2, '#8ffaea');
    k.ball(k.H(-2, 3), 3, k.dark(C.acc, 0.6), { g: 160 });
    // the near arm: a huge bare upper arm, a rolled sleeve, and the gauntlet that holds the chain
    if (front) iron();
    var s0 = k.along(P.sh, fr, -10); k.over(function () { k.tube(s0, P.eF, 14, 12, C.skin); k.tube(s0, k.mid(s0, P.eF, 0.42), 16.5, 15.5, C.top); }); k.line(k.along(k.mid(s0, P.eF, 0.56), k.dir(s0, P.eF), 0, 7), k.along(k.mid(s0, P.eF, 0.56), k.dir(s0, P.eF), 0, -7), 2.6, C.topD);
    k.over(function () { k.tube(k.mid(P.eF, P.hF, 0.1), P.hF, 12, 15, C.trim, { g: 60 }); k.ball(h, 6.6, C.trim, { g: 60 }); });
    k.line(k.along(P.hF, k.dir(P.eF, P.hF), -5, 7), k.along(P.hF, k.dir(P.eF, P.hF), -5, -7), 2.4, C.acc);
  }
  function poly(c, pts, x, y, s, flip, col) { c.fillStyle = col; c.beginPath(); pts.forEach(function (q) { c.lineTo(x + q[0] * s * flip, y + q[1] * s); }); c.closePath(); c.fill(); }
  // an anvil in stage pixels, for the giant one: its base stands at y
  function bigAnvil(D, x, y, s, flip) {
    var c = D.cx; c.lineJoin = 'round';
    [WAIST, BASE, HORN, FACE].forEach(function (g) { c.strokeStyle = '#140c1c'; c.lineWidth = 5; c.beginPath(); g.forEach(function (q) { c.lineTo(x + q[0] * s * flip, y + (q[1] - 16) * s); }); c.closePath(); c.stroke(); });
    poly(c, WAIST, x, y - 16 * s, s, flip, '#4a536b'); poly(c, BASE, x, y - 16 * s, s, flip, '#6f7b96'); poly(c, HORN, x, y - 16 * s, s, flip, '#8d99b3'); poly(c, FACE, x, y - 16 * s, s, flip, '#7f8ba6');
    poly(c, [[-20, -15], [12, -15], [19, -13.5], [12, -12], [-20, -12]], x, y - 16 * s, s, flip, '#dfe7f6'); poly(c, [[-19, 11], [-12, 7], [9, 7], [16, 11]], x, y - 16 * s, s, flip, '#a5b0c8');
    poly(c, [[-20, -8], [12, -8], [12, -6], [-20, -6]], x, y - 16 * s, s, flip, '#4a536b'); poly(c, [[-6, -6], [-2, -6], [-3, 7], [-6, 7]], x, y - 16 * s, s, flip, '#ff9a4a'); poly(c, [[-19, 14.5], [16, 14.5], [16, 16], [-19, 16]], x, y - 16 * s, s, flip, '#3d455c');
  }
  F.art = {
    draw: draw,
    shots: {
      sparks: function (D, x, y, dir, col, t) { // a fan of hot sparks, white at the front and orange behind
        var c = D.cx, i, a, r; D.glow(x - dir * 6, y, 26, '#ffb03a', 0.9);
        for (i = 0; i < 15; i++) { a = (i * 0.37) % 1; r = 4 + (i * 7) % 30; var yy = y + (a - 0.5) * (12 + r * 0.9), l = 5 + i % 4 * 2; c.strokeStyle = i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#ffcf4a' : '#ff7a3c'; c.lineWidth = i % 3 ? 2 : 2.6; c.beginPath(); c.moveTo(x - dir * r, yy); c.lineTo(x - dir * (r + l), yy + (a - 0.5) * 5); c.stroke(); }
      }
    },
    fx: {
      // iron on target: a ring of sparks
      clang: function (S, f, foe) {
        var x = foe.x - f.face * 8, y = foe.pts.chest ? foe.pts.chest[1] + 8 : S.GY - 45;
        S.own(300, function (D, g) { var c = D.cx, i, a, r = 10 + g * 34; c.globalAlpha = 1 - g; c.lineWidth = 2.4; for (i = 0; i < 12; i++) { a = i / 12 * 6.283 + 0.2; c.strokeStyle = i % 2 ? '#ffcf4a' : '#ff7a3c'; c.beginPath(); c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a) * (r + 9), y + Math.sin(a) * (r + 9)); c.stroke(); } });
      },
      // the overhead slam: sparks, a ring along the sand and dust
      slam: function (S, f, foe) { F.art.fx.clang(S, f, foe); S.ring(foe.x); S.dust(foe.x, 10); },
      /* The giant anvil (220 ms to the hit): its shadow spreads, it drops on the spot where the opponent stands, sits
         there a while and fades. */
      giant: function (S, f, foe) {
        var x = foe.x, land = 220, all = 900;
        S.own(all, function (D, g) {
          var ms = g * all, c = D.cx, d = Math.min(1, ms / land), after = Math.max(0, (ms - land) / (all - land)), y = S.GY + 6 - 230 * (1 - d * d), sh = 1 - after;
          c.save(); c.globalAlpha = 0.6 * d * (after > 0.6 ? (1 - after) / 0.4 : 1); c.fillStyle = '#140c1c'; c.beginPath(); c.ellipse(x, S.GY + 4, 20 + 48 * d, 4 + 7 * d, 0, 0, 7); c.fill(); c.restore();
          c.save(); c.globalAlpha = after > 0.6 ? Math.max(0, (1 - after) / 0.4) : 1;
          if (after > 0 && after < 0.25 && !D.reduce) c.translate(Math.sin(ms / 9) * 2 * sh, 0);
          if (d < 1 && !D.reduce) for (var i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#ffcf4a' : '#ffffff'; c.fillRect(x - 46 + i * 18, y - 190 + (i % 3) * 14, 3, 90); }
          bigAnvil(D, x, y, 2.7, f.face); c.restore();
        });
      },
      // where it lands: cracks run out over the sand and clods fly
      crater: function (S, f, foe) {
        var x = foe.x; S.ring(x); S.dust(x, 14);
        S.own(800, function (D, g) {
          var c = D.cx, i, a, r = 96 * Math.min(1, g * 6); c.globalAlpha = 1 - g * g; c.lineWidth = 3;
          for (i = 0; i < 11; i++) { a = i / 11 * 6.283; c.strokeStyle = i % 2 ? '#ff7a3c' : '#ffcf4a'; c.beginPath(); c.moveTo(x + Math.cos(a) * 20, S.GY + 4 + Math.sin(a) * 5); c.lineTo(x + Math.cos(a + 0.1) * r * 0.6, S.GY + 4 + Math.sin(a + 0.1) * r * 0.2); c.lineTo(x + Math.cos(a) * r, S.GY + 4 + Math.sin(a) * r * 0.26); c.stroke(); }
          D.glow(x, S.GY, 80, '#ff9a4a', 0.8 * (1 - g));
        }, true);
        S.own(520, function (D, g) { var c = D.cx, i; for (i = 0; i < 10; i++) { var s = i % 2 ? 1 : -1, z = 5 + i % 3 * 2; c.fillStyle = i % 3 ? '#d99a5a' : '#8a5230'; c.globalAlpha = 1 - g; c.fillRect(x + s * (44 + g * (24 + i * 7)) - z / 2, S.GY - 4 - Math.sin(g * 3.14) * (24 + i * 6), z, z); } });
      }
    },
    // the special's backdrop: the mouth of a great forge, with iron girders across it and sparks going up
    backdrop: function (D, t) {
      var c = D.cx, x = D.W / 2, i, g, a, y;
      c.fillStyle = '#2a1020'; c.fillRect(-60, -40, D.W + 120, 192);
      [[150, '#7a1f1c'], [126, '#c23a1e'], [100, '#ff7a2c'], [70, '#ffb63c'], [38, '#ffe9a0']].forEach(function (r, n) { c.fillStyle = r[1]; c.beginPath(); c.ellipse(x, 152, r[0] + Math.sin(t / 160 + n) * 3, r[0] * 0.92 + Math.sin(t / 130 + n * 2) * 3, 0, Math.PI, 0); c.fill(); });
      for (i = 0; i < 15; i++) { a = Math.PI + (i + 0.5) / 15 * Math.PI; c.save(); c.translate(x + Math.cos(a) * 160, 152 + Math.sin(a) * 148); c.rotate(a); c.fillStyle = i % 2 ? '#6a3a38' : '#84504a'; c.fillRect(-11, -15, 24, 30); c.restore(); } // the brick arch
      [[-60, 34, D.W + 60, 10], [-60, 66, 46, 44], [D.W + 60, 66, D.W - 46, 44]].forEach(function (b, n) { // girders with rivets
        g = n ? 9 : 14; c.strokeStyle = '#140c1c'; c.lineWidth = g + 3; c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[2], b[3]); c.stroke(); c.strokeStyle = '#4d5670'; c.lineWidth = g; c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[2], b[3]); c.stroke();
        c.fillStyle = '#aeb8cc'; for (i = 1; i < (n ? 5 : 16); i++) { a = i / (n ? 5 : 16); c.fillRect(b[0] + (b[2] - b[0]) * a - 1.5, b[1] + (b[3] - b[1]) * a - 1.5, 3, 3); }
      });
      if (D.q !== 0) for (i = 0; i < 26; i++) { y = 150 - ((t * (0.05 + i % 5 * 0.012) + i * 37) % 160); c.fillStyle = i % 3 ? '#ffcf4a' : '#ffffff'; c.fillRect(x - 130 + (i * 53) % 260 + Math.sin(y / 14 + i) * 5, y, 2.5, 4); }
      D.glow(x, 130, 150, '#ff8a3a', 0.45);
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).tex = F;
})(this);
