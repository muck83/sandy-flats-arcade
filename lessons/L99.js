/* The standalone Lane Clash: Unit 3 Functions. Not a lesson to teach: it is just the battle, with the Unit 3 Check's
   questions (clash-u3.js builds them from review-u3.js and check-u3.js) and a 4-digit PIN to join.
   Students: the arcade home page's Join the Lane Clash button (clash.html). Teacher: clash.html?teach. The screen to
   project: clash.html?screen, or the console's 📺 button. It shows how to join and who is in.
   join: the console shows the join link (pin: true would also ask students for a 4-digit PIN; it is off).
   only: the games tray offers just this game.
   clashMins: the battle lengths on offer.   clashWarm: false: no integer warm-ups, straight into the Unit 3 questions.
   relay: ⚡ fast sync through Firebase beside the Sheet (sfa-relay.js), and with it clashDeploy: 30, a 3 s wait in the
   gate instead of 6 s. freshOnLive: Go live starts a new run when the last is over 3 hours old, so students from an
   earlier day aren't counted as here or put on a team. clash-u3.css also makes the questions bigger on students' screens. */
window.SFA_R3_LIB = 1;   // review-u3.js as a library: its generators only, no review page
SFA_LESSON({
  id: 'L99', n: 99, label: 'Lane Clash', title: 'Unit 3 Functions',
  join: true, only: 'clash', clashMins: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], clashWarm: false, relay: true, clashDeploy: 30, freshOnLive: true,
  libs: ['review-u3.js?v=20261206a', 'check-u3.js?v=20261213a', 'clash-u3.js?v=20261216b', 'sfa-relay.js?v=20261214a'],
  css: ['clash-u3.css?v=20261214d'],
  big: 'A function gives every input exactly one output.',
  slides: [
    { k: 'title', min: 1, kicker: 'Unit 3 · Functions · team battle', title: 'Lane Clash', art: '⚔️',
      steps: ['Open the *Sandy Flats Arcade*: muck83.github.io/sandy-flats-arcade', 'Tap ⚔️ *Join the Lane Clash*', 'Not signed in? Type your *student code*', 'Find your avatar below, then wait: the battle starts on every screen at once'],
      mine: 'You\'re in! Wait here: the battle starts on every screen at once. Answer Unit 3 questions for coins, then send characters down the lanes.' },
    { k: 'text', min: 1, title: 'How the Clash works', points: ['Right answers earn *coins*: 3 for a first try, 4 for a ★★ question.', 'Spend coins on *cards*: attackers march at the other team\'s vault, defenders guard yours. *Nothing else guards your gate*, so plant some early.', '🧬 Defenders that survive *evolve every 30 seconds*: bigger, stronger and fully healed, up to 3 times. Each stage adds gear: a helmet or scarf, then a shield or wings, then a crown.', '🎁 *Power-ups* parachute onto the bridges. The first attacker to reach one wins it for the whole team.', 'Every *3 right answers* levels up your hero and unlocks stronger characters.', 'The questions are from the *Unit 3 Check*: functions, f(x), domain and range.'] }
  ]
});
