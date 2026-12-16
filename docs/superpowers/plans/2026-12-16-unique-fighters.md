# Unique fighters Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the 8 playable Integer Fighters their own body, stance, fighting style and moves, with equal strength.

**Architecture:** Fighters are plain data in `fighters/roster.js` (lengths `len`, widths `w`, colours, `features`, poses `po`, move key lists `moves`, `reach`). `fighters/skeleton.js` does forward kinematics and holds time budgets; `fighters/rig.js` draws and plays moves. Task 1 adds three engine features (a `build` per fighter, flying shots, grabs) and a `style` tag; Tasks 2 to 4 rewrite fighters' data in batches.

**Tech Stack:** Plain browser JavaScript (ES5 style, IIFE modules that also `module.exports` for Node), canvas pixel rendering, `node --test`, Playwright for screenshots.

**Spec:** `docs/superpowers/specs/2026-12-16-unique-fighters-design.md`

## Global Constraints

- Equal strength: damage comes only from `fighters/logic.js`; never add damage, heal, block or meter values to the roster.
- Every fighter keeps these move tier totals (ms, sum of key `t`): light 400, medium 500, heavy 600, launcher 700, blocked 500, chain 1100, special 1300, stumble 1200, hit 370, knockdown 1020, block 820, taunt 690, victory 600.
- Weight classes keep their `reach` values: light class (kes, tansy) 43, medium (pip, bea, vee) 44, heavy (rho, bram, moss) 48 for light/medium/heavy/launcher/blocked/chain; stumble 55. A fighter's `special` reach may change.
- Chains keep exactly four contact keys (`hit`); specials knock down exactly once.
- Bosses (bob, dusty, juno, cass, otto, tex, nova) are not changed in this plan.
- Original characters and moves only; nothing copied from an existing game.
- Student-facing text: British spelling, no em dashes.
- Must stay smooth on school Chromebooks and phones and readable projected; reduced motion keeps working.
- Don't commit screenshots or test output; scratch files go in the session scratchpad.
- Commits end with the session's attribution lines; no model names.
- Full suite: `node --test fighters/test/*.test.js showdown/test/*.test.js` must pass after every task.
- Visual check tool: serve the repo root with `python3 -m http.server <port>` and open `docs/integer-fighters/preview.html?a=<key>&b=<key>&speed=0.25&zoom=3`.

## Review Focus

1. Projected board and 390 px phone: a big build (Bram, Rhonda, Moss) must not overflow the stage or overlap the health bars; checked by screenshots in Tasks 2 to 4 and by the existing `teamLayout` test.
2. Mirror match (same fighter both sides) with a grab or shot: the defender's grab position and the shot direction must follow `face`; checked by a preview screenshot with `mirror=1` in Task 1.
3. Tag team stage (four fighters): builds and shots must draw for the partner too; screenshot of the preview's Tag team stage in Task 1.
4. Reduced motion: shots and grabs still show the hit (no stuck defender); Task 1 test that a grab always releases by the move's last key.
5. Late answers (the director replays or skips events): a grab that is cut short must release the defender; same Task 1 test plus the existing director tests.

---

### Task 1: Engine: builds, shots, grabs, style tags, and the rules tests

**Files:**
- Modify: `fighters/rig.js` (body drawing near line 386; move playing near `keysOf`/`react`, lines 745-830; FX table near line 670)
- Modify: `fighters/roster.js` (add `style` and `build` to the 8 playable fighters only)
- Modify: `fighters/play.js` (pick buttons, lines 48-49: show `style` under the title)
- Modify: `fighters/fighters.css` (style tag look), `fighters.html` (bump `?v=` of changed files)
- Test: `fighters/test/roster.test.js`, new `fighters/test/unique.test.js`

**Interfaces:**
- Produces, on each playable fighter in `roster.js`:
  - `style`: one of `'Acrobat' | 'Kicker' | 'Zoner' | 'Counter' | 'Grappler' | 'Powerhouse' | 'Wall'`, per the spec table.
  - `build`: `{ shoulders: number (default 1.3), hips: number (default 0.9), belly: number 0..1 (default 0), chest: number 0..1 (default 0), neck: number (default 1) }`. Missing `build` (bosses) means the defaults, so bosses draw exactly as now.
- Produces, on move keys: `shot: 'wave' | 'splash' | 'stone' | 'gust'` (rig spawns a projectile from the attacker's front hand, or front foot for `gust`, that reaches the defender exactly when the key ends; the defender reacts then, as for a contact key; the key must also carry `hit`), `grab: true` (from this key's end the defender is held at the attacker's front hand, playing `hit`, until a later key in the same move has `throw: <dx>` or `knock`, or the move ends; then released and pushed `throw` px), `throw: number`.
- Defaults matter: a fighter or key without these fields plays exactly as today.

- [ ] **Step 1: Write the failing tests in `fighters/test/unique.test.js`:**
  - `every playable fighter has a style tag from the list` (the 8 non-boss, non-cpu fighters; bob excluded).
  - `builds differ`: every pair of playable fighters differs by at least 0.15 in at least two `build` fields or `len` values (compare `shoulders, hips, belly, chest, neck` and `len.th, len.sh, len.tor, len.ua, len.head`).
  - `move times stay equal`: every fighter's tier totals equal the Global Constraints numbers.
  - `shots and grabs are well formed`: a key with `shot` also has `hit`; every move with a `grab` key has a later key with `throw` or `knock`, or the grab is on the move's last contact.
  - `rig releases a grab`: export a pure helper from rig.js, `SFA_RIG.grabSpans(keys) -> [{from:index,to:index}]`, and assert every span's `to` is within the move. (Expose it on the module export used by Node tests, as `look.test.js` does for `limb`.)
- [ ] **Step 2: Run** `node --test fighters/test/unique.test.js`; expected FAIL (no `style`).
- [ ] **Step 3: Relax the sameness tests in `fighters/test/roster.test.js`:**
  - `heavy hits spin for most fighters` -> `at least four fighters spin in a heavy or chain` (rot >= 300).
  - `launchers jump in an arc` -> keep for fighters whose launcher has no `grab` key; for a grab launcher, require the defender to be thrown (a `throw` or `knock` key).
  - Add: `each playable fighter has at least two moves besides the special that leave the ground` (some key with air >= 15).
  - `hits land`: skip reach checks for keys with `shot` (the shot travels); pick the lightest and heaviest bodies by `w.tor` among the whole roster instead of asserting they are tansy and rho.
  - `bosses are built within the roster`: compare against min and max playable `w.tor`.
  - `bosses fight by the same rules`: compare reach and tier totals only, not `len`.
- [ ] **Step 4: Implement in rig.js:** read `build` in the body drawing (`wS = w.tor * b.shoulders`, `wH = w.tor * b.hips`, a belly bulge of `belly * w.tor * 0.35` at the waist, chest depth `chest`, neck width scaled by `neck`); shots in the FX table (a small pixel projectile per kind, coloured with the attacker's `col.acc`, moving along `face`); grabs in move playback (defender position follows the attacker's `hF` each frame while held; released on the end key, on a cut-short move, or on a reset). Add `style` and a first-pass `build` (matching the spec's body list) and the style tag to the 8 playable fighters, and show it on the pick buttons as `<small>title · Style</small>`.
- [ ] **Step 5: Run the full suite; expected PASS.** Take preview screenshots (scratchpad) of: a demo shot and grab added temporarily on one fighter (remove before commit), `mirror=1`, and the Tag team stage; check builds read at zoom 3 and at 1x.
- [ ] **Step 6: Commit** `Integer Fighters: builds, shots, grabs and style tags`.

### Task 2: Kes (Acrobat), Tansy (Kicker), Pip (Zoner)

**Files:** Modify `fighters/roster.js` (these three fighters' `len`, `w`, `build`, `po`, `moves`, `effects`), `docs/integer-fighters/roster.md` (their sections: build, style, move list). Test: `fighters/test/unique.test.js`.

**Interfaces:** Consumes Task 1's `build`, `shot`, `grab`, `throw`, `style`.

- [ ] **Step 1: Add a test** `each fighter's moves are its own`: for every pair of playable fighters and each tier in light, medium, heavy, launcher, chain, special, the two pose sequences (resolved with `SK.pose`, joints `aF, aB, lF, lB` rounded to 10 degrees, plus `air` rounded to 10 and `rot` rounded to 90) are not equal. Run it; expected FAIL on today's templated moves.
- [ ] **Step 2: Redesign the three fighters.**
  - Kes Vane, Acrobat: lean and wiry, long arms; light-bouncing stance on the balls of the feet. Cartwheel kick, flip kicks, a handspring launcher; special a wind spin that lifts and drops the opponent. Lots of rotation.
  - Tansy Track, Kicker: tall, longest legs, narrowest torso; side-on stance, front knee up. Never punches: every attack is a kick (snap, roundhouse, axe kick, scissor jump kick). Special a run of kicks climbing upward.
  - Pip Dial, Zoner: small, big head, short limbs; crouched listening stance. Light and medium are `shot: 'wave'` sound waves from the headphones' hand; heavy a dart-in double shove; special a big echo burst then a dive.
  - For all three, also redraw blocked, stumble, taunt and victory in their style, and give each its own st1/st2 stance.
- [ ] **Step 3: Run the full suite; expected PASS.** Screenshot each fighter's stance, every tier at speed 0.25, and a fight against Rhonda, at zoom 3 and at 390 px phone width; fix anything that clips through the floor or overlaps the bars.
- [ ] **Step 4: Commit** `Integer Fighters: Kes, Tansy and Pip fight their own way`.

### Task 3: Bea (Zoner), Vee (Counter), Rhonda (Grappler)

Same files and steps as Task 2, for:
- Bea Ripple, Zoner: athletic, long reach; flowing low stance. `shot: 'splash'` water splashes, long sweeping kicks; special a wave she rides over the opponent.
- Vee Vale, Counter: compact and square; guard up, still. Her blocked move parries and strikes back; medium and heavy catch-and-turn (a short `grab` then `throw` behind her); special pairs two mirror images that hit together.
- Rhonda Rivet, Grappler: wide and heavy, big shoulders and forearms, short legs; planted wide stance. Grabs, lifts and slams (`grab` + `throw` or `knock`), hammer fists; launcher a lift and toss; special a jump and ground slam with a shock ring.
Commit `Integer Fighters: Bea, Vee and Rhonda fight their own way`.

### Task 4: Bram (Powerhouse), Moss (Wall), and the pick-screen check

Same files and steps as Task 2, for:
- Bram Bellow, Powerhouse: huge chest and shoulders, thick neck, mane; upright, chest out. Two-handed overhead blows, a shoulder charge; a roar (`shot: 'gust'` shown as a sound ring) that pushes back; special a leaping double-paw smash.
- Moss Mere, Wall: low, round and wide, short legs, shell on the back; tucked guard stance. Shell guard, low sweeps, a rolling shell hit (rotation in the air), a shell bounce launcher; special a shell spin across the floor and a pop-up hit.
Then screenshot the practice pick screen (390 px and 1366 px) and check the style tags read well. Commit `Integer Fighters: Bram and Moss fight their own way`.
