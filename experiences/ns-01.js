/* Sandy Flats Experiences · The Night Shift, Episode 1: "The Last Line" (Unit 3 Lesson 1, Transformation Mystery).
   A device-free, teacher-directed classroom experience. This file is pure content: director.html runs it, stage.html
   shows it to the class, experience-guide.html turns it into the teacher guide, print/experience.html prints the
   in-world materials, and tools/experience-audio.js voices it. See experiences/README.md for the schema.

   Line notation: [m, b] means y = m x + b. The Machine's screen and the Screen Grid run from −6 to 6 on both axes. */
SFA_EXPERIENCE({
  id: 'ns-01', series: 'The Night Shift', episode: 1, title: 'The Last Line',
  format: 'Emergency Protocol', unit: 'Unit 3 · Functions & Graphing', lesson: 'Lesson 1: Transformation Mystery',
  minutes: { core: 24, full: 45 },
  premise: 'The cabinet in the back of Sandy Flats Arcade has woken up. Its battery dies at sunrise, and with it the last message its laser drew in 1998. The class are the new night shift. Crews of three learn what the Machine\'s two dials do to a line, rebuild its torn logbook, catch a forged night report, and draw the last line. If they get the line right, it spells a name nobody expected.',
  objectives: [
    'Read the slope m and the y-intercept b from y = mx + b, and link them to the graph.',
    'Predict and describe how a line changes when b changes: it slides up or down and stays parallel.',
    'Predict and describe how a line changes when m changes: it turns about (0, b); larger |m| is steeper; negative m goes downhill.',
    'Apply two changes in order to an equation, and graph the result.',
    'Use the effect of m and b to judge whether a claim about a graph is possible (error analysis and justification).'
  ],
  roles: {
    class: 'The new night shift crew. Mr. Haddad has just hired them.',
    crew: [
      { id: 'slide', name: 'Slide Tech', icon: '↕️', job: 'You own the SLIDE dial: b, the number at the end. You check where every line crosses the up-and-down axis.' },
      { id: 'tilt', name: 'Tilt Tech', icon: '↗️', job: 'You own the TILT dial: m, the number in front of x. You check how steep every line is, and which way it leans.' },
      { id: 'screen', name: 'Screen Reader', icon: '🖥️', job: 'You own the screen. You sketch every line, and you check the sketch matches the dials.' }
    ],
    rule: 'Every crew member gets different cards. Nobody can finish alone. Everybody writes on their own Decision Card.'
  },
  materials: [
    'Role cards: one set of 3 per crew (print: Role cards).',
    'Envelope A, the 1998 logbook: 6 dial cards and 6 screen photos per crew, cut apart (print: Envelope A).',
    'Envelope B, the night report and verdict slip: one per crew (print: Envelope B).',
    'Envelope C, the final printout and the Screen Grid: one per crew (print: Envelope C).',
    'Decision Cards: one per student (print: Decision Cards).',
    'Shift Report exit ticket: one per student (print: Shift Report).',
    'Mini whiteboards and markers: one per student.',
    'Optional: Dial Cheat Strips for students who need support (print: Scaffolds).'
  ],
  cast: {
    HADDAD: { name: 'Mr. Haddad', role: 'the night manager', color: '#FFC94A' },
    SAMI: { name: 'Sami', role: 'senior night shift', color: '#4ADFFF' },
    NOURA: { name: 'Noura', role: 'senior night shift', color: '#FF7AC8' },
    MACHINE: { name: 'The Machine', role: 'the cabinet in the back', color: '#3BFF8A' }
  },

  /* ---------- sound beds: looping music and ambience (tools/experience-audio.js makes them) ---------- */
  beds: {
    wind: { kind: 'ambient', label: 'Desert wind', prompt: 'Soft desert wind at night outside a closed building, distant traffic, a loose metal sign rattling gently. Seamless ambience.', sec: 22, vol: 0.5 },
    hum: { kind: 'ambient', label: 'Empty arcade', prompt: 'Inside an empty closed arcade at night: low fluorescent light buzz, the quiet electrical hum of old game cabinets, an occasional soft electronic blip. Seamless ambience, calm.', sec: 22, vol: 0.45 },
    theme: { kind: 'music', label: 'Night Shift theme', prompt: 'Instrumental theme for a mystery series for teenagers set in a 1990s desert arcade at night. Warm analog synth arpeggio, soft retro drum machine, a curious hopeful melody with a hint of mystery. Not scary. No vocals.', sec: 45, vol: 0.35 },
    work: { kind: 'music', label: 'Investigation', prompt: 'Calm focused instrumental background music for students working on a puzzle: slow retro synth pulse, soft ticking percussion, quiet and steady, curious, no big changes, loops well. No vocals.', sec: 90, vol: 0.22 },
    urgent: { kind: 'music', label: 'Battery failing', prompt: 'Tense but not scary instrumental music for teenagers racing a clock: driving retro synth bass pulse, ticking clock percussion, rising arpeggios, steady tempo, loops well. No vocals.', sec: 90, vol: 0.22 },
    payoff: { kind: 'music', label: 'The reveal', prompt: 'Short dramatic reveal sting for a teen mystery: shimmering synth swell building to a bold retro synth chord, then a soft mysterious tail. No vocals.', sec: 25, vol: 0.4, loop: false }
  },

  /* ---------- evidence and documents (shown on the stage and printed) ---------- */
  logbook: [
    // the 1998 logbook: dial card n ↔ screen photo letter
    { n: 1, time: '23:05', line: [1, 1], photo: 'S' },
    { n: 2, time: '23:40', line: [1, -3], photo: 'P' },
    { n: 3, time: '00:15', line: [3, 1], photo: 'U' },
    { n: 4, time: '00:50', line: [-1, 1], photo: 'R' },
    { n: 5, time: '01:25', line: [0.5, 2], photo: 'T' },
    { n: 6, time: '02:00', line: [0.5, -2], photo: 'Q' }
  ],
  calibration: [
    { q: 'Which two pairs of photos show parallel lines? What is the same in their dial cards?', a: 'Cards 1 and 2 (m = 1), and cards 5 and 6 (m = ½). Parallel lines have the same m, the same TILT.' },
    { q: 'Which three lines cross the up-and-down axis at the same point? What is the same in their dial cards?', a: 'Cards 1, 3 and 4 all cross at (0, 1). They have the same b, the same SLIDE.' },
    { q: 'Which line goes downhill from left to right? What in its dial card tells you?', a: 'Card 4, y = −x + 1. Its m is negative.' }
  ],
  report: {
    title: 'NIGHT REPORT · 14 MARCH 1998', stamp: 'TECHNICIAN COPY',
    body: ['02:14 am. The cabinet showed my line from 02:00: <b>y = ½x − 2</b>.', 'I turned <b>only the TILT dial</b>. Nothing else.', 'After that, the line was steeper, and it crossed the up-and-down axis at <b>+1</b>.', 'Nobody else was here. I locked up at 02:30.'],
    sign: '— H.'
  },
  finalInstruction: ['MEMORY 0001 · LAST LINE · 14-03-1998 02:16', 'START WITH THE LINE IN THE REPORT:  Y = ½X − 2', 'STEP 1: SLIDE IT UP 5.', 'STEP 2: MAKE IT TWICE AS STEEP.', 'DRAW THE LAST LINE ON THE SCREEN GRID.', 'READ EVERY LETTER IT PASSES THROUGH, LEFT TO RIGHT.', 'THAT IS MY MESSAGE.'],
  grid: {
    size: 6, seed: 1998, filler: 'ABCDEFGHJKLMNOPRSTUVWXYZ23456789',
    answer: { line: [1, 3], text: 'HADDAD1998' },
    plant: [
      { line: [1, -2], text: 'HADDOCKFISH', why: 'Forgot STEP 1 (no slide): y = x − 2.' },
      { line: [0.5, 3], text: 'BAD1DEA', why: 'Forgot STEP 2 (no tilt): y = ½x + 3.' }
    ]
  },

  /* ---------- the experience, scene by scene ---------- */
  scenes: [
    { id: 'open', act: 0, type: 'title', title: 'Cold open', minutes: 0.5, bed: 'wind', battery: null,
      stage: { view: 'dark', panel: { kind: 'title', kicker: 'The Night Shift · Episode 1', title: 'The Last Line', sub: 'Sandy Flats Arcade · after closing' } },
      teacher: { do: ['Lights low if you can. Students sit in crews of 3.', 'Keep Envelopes A, B and C with you. Do not hand anything out yet.', 'When the room is quiet, press Next.'], say: 'Tonight, you are not students. You are the new night shift.' } },

    { id: 'hook', act: 1, type: 'cinematic', title: 'The cabinet wakes', minutes: 2, bed: 'hum', battery: null,
      stage: { view: 'arcade' },
      lines: [
        { sfx: 'A heavy metal door creaks open. Old fluorescent lights flicker and buzz on, one by one, in a large empty room.', len: 4 },
        { who: 'HADDAD', say: 'Welcome to the night shift. From tonight, you work for me.' },
        { who: 'HADDAD', say: 'Three rules. Sweep the floor. Count the tokens. And never touch the cabinet in the back.' },
        { sfx: 'A heavy door closes. Footsteps fade away down a corridor.', len: 3 },
        { who: 'SAMI', say: 'Okay, new crew. I am Sami. This is Noura. We have a secret.' },
        { who: 'NOURA', say: 'The cabinet in the back switched itself on last night. It is not even plugged in.' },
        { sfx: 'A dusty sheet is pulled off a large object. A deep electrical hum rises and an old CRT screen crackles to life.', len: 4, stage: { view: 'screen', lines: [[0.5, -2]] } },
        { who: 'MACHINE', say: 'Good evening, night shift. I have been waiting for you.' },
        { who: 'MACHINE', say: 'In 1998, my laser drew lines on this screen. My last line was a message. Then someone switched me off.' },
        { who: 'MACHINE', say: 'My battery is almost empty. At sunrise, my memory is gone. Forever.' },
        { who: 'NOURA', say: 'So we have until sunrise to rebuild its last line.' },
        { who: 'SAMI', say: 'With what? It is just a line on a screen!' },
        { who: 'MACHINE', say: 'Two dials. Learn what they do. Then read my logbook.' }
      ],
      teacher: { do: ['Press Next once: the scene plays by itself (about 90 seconds) and then waits.', 'Do not explain anything yet. Let the story land.'] } },

    { id: 'mission', act: 1, type: 'transmission', title: 'The mission', minutes: 1.5, bed: 'hum', battery: 82,
      stage: { view: 'screen', lines: [[0.5, -2]], panel: { kind: 'mission', head: 'INCOMING · THE MACHINE', items: ['Rebuild my last line before sunrise.', '1 · Learn my two dials.', '2 · Read my 1998 logbook.', '3 · Draw my last line.'], foot: 'Every crew: Slide Tech · Tilt Tech · Screen Reader' } },
      lines: [
        { sfx: 'A soft retro computer chime, then a dot-matrix printer prints a few lines.', len: 3 },
        { who: 'MACHINE', say: 'Every crew has three jobs. Slide. Tilt. Screen. Nobody works alone.' }
      ],
      teacher: { do: ['Hand each crew a set of 3 role cards. Each student takes one.', 'Each student gets a mini whiteboard and marker.', 'Read the three jobs aloud (10 seconds). Then Next.'] },
      print: ['roles'] },

    { id: 'dials', act: 1, type: 'challenge', title: 'Learn the dials', minutes: 3, bed: 'hum', battery: 80,
      stage: { view: 'screen', lines: [[1, 0]], dials: { tilt: 1, slide: 0 } },
      steps: [
        { label: 'Demo: the SLIDE dial', lines: [
          { who: 'SAMI', say: 'Watch the line. I am turning the slide dial. Up three.' },
          { sfx: 'A heavy rotary dial clicks three times. A laser hum rises in pitch.', len: 2, stage: { lines: [[1, 3]], ghost: [[1, 0]], dials: { tilt: 1, slide: 3 } } },
          { who: 'NOURA', say: 'It moved straight up. Same steepness. Parallel.' }] },
        { label: 'Demo: the TILT dial', lines: [
          { who: 'NOURA', say: 'Now the tilt dial. Up to three.' },
          { sfx: 'A second rotary dial clicks twice. The laser hum bends to a higher note.', len: 2, stage: { lines: [[3, 3]], ghost: [[1, 3]], dials: { tilt: 3, slide: 3 } } },
          { who: 'SAMI', say: 'It turned! Steeper. But look. It still crosses the middle line at the same spot.' }] },
        { label: 'Whiteboard 1', stage: { lines: [[2, 1]], ghost: [], dials: { tilt: 2, slide: 1 }, panel: { kind: 'challenge', tag: 'EVERYONE · WHITEBOARD', q: 'The screen shows y = 2x + 1. Turn the SLIDE dial to −4. Write the new equation and sketch it.' } } },
        { label: 'Reveal 1', stage: { lines: [[2, -4]], ghost: [[2, 1]], dials: { tilt: 2, slide: -4 }, panel: { kind: 'challenge', tag: 'ANSWER', q: 'y = 2x − 4', a: 'It slid down 5. Same steepness, so it is parallel.' } } },
        { label: 'Whiteboard 2', stage: { lines: [[2, 1]], ghost: [], dials: { tilt: 2, slide: 1 }, panel: { kind: 'challenge', tag: 'EVERYONE · WHITEBOARD', q: 'Back to y = 2x + 1. Turn the TILT dial to −2. What stays the same? Which way does it lean now?' } } },
        { label: 'Reveal 2', stage: { lines: [[-2, 1]], ghost: [[2, 1]], dials: { tilt: -2, slide: 1 }, panel: { kind: 'challenge', tag: 'ANSWER', q: 'y = −2x + 1', a: 'It still crosses at (0, 1). Now it goes downhill from left to right.' } } }
      ],
      teacher: { do: ['Next plays each demo. Then each whiteboard question appears.', 'On a whiteboard question: everyone writes, then "3, 2, 1, show me." Scan the room before you press Next for the answer.', 'Ask one student to say why in a full sentence: "It moved ___ because ___."'],
        solution: 'WB1: y = 2x − 4 (down 5, parallel). WB2: y = −2x + 1 (still crosses at (0, 1), now downhill).', notes: 'Watch for students who move the line sideways for a change in b. Point to where it crosses the up-and-down axis.' },
      hints: ['b is the number at the end. It tells you where the line crosses the up-and-down axis.', 'm is the number in front of x. For every 1 step right, the line goes up m steps.', 'A minus m means for every step right, the line goes down.'] },

    { id: 'logbook', act: 2, type: 'investigation', title: 'Envelope A: the logbook', minutes: 6, bed: 'work', battery: 72, timer: 360,
      stage: { view: 'screen', lines: [[1, 1], [1, -3], [3, 1], [-1, 1], [0.5, 2], [0.5, -2]], faint: true,
        panel: { kind: 'instruct', head: 'ENVELOPE A · THE 1998 LOGBOOK', items: ['Match each <b>dial card</b> to its <b>screen photo</b>.', 'Each crew member holds different cards. Share, do not swap.', 'Then answer the 3 calibration questions on the envelope.'] } },
      lines: [{ who: 'MACHINE', say: 'My logbook. Six dial settings. Six screen photos. Someone tore them apart. Put them back together.' }],
      teacher: { do: ['Hand out Envelope A to each crew. Deal the cards: each member gets 2 dial cards and 2 photos (the role name in the corner of each card says who gets it).', 'Next starts the timer (6:00). Circulate.', 'Ask: "How did you know photo P goes with card 2? Show me on the photo."'],
        solution: 'Matches: 1 ↔ S, 2 ↔ P, 3 ↔ U, 4 ↔ R, 5 ↔ T, 6 ↔ Q. Calibration: parallel pairs 1 & 2 (m = 1) and 5 & 6 (m = ½); same crossing 1, 3, 4 at (0, 1); downhill: card 4 (m = −1).',
        notes: 'Early finishers: the bonus. Stuck crews: hint 1, then hint 2. The Screen Reader can check each match by counting one step right.' },
      hints: ['Start with where each line crosses the up-and-down axis. Which dial card ends with that number?', 'Two photos cross at the same height? Use steepness: for 1 step right, how many steps up?', 'Only one photo goes downhill. Its dial card has a minus sign in front of x.'],
      bonus: 'Write a 7th dial card: a line parallel to card 4 that crosses the up-and-down axis at −5. Sketch it.',
      bonusAnswer: 'y = −x − 5',
      print: ['envelope-a'] },

    { id: 'check', act: 2, type: 'evidence', title: 'Calibration check', minutes: 2, bed: 'hum', battery: 64,
      stage: { view: 'cards' },
      steps: [
        { label: 'Show the six matches', stage: { panel: { kind: 'logbook' } } },
        { label: 'The two rules', stage: { panel: { kind: 'logbook', rules: true } }, lines: [{ who: 'MACHINE', say: 'You can read my dials. Same tilt: the lines are parallel. Same slide: they cross at the same point.' }] }
      ],
      teacher: { do: ['Crews check their matches against the screen. One point per correct match (write it on the envelope).', 'Next shows the two rules. Ask a Slide Tech and a Tilt Tech to say their rule in their own words.'] } },

    { id: 'glitch', act: 3, type: 'cinematic', title: 'The complication', minutes: 1, bed: 'urgent', battery: 23,
      stage: { view: 'screen', lines: [[0.5, -2]], glitch: true },
      lines: [
        { sfx: 'A loud burst of electronic static. Lights flicker and buzz. A warning beep repeats three times.', len: 3 },
        { who: 'MACHINE', say: 'Warning. Warning. Battery failing.' },
        { who: 'MACHINE', say: 'There is a page in my logbook that is not mine. A night report. Someone wrote it to hide what happened.' },
        { who: 'SAMI', say: 'Someone lied to a machine?' },
        { who: 'NOURA', say: 'Then the math will show it.' },
        { who: 'MACHINE', say: 'Envelope B. Find the lie.' }
      ],
      teacher: { do: ['Press Next and let it play. The battery drops to 23%.'] } },

    { id: 'report', act: 3, type: 'investigation', title: 'Envelope B: the night report', minutes: 4, bed: 'urgent', battery: 21, timer: 240,
      stage: { view: 'screen', lines: [[0.5, -2]], panel: { kind: 'report' } },
      steps: [
        { label: 'Read the report (timer)', stage: {} },
        { label: 'Everyone: whiteboard verdict', stage: { panel: { kind: 'challenge', tag: 'EVERYONE · WHITEBOARD', q: 'Is the night report POSSIBLE or IMPOSSIBLE? Write one word, and one reason that uses the dials.' } } },
        { label: 'Reveal: tilting never moves the crossing', stage: { lines: [[0.5, -2], [1, -2], [2, -2], [3, -2]], ghost: [], mark: [0, -2], panel: { kind: 'challenge', tag: 'IMPOSSIBLE', q: 'Turning only TILT changes m. The line turns around (0, −2).', a: 'Every tilted line still crosses at −2. To cross at +1, someone also turned SLIDE. Two people were here.' } },
          lines: [{ who: 'MACHINE', say: 'Correct. Two hands touched my dials that night. And the person who wrote this report knows who.' }] }
      ],
      teacher: { do: ['Hand out Envelope B. Next starts the timer (4:00).', 'Crews discuss, then write their verdict on the slip. Every member signs it.', 'Next: everyone writes POSSIBLE or IMPOSSIBLE on their whiteboard. "3, 2, 1, show me."', 'Next: the reveal. Ask: "What would the line look like if the report were true?"'],
        solution: 'Impossible. Only TILT turned means only m changed, so the line still crosses the y-axis at −2. Crossing at +1 needs b to change from −2 to +1, so the SLIDE dial was turned too: a second person was there.',
        notes: 'This is the key reasoning of the lesson: m and b are independent. Push for "because only m changed, b stays −2".' },
      hints: ['Which dial changes m, and which dial changes b?', 'If only m changes, does the crossing point move?', 'Sketch y = ½x − 2 and y = 2x − 2. Where does each one cross the up-and-down axis?'],
      bonus: 'The report says "steeper" and "crosses at +1". Write one equation that would match both. Which two dials did the second person turn?',
      bonusAnswer: 'Any y = mx + 1 with m > ½, e.g. y = 2x + 1. TILT (m) and SLIDE (b) both turned.',
      print: ['envelope-b'] },

    { id: 'final', act: 4, type: 'decision', title: 'Envelope C: the last line', minutes: 5, bed: 'urgent', battery: 9, timer: 300,
      stage: { view: 'screen', lines: [[0.5, -2]], panel: { kind: 'printout' } },
      lines: [
        { who: 'MACHINE', say: 'Here is what really happened to my last line.' },
        { who: 'MACHINE', say: 'Start with the line in the report. y equals one half x, minus two.' },
        { who: 'MACHINE', say: 'Slide it up five. Then make it twice as steep.' },
        { who: 'MACHINE', say: 'Draw my last line on the screen grid. Read the letters it passes through, from left to right. That is my message.' }
      ],
      steps: [
        { label: 'The final instruction (timer)' },
        { label: 'Crews: hold up your message', stage: { panel: { kind: 'challenge', tag: 'EVERY CREW · WHITEBOARD', q: 'Hold up your message: the letters your line passes through, left to right.' } } }
      ],
      teacher: { do: ['Hand out Envelope C and one Decision Card per student. Next starts the timer (5:00).', 'Rule: every student writes the equation and sketch on their OWN Decision Card before the crew reads the grid.', 'Circulate. A crew with HADDOCKFISH or BAD1DEA has made a real mistake: send them back to STEP 1 or STEP 2 (do not tell them which line is right).', 'Next: crews hold up their message. Then Next for the payoff.'],
        solution: 'Slide up 5: y = ½x + 3. Twice as steep: y = x + 3. It passes through (−6, −3) … (3, 6): H A D D A D 1 9 9 8. Wrong lines: y = x − 2 spells HADDOCKFISH (no slide); y = ½x + 3 spells BAD1DEA (no tilt).',
        notes: 'Collect Decision Cards after the payoff: they are your individual evidence for objectives 2 to 4.' },
      hints: ['STEP 1 changes b. Up five from −2 is…?', 'STEP 2 changes m. Twice as steep as ½ is…?', 'y = x + 3. Start at (0, 3) on the grid. Then 1 step right, 1 step up, again and again. Go left too.'],
      bonus: 'Two wrong lines on the grid also spell words. Find both, write their equations, and name the mistake each one makes.',
      bonusAnswer: 'HADDOCKFISH: y = x − 2 (did not slide). BAD1DEA ("bad idea"): y = ½x + 3 (did not tilt).',
      print: ['envelope-c', 'decision'] },

    { id: 'payoff', act: 5, type: 'outcome', title: 'The payoff', minutes: 2, bed: 'payoff', battery: 2,
      stage: { view: 'grid', draw: null, light: 0 },
      lines: [
        { sfx: 'A laser beam powers up with a rising electronic whine, then sweeps across a screen.', len: 3, stage: { draw: [1, 3] } },
        { sfx: 'Ten quick bright electronic blips in a row, rising in pitch.', len: 3, stage: { light: 10 } },
        { who: 'MACHINE', say: 'H. A. D. D. A. D. Nineteen ninety-eight.' },
        { who: 'SAMI', say: 'Haddad? Like, Mr. Haddad?' },
        { who: 'NOURA', say: 'He was here. In 1998. He wrote the report. And he was not alone.' },
        { sfx: 'A door creaks open slowly. Footsteps on a tiled floor stop close by.', len: 3 },
        { who: 'HADDAD', say: 'I told you. Never touch the cabinet.' },
        { who: 'HADDAD', say: 'Sit down, night shift. It is time you knew the truth.' },
        { who: 'MACHINE', say: 'Same time tomorrow.', whisper: true },
        { sfx: 'The low electrical hum of an old CRT screen fades down to a quiet, steady buzz.', len: 2 }
      ],
      teacher: { do: ['Press Next and let it play. Enjoy the reaction.', 'Ask each crew: "Did your message match? If not, which step went wrong?"'] } },

    { id: 'debrief', act: 5, type: 'debrief', title: 'Debrief', minutes: 3, bed: 'hum', battery: null,
      stage: { view: 'debrief', panel: { kind: 'debrief', cards: [
        { icon: '↕️', head: 'The SLIDE dial is b', text: 'Change b and the line slides up or down. It stays parallel.' },
        { icon: '↗️', head: 'The TILT dial is m', text: 'Change m and the line turns around (0, b). Bigger m: steeper. Minus m: downhill.' },
        { icon: '🕵️', head: 'Why the report was a lie', text: 'Turning only TILT never moves the crossing point. So someone turned SLIDE too.' }] } },
      steps: [{ label: 'Card 1: SLIDE', stage: { show: 1 } }, { label: 'Card 2: TILT', stage: { show: 2 } }, { label: 'Card 3: the lie', stage: { show: 3 } }],
      teacher: { do: ['Reveal one card at a time. For each, a student says it in their own words before you press Next.', 'Link: "Today you used m and b to prove something. That is what a graph is for."'],
        say: 'What would happen to the last line if Mr. Haddad had made it twice as steep FIRST, and then slid it up five?', solution: 'Steeper first: y = x − 2 (twice ½ is 1, b stays −2), then up 5: y = x + 3. The same line, because m and b change independently.' } },

    { id: 'exit', act: 5, type: 'assessment', title: 'Shift Report (exit ticket)', minutes: 4, bed: 'work', battery: null, timer: 240,
      stage: { view: 'debrief', panel: { kind: 'instruct', head: 'SHIFT REPORT · ON YOUR OWN', items: ['Three questions. Four minutes.', 'Write your reason in full sentences.', 'Sign your report. The night manager reads every one.'] } },
      teacher: { do: ['Hand out one Shift Report per student. Next starts the timer (4:00).', 'Silent and individual. Collect at the door.'], solution: 'See the Shift Report key.' },
      print: ['exit'] }
  ],

  /* ---------- assessment, differentiation and testing ---------- */
  exit: [
    { lv: 'Emerging', q: 'y = 3x − 1 becomes y = 3x + 4. Describe the change to the line.', a: 'It slides up 5. Same steepness, so it is parallel to the first line.' },
    { lv: 'Developed', q: 'y = 2x + 5 becomes y = −2x + 5. What stays the same? What changes?', a: 'Both cross the y-axis at (0, 5). The steepness is the same size, but the new line goes downhill.' },
    { lv: 'Deep', q: 'Rami says: "y = x + 2 became y = 4x + 2, so the line moved up." Is he right? Explain, and sketch both lines.', a: 'Not exactly. b stayed 2, so it did not slide; it turned around (0, 2) and got steeper. To the right of x = 0 it is higher, to the left it is lower.' }
  ],
  assessment: {
    individual: ['Whiteboards (scene "Learn the dials" and the report verdict): every student commits; scan and note who needs support.', 'Decision Card (Act 4): each student\'s own equation, sketch and reason for the last line. Collect it.', 'Shift Report (exit ticket): three questions, one per level.'],
    rubric: [['Limited', 'Matches some cards; cannot yet say what m or b changes.'], ['Emerging', 'Says correctly what changing b (or m) does in one case.'], ['Developed', 'Applies both changes in order and graphs y = x + 3 correctly.'], ['Deep', 'Explains why the report is impossible, or Rami\'s error, using the fact that m and b change independently.']]
  },
  differentiation: {
    scaffolds: ['Dial Cheat Strip (print: Scaffolds): b = where it crosses; m = steps up for 1 step right; with a worked mini-graph.', 'Give the Slide Tech role to a student who needs a single focus: they check only b all lesson.', 'Allow the Screen Reader to use the logbook photos as models when sketching.', 'Sentence frames on the Decision Card: "STEP 1 changes ___ from ___ to ___ because ___."'],
    alternatives: ['Table method: make a table for x = −2, 0, 2 for each new equation and plot the points.', 'Point method: plot (0, b) first, then use m as "up m, right 1".'],
    extensions: ['Bonus challenges on each investigation scene (shown on screen only when you choose).', 'Debrief question: does the order of the two steps matter? (No, here: m and b change independently.)', 'Design your own message: choose a line on a blank grid and write a dial instruction for another crew.']
  },
  // who gets which Envelope A cards: nobody holds the photo for their own dial card, so the crew has to talk
  deal: { slide: { cards: [1, 2], photos: ['U', 'T'] }, tilt: { cards: [3, 4], photos: ['Q', 'S'] }, screen: { cards: [5, 6], photos: ['P', 'R'] } },
  quality: [
    ['Will students care about the outcome?', 'Yes: a dying machine, a forged report, a ticking battery, and a payoff that names a character they know.'],
    ['Are students actively doing something meaningful?', 'Yes: every student holds unique cards, writes on a whiteboard twice, and fills in their own Decision Card.'],
    ['Does the mathematics genuinely matter?', 'Yes: m and b are the only way to rebuild the log, catch the lie, and draw the line; the grid only spells the message for the right line.'],
    ['Can the teacher run it without being overwhelmed?', 'Yes: one Next button; every scene waits; teacher notes and solutions sit beside the preview.'],
    ['Can students participate without devices?', 'Yes: paper, envelopes, whiteboards. Only the teacher\'s computer runs.'],
    ['Is the narrative easy to understand?', 'Yes: short sentences, captions on screen, three clear steps in the mission.'],
    ['Does every student demonstrate mathematical thinking?', 'Yes: two whiteboard rounds, the report verdict, the Decision Card and the Shift Report are individual.'],
    ['Can struggling students participate successfully?', 'Yes: the Slide Tech role needs only b; three hints per task; Dial Cheat Strips; table method allowed.'],
    ['Is there flexibility for different speeds?', 'Yes: the teacher sets every timer; bonus challenges for fast crews; skip the Calibration check or the exit ticket to save time.'],
    ['Is the ending satisfying?', 'Yes: the line they drew lights up a name, and Mr. Haddad walks in.'],
    ['Would students want another episode?', 'Yes: the cliffhanger ("It is time you knew the truth") leads straight into Episode 2.']
  ],
  checklist: [
    'Run the whole episode once in the director with the student display on a second screen.',
    'Check the classroom speakers: dialogue clear at the back of the room; music under the dialogue.',
    'Print and cut the materials; put each crew\'s envelopes together (Envelope A cards deal 4 per member).',
    'Time the core path with a colleague or class: target 22 to 25 minutes.',
    'Read the teacher-only solutions once before class.'
  ],

  /* ---------- media production manifest (beyond the audio, which tools/experience-audio.js makes) ---------- */
  media: [
    { kind: 'video', id: 'cold-open', use: 'Cold open, behind the title (optional; the stage draws the arcade if missing)', prompt: 'Slow cinematic dolly shot through an empty 1990s arcade at night in a desert town. Rows of dark game cabinets, fluorescent tubes flickering on one by one, dust in the light. At the back, a tall cabinet under a white sheet. Warm and mysterious, not scary. 16:9, 10 seconds, no people, no text.' },
    { kind: 'image', id: 'arcade', use: 'Hook and mission backdrop', prompt: 'Photorealistic wide shot of a closed 1990s arcade at night, Saudi desert town. Neon signs off, a few cabinets glowing faintly, tiled floor, a mop bucket. Calm, cinematic, cool blue and warm amber light. 16:9, no people, no text.' },
    { kind: 'image', id: 'cabinet', use: 'The Machine, close up', prompt: 'A tall custom arcade cabinet from 1998 with a round green CRT screen showing a single glowing laser line on a grid, two large chunky rotary dials labelled TILT and SLIDE below the screen, a brass plate reading NIGHT SHIFT. Dark room, green glow. Photorealistic. 16:9.' },
    { kind: 'image', id: 'haddad', use: 'Character portrait (title card, guide)', prompt: 'Portrait of a kind but tired arabic man in his late fifties, short grey beard, reading glasses on a cord, worn uniform shirt with a SANDY FLATS ARCADE badge, holding a ring of keys. Warm, secretive half-smile. Soft arcade light. Illustrated, semi-realistic, suitable for teenagers.' },
    { kind: 'image', id: 'crew', use: 'Character portrait: Sami and Noura', prompt: 'Two 15-year-old friends in matching arcade staff t-shirts: an energetic boy with messy hair grinning and pointing at something, and a calm sceptical girl in a hijab holding a clipboard with one eyebrow raised. Neon-lit arcade behind them. Illustrated, semi-realistic.' },
    { kind: 'image', id: 'report-prop', use: 'Envelope B prop (optional photo version)', prompt: 'A typed 1998 technician night report on yellowed paper with a coffee ring stain and a handwritten initial H, lying on a dark metal surface beside a small torch. Top-down photo.' }
  ]
});
