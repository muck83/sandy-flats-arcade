# Dustball: design

"Dustball" is a working title. A live, one-against-one baseball game for Grade 8: students join with a PIN, are paired
up, and take turns to pitch and bat. A play at a base that could go either way becomes a short maths duel in the
Integer Fighters style. Decisions marked **(teacher)** were made by the teacher in the design conversation; the rest are
Claude's calls and can change.

## Intent
- An amazing baseball game in its own right **(teacher)**, fun with the maths switched off.
- Maths only where it makes sense, above all in the fight for a base **(teacher)**.
- For students who don't know baseball well: none of the finer points **(teacher)**.

## Constraints
- Every student has a MacBook **(teacher)**: trackpad and keyboard, full-quality graphics. Not designed for phones.
- Static site, no build step, public repository: no student data. Looks good projected at 16:9.
- Inspired by an old console game only in its idea (fighting for a base). All names, art, sounds and text are original.
- British spelling, short sentences and no em dashes in student-facing text.
- `fighters/` files are shared: read them, don't change them unless there is no other way, and keep their tests passing.

## The rules a student sees
1. Hit the ball and run. Get all the way round the bases to score.
2. Three strikes and you're out. A miss, a foul, or a pitch you let go is a strike.
3. You're also out if your hit is caught, or if the ball beats you to the base.
4. Too close to call? Duel for the base.
5. Three outs, then swap.

No walks, stealing, bunting, tagging up or foul exceptions. Every pitch crosses the hitting zone.

## Batting and pitching
- **Batting:** the view is from behind the plate. The trackpad moves one bat circle; it must cover the ball. Space swings.
  Holding space from early on charges a power swing: more power, smaller circle. Early goes left, late goes right.
  Feedback is instant ("Perfect!", "Just early") and shows how far the ball went. An aim ring helps new players and can be
  switched off.
- **Pitching:** the view is from behind the pitcher. Pick fast, slow or curve, aim, then stop a moving marker. A poor
  release is slower and drifts to the middle.
- **Fielding:** mostly automatic. The nearest fielder runs; the student presses space at the right moment to catch; the
  throw goes to the best base. The batter's one choice is stop or go for one more base.
- Characters are Integer Fighters' cast. They differ only in looks, never in strength.

## Where the maths is
- **Base duels.** Started by a close throw, by going for one more base, by a play at home, or by a ball just clearing the
  fence. Both students get the same questions. First to 3 hits, or the leader after 15 seconds; a tie goes to the runner.
  About two or three an innings, with a cap for each half.
- **The dugout.** While the teams swap, both get 30 seconds of questions. 2, 4 and 6 right earn one, two and three
  power-ups: a big swing when batting, a special pitch when pitching. Everyone starts with one.
- No maths in the at-bat, the catch or the running. A wrong answer is never shown to anyone but that student.
- Question packs: Integers, Functions, Ratios and percentages, reused from `fighters/packs/`.

## Class game
- Host board behind the teacher PIN; 6-digit game PIN and QR code; Firebase as in Integer Fighters, in a new `dustball`
  branch of the rules that the teacher publishes by hand.
- Pairing: random first, teacher can swap; rematches by similar record. Odd one out plays Bob's team, never twice running.
  A late joiner starts against Bob or another late joiner. Bob takes over for a dropout after about 20 seconds and gives
  the place back if they return.
- Settings: innings (3; 1, 2, 5), time limit (15 min; 10, 20, none; no new innings starts after it), question set and
  level, dugout (30 s; 45 s, off), duels (normal; lots, off), pitch speed (normal; gentle, fast), most runs in a
  half-innings (5; 3, none), ties (one last duel; leave it), pairing (random; similar records; teacher's choice).
- Board: one featured game large, every other game's score, innings, outs and runners around it, cuts to duels. Awards at
  the end. Early finishers take batting practice.
- Single games with optional rematches. A championship is out of scope for now.

## Approaches considered
1. **Every screen works the game out from both students' logged actions (chosen).** A pitch and a swing are small
   entries; a pure function turns them into the play. Swings are timed on the batter's own device, so lag never causes a
   miss. It is how Integer Fighters works.
2. The board runs every game. Rejected: all games freeze when the board's wifi drops.
3. Streaming positions in real time. Rejected: school wifi, and two screens could disagree about a close play.

For the look: a real 3D park (three.js, kept in the repository) with the cast as pixel-art figures standing in it
(chosen), over a flat 2D park (weaker ball flight) and full 3D characters (would lose the cast students know).

## Anti-goals
- A student sitting with nothing to do while the other acts.
- A screen where a newcomer can't tell what to press.
- Maths that interrupts a pitch.
