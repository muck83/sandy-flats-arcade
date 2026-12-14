# Showdown fill-in mode Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** A "Harder: fill in the numbers" mode for Equation Showdown.
**Architecture:** Pure template/check/bot logic in `showdown/logic.js` (tested in Node); UI in `play.js`; setting in `host.js`.
**Tech Stack:** Plain JS, `node --test`. **Spec:** `docs/superpowers/specs/2026-12-14-showdown-fill-in-design.md`

## Global Constraints
- British spelling, no em dashes in student-facing text. Standard mode behaves exactly as before.
- Tests: `node --test showdown/test/*.test.js`.

## Review Focus
- Template order must match what `ALG.eqHtml` shows for the same state (terms and brackets).
- Negative leading terms and negative bracket multipliers: sign outside, box holds the absolute value.
- Empty side shows a 0 box.
- Bot plans in standard mode must not change (same RNG sequence).
- Reload mid-fill must not leave the student with no buttons.

### Task 1: `L.template(S)` and `L.checkFill(S, answers)` (`showdown/logic.js`, test `showdown/test/fill.test.js`)
- `template(S) -> [{t:'s', s:string} | {t:'b', v:int, one:bool}]`; joining `s` with boxes replaced by their value (with `one` boxes of value 1 printed empty) equals `ALG.eqTxt(S)`.
- `checkFill(S, answers:string[]) -> bool[]` per box; `''` is 1 for `one` boxes; trims spaces; non-numbers wrong.
- Tests: `2x − 6 = 0`, `−3x + 4 = 10`, `3(x + 2) = 2x + 11`, `−2(x − 1) = 8`, `x = 5`, a whole-generator round-trip over every right move.

### Task 2: `L.botPlan(seed, level, n, mode)` (same files, test in `fill.test.js`)
- `mode === 'fill'`: each step also has `fms` (4000–9000) and `fok` (r() >= 0.15), drawn after the step's existing draws. Standard plans unchanged (deep-equal to the 3-argument call).
- `host.js` runBots adds `stepPoints(fms, fok)` and the fill time to the delay in fill mode.

### Task 3: UI
- `host.js`: Mode select `#sm` (std/fill) saved to `settings.mode`; the mode shown in the lobby and board.
- `play.js`: after a right (or revealed) step in fill mode, render the template with `<input inputmode="numeric">` boxes and a Check button; flow and points as in the spec.
- `showdown.css`: box styles. Bump `?v=` in `showdown.html`.
- Check with Playwright on `?local` (host + two students), at 1280 and 390 wide.
