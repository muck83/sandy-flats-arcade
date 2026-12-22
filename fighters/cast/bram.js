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
    build: { shoulders: 1.85, hips: 0.8, belly: 0, chest: 1, neck: 1.8 },
    len: { th: 15, sh: 15, tor: 25, neck: 3, head: 8, ua: 13, fa: 12, foot: 6 },
    w: { th: 11, sh: 9, ua: 9, fa: 8, tor: 19, glove: 5 },
    col: { out: "#140c1c", skin: "#e9aa54", skinD: "#975222", top: "#ff5260", topD: "#871834", leg: "#481423", legD: "#140c1c", shoe: "#ffc960", glove: "#fff0bd", hair: "#140c1c", acc: "#ffd876" },
    features: { hair: { style: "mane" }, headwear: { style: "none" }, trail: { style: "tail" }, torso: { style: "bib" } },
    po: {
      st1: { lean: -6, head: 4, aF: [64, 96], aB: [56, 104], lF: [30, -28], lB: [-32, -14], air: 0, rot: 0, sx: 0 },
      st2: { lean: -9, head: 7, aF: [68, 90], aB: [60, 98], lF: [30, -30], lB: [-32, -16], air: 0, rot: 0, sx: 0 },
      dash: { lean: 20, head: -2, aF: [60, 90], aB: [10, 80], lF: [56, -66], lB: [-46, -22], air: 0, rot: 0, sx: 0 },
      hit: { lean: -28, head: -10, aF: [-10, 48], aB: [-20, 42], lF: [36, -36], lB: [-31, -18], air: 0, rot: 0, sx: -7 },
      block: { lean: 4, head: 6, aF: [96, 126], aB: [86, 134], lF: [34, -34], lB: [-32, -16], air: 0, rot: 0, sx: 0 },
      cheer: { lean: -6, head: 8, aF: [160, 10], aB: [150, 14], lF: [32, -30], lB: [-32, -14], air: 3, rot: 0, sx: 0 },
      cheer2: { lean: -2, head: 6, aF: [140, 40], aB: [150, 30], lF: [32, -30], lB: [-32, -14], air: 0, rot: 0, sx: 0 },
      hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
      bramClubW: { lean: -12, head: 6, aF: [175, 30], aB: [168, 36], lF: [32, -30], lB: [-34, -14], air: 0, rot: 0, sx: 0 },
      bramClub: { lean: 30, head: -10, aF: [62, 8], aB: [56, 14], lF: [50, -50], lB: [-42, -10], air: 0, rot: 0, sx: 8 },
      bramJar: { lean: -14, head: -8, aF: [124, 70], aB: [112, 80], lF: [30, -30], lB: [-36, -14], air: 0, rot: 0, sx: -4 },
      bramLoad: { lean: 6, head: 2, aF: [16, 110], aB: [40, 100], lF: [46, -74], lB: [-40, -34], air: 0, rot: 0, sx: 0 },
      bramCharge: { lean: 38, head: -14, aF: [8, 120], aB: [30, 110], lF: [64, -40], lB: [-62, -10], air: 0, rot: 0, sx: 16 },
      bramBack: { lean: -14, head: 10, aF: [40, 60], aB: [20, 70], lF: [40, -60], lB: [-20, -40], air: 10, rot: 0, sx: 0 },
      bramInhale: { lean: -22, head: 18, aF: [-40, 50], aB: [-54, 40], lF: [34, -30], lB: [-34, -14], air: 0, rot: 0, sx: 0 },
      bramRoar: { lean: 14, head: -18, aF: [104, -12], aB: [84, -10], lF: [56, -40], lB: [-50, -10], air: 0, rot: 0, sx: 4 },
      bramSquat: { lean: 26, head: -8, aF: [30, 60], aB: [20, 70], lF: [60, -110], lB: [-40, -80], air: 0, rot: 0, sx: 0 },
      bramRise: { lean: 16, head: -10, aF: [-30, 20], aB: [-40, 24], lF: [40, -70], lB: [-20, -50], air: 28, rot: 0, sx: 0 },
      bramHeave: { lean: 22, head: -14, aF: [30, 4], aB: [26, 6], lF: [20, -20], lB: [-20, -30], air: 48, rot: 0, sx: 6 },
      bramHeaveUp: { lean: -4, head: -16, aF: [150, 10], aB: [144, 14], lF: [24, -30], lB: [-24, -50], air: 52, rot: 0, sx: 6 },
      bramFall: { lean: 10, head: -6, aF: [80, 60], aB: [70, 70], lF: [44, -70], lB: [-30, -50], air: 20, rot: 0, sx: 0 },
      bramLeap: { lean: -8, head: 6, aF: [170, 20], aB: [162, 26], lF: [50, -90], lB: [-20, -60], air: 40, rot: 0, sx: 0 },
      bramDrop: { lean: 32, head: -10, aF: [70, 6], aB: [64, 10], lF: [50, -80], lB: [-30, -50], air: 20, rot: 0, sx: 6 },
      bramLand: { lean: 24, head: -8, aF: [50, 50], aB: [40, 60], lF: [60, -100], lB: [-46, -60], air: 0, rot: 0, sx: 0 },
      bramRoarW: { lean: -24, head: 20, aF: [-50, 40], aB: [-60, 30], lF: [36, -30], lB: [-36, -14], air: 0, rot: 0, sx: 0 },
      bramRoarS: { lean: 10, head: -20, aF: [110, -10], aB: [90, -10], lF: [56, -40], lB: [-52, -10], air: 0, rot: 0, sx: 0 },
      bramCrouchS: { lean: 30, head: -10, aF: [-30, 60], aB: [-40, 50], lF: [64, -120], lB: [-46, -80], air: 0, rot: 0, sx: 0 },
      bramSky: { lean: -10, head: 4, aF: [176, 10], aB: [170, 14], lF: [50, -100], lB: [-24, -70], air: 62, rot: 0, sx: 0 },
      bramSmashS: { lean: 40, head: -14, aF: [66, 4], aB: [60, 8], lF: [56, -90], lB: [-30, -60], air: 14, rot: 0, sx: 10 },
      bramLandS: { lean: 34, head: -12, aF: [40, 10], aB: [34, 14], lF: [64, -110], lB: [-40, -70], air: 0, rot: 0, sx: 8 },
      bramCough1: { lean: 24, head: 20, aF: [120, 120], aB: [20, 60], lF: [34, -30], lB: [-34, -14], air: 0, rot: 0, sx: 0 },
      bramCough2: { lean: 34, head: 26, aF: [130, 116], aB: [50, 70], lF: [40, -44], lB: [-30, -20], air: 0, rot: 0, sx: 0 },
      bramBeat1: { lean: -10, head: 10, aF: [70, 130], aB: [-20, 60], lF: [32, -30], lB: [-32, -14], air: 0, rot: 0, sx: 0 },
      bramBeat2: { lean: -10, head: 10, aF: [-20, 60], aB: [70, 130], lF: [32, -30], lB: [-32, -14], air: 0, rot: 0, sx: 0 },
      bramWin1: { lean: -12, head: 18, aF: [160, 30], aB: [150, 34], lF: [34, -30], lB: [-34, -14], air: 4, rot: 0, sx: 0 },
      bramWin2: { lean: -8, head: 6, aF: [100, 120], aB: [90, 126], lF: [36, -40], lB: [-36, -20], air: 0, rot: 0, sx: 0 }
    },
    moves: {
      light: [
        { p: "bramClubW", t: 130, e: "io" },
        { p: "bramClub", t: 60, dx: 2, hit: "hF" },
        { p: "bramClub", t: 110 },
        { p: "st1", t: 100, e: "io" }
      ],
      medium: [
        { p: "bramLoad", t: 140, e: "io" },
        { p: "bramCharge", t: 60, dx: 16, hit: "chest", push: 10 },
        { p: "bramCharge", t: 110 },
        { p: "st1", t: 190, e: "io" }
      ],
      heavy: [
        { p: "bramBack", t: 140, e: "io", dx: -26 },
        { p: "bramInhale", t: 120, e: "io", fx: "ring" },
        { p: "bramRoar", t: 180, hit: "tF", shot: "gust", push: 14 },
        { p: "bramRoar", t: 70 },
        { p: "st1", t: 90, e: "io" }
      ],
      launcher: [
        { p: "bramSquat", t: 130, e: "io" },
        { p: "bramRise", t: 130, e: "out", dx: 10 },
        { p: "bramHeave", t: 60, dx: 6, hit: "hF", knock: true },
        { p: "bramHeaveUp", t: 100, e: "out" },
        { p: "bramFall", t: 120, e: "in" },
        { p: "st1", t: 160, e: "io" }
      ],
      blocked: [
        { p: "bramClubW", t: 130, e: "io" },
        { p: "bramClub", t: 60, dx: 2, hit: "hF" },
        { p: "bramJar", t: 170 },
        { p: "st1", t: 140, e: "io" }
      ],
      chain: [
        { p: "bramClubW", t: 110, e: "io" },
        { p: "bramClub", t: 50, dx: 2, hit: "hF", push: 1 },
        { p: "bramClub", t: 30 },
        { p: "bramLoad", t: 60 },
        { p: "bramCharge", t: 50, dx: 13, hit: "chest", push: 1 },
        { p: "bramCharge", t: 30 },
        { p: "bramBack", t: 110, e: "io", dx: -26 },
        { p: "bramInhale", t: 60, fx: "ring" },
        { p: "bramRoar", t: 120, hit: "tF", shot: "gust", push: 1 },
        { p: "bramLeap", t: 140, e: "out", dx: 15 },
        { p: "bramDrop", t: 50, hit: "hF", knock: true },
        { p: "bramDrop", t: 40 },
        { p: "bramLand", t: 100, e: "in", fx: "dust" },
        { p: "st1", t: 150, e: "io" }
      ],
      special: [
        { p: "bramRoarW", t: 200, e: "io" },
        { p: "bramRoarS", t: 160, fx: "ring" },
        { p: "bramCrouchS", t: 120, e: "io" },
        { p: "bramSky", t: 240, e: "out", dx: 18 },
        { p: "bramSmashS", t: 90, e: "in", hit: "hF", knock: true, fx: "ring" },
        { p: "bramLandS", t: 130, e: "in", fx: "dust" },
        { p: "bramLandS", t: 150 },
        { p: "st1", t: 210, e: "io" }
      ],
      stumble: [
        { p: "bramCough1", t: 260 },
        { p: "bramCough2", t: 200 },
        { p: "bramCough1", t: 240 },
        { p: "st2", t: 280 },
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
        { p: "bramBeat1", t: 150 },
        { p: "bramBeat2", t: 120 },
        { p: "bramBeat1", t: 120 },
        { p: "bramBeat2", t: 120 },
        { p: "st1", t: 180 }
      ],
      victory: [
        { p: "bramWin1", t: 300, e: "io" },
        { p: "bramWin2", t: 300, e: "io" }
      ]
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
    effects: {
      special: ["ring", "dust"]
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
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).bram = F;
})(this);
