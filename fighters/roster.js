/* Integer Fighters: the roster as plain data (8 playable fighters, Bob Loop the computer sparring partner, and six
   Path to Glory bosses after him: boss: true, unlocked by beating them; Bob is the fight 1 boss and stays cpu: true).
   Bosses use their weight class's lengths, reach and move times; col.trim colours their boss detail.
   Designed by another AI from docs/integer-fighters/character-brief.md; see roster.md for each fighter's story,
   colours, lines, reach checks and the drawing notes for features and effects. Converted to plain data so any value
   can be edited by hand. No damage, meter or chain numbers here: the game sets those, so every fighter is equally strong.
   Poses use the rig's format (docs/integer-fighters/prototype/pixel-fighter-test.html): angles in degrees, 0 = straight
   down, + = towards the opponent. A move is a list of keys { p, t, e, dx, hit, push, knock, fx, shot, grab, throw } played
   in order:
     p      pose name (this fighter's po, else the shared skeleton poses); t: ms; e: easing ('out' by default, 'in', 'io', 'lin')
     dx     units the fighter moves forwards during the key
     hit    the contact point ('hF', 'hB', 'tF', 'tB', ...): when the key ends the defender reacts (counts towards damage
            only through logic.js); push: units the hit pushes the defender back (default 7); knock: it knocks down
     fx     an effect when the key ends (the rig's FX table: tornado, echo, spray, pair, mirage, dust, ring, bolts)
     shot   'wave' | 'splash' | 'stone' | 'gust': a projectile leaves the front hand (the front foot for 'gust') when the
            key starts and reaches the defender exactly when it ends; the key must also have `hit`, which then lands on
            the defender wherever they stand (the "hits land" reach check skips shot keys)
     grab   true: from this key's end the defender is held at the attacker's front hand (in its hit pose, lifted with
            the hand) until a later key in the same move has `throw` or `knock`, or the move ends. Put the grab on a key
            with `hit`, and give the move a later throw or knock unless the grab is the move's last contact. A guarding
            or knocked-down defender is not held; a cut-short move, a tag or a reset always lets go
     throw  units the defender is pushed when the hold ends on this key (with `hit`, it replaces `push`)
   Defaults matter: a key without shot, grab or throw plays exactly as before.
   All 15 fighters (the 8 playable fighters, Bob and the six bosses, who can be unlocked and played) have:
     dance  the fighter's own 4-arrow dance pattern for the dance bonus: ['up'|'down'|'left'|'right' x4], never the same
            arrow twice in a row, and no two fighters share one (the finisher itself is the fighter's special)
   Each of the 8 playable fighters also has:
     style  its fighting style tag, shown under the title on the fighter pick buttons: 'Acrobat', 'Kicker', 'Zoner',
            'Counter', 'Grappler', 'Powerhouse' or 'Wall'
     build  its body shape for the rig: { shoulders (x torso width, default 1.3), hips (x torso width, default 0.9),
            belly (0..1, a round belly at the waist, default 0), chest (0..1, a deep chest under the shoulders, default
            0), neck (x the neck's width, default 1) }. A missing build or field means the default, so the bosses, which
            have none, draw as before.
   Lengths (len) and widths (w) shape the body too; in a weight class keep reach and move times equal (test/unique.test.js). */
(function (root) {
  'use strict';
  var FIGHTERS = [
    {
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
    },
    {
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
    },
    {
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
    },
    {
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
    },
    {
      key: "vee",
      cpu: false,
      name: "Vee Vale",
      title: "the Sign Painter",
      special: "ZERO PAIR",
      dance: ["left", "right", "left", "up"],
      style: "Counter",
      build: { shoulders: 1.45, hips: 1.25, belly: 0, chest: 0.2, neck: 1.3 },
      len: { th: 14, sh: 14, tor: 20, neck: 2, head: 7, ua: 11, fa: 11, foot: 6 },
      w: { th: 8, sh: 7, ua: 6, fa: 6, tor: 15, glove: 4 },
      col: { out: "#140c1c", skin: "#643323", skinD: "#432118", top: "#16cbea", topD: "#087590", leg: "#3e214c", legD: "#140c1c", shoe: "#ffe749", glove: "#ffaace", hair: "#140c1c", acc: "#ffe248" },
      features: { hair: { style: "spikes" }, headwear: { style: "frames" }, trail: { style: "none" }, torso: { style: "sash" } },
      po: {
        st1: { lean: 2, head: -4, aF: [50, 130], aB: [36, 140], lF: [16, -20], lB: [-16, -14], air: 0, rot: 0, sx: 0 },
        st2: { lean: 3, head: -3, aF: [52, 128], aB: [38, 138], lF: [17, -22], lB: [-17, -16], air: 0, rot: 0, sx: 0 },
        dash: { lean: 18, head: -8, aF: [56, 120], aB: [40, 130], lF: [50, -60], lB: [-40, -24], air: 0, rot: 0, sx: 0 },
        hit: { lean: -26, head: -14, aF: [10, 60], aB: [-40, 50], lF: [20, -24], lB: [-20, -14], air: 0, rot: 0, sx: -6 },
        block: { lean: 0, head: -10, aF: [80, 140], aB: [70, 146], lF: [18, -24], lB: [-18, -16], air: 0, rot: 0, sx: 0 },
        cheer: { lean: 1, head: -2, aF: [151, 8], aB: [35, 10], lF: [20, -20], lB: [-20, -14], air: 3, rot: 0, sx: 0 },
        cheer2: { lean: -2, head: -2, aF: [129, 42], aB: [51, 23], lF: [20, -20], lB: [-20, -14], air: 0, rot: 0, sx: 0 },
        hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
        veeSlip: { lean: -10, head: 12, aF: [56, 120], aB: [40, 134], lF: [24, -30], lB: [-14, -18], air: 0, rot: 0, sx: 0 },
        veeJab: { lean: 12, head: -6, aF: [86, 2], aB: [40, 134], lF: [30, -24], lB: [-26, -10], air: 0, rot: 0, sx: 10 },
        veeOpen: { lean: -4, head: -4, aF: [80, 40], aB: [40, 130], lF: [20, -24], lB: [-20, -16], air: 0, rot: 0, sx: 0 },
        veeCatch: { lean: 8, head: -6, aF: [88, 6], aB: [60, 110], lF: [30, -30], lB: [-26, -14], air: 0, rot: 0, sx: 10 },
        veeShoulder: { lean: 36, head: -10, aF: [150, 30], aB: [80, 80], lF: [40, -60], lB: [-30, -30], air: 0, rot: 0, sx: 0 },
        veeThrow: { lean: 44, head: -14, aF: [64, 10], aB: [20, 90], lF: [50, -60], lB: [-40, -20], air: 0, rot: 0, sx: 6 },
        veeSpinUp: { lean: 10, head: 0, aF: [100, 10], aB: [60, 60], lF: [40, -80], lB: [-20, -60], air: 44, rot: 180, sx: 0 },
        veeSpinThrow: { lean: 14, head: -4, aF: [84, 6], aB: [40, 100], lF: [40, -70], lB: [-30, -40], air: 40, rot: 360, sx: 10 },
        veeLand: { lean: 18, head: -8, aF: [50, 120], aB: [40, 130], lF: [50, -100], lB: [-30, -70], air: 0, rot: 360, sx: 0 },
        veeHome: { lean: 2, head: -4, aF: [50, 130], aB: [36, 140], lF: [16, -20], lB: [-16, -14], air: 0, rot: 360, sx: 0 },
        veeDuck: { lean: 22, head: -10, aF: [50, 130], aB: [40, 140], lF: [50, -100], lB: [-30, -70], air: 0, rot: 0, sx: 0 },
        veeRise: { lean: 4, head: -10, aF: [100, 60], aB: [40, 130], lF: [60, -100], lB: [-10, -40], air: 30, rot: 0, sx: 0 },
        veeUpper: { lean: -6, head: -16, aF: [116, 4], aB: [40, 130], lF: [70, -110], lB: [-10, -20], air: 50, rot: 0, sx: 0 },
        veeFall: { lean: 6, head: -6, aF: [80, 60], aB: [40, 130], lF: [40, -70], lB: [-20, -50], air: 18, rot: 0, sx: 0 },
        veeLand0: { lean: 16, head: -8, aF: [50, 130], aB: [40, 140], lF: [44, -90], lB: [-30, -60], air: 0, rot: 0, sx: 0 },
        veeJabW: { lean: 4, head: -4, aF: [60, 100], aB: [36, 140], lF: [20, -24], lB: [-20, -16], air: 0, rot: 0, sx: 0 },
        veeParry: { lean: 8, head: -8, aF: [40, 120], aB: [90, 10], lF: [26, -28], lB: [-24, -12], air: 0, rot: 0, sx: 12 },
        veeCounter: { lean: 16, head: -8, aF: [88, 2], aB: [10, 120], lF: [32, -24], lB: [-30, -8], air: 0, rot: 0, sx: 12 },
        veeCross: { lean: 22, head: -10, aF: [20, 120], aB: [88, 2], lF: [36, -28], lB: [-34, -6], air: 0, rot: 0, sx: 8 },
        veeRiseC: { lean: 6, head: -8, aF: [70, 80], aB: [70, 80], lF: [70, -110], lB: [-10, -40], air: 30, rot: 0, sx: 0 },
        veeTwin: { lean: 14, head: -6, aF: [84, 4], aB: [84, 4], lF: [60, -90], lB: [-20, -40], air: 34, rot: 0, sx: 8 },
        veeFallC: { lean: 8, head: -6, aF: [60, 80], aB: [60, 80], lF: [40, -70], lB: [-20, -50], air: 14, rot: 0, sx: 0 },
        veeFrame: { lean: 0, head: -2, aF: [100, 80], aB: [80, 100], lF: [20, -24], lB: [-20, -16], air: 0, rot: 0, sx: 0 },
        veeStepBack: { lean: -8, head: -4, aF: [60, 110], aB: [60, 110], lF: [30, -40], lB: [-24, -20], air: 0, rot: 0, sx: 0 },
        veeSlideS: { lean: 34, head: 10, aF: [70, 60], aB: [70, 60], lF: [70, -14], lB: [-60, -40], air: 0, rot: 0, sx: 0 },
        veeLeapS: { lean: -4, head: 0, aF: [150, 20], aB: [150, 20], lF: [70, -120], lB: [-10, -60], air: 44, rot: 0, sx: 0 },
        veeTwinS: { lean: 16, head: -6, aF: [86, 2], aB: [86, 2], lF: [60, -80], lB: [-30, -40], air: 22, rot: 0, sx: 8 },
        veeTilt1: { lean: -16, head: 18, aF: [70, 90], aB: [30, 120], lF: [20, -24], lB: [-20, -16], air: 0, rot: 0, sx: 0 },
        veeTilt2: { lean: 14, head: -20, aF: [40, 120], aB: [70, 90], lF: [20, -24], lB: [-20, -16], air: 0, rot: 0, sx: 0 },
        veeBeckon1: { lean: -2, head: 6, aF: [90, 30], aB: [36, 140], lF: [16, -20], lB: [-16, -14], air: 0, rot: 0, sx: 0 },
        veeBeckon2: { lean: -2, head: 6, aF: [90, 110], aB: [36, 140], lF: [16, -20], lB: [-16, -14], air: 0, rot: 0, sx: 0 },
        veeCircle: { lean: -2, head: -4, aF: [160, 40], aB: [160, 40], lF: [20, -20], lB: [-20, -14], air: 0, rot: 0, sx: 0 },
        veeCircle2: { lean: -2, head: -4, aF: [170, 60], aB: [170, 60], lF: [20, -20], lB: [-20, -14], air: 3, rot: 0, sx: 0 }
      },
      moves: {
        light: [
          { p: "veeSlip", t: 110, e: "io" },
          { p: "veeJab", t: 50, dx: 4, hit: "hF" },
          { p: "veeJab", t: 90 },
          { p: "st1", t: 150, e: "io" }
        ],
        medium: [
          { p: "veeOpen", t: 120, e: "io" },
          { p: "veeCatch", t: 60, dx: 6, hit: "hF", grab: true, push: 1 },
          { p: "veeShoulder", t: 160, e: "io" },
          { p: "veeThrow", t: 60, throw: 14 },
          { p: "st1", t: 100, e: "io" }
        ],
        heavy: [
          { p: "veeOpen", t: 110, e: "io" },
          { p: "veeCatch", t: 60, dx: 6, hit: "hF", grab: true, push: 1 },
          { p: "veeSpinUp", t: 150, e: "io" },
          { p: "veeSpinThrow", t: 60, hit: "hF", throw: 16 },
          { p: "veeSpinThrow", t: 60 },
          { p: "veeLand", t: 90, e: "in" },
          { p: "veeHome", t: 70, e: "io" }
        ],
        launcher: [
          { p: "veeDuck", t: 130, e: "io" },
          { p: "veeRise", t: 110, e: "out", dx: 14 },
          { p: "veeUpper", t: 60, dx: 6, hit: "hF", knock: true },
          { p: "veeUpper", t: 90 },
          { p: "veeFall", t: 110, e: "in" },
          { p: "veeLand0", t: 90 },
          { p: "st1", t: 110, e: "io" }
        ],
        blocked: [
          { p: "veeJabW", t: 100, e: "io" },
          { p: "veeParry", t: 50, dx: 4, hit: "hB", push: 1 },
          { p: "veeCounter", t: 50, hit: "hF" },
          { p: "veeCounter", t: 120 },
          { p: "st1", t: 180, e: "io" }
        ],
        chain: [
          { p: "veeOpen", t: 100, e: "io" },
          { p: "veeParry", t: 50, dx: 4, hit: "hB", push: 1 },
          { p: "veeParry", t: 30 },
          { p: "veeCounter", t: 50, dx: 1, hit: "hF", push: 1 },
          { p: "veeCounter", t: 30 },
          { p: "veeCross", t: 50, dx: 1, hit: "hB", push: 1 },
          { p: "veeCross", t: 40 },
          { p: "veeRiseC", t: 110, e: "out", dx: 4 },
          { p: "veeTwin", t: 60, dx: 2, hit: "hF", knock: true },
          { p: "veeTwin", t: 90 },
          { p: "veeFallC", t: 120, e: "in" },
          { p: "veeLand0", t: 120 },
          { p: "st1", t: 250, e: "io" }
        ],
        special: [
          { p: "veeFrame", t: 170 },
          { p: "veeStepBack", t: 130, e: "io", dx: -8 },
          { p: "veeSlideS", t: 200, dx: 26, fx: "dust" },
          { p: "veeLeapS", t: 160, e: "out", dx: 6, fx: "pair" },
          { p: "veeTwinS", t: 80, dx: 2, hit: "hF", knock: true, fx: "ring" },
          { p: "veeTwinS", t: 120 },
          { p: "veeLand0", t: 140, e: "in" },
          { p: "st1", t: 300, e: "io" }
        ],
        stumble: [
          { p: "veeTilt1", t: 220 },
          { p: "veeTilt2", t: 230 },
          { p: "veeTilt1", t: 250 },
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
          { p: "veeBeckon1", t: 150 },
          { p: "veeBeckon2", t: 120 },
          { p: "veeBeckon1", t: 120 },
          { p: "veeBeckon2", t: 120 },
          { p: "st1", t: 180 }
        ],
        victory: [
          { p: "veeCircle", t: 300, e: "io" },
          { p: "veeCircle2", t: 300, e: "io" }
        ]
      },
      reach: {
        light: 44,
        medium: 44,
        heavy: 44,
        launcher: 44,
        blocked: 44,
        chain: 44,
        special: 66,
        stumble: 55
      },
      effects: {
        special: ["dust", "pair", "ring"]
      },
      lines: {
        intro: ["Vee opens the sign loft.", "Fresh paint on Market Street!"],
        medium: ["A straight line from Vee.", "Vee turns it round!"],
        heavy: ["A broad stroke from Vee!", "Over and round!"],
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
    },
    {
      key: "bram",
      cpu: false,
      name: "Bram Bellow",
      title: "the Choir Lion",
      special: "CHORUS STEP",
      dance: ["up", "left", "down", "right"],
      style: "Powerhouse",
      build: { shoulders: 1.85, hips: 0.8, belly: 0, chest: 1, neck: 1.8 },
      len: { th: 15, sh: 15, tor: 25, neck: 3, head: 8, ua: 13, fa: 12, foot: 6 },
      w: { th: 11, sh: 9, ua: 9, fa: 8, tor: 19, glove: 5 },
      col: { out: "#140c1c", skin: "#e9aa54", skinD: "#975222", top: "#ff5260", topD: "#871834", leg: "#481423", legD: "#140c1c", shoe: "#ffc960", glove: "#fff0bd", hair: "#140c1c", acc: "#ffd876" },
      features: { hair: { style: "mane" }, headwear: { style: "none" }, trail: { style: "tail" }, torso: { style: "bib" } },
      po: {
        st1: { lean: -6, head: 4, aF: [64, 96], aB: [56, 104], lF: [30, -28], lB: [-32, -14], air: 0, rot: 0, sx: 0 },
        st2: { lean: -9, head: 7, aF: [68, 90], aB: [60, 98], lF: [30, -30], lB: [-32, -16], air: 0, rot: 0, sx: 0 },
        dash: { lean: 20, head: -2, aF: [60, 90], aB: [10, 80], lF: [56, -66], lB: [-46, -22], air: 0, rot: 0, sx: 0 },
        hit: { lean: -28, head: -10, aF: [-10, 48], aB: [-20, 42], lF: [36, -36], lB: [-31, -18], air: 0, rot: 0, sx: -7 },
        block: { lean: 4, head: 6, aF: [96, 126], aB: [86, 134], lF: [34, -34], lB: [-32, -16], air: 0, rot: 0, sx: 0 },
        cheer: { lean: -6, head: 8, aF: [160, 10], aB: [150, 14], lF: [32, -30], lB: [-32, -14], air: 3, rot: 0, sx: 0 },
        cheer2: { lean: -2, head: 6, aF: [140, 40], aB: [150, 30], lF: [32, -30], lB: [-32, -14], air: 0, rot: 0, sx: 0 },
        hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
        bramClubW: { lean: -12, head: 6, aF: [175, 30], aB: [168, 36], lF: [32, -30], lB: [-34, -14], air: 0, rot: 0, sx: 0 },
        bramClub: { lean: 30, head: -10, aF: [62, 8], aB: [56, 14], lF: [50, -50], lB: [-42, -10], air: 0, rot: 0, sx: 8 },
        bramJar: { lean: -14, head: -8, aF: [124, 70], aB: [112, 80], lF: [30, -30], lB: [-36, -14], air: 0, rot: 0, sx: -4 },
        bramLoad: { lean: 6, head: 2, aF: [16, 110], aB: [40, 100], lF: [46, -74], lB: [-40, -34], air: 0, rot: 0, sx: 0 },
        bramCharge: { lean: 38, head: -14, aF: [8, 120], aB: [30, 110], lF: [64, -40], lB: [-62, -10], air: 0, rot: 0, sx: 16 },
        bramBack: { lean: -14, head: 10, aF: [40, 60], aB: [20, 70], lF: [40, -60], lB: [-20, -40], air: 10, rot: 0, sx: 0 },
        bramInhale: { lean: -22, head: 18, aF: [-40, 50], aB: [-54, 40], lF: [34, -30], lB: [-34, -14], air: 0, rot: 0, sx: 0 },
        bramRoar: { lean: 14, head: -18, aF: [104, -12], aB: [84, -10], lF: [56, -40], lB: [-50, -10], air: 0, rot: 0, sx: 4 },
        bramSquat: { lean: 26, head: -8, aF: [30, 60], aB: [20, 70], lF: [60, -110], lB: [-40, -80], air: 0, rot: 0, sx: 0 },
        bramRise: { lean: 16, head: -10, aF: [-30, 20], aB: [-40, 24], lF: [40, -70], lB: [-20, -50], air: 28, rot: 0, sx: 0 },
        bramHeave: { lean: 22, head: -14, aF: [30, 4], aB: [26, 6], lF: [20, -20], lB: [-20, -30], air: 48, rot: 0, sx: 6 },
        bramHeaveUp: { lean: -4, head: -16, aF: [150, 10], aB: [144, 14], lF: [24, -30], lB: [-24, -50], air: 52, rot: 0, sx: 6 },
        bramFall: { lean: 10, head: -6, aF: [80, 60], aB: [70, 70], lF: [44, -70], lB: [-30, -50], air: 20, rot: 0, sx: 0 },
        bramLeap: { lean: -8, head: 6, aF: [170, 20], aB: [162, 26], lF: [50, -90], lB: [-20, -60], air: 40, rot: 0, sx: 0 },
        bramDrop: { lean: 32, head: -10, aF: [70, 6], aB: [64, 10], lF: [50, -80], lB: [-30, -50], air: 20, rot: 0, sx: 6 },
        bramLand: { lean: 24, head: -8, aF: [50, 50], aB: [40, 60], lF: [60, -100], lB: [-46, -60], air: 0, rot: 0, sx: 0 },
        bramRoarW: { lean: -24, head: 20, aF: [-50, 40], aB: [-60, 30], lF: [36, -30], lB: [-36, -14], air: 0, rot: 0, sx: 0 },
        bramRoarS: { lean: 10, head: -20, aF: [110, -10], aB: [90, -10], lF: [56, -40], lB: [-52, -10], air: 0, rot: 0, sx: 0 },
        bramCrouchS: { lean: 30, head: -10, aF: [-30, 60], aB: [-40, 50], lF: [64, -120], lB: [-46, -80], air: 0, rot: 0, sx: 0 },
        bramSky: { lean: -10, head: 4, aF: [176, 10], aB: [170, 14], lF: [50, -100], lB: [-24, -70], air: 62, rot: 0, sx: 0 },
        bramSmashS: { lean: 40, head: -14, aF: [66, 4], aB: [60, 8], lF: [56, -90], lB: [-30, -60], air: 14, rot: 0, sx: 10 },
        bramLandS: { lean: 34, head: -12, aF: [40, 10], aB: [34, 14], lF: [64, -110], lB: [-40, -70], air: 0, rot: 0, sx: 8 },
        bramCough1: { lean: 24, head: 20, aF: [120, 120], aB: [20, 60], lF: [34, -30], lB: [-34, -14], air: 0, rot: 0, sx: 0 },
        bramCough2: { lean: 34, head: 26, aF: [130, 116], aB: [50, 70], lF: [40, -44], lB: [-30, -20], air: 0, rot: 0, sx: 0 },
        bramBeat1: { lean: -10, head: 10, aF: [70, 130], aB: [-20, 60], lF: [32, -30], lB: [-32, -14], air: 0, rot: 0, sx: 0 },
        bramBeat2: { lean: -10, head: 10, aF: [-20, 60], aB: [70, 130], lF: [32, -30], lB: [-32, -14], air: 0, rot: 0, sx: 0 },
        bramWin1: { lean: -12, head: 18, aF: [160, 30], aB: [150, 34], lF: [34, -30], lB: [-34, -14], air: 4, rot: 0, sx: 0 },
        bramWin2: { lean: -8, head: 6, aF: [100, 120], aB: [90, 126], lF: [36, -40], lB: [-36, -20], air: 0, rot: 0, sx: 0 }
      },
      moves: {
        light: [
          { p: "bramClubW", t: 130, e: "io" },
          { p: "bramClub", t: 60, dx: 2, hit: "hF" },
          { p: "bramClub", t: 110 },
          { p: "st1", t: 100, e: "io" }
        ],
        medium: [
          { p: "bramLoad", t: 140, e: "io" },
          { p: "bramCharge", t: 60, dx: 16, hit: "chest", push: 10 },
          { p: "bramCharge", t: 110 },
          { p: "st1", t: 190, e: "io" }
        ],
        heavy: [
          { p: "bramBack", t: 140, e: "io", dx: -26 },
          { p: "bramInhale", t: 120, e: "io", fx: "ring" },
          { p: "bramRoar", t: 180, hit: "tF", shot: "gust", push: 14 },
          { p: "bramRoar", t: 70 },
          { p: "st1", t: 90, e: "io" }
        ],
        launcher: [
          { p: "bramSquat", t: 130, e: "io" },
          { p: "bramRise", t: 130, e: "out", dx: 10 },
          { p: "bramHeave", t: 60, dx: 6, hit: "hF", knock: true },
          { p: "bramHeaveUp", t: 100, e: "out" },
          { p: "bramFall", t: 120, e: "in" },
          { p: "st1", t: 160, e: "io" }
        ],
        blocked: [
          { p: "bramClubW", t: 130, e: "io" },
          { p: "bramClub", t: 60, dx: 2, hit: "hF" },
          { p: "bramJar", t: 170 },
          { p: "st1", t: 140, e: "io" }
        ],
        chain: [
          { p: "bramClubW", t: 110, e: "io" },
          { p: "bramClub", t: 50, dx: 2, hit: "hF", push: 1 },
          { p: "bramClub", t: 30 },
          { p: "bramLoad", t: 60 },
          { p: "bramCharge", t: 50, dx: 13, hit: "chest", push: 1 },
          { p: "bramCharge", t: 30 },
          { p: "bramBack", t: 110, e: "io", dx: -26 },
          { p: "bramInhale", t: 60, fx: "ring" },
          { p: "bramRoar", t: 120, hit: "tF", shot: "gust", push: 1 },
          { p: "bramLeap", t: 140, e: "out", dx: 15 },
          { p: "bramDrop", t: 50, hit: "hF", knock: true },
          { p: "bramDrop", t: 40 },
          { p: "bramLand", t: 100, e: "in", fx: "dust" },
          { p: "st1", t: 150, e: "io" }
        ],
        special: [
          { p: "bramRoarW", t: 200, e: "io" },
          { p: "bramRoarS", t: 160, fx: "ring" },
          { p: "bramCrouchS", t: 120, e: "io" },
          { p: "bramSky", t: 240, e: "out", dx: 18 },
          { p: "bramSmashS", t: 90, e: "in", hit: "hF", knock: true, fx: "ring" },
          { p: "bramLandS", t: 130, e: "in", fx: "dust" },
          { p: "bramLandS", t: 150 },
          { p: "st1", t: 210, e: "io" }
        ],
        stumble: [
          { p: "bramCough1", t: 260 },
          { p: "bramCough2", t: 200 },
          { p: "bramCough1", t: 240 },
          { p: "st2", t: 280 },
          { p: "st1", t: 220, e: "io" }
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
          { p: "bramBeat1", t: 150 },
          { p: "bramBeat2", t: 120 },
          { p: "bramBeat1", t: 120 },
          { p: "bramBeat2", t: 120 },
          { p: "st1", t: 180 }
        ],
        victory: [
          { p: "bramWin1", t: 300, e: "io" },
          { p: "bramWin2", t: 300, e: "io" }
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
        intro: ["Bram warms up the choir.", "Listen to those hills!"],
        medium: ["Bram comes in on cue.", "A clear note from Bram."],
        heavy: ["That roar carries!", "The front row feels the beat."],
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
      dance: ["right", "down", "left", "up"],
      style: "Wall",
      build: { shoulders: 1.2, hips: 1.5, belly: 0.75, chest: 0, neck: 0.8 },
      len: { th: 11, sh: 11, tor: 22, neck: 2, head: 8, ua: 11, fa: 11, foot: 6 },
      w: { th: 10, sh: 9, ua: 7, fa: 7, tor: 19, glove: 4.4 },
      col: { out: "#140c1c", skin: "#a8c878", skinD: "#55723d", top: "#47cf85", topD: "#095038", leg: "#153b31", legD: "#140c1c", shoe: "#ffdf83", glove: "#d7fa8a", hair: "#140c1c", acc: "#ffd969" },
      features: { hair: { style: "none" }, headwear: { style: "none" }, trail: { style: "shell" }, torso: { style: "vest" } },
      po: {
        st1: { lean: 18, head: -10, aF: [62, 78], aB: [54, 88], lF: [50, -70], lB: [-40, -36], air: 0, rot: 0, sx: 0 },
        st2: { lean: 21, head: -12, aF: [64, 74], aB: [56, 84], lF: [54, -78], lB: [-44, -42], air: 0, rot: 0, sx: 0 },
        dash: { lean: 34, head: -14, aF: [80, 110], aB: [40, 100], lF: [62, -70], lB: [-48, -24], air: 0, rot: 0, sx: 0 },
        hit: { lean: -24, head: -26, aF: [10, 60], aB: [-10, 50], lF: [44, -50], lB: [-40, -20], air: 0, rot: 0, sx: -6 },
        block: { lean: 46, head: 12, aF: [60, 140], aB: [50, 146], lF: [56, -90], lB: [-30, -60], air: 0, rot: 0, sx: 0 },
        cheer: { lean: 6, head: -6, aF: [150, 10], aB: [140, 14], lF: [50, -60], lB: [-40, -30], air: 3, rot: 0, sx: 0 },
        cheer2: { lean: 2, head: -6, aF: [130, 40], aB: [140, 30], lF: [50, -60], lB: [-40, -30], air: 0, rot: 0, sx: 0 },
        hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
        mossPeek: { lean: 20, head: -10, aF: [70, 100], aB: [76, 120], lF: [50, -66], lB: [-42, -34], air: 0, rot: 0, sx: 0 },
        mossJab: { lean: 30, head: -12, aF: [88, 4], aB: [72, 124], lF: [56, -60], lB: [-46, -24], air: 0, rot: 0, sx: 10 },
        mossShut: { lean: 50, head: 24, aF: [50, 140], aB: [44, 144], lF: [60, -100], lB: [-26, -70], air: 0, rot: 0, sx: -4 },
        mossDuck: { lean: 40, head: -10, aF: [60, 60], aB: [30, 70], lF: [70, -120], lB: [-30, -90], air: 0, rot: 0, sx: 0 },
        mossSweep: { lean: 44, head: -10, aF: [40, 40], aB: [-30, 60], lF: [72, 10], lB: [-60, -60], air: 0, rot: 0, sx: 6 },
        mossCoil: { lean: 40, head: 10, aF: [50, 130], aB: [40, 130], lF: [70, -120], lB: [-20, -100], air: 0, rot: 0, sx: 0 },
        mossCurl: { lean: 50, head: 24, aF: [60, 140], aB: [50, 140], lF: [110, -150], lB: [100, -150], air: 40, rot: 90, sx: 0 },
        mossRoll: { lean: 50, head: 24, aF: [60, 140], aB: [50, 140], lF: [110, -150], lB: [100, -150], air: 44, rot: 200, sx: 16 },
        mossRoll2: { lean: 50, head: 24, aF: [60, 140], aB: [50, 140], lF: [110, -150], lB: [100, -150], air: 40, rot: 300, sx: 0 },
        mossLandH: { lean: 21, head: -12, aF: [64, 74], aB: [56, 84], lF: [54, -78], lB: [-44, -42], air: 0, rot: 360, sx: 0 },
        mossHome: { lean: 18, head: -10, aF: [62, 78], aB: [54, 88], lF: [50, -70], lB: [-40, -36], air: 0, rot: 360, sx: 0 },
        mossRock: { lean: -30, head: -10, aF: [60, 90], aB: [50, 90], lF: [100, -60], lB: [80, -60], air: 0, rot: -50, sx: 0 },
        mossBounce: { lean: 10, head: 10, aF: [60, 120], aB: [50, 120], lF: [100, -120], lB: [90, -120], air: 26, rot: -20, sx: 0 },
        mossKickUp: { lean: -20, head: -10, aF: [100, 40], aB: [-40, 60], lF: [120, -10], lB: [100, -20], air: 52, rot: 0, sx: 12 },
        mossFall: { lean: 10, head: -6, aF: [80, 90], aB: [60, 100], lF: [60, -90], lB: [-20, -60], air: 20, rot: 0, sx: 0 },
        mossKickC: { lean: -20, head: -10, aF: [100, 40], aB: [-40, 60], lF: [96, -6], lB: [40, -80], air: 30, rot: 360, sx: 0 },
        mossLandC: { lean: 21, head: -12, aF: [64, 74], aB: [56, 84], lF: [54, -78], lB: [-44, -42], air: 0, rot: 360, sx: 0 },
        mossBall: { lean: 60, head: 30, aF: [60, 140], aB: [50, 140], lF: [120, -150], lB: [110, -150], air: 0, rot: 0, sx: 0 },
        mossSpin1: { lean: 60, head: 30, aF: [60, 140], aB: [50, 140], lF: [120, -150], lB: [110, -150], air: 0, rot: 180, sx: 0 },
        mossSpin2: { lean: 60, head: 30, aF: [60, 140], aB: [50, 140], lF: [120, -150], lB: [110, -150], air: 0, rot: 360, sx: 0 },
        mossSpin3: { lean: 60, head: 30, aF: [60, 140], aB: [50, 140], lF: [120, -150], lB: [110, -150], air: 0, rot: 540, sx: 20 },
        mossSpin4: { lean: 60, head: 30, aF: [60, 140], aB: [50, 140], lF: [120, -150], lB: [110, -150], air: 0, rot: 720, sx: 0 },
        mossPopW: { lean: 40, head: 10, aF: [40, 120], aB: [30, 120], lF: [70, -120], lB: [-20, -100], air: 0, rot: 720, sx: 0 },
        mossPop: { lean: -6, head: -16, aF: [150, 10], aB: [140, 16], lF: [20, -30], lB: [-20, -40], air: 52, rot: 720, sx: 10 },
        mossHomeS: { lean: 18, head: -10, aF: [62, 78], aB: [54, 88], lF: [50, -70], lB: [-40, -36], air: 0, rot: 720, sx: 0 },
        mossFallS: { lean: 20, head: -10, aF: [70, 80], aB: [60, 90], lF: [60, -100], lB: [-30, -70], air: 0, rot: 720, sx: 0 },
        mossNod: { lean: 44, head: 30, aF: [40, 130], aB: [30, 130], lF: [56, -84], lB: [-34, -50], air: 0, rot: 0, sx: 0 },
        mossStart: { lean: -10, head: -20, aF: [120, 60], aB: [110, 70], lF: [40, -50], lB: [-40, -30], air: 6, rot: 0, sx: 0 },
        mossKnock1: { lean: 20, head: -4, aF: [86, 118], aB: [-100, 60], lF: [52, -72], lB: [-40, -36], air: 0, rot: 0, sx: 0 },
        mossKnock2: { lean: 20, head: -4, aF: [86, 118], aB: [-80, 90], lF: [52, -72], lB: [-40, -36], air: 0, rot: 0, sx: 0 },
        mossStretch: { lean: -6, head: -10, aF: [170, 10], aB: [160, 14], lF: [40, -40], lB: [-40, -20], air: 2, rot: 0, sx: 0 },
        mossSettle: { lean: 30, head: 16, aF: [60, 120], aB: [50, 126], lF: [56, -90], lB: [-34, -56], air: 0, rot: 0, sx: 0 }
      },
      moves: {
        light: [
          { p: "mossPeek", t: 110, e: "io" },
          { p: "mossJab", t: 50, dx: 4, hit: "hF" },
          { p: "mossJab", t: 90 },
          { p: "st1", t: 150, e: "io" }
        ],
        medium: [
          { p: "mossDuck", t: 140, e: "io" },
          { p: "mossSweep", t: 60, dx: 14, hit: "tF" },
          { p: "mossSweep", t: 120 },
          { p: "st1", t: 180, e: "io" }
        ],
        heavy: [
          { p: "mossCoil", t: 110, e: "io" },
          { p: "mossCurl", t: 120, e: "out", dx: 12 },
          { p: "mossRoll", t: 60, dx: 18, hit: "hip", push: 12 },
          { p: "mossRoll2", t: 110, e: "lin" },
          { p: "mossLandH", t: 90, e: "in", fx: "dust" },
          { p: "mossHome", t: 110, e: "io" }
        ],
        launcher: [
          { p: "mossRock", t: 150, e: "io" },
          { p: "mossBounce", t: 140, e: "out", dx: 8 },
          { p: "mossKickUp", t: 60, dx: 6, hit: "tF", knock: true },
          { p: "mossKickUp", t: 90 },
          { p: "mossFall", t: 110, e: "in" },
          { p: "st1", t: 150, e: "io" }
        ],
        blocked: [
          { p: "mossPeek", t: 110, e: "io" },
          { p: "mossJab", t: 50, dx: 4, hit: "hF" },
          { p: "mossShut", t: 190 },
          { p: "st1", t: 150, e: "io" }
        ],
        chain: [
          { p: "mossPeek", t: 90, e: "io" },
          { p: "mossJab", t: 50, dx: 4, hit: "hF", push: 1 },
          { p: "mossJab", t: 30 },
          { p: "mossDuck", t: 60 },
          { p: "mossSweep", t: 50, dx: 12, hit: "tF", push: 1 },
          { p: "mossSweep", t: 30 },
          { p: "mossCurl", t: 100, e: "out", dx: 10 },
          { p: "mossRoll", t: 50, dx: 14, hit: "hip", push: 1 },
          { p: "mossRoll2", t: 70, e: "lin" },
          { p: "mossKickC", t: 50, dx: -8, hit: "tF", knock: true },
          { p: "mossKickC", t: 40 },
          { p: "mossLandC", t: 120, e: "in", fx: "dust" },
          { p: "mossHome", t: 360, e: "io" }
        ],
        special: [
          { p: "mossShut", t: 160, e: "io" },
          { p: "mossSpin1", t: 120, e: "lin", dx: 14, fx: "ring" },
          { p: "mossSpin2", t: 120, e: "lin", dx: 14, fx: "dust" },
          { p: "mossSpin3", t: 100, e: "lin", dx: 12, hit: "hip", push: 1, fx: "ring" },
          { p: "mossSpin4", t: 100, e: "lin", dx: 2 },
          { p: "mossPopW", t: 80, e: "io" },
          { p: "mossPop", t: 70, e: "out", hit: "hF", knock: true, fx: "ring" },
          { p: "mossPop", t: 150 },
          { p: "mossFallS", t: 120, e: "in", fx: "dust" },
          { p: "mossHomeS", t: 280, e: "io" }
        ],
        stumble: [
          { p: "mossNod", t: 300 },
          { p: "mossNod", t: 260 },
          { p: "mossStart", t: 160 },
          { p: "st2", t: 260 },
          { p: "st1", t: 220, e: "io" }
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
          { p: "mossKnock1", t: 150 },
          { p: "mossKnock2", t: 120 },
          { p: "mossKnock1", t: 120 },
          { p: "mossKnock2", t: 120 },
          { p: "st1", t: 180 }
        ],
        victory: [
          { p: "mossStretch", t: 300, e: "io" },
          { p: "mossSettle", t: 300, e: "io" }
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
        special: ["ring", "dust"]
      },
      lines: {
        intro: ["Moss is awake!", "Still water at the ponds."],
        medium: ["Moss sweeps low.", "A neat tap from Moss."],
        heavy: ["The shell rolls in!", "A big splash at the bank!"],
        launcher: ["Up above the reeds!", "Moss bounces off the shell!"],
        chain: ["Four ripples reach the edge.", "Moss keeps count."],
        special: ["Moss spins across the pond!", "See those circles grow!"],
        stumble: ["A little rest helps.", "Eyes open again.", "Take your time."],
        blocked: ["The surface stays still.", "The guard holds steady."],
        victory: ["Time for a nap!", "Peace and quiet!"],
        taunt: ["Count the ripples?", "Quiet enough?", "Room for two?"]
      }
    },
    {
      key: "bob",
      cpu: true,
      boss: true,
      name: "Bob Loop",
      title: "the Practice Clock",
      special: "TICK THEN TOCK",
      dance: ["left", "up", "right", "up"],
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
    },
    {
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
    },
    {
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
    },
    {
      key: "cass",
      cpu: false,
      boss: true,
      name: "Cass Quarry",
      title: "the Rockbreaker",
      special: "LANDSLIDE",
      dance: ["down", "left", "down", "right"],
      len: { th: 15, sh: 15, tor: 24, neck: 3, head: 8, ua: 12, fa: 12, foot: 6 },
      w: { th: 11, sh: 9, ua: 8, fa: 8, tor: 19, glove: 4.4 },
      col: { out: "#140c1c", skin: "#f1c8a0", skinD: "#b37d55", top: "#ff9eb0", topD: "#a24a64", leg: "#3b3046", legD: "#140c1c", shoe: "#ffd98a", glove: "#b3a99b", hair: "#140c1c", acc: "#ffe07a", trim: "#5f564e" },
      features: { hair: { style: "bun" }, headwear: { style: "band" }, trail: { style: "none" }, torso: { style: "bib" }, gloves: { style: "stone" } },
      po: {
        st1: { lean: 10, head: -6, aF: [62, 82], aB: [50, 88], lF: [42, -42], lB: [-38, -18], air: 0, rot: 0, sx: 0 },
        st2: { lean: 14, head: -6, aF: [69, 71], aB: [50, 88], lF: [48, -58], lB: [-43, -25], air: 0, rot: 0, sx: 0 },
        dash: { lean: 25, head: -6, aF: [62, 82], aB: [2, 65], lF: [56, -67], lB: [-47, -22], air: 0, rot: 0, sx: 0 },
        hit: { lean: -27, head: -18, aF: [0, 48], aB: [-6, 42], lF: [42, -42], lB: [-38, -18], air: 0, rot: 0, sx: -7 },
        cheer: { lean: 4, head: 2, aF: [100, 120], aB: [80, 130], lF: [42, -42], lB: [-38, -18], air: 3, rot: 0, sx: 0 },
        cheer2: { lean: -2, head: 4, aF: [170, 10], aB: [80, 130], lF: [42, -42], lB: [-38, -18], air: 0, rot: 0, sx: 0 },
        hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
        cassF: { lean: 30, head: -15, aF: [45, 0], aB: [50, 88], lF: [42, -42], lB: [-38, -18], air: 0, rot: 0, sx: 16.14 },
        cassB: { lean: 30, head: -15, aF: [62, 82], aB: [75, 0], lF: [42, -42], lB: [-38, -18], air: 0, rot: 0, sx: 16.14 },
        cassK: { lean: 30, head: -15, aF: [62, 82], aB: [50, 88], lF: [96, -6], lB: [-9, 0], air: 0, rot: 0, sx: 21.64 },
        cassR: { lean: 30, head: -15, aF: [62, 82], aB: [50, 88], lF: [-9, 0], lB: [96, -6], air: 0, rot: 0, sx: 21.64 },
        cassU: { lean: 30, head: -15, aF: [62, 82], aB: [50, 88], lF: [111, -6], lB: [-18, -15], air: 46, rot: 0, sx: 25.82 },
        cassV: { lean: 30, head: -15, aF: [62, 82], aB: [50, 88], lF: [-18, -15], lB: [111, -6], air: 6, rot: 0, sx: 25.82 },
        cassRise: { lean: 30, head: -15, aF: [62, 82], aB: [50, 88], lF: [70, -100], lB: [-18, -15], air: 37, rot: 0, sx: 25.82 },
        cassLift: { lean: 18, head: 22, aF: [-30, 60], aB: [-55, 44], lF: [56, -96], lB: [-20, -66], air: 40, rot: 60, sx: 0 },
        cassTuck: { lean: 18, head: 22, aF: [-30, 60], aB: [-55, 44], lF: [56, -96], lB: [-20, -66], air: 44, rot: 300, sx: 0 },
        cassSpun: { lean: 30, head: -15, aF: [62, 82], aB: [50, 88], lF: [-9, 0], lB: [96, -6], air: 18, rot: 360, sx: 21.64 },
        cassFly: { lean: 30, head: -15, aF: [62, 82], aB: [50, 88], lF: [111, -6], lB: [-18, -15], air: 22, rot: 360, sx: 25.82 },
        cassHome: { lean: 10, head: -6, aF: [62, 82], aB: [50, 88], lF: [42, -42], lB: [-38, -18], air: 0, rot: 360, sx: 0 },
        raise: { lean: -4, head: 6, aF: [168, 14], aB: [160, 20], lF: [42, -42], lB: [-38, -18], air: 0, rot: 0, sx: 0 },
        stomp: { lean: 30, head: -10, aF: [60, 40], aB: [50, 40], lF: [44, -44], lB: [-40, -20], air: 0, rot: 0, sx: 4 },
        surge: { lean: 34, head: -14, aF: [50, 10], aB: [40, 20], lF: [62, -100], lB: [-26, -70], air: 22, rot: 0, sx: 12 },
        shove: { lean: 30, head: -15, aF: [45, 0], aB: [45, 0], lF: [62, -96], lB: [-26, -70], air: 18, rot: 0, sx: 16.14 }
      },
      moves: {
        light: [
          { p: "crossW", t: 208, e: "io" },
          { p: "cassB", t: 35, dx: 2, hit: "hB" },
          { p: "cassB", t: 92 },
          { p: "st1", t: 65, e: "io" }
        ],
        medium: [
          { p: "crouch", t: 260, e: "io" },
          { p: "cassF", t: 35, dx: 2, hit: "hF" },
          { p: "cassF", t: 115 },
          { p: "st1", t: 90, e: "io" }
        ],
        heavy: [
          { p: "cassLift", t: 140, e: "out" },
          { p: "cassTuck", t: 170, e: "lin" },
          { p: "cassSpun", t: 35, dx: 2, hit: "tB", push: 12 },
          { p: "cassSpun", t: 90 },
          { p: "cassHome", t: 165, e: "in" }
        ],
        launcher: [
          { p: "upW", t: 180, e: "io" },
          { p: "cassRise", t: 150, e: "out" },
          { p: "cassU", t: 35, dx: 2, hit: "tF", knock: true },
          { p: "cassU", t: 70 },
          { p: "st1", t: 160, e: "in" },
          { p: "crouch", t: 60, e: "out" },
          { p: "st1", t: 45, e: "io" }
        ],
        blocked: [
          { p: "crossW", t: 260, e: "io" },
          { p: "cassB", t: 35, dx: 2, hit: "hB" },
          { p: "cassB", t: 115 },
          { p: "st1", t: 90, e: "io" }
        ],
        chain: [
          { p: "crossW", t: 360, e: "io" },
          { p: "cassB", t: 35, dx: 2, hit: "hB", push: 1 },
          { p: "cassB", t: 35 },
          { p: "crouch", t: 40 },
          { p: "cassF", t: 35, dx: 1, hit: "hF", push: 1 },
          { p: "cassF", t: 35 },
          { p: "block", t: 40 },
          { p: "cassR", t: 35, dx: 1, hit: "tB", push: 1 },
          { p: "cassR", t: 35 },
          { p: "cassLift", t: 90, e: "out" },
          { p: "cassTuck", t: 140, e: "lin" },
          { p: "cassFly", t: 35, dx: 1, hit: "tF", knock: true },
          { p: "cassFly", t: 40 },
          { p: "cassHome", t: 145, e: "in" }
        ],
        special: [
          { p: "raise", t: 300 },
          { p: "stomp", t: 160, dx: 6, fx: "dust" },
          { p: "surge", t: 120, e: "out", dx: 10 },
          { p: "shove", t: 55, dx: 2, hit: "hF", knock: true, fx: "bolts" },
          { p: "shove", t: 285 },
          { p: "st1", t: 380, e: "io" }
        ],
        stumble: [
          { p: "crossW", t: 220 },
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
        special: 66,
        stumble: 55
      },
      effects: {
        special: ["dust", "bolts"]
      },
      lines: {
        intro: ["Cass rolls in from the quarry!", "Stand back, Rockbreaker on the sand."],
        medium: ["Cass chips away.", "A solid knock from Cass."],
        heavy: ["Cass breaks new ground!", "A heavy stone kick!"],
        launcher: ["Up like a loose boulder!", "Cass splits the rock."],
        chain: ["Four blows, one wall down!", "Cass digs through the chain."],
        special: ["Landslide!", "The whole hill comes down!"],
        stumble: ["A pebble in the boot.", "Dust off the gauntlets.", "Back to the rock face."],
        blocked: ["Rock meets a wall.", "That guard is solid too."],
        victory: ["Solid as bedrock!", "Another rock broken!"],
        taunt: ["Rock or paper?", "Bring a shovel?", "Feeling solid?"]
      }
    },
    {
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
    },
    {
      key: "tex",
      cpu: false,
      boss: true,
      name: "Tex Anvil",
      title: "the Ironworker",
      special: "ANVIL DROP",
      dance: ["down", "right", "up", "left"],
      len: { th: 15, sh: 15, tor: 24, neck: 3, head: 8, ua: 12, fa: 12, foot: 6 },
      w: { th: 11, sh: 10, ua: 8, fa: 8, tor: 19, glove: 4.6 },
      col: { out: "#140c1c", skin: "#b07048", skinD: "#774428", top: "#8fd0ff", topD: "#3d6b98", leg: "#3a2c26", legD: "#140c1c", shoe: "#9aa2b4", glove: "#ffd9a0", hair: "#140c1c", acc: "#ffcf4a", trim: "#a8673f" },
      features: { hair: { style: "crop" }, headwear: { style: "band" }, trail: { style: "none" }, torso: { style: "apron" }, boots: { style: "heavy" } },
      po: {
        st1: { lean: 2, head: -2, aF: [40, 104], aB: [28, 100], lF: [36, -34], lB: [-32, -18], air: 0, rot: 0, sx: 0 },
        st2: { lean: 6, head: -2, aF: [47, 93], aB: [28, 100], lF: [42, -50], lB: [-37, -25], air: 0, rot: 0, sx: 0 },
        dash: { lean: 17, head: -2, aF: [40, 104], aB: [-20, 65], lF: [56, -67], lB: [-47, -22], air: 0, rot: 0, sx: 0 },
        hit: { lean: -27, head: -14, aF: [-22, 48], aB: [-28, 42], lF: [36, -34], lB: [-32, -18], air: 0, rot: 0, sx: -7 },
        cheer: { lean: -4, head: 6, aF: [90, 90], aB: [-90, -90], lF: [36, -34], lB: [-32, -18], air: 3, rot: 0, sx: 0 },
        cheer2: { lean: -2, head: 4, aF: [96, 78], aB: [-96, -78], lF: [36, -34], lB: [-32, -18], air: 0, rot: 0, sx: 0 },
        hide: { lean: 35, head: 25, aF: [46, 145], aB: [52, 134], lF: [62, -105], lB: [-22, -75], air: 0, rot: 0, sx: 0 },
        texF: { lean: 30, head: -15, aF: [45, 0], aB: [28, 100], lF: [36, -34], lB: [-32, -18], air: 0, rot: 0, sx: 16.14 },
        texB: { lean: 30, head: -15, aF: [40, 104], aB: [75, 0], lF: [36, -34], lB: [-32, -18], air: 0, rot: 0, sx: 16.14 },
        texK: { lean: 30, head: -15, aF: [40, 104], aB: [28, 100], lF: [96, -6], lB: [-9, 0], air: 0, rot: 0, sx: 21.64 },
        texR: { lean: 30, head: -15, aF: [40, 104], aB: [28, 100], lF: [-9, 0], lB: [96, -6], air: 0, rot: 0, sx: 21.64 },
        texU: { lean: 30, head: -15, aF: [40, 104], aB: [28, 100], lF: [111, -6], lB: [-18, -15], air: 46, rot: 0, sx: 25.82 },
        texV: { lean: 30, head: -15, aF: [40, 104], aB: [28, 100], lF: [-18, -15], lB: [111, -6], air: 6, rot: 0, sx: 25.82 },
        texRise: { lean: 30, head: -15, aF: [40, 104], aB: [28, 100], lF: [70, -100], lB: [-18, -15], air: 37, rot: 0, sx: 25.82 },
        texHop: { lean: -6, head: -10, aF: [72, 138], aB: [64, 148], lF: [24, -38], lB: [-26, -26], air: 30, rot: 0, sx: 0 },
        texLift: { lean: 18, head: 22, aF: [-30, 60], aB: [-55, 44], lF: [56, -96], lB: [-20, -66], air: 40, rot: 60, sx: 0 },
        texTuck: { lean: 18, head: 22, aF: [-30, 60], aB: [-55, 44], lF: [56, -96], lB: [-20, -66], air: 44, rot: 300, sx: 0 },
        texFly: { lean: 30, head: -15, aF: [40, 104], aB: [28, 100], lF: [111, -6], lB: [-18, -15], air: 22, rot: 360, sx: 25.82 },
        texHome: { lean: 2, head: -2, aF: [40, 104], aB: [28, 100], lF: [36, -34], lB: [-32, -18], air: 0, rot: 360, sx: 0 },
        brace: { lean: 30, head: 10, aF: [-20, 60], aB: [-40, 50], lF: [56, -100], lB: [-24, -78], air: 0, rot: 0, sx: 0 },
        jump: { lean: 10, head: 10, aF: [150, 40], aB: [140, 50], lF: [50, -90], lB: [-10, -70], air: 44, rot: 0, sx: 0 },
        drop: { lean: 30, head: -15, aF: [40, 104], aB: [28, 100], lF: [96, -6], lB: [84, -12], air: 20, rot: 0, sx: 21.64 },
        plant: { lean: 26, head: -10, aF: [40, 104], aB: [28, 100], lF: [56, -100], lB: [-24, -78], air: 0, rot: 0, sx: 0 }
      },
      moves: {
        light: [
          { p: "crossW", t: 208, e: "io" },
          { p: "texF", t: 35, dx: 2, hit: "hF" },
          { p: "texF", t: 92 },
          { p: "st1", t: 65, e: "io" }
        ],
        medium: [
          { p: "dash", t: 260, e: "io" },
          { p: "texB", t: 35, dx: 2, hit: "hB" },
          { p: "texB", t: 115 },
          { p: "st1", t: 90, e: "io" }
        ],
        heavy: [
          { p: "texHop", t: 200, e: "out" },
          { p: "block", t: 112, e: "in" },
          { p: "texR", t: 35, dx: 2, hit: "tB", push: 12, fx: "dust" },
          { p: "texR", t: 138 },
          { p: "st1", t: 115, e: "io" }
        ],
        launcher: [
          { p: "upW", t: 180, e: "io" },
          { p: "texRise", t: 150, e: "out" },
          { p: "texU", t: 35, dx: 2, hit: "tF", knock: true },
          { p: "texU", t: 70 },
          { p: "st1", t: 160, e: "in" },
          { p: "crouch", t: 60, e: "out" },
          { p: "st1", t: 45, e: "io" }
        ],
        blocked: [
          { p: "crossW", t: 260, e: "io" },
          { p: "texF", t: 35, dx: 2, hit: "hF" },
          { p: "texF", t: 115 },
          { p: "st1", t: 90, e: "io" }
        ],
        chain: [
          { p: "crossW", t: 360, e: "io" },
          { p: "texF", t: 35, dx: 2, hit: "hF", push: 1 },
          { p: "texF", t: 35 },
          { p: "dash", t: 40 },
          { p: "texB", t: 35, dx: 1, hit: "hB", push: 1 },
          { p: "texB", t: 35 },
          { p: "crouch", t: 40 },
          { p: "texR", t: 35, dx: 1, hit: "tB", push: 1 },
          { p: "texR", t: 35 },
          { p: "texLift", t: 90, e: "out" },
          { p: "texTuck", t: 140, e: "lin" },
          { p: "texFly", t: 35, dx: 1, hit: "tF", knock: true },
          { p: "texFly", t: 40 },
          { p: "texHome", t: 145, e: "in" }
        ],
        special: [
          { p: "brace", t: 260 },
          { p: "jump", t: 230, e: "out", dx: 14 },
          { p: "drop", t: 100, dx: 6, hit: "tF", knock: true, fx: "bolts" },
          { p: "drop", t: 230 },
          { p: "plant", t: 160, e: "in", fx: "ring" },
          { p: "st1", t: 320, e: "io" }
        ],
        stumble: [
          { p: "taunt2", t: 220 },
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
        special: ["bolts", "ring"]
      },
      lines: {
        intro: ["Tex clocks in at the forge!", "The Ironworker steps up."],
        medium: ["Tex hammers it home.", "A clang from Tex!"],
        heavy: ["Tex stamps the anvil!", "Those boots mean business."],
        launcher: ["Up goes the hot iron!", "Tex strikes while it is hot."],
        chain: ["Four strikes on the anvil!", "Tex forges the whole chain."],
        special: ["Anvil drop!", "Both boots on the anvil!"],
        stumble: ["Tex wipes the soot off.", "Back to the forge.", "Let the iron cool."],
        blocked: ["Iron meets iron.", "The guard takes the heat."],
        victory: ["Built to last!", "Shift done, job done!"],
        taunt: ["Need a hand?", "Hot enough?", "Clock in?"]
      }
    },
    {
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
    }
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = FIGHTERS;
  else root.SFA_FIGHTERS = FIGHTERS;
})(this);
