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
    po: {
      st1: { lean: 2, head: -4, aF: [50, 130], aB: [36, 140], lF: [16, -20], lB: [-16, -14], air: 0, rot: 0, sx: 0 },
      st2: { lean: 3, head: -3, aF: [52, 128], aB: [38, 138], lF: [17, -22], lB: [-17, -16], air: 0, rot: 0, sx: 0 },
      dash: { lean: 18, head: -8, aF: [56, 120], aB: [40, 130], lF: [50, -60], lB: [-40, -24], air: 0, rot: 0, sx: 0 },
      hit: { lean: -26, head: -14, aF: [10, 60], aB: [-40, 50], lF: [20, -24], lB: [-20, -14], air: 0, rot: 0, sx: -6 },
      block: { lean: 0, head: -10, aF: [80, 140], aB: [70, 146], lF: [18, -24], lB: [-18, -16], air: 0, rot: 0, sx: 0 },
      cheer: { lean: 1, head: -2, aF: [151, 8], aB: [35, 10], lF: [20, -20], lB: [-20, -14], air: 3, rot: 0, sx: 0 },
      cheer2: { lean: -2, head: -2, aF: [129, 42], aB: [51, 23], lF: [20, -20], lB: [-20, -14], air: 0, rot: 0, sx: 0 },
      hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
      veeSlip: { lean: -10, head: 12, aF: [56, 120], aB: [40, 134], lF: [24, -30], lB: [-14, -18], air: 0, rot: 0, sx: 0 },
      veeJab: { lean: 12, head: -6, aF: [86, 2], aB: [40, 134], lF: [30, -24], lB: [-26, -10], air: 0, rot: 0, sx: 10 },
      veeOpen: { lean: -4, head: -4, aF: [80, 40], aB: [40, 130], lF: [20, -24], lB: [-20, -16], air: 0, rot: 0, sx: 0 },
      veeCatch: { lean: 8, head: -6, aF: [88, 6], aB: [60, 110], lF: [30, -30], lB: [-26, -14], air: 0, rot: 0, sx: 10 },
      veeShoulder: { lean: 36, head: -10, aF: [150, 30], aB: [80, 80], lF: [40, -60], lB: [-30, -30], air: 0, rot: 0, sx: 0 },
      veeThrow: { lean: 44, head: -14, aF: [64, 10], aB: [20, 90], lF: [50, -60], lB: [-40, -20], air: 0, rot: 0, sx: 6 },
      veeSpinUp: { lean: 10, head: 0, aF: [100, 10], aB: [60, 60], lF: [40, -80], lB: [-20, -60], air: 44, rot: 180, sx: 0 },
      veeSpinThrow: { lean: 14, head: -4, aF: [84, 6], aB: [40, 100], lF: [40, -70], lB: [-30, -40], air: 40, rot: 360, sx: 10 },
      veeLand: { lean: 18, head: -8, aF: [50, 120], aB: [40, 130], lF: [50, -100], lB: [-30, -70], air: 0, rot: 360, sx: 0 },
      veeHome: { lean: 2, head: -4, aF: [50, 130], aB: [36, 140], lF: [16, -20], lB: [-16, -14], air: 0, rot: 360, sx: 0 },
      veeDuck: { lean: 22, head: -10, aF: [50, 130], aB: [40, 140], lF: [50, -100], lB: [-30, -70], air: 0, rot: 0, sx: 0 },
      veeRise: { lean: 4, head: -10, aF: [100, 60], aB: [40, 130], lF: [60, -100], lB: [-10, -40], air: 30, rot: 0, sx: 0 },
      veeUpper: { lean: -6, head: -16, aF: [116, 4], aB: [40, 130], lF: [70, -110], lB: [-10, -20], air: 50, rot: 0, sx: 0 },
      veeFall: { lean: 6, head: -6, aF: [80, 60], aB: [40, 130], lF: [40, -70], lB: [-20, -50], air: 18, rot: 0, sx: 0 },
      veeLand0: { lean: 16, head: -8, aF: [50, 130], aB: [40, 140], lF: [44, -90], lB: [-30, -60], air: 0, rot: 0, sx: 0 },
      veeJabW: { lean: 4, head: -4, aF: [60, 100], aB: [36, 140], lF: [20, -24], lB: [-20, -16], air: 0, rot: 0, sx: 0 },
      veeParry: { lean: 8, head: -8, aF: [40, 120], aB: [90, 10], lF: [26, -28], lB: [-24, -12], air: 0, rot: 0, sx: 12 },
      veeCounter: { lean: 16, head: -8, aF: [88, 2], aB: [10, 120], lF: [32, -24], lB: [-30, -8], air: 0, rot: 0, sx: 12 },
      veeCross: { lean: 22, head: -10, aF: [20, 120], aB: [88, 2], lF: [36, -28], lB: [-34, -6], air: 0, rot: 0, sx: 8 },
      veeRiseC: { lean: 6, head: -8, aF: [70, 80], aB: [70, 80], lF: [70, -110], lB: [-10, -40], air: 30, rot: 0, sx: 0 },
      veeTwin: { lean: 14, head: -6, aF: [84, 4], aB: [84, 4], lF: [60, -90], lB: [-20, -40], air: 34, rot: 0, sx: 8 },
      veeFallC: { lean: 8, head: -6, aF: [60, 80], aB: [60, 80], lF: [40, -70], lB: [-20, -50], air: 14, rot: 0, sx: 0 },
      veeFrame: { lean: 0, head: -2, aF: [100, 80], aB: [80, 100], lF: [20, -24], lB: [-20, -16], air: 0, rot: 0, sx: 0 },
      veeStepBack: { lean: -8, head: -4, aF: [60, 110], aB: [60, 110], lF: [30, -40], lB: [-24, -20], air: 0, rot: 0, sx: 0 },
      veeSlideS: { lean: 34, head: 10, aF: [70, 60], aB: [70, 60], lF: [70, -14], lB: [-60, -40], air: 0, rot: 0, sx: 0 },
      veeLeapS: { lean: -4, head: 0, aF: [150, 20], aB: [150, 20], lF: [70, -120], lB: [-10, -60], air: 44, rot: 0, sx: 0 },
      veeTwinS: { lean: 16, head: -6, aF: [86, 2], aB: [86, 2], lF: [60, -80], lB: [-30, -40], air: 22, rot: 0, sx: 8 },
      veeTilt1: { lean: -16, head: 18, aF: [70, 90], aB: [30, 120], lF: [20, -24], lB: [-20, -16], air: 0, rot: 0, sx: 0 },
      veeTilt2: { lean: 14, head: -20, aF: [40, 120], aB: [70, 90], lF: [20, -24], lB: [-20, -16], air: 0, rot: 0, sx: 0 },
      veeBeckon1: { lean: -2, head: 6, aF: [90, 30], aB: [36, 140], lF: [16, -20], lB: [-16, -14], air: 0, rot: 0, sx: 0 },
      veeBeckon2: { lean: -2, head: 6, aF: [90, 110], aB: [36, 140], lF: [16, -20], lB: [-16, -14], air: 0, rot: 0, sx: 0 },
      veeCircle: { lean: -2, head: -4, aF: [160, 40], aB: [160, 40], lF: [20, -20], lB: [-20, -14], air: 0, rot: 0, sx: 0 },
      veeCircle2: { lean: -2, head: -4, aF: [170, 60], aB: [170, 60], lF: [20, -20], lB: [-20, -14], air: 3, rot: 0, sx: 0 }
    },
    moves: {
      light: [
        { p: "veeSlip", t: 110, e: "io" },
        { p: "veeJab", t: 50, dx: 4, hit: "hF" },
        { p: "veeJab", t: 90 },
        { p: "st1", t: 150, e: "io" }
      ],
      medium: [
        { p: "veeOpen", t: 120, e: "io" },
        { p: "veeCatch", t: 60, dx: 6, hit: "hF", grab: true, push: 1 },
        { p: "veeShoulder", t: 160, e: "io" },
        { p: "veeThrow", t: 60, throw: 14 },
        { p: "st1", t: 100, e: "io" }
      ],
      heavy: [
        { p: "veeOpen", t: 110, e: "io" },
        { p: "veeCatch", t: 60, dx: 6, hit: "hF", grab: true, push: 1 },
        { p: "veeSpinUp", t: 150, e: "io" },
        { p: "veeSpinThrow", t: 60, hit: "hF", throw: 16 },
        { p: "veeSpinThrow", t: 60 },
        { p: "veeLand", t: 90, e: "in" },
        { p: "veeHome", t: 70, e: "io" }
      ],
      launcher: [
        { p: "veeDuck", t: 130, e: "io" },
        { p: "veeRise", t: 110, e: "out", dx: 14 },
        { p: "veeUpper", t: 60, dx: 6, hit: "hF", knock: true },
        { p: "veeUpper", t: 90 },
        { p: "veeFall", t: 110, e: "in" },
        { p: "veeLand0", t: 90 },
        { p: "st1", t: 110, e: "io" }
      ],
      blocked: [
        { p: "veeJabW", t: 100, e: "io" },
        { p: "veeParry", t: 50, dx: 4, hit: "hB", push: 1 },
        { p: "veeCounter", t: 50, hit: "hF" },
        { p: "veeCounter", t: 120 },
        { p: "st1", t: 180, e: "io" }
      ],
      chain: [
        { p: "veeOpen", t: 100, e: "io" },
        { p: "veeParry", t: 50, dx: 4, hit: "hB", push: 1 },
        { p: "veeParry", t: 30 },
        { p: "veeCounter", t: 50, dx: 1, hit: "hF", push: 1 },
        { p: "veeCounter", t: 30 },
        { p: "veeCross", t: 50, dx: 1, hit: "hB", push: 1 },
        { p: "veeCross", t: 40 },
        { p: "veeRiseC", t: 110, e: "out", dx: 4 },
        { p: "veeTwin", t: 60, dx: 2, hit: "hF", knock: true },
        { p: "veeTwin", t: 90 },
        { p: "veeFallC", t: 120, e: "in" },
        { p: "veeLand0", t: 120 },
        { p: "st1", t: 250, e: "io" }
      ],
      special: [
        { p: "veeFrame", t: 170 },
        { p: "veeStepBack", t: 130, e: "io", dx: -8 },
        { p: "veeSlideS", t: 200, dx: 26, fx: "dust" },
        { p: "veeLeapS", t: 160, e: "out", dx: 6, fx: "pair" },
        { p: "veeTwinS", t: 80, dx: 2, hit: "hF", knock: true, fx: "ring" },
        { p: "veeTwinS", t: 120 },
        { p: "veeLand0", t: 140, e: "in" },
        { p: "st1", t: 300, e: "io" }
      ],
      stumble: [
        { p: "veeTilt1", t: 220 },
        { p: "veeTilt2", t: 230 },
        { p: "veeTilt1", t: 250 },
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
        { p: "veeBeckon1", t: 150 },
        { p: "veeBeckon2", t: 120 },
        { p: "veeBeckon1", t: 120 },
        { p: "veeBeckon2", t: 120 },
        { p: "st1", t: 180 }
      ],
      victory: [
        { p: "veeCircle", t: 300, e: "io" },
        { p: "veeCircle2", t: 300, e: "io" }
      ]
    },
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
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).vee = F;
})(this);
