# Avatars: 3D look, moods and companions (design)

Status: approved by the teacher on 22 December 2026, after seeing a sample of each stage.

## Intent
Students should want to look at, show off and keep dressing their avatar. The teacher asked for avatars that are
"more 3d", then "a little bit cooler, some stronger lines", able to "look fierce/scary or cute/squishy". The avatar is
the reward for effort, so a better avatar makes the next problem worth doing.

The teacher then asked for the student animals to be "more like the demons from his dark materials, moving around,
snakes wrapping around the player, birds perching on the shoulder". So pets become **companions** that live on and
around the avatar. We take the idea of a close animal partner, not the books: original animals, and our own name. The
word daemon and anything else from the books does not appear in the arcade.

A throwaway sample showed the look on six characters (Dragon, Shark, Fox, Galaxy cat, Student, Robot). The teacher saw
it and asked for this design. A second sample showed the Snake,
Owl and Fox cub living on an avatar in all three moods, and the teacher approved the design with it. The sample is the reference for the look: match it unless this document says otherwise.
Its code is in the appendix folder named under "Reference code".

## What is there now
- `sfa-avatar.js` draws every avatar as a flat SVG string with `SFA_AVATAR.svg(look, options)`. About 30 places call
  it: the front page, Wardrobe, lessons, live games, Show-Off, Showdown, Integer Fighters' menus and the squeeze stand.
- Some games turn that SVG into an image and draw it on a canvas (Lane Clash and the duel among them), or into picture files (the Big Board, Boss Raid).
- A look is a short code. Items past 35 and dyes ride in a tail of two-character records, which older code ignores.
- There are 71 pets, all emoji, each standing in the same spot by the avatar's feet with a small bounce. A student
  wears one at a time and can dye it.
- Coins, levels, quests, badges, streaks and the Frost collection already exist and do not change here.

## Goals
1. **One new drawing style everywhere.** Rounded shading, soft shadows, shiny eyes, bold dark outlines tinted by the
   part's own colour. It replaces the flat drawing in every place that calls `svg()`.
2. **Three moods**, free for everyone, for every character:
   - **Classic** (the default): today's faces and shape in the new style.
   - **Fierce**: broad shoulders and narrow waist, slanted glowing eyes, heavy brows, jagged teeth, claws, back spikes,
     and a coloured glow and edge light.
   - **Cute**: low, wide and round, with big shiny eyes, a tiny mouth and pink cheeks.
3. **A Wardrobe avatar you can play with.** Drag to turn it. Tap to make it react: fierce lunges and shakes, cute
   squishes like jelly, classic hops.
4. **A big reveal** when a student gets a new item.
5. **Companions**: the animal climbs, coils, perches, prowls or floats around its avatar and reacts with it.

## Two stages
This is two projects that share one drawing system. Build, test and release them in this order, each with its own plan:
1. **Looks:** the new style, moods, the playable Wardrobe avatar and the reveal.
2. **Companions.** The sample of three (Snake, Owl, Fox cub) is approved and sets the standard for the rest.

## Non-goals
- Evolving items, a companion that grows, the collection book, the class photo and style themes. Those come later.
- A full turn with a back view, or real 3D models.
- More than one companion at a time, naming a companion (no typing, so nothing needs checking), or companions that
  need feeding or get sad.
- New items, prices or ways to earn. Integer Fighters' own fighters do not change.

## Anti-goals (a failure even if it works)
- A student loses an item, coins, or a saved look, or their avatar changes mood without them choosing it.
- Any mood costs coins, needs a level, or gives an advantage in a game.
- A live game runs worse on school laptops or phones.
- Fierce that is gory or upsetting. It is cartoon-monster fierce: no blood, wounds or weapons.
- Paid mystery boxes, countdown pressure or guilt for being away.

## The look and the moods
**What a mood changes.** Body shape, arms, feet, outline and shading, and the *everyday* eyes and mouths:
- Everyday eyes: Round, Happy, Sleepy, Big, Wink, Side-eye, Chill, Anime sparkle, Angry, Sus, Lashes.
- Everyday mouths: Smile, Grin, Oh!, Smirk, Cat mouth, Laughing, Nervous, Bunny teeth, Pout.
- Every other eye or mouth (star eyes, laser eyes, braces, moustache and so on) shows as chosen in every mood. Robot
  visor has its own slanted red version when fierce.
- **A mood restyles a face; it does not swap it.** Students paid for many of these. A fierce Wink is still a wink, a cute
  Sleepy is still sleepy, and no two everyday faces look the same in any mood. The sample used one fierce and one cute
  face for all of them, so the build draws the variants.

**Human-looking avatars** (the Blob character): fierce gives a glare and a gritted grin. No claws, spikes or fangs.
**Ghost** keeps its floating shape in every mood; only its face and light change.
**Everything still fits.** The top of the head stays in the same place, so all hats, hair and glasses work in all moods.
**Moves** (dances, waves) keep working in all moods.

## The Wardrobe
Three buttons sit under the avatar, always in view, with the current one marked:

        [ avatar: drag to turn, tap to play ]
        ( 😈 Fierce ) ( 🙂 Classic ) ( 🥰 Cute )

- A tap wears the mood at once. Undo and saved looks include the mood. "Surprise me" may pick any mood.
- The item pictures in the shop are drawn in the student's current mood.
- Dragging up or down still scrolls the page on a phone. Drag is also possible with the left and right arrow keys when
  the avatar has focus, and Enter or Space plays the reaction.
- The avatar does not turn by itself. It turns a little when the page opens, once, to show that it can.

## Companions (stage 2)
**Six ways to live with an avatar.** Every pet belongs to one family, which decides where it goes and how it moves:

| Family | What it does | Pets |
| --- | --- | --- |
| Wrap | Coils round the body, passing behind and in front, with its head by the avatar's cheek. Slides slowly, flicks its tongue | Snake, Dragon |
| Perch | Sits on a shoulder or hat, looks about, flutters up and lands on the other side | Parrot, Owl, Falcon, Dove, Chick, Hatchling, Butterfly, Bee, Ladybird |
| Climb | Rides on the shoulder or back, peeks out from behind, scampers across the head | Hamster, Mouse, Monkey, Sloth, Koala, Squirrel, Lizard, Froggy, Snail, Caterpillar |
| Prowl | Circles behind and in front of the feet, sits, stretches, curls up | Kitten, Puppy, Fox cub, Bunny, Hedgehog, Tiger cub, Wolf pup, Bear cub, Raccoon, Leopard, Skunk, Badger, Otter, Panda, Piglet, Lamb, Goat, Calf |
| Stroll | Too big or too grand to climb: walks behind, looks over, stands guard | Duck, Turtle, Penguin, Flamingo, Unicorn, Crab, Camel, Llama, Peacock, Hen, Swan, Giraffe, Zebra, Elephant, Rhino, Hippo, Croc, Kangaroo, Deer, T. rex, Long-neck dino, Lobster, Robot buddy |
| Float | Drifts round the avatar as if in water, passing behind and in front | Goldfish, Octopus, Whale, Dolphin, Shark pup, Squid, Pufferfish, Alien buddy, Ghost buddy |

**They are partners.** A companion takes on its avatar's mood: a fierce snake bares its fangs, a cute one has round eyes
and a blush. When the avatar is tapped, the companion joins in. Tapping the companion makes it do its own trick.

**How they behave.** One slow idle loop, with a bigger move every 8 to 15 seconds, at slightly random times so a class
does not move in step. It never covers the avatar's eyes or mouth. Hats, capes, wings and things held in the hand win
the space: the companion uses its other shoulder, or the feet if there is no room.

**Where they move.** The full behaviour runs in the Wardrobe, on the front page and in the reveal. In lists and live
games on the page, a companion holds its family's pose with one light movement. Inside canvas games it is a still pose.

**Drawing them.** Each family has one shared body and set of movements, and each animal is a skin on it. The first
twelve to be drawn are Snake, Dragon, Owl, Falcon, Butterfly, Monkey, Lizard, Kitten, Fox cub, Wolf pup, Octopus and
Ghost buddy. The other 59 keep their emoji but get their family's place and movement straight away, so every student's
pet improves on day one. Later batches replace the emoji.

**Nothing is lost.** Pets keep their names, prices, positions in the list and dyes, and looks do not change format. The
Wardrobe group stays "Friends"; its tab says "Companion".

## The big reveal
A panel over the Wardrobe: the screen dims, the item's rarity colour lights up behind the avatar, the avatar turns side
to side wearing the item, then plays its mood's reaction. It shows the item's name and rarity, and one button, "Nice!".
About two seconds, and a tap skips to the end.
- **Bought item:** right after "Buy and wear". It replaces today's toast.
- **Effort item (🎯 and ❄️):** the first time the Wardrobe page opens after it is earned. The buttons are "Wear it" and
  "Later". If several are waiting, one panel shows them in a row; the student taps one to try it on, and "Wear it" wears
  that one. Either button marks them all as seen: the panel never comes back for the same items.
- **Items with no picture** (titles, catchphrases, name colours, badges for the card): the reveal shows the student's
  profile card with the new text or colour on it.
- **Never in a lesson.** The Wardrobe inside a live lesson shows no effort reveals and does not mark them as seen.
- The first time this ships, everything already earned counts as seen, so nobody gets a pile of old reveals. That
  first count waits until the lesson and game totals have arrived from the server.
- What a student has seen is kept in their profile, so it follows them to another computer.

## Rules for the build
- **Saving the mood.** One tail record: tag `v`, value 1 fierce, 2 cute; nothing for classic. Write it *before* the
  other tail records, because length limits (32 characters on the Big Board's server list, 40 in lesson rows) drop
  records from the end. No server change. Older copies of the page ignore the tag and draw classic.
- **Two levels of detail.** The default is *light*: gradients only, no SVG filters. *Full* (lit, puffy parts) is asked
  for by name in an option, only where one large avatar is shown: the Wardrobe avatar, the front page card, the reveal,
  and each solo walk in the fashion show on the class screen only. Students' own screens in a lesson, every live game and
  every list or crowd use light. Light bans new filters; today's dye colour filter stays.
- **`svg()` keeps its name and options**, so its callers need no change apart from the four that ask for full detail.
  Classes that the moves and other files use (`avps`, `avbod`, `avft`, `avwv`, `walk`) stay.
- **Look-alikes in live games.** Games send the first 12 characters and add the rest back from the class list. When two
  classmates match on those 12 but differ later, both already lose their hair and outfit there; they lose the mood too and
  show as classic. This is an existing limit and is accepted.
- **Companion movement** in lists and games uses transforms only. In the full view, the Wrap family (Snake, Dragon) may
  redraw its body each frame, because a coil cannot slide any other way. All movement stops when the page is hidden or the avatar is off screen.
- **All motion** (turning, reactions, reveal, companions) is off with reduced motion: the reveal shows its final picture.
- **Each drawing's ids are unique**, as now, so many avatars can share a page.
- Any page that loads a changed file gets a new `?v=` number.
- British spelling and no em dashes in student-facing text.

## Performance target
Measured in the sample, in a browser with no graphics card, 30 moving avatars at 110 px: light 60 frames a second (the
same as today's), full detail about 37. The build must keep light avatars level with the flat ones on the same test, and
again in stage 2 with a companion on every avatar.

## Checks before it is finished
- Every item in every category draws without errors in all three moods.
- Contact sheets of every character, hat, hair, extra and outfit in all three moods, looked at by eye, with misfits
  fixed. The sample was only checked by eye on six characters.
- Every old look code decodes to the same parts as before; a mood survives encode, decode and each length limit.
- Dark skin tones and dark colours keep readable eyes, mouths and outlines in all moods, at 44 px too.
- Stage 2: every pet in its family's place, on all moods, with a tall hat, a cape, wings and a held item, checked by eye;
  the face is never covered.
- The Wardrobe, front page, a lesson lobby and Lane Clash are opened and looked at on desktop and phone widths.
- The teacher tries it on a school laptop before each stage is merged.

## Approaches considered
1. **Relight the existing drawings (chosen).** Same parts, redrawn with shading, plus new shapes and faces for moods.
   Everything students own carries over, it runs in every game, and one change reaches almost every page. It turns only
   partly and has no back view.
2. **Real 3D models.** A full turn, but a few hundred parts to remodel or lose, and heavy with a class on screen.
3. **Moods as items to buy.** More to earn, but it would put the main thing the teacher asked for behind coins.
   Rejected: moods are free, and later items can grow differently in each mood.

For companions: **shared family bodies with animal skins (chosen)** make 71 animals possible and keep movement consistent.
Animating the emoji alone is quick, but an emoji cannot coil or land. A separate drawing and animation for every animal
would look best and take far longer.

The teacher picked the look by seeing the sample, and asked for companions that wrap, perch and move around. Free moods, the default of Classic, the button layout, the reveal
details, the six families, the first twelve animals and the two stages are proposals in this document.

## Left to the builder
How the drawing code is split between files, exact shapes and colours within the sample's look, animation timings, and
the test layout.

## Reference code
`docs/superpowers/specs/2026-12-22-avatar-moods/` holds the sample's drawing code (`svg3.js`) and page (`index.html`), and the
companion sample (`companions.js`, `companions.html`).
It is throwaway: a guide to shapes, shading and the turn, not code to ship as it is.
