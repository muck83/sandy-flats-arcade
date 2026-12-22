/* Integer Fighters: Rhonda Rivet. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "rho",
    cpu: false,
    name: "Rhonda Rivet",
    title: "the Yard Boss",
    special: "YARD AFTERSHOCK",
    dance: ["down", "up", "down", "left"],
    style: "Grappler",
    build: { shoulders: 1.75, hips: 1.05, belly: 0.2, chest: 0.7, neck: 1.5 },
    len: { th: 13, sh: 13, tor: 24, neck: 2, head: 8, ua: 12, fa: 13, foot: 7 },
    w: { th: 11, sh: 10, ua: 9, fa: 10, tor: 20, glove: 5.2 },
    col: { out: "#140c1c", skin: "#f0c39a", skinD: "#b97350", top: "#ff8520", topD: "#a94810", leg: "#492441", legD: "#140c1c", shoe: "#83ebff", glove: "#ffa538", hair: "#140c1c", acc: "#8befff" },
    features: { hair: { style: "bun" }, headwear: { style: "goggles" }, trail: { style: "none" }, torso: { style: "bib" } },
    po: {
      st1: { lean: 14, head: -6, aF: [40, 80], aB: [30, 90], lF: [40, -40], lB: [-40, -16], air: 0, rot: 0, sx: 0 },
      st2: { lean: 17, head: -6, aF: [44, 76], aB: [32, 88], lF: [44, -50], lB: [-44, -22], air: 0, rot: 0, sx: 0 },
      dash: { lean: 26, head: -8, aF: [50, 70], aB: [-20, 80], lF: [56, -64], lB: [-46, -22], air: 0, rot: 0, sx: 0 },
      hit: { lean: -26, head: -16, aF: [-20, 50], aB: [-40, 42], lF: [40, -40], lB: [-35, -18], air: 0, rot: 0, sx: -7 },
      block: { lean: 10, head: 4, aF: [90, 130], aB: [80, 136], lF: [44, -44], lB: [-42, -18], air: 0, rot: 0, sx: 0 },
      cheer: { lean: 2, head: -3, aF: [157, 8], aB: [40, 100], lF: [40, -40], lB: [-35, -18], air: 3, rot: 0, sx: 0 },
      cheer2: { lean: -3, head: -3, aF: [150, 30], aB: [40, 100], lF: [40, -40], lB: [-35, -18], air: 0, rot: 0, sx: 0 },
      hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
      rhoRaise: { lean: -6, head: -4, aF: [170, 30], aB: [30, 90], lF: [40, -40], lB: [-40, -16], air: 0, rot: 0, sx: 0 },
      rhoHammer: { lean: 30, head: -12, aF: [70, 10], aB: [20, 80], lF: [50, -50], lB: [-44, -12], air: 0, rot: 0, sx: 8 },
      rhoRaiseB: { lean: 0, head: -4, aF: [40, 90], aB: [170, 30], lF: [40, -40], lB: [-40, -16], air: 0, rot: 0, sx: 0 },
      rhoHammerB: { lean: 32, head: -12, aF: [20, 80], aB: [70, 10], lF: [50, -50], lB: [-44, -12], air: 0, rot: 0, sx: 10 },
      rhoJar: { lean: -10, head: -10, aF: [130, 60], aB: [20, 80], lF: [36, -40], lB: [-40, -16], air: 0, rot: 0, sx: -3 },
      rhoReach: { lean: 24, head: -10, aF: [70, 60], aB: [50, 70], lF: [50, -60], lB: [-44, -16], air: 0, rot: 0, sx: 0 },
      rhoClinch: { lean: 18, head: -8, aF: [92, 4], aB: [70, 40], lF: [44, -44], lB: [-44, -14], air: 0, rot: 0, sx: 12 },
      rhoBash: { lean: 30, head: -12, aF: [92, 4], aB: [80, 10], lF: [50, -50], lB: [-44, -12], air: 0, rot: 0, sx: 10 },
      rhoSquat: { lean: 24, head: -10, aF: [60, 60], aB: [50, 70], lF: [56, -90], lB: [-50, -40], air: 0, rot: 0, sx: 0 },
      rhoHoist: { lean: -14, head: -14, aF: [168, 8], aB: [160, 14], lF: [40, -50], lB: [-30, -30], air: 20, rot: 0, sx: 0 },
      rhoSlam: { lean: 40, head: -16, aF: [60, 6], aB: [56, 10], lF: [60, -80], lB: [-50, -30], air: 0, rot: 0, sx: 8 },
      rhoDip: { lean: 28, head: -10, aF: [40, 50], aB: [30, 60], lF: [60, -100], lB: [-46, -50], air: 0, rot: 0, sx: 0 },
      rhoScoop: { lean: 20, head: -8, aF: [90, 4], aB: [84, 10], lF: [50, -60], lB: [-44, -20], air: 0, rot: 0, sx: 12 },
      rhoPress: { lean: -10, head: -16, aF: [172, 2], aB: [168, 6], lF: [36, -36], lB: [-36, -14], air: 0, rot: 0, sx: 0 },
      rhoToss: { lean: 16, head: -10, aF: [112, 4], aB: [108, 8], lF: [56, -60], lB: [-44, -16], air: 6, rot: 0, sx: 10 },
      rhoHoistJ: { lean: -10, head: -12, aF: [160, 10], aB: [150, 14], lF: [50, -90], lB: [-20, -60], air: 36, rot: 0, sx: 0 },
      rhoDrop: { lean: 34, head: -14, aF: [70, 6], aB: [64, 10], lF: [60, -90], lB: [-30, -60], air: 14, rot: 0, sx: 6 },
      rhoLand: { lean: 26, head: -10, aF: [50, 60], aB: [40, 70], lF: [60, -100], lB: [-50, -50], air: 0, rot: 0, sx: 0 },
      rhoWide: { lean: -4, head: -6, aF: [158, 12], aB: [170, 9], lF: [44, -44], lB: [-44, -18], air: 0, rot: 0, sx: 0 },
      rhoCrouchS: { lean: 26, head: -10, aF: [120, 20], aB: [110, 20], lF: [60, -110], lB: [-50, -60], air: 0, rot: 0, sx: 0 },
      rhoSky: { lean: 0, head: -10, aF: [176, 4], aB: [170, 8], lF: [50, -100], lB: [-30, -70], air: 58, rot: 0, sx: 0 },
      rhoSlamS: { lean: 46, head: -16, aF: [10, 4], aB: [0, 8], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
      rhoQuake: { lean: 30, head: -14, aF: [60, 4], aB: [-30, 30], lF: [64, -99], lB: [-28, -70], air: 0, rot: 0, sx: 12 },
      rhoGog1: { lean: -6, head: 10, aF: [150, 120], aB: [140, 130], lF: [36, -40], lB: [-44, -16], air: 0, rot: 0, sx: 0 },
      rhoGog2: { lean: 8, head: -10, aF: [140, 130], aB: [150, 110], lF: [44, -44], lB: [-36, -14], air: 0, rot: 0, sx: 0 },
      rhoFlex: { lean: -6, head: -10, aF: [100, 110], aB: [100, 110], lF: [44, -44], lB: [-44, -18], air: 0, rot: 0, sx: 0 },
      rhoFlex2: { lean: -2, head: -4, aF: [90, 140], aB: [-60, 130], lF: [44, -44], lB: [-44, -18], air: 0, rot: 0, sx: 0 },
      rhoWin1: { lean: -4, head: -6, aF: [170, 10], aB: [40, 110], lF: [40, -40], lB: [-40, -16], air: 6, rot: 0, sx: 0 },
      rhoWin2: { lean: 4, head: -4, aF: [150, 40], aB: [40, 110], lF: [46, -60], lB: [-46, -26], air: 0, rot: 0, sx: 0 }
    },
    moves: {
      light: [
        { p: "rhoRaise", t: 150, e: "io" },
        { p: "rhoHammer", t: 50, dx: 2, hit: "hF" },
        { p: "rhoHammer", t: 100 },
        { p: "st1", t: 100, e: "io" }
      ],
      medium: [
        { p: "rhoReach", t: 130, e: "io" },
        { p: "rhoClinch", t: 60, dx: 2, hit: "hF", grab: true, push: 1 },
        { p: "rhoClinch", t: 70 },
        { p: "rhoBash", t: 50, hit: "hB", throw: 12 },
        { p: "rhoBash", t: 80 },
        { p: "st1", t: 110, e: "io" }
      ],
      heavy: [
        { p: "rhoSquat", t: 120, e: "io" },
        { p: "rhoClinch", t: 60, dx: 2, hit: "hF", grab: true, push: 1 },
        { p: "rhoHoist", t: 170, e: "out" },
        { p: "rhoSlam", t: 60, hit: "hF", throw: 14 },
        { p: "rhoSlam", t: 90 },
        { p: "st1", t: 100, e: "io" }
      ],
      launcher: [
        { p: "rhoDip", t: 130, e: "io" },
        { p: "rhoScoop", t: 60, dx: 2, hit: "hF", grab: true, push: 1 },
        { p: "rhoPress", t: 180, e: "io" },
        { p: "rhoToss", t: 60, dx: 8, hit: "hF", knock: true },
        { p: "rhoToss", t: 120 },
        { p: "st1", t: 150, e: "io" }
      ],
      blocked: [
        { p: "rhoRaise", t: 150, e: "io" },
        { p: "rhoHammer", t: 50, dx: 2, hit: "hF" },
        { p: "rhoJar", t: 150 },
        { p: "st1", t: 150, e: "io" }
      ],
      chain: [
        { p: "rhoRaise", t: 120, e: "io" },
        { p: "rhoHammer", t: 50, dx: 2, hit: "hF", push: 1 },
        { p: "rhoHammer", t: 30 },
        { p: "rhoRaiseB", t: 70 },
        { p: "rhoHammerB", t: 50, dx: 1, hit: "hB", push: 1 },
        { p: "rhoHammerB", t: 30 },
        { p: "rhoReach", t: 70, dx: 1 },
        { p: "rhoClinch", t: 50, dx: 1, hit: "hF", grab: true, push: 1 },
        { p: "rhoHoistJ", t: 170, e: "out" },
        { p: "rhoDrop", t: 60, hit: "hF", knock: true },
        { p: "rhoDrop", t: 60 },
        { p: "rhoLand", t: 140, e: "in", fx: "dust" },
        { p: "st1", t: 200, e: "io" }
      ],
      special: [
        { p: "rhoWide", t: 200 },
        { p: "rhoCrouchS", t: 120, e: "io" },
        { p: "rhoSky", t: 220, e: "out", dx: 16 },
        { p: "rhoSlamS", t: 90, e: "in", fx: "ring" },
        { p: "rhoQuake", t: 60, dx: 2, hit: "hF", knock: true, fx: "bolts" },
        { p: "rhoQuake", t: 200 },
        { p: "st1", t: 410, e: "io" }
      ],
      stumble: [
        { p: "rhoGog1", t: 220 },
        { p: "rhoGog2", t: 230 },
        { p: "rhoGog1", t: 250 },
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
        { p: "rhoFlex", t: 150 },
        { p: "rhoFlex2", t: 120 },
        { p: "rhoFlex", t: 120 },
        { p: "rhoFlex2", t: 120 },
        { p: "st1", t: 180 }
      ],
      victory: [
        { p: "rhoWin1", t: 300, e: "io" },
        { p: "rhoWin2", t: 300, e: "io" }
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
      special: ["ring", "bolts"]
    },
    lines: {
      intro: ["The yard gates open!", "Rhonda clocks in."],
      medium: ["Rhonda leans in.", "Rhonda gets a grip!"],
      heavy: ["Rhonda shifts the sand.", "Lifted and dropped!"],
      launcher: ["Rhonda lifts the roof!", "Up past the gates!"],
      chain: ["Four beats from the yard.", "Rhonda joins the links."],
      special: ["Rhonda shakes the yard!", "The sand jumps twice!"],
      stumble: ["Goggles straight again.", "Take a little pause.", "Ready for another go."],
      blocked: ["The guard stands firm.", "That stops the press."],
      victory: ["Good as new!", "That should hold!"],
      taunt: ["Need a spring?", "Tea break?", "Hear that squeak?"]
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).rho = F;
})(this);
