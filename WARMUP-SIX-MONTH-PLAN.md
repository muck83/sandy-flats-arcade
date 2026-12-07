# Warm-up: the six-month plan

The daily warm-up (`warmup.html`) teaches each student the next skill on their own path from MAP: notes with a manipulative, then guided practice, then on their own. This plan said what had to be built, and when, so that no student runs out of skills over about six months, roughly 22 school weeks after breaks.

It comes from a simulation of all 73 placed students (Grade 8 Math 3, 4, 5). Each student works through the 98-skill map with the warm-up's own rules for choosing the next skill, at two paces:
- **3 skills a week:** the realistic pace for a 10 to 15 minute warm-up with notes, guided practice and on your own.
- **5 skills a week:** a fast pace.

The figures are counts only; no student names are in this file.

## Where we are (updated 4 December 2026)

- **All 98 skills in the MAP map are built and tested.** Every batch below is done, so no student runs out of map skills. The top students still finish the map early (see "Still to do").
- **8 of about 19 Algebra 1 extension skills are built and tested** (see "Algebra 1 extension map"). They sit past the top of the map, so the first students to finish it have somewhere to go.
- **Engine features finished:**
  - Daily quick review: once a day, up to 2 quick problems before the skill. Review gaps grow 1, 3, 7, 14, 30 days with each right answer, and a miss brings the skill back the next day.
  - Checking assumed skills: the first time an assumed skill comes up in review, one problem confirms it. A miss puts it on the student's list.
  - Credit for prerequisites: right answers on a skill also count as review for the skills it builds on.
  - Stuck: after 8 tries without Developed, the student is offered a review of the weakest prerequisite, and the dashboard flags it.
  - Growth view: an estimated RIT per goal area, starting from Fall MAP, on the student page, the teacher dashboard, the parent report and the CSV.
  - Looking back: students can reopen the notes for skills they did earlier.
  - Deep: 2 stretch problems right after Developed.
- **Left out on purpose:** test-out (2 right on their own at the start of a new skill counts as Developed). The daily check on assumed skills does part of that job instead.

## Concept pilot (started 7 December 2026)

A learning-design brief (the five strands of *Adding It Up*, plus learner agency) showed one gap: Developed is earned on right answers alone. The pilot adds three parts to six skills: `ns-frac-add`, `ns-frac-mult`, `ns-frac-div`, `ns-ratio`, `ns-proportional` and `ns-unit-rate`. The content is in `skills/concept-pilot.js`; the engine treats each part as optional, so any skill can join later.

- **🧠 Why it works.** One question about the idea behind the method: an estimate, the meaning of the operation, or spotting wrong reasoning. Offered once a skill is Developed, and in the daily review until it is right. It never changes the level, so the pace of 3 skills a week is unchanged.
- **🌍 Somewhere new.** The 14- and 30-day reviews use a transfer problem (the same idea in a new setting or form) instead of a plain one. It is spaced like any review.
- **🛠 Make your own.** After a stretch problem is right, the student invents an example that meets a condition (for example, two fractions with different denominators that add to 3/4), and the skill checks it. One stretch problem and one make-your-own gives Deep, as an alternative to two stretch problems.
- **Warm-up Dashboard.** A new column shows each student's why-it-works checks (passed or missed), transfer reviews right, and make-your-own tasks. A flag marks a student who is Developed but missed the why question.

**What to look at, about February:** how many Developed students pass the why question first time, transfer accuracy against plain-review accuracy, and whether the pilot skills' minutes per skill went up. If it costs little time and shows real gaps, extend it to more skills. Its parts are design hypotheses until the data says otherwise.

## Still to do

- **Re-run the simulation** once the Winter placement file is ready. The simulation needs the placement file, and that stays off the repo because it holds student names. Rough estimate until then: a student who finishes the map gets about 6 more weeks from the 19 extension skills at 3 a week (all built). Even so, the earliest finisher (week 11) would run out around week 17 to 18 and keep going with stretch problems after that. Winter MAP will move some of these students anyway.
- **Winter MAP (January):** see "January: Winter MAP steps".
- **Test-out (optional):** add it only if Winter MAP shows students whose Fall MAP undersold them are moving too slowly.

## Algebra 1 extension map

Past the top of the MAP map (RIT 261). The bands only put the skills in order: they are estimates, not MAP bands. That is why `skills/catalog.js` lists them under `ext`, and why the growth view (estimated RIT) leaves them out: mastering an extension skill never raises a student's estimated RIT. When a student picks a skill, extension skills are labelled "Algebra 1: past the top of the MAP map". All 19 extension skills are built and use the shared helper `skills/x-plot.js`. The inverse-trig skill prints a short trig table with each problem, so no calculator is needed.

| Skill | Area | Band | Builds on | Status |
|---|---|---|---|---|
| Point-slope form and the line through two points (`oa-point-slope`) | OA | 262 | oa-model-linear | Built |
| Average rate of change over an interval (`oa-avg-rate`) | OA | 262 | oa-key-features | Built |
| Exponential growth and decay (`oa-exp-fn`) | OA | 263 | oa-lin-vs-exp | Built |
| Systems of linear inequalities (`oa-sys-ineq`) | OA | 263 | oa-systems, oa-ineq-solve | Built |
| Graph quadratics: zeros, axis and vertex (`oa-quad-graph`) | OA | 264 | oa-key-features, oa-quadratics | Built |
| Piecewise functions (`oa-piecewise`) | OA | 264 | oa-fn-notation, oa-key-features | Built |
| Inverse functions (`oa-inverse-fn`) | OA | 265 | oa-fn-notation, oa-rearrange | Built |
| Complete the square (`oa-complete-square`) | OA | 266 | oa-quad-graph | Built |
| Residuals and how good a line of fit is (`sp-residuals`) | SP | 262 | sp-line-of-fit | Built |
| Operations with radicals (`ns-radical-ops`) | NS | 262 | ns-radicals | Built |
| Domain and range (`oa-domain-range`) | OA | 264 | oa-key-features, oa-piecewise | Built |
| Equation of a circle (`g-circle-eq`) | G | 265 | g-distance, oa-complete-square | Built |
| Missing angles with inverse trig (`g-trig-angles`) | G | 265 | g-trig | Built |
| Quadratic models: height and area (`oa-quad-model`) | OA | 266 | oa-quad-graph | Built |
| Exponential equations with the same base (`oa-exp-eq`) | OA | 266 | oa-exp-fn | Built |
| The normal distribution and the 68–95–99.7 rule (`sp-normal`) | SP | 266 | sp-shape-spread | Built |
| Coordinate proofs with slope and distance (`g-coord-proof`) | G | 266 | g-parallel-perp | Built |
| Linear–quadratic systems (`oa-lin-quad-sys`) | OA | 267 | oa-quad-graph, oa-systems | Built |
| Expected value of a game or decision (`sp-expected-value`) | SP | 267 | sp-compound, sp-prob-models | Built |

The existing map already covers the quadratic formula and the discriminant (level 3 of `oa-quadratics`), transformations of y = |x| (`oa-transform-fn`) and complex numbers (`ns-complex`) and independence in two-way tables (`sp-conditional`), so those are not repeated here.

To add an extension skill: write `skills/<id>.js` in the same format (each problem has a `verify()`), add its row to `skills/catalog.js` and its id to `ext` there, and add the id to the list in `warmup.html`.

## January: Winter MAP steps

Dry run on the Warm-up Dashboard's pretend class (`warmup-teacher.html?demo`) with a made-up file: 5 of 6 names matched, including one with an extra middle name. The one name not on the Roster was left for a manual pick (or skip). Nothing is saved in demo mode.

1. **Before uploading,** download the progress CSV from the Warm-up Dashboard. Its "Growth since Fall MAP (estimate)" column is what to compare with each student's Winter RIT.
2. **Make the Winter `starting_points.json`** the same way as the Fall one. Leave the extension skills (the `ext` list in `skills/catalog.js`) out of every student's "assumed" list: they are not MAP skills, so a Winter RIT can't vouch for them.
3. **Upload it** on the Warm-up Dashboard (🧭 MAP placement), check the names that didn't match, and save. Each student's current skill and progress stay as they are.
4. **What changes:** the Winter RIT becomes each area's new starting estimate, and the assumed lists grow. Growth is still counted from Fall MAP: on a re-upload the dashboard keeps each area's Fall RIT (stored as `fall` in the placement). Uploading a corrected Fall file again keeps the first Fall RIT, so fix a wrong Fall file before anything else.
5. **Then** re-run this plan's simulation with the Winter file, and decide on test-out.

## Build schedule (all six batches built)

This is the original schedule, kept for reference. Every skill in it is now built and tested. The skills are listed in the order students first need them at 3 a week. The number on each row is how many of the 73 students reach that skill within six months.

### Batch 1: build in week 1 (needed from week 1) (11 skills)

| Skill | Area | RIT band | Students who need it |
|---|---|---|---|
| Translations, reflections, rotations and dilations on the coordinate plane (`g-transformations`) | G | 235 | 62 |
| Inscribed angles, radii and chords (`g-circle-relationships`) | G | 244 | 62 |
| Polygons on the coordinate plane (`g-coord-polygons`) | G | 233 | 61 |
| Two-step equations (`oa-two-step`) | OA | 236 | 60 |
| One, none or infinitely many solutions (`oa-num-solutions`) | OA | 245 | 52 |
| Probability models (`sp-prob-models`) | SP | 231 | 50 |
| Events: union, intersection and complement (`sp-events`) | SP | 242 | 50 |
| Similar triangles and proportions (`g-similar-triangles`) | G | 248 | 49 |
| Convert measurement units (`sp-units`) | SP | 230 | 49 |
| Probability scale and experimental probability (`sp-probability`) | SP | 226 | 41 |
| Rational numbers on the number line and opposites (`ns-numline`) | NS | 219 | 28 |

### Batch 2: build by week 2 (18 skills)

| Skill | Area | RIT band | Students who need it |
|---|---|---|---|
| What a function is (`oa-functions`) | OA | 243 | 64 |
| Triangle angle sum, exterior angles and parallel lines (`g-angle-relationships`) | G | 240 | 64 |
| Partition a segment in a given ratio (`g-partition`) | G | 236 | 63 |
| Square roots and cube roots; solve x² = p and x³ = p (`oa-roots`) | OA | 234 | 59 |
| Dependent and independent variables (`oa-variables`) | OA | 236 | 59 |
| Congruence and similarity through transformations (`g-congruence`) | G | 244 | 59 |
| Write and interpret expressions (`oa-write-expr`) | OA | 234 | 58 |
| Volume of rectangular prisms with fractional edges (`g-volume-prisms`) | G | 232 | 55 |
| Evaluate algebraic expressions (`oa-evaluate`) | OA | 229 | 53 |
| Correlation and causation (`sp-correlation`) | SP | 243 | 52 |
| Volume of cylinders, cones and spheres (`g-volume-ccs`) | G | 250 | 51 |
| Distance between two points (`g-distance`) | G | 260 | 51 |
| Samples, populations and inferences (`sp-sampling`) | SP | 231 | 49 |
| Volume of composite rectangular prisms (`sp-volume-additive`) | SP | 230 | 47 |
| Mean, median, IQR and MAD (`sp-center-spread`) | SP | 227 | 41 |
| Scatter plots: association, clusters and outliers (`sp-scatter`) | SP | 222 | 36 |
| Add and subtract integers and rational numbers (`ns-int-add`) | NS | 224 | 35 |
| Add and subtract fractions and mixed numbers (`ns-frac-add`) | NS | 220 | 30 |

### Batch 3: build by week 3 (12 skills)

| Skill | Area | RIT band | Students who need it |
|---|---|---|---|
| Circumference and area of circles (`g-circles`) | G | 243 | 63 |
| Solve two-step inequalities (`oa-ineq-solve`) | OA | 243 | 62 |
| Equivalent expressions: combine like terms, distribute, factor (`oa-equivalent`) | OA | 235 | 59 |
| Pythagorean theorem in two and three dimensions (`g-pythagorean`) | G | 252 | 57 |
| Describe rigid motions and symmetry (`g-rigid-motions`) | G | 245 | 53 |
| Area, volume and surface area problems (`g-solid-problems`) | G | 244 | 51 |
| Lines of fit and linear models of data (`sp-line-of-fit`) | SP | 244 | 51 |
| Surveys, experiments and observational studies (`sp-study-design`) | SP | 232 | 49 |
| Compound events and sample spaces (`sp-compound`) | SP | 236 | 49 |
| Simplify radicals and rewrite with rational exponents (`ns-radicals`) | NS | 253 | 46 |
| Meaning of rational exponents (`ns-rational-exp`) | NS | 254 | 42 |
| Proportional relationships and the constant of proportionality (`ns-proportional`) | NS | 224 | 35 |

### Batch 4: build by weeks 4 to 5 (11 skills)

| Skill | Area | RIT band | Students who need it |
|---|---|---|---|
| Linear equations with variables on both sides (`oa-linear-eq`) | OA | 244 | 59 |
| Right-triangle trigonometry (`g-trig`) | G | 253 | 47 |
| Percent of a quantity and finding the whole (`ns-percent`) | NS | 227 | 39 |
| Unit rates, including with fractions (`ns-unit-rate`) | NS | 227 | 39 |
| Divide fractions (`ns-frac-div`) | NS | 234 | 47 |
| Multiply and divide signed numbers (`ns-int-mult`) | NS | 235 | 47 |
| Function notation (`oa-fn-notation`) | OA | 247 | 42 |
| Conditional probability and independence (`sp-conditional`) | SP | 250 | 42 |
| Absolute value and ordering rational numbers (`ns-absval`) | NS | 228 | 41 |
| Complex numbers: i and arithmetic (`ns-complex`) | NS | 264 | 35 |
| Linear functions y = mx + b (`oa-linear-fn`) | OA | 247 | 35 |

### Batch 5: build by weeks 6 to 8 (6 skills)

| Skill | Area | RIT band | Students who need it |
|---|---|---|---|
| Fractions as decimals: terminating and repeating (`ns-frac-dec`) | NS | 236 | 46 |
| Create equations and inequalities from contexts (`oa-create-eq`) | OA | 248 | 30 |
| Multi-step problems with rational numbers (`ns-rational-problems`) | NS | 236 | 42 |
| Construct a linear model: rate and initial value (`oa-model-linear`) | OA | 250 | 32 |
| Systems of linear equations (`oa-systems`) | OA | 251 | 30 |
| Slopes of parallel and perpendicular lines (`g-parallel-perp`) | G | 261 | 23 |

### Batch 6: build by weeks 9 to 11 (6 skills)

| Skill | Area | RIT band | Students who need it |
|---|---|---|---|
| Key features of graphs and tables (`oa-key-features`) | OA | 252 | 28 |
| Linear vs exponential growth (`oa-lin-vs-exp`) | OA | 252 | 27 |
| Solve quadratics by square roots and factoring (`oa-quadratics`) | OA | 253 | 34 |
| Transformations of functions (`oa-transform-fn`) | OA | 255 | 22 |
| Compare functions in different representations (`oa-compare-fn`) | OA | 257 | 19 |
| Rearrange formulas (`oa-rearrange`) | OA | 257 | 24 |
## Calendar

| When | What |
|---|---|
| Before launch | Update the Apps Script (Claude in Chrome prompt), upload `starting_points.json` on the Warm-up Dashboard, set the first reporting period |
| By about week 10 | Algebra 1 extension skills, so the first students to finish the map (from week 11) have somewhere to go (8 of about 19 built on 4 December) |
| Every 2 or 4 weeks | Set the period, print progress reports and send the mail merge home |
| January (Winter MAP) | Download the progress CSV, then re-upload placements (see "January: Winter MAP steps"); re-run this plan's simulation; decide on test-out |

## How the numbers were made

The bands and prerequisites come from `skills/catalog.js`. A skill is ready when every prerequisite is assumed from MAP or already mastered. The next skill comes from a different goal area when possible, weakest area first, then the lowest band. These are the same rules as `warmup-engine.js`. Students without a Fall MAP score are placed at RIT 210 in every area. Re-run the simulation after Winter MAP, and after the extension skills are added.
