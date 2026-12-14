# Equation Showdown: design

A head-to-head tournament for solving linear equations, played live in class. The game's name is my call (Claude) and can change.

## Intent

The teacher wants students to practise choosing the next step to solve an equation, under a bit of game pressure. Two students get the same equation. Each picks the next step, watches it happen on the balance scale, and picks again until x is found. Speed and accuracy score points. Over several rounds, winners meet winners and the rest meet each other, so most matches stay close.

## Goals

- Kahoot-style start: the teacher opens a host screen showing a game PIN; students type the PIN to join.
- Each student plays as their own arcade avatar.
- Every chosen step is animated on the balance scale, with the written line of working beside it.
- Points for accuracy and speed. Winners play winners, losers play losers, for a number of rounds the teacher sets.
- Live: students see their opponent's progress as it happens; the class screen shows every match.

## Non-goals

- Typing steps or answers. Students choose from offered moves.
- Inequalities, systems, or non-linear equations.
- A standing leaderboard across games. Each tournament stands alone.

## Anti-goals (a failure even if it works)

- Student data held in Firebase beyond the game. Their arcade data (avatars, coins, progress) stays in the Google Sheet and is never moved or changed by Firebase.
- A student stuck on a step with nothing to do. A wrong choice always leads on.
- Network lag deciding who wins.

## Constraints

- Static site on GitHub Pages (this repository is public: no student data committed).
- Firebase free plan (Spark): Realtime Database, anonymous sign-in. 100 simultaneous connections is plenty for one class.
- Student-facing text: British spelling, plain short sentences, no em dashes.
- Reuse the arcade's own pieces: `sfa-algebra.js` (balance scale, `next`, `apply`, `parseEq`), `sfa-avatar.js` (avatar art and looks), `sfa-sync.js` / `sfa-account.js` (sign-in), the teacher PIN in `config.js`.

## Approaches considered

1. **The Google Sheet backend (Apps Script), like the other live games.** No new service; 2 to 3 second lag.
2. **Firebase Realtime Database.** Instant updates, free plan, a one-time setup in the teacher's Google account. **Chosen by the teacher**, for the live back-and-forth, on the condition that students keep their original data. They do: Firebase holds only the running game.
3. **Device-to-device (WebRTC) with the host as hub.** Rejected: school Wi-Fi often blocks it, and it still needs an outside service.

## What the teacher and students see

### Host screen (`showdown.html?host`, on the board)

- Asks for the teacher PIN (as the arcade's teacher pages do).
- Settings: number of rounds (1 to 8, default 3), equations per match (default 3), level (one-step, two-step, x on both sides, brackets, mixed; default two-step).
- Creates a game with a 6-digit PIN and shows the PIN and the page address large, with a QR code.
- Lobby: avatars appear as students join. Start begins round 1.
- During a round: every match as a card (two avatars, live step progress, points). A round ends when every match is done, or the teacher presses End round.
- Between rounds: standings (wins, then points), the next pairings, Next round.
- End: podium for the top three, then the full standings. Ending the game deletes it from Firebase.

### Student page (`showdown.html`, on each device)

- Join: type the PIN. If the student is signed in to the arcade on this device, their name and avatar come with them. If not, they sign in with their code (the existing arcade sign-in) to bring their avatar. Only the first name and last initial are shown in the game.
- Waiting: their avatar in the lobby until the round starts.
- A match: both avatars at the top, each with a progress bar and points. Below, the equation on the balance scale and the lines of working so far. Three or four moves to choose from, for example "Subtract 3 from both sides", "Divide both sides by 2", "Subtract 3 from the left only".
  - Right choice: the scale animates the move, the new line of working appears, points pop up, the next choice is offered.
  - Wrong choice: a short hint ("That only changes one side, so it's no longer balanced."), a 3 second lock, then the right move plays anyway, so the student keeps going.
  - Solved (x = number): a check that substitutes back, then the next equation.
- After a match: win or loss, points, then "Waiting for the next round" with the student's place in the standings.

## Rules

- **Equations:** both players in a match get the same equations, generated from a seed the host stores for that match. Integer answers. Levels as above; "mixed" moves up a level each equation.
- **Moves offered:** the right move comes from `SFA_ALG.next`. Distractors: the inverse used wrongly (add instead of subtract), the right operation on one side only, dividing before undoing the constant, and the wrong number. Three or four choices, shuffled. Where more than one move is right (e.g. subtract x or subtract 2x first), every right move counts.
- **Scoring:** a right step earns 100 plus a speed bonus of up to 50, falling to 0 over 10 seconds, timed on the student's own device. A wrong choice earns 0 for that step. An equation solved with no wrong choices earns 100 more.
- **Winning a match:** most points after the set number of equations. A tie goes to the shorter total time.
- **Pairing:** round 1 is random. Later rounds sort by wins, then points, and pair neighbours, avoiding rematches where possible. An odd student out plays Balance Bot, a bot that answers at a steady pace and makes an occasional mistake.
- **Joining late:** a student who joins mid-round waits and enters the next round's pairing with 0 wins.
- **Disconnects:** a player who drops out keeps their progress; if they don't return, the match ends when the other player finishes, and points decide it.

## Data

- **Firebase (only while the game runs):** `rooms/<PIN>` holds the host's id, created time, settings, phase and round, `players/<id>` (display name, avatar look, wins, points), `matches/<round>` (pairs and seeds) and `progress/<round>/<id>` (equation, step, points, time). Rules (in `showdown/database.rules.json`): nobody can list games; reading needs the PIN; only the host writes the room; each student writes only their own player entry and progress; any game older than a day can be deleted. The host deletes the game when it ends and clears old games when it creates one.
- **The Google Sheet (unchanged):** a signed-in student's device adds class-game XP for the tournament the same way Sumo Graphing does (`hero.add`-style XP, so it turns into coins). Nothing else is written.
- **Config:** the public `firebaseConfig` goes in `config.js` as `SFA_CONFIG.firebase`. Without it, the page says the game isn't set up yet.

## Files (my call)

- `showdown.html`, `showdown.js`, `showdown.css`: the student and host pages in one page, switched by `?host`.
- `showdown/database.rules.json`: the Firebase rules, kept here as the record.
- Firebase JS SDK (compat build) loaded from Google's CDN at a pinned version.
- A link from the teacher hub (`teacher.html`).

## Left to the builder

- Exact animation timing and sounds (match the balance scale's existing feel).
- The distractor wording per move type.
- Balance Bot's pace by level.
- Layout on phones (the scale scales down; the moves become full-width buttons).
