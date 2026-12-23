# Sandy Flats world (design)

Status: the look and direction are approved by the teacher (23 December 2026: "Yes, this looks great!", after playing the
sample). Stage 1 below is written for approval.

## Intent
The teacher asked for "a world full of activities that are 8th grade appropriate", with "an addictive level up experience
... driven by the avatars", so that "when students log-in to sandy flats they want to do math without being told what to
do". The picture: "like the nintendo land where avatars wander around but with the awe of Super Mario on the Gamecube (open
world) beatifully detailed". We take that feeling. Places, characters, music and names are our own.

The playable sample is the standard for the look: `docs/superpowers/specs/2026-12-23-world/index.html`. It is throwaway
code, a reference for shapes, light, water and pace.

## The whole journey
| Stage | What students get |
| --- | --- |
| 1 | The plaza with their own avatar and companion, the 3D shop, Sky Bridges and Function Fair, real XP and coins |
| 2 | Triangle Bay, Crystal Caves and Data Dunes, with questions from `skills/` |
| 3 | 300 levels and about 9,500 shop items: some 30 finishes (gold, lava, galaxy...) for every hat, outfit, extra, character and companion |
| 4 | The other 59 companions sculpted, evolving items, and classmates' avatars in the plaza |

Each stage is its own design, plan and release.

# Stage 1

## Goals
1. **You arrive as yourself.** The avatar a student already wears is there in 3D: character, colour, mood, face, hair, hat,
   outfit, extras and companion. Nothing they own is missing.
2. **A place worth wandering.** The plaza, meadow, beach and mountain of the sample, 14 sand stars to find, and six made-up
   explorers who stroll and wave.
3. **Two activities where the maths is what you do**, with 12 levels each (below).
4. **A 3D shop** with the real Wardrobe: everything in it, real prices, real coins.
5. **A level-up to remember**, from the arcade's own XP.

## Non-goals
- The other three lands: their gates stand in the plaza, closed, and say what is coming.
- New shop items, finishes, prices or levels. Classmates' avatars. Chat of any kind.
- Replacing the front page or the 2D Wardrobe. The world is one more door, and every other door still works.

## Anti-goals (a failure even if it works)
- A student could finish a level by clicking through without thinking about the line or the rule.
- Coins or XP for walking about: rewards come from maths. Sand stars open a small cosmetic surprise, never coins.
- Paid mystery boxes, countdown pressure, lost streaks, or anything taken away for being absent.
- A school laptop that stutters, or a student whose device can't run it and who feels left out.

## Sky Bridges (slope and y = mx + b)
Islands float in the sky. You choose slope and starting height, the bridge appears along your line, and you walk it. A
wrong line falls, and the game says what the line did: where it started, or how high it was when it reached the island.

| Levels | What changes |
| --- | --- |
| 1 to 3 | Start height given; positive whole and half slopes |
| 4 to 6 | Start height is yours to set; downhill bridges |
| 7 to 9 | Quarter and third slopes; two islands on one line |
| 10 to 12 | Coordinates in words, no grid; a line parallel to another bridge; a start height you must work out |

## Function Fair (functions as input and output)
A rule machine stands by the big wheel. You roll in numbered balls and watch what comes out, then set the machine's rule
and test it on an input it has not shown. When the rule is right, the wheel turns and lifts you over the island.

| Levels | What changes |
| --- | --- |
| 1 to 3 | One-step rules: times or plus |
| 4 to 6 | Two-step rules, y = mx + b, positive |
| 7 to 9 | Negative numbers; you may roll only three balls |
| 10 to 12 | Two machines: which one is not a function, and why? Then the rule from a table or a sentence |

**In both:** each level is one of many made from a seed, so a retry is a fresh problem. A level counts as done with one
right answer on a fresh problem, however many tries it took. After two misses a hint shows the next step; after three, a
worked example, then a new problem. Trying again is praised and paid.

## XP, coins and levels
No new economy: the world is a game like the others. Progress saves under `g60` as `{ done: { 'sky-1': 1 } }`, so each
finished level pays the usual 5 coins and 25 XP, once. Tries, retries and fixed mistakes count towards quests, streaks and
effort items through `SFA_AVATAR.note`. The level-up plays when the arcade level rises.

## Your avatar in 3D
- **Body:** sculpted from the character, colour, pattern and mood. All 40 characters get their ears, horns, wings and tails.
- **Face:** the student's own eyes, mouth and face paint, taken from the 2D drawing and set on the head, so every one works.
- **Hats, hair, outfits and extras:** the 24 most used hats are sculpted. Everything else is *puffed*: its 2D drawing is
  inflated into a rounded 3D shape, so no item is missing on day one.
- **Companions:** the twelve drawn ones are sculpted; the other 59 are puffed from their emoji.
- Religious and cultural head coverings are sculpted, not puffed.

## Speed
| Tier | Who | Triangles in view | Shadows | Pixels |
| --- | --- | --- | --- | --- |
| Low | weak Chromebooks, phones | 150,000 | one soft disc under each figure | 0.75 to 1 |
| Middle | school laptops | 350,000 | 1024 map | 1 to 1.3 |
| High | anything faster | 700,000 | 2048 map | up to 1.6 |

It starts at Middle, measures itself, and moves down or up. Target: 30 frames a second or better on a school laptop.
Sculpting runs in the background and is kept in the browser, so only the first visit waits; the island shows within 5
seconds even then. A device without WebGL gets a friendly page with links to the arcade and the 2D Wardrobe.

## Access and safety
- Arrow keys or WASD, tap to walk, or a list of places to go straight to: nobody needs to steer to do the maths.
- Every question, rule and result is also real text on the page, for screen readers and Read to me.
- Reduced motion: no camera flights, still water and grass, and the level-up as a picture.
- Explorers are made up and labelled "Explorer". Nothing a student types is shown to anyone.
- Sound starts off until a tap, with a button to mute it.

## Release
Built behind `world.html?try`, with nothing linking to it. The teacher tries it on a school laptop. Links on the front page
and in the arcade go in after that, with the teacher's OK.

## Approaches considered
1. **Our own small 3D world on the Three.js copy the arcade already ships (chosen).** One look, one avatar, no new
   service, and it works from GitHub Pages.
2. A game engine such as Unity or Godot in the browser: large downloads, slow starts on Chromebooks, and the avatar and
   results would need a second copy.
3. A 2D illustrated map: fastest, but not the world the teacher asked for.

## My calls
The two activities' level ladders, 24 sculpted hats, puffing the rest, `g60`, no coins for stars, and six explorers.
