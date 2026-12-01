/* Sandy Flats Experiences · The Night Shift, Episode 1 (warm-up): "The Last Line" in 10 minutes.
   Built for a class that is hard to manage: no groups, no envelopes, no cutting. The teacher presses Next about eight
   times. Students use only a mini whiteboard and one half-sheet (the Screen Grid). It opens the normal Unit 3 Lesson 1
   lesson. The full 24-minute version is ns-01.js. Voices use ElevenLabs v3 with a `tone` per line, so the Machine
   sounds like a person who is scared of running out of time, not a robot. */
SFA_EXPERIENCE({
  id: 'ns-01-warmup', series: 'The Night Shift', episode: 1, title: 'The Last Line (10-minute warm-up)',
  format: 'Story warm-up', unit: 'Unit 3 · Functions & Graphing', lesson: 'Lesson 1: Transformation Mystery',
  minutes: { core: 10, full: 12 }, voiceModel: 'eleven_v3',
  premise: 'An old cabinet in the back of the arcade wakes up. Its battery dies at sunrise. To save its last message, the class learns its two dials on mini whiteboards, catches a lie in a 1998 note, and draws its last line on a half-sheet. The right line spells a name.',
  objectives: [
    'Describe how a line changes when b changes: it slides up or down and stays parallel.',
    'Describe how a line changes when m changes: it turns around (0, b).',
    'Apply two changes to y = mx + b and graph the result.'
  ],
  roles: { class: 'The new night shift. Everyone works alone, on their own whiteboard and half-sheet.', crew: [], rule: 'Everyone answers every question. No groups.' },
  materials: ['One mini whiteboard and marker per student.', 'One half-sheet per student: the Screen Grid (print: Half-sheet, 2 per page).', 'A ruler is helpful for the last task.'],
  cast: {
    HADDAD: { name: 'Mr. Haddad', role: 'the night manager', color: '#FFC94A' },
    SAMI: { name: 'Sami', role: 'night shift', color: '#4ADFFF' },
    NOURA: { name: 'Noura', role: 'night shift', color: '#FF7AC8' },
    MACHINE: { name: 'The Machine', role: 'the cabinet in the back', color: '#3BFF8A' }
  },
  beds: {
    hum: { kind: 'ambient', label: 'Empty arcade', prompt: 'Inside an empty closed arcade at night: low fluorescent light buzz, the quiet electrical hum of old game cabinets, an occasional soft electronic blip. Seamless ambience, calm.', sec: 22, vol: 0.45 },
    work: { kind: 'music', label: 'Investigation', prompt: 'Calm focused instrumental background music for students working on a puzzle: slow retro synth pulse, soft ticking percussion, quiet and steady, curious, no big changes, loops well. No vocals.', sec: 90, vol: 0.22 },
    urgent: { kind: 'music', label: 'Battery failing', prompt: 'Tense but not scary instrumental music for teenagers racing a clock: driving retro synth bass pulse, ticking clock percussion, rising arpeggios, steady tempo, loops well. No vocals.', sec: 90, vol: 0.22 },
    payoff: { kind: 'music', label: 'The reveal', prompt: 'Short dramatic reveal sting for a teen mystery: shimmering synth swell building to a bold retro synth chord, then a soft mysterious tail. No vocals.', sec: 25, vol: 0.4, loop: false }
  },
  report: {
    title: 'NOTE · 14 MARCH 1998', stamp: 'FOUND IN THE CABINET',
    body: ['The line was <b>y = ½x − 2</b>.', 'I turned <b>only the TILT dial</b>.', 'After that, the line crossed the up-and-down axis at <b>+1</b>.', 'Nobody else was here.'],
    sign: '— H.', q: 'Whiteboard: POSSIBLE or IMPOSSIBLE? Give one reason.'
  },
  finalInstruction: ['MEMORY 0001 · LAST LINE · 14-03-1998', 'START:  Y = ½X − 2', 'STEP 1: SLIDE IT UP 5.', 'STEP 2: MAKE IT TWICE AS STEEP.', 'DRAW IT ON YOUR GRID.', 'READ THE LETTERS ON YOUR LINE, LEFT TO RIGHT.'],
  grid: {
    size: 6, seed: 1998, filler: 'ABCDEFGHJKLMNOPRSTUVWXYZ23456789',
    answer: { line: [1, 3], text: 'HADDAD1998' },
    plant: [
      { line: [1, -2], text: 'HADDOCKFISH', why: 'Forgot STEP 1 (no slide): y = x − 2.' },
      { line: [0.5, 3], text: 'BAD1DEA', why: 'Forgot STEP 2 (no tilt): y = ½x + 3.' }
    ]
  },
  printables: [{ id: 'halfsheet', name: 'Half-sheet (Screen Grid)' }, { id: 'halfsheet-key', name: 'Half-sheet key' }],

  scenes: [
    { id: 'open', act: 0, type: 'title', title: 'Ready', minutes: 0.5, bed: 'hum', battery: null,
      stage: { view: 'dark', panel: { kind: 'title', kicker: 'The Night Shift · Episode 1', title: 'The Last Line', sub: 'Whiteboards out. Markers capped.' } },
      teacher: { do: ['Hand out mini whiteboards and the half-sheets before you start (face down).', 'Press Next when the room is quiet.'] } },

    { id: 'hook', act: 1, type: 'cinematic', title: 'The cabinet wakes', minutes: 1.5, bed: 'hum', battery: null,
      stage: { view: 'arcade' },
      lines: [
        { sfx: 'A heavy metal door creaks open. Old fluorescent lights flicker and buzz on, one by one, in a large empty room.', len: 3 },
        { who: 'HADDAD', tone: 'tired', say: 'Night shift. Sweep the floor, count the tokens, and stay away from the cabinet in the back. I mean it.' },
        { sfx: 'A heavy door closes. Footsteps fade away down a corridor.', len: 2 },
        { who: 'SAMI', tone: 'mischievous', say: 'So... who wants to look at the cabinet?' },
        { who: 'NOURA', tone: 'sighs', say: 'Sami. It\'s not even plugged in.' },
        { sfx: 'A deep electrical hum rises and an old CRT screen crackles to life.', len: 3, stage: { view: 'screen', lines: [[2, 1]] } },
        { who: 'MACHINE', tone: 'softly', say: 'Hello, night shift. Please don\'t be scared. I\'ve been waiting a very long time for someone to find me.' },
        { who: 'MACHINE', tone: 'worried', say: 'My battery runs out at sunrise. Before it does, I need you to draw my last line.' },
        { who: 'MACHINE', say: 'But first, you need to learn my two dials.' }
      ],
      teacher: { do: ['Press Next once. It plays by itself (about 75 seconds), then waits.'] } },

    { id: 'slide', act: 1, type: 'challenge', title: 'Whiteboard 1: the slide dial', minutes: 2, bed: 'hum', battery: 70,
      stage: { view: 'screen', lines: [[2, 1]], dials: { tilt: 2, slide: 1 } },
      lines: [{ who: 'MACHINE', tone: 'curious', say: 'This is my line. y equals two x, plus one. If I turn my slide dial down to minus four, where does the line go?' }],
      steps: [
        { label: 'Question', stage: { panel: { kind: 'challenge', tag: 'WHITEBOARD', q: 'y = 2x + 1. Change b to −4. Write the new equation. Sketch it.' } } },
        { label: 'Reveal', stage: { lines: [[2, -4]], ghost: [[2, 1]], dials: { tilt: 2, slide: -4 }, panel: { kind: 'challenge', tag: 'ANSWER', q: 'y = 2x − 4', a: 'It slid straight down 5. Same steepness, so it is parallel.' } },
          lines: [{ sfx: 'A heavy rotary dial clicks several times. A laser hum drops in pitch.', len: 2 }, { who: 'SAMI', tone: 'excited', say: 'It just slid straight down! Same slope and everything.' }] }
      ],
      teacher: { do: ['Everyone writes. Then "3, 2, 1, show me." Scan the boards.', 'Next shows the answer. Ask one student: "It moved ___ because ___."'], solution: 'y = 2x − 4: down 5, parallel.' } },

    { id: 'tilt', act: 1, type: 'challenge', title: 'Whiteboard 2: the tilt dial', minutes: 2, bed: 'hum', battery: 55,
      stage: { view: 'screen', lines: [[2, 1]], dials: { tilt: 2, slide: 1 } },
      lines: [{ who: 'MACHINE', say: 'Back to y equals two x, plus one. Now turn my tilt dial from two to minus two. What stays the same?' }],
      steps: [
        { label: 'Question', stage: { panel: { kind: 'challenge', tag: 'WHITEBOARD', q: 'y = 2x + 1. Change m to −2. What stays the same? Which way does it lean now?' } } },
        { label: 'Reveal', stage: { lines: [[-2, 1]], ghost: [[2, 1]], dials: { tilt: -2, slide: 1 }, mark: [0, 1], panel: { kind: 'challenge', tag: 'ANSWER', q: 'y = −2x + 1', a: 'It still crosses at (0, 1). Now it goes downhill.' } },
          lines: [{ sfx: 'A second rotary dial clicks twice. The laser hum bends to a new note.', len: 2 }, { who: 'NOURA', tone: 'thoughtful', say: 'It still crosses at one. It just leans the other way now.' }] }
      ],
      teacher: { do: ['Everyone writes. "3, 2, 1, show me."', 'Next shows the answer. Point at the circled point: the tilt dial turns the line around it.'], solution: 'y = −2x + 1: same crossing (0, 1), now downhill.' } },

    { id: 'note', act: 3, type: 'challenge', title: 'Whiteboard 3: the 1998 note', minutes: 2, bed: 'urgent', battery: 30,
      stage: { view: 'screen', lines: [[0.5, -2]], glitch: true },
      lines: [
        { sfx: 'A burst of electronic static. The lights flicker and buzz, then steady.', len: 2 },
        { who: 'MACHINE', tone: 'worried', say: 'Oh no. My battery is going faster than I thought.' },
        { who: 'MACHINE', tone: 'nervous', say: 'Someone left a note inside me in 1998. I think it\'s a lie. Read it, and tell me if it could be true.' }
      ],
      steps: [
        { label: 'The note: possible or impossible?', stage: { glitch: false, panel: { kind: 'report' } } },
        { label: 'Reveal', stage: { glitch: false, lines: [[0.5, -2], [1, -2], [2, -2], [3, -2]], mark: [0, -2], panel: { kind: 'challenge', tag: 'IMPOSSIBLE', q: 'Tilting turns the line around (0, −2).', a: 'It always crosses at −2. To cross at +1, someone turned the slide dial too. Two people were here.' } },
          lines: [{ who: 'MACHINE', tone: 'quietly', say: 'So someone else was here that night. Someone else turned my slide dial.' }] }
      ],
      teacher: { do: ['Read the note aloud with the class (it is short). Everyone writes POSSIBLE or IMPOSSIBLE and one reason. "3, 2, 1, show me."', 'Next: the reveal. Ask: "If only the tilt dial turned, where would it cross?" (−2)'], solution: 'Impossible: changing m keeps b. It would still cross at −2.' } },

    { id: 'final', act: 4, type: 'decision', title: 'The last line (half-sheet)', minutes: 3, bed: 'work', battery: 9, timer: 180,
      stage: { view: 'screen', lines: [[0.5, -2]], panel: { kind: 'printout' } },
      lines: [
        { who: 'MACHINE', tone: 'urgent', say: 'There\'s no time left. Here\'s my last line.' },
        { who: 'MACHINE', say: 'Start with y equals one half x, minus two. Slide it up five. Then make it twice as steep.' },
        { who: 'MACHINE', tone: 'pleading', say: 'Draw it on your grid, and read me the letters. Please hurry.' }
      ],
      steps: [
        { label: 'Half-sheet (3-minute timer)' },
        { label: 'Hold up your message', stage: { panel: { kind: 'challenge', tag: 'WHITEBOARD', q: 'Write your message on your whiteboard. Hold it up.' } } }
      ],
      teacher: { do: ['Students flip the half-sheet. On their own. The timer starts after the Machine speaks (3:00).', 'Circulate. HADDOCKFISH = forgot to slide. BAD1DEA = forgot to tilt. Say only "check step 1" or "check step 2".', 'Next: everyone writes their message on the whiteboard. "3, 2, 1, show me." Then Next for the payoff.'],
        solution: 'Step 1: y = ½x + 3. Step 2: y = x + 3. Message: HADDAD1998.', notes: 'Collect the half-sheets: they show who can apply both changes.' },
      hints: ['Step 1 changes b. Up five from −2 is…?', 'Step 2 changes m. Twice as steep as ½ is…?', 'y = x + 3. Start at (0, 3). One right, one up. Keep going both ways.'] },

    { id: 'payoff', act: 5, type: 'outcome', title: 'The payoff', minutes: 1.5, bed: 'payoff', battery: 2,
      stage: { view: 'grid', draw: null, light: 0 },
      lines: [
        { sfx: 'A laser beam powers up with a rising electronic whine, then sweeps across a screen.', len: 3, stage: { draw: [1, 3] } },
        { sfx: 'Ten quick bright electronic blips in a row, rising in pitch.', len: 3, stage: { light: 10 } },
        { who: 'MACHINE', tone: 'whispers', say: 'Haddad. Nineteen ninety-eight.' },
        { who: 'SAMI', tone: 'shocked', say: 'Wait. Mr. Haddad? Our Mr. Haddad?' },
        { who: 'NOURA', tone: 'quietly', say: 'He was here. And he wasn\'t alone.' },
        { sfx: 'A door creaks open slowly. Footsteps on a tiled floor stop close by.', len: 3 },
        { who: 'HADDAD', tone: 'serious', say: 'I told you to stay away from that cabinet.' },
        { who: 'HADDAD', tone: 'sighs', say: 'Sit down. It\'s time you knew the truth.' }
      ],
      teacher: { do: ['Press Next and let it play.', 'Then into the lesson: "Today we find out exactly what m and b do. You already know more than you think."'],
        say: 'What did the slide dial change? What did the tilt dial change?' } }
  ],
  assessment: { individual: ['Whiteboards 1 to 3: scan every board; note who is stuck.', 'The half-sheet: each student\'s own equations, line and message. Collect it.'], rubric: [['Emerging', 'Gets whiteboard 1 or 2 right.'], ['Developed', 'Writes y = x + 3 and draws it correctly.'], ['Deep', 'Explains why the note is impossible.']] },
  differentiation: { scaffolds: ['The half-sheet has a "b is where it crosses, m is up for 1 right" reminder.', 'Read every question aloud.'], alternatives: ['Students may plot two points from a table instead of using slope.'], extensions: ['Early finishers: find the two wrong words on the grid and say which step each one forgot.'] },
  checklist: ['Test the speakers before class.', 'Print the half-sheets (2 per page). No cutting needed if you hand out full pages folded.', 'Have whiteboards and markers on desks before the bell.'],
  media: []
});
