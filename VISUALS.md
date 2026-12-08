# Visual standard for the Grade 8 warm-up's figures

Every diagram, graph and manipulative in the warm-up (`skills/*.js`) follows these rules. They come from the
*Mathematical Visualization Design System* brief, adapted to what the warm-up already does well. The K–10 platform has
its own copy of this standard in the `muck83/sandy-flats-k10` repository (`VISUALS.md` there), because the two projects share no code.

The aim: a student should read a figure correctly at a glance, on a Chromebook, a phone or a projector, with or without
colour vision, with or without a screen reader.

## 1. What every figure must do
1. **Be accurate.** Lengths, angles and positions are to scale unless the figure says "not to scale". Never fake a slope or a ratio.
2. **Be readable.** Text a student must read is at least **12 px on screen** at the card's real width (about 480 px on a laptop).
3. **Not collide.** Labels never sit on top of each other. A data label (a point's name, "rise 3", "centre") beats an axis number.
4. **Not depend on colour alone.** Every colour that carries meaning also has a second cue: a label, a word, a dash pattern, a shape or a position.
5. **Have a text alternative.** Every SVG picture is `role="img"` with an `aria-label`, or is described by the figure's live readout.
6. **Keep its meaning across a skill.** One colour means one thing everywhere in a skill: notes, figure, steps, hints and solution.

## 2. What the engine does for you (`warmup-engine.js`, `SFA_VIZ`)
After every change to a figure, and on resize:
- **Text floor.** An SVG label that would show below 12 px is enlarged towards 12 px, never past it, by at most 2×. Each figure takes the largest step (2×, 1.7×, 1.4×, 1.25× or 1.12×) that adds no overlap between labels and pushes no label further out of the drawing area; otherwise it stays as drawn. Overlap and spill are measured on the letters' bodies; a rotated label (a vertical axis name) is measured the right way round, and more strictly where its letters' tops face the edge. Labels already at 12 px or more, and sizes a figure sets inline itself, are kept.
- **Decluttering.** An axis number (a plain number lined up with at least two others) or an axis name (*x*, *y*) that a data label covers is hidden. Lone numbers, such as side lengths, are never hidden.
- **Text alternative.** An SVG with no label of its own becomes `role="img"` (`role="group"` when it has draggable handles inside, so a screen reader can still reach them; a role the figure set itself, such as `application`, is kept), described by the figure's `aria-live` readout when it has one, or labelled with its own text.

These are a safety net, not a design. A new figure should already pass without them: give it a real `aria-label`
that says what it shows ("A parabola opening up with vertex (2, −4)"), and size its labels for the card.

## 3. Sizes (in screen pixels at the card's width)
| Element | Size |
|---|---|
| Minor grid line | 0.5–1 px, very light (`#E6DFCB`) |
| Major grid line (at the numbered steps) | 1 px, light (`#C9BEA2`) |
| Axes | 1.5–2 px, ink (`#1B1A22`) |
| Curves and lines of the maths | 2.5–3 px |
| Points | radius 4–6 px, with a 2 px paper-coloured ring |
| Drag handles | at least 44 px touch area; drawn yellow (see colours) |
| Tick numbers | 12–14 px, monospace, with a paper-coloured halo |
| Axis names and labels | 14–16 px |
| Data labels (points, "rise 3") | 13–16 px bold, with a paper-coloured halo (`paint-order: stroke`) |

Figures sit on a light paper background (`#FBF8EE` or `#F7F3E3`) in both themes, so the colours below are chosen for that paper.

## 4. Colours: one meaning each
The brief's semantic palette, with the darker shades the warm-up uses so lines and text reach 3:1 (lines) and 4.5:1 (text) on paper.

| Meaning | Brief | Warm-up shade | Used for |
|---|---|---|---|
| Primary object | `#2563EB` blue | `#1D4ED8` | the main line or shape; **run / change in *x*** |
| Secondary object | `#0D9488` teal | `#0F766E` | a second line, the curve being studied (x-plot `c1`) |
| Unknown or adjustable | `#D97706` amber | `#FFD86B` fill with `#8A6410` edge; text `#8A5A10` | drag handles, the unknown, "?" boxes |
| Derived result | `#7C3AED` purple | `#6D28D9` | something worked out from the rest: an axis of symmetry, an image after a transformation |
| Error or warning | `#DC2626` red | `#B3261E` | a wrong move, a trap, an excluded value |
| Structure | `#94A3B8` grey | `#5A5468`, grid as in §3 | guide lines, construction, dashed helpers |

**Established conventions keep their colours**, because students already know them:
- **rise / change in *y*: orange `#C2410C`** (x-plot `c3` `#B5400B`); **run / change in *x*: blue `#1D4ED8`**;
- algebra tiles and counters keep their own colours, always with a sign or label on the tile;
- inequality shading keeps its fill, always with the boundary drawn solid (≤, ≥) or dashed (<, >) and the inequality written beside it.

The shared graph helper `skills/x-plot.js` already uses these: `c1` teal, `c2` purple, `c3` orange (rise), `c4` blue (run), `c5` grey.
New figures should use x-plot where they can, and its class names, rather than new hex values.

## 5. Words in hints
- Name the thing, not only its colour: "drag point B (the yellow handle)", not "drag the yellow point".
- When a hint uses a colour word, the same colour must be on screen for that thing, in that skill.

## 6. Checklist before a skill is done
- [ ] `node tools/viz-lint.js <skill-id>` shows 0 small text, 0 overlaps and 0 SVGs without a text alternative (try `PER=12 SEED=7` too, for rare random cases, and `HOST=340` for a phone).
- [ ] The figure has its own `aria-label` saying what it shows, not only the engine's fallback.
- [ ] Every colour that means something also has a label, word, pattern or shape.
- [ ] The colours follow §4; rise is orange and run is blue wherever they appear.
- [ ] Looked at in light and dark themes, at laptop width and at phone width (390 px).
- [ ] Proportions are accurate, or the figure says "not to scale".

## 7. Audit, 7 December 2026
Checked with `tools/viz-lint.js` over all 117 skills: their notes, worked examples, hooks and 2 generated problems per level
(1,124 figures, at a 480 px card). "Before" is the same run with `RAW=1` (the engine's safety net off).

| | Before | After |
|---|---|---|
| Text under 12 px on screen | 2,974 labels in 53 skills | 246 labels in 7 skills |
| Overlapping labels | 42 in 13 skills | 2 in 2 skills (rare random cases) |
| Labels outside their figure | 5 | 5 (in the drawings themselves) |
| SVGs with no text alternative | 13 in 2 skills (138 in 26 before the role rule was settled) | 0 |

What changed:
- the engine's text floor, decluttering and text alternatives (§2);
- x-plot: major and minor grid, 13 px tick numbers with a halo, 15 px axis names, an `x = …` label that moves below the *y* axis name when they meet;
- sp-normal: the 34% labels only when the band is wide enough to hold them;
- oa-linear-eq, oa-lin-vs-exp and ns-percent-multistep: small labels raised to 12–14 px;
- tools/viz-lint.js also reports labels outside their figure, and `RAW=1` measures without the safety net.

Follow-up, 8 December 2026 (dense figures):
- sp-angle-measure: protractor numbers 13 px, the two scales further apart;
- ns-absval: on a −100 to 100 line, a number every 20;
- oa-model-linear, sp-compare-dist, sp-sampling, g-rigid-motions, sp-study-design: labels raised to 12–16 px; sp-sampling's legend shortened; sp-compare-dist's mean label kept inside the figure;
- x-plot: a point label near the top of the grid goes below the point.

Result (same run as above): text under 12 px 246 → 0, overlaps 2, labels outside the figure 4. A wider sample
(`PER=8 SEED=31`, 2,956 figures) finds 15 small labels in g-area-polygons (side lengths on a squeezed shape), 5 overlaps
(a point and its image, or two points on one row) and 12 labels partly outside (oa-slope and g-volume-ccs labels at
the corner of the grid or box, and oa-point-slope points generated at the very edge).

Follow-up, 8 December 2026 (phones): the text floor may now grow a label up to 2× (it was 40%), and rotated labels are
measured the right way round. `tools/viz-lint.js` takes `HOST=340` for a phone-width card. Results:
- 480 px card: unchanged (text under 12 px 0, overlaps 2, outside 4); the wider sample's 15 small labels in
  g-area-polygons are now 0 (overlaps 5, outside 12, as before).
- 340 px card: text under 12 px 5,841 → 1,104 (`RAW=1` → safety net on), overlaps 44 → 18. Labels outside the
  figure 4 → 44: these are text boxes touching the figure's edge (a vertical axis name, "step" under the axis);
  checked in screenshots, no letters are cut. What stays small is in figures too crowded to grow safely: the
  remaining work is per figure (fewer tick numbers, or a taller figure on phones).

Still to do:
- **Colours:** the skills use about 350 different hex values. Move each skill's own colours onto §4 when it is next edited, one skill at a time, checking its hint words.
- **Own labels:** 26 skills rely on the engine's fallback text alternative (`ap-svg`, `nc-svg`, `nr-svg` and others). Give each a sentence of its own.
- **Rare overlaps:** in oa-slope ("run" with A on the *y* axis) and g-rigid-motions (a point and its image very close together).
- **Edge cases from the wide sample** (above): fix in each skill when it is next edited. Phone width (390 px) still shrinks dense figures; fewer labels there would help.
- **Labels at the edge:** g-area-polygons, sp-compare-dist, g-volume-ccs and oa-point-slope sometimes draw a label partly outside the figure (a point near the corner of the grid).
