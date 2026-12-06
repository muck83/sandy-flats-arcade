/* Practice to 100, g10-rat-graphs: Mixed review (step 10 and the L5 interleaving). The kinds are interleaved so that
   choosing what to look for is part of each question. 0-29: inverse variation, asymptotes, zoom tables; 30-59: also
   transformations, domain and range, intercepts; 60-89: also holes, which graph, and "does the graph cross its
   horizontal asymptote?" (true or false, checked with a table: y = c·x/(x² + q) does, a/(x − h) + k does not);
   90-100: mostly contexts and crossing, mixed with the rest. Tags: all of the lesson's. Whiteboard: the matching worked
   example for the kind of question (including "Who's right?" on y = x/(x² + 1)). */
(function () {
  window.G23Rat10.skill('g10-rat-graphs', function (L, R) {
    var r = R(), pool = L === 1 ? ['inverse', 'asym', 'behaviour'] : L === 2 ? ['inverse', 'asym', 'behaviour', 'transform', 'domain', 'intercepts'] : L === 3 ? ['asym', 'transform', 'domain', 'intercepts', 'holes', 'sketch', 'cross', 'behaviour'] : ['context', 'cross', 'context', 'holes', 'sketch', 'intercepts', 'asym', 'domain'];
    return pool[Math.floor(r * pool.length)];
  });
})();
