# Fighters Animation Upgrade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Better-drawn fighters with faces, slow-motion specials, and more jumps and spins in Integer Fighters, as a display-only change.

**Architecture:**
- `fighters/rig.js` keeps one canvas and procedural drawing. `Fighter.prototype.render` gets shaped, shaded limbs and faces, through small pure helpers that Node can test.
- The stage loop gets a slow-motion phase for specials, chosen by a pure helper from how many moves are queued.
- Jumps and spins are move data in `fighters/roster.js` (`air`/`rot` on keys), plus an idle bounce and a knockout spin in the rig.

**Tech Stack:** plain browser JavaScript (ES5 style, IIFE modules, no build), Canvas 2D, `node --test`, Playwright (pre-installed Chromium) for visual checks.

**Spec:** `docs/superpowers/specs/2026-12-14-fighters-animation-design.md`

## Global Constraints

- Display only: no change to `fighters/logic.js`, `match.js`, the packs, `play.js`/`host.js` game flow, the network, results or `SK.BUDGET` move times measured in game time.
- Same nine fighters, names, colours, specials, pose format and move keys.
- No blood, no weapons, nothing frightening; hit effects stay sparks and stars. No copying of any existing game's characters or art.
- Chromebooks, phones and a projected board. Frame cost close to today's: one canvas, no images.
- `prefers-reduced-motion`: no zoom, shorter slow motion.
- The screen never falls more than about one move behind; lag only delays when a move appears.
- All existing tests stay green: `node --test fighters/test/*.test.js showdown/test/*.test.js`.
- Commits end with the session's attribution lines; no model names; no screenshots or scratch files in the repo (scratch: `/tmp/claude-0/s/498586892945/scratchpad/`).
- No em dashes in any text a student sees; British spelling.

## Review Focus

1. **Answers in quick succession during a special:** slow motion must shorten or skip so the screen doesn't fall behind (Task 3 test `slowmo shortens when moves are queued`).
2. **A spinning key that is also a hit key:** rotation moves the contact point; the existing `hits land` test must still pass for every fighter against the lightest and heaviest (Task 2).
3. **Mirror match colours:** shading must use the mirrored palette (`col.topD` is recomputed for the mirror) and not the roster's original (Task 1 check in the preview page with `mirror`).
4. **A knockout during slow motion:** the KO's own slow motion and the special's must not stack into a frozen screen; the KO wins (Task 3 test `ko replaces special slow motion`).
5. **Phones:** the fight canvas is small; faces must still read at 390 px wide (Task 4 screenshot).

---

### Task 1: Shaped, shaded fighters with faces

**Files:**
- Modify: `fighters/rig.js` (`Fighter.prototype.render` and helpers above it)
- Create: `docs/integer-fighters/preview.html` (a dev page, not linked from the site; shows every fighter, each move, a speed slider down to 0.1×, a mirror switch, and the stage zoomed ×3)
- Test: `fighters/test/look.test.js`

**Interfaces:**
- Produces: `RIG.limb(a, b, w0, w1)` → array of 4 `{x, y}` points: a quad from `a` (width `w0`) to `b` (width `w1`), perpendicular to `a→b`.
- Produces: `RIG.mood(f)` → `'ko' | 'win' | 'hurt' | 'fight'` from a fighter-like object `{down, win, hurtT}`: `down` → `'ko'`, `win` → `'win'`, `hurtT > 0` → `'hurt'`, else `'fight'`. The rig sets `f.hurtT = 400` (ms) when a fighter is hit and counts it down in `update`.
- rig.js must still load in Node (`require('../rig.js')` works as `director.test.js` does).

- [ ] **Step 1: Write the failing tests** in `fighters/test/look.test.js`:
  - `limb makes a tapered quad`: `RIG.limb({x:0,y:0},{x:0,y:10},6,4)` gives 4 points with x of ±3 at y 0 and ±2 at y 10.
  - `mood follows the fight`: `{down:true}` → `'ko'`; `{win:[1]}` → `'win'`; `{hurtT:100}` → `'hurt'`; `{}` → `'fight'`.
- [ ] **Step 2:** Run `node --test fighters/test/look.test.js`. Expected: FAIL (`RIG.limb` is not a function).
- [ ] **Step 3: Implement.** Limbs become filled tapered quads with round joints (upper arm `w.ua`→`w.fa`, thigh `w.th`→`w.sh`), with the outline pass kept. The torso is a tapered shape, wider at the shoulders (about 1.3 × `w.tor`) than the hips. Fists are about 1.3 × today's glove and feet longer.
  - **Shading:** one darker strip along the back edge of each part, using the existing `D` colours or `darken(c, 0.72)`.
  - **Faces** from `RIG.mood`:
    - fight: a determined eye and brow, mouth a short line;
    - hurt: eye squeezed shut, mouth open;
    - win: eye with a grin;
    - ko: a spiral or "x" eye.
  - Features (hair, headwear, trail, torso styles) are moved onto the new shapes.
  - Keep the hard pixel edge pass.
- [ ] **Step 4:** Run the full suite. Expected: all pass.
- [ ] **Step 5: Visual check.** Serve the repo (`python3 -m http.server <free port>`). Open the preview page in Playwright. Screenshot all nine fighters in stance, hit, win and ko, and each fighter's special at 0.25×, plus one mirror match, to the scratchpad at deviceScaleFactor 2. Read them: solid bodies, readable faces, no broken features. Measure the average `requestAnimationFrame` gap over 5 s on the stage at 1366×768 with CPU throttling ×4 (CDP `Emulation.setCPUThrottlingRate`), before and after. After must be ≤ 1.3 × before.
- [ ] **Step 6: Commit** `fighters/rig.js`, `fighters/test/look.test.js` and `docs/integer-fighters/preview.html`: "Fighters: shaped, shaded bodies with faces".

### Task 2: More jumps and spins in the moves

**Files:**
- Modify: `fighters/roster.js` (poses and `moves` of all nine fighters), `docs/integer-fighters/roster.md` (one line per changed move)
- Test: `fighters/test/roster.test.js`

**Interfaces:**
- Consumes: the pose format `{lean, head, aF, aB, lF, lB, air, rot, sx}` and move keys `{p, t, e, dx, hit, push, knock, fx}` (unchanged).

- [ ] **Step 1: Add failing tests** to `roster.test.js`:
  - `launchers leave the ground`: every fighter's `launcher` has a key whose pose has `air >= 20`.
  - `heavy hits spin for most fighters`: at least 6 of 9 fighters' `heavy` moves have a key with `|rot| >= 300`.
  - `chains finish in the air`: the last `hit` key of every `chain` has `air >= 10`, or the key before it has `|rot| >= 300` and `air >= 10`.
  - `specials leave the ground`: every `special` has a key with `air >= 15`.
- [ ] **Step 2:** Run `node --test fighters/test/roster.test.js`. Expected: the new tests FAIL.
- [ ] **Step 3: Edit the move data** fighter by fighter, adding or adjusting poses with `air` and `rot`. A full spin is `rot: 360` on the key after a `rot: 0` key; `wrapRot` resets it at the end of the move, so spins don't accumulate. Keep each fighter's character, for example a heavy fighter's spin is slower and lower. Keep every tier inside `SK.BUDGET` and every contact passing `hits land`. Prefer spinning before the hit key, so the contact pose stays upright.
- [ ] **Step 4:** Run the full suite. Expected: all pass, including `moves fit their time budgets` and `hits land`.
- [ ] **Step 5:** Spot-check in Playwright with `docs/integer-fighters/preview.html` once Task 1 is in (or the prototype page). Screenshot one fighter's launcher, heavy and chain mid-air to the scratchpad.
- [ ] **Step 6: Commit** "Fighters: launchers jump, heavy hits spin, chains finish in the air".

### Task 3: Slow-motion specials, idle bounce, knockout spin

**Files:**
- Modify: `fighters/rig.js` (stage loop, `attack`, `knockOut` path, `Fighter.prototype.update` idle, `drawScene` camera)
- Test: `fighters/test/slowmo.test.js`

**Interfaces:**
- Produces: `RIG.slowmo(queued, reduce)` → `{factor, ms, zoom}`:
  - `queued === 0`: `{factor: 0.33, ms: 1200, zoom: 1.35}`;
  - `queued === 1`: `{factor: 0.6, ms: 500, zoom: 1.15}`;
  - `queued >= 2`: `{factor: 1, ms: 0, zoom: 1}`.
  - `reduce` true: `zoom: 1` and `ms` halved.
- Consumes: `RIG.mood` and `f.hurtT` from Task 1. A knockout uses the existing `slowT = 1100` at factor 0.3.

- [ ] **Step 1: Write failing tests** in `fighters/test/slowmo.test.js`:
  - `slowmo full when nothing waits`: checks the `queued === 0` value.
  - `slowmo shortens when moves are queued`: checks 1 and 3.
  - `reduced motion has no zoom`: `RIG.slowmo(0, true)` → `{factor: 0.33, ms: 600, zoom: 1}`.
  - `ko replaces special slow motion`: a pure `RIG.slowState(cur, ev)` that takes the current `{kind, factor, left}` and an event `'special' | 'ko' | 'snap'`. After `'ko'` it is `{kind: 'ko', factor: 0.3, left: 1100}`, whatever came before. `'special'` never replaces a running `'ko'`. `'snap'` ends a special at once.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - **Special timeline:** after the special's freeze (`SK.SPECIAL_FREEZE`), apply `RIG.slowmo(queue.length, reduce)`. The game clock runs at `factor` for `ms`. The camera eases to `zoom`, centred between the attacker and the midpoint. On the special's last `hit` key, send `'snap'`: back to factor 1 with `flash = 1` and `shake = 8`. The camera eases back to 1 over about 300 ms.
  - **Idle bounce:** while idle and not holding guard, add a small hop of 0 to 3 `air` on every second idle cycle.
  - **Knockout spin:** the loser's knock-down flight rotates a full turn (`kdFly` reached with `rot` −400 → lie at −88 after wrap) before landing.
  - **Director:** keep its decisions unchanged (`director.test.js` stays green).
  - **Hit effects (teacher's request, 14 December: "when there is a hit, add a bit of a visual effect"):** every landed hit in `hitFx` adds:
    - an impact burst at the contact point: a white-and-yellow pixel starburst that pops large and shrinks over about 150 ms, bigger and pink-gold for big hits;
    - the defender's sprite flashing white for about 2 frames;
    - 3 to 5 short speed lines in the direction of the push.

    Big hits (knock, special, launcher) also add a shockwave ring and a short colour pulse on the whole screen. Blocked hits keep a smaller blue spark. Nothing red or liquid. The effects respect `prefers-reduced-motion`: there is no screen pulse, and the burst still shows. Pure helper: `RIG.hitLook(o)` takes `{big, guard}` and returns `{burst: 'small'|'big'|'block', flashMs, lines, ring, pulse}`, tested in `slowmo.test.js` (`hit looks scale with the hit`).
- [ ] **Step 4:** Run the full suite. Expected: all pass.
- [ ] **Step 5: Playwright check.**
  - Feed a stage a sim with a special and nothing after it. Capture frames during it: zoom visible, slow motion, then a snap.
  - Feed one with 3 quick answers after a special: no zoom, and the last move is shown within 2.5 s of its `at`.
  - Run one with `reducedMotion: 'reduce'`: no zoom.
  - Screenshots go to the scratchpad. There must be no page errors.
- [ ] **Step 6: Commit** "Fighters: slow-motion specials, idle bounce, knockout spin".

### Task 4: Check the whole game and ship

**Files:**
- Modify: `fighters.html` (bump `?v=` of `fighters/rig.js` and `fighters/roster.js` to `20261214d`)

- [ ] **Step 1:** Run the full suite. Expected: all pass.
- [ ] **Step 2:** Run the end-to-end `?local` game script: `node /tmp/claude-0/s/498586892945/scratchpad/t10/run.js /home/user/sandy-flats-arcade <port>`, with a server on that port. Expected: `fails 0 errors 0`. A "wrong answer shown on the board" line for a graph question with repeated wording is a known false positive in the script; check any such line against the board's right answers before dismissing it.
- [ ] **Step 3:** Take screenshots for the teacher in the scratchpad:
  - practice at 390×844 and 1366×768, mid-fight and during a special;
  - the board's featured fight at 1366×768.
- [ ] **Step 4: Commit** the version bump: "Fighters: load the new animation on every device".
