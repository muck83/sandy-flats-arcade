# Avatar moods, stage 1 (looks) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give every avatar the 3D look with free fierce, classic and cute moods, an avatar you can turn and tap in the Wardrobe, and a big reveal for new items.

**Architecture:** The drawing stays in `sfa-avatar.js`, because 37 pages load it: `svg()` is rewritten in place and keeps its name and options. The mood is one more tail record in the look code. Turning, tapping and the reveal go in a new file, `sfa-avatar-play.js`, that only pages with a Wardrobe load; the Wardrobe works without it.

**Tech Stack:** Plain ES5-style browser JavaScript in IIFEs, SVG strings, CSS animation, `node --test`, Playwright for browser checks.

**Spec:** `docs/superpowers/specs/2026-12-22-avatar-moods-design.md`. Reference drawing code: `docs/superpowers/specs/2026-12-22-avatar-moods/svg3.js` (`svg3`, `pose3`, `fierceEyes` and so on). Stage 2 (companions) is not in this plan.

## Global Constraints

- Moods are free for everyone and never give an advantage. Classic is the default; nobody's mood changes unless they choose it.
- No item, coin, price, saved look or list position changes. New look data goes only in the tail.
- Mood record: tag `v`, value `1` fierce, `2` cute, nothing for classic, written before every other tail record. No change to `backend/Code.gs`.
- `svg(code, o)` keeps its name and options (`size`, `walk`, `still`, `bg`, `label`). The classes `av`, `avps`, `avbod`, `avft l/r`, `avwv`, `avgh`, `avpet`, `avtr` stay.
- Default detail is light: no new SVG filters (the dye colour filter stays). Full detail only with `full: true`, only in the Wardrobe avatar, front page card, reveal, and fashion show solo walk on the class screen.
- Light avatars must be as fast as the flat ones: 30 moving at 110 px.
- Fierce is cartoon-monster fierce: no blood, wounds or weapons. The Blob character gets no claws, spikes or fangs. Ghost keeps its shape.
- Pets stay emoji. No wording from the books that inspired companions.
- All motion is off with reduced motion.
- Student-facing text: British spelling, no em dashes.
- No screenshots or test output in the repo. Scratch files go in the session scratchpad.
- After every task, `node --test tools/avatar/test/*.test.js fighters/test/*.test.js showdown/test/*.test.js` passes.

## Review Focus

1. The Spin move flips the avatar, and flipping turns lit parts black. Full detail must stay correctly coloured while spinning. (Task 2)
2. The server's totals arrive late or not at all. Old effort items must not show up as new. (Task 5)
3. A finger on the avatar while scrolling a phone page: the page scrolls, and it is not taken as a tap. (Task 4)
4. A damaged or very old look code (7 characters, or mood value 9) draws as classic with the right parts. (Task 1)
5. A page has the Wardrobe but not `sfa-avatar-play.js`: buying and mood buttons still work. (Task 4)

## Files

| File | Responsibility |
| --- | --- |
| `sfa-avatar.js` | mood in the look code, drawing, `pose`, earned-item bookkeeping |
| `sfa-avatar-play.js` (new) | turn, tap reactions, reveal panel, and their CSS |
| `sfa-wardrobe.js` | mood buttons, using the play file, when to reveal |
| `sfa-quests.js`, `sfa-show.js` | ask for full detail |
| `tools/avatar/test/load.js` (new) | loads `sfa-avatar.js` in Node with a stub page |
| `tools/avatar/test/*.test.js` (new) | unit tests |
| `tools/avatar/sheet.html` (new) | contact sheets for checking by eye, and the speed test |
| `tools/avatar/check.js` (new) | Playwright checks; run with `node tools/avatar/check.js [name]` |

---

### Task 1: The mood in the look code

**Files:** Modify `sfa-avatar.js` (`DYETAG`, `decode`, `encExt`, exports). Create `tools/avatar/test/load.js`, `tools/avatar/test/look.test.js`, `tools/avatar/test/looks-before.json`.

**Interfaces:**
- Produces: `decode(code).v` is `0 | 1 | 2`; `encode(L)` and `setLook` write it; `SFA_AVATAR.MOODS = [{ n: 'Classic', e: '🙂' }, { n: 'Fierce', e: '😈' }, { n: 'Cute', e: '🥰' }]`; `load()` from `load.js` returns a fresh `SFA_AVATAR`, taking an optional starting `g99` profile.

- [ ] **Step 1: Make the fixture before changing any code.** Write `load.js`, then use it to save 300 `[code, decoded]` pairs to `looks-before.json`: 100 `defLook` codes, 100 random full looks with extras, dyes and items past 35, 100 cut to 7, 12, 32 or 40 characters.
- [ ] **Step 2: Write the failing tests** in `look.test.js`:

```js
test('old codes decode to the same parts, as classic', function () {
  BEFORE.forEach(function (r) { var d = A.decode(r[0]); assert.equal(d.v, 0); delete d.v; assert.deepEqual(plain(d), r[1]); });
});
test('a mood survives encode, decode, setLook and every length limit', function () {
  [1, 2].forEach(function (v) {
    var L = A.decode(BUSY); L.v = v; var c = A.encode(L);          // BUSY: 4 extras past 35, 3 dyes, 3 badges
    assert.equal(A.decode(c).v, v);
    assert.equal(A.decode(A.myLook(A.setLook({}, c))).v, v);
    [32, 40, 80].forEach(function (n) { assert.equal(A.decode(A.fit(c, n)).v, v); });
    assert.equal(A.decode(A.fromWire('lk1;' + c.slice(0, 12) + ';3;' + c.slice(12, 52))).v, v);
  });
});
test('a mood value nobody has is classic', function () { assert.equal(A.decode(A.encode({ v: 1 }).replace(/v1$/, 'v9')).v, 0); });
test('classic adds nothing to a code', function () { assert.equal(A.encode({ b: 2, v: 0 }), A.encode({ b: 2 })); });
```

- [ ] **Step 3: Run** `node --test tools/avatar/test/look.test.js`. Expected: the mood tests FAIL.
- [ ] **Step 4: Implement.** In `encExt`, push the mood record before `encClassic(L, rec)` runs. Add the tag to the comment that lists the tail tags.
- [ ] **Step 5: Run the tests.** Expected: PASS.
- [ ] **Step 6: Commit** `Avatars: a look can carry a mood`.

### Task 2: The new drawing style (classic)

**Files:** Modify `sfa-avatar.js` (`svg`, new helpers beside it, exports). Create `tools/avatar/sheet.html`, `tools/avatar/check.js`, `tools/avatar/test/draw.test.js`.

**Interfaces:**
- Consumes: `load()`.
- Produces: `svg(code, { full: true })`; `SFA_AVATAR.pose(svgEl, yaw, pitch)`, both from -1 to 1, moving `[data-z]` layers; one `<g class="avmd">` around the whole figure (not the shadow or pet) for reactions. `sheet.html?k=<part>&mood=<0|1|2>&full=<0|1>&size=<px>` draws every item of a part; `sheet.html?speed=<light|full|flat>` shows 30 moving avatars and writes frames a second to `document.title`.

- [ ] **Step 1: Save the flat drawing for the speed test only.** Copy today's `sfa-avatar.js` to the session scratchpad; `sheet.html?speed=flat&src=<url>` loads it. It is not committed.
- [ ] **Step 2: Write the failing tests** in `draw.test.js`. For every item of every part in `ALL`, with `full` on and off:

```js
assert.ok(!/undefined|NaN/.test(s), name);
assert.ok(balanced(s), name);                                    // every tag closes
ids(s).forEach(function (id) { assert.equal(count(s, id), 1); }); // and no id is shared by two calls
usedIds(s).forEach(function (id) { assert.ok(ids(s).indexOf(id) >= 0, name + ' uses ' + id); });
if (!full) assert.ok(!/<fe(Gaussian|Diffuse|Specular|Drop)/.test(s), name);
```

  Also: `svg()` keeps `width`, `height`, `viewBox="-20 -24 160 184"` and `aria-label`; the kept class names appear; a dyed hat, extra and pet each still have their colour filter; `svg(spin, { full: true })` (move 6) has no lighting filter.
- [ ] **Step 3: Run them.** Expected: FAIL.
- [ ] **Step 4: Rewrite `svg()`** from the sample's `svg3`, with these differences: `full` replaces the inverse of `lite`; pet dye is kept (the sample dropped it); full detail falls back to light for the Spin move; the page's `label` is unchanged. Remove the flat drawing code that nothing uses any more.
- [ ] **Step 5: Run the unit tests.** Expected: PASS.
- [ ] **Step 6: Look at the contact sheets** at 120 px and 44 px: `k`, `h`, `r`, `a`, `o`, `e`, `m`, `f`, `w`, `b`. Fix parts that vanish, clip, lose their outline or hide the face. Dark bodies (Shadow, Midnight, Cocoa, Espresso) keep readable eyes, mouth and outline at 44 px.
- [ ] **Step 7: Speed.** `node tools/avatar/check.js speed` compares flat and light, three 4-second runs each, one after the other. Expected: light is within 5% of flat.
- [ ] **Step 8: Commit** `Avatars: a rounded 3D look with bold outlines`.

### Task 3: Fierce and cute

**Files:** Modify `sfa-avatar.js`, `tools/avatar/test/draw.test.js`.

**Interfaces:**
- Consumes: `decode().v`, `svg`, `MOODS`.
- Produces: `svg()` draws the look's own mood. No mood option: callers cannot set it apart from the look.

- [ ] **Step 1: Write the failing tests:** the Task 2 checks for `v` 1 and 2; and

```js
var EYES = [0, 1, 2, 3, 6, 7, 8, 9, 13, 14, 18], MOUTHS = [0, 1, 2, 4, 7, 10, 11, 12, 13];
// within a mood no two everyday faces draw the same; and each differs from its own classic face
// every other eye and mouth draws the same shapes in all three moods, except Robot visor (16) when fierce
// Blob fierce has no class avclaw, avspike or avfang; Bear fierce has all three
// Ghost has the same body path in all three moods
```

- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Bodies, light, claws and spikes** from the sample (`FBODY`, `CBODY`, `GLOW`), adding the classes named in the test.
- [ ] **Step 4: Everyday faces.** `moodEyes(v, mood, glow, human)` and `moodMouth(v, mood, human, dark)` start from the sample's fierce and cute face, and keep what makes each item itself:

| Eyes | Fierce | Cute |
| --- | --- | --- |
| Round | the sample's fierce eye | the sample's cute eye |
| Happy | narrowed, smiling slits that glow | big closed curves with lashes |
| Sleepy | half-lidded glare | heavy lids over shiny eyes |
| Big | larger, wide open | largest, three highlights |
| Wink | one glare, one hard slash | one shiny eye, one soft curve |
| Side-eye | pupils hard to one side | shiny eyes looking to one side |
| Chill | low flat lids, pupils half hidden | relaxed lids, small smile lines |
| Anime sparkle | glowing iris with a sharp star | star highlights |
| Angry | heaviest brows, creased between | tiny brows, puffed look |
| Sus | thin slits | thin, one brow raised |
| Lashes | sharp winged lashes | long curled lashes |

| Mouths | Fierce | Cute |
| --- | --- | --- |
| Smile | closed smile, two fangs | the sample's cute mouth |
| Grin | the sample's jagged grin | open happy grin, one tooth |
| Oh! | round roar ringed with teeth | tiny round "o" |
| Smirk | one side up, one fang | small one-sided smile |
| Cat mouth :3 | cat mouth with fangs | cat mouth, tongue tip |
| Laughing | widest laugh, all teeth | open laugh, pink tongue |
| Nervous | clenched zigzag teeth | wobbly line, sweat drop |
| Bunny teeth | two long sharp front teeth | two tiny square teeth |
| Pout | snarl, turned down | small pout, puffed cheeks |

  On the Blob, fierce mouths use flat gritted teeth in place of fangs, and the eyes are white with dark pupils in place of glowing.
- [ ] **Step 5: Run the unit tests.** Expected: PASS.
- [ ] **Step 6: Look at the contact sheets** in both moods for all parts listed in Task 2, at 120 and 44 px. Glasses, headsets, hijabs, long hair, held items and outfits must fit both body shapes and leave the face visible.
- [ ] **Step 7: Run** `node tools/avatar/check.js speed` with a mix of moods. Expected: within 5% of flat.
- [ ] **Step 8: Commit** `Avatars: fierce and cute moods`.

### Task 4: The Wardrobe avatar: pick a mood, turn it, tap it

**Files:** Create `sfa-avatar-play.js`. Modify `sfa-wardrobe.js`, `sfa-quests.js` (the 190 px front page card), `sfa-show.js` (solo walk: `full: A.MODE === 'screen'`), `avatar.html`, `lesson.html`, `lesson-practice.html`, `tools/avatar/check.js`.

**Interfaces:**
- Consumes: `pose`, `MOODS`, `svg(…, { full: true })`, `.avmd`.
- Produces: `SFA_PLAY.attach(holder, { v, yaw, intro }) -> { react(), yaw(), destroy() }`. `holder` is the element around the SVG.

- [ ] **Step 1: Write the failing browser checks** (`check.js wardrobe`), at 1200 px and 390 px wide:
  - three buttons "😈 Fierce", "🙂 Classic", "🥰 Cute" sit under the avatar; Classic has `aria-pressed="true"` for a new student;
  - tapping Fierce changes the avatar and the shop pictures at once; Undo returns to Classic; a saved look brings its mood back;
  - picking a new hat while Fierce keeps the mood; "Surprise me" 40 times gives all three moods;
  - a 100 px sideways drag turns the avatar and plays no reaction; a tap plays one; ArrowLeft, ArrowRight, Enter and Space do the same from the keyboard;
  - on a touch screen, a vertical swipe that starts on the avatar scrolls the page and plays no reaction;
  - with reduced motion, nothing animates by itself, and dragging and the arrow keys still turn it;
  - with `sfa-avatar-play.js` blocked, the mood buttons and buying still work and the console has no errors.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Write `sfa-avatar-play.js`.** 150 px of drag is a full turn; under 8 px of movement is a tap; `touch-action: pan-y`. Reactions are classes on the SVG that animate `.avmd`: fierce lunge and shake .7 s, classic hop .6 s, cute squish .8 s, with the sample's keyframes. `intro` turns it once, a little to each side, when the page opens. It listens for nothing after `destroy()`.
- [ ] **Step 4: Wire the Wardrobe.** Copy `v` in `clone()`. Keep the turn across redraws. Buttons use the existing `wdbtn` style and fit one row at 360 px. `holder` has `tabindex="0"`, `role="button"` and the label "Your avatar. Tap to play, drag to turn."
- [ ] **Step 5: Run** `node tools/avatar/check.js wardrobe`. Expected: PASS.
- [ ] **Step 6: Commit** `Wardrobe: pick a mood, turn your avatar and tap it`.

### Task 5: The big reveal

**Files:** Modify `sfa-avatar.js`, `sfa-avatar-play.js`, `sfa-wardrobe.js`, `avatar.html` (`mount(box, { reveals: true })`), `tools/avatar/check.js`. Create `tools/avatar/test/fresh.test.js`.

**Interfaces:**
- Consumes: `attach`, `rarity`, `RARE`, `card`, `owns`.
- Produces: `SFA_AVATAR.freshEarned(P) -> [{ k, i, it }]`; `SFA_AVATAR.markSeen(P) -> P`, which records every effort item owned now in `P.seenU` (an array such as `['h12', 'u19']`); `SFA_PLAY.reveal({ look, items, earned, wear(item), done() })`.

- [ ] **Step 1: Write the failing unit tests** in `fresh.test.js`:
  - a profile with no `seenU` returns `[]`, however much it has earned;
  - after `markSeen`, crossing an item's need returns exactly that item; after `markSeen` again, `[]`;
  - bought items are never returned; a corrupt `seenU` (a string) acts as missing.
- [ ] **Step 2: Write the failing browser checks** (`check.js reveal`):
  - buying a hat shows one panel with its name, its rarity and "Nice!", no toast, and the coins are taken once even on a double tap;
  - a tap during the first two seconds jumps to the end; Escape closes it; focus returns to the Wardrobe;
  - two earned items show in one panel; tapping one tries it on; "Wear it" wears that one; "Later" wears nothing; neither comes back after a reload;
  - a title, a catchphrase and a name colour show on the profile card;
  - signed in, with server totals delayed 3 seconds: no panel for old items, before or after they arrive; if the request fails, no panel and `seenU` is not written;
  - no effort panel in the Wardrobe opened from `lesson.html`, and `seenU` is unchanged by it or by the hidden wallet mount;
  - with reduced motion the panel opens on its final picture.
- [ ] **Step 3: Run both.** Expected: FAIL.
- [ ] **Step 4: Implement.** `sfa-wardrobe.js` checks for earned items only with `opt.reveals`, a signed-in student, game totals received and the lesson count finished: a profile without `seenU` gets `markSeen`, any other gets the panel for `freshEarned`. Either button calls `markSeen` and saves. The panel dims the page, lights the rarity colour behind the avatar, turns it side to side, then plays the reaction, in about 2 s. Titles, catchphrases and name colours use `card()`. Without the play file, buying keeps today's toast.
- [ ] **Step 5: Run the unit tests and** `node tools/avatar/check.js reveal`. Expected: PASS.
- [ ] **Step 6: Commit** `Wardrobe: a big reveal for new items`.

### Task 6: Every page, and the notes

**Files:** Modify every page that loads a changed file (`?v=20261222a`), `avatar.html` (intro text), `README.md` or `SETUP.md` where they describe avatars, the header comments of `sfa-avatar.js` and `sfa-wardrobe.js`, `tools/avatar/check.js`.

- [ ] **Step 1: New version numbers.** Also find `?v=` strings inside `.js` files that load the changed files. Check: `grep -rhoE "sfa-(avatar|avatar-play|wardrobe|quests|show)\.js\?v=[0-9a-z]+" --include=*.html --include=*.js . | sort | uniq -c` shows one version for each file.
- [ ] **Step 2: Intro text on `avatar.html`:** add "Pick a mood: fierce, classic or cute. Drag your avatar to turn it, and tap it to see what it does."
- [ ] **Step 3: `check.js pages`** opens these at 1366 px and 390 px with a student in each mood, fails on any page error, and saves screenshots to the scratchpad: `index.html`, `avatar.html`, `trophies.html`, `class.html`, `lesson.html` (lobby), `showoff-u2.html`, `showdown.html?host&local`, `fighters.html?host&local`, `squeeze.html`, and a Lane Clash board. Look at each one. Expected: no clipped avatars, readable faces, no page errors that `main` does not also have.
- [ ] **Step 4: Canvas games.** Check that a Lane Clash hero drawn from the SVG image shows its mood, and that the image loads in Chromium and WebKit if WebKit is installed; if it is not, say so in the hand-over.
- [ ] **Step 5: Run every unit test and every browser check once more.** Expected: PASS.
- [ ] **Step 6: Commit** `Avatars: new look on every page`. Push the branch. Do not open a pull request or merge.
- [ ] **Step 7: Hand over** with the one check only the teacher can do: open the Wardrobe and a live game on a school laptop before merging.
