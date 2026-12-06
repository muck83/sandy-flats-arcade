# Grade 2–3 mathematics continuum: proposed curriculum map

_Step 1 of the development process. Generated from `curriculum-map.json` by `build_map.py`; edit the data, not this file._

43 modules across 7 strands, one connected continuum from the start of Grade 2 to the end of Grade 3. A module groups every practice skill that shares one idea: number size, question format and difficulty are levels inside a module, not separate modules.

**Coverage reference:** all 354 Grade 2 and 414 Grade 3 skills in the IXL catalogs map to exactly one module (checked by `build_map.py`; the mapping is in `ixl_sections.py`). IXL is a coverage reference, not a template: codes like `G3 OO.6` (Grade 3, section OO, skill 6) are listed so coverage can be checked, and no IXL wording, problems or images are used. Where the IXL Grade 3 catalog goes beyond Grade 3 standards (four- and five-digit numbers, facts to 12, two-digit by one-digit multiplication, lines and angles, lowest terms), the content sits in a module as an extension level or in a clearly marked extension module.

**Context:** every module is written for AISR students; see `CONTEXT-AISR.md` for how local contexts, language support and the US-curriculum decisions (money, units, calendar) are handled. Each module below has an AISR context line.

## Summary

| Strand | Modules | Grade 2 | Grade 3 | Both | Minutes |
|---|---|---|---|---|---|
| Place value and number sense | 7 | 6 | 0 | 1 | 150 |
| Addition and subtraction | 7 | 5 | 1 | 1 | 190 |
| Multiplication and division | 10 | 0 | 9 | 1 | 245 |
| Fractions | 5 | 0 | 4 | 1 | 125 |
| Measurement, time and money | 7 | 2 | 2 | 3 | 175 |
| Data | 2 | 0 | 0 | 2 | 55 |
| Geometry, area and perimeter | 5 | 0 | 3 | 2 | 130 |
| **Total** | **43** | 13 | 19 | 11 | **1070** (about 18 hours) |

Minutes are the estimated time for one pass through all seven parts of a module at the student's level. Revisits and review add to this.

## A suggested teaching order

Any order that respects the prerequisites works. This one does the Grade 2 modules first (including those that continue into Grade 3), then Grade 3, and never puts a module before its prerequisites:

**Grade 2:** `pv-bundle` → `pv-forms` → `pv-skip` → `pv-compare` → `pv-plus10` → `pv-round` → `as-facts20` → `pv-odd-even` → `as-within100` → `as-many` → `as-models1000` → `as-stories` → `as-equal` → `md-groups` → `fr-shares` → `me-length` → `me-length-stories` → `me-time` → `me-money` → `da-graphs` → `da-lineplots` → `ge-shapes` → `ge-area-tiles` → `me-financial`

**Grade 3:** `as-algorithm` → `md-share` → `md-related` → `md-properties` → `md-facts` → `md-tens` → `md-stories` → `md-twostep` → `md-patterns` → `md-area-model` → `fr-unit` → `fr-line` → `fr-equiv` → `fr-compare` → `me-elapsed` → `me-mass-volume` → `ge-area-multiply` → `ge-perimeter` → `ge-lines-angles`

## Place value and number sense

### Bundles of ten, bundles of a hundred

| | |
|---|---|
| **ID** | `pv-bundle` |
| **Grade** | 2 |
| **Standards** | 2.NBT.1 |
| **Objective** | Understand that the digits of a three-digit number count hundreds, tens and ones, and that 10 ones make a ten and 10 tens make a hundred. |
| **Prerequisites** | Grade 1 number sense (counting, tens and ones, facts within 10) |
| **Leads to** | `pv-forms`, `pv-skip`, `as-within100`, `md-tens` |
| **Common misconceptions** | • Reads 305 as "thirty-five" because the zero "is nothing".<br>• Thinks the digit 4 in 247 is worth 4, whatever its place.<br>• Believes 10 tens is a bigger amount than 1 hundred. |
| **Manipulatives** | base-ten, place-chart |
| **Must cover** | place value models; value of a digit; regrouping tens and hundreds; zero as a placeholder |
| **AISR context** | Packing dates on a farm near Riyadh: boxes of 10, crates of 100; transfer to ma'amoul in bags and boxes. Show Eastern Arabic digits as the same place-value system. |
| **Reference skills** | 15 IXL skills: G2 L.1–7, G2 L.9–10, G2 L.12–13, G2 L.16, G3 A.1–2, G3 A.6 |
| **Estimated time** | 25 min |

### One number, many names

| | |
|---|---|
| **ID** | `pv-forms` |
| **Grade** | 2 |
| **Standards** | 2.NBT.3 |
| **Objective** | Read and write numbers to 1000 in numerals, words and expanded form, and move between them. |
| **Prerequisites** | `pv-bundle` |
| **Leads to** | `pv-compare`, `as-models1000` |
| **Common misconceptions** | • Writes three hundred six as 3006.<br>• Writes 400 + 7 as 47.<br>• Thinks expanded form must list every place, including "+ 0". |
| **Manipulatives** | place-chart, base-ten, number-cards |
| **Must cover** | standard, word and expanded form; numbers to 1000 from models, extending to ten thousands; unusual expansions (e.g. 23 tens 4 ones); place value word problems; Roman numerals I, V, X (optional) |
| **AISR context** | Reading numbers on Riyadh street and building signs, and in Arabic and English side by side. |
| **Reference skills** | 15 IXL skills: G2 D.1–7, G2 L.8, G2 L.11, G2 L.14–15, G3 A.3–5, G3 A.7 |
| **Estimated time** | 25 min |

### Counting in jumps

| | |
|---|---|
| **ID** | `pv-skip` |
| **Grade** | 2 |
| **Standards** | 2.NBT.2 |
| **Objective** | Count within 1000 and skip-count by 5s, 10s and 100s from any starting number, seeing the pattern in the digits. |
| **Prerequisites** | `pv-bundle` |
| **Leads to** | `pv-plus10`, `pv-round`, `md-groups`, `me-time`, `me-money` |
| **Common misconceptions** | • Loses the hundreds when crossing a hundred (…, 380, 390, 300).<br>• Thinks skip-counting by 10 only works from multiples of 10. |
| **Manipulatives** | number-line, hundred-chart |
| **Must cover** | counting forward and back; skip-counting by 2, 5, 10, 100; missing numbers in sequences; crossing hundreds; numbers on number lines to 1000 |
| **AISR context** | Counting palm trees in rows of 5 and 10; Riyadh Metro carriages. |
| **Reference skills** | 22 IXL skills: G2 A.1–5, G2 C.1–14, G3 M.1–3 |
| **Estimated time** | 20 min |

### Which is greater?

| | |
|---|---|
| **ID** | `pv-compare` |
| **Grade** | 2 |
| **Standards** | 2.NBT.4 |
| **Objective** | Compare three-digit numbers by comparing hundreds, then tens, then ones, and record with >, = and <. |
| **Prerequisites** | `pv-forms` |
| **Leads to** | `pv-round` |
| **Common misconceptions** | • Compares the first digits only, even when numbers have different lengths.<br>• Thinks the number with the biggest digit anywhere is bigger (199 > 201).<br>• Reverses the inequality symbol. |
| **Manipulatives** | base-ten, number-line, place-chart |
| **Must cover** | compare with models; compare with symbols; order three or more numbers; greatest and least numbers from digits |
| **AISR context** | Visitors to two Riyadh museums on one day; library books in two classes. |
| **Reference skills** | 16 IXL skills: G2 B.1–8, G2 L.17, G3 A.9, G3 B.1–6 |
| **Estimated time** | 20 min |

### Ten more, a hundred less

| | |
|---|---|
| **ID** | `pv-plus10` |
| **Grade** | 2 |
| **Standards** | 2.NBT.8 |
| **Objective** | Mentally add or subtract 10 or 100 to a number from 100 to 900 by changing one digit, and explain why only that digit changes. |
| **Prerequisites** | `pv-skip` |
| **Leads to** | (end of continuum) |
| **Common misconceptions** | • Changes the ones digit when adding 10.<br>• Gets stuck when the tens digit is 9 (395 + 10). |
| **Manipulatives** | base-ten, hundred-chart |
| **Must cover** | 10 or 100 more or less; input-output tables with +10 and +100; regrouping across a place |
| **AISR context** | A water-bottle shop: 10 more in each pack, 100 more on each pallet. |
| **Reference skills** | 6 IXL skills: G2 T.1–3, G2 V.1–3 |
| **Estimated time** | 15 min |

### Partners and leftovers: odd and even

| | |
|---|---|
| **ID** | `pv-odd-even` |
| **Grade** | 2 |
| **Standards** | 2.OA.3 |
| **Objective** | Decide whether a group of up to 20 objects is odd or even by pairing, and write an even number as a sum of two equal addends. |
| **Prerequisites** | `as-facts20` |
| **Leads to** | (end of continuum) |
| **Common misconceptions** | • Thinks a number is even if it is "big" or "round".<br>• Judges a two-digit number by its tens digit. |
| **Manipulatives** | counters, ten-frame |
| **Must cover** | odd or even from pictures; pairs and doubles; even numbers as doubles; odd and even patterns |
| **AISR context** | Pairing up for a class trip; shoes at the classroom door. |
| **Reference skills** | 9 IXL skills: G2 E.1–8, G3 A.8 |
| **Estimated time** | 20 min |

### Nearest ten, nearest hundred

| | |
|---|---|
| **ID** | `pv-round` |
| **Grade** | 2–3 |
| **Standards** | 3.NBT.1 |
| **Objective** | Round whole numbers to the nearest 10 or 100 by finding the two benchmarks a number lies between on a number line, and use rounding or compatible numbers to estimate sums and differences. |
| **Prerequisites** | `pv-compare`, `pv-skip` |
| **Leads to** | `as-algorithm`, Grade 4: place value to 1,000,000 and rounding any place |
| **Common misconceptions** | • Rounds 347 to the nearest hundred as 350.<br>• Always rounds down because the number "goes back".<br>• Is unsure what happens at the halfway number. |
| **Manipulatives** | number-line, base-ten |
| **Must cover** | round to the nearest 10; round to the nearest 100; numbers that round to a given number; estimate sums and differences by rounding; estimate with compatible numbers; estimate to compare |
| **AISR context** | About how many people at a school sports day; Riyadh temperatures to the nearest ten. |
| **Reference skills** | 19 IXL skills: G2 Z.1–5, G3 C.1–4, G3 D.1–3, G3 E.1–3, G3 F.1–4 |
| **Estimated time** | 25 min |


## Addition and subtraction

### Make ten, doubles and fact partners

| | |
|---|---|
| **ID** | `as-facts20` |
| **Grade** | 2 |
| **Standards** | 2.OA.2 |
| **Objective** | Add and subtract within 20 fluently using strategies (make ten, doubles, near doubles, think-addition) and know how addition and subtraction facts are related. |
| **Prerequisites** | Grade 1 number sense (counting, tens and ones, facts within 10) |
| **Leads to** | `pv-odd-even`, `as-within100`, `as-stories`, `as-equal`, `md-groups`, `me-length` |
| **Common misconceptions** | • Counts on one at a time for every fact.<br>• Thinks 8 − 5 and 5 − 8 are the same.<br>• Does not see that 7 + 6 and 13 − 6 are the same fact. |
| **Manipulatives** | ten-frame, counters, number-line |
| **Must cover** | addition facts within 20; subtraction facts within 20; make ten; doubles and near doubles; fact families; missing addends; adding three or more one-digit numbers; addition and subtraction rules in tables |
| **AISR context** | Dates on two plates; children on the school bus at two stops. |
| **Reference skills** | 34 IXL skills: G2 F.1–8, G2 G.1–3, G2 G.6, G2 G.9, G2 G.11, G2 H.1–7, G2 I.1–2, G2 I.5, G2 J.1–3, G2 J.6, G2 Y.1–5, G3 K.1 |
| **Estimated time** | 30 min |

### Add and subtract within 100

| | |
|---|---|
| **ID** | `as-within100` |
| **Grade** | 2 |
| **Standards** | 2.NBT.5, 2.NBT.9 |
| **Objective** | Add and subtract two-digit numbers using place value, open number lines and properties, and explain why the strategy works. |
| **Prerequisites** | `as-facts20`, `pv-bundle` |
| **Leads to** | `as-many`, `as-models1000`, `me-length-stories`, `me-elapsed`, `me-money`, `ge-perimeter` |
| **Common misconceptions** | • Adds the tens and the ones but forgets to regroup 10 ones.<br>• Subtracts the smaller digit from the larger in each place (52 − 27 = 35).<br>• Writes the jumps on a number line but loses track of the total. |
| **Manipulatives** | base-ten, number-line, place-chart |
| **Must cover** | add two-digit numbers with and without regrouping; subtract two-digit numbers with and without regrouping; strategies: jumps, compensation, split tens and ones; missing numbers; explain a strategy |
| **AISR context** | Points scored by two school teams; stamps collected for a class reward. |
| **Reference skills** | 52 IXL skills: G2 M.1–11, G2 N.1–7, G2 N.9–11, G2 N.13–14, G2 O.1–12, G2 P.1–9, G2 P.11–12, G2 Q.1–2, G2 Q.4–6, G2 Q.9 |
| **Estimated time** | 30 min |

### Adding a list of numbers

| | |
|---|---|
| **ID** | `as-many` |
| **Grade** | 2 |
| **Standards** | 2.NBT.6 |
| **Objective** | Add up to four two-digit numbers, choosing an order that makes friendly tens. |
| **Prerequisites** | `as-within100` |
| **Leads to** | (end of continuum) |
| **Common misconceptions** | • Thinks numbers must be added in the order given.<br>• Loses a regrouped ten when adding several columns. |
| **Manipulatives** | base-ten, number-cards |
| **Must cover** | add three or four two-digit numbers; grouping to make tens; commutative and associative properties |
| **AISR context** | Books read by four classes in a reading week. |
| **Reference skills** | 9 IXL skills: G2 N.15–19, G3 G.11, G3 L.1–3 |
| **Estimated time** | 15 min |

### Regrouping within 1000 with models

| | |
|---|---|
| **ID** | `as-models1000` |
| **Grade** | 2 |
| **Standards** | 2.NBT.7, 2.NBT.9 |
| **Objective** | Add and subtract within 1000 using base-ten models and drawings, composing or decomposing tens and hundreds when needed. |
| **Prerequisites** | `as-within100`, `pv-forms` |
| **Leads to** | `as-algorithm` |
| **Common misconceptions** | • Regroups in the wrong place (moves a ten to the hundreds).<br>• Cannot subtract across zeros (400 − 162).<br>• Adds hundreds to tens. |
| **Manipulatives** | base-ten, place-chart, number-line |
| **Must cover** | add three-digit numbers with models; subtract three-digit numbers with models; regrouping hundreds and tens; subtracting across zeros; explain regrouping |
| **AISR context** | Visitors to the Boulevard over two evenings; bottles collected for recycling. |
| **Reference skills** | 42 IXL skills: G2 S.1–8, G2 T.4–7, G2 T.9–11, G2 U.1–8, G2 V.4–8, G2 V.10–11, G2 W.1–4, G3 G.1–3, G3 H.1–3, G3 K.2–3 |
| **Estimated time** | 30 min |

### Fast and accurate: the column method

| | |
|---|---|
| **ID** | `as-algorithm` |
| **Grade** | 3 |
| **Standards** | 3.NBT.2, 3.OA.8 |
| **Objective** | Add and subtract within 1000 fluently with written methods connected to the models, and check answers by estimating. |
| **Prerequisites** | `as-models1000`, `pv-round` |
| **Leads to** | `md-twostep`, Grade 4: add and subtract multi-digit numbers |
| **Common misconceptions** | • Writes the regrouped 1 but never adds it.<br>• Lines up digits from the left.<br>• Accepts an answer far from the estimate. |
| **Manipulatives** | place-chart, base-ten |
| **Must cover** | add within 1000 with the column method; subtract within 1000 with the column method; estimate to check; find the error in a worked solution; missing digits; extension: four- and five-digit numbers |
| **AISR context** | Riyadh Metro passengers at two stations; distances on a family road trip in kilometres. |
| **Reference skills** | 21 IXL skills: G3 G.4–6, G3 G.8, G3 G.10, G3 H.4–7, G3 H.9, G3 H.11, G3 I.1–2, G3 I.4–6, G3 I.8, G3 J.1–2, G3 J.4, G3 K.4 |
| **Estimated time** | 30 min |

### Story problems with bar models

| | |
|---|---|
| **ID** | `as-stories` |
| **Grade** | 2 |
| **Standards** | 2.OA.1 |
| **Objective** | Solve one- and two-step addition and subtraction problems within 100 (join, separate, part-part-whole and compare, with the unknown in any position) using bar models and equations. |
| **Prerequisites** | `as-facts20` |
| **Leads to** | `da-graphs` |
| **Common misconceptions** | • Picks the operation from key words ("more" means add).<br>• Always puts the unknown at the end.<br>• Treats a compare problem as part-part-whole. |
| **Manipulatives** | bar-model, number-line, counters |
| **Must cover** | add-to and take-from problems; put-together and take-apart problems; compare problems; unknowns in every position; two-step problems; write an equation for a story |
| **AISR context** | A souq stall selling and restocking; children joining and leaving a club. |
| **Reference skills** | 29 IXL skills: G2 G.4–5, G2 G.10, G2 G.12, G2 I.3–4, G2 K.1–7, G2 N.8, G2 P.10, G2 R.1–4, G2 T.8, G2 V.9, G2 W.5, G3 G.7, G3 G.12, G3 H.8, G3 I.3, G3 I.7, G3 J.3, G3 K.7 |
| **Estimated time** | 30 min |

### The equal sign means balance

| | |
|---|---|
| **ID** | `as-equal` |
| **Grade** | 2–3 |
| **Standards** | 2.OA.1, 1.OA.7, 3.OA.4 |
| **Objective** | Understand = as "the same amount as", decide whether equations are true, balance equations with expressions on both sides, and find the unknown number anywhere in an equation. |
| **Prerequisites** | `as-facts20` |
| **Leads to** | (end of continuum) |
| **Common misconceptions** | • Reads = as "the answer comes next" (8 + 4 = __ + 5 answered as 12).<br>• Thinks 7 = 3 + 4 is written backwards.<br>• Chooses + or − from habit instead of checking both sides. |
| **Manipulatives** | balance, number-cards |
| **Must cover** | true or false equations; balance equations; complete the number sentence; which sign makes it true?; inequalities with sums and differences; unknowns in any position |
| **AISR context** | A market balance scale weighing dates on both sides. |
| **Reference skills** | 22 IXL skills: G2 G.7–8, G2 I.6–7, G2 J.4–5, G2 N.12, G2 P.13, G2 Q.3, G2 Q.7–8, G2 Q.10, G2 T.12, G2 V.12, G2 W.6, G3 G.9, G3 H.10, G3 K.5, G3 CC.2, G3 EE.1–2, G3 EE.4 |
| **Estimated time** | 25 min |


## Multiplication and division

### Equal groups and arrays

| | |
|---|---|
| **ID** | `md-groups` |
| **Grade** | 2–3 |
| **Standards** | 2.OA.4, 2.G.2, 3.OA.1 |
| **Objective** | Describe a total as a number of equal groups or rows, build arrays, and write it as repeated addition and then as a multiplication (5 × 3 means 5 groups of 3). |
| **Prerequisites** | `as-facts20`, `pv-skip` |
| **Leads to** | `md-share`, `md-properties`, `fr-shares`, `da-graphs`, `ge-area-tiles` |
| **Common misconceptions** | • Counts every object instead of using the groups.<br>• Thinks groups need not be equal.<br>• Reads 5 × 3 as "5 plus 3". |
| **Manipulatives** | array, counters, number-line |
| **Must cover** | equal groups; arrays with rows and columns; repeated addition; write a multiplication sentence; partition a rectangle into rows and columns |
| **AISR context** | Rows of palm trees; egg trays; courtyard floor tiles. |
| **Reference skills** | 19 IXL skills: G2 X.1–7, G3 N.1–6, G3 N.8–13 |
| **Estimated time** | 25 min |

### Sharing and grouping: what division means

| | |
|---|---|
| **ID** | `md-share` |
| **Grade** | 3 |
| **Standards** | 3.OA.2 |
| **Objective** | Interpret division as sharing equally (how many in each group?) or grouping (how many groups?), and model both. |
| **Prerequisites** | `md-groups` |
| **Leads to** | `md-related` |
| **Common misconceptions** | • Thinks division always means sharing.<br>• Shares unequally and does not notice.<br>• Thinks 12 ÷ 3 and 3 ÷ 12 are the same. |
| **Manipulatives** | counters, array, number-line |
| **Must cover** | divide by sharing; divide by grouping; division with arrays; write a division sentence |
| **AISR context** | Sharing ma'amoul equally among guests; teams for a sports day. |
| **Reference skills** | 6 IXL skills: G3 V.1–3, G3 V.5–6, G3 V.9 |
| **Estimated time** | 25 min |

### Multiplication and division are partners

| | |
|---|---|
| **ID** | `md-related` |
| **Grade** | 3 |
| **Standards** | 3.OA.6, 3.OA.4 |
| **Objective** | Understand division as an unknown-factor problem and find the unknown in any position of a multiplication or division equation. |
| **Prerequisites** | `md-share` |
| **Leads to** | `md-facts`, `md-stories` |
| **Common misconceptions** | • Cannot find the unknown when it is not the answer (4 × ? = 28).<br>• Thinks fact families only go one way. |
| **Manipulatives** | array, fact-triangle |
| **Must cover** | fact families; missing factors; unknowns in any position; division as an unknown factor |
| **AISR context** | Seating guests in a majlis: rows and cushions. |
| **Reference skills** | 24 IXL skills: G3 P.4, G3 P.8, G3 P.12–13, G3 R.3–4, G3 V.4, G3 V.7–8, G3 X.10–11, G3 Z.3–4, G3 BB.1–9, G3 CC.1, G3 EE.3 |
| **Estimated time** | 20 min |

### Shortcuts that always work

| | |
|---|---|
| **ID** | `md-properties` |
| **Grade** | 3 |
| **Standards** | 3.OA.5 |
| **Objective** | Use the commutative, associative and distributive properties to multiply, for example 7 × 8 as 7 × 5 + 7 × 3, and multiplying by 1 and 0. |
| **Prerequisites** | `md-groups` |
| **Leads to** | `md-facts`, `md-area-model`, `ge-area-multiply` |
| **Common misconceptions** | • Thinks 3 × 0 = 3.<br>• Splits both factors when using the distributive property.<br>• Does not believe 4 × 6 and 6 × 4 are equal until both are counted. |
| **Manipulatives** | array, area-grid |
| **Must cover** | commutative property; associative property; distributive property with arrays; multiply by 0 and 1 |
| **AISR context** | Tiles in a courtyard split into two easy rectangles. |
| **Reference skills** | 9 IXL skills: G3 N.7, G3 S.1–8 |
| **Estimated time** | 25 min |

### Times tables through strategies

| | |
|---|---|
| **ID** | `md-facts` |
| **Grade** | 3 |
| **Standards** | 3.OA.7 |
| **Objective** | Multiply and divide within 100 fluently, using known facts and properties (doubling, adding a group, using fives and tens) until the products are known. |
| **Prerequisites** | `md-properties`, `md-related` |
| **Leads to** | `md-tens`, `md-patterns`, Grade 4: factors, multiples and multi-digit multiplication |
| **Common misconceptions** | • Memorises without strategies and has no way to recover a forgotten fact.<br>• Confuses 6 × 8 and 6 + 8. |
| **Manipulatives** | array, times-table, number-line |
| **Must cover** | multiplication facts to 10 × 10, extending to 12 × 12; division facts to 10, extending to 12; strategies from known facts; patterns in the times table |
| **AISR context** | Packs of juice and water at a class party; wheels on desert buggies. |
| **Reference skills** | 71 IXL skills: G3 O.1–11, G3 P.1–3, G3 P.5–7, G3 P.9–11, G3 P.14, G3 Q.1–12, G3 R.1–2, G3 R.5, G3 W.1–10, G3 X.1–9, G3 X.12, G3 Y.1–12, G3 Z.1–2, G3 Z.5 |
| **Estimated time** | 35 min |

### Multiplying by tens

| | |
|---|---|
| **ID** | `md-tens` |
| **Grade** | 3 |
| **Standards** | 3.NBT.3 |
| **Objective** | Multiply one-digit numbers by multiples of 10 (such as 4 × 60) using place value and properties. |
| **Prerequisites** | `md-facts`, `pv-bundle` |
| **Leads to** | `md-area-model`, Grade 4: multi-digit multiplication |
| **Common misconceptions** | • Thinks you "just add a zero" without knowing why, and so fails on 5 × 60.<br>• Writes 4 × 60 = 24. |
| **Manipulatives** | base-ten, array |
| **Must cover** | multiply by multiples of 10; explain with tens; missing factor with multiples of 10 |
| **AISR context** | Boxes of 10 dates bought by 6 families. |
| **Reference skills** | 2 IXL skills: G3 U.1–2 |
| **Estimated time** | 15 min |

### Multiplication and division stories

| | |
|---|---|
| **ID** | `md-stories` |
| **Grade** | 3 |
| **Standards** | 3.OA.3, 3.OA.4 |
| **Objective** | Solve multiplication and division word problems within 100 (equal groups, arrays, measurement) with drawings and equations that use a symbol for the unknown. |
| **Prerequisites** | `md-related` |
| **Leads to** | `md-twostep`, `me-mass-volume` |
| **Common misconceptions** | • Chooses the operation from key words.<br>• Divides the larger number by the smaller whatever the story says. |
| **Manipulatives** | bar-model, array, counters |
| **Must cover** | equal-group problems; array problems; division word problems; strip models; write an equation with an unknown; extension: times as many |
| **AISR context** | Buying tickets for a family trip; packing camping (kashta) supplies. |
| **Reference skills** | 15 IXL skills: G3 N.14, G3 T.1–7, G3 AA.1–5, G3 BB.10, G3 EE.5 |
| **Estimated time** | 25 min |

### Two-step problems and is it reasonable?

| | |
|---|---|
| **ID** | `md-twostep` |
| **Grade** | 3 |
| **Standards** | 3.OA.8 |
| **Objective** | Solve two-step problems with all four operations, write equations with a letter for the unknown, and judge reasonableness with estimation. |
| **Prerequisites** | `md-stories`, `as-algorithm` |
| **Leads to** | Grade 4: multi-step problems with remainders |
| **Common misconceptions** | • Solves only the first step.<br>• Uses all the numbers in the story whether needed or not.<br>• Does not check against an estimate. |
| **Manipulatives** | bar-model, number-line |
| **Must cover** | two-step word problems; letter for the unknown; estimate to judge reasonableness; which question does this equation answer? |
| **AISR context** | Planning a class picnic: food and money in two steps. |
| **Reference skills** | 11 IXL skills: G3 K.8–9, G3 CC.3–5, G3 DD.1–5, G3 EE.6 |
| **Estimated time** | 30 min |

### Patterns in tables

| | |
|---|---|
| **ID** | `md-patterns` |
| **Grade** | 3 |
| **Standards** | 3.OA.9 |
| **Objective** | Find and explain arithmetic patterns in addition and multiplication tables and in sequences (for example, why 4 times a number is always even). |
| **Prerequisites** | `md-facts` |
| **Leads to** | Grade 4: generate and analyse patterns |
| **Common misconceptions** | • Describes a pattern without explaining why it happens.<br>• Assumes a pattern seen in three cases is always true. |
| **Manipulatives** | times-table, hundred-chart |
| **Must cover** | patterns in the addition table; patterns in the times table; odd and even patterns in sums and products; square numbers; input-output rules; explain a pattern using properties |
| **AISR context** | Patterns in tile designs and in the hundred chart. |
| **Reference skills** | 5 IXL skills: G3 L.4, G3 P.15, G3 S.9–10, G3 BB.11 |
| **Estimated time** | 20 min |

### Multiplying bigger numbers with area models

| | |
|---|---|
| **ID** | `md-area-model` |
| **Grade** | 3 |
| **Standards** | 3.NBT.3, 3.OA.5, 4.NBT.5 |
| **Objective** | Multiply a one-digit number by a two-digit number by splitting it into tens and ones in an area model, then record the partial products. |
| **Prerequisites** | `md-tens`, `md-properties` |
| **Leads to** | Grade 4: multi-digit multiplication |
| **Common misconceptions** | • Multiplies only the tens or only the ones.<br>• Writes 4 × 23 as 4 × 2 and 4 × 3 = 812.<br>• Forgets to add the partial products. |
| **Manipulatives** | area-grid, base-ten |
| **Must cover** | teen numbers with grids; area models; partial products; multiply three numbers; word problems |
| **AISR context** | Floor tiles for a classroom corner: 6 rows of 23. |
| **Reference skills** | 7 IXL skills: G3 U.3–9 |
| **Estimated time** | 25 min |


## Fractions

### Fair shares

| | |
|---|---|
| **ID** | `fr-shares` |
| **Grade** | 2–3 |
| **Standards** | 2.G.3, 3.G.2 |
| **Objective** | Partition circles and rectangles into equal shares (halves, thirds, fourths, sixths, eighths), describe each share, and see that equal shares of the same whole need not look alike. |
| **Prerequisites** | `md-groups` |
| **Leads to** | `fr-unit` |
| **Common misconceptions** | • Accepts unequal parts as halves.<br>• Thinks more pieces means bigger pieces.<br>• Thinks equal shares must be the same shape. |
| **Manipulatives** | fraction-model, shape-cutter |
| **Must cover** | equal and unequal parts; halves, thirds and fourths; name the share; same share, different shapes |
| **AISR context** | Sharing flatbread or a kabsa platter fairly. |
| **Reference skills** | 22 IXL skills: G2 LL.1–17, G3 FF.1–5 |
| **Estimated time** | 20 min |

### Unit fractions build fractions

| | |
|---|---|
| **ID** | `fr-unit` |
| **Grade** | 3 |
| **Standards** | 3.NF.1 |
| **Objective** | Understand 1/b as one part of a whole cut into b equal parts, and a/b as a parts of size 1/b. |
| **Prerequisites** | `fr-shares` |
| **Leads to** | `fr-line` |
| **Common misconceptions** | • Thinks 1/8 is bigger than 1/4 because 8 is bigger than 4.<br>• Counts parts without checking they are equal.<br>• Reads the fraction as two separate whole numbers. |
| **Manipulatives** | fraction-model, fraction-strips |
| **Must cover** | unit fractions; fractions from models; shade a fraction; fractions of a group; fractions greater than one and mixed-number models; decompose into unit fractions; fraction word problems |
| **AISR context** | A date cake cut into equal slices; part of a class that walks to school. |
| **Reference skills** | 18 IXL skills: G2 LL.18, G3 FF.6–17, G3 HH.1–5 |
| **Estimated time** | 30 min |

### Fractions live on the number line

| | |
|---|---|
| **ID** | `fr-line` |
| **Grade** | 3 |
| **Standards** | 3.NF.2 |
| **Objective** | Place fractions on a number line by cutting the interval from 0 to 1 into equal parts, and see a/b as a jumps of 1/b. |
| **Prerequisites** | `fr-unit` |
| **Leads to** | `fr-equiv` |
| **Common misconceptions** | • Counts tick marks instead of spaces.<br>• Labels the first tick after 0 as 0.<br>• Thinks fractions only go between 0 and 1. |
| **Manipulatives** | number-line, fraction-strips |
| **Must cover** | fractions on a number line; unit fraction jumps; fractions beyond 1; which point shows this fraction? |
| **AISR context** | How far along a walk to the Boulevard; a race track in the school field. |
| **Reference skills** | 8 IXL skills: G3 GG.1–8 |
| **Estimated time** | 25 min |

### Same amount, different names

| | |
|---|---|
| **ID** | `fr-equiv` |
| **Grade** | 3 |
| **Standards** | 3.NF.3a, 3.NF.3b, 3.NF.3c |
| **Objective** | Recognise and generate equivalent fractions with models and number lines, and write whole numbers as fractions (3 = 3/1, 1 = 4/4). |
| **Prerequisites** | `fr-line` |
| **Leads to** | `fr-compare`, Grade 4: equivalent fractions by multiplying |
| **Common misconceptions** | • Thinks 2/4 is more than 1/2 because the numbers are bigger.<br>• Adds the same number to the top and bottom to make an equivalent fraction.<br>• Thinks 4/4 is not equal to 1. |
| **Manipulatives** | fraction-strips, number-line, fraction-model |
| **Must cover** | equivalent fractions with models; equivalent fractions on a number line; whole numbers as fractions; find the missing numerator or denominator; extension: lowest terms |
| **AISR context** | Two families sharing the same-sized cakes cut differently. |
| **Reference skills** | 13 IXL skills: G3 II.1–9, G3 JJ.1–4 |
| **Estimated time** | 25 min |

### Comparing fractions

| | |
|---|---|
| **ID** | `fr-compare` |
| **Grade** | 3 |
| **Standards** | 3.NF.3d |
| **Objective** | Compare two fractions with the same numerator or the same denominator by reasoning about the size of the parts, only when they refer to the same whole. |
| **Prerequisites** | `fr-equiv` |
| **Leads to** | Grade 4: compare fractions with different numerators and denominators |
| **Common misconceptions** | • Compares denominators as whole numbers (1/6 > 1/3).<br>• Compares fractions of different-sized wholes.<br>• Forgets that more pieces of the same size means more. |
| **Manipulatives** | fraction-strips, number-line, fraction-model |
| **Must cover** | same denominator; same numerator; compare with benchmarks; order fractions; same-whole check; justify a comparison |
| **AISR context** | Who ate more: a third or a quarter of the same pizza? |
| **Reference skills** | 17 IXL skills: G3 GG.9, G3 KK.1–3, G3 LL.1–3, G3 MM.1–6, G3 NN.1–4 |
| **Estimated time** | 25 min |


## Measurement, time and money

### Measuring length

| | |
|---|---|
| **ID** | `me-length` |
| **Grade** | 2 |
| **Standards** | 2.MD.1, 2.MD.2, 2.MD.3, 2.MD.4 |
| **Objective** | Measure and estimate lengths in inches, feet, centimetres and metres with the right tool, explain why the number of units depends on the size of the unit, and find how much longer one object is. |
| **Prerequisites** | `as-facts20` |
| **Leads to** | `me-length-stories`, `da-lineplots` |
| **Common misconceptions** | • Starts measuring at 1 instead of 0.<br>• Thinks a bigger unit gives a bigger number.<br>• Leaves gaps or overlaps between units. |
| **Manipulatives** | ruler, unit-tiles |
| **Must cover** | measure with inches and centimetres; choose the unit and tool; estimate length in inches, feet, yards, centimetres and metres; compare lengths; measure with two units |
| **AISR context** | Measuring date palms' leaves, classroom objects; metre first, then inches and feet. |
| **Reference skills** | 21 IXL skills: G2 GG.1–10, G2 HH.1–7, G3 WW.3, G3 WW.8, G3 XX.4–5 |
| **Estimated time** | 25 min |

### Length on the number line

| | |
|---|---|
| **ID** | `me-length-stories` |
| **Grade** | 2 |
| **Standards** | 2.MD.5, 2.MD.6 |
| **Objective** | Solve addition and subtraction problems about lengths within 100 and show whole numbers and sums or differences on a number line. |
| **Prerequisites** | `me-length`, `as-within100` |
| **Leads to** | (end of continuum) |
| **Common misconceptions** | • Loses the unit in the answer.<br>• Places numbers on a number line with unequal spacing. |
| **Manipulatives** | number-line, ruler, bar-model |
| **Must cover** | length word problems; number line diagrams; sums and differences on a number line |
| **AISR context** | Ribbon for National Day decorations; a running track. |
| **Reference skills** | 2 IXL skills: G2 GG.11, G2 HH.8 |
| **Estimated time** | 20 min |

### Telling time

| | |
|---|---|
| **ID** | `me-time` |
| **Grade** | 2–3 |
| **Standards** | 2.MD.7, 3.MD.1 |
| **Objective** | Tell and write time from analogue and digital clocks to the nearest five minutes, then to the nearest minute, using a.m. and p.m. |
| **Prerequisites** | `pv-skip` |
| **Leads to** | `me-elapsed` |
| **Common misconceptions** | • Reads the hour hand as the minutes.<br>• Reads 2:45 as 3:45 because the hour hand is near 3.<br>• Thinks the minute numbers are 1 to 12. |
| **Manipulatives** | clock |
| **Must cover** | tell time to the hour and half hour; to five minutes; to the minute; a.m. and p.m.; match analogue and digital; relate time units; read a calendar |
| **AISR context** | The Sunday–Thursday school week; school bus times; Gregorian dates, with the Hijri calendar noted. |
| **Reference skills** | 17 IXL skills: G2 DD.1–8, G2 EE.1–4, G3 UU.1–5 |
| **Estimated time** | 30 min |

### How long did it take?

| | |
|---|---|
| **ID** | `me-elapsed` |
| **Grade** | 3 |
| **Standards** | 3.MD.1 |
| **Objective** | Solve problems about elapsed time in minutes, crossing the hour, using a number line or clock. |
| **Prerequisites** | `me-time`, `as-within100` |
| **Leads to** | Grade 4: converting measurements |
| **Common misconceptions** | • Subtracts times as if an hour had 100 minutes.<br>• Counts from the start minute and is off by one. |
| **Manipulatives** | clock, number-line |
| **Must cover** | elapsed time; start and end times; time intervals across the hour; schedules |
| **AISR context** | How long a school trip or a sports match lasts. |
| **Reference skills** | 7 IXL skills: G3 VV.1–7 |
| **Estimated time** | 25 min |

### Coins and bills

| | |
|---|---|
| **ID** | `me-money` |
| **Grade** | 2–3 |
| **Standards** | 2.MD.8 |
| **Objective** | Count collections of coins and bills, make change, and solve word problems with dollars and cents (¢ and $). |
| **Prerequisites** | `pv-skip`, `as-within100` |
| **Leads to** | `me-financial` |
| **Common misconceptions** | • Counts coins as one each regardless of value.<br>• Writes 45¢ as $45.<br>• Thinks a bigger coin is worth more. |
| **Manipulatives** | coins, number-line |
| **Must cover** | coin values; count money; make an amount two ways; least number of coins; enough money?; making change; price lists; money word problems; cents and dollars notation |
| **AISR context** | Riyals and halalas at a souq first, then US coins as the standards require. |
| **Reference skills** | 36 IXL skills: G2 AA.1–14, G2 BB.1–6, G2 CC.1–5, G3 ZZ.1–11 |
| **Estimated time** | 30 min |

### Weight, liquid volume and temperature

| | |
|---|---|
| **ID** | `me-mass-volume` |
| **Grade** | 3 |
| **Standards** | 3.MD.2 |
| **Objective** | Estimate and measure mass and weight, liquid volume and temperature in metric and customary units, read scales and thermometers, and solve one-step problems with these measures. |
| **Prerequisites** | `md-stories` |
| **Leads to** | Grade 4: converting measurements |
| **Common misconceptions** | • Thinks bigger objects are always heavier.<br>• Reads a scale by counting tick marks as ones. |
| **Manipulatives** | scale, measuring-jug |
| **Must cover** | choose a reasonable unit (metric and customary); read a scale; read a thermometer (°C and °F); measure liquid volume, including half and quarter cups; choose a measuring tool; one-step measurement problems |
| **AISR context** | A summer day in Riyadh near 45 °C (with °F); litres of water for a desert camp; dates weighed in kilograms. |
| **Reference skills** | 16 IXL skills: G3 WW.1, G3 WW.4–7, G3 WW.9–12, G3 XX.1–3, G3 XX.6–9 |
| **Estimated time** | 25 min |

### Earning, spending and saving

| | |
|---|---|
| **ID** | `me-financial` |
| **Grade** | 2–3 |
| **Standards** | (financial literacy, not Common Core) |
| **Objective** | Explain earning, spending, saving, borrowing and lending, tell planned spending from unplanned, and decide whether a savings plan reaches a goal. |
| **Prerequisites** | `me-money` |
| **Leads to** | (end of continuum) |
| **Common misconceptions** | • Thinks a bank keeps the exact coins you deposit.<br>• Thinks borrowed money does not need to be paid back.<br>• Confuses wants and needs. |
| **Manipulatives** | coins, bar-model |
| **Must cover** | spending and saving; deposits and withdrawals; borrowing and lending; producers and consumers; income and scarcity; savings plans |
| **AISR context** | Saving riyals in a savings jar towards a goal; spending at a school fair. |
| **Reference skills** | 11 IXL skills: G2 MM.1–5, G3 AAA.1–6 |
| **Estimated time** | 20 min |


## Data

### Picture and bar graphs

| | |
|---|---|
| **ID** | `da-graphs` |
| **Grade** | 2–3 |
| **Standards** | 2.MD.10, 3.MD.3 |
| **Objective** | Make and read picture graphs and bar graphs, including scaled graphs where one picture or one square stands for several, and answer "how many more?" questions. |
| **Prerequisites** | `as-stories`, `md-groups` |
| **Leads to** | Grade 4: interpret data |
| **Common misconceptions** | • Counts symbols, ignoring the key.<br>• Reads the top of a bar between grid lines incorrectly.<br>• Answers "how many more" with one of the totals. |
| **Manipulatives** | graph-builder |
| **Must cover** | tally charts and tables; read picture graphs; read bar graphs; make graphs from data; scaled graphs; how many more and fewer; circle graphs (optional) |
| **AISR context** | Class surveys: favourite fruit, how we travel to school, home languages. |
| **Reference skills** | 19 IXL skills: G2 FF.1–10, G3 K.6, G3 YY.1–7, G3 YY.12 |
| **Estimated time** | 30 min |

### Line plots from measuring

| | |
|---|---|
| **ID** | `da-lineplots` |
| **Grade** | 2–3 |
| **Standards** | 2.MD.9, 3.MD.4 |
| **Objective** | Measure lengths and show the data on a line plot, in whole units (Grade 2) and then to the nearest half or quarter inch once fractions on a number line are known (Grade 3, after fr-line). |
| **Prerequisites** | `me-length` |
| **Leads to** | Grade 4: line plots with fractions |
| **Common misconceptions** | • Spaces the plot by the data, not by equal intervals.<br>• Plots one mark per value instead of per object. |
| **Manipulatives** | ruler, graph-builder, number-line |
| **Must cover** | make line plots; read line plots; measure to the nearest half and quarter inch; questions from a line plot |
| **AISR context** | Lengths of leaves or pencils measured in class. |
| **Reference skills** | 7 IXL skills: G2 FF.11–12, G3 WW.2, G3 YY.8–11 |
| **Estimated time** | 25 min |


## Geometry, area and perimeter

### Sorting shapes by their attributes

| | |
|---|---|
| **ID** | `ge-shapes` |
| **Grade** | 2–3 |
| **Standards** | 2.G.1, 3.G.1 |
| **Objective** | Identify and draw shapes from attributes (sides, angles, faces), and understand that shapes in different categories share attributes (squares, rectangles and rhombuses are all quadrilaterals). |
| **Prerequisites** | Grade 1 number sense (counting, tens and ones, facts within 10) |
| **Leads to** | `ge-lines-angles`, Grade 4: lines, angles and symmetry |
| **Common misconceptions** | • Thinks a square is not a rectangle.<br>• Judges a shape by how it is turned (a tilted square "is a diamond").<br>• Counts corners and sides inconsistently. |
| **Manipulatives** | shape-builder, geoboard |
| **Must cover** | name two- and three-dimensional shapes; polygons up to 12 sides; count sides, angles, faces, edges and vertices; quadrilateral families; draw shapes with given attributes; compose shapes |
| **AISR context** | Shapes in Riyadh architecture and geometric tile patterns (not religious objects). |
| **Reference skills** | 36 IXL skills: G2 II.1–10, G2 JJ.1–11, G3 SS.1–5, G3 TT.2–11 |
| **Estimated time** | 30 min |

### Area: how many squares cover it?

| | |
|---|---|
| **ID** | `ge-area-tiles` |
| **Grade** | 2–3 |
| **Standards** | 3.MD.5, 3.MD.6 |
| **Objective** | Understand area as the number of unit squares covering a shape with no gaps or overlaps, and measure area by counting square cm, square m, square in and square ft. |
| **Prerequisites** | `md-groups` |
| **Leads to** | `ge-area-multiply` |
| **Common misconceptions** | • Counts the squares around the edge.<br>• Leaves gaps or overlaps when tiling.<br>• Thinks area and perimeter are the same. |
| **Manipulatives** | area-grid, unit-tiles |
| **Must cover** | area by counting unit squares; area with different units; shapes with the same area; tile a rectangle; create figures with a given area |
| **AISR context** | Covering a courtyard or a mat with square tiles. |
| **Reference skills** | 10 IXL skills: G2 KK.1–3, G3 OO.1–5, G3 OO.7–8 |
| **Estimated time** | 25 min |

### Area by multiplying

| | |
|---|---|
| **ID** | `ge-area-multiply` |
| **Grade** | 3 |
| **Standards** | 3.MD.7 |
| **Objective** | Find the area of rectangles by multiplying side lengths, connect it to arrays and the distributive property, and find areas of shapes made of rectangles. |
| **Prerequisites** | `ge-area-tiles`, `md-properties` |
| **Leads to** | `ge-perimeter` |
| **Common misconceptions** | • Adds the side lengths.<br>• Double-counts the overlap when splitting a composite shape.<br>• Finds a missing side by subtracting. |
| **Manipulatives** | area-grid, array |
| **Must cover** | area of rectangles; missing side length; area and the distributive property; composite shapes; area between two rectangles; area word problems |
| **AISR context** | Area of a classroom carpet or a garden plot. |
| **Reference skills** | 11 IXL skills: G3 OO.6, G3 OO.9–18 |
| **Estimated time** | 30 min |

### Perimeter: the distance around

| | |
|---|---|
| **ID** | `ge-perimeter` |
| **Grade** | 3 |
| **Standards** | 3.MD.8 |
| **Objective** | Find perimeters of polygons, find a missing side, and compare rectangles with the same perimeter and different areas (and the reverse). |
| **Prerequisites** | `ge-area-multiply`, `as-within100` |
| **Leads to** | Grade 4: area and perimeter formulas |
| **Common misconceptions** | • Counts squares inside instead of the edge.<br>• Adds only the two labelled sides of a rectangle.<br>• Thinks the same perimeter means the same area. |
| **Manipulatives** | area-grid, geoboard, ruler |
| **Must cover** | perimeter of polygons; missing side from the perimeter; same perimeter, different area; choose area or perimeter; perimeter word problems |
| **AISR context** | Fencing a garden at school; a border around a poster. |
| **Reference skills** | 13 IXL skills: G2 KK.4, G3 PP.1–7, G3 QQ.1–5 |
| **Estimated time** | 25 min |

### Lines, rays and right angles

| | |
|---|---|
| **ID** | `ge-lines-angles` |
| **Grade** | 3 |
| **Standards** | 3.G.1, 4.G.1 |
| **Objective** | Name lines, line segments and rays, compare angles with a right angle, and spot parallel and perpendicular lines, including parallel sides in quadrilaterals. |
| **Prerequisites** | `ge-shapes` |
| **Leads to** | Grade 4: measuring angles |
| **Common misconceptions** | • Thinks a line stops where it is drawn.<br>• Judges an angle by the length of its arms.<br>• Thinks lines must be horizontal and vertical to be perpendicular. |
| **Manipulatives** | geoboard, shape-builder |
| **Must cover** | lines, segments and rays; angles compared with a right angle; parallel, perpendicular and intersecting lines; parallel sides in quadrilaterals |
| **AISR context** | Streets that meet and run side by side on a map of a neighbourhood. |
| **Reference skills** | 4 IXL skills: G3 RR.1–3, G3 TT.1 |
| **Estimated time** | 20 min |

