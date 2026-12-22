/* Integer Fighters: Kes Vane. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "kes",
    cpu: false,
    name: "Kes Vane",
    title: "the Wind Scout",
    special: "CROSSWIND SKIP",
    dance: ["up", "right", "up", "left"],
    style: "Acrobat",
    build: { shoulders: 1.15, hips: 0.8, belly: 0, chest: 0, neck: 0.8 },
    len: { th: 16, sh: 16, tor: 21, neck: 3, head: 7, ua: 14, fa: 13, foot: 6 },
    w: { th: 6, sh: 5, ua: 4, fa: 4, tor: 12, glove: 3 },
    col: { out: "#140c1c", skin: "#b9784a", skinD: "#83442a", top: "#19c5af", topD: "#116860", leg: "#253568", legD: "#140c1c", shoe: "#fff6d3", glove: "#ff536f", hair: "#140c1c", acc: "#ff495b" },
    features: { hair: { style: "spikes" }, headwear: { style: "band" }, trail: { style: "scarf" }, torso: { style: "vest" } },
    po: {
      st1: { lean: 4, head: -4, aF: [28, 62], aB: [12, 70], lF: [24, -44], lB: [-20, -36], air: 0, rot: 0, sx: 0 },
      st2: { lean: 2, head: -2, aF: [34, 50], aB: [16, 58], lF: [14, -22], lB: [-12, -18], air: 5, rot: 0, sx: 0 },
      dash: { lean: 28, head: -10, aF: [20, 40], aB: [-50, 30], lF: [62, -72], lB: [-52, -30], air: 4, rot: 0, sx: 0 },
      hit: { lean: -27, head: -22, aF: [-27, 48], aB: [-50, 42], lF: [24, -44], lB: [-20, -36], air: 0, rot: 0, sx: -5 },
      block: { lean: -4, head: -12, aF: [70, 140], aB: [60, 150], lF: [20, -40], lB: [-22, -30], air: 0, rot: 0, sx: 0 },
      cheer: { lean: 4, head: -6, aF: [174, 8], aB: [150, 10], lF: [24, -44], lB: [-20, -36], air: 4, rot: 0, sx: 0 },
      cheer2: { lean: -6, head: -6, aF: [152, 42], aB: [160, 23], lF: [14, -22], lB: [-12, -18], air: 0, rot: 0, sx: 0 },
      hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
      kesHome: { lean: 4, head: -4, aF: [28, 62], aB: [12, 70], lF: [24, -44], lB: [-20, -36], air: 0, rot: 360, sx: 0 },
      kesSkip: { lean: -2, head: -4, aF: [50, 60], aB: [-30, 50], lF: [85, -115], lB: [-10, -70], air: 14, rot: 0, sx: 0 },
      kesSnap: { lean: -14, head: 6, aF: [40, 50], aB: [-40, 40], lF: [102, -6], lB: [-8, -45], air: 16, rot: 0, sx: 0 },
      kesBounce: { lean: -24, head: -10, aF: [-20, 60], aB: [-50, 50], lF: [40, -60], lB: [-20, -40], air: 10, rot: 0, sx: 0 },
      kesTip: { lean: 30, head: -10, aF: [170, 0], aB: [160, 10], lF: [20, -10], lB: [-40, -20], air: 0, rot: 60, sx: 0 },
      kesWheel: { lean: 0, head: 0, aF: [175, 0], aB: [170, 0], lF: [40, -20], lB: [-30, 0], air: 2, rot: 130, sx: 0 },
      kesCart: { lean: 0, head: 4, aF: [170, 0], aB: [160, 0], lF: [40, -10], lB: [-60, 0], air: 4, rot: 210, sx: 0 },
      kesSet: { lean: 20, head: -10, aF: [-40, 40], aB: [-60, 40], lF: [50, -90], lB: [-30, -60], air: 0, rot: 0, sx: 0 },
      kesTuck: { lean: 30, head: 30, aF: [60, 120], aB: [40, 120], lF: [110, -140], lB: [100, -140], air: 46, rot: 150, sx: 0 },
      kesHeel: { lean: -10, head: 10, aF: [100, 0], aB: [-80, 0], lF: [20, 0], lB: [-10, -10], air: 42, rot: 300, sx: 0 },
      kesLand: { lean: 24, head: -10, aF: [60, 40], aB: [20, 60], lF: [56, -100], lB: [-24, -78], air: 0, rot: 360, sx: 0 },
      kesReach: { lean: 40, head: -20, aF: [120, 0], aB: [110, 0], lF: [40, -60], lB: [-40, -30], air: 0, rot: 0, sx: 0 },
      kesHands: { lean: 10, head: 20, aF: [175, 0], aB: [175, 0], lF: [30, -20], lB: [-20, -10], air: 4, rot: 120, sx: 0 },
      kesSpring: { lean: 0, head: 20, aF: [170, 0], aB: [170, 0], lF: [10, -10], lB: [-10, -10], air: 30, rot: 220, sx: 0 },
      kesLaunch: { lean: -10, head: 10, aF: [150, 0], aB: [-120, 0], lF: [10, 0], lB: [-6, -20], air: 50, rot: 280, sx: 0 },
      kesFall: { lean: 10, head: 0, aF: [120, 40], aB: [100, 40], lF: [30, -40], lB: [-20, -30], air: 20, rot: 330, sx: 0 },
      kesWhipW: { lean: -6, head: -6, aF: [10, 150], aB: [30, 80], lF: [24, -44], lB: [-20, -36], air: 0, rot: 0, sx: 0 },
      kesWhip: { lean: 16, head: -10, aF: [88, 0], aB: [0, 60], lF: [40, -30], lB: [-40, -10], air: 0, rot: 0, sx: 4 },
      kesAerial: { lean: 0, head: 6, aF: [100, 20], aB: [-100, 20], lF: [40, 0], lB: [-40, 0], air: 42, rot: 180, sx: 0 },
      kesAerialKick: { lean: 0, head: 6, aF: [100, 20], aB: [-100, 20], lF: [30, -60], lB: [-40, 0], air: 40, rot: 260, sx: 0 },
      kesFlyKick: { lean: -16, head: 6, aF: [60, 60], aB: [-30, 40], lF: [100, -4], lB: [-10, -60], air: 30, rot: 360, sx: 0 },
      kesCoil: { lean: 30, head: 10, aF: [-30, 120], aB: [-50, 120], lF: [60, -110], lB: [-30, -80], air: 0, rot: 0, sx: 0 },
      kesWhirl: { lean: 0, head: 0, aF: [90, 0], aB: [-90, 0], lF: [10, -10], lB: [-10, -10], air: 30, rot: 360, sx: 0 },
      kesCatch: { lean: 6, head: -6, aF: [80, 5], aB: [-60, 30], lF: [30, -40], lB: [-20, -50], air: 6, rot: 360, sx: 0 },
      kesHoist: { lean: -10, head: -14, aF: [145, 10], aB: [-90, 20], lF: [30, -60], lB: [-30, -40], air: 28, rot: 360, sx: 0 },
      kesDrop: { lean: 30, head: -10, aF: [30, 10], aB: [-60, 30], lF: [50, -80], lB: [-30, -60], air: 12, rot: 360, sx: 0 },
      kesFlipOff: { lean: 30, head: 30, aF: [60, 120], aB: [40, 120], lF: [110, -140], lB: [100, -140], air: 30, rot: 540, sx: 0 },
      kesLand2: { lean: 24, head: -10, aF: [60, 40], aB: [20, 60], lF: [56, -100], lB: [-24, -78], air: 0, rot: 720, sx: 0 },
      kesHome2: { lean: 4, head: -4, aF: [28, 62], aB: [12, 70], lF: [24, -44], lB: [-20, -36], air: 0, rot: 720, sx: 0 },
      kesStand: { lean: 0, head: 10, aF: [178, 0], aB: [178, 0], lF: [10, 0], lB: [-10, 0], air: 0, rot: 180, sx: 0 },
      kesStand2: { lean: 0, head: 10, aF: [178, 0], aB: [178, 0], lF: [40, 0], lB: [-40, 0], air: 0, rot: 180, sx: 0 },
      kesWobble: { lean: -20, head: 20, aF: [150, 30], aB: [-140, 30], lF: [30, -30], lB: [-10, -50], air: 0, rot: 0, sx: 0 },
      kesWobble2: { lean: 18, head: -20, aF: [-140, 30], aB: [150, 30], lF: [10, -50], lB: [-30, -20], air: 0, rot: 0, sx: 0 },
      kesFlipW: { lean: 30, head: 30, aF: [60, 120], aB: [40, 120], lF: [110, -140], lB: [100, -140], air: 40, rot: -180, sx: 0 },
      kesLandW: { lean: 4, head: -6, aF: [174, 8], aB: [150, 10], lF: [24, -44], lB: [-20, -36], air: 6, rot: -360, sx: 0 },
      kesSetW: { lean: 20, head: -10, aF: [-40, 40], aB: [-60, 40], lF: [50, -90], lB: [-30, -60], air: 0, rot: 0, sx: 0 }
    },
    moves: {
      light: [
        { p: "kesSkip", t: 120, e: "io", dx: 4 },
        { p: "kesSnap", t: 60, dx: 4, hit: "tF" },
        { p: "kesSnap", t: 100 },
        { p: "st1", t: 120, e: "io" }
      ],
      medium: [
        { p: "kesTip", t: 120, e: "io" },
        { p: "kesWheel", t: 110, e: "lin", dx: 2 },
        { p: "kesCart", t: 60, dx: 2, hit: "tB" },
        { p: "kesCart", t: 80 },
        { p: "kesHome", t: 130, e: "io" }
      ],
      heavy: [
        { p: "kesSet", t: 100, e: "io" },
        { p: "kesTuck", t: 130, e: "out", dx: 6 },
        { p: "kesHeel", t: 60, dx: 6, hit: "tF", push: 12 },
        { p: "kesHeel", t: 90 },
        { p: "kesLand", t: 100, e: "in" },
        { p: "kesHome", t: 120, e: "io" }
      ],
      launcher: [
        { p: "kesReach", t: 120, e: "io" },
        { p: "kesHands", t: 110, e: "lin", dx: 4 },
        { p: "kesSpring", t: 90, e: "lin", dx: 4 },
        { p: "kesLaunch", t: 60, dx: 4, hit: "tF", knock: true },
        { p: "kesLaunch", t: 80 },
        { p: "kesFall", t: 110, e: "in" },
        { p: "kesHome", t: 130, e: "io" }
      ],
      blocked: [
        { p: "kesSkip", t: 120, e: "io", dx: 4 },
        { p: "kesSnap", t: 50, dx: 4, hit: "tF" },
        { p: "kesBounce", t: 150, dx: -4 },
        { p: "st1", t: 180, e: "io" }
      ],
      chain: [
        { p: "kesWhipW", t: 110, e: "io" },
        { p: "kesWhip", t: 50, dx: 4, hit: "hF", push: 1 },
        { p: "kesWhip", t: 30 },
        { p: "kesSkip", t: 70 },
        { p: "kesSnap", t: 50, dx: 2, hit: "tF", push: 1 },
        { p: "kesSnap", t: 30 },
        { p: "kesAerial", t: 100, e: "lin" },
        { p: "kesAerialKick", t: 50, dx: 2, hit: "tB", push: 1 },
        { p: "kesAerialKick", t: 30 },
        { p: "kesFlyKick", t: 60, dx: 2, hit: "tF", knock: true },
        { p: "kesFlyKick", t: 80 },
        { p: "kesLand", t: 200, e: "in" },
        { p: "kesHome", t: 240, e: "io" }
      ],
      special: [
        { p: "kesCoil", t: 120 },
        { p: "kesWhirl", t: 150, dx: 14, fx: "tornado" },
        { p: "kesCatch", t: 70, dx: 4, hit: "hF", grab: true },
        { p: "kesHoist", t: 200, e: "io" },
        { p: "kesDrop", t: 70, hit: "hF", knock: true },
        { p: "kesFlipOff", t: 130, dx: -6 },
        { p: "kesLand2", t: 160, e: "in" },
        { p: "kesHome2", t: 400, e: "io" }
      ],
      stumble: [
        { p: "kesWobble", t: 220 },
        { p: "kesWobble2", t: 230 },
        { p: "kesWobble", t: 250 },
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
        { p: "kesTip", t: 150 },
        { p: "kesStand", t: 120 },
        { p: "kesStand2", t: 120 },
        { p: "kesStand", t: 120 },
        { p: "kesHome", t: 180 }
      ],
      victory: [
        { p: "kesSetW", t: 120, e: "io" },
        { p: "kesFlipW", t: 200, e: "out" },
        { p: "kesLandW", t: 160, e: "in" },
        { p: "kesLandW", t: 120 }
      ]
    },
    reach: {
      light: 43,
      medium: 43,
      heavy: 43,
      launcher: 43,
      blocked: 43,
      chain: 43,
      special: 50,
      stumble: 55
    },
    effects: {
      special: ["tornado"]
    },
    lines: {
      intro: ["Wind from the west!", "Kes has the kite line clear."],
      medium: ["Kes cuts across.", "A cross on the breeze!"],
      heavy: ["Kes kicks up sand.", "A gust from Kes!"],
      launcher: ["Up on the wind!", "Kes finds a thermal."],
      chain: ["Four gusts in a row!", "Kes rides the whole chain."],
      special: ["Kes skips through a twister!", "Crosswind on the flats!"],
      stumble: ["The scarf is free.", "Feet steady again.", "Catch the next breeze."],
      blocked: ["The wind meets a wall.", "That guard holds."],
      victory: ["Best wind all week!", "Clear skies!"],
      taunt: ["Race a cloud?", "Feel that breeze?", "Kites up!"]
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).kes = F;
})(this);
