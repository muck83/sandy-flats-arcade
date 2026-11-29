/* Review 7: Graph It. A graphing workout: ten hands-on graphs on the plane (sfa-ineq.js `plane` kind), five lines and
   five inequalities, getting harder as it goes (whole-number slope, fraction slope, standard form, flat and vertical lines,
   then inequalities: solid or dashed, which side to shade, and the sign that turns when y has a negative in front).
   Every graph has a Go deeper extra with a worked solution, so a fast student can do about twenty-two graphs. */
SFA_LESSON({
  id: 'L38', n: 21.43, label: 'Review 7', title: 'Graph It: Lines and Inequalities',
  game: { title: 'Unit 2 Review', file: 'review-u2.html' },
  big: 'To graph a line, start at (0, b) and step the slope: up or down the top number, right the bottom number. Not in y = mx + b form? Get y alone first, or find where it crosses each axis. For an inequality, draw the boundary line (dashed for < and >, solid for ≤ and ≥), then test a point and shade the side that makes it true.',
  slides: [
    { k: 'title', min: 1, kicker: 'Unit 2 Review · Graphing workout', title: 'Graph It', sub: 'Ten graphs: five lines, five inequalities. Each one gets a little harder. Plot it, check it, and move on.', art: '📈' },
    { k: 'signin', min: 1, title: 'Today you will', points: ['Graph lines from y = mx + b, starting at b and stepping the slope', 'Graph lines in standard form, and flat and vertical lines', 'Graph inequalities: solid or dashed, then shade the right side', 'Turn the sign when you divide by a negative'] },
    { k: 'poll', min: 1, id: 'warm', warm: true, q: 'Which line is easiest for you to graph right now?', opts: ['y = 2x + 1', 'y = −⅔x + 3', '2x + y = 4', 'y > x − 2'] },
    { k: 'text', min: 1, title: 'The two moves you need', points: ['*Start* at (0, b): the number on its own tells you where the line crosses the y-axis.', '*Step* the slope as rise over run: 2 means up 2, right 1. −⅔ means down 2, right 3.', 'Not "y = …"? *Get y alone first*, or put x = 0 and y = 0 to find where it crosses each axis.', 'Inequality? Draw the line *dashed* for < or >, *solid* for ≤ or ≥. Then *test (0, 0)* and shade the true side.'] },

    // ---------------- LINES ----------------
    { k: 'plane', min: 3, id: 'g1', kick: 'Graph 1 · whole-number slope', q: 'Graph *y = 2x + 1*: tap two points on it.', range: [-6, 6], m: 2, b: 1, op: '=', parts: ['line'],
      learn: ['Start at *(0, 1)*.', 'Slope 2 = 2/1: up 2, right 1.'],
      help: 'First point (0, 1). From there go up 2 and right 1 to (1, 3).',
      why: '(0, 1), then up 2 and right 1 to (1, 3). Any two points with y = 2x + 1 make the same line.',
      more: [
        { k: 'plane', q: 'Graph *y = x − 4*.', range: [-6, 6], m: 1, b: -4, op: '=', parts: ['line'], hint: 'Start at (0, −4). Slope 1: up 1, right 1.',
          why: '(0, −4), then up 1 and right 1 to (1, −3).', steps: ['b = −4: start at (0, −4).', 'm = 1 = 1/1: up 1, right 1.', 'Second point (1, −3); keep going to (4, 0).'] }
      ] },
    { k: 'plane', min: 3, id: 'g2', kick: 'Graph 2 · negative slope', q: 'Graph *y = −3x + 4*.', range: [-6, 6], m: -3, b: 4, op: '=', parts: ['line'],
      learn: ['Negative slope: the line goes *down* from left to right.', '−3 = −3/1: down 3, right 1.'],
      help: 'Start at (0, 4). Go down 3 and right 1 to (1, 1).',
      why: '(0, 4), then down 3 and right 1 to (1, 1), and again to (2, −2).',
      more: [
        { k: 'plane', q: 'Graph *y = −x + 2*.', range: [-6, 6], m: -1, b: 2, op: '=', parts: ['line'], hint: '−x means slope −1: down 1, right 1.',
          why: '(0, 2), then down 1 and right 1 to (1, 1).', steps: ['b = 2: start at (0, 2).', 'm = −1: down 1, right 1.', 'Points (0, 2), (1, 1), (2, 0).'] }
      ] },
    { k: 'plane', min: 3, id: 'g3', kick: 'Graph 3 · fraction slope', q: 'Graph *y = ½x − 2*.', range: [-6, 6], m: 0.5, b: -2, op: '=', parts: ['line'],
      learn: ['Slope ½: up 1 (top), right 2 (bottom).', 'Start at *(0, −2)*.'],
      help: 'Start at (0, −2). Go up 1 and right 2 to (2, −1).',
      why: '(0, −2), then up 1 and right 2 to (2, −1), then (4, 0).',
      more: [
        { k: 'plane', q: 'Graph *y = ¾x + 1*.', range: [-6, 6], m: 0.75, b: 1, op: '=', parts: ['line'], hint: 'Up 3, right 4 from (0, 1).',
          why: '(0, 1), then up 3 and right 4 to (4, 4).', steps: ['b = 1: start at (0, 1).', '¾: up 3, right 4.', 'Second point (4, 4). Or go back: down 3, left 4 to (−4, −2).'] }
      ] },
    { k: 'plane', min: 3, id: 'g4', kick: 'Graph 4 · negative fraction', q: 'Graph *y = −⅔x + 3*.', range: [-6, 6], m: -2 / 3, b: 3, op: '=', parts: ['line'],
      learn: ['−⅔: down 2, right 3.', 'Start at *(0, 3)*.'],
      help: 'Start at (0, 3). Go down 2 and right 3 to (3, 1).',
      why: '(0, 3), then down 2 and right 3 to (3, 1), then (6, −1).',
      more: [
        { k: 'plane', q: 'Graph *y = −⅖x*.', range: [-6, 6], m: -0.4, b: 0, op: '=', parts: ['line'], hint: 'No b means b = 0: start at the origin. Down 2, right 5.',
          why: '(0, 0), then down 2 and right 5 to (5, −2).', steps: ['b = 0: start at (0, 0).', '−⅖: down 2, right 5.', 'Second point (5, −2). Or up 2, left 5 to (−5, 2).'] }
      ] },
    { k: 'plane', min: 4, id: 'g5', kick: 'Graph 5 · standard form', q: 'Graph *2x + y = 4*. (Get y alone, or find where it crosses each axis.)', range: [-6, 6], m: -2, b: 4, op: '=', parts: ['line'],
      learn: ['Get y alone: subtract 2x from both sides → *y = −2x + 4*.', 'Or: x = 0 gives y = 4; y = 0 gives x = 2.'],
      help: 'It crosses the axes at (0, 4) and (2, 0). Join them.',
      why: 'y = −2x + 4. It crosses at (0, 4) and (2, 0).',
      more: [
        { k: 'plane', q: 'Graph *x + 3y = 6*.', range: [-6, 6], m: -1 / 3, b: 2, op: '=', parts: ['line'], hint: 'x = 0 gives 3y = 6, y = 2. y = 0 gives x = 6.',
          why: 'It crosses at (0, 2) and (6, 0): y = −⅓x + 2.', steps: ['x = 0: 3y = 6, so (0, 2).', 'y = 0: x = 6, so (6, 0).', 'Join them. In slope-intercept form: y = −⅓x + 2.'] },
        { k: 'plane', q: 'Graph *3x − 4y = 12*.', range: [-6, 6], m: 0.75, b: -3, op: '=', parts: ['line'], hint: 'x = 0 gives y = −3; y = 0 gives x = 4.',
          why: 'It crosses at (0, −3) and (4, 0): y = ¾x − 3.', steps: ['x = 0: −4y = 12, so (0, −3).', 'y = 0: 3x = 12, so (4, 0).', 'Join them: y = ¾x − 3.'] },
        { k: 'plane', q: 'Graph *y = 3* (flat line).', range: [-6, 6], m: 0, b: 3, op: '=', parts: ['line'], hint: 'Every point on it has y = 3.',
          why: 'A flat line through (0, 3): slope 0.', steps: ['y = 3 is y = 0x + 3.', 'Slope 0: flat.', 'Points (−2, 3), (0, 3), (4, 3).'] },
        { k: 'plane', q: 'Graph *x = −2* (vertical line).', range: [-6, 6], vx: -2, op: '=', parts: ['line'], hint: 'Every point on it has x = −2.',
          why: 'A vertical line through (−2, 0). Its slope is undefined (run is 0).', steps: ['x = −2: every point has x = −2.', 'Points (−2, 0), (−2, 3), (−2, −4).', 'Vertical: no y-intercept, slope undefined.'] }
      ] },
    { k: 'conf', min: 1, id: 'confl', q: 'Lines done. How do you feel about graphing a line?' },

    // ---------------- INEQUALITIES ----------------
    { k: 'text', min: 1, title: 'From lines to inequalities', points: ['The *boundary* is the line you already know how to draw.', '*< or >*: dashed (points on the line don\'t count). *≤ or ≥*: solid (they do).', 'With y alone: *>* or *≥* shade *above*; *<* or *≤* shade *below*. Not sure? Test (0, 0).', 'Divide or multiply by a negative? *Turn the sign around*.'] },
    { k: 'plane', min: 4, id: 'g6', kick: 'Graph 6 · inequality', q: 'Graph *y > x − 2*: the line, solid or dashed, then shade.', range: [-6, 6], m: 1, b: -2, op: '>',
      learn: ['Boundary y = x − 2: start (0, −2), up 1 right 1.', '> is *dashed*. y > … shade *above*.'],
      help: 'Plot (0, −2) and (2, 0). Dashed. Test (0, 0): 0 > −2 is true, so shade the side with (0, 0).',
      why: 'Dashed line through (0, −2) and (2, 0), shaded above: (0, 0) works because 0 > −2.',
      more: [
        { k: 'plane', q: 'Graph *y ≥ 2x + 1*.', range: [-6, 6], m: 2, b: 1, op: '>=', hint: 'Solid line (≥). Shade above.',
          why: 'Solid line through (0, 1) and (1, 3), shaded above. (0, 0): 0 ≥ 1 is false, so (0, 0) is not shaded.', steps: ['Boundary y = 2x + 1: (0, 1), up 2 right 1.', '≥: solid.', 'Test (0, 0): 0 ≥ 1 false → shade the other side (above).'] }
      ] },
    { k: 'plane', min: 4, id: 'g7', kick: 'Graph 7 · shade below', q: 'Graph *y ≤ −2x + 3*.', range: [-6, 6], m: -2, b: 3, op: '<=',
      learn: ['Boundary y = −2x + 3: start (0, 3), down 2 right 1.', '≤ is *solid*. y ≤ … shade *below*.'],
      help: 'Solid line through (0, 3) and (1, 1). Test (0, 0): 0 ≤ 3 is true, so shade the side with (0, 0).',
      why: 'Solid line through (0, 3) and (1, 1), shaded below, where (0, 0) is.',
      more: [
        { k: 'plane', q: 'Graph *y < −x*.', range: [-6, 6], m: -1, b: 0, op: '<', hint: 'The line goes through (0, 0), so test a different point, like (1, 1).',
          why: 'Dashed line through (0, 0) and (1, −1), shaded below. (1, 1): 1 < −1 is false, so shade away from it.', steps: ['Boundary y = −x through (0, 0).', '<: dashed.', '(0, 0) is ON the line, so test (1, 1): 1 < −1 false → shade the other side (below).'] }
      ] },
    { k: 'plane', min: 4, id: 'g8', kick: 'Graph 8 · fraction slope', q: 'Graph *y < ⅓x + 1*.', range: [-6, 6], m: 1 / 3, b: 1, op: '<',
      learn: ['Boundary: start (0, 1), up 1 right 3.', '< is *dashed*. Shade *below*.'],
      help: 'Dashed line through (0, 1) and (3, 2). Test (0, 0): 0 < 1 is true, so shade the side with (0, 0).',
      why: 'Dashed line through (0, 1) and (3, 2), shaded below.',
      more: [
        { k: 'plane', q: 'Graph *y ≥ −¾x − 2*.', range: [-6, 6], m: -0.75, b: -2, op: '>=', hint: 'Start (0, −2), down 3 right 4. Solid, shade above.',
          why: 'Solid line through (0, −2) and (4, −5), shaded above, where (0, 0) is (0 ≥ −2).', steps: ['Boundary: (0, −2), down 3 right 4 to (4, −5).', '≥: solid.', 'Test (0, 0): 0 ≥ −2 true → shade the side with (0, 0).'] }
      ] },
    { k: 'plane', min: 4, id: 'g9', kick: 'Graph 9 · standard form', q: 'Graph *2x + 3y ≥ 6*.', range: [-6, 6], m: -2 / 3, b: 2, op: '>=',
      learn: ['Boundary 2x + 3y = 6 crosses at *(0, 2)* and *(3, 0)*.', 'Get y alone: 3y ≥ −2x + 6, so *y ≥ −⅔x + 2*: solid, shade above.'],
      help: 'Solid line through (0, 2) and (3, 0). Test (0, 0): 0 ≥ 6 is false, so shade away from (0, 0).',
      why: 'y ≥ −⅔x + 2: solid line through (0, 2) and (3, 0), shaded above.',
      more: [
        { k: 'plane', q: 'Graph *x + y < 5*.', range: [-6, 6], m: -1, b: 5, op: '<', hint: 'y < −x + 5. Dashed, shade below.',
          why: 'Dashed line through (0, 5) and (5, 0), shaded below, where (0, 0) is.', steps: ['Subtract x: y < −x + 5.', '<: dashed. Crosses (0, 5) and (5, 0).', 'Test (0, 0): 0 < 5 true → shade the side with (0, 0).'] }
      ] },
    { k: 'plane', min: 5, id: 'g10', kick: 'Graph 10 · the sign turns', q: 'Graph *x − 2y > 4*. Get y alone first, and watch the sign.', range: [-6, 6], m: 0.5, b: -2, op: '<',
      learn: ['Subtract x: −2y > −x + 4.', 'Divide every term by *−2* and *turn the sign*: *y < ½x − 2*. Dashed, shade below.'],
      help: 'y < ½x − 2: dashed line through (0, −2) and (4, 0). Test (0, 0) in x − 2y > 4: 0 > 4 is false, so shade away from (0, 0).',
      why: 'x − 2y > 4 becomes y < ½x − 2 (the sign turned when you divided by −2). Dashed line, shaded below.',
      more: [
        { k: 'plane', q: 'Graph *−y ≤ 3x − 1*.', range: [-6, 6], m: -3, b: 1, op: '>=', hint: 'Divide by −1 and turn the sign: y ≥ −3x + 1.',
          why: 'y ≥ −3x + 1: solid line through (0, 1) and (1, −2), shaded above.', steps: ['Divide every term by −1: y ≥ −3x + 1 (≤ turns to ≥).', '≥: solid. Start (0, 1), down 3 right 1.', 'Test (0, 0): 0 ≥ 1 false → shade away from (0, 0) (above).'] },
        { k: 'plane', q: 'Graph *4x − 3y ≤ 9*.', range: [-6, 6], m: 4 / 3, b: -3, op: '>=', hint: 'Divide by −3 and turn the sign: y ≥ 4/3 x − 3.',
          why: 'y ≥ 4/3 x − 3: solid line through (0, −3) and (3, 1), shaded above, where (0, 0) is.', steps: ['Subtract 4x: −3y ≤ −4x + 9.', 'Divide by −3, turn the sign: y ≥ 4/3 x − 3.', 'Solid; test (0, 0): 0 ≤ 9 true → shade the side with (0, 0).'] }
      ] },
    { k: 'conf', min: 1, id: 'confi', q: 'Inequalities done. How do you feel about graphing an inequality?' },
    { k: 'exit', min: 3, id: 'exit', q: 'Describe how to graph *3x + y > 2*: the boundary line (two points), solid or dashed, and which side you shade. Show how you decided the side.', ph: 'Boundary … points … dashed/solid … shade …',
      model: 'y > −3x + 2. Boundary through (0, 2) and (1, −1). > is dashed. Test (0, 0): 3(0) + 0 > 2 is false, so shade the side without (0, 0): above the line.' },
    { k: 'end', title: 'Ten graphs done.', next: 'Keep it sharp: the Graph a line and Inequalities skills in the *Unit 2 Review*.' }
  ]
});
