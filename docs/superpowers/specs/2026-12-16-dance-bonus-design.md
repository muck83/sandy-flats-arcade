# Integer Fighters: dance bonus attack

Approved by the teacher on 16 December 2026 ("that sounds right, run with it").

16 December 2026: the teacher changed the dance to every 8 correct answers.

## Intent

After every eight correct answers, a student gets a short arrow-matching moment, in the style of a dance game.
If they match the pattern, their fighter does a big finishing move. Each fighter has its own pattern.
It is a burst of fun and a goal to chase. Maths must still decide who wins.

## Goals

- A dance chance after every 8 correct answers since the last dance (not 8 in a row).
- 4 arrows scroll past and the student has about 4 seconds to match them.
- Phones get four big arrow buttons. Chromebooks also take the arrow keys.
- Each fighter (the 8 playable fighters and the 7 bosses, who can be unlocked and played) has its own 4-arrow pattern.
  All patterns are the same length, so none is easier.
- Result: all 4 hit does 18 damage; 3 of 4 does 10; fewer does 0. The same for every fighter.
- The finisher is the fighter's own special move, played in slow motion with a dance banner. A miss shows nothing.
- The other player keeps answering during the dance. The dancer's own question timer waits.
- The projected board shows "<name> is dancing!" and then the finisher.
- Bots dance too (Solo, Tag team, Path to Glory bosses), at a set success rate.
- Reduced motion: the arrows sit still on screen instead of scrolling.

## Non-goals

- No new animation per fighter: the finisher reuses each fighter's special.
- No music timing or beat matching. The arrows are a fixed-speed sequence.
- No change to question sets, XP or the class leaderboard rules.

## Anti-goals

- A fast thumb beating a fast head. The dance is capped (at most 18 per 8 correct answers, and the
  dance takes time away from answering).
- Any fighter being stronger than another.
- The board, the two phones and a late-joining viewer showing different fights.

## Constraints

- Every fight is rebuilt from the answer logs on each screen (`fighters/logic.js` `F.simulate`, and
  `fighters/team.js` for Tag team). So a dance result must be written into the player's log like an answer,
  with its time. Tag team already has tagged entries such as `['tag', at]`; the dance uses the same idea.
- All damage comes from the rules table in `fighters/logic.js` (`F.RULES`). The dance damage goes there.
  `fairness.test.js` must keep passing and gain dance cases.
- The simulation must ignore a dance entry the player was not entitled to (fewer than 8 correct since the last
  dance), so a tampered log can't add damage.
- Works on school Chromebooks and phones, and reads on a projected board.
- British spelling and no em dashes in student-facing text.

## Approaches

1. **Dance as a log entry, scored by the simulation (chosen).** The phone runs the arrow moment, then writes
   `['dnc', hits, at]` to the log. The simulation checks entitlement and turns hits into damage. Every screen
   agrees, and tampering is limited by the entitlement check.
2. Dance as a special kind of question in the question set. Rejected: it would mix with packs and the bonus
   question, and the arrows aren't maths.
3. Dance shown on the phone only, with no damage. Rejected: dancing costs answering time, so with no payoff
   students would skip it.

## Decided

- Counting: correct answers since the last dance offer, whether or not the student danced. Bonus questions count.
- The offer appears between questions, after the 8th correct answer. The student can tap "Skip".
- If the match clock runs out mid-dance, nothing is written.
- In Tag team, only the fighter on the floor dances, and the count belongs to that fighter.

## Settled after the builder check (my calls)

- **Log entry:** `['dnc', hits, at]`, with hits 0 to 4. A skip writes `['dnc', 0, at]`, so the offer boundary is in
  the log and a reload doesn't offer it again. `F.normLog` keeps accepting only 4-element answers; dance entries
  are read separately.
- **Entitlement:** each dance entry needs 8 correct answers by that player after their previous dance entry.
  An entry without that is ignored. This caps it at 18 damage per 8 correct answers.
- **What counts as correct:** any answer with ok = 1, including bonus questions and slow "blocked" answers.
  In Tag team, only the player's own answers while on the floor count; bench answers (the tag-bar questions) don't.
  A player's count carries across tags.
- **Timing:** `at` is when the dance ends and the finisher lands. The offer starts after the 8th correct answer.
  The next question's timer starts after the dance, so dance time doesn't count in `took`.
  Past the match clock or after a KO, the entry is ignored, as answers are.
- **Tag team:** the Tag buttons are hidden during a dance. A dance entry obeys the same rules as an answer:
  ignored if the player is not on the floor at `at` or a tag question is open. It hits the other team's
  fighter on the floor.
- **Meter and streak:** a dance changes neither.
- **Results:** dance entries don't add to `right` or `took`, so the tiebreaks are unchanged. Damage dealt
  still counts, as all damage does.
- **Bots:** dances come from a separate seeded random stream, so existing bot plans stay identical.
- **Firebase:** answer logs are stored without shape checks in the rules (`showdown/database.rules.json`),
  so the new entry needs no rules change. The builder must confirm the clash `ans` path too.

## Left to the builder

- The exact arrow speed and hit window, within "about 4 seconds for 4 arrows".
- The dance banner's look, which should match the existing callouts.
- The bot success rate (suggested: all 4 about half the time, 3 about a third).
- Which arrows make up each fighter's pattern, as long as no two fighters share one.
