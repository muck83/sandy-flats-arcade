# Integer Fighters: making Tag team clear

Approved by the teacher on 16 December 2026 ("that sounds right, run with it").

## Why
Students in Tag team don't know that bench answers fill the Tag bar, and they don't know which fighter on the stage is theirs.

## What changes (display only; no rule or scoring changes)
1. **How-to card** on each phone during the Get ready countdown, before the bell:
   "You and <partner> are a team. One fights, one waits on the bench." /
   "On the bench, every right answer fills your Tag bar." /
   "Full bar? Press Tag Team! for a team question and a big hit. Press Tag to swap places."
   With a bot partner, the partner's name is the bot's name.
2. **"YOU" marker** above the student's own fighter on their phone's stage, in the team colour. It follows them when they tag in or out (on the bench row too).
3. **Role pill**: "You're fighting as <Fighter>. Answer to hit." / "You're on the bench. Right answers fill the Tag bar." (tag question pill unchanged).
4. **Tag bar on the phone** under the pill: 5 notches that fill with the team's bar; when full: "Full! Press Tag Team!" and the Tag Team! button glows (no glow with reduced motion; a steady highlight instead).
5. **Board reminder** during Tag team rounds, one line: "Bench answers fill the Tag bar. Full bar: Tag Team!"

## Approaches
- Chosen: add the cues to the existing views (play.js teamMatchView, rig.js team stage HUD, host.js board).
- Rejected: a separate tutorial screen before the round (students skip it, and it delays the class).
- Rejected: a pop-up the first time a bar notch fills (too late; the confusion starts at the bell).

## Constraints
British spelling, no em dashes, readable at 390 px and on a projected board, works with reduced motion, no change to team.js rules or logic.js damage. Bump `?v=` letters for changed files.

## Left to the builder
Exact placement and styling of the marker, card and phone bar, matching the existing look.
