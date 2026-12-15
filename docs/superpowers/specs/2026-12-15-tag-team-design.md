# Integer Fighters: Tag team mode (design)

Approved by the teacher on 15 December 2026 ("that sounds right, run with it"). Built after Path to Glory, on top of it.

## Intent

A second mode for the live class game where students fight in pairs. It gets partners working together, makes switching a tactic, and keeps the whole class busy: the partner on the bench is still answering questions. A race question that either team can set off ends in a spectacular signature team move.

## Goals

- Teams of two, fighting team against team, one fighter each on stage.
- Switch partners at any time with Tag.
- The benched partner answers questions to fill the team's Tag bar.
- A full bar sets off a tag team question for all four students; the first team to answer does its signature team move, the biggest animation in the game.
- Odd numbers never leave anyone out: Bob fills in.

## Non-goals

- No tag team practice mode yet. Path to Glory stays single player.
- No change to Solo mode's rules.

## Anti-goals

- Idle students: no one should only watch for long.
- A signature move that wins the fight by itself against a healthy fighter.
- Fights that can disagree between devices: every device and the board must show the same fight, as Solo does today (worked out from answer logs).
- Lag or load beyond Solo on school Chromebooks and phones.

## Setting up

- On the board, before starting, the teacher picks **Solo** or **Tag team**.
- Students join with the PIN and pick a fighter, as now (unlocked Path to Glory bosses included).
- When the teacher presses Start, the board pairs students at random into teams. The teacher can swap any two students before starting.
- With an odd number of students, one student gets **Bob Loop** as a partner. Bob answers and fights by his bot plan; the student decides when to tag.
- With an odd number of teams, the team left over fights a team of two bots (Bob and one other bot fighter), and no team gets the bot team twice in a row.
- Teams stay the same for the whole game.
- The bot team is Bob plus one other bot fighter (teacher: "that makes sense").

## The fight

- The **active** partner answers questions and fights exactly as in Solo.
- The **benched** partner answers their own questions. Each right answer fills the team's **Tag bar** by one notch; five notches fill it. Bench answers don't hit anyone.
- Either partner can press **Tag** to swap who is fighting. There is a 3-second wait between a team's tags.
- Each fighter keeps their own health. **The fight ends when any fighter is knocked out** (that fighter's team loses), or at the bell, when the team with more total health wins.

## The tag team question

- When a team's bar is full, either partner can press **Tag Team!**. The bar empties.
- All four students get the same quick question.
- The first correct answer wins it for that student's team. A wrong answer locks that student out of that question; their partner can still answer.
- **The winning team does its signature move:** slow motion and a dimmed stage, a team banner with both fighters' names, and both partners rushing in together for a combined finisher. It does big damage: enough to finish a hurt fighter, never enough to knock out a fighter at full health on its own.
- If nobody answers in 10 seconds, nothing happens.
- While a tag team question is open, the ordinary fight pauses for everyone. The teacher asked for a simple animation: the fighters back off from each other while the question is open, then step back in.

## Rounds, standings and the final

- Each round pairs teams against teams, avoiding rematches where possible.
- Standings rank teams: more wins, then more right answers, then the lower time (the existing tie-break, per team).
- The final is the top two teams, best of three.

## The board

- Both active fighters fight in the middle; the benched partners stand at the edges.
- Each team's Tag bar sits under its health bars.
- The tag team question and the signature move are shown big, as the final is today.

## Constraints

- Every fight is worked out the same way on every device from logs: answer logs per student plus Tag and Tag Team! events with their times (`at`, ms since the match start), as Solo does with two answer logs (`F.simulate`, the director, `host.js` as referee).
- Same questions and packs as Solo (the teacher's chosen pack and level).
- Works on school Chromebooks and phones and looks good projected.
- British spelling, no em dashes in student-facing text.
- The repository is public: no student data in it.

## Approaches

1. **A second mode of the live class game (chosen).** Reuses the PIN, rooms, board, rounds, final and the referee; adds team pairing, team logs and the team fight.
2. A separate game: would rebuild all of that.
3. Solo fights with a team score on top: no switching and no shared fight, so it misses the point.

## Left to the builder

- The exact signature move choreography per pair (it should use both fighters' own looks and feel bigger than any special).
- The tag question's damage value within the rule above.
- How the bot team and Bob as a partner tag (simple rules are fine).

## Calls settled after the builder check (controller's calls)

- **"Pause" during a tag team question:** the match clock keeps running (a tag question lasts 10 s at most). While it is open, every device in that fight shows the tag question instead of ordinary questions, so no ordinary answers are made and no ordinary moves start; moves already queued finish. No clock freeze and no shifted times.
- **Who wins a tag team question:** the lowest `at` among correct answers, by the same server-offset clocks as Solo; a fixed tie-break (left team, then student id). Every device and the board decide it the same way from the logs.
- **Tag and Tag Team! events:** each student records their own presses in their own log, as extra entries in their existing answer path where the database rules allow it, so that no new rule paths are needed. If the rules must change, the teacher has to publish new rules in Firebase, as for the first Fighters release: the builder says so plainly and updates `showdown/database.rules.json` and the setup notes. The fight logic merges both partners' events, drops a tag that comes within 3 s of the team's last tag, and treats simultaneous presses as one.
- **Question streams:** one continuous question stream per student across active and bench stints. Any correct bench answer gives one notch, whatever its speed. A wrong bench answer does nothing.
- **Per-fighter state:** each fighter keeps their own health, streak and special meter through swaps. Streaks count only active answers.
- **Hits and the bench:** damage only hits the active fighter. The bench is safe and there is no healing, so tagging out a hurt fighter is a real tactic.
- **Signature move damage:** 30 (a special is 20, health is 100), to the other team's active fighter.
- **Team standings:** wins, then both partners' right answers (bench included), then the lower total time. Bob's answers don't count toward a team's totals.
- **Bob and the bot team:** fixed seeded plans as in Solo. Bob as a partner tags only when his student partner does and fills the bar with his own right answers while benched. The bot team tags about every 15 s and answers tag questions by its plan.
- **Leaving:** a partner who drops out mid-fight stops answering; the team carries on. Students marked gone before Start are left out of pairing.
- **Unlocked bosses** can be picked in Tag team as in Solo.
