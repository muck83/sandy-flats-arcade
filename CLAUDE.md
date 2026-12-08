# This repository holds two separate projects

Both are served by GitHub Pages from `main` (https://muck83.github.io/sandy-flats-arcade/). They share nothing: no files, scripts or styles. Work on one never edits the other.

| Project | Where | What |
|---|---|---|
| **Grade 8 arcade and warm-ups** | repository root | Grade 8 function games (the Undefined Saga), Climb, the unit checks, the daily MAP warm-up (`warmup.html`, `warmup-engine.js`, `warmup-teacher.html`, `skills/`), reels, the Apps Script backend (`backend/`) and Toddle prompts. See `README.md`, `SETUP.md` and `WARMUP-SIX-MONTH-PLAN.md`. |
| **K–10 conceptual maths platform** | `k10/` | Adaptive lessons, Practice to 100 and whiteboard worked examples for Grades 2–10, built on virtual manipulatives, with a teacher dashboard. **Read `k10/CLAUDE.md` before working there.** |

## Rules for both projects
- **No real student data in the repository.** It is public. Placement files, rosters and names stay off it. The K–10 demo classes use invented names.
- **Pull requests:** open one only when asked, and never merge without the user's explicit OK. Squash-merge is the usual choice.
- **Commits:** end each message with the attribution lines the session provides. Don't put model names in commits or pull requests.
- **Writing:** plain, short sentences; British/international spelling in student-facing text; no em dashes in student-facing text.
- **Printable documents** use a white page background.
- **Keep the repo clean:** don't commit screenshots or test output. `/*.png` is ignored; keep scratch files out of the repo.

## The warm-up is a design reference for K–10
The Grade 8 warm-up engine (`warmup-engine.js`, plan in `WARMUP-SIX-MONTH-PLAN.md`) is well designed, and K–10's Practice to 100 should borrow from it. Don't import its code: the projects stay separate. Ideas to reuse:
- **Daily quick review with spaced gaps** of 1, 3, 7, 14 and 30 days. A miss brings the skill back the next day.
- **Checking assumed skills:** one problem confirms a prerequisite the first time it comes up.
- **Credit for prerequisites:** right answers on a skill also count as review for the skills it builds on.
- **Stuck rule:** after 8 tries without success, offer a review of the weakest prerequisite and flag it for the teacher.
- **Growth view:** an estimated level per goal area, shown to the student, the teacher and parents.
- **Looking back:** students can reopen the notes from earlier skills.
- **Deep:** stretch problems right after mastery.

How these map onto K–10 is in `k10/NEXT.md` (backlog item "Spaced review").
