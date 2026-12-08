# Brief for building a grade's flagship (Grades 4–10)

Each grade gets three things:
- a **flagship adaptive lesson** (a module, run by `g23/engine.js`),
- **Practice to 100** skills for the same topic,
- a **whiteboard worked example** for every practice skill.

The Grade 2–3 work is the model. Build to the same standard and follow the existing patterns. Don't invent new frameworks.

## Read first
1. `curriculum/k10/MANIPULATIVES-RESEARCH.md`: the general section and your grade's section. Your representations, their order, the misconception tags, the practice sequence and the whiteboard approach should follow it. Where you depart from it, say why in your report.
2. **A model module:** `g23/modules/sub-2d.js` (a full lesson with groups, claims, misconceptions with probes and short lessons, flexible "two ways" questions, transfer questions). Then `g23/engine.js` (the screen kinds: `talk`, `choose`, `dial`, `solve`, `build`, `explore`, `tool`, notes, and the `modes` and `parts` structure) and `g23/tools/validate.js` (what a module must satisfy). `g23/modules/fr-equiv.js` and `md-groups.js` show the shared tool screens (`kind: 'tool'`).
3. **Shared components:** one per file in `g23/`, for example `fractions.js`, `bar.js`, `vline.js`, `eqbalance.js`, `graphs.js` and `shapes.js`. Each exposes `G23Tools.<name>` (`{node, get, set, lock, onChange}` plus a pure `state(cfg, example)` that the validator loads without a DOM) and `G23Fig.<name>` (a still picture). There is a test page in `g23/dev/<name>-test.html`.
4. **Practice to 100:**
   - `g23/practice.js` (its header holds the question contract) and `g23/whiteboard.js`.
   - The finished module `g23/practice/sub-2d/`: `_kit.js` plus 13 skills. `tens.js` and `check.js` are the clearest patterns, `line.js` shows picture questions, and `stories.js` has bar-model whiteboards.
   - `g23/tools/validate-practice.js`.
   - Dials: `G23Dial` in `g23/base-ten.js` supports `places` (`th`, `h`, `t`, `o`) and `signed: true` for negative answers. In a practice question, set `q.places` and `q.signed` (the runner passes `{ places, signed }` to the dial).
5. `g23/catalog.js`: your module's `G23_BUILT` entry already exists (Grade 4–10 flagships). Add your practice skills to `G23_PRACTICE` directly above the line `/* practice: gN ... */` for your grade.

## What to build
- **The flagship module** in `g23/modules/<id>.js`, with:
  - claims, misconceptions (with probes and short lessons), groups, transfer questions and a "two ways" flexible group;
  - all modes working: adaptive, introduce, practice, assess and retain.
  - Contexts can be Riyadh, AISR, Saudi Arabia or international. The wording is your own, with no IXL or textbook text.
  - Grade 6 and up gets the calmer look automatically (`body.g23-older`). Write in a tone that suits the age: no baby talk, and fewer emojis for older grades.
- **A new manipulative, only if the research calls for one** and nothing existing fits. It goes in its own file `g23/<name>.js` (plus `.css`) with `state()`, a still `G23Fig.<name>` and a dev test page. Load it on the pages: add its `<script>`/`<link>` tags to `g23.html`, `g23-teach.html`, `g23-report.html`, `g23-warmup.html` and `g23-practice.html`, next to the other component tags.
- **6–10 practice skills plus a mixed review** in `g23/practice/<id>/`: a `_kit.js` plus one file per skill. They follow the research's practice sequence. Each has levels, misconception tags with tips, an `audit()` and a `board()`. The whiteboard shows the visual and the symbols together, and fades where that fits. Where research supports it, include one incorrect example to critique. A skill can use the new manipulative in its question pictures (`fig.node`).
- **Display rules,** in lessons, practice and whiteboards:
  - fractions and quotients always display stacked (numerator over a bar over denominator), never as an inline slash: use `{{frac:N|D}}` tokens, or `autoFrac: true` in `G23.module({...})` and `G23Practice.autoFracMods['<id>'] = true` in the kit (see `G23Frac` in `g23/engine.js`); spoken text stays in words, and units like km/h stay inline;
  - labels in figures sit clear of lines and of each other, inside the figure, next to what they name, readable on a phone.
- **Narration:** every line the student hears is wrapped in `S('caption')`, or in `S('caption', 'spoken')` when the words differ from the screen. Spoken text spells out symbols, and fractions are written as words or `{{frac}}` tokens. The lead makes the clips after review (`python3 g23/tools/narrate.py <id>`; see `k10/CLAUDE.md`, "Narration"). Builders don't run it.
- **Catalog entries** for the practice skills. Use the claims and tags fields, and put the related IXL section in `ixl` only if you know it from `curriculum/grade2-3/ixl_sections.py` (Grades 2–3 only; leave it empty otherwise).

## Rules: shared files and other helpers
Other helpers are working at the same time on other grades.
- Create files only in:
  - `g23/modules/<your id>.js`,
  - `g23/practice/<your id>/`,
  - new component files with distinct names,
  - `g23/dev/<name>-test.html`.
- **Edit shared files only with the Edit tool,** never with python, sed or any shell redirection. The Edit tool refuses an edit when the file has changed since you read it, so re-read and retry. This applies to:
  - `g23/catalog.js`: your lines only, above your grade's marker;
  - the five pages: add tags only.
- **Never edit:**
  - `g23/engine.js`, `g23/practice.js`, `g23/practice.css`, `g23/whiteboard.js`, `g23/base-ten.js`, `g23/g23.css`, `g23/store.js`, `g23/seed.js`, `g23/dash.js`,
  - `g23/tools/*`,
  - other grades' files.
  
  If one of these needs a change, explain it in your report, with the exact change, and work around it meanwhile.
- **No commits or pushes.** Save screenshots only in your scratch folder, never in the repo.

## Verify
- `node g23/tools/validate.js <id>` prints VALIDATION OK.
- `node g23/tools/validate-practice.js <id> 1500` prints PRACTICE CHECK OK.
- **Walk the lesson in a browser.** Start a server on your own port with `python3 -m http.server <port>` in the background. Then run `G23_URL=http://localhost:<port>/ node g23/tools/walk.js <id> <mode> <scratch-out-prefix> <sid>` for adaptive, introduce, practice and assess. Use a student from your grade's demo class (sids in `g23/store.js`: `g401`… for DEMO4, `g501`…, and so on up to `g1001`). Also run `G23_VP=390x844` for adaptive. Each run should show `errors: []`, no STUCK and 0 scrolling screens. If walk.js can't drive one of your screens, say so in your report and test that screen with your own Playwright script.
- **Practice in a browser.** Sign in your demo student on `g23.html` by setting localStorage `g23.me` = `{"sid": "<sid>"}` and `g23.mute` = `'1'`. Open `g23-practice.html?mod=<id>` and `?s=<skill>` for every skill. Answer once wrong and once right, wait 1.3 s after a right answer, then step through the whiteboard (`.pr-wbbtn`, `.wb-next`). Do this at 1366x768 and 390x844. There should be no errors and no vertical scroll. Read the screenshots and check that the drawings are clear and that nothing gives the answer away.
- Stop your server at the end.

## Report
Include:
- the module's structure: parts, claims and misconception tags;
- any new component;
- each practice skill: its levels, tags and whiteboard idea;
- the output from the validators and the walks;
- where you departed from the research, and why;
- the exact changes you need in files you may not edit;
- anything you're unsure of.
