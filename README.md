# Sandy Flats Arcade

Grade 8 function games from the Undefined Saga (Zero, One, Gus, Priya, Marcus).

- **Play:** https://muck83.github.io/sandy-flats-arcade/
- **Students:** four tabs. Today (`index.html`), Lessons (`pathway.html`, films in `lessons.html`), Arcade (`index.html#arcade`), Me (`index.html#me`, results in `results.html`).
- **Teacher:** `teacher.html`, with Today, Students and Plan. Try it with a pretend class: `teacher.html?demo`.
- **Today's lesson:** set on the teacher's Today page, stored by the Apps Script, read by `sfa-today.js`. Tests: `node --test tests/*.test.js`.
- **Climb, the linear functions check-in:** `climb.html` (students), `climb-teacher.html` (teacher). Question bank and engine in `climb/`.
- **Equation Showdown, a solving-equations tournament:** `showdown.html?host` (teacher board), `showdown.html` (students join with the game PIN). Code in `showdown/`; live games run on Firebase (see `SETUP.md`).
- **Unit 4, Linear Systems, all 15 lessons:** `unit4/index.html`: 3D videos, slides, notes and games. See `unit4/README.md`.
- **The world (closed until `world: 'on'` in `config.js`):** `world.html?try`, a 3D island with the students' own avatars, five places with 12 levels each, twelve machines to work out, and the shop. Code in `world/`; see `SETUP.md`.
- **Dustball, a five-a-side baseball game:** `dustball.html` (students: a season, a home run contest, live matching with another student, a class game by PIN), `dustball.html?host` (teacher board). Close plays become Integer Fighters-style maths duels. Code in `dustball/`; tests: `node --test dustball/test/*.test.js`.
- **Ultimate mode, every Grade 8 skill in one solo challenge:** `ultimate.html` (students), `ultimate-teacher.html` (the class grid, and the switch for the gold-crown final). Rules in `fighters/ultimate.js`, questions from `skills/`.
- **3D fighters:** `fighters/three/` (15 sculpted fighters and their engine). The switch and the test link are in `SETUP.md`.
- **Integer Fighters question sets:** `fighters/packs/`. `grade8.js` has all 27 Grade 8 skills as quick questions (type a number, tap one of three, or tap a grid), chosen when the teacher sets up a game. Checks: `node fighters/test/grade8.test.js`.
- **Results setup (one time):** [SETUP.md](SETUP.md)

Student results are stored in a Google Sheet owned by the teacher, through the Apps Script in [backend/Code.gs](backend/Code.gs). No student data lives in this repository. `config.js` holds the script URL and the Google sign-in client id, and neither one is secret. While `endpoint` is empty, the arcade runs without saving anything.
