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
    col: { out: "#140c1c", skin: "#f1c8a0", skinD: "#b37d55", top: "#ff9eb0", topD: "#a24a64", leg: "#3b3046", legD: "#140c1c", shoe: "#ffd98a", glove: "#b3a99b", hair: "#140c1c", acc: "#ffe07a", trim: "#5f564e" },
    features: { hair: { style: "bun" }, headwear: { style: "band" }, trail: { style: "none" }, torso: { style: "bib" }, gloves: { style: "stone" } },
    po: {
      st1: { lean: 10, head: -6, aF: [62, 82], aB: [50, 88], lF: [42, -42], lB: [-38, -18], air: 0, rot: 0, sx: 0 },
      st2: { lean: 14, head: -6, aF: [69, 71], aB: [50, 88], lF: [48, -58], lB: [-43, -25], air: 0, rot: 0, sx: 0 },
      dash: { lean: 25, head: -6, aF: [62, 82], aB: [2, 65], lF: [56, -67], lB: [-47, -22], air: 0, rot: 0, sx: 0 },
      hit: { lean: -27, head: -18, aF: [0, 48], aB: [-6, 42], lF: [42, -42], lB: [-38, -18], air: 0, rot: 0, sx: -7 },
      cheer: { lean: 4, head: 2, aF: [100, 120], aB: [80, 130], lF: [42, -42], lB: [-38, -18], air: 3, rot: 0, sx: 0 },
      cheer2: { lean: -2, head: 4, aF: [170, 10], aB: [80, 130], lF: [42, -42], lB: [-38, -18], air: 0, rot: 0, sx: 0 },
      hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
      cassF: { lean: 30, head: -15, aF: [45, 0], aB: [50, 88], lF: [42, -42], lB: [-38, -18], air: 0, rot: 0, sx: 16.14 },
      cassB: { lean: 30, head: -15, aF: [62, 82], aB: [75, 0], lF: [42, -42], lB: [-38, -18], air: 0, rot: 0, sx: 16.14 },
      cassK: { lean: 30, head: -15, aF: [62, 82], aB: [50, 88], lF: [96, -6], lB: [-9, 0], air: 0, rot: 0, sx: 21.64 },
      cassR: { lean: 30, head: -15, aF: [62, 82], aB: [50, 88], lF: [-9, 0], lB: [96, -6], air: 0, rot: 0, sx: 21.64 },
      cassU: { lean: 30, head: -15, aF: [62, 82], aB: [50, 88], lF: [111, -6], lB: [-18, -15], air: 46, rot: 0, sx: 25.82 },
      cassV: { lean: 30, head: -15, aF: [62, 82], aB: [50, 88], lF: [-18, -15], lB: [111, -6], air: 6, rot: 0, sx: 25.82 },
      cassRise: { lean: 30, head: -15, aF: [62, 82], aB: [50, 88], lF: [70, -100], lB: [-18, -15], air: 37, rot: 0, sx: 25.82 },
      cassLift: { lean: 18, head: 22, aF: [-30, 60], aB: [-55, 44], lF: [56, -96], lB: [-20, -66], air: 40, rot: 60, sx: 0 },
      cassTuck: { lean: 18, head: 22, aF: [-30, 60], aB: [-55, 44], lF: [56, -96], lB: [-20, -66], air: 44, rot: 300, sx: 0 },
      cassSpun: { lean: 30, head: -15, aF: [62, 82], aB: [50, 88], lF: [-9, 0], lB: [96, -6], air: 18, rot: 360, sx: 21.64 },
      cassFly: { lean: 30, head: -15, aF: [62, 82], aB: [50, 88], lF: [111, -6], lB: [-18, -15], air: 22, rot: 360, sx: 25.82 },
      cassHome: { lean: 10, head: -6, aF: [62, 82], aB: [50, 88], lF: [42, -42], lB: [-38, -18], air: 0, rot: 360, sx: 0 },
      raise: { lean: -4, head: 6, aF: [168, 14], aB: [160, 20], lF: [42, -42], lB: [-38, -18], air: 0, rot: 0, sx: 0 },
      stomp: { lean: 30, head: -10, aF: [60, 40], aB: [50, 40], lF: [44, -44], lB: [-40, -20], air: 0, rot: 0, sx: 4 },
      surge: { lean: 34, head: -14, aF: [50, 10], aB: [40, 20], lF: [62, -100], lB: [-26, -70], air: 22, rot: 0, sx: 12 },
      shove: { lean: 30, head: -15, aF: [45, 0], aB: [45, 0], lF: [62, -96], lB: [-26, -70], air: 18, rot: 0, sx: 16.14 }
    },
    moves: {
      light: [
        { p: "crossW", t: 208, e: "io" },
        { p: "cassB", t: 35, dx: 2, hit: "hB" },
        { p: "cassB", t: 92 },
        { p: "st1", t: 65, e: "io" }
      ],
      medium: [
        { p: "crouch", t: 260, e: "io" },
        { p: "cassF", t: 35, dx: 2, hit: "hF" },
        { p: "cassF", t: 115 },
        { p: "st1", t: 90, e: "io" }
      ],
      heavy: [
        { p: "cassLift", t: 140, e: "out" },
        { p: "cassTuck", t: 170, e: "lin" },
        { p: "cassSpun", t: 35, dx: 2, hit: "tB", push: 12 },
        { p: "cassSpun", t: 90 },
        { p: "cassHome", t: 165, e: "in" }
      ],
      launcher: [
        { p: "upW", t: 180, e: "io" },
        { p: "cassRise", t: 150, e: "out" },
        { p: "cassU", t: 35, dx: 2, hit: "tF", knock: true },
        { p: "cassU", t: 70 },
        { p: "st1", t: 160, e: "in" },
        { p: "crouch", t: 60, e: "out" },
        { p: "st1", t: 45, e: "io" }
      ],
      blocked: [
        { p: "crossW", t: 260, e: "io" },
        { p: "cassB", t: 35, dx: 2, hit: "hB" },
        { p: "cassB", t: 115 },
        { p: "st1", t: 90, e: "io" }
      ],
      chain: [
        { p: "crossW", t: 360, e: "io" },
        { p: "cassB", t: 35, dx: 2, hit: "hB", push: 1 },
        { p: "cassB", t: 35 },
        { p: "crouch", t: 40 },
        { p: "cassF", t: 35, dx: 1, hit: "hF", push: 1 },
        { p: "cassF", t: 35 },
        { p: "block", t: 40 },
        { p: "cassR", t: 35, dx: 1, hit: "tB", push: 1 },
        { p: "cassR", t: 35 },
        { p: "cassLift", t: 90, e: "out" },
        { p: "cassTuck", t: 140, e: "lin" },
        { p: "cassFly", t: 35, dx: 1, hit: "tF", knock: true },
        { p: "cassFly", t: 40 },
        { p: "cassHome", t: 145, e: "in" }
      ],
      special: [
        { p: "raise", t: 300 },
        { p: "stomp", t: 160, dx: 6, fx: "dust" },
        { p: "surge", t: 120, e: "out", dx: 10 },
        { p: "shove", t: 55, dx: 2, hit: "hF", knock: true, fx: "bolts" },
        { p: "shove", t: 285 },
        { p: "st1", t: 380, e: "io" }
      ],
      stumble: [
        { p: "crossW", t: 220 },
        { p: "block", t: 230 },
        { p: "hop", t: 250 },
        { p: "st2", t: 300 },
        { p: "st1", t: 200, e: "io" }
      ],
      hit: [
        { p: "hit", t: 60 },
        { p: "hit", t: 110 },
        { p: "st1", t: 200, e: "io" }
      ],
      knockdown: [
        { p: "kdFly", t: 240, dx: -30 },
        { p: "kdLie", t: 170, e: "in", dx: -10, fx: "dust" },
        { p: "kdBounce", t: 110, dx: -4 },
        { p: "kdLie", t: 120 },
        { p: "crouch", t: 210 },
        { p: "st1", t: 170, e: "io" }
      ],
      block: [
        { p: "block", t: 120 },
        { p: "block", t: 520 },
        { p: "st1", t: 180 }
      ],
      taunt: [
        { p: "taunt1", t: 150 },
        { p: "taunt2", t: 120 },
        { p: "taunt1", t: 120 },
        { p: "taunt2", t: 120 },
        { p: "st1", t: 180 }
      ],
      victory: [
        { p: "cheer", t: 300, e: "io" },
        { p: "cheer2", t: 300, e: "io" }
      ]
    },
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
    effects: {
      special: ["dust", "bolts"]
    },
    lines: {
      intro: ["Cass rolls in from the quarry!", "Stand back, Rockbreaker on the sand."],
      medium: ["Cass chips away.", "A solid knock from Cass."],
      heavy: ["Cass breaks new ground!", "A heavy stone kick!"],
      launcher: ["Up like a loose boulder!", "Cass splits the rock."],
      chain: ["Four blows, one wall down!", "Cass digs through the chain."],
      special: ["Landslide!", "The whole hill comes down!"],
      stumble: ["A pebble in the boot.", "Dust off the gauntlets.", "Back to the rock face."],
      blocked: ["Rock meets a wall.", "That guard is solid too."],
      victory: ["Solid as bedrock!", "Another rock broken!"],
      taunt: ["Rock or paper?", "Bring a shovel?", "Feeling solid?"]
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).cass = F;
})(this);
