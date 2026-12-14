/* The standalone Lane Clash: Unit 3 Functions. Not a lesson to teach: it is just the battle, with the Unit 3 Check's
   questions (clash-u3.js builds them from review-u3.js and check-u3.js) and a 4-digit PIN to join.
   Students: clash.html (or clash.html?pin=1234). Teacher: clash.html?teach. Class screen: the console's 📺 button.
   pin: students type the PIN from the console before they get in.   only: the games tray offers just this game.
   clashMins: the battle lengths on offer.   clashWarm: false: no integer warm-ups, straight into the Unit 3 questions. */
window.SFA_R3_LIB = 1;   // review-u3.js as a library: its generators only, no review page
SFA_LESSON({
  id: 'L99', n: 99, label: 'Lane Clash', title: 'Unit 3 Functions',
  pin: true, only: 'clash', clashMins: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], clashWarm: false,
  libs: ['review-u3.js?v=20261206a', 'check-u3.js?v=20261213a', 'clash-u3.js?v=20261214a'],
  css: ['clash-u3.css?v=20261214a'],
  big: 'A function gives every input exactly one output.',
  slides: [
    { k: 'title', min: 1, kicker: 'Unit 3 · Functions', title: 'Lane Clash', sub: 'Team against team. Answer Unit 3 questions for coins, then send characters down the lanes. The battle starts on every screen at once.', art: '⚔️' },
    { k: 'text', min: 1, title: 'How the Clash works', points: ['Right answers earn *coins*: 3 for a first try, 4 for a ★★ question.', 'Spend coins on *cards*: attackers march at the other team\'s vault, defenders guard yours.', 'Every *3 right answers* levels up your hero and unlocks stronger characters.', 'The questions are from the *Unit 3 Check*: functions, f(x), domain and range.'] }
  ]
});
