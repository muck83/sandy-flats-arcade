/* Integer Fighters: Pip Dial. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "pip",
    cpu: false,
    name: "Pip Dial",
    title: "the Night Host",
    special: "ECHO CHECK",
    dance: ["up", "down", "up", "right"],
    style: "Zoner",
    build: { shoulders: 1.2, hips: 1.1, belly: 0.3, chest: 0, neck: 0.7 },
    len: { th: 13, sh: 13, tor: 20, neck: 2, head: 9, ua: 10, fa: 10, foot: 5 },
    w: { th: 8, sh: 7, ua: 6, fa: 5, tor: 14, glove: 3.5 },
    col: { out: "#140c1c", skin: "#794432", skinD: "#522839", top: "#ad82ff", topD: "#624394", leg: "#301850", legD: "#140c1c", shoe: "#faf081", glove: "#afebff", hair: "#140c1c", acc: "#ffee72" },
    features: { hair: { style: "crop" }, headwear: { style: "phones" }, trail: { style: "none" }, torso: { style: "vest" } },
    po: {
      st1: { lean: 18, head: 12, aF: [50, 90], aB: [150, 150], lF: [45, -80], lB: [-25, -55], air: 0, rot: 0, sx: 0 },
      st2: { lean: 22, head: 18, aF: [56, 84], aB: [150, 150], lF: [50, -88], lB: [-28, -60], air: 0, rot: 0, sx: 0 },
      dash: { lean: 22, head: -6, aF: [40, 90], aB: [-40, 60], lF: [70, -90], lB: [-50, -40], air: 0, rot: 0, sx: 0 },
      hit: { lean: -24, head: -6, aF: [-4, 48], aB: [-24, 42], lF: [30, -50], lB: [-20, -40], air: 0, rot: 0, sx: -6 },
      block: { lean: 14, head: 20, aF: [150, 140], aB: [160, 140], lF: [45, -80], lB: [-25, -55], air: 0, rot: 0, sx: 0 },
      cheer: { lean: -2, head: 4, aF: [170, 8], aB: [150, 10], lF: [30, -40], lB: [-20, -30], air: 3, rot: 0, sx: 0 },
      cheer2: { lean: 4, head: 4, aF: [150, 30], aB: [160, 20], lF: [30, -40], lB: [-20, -30], air: 0, rot: 0, sx: 0 },
      hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
      pipHopBack: { lean: -6, head: 10, aF: [60, 110], aB: [60, 110], lF: [30, -70], lB: [-10, -60], air: 16, rot: 0, sx: 0 },
      pipPing: { lean: 20, head: 4, aF: [90, 0], aB: [150, 150], lF: [50, -60], lB: [-40, -30], air: 0, rot: 0, sx: 0 },
      pipSlide: { lean: 30, head: 16, aF: [30, 100], aB: [20, 100], lF: [70, -100], lB: [-60, -40], air: 0, rot: 0, sx: 0 },
      pipCup: { lean: 10, head: 24, aF: [150, 150], aB: [155, 150], lF: [45, -90], lB: [-25, -60], air: 0, rot: 0, sx: 0 },
      pipBlast: { lean: 24, head: 0, aF: [85, 5], aB: [80, 10], lF: [60, -60], lB: [-50, -20], air: 0, rot: 0, sx: 0 },
      pipFlinch: { lean: -12, head: -10, aF: [60, 60], aB: [150, 150], lF: [30, -50], lB: [-20, -40], air: 0, rot: 0, sx: -3 },
      pipDart: { lean: 42, head: -10, aF: [60, 100], aB: [50, 100], lF: [80, -90], lB: [-60, -30], air: 0, rot: 0, sx: 0 },
      pipShoveF: { lean: 34, head: -6, aF: [85, 0], aB: [30, 100], lF: [60, -60], lB: [-50, -20], air: 0, rot: 0, sx: 6 },
      pipShoveB: { lean: 38, head: -6, aF: [20, 100], aB: [88, 0], lF: [70, -70], lB: [-50, -10], air: 0, rot: 0, sx: 8 },
      pipSquat: { lean: 26, head: -6, aF: [20, 120], aB: [10, 120], lF: [70, -130], lB: [-20, -100], air: 0, rot: 0, sx: 0 },
      pipRise: { lean: 6, head: -10, aF: [120, 40], aB: [110, 40], lF: [40, -60], lB: [-20, -50], air: 26, rot: 0, sx: 0 },
      pipPop: { lean: 6, head: -14, aF: [100, 0], aB: [110, 0], lF: [20, -30], lB: [-20, -40], air: 46, rot: 0, sx: 0 },
      pipFall: { lean: 10, head: 0, aF: [100, 40], aB: [90, 40], lF: [40, -70], lB: [-20, -60], air: 18, rot: 0, sx: 0 },
      pipLand: { lean: 26, head: -6, aF: [40, 100], aB: [30, 100], lF: [70, -120], lB: [-20, -90], air: 0, rot: 0, sx: 0 },
      pipHop: { lean: 10, head: -6, aF: [40, 110], aB: [30, 110], lF: [70, -120], lB: [-20, -100], air: 30, rot: 0, sx: 0 },
      pipFlyPush: { lean: 24, head: -8, aF: [80, 0], aB: [76, 4], lF: [20, -60], lB: [-30, -40], air: 16, rot: 0, sx: 0 },
      pipListen: { lean: 14, head: 26, aF: [40, 100], aB: [155, 150], lF: [50, -90], lB: [-25, -60], air: 0, rot: 0, sx: 0 },
      pipCharge: { lean: -16, head: 20, aF: [150, 150], aB: [155, 150], lF: [40, -80], lB: [-30, -50], air: 0, rot: 0, sx: 0 },
      pipBurst: { lean: 20, head: -6, aF: [110, 0], aB: [70, 0], lF: [60, -50], lB: [-50, -10], air: 0, rot: 0, sx: 4 },
      pipLeap: { lean: 20, head: -6, aF: [160, 10], aB: [150, 10], lF: [60, -110], lB: [-10, -90], air: 44, rot: 0, sx: 0 },
      pipDive: { lean: 30, head: -30, aF: [170, 0], aB: [165, 0], lF: [-10, -10], lB: [-20, -10], air: 24, rot: 60, sx: 0 },
      pipRoll: { lean: 40, head: 30, aF: [60, 120], aB: [40, 120], lF: [110, -140], lB: [100, -140], air: 0, rot: 240, sx: 0 },
      pipHome: { lean: 18, head: 12, aF: [50, 90], aB: [150, 150], lF: [45, -80], lB: [-25, -55], air: 0, rot: 360, sx: 0 },
      pipReel: { lean: -20, head: -14, aF: [150, 150], aB: [155, 150], lF: [30, -40], lB: [-20, -30], air: 0, rot: 0, sx: 0 },
      pipWobble: { lean: 26, head: 20, aF: [-40, 60], aB: [150, 150], lF: [50, -80], lB: [-10, -40], air: 0, rot: 0, sx: 0 },
      pipCup2: { lean: 24, head: 30, aF: [60, 90], aB: [155, 150], lF: [50, -90], lB: [-25, -60], air: 0, rot: 0, sx: 0 },
      pipDJ1: { lean: 6, head: 16, aF: [70, 80], aB: [155, 150], lF: [40, -60], lB: [-20, -40], air: 0, rot: 0, sx: 0 },
      pipDJ2: { lean: 2, head: -4, aF: [160, 10], aB: [155, 150], lF: [30, -40], lB: [-20, -30], air: 6, rot: 0, sx: 0 }
    },
    moves: {
      light: [
        { p: "pipHopBack", t: 110, e: "io", dx: -24 },
        { p: "pipPing", t: 140, hit: "hF", shot: "wave" },
        { p: "pipPing", t: 70 },
        { p: "st1", t: 80, e: "io" }
      ],
      medium: [
        { p: "pipSlide", t: 130, e: "io", dx: -24 },
        { p: "pipCup", t: 100 },
        { p: "pipBlast", t: 150, hit: "hF", shot: "wave" },
        { p: "pipBlast", t: 50 },
        { p: "st1", t: 70, e: "io" }
      ],
      heavy: [
        { p: "pipDart", t: 120, e: "io", dx: 10 },
        { p: "pipShoveF", t: 50, dx: 0, hit: "hF", push: 1 },
        { p: "pipShoveF", t: 60 },
        { p: "pipShoveB", t: 50, dx: 2, hit: "hB", push: 12 },
        { p: "pipShoveB", t: 130 },
        { p: "pipHopBack", t: 90, dx: -4 },
        { p: "st1", t: 100, e: "io" }
      ],
      launcher: [
        { p: "pipSquat", t: 130, e: "io" },
        { p: "pipRise", t: 110, e: "out", dx: 10 },
        { p: "pipPop", t: 60, dx: 7, hit: "hF", knock: true },
        { p: "pipPop", t: 90 },
        { p: "pipFall", t: 120, e: "in" },
        { p: "pipLand", t: 90 },
        { p: "st1", t: 100, e: "io" }
      ],
      blocked: [
        { p: "pipHopBack", t: 110, e: "io", dx: -24 },
        { p: "pipPing", t: 140, hit: "hF", shot: "wave" },
        { p: "pipFlinch", t: 100 },
        { p: "st1", t: 150, e: "io" }
      ],
      chain: [
        { p: "pipHopBack", t: 100, e: "io", dx: -24 },
        { p: "pipPing", t: 100, hit: "hF", shot: "wave", push: 1 },
        { p: "pipHopBack", t: 60, e: "io", dx: -10 },
        { p: "pipBlast", t: 100, hit: "hF", shot: "wave", push: 1 },
        { p: "pipBlast", t: 20 },
        { p: "pipDart", t: 90, dx: 40 },
        { p: "pipShoveF", t: 50, dx: 4, hit: "hF", push: 1 },
        { p: "pipShoveF", t: 30 },
        { p: "pipHop", t: 90, dx: 3 },
        { p: "pipFlyPush", t: 60, dx: 0, hit: "hF", knock: true },
        { p: "pipFlyPush", t: 80 },
        { p: "pipLand", t: 110, e: "in" },
        { p: "st1", t: 210, e: "io" }
      ],
      special: [
        { p: "pipListen", t: 160 },
        { p: "pipCharge", t: 140, e: "io", dx: -6 },
        { p: "pipBurst", t: 180, hit: "hF", shot: "wave", push: 2, fx: "echo" },
        { p: "pipBurst", t: 80 },
        { p: "pipLeap", t: 140, e: "out", dx: 28 },
        { p: "pipDive", t: 70, dx: 6, hit: "hF", knock: true },
        { p: "pipDive", t: 100 },
        { p: "pipRoll", t: 130, e: "lin" },
        { p: "pipHome", t: 300, e: "io" }
      ],
      stumble: [
        { p: "pipReel", t: 220 },
        { p: "pipWobble", t: 230 },
        { p: "pipReel", t: 250 },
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
        { p: "pipListen", t: 150 },
        { p: "pipCup2", t: 120 },
        { p: "pipListen", t: 120 },
        { p: "pipCup2", t: 120 },
        { p: "st1", t: 180 }
      ],
      victory: [
        { p: "pipDJ1", t: 300, e: "io" },
        { p: "pipDJ2", t: 300, e: "io" }
      ]
    },
    reach: {
      light: 44,
      medium: 44,
      heavy: 44,
      launcher: 44,
      blocked: 44,
      chain: 44,
      special: 62,
      stumble: 55
    },
    effects: {
      special: ["echo"]
    },
    lines: {
      intro: ["Pip is on air!", "Turn up the radio."],
      medium: ["Pip finds the beat.", "A clear signal from Pip."],
      heavy: ["Bass from the back row!", "Pip shoves on cue."],
      launcher: ["Pip hits a high note!", "Up past the aerial!"],
      chain: ["Four beats, one bar.", "Pip keeps time."],
      special: ["Pip sends an echo!", "The reply lands too!"],
      stumble: ["Back on air.", "The signal is clear.", "Take the next beat."],
      blocked: ["The guard mutes it.", "A quiet beat for Pip."],
      victory: ["That is a wrap!", "Stay tuned!"],
      taunt: ["Can you hear me?", "Any requests?", "One more verse?"]
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).pip = F;
})(this);
