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
- **Text floor.** An SVG label that would show below 12 px is enlarged towards 12 px, by at most 40%.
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
See the end of this file for the numbers (filled in after the measurement).
