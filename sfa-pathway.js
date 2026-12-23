/* Sandy Flats pathway: the lesson list for the asynchronous pathway (Units 3 and 4, in Toddle order) and the record of a
   student's pathway steps. Used by pathway.html, demo.html and family.html.
   Step record: SFA.store 'g80' = { done: { 'd:u3-04': iso, 'w:u3-04': iso } } (d = watched the demo, w = finished the
   notes and investigation). It is saved to the results Sheet as the reserved game 'g80', so it follows the student to
   another computer and a parent can see it on family.html. Homework progress comes from the games themselves (g31-g45,
   g61-g75, and g78 for the extra Unit 3 lesson 5.5). */
(function () {
  'use strict';
  var UNITS = [
    { u: 3, name: 'Unit 3', full: 'Unit 3 · Functions & Graphing', L: [['Transformation Mystery', 'describe how a line changes when its equation changes'], ['Function Machines', 'decide if a rule is a function: each input gives exactly one output'], ['Graphs That Are Functions', 'use the vertical line test to explain if a graph is a function'], ['Function Notation', 'read f(x), evaluate it, and solve f(x) = a number'], ['Domain and Range', 'choose a sensible domain and range, and tell discrete from continuous'], ['Linear or Not?', 'test a table, graph or equation to decide if a function is linear'], ['Build a Linear Model', 'find the rate of change and initial value, then write y = mx + b'], ['Compare Two Functions', 'compare two functions given in different forms'], ['Tell the Story of a Graph', 'describe each piece of a graph: up, down or flat, fast or slow'], ['Shift It Up or Down', 'shift a graph up or down and write g(x) = f(x) + k'], ['Stretch It or Flip It', 'stretch, compress or flip a graph and write g(x) = a · f(x)'], ['Move the Starting Point', 'shift a graph left or right and write g(x) = f(x − h)'], ['Undo It: Inverse Functions', 'undo a function with a table and tell if two functions are inverses'], ['Error Detective', 'find, explain and fix a mistake in math work'], ['Is the Model Good Enough?', 'test a model with errors and say where it stops working']] },
    { u: 4, name: 'Unit 4', full: 'Unit 4 · Linear Systems', L: [['One Equation Isn\'t Enough', 'test if a pair (x, y) is a solution, and explain why one equation is not enough'], ['One, None or Infinitely Many', 'solve an equation and tell if it has one, no, or infinitely many solutions'], ['Brackets and Fractions', 'solve equations with brackets, fractions and decimals, one move at a time'], ['What Is a Solution to a System?', 'check if a point is a solution to a system by testing it in both equations'], ['Solve by Graphing', 'graph two lines, read where they cross, and check that point in both equations'], ['How Many Solutions?', 'tell if a system has one, no or infinitely many solutions by comparing slopes and intercepts'], ['Substitution, Part 1', 'solve a system by substitution when one equation is already solved for a variable'], ['Substitution, Part 2', 'solve for a variable first, substitute with brackets, and spot no solution or infinitely many'], ['Elimination, Part 1', 'add or subtract two equations to cancel a variable and solve a system'], ['Elimination, Part 2', 'multiply one or both equations to make a variable cancel, then solve'], ['Choose Your Method', 'look at a system and choose the fastest method to solve it'], ['Write the System', 'turn a word problem into a system, solve it and answer in a sentence'], ['Will the Lines Cross?', 'use two points on each line to decide if two lines cross, and find where'], ['Systems of Inequalities, Revisited', 'graph a system of inequalities and find a corner of the region exactly with algebra'], ['Make the Decision', 'find a break-even point and use it to choose the better option']] }
  ];
  // extra lessons that sit between two numbered ones (lesson 5.5). Kept out of L so index-based pages keep working.
  // The class slides take the place of the demo; watching them is recorded as the 'd' step.
  var EXTRA = { 3: [{ after: 5, n: 5.5, g: 'g78', title: 'Domain and Range from a Graph', ican: 'find the domain and range of a graph and write them in interval notation, with the right brackets' }] };
  function extra(u) { return EXTRA[u] || []; }
  function xfind(u, n) { return extra(u).filter(function (x) { return x.n === n; })[0]; }
  var KEY = 'g80', HW_LEVELS = 5;
  // lessons that have a projector deck in slides/ (slides.html?l=<id>): the class slides, practice and game, to review at home
  var SLIDES = { 'u3-01': 1, 'u3-02': 1, 'u3-03': 1, 'u3-04': 1, 'u3-05': 1, 'u3-06': 1, 'u3-07': 1, 'u3-08': 1, 'u3-09': 1, 'u3-10': 1, 'u3-05b': 1, };
  function slides(u, n) { var k = id(u, n); if (u === 4) return links(u, n).slides; return SLIDES[k] ? 'slides.html?l=' + k : null; }
  function id(u, n) { var f = Math.floor(n); return 'u' + u + '-' + (f < 10 ? '0' : '') + f + (n !== f ? 'b' : ''); }
  function gid(u, n) { var x = xfind(u, n); return x ? x.g : 'g' + (u === 3 ? 30 + n : 60 + n); }
  /* where a lesson's pages are. Unit 4 has its own folder, unit4/l1 to unit4/l15; its old addresses (demo.html?d=u4-01 and so
     on) send people there, unless they end in &old */
  var U4 = ['Shoreline', 'Catch-Up', 'Copy Shop', 'Zoom In', 'Light Trails', 'Lighthouse', 'Swap Shop', 'Package Deal', 'Cancel Out', 'Match Maker', 'Three Roads', 'Desert Count', 'Radar', 'High Ground', 'Break Even'];
  function links(u, n) {
    var k = id(u, n), d = 'unit4/l' + n + '/';
    return u === 4 ? { demo: d + 'video.html', pages: d + 'notes.html', done: d + 'notes-done.html', hw: d + 'game.html', slides: d + 'slides.html', game: U4[n - 1] }
      : { demo: 'demo.html?d=' + k, pages: 'print/' + k + '.html', done: 'print/' + k + '-done.html', hw: 'hw.html?g=' + k };
  }
  function store() { return (window.SFA && SFA.store) || { get: function (k, d) { return d; }, set: function () { } }; }
  function get(k, d) { try { var v = store().get(k, d); return v == null ? d : v; } catch (e) { return d; } }
  function rec() { var P = get(KEY, null) || {}; P.done = P.done || {}; return P; }
  function hwCount(P) { return P && P.done ? Object.keys(P.done).length : 0; }

  /* The status of one lesson. `data` (optional) is { steps: {done:{}}, games: { g31: raw } } from the results Sheet;
     without it, this browser's own record is used. */
  function status(u, n, data) {
    var k = id(u, n), g = gid(u, n), steps = data ? (data.steps || {}).done || {} : rec().done, hw;
    if (data) hw = hwCount((data.games || {})[g]);
    else hw = Math.max(hwCount(get('hw.' + g, null)), hwCount(get(g, null)));
    var watch = !!steps['d:' + k] || (!data && !!(get('demo.' + k, null) || {}).done);
    return { id: k, watch: watch, work: !!steps['w:' + k], hw: Math.min(hw, HW_LEVELS), play: hw >= HW_LEVELS };
  }

  /* Record a step and send it to the results Sheet when signed in. kind: 'd' (watched the demo) or 'w' (notes done). */
  function mark(kind, k, on) {
    var P = rec(), key = kind + ':' + k;
    if (on === false) delete P.done[key]; else P.done[key] = new Date().toISOString();
    try { store().set(KEY, P); } catch (e) { }
    try {
      if (window.SFA && SFA.sync && SFA.sync.on && SFA.sync.report) {
        var keys = Object.keys(P.done).sort(), levels = keys.slice(-40).map(function (x) { return { id: x.replace(/[^A-Za-z0-9]/g, ''), tier: x.charAt(0) === 'd' ? 'demo' : 'notes', done: true }; });
        SFA.sync.report(KEY, P, { levels: levels, levelsDone: keys.length, levelsTotal: 60, coreDone: keys.filter(function (x) { return x.charAt(0) === 'd'; }).length, coreTotal: 30, standard: false, specials: [], assisted: 0, tickets: 0 });
      }
    } catch (e) { }
  }
  window.SFA_PW = { UNITS: UNITS, KEY: KEY, HW_LEVELS: HW_LEVELS, id: id, gid: gid, status: status, mark: mark, slides: slides, links: links, extra: extra };
})();
