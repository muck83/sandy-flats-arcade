/* Integer Fighters: Nova Crown. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "nova",
    cpu: false,
    boss: true,
    name: "Nova Crown",
    title: "the Champion",
    special: "GOLD STANDARD",
    dance: ["up", "right", "left", "down"],
    len: { th: 15, sh: 15, tor: 24, neck: 3, head: 8, ua: 12, fa: 12, foot: 6 },
    w: { th: 10, sh: 9, ua: 7, fa: 7, tor: 17, glove: 4.4 },
    col: { out: "#140c1c", skin: "#6e3f2a", skinD: "#422317", top: "#b99aff", topD: "#5b3fa8", leg: "#2a1840", legD: "#140c1c", shoe: "#ffd75e", glove: "#fff1c2", hair: "#140c1c", acc: "#ff6a86", trim: "#ffc83a" },
    features: { hair: { style: "bun" }, headwear: { style: "band" }, trail: { style: "cape" }, torso: { style: "sash" }, belt: { style: "gold" } },
    po: {
      st1: { lean: -2, head: 2, aF: [58, 62], aB: [-34, 96], lF: [12, -10], lB: [-16, 2], air: 0, rot: 0, sx: 0 },
      st2: { lean: 1, head: 3, aF: [64, 52], aB: [-36, 98], lF: [16, -20], lB: [-19, -6], air: 0, rot: 0, sx: 0 },
      dash: { lean: 16, head: -6, aF: [50, 40], aB: [-50, 30], lF: [46, -44], lB: [-42, -24], air: 4, rot: 0, sx: 0 },
      hop: { lean: -6, head: 4, aF: [70, 40], aB: [-60, 40], lF: [16, -40], lB: [-6, -40], air: 12, rot: 0, sx: 0 },
      hit: { lean: -24, head: -16, aF: [60, 40], aB: [-70, 40], lF: [28, -20], lB: [-26, 0], air: 2, rot: 0, sx: -7 },
      block: { lean: -4, head: -4, aF: [76, 96], aB: [64, 104], lF: [22, -28], lB: [-24, -10], air: 0, rot: 0, sx: -2 },
      cheer: { lean: -6, head: -4, aF: [142, 8], aB: [-150, -8], lF: [16, -24], lB: [-16, -24], air: 10, rot: 0, sx: 0 },
      cheer2: { lean: -2, head: 4, aF: [122, 40], aB: [-122, -40], lF: [16, -14], lB: [-18, 0], air: 0, rot: 0, sx: 0 },
      hide: { lean: 18, head: 10, aF: [58, 62], aB: [-34, 96], lF: [48, -86], lB: [-18, -64], air: 0, rot: 0, sx: 0 },
      kdFly: { lean: -20, head: -20, aF: [150, 20], aB: [110, 20], lF: [60, -20], lB: [30, -30], air: 26, rot: -48, sx: 0 },
      kdLie: { lean: 0, head: -4, aF: [120, 20], aB: [-120, 0], lF: [14, -10], lB: [-4, 0], air: 0, rot: -88, sx: 0 },
      kdBounce: { lean: 4, head: -14, aF: [110, 20], aB: [-110, 0], lF: [34, -20], lB: [16, -30], air: 7, rot: -78, sx: 0 },
      crouch: { lean: 22, head: -8, aF: [50, 60], aB: [-20, 60], lF: [58, -96], lB: [-20, -80], air: 0, rot: 0, sx: 0 },
      novaAim: { lean: -8, head: 6, aF: [70, 110], aB: [-40, 60], lF: [20, -18], lB: [-24, -4], air: 0, rot: 0, sx: -3 },
      novaPoint: { lean: 12, head: -6, aF: [80, 0], aB: [-60, 40], lF: [32, -28], lB: [-32, -2], air: 0, rot: 0, sx: 6 },
      novaFold: { lean: 4, head: -4, aF: [120, 110], aB: [100, 120], lF: [14, -24], lB: [-14, -14], air: 0, rot: 0, sx: 0 },
      novaGone: { lean: 0, head: 0, aF: [90, 100], aB: [80, 110], lF: [14, -24], lB: [-14, -14], air: 0, rot: 0, sx: 0 },
      novaPalm: { lean: 20, head: -10, aF: [-50, 30], aB: [76, 2], lF: [44, -40], lB: [-38, -2], air: 0, rot: 0, sx: 8 },
      novaGather: { lean: 14, head: -8, aF: [-40, 60], aB: [-60, 40], lF: [40, -60], lB: [-20, -50], air: 0, rot: 0, sx: 0 },
      novaWhirl: { lean: 0, head: 0, aF: [96, 4], aB: [-96, -4], lF: [6, -10], lB: [-6, 0], air: 10, rot: 0, sx: 0 },
      novaWhirl2: { lean: 8, head: -4, aF: [92, 0], aB: [-92, 0], lF: [6, -10], lB: [-6, 0], air: 18, rot: 0, sx: 6 },
      novaBow: { lean: 6, head: 0, aF: [110, 10], aB: [-80, 30], lF: [26, -30], lB: [-26, -10], air: 0, rot: 0, sx: 0 },
      novaStamp: { lean: 28, head: -12, aF: [20, 20], aB: [-10, 20], lF: [62, -100], lB: [-16, -80], air: 0, rot: 0, sx: 0 },
      novaRaise: { lean: 0, head: -6, aF: [110, 20], aB: [80, 30], lF: [50, -90], lB: [-10, -50], air: 34, rot: 0, sx: 0 },
      novaPillar: { lean: -10, head: -4, aF: [144, 4], aB: [-130, -10], lF: [40, -80], lB: [-8, -30], air: 48, rot: 0, sx: 0 },
      novaFall: { lean: 2, head: 0, aF: [120, 20], aB: [-100, 20], lF: [30, -50], lB: [-14, -40], air: 20, rot: 0, sx: 0 },
      novaCall: { lean: -8, head: 4, aF: [100, 130], aB: [-40, 80], lF: [18, -16], lB: [-24, -4], air: 0, rot: 0, sx: -2 },
      novaSend: { lean: 8, head: -2, aF: [92, 0], aB: [-50, 60], lF: [28, -26], lB: [-28, -4], air: 0, rot: 0, sx: 4 },
      novaHuff: { lean: -10, head: 10, aF: [30, 110], aB: [-34, 96], lF: [14, -10], lB: [-18, 0], air: 0, rot: 0, sx: -4 },
      novaCoil: { lean: -8, head: 4, aF: [40, 80], aB: [-40, 60], lF: [70, -100], lB: [-8, -10], air: 0, rot: 0, sx: 0 },
      novaBoot: { lean: -22, head: 14, aF: [30, 60], aB: [-60, 40], lF: [92, -2], lB: [-10, 0], air: 0, rot: 0, sx: 8 },
      novaReach: { lean: -8, head: -8, aF: [140, 4], aB: [-60, 30], lF: [40, -80], lB: [-10, -50], air: 34, rot: 0, sx: 0 },
      novaDrop: { lean: 20, head: -10, aF: [60, 0], aB: [-80, 20], lF: [44, -70], lB: [-20, -40], air: 30, rot: 0, sx: 4 },
      novaSalute: { lean: -4, head: -4, aF: [136, 6], aB: [-34, 96], lF: [12, -10], lB: [-16, 2], air: 0, rot: 0, sx: 0 },
      novaPodium: { lean: -2, head: -4, aF: [140, 4], aB: [-40, 60], lF: [14, -10], lB: [-16, 2], air: 32, rot: 0, sx: 0 },
      novaJudge: { lean: 6, head: 4, aF: [80, 2], aB: [-40, 60], lF: [20, -18], lB: [-22, -2], air: 32, rot: 0, sx: 2 },
      novaSoar: { lean: -10, head: -4, aF: [136, 10], aB: [-120, 0], lF: [60, -90], lB: [0, -70], air: 50, rot: 0, sx: 0 },
      novaKick: { lean: -30, head: 20, aF: [60, 20], aB: [-90, 20], lF: [74, -2], lB: [30, -100], air: 26, rot: 0, sx: 6 },
      novaLand: { lean: 18, head: -8, aF: [70, 20], aB: [-90, 10], lF: [52, -86], lB: [-30, -56], air: 0, rot: 0, sx: 0 },
      novaTrip: { lean: 30, head: 14, aF: [100, 20], aB: [-120, 10], lF: [10, -10], lB: [-46, -30], air: 0, rot: 0, sx: 8 },
      novaBlind: { lean: -10, head: -6, aF: [84, 30], aB: [-70, 20], lF: [24, -20], lB: [-20, -4], air: 0, rot: 0, sx: 0 },
      novaPush: { lean: -4, head: -8, aF: [136, 30], aB: [-34, 96], lF: [14, -12], lB: [-18, 0], air: 0, rot: 0, sx: 0 },
      novaBeck: { lean: -8, head: 8, aF: [84, 100], aB: [-34, 96], lF: [14, -10], lB: [-20, 0], air: 0, rot: 0, sx: 0 },
      novaBeck2: { lean: -8, head: 8, aF: [84, 20], aB: [-34, 96], lF: [14, -10], lB: [-20, 0], air: 0, rot: 0, sx: 0 }
    },
    moves: {
      light: [ // Bob's idea in gold: a clock hand slides out of the gauntlet
        { p: "novaAim", t: 180, e: "io" },
        { p: "novaPoint", t: 70, tool: "hand", hit: "hF", fx: "tick" },
        { p: "novaPoint", t: 90 },
        { p: "st1", t: 60, e: "io" }
      ],
      medium: [ // Juno's idea in gold: blinks out, comes back up close and zaps
        { p: "novaFold", t: 110, e: "io", fx: "blink" },
        { p: "novaGone", t: 140, e: "io", dx: 38, fx: "blink" },
        { p: "novaPalm", t: 60, tool: "zap", hit: "hB", fx: "zapped" },
        { p: "novaPalm", t: 100 },
        { p: "st1", t: 90, e: "io" }
      ],
      heavy: [ // Dusty's idea in gold: spins the cape up into a whirlwind and drives it in
        { p: "novaGather", t: 120, e: "io" },
        { p: "novaWhirl", t: 150, e: "io", dx: 12 },
        { p: "novaWhirl2", t: 90, e: "in", dx: 14, tool: "whirl", hit: "hF", push: 12, fx: "sweep" },
        { p: "novaWhirl2", t: 120 },
        { p: "novaBow", t: 60, e: "in" },
        { p: "st1", t: 60, e: "io" }
      ],
      launcher: [ // Cass's idea in gold: stamps, leaps, and a pillar of gold rock bursts up under the opponent
        { p: "novaStamp", t: 180, e: "io" },
        { p: "novaRaise", t: 130, e: "out", fx: "pillar" },
        { p: "novaPillar", t: 60, tool: "pillar", hit: "hF", knock: true },
        { p: "novaPillar", t: 100 },
        { p: "novaFall", t: 100, e: "in" },
        { p: "crouch", t: 70 },
        { p: "st1", t: 60, e: "io" }
      ],
      blocked: [ // Otto's idea in gold: a mirage double runs in, meets the guard and breaks into glitter
        { p: "novaCall", t: 170, e: "io", fx: "part" },
        { p: "novaSend", t: 130, shot: "double", hit: "hF", fx: "glitter" },
        { p: "novaHuff", t: 110 },
        { p: "st1", t: 90, e: "io" }
      ],
      chain: [ // clock hand (Bob), mirage double (Otto), a gold boot, then the falling anvil (Tex)
        { p: "novaAim", t: 130, e: "io" },
        { p: "novaPoint", t: 60, tool: "hand", hit: "hF", push: 2 },
        { p: "novaCall", t: 100, e: "io", fx: "part" },
        { p: "novaSend", t: 120, shot: "double", hit: "hF", push: 2, fx: "glitter" },
        { p: "novaCoil", t: 90, e: "io", dx: 14 },
        { p: "novaBoot", t: 60, dx: 12, tool: "boot", hit: "tF", push: 4, fx: "anvil" },
        { p: "novaReach", t: 150, e: "out" },
        { p: "novaDrop", t: 80, e: "in", tool: "anvil", hit: "hF", knock: true, fx: "clang" },
        { p: "novaDrop", t: 80 },
        { p: "crouch", t: 110, e: "in" },
        { p: "st1", t: 120, e: "io" }
      ],
      special: [ // a podium lifts Nova into the golden rays; the crown grows giant, its light holds the opponent, then crown and kick come down together
        { p: "novaSalute", t: 190, e: "io", fx: "podium" },
        { p: "novaPodium", t: 270, e: "io" },
        { p: "novaJudge", t: 110, tool: "ray", hit: "hF", push: 1 },
        { p: "novaSoar", t: 170, e: "out", dx: 22 },
        { p: "novaKick", t: 110, e: "in", dx: 26, tool: "kick", hit: "tF", knock: true, push: 16, fx: "crowned" },
        { p: "novaKick", t: 110 },
        { p: "novaLand", t: 140, e: "in" },
        { p: "st1", t: 200, e: "io" }
      ],
      stumble: [ // treads on the cape, the crown drops over the eyes, and is pushed back up
        { p: "novaTrip", t: 260, e: "io" },
        { p: "novaBlind", t: 220, e: "io" },
        { p: "novaBlind", t: 260 },
        { p: "novaPush", t: 260, e: "io" },
        { p: "st1", t: 200, e: "io" }
      ],
      hit: [ // the crown flies up a moment after the head snaps back
        { p: "hit", t: 70 },
        { p: "novaHuff", t: 170, e: "io" },
        { p: "st1", t: 130, e: "io" }
      ],
      knockdown: [ // falls back on the spread cape, and the crown rolls off
        { p: "kdFly", t: 200, dx: -26, e: "out" },
        { p: "kdLie", t: 170, dx: -12, e: "in", fx: "dust" },
        { p: "kdBounce", t: 100, dx: -5 },
        { p: "kdLie", t: 190 },
        { p: "crouch", t: 220, e: "io" },
        { p: "st1", t: 140, e: "io" }
      ],
      block: [ // draws the cape across like a curtain
        { p: "block", t: 110 },
        { p: "block", t: 550 },
        { p: "st1", t: 160, e: "io" }
      ],
      taunt: [ // one gauntlet, come and get it
        { p: "novaBeck", t: 160, e: "io" },
        { p: "novaBeck2", t: 130 },
        { p: "novaBeck", t: 120 },
        { p: "novaBeck2", t: 120 },
        { p: "st1", t: 160, e: "io" }
      ],
      victory: [ // both gauntlets up, the crown shining high above
        { p: "cheer", t: 300, e: "out" },
        { p: "cheer2", t: 300, e: "in" }
      ]
    },
    // the gold does the reaching, so Nova stands back (units from the opponent)
    stand: { light: 78, medium: 82, heavy: 72, launcher: 62, blocked: 80, chain: 74, special: 84 },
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
    effects: {
      special: ["dust", "ring"]
    },
    lines: {
      intro: ["The Champion takes the stage!", "Nova Crown, the one to beat."],
      medium: ["A champion jab.", "Nova makes it look easy."],
      heavy: ["A title-winning kick!", "Nova flips for the crowd."],
      launcher: ["Nova lifts the trophy!", "Up to the top step!"],
      chain: ["Four in a row, champion style!", "Nova runs the whole chain."],
      special: ["The gold standard!", "That is how a champion finishes!"],
      stumble: ["Even champions slip.", "Nova fixes the cape.", "Back to the top."],
      blocked: ["The guard holds the champion.", "Not this time, Nova."],
      victory: ["Still the Champion!", "The crown stays on!"],
      taunt: ["Want the title?", "Ready for the final?", "Earn it!"]
    }
  };
  /* ---------- the drawing: a tall champion in gold and cream, a great cape with a lit lining, a crown that floats ---------- */
  /* The cape and the crown in each pose. s: how far the hem streams back (px), l: how far it lifts, w: how wide it spreads;
     x, y: where the crown is from its place above the head, r: its tilt (degrees), z: its size; wrap: the cape is drawn
     across the front; wind: 0..1 the whirlwind; gone: only a gold flicker is left. */
  var LOOK = {
    st1: { s: 7, l: 2, w: 1.1, x: 0, y: 0, r: 0, z: 1 },
    st2: { s: 11, l: 4, w: 1.14, x: 0, y: -1.5, r: 0, z: 1 },
    dash: { s: 34, l: 20, w: 0.85, x: -6, y: 1, r: -12, z: 1 },
    hop: { s: -4, l: 12, w: 1.15, x: 0, y: -5, r: 0, z: 1 },
    hit: { s: 4, l: 10, w: 1.05, x: -2, y: -11, r: -30, z: 1 },
    block: { s: 0, l: 0, w: 0.9, x: 0, y: 0, r: 0, z: 1, wrap: 1 },
    cheer: { s: 6, l: 14, w: 1.25, x: 0, y: -10, r: 0, z: 1.3 },
    cheer2: { s: 0, l: 0, w: 1.2, x: 0, y: -6, r: 0, z: 1.3 },
    kdFly: { s: 6, l: 20, w: 1, x: -10, y: -14, r: -50, z: 1 },
    kdLie: { s: 0, l: 0, w: 1, x: -8, y: 0, r: -64, z: 1 },
    kdBounce: { s: 4, l: 6, w: 1, x: -8, y: -8, r: -50, z: 1 },
    crouch: { s: 0, l: 0, w: 1.2, x: 0, y: -2, r: 0, z: 1 },
    novaAim: { s: -4, l: 0, w: 1, x: 0, y: 0, r: 0, z: 1 },
    novaPoint: { s: 16, l: 6, w: 1, x: -2, y: 0, r: -6, z: 1 },
    novaFold: { s: -6, l: 4, w: 0.8, x: 0, y: 2, r: 0, z: 1 },
    novaGone: { s: 0, l: 0, w: 0.8, x: 0, y: 0, r: 0, z: 1, gone: 1 },
    novaPalm: { s: 26, l: 14, w: 1, x: -4, y: 0, r: -10, z: 1 },
    novaGather: { s: -14, l: 6, w: 1, x: 0, y: 0, r: 0, z: 1 },
    novaWhirl: { s: 0, l: 26, w: 1.2, x: 0, y: -4, r: 0, z: 1.1, wind: 1 },
    novaWhirl2: { s: 0, l: 26, w: 1.2, x: 0, y: -5, r: 8, z: 1.15, wind: 1 },
    novaBow: { s: 8, l: 8, w: 1.2, x: 0, y: -2, r: 0, z: 1 },
    novaStamp: { s: 0, l: 0, w: 1.2, x: 0, y: -4, r: 0, z: 1 },
    novaRaise: { s: -2, l: -6, w: 0.9, x: 0, y: 1, r: 0, z: 1 },
    novaPillar: { s: 6, l: 8, w: 1.2, x: 0, y: 0, r: 0, z: 1 },
    novaFall: { s: 6, l: 24, w: 1.3, x: 0, y: -4, r: 0, z: 1 },
    novaSend: { s: 10, l: 4, w: 1, x: 0, y: 0, r: 0, z: 1 },
    novaHuff: { s: -6, l: 0, w: 1, x: 0, y: 1, r: 10, z: 1 },
    novaBoot: { s: 14, l: 10, w: 1.1, x: -2, y: -2, r: -8, z: 1 },
    novaReach: { s: 2, l: -4, w: 1, x: -8, y: 1, r: 0, z: 1 },
    novaDrop: { s: 14, l: 22, w: 1.2, x: 0, y: -5, r: 0, z: 1 },
    novaSalute: { s: 0, l: 0, w: 1.1, x: -8, y: -4, r: 0, z: 1.15 },
    novaPodium: { s: 4, l: 4, w: 1.25, x: 0, y: 0, r: 0, z: 1 },
    novaJudge: { s: 10, l: 6, w: 1.25, x: 0, y: 0, r: 0, z: 1 },
    novaSoar: { s: 10, l: 4, w: 1.2, x: 0, y: 0, r: 0, z: 1 },
    novaKick: { s: 26, l: 40, w: 1.1, x: 0, y: 0, r: 0, z: 1 },
    novaLand: { s: 8, l: 14, w: 1.3, x: 0, y: 0, r: 0, z: 1 },
    novaTrip: { s: -8, l: 0, w: 1.1, x: 6, y: -6, r: 24, z: 1 },
    novaBlind: { s: 0, l: 0, w: 1, x: 2, y: 13, r: 8, z: 1.25 },
    novaPush: { s: 0, l: 0, w: 1, x: 1, y: -3, r: 0, z: 1 }
  };
  var ORDER = ['s', 'l', 'w', 'x', 'y', 'r', 'z'];
  function lerp(a, b, t) { return a + (b - a) * t; }
  function eased(e, t) { return e === 'lin' ? t : e === 'in' ? t * t * t : e === 'io' ? (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2) : 1 - Math.pow(1 - t, 3); }
  // the look now: moving from what it was when this key began to the look of the pose the key is heading for
  function lookNow(k) {
    var key = k.move && F.moves[k.move] && F.moves[k.move][k.key], name = key ? key.p : k.mood === 'ko' ? 'kdLie' : k.pose || 'st1', id = k.move + '/' + k.key + '/' + k.pose, o = {};
    if (k.lookId !== id) { k.lookId = id; k.lookFrom = k.lookWas || null; }
    var to = LOOK[name] || LOOK.st1, from = k.lookFrom || to, u = key ? eased(key.e || 'out', k.u) : name === 'dash' || name === 'hop' ? eased('io', k.u) : 1;
    ORDER.forEach(function (n) { o[n] = lerp(from[n], to[n], u); });
    o.wrap = to.wrap; o.gone = to.gone; o.wind = to.wind ? Math.max(u, from.wind || 0) : (from.wind || 0) * (1 - u); o.name = name; o.up = key ? k.u : 1; k.lookWas = o;
    return o;
  }
  function gold(k) { return F.col.trim; }
  // a turning crown in the drawing kit: the far points, the band, the near points; at: its middle, r: its tilt
  function crown(k, at, r, z) {
    var G = gold(k), a = k.rad(r), cs = Math.cos(a), sn = Math.sin(a), i, th, turn = k.t / 700 + 0.5, near = [], W = 11 * z;
    function q(x, y) { return { x: at.x + x * cs - y * sn, y: at.y + x * sn + y * cs }; }
    function point(th) {
      var x = Math.cos(th) * W, d = Math.sin(th), y = d * 2.6 * z, w = 4.2 * z * (0.45 + 0.55 * Math.abs(d)), far = d < 0;
      k.slab([q(x - w, y), q(x - w * 0.2 + x * 0.12, y - 12 * z), q(x + w * 0.2 + x * 0.12, y - 12 * z), q(x + w, y)], far ? k.dark(G, 0.62) : G, Math.cos(th) * 0.8, -0.2, { g: 180 });
      if (k.q || !far) k.ball(q(x * 1.12, y - 12.5 * z), 2.1 * z, far ? k.dark(k.C.acc, 0.7) : k.C.acc, { g: 200 });
    }
    for (i = 0; i < 5; i++) { th = turn + i * 1.2566; if (Math.sin(th) < 0) point(th); else near.push(th); }
    near.forEach(point);
    k.tube(q(-W, 0.5 * z), q(W, 0.5 * z), 6.4 * z, 6.4 * z, G, { g: 200, ends: 0 }); k.egg(q(0, 3 * z), W, 2.6 * z, r, G, { g: 200 });
    if (k.q) near.forEach(function (n) { k.ball(q(Math.cos(n) * W * 0.96, 1.5 * z + Math.sin(n) * 1.5), 1.5 * z, '#fff6d8', { g: 200 }); });
  }
  /* The cape: a fan of folds from the shoulders to the sand, violet outside. The far half of it is seen from the inside:
     its lining is lit. Standing it hangs down; lying down it spreads under the body. */
  function hem(k, c, f, flat) {
    var P = k.P, sh = k.B(-3, 0.98), D = k.trunk, floor = k.low + Math.max(0, k.cur.air) - 0.5, len = k.L.tor + k.L.th + k.L.sh - 1, sw = Math.sin(k.t / 420 + f * 3.4) * 2.6;
    var x = -f * 48 * c.w - c.s * (0.5 + Math.abs(f) * 0.6) + sw, y = len - c.l * (0.4 + Math.abs(f)) - Math.abs(f) * 5 + Math.cos(k.t / 420 + f * 5) * 1.2, w = { x: P.hip.x * 0.6 + sh.x * 0.4 + x, y: sh.y + y };
    if (flat > 0) { var g = { x: sh.x - D.up.x * y * 0.86 + D.fr.x * x * 0.5, y: sh.y - D.up.y * y * 0.86 + D.fr.y * x * 0.5 }; w = k.mid(w, g, flat); }
    w.y = Math.min(w.y, floor); return w;
  }
  function cape(k, c, flat) {
    var C = k.C, n = k.q ? 5 : 3, i, a, b, top = k.B(-3, 1), t2 = k.B(-13, 0.97), lit = k.mix(C.acc, '#ffd9a0', 0.42), G = gold(k);
    // the lining, seen past the legs
    for (i = 0; i < 3; i++) { a = hem(k, c, -0.52 + i * 0.3, flat); b = hem(k, c, -0.52 + (i + 1) * 0.3, flat); k.slab([k.B(7 - i * 3, 0.9), a, b, k.B(4 - i * 3, 0.9)], i % 2 ? k.mix(lit, C.acc, 0.35) : lit, i % 2 ? 0.3 : -0.1, -0.35, { g: 60 }); }
    k.line(hem(k, c, -0.52, flat), hem(k, c, 0.2, flat), 2.4, G);
    // the outside, fold by fold
    for (i = 0; i < n; i++) {
      a = hem(k, c, 0.1 + 0.9 * i / n, flat); b = hem(k, c, 0.1 + 0.9 * (i + 1) / n, flat);
      k.slab([k.mid(top, t2, i / n), a, b, k.mid(top, t2, (i + 1) / n)], i % 2 ? k.dark(C.top, 0.72) : C.top, i % 2 ? -0.7 : 0.1 - i * 0.12, -0.12, { g: 50 });
      if (k.q) k.line(a, b, 2.8, G);
    }
  }
  function leg(k, h, kn, an, toe, near) {
    var C = k.C, G = near ? gold(k) : k.dark(gold(k), 0.66), v = k.dir(kn, an), t = k.dir(an, toe), top = k.along(kn, v, 9);
    k.tube(h, kn, 14, 11, near ? C.leg : k.dark(C.leg, 0.75));
    k.tube(k.along(an, t, -1), k.along(an, t, 9), 8, 5, G, { g: 200 }); k.ball(k.along(an, t, -2), 4.4, G, { g: 200 });
    k.tube(top, an, 12.5, 8.5, G, { g: 200, ends: 0 });
    k.slab([k.along(top, v, 4, -6), k.along(top, v, -6, -8.4), k.along(top, v, -3, 0), k.along(top, v, -6, 8.4), k.along(top, v, 4, 6)], k.mix(G, '#ffffff', 0.12), 0.1, -0.5, { g: 200 }); // the flared cuff
  }
  function arm(k, sh, e, h, near) {
    var C = k.C, G = near ? gold(k) : k.dark(gold(k), 0.66), v = k.dir(e, h), top = k.along(e, v, 1);
    k.tube(sh, e, 9, 8, near ? C.skin : C.skinD);
    k.tube(top, h, 10.5, 8, G, { g: 200, ends: 0 }); k.slab([k.along(top, v, 4, -5.4), k.along(top, v, -5, -8), k.along(top, v, -3, 0), k.along(top, v, -5, 8), k.along(top, v, 4, 5.4)], k.mix(G, '#ffffff', 0.12), 0, -0.5, { g: 200 });
    k.ball(k.along(h, v, 1), 5.6, G, { g: 200 }); k.line(k.along(h, v, 3, -3), k.along(h, v, 3, 3), 1.2, k.dark(G, 0.5));
    // a pointed shoulder plate in two layers
    var U = k.trunk.up, q = function (f, u) { return { x: sh.x + k.trunk.fr.x * f + U.x * u, y: sh.y + k.trunk.fr.y * f + U.y * u }; }, m = near ? 1 : -0.8;
    k.slab([q(-10 * m, -8), q(-14 * m, 4), q(-3 * m, 5), q(9 * m, 0), q(8 * m, -9)], k.dark(G, 0.72), -0.2, 0.1, { g: 140 });
    k.slab([q(-9 * m, -2), q(-17 * m, 10), q(-2 * m, 9), q(9 * m, 3), q(8 * m, -4)], G, -0.1, -0.6, { g: 200 });
  }
  // Bob's telescopic clock hand, in gold
  function clockHand(k, from, to) {
    var v = k.dir(from, to), l = Math.hypot(to.x - from.x, to.y - from.y), G = gold(k), i;
    for (i = 0; i < 3; i++) k.tube(k.along(from, v, l * i / 3), k.along(from, v, l * (i + 1) / 3 - 1), 7.4 - i * 1.5, 7.4 - i * 1.5, i % 2 ? '#fff1c2' : G, { g: 200 });
    k.slab([k.along(to, v, 5), k.along(to, v, -9, 9), k.along(to, v, -5), k.along(to, v, -9, -9)], G, 0, -0.3, { g: 200 });
    k.ball(from, 8, G, { g: 160 }); k.ball(from, 6, '#fffaf0'); k.line(from, k.at(from, 0, -4), 1.6, k.C.out); k.line(from, k.at(from, 3, 0), 1.6, k.C.out);
  }
  function zigzag(k, a, b, n, amp, w, col, ph) {
    var v = k.dir(a, b), l = Math.hypot(b.x - a.x, b.y - a.y), p = a, q, i;
    for (i = 1; i <= n; i++) { q = i === n ? b : k.along(a, v, l * i / n, (((i + ph) % 2) * 2 - 1) * amp); k.neon(p, q, w, col); p = q; }
  }
  function draw(k) {
    var C = k.C, P = k.P, G = gold(k), c = lookNow(k), T = k.tool, i, n, u, ang = Math.abs(Math.sin((P.ang || 0) * Math.PI / 180)), flat = Math.max(0, Math.min(1, (ang - 0.3) / 0.6)), ph = Math.floor(k.t / 60) % 2;
    if (ang > 0.02) { var up = ang * Math.max(0, 5 - k.cur.air * 0.15); for (n in P) if (P[n] && P[n].x != null && n !== 'hv') P[n].y -= up; }
    if (c.gone) { // blinked out: a gold flicker the shape of Nova, thinning away and coming back
      u = Math.max(0.3, Math.abs(c.up * 2 - 1));
      zigzag(k, P.head, P.hip, 5, 11 * u + 2, 2 + 2.6 * u, i % 2 ? '#fff6d8' : G, ph); zigzag(k, P.hip, P.fF, 5, 7 * u + 1, 2 + 2.2 * u, G, ph); zigzag(k, P.hip, P.fB, 5, 7 * u + 1, 2 + 2.2 * u, '#fff6d8', 1 - ph);
      crown(k, k.H(0, 23), 0, 1); return;
    }
    var whirl = c.wind > 0.35, sF = k.B(-3, 0.88), sB = k.B(6, 0.9), big = k.move === 'special' && k.key >= 1 && k.key <= 6;
    if (!whirl && !c.wrap) cape(k, c, flat);
    // the tall collar stands up behind the head
    k.slab([k.B(4, 0.98), k.H(3, 3), k.H(-9, 7), k.H(-15, 3), k.B(-13, 0.92)], k.mix(C.acc, '#ffd9a0', 0.42), 0.1, -0.3, { g: 60 }); k.line(k.H(-9, 7), k.H(-15, 3), 2.2, G); k.line(k.H(-9, 7), k.H(3, 3), 2.2, G);
    arm(k, sB, k.at(P.eB, 3, 0), T && T.kind === 'zap' ? k.mid(P.hB, k.at(T, -9, 0), T.u) : P.hB, false);
    if (whirl) whirlwind(k, c.wind, ph);
    else { leg(k, k.at(P.hip, 3, 0), P.kB, P.fB, P.tB, false); leg(k, k.at(P.hip, -2, 0), P.kF, T && (T.kind === 'boot' || T.kind === 'kick') ? k.mid(P.fF, k.at(T, -6, 2), T.u) : P.fF, P.tF, true); }
    // cream tunic, gold breastplate, the belt
    k.over(function () {
      k.tube(k.B(0, -0.06), k.B(0, 0.42), 21, 19, k.mix(C.leg, '#7a4fb0', 0.35)); k.tube(k.B(0, 0.5), k.B(0, 0.86), 22, 26, k.mix(C.leg, '#7a4fb0', 0.35));
    });
    // the breastplate: one angled sheet of gold with a ridge down the front, and a cream sash
    k.slab([k.B(-12, 1), k.B(5, 1.02), k.B(5, 0.24), k.B(-9, 0.42)], G, -0.35, -0.2, { g: 120 }); k.slab([k.B(5, 1.02), k.B(12, 0.98), k.B(14, 0.74), k.B(5, 0.24)], k.mix(G, '#ffffff', 0.25), 0.45, -0.4, { g: 120 });
    k.line(k.B(-9, 0.98), k.B(9, 0.42), 5, C.glove); k.line(k.B(-9, 0.98), k.B(9, 0.42), 1.4, C.top);
    k.tube(k.B(-11, 0.06), k.B(11, 0.06), 6.5, 6.5, C.glove, { g: 60 });
    k.slab([k.B(-2, 0.2), k.B(3, 0.3), k.B(12, 0.24), k.B(14, 0.06), k.B(11, -0.16), k.B(4, -0.22), k.B(-2, -0.1)], G, 0.2, -0.3, { g: 200 });
    var o = k.B(6, 0.04), star = [], j; for (j = 0; j < 10; j++) { var sa = j * 0.6283 - 1.571 + k.rad(P.ang || 0), sr = j % 2 ? 2.4 : 5.6; star.push(k.at(o, Math.cos(sa) * sr, Math.sin(sa) * sr)); } k.shape(star, C.leg);
    // head: cropped hair swept back, an ear stud, the face
    k.tube(k.B(0, 1), k.H(-1, -4), 9, 9, C.skinD);
    k.ball(k.H(-1.6, 1.4), k.L.head + 1.4, '#24123a'); k.tube(k.H(-3, 6), k.H(-10, 3), 9, 4, '#24123a');
    k.over(function () { k.ball(k.H(0.6, -0.4), k.L.head - 0.4, C.skin); k.tube(k.H(1, -4), k.H(4, -5), 9, 8, C.skin); });
    k.tube(k.H(-4, 6.4), k.H(5.4, 6), 6, 4, '#24123a'); k.line(k.H(-3.5, 4.2), k.H(7.6, 4.2), 2.4, G); k.ball(k.H(-4, -2.4), 2, G, { g: 200 });
    k.face({ rim: '#e0a884', scale: 1.15 });
    if (!big) crown(k, k.at(k.H(0, flat > 0.4 ? 15 : 0), c.x, (flat > 0.4 ? 0 : -k.L.head * 1.5 - 8) + c.y + (flat > 0.4 ? 0 : Math.sin(k.t / 500) * 1.2)), c.r + (flat > 0.4 ? 0 : P.ang * 0.4), c.z);
    // the near arm and what it does
    var hF = P.hF;
    k.over(function () { arm(k, sF, k.at(P.eF, -2, 0), hF, true); });
    if (T && T.kind === 'hand') clockHand(k, hF, k.mid(k.at(hF, 6, 0), T, T.u));
    if (T && T.kind === 'zap' && T.u > 0.3) { var z0 = k.at(T, -12, 0); [[-13, -12], [-14, 12], [6, -18], [8, 16]].forEach(function (e, j) { zigzag(k, z0, k.at(T, e[0] + 8, e[1]), 3, 3.5, j % 2 ? 1.6 : 2.6, j % 2 ? '#fff6d8' : G, (ph + j) % 2); }); k.glow(z0, 5 * T.u, '#fff6d8'); }
    if (c.wrap) { // the cape drawn across like a curtain, with one gauntlet holding its edge
      var lo = k.low - 3;
      k.over(function () {
        [[-13, -20], [-5, -9], [2, 1], [8, 10]].forEach(function (x, j, all) { var nx = all[j + 1] || [13, 18]; k.slab([k.at(P.sh, x[0], 3 - j * 2), k.at(P.hip, x[1], lo - 3), k.at(P.hip, nx[1], lo - 2 + j % 2 * 2), k.at(P.sh, nx[0] + (j === 3 ? 6 : 0), 1 - j * 2)], j % 2 ? k.dark(C.top, 0.72) : C.top, j % 2 ? -0.6 : 0.3, -0.1, { g: 50 }); });
      });
      k.line(k.at(P.hip, -20, lo - 3), k.at(P.hip, 18, lo - 2), 3, G); k.line(k.at(P.sh, 19, -5), k.at(P.hip, 18, lo - 2), 3, G); k.ball(k.at(P.sh, 18, 6), 6, G, { g: 200 });
    }
  }
  // Dusty's whirl, in gold: rings of wind from the sand to the waist, turning
  function whirlwind(k, w, ph) {
    var C = k.C, G = gold(k), y0 = k.low + k.cur.air - 2, y1 = k.P.hip.y - 10, i, n = k.q ? 9 : 5, f, x, y, rx, col = [G, '#f4cf6a', '#fff1c2', '#f4cf6a'], turn = k.t / 90;
    for (i = 0; i < n; i++) {
      f = i / (n - 1); y = lerp(y0, y1, f); rx = (7 + 24 * Math.pow(f, 0.8)) * w; x = k.P.hip.x + Math.sin(turn + i * 0.9) * 4 * (1 - f * 0.6);
      k.egg({ x: x, y: y }, rx, 7.4, Math.sin(turn + i) * 6, i > n - 3 ? (i % 2 ? C.top : k.dark(C.top, 0.75)) : col[i % 4], { g: 160 });
      k.line({ x: x + Math.cos(turn * 1.7 + i) * rx * 0.7 - 5, y: y - 1 }, { x: x + Math.cos(turn * 1.7 + i) * rx * 0.7 + 5, y: y - 1 }, 1.6, '#ffffff');
    }
  }

  /* ---------- gold in the air ---------- */
  var G0 = F.col.trim, G1 = '#fff1c2', G2 = '#a8641c', twin = null, twinFace = 1;
  // a crown of any size painted straight on the stage; half: 'far' or 'near' for the side to draw, or both when left out
  function bigCrown(D, x, y, z, turn, gem, half) {
    var c = D.cx, W = 11 * z, i, th, far = [], near = [];
    function point(th) {
      var X = x + Math.cos(th) * W, d = Math.sin(th), Y = y + d * 2.8 * z, w = 4.4 * z * (0.4 + 0.6 * Math.abs(d)), o = Math.cos(th) * 1.4 * z;
      c.fillStyle = '#5a2a10'; c.beginPath(); c.moveTo(X - w - 1.5, Y); c.lineTo(X + o, Y - 14 * z - 2); c.lineTo(X + w + 1.5, Y); c.fill();
      c.fillStyle = d < 0 ? G2 : G0; c.beginPath(); c.moveTo(X - w, Y); c.lineTo(X + o, Y - 14 * z); c.lineTo(X + w, Y); c.fill();
      if (d >= 0) { c.fillStyle = G1; c.beginPath(); c.moveTo(X - w, Y); c.lineTo(X + o, Y - 14 * z); c.lineTo(X - w * 0.2, Y); c.fill(); }
      c.fillStyle = gem; c.beginPath(); c.arc(X + o, Y - 14 * z, 2 * z, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(X + o - z * 0.8, Y - 14.8 * z, z * 0.8, z * 0.8);
    }
    for (i = 0; i < 5; i++) { th = turn + i * 1.2566; (Math.sin(th) < 0 ? far : near).push(th); }
    if (half !== 'near') { c.strokeStyle = G2; c.lineWidth = 4 * z; c.beginPath(); c.ellipse(x, y, W, 2.8 * z, 0, Math.PI, Math.PI * 2); c.stroke(); far.forEach(point); }
    if (half === 'far') return;
    near.forEach(point);
    [[5.4 * z, '#5a2a10', 0], [4.4 * z, G0, 0], [1.2 * z, G1, -1.2 * z]].forEach(function (r) { c.strokeStyle = r[1]; c.lineWidth = r[0]; c.beginPath(); c.ellipse(x, y + r[2], W, 2.8 * z, 0, 0, Math.PI); c.stroke(); });
    near.forEach(function (n) { c.fillStyle = gem; c.beginPath(); c.arc(x + Math.cos(n) * W, y + Math.sin(n) * 2.8 * z, 1.4 * z, 0, 7); c.fill(); });
  }
  function glitter(S, x, y, n) {
    for (var i = 0; i < n; i++) { var a = S.rnd(0, 6.28), v = S.rnd(0.03, 0.15); S.add({ k: 'sq', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.04, g: 0.0003, life: S.rnd(260, 520), max: 520, col: S.pick([G0, G1, '#ffffff']), sz: S.pick([1, 2, 3]) }); }
  }
  // a golden anvil, x, y: the middle of its foot; s: its size
  function anvil(D, x, y, s, d) {
    var c = D.cx; c.save(); c.translate(x, y); c.scale(s * d, s);
    [[1.6, '#5a2a10'], [0, G0]].forEach(function (r) {
      var o = r[0]; c.fillStyle = r[1]; c.beginPath(); c.moveTo(-14 - o, o); c.lineTo(-12 - o, -7 - o); c.lineTo(-6 - o, -10); c.lineTo(-6 - o, -16); c.lineTo(-17 - o, -18); c.lineTo(-17 - o, -29 - o); c.lineTo(16, -29 - o); c.lineTo(28 + o * 2, -27); c.lineTo(15 + o, -17 + o); c.lineTo(6 + o, -15); c.lineTo(6 + o, -10); c.lineTo(12 + o, -7 - o); c.lineTo(14 + o, o); c.fill();
    });
    c.fillStyle = G1; c.fillRect(-17, -29, 33, 4); c.fillRect(-12, -7, 24, 2); c.fillStyle = G2; c.fillRect(-14, -3, 28, 3); c.fillRect(-17, -20, 11, 2); c.fillRect(2, -16, 4, 6); c.restore();
  }
  F.art = {
    draw: draw,
    shots: {
      // the mirage double: a golden copy of Nova that runs ahead
      'double': function (D, x, y, dir, col, t) {
        var c = D.cx, i, a = c.globalAlpha, X = Math.round(x - 115 - dir * 20), Y = D.GY - 212;
        if (!twin) { D.glow(x, y, 20, G0, 0.8); return; }
        if (twinFace !== dir) { c.save(); c.translate(x * 2 - dir * 40, 0); c.scale(-1, 1); X = Math.round(x - 115 - dir * 20); }
        c.globalAlpha = a * 0.92;
        for (i = 0; i < 230; i += 5) c.drawImage(twin, 0, i, 230, 5, X + (D.reduce ? 0 : Math.round(Math.sin(i / 9 + t / 50) * 1.6)), Y + i, 230, 5);
        if (twinFace !== dir) c.restore();
        c.globalAlpha = a; D.glow(x - dir * 18, y, 50, G0, 0.35);
      }
    },
    fx: {
      // tick: a small gold ring of clock marks round the gauntlet
      tick: function (S, f) {
        S.own(320, function (D, g) { var h = f.pts.hF, i, a, r = 12 + g * 9; D.cx.globalAlpha = 1 - g; for (i = 0; i < 12; i++) { a = i / 12 * 6.283; D.line(h[0] + Math.cos(a) * r, h[1] + Math.sin(a) * r, h[0] + Math.cos(a) * (r + (i % 3 ? 2 : 5)), h[1] + Math.sin(a) * (r + (i % 3 ? 2 : 5)), i % 3 ? G0 : '#ffffff', 2); } });
      },
      // out, and in again: a tall gold flash where Nova was
      blink: function (S, f) {
        var x = f.x, i, js = []; for (i = 0; i < 9; i++) js.push(S.rnd(-9, 9));
        S.own(260, function (D, g) { var c = D.cx, y = D.GY - 104; D.glow(x, D.GY - 52, 60 * (1 - g) + 10, G0, 0.8 * (1 - g)); c.globalAlpha = 1 - g; for (var j = 0; j < 8; j++) D.line(x + js[j] * (1 + g), y + j * 13, x + js[j + 1] * (1 + g), y + 13 + j * 13, j % 2 ? '#ffffff' : G0, g < 0.4 ? 3 : 2); [-1, 1].forEach(function (s) { D.line(x + s * (10 + g * 16), y + 20, x + s * (10 + g * 16), y + 90 - g * 40, G1, 1); }); });
      },
      // the zap crackles over the opponent
      zapped: function (S, f, foe) {
        S.own(300, function (D, g) {
          var i, j, a, x, y, nx, ny; D.cx.globalAlpha = 1 - g * g;
          for (i = 0; i < 5; i++) { x = foe.x - f.face * 12; y = D.GY - 56; a = i * 1.2566 + (D.reduce ? 0 : Math.floor(g * 5) * 0.5); for (j = 1; j < 5; j++) { nx = x + Math.cos(a + (j % 2 ? 0.8 : -0.8)) * 11; ny = y + Math.sin(a + (j % 2 ? 0.8 : -0.8)) * 11; D.line(x, y, nx, ny, i % 2 ? '#ffffff' : G0, 3); x = nx; y = ny; } }
          D.glow(foe.x, D.GY - 56, 60, G0, 0.8 * (1 - g));
        });
      },
      sweep: function (S, f, foe) {
        S.dust(foe.x, 8); glitter(S, foe.x, S.GY - 40, 10);
        S.own(300, function (D, g) { var c = D.cx, i; c.globalAlpha = 1 - g; for (i = 0; i < 4; i++) { c.strokeStyle = i % 2 ? '#ffffff' : G0; c.lineWidth = 3 - g * 2; c.beginPath(); c.ellipse(f.x + f.face * 6, D.GY - 14 - i * 17, 30 + i * 5 + g * 22, 6 + i, 0, 0.3 + i, 3.6 + i); c.stroke(); } });
      },
      // the gold pillar bursts up behind and under the opponent, holds, and sinks
      pillar: function (S, f, foe) {
        var x = foe.x; S.dust(x, 12);
        S.own(560, function (D, g) {
          var c = D.cx, h = 62 * (g < 0.12 ? g / 0.12 : g < 0.72 ? 1 : 1 - (g - 0.72) / 0.28), y = D.GY + 3, k = [[-24, 0.5, 14, -0.7], [12, 0.62, 15, 0.5], [-13, 1, 28, 0]];
          c.beginPath(); c.rect(x - 60, -50, 120, y + 50); c.clip(); D.glow(x, y - h, 50, G0, 0.6);
          k.forEach(function (q) { // three gold rocks, each with a lit face and a shaded one
            var X = x + q[0], H = h * q[1], w = q[2], s = q[3] * H * 0.25;
            c.fillStyle = '#4a2208'; c.beginPath(); c.moveTo(X - 4, y); c.lineTo(X + s - 1, y - H - 2); c.lineTo(X + s + w * 0.6, y - H - 8); c.lineTo(X + s + w + 2, y - H + 4); c.lineTo(X + w + 5, y); c.fill();
            c.fillStyle = G0; c.beginPath(); c.moveTo(X - 2, y); c.lineTo(X + s + 1, y - H); c.lineTo(X + s + w * 0.6, y - H - 6); c.lineTo(X + w * 0.6, y); c.fill();
            c.fillStyle = G2; c.beginPath(); c.moveTo(X + w * 0.6, y); c.lineTo(X + s + w * 0.6, y - H - 6); c.lineTo(X + s + w, y - H + 5); c.lineTo(X + w + 3, y); c.fill();
            c.fillStyle = G1; c.beginPath(); c.moveTo(X + s + 1, y - H); c.lineTo(X + s + w * 0.6, y - H - 6); c.lineTo(X + s + w * 0.5, y - H + 5); c.lineTo(X + s + 2, y - H + 7); c.fill();
          });
        }, true);
        for (var i = 0; i < 12; i++) S.add({ k: 'sq', x: x + S.rnd(-16, 16), y: S.GY - 4, vx: S.rnd(-0.1, 0.1), vy: -S.rnd(0.12, 0.26), g: 0.0006, life: 640, max: 640, col: S.pick([G0, G2, G1]), sz: 3, bounce: true });
      },
      // Nova splits in two: a golden copy is kept, ready to run (see shots)
      part: function (S, f) {
        if (!twin) { twin = document.createElement('canvas'); twin.width = twin.height = 230; }
        var c = twin.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, 230, 230); c.drawImage(f.off, 0, 0, 230, 230);
        c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.62; c.fillStyle = G0; c.fillRect(0, 0, 230, 230); twinFace = f.face;
      },
      glitter: function (S, f, foe) { glitter(S, foe.x - f.face * 14, S.GY - 52, 22); S.own(260, function (D, g) { D.glow(foe.x - f.face * 14, D.GY - 52, 50, G0, 0.9 * (1 - g)); }); },
      // Tex's anvil, in gold: it drops on its chain while Nova pulls, lands, and stays a moment
      anvil: function (S, f, foe) {
        var K = f.keys;
        S.own(720, function (D, g) {
          var ms = g * 720, c = D.cx, x = foe.x, top = D.GY - 78, y, i, fall = Math.min(1, ms / 230);
          if (f.keys !== K && ms < 230) return;
          if (ms < 230) { y = lerp(-24, top, fall * fall * fall); c.fillStyle = 'rgba(60,20,10,' + (0.4 * fall).toFixed(2) + ')'; c.beginPath(); c.ellipse(x, D.GY, 12 + 20 * fall, 4, 0, 0, 7); c.fill(); }
          else y = Math.min(D.GY + 2, top + Math.pow(Math.min(1, (ms - 230) / 150), 2) * 80);
          if (ms > 560) c.globalAlpha = 1 - (ms - 560) / 160;
          for (i = 0; i < 24; i++) { var yy = y - 34 * 1.35 - i * 8; if (yy < -20) break; c.strokeStyle = i % 2 ? G1 : G0; c.lineWidth = 2; if (i % 2) c.strokeRect(x - 1, yy, 2, 7); else c.strokeRect(x - 3, yy, 6, 7); }
          D.glow(x, y - 22, 46, G0, 0.4); anvil(D, x, y, 1.35, f.face);
        });
      },
      clang: function (S, f, foe) { S.ring(foe.x); S.dust(foe.x, 8); glitter(S, foe.x, S.GY - 60, 18); },
      // the podium rises under Nova, stays when Nova leaps off, then sinks
      podium: function (S, f) {
        var x = f.x, K = f.keys, h = 0; S.dust(x, 8);
        S.own(1000, function (D, g) {
          var c = D.cx, y = D.GY + 3; if (f.keys !== K) h *= 0.9; else if (f.ki <= 2) h = f.cur.air; else if (f.ki >= 5) h *= 0.93; if (h < 1) return;
          c.beginPath(); c.rect(x - 90, -50, 180, y + 50); c.clip(); D.glow(x, y - h, 80, G0, 0.5);
          [[-58, 36, 0.72, '2'], [22, 36, 0.6, '3'], [-23, 46, 1, '1']].forEach(function (b) {
            var X = x + (f.face > 0 || b[3] === '1' ? b[0] : -b[0] - b[1]), H = h * b[2] + (b[3] === '1' ? 3 : 2), Y = y - H, m = Math.round(X + b[1] / 2);
            c.fillStyle = '#4a2208'; c.fillRect(X - 1.5, Y - 1.5, b[1] + 3, H + 3); c.fillStyle = b[3] === '1' ? '#d99a28' : '#b87a22'; c.fillRect(X, Y, b[1], H); c.fillStyle = G1; c.fillRect(X, Y, b[1], 4); c.fillStyle = G2; c.fillRect(X + b[1] - 5, Y + 4, 5, H);
            if (H < 14) return; c.fillStyle = '#4a2208'; var q = Math.round(Y + H / 2 - 5);
            if (b[3] === '1') { c.fillRect(m - 2, q - 3, 5, 18); c.fillRect(m - 5, q, 3, 4); c.fillRect(m - 6, q + 13, 13, 4); }
            else { c.fillRect(m - 4, q, 8, 3); c.fillRect(m - 4, q + 5, 8, 3); c.fillRect(m - 4, q + 10, 8, 3); c.fillRect(m + 1, q, 3, 8); if (b[3] === '2') c.fillRect(m - 4, q + 5, 3, 8); else c.fillRect(m + 1, q + 5, 3, 8); }
          });
        }, true);
      },
      // the giant crown lands round the opponent: its far side behind, its near side in front
      crowned: function (S, f, foe) {
        var gem = f.col.acc, x = foe.x, t0 = 2.2; S.ring(x); /* it slides along with the opponent it caught */ S.dust(x, 12); glitter(S, x, S.GY - 20, 26);
        function half(which) { return function (D, g) { x = foe.x; var b = g < 0.25 ? Math.abs(Math.sin(g * 12.6)) * -9 : 0; D.cx.globalAlpha = g < 0.65 ? 1 : (1 - g) / 0.35; if (which === 'far') D.glow(x, D.GY - 20, 110, G0, 0.8 * (1 - g)); bigCrown(D, x, D.GY - 8 + b, 4.3, t0, gem, which); }; }
        S.own(760, half('far'), true); S.own(760, half('near'));
      }
    },
    over: function (D, f, t) {
      var K = f.keys && f.keys[f.ki], foe = f.foe, n = f.ki; if (!K || K.mv !== 'special' || !foe || n < 1 || n > 4 || !f.pts.head) return;
      var u = Math.min(1, f.kt / K.t), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(2 - 2 * u, 2) / 2, turn = 0.5 + (D.reduce ? 0 : t / 260), h = f.pts.head, hx = h[0], hy = h[1] - 18, x, y, z, i, c = D.cx, ty = 66;
      // it grows over Nova, glides over the opponent, waits, then drops with the kick
      if (n === 1) { x = hx; y = hy - 7 * e; z = 1.1 + 0.8 * e; }
      else if (n === 2) { x = lerp(hx, foe.x, e); y = lerp(hy - 7, ty, e); z = 1.9 + 1.1 * e; }
      else if (n === 3) { x = foe.x; y = ty - 4 * e; z = 3 + 0.5 * e; }
      else { x = foe.x; y = lerp(ty - 4, D.GY - 8, u * u * u); z = 3.5 + 0.8 * u; }
      if (n === 2 || n === 3) { // its light, a clean cone on the opponent
        var a = n === 2 ? e * e : 1 - e * 0.5; c.globalAlpha = 0.34 * a; c.fillStyle = G1; c.beginPath(); c.moveTo(x - 9 * z, y); c.lineTo(foe.x - 48, D.GY + 4); c.lineTo(foe.x + 48, D.GY + 4); c.lineTo(x + 9 * z, y); c.fill();
        c.globalAlpha = 0.5 * a; c.fillStyle = '#ffffff'; for (i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x + i * 5 * z, y); c.lineTo(foe.x + i * 32 - 3, D.GY); c.lineTo(foe.x + i * 32 + 3, D.GY); c.fill(); } c.globalAlpha = 1;
      }
      D.glow(x, y - 10, 30 * z, G0, 0.45); bigCrown(D, x, y, z, turn, f.col.acc);
    },
    // the special's backdrop: a whole sky of golden rays turning slowly behind the podium, with ribbons of gold confetti
    backdrop: function (D, t, f) {
      var c = D.cx, W = D.W, x = W / 2, y = 118, i, a, n = 14, r = 420, turn = t * 0.00016;
      c.fillStyle = '#2a0f45'; c.fillRect(-W, -100, W * 3, 100 + 154);
      for (i = 0; i < n; i++) {
        a = turn + i / n * 6.283; c.fillStyle = i % 2 ? '#b9741c' : '#7a3c1e'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a + 0.225) * r, y + Math.sin(a + 0.225) * r); c.fill();
      }
      [[70, '#d9952a'], [50, '#f0b63c'], [32, '#ffe7a0']].forEach(function (q) { c.fillStyle = q[1]; c.beginPath(); c.arc(x, y, q[0], Math.PI, 0); c.fill(); });
      c.fillStyle = '#1e0a30'; c.fillRect(-W, 154, W * 3, 120); D.glow(x, y, 170, G0, 0.4);
      for (i = 0; i < 26; i++) { var yy = ((i * 47 + t * (0.03 + i % 3 * 0.01)) % 170) - 10; c.fillStyle = [G0, G1, f.col.top, f.col.acc][i % 4]; c.fillRect((i * 71) % 400 - 8, yy, 3, D.reduce || Math.floor(t / 120 + i) % 2 ? 3 : 1.5); }
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).nova = F;
})(this);
