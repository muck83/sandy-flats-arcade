/* Integer Fighters: Nova Crown. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "nova",
    cpu: false,
    boss: true,
    name: "Nova Crown",
    title: "the Champion",
    special: "GOLD STANDARD",
    dance: ["up", "right", "left", "down"],
    len: { th: 15, sh: 15, tor: 24, neck: 3, head: 8, ua: 12, fa: 12, foot: 6 },
    w: { th: 10, sh: 9, ua: 7, fa: 7, tor: 17, glove: 4.4 },
    col: { out: "#140c1c", skin: "#4a2a1e", skinD: "#2d1711", top: "#b99aff", topD: "#5b3fa8", leg: "#2a1840", legD: "#140c1c", shoe: "#ffd75e", glove: "#fff1c2", hair: "#140c1c", acc: "#ff6a86", trim: "#ffc83a" },
    features: { hair: { style: "bun" }, headwear: { style: "band" }, trail: { style: "cape" }, torso: { style: "sash" }, belt: { style: "gold" } },
    po: {
      st1: { lean: 2, head: 6, aF: [58, 92], aB: [-36, 150], lF: [36, -36], lB: [-30, -18], air: 0, rot: 0, sx: 0 },
      st2: { lean: 6, head: 6, aF: [65, 81], aB: [-36, 150], lF: [42, -52], lB: [-35, -25], air: 0, rot: 0, sx: 0 },
      dash: { lean: 17, head: 6, aF: [58, 92], aB: [-84, 65], lF: [56, -67], lB: [-47, -22], air: 0, rot: 0, sx: 0 },
      hit: { lean: -27, head: -6, aF: [-4, 48], aB: [-92, 42], lF: [36, -36], lB: [-30, -18], air: 0, rot: 0, sx: -7 },
      cheer: { lean: -6, head: 10, aF: [175, 4], aB: [-36, 150], lF: [36, -36], lB: [-30, -18], air: 4, rot: 0, sx: 0 },
      cheer2: { lean: -4, head: 8, aF: [160, 20], aB: [170, 10], lF: [36, -36], lB: [-30, -18], air: 0, rot: 0, sx: 0 },
      hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
      novaF: { lean: 30, head: -15, aF: [45, 0], aB: [-36, 150], lF: [36, -36], lB: [-30, -18], air: 0, rot: 0, sx: 16.14 },
      novaB: { lean: 30, head: -15, aF: [58, 92], aB: [75, 0], lF: [36, -36], lB: [-30, -18], air: 0, rot: 0, sx: 16.14 },
      novaK: { lean: 30, head: -15, aF: [58, 92], aB: [-36, 150], lF: [96, -6], lB: [-9, 0], air: 0, rot: 0, sx: 21.64 },
      novaR: { lean: 30, head: -15, aF: [58, 92], aB: [-36, 150], lF: [-9, 0], lB: [96, -6], air: 0, rot: 0, sx: 21.64 },
      novaU: { lean: 30, head: -15, aF: [58, 92], aB: [-36, 150], lF: [111, -6], lB: [-18, -15], air: 46, rot: 0, sx: 25.82 },
      novaV: { lean: 30, head: -15, aF: [58, 92], aB: [-36, 150], lF: [-18, -15], lB: [111, -6], air: 6, rot: 0, sx: 25.82 },
      novaRise: { lean: 30, head: -15, aF: [58, 92], aB: [-36, 150], lF: [70, -100], lB: [-18, -15], air: 37, rot: 0, sx: 25.82 },
      novaLift: { lean: 18, head: 22, aF: [-30, 60], aB: [-55, 44], lF: [56, -96], lB: [-20, -66], air: 40, rot: 60, sx: 0 },
      novaTuck: { lean: 18, head: 22, aF: [-30, 60], aB: [-55, 44], lF: [56, -96], lB: [-20, -66], air: 44, rot: 300, sx: 0 },
      novaSpun: { lean: 30, head: -15, aF: [58, 92], aB: [-36, 150], lF: [96, -6], lB: [-9, 0], air: 18, rot: 360, sx: 21.64 },
      novaFly: { lean: 30, head: -15, aF: [58, 92], aB: [-36, 150], lF: [111, -6], lB: [-18, -15], air: 22, rot: 360, sx: 25.82 },
      novaHome: { lean: 2, head: 6, aF: [58, 92], aB: [-36, 150], lF: [36, -36], lB: [-30, -18], air: 0, rot: 360, sx: 0 },
      salute: { lean: -6, head: 10, aF: [175, 4], aB: [-36, 150], lF: [36, -36], lB: [-30, -18], air: 0, rot: 0, sx: 0 },
      soar: { lean: 20, head: 22, aF: [-30, 60], aB: [-55, 44], lF: [56, -96], lB: [-20, -66], air: 42, rot: 0, sx: 0 },
      kickAir: { lean: 30, head: -15, aF: [58, 92], aB: [-36, 150], lF: [111, -6], lB: [-18, -15], air: 24, rot: 0, sx: 25.82 },
      land: { lean: 30, head: -15, aF: [58, 92], aB: [20, 100], lF: [56, -80], lB: [-30, -40], air: 0, rot: 0, sx: 16.14 },
      finish: { lean: 30, head: -15, aF: [58, 92], aB: [75, 0], lF: [40, -40], lB: [-35, -18], air: 0, rot: 0, sx: 16.14 }
    },
    moves: {
      light: [
        { p: "jabW", t: 208, e: "io" },
        { p: "novaF", t: 35, dx: 2, hit: "hF" },
        { p: "novaF", t: 92 },
        { p: "st1", t: 65, e: "io" }
      ],
      medium: [
        { p: "crossW", t: 260, e: "io" },
        { p: "novaB", t: 35, dx: 2, hit: "hB" },
        { p: "novaB", t: 115 },
        { p: "st1", t: 90, e: "io" }
      ],
      heavy: [
        { p: "novaLift", t: 140, e: "out" },
        { p: "novaTuck", t: 170, e: "lin" },
        { p: "novaSpun", t: 35, dx: 2, hit: "tF", push: 12 },
        { p: "novaSpun", t: 90 },
        { p: "novaHome", t: 165, e: "in" }
      ],
      launcher: [
        { p: "crouch", t: 180, e: "io" },
        { p: "novaRise", t: 150, e: "out" },
        { p: "novaU", t: 35, dx: 2, hit: "tF", knock: true },
        { p: "novaU", t: 70 },
        { p: "st1", t: 160, e: "in" },
        { p: "crouch", t: 60, e: "out" },
        { p: "st1", t: 45, e: "io" }
      ],
      blocked: [
        { p: "jabW", t: 260, e: "io" },
        { p: "novaF", t: 35, dx: 2, hit: "hF" },
        { p: "novaF", t: 115 },
        { p: "st1", t: 90, e: "io" }
      ],
      chain: [
        { p: "jabW", t: 360, e: "io" },
        { p: "novaF", t: 35, dx: 2, hit: "hF", push: 1 },
        { p: "novaF", t: 35 },
        { p: "crossW", t: 40 },
        { p: "novaB", t: 35, dx: 1, hit: "hB", push: 1 },
        { p: "novaB", t: 35 },
        { p: "dash", t: 40 },
        { p: "novaK", t: 35, dx: 1, hit: "tF", push: 1 },
        { p: "novaK", t: 35 },
        { p: "novaLift", t: 90, e: "out" },
        { p: "novaTuck", t: 140, e: "lin" },
        { p: "novaFly", t: 35, dx: 1, hit: "tF", knock: true },
        { p: "novaFly", t: 40 },
        { p: "novaHome", t: 145, e: "in" }
      ],
      special: [
        { p: "salute", t: 260 },
        { p: "soar", t: 180, e: "out", dx: 14, fx: "dust" },
        { p: "kickAir", t: 90, dx: 6, hit: "tF", push: 1 },
        { p: "land", t: 120, e: "in" },
        { p: "finish", t: 55, dx: 1, hit: "hB", knock: true, fx: "ring" },
        { p: "finish", t: 250 },
        { p: "st1", t: 345, e: "io" }
      ],
      stumble: [
        { p: "cheer", t: 220 },
        { p: "block", t: 230 },
        { p: "hop", t: 250 },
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
      light: 48,
      medium: 48,
      heavy: 48,
      launcher: 48,
      blocked: 48,
      chain: 48,
      special: 68,
      stumble: 55
    },
    effects: {
      special: ["dust", "ring"]
    },
    lines: {
      intro: ["The Champion takes the stage!", "Nova Crown, the one to beat."],
      medium: ["A champion jab.", "Nova makes it look easy."],
      heavy: ["A title-winning kick!", "Nova flips for the crowd."],
      launcher: ["Nova lifts the trophy!", "Up to the top step!"],
      chain: ["Four in a row, champion style!", "Nova runs the whole chain."],
      special: ["The gold standard!", "That is how a champion finishes!"],
      stumble: ["Even champions slip.", "Nova fixes the cape.", "Back to the top."],
      blocked: ["The guard holds the champion.", "Not this time, Nova."],
      victory: ["Still the Champion!", "The crown stays on!"],
      taunt: ["Want the title?", "Ready for the final?", "Earn it!"]
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).nova = F;
})(this);
