# Plan: building out Grades 2–10 completely

**Goal:** every topic from Grade 2 to Grade 10 gets an adaptive lesson, Practice to 100 skills and whiteboard worked examples. Each is built on virtual manipulatives that make the maths visible, link every move to the symbols, and lead students from understanding to fluency.

## Where we are (5 December 2026)

| | Lessons | Practice to 100 |
|---|---|---|
| Grade 2–3 | 46 (the whole continuum) | 4 modules, 48 skills |
| Grades 4–10 | 1 flagship each | 1 module each, 69 skills |
| Grade 10 rational functions | 3 | 3 modules, 32 skills |

There are **22 manipulatives** so far (the three rational functions tools are the graph explorer, factor chips and the LCD solver):
- base-ten blocks, open number line and vertical number line
- bar model, arrays, fraction strips and fraction number line
- balance, clock, money, ruler, geoboard and graphs
- split-each-part, common-unit ruler and double number line with ratio table
- two-colour counters, coordinate grid, algebra tiles and right triangle

## What "complete" means

A curriculum map per grade, like `curriculum/grade2-3/CURRICULUM-MAP.md`, built from CCSS and the AISR pacing guides.

| Grade | Course | Estimated modules |
|---|---|---|
| 4 | Grade 4 | about 20 |
| 5 | Grade 5 | about 20 |
| 6 | Grade 6 | about 20 |
| 7 | Grade 7 | about 18 |
| 8 | Grade 8 | about 18 |
| 9 | Integrated Math I | about 20 |
| 10 | Integrated Math II, plus the rational functions unit | about 20 |

That's about **136 new lessons**, plus Practice to 100 for the **42 Grade 2–3 lessons** that don't have it yet. Each module gets 6–12 practice skills, so roughly 1,500 skills in total, each with a whiteboard example.

## The manipulative library

The core of the plan is one library of first-class tools, shared across grades. Every tool follows the same contract (`FLAGSHIP-BRIEF.md`):
- every move writes the matching symbols live;
- `state()` so the validator can check every task;
- a still picture for practice and whiteboards;
- keyboard and screen-reader access;
- 44 px touch targets;
- no scrolling on a phone.

New tools, roughly in the order they're needed:

| Tool | Used for |
|---|---|
| Place-value disks and chart (to millions and thousandths) | G4–5 multi-digit operations, decimals |
| Area model / partial products builder | G3–5 multiplication, division; G9–10 polynomials |
| Decimal grid and decimal number line | G4–6 decimals, percents |
| Unit-cube builder (layers, volume) | G5 volume, G6–7 surface area |
| Protractor and angle builder | G4 angles, G7–8 angle relationships |
| Line plots, dot plots, histograms, box plots | G4–7 data, G6 statistics |
| Probability simulator (spinners, dice, trials) | G7 probability |
| Transformation tool (translate, reflect, rotate, dilate) | G8 geometry, Math I–II congruence and similarity |
| Function machine with input–output table | G8 functions, Math I |
| Scatter plot with movable line of fit | G8 bivariate data, Math I |
| Exponent and scientific-notation slider | G8 exponents |
| Systems view (two lines, intersection) | G8, Math I |
| Parabola explorer (vertex, factored, standard forms) | Math II quadratics |
| Sequence builder (arithmetic and geometric patterns) | Math I sequences, exponential growth |
| Net folder (3D from 2D) | G6 surface area, G7 cross-sections |

Existing tools get upgraded rather than replaced. For example, algebra tiles extend to x² tiles for factoring, and the coordinate grid gets a function mode.

## Build principles

These come from `MANIPULATIVES-RESEARCH.md` and from your play-testing.

1. **Representations in order: concrete → visual → symbolic.** The model comes back after a mistake.
2. **Model on request:** "👀 Show me a picture" on every independent question. Help used doesn't count as independent work.
3. **Wrong answers are diagnosed.** They're read as named misconceptions, then followed by a probe, a short lesson and a fresh question.
4. **Worked examples fade:** a full example, then a partly finished one, then the student finishes it. Where the research supports it, include incorrect examples to critique.
5. **Spaced and interleaved practice.** Mixed reviews pull in earlier skills, and check-backs come a week later.
6. **Every module is checked automatically** (answers, tags, tips, levels, phone fit) **and by a person** (screenshots plus a teacher play-test checklist).

## Phases

Each module is one helper build: about 40 minutes and about 400k tokens. That includes the lesson, practice and whiteboards, and the automated checks. About seven builders can run in parallel.

| Phase | Work | Builds | New tools |
|---|---|---|---|
| **0. Foundations** | Curriculum maps for G4–10 (CCSS plus AISR pacing; IXL crosswalk where available); research briefs per strand; practice-runner upgrades (model on request in practice, the lesson ↔ practice links, spaced review); play-test checklist | — | — |
| **1. Grade 2–3 practice** | Practice to 100 for the 42 remaining lessons | 42 (6 batches) | none |
| **2. Grades 4–5** | Full maps: multi-digit operations, fractions, decimals, measurement, geometry, data | about 40 | place-value disks, area model, decimal grid, unit cubes, protractor, line plots |
| **3. Grades 6–8** | Ratios, number system, expressions and equations, geometry, statistics and probability, functions | about 56 | dot plots, histograms and box plots; probability simulator; transformations; function machine; scatter plot; exponents; systems; nets |
| **4. Integrated Math I–II** | Linear and exponential functions, systems, statistics, congruence and similarity, quadratics, polynomials, probability, rational functions | about 40 | parabola explorer, sequence builder, upgraded algebra tiles |
| **5. Finish** | Kokoro narration for every new lesson (offline, no quota); real-device and VoiceOver testing; pilot backend (shared storage); teacher guides per grade | — | — |

**Order of work:** strand by strand, following a progression across grades (for example fractions G3 → G4 → G5 → G6 ratios). That way each tool is built once, with its full range, and reused. Grade-by-grade building would mean revisiting tools several times.

## Quality gates (every module, before merge)
- `validate.js` (lesson) and `validate-practice.js` (practice) pass.
- Walks in all modes at 1366x768, 820x1180 and 390x844: no errors, no stuck screens, no scrolling.
- A walk aimed at each misconception tag (G23_TAG). Any path that can't be walked is listed.
- I review screenshots: the drawings are clear, the answer is never given away, and the tone suits the age.
- Teacher play-test checklist:
  - Is there a model on request on every symbol-only question?
  - Can a double-click skip a question?
  - Is the wording right for the age?

## Decisions needed
1. **Curriculum source:** CCSS plus the AISR pacing guides? And which Integrated Math sequence for Grades 9–10: your textbook's (which one?) or the CCSS Integrated Pathway?
2. **Order:** strand by strand across grades (recommended), or finish one grade at a time?
3. **Narration budget:** settled. Lessons are voiced offline with Kokoro, at no cost, into the two audio repositories (`sandy-flats-audio-g2-5`, `sandy-flats-audio-g6-10`), which have room for the full build-out.
4. **Lesson ↔ practice links:** the four decisions in `../grade2-3/PRACTICE-LINKS.md`.
5. **Pilot:** which teachers and classes test first, and when do we need shared storage (real accounts) instead of browser-only?
