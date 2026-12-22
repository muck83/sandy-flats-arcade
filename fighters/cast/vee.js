/* Integer Fighters: Vee Vale. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "vee",
    cpu: false,
    name: "Vee Vale",
    title: "the Sign Painter",
    special: "ZERO PAIR",
    dance: ["left", "right", "left", "up"],
    style: "Counter",
    build: { shoulders: 1.45, hips: 1.25, belly: 0, chest: 0.2, neck: 1.3 },
    len: { th: 14, sh: 14, tor: 20, neck: 2, head: 7, ua: 11, fa: 11, foot: 6 },
    w: { th: 8, sh: 7, ua: 6, fa: 6, tor: 15, glove: 4 },
    col: { out: "#140c1c", skin: "#643323", skinD: "#432118", top: "#16cbea", topD: "#087590", leg: "#3e214c", legD: "#140c1c", shoe: "#ffe749", glove: "#ffaace", hair: "#140c1c", acc: "#ffe248" },
    features: { hair: { style: "spikes" }, headwear: { style: "frames" }, trail: { style: "none" }, torso: { style: "sash" } },
    // the arms here only say where a caught opponent or the shield is held: the drawing puts both hands on the brush (BRUSH below)
    po: {
      st1: { lean: 2, head: 0, aF: [96, 74], aB: [-96, -74], lF: [24, -18], lB: [-22, 2], air: 0, rot: 0, sx: 0 },
      st2: { lean: 5, head: 2, aF: [96, 74], aB: [-96, -74], lF: [30, -34], lB: [-26, -12], air: 0, rot: 0, sx: 0 },
      dash: { lean: 26, head: -14, aF: [30, 60], aB: [-50, 30], lF: [56, -58], lB: [-46, -30], air: 0, rot: 0, sx: 0 },
      hop: { lean: -8, head: 4, aF: [96, 74], aB: [-96, -74], lF: [30, -60], lB: [0, -60], air: 10, rot: 0, sx: 0 },
      hit: { lean: -28, head: -14, aF: [110, 40], aB: [80, 40], lF: [26, -20], lB: [-24, 2], air: 2, rot: 0, sx: -7 },
      block: { lean: -6, head: 4, aF: [84, 30], aB: [60, 60], lF: [32, -36], lB: [-28, -10], air: 0, rot: 0, sx: -2 },
      cheer: { lean: -4, head: -8, aF: [150, 10], aB: [130, 30], lF: [34, -60], lB: [-20, -50], air: 14, rot: 0, sx: 0 },
      cheer2: { lean: 4, head: 6, aF: [140, 10], aB: [120, 30], lF: [30, -34], lB: [-26, -12], air: 0, rot: 0, sx: 0 },
      hide: { lean: 20, head: 14, aF: [96, 74], aB: [-96, -74], lF: [50, -90], lB: [-20, -66], air: 0, rot: 0, sx: 0 },
      kdFly: { lean: -20, head: -20, aF: [100, 20], aB: [80, 20], lF: [70, -20], lB: [40, -30], air: 26, rot: -46, sx: 0 },
      kdLie: { lean: 0, head: -6, aF: [60, 40], aB: [40, 50], lF: [18, -6], lB: [-4, -4], air: 0, rot: -88, sx: 0 },
      kdBounce: { lean: 6, head: -16, aF: [90, 30], aB: [70, 40], lF: [40, -20], lB: [20, -30], air: 7, rot: -76, sx: 0 },
      crouch: { lean: 24, head: -10, aF: [60, 50], aB: [40, 60], lF: [62, -100], lB: [-20, -80], air: 0, rot: 0, sx: 0 },
      veeCock: { lean: -10, head: 6, aF: [30, 60], aB: [-40, 60], lF: [18, -20], lB: [-28, -4], air: 0, rot: 0, sx: -4 },
      veePoke: { lean: 20, head: -12, aF: [84, 4], aB: [60, 20], lF: [44, -40], lB: [-38, -2], air: 0, rot: 0, sx: 8 },
      veeFrame: { lean: -4, head: 2, aF: [96, 14], aB: [-40, 40], lF: [22, -22], lB: [-24, -4], air: 0, rot: 0, sx: 0 },
      veeCatch: { lean: 6, head: -4, aF: [84, 4], aB: [-60, 40], lF: [36, -34], lB: [-34, -6], air: 0, rot: 0, sx: 4 },
      veeGive: { lean: -18, head: 8, aF: [100, 6], aB: [-60, 40], lF: [26, -40], lB: [-34, -34], air: 0, rot: 0, sx: -8 },
      veeFling: { lean: 26, head: -14, aF: [68, 2], aB: [-80, 30], lF: [48, -44], lB: [-42, 0], air: 0, rot: 0, sx: 12 },
      veeLow: { lean: 14, head: -8, aF: [-20, 20], aB: [-40, 20], lF: [44, -66], lB: [-26, -40], air: 0, rot: 0, sx: -4 },
      veeSwipe: { lean: 12, head: -8, aF: [90, 4], aB: [70, 10], lF: [42, -34], lB: [-36, -4], air: 0, rot: 0, sx: 8 },
      veeHoist: { lean: 10, head: -8, aF: [110, 0], aB: [130, 20], lF: [30, -50], lB: [-28, -40], air: 20, rot: 0, sx: 10 },
      veeDump: { lean: 34, head: -14, aF: [44, 4], aB: [34, 10], lF: [54, -56], lB: [-44, -8], air: 0, rot: 0, sx: 10 },
      veeHigh: { lean: -16, head: 8, aF: [150, 30], aB: [140, 40], lF: [16, -18], lB: [-26, -6], air: 0, rot: 0, sx: -4 },
      veeChop: { lean: 26, head: -14, aF: [74, 4], aB: [60, 10], lF: [48, -44], lB: [-42, -4], air: 0, rot: 0, sx: 10 },
      veePlant: { lean: 26, head: -14, aF: [80, 30], aB: [60, 40], lF: [54, -86], lB: [-24, -66], air: 0, rot: 0, sx: 0 },
      veeClimb: { lean: -16, head: 6, aF: [90, 30], aB: [80, 40], lF: [64, -84], lB: [30, -90], air: 32, rot: 0, sx: 0 },
      veeBoots: { lean: -46, head: 24, aF: [60, 20], aB: [40, 30], lF: [84, -4], lB: [70, 0], air: 52, rot: 0, sx: 0 },
      veeDrop: { lean: 4, head: 0, aF: [90, 40], aB: [70, 40], lF: [44, -70], lB: [-10, -60], air: 20, rot: 0, sx: 0 },
      veeKnee: { lean: 20, head: -8, aF: [60, 50], aB: [40, 60], lF: [54, -90], lB: [-26, -60], air: 0, rot: 0, sx: 0 },
      veeOver: { lean: 10, head: 10, aF: [80, 30], aB: [60, 40], lF: [70, -100], lB: [40, -100], air: 50, rot: 200, sx: 0 },
      veeSlap: { lean: 22, head: -12, aF: [80, 4], aB: [66, 10], lF: [50, -80], lB: [-20, -70], air: 30, rot: 360, sx: 8 },
      veeKneeR: { lean: 22, head: -8, aF: [60, 50], aB: [40, 60], lF: [54, -90], lB: [-26, -60], air: 0, rot: 360, sx: 0 },
      veeHome: { lean: 2, head: 0, aF: [96, 74], aB: [-96, -74], lF: [24, -18], lB: [-22, 2], air: 0, rot: 360, sx: 0 },
      veeLoad: { lean: -8, head: -10, aF: [150, 10], aB: [130, 20], lF: [24, -20], lB: [-26, -2], air: 0, rot: 0, sx: 0 },
      veePlus: { lean: -10, head: 0, aF: [150, 10], aB: [130, 20], lF: [50, -80], lB: [-10, -70], air: 26, rot: 0, sx: 0 },
      veeMinus: { lean: 14, head: -8, aF: [110, 10], aB: [90, 20], lF: [36, -60], lB: [-30, -60], air: 38, rot: 0, sx: 0 },
      veeRear: { lean: -20, head: 4, aF: [160, 10], aB: [160, 10], lF: [40, -80], lB: [0, -90], air: 44, rot: 0, sx: 0 },
      veeSlam: { lean: 34, head: -16, aF: [60, 4], aB: [60, 4], lF: [54, -70], lB: [-36, -30], air: 0, rot: 0, sx: 8 },
      veeTipA: { lean: -22, head: 8, aF: [80, 40], aB: [60, 40], lF: [34, -20], lB: [-10, -10], air: 0, rot: 0, sx: -6 },
      veeTipB: { lean: 26, head: 8, aF: [80, 40], aB: [60, 40], lF: [16, -30], lB: [-40, -20], air: 0, rot: 0, sx: 8 },
      veeOops: { lean: -12, head: -10, aF: [80, 40], aB: [60, 40], lF: [26, -26], lB: [-22, -6], air: 0, rot: 0, sx: -4 },
      veeSpinA: { lean: -4, head: 4, aF: [80, 30], aB: [60, 40], lF: [22, -20], lB: [-24, 0], air: 0, rot: 0, sx: 0 }
    },
    moves: {
      light: [ // jabs with the end of the handle
        { p: "veeCock", t: 120, e: "io" },
        { p: "veePoke", t: 60, tool: "poke", hit: "hF" },
        { p: "veePoke", t: 90 },
        { p: "st1", t: 130, e: "io" }
      ],
      medium: [ // paints a plus and minus shield: it catches the opponent, gives like a spring and flings them back
        { p: "veeFrame", t: 130, e: "io" },
        { p: "veeCatch", t: 60, tool: "shield", hit: "hF", grab: true, push: 1, fx: "catch" },
        { p: "veeGive", t: 150, e: "io" },
        { p: "veeFling", t: 60, e: "in", throw: 14, fx: "fling" },
        { p: "st1", t: 100, e: "io" }
      ],
      heavy: [ // sticky paint: scoops the opponent up on the brush, lifts them overhead and dabs them on the sand
        { p: "veeLow", t: 130, e: "io" },
        { p: "veeSwipe", t: 70, tool: "dab", hit: "hF", grab: true, push: 1, fx: "strokeUp" },
        { p: "veeHoist", t: 160, e: "io" },
        { p: "veeDump", t: 70, e: "in", tool: "dab", hit: "hF", throw: 16, fx: "splat" },
        { p: "veeDump", t: 80 },
        { p: "st1", t: 90, e: "io" }
      ],
      launcher: [ // plants the brush, pole-vaults up it and kicks with both boots
        { p: "veePlant", t: 140, e: "io" },
        { p: "veeClimb", t: 120, e: "out", dx: 12 },
        { p: "veeBoots", t: 60, dx: 6, hit: "tF", knock: true },
        { p: "veeBoots", t: 90 },
        { p: "veeDrop", t: 110, e: "in" },
        { p: "veeKnee", t: 90 },
        { p: "st1", t: 90, e: "io" }
      ],
      blocked: [ // two dabs, handle then bristles, and only paint on the guard to show for it
        { p: "veeCock", t: 100, e: "io" },
        { p: "veePoke", t: 60, tool: "poke", hit: "hF", push: 1 },
        { p: "veeHigh", t: 90, e: "io" },
        { p: "veeChop", t: 60, tool: "dab", hit: "hF", fx: "drip" },
        { p: "veeTipA", t: 100 },
        { p: "st1", t: 90, e: "io" }
      ],
      chain: [ // handle jab, stroke up, stroke down, then a vault right over the brush and a flying splat
        { p: "veeCock", t: 90, e: "io" },
        { p: "veePoke", t: 60, tool: "poke", hit: "hF", push: 3 },
        { p: "veeLow", t: 90, e: "io" },
        { p: "veeSwipe", t: 60, dx: 3, tool: "dab", hit: "hF", push: 3, fx: "strokeUp" },
        { p: "veeHigh", t: 80, e: "io" },
        { p: "veeChop", t: 60, dx: 3, tool: "dab", hit: "hF", push: 3, fx: "strokeDown" },
        { p: "veePlant", t: 110, e: "io" },
        { p: "veeOver", t: 130, e: "out", dx: 5 },
        { p: "veeSlap", t: 70, e: "in", tool: "dab", hit: "hF", knock: true, fx: "splat" },
        { p: "veeSlap", t: 70 },
        { p: "veeKneeR", t: 110, e: "in" },
        { p: "veeHome", t: 170, e: "io" }
      ],
      special: [ // paints a giant plus and a giant minus across the sky, then slams them together: they cancel to 0
        { p: "veeLoad", t: 180, e: "io" },
        { p: "veePlus", t: 180, e: "out" },
        { p: "veeMinus", t: 190, e: "io" },
        { p: "veeRear", t: 150, e: "io" },
        { p: "veeSlam", t: 130, e: "in", tool: "sky", hit: "hF", knock: true, push: 16, fx: "pair" },
        { p: "veeSlam", t: 250 },
        { p: "st1", t: 220, e: "io" }
      ],
      stumble: [ // the brush is too heavy: it tips Vee back, then forwards, then paints Vee's own face
        { p: "veeTipA", t: 260, e: "io" },
        { p: "veeTipB", t: 270, e: "io" },
        { p: "veeOops", t: 150, e: "in" },
        { p: "veeOops", t: 280 },
        { p: "st1", t: 240, e: "io" }
      ],
      hit: [ // hugs the brush and rocks on it
        { p: "hit", t: 70 },
        { p: "veeTipB", t: 170, e: "io" },
        { p: "st1", t: 130, e: "io" }
      ],
      knockdown: [ // flat on the sand with the brush across the belly
        { p: "kdFly", t: 200, dx: -22, e: "out" },
        { p: "kdLie", t: 170, dx: -14, e: "in", fx: "dust" },
        { p: "kdBounce", t: 100, dx: -6 },
        { p: "kdLie", t: 190 },
        { p: "crouch", t: 220, e: "io" },
        { p: "st1", t: 140, e: "io" }
      ],
      block: [ // the shield goes up
        { p: "block", t: 110 },
        { p: "block", t: 550 },
        { p: "st1", t: 160, e: "io" }
      ],
      taunt: [ // twirls the brush like a baton
        { p: "veeSpinA", t: 260, e: "io" },
        { p: "cheer2", t: 230, e: "io" },
        { p: "st1", t: 200, e: "io" }
      ],
      victory: [ // hops for joy in front of a perfect painted circle
        { p: "cheer", t: 300, e: "out" },
        { p: "cheer2", t: 300, e: "in" }
      ]
    },
    // how far back Vee stands for the moves the brush reaches (units)
    stand: { light: 56, medium: 50, heavy: 56, blocked: 56, chain: 54, special: 82 },
    reach: {
      light: 44,
      medium: 44,
      heavy: 44,
      launcher: 44,
      blocked: 44,
      chain: 44,
      special: 66,
      stumble: 55
    },
    effects: {
      special: ["dust", "pair", "ring"]
    },
    lines: {
      intro: ["Vee opens the sign loft.", "Fresh paint on Market Street!"],
      medium: ["A straight line from Vee.", "Vee turns it round!"],
      heavy: ["A broad stroke from Vee!", "Over and round!"],
      launcher: ["Vee reaches the top edge!", "Up to the sign loft!"],
      chain: ["Four strokes from Vee.", "Every corner covered!"],
      special: ["Three plus negative three is zero!", "Vee makes a zero pair!"],
      stumble: ["A little tilt.", "Straight again.", "Start a fresh line."],
      blocked: ["The guard covers the sign.", "That stroke stops short."],
      victory: ["Right on centre!", "A perfect circle!"],
      taunt: ["Pick a colour?", "Level yet?", "See the sun?"]
    }
  };
  /* ---------- the drawing: a square painter in overalls with a brush as long as Vee is tall ---------- */
  var TIP = 45, END = 41; // from the middle of the brush: to the tip of the bristles, and to the end of the handle
  /* Where the brush is in each pose: its middle x, y from the shoulders (px) and the way the bristles point (degrees: 0
     forwards, 90 up); f, b: where the near and far hands hold it, along the brush from its middle; back: behind the body;
     one: only the far hand holds it; plant: the bristles stand on the sand at that x from the hip; tip: the bristles
     touch that point of the body; bend: how far the handle bows; turn: extra degrees on the way there. */
  var BRUSH = {
    st1: { x: -5, y: -3, a: 157, f: -22, b: 14, back: 1 },
    dash: { x: -12, y: 2, a: 196, f: -20, b: 2, back: 1 },
    hop: { x: -5, y: -5, a: 157, f: -22, b: 14, back: 1 },
    hit: { x: 14, y: -6, a: 112, f: -4, b: -16 },
    block: { x: 6, y: 6, a: 104, f: 0, b: -14, back: 1 },
    cheer: { x: 17, y: -26, a: 74, f: -18, b: -30 },
    cheer2: { x: 15, y: -20, a: 100, f: -10, b: -24 },
    hide: { x: -4, y: -5, a: 160, f: -22, b: 14, back: 1 },
    kdFly: { x: 22, y: -14, a: 70, f: -4, b: -16 },
    kdLie: { x: 33, y: -17, a: 6, f: -16, b: -26 },
    kdBounce: { x: 22, y: -18, a: 26, f: -10, b: -22 },
    crouch: { x: 15, y: 4, a: 82, f: 0, b: -14 },
    veeCock: { x: -14, y: 8, a: 176, f: -14, b: 8 },
    veePoke: { x: 16, y: 6, a: 180, f: -2, b: 18 },
    veeFrame: { x: 18, y: 2, a: 40, f: -4, b: -16 },
    veeCatch: { x: -14, y: 0, a: 118, b: -6, one: 1, back: 1 },
    veeGive: { x: -16, y: 2, a: 128, b: -6, one: 1, back: 1 },
    veeFling: { x: -18, y: 0, a: 150, b: -8, one: 1, back: 1 },
    veeLow: { x: -10, y: 18, a: 212, f: -14, b: 0 },
    veeSwipe: { x: 14, y: 4, a: 12, f: 0, b: -16 },
    veeHoist: { tip: 'hF', a: 48, f: -14, b: -28 },
    veeDump: { x: 14, y: 14, a: -32, f: 0, b: -16 },
    veeHigh: { x: -6, y: -22, a: 142, f: -14, b: 2 },
    veeChop: { x: 14, y: 6, a: -12, f: 0, b: -16 },
    veePlant: { plant: 30, f: -14, b: -4 },
    veeClimb: { plant: 14, f: -26, b: -14, bend: 9 },
    veeBoots: { plant: 2, f: -30, b: -18, bend: 5 },
    veeDrop: { x: 14, y: -6, a: 110, f: -4, b: -16 },
    veeKnee: { x: 14, y: 2, a: 100, f: -2, b: -14 },
    veeOver: { plant: 18, f: -30, b: -18, bend: 6 },
    veeSlap: { x: 14, y: 4, a: -8, f: 0, b: -16 },
    veeKneeR: { x: 14, y: 4, a: 60, f: -2, b: -14 },
    veeHome: { x: -5, y: -3, a: 157, f: -22, b: 14, back: 1 },
    veeLoad: { x: 12, y: -22, a: 82, f: -14, b: -26 },
    veePlus: { x: 6, y: -20, a: 140, f: -14, b: -26 },
    veeMinus: { x: 16, y: -16, a: 24, f: -8, b: -22 },
    veeRear: { x: -4, y: -26, a: 128, f: -10, b: -24 },
    veeSlam: { x: 14, y: 10, a: -26, f: 0, b: -14 },
    veeTipA: { x: -4, y: -16, a: 142, f: -14, b: 2 },
    veeTipB: { x: 16, y: 0, a: 40, f: -4, b: -16 },
    veeOops: { tip: 'head', a: 166, f: 8, b: 20 },
    veeSpinA: { x: 16, y: -4, a: 100, f: 4, b: -8, turn: 360 }
  };
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function eased(e, t) { return e === 'lin' ? t : e === 'in' ? t * t * t : e === 'io' ? (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2) : 1 - Math.pow(1 - t, 3); }
  function way(a) { return { x: Math.cos(a * Math.PI / 180), y: -Math.sin(a * Math.PI / 180) }; }
  // the brush of one pose, from the shoulders
  function spot(k, name) {
    var b = BRUSH[name] || BRUSH.st1, P = k.P, s = P.sh, a = b.a, x = b.x, y = b.y, v, p;
    if (b.plant != null) {
      p = { x: P.hip.x + b.plant, y: k.low + k.cur.air - 1 }; v = k.dir({ x: P.hip.x + 8, y: P.hip.y - 14 }, p);
      a = Math.atan2(-v.y, v.x) * 180 / Math.PI; x = p.x - v.x * TIP - s.x; y = p.y - v.y * TIP - s.y;
    } else if (b.tip) { v = way(a); p = P[b.tip]; x = p.x - v.x * (TIP - 9) - s.x; y = p.y - v.y * (TIP - 9) - s.y; }
    return { x: x, y: y, a: a, f: b.f == null ? 0 : b.f, b: b.b, bend: b.bend || 0, back: b.back, one: b.one, turn: b.turn || 0 };
  }
  // the brush now: moving from where it was when this key began to the pose the key is heading for
  function brushNow(k) {
    var key = k.move && F.moves[k.move] && F.moves[k.move][k.key], name = key ? key.p : k.mood === 'ko' ? 'kdLie' : k.pose || 'st1', id = k.move + '/' + k.key + '/' + k.pose;
    if (k.brushId !== id) { k.brushId = id; k.brushFrom = k.brushWas || null; }
    var to = spot(k, name), from = k.brushFrom || to, u = key ? eased(key.e || 'out', k.u) : name === 'st1' || name === 'block' || name === 'kdLie' ? 1 : eased('io', k.u);
    var d = (((to.a - from.a) % 360) + 540) % 360 - 180 + to.turn, T = k.tool, v, tip;
    var b = { x: lerp(from.x, to.x, u), y: lerp(from.y, to.y, u), a: from.a + d * u, f: lerp(from.f, to.f, u), b: lerp(from.b, to.b, u), bend: lerp(from.bend, to.bend, u), back: to.back, one: to.one };
    if (u >= 1) b.a = to.a;
    k.brushWas = { x: b.x, y: b.y, a: b.a, f: b.f, b: b.b, bend: b.bend };
    if (T && (T.kind === 'poke' || T.kind === 'dab')) { // the end that hits lands exactly on the opponent
      v = way(b.a); tip = T.kind === 'poke' ? -END : TIP - 4;
      b.x += (T.x - (k.P.sh.x + b.x + v.x * tip)) * T.u; b.y += (T.y - (k.P.sh.y + b.y + v.y * tip)) * T.u;
    }
    return b;
  }
  function onBrush(k, b, s) { var v = way(b.a), q = b.bend * (1 - s * s / (END * END)); return { x: k.P.sh.x + b.x + v.x * s + v.y * q, y: k.P.sh.y + b.y + v.y * s - v.x * q }; }
  // the place on the handle nearest to s that this shoulder can reach
  function grip(k, b, sh, s, L) {
    var v = way(b.a), dx = sh.x - (k.P.sh.x + b.x), dy = sh.y - (k.P.sh.y + b.y), s0 = dx * v.x + dy * v.y, d2 = dx * dx + dy * dy - s0 * s0, h = Math.sqrt(Math.max(0, L * L - d2));
    return onBrush(k, b, clamp(clamp(s, s0 - h, s0 + h), -END + 2, 16));
  }
  function elbow(a, h, l, bend) {
    var dx = h.x - a.x, dy = h.y - a.y, d = Math.max(1, Math.hypot(dx, dy)), q = Math.sqrt(Math.max(0, l * l - d * d / 4));
    return { x: (a.x + h.x) / 2 - dy / d * q * bend, y: (a.y + h.y) / 2 + dx / d * q * bend };
  }
  function arm(k, sh, h, near) {
    var C = k.C, l = k.L.ua, e = elbow(sh, h, l, h.x >= sh.x ? 1 : -1), m = k.mid(sh, e, 0.85);
    k.tube(e, h, 7.5, 6.5, near ? C.skin : C.skinD);                                   // bare forearm
    k.tube(sh, m, 12, 12.5, near ? C.acc : k.dark(C.acc, 0.62));                       // short square sleeve
    k.ball(h, 5, near ? C.skin : C.skinD);
    if (k.q) k.line(k.at(h, -2, 3), k.at(h, 2, 3.4), 1.8, C.glove);                             // paint on the knuckles
  }
  function drawBrush(k, b) {
    var C = k.C, v = way(b.a), i, pts = [], q = function (s, w) { return k.along(onBrush(k, b, 24), v, s - 24, w); };
    for (i = 0; i <= (b.bend ? 4 : 1); i++) pts.push(onBrush(k, b, -END + (END + 22) * i / (b.bend ? 4 : 1)));
    k.curve(pts, 5.4, 4.6, '#e0a35a', { g: 60 }); k.ball(pts[0], 3.6, C.top, { g: 120 });
    k.slab([q(19, -5), q(26, -8.5), q(26, 8.5), q(19, 5)], '#dfe6ee', v.y * 0.5, -0.4, { g: 190 });
    // the bristles: pale at the root, thick wet paint at the tip
    k.slab([q(26, -8.5), q(33, -11), q(33, 11), q(26, 8.5)], '#f3dfb4', 0, -0.2);
    k.tube(q(35, -6), q(40.5, -5), 12, 10, C.glove, { g: 170 }); k.tube(q(35, 6), q(40.5, 5), 12, 10, C.glove, { g: 170 }); k.tube(q(34, 0), q(TIP - 1, 0), 14, 7, C.glove, { g: 170 });
  }
  function sq(k, f, u, w, h) { return [k.H(f - w, u + h), k.H(f + w, u + h), k.H(f + w, u - h), k.H(f - w, u - h)]; }
  function eye(k, f, u, near) {
    var C = k.C, m = k.mood, w = near ? 3.5 : 2.4, L = function (a, b, c, d, wd) { k.line(k.H(f + a, u + b), k.H(f + c, u + d), wd || 1.8, C.out); };
    k.slab(sq(k, f, u, w + 1.5, 5.4), C.acc, 0.1, -0.5, { g: 60 }); k.slab(sq(k, f, u, w, 3.9), '#ffffff', 0, -0.35, { g: 60 });
    if (m === 'ko') { L(-1.6, 1.8, 1.6, -1.8); L(-1.6, -1.8, 1.6, 1.8); }
    else if (m === 'win') { L(-1.9, -0.8, 0, 1.4); L(0, 1.4, 1.9, -0.8); }
    else if (m === 'hurt') { if (near) { L(-1.8, 1.8, 1.4, 0); L(1.4, 0, -1.8, -1.8); } else { L(1.4, 1.8, -1.2, 0); L(-1.2, 0, 1.4, -1.8); } }
    else { k.glow(k.H(f + 0.8, u - 0.5), near ? 2.5 : 2.2, C.out); L(-w, near ? 3 : 1.6, w, near ? 1.6 : 3, 2); }
  }
  function draw(k) {
    var C = k.C, P = k.P, b, S = k.S, i, flat = Math.abs(Math.sin((P.ang || 0) * Math.PI / 180)), n;
    // the body is square: lying down, its back rests on the sand
    if (flat > 0.02) { var up = flat * Math.max(0, 11 - k.cur.air * 0.2); for (n in P) if (P[n] && P[n].x != null && n !== 'hv') P[n].y -= up; }
    b = brushNow(k);
    var sB = k.B(5, 0.86), sF = k.B(-7, 0.84), L = k.L.ua * 2 - 1;
    var hB = grip(k, b, sB, b.b, L), hF = b.one ? P.hF : grip(k, b, sF, b.f, L);
    if (b.back) drawBrush(k, b);
    arm(k, sB, hB, false);
    // wide trouser legs with turned-up cuffs, and square paint boots
    [['kB', 'fB', 'tB', k.dark(C.top, 0.6), S.shoe], ['kF', 'fF', 'tF', C.top, C.shoe]].forEach(function (g, j) {
      var h = k.at(P.hip, j ? -5 : 6, -2), kn = P[g[0]], an = P[g[1]], v = k.dir(kn, an), e = k.mid(kn, an, 0.72), t = k.dir(an, P[g[2]]);
      k.tube(k.along(an, t, -2), k.along(an, t, 9), 10.5, 9.5, g[4], { g: 70 }); k.ball(k.along(an, t, 10), 5.2, g[4], { g: 110 });
      k.tube(h, kn, 17.5, 16, g[3]); k.tube(kn, e, 16, 16, g[3], { ends: 0 });
      k.slab([k.along(e, v, -2, -9), k.along(e, v, 4, -9), k.along(e, v, 4, 9), k.along(e, v, -2, 9)], k.mix(g[3], '#ffffff', 0.35), 0, 0.1);
      if (j && k.q) { k.egg(k.along(kn, v, 1), 3.6, 2.8, 20, C.glove, { g: 60 }); k.ball(k.at(k.mid(h, kn, 0.6), 3.5, 1), 1.8, '#ffffff'); }
    });
    // the square body: shirt, then the bib of the overalls, each with a side face and a front face
    k.over(function () {
      k.slab([k.B(-18, 0.98), k.B(-8, 1.06), k.B(-8, 0.3), k.B(-18, 0.3)], C.acc, -0.8, -0.2);
      k.slab([k.B(-8, 1.06), k.B(15, 1.06), k.B(18.5, 0.92), k.B(18.5, 0.3), k.B(-8, 0.3)], C.acc, 0.25, -0.35);
      k.slab([k.B(-18.5, 0.52), k.B(-8, 0.52), k.B(-8, -0.3), k.B(-17, -0.26)], C.top, -0.8, 0.1);
      k.slab([k.B(-8, 0.52), k.B(-4, 0.52), k.B(-3, 0.84), k.B(14, 0.84), k.B(15.5, 0.52), k.B(19, 0.52), k.B(18, -0.24), k.B(-8, -0.3)], C.top, 0.25, -0.1);
    });
    k.line(k.B(0, 0.82), k.B(-3, 1.04), 3.4, k.dark(C.top, 0.8)); k.line(k.B(11, 0.82), k.B(10, 1.04), 3.4, k.dark(C.top, 0.8));
    if (k.q) { k.ball(k.B(0, 0.8), 1.8, C.shoe, { g: 160 }); k.ball(k.B(11, 0.8), 1.8, C.shoe, { g: 160 }); }
    k.slab([k.B(0, 0.32), k.B(13, 0.32), k.B(12, -0.02), k.B(1, -0.02)], k.dark(C.top, 0.6), 0.25, 0); k.slab([k.B(1.4, 0.26), k.B(11.6, 0.26), k.B(10.8, 0.03), k.B(2.2, 0.03)], C.top, 0.25, -0.1);
    k.egg(k.B(8, 0.56), 4.6, 3.4, -20, C.glove, { g: 60 }); k.egg(k.B(-9, 0.14), 3.6, 4.4, 0, '#ffffff'); if (k.q) k.ball(k.B(-3, 0.02), 2, C.acc);
    // wild hair dipped in paint, a square head and big square frames
    var sway = Math.sin(k.t / 240) * 4, tips = [C.glove, C.top, C.acc];
    k.tube(k.B(1, 1), k.H(0, -4), 11, 11, C.skinD);
    [[-128, 9], [-98, 13], [-68, 11], [-38, 14.5], [-10, 12.5], [18, 14], [44, 9.5]].forEach(function (h, j) {
      var a = (h[0] + sway * (j % 2 ? 1 : -0.6)) * Math.PI / 180, x = Math.sin(a), y = Math.cos(a), r = 5 + h[1];
      k.tube(k.H(x * 4 - 1, 2 + y * 4), k.H(x * (r - 3.4) - 1, 2 + y * (r - 3.4)), 11, 5.6, '#2c1836', { ends: 0 }); k.tube(k.H(x * (r - 4) - 1, 2 + y * (r - 4)), k.H(x * r - 1, 2 + y * r), 6, 2.4, tips[j % 3], { g: 90, ends: 0 });
    });
    k.over(function () { k.tube(k.H(-2.4, 1), k.H(2.6, 1), 17, 17, C.skin); k.tube(k.H(-1, -3.4), k.H(3, -3.4), 12, 12, C.skin); });
    k.tube(k.H(-3.5, 6.6), k.H(3.8, 6.6), 7, 6, '#2c1836');
    k.ball(k.H(-4.6, 0), 2.6, C.skinD);
    eye(k, 8, 1.2, false); eye(k, 0.4, 1.2, true); k.line(k.H(5.6, 4.6), k.H(5.6, -2.4), 1, k.dark(C.acc, 0.45));
    var m = k.mood, M = function (a, c, d, e, w, col) { k.line(k.H(a, c), k.H(d, e), w, col || C.out); };
    if (m === 'win') { k.shape([k.H(1, -4.4), k.H(7.4, -4.4), k.H(6, -7.6), k.H(3, -7.8)], C.out); M(2.6, -5, 6, -5, 1.8, '#ffffff'); }
    else if (m === 'fight') M(2.6, -5.6, 6.8, -5, 1.8);
    else { k.glow(k.H(4.4, -5.8), 2.6, C.out); k.glow(k.H(4.4, -6.3), 1.3, '#ff7a8a'); }
    if (k.move === 'stumble' && k.key >= 3) { k.egg(k.H(2, 1.6), 7, 5.4, 20, C.glove, { g: 170 }); k.tube(k.H(0, 0), k.H(-0.6, -6), 3.4, 2.6, C.glove, { g: 170 }); k.tube(k.H(5, 0), k.H(5.2, -4), 3, 2, C.glove, { g: 170 }); }
    if (!b.back) k.over(function () { drawBrush(k, b); });
    k.over(function () { arm(k, sF, hF, true); });
  }

  /* ---------- paint in the air ---------- */
  function bar(c, x, y, w, h) { c.fillRect(Math.round(x - w / 2), Math.round(y - h / 2), Math.round(w), Math.round(h)); }
  // the shield: a sign with a plus on one half and a minus on the other; p: how much of it is painted so far
  function shield(D, x, y, face, f, p, s) {
    var c = D.cx, w = 13 * s, h = 19 * s, C = f.col;
    c.save(); c.translate(x, y); c.transform(1, face * 0.14, 0, 1, 0, 0); D.glow(0, 0, 34 * s, C.top, 0.55 * p);
    c.save(); c.beginPath(); c.rect(-w - 3, -h - 3, w * 2 + 6, (h * 2 + 6) * p); c.clip();
    c.fillStyle = '#ffffff'; c.fillRect(-w - 2.5, -h - 2.5, w * 2 + 5, h * 2 + 5);
    c.fillStyle = C.topD; c.fillRect(-w, -h, w * 2, h); c.fillStyle = '#8a2468'; c.fillRect(-w, 0, w * 2, h);
    c.fillStyle = C.top; bar(c, 0, -h / 2, 14 * s, 4.4 * s); bar(c, 0, -h / 2, 4.4 * s, 14 * s); c.fillStyle = C.glove; bar(c, 0, h / 2, 14 * s, 4.4 * s);
    c.fillStyle = '#ffffff'; c.fillRect(-w, -1, w * 2, 2); c.restore(); c.restore();
  }
  // a broad curved stroke of wet paint round the shoulders, from angle a0 to a1 (radians, clockwise on screen, facing right)
  function stroke(S, f, col, a0, a1) {
    var x = f.x, y = f.pts.chest[1] + 6, d = f.face;
    S.own(360, function (D, g) {
      var c = D.cx, p = Math.min(1, 0.7 + g * 6), e = a0 + (a1 - a0) * p, i, a, ccw = a1 < a0;
      c.translate(x, y); c.scale(d, 1); c.globalAlpha = g < 0.55 ? 0.95 : (1 - g) / 0.45; c.lineCap = 'round';
      [[56, 13, D.dark(col, 0.7)], [56, 10, col], [60, 2, '#ffffff'], [51, 1.5, D.mix(col, '#ffffff', 0.5)]].forEach(function (r) { c.strokeStyle = r[2]; c.lineWidth = r[1] * (1 - g * 0.4); c.beginPath(); c.arc(0, 0, r[0], a0 + (ccw ? -0.1 : 0.1) * (60 - r[0]) / 8, e, ccw); c.stroke(); });
      c.fillStyle = col; for (i = 0; i < 5; i++) { a = a0 + (a1 - a0) * (i + 0.5) / 5; if (i / 5 < p) { c.fillRect(Math.cos(a) * 56 - 1.5, Math.sin(a) * 56, 3, 7 + g * (10 + i % 3 * 7)); } }
    });
  }
  function blob(S, x, y, cols, big) {
    var bits = [], i; for (i = 0; i < 9; i++) bits.push([i * 0.7 + S.rnd(-0.2, 0.2), S.rnd(0.7, 1.25), S.rnd(2.5, 5)]);
    S.own(480, function (D, g) {
      var c = D.cx, r = big * (1 - Math.pow(1 - Math.min(1, g * 4), 3)); c.globalAlpha = g < 0.5 ? 1 : (1 - g) * 2;
      bits.forEach(function (b, j) { var X = x + Math.cos(b[0]) * r * b[1], Y = y + Math.sin(b[0]) * r * b[1] * 0.9 + g * g * 14; c.strokeStyle = c.fillStyle = cols[j % cols.length]; c.lineWidth = b[2]; c.beginPath(); c.moveTo(x + Math.cos(b[0]) * r * 0.45, y + Math.sin(b[0]) * r * 0.4); c.lineTo(X, Y); c.stroke(); c.beginPath(); c.arc(X, Y, b[2], 0, 7); c.fill(); });
    });
  }
  // a giant painted plus or minus, p of it done
  function sign(D, x, y, s, plus, col, p) {
    var c = D.cx, w = 104 * s, h = 32 * s, p1 = Math.min(1, plus ? p * 2 : p), p2 = plus ? clamp(p * 2 - 1, 0, 1) : 0, i;
    function band(horizontal, q) {
      if (q <= 0) return;
      c.save(); c.translate(x, y); if (!horizontal) c.rotate(Math.PI / 2); c.scale(1, 1);
      c.fillStyle = '#ffffff'; c.fillRect(-w / 2 - 3, -h / 2 - 3, w * q + 6, h + 6); c.restore();
    }
    function fill(horizontal, q) {
      if (q <= 0) return;
      c.save(); c.translate(x, y); if (!horizontal) c.rotate(Math.PI / 2);
      c.fillStyle = col; c.fillRect(-w / 2, -h / 2, w * q, h);
      c.fillStyle = D.mix(col, '#ffffff', 0.45); for (i = 0; i < 3; i++) c.fillRect(-w / 2 + 6 + i * 7, -h / 2 + 4 + i * h / 3.4, Math.max(0, w * q - 14 - i * 11), 1.6);
      c.fillStyle = col; for (i = 0; i < 4; i++) c.fillRect(-w / 2 + w * q - 1, -h / 2 + i * h / 4, 5 + (i * 5) % 7, h / 5); // ragged bristle ends
      c.restore();
    }
    D.glow(x, y, 78 * s, col, 0.5 * p1);
    band(true, p1); band(false, p2); fill(true, p1); fill(false, p2);
  }
  F.art = {
    draw: draw,
    fx: {
      strokeUp: function (S, f) { stroke(S, f, f.col.glove, 2.5, -0.5); },
      strokeDown: function (S, f) { stroke(S, f, f.col.top, -2.6, 0.5); },
      splat: function (S, f, foe) { blob(S, foe.x - f.face * 4, S.GY - 42, [f.col.glove, f.col.top, f.col.acc], 34); S.dust(foe.x, 6); },
      drip: function (S, f, foe) { blob(S, foe.x - f.face * 14, S.GY - 54, [f.col.glove], 9); },
      // the shield, now in front of the opponent it caught, gives and glows (it stops with the move)
      'catch': function (S, f) {
        var K = f.keys; S.own(220, function (D, g) { var h = f.pts.hF; if (f.keys === K && f.ki <= 3) shield(D, h[0] + f.face * 5, h[1], f.face, f, 1, 1.2 + Math.max(0, 0.35 - g * 1.4)); });
      },
      // the shield springs away with the opponent and bursts into paint
      fling: function (S, f, foe) {
        var x = f.pts.hF[0], y = f.pts.hF[1], d = f.face;
        S.own(300, function (D, g) { D.cx.globalAlpha = 1 - g * g; shield(D, x + d * (8 + g * 52), y, d, f, 1, 1 + g * 0.5); });
        blob(S, x + d * 12, y, [f.col.top, f.col.glove, '#ffffff'], 20);
      },
      // plus and minus meet on the opponent and cancel: one big 0 is left
      pair: function (S, f, foe) {
        var i, a, col = [f.col.top, f.col.glove, '#ffffff'];
        S.ring(foe.x); S.dust(foe.x, 8);
        for (i = 0; i < 18; i++) { a = i / 18 * 6.283; S.add({ k: 'sq', x: foe.x, y: S.GY - 50, vx: Math.cos(a) * 0.16, vy: Math.sin(a) * 0.13 - 0.05, g: 0.0003, life: 560, max: 560, col: col[i % 3], sz: 3 }); }
        S.own(860, function (D, g) {
          var c = D.cx, q = 1 - Math.pow(1 - Math.min(1, g * 4), 3), y = S.GY - 54; c.globalAlpha = g < 0.7 ? 1 : (1 - g) / 0.3;
          D.glow(foe.x, y, 90, f.col.acc, 0.8 * (1 - g));
          [[17, '#140c1c'], [13, f.col.acc], [3, '#ffffff']].forEach(function (r) { c.strokeStyle = r[1]; c.lineWidth = r[0]; c.beginPath(); c.ellipse(foe.x, y, 34 * q + 1, 50 * q + 1, 0, 0, 7); c.stroke(); });
        });
      }
    },
    // a winner stands in front of a perfect painted circle
    under: function (D, f, t) {
      if (!f.win || !f.keys) return;
      var c = D.cx, x = f.x, y = D.GY - 58; if (f.keys[0].mv !== 'victory') return;
      [[11, '#ffffff'], [8, f.col.glove]].forEach(function (r) { c.strokeStyle = r[1]; c.lineWidth = r[0]; c.beginPath(); c.arc(x, y, 55, 0, 6.283); c.stroke(); });
      c.strokeStyle = f.col.top; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 47, 0.4, 5.6); c.stroke();
    },
    over: function (D, f) {
      var K = f.keys && f.keys[f.ki], m = K && K.mv, h = f.pts.hF, u = K ? Math.min(1, f.kt / K.t) : 0;
      if (!h) return;
      if (!K && f.hold && !f.down) shield(D, h[0] + f.face * 13, h[1] - 2, f.face, f, 1, 1.15);
      else if (m === 'block' && f.ki < 2) shield(D, h[0] + f.face * 13, h[1] - 2, f.face, f, f.ki ? 1 : u, 1.15);
      else if (m === 'medium' && f.ki < 2) shield(D, h[0] + f.face * (f.ki ? 7 : 12), h[1], f.face, f, f.ki ? 1 : u, 1.2);
    },
    // the special's backdrop: a wall of wet paint, cool on one side and warm on the other, with the giant plus and minus on it
    backdrop: function (D, t, f) {
      var c = D.cx, W = D.W, C = f.col, K = f.keys && f.keys[f.ki], i, u = K ? Math.min(1, f.kt / K.t) : 0, n = f.ki, x = [98, 296], y = [76, 58], foe = f.foe ? f.foe.x : W / 2, e = 0;
      var cool = D.dark(C.topD, 0.8), warm = '#8a2468';
      for (i = 0; i < 9; i++) { // broad strokes with ragged ends meeting in the middle
        c.fillStyle = i % 2 ? cool : D.dark(cool, 0.8); c.fillRect(-90, i * 20 - 24, 90 + W / 2 + (i * 37 % 29) - 14, 21);
        c.fillStyle = i % 2 ? warm : D.dark(warm, 0.8); c.fillRect(W / 2 + (i * 37 % 29) - 14, i * 20 - 24, W / 2 + 90, 21);
      }
      for (i = 0; i < 12; i++) { c.fillStyle = i < 6 ? cool : warm; c.fillRect(i * 34 + 4, 154, 6, 6 + i * 7 % 17); } // drips
      if (n >= 5) return;
      if (n === 4) e = u * u * u;
      var rise = n === 3 ? Math.sin(u * 1.57) * 8 : n === 4 ? 8 : 0, s = 0.78 - 0.1 * e;
      if (n >= 1) sign(D, lerp(x[0] - rise, foe - 14, e), lerp(y[0], D.GY - 58, e), s, true, C.top, n === 1 ? u : 1);
      if (n >= 2) sign(D, lerp(x[1] + rise, foe + 14, e), lerp(y[1], D.GY - 58, e), s, false, C.glove, n === 2 ? u : 1);
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).vee = F;
})(this);
