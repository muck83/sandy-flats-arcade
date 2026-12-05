/* Built Grade 2-3 modules (the full plan of 43 is in curriculum/grade2-3/curriculum-map.json).
   To publish a module, add one line here: the teacher library, the student pages and the report read this list.
   next: the skill the report suggests for students who are secure. */
/* after: the built skills that come before this one (evidence carries forward from them) */
window.G23_BUILT = [
  { id: 'pv-bundle', title: 'Bundles of ten, bundles of a hundred', strand: 'Place value', grade: '2', standard: '2.NBT.1', icon: '📦', next: 'add-2d' },
  { id: 'add-2d', after: ['pv-bundle'], title: 'Adding two-digit numbers', strand: 'Addition and subtraction', grade: '2', standard: '2.NBT.5', icon: '➕', next: 'sub-1000' },
  { id: 'sub-1000', after: ['pv-bundle', 'add-2d', 'sub-2d'], title: 'Subtracting within 1,000', strand: 'Addition and subtraction', grade: '3', standard: '3.NBT.2', icon: '➖', next: 'mass-volume' },
  { id: 'mass-volume', after: ['sub-1000'], title: 'Weight and capacity: kilograms and litres', strand: 'Measurement', grade: '3', standard: '3.MD.2', icon: '⚖️', next: 'me-temperature' },
  { id: 'md-groups', after: ['add-2d'], title: 'Equal groups and arrays', strand: 'Multiplication and division', grade: '3', standard: '3.OA.1', icon: '🟦', next: 'md-share' },
  { id: 'md-share', after: ['md-groups'], title: 'Sharing and grouping: what division means', strand: 'Multiplication and division', grade: '3', standard: '3.OA.2', icon: '🍽️', next: 'md-related' },
  { id: 'md-related', after: ['md-share'], title: 'Multiplication and division are partners', strand: 'Multiplication and division', grade: '3', standard: '3.OA.6', icon: '🔁', next: 'md-properties' },
  { id: 'md-properties', after: ['md-groups'], title: 'Shortcuts that always work', strand: 'Multiplication and division', grade: '3', standard: '3.OA.5', icon: '🔀', next: 'md-facts' },
  { id: 'md-facts', after: ['md-properties', 'md-related'], title: 'Times tables through strategies', strand: 'Multiplication and division', grade: '3', standard: '3.OA.7', icon: '✖️', next: 'md-tens' },
  { id: 'md-tens', after: ['md-facts', 'pv-bundle'], title: 'Multiplying by tens', strand: 'Multiplication and division', grade: '3', standard: '3.NBT.3', icon: '🔟', next: 'md-stories' },
  { id: 'md-stories', after: ['md-related'], title: 'Multiplication and division stories', strand: 'Multiplication and division', grade: '3', standard: '3.OA.3', icon: '🎟️', next: 'md-twostep' },
  { id: 'md-patterns', after: ['md-facts'], title: 'Patterns in tables', strand: 'Multiplication and division', grade: '3', standard: '3.OA.9', icon: '🔢' },
  { id: 'as-stories', after: ['add-2d', 'sub-1000'], title: 'Story problems with bar models', strand: 'Addition and subtraction', grade: '2', standard: '2.OA.1', icon: '📖', next: 'md-twostep' },
  { id: 'md-twostep', after: ['md-stories', 'sub-1000'], title: 'Two-step problems and is it reasonable?', strand: 'Multiplication and division', grade: '3', standard: '3.OA.8', icon: '🧺', next: 'md-patterns' },
  { id: 'pv-round', after: ['pv-compare', 'pv-skip'], title: 'Nearest ten, nearest hundred', strand: 'Place value', grade: '3', standard: '3.NBT.1', icon: '🎯', next: 'sub-1000' },
  { id: 'me-money', after: ['add-2d', 'sub-1000'], title: 'Coins and bills', strand: 'Measurement', grade: '2', standard: '2.MD.8', icon: '🪙', next: 'me-financial' },
  { id: 'me-financial', after: ['me-money'], title: 'Earning, spending and saving', strand: 'Measurement', grade: '3', standard: 'Financial literacy (extension)', icon: '🫙' },
  { id: 'me-length', after: ['as-facts20'], title: 'Measuring length', strand: 'Measurement', grade: '2', standard: '2.MD.1', icon: '📏', next: 'me-length-stories' },
  { id: 'me-length-stories', after: ['me-length', 'add-2d'], title: 'Length on the number line', strand: 'Measurement', grade: '2', standard: '2.MD.5', icon: '🎀', next: 'da-lineplots' },
  { id: 'as-equal', after: ['add-2d', 'sub-1000'], title: 'The equal sign means balance', strand: 'Addition and subtraction', grade: '3', standard: '2.OA.1', icon: '⚖️', next: 'as-stories' },
  { id: 'fr-shares', after: ['md-groups'], title: 'Fair shares', strand: 'Fractions', grade: '3', standard: '3.G.2', icon: '🫓', next: 'fr-unit' },
  { id: 'fr-unit', after: ['fr-shares'], title: 'Unit fractions build fractions', strand: 'Fractions', grade: '3', standard: '3.NF.1', icon: '🍰', next: 'fr-line' },
  { id: 'fr-line', after: ['fr-unit'], title: 'Fractions live on the number line', strand: 'Fractions', grade: '3', standard: '3.NF.2', icon: '📍', next: 'fr-equiv' },
  { id: 'fr-equiv', after: ['fr-line'], title: 'Same amount, different names', strand: 'Fractions', grade: '3', standard: '3.NF.3', icon: '🟰', next: 'fr-compare' },
  { id: 'fr-compare', after: ['fr-equiv'], title: 'Comparing fractions', strand: 'Fractions', grade: '3', standard: '3.NF.3d', icon: '🍕' },
  { id: 'as-facts20', title: 'Make ten, doubles and fact partners', strand: 'Addition and subtraction', grade: '2', standard: '2.OA.2', icon: '➕', next: 'pv-odd-even' },
  { id: 'pv-odd-even', after: ['as-facts20'], title: 'Partners and leftovers: odd and even', strand: 'Place value', grade: '2', standard: '2.OA.3', icon: '👟', next: 'add-2d' },
  { id: 'as-many', after: ['add-2d'], title: 'Adding a list of numbers', strand: 'Addition and subtraction', grade: '2', standard: '2.NBT.6', icon: '📚', next: 'as-models1000' },
  { id: 'as-models1000', after: ['add-2d', 'pv-bundle'], title: 'Regrouping within 1000 with models', strand: 'Addition and subtraction', grade: '2', standard: '2.NBT.7', icon: '🧱', next: 'as-algorithm' },
  { id: 'as-algorithm', after: ['as-models1000'], title: 'Fast and accurate: the column method', strand: 'Addition and subtraction', grade: '3', standard: '3.NBT.2', icon: '🧾', next: 'sub-1000' },
  { id: 'pv-forms', after: ['pv-bundle'], title: 'One number, many names', strand: 'Place value', grade: '2', standard: '2.NBT.3', icon: '🪧', next: 'pv-compare' },
  { id: 'pv-skip', after: ['pv-bundle'], title: 'Counting in jumps', strand: 'Place value', grade: '2', standard: '2.NBT.2', icon: '🦘', next: 'pv-plus10' },
  { id: 'pv-compare', after: ['pv-forms'], title: 'Which is greater?', strand: 'Place value', grade: '2', standard: '2.NBT.4', icon: '🐊', next: 'pv-round' },
  { id: 'pv-plus10', after: ['pv-skip'], title: 'Ten more, a hundred less', strand: 'Place value', grade: '2', standard: '2.NBT.8', icon: '🔼', next: 'add-2d' },
  { id: 'me-time', after: ['pv-skip'], title: 'Telling time', strand: 'Measurement', grade: '2', standard: '2.MD.7', icon: '🕐', next: 'me-elapsed' },
  { id: 'me-elapsed', after: ['me-time', 'add-2d'], title: 'How long did it take?', strand: 'Measurement', grade: '3', standard: '3.MD.1', icon: '⏱️', next: 'mass-volume' },
  { id: 'md-area-model', after: ['md-properties', 'md-tens'], title: 'Multiplying bigger numbers with area models', strand: 'Multiplication and division', grade: '3', standard: '3.NBT.3 (extension, 4.NBT.5)', icon: '🧩', next: 'ge-area-multiply' },
  { id: 'da-graphs', after: ['as-stories', 'md-groups'], title: 'Picture and bar graphs', strand: 'Data', grade: '3', standard: '3.MD.3', icon: '📊', next: 'da-lineplots' },
  { id: 'da-lineplots', after: ['me-length', 'fr-line'], title: 'Line plots from measuring', strand: 'Data', grade: '3', standard: '3.MD.4', icon: '📐' },
  { id: 'ge-shapes', title: 'Sorting shapes by their attributes', strand: 'Geometry', grade: '2', standard: '2.G.1', icon: '🔷', next: 'ge-lines-angles' },
  { id: 'ge-lines-angles', after: ['ge-shapes'], title: 'Lines, rays and right angles', strand: 'Geometry', grade: '3', standard: '3.G.1', icon: '📏' },
  { id: 'ge-area-tiles', after: ['md-groups'], title: 'Area: how many squares cover it?', strand: 'Geometry', grade: '3', standard: '3.MD.5', icon: '🟩', next: 'ge-area-multiply' },
  { id: 'ge-area-multiply', after: ['ge-area-tiles', 'md-properties'], title: 'Area by multiplying', strand: 'Geometry', grade: '3', standard: '3.MD.7', icon: '🏠', next: 'ge-perimeter' },
  { id: 'ge-perimeter', after: ['ge-area-multiply', 'me-length'], title: 'Perimeter: the distance around', strand: 'Geometry', grade: '3', standard: '3.MD.8', icon: '🔳', next: 'ge-lines-angles' },
  { id: 'me-temperature', after: ['mass-volume'], title: 'Reading thermometers: temperature', strand: 'Measurement', grade: '3', standard: '3.MD.2', icon: '🌡️', next: 'md-groups' },
  { id: 'sub-2d', after: ['pv-bundle', 'add-2d'], title: 'Subtracting two-digit numbers', strand: 'Addition and subtraction', grade: '2', standard: '2.NBT.5', icon: '➖', next: 'sub-1000' },
  /* Grade 4-10 flagships (one per grade; see curriculum/k10/) */
  { id: 'g4-frac-equiv', after: ['fr-equiv', 'fr-compare'], title: 'Equivalent and comparing fractions', strand: 'Fractions', grade: '4', standard: '4.NF.1', icon: '🟰', next: 'g5-frac-add' },
  { id: 'g5-frac-add', after: ['g4-frac-equiv'], title: 'Adding and subtracting fractions', strand: 'Fractions', grade: '5', standard: '5.NF.1', icon: '➕', next: 'g6-ratios' },
  { id: 'g6-ratios', after: ['md-facts', 'g5-frac-add'], title: 'Ratios and rates', strand: 'Ratios and proportional relationships', grade: '6', standard: '6.RP.3', icon: '⚖️', next: 'g7-integers' },
  { id: 'g7-integers', after: ['g6-ratios'], title: 'Adding and subtracting integers', strand: 'The number system', grade: '7', standard: '7.NS.1', icon: '±', next: 'g8-slope' },
  { id: 'g8-slope', after: ['g6-ratios', 'g7-integers'], title: 'Slope and linear equations', strand: 'Functions', grade: '8', standard: '8.EE.6', icon: '📈', next: 'g9-equations' },
  { id: 'g9-equations', after: ['g7-integers', 'g8-slope'], title: 'Solving linear equations', strand: 'Algebra', grade: '9', standard: 'A.REI.3', icon: '⚖️', next: 'g10-trig' },
  { id: 'g10-trig', after: ['g9-equations', 'g8-slope'], title: 'Right-triangle trigonometry', strand: 'Geometry', grade: '10', standard: 'G.SRT.8', icon: '📐', next: '' },
  /* Grade 10 Integrated Math: rational functions (three linked modules; see curriculum/k10/) */
  { id: 'g10-rat-graphs', after: ['g8-slope', 'g9-equations'], title: 'Graphs of rational functions', strand: 'Functions', grade: '10', standard: 'F-IF.7d', icon: '〰️', next: 'g10-rat-expr' },
  { id: 'g10-rat-expr', after: ['g5-frac-add', 'g9-equations'], title: 'Rational expressions', strand: 'Algebra', grade: '10', standard: 'A-APR.7', icon: '➗', next: 'g10-rat-eq' },
  { id: 'g10-rat-eq', after: ['g10-rat-expr', 'g10-rat-graphs'], title: 'Solving rational equations', strand: 'Algebra', grade: '10', standard: 'A-REI.2', icon: '🟰', next: '' }];
/* Practice to 100 skills (g23-practice.html?s=<id>; ?mod=<module> lists a module's skills). Each skill's generator is in
   g23/practice/<module>/<file>.js, after the module kit g23/practice/<module>/_kit.js. Our own skill list: the IXL
   crosswalk (curriculum/grade2-3/ixl_sections.py) is kept at section level in ixl. claims and tags link a skill to the
   module's lesson claims and misconception tags (see curriculum/grade2-3/PRACTICE-LINKS.md). */
window.G23_PRACTICE = [
  { id: 'sub2d-tens', module: 'sub-2d', file: 'tens', order: 1, title: 'Take away tens', blurb: '90 − 40, 64 − 20', grade: '2', icon: '🔟', ixl: 'G2 O', claims: [], tags: ['tens-as-ones'] },
  { id: 'sub2d-ones', module: 'sub-2d', file: 'ones', order: 2, title: 'Count back ones', blurb: '47 − 5, 43 − 6', grade: '2', icon: '⬅️', ixl: 'G2 O', claims: ['line'], tags: ['count-start'] },
  { id: 'sub2d-nobreak', module: 'sub-2d', file: 'nobreak', order: 3, title: 'Subtract tens and ones', blurb: '58 − 23', grade: '2', icon: '➖', ixl: 'G2 P', claims: ['nobreak'], tags: [] },
  { id: 'sub2d-break', module: 'sub-2d', file: 'break', order: 4, title: 'Break a ten to subtract', blurb: '52 − 27', grade: '2', icon: '✂️', ixl: 'G2 P', claims: ['break'], tags: ['smaller-from-larger', 'no-break'] },
  { id: 'sub2d-zero', module: 'sub-2d', file: 'zero', order: 5, title: 'Subtract from a tens number', blurb: '70 − 26', grade: '2', icon: '0️⃣', ixl: 'G2 P', claims: ['zero'], tags: ['across-zero'] },
  { id: 'sub2d-line', module: 'sub-2d', file: 'line', order: 6, title: 'Number line jumps', blurb: 'Read and choose the jumps', grade: '2', icon: '📏', ixl: 'G2 O', claims: ['line'], tags: ['wrong-way'] },
  { id: 'sub2d-countup', module: 'sub-2d', file: 'countup', order: 7, title: 'Count up to subtract', blurb: '61 − 58', grade: '2', icon: '🔼', ixl: 'G2 O', claims: ['flexible', 'explain'], tags: [] },
  { id: 'sub2d-comp', module: 'sub-2d', file: 'comp', order: 8, title: 'Take away 9, 19 or 29', blurb: '64 − 29: take 30, give 1 back', grade: '2', icon: '🔄', ixl: 'G2 O', claims: ['flexible'], tags: [] },
  { id: 'sub2d-check', module: 'sub-2d', file: 'check', order: 9, title: 'Check with addition', blurb: '52 − 27 = 25, because 25 + 27 = 52', grade: '2', icon: '✅', ixl: 'G2 P', claims: ['check'], tags: ['no-check'] },
  { id: 'sub2d-truefalse', module: 'sub-2d', file: 'truefalse', order: 10, title: 'True or false?', blurb: '60 − 25 = 50 − 15', grade: '2', icon: '⚖️', ixl: 'G2 Q', claims: ['check'], tags: [] },
  { id: 'sub2d-missing', module: 'sub-2d', file: 'missing', order: 11, title: 'Missing numbers', blurb: '52 − ? = 25', grade: '2', icon: '❓', ixl: 'G2 P', claims: ['apply'], tags: [] },
  { id: 'sub2d-stories', module: 'sub-2d', file: 'stories', order: 12, title: 'Story problems', blurb: 'Take away, compare, how many more', grade: '2', icon: '📖', ixl: 'G2 P', claims: ['apply'], tags: ['op-confusion'] },
  { id: 'sub-2d', module: 'sub-2d', file: 'mixed', order: 13, title: 'Mixed review', blurb: 'Everything together, getting harder', grade: '2', icon: '🎯', ixl: 'G2 O, G2 P', claims: ['nobreak', 'break', 'zero', 'line', 'check', 'apply'], tags: [] },
  { id: 'add2d-tens', module: 'add-2d', file: 'tens', order: 1, title: 'Add tens', blurb: '40 + 30, 46 + 20', grade: '2', icon: '🔟', ixl: 'G2 M', claims: ['add-noregroup'], tags: [] },
  { id: 'add2d-ones', module: 'add-2d', file: 'ones', order: 2, title: 'Count on ones', blurb: '42 + 5, 47 + 6', grade: '2', icon: '➡️', ixl: 'G2 M', claims: ['strategy'], tags: [] },
  { id: 'add2d-noregroup', module: 'add-2d', file: 'noregroup', order: 3, title: 'Add tens and ones', blurb: '43 + 25', grade: '2', icon: '➕', ixl: 'G2 N', claims: ['add-noregroup'], tags: [] },
  { id: 'add2d-regroup', module: 'add-2d', file: 'regroup', order: 4, title: 'Make a new ten', blurb: '47 + 35', grade: '2', icon: '🔁', ixl: 'G2 N', claims: ['add-regroup'], tags: ['forgot-regroup', 'concat-ones'] },
  { id: 'add2d-maketen', module: 'add-2d', file: 'maketen', order: 5, title: 'Make a ten first', blurb: '38 + 7 = 38 + 2 + 5', grade: '2', icon: '🔟', ixl: 'G2 M', claims: ['strategy', 'explain'], tags: [] },
  { id: 'add2d-line', module: 'add-2d', file: 'line', order: 6, title: 'Number line jumps', blurb: 'Read and choose the jumps', grade: '2', icon: '📏', ixl: 'G2 M', claims: ['strategy'], tags: [] },
  { id: 'add2d-near', module: 'add-2d', file: 'near', order: 7, title: 'Add 9, 19 or 29', blurb: '46 + 19: add 20, take 1 back', grade: '2', icon: '🔄', ixl: 'G2 M', claims: ['strategy'], tags: [] },
  { id: 'add2d-three', module: 'add-2d', file: 'three', order: 8, title: 'Add three numbers', blurb: '23 + 15 + 7', grade: '2', icon: '3️⃣', ixl: 'G2 N', claims: ['add-regroup'], tags: [] },
  { id: 'add2d-missing', module: 'add-2d', file: 'missing', order: 9, title: 'Missing numbers', blurb: '35 + ? = 62', grade: '2', icon: '❓', ixl: 'G2 N', claims: ['apply'], tags: [] },
  { id: 'add2d-truefalse', module: 'add-2d', file: 'truefalse', order: 10, title: 'True or false?', blurb: '35 + 27 = 30 + 32', grade: '2', icon: '⚖️', ixl: 'G2 Q', claims: ['explain'], tags: [] },
  { id: 'add2d-stories', module: 'add-2d', file: 'stories', order: 11, title: 'Story problems', blurb: 'Put together, add to, how many more', grade: '2', icon: '📖', ixl: 'G2 N', claims: ['apply'], tags: ['op-confusion'] },
  { id: 'add-2d', module: 'add-2d', file: 'mixed', order: 12, title: 'Mixed review', blurb: 'Everything together, getting harder', grade: '2', icon: '🎯', ixl: 'G2 M, G2 N', claims: ['add-noregroup', 'add-regroup', 'strategy', 'apply'], tags: [] },
  { id: 'pvb-read', module: 'pv-bundle', file: 'read', order: 1, title: 'Hundreds, tens and ones', blurb: 'How many tens in 346?', grade: '2', icon: '🔢', ixl: 'G2 L', claims: ['read'], tags: ['digit-value'] },
  { id: 'pvb-value', module: 'pv-bundle', file: 'value', order: 2, title: 'What is the digit worth?', blurb: 'The 4 in 346 is worth 40', grade: '2', icon: '💎', ixl: 'G2 L', claims: ['read'], tags: ['digit-value'] },
  { id: 'pvb-blocks', module: 'pv-bundle', file: 'blocks', order: 3, title: 'Read the blocks', blurb: 'Flats, rods and cubes', grade: '2', icon: '🧱', ixl: 'G2 L', claims: ['read', 'ones-ten'], tags: [] },
  { id: 'pvb-zero', module: 'pv-bundle', file: 'zero', order: 4, title: 'Zero holds a place', blurb: '4 hundreds and 7 ones = 407', grade: '2', icon: '0️⃣', ixl: 'G2 L', claims: ['zero'], tags: ['zero-place'] },
  { id: 'pvb-tens', module: 'pv-bundle', file: 'tens', order: 5, title: 'Tens in hundreds', blurb: '30 tens make 300', grade: '2', icon: '📦', ixl: 'G2 L', claims: ['tens-hundred', 'decompose'], tags: ['decompose'] },
  { id: 'pvb-regroup', module: 'pv-bundle', file: 'regroup', order: 6, title: 'Trade to find the number', blurb: '2 hundreds, 14 tens, 3 ones', grade: '2', icon: '🔁', ixl: 'G2 L', claims: ['regroup', 'ones-ten', 'tens-hundred'], tags: ['regroup-tens'] },
  { id: 'pvb-trade', module: 'pv-bundle', file: 'trade', order: 7, title: 'Same number, new way', blurb: '346 = 2 hundreds, ? tens, 6 ones', grade: '2', icon: '⚖️', ixl: 'G2 L', claims: ['decompose', 'conserve'], tags: ['conservation', 'decompose'] },
  { id: 'pv-bundle', module: 'pv-bundle', file: 'mixed', order: 8, title: 'Mixed review', blurb: 'Everything together, getting harder', grade: '2', icon: '🎯', ixl: 'G2 L', claims: ['read', 'zero', 'regroup', 'decompose'], tags: [] },
  { id: 's1k-hundreds', module: 'sub-1000', file: 'hundreds', order: 1, title: 'Take away hundreds and tens', blurb: '740 − 300, 586 − 240', grade: '3', icon: '💯', ixl: 'G3 H', claims: ['nobreak'], tags: [] },
  { id: 's1k-nobreak', module: 'sub-1000', file: 'nobreak', order: 2, title: 'Subtract three-digit numbers', blurb: '586 − 243', grade: '3', icon: '➖', ixl: 'G3 H', claims: ['nobreak'], tags: [] },
  { id: 's1k-breakten', module: 'sub-1000', file: 'breakten', order: 3, title: 'Break a ten', blurb: '563 − 128', grade: '3', icon: '✂️', ixl: 'G3 H', claims: ['break'], tags: ['smaller-from-larger'] },
  { id: 's1k-breakhundred', module: 'sub-1000', file: 'breakhundred', order: 4, title: 'Break a hundred', blurb: '527 − 184', grade: '3', icon: '✂️', ixl: 'G3 H', claims: ['break'], tags: ['smaller-from-larger'] },
  { id: 's1k-both', module: 'sub-1000', file: 'both', order: 5, title: 'Break a ten and a hundred', blurb: '523 − 178', grade: '3', icon: '🔁', ixl: 'G3 H', claims: ['break'], tags: ['smaller-from-larger'] },
  { id: 's1k-zero', module: 'sub-1000', file: 'zero', order: 6, title: 'Subtract across zeros', blurb: '400 − 162, 503 − 127', grade: '3', icon: '0️⃣', ixl: 'G3 H', claims: ['zero'], tags: ['across-zero'] },
  { id: 's1k-line', module: 'sub-1000', file: 'line', order: 7, title: 'Number line jumps', blurb: 'Hundreds, tens and ones', grade: '3', icon: '📏', ixl: 'G3 H', claims: ['strategy'], tags: [] },
  { id: 's1k-countup', module: 'sub-1000', file: 'countup', order: 8, title: 'Count up to subtract', blurb: '705 − 688', grade: '3', icon: '🔼', ixl: 'G3 H', claims: ['strategy'], tags: [] },
  { id: 's1k-comp', module: 'sub-1000', file: 'comp', order: 9, title: 'Take away 99 or 199', blurb: '634 − 199: take 200, give 1 back', grade: '3', icon: '🔄', ixl: 'G3 H', claims: ['strategy'], tags: [] },
  { id: 's1k-estimate', module: 'sub-1000', file: 'estimate', order: 10, title: 'Estimate first', blurb: 'About how much is 612 − 289?', grade: '3', icon: '🎯', ixl: 'G3 H', claims: ['estimate'], tags: ['estimate-off'] },
  { id: 's1k-check', module: 'sub-1000', file: 'check', order: 11, title: 'Check with addition', blurb: 'Add back to check', grade: '3', icon: '✅', ixl: 'G3 H', claims: ['estimate'], tags: [] },
  { id: 's1k-missing', module: 'sub-1000', file: 'missing', order: 12, title: 'Missing numbers', blurb: '612 − ? = 345', grade: '3', icon: '❓', ixl: 'G3 H', claims: ['apply'], tags: [] },
  { id: 's1k-stories', module: 'sub-1000', file: 'stories', order: 13, title: 'Story problems', blurb: 'One step, take away and compare', grade: '3', icon: '📖', ixl: 'G3 H', claims: ['apply'], tags: ['op-confusion'] },
  { id: 's1k-twostep', module: 'sub-1000', file: 'twostep', order: 14, title: 'Two-step problems', blurb: 'Two steps to the answer', grade: '3', icon: '🪜', ixl: 'G3 H', claims: ['twostep'], tags: ['one-step-only'] },
  { id: 'sub-1000', module: 'sub-1000', file: 'mixed', order: 15, title: 'Mixed review', blurb: 'Everything together, getting harder', grade: '3', icon: '🎯', ixl: 'G3 H', claims: ['nobreak', 'break', 'zero', 'strategy', 'apply'], tags: [] },
  { id: 'g4f-name', module: 'g4-frac-equiv', file: 'name', order: 1, title: 'Name the fraction', blurb: 'Strips, trays, number lines, hundredths', grade: '4', icon: '🔍', ixl: '', claims: ['line', 'same-whole'], tags: ['count-ticks', 'unequal-parts'] },
  { id: 'g4f-place', module: 'g4-frac-equiv', file: 'place', order: 2, title: 'Fractions on the number line', blurb: 'Where is 3/4? Where is 5/4?', grade: '4', icon: '📍', ixl: '', claims: ['line'], tags: ['count-ticks', 'numerators-only', 'additive-equivalence'] },
  { id: 'g4f-split', module: 'g4-frac-equiv', file: 'split', order: 3, title: 'Split to make an equal fraction', blurb: '2/3 = 8/12: split each part into 4', grade: '4', icon: '✂️', ixl: '', claims: ['equiv-split'], tags: ['additive-equivalence', 'one-part-scaled'] },
  { id: 'g4f-missing', module: 'g4-frac-equiv', file: 'missing', order: 4, title: 'Missing numbers', blurb: '3/4 = ?/12, 2/5 = 6/?', grade: '4', icon: '❓', ixl: '', claims: ['equiv-missing', 'apply'], tags: ['additive-equivalence', 'one-part-scaled'] },
  { id: 'g4f-simplify', module: 'g4-frac-equiv', file: 'simplify', order: 5, title: 'Join pieces to simplify', blurb: '6/8 = 3/4', grade: '4', icon: '🧩', ixl: '', claims: ['equiv-missing'], tags: ['additive-equivalence', 'one-part-scaled'] },
  { id: 'g4f-same', module: 'g4-frac-equiv', file: 'same', order: 6, title: 'Same top or same bottom', blurb: '3/8 < 5/8, 3/5 > 3/8', grade: '4', icon: '⚖️', ixl: '', claims: ['compare-same'], tags: ['bigger-denominator-bigger', 'reverse-rule'] },
  { id: 'g4f-bench', module: 'g4-frac-equiv', file: 'bench', order: 7, title: 'Compare with 1/2 and 1', blurb: '5/12 < 1/2 < 3/5; 5/6 < 7/8', grade: '4', icon: '🎯', ixl: '', claims: ['compare-bench'], tags: ['numerators-only', 'gap-thinking'] },
  { id: 'g4f-unlike', module: 'g4-frac-equiv', file: 'unlike', order: 8, title: 'Compare by renaming', blurb: '2/3 = 8/12 < 9/12 = 3/4', grade: '4', icon: '🔁', ixl: '', claims: ['compare-unlike', 'flexible'], tags: ['numerators-only', 'bigger-denominator-bigger'] },
  { id: 'g4f-order', module: 'g4-frac-equiv', file: 'order', order: 9, title: 'Order three fractions', blurb: '3/8 < 1/2 < 3/4', grade: '4', icon: '📶', ixl: '', claims: ['compare-unlike', 'compare-bench'], tags: ['numerators-only', 'bigger-denominator-bigger'] },
  { id: 'g4-frac-equiv', module: 'g4-frac-equiv', file: 'mixed', order: 10, title: 'Mixed review', blurb: 'Everything together, getting harder', grade: '4', icon: '🎲', ixl: '', claims: ['equiv-split', 'equiv-missing', 'compare-same', 'compare-bench', 'compare-unlike'], tags: [] },
  { id: 'pvf-expand', module: 'pv-forms', file: 'expand', order: 1, title: 'Expanded form to a number', blurb: '300 + 40 + 5 = 345', grade: '2', icon: '🃏', ixl: 'G2 L', claims: ['expanded'], tags: ['expand-join', 'zero-drop', 'place-mix'] },
  { id: 'pvf-parts', module: 'pv-forms', file: 'parts', order: 2, title: 'Write it in expanded form', blurb: '345 = 300 + ? + 5', grade: '2', icon: '🧩', ixl: 'G2 L', claims: ['expanded'], tags: ['place-mix', 'zero-drop'] },
  { id: 'pvf-write', module: 'pv-forms', file: 'write', order: 3, title: 'Words to digits', blurb: 'three hundred six = 306', grade: '2', icon: '✏️', ixl: 'G2 D', claims: ['words'], tags: ['zero-write', 'zero-drop', 'place-mix', 'expand-join'] },
  { id: 'pvf-name', module: 'pv-forms', file: 'name', order: 4, title: 'Digits to words', blurb: '507 is five hundred seven', grade: '2', icon: '🗣️', ixl: 'G2 D', claims: ['name'], tags: ['zero-drop', 'place-mix'] },
  { id: 'pvf-arabic', module: 'pv-forms', file: 'arabic', order: 5, title: 'Arabic digits', blurb: '٣٠٦ = 306', grade: '2', icon: '🪧', ixl: 'G2 D', claims: ['name'], tags: ['place-mix', 'zero-drop', 'zero-write'] },
  { id: 'pvf-zero', module: 'pv-forms', file: 'zero', order: 6, title: 'Zero in expanded form', blurb: '400 + 7 = 407, no + 0 needed', grade: '2', icon: '0️⃣', ixl: 'G2 L', claims: ['zero'], tags: ['zero-term', 'zero-drop', 'place-mix'] },
  { id: 'pvf-unusual', module: 'pv-forms', file: 'unusual', order: 7, title: 'Unusual names', blurb: '23 tens and 4 ones = 234', grade: '2', icon: '🔁', ixl: 'G2 L', claims: ['unusual'], tags: ['tens-count'] },
  { id: 'pvf-twoways', module: 'pv-forms', file: 'twoways', order: 8, title: 'Another name for it', blurb: '416 = 400 + 10 + 6 = 3 hundreds, 11 tens, 6 ones', grade: '2', icon: '🎭', ixl: 'G2 L', claims: ['flexible', 'twoways'], tags: ['place-mix', 'tens-count'] },
  { id: 'pv-forms', module: 'pv-forms', file: 'mixed', order: 9, title: 'Mixed review', blurb: 'Everything together, getting harder', grade: '2', icon: '🎯', ixl: 'G2 D, G2 L', claims: ['expanded', 'words', 'name', 'zero', 'unusual', 'flexible', 'twoways'], tags: [] },
  /* practice: pv-forms (keep this line; add this module's skills directly above it) */
  { id: 'pvc-models', module: 'pv-compare', file: 'models', order: 1, title: 'Which blocks show more?', blurb: '2 flats beat 9 rods and 8 cubes', grade: '2', icon: '🧱', ixl: 'G2 B', claims: ['models'], tags: ['piece-count'] },
  { id: 'pvc-place', module: 'pv-compare', file: 'place', order: 2, title: 'Which place decides?', blurb: '563 or 536: the tens decide', grade: '2', icon: '🔍', ixl: 'G2 B', claims: ['place'], tags: ['biggest-digit'] },
  { id: 'pvc-greater', module: 'pv-compare', file: 'greater', order: 3, title: 'Which is greater?', blurb: '201 or 199? 92 or 145?', grade: '2', icon: '⚖️', ixl: 'G2 B', claims: ['place'], tags: ['first-digit', 'biggest-digit'] },
  { id: 'pvc-sign', module: 'pv-compare', file: 'sign', order: 4, title: 'Choose >, < or =', blurb: '452 > 425', grade: '2', icon: '🐊', ixl: 'G2 B', claims: ['symbols'], tags: ['symbol'] },
  { id: 'pvc-line', module: 'pv-compare', file: 'line', order: 5, title: 'Greater is further right', blurb: 'Compare on a number line', grade: '2', icon: '📏', ixl: 'G2 B', claims: ['twoways'], tags: ['first-digit', 'biggest-digit'] },
  { id: 'pvc-order', module: 'pv-compare', file: 'order', order: 6, title: 'Order three numbers', blurb: '92, 145, 230', grade: '2', icon: '📶', ixl: 'G2 B', claims: ['order'], tags: ['first-digit', 'biggest-digit'] },
  { id: 'pvc-digits', module: 'pv-compare', file: 'digits', order: 7, title: 'Greatest and least number', blurb: 'Make the greatest from 4, 7, 2', grade: '2', icon: '🃏', ixl: 'G2 B', claims: ['digits'], tags: [] },
  { id: 'pvc-between', module: 'pv-compare', file: 'between', order: 8, title: 'In between', blurb: 'More than 405, less than 450', grade: '2', icon: '↔️', ixl: 'G2 B', claims: ['apply'], tags: ['first-digit', 'biggest-digit'] },
  { id: 'pvc-table', module: 'pv-compare', file: 'table', order: 9, title: 'Most and fewest', blurb: 'Read a table of numbers', grade: '2', icon: '📊', ixl: 'G2 B', claims: ['apply'], tags: ['first-digit', 'biggest-digit'] },
  { id: 'pv-compare', module: 'pv-compare', file: 'mixed', order: 10, title: 'Mixed review', blurb: 'Everything together, getting harder', grade: '2', icon: '🎯', ixl: 'G2 B', claims: ['place', 'symbols', 'models', 'order', 'digits', 'apply', 'twoways'], tags: ['first-digit', 'biggest-digit', 'piece-count', 'symbol'] },
  /* practice: pv-compare (keep this line; add this module's skills directly above it) */
  { id: 'pvs-cross', module: 'pv-skip', file: 'cross', order: 1, title: 'Across a hundred', blurb: '370, 380, 390, then?', grade: '2', icon: '🚀', ixl: 'G2 C', claims: ['cross'], tags: ['cross-reset', 'cross-join', 'jump-size'] },
  { id: 'pvs-any', module: 'pv-skip', file: 'any', order: 2, title: 'Tens from any number', blurb: '47, 57, 67, then?', grade: '2', icon: '🔟', ixl: 'G2 C', claims: ['fromany'], tags: ['round-only', 'jump-size', 'cross-reset'] },
  { id: 'pvs-fives', module: 'pv-skip', file: 'fives', order: 3, title: 'Count by fives', blurb: '185, 190, 195, then?', grade: '2', icon: '🖐️', ixl: 'G2 C', claims: ['by5'], tags: ['jump-size', 'cross-reset'] },
  { id: 'pvs-hundreds', module: 'pv-skip', file: 'hundreds', order: 4, title: 'Count by hundreds', blurb: '136, 236, 336, then?', grade: '2', icon: '💯', ixl: 'G2 C', claims: ['by100'], tags: ['jump-size', 'direction'] },
  { id: 'pvs-back', module: 'pv-skip', file: 'back', order: 5, title: 'Count back', blurb: '520, 510, 500, then?', grade: '2', icon: '⏪', ixl: 'G2 C', claims: ['back'], tags: ['direction', 'cross-reset', 'jump-size'] },
  { id: 'pvs-fill', module: 'pv-skip', file: 'fill', order: 6, title: 'Find the missing number', blurb: '205, 210, ?, 220', grade: '2', icon: '🧩', ixl: 'G2 C', claims: ['fromany', 'by5', 'by100', 'back'], tags: ['jump-size', 'direction', 'cross-reset', 'round-only'] },
  { id: 'pvs-jumps', module: 'pv-skip', file: 'jumps', order: 7, title: 'Jumps and one addition', blurb: '3 jumps of 10 from 126 is 126 + 30', grade: '2', icon: '🦘', ixl: 'G2 C', claims: ['twoways'], tags: ['jump-size', 'direction', 'cross-reset'] },
  { id: 'pvs-line', module: 'pv-skip', file: 'line', order: 8, title: 'Number line marks', blurb: 'A mark every 10: what is in the box?', grade: '2', icon: '📏', ixl: 'G2 C', claims: ['apply'], tags: ['jump-size', 'direction'] },
  { id: 'pvs-stories', module: 'pv-skip', file: 'stories', order: 9, title: 'Jump stories', blurb: '10 more people at each of 3 stations', grade: '2', icon: '🚇', ixl: 'G2 C', claims: ['apply'], tags: ['jump-size', 'direction', 'cross-reset'] },
  { id: 'pv-skip', module: 'pv-skip', file: 'mixed', order: 10, title: 'Mixed review', blurb: 'Everything together, getting harder', grade: '2', icon: '🎯', ixl: 'G2 C', claims: ['cross', 'fromany', 'by5', 'by100', 'back', 'apply', 'twoways'], tags: ['cross-reset', 'cross-join', 'round-only', 'jump-size', 'direction'] },
  /* practice: pv-skip (keep this line; add this module's skills directly above it) */
  { id: 'pvp-more10', module: 'pv-plus10', file: 'more10', order: 1, title: '10 more', blurb: '10 more than 463 is 473', grade: '2', icon: '🔼', ixl: 'G2 T', claims: ['ten'], tags: ['wrong-digit', 'more-less'] },
  { id: 'pvp-less10', module: 'pv-plus10', file: 'less10', order: 2, title: '10 less', blurb: '10 less than 582 is 572', grade: '2', icon: '🔽', ixl: 'G2 V', claims: ['ten'], tags: ['wrong-digit', 'more-less'] },
  { id: 'pvp-hundred', module: 'pv-plus10', file: 'hundred', order: 3, title: '100 more, 100 less', blurb: '284 + 100, 615 − 100', grade: '2', icon: '💯', ixl: 'G2 T, G2 V', claims: ['hundred'], tags: ['wrong-digit', 'more-less'] },
  { id: 'pvp-which', module: 'pv-plus10', file: 'which', order: 4, title: 'Which digit changes?', blurb: 'Add 10: the tens digit', grade: '2', icon: '🔍', ixl: 'G2 T, G2 V', claims: ['ten', 'hundred', 'full'], tags: ['wrong-digit', 'nine-stuck'] },
  { id: 'pvp-full', module: 'pv-plus10', file: 'full', order: 5, title: '9 tens or no tens', blurb: '395 + 10 = 405, 402 − 10 = 392', grade: '2', icon: '🔄', ixl: 'G2 T, G2 V', claims: ['full'], tags: ['nine-stuck'] },
  { id: 'pvp-around', module: 'pv-plus10', file: 'around', order: 6, title: 'Number neighbours', blurb: '10 and 100 more and less around a number', grade: '2', icon: '🧭', ixl: 'G2 T, G2 V', claims: ['ten', 'hundred'], tags: ['wrong-digit', 'more-less'] },
  { id: 'pvp-machine', module: 'pv-plus10', file: 'machine', order: 7, title: 'Number machines', blurb: 'Find the rule: +10, −10, +100', grade: '2', icon: '⚙️', ixl: 'G2 T, G2 V', claims: ['machine'], tags: ['wrong-digit', 'more-less'] },
  { id: 'pvp-twostep', module: 'pv-plus10', file: 'twostep', order: 8, title: 'Two changes in a row', blurb: '385 − 100 + 10', grade: '2', icon: '🚚', ixl: 'G2 T, G2 V', claims: ['apply'], tags: ['more-less', 'count-error'] },
  { id: 'pvp-back', module: 'pv-plus10', file: 'back', order: 9, title: 'Working backwards', blurb: '? + 10 = 600', grade: '2', icon: '↩️', ixl: 'G2 T, G2 V', claims: ['apply'], tags: ['more-less', 'nine-stuck'] },
  { id: 'pv-plus10', module: 'pv-plus10', file: 'mixed', order: 10, title: 'Mixed review', blurb: 'Everything together, getting harder', grade: '2', icon: '🎯', ixl: 'G2 T, G2 V', claims: ['ten', 'hundred', 'full', 'machine', 'apply'], tags: [] },
  /* practice: pv-plus10 (keep this line; add this module's skills directly above it) */
  { id: 'poe-pairs', module: 'pv-odd-even', file: 'pairs', order: 1, title: 'Pairs and leftovers', blurb: 'Does every one have a partner?', grade: '2', icon: '👟', ixl: 'G2 E', claims: ['pairs'], tags: ['pair-count'] },
  { id: 'poe-ones', module: 'pv-odd-even', file: 'ones', order: 2, title: 'The ones digit decides', blurb: 'Is 36 odd or even?', grade: '2', icon: '🔢', ixl: 'G2 E', claims: ['digit'], tags: ['tens-digit', 'big-round'] },
  { id: 'poe-find', module: 'pv-odd-even', file: 'find', order: 3, title: 'Find the odd or even number', blurb: 'Which is even: 45, 52 or 71?', grade: '2', icon: '🔍', ixl: 'G2 E', claims: ['digit'], tags: ['tens-digit', 'big-round'] },
  { id: 'poe-double', module: 'pv-odd-even', file: 'double', order: 4, title: 'Even numbers are doubles', blurb: '16 = ? + ?', grade: '2', icon: '👯', ixl: 'G2 E', claims: ['double'], tags: ['not-equal'] },
  { id: 'poe-isdouble', module: 'pv-odd-even', file: 'isdouble', order: 5, title: 'Double or not?', blurb: 'Is 6 + 8 a double?', grade: '2', icon: '🪞', ixl: 'G2 E', claims: ['double'], tags: ['not-equal', 'pair-count'] },
  { id: 'poe-oddmore', module: 'pv-odd-even', file: 'oddmore', order: 6, title: 'A double and one more', blurb: '15 = 7 + 7 + 1', grade: '2', icon: '☝️', ixl: 'G2 E', claims: ['twoways', 'double'], tags: ['pair-count'] },
  { id: 'poe-pattern', module: 'pv-odd-even', file: 'pattern', order: 7, title: 'Counting in twos', blurb: '21, 23, 25, then?', grade: '2', icon: '🦘', ixl: 'G2 E', claims: ['pattern'], tags: [] },
  { id: 'poe-sums', module: 'pv-odd-even', file: 'sums', order: 8, title: 'Putting groups together', blurb: 'Is 7 + 9 odd or even?', grade: '2', icon: '🤝', ixl: 'G2 E', claims: ['apply'], tags: ['pair-count'] },
  { id: 'pv-odd-even', module: 'pv-odd-even', file: 'mixed', order: 9, title: 'Mixed review', blurb: 'Everything together, getting harder', grade: '2', icon: '🎯', ixl: 'G2 E', claims: ['pairs', 'digit', 'double', 'pattern', 'apply'], tags: [] },
  /* practice: pv-odd-even (keep this line; add this module's skills directly above it) */
  { id: 'rnd-between', module: 'pv-round', file: 'between', order: 1, title: 'Which two tens or hundreds?', blurb: '347 is between 340 and 350', grade: '3', icon: '↕️', ixl: 'G3 C', claims: ['ten', 'hundred'], tags: ['wrong-place', 'not-benchmark'] },
  { id: 'rnd-half', module: 'pv-round', file: 'half', order: 2, title: 'Find halfway', blurb: 'Halfway between 300 and 400 is 350', grade: '3', icon: '🚩', ixl: 'G3 C', claims: ['ten', 'hundred'], tags: ['wrong-place'] },
  { id: 'rnd-ten', module: 'pv-round', file: 'ten', order: 3, title: 'Round to the nearest ten', blurb: '347 → 350', grade: '3', icon: '🔟', ixl: 'G3 C', claims: ['ten'], tags: ['truncates', 'not-benchmark', 'wrong-place', 'halfway'] },
  { id: 'rnd-up', module: 'pv-round', file: 'up', order: 4, title: 'Exactly halfway', blurb: '345 → 350, but 344 → 340', grade: '3', icon: '⬆️', ixl: 'G3 C', claims: ['halfway'], tags: ['halfway'] },
  { id: 'rnd-hundred', module: 'pv-round', file: 'hundred', order: 5, title: 'Round to the nearest hundred', blurb: '347 → 300, 468 → 500', grade: '3', icon: '💯', ixl: 'G3 C', claims: ['hundred'], tags: ['ones-digit', 'truncates', 'wrong-place', 'halfway'] },
  { id: 'rnd-which', module: 'pv-round', file: 'which', order: 6, title: 'Which number rounds to it?', blurb: 'Which rounds to 400: 337, 449 or 462?', grade: '3', icon: '🔍', ixl: 'G3 C', claims: ['which', 'apply'], tags: ['halfway', 'ones-digit', 'truncates'] },
  { id: 'rnd-estimate', module: 'pv-round', file: 'estimate', order: 7, title: 'Estimate by rounding', blurb: '312 + 489 is about 300 + 500', grade: '3', icon: '🤔', ixl: 'G3 F', claims: ['estimate'], tags: ['estimate-unrounded', 'truncates', 'wrong-place'] },
  { id: 'rnd-check', module: 'pv-round', file: 'check', order: 8, title: 'Is it reasonable?', blurb: 'Check an answer with an estimate', grade: '3', icon: '✅', ixl: 'G3 F', claims: ['check', 'apply'], tags: ['estimate-off'] },
  { id: 'pv-round', module: 'pv-round', file: 'mixed', order: 9, title: 'Mixed review', blurb: 'Everything together, getting harder', grade: '3', icon: '🎯', ixl: 'G3 C', claims: ['ten', 'hundred', 'halfway', 'which', 'estimate', 'check'], tags: [] },
  /* practice: pv-round (keep this line; add this module's skills directly above it) */
  { id: 'f20-partners', module: 'as-facts20', file: 'partners', order: 1, title: 'Partners of ten', blurb: '7 + ? = 10', grade: '2', icon: '🔟', ixl: 'G2 F', claims: ['maketen'], tags: ['no-strategy', 'fact-family'] },
  { id: 'f20-maketen', module: 'as-facts20', file: 'maketen', order: 2, title: 'Make a ten to add', blurb: '8 + 5 = 10 + 3', grade: '2', icon: '📦', ixl: 'G2 F', claims: ['maketen'], tags: ['count-start', 'no-strategy', 'near-double'] },
  { id: 'f20-doubles', module: 'as-facts20', file: 'doubles', order: 3, title: 'Doubles and near doubles', blurb: '6 + 7 = 6 + 6 + 1', grade: '2', icon: '👯', ixl: 'G2 F', claims: ['doubles'], tags: ['near-double', 'count-start', 'no-strategy'] },
  { id: 'f20-sub', module: 'as-facts20', file: 'sub', order: 4, title: 'Subtract using the ten', blurb: '14 − 6: take 4, then 2 more', grade: '2', icon: '➖', ixl: 'G2 H', claims: ['subtract'], tags: ['sub-order', 'count-start', 'fact-family', 'no-strategy'] },
  { id: 'f20-three', module: 'as-facts20', file: 'three', order: 5, title: 'Add three numbers', blurb: '4 + 7 + 6: find the ten first', grade: '2', icon: '➕', ixl: 'G2 F', claims: ['three'], tags: ['lose-addend', 'count-start'] },
  { id: 'f20-family', module: 'as-facts20', file: 'family', order: 6, title: 'Fact families', blurb: '8 + ? = 14, so 14 − 8 = ?', grade: '2', icon: '🔺', ixl: 'G2 J', claims: ['family'], tags: ['fact-family', 'count-start'] },
  { id: 'f20-same', module: 'as-facts20', file: 'same', order: 7, title: 'Same fact, two ways', blurb: '7 + 8 = 10 + 5 = 7 + 7 + 1', grade: '2', icon: '🔁', ixl: 'G2 F', claims: ['twoways'], tags: ['no-strategy', 'near-double', 'fact-family', 'sub-order'] },
  { id: 'f20-mistake', module: 'as-facts20', file: 'mistake', order: 8, title: 'Who is right?', blurb: 'Spot the slip and fix it', grade: '2', icon: '🕵️', ixl: 'G2 J', claims: ['maketen', 'doubles', 'subtract', 'three'], tags: ['count-start', 'near-double', 'sub-order', 'lose-addend'] },
  { id: 'f20-stories', module: 'as-facts20', file: 'stories', order: 9, title: 'Facts in stories', blurb: 'Buses, trams and number machines', grade: '2', icon: '📖', ixl: 'G2 J', claims: ['apply'], tags: ['fact-family', 'count-start'] },
  { id: 'as-facts20', module: 'as-facts20', file: 'mixed', order: 10, title: 'Mixed review', blurb: 'Everything together, getting harder', grade: '2', icon: '🎯', ixl: 'G2 J', claims: ['maketen', 'doubles', 'subtract', 'three', 'family', 'twoways', 'apply'], tags: [] },
  /* practice: as-facts20 (keep this line; add this module's skills directly above it) */
  /* practice: as-many (keep this line; add this module's skills directly above it) */
  /* practice: as-models1000 (keep this line; add this module's skills directly above it) */
  /* practice: as-algorithm (keep this line; add this module's skills directly above it) */
  /* practice: as-equal (keep this line; add this module's skills directly above it) */
  /* practice: as-stories (keep this line; add this module's skills directly above it) */
  /* practice: md-groups (keep this line; add this module's skills directly above it) */
  /* practice: md-share (keep this line; add this module's skills directly above it) */
  /* practice: md-related (keep this line; add this module's skills directly above it) */
  /* practice: md-properties (keep this line; add this module's skills directly above it) */
  /* practice: md-facts (keep this line; add this module's skills directly above it) */
  /* practice: md-tens (keep this line; add this module's skills directly above it) */
  /* practice: md-stories (keep this line; add this module's skills directly above it) */
  /* practice: md-twostep (keep this line; add this module's skills directly above it) */
  /* practice: md-patterns (keep this line; add this module's skills directly above it) */
  /* practice: md-area-model (keep this line; add this module's skills directly above it) */
  /* practice: fr-shares (keep this line; add this module's skills directly above it) */
  /* practice: fr-unit (keep this line; add this module's skills directly above it) */
  /* practice: fr-line (keep this line; add this module's skills directly above it) */
  /* practice: fr-equiv (keep this line; add this module's skills directly above it) */
  /* practice: fr-compare (keep this line; add this module's skills directly above it) */
  /* practice: mass-volume (keep this line; add this module's skills directly above it) */
  /* practice: me-temperature (keep this line; add this module's skills directly above it) */
  /* practice: me-length (keep this line; add this module's skills directly above it) */
  /* practice: me-length-stories (keep this line; add this module's skills directly above it) */
  /* practice: me-time (keep this line; add this module's skills directly above it) */
  /* practice: me-elapsed (keep this line; add this module's skills directly above it) */
  /* practice: me-money (keep this line; add this module's skills directly above it) */
  /* practice: me-financial (keep this line; add this module's skills directly above it) */
  /* practice: da-graphs (keep this line; add this module's skills directly above it) */
  /* practice: da-lineplots (keep this line; add this module's skills directly above it) */
  /* practice: ge-shapes (keep this line; add this module's skills directly above it) */
  /* practice: ge-lines-angles (keep this line; add this module's skills directly above it) */
  /* practice: ge-area-tiles (keep this line; add this module's skills directly above it) */
  /* practice: ge-area-multiply (keep this line; add this module's skills directly above it) */
  /* practice: ge-perimeter (keep this line; add this module's skills directly above it) */
  /* practice: g4 (keep this line; add this grade's skills directly above it) */
  { id: 'g5fa-like', module: 'g5-frac-add', file: 'like', order: 1, title: 'Same denominators', blurb: '5/8 + 7/8 = 1 4/8', grade: '5', icon: '🟦', ixl: '', claims: ['add-unlike', 'sub-unlike'], tags: ['add-across'] },
  { id: 'g5fa-estimate', module: 'g5-frac-add', file: 'estimate', order: 2, title: 'Estimate with 1/2 and 1', blurb: 'Is 2/5 + 1/2 more or less than 1?', grade: '5', icon: '🎯', ixl: '', claims: ['estimate', 'reasonable'], tags: ['no-estimate', 'add-across', 'subtract-across'] },
  { id: 'g5fa-multiple', module: 'g5-frac-add', file: 'multiple', order: 3, title: 'One denominator fits the other', blurb: '1/2 + 3/8 = 4/8 + 3/8', grade: '5', icon: '📏', ixl: '', claims: ['common-unit', 'add-unlike'], tags: ['rename-denominator-only', 'add-across'] },
  { id: 'g5fa-coprime', module: 'g5-frac-add', file: 'coprime', order: 4, title: 'Thirds and fourths', blurb: '1/3 + 1/4 = 4/12 + 3/12', grade: '5', icon: '➕', ixl: '', claims: ['common-unit', 'add-unlike'], tags: ['add-across', 'add-num-multiply-den', 'rename-denominator-only'] },
  { id: 'g5fa-sub', module: 'g5-frac-add', file: 'sub', order: 5, title: 'Subtract unlike denominators', blurb: '3/4 − 1/3 = 9/12 − 4/12', grade: '5', icon: '➖', ixl: '', claims: ['sub-unlike'], tags: ['subtract-across', 'rename-denominator-only'] },
  { id: 'g5fa-lcd', module: 'g5-frac-add', file: 'lcd', order: 6, title: 'A smaller common denominator', blurb: '1/4 + 1/6 with twelfths, not 24ths', grade: '5', icon: '🔍', ixl: '', claims: ['common-unit'], tags: ['add-across'] },
  { id: 'g5fa-mixadd', module: 'g5-frac-add', file: 'mixadd', order: 7, title: 'Add mixed numbers', blurb: '1 2/3 + 1 1/2 = 3 1/6', grade: '5', icon: '🧱', ixl: '', claims: ['mixed'], tags: ['whole-part-dropped', 'rename-denominator-only'] },
  { id: 'g5fa-mixsub', module: 'g5-frac-add', file: 'mixsub', order: 8, title: 'Subtract mixed numbers', blurb: '3 1/4 − 1 3/4: cut a whole', grade: '5', icon: '✂️', ixl: '', claims: ['regroup'], tags: ['mixed-flip', 'borrow-ten'] },
  { id: 'g5fa-stories', module: 'g5-frac-add', file: 'stories', order: 9, title: 'Word problems', blurb: 'Recipes, ribbons, walks; is it reasonable?', grade: '5', icon: '📖', ixl: '', claims: ['apply', 'reasonable'], tags: ['no-estimate', 'add-across'] },
  { id: 'g5-frac-add', module: 'g5-frac-add', file: 'mixed', order: 10, title: 'Mixed review', blurb: 'Everything together, then Grade 4 review', grade: '5', icon: '🎲', ixl: '', claims: ['add-unlike', 'sub-unlike', 'mixed', 'regroup', 'common-unit'], tags: [] },
  /* practice: g5 (keep this line; add this grade's skills directly above it) */
  { id: 'g6r-language', module: 'g6-ratios', file: 'language', order: 1, title: 'Ratio language', blurb: 'Boys to girls, part to whole', grade: '6', icon: '🗣️', ixl: '', claims: ['language'], tags: ['order-reversed', 'part-whole-mix'] },
  { id: 'g6r-table', module: 'g6-ratios', file: 'table', order: 2, title: 'Ratio tables', blurb: '3 : 5 = 12 : ?', grade: '6', icon: '🧮', ixl: '', claims: ['equiv'], tags: ['additive-scaling', 'scale-one-side', 'order-reversed'] },
  { id: 'g6r-dnl', module: 'g6-ratios', file: 'dnl', order: 3, title: 'Double number lines', blurb: 'Whole batches on two lines', grade: '6', icon: '📏', ixl: '', claims: ['equiv'], tags: ['additive-scaling', 'scale-one-side'] },
  { id: 'g6r-unit', module: 'g6-ratios', file: 'unit', order: 4, title: 'Unit rates', blurb: '12 riyals for 4 kg: 3 riyals per kg', grade: '6', icon: '1️⃣', ixl: '', claims: ['unit'], tags: ['divide-wrong-way', 'unit-rate-unit-missing'] },
  { id: 'g6r-howmany', module: 'g6-ratios', file: 'howmany', order: 5, title: 'How many for n?', blurb: '5 cost 30, so 8 cost?', grade: '6', icon: '🛒', ixl: '', claims: ['unit'], tags: ['additive-scaling'] },
  { id: 'g6r-tape', module: 'g6-ratios', file: 'tape', order: 6, title: 'Tape diagrams', blurb: '3 : 5, 48 in all', grade: '6', icon: '🎞️', ixl: '', claims: ['tape'], tags: ['part-whole-mix', 'order-reversed'] },
  { id: 'g6r-compare', module: 'g6-ratios', file: 'compare', order: 7, title: 'Better buy, stronger mix', blurb: 'Compare unit rates', grade: '6', icon: '⚖️', ixl: '', claims: ['apply'], tags: ['additive-scaling'] },
  { id: 'g6r-graph', module: 'g6-ratios', file: 'graph', order: 8, title: 'Ratios on a graph', blurb: 'A line through (0, 0)', grade: '6', icon: '📈', ixl: '', claims: ['graph'], tags: ['additive-scaling', 'order-reversed'] },
  { id: 'g6r-percent', module: 'g6-ratios', file: 'percent', order: 9, title: 'Percent as a rate per 100', blurb: '25% of 40, 12 out of 40', grade: '6', icon: '💯', ixl: '', claims: ['percent'], tags: ['percent-as-count', 'part-whole-mix'] },
  { id: 'g6r-convert', module: 'g6-ratios', file: 'convert', order: 10, title: 'Converting units', blurb: '4 km = ? m, 300 minutes = ? hours', grade: '6', icon: '📐', ixl: '', claims: ['apply'], tags: ['unit-rate-unit-missing'] },
  { id: 'g6-ratios', module: 'g6-ratios', file: 'mixed', order: 11, title: 'Mixed review', blurb: 'Everything together, interleaved', grade: '6', icon: '🎯', ixl: '', claims: ['language', 'equiv', 'unit', 'tape', 'percent', 'graph', 'apply'], tags: [] },
  /* practice: g6 (keep this line; add this grade's skills directly above it) */
  { id: 'g7int-order', module: 'g7-integers', file: 'order', order: 1, title: 'Place and order integers', blurb: 'Thermometers, −8 < −2', grade: '7', icon: '🌡️', ixl: '', claims: ['order'], tags: ['order-by-digit'] },
  { id: 'g7int-zero', module: 'g7-integers', file: 'zero', order: 2, title: 'Opposites and zero pairs', blurb: '−7 + 7 = 0', grade: '7', icon: '0️⃣', ixl: '', claims: ['zero-pair'], tags: ['count-all', 'same-not-opposite'] },
  { id: 'g7int-same', module: 'g7-integers', file: 'same', order: 3, title: 'Add with the same sign', blurb: '−3 + (−4)', grade: '7', icon: '➕', ixl: '', claims: ['add-same'], tags: ['two-negs-positive'] },
  { id: 'g7int-diff', module: 'g7-integers', file: 'diff', order: 4, title: 'Add with different signs', blurb: '−7 + 3', grade: '7', icon: '⚖️', ixl: '', claims: ['add-diff'], tags: ['sign-of-first', 'wrong-sign-of-larger'] },
  { id: 'g7int-subpos', module: 'g7-integers', file: 'subpos', order: 5, title: 'Subtract a positive', blurb: '3 − 7, −2 − 5', grade: '7', icon: '➖', ixl: '', claims: ['sub-pos'], tags: ['bigger-minus-smaller', 'neg-minus-pos'] },
  { id: 'g7int-subneg', module: 'g7-integers', file: 'subneg', order: 6, title: 'Subtract a negative', blurb: '5 − (−3)', grade: '7', icon: '🔄', ixl: '', claims: ['sub-neg'], tags: ['ignore-double-sign'] },
  { id: 'g7int-opposite', module: 'g7-integers', file: 'opposite', order: 7, title: 'Subtracting is adding the opposite', blurb: '4 − (−6) = 4 + 6', grade: '7', icon: '🔁', ixl: '', claims: ['opposite'], tags: ['ignore-double-sign', 'neg-minus-pos', 'changed-first'] },
  { id: 'g7int-distance', module: 'g7-integers', file: 'distance', order: 8, title: 'Distance and change', blurb: 'From −3 to 5 is 8', grade: '7', icon: '📏', ixl: '', claims: ['distance'], tags: ['distance-drop-sign', 'negative-distance'] },
  { id: 'g7-integers', module: 'g7-integers', file: 'mixed', order: 9, title: 'Mixed review', blurb: 'Everything together, then decimals and fractions', grade: '7', icon: '🎯', ixl: '', claims: ['add-same', 'add-diff', 'sub-pos', 'sub-neg', 'apply'], tags: [] },
  /* practice: g7 (keep this line; add this grade's skills directly above it) */
  { id: 'g8s-rate', module: 'g8-slope', file: 'rate', order: 1, title: 'Unit rate is slope', blurb: '30 L every 2 min: how many per minute?', grade: '8', icon: '⏱', ixl: '', claims: ['rate'], tags: ['ignores-run', 'run-over-rise', 'count-squares-scale'] },
  { id: 'g8s-compare', module: 'g8-slope', file: 'compare', order: 2, title: 'Compare two rates', blurb: 'A table against an equation or a graph', grade: '8', icon: '⚖️', ixl: '', claims: ['compare'], tags: ['ignores-run', 'count-squares-scale'] },
  { id: 'g8s-graph', module: 'g8-slope', file: 'graph', order: 3, title: 'Slope from a graph', blurb: 'Rise ÷ run with a slope triangle', grade: '8', icon: '📐', ixl: '', claims: ['graph', 'similar'], tags: ['run-over-rise', 'ignores-run', 'sign-of-slope', 'count-squares-scale'] },
  { id: 'g8s-points', module: 'g8-slope', file: 'points', order: 4, title: 'Slope from two points', blurb: '(1, 2) and (3, 8)', grade: '8', icon: '📍', ixl: '', claims: ['points'], tags: ['run-over-rise', 'subtraction-order-mixed', 'horizontal-vertical-confused'] },
  { id: 'g8s-table', module: 'g8-slope', file: 'table', order: 5, title: 'Slope and start from a table', blurb: 'Find m, and b when x = 0', grade: '8', icon: '🧾', ixl: '', claims: ['intercept', 'rate'], tags: ['first-row-as-b', 'ignores-run', 'm-b-swap', 'sign-of-slope'] },
  { id: 'g8s-eqgraph', module: 'g8-slope', file: 'eqgraph', order: 6, title: 'Equation from a graph', blurb: 'Which y = mx + b is this line?', grade: '8', icon: '📈', ixl: '', claims: ['equation'], tags: ['m-b-swap', 'sign-of-slope', 'intercept-as-x'] },
  { id: 'g8s-eqcontext', module: 'g8-slope', file: 'eqcontext', order: 7, title: 'Equation from words or two points', blurb: 'A start and a rate; two points', grade: '8', icon: '✍️', ixl: '', claims: ['equation'], tags: ['m-b-swap', 'sign-of-slope', 'intercept-as-x', 'first-row-as-b'] },
  { id: 'g8s-interpret', module: 'g8-slope', file: 'interpret', order: 8, title: 'What m and b mean', blurb: 'Rates and starting values, with units', grade: '8', icon: '💬', ixl: '', claims: ['interpret'], tags: ['m-b-swap', 'sign-of-slope', 'intercept-as-x', 'run-over-rise'] },
  { id: 'g8s-linear', module: 'g8-slope', file: 'linear', order: 9, title: 'Linear or not', blurb: 'Tables, equations and situations', grade: '8', icon: '〰️', ixl: '', claims: ['linear'], tags: ['nonlinear-as-linear'] },
  { id: 'g8-slope', module: 'g8-slope', file: 'mixed', order: 10, title: 'Mixed review', blurb: 'Everything together, interleaved', grade: '8', icon: '🎯', ixl: '', claims: ['rate', 'graph', 'points', 'intercept', 'equation', 'interpret', 'compare', 'linear'], tags: [] },
  /* practice: g8 (keep this line; add this grade's skills directly above it) */
  { id: 'g9-true', module: 'g9-equations', file: 'true', order: 1, title: 'Is it true?', blurb: '8 + 4 = □ + 5; is x = 3 a solution?', grade: '9', icon: '⚖️', ixl: '', claims: ['equal', 'justify'], tags: ['equals-as-answer'] },
  { id: 'g9-onestep', module: 'g9-equations', file: 'onestep', order: 2, title: 'One-step equations', blurb: 'x + 9 = 4, −4x = 20, x/3 = 5', grade: '9', icon: '1️⃣', ixl: '', claims: ['inverse'], tags: ['same-op-not-inverse', 'divide-wrong', 'neg-coefficient'] },
  { id: 'g9-twostep', module: 'g9-equations', file: 'twostep', order: 3, title: 'Two-step equations', blurb: '3x + 4 = 19, x/4 − 2 = 3', grade: '9', icon: '2️⃣', ixl: '', claims: ['inverse'], tags: ['same-op-not-inverse', 'one-side-only', 'divide-wrong', 'neg-coefficient'] },
  { id: 'g9-like', module: 'g9-equations', file: 'like', order: 4, title: 'Combine like terms, then solve', blurb: '5x + 3 − 2x = 18', grade: '9', icon: '🧩', ixl: '', claims: ['like'], tags: ['combine-unlike'] },
  { id: 'g9-dist', module: 'g9-equations', file: 'dist', order: 5, title: 'Distribute, then solve', blurb: '3(x − 2) = 12', grade: '9', icon: '📦', ixl: '', claims: ['distribute', 'flexible'], tags: ['distribute-first-only'] },
  { id: 'g9-both', module: 'g9-equations', file: 'both', order: 6, title: 'x on both sides', blurb: '7x − 4 = 3x + 12', grade: '9', icon: '↔️', ixl: '', claims: ['both'], tags: ['sign-drop-moving', 'neg-coefficient'] },
  { id: 'g9-special', module: 'g9-equations', file: 'special', order: 7, title: 'One, none or every number', blurb: '2x + 1 = 2x + 5 has no solution', grade: '9', icon: '♾️', ixl: '', claims: ['special'], tags: ['no-solution-as-zero', 'special-mixup'] },
  { id: 'g9-context', module: 'g9-equations', file: 'context', order: 8, title: 'Equations from situations', blurb: 'Taxi fares, savings, phone plans', grade: '9', icon: '🚕', ixl: '', claims: ['apply'], tags: ['wrong-model'] },
  { id: 'g9-fix', module: 'g9-equations', file: 'fix', order: 9, title: 'Find and fix the mistake', blurb: 'Which line is wrong, and why?', grade: '9', icon: '🔍', ixl: '', claims: ['justify'], tags: ['sign-drop-moving', 'distribute-first-only', 'one-side-only', 'neg-coefficient', 'same-op-not-inverse'] },
  { id: 'g9-equations', module: 'g9-equations', file: 'mixed', order: 10, title: 'Mixed review', blurb: 'Everything together, getting harder', grade: '9', icon: '🎯', ixl: '', claims: ['inverse', 'like', 'distribute', 'both', 'special', 'apply', 'justify'], tags: [] },
  /* practice: g9 (keep this line; add this grade's skills directly above it) */
  { id: 'trig-similar', module: 'g10-trig', file: 'similar', order: 1, title: 'Similar right triangles', blurb: 'Scale factor: 4 → 10, so 6 → 15', grade: '10', icon: '🔍', ixl: '', claims: ['similar'], tags: ['additive-scale'] },
  { id: 'trig-label', module: 'g10-trig', file: 'label', order: 2, title: 'Opposite, adjacent, hypotenuse', blurb: 'Name the sides from the angle, any way up', grade: '10', icon: '🏷️', ixl: '', claims: ['labels'], tags: ['opp-adj-swap', 'hyp-misidentified'] },
  { id: 'trig-ratio', module: 'g10-trig', file: 'ratio', order: 3, title: 'sin, cos and tan as ratios', blurb: 'sin θ = 5/13', grade: '10', icon: '➗', ixl: '', claims: ['ratios'], tags: ['opp-adj-swap', 'ratio-inverted', 'hyp-misidentified'] },
  { id: 'trig-same', module: 'g10-trig', file: 'same', order: 4, title: 'Same angle, same ratio', blurb: 'Similar triangles; sin 28° = cos 62°', grade: '10', icon: '🔁', ixl: '', claims: ['constant', 'complement'], tags: ['size-dependent', 'additive-scale', 'opp-adj-swap', 'sin-as-variable'] },
  { id: 'trig-side-top', module: 'g10-trig', file: 'side', order: 5, title: 'Find a side: x on top', blurb: 'sin 40° = x ÷ 12', grade: '10', icon: '📏', ixl: '', claims: ['side'], tags: ['opp-adj-swap', 'hyp-misidentified', 'solve-algebra-flip', 'calculator-mode'] },
  { id: 'trig-side-bottom', module: 'g10-trig', file: 'sideb', order: 6, title: 'Find a side: x underneath', blurb: 'sin 35° = 9 ÷ x', grade: '10', icon: '📐', ixl: '', claims: ['side'], tags: ['solve-algebra-flip', 'opp-adj-swap', 'hyp-misidentified', 'calculator-mode'] },
  { id: 'trig-angle', module: 'g10-trig', file: 'angle', order: 7, title: 'Find an angle', blurb: 'θ = sin⁻¹(0.7) ≈ 44°', grade: '10', icon: '📐', ixl: '', claims: ['angle'], tags: ['inverse-misuse', 'opp-adj-swap'] },
  { id: 'trig-method', module: 'g10-trig', file: 'method', order: 8, title: 'Which ratio? Which method?', blurb: 'sin, cos, tan, an inverse or Pythagoras', grade: '10', icon: '🧭', ixl: '', claims: ['flexible', 'apply'], tags: ['opp-adj-swap', 'hyp-misidentified', 'inverse-misuse'] },
  { id: 'g10-trig', module: 'g10-trig', file: 'mixed', order: 9, title: 'Mixed review: solve the triangle', blurb: 'Everything together, with elevation and depression', grade: '10', icon: '🎯', ixl: '', claims: ['similar', 'side', 'angle', 'flexible', 'apply'], tags: [] },
  /* practice: g10 (keep this line; add this grade's skills directly above it) */
  { id: 'rg-inverse', module: 'g10-rat-graphs', file: 'inverse', order: 1, title: 'Inverse variation', blurb: 'x · y stays the same: double x, halve y', grade: '10', icon: '▭', ixl: '', claims: ['inverse'], tags: ['inverse-as-linear-decrease'] },
  { id: 'rg-behaviour', module: 'g10-rat-graphs', file: 'behaviour', order: 2, title: 'Read a zoom table', blurb: 'As x → 3, y grows without bound', grade: '10', icon: '🔎', ixl: '', claims: ['behaviour'], tags: ['asymptote-as-wall', 'k-as-h', 'reflect-missed', 'hole-as-asymptote'] },
  { id: 'rg-asym', module: 'g10-rat-graphs', file: 'asym', order: 3, title: 'Asymptotes from the equation', blurb: 'y = 3/(x + 2) − 1: x = −2 and y = −1', grade: '10', icon: '┆', ixl: '', claims: ['asymptotes'], tags: ['h-sign-flip', 'k-as-h'] },
  { id: 'rg-transform', module: 'g10-rat-graphs', file: 'transform', order: 4, title: 'Match the sliders', blurb: 'From y = 1/x: reflect, stretch, shift', grade: '10', icon: '🎚️', ixl: '', claims: ['transform'], tags: ['h-sign-flip', 'k-as-h', 'reflect-missed'] },
  { id: 'rg-domain', module: 'g10-rat-graphs', file: 'domain', order: 5, title: 'Domain and range', blurb: 'Every x except h, every y except k', grade: '10', icon: '↔️', ixl: '', claims: ['features'], tags: ['range-all-reals', 'h-sign-flip', 'k-as-h', 'asymptote-as-wall'] },
  { id: 'rg-intercepts', module: 'g10-rat-graphs', file: 'intercepts', order: 6, title: 'Intercepts', blurb: 'Put x = 0, then y = 0', grade: '10', icon: '✚', ixl: '', claims: ['features'], tags: ['h-sign-flip'] },
  { id: 'rg-holes', module: 'g10-rat-graphs', file: 'holes', order: 7, title: 'Hole or asymptote?', blurb: 'A cancelled factor leaves an open circle', grade: '10', icon: '⭕', ixl: '', claims: ['holes'], tags: ['hole-as-asymptote', 'asymptote-as-hole', 'range-all-reals'] },
  { id: 'rg-sketch', module: 'g10-rat-graphs', file: 'sketch', order: 8, title: 'Which graph?', blurb: 'Sketch from the equation: asymptotes, then branches', grade: '10', icon: '✏️', ixl: '', claims: ['transform', 'asymptotes'], tags: ['h-sign-flip', 'k-as-h', 'reflect-missed'] },
  { id: 'rg-context', module: 'g10-rat-graphs', file: 'context', order: 9, title: 'Rational functions in context', blurb: 'Average cost, sharing, travel time', grade: '10', icon: '🧾', ixl: '', claims: ['apply'], tags: ['context-domain', 'k-as-h', 'inverse-as-linear-decrease'] },
  { id: 'g10-rat-graphs', module: 'g10-rat-graphs', file: 'mixed', order: 10, title: 'Mixed review: rational graphs', blurb: 'Everything together, and graphs that cross their asymptote', grade: '10', icon: '🎯', ixl: '', claims: ['inverse', 'behaviour', 'asymptotes', 'transform', 'features', 'holes', 'apply'], tags: ['asymptote-never-touches'] },
  /* practice: g10-rat-graphs (keep this line; add this module's skills directly above it) */
  { id: 'rx-excluded', module: 'g10-rat-expr', file: 'excluded', order: 1, title: 'Excluded values', blurb: 'Factor the bottom first: x² − x − 12 → x ≠ 4, −3', grade: '10', icon: '🚫', ixl: '', claims: ['excluded'], tags: ['excluded-numerator', 'excluded-dropped'] },
  { id: 'rx-factor', module: 'g10-rat-expr', file: 'factor', order: 2, title: 'Factor or term?', blurb: '(x + 3)/(x + 5) is not 3/5: check with x = 2', grade: '10', icon: '🔍', ixl: '', claims: ['factor'], tags: ['cancel-terms', 'cancel-partial', 'cancel-to-zero', 'opposite-not-seen'] },
  { id: 'rx-simplify', module: 'g10-rat-expr', file: 'simplify', order: 3, title: 'Simplify by factoring', blurb: 'Divide out whole factors, opposites give −1', grade: '10', icon: '✂️', ixl: '', claims: ['simplify', 'excluded'], tags: ['cancel-terms', 'cancel-partial', 'cancel-to-zero', 'opposite-not-seen'] },
  { id: 'rx-multiply', module: 'g10-rat-expr', file: 'multiply', order: 4, title: 'Multiply', blurb: 'Factor everything, divide out, then multiply', grade: '10', icon: '✖️', ixl: '', claims: ['muldiv'], tags: ['cancel-terms', 'opposite-not-seen'] },
  { id: 'rx-divide', module: 'g10-rat-expr', file: 'divide', order: 5, title: 'Divide', blurb: 'Flip the second; its top is excluded too', grade: '10', icon: '➗', ixl: '', claims: ['muldiv', 'excluded'], tags: ['divide-no-reciprocal', 'excluded-dropped'] },
  { id: 'rx-same', module: 'g10-rat-expr', file: 'same', order: 6, title: 'Same denominator', blurb: '2/x + 5/x = 7/x; bracket what you subtract', grade: '10', icon: '🟰', ixl: '', claims: ['addsub'], tags: ['add-across', 'subtract-sign'] },
  { id: 'rx-lcd', module: 'g10-rat-expr', file: 'lcd', order: 7, title: 'The LCD', blurb: 'A union of factors, not the product', grade: '10', icon: '🧩', ixl: '', claims: ['lcd'], tags: ['lcd-product-only'] },
  { id: 'rx-unlike', module: 'g10-rat-expr', file: 'unlike', order: 8, title: 'Unlike denominators', blurb: '2/(x − 1) + 3/(x + 2) = (5x + 1)/((x − 1)(x + 2))', grade: '10', icon: '➕', ixl: '', claims: ['lcd', 'addsub'], tags: ['add-across', 'subtract-sign', 'lcd-product-only'] },
  { id: 'rx-complex', module: 'g10-rat-expr', file: 'complex', order: 9, title: 'Complex fractions', blurb: 'Multiply by the LCD, or divide', grade: '10', icon: '🧱', ixl: '', claims: ['complex', 'flexible'], tags: ['divide-no-reciprocal'] },
  { id: 'rx-fix', module: 'g10-rat-expr', file: 'fix', order: 10, title: 'Find the error', blurb: 'Spot the mistake; x + 3 + 1/(x + 2) forms', grade: '10', icon: '🕵️', ixl: '', claims: ['factor', 'addsub', 'simplify'], tags: ['cancel-terms', 'subtract-sign', 'add-across', 'cancel-partial'] },
  { id: 'g10-rat-expr', module: 'g10-rat-expr', file: 'mixed', order: 11, title: 'Mixed review: rational expressions', blurb: 'Everything together, chosen for you', grade: '10', icon: '🎯', ixl: '', claims: ['excluded', 'simplify', 'muldiv', 'addsub', 'lcd', 'complex'], tags: [] },
  /* practice: g10-rat-expr (keep this line; add this module's skills directly above it) */
  { id: 'rq-check', module: 'g10-rat-eq', file: 'check', order: 1, title: 'Is it a solution?', blurb: 'Substitute into both sides, excluded values included', grade: '10', icon: '🔍', ixl: '', claims: ['solution', 'excluded'], tags: ['extraneous-kept', 'valid-rejected', 'excluded-missed'] },
  { id: 'rq-excluded', module: 'g10-rat-eq', file: 'excluded', order: 2, title: 'Excluded values', blurb: 'Every denominator, on both sides: x ≠ 3, x ≠ −2', grade: '10', icon: '🚫', ixl: '', claims: ['excluded'], tags: ['excluded-missed'] },
  { id: 'rq-prop', module: 'g10-rat-eq', file: 'prop', order: 3, title: 'Proportions', blurb: '3/x = 6/(x + 2): cross-multiplying is multiplying by both denominators', grade: '10', icon: '⚖️', ixl: '', claims: ['proportion', 'flexible'], tags: ['cross-multiply-misuse'] },
  { id: 'rq-lcd', module: 'g10-rat-eq', file: 'lcd', order: 4, title: 'Multiply every term by the LCD', blurb: '2/(x + 1) + 1 = 5/(x + 1)', grade: '10', icon: '✖️', ixl: '', claims: ['lcd'], tags: ['lcd-partial'] },
  { id: 'rq-quad', module: 'g10-rat-eq', file: 'quad', order: 5, title: 'Quadratic results: check every candidate', blurb: 'x = 3 or x = −6: keep one, reject one', grade: '10', icon: '🔢', ixl: '', claims: ['lcd', 'extraneous'], tags: ['extraneous-kept', 'valid-rejected'] },
  { id: 'rq-extra', module: 'g10-rat-eq', file: 'extra', order: 6, title: 'Extraneous solutions', blurb: 'Which one, why it appears, and what the graph shows', grade: '10', icon: '🕳️', ixl: '', claims: ['extraneous', 'graph'], tags: ['extraneous-kept', 'valid-rejected', 'extraneous-as-slip', 'intersection-y'] },
  { id: 'rq-graph', module: 'g10-rat-eq', file: 'graph', order: 7, title: 'Solve with a graph', blurb: 'The x-coordinate where the graphs meet', grade: '10', icon: '📈', ixl: '', claims: ['graph'], tags: ['intersection-y', 'extraneous-kept'] },
  { id: 'rq-work', module: 'g10-rat-eq', file: 'work', order: 8, title: 'Work and rate problems', blurb: '3 h and 6 h together: 1/3 + 1/6 = 1/t', grade: '10', icon: '🚰', ixl: '', claims: ['rates', 'apply'], tags: ['work-times-add'] },
  { id: 'rq-travel', module: 'g10-rat-eq', file: 'travel', order: 9, title: 'Speed, current and shared cost', blurb: 'A dhow on a current; sharing a minibus', grade: '10', icon: '⛵', ixl: '', claims: ['apply'], tags: ['context-reject'] },
  { id: 'rq-fix', module: 'g10-rat-eq', file: 'fix', order: 10, title: 'Find the error', blurb: 'Expression or equation? Which line is wrong?', grade: '10', icon: '🔎', ixl: '', claims: ['lcd', 'extraneous', 'proportion', 'rates'], tags: ['expression-vs-equation', 'lcd-partial', 'extraneous-kept', 'cross-multiply-misuse', 'work-times-add'] },
  { id: 'g10-rat-eq', module: 'g10-rat-eq', file: 'mixed', order: 11, title: 'Mixed review: rational equations', blurb: 'Everything together, getting harder', grade: '10', icon: '🎯', ixl: '', claims: ['solution', 'excluded', 'lcd', 'extraneous', 'proportion', 'graph', 'rates', 'apply'], tags: [] },
  /* practice: g10-rat-eq (keep this line; add this module's skills directly above it) */
];
window.G23_PV = '20261205h';
