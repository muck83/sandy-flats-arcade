# The Undercroft: a dungeon under the island (design)

Status: for approval. Asked for by the teacher on 23 December 2026: "build a dungeon crawler underneath the world that
functions like a proper dungeon crawler, if you die you lose your stuff". Part of the explorer's world
(`2026-12-23-world-explorer-design.md`), with secret entrances.

## Intent
A student stands at a dark stair with a full pack and four hearts left, and has to decide: bank it, or one more floor?

## A proper dungeon crawler
- **Turn by turn.** You move one square, then everything else moves one square. There is time to think, and no reflexes.
- **A new dungeon every time.** Floors are made from a seed: rooms, corridors, doors, keys, traps, secret walls, shops.
- **You see only what your lamp reaches.** The map fills in as you go.
- **A pack with limited room.** Weapons, armour, lamps, potions, scrolls and odd things nobody has named yet.
- **Monsters that behave differently:** some chase, some guard, some flee with your loot, some only move when you do.
- **25 floors in five regions, with a boss on every fifth.** Below that it goes on for as long as you last.

## The maths is how you fight
The floor is a coordinate grid, and what you carry acts on it. You choose the numbers, and the blow goes exactly where
your numbers say. A miss is not "wrong": it hits the wall you aimed at, and costs you the turn.

| You carry | What it does | The maths |
| --- | --- | --- |
| Line lance | strikes every square on the line you set | slope and y = mx + b |
| Ring bomb | hits everything at an exact distance | Pythagoras |
| Mirror shield | sends a shot back across a line | reflections |
| Shift boots | jump by a vector you write | translations |
| Scale hammer | grows or shrinks a thing | scale factor |
| Balance blade | cuts armour that is an equation | solving equations |
| Twin lanterns | open the door where two lines cross | systems |
| Odds dice | show the chance before you risk it | probability |

Two monsters on one line are one good lance blow. That is the tactics, and it is also the lesson. The next region asks for
harder numbers, and a student's warm-up level sets where the first region starts.

## A secret
The teacher asked for this: "make the entrances to the dungeon crawler secret, like make it so they think that I don't even
know about it."
- **Nothing admits it exists.** It is not on the map, the Places list, the quests, the front page or the shop, and the
  world's characters change the subject. Its prizes appear in the Wardrobe only for a student who has won them.
- **Several entrances, none marked.** Each is found by noticing something and working it out. They differ in kind, so
  one friend's tip doesn't spoil them all, and no student is stuck if they miss one.
- **The story keeps the secret.** Old notes inside belong to a miner who "never told Mr. Crowell". That is the game talking.
  No message pretends to come from the real teacher, and nothing asks a student to hide anything from an adult.
- **The teacher really does know.** A private page lists every entrance and what is inside, shows who has found it, and
  switches it off for a lesson or for good. On reports it appears under a dull name, so a shared screen gives nothing away.
- **This repository is public.** The list of entrances is never written here, and the code stores each one scrambled. A
  determined student who reads code could still learn that a dungeon exists.

## Dying
- **You lose everything you are carrying from that run:** weapons, armour, potions, loot, and your place in the dungeon.
- **You keep** what you banked, what you wear from the Wardrobe, your coins and XP, and what you know: the monster book,
  the map of each region's rules, and any prize already won.
- **Banking:** a lift at every third floor takes loot up. It costs you nothing but your nerve, because it ends the run.
- **Where you fell is marked.** Next time, one chance to find your old pack on that floor. Die before you reach it, and it
  is gone.
- **Fair deaths only.** Every danger can be seen before it acts, and the end screen shows what happened and what would have
  worked.
- **School is not a monster.** Every turn is saved. If the bell rings, the battery dies or the page closes, you carry on
  from the same square. Only the dungeon can take your pack.

## What you win
- **Loot** is found by chance and is for the dungeon. It is never sold for money or coins, and coins can't buy it.
- **Prizes** are certain: the first time you beat each boss you earn a look nobody can buy, and 5 coins and 25 XP for each
  new floor, once each, like any arcade level.
- **Trophies** from the deepest floor you reached stand in your home on the island. Students see their own record, not a
  class ranking.

## Anti-goals
- A question box in front of a door. If the numbers don't change what happens in the room, it doesn't belong here.
- A student who dies on floor 1 five times and learns nothing. After two early deaths an old miner offers to walk along.
- Losing anything a student paid coins for.
- Blood, gore or real weapons. Monsters are made of sand, glass, rust and shadow, and fall apart into it.
- A run that can't be left. Floors take 5 to 8 minutes.

## How long it lasts
A first trip through 25 floors is about three hours. With the deaths that a real dungeon brings, expect eight or more. It
is extra to the 27 hours above ground, and an estimate until students are timed.

## Approaches considered
1. **Turn by turn on a grid (chosen).** The most like the classic dungeon games, time to think, light on a laptop, and the
   coordinate plane is the floor itself.
2. Real-time fighting. More exciting to watch, but it rewards fast fingers, and thinking gets you hit.
3. Cards or menus. Quick to build, but there is no dungeon to explore.

## Order
First the top region, floors 1 to 5 and its boss, with the lance, bomb, boots and blade, six monsters, dying and banking.
One generator makes every later floor, so this small part already plays for hours.

## My calls
The name, turn-by-turn, the eight tools, a lift every third floor, one chance at your old pack, no class ranking.
