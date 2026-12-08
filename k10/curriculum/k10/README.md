# Grades 2–10: flagships, Practice to 100 and whiteboards

Each grade from 2 to 10 has one **flagship** adaptive lesson, a set of **Practice to 100** skills, and a **whiteboard** worked example for every practice skill. Grades 2–3 also have the full continuum of 46 lessons (see `curriculum/grade2-3/`).

| Grade | Flagship (module id) | Standard | Manipulatives | Practice skills |
|---|---|---|---|---|
| 2 | Subtracting two-digit numbers (`sub-2d`), Adding two-digit numbers (`add-2d`), Bundles of ten (`pv-bundle`) | 2.NBT | base-ten blocks, open number line, bar model | 13 + 12 + 8 |
| 3 | Subtracting within 1,000 (`sub-1000`) | 3.NBT.2 | blocks, number line | 15 |
| 4 | Equivalent and comparing fractions (`g4-frac-equiv`) | 4.NF.1–2 | **split each part into n** (`fsplit.js`): strip, area model and number line linked to the equation | 10 |
| 5 | Adding and subtracting fractions (`g5-frac-add`) | 5.NF.1–2 | **common-unit ruler** (`funit.js`) that snaps only when the unit fits | 10 |
| 6 | Ratios and rates (`g6-ratios`) | 6.RP.1–3 | tape diagram, **double number line** and **ratio table with graph** (`dnl.js`) | 11 |
| 7 | Adding and subtracting integers (`g7-integers`) | 7.NS.1 | thermometer (`vline.js`), **two-colour counters with zero pairs and linked arrows** (`counters.js`) | 9 |
| 8 | Slope and linear equations (`g8-slope`) | 8.EE.5–6, 8.F.3–4 | **coordinate grid** (`cgrid.js`): m and b sliders, slope triangles that stay similar, plotting points | 10 |
| 9 | Solving linear equations (`g9-equations`) | A.REI.1, A.REI.3 | balance (meaning of =), **algebra tiles** (`algtiles.js`) where every move writes a justified line | 10 |
| 10 | Right-triangle trigonometry (`g10-trig`) | G.SRT.6–8 | **right triangle** (`rtri.js`): dilation slider, angle relabelling, a built-in trig table | 9 |
| 10 (Integrated Math) | Graphs of rational functions (`g10-rat-graphs`) | F-IF.7d, F-BF.3 | **graph explorer** (`ratgraph.js`): zoom table, a/h/k sliders, hole viewer | 10 |
| 10 (Integrated Math) | Rational expressions (`g10-rat-expr`) | A-APR.6–7 | **factor chips and common-denominator builder** (`ratexpr.js`) | 11 |
| 10 (Integrated Math) | Solving rational equations (`g10-rat-eq`) | A-REI.2 | **LCD solver, intersection graph and rate bars** (`rateq.js`) | 11 |

In total there are **149 practice skills** across 14 modules.

## How it was built
- **The research:** `MANIPULATIVES-RESEARCH.md`. It covers, for each grade, the representations and the order to introduce them, the misconceptions to detect, the practice sequence and the whiteboard approach. *Spot-check its What Works Clearinghouse URLs and journal DOIs before sharing it: web access to those sites was blocked while it was written.*
- **The build rules** given to each grade: `FLAGSHIP-BRIEF.md`.
- **How lessons and practice should talk to each other:** `../grade2-3/PRACTICE-LINKS.md`. It is a proposal with four decisions still open.

## Try it
- **Student:** open `g23.html` and type a class code from `DEMO2` to `DEMO10`.
  - DEMO2 and DEMO3 have invented students with history.
  - DEMO4 to DEMO10 have three empty students each.
  - The home page shows the grade's Practice to 100 card.
- **Teacher:** open `g23-teach.html`.
  - **Classes** → a class shows the understanding grid and, below it, the Practice to 100 grid.
  - **Curriculum** lists every flagship.
- Grade 6 and up get a calmer look automatically.

## Checks
- Run `sh g23/tools/check-all.sh` from `k10/` for everything at once.
- `node g23/tools/validate.js <module>` re-derives every lesson answer. All 56 modules pass.
- `node g23/tools/validate-practice.js` generates questions for every practice skill at every level. It checks answers, misconception tags and tips, choices, dial fit, repeats, and the whiteboard examples. All 117 skills pass.
- `node g23/tools/walk.js <module> <mode> <out> <student id>` plays a lesson in a real browser, including signed answers. It was run for every flagship in adaptive and introduce at 1366x768, and adaptive at 390x844. Every run had no errors, no stuck screens and no scrolling.

## Not done yet
- **Narration:** every built lesson is voiced offline with Kokoro (`g23/tools/narrate.py`; see "Narration" in `k10/CLAUDE.md`). Practice and whiteboards still use the browser voice.
- **Real devices and screen readers:** testing on a real iPad and phone, and with VoiceOver.
- **A few wrong-answer paths are checked only by the validator, not played in a browser:**
  - Grade 4: gap-thinking and different-wholes
  - Grade 6: divide-wrong-way and unit-rate-unit-missing
  - Grade 9: neg-coefficient
  - Grade 10 rational graphs: hole-as-asymptote
- **Grade 8:** the slope triangle's drag handles. The tests used the buttons.
- **The lesson-to-practice links** in `PRACTICE-LINKS.md`, waiting on decisions.
