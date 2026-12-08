# Visual standard for K–10 figures

Every manipulative, still figure (`G23Fig.*`), practice picture and whiteboard follows these rules. They come from the
*Mathematical Visualization Design System* brief, adapted to K–10's own look. The Grade 8 warm-up has its own copy in
the repository root (`VISUALS.md`); the two projects share no code, only the ideas.

The aim: a student reads a figure correctly at a glance, on a laptop, a phone (390 × 844, no scrolling) or a projector,
with or without colour vision, with or without a screen reader.

## 1. What every figure must do
1. **Be accurate.** To scale unless it says "not to scale". Equal parts look equal; a slope of 2 looks like 2.
2. **Be readable.** Text a student must read is at least **12 px on screen**, at laptop and at phone width.
3. **Not collide.** No label on another label, on a line, outside its figure or floating away from what it names (`label-check.js` rules A, B, C, E).
4. **Not depend on colour alone.** A colour that carries meaning also has a label, a word, a pattern, a shape or a position.
5. **Have a text alternative.** A still picture is `role="img"` with an `aria-label` saying what it shows. A manipulative is a labelled group whose controls each have a name, with a live readout of what changed.
6. **Keep its meaning across a module.** One colour means one thing in the lesson, the practice, the whiteboards and the tips.

## 2. The safety net (`g23/viz.js`, `G23Viz`)
Loaded last on every page. After every change to a figure, and on resize:
- **Text floor.** An SVG label that would show below 12 px is enlarged towards 12 px, never past it, by at most 2×. Each figure takes the largest step (2×, 1.7×, 1.4×, 1.25× or 1.12×) that adds no overlap and pushes no label out of the figure. If that still falls short of 12 px, it tries showing every other axis number: the even steps (0, 2, 4 …), then the same without the far-end number, then the odd steps. 0 and the tick marks always stay. It keeps whichever lets the labels grow most; otherwise the figure stays as drawn.
- **Decluttering.** An axis number (a plain number lined up with at least two others) that a data label covers is hidden. Lone numbers, such as side lengths, are never hidden.
- **Text alternative.** An SVG with no label becomes `role="img"` (or `role="group"` if it has controls inside, so they stay reachable; a role it set itself is kept), described by the nearest `aria-live` readout, or labelled with its own text.

It is a safety net, not a design: a new figure should pass `label-check.js --min=12` without it.

## 3. Sizes (screen pixels)
| Element | Size |
|---|---|
| Minor grid | 0.5–1 px, very light (`#E3E7EC`) |
| Major grid (numbered steps) | 1 px, light |
| Axes | 1.5–2 px (`#4A5563`) |
| Lines and curves of the maths | 2.5–3 px |
| Points | radius 4–6 px |
| Touch targets and drag handles | at least 44 px |
| Tick numbers | 12–14 px |
| Axis names, labels | 14–16 px |
| Data labels | 13–16 px bold, with a halo (`paint-order: stroke`) where they cross lines |

## 4. Colours: one meaning each
K–10's colours already follow the brief's meanings. Keep these; don't add new hex values for the same jobs.

| Meaning | Brief | K–10 colour | Used for |
|---|---|---|---|
| Primary object | `#2563EB` blue | `#1D4E80` (points), `#254761` (navy) | the main shape or point |
| Secondary object | `#0D9488` teal | `#2E7D4F` / `#398266` green | a second object; the intercept *b*; mastery |
| Unknown or adjustable | `#D97706` amber | `#D5A24D`, text `#8A5A10`, fill `#FFF4D6` | handles, "?", the part to find |
| Derived result | `#7C3AED` purple | `#7A3FB0` | something worked out from the rest |
| Error or warning | `#DC2626` red | `#B3261E` | a wrong move, excluded values |
| Structure | `#94A3B8` grey | `#56606E`, `#4A5563`, grid `#E3E7EC` | axes, guides, construction |

**Established conventions:** rise / *m* orange-red `#B4451F`, run blue `#2E6DA4`, *b* green `#2E7D4F` (cgrid, whiteboards);
algebra tiles and counters keep their colours, always with a sign on the tile; base-ten blocks keep theirs.

## 5. Checks
```
node g23/tools/serve.js 8766 node g23/tools/label-check.js <module> auto <out-dir> --min=12   # all rules, 12 px floor at every size
sh g23/tools/check-all.sh labels                                                              # the whole platform (slow)
```
Before a module is done:
- [ ] `label-check.js <module> --min=12` has no findings, or each one left is explained in `NEXT.md`;
- [ ] every still figure has its own `aria-label` saying what it shows;
- [ ] colours follow §4, and every colour with a meaning has a second cue;
- [ ] looked at in light and the older-grades look (`g23-older`), at laptop and phone size.

## 6. Audit, 7 December 2026
`label-check.js --min=12` over 18 modules from Grade 2 to Grade 10 (sub-1000, fr-line, me-time, me-money, md-area-model,
da-graphs, ge-lines-angles, g4-frac-equiv, g4-mult, g4-angles, g5-frac-add, g5-decimals, g5-coord, g6-ratios,
g7-integers, g8-slope, g10-trig, g10-rat-graphs): every practice skill at scores 0, 50 and 92, at 1366 × 768 and
390 × 844, on the question, reveal, whiteboard and miss screens (1,062 skill runs). "Before" is the same run without `viz.js`.

| | Before | After |
|---|---|---|
| All findings | 1,014 | 479 |
| Text under 12 px, laptop | 95 | 35 |
| Text under 12 px, phone | 910 | 436 |
| Overlapping labels (A) | 4 | 1 |
| Label on a line (B) | 4 | 5 (counts move between runs; most are the deliberate g4-mult cross-outs) |
| Outside the figure (C) | 1 | 2 (the same clock and angle edge labels, 2 px) |
| Modules with no findings | 1 | 2 (sub-1000, md-area-model) |

Browser walks with `viz.js` loaded (sub-2d, fr-compare, g4-angles, g5-coord, g6-ratios, g8-slope, g10-rat-graphs, at
1366 × 768 and 390 × 844): all `errors: []`, no STUCK, 0 scrolling screens.

Tool test pages (`g23/dev/*-test.html`): the fraction tool's live builder was the only SVG with no text alternative; `viz.js` now labels it and keeps its pieces reachable (it stays `role="group"`).

Follow-up, 8 December 2026 (phones): the text floor grows labels up to 2× (it was 40%) and, where that falls short,
shows every other axis number (§2). The coordinate grid now draws its axis numbers above the lines, so a line crossing a
number no longer hides it. Same 18 modules and 1,062 skill runs:

| | 7 December | 8 December |
|---|---|---|
| All findings | 479 | 338 |
| Text under 12 px, laptop | 35 | 14 |
| Text under 12 px, phone | 436 | 309 |
| Overlapping labels (A) | 1 | 2 (rare random cases; they don't recur on a rerun) |
| Label on a line (B) | 5 | 10 (most are the deliberate g4-mult cross-outs) |
| Outside the figure (C) | 2 | 3 (the clock's edge labels, 2 px) |
| Modules with no findings | 2 | 6 (adds me-money, g5-decimals, da-graphs) |

Example: on the g5-coord phone miss screen the grid numbers went from 8.4 px to 12 px, showing 0, 2, 4, 6, 8. Browser
walks of g5-coord, g8-slope and g10-rat-graphs at both sizes, and `check-all.sh walk`: all `errors: []`, 0 scrolling screens.

What is left, and what it needs:
- **Phone miss screens** hold most of the small text (figures squeezed to about half size beside the explanation). This is the layout decision already in `NEXT.md` ("show the figure first, or let it be taller"); bigger text alone would collide.
- **Dense figures** at phone size: the coordinate grid where a rise/run triangle or labelled points crowd the numbers (g8-slope, g5-coord: about 8.5 px), the rational-function graphs, the double number line (g6-ratios), the clock's minute labels. These need a taller figure on phones, or fewer labels drawn by the figure itself.
- **Colours:** move tool-specific hex values onto §4 when each tool is next edited, checking tips and whiteboard words.
- **Own labels:** still figures without an `aria-label` of their own now get "Picture, described below" or their own text from `viz.js`; give each a sentence saying what it shows.
