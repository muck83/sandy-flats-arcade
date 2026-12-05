/* Practice to 100, g10-rat-expr: Mixed review (id 'g10-rat-expr'). Interleaves the other skills so the student has to
   choose what to do (Rohrer, Dedrick & Stershic, 2015): 0-39 excluded values, factor or term and simplifying; 40-69 adds
   multiplying, dividing and the same denominator; 70-89 adds the LCD and unlike denominators; 90-100 everything,
   including complex fractions and finding the error. The whiteboard is the matching skill's example. */
(function () {
  var K = window.G23RatX;
  function pool(score) {
    if (score < 40) return ['excl', 'factor', 'simplify', 'simplify'];
    if (score < 70) return ['simplify', 'multiply', 'divide', 'same', 'excl', 'factor'];
    if (score < 90) return ['lcd', 'unlike', 'unlike', 'divide', 'simplify', 'same', 'multiply'];
    return ['unlike', 'complex', 'fix', 'divide', 'simplify', 'lcd', 'excl', 'multiply'];
  }
  function make(score, R, recent) {
    for (var g = 0; g < 20; g++) { var name = K.pick(pool(score), R), q = K.maker(name)(score, R, recent); if (q && recent.indexOf(q.key) < 0) return q; }
    return K.maker('simplify')(score, R, recent);
  }
  function board(q, R) { return K.board[q.skill || 'simplify'](q, R); }
  G23Practice.register({ id: 'g10-rat-expr', make: make, board: board, audit: function (q) { return K.audit(q); } });
})();
