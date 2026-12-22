/* Integer Fighters: Moss Mere. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "moss",
    cpu: false,
    name: "Moss Mere",
    title: "the Pond Tortoise",
    special: "RIPPLE COUNT",
    dance: ["right", "down", "left", "up"],
    style: "Wall",
    build: { shoulders: 1.2, hips: 1.5, belly: 0.75, chest: 0, neck: 0.8 },
    len: { th: 11, sh: 11, tor: 22, neck: 2, head: 8, ua: 11, fa: 11, foot: 6 },
    w: { th: 10, sh: 9, ua: 7, fa: 7, tor: 19, glove: 4.4 },
    col: { out: "#140c1c", skin: "#a8c878", skinD: "#55723d", top: "#47cf85", topD: "#095038", leg: "#153b31", legD: "#140c1c", shoe: "#ffdf83", glove: "#d7fa8a", hair: "#140c1c", acc: "#ffd969" },
    features: { hair: { style: "none" }, headwear: { style: "none" }, trail: { style: "shell" }, torso: { style: "vest" } },
    po: {
      st1: { lean: 18, head: -10, aF: [62, 78], aB: [54, 88], lF: [50, -70], lB: [-40, -36], air: 0, rot: 0, sx: 0 },
      st2: { lean: 21, head: -12, aF: [64, 74], aB: [56, 84], lF: [54, -78], lB: [-44, -42], air: 0, rot: 0, sx: 0 },
      dash: { lean: 34, head: -14, aF: [80, 110], aB: [40, 100], lF: [62, -70], lB: [-48, -24], air: 0, rot: 0, sx: 0 },
      hit: { lean: -24, head: -26, aF: [10, 60], aB: [-10, 50], lF: [44, -50], lB: [-40, -20], air: 0, rot: 0, sx: -6 },
      block: { lean: 46, head: 12, aF: [60, 140], aB: [50, 146], lF: [56, -90], lB: [-30, -60], air: 0, rot: 0, sx: 0 },
      cheer: { lean: 6, head: -6, aF: [150, 10], aB: [140, 14], lF: [50, -60], lB: [-40, -30], air: 3, rot: 0, sx: 0 },
      cheer2: { lean: 2, head: -6, aF: [130, 40], aB: [140, 30], lF: [50, -60], lB: [-40, -30], air: 0, rot: 0, sx: 0 },
      hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
      mossPeek: { lean: 20, head: -10, aF: [70, 100], aB: [76, 120], lF: [50, -66], lB: [-42, -34], air: 0, rot: 0, sx: 0 },
      mossJab: { lean: 30, head: -12, aF: [88, 4], aB: [72, 124], lF: [56, -60], lB: [-46, -24], air: 0, rot: 0, sx: 10 },
      mossShut: { lean: 50, head: 24, aF: [50, 140], aB: [44, 144], lF: [60, -100], lB: [-26, -70], air: 0, rot: 0, sx: -4 },
      mossDuck: { lean: 40, head: -10, aF: [60, 60], aB: [30, 70], lF: [70, -120], lB: [-30, -90], air: 0, rot: 0, sx: 0 },
      mossSweep: { lean: 44, head: -10, aF: [40, 40], aB: [-30, 60], lF: [72, 10], lB: [-60, -60], air: 0, rot: 0, sx: 6 },
      mossCoil: { lean: 40, head: 10, aF: [50, 130], aB: [40, 130], lF: [70, -120], lB: [-20, -100], air: 0, rot: 0, sx: 0 },
      mossCurl: { lean: 50, head: 24, aF: [60, 140], aB: [50, 140], lF: [110, -150], lB: [100, -150], air: 40, rot: 90, sx: 0 },
      mossRoll: { lean: 50, head: 24, aF: [60, 140], aB: [50, 140], lF: [110, -150], lB: [100, -150], air: 44, rot: 200, sx: 16 },
      mossRoll2: { lean: 50, head: 24, aF: [60, 140], aB: [50, 140], lF: [110, -150], lB: [100, -150], air: 40, rot: 300, sx: 0 },
      mossLandH: { lean: 21, head: -12, aF: [64, 74], aB: [56, 84], lF: [54, -78], lB: [-44, -42], air: 0, rot: 360, sx: 0 },
      mossHome: { lean: 18, head: -10, aF: [62, 78], aB: [54, 88], lF: [50, -70], lB: [-40, -36], air: 0, rot: 360, sx: 0 },
      mossRock: { lean: -30, head: -10, aF: [60, 90], aB: [50, 90], lF: [100, -60], lB: [80, -60], air: 0, rot: -50, sx: 0 },
      mossBounce: { lean: 10, head: 10, aF: [60, 120], aB: [50, 120], lF: [100, -120], lB: [90, -120], air: 26, rot: -20, sx: 0 },
      mossKickUp: { lean: -20, head: -10, aF: [100, 40], aB: [-40, 60], lF: [120, -10], lB: [100, -20], air: 52, rot: 0, sx: 12 },
      mossFall: { lean: 10, head: -6, aF: [80, 90], aB: [60, 100], lF: [60, -90], lB: [-20, -60], air: 20, rot: 0, sx: 0 },
      mossKickC: { lean: -20, head: -10, aF: [100, 40], aB: [-40, 60], lF: [96, -6], lB: [40, -80], air: 30, rot: 360, sx: 0 },
      mossLandC: { lean: 21, head: -12, aF: [64, 74], aB: [56, 84], lF: [54, -78], lB: [-44, -42], air: 0, rot: 360, sx: 0 },
      mossBall: { lean: 60, head: 30, aF: [60, 140], aB: [50, 140], lF: [120, -150], lB: [110, -150], air: 0, rot: 0, sx: 0 },
      mossSpin1: { lean: 60, head: 30, aF: [60, 140], aB: [50, 140], lF: [120, -150], lB: [110, -150], air: 0, rot: 180, sx: 0 },
      mossSpin2: { lean: 60, head: 30, aF: [60, 140], aB: [50, 140], lF: [120, -150], lB: [110, -150], air: 0, rot: 360, sx: 0 },
      mossSpin3: { lean: 60, head: 30, aF: [60, 140], aB: [50, 140], lF: [120, -150], lB: [110, -150], air: 0, rot: 540, sx: 20 },
      mossSpin4: { lean: 60, head: 30, aF: [60, 140], aB: [50, 140], lF: [120, -150], lB: [110, -150], air: 0, rot: 720, sx: 0 },
      mossPopW: { lean: 40, head: 10, aF: [40, 120], aB: [30, 120], lF: [70, -120], lB: [-20, -100], air: 0, rot: 720, sx: 0 },
      mossPop: { lean: -6, head: -16, aF: [150, 10], aB: [140, 16], lF: [20, -30], lB: [-20, -40], air: 52, rot: 720, sx: 10 },
      mossHomeS: { lean: 18, head: -10, aF: [62, 78], aB: [54, 88], lF: [50, -70], lB: [-40, -36], air: 0, rot: 720, sx: 0 },
      mossFallS: { lean: 20, head: -10, aF: [70, 80], aB: [60, 90], lF: [60, -100], lB: [-30, -70], air: 0, rot: 720, sx: 0 },
      mossNod: { lean: 44, head: 30, aF: [40, 130], aB: [30, 130], lF: [56, -84], lB: [-34, -50], air: 0, rot: 0, sx: 0 },
      mossStart: { lean: -10, head: -20, aF: [120, 60], aB: [110, 70], lF: [40, -50], lB: [-40, -30], air: 6, rot: 0, sx: 0 },
      mossKnock1: { lean: 20, head: -4, aF: [86, 118], aB: [-100, 60], lF: [52, -72], lB: [-40, -36], air: 0, rot: 0, sx: 0 },
      mossKnock2: { lean: 20, head: -4, aF: [86, 118], aB: [-80, 90], lF: [52, -72], lB: [-40, -36], air: 0, rot: 0, sx: 0 },
      mossStretch: { lean: -6, head: -10, aF: [170, 10], aB: [160, 14], lF: [40, -40], lB: [-40, -20], air: 2, rot: 0, sx: 0 },
      mossSettle: { lean: 30, head: 16, aF: [60, 120], aB: [50, 126], lF: [56, -90], lB: [-34, -56], air: 0, rot: 0, sx: 0 }
    },
    moves: {
      light: [
        { p: "mossPeek", t: 110, e: "io" },
        { p: "mossJab", t: 50, dx: 4, hit: "hF" },
        { p: "mossJab", t: 90 },
        { p: "st1", t: 150, e: "io" }
      ],
      medium: [
        { p: "mossDuck", t: 140, e: "io" },
        { p: "mossSweep", t: 60, dx: 14, hit: "tF" },
        { p: "mossSweep", t: 120 },
        { p: "st1", t: 180, e: "io" }
      ],
      heavy: [
        { p: "mossCoil", t: 110, e: "io" },
        { p: "mossCurl", t: 120, e: "out", dx: 12 },
        { p: "mossRoll", t: 60, dx: 18, hit: "hip", push: 12 },
        { p: "mossRoll2", t: 110, e: "lin" },
        { p: "mossLandH", t: 90, e: "in", fx: "dust" },
        { p: "mossHome", t: 110, e: "io" }
      ],
      launcher: [
        { p: "mossRock", t: 150, e: "io" },
        { p: "mossBounce", t: 140, e: "out", dx: 8 },
        { p: "mossKickUp", t: 60, dx: 6, hit: "tF", knock: true },
        { p: "mossKickUp", t: 90 },
        { p: "mossFall", t: 110, e: "in" },
        { p: "st1", t: 150, e: "io" }
      ],
      blocked: [
        { p: "mossPeek", t: 110, e: "io" },
        { p: "mossJab", t: 50, dx: 4, hit: "hF" },
        { p: "mossShut", t: 190 },
        { p: "st1", t: 150, e: "io" }
      ],
      chain: [
        { p: "mossPeek", t: 90, e: "io" },
        { p: "mossJab", t: 50, dx: 4, hit: "hF", push: 1 },
        { p: "mossJab", t: 30 },
        { p: "mossDuck", t: 60 },
        { p: "mossSweep", t: 50, dx: 12, hit: "tF", push: 1 },
        { p: "mossSweep", t: 30 },
        { p: "mossCurl", t: 100, e: "out", dx: 10 },
        { p: "mossRoll", t: 50, dx: 14, hit: "hip", push: 1 },
        { p: "mossRoll2", t: 70, e: "lin" },
        { p: "mossKickC", t: 50, dx: -8, hit: "tF", knock: true },
        { p: "mossKickC", t: 40 },
        { p: "mossLandC", t: 120, e: "in", fx: "dust" },
        { p: "mossHome", t: 360, e: "io" }
      ],
      special: [
        { p: "mossShut", t: 160, e: "io" },
        { p: "mossSpin1", t: 120, e: "lin", dx: 14, fx: "ring" },
        { p: "mossSpin2", t: 120, e: "lin", dx: 14, fx: "dust" },
        { p: "mossSpin3", t: 100, e: "lin", dx: 12, hit: "hip", push: 1, fx: "ring" },
        { p: "mossSpin4", t: 100, e: "lin", dx: 2 },
        { p: "mossPopW", t: 80, e: "io" },
        { p: "mossPop", t: 70, e: "out", hit: "hF", knock: true, fx: "ring" },
        { p: "mossPop", t: 150 },
        { p: "mossFallS", t: 120, e: "in", fx: "dust" },
        { p: "mossHomeS", t: 280, e: "io" }
      ],
      stumble: [
        { p: "mossNod", t: 300 },
        { p: "mossNod", t: 260 },
        { p: "mossStart", t: 160 },
        { p: "st2", t: 260 },
        { p: "st1", t: 220, e: "io" }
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
        { p: "mossKnock1", t: 150 },
        { p: "mossKnock2", t: 120 },
        { p: "mossKnock1", t: 120 },
        { p: "mossKnock2", t: 120 },
        { p: "st1", t: 180 }
      ],
      victory: [
        { p: "mossStretch", t: 300, e: "io" },
        { p: "mossSettle", t: 300, e: "io" }
      ]
    },
    reach: {
      light: 48,
      medium: 48,
      heavy: 48,
      launcher: 48,
      blocked: 48,
      chain: 48,
      special: 60,
      stumble: 55
    },
    effects: {
      special: ["ring", "dust"]
    },
    lines: {
      intro: ["Moss is awake!", "Still water at the ponds."],
      medium: ["Moss sweeps low.", "A neat tap from Moss."],
      heavy: ["The shell rolls in!", "A big splash at the bank!"],
      launcher: ["Up above the reeds!", "Moss bounces off the shell!"],
      chain: ["Four ripples reach the edge.", "Moss keeps count."],
      special: ["Moss spins across the pond!", "See those circles grow!"],
      stumble: ["A little rest helps.", "Eyes open again.", "Take your time."],
      blocked: ["The surface stays still.", "The guard holds steady."],
      victory: ["Time for a nap!", "Peace and quiet!"],
      taunt: ["Count the ripples?", "Quiet enough?", "Room for two?"]
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).moss = F;
})(this);
