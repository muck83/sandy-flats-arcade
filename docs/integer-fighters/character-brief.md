# Integer Fighters: character and move brief

A handoff for an AI (or person) who will design the fighters and their moves. Read all of it before starting.

**Status (14 December 2026):** the game is still being designed with the teacher. This brief covers only the fighters: who they are, how they look and how they move. Don't build the game, the network code or the question engine. Leave the decisions listed under "Not yours to decide" alone.

**Reference rig:** `docs/integer-fighters/prototype/pixel-fighter-test.html` is a throwaway animation test with two placeholder fighters, Kes Vane and Rhonda Rivet. Open it in a browser. Every rule below about skeletons, poses and moves describes how that file works, so you can preview your fighters in it. It is a reference, not production code.

---

## 1. The game in one paragraph

Integer Fighters is for a Grade 8 maths class. Students answer quick mental integer questions (−7 + 12, −4 − (−9), −6 × 3, −24 ÷ (−4)). The fighters' moves are pre-animated, and students never control the fighting directly. Each answer picks what their fighter does next:

- right and fast gives strong moves, chains and a special
- wrong gives a stumble
- right but too slow gets blocked

In class, students fight each other head to head after joining with a game PIN, and winners meet winners. Out of class, a student can practise against a computer fighter. The class board shows a grid of every fight, one featured fight shown large, and a chat ticker with commentary, like a live stream.

## 2. Your job

Design an original roster:

- **6 playable fighters** and **1 computer sparring partner** (the opponent in practice mode and for an odd student out). The roster size is a proposal; the teacher may change it.
- Kes Vane and Rhonda Rivet came from the animation test. Keep them, rework them or replace them. Either way, they count towards the 6.
- For each fighter, deliver everything in section 8: the identity sheet, colours, the rig data, every move, the commentary lines, and screenshots from the preview.

The fighters must feel different to watch: different silhouettes, stances, speeds and specials. They must be **exactly equal in power** (section 6).

## 3. Originality: hard rules

This is a fighting game in the genre. It must not recreate Street Fighter or any other existing game. The repository is public.

Don't use any existing game's:

- names (of characters, moves, places or the game)
- characters, or lookalikes of them
- move names, or signature moves copied in shape
- art or art style
- sounds or voice callouts ("Fight!", "K.O.", "Perfect", "You win")
- stages
- health-bar or screen layouts

Avoid these well-known signature archetypes, even under a new name:

- an energy ball thrown from cupped hands
- a flaming rising uppercut that spins the fighter upwards
- an upside-down spinning helicopter kick
- a rapid hundred-hand slap or hundred-kick flurry
- an electric body shock while crouching
- stretching or teleporting limbs
- a crossed-arms boomerang projectile
- a spinning pile-driver throw

**The test:** would a student who plays fighting games say "that's [some character]"? If yes, change it.

**What's fine (the genre itself):** side-on fighters, punches and kicks, chains, launchers, a dramatic special with a screen flash and a name splash, hit sparks, a brief freeze on impact, screen shake, a slow-motion finish.

Our own vocabulary so far:

| Instead of… | We say… |
|---|---|
| a "combo" | a **chain** ("4 HIT CHAIN") |
| a knockout | **FLATTENED!** |
| a round start | **GO LIVE!** |

Health is shown as segmented bars in the bottom corners, with special meter pips under them.

## 4. Who they're for, and the world

**The audience is 13 to 14-year-olds, watched on a classroom projector.** So:

- **No weapons.** A fighter may carry a prop that is part of their look (a scarf, goggles, a tool belt), but no move hits with a weapon.
- **No blood and no injuries.** Impacts are comic and bouncy, and a knocked-down fighter always gets back up (except at the end of a fight, where they lie dazed with stars).
- **Taunts are playful,** never insulting.
- **Every fighter is fictional.** No real people, celebrities, staff or students. No national, ethnic, religious or gender stereotypes as a "gimmick". Cover a range of skin tones, body shapes and genders across the roster. Personality comes from what they do and love, not from where they're from.
- **Names are easy to say aloud** and work in British English. Student-facing text uses British spelling and no em dashes.

**The world is Sandy Flats,** the arcade's own desert town:

- the arena so far: salt flats at dusk, mesas, a water tower marked SF, string lights, a neon SANDY FLATS billboard, a crowd behind a rope
- the placeholders: Kes is a wiry dust-devil kicker; Rhonda is a scrapyard brawler

Good sources of fighters are the town's jobs, places and weather: the salt works, the radio station, the diner, the flash-flood gully, the solar farm, the rodeo, the observatory, the tumbleweed festival.

The arcade's films have their own characters (in `sfa-engine.js`, for example Priya, Marcus and Gus). **Don't turn them into fighters** unless the teacher asks.

**Integer flavour is welcome in specials and taunts if it stays mathematically right.** For example, a special named after making a zero pair, flipping a sign, absolute value or a jump along the number line. Never put a wrong maths statement on screen, even as a joke.

## 5. The rig: how a fighter is built

Read `Fighter.fk` and `Fighter.render` in the prototype; this summarises them.

**Stage:**
- The stage is a **384 × 216 pixel** canvas, blown up with crisp pixels.
- The ground is at y = 184. A fighter stands about 100 pixels tall.
- Every body measurement below is in "rig units" and is multiplied by `SC = 1.4` when it's drawn.

**Skeleton:**
- Hip, torso, neck, head, two arms (upper arm, forearm, a fist) and two legs (thigh, shin, foot).
- Each fighter sets:
  - `len`: `th, sh, tor, neck, head, ua, fa, foot` (lengths)
  - `w`: `th, sh, ua, fa, tor, glove` (thicknesses)
- Kes: `len {th:16, sh:16, tor:22, neck:3, head:7, ua:12, fa:12, foot:6}`, `w {th:7, sh:6, ua:5, fa:5, tor:12, glove:3.2}`.
- Rhonda (heavy): `w {th:11, sh:10, ua:8, fa:8, tor:20, glove:4.6}`.
- Keep total height within about ±15% of Kes, so a pair always fits on the stage. Vary the silhouette through widths, head size, torso length and stance instead.

**Pose:** an object with these fields. Angles are in degrees, written for a fighter facing right (the rig mirrors them for the other side).

| Field | Meaning |
|---|---|
| `lean` | torso tilt from upright; + leans towards the opponent |
| `head` | head tilt relative to the torso |
| `aF`, `aB` | front and back arm: `[upper, elbow]`. `upper` is measured from straight down, relative to the torso lean; + swings forward. `elbow` is the forearm's turn relative to the upper arm |
| `lF`, `lB` | front and back leg: `[thigh, knee]`. `thigh` is absolute from straight down; + is forward. `knee` is relative, and negative values bend the knee the natural way |
| `air` | pixels off the ground (jumps) |
| `rot` | whole-body spin around the hip; − falls backwards. Values past 360 spin more than once within a move |
| `sx` | slides the hip forward (lunges) |

- The rig keeps the lowest body point on the ground automatically, so you never set the hip height.
- Starting point, Kes's fighting stance: `{lean:8, head:-6, aF:[38,118], aB:[18,128], lF:[28,-34], lB:[-22,-22]}`.

**Drawing:**
- Parts are thick round-ended lines and circles, each with a 1-pixel dark outline.
- They're drawn in three groups so the front arm stays outlined against the body:
  1. back arm and back leg (darker shades)
  2. torso, front leg and head
  3. front arm
- After drawing, every pixel is snapped fully on or off, which gives the hard pixel-art edge.

**Colour slots** (per fighter): `out, skin, skinD, top, topD, leg, legD, shoe, glove, hair, acc`, plus any extras you need (Rhonda adds `sleeve`, `sleeveD`).
- Use 6 to 9 colours per fighter, with clear light-dark contrast so they read on a washed-out projector.
- Each fighter needs a distinct main colour, and no two fighters should share one.
- Test against the dusk-pink and sand background.

**Features:** the prototype hard-codes Kes's hair spikes, headband and scarf, and Rhonda's hair cap, goggles and overalls. **Propose a small, general feature set as data**, so every fighter can be described without new drawing code. For example:

- `hair: {style: 'spikes' | 'cap' | 'bun' | 'braids' | 'none', colour}`
- `headwear: {style: 'band' | 'goggles' | 'cap' | 'hood', colour}`
- `trail: {style: 'scarf' | 'cape' | 'tail', colour}` (follows the neck with a wave, as Kes's scarf does)
- `torso: {style: 'jacket' | 'overalls' | 'vest', colours}`
- `eyes`, `gloves`, `shoes`

Keep the list short: about 5 styles per slot is plenty. Write a short drawing note for each style (which points it hangs from, and its size in rig units), so the game builder can implement it once.

**Avatars:** students may later be able to wear their arcade avatar's colours on their chosen fighter (see `sfa-avatar.js`). Make sure each fighter still reads with its main and accent colours swapped for other colours (a palette swap). Don't depend on avatar parts.

## 6. Moves: what every fighter needs

**Fairness rule:** damage, chain length, meter gain and timing totals are set by the game's logic, the same for everyone. A fighter changes only how a move looks and feels: its poses, its rhythm within the allowed time and its effects. **Choosing a fighter must never change who wins.**

**What each answer does.** The teacher hasn't settled the exact speed thresholds, so treat them as tiers.

| Answer | Move tier | Time budget (total) | Damage (game sets it) |
|---|---|---|---|
| right, slow | **light**: a quick jab-like hit | 0.3 to 0.45 s | small |
| right | **medium**: a heavier hit | 0.4 to 0.55 s | medium |
| right, fast | **heavy**: a kick or big swing, pushes the opponent back | 0.5 to 0.65 s | larger |
| right, very fast | **launcher**: knocks the opponent down | 0.6 to 0.8 s | larger + knockdown |
| 3 right in a row | **chain**: 4 hits in one string, the last a launcher | 0.9 to 1.2 s | total of 4 small hits |
| special meter full (3 pips) | **special**: see below | up to 2.2 s, including a 0.85 s freeze for the name splash | large + knockdown |
| wrong | **stumble**: the move fizzles in a comic way; the opponent does a short playful taunt | 1.0 to 1.4 s | none |
| right, too slow | **blocked**: a light attack that the opponent's guard stops | 0.4 to 0.6 s | none |

**Every fighter also needs these reaction poses:**
- idle (two poses the rig bobs between)
- dash (walks in to range)
- hop (back to their spot)
- hit (rocks back)
- block (guard up)
- knocked down: flies back, lands, bounces, lies, gets up through a crouch
- taunt (2 poses)
- victory (2 to 4 poses on a loop)

The prototype's shared poses (`PO`) are a working base; override any of them per fighter (as `KES_PO` and `RHO_PO` do).

**How a move is written.** A list of keys played in order, each going from the current pose to `p` over `t` ms:

```js
[{ p: 'kickW', t: 110 },                                  // wind-up
 { p: 'kick',  t: 80, on: hit('tF', { push: 12 }) },      // strike: the hit lands as this key ends
 { p: 'kick',  t: 140 },                                  // hold
 { p: 'st1',   t: 160, e: 'io' }]                         // back to stance
```

- `e` is the easing: `out` (default), `in`, `io` or `lin`.
- `dx` moves the fighter forward by that many rig units over the key.
- `on` runs when the key ends. That's where the hit lands. It names the contact point the spark comes from: `hF`/`hB` for the front or back fist, `tF`/`tB` for the front or back toe.
- Moves start at a reach distance from the opponent (the rig dashes in first). Give each move its reach in rig units (the prototype uses about 46 for punches and kicks, 50 for launchers).

**Animation feel.** These are what make the moves look good:
- A clear wind-up that is shorter than the strike's hold, so the hit reads.
- Big pose changes at the strike: lean and `sx` sell the weight.
- A held frame after contact, then an eased return.
- The heavy fighter is slower in wind-up and faster in recovery. The light fighter is the other way round. Total time stays inside the tier's budget.
- The freeze on impact, shake and sparks come from the game. Don't fake them in the poses.

**Specials:**
- Each fighter has **one special** with its own name (capitals on screen, at most 3 words, at most 18 characters), its own motion and its own effect.
- Structure: charge pose (freezes for the name splash), then the action, then 1 to 3 hits with the last knocking down, then the landing.
- The two placeholders show the range:
  - DUST DEVIL DRILL: a leaping spin with a sand tornado, 3 hits
  - SCRAPYARD QUAKE: a jump and a ground slam, with a shockwave and flying bolts
- The 7 specials must be clearly different from each other. Don't make two of them leap-spins or two ground slams.

**Stumbles** are the most-seen move for a struggling student, so make them funny and warm, never humiliating. Each fighter gets their own: a whiffed swing into a windmill, tripping over a tumbleweed, a sneeze, a wardrobe malfunction with the scarf, dropping a tool. No fighter falls flat on their face on a wrong answer. A knockdown means you got hit, not that you got it wrong.

**Effects the rig already has** (call them from a key's `on`):

| Effect | What it draws |
|---|---|
| `spark(x, y, colour, big)` | hit sparks |
| `dust(x, n, dir)` | dust puffs at the feet |
| `stars(fighter)` | dizzy stars circling the head |
| `ring(x)` | a ground shockwave |
| `bolts(x)` | bouncing scrap pieces |
| `tornado(fighter)` | sand swirling round the fighter |

You may propose up to 2 new effects per special. Describe each one as a particle recipe: shape, count, colours, speed, lifetime, gravity. It must stay light: no more than about 60 particles at once per effect, because school Chromebooks are slow.

## 7. Commentary and chat lines

The board's chat ticker mixes answer lines, a commentator ("📣 Flats Cast") and made-up spectator handles. For each fighter, write:

- **Intro:** 2 lines, as they walk in.
- **Per tier:** 2 lines each for medium, heavy, launcher, chain and special, said by the commentator about the fighter.
- **Stumble:** 3 kind lines, for example "Wobble! Check the sign and go again." Never mock the maths, never name a mistake publicly, and never show the wrong number in the chat.
- **Blocked:** 2 lines.
- **Victory:** 2 catchphrases, short enough for a speech bubble (about 5 words).
- **Taunt bubbles:** 3, playful.

Write in plain, short sentences with British spelling. No em dashes. No slang that will date quickly.

## 8. Deliverables

1. **`docs/integer-fighters/roster.md`:** one section per fighter. Each section has:
   - name, title (for example "the Dust Devil") and a one-line personality
   - where they're from in Sandy Flats
   - their silhouette in a sentence
   - colours with hex values
   - stance, special name and stumble gag
   - all their lines (section 7)
   - a short originality note: what it might be mistaken for, and why it isn't that
2. **`docs/integer-fighters/fighters.js`:** the roster as plain data, with no drawing code. A browser global plus `module.exports`, in the style of `showdown/logic.js`:
   ```js
   { key, name, title, special, len, w, col, features, po: { /* pose overrides */ },
     moves: { light, medium, heavy, launcher, chain, special, stumble, blocked, taunt, victory },
     reach: { light: 46, … }, lines: { intro: [], medium: [], … } }
   ```
   `moves` holds key lists as in section 6, with hits written as `{ hit: 'tF', push: 12 }` (data, not functions).
3. **Drawing notes for any new feature style or effect** (section 5 and 6), in `roster.md`.
4. **Preview evidence (for you, not committed):** load each fighter into a copy of the prototype in your scratch space and play every move, against each of 2 different opponents, at 1280 × 800 and 390 × 844. Check:
   - the hit lands where the spark appears
   - nothing clips through the ground
   - every move stays inside its time budget
   - the fighter reads clearly against the background

   Don't commit screenshots or test output.

## 9. Acceptance checklist

- [ ] 6 playable fighters and 1 computer sparring partner, each with a distinct silhouette and main colour.
- [ ] Every fighter has all 8 move tiers, all reaction poses and all lines.
- [ ] Every move fits its time budget, and specials fit 2.2 s including the freeze.
- [ ] No damage, meter or chain numbers inside fighter data (the game owns them).
- [ ] Passes the originality test in section 3. Nothing on the archetype list.
- [ ] No weapons, no blood, no stereotypes, no real people. A range of skin tones, body shapes and genders.
- [ ] Any maths in names or lines is correct.
- [ ] British spelling, no em dashes, in everything a student sees.
- [ ] Stays readable as a palette swap.
- [ ] Particle effects stay under about 60 particles each.

## 10. Not yours to decide

These are open with the teacher; don't settle them:

- typed answers on a number pad versus multiple choice
- one try or two
- bracket style for negatives
- what wins a fight (knockout, timer or best of three) and how speed weighs against accuracy
- levels and adaptivity
- the exact speed thresholds for each tier
- how avatars join in

If your design needs an answer to one of these, write down the question and your assumption in `roster.md` instead.

## 11. Working in this repository

- Read `CLAUDE.md` first.
- Work on the branch `claude/integer-fighters`. Open a pull request only if the teacher asks, and never merge.
- The repository is public: no real student names or data anywhere.
- End commit messages with the attribution lines your session provides. Don't put model names in commits.
- Keep scratch files, screenshots and test output out of the repository.
