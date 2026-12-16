# Integer Fighters: unique fighters (design)

Approved by the teacher on 16 December 2026: "that sounds right, keep them equally strong, run with it".

## Intent
Every fighter should look and fight like their own person, the way classic arcade fighters do: a student can tell
who is who from the outline alone, and each fighter has moves no one else has. Students pick a fighter because they
like how it fights. The pick must never change who wins: the maths decides the fight.

The characters, names, moves and art stay original. Nothing copies an existing game's characters or moves.

## What is there now
- All 8 playable fighters share one body: lengths are 16/16/22 or 15/15/24, and the drawing code always makes
  shoulders 1.3 x the torso and hips 0.9 x (`fighters/rig.js`, around line 386). Only colours, hair, headwear,
  trail and torso trim differ.
- Every move list follows one template: a one-strike light, a Lift-Tuck-Spun-Spun heavy, a Rise-U launcher
  (`fighters/roster.js`). Specials are the only real difference.
- Damage, meter and chain numbers come from `fighters/logic.js`, never from the roster, and
  `fighters/test/fairness.test.js` checks every fighter does the same damage for the same log.

## Goals
1. **Their own body.** Each fighter gets a build: shoulder, hip and head size, limb thickness, belly or chest
   shape, and leg and arm lengths. Planned builds:
   - Kes Vane: lean and wiry, long arms.
   - Tansy Track: tall, long legs, narrow.
   - Pip Dial: small, big head, short limbs.
   - Bea Ripple: athletic, long reach.
   - Vee Vale: compact and square.
   - Rhonda Rivet: wide and heavy, big shoulders and forearms, short legs.
   - Bram Bellow: huge chest and shoulders, thick neck, mane.
   - Moss Mere: low, round and wide, short legs, the shell on the back.
2. **Their own stance and idle.** Bouncing, low crouch, wide planted, boxer upright, and so on. Each fighter's
   st1/st2 differ visibly from the others.
3. **Their own fighting style**, with a style tag shown on the fighter pick screens:
   | Fighter | Style tag | How they fight |
   | --- | --- | --- |
   | Kes Vane | Acrobat | flips, cartwheel kicks, wind spins |
   | Tansy Track | Kicker | long-legged kicks, never punches |
   | Pip Dial | Zoner | sound-wave shots from a distance, then a quick dart in |
   | Bea Ripple | Zoner | water splashes and sweeping long kicks |
   | Vee Vale | Counter | catches and turns the opponent's attack back |
   | Rhonda Rivet | Grappler | grabs, lifts and slams; big hammer punches |
   | Bram Bellow | Powerhouse | huge two-handed blows and a roar that pushes back |
   | Moss Mere | Wall | shell guard, then low sweeps and rolling shell hits |
4. **Their own moves.** Light, medium, heavy, launcher, chain, blocked, stumble, victory and taunt are drawn new for
   each fighter's style. No two fighters share a move list. A ranged fighter's attacks can be a shot that flies to
   the opponent; a grappler's can be a grab and throw.
5. **A bigger special**: a longer signature sequence with its own effects, still inside the special time budget,
   still leaving the ground (the slow-motion moment).

## Non-goals
- Bosses (Bob and the six Path to Glory bosses) keep their current moves in this change. They get the same
  treatment in a follow-up.
- No new fighters, no gameplay changes, no change to question packs.

## Anti-goals (a failure even if it works)
- Any fighter doing more or less damage, healing, blocking more, or winning more often.
- A fighter that reads as a copy of a character from an existing game.
- Losing the spectacle the teacher asked for earlier: there is still plenty of jumping, spinning and slow-motion.
- Worse on school Chromebooks and phones, or unreadable when projected.

## Constraints
- Fairness stays as now: damage from `logic.js` only. Every move keeps its tier's time budget
  (`SK.BUDGET`), and fighters in one weight class keep equal move times and reach (`reach`), so a fight's timeline
  is the same whoever is picked.
- Hits still land: the "hits land" test (contact point vs reach against the lightest and heaviest body) passes for
  every fighter.
- Chains keep four contacts (the 4 HIT CHAIN callout); specials knock down once.
- No em dashes in student-facing text; British spelling.
- Reduced motion keeps working (the rig already handles it).

## Approaches
1. **Data plus a few engine features (chosen).** Add a `build` to each fighter and a `style` tag; teach the rig to
   draw builds, a flying shot, and a grab (the defender moves with the attacker's hand). Then rewrite each fighter's
   poses and moves in `roster.js`. Keeps the one rig, the tests and fairness checks; work splits cleanly by fighter.
2. Hand-drawn sprite sheets per fighter. Most distinct, but a big art job, heavy downloads on Chromebooks, and it
   throws away the slow-motion and pose system. Rejected.
3. Only change specials and colours. Cheap, but it is what we have now and does not answer the request. Rejected.

## Decided
- Equal strength (the teacher's call).
- Style tags shown on the practice, Path to Glory and live pick screens, under the title.

## Left to the builder
- Exact poses, timings within budgets, and effect visuals per fighter.
- Exact build numbers, within the rule that weight classes keep their reach and move times.
- How the existing sameness tests change: "heavy hits spin for most fighters", "launchers jump in an arc" and
  "flips turn high in the air" may be relaxed per style (for example a grappler's launcher can be a lift and toss),
  but each fighter must still have at least two moves that leave the ground besides the special, and at least four
  fighters must spin in a heavy or chain. The boss checks compare against weight-class reach and move times rather
  than identical lengths.
