# Unit 4 redesign

Lesson 1 is the test lesson: `l1/index.html`. It is **not linked from the live pathway yet**; the old Lesson 1 video, slides, notes and game are untouched.

## The idea
One picture runs through the whole lesson. A pair (x, y) is a place on a map. The left side of the equation is a height, so it makes a hill. The number on the right is a water level. The shoreline is the line of solutions.

The video, slides, notes and game use the same story, numbers and colours: x gold, y pink, clue A blue, clue B green (dashed on paper).

## Rules that make it work
- **Each step answers a question the student already has.** Guessing is slow, so make a map. A guess has a cost, so show it as a height. Which are exactly 60? Flood it. Why straight? Walk it. What would break it? Change the prices.
- **The student does it before they are told it.** Students guess, predict and sketch first. The guess stays on the map all lesson.
- **Slide badge number = notes box number.**
- **Notes are 2 pages, plus 1 page of explanation.** White paper.
- **Words have their own column** (the left 480 of 1280). Labels sit beside what they name, never on a line or an axis number.
- **The game takes away one support at a time** (water, then height, then hill), then gives endless generated play.

## Files
- `lib/tide.js`: the 3D picture (three.js r160 is in `lib/three.min.js`). `T.S` holds every setting.
- `l1/script.js`: the video's words. `l1/video.js`: its moves, tied to the line ids. After changing words, run `tools/voice.py`.
- `l1/slides.js`, `l1/notes.js` (`notes-done.html` is the filled-in copy), `l1/game.js` (saves as homework game `g61`, like the old one).
- `tools/film.js`: films the video to 1080p MP4 with captions. Don't commit the MP4.

## The other lessons: one picture each (proposed)
| Lesson | Picture |
|---|---|
| 2 One, none or infinitely many | Two ramps, one for each side of the equation: they cross once, never, or lie on each other |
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
