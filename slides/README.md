# Lesson slides

Projector decks that follow the printed notes (`print/u3-0N.html`) step by step, each with a whole-class game.
Open `slides.html` for the list, or `slides.html?l=u3-01` for one deck. Students need paper and mini whiteboards only.

## Files

- `slides.html` loads `deck.css`, `deck.js`, and the films' sprites (`sfa-engine.js`, `sfa-sprites.js`) for Zero, One, Gus, Priya and Marcus.
- `slides/deck.js` is the engine: navigation, step-by-step reveals, graphs, timer, crew scoreboard, sounds (synthesized, no files) and the game templates.
- `slides/u3-01.js` … `u3-10.js` (and `u3-05b.js`, the extra lesson 5.5) are the content. Each calls `SFA_DECK({ id, unit, n, kick, title, ican, slides: [...] })`.

## Keys

Space / → / clicker: next step · ← back · O all slides · T timer · S crew scoreboard · N teacher notes · F full screen · B blank · M sound · 1–4 pick an option in a game round.

## Lesson slide types

`title`, `hook` (question then answer), `notes` (`[[answer]]` makes a blank; one sentence fills per click), `picture` (panels),
`example` (rows of moves), `quick` (Your turn a, b, c), `practice` (a problem, then its steps one at a time), `launch`
(investigation with a timer), `discover`, `exit` (Emerging / Developed / Deep), `text`, `sweep` (domain or range: each
click slides a line to the next end of the graph and fills the axis; `mode: 'x'|'y'`, `graph`, `stops: [{ v, kind:
'closed'|'open'|'inf', side: 0|1, at: [x, y], title, say }]`, `ans`, `ineq`, `q`).

Graphs: `graph: { x: [-5, 5], y: [-5, 5], w: 420, ticks: [...], items: [{ fn }, { path, t }, { seg, ends }, { pts, open }] }`.
An end can be `'closed'`, `'open'` or `'arrow'`.

## Game rounds: one routine, ten templates

Every round (`t: 'round'`) runs the same four clicks: **Scenario + Solve** (a timer starts) → **Commit** (3-2-1 countdown:
boards up or 1–4 fingers) → **Defend** (one student explains) → **Reveal** (the animation). Before the reveal, clicking an
option or pressing 1–4 plays what happens if the class chose it. Wrong choices get their own funny consequence; the right
one is the reveal. Introduce a game with `gintro` and end it with `gend`.

| Template | `tpl` | Data |
|---|---|---|
| Spot the Liar | `liar` | `eq`, `opts: [{ who, say }] ×4`, `ans`, `why`, optional `whyG` (a graph) |
| Cut the Wire | `wire` | `q`, `opts: [html] ×4`, `ans`, `why`, optional `sec`, `boom: [lines]`, `g` (a big graph beside the bomb), `sweep: { mode, stops }` (a line sweeps that graph at the reveal, as in a `sweep` slide) |
| Museum Heist | `heist` | `opts: [{ g: graph, fail: x or null }] ×4`, `ans` (the one function), `why` |
| Crack the Vault | `vault` | `qs: [{ q, w (working), a }] ×3`, `prize: [emoji, text, 'sad'?]` |
| Temple of Doom | `temple` | `q`, `opts: [text or { g, t }] ×4`, `ans`, `why`, `seed` (which dooms appear) |
| Zombie Checkpoint | `zombie` | `opts: [html or { g, t }] ×4` (passports), `ans` (the zombie), `why`, optional `q`, `flip: true` (find the only human instead) |
| Roller Coaster Engineer | `coaster` | `q`, `g` (graph ranges), `pts` (stations), `opts: [{ t, m, b }] ×4` (tracks y = mx + b), `ans`, `why` |
| Ridiculous Race | `race` | `q`, `racers: [{ name, icon, f(t), show }] ×2`, `T` (race length), `range`, `marks`, optional `finish`, `meet`, `tl`, `tu`; `opts: [html] ×4` (bets), `ans`, `why` |
| The Terrible Magician | `magic` | `q`, `opts: [{ g } or { t }] ×4` (cards), `ans`, `why`, optional `qg` (a graph in place of the magician) |
| Monster Mutation | `mutate` | `q`, `f`, `ft` (its label), `k` (the shift; or `k: null` and `gf` for a non-shift), `g` (ranges), `opts: [{ g } or { t }] ×4`, `ans`, `why` |

Any template works with any topic: copy a round and change the math.
