/* Integer Fighters: Otto Mirage. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "otto",
    cpu: false,
    boss: true,
    name: "Otto Mirage",
    title: "the Heat Haze",
    special: "HEAT HAZE STEP",
    dance: ["left", "down", "up", "right"],
    len: { th: 16, sh: 16, tor: 22, neck: 3, head: 7, ua: 12, fa: 12, foot: 6 },
    w: { th: 9, sh: 7, ua: 6, fa: 6, tor: 15, glove: 3.6 },
    col: { out: "#140c1c", skin: "#8c5636", skinD: "#5c3220", top: "#ffd166", topD: "#a8701a", leg: "#2b3a55", legD: "#140c1c", shoe: "#ffe3b3", glove: "#ffb38a", hair: "#140c1c", acc: "#ff8a5c", trim: "#ffe08a" },
    features: { hair: { style: "crop" }, headwear: { style: "frames" }, trail: { style: "none" }, torso: { style: "vest" } },
    po: {
      st1: { lean: -6, head: 4, aF: [48, 74], aB: [22, 94], lF: [24, -24], lB: [-18, -18], air: 0, rot: 0, sx: 0 },
      st2: { lean: -2, head: 4, aF: [55, 63], aB: [22, 94], lF: [30, -40], lB: [-23, -25], air: 0, rot: 0, sx: 0 },
      dash: { lean: 9, head: 4, aF: [48, 74], aB: [-26, 65], lF: [56, -67], lB: [-47, -22], air: 0, rot: 0, sx: 0 },
      hit: { lean: -27, head: -8, aF: [-14, 48], aB: [-34, 42], lF: [24, -24], lB: [-18, -18], air: 0, rot: 0, sx: -6 },
      cheer: { lean: -8, head: 8, aF: [20, 70], aB: [10, 80], lF: [24, -24], lB: [-18, -18], air: 6, rot: 0, sx: 0 },
      cheer2: { lean: -10, head: 12, aF: [20, 70], aB: [10, 80], lF: [24, -24], lB: [-18, -18], air: 2, rot: 0, sx: 0 },
      hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
      ottoF: { lean: 16, head: -8, aF: [59, 0], aB: [22, 94], lF: [24, -24], lB: [-18, -18], air: 0, rot: 0, sx: 11.41 },
      ottoB: { lean: 16, head: -8, aF: [48, 74], aB: [89, 0], lF: [24, -24], lB: [-18, -18], air: 0, rot: 0, sx: 11.41 },
      ottoK: { lean: 16, head: -8, aF: [48, 74], aB: [22, 94], lF: [96, -6], lB: [-9, 0], air: 0, rot: 0, sx: 6.24 },
      ottoR: { lean: 16, head: -8, aF: [48, 74], aB: [22, 94], lF: [-9, 0], lB: [96, -6], air: 0, rot: 0, sx: 6.24 },
      ottoU: { lean: 16, head: -8, aF: [48, 74], aB: [22, 94], lF: [111, -6], lB: [-18, -15], air: 6, rot: 0, sx: 10.57 },
      ottoV: { lean: 16, head: -8, aF: [48, 74], aB: [22, 94], lF: [-18, -15], lB: [111, -6], air: 52, rot: 0, sx: 10.57 },
      ottoRise: { lean: 16, head: -8, aF: [48, 74], aB: [22, 94], lF: [-18, -15], lB: [70, -100], air: 42, rot: 0, sx: 10.57 },
      ottoLift: { lean: 22, head: 25, aF: [-36, 50], aB: [-65, 34], lF: [62, -105], lB: [-22, -75], air: 46, rot: 60, sx: 0 },
      ottoTuck: { lean: 22, head: 25, aF: [-36, 50], aB: [-65, 34], lF: [62, -105], lB: [-22, -75], air: 50, rot: 300, sx: 0 },
      ottoSpun: { lean: 16, head: -8, aF: [48, 74], aB: [22, 94], lF: [-9, 0], lB: [96, -6], air: 24, rot: 360, sx: 6.24 },
      ottoFly: { lean: 16, head: -8, aF: [48, 74], aB: [22, 94], lF: [-18, -15], lB: [111, -6], air: 28, rot: 360, sx: 10.57 },
      ottoHome: { lean: -6, head: 4, aF: [48, 74], aB: [22, 94], lF: [24, -24], lB: [-18, -18], air: 0, rot: 360, sx: 0 },
      sway: { lean: -22, head: 10, aF: [20, 60], aB: [-20, 40], lF: [24, -24], lB: [-18, -18], air: 0, rot: 0, sx: 0 },
      glide: { lean: 30, head: -10, aF: [40, 100], aB: [-60, 60], lF: [60, -40], lB: [-60, -20], air: 6, rot: 0, sx: 0 },
      float: { lean: 22, head: 25, aF: [-36, 50], aB: [-65, 34], lF: [62, -105], lB: [-22, -75], air: 32, rot: 0, sx: 0 },
      haze: { lean: 16, head: -8, aF: [48, 74], aB: [22, 94], lF: [-9, 0], lB: [96, -6], air: 20, rot: 0, sx: 6.24 },
      cool: { lean: 22, head: -8, aF: [48, 74], aB: [22, 94], lF: [56, -100], lB: [-24, -78], air: 0, rot: 0, sx: 0 }
    },
    moves: {
      light: [
        { p: "stW", t: 144, e: "io" },
        { p: "ottoF", t: 45, dx: 7, hit: "hF" },
        { p: "ottoF", t: 152 },
        { p: "st1", t: 59, e: "io" }
      ],
      medium: [
        { p: "taunt2", t: 180, e: "io" },
        { p: "ottoB", t: 45, dx: 7, hit: "hB" },
        { p: "ottoB", t: 190 },
        { p: "st1", t: 85, e: "io" }
      ],
      heavy: [
        { p: "ottoLift", t: 100, e: "out" },
        { p: "ottoTuck", t: 130, e: "lin" },
        { p: "ottoSpun", t: 45, dx: 7, hit: "tB", push: 12 },
        { p: "ottoSpun", t: 120 },
        { p: "ottoHome", t: 205, e: "in" }
      ],
      launcher: [
        { p: "kickW", t: 150, e: "io" },
        { p: "ottoRise", t: 130, e: "out" },
        { p: "ottoV", t: 45, dx: 7, hit: "tB", knock: true },
        { p: "ottoV", t: 80 },
        { p: "st1", t: 170, e: "in" },
        { p: "crouch", t: 60, e: "out" },
        { p: "st1", t: 65, e: "io" }
      ],
      blocked: [
        { p: "stW", t: 180, e: "io" },
        { p: "ottoF", t: 45, dx: 7, hit: "hF" },
        { p: "ottoF", t: 190 },
        { p: "st1", t: 85, e: "io" }
      ],
      chain: [
        { p: "stW", t: 295, e: "io" },
        { p: "ottoF", t: 45, dx: 7, hit: "hF", push: 1 },
        { p: "ottoF", t: 35 },
        { p: "taunt2", t: 40 },
        { p: "ottoB", t: 45, dx: 1, hit: "hB", push: 1 },
        { p: "ottoB", t: 35 },
        { p: "stW", t: 40 },
        { p: "ottoR", t: 45, dx: 1, hit: "tB", push: 1 },
        { p: "ottoR", t: 35 },
        { p: "ottoLift", t: 80, e: "out" },
        { p: "ottoTuck", t: 120, e: "lin" },
        { p: "ottoFly", t: 45, dx: 1, hit: "tB", knock: true },
        { p: "ottoFly", t: 60 },
        { p: "ottoHome", t: 180, e: "in" }
      ],
      special: [
        { p: "sway", t: 200, fx: "mirage" },
        { p: "glide", t: 200, dx: 24, fx: "mirage" },
        { p: "float", t: 140, e: "out", dx: 8, fx: "mirage" },
        { p: "haze", t: 95, dx: 6, hit: "tB", knock: true },
        { p: "haze", t: 200 },
        { p: "cool", t: 165, e: "in" },
        { p: "st1", t: 300, e: "io" }
      ],
      stumble: [
        { p: "stW", t: 220 },
        { p: "dash", t: 230 },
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
      special: 77,
      stumble: 55
    },
    effects: {
      special: ["mirage"]
    },
    lines: {
      intro: ["Otto shimmers into view.", "Is that Otto, or the heat?"],
      medium: ["Otto was never there!", "A cool tap from Otto."],
      heavy: ["Otto ripples through.", "A kick out of the haze!"],
      launcher: ["Up on the hot air!", "Otto rises like a heat wave."],
      chain: ["Four hits from four Ottos!", "Otto melts through the chain."],
      special: ["Which one is real?", "Otto steps out of the haze!"],
      stumble: ["The heat fades.", "Otto finds his feet.", "Too warm for that."],
      blocked: ["The guard sees through it.", "The mirage meets a wall."],
      victory: ["Cool as a desert night.", "Otto never broke a sweat."],
      taunt: ["Seeing double?", "Over here!", "Hot out today?"]
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).otto = F;
})(this);
