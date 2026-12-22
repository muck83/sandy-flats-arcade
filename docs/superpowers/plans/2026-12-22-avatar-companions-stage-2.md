# Avatar companions, stage 2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Every pet becomes a companion that wraps, perches, climbs, prowls, strolls or floats around its avatar, with the first twelve newly drawn.

**Architecture:** A new file, `sfa-companions.js`, holds the families, their movement and the drawings. `svg()` in `sfa-avatar.js` asks it for two layers, behind and in front of the avatar, at a still moment. `SFA_COMPANIONS.live(svg)` then moves one large avatar's companion. Without the file, a pet is the emoji by the feet, as before.

**Spec:** `docs/superpowers/specs/2026-12-22-avatar-moods-design.md`, "Companions (stage 2)". The approved sample is `docs/superpowers/specs/2026-12-22-avatar-moods/companions.js`.

## Global Constraints

- Pets keep their names, prices, places in the list and dyes. The look code does not change.
- Original animals. No wording from the books that inspired them. Student-facing name: "Companion".
- A companion never covers the eyes or mouth: nothing in front of the box x 30 to 90, y 62 to 122 (fierce mouths reach 122).
- It takes the avatar's mood. When the avatar is tapped it joins in; tapped itself, it does its own trick.
- A bigger move every 8 to 15 seconds, at random times. Nothing moves with reduced motion, on a hidden page or off screen.
- Full behaviour only in the Wardrobe, front page card and reveal. Lists and games on the page: the pose and one light CSS movement. Canvas games: a still pose. The pose fits the avatar's usual frame (x -20 to 140, y -24 to 160).
- Light avatars with a companion hold 60 frames a second, 30 at 110 px.
- No screenshots in the repo. British spelling, no em dashes in student-facing text.

## Decisions the sample did not need

- **Room.** Right side taken: an extra in slot `hand`. Left side taken: slot `lhand`. Both: one of each. An item in slot `held` sits low in front, so it takes both sides from Wrap (a coil would cover it) and none from the others. With one side free, Wrap (its head), Perch and Climb stay on it. With none, they sit by the feet; the snake and dragon lie in a coil there.
- **Moving with the avatar.** Wrap, Perch and Climb sit inside the group that dances (`avps`), so they stay on during a move. Prowl, Stroll and Float are outside it. The dancing group gets an invisible frame, so a flying owl does not shift the point it turns about.
- **Turning** the avatar moves both companion layers together, so a coil never comes apart.

## Review Focus

1. A dancing avatar (Jump for joy, Moonwalk, Spin) with a snake or owl: it stays on. (Task 1)
2. Both hands full, or a guitar: no companion on top of the item. (Task 1)
3. The page redraws while a companion is flying: no jump, no second loop running. (Task 3)
4. A dyed pet stays dyed while it moves. (Task 1)
5. A page or an old cached page without `sfa-companions.js` still shows the pet. (Task 1)

### Task 1: Families, places and light poses for all 71

**Files:** Create `sfa-companions.js`, `tests/avatar/companion.test.js`. Modify `sfa-avatar.js` (`pet`, `svg`), `tests/avatar/load.js`, `tools/avatar/sheet.html`.

**Interfaces:** `SFA_COMPANIONS.family(i) -> 'wrap'|'perch'|'climb'|'prowl'|'stroll'|'float'`; `SFA_COMPANIONS.make({ i, e, v, room }) -> { fam, on, draw(t) -> [behind, front], at(t) -> { x, y, r, front }, go(t), join(t) }`, where `room` is `{ l, r }`, `on` says it belongs in the dancing group, and `at` is the circle it fills (for tests).

- [ ] Tests: every pet but "No pet" has exactly one family, matching the spec's table; for every pet, mood and room, over 90 simulated seconds with moves, no front circle touches the face box, and the still pose stays in the frame; a taken side is never used; `svg()` without the file draws the emoji by the feet; dye filter present; ids unique; light has no lighting.
- [ ] Movement for the six families, with emoji skins. Commit.

### Task 2: The twelve drawings

**Files:** Modify `sfa-companions.js`.

Snake and Dragon (wrap); Owl, Falcon, Butterfly (perch); Monkey, Lizard (climb); Kitten, Fox cub, Wolf pup (prowl); Octopus, Ghost buddy (float). Snake, Owl and Fox cub follow the sample. Each has three moods, tellable apart at 150 px.

- [ ] Tests: the twelve draw no emoji; each differs between moods; the other 59 do draw their emoji.
- [ ] Contact sheets by eye: all twelve in three moods, with a tall hat, cape, wings and a held item. Commit.

### Task 3: Alive in the big views

**Files:** Modify `sfa-companions.js`, `sfa-avatar-play.js`, `sfa-quests.js`, `sfa-wardrobe.js` (tab name), every page that loads `sfa-avatar.js`, `SETUP.md`, `tools/avatar/check.js`. Create `tools/avatar/check-companions.js`.

**Interfaces:** `SFA_COMPANIONS.live(svgEl) -> { join(), trick(), stop() } | null`. A new svg for the same companion carries on from where the last one was.

- [ ] Browser checks: it moves in the Wardrobe and on the front page; a tap on the avatar makes both react; a tap on the companion makes only it react; with a redraw it carries on, and only one loop runs; it stops when off screen and with reduced motion; nothing moves by script in shop pictures.
- [ ] Speed check with a companion on all 30. New version numbers. All suites. Fresh review of the whole branch. Commit.
