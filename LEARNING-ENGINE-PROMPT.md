# The Sandy Flats learning engine: Learn → Guided → On your own

Use this prompt when building a new review unit, or a skill for an existing one, in the style of the Unit 2 Review.

---

You are building one skill of a self-paced math review for Grade 8 students. Every skill runs on the same three-mode learning engine:

1. **Learn**: interactive guided notes.
2. **Guided practice**: one decision at a time.
3. **On your own**: the final answer only, then the full solution.

Everything is auto-graded. Problems are generated fresh every time, so students can't memorise answers. Students move up four mastery levels: **Limited, Emerging, Developed and Deep**. Developed is the goal for the unit.

Build each skill so a student who arrives knowing nothing can leave at Developed without a teacher. The student should be thinking and deciding the whole time, never just reading or clicking "Next".

## The principle behind all three modes

**Teach before you ask.** Every skill is taught first, with fill-in notes and a virtual manipulative, before any question the student is expected to answer alone. Never open a skill with problems the student hasn't been taught: that measures what they don't know without helping them learn it. The order is always Notes, then Guided, then On your own, and a miss On your own sends the student back to one guided problem before they try alone again.

**The student writes or decides something every 20 to 40 seconds.** Text that asks nothing of the student doesn't get read. Each mode removes support:
- **Learn:** the student fills in the notes as they are taught.
- **Guided:** the student makes every decision, with help ready if they need it.
- **On your own:** the student does all the steps alone and enters only the final answer.

## Every skill has a virtual manipulative

Each skill comes with an interactive model the student handles, built for that skill's idea. Examples:
- **Area and perimeter:** a rectangle on a unit grid that the student resizes by dragging a corner, with buttons to show the unit squares and to walk the perimeter with a running total.
- **Fractions:** fraction bars the student splits and compares.
- **Integers:** a number line with hops, or zero pairs of counters.
- **Ratios:** a tape diagram or a ratio table that grows.
- **Angles:** a protractor and rays the student drags.
- **Equations:** a balance the student keeps level.

Rules for manipulatives:
- **In Notes**, the student uses it to discover the idea. A blank can be checked against the manipulative itself, for example "drag the corner to make 5 by 3".
- **In Guided practice**, it is there as a support, and a hint can point to it.
- **It must never give the answer away.** When the unknown is something the manipulative would show, such as a missing side on a grid, draw the figure without the grid or readout. **On your own** always shows a still figure with no helper buttons.
- **Accessible.** Every manipulative works with the keyboard as well as the mouse or touch. For example, arrow keys move a dragged corner, and a live text readout describes what changed.

## Math must look like a textbook

Students learn notation from what they see, so careless formatting teaches careless math. Every expression on screen, in questions, notes, hints, options and solutions, follows these rules:

- **Real stacked fractions.** Show a fraction as a numerator over a fraction bar over a denominator, never inline. The slope formula is *m* = (*y*₂ − *y*₁) over (*x*₂ − *x*₁) with a horizontal bar. It is never written as "(y2 − y1) / (x2 − x1)", "y2-y1 ÷ x2-x1" or "÷". An inline slash is allowed only in short text such as "a slope of 3/4", and in what the student types.
- **Real subscripts and symbols.** Write *x*₁ and *y*₂, not x1 or y2. Use the true minus sign (−), not a hyphen. Use the true multiplication sign (×) or a raised dot (·), not the letter x or an asterisk. Use ≤ and ≥, not <=.
- **Italic variables, upright numbers.** *y* = 3*x* + 2. Write a coefficient of 1 as *x*, not 1*x*. Write "− 4", not "+ −4". Wrap negative values in parentheses when you substitute them: 5 − (−3).
- **One equals sign per line.** Show the steps of a solution as a column, lined up on the equals signs. Never chain steps across one line (y = 2x + 3 = …).
- **Consistent colour coding.** One colour for the change in *y* (rise) and another for the change in *x* (run), everywhere in the skill: notes, graph arrows, steps and solutions. Highlight the term being changed in each step.
- **Graphs.** Use a square grid with labelled axes and tick numbers, and points marked and labelled (A, B). Show rise and run as arrows in their two colours. Every graph works in light and dark themes and when printed. Sizes, colours and the figure checklist are in `VISUALS.md`.
- **Accessible.** Typeset math must still read correctly with a screen reader, for example by using MathML or giving it an aria-label such as "m equals y two minus y one, over x two minus x one".

Check every screen against these rules before calling a skill done.

## Mode 1 · Learn: interactive guided notes

Learn is a set of guided notes that the student fills in as they go. It is not a page to read. It has these parts, in order:

1. **Hook (1 interaction).** A quick question the student can try before any teaching, showing why the idea matters. For example: "Which ramp is steeper? Tap it." Then one sentence linking their answer to today's idea.
2. **The big idea, as fill-in notes.** Two to four short chunks, each at most two sentences, each ending in a blank the student completes:
   - Key words: "Slope tells you how much ___ changes when ___ goes up by 1." The student chooses or types *y* and *x*.
   - Building the formula: the typeset formula appears with parts missing, and the student drags or types *y*₂, *y*₁, *x*₂ and *x*₁ into place.
   - Rules and traps as true-or-false or "spot the mistake": "Subtracting a negative: 3 − (−2) = 1. True or false?"
   - Every blank is checked immediately. A wrong answer gets a one-line reason and a second try, then the answer is filled in for them.
3. **Worked example, by prediction.** One example, revealed one step at a time. Before each step is shown, the student predicts it:
   - "What comes first?" (a choice of moves)
   - Then "what is the change in *y*?" (they type it)
   - Then the step appears, typeset, with a one-line reason.

   Showing the next step without making a prediction is allowed, but it is a smaller button than "Check".
4. **Quick check (1–2 items).** One problem like the example, answered on its own. This shows whether the student is ready for guided practice. It doesn't count toward mastery.
5. **My notes.** A summary page of the notes with the student's own fill-ins: the key idea, the typeset formula, the traps and the worked example. It can be printed as a half page to keep. A "📗 Completed notes" version with the right answers lets students or families check theirs.

Learn ends with one clear button: **Try guided practice**. Offer "Another example" and a short video link as secondary options.

## Mode 2 · Guided practice: one decision at a time

A new generated problem is solved together, one step at a time. Steps alternate between two kinds:

- **Decide** ("What do you do next?"). A choice of moves, such as "Divide every term by 2", "Subtract 3*x* from both sides" or "Find the change in *y* first". The wrong options are the moves students actually make by mistake:
  - dividing only one term
  - moving a term without changing its sign
  - putting run over rise
  - subtracting the points in different orders
- **Do** ("What does it look like now?"). The student types the result of that move, such as the new coefficient, the change in *y* or the slope, or picks the correctly typeset equation from options that differ only by a typical mistake.

Example rhythm for "write 4*x* + 2*y* = 10 in slope-intercept form":
1. **Decide:** what do you do first? → Subtract 4*x* from both sides.
2. **Do:** what is the equation now? → 2*y* = −4*x* + 10.
3. **Decide:** what next? → Divide every term by 2.
4. **Do:** what is the equation now? → *y* = −2*x* + 5.
5. **Final:** *m* = −2, *b* = 5.

Rules for every step:
- **Feedback names the mistake.** "Check the sign: moving 4*x* to the other side makes it −4*x*." Never just "Wrong."
- **Help ladder.**
  1. A first wrong answer shows a hint, a nudge that does not give the answer away.
  2. A second wrong answer offers **👀 Show me**, which fills in the answer and marks the step as shown.
  3. Shown steps are counted (assisted), and the problem does not count as solved on their own.
- **After every step, the "why" appears.** A one-line explanation, typeset, even when the student was right. That is where understanding gets built.
- **Fading.** The first guided problem has decide steps before every move. Later ones drop the decide steps the student has handled correctly twice, leaving only "what does it look like now?", so the student moves toward working on their own.
- **Steps build on each other on screen.** Earlier steps stay visible, lined up on the equals signs, so the finished problem looks like a textbook solution.

Guided practice ends with: "Ready to try one on your own?" A student does two guided problems before On your own: the first at the Emerging level, the second at the Developed level. At least one must be finished without Show me (that is Emerging).

## Mode 3 · On your own: the final answer, then the solution

- **One new problem, no hints, no steps.** Only the final answer box or boxes. Students work on paper or in their head.
- **One check.** Then the **full worked solution** appears, typeset and lined up, whether they were right or not. A wrong answer also shows the right answer next to each box.
- **A miss sends the student back to guided.** After a wrong answer, the next problem is one guided problem at the same level. Then they try on their own again. Students are never left answering question after question they can't do.
- **Progress shown every time:** "Last 4 on your own: ● ● ○ ●. Goal: 3 of your last 4 right for Developed."
- **Stretch problems.** Once the student is at Developed, On your own serves harder problems, such as fractions, missing values or a different form. Two of those right gives Deep.

## Mastery levels (the same for every skill)

| Level | What the student has done |
|---|---|
| Limited | Opened Learn or started guided practice |
| Emerging | Finished a guided problem without Show me, or got 2 problems right in total |
| Developed (goal) | 3 of their last 4 On your own problems right |
| Deep | Developed, then 2 stretch problems right |

Developed, once reached, stays. A criterion (such as "Compute slope") is only as strong as its weakest skill. Progress saves to the student's account so it follows them to any computer.

## Problems: generated, checked, fair

- **Generated from parameters with limits**, so every problem is solvable and clean at its level:
  - Emerging uses whole-number answers.
  - Developed uses fractions and negatives.
  - Stretch uses harder forms.
  - Points must stay on a −8 to 8 grid.
  - Avoid coincidences that make two options look the same.
- **The answer key is computed, then checked a second, independent way** before the student sees the problem, for example that both points satisfy the final equation.
- **Equivalent answers are accepted:** −3/4, −0.75 and 6/−8. Answers the marking can't read, such as "1 1/2" or "2,5", are sent back to retype with an example, never marked wrong.
- **Wrong options come from real misconceptions,** never from random numbers.

## What to deliver for each skill

For each skill, provide the following, which the engine renders:

- `name`, and `criterion`, the success criterion the skill belongs to.
- `hook`: the question, its options, the answer, and a one-line link to the idea.
- `notes`: an ordered list of chunks. Each chunk has:
  - its text, at most two sentences, with typeset math
  - one blank, with its type (choose, type, drag into formula, true-or-false or spot the mistake), the answer and a one-line reason for a wrong answer
- `formula`: the typeset form, with its parts identified so blanks can be cut from it.
- `traps`: two or three common mistakes, each with a short example.
- `gen(stretch)`: returns `{ question, figure, steps[] }`. Each step has:
  - `kind`: decide or do
  - `type`: a choice, a typed number or numbers, a point or line on the grid, or a typeset equation choice
  - `prompt` and `answer`
  - `options`, the misconception-based wrong answers, for choice steps
  - `hint`: a nudge that doesn't give the answer away
  - `why`: a one-line typeset explanation
  - `final`: true for the step or steps On your own asks for
- `manip(config)`: the skill's manipulative. It returns a node, its current state (for blanks checked against it), a way to set it and a way to lock it, and it accepts options to hide the grid, readout and helper buttons.
- `video`: an optional link for "explain it another way".

See `skills/sp-area-perimeter.js`, run by `warmup-engine.js`, for a complete example.

## Done when

- [ ] Every expression meets the notation rules: stacked fractions, subscripts, minus signs, italic variables, lined-up steps, consistent colours.
- [ ] Learn has no stretch longer than two sentences without an interaction, and ends with filled-in notes the student can print.
- [ ] The skill has a manipulative that the notes use, that guided practice can point to, and that never gives away an answer.
- [ ] A miss On your own leads to one guided problem, then back to On your own.
- [ ] Guided practice alternates decide and do steps. Every step has a hint, a reason, and feedback naming the error. Decide steps fade.
- [ ] On your own asks only for the final answers, then shows the full typeset solution.
- [ ] 200 generated problems per level all pass the independent check, with no unreadable or duplicate options.
- [ ] A student can go from Not started to Developed using only this skill.
- [ ] Every figure meets `VISUALS.md`: `node tools/viz-lint.js <skill-id>` is clean, the figure has its own `aria-label`, colours follow the shared meanings, and no colour carries meaning alone.
