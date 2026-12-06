# How the adaptive lessons and Practice to 100 talk to each other

A design note for the sub-2d pilot (subtracting two-digit numbers), written so the same pattern can be used for every module. Sections 1 and 2 are built. Sections 3 to 5 are proposals, and the decisions for you are at the end.

## 1. The two halves have different jobs

| | Adaptive lesson (`g23.html?m=sub-2d`) | Practice to 100 (`g23-practice.html?mod=sub-2d`) |
|---|---|---|
| Job | Build understanding and gather **evidence**. | Build **fluency** through lots of independent tries. |
| Length | One assignment, 5–25 minutes. | Open-ended; the student comes back. |
| Questions | Written, checked screens with probes and short lessons. | Generated: new numbers every time. |
| When wrong | The detective: a probe question, then a short lesson that fits. | The worked steps and a tip, then a new question. After two misses in a row, a whiteboard example. |
| Output | Claims (supported, independent, flexible, transferable, retained) and misconceptions marked possible, likely or improving. | A score from 0 to 100, counts, time, whiteboard views and slip tags. |

The rule so far: **a practice score is never mastery.** It does not change the understanding matrix.

## 2. Shared language (built)

Both halves already use the same misconception tags. Practice reads wrong answers with the lesson's own detector, so "smaller-from-larger" means the same thing in both. Each practice skill now also lists the lesson claims and tags it trains (`claims` and `tags` in `G23_PRACTICE`, `g23/catalog.js`):

| Lesson claim or tag | Practice skill |
|---|---|
| break · smaller-from-larger, no-break | Break a ten to subtract |
| zero · across-zero | Subtract from a tens number |
| nobreak | Subtract tens and ones |
| line · wrong-way | Number line jumps |
| line · count-start | Count back ones |
| check · no-check | Check with addition; True or false? |
| flexible, explain | Count up to subtract; Take away 9, 19 or 29 |
| apply · op-confusion | Story problems; Missing numbers |
| (place value: tens as ones) | Take away tens |
| everything | Mixed review |

## 3. Lesson → practice (proposed)

1. **"Practise next" at the end of a lesson.** The summary screen names one or two practice skills, chosen from what the lesson saw:
   - a likely misconception goes first, e.g. smaller-from-larger → Break a ten;
   - then a claim that is still developing, e.g. zero → Subtract from a tens number;
   - if everything is secure, Mixed review (aim for the gold zone).
2. **"Recommended for you"** on the skill list: the same choice, marked with a ⭐ at the top of the list. All skills stay open; nothing is locked.
3. **Teacher Today actions.** For example: "3 students show smaller-from-larger in the lesson. Assign Break a ten to subtract (practice, aim for 70)." This is one click, like the existing follow-up actions.

## 4. Practice → lesson (proposed)

1. **Slips seen in practice become a "possible" need.** Three or more of the same tag in a student's last 20 practice questions shows on the Evidence page as "Seen in practice", marked *possible*. It never becomes *likely* there: only a lesson probe confirms a misconception. This matches how the detective already treats single answers.
2. **A practice score that falls** from 70 or more to under 40 adds a Today action: "Score dropped on Break a ten. Reteach with the short lesson (8 minutes)." This reuses the follow-up assignment.
3. **Retained evidence from practice (decision needed).** A score of 70 or more on a skill, reached at least 7 days after the lesson, could count as retained evidence for that claim. That would let practice replace the one-week check-back for students who keep practising.
4. **Practice within the lesson stays.** The lesson's own Practice mode is supported practice with pictures after a miss. Practice to 100 is independent practice afterwards. They don't replace each other.

## 5. Assigning practice (proposed)

Teachers can already assign lessons. Practice could be assigned the same way, with a target instead of a time:
- "Reach 70 on Break a ten to subtract by Thursday."
- The report shows who reached the target, who is stuck (many questions, score not rising), and who used the whiteboard a lot.

## Decisions for you

1. **Evidence:** should practice ever count as evidence? Options:
   - never (practice only);
   - only as *retained* (a score of 70 or more, a week or more after the lesson);
   - also as *independent*.
   *My suggestion: retained only.*
2. **Assigning:** should teachers be able to assign Practice to 100 with a target score and due date, or should it stay student choice? *My suggestion: both.*
3. **Who sees recommendations:** should students see "Practise next" and ⭐ recommended, or only teachers? *My suggestion: both, because it keeps students moving without the teacher.*
4. **Locking:** should practice skills stay locked until the lesson has introduced the idea? *My suggestion: no locks, just the ⭐.*
