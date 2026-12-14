# Integer Fighters: design

A live class fighting game for Grade 8 maths, played as a tournament that ends in a final streamed on the board. Students answer quick mental maths questions. Their pre-animated fighter attacks, chains, stumbles or gets blocked depending on whether each answer was right and how fast it came. The maths comes from a swappable **question pack**: Integers, Functions, and later Graphing and others. The fighting stays the same whatever the maths is.

The working title is **Integer Fighters**. The teacher may rename it ("Flats Fight Live" was suggested), so code and file names avoid the word "integer" (see Files).

Decisions marked **(teacher)** were made by the teacher in the design conversation. Everything else is Claude's call and can be changed.

## Intent

- Make mental fluency fun to practise under a bit of pressure: integer arithmetic first, then evaluating functions from an equation, a table, a graph and a word problem.
- Keep the whole class on task, including during the final.
- Give the board something genuinely exciting to watch, like a live stream: a fight with commentary and a chat.
- Do all of this without letting speed reward guessing, and without ever showing a student's wrong answer to the class.

## Goals

- **Live head to head (teacher).** The teacher opens the board and shows a 6-digit game PIN, like Equation Showdown. Students join on their own devices. Each round pairs them up: round 1 is random, and after that winners meet winners.
- **Practice against a computer fighter (teacher).** Bob Loop, the practice clock robot, at any time, with no PIN.
- **Fighters are pre-animated (teacher).** Students never control the fight. Each answer chooses their fighter's next move.
- **Answers drive performance (teacher).** Right and fast gives stronger moves, chains and a special. Wrong gives a stumble. Right but very slow gets blocked.
- **Typed answers on an on-screen number pad.** It has 0 to 9, a minus key, backspace and Enter, and also works with a real keyboard.
- **Question packs (teacher).** The maths is swappable: Integers, Functions, Graphing, and more later. The fighting stays the same.
- **A tournament with a streamed final (teacher).** During the rounds, the board shows a grid of every match, one featured fight and a chat ticker. The final between the top two plays full-screen on the board as the "live stream".
- **Play along and cheer (teacher).** During the final, every other student gets parallel questions (same form and level as the finalists', different numbers) on their own device at the same moment, earns a little XP for right answers, and can send preset cheers into the stream chat.
- **Fair matches.** Both players get the same questions in the same order, timed on their own devices. Network lag never decides who wins.
- **Original pixel-art look (teacher).** It should feel like a 90s arcade fighter without copying any existing game. The fighters and art style come from the approved animation test and roster (see Inputs).
- **Works on school Chromebooks and phones, and looks good projected.**

## Non-goals (version 1)

- Answers that aren't a single whole number: plotting a point, choosing a graph, multiple choice, fractions. The pack design leaves room for them (see Question packs).
- The Graphing pack itself. It comes next, once the two first packs work.
- Free-text chat, replays and clips.
- Students' avatar colours on their fighter (palette swaps). Avatars appear beside names in version 1.
- Adapting the level within a live match (see Levels).
- A standing leaderboard across games. Each tournament stands alone, as in Showdown.

## Anti-goals (a failure even if it works)

- **A student's wrong answer, or a wrong number, shown to anyone but that student.** The chat shows right answers only. Wrong answers appear only as a stumble.
- **The choice of fighter changing who wins.** All fighters do the same damage on the same schedule.
- **Network lag or a slow device deciding a match.**
- **Recreating Street Fighter or any other existing game** in its names, characters, moves, art, sounds, callouts, health bars or screens.
- **Student data held in Firebase beyond the game,** or any change to students' arcade data except adding XP.
- **A student stuck with nothing to do.** Every answer, right or wrong, leads straight to the next question.
- **Stumbles or chat that humiliate anyone.**

## Constraints

- **Hosting:** a static site on GitHub Pages from `main`. The repository is public, so no real student data goes in it.
- **Live sync:** Firebase Realtime Database on the free plan, using the project and public config already in `config.js` (`SFA_CONFIG.firebase`). Anonymous sign-in. One Firebase project has **one** rules file, so this game's rules are added to the existing Showdown rules, not swapped in for them.
- **Student-facing text:** British spelling, short plain sentences, no em dashes.
- **Devices:** school Chromebooks (slow CPUs, so particle and draw budgets are capped) and phones (portrait first). The board is projected at 16:9.
- **Reuse:** the arcade's own pieces (see Reuse). Game logic lives in plain functions with Node tests, as in `showdown/logic.js`.

## Inputs already made

- **Animation test** (the approved look): `docs/integer-fighters/prototype/pixel-fighter-test.html`.
  - a 384 × 216 pixel stage, blown up with crisp pixels
  - the Sandy Flats dusk arena
  - fighters built from a jointed skeleton with poses
  - hit-stop, screen shake, sparks, dust, special-move name splash, slow-motion finish
  - live-stream overlay: LIVE badge, viewers, segmented health bars and meter pips in the bottom corners
  - its own vocabulary: "4 HIT CHAIN", "FLATTENED!", "GO LIVE!"
- **Character brief:** `docs/integer-fighters/character-brief.md`.
- **The roster:** `fighters/roster.js` (plain data) and `docs/integer-fighters/roster.md` (stories, lines, drawing notes for features and effects).
  - 8 playable fighters: Kes Vane, Tansy Track, Pip Dial, Bea Ripple, Vee Vale, Rhonda Rivet, Bram Bellow and Moss Mere.
  - Bob Loop is the computer sparring partner.
  - Their poses, moves, reach and lines are checked against the rig.

## Approaches considered

**Where the fight is decided:**

1. **Every screen works out the fight from both players' answer logs (chosen).**
   - Each device writes only its own answers: right or wrong, and how long each took on that device.
   - A pure function turns the two logs into the fight: who hits when, damage, health, the knockout.
   - The two players' screens and the board all run the same function, so they always agree.
   - Lag only delays when a move appears on screen, never what happens.
   - This is Showdown's progress model taken one step further.
2. **The board runs the fight and sends it out.** Simpler to reason about, but the fight then stalls whenever the board's Wi-Fi does. With 15 matches it's also heavy for one laptop, and Showdown already avoids it.
3. **The Google Sheet backend, like Lane Clash and Sumo.** Already set up, but there's a 2 to 3 second lag, which a fighting game can't hide.

**How the maths plugs in:**

1. **Question packs behind one small interface (chosen):** a pack makes question i of a match from a seed and a level, and says the answer, the question's form and its target time. The fight only ever hears right or wrong, and how fast.
2. **Questions hard-wired into the game.** Faster to start, but every new topic would mean touching the fight. That goes against the teacher's "the fighting stays the same".

**The fighters:**

1. **The animation test's code-drawn pixel rig, driven by the roster data (chosen).** Approved by the teacher.
2. Reusing the films' cut-paper characters, or AI-generated painted sprites. Rejected during the brainstorm: the cut-paper characters are too soft for fighting, and painted sprites can't stay consistent across animation frames.

## How a match works

- **Same questions for both (teacher).** The host stores a seed for each match. Both players get the same questions from the pack, in the same order.
- **75 seconds, knockout or timer (teacher).**
  - Each fighter has 100 health. Reach 0 and you're knocked out ("FLATTENED!").
  - At the bell, the fighter with more health wins.
  - A tie goes to the lower total answer time. If that's also tied, it's a draw. A draw counts as half a win in the standings (my call).
- **Timing.**
  - Each player's clock starts at the synced match start (server time) and is measured on their own device.
  - A move happens at the moment the answer is entered.
  - Answers entered after 75 seconds don't count.
- **Order of events.** The fight is the two answer logs merged in time order.
  - Health is worked out strictly in time order. The first knockout ends the match at that moment, and every later answer, even 1 ms later, is ignored. There is no double knockout.
  - On screen only, when both players' moves come within 400 ms of each other, the second waits for the first animation to finish (my call). This never changes the result.

### What each answer does (teacher, the numbers are Claude's)

Each question comes with a target time **T** for its form, set by the pack (see Question packs). For an answer taking time *t*:

| Answer | Move | Damage |
|---|---|---|
| right, *t* < 0.6 T | launcher (knockdown) | 11 |
| right, *t* < T | heavy | 9 |
| right, *t* < 1.6 T | medium | 7 |
| right, *t* < 2.5 T | light | 5 |
| right, slower | blocked | 0 |
| every 3rd right answer in a row | a 4-hit chain instead of the move above | 14 in total |
| a right answer when the meter is full | the fighter's special instead of the move above | 20 |
| wrong | stumble; the opponent taunts | 0; streak reset; lose one meter pip |
| bonus question, right | medium, and +1 meter pip | 7 |
| bonus question, wrong | nothing happens (no stumble), next question | 0; streak kept |

- **The special meter** has 3 pips. Each chain adds a pip, and so does each right bonus answer. When the meter is full, the next right answer plays the special and empties it.
- With T = 5 s, the times work out at 3, 5, 8 and 12.5 seconds, matching the table agreed with the teacher.
- **The balance** (teacher: accuracy outweighs speed): a steady, accurate student lands about 13 to 15 hits in 75 seconds, which is about a knockout. A fast but careless student keeps losing their streak and meter. All these numbers live in one table in the logic file so they can be tuned after playtesting.

**The fighters only change how a move looks.** Damage, the chain and the meter come from this table. Each fighter's move data decides only the animation (`fighters/roster.js`).

## Question packs

A pack is a plain module with no page code:

```
pack.id, pack.name                 'integers', 'Integers'
pack.levels                        [{ id, name, blurb }]   three levels in version 1
pack.make(seed, level, i)          → question i of a match
  { form,          // e.g. 'add', 'mul', 'equation', 'table', 'graph', 'word'
    bonus,         // true for an inverse question
    T,             // target time in ms for this question
    show,          // a display spec the page draws: { text } or { text, table } or { text, graph }
    answer,        // the whole-number answer
    check2 }       // the same answer worked out a second, independent way (tests compare them)
pack.answerType                    'number' in version 1 (room for 'point', 'choice' later)
```

- **The same seed and index always give the same question.** That's how both players, and the play-along crowd, see identical questions.
- **The page draws `show`.**
  - Text uses the arcade's maths style: a real minus sign (−), with brackets around any negative that isn't the first number (teacher).
  - Tables are a 2-row HTML table.
  - Graphs are a small SVG grid, 10 by 10 on a phone, with integer points marked.
- **A pack never draws anything itself,** so a new pack is just a new file plus tests.

### The Integers pack

The target time is 4 s for every form. Bonus questions are missing-number questions, for example −4 − ? = 5. About 1 question in 5 is a bonus.

| Level | Questions |
|---|---|
| 1 | adding and subtracting, numbers from −12 to 12 |
| 2 | adding and subtracting including double negatives, −4 − (−9); multiplying and dividing within 10 × 10 |
| 3 | all four mixed: sums to ±50, products and quotients within 12 × 12 |

### The Functions pack

- **Linear functions only,** with integer answers, matching the Unit 3 summative (no quadratics).
- **The forms rotate at every level:** equation, table, graph, word problem (my call: word problems at every level, one sentence at levels 1 and 2).
- **Bonus questions** run the other way: "f(x) = 2x − 5. Which input gives 7?" About 1 question in 4 is a bonus (teacher: mostly forward questions, for speed).

| Level | Rules and forms |
|---|---|
| 1 | one-step rules (f(x) = x − 7, f(x) = −4x) with negative inputs; tables and graphs read directly; one-sentence word problems |
| 2 | two-step rules (f(x) = 2x − 3, f(x) = −x + 6); one-sentence word problems |
| 3 | steeper and negative slopes; tables and graphs where you extend the pattern beyond what's shown; two-sentence word problems |

Target times by form: equation 6 s, table 5 s, graph 7 s, word problem 10 s, and bonus +3 s. Each is checked in playtesting.

- **Word problems** use everyday contexts with negatives: depth below sea level, temperature, money owed, height above or below a marker.
- They never use students' names.

### Levels

- **In class:** the teacher picks the pack and level for the whole game. The level doesn't change within a live match, because both players must get the same questions. Winners-meet-winners pairing already brings students of similar ability together.
- **In practice against Bob:** the student picks the pack, and the level moves up after two wins in a row and down after two losses.
- **Bob's pace:** Bob answers at a steady pace for the level and makes an occasional mistake. He gets a little quicker as the student wins.

## The tournament

**Setup on the board:** the pack, the level, and the number of rounds (3 to 5, default 4).

**Joining:**
- Students type the PIN.
- If they're signed in to the arcade, their name and avatar come with them, as in Showdown. Only the first name and last initial are shown.
- Then they pick one of the 8 fighters (not Bob). Two students may pick the same fighter. In a mirror match, the right-hand fighter uses an alternative palette (my call: accent and main colours swapped).

**Rounds:**
- Round 1 is random. After that, players are sorted by wins, then total damage dealt, and neighbours meet, avoiding rematches where possible. This is Showdown's pairing.
- If there's an odd number, the student left over fights Bob, never twice in a row.
- A round ends when every match has finished, or when the teacher presses End round.
- Between rounds, a results screen of about 15 seconds shows the standings and the next matchups.

**The final (teacher):**
- After the last round, the top two in the standings meet.
- It's best of three 75-second rounds, full-screen on the board as the stream.
- The finalists play on their own devices as normal.

**Everyone else during the final (teacher: play along and cheer):**
- **Parallel questions (teacher).** Each spectator gets a question of the same pack, level and form as the one the faster finalist is on, at the same moment, but with different numbers. These come from a separate crowd seed, so nothing said in the room helps a finalist. All spectators share the same crowd question, so the tally is fair.
- A spectator's right answer earns a little XP. The chat shows the crowd tally, for example "18 of 24 got theirs".
- A row of preset cheers (for example 🔥, 👏, "Go Kes!", "What a chain!") posts the spectator's first name and the cheer into the chat. Each spectator can send at most one cheer every 5 seconds.
- **The crowd can't affect the fight.** The finalists' right answers appear in the chat only once both finalists have passed that question.

**End:**
- A podium shows the winner, runner-up and third place, followed by the full standings.
- Ending the game deletes it from Firebase.

**Early finishers and late joiners (my call):**
- A student whose match ends before the round does (a knockout, or Bob finishing) gets the spectator view until the round ends: the featured fight, play-along questions for XP, and cheers. This is the same mode as during the final.
- A student who joins mid-round gets the same spectator view, then enters the next round's pairing with 0 wins.

**Dropouts:**
- A player who drops out keeps their health. Their fighter stands in guard while the clock runs, and they carry on if they come back. If they don't, the timer decides the match.

**Timing:** 4 rounds of 75 seconds with about 15 seconds between them, plus a final of up to 3 × 75 seconds, comes to about 12 to 15 minutes including joining.

## Screens

### Board (`?host`, projected)

- **Teacher PIN** as on the other teacher pages, then the setup screen.
- **Lobby:** a large game PIN, the page address and a QR code. Students' avatars and their chosen fighters appear as they join. A Start button.
- **During a round** (teacher: grid plus featured fight plus chat ticker):
  - a grid of match cards, each with both fighters' faces, mini health bars and the time left
  - one featured fight drawn large, which switches automatically to the closest match, or to a match where a special has just fired
  - a chat ticker underneath
- **Between rounds:** standings and the next pairings.
- **The final:** the full stream layout from the animation test.
  - the fight full-screen
  - the LIVE badge and a viewer count (the number of spectators)
  - name plates with avatars
  - the chat panel: the commentator ("📣 Flats Cast", lines from `roster.md`), the finalists' right answers, cheers and crowd tallies
  - round callouts: "ROUND 1", "GO LIVE!", "FLATTENED!"
- **Podium.**
- **Sound** is on by default on the board. It's synthesised, with no audio files.

### Student device (no parameters)

- **Join:** PIN, sign-in (as in Showdown), pick a fighter.
- **Match** (phone portrait):
  - the fight on top, at about 40% of the height, with their own fighter always on the left
  - the question card in the middle
  - the number pad at the bottom
- **After an answer:**
  - Right: the move plays, the next question comes straight away, and a small time tag shows ("2.1 s").
  - Wrong: the stumble plays, and the student's own screen shows the right answer for 1.5 seconds. A sign slip (right size, wrong sign) also gets the matching sign rule, for example "negative × negative is positive". The next question then comes.
- **Between rounds:** their result and their place in the standings.
- **The final:** the stream view of the fight (smaller), the play-along question and pad, and the cheer buttons. The finalists themselves get the normal match view.
- **Sound** is off by default on student devices, as with `sfa-fx`.
- **Music:** an original 90s arcade loop, synthesised in `fighters/music.js` with no audio files. It is off until the student taps "🎵 Music" in the header, and the choice is remembered in that browser.

### Practice (`?practice`)

- Pick a fighter, a pack and a level, then fight Bob.
- No PIN and no Firebase.
- XP per win, capped so it can't be farmed (my call: at most Showdown's per-game amount, 150 XP, per student per day, kept under a practice key with the date).

### Desktop and laptop

The student layout puts the fight on the left and the question and pad on the right.

## Data

### Firebase (only while the game runs)

Games live at **`fights/<PIN>`**, not `rooms/` (which is Showdown's), so the two games never collide.

| Path | What it holds | Who writes it |
|---|---|---|
| (room) | host id, created time, settings (pack, level, rounds), phase, round | host only |
| `players/<uid>` | display name, avatar look, fighter key, connected flag | that player |
| `matches/<round>` | pairs, seed, server start time | host only |
| `answers/<round>/<uid>` | the answer log: a list of `[question index, ok, ms]` | that player |
| `final` | the final's rounds, seeds and crowd seed | host only |
| `crowd/<uid>` | play-along answers | that spectator |
| `cheers/<uid>` | the last cheer and when it was sent | that spectator |

**Rules**, in `showdown/database.rules.json` under a new `fights` branch beside `rooms`:
- nobody can list games, and reading needs the PIN
- only the host writes the room
- each player writes only their own entries
- any game older than a day can be deleted

**Teacher setup step:** the updated rules file must be published once in the Firebase console. The board says "not set up yet" if it can't write.

### The arcade's Google Sheet (unchanged)

A signed-in student's device adds class-game XP the same way Showdown does (`SFA.sync.report`), for the tournament and for play-along answers. Nothing else is written.

### No answers are stored after the game

The answer logs disappear with the game.

## Reuse

- **`showdown/net.js`:**
  - the live connection, with Firebase and the `?local` test backend (localStorage and BroadcastChannel, one player per tab)
  - It needs one small change: the root path (`rooms`) and the local key prefix and channel name (`sd`) become options, so Integer Fighters uses `fights` and its own prefix. Showdown keeps its defaults, and its tests must still pass.
- **`showdown/logic.js`:** `L.pair` (Swiss pairing with the odd one out against a bot) and `L.rng` (seeded random numbers).
  - Use them as they are if they load without the algebra engine. If not, move them into a small shared file that both games load, keeping Showdown's tests green.
- **`sfa-account.js`, `sfa-sync.js`, `sfa-avatar.js`, `sfa-kit.js`:** sign-in, XP and avatars.
- **`sfa-fx.js`:** sound muting conventions.
- **The animation test's rig and arena** become the game's renderer, generalised to draw any fighter from `fighters/roster.js`, including the feature styles and new effects described in `roster.md`.

## Where students find it

Following Showdown:
- a join banner on the student home page (`index.html`, `.clashjoin`)
- a button in the warm-up header (`warmup.html`)
- a section on the teacher page (`teacher.html`) with the board and student links

## Files (my call)

| File | What it is |
|---|---|
| `fighters.html` | the one page: student by default, `?host` for the board, `?practice`, `?local` for testing |
| `fighters/logic.js` | the rules: damage table, tiers, meter and streak, `simulate(logA, logB, upTo)`, the match result, standings, final selection, Bob's answer plan. No page code. Uses `L.pair` and `L.rng` |
| `fighters/packs/integers.js`, `fighters/packs/functions.js` | the question packs |
| `fighters/rig.js` | the pixel renderer: skeleton, poses, features, effects, arena, plus a director that queues moves for display |
| `fighters/host.js`, `fighters/play.js`, `fighters/fighters.css` | the board and the student page |
| `fighters/roster.js` | `docs/integer-fighters/fighters.js` moved here, as data the game loads. The docs copy is removed; `roster.md` stays in docs |
| `fighters/test/` | Node tests for logic and packs |

## Testing

**Node tests, written before the code:**
- **Packs:** every question's answer equals its independent second working, over thousands of seeds per level and form. The same seed always gives the same question. Brackets and minus signs are formatted correctly. All answers are whole numbers within a sensible range.
- **Logic:** every row of the damage table. Chain every 3rd right answer. Meter fill and loss. The special. Bonus questions. A knockout stops the fight. Timer and tie-breaks. Two logs merged in time order. `simulate` gives the same result whatever order the answers arrive in.
- **Fairness:** every fighter in `fighters/roster.js` produces identical damage for the same answer log.
- **Pairing and final:** pairing with odd numbers, final selection, and the best of three.
- **Bob's plan** is the same for the same seed.
- **Roster checks:** move budgets, pose names, and hits landing, as in the roster review.

**A full game in Playwright on `?local`, at laptop and phone sizes, before it's called done:**
- a host and 5 students (one fights Bob)
- 4 rounds, then a final with play-along and cheers
- no console errors
- the board and both players' screens agree on every match result

## Left to the builder

- Drawing details for features and effects, following `roster.md`'s notes.
- The exact cheer list and commentary choice rules.
- Layout details within the sketches above.
- How the featured-fight camera switches.
- Animation queueing when both players attack at once.
- Sound design.
- Bob's exact pace per level.
- The XP amounts (match Showdown's scale).

## Open for the teacher

- **The game's name (not blocking).** The working title is Integer Fighters, and the files use the neutral name `fighters`.
