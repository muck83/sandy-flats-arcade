/* Built Grade 2-3 modules (the full plan of 43 is in curriculum/grade2-3/curriculum-map.json).
   To publish a module, add one line here: the teacher library, the student pages and the report read this list.
   next: the skill the report suggests for students who are secure. */
/* after: the built skills that come before this one (evidence carries forward from them) */
window.G23_BUILT = [
  { id: 'pv-bundle', title: 'Bundles of ten, bundles of a hundred', strand: 'Place value', grade: '2', standard: '2.NBT.1', icon: '📦', next: 'add-2d' },
  { id: 'add-2d', after: ['pv-bundle'], title: 'Adding two-digit numbers', strand: 'Addition', grade: '2', standard: '2.NBT.5', icon: '➕', next: 'sub-1000' },
  { id: 'sub-1000', after: ['pv-bundle', 'add-2d'], title: 'Subtracting within 1,000', strand: 'Subtraction', grade: '3', standard: '3.NBT.2', icon: '➖', next: 'mass-volume' },
  { id: 'mass-volume', after: ['sub-1000'], title: 'Weight and capacity: kilograms and litres', strand: 'Measurement', grade: '3', standard: '3.MD.2', icon: '⚖️', next: 'md-groups' },
  { id: 'md-groups', after: ['add-2d'], title: 'Equal groups and arrays', strand: 'Multiplication', grade: '3', standard: '3.OA.1', icon: '🟦', next: 'md-share' },
  { id: 'md-share', after: ['md-groups'], title: 'Sharing and grouping: what division means', strand: 'Division', grade: '3', standard: '3.OA.2', icon: '🍽️', next: 'md-related' },
  { id: 'md-related', after: ['md-share'], title: 'Multiplication and division are partners', strand: 'Multiplication and division', grade: '3', standard: '3.OA.6', icon: '🔁', next: 'md-properties' },
  { id: 'md-properties', after: ['md-groups'], title: 'Shortcuts that always work', strand: 'Multiplication and division', grade: '3', standard: '3.OA.5', icon: '🔀', next: 'md-facts' },
  { id: 'md-facts', after: ['md-properties', 'md-related'], title: 'Times tables through strategies', strand: 'Multiplication and division', grade: '3', standard: '3.OA.7', icon: '✖️', next: 'md-tens' },
  { id: 'md-tens', after: ['md-facts', 'pv-bundle'], title: 'Multiplying by tens', strand: 'Multiplication and division', grade: '3', standard: '3.NBT.3', icon: '🔟', next: 'md-stories' },
  { id: 'md-stories', after: ['md-related'], title: 'Multiplication and division stories', strand: 'Multiplication and division', grade: '3', standard: '3.OA.3', icon: '🎟️', next: 'md-twostep' },
  { id: 'md-patterns', after: ['md-facts'], title: 'Patterns in tables', strand: 'Multiplication and division', grade: '3', standard: '3.OA.9', icon: '🔢' },
  { id: 'as-stories', after: ['add-2d', 'sub-1000'], title: 'Story problems with bar models', strand: 'Addition and subtraction', grade: '2', standard: '2.OA.1', icon: '📊', next: 'md-twostep' },
  { id: 'md-twostep', after: ['md-stories', 'sub-1000'], title: 'Two-step problems and is it reasonable?', strand: 'Multiplication and division', grade: '3', standard: '3.OA.8', icon: '🧺', next: 'md-patterns' },
  { id: 'pv-round', after: ['pv-bundle'], title: 'Nearest ten, nearest hundred', strand: 'Place value', grade: '3', standard: '3.NBT.1', icon: '🎯', next: 'sub-1000' },
  { id: 'me-money', after: ['add-2d', 'sub-1000'], title: 'Coins and bills', strand: 'Measurement', grade: '2', standard: '2.MD.8', icon: '🪙', next: 'me-financial' },
  { id: 'me-financial', after: ['me-money'], title: 'Earning, spending and saving', strand: 'Measurement', grade: '3', standard: 'Financial literacy (extension)', icon: '🫙' },
  { id: 'me-length', after: ['as-facts20'], title: 'Measuring length', strand: 'Measurement', grade: '2', standard: '2.MD.1', icon: '📏', next: 'me-length-stories' },
  { id: 'me-length-stories', after: ['me-length', 'add-2d'], title: 'Length on the number line', strand: 'Measurement', grade: '2', standard: '2.MD.5', icon: '🎀', next: 'da-lineplots' },
  { id: 'as-equal', after: ['add-2d', 'sub-1000'], title: 'The equal sign means balance', strand: 'Addition and subtraction', grade: '3', standard: '2.OA.1', icon: '⚖️', next: 'as-stories' },
  { id: 'fr-shares', after: ['md-groups'], title: 'Fair shares', strand: 'Fractions', grade: '3', standard: '3.G.2', icon: '🫓', next: 'fr-unit' },
  { id: 'fr-unit', after: ['fr-shares'], title: 'Unit fractions build fractions', strand: 'Fractions', grade: '3', standard: '3.NF.1', icon: '🍰', next: 'fr-line' },
  { id: 'fr-line', after: ['fr-unit'], title: 'Fractions live on the number line', strand: 'Fractions', grade: '3', standard: '3.NF.2', icon: '📍', next: 'fr-equiv' },
  { id: 'fr-equiv', after: ['fr-line'], title: 'Same amount, different names', strand: 'Fractions', grade: '3', standard: '3.NF.3', icon: '🟰', next: 'fr-compare' },
  { id: 'fr-compare', after: ['fr-equiv'], title: 'Comparing fractions', strand: 'Fractions', grade: '3', standard: '3.NF.3d', icon: '🍕' }];
