/* The Night Shift at Sandy Flats · Episode 1: "The Cabinet in the Back". Opens Unit 3 Lesson 1 (Transformation Mystery).
   Plot first, no math taught: the episode only raises the question the lesson answers (what does each dial do to the line?).
   Each cue is a spoken line ({who, say}) or a sound ({sfx, len}); `scene` changes the picture, `line` sets the laser line
   on the cabinet screen (y = m x + b, drawn on the screen, or null for off). Audio, when made, is in episodes/audio/u3-01/. */
SFA_EPISODE({
  id: 'u3-01', n: 1, series: 'The Night Shift at Sandy Flats', title: 'The Cabinet in the Back',
  lesson: { href: 'lesson.html?l=21', label: 'Lesson 1: Transformation Mystery', ask: 'One dial slides the line. One dial tilts it. What is each dial really doing?' },
  cast: {
    HADDAD: { name: 'Mr. Haddad', role: 'the night manager', color: '#FFC94A', tts: { pitch: 0.8, rate: 0.92 } },
    SAMI: { name: 'Sami', role: 'presses every button', color: '#4ADFFF', tts: { pitch: 1.15, rate: 1.08 } },
    NOURA: { name: 'Noura', role: 'wants proof', color: '#FF7AC8', tts: { pitch: 1.3, rate: 1.0 } },
    MACHINE: { name: 'The Machine', role: '???', color: '#3BFF8A', tts: { pitch: 0.55, rate: 0.82 } }
  },
  cues: [
    { sfx: 'Desert wind outside a closed building at night. A heavy metal door creaks open.', len: 4, scene: 'dark' },
    { sfx: 'Old fluorescent tube lights flicker and buzz on, one by one, in a large empty room.', len: 3, scene: 'lights' },
    { who: 'HADDAD', say: 'Three rules for the night shift. Sweep the floor. Count the tokens. And do not touch the cabinet in the back.' },
    { who: 'SAMI', say: 'The one with the sheet over it?' },
    { who: 'HADDAD', say: 'That one. It has not worked since the arcade closed, back in 1998. Leave it alone.' },
    { sfx: 'A heavy door closes. Footsteps fade away down a corridor.', len: 3 },
    { who: 'SAMI', say: 'So. We are touching the cabinet.' },
    { who: 'NOURA', say: 'We are absolutely not touching the cabinet.' },
    { sfx: 'A dusty cloth sheet is pulled off a large object.', len: 2, scene: 'cabinet' },
    { who: 'NOURA', say: 'Sami!' },
    { who: 'SAMI', say: 'Relax. Look, the plug is not even in the wall. It is dead.' },
    { sfx: 'A deep electrical hum rises. An old CRT screen crackles to life.', len: 3, scene: 'screen', line: [1, 0] },
    { who: 'NOURA', say: 'Then why is it on?' },
    { sfx: 'A soft electronic chime, retro computer.', len: 2 },
    { who: 'MACHINE', say: 'Good evening, night shift. I have been waiting.' },
    { who: 'SAMI', say: 'Okay. Okay, okay, okay.' },
    { who: 'NOURA', say: 'It is a recording. It has to be a recording.' },
    { who: 'MACHINE', say: 'It is not a recording, Noura.' },
    { sfx: 'Silence, then a single slow heartbeat.', len: 2 },
    { who: 'NOURA', say: 'How does it know my name?' },
    { who: 'MACHINE', say: 'On my screen, a line. Below it, two dials. Turn them, and you will see what I see.' },
    { who: 'SAMI', say: 'Two dials. I am turning the left one.' },
    { who: 'NOURA', say: 'Sami, do not' },
    { sfx: 'A heavy rotary dial clicks twice. A laser hum rises in pitch.', len: 2, line: [1, 3] },
    { who: 'SAMI', say: 'The line moved. The whole thing just slid straight up.' },
    { who: 'NOURA', say: 'Try the other one. Slowly.' },
    { sfx: 'A second rotary dial clicks once. The laser hum bends to a higher note.', len: 2, line: [2.5, 3] },
    { who: 'NOURA', say: 'Now it is tilting. Getting steeper.' },
    { who: 'SAMI', say: 'What does that even mean?' },
    { who: 'MACHINE', say: 'Each dial is a rule. Learn my rules, and I will tell you what really happened here in 1998.' },
    { sfx: 'An old CRT screen fizzes and switches off. Desert wind returns.', len: 3, scene: 'dark', line: null },
    { who: 'SAMI', say: 'Did it just say, what really happened?' },
    { who: 'NOURA', say: 'One dial slides the line. One dial tilts it. If we work out the rules' },
    { who: 'MACHINE', say: 'Same time tomorrow, night shift.', whisper: true }
  ]
});
