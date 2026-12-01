# Sandy Flats Experiences

Device-free, teacher-directed classroom experiences for Grade 8 math. Students sit in crews, with paper, envelopes and
whiteboards. The teacher's one computer drives the projector and speakers. The story waits for the teacher, and the
math is the only way through it.

- **Run one:** `director.html?x=ns-01`. Press **Open student display**, drag that window to the projector and
  double-click it for full screen. (One screen only? Use **Present here**.) Then use Space or a clicker.
- **Teacher guide:** `experience-guide.html?x=ns-01`. It has the overview, runbook, storyboard, math, media manifest,
  differentiation, assessment and a testing checklist with live self-checks.
- **Printables:** `print/experience.html?x=ns-01`. Envelopes, cards, Decision Cards and exit tickets, drawn from the
  same file.

## 1. Classroom interaction model

| Principle | How the engine enforces it |
|---|---|
| No student devices | Students only see `stage.html` on the projector. Everything they handle is printed. |
| The teacher stays free | One **Next** button (Space, →, PageDown or a clicker). Teacher notes and solutions sit beside the preview, not in menus. |
| Nothing runs ahead | Each step plays its dialogue and then **waits**. Timers never advance the story. Next during dialogue finishes the dialogue; it does not skip a step. |
| No class votes, no navigation | Scenes run in a fixed order. Crews make decisions on paper, not by steering the display. |
| Everyone thinks | Crews of 3 with **split information** (each role holds different cards). Plus **individual commitments**: whiteboard rounds, a Decision Card and an exit ticket. |
| Strong students cannot carry the crew | Cards are dealt so nobody holds their own match. Decision Cards are filled in alone before the crew compares. |
| Flexible pacing | Teacher-set timers (±1 min, pause), optional hints (3 levels), optional bonus challenges, and steps that can be skipped. |

### Five acts, mapped to scene types

| Act | Purpose | Scene types (all reusable) |
|---|---|---|
| 0 | Settle the room | `title` |
| 1 · Hook | Setting, stakes and roles in 90 seconds | `cinematic` (dialogue + picture changes), `transmission` (mission card), `challenge` (whole-class whiteboard) |
| 2 · Investigation | Crews work with physical evidence | `investigation` (instructions + timer + hints + bonus), `evidence` (teacher-led reveal) |
| 3 · Complication | Something changes; a new math problem | `cinematic`, `investigation` |
| 4 · Decision | Every student commits and justifies | `decision` |
| 5 · Payoff | The math explains the ending; debrief | `outcome`, `debrief`, `assessment` |

## 2. Architecture

```
experiences/<id>.js      ← the episode, pure content (SFA_EXPERIENCE({...}))
experiences/index.js     ← the list the director shows
experiences/engine.js    ← shared: load, scenes→steps, stage state, graphs, letter grid, self-checks
director.html            ← teacher console: experiences/director.js, director.css (sound plays here)
stage.html               ← student display: experiences/stage.js, stage.css (picture only)
experience-guide.html    ← teacher guide: experiences/guide.js, guide.css
print/experience.html    ← printables
tools/experience-audio.js← ElevenLabs: voices, effects, music and ambience → experiences/audio/<id>/
```

- The **director** and the **stage** talk over a `BroadcastChannel('sfa-xp')`. The director sends one state object
  (scene, step, how many cues have played, caption, timer, hint, bonus, blackout). The stage draws only from that
  state, so a refresh or a second display always catches up. Keys pressed on the stage window are sent back to the
  director.
- **Sound** plays from the director window, so browser autoplay rules are met by the teacher's clicks. That covers
  dialogue and effects (studio MP3s, falling back to browser voices) and looping music and ambience beds. Each kind has
  its own volume, and the music ducks under dialogue.
- The director **saves its position**, so a refresh resumes in the same place.
- **Teacher-only** content (`teacher`, `bonusAnswer`, solutions) is never sent to the display.

### Episode schema (see `ns-01.js` for a full example)

```js
SFA_EXPERIENCE({
  id, series, episode, title, format, unit, lesson, minutes: { core, full }, premise,
  objectives: [..], roles: { class, crew: [{ id, name, icon, job }], rule }, materials: [..],
  cast: { KEY: { name, role, color } },              // voices come from episodes/voices.json by KEY
  beds: { name: { kind: 'music'|'ambient', label, prompt, sec, vol, loop } },
  scenes: [{
    id, act, type, title, minutes, bed, battery, timer,           // timer in seconds, starts after the dialogue
    stage: { view, lines, ghost, dials, panel, ... },             // what the display shows
    lines: [{ who, say } | { sfx, len, stage }],                  // played on the first step; `stage` patches the picture
    steps: [{ label, stage, lines }],                             // optional sub-steps, one Next each
    teacher: { do: [..], say, solution, notes },                  // teacher-only
    hints: [..], bonus, bonusAnswer, print: ['envelope-a', ..]
  }],
  // episode data used by panels and printables (ns-01: logbook, calibration, report, finalInstruction, grid, deal),
  exit, assessment, differentiation, checklist, quality, media: [{ kind, id, use, prompt }]
});
```

**Stage views:** `dark`, `arcade`, `screen` (the Machine's CRT with lines, ghost lines, dials and a marked point),
`grid` (the letter grid; `draw` animates a line and `light` lights its letters), `cards` and `debrief`.
**Panels:** `title`, `mission`, `instruct`, `challenge` (a question, or an answer when `a` is set), `report`,
`printout`, `logbook` and `debrief`. A new episode reuses these. A new view or panel is one function in `stage.js`.

### Making a new episode

1. Copy `ns-01.js`, write the content, and add a line to `index.js`.
2. Open `experience-guide.html?x=<id>`. The testing checklist runs the self-checks: unique ids, a character for every
   spoken line, audio present, and the episode's math (for letter grids, that the answer and decoys spell what they
   should and no other line does).
3. Run `NODE_USE_ENV_PROXY=1 node tools/experience-audio.js <id>`. Re-running only makes missing files.
4. Print from `print/experience.html?x=<id>` (add a renderer there for any new kind of document).
5. Rehearse once in the director with a second screen.

## 3. The Night Shift, reimagined

The original `episode.html?e=u3-01` was a radio play students watched. In the experience version the class *is* the
night shift. These parts are kept: the arcade, the cabinet in the back, Mr. Haddad, Sami and Noura, the Machine, its
two dials, the voices, and the 1998 mystery. These are removed: watching passively and per-student choices on screen.

**Episode 1 · The Last Line** (Unit 3 Lesson 1, Transformation Mystery, Emergency Protocol format)

| Act | What happens | The math students do |
|---|---|---|
| 1 | The cabinet wakes; its battery dies at sunrise. Roles: Slide Tech, Tilt Tech, Screen Reader. Two whiteboard rounds with the dials. | Predict y = 2x + 1 → y = 2x − 4 (slide) and → y = −2x + 1 (tilt). |
| 2 | Envelope A: the torn 1998 logbook. Each member holds different dial cards and photos. | Match 6 equations to 6 graphs; find the parallel pairs (same m) and the same crossing point (same b). |
| 3 | Battery failing. Envelope B: a night report signed "H." claims only TILT turned, yet the crossing point moved. | Error analysis: changing m keeps (0, b), so the report is impossible and two people were there. |
| 4 | Envelope C: "Start with y = ½x − 2. Slide it up 5. Make it twice as steep." Each student fills in a Decision Card, then the crew reads the Screen Grid. | y = ½x + 3 → y = x + 3. The right line spells HADDAD1998. The two common mistakes spell HADDOCKFISH (no slide) and BAD1DEA (no tilt). |
| 5 | The line draws itself and the letters light up. Mr. Haddad walks in: "It is time you knew the truth." Debrief, then a Shift Report exit ticket. | Explain each dial; individual exit ticket at three levels. |

**Series arc (Unit 3).** Each episode raises the next lesson's question, and the 1998 story continues:
Episode 2 (Function Machines): who pressed seven, and why one input cannot give two outputs. Later episodes:
function notation as the Machine's memory addresses, domain and range as its working hours, linear or not as its
corrupted logs, and transformations of f(x) as repairs.

## 4. Formats with their own mechanics

Each format is a different way of participating, not a new skin. The engine supports all of them with the same scene
types; the difference is in the printed materials and what the decision is.

| Format | Student role | Signature mechanic (physical) | Decision |
|---|---|---|---|
| Detective Investigation | Detectives | Evidence cards and an elimination grid; suspects are crossed out with reasons | Name the culprit with two pieces of evidence |
| Emergency Protocol | Response crew | Split role cards, a failing system on screen, a battery or countdown | Write the repair (Night Shift 1) |
| Mission Control | Engineers | A printed console with readouts; predictions sealed in an envelope before the launch is shown | Go / no-go with a prediction |
| The Heist | Planners | A floor plan with an acetate overlay; route and timing tokens | Submit one plan per crew; the screen plays it out |
| The Trial | Jury | Testimony cards with numbers; each juror signs a verdict slip | Guilty or not, with the error found |
| Survival | Expedition | A resource ledger and token budget; conditions change each "day" | Allocate resources to last |
| Game Show | Contestants | Individual whiteboards; every round is everyone at once | Points by crew, and every board counts |
| Expedition | Explorers | Map pieces split across the crew; a coordinate grid overlay | Mark the location on the map |
| Business Crisis | Managers | Cost and revenue sheets per department; a negotiation round | Price or plan that breaks even |
| Sports Analytics | Analysts | Player stat cards; a draft board | Pick the line-up and justify it |
| Time Travel | Historians | Torn timeline strips to sequence; a pattern to continue | Predict the missing year |
| Engineering Challenge | Engineers | Build, test and improve with paper prototypes; the screen shows test results | Final design with data |
