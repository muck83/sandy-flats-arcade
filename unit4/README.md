# Unit 4 redesign

All 15 lessons are finished, in `l1/` to `l15/`, and `index.html` lists them. Lesson 8 uses files from `l7/`, Lesson 10 from `l9/`, and Lesson 11 from `l7/`, so keep those folders together. The site links to them through `SFA_PW.links(4, n)` in `sfa-pathway.js`. The old Unit 4 addresses (`demo.html?d=u4-01`, `hw.html?g=u4-01`, `slides.html?l=u4-01`, `print/u4-01.html`) forward here; add `&old` (or `?old`) to see an old page.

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
- In each lesson: `script.js` (the words of both videos), `cut.js` (which lines go in the short main video, and which in "Go deeper", `video.html?more`), `video.js` (its moves, tied to the line ids), `slides.js`, `notes.js` (`notes-done.html` is the filled-in copy), `game.js`. Games save under the old homework ids (`g61`, `g62`).
- `tools/voice.py` re-voices changed lines and holds the pronunciations. `tools/film.js` films a video to 1080p MP4 with captions. Don't commit the MP4.

## A new lesson
Follow `AUTHORING.md`: the standard, how each part works, the picture for every lesson, and the audit (`tools/audit.js`).
