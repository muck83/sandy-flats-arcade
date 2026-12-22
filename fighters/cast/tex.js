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
    col: { out: "#140c1c", skin: "#b07048", skinD: "#774428", top: "#8fd0ff", topD: "#3d6b98", leg: "#3a2c26", legD: "#140c1c", shoe: "#9aa2b4", glove: "#ffd9a0", hair: "#140c1c", acc: "#ffcf4a", trim: "#a8673f" },
    features: { hair: { style: "crop" }, headwear: { style: "band" }, trail: { style: "none" }, torso: { style: "apron" }, boots: { style: "heavy" } },
    po: {
      st1: { lean: 2, head: -2, aF: [40, 104], aB: [28, 100], lF: [36, -34], lB: [-32, -18], air: 0, rot: 0, sx: 0 },
      st2: { lean: 6, head: -2, aF: [47, 93], aB: [28, 100], lF: [42, -50], lB: [-37, -25], air: 0, rot: 0, sx: 0 },
      dash: { lean: 17, head: -2, aF: [40, 104], aB: [-20, 65], lF: [56, -67], lB: [-47, -22], air: 0, rot: 0, sx: 0 },
      hit: { lean: -27, head: -14, aF: [-22, 48], aB: [-28, 42], lF: [36, -34], lB: [-32, -18], air: 0, rot: 0, sx: -7 },
      cheer: { lean: -4, head: 6, aF: [90, 90], aB: [-90, -90], lF: [36, -34], lB: [-32, -18], air: 3, rot: 0, sx: 0 },
      cheer2: { lean: -2, head: 4, aF: [96, 78], aB: [-96, -78], lF: [36, -34], lB: [-32, -18], air: 0, rot: 0, sx: 0 },
      hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
      texF: { lean: 30, head: -15, aF: [45, 0], aB: [28, 100], lF: [36, -34], lB: [-32, -18], air: 0, rot: 0, sx: 16.14 },
      texB: { lean: 30, head: -15, aF: [40, 104], aB: [75, 0], lF: [36, -34], lB: [-32, -18], air: 0, rot: 0, sx: 16.14 },
      texK: { lean: 30, head: -15, aF: [40, 104], aB: [28, 100], lF: [96, -6], lB: [-9, 0], air: 0, rot: 0, sx: 21.64 },
      texR: { lean: 30, head: -15, aF: [40, 104], aB: [28, 100], lF: [-9, 0], lB: [96, -6], air: 0, rot: 0, sx: 21.64 },
      texU: { lean: 30, head: -15, aF: [40, 104], aB: [28, 100], lF: [111, -6], lB: [-18, -15], air: 46, rot: 0, sx: 25.82 },
      texV: { lean: 30, head: -15, aF: [40, 104], aB: [28, 100], lF: [-18, -15], lB: [111, -6], air: 6, rot: 0, sx: 25.82 },
      texRise: { lean: 30, head: -15, aF: [40, 104], aB: [28, 100], lF: [70, -100], lB: [-18, -15], air: 37, rot: 0, sx: 25.82 },
      texHop: { lean: -6, head: -10, aF: [72, 138], aB: [64, 148], lF: [24, -38], lB: [-26, -26], air: 30, rot: 0, sx: 0 },
      texLift: { lean: 18, head: 22, aF: [-30, 60], aB: [-55, 44], lF: [56, -96], lB: [-20, -66], air: 40, rot: 60, sx: 0 },
      texTuck: { lean: 18, head: 22, aF: [-30, 60], aB: [-55, 44], lF: [56, -96], lB: [-20, -66], air: 44, rot: 300, sx: 0 },
      texFly: { lean: 30, head: -15, aF: [40, 104], aB: [28, 100], lF: [111, -6], lB: [-18, -15], air: 22, rot: 360, sx: 25.82 },
      texHome: { lean: 2, head: -2, aF: [40, 104], aB: [28, 100], lF: [36, -34], lB: [-32, -18], air: 0, rot: 360, sx: 0 },
      brace: { lean: 30, head: 10, aF: [-20, 60], aB: [-40, 50], lF: [56, -100], lB: [-24, -78], air: 0, rot: 0, sx: 0 },
      jump: { lean: 10, head: 10, aF: [150, 40], aB: [140, 50], lF: [50, -90], lB: [-10, -70], air: 44, rot: 0, sx: 0 },
      drop: { lean: 30, head: -15, aF: [40, 104], aB: [28, 100], lF: [96, -6], lB: [84, -12], air: 20, rot: 0, sx: 21.64 },
      plant: { lean: 26, head: -10, aF: [40, 104], aB: [28, 100], lF: [56, -100], lB: [-24, -78], air: 0, rot: 0, sx: 0 }
    },
    moves: {
      light: [
        { p: "crossW", t: 208, e: "io" },
        { p: "texF", t: 35, dx: 2, hit: "hF" },
        { p: "texF", t: 92 },
        { p: "st1", t: 65, e: "io" }
      ],
      medium: [
        { p: "dash", t: 260, e: "io" },
        { p: "texB", t: 35, dx: 2, hit: "hB" },
        { p: "texB", t: 115 },
        { p: "st1", t: 90, e: "io" }
      ],
      heavy: [
        { p: "texHop", t: 200, e: "out" },
        { p: "block", t: 112, e: "in" },
        { p: "texR", t: 35, dx: 2, hit: "tB", push: 12, fx: "dust" },
        { p: "texR", t: 138 },
        { p: "st1", t: 115, e: "io" }
      ],
      launcher: [
        { p: "upW", t: 180, e: "io" },
        { p: "texRise", t: 150, e: "out" },
        { p: "texU", t: 35, dx: 2, hit: "tF", knock: true },
        { p: "texU", t: 70 },
        { p: "st1", t: 160, e: "in" },
        { p: "crouch", t: 60, e: "out" },
        { p: "st1", t: 45, e: "io" }
      ],
      blocked: [
        { p: "crossW", t: 260, e: "io" },
        { p: "texF", t: 35, dx: 2, hit: "hF" },
        { p: "texF", t: 115 },
        { p: "st1", t: 90, e: "io" }
      ],
      chain: [
        { p: "crossW", t: 360, e: "io" },
        { p: "texF", t: 35, dx: 2, hit: "hF", push: 1 },
        { p: "texF", t: 35 },
        { p: "dash", t: 40 },
        { p: "texB", t: 35, dx: 1, hit: "hB", push: 1 },
        { p: "texB", t: 35 },
        { p: "crouch", t: 40 },
        { p: "texR", t: 35, dx: 1, hit: "tB", push: 1 },
        { p: "texR", t: 35 },
        { p: "texLift", t: 90, e: "out" },
        { p: "texTuck", t: 140, e: "lin" },
        { p: "texFly", t: 35, dx: 1, hit: "tF", knock: true },
        { p: "texFly", t: 40 },
        { p: "texHome", t: 145, e: "in" }
      ],
      special: [
        { p: "brace", t: 260 },
        { p: "jump", t: 230, e: "out", dx: 14 },
        { p: "drop", t: 100, dx: 6, hit: "tF", knock: true, fx: "bolts" },
        { p: "drop", t: 230 },
        { p: "plant", t: 160, e: "in", fx: "ring" },
        { p: "st1", t: 320, e: "io" }
      ],
      stumble: [
        { p: "taunt2", t: 220 },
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
      special: 68,
      stumble: 55
    },
    effects: {
      special: ["bolts", "ring"]
    },
    lines: {
      intro: ["Tex clocks in at the forge!", "The Ironworker steps up."],
      medium: ["Tex hammers it home.", "A clang from Tex!"],
      heavy: ["Tex stamps the anvil!", "Those boots mean business."],
      launcher: ["Up goes the hot iron!", "Tex strikes while it is hot."],
      chain: ["Four strikes on the anvil!", "Tex forges the whole chain."],
      special: ["Anvil drop!", "Both boots on the anvil!"],
      stumble: ["Tex wipes the soot off.", "Back to the forge.", "Let the iron cool."],
      blocked: ["Iron meets iron.", "The guard takes the heat."],
      victory: ["Built to last!", "Shift done, job done!"],
      taunt: ["Need a hand?", "Hot enough?", "Clock in?"]
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).tex = F;
})(this);
