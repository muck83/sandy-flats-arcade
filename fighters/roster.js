/* Integer Fighters: the roster as plain data (8 playable fighters and Bob Loop, the computer sparring partner).
   Designed by another AI from docs/integer-fighters/character-brief.md; see roster.md for each fighter's story,
   colours, lines, reach checks and the drawing notes for features and effects. Converted to plain data so any value
   can be edited by hand. No damage, meter or chain numbers here: the game sets those, so every fighter is equally strong.
   Poses use the rig's format (docs/integer-fighters/prototype/pixel-fighter-test.html): angles in degrees, 0 = straight
   down, + = towards the opponent. A move is a list of keys { p, t, e, dx, hit, push, knock, fx } played in order. */
(function (root) {
  'use strict';
  var FIGHTERS = [
    {
      key: "kes",
      cpu: false,
      name: "Kes Vane",
      title: "the Wind Scout",
      special: "CROSSWIND SKIP",
      len: { th: 16, sh: 16, tor: 22, neck: 3, head: 7, ua: 12, fa: 12, foot: 6 },
      w: { th: 7, sh: 6, ua: 5, fa: 5, tor: 12, glove: 3.2 },
      col: { out: "#140c1c", skin: "#b9784a", skinD: "#83442a", top: "#19c5af", topD: "#116860", leg: "#253568", legD: "#140c1c", shoe: "#fff6d3", glove: "#ff536f", hair: "#140c1c", acc: "#ff495b" },
      features: { hair: { style: "spikes" }, headwear: { style: "band" }, trail: { style: "scarf" }, torso: { style: "vest" } },
      po: {
        st1: { lean: 12, head: -6, aF: [38, 109], aB: [8, 111], lF: [30, -30], lB: [-25, -18], air: 0, rot: 0, sx: 0 },
        st2: { lean: 16, head: -6, aF: [45, 98], aB: [8, 111], lF: [36, -46], lB: [-30, -25], air: 0, rot: 0, sx: 0 },
        dash: { lean: 26, head: -6, aF: [38, 109], aB: [-40, 65], lF: [55, -67], lB: [-47, -22], air: 0, rot: 0, sx: 0 },
        hit: { lean: -27, head: -22, aF: [-27, 48], aB: [-50, 42], lF: [30, -30], lB: [-25, -18], air: 0, rot: 0, sx: -5 },
        cheer: { lean: 4, head: -6, aF: [174, 8], aB: [60, 10], lF: [30, -30], lB: [-25, -18], air: 3, rot: 0, sx: 0 },
        cheer2: { lean: -6, head: -6, aF: [152, 42], aB: [76, 23], lF: [30, -30], lB: [-25, -18], air: 0, rot: 0, sx: 0 },
        hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
        coil: { lean: 23, head: 25, aF: [-36, 50], aB: [-65, 34], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
        spin: { lean: 23, head: 25, aF: [-36, 50], aB: [-65, 34], lF: [62, -105], lB: [-22, -75], air: 34, rot: 205, sx: 0 },
        wheel: { lean: 6, head: -3, aF: [38, 109], aB: [8, 111], lF: [96, -6], lB: [-9, 0], air: 9, rot: 360, sx: -3.56 },
        land: { lean: 23, head: 25, aF: [-36, 50], aB: [-65, 34], lF: [62, -105], lB: [-22, -75], air: 0, rot: 360, sx: 0 },
        home: { lean: 12, head: -6, aF: [38, 109], aB: [8, 111], lF: [30, -30], lB: [-25, -18], air: 0, rot: 360, sx: 0 },
        kesF: { lean: 6, head: -3, aF: [69, 0], aB: [8, 111], lF: [30, -30], lB: [-25, -18], air: 0, rot: 0, sx: 6.53 },
        kesB: { lean: 6, head: -3, aF: [38, 109], aB: [99, 0], lF: [30, -30], lB: [-25, -18], air: 0, rot: 0, sx: 6.53 },
        kesK: { lean: 6, head: -3, aF: [38, 109], aB: [8, 111], lF: [96, -6], lB: [-9, 0], air: 0, rot: 0, sx: -3.56 },
        kesR: { lean: 6, head: -3, aF: [38, 109], aB: [8, 111], lF: [-9, 0], lB: [96, -6], air: 0, rot: 0, sx: -3.56 },
        kesU: { lean: 6, head: -3, aF: [38, 109], aB: [8, 111], lF: [111, -6], lB: [-18, -15], air: 58, rot: 0, sx: 0.77 },
        kesV: { lean: 6, head: -3, aF: [38, 109], aB: [8, 111], lF: [-18, -15], lB: [111, -6], air: 6, rot: 0, sx: 0.77 },
        kesRise: { lean: 6, head: -3, aF: [38, 109], aB: [8, 111], lF: [70, -100], lB: [-18, -15], air: 46, rot: 0, sx: 0.77 },
        kesLift: { lean: 24, head: 25, aF: [-40, 46], aB: [-68, 30], lF: [66, -112], lB: [-18, -84], air: 52, rot: 60, sx: 0 },
        kesTuck: { lean: 24, head: 25, aF: [-40, 46], aB: [-68, 30], lF: [66, -112], lB: [-18, -84], air: 56, rot: 300, sx: 0 },
        kesFly: { lean: 6, head: -3, aF: [38, 109], aB: [8, 111], lF: [111, -6], lB: [-18, -15], air: 34, rot: 360, sx: 0.77 },
        kesSpun: { lean: 6, head: -3, aF: [38, 109], aB: [8, 111], lF: [96, -6], lB: [-9, 0], air: 30, rot: 360, sx: -3.56 }
      },
      moves: {
        light: [
          { p: "jabW", t: 80, e: "io" },
          { p: "kesF", t: 50, dx: 13, hit: "hF" },
          { p: "kesF", t: 132 },
          { p: "st1", t: 138, e: "io" }
        ],
        medium: [
          { p: "kickW", t: 100, e: "io" },
          { p: "kesB", t: 50, dx: 13, hit: "hB" },
          { p: "kesB", t: 165 },
          { p: "st1", t: 185, e: "io" }
        ],
        heavy: [
          { p: "kesLift", t: 110, e: "out" },
          { p: "kesTuck", t: 120, e: "lin" },
          { p: "kesSpun", t: 50, dx: 13, hit: "tF", push: 12 },
          { p: "kesSpun", t: 100 },
          { p: "home", t: 220, e: "in" }
        ],
        launcher: [
          { p: "crouch", t: 120, e: "io" },
          { p: "kesRise", t: 130, e: "out" },
          { p: "kesU", t: 50, dx: 13, hit: "tF", knock: true },
          { p: "kesU", t: 80 },
          { p: "st1", t: 170, e: "in" },
          { p: "crouch", t: 60, e: "out" },
          { p: "st1", t: 90, e: "io" }
        ],
        blocked: [
          { p: "jabW", t: 100, e: "io" },
          { p: "kesF", t: 50, dx: 13, hit: "hF" },
          { p: "kesF", t: 165 },
          { p: "st1", t: 185, e: "io" }
        ],
        chain: [
          { p: "jabW", t: 180, e: "io" },
          { p: "kesF", t: 55, dx: 13, hit: "hF", push: 1 },
          { p: "kesF", t: 35 },
          { p: "kickW", t: 40 },
          { p: "kesB", t: 55, dx: 1, hit: "hB", push: 1 },
          { p: "kesB", t: 35 },
          { p: "dash", t: 40 },
          { p: "kesK", t: 55, dx: 1, hit: "tF", push: 1 },
          { p: "kesK", t: 35 },
          { p: "kesLift", t: 80, e: "out" },
          { p: "kesTuck", t: 120, e: "lin" },
          { p: "kesFly", t: 55, dx: 1, hit: "tF", knock: true },
          { p: "kesFly", t: 75 },
          { p: "home", t: 240, e: "in" }
        ],
        special: [
          { p: "coil", t: 100 },
          { p: "spin", t: 175, dx: 22, fx: "tornado" },
          { p: "wheel", t: 95, dx: 14, hit: "tF", knock: true },
          { p: "wheel", t: 200 },
          { p: "land", t: 170 },
          { p: "home", t: 560 }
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
          { p: "kdLie", t: 170, dx: -10, e: "in", fx: "dust" },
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
        special: 66,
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
    },
    {
      key: "tansy",
      cpu: false,
      name: "Tansy Track",
      title: "the Parcel Hare",
      special: "RETURN ADDRESS",
      len: { th: 16, sh: 16, tor: 22, neck: 3, head: 7, ua: 12, fa: 12, foot: 6 },
      w: { th: 7, sh: 6, ua: 5, fa: 5, tor: 11, glove: 3.4 },
      col: { out: "#140c1c", skin: "#c08b69", skinD: "#805445", top: "#f8eee0", topD: "#947d73", leg: "#542449", legD: "#140c1c", shoe: "#ffd5ad", glove: "#e62f63", hair: "#140c1c", acc: "#c53265" },
      features: { hair: { style: "crop" }, headwear: { style: "ears" }, trail: { style: "none" }, torso: { style: "sash" } },
      po: {
        st1: { lean: 22, head: -11, aF: [14, 133], aB: [-39, 158], lF: [48, -48], lB: [-43, -18], air: 0, rot: 0, sx: 0 },
        st2: { lean: 26, head: -11, aF: [21, 122], aB: [-39, 158], lF: [54, -64], lB: [-48, -25], air: 0, rot: 0, sx: 0 },
        dash: { lean: 31, head: -11, aF: [14, 133], aB: [-87, 65], lF: [61, -67], lB: [-47, -22], air: 0, rot: 0, sx: 0 },
        hit: { lean: -33, head: -32, aF: [-51, 48], aB: [-97, 42], lF: [48, -48], lB: [-43, -18], air: 0, rot: 0, sx: -5 },
        cheer: { lean: 7.3333, head: -11, aF: [94, 8], aB: [157, 10], lF: [48, -48], lB: [-43, -18], air: 3, rot: 0, sx: 0 },
        cheer2: { lean: -11, head: -11, aF: [72, 42], aB: [173, 23], lF: [48, -48], lB: [-43, -18], air: 0, rot: 0, sx: 0 },
        hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
        ready: { lean: -16, head: 25, aF: [-36, 50], aB: [-65, 34], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
        flip: { lean: 23, head: 25, aF: [-36, 50], aB: [-65, 34], lF: [62, -105], lB: [-22, -75], air: 38, rot: -202, sx: 0 },
        heel: { lean: 6, head: -3, aF: [14, 133], aB: [-39, 158], lF: [-18, -15], lB: [111, -6], air: 8, rot: -360, sx: 0.77 },
        back: { lean: 23, head: 25, aF: [-36, 50], aB: [-65, 34], lF: [62, -105], lB: [-22, -75], air: 0, rot: -360, sx: 0 },
        rest: { lean: 22, head: -11, aF: [14, 133], aB: [-39, 158], lF: [48, -48], lB: [-43, -18], air: 0, rot: -360, sx: 0 },
        tansyF: { lean: 6, head: -3, aF: [69, 0], aB: [-39, 158], lF: [48, -48], lB: [-43, -18], air: 0, rot: 0, sx: 6.53 },
        tansyB: { lean: 6, head: -3, aF: [14, 133], aB: [99, 0], lF: [48, -48], lB: [-43, -18], air: 0, rot: 0, sx: 6.53 },
        tansyK: { lean: 6, head: -3, aF: [14, 133], aB: [-39, 158], lF: [96, -6], lB: [-9, 0], air: 0, rot: 0, sx: -3.56 },
        tansyR: { lean: 6, head: -3, aF: [14, 133], aB: [-39, 158], lF: [-9, 0], lB: [96, -6], air: 0, rot: 0, sx: -3.56 },
        tansyU: { lean: 6, head: -3, aF: [14, 133], aB: [-39, 158], lF: [111, -6], lB: [-18, -15], air: 6, rot: 0, sx: 0.77 },
        tansyV: { lean: 6, head: -3, aF: [14, 133], aB: [-39, 158], lF: [-18, -15], lB: [111, -6], air: 58, rot: 0, sx: 0.77 },
        tansyRise: { lean: 6, head: -3, aF: [14, 133], aB: [-39, 158], lF: [-18, -15], lB: [70, -100], air: 46, rot: 0, sx: 0.77 },
        tansyLift: { lean: 24, head: 25, aF: [-40, 46], aB: [-68, 30], lF: [66, -112], lB: [-18, -84], air: 52, rot: -60, sx: 0 },
        tansyTuck: { lean: 24, head: 25, aF: [-40, 46], aB: [-68, 30], lF: [66, -112], lB: [-18, -84], air: 56, rot: -300, sx: 0 },
        tansyFly: { lean: 6, head: -3, aF: [14, 133], aB: [-39, 158], lF: [-18, -15], lB: [111, -6], air: 34, rot: -360, sx: 0.77 },
        tansySpun: { lean: 6, head: -3, aF: [14, 133], aB: [-39, 158], lF: [-9, 0], lB: [96, -6], air: 30, rot: -360, sx: -3.56 }
      },
      moves: {
        light: [
          { p: "hop", t: 80, e: "io" },
          { p: "tansyB", t: 50, dx: 13, hit: "hB" },
          { p: "tansyB", t: 132 },
          { p: "st1", t: 138, e: "io" }
        ],
        medium: [
          { p: "dash", t: 100, e: "io" },
          { p: "tansyF", t: 50, dx: 13, hit: "hF" },
          { p: "tansyF", t: 165 },
          { p: "st1", t: 185, e: "io" }
        ],
        heavy: [
          { p: "tansyLift", t: 110, e: "out" },
          { p: "tansyTuck", t: 120, e: "lin" },
          { p: "tansySpun", t: 50, dx: 13, hit: "tB", push: 12 },
          { p: "tansySpun", t: 100 },
          { p: "rest", t: 220, e: "in" }
        ],
        launcher: [
          { p: "stW", t: 120, e: "io" },
          { p: "tansyRise", t: 130, e: "out" },
          { p: "tansyV", t: 50, dx: 13, hit: "tB", knock: true },
          { p: "tansyV", t: 80 },
          { p: "st1", t: 170, e: "in" },
          { p: "crouch", t: 60, e: "out" },
          { p: "st1", t: 90, e: "io" }
        ],
        blocked: [
          { p: "hop", t: 100, e: "io" },
          { p: "tansyB", t: 50, dx: 13, hit: "hB" },
          { p: "tansyB", t: 165 },
          { p: "st1", t: 185, e: "io" }
        ],
        chain: [
          { p: "hop", t: 180, e: "io" },
          { p: "tansyB", t: 55, dx: 13, hit: "hB", push: 1 },
          { p: "tansyB", t: 35 },
          { p: "dash", t: 40 },
          { p: "tansyF", t: 55, dx: 1, hit: "hF", push: 1 },
          { p: "tansyF", t: 35 },
          { p: "kickW", t: 40 },
          { p: "tansyR", t: 55, dx: 1, hit: "tB", push: 1 },
          { p: "tansyR", t: 35 },
          { p: "tansyLift", t: 80, e: "out" },
          { p: "tansyTuck", t: 120, e: "lin" },
          { p: "tansyFly", t: 55, dx: 1, hit: "tB", knock: true },
          { p: "tansyFly", t: 75 },
          { p: "rest", t: 240, e: "in" }
        ],
        special: [
          { p: "ready", t: 110 },
          { p: "flip", t: 185, dx: 21, fx: "dust" },
          { p: "heel", t: 100, dx: 13, hit: "tB", knock: true },
          { p: "heel", t: 210 },
          { p: "back", t: 165 },
          { p: "rest", t: 530 }
        ],
        stumble: [
          { p: "taunt1", t: 220 },
          { p: "stW", t: 230 },
          { p: "taunt2", t: 250 },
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
          { p: "kdLie", t: 170, dx: -10, e: "in", fx: "dust" },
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
        special: 64,
        stumble: 55
      },
      effects: {
        special: ["dust"]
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
    },
    {
      key: "pip",
      cpu: false,
      name: "Pip Dial",
      title: "the Night Host",
      special: "ECHO CHECK",
      len: { th: 16, sh: 16, tor: 22, neck: 3, head: 8, ua: 12, fa: 12, foot: 6 },
      w: { th: 8, sh: 7, ua: 6, fa: 5, tor: 14, glove: 3.5 },
      col: { out: "#140c1c", skin: "#794432", skinD: "#522839", top: "#ad82ff", topD: "#624394", leg: "#301850", legD: "#140c1c", shoe: "#faf081", glove: "#afebff", hair: "#140c1c", acc: "#ffee72" },
      features: { hair: { style: "crop" }, headwear: { style: "phones" }, trail: { style: "none" }, torso: { style: "vest" } },
      po: {
        st1: { lean: -7, head: 3.5, aF: [61, 86], aB: [34, 85], lF: [20, -20], lB: [-15, -18], air: 0, rot: 0, sx: 0 },
        st2: { lean: -3, head: 3.5, aF: [68, 75], aB: [34, 85], lF: [26, -36], lB: [-20, -25], air: 0, rot: 0, sx: 0 },
        dash: { lean: 16.5, head: 3.5, aF: [61, 86], aB: [-14, 65], lF: [51.6667, -67], lB: [-47, -22], air: 0, rot: 0, sx: 0 },
        hit: { lean: -23.6667, head: -3, aF: [-4, 48], aB: [-24, 42], lF: [20, -20], lB: [-15, -18], air: 0, rot: 0, sx: -6 },
        cheer: { lean: -2.3333, head: 3.5, aF: [131, 8], aB: [114, 10], lF: [20, -20], lB: [-15, -18], air: 3, rot: 0, sx: 0 },
        cheer2: { lean: 3.5, head: 3.5, aF: [109, 42], aB: [130, 23], lF: [20, -20], lB: [-15, -18], air: 0, rot: 0, sx: 0 },
        hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
        listen: { lean: -7, head: 22, aF: [15, 165], aB: [34, 85], lF: [20, -20], lB: [-15, -18], air: 0, rot: 0, sx: 0 },
        sky: { lean: 23, head: 25, aF: [170, 9], aB: [154, 19], lF: [62, -105], lB: [-22, -75], air: 40, rot: 0, sx: 0 },
        coil: { lean: 23, head: 25, aF: [-36, 50], aB: [-65, 34], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
        dive: { lean: 16, head: -8, aF: [59, 0], aB: [34, 85], lF: [20, -20], lB: [-15, -18], air: 21, rot: 0, sx: 11.41 },
        pipF: { lean: 16, head: -8, aF: [59, 0], aB: [34, 85], lF: [20, -20], lB: [-15, -18], air: 0, rot: 0, sx: 11.41 },
        pipB: { lean: 16, head: -8, aF: [61, 86], aB: [89, 0], lF: [20, -20], lB: [-15, -18], air: 0, rot: 0, sx: 11.41 },
        pipK: { lean: 16, head: -8, aF: [61, 86], aB: [34, 85], lF: [96, -6], lB: [-9, 0], air: 0, rot: 0, sx: 6.24 },
        pipR: { lean: 16, head: -8, aF: [61, 86], aB: [34, 85], lF: [-9, 0], lB: [96, -6], air: 0, rot: 0, sx: 6.24 },
        pipU: { lean: 16, head: -8, aF: [61, 86], aB: [34, 85], lF: [111, -6], lB: [-18, -15], air: 52, rot: 0, sx: 10.57 },
        pipV: { lean: 16, head: -8, aF: [61, 86], aB: [34, 85], lF: [-18, -15], lB: [111, -6], air: 6, rot: 0, sx: 10.57 },
        pipRise: { lean: 16, head: -8, aF: [61, 86], aB: [34, 85], lF: [70, -100], lB: [-18, -15], air: 42, rot: 0, sx: 10.57 },
        pipLift: { lean: 22, head: 25, aF: [-36, 50], aB: [-65, 34], lF: [62, -105], lB: [-22, -75], air: 46, rot: 60, sx: 0 },
        pipTuck: { lean: 22, head: 25, aF: [-36, 50], aB: [-65, 34], lF: [62, -105], lB: [-22, -75], air: 50, rot: 300, sx: 0 },
        pipFly: { lean: 16, head: -8, aF: [61, 86], aB: [34, 85], lF: [111, -6], lB: [-18, -15], air: 28, rot: 360, sx: 10.57 },
        pipHome: { lean: -7, head: 3.5, aF: [61, 86], aB: [34, 85], lF: [20, -20], lB: [-15, -18], air: 0, rot: 360, sx: 0 },
        pipSpun: { lean: 16, head: -8, aF: [61, 86], aB: [34, 85], lF: [-9, 0], lB: [96, -6], air: 24, rot: 360, sx: 6.24 }
      },
      moves: {
        light: [
          { p: "taunt1", t: 144, e: "io" },
          { p: "pipF", t: 45, dx: 7, hit: "hF" },
          { p: "pipF", t: 152 },
          { p: "st1", t: 59, e: "io" }
        ],
        medium: [
          { p: "crossW", t: 180, e: "io" },
          { p: "pipB", t: 45, dx: 7, hit: "hB" },
          { p: "pipB", t: 190 },
          { p: "st1", t: 85, e: "io" }
        ],
        heavy: [
          { p: "pipLift", t: 100, e: "out" },
          { p: "pipTuck", t: 130, e: "lin" },
          { p: "pipSpun", t: 45, dx: 7, hit: "tB", push: 12 },
          { p: "pipSpun", t: 120 },
          { p: "pipHome", t: 205, e: "in" }
        ],
        launcher: [
          { p: "hop", t: 150, e: "io" },
          { p: "pipRise", t: 130, e: "out" },
          { p: "pipU", t: 45, dx: 7, hit: "tF", knock: true },
          { p: "pipU", t: 80 },
          { p: "st1", t: 170, e: "in" },
          { p: "crouch", t: 60, e: "out" },
          { p: "st1", t: 65, e: "io" }
        ],
        blocked: [
          { p: "taunt1", t: 180, e: "io" },
          { p: "pipF", t: 45, dx: 7, hit: "hF" },
          { p: "pipF", t: 190 },
          { p: "st1", t: 85, e: "io" }
        ],
        chain: [
          { p: "taunt1", t: 295, e: "io" },
          { p: "pipF", t: 45, dx: 7, hit: "hF", push: 1 },
          { p: "pipF", t: 35 },
          { p: "crossW", t: 40 },
          { p: "pipB", t: 45, dx: 1, hit: "hB", push: 1 },
          { p: "pipB", t: 35 },
          { p: "stW", t: 40 },
          { p: "pipR", t: 45, dx: 1, hit: "tB", push: 1 },
          { p: "pipR", t: 35 },
          { p: "pipLift", t: 80, e: "out" },
          { p: "pipTuck", t: 120, e: "lin" },
          { p: "pipFly", t: 45, dx: 1, hit: "tF", knock: true },
          { p: "pipFly", t: 60 },
          { p: "pipHome", t: 180, e: "in" }
        ],
        special: [
          { p: "listen", t: 200 },
          { p: "sky", t: 150, dx: 14 },
          { p: "coil", t: 125, dx: 9, fx: "dust" },
          { p: "dive", t: 85, dx: 5, hit: "hF", push: 1 },
          { p: "dive", t: 115 },
          { p: "pipB", t: 90, dx: 1, hit: "hB", knock: true, fx: "echo" },
          { p: "pipB", t: 195 },
          { p: "st1", t: 340 }
        ],
        stumble: [
          { p: "taunt1", t: 220 },
          { p: "hit", t: 230 },
          { p: "taunt1", t: 250 },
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
          { p: "kdLie", t: 170, dx: -10, e: "in", fx: "dust" },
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
        special: 65,
        stumble: 55
      },
      effects: {
        special: ["dust", "echo"]
      },
      lines: {
        intro: ["Pip is on air!", "Turn up the radio."],
        medium: ["Pip finds the beat.", "A clear signal from Pip."],
        heavy: ["Bass from the back row!", "Pip kicks on cue."],
        launcher: ["Pip hits a high note!", "Up past the aerial!"],
        chain: ["Four beats, one bar.", "Pip keeps time."],
        special: ["Pip sends an echo!", "The reply lands too!"],
        stumble: ["Back on air.", "The signal is clear.", "Take the next beat."],
        blocked: ["The guard mutes it.", "A quiet beat for Pip."],
        victory: ["That is a wrap!", "Stay tuned!"],
        taunt: ["Can you hear me?", "Any requests?", "One more verse?"]
      }
    },
    {
      key: "bea",
      cpu: false,
      name: "Bea Ripple",
      title: "the Gully Guide",
      special: "BANK TO BANK",
      len: { th: 16, sh: 16, tor: 22, neck: 3, head: 7, ua: 12, fa: 12, foot: 6 },
      w: { th: 9, sh: 8, ua: 6, fa: 6, tor: 16, glove: 4 },
      col: { out: "#140c1c", skin: "#583126", skinD: "#371e19", top: "#388aff", topD: "#204793", leg: "#142e55", legD: "#140c1c", shoe: "#aefd71", glove: "#bbefff", hair: "#140c1c", acc: "#bfff63" },
      features: { hair: { style: "bun" }, headwear: { style: "band" }, trail: { style: "tails" }, torso: { style: "sash" } },
      po: {
        st1: { lean: 19, head: -9.5, aF: [25, 122], aB: [-16, 135], lF: [47, -47], lB: [-42, -18], air: 0, rot: 0, sx: 0 },
        st2: { lean: 23, head: -9.5, aF: [32, 111], aB: [-16, 135], lF: [53, -63], lB: [-47, -25], air: 0, rot: 0, sx: 0 },
        dash: { lean: 29.5, head: -9.5, aF: [25, 122], aB: [-64, 65], lF: [60.6667, -67], lB: [-47, -22], air: 0, rot: 0, sx: 0 },
        hit: { lean: -32.6667, head: -29, aF: [-40, 48], aB: [-74, 42], lF: [47, -47], lB: [-42, -18], air: 0, rot: 0, sx: -6 },
        cheer: { lean: 6.3333, head: -9.5, aF: [78, 8], aB: [-70, 10], lF: [47, -47], lB: [-42, -18], air: 3, rot: 0, sx: 0 },
        cheer2: { lean: -9.5, head: -9.5, aF: [56, 42], aB: [-54, 23], lF: [47, -47], lB: [-42, -18], air: 0, rot: 0, sx: 0 },
        hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
        lean: { lean: -24, head: -9.5, aF: [25, 122], aB: [-16, 135], lF: [47, -47], lB: [-42, -18], air: 0, rot: 0, sx: 0 },
        sail: { lean: 23, head: 25, aF: [95, 2], aB: [-95, 2], lF: [72, -10], lB: [-65, -15], air: 31, rot: 0, sx: 0 },
        beaF: { lean: 16, head: -8, aF: [59, 0], aB: [-16, 135], lF: [47, -47], lB: [-42, -18], air: 0, rot: 0, sx: 11.41 },
        beaB: { lean: 16, head: -8, aF: [25, 122], aB: [89, 0], lF: [47, -47], lB: [-42, -18], air: 0, rot: 0, sx: 11.41 },
        beaK: { lean: 16, head: -8, aF: [25, 122], aB: [-16, 135], lF: [96, -6], lB: [-9, 0], air: 0, rot: 0, sx: 6.24 },
        beaR: { lean: 16, head: -8, aF: [25, 122], aB: [-16, 135], lF: [-9, 0], lB: [96, -6], air: 0, rot: 0, sx: 6.24 },
        beaU: { lean: 16, head: -8, aF: [25, 122], aB: [-16, 135], lF: [111, -6], lB: [-18, -15], air: 6, rot: 0, sx: 10.57 },
        beaV: { lean: 16, head: -8, aF: [25, 122], aB: [-16, 135], lF: [-18, -15], lB: [111, -6], air: 52, rot: 0, sx: 10.57 },
        beaRise: { lean: 16, head: -8, aF: [25, 122], aB: [-16, 135], lF: [-18, -15], lB: [70, -100], air: 42, rot: 0, sx: 10.57 },
        beaLift: { lean: 22, head: 25, aF: [-36, 50], aB: [-65, 34], lF: [62, -105], lB: [-22, -75], air: 46, rot: 60, sx: 0 },
        beaTuck: { lean: 22, head: 25, aF: [-36, 50], aB: [-65, 34], lF: [62, -105], lB: [-22, -75], air: 50, rot: 300, sx: 0 },
        beaFly: { lean: 16, head: -8, aF: [25, 122], aB: [-16, 135], lF: [-18, -15], lB: [111, -6], air: 28, rot: 360, sx: 10.57 },
        beaHome: { lean: 19, head: -9.5, aF: [25, 122], aB: [-16, 135], lF: [47, -47], lB: [-42, -18], air: 0, rot: 360, sx: 0 },
        beaSpun: { lean: 16, head: -8, aF: [25, 122], aB: [-16, 135], lF: [96, -6], lB: [-9, 0], air: 24, rot: 360, sx: 6.24 }
      },
      moves: {
        light: [
          { p: "crouch", t: 144, e: "io" },
          { p: "beaB", t: 45, dx: 7, hit: "hB" },
          { p: "beaB", t: 152 },
          { p: "st1", t: 59, e: "io" }
        ],
        medium: [
          { p: "stW", t: 180, e: "io" },
          { p: "beaF", t: 45, dx: 7, hit: "hF" },
          { p: "beaF", t: 190 },
          { p: "st1", t: 85, e: "io" }
        ],
        heavy: [
          { p: "beaLift", t: 100, e: "out" },
          { p: "beaTuck", t: 130, e: "lin" },
          { p: "beaSpun", t: 45, dx: 7, hit: "tF", push: 12 },
          { p: "beaSpun", t: 120 },
          { p: "beaHome", t: 205, e: "in" }
        ],
        launcher: [
          { p: "kickW", t: 150, e: "io" },
          { p: "beaRise", t: 130, e: "out" },
          { p: "beaV", t: 45, dx: 7, hit: "tB", knock: true },
          { p: "beaV", t: 80 },
          { p: "st1", t: 170, e: "in" },
          { p: "crouch", t: 60, e: "out" },
          { p: "st1", t: 65, e: "io" }
        ],
        blocked: [
          { p: "crouch", t: 180, e: "io" },
          { p: "beaB", t: 45, dx: 7, hit: "hB" },
          { p: "beaB", t: 190 },
          { p: "st1", t: 85, e: "io" }
        ],
        chain: [
          { p: "crouch", t: 295, e: "io" },
          { p: "beaB", t: 45, dx: 7, hit: "hB", push: 1 },
          { p: "beaB", t: 35 },
          { p: "stW", t: 40 },
          { p: "beaF", t: 45, dx: 1, hit: "hF", push: 1 },
          { p: "beaF", t: 35 },
          { p: "hop", t: 40 },
          { p: "beaK", t: 45, dx: 1, hit: "tF", push: 1 },
          { p: "beaK", t: 35 },
          { p: "beaLift", t: 80, e: "out" },
          { p: "beaTuck", t: 120, e: "lin" },
          { p: "beaFly", t: 45, dx: 1, hit: "tB", knock: true },
          { p: "beaFly", t: 60 },
          { p: "beaHome", t: 180, e: "in" }
        ],
        special: [
          { p: "kickW", t: 175 },
          { p: "lean", t: 120 },
          { p: "sail", t: 210, dx: 25, fx: "spray" },
          { p: "beaB", t: 80, dx: 7, hit: "hB", knock: true },
          { p: "beaB", t: 240 },
          { p: "st1", t: 475 }
        ],
        stumble: [
          { p: "kickW", t: 220 },
          { p: "hop", t: 230 },
          { p: "kickW", t: 250 },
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
          { p: "kdLie", t: 170, dx: -10, e: "in", fx: "dust" },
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
        special: 69,
        stumble: 55
      },
      effects: {
        special: ["spray"]
      },
      lines: {
        intro: ["Bea knows the crossing.", "Here comes the tide!"],
        medium: ["Bea changes course.", "A cross from the bank!"],
        heavy: ["Bea makes a splash.", "That kick leaves a wake."],
        launcher: ["Bea sends a spray skywards!", "Over the bank!"],
        chain: ["Four stepping stones!", "Bea crosses in four."],
        special: ["Bea rocks back and surges!", "Bank to bank in one rush!"],
        stumble: ["A dry sock at last.", "Both feet steady.", "Try the next stone."],
        blocked: ["The bank holds.", "That stops the flow."],
        victory: ["Dry feet today!", "Made it across!"],
        taunt: ["Fancy a paddle?", "How deep?", "Mind the puddle!"]
      }
    },
    {
      key: "vee",
      cpu: false,
      name: "Vee Vale",
      title: "the Sign Painter",
      special: "ZERO PAIR",
      len: { th: 16, sh: 16, tor: 22, neck: 3, head: 7, ua: 12, fa: 12, foot: 6 },
      w: { th: 8, sh: 7, ua: 6, fa: 5, tor: 14, glove: 3.5 },
      col: { out: "#140c1c", skin: "#643323", skinD: "#432118", top: "#16cbea", topD: "#087590", leg: "#3e214c", legD: "#140c1c", shoe: "#ffe749", glove: "#ffaace", hair: "#140c1c", acc: "#ffe248" },
      features: { hair: { style: "spikes" }, headwear: { style: "frames" }, trail: { style: "none" }, torso: { style: "sash" } },
      po: {
        st1: { lean: 3, head: -1.5, aF: [77, 70], aB: [-28, 147], lF: [33, -33], lB: [-28, -18], air: 0, rot: 0, sx: 0 },
        st2: { lean: 7, head: -1.5, aF: [84, 59], aB: [-28, 147], lF: [39, -49], lB: [-33, -25], air: 0, rot: 0, sx: 0 },
        dash: { lean: 21.5, head: -1.5, aF: [77, 70], aB: [-76, 65], lF: [56, -67], lB: [-47, -22], air: 0, rot: 0, sx: 0 },
        hit: { lean: -28, head: -13, aF: [12, 48], aB: [-86, 42], lF: [33, -33], lB: [-28, -18], air: 0, rot: 0, sx: -6 },
        cheer: { lean: 1, head: -1.5, aF: [151, 8], aB: [35, 10], lF: [33, -33], lB: [-28, -18], air: 3, rot: 0, sx: 0 },
        cheer2: { lean: -1.5, head: -1.5, aF: [129, 42], aB: [51, 23], lF: [33, -33], lB: [-28, -18], air: 0, rot: 0, sx: 0 },
        hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
        frame: { lean: 3, head: -1.5, aF: [90, 90], aB: [45, 90], lF: [33, -33], lB: [-28, -18], air: 0, rot: 0, sx: 0 },
        slide: { lean: 38, head: 25, aF: [-36, 50], aB: [-65, 34], lF: [64, -12], lB: [-56, -28], air: 0, rot: 0, sx: 0 },
        veeF: { lean: 16, head: -8, aF: [59, 0], aB: [-28, 147], lF: [33, -33], lB: [-28, -18], air: 0, rot: 0, sx: 11.41 },
        veeB: { lean: 16, head: -8, aF: [77, 70], aB: [89, 0], lF: [33, -33], lB: [-28, -18], air: 0, rot: 0, sx: 11.41 },
        veeK: { lean: 16, head: -8, aF: [77, 70], aB: [-28, 147], lF: [96, -6], lB: [-9, 0], air: 0, rot: 0, sx: 6.24 },
        veeR: { lean: 16, head: -8, aF: [77, 70], aB: [-28, 147], lF: [-9, 0], lB: [96, -6], air: 0, rot: 0, sx: 6.24 },
        veeU: { lean: 16, head: -8, aF: [77, 70], aB: [-28, 147], lF: [111, -6], lB: [-18, -15], air: 6, rot: 0, sx: 10.57 },
        veeV: { lean: 16, head: -8, aF: [77, 70], aB: [-28, 147], lF: [-18, -15], lB: [111, -6], air: 52, rot: 0, sx: 10.57 },
        veeRise: { lean: 16, head: -8, aF: [77, 70], aB: [-28, 147], lF: [-18, -15], lB: [70, -100], air: 42, rot: 0, sx: 10.57 },
        veeLift: { lean: 22, head: 25, aF: [-36, 50], aB: [-65, 34], lF: [62, -105], lB: [-22, -75], air: 46, rot: 60, sx: 0 },
        veeTuck: { lean: 22, head: 25, aF: [-36, 50], aB: [-65, 34], lF: [62, -105], lB: [-22, -75], air: 50, rot: 300, sx: 0 },
        veeFly: { lean: 16, head: -8, aF: [77, 70], aB: [-28, 147], lF: [-18, -15], lB: [111, -6], air: 28, rot: 360, sx: 10.57 },
        veeHome: { lean: 3, head: -1.5, aF: [77, 70], aB: [-28, 147], lF: [33, -33], lB: [-28, -18], air: 0, rot: 360, sx: 0 },
        veeSpun: { lean: 16, head: -8, aF: [77, 70], aB: [-28, 147], lF: [96, -6], lB: [-9, 0], air: 24, rot: 360, sx: 6.24 },
        veeLeap: { lean: 3, head: -1.5, aF: [90, 90], aB: [45, 90], lF: [33, -33], lB: [-28, -18], air: 18, rot: 0, sx: 0 }
      },
      moves: {
        light: [
          { p: "block", t: 144, e: "io" },
          { p: "veeF", t: 45, dx: 7, hit: "hF" },
          { p: "veeF", t: 152 },
          { p: "st1", t: 59, e: "io" }
        ],
        medium: [
          { p: "taunt2", t: 180, e: "io" },
          { p: "veeB", t: 45, dx: 7, hit: "hB" },
          { p: "veeB", t: 190 },
          { p: "st1", t: 85, e: "io" }
        ],
        heavy: [
          { p: "veeLift", t: 100, e: "out" },
          { p: "veeTuck", t: 130, e: "lin" },
          { p: "veeSpun", t: 45, dx: 7, hit: "tF", push: 12 },
          { p: "veeSpun", t: 120 },
          { p: "veeHome", t: 205, e: "in" }
        ],
        launcher: [
          { p: "dash", t: 150, e: "io" },
          { p: "veeRise", t: 130, e: "out" },
          { p: "veeV", t: 45, dx: 7, hit: "tB", knock: true },
          { p: "veeV", t: 80 },
          { p: "st1", t: 170, e: "in" },
          { p: "crouch", t: 60, e: "out" },
          { p: "st1", t: 65, e: "io" }
        ],
        blocked: [
          { p: "block", t: 180, e: "io" },
          { p: "veeF", t: 45, dx: 7, hit: "hF" },
          { p: "veeF", t: 190 },
          { p: "st1", t: 85, e: "io" }
        ],
        chain: [
          { p: "block", t: 295, e: "io" },
          { p: "veeF", t: 45, dx: 7, hit: "hF", push: 1 },
          { p: "veeF", t: 35 },
          { p: "taunt2", t: 40 },
          { p: "veeB", t: 45, dx: 1, hit: "hB", push: 1 },
          { p: "veeB", t: 35 },
          { p: "crossW", t: 40 },
          { p: "veeK", t: 45, dx: 1, hit: "tF", push: 1 },
          { p: "veeK", t: 35 },
          { p: "veeLift", t: 80, e: "out" },
          { p: "veeTuck", t: 120, e: "lin" },
          { p: "veeFly", t: 45, dx: 1, hit: "tB", knock: true },
          { p: "veeFly", t: 60 },
          { p: "veeHome", t: 180, e: "in" }
        ],
        special: [
          { p: "frame", t: 190 },
          { p: "slide", t: 310, dx: 29, fx: "ring" },
          { p: "veeF", t: 85, dx: 5, hit: "hF", push: 1, fx: "pair" },
          { p: "veeLeap", t: 150 },
          { p: "veeB", t: 85, dx: 1, hit: "hB", knock: true },
          { p: "veeB", t: 160 },
          { p: "st1", t: 320 }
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
          { p: "kdLie", t: 170, dx: -10, e: "in", fx: "dust" },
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
        special: 71,
        stumble: 55
      },
      effects: {
        special: ["ring", "pair"]
      },
      lines: {
        intro: ["Vee opens the sign loft.", "Fresh paint on Market Street!"],
        medium: ["A straight line from Vee.", "Vee marks the centre."],
        heavy: ["A broad stroke from Vee!", "That boot draws a curve."],
        launcher: ["Vee reaches the top edge!", "Up to the sign loft!"],
        chain: ["Four strokes from Vee.", "Every corner covered!"],
        special: ["Three plus negative three is zero!", "Vee makes a zero pair!"],
        stumble: ["A little tilt.", "Straight again.", "Start a fresh line."],
        blocked: ["The guard covers the sign.", "That stroke stops short."],
        victory: ["Right on centre!", "A perfect circle!"],
        taunt: ["Pick a colour?", "Level yet?", "See the sun?"]
      }
    },
    {
      key: "rho",
      cpu: false,
      name: "Rhonda Rivet",
      title: "the Yard Boss",
      special: "YARD AFTERSHOCK",
      len: { th: 15, sh: 15, tor: 24, neck: 3, head: 8, ua: 12, fa: 12, foot: 6 },
      w: { th: 11, sh: 10, ua: 8, fa: 8, tor: 20, glove: 4.6 },
      col: { out: "#140c1c", skin: "#f0c39a", skinD: "#b97350", top: "#ff8520", topD: "#a94810", leg: "#492441", legD: "#140c1c", shoe: "#83ebff", glove: "#ffa538", hair: "#140c1c", acc: "#8befff" },
      features: { hair: { style: "bun" }, headwear: { style: "goggles" }, trail: { style: "none" }, torso: { style: "bib" } },
      po: {
        st1: { lean: 6, head: -3, aF: [26, 121], aB: [15, 104], lF: [40, -40], lB: [-35, -18], air: 0, rot: 0, sx: 0 },
        st2: { lean: 10, head: -3, aF: [33, 110], aB: [15, 104], lF: [46, -56], lB: [-40, -25], air: 0, rot: 0, sx: 0 },
        dash: { lean: 23, head: -3, aF: [26, 121], aB: [-33, 65], lF: [58.3333, -67], lB: [-47, -22], air: 0, rot: 0, sx: 0 },
        hit: { lean: -30.3333, head: -16, aF: [-39, 48], aB: [-43, 42], lF: [40, -40], lB: [-35, -18], air: 0, rot: 0, sx: -7 },
        cheer: { lean: 2, head: -3, aF: [157, 8], aB: [149, 10], lF: [40, -40], lB: [-35, -18], air: 3, rot: 0, sx: 0 },
        cheer2: { lean: -3, head: -3, aF: [135, 42], aB: [165, 23], lF: [40, -40], lB: [-35, -18], air: 0, rot: 0, sx: 0 },
        hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
        wide: { lean: 6, head: -3, aF: [158, 12], aB: [170, 9], lF: [40, -40], lB: [-35, -18], air: 0, rot: 0, sx: 0 },
        sky: { lean: 23, head: 25, aF: [170, 9], aB: [154, 19], lF: [62, -105], lB: [-22, -75], air: 40, rot: 0, sx: 0 },
        slam: { lean: 48, head: 25, aF: [-15, 0], aB: [-22, 0], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
        hammer: { lean: 30, head: -15, aF: [45, 0], aB: [-18, 5], lF: [64, -99], lB: [-28, -70], air: 0, rot: 0, sx: 16.14 },
        rhoF: { lean: 30, head: -15, aF: [45, 0], aB: [15, 104], lF: [40, -40], lB: [-35, -18], air: 0, rot: 0, sx: 16.14 },
        rhoB: { lean: 30, head: -15, aF: [26, 121], aB: [75, 0], lF: [40, -40], lB: [-35, -18], air: 0, rot: 0, sx: 16.14 },
        rhoK: { lean: 30, head: -15, aF: [26, 121], aB: [15, 104], lF: [96, -6], lB: [-9, 0], air: 0, rot: 0, sx: 21.64 },
        rhoR: { lean: 30, head: -15, aF: [26, 121], aB: [15, 104], lF: [-9, 0], lB: [96, -6], air: 0, rot: 0, sx: 21.64 },
        rhoU: { lean: 30, head: -15, aF: [26, 121], aB: [15, 104], lF: [111, -6], lB: [-18, -15], air: 46, rot: 0, sx: 25.82 },
        rhoV: { lean: 30, head: -15, aF: [26, 121], aB: [15, 104], lF: [-18, -15], lB: [111, -6], air: 6, rot: 0, sx: 25.82 },
        rhoRise: { lean: 30, head: -15, aF: [26, 121], aB: [15, 104], lF: [70, -100], lB: [-18, -15], air: 37, rot: 0, sx: 25.82 },
        rhoLift: { lean: 18, head: 22, aF: [-30, 60], aB: [-55, 44], lF: [56, -96], lB: [-20, -66], air: 40, rot: 60, sx: 0 },
        rhoTuck: { lean: 18, head: 22, aF: [-30, 60], aB: [-55, 44], lF: [56, -96], lB: [-20, -66], air: 44, rot: 300, sx: 0 },
        rhoFly: { lean: 30, head: -15, aF: [26, 121], aB: [15, 104], lF: [111, -6], lB: [-18, -15], air: 22, rot: 360, sx: 25.82 },
        rhoHome: { lean: 6, head: -3, aF: [26, 121], aB: [15, 104], lF: [40, -40], lB: [-35, -18], air: 0, rot: 360, sx: 0 },
        rhoHop: { lean: -6, head: -10, aF: [72, 138], aB: [64, 148], lF: [24, -38], lB: [-26, -26], air: 30, rot: 0, sx: 0 }
      },
      moves: {
        light: [
          { p: "crossW", t: 208, e: "io" },
          { p: "rhoB", t: 35, dx: 2, hit: "hB" },
          { p: "rhoB", t: 92 },
          { p: "st1", t: 65, e: "io" }
        ],
        medium: [
          { p: "crouch", t: 260, e: "io" },
          { p: "rhoF", t: 35, dx: 2, hit: "hF" },
          { p: "rhoF", t: 115 },
          { p: "st1", t: 90, e: "io" }
        ],
        heavy: [
          { p: "rhoHop", t: 200, e: "out" },
          { p: "block", t: 112, e: "in" },
          { p: "rhoR", t: 35, dx: 2, hit: "tB", push: 12 },
          { p: "rhoR", t: 138 },
          { p: "st1", t: 115, e: "io" }
        ],
        launcher: [
          { p: "upW", t: 180, e: "io" },
          { p: "rhoRise", t: 150, e: "out" },
          { p: "rhoU", t: 35, dx: 2, hit: "tF", knock: true },
          { p: "rhoU", t: 70 },
          { p: "st1", t: 160, e: "in" },
          { p: "crouch", t: 60, e: "out" },
          { p: "st1", t: 45, e: "io" }
        ],
        blocked: [
          { p: "crossW", t: 260, e: "io" },
          { p: "rhoB", t: 35, dx: 2, hit: "hB" },
          { p: "rhoB", t: 115 },
          { p: "st1", t: 90, e: "io" }
        ],
        chain: [
          { p: "crossW", t: 360, e: "io" },
          { p: "rhoB", t: 35, dx: 2, hit: "hB", push: 1 },
          { p: "rhoB", t: 35 },
          { p: "crouch", t: 40 },
          { p: "rhoF", t: 35, dx: 1, hit: "hF", push: 1 },
          { p: "rhoF", t: 35 },
          { p: "block", t: 40 },
          { p: "rhoR", t: 35, dx: 1, hit: "tB", push: 1 },
          { p: "rhoR", t: 35 },
          { p: "rhoLift", t: 90, e: "out" },
          { p: "rhoTuck", t: 140, e: "lin" },
          { p: "rhoFly", t: 35, dx: 1, hit: "tF", knock: true },
          { p: "rhoFly", t: 40 },
          { p: "rhoHome", t: 145, e: "in" }
        ],
        special: [
          { p: "wide", t: 330 },
          { p: "sky", t: 220, dx: 13 },
          { p: "slam", t: 120, dx: 5, fx: "ring" },
          { p: "hammer", t: 55, hit: "hF", knock: true, fx: "bolts" },
          { p: "hammer", t: 285 },
          { p: "st1", t: 290 }
        ],
        stumble: [
          { p: "crossW", t: 220 },
          { p: "block", t: 230 },
          { p: "taunt2", t: 250 },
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
          { p: "kdLie", t: 170, dx: -10, e: "in", fx: "dust" },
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
        special: 64,
        stumble: 55
      },
      effects: {
        special: ["ring", "bolts"]
      },
      lines: {
        intro: ["The yard gates open!", "Rhonda clocks in."],
        medium: ["Rhonda leans in.", "A solid cross from Rhonda."],
        heavy: ["Rhonda shifts the sand.", "A big boot from the yard!"],
        launcher: ["Rhonda lifts the roof!", "Up past the gates!"],
        chain: ["Four beats from the yard.", "Rhonda joins the links."],
        special: ["Rhonda shakes the yard!", "The sand jumps twice!"],
        stumble: ["Goggles straight again.", "Take a little pause.", "Ready for another go."],
        blocked: ["The guard stands firm.", "That stops the press."],
        victory: ["Good as new!", "That should hold!"],
        taunt: ["Need a spring?", "Tea break?", "Hear that squeak?"]
      }
    },
    {
      key: "bram",
      cpu: false,
      name: "Bram Bellow",
      title: "the Choir Lion",
      special: "CHORUS STEP",
      len: { th: 15, sh: 15, tor: 24, neck: 3, head: 8, ua: 12, fa: 12, foot: 6 },
      w: { th: 11, sh: 9, ua: 8, fa: 8, tor: 19, glove: 4.8 },
      col: { out: "#140c1c", skin: "#e9aa54", skinD: "#975222", top: "#ff5260", topD: "#871834", leg: "#481423", legD: "#140c1c", shoe: "#ffc960", glove: "#fff0bd", hair: "#140c1c", acc: "#ffd876" },
      features: { hair: { style: "mane" }, headwear: { style: "none" }, trail: { style: "tail" }, torso: { style: "bib" } },
      po: {
        st1: { lean: -4, head: 2, aF: [54, 93], aB: [53, 66], lF: [36, -36], lB: [-31, -18], air: 0, rot: 0, sx: 0 },
        st2: { lean: 0, head: 2, aF: [61, 82], aB: [53, 66], lF: [42, -52], lB: [-36, -25], air: 0, rot: 0, sx: 0 },
        dash: { lean: 18, head: 2, aF: [54, 93], aB: [5, 65], lF: [57, -67], lB: [-47, -22], air: 0, rot: 0, sx: 0 },
        hit: { lean: -29, head: -6, aF: [-11, 48], aB: [-5, 42], lF: [36, -36], lB: [-31, -18], air: 0, rot: 0, sx: -7 },
        cheer: { lean: -1.3333, head: 2, aF: [132, 8], aB: [-106, 10], lF: [36, -36], lB: [-31, -18], air: 3, rot: 0, sx: 0 },
        cheer2: { lean: 2, head: 2, aF: [110, 42], aB: [-90, 23], lF: [36, -36], lB: [-31, -18], air: 0, rot: 0, sx: 0 },
        hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
        bow: { lean: 46, head: 25, aF: [-36, 50], aB: [-65, 34], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
        open: { lean: -9, head: 2, aF: [-52, 23], aB: [-65, 40], lF: [36, -36], lB: [-31, -18], air: 0, rot: 0, sx: 0 },
        paws: { lean: 30, head: -15, aF: [45, 0], aB: [45, 0], lF: [66, -92], lB: [-31, -18], air: 22, rot: 0, sx: 16.14 },
        coil: { lean: 23, head: 25, aF: [-36, 50], aB: [-65, 34], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
        bramF: { lean: 30, head: -15, aF: [45, 0], aB: [53, 66], lF: [36, -36], lB: [-31, -18], air: 0, rot: 0, sx: 16.14 },
        bramB: { lean: 30, head: -15, aF: [54, 93], aB: [75, 0], lF: [36, -36], lB: [-31, -18], air: 0, rot: 0, sx: 16.14 },
        bramK: { lean: 30, head: -15, aF: [54, 93], aB: [53, 66], lF: [96, -6], lB: [-9, 0], air: 0, rot: 0, sx: 21.64 },
        bramR: { lean: 30, head: -15, aF: [54, 93], aB: [53, 66], lF: [-9, 0], lB: [96, -6], air: 0, rot: 0, sx: 21.64 },
        bramU: { lean: 30, head: -15, aF: [54, 93], aB: [53, 66], lF: [111, -6], lB: [-18, -15], air: 6, rot: 0, sx: 25.82 },
        bramV: { lean: 30, head: -15, aF: [54, 93], aB: [53, 66], lF: [-18, -15], lB: [111, -6], air: 46, rot: 0, sx: 25.82 },
        bramRise: { lean: 30, head: -15, aF: [54, 93], aB: [53, 66], lF: [-18, -15], lB: [70, -100], air: 37, rot: 0, sx: 25.82 },
        bramLift: { lean: 18, head: 22, aF: [-30, 60], aB: [-55, 44], lF: [56, -96], lB: [-20, -66], air: 40, rot: 60, sx: 0 },
        bramTuck: { lean: 18, head: 22, aF: [-30, 60], aB: [-55, 44], lF: [56, -96], lB: [-20, -66], air: 44, rot: 300, sx: 0 },
        bramFly: { lean: 30, head: -15, aF: [54, 93], aB: [53, 66], lF: [-18, -15], lB: [111, -6], air: 22, rot: 360, sx: 25.82 },
        bramHome: { lean: -4, head: 2, aF: [54, 93], aB: [53, 66], lF: [36, -36], lB: [-31, -18], air: 0, rot: 360, sx: 0 },
        bramSpun: { lean: 30, head: -15, aF: [54, 93], aB: [53, 66], lF: [-9, 0], lB: [96, -6], air: 18, rot: 360, sx: 21.64 }
      },
      moves: {
        light: [
          { p: "stW", t: 208, e: "io" },
          { p: "bramF", t: 35, dx: 2, hit: "hF" },
          { p: "bramF", t: 92 },
          { p: "st1", t: 65, e: "io" }
        ],
        medium: [
          { p: "block", t: 260, e: "io" },
          { p: "bramB", t: 35, dx: 2, hit: "hB" },
          { p: "bramB", t: 115 },
          { p: "st1", t: 90, e: "io" }
        ],
        heavy: [
          { p: "bramLift", t: 140, e: "out" },
          { p: "bramTuck", t: 170, e: "lin" },
          { p: "bramSpun", t: 35, dx: 2, hit: "tB", push: 12 },
          { p: "bramSpun", t: 90 },
          { p: "bramHome", t: 165, e: "in" }
        ],
        launcher: [
          { p: "taunt1", t: 180, e: "io" },
          { p: "bramRise", t: 150, e: "out" },
          { p: "bramV", t: 35, dx: 2, hit: "tB", knock: true },
          { p: "bramV", t: 70 },
          { p: "st1", t: 160, e: "in" },
          { p: "crouch", t: 60, e: "out" },
          { p: "st1", t: 45, e: "io" }
        ],
        blocked: [
          { p: "stW", t: 260, e: "io" },
          { p: "bramF", t: 35, dx: 2, hit: "hF" },
          { p: "bramF", t: 115 },
          { p: "st1", t: 90, e: "io" }
        ],
        chain: [
          { p: "stW", t: 360, e: "io" },
          { p: "bramF", t: 35, dx: 2, hit: "hF", push: 1 },
          { p: "bramF", t: 35 },
          { p: "block", t: 40 },
          { p: "bramB", t: 35, dx: 1, hit: "hB", push: 1 },
          { p: "bramB", t: 35 },
          { p: "dash", t: 40 },
          { p: "bramR", t: 35, dx: 1, hit: "tB", push: 1 },
          { p: "bramR", t: 35 },
          { p: "bramLift", t: 90, e: "out" },
          { p: "bramTuck", t: 140, e: "lin" },
          { p: "bramFly", t: 35, dx: 1, hit: "tB", knock: true },
          { p: "bramFly", t: 40 },
          { p: "bramHome", t: 145, e: "in" }
        ],
        special: [
          { p: "bow", t: 350 },
          { p: "open", t: 310, dx: 17, fx: "dust" },
          { p: "paws", t: 55, dx: 3, hit: "hF", knock: true },
          { p: "paws", t: 195 },
          { p: "coil", t: 145 },
          { p: "st1", t: 245 }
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
          { p: "kdLie", t: 170, dx: -10, e: "in", fx: "dust" },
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
        special: 66,
        stumble: 55
      },
      effects: {
        special: ["dust"]
      },
      lines: {
        intro: ["Bram warms up the choir.", "Listen to those hills!"],
        medium: ["Bram comes in on cue.", "A clear note from Bram."],
        heavy: ["That boot carries!", "The front row feels the beat."],
        launcher: ["Up to the high notes!", "Bram lifts the chorus."],
        chain: ["Four notes in tune!", "Bram conducts all four."],
        special: ["Bram brings in the choir!", "Two paws on the last note!"],
        stumble: ["A little hiccup.", "Take another breath.", "The choir can wait."],
        blocked: ["The guard softens the note.", "A quiet finish for Bram."],
        victory: ["Everybody sing!", "What a chorus!"],
        taunt: ["Know the tune?", "Join in?", "From the top?"]
      }
    },
    {
      key: "moss",
      cpu: false,
      name: "Moss Mere",
      title: "the Pond Tortoise",
      special: "RIPPLE COUNT",
      len: { th: 15, sh: 15, tor: 24, neck: 3, head: 8, ua: 12, fa: 12, foot: 6 },
      w: { th: 10, sh: 9, ua: 7, fa: 7, tor: 18, glove: 4 },
      col: { out: "#140c1c", skin: "#a8c878", skinD: "#55723d", top: "#47cf85", topD: "#095038", leg: "#153b31", legD: "#140c1c", shoe: "#ffdf83", glove: "#d7fa8a", hair: "#140c1c", acc: "#ffd969" },
      features: { hair: { style: "none" }, headwear: { style: "none" }, trail: { style: "shell" }, torso: { style: "vest" } },
      po: {
        st1: { lean: 27, head: -13.5, aF: [70, 77], aB: [40, 79], lF: [51, -51], lB: [-46, -18], air: 0, rot: 0, sx: 0 },
        st2: { lean: 31, head: -13.5, aF: [77, 66], aB: [40, 79], lF: [57, -67], lB: [-51, -25], air: 0, rot: 0, sx: 0 },
        dash: { lean: 33.5, head: -13.5, aF: [70, 77], aB: [-8, 65], lF: [62, -67], lB: [-47, -22], air: 0, rot: 0, sx: 0 },
        hit: { lean: -34, head: -37, aF: [5, 48], aB: [-18, 42], lF: [51, -51], lB: [-46, -18], air: 0, rot: 0, sx: -7 },
        cheer: { lean: 9, head: -13.5, aF: [104, 8], aB: [96, 10], lF: [51, -51], lB: [-46, -18], air: 3, rot: 0, sx: 0 },
        cheer2: { lean: -13.5, head: -13.5, aF: [82, 42], aB: [112, 23], lF: [51, -51], lB: [-46, -18], air: 0, rot: 0, sx: 0 },
        hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
        sink: { lean: 50, head: 25, aF: [-8, 6], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
        low: { lean: 30, head: -15, aF: [70, 77], aB: [45, 0], lF: [70, -96], lB: [-34, -65], air: 0, rot: 0, sx: 16.14 },
        mossF: { lean: 30, head: -15, aF: [45, 0], aB: [40, 79], lF: [51, -51], lB: [-46, -18], air: 0, rot: 0, sx: 16.14 },
        mossB: { lean: 30, head: -15, aF: [70, 77], aB: [75, 0], lF: [51, -51], lB: [-46, -18], air: 0, rot: 0, sx: 16.14 },
        mossK: { lean: 30, head: -15, aF: [70, 77], aB: [40, 79], lF: [96, -6], lB: [-9, 0], air: 0, rot: 0, sx: 21.64 },
        mossR: { lean: 30, head: -15, aF: [70, 77], aB: [40, 79], lF: [-9, 0], lB: [96, -6], air: 0, rot: 0, sx: 21.64 },
        mossU: { lean: 30, head: -15, aF: [70, 77], aB: [40, 79], lF: [111, -6], lB: [-18, -15], air: 46, rot: 0, sx: 25.82 },
        mossV: { lean: 30, head: -15, aF: [70, 77], aB: [40, 79], lF: [-18, -15], lB: [111, -6], air: 6, rot: 0, sx: 25.82 },
        mossRise: { lean: 30, head: -15, aF: [70, 77], aB: [40, 79], lF: [70, -100], lB: [-18, -15], air: 37, rot: 0, sx: 25.82 },
        mossLift: { lean: 18, head: 22, aF: [-30, 60], aB: [-55, 44], lF: [56, -96], lB: [-20, -66], air: 40, rot: 60, sx: 0 },
        mossTuck: { lean: 18, head: 22, aF: [-30, 60], aB: [-55, 44], lF: [56, -96], lB: [-20, -66], air: 44, rot: 300, sx: 0 },
        mossFly: { lean: 30, head: -15, aF: [70, 77], aB: [40, 79], lF: [111, -6], lB: [-18, -15], air: 22, rot: 360, sx: 25.82 },
        mossHome: { lean: 27, head: -13.5, aF: [70, 77], aB: [40, 79], lF: [51, -51], lB: [-46, -18], air: 0, rot: 360, sx: 0 },
        mossPop: { lean: 30, head: -15, aF: [45, 0], aB: [40, 79], lF: [51, -51], lB: [-46, -18], air: 16, rot: 0, sx: 16.14 }
      },
      moves: {
        light: [
          { p: "hide", t: 208, e: "io" },
          { p: "mossB", t: 35, dx: 2, hit: "hB" },
          { p: "mossB", t: 92 },
          { p: "st1", t: 65, e: "io" }
        ],
        medium: [
          { p: "upW", t: 260, e: "io" },
          { p: "mossF", t: 35, dx: 2, hit: "hF" },
          { p: "mossF", t: 115 },
          { p: "st1", t: 90, e: "io" }
        ],
        heavy: [
          { p: "crouch", t: 312, e: "io" },
          { p: "mossK", t: 35, dx: 2, hit: "tF", push: 12 },
          { p: "mossK", t: 138 },
          { p: "st1", t: 115, e: "io" }
        ],
        launcher: [
          { p: "block", t: 180, e: "io" },
          { p: "mossRise", t: 150, e: "out" },
          { p: "mossU", t: 35, dx: 2, hit: "tF", knock: true },
          { p: "mossU", t: 70 },
          { p: "st1", t: 160, e: "in" },
          { p: "crouch", t: 60, e: "out" },
          { p: "st1", t: 45, e: "io" }
        ],
        blocked: [
          { p: "hide", t: 260, e: "io" },
          { p: "mossB", t: 35, dx: 2, hit: "hB" },
          { p: "mossB", t: 115 },
          { p: "st1", t: 90, e: "io" }
        ],
        chain: [
          { p: "hide", t: 360, e: "io" },
          { p: "mossB", t: 35, dx: 2, hit: "hB", push: 1 },
          { p: "mossB", t: 35 },
          { p: "upW", t: 40 },
          { p: "mossF", t: 35, dx: 1, hit: "hF", push: 1 },
          { p: "mossF", t: 35 },
          { p: "crouch", t: 40 },
          { p: "mossK", t: 35, dx: 1, hit: "tF", push: 1 },
          { p: "mossK", t: 35 },
          { p: "mossLift", t: 90, e: "out" },
          { p: "mossTuck", t: 140, e: "lin" },
          { p: "mossFly", t: 35, dx: 1, hit: "tF", knock: true },
          { p: "mossFly", t: 40 },
          { p: "mossHome", t: 145, e: "in" }
        ],
        special: [
          { p: "hide", t: 360 },
          { p: "sink", t: 300, dx: 15, fx: "ring" },
          { p: "low", t: 55, hit: "hB", push: 1 },
          { p: "hide", t: 145, dx: 1, fx: "ring" },
          { p: "mossPop", t: 55, hit: "hF", knock: true },
          { p: "mossF", t: 150 },
          { p: "st1", t: 235 }
        ],
        stumble: [
          { p: "hide", t: 220 },
          { p: "hide", t: 230 },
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
          { p: "kdLie", t: 170, dx: -10, e: "in", fx: "dust" },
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
        special: 61,
        stumble: 55
      },
      effects: {
        special: ["ring"]
      },
      lines: {
        intro: ["Moss is awake!", "Still water at the ponds."],
        medium: ["Moss reaches out.", "A neat tap from Moss."],
        heavy: ["Moss stirs the pond.", "A big splash at the bank!"],
        launcher: ["Up above the reeds!", "Moss stretches tall."],
        chain: ["Four ripples reach the edge.", "Moss keeps count."],
        special: ["Moss peeks out twice!", "See those circles grow!"],
        stumble: ["A little rest helps.", "Eyes open again.", "Take your time."],
        blocked: ["The surface stays still.", "The guard holds steady."],
        victory: ["Time for a nap!", "Peace and quiet!"],
        taunt: ["Count the ripples?", "Quiet enough?", "Room for two?"]
      }
    },
    {
      key: "bob",
      cpu: true,
      name: "Bob Loop",
      title: "the Practice Clock",
      special: "TICK THEN TOCK",
      len: { th: 15, sh: 15, tor: 24, neck: 3, head: 9, ua: 12, fa: 12, foot: 6 },
      w: { th: 10, sh: 9, ua: 7, fa: 7, tor: 18, glove: 4.5 },
      col: { out: "#140c1c", skin: "#c2d4db", skinD: "#687993", top: "#95de3d", topD: "#497622", leg: "#30364b", legD: "#140c1c", shoe: "#f77255", glove: "#e8fcff", hair: "#140c1c", acc: "#ff6748" },
      features: { hair: { style: "none" }, headwear: { style: "aerial" }, trail: { style: "none" }, torso: { style: "bib" } },
      po: {
        st1: { lean: 0, head: 0, aF: [90, 57], aB: [0, 119], lF: [25, -25], lB: [-20, -18], air: 0, rot: 0, sx: 0 },
        st2: { lean: 4, head: 0, aF: [97, 46], aB: [0, 119], lF: [31, -41], lB: [-25, -25], air: 0, rot: 0, sx: 0 },
        dash: { lean: 20, head: 0, aF: [90, 57], aB: [-48, 65], lF: [53.3333, -67], lB: [-47, -22], air: 0, rot: 0, sx: 0 },
        hit: { lean: -25.3333, head: -10, aF: [25, 48], aB: [-58, 42], lF: [25, -25], lB: [-20, -18], air: 0, rot: 0, sx: -7 },
        cheer: { lean: 0, head: 0, aF: [90, 8], aB: [180, 10], lF: [25, -25], lB: [-20, -18], air: 3, rot: 0, sx: 0 },
        cheer2: { lean: 0, head: 0, aF: [68, 42], aB: [196, 23], lF: [25, -25], lB: [-20, -18], air: 0, rot: 0, sx: 0 },
        hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
        tick: { lean: 0, head: 0, aF: [90, 0], aB: [180, 0], lF: [25, -25], lB: [-20, -18], air: 0, rot: 0, sx: 0 },
        tock: { lean: 23, head: 25, aF: [170, 9], aB: [154, 19], lF: [60, -121], lB: [60, -121], air: 35, rot: 0, sx: 0 },
        stamp: { lean: 0, head: 0, aF: [90, 4], aB: [-90, 4], lF: [12, -12], lB: [-12, 12], air: 0, rot: 0, sx: 0 },
        bobF: { lean: 30, head: -15, aF: [45, 0], aB: [0, 119], lF: [25, -25], lB: [-20, -18], air: 0, rot: 0, sx: 16.14 },
        bobB: { lean: 30, head: -15, aF: [90, 57], aB: [75, 0], lF: [25, -25], lB: [-20, -18], air: 0, rot: 0, sx: 16.14 },
        bobK: { lean: 30, head: -15, aF: [90, 57], aB: [0, 119], lF: [96, -6], lB: [-9, 0], air: 0, rot: 0, sx: 21.64 },
        bobR: { lean: 30, head: -15, aF: [90, 57], aB: [0, 119], lF: [-9, 0], lB: [96, -6], air: 0, rot: 0, sx: 21.64 },
        bobU: { lean: 30, head: -15, aF: [90, 57], aB: [0, 119], lF: [111, -6], lB: [-18, -15], air: 46, rot: 0, sx: 25.82 },
        bobV: { lean: 30, head: -15, aF: [90, 57], aB: [0, 119], lF: [-18, -15], lB: [111, -6], air: 6, rot: 0, sx: 25.82 },
        bobRise: { lean: 30, head: -15, aF: [90, 57], aB: [0, 119], lF: [70, -100], lB: [-18, -15], air: 37, rot: 0, sx: 25.82 },
        bobLift: { lean: 18, head: 22, aF: [-30, 60], aB: [-55, 44], lF: [56, -96], lB: [-20, -66], air: 40, rot: 60, sx: 0 },
        bobTuck: { lean: 18, head: 22, aF: [-30, 60], aB: [-55, 44], lF: [56, -96], lB: [-20, -66], air: 44, rot: 300, sx: 0 },
        bobFly: { lean: 30, head: -15, aF: [90, 57], aB: [0, 119], lF: [111, -6], lB: [-18, -15], air: 22, rot: 360, sx: 25.82 },
        bobHome: { lean: 0, head: 0, aF: [90, 57], aB: [0, 119], lF: [25, -25], lB: [-20, -18], air: 0, rot: 360, sx: 0 },
        bobSpun: { lean: 30, head: -15, aF: [90, 57], aB: [0, 119], lF: [96, -6], lB: [-9, 0], air: 18, rot: 360, sx: 21.64 }
      },
      moves: {
        light: [
          { p: "st1", t: 208, e: "io" },
          { p: "bobF", t: 35, dx: 2, hit: "hF" },
          { p: "bobF", t: 92 },
          { p: "st1", t: 65, e: "io" }
        ],
        medium: [
          { p: "dash", t: 260, e: "io" },
          { p: "bobB", t: 35, dx: 2, hit: "hB" },
          { p: "bobB", t: 115 },
          { p: "st1", t: 90, e: "io" }
        ],
        heavy: [
          { p: "bobLift", t: 140, e: "out" },
          { p: "bobTuck", t: 170, e: "lin" },
          { p: "bobSpun", t: 35, e: "lin", dx: 2, hit: "tF", push: 12 },
          { p: "bobSpun", t: 90 },
          { p: "bobHome", t: 165, e: "in" }
        ],
        launcher: [
          { p: "crossW", t: 180, e: "io" },
          { p: "bobRise", t: 150, e: "out" },
          { p: "bobU", t: 35, dx: 2, hit: "tF", knock: true },
          { p: "bobU", t: 70 },
          { p: "st1", t: 160, e: "in" },
          { p: "crouch", t: 60, e: "out" },
          { p: "st1", t: 45, e: "io" }
        ],
        blocked: [
          { p: "st1", t: 260, e: "io" },
          { p: "bobF", t: 35, dx: 2, hit: "hF" },
          { p: "bobF", t: 115 },
          { p: "st1", t: 90, e: "io" }
        ],
        chain: [
          { p: "st1", t: 360, e: "io" },
          { p: "bobF", t: 35, dx: 2, hit: "hF", push: 1 },
          { p: "bobF", t: 35 },
          { p: "dash", t: 40 },
          { p: "bobB", t: 35, dx: 1, hit: "hB", push: 1 },
          { p: "bobB", t: 35 },
          { p: "taunt2", t: 40 },
          { p: "bobK", t: 35, dx: 1, hit: "tF", push: 1 },
          { p: "bobK", t: 35 },
          { p: "bobLift", t: 90, e: "out" },
          { p: "bobTuck", t: 140, e: "lin" },
          { p: "bobFly", t: 35, e: "lin", dx: 1, hit: "tF", knock: true },
          { p: "bobFly", t: 40 },
          { p: "bobHome", t: 145, e: "in" }
        ],
        special: [
          { p: "tick", t: 310 },
          { p: "tock", t: 220, dx: 10 },
          { p: "stamp", t: 125, dx: 6, fx: "ring" },
          { p: "bobK", t: 55, hit: "tF", knock: true, fx: "dust" },
          { p: "bobK", t: 270 },
          { p: "st1", t: 320 }
        ],
        stumble: [
          { p: "taunt2", t: 220 },
          { p: "taunt2", t: 230 },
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
          { p: "kdLie", t: 170, dx: -10, e: "in", fx: "dust" },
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
        special: 62,
        stumble: 55
      },
      effects: {
        special: ["ring", "dust"]
      },
      lines: {
        intro: ["Bob starts the clock.", "Practice time with Bob!"],
        medium: ["Bob marks the beat.", "A tidy tick from Bob."],
        heavy: ["Bob swings a boot.", "A loud tock from Bob!"],
        launcher: ["Bob rings the bell.", "Up goes the minute hand!"],
        chain: ["Bob counts four beats.", "Four ticks on time!"],
        special: ["Bob counts down!", "Both boots on the tock!"],
        stumble: ["The clock resets.", "Plenty of time.", "A new beat begins."],
        blocked: ["The guard stops the clock.", "A pause for Bob."],
        victory: ["Time for another!", "Back to zero!"],
        taunt: ["Tick along?", "Set your watch?", "Same time tomorrow?"]
      }
    }
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = FIGHTERS;
  else root.SFA_FIGHTERS = FIGHTERS;
})(this);
