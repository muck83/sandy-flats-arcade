# Integer Fighters: Path to Glory (design)

Approved by the teacher on 15 December 2026 ("that sounds right, 7 fights, run with it").

## Intent

A single-player mode for Integer Fighters. A student fights a series of seven opponents, ending with a Champion. Each fight's questions are harder than the one before. Winning the whole path should feel like a real accomplishment. Beating a boss unlocks that boss as a fighter the student can choose everywhere else in the game.

It sits beside practice (`fighters.html?practice`), which already runs a fight against Bob Loop on one device, with no network.

## Goals

- A 7-fight path on the Unit 3 Functions content, with a clear map, a "Boss" title card before each boss and a big finish.
- Questions get harder fight by fight, from Unit 3 level 1 to level 4 (Deep) for the Champion.
- Three lives for the whole run. A badge for finishing: Gold (no lives lost), Silver (one lost), Bronze (two lost).
- Six new boss characters. Unlocks: beating a boss makes that boss choosable in practice, Path to Glory and the live class game.

## Non-goals

- No leaderboard and no time limit on the whole run. It is a personal achievement, not a race against classmates.
- No changes to the live class game's rules or the board. The live game only changes which fighters a student may pick.
- Tag team mode is separate work and comes later.

## Anti-goals (a failure even if it works)

- A Champion most students can never beat. A good Grade 8 student should win about half the time on a first try.
- A boss that wins by different rules: more health, more damage or hidden advantages. Bosses get tougher only by answering faster and making fewer mistakes.
- Students losing unlocks or badges they earned, or a run they are in the middle of, by reloading.
- Frightening or harsh content. The same tone as the rest of the game.

## The path

| Fight | Opponent | Questions | Boss strength |
|---|---|---|---|
| 1 | Bob Loop | Level 1 | as practice Bob |
| 2 | Dusty Gale, the Dust Devil (new) | Level 1 | quicker, fewer mistakes |
| 3 | Juno Spark, the Neon Flicker (new) | Level 2 | as fight 1's strength |
| 4 | Cass Quarry, the Rockbreaker (new) | Level 2 | quicker, fewer mistakes |
| 5 | Otto Mirage, the Heat Haze (new) | Level 3 | as fight 1's strength |
| 6 | Tex Anvil, the Ironworker (new) | Level 3 | quicker, fewer mistakes |
| 7 | Nova Crown, the Champion (new) | Level 4 (Deep) | quickest, fewest mistakes |

- Teacher's ruling (15 Dec): the bosses are **new characters**, not existing roster fighters. All eight existing fighters stay available to everyone, as now.
- Beating a boss unlocks that boss as a playable fighter. Beating fight 1 unlocks Bob Loop as a playable fighter.
- The six new bosses are original characters built in the existing rig and roster format (`fighters/roster.js`): their own colours, build, face, idle, moves and a named special, plus one boss look detail each (Dusty: a long scarf; Juno: glowing gloves; Cass: stone gauntlets; Otto: a shimmer afterimage on specials; Tex: a leather apron and heavy boots; Nova: a short cape and a gold belt). Mixed genders and skin tones, readable at board size, same tone as the cast. Names above are the controller's call; the builder may adjust looks within the rig's means.
- Bosses fight by the same rules as everyone: their builds and moves use the same budgets as roster fighters of their weight class.
- Boss strength comes from the existing bot answer plan (`F.botPlan` in `fighters/logic.js`): answer time and wrong-answer rate. Builder's call on exact values, tuned so a student answering correctly in about 60 to 70 percent of the question time wins fight 7 about half the time. Tests pin the tuning.

## The questions: Unit 3, Functions (teacher's content, 15 Dec)

The path uses the Unit 3 Check content (Unit 3 Part 1, Functions, Criterion C1): three success criteria, ten skills, four levels (1 Foundation, 2 Emerging, 3 Developed, 4 Deep). Questions come from the Unit 3 Review's own question makers, through the Unit 3 Check's `CU3.make(skill, level, seed)` (`check-u3.js`, `review-u3.js`), the same way Lane Clash already adapts them for a battle (`clash-u3.js`).

- SC1 Identify functions: f1 ordered pairs and tables, f2 mappings and graphs, f3 context and missing values.
- SC2 Evaluate f(x): e1 from a rule, e2 from a table or graph, e3 find x when f(x) = a value, e4 notation in context.
- SC3 Domain and range: d1 interval notation, d2 from a graph, d3 real-world situation.

**Fast-paced, as the teacher asked:** every question is one quick idea, answered in seconds.
- Two answer forms only: a typed whole number (on the existing pad), or tap one of 2 to 4 options (big buttons; keys 1 to 4 also work).
- A Check question with several parts becomes one quick question per part, as Lane Clash does: interval notation and lists become tap-one options (the right answer, the other box's answer, the same numbers with brackets wrong).
- Typed answers are whole numbers between −20 and 20. Fraction answers appear only as tap-one options, and only at level 4. Fraction inputs such as f(½) are allowed from level 3, as in the Unit 3 Check (teacher's content: "f(½)-style inputs only from Developed").
- Left out: parts that need two numbers or have several right answers, long word contexts, and anything that needs a calculator. Lane Clash's hand-written concept bank (`clash-u3.js`, BANK) may be used too.
- Graphs and tables are shown on the question card, readable on a phone and on the board.
- Feedback on a wrong answer uses the Check's own explanation, kept to one short line, aimed at the common traps (repeated outputs, brackets for negative inputs, input or output, interval brackets).

| Fights | Unit 3 level |
|---|---|
| 1 and 2 | 1 Foundation |
| 3 and 4 | 2 Emerging |
| 5 and 6 | 3 Developed |
| 7 (Champion) | 4 Deep |

Each fight mixes skills across all three success criteria. Answer time per question depends on the level and the answer form (tap-one is quicker than typed, graphs a little longer); exact times are the builder's call, between 5 and 12 seconds.

The path is Unit 3 Functions only. The Integers and Functions packs stay in practice and the live game; an Integers path can come later.

## Lives, retries and badges

- A run starts with 3 lives, shown as hearts on the map.
- Losing a fight, or a draw, costs a life. The student then fights the same opponent again.
- Losing the last life ends the run. The next run starts from fight 1 with 3 lives.
- Beating fight 7 finishes the run and earns the Path to Glory badge: Gold, Silver or Bronze by lives lost. A better badge replaces a worse one; a worse one never replaces a better one.
- Unlocks stay unlocked even if the run is lost.

## What the student sees

1. **Start:** a "Path to Glory" button on the practice setup screen and on the home page's Fighters card, next to "Practise against Bob". It opens `fighters.html?glory`.
2. **Path screen:** pick a fighter (the eight fighters and any unlocked bosses; locked bosses show as silhouettes). The map shows the seven fights, which are beaten, the next one, the hearts left and any badges earned.
3. **Before each boss:** a title card with the boss's name, "Boss" (or "Champion") and the fight number.
4. **The fight:** the same fight screen and rules as practice.
5. **After a fight:** won: "Dusty Gale unlocked!" when that is new, then back to the map. Lost: a heart breaks, then back to the map, or "Run over" when the last life is gone.
6. **Finish:** a full victory scene with the fighter, the badge and "Path to Glory: Functions, Gold".

British spelling, no em dashes in student-facing text.

## Saving

- The run in progress, unlocks and badges are saved on the device (localStorage), so closing the tab keeps the student's place.
- When the student is signed in, unlocks and badges are also saved in their arcade profile (`SFA.store`, key `g99`, as practice XP is), so they follow the student to another device. Merging device and profile takes the union of unlocks and the better badge.
- Whether the teacher dashboard can show badges is to be checked during planning. Showing them there is wanted if the existing report can carry them, and not required otherwise.

## Unlocks in the rest of the game

- The eight existing fighters are always available, as now.
- Practice, Path to Glory and the live class game's fighter pickers also show the bosses: unlocked ones are choosable; locked ones show as silhouettes with "Beat them on the Path to Glory".
- In live games the board's bot opponent stays Bob as now.

## Constraints

- Works on school Chromebooks and phones and looks good projected.
- Display and flow only around the existing fight engine: fights still come from `F.simulate` and the director, unchanged.
- The repository is public: no student data in it.
- Tests in `fighters/test/` run with `node --test fighters/test/*.test.js showdown/test/*.test.js`.

## Approaches

1. **A new mode in the practice page (chosen).** `?glory` on `fighters.html`, reusing practice's fight code with a path, lives and boss plans around it. Cheapest and keeps one fight engine.
2. **A separate page.** Cleaner separation but duplicates the setup and fight screens.
3. **Extend practice's level ladder.** Practice already moves up and down levels; turning it into the path would change practice for everyone and has no clear finish.

## Left to the builder

- Exact boss timing and mistake rates (within the tuning goal above).
- The Unit 3 adapter details (which parts to keep, answer times), within the rules above.
- The map and title card layout, in the game's existing style.

## Calls settled after the builder check (controller's calls)

- **Builds:** new bosses stay within the existing weight range (no lighter than Tansy, no heavier than Rhonda), so the roster's "hits land" tests hold. Tex and Cass sit at the heavy end, Dusty at the light end.
- **Roster flags:** bosses carry `boss: true`. Bob counts as the fight 1 boss for unlocking: he becomes playable once unlocked, and the live game's bot stays Bob through an explicit key, not the `cpu` filter. Roster tests are updated for the new count.
- **Storage:** localStorage key `ff.glory` (unlocks, badges, run in progress), plus a `glory` field in the `g99` profile when signed in. Merge: union of unlocks, better badge; the run in progress stays per device.
- **Live game:** locked bosses can't be picked; any boss already in a room still renders. No migration.
- **Reload mid-fight:** restarts that fight at no cost, with a new seed. A life is lost only when a fight finishes as a loss or draw.
- **Teacher dashboard:** badges go into the existing report's `specials` list, as "Path to Glory: Functions, Gold". If that doesn't show cleanly, skip it and say so.
- **Draws:** use the engine's existing result as is.
- **Boss strength:** `F.botPlan` gets an optional options argument (speed factor, wrong rate) whose default is today's behaviour, so live games and practice don't change.
- **Playing as the boss you face:** a mirror match with the boss's alternate colours.
- **Art references:** `docs/integer-fighters/character-brief.md` and `roster.md`; a new roster.md section describes the six bosses.
- **Home page:** the Fighters card in `index.html` (`#fjFeat`) gets a Path to Glory link.
