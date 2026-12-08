# Manipulatives and Representations Research: Grades 4-10

Research notes to guide one flagship lesson, a "Practice to 100" skill sequence and whiteboard worked examples for each of Grades 4-10. Written for teachers and developers. Each grade section has key ideas, representations, misconception tags, practice design, worked-example guidance and citations.

---

## General principles

**Virtual manipulatives (VMs).** Meta-analyses find a moderate positive effect of VMs compared with other instruction, and especially compared with textbook-only teaching (Moyer-Packenham & Westenskow, 2013; revisited 2016 with a larger pool of studies). The effects are largest when the VM is used over several lessons and when its design does five things:
- **Links representations.** The model and the symbols change together, so a drag that splits a strip updates "2/3 = 4/6" at once. The link is what turns a picture into mathematics. Without it, students learn to work the model and never connect it to the notation.
- **Constrains actions.** The VM allows only mathematically valid moves, such as snapping partitions to equal parts or keeping a balance level. This focuses attention and stops students building models of nothing.
- **Gives immediate, specific feedback.** Feedback should name what went wrong ("your parts aren't equal") rather than just say "wrong".
- **Is efficient.** It removes tedium (counting 100 cubes) so students can attend to structure.
- **Can be faded.** It can be turned down step by step until only symbols remain.

**Concrete-representational-abstract (CRA) and concreteness fading.** Start with a grounded model, move to a simplified diagram, then to symbols, and connect each step to the one before. Reviews (Fyfe et al., 2014; Agrawal & Morin, 2016) support *fading* over staying concrete or starting abstract. The IES guide *Assisting Students Struggling with Mathematics* (2021) recommends systematic instruction, visual representations and manipulatives, and the number line as a core representation from Grade 1 to 8. The danger is a manipulative that becomes its own procedure, for example "push chips around until the app says correct". Every VM action should therefore leave a symbolic trace, and later levels should hide the model.

**Representations that break down.** Every model has a "breaking point" where it stops matching the mathematics (Vig, Murray & Star, 2014). Pick models whose breaking point lies beyond the content being taught, or name the limit openly: the balance scale with negatives, the chip model when there are not enough chips, the pie chart for comparing fifths and sevenths.

**Worked examples and fading.** For novices, studying worked examples beats solving the same problems unaided (Sweller & Cooper, 1985; Atkinson et al., 2000). The benefit grows when:
- steps are **faded** one at a time, so the student completes more of each example (Renkl & Atkinson, 2003);
- students **self-explain** each step, ideally by choosing the principle from a short menu ("Why is this step allowed?");
- visuals and symbols are **integrated** in one place, not split across the screen;
- **correct and incorrect examples are compared**, which especially improves conceptual understanding in algebra (Booth et al., 2013).

The help should drop away as expertise grows, because worked examples can hurt stronger students (the expertise reversal effect; Kalyuga et al., 2003). The IES algebra guide (2015) recommends solved problems, attention to structure, and comparing several strategies.

**Spaced and interleaved practice.** Mixing problem types that look alike improves later test scores a great deal, because students must *choose* a method (Rohrer, Dedrick & Stershic, 2015). Spacing review over days beats massed practice.

**How this should shape the platform**
1. Every VM action writes a line of symbols (a live equation strip under the model).
2. Each practice skill has levels running from model-supported, to model-optional, to symbols-only, to mixed/contextual. A wrong answer drops the student back one level and shows the model again.
3. Classify every wrong answer against the misconception tags below and give targeted feedback, not just "try again".
4. Whiteboard examples go: full example, then faded example, then student completes; include one "find the mistake" example per skill where research supports it.
5. "Practice to 100" should interleave earlier skills once a skill passes about 70%, and resurface mastered skills after a delay.
6. Follow NCTM *Principles to Actions*: "use and connect mathematical representations" and "build procedural fluency from conceptual understanding".

---

## Grade 4: Equivalent and comparing fractions (4.NF.1-2)

**1. Key ideas**
- A fraction is a number with a place on the number line. Its size depends on the whole and on the relationship between numerator and denominator.
- Equivalent fractions name the same point: splitting each part into *n* equal pieces multiplies both the number of parts and the number of pieces taken by *n*, so a/b = (n×a)/(n×b).
- Comparisons are valid only when they refer to the same whole. Compare with a common denominator, a common numerator, or a benchmark (0, 1/2, 1).

**2. Representations and order**
1. **Fraction strips / tape** (concrete): partition a strip, then re-partition each part (e.g. thirds into sixths) to *see* equivalence.
2. **Area model (rectangle)** with crosswise partition lines: this shows *why* you multiply top and bottom by the same number (Progressions 3-5 NF).
3. **Number line** (core): a point with several labels (1/2, 2/4, 3/6, 4/8). Comparison means "further right". The IES fractions guide (2010) and Siegler's work make the number line central, because fraction *magnitude* knowledge predicts later algebra.
4. **Symbols**: the multiply-by-n/n rule and benchmark reasoning.

**Interactions that matter:** dragging a "split each part into n" slider that redraws strip, area and number line together and updates the equation; dragging a fraction onto a number line with feedback on distance; equal-partition snapping. **Avoid:** circles beyond halves, quarters and eighths (thirds, fifths and sevenths are hard to draw and judge by eye); free-hand partitions that allow unequal parts; comparing two models with different-sized wholes.

**3. Misconception tags**
- `bigger-denominator-bigger`: 1/8 > 1/5.
- `numerators-only`: 3/8 > 2/3 "because 3 > 2".
- `additive-equivalence`: 2/3 = 4/5 (added 2 to top and bottom).
- `one-part-scaled`: 2/3 = 4/3 (multiplied only the numerator).
- `gap-thinking`: 5/6 = 7/8 "both are one piece from a whole".
- `different-wholes`: says 1/2 of a small bar is less than 1/4 of a big bar, so 1/2 < 1/4.
- `unequal-parts`: accepts a shape split into unequal pieces as quarters.

**4. Practice sequence**
1. Name the fraction shown on a strip, area model or number line (denominators 2, 3, 4, 5, 6, 8, 10, 12, 100).
2. Place fractions on a number line (0-1, then 0-2).
3. Generate an equivalent fraction by splitting (model given).
4. Find the missing numerator or denominator: 3/4 = ?/12.
5. Simplify by grouping parts (6/8 = 3/4).
6. Compare with the same denominator or the same numerator.
7. Compare with benchmarks (0, 1/2, 1).
8. Compare with unlike denominators by renaming.
9. Order three fractions; mixed review.

Levels in each skill: L1 model shown and linked; L2 model on request; L3 symbols only; L4 justify (choose a reason) or a word context; L5 interleaved with earlier skills.

**5. Whiteboard guidance**
Show the strip or number line above the symbols, with arrows showing that "each third splits into 2" corresponds to "×2/×2". For comparisons, show two strategies side by side (common denominator vs benchmark) and ask which is easier for this pair. Include an incorrect example to critique: "Sam says 2/3 = 4/5 because he added 2 to each". Show both on a number line so students can see they are different points. Fade: first the model is drawn for them, then they choose the split, then symbols only.

**6. Citations**
- IES/WWC (2010). *Developing Effective Fractions Instruction for K-8*. https://ies.ed.gov/ncee/wwc/PracticeGuide/15
- Siegler, Thompson & Schneider (2011). An integrated theory of whole number and fractions development. *Cognitive Psychology*, 62. https://www.uni-trier.de/fileadmin/fb1/prof/PSY/PAE/Forschung/SieglerEtAl2011.pdf
- Fazio, Kennedy & Siegler (2016). Improving children's knowledge of fraction magnitudes. *PLOS ONE*. https://doi.org/10.1371/journal.pone.0165243
- Common Core Standards Writing Team. *Progressions: Number and Operations - Fractions, 3-5*. https://archive.math.arizona.edu/ime/progressions/
- IES/WWC (2021). *Assisting Students Struggling with Mathematics* (Recs 3 and 4). https://ies.ed.gov/ncee/wwc/PracticeGuide/26

---

## Grade 4: Place value to a million (4.NBT.1-4)

Scope: whole numbers to 1,000,000. Each place is worth ten times the place to its right (4.NBT.1); reading and writing numbers in standard, word and expanded form, and comparing two numbers with >, = and < (4.NBT.2); rounding to any place (4.NBT.3); adding and subtracting multi-digit numbers with the standard column method (4.NBT.4). Grade 3 has rounded to the nearest ten and hundred and added and subtracted within 1,000 (3.NBT.1-2); Grade 2 compared three-digit numbers (2.NBT.4). Decimals come in Grade 5.

**1. Key ideas**
- The same ten-for-one rule runs through every place: 10 ones make a ten, 10 tens a hundred, 10 hundreds a thousand, 10 thousands a ten thousand, 10 ten thousands a hundred thousand, 10 hundred thousands a million. So a digit is worth ten times as much as the same digit one place to its right (the 7 in 700 is ten times the 7 in 70), and 4,000 is 40 hundreds as well as 4 thousands.
- A digit's value is set by its **position**, not by its size: the 3 in 300,000 is worth far more than the 9 in 19,000. Zeros hold places: 305,040 needs its zeros, and dropping them changes every digit's value.
- Numbers are read in **periods** of three digits (ones, thousands), each read as hundreds, tens and ones with the period name after it: 372,481 is "three hundred seventy-two thousand, four hundred eighty-one". The comma marks the period, not a decimal point.
- Comparing is comparing the biggest place first, after lining the places up: a number with more digits (no leading zeros) is greater, and only numbers of the same length are compared digit by digit from the left.
- Rounding is a question about **position**: which of two benchmarks (two thousands, two ten thousands) is the number nearer on the line? The digit just to the right of the rounding place tells which half of the interval the number is in; halfway rounds up by convention.
- The column method is a **record of trades**: a little 1 written above the next place is 10 of this place traded for 1 of the next; crossing out a digit and writing one fewer is breaking 1 of a bigger place into 10 of the next smaller one. Across a zero there is nothing to break, so the trade has to start further left (5,003 − 1,467: break a thousand into 10 hundreds, a hundred into 10 tens, a ten into 10 ones).

**2. Representations and order**
1. **Base-ten blocks** (concrete, from Grades 2-3): a cube, a rod, a flat, and the thousand cube. Trading 10 for 1 is physical, and the size of each block shows its worth. Their breaking point is the thousands: a ten-thousand block would be a long beam of 10 big cubes, and a hundred thousand a slab 10 of those wide, so the model cannot be built, carried or drawn to scale (Progressions K-5 NBT; Vig, Murray & Star, 2014). Use the blocks to recall the trade (and the 10 hundreds that make a thousand), then say openly why the model must change.
2. **Place-value disks** (concrete to representational, the core): identical round counters labelled 1, 10, 100, 1,000, 10,000 and 100,000. A disk's worth is written on it, not shown by its size, so it scales to a million on one mat; this is the step beyond blocks in most Grade 4 programmes and in the Progressions (Fuson, 1990; Fuson & Beckmann, 2012). Because the disks no longer *look* bigger, the place-value chart under them carries the meaning: each column trades 10 disks for 1 disk in the column to its left. That trade, shown again and again, is the ×10 relationship (4.NBT.1). Trading only ever happens in tens and only with the next column, which constrains actions to valid moves.
3. **The place-value chart** (representational to symbolic): columns grouped into periods (hundred thousands, ten thousands, thousands | hundreds, tens, ones) with "×10" arrows from each column to the next on its left. Digits sit in the columns, so position is visible and an empty column shows the need for a zero. Used to read and write standard, word and expanded form (372,481 = 300,000 + 70,000 + 2,000 + 400 + 80 + 1), and to line numbers up for comparing and for the column method.
4. **The zooming number line** (the core for comparing and rounding): 0 to 1,000,000 cut into hundred thousands; zoom into the interval from 300,000 to 400,000 to see ten thousands; zoom again into 370,000 to 380,000 to see thousands. Each zoom is the same ten-for-one cut, so the line shows place value as well as size, and it makes "between" and "nearer" visible. The IES guide (2021, Rec. 4) recommends the number line as a core representation from Grade 1 to 8, and number-line estimation predicts whole-number magnitude knowledge and arithmetic achievement (Siegler & Booth, 2004; Booth & Siegler, 2006). For rounding: zoom to the interval between the two benchmarks, mark halfway, place the number, decide which end is nearer.
5. **The column method** (symbols): numbers lined up from the right in the chart's columns; each trade is written as the matching disk action (Fuson & Beckmann, 2012). The disks fade to a drawn chart, then to the bare columns.

**Interactions that matter:** trading 10 disks (or blocks) for 1 in the next column, with the digits and the expanded form updating at once; a "×10" arrow that lights up on each trade; a chart that fills from the right, so a missing place shows as an empty column that needs a 0; a number line that zooms by one place at each step, with the interval named in place-value words ("between 37 thousand and 38 thousand"); halfway marked before the number is placed; the column method shown beside the disks so the little 1 and the crossed-out digit are seen to *be* trades. **Avoid:** blocks drawn "to scale" beyond the thousand cube (they stop meaning anything); rounding taught as a digit rule ("5 or more, round up") with no line behind it; comparing rules ("the first digit decides") before lining up the places; algorithm steps taught as digit moves without the trade they record.

**3. Misconception tags**
- `face-value`: reads a digit's value as its face value or judges by the size of the digit: the 7 in 372,481 is "worth 7", or the 9 in 19,000 is worth more than the 3 in 300,000 (Kamii, 1986; Ross, 1989; Fuson, 1990). Shared idea with `biggest-digit` in pv-compare.
- `not-ten-times`: does not see the ten-for-one relationship between neighbouring places: thinks 10 hundreds make a ten thousand, that the 4 in 4,000 is 100 times (or 4 times) the 4 in 400, or that 3,000 is "3 hundreds" (Thompson & Bramald, 2002; Progressions K-5 NBT).
- `zero-placeholder`: leaves out a zero that holds a place, or writes the digits as they are spoken: "fifty thousand seven" written 5,007 or 500,007; 300,000 + 5,000 + 40 written 3,540; 305,040 read "thirty-five thousand forty" (Ashlock, 2010; Cayton & Brizuela, 2007, on number-writing errors that follow speech).
- `first-digit`: compares the first digits regardless of length: 98,750 > 102,400 "because 9 > 1". Shared with pv-compare (Grade 2).
- `round-wrong-digit`: rounds by looking at the wrong digit: the last digit, or the digit in the rounding place itself instead of the one to its right (36,481 to the nearest thousand → 37,000 "because of the 6"; 4,628 to the nearest thousand by its 8). Related to `ones-digit` in pv-round.
- `round-place`: rounds to a different place from the one asked (to the nearest hundred when the thousand was asked), or rounds in a chain (4,449 → 4,450 → 4,500 → 5,000).
- `truncates`: always rounds down by dropping the digits on the right: 36,781 → 36,000. Shared with pv-round.
- `halfway`: rounds a number exactly halfway down (45,000 to the nearest ten thousand → 40,000). Shared with pv-round.
- `carry-not-added`: in the column method, writes the trade but does not add it, or writes both digits of a column total; in subtraction breaks a bigger unit without taking it from that place (Fuson, 1990; Ashlock, 2010). Shared with as-algorithm.
- `smaller-from-larger`: subtracts the smaller digit from the larger in each column whatever its position (5,234 − 1,567 → 4,333) (Brown & VanLehn, 1980). Shared with as-algorithm.
- `across-zero`: errors when breaking across zeros: 5,003 − 1,467 treated as if the zeros could be skipped or each zero were a 10 (the commonest subtraction "bug" in Brown & Burton's 1978 study). Shared with as-algorithm.
- `left-align`: lines numbers up from the left when they have different lengths (23,500 + 4,120 with the 4 under the 2). Shared with as-algorithm.

**4. Practice sequence**
1. Ten times: 10 of a place make 1 of the next; how many hundreds in 4,000; 70,000 is ten times what number; the same digit one place to the left.
2. The value of a digit by its place (5- and 6-digit numbers); which place a digit is in.
3. Standard, word and expanded form, both ways, including zeros that hold a place (305,040; 90,006).
4. Compare and order, including numbers of different lengths and numbers whose first digits mislead.
5. Place a number on a zooming line: which two thousands (ten thousands, hundred thousands) is it between, and which is nearer?
6. Round to any place, with the line, then without; halfway cases.
7. Column addition as a record of trades, with the chart, then without; trades in more than one place.
8. Column subtraction as a record of trades, including across zeros.
9. Mixed review and word contexts (populations, distances, visitors, prices).

Levels in each skill: L1 disks, chart or line shown and linked; L2 lighter model or model on request; L3 symbols only; L4 justify (choose a reason, find the mistake) or a context; L5 interleaved with earlier skills.

**5. Whiteboard guidance**
Draw the disks on a chart first and write the symbols beside them, so "10 hundreds disks become 1 thousand disk" and "×10" are one event. For forms, write each digit's value under its column and add them up to the expanded form; show the empty column where a zero goes. For comparing, write both numbers in the chart, right-aligned, and compare from the biggest place. For rounding, zoom the line to the two benchmarks, mark halfway, place the number, and only then write the rounded number; an incorrect example of `round-wrong-digit` or `truncates` shows the point on the other side of halfway. For the column method, draw the disks beside the columns and make each trade on the disks as the little 1 or the crossing out is written; across zeros, show the trade travelling left to the first place that has something to break. Include an incorrect example to critique (Durkin & Rittle-Johnson, 2012; Booth et al., 2013): "Omar says 98,750 > 102,400 because 9 > 1" and "Lina says 5,003 − 1,467 = 4,464" (she took the smaller digit from the larger). Fade: first the disks and symbols are drawn together; then the chart alone with the student writing the symbols; then the symbols with the line or an estimate as a check.

**6. Citations**
- Common Core Standards Writing Team (2015). *Progressions for the Common Core State Standards in Mathematics: Number and Operations in Base Ten, K-5*. https://archive.math.arizona.edu/ime/progressions/
- Fuson, K. C. (1990). Conceptual structures for multiunit numbers: implications for learning and teaching multidigit addition, subtraction, and place value. *Cognition and Instruction*, 7(4), 343-403.
- Fuson, K. C. & Beckmann, S. (2012). Standard algorithms in the Common Core State Standards. *NCSM Journal of Mathematics Education Leadership*, 14(2), 14-30.
- Kamii, C. (1986). Place value: an explanation of its difficulty and educational implications for the primary grades. *Journal of Research in Childhood Education*, 1(2), 75-86.
- Ross, S. H. (1989). Parts, wholes, and place value: a developmental view. *Arithmetic Teacher*, 36(6), 47-51.
- Thompson, I. & Bramald, R. (2002). *An Investigation of the Relationship between Young Children's Understanding of the Concept of Place Value and their Competence at Mental Addition*. University of Newcastle upon Tyne.
- Cayton, G. A. & Brizuela, B. M. (2007). First graders' strategies for numerical notation, number reading and the number concept. *Proceedings of PME 31*, vol. 2.
- Brown, J. S. & Burton, R. R. (1978). Diagnostic models for procedural bugs in basic mathematical skills. *Cognitive Science*, 2(2), 155-192; and Brown, J. S. & VanLehn, K. (1980). Repair theory: a generative theory of bugs in procedural skills. *Cognitive Science*, 4(4), 379-426.
- Siegler, R. S. & Booth, J. L. (2004). Development of numerical estimation in young children. *Child Development*, 75(2), 428-444; and Booth, J. L. & Siegler, R. S. (2006). Developmental and individual differences in pure numerical estimation. *Developmental Psychology*, 42(1), 189-201.
- Durkin, K. & Rittle-Johnson, B. (2012). The effectiveness of using incorrect examples to support learning about decimal magnitude. *Learning and Instruction*, 22(3), 206-214.
- Booth, J. L., Lange, K. E., Koedinger, K. R. & Newton, K. J. (2013). Using example problems to improve student learning in algebra: differentiating between correct and incorrect examples. *Learning and Instruction*, 25, 24-34.
- Ashlock, R. B. (2010). *Error Patterns in Computation* (10th ed.). Pearson.
- Vig, Murray & Star (2014), on model breaking points (see Grade 5 fractions).
- IES/WWC (2021). *Assisting Students Struggling with Mathematics* (Recs 3 and 4). https://ies.ed.gov/ncee/wwc/PracticeGuide/26

**Confirmation notes.** This section was written without web access to the sources, so every citation above is from general knowledge of the place-value literature and was not checked online in this session; titles, volumes and pages should be confirmed before they are quoted. The tags `round-wrong-digit` and `round-place` rest on curriculum guidance (Progressions, 4.NBT.3) and common classroom error lists rather than on a dedicated study of rounding errors. The case for disks as the step beyond blocks rests on the Progressions and on programme practice more than on a controlled comparison of the two models.

---

## Grade 4: Multi-digit multiplication (4.NBT.5)

Scope: up to a four-digit number times a one-digit number, and a two-digit number times a two-digit number, using strategies based on place value and the properties of operations, illustrated with equations, rectangular arrays and area models (CCSS 4.NBT.5). The standard algorithm is a Grade 5 fluency goal (5.NBT.5); in Grade 4 it appears only as a written record of the partial products.

**1. Key ideas**
- Multiplying a multi-digit number means multiplying **every** place-value part of one factor by **every** part of the other, then adding the partial products (the distributive property): 23 × 14 = (20 + 3) × (10 + 4) = 200 + 30 + 80 + 12.
- Each partial product keeps its place value: 3 × 40 is 3 groups of 4 tens = 12 tens = 120; 20 × 30 is 6 hundreds = 600; 2,000 × 4 = 8 thousands.
- A rectangle whose sides are the factors has the product as its area. Cutting the sides at place-value boundaries cuts the rectangle into one cell per partial product, so the picture shows how many partial products there are and why none can be skipped.
- The written method (vertical record) lists the same partial products. The compact form only combines them: a trade ("carry") is a group of ten in one place written as one in the next place.
- Estimation (rounding each factor to a friendly number) predicts the size of the product and catches place-value slips: 38 × 12 is about 40 × 10 = 400, so 4,560 cannot be right.

**2. Representations and order**
1. **Equal groups and arrays** (concrete, from Grade 3): 4 × 23 as 4 rows of 23 counters or tiles. Arrays make the row-by-column structure visible and support reasoning about the distributive property (Barmby et al., 2009). They break down quickly: 23 × 14 already needs 322 tiles, so they are a starting point, not a working tool.
2. **Place-value disks or base-ten blocks** (concrete): 4 × 236 as 4 groups of 2 hundreds, 3 tens and 6 ones, then trading 10 ones for a ten and 10 tens for a hundred. This is where the trade in the written method comes from (Progressions K-5 NBT).
3. **Area model with partial products** (the core): an open rectangle (no tiles) with its sides split into place-value parts; each cell is labelled with its own product. Drawn to scale where the numbers allow, so the 20 × 10 cell is visibly the biggest and the 3 × 4 cell the smallest; for four-digit × one-digit numbers it is drawn "not to scale" and says so. Students who work with array-based area models learn multi-digit multiplication with better understanding than with the algorithm alone (Young-Loveridge & Mills, 2009; Izsák, 2004; Lampert, 1986).
4. **Written record of partial products** (symbols): the vertical layout with one line per cell, each line labelled with the cell it comes from (6 × 4 = 24, 30 × 4 = 120, 200 × 4 = 800). Then, briefly, the compact form with trades, always read back as partial products (Fuson & Beckmann, 2012). Fluency with the compact algorithm is Grade 5 work.

**Interactions that matter:** splitting a factor only at place-value boundaries (tap or drag a cut; the cut snaps, so 23 can become 20 + 3 but never 21 + 2); every split redraws the rectangle and rewrites the equation strip (23 × 14 = 200 + 30 + 80 + 12); each cell shows its own fact (20 × 4) and product (80); a total that can be hidden, so the student computes it; splitting only one factor (23 × 10 + 23 × 4) as a second, coarser way to the same total; a vertical record linked to the cells. **Avoid:** tiled arrays for two-digit × two-digit products (counting hundreds of squares hides the structure); an algorithm taught as digit rules before the partial products are understood; area models drawn so far off scale that a 3 × 4 cell looks bigger than a 20 × 10 cell without a "not to scale" note.

**3. Misconception tags**
- `missing-cross`: in two-digit × two-digit, multiplies only tens by tens and ones by ones and forgets the cross products: 23 × 14 = 200 + 12 = 212 (the most common error; it comes from over-generalising addition, where tens go with tens) (Izsák, 2004; Ashlock, 2010).
- `place-value`: drops the place value of a part: 3 × 40 = 12, so 4 × 236 = 8 + 12 + 24 = 44; or leaves out the zero in the second line of the written method (23 × 14 → 92 + 23 = 115).
- `added-parts`: adds the parts instead of multiplying them: a cell 20 × 4 becomes 24, or 23 × 14 becomes 20 + 10 + 3 + 4.
- `one-part`: multiplies only one part of a factor (4 × 236 = 800 + 30 + 6, or 23 × 14 = 23 × 10 = 230). Shared with Grade 3 (md-area-model).
- `digits`: writes digit products side by side: 4 × 23 → 8 and 12 → 812. Shared with Grade 3.
- `trade-error`: mishandles a trade in the compact written method: forgets it (4 × 236 = 824), or adds it before multiplying ((3 + 2) × 4).
- `add-parts`: right partial products, wrong sum (200 + 30 + 80 + 12 = 312). Shared with Grade 3.
- `no-estimate`: accepts an answer far from a quick estimate (38 × 12 = 4,560), or picks an estimate a power of ten off.

**4. Practice sequence**
1. Split factors into place-value parts and match them to the sides of an area model.
2. Partial products with place value: 3 × 40, 20 × 30, 200 × 4, 2,000 × 3 (basic fact, then the zeros from the place).
3. One-digit × two-, three- and four-digit numbers with an area model, then without.
4. Two-digit × two-digit: all four partial products, then the total.
5. Read and complete the written record of partial products; then trades in the compact form.
6. Estimate to check: round, multiply, compare.
7. Find the mistake: forgotten cross products, lost zeros, added parts, a missed trade.
8. Word problems (equal groups, area, rates); mixed review.

Levels in each skill: L1 area model shown with its cells labelled; L2 model on request; L3 symbols only; L4 a word context or justify (choose a reason, find the mistake); L5 interleaved with earlier skills.

**5. Whiteboard guidance**
Draw the rectangle first, cut at the place-value boundaries, and write each fact and product inside its cell; then write the vertical record beside it, drawing a line from each cell to its line of the record, so the symbols are visibly the same partial products. Finish with an estimate as the check ("about 20 × 10 = 200, and 322 is close"). Include an incorrect example to critique: "Sam says 23 × 14 = 212": draw the four cells and shade the two he forgot. Fade: first all cells are drawn and filled; then the cells are drawn and the student fills them; then the record alone with the area model as a check.

**6. Citations**
- Common Core Standards Writing Team (2015). *Progressions for the Common Core State Standards in Mathematics: Number and Operations in Base Ten, K-5*. https://archive.math.arizona.edu/ime/progressions/
- Fuson, K. C. & Beckmann, S. (2012). Standard algorithms in the Common Core State Standards. *NCSM Journal of Mathematics Education Leadership*, 14(2), 14-30.
- Izsák, A. (2004). Teaching and learning two-digit multiplication: coordinating analyses of classroom practices and individual student learning. *Mathematical Thinking and Learning*, 6(1), 37-79.
- Lampert, M. (1986). Knowing, doing, and teaching multiplication. *Cognition and Instruction*, 3(4), 305-342.
- Barmby, P., Harries, T., Higgins, S. & Suggate, J. (2009). The array representation and primary children's understanding and reasoning in multiplication. *Educational Studies in Mathematics*, 70(3), 217-241.
- Young-Loveridge, J. & Mills, J. (2009). Teaching multi-digit multiplication using array-based materials. *Proceedings of MERGA 32*.
- Ashlock, R. B. (2010). *Error Patterns in Computation* (10th ed.). Pearson.
- Sowder, J. (1992). Estimation and number sense. In D. Grouws (Ed.), *Handbook of Research on Mathematics Teaching and Learning*. Macmillan.
- IES/WWC (2021). *Assisting Students Struggling with Mathematics* (Recs 3 and 4). https://ies.ed.gov/ncee/wwc/PracticeGuide/26

---

## Grade 4: Division with remainders (4.NBT.6)

Scope: whole-number quotients and remainders with up to four-digit dividends and one-digit divisors, using strategies based on place value, the properties of operations and the relationship between multiplication and division, illustrated with equations, rectangular arrays and area models (CCSS 4.NBT.6); and interpreting remainders in multistep word problems (4.OA.3). The standard long-division algorithm is a Grade 6 fluency goal (6.NS.2); in Grade 4 the written method is the partial-quotients record.

**1. Key ideas**
- Division is the missing-factor problem: 852 ÷ 4 asks "4 × ? = 852". In an area model, the area (852) and one side (4) are known, and the other side is built up in parts (Progressions K-5 NBT; Fuson & Beckmann, 2012).
- Partial quotients: take as many groups of the divisor as you can, in place-value-sized chunks. "How many groups of 6 can I take from 1,452? 200 groups use 1,200; 40 more use 240; 2 more use 12. 200 + 40 + 2 = 242." Any chunk that fits is allowed; place-value chunks are the most efficient.
- Each partial quotient and its partial product belong together: 100 groups of 6 is 600, not 60. The written record pairs them on one line.
- Sharing place-value disks shows the same thing as fair shares: share the hundreds first; a hundred that cannot be shared is traded for ten tens and shared with the tens, and so on. A place with too few to share gives a zero in the quotient (612 ÷ 6: one hundred each, the 1 ten traded for 10 ones, 12 ones shared: 102).
- A remainder is what is left when no more whole groups fit, so it is always smaller than the divisor. 75 ÷ 4 = 18 R 3 because 4 × 18 + 3 = 75 and 3 < 4.
- The context decides what the remainder means (4.OA.3): round up (cars needed for 75 people with 4 seats in each: the 3 people left over still need a car, so 19), drop it (full boxes that can be packed), or answer with the remainder (dates left over). This is the step students most often skip (Silver, Shapiro & Deutsch, 1993).
- Multiplication checks division: quotient × divisor + remainder = dividend. Estimation (a friendly multiple of the divisor) predicts the number of digits in the quotient: 1,452 ÷ 6 is between 200 (1,200) and 300 (1,800).

**2. Representations and order**
1. **Equal groups and sharing** (concrete, from Grade 3 md-share): 13 counters shared among 4, one left over. Recalls the meaning of a remainder.
2. **Place-value disks shared into groups** (concrete/pictorial): the dividend as disks, the divisor as that many circles; share the biggest place first, trade down what cannot be shared. Grounds the zero in the quotient and the trade-down step (Progressions K-5 NBT; Van de Walle et al., 2019).
3. **Area model as a missing side** (the core): an open rectangle with the divisor as its known height and the dividend as its area. The student takes a chunk ("100 groups of 6 = 600"), which adds a column of width 100 to the unknown side and uses up that much area; the remaining area is shown and shrinks; the student keeps taking chunks until less than one group is left. The same tool as Grade 4 multiplication (pvarea), so division is visibly multiplication run backwards (Fosnot & Dolk, 2001; Izsák, 2004).
4. **Partial-quotients record** (symbols): the dividend, then one subtraction per chunk with its partial quotient beside it, the remainder at the bottom and the partial quotients added: the area model in a column.

**Interactions that matter:** taking a chunk only in groups of the divisor, sized by place (1, 10, 100 or 1,000 groups), and never more than the area left (a constrained action); every chunk adds its column and rewrites the equation strip ("6 × (100 + 2) = 600 + 12, 0 left"); the area left always on screen, so the student sees when the next place cannot be taken (the zero in the quotient); a finish only when less than one group is left, which forces the remainder to be smaller than the divisor; the partial-quotients record beside the rectangle; the check by multiplication. **Avoid:** teaching the "divide, multiply, subtract, bring down" chant before the meaning; writing a remainder as a decimal digit ("18.3"); area models whose remainder looks like a full column.

**3. Misconception tags**
- `rem-too-big`: stops while a whole group still fits, so the remainder is as big as the divisor or bigger: 75 ÷ 4 = 17 R 7 (Ashlock, 2010).
- `zero-quotient`: ignores a zero in the quotient: 612 ÷ 6 = 12, or 840 ÷ 4 = 21, because a place that cannot be shared is skipped instead of written as 0 (Ashlock, 2010; Anghileri et al., 2002).
- `context-rem`: misreads what the remainder means in the context: 75 people, 4 per car, "18 R 3 cars" or "18 cars" when 19 are needed; or rounds up when only full boxes count (Silver, Shapiro & Deutsch, 1993; Cai & Silver, 1995).
- `rem-decimal`: writes the remainder as a decimal: 75 ÷ 4 = 18.3 (the 3 is 3 left over, not 3 tenths).
- `wrong-partial`: subtracts a partial product that does not match its partial quotient (writes 100 groups of 6 but takes away 60, or takes 10 groups and subtracts 600), so the quotient is off by a power of ten or the subtraction goes wrong.
- `no-trade`: when sharing disks, leaves a place that cannot be shared evenly out of the next place instead of trading it down: 5 hundreds among 4, 1 hundred left, and then only the 2 tens are shared, not 12 tens (Progressions K-5 NBT).
- `no-estimate`: accepts a quotient far from an estimate (1,452 ÷ 6 = 2,420 or 24), or never checks with multiplication.

**4. Practice sequence**
1. How many groups? Partial quotients with place value: how many groups of 6 in 600, 1,800, 240? What is the biggest chunk you can take first?
2. The missing side: an area model with a known area and side; find a missing part of the unknown side, or the whole side.
3. Share the disks: share hundreds, tens and ones among the groups, trading down; how many in each group, and are there zeros?
4. Divide with no remainder, including zeros in the quotient (612 ÷ 6, 2,436 ÷ 4).
5. Divide with a remainder: quotient and remainder; is the remainder too big? q R r, not a decimal.
6. What does the remainder mean? Round up, drop, or answer with the remainder, in contexts.
7. Estimate and check: about how big is the quotient; check q × divisor + r.
8. Find the mistake: a dropped zero, a remainder too big, a mismatched partial product, a decimal remainder; mixed review.

Levels in each skill: L1 area model or disks shown; L2 model on request; L3 symbols only; L4 a word context or a reason (find the mistake, choose what the remainder means); L5 interleaved with earlier skills, including Grade 4 multiplication.

**5. Whiteboard guidance**
Draw the rectangle with the divisor as its height and the dividend inside it as the area, the top side marked "?". Take one chunk at a time: write "how many groups of 6?", draw its column, write its partial product inside and subtract it in the partial-quotients record beside the rectangle, so each line of the record is visibly one column. Show the area left after every chunk. Stop when less than one group is left and circle the remainder, saying why it is smaller than the divisor. Add the partial quotients; then check: quotient × divisor + remainder = dividend. For contexts, finish with a sentence saying what the remainder means. Include an incorrect example to critique: "Sam says 612 ÷ 6 = 12": draw the hundreds column, show that no ten fits, and write the 0. Fade: first every chunk drawn and filled; then the columns drawn and the student finds the partial products; then the record alone with the area model as a check.

**6. Citations**
- Common Core Standards Writing Team (2015). *Progressions for the Common Core State Standards in Mathematics: Number and Operations in Base Ten, K-5*. https://archive.math.arizona.edu/ime/progressions/
- Fuson, K. C. & Beckmann, S. (2012). Standard algorithms in the Common Core State Standards. *NCSM Journal of Mathematics Education Leadership*, 14(2), 14-30.
- Anghileri, J., Beishuizen, M. & van Putten, K. (2002). From informal strategies to structured procedures: mind the gap! *Educational Studies in Mathematics*, 49(2), 149-170.
- Silver, E. A., Shapiro, L. J. & Deutsch, A. (1993). Sense making and the solution of division problems involving remainders. *Journal for Research in Mathematics Education*, 24(2), 117-135.
- Cai, J. & Silver, E. A. (1995). Solution processes and interpretations of solutions in solving a division-with-remainder story problem. *Journal for Research in Mathematics Education*, 26(4), 491-497.
- Fosnot, C. T. & Dolk, M. (2001). *Young Mathematicians at Work: Constructing Multiplication and Division*. Heinemann.
- Izsák, A. (2004). Teaching and learning two-digit multiplication. *Mathematical Thinking and Learning*, 6(1), 37-79.
- Ashlock, R. B. (2010). *Error Patterns in Computation* (10th ed.). Pearson.
- Van de Walle, J. A., Karp, K. S. & Bay-Williams, J. M. (2019). *Elementary and Middle School Mathematics: Teaching Developmentally* (10th ed.). Pearson.

---

## Grade 4: Measuring angles (4.MD.5-7)

Scope: angles as geometric shapes formed wherever two rays share an endpoint, measured with reference to a circle centred on that endpoint; a one-degree angle turns through 1/360 of a circle, and an angle that turns through n one-degree angles has a measure of n degrees (4.MD.5); measuring angles in whole-number degrees with a protractor and sketching angles of a given measure (4.MD.6); angle measure as additive, with missing parts found by addition and subtraction in diagrams and real-world problems (4.MD.7). It builds on Grade 3 lines, rays and right angles (ge-lines-angles: an angle compared with a square corner, judged by how wide it opens, not by its arm length). Reflex angles appear only as turns (270°, 360°); measuring them with a protractor is beyond the standard.

**1. Key ideas**
- **An angle is an amount of turn.** One arm turns about the vertex until it lies on the other; the size of the angle is how far it turned, not how long the arms are or where the picture sits on the page (Mitchelmore & White, 2000; Clements & Burns, 2000). Turning contexts (a door, a clock hand, a tap, a skateboard, a robot) come first because children already know them; the "static" picture of two rays is the trace a turn leaves behind.
- **A degree is a tiny, equal turn.** Cut a full turn into 360 equal wedges: each wedge is a one-degree turn, and an angle made of n of them measures n degrees (Progressions, Geometric Measurement). The wedge is a unit of angle in the same way a centimetre is a unit of length, so measuring an angle means counting how many unit wedges fill it.
- **Benchmarks give a sense of size:** a quarter turn is 90° (a right angle), half a right angle is 45°, a half turn is 180° (a straight angle), three quarters of a turn is 270° and a full turn is 360°. An estimate against these catches most protractor errors before they happen (an acute angle cannot be 130°).
- **A protractor is a ruler bent into a circle.** Its scale counts one-degree wedges from 0, just as a ruler counts centimetres from 0; its centre mark is the vertex and its baseline is the 0 line. Like a ruler, it only works when it starts in the right place: the centre on the vertex and the 0 line along one arm. Reading it is then "start at the 0 on that arm and count up to the other arm".
- **Two scales, one angle.** Most protractors print two scales running in opposite directions so that an angle can be measured from either arm. The scale to read is the one that starts at 0 on the arm the protractor is lined up with; the other scale shows 180° minus the angle.
- **Angles add.** When a ray splits an angle into parts that do not overlap, the parts add to the whole: 35° + 55° = 90°. A missing part is the whole take away the known part, which children find hard because the diagram shows the whole and the part side by side (Progressions; Carpenter et al. on part-part-whole problems).

**2. Representations and order**
1. **Turning in the body and in stories** (concrete): stand and turn a quarter, a half, a full turn; a door opening, a clock's minute hand in 15 minutes (90°). Turns before pictures (Smith, King & Hoyte, 2014; Wilson & Adams, 1992).
2. **An angle maker that sweeps** (the core tool): one arm fixed, the other turned about the vertex by dragging or stepping. The turn is shaded as a sweep and its degrees are written live, so the picture and the number change together (the general section's "link representations"). Steps of 1° and 5° on buttons and the keyboard; arms that can be lengthened without changing the reading, so arm length is visibly irrelevant.
3. **Wedges of a circle** (Bishop-style 1/360 turns): the sweep cut into unit wedges (10° wedges first, then one-degree wedges in a small angle), so "n degrees" is literally n wedges. This is the bridge from turning to measuring (Browning, Garza-Kling & Sundling, 2007; Lehrer, Jenkins & Osana, 1998; Van de Walle et al., 2019).
4. **The protractor as a bent ruler** (measuring tool): a protractor laid over the angle maker that the student must move and turn into place, not one that appears already lined up. The scale whose 0 lies on the lined-up arm is highlighted only once the protractor is aligned. A protractor that drops into place by itself hides exactly the decisions students get wrong.
5. **Part-whole angle diagrams** (additive): a ray splits an angle into two labelled parts with the whole shown as a bigger arc; the student moves the ray and sees "35° + 55° = 90°" update; then parts or the whole are hidden as "?". A bar model beside the diagram for missing-part stories.
6. **Symbols**: equations for angle parts (35 + x = 90, 90 − 35 = 55) and story problems.

**Interactions that matter:** dragging or stepping one arm while the sweep and the degrees update together; a full-turn range (0° to 360°) so 180°, 270° and 360° are reachable turns, not just pictures; moving and turning the protractor freely, with gentle snapping only when it is already close (centre within a few pixels, baseline within a few degrees), so the student still has to put it there; highlighting the scale that starts at 0 on the lined-up arm; angles shown in every orientation, with the base arm tilted or pointing left; a ray inside an angle that splits it into labelled parts that always add to the whole. **Avoid:** angles always drawn with a horizontal arm opening to the right (students then think that is what an angle looks like); a protractor that is pre-aligned in every task; reading off the degrees without ever estimating; long and short arms used inconsistently in comparison tasks without discussion.

**3. Misconception tags**
- `arm-length`: thinks longer arms (or a bigger drawing, or a longer arc) make a bigger angle; compares the distance between the arm tips instead of the turn (Clements & Battista, 1992; Devichi & Munier, 2013). Shared with Grade 3 (ge-lines-angles).
- `wrong-scale`: reads the scale that does not start at 0 on the lined-up arm, so reports 180° minus the angle (130° for a 50° angle); the most common protractor error (Van de Walle et al., 2019; Wilson & Adams, 1992).
- `misaligned`: does not line up the protractor: the centre mark is off the vertex, the bottom edge of the protractor is used instead of the 0 line, or the base arm sits on another mark (10°) and the reading is taken without counting from it (Progressions, Geometric Measurement; Van de Walle et al., 2019).
- `orientation`: thinks an angle's size depends on how it is turned on the page, or that an angle can only be measured when one arm is horizontal (Mitchelmore & White, 2000; Devichi & Munier, 2013). Related to Grade 3 `right-orientation`.
- `add-not-subtract`: for a missing part, adds the whole and the known part instead of subtracting (90° and 35° → 125°), because both numbers are in the diagram (Carpenter, Hiebert & Moser on missing-part problems; Progressions).
- `turn-units`: treats a full turn as 100° (or a right angle as 100°), or counts the wedges of a turn wrongly, so fractions of a turn give wrong degrees (a quarter turn = 25°). Observed in classrooms when degrees are first met; reported in Keiser (2004) and in the design notes of Browning et al. (2007).

**4. Practice sequence**
1. Turns and one-degree turns: how many degrees in a full, half and quarter turn; an angle made of n wedges; fractions of a turn; clock hands.
2. Benchmark angles: which benchmark is closest, acute, right, obtuse or straight; is this estimate reasonable? (with tilted angles and different arm lengths).
3. Line up the protractor: which placement is right; what is wrong with this one?
4. Read the protractor: which scale; the reading; a base arm on another mark (count from it).
5. Draw an angle: where does the second arm go; which scale's mark to use.
6. Add the parts: two or three parts to a whole, then stories.
7. The missing part: subtract from a right angle, a straight angle, a full turn or a given whole; stories.
8. Find the mistake: wrong scale, arm length, a misplaced protractor, adding a missing part, a tilted angle; mixed review.

Levels in each skill: L1 the model is shown (wedges, a benchmark corner, the protractor already over the angle); L2 the model on request; L3 symbols or a bare picture only; L4 a context or a reason (a story, a mistake to explain); L5 interleaved with earlier skills.

**5. Whiteboard guidance**
Draw the angle first and estimate against a benchmark ("it is a bit more than a right angle"). For measuring: put the centre mark on the vertex, lay the 0 line along one arm, ring the 0 that sits on that arm and trace the scale that starts there, count up to the other arm, write the reading, then compare with the estimate. For drawing: draw the first ray, line up the protractor, find the 0 on the ray, mark a dot at the given number on that scale, join the dot to the vertex. For adding: arc each part, write the parts and the whole as an equation. For a missing part: write the whole, take away the known part, and check by adding back. Include an incorrect example to critique: "Sam says this angle is 130°": the estimate says it is less than a right angle, Sam read the scale that starts at 180 on that arm; the right reading is 50°. Fade: first every step drawn; then the protractor drawn and the student reads it; then the equation alone with the picture as a check.

**6. Citations**
- Common Core Standards Writing Team (2019). *Progressions for the Common Core State Standards for Mathematics: Geometric Measurement, K-5*. https://achievethecore.org/page/254/progression-for-geometric-measurement
- Mitchelmore, M. C. & White, P. (2000). Development of angle concepts by progressive abstraction and generalisation. *Educational Studies in Mathematics*, 41(3), 209-238.
- Clements, D. H. & Burns, B. A. (2000). Students' development of strategies for turn and angle measure. *Educational Studies in Mathematics*, 41(1), 31-45.
- Clements, D. H. & Battista, M. T. (1992). Geometry and spatial reasoning. In D. Grouws (Ed.), *Handbook of Research on Mathematics Teaching and Learning*. Macmillan.
- Devichi, C. & Munier, V. (2013). About the concept of angle in elementary school: misconceptions and teaching sequences. *Journal of Mathematical Behavior*, 32(1), 1-19.
- Smith, C. P., King, B. & Hoyte, J. (2014). Learning angles through movement: critical actions for developing understanding in an embodied activity. *Journal of Mathematical Behavior*, 36, 95-108.
- Browning, C. A., Garza-Kling, G. & Sundling, E. H. (2007). What's your angle on angles? *Teaching Children Mathematics*, 14(5), 283-287.
- Lehrer, R., Jenkins, M. & Osana, H. (1998). Longitudinal study of children's reasoning about space and geometry. In R. Lehrer & D. Chazan (Eds.), *Designing Learning Environments for Developing Understanding of Geometry and Space*. Erlbaum.
- Keiser, J. M. (2004). Struggles with developing the concept of angle: comparing sixth-grade students' discourse to the history of the angle concept. *Mathematical Thinking and Learning*, 6(3), 285-306.
- Wilson, P. S. & Adams, V. M. (1992). A dynamic way to teach angle and angle measure. *Arithmetic Teacher*, 39(5), 6-13.
- Carpenter, T. P., Hiebert, J. & Moser, J. M. (1981). Problem structure and first-grade children's initial solution processes for simple addition and subtraction problems. *Journal for Research in Mathematics Education*, 12(1), 27-39.
- Van de Walle, J. A., Karp, K. S. & Bay-Williams, J. M. (2019). *Elementary and Middle School Mathematics: Teaching Developmentally* (10th ed.). Pearson. (Chapter on measurement: angles and the protractor.)

**Confirmation notes.** These sources are cited from general knowledge and were not checked online in this session. "Bishop-style 1/360 turns" is the build brief's name for the unit-wedge model; no specific Bishop source was identified here, so the wedge model rests on the Progressions and the wedge-based classroom studies above. The `turn-units` tag rests on classroom reports rather than a measured error rate.

---

## Grade 4: Adding fractions with like denominators (4.NF.3-4a)

**1. Key ideas**
- **The unit fraction is the counting unit.** 3/8 means 3 eighths, so 3 eighths + 2 eighths = 5 eighths, just as 3 apples + 2 apples = 5 apples. The denominator names the unit and does not change when we add or subtract; the numerator counts the units (Progressions 3-5 NF, 4.NF.3a). Saying the fraction in words ("three eighths") before writing it helps students hear the unit.
- **A fraction is a sum of unit fractions, and can be split in more than one way** (4.NF.3b): 3/8 = 1/8 + 1/8 + 1/8 = 1/8 + 2/8. Decomposing is the bridge from counting units to adding them, and the same idea later explains why a mixed number can be written as wholes plus a fraction (2 1/4 = 1 + 1 + 1/4 = 4/4 + 4/4 + 1/4 = 9/4).
- **A fraction is a multiple of a unit fraction** (4.NF.4a): 5/4 = 5 × 1/4. This is the same counting idea written as multiplication, and it prepares 4.NF.4b-c (3 × 2/5) and Grade 5 multiplication.
- **Mixed numbers and improper fractions name the same amount.** 11/4 is 11 fourths; 4 fourths make 1 whole, so 11/4 = 2 3/4. An improper fraction is a correct and often more useful name (it is easier to add with); it is not "wrong" or "unfinished".
- **Subtracting mixed numbers may need a whole regrouped into parts** (4.NF.3c): in 3 1/4 − 1 3/4 there are not enough fourths, so 1 whole is renamed 4/4: 3 1/4 = 2 5/4. This parallels breaking a ten in whole-number subtraction, except that a whole is d parts, not 10.
- **Stories** (4.NF.3d) are joining, separating and comparing situations with the same whole and the same unit (a 1 m ribbon in eighths, a pizza in sixths, a 1 km walk in tenths).

**2. Representations and order**
1. **Fraction strips (tape) of unit pieces** (concrete): a strip of 3 pieces of 1/8 is grouped and regrouped (1 + 2, then 1 + 1 + 1). The move is "cut or join, never add or remove", so the amount visibly stays the same while its name changes. Joining two strips end to end shows addition as counting on in eighths (IES 2010, Rec 2; Progressions 3-5 NF).
2. **The number line** (core): hops of 1/8 from 0, so 3/8 + 2/8 is 3 hops then 2 more. It shows that totals can pass 1 (7/8 + 3/8 = 10/8 lands past 1), which is where improper fractions and mixed numbers meet; and subtraction as what is left or as the distance between two points (Siegler et al. 2011 and the IES fractions guide put the number line at the centre of fraction learning).
3. **Wholes as full strips, parts as pieces**: a mixed number drawn as whole bars plus pieces. Regrouping is *cutting one whole bar into d pieces*, the visual that blocks the "borrow 10" habit.
4. **Symbols**: add or subtract the numerators, keep the denominator; convert by counting wholes (11 ÷ 4 = 2 R 3, so 2 3/4) and back (2 × 4 + 3 = 11).

**Interactions that matter:** tapping between unit pieces to cut or join (the equation rewrites the sum live: 3/8 = 1/8 + 2/8); grouping an improper fraction's pieces into wholes (11/4 = 4/4 + 4/4 + 3/4 = 2 3/4); tapping a whole bar to cut it into d parts when there are not enough to take away; pieces of one sum always on one scale with one whole. **Avoid:** circles cut into different numbers of parts, and any model where the two fractions seem to have different wholes; tools that let students make pieces of different sizes. In this module, keep denominators to 2, 3, 4, 5, 6, 8, 10 and 12 (4.NF), all with the same denominator.

**3. Misconception tags**
- `add-denominators`: 1/4 + 2/4 = 3/8 (adds the units as if they were counts too). The best-documented fraction-addition error; it treats the numerator and denominator as two separate whole numbers (whole-number bias; Ni & Zhou 2005; Siegler et al. 2011). A check: 3/8 is less than 1/2, but 2/4 alone is 1/2.
- `mixed-separate`: adds or subtracts the whole numbers, numerators and denominators of a mixed number as three separate whole numbers (2 1/4 + 1 2/4 = 3 3/8), the mixed-number form of `add-denominators`.
- `no-regroup`: in 3 1/4 − 1 3/4, takes the smaller fraction from the larger (3/4 − 1/4) and writes 2 2/4, or says "you can't". The same pattern as the "smaller from larger" error in whole-number subtraction (Fuson 1992). A related error regroups a whole as 10 parts (3 1/4 → 2 11/4), the tens habit; it is tagged `borrow-ten` here as in Grade 5.
- `improper-wrong`: believes an improper fraction is not a real number or a wrong answer ("5/4 is impossible: you can't have 5 out of 4"), often from the part-of-a-whole reading of fractions only. Shows up as refusing answers above 1 or as an incorrect "fix".
- `mixed-convert`: converts a mixed number by joining the whole and the numerator without the denominator (2 3/4 = 5/4: added 2 + 3) or by multiplying wrongly (2 3/4 = 6/4: 2 × 3); in the other direction writes 11/4 = 1 1/4 or drops the remainder.

**4. Practice sequence**
1. Decompose a fraction into unit fractions and into sums in more than one way (3/8 = 1/8 + 2/8).
2. Add like denominators, totals up to 1 (3 eighths + 2 eighths).
3. Subtract like denominators (what is left; the distance between two points).
4. A fraction as a multiple of a unit fraction (5/4 = 5 × 1/4; 7 × 1/10 = ?/10).
5. Mixed numbers to improper fractions and back (2 3/4 = 11/4; 11/4 = 2 3/4).
6. Add like denominators with totals above 1, written as a mixed number (5/6 + 4/6 = 9/6 = 1 3/6).
7. Add mixed numbers (with and without a carry into the wholes).
8. Subtract mixed numbers, including regrouping a whole.
9. Word problems (join, separate, compare); then mixed review.

Levels in each skill: L1 strip or number line shown and linked; L2 picture on request; L3 symbols only; L4 a reason, a mistake to explain or a story; L5 interleaved with earlier skills (Grade 3 unit fractions and Grade 4 equivalence).

**5. Whiteboard guidance**
Draw the unit pieces above the symbols and *say the unit*: "3 eighths and 2 eighths is 5 eighths, so 3/8 + 2/8 = 5/8". For decomposition, draw the same strip twice with different groupings and write both sums beside them. For mixed numbers, draw whole bars and pieces, then count the pieces (2 3/4: 4 + 4 + 3 = 11 fourths) or group pieces into wholes. For regrouping, show the whole bar being cut ("1 = 4/4"), then take away. Pair a correct example with an incorrect one: "Sam says 1/4 + 2/4 = 3/8": on the strip, 3/8 is less than the 2/4 he started with. Fade: the picture first, then the student says the unit, then symbols only.

**6. Citations**
- Common Core Standards Writing Team (2013). *Progressions for the Common Core State Standards in Mathematics: Number and Operations - Fractions, 3-5*. https://archive.math.arizona.edu/ime/progressions/
- IES/WWC (2010). *Developing Effective Fractions Instruction for Kindergarten Through 8th Grade* (Recs 2 and 3). https://ies.ed.gov/ncee/wwc/PracticeGuide/15
- Siegler, Thompson & Schneider (2011). An integrated theory of whole number and fractions development. *Cognitive Psychology*, 62, 273-296.
- Ni, Y. & Zhou, Y.-D. (2005). Teaching and learning fraction and rational numbers: the origins and implications of whole number bias. *Educational Psychologist*, 40(1), 27-52.
- Lamon, S. J. (2012). *Teaching Fractions and Ratios for Understanding* (3rd ed.). Routledge. (Unit fractions as the counting unit; improper fractions.)
- Fuson, K. C. (1992). Research on whole number addition and subtraction. In D. Grouws (Ed.), *Handbook of Research on Mathematics Teaching and Learning*. Macmillan. (Smaller-from-larger errors.)
- Van de Walle, J. A., Karp, K. S. & Bay-Williams, J. M. (2019). *Elementary and Middle School Mathematics: Teaching Developmentally* (10th ed.). Pearson. (Fraction operations: counting units, mixed numbers.)

**Confirmation notes.** These sources are cited from general knowledge and were not checked online in this session. The tags `mixed-separate`, `improper-wrong` and `mixed-convert` rest on classroom reports and textbook teacher guides rather than measured error rates.

---

## Grade 5: Adding and subtracting fractions with unlike denominators (5.NF.1-2)

**1. Key ideas**
- You can add only same-sized units: 1/2 + 1/3 needs a common unit (sixths), just as you cannot add 3 metres and 2 centimetres without converting.
- Renaming with an equivalent fraction (Grade 4) is the tool for making units match. The value does not change.
- Estimate with benchmarks to check reasonableness: 2/5 + 1/2 is a bit less than 1, and 1/2 + 1/3 cannot be 2/5 because 2/5 < 1/2.
- Mixed numbers: regroup 1 whole as n/n when subtracting.

**2. Representations and order**
1. **Fraction strips / tape**: lay 1/2 and 1/3 end to end, then find a strip size (sixths) that measures both exactly. This shows why a common denominator is needed.
2. **Area model with crosswise partitions**: cut halves vertically and thirds horizontally, which gives sixths on both. This makes the "multiply denominators" common denominator visible (Progressions 3-5 NF).
3. **Number line**: hops of 3/6 then 2/6. Good for subtraction as distance and for mixed numbers crossing a whole.
4. **Symbols**: rename, then add numerators, then simplify or convert.

**Interactions:** a "find a common unit" tool where students drag a ruler of n-ths until both pieces line up (it snaps only when exact); the linked equation shows the renamed fractions; an estimate step (a slider on the number line) *before* computing; regrouping a whole into n/n by tapping it. **Avoid:** separate circles with different partitions (comparing the sums is unreliable); the area model for fraction addition beyond simple cases, because it is easily confused with the area model for multiplication (Vig et al. 2014 use it as a breaking-point example). Keep it clearly as "same whole, same unit".

**3. Misconception tags**
- `add-across`: 1/2 + 1/3 = 2/5.
- `add-num-multiply-den`: 1/2 + 1/3 = 2/6.
- `rename-denominator-only`: 1/2 + 1/3 = 1/6 + 1/6 = 2/6.
- `subtract-across`: 3/4 − 1/3 = 2/1.
- `mixed-flip`: 3 1/4 − 1 3/4 = 2 2/4 (subtracted 1 from 3 in the fractions).
- `borrow-ten`: 3 1/4 → 2 11/4.
- `no-estimate`: answer bigger than 1 for 1/3 + 1/4, accepted without a check.
- `whole-part-dropped`: 2 1/2 + 1 1/3 = 5/6.

**4. Practice sequence**
1. Add or subtract like denominators, including totals above 1 (review).
2. Estimate sums and differences with benchmarks (is it more or less than 1/2, or than 1?).
3. Find a common denominator when one denominator is a multiple of the other (1/2 + 3/8).
4. Add unlike denominators that are coprime (1/3 + 1/4).
5. Subtract unlike denominators.
6. Choose a smaller common denominator (1/4 + 1/6 with twelfths, not 24ths).
7. Add mixed numbers.
8. Subtract mixed numbers with regrouping.
9. Word problems (5.NF.2), including spotting an unreasonable answer.

Levels: L1 strip/area model with snapping; L2 model on request plus estimate first; L3 symbols only; L4 larger denominators / three addends; L5 interleaved with Grade 4 equivalence and comparison.

**5. Whiteboard guidance**
Each example: (a) estimate on a number line, (b) show both strips, (c) show the common unit, (d) rename symbolically next to the picture, (e) add, (f) check against the estimate. Pair a correct worked example with an incorrect one (`add-across`). The visual shows 2/5 lies *below* 1/2, which cannot be right when 1/2 is one of the addends. Fade steps (c) to (e) in turn.

**6. Citations**
- IES/WWC (2010). *Developing Effective Fractions Instruction for K-8* (Rec 3: make sense of fraction computation). https://ies.ed.gov/ncee/wwc/PracticeGuide/15
- Common Core Standards Writing Team. *Progressions: NF 3-5*. https://archive.math.arizona.edu/ime/progressions/
- Vig, Murray & Star (2014). Model breaking points conceptualized. *Educational Psychology Review*, 26(1), 73-90. https://doi.org/10.1007/s10648-014-9254-6
- Booth et al. (2013), on incorrect examples (see Grade 9).
- Moyer-Packenham & Westenskow (2013). Effects of virtual manipulatives on student achievement. https://blogs.sd38.bc.ca/sd38mathandscience/wp-content/uploads/sites/14/2020/06/VMMetaAnalysisPaper.MoyerPackenhamWestenskow.pdf

---

## Grade 5: Decimal place value (5.NBT.1, 3, 4)

Scope: decimals to thousandths; reading and writing them in standard, word and expanded form; each place worth ten times the place to its right and one tenth of the place to its left (5.NBT.1); comparing two decimals with >, = and < (5.NBT.3); rounding to any place (5.NBT.4). Decimal arithmetic (5.NBT.7) and powers of ten (5.NBT.2) come later. Grade 4 has already met tenths and hundredths as fractions (4.NF.5-7: 3/10 = 30/100 = 0.30).

**1. Key ideas**
- A decimal is a number, not two whole numbers either side of a dot. The digits after the point count tenths, hundredths and thousandths of **one whole**, so their worth depends on their place, not on how many digits there are.
- The same ten-for-one rule runs through every place: 10 thousandths make 1 hundredth, 10 hundredths make 1 tenth, 10 tenths make 1 whole. So each place is worth ten times the place to its right (0.3 is ten times 0.03) and a tenth of the place to its left.
- The **ones** place is the centre of the place-value system, not the point. Tens and tenths, hundreds and hundredths mirror each other around the ones; there is no "oneths" place. The point only marks where the ones are.
- The same amount has many names: 0.4 = 4 tenths = 40 hundredths = 0.40 = 0.400. Zeros after the last digit add no value; a zero between digits (3.05) holds a place.
- Comparing decimals is comparing amounts of the same whole: start from the biggest place and compare place by place, or rename both in the same unit (0.5 = 50 hundredths, and 50 > 45).
- Rounding is a question about **position**: which of two benchmarks (two tenths, two wholes) is the number nearer to on the line? Halfway is the deciding mark, and a number exactly halfway rounds up by convention.

**2. Representations and order**
1. **The decimal grid** (concrete-representational, the core): one whole is a 10 × 10 square. A column is a tenth, a cell a hundredth, and a cell split into ten strips a thousandth. Shading 4 columns and 5 cells shows 0.45, and next to it 0.5 is visibly 5 whole columns, so the longer-is-larger idea meets a picture that contradicts it. The same whole is used every time, which is what makes the grid a good comparison tool (Cramer et al., 2009; Wearne & Hiebert, 1988). Its breaking point is the thousandths: a cell is too small to split by eye, so the model must **zoom** into one hundredth and say so.
2. **Base-ten blocks, re-scaled** (concrete): the flat is called 1, the rod 0.1 and the small cube 0.01. This links to Grade 2–4 trading (10 hundredths make a tenth) and makes regrouping physical. It breaks down when the unit moves: students who learned "the cube is one" must re-name every block, and thousandths need a big cube as the whole. Use it to connect to whole-number trading and say openly that the whole has changed (Progressions K-5 NBT; Vig, Murray & Star, 2014). The grid is a drawn flat, so the two models tell one story.
3. **The place-value chart** (representational to symbolic): ones, tenths, hundredths, thousandths columns with ×10 arrows pointing left and ÷10 arrows pointing right, extended from the whole-number chart the students know. Put the ones column in the middle and mark it, so the symmetry is around the ones, not the point (the "oneths" error). Used to write and read standard, word and expanded form: 3.405 = 3 × 1 + 4 × 1/10 + 0 × 1/100 + 5 × 1/1000 (5.NBT.3a).
4. **The decimal number line that zooms** (the core for comparing and rounding): 0 to 1 cut into tenths; zoom into the interval from 0.4 to 0.5 to see hundredths; zoom again to see thousandths. Each zoom is the same ten-for-one cut, so the line shows place value as well as size. Number-line work improves decimal magnitude knowledge, and with it comparison and estimation (Rittle-Johnson, Siegler & Alibali, 2001; IES/WWC, 2010, Rec. 2 recommends number lines for decimals as well as fractions). Rounding becomes: zoom to the interval between the two benchmarks, mark halfway, see which end the point is nearer.
5. **Symbols:** standard, word and expanded form; comparison with >, =, <; rounding notation. The models fade in that order.

**Interactions that matter:** shading a column writes "0.1" and shading cells adds hundredths, with the decimal, the place names and the expanded form changing at once; filling the tenth column one cell at a time until it **becomes** a tenth (0.09 + 0.01 = 0.10, not 0.010); a magnifier on one hundredth for thousandths, with the cell in the grid outlined so students see where the strips live; a number line under the grid that zooms to the interval of the finest place in use, so the shaded amount and its position are one thing; for rounding, a tap or arrow-key step to choose the interval to zoom into, then a choice of the nearer benchmark, with the halfway mark drawn and the distances on request. Constrain actions: the grid fills in reading order (column by column), so a picture always matches one decimal. **Avoid:** comparing two grids of different sizes; money as the first model (it stops at hundredths and invites "dollars and cents" thinking, so 2.5 becomes "2 riyals 5 halalas"); rules for comparing ("add zeros until they are the same length") before the meaning is secure, and the rounding rule ("5 or more, round up") taught as a digit rule with no line behind it.

**3. Misconception tags**
- `longer-larger`: treats the digits after the point as a whole number when comparing, so more digits means bigger: 0.45 > 0.5 "because 45 > 5", 0.123 > 0.4 (the "whole number rule"; Resnick et al., 1989; Steinle & Stacey, 1998, 2004). The most common decimal error in Grades 4-6.
- `shorter-larger`: thinks fewer digits means bigger, often after learning that tenths are bigger than hundredths or that 1/3 > 1/30: 0.3 > 0.35, 0.8 > 0.83 (the "fraction rule"; Resnick et al., 1989; Steinle & Stacey, 2004). It can appear *after* teaching that fixes longer-is-larger, so practice must test both directions.
- `decimal-as-whole`: treats the part after the point as its own whole number in counting, regrouping and naming: 0.9 + 0.1 = 0.10, the next hundredth after 0.09 is 0.010, 2.96 rounded to the nearest tenth is 2.10, 3.25 is read "three point twenty-five" with 25 thought of as twenty-five ones (Ashlock, 2010; Irwin, 2001).
- `place-shift`: puts a digit in the wrong place, usually by dropping a zero that holds a place: "six hundredths" written 0.6, 4 + 0.03 written 4.3, 2.07 read as "two and seven tenths" (Ashlock, 2010; Hiebert & Wearne, 1986).
- `trailing-zero`: believes zeros after the last digit change the value: 0.50 > 0.5, or 0.5 and 0.500 name different amounts (Steinle & Stacey, 2004; the related "zero makes small" idea: 0.05 > 0.5 is rare, so it is folded into `place-shift`).
- `oneths`: sees the point, not the ones place, as the centre of symmetry, so the first place after the point is "oneths" and 0.1 is "one oneth" or 1/1; usually shows up when naming places or matching 0.3 with 3/10 (Steinle, 2004; Stacey et al., 2001).
- `round-truncate`: cuts digits off instead of rounding: 4.67 to the nearest tenth becomes 4.6, because the student is following "drop the rest" rather than looking at which tenth is nearer.
- `round-place`: rounds to the wrong place (to the nearest whole when asked for tenths, or decides by the wrong digit: 3.48 to the nearest tenth by looking at the 3), or rounds twice in a chain (3.448 → 3.45 → 3.5).

**4. Practice sequence**
1. Read the grid: name the decimal shown in tenths, hundredths, thousandths (zoomed); build a decimal on the grid.
2. Standard, word and expanded form, both ways, including zeros that hold a place (3.05, 0.007).
3. Ten times and one tenth: how many hundredths in 0.4? 0.3 is ten times which number? 10 hundredths make 1 tenth.
4. Place and read decimals on a zooming number line (which tenths is 0.47 between?).
5. Compare two decimals, including equal ones with trailing zeros and pairs that test both longer-larger and shorter-larger.
6. Order three decimals.
7. Round to the nearest whole, tenth or hundredth on the line, then without it.
8. Contexts: race times, rainfall, prices and lengths; mixed review with Grade 4 tenths and hundredths as fractions.

Levels in each skill: L1 grid or line shown and linked; L2 model on request; L3 symbols only; L4 justify (choose a reason, find the mistake) or a context; L5 interleaved with earlier skills.

**5. Whiteboard guidance**
Draw the grid or the line first and write the symbols beside it, so "4 columns = 4 tenths = 0.4" is read off the picture. For comparisons, shade both numbers on two grids of the same size, then write both in the same unit (0.50 and 0.45 as 50 and 45 hundredths) and place both on one line. Include an incorrect example to critique (Durkin & Rittle-Johnson, 2012, found that comparing correct and incorrect decimal examples improved magnitude knowledge and reduced misconceptions): "Lina says 0.45 > 0.5 because 45 > 5": show the two grids, five full columns against four and a half. For rounding, zoom the line to the two benchmarks, mark halfway, put the point, and only then write the rounded number; an incorrect example of `round-truncate` (4.67 → 4.6) shows the point sitting past halfway. Fade: first the picture and symbols are drawn together; then the picture is drawn and the student writes the symbols; then symbols alone with the line as a check.

**6. Citations**
- Common Core Standards Writing Team (2015). *Progressions for the Common Core State Standards in Mathematics: Number and Operations in Base Ten, K-5* (Grade 5 decimals). https://archive.math.arizona.edu/ime/progressions/
- Resnick, L. B., Nesher, P., Leonard, F., Magone, M., Omanson, S. & Peled, I. (1989). Conceptual bases of arithmetic errors: the case of decimal fractions. *Journal for Research in Mathematics Education*, 20(1), 8-27.
- Steinle, V. & Stacey, K. (1998). The incidence of misconceptions of decimal notation amongst students in Grades 5 to 10. *Proceedings of MERGA 21*; and Steinle, V. (2004). *Changes with age in students' misconceptions of decimal numbers* (PhD thesis, University of Melbourne).
- Stacey, K., Helme, S., Steinle, V., Baturo, A., Irwin, K. & Bana, J. (2001). Preservice teachers' knowledge of difficulties in decimal numeration. *Journal of Mathematics Teacher Education*, 4(3), 205-225.
- Durkin, K. & Rittle-Johnson, B. (2012). The effectiveness of using incorrect examples to support learning about decimal magnitude. *Learning and Instruction*, 22(3), 206-214.
- Rittle-Johnson, B., Siegler, R. S. & Alibali, M. W. (2001). Developing conceptual understanding and procedural skill in mathematics: an iterative process. *Journal of Educational Psychology*, 93(2), 346-362.
- Cramer, K., Monson, D., Wyberg, T., Leavitt, S. & Whitney, S. B. (2009). Models for initial decimal ideas. *Teaching Children Mathematics*, 16(2), 106-117.
- Wearne, D. & Hiebert, J. (1988). A cognitive approach to meaningful mathematics instruction: testing a local theory using decimal numbers. *Journal for Research in Mathematics Education*, 19(5), 371-384; and Hiebert, J. & Wearne, D. (1986). Procedures over concepts: the acquisition of decimal number knowledge. In J. Hiebert (Ed.), *Conceptual and Procedural Knowledge*. Erlbaum.
- Irwin, K. C. (2001). Using everyday knowledge of decimals to enhance understanding. *Journal for Research in Mathematics Education*, 32(4), 399-420.
- Ashlock, R. B. (2010). *Error Patterns in Computation* (10th ed.). Pearson.
- IES/WWC (2010). *Developing Effective Fractions Instruction for K-8* (Rec. 2: number lines, including decimals). https://ies.ed.gov/ncee/wwc/PracticeGuide/15
- Vig, Murray & Star (2014), on model breaking points (see Grade 5 fractions).

**Confirmation notes.** This section was written without web access to the sources, so every citation above is from general knowledge of the decimal literature and was not checked online in this session; titles, volumes and pages should be confirmed before they are quoted. The tags `round-truncate` and `round-place` rest on curriculum guidance (Progressions, 5.NBT.4) and common classroom error lists rather than on a dedicated study of decimal rounding errors, which was not found.

---

## Grade 5: Adding and subtracting decimals (5.NBT.7)

Scope: adding and subtracting decimals to hundredths, using concrete models or drawings and strategies based on place value and the relationship between addition and subtraction, and relating the strategy to a written method (CCSS 5.NBT.7); whole numbers with decimals (3 − 1.25, 4 + 0.6); estimating to check; money (riyals and halalas) and measurement (metres, litres, kilograms) contexts. It builds on the Grade 4 column methods for whole numbers (4.NBT.4) and on the Grade 5 decimal place value module (5.NBT.1, 3). Multiplying and dividing decimals (also 5.NBT.7) are left for later.

**1. Key ideas**
- Adding and subtracting decimals is the same as adding and subtracting whole numbers: **like units are added to like units**. Tenths go with tenths and hundredths with hundredths, just as tens go with tens (Progressions K-5 NBT). The written method is a record of that, so the places, and therefore the points, must line up; the digits on the right need not.
- The ten-for-one trade works across the point exactly as it does elsewhere: 10 hundredths make 1 tenth, and 10 tenths make 1 whole. 0.7 + 0.5 is 12 tenths, which is 1 whole and 2 tenths (1.2), not 0.12. Subtraction trades the other way: 1 tenth is 10 hundredths, 1 whole is 10 tenths.
- A whole number has a decimal point too, after its ones: 3 = 3.0 = 3.00. Writing the zeros gives every place a digit to work with, so 3 − 1.25 becomes 3.00 − 1.25, and the trade (1 whole → 10 tenths → 9 tenths and 10 hundredths) has somewhere to happen.
- Zeros written after the last digit do not change the value (from 5.NBT.3), which is why 2.5 can be written 2.50 to line up with 1.25.
- An estimate with whole numbers or friendly decimals predicts the size of the answer and catches place errors: 2.5 + 1.25 is about 3 + 1 = 4, so 1.50 and 37.5 cannot be right (Reys et al., 2012).
- Addition and subtraction are inverses: 3.75 − 1.25 = 2.5 because 2.5 + 1.25 = 3.75, which gives a check and a way to think about "how much more".

**2. Representations and order**
1. **Money** (familiar, concrete): riyals and halalas, with 1 riyal = 100 halalas, so a 10-halala coin is a tenth of a riyal and a halala a hundredth. Students already add prices informally. Use it to motivate, not as the first model of a decimal: money only goes to hundredths, 2.5 riyals invites "2 riyals 5 halalas", and halalas are rarely counted one by one (Irwin, 2001; the Grade 5 decimals section).
2. **The decimal grid, with pieces to combine and take away** (the core): one whole is the 10 × 10 grid, a tenth is a column of 10 cells and a hundredth is one cell (the same grid as g5-decimals). The two amounts are shown as pieces on a place-value mat (wholes, tenths, hundredths). Adding puts the pieces together; when there are 10 or more hundredths, the student trades 10 of them for a column, and 10 columns for a whole. Subtracting takes pieces away; when there are not enough hundredths, the student trades a column for 10 cells. Every move writes the column method beside the mat, with the carried or traded digits (Wearne & Hiebert, 1988; Fuson et al., 1997, on linking blocks to the written record).
3. **The open number line** (representational): jumps of a whole, then tenths, then hundredths (2.5 + 1.25: 2.5 → 3.5 → 3.7 → 3.75), or a "counting up" difference for subtraction (1.25 → 2 → 3: 0.75 + 1 = 1.75). It supports estimation and mental strategies, not only the column method.
4. **The column method with places lined up** (symbols): a place-value header (ones . tenths hundredths), the points in one column, empty places filled with zeros, little trade digits. The model fades, then the header, then the zeros are written by the student.

**Interactions that matter:** pieces that sit in their own place on the mat, so "lining up" is a property of the model, not a rule; a trade button that is only allowed when ten pieces are there (adding) or when a place has too few to take away (subtracting), with the trade written in the record as it happens; the record built live with the points lined up and missing places shown as zeros; taking away the whole amount of one place at a time, so the student sees which place needs a trade. **Avoid:** "line up the right-hand digits" or "line up the last digits" (true only for whole numbers); "add a zero to make them the same length" taught as a trick without the meaning of 2.5 = 2.50; money as the only model; calculators before estimation.

**3. Misconception tags**
- `right-align`: lines up the last digits as for whole numbers, so the places do not match: 2.5 + 1.25 written with the 5 under the 5 gives 1.50; 4.3 + 2.15 = 2.58 (Hiebert & Wearne, 1985, 1986; Ashlock, 2010). The most frequent decimal addition error in the early studies.
- `ignore-point`: works with the digits as whole numbers and leaves the point out of the answer, or adds the parts either side of the point separately: 2.5 + 1.25 = 375, 1.6 + 2.7 = 3.13 (ones 3, "parts" 13) (Hiebert & Wearne, 1986; Resnick et al., 1989).
- `no-trade`: does not trade across the point: 0.7 + 0.5 = 0.12, 0.48 + 0.35 = 0.713 (13 hundredths written in one place); in subtraction takes the smaller digit from the larger in each place: 0.52 − 0.38 = 0.26 (Ashlock, 2010; the same "smaller from larger" bug as with whole numbers, Brown & Burton, 1978).
- `place-error`: the digits are right but the point is in the wrong place, so the answer is ten or a hundred times too big or small (too long or too short): 2.5 + 1.25 = 37.5 or 0.375; 6.4 − 2.15 = 42.5. An estimate catches it (Reys et al., 2012).
- `whole-as-tenths`: lines a whole number up with the tenths, treating 3 as 0.3: 3 + 1.25 = 1.55; 5.75 − 3 = 5.45 (Hiebert & Wearne, 1985; Ashlock, 2010).
- `no-placeholder`: in 3 − 1.25 (or 5.3 − 2.17) leaves the empty places blank instead of writing zeros, and brings the bottom digits down: 3 − 1.25 = 2.25, 6 − 2.4 = 4.4, 5.3 − 2.17 = 3.27 (Ashlock, 2010; Steinle & Stacey, 2004, on zeros).
- `no-estimate`: accepts an answer far from an estimate, or cannot say about how big the answer should be (Reys et al., 2012).

**4. Practice sequence**
1. Add on the grid: two amounts as pieces, combine, trade 10 hundredths for a tenth; read the total.
2. Trades across the point: 13 hundredths = 1 tenth 3 hundredths; 0.7 + 0.5 = 1.2; 1 whole = 10 tenths = 100 hundredths.
3. Line up the places: which layout is lined up; write 2.5 as 2.50 and 3 as 3.00 to line up with 1.25.
4. Add with the column method: no trade, then a trade into the tenths and into the ones, then different numbers of places.
5. Subtract with the column method: no trade, then trading a tenth or a whole, then different numbers of places.
6. Whole numbers and decimals: 3 − 1.25, 4 + 0.65, 5.75 − 3, with the zeros written.
7. Estimate to check: about how much, and which answer is reasonable.
8. Find the mistake: right-aligned digits, a lost point, a missing trade, a missing zero.
9. Stories with money and measures (riyals and halalas, metres, litres, kilograms), add or subtract; mixed review with the Grade 5 place value skills.

Levels in each skill: L1 the mat or grid shown; L2 the model on request; L3 symbols only; L4 a story, a reason or a mistake to find; L5 interleaved with earlier skills.

**5. Whiteboard guidance**
Draw the two amounts as pieces on a place-value mat (wholes, columns, cells) and, beside them, the column record with a header (O . t h) and the points lined up. Combine (or take away) one place at a time from the right, writing each digit as it is found; when 10 cells are made, circle them, turn them into a column and write the small 1 over the tenths, so the trade on the mat and the digit in the record appear together. For a whole number, write the point and the zeros first ("3 is 3.00"). Start or finish with an estimate. Include an incorrect example to critique (Durkin & Rittle-Johnson, 2012; Booth et al., 2013): "Lina lined up the last digits: 2.5 + 1.25 = 1.50", with the mat showing that her 5 tenths sat in the hundredths. Fade: first everything drawn; then the mat drawn and the student writes the record; then the record alone with the estimate as the check.

**6. Citations**
- Common Core Standards Writing Team (2015). *Progressions for the Common Core State Standards in Mathematics: Number and Operations in Base Ten, K-5* (Grade 5, decimal addition and subtraction). https://archive.math.arizona.edu/ime/progressions/
- Hiebert, J. & Wearne, D. (1985). A model of students' decimal computation procedures. *Cognition and Instruction*, 2(3-4), 175-205.
- Hiebert, J. & Wearne, D. (1986). Procedures over concepts: the acquisition of decimal number knowledge. In J. Hiebert (Ed.), *Conceptual and Procedural Knowledge: The Case of Mathematics*. Erlbaum.
- Wearne, D. & Hiebert, J. (1988). A cognitive approach to meaningful mathematics instruction: testing a local theory using decimal numbers. *Journal for Research in Mathematics Education*, 19(5), 371-384.
- Fuson, K. C., Wearne, D., Hiebert, J. C., Murray, H. G., Human, P. G., Olivier, A. I., Carpenter, T. P. & Fennema, E. (1997). Children's conceptual structures for multidigit numbers and methods of multidigit addition and subtraction. *Journal for Research in Mathematics Education*, 28(2), 130-162.
- Brown, J. S. & Burton, R. R. (1978). Diagnostic models for procedural bugs in basic mathematical skills. *Cognitive Science*, 2(2), 155-192.
- Resnick, L. B. et al. (1989), Steinle & Stacey (2004), Irwin (2001), Durkin & Rittle-Johnson (2012): see the Grade 5 decimal place value section.
- Booth, J. L., Lange, K. E., Koedinger, K. R. & Newton, K. J. (2013). Using example problems to improve student learning in algebra: differentiating between correct and incorrect examples. *Learning and Instruction*, 25, 24-34.
- Reys, R., Lindquist, M., Lambdin, D. & Smith, N. (2012). *Helping Children Learn Mathematics* (10th ed.). Wiley (estimation with decimals).
- Ashlock, R. B. (2010). *Error Patterns in Computation* (10th ed.). Pearson.

**Confirmation notes.** Written without web access, like the section before it: the citations are from general knowledge and should be checked before they are quoted. `ignore-point`, `place-error` and `no-placeholder` are separated here for feedback; the studies above often report them together as "syntax" errors with the point (Hiebert & Wearne, 1985). The g5-dec-add lesson uses the decimal grid's 'add' and 'sub' modes (g23/decgrid.js), and money pictures for stories; the open number line (representation 3) is left to the teacher for now.

---

## Grade 5: Multiplying and dividing decimals (5.NBT.2, 5.NBT.7)

Scope: multiplying and dividing by 10, 100 and 1000, and by 0.1 and 0.01, explained by place value (5.NBT.2, with the powers of ten written as 10², 10³ where the class is ready); multiplying and dividing decimals to hundredths with concrete models or drawings and strategies based on place value, properties of operations and the relationship between multiplication and division, and relating the strategy to a written method (5.NBT.7). Within that: a whole number times a decimal (3 × 0.4), a decimal times a decimal (0.3 × 0.4, 1.2 × 0.3), a decimal divided by a whole number (4.8 ÷ 4), and a whole number or a decimal divided by a decimal (1.6 ÷ 0.2); estimating to place the point; checking by the inverse. It builds on Grade 4 multiplication and division with area models (4.NBT.5-6), Grade 5 decimal place value (each place is ten times the place to its right, 5.NBT.1) and decimal addition (5.NBT.7). The standard algorithm for decimals is Grade 6 (6.NS.3).

**1. Key ideas**
- **Multiplying or dividing by 10 moves every digit one place**, because each place is worth ten times the place to its right. 3.45 × 10 = 34.5: the 3 ones become 3 tens, the 4 tenths 4 ones, the 5 hundredths 5 tenths. The point does not move: it always sits after the ones. "Add a zero" is a whole-number shortcut that is false for decimals (3.45 × 10 is not 3.450), and zeros appear only to hold empty places (3.4 × 100 = 340; 3.4 ÷ 100 = 0.034). Multiplying by 0.1 is the same as dividing by 10, and by 0.01 the same as dividing by 100 (Progressions K-5 NBT).
- **A whole number times a decimal is repeated groups** of a decimal amount, so it is counting units: 3 × 0.4 is 3 groups of 4 tenths, 12 tenths, which is 1.2. Trades work across the point exactly as in adding.
- **A decimal times a decimal is a part of a part.** On a whole square, 0.3 × 0.4 is 3 tenths of the width by 4 tenths of the height: the overlap is 12 of the 100 small squares, 12 hundredths, so 0.12. Tenths times tenths make hundredths, just as tens times tens make hundreds. The product can be smaller than both factors, because taking a part of something that is less than 1 shrinks it.
- **Estimate first, then place the point.** 2.4 × 3.1 is about 2 × 3 = 6, so the digits 744 must be 7.44, not 74.4 or 0.744. Counting decimal places gives the same answer, but only as a shortcut that the area model or an estimate explains; taught alone it is applied blindly (to division, or after dropping a zero).
- **Dividing a decimal by a whole number is fair sharing** with trades: 4.8 ÷ 4 shares 4 wholes (1 each), then 8 tenths (2 each), so 1.2. When a place does not share equally, the leftover is traded for ten of the next place, as with whole numbers.
- **Dividing by a decimal is measuring:** 1.6 ÷ 0.2 asks how many 0.2s are in 1.6. Counting groups on the grid gives 8. Multiplying both numbers by 10 keeps the answer (16 ÷ 2 = 8), because both are now counted in tenths; scaling only one of them changes it.
- Multiplying by a number less than 1 gives less than you started with, and dividing by a number less than 1 gives more: 0.5 × 8 = 4 and 4 ÷ 0.5 = 8. Neither "multiplying makes bigger" nor "dividing makes smaller" is a rule.
- Multiplication and division undo each other, so every quotient can be checked: 4.8 ÷ 4 = 1.2 because 1.2 × 4 = 4.8.

**2. Representations and order**
1. **The place-value chart with sliding digits** (the core for powers of ten): columns from thousands to thousandths with the point fixed after the ones, and × 10 / ÷ 10 buttons that slide **all the digits** one place left or right. Empty places that need holding fill with a grey zero. The chart makes "the digits move, the point stays" visible and gives no foothold to "add a zero" (Progressions K-5 NBT; Hiebert & Wearne, 1986, on syntax rules for the point). Multiplying by 0.1 is shown as the same slide as ÷ 10.
2. **Groups on the place-value mat** (concrete, for a whole number times a decimal): the decimal grid's pieces (wholes, tenth columns, hundredth cells) laid out as n equal rows, put together and traded. It is the same mat as decimal addition, so 3 × 0.4 is visibly 0.4 + 0.4 + 0.4 (Wearne & Hiebert, 1988; Fuson et al., 1997).
3. **The hundredths grid as an area model** (the core for a decimal times a decimal): one whole is the 10 × 10 square. Shade a tenths across (columns) and b tenths down (rows): the overlap is the product in hundredths. Two or three grids side by side extend it past 1 (1.2 × 0.3). It continues the Grade 4 area model (pvarea) and the Grade 5 fraction model (3/10 × 4/10 = 12/100), so the decimal and fraction stories agree (Rathouz, 2011; Cramer et al., 2009). Breaking point: hundredths times hundredths would need ten-thousandths, too small to see; the grid is used only for tenths times tenths (and wholes and tenths times tenths), and the pattern is extended by place value.
4. **Sharing on the place-value mat** (for a decimal divided by a whole number): the amount sits in a "to share" row; n group rows below receive equal shares of the wholes, then the tenths, then the hundredths, with a trade button that turns a leftover whole into 10 tenths (or a tenth into 10 hundredths) only when the place cannot be shared (Progressions K-5 NBT; the Grade 4 division module uses the same partial-quotient idea).
5. **Measuring on the grid** (for dividing by a decimal): the dividend is shaded across grids, and each tap rings off the next group of the divisor's size until nothing is left; the count is the quotient. A scaling strip beside it writes 1.6 ÷ 0.2 = 16 ÷ 2 (both in tenths) (Sowder, 1988, on measurement division; Ma, 1999).
6. **Symbols:** the equation with an estimate beside it ("2.4 × 3.1 ≈ 2 × 3 = 6"), the inverse check, and later the counting-places shortcut named as a check that the estimate explains. The models fade in that order.

**Interactions that matter:** slide buttons that move every digit at once, with the point drawn fixed and the live equation "3.45 × 10 = 34.5"; groups that only combine whole and then trade, as in adding; area steppers ("across", "down") that shade columns and rows in two colours with the overlap in a third, writing "3 tenths × 4 tenths = 12 hundredths = 0.12"; share buttons that hand out one place at a time and refuse to trade while a place can still be shared; a group button that rings off one divisor-sized piece at a time and keeps count. Constrain actions: the point never moves on the chart, the grid shades only whole tenths across and down, and shares are always equal. **Avoid:** "move the point" or "add a zero" taught as rules; "count the decimal places" before any model or estimate; calculators before estimating; money as the only model (it stops at hundredths and hides 0.3 × 0.4).

**3. Misconception tags**
- `bigger-smaller`: believes multiplying always makes a number bigger and dividing always makes it smaller, so rejects 0.5 × 8 = 4 or 4 ÷ 0.5 = 8, picks the wrong operation in stories, and judges answers by this rule (Bell, Swan & Taylor, 1981; Graeber & Tirosh, 1990; Fischbein et al., 1985, on intuitive models of multiplication and division). The most persistent decimal error into secondary school.
- `add-zero`: multiplies by 10 by writing a zero on the end (3.4 × 10 = 3.40, 0.25 × 100 = 0.2500) or divides by 10 by taking one off; the whole-number shortcut carried over (Progressions K-5 NBT; Ashlock, 2010).
- `shift-way`: moves the digits the wrong number of places or the wrong way: 3.4 × 100 = 34, 5.6 ÷ 10 = 56, 7 × 0.1 = 70 (treats × 0.1 as × 10) (Ashlock, 2010; Hiebert & Wearne, 1986).
- `point-align`: places the point by lining up the points as in adding, so the product keeps the decimal places of one factor: 0.3 × 0.4 = 1.2, 1.5 × 0.3 = 4.5; the conceptual root is "tenths times tenths give tenths" (Hiebert & Wearne, 1985; Lortie-Forgues, Tian & Siegler, 2015, review).
- `count-places`: applies "count the decimal places" without understanding: drops a zero first (0.4 × 0.5 = 20, "two places", 0.02), counts places in division (4.8 ÷ 4 = 0.12, 1.6 ÷ 0.2 = 0.08), or counts from the wrong end (Hiebert & Wearne, 1985; Rathouz, 2011).
- `place-error`: the digits are right but the point is elsewhere, so the answer is ten or a hundred times too big or small: 3 × 0.4 = 0.12 or 12, 4.8 ÷ 4 = 12. An estimate catches it (Reys et al., 2012).
- `scale-one`: in dividing by a decimal, multiplies only the divisor (or only the dividend) by 10: 1.6 ÷ 0.2 becomes 1.6 ÷ 2 = 0.8; or divides the smaller by the larger (Sowder, 1988; Ma, 1999).
- `no-estimate`: accepts a product or quotient far from an estimate, or cannot say about how big it should be (Reys et al., 2012).

**4. Practice sequence**
1. Powers of ten on the chart: × and ÷ by 10, 100 and 1000, then by 0.1 and 0.01, including results that need zeros to hold places (3.4 × 100, 0.6 ÷ 100) and patterns (2.5, 25, 250, 2500).
2. A whole number times a decimal: groups on the mat, then 4 × 0.35 and 6 × 1.25 in symbols, with the trades.
3. A decimal times a decimal on the hundredths grid: read the overlap, then tenths times tenths in symbols, then a whole and tenths times tenths (1.2 × 0.3).
4. Estimate to place the point: given the digits of a product or quotient, choose where the point goes; is the product more or less than each factor?
5. A decimal divided by a whole number: sharing on the mat with trades, then 7.2 ÷ 3 and 5.25 ÷ 5 in symbols.
6. Dividing by a decimal: how many 0.2s in 1.6 on the grid, then scaling both numbers by 10 (1.6 ÷ 0.2 = 16 ÷ 2), then whole numbers divided by a decimal (3 ÷ 0.5).
7. Find the mistake: "add a zero", points lined up, 0.3 × 0.4 = 1.2, only one number scaled; check with the inverse.
8. Stories with riyals and halalas, metres of fabric, litres of juice; mixed review with decimal addition and place value.

Levels in each skill: L1 the chart, mat or grid shown; L2 the model on request; L3 symbols only; L4 a story, a reason or a mistake to find; L5 interleaved with earlier skills.

**5. Whiteboard guidance**
Draw the model first and write the symbols beside it. For powers of ten, draw the chart with the point fixed and an arrow under every digit as it slides, then the equation. For a whole number times a decimal, draw the groups, put them together, circle ten tenths and turn them into a whole. For a decimal times a decimal, start with the estimate, then shade the columns and the rows on the grid, count the overlap and write "3 tenths × 4 tenths = 12 hundredths". For sharing, deal each place in turn and write each group's share. For dividing by a decimal, ring the groups on the grid, then write both numbers in tenths. End every example with a check by the inverse. Include an incorrect example to critique (Durkin & Rittle-Johnson, 2012; Booth et al., 2013): "Sam says 0.3 × 0.4 = 1.2": the grid shows 12 small squares, not 12 columns, and 1.2 is bigger than both factors. Fade: first everything drawn; then the model drawn and the student writes the symbols; then symbols alone with the estimate as the check.

**6. Citations**
- Common Core Standards Writing Team (2015). *Progressions for the Common Core State Standards in Mathematics: Number and Operations in Base Ten, K-5* (Grade 5, powers of ten and decimal multiplication and division). https://archive.math.arizona.edu/ime/progressions/
- Bell, A., Swan, M. & Taylor, G. (1981). Choice of operation in verbal problems with decimal numbers. *Educational Studies in Mathematics*, 12(4), 399-420.
- Fischbein, E., Deri, M., Nello, M. S. & Marino, M. S. (1985). The role of implicit models in solving verbal problems in multiplication and division. *Journal for Research in Mathematics Education*, 16(1), 3-17.
- Graeber, A. O. & Tirosh, D. (1990). Insights fourth and fifth graders bring to multiplication and division with decimals. *Educational Studies in Mathematics*, 21(6), 565-588.
- Hiebert, J. & Wearne, D. (1985). A model of students' decimal computation procedures. *Cognition and Instruction*, 2(3-4), 175-205; and (1986) in *Conceptual and Procedural Knowledge*. Erlbaum.
- Lortie-Forgues, H., Tian, J. & Siegler, R. S. (2015). Why is learning fraction and decimal arithmetic so difficult? *Developmental Review*, 38, 201-221.
- Rathouz, M. (2011). Visualizing decimal multiplication with area models: opportunities and challenges. *IUMPST: The Journal*, 2.
- Sowder, J. (1988). Mental computation and number comparison: their roles in the development of number sense and computational estimation. In J. Hiebert & M. Behr (Eds.), *Number Concepts and Operations in the Middle Grades*. NCTM.
- Ma, L. (1999). *Knowing and Teaching Elementary Mathematics*. Erlbaum (division by fractions and decimals as measurement).
- Cramer et al. (2009), Wearne & Hiebert (1988), Fuson et al. (1997), Durkin & Rittle-Johnson (2012), Booth et al. (2013), Reys et al. (2012), Ashlock (2010): see the two Grade 5 decimal sections above.

**Confirmation notes.** Written without web access, like the two sections before it: every citation is from general knowledge of the literature and must be confirmed (titles, volumes, pages, and for Rathouz 2011 the journal details) before it is quoted. `count-places` and `scale-one` are named here for feedback; the studies above describe them inside broader "syntax rule" and "choice of operation" findings rather than as separate categories. The g5-dec-mult lesson uses new modes of the decimal grid (g23/decgrid.js): 'shift' (the place-value chart), 'times' (groups on the mat), 'area' (the hundredths grid as an area model), 'share' (sharing on the mat) and 'measure' (groups of a decimal on the grid).

---

## Grade 5: Volume (5.MD.3-5)

Scope: volume as an attribute of solid figures, measured by packing with unit cubes with no gaps or overlaps (5.MD.3); counting unit cubes in cubic centimetres, cubic metres and improvised cubic units (5.MD.4); relating volume to multiplication and addition for right rectangular prisms: packing shows that V = l × w × h and V = B × h, where B is the area of the base, so the volume is the base layer times the number of layers (5.MD.5a-b); and volume as additive: the volume of two non-overlapping boxes joined together is the sum of their volumes (5.MD.5c). Builds on Grade 3 area as tiling with unit squares (3.MD.5-7, ge-area-tiles, ge-area-multiply) and on Grade 4 multi-digit multiplication. Surface area and nets are Grade 6.

**1. Key ideas**
- Volume is how much space a solid takes up. It is measured by filling the solid with copies of a unit, a cube of side 1, packed with **no gaps and no overlaps**, just as area is measured by tiling with unit squares. A unit cube has a volume of 1 cubic unit; a cube 1 cm on each side is 1 cubic centimetre (1 cm³).
- The unit tells the kind of measure: length in units (cm), area in square units (cm²), volume in cubic units (cm³). The ³ means three lengths are multiplied, not "cm times 3".
- A box packed with cubes is made of **layers**. The bottom layer is an array of l rows of w cubes, so it holds l × w cubes, the same number as the area of the base. There are h equal layers, so the box holds (l × w) × h cubes. Seeing the layers is the step between counting one by one and the formula (Battista & Clements, 1996; Progressions K-5 Geometric Measurement).
- **V = l × w × h** and **V = B × h** say the same thing: B (the base area) is the number of cubes in one layer and h is the number of layers. Any face can be the base, because multiplication is associative and commutative: (4 × 3) × 5 = 4 × (3 × 5).
- Volume is additive: a solid made of two boxes that touch but do not overlap has the volume of one plus the volume of the other. Each cube must be counted exactly once, so the solid is split into two boxes along one cut, and the lengths of each part are found first.
- Volume is not the number of faces you can see, not the sum of the edges and not the area of one face.

**2. Representations and order**
1. **Building with cubes** (concrete): pack a small box (an open box or an outline) with cubes, first one at a time, then in rows. Students who build before they count are far more accurate with drawings later (Battista & Clements, 1996). Packing an empty box, rather than counting a finished stack, makes "no gaps, no overlaps" visible and shows that the inside cubes are there. A virtual builder with a box outline that fills row by row and layer by layer keeps every count honest (a constrained action: a cube can only go into the next empty place).
2. **Counting layers** (pictorial): the same box seen as a stack of equal layers; "explode" the layers apart so each one is a flat array, count one layer (rows × columns, the area of the base), then count the layers. Moving from one-by-one counting to layer counting is the key structuring step (Battista & Clements, 1996; Battista, 1999; Ben-Haim, Lappan & Houang, 1985).
3. **The labelled box drawing** (representational): a box drawn in oblique or isometric view with its edge lengths written on it and the cube grid faded out. The layers can be shown on request.
4. **Symbols:** V = l × w × h, V = B × h, then two boxes joined: V = V₁ + V₂. The model fades in that order: cubes drawn and countable, layers shown, labels only, words only.

**Reading 2D drawings of 3D boxes.** A drawing of a box shows only three faces, so many students count only what they see. Ben-Haim, Lappan & Houang (1985) found that a large share of Grade 5-8 students counted the visible faces, or the visible cubes, of an isometric drawing, and some counted the visible faces twice. Battista & Clements (1996) traced this to students not yet seeing the box as an array of layers: they treat the picture as a set of faces, not as a solid. Three things help: (a) building the same box with real or virtual cubes before working from its picture; (b) a "see the hidden cubes" view that makes the cubes see-through, so the cubes behind and inside appear; (c) exploding the box into layers, which turns one hard 3D picture into h easy flat arrays. Once the layer structure is secure, the labelled drawing can stand alone. Drawings should keep the front face true (oblique), with the depth going up and back at a constant angle, so rows on the top face line up with rows on the front.

**Interactions that matter:** steppers that set the length, width and height of an empty box drawn as a dashed outline; "+ row" and "+ layer" buttons that drop cubes in (a short animation) so the box always fills from the bottom, row by row, with no gaps; a live strip that writes the layer count and the base ("1 layer = 4 × 3 = 12 cubes; 2 of 3 layers full") and, when full, the equation (V = 4 × 3 × 3 = 36 cubic units); a "show hidden cubes" toggle; an "explode layers" toggle with each layer labelled; a volume that can be hidden so the student computes it; a picture of two boxes joined, each in its own colour, with the part a double count would add shown as a red dashed box. **Avoid:** pictures of boxes with no hidden-cube view early on; counting single cubes in boxes too big to count (it hides the structure); the formula as a rule before layers; writing a volume with square units; L-shapes whose lengths can only be read one way.

**3. Misconception tags**
- `visible-only`: counts only the cubes or the faces that can be seen in a drawing: a 4 × 3 × 2 box read as 26 (the squares on three faces: 12 + 8 + 6) or 18 (the visible cubes), or counts faces all round (Ben-Haim, Lappan & Houang, 1985; Battista & Clements, 1996).
- `add-dims`: adds the dimensions instead of multiplying them: 4 + 3 + 2 = 9 (a carry-over from perimeter; Battista, 2003).
- `area-volume`: gives an area as the volume: the area of the base or of one face (4 × 3 = 12 for a 4 × 3 × 2 box), forgetting the layers; or calls the space inside a box its area (Curry & Outhred, 2005; Kamii & Kysh, 2006).
- `unit-type`: uses square units (cm²) or plain units (cm) for a volume, or cubic units for an area (Progressions; Curry & Outhred, 2005).
- `double-count`: in two boxes joined, counts the shared part twice, for example by using the whole length for both parts of an L-shape, or by measuring the tall part to the floor after counting the floor layer under it.
- `b-h-mismatch`: in V = B × h, multiplies the base area by a length of the base instead of the height (B = 4 × 3 = 12, then 12 × 4), or uses a side face as B and then multiplies by its own edge.
- `gaps`: accepts a count of cubes with gaps or overlaps, or of mixed-size blocks, as the volume (thinks volume is just "how many blocks"), or thinks a box with gaps holds the same volume as one packed tight (Curry & Outhred, 2005).

**4. Practice sequence**
1. Count the cubes in a box with hidden cubes shown, then with layers exploded, then from a plain cube picture.
2. Cubic units: choose the unit (cm, cm², cm³, m³); area or volume?; is this packing a fair measure (gaps, overlaps, mixed sizes)?
3. Layers: cubes in one layer (the base area) and the number of layers; then the volume; then how many layers for a given volume.
4. V = l × w × h from a labelled drawing, then from words.
5. V = B × h with the base area given; find a missing base area or height.
6. Two boxes joined: find each box's lengths, add the volumes, and avoid counting any part twice.
7. Find the mistake: faces counted, dimensions added, an area given, a part counted twice; who is right?
8. Real-world stories (boxes, tanks, rooms, shipping containers) including a missing length; mixed review.

Levels in each skill: L1 cubes drawn with the hidden cubes or the layers shown; L2 a plain picture with the layers on request; L3 a labelled drawing or symbols only; L4 a context or a reason (find the mistake, missing length); L5 interleaved with earlier skills, including Grade 4 multiplication.

**5. Whiteboard guidance**
Draw the box as cubes: first the bottom layer as a grid (rows × columns, with the base area written beside it), then stack the layers one at a time, counting "12, 24, 36"; then write B × h and l × w × h next to the picture, so the formula is visibly the layer count. Finish with the units (cm³) and a short reason ("3 layers of 12"). For two boxes joined, draw the cut, colour each box, write each box's lengths (working out the missing one from the whole), find each volume and add. Include an incorrect example to critique: "Sam counted the squares he could see: 12 + 8 + 6 = 26": draw the three faces, then show the hidden cubes and the 2 layers of 12 = 24. For two boxes, "Lina used the whole length twice": shade the part counted twice in red. Fade: first the cubes and the layers drawn; then the labelled box with the layers on request; then symbols, with the box as a check.

**6. Citations**
- Common Core Standards Writing Team (2012). *Progressions for the Common Core State Standards in Mathematics: Geometric Measurement, K-5*. https://archive.math.arizona.edu/ime/progressions/
- Battista, M. T. & Clements, D. H. (1996). Students' understanding of three-dimensional rectangular arrays of cubes. *Journal for Research in Mathematics Education*, 27(3), 258-292.
- Battista, M. T. (1999). Fifth graders' enumeration of cubes in 3D arrays: conceptual progress in an inquiry-based classroom. *Journal for Research in Mathematics Education*, 30(4), 417-448.
- Battista, M. T. (2003). Understanding students' thinking about area and volume measurement. In D. H. Clements & G. Bright (Eds.), *Learning and Teaching Measurement* (NCTM Yearbook). NCTM.
- Ben-Haim, D., Lappan, G. & Houang, R. T. (1985). Visualizing rectangular solids made of small cubes: analyzing and effecting students' performance. *Educational Studies in Mathematics*, 16(4), 389-409.
- Curry, M. & Outhred, L. (2005). Conceptual understanding of spatial measurement. *Proceedings of MERGA 28*.
- Kamii, C. & Kysh, J. (2006). The difficulty of "length × width": is a square the unit of measurement? *Journal of Mathematical Behavior*, 25(2), 105-115.
- Sarama, J. & Clements, D. H. (2009). *Early Childhood Mathematics Education Research: Learning Trajectories for Young Children*. Routledge (the volume trajectory).
- Moyer-Packenham & Westenskow (2013), on virtual manipulatives (see General principles).

**Confirmation notes.** This section was written without web access to the sources, so every citation is from general knowledge of the volume literature and was not checked online in this session; titles, volumes and pages should be confirmed before they are quoted. The tags `double-count` and `b-h-mismatch` rest on curriculum guidance (Progressions, 5.MD.5c) and common classroom error lists rather than on a dedicated study.

---

## Grade 5: Converting measurements (4.MD.1-2, 5.MD.1)

Scope: the relative sizes of units within one system and expressing a measurement in a larger unit in terms of a smaller one, recorded in a two-column table (4.MD.1); word problems with distances, time, liquid volumes and masses that need a conversion, including simple fractions and decimals (4.MD.2); and converting among different-sized units within one system, both ways, with decimals, in multi-step real-world problems (5.MD.1, for example 5 cm = 0.05 m). Builds on Grade 2-3 measuring (me-length, mass-volume, me-time, me-elapsed), Grade 5 decimal place value and multiplying and dividing by powers of 10 (5.NBT.1-2, g5-decimals). Ratio and rate reasoning with conversion factors is Grade 6 (6.RP.3d, g6-ratios). **Metric first:** AISR and Saudi Arabia use metric units, so the module teaches km, m, cm and mm; kg and g; L and mL; then time (hours, minutes, seconds; days and weeks). Customary units (feet, inches, pounds, ounces) are left out of the flagship; they can be a short extension later with the same tools.

**1. Key ideas**
- A measurement is a count of units. The same amount measured with a different unit gives a different number: a 3 m ribbon is 300 cm. **The bigger the unit, the fewer of them you need** (the inverse relation between unit size and count). Many Grade 4-5 students say the opposite or expect the number to stay the same, because they attend to the number and not the unit (Carpenter & Lewis, 1976; Nunes & Bryant, 1996; Lehrer, 2003).
- Each pair of units has a fixed **conversion factor**: 1 km = 1000 m, 1 m = 100 cm, 1 cm = 10 mm, 1 kg = 1000 g, 1 L = 1000 mL; 1 h = 60 min, 1 min = 60 s, 1 day = 24 h, 1 week = 7 days. The factor is a multiplicative relation, a composed unit: every 1 m is 100 cm, so 4 m is 4 groups of 100 cm (Progressions K-5 Measurement and Data; Simon & Placa, 2012).
- **To a smaller unit, multiply; to a larger unit, divide.** The direction follows from the key idea above: smaller units, more of them, so the number grows. Students who learn the rule without the reason often apply it backwards; checking "smaller unit, bigger number?" catches it (Hart, 1981; Ma, 1999).
- **Metric units are base ten.** Their factors are 10, 100 and 1000, so a conversion moves the digits the same way as multiplying or dividing by a power of 10 (5.NBT.2): 2.5 kg = 2500 g, 450 cm = 4.5 m, 5 cm = 0.05 m. But each pair has its own factor; not every metric step is 10 or 100.
- **Time is not base ten.** 60 minutes make an hour, so 1 h 30 min is 1.5 h or 90 min, never 1.3 h, and 0.5 h is 30 min, not 50 min.
- **Mixed units** (3 m 25 cm) are a sum: 3 m + 25 cm = 300 cm + 25 cm = 325 cm = 3.25 m. In a decimal, the second unit must take its right place: 3 m 5 cm = 3.05 m, not 3.5 m.
- **Convert before you compute.** Measurements in different units can only be added, subtracted or compared once they are in the same unit: 2 kg + 300 g = 2300 g, not 302 g.

**2. Representations and order**
1. **The same thing in two units** (concrete and pictorial): a ribbon laid against 1 m sticks and then against 10 cm rods, a 1.5 L bottle poured into 250 mL cups. One amount, two counts, and the smaller unit needs more copies. This makes the inverse relation visible before any rule (Lehrer, 2003; Nunes & Bryant, 1996).
2. **The double number line** (pictorial): two aligned lines, the larger unit on top and the smaller below, with 0 under 0 and 1 m over 100 cm. Students extend it one whole unit at a time and split a unit into equal parts (0.5 m over 50 cm; 0.25 h over 15 min). It keeps both counts of one amount side by side, makes "multiply by the factor" visible as repeated whole units, and carries straight on to Grade 6 rates (Progressions K-5 MD, 4.MD.2 number-line diagrams; Küchemann, Hodgen & Brown, 2011; Orrill & Brown, 2012).
3. **The two-column conversion table** (representational): 1 | 100, 2 | 200, 3 | 300 ... written by the student, as 4.MD.1 asks. Reading a row both ways shows "× 100 one way, ÷ 100 the other" and the pattern of zeros.
4. **Symbols:** n × factor and n ÷ factor, then decimals with the place-value shift, mixed units as a sum, and multi-step problems with a "convert first" step. The model fades in that order: double number line drawn and labelled; a sparse line or table; the factor only; words only.

**Time on the same line.** The double number line works for time with 60 instead of 100: hours on top, minutes below. Splitting an hour into 2 and 4 gives 30 and 15 minutes, which is exactly where the decimal-time error shows: the tick halfway is 0.5 h and 30 min, not 0.3 h or 50 min. A clock face supports the same idea but hides the factor, so the module keeps the line for time and leaves the clock to Grade 3 (me-time, me-elapsed).

**Interactions that matter:** a double number line that grows only by whole larger units (1 m at a time; the bottom line jumps by the factor, so "add 10 cm per metre" cannot be made), splits each unit into 2, 4, 5 or 10 equal parts for decimals, and writes the conversion live ("1 m = 100 cm; × 3; 3 m = 300 cm"); a hidden bottom readout so the student predicts the number; a two-column table that fills one row at a time; mixed units shown as two jumps (3 m, then 25 cm more). **Avoid:** teaching "move the point" before the factor is understood; one factor for every unit; clocks or tables of decimals of an hour; adding mixed units digit by digit.

**3. Misconception tags**
- `wrong-way`: multiplies when converting to a larger unit or divides when converting to a smaller one: 450 cm written as 45 000 m, or 3 kg as 0.003 g; often from a rule learned without the "smaller unit, more of them" reason (Hart, 1981; Nunes & Bryant, 1996).
- `wrong-factor`: uses the wrong factor, usually 10 or 100 for every unit: 2 kg = 200 g, 3 km = 300 m, 1 h = 100 min (Progressions; common classroom error lists; Lehrer, 2003, on unit relations).
- `decimal-time`: treats time as base ten: 1 h 30 min written as 1.3 h, 1.5 h read as 1 h 50 min, 90 min as 1.30 h (Common Core Progressions; classroom error lists on elapsed time and decimal hours).
- `mixed-place`: writes mixed units with the second unit in the wrong place: 3 m 5 cm = 3.5 m (no placeholder zero), 3 m 25 cm = 325 m or 3.25 cm (Steinle & Stacey, 2004, on decimal placeholders; Moloney & Stacey, 1997).
- `no-convert`: adds, subtracts or compares measurements in different units without converting: 2 kg + 300 g = 302 g, or "900 m is more than 1.2 km because 900 > 1.2" (Carpenter & Lewis, 1976; Nunes & Bryant, 1996).
- `annex-zeros`: multiplies a decimal by 10, 100 or 1000 by writing zeros on the end: 2.5 kg × 1000 written as 2.5000 g or 25 000 g; the whole-number rule "add a zero" carried over to decimals (Steinle & Stacey, 2004; Irwin, 2001).

**4. Practice sequence**
1. Bigger unit, fewer of them: will the number be bigger or smaller in the new unit; which is more, 1.2 km or 900 m; order measures in mixed units.
2. Unit facts and conversion tables: 1 km = 1000 m and the others; fill a two-column table; which pairs use 60, 24 and 7.
3. Larger to smaller unit: multiply by the factor, with the double number line, then without.
4. Smaller to larger unit: divide by the factor; choose multiply or divide.
5. Decimals both ways: 2.5 kg = 2500 g, 450 cm = 4.5 m, 5 cm = 0.05 m, 750 mL = 0.75 L.
6. Mixed units: 3 m 25 cm = 325 cm = 3.25 m; 3 m 5 cm = 3.05 m; 2 kg 300 g = 2300 g.
7. Time: hours, minutes and seconds; days and weeks; 1 h 30 min = 90 min = 1.5 h; 150 min = 2 h 30 min.
8. Multi-step problems (a recipe, a race, a water tank, a journey): convert first, then compute.
9. Find the mistake: the wrong direction, one factor for everything, decimal time, a missing placeholder, adding unlike units.
10. Mixed review.

Levels in each skill: L1 the double number line or table drawn and labelled; L2 a sparser picture (only 1 unit labelled, the student extends it); L3 numbers only; L4 a context, a reason or a decimal; L5 interleaved with earlier skills (decimal place value, multiplying and dividing by powers of 10).

**5. Whiteboard guidance**
Draw the double number line first: the larger unit on top, the smaller below, 0 under 0 and the one-unit fact (1 kg over 1000 g). Add whole units one at a time and write each bottom number ("1000, 2000, 3000"), then write the conversion beside the line (3 × 1000 = 3000 g) with the check "smaller unit, bigger number". For a decimal, split one unit into halves or tenths on the line and write 2.5 × 1000 = 2500. For the other direction, start from the bottom line and divide. For mixed units, draw two jumps (3 m, then 25 cm) and add. For time, draw hours over minutes and mark the half hour at 30. Include an incorrect example to critique: "Rami says 1 h 30 min = 1.3 h": draw the hour line split in half (0.5 h at 30 min) and cross out 1.3. "Hana says 2 kg + 300 g = 302 g": convert 2 kg to 2000 g on the line first. Fade: line and table drawn; then the one-unit fact only; then symbols, with the line as a check.

**6. Citations**
- Common Core Standards Writing Team (2012/2019). *Progressions for the Common Core State Standards in Mathematics: K-5, Measurement and Data* (the Grade 4 and 5 sections on conversion and two-column tables). https://achievethecore.org/page/254/progressions-documents-for-the-common-core-math-standards
- Carpenter, T. P. & Lewis, R. (1976). The development of the concept of a standard unit of measure in young children. *Journal for Research in Mathematics Education*, 7(1), 53-58.
- Nunes, T. & Bryant, P. (1996). *Children Doing Mathematics*. Blackwell (on units, the inverse relation and measurement).
- Lehrer, R. (2003). Developing understanding of measurement. In J. Kilpatrick, W. G. Martin & D. Schifter (Eds.), *A Research Companion to Principles and Standards for School Mathematics* (pp. 179-192). NCTM.
- Hart, K. M. (Ed.) (1981). *Children's Understanding of Mathematics: 11-16* (CSMS). John Murray (measurement and ratio items).
- Ma, L. (1999). *Knowing and Teaching Elementary Mathematics*. Erlbaum (on rules learned without reasons).
- Simon, M. A. & Placa, N. (2012). Reasoning about intensive quantities in whole-number multiplication? A possible basis for ratio understanding. *For the Learning of Mathematics*, 32(2), 35-41.
- Küchemann, D., Hodgen, J. & Brown, M. (2011). Using the double number line to model multiplication. *Proceedings of CERME 7*.
- Orrill, C. H. & Brown, R. E. (2012). Making sense of double number lines in professional development: exploring teachers' understandings of proportional relationships. *Journal of Mathematics Teacher Education*, 15(5), 381-403.
- Steinle, V. & Stacey, K. (2004). Persistence of decimal misconceptions and readiness to move to expertise. *Proceedings of PME 28*, 4, 225-232.
- Moloney, K. & Stacey, K. (1997). Changes with age in students' conceptions of decimal notation. *Mathematics Education Research Journal*, 9(1), 25-38.
- Irwin, K. C. (2001). Using everyday knowledge of decimals to enhance understanding. *Journal for Research in Mathematics Education*, 32(4), 399-420.
- Moyer-Packenham & Westenskow (2013), on virtual manipulatives, and Booth et al. (2013), on incorrect examples (see General principles and Grade 9).

**Confirmation notes.** This section was written without web access to the sources, so every citation is from general knowledge of the measurement, decimal and ratio literature and was not checked online in this session; titles, volumes and pages should be confirmed before they are quoted. The Progressions link is the usual host of the documents and should be checked. The tags `wrong-way`, `no-convert` and `annex-zeros` are well attested in measurement and decimal error studies; `wrong-factor`, `decimal-time` and the mixed-unit form of `mixed-place` rest on curriculum guidance and common classroom error lists rather than a dedicated study. The double number line for conversions follows the Progressions and the Grade 6 section of this brief; its use with Grade 4-5 students is a design choice rather than a tested intervention.

---

## Grade 5: Multiplying fractions (5.NF.4-6)

Scope: a whole number times a fraction (3 × 2/5), a fraction of a whole number (2/3 of 12, 2/5 of 3), a fraction times a fraction (2/3 × 3/4) with an area model, multiplication as scaling (5.NF.5) and word problems (5.NF.6). Mixed-number factors (2 1/2 × 3) are touched only in stories, and division with unit fractions (5.NF.7) comes next. Students already know equal groups and arrays (Grade 3), the area model for whole numbers (Grade 3 and 4.NBT.5), equivalent fractions (4.NF.1) and whole × unit fraction (4.NF.4: 3 × 1/4 = 3/4).

**1. Key ideas**
- n × a/b means n groups of a/b. The unit stays the same (fifths stay fifths), only the count of units changes: 3 × 2/5 = 6 fifths = 6/5. This is the Grade 4 idea extended (4.NF.4).
- a/b × q means a parts of a partition of q into b equal parts: 2/3 of 12 is 12 cut into 3 equal parts, 2 of them taken (8). "Of" means times. Because multiplication is commutative, 3 × 2/5 = 2/5 of 3: three groups of 2/5 and 2/5 of three wholes are the same amount (Progressions NF 3-5, 5.NF.4a).
- a/b × c/d = ac/bd. In an area model, folding a unit square into b columns and then into d rows cuts every column into d pieces, so the square has b × d equal small parts: that is why the denominators multiply. The overlap of a columns and c rows is a × c of those parts: that is why the numerators multiply. Nothing is renamed, and nothing crosses.
- Scaling (5.NF.5): multiplying by a fraction less than 1 gives a product smaller than the other factor, by 1 gives the same, and by more than 1 gives a bigger product. Students should be able to say "3/4 × 12 is less than 12" before computing, by comparing the factor with 1.

**2. Representations and order**
1. **Equal groups on a number line** (whole × fraction): 3 copies of a 2/5 piece laid end to end, ticks in fifths underneath; the equation reads 2/5 + 2/5 + 2/5 = 3 × 2/5 = 6/5. This links straight back to repeated addition and to Grade 4.
2. **Bar (tape) model** (fraction of a whole number): a bar labelled with the whole number is cut into b equal parts; each part is labelled with its size (12 ÷ 3 = 4, or 3/5 when the whole does not share evenly) and a parts are shaded. The bar model is the Singapore "model method" representation (Ng & Lee, 2009) and handles the case where the whole is not a multiple of b, which counters (sets of objects) cannot.
3. **Area model by paper folding** (fraction × fraction): fold a unit square up and down into b equal columns and shade a; fold across into d rows and shade c; the double-shaded overlap is the product. Concrete paper folding first, then the virtual square, then a quick sketch. Izsák (2008) and the Progressions both use this model; it shows the product of the denominators as the number of small parts.
4. **Scaling picture**: two bars, the whole number and the product, on one scale, with the factor compared with 1 on its own number line.
5. **Symbols**: a/b × c/d = ac/bd, and n × a/b = na/b.

**Interactions that matter:** steppers that fold the square into equal columns or rows only (no unequal parts) and shade from one edge, with the equation a/b × c/d = ac/bd rewritten live as each fold and shade changes; tapping a column or row to shade up to it; adding one more group of the fraction at a time and watching the sum grow; cutting a bar of n wholes into equal parts, where each part's size is shown; a factor stepper that slides a/b past 1 while the product bar grows or shrinks against the whole. **Avoid:** using the same area model for adding fractions (Vig, Murray & Star, 2014 give this as a breaking point: in addition the two fractions sit side by side in one whole; in multiplication one fraction is taken of the other); circles for multiplication (folding a circle both ways does not give equal parts); a model where the two folds are drawn on different-sized squares.

**3. Misconception tags**
- `mult-makes-bigger`: "multiplication always makes bigger", so 3/4 × 12 is more than 12, or 2/3 of 12 = 18. This belief comes from whole-number multiplication and is very persistent; Fischbein et al. (1985) called it an implicit "repeated addition" model, and it is still common in middle school and among adults (Graeber & Tirosh, 1990; Siegler & Lortie-Forgues, 2015).
- `whole-times-both`: multiplies the whole number by both the numerator and the denominator, 3 × 2/5 = 6/15 (which is just 2/5 renamed). The student treats 3 as 3/3 or applies the equivalent-fraction rule.
- `whole-times-denominator`: multiplies the denominator only, 3 × 2/5 = 2/15 (the pieces get smaller instead of more numerous).
- `cross-multiply`: 2/3 × 4/5 = (2 × 5)/(3 × 4) = 10/12, a procedure borrowed from comparing fractions or from proportions (Lortie-Forgues, Tian & Siegler, 2015 describe interference between the fraction procedures).
- `common-denominator-first`: renames to a common denominator before multiplying and keeps it, 2/3 × 3/4 = 8/12 × 9/12 = 72/12, carrying the addition procedure over (Siegler & Lortie-Forgues, 2015).
- `of-as-add`: reads "of" as "and" or "plus": 2/3 of 6 = 6 2/3, or 2/3 of 3/4 = 2/3 + 3/4.

**4. Practice sequence**
1. A whole number times a fraction as groups (3 × 2/5 = ?/5), with products above 1 written as mixed numbers.
2. A fraction of a whole number with a bar model (2/3 of 12), then wholes that do not share evenly (2/5 of 3 = 6/5).
3. Read an area model: how many small parts in all (the product of the denominators), how many in the overlap.
4. A fraction times a fraction with symbols (multiply the numerators, multiply the denominators).
5. Scaling: is the product less than, equal to or more than the factor? Compare without computing.
6. Find the mistake: incorrect worked examples with each misconception.
7. Word problems (5.NF.6), including choosing between multiplying and adding.
8. Mixed review interleaved with Grade 5 addition of fractions, so students must choose the operation.

Levels in each skill: L1 model shown and linked; L2 model on request (after a miss); L3 symbols only; L4 justify (choose a reason) or a context; L5 interleaved.

**5. Whiteboard guidance**
Draw the model and write the symbols beside it, step by step: for area, the square, the first fold and shade (write a/b), the second fold and shade (write c/d), then "b × d small parts" and "a × c in the overlap", then the equation. For groups, lay the pieces end to end and count the units; for "of", cut the bar and label one part first. Each scaling example compares the factor with 1 before any computing. Include one incorrect example per skill (Booth et al., 2013): Sam's 3 × 2/5 = 6/15 placed next to the groups picture (6/15 is the same amount as 2/5, so it cannot be three groups of 2/5), or 2/3 × 4/5 = 10/12, which is bigger than 2/3. Fade: first the model is drawn, then the student says how many parts before the next step, then symbols only.

**6. Citations**
- Common Core Standards Writing Team. *Progressions: Number and Operations - Fractions, 3-5* (5.NF.4-6). https://archive.math.arizona.edu/ime/progressions/
- IES/WWC (2010). *Developing Effective Fractions Instruction for K-8* (Rec 3: help students understand why procedures for computations with fractions make sense). https://ies.ed.gov/ncee/wwc/PracticeGuide/15
- Fischbein, E., Deri, M., Nello, M. S. & Marino, M. S. (1985). The role of implicit models in solving verbal problems in multiplication and division. *Journal for Research in Mathematics Education*, 16(1), 3-17.
- Graeber, A. O. & Tirosh, D. (1990). Insights fourth and fifth graders bring to multiplication and division with decimals. *Educational Studies in Mathematics*, 21(6), 565-588.
- Siegler, R. S. & Lortie-Forgues, H. (2015). Conceptual knowledge of fraction arithmetic. *Journal of Educational Psychology*, 107(3), 909-918.
- Lortie-Forgues, H., Tian, J. & Siegler, R. S. (2015). Why is learning fraction and decimal arithmetic so difficult? *Developmental Review*, 38, 201-221.
- Izsák, A. (2008). Mathematical knowledge for teaching fraction multiplication. *Cognition and Instruction*, 26(1), 95-143.
- Ng, S. F. & Lee, K. (2009). The model method: Singapore children's tool for representing and solving algebraic word problems. *Journal for Research in Mathematics Education*, 40(3), 282-313.
- Vig, Murray & Star (2014), on model breaking points (see Grade 5 addition).
- Booth et al. (2013), on incorrect examples (see Grade 9).

**Confirmation notes.** This section was written without opening the sources in this session, so the citations are from general knowledge of the fraction-arithmetic literature; titles, volumes and pages should be checked before they are quoted. The tags `whole-times-both`, `whole-times-denominator` and `of-as-add` rest on the Progressions document and common classroom error lists rather than on one dedicated study.

---

## Grade 5: Fractions as division (5.NF.3, 5.NF.7)

Scope: a fraction as the result of dividing its numerator by its denominator (5.NF.3: a/b = a ÷ b), met through equal sharing of wholes, including quotients greater than 1 written as fractions and mixed numbers, the two whole numbers a quotient lies between, and a remainder written as a fraction of the divisor rather than as a leftover; then dividing a unit fraction by a whole number and a whole number by a unit fraction (5.NF.7a-c), with pictures and the multiplication check. Dividing a fraction by a fraction in general is Grade 6 (6.NS.1). Students already know equal sharing of objects (Grade 3, md-share), fractions as unit fractions counted (Grade 3), division with remainders (Grade 4, g4-divide) and multiplying a fraction by a whole number and by a fraction (g5-frac-mult).

**1. Key ideas**
- Equal sharing gives fractions. 3 flatbreads shared fairly by 4 people: cut each flatbread into 4 equal pieces and deal them out; each person gets one piece from each flatbread, 3 pieces of 1/4, so 3/4 of a flatbread. So 3 ÷ 4 = 3/4: the numerator is the number of things shared (the dividend) and the denominator is the number of shares (the divisor) (Progressions NF 3-5, 5.NF.3; Empson & Levi, 2011).
- A fraction a/b can be read as "a divided by b" as well as "a copies of 1/b". The two readings give the same amount: 3 ÷ 4 is one quarter of 3 wholes, and 3 × 1/4 is 3 quarters of one whole (Progressions NF 3-5).
- Dividing a smaller whole number by a larger one is not impossible: the answer is a fraction less than 1. Dividing a larger by a smaller gives a fraction greater than 1, which is also a mixed number: 7 ÷ 3 = 7/3 = 2 1/3 (deal 2 whole ones to each, then share the 1 left over: 1/3 each).
- The quotient lies between two whole numbers that can be found without a calculator: 50 kg of rice shared by 9 families is 50/9 kg each, between 5 (45 ÷ 9) and 6 (54 ÷ 9).
- A Grade 4 remainder becomes a fraction of the divisor when the leftover can itself be shared: 13 ÷ 4 = 3 R 1, and the 1 left over shared among 4 is 1/4, so 13 ÷ 4 = 3 1/4. The remainder goes over the divisor, never over the quotient or the dividend. Whether a fraction makes sense depends on the context: dates or flatbreads can be cut, people and juice bottles usually are not (Silver, Shapiro & Deutsch, 1993).
- 1/3 ÷ 4 is sharing: one third shared by 4 people. Cut the third into 4 equal pieces; across the whole, every third is cut the same way, so there are 12 equal pieces and each share is 1/12. The check is multiplication: 1/12 × 4 = 1/3 (5.NF.7a).
- 4 ÷ 1/3 is measuring ("how many thirds are in 4?"): each whole holds 3 thirds, so 4 wholes hold 4 × 3 = 12. The check is 12 × 1/3 = 4 (5.NF.7b). Dividing by a number less than 1 gives a quotient bigger than the dividend, so "division always makes smaller" is false.
- Display: the operation keeps the ÷ sign and the result is written as a stacked fraction, next to each other: 7 ÷ 3 = 7/3. Both forms are shown together until students read a fraction bar as "divided by".

**2. Representations and order**
1. **Equal sharing of wholes** (concrete, then pictures): a few wholes (flatbreads, ribbons, bars) and some people. The student chooses how many equal pieces to cut each whole into and deals the pieces one round at a time, so leftovers are visible. The symbols are rewritten after every cut and deal: "3 ÷ 4: each has 2 pieces of 1/4 so far ... 3 ÷ 4 = 3/4". Equal-sharing problems are the recommended first context for fractions (IES/WWC, 2010, Rec. 1; Streefland, 1991; Empson & Levi, 2011). Children's own strategies range from dealing whole items first and then cutting what is left, to cutting every item into as many pieces as there are people (Charles & Nason, 2000); the tool allows both.
2. **Wholes first, then the rest** (for a > b): deal whole items while every person can still get one, then cut the leftovers. This turns a remainder into a fraction and gives the mixed number directly (7 ÷ 3 = 2 1/3), linking to the Grade 4 record 7 ÷ 3 = 2 R 1.
3. **Number line**: the quotient placed between two whole numbers (50/9 between 5 and 6). Used for estimation and for "between which two whole numbers" questions.
4. **Bar (tape) model for unit fractions** (5.NF.7a): a bar for one whole cut into thirds; one third is cut into 4 equal pieces, and dashed lines carry the cut across the other thirds, showing 12 equal pieces in the whole.
5. **Bars measured in unit fractions** (5.NF.7b): 4 bars, each cut into thirds, the pieces counted (12). The Progressions use the same picture and the same multiplication check.
6. **Symbols**: a ÷ b = a/b; 1/n ÷ k = 1/(n × k); k ÷ 1/n = k × n; each with its multiplication check.

**Interactions that matter:** cutting snaps to equal pieces only; a deal gives one piece to every person at once, so shares are always fair and a round that would not go round is refused (a constrained action), and pieces left over stay visible; re-cutting collects the pieces back; the equation strip under the model writes a ÷ b and the share so far with every move; for 5.NF.7 the cut of one piece is carried across the whole as dashed lines so the new unit can be named, and the multiplication check is shown beside the division. **Avoid:** teaching "keep, change, flip" before the meaning (Ma, 1999 and Tirosh, 2000 show that teachers and students who know only the rule cannot explain or picture it); writing the result only as "2 R 1" when the leftover can be shared; diagrams that share wholes of different sizes; circles for 5.NF.7 (cutting a sector of a circle into 4 does not show twelfths across the whole clearly).

**3. Misconception tags**
- `div-reversed`: writes a ÷ b as b/a, putting the divisor or the bigger number on top: 3 ÷ 4 = 4/3, or reads 5/8 as 8 ÷ 5. Students see "the bigger number goes first" in whole-number division (Fischbein et al., 1985 describe the primitive partitive model that underlies this).
- `smaller-larger-impossible`: believes a smaller number cannot be divided by a larger one ("3 ÷ 4 can't be done", or the answer is 0 or "0 R 3"). Fischbein et al. (1985) and Graeber & Tirosh (1990) report the implicit rules "the divisor must be smaller than the dividend" and "the quotient must be a whole number".
- `rem-denominator`: writes the remainder over the wrong number: 7 ÷ 3 = 2 1/2 (over the quotient) or 2 1/7 (over the dividend), or as a decimal digit (2.1).
- `rem-context`: keeps a fraction where the context needs whole things (2 1/4 vans, 3 1/2 people), or drops the fraction where the leftover can be shared (13 flatbreads among 4: "3 each, 1 left" when 3 1/4 each is fair) (Silver, Shapiro & Deutsch, 1993).
- `div-makes-smaller`: believes division always makes smaller, so 4 ÷ 1/3 must be less than 4 (answers 4/3 or 1/12). The mirror of "multiplication makes bigger" (Fischbein et al., 1985; Graeber & Tirosh, 1990; Siegler & Lortie-Forgues, 2015).
- `direction-mix`: mixes up the two directions in 5.NF.7: 1/3 ÷ 4 = 12, or 4 ÷ 1/3 = 1/12, or multiplies instead of dividing (1/3 ÷ 4 = 4/3). Lortie-Forgues, Tian & Siegler (2015) describe this kind of interference between fraction procedures; Sidney & Alibali (2015) found that reminding students of whole-number division first helped them make sense of fraction division.

**4. Practice sequence**
1. Fair shares: a ÷ b with a < b, from the sharing picture (3 ÷ 4 = ?/4), then without it.
2. Write the division as a fraction, and the fraction as a division (which is 5/8: 5 ÷ 8 or 8 ÷ 5?), including "is 3 ÷ 4 possible?".
3. Bigger than 1: a ÷ b = a/b as a mixed number (7 ÷ 3 = 2 1/3) and between which two whole numbers (50 ÷ 9).
4. Remainders: q R r becomes q r/b; choose a fraction or a leftover from the context.
5. A unit fraction shared by a whole number (1/3 ÷ 4 = 1/12), picture first, with the multiplication check.
6. How many unit fractions in a whole number (4 ÷ 1/3 = 12), picture first, with the multiplication check; is the answer more or less than 4?
7. Find the mistake: incorrect worked examples with each misconception.
8. Word problems with both standards (sharing rice, ribbon, juice; how many 1/4 L cups in 3 L).
9. Mixed review, interleaved with Grade 5 multiplication of fractions, so students must tell sharing, measuring and multiplying apart.

Levels in each skill: L1 model shown and linked; L2 model after a miss only; L3 symbols only, a reason or a context; L4 (the mixed review) interleaved.

**5. Whiteboard guidance**
Draw the wholes and the people and write the division beside them, one step at a time: cut each whole into as many pieces as there are people, deal one round, write "1/4 each so far", deal the rest, then "3 ÷ 4 = 3/4" with the ÷ form and the stacked form side by side. For a > b, deal the whole items first, circle the leftover, cut it and write the mixed number and the fraction; then mark the quotient on a number line between two whole numbers. For a remainder, start from the Grade 4 record (13 ÷ 4 = 3 R 1) and show that sharing the 1 left over gives 1/4 each. For 5.NF.7, draw one whole bar, cut it into thirds, cut one third into 4 and carry the cut across with dashed lines before naming the piece; or draw the bars, cut them into thirds and count; finish every example with the multiplication check. Include one incorrect example per skill (Booth et al., 2013): Noor writes 3 ÷ 4 = 4/3 next to the sharing picture (4/3 is more than one flatbread each, but there are fewer flatbreads than people), or 4 ÷ 1/3 = 4/3 next to the 12 counted thirds. Fade: first every step drawn; then the student says how many pieces each person gets before the next step; then symbols only with the picture as a check.

**6. Citations**
- Common Core Standards Writing Team. *Progressions: Number and Operations - Fractions, 3-5* (5.NF.3, 5.NF.7). https://archive.math.arizona.edu/ime/progressions/
- IES/WWC (2010). *Developing Effective Fractions Instruction for Kindergarten Through 8th Grade* (Rec. 1: build on students' informal understanding of sharing). https://ies.ed.gov/ncee/wwc/PracticeGuide/15
- Empson, S. B. & Levi, L. (2011). *Extending Children's Mathematics: Fractions and Decimals*. Heinemann.
- Streefland, L. (1991). *Fractions in Realistic Mathematics Education: A Paradigm of Developmental Research*. Kluwer.
- Charles, K. & Nason, R. (2000). Young children's partitioning strategies. *Educational Studies in Mathematics*, 43(2), 191-221.
- Fischbein, E., Deri, M., Nello, M. S. & Marino, M. S. (1985). The role of implicit models in solving verbal problems in multiplication and division. *Journal for Research in Mathematics Education*, 16(1), 3-17.
- Graeber, A. O. & Tirosh, D. (1990). Insights fourth and fifth graders bring to multiplication and division with decimals. *Educational Studies in Mathematics*, 21(6), 565-588.
- Silver, E. A., Shapiro, L. J. & Deutsch, A. (1993). Sense making and the solution of division problems involving remainders. *Journal for Research in Mathematics Education*, 24(2), 117-135.
- Ma, L. (1999). *Knowing and Teaching Elementary Mathematics*. Lawrence Erlbaum.
- Tirosh, D. (2000). Enhancing prospective teachers' knowledge of children's conceptions: the case of division of fractions. *Journal for Research in Mathematics Education*, 31(1), 5-25.
- Sidney, P. G. & Alibali, M. W. (2015). Making connections in math: activating a prior knowledge analogue matters for learning. *Journal of Cognition and Development*, 16(1), 160-185.
- Siegler & Lortie-Forgues (2015) and Lortie-Forgues, Tian & Siegler (2015) (see Grade 5 multiplying fractions).
- Booth et al. (2013), on incorrect examples (see Grade 9).

**Confirmation notes.** This section was written without opening the sources in this session, so the citations are from general knowledge of the fraction literature; titles, volumes and pages (especially Charles & Nason, 2000 and Sidney & Alibali, 2015) should be checked before they are quoted. The tags `rem-denominator`, `rem-context` and `direction-mix` rest on the Progressions document, Silver et al. and common classroom error lists rather than on one dedicated study each.

---

## Grade 5: The coordinate plane (5.G.1-2)

Scope: the first quadrant only. A coordinate system is made from two perpendicular number lines (the axes) that meet at 0 (the origin); a point is located by an ordered pair of numbers, its coordinates: the first number says how far to travel from the origin along the x-axis, the second how far along the y-axis (5.G.1). Students plot and read points, find the distance between two points on the same horizontal or vertical line by counting units or subtracting, and use the grid for real-world maps and graphs, interpreting the coordinates in the context (5.G.2). Linked to 5.OA.3: two numerical patterns made from two rules ("start at 0, add 3" and "start at 0, add 6") are lined up term by term into ordered pairs, graphed, and the relationship between corresponding terms is described ("each y is twice its x"). Negative numbers and the other quadrants are Grade 6 (6.NS.6, 6.NS.8); slope is Grade 8 (see the Grade 8 section, which uses the same grid component).

**1. Key ideas**
- **From one number line to two.** Students already know the number line (Grades 2-4): a point on it is a number, measured as a distance from 0. The coordinate plane puts a second number line at right angles to the first, through the same 0. One number fixes a point on a line; two numbers, read in a fixed order, fix a point in the plane. The grid lines are the number lines copied across, so every grid line is "x = 3" or "y = 5" all the way along (Progressions K-6 Geometry, 5.G.1; Clements & Sarama, 2009).
- **Points live on the lines, not in the boxes.** A coordinate is a position on a number line, so a point sits where a vertical grid line meets a horizontal one. The squares between the lines are the *units* (the space from 0 to 1, from 1 to 2), not places to put points. This is the same idea as the Grade 2-3 number line: numbers are at the tick marks, and the spaces are the distances between them (Sarama, Clements, Swaminathan, McMillen & González Gómez, 2003).
- **Counting starts at 0.** The origin is (0, 0). Travelling along the x-axis counts units (the spaces crossed), so the first grid line after the origin is 1, not the origin itself.
- **Order matters: along the corridor, then up the stairs.** The ordered pair (3, 5) means 3 along the x-axis first, then 5 up, parallel to the y-axis. (5, 3) is a different place. The everyday phrase "along the corridor, then up the stairs" (or "walk before you climb") fixes the order and is used in UK and Australian classrooms; it is an aid to memory, not the reason, and it should be linked to the axis names (x first, y second, as in the alphabet).
- **The scale is part of the grid.** On a map or a graph an axis may count in 2s, 5s or 10s. A grid square is then worth 2, 5 or 10 units, and the coordinate is read from the axis numbers, not from the number of squares.
- **Distance along a grid line.** Two points with the same y-coordinate are on one horizontal line; the distance between them is the difference of their x-coordinates (count the units between them, or subtract). The same holds vertically with the y-coordinates. Counting the units (the spaces, the "hops") rather than the grid lines avoids an off-by-one error.
- **Patterns as points (5.OA.3).** Two rules generate two sequences; lining up corresponding terms gives ordered pairs (0, 0), (1, 2), (2, 4), (3, 6). Plotted, they sit on a straight line through the origin. Looking *down* each sequence shows the recursive rule ("add 3", "add 6"); looking *across* each pair shows the relationship between the patterns ("6 is twice 3"). Moving students from the recursive view to the correspondence view is the start of functional thinking (Blanton & Kaput, 2005, 2011; Smith, 2008) and previews the functions and slopes of Grades 6-8. The graph makes the across-relationship visible: every point is twice as high as it is far along.

**2. Representations and order**
1. **The number line, recalled** (concrete-representational): one number line, 0 to 10, with a point at 3; "how far from 0?" Then a second number line is turned upright and its 0 is placed on the first line's 0, so the two meet at the origin. This step is the bridge from what students know to the plane (Progressions K-6 Geometry).
2. **A walk on a floor grid or map** (concrete): a large grid (tape on the floor, a playground map, or a city-street map) where a student walks from the origin along the x-axis, then turns and walks up. Body movement grounds the order of the pair and the start at 0 (Clements & Sarama, 2009). On screen this becomes the **walk path**: from the origin, a blue segment along the x-axis, then an orange segment straight up, drawn live as the point moves.
3. **The virtual first-quadrant grid** (the core): a point that snaps to grid-line crossings, moved with arrow buttons or the arrow keys or by tapping a crossing. Its coordinates are written live beside the grid ("(3, 5): along 3, up 5") and the walk path is drawn. Snapping to crossings is a constrained action: a point cannot be placed in a box. The same grid with axes that count by 2 or 5 shows the scale idea, with the strip saying "along 6: 3 squares of 2".
4. **Maps and graphs** (contextual): a school campus map, a metro map or a market map on a grid, with places as points; graphs of real data (time and distance, number of boxes and dates). The coordinates now mean something ("3 blocks east, 5 blocks north"; "after 3 minutes, 6 km").
5. **Two patterns, a table, a graph** (5.OA.3): the two sequences side by side in a table, the pairs written underneath, then plotted. The across-arrows ("× 2") are drawn on the table, and the points are joined by eye to show they lie on a line.
6. **Symbols:** ordered pairs (x, y), the axis names, distance as a subtraction (7 − 2 = 5).

**Interactions that matter:** moving the point one unit at a time with arrows, with the ordered pair and the walk path rewritten after every step (the move and its symbols together); tapping a crossing to jump there (a tap inside a box snaps to the nearest crossing, and says so); a toggle that hides the numbers so students read the pair themselves; a scale switch (1, 2 or 5 per square) on the same picture; for distance, hops along the grid line counted one by one with a running count; for patterns, adding the next pair to the table plots the next point. **Avoid:** grids with points drawn inside squares (common in "battleships" games and some map grids, where the *squares* are labelled A1, B2: a different system that can teach the box idea); axes that start at 1; labelling only every other line without saying so; teaching "x is a cross, so it lies down" or similar tricks without the meaning of the axes.

**3. Misconception tags**
- `swap-xy`: reverses the order: plots or reads (3, 5) as (5, 3), going up first. The most common coordinate error in the primary years (Sarama et al., 2003; Ryan & Williams, 2007, report it among the most frequent errors on national test items).
- `in-boxes`: counts grid squares instead of lines: puts a point in the middle of a square rather than at a crossing, or thinks a square is "the point (3, 2)", as in a battleship or spreadsheet grid where squares are named (Sarama et al., 2003; Somerville & Bryant, 1985, on children's use of two coordinate axes).
- `start-at-1`: starts the count at 1 rather than 0: counts the origin line as 1, so every coordinate is one too big when read (or one too small when plotted), and a distance is one too many because both end points are counted (the "fencepost" error; the same error appears on the number line: Dickson, Brown & Gibson, 1984; Ryan & Williams, 2007).
- `scale-ignored`: reads the number of squares as the coordinate when the axis counts by 2s or 5s: a point at 6 on a by-2 axis read as 3 (Bright, Behr, Post & Wachsmuth, 1988; Leinhardt, Zaslavsky & Stein, 1990, on reading graph scales).
- `end-as-distance`: gives the end point's coordinate as the distance (from (2, 4) to (7, 4) is "7"), measuring from 0 instead of from the first point.
- `recursive-only`: describes two patterns only by their own rules ("one adds 3, the other adds 6") and not by the relationship between corresponding terms ("each term of the second is twice the matching term of the first"), so cannot predict a pair far along (Blanton & Kaput, 2005; Stacey, 1989).
- `pair-shift`: lines up the wrong terms (the second term of one pattern with the first of the other), so the ordered pairs and the graph are shifted, usually because one pattern was started at a different term.

**4. Practice sequence**
1. Axes, origin and ordered pairs: which number goes along, which goes up; where is the origin; which axis is a point on when one coordinate is 0.
2. Read a point: the coordinates of a marked point, with the walk shown, then on request, then not at all.
3. Plot a point: which marked point is at (x, y); swapped and off-by-one points as distractors.
4. Scales of 2 and 5: read and plot points on axes that count by 2s or 5s.
5. Distance along a grid line: horizontal and vertical, by counting units, then by subtracting.
6. Maps and graphs: places on a campus, metro or market map; read a value from a real-world graph; interpret a coordinate in context.
7. Two patterns as points (5.OA.3): next terms, the pairs, the relationship across, which graph matches.
8. Find the mistake: swapped, boxed and off-by-one points; a distance that counts the lines; a pattern described only recursively; mixed review.

Levels in each skill: L1 the walk path and grid shown and linked; L2 the walk path on request; L3 the plain grid or symbols only; L4 a context or a reason (find the mistake, a map, a graph); L5 interleaved with earlier skills (number lines, Grade 4 patterns, Grade 5 decimals on axes).

**5. Whiteboard guidance**
Draw the two axes from the origin and number them, saying "0 is the origin, both lines start here". For a point, walk along the x-axis first (blue), counting the units "1, 2, 3", then up (orange) "1, 2, 3, 4, 5", and only then write the pair and ring it. For a scale, count "2, 4, 6" on the axis while pointing at each square. For distance, draw the hops along the grid line and count them, then write the subtraction underneath, so the subtraction is visibly the count of hops. For patterns, write the two sequences in a table, draw the across-arrows ("× 2"), write the pairs, then plot them one by one and note they line up. Include one incorrect example to critique (Booth et al., 2013; Durkin & Rittle-Johnson, 2012): "Sam plotted (3, 5) by going up 3 and along 5": draw both walks, Sam's ending at (5, 3), and show that they land in different places. Fade: first the walk and the numbers together; then the walk drawn and the student writes the pair; then the plain grid with the walk as a check.

**6. Citations**
- Common Core Standards Writing Team (2013). *Progressions for the Common Core State Standards in Mathematics: Geometry, K-6* (5.G.1-2), and (2011) *Operations and Algebraic Thinking, K-5* (5.OA.3). https://archive.math.arizona.edu/ime/progressions/
- Sarama, J., Clements, D. H., Swaminathan, S., McMillen, S. & González Gómez, R. M. (2003). Development of mathematical concepts of two-dimensional space in grid environments: an exploratory study. *Cognition and Instruction*, 21(3), 285-324.
- Clements, D. H. & Sarama, J. (2009). *Learning and Teaching Early Math: The Learning Trajectories Approach*. Routledge (the spatial-orientation and coordinates trajectory).
- Somerville, S. C. & Bryant, P. E. (1985). Young children's use of spatial coordinates. *Child Development*, 56(3), 604-613.
- Ryan, J. & Williams, J. (2007). *Children's Mathematics 4-15: Learning from Errors and Misconceptions*. Open University Press.
- Dickson, L., Brown, M. & Gibson, O. (1984). *Children Learning Mathematics: A Teacher's Guide to Recent Research*. Holt, Rinehart & Winston.
- Leinhardt, G., Zaslavsky, O. & Stein, M. K. (1990). Functions, graphs, and graphing: tasks, learning, and teaching. *Review of Educational Research*, 60(1), 1-64.
- Bright, G. W., Behr, M. J., Post, T. R. & Wachsmuth, I. (1988). Identifying fractions on number lines. *Journal for Research in Mathematics Education*, 19(3), 215-232 (scale and unit errors on lines).
- Blanton, M. L. & Kaput, J. J. (2005). Characterizing a classroom practice that promotes algebraic reasoning. *Journal for Research in Mathematics Education*, 36(5), 412-446; and Blanton, M. L. (2008). *Algebra and the Elementary Classroom*. Heinemann.
- Smith, E. (2008). Representational thinking as a framework for introducing functions in the elementary curriculum. In J. Kaput, D. Carraher & M. Blanton (Eds.), *Algebra in the Early Grades*. Erlbaum.
- Stacey, K. (1989). Finding and using patterns in linear generalising problems. *Educational Studies in Mathematics*, 20(2), 147-164.
- Booth et al. (2013) and Durkin & Rittle-Johnson (2012), on incorrect examples (see Grade 9 and Grade 5 decimals).

**Confirmation notes.** This section was written without web access to the sources, so every citation is from general knowledge of the literature on early coordinates, graphing and functional thinking and was not checked online in this session; titles, volumes and pages should be confirmed before they are quoted. The phrase "along the corridor, then up the stairs" is classroom lore rather than a researched intervention. The tags `swap-xy`, `start-at-1` and `scale-ignored` are well attested in error studies of coordinates, number lines and graphs; `in-boxes` rests on Sarama et al. (2003) and on the mismatch with square-labelled grids; `end-as-distance` and `pair-shift` rest on curriculum guidance and common classroom error lists rather than a dedicated study.

---

## Grade 5: Line plots with fractions (4.MD.4, 5.MD.2)

Scope: measure lengths (and liquid amounts) to the nearest 1/2, 1/4 and 1/8 of a unit, make a line plot of the data on a scale marked in eighths, and use it to answer questions with fraction operations: how many at a length, the most common length, the difference between the longest and the shortest (fraction subtraction, 4.MD.4), the total of all the data (fraction addition, and multiplication of a fraction by a whole number: 3 Xs at 1/4 is 3 × 1/4 = 3/4, 4.NF.4), and the amount each would have if the total were shared out equally (5.MD.2: "find the amount of liquid each beaker would contain if the total amount in all the beakers were redistributed equally"). It builds on the Grade 2-3 line plots (2.MD.9, 3.MD.4: whole units, halves and quarters; module `da-lineplots`), on fractions on the number line (3.NF.2) and on adding fractions (4.NF.3, 5.NF.1-2). The fair-share step uses division of a fraction by a whole number, which is formally 5.NF.7 but at this level is done by renaming in a smaller unit (3/2 shared by 4 is 12/8 shared by 4, which is 3/8) or by fractions as division (5.NF.3).

**1. Key ideas**
- **A line plot is a number line with a count above each value.** The scale is a measurement scale, like a ruler: each mark is a length, and the space between marks is a step of the same size all the way along. An X is one object (one plant, one ribbon), not a length; the number of Xs in a column is how many objects have that length (Progressions K-5 Measurement and Data, 2011; this is the Grade 3 idea carried into eighths).
- **Eighths come from halving quarters.** On a ruler or scale, the half-inch mark splits the inch in two, the quarter marks split each half, and the eighth marks split each quarter. The marks have different lengths for this reason, and a student who counts marks without seeing the halving loses track of which unit a mark names (Bright, Behr, Post & Wachsmuth, 1988; Siegler et al., 2010, on number lines as the central fraction representation).
- **One point, several names.** On a scale in eighths the mark 4/8 is also 2/4 and 1/2; 6/8 is also 3/4. Data cards often arrive in mixed units (1/2, 3/8, 3/4), so placing them needs equivalent fractions; reading answers off the plot often gives eighths that can be simplified. The CCSS line-plot tasks expect students to move freely between these names (Progressions K-5 MD; Lamon, 2012, on unitising).
- **Reading needs both axes of meaning.** "How many plants are 3/8 m tall?" is answered with a count (Xs); "What is the most common height?" with a length (a label); "How much taller is the tallest than the shortest?" with a difference of two labels (a fraction subtraction); "What is the total length?" with a sum over every X. Students mix these up: they report a count when a length is asked and the other way round (the Grade 3 `value-vs-count` error, now with fractions).
- **The total uses every X.** The total of the data is the sum of all the measurements, so a column of 3 Xs at 1/4 adds 1/4 + 1/4 + 1/4 = 3 × 1/4 = 3/4, not 1/4. This is the bridge from repeated addition to multiplying a fraction by a whole number (4.NF.4b). Adding the labels once each (one per column) is the line-plot version of `one-x-per-value`.
- **Levelling out is the mean, without the word.** 5.MD.2's "redistributed equally" asks: if all the water in the beakers were poured together and shared out so each beaker had the same, how much would each hold? That is total ÷ number of beakers: the arithmetic mean, met as fair share, as in the Grade 6 progression (Progressions 6-8 Statistics and Probability, 2011; Mokros & Russell, 1995, who found that children who understand the mean as a "balance" or "levelling" reason better than those who only know the algorithm). The levelled amount lies between the smallest and largest values and the total does not change.

**2. Representations and order**
1. **The ruler in eighths** (concrete-representational): a ruler whose inch is marked in halves, quarters and eighths, with longer marks for halves and quarters. The object lies along it from 0; the student counts eighth steps from the last whole number, and the reading is written next to the ruler in every name that applies ("2 6/8 = 2 3/4 inches"). On screen the ruler is drawn as a still picture with whole numbers only on it (as on a real ruler); the fraction is the student's reading.
2. **Data cards** (contextual): each measurement on its own card (1/4, 3/8, 1/2 ...), so that one card is one object and one X. Cards in mixed denominators force the equivalence step.
3. **The line plot builder** (the core): a number line from 0 (or a whole number) marked in eighths, labelled with stacked fractions; the student drags each card to its mark, and an X appears. Constraints: an X can only go on a mark, one card gives one X. The line plot can be written in eighths throughout (0, 1/8, 2/8, ...) or in simplest form (0, 1/8, 1/4, 3/8, ...); both are shown on purpose so that 2/8 and 1/4 are seen to be one point. On a phone, label every quarter and keep the eighth marks unlabelled.
4. **The column-to-equation link** (the operation): a column of Xs is written as repeated addition and as multiplication (3 × 1/4 = 3/4), then the columns are added for the total. A difference is shown as a gap on the number line between the shortest and longest X, counted in eighths and written as a subtraction.
5. **Beakers levelling out** (5.MD.2): beakers with different amounts (in litres, in eighths); the water is poured into one jug (the total) and shared back so every beaker has the same amount. Shown as bars of eighths that are moved from tall beakers to short ones until all are level, then as total ÷ number.
6. **Symbols:** fraction sums, differences and products written from the plot, then answers simplified.

**Interactions that matter:** dragging a card to a mark (an X appears; the column count updates); tapping a column to see its repeated addition; a toggle between "all in eighths" and "simplest form" labels on the same plot; moving eighth bars between beakers until they are level, with the total kept on screen. **Avoid:** scales whose spacing follows the data (a mark for each value present, unequal steps); labelling eighths as 1, 2, 3 ... (the count of steps) without the unit; plots where an X stands for two objects (a key) at this stage; teaching the mean as "add them up and divide" before the levelling picture.

**3. Misconception tags**
- `count-ticks`: counts tick marks instead of the steps between them (starts the count at 1 on the whole-number mark, so 3/8 is placed or read as 4/8), the fencepost error on a ruler (Bright et al., 1988; Lehrer, Jenkins & Osana, 1998, on children counting hash marks rather than units of length).
- `step-as-whole`: reads an eighths label by its numerator alone ("3" for 3/8, "the X is at 5"), treating the steps as whole units, so lengths in different units are compared or added as whole numbers (Mack, 1995; Siegler et al., 2010, on whole-number bias).
- `x-as-measure`: treats an X as a measurement (adds 1 for each X, or reports the number of Xs as a length) or a label as a count: the `value-vs-count` confusion of Grade 3 with fractions (Progressions K-5 MD; Friel, Curcio & Bright, 2001, on reading data displays).
- `equiv-ignored`: does not see that 1/2, 2/4 and 4/8 name one mark, so a card of 1/2 is put on 1/8 or 2/8, or two columns at 2/4 and 1/2 are kept apart (Lamon, 2012; Kamii & Clark, 1995, on equivalence on the number line).
- `add-across`: totals by adding numerators and denominators (1/4 + 1/4 = 2/8), the familiar fraction-addition error now inside a data task (Siegler, Thompson & Schneider, 2011; see the Grade 5 adding-fractions section).
- `one-per-column`: adds each label once instead of once for each X (total of 3 Xs at 1/4 written as 1/4), or multiplies the count by the wrong value; the line-plot form of `one-x-per-value`.
- `share-wrong`: for "level out equally" divides one beaker's amount, or the largest, by the number of beakers, or gives the total as the share; or divides the denominator rather than the amount (Mokros & Russell, 1995; Strauss & Bichler, 1988, on children's understanding of the mean).

**4. Practice sequence**
1. Measure to the nearest 1/2, 1/4, 1/8 on a ruler: count the steps from the last whole number, then simplify.
2. Equal names on the scale: which mark is 1/2, 3/4, 6/8; a card of 3/4 goes where on a scale in eighths.
3. Make a line plot: which plot shows these cards; where does this card go; how many Xs in all.
4. Read a line plot: how many at a length; most common length; how many longer than a length.
5. Longest minus shortest: the difference as a gap on the line, then a subtraction of fractions with like (then unlike) denominators.
6. Total of the data: a column as repeated addition and multiplication (3 × 1/4), then all the columns, written in eighths and simplified.
7. Share equally (5.MD.2): total ÷ number of items with beakers, ribbons and juice; the levelled amount lies between the smallest and largest.
8. Find the mistake and mixed review: an incorrect plot or total to critique; interleaved with Grade 5 fraction addition and Grade 3 line plots.

Levels in each skill: L1 the model shown (the ruler with eighth steps counted, the column tinted with its repeated addition, the beakers with the bars moved); L2 the model on request (a "show me" button); L3 the plain plot or symbols only; L4 a context, more data, unlike denominators and mixed numbers, a reason; L5 interleaved with earlier fraction and data skills.

**5. Whiteboard guidance**
Draw the number line first with its marks, halving visibly: a long mark at each whole, a shorter one at each half, shorter at quarters, shortest at eighths, and label them with stacked fractions as they are drawn ("each whole cut into 8 equal steps"). Place cards one at a time, saying the equivalent name when it differs ("3/4 is 6/8"). For a reading question, ring the column or the two ends first, then write the arithmetic beside the plot, with the Xs and the terms linked by colour: a column of 3 Xs at 1/4 becomes "1/4 + 1/4 + 1/4 = 3 × 1/4 = 3/4". For a difference, draw the gap as a bracket along the line and count the eighth steps before writing the subtraction. For levelling out, draw the beakers as bars of eighths, write the total in a jug, divide by the number of beakers, then redraw the beakers level. Include one incorrect example to critique (Booth et al., 2013; Durkin & Rittle-Johnson, 2012): "Sam added the column labels once each" or "Sam wrote 1/4 + 1/4 = 2/8", worked out side by side with the right total. Fade from the full drawing with the arithmetic, to the drawing with the student writing the arithmetic, to the arithmetic with the drawing as a check.

**6. Citations**
- Common Core Standards Writing Team (2011). *Progressions for the Common Core State Standards in Mathematics: K-5, Measurement and Data* (line plots, 2.MD.9, 3.MD.4, 4.MD.4, 5.MD.2), and *6-8, Statistics and Probability* (the mean as fair share). https://archive.math.arizona.edu/ime/progressions/
- Bright, G. W., Behr, M. J., Post, T. R. & Wachsmuth, I. (1988). Identifying fractions on number lines. *Journal for Research in Mathematics Education*, 19(3), 215-232.
- Siegler, R., Carpenter, T., Fennell, F., Geary, D., Lewis, J., Okamoto, Y., Thompson, L. & Wray, J. (2010). *Developing Effective Fractions Instruction for Kindergarten Through 8th Grade* (IES Practice Guide NCEE 2010-4039). U.S. Department of Education.
- Siegler, R. S., Thompson, C. A. & Schneider, M. (2011). An integrated theory of whole number and fractions development. *Cognitive Psychology*, 62(4), 273-296.
- Lehrer, R., Jenkins, M. & Osana, H. (1998). Longitudinal study of children's reasoning about space and geometry. In R. Lehrer & D. Chazan (Eds.), *Designing Learning Environments for Developing Understanding of Geometry and Space*. Erlbaum (measuring with rulers: counting marks versus units).
- Mack, N. K. (1995). Confounding whole-number and fraction concepts when building on informal knowledge. *Journal for Research in Mathematics Education*, 26(5), 422-441.
- Lamon, S. J. (2012). *Teaching Fractions and Ratios for Understanding* (3rd ed.). Routledge.
- Kamii, C. & Clark, F. B. (1995). Equivalent fractions: their difficulty and educational implications. *Journal of Mathematical Behavior*, 14(4), 365-378.
- Friel, S. N., Curcio, F. R. & Bright, G. W. (2001). Making sense of graphs: critical factors influencing comprehension and instructional implications. *Journal for Research in Mathematics Education*, 32(2), 124-158.
- Mokros, J. & Russell, S. J. (1995). Children's concepts of average and representativeness. *Journal for Research in Mathematics Education*, 26(1), 20-39.
- Strauss, S. & Bichler, E. (1988). The development of children's concepts of the arithmetic average. *Journal for Research in Mathematics Education*, 19(1), 64-80.
- Booth et al. (2013) and Durkin & Rittle-Johnson (2012), on incorrect examples (see Grade 9 and Grade 5 decimals).

**Confirmation notes.** This section was written without web access to the sources, so every citation is from general knowledge of the literature on fractions on number lines, measurement and data displays and was not checked online in this session; titles, volumes and pages should be confirmed before they are quoted. The tags `add-across`, `step-as-whole` (whole-number bias) and `equiv-ignored` are well attested in the fraction literature; `count-ticks` rests on the ruler and number-line studies (Bright et al., 1988; Lehrer et al., 1998); `x-as-measure` and `one-per-column` carry the Grade 3 line-plot errors into fractions and rest on curriculum guidance and classroom error lists rather than a dedicated study; `share-wrong` rests on the studies of the mean (Mokros & Russell, 1995; Strauss & Bichler, 1988), which were done with whole numbers.

---

## Grade 6: Dividing fractions by fractions (6.NS.1)

Scope: a fraction divided by a fraction (3/4 ÷ 1/4, 3/4 ÷ 1/2, 2/3 ÷ 3/4), a whole number divided by a fraction that is not a unit fraction (2 ÷ 2/3) and simple mixed numbers in context (1 1/2 ÷ 3/4); both meanings of division, the common-denominator method, multiplying by the reciprocal justified from the models, the multiplication check, and word problems where the student must choose the operation (6.NS.1). Students already know a fraction as division and unit fraction ÷ whole number and whole number ÷ unit fraction with pictures (g5-frac-div, 5.NF.3 and 5.NF.7), multiplying fractions with the area and bar models (g5-frac-mult, 5.NF.4-6), equivalent fractions and common denominators (g4-frac-equiv, g5-frac-add) and division as both "how many groups?" and "how many in each group?" with whole numbers (Grade 3). This module does not repeat 5.NF.7: it starts where a unit fraction no longer does the work.

**1. Key ideas**
- **Measurement first: "how many of these fit in that?"** 3/4 ÷ 1/4 asks how many quarters fit in three quarters (3). 2 ÷ 2/3 asks how many pieces of 2/3 fit in 2: cut the 2 wholes into thirds (6 thirds), and every group of 2 thirds is one piece, so 3. The measurement (quotitive) meaning is the one that extends most naturally from whole numbers to fractions and is the recommended entry point (Progressions NS 6-8, 6.NS.1; Gregg & Gregg, 2007; Sharp & Adams, 2002).
- **A common unit makes it whole-number division.** Once both fractions are written in the same unit, the division is a division of counts: 3/4 ÷ 1/2 = 3/4 ÷ 2/4 = 3 quarters ÷ 2 quarters = 3 ÷ 2. This is the common-denominator method, and it comes straight from the measuring picture: the pieces are a ruler, and counting them is all that is left (Gregg & Gregg, 2007; Siebert, 2002).
- **Answers that are not whole: one group and part of another.** 3/4 ÷ 1/2: one whole 1/2 fits, and the quarter left is half of another 1/2, so 1 1/2. The leftover is measured in groups (the divisor), not in wholes: 1/4 is 1/4 of the whole but 1/2 of a group. Reading it against the wrong whole (1 1/4) is the most common error in measurement division and needs explicit attention (Ma, 1999; Tirosh, 2000; Lamon, 2012).
- **The partitive meaning: "how much for one?"** 2/3 of a cup fills 1/2 of a jar; how much fills the whole jar? The divisor is a fraction of one group, and the question is the size of one whole group: 2/3 ÷ 1/2 = 4/3 cups. On a bar, the jar is cut into 2 halves; one half holds 2/3 cup, so the whole jar holds 2 × 2/3. For 3/4 of a jar, one quarter holds (2/3) ÷ 3 and the jar holds 4 times that. This is the "how many for 1" reasoning of unit rates, so it links to Grade 6 ratios (Progressions NS 6-8; Lamon, 2012; Ott, Snook & Gibson, 1991).
- **Why "multiply by the reciprocal" works.** The partitive picture shows it: dividing by 3/4 means find one quarter (÷ 3) and then make four quarters (× 4), so ÷ 3/4 is the same as × 4/3. The measurement picture shows it too: there are 4/3 pieces of 3/4 in every whole, so in 2 wholes there are 2 × 4/3. The rule is justified from the models and named only afterwards (IES/WWC, 2010, Rec. 3; Ma, 1999; Siebert, 2002).
- **The check is multiplication.** quotient × divisor = dividend: 1 1/2 × 1/2 = 3/4. The check also catches flipping the wrong fraction, because the reciprocal answer fails it.
- **Dividing does not always make smaller.** Dividing by a number less than 1 gives a quotient larger than the dividend; dividing by a number greater than 1 gives a smaller one. Estimating first ("more or less than 3/4?") is part of every task (Fischbein et al., 1985; Graeber & Tirosh, 1990; Siegler & Lortie-Forgues, 2015).
- **Choosing the operation.** Students who can divide fractions often cannot tell which word problems need division (Ma, 1999; Sidney & Alibali, 2015). Word problems are mixed with multiplication problems on the same numbers ("1/2 of 3/4" against "how many 1/2 in 3/4").
- Display: the operation keeps its ÷ sign and every fraction is stacked (3/4 ÷ 1/2 = 1 1/2); the reciprocal is written as a multiplication only after the model has shown why.

**2. Representations and order**
1. **Bars measured with a piece** (concrete, then pictures): the dividend is a bar of fraction strips; a piece the size of the divisor is laid along it again and again. The student first chooses a unit that cuts both the dividend and the divisor exactly (a common denominator), then lays groups of the divisor along the dividend; the last group may only partly fit, and the part of the group is visible as a dashed outline. Fraction strips and bars are the model the IES fractions guide recommends for operations (IES/WWC, 2010, Rec. 2); the Progressions use the same picture for 6.NS.1.
2. **Number line hops**: the same lengths on a number line in the common unit, with one hop per group. The number line keeps the size of the whole in view, so the leftover can be compared with the group (1/4 is half a hop of 1/2) and not with the whole (Siebert, 2002; Gregg & Gregg, 2007).
3. **The partitive bar ("how much fills one?")**: one whole container drawn as a bar cut into the divisor's denominator; the known amount fills the divisor's numerator of those parts. The student splits the amount into those parts (÷ numerator), then fills the remaining parts (× denominator). The two steps are the reciprocal, made visible (Lamon, 2012).
4. **The common-denominator record**: a/d ÷ c/d = a ÷ c, written under the bars.
5. **Symbols**: a/b ÷ c/d = a/b × d/c, introduced as a shortcut that the two models justify, with the multiplication check written beside every answer.

**Interactions that matter:** changing the unit snaps to equal cuts only, and groups can be laid only when the unit measures both fractions exactly (a constrained action); groups are laid one at a time and numbered, so the count is the quotient; the last group stops where the dividend ends and its missing part stays outlined, so the fraction of a group can be named; the equation strip rewrites the division in the common unit and then as a division of counts with every move; in the partitive bar the split must match the parts the amount fills before the rest of the container can be filled, and each part's amount is written in it. **Avoid:** "keep, change, flip" (or "ours is not to reason why, just invert and multiply") before the meaning (Ma, 1999; Tirosh, 2000); circles (comparing a group with a part of a circle is hard to see); diagrams where the dividend and divisor are drawn on different wholes; examples that are always whole-number answers, which hide the remainder problem.

**3. Misconception tags**
- `divide-across`: divides numerators and denominators wrongly: divides the numerators and keeps the common denominator (6/8 ÷ 2/8 = 3/8), or divides the bigger number by the smaller in each place (1/2 ÷ 1/6 = 1/3). Dividing across works only when both divisions are exact and in the right order; students carry the addition rule "keep the denominator" over to division (Siegler & Lortie-Forgues, 2015; Lortie-Forgues, Tian & Siegler, 2015).
- `flip-wrong`: inverts the dividend instead of the divisor (or both), or divides the wrong way round in a word problem, and so gets the reciprocal of the answer (2/3 ÷ 1/4 = 3/8). Tirosh (2000) lists inverting the wrong fraction among the commonest algorithmic errors; it is the price of a rule learned without meaning (Ma, 1999).
- `div-makes-smaller`: believes division always makes smaller, so 2 ÷ 2/3 must be less than 2, or chooses multiplication for a measurement problem because the answer "should be bigger" (Fischbein et al., 1985; Graeber & Tirosh, 1990).
- `rem-wrong-whole`: names the leftover as a fraction of the whole instead of a fraction of the divisor: 3/4 ÷ 1/2 = 1 1/4 (Ma, 1999; Lamon, 2012; Gregg & Gregg, 2007).
- `div-as-mult`: confuses dividing by a fraction with multiplying by it: 3/4 ÷ 1/2 = 3/8, or reads "divide by 1/2" as "take half" (Ma, 1999 reports that many teachers write "half of" stories for ÷ 1/2; Tirosh, 2000).

**4. Practice sequence**
1. How many fit? Same denominators on bars (6/8 ÷ 2/8 = 3), then a whole number divided by a fraction (2 ÷ 2/3 = 3).
2. Different denominators with a common unit (3/4 ÷ 1/8 = 6, 5/6 ÷ 1/3 = 2 1/2): rename, then count.
3. One group and part of another: the whole groups and the fraction of a group, with 1 1/4 against 1 1/2 as the key choice.
4. How much for one? The partitive bar: an amount fills c/d of a container; find one part, then the whole.
5. Common-denominator method with symbols only (a/d ÷ c/d = a ÷ c).
6. Multiply by the reciprocal, linked back to the models: "÷ 3/4 is ÷ 3 then × 4"; which multiplication matches this division?
7. The multiplication check and estimating: is the quotient more or less than the dividend; which check proves it?
8. Find the mistake: incorrect worked examples with each misconception.
9. Word problems: recipes, ribbon, juice, laps of a track; choose between dividing and multiplying.
10. Mixed review interleaved with Grade 5 fraction multiplication and unit-fraction division.

Levels in each skill: L1 model shown and linked; L2 model after a miss only (or on request); L3 symbols only, a reason or a context; L4 (the mixed review) interleaved.

**5. Whiteboard guidance**
Draw the dividend as a bar on a number line and the divisor as a separate piece above it. Rename both in a common unit by cutting the whole bar, writing the renamed division under the picture. Lay the divisor along the dividend one group at a time, numbering the groups; if the last one only partly fits, outline the rest of it with dashes and ask "what fraction of a group is shaded?" before writing the mixed number. Write the counts division (3 ÷ 2) and then the quotient, and finish with the multiplication check. For the partitive meaning, draw the container cut into parts, put the known amount in its parts, split it (write ÷ c), fill the rest (write × d), and only then write ÷ c/d = × d/c. Include one incorrect example per skill (Booth et al., 2013): Sam's 3/4 ÷ 1/2 = 1 1/4 next to the hops (the quarter left is half a hop, not a quarter of one), or 2/3 ÷ 1/4 = 3/8 next to the bars (fewer than one quarter cannot fit in 2/3). Fade: first every step drawn; then the student says how many groups before the next step; then symbols with the picture as a check.

**6. Citations**
- Common Core Standards Writing Team (2011). *Progressions for the Common Core State Standards in Mathematics: The Number System, 6-8* (6.NS.1). https://archive.math.arizona.edu/ime/progressions/
- IES/WWC (2010). *Developing Effective Fractions Instruction for Kindergarten Through 8th Grade* (Rec. 2: number lines and fraction strips; Rec. 3: understanding why procedures make sense). https://ies.ed.gov/ncee/wwc/PracticeGuide/15
- Gregg, J. & Gregg, D. U. (2007). Measurement and fair-sharing models for dividing fractions. *Mathematics Teaching in the Middle School*, 12(9), 490-496.
- Sharp, J. & Adams, B. (2002). Children's constructions of knowledge for fraction division after solving realistic problems. *Journal of Educational Research*, 95(6), 333-347.
- Siebert, D. (2002). Connecting informal thinking and algorithms: the case of division of fractions. In B. Litwiller (Ed.), *Making Sense of Fractions, Ratios, and Proportions* (NCTM 2002 Yearbook), 247-256.
- Ott, J. M., Snook, D. L. & Gibson, D. L. (1991). Understanding partitive division of fractions. *Arithmetic Teacher*, 39(2), 7-11.
- Lamon, S. J. (2012). *Teaching Fractions and Ratios for Understanding* (3rd ed.). Routledge.
- Ma, L. (1999). *Knowing and Teaching Elementary Mathematics*. Lawrence Erlbaum (chapter 3, division by fractions).
- Tirosh, D. (2000). Enhancing prospective teachers' knowledge of children's conceptions: the case of division of fractions. *Journal for Research in Mathematics Education*, 31(1), 5-25.
- Fischbein et al. (1985), Graeber & Tirosh (1990), Sidney & Alibali (2015) (see Grade 5 fractions as division).
- Siegler & Lortie-Forgues (2015) and Lortie-Forgues, Tian & Siegler (2015) (see Grade 5 multiplying fractions).
- Booth et al. (2013), on incorrect examples (see Grade 9).

**Confirmation notes.** This section was written without web access to the sources, so every citation is from general knowledge of the fraction-division literature and was not checked online in this session; titles, volumes and pages (especially Gregg & Gregg, 2007, Sharp & Adams, 2002, Siebert, 2002 and Ott, Snook & Gibson, 1991) should be confirmed before they are quoted. The tags `flip-wrong`, `rem-wrong-whole` and `div-as-mult` are well attested in Ma (1999) and Tirosh (2000); `divide-across` rests on the Siegler group's work on interference between fraction procedures and on common classroom error lists rather than on one dedicated study.

---

## Grade 6: Ratios and rates (6.RP.1-3)

**1. Key ideas**
- A ratio is a multiplicative relationship between two quantities, or a composed unit ("3 cups flour for 2 cups water" is one batch) (Lobato & Ellis, 2010).
- Equivalent ratios come from scaling *both* quantities by the same factor. They do not come from adding the same amount to both.
- A unit rate is "how much per 1". Every ratio a:b has two unit rates, a/b and b/a.
- Equivalent ratios lie on a straight line through the origin (the foundation for Grade 7 proportional relationships and Grade 8 slope).

**2. Representations and order** (as in the RP 6-7 Progression and Singapore maths)
1. **Tape diagram (bar model)**: equal-sized units for each quantity. Best for part-part-whole problems ("ratio 3:5, total 48").
2. **Double number line**: two aligned scales with the same multiplier. Best for rates, unit rate (find the "1" mark) and scaling by non-whole factors.
3. **Ratio table**: the compact, symbolic-leaning version. Use it to show ×, ÷ and adding rows (adding two equivalent ratios gives another).
4. **Coordinate graph** of the table: the points line up through (0,0).
5. **Symbols**: unit rate, a/b = c/d, percent as rate per 100.

The platform's existing bar model and number line components extend naturally to these.

**Interactions:** dragging one tick on a double number line moves its partner (the link is enforced); a ratio-table row builder (×2, ÷3, add rows) where every new row also plots on a linked graph; tape units that resize together. **Avoid:** cross-multiplication as the first method (it is opaque and hides the multiplicative structure); additive "build-up" by equal *differences*. Students often build up 2:3, 4:5, so the VM should only allow adding a whole composed unit.

**3. Misconception tags**
- `additive-scaling`: 3:5 = 6:8 (added 3 to both).
- `order-reversed`: "ratio of boys to girls 2:3" answered 3:2.
- `part-whole-mix`: ratio 2:3, so treats the parts as 2/3 of the total (rather than 2/5).
- `divide-wrong-way`: $12 for 4 kg gives 0.33 per kg.
- `scale-one-side`: 2:3 = 6:3.
- `unit-rate-unit-missing`: gives 4 rather than "4 km per hour", or mixes up the units.

**4. Practice sequence**
1. Write ratios from pictures and words (part:part, part:whole) using ratio language.
2. Complete a ratio table by scaling up and down.
3. Fill a double number line (find missing values).
4. Find the unit rate (both directions).
5. Solve "how many for n" using the unit rate.
6. Solve part-part-whole problems with tape diagrams (given total, or a difference).
7. Compare ratios or rates ("which is the better buy?").
8. Plot ratio tables and read the graph.
9. Percent as a rate per 100 (find the percent, part or whole).
10. Unit conversion as a rate; mixed review.

Levels: L1 representation drawn and linked; L2 student picks the representation; L3 numbers only; L4 non-whole multipliers / contexts; L5 interleaved.

**5. Whiteboard guidance**
Solve one problem in two representations (tape and double number line) and connect them: "each unit = 6" appears in both. Show the unit rate as the "1" mark on the double number line. Incorrect example to critique: "To make more paint, Ali adds 3 to each: 2:5 → 5:8". The linked tape diagram shows the colour changes. Fade by drawing the scaffold (empty tape or lines) and letting students fill values, then give no scaffold.

**6. Citations**
- Common Core Standards Writing Team. *Progressions: Ratios and Proportional Relationships, 6-7*. https://achievethecore.org/file/1177 (series index: https://archive.math.arizona.edu/ime/progressions/)
- Lobato, Ellis & Zbiek (2010). *Developing Essential Understanding of Ratios, Proportions, and Proportional Reasoning, Grades 6-8*. NCTM. https://nctm.org/Store/Products/Developing-Essential-Understanding-of-Ratios,-Proportions,-and-Proportional-Reasoning-for-Teaching-Mathematics--Grades-6-8
- IES/WWC (2010). *Developing Effective Fractions Instruction* (Rec 4: ratio, rate, proportion). https://ies.ed.gov/ncee/wwc/PracticeGuide/15
- Lamon, S. (2020, 4th ed.). *Teaching Fractions and Ratios for Understanding*. Routledge (on unitising and the composed unit).

---

## Grade 7: Adding and subtracting integers (7.NS.1)

**1. Key ideas**
- Opposites combine to make 0 (a + (−a) = 0). This is the core idea behind every model.
- p + q is the point |q| away from p, to the right if q is positive and to the left if it is negative.
- Subtraction is adding the opposite: p − q = p + (−q). The difference p − q is also the *directed distance* from q to p.
- Contexts such as temperature, elevation, debts and credits give meaning but must be chosen to match the operation.

**2. Representations and order**
1. **Context + vertical number line** (the platform already has one): temperature or elevation, where up is positive. This builds order and magnitude first.
2. **Two-colour counters (chips) with zero pairs**: great for *why* −3 + 3 = 0, and for subtraction as "take away". To take away what isn't there, add zero pairs first.
3. **Horizontal number line with arrows (vectors)**: addition as joining arrows tip to tail; subtraction as adding the opposite arrow, or as the distance from q to p.
4. **Symbols** and the rule "subtracting is adding the opposite", justified by both models.

**Why both models.** The chip model shows the additive inverse and zero pairs well. However, it does not show magnitude or order, and it reaches its breaking point when subtracting more than you have (e.g. 2 − 5 or 3 − (−2)) unless zero pairs are inserted (Vig, Murray & Star, 2014). The number line shows magnitude and order, but "subtracting a negative means turn round and walk backwards" rules become arbitrary. Link the two and make each action show in both.

**Interactions:** a chip mat that auto-highlights and removes zero pairs (with animation), and a button to "add a zero pair" when take-away is impossible; arrows dragged on the number line that snap tip to tail; a linked equation strip. **Avoid:** "facing/walking" mnemonics with no meaning behind them; the rule "two negatives make a positive" (it gets overgeneralised to addition); the balance scale (it cannot sensibly show negatives).

**3. Misconception tags**
- `two-negs-positive`: −3 + (−4) = 7.
- `ignore-double-sign`: 5 − (−3) = 2.
- `bigger-minus-smaller`: 3 − 7 = 4.
- `sign-of-first`: −7 + 3 = −10, or −7 + 3 = 4 (wrong magnitude).
- `wrong-sign-of-larger`: −2 + 9 = −7.
- `neg-minus-pos`: −3 − 4 = 1 or −1 (moved the wrong way, or treated it as −3 + 4).
- `order-by-digit`: −8 > −2.

**4. Practice sequence**
1. Place and order integers on vertical and horizontal number lines (contexts).
2. Opposites and zero pairs (a + (−a) = 0).
3. Add integers with the same sign.
4. Add integers with different signs.
5. Subtract a positive (including crossing zero).
6. Subtract a negative.
7. Rewrite subtraction as adding the opposite (match pairs).
8. Find the distance between two integers as |p − q|.
9. Multi-term expressions and word contexts; mixed review with rational numbers (decimals, fractions).

Levels: L1 chips or number line, linked; L2 model on request; L3 symbols, small numbers; L4 larger numbers / decimals / fractions; L5 interleaved.

**5. Whiteboard guidance**
Each example shows the chip mat *and* the number line beside the equation. For 3 − (−2): put out 3 positive chips; there are no negatives to take, so add 2 zero pairs; remove 2 negatives; 5 remain. Then the number line: 3 + 2 = 5. Then conclude "subtracting −2 gave the same result as adding 2". Incorrect example: "Jo wrote −3 + (−4) = 7 because two negatives make a positive". The chip mat shows 7 *negative* chips. Fade from both models, to one model, to symbols only.

**6. Citations**
- Vig, Murray & Star (2014). Model breaking points conceptualized. *Educational Psychology Review*. https://researchwith.montclair.edu/en/publications/model-breaking-points-conceptualized/
- Common Core Standards Writing Team. *Progressions: The Number System, 6-8*. https://archive.math.arizona.edu/ime/progressions/
- IES/WWC (2021). *Assisting Students Struggling with Mathematics* (Rec 4: number lines). https://ies.ed.gov/ncee/wwc/PracticeGuide/26
- Nurnberger-Haag (2015). Dissertation comparing a collecting-objects (chip) model with a moving-on-a-path (number line) model for integer arithmetic, Michigan State. https://d.lib.msu.edu/etd/3575

---

## Grade 8: Slope and linear relationships (8.EE.5-6, 8.F.3-4)

**1. Key ideas**
- Slope is a rate of change: how much y changes for each one-unit change in x, with units ("£3 per kg"). It is not just "steepness" or a calculation.
- Any two points on a line give the same ratio rise/run, because the slope triangles are similar (8.EE.6).
- y = mx is a proportional relationship (Grade 6-7 ratios, now graphed). y = mx + b is the same line shifted by b, the starting value.
- The same relationship can be shown in a table, graph, equation and context, and students should translate between them (8.F.4).

**2. Representations and order**
1. **Ratio table → graph** of a proportional context (unit rate = slope = k): the bridge from Grade 6-7.
2. **Slope triangles on a grid**: drag the triangle along the line, resize it, and the ratio stays the same (similarity).
3. **Linked table-graph-equation** with a starting value: a "starts at b, grows m per step" context such as a taxi fare.
4. **Symbols**: m = Δy/Δx from two points, then y = mx + b.

Lobato's work shows that slope makes sense when it grows out of ratio-as-measure (speed, steepness of ramps) rather than out of "rise over run" counting. Nagle and Moore-Russo find that students hold mostly procedural ideas of slope and few covariational ones, so emphasise "for every +1 in x...".

**Interactions:** sliders for m and b that update the line, table and equation live; a draggable slope triangle; dragging two points with Δy/Δx displayed; a table where each new row shows "+m". **Avoid:** grids where the axes have different scales unless that is the explicit point (counting squares misleads); calling slope the "number in front of x" before the rate meaning is secure; teaching rise/run only on graphs that cross the origin.

**3. Misconception tags**
- `run-over-rise`: from (1,2) to (3,8) gives m = 1/3.
- `subtraction-order-mixed`: (8 − 2)/(1 − 3) = −3.
- `sign-of-slope`: a falling line given as m = 2.
- `m-b-swap`: y = 3 + 2x gives m = 3.
- `intercept-as-x`: y = 2x + 4 crosses (4, 0).
- `count-squares-scale`: ignores axis scale (counts squares when each square is 5 units).
- `horizontal-vertical-confused`: horizontal line "undefined", vertical "0".
- `steepness-only`: says a line with m = −3 is "less steep" than m = 1.

**4. Practice sequence**
1. Find the unit rate from a table, graph or context (proportional; review).
2. Compare two proportional relationships given in different forms (8.EE.5).
3. Find slope from a graph with a slope triangle (positive and negative).
4. Find slope from two points (formula).
5. Find slope and starting value from a table.
6. Write y = mx + b from a graph.
7. Write y = mx + b from a context or from two points.
8. Interpret m and b in context, with units (8.F.4).
9. Sort linear vs non-linear from tables, graphs and equations (8.F.3); mixed review.

Levels: L1 linked sliders and triangle shown; L2 static graph; L3 numbers only; L4 fractional or negative slopes, scaled axes; L5 interleaved.

**5. Whiteboard guidance**
Show the context, table, graph and equation in a 2×2 layout, with colour coding that links +m in the table, the triangle on the graph and m in the equation. Show two different slope triangles on the same line giving the same ratio. Include an incorrect example (`run-over-rise` or `m-b-swap`) and ask "what would this line look like if m were 1/3?". Fade: give the table and graph and have the student write the equation; then give just two points.

**6. Citations**
- Common Core Standards Writing Team. *Progressions: Expressions and Equations 6-8* and *Functions 8, High School*. https://archive.math.arizona.edu/ime/progressions/
- Nagle, Moore-Russo, Viglietti & Martin (2013). Calculus students' and instructors' conceptualizations of slope. *IJSME*. https://pure.psu.edu/en/publications/calculus-students-and-instructors-conceptualizations-of-slope-a-c/
- Lobato & Thanheiser (2002). Developing understanding of ratio-as-measure as a foundation for slope. NCTM Yearbook (*Making Sense of Fractions, Ratios, and Proportions*).
- Lobato, Ellis & Zbiek (2010). NCTM *Essential Understanding*, ratios (link in Grade 6).
- NCTM (2014). *Principles to Actions*. https://www.nctm.org/PtA/

---

## Grade 9 (Algebra 1): Solving linear equations (A.REI.1, A.REI.3)

**1. Key ideas**
- The equals sign means "the same value as" (a relationship), not "here comes the answer". This relational view predicts success with equations (Kieran; Knuth et al., 2006).
- Solving means producing a chain of *equivalent* equations: applying the same operation to both sides keeps the solution set. Each step should be justifiable (A.REI.1).
- Structure: like terms, the distributive property, and seeing 3(x + 2) as a single quantity.
- Equations with variables on both sides can have one solution, no solution, or infinitely many.

**2. Representations and order**
1. **Balance scale (pan balance)** for *equality* and doing the same to both sides, with positive whole-number coefficients and constants (e.g. 3x + 2 = x + 8). The platform already has a balance scale.
2. **Algebra tiles** (x-tiles, unit tiles, with negative colours and zero pairs). These handle negatives, subtraction and distribution where the balance fails.
3. **Tape/bar diagrams** for "reverse the operations" thinking (e.g. 2x + 5 = 17).
4. **Symbols** with justifications.

**Model limits.** Vlassis (2002) found that the balance helps with the idea of equality but becomes a hindrance with negative numbers and subtraction (you cannot put −3 on a pan). Use the balance briefly for the meaning, then switch to tiles (or a symbolic balance) as soon as negatives appear. Algebra tiles have their own limit: they become clumsy with fractions or large numbers, which marks the time to fade to symbols.

**Interactions:** the "do the same to both sides" action is enforced (dragging a tile off one side asks for the matching move on the other); auto zero-pair removal; each move writes the next line of the equation with a justification label (subtract x from both sides; divide by 2); a check button that substitutes the solution back. **Avoid:** "move it to the other side and change the sign" as a taught rule (it is the source of sign errors); balance pictures with negative weights.

**3. Misconception tags**
- `same-op-not-inverse`: x + 5 = 12 gives x = 17.
- `one-side-only`: 3x + 4 = 10 becomes 3x = 10.
- `distribute-first-only`: 3(x + 2) = 3x + 2.
- `combine-unlike`: 2x + 3 = 5x.
- `sign-drop-moving`: 5x = 2x + 9 becomes 7x = 9.
- `divide-wrong`: 4x = 2 gives x = 2.
- `neg-coefficient`: −3x = 12 gives x = 4.
- `no-solution-as-zero`: 2x + 1 = 2x + 5 reported as x = 0.

**4. Practice sequence**
1. Is the equation true? Equals as a relationship (true/false, open sentences).
2. One-step equations (all four operations, including negatives).
3. Two-step equations.
4. Combine like terms, then solve.
5. Distribute, then solve.
6. Variables on both sides.
7. Fractions or decimals as coefficients (clear denominators).
8. Spot one, none or infinitely many solutions.
9. Write and solve from a context; justify each step (A.REI.1).
10. Find and fix the error in a worked solution; mixed review.

Levels: L1 balance or tiles linked; L2 model on request; L3 symbols; L4 negatives, fractions, nested brackets; L5 interleaved.

**5. Whiteboard guidance**
This is the strongest evidence base for worked examples. Use the IES algebra guide's practice:
- **Solved problems with self-explanation prompts** ("Why subtract 2x from both sides?").
- **Correct and incorrect examples side by side** (Booth et al., 2013). For example, `sign-drop-moving` against a correct solution, with the prompt "What did Sam do wrong? Why does it matter?"
- **Compare two correct methods** (e.g. distribute first vs divide first for 3(x + 2) = 15) and discuss which is more efficient (Rittle-Johnson & Star, 2007).

Show the tile picture beside each symbolic line for the first examples, then fade the picture, then fade lines. Always end with substitution to check.

**6. Citations**
- IES/WWC (2015). *Teaching Strategies for Improving Algebra Knowledge in Middle and High School Students*. https://ies.ed.gov/ncee/wwc/PracticeGuide/20
- Booth, Lange, Koedinger & Newton (2013). Using example problems to improve student learning in algebra. *Learning and Instruction*, 25, 24-34. https://doi.org/10.1016/j.learninstruc.2012.11.002
- Rittle-Johnson & Star (2007). Does comparing solution methods facilitate conceptual and procedural knowledge? *J. Educ. Psych.*, 99(3). https://doi.org/10.1037/0022-0663.99.3.561
- Vlassis (2002). The balance model: hindrance or support for the solving of linear equations with one unknown. *Educational Studies in Mathematics*, 49, 341-359. https://doi.org/10.1023/A:1020229023965
- Common Core Standards Writing Team. *Progressions: Algebra, High School*. https://archive.math.arizona.edu/ime/progressions/

---

## Grade 10 (Geometry): Right-triangle trigonometry (G.SRT.6-8)

**1. Key ideas**
- In similar right triangles, corresponding side ratios are equal. For a given acute angle, opposite/hypotenuse is therefore the same for every right triangle with that angle (G.SRT.6). This is why sine is a function of the *angle*.
- sin, cos and tan are names for these fixed ratios. sin θ = cos(90° − θ), because the "opposite" side for one acute angle is "adjacent" for the other (G.SRT.7).
- Labels (opposite, adjacent) depend on which angle you are standing at. The hypotenuse never changes.
- Solve right triangles with trig ratios, inverse trig and the Pythagorean theorem, in context (G.SRT.8).

**2. Representations and order**
1. **Similar right-triangle family** (dilation tool): drag the size of a triangle with a fixed angle and watch the ratios stay constant in a live table; change the angle and watch them change. This builds trig from similarity (Progressions HS Geometry).
2. **Angle-indexed ratio table/graph**: collect opposite/hypotenuse for 10°, 20°, ... 80°, so students "build their own sine table" before using the calculator.
3. **Labelled triangle** with highlighting of opposite, adjacent and hypotenuse relative to a selected angle (tap the angle and the labels re-assign).
4. **Symbols**: sin θ = opp/hyp, solving with inverses.
5. Later (Algebra 2): the unit circle (hypotenuse = 1).

Weber (2005) found that procedural, ratio-only teaching left students with a shallow understanding. Students did better when they understood *how the values are produced* by constructing the triangle or circle. The aim is therefore not SOH-CAH-TOA memorisation but a grasp of the ratio as a property of the angle. For right-triangle problems the triangle-ratio approach is appropriate. The unit circle is not needed at this stage, but a hypotenuse-1 triangle ("sin θ is the height when the hypotenuse is 1") is a good bridge.

**Interactions:** a dilation slider with a live ratio table; tap-to-select an angle with automatic relabelling; a drag-to-rotate triangle so that "opposite" is not always the vertical side; an angle-measure tool. **Avoid:** always drawing triangles in the same orientation; mnemonics without the similarity idea; calculator values that hide the degree/radian mode.

**3. Misconception tags**
- `opp-adj-swap`: labels relative to the wrong angle (uses cos when sin is needed).
- `hyp-misidentified`: takes the longest *leg* drawn horizontally as the hypotenuse.
- `ratio-inverted`: sin θ = hyp/opp, giving values above 1.
- `size-dependent`: thinks a bigger triangle has a bigger sin 30°.
- `inverse-misuse`: uses sin(0.5) instead of sin⁻¹(0.5) to find an angle.
- `solve-algebra-flip`: x = 10 · sin 40° when it should be 10 / sin 40° (unknown in the denominator).
- `calculator-mode`: answer computed in radians.
- `sin-as-variable`: "cancels" sin in sin x / sin y, or treats sin x as sin · x.

**4. Practice sequence**
1. Identify similar right triangles and find a missing side using a scale factor (review).
2. Label opposite, adjacent and hypotenuse for a given angle (rotated triangles).
3. Write sin, cos and tan as ratios from side lengths.
4. Show that the ratio is constant across similar triangles (estimate values from a drawn family).
5. Complementary angles: sin θ = cos(90° − θ).
6. Find a missing side, with the unknown in the numerator.
7. Find a missing side, with the unknown in the denominator.
8. Find a missing angle with inverse trig.
9. Choose a method (trig ratio or Pythagoras); angle of elevation and depression contexts.
10. Mixed solve-the-triangle problems in context.

Levels: L1 triangle with labels shown and live ratio table; L2 labels hidden; L3 numbers only; L4 word problems and diagrams to draw; L5 interleaved with Pythagoras and similarity.

**5. Whiteboard guidance**
Start each example by marking the reference angle, then highlighting opposite, adjacent and hypotenuse in colour, then *choosing* the ratio and saying why (which sides are known or wanted). Write the equation and solve algebraically, showing the multiply or divide step explicitly. Finish with a reasonableness check (the hypotenuse is longest, and the ratio is below 1). Incorrect examples: `opp-adj-swap` (labels from the wrong angle) and `solve-algebra-flip`. The interleaved practice result applies strongly here: mix "which ratio?" and "which method?" problems rather than blocking them.

**6. Citations**
- Common Core Standards Writing Team. *Progressions: Geometry, High School* (similarity → trigonometry). https://archive.math.arizona.edu/ime/progressions/
- Weber, K. (2005). Students' understanding of trigonometric functions. *Mathematics Education Research Journal*, 17(3), 91-112. https://doi.org/10.1007/BF03217423
- Rohrer, Dedrick & Stershic (2015). Interleaved practice improves mathematics learning. *J. Educ. Psych.*, 107(3). https://doi.org/10.1037/edu0000001
- IES/WWC (2015). *Improving Algebra Knowledge* (solved problems; compare strategies). https://ies.ed.gov/ncee/wwc/PracticeGuide/20

---

## Grade 10 Integrated Math: rational functions

Three linked modules: **A. Graphs of rational functions** (F-IF.7d, F-BF.3, A-CED.2, F-IF.5), **B. Rational expressions** (A-APR.6, A-APR.7) and **C. Solving rational equations** (A-REI.2, A-REI.11, A-CED.1). The thread through all three: a rational expression is to polynomials what a fraction is to integers (Progressions, HS Algebra), and *the denominator can never be zero*. Excluded values first appear as gaps in the graph (A), are carried through every simplification (B), and come back to reject extraneous solutions (C). Teach A first so that "excluded value" has a picture before it becomes a rule.

**Shared design notes.** The research base here is thinner than for earlier grades. There is strong evidence on worked examples, comparing examples and structure (IES algebra guide; Booth et al., 2013) and on algebra errors in general (Booth et al., 2014). There is little classroom research on asymptotes at school level, and most of it is small-scale. Studies that exist (e.g. Čižmešija, Katalenić & Milin Šipuš, 2020) report that students and even prospective teachers carry a geometric "tangent at infinity / line the graph never meets" image of the asymptote. They seldom treat it as a description of *behaviour* (what y does as x approaches a value or grows large). The design below therefore treats asymptotes as behaviour shown in tables, not as lines drawn first. Linked, dynamic representations (Kaput's "linked representations"; Heid's computer-as-tool studies) are the main VM idea: every slider move updates the equation, graph and table together.

### Module A: Graphs of rational functions

**1. Key ideas**
- Inverse variation y = k/x: the product xy stays constant (sharing a £60 cost between x people; speed × time = distance). Doubling x halves y. This is the parent function, not an exotic curve.
- y = a/(x − h) + k is the parent graph transformed (F-BF.3): h shifts it horizontally, k vertically, and a stretches it and reflects it if negative. The asymptotes x = h and y = k move with the shifts.
- A **vertical asymptote** describes behaviour: as x gets close to h, |y| grows without bound. A **horizontal asymptote** describes end behaviour: as |x| grows, y settles towards k. A graph *can* cross a horizontal asymptote (e.g. y = x/(x² + 1) crosses y = 0 at the origin). It cannot cross a vertical asymptote, because that x is not in the domain.
- A **hole** comes from a factor that cancels: y = (x − 2)(x + 1)/(x − 2) is the line y = x + 1 with x = 2 missing. An asymptote comes from a factor of the denominator that does not cancel.
- Domain: all reals except excluded values. Range: read off the graph (y = a/(x − h) + k never equals k). Intercepts: set x = 0, then y = 0 (numerator = 0, provided the denominator is not also 0).
- Contexts: average cost C(n) = (500 + 2n)/n approaches £2 per item but never reaches it; time t = d/s. The context sets the sensible domain (F-IF.5): n is a whole number and n > 0.

**2. Representations and order**
1. **Table first ("zoom table").** For y = 12/x, a table with x = 1, 2, 3, 4, 6, 12, and then a "zoom" button that inserts x = 0.1, 0.01, 0.001 and x = 100, 1000, 10000. Students see y blow up near 0 and shrink towards 0 far out. A covariation prompt each time: "As x gets closer to 0, y ...".
2. **Context strip** for inverse variation: a rectangle of fixed area 12 whose width is dragged, with the height updating (xy = 12). The graph traces out as the corner moves. This makes "constant product" visible.
3. **Graph explorer with sliders for a, h and k**, linked to the equation and the table. The asymptotes are drawn as dashed lines that move with h and k and are labelled "x = h: not in domain" and "y = k: end behaviour". Tapping near an asymptote opens the zoom table at that location.
4. **Hole vs asymptote viewer:** type a factored rational function and the denominator's factors are colour-coded. Factors that cancel become an open circle (hole); factors that remain become a dashed vertical line. Tapping either shows the table near that x (a finite value vs values that blow up).
5. **Symbols:** state the asymptotes, domain, range and intercepts from the equation, then sketch.

**Avoid:** drawing asymptotes before any table work (this builds the "fence" image); calculator-style plots that join the two branches across x = h with a vertical line; only ever showing graphs of the form a/(x − h) + k, which makes "never crosses the horizontal asymptote" look like a law. Include at least one cross-the-horizontal-asymptote example in the explorer. Also avoid saying "the graph gets closer and closer but never touches". Say "y gets as close to k as we like as x grows".

**3. Misconception tags**
- `asymptote-never-touches`: claims y = x/(x² + 1) "can't" equal 0 because y = 0 is an asymptote.
- `asymptote-as-wall`: thinks the asymptote is part of the graph, or draws the graph stopping at it.
- `h-sign-flip`: y = 3/(x + 2) gives a vertical asymptote at x = 2.
- `k-as-h`: puts the vertical asymptote at x = k.
- `hole-as-asymptote`: puts a vertical asymptote at x = 2 for (x − 2)(x + 1)/(x − 2).
- `asymptote-as-hole`: draws an open circle where the function blows up.
- `range-all-reals`: gives the range of 4/(x − 1) + 3 as all reals.
- `inverse-as-linear-decrease`: treats y = k/x as "goes down by the same amount each time"; predicts that doubling x subtracts a fixed amount.
- `context-domain`: allows negative or fractional people in a cost-sharing model.

**4. Practice sequence**
1. Inverse variation from tables and contexts: find k, predict y (constant product).
2. Read behaviour from a zoom table: near the gap and at the ends (complete "as x → ..., y → ...").
3. Identify the asymptotes of y = a/(x − h) + k from the equation (h sign trap included).
4. Match the sliders: describe the transformation from y = 1/x; write the equation from a graph.
5. Domain and range of y = a/(x − h) + k.
6. Intercepts.
7. Hole or asymptote? (factored forms; then forms needing factoring, linking to B).
8. Sketch from the equation: asymptotes, intercepts, one point per branch.
9. Contexts: average cost, speed-time, cost sharing; interpret the horizontal asymptote and a sensible domain.
10. Mixed: horizontal asymptote crossed or not? (true/false with a table check).

Levels: L1 sliders and linked table visible; L2 graph only, table on request; L3 equation only; L4 contexts and non-standard forms (e.g. (2x + 1)/(x − 3), rewritten as 2 + 7/(x − 3)); L5 interleaved with linear and quadratic transformations from earlier modules.

**5. Whiteboard guidance**
Each example starts from the parent y = 1/x, and each transformation is a separate written line with the asymptote update beside it ("shift right 3: x = 0 becomes x = 3"). Before sketching, write a three-row mini-table near the vertical asymptote (e.g. x = 2.9, 2.99, 2.999) to *justify* the direction of each branch. Incorrect examples to critique: `h-sign-flip` ("Ana says y = 5/(x + 4) has an asymptote at x = 4. Test x = 4 in the denominator: what happens?") and `hole-as-asymptote` beside the correct hole graph, with tables for both. Include a "Who's right?" item on y = x/(x² + 1) and the asymptote y = 0.

### Module B: Rational expressions

**1. Key ideas**
- A rational expression is a fraction of polynomials and follows exactly the same rules as numerical fractions (A-APR.7: closed under the four operations, nonzero divisor). Excluded values are stated *before* simplifying and carried through.
- **Simplifying = dividing out common factors.** Only factors (things multiplied) cancel, because a·b / (a·c) = (a/a)·(b/c) = 1·(b/c). Terms (things added) do not: (x + 3)/(x + 5) is already simplest. Number check: (2 + 3)/(2 + 5) = 5/7, not 3/5.
- Opposite factors: (2 − x)/(x − 2) = −1.
- Multiply: factor everything, then cancel and multiply. Divide: multiply by the reciprocal; the divisor's numerator also becomes an excluded value.
- Add/subtract: same as fractions, **same-sized units**. 2/x + 5/x = 7/x for the same reason that 2 sevenths + 5 sevenths = 7 sevenths. Unlike denominators need a common denominator (ideally the LCD from factored forms). Subtracting a numerator subtracts *every* term in it.
- Complex fractions, briefly: multiply the top and bottom by the LCD, or rewrite as a division.
- A-APR.6: rewrite a(x)/b(x) as q(x) + r(x)/b(x) by inspection or long division (links back to the graph forms in A).

**2. Representations and order**
1. **Number-first parallel:** every new rule is shown beside its numerical twin (12/18 = (6·2)/(6·3); 2/7 + 3/7). Fractions are the concrete stage (Progressions, HS Algebra: "analogous to the system of rational numbers").
2. **Factor tiles / area model:** the numerator and denominator are built as algebra-tile rectangles (x² + 5x + 6 as an (x + 2) by (x + 3) rectangle). A shared dimension can be "divided out" only when both rectangles share a whole side length. This makes "factor, not term" a physical constraint: the VM refuses to cancel a single tile. Fade to the factored strip, then to symbols.
3. **Cancel tool with constraint:** students tap matching *factors* (each bracket is one coloured chip). Tapping a term inside a bracket gives a "That's a term, not a factor. Try x = 2 in both versions" prompt and evaluates both expressions to show they differ.
4. **Substitution checker:** a slider for x shows the original and simplified expressions' values side by side. They agree everywhere except the excluded value (displayed as "undefined" vs a number). This is also the link to holes in A.
5. **Common-denominator builder:** fraction bars from earlier grades, with the denominators written as factored labels. Students choose which missing factor to multiply each fraction by; the LCD is assembled as a factor list (union, not product). Subtraction auto-brackets the second numerator.

**Avoid:** "cross out what's the same" as the rule; teaching LCD as "multiply the denominators" (it works but gives large expressions and hides structure); area models with negative or high-degree terms, where tiles become clumsy; fade to the factored strip once students are factoring quadratics fluently.

**3. Misconception tags**
- `cancel-terms`: (x + 3)/(x + 5) gives 3/5; (x² + 4)/x gives x + 4 (Kirshner & Awtry, 2004: visually salient "cancellation").
- `cancel-partial`: (2x + 6)/2 gives x + 6.
- `cancel-to-zero`: (x − 2)/(x − 2) gives 0.
- `excluded-dropped`: simplified result stated with no excluded values, or only those visible in the final form.
- `opposite-not-seen`: (2 − x)/(x − 2) left unsimplified, or given as 1.
- `add-across`: 1/x + 1/y = 2/(x + y).
- `subtract-sign`: (3x)/(x + 1) − (x − 2)/(x + 1) = (2x − 2)/(x + 1).
- `divide-no-reciprocal`: multiplies by the divisor, or inverts the first fraction.
- `lcd-product-only`: not wrong, but flagged as "inefficient" when the denominators share a factor.

**4. Practice sequence**
1. Excluded values (factor the denominator first).
2. Factor-or-term? Classify parts of an expression (quick-fire, with number checks).
3. Simplify by factoring (monomial factors, then binomials, then opposites).
4. Multiply rational expressions.
5. Divide rational expressions (including new excluded values).
6. Add and subtract with the same denominator (sign of the second numerator).
7. Find the LCD from factored denominators.
8. Add and subtract with unlike denominators.
9. Simplify a complex fraction (brief).
10. Rewrite a(x)/b(x) as q(x) + r(x)/b(x), and find the error in a simplification (mixed).

Levels: L1 numeric twin and tiles shown; L2 factored strip only; L3 symbols; L4 opposites, trinomials, three-term LCDs; L5 interleaved with factoring review and Module A.

**5. Whiteboard guidance**
Booth et al. (2013) and the IES guide favour pairing correct and incorrect examples. Each worked example: (i) factor numerator and denominator in colour; (ii) write the excluded values in a box at the top that stays on screen to the end; (iii) cancel factor pairs with matching colours; (iv) multiply out; (v) check one x-value in both forms. Incorrect examples: `cancel-terms` with a number check that exposes it; `subtract-sign` with the missing brackets highlighted; `add-across` beside 1/2 + 1/3 ≠ 2/5. Compare two correct methods for addition (product of denominators vs LCD) and ask which is more efficient and why (IES Rec. 3).

### Module C: Solving rational equations

**1. Key ideas**
- Multiplying both sides by the LCD clears the denominators, but it is only valid for x not equal to the excluded values. The new polynomial equation may have solutions the original does not (A-REI.2: "give examples showing how extraneous solutions may arise"). Excluded values are found *first* and every candidate is checked against them.
- Extraneous solutions are not "mistakes". They come from a step that is not reversible for every x (multiplying by an expression that can be zero).
- Proportions a/b = c/d are a special case (cross-multiplying is multiplying by bd).
- Work/rate: rates add, times do not. If A takes 3 h and B takes 6 h, then 1/3 + 1/6 = 1/t.
- Graphically, the solutions of f(x) = g(x) are the x-coordinates of intersections (A-REI.11). An extraneous "solution" shows up as an intersection *at a hole* or no intersection at all.

**2. Representations and order**
1. **Guess-and-check table:** evaluate both sides for several x, look for where they match. This builds the meaning of "solution" before the algorithm.
2. **Graph intersection view:** y = left side and y = right side are plotted together, with the intersections highlighted and linked to the algebraic candidates. Candidates at excluded values are shown sitting on a hole or an asymptote, labelled "not a solution".
3. **LCD multiplier tool:** the student chooses the LCD (the factored denominators from B), and the VM distributes it over every term and cancels visibly. An excluded-values banner stays pinned above the work.
4. **Rate-bar model** for work problems: each worker's bar fills at 1/t per hour; the combined bar shows rates adding.
5. **Symbols** with the check step required (the VM does not accept a final answer until each candidate is tested against the banner).

**Avoid:** teaching "cross-multiply" as a general method (it is used on equations with more than one term per side, where it is invalid); hiding the check step; graphs that do not show holes (most graphing tools draw straight through them, so the VM should mark them).

**3. Misconception tags**
- `extraneous-kept`: x/(x − 3) = 3/(x − 3) + 2 gives x = 3, accepted (x = 3 is excluded, so there is no solution). (An earlier draft used x/(x − 2) = 2/(x − 2) + 1, which is true for every allowed x, so it was not an example.)
- `valid-rejected`: rejects a valid negative solution, thinking negatives are extraneous.
- `lcd-partial`: multiplies only the fractional terms by the LCD (the "+ 1" stays 1).
- `cross-multiply-misuse`: cross-multiplies in a/x + 1 = b/(x + 1).
- `work-times-add`: 3 h and 6 h gives 9 h (or the average, 4.5 h).
- `expression-vs-equation`: "multiplies through by the LCD" while simplifying an *expression* in Module B and loses the denominator.
- `intersection-y`: reports the y-coordinate of the intersection as the solution.

**4. Practice sequence**
1. Is x = ... a solution? Substitute (including excluded values).
2. Excluded values of an equation (both sides).
3. Solve proportions (cross-multiplying justified as multiplying by bd).
4. Solve by multiplying by the LCD (linear result).
5. Solve with a quadratic result; check both candidates.
6. Identify and explain an extraneous solution (with the graph).
7. Solve graphically / with a table and interpret intersections (A-REI.11).
8. Work/rate and shared-cost problems (A-CED.1).
9. Distance-speed-time with rational models (e.g. upstream/downstream).
10. Mixed: expression or equation? Simplify or solve; find the error.

Levels: L1 graph view and excluded-values banner shown; L2 banner only; L3 symbols, check required; L4 contexts and quadratic results; L5 interleaved with Module B (the `expression-vs-equation` contrast) and with linear and quadratic equations.

**5. Whiteboard guidance**
Order every example as: excluded values in a box; LCD found from the factored denominators; multiply *every* term (draw an arrow to each term); solve; check each candidate against the box; state the solution set; optionally confirm on the intersection graph. Incorrect examples: `extraneous-kept` (the student's answer x = 2, shown beside the graph with a hole at x = 2: "Why does the graph disagree?"); `lcd-partial`; and `work-times-add` with a reasonableness prompt (together they should be faster than the faster worker). A useful comparison pair (IES Rec. 3): solve 3/x = 6/(x + 2) by cross-multiplying and by the LCD, then a three-term equation where only the LCD method works.

### Citations for this section
- Common Core Standards Writing Team. *Progressions for the Common Core State Standards: High School Algebra* and *High School Functions*. https://archive.math.arizona.edu/ime/progressions/
- IES/WWC (2015). *Teaching Strategies for Improving Algebra Knowledge in Middle and High School Students* (Rec. 1 solved problems, Rec. 2 structure, Rec. 3 compare strategies). https://ies.ed.gov/ncee/wwc/PracticeGuide/20
- Kirshner, D. & Awtry, T. (2004). Visual salience of algebraic transformations. *Journal for Research in Mathematics Education*, 35(4), 224-257. https://doi.org/10.2307/30034809
- Booth, J. L., Barbieri, C., Eyer, F. & Paré-Blagoev, E. J. (2014). Persistent and pernicious errors in algebraic problem solving. *Journal of Problem Solving*, 7(1). https://docs.lib.purdue.edu/jps/vol7/iss1/3 (and Booth et al., 2013, cited under Grade 9).
- Čižmešija, A., Katalenić, A. & Milin Šipuš, Ž. (2020). Asymptotes and asymptotic behaviour in graphing functions and curves: an analysis of the Croatian upper secondary education within the Anthropological Theory of the Didactic. *International Journal of Science and Mathematics Education*, 18, 1185-1205. Record: https://www.bib.irb.hr/1042501
- Kaput, J. (1989). Linking representations in the symbol systems of algebra. In Wagner & Kieran (Eds.), *Research Issues in the Learning and Teaching of Algebra*. NCTM.

**Confirmation notes.** The Kirshner & Awtry, Booth et al. (2014) and Čižmešija et al. (2020) records were confirmed by web search, but the full texts could not be opened from this environment, so their summaries above rest on abstracts and repository records. Kaput (1989) and Heid's computer-as-tool work (e.g. Heid, 1988, *JRME* 19(1)) are cited from general knowledge and were not checked online. No peer-reviewed study measuring the "never touches the asymptote" belief or extraneous-solution reasoning at Grade 10 was found. The relevant tags and guidance are based on documented curriculum warnings (e.g. Ohio State Ximera calculus materials on crossing horizontal asymptotes; Illustrative Mathematics Algebra 2, Unit 2, on non-equivalent steps) and on the general error research, not on direct experimental evidence.

---

## Cross-cutting references

- Moyer-Packenham & Westenskow (2013). Effects of virtual manipulatives on student achievement and mathematics learning. *IJVPLE*, 4(3). https://blogs.sd38.bc.ca/sd38mathandscience/wp-content/uploads/sites/14/2020/06/VMMetaAnalysisPaper.MoyerPackenhamWestenskow.pdf
- Moyer-Packenham et al. (2016). Revisiting the effects and affordances of virtual manipulatives for mathematics learning. https://digitalcommons.usu.edu/teal_facpub/2399
- Fyfe, McNeil, Son & Goldstone (2014). Concreteness fading in mathematics and science instruction: a systematic review. *Educational Psychology Review*, 26, 9-25. https://doi.org/10.1007/s10648-014-9249-3
- Agrawal & Morin (2016). Evidence-based practices: applications of concrete representational abstract framework across math concepts for students with mathematics disabilities. *Learning Disabilities Research & Practice*, 31(1).
- Atkinson, Derry, Renkl & Wortham (2000). Learning from examples: instructional principles from the worked examples research. *Review of Educational Research*, 70(2). https://doi.org/10.3102/00346543070002181
- Renkl & Atkinson (2003). Structuring the transition from example study to problem solving in cognitive skill acquisition. *Educational Psychologist*, 38(1).
- Kalyuga, Ayres, Chandler & Sweller (2003). The expertise reversal effect. *Educational Psychologist*, 38(1).
- IES/WWC (2021). *Assisting Students Struggling with Mathematics: Intervention in the Elementary Grades*. https://ies.ed.gov/ncee/wwc/PracticeGuide/26
- NCTM (2014). *Principles to Actions: Ensuring Mathematical Success for All*. https://www.nctm.org/PtA/
