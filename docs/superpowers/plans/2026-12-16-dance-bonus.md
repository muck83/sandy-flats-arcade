# Dance bonus Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** After every 5 correct answers a student gets a 4-arrow dance moment; matching it lands their fighter's special as a slowed-down dance finisher, decided by the answer logs so every screen agrees.

**Architecture:** The phone writes `['dnc', hits, at]` into the player's own answer log (next to the answers, like Tag team's `['tag', at]`). `F.simulate` (Solo) and `T.simulate` (Tag team) read these entries separately from `F.normLog`, check entitlement (5 correct since the last accepted dance entry) and turn hits into damage from `F.RULES`. Bots get dance entries from a separate seeded stream; the director plays an accepted dance as the fighter's own special with a dance banner.

**Tech Stack:** Plain browser JavaScript (ES5 IIFE modules that also `module.exports` for Node), canvas rig, Firebase Realtime Database via `showdown/net.js`, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-16-dance-bonus-design.md` (read it, including "Settled after the builder check").

## Global Constraints

- Log entry: `['dnc', hits, at]`, hits 0 to 4. A skip writes `['dnc', 0, at]`. `F.normLog` keeps accepting only 4-element answers.
- Entitlement: each dance entry needs 5 correct answers by that player after their previous dance entry; an entry without that is ignored. At most 18 damage per 5 correct answers.
- Correct = any answer with ok = 1 (bonus questions and slow "blocked" answers included). Tag team: only the player's own answers while on the floor count; a player's count carries across tags.
- Damage: all 4 hit does 18; 3 of 4 does 10; fewer does 0. The same for every fighter. All of it lives in `F.RULES`.
- `at` is when the dance ends and the finisher lands. Past the match clock or after a KO the entry is ignored. If the clock runs out mid-dance, nothing is written.
- Dance time doesn't count in `took`; a dance changes neither meter nor streak, nor `right` nor `took`.
- Tag team: the dancer's Tag buttons are hidden; an entry is ignored if the player is not on the floor at `at` or a tag question is open; it hits the other team's fighter on the floor.
- Bots dance from a separate seeded random stream; existing bot answer plans stay identical (`glory.test.js` "botPlan unchanged without opts" must still pass).
- About 4 seconds for 4 arrows; four big arrow buttons; arrow keys on Chromebooks; reduced motion: the arrows sit still.
- Every fighter (all 15) has its own 4-arrow pattern; no two share one.
- Student-facing text: British spelling, no em dashes. Works on Chromebooks, phones and the projected board.
- No real student data; don't commit screenshots or test output (scratch files go in the session scratchpad).
- Any changed script or stylesheet gets a new `?v=` in `fighters.html` (format `YYYYMMDD` + letter: today's date `20261216` with the next unused letter).
- Full suite after every task: `node --test fighters/test/*.test.js showdown/test/*.test.js` passes.
- Commits end with the session's attribution lines; no model names.

## Review Focus

1. Tag team: the partner tags the dancer out, or the other team opens a tag question, mid-dance. Expected: the phone cancels the dance and writes nothing; the count is kept, so the offer comes back when the player is on the floor again. Pinned by Task 2's `team: a dance while benched or during a tag question is ignored and the count is kept`.
2. Reload after a skip or mid-dance. Expected: a skip is in the log, so no second offer; a reload mid-dance offers again (nothing was written). Pinned by Task 1's `a skip resets the count`.
3. Tampered or duplicated entries (two dance entries after one set of 5, hits 7 or -1 or '4', a Firebase object instead of an array). Expected: malformed entries dropped, at most one accepted per 5 correct. Pinned by Task 1's `dances: malformed dropped` and `entitlement caps damage`.
4. A dance landing on the same ms as an answer, after a KO, or past the bell. Expected: same-ms answers count first; late entries are ignored. Pinned by Task 1's `ties and late entries`.
5. A student mashing all four arrows on every beat. Expected: no better than a guess, since the first press in an arrow's window decides it. Pinned by Task 4's `danceJudge: first press in the window decides`.

---

### Task 1: The Solo rules: dance entries, entitlement and damage

**Files:**
- Modify: `fighters/logic.js` (rules table; new functions after `F.normLog`; `F.simulate`; `F.featured`; bot functions after `F.botPlan`)
- Create: `fighters/test/dance.test.js`
- Modify: `fighters/test/fairness.test.js`

**Interfaces:**
- Produces in `F.RULES`: `DANCE_EVERY: 5`, `DANCE_ARROWS: 4`, `DANCE_MS: 5500` (offer to landing: 1500 ms lead-in plus 4 arrows of 1000 ms), `danceAll: 18`, `danceThree: 10`.
- `F.dances(raw) -> [{ hits, at }]`: from an array or Firebase object, never mutating it; keeps entries `['dnc', hits, at]` of length 3 with `hits` a whole number 0..4 and `at` finite and >= 0; one per `at` (the lowest hits on a tie); sorted by `at`.
- `F.danceDmg(hits) -> 18 | 10 | 0` from the rules table.
- `F.danceHits(r) -> 4 | 3 | 2`: one draw `x = r()`; `x < 0.5` gives 4, `x < 0.83` gives 3, else 2.
- `F.simulate(logA, logB, quiz, upTo)` keeps its 4 parameters and adds to its result `dance: { A: n, B: n }` (correct answers since that side's last accepted dance entry). Dance entries join the time order with rank after answers at the same `at` on the same side. An accepted entry resets the count, hits the foe for `F.danceDmg(hits)` and emits `{ at, side, move: dmg > 0 ? 'dance' : 'danceMiss', hits, dmg, hp, meter, streak }` (snapshots as other events). Dance events have no `i`. Entries with count < 5 are dropped with no event. KO and `at > cap` stop the loop as now.
- `F.danceReady(sim, side) -> boolean`: `!sim.ko && sim.dance[side] >= R.DANCE_EVERY`.
- `F.featured`: a `'dance'` event counts as fresh like `'special'`.
- `F.botDances(seed, level, plan) -> [['dnc', hits, at], ...]`: stream `SD.rng(F.seedFor(seed, level | 0, 2))`, one `F.danceHits` draw per dance. Algorithm (mirrors the simulation so every entry is accepted): walk `plan` in order counting ok answers; when the count reaches 5 at answer time `c`, emit an entry at `E = c + R.DANCE_MS` if `E <= R.MATCH_MS`; plan answers with `at <= E` are absorbed (they don't count); counting restarts after `E`.
- `F.botFullLog(seed, level, wins, quiz, opts) -> plan.concat(F.botDances(seed, level, plan))`, where `plan = F.botPlan(seed, level, wins, quiz, opts)`.

- [ ] **Step 1: Write the failing tests in `fighters/test/dance.test.js`** (quiz `{ T: 4000, bonus: i % 5 === 4 }`; `rights(n, from)` makes n right answers 1000 ms apart, took 1500):
  - `rules`: `R.DANCE_EVERY === 5`, `R.DANCE_ARROWS === 4`, `R.danceAll === 18`, `R.danceThree === 10`; `[0,1,2,3,4].map(F.danceDmg)` deep-equals `[0, 0, 0, 10, 18]`.
  - `dances: malformed dropped`: `F.dances({ a: ['dnc', 4, 9000], b: ['dnc', 7, 1], c: ['dnc', -1, 2], d: ['dnc', '4', 3], e: ['dnc', 2.5, 4], f: ['dnc', 3, -5], g: ['dnc', 3, 9000], h: [0, 1, 100, 900] })` deep-equals `[{ hits: 3, at: 9000 }]`; `F.normLog` of the same object deep-equals `[[0, 1, 100, 900]]`.
  - `a dance after 5 correct lands`: A = 5 rights plus `['dnc', 4, 9000]`; `F.simulate(A, [], quiz)` has a last event with `move 'dance', hits 4, dmg 18, side 'A'`, `hp.B === 100 - (sum of answer dmg) - 18`, `sim.dance.A === 0`; with hits 3 the dmg is 10; with hits 2 the move is `'danceMiss'` and dmg 0.
  - `not entitled is ignored`: 4 rights plus `['dnc', 4, 9000]`: no dance event, `hp.B` equals the answers-only simulation, `sim.dance.A === 4`, `F.danceReady(sim, 'A') === false`; with 5 rights `F.danceReady` is true before the entry and false after it.
  - `entitlement caps damage`: 10 rights (at 1000..10000) plus `['dnc', 4, 5500]`, `['dnc', 4, 5600]`, `['dnc', 4, 12000]`, `['dnc', 4, 13000]`: exactly two dance events (at 5500 and 12000).
  - `a skip resets the count`: 5 rights plus `['dnc', 0, 6000]` gives one `'danceMiss'` event and `sim.dance.A === 0`.
  - `wrong answers don't count, bonus and blocked do`: a log of 4 rights, a wrong, a blocked (took 20000) right, then `['dnc', 4, ...]` is accepted only because the blocked one counts; a bonus right counts too.
  - `results unchanged by dances`: `sim.right` and `sim.took` equal the answers-only simulation; `meter` and `streak` in the dance event equal those of the event before it.
  - `ties and late entries`: the 5th right at 9000 and `['dnc', 4, 9000]` in the same log: accepted (answers first). An entry at `R.MATCH_MS + 1`, or after B's knockout, makes no event.
  - `featured counts a dance`: `F.featured` picks a match whose only fresh event is a `'dance'`.
  - `bot dances`: `F.botFullLog(7, 1, 0, quiz)` normalised equals `F.botPlan(7, 1, 0, quiz)`; it is seeded (same seed, same log; another seed differs); `F.simulate(F.botFullLog(s, 1, 0, quiz), [], quiz)` accepts every one of its `F.dances` entries for seeds 1..20 (count the dance and danceMiss events); over seeds 1..200 the share of 4-hit dances is between 0.4 and 0.6.
- [ ] **Step 2: Add to `fighters/test/fairness.test.js`:** append `['dnc', 4, 47000]` and `['dnc', 3, 46000]` to copies of `LOG_A`/`LOG_B` and assert `every fighter does the same damage for the same log` still holds with them, and that the dance events in it carry the same `dmg` whichever fighters are picked. (The event mapping for `'dance'` is Task 3's.)
- [ ] **Step 3: Run** `node --test fighters/test/dance.test.js`; expected FAIL (`F.dances is not a function`).
- [ ] **Step 4: Implement** the Interfaces block in `fighters/logic.js`. Keep `F.simulate.length === 4`.
- [ ] **Step 5: Run** `node --test fighters/test/*.test.js showdown/test/*.test.js`; expected PASS.
- [ ] **Step 6: Commit** `git add fighters/logic.js fighters/test/dance.test.js fighters/test/fairness.test.js && git commit` ("Integer Fighters: dance rules in the Solo simulation").

### Task 2: Tag team dances and the bots' dance streams everywhere

**Files:**
- Modify: `fighters/team.js` (`RANK`, `T.simulate`, `T.botLog`, `T.featured`, new `T.botDances`, `T.danceReady`)
- Modify: `fighters/play.js` (Bob's log in `fight()` near line 183 and `bobPlan` near line 609)
- Modify: `fighters/host.js` (`bobPlan` near line 309)
- Test: `fighters/test/dance.test.js` (team section)

**Interfaces:**
- Consumes: `F.dances`, `F.danceDmg`, `F.danceHits`, `F.botFullLog`, `R.DANCE_EVERY`, `R.DANCE_MS` (Task 1).
- `RANK.dnc = 5` (after answers, which sort with rank 4).
- `T.botDances(raw) -> [{ k, hits }]`: entries `['dncd', k, hits]` (k whole, hits whole 0..4), one per k (lowest hits), sorted by k. Honoured only from logs marked in `fight.bots`, like `'tqd'`.
- `T.simulate(fight, quiz, upTo)` adds `dance: { A: [n, n], B: [n, n] }` per fighter. A right answer by the fighter on the floor (not a bench answer, not a dropped one while a tag question is open, not a tag question answer) adds 1. Student dance entries come from `F.dances(raw)`; a bot's come from its `dncd` list: when a bot fighter's count reaches 5 or more on a counted answer at `c` and it has no dance pending, its next unused `dncd` is scheduled at `c + R.DANCE_MS` (spliced into `items` the way `schedule()` places `tqd` answers) and marked pending until processed. A dance item is ignored if a tag question is open, the dancer is not `active[team]`, or their count is below 5. Accepted: count to 0, `hit(team, F.danceDmg(hits))`, emit `{ at, team, idx, move: 'dance' | 'danceMiss', hits, dmg, target }`, then `knocked()`.
- `T.botLog(seed, level, quiz, role)` also appends `['dncd', k, F.danceHits(r)]` for k = 0..19 from its own stream `SD.rng(F.seedFor(seed, level | 0, 2))`, after the existing entries (the `tqd` draws stay first and unchanged).
- `T.danceReady(sim, team, idx) -> boolean`: `!!sim && !sim.open && !sim.ko && sim.active[team] === idx && sim.dance[team][idx] >= R.DANCE_EVERY`.
- `T.featured`: `'dance'` maps to `'special'` like `'tagq'` and `'signature'`.
- Bob's Solo log on every screen comes from `F.botFullLog` with the same arguments as today's `F.botPlan` calls (play.js `fight()`, play.js `bobPlan`, host.js `bobPlan`), so the board and phones agree.

- [ ] **Step 1: Write the failing tests** (in `dance.test.js`, helpers as in `team.test.js`):
  - `team: a dance on the floor hits the other team's fighter`: A[0] fights with 5 rights then `['dnc', 4, 9000]`; event `{ move: 'dance', team: 'A', idx: 0, dmg: 18, target: 0 }`; `sim.dance.A[0] === 0`.
  - `team: bench answers don't count, the count carries across tags`: A[0] answers 3 right on the floor, is tagged out, answers 2 right on the bench, tags back in, answers 2 right: `sim.dance.A[0] === 5` and `T.danceReady(sim, 'A', 0) === true`.
  - `team: a dance while benched or during a tag question is ignored and the count is kept`: both cases make no dance event and leave `sim.dance.A[0] >= 5`.
  - `team: a student's dncd is ignored; a bot's lands`: a bot log (marked in `bots`) with 5 counted rights and `['dncd', 0, 4]` gives a dance event at the 5th right's `at + R.DANCE_MS`; the same entries in a student's log give none.
  - `team: botLog keeps its answers and tags`: the existing `botLog: answers as Solo, tags as the plan says` test still passes unchanged; `T.botDances(T.botLog(7, 1, q, 'team')).length === 20`.
  - `team: featured counts a dance`.
- [ ] **Step 2: Run** `node --test fighters/test/dance.test.js`; expected FAIL on the team tests.
- [ ] **Step 3: Implement** the Interfaces block in `fighters/team.js`; then switch the three Bob log calls to `F.botFullLog`.
- [ ] **Step 4: Run** the full suite; expected PASS (team.test.js unchanged).
- [ ] **Step 5: Commit** ("Integer Fighters: dances in Tag team and for every bot").

### Task 3: Patterns, the finisher and the callout

**Files:**
- Modify: `fighters/roster.js` (a `dance` field on all 15 fighters, next to `special`; header comment lists it)
- Modify: `fighters/moves.js` (`EVENTS`, `CALLOUT`)
- Modify: `fighters/rig.js` (`slowmo`, `attack`, `splash`, `plan`, `director`, `teamDirector`)
- Test: `fighters/test/roster.test.js`, `fighters/test/fairness.test.js`, `fighters/test/director.test.js`, `fighters/test/slowmo.test.js`

**Interfaces:**
- Produces on each fighter: `dance: [dir, dir, dir, dir]`, dir in `'up' | 'down' | 'left' | 'right'`, no arrow twice in a row (so no pattern is easier by repetition). The patterns (U up, D down, L left, R right): kes URUL, tansy LDRD, pip UDUR, bea RLRD, vee LRLU, rho DUDL, bram ULDR, moss RDLU, bob LURU, dusty RULD, juno UDRL, cass DLDR, otto LDUR, tex DRUL, nova URLD.
- `MV.EVENTS.dance = { move: 'special', dance: true }`, `MV.EVENTS.danceMiss = null` (nothing shown, as `bonusMiss`).
- `MV.CALLOUT.dance(name) -> name + ' is dancing!'`; `MV.CALLOUT.danceBanner = 'DANCE FINISHER'`.
- `RIG.slowmo(queued, reduce, dance)`: with `dance` true it returns `slowmo(0, reduce)` whatever `queued` is (the finisher is always slowed in full).
- Director (Solo): a `'dance'` event plays `st.play(side, 'special', { ...the usual then, dance: true })`. `plan()` gives events without `i` the id `e.side + ':' + e.move + '@' + e.at`.
- Team director: `e.move === 'dance'` plays `st.play(sd, 'special', { hp: snap(e, 'hp'), meter: snap(e, 'meter'), ko: isKo, live: live, dance: true })`.
- Stage `attack()` with `then.dance`: at the start, `callout(MV.CALLOUT.dance(<fighter's first name>))`; the splash shows the special's name in `b` and `MV.CALLOUT.danceBanner` in `small`; the slow motion after the freeze uses `slowmo(queue.length, reduce, true)`. Reduced motion keeps its existing still-fade rules. The callout uses the fighter's first name, not the student's, so a phone never shows "You is dancing!".

- [ ] **Step 1: Write the failing tests:**
  - roster.test.js `every fighter has its own 4-arrow dance`: 15 fighters, each `dance.length === 4`, every entry in the four directions, no two equal neighbours, `new Set(R.map(f => f.dance.join())).size === 15`.
  - fairness.test.js: add `'dance', 'danceMiss'` to the list in `every simulate event has a mapping`; `RIG_MOVES.EVENTS.danceMiss === null`; `RIG_MOVES.EVENTS.dance.move === 'special'`; `RIG_MOVES.CALLOUT.dance('Kes') === 'Kes is dancing!'`; the no-em-dash check also covers `CALLOUT.danceBanner` and `CALLOUT.dance('x')`.
  - slowmo.test.js `a dance finisher is always slowed in full`: `RIG.slowmo(2, false, true)` deep-equals `RIG.slowmo(0)`; `RIG.slowmo(3, true, true)` deep-equals `RIG.slowmo(0, true)`.
  - director.test.js `a dance plays the special once, with the dance flag`: fake stage; feed a simulation with an accepted dance; `st.played` has one `{ move: 'special', then.dance: true }` for it; feeding again plays nothing; a `'danceMiss'` plays nothing.
- [ ] **Step 2: Run** the four test files; expected FAIL.
- [ ] **Step 3: Implement** the Interfaces block.
- [ ] **Step 4: Run** the full suite; expected PASS. Visual check: serve the repo root with `python3 -m http.server 8123` and use the preview page (`docs/integer-fighters/preview.html`) or Task 4's practice flow to see one dance finisher with and without reduced motion (DevTools rendering emulation); screenshots stay in the scratchpad.
- [ ] **Step 5: Commit** ("Integer Fighters: dance patterns and the dance finisher").

### Task 4: The dance on the phone

**Files:**
- Modify: `fighters/ui.js` (pure helpers and the `UI.dance` widget)
- Modify: `fighters/play.js` (`fight()` for practice and the Path to Glory, `matchView`, `teamMatchView`, `flip`)
- Modify: `fighters/fighters.css`
- Test: `fighters/test/ui.test.js`

**Interfaces:**
- Consumes: `F.danceReady`, `F.dances`, `T.danceReady`, `R.DANCE_MS`, `fighter(key).dance`.
- `UI.DANCE = { lead: 1500, beat: 1000, window: 400 }` (`lead + 4 * beat === R.DANCE_MS`).
- `UI.danceKey(key) -> 'up' | 'down' | 'left' | 'right' | null` for `'ArrowUp'`, `'ArrowDown'`, `'ArrowLeft'`, `'ArrowRight'`.
- `UI.danceTarget(k) -> UI.DANCE.lead + (k + 0.5) * UI.DANCE.beat` (ms after the dance starts).
- `UI.danceJudge(pattern, presses) -> 0..4`: presses `[{ dir, t }]`; for each arrow k the first press with `|t - danceTarget(k)| <= window` decides it (a hit if `dir === pattern[k]`); other presses are ignored.
- `UI.dance(el, o) -> { destroy }`, o `{ pattern, reduce, now, onDone(hits), onSkip() }`: draws into `el` a heading "Dance bonus!", a lane where the 4 arrows scroll to a target mark over the 4 beats (with `reduce`, the 4 arrows sit still in a row and the current one is highlighted in turn), four big arrow buttons (at least 64 px tall, in a 2 by 2 grid on phones) and a Skip button. Arrow keys work through a `keydown` listener (`preventDefault`, ignoring `e.repeat`, Ctrl, Alt and Meta). At `R.DANCE_MS` it calls `onDone(UI.danceJudge(...))` once; Skip calls `onSkip()` once. `destroy()` removes listeners and stops the timer without a callback. Text: "Dance bonus!", "Match the arrows", "Skip".
- `play.js`, one helper `danceMoment(game, key, cb) -> { cancel }`: hides the question and pad (and `#ffTagBtns` in Tag team) and mounts `UI.dance` over the side panel; `cb(hits)` at the end (`cb(0)` on Skip); `cancel()` restores the view with no callback. Each view keeps a `dancing` flag; while it is set, `tick()` neither shows a question nor reads pad input.
- Offer: after a right answer, instead of `showQuestion()`, a view starts `danceMoment` when `F.danceReady(sim, side)` (Live Solo: the view's own `side`, read from the unflipped simulation; practice and the Path to Glory: `'A'`) or `T.danceReady(sim, mySide, myIdx)` (Tag team) holds for the simulation at that moment. On `cb(hits)`: `at = Math.round(clock - start)`; if `at <= R.MATCH_MS` and the match is not over, add `['dnc', hits, at]` (practice and Path to Glory: a local `dances` array; Live Solo: `dances`, written with `net.setMine(pin, 'answers/' + o.key, runner.log.concat(dances))` here and in `onAnswer`; Tag team: `extra`, written by `write()`); then `runner.shown()` and `showQuestion()`. Past the bell: write nothing.
- Resume: Live Solo starts `dances` from `F.dances(saved)`; Tag team adds `F.dances(saved)` to `extra` as `['dnc', hits, at]`. Every `sim()` passes the log with dance entries (`runner.log.concat(dances)` / `myLog()`).
- Tag team cancel: in `tick()`, while dancing, if `s.open` or `s.active[mySide] !== myIdx` or `s.ko`, call `cancel()` and continue the normal flow (the tag question or bench view); the offer comes again when `T.danceReady` holds after the next right answer.
- `flip(sim)` copies `hits` on events and swaps `dance` like `hp`.

- [ ] **Step 1: Write the failing tests in `fighters/test/ui.test.js`:**
  - `dance timing fills the dance`: `UI.DANCE.lead + 4 * UI.DANCE.beat === F.RULES.DANCE_MS`; `UI.danceTarget(0) === 2000`, `UI.danceTarget(3) === 5000`.
  - `danceKey`: the four arrow keys map; `'Enter'`, `'4'` give null.
  - `danceJudge: all, three and none`: pattern `['up','right','up','left']` with presses at each target matching gives 4; one wrong gives 3; no presses give 0; a press 401 ms off a target is ignored.
  - `danceJudge: first press in the window decides`: four presses in each window in the order up, down, left, right: only arrows whose pattern starts with `'up'` score (for the pattern above, 2 hits).
- [ ] **Step 2: Run** `node --test fighters/test/ui.test.js`; expected FAIL.
- [ ] **Step 3: Implement** the pure helpers, then `UI.dance`, the CSS (white text on the existing dark card, arrow colours from the existing palette, reduced-motion rule `@media (prefers-reduced-motion: reduce)` with no transform animation), then the play.js wiring.
- [ ] **Step 4: Run** the full suite; expected PASS. Browser check on `fighters.html?practice&test&seed=5` at 390 px wide and at 1366 px: answer 5 right (the test hook `window.__ffq` holds the answer), see the offer, dance with the buttons, then with the arrow keys; Skip once; check the question timer tag after the dance shows only answering time; check reduced motion shows still arrows.
- [ ] **Step 5: Commit** ("Integer Fighters: the dance on the phone").

### Task 5: The board, version letters and the end-to-end check

**Files:**
- Modify: `fighters/host.js` (`moveNotice`, `teamNotice`, the final's reveal loop near line 781)
- Modify: `fighters.html` (`?v=` letters)

**Interfaces:**
- Consumes: event shapes from Tasks 1 and 2; `MV.CALLOUT.dance`.
- Ticker: `moveNotice` and `teamNotice` add `e.move === 'dance'` with `text = 'is dancing!'` (who = the dancer's student name, the pair or team colour), so the line reads "<name> is dancing!"; the featured stage then plays the finisher (Task 3). A `'danceMiss'` posts nothing.
- The final's reveal loop skips events with `e.i == null` (dance events have no question to reveal).
- Version letters in `fighters.html`: `fighters/roster.js?v=20261216e`, `fighters/logic.js?v=20261216c`, `fighters/team.js?v=20261216f`, `fighters/moves.js?v=20261216a`, `fighters/ui.js?v=20261216c`, `fighters/rig.js?v=20261216h`, `fighters/play.js?v=20261216j`, `fighters/host.js?v=20261216e`, `fighters/fighters.css?v=20261216f` (re-check each is the next unused letter at the time).

- [ ] **Step 1: Implement** the ticker lines and the reveal guard; bump the version letters.
- [ ] **Step 2: Firebase check:** confirm `showdown/database.rules.json` `fights/$pin/answers/$r/$uid` has a `.write` rule and no `.validate`, so `['dnc', hits, at]` needs no rules change; `grep -n "clash" fighters/*.js` shows Integer Fighters never writes the `clash/$room/ans` path (that is Lane Clash's, with its own string checks). Expected: no rules change.
- [ ] **Step 3: Run** the full suite; expected PASS.
- [ ] **Step 4: End-to-end check** with `?local` (one browser, no Firebase): the board `fighters.html?host&local` and two student tabs `fighters.html?local&test`; play a Solo round where one student dances (all 4) and the other keeps answering: the board's ticker shows "<name> is dancing!", the featured fight plays the slowed special with the DANCE FINISHER banner, both phones and the board show the same health; reload one phone mid-dance (the offer comes back) and after a Skip (no second offer); a late-joining board tab shows the same health. Repeat in Tag team with a bot team (the bots dance) and once with the partner tagging the dancer out mid-dance. Path to Glory fight 1: Bob dances. Screenshots only in the scratchpad.
- [ ] **Step 5: Commit** ("Integer Fighters: dance bonus on the board, fresh version letters").
