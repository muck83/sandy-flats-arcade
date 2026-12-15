# Path to Glory Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A single-player Path to Glory in Integer Fighters: seven fights on Unit 3 Functions questions (levels 1 to 4), six new boss characters that unlock when beaten, three lives and Gold/Silver/Bronze badges.

**Architecture:** A new mode `fighters.html?glory` inside `fighters/play.js`, reusing the practice fight. New pure modules: `fighters/glory.js` (path, lives, badges, unlocks, merge, boss plans) and `fighters/packs/unit3.js` (Unit 3 battle questions from the Check's generators via `clash-u3.js`). The fight card gains tap-one answers and Check figures. The six bosses are new entries in `fighters/roster.js`.

**Tech Stack:** Plain ES5 browser scripts in IIFEs that also `module.exports` for `node --test`; canvas rig; Playwright for browser checks.

**Spec:** `docs/superpowers/specs/2026-12-15-path-to-glory-design.md`

## Global Constraints

- Works on school Chromebooks and phones (390×844) and looks good projected (1366×768).
- Fights still come from `F.simulate` and the director, unchanged. `F.botPlan(seed, level, wins, quiz)` keeps today's output when called without the new options argument.
- Bosses fight by the same rules: same budgets as roster fighters of their weight class; weight within Tansy (lightest) to Rhonda (heaviest).
- British spelling and no em dashes in student-facing text. Plain short sentences.
- The repository is public: no student data. Don't commit screenshots or test output.
- Tests: `node --test fighters/test/*.test.js showdown/test/*.test.js` must pass after every task.
- Cache busting: every changed script's `?v=` in `fighters.html` (and `lessons/L99.js` if `clash-u3.js` changes) is bumped to `20261215a` (then b, c… on later bumps).
- Commits end with the session's attribution lines; no model names.

## Review Focus

1. A reload in the middle of a Path to Glory fight: the run, lives and unlocks are intact and no life is lost (Task 5 test `reload mid-fight costs nothing`).
2. A Unit 3 question whose answer can't be typed on the pad (fraction, out of −20..20, two numbers): never reaches a fight (Task 2 test `every unit3 question is answerable`).
3. A signed-in student with an older profile on another device: merge keeps the union of unlocks and the better badge (Task 4 test `merge keeps the best of both`).
4. Lane Clash still builds the same question list after `clash-u3.js` is refactored (Task 2 test `lane clash pool unchanged`).
5. Keyboard and touch both answer tap-one questions; a wrong tap shows the one-line explanation (Task 1 test `choice keys` and Task 6 browser check).

---

### Task 1: Tap-one answers and Check figures on the fight card

**Files:**
- Modify: `fighters/ui.js`, `fighters/play.js` (the practice fight loop only), `fighters/fighters.css`
- Test: `fighters/test/ui.test.js`

**Interfaces:**
- Produces: a question's `show` may carry `choices: [string]` (2 to 4) and `figHtml: string` (trusted, generated SVG/HTML from the Check). With `choices`, the answer is the index of the right option (a number), so `match.js` `value === cur.answer` is unchanged.
- `UI.cardHtml(show)` renders `figHtml` after the text when present (inside `<div class="qfig">`).
- `UI.choices(el, opts, onPick)` → `{ destroy() }`: renders big option buttons (`.ffchoice`, `data-i`), keys `1`…`4` pick, `onPick(index)`; used in place of the number pad when `show.choices` exists.

- [ ] **Step 1: Write the failing tests** in `fighters/test/ui.test.js`: `cardHtml with figHtml` (output contains the figHtml string once, inside `class="qfig"`); `choice keys` (with a minimal DOM stub or by testing an exported pure `UI.choiceKey(key, n)` that returns 0..n−1 for `'1'..'4'` within range and −1 otherwise).
- [ ] **Step 2: Run** `node --test fighters/test/ui.test.js` — expected FAIL.
- [ ] **Step 3: Implement** in `ui.js` and wire practice's fight loop in `play.js` to use `UI.choices` when `q.show.choices` is set (and the pad otherwise). Options as large, high-contrast buttons, two columns on wide screens, one column under 420 px wide; the figure scales to the card width.
- [ ] **Step 4: Run** the full suite — PASS.
- [ ] **Step 5: Commit** "Fighters: tap-one answers and figures on the question card".

### Task 2: The Unit 3 battle pack

**Files:**
- Modify: `clash-u3.js` (expose the pool builder without changing Lane Clash)
- Create: `fighters/packs/unit3.js`
- Test: `fighters/test/unit3.test.js`

**Interfaces:**
- `clash-u3.js` adds `window.SFA_U3_BATTLE = { items: function () → [item] }` returning the same items `SFA_LESSON_POOL()` builds (same order); `SFA_LESSON_POOL` keeps working as before.
- `fighters/packs/unit3.js` registers `PACKS.unit3` with the pack interface used by `integers.js`/`functions.js`: `{ id: 'unit3', name: 'Functions (Unit 3)', levels: [{id:1..4, name, blurb}], quiz(level, i) → { T, form, bonus:false }, make(seed, level, i) → { show: { text, choices?, figHtml? }, answer, why }, hint(q, given) → string }`.
- Item rules (spec "fast-paced"): keep `k: 'poll'` items with 2 to 4 options (answer = index) and `k: 'number'` items whose answer is a whole number in −20..20 with `tol` 0; drop everything else; fractions only as options and only at level 4. Level = item `lv` (1..4). `why` trimmed to its first sentence for the hint.
- `quiz(level, i).T`: tap-one 6000 + 1000 × (level − 1) ms; typed 7000 + 1000 × (level − 1) ms; +2000 ms when the item has a figure. Since `quiz` sees only (level, i), `make` and `quiz` must agree: the item for (level, i) is chosen from (level, i) and a per-seed shuffle that keeps the form of slot i fixed (same approach as `integers.js` `formOf`: forms by slot, items by seed).
- For node tests, the pack loads `review-u3.js`, `check-u3.js` and `clash-u3.js` through a small stub of `window`/`SFA` (see `lessons/L99.js`: `window.SFA_R3_LIB = 1` loads the generators as a library). If that proves impossible in node, the test loads them in Playwright instead and says so in the report.
- In the browser, `fighters.html` loads `review-u3.js`, `check-u3.js`, `clash-u3.js` (with `SFA_R3_LIB = 1`) and `fighters/packs/unit3.js` only in `?glory` mode.

- [ ] **Step 1: Write the failing tests:** `every unit3 question is answerable` (for levels 1..4 and i 0..59 over 5 seeds: number answers are integers in −20..20, choices 2..4 distinct, answer index in range, text non-empty, no em dash in text); `levels differ` (level 4 items all come from Check level 4); `deterministic` (same seed, level, i → same question); `quiz agrees with make` (form of `make` matches `quiz` for every slot); `lane clash pool unchanged` (`SFA_LESSON_POOL()` returns the same list as before the refactor: compare against a snapshot of question texts taken before editing, stored only in the test as a hash).
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement** `clash-u3.js` exposure and `fighters/packs/unit3.js`.
- [ ] **Step 4: Run** the full suite — PASS. Bump `clash-u3.js` `?v=` in `lessons/L99.js`.
- [ ] **Step 5: Commit** "Fighters: Unit 3 battle questions for the Path to Glory".

### Task 3: Six new boss characters

**Files:**
- Modify: `fighters/roster.js`, `fighters/rig.js` (only if a boss detail needs a new draw hook), `fighters/test/roster.test.js`, `docs/integer-fighters/roster.md`, `docs/integer-fighters/preview.html`

**Interfaces:**
- Produces: six roster entries with `boss: true`, `cpu: false`, keys `dusty`, `juno`, `cass`, `otto`, `tex`, `nova`; names and titles from the spec table (Dusty Gale, the Dust Devil; Juno Spark, the Neon Flicker; Cass Quarry, the Rockbreaker; Otto Mirage, the Heat Haze; Tex Anvil, the Ironworker; Nova Crown, the Champion). Each has colours (`col.top`, `col.acc`, plus alternate colours like other fighters), build `w`, face, idle, moves and a named special in the existing format, and its boss detail: Dusty a long scarf; Juno glowing gloves; Cass stone gauntlets; Otto a shimmer afterimage on specials; Tex a leather apron and heavy boots; Nova a short cape and a gold belt.
- Bob gets `boss: true` too (fight 1), stays `cpu: true`; the live game's bot is found by key `bob`, not by the `cpu` filter (`host.js`, `play.js` `bob()`).
- `playable()` in `play.js` is not changed in this task (Task 5 handles locks).

- [ ] **Step 1: Write the failing tests** in `roster.test.js`: roster count 15 with unique keys; exactly the six new keys plus `bob` have `boss: true`; each boss's torso width within Tansy's and Rhonda's; each boss's special is named and its move budgets match its weight class; the existing "hits land" tests run over the bosses too.
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement** the six bosses. Mixed genders and skin tones; readable at board size; check faces at real size as Task 1 of the animation plan did. Add them to `preview.html` and a roster.md section.
- [ ] **Step 4: Run** the full suite — PASS. Take a sheet of all six at 1× (scratchpad only) and check it.
- [ ] **Step 5: Commit** "Fighters: six Path to Glory bosses".

### Task 4: Path logic (pure)

**Files:**
- Create: `fighters/glory.js`
- Modify: `fighters/logic.js` (`F.botPlan` options)
- Test: `fighters/test/glory.test.js`

**Interfaces:**
- `F.botPlan(seed, level, wins, quiz, opts)`: `opts = { speed, wrong }` override the speed factor and wrong rate; absent → today's behaviour exactly.
- `G = window.SFA_GLORY` (and `module.exports`):
  - `G.PATH`: `[{ boss: 'bob', level: 1, speed: 1, wrong: 0.12 }, { boss: 'dusty', level: 1, … }, { boss: 'juno', level: 2 }, { boss: 'cass', level: 2 }, { boss: 'otto', level: 3 }, { boss: 'tex', level: 3 }, { boss: 'nova', level: 4 }]`. Odd fights use the base strength; even fights and the Champion are quicker with fewer mistakes. Exact values tuned in Step 3.
  - `G.STARTERS`: the eight non-boss roster keys.
  - `G.fresh()` → state `{ v: 1, run: { fight: 0, lives: 3, lost: 0 } | null, unlocked: [], badge: null | 'gold' | 'silver' | 'bronze' }`.
  - `G.start(st)` → state with `run = { fight: 0, lives: 3, lost: 0 }`.
  - `G.result(st, outcome)` with `outcome` `'win' | 'lose' | 'draw'` → `{ st, unlocked: key | null, over: bool, finished: bool, badge: string | null }`. Win: unlock that fight's boss, next fight; win at fight 7: `finished`, badge by `lost` (0 gold, 1 silver, 2 bronze), a better badge replaces a worse one only; `run = null`. Lose or draw: lives − 1, lost + 1; at 0 lives `over`, `run = null`.
  - `G.choosable(st)` → the starter keys plus unlocked bosses.
  - `G.merge(a, b)` → union of unlocks, better badge, `run` from `a` (the device).
  - `G.load(raw)` → a valid state from any stored value (bad data → `G.fresh()`).
  - `G.bossFor(st)` → the PATH entry for the current fight.

- [ ] **Step 1: Write the failing tests:** `three lives` (lose ×3 ends the run, next `start` is fight 0); `draw costs a life`; `badges` (finish with 0/1/2 lost → gold/silver/bronze; a bronze run after gold keeps gold); `unlocks survive a lost run`; `merge keeps the best of both`; `load repairs bad data` (null, strings, wrong shapes, unknown keys); `botPlan unchanged without opts` (deep-equal to a log recorded from the current code for 3 seeds); `champion tuning` (a simulated student answering right 90% of the time in 65% of each question's T wins fight 7 in 35–65% of 200 seeds using `F.simulate`; a student at 85% of T wins fight 1 in at least 70%).
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement**, tuning PATH speeds and wrong rates until the tuning test passes.
- [ ] **Step 4: Run** the full suite — PASS.
- [ ] **Step 5: Commit** "Fighters: Path to Glory rules".

### Task 5: The Path to Glory screens and unlocks across the game

**Files:**
- Modify: `fighters/play.js`, `fighters/fighters.css`, `fighters.html`, `index.html`, `fighters/rig.js` only for the title card if it needs the stage
- Test: `fighters/test/glory.test.js` (storage helpers), browser check script in the scratchpad

**Interfaces:**
- Consumes Tasks 1–4.
- `fighters.html?glory` (with `&test` exposing `window.__ffq` and `window.__ffResults` as practice does):
  1. **Path screen:** fighter picker (choosable fighters; locked bosses as dark silhouettes with "Beat them on the Path to Glory"), the map of seven fights (beaten, next, locked), hearts for lives left, the badge if earned, and "Fight" (or "Start the path").
  2. **Title card:** boss name and title, "Boss" or "Champion", "Fight 3 of 7", about 2 s.
  3. **Fight:** the practice fight on `PACKS.unit3` at the fight's level, against `F.botPlan(seed, level, 0, quiz, { speed, wrong })` with the boss as opponent. Playing as the boss you face: mirror match with alternate colours.
  4. **After:** win → "Dusty Gale unlocked!" when new, then the map; lose/draw → a heart breaks, then the map, or "Run over" at 0 lives; win at fight 7 → full victory scene: fighter, badge, "Path to Glory: Functions, Gold".
- Storage: localStorage `ff.glory` (`G.load`/save after every result); when signed in, `g99.glory` in `SFA.store` holds unlocks and badge, merged with `G.merge` on load and written after each result. A reload mid-fight returns to the map with nothing lost (the fight result is only written when the fight ends).
- Practice and the live class game pickers list `G.choosable(state)` plus locked bosses as silhouettes; a student's saved fighter that is not choosable falls back to the first starter. Live rooms render any fighter key present.
- Teacher report: when the badge changes and the student is signed in, add "Path to Glory: Functions, Gold" (etc.) to the `specials` list of the existing `SFA.sync.report('g99', …)` call in `giveXp`'s pattern. If the dashboards don't show it, leave it out and say so in the report.
- Links: practice setup gets a "Path to Glory" button; `index.html` `#fjFeat` gets a third action "🏆 Path to Glory" (stacked on phones like the others).
- `fighters.html`: bump changed scripts to `?v=20261215a`; load `glory.js` always (pickers need it) and the Unit 3 scripts only for `?glory`.

- [ ] **Step 1: Write the failing test** `reload mid-fight costs nothing` (storage helper: saving happens only through `G.result`; a state saved before a fight and reloaded is unchanged).
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement** the screens, storage, pickers, report and links.
- [ ] **Step 4: Run** the full suite — PASS. Then a Playwright run at 390×844 and 1366×768: start the path, win fight 1 (Bob unlocked), lose fight 2 three times (run over, unlock kept), reload mid-fight (no life lost), and with a test hook jump to fight 7 and win (badge scene). Zero page errors. Screenshots stay in the scratchpad.
- [ ] **Step 5: Commit** "Fighters: Path to Glory".

### Task 6: Final checks

**Files:** none new.

- [ ] **Step 1:** Full suite and the live-game E2E (`/tmp/claude-0/s/498586892945/scratchpad/t10/run.js`) — 0 fails, 0 errors; Lane Clash loads with no page errors.
- [ ] **Step 2:** Screenshots for the teacher: the path map, a boss title card, a tap-one question mid-fight, the champion victory scene, the six bosses.
