# Integer Fighters in 3D: all 15 fighters

Asked for by the teacher on 22 December 2026, after playing the Kes against Nova sample: "Build all 15 in 3D", "hide the math, have the fighters fight and the correct answers influence the fight", "work on the moves being unique for each fighter and each fighter having three unique special moves", "keep working until every fighter is done". Students play on MacBooks.

- **Every fighter** has a sculpted body, a stance, two light attacks, a heavy and three specials of their own. `fighters/three/AUTHORING.md` is the standard, and `fighters/three/tools/check.js` tests it.
- **No maths in the arena.** Questions stay in the panel.
- **The fight never stops.** The fighters spar by themselves, guarded, with nobody hurt. A right answer makes your fighter's next attack land; a wrong answer lets the other one land. Three right in a row is a special, and the three specials take turns.
- **Equal strength.** Damage is set by the kit (light 9, heavy 16, special 30), never by a fighter.
- **Not on the live site** until the teacher says so. The sample page is private.

Approaches: real-time 3D with sculpted meshes (chosen, tried in the sample); pre-drawn video of 3D fighters (cannot react, very large files); bought or generated models (would not be these characters).
