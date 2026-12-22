# Integer Fighters: teamwork in Tag team (design)

Approved by the teacher on 22 December 2026: "audit tag mode to make it more interactive between team mates", then
"Build all four".

## Why (what the audit found)
- A benched student's 8 to 11 right answers a fight never land a hit.
- Filling the bar gave no edge: it opened a race the other team won as often (48% in simulated fights).
- The team question was four people racing alone. Partners could not talk, and teamwork was never shown.

## What changes
1. **Combos.** Both partners right within 4 s of each other: the benched fighter leaps in for a small extra hit.
2. **A split team question.** A full bar gives the team one question in two halves. The one who pressed works out ▲; the
   partner then uses ▲. The value appears on the partner's screen, so they need not sit together. Both halves right: the
   signature team move. Meanwhile each opponent answers a question of their own: each right answer blocks a quarter, so
   both together block half. A wrong answer can be tried again after 2 s. If a half is not done in 5 s, the partner can
   see it and help, so one stuck or disconnected student never sinks the team. Each half has 9 s and none can be called
   in the last 15 s, so a team in the lead cannot freeze the fight by not answering.
3. **Quick calls.** Ready-made only, no typing: "Tag me in!", "I need help!", "Nice hit!". If the partner answers
   "Tag me in!" or "I need help!" by pressing Tag within 5 s, the fighter coming in lands a bonus hit.
4. **Teamwork score.** Combos, team moves, blocks and assisted tags are counted. Shown to each student after the fight,
   and the board names the round's best teamwork.

Bob does his part for a student without a partner: he answers his half and comes when called.

## Constraints
- Every screen works out the same fight from the logs. No Firebase rule changes (all entries stay in the student's own
  answers path).
- Right answers still decide fights. Set by simulation: an equally accurate team that works together should win
  60 to 65%; a clearly more accurate team should still win most fights against a team that only cooperates better.
- British spelling, no em dashes, 390 px phones, reduced motion.

## Approaches
1. Extend the team fight with new log entries (chosen): one referee, one set of tests.
2. Chat between partners: rejected, cannot be supervised.
3. One shared screen for both partners: rejected, they have a device each and may sit apart.

## My calls
Combos and assisted-tag hits have a wait between them so they cannot be farmed. Standings are unchanged: teamwork wins
fights, it is not a second league table.

## What the simulation gave (600 fights a row, Integers level 1)
| Team A | Team B | A wins |
|---|---|---|
| teamwork | plain tags, bar never used | 80% |
| teamwork | bar and plain tags, no calls | 56% |
| 90% right, tags only | 70% right, full teamwork | 69% |
| 90% right, bar and tags | 70% right, full teamwork | 84% |
