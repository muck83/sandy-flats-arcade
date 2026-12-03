# Grade 2–3 build plan: the next units

How to build the rest of the continuum with several agents working in parallel. Two other documents go with this one:
- `MODULE-BRIEF.md`: the contract every module agent follows.
- `CURRICULUM-MAP.md`: the 43 modules, their prerequisites and their IXL coverage.

## Where we are (4 December 2026)

**Built, narrated and tested (4 modules):**

| Module | Grade | Fits |
|---|---|---|
| `pv-bundle` (place value) | 2 | Grade 3 Unit 2, week 1 review |
| `add-2d` (adding two-digit numbers) | 2 | |
| `sub-1000` (subtracting within 1,000) | 3 | Grade 3 Unit 2 |
| `mass-volume` (kilograms and litres) | 3 | Grade 3 Unit 2, 6–10 December |

**Shared parts:**
- **Engine** (`g23/engine.js`): four assignment modes, detective, time budget, solve workspace.
- **Evidence model** (`g23/evidence.js`).
- **Demo store and class** (`g23/store.js`, `g23/seed.js`).
- **Components:** base-ten blocks with linked views and the open number line (`base-ten.js`), and the balance, jug and scale (`measure.js`).
- **Tools:** the validator, narration and the walk tool.

**Publishing a module** is one line in `g23/catalog.js`. The library, student pages and report read it.

## How the work is split

- **Component agents** build a shared manipulative in its own file (`g23/<name>.js` plus styles appended to a new `g23/<name>.css`). They go first, because module agents depend on them.
- **Module agents** build one to three modules in the same strand, one file each, following `MODULE-BRIEF.md`. They never edit shared files.
- **The coordinator** (the main session) does four things:
  - merges catalog lines and loads new component files in `g23.html` and `g23-report.html`
  - makes the engine changes agents request
  - re-runs the validator and the walk tool for every module
  - commits
- **Running agents in parallel is safe:** each agent writes only its own files. The only shared step, adding a catalog line, is done by the coordinator.

## Components still needed

| # | Component (file) | What students do | Needed by |
|---|---|---|---|
| C1 | Arrays and equal groups (`g23/arrays.js`) | Drag a corner to make rows × columns. Split an array with a cut line (distributive property). Tile an area grid. Deal counters onto plates (sharing) or make groups of a size (grouping). | md-groups, md-share, md-related, md-properties, md-facts, md-stories, md-area-model, ge-area-tiles, ge-area-multiply |
| C2 | Fraction tools (`g23/fractions.js`) | Cut a strip, rectangle or circle into equal parts and shade them; stack strips to compare. Partition 0–1 (and 0–2) on a number line and place a point. | fr-shares, fr-unit, fr-line, fr-equiv, fr-compare, da-lineplots |
| C3 | Vertical number line and rounding (`g23/vline.js`) | Place a number between two benchmarks on a vertical line, find the halfway point, decide which way it rounds. | pv-round (Grade 3 Unit 2 topic "vertical number lines and rounding") |
| C4 | Bar model (`g23/bar.js`) | Drag bars to length, split into parts, put "?" on the unknown, label parts and the whole. | as-stories, md-stories, md-twostep, me-length-stories |
| C5 | Equation balance (`g23/eqbalance.js`) | Number cards or expressions on two pans; the beam tips until both sides are equal; choose + or −. | as-equal (Grade 3 Unit 2 topic "stories with unknowns") |
| C6 | Ruler (`g23/ruler.js`) | Line an object up with a ruler; measure with repeated units; half- and quarter-inch marks. | me-length, me-length-stories, da-lineplots, ge-perimeter |
| C7 | Clock (`g23/clock.js`) | Drag the minute hand (the hour hand follows); digital readout; elapsed-time arc. | me-time, me-elapsed |
| C8 | Coins and notes (`g23/money.js`) | Riyals and halalas first, then US coins; exchange; running total. | me-money, me-financial |
| C9 | Graph builder (`g23/graphs.js`) | Drag data into picture graphs, bar graphs and line plots; set the key or scale. | da-graphs, da-lineplots |
| C10 | Shapes and geoboard (`g23/shapes.js`) | Stretch bands on pegs; sort shapes into families; lines, rays and right angles. | ge-shapes, ge-lines-angles, ge-perimeter |

**Every component** follows the same interface as `measure.js` and `base-ten.js`:
- `{ node, get(), set(state), lock(), onChange(fn) }`
- a `still` mode for pictures that never gives the answer away
- touch targets of at least 48 px, keyboard operation, `aria-live` readouts, reduced-motion support
- an action log, so the teacher's replay works
- a short test page or walk check

**A component agent also:**
- registers the component under `window.G23Tools.<name>`, so modules can use `kind: 'tool'`
- adds still figures under `window.G23Fig.<name>`, so modules can use `fig`
- reports any engine changes needed: a new figure type in `fig()`, new walk-tool support

## Waves (ordered by the AISR calendar)

### Wave 1: finish Grade 3 Unit 2 (now to 17 December, including the review gap)
- **C3, then `pv-round`:** rounding to the nearest ten and hundred on a vertical number line, and estimating sums and differences.
- **C5, then `as-equal`:** the equal sign as balance; mathematical stories with unknowns.
- **C4, then `as-stories` and `md-twostep`:** one-step and two-step word problems within 1,000, including writing a story for an equation (a choose or build-a-bar-model task, never free typing).

### Wave 2: Grade 3 Unit 3, relating multiplication to division (needed by 24 January) — BUILT December 2026
All eight modules, C1 (arrays and groups) and C4 (bar model) are built, validated, narrated and walked in all four modes with no scrolling. Still open: map them to weeks once the Grade 3 team shares the Unit 3 lesson list, and add a "more than one way" item to each.

- **C1 first.**
- **Then, in order of the prerequisite chain:**
  1. `md-groups` (equal groups and arrays)
  2. `md-share` (division as sharing and grouping)
  3. `md-related` (fact families, unknown factor)
  4. `md-properties` (commutative and distributive, with array cut lines)
  5. `md-facts` (strategies to 10 × 10, extending to 12)
  6. `md-tens` (multiples of 10)
  7. `md-stories` (with C4)
  8. `md-patterns`
- **Split across three agents:**
  - groups, share and related
  - properties, facts and tens
  - stories and patterns
- **Detective ideas:**
  - reads 5 × 3 as 5 + 3
  - counts every object instead of using groups
  - thinks division only means sharing
  - cannot find a missing factor
  - commutativity not trusted
- **Ask the Grade 3 team for their Unit 3 lesson list** before the Wave 2 agents start, and map it into `aisr-grade3-pacing.json`.

### Wave 3: Grade 3 Unit 4, fractions on a number line (needed by 21 March)
- **C2 first.**
- **Then:**
  1. `fr-shares`
  2. `fr-unit`
  3. `fr-line`
  4. `fr-equiv`
  5. `fr-compare`
- **Split across two agents:**
  - shares, unit and line
  - equivalence and compare
- **Detective ideas:**
  - counts tick marks instead of spaces
  - bigger denominator means bigger fraction
  - unequal parts accepted as halves
  - adds the same number to the top and bottom of a fraction to make an equivalent one

### Wave 4: the rest of the continuum
- **Grade 2 number:**
  - `pv-forms`
  - `pv-skip`
  - `pv-compare`
  - `pv-plus10`
  - `pv-odd-even`
  - `as-facts20`
  - `as-many`
  - `as-models1000`
- **Grade 3 number:** `as-algorithm`
- **Measurement and time:**
  - `me-length`, `me-length-stories` (C6)
  - `me-time`, `me-elapsed` (C7)
  - `me-money` (C8)
- **Data:** `da-graphs`, `da-lineplots` (C9)
- **Geometry:**
  - `ge-shapes`, `ge-lines-angles` (C10)
  - `ge-area-tiles`, `ge-area-multiply`, `ge-perimeter` (C1, C6)
- **Extensions:** `md-area-model`, `me-financial`

### Platform work (coordinator, alongside the waves)
- **Real records for a pilot:** student sign-in (class code and picture) and evidence saved to a school-owned Apps Script and Sheet behind the same `G23Store` functions, so no module changes.
- **Evidence across modules:** prerequisite links from `curriculum-map.json` feed a skill's starting point and the check-backs ("reconnect").
- **Walk tool:** extend it as new components arrive.
- **Testing with real users:** a real-device and screen-reader pass, then a two-class pilot with the measures in the Revised Product Vision.

## Prompts to give agents

**Component agent (example: C1):**
> Build shared component C1 (arrays and equal groups) for the Sandy Flats Grade 2–3 course in /home/user/sandy-flats-arcade. Read curriculum/grade2-3/BUILD-PLAN.md (the C1 row and "Every component …"), curriculum/grade2-3/MANIPULATIVES.md (component 3 and 4), and g23/measure.js and g23/base-ten.js as models for the interface. Write only g23/arrays.js and g23/arrays.css. Register G23Tools.array and G23Tools.groups, plus still figures in G23Fig. Make a small test page in your scratchpad that exercises every control with a mouse, touch-sized targets and the keyboard, at 1024×768 and 390 px wide, and screenshot it. Do not edit any other file or run git. Report the API, the screenshots' findings, and the engine or walk-tool changes a module will need.

**Module agent (example: Wave 2, first set):**
> Build modules md-groups, md-share and md-related for the Sandy Flats Grade 2–3 course in /home/user/sandy-flats-arcade, following curriculum/grade2-3/MODULE-BRIEF.md exactly (read every file it lists first). Use the C1 component in g23/arrays.js. Each module is one file in g23/modules/ with its own audio from g23/tools/narrate.py. It must pass g23/tools/validate.js and g23/tools/walk.js in all four modes. Do not edit shared files or run git. Report back as the brief describes, including each catalog line.

**Coordinator checks after each agent finishes:**
1. Read the report.
2. Re-run the validator and all four walks.
3. Read three screenshots per module, including one at phone width.
4. Check the context rules.
5. Add the catalog line, plus `next` links and the pacing entry.
6. Commit, and merge when you're happy.
