/* Integer Fighters: Dusty Gale. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "dusty",
    cpu: false,
    boss: true,
    name: "Dusty Gale",
    title: "the Dust Devil",
    special: "DRIFT LINE",
    dance: ["right", "up", "left", "down"],
    len: { th: 16, sh: 16, tor: 22, neck: 3, head: 7, ua: 12, fa: 12, foot: 6 },
    w: { th: 7, sh: 6, ua: 5, fa: 5, tor: 12, glove: 3.3 },
    col: { out: "#140c1c", skin: "#d39a68", skinD: "#93583a", top: "#f6bd4f", topD: "#9a6420", leg: "#3a2a5a", legD: "#140c1c", shoe: "#ffe9c4", glove: "#ff8a4c", hair: "#140c1c", acc: "#3fd8c8", trim: "#fff1d0" },
    features: { hair: { style: "crop" }, headwear: { style: "goggles" }, trail: { style: "longscarf" }, torso: { style: "vest" } },
    po: {
      st1: { lean: 18, head: -8, aF: [34, 100], aB: [-26, 118], lF: [44, -46], lB: [-40, -20], air: 0, rot: 0, sx: 0 },
      st2: { lean: 22, head: -8, aF: [41, 89], aB: [-26, 118], lF: [50, -62], lB: [-45, -27], air: 0, rot: 0, sx: 0 },
      dash: { lean: 33, head: -8, aF: [34, 100], aB: [-74, 65], lF: [56, -67], lB: [-47, -22], air: 0, rot: 0, sx: 0 },
      hit: { lean: -27, head: -20, aF: [-28, 48], aB: [-82, 42], lF: [44, -46], lB: [-40, -20], air: 0, rot: 0, sx: -6 },
      cheer: { lean: 6, head: -10, aF: [96, 0], aB: [-40, 60], lF: [44, -46], lB: [-40, -20], air: 4, rot: 0, sx: 0 },
      cheer2: { lean: 2, head: -6, aF: [100, -4], aB: [-60, 40], lF: [30, -30], lB: [-30, -16], air: 0, rot: 0, sx: 0 },
      hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
      dustyF: { lean: 6, head: -3, aF: [69, 0], aB: [-26, 118], lF: [44, -46], lB: [-40, -20], air: 0, rot: 0, sx: 6.53 },
      dustyB: { lean: 6, head: -3, aF: [34, 100], aB: [99, 0], lF: [44, -46], lB: [-40, -20], air: 0, rot: 0, sx: 6.53 },
      dustyK: { lean: 6, head: -3, aF: [34, 100], aB: [-26, 118], lF: [96, -6], lB: [-9, 0], air: 0, rot: 0, sx: -3.56 },
      dustyR: { lean: 6, head: -3, aF: [34, 100], aB: [-26, 118], lF: [-9, 0], lB: [96, -6], air: 0, rot: 0, sx: -3.56 },
      dustyU: { lean: 6, head: -3, aF: [34, 100], aB: [-26, 118], lF: [111, -6], lB: [-18, -15], air: 58, rot: 0, sx: 0.77 },
      dustyV: { lean: 6, head: -3, aF: [34, 100], aB: [-26, 118], lF: [-18, -15], lB: [111, -6], air: 6, rot: 0, sx: 0.77 },
      dustyRise: { lean: 6, head: -3, aF: [34, 100], aB: [-26, 118], lF: [70, -100], lB: [-18, -15], air: 46, rot: 0, sx: 0.77 },
      dustyLift: { lean: 24, head: 25, aF: [-40, 46], aB: [-68, 30], lF: [66, -112], lB: [-18, -84], air: 52, rot: 60, sx: 0 },
      dustyTuck: { lean: 24, head: 25, aF: [-40, 46], aB: [-68, 30], lF: [66, -112], lB: [-18, -84], air: 56, rot: 300, sx: 0 },
      dustySpun: { lean: 6, head: -3, aF: [34, 100], aB: [-26, 118], lF: [96, -6], lB: [-9, 0], air: 30, rot: 360, sx: -3.56 },
      dustyFly: { lean: 6, head: -3, aF: [34, 100], aB: [-26, 118], lF: [111, -6], lB: [-18, -15], air: 34, rot: 360, sx: 0.77 },
      dustyHome: { lean: 18, head: -8, aF: [34, 100], aB: [-26, 118], lF: [44, -46], lB: [-40, -20], air: 0, rot: 360, sx: 0 },
      skid: { lean: 36, head: 8, aF: [-40, 60], aB: [-75, 40], lF: [74, -18], lB: [-62, -30], air: 0, rot: 0, sx: 0 },
      soar: { lean: 18, head: 18, aF: [140, 20], aB: [-120, 30], lF: [62, -112], lB: [-28, -62], air: 42, rot: 0, sx: 0 },
      drift: { lean: 6, head: -3, aF: [38, 100], aB: [-40, 110], lF: [96, -6], lB: [-9, 0], air: 22, rot: 0, sx: -3.56 },
      settle: { lean: 22, head: -8, aF: [30, 100], aB: [-30, 110], lF: [56, -100], lB: [-24, -78], air: 0, rot: 0, sx: 0 }
    },
    moves: {
      light: [
        { p: "hop", t: 80, e: "io" },
        { p: "dustyF", t: 50, dx: 13, hit: "hF" },
        { p: "dustyF", t: 132 },
        { p: "st1", t: 138, e: "io" }
      ],
      medium: [
        { p: "crouch", t: 100, e: "io" },
        { p: "dustyB", t: 50, dx: 13, hit: "hB" },
        { p: "dustyB", t: 165 },
        { p: "st1", t: 185, e: "io" }
      ],
      heavy: [
        { p: "dustyLift", t: 110, e: "out" },
        { p: "dustyTuck", t: 120, e: "lin" },
        { p: "dustySpun", t: 50, dx: 13, hit: "tF", push: 12 },
        { p: "dustySpun", t: 100 },
        { p: "dustyHome", t: 220, e: "in" }
      ],
      launcher: [
        { p: "crouch", t: 120, e: "io" },
        { p: "dustyRise", t: 130, e: "out" },
        { p: "dustyU", t: 50, dx: 13, hit: "tF", knock: true },
        { p: "dustyU", t: 80 },
        { p: "st1", t: 170, e: "in" },
        { p: "crouch", t: 60, e: "out" },
        { p: "st1", t: 90, e: "io" }
      ],
      blocked: [
        { p: "hop", t: 100, e: "io" },
        { p: "dustyF", t: 50, dx: 13, hit: "hF" },
        { p: "dustyF", t: 165 },
        { p: "st1", t: 185, e: "io" }
      ],
      chain: [
        { p: "hop", t: 180, e: "io" },
        { p: "dustyF", t: 55, dx: 13, hit: "hF", push: 1 },
        { p: "dustyF", t: 35 },
        { p: "crouch", t: 40 },
        { p: "dustyB", t: 55, dx: 1, hit: "hB", push: 1 },
        { p: "dustyB", t: 35 },
        { p: "dash", t: 40 },
        { p: "dustyK", t: 55, dx: 1, hit: "tF", push: 1 },
        { p: "dustyK", t: 35 },
        { p: "dustyLift", t: 80, e: "out" },
        { p: "dustyTuck", t: 120, e: "lin" },
        { p: "dustyFly", t: 55, dx: 1, hit: "tF", knock: true },
        { p: "dustyFly", t: 75 },
        { p: "dustyHome", t: 240, e: "in" }
      ],
      special: [
        { p: "skid", t: 150, dx: 16, fx: "dust" },
        { p: "soar", t: 175, e: "out", dx: 14 },
        { p: "drift", t: 95, dx: 10, hit: "tF", knock: true },
        { p: "drift", t: 200 },
        { p: "settle", t: 170, e: "in", fx: "dust" },
        { p: "st1", t: 510, e: "io" }
      ],
      stumble: [
        { p: "stOver", t: 220 },
        { p: "stW1", t: 230 },
        { p: "stW2", t: 250 },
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
      light: 43,
      medium: 43,
      heavy: 43,
      launcher: 43,
      blocked: 43,
      chain: 43,
      special: 72,
      stumble: 55
    },
    effects: {
      special: ["dust"]
    },
    lines: {
      intro: ["Dusty rides in on the wind!", "Here comes the Dust Devil."],
      medium: ["Dusty cuts through the haze.", "A quick gust from Dusty!"],
      heavy: ["Dusty spins up a dust cloud.", "A whirl of sand!"],
      launcher: ["Up with the dust!", "Dusty lifts off the dunes."],
      chain: ["Four gusts, one storm!", "Dusty blows straight through."],
      special: ["Dusty draws a line in the sand!", "The drift lands!"],
      stumble: ["Sand in the goggles.", "The scarf settles.", "Wait for the next wind."],
      blocked: ["The dust clears on a guard.", "That wall holds the wind."],
      victory: ["The dust settles. Dusty stands!", "Nothing but blue sky!"],
      taunt: ["Feel the breeze?", "Hold on to your hat!", "Catch me in the haze!"]
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).dusty = F;
})(this);
