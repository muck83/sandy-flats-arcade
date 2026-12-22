# Ultimate mode: beat it and you can do Grade 8 maths

Approved by the teacher on 22 December 2026.

**Why:** one solo mode that covers every Grade 8 skill, where winning is real evidence that a student can do them all.

## What the student does
- `ultimate.html`. Five bosses, fought in any order. Each guards a group of skills, one armour plate for each skill.
- A right answer lands a hit. The first two answers on a skill both right break its plate; otherwise 3 of the last 4 right. A broken plate never comes back.
- No timer. A wrong answer costs a heart and shows the full worked solution; a fresh question on that skill comes back after the others. No hearts left: a rest screen lists the skills to practise (linked to the warm-up) and the student goes back in with three hearts.
- **Nova, the final:** opens on a later day than the last boss fell. One question from every skill, no skill names, no hints. A missed skill goes to the back of the queue and must be won back with two right in a row.
- **Silver crown:** Nova beaten anywhere. **Gold crown:** Nova beaten in class, in a run that only moves while the teacher has the final open.

## Skills
27, from the warm-up's own question makers (`skills/`). The design said 26: the angle-angle rule for similar triangles was missing, so `g-similar-triangles` joined the Shapes boss. Each skill lists the engine levels that match the Grade 8 standard (2 is On your own, 3 is stretch); level 3 is left out where it goes past Grade 8.

## Approaches considered
- **Reuse the warm-up's questions (chosen):** checked answers, worked solutions and figures already exist.
- Fast fight packs: quick to answer, but too short to show a student can do multi-step work.
- A new question bank: months of checking for no gain.

## Parts
- `fighters/ultimate.js`: the rules, no page or network code. Tests in `fighters/test/ultimate.test.js`.
- `ultimate.html`, `ultimate-app.js`, `ultimate.css`: the page. `warmup-engine.js` runs as a library (`SFA_ENGINE_LIB`): problems, answer boxes and figures only.
- `ultimate-teacher.html`: the class grid and the switch for the final.
- `backend/Code.gs`: `ultState`, `ultGate`, `ultClass`. Its switch is separate from the Unit Check switch, so opening one never opens the other.
- The final opens for one class at a time, for 90 minutes. A page must have heard from the script in the last 2 and a half minutes for an answer to count.
- Students sign in before they fight. Waiting questions are never sent to the script, so a second computer gets a different question.
- Two copies of a student's progress are merged when the page opens, and the script never lets an older copy replace a newer one.
- Progress saves under `g79`. It uses the `t: { skill: { n } }` shape, so `sfa-sync.js` keeps whichever copy has more answers.

## Limits
- Work done at home may have had help, so silver is not proof on its own. The teacher's page only shows gold when the session codes match sessions the script really opened.
- Until the teacher pastes the new `Code.gs`, silver works and gold can't be earned.
