# Grade 2–3 mathematics continuum

This folder holds a conceptual maths course for Grades 2 and 3. Teachers can assign it on its own, without a MAP pathway. It reuses the warm-up engine's ideas (teach before asking, one manipulative per idea, auto-graded, answers never given away), but changes the student experience for younger learners.

| File | What it is |
|---|---|
| `CURRICULUM-MAP.md` | **Step 1.** The proposed map: 43 modules in 7 strands, with every field the brief asks for. It's generated, so don't edit it directly. |
| `curriculum-map.json` | The same map as data, for the engine. |
| `build_map.py` | Builds both files above. It checks that every prerequisite exists, that there are no loops, and that every IXL skill maps to exactly one module. Run `python3 curriculum/grade2-3/build_map.py`. |
| `ixl_sections.py` | Maps each IXL catalog section and skill (by code only) to a module. |
| `MANIPULATIVES.md` | **Step 2.** The 14 shared manipulative components and what each must do. |
| `BUILD-PLAN.md` | How to build the remaining units with several agents: waves by the AISR calendar, the shared components still needed, dependencies and ready-to-use prompts. |
| `MODULE-BRIEF.md` | The contract every module agent follows, and the checks it must pass (validator, narration, walk tool in all four modes). |
| `DEMO-GUIDE.md` | A five-minute tour of the working prototype with the dummy class. |
| `CONTEXT-AISR.md` | How the course is set in our context at the American International School of Riyadh: our learners, language support (including Arabic maths words), local contexts, the money, units and calendar decisions, and a review checklist. |

## Where we are in the development process

1. **Curriculum map:** draft done. All 354 Grade 2 and 414 Grade 3 IXL skills are covered.
2. **Shared manipulatives:** list and requirements done. Nothing is built yet.
3. **Flagship modules:** the first one, `pv-bundle`, is built: `g23.html?m=pv-bundle`. Code is in `g23/`:
   - `engine.js` runs the seven parts and records evidence.
   - `base-ten.js` is the shared base-ten builder and number dials.
   - `modules/pv-bundle.js` is the content.
   - the narration is in the `sandy-flats-audio-g2-5` repository (Kokoro voice, settings in `tools/voice.json`).

   After editing any narrated line, run `python3 g23/tools/narrate.py pv-bundle`. It voices only new or changed lines and deletes unused clips. The other four flagships are not started.
4. **Teacher review and student playtesting:** after step 3.
5. **Revise the model, then large-scale production.**

## Decisions to review in the map

- **Grouping:** 768 IXL skills become 43 modules, because difficulty and number size are levels inside a module. For example, the 71 IXL skills of times-table drill, true-or-false and missing-factor practice are all one module (`md-facts`), with facts to 12 as its top level.
- **Beyond Grade 3 standards:** some IXL Grade 3 content is Grade 4 in Common Core. It's kept as extension levels: four- and five-digit addition and subtraction, facts to 12, and lowest terms. Two topics became small extension modules: two-digit by one-digit multiplication with area models (`md-area-model`) and lines and angles (`ge-lines-angles`). Teachers can switch extensions off.
- **Financial literacy** (11 IXL skills: saving, borrowing, producers) is a separate, optional module (`me-financial`), since it's closer to social studies than maths.
- **A new module the standards list hides:** `as-equal` ("the equal sign means balance") gathers the 22 balance-the-equation and true-or-false skills spread across both catalogs. Misreading = as "the answer comes next" is one of the most damaging early misconceptions, so it gets its own module and its own manipulative.

## The instructional model: seven parts in every module

The Grade 8 engine has Notes, Guided and On your own. This course needs seven parts. Each Grade 8 part maps onto one or more of them:

| # | Part | What the student does | Grade 8 equivalent |
|---|---|---|---|
| 1 | **Challenge** | Hears and sees a puzzle they can't yet solve quickly (for example, "Which is more: 4 bags of 6, or 6 bags of 4?"). | The "Think first" question |
| 2 | **Explore** | Plays with the manipulative freely, with one goal and no right or wrong. | (new) |
| 3 | **Predict and discover** | Predicts what will happen, then does it and sees. For example: "If we bundle these 10 tens, how many hundreds?" | The worked example's predict steps |
| 4 | **Interactive notes** | Fills in short narrated notes that turn the discovery into words and symbols, building them with the manipulative where possible. | Notes |
| 5 | **Guided reasoning** | Solves problems step by step, choosing what to do next, with feedback aimed at the specific mistake. | Guided practice |
| 6 | **Independent application** | Solves on their own, with the picture faded towards symbols. | On your own |
| 7 | **Transfer** | Answers one question in an unfamiliar setting. For example, after arrays: "How many squares on this chocolate bar with some pieces eaten?" | (new) |

### What has to change from Grade 8

- **Build answers instead of typing them:** most answers are made, not typed or picked. The student drags the array to 4 × 6, places the point on the number line, or puts the "?" on the right part of the bar model. Multiple choice and number entry become the exception.
- **Narration on everything:** every card reads aloud, and text is kept to a few words per screen.
- **Fading built in:** each problem has a picture setting (full, numbers hidden, or symbols only). The level of support used is recorded with the answer.
- **Feedback on the model:** a wrong build gets feedback about the model ("You made 4 groups. How many are in each group?"), not just "try again".

## Evidence: four kinds of understanding

The brief asks to distinguish four things. Each one is recorded separately, so a report can say "understands arrays with the picture and with guidance, not yet independently":

| Evidence | How it is collected |
|---|---|
| **With visual support** | Correct in guided or independent work while the full picture is on. |
| **With guided assistance** | Correct in guided reasoning, counting how many hints or "show me" steps were used. |
| **Independent** | Correct with symbols only (the picture off, or opened only on request and logged) across several problems. |
| **Transfer** | Correct on the transfer question, which has a new context and is never practised directly. |

Because components record what the student built, the evidence also captures how they solved it. For example, whether they bundled ones into a ten, or counted every block one by one.

## Proposed flagship modules (step 3)

Five modules, each built on a different representation, to test the model before scaling:

| Module | Representation | Why it's a good test |
|---|---|---|
| `pv-bundle` Bundles of ten, bundles of a hundred | Base-ten blocks linked to a place-value chart | Pure construction. It tests the bundling gesture and the blocks-to-digits link. |
| `md-groups` Equal groups and arrays | Counters to array to multiplication sentence | Tests fading from picture to symbol across one module. |
| `fr-line` Fractions on the number line | Fraction strips laid onto a number line | Tests linked representations and a well-known misconception (counting ticks, not spaces). |
| `as-stories` Story problems with bar models | Bar model and equation | Tests decision-making (where does the "?" go?) and narration with more text. |
| `as-equal` The equal sign means balance | Balance | Tests a brand-new component and relational thinking. |

Building them first requires four components from `MANIPULATIVES.md`: the number line, base-ten blocks, the grid/array builder with counters, and the bar model and balance. It also needs the engine changes above (narration, explore and transfer parts, build-to-answer, and recording evidence).
