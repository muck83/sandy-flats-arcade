# Trying the Grade 2–3 prototype

A working demo of the Revised Product Vision and the Teacher Assignment Workflow, with a dummy class. Everything is stored in the browser on one device. No real student data is used, and nothing is sent anywhere.

## Five-minute tour

0. **Teacher dashboard.** Open `g23-teach.html`. A printable one-page guide for teachers is at `curriculum/grade2-3/teacher-guide.html` (also linked in the sidebar). The left sidebar has:
   - **Today:** recommended actions, each with its reason and evidence; Dismiss or Snooze.
   - **Classes:** the understanding matrix of students × claims. Select cells or a column, then **Assign selected**.
   - **Curriculum:** the skill library and assign panel.
   - **Live:** activity, not mastery. Needs attention, temporary groups, projector mode hides names.
   - **Evidence:** a student × skill page with the probe question and **Confirm after probe / Reject inference / Add teacher note**, with an audit trail.
   - **Assessments:** concept bars and targeted repair.
   - **Teaching Studio:** starter, groups, resources. "Mark as taught" never changes mastery.

   There are two demo classes: **DEMO2** (Grade 2) and **DEMO3** (Grade 3, with subtraction and measurement data).
1. **Teacher: see a report.** Choose **Reports**, then the sample assignment.
   - It leads with the decision: a 5-minute warm-up ("How many hundreds hide in 14 tens?") for the 2 students whose follow-up answers point to the same regrouping gap.
   - It offers a one-click 8-minute follow-up for those 2 students, and an extension for the 3 secure students.
   - Below that are the learning needs with what each student actually did, and every student's evidence, with independent work kept apart from supported work.
   - Choose **Evidence** for a student, then **▶ Replay**, to step through what they built.
   - Six students are simulated, and each is labelled "simulated".
2. **Teacher: assign.** Choose **Assign a skill**, then **Assign** on a skill. Choose the class, the learning time (5, 10, 15 or 25 minutes) and, under Additional settings, the approach:
   - **Adaptive** (the default)
   - **Introduce**
   - **Practice**
   - **Assess**

   You can also assign to selected students. The **This week in Grade 3** filter shows the skills that match the AISR Grade 3 calendar.
3. **Student: sign in and learn.** Open `g23.html` and type the class code **DEMO2**. Tap 🦊 Noura or 🐢 Faisal, who are empty and yours to try. The assignment is on the landing page.
4. **Try a wrong answer on purpose.** For example, answer 243 for "2 hundreds, 14 tens and 3 ones".
   - Instead of a lesson, you get a follow-up question that tests the likely cause.
   - Then you get a short lesson chosen from your answer, then a fresh question.
5. **Back to the report** to see the new student's evidence and needs.

Lessons fit a laptop window without scrolling: the picture sits beside the question and the card shrinks to fit.

To start over, choose **Reset demo data** on the teacher page.

## What is built, from the vision documents

| Vision idea | In the demo |
|---|---|
| Assign a familiar skill in seconds | Search, Assign, then pick the class, time and approach. Adaptive is the default. |
| One workspace, flexible sequence | The same module runs as Adaptive, Introduce, Practice or Assess. There is also a check-back a week later. |
| Misconception detective | A wrong answer is a hypothesis (possible). A follow-up question tests it (likely or unconfirmed). A matching lesson follows only when the evidence supports it. Then a fresh question verifies it (improving). |
| Observe the method, not just the answer | Block actions and number-line jumps are recorded. The engine names a method only from a pattern of jumps, never one click. When no tool is used, it asks the student and labels the answer as what they said, not what was observed. |
| Strategy switching | "Solve it, then show it a different way". The second way must be a different kind of method. |
| Connected representations | Blocks, place-value chart, expanded form and number line update together. Dragging the number-line point rebuilds the blocks. |
| Thinking replay | Step-by-step replay of what a student built, for class discussion. |
| Evidence, not percentages | Supported, independent, flexible, transferable and retained are each reported as demonstrated, developing, not yet shown, not yet assessed or insufficient evidence. There are specific claims per skill. |
| Learning-time budget | Each session stops at the assigned time and reports what was shown. Mastery is never awarded for the time. |
| Next teaching decision | A recommended warm-up with a projector page, a follow-up for the students who need it, and an extension for secure students. |
| Validated answers | Every answer is computed from the problem's data and re-derived by `g23/tools/validate.js`, which also checks each follow-up question and detector. |
| AISR context | Riyadh contexts (date farm, souq, Riyadh Metro), Arabic maths words, and the Grade 3 calendar in the skill library. |

## Not built (decisions or later work)

- **Real accounts and central records.** The demo store (`g23/store.js`) has the same functions a pilot backend would need (Apps Script and a school-owned Sheet).
- **The knowledge network.** Each built module lists the skills that come before it (`after` in `g23/catalog.js`). The teacher's Evidence page shows needs from those earlier skills, and Today recommends checking them when a student struggles. Students' lessons don't yet start from earlier evidence on their own.
- **Inferring strategies beyond tool patterns.** Deliberately left out: the engine asks the student instead.
- **Narration for the newer modules.** The first 17 modules are voiced by Bella. The rest use the browser voice until the ElevenLabs quota resets on 30 December; then run `sh g23/tools/narrate-all.sh`.

## The modules

Every module on the Grade 2–3 curriculum map is built: place value, addition and subtraction, multiplication and division, fractions, measurement (length, mass, capacity, temperature, time, money), data and geometry, with ten shared manipulatives. `python3 g23/tools/status.py` prints the full table. In the teacher library, search by skill, strand or standard, or use the "This week in Grade 3" filter.

## Subtracting within 1,000 (built for AISR Grade 3, Unit 2)

- **Apple Tree Farm** opens the module, as in the unit.
- **Two tools:** blocks that break into tens and ones (including across zeros, like 400 − 162), and an open number line with jumps of 100, 10 and 1, backwards or forwards.
- **The detective** separates three errors:
  - taking the smaller digit from the larger in each place (52 − 27 = 35)
  - trouble breaking across a zero
  - adding instead of subtracting
- **Two ways:** strategy-switch questions accept counting back, counting up or take-too-much-and-give-back.
- **Problems:** estimating with rounding to the nearest hundred, desert word problems (a rally, a camel market) and two-step problems. If a student stops after the first step of a two-step problem, that is recorded.

## Practice to 100 (pilot: subtracting two-digit numbers)

Endless practice on one skill, with a score from 0 to 100. Students find it on their home page (Grade 2 classes); teachers see it on the class page, under the understanding matrix.

- **Fresh numbers every time.** The generator (`g23/practice/sub-2d.js`) gets harder as the score rises: no breaking a ten (0–29), breaking a ten (30–59), zeros and story problems (60–89), then missing numbers in the gold zone (90–100).
- **Scoring (our own design).** A right answer adds 10 below 50, 7 below 70, 5 below 90 and 2 in the gold zone. A wrong one takes off 3, 5, 7 or 9. About 17 right answers in a row reach 100.
- **After a wrong answer:** the worked steps, a number line showing the jumps, and a tip chosen from the answer (the same misconception tags as the sub-2d lesson). Then a new question.
- **Whiteboard for struggling students:** after two wrong answers in a row, a worked example plays by itself before the next question, drawn step by step like a teacher at the board (tens as sticks, ones as dots, breaking a ten, crossing out; number-line jumps for missing numbers). It uses similar numbers, never the child's own, and is read aloud. Any question also has "📋 Show me an example". Watching never costs points.
- **Teacher panel:** score, best, questions, whiteboard views, accuracy, time and each student's most frequent slip. A practice score never changes the understanding matrix.
- **Checked:** `node g23/tools/validate-practice.js` makes 48,000 questions and re-derives every answer, level and tip.
- Mechanics only: no IXL questions, wording, look or names are used.

## Grades 4–10 and all of Practice to 100

There is now one flagship lesson per grade from 2 to 10. Every Grade 2–3 practice module is complete: two-digit subtraction, two-digit addition, place value and subtracting within 1,000. In total there are 117 practice skills, each with a whiteboard worked example. Class codes `DEMO4` to `DEMO10` sign in to each grade. See `curriculum/k10/README.md` for the full list, the new manipulatives and what is not done yet.
