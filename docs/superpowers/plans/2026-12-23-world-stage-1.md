# Sandy Flats world, stage 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `world.html`: a student walks into a 3D island as their own avatar, does Sky Bridges and Function Fair, shops with real coins and levels up.

**Architecture:** Rules and saving are plain code with no page or graphics (`world/rules.js`, `world/save.js`). Sculpting is plain maths that runs in a worker (`world/sculpt.js`), and its results are kept in IndexedDB. Everything drawn uses the Three.js copy already in `dustball/vendor/`. Each activity is one file with the same small interface.

**Tech Stack:** ES5-style IIFEs like the arcade, except the sculptor and scene files, which may use modern syntax as Dustball does; Three.js r149; `node --test`; Playwright with software WebGL.

**Spec:** `docs/superpowers/specs/2026-12-23-world-design.md`. Reference code: `docs/superpowers/specs/2026-12-23-world/`.

## Global Constraints

- Nothing links to `world.html` until the teacher has tried it and says so. No merge without their OK.
- Rewards only through existing rules: `g60` with `done: { 'sky-1'..'sky-12', 'fair-1'..'fair-12' }`, and `SFA_AVATAR.note('prac'|'retry'|'fix')`. No XP or coins for walking or stars.
- No item, price, coin or saved look changes. Buying in the world and in the 2D Wardrobe uses one shared function.
- No change to `backend/Code.gs`.
- Tiers and budgets as in the spec's Speed table. Every asset is made by code: no model, texture or sound files.
- Original places, characters and names. No blood, weapons, paid chance, countdowns or lost streaks. No chat, and no real names shown to others.
- Every maths prompt, control and result is a real page element, usable by keyboard.
- Reduced motion as in the spec. British spelling, no em dashes in student-facing text.
- No screenshots in the repo. After every task all suites pass: `node --test $(git ls-files | grep '\.test\.js$')`.

## Review Focus

1. The page closes, or the laptop sleeps, right after a right answer: the level is still saved. (Task 1)
2. A signed-out student, or a shared laptop where the student changes: nobody gets another's look, coins or levels. (Task 1, 6)
3. The graphics context is lost, or WebGL is missing: a clear page, not a blank one. (Task 3)
4. A look code with an item the 3D side has never seen (added to the shop later): it is puffed, not missing. (Task 2)
5. Rapid clicking on Build it, Test, or Buy: one answer, one payment. (Task 4, 5, 6)

## Files

| File | Responsibility |
| --- | --- |
| `world.html`, `world/world.css` | the page and its panels |
| `world/rules.js` | levels, seeded problems, checking, feedback, hints: no page, no graphics |
| `world/save.js` | `g60`, effort notes, level watching |
| `world/sculpt.js`, `world/sculpt-worker.js` | distance-field modelling, off the main thread |
| `world/puff.js` | a 2D drawing inflated into a rounded mesh |
| `world/cast.js` | avatar and companions from a look code, and their movement |
| `world/land.js` | ground, sea, sky, plants, plaza, landmarks |
| `world/scene.js` | renderer, tiers, camera, controls, explorers, stars |
| `world/sky.js`, `world/fair.js` | the two activities |
| `world/shop.js`, `world/party.js` | the 3D shop; level-up and sparkles |
| `tests/world/*.test.js`, `tools/world/check.js`, `tools/world/sheet.html` | tests, browser checks, sheets for judging by eye |

---

### Task 1: The maths and the saving

**Files:** Create `world/rules.js`, `world/save.js`, `tests/world/rules.test.js`, `tests/world/save.test.js`. Modify `sfa-avatar.js` (`localGames` also counts `g60`).

**Interfaces:**
- `WORLD_RULES.LEVELS = { sky: [12], fair: [12] }`, each `{ id, title, goal }`.
- `WORLD_RULES.make(id, seed) -> P`: sky `{ kind: 'line', b, X, Y, give: { b }, grid, via, words }`; fair `{ kind: 'rule', m, b, shown, rolls, hidden, twin }`.
- `WORLD_RULES.check(P, answer) -> { ok, why, say }`; `answer` is `{ m, b }`, or `{ pick, reason }` for the twin machines. `why` is `'start' | 'low' | 'high' | 'times' | 'plus' | 'pick' | 'reason' | ''`.
- `WORLD_RULES.hint(P, misses) -> { text, worked }` from the second miss.
- `WORLD_SAVE.read()`, `.finish(id) -> { first, lv, up }`, `.attempt({ ok, again })`.

- [ ] **Step 1: Failing tests.** For every level and 300 seeds: the answer is reachable with the level's controls; islands stay within x 1 to 10 and y -1 to 8; no two shown inputs match; three rolls are enough to settle the rule; exactly one twin machine is not a function; `check` accepts the true answer and names the right miss for a wrong start, slope, times and plus; every `say` contains the student's own number and the target. Level tables match the spec. Finishing twice pays once; a wrong try then a right one notes one retry and one fix; signed out saves nothing to `g99`; `earned()` counts `g60` levels; no other game, lesson or check in the repo uses `g60`.
- [ ] **Step 2: Implement; run; commit** `World: the maths and the saving`.

### Task 2: Your avatar and companion in 3D

**Files:** Create `world/sculpt.js`, `world/sculpt-worker.js`, `world/puff.js`, `world/cast.js`, `tools/world/sheet.html`, `tests/world/cast.test.js`.

**Interfaces:**
- `WORLD_CAST.avatar(look, { tier }) -> Promise<{ group, pose(t, S), dress(look), dispose() }>`; `S` is `{ go, joy, wave, up }`.
- `WORLD_CAST.companion(petIndex, mood, { tier }) -> Promise<{ group, fly, hover, free, pose(t, S), sweep }>`.
- `WORLD_PUFF.from(svgText, { depth }) -> geometry and texture`.

- [ ] **Step 1: Failing tests.** Every item of every visible part in the catalogue resolves to sculpted, puffed or painted, never nothing; an item number past the end of a list resolves to puffed; the 24 hats include every head covering; triangle counts are within each tier's share (avatar 12,000 / 7,000 / 3,500; companion 14,000 / 8,000 / 4,000); weights sum to 1; no NaN.
- [ ] **Step 2: Sculpt.** Port the sample's sculptor to a worker with an IndexedDB cache keyed by recipe and version. Faces come from `SFA_AVATAR.svg` parts drawn to a texture. Sculpt Falcon, Butterfly, Monkey, Lizard, Kitten, Wolf pup, Octopus and Ghost buddy to the fox's standard.
- [ ] **Step 3: Judge by eye.** `sheet.html?k=k|h|a|o|r|p&mood=0..2`, every item in every mood, beside its 2D picture. Fix anything unrecognisable, floating or buried.
- [ ] **Step 4: Commit** `World: avatars and companions in 3D`.

### Task 3: The island

**Files:** Create `world.html`, `world/world.css`, `world/land.js`, `world/scene.js`, `tools/world/check.js`.

**Interfaces:** `WORLD.scene -> { add, remove, onFrame(f), camera(mode, target), tier(), place(name), say(html, ms), busy }`. Activities register with `WORLD.gate(name, { enter, leave, frame })`.

- [ ] **Step 1: Failing browser checks** (`check.js walk`): the island shows within 5 s; arrow keys, a tap and the places list each reach the shop and both gates; you can't walk into the sea, the fountain or a wall; a star is found once and stays found; closed gates say what is coming; each tier stays within its triangle budget; a lost context and no WebGL both show the friendly page with working links; reduced motion holds the camera and water still; no page errors at 1366 and 390 px.
- [ ] **Step 2: Build** from the sample. Six explorers with made-up looks. `world.html?speed` walks a fixed route and reports frames a second, tier and device, large enough to read across a room.
- [ ] **Step 3: Commit** `World: the island`. Put a private preview up for the teacher's laptop test. **If the laptop is under 30 frames a second at Low, stop and simplify scenery before Task 4.**

### Task 4: Sky Bridges

**Files:** Create `world/sky.js`. Modify `tools/world/check.js`.

- [ ] **Step 1: Failing checks** (`check.js sky`): all 12 levels can be played with the keyboard alone; a wrong line falls and the message names what was wrong; the third miss shows a worked example and then a new problem; a right line is walked and saved; ten fast clicks on Build it count once; leaving mid-level loses nothing done.
- [ ] **Step 2: Build; look at every level at 1366 and 390 px; commit** `World: Sky Bridges`.

### Task 5: Function Fair

**Files:** Create `world/fair.js`. Modify `tools/world/check.js`.

- [ ] **Step 1: Failing checks** (`check.js fair`): balls roll in and the right numbers come out; a table keeps every pair as text; the roll limit holds; the test input is one not yet seen; the twin machines need the right pick and the right reason; a right rule turns the wheel and saves.
- [ ] **Step 2: Build; look at every level; commit** `World: Function Fair`.

### Task 6: The 3D shop

**Files:** Create `world/shop.js`. Modify `sfa-avatar.js` (`buy(P, k, i, left) -> { ok, why }`), `sfa-wardrobe.js` (use it), `tests/avatar/`.

- [ ] **Step 1: Failing tests:** `buy` refuses too few coins, too low a level, effort items, winter items out of season and anything already owned, and charges once. In the browser: every category and item is there with the same price and state as the 2D Wardrobe; trying on changes the 3D avatar within a second; a purchase in one shows in the other after a reload; moods, dyes and saved looks work; the list stays quick with 72 items.
- [ ] **Step 2: Build; commit** `World: the 3D shop`.

### Task 7: Levelling up

**Files:** Create `world/party.js`. Modify `world/scene.js`.

- [ ] **Step 1: Failing checks:** the level-up plays once when the arcade level rises, lists what `levelItems` really opened, and never interrupts a question; a finished level shows its coins and XP; all 14 stars open the surprise (a golden trail in the world), never coins; quests and streak show in the plaza; reduced motion shows a still picture.
- [ ] **Step 2: Build; commit** `World: level-ups, stars and quests`.

### Task 8: Finish

- [ ] Sounds, `SETUP.md`, version numbers, every check at 1366 and 390 px, a first-visit and a return-visit timing, and the full suite.
- [ ] A fresh reviewer reads the whole branch against the spec and the Review Focus. Fix what is Critical or Important, each with a test that failed first.
- [ ] Hand the teacher the preview and a one-page try-out list. Links on the front page only after their OK. Commit `World: ready to try`.
