# Unit 4 redesign

`index.html` lists the finished lessons: 1 (`l1/`) and 2 (`l2/`). They are **not linked from the live pathway yet**; the old Unit 4 videos, slides, notes and games are untouched.

## The idea, Lesson 1
One picture runs through the whole lesson. A pair (x, y) is a place on a map. The left side of the equation is a height, so it makes a hill. The number on the right is a water level. The shoreline is the line of solutions.

The video, slides, notes and game use the same story, numbers and colours: x gold, y pink, clue A blue, clue B green (dashed on paper).

## The idea, Lesson 2
Two savers, one for each side of 3x + 5 = x + 13. Each side is a ramp over the days. Taking the same from both sides tilts both ramps, but the day they meet never moves. When x disappears, both sides were climbing together, and what is left (5 = 13 or 6 = 6) is the gap.

## Rules that make it work
- **Each step answers a question the student already has.** Guessing is slow, so make a map. A guess has a cost, so show it as a height. Which are exactly 60? Flood it. Why straight? Walk it. What would break it? Change the prices.
- **The student does it before they are told it.** Students guess, predict and sketch first. The guess stays on the map all lesson.
- **Slide badge number = notes box number.**
- **Notes are 2 pages, plus 1 page of explanation.** White paper.
- **Words have their own column** (the left 480 of 1280). Labels sit beside what they name, never on a line or an axis number.
- **The game takes away one support at a time** (water, then height, then hill), then gives endless generated play.

## Files
- Shared, in `lib/`: `tide.js` (the 3D picture; three.js r160 is `three.min.js`), `race.js` (the ramps), `player.js` (videos), `deck.js` (slides), `sheet.js` (notes), `arcade.js` (sound, saving), and one CSS file for each kind of page. Lesson 1 came first, so its video, slides, notes and game still carry their own copies of these engines.
- In each lesson: `script.js` (the video's words), `video.js` (its moves, tied to the line ids), `slides.js`, `notes.js` (`notes-done.html` is the filled-in copy), `game.js`. Games save under the old homework ids (`g61`, `g62`).
- `tools/voice.py` re-voices changed lines and holds the pronunciations. `tools/film.js` films a video to 1080p MP4 with captions. Don't commit the MP4.

## A new lesson
Copy `l2/`, write the script first, voice it, then hang the picture on the line ids. Questions need `'up'` or `'open'` and real thinking time.

## The other lessons: one picture each (proposed)
| Lesson | Picture |
|---|---|
| 3 Brackets and fractions | A bracket as equal stacks of blocks, unpacked; fractions cleared by rescaling the whole scene |
| 4 What is a solution to a system? | Two shorelines; stand on both |
| 5 Solve by graphing | Fly from the flooded hills down to the flat graph |
| 6 How many solutions? | Tilt one hill until the shorelines are parallel, then slide them together |
| 7, 8 Substitution | One clue is a wall; walk along it, so two unknowns become one |
| 9, 10 Elimination | Add two hills: the new shoreline turns, but always through the same crossing point |
| 11 Choose your method | The same crossing reached by three roads |
| 12 Write the system | Build the hills from a story |
| 13 Will the lines cross? | Two points fix a shoreline; extend and look |
| 14 Systems of inequalities | Not the shoreline but the land: which side is dry in both? |
| 15 Make the decision | Two cost ramps; the break-even point is where they meet |
