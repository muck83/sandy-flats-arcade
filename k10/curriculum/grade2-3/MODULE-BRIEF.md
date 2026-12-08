# Brief for building a Grade 2–3 module (for agents)

You are building one module of the Sandy Flats Grade 2–3 mathematics course for the American International School of Riyadh (AISR). Four modules are finished and are your quality bar:
- `pv-bundle`
- `add-2d`
- `sub-1000`
- `mass-volume`

Match them.

## Read first (in this order)

1. **`curriculum/grade2-3/README.md`:** the seven-part model and the evidence model.
2. **`curriculum/grade2-3/CONTEXT-AISR.md`:** contexts, names, Arabic words, and what to avoid. Follow it strictly.
3. **Your module's entry in `curriculum/grade2-3/curriculum-map.json`:** objective, standards, prerequisites, misconceptions, coverage and AISR context.
4. **The closest finished module:**
   - `g23/modules/sub-1000.js` for operations
   - `g23/modules/mass-volume.js` for measurement and tools
   - `g23/modules/pv-bundle.js` for place value and the full seven parts
5. **The header comments of `g23/engine.js`, `g23/evidence.js` and the components you will use** (`g23/base-ten.js`, `g23/measure.js`, plus any new component named in your task).

## What you hand back

- **One file, `g23/modules/<id>.js`.** If the module needs warm-ups, put them in it as `warmups: { key: {...} }`, in the same shape as `g23/warmups.js`.
- **The audio clips**, made by the narration script into the `sandy-flats-audio-g2-5` repository (see "Narration" in `k10/CLAUDE.md`).
- **A report of under 300 words:**
  - the catalog line to add to `g23/catalog.js`
  - which AISR Grade 3 week it fits, if any
  - the misconceptions and how they are detected
  - the test results
  - anything you could not do
  - suggestions for shared files

**Do not edit shared files:** `engine.js`, `evidence.js`, `base-ten.js`, `measure.js`, `g23.css`, `store.js`, `catalog.js`, the pages, or `g23/warmups.js`. The coordinator merges catalog lines and engine changes. If the engine cannot do what your module needs, describe the change in your report instead of working around it. Do not run git commands.

## The module contract

```js
G23.module({
  id, title, grade: '2'|'3', strand, icon, retainGroups: [3 own-groups for the check-back],
  claims: { id: 'Plain claim a teacher can read, e.g. "Breaks a ten when a place does not have enough"' },
  misconceptions: { tag: { label, foundational?: true, warmup?: 'warmup-key' } },
  probes: { tag: { confirm: [choice indexes that support the misconception], alt?: { index: 'other-tag' }, rightConfirms?: true, screen: { kind: 'choose', say, choices, ans } } },
  howOptions?: ['I counted on', ...],          // asked when a solve task is done with no tool
  warmups?: { key: { title, skill, demo, launch, steps: [], talk: [], listen } },
  fb: { ...every key the finished modules define: copy the fb block from sub-1000.js and adapt },
  parts: [ challenge, explore, discover, notes, guided, own, transfer ]   // keys exactly these
});
```

**The seven parts**

| Part | Purpose |
|---|---|
| `challenge` | A real problem before any teaching, usually a `predict` choose in an AISR context. |
| `explore` | Free play with the manipulative toward a goal (`explore` or `tool` with `goal`). |
| `discover` | Predict, then see; include one always/sometimes/never question about the key idea. |
| `notes` | `ev: 'visual'`. Supported tasks whose `note: 'text with [right|wrong|wrong]'` lines the student completes in a final `mynotes` screen. |
| `guided` | `groups`, with `bank` items of `ev: 'guided'`. Include a find-the-mistake item, with a named friend from the context list, and decide-what-to-do steps. |
| `own` | `ev: 'independent', adaptive: true, groups: [4–5 kinds]`. For **each** group, the bank needs at least 2 independent items, 1 `support: true` item (used by Practice), and 1 `micro: true, microFor: [tags]` lesson (used by Adaptive and Introduce). Every independent item has `detect(answer) → [tags]`. |
| `transfer` | `groups: [2 different kinds of task]`, new settings (at least one beyond Riyadh), never practised directly. |

**Screen kinds**

| Kind | Fields |
|---|---|
| `talk` | `say`, `fig?`, `note?` |
| `choose` | `choices`, `ans`, `hint?`, `right?`, `predict?`, `after?`, `big?` |
| `explore` | `bt` (base-ten config), `goal(st)`, `goalSay` |
| `build` | `bt`, then either `target` (a number) or `check(st)` with `example` and `data.n`; plus `diag(st)?` and `done?` |
| `dial` | `ans`, `data` (`{h,t,o}`, `{value}`, `{calc: [a,'-',b,'+',c]}` or `{total, per}`), `dial: { places }`, `fig?`, `peek?`, `reveal?` |
| `ways` | `total`, `n`, `bt`, `wrongTotal`, `oneMore`, `done` |
| `solve` | `a`, `b`, `op?: '-'`, `ans`, `data: {a, b}`, `tools?`, `switch?` (with `plainSay`), `ask?` |
| `tool` | `tool: 'balance'\|'jug'\|<new component>`, `cfg`, then either `goal` or `check` with `example` |
| `mynotes` | The student completes the notes. |

**Figures:** `{ html }`, `{ bt: {...} }` (still blocks), `{ scale: [kg, max, tick, label, icon] }`, `{ jug: [l, cap, tick, label] }`, `{ tool: 'balance', cfg }` or `{ scatter: n }`.

**Item tags:** each item may carry `claim` and `dim`. `dim: 'flexible'` marks more-than-one-way tasks, which count toward the Flexible dimension.

## Rules that are checked

- **Never type an answer by hand.** Build every item with a helper that computes `ans` from its numbers, and give it `data` so `g23/tools/validate.js` can recompute it independently. (A hand-typed key, 243 instead of 343, once reached students.)
- **Detectors name listed misconceptions only, or `'slip'`.** A wrong answer is a hypothesis: give the important ones a probe that tests it. Mark `rightConfirms: true` only when a right answer to the probe really confirms the misconception, and say why in a comment.
- **Every narrated line goes through `S('caption', 'spoken'?)`.**
  - `~` is a short pause and `~~` a longer one.
  - Use the spoken form for numbers that read badly, like `words(n)`, and for names (`ma-MOOL`).
  - Captions stay short; Grade 2 students read little.
- **Language:** American spelling of number words in speech. British/international spelling in text is fine (litre, metre, colour), matching the existing modules. Use real minus and times signs.
- **Context:** at least one Riyadh setting and one wider-world setting. Use names from the context guide (Noura, Faisal, Lina, Omar, Reem, Yousef, Ji-woo, Arjun, Sofia, Daniel, Amara, Mateo). No pork, alcohol or religious objects as maths materials, and no assumed Western holidays.
- **Units and money** follow the decisions in `CONTEXT-AISR.md`: metric first, riyals before US coins.

## Make it, then prove it

Serve the repo with `python3 -m http.server 8765` from the repo root. Then:

1. **Validate:** `node g23/tools/validate.js <id>` must print `VALIDATION OK`.
2. **Preview:** open `g23.html?guest=1&m=<id>&mode=introduce` and play it yourself, or use step 4.
3. **Narrate:** `python3 g23/tools/narrate.py <id>`, only once the wording is final. The voice is Kokoro Heart (`g23/tools/voice.json`); never change it. The script voices only new or changed lines, into the audio repository (see "Narration" in `k10/CLAUDE.md`).
4. **Walk every mode:** run `node g23/tools/walk.js <id> <mode> <shots-dir>` for each of `adaptive`, `introduce`, `practice` and `assess`. Each run must show no `STUCK`, `missing clips: 0` and `errors: []`. The walk misses the first independent question on purpose: confirm that the follow-up question and the matching lesson appear.
   - **If the walk gets stuck on a new kind of task, check your module first.** If the module is right, say in your report that the walk tool needs to learn it.
5. **Read the screenshots,** including a phone-width check (390 px). Look for clipped or overlapping labels, answers given away in pictures, and text that is too long.

## Acceptance checklist (the coordinator checks it again)

- [ ] VALIDATION OK; all four modes walk cleanly; all clips present.
- [ ] Each of the seven parts does its job (see the table above).
- [ ] Every own-group has 2+ items, a support item and a micro-lesson; every independent item has a detector.
- [ ] Probes test competing explanations; lessons match what the probe found.
- [ ] Claims are specific and teacher-readable; misconceptions have labels and, where useful, warm-ups.
- [ ] AISR context rules followed; the transfer tasks are a different kind of task, not just a new story.
- [ ] Nothing in shared files changed; the report includes the catalog line.
