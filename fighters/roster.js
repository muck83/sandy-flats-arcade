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
     tool   'name': a stretching tool (a whip, a clock hand, an anvil on its chain) goes out over this key and reaches the
            defender exactly as it ends, wherever they stand; the key must also have `hit`. The fighter's art draws it (k.tool)
            and it comes back during the next key. Like a shot, it has no reach check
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
   stand  optional { move: units }: how far from the opponent to stop for a move whose hits are all shots or tools
   art    the fighter's own drawing (the kit is described in fighters/paint.js):
            draw(k)               the body and tools, every frame, in every pose (idle, hurt, down, winning, on the bench)
            fx { name(S, f, foe) }   effects named by a key's fx (rig.js, `effect`)
            shots { kind(D, x, y, dir, col, t) }   its own flying shots, named by a key's shot; x, y is the front of the shot
            backdrop(D, t, f)     what fills the sky behind both fighters during the special
            under(D, f, t), over(D, f, t)   things round the body in stage coordinates (f.x, f.pts), drawn behind or in front
   Each fighter lives in its own file, fighters/cast/<key>.js; this file only puts them in order.
   Lengths (len) and widths (w) shape the body too; in a weight class keep reach and move times equal (test/unique.test.js). */
(function (root) {
  'use strict';
  var KEYS = ['kes', 'tansy', 'pip', 'bea', 'vee', 'rho', 'bram', 'moss', 'bob', 'dusty', 'juno', 'cass', 'otto', 'tex', 'nova'];
  var isNode = typeof module !== 'undefined' && module.exports;
  var FIGHTERS = KEYS.map(function (k) { return isNode ? require('./cast/' + k + '.js') : root.SFA_CAST[k]; });
  if (typeof module !== 'undefined' && module.exports) module.exports = FIGHTERS;
  else root.SFA_FIGHTERS = FIGHTERS;
})(this);
