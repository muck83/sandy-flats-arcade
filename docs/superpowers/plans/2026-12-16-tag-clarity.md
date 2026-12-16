# Tag team clarity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Students in Tag team see how the mode works, which fighter is theirs, and their Tag bar filling.

**Architecture:** Display only. Pure text helpers in `fighters/ui.js` (tested in Node); the phone view `teamMatchView` in `fighters/play.js` uses them; the team stage in `fighters/rig.js` draws a "YOU" marker; the board (`fighters/host.js`) adds one reminder line in Tag team rounds.

**Tech Stack:** Plain ES5 browser JS, canvas rig, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-16-tag-clarity-design.md`

## Global Constraints

- No change to `fighters/team.js` rules or `fighters/logic.js` damage; the full suite `node --test fighters/test/*.test.js showdown/test/*.test.js` passes after every task.
- Student-facing copy exactly as in the spec; British spelling; no em dashes.
- Readable at 390 px (no horizontal scroll) and 1366 px; reduced motion: no animation, a steady highlight instead.
- Changed scripts and stylesheets get the next unused `?v=` letter (`20261216` + letter) in `fighters.html`.
- Screenshots and scratch scripts only in `/tmp/claude-0/s/498586892945/scratchpad/tag-clarity/`.
- Commits end with the session's attribution lines; no model names.

## Review Focus

1. A student with a bot partner (odd class size): the card and pill name the bot, not "undefined".
2. A student who tags out and back in: the "YOU" marker follows them to the bench row and back.
3. Reload mid-round: the card shows only before the bell; after it, the pill, bar and marker are right at once.
4. A long fighter or partner name at 390 px: no overflow.
5. The bar on the phone matches the stage's bar notch for notch (both read `sim.bar[mySide]`).

---

### Task 1: The phone, the stage marker and the board line

**Files:**
- Modify: `fighters/ui.js` (new `UI.tagHowTo`, `UI.tagRole`, `UI.tagBar`)
- Modify: `fighters/play.js` (`teamMatchView`: card before the bell, `setRole`, phone bar)
- Modify: `fighters/rig.js` (team stage: `you(side, idx)` marker; `teamDirector` exposes it)
- Modify: `fighters/host.js` (one reminder line on the board during Tag team rounds)
- Modify: `fighters/fighters.css`, `fighters/host.css` if needed, `fighters.html` (`?v=`)
- Test: `fighters/test/ui.test.js`, `fighters/test/teamstage.test.js` or the existing team-stage test file

**Interfaces:**
- `UI.tagHowTo(partner) -> string[]`: the spec's three lines, `<partner>` filled in (plain text; the view escapes it).
- `UI.tagRole(role, fighterName) -> string`: role `'on'` → "You're fighting as <Fighter>. Answer to hit."; `'bench'` → "You're on the bench. Right answers fill the Tag bar."; `'tq'` → "Tag team question!".
- `UI.tagBar(n) -> { notches: [bool x5], full: boolean, text: string }`: text "Tag bar" below 5, "Full! Press Tag Team!" at 5; n clamped 0..5.
- Team stage: `stage.you(side, idx)` marks that member; drawn above them wherever they stand (fighting, or on the bench row), in the team colour, label "YOU". `null` hides it. Called once by `teamMatchView` with the student's own side and index (after the flip, so it is on the left).

- [ ] **Step 1: Failing tests.** ui.test.js: `tagHowTo('Ana')` deep-equals the three spec lines with "Ana"; `tagRole('on','Kes')`, `tagRole('bench')`, `tagRole('tq')` give the exact spec strings; `tagBar(3)` has 3 true notches, `full` false, text "Tag bar"; `tagBar(7)` is full with "Full! Press Tag Team!"; `tagBar(-1)` has 0 notches; no string contains "—". Stage test (Node stand-in stage, as the existing team stage tests do): after `you('A', 1)` and a tag that swaps A's fighters, the marker's member is still A's index 1 and its position follows that member.
- [ ] **Step 2: Run** them; expected FAIL.
- [ ] **Step 3: Implement** the helpers; then the view: the card replaces the "Get ready" text in `#ffQ` while `t < 0` (and after a reload before the bell); the pill uses `UI.tagRole` with the student's fighter name; a `#ffTagBar` row of 5 notches sits between the pill and the question, updated in `tick()` from `s.bar[mySide]`, with a `full` class; the Tag Team! button keeps its glow (reduced motion: steady highlight, already the case). Then the stage marker and the board line ("Bench answers fill the Tag bar. Full bar: Tag Team!") shown only in Tag team rounds. Bump `?v=`.
- [ ] **Step 4: Run** the full suite; expected PASS. Browser check with `?local` (serve the worktree with `python3 -m http.server 8862`, stop it after): a Tag team round with 3 students (so one has Bob as partner) and the board; screenshots at 390 px and 1366 px before the bell (card), fighting, on the bench (bar filling), full bar, and after a tag (marker follows); reduced motion; 0 page errors. Then run the regression harness `node /tmp/claude-0/s/498586892945/scratchpad/t11/run.js /home/user/sf-tag <port> tag`; expected "fails 0 errors 0".
- [ ] **Step 5: Commit** ("Integer Fighters: make Tag team clear on the phone and the board") and push `claude/tag-clarity`.
