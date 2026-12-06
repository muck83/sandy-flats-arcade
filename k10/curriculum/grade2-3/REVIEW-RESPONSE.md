# Response to the December 2026 audit, strategy and UI brief

How the place-value flagship (`pv-bundle`) was changed in response to three documents:
- the Mathematics Module Audit
- the Learning and Mastery Strategy
- the UI Design Brief

Each item is marked **done**, **partly done** or **next**, with the reason when it isn't done.

## Module audit

| Priority | Item | Status |
|---|---|---|
| Critical | Answer key: 2 hundreds, 14 tens, 3 ones is 343, not 243 | **Done.** Every answer is now computed from the problem's own numbers. `g23/tools/validate.js` re-derives each answer independently, and on the old file it reports "the words show 2 hundreds 14 tens 3 ones = 343, but it is keyed 243". |
| Critical | False-positive mastery | **Done.** A revealed answer never counts. Evidence records whether the student solved it (not revealed), whether they were right first time, and whether they asked for the picture. |
| Critical | Changes possible during the trade animation | **Done.** Every button is locked while a trade animates. A pending trade can't fire after a reset. |
| High | Misconception-based adaptive learning | **Done.** A miss in "On my own" launches a short lesson aimed at that kind of mistake (digits and places, counting blocks, 10 tens make a hundred, breaking a hundred, 1 ten = 10 ones), then a fresh question of the same kind. |
| High | Open-ended number building | **Done.** All four suggested activities are in: the same number three ways, find the mistake and prove it with blocks, building with no hundreds (any correct answer counts), and an always/sometimes/never question about trading. |
| High | Bigger independent and transfer banks | **Done.** 5 kinds of independent question with 3 items each, plus a support problem and a mini-lesson for each kind. Transfer has 2 tasks of different kinds (combine into a number, split a total into tens) chosen from 4. |
| High | Record actions and strategies | **Done.** Packs, opens, adds, removes, early trade attempts, undos, resets, picture requests and the ways found are all saved with each answer. |
| High | Central progress tracking | **Next.** This needs a sign-in for Grade 2–3 students, so it's a decision for the school. Progress is saved on each device for now. |
| Medium | Animations that show the relationship | **Partly done.** The 10 pieces visibly leave before the new unit appears. A fuller animation is next. |
| Medium | Delayed review and retention | **Done.** A check-back runs automatically a week after finishing: 3 questions, and the result feeds the mastery status. Saved on each device. |
| Medium | Student-generated notes | **Done.** Students complete each note by choosing the missing word. |
| Medium | Accessibility, narration and touch testing | **Partly done.** Automated runs at desktop, tablet (both orientations), Chromebook and phone sizes, plus keyboard-reachable controls. A real-device and screen-reader test with students is next. |
| Manipulatives | Students decide when a trade is possible; direct digit choice; undo and reset | **Done.** In explore, the trade button is always there, and the student finds out that a box needs exactly 10. The dials have a tap-to-choose digit pad. Undo and "Start again" are on the blocks. |
| Manipulatives | Drag and select groups | **Next.** It must keep a non-drag alternative, which is the current buttons. |

## Learning and mastery strategy

| Item | Status |
|---|---|
| Three assignment options: adaptive learning (default), learn a new concept, quick practice | **Done.** Choose with `?mode=adaptive`, `learn` or `practice`, or from the teacher skill library (`g23-teach.html`). Adaptive takes about 10 screens if all goes well, learn about 33, practice about 14. |
| Start with questions, teach when needed | **Done.** Adaptive begins with one question of each kind. A miss launches a mini-lesson, then a fresh question. |
| Reuse the seven stages | **Done.** The same content combines differently per mode. In adaptive and practice modes, notes become a 📒 reference panel. |
| Four mastery dimensions | **Done.** Understanding, skill, application and retention, plus how the student worked (with pictures, with help, on their own, somewhere new). |
| Teacher dashboard with misconception groups | **Next.** It needs central records (see above). The evidence it would use is already recorded. |
| Eight components per skill | Diagnostic, discovery lesson, manipulative, mini-lessons, guided, independent, transfer and retention banks are all present in `pv-bundle` and checked by the validator. |

## UI design brief

| Item | Status |
|---|---|
| Three visible stages instead of seven | **Done.** Explore, Understand and Master (and Review for a check-back), each with a progress bar. |
| Design tokens and type | **Done.** Navigation #254761, Mastery #398266, Discovery #D5A24D, Support #6C9BC6, Canvas #FCFBF7, Nunito Sans, touch targets of at least 48 px. |
| Sound helpful, not required | **Done.** Every line is written on screen. The opening screen says so, and sound and Arabic choices are remembered. Arabic text is marked right to left. |
| Restart behind confirmation | **Done.** It's a small link at the bottom with a confirmation. |
| Session progress separate from mastery status | **Done.** "Session complete" is shown separately from Not yet assessed, Developing, Mastered (with check-back due) or Review due. Small samples show "2 of 2" and "only a little evidence so far" instead of a percentage. |
| Student landing page | **Done.** "Ready to explore?" with today's assignment, Explore maths, Practice zone, Review and My journey. |
| Teacher skill library and one-click assign | **Done.** `g23-teach.html` searches all 43 planned modules by title, strand or standard. Assign, then copy, produces a link in a few seconds. |
| Assign to groups, set duration, class reports | **Next.** These need central records. |
| Controls reachable without scrolling on tablets | **Done.** The Check button is visible without scrolling at 1024×768, 1366×768 and 768×1024. The model takes about half the screen. |
| Drag interactions | **Next.** Tap and keyboard alternatives exist now. |

## Acceptance checklist (from the brief)

- Start, resume, restart, confirmation and saved progress: **tested** automatically.
- All stages, prompts and independent assessment: **tested** in all three modes and the check-back.
- Every trade, undo and reset, with value conserved: **tested.** The validator checks every task can be completed with the buttons it allows.
- Correct and incorrect answers, support and transfer: **tested.** The runs miss on purpose to confirm remediation.
- Sound, captions and Arabic: all 150 clips present. Keyboard reaches every control. A screen-reader pass is **next**.
- Tablet, desktop and refresh: **tested** at sizes. A real-device and low-bandwidth test is **next**.
- Teacher assignment and mastery evidence kept separate: assignment links **work**. Completion records for teachers need central records.
