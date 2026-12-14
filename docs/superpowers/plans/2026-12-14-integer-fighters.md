# Integer Fighters Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A live class fighting game where each student's answers to quick maths questions drive their pre-animated pixel fighter, played as a tournament with a final streamed on the board, plus practice against Bob.

**Architecture:** Each device writes only its own answer log to Firebase (or the `?local` backend). A pure `simulate()` in `fighters/logic.js` turns two logs into the fight, so the board and both players always agree. Question packs are plain modules behind one interface. The pixel rig from the approved prototype becomes `fighters/rig.js`, driven by the roster data and fed the simulated events by a display director.

**Tech Stack:** Plain browser JavaScript (no build step, ES5-style IIFEs like `showdown/`), Firebase Realtime Database compat SDK 10.14.1 with anonymous sign-in, Canvas 2D, WebAudio, Node's built-in `node:test` for unit tests, Playwright (pre-installed) for the end-to-end run.

**Spec:** `docs/superpowers/specs/2026-12-14-integer-fighters-design.md` (approved). Read it alongside this plan; the plan does not repeat its reasoning.

## Global Constraints

- Branch: `claude/integer-fighters`. Commit by path (`git add <files>`), never `git add -A`. End every commit message with the session's attribution lines. No model names in commits.
- The repository is public: no real student data, rosters or names in code, tests or fixtures. Test names are invented ("Ana B").
- Student-facing text: British spelling, short plain sentences, **no em dashes** (a test greps for U+2014 in every new file).
- Maths text uses a real minus sign `−` (U+2212) and brackets around any negative that isn't the first number: `−4 − (−9)`.
- No screenshots or test output committed. Scratch harnesses live in the scratchpad, not the repo.
- Must run on school Chromebooks (cap particles at 60 live, one canvas per visible fight) and phones (portrait first), and project at 16:9.
- Code style follows `showdown/`: IIFE with `module.exports` in Node or a `window` global in the browser; `var`, no modules, no bundler.
- Do not change Showdown's behaviour. `node --test showdown/test/*.test.js` must stay at 36 pass, 0 fail.
- Firebase games live at `fights/<PIN>`; Showdown stays at `rooms/<PIN>`.
- Every tunable number from the spec's answer table lives in one exported table, `F.RULES`, in `fighters/logic.js`.
- No PR unless asked; never merge.

## Review Focus

1. **Messy answer logs from Firebase.** Firebase turns arrays into objects, drops `null`s, and a retried write can duplicate an index. Expected: `F.normLog` accepts array or object, drops malformed entries, keeps the first entry per question index, and `simulate` gives the same result. Test in Task 5 (`normLog cleans Firebase shapes`).
2. **Answers at the exact edges.** An answer at exactly 75000 ms, two answers at the same millisecond, a knockout and an opposing hit 1 ms apart. Expected: 75000 counts and 75001 doesn't; same-ms ties resolve the same way on every screen; nothing after a knockout counts. Test in Task 5 (`edges: bell, same ms, after KO`).
3. **A typed answer that isn't a clean whole number.** Empty Enter, a lone `−`, `−0`, `007`, a double minus, 5+ digits. Expected: empty or lone minus does nothing (no stumble); `−0` equals 0; leading zeros are fine; input is capped at 4 digits. Test in Task 8 (`pad parses awkward input`).
4. **A student whose opponent leaves, or who reloads mid-match.** Expected: a reload rejoins the same match at the right question and clock (log length = next index, clock from the stored server start); an absent opponent just stops answering and the timer decides. Test in Task 9 (`resume picks up at the next question`) and the Playwright run in Task 13 (reload one student mid-match).
5. **Spectators and the crowd question racing ahead or behind.** A finalist answers twice quickly, or a spectator answers after the question moved on. Expected: a crowd answer counts only for the crowd index it was shown; the tally never counts one spectator twice for the same index. Test in Task 6 (`crowd tally counts once per spectator per index`).

---

## File map

| File | Responsibility |
|---|---|
| `showdown/net.js` (modify) | add `root`, `prefix` options to `NET.open` |
| `fighters/roster.js` (moved from `docs/integer-fighters/fighters.js`) | fighter data, unchanged content |
| `fighters/skeleton.js` | shared base poses `PO`, `mix`, `ease`, forward kinematics `fk`. Pure, Node-testable |
| `fighters/packs/fmt.js` | number and expression formatting, seeded per-question random |
| `fighters/packs/integers.js` | Integers pack |
| `fighters/packs/functions.js` | Functions pack |
| `fighters/logic.js` | `RULES`, `normLog`, `simulate`, `result`, tournament helpers, Bob's plan, crowd, XP amounts |
| `fighters/match.js` | one player's question loop and answer log, with an injectable clock. Pure |
| `fighters/ui.js` | question card HTML (text, table, SVG graph), number pad parsing and DOM |
| `fighters/rig.js` | pixel renderer, arena, features, effects, HUD, sound, display director |
| `fighters/play.js` | student page and practice |
| `fighters/host.js` | the board |
| `fighters/fighters.css` | styles |
| `fighters.html` | loader page |
| `fighters/test/*.test.js` | Node tests |
| `showdown/database.rules.json`, `SETUP.md`, `index.html`, `warmup.html`, `teacher.html` (modify) | rules, docs, entry points |

---

### Task 1: Net options for a second game

**Files:**
- Modify: `showdown/net.js`
- Test: `showdown/test/net.test.js` (add one test)

**Interfaces:**
- Produces: `NET.open({ backend, config, env, root = 'rooms', prefix = 'sd' })`. Firebase paths become `root + '/' + pin`. The local backend uses channel `prefix`, keys `prefix + '.room.' + pin`, `prefix + '.uid'`, `prefix + '.mine'`. The `MINE` constant becomes per-instance. The room interface gains `serverOffset() → ms` (Firebase: the latest `.info/serverTimeOffset`; local: 0). Everything else is unchanged.

- [ ] **Step 1: Write the failing test** `local backend: prefix keeps games apart` in `showdown/test/net.test.js`:

```js
var shared = Store();
var sd = await NET.open({ backend: 'local', env: env(shared) });
var ff = await NET.open({ backend: 'local', env: env(shared), root: 'fights', prefix: 'ff' });
assert.strictEqual(await ff.createRoom('222222', { host: ff.uid, created: Date.now() }), true);
assert.ok(shared.getItem('ff.room.222222'));
assert.strictEqual(shared.getItem('sd.room.222222'), null);
assert.strictEqual(await sd.get('222222'), null);
assert.strictEqual(await sd.createRoom('222222', { host: sd.uid, created: Date.now() }), true);
assert.strictEqual(ff.serverOffset(), 0);
sd.close(); ff.close();
```

- [ ] **Step 2: Run** `node --test showdown/test/net.test.js`. Expected: the new test FAILS (`ff.room.222222` is null).
- [ ] **Step 3: Implement** the options in `showdown/net.js`: thread `root` into `fire()`'s `ref()`, and `prefix` into `local()` and the `mineList/remember/forget` helpers (pass the key in). Add `serverOffset` to both backends.
- [ ] **Step 4: Run** `node --test showdown/test/*.test.js`. Expected: 37 pass, 0 fail.
- [ ] **Step 5: Commit** `showdown/net.js showdown/test/net.test.js`: "Showdown net: root and prefix options for a second game".

---

### Task 2: Roster and skeleton in the game folder

**Files:**
- Move: `docs/integer-fighters/fighters.js` → `fighters/roster.js` (`git mv`, content unchanged)
- Create: `fighters/skeleton.js`
- Modify: `docs/superpowers/specs/2026-12-14-integer-fighters-design.md` and `docs/integer-fighters/roster.md` only where they name the old path
- Test: `fighters/test/roster.test.js`

**Interfaces:**
- Produces `SFA_FIGHTERS` (browser) / `require('../roster.js')` (Node): an **array** of 9 fighters, each `{ key, cpu, name, title, special, len, w, col, features{hair,headwear,trail,torso}, po, moves{light,medium,heavy,launcher,blocked,chain,special,stumble,hit,knockdown,block,taunt,victory}, reach, effects, lines }`. Bob is `cpu: true`.
- Produces `SFA_SKELETON` / `require('../skeleton.js')`:
  - `SK.PO`: the prototype's shared poses (copy `PO` from `docs/integer-fighters/prototype/pixel-fighter-test.html`).
  - `SK.pose(fighter, name) → pose` (fighter's `po[name]` else `SK.PO[name]`, else `undefined`).
  - `SK.mix(a, b, k) → pose` (field-wise lerp, as in the prototype).
  - `SK.ease(e, k) → number` for `'out' | 'in' | 'io' | 'lin'`.
  - `SK.fk(pose, fighter) → { hip, neck, head, hF, hB, tF, tB, eF, eB, kF, kB, low }`, each `{x, y}` in rig units facing right, with `low` the lowest body y (the prototype's `Fighter.fk`, without drawing).
  - `SK.SC = 1.4`, `SK.GY = 184`.
  - `SK.BUDGET`: `{ light:[300,450], medium:[400,550], heavy:[500,650], launcher:[600,800], chain:[900,1200], special:[0,2200], stumble:[1000,1400], blocked:[400,600] }` (ms, from `character-brief.md`).

- [ ] **Step 1: Write the failing tests** in `fighters/test/roster.test.js`:
  - `roster has 8 players and Bob`: 9 entries, exactly one `cpu: true` with key `bob`, keys unique.
  - `every move key names a pose that exists`: for every fighter, move and key, `SK.pose(f, key.p)` is defined.
  - `moves fit their time budgets`: sum of `t` per move within `SK.BUDGET[tier]`.
  - `hits land`: port the scratchpad check `/tmp/claude-0/s/498586892945/scratchpad/checks/check2.js` (if gone, rebuild it from this description): for each attacking move, start the attacker at `reach[tier] * SK.SC` from the opponent, walk the keys accumulating `dx * SK.SC`, and at each key with `hit` take `SK.fk` of that key's pose; the named contact point must be within −14 to +10 rig units of the defender's front edge, against both the lightest (`tansy`) and heaviest (`rho`) defender.
  - `no em dashes in fighter text`: `JSON.stringify(roster)` has no `\u2014`.
- [ ] **Step 2: Run** `node --test fighters/test/roster.test.js`. Expected: FAIL (module not found).
- [ ] **Step 3: `git mv`** the roster, and write `fighters/skeleton.js` from the prototype's `PO`, `mix`, easing and `fk`.
- [ ] **Step 4: Run** the tests. Expected: all PASS (the roster passed these checks in review; a failure means the port is wrong, not the data).
- [ ] **Step 5: Commit** the moved file, `fighters/skeleton.js`, the test and any doc path edits: "Fighters: roster into the game folder, pure skeleton module".

---

### Task 3: Pack interface and the Integers pack

**Files:**
- Create: `fighters/packs/fmt.js`, `fighters/packs/integers.js`
- Test: `fighters/test/integers.test.js`

**Interfaces:**
- Consumes: `L.rng(seed)` from `showdown/logic.js` (Node: `require('../../showdown/logic.js')`; browser: `window.SD_LOGIC`, loaded first).
- Produces `SFA_PACKFMT` / `require('./fmt.js')`:
  - `FMT.num(n, first) → string`: `−` for negatives; brackets when negative and not first. `FMT.num(-4, true) === '−4'`, `FMT.num(-9, false) === '(−9)'`, `FMT.num(3, false) === '3'`.
  - `FMT.qrng(seed, i) → () => number`: the per-question generator, `L.rng(((seed >>> 0) ^ Math.imul(i + 1, 2654435761)) >>> 0)`.
  - `FMT.isBonus(i, every) → boolean`: depends on `i` only, never the seed. False for `i < 2`; true for roughly 1 in `every`, never two in a row (use a fixed hash of `i`).
- Produces the **pack interface** (every pack): `{ id, name, answerType: 'number', levels: [{id, name, blurb}] (3), make(seed, level, i) → Q, quiz(level, i) → { form, bonus, T }, hint(q, given) → string }` where `Q = { form, bonus, T, show: { text, table?, graph? }, answer, check2 }`. **`form`, `bonus` and `T` depend only on `level` and `i`**, so `quiz` needs no seed (this is what lets `simulate` and the crowd share forms).
- Produces `SFA_PACKS.integers` (browser registry `window.SFA_PACKS = window.SFA_PACKS || {}`) / `require('../packs/integers.js')`.
  - `T = 4000` for every question; bonus every 5 (`FMT.isBonus(i, 5)`).
  - Forms: `'add'`, `'sub'`, `'mul'`, `'div'`, and bonus `'missing'`. Level 1: add/sub, operands −12..12. Level 2: add/sub with at least half using a negative second operand (`−4 − (−9)`), and mul/div within 10×10 (division always exact). Level 3: all four, sums to ±50, products and quotients within 12×12. Form choice for non-bonus questions is a function of `(level, i)`.
  - `show.text` like `'−4 − (−9) ='`; missing-number like `'−4 − ? = 5'`.
  - `check2`: evaluate `show.text` independently: replace `−`→`-`, `×`→`*`, `÷`→`/`, strip `=`, `eval` with `Function` (for missing-number, solve by trying the inverse operation on the visible numbers).
  - `hint(q, given)`: `''` unless `given === -q.answer && q.answer !== 0` (a sign slip). Then by form: mul/div with both negative → `'Negative × negative is positive.'`; one negative → `'Negative × positive is negative.'`; sub with a negative second number → `'Subtracting a negative is the same as adding.'`; otherwise `'Check the sign.'`.

- [ ] **Step 1: Write the failing tests** in `fighters/test/integers.test.js`:
  - `fmt brackets and minus`: the three `FMT.num` cases above; `FMT.num(0, false) === '0'`.
  - `same seed same question`: `make(7, 2, 5)` deep-equals itself; `make(8, 2, 5)` differs in `show.text` for at least 90 of 100 seeds compared with seed+1.
  - `quiz matches make`: for 500 seeds × i 0..40 × 3 levels, `make(...).form/bonus/T` equal `quiz(level, i)`.
  - `answers check a second way`: 3 levels × 2000 seeds × i 0..30: `answer === check2`, `Number.isInteger(answer)`, `|answer| <= 144`.
  - `level ranges`: level 1 operands all within −12..12 and only add/sub/missing; level 2 has mul or div; level 3 sums within ±50.
  - `bonus about 1 in 5`: over i 0..999, bonus share between 0.17 and 0.23, never two in a row.
  - `text style`: no `-` (hyphen-minus) or `\u2014` in any `show.text`; every negative after the first number is bracketed (regex `/[^(]−\d/` must not match after the first token).
  - `hint on sign slip`: `make` a level-2 `mul` question with two negatives (search seeds), `hint(q, -q.answer)` contains `'Negative × negative is positive.'`; `hint(q, q.answer + 1) === ''`.
- [ ] **Step 2: Run** `node --test fighters/test/integers.test.js`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** `fmt.js` and `integers.js`.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** both files and the test: "Fighters: pack interface and the Integers pack".

---

### Task 4: The Functions pack

**Files:**
- Create: `fighters/packs/functions.js`
- Test: `fighters/test/functions.test.js`

**Interfaces:**
- Consumes: `FMT` (Task 3), `L.rng`.
- Produces `SFA_PACKS.functions`, same interface as Task 3:
  - Forms rotate by `i % 4`: `'equation'`, `'table'`, `'graph'`, `'word'`. `T`: equation 6000, table 5000, graph 7000, word 10000; bonus adds 3000. Bonus every 4 (`FMT.isBonus(i, 4)`).
  - A rule is `{ m, b }`, integers. Level 1: one-step (`m = 1` with `b ≠ 0`, or `b = 0` with `m` in ±2..±5), inputs −10..10. Level 2: two-step, `m` in ±1..±5 (non-zero), `b` in −9..9 non-zero. Level 3: `m` in ±2..±7 (at least a third negative), `b` in −12..12.
  - Forward questions ask `f(x)` for a given `x`; bonus questions give an output and ask for the input (choose `x` first, so the answer is an integer).
  - `show`:
    - equation: `{ text: 'f(x) = 2x − 3. Find f(−4).' }`; bonus `'f(x) = 2x − 3. Which input gives 7?'`. Write `x` not `1x`, `−x` not `−1x`, drop `+ 0`.
    - table: `{ text, table: { x: [..4 values], y: [..4 values or '?'] } }`. Levels 1–2: the asked `x` is one of the 4 columns (its `y` is `'?'`). Level 3: the asked `x` is beyond the shown columns (extend the pattern); `x` steps by 1.
    - graph: `{ text, graph: { m, b, pts: [[x,y]...] } }` with 3 or 4 integer points all within −10..10 on both axes; levels 1–2 ask an `x` on the plotted line within the grid; level 3 asks one step beyond the last marked point (still within ±10).
    - word: `{ text }` from at least 6 templates (depth below sea level, temperature, money owed, height above or below a marker, a lift, a submarine). One sentence at levels 1–2, two at level 3. Templates hold their own `solve(params)` used for `check2`. No personal names.
  - `check2`: equation: parse the rule back out of `show.text` and evaluate; table: slope from the first two shown columns, extrapolate; graph: slope from the first two points; word: the template's `solve`. Bonus: substitute candidate inputs −30..30 into the independently recovered rule and pick the one that gives the output.
  - Answers: integers, `|answer| <= 100`.
  - `hint(q, given)`: on a sign slip, `'Check the sign of the slope.'` for table and graph, `'Multiply first, then add or subtract.'` for equation and word; else `''`.

- [ ] **Step 1: Write the failing tests** in `fighters/test/functions.test.js`:
  - `forms rotate and quiz matches make` (as in Task 3, plus `form` sequence for i 0..7 is equation, table, graph, word, equation, ...).
  - `T by form`: forward equation 6000, table 5000, graph 7000, word 10000; a bonus equation is 9000.
  - `answers check a second way`: 3 levels × 2000 seeds × i 0..23: `answer === check2`, integer, `|answer| <= 100`.
  - `graph points fit the grid`: every `pts` value within −10..10, at least 3 points, all on `y = m x + b`.
  - `level 3 extends the pattern`: for level 3 tables, the asked `x` is not in `table.x`; for levels 1–2 it is.
  - `equation text is tidy`: no `1x`, no `+ 0`, no `+ −`, no hyphen-minus, no em dash.
  - `word problems use no names`: no word in any word `show.text` matches `/^[A-Z][a-z]+$/` except the first word of a sentence and a fixed allow-list of context words.
  - `bonus about 1 in 4`: share between 0.21 and 0.29.
- [ ] **Step 2: Run** `node --test fighters/test/functions.test.js`. Expected: FAIL.
- [ ] **Step 3: Implement** `functions.js`.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit**: "Fighters: Functions pack (equation, table, graph, word)".

---

### Task 5: The fight rules and `simulate`

**Files:**
- Create: `fighters/logic.js`
- Test: `fighters/test/logic.test.js`

**Interfaces:**
- Consumes: nothing from packs directly; `simulate` takes a `quiz(i) → { T, bonus }` function (a pack's `quiz` bound to the level).
- **Log entry format** (decided here, refines the spec's `[i, ok, ms]`): `[i, ok, at, took]` where `ok` is `1` or `0`, `at` is ms since the match start when the answer was entered, and `took` is ms the question was on screen (feedback time after a wrong answer is not counted).
- Produces `SFA_FIGHT` / `require('../logic.js')` (`F`):
  - `F.RULES = { HP: 100, MATCH_MS: 75000, PIPS: 3, tiers: [[0.6,'launcher',11],[1,'heavy',9],[1.6,'medium',7],[2.5,'light',5]], blocked: 0, chain: 14, chainEvery: 3, special: 20, bonus: 7 }`.
  - `F.normLog(raw) → [[i, ok, at, took]]`: accepts an array or Firebase object, drops entries that aren't 4 finite numbers with `ok` in {0,1} and `i >= 0`, keeps the first entry per `i`, sorts by `at` then `i`.
  - `F.tier(took, T) → 'launcher'|'heavy'|'medium'|'light'|'blocked'` (strict `<`).
  - `F.simulate(logA, logB, quiz, upTo) → { events, hp: {A, B}, meter: {A, B}, streak: {A, B}, took: {A, B}, ko: 'A'|'B'|null, endAt }`. `upTo` (ms, default `MATCH_MS`) limits which answers count, so a screen can simulate "up to now". `events`: `{ at, side, i, move, dmg, hp: {A,B} }` where `move` is a tier, `'chain'`, `'special'`, `'stumble'`, `'bonus'` (right bonus, plays medium) or `'bonusMiss'`.
  - Rules (in this order per answer):
    1. Merge both normalised logs; order by `at`, then side `A` before `B`. Ignore `at > min(upTo, MATCH_MS)`. Stop at the first knockout.
    2. Bonus right: `move 'bonus'`, dmg 7, meter +1 (max 3). Streak unchanged. Bonus wrong: `'bonusMiss'`, nothing changes.
    3. Wrong: `'stumble'`, dmg 0, streak = 0, meter −1 (min 0).
    4. Right and `tier === 'blocked'`: `'blocked'`, dmg 0, streak and meter unchanged.
    5. Otherwise right: streak +1. If meter is full: `'special'`, dmg 20, meter = 0. Else if `streak % 3 === 0`: `'chain'`, dmg 14, meter +1. Else the tier and its damage.
    6. `took` totals add every counted answer's `took`.
  - `F.result(sim, over) → { winner: 'A'|'B'|null, draw: bool, reason: 'ko'|'hp'|'time'|'draw'|null }`. `null` winner and `draw: false` while `!sim.ko && !over`. When over: KO wins; else higher hp; else lower total `took`; else draw.

- [ ] **Step 1: Write the failing tests** in `fighters/test/logic.test.js` (use `q = function () { return { T: 5000, bonus: false }; }` unless stated):
  - `tiers at the boundaries` with T 5000: took 2999 launcher, 3000 heavy, 4999 heavy, 5000 medium, 7999 medium, 8000 light, 12499 light, 12500 blocked.
  - `damage rows`: single right answers of each tier against an empty log give hp B = 89, 91, 93, 95, 100.
  - `chain every third right`: three fast rights → moves `launcher, launcher, chain`, hp B 100 − 11 − 11 − 14 = 64, meter A 1.
  - `meter fills, special fires and empties`: build 9 rights (meter reaches 3 at the 9th), the 10th right is `'special'`, dmg 20, meter 0.
  - `wrong resets streak and loses a pip`: right, right, wrong, right → no chain on the 4th; meter after a chain then a wrong is 0.
  - `blocked keeps streak`: right, right, slow-right (blocked), right → the 4th is a chain.
  - `bonus rows`: with `quiz` marking i=1 bonus: right bonus → `'bonus'`, dmg 7, meter +1, streak unchanged; wrong bonus → `'bonusMiss'`, streak kept (a following pair of rights still makes the 3rd right a chain).
  - `knockout stops the fight`: A lands enough hits to KO at 40000; B's answer at 40001 is ignored; `ko === 'B'`, `endAt === 40000`; `result(...).reason === 'ko'`.
  - `timer and tie-breaks`: higher hp wins at the bell; equal hp → lower `took` wins (`reason 'time'`); equal both → `draw: true`.
  - `edges: bell, same ms, after KO`: an answer at 75000 counts and 75001 doesn't; A and B at the same `at` → A applied first on every call, regardless of input order.
  - `order independent`: 200 random log pairs; shuffling each log, and converting to `{ '0': ..., '1': ... }` objects, gives deep-equal `simulate` output.
  - `normLog cleans Firebase shapes`: object input, `null` holes, a string entry, a 3-length entry, `ok: 2`, and a duplicate `i` (first kept) all handled.
  - `upTo shows the fight so far`: `simulate(a, b, q, 20000).events` is a prefix of the full run's events.
- [ ] **Step 2: Run** `node --test fighters/test/logic.test.js`. Expected: FAIL.
- [ ] **Step 3: Implement** the functions above in `fighters/logic.js`.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit**: "Fighters: rules table and simulate".

---

### Task 6: Tournament, Bob, crowd and XP helpers

**Files:**
- Modify: `fighters/logic.js`
- Test: `fighters/test/tournament.test.js`

**Interfaces:**
- Consumes: `L.pair(players, rounds, r)` and `L.rng` from `showdown/logic.js` (players `{ id, wins, pts, gone }`, returns pairs with `'bot'`); `F.simulate`, `F.result`.
- Produces on `F`:
  - `F.seedFor(gameSeed, round, idx) → uint32` (deterministic mix).
  - `F.standings(players, results) → [{ id, wins, dmg, played }]` sorted by wins, then dmg, then id. `players` is `{ uid: {...} }`; `results` is `{ round: { uid: { w: 1|0.5|0, dmg } } }`. Bob never appears.
  - `F.pairRound(players, results, roundsSoFar, r) → [[uidA, uidB|'bot']]`: maps standings to `L.pair`'s shape (`pts = dmg`), passes previous pairings as `rounds` so rematches are avoided and Bob isn't repeated. Players with `gone` are left out.
  - `F.finalists(standings) → [uidA, uidB]` (top two; `null` if fewer than 2 players).
  - `F.finalWinner(roundResults) → 'A'|'B'|null`: best of three; draws replay (a 4th or 5th round is allowed, at most 5). Returns `null` until someone has 2 wins.
  - `F.botPlan(seed, level, wins, quiz) → log` (full 75 s, Task 5's format). Pace per question: `took = T * (0.75 + 0.6 * r) * (1 − 0.05 * min(wins, 4))`, wrong with probability `0.12` (wrong answers still take `took`), plus a fixed 1500 ms feedback gap after a wrong before the next question. Deterministic from `seed`.
  - `F.crowdIndex(logA, logB) → number`: the index the faster finalist is on: `max(normLog(a).length, normLog(b).length)`.
  - `F.revealable(logA, logB, i) → bool`: true when both logs have an entry with index `>= i`, or the match is over (caller passes `over`): signature `F.revealable(logA, logB, i, over)`.
  - `F.crowdTally(crowd, i) → { right, total }`: `crowd` is `{ uid: [[i, ok], ...] }` (each spectator's play-along answers, written with `setMine`); a spectator counts once for index `i`, using their first answer for it.
  - `F.canCheer(lastAt, now) → bool` (5000 ms).
  - `F.XP = { win: 40, draw: 25, loss: 15, crowdRight: 2, perGame: 150, practiceWin: 30, practicePerDay: 150 }`.
  - `F.practiceXp(got, today, amount) → { give, got }`: `got` is `{ day, xp }`; resets on a new day; never exceeds `practicePerDay`.

- [ ] **Step 1: Write the failing tests** in `fighters/test/tournament.test.js`:
  - `standings sort by wins then damage`.
  - `pairing: odd number fights Bob, never twice in a row` over 4 rounds with 5 players.
  - `pairing avoids rematches` with 6 players over 4 rounds (no pair repeats when avoidable).
  - `gone players are not paired`.
  - `finalists are the top two`; `fewer than two gives null`.
  - `best of three`: `['A','A']` → A; `['A','B']` → null; `['A','B','B']` → B; a draw (`'D'`) adds a round.
  - `Bob's plan is deterministic and paced`: same seed equal; different seed differs; all `at <= 75000`; wrong share over 50 seeds between 0.07 and 0.17; with `wins = 4` the mean `took` is lower than with `wins = 0`.
  - `crowd index follows the faster finalist`.
  - `reveal waits for both finalists`.
  - `crowd tally counts once per spectator per index`: a spectator with `[[3,1],[3,0]]` counts as one right for i 3; an answer for i 2 doesn't count for i 3.
  - `cheer every 5 seconds`: 4999 false, 5000 true.
  - `practice XP caps per day and resets`.
- [ ] **Step 2: Run** `node --test fighters/test/tournament.test.js`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `node --test fighters/test/*.test.js`. Expected: all PASS.
- [ ] **Step 5: Commit**: "Fighters: tournament, Bob's plan, crowd and XP helpers".

---

### Task 7: The rig renderer and display director

**Files:**
- Create: `fighters/rig.js`
- Test: `fighters/test/fairness.test.js` (Node), plus a scratch harness (not committed) at `/tmp/claude-0/s/498586892945/scratchpad/rig/rig.html`

**Interfaces:**
- Consumes: `SFA_SKELETON`, `SFA_FIGHTERS`, the prototype `docs/integer-fighters/prototype/pixel-fighter-test.html` (arena, `Fighter`, effects, HUD, chat, synth), drawing notes in `docs/integer-fighters/roster.md`.
- Produces `SFA_RIG` (browser only):
  - `RIG.stage(canvas, opts) → stage`, `opts = { hud: 'stream'|'mini'|'none', sound: bool }`. The canvas is 384 × 216 internal, scaled with `image-rendering: pixelated`.
  - `stage.set(keyA, keyB, { mirror: bool, names: [a, b] })`: loads fighters; `mirror` swaps the right fighter's accent and main colours.
  - `stage.play(side, move)`: `move` is one of the roster move names; queues like the prototype's `queued`.
  - `stage.hp(side, n)`, `stage.meter(side, n)`, `stage.clock(sec)`, `stage.callout(text)` ("ROUND 1", "GO LIVE!", "FLATTENED!", "4 HIT CHAIN"), `stage.ko(side)`, `stage.win(side)`, `stage.guard(side, on)` (dropout stance), `stage.chat(line)` (only when `hud: 'stream'`), `stage.mute(bool)`, `stage.destroy()`.
  - `RIG.director(stage) → { feed(sim, now), reset() }`: given the current `simulate` output and the match clock, plays each new event once, in order; when two events are within 400 ms, the second waits until the first move's animation ends. Maps events to moves: tier names direct; `'chain'` → `chain` and callout "4 HIT CHAIN"; `'special'` → `special` with the name splash; `'stumble'` → attacker `stumble` and the defender `taunt`; `'bonus'` → `medium`; `'bonusMiss'` → nothing. Hits trigger `hit` or `knockdown` on the defender. Updates hp and meter from the event.
  - Draws `features` styles: hair `spikes|crop|bun|mane|none`, headwear `band|ears|phones|frames|goggles|aerial|none`, trail `scarf|tails|tail|shell|none`, torso `vest|sash|bib`; and special effects `tornado|dust|echo|spray|ring|pair|bolts` per `roster.md`.
  - Live particle count capped at 60.

- [ ] **Step 1: Write the failing test** `fighters/test/fairness.test.js` → `every fighter does the same damage for the same log`: for each roster key as A and each as B, `F.simulate` with a fixed pair of logs gives identical output. (The rig never feeds back into logic; this pins that `simulate` takes no fighter argument.) Also `move names the director uses exist on every fighter`: the director's event-to-move map (export it as `RIG_MOVES` from a small `fighters/moves.js` so Node can test it) names only moves every fighter has.
- [ ] **Step 2: Run** `node --test fighters/test/fairness.test.js`. Expected: FAIL (`fighters/moves.js` missing).
- [ ] **Step 3: Implement** `fighters/moves.js` (the event→move map and callout text) and `fighters/rig.js` by generalising the prototype. Keep the prototype's look and vocabulary.
- [ ] **Step 4: Run** the Node test (PASS), then the scratch harness in Playwright at 1280×720: load each fighter pair from a list of 9, play every move, feed a director a 75 s simulated match, collect `pageerror`s (expect none), and look at screenshots of each fighter's idle, special and knockdown (deviceScaleFactor 1). Fix anything that looks broken (missing features, effects off-screen).
- [ ] **Step 5: Commit** `fighters/rig.js fighters/moves.js fighters/test/fairness.test.js`: "Fighters: pixel rig, features, effects and director".

---

### Task 8: Question card and number pad

**Files:**
- Create: `fighters/ui.js`
- Test: `fighters/test/ui.test.js`

**Interfaces:**
- Produces `SFA_FUI` / `require('../ui.js')`:
  - `UI.cardHtml(show) → string`: text in a `<p class="qtext">`; a table as `<table class="qtab">` with 2 rows (`x`, `f(x)` headers) and `'?'` cells marked `class="ask"`; a graph as an inline `<svg class="qgraph" viewBox="0 0 220 220">` with a −10..10 grid (axes heavier, every 5 labelled), the line drawn across the grid, and a `<circle>` per point. Numbers use `FMT.num`.
  - `UI.parse(buffer) → number | null`: `''` and `'−'` → `null`; `'−0'` → 0; leading zeros ok.
  - `UI.press(buffer, key) → buffer`: keys `'0'..'9'`, `'−'` (toggles a leading minus), `'⌫'`; max 4 digits.
  - `UI.pad(el, onEnter)`: renders the on-screen pad (0–9, −, ⌫, Enter, large touch targets) and listens to the real keyboard (`-` and `Minus` map to `−`, Backspace, Enter); calls `onEnter(number)` only when `parse` isn't `null`. Returns `{ clear(), destroy() }`.

- [ ] **Step 1: Write the failing tests** in `fighters/test/ui.test.js`:
  - `card text, table and graph`: a table show yields 2 `<tr>` and one `ask` cell; a graph with 4 points yields 4 `<circle`; text with `−` survives escaping; `<` in text is escaped.
  - `pad parses awkward input`: `parse('') === null`, `parse('−') === null`, `parse('−0') === 0`, `parse('007') === 7`; pressing `'−'` twice gives no minus; a fifth digit is ignored; `⌫` on `''` stays `''`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** `ui.js` (DOM parts guarded so Node can load the pure ones).
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit**: "Fighters: question card and number pad".

---

### Task 9: Match runner and practice against Bob (first playable slice)

**Files:**
- Create: `fighters/match.js`, `fighters.html`, `fighters/play.js`, `fighters/fighters.css`
- Test: `fighters/test/match.test.js`

**Interfaces:**
- Consumes: a pack (Tasks 3–4), `F.simulate/result/botPlan/practiceXp/XP`, `RIG`, `UI`.
- Produces `SFA_MATCH` / `require('../match.js')`:
  - `M.create({ pack, level, seed, start, now, log }) → runner` where `now()` returns ms and `start` is the match start in the same clock; `log` is an existing log to resume from.
  - `runner.question() → Q` for index `log.length`, or `null` after 75 s.
  - `runner.answer(value) → { ok, answer, hint, entry }`: appends `[i, ok, at, took]`; `took` is measured from when the current question was shown (after any feedback pause).
  - `runner.shown()`: marks the current question as visible now (called after the 1.5 s wrong-answer feedback).
  - `runner.log` (array).
- `fighters.html`: loads `config.js`, `sfa-*.js` as `showdown.html` does, then `showdown/logic.js`, `fighters/skeleton.js`, `fighters/roster.js`, `fighters/packs/fmt.js`, both packs, `fighters/logic.js`, `fighters/moves.js`, `fighters/match.js`, `fighters/ui.js`, `fighters/rig.js`, then `fighters/play.js`. Sets `window.FF_MODE = { host, practice, local, backend, config }` (Firebase scripts and `showdown/net.js` load only when not `?practice`).
- `play.js` practice flow: pick fighter (8 cards, Bob hidden), pick pack and level (level remembered per pack in `localStorage` key `ff.practice`), fight Bob with `F.botPlan(seed, level, wins, quiz)`; level up after 2 wins in a row, down after 2 losses; XP through `F.practiceXp` stored in the `SFA.store` `'g99'` profile under `P.ffPractice = { day, xp }`, then `SFA.sync.report` as Showdown's `giveXp` does. Layout: phone portrait (fight top ~40%, card, pad) and wide (fight left, card and pad right). Wrong answer: show the right answer and `pack.hint` for 1.5 s, then `runner.shown()`.

- [ ] **Step 1: Write the failing tests** in `fighters/test/match.test.js` with a fake clock:
  - `answers build the log`: two answers at fake times give `[[0,1,at,took],[1,0,at,took]]` with the right numbers.
  - `feedback time is not counted`: after a wrong answer, `shown()` at +1500 ms; the next answer's `took` starts from `shown()`.
  - `no questions after the bell`: at 75001 `question()` is `null` and `answer` does nothing.
  - `resume picks up at the next question`: create with an existing 5-entry log → `question()` is index 5.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** `match.js`, then the page, practice flow and CSS.
- [ ] **Step 4: Run** the Node tests (PASS), then play a practice match in Playwright at 1366×768 and 390×844 (`fighters.html?practice`): answer by reading `window.__ffq` (expose the current question's answer only when `?local` or `?practice&test` is set), mix right, wrong and slow answers, confirm the match ends with a result, XP is given once, and no console errors. Look at one screenshot per size.
- [ ] **Step 5: Commit**: "Fighters: match runner and practice against Bob".

---

### Task 10: Student page for live games

**Files:**
- Modify: `fighters/play.js`, `fighters/fighters.css`, `fighters.html`

**Interfaces:**
- Consumes: `NET.open({ ..., root: 'fights', prefix: 'ff' })`; the room shape below; `M`, `F`, `RIG`, `UI`.
- **Room shape** (host writes everything except where noted): `{ host, created, settings: { pack, level, rounds }, seed, phase: 'lobby'|'round'|'results'|'final'|'podium', round, players: { uid: { n, look, f, on, hb } } (player writes), matches: { r: { start, pairs: [[a, b|'bot']], seeds: [..] } }, answers: { r: { uid: log } } (player writes via setMine), results: { r: { uid: { w, dmg } } }, final: { a, b, crowdSeed, rounds: { k: { start, seed } }, won: ['A'|'B'|'D'] }, crowd: { uid: [[i, ok]] } (spectator writes), cheers: { uid: { c, at } } (spectator writes) }`. Final answers go under `answers/f<k>/<uid>`.
- Server time: the host writes the match `start` as `Date.now() + net.serverOffset() + 3000`; each device reads its clock as `Date.now() + net.serverOffset()`.
- Student flow: join with PIN (as Showdown's `play.js`, names first name + last initial), pick fighter, wait; on `phase 'round'` find own pair; if paired, run `M.create` with the match seed and the stored start, write the log with `setMine(pin, 'answers/' + r, log)` after every answer, simulate both logs (Bob from `F.botPlan`) and feed the director; own fighter always on the left (swap sides for display only). After the match, or if unpaired, show the spectator view: the featured match (same choice rule as the board), play-along questions from `F.crowdIndex` and a crowd seed (`F.seedFor(room.seed, r, 999)` in rounds, `final.crowdSeed` in the final), cheers. Between rounds: own result and place. Final: finalists get the match view; everyone else the stream view (`hud: 'stream'`), play-along and cheers (`F.canCheer`). XP: `F.XP` per match result and crowd right answers, capped at `perGame`, given once per game via the `'g99'` profile key `P.got['f' + created/1000]`.

- [ ] **Step 1: Write the failing test** `live clock uses the server offset` in `fighters/test/match.test.js`: `M.create` with `now = () => 1000 + offset` and a `start` in server time gives `took` and `at` independent of `offset` (0 and 250000).
- [ ] **Step 2: Run.** Expected: PASS already if Task 9 used `now()` throughout; if it FAILS, fix `match.js` first.
- [ ] **Step 3: Implement** the student page.
- [ ] **Step 4: Run** `node --test showdown/test/*.test.js fighters/test/*.test.js` (all PASS). Manual smoke with two `?local` tabs and a hand-written room in localStorage is enough here; the full run is Task 14.
- [ ] **Step 5: Commit**: "Fighters: student page for live games".

---

### Task 11: The board

**Files:**
- Create: `fighters/host.js`
- Modify: `fighters/fighters.css`, `fighters.html`

**Interfaces:**
- Consumes: the room shape (Task 10), `F.pairRound/standings/finalists/finalWinner/simulate/result/crowdTally/revealable/seedFor`, `RIG`, teacher PIN check from `showdown/host.js` (`'h' + fnv('sfa-teacher|' + v).toString(16) === CFG.teacherPin`), qrcode-generator 1.4.4 from cdnjs.
- Flow: teacher PIN → setup (pack, level, rounds 3–5 default 4) → create game (6-digit PIN, retry on collision, `clearOld`) → lobby (PIN, address, QR, joined avatars with fighters, Start) → round: write `matches/r` (`pairRound`, seeds from `seedFor`, start = now + 3000) → grid of match cards (faces, mini health, time left, computed by simulating each pair's logs) + featured fight (`hud: 'mini'`, switches to the closest hp gap, or to a match where a special just fired, at most every 8 s) + chat ticker (right answers only, commentary lines from `roster.js` `lines`) → round ends when every match has a result or End round is pressed (write `results/r`) → results screen 15 s (standings, next pairings) → after the last round, `final` with `finalists`, best of three full-screen (`hud: 'stream'`, LIVE badge, viewer count = connected non-finalists, chat with "📣 Flats Cast", finalists' right answers when `revealable`, cheers as "Name: cheer", crowd tally "18 of 24 got theirs") → podium (top three, then full standings) → End game removes the room.
- Sound on by default on the board, with a mute button.
- "Not set up yet" message if Firebase can't write (as Showdown).

- [ ] **Step 1:** No new pure logic here; all rules are tested in Tasks 5–6. If any decision logic grows in `host.js` (featured-fight choice, round-over check), move it to `logic.js` as `F.featured(sims, last)` and `F.roundOver(sims, now)` with tests in `tournament.test.js` first: `featured prefers a fresh special, then the closest match`; `round over when every match has a result`.
- [ ] **Step 2: Run** those tests. Expected: FAIL.
- [ ] **Step 3: Implement** the helpers, then `host.js`.
- [ ] **Step 4: Run** all Node tests (PASS) and a quick `?host&local` load in Playwright: setup → lobby renders a QR, no console errors.
- [ ] **Step 5: Commit**: "Fighters: the board (rounds, featured fight, final stream, podium)".

---

### Task 12: Firebase rules, setup notes and entry points

**Files:**
- Modify: `showdown/database.rules.json`, `SETUP.md`, `index.html`, `warmup.html`, `teacher.html`
- Test: `fighters/test/rules.test.js`

**Interfaces:**
- Rules: a `fights` branch beside `rooms`, mirroring Showdown's: no listing at `fights`; `$pin` readable by signed-in users; room root fields writable only by `host` (or when creating); `players/$uid`, `answers/$r/$uid`, `crowd/$uid`, `cheers/$uid` writable only by `$uid === auth.uid`; deletable by the host or when `created` is older than a day.
- `SETUP.md`: a section "🥊 Integer Fighters" after Equation Showdown: how to run a game, practice link, the one-time step to publish the updated rules file, `?local` testing, `node --test fighters/test/*.test.js`.
- Entry points: an `index.html` `.clashjoin` banner linking `fighters.html`; a `warmup.html` header button after `#wuShowdown` (`id="wuFighters"`); a `teacher.html` section after the Showdown shelf with board, practice and student links.

- [ ] **Step 1: Write the failing test** `fighters/test/rules.test.js`: parse the rules JSON; assert `rules.fights` exists, `rules.rooms` is unchanged from `git show HEAD:showdown/database.rules.json`, `fights['.read']` is false or absent, and `fights.$pin.players.$uid['.write']` mentions `auth.uid`. Also `no em dashes in new student text`: scan `fighters.html`, `fighters/*.js`, `fighters/packs/*.js` for `\u2014`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** the rules, docs and links.
- [ ] **Step 4: Run** all Node tests. Expected: PASS.
- [ ] **Step 5: Commit**: "Fighters: Firebase rules, setup notes and links".

---

### Task 13: Full game in Playwright (done means this passes)

**Files:**
- Scratch only: `/tmp/claude-0/s/498586892945/scratchpad/e2e/full-game.js` (not committed)

- [ ] **Step 1: Write the script:** serve the repo with `python3 -m http.server`; one browser context, so `?local` tabs share localStorage and BroadcastChannel. Open `fighters.html?host&local` (teacher PIN from a test value matched in a temporary `SFA_CONFIG` override injected with `addInitScript`, never committed), choose Functions level 2, 4 rounds. Open 5 student tabs `fighters.html?local&name=Test%20One` … `Five` with mixed sizes (two at 390×844, three at 1366×768), each picking a fighter (two picking the same one, to see the mirror palette). Students answer from `window.__ffq` with a seeded mix: 80% right at varied speeds, some wrong, some slow. Reload one student mid-match in round 2.
- [ ] **Step 2: Run it** through 4 rounds, the final (best of three) with the other 3 students playing along and sending cheers, and the podium.
- [ ] **Step 3: Assert:** no `pageerror` or console errors on any tab; for every match, the board's result equals both players' displayed results (read from `window.__ffResults` on each page); the odd student fought Bob exactly once in a row at most; crowd tally on the board matches the number of right crowd answers; no wrong number ever appears in the board's chat (check its text against each wrong answer given); the room is gone after End game.
- [ ] **Step 4: Look** at screenshots of the board (lobby, round grid, final stream, podium) and one phone and one laptop student screen in a match and in play-along (deviceScaleFactor 1). Fix and rerun until clean.
- [ ] **Step 5: Run** `node --test showdown/test/*.test.js fighters/test/*.test.js` once more and commit any fixes by path: "Fighters: fixes from the full-game run". Push `claude/integer-fighters`.

---

## Self-review notes

- Spec coverage: answer table, meter, chain, special, bonus (Task 5); 75 s, KO, ties, half-win draws (5, 6); packs and levels (3, 4); practice adaptivity and XP cap (6, 9); tournament, final, crowd, cheers, reveal delay, early finishers and late joiners (6, 10, 11); dropouts (rig `guard`, timer decides: 7, 10); mirror palette (7); wrong-answer feedback and sign rules (3, 4, 9); Firebase paths and rules (10, 12); entry points (12); Playwright full game (13). Graphing pack, palette swaps by avatar, free chat: out of scope per the spec.
- Spec refinements made here: the log entry is `[i, ok, at, took]` (the spec's `[i, ok, ms]` needs both the time and the duration); `form`, `bonus` and `T` depend on level and index only, so the crowd gets the same form and `simulate` needs no seed; bonus answers don't touch the streak; a blocked (too slow) right answer neither builds nor breaks the streak.
