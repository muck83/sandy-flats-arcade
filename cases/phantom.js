/* Sandy Flats Case Files · Case 1: The Phantom High Score (Unit 2: rate of change, y = mx + b, predicting with a rule).
   The class has 5 visits for 8 leads. Four questions climb Limited → Emerging → Developed → Deep. Spoken cues {who, say},
   sound cues {sfx, len}. Evidence `fig` is drawn by case.js. Audio, when made, is in cases/audio/phantom/. */
SFA_CASE({
  id: 'phantom', n: 1, series: 'Sandy Flats Case Files', title: 'The Phantom High Score', unit: 'Unit 2', visits: 5, bestVisits: 4,
  cast: {
    HADDAD: { name: 'Mr. Haddad', color: '#FFC94A', tts: { pitch: 0.8, rate: 0.92 } },
    SAMI: { name: 'Sami', color: '#4ADFFF', tts: { pitch: 1.15, rate: 1.08 } },
    NOURA: { name: 'Noura', color: '#FF7AC8', tts: { pitch: 1.3, rate: 1.0 } },
    KARIM: { name: 'Mr. Karim, night guard', color: '#9DB4FF', tts: { pitch: 0.7, rate: 0.95 } },
    DALAL: { name: 'Mrs. Dalal, cleaner', color: '#FFA25E', tts: { pitch: 1.05, rate: 0.9 } },
    FARIS: { name: 'Faris, rival arcade owner', color: '#C79BFF', tts: { pitch: 0.9, rate: 1.1 } }
  },
  intro: [
    { sfx: 'Early morning. Birds outside. Keys rattle and a heavy arcade door unlocks.', len: 3 },
    { who: 'HADDAD', say: 'Night shift. Come here. Look at the Dune Racer screen.' },
    { who: 'SAMI', say: 'New high score. Fifty-nine thousand, two hundred. That is not mine.' },
    { who: 'NOURA', say: 'It is signed with three question marks.' },
    { who: 'HADDAD', say: 'Every morning this week, the high score has gone up. And every night, this arcade is locked. Only two people have keys. Me, and Mrs. Dalal, our cleaner. I was at home, asleep.' },
    { who: 'SAMI', say: 'A ghost. A gaming ghost. The Phantom!' },
    { who: 'NOURA', say: 'Ghosts do not leave evidence. This one has left plenty.' },
    { who: 'HADDAD', say: 'Friday is the arcade\'s anniversary party. I want to know who the Phantom is before then.' },
    { who: 'NOURA', say: 'There are eight places we could look. We only have time for five. Choose carefully, detectives.' }
  ],
  leads: [
    { id: 'log', icon: '📜', name: 'The score log', where: 'Dune Racer cabinet', x: 24, y: 30,
      cues: [{ who: 'SAMI', say: 'The machine prints the high score every morning. Here is this week.' }],
      fig: { kind: 'table', head: ['Morning', 'Mon', 'Tue', 'Wed', 'Thu'], rows: [['High score', '41,200', '47,200', '53,200', '59,200']] } },
    { id: 'power', icon: '⚡', name: 'The power meter', where: 'Fuse box', x: 14, y: 72,
      cues: [{ who: 'HADDAD', say: 'This meter records the power Dune Racer uses, minute by minute. Here is last night.' }],
      fig: { kind: 'power', from: 22, to: 30, on: [26, 26 + 40 / 60], label: 'Dune Racer power use, last night' } },
    { id: 'manual', icon: '📕', name: 'The game manual', where: 'Office shelf', x: 76, y: 16,
      cues: [{ who: 'NOURA', say: 'The Dune Racer manual. Page four. A perfect race earns one hundred and fifty points every minute. No faster.' }],
      fig: { kind: 'card', title: 'DUNE RACER · Scoring', lines: ['A perfect race earns <b>150 points every minute</b>.', 'It is not possible to score faster.'] } },
    { id: 'plaque', icon: '🏆', name: 'The Hall of Fame', where: 'Entrance wall', x: 50, y: 12,
      cues: [{ who: 'SAMI', say: 'The old Hall of Fame plaque. The all-time record, from 1998. Nobody has ever beaten it.' }],
      fig: { kind: 'plaque', lines: ['DUNE RACER CHAMPION', '1998', '64,800', 'D · A · L'] } },
    { id: 'tokens', icon: '🪙', name: 'The token box', where: 'Change machine', x: 40, y: 55,
      cues: [{ who: 'HADDAD', say: 'One token goes missing every night. And look. It is always an old token. We stopped using these in 2005.' }],
      fig: { kind: 'card', title: 'Token count', lines: ['Mon: 1 missing · old token', 'Tue: 1 missing · old token', 'Wed: 1 missing · old token', 'Thu: 1 missing · old token'] } },
    { id: 'guard', icon: '🔦', name: 'Mr. Karim, the night guard', where: 'Car park', x: 80, y: 78,
      cues: [{ who: 'KARIM', say: 'I walk past the arcade at one o\'clock and at four o\'clock, every night. Doors locked. Nobody gets in on my watch.' }],
      fig: { kind: 'card', title: 'Guard rounds', lines: ['Round 1: <b>1:00 am</b>', 'Round 2: <b>4:00 am</b>', 'Arcade doors locked both times.'] } },
    { id: 'dalal', icon: '🧹', name: 'Mrs. Dalal, the cleaner', where: 'Staff room', x: 65, y: 48,
      cues: [{ who: 'DALAL', say: 'I finish at midnight. I lock the staff door, and I go straight home. Video games? Oh no. Those are for children.' }],
      fig: { kind: 'card', title: 'Staff timesheet · Mrs. Dalal', lines: ['Shift: 7:00 pm to 12:00 midnight', 'Keys: front door, staff door'] } },
    { id: 'faris', icon: '😠', name: 'Faris, the rival arcade owner', where: 'Galaxy Zone, next door', x: 86, y: 42,
      cues: [{ who: 'FARIS', say: 'Your little racing game? I have twelve better ones at Galaxy Zone. I was there until three, counting my money. Ask anyone.' }],
      fig: { kind: 'card', title: 'Galaxy Zone', lines: ['Open until 3:00 am', 'No key to Sandy Flats Arcade'] } }
  ],
  questions: [
    { lv: 'Limited', pts: 1, q: 'How much does the high score go up each night?', a: '6,000 points each night (47,200 − 41,200 = 6,000, and the same every night).' },
    { lv: 'Emerging', pts: 2, q: 'A perfect race earns 150 points a minute. How many minutes does the Phantom play each night?', a: '6,000 ÷ 150 = 40 minutes. The power meter agrees: 2:00 to 2:40 am.' },
    { lv: 'Developed', pts: 3, q: 'Write a rule for the high score S after n nights (Monday morning is n = 1). On which morning does the Phantom beat the 1998 record of 64,800?', a: 'S = 6,000n + 35,200. Thursday (n = 4): 59,200. Friday (n = 5): 65,200, higher than 64,800. The record falls on Friday, the anniversary.' },
    { lv: 'Deep', pts: 4, q: 'Who is the Phantom? Give two pieces of evidence. Whose story does not fit, and how do you know?', a: 'Mrs. Dalal. Only she and Mr. Haddad have keys; the game runs 2:00 to 2:40 am, between the guard\'s rounds; the 1998 champion signed DAL; the missing tokens are old ones from her era. Her story does not fit: she says she leaves at midnight and does not play games.' }
  ],
  reveal: [
    { who: 'NOURA', say: 'The score goes up six thousand every night. At one hundred and fifty points a minute, that is forty minutes of perfect racing.' },
    { who: 'SAMI', say: 'And the power meter shows exactly forty minutes. Two o\'clock to two-forty. Right between the guard\'s rounds.' },
    { who: 'NOURA', say: 'Only two people have keys. And the 1998 champion signed the plaque D, A, L.' },
    { who: 'HADDAD', say: 'Dalal?' },
    { sfx: 'Slow footsteps on a tiled floor. A mop bucket is set down.', len: 2 },
    { who: 'DALAL', say: 'I was the champion once. In 1998. Every night after my shift, I stay and race for forty minutes. One more night, and I beat my own record. On the arcade\'s birthday.' },
    { who: 'HADDAD', say: 'You told us you went home at midnight.' },
    { who: 'DALAL', say: 'I did not want anyone to laugh.' },
    { who: 'SAMI', say: 'Laugh? You are a legend!' },
    { who: 'HADDAD', say: 'Then on Friday, at the party, you race on the big screen. In front of everyone.' },
    { who: 'NOURA', say: 'Case closed. Friday morning, the score passes sixty-four thousand, eight hundred. Did you predict it?' }
  ],
  rating: [[11, 'Master detective'], [8, 'Sharp-eyed investigator'], [5, 'Junior detective'], [0, 'Rookie']]
});
