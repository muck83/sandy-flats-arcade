/* Sandy Flats Case Files · Case 0: The Missing Camel. A training case with no math: it introduces the team (Mr. Haddad,
   Sami, Noura) and the witnesses who come back in later cases (Mr. Karim, Mrs. Dalal, Faris), and it teaches how a case
   works: vote on a lead, spend a visit, read the evidence in the case notes, answer four questions that get harder, then
   open the locked reveal. The four questions are about evidence and reasoning only. Nothing here gives away Case 1.
   Audio, when made, is in cases/audio/camel/. */
SFA_CASE({
  id: 'camel', n: 0, series: 'Sandy Flats Case Files', title: 'The Missing Camel', unit: 'Training case', visits: 5, bestVisits: 4,
  screen: { lab: 'PRIZE COUNTER · TOP SHELF', num: 'EMPTY', sig: '🐪 ?' },
  vote: 'Every pair writes their four answers first. Then vote: who took Captain Humps, and where is he now?',
  next: { href: 'case.html?c=phantom', label: 'Case 1: The Phantom High Score' },
  howto: [
    ['🎧', 'Listen', 'Press <b>Play the case</b>. Meet the team and hear what went wrong.'],
    ['🗺️', 'Choose', 'The map has <b>8 leads</b>, but you only have <b>5 visits</b>. Vote as a class before you click.'],
    ['🗂️', 'Collect', 'Each visit adds one piece of evidence to the <b>Case notes</b>. Open them again any time, for free.'],
    ['✏️', 'Answer', 'With your partner, answer <b>4 questions</b> on the case sheet. Each one is harder, and worth more points.'],
    ['🔓', 'Reveal', 'When every pair has written, open the <b>reveal</b>. Score your sheet: +1 for every visit you did not use.']
  ],
  cast: {
    HADDAD: { name: 'Mr. Haddad', color: '#FFC94A', tts: { pitch: 0.8, rate: 0.92 } },
    SAMI: { name: 'Sami', color: '#4ADFFF', tts: { pitch: 1.15, rate: 1.08 } },
    NOURA: { name: 'Noura', color: '#FF7AC8', tts: { pitch: 1.3, rate: 1.0 } },
    KARIM: { name: 'Mr. Karim, night guard', color: '#9DB4FF', tts: { pitch: 0.7, rate: 0.95 } },
    DALAL: { name: 'Mrs. Dalal, cleaner', color: '#FFA25E', tts: { pitch: 1.05, rate: 0.9 } },
    FARIS: { name: 'Faris, rival arcade owner', color: '#C79BFF', tts: { pitch: 0.9, rate: 1.1 } }
  },
  intro: [
    { sfx: 'A cheerful, busy arcade in the evening: game music, beeps, a crowd of kids laughing.', len: 3 },
    { who: 'HADDAD', say: 'Welcome to Sandy Flats Arcade. I am Mr. Haddad, the manager. These two are my night shift.' },
    { who: 'SAMI', say: 'I am Sami. I press every button.' },
    { who: 'NOURA', say: 'I am Noura. I do not believe anything without proof.' },
    { who: 'HADDAD', say: 'And tonight, we need both of you. Look at the prize counter. The top shelf.' },
    { who: 'SAMI', say: 'It is empty. Wait. Where is Captain Humps?' },
    { who: 'HADDAD', say: 'Our giant toy camel. The biggest prize we have. He was there when I locked up last night. This morning, he was gone.' },
    { who: 'SAMI', say: 'Somebody camel-napped Captain Humps!' },
    { who: 'NOURA', say: 'Or something. We do not know yet. That is why we look for evidence.' },
    { who: 'NOURA', say: 'Here is how it works. There are eight places we could look. We only have time for five visits. So the class votes before every visit.' },
    { who: 'SAMI', say: 'Everything we find goes in the case notes. Then we answer four questions. Each one is harder than the last.' },
    { who: 'HADDAD', say: 'And the answer stays locked until every detective has written theirs. Visits you do not use are bonus points. Choose carefully.' }
  ],
  leads: [
    { id: 'shelf', icon: '🧸', name: 'The empty shelf', where: 'Prize counter', x: 22, y: 26,
      cues: [{ who: 'NOURA', say: 'Look. Sand on the shelf. A few short orange hairs. And the camel\'s prize tag, chewed right through.' }],
      fig: { kind: 'card', title: 'The top shelf', lines: ['Sand, and <b>short orange hairs</b>.', 'The prize tag string is <b>chewed through</b>.', 'No fingerprints. The glass door is still closed, but it does not lock.'] } },
    { id: 'camera', icon: '📹', name: 'The door camera', where: 'Front entrance', x: 50, y: 12,
      cues: [{ who: 'HADDAD', say: 'This camera films the front door all night. Nobody came in. Nobody went out. Not one person, from closing time to morning.' }],
      fig: { kind: 'table', head: ['Time', '10 pm', '12 am', '2 am', '4 am', '6 am'], rows: [['Front door', 'locked', 'locked', 'locked', 'locked', 'locked'], ['People seen', 'none', 'none', 'none', 'none', 'none']] } },
    { id: 'floor', icon: '👣', name: 'The floor', where: 'Behind the prize counter', x: 40, y: 56,
      cues: [{ who: 'SAMI', say: 'Drag marks! Something big was pulled across the floor, toward the back. And next to them, tiny round footprints. Four toes each.' }],
      fig: { kind: 'card', title: 'Marks on the floor', lines: ['Long <b>drag marks</b> from the counter toward the back rooms.', 'Next to them: small round footprints, <b>four toes</b> each, about the size of a coin.', 'No shoe prints.'] } },
    { id: 'karim', icon: '🔦', name: 'Mr. Karim, the night guard', where: 'Car park', x: 82, y: 78,
      cues: [{ who: 'KARIM', say: 'Good evening, detectives. I am Mr. Karim. I guard the car park every night. At one o\'clock, I heard tiny squeaking behind the arcade, near the storeroom. I thought it was the old water pipes.' }],
      fig: { kind: 'card', title: 'Guard\'s notebook', lines: ['1:00 am: all doors locked.', '1:00 am: <b>tiny squeaking</b> near the storeroom, at the back.', '"Probably the old pipes."'] } },
    { id: 'dalal', icon: '🧹', name: 'Mrs. Dalal, the cleaner', where: 'Staff room', x: 66, y: 46,
      cues: [{ who: 'DALAL', say: 'Hello, dears. I am Mrs. Dalal, the cleaner. Something strange. All week, my lunch goes missing from the staff room. Only the tuna. The bread, they leave behind.' }],
      fig: { kind: 'card', title: 'Mrs. Dalal\'s lunch box', lines: ['Missing every night this week: <b>the tuna</b>.', 'Not missing: the bread.', 'The lid was pushed open, not unclipped.'] } },
    { id: 'faris', icon: '😠', name: 'Faris, the rival arcade owner', where: 'Galaxy Zone, next door', x: 86, y: 40,
      cues: [{ who: 'FARIS', say: 'I am Faris. I own Galaxy Zone, the best arcade in town. Steal your camel? Please. I have a bigger camel. A golden one. And I was here all night, counting my money.' }],
      fig: { kind: 'card', title: 'Galaxy Zone', lines: ['Open until 3:00 am, staff saw Faris there all night.', 'No key to Sandy Flats Arcade.', 'Has a golden camel. It is bigger. He says so a lot.'] } },
    { id: 'claw', icon: '🕹️', name: 'The claw machine', where: 'Middle of the arcade', x: 30, y: 78,
      cues: [{ who: 'SAMI', say: 'Maybe Captain Humps is hiding in the claw machine with the little camels? No. Twenty little camels. Twenty on the list. And no big one.' }],
      fig: { kind: 'card', title: 'Claw machine count', lines: ['Small toy camels inside: <b>20</b>.', 'Small toy camels on the list: <b>20</b>.', 'Nothing missing. Nothing extra.'] } },
    { id: 'store', icon: '📦', name: 'The storeroom door', where: 'Back of the arcade', x: 77, y: 14,
      cues: [{ who: 'NOURA', say: 'The storeroom door is open a little. There is a gap at the bottom. And caught on the edge, a piece of fluffy yellow camel fur.' }],
      fig: { kind: 'card', title: 'The storeroom door', lines: ['Door open about a hand\'s width.', 'Stuck on the edge: <b>yellow fluff</b>, the same as Captain Humps.', 'It is dark inside. Something rustles.'] } }
  ],
  questions: [
    { lv: 'Limited', pts: 1, q: 'Did Captain Humps leave the arcade last night? Give one piece of evidence.', a: 'No. The door camera shows the front door locked all night, and nobody came in or went out.' },
    { lv: 'Emerging', pts: 2, q: 'Where do you think Captain Humps is now? Give one clue that points there.', a: 'In the storeroom at the back. The drag marks go toward the back rooms, and his yellow fluff is caught on the storeroom door.' },
    { lv: 'Developed', pts: 3, q: 'Who, or what, took him? Give two pieces of evidence.', a: 'An animal, most likely a cat: short orange hairs, a chewed tag, small round four-toed footprints and no shoe prints, and only the tuna stolen from Mrs. Dalal\'s lunch.' },
    { lv: 'Deep', pts: 4, q: 'Why did the thief take a giant soft camel? Explain the squeaking. Then name one person who could not have done it, and say how you know.', a: 'A mother cat dragged him into the storeroom to make a soft bed. The squeaking Mr. Karim heard was her kittens, not the pipes. Faris could not have done it: he has no key, staff saw him at Galaxy Zone, and the camera shows nobody came in.' }
  ],
  reveal: [
    { who: 'NOURA', say: 'Nobody came in, and nobody went out. So the thief was already inside.' },
    { who: 'SAMI', say: 'Tiny footprints, orange hair, a chewed tag. And somebody keeps stealing Mrs. Dalal\'s tuna.' },
    { who: 'NOURA', say: 'And the drag marks lead to the storeroom.' },
    { sfx: 'A creaky storeroom door slowly opens. Inside, a soft purring and the tiny mewing of kittens.', len: 3 },
    { who: 'HADDAD', say: 'Well, well. Captain Humps.' },
    { who: 'SAMI', say: 'A cat! An orange cat, and one, two, three, four kittens. All asleep on the camel!' },
    { who: 'DALAL', say: 'So that is where my tuna went. Poor mother. She needed a soft bed for her babies.' },
    { who: 'HADDAD', say: 'Then Captain Humps has a new job. He stays in the storeroom until the kittens are big.' },
    { who: 'NOURA', say: 'Case closed. We did not guess. We followed the evidence.' },
    { who: 'SAMI', say: 'Next case, there will be numbers. Real ones. Get ready, detectives.' }
  ],
  rating: [[11, 'Master detective'], [8, 'Sharp-eyed investigator'], [5, 'Junior detective'], [0, 'Rookie']]
});
