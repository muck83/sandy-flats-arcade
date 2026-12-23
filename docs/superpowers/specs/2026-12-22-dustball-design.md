# Dustball: design

"Dustball" is a working title. A live, one-against-one baseball game for Grade 8: students join with a PIN, are paired
up, and take turns to pitch and bat. A play at a base that could go either way becomes a short maths duel in the
Integer Fighters style. Decisions marked **(teacher)** were made by the teacher in the design conversation; the rest are
Claude's calls and can change.

## Intent
- An amazing baseball game in its own right **(teacher)**, fun with the maths switched off.
- Maths only where it makes sense, above all in the fight for a base **(teacher)**.
- For students who don't know baseball well: none of the finer points **(teacher)**.

## Changes after the first approval (22 December 2026)
The teacher then asked for the complete game with gameplay and 3D first, more of what made the game that inspired it fun,
and **the maths inside the base fights, done the way Integer Fighters does it**, with upgrades that carry on as a player
builds a team. Where this section and the rest differ, this section wins.
- **Research.** People remember the fights at the bases, damage that lasts, visible weapons, and a team that grows with the
  money from each game. They disliked fights that dragged, unfair computer players and plain baseball. So: duels of at most
  20 seconds, energy that carries over between duels, gear that shows on the character, pay for losing as well as winning.
- **Five a side.** A team is five characters who both bat and field, so each one matters.
- **The dugout quiz is gone.** The duel is the only maths. Its damage, chains and specials come from `fighters/logic.js`.
- **Stars** (up to three a side) come from play: a perfect swing, a strikeout, a catch, a duel won. One star buys a star
  swing or the pitcher's own star pitch (comet, zigzag, ghost or freeze).
- **Gear works in both places:** power sleeves (further hits; more damage), rocket boots (faster running; answers count as
  quicker), iron mitt (more reach; a shield), cannon arm (faster pitches; special charge). Three levels each. It is kept
  small enough that knowing the maths beats having the gear (there is a test for this). The board can switch gear off.
- **The season:** seven teams led by the Path to Glory bosses. Beat a team and its leader joins the club. Bosses already
  beaten in Integer Fighters join too.
- **Extra duels:** a ball just clearing the wall can be robbed by an outfielder who wins a duel.
- **Batting is one press (teacher, after playing it):** aim, then press Space once. No holding to charge; power comes from a
  well-timed, well-aimed swing. The aim ring closes, and turns green, exactly when to press. A miss is slowed down, the
  batter spins round, and the bat circle and the ball are left on screen to show the gap.
- Ties stay ties. Normal is at most two duels in a half, lots is four.
- **Clubs and XP are in the arcade profile (teacher).** The club is its own record, `g56`, not part of `g99`: any page can save
  `g99` whole from an older computer, and a club must not be lost that way. `dustball/profile.js` fetches the newest copy when
  the page opens and joins it with this computer's (`C.merge`); coins are always coins earned minus gear bought. XP goes into
  `g99`: a class game pays 40, 25 or 15 plus 2 for each right duel answer, up to 75, once; a game against the computer pays 30
  or 10 plus the same, up to 50 a game and 150 a day. A club made signed out is offered to the next student who signs in.
- Not built yet: Dustball gear showing in Integer Fighters (it must not make fighters unequal there), a class championship.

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

## Playing another student (added 23 December 2026)
- One shared lobby in room `000000`; each student writes only their own entry. `dustball/match.js` pairs them. Whoever
  invites makes a game room, and neither leaves the lobby until both are seen in it, so nobody waits for a student who was
  paired elsewhere. No change to the Firebase rules.
- No board: each device works the game out, as in a class game. If one student leaves, the other's device plays Bob for
  them (`N.cover`), in entries both can replay, and gives the place back if they return.
- The page connects only when online play is opened, because the free Firebase plan allows 100 connections.
- Sign-in needed; first name only; four set phrases and no typing; `dustballOnline: false` in `config.js` turns it off.

## Batting extras (added 23 December 2026)
Guess the pitch, on fire, double plays from a perfect catch, the gold ring, rally time, and pitches that tire when
repeated. The numbers are in `RULES` in `dustball/logic.js`. They keep evenly matched teams at about one run a
half-innings, and base duels at about 0.8 a half (0.7 before). The duels stay the centre of the game.

## Less watching, more playing (added 23 December 2026)
An audit timed a two-innings game against the computer: the student watched for about 42% of it, in stretches of 4 seconds,
and batted for 16 seconds. Where a pitch went made no difference to a computer batter, 10 to 19% of games were ties, and the
season's difficulty went up and down. What changed:
- New entries `h` (the batter's sprint, 0 to 1) and `t` (the fielder's quick throw, ms) for every ball on the ground. They
  move the race by up to 0.24 and 0.3 seconds. Every pause can be skipped, and the clock hurries when nothing can be pressed.
  Watching is now about 30%, in stretches of 2 seconds.
- Cold spots, and computer batters who aim worse the further a pitch is from the last one.
- Three star swings, worth 1.2 to 1.6 bases each for an average batter (a plain swing: about 1.1).
- A level game ends in the golden duel: state `sudden`, one `d` entry, then over. The runs stay level in the table.
- Season skills re-tuned with `RULES`: a typical student wins about 85% against the first team and 40% against the last. Each
  loss in a row takes 0.07 off that team's skill, four times at most (kept in the browser as `db.tries`).
- Three stars a team, saved with the club as `goals` (bits).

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
