/* Integer Fighters: Bea Ripple. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "bea",
    cpu: false,
    name: "Bea Ripple",
    title: "the Gully Guide",
    special: "BANK TO BANK",
    dance: ["right", "left", "right", "down"],
    style: "Zoner",
    build: { shoulders: 1.35, hips: 0.85, belly: 0, chest: 0.3, neck: 0.9 },
    len: { th: 17, sh: 17, tor: 21, neck: 3, head: 7, ua: 13, fa: 13, foot: 6 },
    w: { th: 7, sh: 6, ua: 5, fa: 5, tor: 14, glove: 3.5 },
    col: { out: "#140c1c", skin: "#583126", skinD: "#371e19", top: "#388aff", topD: "#204793", leg: "#142e55", legD: "#140c1c", shoe: "#aefd71", glove: "#bbefff", hair: "#140c1c", acc: "#bfff63" },
    features: { hair: { style: "bun" }, headwear: { style: "band" }, trail: { style: "tails" }, torso: { style: "sash" } },
    po: {
      st1: { lean: 16, head: -8, aF: [70, 40], aB: [-30, 90], lF: [58, -74], lB: [-52, -30], air: 0, rot: 0, sx: 0 },
      st2: { lean: 20, head: -10, aF: [64, 52], aB: [-24, 100], lF: [62, -84], lB: [-56, -36], air: 0, rot: 0, sx: 0 },
      dash: { lean: 30, head: -10, aF: [60, 40], aB: [-70, 50], lF: [66, -80], lB: [-56, -30], air: 0, rot: 0, sx: 0 },
      hit: { lean: -30, head: -26, aF: [-30, 48], aB: [-70, 42], lF: [50, -60], lB: [-42, -20], air: 0, rot: 0, sx: -6 },
      block: { lean: 8, head: 6, aF: [100, 120], aB: [80, 130], lF: [58, -74], lB: [-52, -30], air: 0, rot: 0, sx: 0 },
      cheer: { lean: 4, head: -6, aF: [165, 10], aB: [150, 10], lF: [40, -40], lB: [-30, -20], air: 3, rot: 0, sx: 0 },
      cheer2: { lean: -4, head: -6, aF: [140, 40], aB: [160, 20], lF: [40, -40], lB: [-30, -20], air: 0, rot: 0, sx: 0 },
      hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
      beaDrift: { lean: -10, head: 4, aF: [20, 20], aB: [-60, 40], lF: [40, -70], lB: [-30, -50], air: 8, rot: 0, sx: 0 },
      beaFlick: { lean: 26, head: -6, aF: [100, -6], aB: [-50, 30], lF: [66, -60], lB: [-60, -20], air: 0, rot: 0, sx: 4 },
      beaShake: { lean: 4, head: -14, aF: [40, 120], aB: [-30, 80], lF: [50, -60], lB: [-48, -30], air: 0, rot: 0, sx: -2 },
      beaSweepW: { lean: 30, head: -10, aF: [40, 60], aB: [-60, 40], lF: [80, -130], lB: [-50, -40], air: 0, rot: 0, sx: 0 },
      beaSweep: { lean: 34, head: -10, aF: [-20, 40], aB: [-90, 20], lF: [86, -2], lB: [-30, -70], air: 0, rot: 0, sx: 4 },
      beaCrescentW: { lean: -10, head: 0, aF: [70, 40], aB: [-50, 60], lF: [140, -60], lB: [-10, -10], air: 0, rot: 0, sx: 0 },
      beaCrescent: { lean: -26, head: 10, aF: [60, 30], aB: [-70, 40], lF: [104, -4], lB: [-6, -6], air: 0, rot: 0, sx: 5 },
      beaSlideBack: { lean: 24, head: -6, aF: [30, 30], aB: [10, 40], lF: [70, -100], lB: [-60, -40], air: 4, rot: 0, sx: 0 },
      beaScoop: { lean: 22, head: -4, aF: [96, 0], aB: [92, 4], lF: [64, -60], lB: [-60, -20], air: 0, rot: 0, sx: 6 },
      beaDip: { lean: 26, head: -8, aF: [30, 50], aB: [-40, 60], lF: [70, -130], lB: [-30, -100], air: 0, rot: 0, sx: 0 },
      beaRise: { lean: 0, head: -10, aF: [120, 20], aB: [-60, 40], lF: [80, -110], lB: [-20, -40], air: 30, rot: 0, sx: 0 },
      beaArc: { lean: -22, head: 10, aF: [90, 30], aB: [-90, 30], lF: [112, -4], lB: [-10, -40], air: 52, rot: 0, sx: 0 },
      beaFall: { lean: 10, head: -4, aF: [100, 40], aB: [-60, 40], lF: [50, -80], lB: [-20, -60], air: 20, rot: 0, sx: 0 },
      beaLand: { lean: 26, head: -8, aF: [60, 40], aB: [-40, 60], lF: [70, -120], lB: [-40, -80], air: 0, rot: 0, sx: 0 },
      beaSurge: { lean: 20, head: -6, aF: [80, 20], aB: [-80, 30], lF: [80, -110], lB: [-40, -30], air: 20, rot: 0, sx: 0 },
      beaAirKick: { lean: -20, head: 8, aF: [70, 30], aB: [-80, 40], lF: [100, -4], lB: [-10, -60], air: 24, rot: 0, sx: 0 },
      beaFlip: { lean: 20, head: 20, aF: [60, 120], aB: [40, 120], lF: [110, -140], lB: [100, -140], air: 46, rot: 200, sx: 0 },
      beaAxe: { lean: 6, head: 6, aF: [80, 20], aB: [-80, 20], lF: [96, -2], lB: [-20, -60], air: 40, rot: 360, sx: 0 },
      beaLand2: { lean: 26, head: -8, aF: [60, 40], aB: [-40, 60], lF: [70, -120], lB: [-40, -80], air: 0, rot: 360, sx: 0 },
      beaHome: { lean: 16, head: -8, aF: [70, 40], aB: [-30, 90], lF: [58, -74], lB: [-52, -30], air: 0, rot: 360, sx: 0 },
      beaCall: { lean: -14, head: 14, aF: [150, 20], aB: [160, 10], lF: [58, -74], lB: [-52, -30], air: 0, rot: 0, sx: 0 },
      beaRide: { lean: 16, head: -10, aF: [100, 10], aB: [-80, 10], lF: [60, -100], lB: [-30, -60], air: 76, rot: 0, sx: 0 },
      beaSwell: { lean: 14, head: -6, aF: [110, 20], aB: [-70, 20], lF: [60, -100], lB: [-40, -60], air: 34, rot: 0, sx: 0 },
      beaCrash: { lean: 16, head: 8, aF: [120, 20], aB: [-110, 20], lF: [70, -4], lB: [-30, -70], air: 40, rot: 0, sx: 14 },
      beaTest: { lean: -4, head: -16, aF: [40, 60], aB: [-40, 60], lF: [70, -40], lB: [-6, -6], air: 0, rot: 0, sx: 0 },
      beaTap: { lean: -2, head: -16, aF: [40, 60], aB: [-40, 60], lF: [44, -8], lB: [-6, -6], air: 0, rot: 0, sx: 0 },
      beaHopA: { lean: -14, head: -10, aF: [110, 40], aB: [-110, 40], lF: [90, -120], lB: [-6, -10], air: 10, rot: 0, sx: 0 },
      beaHopB: { lean: 10, head: -18, aF: [70, 40], aB: [-90, 40], lF: [40, -100], lB: [-6, -10], air: 0, rot: 0, sx: 0 },
      beaBal1: { lean: 0, head: -2, aF: [90, 0], aB: [-90, 0], lF: [60, -100], lB: [-4, -4], air: 0, rot: 0, sx: 0 },
      beaBal2: { lean: -6, head: -4, aF: [110, 0], aB: [-70, 0], lF: [40, -80], lB: [-4, -4], air: 3, rot: 0, sx: 0 }
    },
    moves: {
      light: [
        { p: "beaDrift", t: 90, e: "io", dx: -22 },
        { p: "beaFlick", t: 160, hit: "hF", shot: "splash", push: 4 },
        { p: "beaFlick", t: 60 },
        { p: "st1", t: 90, e: "io" }
      ],
      medium: [
        { p: "beaSweepW", t: 140, e: "io" },
        { p: "beaSweep", t: 60, dx: 2, hit: "tF" },
        { p: "beaSweep", t: 120 },
        { p: "st1", t: 180, e: "io" }
      ],
      heavy: [
        { p: "beaCrescentW", t: 110, e: "io" },
        { p: "beaCrescent", t: 60, dx: 2, hit: "tF", push: 4 },
        { p: "beaSlideBack", t: 100, e: "io", dx: -26 },
        { p: "beaScoop", t: 140, hit: "hF", shot: "splash", push: 12 },
        { p: "beaScoop", t: 60 },
        { p: "st1", t: 130, e: "io" }
      ],
      launcher: [
        { p: "beaDip", t: 120, e: "io" },
        { p: "beaRise", t: 110, e: "out", dx: 6 },
        { p: "beaArc", t: 60, dx: 4, hit: "tF", knock: true },
        { p: "beaArc", t: 90 },
        { p: "beaFall", t: 120, e: "in" },
        { p: "beaLand", t: 100 },
        { p: "st1", t: 100, e: "io" }
      ],
      blocked: [
        { p: "beaDrift", t: 100, e: "io", dx: -22 },
        { p: "beaFlick", t: 150, hit: "hF", shot: "splash" },
        { p: "beaShake", t: 130 },
        { p: "st1", t: 120, e: "io" }
      ],
      chain: [
        { p: "beaSweepW", t: 100, e: "io" },
        { p: "beaSweep", t: 50, dx: 2, hit: "tF", push: 1 },
        { p: "beaSweep", t: 30 },
        { p: "beaDrift", t: 90, e: "io", dx: -24 },
        { p: "beaFlick", t: 100, hit: "hF", shot: "splash", push: 1 },
        { p: "beaSurge", t: 90, dx: 30 },
        { p: "beaAirKick", t: 50, dx: 2, hit: "tF", push: 1 },
        { p: "beaAirKick", t: 30 },
        { p: "beaFlip", t: 120, e: "out" },
        { p: "beaAxe", t: 60, hit: "tF", knock: true },
        { p: "beaAxe", t: 80 },
        { p: "beaLand2", t: 130, e: "in" },
        { p: "beaHome", t: 170, e: "io" }
      ],
      special: [
        { p: "beaDrift", t: 120, e: "io", dx: -24 },
        { p: "beaScoop", t: 160, hit: "hF", shot: "splash", push: 2 },
        { p: "beaCall", t: 130, fx: "spray" },
        { p: "beaSwell", t: 110, e: "out", dx: 16, fx: "spray" },
        { p: "beaRide", t: 110, dx: 24, fx: "spray" },
        { p: "beaCrash", t: 70, dx: 4, hit: "tF", knock: true, fx: "spray" },
        { p: "beaCrash", t: 120 },
        { p: "beaLand", t: 140, e: "in" },
        { p: "st1", t: 340, e: "io" }
      ],
      stumble: [
        { p: "beaHopA", t: 220 },
        { p: "beaHopB", t: 230 },
        { p: "beaHopA", t: 250 },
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
        { p: "beaTest", t: 150 },
        { p: "beaTap", t: 120 },
        { p: "beaTest", t: 120 },
        { p: "beaTap", t: 120 },
        { p: "st1", t: 180 }
      ],
      victory: [
        { p: "beaBal1", t: 300, e: "io" },
        { p: "beaBal2", t: 300, e: "io" }
      ]
    },
    reach: {
      light: 44,
      medium: 44,
      heavy: 44,
      launcher: 44,
      blocked: 44,
      chain: 44,
      special: 60,
      stumble: 55
    },
    effects: {
      special: ["spray"]
    },
    lines: {
      intro: ["Bea knows the crossing.", "Here comes the tide!"],
      medium: ["Bea changes course.", "A long sweep from the bank!"],
      heavy: ["Bea makes a splash.", "That kick leaves a wake."],
      launcher: ["Bea sends a spray skywards!", "Over the bank!"],
      chain: ["Four stepping stones!", "Bea crosses in four."],
      special: ["Bea rocks back and surges!", "Bank to bank in one rush!"],
      stumble: ["A dry sock at last.", "Both feet steady.", "Try the next stone."],
      blocked: ["The bank holds.", "That stops the flow."],
      victory: ["Dry feet today!", "Made it across!"],
      taunt: ["Fancy a paddle?", "How deep?", "Mind the puddle!"]
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).bea = F;
})(this);
