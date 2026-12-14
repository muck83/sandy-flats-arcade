# Equation Showdown Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A Kahoot-style head-to-head tournament page where students join with a game PIN, choose each next step to solve an equation, watch it animate on the balance scale, and score on speed and accuracy over Swiss-style rounds.

**Architecture:** One page, `showdown.html` (student) / `showdown.html?host` (teacher board), with code in `showdown/`. Pure game logic (equations, moves, scoring, pairing) lives in `showdown/logic.js`, works in the browser and in Node, and is unit-tested with `node --test`. A small network layer (`showdown/net.js`) has two backends with one interface: Firebase Realtime Database (real games) and a local backend over `BroadcastChannel` + `localStorage` (`?local`, for testing in one browser with several tabs). The host page is the referee: it creates the room, pairs players, runs Balance Bot and ends rounds; each student's device writes only its own progress.

**Tech Stack:** Plain ES5-style JavaScript in IIFEs (as the rest of the arcade), existing `sfa-kit.js`, `sfa-sync.js`, `sfa-account.js`, `sfa-avatar.js`, `sfa-algebra.js`; Firebase JS SDK 10.14.1 compat builds from `https://www.gstatic.com/firebasejs/10.14.1/` (`firebase-app-compat.js`, `firebase-auth-compat.js`, `firebase-database-compat.js`); `qrcode-generator` 1.4.4 from cdnjs; Node 22 `node:test` for unit tests; Playwright (pre-installed) for the end-to-end check.

**Spec:** `docs/superpowers/specs/2026-12-14-equation-showdown-design.md`

## Global Constraints

- Public repository: no student data committed. No screenshots or test output committed (`/*.png` is ignored; keep scratch files in the scratchpad).
- Student-facing text: British spelling, plain short sentences, no em dashes.
- Firebase holds only: display name (first name + last initial), avatar look, wins, points, progress. Nothing else. The room is deleted when the host ends the game; rooms older than 86 400 000 ms can be deleted by anyone and the host clears them when creating a room.
- Arcade data (avatars, coins, progress) stays in the Google Sheet; Firebase never reads or writes it.
- Settings: rounds 1 to 8, default 3; equations per match default 3 (1 to 5); levels `one`, `two`, `both`, `brackets`, `mixed`, default `two`.
- Game PIN: 6 digits.
- Scoring: right step 100 + speed bonus up to 50, linear to 0 over 10 s, timed on the student's device; wrong choice 0 for that step, a hint, a 3 s lock, then the right move plays; equation with no wrong choices +100.
- Match winner: most points; tie → shorter total time.
- Pairing: round 1 random; later rounds sort by wins, then points, pair neighbours avoiding rematches; odd one out plays Balance Bot.
- Integer answers only.
- Without `SFA_CONFIG.firebase` (and without `?local`) the page shows "Equation Showdown isn't set up yet." and nothing else.
- Script tags carry `?v=20261214a` cache-busters like other pages.

## Review Focus

1. **A student reloads or their device sleeps mid-match.** Anonymous auth keeps the same uid in that browser; on rejoin with the same PIN they get their player entry and progress back and carry on from their current step. Test: `net` local backend rejoin test in Task 4 and the e2e reload step in Task 7.
2. **Two right moves exist** (e.g. `3x + 2 = x + 10`: subtracting x first or subtracting 2 first). Choosing a valid alternative must count as right and the equation must still reach x = n. Test: `moves.test.js` "accepts alternative valid move" in Task 2.
3. **A distractor coincides with a right move** (e.g. "subtract 4" when the right move is "subtract 4"), giving duplicate or contradictory buttons. Test: `moves.test.js` "choices are distinct and exactly the right ones are marked" over 200 generated equations per level, in Task 2.
4. **Odd number of players, or a player who leaves before pairing.** Exactly one bot match per round, no one paired twice, players marked `gone` are skipped. Test: `pair.test.js` in Task 3.
5. **The host tab reloads mid-game.** The host's uid is the same, so it re-attaches to the room from `sessionStorage` (`sd.hostPin`) and continues the current phase. Test: e2e host reload step in Task 7.

---

## File structure

| File | Responsibility |
|---|---|
| `showdown.html` | Page shell, script tags, mode switch (`?host`, `?local`). |
| `showdown/showdown.css` | All styles for both modes. |
| `showdown/logic.js` | Pure: seeded RNG, equation generator, move choices and hints, scoring, match result, pairing, bot plan. Exposes `window.SD_LOGIC` and `module.exports`. |
| `showdown/net.js` | `SD_NET.open(opts)` → room API with Firebase and local backends. |
| `showdown/play.js` | Student mode: join, lobby, match UI, scale animation, progress writes, XP. |
| `showdown/host.js` | Host mode: teacher PIN, settings, create room, QR, lobby, rounds, bot, standings, podium, end. |
| `showdown/database.rules.json` | The Firebase rules (record of what is published). |
| `showdown/test/*.test.js` | Unit tests; `showdown/test/alg.js` loads `sfa-algebra.js` into Node. |
| `config.js` | Add `firebase: null` with a comment (filled in once the teacher sends the config). |
| `teacher.html`, `README.md`, `SETUP.md` | Link and short docs. |

Run all unit tests with: `node --test showdown/test/`

---

### Task 1: Logic core: RNG and equation generator

**Files:**
- Create: `showdown/logic.js`, `showdown/test/alg.js`, `showdown/test/gen.test.js`

**Interfaces:**
- Consumes: `SFA_ALG.parseEq(str)`, `SFA_ALG.kind(S)`, `SFA_ALG.eqTxt(S)` from `sfa-algebra.js`.
- Produces:
  - `SD_LOGIC.rng(seed: number) → () => number` (mulberry32, values in [0, 1)).
  - `SD_LOGIC.LEVELS = ['one', 'two', 'both', 'brackets']`.
  - `SD_LOGIC.makeEquations(seed: number, level: string, n: number) → string[]` equation strings parseable by `parseEq`; `mixed` uses `LEVELS[min(i, 3)]` for equation i.
  - `logic.js` gets `SFA_ALG` from `window.SFA_ALG` in the browser, or from `require('./test/alg.js')` style injection: export `SD_LOGIC.use(alg)` that sets the algebra engine; the browser calls it automatically when `window.SFA_ALG` exists.
  - `showdown/test/alg.js` → `module.exports = SFA_ALG` loaded by running `sfa-algebra.js` in `vm` with a stub `window` and `document` (only `style()` touches `document`, and only when drawing).

- [ ] **Step 1: Write the failing test** `gen.test.js`:
  - `same seed gives same equations`: `deepEqual(makeEquations(7,'two',3), makeEquations(7,'two',3))`; a different seed gives a different list.
  - `every level gives one integer solution`: for each level in `['one','two','both','brackets','mixed']`, for seeds 1..200, every equation `e`: `kind(parseEq(e)).k === 'one'`, the solution's denominator is 1, and `|x| <= 12`.
  - `levels have their shape`: `one` equations have no `(` and one x term in total; `both` equations have an x term on each side; `brackets` equations contain `(`.
- [ ] **Step 2: Run** `node --test showdown/test/` → FAIL (module not found).
- [ ] **Step 3: Implement** `rng`, `makeEquations`, `use` in `showdown/logic.js`. Build each equation from a chosen integer x in −12..12 (not 0 for `one`), coefficients 2..9 (sometimes negative from `two` up), so the right side is computed and always an integer. Shapes: `one` `ax = c` or `x + b = c`; `two` `ax + b = c`; `both` `ax + b = cx + d` with a ≠ c; `brackets` `a(x + b) = c` or `a(x + b) = cx + d`.
- [ ] **Step 4: Run** `node --test showdown/test/` → PASS.
- [ ] **Step 5: Commit** `git add showdown/logic.js showdown/test && git commit -m "Equation Showdown: seeded equation generator"`

### Task 2: Logic: moves, distractors, hints

**Files:**
- Modify: `showdown/logic.js`
- Create: `showdown/test/moves.test.js`

**Interfaces:**
- Consumes: `SFA_ALG.next`, `apply`, `status`, `parseEq`, `eqTxt`, `qtxt`, `Q`.
- Produces:
  - `SD_LOGIC.rightMoves(S) → Move[]`: every move that is a sensible next step. Includes `next(S)` and, where x is on both sides and a constant is not yet on its own side, the alternative of moving the constant first; where brackets are present, `open` and (if the bracket multiplier divides every other term) `div` by it.
  - `Move = { op: 'open'|'collect'|'add'|'sub'|'mul'|'div', v?: {k,q} | q, label: string, ok: boolean, hint?: string }`.
  - `SD_LOGIC.choices(S, rand) → Move[]`: 3 or 4 moves, shuffled with `rand`, all `ok` moves from `rightMoves` (at most 2) plus distractors with `ok: false`, distinct by `label`.
  - `SD_LOGIC.solved(S) → number | null` (x value when `status(S).end === 'one'` and x is alone).
- Distractor kinds and hint copy (exact, British, no em dashes):
  - opposite operation (add instead of subtract, multiply instead of divide): `"That makes it bigger, not smaller. Do the opposite of what is there."`
  - one side only (label ends `"on the left only"` / `"on the right only"`): `"That only changes one side, so it's no longer balanced."`
  - divide before undoing the constant: `"Undo the adding or subtracting first, then divide."`
  - wrong number (±1 or the other constant): `"Look again at the number you need to undo."`
- Labels: `"Add 3 to both sides"`, `"Subtract 2x from both sides"`, `"Divide both sides by 4"`, `"Multiply both sides by 2"`, `"Open the brackets"`, `"Collect like terms"`. Negative numbers use the minus sign `−`.

- [ ] **Step 1: Write the failing tests** `moves.test.js`:
  - `choices are distinct and exactly the right ones are marked`: over seeds 1..200 per level, walk each equation: at every state, `choices` has 3–4 items, distinct labels, at least one `ok`, every `ok` move's label is in `rightMoves(S)` labels, no `ok:false` move equals a right move's effect (`eqTxt(apply(...))` differs from every right move's result); then apply the first `ok` move; the walk ends in `solved(S) !== null` within 6 moves, with the original solution.
  - `accepts alternative valid move`: for `3x + 2 = x + 10`, `rightMoves` labels include `"Subtract x from both sides"` and `"Subtract 2 from both sides"`; applying either then continuing with `rightMoves[0]` reaches x = 4.
  - `one-side distractor has the balance hint`: for `2x + 3 = 11`, some `ok:false` choice ending `"only"` has hint `"That only changes one side, so it's no longer balanced."`.
- [ ] **Step 2: Run** `node --test showdown/test/` → FAIL.
- [ ] **Step 3: Implement** `rightMoves`, `choices`, `solved`. A one-side distractor is never applied (the right move plays after a wrong choice), so it needs only a label and hint.
- [ ] **Step 4: Run** `node --test showdown/test/` → PASS.
- [ ] **Step 5: Commit** `"Equation Showdown: move choices and hints"`

### Task 3: Logic: scoring, match result, pairing, bot plan

**Files:**
- Modify: `showdown/logic.js`
- Create: `showdown/test/score.test.js`, `showdown/test/pair.test.js`

**Interfaces:**
- Produces:
  - `SD_LOGIC.stepPoints(ms: number, ok: boolean) → number`: `ok ? 100 + round(50 * max(0, 1 - ms/10000)) : 0`.
  - `SD_LOGIC.CLEAN_BONUS = 100`, `SD_LOGIC.LOCK_MS = 3000`.
  - `SD_LOGIC.matchWinner(a: Prog, b: Prog) → 'a'|'b'` where `Prog = { pts, ms, done }`: higher `pts`; tie → lower `ms`; full tie → `'a'`.
  - `SD_LOGIC.pair(players: P[], history: string[][], rand) → [string, string|'bot'][]` where `P = { id, wins, pts, gone? }`, `history` = earlier pairs. Round 1 (empty history): shuffle. Later: sort by wins desc, pts desc; greedily pair each with the next unpaired player not met before (fall back to next unpaired). Odd: the lowest-ranked unpaired player gets `'bot'`, and a player who had the bot last round doesn't get it again if avoidable. Skip `gone`.
  - `SD_LOGIC.botPlan(seed, level, nEq) → { ms: number, ok: boolean }[]` per step: think time 4000–8000 ms (`one`/`two`), 5000–10000 (`both`/`brackets`); 15% of steps wrong.
- [ ] **Step 1: Write the failing tests:**
  - `score.test.js`: `stepPoints(0,true) === 150`, `stepPoints(5000,true) === 125`, `stepPoints(12000,true) === 100`, `stepPoints(1000,false) === 0`; `matchWinner({pts:500,ms:9},{pts:400,ms:1}) === 'a'`; `matchWinner({pts:400,ms:9},{pts:400,ms:5}) === 'b'`.
  - `pair.test.js`: 7 players → 4 pairs, exactly one with `'bot'`, every id once; with history containing `['a','b']` and a,b,c,d sorted a>b>c>d, result pairs a–c and b–d; players with `gone:true` never appear; the player who had `'bot'` last round doesn't get it with 5 players; same rand seed → same pairs.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `"Equation Showdown: scoring and Swiss pairing"`

### Task 4: Network layer, rules and config

**Files:**
- Create: `showdown/net.js`, `showdown/database.rules.json`, `showdown/test/net.test.js`
- Modify: `config.js` (add `firebase: null, // Equation Showdown: paste the firebaseConfig object here`)

**Interfaces:**
- Produces `SD_NET.open({ backend: 'firebase'|'local', config? }) → Promise<Net>`, where `Net`:
  - `uid: string` (Firebase anonymous uid, persisted by Firebase; local: a random id kept in `sessionStorage['sd.uid']` per tab).
  - `createRoom(pin: string, room: object) → Promise<boolean>` (false if the PIN exists). Room shape: `{ host, created, settings: {rounds, eqs, level}, phase: 'lobby'|'play'|'between'|'over', round: 0, players: {}, matches: {}, progress: {} }`.
  - `watch(pin, cb: (room|null) => void) → unwatch()`.
  - `setRoom(pin, path: string, value)` (host-only paths: `phase`, `round`, `settings`, `matches/<r>`, `players/<id>/wins|pts|gone` — the host tallies; note in the Firebase rules the host can write the whole room).
  - `setMine(pin, path: 'players'|'progress/<r>', value)` writes `<path>/<uid>`.
  - `removeRoom(pin)`, `clearOld(now)` (deletes rooms with `created < now - 86400000`; Firebase: query `orderByChild('created').endAt(...)` isn't allowed without list read, so the host keeps a list of PINs it created in `localStorage['sd.mine']` and clears those).
  - Firebase backend: `firebase.initializeApp(config)`, `auth().signInAnonymously()`, `database().ref('rooms/'+pin)`; `onDisconnect` on `players/<uid>/on` set to `false`, set `true` on connect.
  - Local backend: room JSON in `localStorage['sd.room.'+pin]`, changes broadcast on `BroadcastChannel('sd')`; same `on` flag via a 3 s heartbeat (`at` timestamp; `on` = seen in last 8 s).
- `database.rules.json`: exactly the rules in the Firebase setup prompt (rooms/$pin read with auth; write by host, by anyone when new, or delete when older than a day; players/$uid and progress/$round/$uid writable by that uid).
- [ ] **Step 1: Write the failing test** `net.test.js` for the local backend in Node with stubbed `localStorage` (Map-backed) and `BroadcastChannel` (from `node:worker_threads`, available globally in Node 22): `createRoom` twice with the same PIN → second is false; `setMine('players', {...})` appears under `players/<uid>` in `watch`; a second `Net` with the same `sessionStorage` uid sees its own entry again (rejoin); `removeRoom` → watcher gets `null`.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS.
- [ ] **Step 5:** Validate the rules file parses: `node -e "JSON.parse(require('fs').readFileSync('showdown/database.rules.json'))"` → no output.
- [ ] **Step 6: Commit** `"Equation Showdown: network layer (Firebase and local) and rules"`

### Task 5: Student page

**Files:**
- Create: `showdown.html`, `showdown/play.js`, `showdown/showdown.css`

**Interfaces:**
- Consumes: `SD_LOGIC` (Tasks 1–3), `SD_NET` (Task 4), `SFA.sync.me` (signed-in student: `{ sid, name }`), `SFA_AVATAR.myLook()`, `SFA_AVATAR.svg(look, {size})`, `SFA_ALG.Scale(host, opt)` and `SFA_ALG.play(sc, S, op, v, dec, Hk)` for the animation, `SFA.store` for XP.
- Page script order: `config.js`, `sfa-kit.js`, `sfa-sync.js`, `sfa-account.js`, `sfa-avatar.js`, `sfa-algebra.js`, Firebase compat (only when `SFA_CONFIG.firebase` and not `?local`), `showdown/logic.js`, `showdown/net.js`, then `showdown/play.js` or `showdown/host.js` (`?host`).
- Behaviour (copy is exact):
  - Join screen: "Game PIN" input (6 digits, numeric keypad) and "Join" button. Not signed in: "Sign in with your arcade code first, so your avatar comes too." with the existing sign-in strip (`#sfaAccount`). Wrong PIN: "No game with that PIN. Check the board." Game over: "That game has finished."
  - Display name: first name + last initial from `SFA.sync.me.name` (roster "Last, First Middle").
  - On join: `setMine('players', { n, look, on: true, at })`. Remember `sessionStorage['sd.pin']` and rejoin automatically on reload.
  - Lobby: "You're in! Watch the board." with their avatar.
  - Match: header with both avatars, names, progress (equation i of n, step) and points, live from `progress/<round>/<opponentId>` (`'bot'` reads `progress/<round>/bot-<myId>`, written by the host). Below: the scale (`Scale`), the lines of working, and the `choices` buttons.
    - Right: disable buttons, `play` the move on the scale, add the line, `+N` popup, write progress `{ eq, step, pts, ms, wrong, done:false, at }`.
    - Wrong: show the move's hint, buttons locked `LOCK_MS` with a countdown, then play `rightMoves(S)[0]`.
    - Solved: "x = 4. Check: 3(4) + 2 = 14 ✓" (via `SFA_ALG.subst`), clean bonus if no wrong choice in that equation, then the next equation after 1.5 s.
    - All equations done: `done: true`, "Finished! Waiting for <name>." then the result when the round ends: "You won!" / "Close one. <name> won this time."
  - Between rounds: "Round r of R done. You're in place p." Over: final place and "Thanks for playing!"
  - XP: at game end, if signed in, add `round(totalPts / 20)` (cap 150) to the `g99` profile like `heroAdd` in `sfa-lesson.js` (`P.xp += amt`, `P.got['q'+roomCreated] = amt`, `SFA.store.set('g99', P)`, then `SFA.sync.report('g99', P, summary)` with `tickets: min(9999, P.xp)`), once per game.
- [ ] **Step 1:** Build the page and `play.js`. Manual check with `?local`: open `showdown.html?local` in Playwright, stub a signed-in student by setting `SFA.store` `sync.cred` is not possible offline, so `?local` also accepts `&name=Test%20S` to skip sign-in (local backend only).
- [ ] **Step 2: Verify** with a Playwright script in the scratchpad: create a room via the local backend in a host-less tab (`SD_NET` directly), join from a student tab, push `phase:'play'` with a match vs `'bot'`, click right choices through 3 equations; expect `progress/1/<uid>.done === true` and points ≥ 3 × 2 × 100. Take a screenshot at 390×844 and at 1280×800 and look at both (screenshots stay in the scratchpad).
- [ ] **Step 3: Commit** `"Equation Showdown: student page"`

### Task 6: Host page

**Files:**
- Create: `showdown/host.js`
- Modify: `showdown/showdown.css`

**Interfaces:**
- Consumes: `SD_LOGIC.pair`, `matchWinner`, `botPlan`, `makeEquations`; `SD_NET`; teacher PIN check `'h' + SFA.fnv('sfa-teacher|' + v).toString(16) === SFA_CONFIG.teacherPin` (as `sfa-kit.js` does; reuse `sessionStorage['sfa.teacher.ok']`).
- Produces: room `matches/<r> = { <matchId>: { a, b, seed } }` where `b` may be `'bot'`; `progress/<r>/bot-<aId>` written by the host from `botPlan` timings.
- Behaviour (copy is exact):
  - Teacher PIN gate, then settings: "Rounds" (1–8, default 3), "Equations per match" (1–5, default 3), "Level" (One-step, Two-step, x on both sides, Brackets, Mixed; default Two-step). "Create game".
  - Create: random 6-digit PIN (retry if taken), `clearOld`, remember `sessionStorage['sd.hostPin']`, add the PIN to `localStorage['sd.mine']`.
  - Lobby on the board: "Join at muck83.github.io/sandy-flats-arcade/showdown.html" with the PIN in very large digits and a QR code of the join URL with `?pin=<PIN>` (student page pre-fills it). Avatars appear as students join; a count "n players". "Start" (needs ≥ 1 player).
  - Start round: `pair(...)` over players with `on` true, seed per match from `rng`, write `matches/<r>`, `phase:'play'`.
  - Play view: one card per match: avatars, names, equation progress dots, points; a "Done" tick. "End round" button. The round ends automatically when every match is `done`.
  - End round: `matchWinner` per match (bot uses its progress), update `players/<id>/wins` and `pts` (host-written), `phase:'between'` (or `'over'` after the last round).
  - Between: standings table (place, avatar, name, wins, points), "Next round" button.
  - Over: podium for the top three (2nd, 1st, 3rd layout), full standings below, "End game" (removes the room, clears `sd.hostPin`).
  - Host reload: if `sd.hostPin` is set and the room's `host === uid`, re-attach and show the current phase.
- [ ] **Step 1:** Implement.
- [ ] **Step 2: Verify** with Playwright in the scratchpad: host tab with `?host&local` (pre-set `sfa.teacher.ok`), 3 student tabs `?local&name=...` joining by PIN; run 2 rounds with the students clicking right/wrong choices; check round 2 pairs the two round-1 winners, the third plays the bot in one round, standings update, the podium shows, "End game" leaves no `sd.room.*` key. Reload the host tab mid-round 2 and confirm it re-attaches. Screenshots at 1280×800 for the board, looked at, kept in the scratchpad.
- [ ] **Step 3: Commit** `"Equation Showdown: host board"`

### Task 7: Links, docs and full check

**Files:**
- Modify: `teacher.html` (link "Equation Showdown" to `showdown.html?host`), `README.md` (one line under the games), `SETUP.md` (a "Equation Showdown (Firebase)" section: what Firebase holds, where the config goes in `config.js`, that `showdown/database.rules.json` is the published rules, `?local` for testing).
- [ ] **Step 1:** Make the edits.
- [ ] **Step 2: Run** `node --test showdown/test/` → all PASS; re-run the Task 6 Playwright script including a student reload mid-match (Review Focus 1) → passes.
- [ ] **Step 3:** `git status` shows no screenshots or scratch files.
- [ ] **Step 4: Commit** `"Equation Showdown: teacher link and setup notes"` and push to `claude/amazing-volta-3war84`.

Firebase itself is checked once the teacher sends the `firebaseConfig`: paste it into `config.js`, open the host and two students on the live site, play one round.
