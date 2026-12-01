/* The Night Shift at Sandy Flats · Episode 2: "The Prize Slot". Opens Unit 3 Lesson 2 (Function Machines).
   Plot first, no math taught: the Machine's prize slot gives one prize per button press. Two buttons sharing a prize is
   allowed; one button giving two different prizes breaks the Machine. The episode only raises the question the lesson
   answers. Cues as in Episode 1; `show` puts an input → output on the cabinet screen ({ in, out, c: colour }, or null to
   clear). Audio, when made, is in episodes/audio/u3-02/. */
SFA_EPISODE({
  id: 'u3-02', n: 2, series: 'The Night Shift at Sandy Flats', title: 'The Prize Slot',
  lesson: { href: 'pathway.html#u3-02', label: 'Lesson 2: Function Machines', ask: 'Two buttons gave the same prize, and that was fine. One button gave two different prizes, and the Machine broke. Why?' },
  cast: {
    HADDAD: { name: 'Mr. Haddad', role: 'the night manager', color: '#FFC94A', tts: { pitch: 0.8, rate: 0.92 } },
    SAMI: { name: 'Sami', role: 'presses every button', color: '#4ADFFF', tts: { pitch: 1.15, rate: 1.08 } },
    NOURA: { name: 'Noura', role: 'wants proof', color: '#FF7AC8', tts: { pitch: 1.3, rate: 1.0 } },
    MACHINE: { name: 'The Machine', role: '???', color: '#3BFF8A', tts: { pitch: 0.55, rate: 0.82 } }
  },
  cues: [
    { sfx: 'Desert wind outside a closed building at night. A heavy metal door creaks open.', len: 3, scene: 'dark' },
    { sfx: 'Old fluorescent tube lights flicker and buzz on, one by one, in a large empty room.', len: 3, scene: 'lights' },
    { who: 'HADDAD', say: 'Night two. Sweep the floor. Count the tokens. And the cabinet in the back?' },
    { who: 'SAMI', say: 'Do not touch the cabinet.' },
    { who: 'HADDAD', say: 'This morning, I found its sheet on the floor. I put it back. I will not ask a second time.' },
    { sfx: 'A heavy door closes. Footsteps fade away down a corridor.', len: 3 },
    { who: 'NOURA', say: 'He knows.' },
    { who: 'SAMI', say: 'He knows nothing. And it said, same time tomorrow. It is tomorrow.' },
    { who: 'NOURA', say: 'Fine. But tonight, we write down everything it does.' },
    { sfx: 'A dusty cloth sheet is pulled off a large object.', len: 2, scene: 'cabinet' },
    { sfx: 'A deep electrical hum rises. An old CRT screen crackles to life.', len: 3, scene: 'screen', line: null, show: null },
    { who: 'MACHINE', say: 'Good evening, night shift. Tonight, a game.' },
    { who: 'MACHINE', say: 'Under my screen is a prize slot. Press a button. Drop in a token. For each token, I give one prize.' },
    { who: 'SAMI', say: 'Free prizes? Button three!' },
    { sfx: 'A coin drops into an old arcade slot. A short mechanical whirr. A small plastic capsule rolls out into a metal tray.', len: 3, show: { in: '3', out: 'RED', c: '#FF5A5A' } },
    { who: 'SAMI', say: 'A red capsule. Again! Button three!' },
    { sfx: 'A coin drops into an old arcade slot. A short mechanical whirr. A small plastic capsule rolls out into a metal tray.', len: 3, show: { in: '3', out: 'RED', c: '#FF5A5A' } },
    { who: 'NOURA', say: 'Red again. Same button, same prize. I am writing it down.' },
    { who: 'NOURA', say: 'My turn. Button five.' },
    { sfx: 'A coin drops into an old arcade slot. A short mechanical whirr. A small plastic capsule rolls out into a metal tray.', len: 3, show: { in: '5', out: 'RED', c: '#FF5A5A' } },
    { who: 'NOURA', say: 'Red. Button five gives red too.' },
    { who: 'SAMI', say: 'Two different buttons, the same prize. Is that cheating?' },
    { who: 'MACHINE', say: 'That is allowed.' },
    { who: 'SAMI', say: 'Okay. Button seven.' },
    { sfx: 'A coin drops into an old arcade slot. A short mechanical whirr. A small plastic capsule rolls out into a metal tray.', len: 3, show: { in: '7', out: 'BLUE', c: '#4A9BFF' } },
    { who: 'SAMI', say: 'Blue! Seven again, for luck.' },
    { sfx: 'A coin drops into an arcade slot. The whirr grinds and stutters, then a capsule clatters out with a sparkly chime.', len: 3, show: { in: '7', out: 'GOLD', c: '#FFC94A' } },
    { who: 'NOURA', say: 'Gold? Sami, a minute ago, seven gave blue.' },
    { who: 'SAMI', say: 'So? Gold is better!' },
    { sfx: 'A burst of electronic static. A CRT screen glitches and lights flicker.', len: 2, show: { in: '7', out: '???', c: '#3BFF8A' } },
    { who: 'MACHINE', say: 'Error. Error. Seven cannot be blue, and gold.' },
    { who: 'MACHINE', say: 'In 1998, one button gave two answers. That was the night I stopped working.' },
    { sfx: 'An old CRT screen fizzes and switches off. Desert wind returns.', len: 3, scene: 'dark', show: null },
    { who: 'SAMI', say: 'Two buttons gave the same prize. It said that was fine.' },
    { who: 'NOURA', say: 'But one button, two different prizes, and it broke. Why does that matter so much?' },
    { who: 'MACHINE', say: 'Find out who pressed seven, night shift.', whisper: true }
  ]
});
