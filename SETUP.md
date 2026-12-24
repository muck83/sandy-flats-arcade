# Sandy Flats Arcade: results setup (one time, about 10 minutes)

Do all of this signed in to your **aisr.org** Google account, not a personal one. When you're done, send Claude the two values from steps 5 and 6. Neither one is a secret.

## 1. Make the results Sheet
1. Create a new Google Sheet called **Sandy Flats Arcade Results**.
2. Open **Extensions → Apps Script**.
3. Delete what's in `Code.gs`, paste in everything from [backend/Code.gs](backend/Code.gs), then press Save.

## 2. Create the tabs and your teacher key
1. In the Apps Script toolbar, choose the function **setup**, then press **Run**.
2. Allow the permissions it asks for. It only touches this one Sheet.
3. Open **Execution log** and copy the **Teacher key**. You'll type it once on the Class Results page. Keep it private, because anyone who has it can see every result.

## 3. Add your students
In the Sheet's new **Roster** tab, add one row per student:

| sid | name | class | email | code |
|---|---|---|---|---|
| S014 | Aisha … | 8A | aisha…@aisr.org | *(leave blank)* |

- **sid:** use the same ID your student dashboard and QR handouts use. Results can then be matched to the dashboard later.
- **email:** this must be the student's exact school Google address. Students who aren't on the Roster can't sign in.

## 4. Script settings
In Apps Script, go to **Project Settings (⚙) → Script properties**. `setup` already created these; check that each one has the value below and edit any that don't:

| Property | Value |
|---|---|
| AUTH_MODE | `google` (an older copy of the script set this to `code`: change it, or every student sign-in fails) |
| DOMAIN | `aisr.org` |
| CLIENT_ID | the Client ID from step 6. Come back and paste it in once you've made it. |

## 5. Publish the script
1. Go to **Deploy → New deployment → Web app**.
2. Set **Execute as** to **Me** and **Who has access** to **Anyone**.

   "Anyone" only lets the arcade reach the script. Students still have to prove they're an aisr.org account on your Roster, and the Sheet itself stays private.

   If **Anyone** isn't offered because your school admin blocks it, tell Claude. The fallback is to host the arcade inside the script itself.
3. Copy the **Web app URL** (it ends in `/exec`). **Send this to Claude.**

## 6. Create the Google sign-in key
1. Go to <https://console.cloud.google.com> and create a project called **Sandy Flats Arcade**.
2. Open **APIs & Services → OAuth consent screen**. Choose user type **Internal**, use app name **Sandy Flats Arcade**, add your email, and save.
3. Open **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Application type: **Web application**
   - Authorized JavaScript origins: `https://muck83.github.io`
4. Copy the **Client ID** (it ends in `.apps.googleusercontent.com`). **Send this to Claude.** Then paste it into the `CLIENT_ID` script property from step 4.

If Google Cloud says your school account can't create projects, tell Claude. Your IT admin may need to allow it, or we can switch to student codes.

## After setup
- **Students:** they go to the arcade link and press **Sign in with Google** on the front page. Their levels and certificates save as they play, follow them to any computer, and show on **My results**.
- **You:** open the arcade, press **For teachers**, then **Students → Class results**, and enter the teacher key. You'll see the whole class at a glance, filter by class, see the latest activity and download a CSV. The raw data is always in the Sheet too.
- **Updating the script later:** paste the new `Code.gs`, save, then use **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**. That keeps the same URL.
- **Editing the Roster:** the script remembers the roster for 5 minutes. After adding a student, wait 5 minutes, or run the function **clearRosterCache** once.

## Today's lesson (the teacher's Today page)
**One-time update:** paste the new `Code.gs` and publish a new version (see *Updating the script later* above). Until then everything else works, but lessons can't be set.

- **You:** press **For teachers**. On **Today**, pick a class, then **Move on to…** or choose a lesson and press **Set for Class…**. **All classes** sets every class at once; if a class also has its own setting, the newer one counts.
- **Start class** opens that lesson's slides. Below it you see who has done today's warm-up and the homework of the lesson before.
- **Students:** their **Today** page shows Warm-up, Today's lesson and Homework, in order. An open page picks up a new lesson within 20 seconds. The next day it is called *Your class's last lesson* until you set a new one.
- **With nothing set,** a student sees the next lesson after their own last progress.
- **Class games:** students type the PIN on **Today**; it finds the right game. Lane Clash, live lessons and Climb show there by themselves while they are on.
- **Try it first:** `teacher.html?demo` is a pretend class.

## Lesson slideshows (polls, typed answers, participation)

The slideshows (`lessons.html`) send students' answers to a new **Responses** tab, which is created the first time someone answers. They need the current `backend/Code.gs`:

1. In Apps Script, replace all of Code.gs with the new `backend/Code.gs` and save.
2. **Deploy > Manage deployments > Edit (pencil) > Version: New version > Deploy.** The web app URL stays the same.

Until then, the slides still work but answers stay on each student's computer and live mode is off.

- **You:** open `lessons.html?teach` (or **Lesson slideshows** on the teacher page). Open a lesson's **Console**, enter your teacher key, press **📺 Class screen** and share that window. Press **Go live** so students' devices follow your slides. "Keep everyone on my slide" (on by default) stops students moving ahead or back while you are live.
- **Students:** open `lessons.html` (or the link from **Copy student link**) and sign in on the second slide.
- **Participation:** `participation.html` shows every student's answers per lesson, with a CSV download.

## Climb: the linear functions check-in

Climb (`climb.html`) is a 12-minute adaptive check-in on the linear functions unit, run live from `climb-teacher.html`. Students sign in with the same student code as the arcade. It needs the current `backend/Code.gs`:

1. In Apps Script, replace all of Code.gs with the new `backend/Code.gs` and save.
2. **Deploy > Manage deployments > Edit (pencil) > Version: New version > Deploy.** The web app URL stays the same.

The **Climb** and **ClimbLog** tabs are created the first time a student saves. Until the script is updated, `climb.html` says Climb isn't switched on yet.

- **You:** open **Climb check-in** on the teacher page (or `climb-teacher.html`) and enter your teacher key. Before class, pick the class and press **Open the waiting room**, then press **Start** when most students are in: everyone gets a 10-second countdown and the same 12 minutes. **Pause all** freezes every clock (fire drill); **End now** stops everyone. Set a **focus skill** to the previous lesson's skill; tick **Open it for everyone** to give students who haven't reached it guided items on it. The **Time** column sets 1.5× or 2× time for students with that accommodation.
- **Flags:** a red **Check** flag means a skill was solved very fast, right after leaving the page, or after being idle. Ask for one item live, then press **✓ counts** or **✗ back**. **Stuck groups** lists students who missed the twin after an explanation and a guided try, grouped by misconception. The **Item report** shows the most-missed question with its most common wrong answer, and **Project to the class** shows it with no names.
- **Students:** open `climb.html` (or **Climb** in the top bar; it shows a red **Climb is open** link while a session is open). Leaving the page during a question swaps it for a new one, but only after 10 seconds on another tab (or minimised), or 30 seconds with the page still showing but something else in focus (a notification, the on-screen keyboard). Shorter trips keep the question and are only counted; after a short tab switch the student sees "Stay on this page". 3 swaps in a session means nothing more that day counts toward Secure. (Change the times with swapHidden and swapBlur in climb/core.js.)
- **Try it without the Sheet:** `climb/dev/student.html` and `climb/dev/teacher.html` run against a pretend results script kept in your browser (student codes `AAAAAA`, `BBBBBB`, `CCCCCC`; teacher key `test`). Open them in two tabs. `climb/test.html` checks every question template.
- **The ladder:** all 23 skills (F1, F2, the unit's skills 1-19, extension skills 20-21, which open only after the core skills). Question types include drag-the-point, slider builds, card sorts and mapping arrows. Review items use these hands-on formats when a skill has one, and from session 4 every Secure streak includes the skill's hands-on question. Context words like *fare* and *call-out fee* have a tap-to-see meaning.
- **Pace** on the dashboard estimates how many more sessions each student needs for the core ladder, from their recent rate. Students never see it.

## One class, no links to click: Climb → lesson → game

1. **Before class:** on the Climb dashboard, pick the class, the focus skill and **Then: Lesson N** (the lesson you're teaching today), then press **Open the waiting room**. Students on the arcade's front page or the lessons page are taken into Climb by themselves after a 5-second countdown (they can press *Stay here*). Anywhere else they see a red **Climb is open** link.
2. **Start:** press **Start** when most are in. Everyone gets the same 12 minutes (more with 1.5×/2× time).
3. **Into the lesson:** press **End Climb → Lesson N**. Climb ends for everyone, the lesson's console opens and goes live, and every student's page moves into the lesson within a few seconds, signed in and following your slide. Students who finished earlier wait on their Climb summary ("Next: Lesson N … opens by itself") and move then too. If you go live on the lesson without ending Climb, students still answering keep going until their own time is up, then move on.
4. **Into the game:** in the lesson console open **End ▾** and press **End → everyone plays [game]**. The lesson ends and students' pages open that lesson's game, signed in. (**End live lesson**, in the same menu, ends it without moving anyone.)

## Student day (teacher)

`day.html` (📅 **Student day** in the teacher bar, or 📅 beside a name on Class Results and in the Climb dashboard) shows one student's day in one timeline: Climb questions (open any one to see the exact question they got), lesson answers and focus-watch flags, and game levels and certificates. Tick Climb, Lessons and Arcade to choose what to see; the strip of days marks which days have activity; ◀ ▶ move between students; **Print** gives a clean copy for a meeting. Climb now also shows on **My Results**, the front page's results strip and as a sortable **Climb** column on **Class Results**.

All of this needs the current `backend/Code.gs` deployed as a new version.

## Climb and NWEA MAP Growth

- **Four more skills** fill the gaps against MAP Growth's "Use Functions to Model Relationships": 22 Function notation f(x) (Film 5), 23 Domain and range (Film 16), 24 Graph a line from its equation and intercepts (Films 7 and 10), 25 When two functions are equal / systems (Films 11 and 14). 129 questions in all.
- **Every question is tagged with Common Core standards**, and the Climb dashboard has a **By MAP area and standard** table: share of the class with those skills secure, this week's answers and % right, and the RIT range NWEA's MAP-to-Khan Academy correlation lists for each standard. **Download by student and MAP area (CSV)** gives skills secure per MAP area for each student, to set beside their MAP goal scores. Climb's growth score is not a RIT.
- **Each question has its own clock** (60-150 seconds) from how much there is to read and do; 1.5x/2x time and "Almost got it" still apply.
- These need the current `backend/Code.gs` deployed as a new version (the script now accepts skill numbers up to 29). Use APPS-SCRIPT-UPDATE-PROMPT.txt.

## ✋ Ask Mr. Crowell (questions during Climb)

- **Students:** the **✋ Ask Mr. Crowell** button at the top of a question, explanation or guided try sends their screen to you with their name and an optional note ("What are you stuck on?"). They stay on the page, so the question doesn't swap. While their hand is up the question's own clock stops (for up to 3 minutes; the 12-minute session clock keeps going). They see your reply at the top of their screen and can press **Lower my hand**. An answer given after asking is marked *asked* and can't count as "tested out".
- **You:** questions appear at the top of the Climb dashboard, oldest first, numbered in the order they were sent (#1, #2, …), with a chime and the count in the tab title. Each shows the question rebuilt exactly as the student sees it, with what they'd entered or dragged so far, plus the answer and working. Send a quick reply (*I'm coming over*, …) or type one; **✓ Done** takes it off the queue and lowers their hand. **All questions today, in order** lists every question with who sent it, when, their note, the status (Waiting, Done, Hand lowered), your reply and how long it took; **Screen** reopens any of them.
- Every question is also saved in the **ClimbAsk** tab of the Sheet (created by itself). Needs the current `backend/Code.gs` deployed as a new version.

## 📝 The check-in before Climb, and the Climb's length

- **Pick a check-in** from the menu on the Climb dashboard before **Open the waiting room**:
  - **Check-in: Lesson N only:** 4-5 questions on that lesson's skills (Lessons 1-14 and 16; Lessons 15 and 17 have no Climb questions of their own).
  - **Check-in: Lessons 1-N mixed:** one question from each lesson up to N. Past 8 lessons it takes 8 lessons spread across them (always including the latest), so it still fits 5 minutes.
- **Climb length:** the **Climb: N min** menu (5-30 minutes, 12 by default) sets how long the Climb runs. The check-in's 5 minutes come on top. Both menus remember your last choice.
- **Students:** everyone gets the same questions with the same numbers (answer choices shuffled per student), a 5-minute clock (1.5×/2× time applies), **Save and go on** and **Skip this one**, and no right or wrong shown. Leaving the page doesn't swap the question here; it's noted. The Ask button is off during the check-in. When they finish, or time runs out, they go straight into their Climb.
- **You:** the check-in card at the top of the dashboard shows each question's lesson, skill, % right, the most common wrong answer and **Project**; **By student** shows ✓ ✗ – ⏱ per question with a score. Check-in answers don't move anyone on the ladder, are logged in ClimbLog with mode *quiz*, and show on Student day.
- Needs the current `backend/Code.gs` deployed as a new version.

## 👁 See a student's screen during Climb

Press 👁 beside any name on the Climb dashboard. It shows that student's screen: which screen they're on (waiting, check-in, question, explanation, guided try, summary), the question rebuilt exactly, what they've typed, picked or dragged so far, the time left on their clock and how often they've left the page. While it's open their page reports every 3 seconds (normally every 8), so it stays about 3 seconds behind. Close it to stop. Students don't see anything change. Needs the current `backend/Code.gs` deployed as a new version.

## 🧭 The lesson console at a glance

From top to bottom:

- **The status bar:** 🔴 Live and for how long, 👋 how many students are here, and ✓ how fresh the answers are (it turns amber if answers stop arriving). Then **Go live** or **📺 Class screen**, and a menu (**End ▾** when live, **More ▾** when not) with End live lesson, End → everyone plays the game, and Start fresh. Warnings (hidden answers, a class filter, Climb) appear here only when they matter.
- **A running game** (Big Board, Boss Raid, Lane Clash or fashion show) takes the top spot: time, score and its buttons. Its lists (who's where, teams, attacks, the exit-ticket results) are folded under **Details**; the Boss Raid's opens by itself when the raid ends.
- **📍 This slide:** how many answered (and how many right), Show results / Reveal / Peek, and **every student's answer with their name**, then who hasn't answered yet.
- **🎮 Games:** one row of tiles. The games that suit the slide are marked ⭐ suggested. Tap one for its options, a one-line summary (ⓘ How it works has the rest) and its Start button.
- **Folded away:** 👋 who's in, 🎲 Pick someone, AI-use alerts (red with a count when there are any), ⚙️ Settings and 🗺️ the lesson plan. The console remembers which ones you keep open on that computer.

## 🔠 The Big Board (an optional starter, any live lesson)

A class crossword that mixes hangman, Wheel of Fortune and a crossword. In the console's **🎮 Games** tray (suggested on the first slides) tap **🔠 Big Board**, then **Start the Big Board**: pick a theme (⚡ Pokémon, ⚽ Sport and football, 🎮 Games and food, 📐 Maths words: unit vocabulary such as intercept, rate of change and initial value, with student-friendly clues; 🦁 Animals, 🚀 Space, 🦸 Superheroes, 🍥 Anime, 🎵 Music, 🔬 Science lab, 🌍 Around the world, 🌊 Under the sea, 💻 Tech and the internet, 🏎️ Cars and racing. Each theme has 42 to 47 long words (8 to 14 letters, most 9 or more; names and phrases run together, like TEAMROCKET or NEILARMSTRONG), so a class of up to 36 gets a full board, and the console remembers the last theme picked) and a length (4, 6 or 8 minutes; 6 by default). Wait until students have joined: everyone with a row in the lesson gets their own word.

- **Students** see their word as blank tiles with its crossword clue. Each student starts with **five warm-ups**: two-step integer questions that climb (−3 × 4 + 7, then (−18) ÷ 3 − (−5), then 2 × (−6) − (−4) × 3, then brackets such as (3 − 8) × (−4), then three steps such as 5 − 3 × (2 − 7)), with different numbers for everyone. After that come review questions (spiral review: number and multiple-choice questions, ★ extras included, from the five lessons taught before this one), in **four levels from easier to harder**: level 1 is multiple choice from the older lessons; a question goes up a level for coming from the two newest lessons and for a typed answer, and two levels for a ★ go-further extra (level 4 is mostly the ★ extras). Each student climbs: 3 questions at level 1, 4 at level 2, 5 at level 3, then all of level 4, then the rest, shuffled within each level so everyone's order differs. The question card shows the level ("Level 3 of 4 · ★★★"). Right answers earn letter guesses: one each, **two for a level 3 or 4 question right first time**; a vowel costs two, and three right in a row earns one more. They can type the whole word to solve it at any time. Every fifth miss gives a free letter, so nobody stays stuck.
- **Solved words** fill in on the class crossword with the solver's name, and their letters appear in gold, free, in every word that crosses them.
- **Helper mode:** once a student has found their word, every right answer earns a gift letter they can send to a classmate who is still looking (words that cross theirs are listed first). The classmate gets a gold letter and a "a classmate sent you a letter" message.
- **The class screen:** a banner for every word cracked ("⚡ Jane cracked 6 ACROSS: CHECK!") and every gift, a pulsing "3 WORDS TO GO!", a giant 10-second countdown at the end, and a mystery picture beside the board that uncovers as words are found. Sound effects (🔇/🔊 in the top bar) are off until someone turns them on.
- **Every word found:** the whole class gets a celebration (names, the Sandy Flats cast, confetti) on every screen.
- **The console** shows time left, words found, and who is stuck (letters showing out of the word's length); **👁 Show the board**, **⏰ +1 minute**, **End it now** and **Back to the lesson**. Students who join late get a spare word (or share one if none are left) and start with 3 bonus letter guesses; in the last minute no new words are handed out, and latecomers become helpers straight away, sending gift letters to classmates. If you reload the console mid-game, it picks up the same board and who has which word.
- Progress saves as the answer `zboardx1`, which the results script treats as a go-further extra, so it never counts as a lesson answer or in participation.

## 👹 Boss Raid (an optional review or exit ticket, any live lesson)

The whole class against one giant boss on the class screen. Tap **👹 Boss Raid** in the console's **🎮 Games** tray (suggested on the first slides, set to review, and on the exit ticket and last slides, set to exit ticket), then **Start the Boss Raid**. The first menu picks the questions:

- **📚 Review**: number and multiple-choice questions (extras included) from the five lessons before this one.
- **🎟️ Exit ticket**: this lesson's own questions, the core ones first and then the ★ ones. Each student's first try at each question is recorded.
- **Both modes** start with five quick integer warm-ups (−4 + 9, 3 − (−5), (−3) × (−5), −24 ÷ 6 and so on, different for each student). They only scratch the boss for 2 damage each and don't count for streaks or the exit ticket, then the real questions hit for 10.

Pick a boss (🤖 Glitch Golem, 🐉 The Nonlinear Hydra, 🫧 Mega Slime, 🦑 Void Kraken, or random) and a length (4, 6 or 8 minutes; 6 by default). Go live and wait for students to join first, because the boss's health is set by how many are here (about 300 HP per student for 6 minutes). Students who arrive in the first half make it a little tougher. If the class is hitting too slowly to win, the boss weakens: at 40% and 65% of the time the console checks the last minute's damage, and if the class wouldn't finish by 90% of the clock, the boss's health drops to what it would (at most 35% at a time, with a "weakening" banner). The other way round, a class that's crushing it (on pace to win before three quarters of the time, or under 25% health before 70% of it) triggers a **💚 Second wind**: the boss heals enough that the finish lands near the end (at most 35% at a time, twice a raid), so it comes down to the wire.

- **Attacking:** a right answer to a real question hits for 10 (5 on a second try), double for a streak of three or more, and half as much again for ★ questions, then the combo and any buffs. Every hit shows on the class screen with the student's name.
- **🎯 Weak spot:** after each right answer to a real question, a target glows on the boss for under two seconds. Tapping it in time lands the hit a second time. On a phone scrolled past the boss, it appears under the feedback instead.
- **Heroes and specials:** before the first question each student picks a hero. Every right answer (warm-ups too) charges its special; after 4 a glowing button fires it:
  - 🔥 **Fire Mage** fires a FIREBALL for 60 damage.
  - 🏹 **Archer** fires an ARROW STORM: 30 damage, then their next 3 hits are critical hits.
  - 🛡️ **Knight** raises a SHIELD WALL: 20 damage, and a shield for the class (up to 3). If the class fails a boss attack, a shield takes it and the boss doesn't heal.
  - 🎸 **Bard** plays a BATTLE SONG: 20 damage, and for 15 seconds every hit by anyone does +5.

  Specials fill the stage on every screen with the student's name.
- **📣 Cheers:** students tap 🔥 👏 😱 💪 🎉 (one every 10 seconds) and the emoji floats up the class screen with their name.
- **Class combo:** when many students land hits within a few seconds of each other (a quarter of the raiders for x1.5, half for x2), everyone's hits are multiplied. It shows in the top bar and big on the class screen.
- **🎁 Spell boxes:** a right answer that drops no loot has a 15% chance of dropping a spell box, which waits on the student's hero bar. Opening it starts a needle sweeping across a meter: tap (or press Space) to stop it. The gold centre is ×2.5, green ×1.6, the wide band ×1, a miss ×0.4. Then a random spell: ⚡ Chain Lightning (20–35), ☄️ Meteor (35–55), ❄️ Blizzard (15–30), 🌪️ Tornado (25–40), 🎲 Chaos Orb (0–90), or the 🐸 Frog Curse, a joke dud that does 1. Every screen sees the spell with the student's name.
- **Loot:** critical hits (35%) and the odd normal hit (12%) drop a loot card: ⚡ full special charge, 💥 double damage for 3 hits, 🎯 2 sure crits, or 💣 a 40-damage bomb.
- **Targets:** about every 40 seconds (between boss attacks) the boss targets two or three named students, a different pair each time. They get one question and 15 seconds: right is a dodge (30 damage back and extra special charge), wrong or too slow and they're stunned for 6 seconds. Everyone sees who was targeted.
- **Boss attacks:** about every 80 seconds (sooner in its last stand) the boss charges. The same question appears on every screen for 20 seconds. If 60% of the answers are right, the class blocks it and everyone who got it right counter-attacks for 25. If not, the boss heals 6% (never past full health). The class screen then shows the right answer and why. **⚠️ Boss attack now** on the console fires one whenever you like.
- **Phases:** at half health the boss is enraged, and at a fifth it makes its last stand; it looks angrier each time.
- **The end:** bring it to zero for a big win with an MVP podium. If time runs out it gets away, with its health left on screen. Every student sees their own damage, and in exit-ticket mode also their score ("5 of 6 right first time").
- **On the console:** health, raiders and each boss attack's result (with the question). Below that, every student's first-try score, lowest first (🟢 80%+, 🟡 50%+, 🔴 below), and the questions the class found hardest. **📋 Copy results** puts it all on the clipboard to paste into a spreadsheet. The console picks the raid back up if it's reloaded.

One game at a time: the Big Board, the Boss Raid and the Lane Clash don't run together.

## 🤼 Sumo Graphing (graphing practice, any live lesson)

Teams of two wrestle with straight-line graphs. Tap **🤼 Sumo Graphing** in the console's **🎮 Games** tray, pick the fight length (1½, 2 or 3 minutes; 2 by default), the two options below, then **Start Sumo Graphing**. Go live and wait for students to join first: everyone who has answered something today is paired up, the most sure with the less sure (from today's answers). An odd student joins a pair to make a three, and late arrivals join the smallest team.

- **Each problem:** a rule (y = 2x − 3), then ① fill a table of three x values (on-screen keypad, with a hint after a miss), ② tap two of those points on the grid, ③ drag a line through them, ④ use the line to find a point off the table (when x = 6, y = ?, or when y = −5, x = ?) by tapping it. Every step right earns power, half on a second try.
- **Every 30 seconds** each pair's power against their opponents' turns into a sumo move, a short film on every screen with the four avatars in sumo belts: slaps, pushes, throws, a comeback from the edge, a tag-team charge, the 🥞 Pancake Press (a flying belly flop that flattens them, butter and syrup on top), the 🌪️ Sumo Tornado, the 🎳 Bowling Ball strike and the Yokozuna Rumble. A bigger gap is a bigger push, and pushing them out of the ring scores a point.
- **Three fights.** After each, the bell, then rematches: winners meet winners, the rest meet each other. An odd team out meets the 🤖 Sumo-Bot, which fights like the middle of the class. Problems get harder each fight: positive slopes, then negative slopes and finding x, then fraction slopes and rearranged rules (y − 3 = 2x, x + y = 4). A hot streak moves a student up early.
- **At the end:** the highlight reel (the five best moves, counting down to the 🥇 move of the day) on every screen, then the standings.
- **👀 Worked example (option):** before the first bout, every screen shows y = 2x − 3 worked out step by step: the table, two points, the line, then the guides from x = 4 up to the line and across to y = 5. It loops for about 45 seconds so you can talk it through. **⏭ Start the fight now** begins early.
- **🥇 Grand final (option):** 40 seconds after the results (or straight away with the **🥇 Grand final** button), the two students with the most power wrestle 1 v 1. Everyone else's screen shows the match and both finalists' rule, table and graph, updated with every step. Their problems are the hardest level. The winner gets a trophy.

The console shows the fight, the bout timer and **Details**: every match, each student's graphs, their percentage of steps right first time, and their misses by step (table / plotting / line / finding), plus the step the class missed most. **📋 Copy results** gives a spreadsheet, and **👁 Show the arena** shows the class-screen view. Sound (taiko drums, boings, the crowd) is on for the class screen and the arena view, and off on student devices unless they tap 🔊. Each film is about 7 seconds: the salt throw, the stomp, the referee's call, a slow-motion zoom as the bellies collide, the move, then sunglasses for the winner and dizzy eyes for the loser.

## ⚖️ Equation Showdown (a solving-equations tournament, Firebase)

Students play head to head. Both get the same equations; each one picks the next step ("Subtract 3 from both sides"), the balance scale shows it happen, and they pick again until x is found. A right step is worth 100 points plus up to 50 for speed (timed on their own device, so the network doesn't decide who wins). A wrong pick shows a hint, locks the buttons for 3 seconds, then plays the right move. An equation with no wrong picks earns 100 more.

- **Run a game:** open **⚖️ Equation Showdown** on the teacher page (`showdown.html?host`) and enter your teacher PIN. Choose the rounds (1 to 8), the equations per match (1 to 5) and the level (one-step, two-step, x on both sides, brackets, or mixed, which gets harder each equation). Pick the mode: **Standard** (students pick each step) or **Harder: fill in the numbers** (after picking a right step, students type the numbers of the new equation into boxes before the balance scale shows it; two wrong checks and the right numbers are shown). **Create game** shows a 6-digit PIN and a QR code for the board.
- **Students join** at `showdown.html` with the PIN. Their avatar comes from the arcade sign-in on that device; a student who isn't signed in types their code first.
- **Rounds:** round 1 is random. After each round, winners play winners and the rest play each other, avoiding rematches. An odd student out plays 🤖 Balance Bot, which the board runs. A round ends by itself when every match is done, or press **End round**. A student who joins mid-round plays from the next round.
- **The end:** a podium and the top 10 (each student sees their own place on their screen). **New game, same PIN** keeps everyone joined and opens the settings again, so you can change the rounds, level or mode and play again. **End game** deletes the game from Firebase. Signed-in students get class-game XP (points ÷ 20, up to 150), which turns into wardrobe coins like the other live games.

**What Firebase holds:** only the running game: first name and last initial, avatar look, wins, points and each step's progress. Arcade data (avatars, coins, results) stays in the Google Sheet. Press **End game** at the end of each game to delete it. A game you leave without ending is cleared the next time you create a game on the same computer, once it is a day old; one left on another computer stays until you delete it in the Firebase console (Realtime Database, `rooms`). Scores are kept where only the board can write them.

Keep the board tab in front while a game runs: browsers slow down timers in background tabs, so Balance Bot and the automatic end of a round can stall if you switch tabs.

**Setup (done once):** a free Firebase project (Spark plan) with Anonymous sign-in, a Realtime Database, and the rules in `showdown/database.rules.json`. The project's public `firebaseConfig` is in `config.js` as `firebase` (it isn't a secret; the rules protect the data). Without it the page says the game isn't set up yet.

**⚡ Lane Clash fast sync** uses the same Firebase project. The standalone Lane Clash (`clash.html`, lesson L99) also sends its live state and students' placements through Firebase (`sfa-relay.js`), so they reach every screen in under a second instead of about 10. The Google Sheet still records everything and takes over if Firebase is unavailable. It needs the `clash` part of `showdown/database.rules.json`: paste the whole file into Firebase console → Realtime Database → Rules and press Publish. The console's Games panel says whether fast sync is on.

**Testing without Firebase:** add `?local` to try it in one browser: `showdown.html?host&local` in one tab and `showdown.html?local&name=Test%20Student` in others. Unit tests: `node --test showdown/test/*.test.js`.

## 🥊 Integer Fighters (a fighting-game tournament, Firebase)

Each student answers quick maths questions and their pixel fighter fights the opponent's. Every device writes only its own answers; the same fight is worked out from both logs, so the board and both players always agree. The final is streamed on the board. The page is `fighters.html`. It reuses the Equation Showdown Firebase project, with its games under `fights/<PIN>` (Showdown stays under `rooms/<PIN>`).

- **Run a game:** open `fighters.html?host` (the **🥊 Integer Fighters board** tile under Run a class on the teacher page) and enter your teacher PIN. Pick the pack, the level and the number of rounds, then press **Create game**. The board shows a PIN and a QR code. Students join at `fighters.html` with the PIN (or from the **Integer Fighters: join the fight** banner on the arcade home page, or the **🥊 Integer Fighters** button in the warm-up header). Press **Start** when everyone is in.
- **Practice:** `fighters.html?practice` is a solo fight against Bob. It needs no PIN and no Firebase.
- **End the game** from the board to delete it from Firebase. Games older than a day can be cleared by anyone signed in.

**Firebase rules:** the `fights` branch of `showdown/database.rules.json` was published on 14 December 2026. If the file changes again, paste the whole file into Firebase console → Realtime Database → Rules and press **Publish**. The `rooms` and `clash` branches are unchanged.

**Testing without Firebase:** add `?local` to try it in one browser: `fighters.html?host&local` in one tab and `fighters.html?local&name=Test%20Student` in others. Unit tests: `node --test fighters/test/*.test.js`.

## ⚾ Dustball (five-a-side baseball, Firebase for class games)

Students bat, pitch and field with a team of five Integer Fighters characters. When a play at a base is too close to call, the runner and the fielder answer the same maths questions in a duel of up to 20 seconds, and the winner takes the base. Made for MacBooks: trackpad to aim, Space to swing.

- **On their own:** `dustball.html` needs no PIN and no Firebase. Seven season games, a home run contest, and coins to spend on gear.
- **Teams and XP:** a student who is signed in to the arcade keeps their team on any computer (saved in the Progress tab as `g56`), and earns arcade XP: up to 75 for a class game and up to 150 a day against the computer. Season wins count as arcade levels. A student who is not signed in can still play, but the team stays in that browser. No change to the Apps Script is needed.
- **Play another student (live matching):** a student who is signed in to the arcade presses **Play another student**, then **Find me a game**, and is paired with the next student looking. They can also challenge someone from the list, and take batting practice while they wait. Games are two innings, with a rematch at the end. If the other student leaves, Bob takes over. XP counts towards the same 150 a day as games against the computer. Other students see a first name, the team and its wins; the only messages are four set phrases ("Nice hit!", "Good game", "So close!", "Ha!"). Any two signed-in students can meet, whatever their class and at any time of day. To switch it off, add `dustballOnline: false` to `config.js`. It uses the same Firebase rules as class games, so nothing new needs publishing. The free Firebase plan allows 100 devices connected at once, across all the live games.
- **Run a class game:** open `dustball.html?host` and enter your teacher PIN. Choose the innings, time limit, duel questions and the rest, then **Create game**. Students join with the PIN. **Pair everyone up**, tap two students to swap them if you like, then **Play ball**. An odd student plays Bob, a late joiner gets a game after a few seconds, and Bob takes over for a student who leaves (they get their place back if they return). **Finish now** stops every game and shows the results. **End game** deletes the game from Firebase.
- **First time:** three pitches teach the swing. On the first, time stops until the student has the circle on the ball and presses Space. **Learn to hit** on the menu plays it again.
- **Every ball in play:** the batter taps Space to sprint, and the fielder presses Space at the right moment for a quick throw. Both can change who gets there first. Space also skips the celebrations.
- **Pitching:** each batter has a cold spot, shown in blue, where hitting is harder. Pitches near the last one, or the same pitch again and again, are easier to hit.
- **Batting extras:** guess the next pitch (right makes the bat's circle bigger, wrong makes it smaller); three hits in a row sets a team on fire until its next out; a perfectly timed catch also gets a runner out; a home run through the gold ring earns a star and 20 coins; a team three or more runs behind at its last chance gets its stars filled.
- **Star swings:** each character has one of three. A Rocket goes further, a Moonball is hard to catch, a Skidder races along the grass.
- **Golden duel:** a game that is level at the end is settled by one last maths duel between the captains. With duels off, it stays a tie.
- **Season stars:** each of the seven teams has three stars, one for winning and one for each of two goals (40 coins each). Students can replay any team they have reached from the row at the bottom of the menu. A team that keeps beating a student gets a little easier, up to four times, until they win.
- **Gear:** by default teams bring the gear they have earned. Set **Gear** to "Everyone level" for a game without it.
- **Firebase rules (once, before the first class game):** the `dustball` branch of `showdown/database.rules.json` must be published. Copy the whole file into Firebase console → Realtime Database → Rules and press **Publish**. The other branches are unchanged.
- **Testing without Firebase:** `dustball.html?host&local` in one tab and `dustball.html?local&pin=123456&name=Test` in others. The local test mode can lose writes when many tabs write at once; devices send them again.

## ⭐ Arcade level (one level for everything)

Since December 2026 there is one level, shown in the Wardrobe, on the front page and in the live games. **Everything a student does earns XP:** 5 XP for every coin earned anywhere (arcade game levels, lessons, Climb, quests, showing up, retries), plus the class-game XP below. XP never goes down, so spending coins is never a step back. Levels: 2 at 300 XP (60 coins earned), 5 at 3,000, 10 at 13,500. Nobody drops a level: the old class-game-only level is a floor. The Wardrobe's **⭐ How to level up** button (or `avatar.html#levelup`) shows students every way to earn, what each pays in coins and XP, what their next level opens up, and the kinds of item.

Every Boss Raid, Lane Clash and Big Board earns XP that adds up over the term. Effort counts: 1 XP for any try, 4 for a right warm-up, 10 for a right answer (5 on a second try), 10 for a dodge or a right boss-attack answer, 20 for cracking your Big Board word, and 30 for finishing a game (60 if the class won). One game can give at most 600, plus its finishing bonus. Each gain shows as a small chip in the corner, and each new level gets a card.

Titles run from Rookie to Mythic. A level unlocks small Boss Raid perks: the special hits 5 harder at level 2 (10 at 5, 20 at 10), the special starts with 1 charge at level 3 (2 at 6), and more loot at level 8. The hero picker shows the student's level and what's next, and Top damage on the class screen shows each student's level.

The XP is saved with the student's arcade results (as a hidden entry, `g99`, in the Progress tab), so it follows them to another computer when they sign in. It adds nothing to their levels or certificates.

## 👕 Avatars, coins, the Wardrobe and the fashion show

Every student has an avatar: a little character with a colour, character type (blob, cat, bear, bunny, frog, capybara, axolotl, robot, ghost, dragon and more), eyes, mouth, hat, extra, trail, pet and name colour. They dress it in the **👕 Wardrobe** (`avatar.html`, in the student menu, and on the first slide of every live lesson).

- **Moods:** three buttons under the avatar, 😈 Fierce, 🙂 Classic and 🥰 Cute, free for everyone. A mood changes the body, the light and the everyday faces, never what a student owns, and it follows the avatar into the live games. In a live game, two students whose main parts are the same lose their extra parts there, as before, and their mood too.
- **Play and the reveal:** in the Wardrobe students drag their avatar to turn it and tap it for a reaction. A bought item, or one earned since the last visit, gets a big reveal. Earned items are never revealed during a lesson.
- **Companions:** a pet lives on or around its avatar (`sfa-companions.js`). Each belongs to one of six families: it wraps round the body, perches on a shoulder, climbs, prowls round the feet, strolls behind or floats. It shares the avatar's mood, joins in when the avatar is tapped and has its own trick. Twelve are drawn; the other 59 are still emoji, with their family's place and movement. It moves fully in the Wardrobe, on the front page and in the reveal; in lists and live games it stays in place.
- **Checking the drawings:** `tools/avatar/sheet.html?k=h&mood=1` shows every item of a part in a mood (k is the part's letter in `sfa-avatar.js`). `node --test tests/avatar/*.test.js` and `node tools/avatar/check.js` run the tests.
- **Coins count everything done so far:** 5 per arcade game level, 40 per standard certificate and 25 per special one, 1 per 5 XP from Boss Raid, Lane Clash and the Big Board, 2 per lesson answer (+1 if right, +5 per lesson joined), and 5 per secure Climb skill plus 2 per Climb session. The Wardrobe shows where each student's coins came from. Lesson answers made on another computer are fetched once and then count everywhere.
- **Spending:** basic parts are free; the rest cost coins, and the best need an arcade level (crown at level 5, halo at 7, gold name at 8 and so on). 🎯 effort items are never sold: they are earned by showing up, trying and retrying. What students own and wear saves with their arcade results, so it follows them to any computer.
- **❄️ The Frost collection (winter only):** ten of the rarest items (rarity "Frost"), in the Wardrobe's ❄️ Winter group (`avatar.html#winter`). Eight are earned by winter effort, counted only from 1 December to the end of February: Frosty cheeks (3 winter days shown up), Frostbite hair colour (8 days), the Winter Legend title (15 days), a catchphrase (50 winter goes), the Frozen name colour (300 goes), the Snowflakes pattern (10 winter quests), the Snow globe backdrop (25 quests) and the Ice skate move (a 5-day winter streak). Two can be bought in winter only, at a high level: Aurora hair colour (350 coins, level 6) and the Northern lights backdrop (450 coins, level 8). Winter counts add up over every winter, and anything earned or bought is kept for good.
- **Prices from the class's totals:** on the **Class results** page there's a 🪙 Coins column, a "median coins earned" tile, and a **👕 Wardrobe prices** card. The prices are designed for a class whose middle student has about 1,000 coins. Press **Set the prices from these totals** and the prices scale to your class's real median (pick a class first if you teach several). The setting is saved on that computer and reaches students the next time you go live in a lesson.
- **The lobby (first slide of a live lesson):** students see their avatar, their coins, a **👕 Wardrobe** button, and **🕺 Strut across every screen** (25 coins at the standard prices, once every 20 seconds). A strut walks their avatar across the bottom of every screen with their name. The class screen shows everyone who has joined as a line of avatars with names, so you can see who's in at a glance.
- **👗 Fashion show:** in the console's **🎮 Games** tray (any slide, when no game is on), tap **👗 Fashion show**, then **Start the fashion show**, walks every student who's here down a catwalk on the class screen and every device: their avatar, name, level, title and what they're wearing, about 5 seconds each (4, 5 or 7), then a group bow. The student on the runway gets "You're on the runway!" on their own screen; everyone else can tap 👏. **⏭ Next** skips ahead and **End the show** stops it.
- **Lane Clash team intros:** the "The teams" card at the start of a Clash shows each player's avatar above their name, marching in.

## 🏝️ The world (3D island)

Closed until you open it: `world.html` says so unless you add `?try`, and nothing links to it.

- **Open it for everyone:** in `config.js` change `world: 'link'` to `world: 'on'`. A door appears on the home page. Change it back to close it.
- **Try it:** `world.html?try`. Walk with the arrow keys, by tapping, or from **Places**. Students arrive as the avatar and companion they already wear.
- **Is this laptop fast enough?** `world.html?speed` measures it in about 30 seconds and remembers the best setting for that computer (Low, Middle or High). 30 frames a second or more is good. While students play, it also lowers its own detail if a computer struggles.
- **Five places, 12 levels each, new numbers every time:** Sky Bridges (slope and y = mx + b), Function Fair (functions), Triangle Bay (Pythagoras and distance), Crystal Caves (volume), Data Dunes (scatter plots and two-way tables). A hint comes after two misses, a worked example and a new problem after three.
- **Twelve machines to work out** stand about the island. Nothing on the screen explains them, on purpose: students stop beside one, try things, and form a theory. Each student's has its own numbers. **Ask your companion** gives three hints, the last in words. They are kept as they were left. Rules and tests: `world/odd/rules.js`, `tests/world/odd.test.js`.
- **Saving:** like any arcade game, under `g60`. Each finished level or machine pays the usual 5 coins and 25 XP, once. Walking about and finding the 14 stars pays nothing; all 14 give a golden trail in the world. Half-finished machines are kept on the computer they were started on.
- **The shop** is the Wardrobe itself beside a 3D mirror, so items, prices and coins are always the same in both.
- **The explorers** in the plaza are made up. No student sees another student, and there is no chat.
- **Code:** `world/`. Tests: `node --test tests/world/*.test.js`, and in a browser `node tools/world/check.js cast | walk | sky | fair | lands | odd | more | rooms | shop | party | sync | speed`. To see every item in 3D: `tools/world/sheet.html?k=h`.

## 🏆 Trophy shelf

`trophies.html` (🏆 Trophies in the teacher menu, and a button next to the fashion show) shows every Boss Raid, Big Board and Lane Clash the class has played this term: bosses beaten, boards cleared, Clash winners and the team with the most wins, plus a class goal bar. Trophies are added automatically when a game ends on your console and are kept on that computer (use the same computer for the console, or download the CSV). Pick a class at the top; **📺 Big for the projector** makes the cards bigger.

## ⏪ The Rewind arc (catch-up before Lesson 12)

Lesson 12 leans on slope, graphing lines and solving. The Rewind arc revisits them inside the story: Gus is frozen mid-word after *The Undoer*, and the team rides Effie's Rewinder back through time to hear the rest of his sentence. Each Rewind is a full lesson with its own film, listed between Lesson 11 and Lesson 12.

- **Rewind 1: Rewind** (`lesson.html?l=18`, film *Rewind* in the Cinema): slope as rise over run from any two points, walking a line backwards, falling lines and negative slope, slope from coordinates and tables (same order, top and bottom). Game: *Scorch Marks*.
- **Rewind 2: The Line Home** (`lesson.html?l=19`, film *The Line Home*): graphing y = mx + b from start (where x is 0) and step, negative and fraction steps, where a line meets the floor, testing whether a point is on a line, and writing the rule from two points. Game: *Half a Rule*.
- **Rewind 3: The Moment Before** (`lesson.html?l=20`, film *The Moment Before*): solving two-step equations by undoing in reverse (last thing done, first thing undone), with subtraction, division and negative answers, word problems, and checking by putting the answer back in. The team finally hears Gus's sentence ("It's going to rain") and leaves a crack in his frost, which is why he can whisper hints in the later films. Game: *Three Roads*.
- Film sources are in `cinema-src/` (see its README).

## Lessons: going further on each slide, and the Clash

- **🪜 Help me start / ⭐ Go further:** every question slide after the opening hook has a first step for students who are stuck (**🪜 Help me start**, before they answer) and two extra questions for students who finish early: **★ Another one** (the same idea, new numbers) and **★★ Stretch** (one step deeper). Students work down them while you stay on the slide; your slide lock still keeps the class together and nothing moves the deck. Every extra shows a full worked solution as soon as it's answered, right or wrong, so no one waits for you. Number extras give two tries. In the console, each slide shows **⭐ Going further: ★ n tried, n right · ★★ …** (with names when only a few). Extras save to the Sheet as the slide id + x1/x2. 230 extras across the 17 lessons; to change them, edit `more` on a slide (format in `lessons/README.md`).
- **⚔️ Lane Clash (optional, at the end of a lesson):** Plants vs Zombies, team against team, with the Sandy Flats characters. Tap **⚔️ Lane Clash** in the console's **🎮 Games** tray (suggested on the exit-ticket and end slides), then **Start a Lane Clash** (you must be live). The console deals out two fair teams balanced on today's live lesson (answers, go-further extras and machines probed, half credit for being right, a bump for anyone active in the last 10 minutes; equal numbers taking part, then swapped until the strengths match; the console shows each team's strength and lists who is on which team). The names are shown everywhere: a **👥 The teams** banner in the rules (never skipped, even on a screen that joins late), a **Your team** line on each student's battle screen, and both lists under the board on the class screen. Then 30 seconds of rules as banners on every screen (Skip the rules starts it early), and every student's page and the class screen switch to the battle: 5 minutes, 3 lanes, each team's gold vault at its end: a sandstone castle for the gold team, an ice castle for the sky team, with a river and bridges down the middle. The board is drawn in 3D: a camera looks down the table from the front, so far lanes are smaller, with a sky behind, solid castle walls, raised roads, humped bridges and cast shadows. The final wave turns it to sunset and lava. The 3D is only a picture: the rules, the lanes and the timing are the same on every screen. A slow device drops the long shadows and the weather by itself.
  - **Earning:** first five quick integer warm-ups (−4 + 9, (−3) × (−5)…, different for each student) worth 1 coin each, so everyone gets a character out in the first half minute; they don't count for streaks or hero levels. Then this lesson's questions: 3 coins (★★ questions 4), +2 every three in a row, +1 on a streak of 5+, 1 coin on a second try; a wrong answer pauses for 5 seconds. A team that falls behind gets a ⚡ comeback coin on every right answer and tougher characters.
  - **Rewards for hard work:** every 3 right answers is a hero level: characters 12% stronger and new ones unlocked (Rental Rita and Priya at Lv 2, One and Zero at Lv 3, Maximus Million and Mr. Dunmore at Lv 4, The Undefined at Lv 5). **Good lesson participation starts a student with more coins (up to 10) and up to 2 hero levels.** Students' own characters glow with a YOU tag and level stars; hero levels 4 and 5 get a class-wide shout-out; MVPs at the end.
  - **The characters (seed-packet cards with cooldowns; a right answer earns 3 coins):** attackers Gus (3 coins, grabs 8 gold), Rental Rita (5, speedy courier, 16), One (9, superhero, double damage to defenders, 24), Maximus Million (16, giant, 50), The Undefined (24, boss, 90); defenders Pea Pigeon (5, shooter), Squaring Sam (6, wall), Priya (11, long-range sharpshooter), Mr. Dunmore (14, fortress wall); Zero (9, rolls down a lane erasing every enemy). The better ones cost more and grab more gold per coin, so saving up pays. Pick a card, then a lane. Each lane has three planting spots per team.
  - **No Mux:** nothing guards a gate but the defenders students plant, so defence matters. Defenders evolve every 30 seconds they survive (bigger, +35% health and fully healed, +30% damage, up to 3 times). Sam, Pea Pigeon, Priya and Mr. Dunmore were made stronger for this in the playtest (`climb/dev/clash-playtest.html`). Mux's code is still there behind `L.MUX` in `sfa-lanes.js`.
  - **🎁 Power-ups:** from 30 seconds in, a crate parachutes onto one of the bridges every 35 seconds (8 seconds' warning on every screen, a target on the deck, and the lane button shows it). The first attacker to reach it wins it for the whole team; after 20 seconds it sinks. ⚡ Turbo: attackers march 40% faster for 10 seconds. 💚 Team heal: everyone back to full health. 💰 Double gold: grabs count twice for 10 seconds. ❄️ Freeze: enemy attackers stop for 4 seconds. A team that's behind keeps its power 50% longer, or twice as long when far behind. Any four in a row are all different. In playtests neither side gains, and the final gap hardly changes (20% to 21% over 150 battles with even teams). To switch them off, set `L.POWER = false` in `sfa-lanes.js`.
  - **Catch-up:** a team behind (25 gold and 20%) gets a bonus coin per right answer, 25% tougher characters, and half as much gold again on every grab; far behind (60 gold and 40%), two coins, 50% tougher and double gold. One grab is at most 160 gold.
  - **Music:** a light background march made in the browser (no audio files, nothing to license). It is on for the class screen and off on students' devices unless they tap 🎵. It is calm during the rules, livelier in the battle and faster in the final wave, and it stops when the battle ends. Browsers only play sound after a click, so click the class screen once. The console's **Big screen music** button and the 🎵 / 🔊 buttons above the clock turn it off.
  - **Lanes only:** the class screen can show just the board (the teacher dashboard's **Class screen: lanes only**, the console's **Big screen: lanes only**, or the L key on the screen). The console's two **Big screen** buttons travel with the battle, so they reach a class screen on another computer within a few seconds. They only change the view during a battle, not the waiting screen before it.
  - **Waves:** a wave meter across the top, "a wave is coming" at halfway, and the **final wave** in the last minute: everyone faster, double gold (triple for the team behind).
  - **Built for the delay:** everything placed waits 8 seconds in its gate (you see the countdown), the console referees and sends the board out every second, and every screen plays the battle forward smoothly in between. The console shows the time, gold, how many characters are on the board, the teams and the top heroes, with **End the battle now** and **Back to the lesson**. No script update needed.
  - **Time:** pick 3, 5 or 8 minutes before **Start a Lane Clash**; during the battle **⏰ +1 minute** adds a minute (everyone sees "+1 MINUTE!", and the final wave moves with it). Longer battles are closer: in playtests 8-minute battles were close 7 times in 10.
  - **🌟 Avatar hero:** after 5 right answers (warm-ups count), each student can send their own Wardrobe avatar down a lane, free, once a battle. Its strength grows with their arcade level (level 1 to 9), and every screen shows their look and name.
  - **⚔️ Counters:** every card shows its class: 🏃 runner, 🎯 shooter, 🦍 giant, 🧱 wall, 💥 breaker, ⭕ spell. Shooters hit runners twice as hard, giants take half from shooters, walls hit giants twice as hard, and breakers smash walls and shooters. Picking a card shows what it's good and bad against; the rules slideshow (now 45 seconds) explains it.
  - **📣 Team rallies:** a minute into the battle and every 90 seconds after, each team gets the same question for 20 seconds (one try; the class screen shows it too). If 60% of a team's answers are right, that team gets a free character in its busiest lane: Rental Rita, then One, then Maximus. Each rally answer earns XP.
  - **💃 Emotes:** five buttons under the hero card (dance, taunt, cry, flex, LOL). Tapping one makes that student's avatar do it on every screen with a speech bubble, over their hero if it's on the board or at their team's fort if not. One every 8 seconds each, and the console passes on at most two a second, so they never crowd out the battle.
  - **Teamwork:** each lane button has a 📣: it calls the student's team for help in that lane ("📣 AISHA: Help in lane 2!").
  - **The end:** the winner, both teams' MVPs and five awards, each to a different student where possible: 💰 Gold Grabber, 🧠 Brain Box (most right), 🔥 On Fire (longest streak), 🛡️ Wall Builder (most defenders), 🦸 Top Hero (highest level).
  - **The class screen** shows a live Top Heroes board under the battle. Sound effects are off until someone presses 🔇 (per device).
  - Balance was tuned over 70 simulated battles with bot classes of different abilities and strategies: no side advantage, smart lane choices beat random spamming, and about 4 in 10 battles change leader in the final wave.
- **Playtest the balance:** `climb/dev/clash-playtest.html` runs 70 bot battles with the real rules and reports fairness and intensity.
- **Try it without the Sheet:** `lesson-practice.html?l=13&teach` (teacher key `test`) and `lesson-practice.html?l=13` (student codes `AAAAAA`, `BBBBBB`, `CCCCCC`) in two tabs.

## Making phone and AI look-ups harder (and visible)

No question that shows its information on screen can be made photo-proof (and the text must stay readable for Listen and screen readers), so the aim is to make looking things up slower, less rewarding and visible to you:

- **Check-in: each student's own numbers.** Everyone gets the same questions, each with different numbers, so one student's answers (or a photo of their screen) are no use to anyone else. The results card groups wrong answers by the *mistake* behind them, and **Project** shows one version of the question.
- **Every check-in has a hands-on question** (drag a point, slide, sort or draw arrows), apart from Lesson 2's (its skill has none yet). A phone can say what to do, but the student still has to do it.
- **Machines don't give their rule away.** The five machines whose rule appeared on an earlier slide (Lessons 2, 11, 13, 14 and 15) are now "twins" with their own rule, so students have to probe them.
- **📱? hint (the phone pattern).** A right answer a few seconds after a long still stretch (15 s with nothing typed, clicked, scrolled or moved; in lessons counted from the student's first touch of the slide, so listening to you doesn't count). Thinking looks like this too, so it only shows when it keeps happening: in **Climb**, a 📱? pill in the Flags column after 3 in a session (check-in cells show a small dot); in the **lesson console**, in "Check these answers" after 3 in a lesson. Ask the student to explain one.
- **Effort counts more than being right** in the Lane Clash lesson bonus: answering, go-further extras and machines probed (2+ inputs) count in full; right answers count half.

## The 3D fighters (Integer Fighters and Ultimate mode)

- **The switch** is `fighters3d` in `config.js`. `'link'`: only pages opened with `?3d=1` show 3D (it is remembered until the tab closes). `'on'`: everyone whose device can manage it.
- **To try a class game in 3D while it is on `'link'`:** open the board with `fighters.html?host&3d=1`. The QR code then brings students in with 3D on. A student who types the address and PIN gets the pixel fighters.
- **It is only a picture.** Answers, damage, winners and results are the same with either look, and both can play in the same game.
- **Pixel fighters show instead** when there is no graphics card, the device asks for less motion or saves data, a fighter can't load, or it runs below about 21 pictures a second (then it stays pixel for a week on that device). With `?3d=1` the corner shows pictures a second.
- **How it works:** `fighters/three/class.js` (the join), `fighters/three/AUTHORING.md` (the fighters). Checks: `node fighters/three/tools/classtest.js practice|team|live|livetag|glory|ultimate|phone|fallback` and `RATE=1.9 node fighters/three/tools/flash.js <keys>` (flash safety; run it after changing a special).
