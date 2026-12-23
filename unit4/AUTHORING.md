# Building a Unit 4 lesson

Read this, then open all of `l2/` (the model lesson) and the shared parts it uses in `lib/`. Lesson 1 (`l1/`) shows the
same ideas with a different picture, but carries older copies of the engines: copy from `l2/`, not `l1/`.

## The bar
A student who never understood this should watch it and say "this never made sense to me before". The style is
3Blue1Brown: one moving 3D picture that *is* the idea, not a decoration beside it. If the picture were removed and the
lesson still worked, the picture is wrong.

- **One picture for the whole lesson.** Video, slides, notes and game use the same story, numbers and colours.
- **A chain of questions.** Open with the thing that has always bothered students. Every step answers a question the
  viewer already has. Never "now we will learn". Include one what-if that breaks the idea, to show what makes it work.
- **Algebra comes from the picture.** Every line of working on screen is something the viewer has just seen happen.
- **Target the real mistake.** Know the two or three slips students make here, and let the picture show why each fails.
- **Do it before being told.** Students guess, predict or sketch first. The guess comes back later.

## Words
- Grade 8, many learning in English: short sentences, plain words, British spelling, no em dashes, no slogans.
- One idea a sentence. Say what is on screen at that moment.
- Money is SAR on screen, "riyals" when spoken. Names: Priya, Yousef, Lina, Gus, Marcus. Settings fit Riyadh.
- One equals sign to a line of working. Real minus sign (−). Variables italic (`<i>`, or the `.x` `.y` classes in `.m`).

## Two videos from one script (`script.js`, `cut.js`, `video.js`, `video.html`)
The first version of these videos ran 5 to 6.5 minutes and was too much for Grade 8: each one held about a dozen ideas. So:
- **The core video (`video.html`) is about 2 to 3 minutes: one big idea, one worked example, one "your turn".** 220 to 350 words,
  talking for less than about 70% of the time. If a line answers "but why?", "what if?" or "what goes wrong?", it belongs in Go deeper.
- **"Go deeper" (`video.html?more`)** holds those lines as short clips, each named as a question that a student might ask.
- `cut.js` lists which lines each video uses, with simpler words where they are needed (`lib/cut.js` explains the format). A line
  that is left out takes no time, and its moves are already done, so the picture is always right.
- `script.js` holds every line, in about 6 to 14 chapters.
- A line is `[id, caption, words to speak if they differ, seconds of quiet, 'up' | 'open', thinking seconds]`. Write spoken
  forms for anything with symbols: `3 x plus 5`, `4, 2` for a point, `2 times, x plus 3`, `negative 3`.
- **A question is its own line**, marked `'up'` (yes or no) or `'open'` (what, why, how, which), followed by 2.5 to 7 seconds
  of quiet. **Nothing on screen may give the answer until that time is over.** Rhetorical questions get about 1.5 s.
- Voice: `python unit4/tools/voice.py unit4/lN --model DIR`. It prints how each question ends: `up` should be about +2 or
  more, `open` about 0 or more. If one falls, reword it shorter.
- Hang every move on line ids with `K(id, offset, seconds, {values})` and every word with `O(html, css, in, offset, out,
  offset)`. Never use absolute times. Values with the same name must not overlap.
- Three interactive questions (`asks`), each with `to:` so that answering skips the leftover quiet. One of them is a
  prediction or the closing "your turn". A guess form on the cover, when the lesson has something to guess.
- **Layout (1280 × 720).** Words live in the left 480 px (`left:64px; width:430px`). The picture sits to the right (`sx` about
  .17 to .2) and is *large*. Headings 40 px, body 28 px, equations 46 to 60 px. Text never sits on a line, an axis number
  or another label. Close-ups that fill the frame use `scrim: 1` behind the words. No empty screen for more than a second.
- Working goes in aligned rows (`wk`), one move to a row, appearing as it is said.

## The picture
- `lib/tide.js` is the 3D engine: camera, `seg`, `label`, `flag`, `crab`, `project`, `pick`, and the flooded hill.
  `lib/race.js` adds `block`, `strip`, `peg` and the two ramps. Both only draw what you ask for each frame.
- If the lesson needs a new picture, write it as a function of plain numbers (`draw({ ... })`) so the video, slides and game
  can all animate it. Put it in `lN/picture.js`, or `lib/<name>.js` when two lessons share it.
- Everything is a pure function of the values: scrubbing backwards must work. No random numbers or clocks in the picture.
- Colours mean one thing: x gold `#FFC94D`, y pink `#FF7FA8`, first equation or side blue `#5CC8F2`, second green `#8DE070`,
  flags and guesses `#FF6B4A`, white for "here is the answer point". On paper the second line is also dashed.
- Move between 3D and the flat graph when that is the insight, and let the viewer see it happen.

## Slides (`slides.js`, engine `lib/deck.js`)
- 12 to 16 slides that retell the video as things the *class* does. The badge number is the notes box number.
- Each slide has a job: guess, predict, collect answers, reveal. Reveal one thing a click. `say` holds teacher notes: what to
  ask, what to wait for, the mistake to watch for.
- One stand-up class vote or game with endless generated rounds, and one tool the teacher can drive from the class's
  suggestions. Text column 430 px, 40 px headings, 27 px body. Badge text fits one line (about 28 characters).

## Notes (`notes.js`, helpers `lib/sheet.js`, `lib/pages.js`)
The first notes taught everything the long videos did, and were too much. Now they match the short video:
- **Page 1: the core.** Only what the short video teaches, in its order: 3 to 5 boxes, with real room to draw and write.
- **Page 2: practice.** A "Practice" box of 4 to 6 plain problems, as a test would print them (`U4Pages.practice`), at most
  one story problem, then "Before you go": Emerging, Developed, Deep. All of it can be done from the short video. "Deep"
  asks for the core idea in the student's own words, never a new idea.
- **Page 3: the whole idea on one page**, for someone who was away: the picture in steps, one worked twin example with
  new numbers, and up to three "Watch out" mistakes.
- **Go deeper sheet** (`notes.html?more`, optional, 1 page): the harder boxes, each titled as a question, matching the
  Go deeper clips.
- Boxes are numbered 1, 2, 3 ... through the main notes and on into the Go deeper sheet. The slides' `n:` must match.
- Use the standard words: line, slope, y-intercept, solution, system. A story word stands beside the standard one.
- Letter size, white page. `<u>answer</u>` is a blank. Never print an answer elsewhere on the blank copy.
- End with `U4Pages(p1 + p2 + p3, deep)`.

## Game (`game.js`, helpers `lib/arcade.js`, `lib/warm.js`)
- Its own mechanic, built on the picture: the maths is the move, not a quiz between moves. Name it.
- Five levels (`L1` to `L5`, the last one `boss: true`) that take support away one step at a time. Saves as the old
  homework id: lesson n is `g(60 + n)`, so Lesson 3 is `g63`.
- **No wandering.** A student must not be able to win by moving about until a number turns green. Every action needs a
  reason they can say: predict, choose, or complete something first, then the picture shows what happens.
- **Say the goal.** One plain sentence is always on screen: what to do now, and what counts as done ("Find a place where
  2x + y is exactly 12."). Buttons say what they do in the maths, not just an arrow.
- **Guide, then let go.** The first round of a new idea is coached step by step, using the student's own numbers ("10 so
  far. 2 more to go."). The next has less, the last has none. Coaching speaks about the idea, not the controls.
- **Show the working while they act**, in the picture's colours (for example a bar that fills to the target), and take it
  away as they get better.
- **Vary the question on the same idea**: find one; given x, find y; make the swap; spot the one that does not belong.
- **Lock it in.** Each level ends with two or three short questions about what they just did (`W.lockIn`), without hearts, and
  a sentence that goes in their Notebook, which they can open from the menu.
- **Take nothing for granted, lightly.** `need` lists one or two small skills for each level. Each has a `tip` and a `make()`
  with wrong options that are real slips, each with its own reason. At least one check is done on the picture (`set`).
- **Explore**: a button with id `exb`, three or four steppers, a live picture, three things to find, one sentence that sums it
  up. About a minute.
- **It must look and feel like an arcade.** `lib/arcade.js` and `lib/game.css` do most of it: call
  `U4Arcade('g63', LV, 'Copy Shop', 'shop')` with a world (`beach`, `hills`, `city`, `shop`, `desert`, `sky`) and you get
  the scenery, chunky buttons, cream cards, the big title, confetti, streaks and the shake for a miss. Use `#g`, `#menu`
  (`.mn`, `.lv`, `.fr`, `.end`), `#stat`, `#task.card` or `#hud`, `.wc`, `.tg`, `.te`, `.ts`, `.tm.ok/.no`, `.wo`, `.st2`
  as Lesson 1's game does, and never hard-code dark colours: cards are cream, with dark ink. Call `A.good({ word, streak })`
  with words from the picture, `A.bad()`, `A.party()` for a level won, and `A.shelf()` / `A.shelfOn()` in the menu if there
  is a crab. On a bright world set `T.ink = '#17324D'` and `T.sheet = '#FFFDF5'` for graphs. The picture itself must react:
  something jumps, crashes, lights up or falls. Show points and a streak, and change the scene when a level is won.
- **More play**: two or three endless modes and one two-player mode. Problems are generated and always correct: test thousands.
- Feedback says why, in the words of the picture. Three hearts, stars, a calm (no timer) switch, keyboard and touch.
- `window.U4G` must expose `SK`, `W`, `LOCK` (each level's lock-in) and a getter `G`, for the audit.

## Audit, every lesson, before it counts as done
1. `node unit4/tools/audit.js lN check` and `... lN overlap` pass. Read each `note:` line. They do not see whether a picture is right, or even there: look.
2. `audit.js lN sweep OUT`: look at every frame of `sheet.jpg`. Fix empty moments, collisions, small pictures, cut-off labels.
3. `audit.js lN video OUT …`: the middle of every thinking pause. Is the answer hidden?
4. `audit.js lN slides OUT …`: the last step of every slide, and both halves of the class game.
5. Do steps 2 and 3 again with `--more`, for Go deeper.
5. `audit.js lN notes OUT`: look at all pages, blank and completed, and the Go deeper sheet. Check every answer by hand.
6. A script that plays the game: every level to three stars, a loss, each endless mode, the two-player mode, a missed quick
   check, Explore; at 1280 × 720 and 390 × 780. Check 3,000 generated problems by calculation, not by the game's own code.
7. Check all the maths again: script, slides, notes, game.

Traps already met: a `//` comment in the middle of a line hides the rest of it; `montage` sheets can be stale if a shot
fails; a click below the window does nothing in tests; two-sided "always equal" equations need a disguise.

## The lessons
| # | Picture | Opens with | Game |
|---|---|---|---|
| 3 Brackets and fractions | **Copies.** Each side is a wall of blocks, both the same length. 3(x + 2) is three copies of a row. x/3 + 2 = 5 is the same move backwards: make three copies of *everything* and the thirds join into a whole x. Decimals: ten copies. | "Why are you allowed to multiply an equation by 12 and make the fractions vanish?" Mistake: not copying every piece. | **Copy Shop** |
| 4 What is a solution to a system? | **Zoom.** Two lines seem to cross at a neat point. Zoom in 50 times and they miss it. Two gauges, one for each equation, tell the truth. | "It looks like (3, 4). How do you know?" Mistake: one tick is enough; close is enough. | **Zoom In** |
| 5 Solve by graphing | **Light trails.** Each equation is an instruction to a walker: where to start, how far to climb for each step. Two walkers draw glowing trails; where they cross is the answer. Then check it. | "How can y = 2x + 1 tell you where to walk?" Mistake: mixing start and climb; negative and fraction slopes. | **Light Trails** |
| 6 How many solutions? | **The runaway point.** Two beams cross. Turn one slowly towards the other's direction and the crossing runs away: 10, 100, 1000 steps, then gone. Then slide one beam onto the other. | "What happens to the crossing point just before two lines become parallel?" | **Lighthouse** |
| 7 Substitution, part 1 | **The swap.** Towers of x and y blocks. The first clue says one y is exactly as tall as x + 3. So lift out the y and drop in x + 3: same height, one unknown. | "Two unknowns. How can you get rid of one, without changing anything?" | **Swap Shop** |
| 8 Substitution, part 2 | **The package.** 3y means swapping in the package three times, so it goes in a jar (a bracket). Rearranging first makes the package. When everything cancels, back to Lesson 2's endings. | "Why does it need brackets?" Mistake: only multiplying the first part; signs. | **Package Deal** |
| 9 Elimination, part 1 | **Two trays.** Two orders on two trays, with their prices as coin stacks. Take one tray away from the other: what matches disappears from both, and the price drops by the same amount. Adding cancels +y with −y. | "Can you subtract a whole equation?" Mistake: subtracting only some of it. | **Cancel Out** |
| 10 Elimination, part 2 | **Order it twice.** Nothing matches, so buy the whole tray twice (or three times). Now it does. | "What if nothing cancels?" Mistake: doubling the tray but not the price. | **Match Maker** |
| 11 Choose your method | **Three roads, one summit.** Graphing, substitution and elimination climb the same hill to the same point. The shape of the equations tells you which road is short today. | "If they all give the same answer, does it matter which you use?" | **Three Roads** |
| 12 Write the system | **Heads and legs.** Camels and ostriches: count the heads, count the legs. Two different questions about the same herd make two equations. | "10 heads and 28 legs. How many camels?" Mistake: mixing units in one equation. | **Desert Count** |
| 13 Will the lines cross? | **Radar.** Each drone gives two pings. Two points fix a whole path. Compare the steepness, then find where. | "Two dots each. Will their paths cross?" Mistake: slope upside down; stopping at the picture. | **Radar** |
| 14 Systems of inequalities | **High ground.** Lesson 1's flooded hills again: not the shoreline but the land. Which ground is dry in both floods? Its corner is the crossing point, found exactly with algebra. | "What if 'exactly 60' becomes 'at most 60'?" Mistake: shading the wrong side; guessing the corner. | **High Ground** |
| 15 Make the decision | **Break-even.** Two cost ramps. Before the crossing one is cheaper, after it the other. The answer depends on you. | "Which deal is better?" "It depends. On what?" Mistake: giving the point, not the decision. | **Break Even** |

Two traps: `player.js` copies any scene value named like a camera value (`sx`, `sy`, `tx`, `ty`, `th`, `az`, `el`, `dist`) into the
camera, so name a lesson's own values differently. And never use the letter o in an equation: it looks like a zero.

Every picture must carry the idea by itself. Pause any frame with the sound off: could a student say what it shows? Things that
are compared stand side by side, never one row hiding another. The quantity the sentence is about (a gap, what is left, what
must be added) is drawn, countable and has its number. Each colour means one thing. Nothing moves about just for show.

## Standards from the unit audit (all 15 lessons are held to these)
- **Never rescale in the middle of an example.** One unit keeps one size on screen, or the picture says x/3 = x.
- **Compare first, then react.** Hold a scale level, mark the missing piece in red with its number, then let it tip. Never show ≠ over a true equation while pieces are only being moved.
- **A name sits on the whole of what it names.** An "x" brick is x long, even when part of it is taken away.
- **Thinking time hides the answer**: no flag, label, heading, badge, chapter name, title slide, cover or notes line may give it.
- **Mistakes are dashed orange**, drawn, and seen to fail with real numbers. Red marks an error or a missing piece only. Water, colour and symbols keep one meaning for the whole lesson.
- **Say what a letter counts**, out loud and on screen, before the first equation uses it. A letter is a number, never an object.
- **Never skip a line of working**, and check the main answer in both equations.
- **"Your turn" says "Pause the video now"**, with new numbers that no slide, notes box or exit question repeats.
- **Page 3 of the notes uses a twin example** with new numbers, so it never answers pages 1 and 2.
- **Games:** the first test is not always true, the first equation is not always the one to use, numbers do not come in answer order, and a wrong answer gives a reason and a "Try again".
