/* Practice to 100, g5-frac-mult: Find the mistake (incorrect examples, Booth et al. 2013): 3 × 2/5 = 6/15, 2/15, crossing, a common denominator first, multiplying makes bigger, of read as plus. 0-39 is it right? (some examples are right); 40-79 the right answer; 80-100 what went wrong. Whiteboard: the wrong claim, the picture that disproves it, the reason. The levels, tags and whiteboard are in _kit.js (G23G5FM.M.mistake, G23G5FM.boardFor). */
(function () {
  var K = window.G23G5FM;
  G23Practice.register({ id: 'g5fm-mistake', make: K.M.mistake, board: K.boardFor, boardAudit: K.boardAudit, audit: K.audit });
})();
