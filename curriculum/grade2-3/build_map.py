"""Builds curriculum-map.json and CURRICULUM-MAP.md for the Grade 2-3 continuum from the module list below.
Run: python3 curriculum/grade2-3/build_map.py"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))

STRANDS = {
  'PV': 'Place value and number sense',
  'AS': 'Addition and subtraction',
  'MD': 'Multiplication and division',
  'FR': 'Fractions',
  'ME': 'Measurement, time and money',
  'DA': 'Data',
  'GE': 'Geometry, area and perimeter',
}

# id, strand, title, grade, standards, objective, prereqs, misconceptions, manipulatives, coverage (skill types the module must cover), minutes
M = [
 # ---------------- place value ----------------
 ('pv-bundle', 'PV', 'Bundles of ten, bundles of a hundred', '2', ['2.NBT.1'],
  'Understand that the digits of a three-digit number count hundreds, tens and ones, and that 10 ones make a ten and 10 tens make a hundred.',
  [], ['Reads 305 as "thirty-five" because the zero "is nothing".', 'Thinks the digit 4 in 247 is worth 4, whatever its place.', 'Believes 10 tens is a bigger amount than 1 hundred.'],
  ['base-ten', 'place-chart'], ['place value models', 'value of a digit', 'regrouping tens and hundreds', 'zero as a placeholder'], 25),
 ('pv-forms', 'PV', 'One number, many names', '2', ['2.NBT.3'],
  'Read and write numbers to 1000 in numerals, words and expanded form, and move between them.',
  ['pv-bundle'], ['Writes three hundred six as 3006.', 'Writes 400 + 7 as 47.', 'Thinks expanded form must list every place, including "+ 0".'],
  ['place-chart', 'base-ten', 'number-cards'], ['standard, word and expanded form', 'numbers to 1000 from models, extending to ten thousands', 'unusual expansions (e.g. 23 tens 4 ones)', 'place value word problems', 'Roman numerals I, V, X (optional)'], 25),
 ('pv-skip', 'PV', 'Counting in jumps', '2', ['2.NBT.2'],
  'Count within 1000 and skip-count by 5s, 10s and 100s from any starting number, seeing the pattern in the digits.',
  ['pv-bundle'], ['Loses the hundreds when crossing a hundred (…, 380, 390, 300).', 'Thinks skip-counting by 10 only works from multiples of 10.'],
  ['number-line', 'hundred-chart'], ['counting forward and back', 'skip-counting by 2, 5, 10, 100', 'missing numbers in sequences', 'crossing hundreds', 'numbers on number lines to 1000'], 20),
 ('pv-compare', 'PV', 'Which is greater?', '2', ['2.NBT.4'],
  'Compare three-digit numbers by comparing hundreds, then tens, then ones, and record with >, = and <.',
  ['pv-forms'], ['Compares the first digits only, even when numbers have different lengths.', 'Thinks the number with the biggest digit anywhere is bigger (199 > 201).', 'Reverses the inequality symbol.'],
  ['base-ten', 'number-line', 'place-chart'], ['compare with models', 'compare with symbols', 'order three or more numbers', 'greatest and least numbers from digits'], 20),
 ('pv-plus10', 'PV', 'Ten more, a hundred less', '2', ['2.NBT.8'],
  'Mentally add or subtract 10 or 100 to a number from 100 to 900 by changing one digit, and explain why only that digit changes.',
  ['pv-skip'], ['Changes the ones digit when adding 10.', 'Gets stuck when the tens digit is 9 (395 + 10).'],
  ['base-ten', 'hundred-chart'], ['10 or 100 more or less', 'input-output tables with +10 and +100', 'regrouping across a place'], 15),
 ('pv-odd-even', 'PV', 'Partners and leftovers: odd and even', '2', ['2.OA.3'],
  'Decide whether a group of up to 20 objects is odd or even by pairing, and write an even number as a sum of two equal addends.',
  ['as-facts20'], ['Thinks a number is even if it is "big" or "round".', 'Judges a two-digit number by its tens digit.'],
  ['counters', 'ten-frame'], ['odd or even from pictures', 'pairs and doubles', 'even numbers as doubles', 'odd and even patterns'], 20),
 ('pv-round', 'PV', 'Nearest ten, nearest hundred', '2–3', ['3.NBT.1'],
  'Round whole numbers to the nearest 10 or 100 by finding the two benchmarks a number lies between on a number line, and use rounding or compatible numbers to estimate sums and differences.',
  ['pv-compare', 'pv-skip'], ['Rounds 347 to the nearest hundred as 350.', 'Always rounds down because the number "goes back".', 'Is unsure what happens at the halfway number.'],
  ['number-line', 'base-ten'], ['round to the nearest 10', 'round to the nearest 100', 'numbers that round to a given number', 'estimate sums and differences by rounding', 'estimate with compatible numbers', 'estimate to compare'], 25),

 # ---------------- addition and subtraction ----------------
 ('as-facts20', 'AS', 'Make ten, doubles and fact partners', '2', ['2.OA.2'],
  'Add and subtract within 20 fluently using strategies (make ten, doubles, near doubles, think-addition) and know how addition and subtraction facts are related.',
  [], ['Counts on one at a time for every fact.', 'Thinks 8 − 5 and 5 − 8 are the same.', 'Does not see that 7 + 6 and 13 − 6 are the same fact.'],
  ['ten-frame', 'counters', 'number-line'], ['addition facts within 20', 'subtraction facts within 20', 'make ten', 'doubles and near doubles', 'fact families', 'missing addends', 'adding three or more one-digit numbers', 'addition and subtraction rules in tables'], 30),
 ('as-within100', 'AS', 'Add and subtract within 100', '2', ['2.NBT.5', '2.NBT.9'],
  'Add and subtract two-digit numbers using place value, open number lines and properties, and explain why the strategy works.',
  ['as-facts20', 'pv-bundle'], ['Adds the tens and the ones but forgets to regroup 10 ones.', 'Subtracts the smaller digit from the larger in each place (52 − 27 = 35).', 'Writes the jumps on a number line but loses track of the total.'],
  ['base-ten', 'number-line', 'place-chart'], ['add two-digit numbers with and without regrouping', 'subtract two-digit numbers with and without regrouping', 'strategies: jumps, compensation, split tens and ones', 'missing numbers', 'explain a strategy'], 30),
 ('as-many', 'AS', 'Adding a list of numbers', '2', ['2.NBT.6'],
  'Add up to four two-digit numbers, choosing an order that makes friendly tens.',
  ['as-within100'], ['Thinks numbers must be added in the order given.', 'Loses a regrouped ten when adding several columns.'],
  ['base-ten', 'number-cards'], ['add three or four two-digit numbers', 'grouping to make tens', 'commutative and associative properties'], 15),
 ('as-models1000', 'AS', 'Regrouping within 1000 with models', '2', ['2.NBT.7', '2.NBT.9'],
  'Add and subtract within 1000 using base-ten models and drawings, composing or decomposing tens and hundreds when needed.',
  ['as-within100', 'pv-forms'], ['Regroups in the wrong place (moves a ten to the hundreds).', 'Cannot subtract across zeros (400 − 162).', 'Adds hundreds to tens.'],
  ['base-ten', 'place-chart', 'number-line'], ['add three-digit numbers with models', 'subtract three-digit numbers with models', 'regrouping hundreds and tens', 'subtracting across zeros', 'explain regrouping'], 30),
 ('as-algorithm', 'AS', 'Fast and accurate: the column method', '3', ['3.NBT.2', '3.OA.8'],
  'Add and subtract within 1000 fluently with written methods connected to the models, and check answers by estimating.',
  ['as-models1000', 'pv-round'], ['Writes the regrouped 1 but never adds it.', 'Lines up digits from the left.', 'Accepts an answer far from the estimate.'],
  ['place-chart', 'base-ten'], ['add within 1000 with the column method', 'subtract within 1000 with the column method', 'estimate to check', 'find the error in a worked solution', 'missing digits', 'extension: four- and five-digit numbers'], 30),
 ('as-stories', 'AS', 'Story problems with bar models', '2', ['2.OA.1'],
  'Solve one- and two-step addition and subtraction problems within 100 (join, separate, part-part-whole and compare, with the unknown in any position) using bar models and equations.',
  ['as-facts20'], ['Picks the operation from key words ("more" means add).', 'Always puts the unknown at the end.', 'Treats a compare problem as part-part-whole.'],
  ['bar-model', 'number-line', 'counters'], ['add-to and take-from problems', 'put-together and take-apart problems', 'compare problems', 'unknowns in every position', 'two-step problems', 'write an equation for a story'], 30),

 ('as-equal', 'AS', 'The equal sign means balance', '2–3', ['2.OA.1', '1.OA.7', '3.OA.4'],
  'Understand = as "the same amount as", decide whether equations are true, balance equations with expressions on both sides, and find the unknown number anywhere in an equation.',
  ['as-facts20'], ['Reads = as "the answer comes next" (8 + 4 = __ + 5 answered as 12).', 'Thinks 7 = 3 + 4 is written backwards.', 'Chooses + or − from habit instead of checking both sides.'],
  ['balance', 'number-cards'], ['true or false equations', 'balance equations', 'complete the number sentence', 'which sign makes it true?', 'inequalities with sums and differences', 'unknowns in any position'], 25),

 # ---------------- multiplication and division ----------------
 ('md-groups', 'MD', 'Equal groups and arrays', '2–3', ['2.OA.4', '2.G.2', '3.OA.1'],
  'Describe a total as a number of equal groups or rows, build arrays, and write it as repeated addition and then as a multiplication (5 × 3 means 5 groups of 3).',
  ['as-facts20', 'pv-skip'], ['Counts every object instead of using the groups.', 'Thinks groups need not be equal.', 'Reads 5 × 3 as "5 plus 3".'],
  ['array', 'counters', 'number-line'], ['equal groups', 'arrays with rows and columns', 'repeated addition', 'write a multiplication sentence', 'partition a rectangle into rows and columns'], 25),
 ('md-share', 'MD', 'Sharing and grouping: what division means', '3', ['3.OA.2'],
  'Interpret division as sharing equally (how many in each group?) or grouping (how many groups?), and model both.',
  ['md-groups'], ['Thinks division always means sharing.', 'Shares unequally and does not notice.', 'Thinks 12 ÷ 3 and 3 ÷ 12 are the same.'],
  ['counters', 'array', 'number-line'], ['divide by sharing', 'divide by grouping', 'division with arrays', 'write a division sentence'], 25),
 ('md-related', 'MD', 'Multiplication and division are partners', '3', ['3.OA.6', '3.OA.4'],
  'Understand division as an unknown-factor problem and find the unknown in any position of a multiplication or division equation.',
  ['md-share'], ['Cannot find the unknown when it is not the answer (4 × ? = 28).', 'Thinks fact families only go one way.'],
  ['array', 'fact-triangle'], ['fact families', 'missing factors', 'unknowns in any position', 'division as an unknown factor'], 20),
 ('md-properties', 'MD', 'Shortcuts that always work', '3', ['3.OA.5'],
  'Use the commutative, associative and distributive properties to multiply, for example 7 × 8 as 7 × 5 + 7 × 3, and multiplying by 1 and 0.',
  ['md-groups'], ['Thinks 3 × 0 = 3.', 'Splits both factors when using the distributive property.', 'Does not believe 4 × 6 and 6 × 4 are equal until both are counted.'],
  ['array', 'area-grid'], ['commutative property', 'associative property', 'distributive property with arrays', 'multiply by 0 and 1'], 25),
 ('md-facts', 'MD', 'Times tables through strategies', '3', ['3.OA.7'],
  'Multiply and divide within 100 fluently, using known facts and properties (doubling, adding a group, using fives and tens) until the products are known.',
  ['md-properties', 'md-related'], ['Memorises without strategies and has no way to recover a forgotten fact.', 'Confuses 6 × 8 and 6 + 8.'],
  ['array', 'times-table', 'number-line'], ['multiplication facts to 10 × 10, extending to 12 × 12', 'division facts to 10, extending to 12', 'strategies from known facts', 'patterns in the times table'], 35),
 ('md-tens', 'MD', 'Multiplying by tens', '3', ['3.NBT.3'],
  'Multiply one-digit numbers by multiples of 10 (such as 4 × 60) using place value and properties.',
  ['md-facts', 'pv-bundle'], ['Thinks you "just add a zero" without knowing why, and so fails on 5 × 60.', 'Writes 4 × 60 = 24.'],
  ['base-ten', 'array'], ['multiply by multiples of 10', 'explain with tens', 'missing factor with multiples of 10'], 15),
 ('md-stories', 'MD', 'Multiplication and division stories', '3', ['3.OA.3', '3.OA.4'],
  'Solve multiplication and division word problems within 100 (equal groups, arrays, measurement) with drawings and equations that use a symbol for the unknown.',
  ['md-related'], ['Chooses the operation from key words.', 'Divides the larger number by the smaller whatever the story says.'],
  ['bar-model', 'array', 'counters'], ['equal-group problems', 'array problems', 'division word problems', 'strip models', 'write an equation with an unknown', 'extension: times as many'], 25),
 ('md-twostep', 'MD', 'Two-step problems and is it reasonable?', '3', ['3.OA.8'],
  'Solve two-step problems with all four operations, write equations with a letter for the unknown, and judge reasonableness with estimation.',
  ['md-stories', 'as-algorithm'], ['Solves only the first step.', 'Uses all the numbers in the story whether needed or not.', 'Does not check against an estimate.'],
  ['bar-model', 'number-line'], ['two-step word problems', 'letter for the unknown', 'estimate to judge reasonableness', 'which question does this equation answer?'], 30),
 ('md-patterns', 'MD', 'Patterns in tables', '3', ['3.OA.9'],
  'Find and explain arithmetic patterns in addition and multiplication tables and in sequences (for example, why 4 times a number is always even).',
  ['md-facts'], ['Describes a pattern without explaining why it happens.', 'Assumes a pattern seen in three cases is always true.'],
  ['times-table', 'hundred-chart'], ['patterns in the addition table', 'patterns in the times table', 'odd and even patterns in sums and products', 'square numbers', 'input-output rules', 'explain a pattern using properties'], 20),

 ('md-area-model', 'MD', 'Multiplying bigger numbers with area models', '3', ['3.NBT.3', '3.OA.5', '4.NBT.5'],
  'Multiply a one-digit number by a two-digit number by splitting it into tens and ones in an area model, then record the partial products.',
  ['md-tens', 'md-properties'], ['Multiplies only the tens or only the ones.', 'Writes 4 × 23 as 4 × 2 and 4 × 3 = 812.', 'Forgets to add the partial products.'],
  ['area-grid', 'base-ten'], ['teen numbers with grids', 'area models', 'partial products', 'multiply three numbers', 'word problems'], 25),

 # ---------------- fractions ----------------
 ('fr-shares', 'FR', 'Fair shares', '2–3', ['2.G.3', '3.G.2'],
  'Partition circles and rectangles into equal shares (halves, thirds, fourths, sixths, eighths), describe each share, and see that equal shares of the same whole need not look alike.',
  ['md-groups'], ['Accepts unequal parts as halves.', 'Thinks more pieces means bigger pieces.', 'Thinks equal shares must be the same shape.'],
  ['fraction-model', 'shape-cutter'], ['equal and unequal parts', 'halves, thirds and fourths', 'name the share', 'same share, different shapes'], 20),
 ('fr-unit', 'FR', 'Unit fractions build fractions', '3', ['3.NF.1'],
  'Understand 1/b as one part of a whole cut into b equal parts, and a/b as a parts of size 1/b.',
  ['fr-shares'], ['Thinks 1/8 is bigger than 1/4 because 8 is bigger than 4.', 'Counts parts without checking they are equal.', 'Reads the fraction as two separate whole numbers.'],
  ['fraction-model', 'fraction-strips'], ['unit fractions', 'fractions from models', 'shade a fraction', 'fractions of a group', 'fractions greater than one and mixed-number models', 'decompose into unit fractions', 'fraction word problems'], 30),
 ('fr-line', 'FR', 'Fractions live on the number line', '3', ['3.NF.2'],
  'Place fractions on a number line by cutting the interval from 0 to 1 into equal parts, and see a/b as a jumps of 1/b.',
  ['fr-unit'], ['Counts tick marks instead of spaces.', 'Labels the first tick after 0 as 0.', 'Thinks fractions only go between 0 and 1.'],
  ['number-line', 'fraction-strips'], ['fractions on a number line', 'unit fraction jumps', 'fractions beyond 1', 'which point shows this fraction?'], 25),
 ('fr-equiv', 'FR', 'Same amount, different names', '3', ['3.NF.3a', '3.NF.3b', '3.NF.3c'],
  'Recognise and generate equivalent fractions with models and number lines, and write whole numbers as fractions (3 = 3/1, 1 = 4/4).',
  ['fr-line'], ['Thinks 2/4 is more than 1/2 because the numbers are bigger.', 'Adds the same number to the top and bottom to make an equivalent fraction.', 'Thinks 4/4 is not equal to 1.'],
  ['fraction-strips', 'number-line', 'fraction-model'], ['equivalent fractions with models', 'equivalent fractions on a number line', 'whole numbers as fractions', 'find the missing numerator or denominator', 'extension: lowest terms'], 25),
 ('fr-compare', 'FR', 'Comparing fractions', '3', ['3.NF.3d'],
  'Compare two fractions with the same numerator or the same denominator by reasoning about the size of the parts, only when they refer to the same whole.',
  ['fr-equiv'], ['Compares denominators as whole numbers (1/6 > 1/3).', 'Compares fractions of different-sized wholes.', 'Forgets that more pieces of the same size means more.'],
  ['fraction-strips', 'number-line', 'fraction-model'], ['same denominator', 'same numerator', 'compare with benchmarks', 'order fractions', 'same-whole check', 'justify a comparison'], 25),

 # ---------------- measurement, time and money ----------------
 ('me-length', 'ME', 'Measuring length', '2', ['2.MD.1', '2.MD.2', '2.MD.3', '2.MD.4'],
  'Measure and estimate lengths in inches, feet, centimetres and metres with the right tool, explain why the number of units depends on the size of the unit, and find how much longer one object is.',
  ['as-facts20'], ['Starts measuring at 1 instead of 0.', 'Thinks a bigger unit gives a bigger number.', 'Leaves gaps or overlaps between units.'],
  ['ruler', 'unit-tiles'], ['measure with inches and centimetres', 'choose the unit and tool', 'estimate length in inches, feet, yards, centimetres and metres', 'compare lengths', 'measure with two units'], 25),
 ('me-length-stories', 'ME', 'Length on the number line', '2', ['2.MD.5', '2.MD.6'],
  'Solve addition and subtraction problems about lengths within 100 and show whole numbers and sums or differences on a number line.',
  ['me-length', 'as-within100'], ['Loses the unit in the answer.', 'Places numbers on a number line with unequal spacing.'],
  ['number-line', 'ruler', 'bar-model'], ['length word problems', 'number line diagrams', 'sums and differences on a number line'], 20),
 ('me-time', 'ME', 'Telling time', '2–3', ['2.MD.7', '3.MD.1'],
  'Tell and write time from analogue and digital clocks to the nearest five minutes, then to the nearest minute, using a.m. and p.m.',
  ['pv-skip'], ['Reads the hour hand as the minutes.', 'Reads 2:45 as 3:45 because the hour hand is near 3.', 'Thinks the minute numbers are 1 to 12.'],
  ['clock'], ['tell time to the hour and half hour', 'to five minutes', 'to the minute', 'a.m. and p.m.', 'match analogue and digital', 'relate time units', 'read a calendar'], 30),
 ('me-elapsed', 'ME', 'How long did it take?', '3', ['3.MD.1'],
  'Solve problems about elapsed time in minutes, crossing the hour, using a number line or clock.',
  ['me-time', 'as-within100'], ['Subtracts times as if an hour had 100 minutes.', 'Counts from the start minute and is off by one.'],
  ['clock', 'number-line'], ['elapsed time', 'start and end times', 'time intervals across the hour', 'schedules'], 25),
 ('me-money', 'ME', 'Coins and bills', '2–3', ['2.MD.8'],
  'Count collections of coins and bills, make change, and solve word problems with dollars and cents (¢ and $).',
  ['pv-skip', 'as-within100'], ['Counts coins as one each regardless of value.', 'Writes 45¢ as $45.', 'Thinks a bigger coin is worth more.'],
  ['coins', 'number-line'], ['coin values', 'count money', 'make an amount two ways', 'least number of coins', 'enough money?', 'making change', 'price lists', 'money word problems', 'cents and dollars notation'], 30),
 ('me-mass-volume', 'ME', 'Weight, liquid volume and temperature', '3', ['3.MD.2'],
  'Estimate and measure mass and weight, liquid volume and temperature in metric and customary units, read scales and thermometers, and solve one-step problems with these measures.',
  ['md-stories'], ['Thinks bigger objects are always heavier.', 'Reads a scale by counting tick marks as ones.'],
  ['scale', 'measuring-jug'], ['choose a reasonable unit (metric and customary)', 'read a scale', 'read a thermometer (°C and °F)', 'measure liquid volume, including half and quarter cups', 'choose a measuring tool', 'one-step measurement problems'], 25),

 # ---------------- data ----------------
 ('da-graphs', 'DA', 'Picture and bar graphs', '2–3', ['2.MD.10', '3.MD.3'],
  'Make and read picture graphs and bar graphs, including scaled graphs where one picture or one square stands for several, and answer "how many more?" questions.',
  ['as-stories', 'md-groups'], ['Counts symbols, ignoring the key.', 'Reads the top of a bar between grid lines incorrectly.', 'Answers "how many more" with one of the totals.'],
  ['graph-builder'], ['tally charts and tables', 'read picture graphs', 'read bar graphs', 'make graphs from data', 'scaled graphs', 'how many more and fewer', 'circle graphs (optional)'], 30),
 ('da-lineplots', 'DA', 'Line plots from measuring', '2–3', ['2.MD.9', '3.MD.4'],
  'Measure lengths and show the data on a line plot, in whole units (Grade 2) and then to the nearest half or quarter inch once fractions on a number line are known (Grade 3, after fr-line).',
  ['me-length'], ['Spaces the plot by the data, not by equal intervals.', 'Plots one mark per value instead of per object.'],
  ['ruler', 'graph-builder', 'number-line'], ['make line plots', 'read line plots', 'measure to the nearest half and quarter inch', 'questions from a line plot'], 25),

 # ---------------- geometry, area and perimeter ----------------
 ('ge-shapes', 'GE', 'Sorting shapes by their attributes', '2–3', ['2.G.1', '3.G.1'],
  'Identify and draw shapes from attributes (sides, angles, faces), and understand that shapes in different categories share attributes (squares, rectangles and rhombuses are all quadrilaterals).',
  [], ['Thinks a square is not a rectangle.', 'Judges a shape by how it is turned (a tilted square "is a diamond").', 'Counts corners and sides inconsistently.'],
  ['shape-builder', 'geoboard'], ['name two- and three-dimensional shapes', 'polygons up to 12 sides', 'count sides, angles, faces, edges and vertices', 'quadrilateral families', 'draw shapes with given attributes', 'compose shapes'], 30),
 ('ge-area-tiles', 'GE', 'Area: how many squares cover it?', '2–3', ['3.MD.5', '3.MD.6'],
  'Understand area as the number of unit squares covering a shape with no gaps or overlaps, and measure area by counting square cm, square m, square in and square ft.',
  ['md-groups'], ['Counts the squares around the edge.', 'Leaves gaps or overlaps when tiling.', 'Thinks area and perimeter are the same.'],
  ['area-grid', 'unit-tiles'], ['area by counting unit squares', 'area with different units', 'shapes with the same area', 'tile a rectangle', 'create figures with a given area'], 25),
 ('ge-area-multiply', 'GE', 'Area by multiplying', '3', ['3.MD.7'],
  'Find the area of rectangles by multiplying side lengths, connect it to arrays and the distributive property, and find areas of shapes made of rectangles.',
  ['ge-area-tiles', 'md-properties'], ['Adds the side lengths.', 'Double-counts the overlap when splitting a composite shape.', 'Finds a missing side by subtracting.'],
  ['area-grid', 'array'], ['area of rectangles', 'missing side length', 'area and the distributive property', 'composite shapes', 'area between two rectangles', 'area word problems'], 30),
 ('ge-perimeter', 'GE', 'Perimeter: the distance around', '3', ['3.MD.8'],
  'Find perimeters of polygons, find a missing side, and compare rectangles with the same perimeter and different areas (and the reverse).',
  ['ge-area-multiply', 'as-within100'], ['Counts squares inside instead of the edge.', 'Adds only the two labelled sides of a rectangle.', 'Thinks the same perimeter means the same area.'],
  ['area-grid', 'geoboard', 'ruler'], ['perimeter of polygons', 'missing side from the perimeter', 'same perimeter, different area', 'choose area or perimeter', 'perimeter word problems'], 25),
 ('ge-lines-angles', 'GE', 'Lines, rays and right angles', '3', ['3.G.1', '4.G.1'],
  'Name lines, line segments and rays, compare angles with a right angle, and spot parallel and perpendicular lines, including parallel sides in quadrilaterals.',
  ['ge-shapes'], ['Thinks a line stops where it is drawn.', 'Judges an angle by the length of its arms.', 'Thinks lines must be horizontal and vertical to be perpendicular.'],
  ['geoboard', 'shape-builder'], ['lines, segments and rays', 'angles compared with a right angle', 'parallel, perpendicular and intersecting lines', 'parallel sides in quadrilaterals'], 20),

 # ---------------- money sense ----------------
 ('me-financial', 'ME', 'Earning, spending and saving', '2–3', ['(financial literacy, not Common Core)'],
  'Explain earning, spending, saving, borrowing and lending, tell planned spending from unplanned, and decide whether a savings plan reaches a goal.',
  ['me-money'], ['Thinks a bank keeps the exact coins you deposit.', 'Thinks borrowed money does not need to be paid back.', 'Confuses wants and needs.'],
  ['coins', 'bar-model'], ['spending and saving', 'deposits and withdrawals', 'borrowing and lending', 'producers and consumers', 'income and scarcity', 'savings plans'], 20),
]

# what each module leads to: built from the prerequisite links, plus links to Grade 4 that close the continuum
NEXT_G4 = {
 'pv-round': ['Grade 4: place value to 1,000,000 and rounding any place'],
 'as-algorithm': ['Grade 4: add and subtract multi-digit numbers'],
 'md-tens': ['Grade 4: multi-digit multiplication'], 'md-facts': ['Grade 4: factors, multiples and multi-digit multiplication'],
 'md-twostep': ['Grade 4: multi-step problems with remainders'], 'md-patterns': ['Grade 4: generate and analyse patterns'],
 'fr-compare': ['Grade 4: compare fractions with different numerators and denominators'], 'fr-equiv': ['Grade 4: equivalent fractions by multiplying'],
 'ge-perimeter': ['Grade 4: area and perimeter formulas'], 'ge-shapes': ['Grade 4: lines, angles and symmetry'],
 'me-elapsed': ['Grade 4: converting measurements'], 'md-area-model': ['Grade 4: multi-digit multiplication'], 'ge-lines-angles': ['Grade 4: measuring angles'], 'me-mass-volume': ['Grade 4: converting measurements'],
 'da-lineplots': ['Grade 4: line plots with fractions'], 'da-graphs': ['Grade 4: interpret data'],
}


# AISR context (see CONTEXT-AISR.md): a local setting for the challenge or transfer question, with a wider-world partner
CONTEXT = {
 'pv-bundle': 'Packing dates on a farm near Riyadh: boxes of 10, crates of 100; transfer to ma\'amoul in bags and boxes. Show Eastern Arabic digits as the same place-value system.',
 'pv-forms': 'Reading numbers on Riyadh street and building signs, and in Arabic and English side by side.',
 'pv-skip': 'Counting palm trees in rows of 5 and 10; Riyadh Metro carriages.',
 'pv-compare': 'Visitors to two Riyadh museums on one day; library books in two classes.',
 'pv-plus10': 'A water-bottle shop: 10 more in each pack, 100 more on each pallet.',
 'pv-odd-even': 'Pairing up for a class trip; shoes at the classroom door.',
 'pv-round': 'About how many people at a school sports day; Riyadh temperatures to the nearest ten.',
 'as-facts20': 'Dates on two plates; children on the school bus at two stops.',
 'as-within100': 'Points scored by two school teams; stamps collected for a class reward.',
 'as-many': 'Books read by four classes in a reading week.',
 'as-models1000': 'Visitors to the Boulevard over two evenings; bottles collected for recycling.',
 'as-algorithm': 'Riyadh Metro passengers at two stations; distances on a family road trip in kilometres.',
 'as-stories': 'A souq stall selling and restocking; children joining and leaving a club.',
 'as-equal': 'A market balance scale weighing dates on both sides.',
 'md-groups': 'Rows of palm trees; egg trays; courtyard floor tiles.',
 'md-share': 'Sharing ma\'amoul equally among guests; teams for a sports day.',
 'md-related': 'Seating guests in a majlis: rows and cushions.',
 'md-properties': 'Tiles in a courtyard split into two easy rectangles.',
 'md-facts': 'Packs of juice and water at a class party; wheels on desert buggies.',
 'md-tens': 'Boxes of 10 dates bought by 6 families.',
 'md-stories': 'Buying tickets for a family trip; packing camping (kashta) supplies.',
 'md-twostep': 'Planning a class picnic: food and money in two steps.',
 'md-patterns': 'Patterns in tile designs and in the hundred chart.',
 'md-area-model': 'Floor tiles for a classroom corner: 6 rows of 23.',
 'fr-shares': 'Sharing flatbread or a kabsa platter fairly.',
 'fr-unit': 'A date cake cut into equal slices; part of a class that walks to school.',
 'fr-line': 'How far along a walk to the Boulevard; a race track in the school field.',
 'fr-equiv': 'Two families sharing the same-sized cakes cut differently.',
 'fr-compare': 'Who ate more: a third or a quarter of the same pizza?',
 'me-length': 'Measuring date palms\' leaves, classroom objects; metre first, then inches and feet.',
 'me-length-stories': 'Ribbon for National Day decorations; a running track.',
 'me-time': 'The Sunday–Thursday school week; school bus times; Gregorian dates, with the Hijri calendar noted.',
 'me-elapsed': 'How long a school trip or a sports match lasts.',
 'me-money': 'Riyals and halalas at a souq first, then US coins as the standards require.',
 'me-mass-volume': 'A summer day in Riyadh near 45 °C (with °F); litres of water for a desert camp; dates weighed in kilograms.',
 'da-graphs': 'Class surveys: favourite fruit, how we travel to school, home languages.',
 'da-lineplots': 'Lengths of leaves or pencils measured in class.',
 'ge-shapes': 'Shapes in Riyadh architecture and geometric tile patterns (not religious objects).',
 'ge-area-tiles': 'Covering a courtyard or a mat with square tiles.',
 'ge-area-multiply': 'Area of a classroom carpet or a garden plot.',
 'ge-perimeter': 'Fencing a garden at school; a border around a poster.',
 'ge-lines-angles': 'Streets that meet and run side by side on a map of a neighbourhood.',
 'me-financial': 'Saving riyals in a savings jar towards a goal; spending at a school fair.',
}
mods = []
ids = {m[0] for m in M}
for (i, s, t, g, std, obj, pre, mis, man, cov, mins) in M:
    for p in pre: assert p in ids, (i, p)
    mods.append({'id': i, 'strand': s, 'title': t, 'grade': g, 'standards': std, 'objective': obj, 'prerequisites': pre,
                 'leadsTo': [], 'misconceptions': mis, 'manipulatives': man, 'coverage': cov,
                 'referenceSkills': [], 'minutes': mins, 'context': CONTEXT[i]})
by = {m['id']: m for m in mods}
for m in mods:
    for p in m['prerequisites']: by[p]['leadsTo'].append(m['id'])
for k, v in NEXT_G4.items(): by[k]['leadsTo'] += v

# IXL coverage: every skill of both catalogs maps to exactly one module
import sys; sys.path.insert(0, HERE); from ixl_sections import SECTIONS
hits = {m['id']: [] for m in mods}
for (g, sec, name, n, mod, exc) in SECTIONS:
    for k in range(1, n + 1):
        t = exc.get(k, mod); assert t in by, (g, sec, k, t); hits[t].append((g, sec, k))
def ranges(lst):
    out, cur = [], None
    for (g, sec, k) in lst:
        if cur and cur[0] == g and cur[1] == sec and cur[3] == k - 1: cur[3] = k
        else:
            if cur: out.append(cur)
            cur = [g, sec, k, k]
    if cur: out.append(cur)
    return ['G%s %s.%s' % (g, sec, a if a == b else '%d–%d' % (a, b)) for (g, sec, a, b) in out]
for m in mods:
    m['referenceSkills'] = ranges(hits[m['id']]); m['ixlCount'] = len(hits[m['id']])
    assert m['ixlCount'] > 0, m['id'] + ' covers no IXL skill'
TOT2 = sum(r[3] for r in SECTIONS if r[0] == '2'); TOT3 = sum(r[3] for r in SECTIONS if r[0] == '3')

# check: no cycles (each module must come after its prerequisites in some order)
seen, order = set(), []
def visit(i, path=()):
    assert i not in path, 'cycle: ' + ' > '.join(path + (i,))
    if i in seen: return
    for p in by[i]['prerequisites']: visit(p, path + (i,))
    seen.add(i); order.append(i)
for m in mods: visit(m['id'])
# teaching order: Grade 2 (and modules that start in Grade 2) first, then Grade 3, always after every prerequisite
import heapq
rank = {'2': 0, '2–3': 0, '3': 1}; pos = {m['id']: k for k, m in enumerate(mods)}
need = {m['id']: set(m['prerequisites']) for m in mods}; heap = [(rank[m['grade']], pos[m['id']], m['id']) for m in mods if not need[m['id']]]
heapq.heapify(heap); order = []
while heap:
    _, _, i = heapq.heappop(heap); order.append(i)
    for m in mods:
        if i in need[m['id']]:
            need[m['id']].discard(i)
            if not need[m['id']]: heapq.heappush(heap, (rank[m['grade']], pos[m['id']], m['id']))
assert len(order) == len(mods)

json.dump({'title': 'Grade 2–3 mathematics continuum', 'strands': STRANDS, 'modules': mods,
           'note': 'referenceSkills lists IXL catalog codes (G2 = Grade 2, G3 = Grade 3; section letter and skill position). IXL is a coverage reference only: no IXL content is reproduced.'},
          open(os.path.join(HERE, 'curriculum-map.json'), 'w'), indent=1, ensure_ascii=False)

# ---- the readable map ----
L = ['# Grade 2–3 mathematics continuum: proposed curriculum map', '',
     '_Step 1 of the development process. Generated from `curriculum-map.json` by `build_map.py`; edit the data, not this file._', '',
     f'{len(mods)} modules across {len(STRANDS)} strands, one connected continuum from the start of Grade 2 to the end of Grade 3. '
     'A module groups every practice skill that shares one idea: number size, question format and difficulty are levels inside a module, not separate modules.', '',
     f'**Coverage reference:** all {TOT2} Grade 2 and {TOT3} Grade 3 skills in the IXL catalogs map to exactly one module (checked by `build_map.py`; the mapping is in `ixl_sections.py`). '
     'IXL is a coverage reference, not a template: codes like `G3 OO.6` (Grade 3, section OO, skill 6) are listed so coverage can be checked, and no IXL wording, problems or images are used. '
     'Where the IXL Grade 3 catalog goes beyond Grade 3 standards (four- and five-digit numbers, facts to 12, two-digit by one-digit multiplication, lines and angles, lowest terms), the content sits in a module as an extension level or in a clearly marked extension module.', '',
     '**Context:** every module is written for AISR students; see `CONTEXT-AISR.md` for how local contexts, language support and the US-curriculum decisions (money, units, calendar) are handled. Each module below has an AISR context line.', '',
     '## Summary', '', '| Strand | Modules | Grade 2 | Grade 3 | Both | Minutes |', '|---|---|---|---|---|---|']  # header kept
for s, name in STRANDS.items():
    ms = [m for m in mods if m['strand'] == s]
    L.append(f"| {name} | {len(ms)} | {sum(m['grade']=='2' for m in ms)} | {sum(m['grade']=='3' for m in ms)} | {sum(m['grade']=='2–3' for m in ms)} | {sum(m['minutes'] for m in ms)} |")
L.append(f"| **Total** | **{len(mods)}** | {sum(m['grade']=='2' for m in mods)} | {sum(m['grade']=='3' for m in mods)} | {sum(m['grade']=='2–3' for m in mods)} | **{sum(m['minutes'] for m in mods)}** (about {round(sum(m['minutes'] for m in mods)/60)} hours) |")
L += ['', 'Minutes are the estimated time for one pass through all seven parts of a module at the student\'s level. Revisits and review add to this.', '',
      '## A suggested teaching order', '', 'Any order that respects the prerequisites works. This one does the Grade 2 modules first (including those that continue into Grade 3), then Grade 3, and never puts a module before its prerequisites:', '']
L.append('**Grade 2:** ' + ' → '.join(f"`{i}`" for i in order if by[i]['grade'] != '3'))
L += ['', '**Grade 3:** ' + ' → '.join(f"`{i}`" for i in order if by[i]['grade'] == '3')]
for s, name in STRANDS.items():
    L += ['', f'## {name}', '']
    for m in [m for m in mods if m['strand'] == s]:
        L += [f"### {m['title']}", '',
              f"| | |", '|---|---|',
              f"| **ID** | `{m['id']}` |",
              f"| **Grade** | {m['grade']} |",
              f"| **Standards** | {', '.join(m['standards'])} |",
              f"| **Objective** | {m['objective']} |",
              f"| **Prerequisites** | {', '.join('`'+p+'`' for p in m['prerequisites']) or 'Grade 1 number sense (counting, tens and ones, facts within 10)'} |",
              f"| **Leads to** | {', '.join(('`'+x+'`' if x in by else x) for x in m['leadsTo']) or '(end of continuum)'} |",
              f"| **Common misconceptions** | {'<br>'.join('• ' + x for x in m['misconceptions'])} |",
              f"| **Manipulatives** | {', '.join(m['manipulatives'])} |",
              f"| **Must cover** | {'; '.join(m['coverage'])} |",
              f"| **AISR context** | {m['context']} |",
              f"| **Reference skills** | {m['ixlCount']} IXL skills: {', '.join(m['referenceSkills'])} |",
              f"| **Estimated time** | {m['minutes']} min |", '']
open(os.path.join(HERE, 'CURRICULUM-MAP.md'), 'w').write('\n'.join(L) + '\n')
print(len(mods), 'modules,', sum(m['minutes'] for m in mods), 'minutes; order ok')
