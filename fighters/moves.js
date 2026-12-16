/* Integer Fighters: which animation each fight event plays, and the arcade's callout words.
   Shared by the display director in rig.js and the Node tests (fairness.test.js). Display only: nothing here changes
   damage, which comes from logic.js. Move names are the roster's move names (fighters/roster.js). */
(function (root) {
  'use strict';
  /* simulate() event move -> what the attacker plays. foe: what the defender plays at the start (a guard or a taunt).
     Contact keys in the roster make the defender play REACT.hit, or REACT.knock when the key knocks down. */
  var EVENTS = {
    launcher: { move: 'launcher' },
    heavy: { move: 'heavy' },
    medium: { move: 'medium' },
    light: { move: 'light' },
    blocked: { move: 'blocked', foe: 'block' },
    chain: { move: 'chain', callout: '4 HIT CHAIN' },
    special: { move: 'special', splash: true },
    stumble: { move: 'stumble', foe: 'taunt' },
    bonus: { move: 'medium' },
    bonusMiss: null,
    dance: { move: 'special', dance: true }, // the dance finisher: the fighter's own special, slowed in full
    danceMiss: null // fewer than 3 arrows: nothing to show
  };
  var REACT = { hit: 'hit', knock: 'knockdown', win: 'victory' };

  var CALLOUT = {
    round: function (n) { return 'ROUND ' + n; },
    live: 'GO LIVE!',
    ko: 'FLATTENED!',
    cast: '📣 Flats Cast',
    dance: function (name) { return name + ' is dancing!'; },
    danceBanner: 'DANCE FINISHER'
  };

  /* The running chain callout after the nth contact ("2 HIT CHAIN" ... "4 HIT CHAIN"). */
  function chainText(n) { return n + ' HIT CHAIN'; }

  /* Every roster move name the director and stage can ask a fighter to play. */
  function used() {
    var out = [];
    function add(m) { if (m && out.indexOf(m) < 0) out.push(m); }
    Object.keys(EVENTS).forEach(function (k) { if (EVENTS[k]) { add(EVENTS[k].move); add(EVENTS[k].foe); } });
    Object.keys(REACT).forEach(function (k) { add(REACT[k]); });
    return out;
  }

  var MOVES = { EVENTS: EVENTS, REACT: REACT, CALLOUT: CALLOUT, chainText: chainText, used: used };
  if (typeof module !== 'undefined' && module.exports) module.exports = MOVES;
  else root.SFA_MOVES = MOVES;
})(this);
