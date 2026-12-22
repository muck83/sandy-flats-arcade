# Integer Fighters: 3D look and a truly different cast (design)

Approved by the teacher on 22 December 2026: "the 3d visuals look great, we need each character to be more unique
(think how different street fighter or mortal combat charcters are), we need their moves to be unique as well", then
"Build all 15" to the table below.

## Intent
A student knows each fighter from its shadow alone, and picks one because of what it can do. The maths still decides
every fight. All characters, names, art and moves are original.

## What each fighter becomes
| Fighter | Body | Fights with |
|---|---|---|
| kes | wiry, folding kite wings | glides, dives, wind gusts |
| tansy | hare legs, huge feet, parcel bag | kicks only: bounding stomps, parcels kicked like footballs |
| pip | tiny, giant headphones, two floating speakers | sound rings, bass drops |
| bea | swimmer's build, water flowing round her arms | long water whips, surfing in on a wave |
| vee | square and stocky, giant paintbrush | paints shields that catch hits and fling them back |
| rho | small body, enormous machine arms | grabs, lifts, ground slams |
| bram | a true lion, big mane, runs on all fours | pounces, a roar you can see |
| moss | a real tortoise, low and wide | hides in the shell, spins, ricochets |
| bob | clock-face robot on one wheel | telescopic clock-hand arms that tick, then strike |
| dusty | a whirlwind from the waist down | spins through opponents, throws sand |
| juno | glowing neon tubes | blinks out, reappears behind, zaps |
| cass | boulder shoulders, stone arms | raises rock pillars, rolls boulders |
| otto | very tall and thin, long robe | mirage doubles: which one is real? |
| tex | broad ironworker, an anvil on a chain | swings and drops the anvil, throws sparks |
| nova | caped champion, floating crown | borrows one move from each boss, then a golden finish |

Each also has its own stance, walk, way of being hit, knockout fall, win pose and full-screen special. Names, main
colours and special names stay.

## The 3D look
Every body part carries a surface direction, so one light (the sunset) shades it round, catches its edges and throws
its shadow along the sand. The arena is drawn in layers that move by distance, with sand in true perspective. Hits and
shots light the fighters. The camera pushes in on specials.

## Constraints
- Equal strength: damage from `logic.js` only. Move times, reach and the number of contacts stay as they are now for
  each weight class; chains keep four contacts; specials knock down once.
- No blood, blades or guns. Nothing copied from an existing game. British spelling, no em dashes in student text.
- Works on school Chromebooks and phones, and reads on a projector. Reduced motion still works.
- Slow devices: chunky pixels by default, fine pixels only on a device that has proved fast, and effects switch off by
  themselves when frames drop. A simulated slow device (6x slowdown) should stay at 25 frames a second or better.

## Approaches
1. **Light on the drawn fighters, one art file for each (chosen).** The skeleton still moves everyone and decides
   where hits land; each fighter's own file draws a body, tools and effects on it.
2. Full 3D models. Heaviest on Chromebooks, and every move would be rebuilt. Rejected.
3. Pre-made pictures. Large downloads, and new moves mean new pictures. Rejected.

## Anti-goals
A fighter who wins more. Two fighters with the same outline. A tool that hides what hit. A stage that lags.

## My calls
- Tools that stretch (whips, clock hands, the anvil chain) hit wherever the defender stands, as shots do.
- All 15 go live together, after the teacher has tried a preview page.
