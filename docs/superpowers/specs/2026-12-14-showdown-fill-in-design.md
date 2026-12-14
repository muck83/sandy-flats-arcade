# Equation Showdown: harder "fill in" mode

## Intent
A harder Showdown mode for Grade 8. Students still pick the next step, but they must then carry it out:
they fill in the numbers of the new equation before the balance scale animates it. It checks that they
can do the step, not only choose it.

## Approaches
1. **Pick the step, then fill in the numbers** (chosen). After a right step the student sees the shape of
   the new equation with a box for every number, e.g. `□x = □`. Quick on a phone, no parsing doubts. The
   shape (the signs and where x is) gives a little away.
2. Pick the step, then type the whole equation. Harder, but typing x, = and minus signs on a phone is slow,
   and many forms (`8 = 2x`, `2x=8.0`) must be accepted.
3. No buttons; type each new equation and the game works out the step. Hardest, but with x on both sides
   there are many valid routes and a wrong line gives a weak hint.

The teacher chose 1.

## Design
- **Setting.** The board's create screen gets a Mode choice: *Standard* or *Harder: fill in the numbers*.
  Stored as `settings.mode` (`'std'` or `'fill'`; missing means `'std'`). The lobby and board show the mode.
- **The template.** Built from the new state's terms in order, as `side()` in `sfa-algebra.js` prints
  them: signs and brackets are shown as text; every number is a box: each constant, each x coefficient,
  each bracket multiplier and each number inside a bracket. An empty side is one box (0).
- **Answers.** Boxes take whole numbers 0 and up (the sign is shown outside the box). An x coefficient or
  bracket multiplier box left empty counts as 1; typing 1 is right too.
- **Flow.** Right step: step points as now, then the template appears under the equation. Check: wrong
  boxes turn red, the hint names the step ("Check the red boxes. You did: Subtract 3 from both sides."),
  and it counts as a mistake (no clean bonus). After a second wrong check the right numbers are shown,
  and the scale plays after a short pause. A wrong step: as now, the right step is shown after the lock,
  then the student fills that in.
- **Points.** Fill-in points use the same rule as a step: `stepPoints(ms, firstTry)`, timed from when the
  boxes appear. So a perfect step is worth up to 300 in fill mode.
- **Balance Bot.** In fill mode each bot step also gets a fill time (4 to 9 s) and an 85% first-try rate,
  scored the same way, so the bot stays a fair opponent. Standard mode is unchanged.
- **Reload.** Progress is saved before the fill, so a reload mid-fill offers the step choice again.

## Left to the builder
Box sizes and styling; keyboard (Enter checks, numeric keypad on phones via `inputmode="numeric"`).
