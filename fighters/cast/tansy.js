/* Integer Fighters: Tansy Track. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "tansy",
    cpu: false,
    name: "Tansy Track",
    title: "the Parcel Hare",
    special: "RETURN ADDRESS",
    dance: ["left", "down", "right", "down"],
    style: "Kicker",
    build: { shoulders: 1, hips: 1, belly: 0, chest: 0.2, neck: 1.1 },
    len: { th: 18, sh: 18, tor: 21, neck: 3, head: 7, ua: 11, fa: 11, foot: 7 },
    w: { th: 6, sh: 5, ua: 4, fa: 4, tor: 11, glove: 3 },
    col: { out: "#140c1c", skin: "#c08b69", skinD: "#805445", top: "#f8eee0", topD: "#947d73", leg: "#542449", legD: "#140c1c", shoe: "#ffd5ad", glove: "#e62f63", hair: "#140c1c", acc: "#c53265" },
    features: { hair: { style: "crop" }, headwear: { style: "ears" }, trail: { style: "none" }, torso: { style: "sash" } },
    po: {
      st1: { lean: -6, head: -2, aF: [30, 120], aB: [50, 110], lF: [84, -112], lB: [-4, -8], air: 0, rot: 0, sx: 0 },
      st2: { lean: -4, head: -2, aF: [34, 114], aB: [54, 104], lF: [50, -70], lB: [-6, -12], air: 2, rot: 0, sx: 0 },
      dash: { lean: 24, head: -10, aF: [30, 110], aB: [-40, 60], lF: [70, -80], lB: [-55, -30], air: 0, rot: 0, sx: 0 },
      hit: { lean: -30, head: -28, aF: [-40, 48], aB: [-80, 42], lF: [50, -70], lB: [-6, -12], air: 0, rot: 0, sx: -5 },
      block: { lean: -8, head: -12, aF: [60, 130], aB: [70, 130], lF: [85, -120], lB: [-4, -8], air: 0, rot: 0, sx: 0 },
      cheer: { lean: -6, head: 0, aF: [170, 8], aB: [160, 10], lF: [70, -95], lB: [-4, -8], air: 3, rot: 0, sx: 0 },
      cheer2: { lean: -10, head: 0, aF: [150, 30], aB: [170, 20], lF: [50, -70], lB: [-6, -12], air: 0, rot: 0, sx: 0 },
      hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
      tansyChamber: { lean: -10, head: -4, aF: [40, 110], aB: [60, 100], lF: [100, -135], lB: [-4, -6], air: 0, rot: 0, sx: 0 },
      tansySnap: { lean: -22, head: 6, aF: [30, 100], aB: [70, 90], lF: [95, -4], lB: [-6, -6], air: 0, rot: 0, sx: 0 },
      tansyRecoil: { lean: -26, head: -10, aF: [-10, 90], aB: [60, 90], lF: [70, -120], lB: [-6, -10], air: 6, rot: 0, sx: 0 },
      tansyLow: { lean: -12, head: -6, aF: [40, 110], aB: [60, 100], lF: [60, -4], lB: [-10, -10], air: 0, rot: 0, sx: 0 },
      tansyPivot: { lean: -6, head: -4, aF: [60, 100], aB: [20, 110], lF: [-6, -6], lB: [50, -110], air: 0, rot: 0, sx: 0 },
      tansyRound: { lean: -30, head: 10, aF: [70, 80], aB: [-20, 90], lF: [-8, -6], lB: [105, -12], air: 0, rot: 0, sx: 0 },
      tansyHigh: { lean: -30, head: 14, aF: [40, 100], aB: [70, 80], lF: [108, -6], lB: [-6, -6], air: 0, rot: 0, sx: 0 },
      tansyRaise: { lean: -20, head: 6, aF: [50, 100], aB: [80, 60], lF: [175, 0], lB: [-4, -6], air: 10, rot: 0, sx: 0 },
      tansyAxe: { lean: 10, head: -6, aF: [40, 100], aB: [-30, 80], lF: [70, 0], lB: [-6, -10], air: 18, rot: 0, sx: 0 },
      tansyCrouch: { lean: 16, head: -8, aF: [40, 110], aB: [30, 110], lF: [56, -100], lB: [-24, -78], air: 0, rot: 0, sx: 0 },
      tansyDip: { lean: 14, head: -6, aF: [20, 100], aB: [-30, 80], lF: [60, -110], lB: [-10, -60], air: 0, rot: 0, sx: 0 },
      tansyRise: { lean: -6, head: 0, aF: [60, 100], aB: [30, 90], lF: [90, -120], lB: [-20, -60], air: 28, rot: 0, sx: 0 },
      tansyScissorA: { lean: -10, head: 0, aF: [50, 90], aB: [20, 90], lF: [90, -10], lB: [-30, -40], air: 44, rot: 0, sx: 0 },
      tansyScissor: { lean: -16, head: 6, aF: [20, 90], aB: [80, 60], lF: [-20, -40], lB: [72, -5], air: 48, rot: 0, sx: 0 },
      tansyDrop: { lean: 6, head: 0, aF: [60, 90], aB: [40, 90], lF: [40, -60], lB: [-20, -50], air: 16, rot: 0, sx: 0 },
      tansyTwist: { lean: 10, head: 10, aF: [40, 120], aB: [30, 120], lF: [90, -130], lB: [60, -120], air: 44, rot: -180, sx: 0 },
      tansyHook: { lean: -20, head: 6, aF: [60, 90], aB: [-30, 80], lF: [-10, -30], lB: [80, -5], air: 30, rot: -360, sx: 0 },
      tansyLand: { lean: 16, head: -8, aF: [40, 110], aB: [30, 110], lF: [56, -100], lB: [-24, -78], air: 0, rot: -360, sx: 0 },
      rest: { lean: -6, head: -2, aF: [30, 120], aB: [50, 110], lF: [84, -112], lB: [-4, -8], air: 0, rot: -360, sx: 0 },
      tansyReady: { lean: 18, head: -8, aF: [30, 110], aB: [-30, 90], lF: [60, -110], lB: [-20, -70], air: 0, rot: 0, sx: 0 },
      tansyStep1: { lean: -14, head: 0, aF: [40, 100], aB: [60, 90], lF: [90, -6], lB: [-10, -50], air: 12, rot: 0, sx: 0 },
      tansyStep2: { lean: -20, head: 0, aF: [20, 90], aB: [80, 70], lF: [-20, -50], lB: [92, -6], air: 22, rot: 0, sx: 0 },
      tansyStep3: { lean: -26, head: 8, aF: [40, 100], aB: [60, 90], lF: [100, -6], lB: [-10, -60], air: 34, rot: 0, sx: 0 },
      tansyFlipUp: { lean: 10, head: 10, aF: [40, 120], aB: [30, 120], lF: [90, -130], lB: [60, -120], air: 62, rot: -180, sx: 0 },
      tansyTop: { lean: 10, head: -4, aF: [60, 90], aB: [-40, 60], lF: [60, 0], lB: [-20, -40], air: 50, rot: -360, sx: 0 },
      tansyHopA: { lean: -20, head: 14, aF: [130, 40], aB: [-120, 30], lF: [80, -110], lB: [-4, -6], air: 8, rot: 0, sx: 0 },
      tansyHopB: { lean: 16, head: -14, aF: [-120, 30], aB: [130, 40], lF: [60, -90], lB: [-10, -30], air: 0, rot: 0, sx: 0 },
      tansyTauntA: { lean: -8, head: 0, aF: [30, 120], aB: [160, 20], lF: [95, -130], lB: [-4, -6], air: 0, rot: 0, sx: 0 },
      tansyTauntB: { lean: -24, head: 0, aF: [30, 120], aB: [60, 100], lF: [160, -10], lB: [-4, -6], air: 0, rot: 0, sx: 0 },
      tansyWin1: { lean: -14, head: 0, aF: [170, 10], aB: [150, 20], lF: [165, -4], lB: [-4, -6], air: 0, rot: 0, sx: 0 },
      tansyWin2: { lean: -6, head: 0, aF: [160, 30], aB: [170, 10], lF: [90, -120], lB: [-4, -6], air: 4, rot: 0, sx: 0 }
    },
    moves: {
      light: [
        { p: "tansyChamber", t: 100, e: "io" },
        { p: "tansySnap", t: 50, dx: 0, hit: "tF" },
        { p: "tansySnap", t: 110 },
        { p: "st1", t: 140, e: "io" }
      ],
      medium: [
        { p: "tansyPivot", t: 130, e: "io" },
        { p: "tansyRound", t: 60, dx: 0, hit: "tB" },
        { p: "tansyRound", t: 130 },
        { p: "st1", t: 180, e: "io" }
      ],
      heavy: [
        { p: "tansyRaise", t: 170, e: "out", dx: 2 },
        { p: "tansyAxe", t: 60, dx: 0, hit: "tF", push: 12 },
        { p: "tansyAxe", t: 130 },
        { p: "tansyCrouch", t: 110, e: "in" },
        { p: "st1", t: 130, e: "io" }
      ],
      launcher: [
        { p: "tansyDip", t: 130, e: "io" },
        { p: "tansyRise", t: 110, e: "out" },
        { p: "tansyScissorA", t: 70 },
        { p: "tansyScissor", t: 50, dx: 0, hit: "tB", knock: true },
        { p: "tansyScissor", t: 80 },
        { p: "tansyDrop", t: 110, e: "in" },
        { p: "st1", t: 150, e: "io" }
      ],
      blocked: [
        { p: "tansyChamber", t: 120, e: "io" },
        { p: "tansySnap", t: 50, dx: 0, hit: "tF" },
        { p: "tansyRecoil", t: 150, dx: -4 },
        { p: "st1", t: 180, e: "io" }
      ],
      chain: [
        { p: "tansyChamber", t: 120, e: "io" },
        { p: "tansyLow", t: 50, dx: 0, hit: "tF", push: 1 },
        { p: "tansyLow", t: 30 },
        { p: "tansyPivot", t: 80 },
        { p: "tansyRound", t: 50, dx: 0, hit: "tB", push: 1 },
        { p: "tansyRound", t: 30 },
        { p: "tansyChamber", t: 70, dx: 4 },
        { p: "tansyHigh", t: 50, dx: 5, hit: "tF", push: 1 },
        { p: "tansyHigh", t: 30 },
        { p: "tansyTwist", t: 110, e: "out" },
        { p: "tansyHook", t: 60, dx: 0, hit: "tB", knock: true },
        { p: "tansyHook", t: 80 },
        { p: "tansyLand", t: 160, e: "in" },
        { p: "rest", t: 180, e: "io" }
      ],
      special: [
        { p: "tansyReady", t: 120 },
        { p: "tansyStep1", t: 90, dx: 6, hit: "tF", push: 1, fx: "dust" },
        { p: "tansyStep1", t: 40 },
        { p: "tansyStep2", t: 90, dx: 0, hit: "tB", push: 1 },
        { p: "tansyStep2", t: 40 },
        { p: "tansyStep3", t: 90, dx: 0, hit: "tF", push: 1 },
        { p: "tansyStep3", t: 40 },
        { p: "tansyFlipUp", t: 120, e: "out" },
        { p: "tansyTop", t: 70, dx: 0, hit: "tF", knock: true },
        { p: "tansyTop", t: 120 },
        { p: "tansyLand", t: 160, e: "in", fx: "ring" },
        { p: "rest", t: 320, e: "io" }
      ],
      stumble: [
        { p: "tansyHopA", t: 220 },
        { p: "tansyHopB", t: 230 },
        { p: "tansyHopA", t: 250 },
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
        { p: "tansyTauntA", t: 150 },
        { p: "tansyTauntB", t: 120 },
        { p: "tansyTauntA", t: 120 },
        { p: "tansyTauntB", t: 120 },
        { p: "st1", t: 180 }
      ],
      victory: [
        { p: "tansyWin1", t: 300, e: "io" },
        { p: "tansyWin2", t: 300, e: "io" }
      ]
    },
    reach: {
      light: 43,
      medium: 43,
      heavy: 43,
      launcher: 43,
      blocked: 43,
      chain: 43,
      special: 46,
      stumble: 55
    },
    effects: {
      special: ["dust", "ring"]
    },
    lines: {
      intro: ["Post from Marker Nine!", "Tansy knows a shortcut."],
      medium: ["Tansy turns the corner.", "Straight to the gate!"],
      heavy: ["Tansy clears the kerb.", "A long stride from Tansy!"],
      launcher: ["Up over the hedge!", "Tansy takes the high route."],
      chain: ["Four stops on one street!", "Tansy makes every stop."],
      special: ["Tansy doubles back!", "The return trip lands!"],
      stumble: ["Time to check the map.", "Found the street.", "The next gate is close."],
      blocked: ["The gate stays shut.", "The guard signs for it."],
      victory: ["Post delivered!", "Home before lunch!"],
      taunt: ["Which way?", "Race the post?", "Next stop?"]
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).tansy = F;
})(this);
