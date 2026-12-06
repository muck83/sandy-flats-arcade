# Brief: Practice to 100 for an existing lesson module

Use this when a lesson module already exists and needs its practice skills and whiteboards. To build a new module from scratch, use `FLAGSHIP-BRIEF.md` instead. All paths below are inside `k10/` (repository: `/home/user/sandy-flats-arcade`).

## Read first
1. **The lesson:** `g23/modules/<module>.js`. Note its claims, its misconception tags (with their labels and detectors), the tools and figures it uses, and its contexts. Practice slips must use the lesson's tags where they fit.
2. **The pattern:**
   - `g23/practice.js`: its header is the question contract.
   - `g23/whiteboard.js`.
   - The finished practice modules. `g23/practice/sub-2d/` is clearest: `_kit.js`, `tens.js` (numeric), `check.js` (choice), `line.js` (a picture with `fig.line`) and `stories.js` (bar-model whiteboards). For a module whose questions are pictures, also read `g23/practice/pv-bundle/`, where the kit holds every generator so the mixed review can reuse them.
3. **Manipulative pictures:** the components' still figures in `g23/*.js` (`G23Fig.<name>`): clock, money, ruler, graphs, shapes, arrays, bar, fraction strips and lines, balance/jug/scale (`measure.js`), base-ten blocks (`G23BT({ still: true })`). Return them from `fig.node()`. Check that `g23-practice.html` loads the component you use. If it doesn't, add its `<link>` and `<script>` tags there with the Edit tool.
4. **The topic's guidance:** `curriculum/k10/MANIPULATIVES-RESEARCH.md`, the general section plus the nearest grade section.

## Build
- **Skills:** 6–12 narrow skills plus a mixed review (id = the module id, file `mixed.js`). Order them the way the lesson teaches.
- **Files:** a kit `g23/practice/<module>/_kit.js` plus one file per skill. Each registers `G23Practice.register({ id, make, board, audit })`.
- **Levels:** set by the score, roughly 0–39, 40–69, 70–89 and 90–100 (gold).
  - At level 1, the model is shown.
  - At level 2, the model sits behind a reveal button inside `fig.node()`.
  - At level 3, symbols only.
  - In gold, contexts or harder forms.
  - After a miss, `explain.fig` brings the model back.
- **Answers:** dials (`places`) or choices. Use `choicesHtml` for rich choices.
- **Misconceptions:** every wrong answer gets a tag, and every tag a short, kind tip written to the child, with no em dashes. `detect(right answer)` must be `null`.
- **Whiteboard:** `board(q, R)` gives a worked example on different numbers of the same kind. Use 3–6 steps, show the visual and the symbols together, end with the answer, keep every shape inside 600x340, and include an incorrect example to critique where it helps.
- **Audit:** `audit(q)` re-derives the answer independently and checks the level rules.
- **Catalog:** add the skills to `G23_PRACTICE` in `g23/catalog.js`, directly above the line `/* practice: <module> ... */`, using the Edit tool only. Fields: id, module, file, order, title, blurb, grade, icon, `ixl` (the section code from `curriculum/grade2-3/ixl_sections.py`, e.g. 'G2 L', if the module appears there), and claims and tags from the lesson.
- **Fractions and quotients** always display stacked (numerator over a bar over denominator), never as an inline slash, in questions, choices, steps, tips and whiteboards. Write `{{frac:N|D}}` (or `{{frac:W|N|D}}` for a mixed number) in any display string, or opt in to auto conversion with `G23Practice.autoFracMods['<module>'] = true` in the kit (`{ div: true }` also stacks a ÷ b ratios). See the `G23Frac` header in `g23/practice.js`. Spoken text stays in words. Units like km/h stay inline; never put a token inside a note's `[blank|options]`.
- **Labels in figures** sit clear of lines and of each other, inside the figure, next to what they name, at a readable size on a phone.
- **Wording:** our own (no IXL text). Use Riyadh, AISR and international contexts, names from many backgrounds, and avoid he/she.

## Rules
- Create files only in `g23/practice/<module>/`.
- Edit shared files only with the Edit tool, and only in two places: your catalog lines, and component tags in `g23-practice.html`.
- Never edit `g23/practice.js`, `g23/practice.css`, `g23/whiteboard.js`, `g23/review.js`, any module or component, or `g23/tools/*`. If one needs a change, describe it exactly in your report.
- No commits. Screenshots go only in your scratch folder.

## Verify
- `node g23/tools/validate-practice.js <module> 1500` prints PRACTICE CHECK OK.
- **Browser check.** Use `node g23/tools/serve.js <port> node <your-script.js>`, which sets `G23_URL`. Sign in a student from the module's grade (DEMO2 students `d01`–`d08`, DEMO3 students `e01`–`e08`):
  1. Set localStorage `g23.me` = `{"sid": "<sid>"}`, `g23.mute` = `'1'`, and `g23.pr.<sid>.<skill>` = `{score: 0 | 50 | 92, …}` to see each level.
  2. Open `g23-practice.html?s=<skill>` for every skill.
  3. Answer once wrong, then once right. Wait 1.3 s after a right answer.
  4. Step through the whiteboard with `.pr-wbbtn`, then `.wb-next` until "My turn".
  
  Do this at 1366x768 and 390x844. There should be no page errors and no vertical scroll (`document.documentElement.scrollHeight - innerHeight <= 0`). Read the screenshots: drawings clear and inside the board, and the answer never given away.

- **Smoke test:** before reporting, run `node g23/tools/serve.js <port> node g23/tools/smoke-practice.js <module> <sid>`. It must print SMOKE OK (every skill at three levels and both sizes, with a miss and the whiteboard).

## Report
- Each skill: its levels, tags and whiteboard idea.
- The validator output line and the browser results.
- Anything you need changed in files you may not edit, and anything you're unsure of.
