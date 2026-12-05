/* Practice to 100, g7-integers: Subtract a positive. 0-39: 3 − 7 or −2 − 5 with the counters shown (a's counters and
   the zero pairs needed: the student takes away); 40-69: symbols, small numbers, always crossing or below zero;
   70-89: sizes to 40; 90-100 (gold): temperature drops in words (the equation is hidden: choosing it is the work).
   Tags: bigger-minus-smaller (3 − 7 = 4), neg-minus-pos (−3 − 4 = 1 or −1), two-negs-positive (−3 − 4 = 7), slip,
   count-error. Whiteboard: add zero pairs, take away, then the arrows; at level 2 it is sometimes Mia's 3 − 7 = 4. */
(function () {
  var K = window.G23Int, ri = K.ri, f = K.f;
  var PLACES = ['Ulaanbaatar', 'Moscow', 'Tabuk', 'Oslo', 'Calgary', 'Harbin', 'Jabal Al-Lawz', 'Helsinki'];
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    return K.pick(function (R) {
      var hi = level === 1 ? 7 : level === 2 ? 12 : 40, a = ri(-hi, hi, R), b = ri(1, hi, R);
      if (a - b >= 0) return null;
      if (level === 1 && (Math.abs(a) + b > 14 || Math.abs(a - b) > 10)) return null;
      if (level === 4) {
        a = ri(-8, 9, R); b = ri(3, 15, R); if (a - b >= 0 || a === 0) return null;
        var place = PLACES[Math.floor(R() * PLACES.length)], text = 'At 6 pm in ' + place + ' it was ' + f(a) + ' °C. By midnight the temperature had fallen ' + b + ' degrees. What was the temperature at midnight?';
        return K.calcQ(a, '-', b, { level: 4, kind: 'story-temp', text: text, key: a + '-' + b + 't' });
      }
      return K.calcQ(a, '-', b, { level: level, model: level === 1, kind: 'sub-pos' });
    }, R, recent);
  }
  function board(q, R) {
    if (q.level === 2 && R() < 0.4) return { title: 'Find the mistake', steps: K.boardMistake('subpos') };
    var x = K.boardPair(q, function (R) { var a = ri(-4, 4, R), b = ri(Math.max(1, a + 1), 6, R); return { a: a, b: b }; }, R);
    return { title: 'Taking away a positive', steps: K.boardCalc(x.a, '-', x.b, K.modeFor(Math.min(q.level, 3))) };
  }
  function audit(q) {
    if (q.ans !== q.a - q.b || q.b <= 0) return 'answer';
    if (q.ans >= 0) return 'should cross or stay below zero';
    if (q.kind === 'story-temp' && (q.text.replace(/\d+ (am|pm)/g, '').match(/−?\d+/g) || []).length !== 2) return 'story numbers';
    return '';
  }
  G23Practice.register({ id: 'g7int-subpos', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
