/* Integer Fighters: Juno Spark. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "juno",
    cpu: false,
    boss: true,
    name: "Juno Spark",
    title: "the Neon Flicker",
    special: "LIGHTS ON",
    dance: ["up", "down", "right", "left"],
    len: { th: 16, sh: 16, tor: 22, neck: 3, head: 7, ua: 12, fa: 12, foot: 6 },
    w: { th: 8, sh: 7, ua: 6, fa: 5, tor: 14, glove: 3.8 },
    col: { out: "#140c1c", skin: "#6b3a28", skinD: "#45231a", top: "#ff6bd6", topD: "#8f2079", leg: "#2a1a4a", legD: "#140c1c", shoe: "#7dfcff", glove: "#e4feff", hair: "#140c1c", acc: "#6dffe8", trim: "#5ff0ff" },
    features: { hair: { style: "spikes" }, headwear: { style: "none" }, trail: { style: "none" }, torso: { style: "sash" }, gloves: { style: "glow" } },
    po: {
      st1: { lean: 4, head: -4, aF: [72, 96], aB: [58, 104], lF: [30, -32], lB: [-26, -18], air: 0, rot: 0, sx: 0 },
      st2: { lean: 8, head: -4, aF: [79, 85], aB: [58, 104], lF: [36, -48], lB: [-31, -25], air: 0, rot: 0, sx: 0 },
      dash: { lean: 19, head: -4, aF: [72, 96], aB: [10, 65], lF: [56, -67], lB: [-47, -22], air: 0, rot: 0, sx: 0 },
      hit: { lean: -27, head: -16, aF: [10, 48], aB: [2, 42], lF: [30, -32], lB: [-26, -18], air: 0, rot: 0, sx: -6 },
      cheer: { lean: -4, head: 6, aF: [160, 10], aB: [150, 20], lF: [30, -32], lB: [-26, -18], air: 4, rot: 0, sx: 0 },
      cheer2: { lean: -2, head: 4, aF: [120, 60], aB: [170, 6], lF: [30, -32], lB: [-26, -18], air: 0, rot: 0, sx: 0 },
      hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
      junoF: { lean: 16, head: -8, aF: [59, 0], aB: [58, 104], lF: [30, -32], lB: [-26, -18], air: 0, rot: 0, sx: 11.41 },
      junoB: { lean: 16, head: -8, aF: [72, 96], aB: [89, 0], lF: [30, -32], lB: [-26, -18], air: 0, rot: 0, sx: 11.41 },
      junoK: { lean: 16, head: -8, aF: [72, 96], aB: [58, 104], lF: [96, -6], lB: [-9, 0], air: 0, rot: 0, sx: 6.24 },
      junoR: { lean: 16, head: -8, aF: [72, 96], aB: [58, 104], lF: [-9, 0], lB: [96, -6], air: 0, rot: 0, sx: 6.24 },
      junoU: { lean: 16, head: -8, aF: [72, 96], aB: [58, 104], lF: [111, -6], lB: [-18, -15], air: 52, rot: 0, sx: 10.57 },
      junoV: { lean: 16, head: -8, aF: [72, 96], aB: [58, 104], lF: [-18, -15], lB: [111, -6], air: 6, rot: 0, sx: 10.57 },
      junoRise: { lean: 16, head: -8, aF: [72, 96], aB: [58, 104], lF: [70, -100], lB: [-18, -15], air: 42, rot: 0, sx: 10.57 },
      junoLift: { lean: 22, head: 25, aF: [-36, 50], aB: [-65, 34], lF: [62, -105], lB: [-22, -75], air: 46, rot: 60, sx: 0 },
      junoTuck: { lean: 22, head: 25, aF: [-36, 50], aB: [-65, 34], lF: [62, -105], lB: [-22, -75], air: 50, rot: 300, sx: 0 },
      junoSpun: { lean: 16, head: -8, aF: [72, 96], aB: [58, 104], lF: [96, -6], lB: [-9, 0], air: 24, rot: 360, sx: 6.24 },
      junoFly: { lean: 16, head: -8, aF: [72, 96], aB: [58, 104], lF: [111, -6], lB: [-18, -15], air: 28, rot: 360, sx: 10.57 },
      junoHome: { lean: 4, head: -4, aF: [72, 96], aB: [58, 104], lF: [30, -32], lB: [-26, -18], air: 0, rot: 360, sx: 0 },
      flick: { lean: -10, head: 10, aF: [165, 20], aB: [150, 30], lF: [30, -32], lB: [-26, -18], air: 0, rot: 0, sx: 0 },
      leap: { lean: 18, head: -6, aF: [70, 110], aB: [50, 120], lF: [62, -105], lB: [-22, -75], air: 34, rot: 0, sx: 0 },
      jabAir: { lean: 16, head: -8, aF: [59, 0], aB: [58, 104], lF: [62, -105], lB: [-22, -75], air: 26, rot: 0, sx: 11.41 },
      snap: { lean: 16, head: -8, aF: [72, 96], aB: [89, 0], lF: [46, -46], lB: [-40, -20], air: 0, rot: 0, sx: 11.41 }
    },
    moves: {
      light: [
        { p: "jabW", t: 144, e: "io" },
        { p: "junoF", t: 45, dx: 7, hit: "hF" },
        { p: "junoF", t: 152 },
        { p: "st1", t: 59, e: "io" }
      ],
      medium: [
        { p: "crossW", t: 180, e: "io" },
        { p: "junoB", t: 45, dx: 7, hit: "hB" },
        { p: "junoB", t: 190 },
        { p: "st1", t: 85, e: "io" }
      ],
      heavy: [
        { p: "junoLift", t: 100, e: "out" },
        { p: "junoTuck", t: 130, e: "lin" },
        { p: "junoSpun", t: 45, dx: 7, hit: "tF", push: 12 },
        { p: "junoSpun", t: 120 },
        { p: "junoHome", t: 205, e: "in" }
      ],
      launcher: [
        { p: "hop", t: 150, e: "io" },
        { p: "junoRise", t: 130, e: "out" },
        { p: "junoU", t: 45, dx: 7, hit: "tF", knock: true },
        { p: "junoU", t: 80 },
        { p: "st1", t: 170, e: "in" },
        { p: "crouch", t: 60, e: "out" },
        { p: "st1", t: 65, e: "io" }
      ],
      blocked: [
        { p: "jabW", t: 180, e: "io" },
        { p: "junoF", t: 45, dx: 7, hit: "hF" },
        { p: "junoF", t: 190 },
        { p: "st1", t: 85, e: "io" }
      ],
      chain: [
        { p: "jabW", t: 295, e: "io" },
        { p: "junoF", t: 45, dx: 7, hit: "hF", push: 1 },
        { p: "junoF", t: 35 },
        { p: "crossW", t: 40 },
        { p: "junoB", t: 45, dx: 1, hit: "hB", push: 1 },
        { p: "junoB", t: 35 },
        { p: "hop", t: 40 },
        { p: "junoK", t: 45, dx: 1, hit: "tF", push: 1 },
        { p: "junoK", t: 35 },
        { p: "junoLift", t: 80, e: "out" },
        { p: "junoTuck", t: 120, e: "lin" },
        { p: "junoFly", t: 45, dx: 1, hit: "tF", knock: true },
        { p: "junoFly", t: 60 },
        { p: "junoHome", t: 180, e: "in" }
      ],
      special: [
        { p: "flick", t: 180 },
        { p: "leap", t: 150, e: "out", dx: 14 },
        { p: "jabAir", t: 70, dx: 6, hit: "hF", push: 1 },
        { p: "jabAir", t: 110 },
        { p: "snap", t: 80, dx: 1, hit: "hB", knock: true, fx: "ring" },
        { p: "snap", t: 200 },
        { p: "st1", t: 510, e: "io" }
      ],
      stumble: [
        { p: "taunt1", t: 220 },
        { p: "hit", t: 230 },
        { p: "stW", t: 250 },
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
      light: 44,
      medium: 44,
      heavy: 44,
      launcher: 44,
      blocked: 44,
      chain: 44,
      special: 59,
      stumble: 55
    },
    effects: {
      special: ["ring"]
    },
    lines: {
      intro: ["Juno lights up the flats!", "The Neon Flicker is here."],
      medium: ["A bright jab from Juno.", "Juno flicks it on."],
      heavy: ["Juno flips the switch!", "A glowing kick!"],
      launcher: ["Up into the lights!", "Juno sends it sky high."],
      chain: ["Four flashes in a row!", "Juno blinks through the chain."],
      special: ["Lights on!", "Juno signs it in neon!"],
      stumble: ["A flicker in the wiring.", "Back to full glow.", "Lights coming back."],
      blocked: ["The guard dims it.", "That one stays dark."],
      victory: ["Brightest on the flats!", "Juno is still glowing!"],
      taunt: ["Too bright?", "Can you keep up?", "Watch the gloves!"]
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).juno = F;
})(this);
