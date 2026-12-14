# Integer Fighters: better fighters, slow-motion specials, more jumps and spins

**Status:** approved by the teacher, 14 December 2026.

## Intent

The fights are watched by the whole class on the board, above all in the streamed final. They should look exciting: fighters with weight and expression, specials that feel like a big moment, and more movement in the air. The maths, the rules and the result of a fight do not change; this is display only.

## Goals

1. **Better fighters.** The same nine fighters, names and colours, drawn with more weight:
   - shaped limbs (tapered upper and lower arms and legs) instead of even round-ended lines, wider shoulders, bigger fists and feet;
   - one shaded side on every part (light from the front-top), so bodies read as solid;
   - faces: eyes and a mouth that change with the moment (focused when fighting, wince when hit, grin on a win, dazed on a knockout);
   - each fighter's features (hair, headwear, trail, torso) drawn to fit the new body.
2. **Slow-motion specials.** The screen darkens and zooms towards the attacker, the special plays at about a third of normal speed, then snaps back to full speed for the final hit with a big flash and shake. The splash card stays.
3. **More jumps and spins.**
   - Launchers leave the ground.
   - Heavy hits are a spinning kick for most fighters.
   - The last hit of a chain is an air spin.
   - Fighters bob or bounce a little between moves.
   - A knockout spins the loser through the air before they land.

## Non-goals

- No change to rules, damage, timings of answers, questions, the network or results.
- No new fighters and no new specials (same names and themes).

## Anti-goals

- **Lag:** the fight on screen must not fall far behind the real fight. Slow motion is skipped or shortened when moves are queued behind it, so the screen never falls more than about one move behind. Lag only ever delays when a move appears, never what happens. The director's reset rules stay as they are.
- **Device load:** frame rate must not drop on a school Chromebook. Keep drawing cost close to today's (one canvas, no images).
- **Mood:** no blood, no weapons and nothing frightening. Hit effects stay sparks and stars.
- **Copying:** no copying of any existing game's characters or art.

## Constraints

- Chromebooks, phones and a projected board.
- Same pose format, skeleton, roster data and move keys. Existing tests stay green, and the move budgets (`BUDGET` in `fighters/skeleton.js`) still hold. The special's budget may grow to cover the slow motion, but only on screen; the simulation timings are unchanged.
- Respect `prefers-reduced-motion`: no zoom, shorter slow motion.

## Approaches considered

1. **Upgrade the procedural drawing (chosen).** Keep the skeleton and the rig; replace how body parts, faces and features are drawn; add slow-motion and air keys to moves. Everything stays one canvas and data-driven, so all nine fighters improve together.
2. **Hand-drawn sprite sheets.** Richer, but nine fighters × every pose is a large art job, and it breaks the existing move data.
3. **Only add effects** (slow motion and spins) without redrawing. Cheap, but the teacher asked for better characters.

## Builder's calls

- The exact shapes and shading, as long as every fighter is checked in a preview page (each move, at slow speed) before it goes in.
- How to time the slow motion within the special's on-screen budget, and how much to zoom.
