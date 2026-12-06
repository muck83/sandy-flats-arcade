# What's next (keep this file up to date at the end of every session)

**Last updated:** 5 December 2026.

## Done
- **Grades 2–3:** all 46 lesson modules on the curriculum map. Practice to 100 for 4 of them: sub-2d (13 skills), add-2d (12), pv-bundle (8) and sub-1000 (15).
- **Grades 4–10:** one flagship each, with practice and whiteboards. Each has its own manipulative (overview in `curriculum/k10/README.md`).
  - G4: equivalent and comparing fractions (fsplit)
  - G5: adding and subtracting fractions (funit)
  - G6: ratios (dnl)
  - G7: integers (counters)
  - G8: slope (cgrid)
  - G9: linear equations (algtiles)
  - G10: right-triangle trigonometry (rtri)
- **Grade 10 Integrated Math, rational functions:** all three modules, each with practice and whiteboards:
  - graphs (`g10-rat-graphs`, ratgraph): zoom table, a/h/k sliders, holes;
  - expressions (`g10-rat-expr`, ratexpr): factor chips that refuse to cancel terms, common-denominator builder;
  - equations (`g10-rat-eq`, rateq): LCD solver with a pinned excluded-values banner, intersection graph, rate bars.
- **Separation:** the platform lives in `k10/`, apart from the Grade 8 arcade and warm-ups. Old `g23*.html` links at the repository root redirect here.
- **Teacher dashboard:** a practice grid per module, demo classes DEMO2 to DEMO10, and help on request ("Show me a picture").
- **Double-click guard,** so a double-click can't answer the next question.
- **Student home as a gear machine** (6 Dec 2026, from the "Mastery Engine" design brief): `g23/gears.js` + `gears.css`. One gear per lesson in the student's grade, grouped by strand. Teeth are Practice to 100 skills (brass at 100). The centre is the lesson evidence level, and a practice score never fills it. Power runs along the `after` links, and untouched prerequisites don't slow anything. Tapping a gear shows its state, next step, lesson buttons and skill list. Assignments stay at the top. Still to do: use the same gears in the teacher view (practice next to understanding), and decide whether gear power should be shown to students.
- **Checks:** `g23/tools/check-all.sh` (with time limits per step). All 56 lessons and 149 practice skills pass.

## In progress
- Nothing is being built. The open pull request carries the rational functions modules, the move into `k10/`, the double-click guard and these docs. It waits for the teacher's OK to merge.

## Backlog, in order
1. **Spaced review in Practice to 100,** borrowing the Grade 8 warm-up's design (see the root `CLAUDE.md`):
   - Add a daily "quick review" of up to 2 questions from skills already at 70 or more, on gaps of 1, 3, 7, 14 and 30 days. A miss brings the skill back the next day.
   - Count a right answer as review for the skills it builds on (prerequisites from `G23_BUILT.after` and the practice `claims`).
   - Stuck rule: after 8 tries with the score not rising, offer the weakest prerequisite skill and flag it on the teacher grid.
   - All of this changes `g23/practice.js`, `g23/store.js` and `g23/dash.js`, so the lead does it, not a helper.
2. **Lesson ↔ practice links:** the four decisions in `curriculum/grade2-3/PRACTICE-LINKS.md` are waiting on the teacher. My suggestions:
   - practice counts as *retained* evidence only;
   - practice can be assigned with a target score;
   - students see recommendations;
   - no locks.
3. **Phase 1 of `curriculum/k10/BUILDOUT-PLAN.md`:** Practice to 100 for the remaining 42 Grade 2–3 lessons, in batches of about 7 helpers. Use the prompt below.
4. **Phase 0 for Grades 4–10:** curriculum maps per grade (CCSS plus the AISR pacing guides; ask the teacher which Integrated Math sequence they use), then research sections per strand.
5. **Phases 2–4:** full Grades 4–5, then 6–8, then Integrated Math I–II, built strand by strand with the new tools listed in the plan.
6. **Finish:**
   - narration (`g23/tools/narrate-all.sh` once the ElevenLabs quota resets on 30 Dec; older grades may stay on the browser voice);
   - real-device and VoiceOver passes;
   - a shared-storage pilot.

## Open questions for the teacher
- Which Integrated Math textbook or sequence for Grades 9–10?
- Strand-by-strand or grade-by-grade build order (strand-by-strand recommended)?
- ElevenLabs plan for about 136 more lessons.
- The four lesson↔practice decisions.
- The pilot: which classes, and when real accounts are needed.

## Helper prompt: Practice to 100 for an existing Grade 2–3 lesson
> Repo /home/user/sandy-flats-arcade (K–10 platform in `k10/`). Build Practice to 100 for the existing module `<id>` (read `k10/g23/modules/<id>.js` for its claims and misconception tags). Follow `k10/curriculum/k10/FLAGSHIP-BRIEF.md`, practice sections only, and copy the pattern of `k10/g23/practice/sub-2d/`.
>
> Steps:
> 1. Add 6–12 skills plus a mixed review to `G23_PRACTICE` in `k10/g23/catalog.js`, using the Edit tool, under a new marker for this module.
> 2. Only create files in `k10/g23/practice/<id>/`. No commits.
>
> Verify:
> - `node k10/g23/tools/validate-practice.js <id> 1500` passes;
> - a browser run of every skill at 1366x768 and 390x844 (via `k10/g23/tools/serve.js`) shows no errors and no scrolling.
>
> Report the skills, levels, tags and whiteboards.

## Helper prompt: a new lesson module (Grades 4–10)
> Build `<id>` ("<title>", <standards>): the lesson, Practice to 100 and whiteboards. Follow `k10/curriculum/k10/FLAGSHIP-BRIEF.md` exactly, plus the research section for this topic (write one first if it is missing). The catalog entry: add a `G23_BUILT` line and a practice marker (the lead does this first). Pick a demo class and student ids for the grade, a port, and a scratch folder.
