# Tag team teamwork: plan

**Goal:** partners who need each other. **Spec:** docs/superpowers/specs/2026-12-22-tag-teamwork-design.md
**Log entries (student's own log):** `['tag', at]`, `['tt', at]`, `['tq', k, step, ok, at]` (step 1 first half, 2 second
half, 3 block; tries allowed), `['call', id, at]` (id in | help | nice). Bot plans: `['tqd', k, ok, after]`.

1. **Rules** (`fighters/team.js` + tests): combos, split question, blocks, calls, assisted tags, teamwork counts,
   `teamQuestion`, `blockQuestion`, `bestTeamwork`. Tune by simulation.
2. **Stage** (`fighters/rig.js` + tests): the leap-in, the assisted tag's hit, speech bubbles; the director plays them.
3. **Phone** (`fighters/ui.js`, `fighters/play.js`, `fighters/fighters.css`): question cards for each role, call buttons,
   the Tag button that answers a call, results line, how-to card.
4. **Board** (`fighters/host.js`, `fighters/host.css`): ticker lines, best teamwork, the final's question text.
5. **Check:** unit tests, full Tag team games, 390 px and board screenshots, review.

**Review focus:** a partner who leaves mid-question; both partners' answers arriving late or out of order; a reload
mid-question; Bob as a partner; a knockout by combo; a question open at the bell.
