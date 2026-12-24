/* Sandy Flats Arcade: avatars, the wardrobe and the coin wallet.
   Every student has a little character drawn in SVG: a colour, eyes, a mouth, a hat, an extra, a trail, a name colour,
   a character type (cat, bunny, robot...) and a pet.
   Since 2026-12-22 every avatar is drawn as a lit, rounded figure (see svg()) and has a mood: classic, fierce or cute (MOODS).
   A look is 9 base-36 characters (one per part, in that order), e.g. "120350030", plus up to 3 more for extra extras
   worn together (see wear()). Older 7-character looks still work: a missing part counts as 0 (the plain blob, no pet).
   One character per part means a list can hold at most 36 items (0-9, a-z). Basic parts are free; the rest cost coins, and the best ones
   also need an arcade level. New items only ever go on the END of a list, because looks and purchases use positions.
   Since 2026-11 a look can also carry an EXTENDED part (characters 13 on): hair, hair colour, outfit, outfit colour,
   pattern, face detail, backdrop, move, title, catchphrase and favourite badges. See CAT.r onwards and join().
   Coins are worked out from everything the student has done (arcade game levels and certificates, live-game XP,
   lesson answers, Climb), minus what they've spent. What they own, spend and wear lives in the arcade profile
   (the reserved game 'g99', shared with the arcade level), so it follows them to another computer. */
(function () {
  'use strict';
  var SFA = window.SFA = window.SFA || {};
  if (window.SFA_AVATAR) return;

  var CAT = {
    b: { name: 'Colour', items: [
      { n: 'Sky', c: '#53B7FF' }, { n: 'Mint', c: '#4FD97A' }, { n: 'Coral', c: '#FF7A6B' }, { n: 'Grape', c: '#9B6BFF' },
      { n: 'Sunny', c: '#FFD23F', p: 30 }, { n: 'Bubblegum', c: '#FF8FD1', p: 30 }, { n: 'Ocean', c: '#2E6BD9', p: 50 }, { n: 'Lava', c: '#E8452C', p: 50 },
      { n: 'Galaxy', c: '#5B3FC4', fx: 'galaxy', p: 150, lv: 4 }, { n: 'Solid gold', c: '#FFC107', fx: 'gold', p: 300, lv: 8 },
      { n: 'Neon lime', c: '#B6FF2E', p: 40 }, { n: 'Lilac', c: '#C8A2FF', p: 40 }, { n: 'Peach', c: '#FFB38A', p: 30 }, { n: 'Teal', c: '#1FC7B6', p: 30 },
      { n: 'Shadow', c: '#4A4A6A', p: 60 }, { n: 'Camo', c: '#6B8E4E', fx: 'camo', p: 100, lv: 2 }, { n: 'Cotton candy', c: '#FFB3E1', fx: 'candy', p: 100, lv: 2 },
      { n: 'Slime', c: '#7FE04A', fx: 'slime', p: 120, lv: 3 }, { n: 'Sunset', c: '#FF8A5B', fx: 'sunset', p: 150, lv: 3 },
      { n: 'Holographic', c: '#D9B8FF', fx: 'holo', p: 250, lv: 6 }, { n: 'Rainbow', c: '#FFE14D', fx: 'rainbow', p: 300, lv: 9 },
      { n: 'Mango', c: '#FFA53B', p: 30 }, { n: 'Cherry', c: '#D7263D', p: 50 }, { n: 'Forest', c: '#2F8F4E', p: 50 }, { n: 'Ice', c: '#BFEFFF', p: 40 },
      { n: 'Midnight', c: '#232A6B', p: 60 }, { n: 'Cow print', c: '#FFFFFF', fx: 'cow', p: 100, lv: 2 }, { n: 'Strawberry', c: '#FF4D6A', fx: 'berry', p: 120, lv: 3 },
      { n: 'Aurora', c: '#3B8BFF', fx: 'aurora', p: 200, lv: 5 },
      // natural skin tones, all free
      { n: 'Porcelain', c: '#FFE0C4' }, { n: 'Warm sand', c: '#F3C6A0' }, { n: 'Honey', c: '#E0AC7A' }, { n: 'Almond', c: '#C98F5E' }, { n: 'Chestnut', c: '#A8703F' }, { n: 'Cocoa', c: '#875230' }, { n: 'Espresso', c: '#6A3F25' }] },
    e: { name: 'Eyes', items: [{ n: 'Round' }, { n: 'Happy' }, { n: 'Sleepy', p: 20 }, { n: 'Big', p: 30 }, { n: 'Star eyes', p: 80, lv: 3 }, { n: 'Heart eyes', p: 80, lv: 5 },
      { n: 'Wink', p: 30 }, { n: 'Side-eye', p: 40 }, { n: 'Chill', p: 40 }, { n: 'Anime sparkle', p: 80, lv: 2 }, { n: 'Dizzy', p: 60 }, { n: 'Laser eyes', p: 200, lv: 7 }, { n: 'Happy tears', p: 60 },
      { n: 'Angry', p: 30 }, { n: 'Sus', p: 40 }, { n: 'Crying', p: 40 }, { n: 'Robot visor', p: 150, lv: 4 }, { n: 'Money eyes', p: 100, lv: 3 }, { n: 'Lashes', p: 30 }] },
    m: { name: 'Mouth', items: [{ n: 'Smile' }, { n: 'Grin' }, { n: 'Oh!', p: 20 }, { n: 'Tongue out', p: 30 }, { n: 'Smirk', p: 30 },
      { n: 'Braces', p: 30 }, { n: 'Fangs', p: 40 }, { n: 'Cat mouth :3', p: 30 }, { n: 'Bubblegum', p: 60, lv: 2 }, { n: 'Moustache', p: 50 }, { n: 'Laughing', p: 40 }, { n: 'Nervous', p: 20 }, { n: 'Bunny teeth', p: 30 },
      { n: 'Pout', p: 20 }, { n: 'Zipped', p: 30 }, { n: 'Wobbly', p: 20 }, { n: 'Lollipop', p: 60, lv: 2 }, { n: 'Beard', p: 80, lv: 3 }, { n: 'Whistle', p: 30 }] },
    h: { name: 'Hat', items: [{ n: 'No hat' }, { n: 'Cap', p: 40 }, { n: 'Beanie', p: 40 }, { n: 'Party hat', p: 50 }, { n: 'Headphones', p: 60 }, { n: 'Top hat', p: 80 },
      { n: 'Cowboy hat', p: 80 }, { n: 'Wizard hat', p: 120, lv: 3 }, { n: 'Viking helmet', p: 120, lv: 4 }, { n: 'Crown', p: 250, lv: 5 }, { n: 'Halo', p: 250, lv: 7 },
      { n: 'Backwards cap', p: 40 }, { n: 'Bucket hat', p: 50 }, { n: 'Frog hat', p: 80 }, { n: 'Cat-ear headphones', p: 90, lv: 2 }, { n: 'Chef hat', p: 60 },
      { n: 'Graduation cap', p: 100, lv: 3 }, { n: 'Pirate hat', p: 90, lv: 2 }, { n: 'Astronaut helmet', p: 200, lv: 6 }, { n: 'Flower crown', p: 70 },
      { n: 'Headband', p: 30 }, { n: 'Mushroom hat', p: 80, lv: 2 }, { n: 'Propeller cap', p: 60 },
      { n: 'Beret', p: 50 }, { n: 'Hard hat', p: 60 }, { n: 'Witch hat', p: 120, lv: 3 }, { n: 'Santa hat', p: 80 }, { n: 'Tiara', p: 150, lv: 4 },
      { n: 'Devil horns', p: 100, lv: 2 }, { n: 'Traffic cone', p: 60 }, { n: 'Sprout', p: 30 },
      // free head coverings (they take the outfit colour) and a bow
      { n: 'Hijab' }, { n: 'Turban' }, { n: 'Kufi' }, { n: 'Head wrap' }, { n: 'Hair bow' }] },
    // extras can be worn together, up to MAXX at once, but only one per spot (s): a second pair of glasses swaps the first
    a: { name: 'Extras', items: [{ n: 'Nothing' }, { n: 'Glasses', p: 30, s: 'face' }, { n: 'Bow tie', p: 30, s: 'neck' }, { n: 'Scarf', p: 40, s: 'neck' }, { n: 'Sunglasses', p: 60, s: 'face' },
      { n: 'Medal', p: 100, lv: 4, s: 'neck' }, { n: 'Cape', p: 150, lv: 3, s: 'back' }, { n: 'Wings', p: 300, lv: 6, s: 'back' },
      { n: 'Gaming headset', p: 80, lv: 2, s: 'ears' }, { n: 'Pi chain', p: 60, s: 'neck' }, { n: 'Boba tea', p: 50, s: 'hand' }, { n: 'Skateboard', p: 100, lv: 2, s: 'feet' }, { n: 'Basketball', p: 60, s: 'lhand' },
      { n: 'Game controller', p: 70, s: 'held' }, { n: 'Backpack', p: 50, s: 'back' }, { n: 'Phone', p: 50, s: 'hand' }, { n: 'Guitar', p: 150, lv: 3, s: 'held hand' }, { n: 'Earbuds', p: 40, s: 'ears' },
      { n: 'Ice cream', p: 40, s: 'hand' },
      { n: 'Monocle', p: 80, lv: 2, s: 'face' }, { n: 'Heart shades', p: 70, s: 'face' }, { n: 'Clown nose', p: 40, s: 'nose' }, { n: 'Gold chain', p: 150, lv: 4, s: 'neck' },
      { n: 'Bandana', p: 40, s: 'neck' }, { n: 'Pizza slice', p: 50, s: 'hand' }, { n: 'Magic wand', p: 120, lv: 3, s: 'hand' }, { n: 'Balloon', p: 50, s: 'lhand' },
      { n: 'Shield', p: 100, lv: 2, s: 'lhand' }, { n: 'Jetpack', p: 250, lv: 6, s: 'back' }, { n: 'Fairy wings', p: 200, lv: 5, s: 'back' }, { n: 'Hoverboard', p: 250, lv: 7, s: 'feet' }] },
    t: { name: 'Trail', items: [{ n: 'No trail' }, { n: 'Sparkles', e: '✨', p: 60 }, { n: 'Hearts', e: '💖', p: 60 }, { n: 'Music', e: '🎵', p: 60 }, { n: 'Stars', e: '⭐', p: 100, lv: 2 }, { n: 'Flames', e: '🔥', p: 150, lv: 3 }, { n: 'Rainbow', e: '🌈', p: 250, lv: 6 },
      { n: 'Lightning', e: '⚡', p: 60 }, { n: 'Bubbles', e: '🫧', p: 60 }, { n: 'Confetti', e: '🎉', p: 80 }, { n: 'Sakura', e: '🌸', p: 80 }, { n: 'Snow', e: '❄️', p: 80 },
      { n: 'Butterflies', e: '🦋', p: 100, lv: 2 }, { n: 'Dead funny', e: '💀', p: 100, lv: 2 }, { n: 'Moai', e: '🗿', p: 120, lv: 3 }, { n: 'Pixel aliens', e: '👾', p: 120, lv: 3 },
      { n: 'Money rain', e: '💸', p: 150, lv: 4 }, { n: 'Galaxy', e: '🌌', p: 200, lv: 5 }, { n: 'Diamonds', e: '💎', p: 250, lv: 7 },
      { n: 'Leaves', e: '🍃', p: 60 }, { n: 'Clovers', e: '🍀', p: 60 }, { n: 'Paw prints', e: '🐾', p: 60 }, { n: 'Pizza', e: '🍕', p: 80 }, { n: 'Cookies', e: '🍪', p: 80 },
      { n: 'Bats', e: '🦇', p: 100, lv: 2 }, { n: 'Ghosts', e: '👻', p: 100, lv: 2 }, { n: 'Rockets', e: '🚀', p: 150, lv: 3 }, { n: 'Crowns', e: '👑', p: 200, lv: 5 }, { n: 'Fireworks', e: '🎆', p: 250, lv: 6 },
      { n: 'Plus signs', e: '➕' }, { n: 'Footballs', e: '⚽', p: 60 }, { n: 'Palm trees', e: '🌴', p: 60 }, { n: 'Moons', e: '🌙', p: 80 },
      { n: 'Comets', e: '☄️', u: ['streak', 5], r: 3 }, { n: 'Bright ideas', e: '💡', u: ['fix', 5], r: 2 }, { n: 'Lucky stars', e: '🌟', u: ['quests', 10], r: 2 }] },
    n: { name: 'Name colour', items: [{ n: 'White' }, { n: 'Mint', p: 20 }, { n: 'Pink', p: 20 }, { n: 'Sky', p: 20 }, { n: 'Gold', p: 150, lv: 8 }, { n: 'Rainbow', p: 300, lv: 10 },
      { n: 'Neon', p: 40 }, { n: 'Lilac', p: 20 }, { n: 'Orange', p: 20 }, { n: 'Toxic green', p: 100, lv: 2 }, { n: 'Fire', p: 120, lv: 3 }, { n: 'Ice', p: 120, lv: 3 },
      { n: 'Galaxy', p: 200, lv: 5 }, { n: 'Holographic', p: 300, lv: 9 },
      { n: 'Coral', p: 20 }, { n: 'Aqua', p: 20 }, { n: 'Candy', p: 100, lv: 2 }, { n: 'Sunset', p: 120, lv: 3 }, { n: 'Glitch', p: 200, lv: 6 }, { n: 'Ocean', p: 100, lv: 2 }] },
    // the character under everything: 0 is the original blob, the rest add ears, horns, tails and so on
    k: { name: 'Character', items: [{ n: 'Blob' }, { n: 'Cat' }, { n: 'Bear' }, { n: 'Bunny' }, { n: 'Frog', p: 40 }, { n: 'Penguin', p: 50 }, { n: 'Fox', p: 60 },
      { n: 'Capybara', p: 80 }, { n: 'Axolotl', p: 100, lv: 2 }, { n: 'Robot', p: 120, lv: 3 }, { n: 'Ghost', p: 120, lv: 3 }, { n: 'Alien', p: 150, lv: 4 },
      { n: 'Dino', p: 150, lv: 4 }, { n: 'Unicorn', p: 200, lv: 6 }, { n: 'Dragon', p: 300, lv: 8 },
      { n: 'Mouse', p: 40 }, { n: 'Pig', p: 40 }, { n: 'Owl', p: 80, lv: 2 }, { n: 'Shark', p: 150, lv: 3 }, { n: 'Lion', p: 150, lv: 4 }] },
    // a little friend by the avatar's feet
    p: { name: 'Pet', items: [{ n: 'No pet' }, { n: 'Kitten', e: '🐱', p: 40 }, { n: 'Puppy', e: '🐶', p: 40 }, { n: 'Hamster', e: '🐹', p: 50 }, { n: 'Froggy', e: '🐸', p: 50 },
      { n: 'Duck', e: '🦆', p: 60 }, { n: 'Turtle', e: '🐢', p: 60 }, { n: 'Penguin', e: '🐧', p: 80 }, { n: 'Otter', e: '🦦', p: 100, lv: 2 }, { n: 'Octopus', e: '🐙', p: 120, lv: 3 },
      { n: 'Fox cub', e: '🦊', p: 120, lv: 3 }, { n: 'Panda', e: '🐼', p: 150, lv: 4 }, { n: 'T. rex', e: '🦖', p: 200, lv: 5 }, { n: 'Dragon', e: '🐉', p: 300, lv: 8 },
      { n: 'Bunny', e: '🐰', p: 50 }, { n: 'Bee', e: '🐝', p: 50 }, { n: 'Snail', e: '🐌', p: 40 }, { n: 'Hedgehog', e: '🦔', p: 80 }, { n: 'Parrot', e: '🦜', p: 100, lv: 2 },
      { n: 'Sloth', e: '🦥', p: 120, lv: 3 }, { n: 'Flamingo', e: '🦩', p: 120, lv: 3 }, { n: 'Unicorn', e: '🦄', p: 250, lv: 7 },
      { n: 'Chick', e: '🐥' }, { n: 'Goldfish', e: '🐠' }, { n: 'Ladybird', e: '🐞' }, { n: 'Koala', e: '🐨', p: 60 }, { n: 'Monkey', e: '🐵', p: 60 }, { n: 'Owl', e: '🦉', p: 80 },
      { n: 'Crab', e: '🦀', p: 60 }, { n: 'Camel', e: '🐫', p: 80 }, { n: 'Llama', e: '🦙', p: 100, lv: 2 }, { n: 'Falcon', e: '🦅', p: 120, lv: 3 }, { n: 'Tiger cub', e: '🐯', p: 120, lv: 3 },
      { n: 'Butterfly', e: '🦋', u: ['retry', 3], r: 2 }, { n: 'Robot buddy', e: '🤖', u: ['tries', 150], r: 3 }, { n: 'Peacock', e: '🦚', u: ['days', 10], r: 3 }] }
  };
  var ORDER = ['b', 'e', 'm', 'h', 'a', 't', 'n', 'k', 'p'];

  /* ---------- more ways to look like you: hair, outfits, face details, backdrops, moves, a title, a catchphrase ----------
     These ride in the EXTENDED part of a look: characters 13 onwards (the first 12 are the classic look above, padded
     with 0s). One character per part, in XORDER, then up to 3 favourite badges. A missing character counts as 0 (none),
     so every older look draws exactly as it always did, and anything that only keeps the first 12 characters (the live
     games' "zlookx1" rows) still shows the classic part.
     u: [stat, need] marks an item that is EARNED by effort (showing up, trying, retrying…) and can never be bought.
     r: its rarity (0 common … 4 legendary) when the price doesn't say. Same rule as above: new items go on the END. */
  CAT.r = { name: 'Hair', items: [{ n: 'No hair' }, { n: 'Short crop' }, { n: 'Side swoop' }, { n: 'Fringe' }, { n: 'Spiky' }, { n: 'Curly' }, { n: 'Afro' }, { n: 'Puffs' },
    { n: 'Long straight' }, { n: 'Long wavy' }, { n: 'Bob' }, { n: 'Ponytail' }, { n: 'Pigtails' }, { n: 'Top bun' }, { n: 'Space buns', p: 30 }, { n: 'Braids' },
    { n: 'Box braids' }, { n: 'Cornrows' }, { n: 'Locs' }, { n: 'High top' }, { n: 'Buzz cut' }, { n: 'Mohawk', p: 50 }, { n: 'Curtains' }, { n: 'Long curls' },
    { n: 'Undercut', p: 40 }, { n: 'Anime spikes', p: 80, lv: 2 },
    { n: 'Flame hair', u: ['streak', 3], r: 3, g: [[0, '#FFE14D'], [.5, '#FF8A1F'], [1, '#E8452C']] },
    { n: 'Starlight hair', u: ['tries', 300], r: 4, g: [[0, '#C9A6FF'], [.5, '#6B8BFF'], [1, '#3BFFE1']] }] };
  CAT.c = { name: 'Hair colour', items: [{ n: 'Black', c: '#3A3446' }, { n: 'Dark brown', c: '#52321E' }, { n: 'Brown', c: '#7A4A28' }, { n: 'Light brown', c: '#A9713F' },
    { n: 'Blonde', c: '#F2CF6B' }, { n: 'Ginger', c: '#D9662B' }, { n: 'Auburn', c: '#8E3A22' }, { n: 'Silver', c: '#C9CED6' },
    { n: 'Blue', c: '#3B8BFF', p: 30 }, { n: 'Pink', c: '#FF7AC0', p: 30 }, { n: 'Purple', c: '#9B6BFF', p: 30 }, { n: 'Green', c: '#3BAF7A', p: 30 }, { n: 'Red', c: '#E8452C', p: 30 },
    { n: 'Teal', c: '#1FC7B6', p: 30 }, { n: 'Snow white', c: '#F7F5F0', p: 40 },
    { n: 'Pastel mix', c: '#FFB3E1', g: [[0, '#FFB3E1'], [1, '#9BE3FF']], p: 100, lv: 2 }, { n: 'Sunset ombre', c: '#FF8A5B', g: [[0, '#7B3FC4'], [.5, '#E8457C'], [1, '#FFD23F']], p: 120, lv: 3 },
    { n: 'Rainbow', c: '#FFE14D', g: [[0, '#FF5B5B'], [.25, '#FFB020'], [.5, '#4FD97A'], [.75, '#53B7FF'], [1, '#9B6BFF']], u: ['days', 5], r: 3 }] };
  CAT.o = { name: 'Outfit', items: [{ n: 'No outfit' }, { n: 'T-shirt' }, { n: 'Hoodie' }, { n: 'Football shirt' }, { n: 'Basketball vest' }, { n: 'Overalls' }, { n: 'Zip jacket', p: 30 },
    { n: 'Sweater' }, { n: 'Lab coat', p: 60 }, { n: 'Kurta' }, { n: 'Suit and tie', p: 80 }, { n: 'Wrap robe', p: 60 }, { n: 'Poncho', p: 50 },
    { n: 'Hero suit', p: 120, lv: 3 }, { n: 'Space suit', p: 150, lv: 4 }, { n: 'Knight armour', p: 150, lv: 4 }, { n: 'Raincoat', p: 50 }, { n: 'Varsity jacket', p: 80, lv: 2 },
    { n: 'Captain\'s kit', u: ['team', 5], r: 2 }, { n: 'Comeback hoodie', u: ['retry', 10], r: 3 }, { n: 'Gold-thread robe', u: ['days', 20], r: 4 }] };
  // the colour of the outfit (and of a hijab, turban, head wrap or bow): every one is free
  CAT.q = { name: 'Outfit colour', items: [{ n: 'Teal', c: '#1FA3A8' }, { n: 'Red', c: '#E8452C' }, { n: 'Orange', c: '#FF8A3B' }, { n: 'Yellow', c: '#FFD23F' }, { n: 'Green', c: '#4FD97A' },
    { n: 'Forest', c: '#1F8A5A' }, { n: 'Sky', c: '#53B7FF' }, { n: 'Blue', c: '#2E6BD9' }, { n: 'Indigo', c: '#5B3FC4' }, { n: 'Purple', c: '#9B6BFF' }, { n: 'Pink', c: '#FF7AC0' },
    { n: 'Crimson', c: '#B8203A' }, { n: 'White', c: '#F7F5F0' }, { n: 'Grey', c: '#9AA4B2' }, { n: 'Charcoal', c: '#3B3B52' }, { n: 'Brown', c: '#7A4A28' }, { n: 'Black', c: '#24212C' }, { n: 'Lilac', c: '#C8A2FF' }] };
  CAT.w = { name: 'Pattern', items: [{ n: 'Plain' }, { n: 'Stripes' }, { n: 'Pinstripes' }, { n: 'Dots' }, { n: 'Checks' }, { n: 'Zigzag', p: 20 }, { n: 'Stars', p: 30 }, { n: 'Hearts', p: 30 },
    { n: 'Flames', p: 60 }, { n: 'Camo', p: 40 }, { n: 'Rainbow bands', p: 80, lv: 2 }, { n: 'Galaxy', p: 100, lv: 3 }, { n: 'Lightning', p: 40 }, { n: 'Tie-dye', p: 60 }, { n: 'Maths' },
    { n: 'Gold trim', u: ['quests', 5], r: 2 }] };
  CAT.f = { name: 'Face details', items: [{ n: 'None' }, { n: 'Freckles' }, { n: 'Rosy cheeks' }, { n: 'Beauty mark' }, { n: 'Plaster' }, { n: 'Bold brows' }, { n: 'Dimples' }, { n: 'Hearing aids' },
    { n: 'Bindi' }, { n: 'Star face paint', p: 20 }, { n: 'Heart cheek', p: 20 }, { n: 'Lightning paint', p: 30 }, { n: 'Glitter', p: 40 }, { n: 'Whisker paint', p: 20 }, { n: 'Sport stripes', p: 30 },
    { n: 'Vitiligo' }, { n: 'Tiger paint', p: 60 }, { n: 'Gold star freckles', u: ['fix', 3], r: 2 }] };
  // a backdrop is drawn only where a page asks for it (svg(look, {bg: true})): the profile card, the Wardrobe, the front page
  CAT.g = { name: 'Backdrop', items: [{ n: 'No backdrop' }, { n: 'Sunny day' }, { n: 'Night sky' }, { n: 'Graph paper' }, { n: 'Sunset', p: 30 }, { n: 'Ocean', p: 30 }, { n: 'Forest', p: 30 },
    { n: 'Desert dunes', p: 30 }, { n: 'City lights', p: 50 }, { n: 'Galaxy', p: 100, lv: 3 }, { n: 'Spotlight', p: 60 }, { n: 'Neon arcade', p: 80, lv: 2 }, { n: 'Aurora', p: 120, lv: 4 },
    { n: 'Gold burst', u: ['days', 10], r: 3 }, { n: 'Rainbow burst', u: ['quests', 20], r: 4 }, { n: 'Summit', u: ['ups', 3], r: 2 }] };
  // a move: how the avatar stands and fidgets (animated on pages; inside the canvas games it is just the pose)
  CAT.j = { name: 'Moves', items: [{ n: 'Standing' }, { n: 'Bounce' }, { n: 'Wave' }, { n: 'Wiggle' }, { n: 'Float', p: 30 }, { n: 'Cheer' }, { n: 'Spin', p: 50 }, { n: 'Headbang', p: 40 },
    { n: 'Shimmy', p: 40 }, { n: 'Jump for joy', p: 60 }, { n: 'Flex', p: 60, lv: 2 }, { n: 'Moonwalk', p: 100, lv: 3 }, { n: 'Victory dance', u: ['quests', 3], r: 2 }, { n: 'Zen float', u: ['streak', 5], r: 3 }] };
  // titles and catchphrases are picked from these lists (no typing, so nothing ever needs checking)
  CAT.u = { name: 'Title', items: [{ n: 'My level title' }, { n: 'Maths Explorer' }, { n: 'Slope Surfer' }, { n: 'Pattern Spotter' }, { n: 'Question Asker' }, { n: 'Night Owl' }, { n: 'Quiet Genius' },
    { n: 'Team Player' }, { n: 'Snack Enthusiast' }, { n: 'Graph Wizard', p: 40 }, { n: 'Zero Hero', p: 40 }, { n: 'Equation Tamer', p: 60 }, { n: 'Function Machine', p: 60 },
    { n: 'Professional Guesser', p: 30 }, { n: 'Chief Vibes Officer', p: 50 }, { n: 'Boss Slayer', p: 100, lv: 3 }, { n: 'Lane Legend', p: 100, lv: 3 }, { n: 'Human Calculator', p: 150, lv: 5 },
    { n: 'The Undefined', p: 200, lv: 7 }, { n: 'Comeback Kid', u: ['retry', 5], r: 2 }, { n: 'Never Gives Up', u: ['retry', 20], r: 3 }, { n: 'Mistake Fixer', u: ['fix', 10], r: 3 },
    { n: 'Always Here', u: ['days', 5], r: 2 }, { n: 'Sandy Flats Regular', u: ['days', 15], r: 3 }, { n: 'On a Roll', u: ['streak', 5], r: 3 }, { n: 'Quest Runner', u: ['quests', 10], r: 2 },
    { n: 'Level Climber', u: ['ups', 3], r: 2 }, { n: 'Great Teammate', u: ['team', 5], r: 2 }, { n: 'Hard Worker', u: ['tries', 200], r: 3 }, { n: 'Unstoppable', u: ['tries', 600], r: 4 }] };
  CAT.y = { name: 'Catchphrase', items: [{ n: 'No catchphrase' }, { n: 'Let\'s gooo!' }, { n: 'Not yet… but soon.' }, { n: 'One more try.' }, { n: 'Slow and steady.' }, { n: 'I ask good questions.' },
    { n: 'Watch this.' }, { n: 'Rise over run!' }, { n: 'Zero first.' }, { n: 'Here for the snacks.' }, { n: 'Mathing in progress…' }, { n: 'Brain loading: 99%' }, { n: 'Yalla, let\'s go!' },
    { n: 'Vamos!' }, { n: 'Ganbatte!' }, { n: 'Allons-y!' }, { n: 'Jiayou!' }, { n: 'Chalo!' }, { n: 'Hwaiting!' }, { n: 'Team first.' }, { n: 'Quiet but dangerous.' }, { n: 'Sleepy but here.' },
    { n: 'GG, well played.' }, { n: 'Trust the process.' }, { n: 'Powered by curiosity.' }, { n: 'Plot twist: I get it now.', p: 30 }, { n: 'Ask me about slope.', p: 30 },
    { n: 'Certified try-hard.', p: 40 }, { n: 'Undefined? Never heard of it.', p: 60 }, { n: 'Mistakes are data.', u: ['retry', 1], r: 1 }, { n: 'I came back for more.', u: ['days', 3], r: 1 },
    { n: 'Wrong first, right later.', u: ['fix', 5], r: 2 }, { n: 'I don\'t quit.', u: ['tries', 100], r: 2 }] };
  var XORDER = ['r', 'c', 'o', 'q', 'w', 'f', 'g', 'j', 'u', 'y'], ALL = ORDER.concat(XORDER), CLEN = 12, MAXFAV = 3;
  /* The second wardrobe (2026-11-25): every list doubled. The new items and their art are in MORE, near the end of this
     file; BASE[k] is how long each list was before, so the draw functions hand any number from BASE[k] up to MORE.draw. */
  var MORE = { items: {}, draw: {}, tables: {}, css: {} }, BASE = {};
  /* Dyes: recolour the hat, the extras or the pet. A dye keeps the item's shading and outlines and paints it in one
     colour (m: grey). All free. Same rule as the lists: new dyes go on the END. */
  var DYES = [{ n: 'Original' }, { n: 'Cherry', c: '#FF3B4E' }, { n: 'Tangerine', c: '#FF8A1F' }, { n: 'Sunshine', c: '#FFD23F' }, { n: 'Lime', c: '#A6EE3A' },
    { n: 'Emerald', c: '#2ECC71' }, { n: 'Teal', c: '#1FC7B6' }, { n: 'Sky', c: '#53B7FF' }, { n: 'Royal blue', c: '#3B5BFF' }, { n: 'Violet', c: '#9B6BFF' },
    { n: 'Bubblegum', c: '#FF7AC0' }, { n: 'Chocolate', c: '#A0643A' }, { n: 'Snow', c: '#F7F4EE' }, { n: 'Midnight', c: '#4A5080' }, { n: 'Silver', m: 1 }, { n: 'Gold', c: '#FFC23A' }];
  function dyeMatrix(i) {
    var D = DYES[i], r = 1, g = 1, b = 1, k = 1.35;
    if (!i || !D) return '';
    if (D.m) k = 1.08; else { r = parseInt(D.c.slice(1, 3), 16) / 255; g = parseInt(D.c.slice(3, 5), 16) / 255; b = parseInt(D.c.slice(5, 7), 16) / 255; }
    function row(c) { return [.3, .59, .11].map(function (w) { return +(w * c * k).toFixed(3); }).join(' ') + ' 0 0'; }
    return row(r) + ' ' + row(g) + ' ' + row(b) + ' 0 0 0 1 0';
  }

  /* badges: small trophies of your own, all for effort. Up to 3 favourites show on the profile card.
     Same rule: new badges go on the END (favourites are kept by position). */
  var BADGES = [null,
    { e: '👣', n: 'First Steps', d: 'Have your first go at anything', s: 'tries', v: 1 }, { e: '🔥', n: 'Warmed Up', d: '25 goes', s: 'tries', v: 25 },
    { e: '💯', n: 'Century', d: '100 goes', s: 'tries', v: 100 }, { e: '🏃', n: 'Marathon', d: '500 goes', s: 'tries', v: 500 },
    { e: '📅', n: 'Show-Up Star', d: 'Show up on 3 days', s: 'days', v: 3 }, { e: '🗓️', n: 'Regular', d: 'Show up on 10 days', s: 'days', v: 10 }, { e: '🏛️', n: 'Part of the Furniture', d: 'Show up on 25 days', s: 'days', v: 25 },
    { e: '↩️', n: 'Bounce Back', d: 'Try again after a mistake', s: 'retry', v: 1 }, { e: '🔁', n: 'Comeback', d: 'Try again after 10 mistakes', s: 'retry', v: 10 }, { e: '🛡️', n: 'Unbreakable', d: 'Try again after 40 mistakes', s: 'retry', v: 40 },
    { e: '🔧', n: 'Fixed It', d: 'Turn 3 wrong answers into right ones', s: 'fix', v: 3 }, { e: '🐛', n: 'Bug Squasher', d: 'Turn 15 wrong answers into right ones', s: 'fix', v: 15 },
    { e: '🎳', n: 'On a Roll', d: 'A 3-day streak', s: 'streak', v: 3 }, { e: '☄️', n: 'Hot Streak', d: 'A 7-day streak', s: 'streak', v: 7 },
    { e: '🧭', n: 'Quest Starter', d: 'Finish your first quest', s: 'quests', v: 1 }, { e: '🗺️', n: 'Quest Pro', d: 'Finish 15 quests', s: 'quests', v: 15 },
    { e: '📈', n: 'Level Up', d: 'Move up a level on a review skill', s: 'ups', v: 1 }, { e: '🧗', n: 'Climber', d: 'Move up 5 review levels', s: 'ups', v: 5 },
    { e: '🤝', n: 'Teammate', d: 'Join a class game', s: 'team', v: 1 }, { e: '🎖️', n: 'Squad Regular', d: 'Join 8 class games', s: 'team', v: 8 },
    { e: '🕹️', n: 'Game On', d: 'Finish an arcade level', s: 'glv', v: 1 }, { e: '👾', n: 'Arcade Ace', d: 'Finish 20 arcade levels', s: 'glv', v: 20 },
    { e: '🎨', n: 'Stylist', d: 'Make your avatar your own', s: 'sty', v: 1 }];

  /* ---------- looks ---------- */
  /* Extras worn together: the first sits in its usual 5th place, up to MAXX-1 more go on the end (characters 10-12).
     Looks never grow past 12 characters, because the live games only pass on [0-9a-z]{1,12}. L.x is the whole list. */
  var MAXX = 4;
  function slots(i) { var it = CAT.a.items[i]; return it && it.s ? it.s.split(' ') : []; }
  function clash(i, j) { var a = slots(i), b = slots(j); return a.some(function (s) { return b.indexOf(s) >= 0; }); }
  // the extras list after putting on i (anything in the same spot comes off; past MAXX the oldest comes off). mode 'toggle': i comes off if it's on
  function wear(x, i, mode) {
    x = (x || []).slice();
    if (!i) return [];
    if (x.indexOf(i) >= 0) return mode === 'toggle' ? x.filter(function (j) { return j !== i; }) : x;
    x = x.filter(function (j) { return !clash(i, j); }); x.push(i);
    while (x.length > MAXX) x.shift();
    return x;
  }
  /* Items past 35 (one base-36 character holds 0-35) and dyes ride in a TAIL after the extended part: two-character
     records [tag][value]. Tags 0-l are the 22 part positions (0-8 the classic parts, 9-b the 2nd to 4th extras, c-l the
     extended parts in XORDER) with value = item number - 36; w, x and y are the hat, extras and pet dyes; v is the mood (MOODS), always the first record. The part's own
     character holds 0 then, so a screen that only reads the classic 12 characters shows the plain part, never a wrong
     one. With a tail the extended part is padded to its full 13 characters, so the tail always starts at character 26. */
  // the avatar's mood: free for everyone, for every character. It changes the shape, light and everyday face, never the parts.
  var MOODS = [{ n: 'Classic', e: '🙂' }, { n: 'Fierce', e: '😈' }, { n: 'Cute', e: '🥰' }];
  var EXTLEN = XORDER.length + MAXFAV, TAILAT = CLEN + EXTLEN, DYETAG = { dh: 'w', dx: 'x', dp: 'y' };
  function tailOf(s) { var o = {}; s = s.length > TAILAT ? s.slice(TAILAT) : ''; for (var i = 0; i + 1 < s.length; i += 2) o[s.charAt(i)] = parseInt(s.charAt(i + 1), 36); return o; }
  function decode(code) {
    var s = String(code || ''), L = {}, x = [], T = tailOf(s), ext = s.length > CLEN ? s.slice(CLEN, TAILAT) : '';
    s = s.slice(0, CLEN);
    function num(c, pos) { var t = T[pos.toString(36)], v = parseInt(c || '0', 36); return t >= 0 ? 36 + t : isNaN(v) ? 0 : v; }
    ORDER.forEach(function (k, i) { var v = num(s.charAt(i), i); L[k] = CAT[k].items[v] ? v : 0; });
    [L.a].concat([9, 10, 11].map(function (p) { return num(s.charAt(p), p); })).forEach(function (v) {
      if (v > 0 && CAT.a.items[v] && x.length < MAXX && x.indexOf(v) < 0 && !x.some(function (j) { return clash(v, j); })) x.push(v);
    });
    L.x = x; L.a = x[0] || 0;
    // the extended part: one character per new part, then the favourite badges
    XORDER.forEach(function (k, i) { var v = num(ext.charAt(i), 12 + i); L[k] = CAT[k].items[v] ? v : 0; });
    L.fav = [];
    ext.slice(XORDER.length, EXTLEN).split('').forEach(function (c) { var v = parseInt(c, 36); if (v > 0 && BADGES[v] && L.fav.indexOf(v) < 0) L.fav.push(v); });
    Object.keys(DYETAG).forEach(function (k) { var v = T[DYETAG[k]]; L[k] = v > 0 && DYES[v] ? v : 0; });
    L.v = MOODS[T.v] ? T.v : 0;
    return L;
  }
  // one part's character; a number past 35 writes 0 and leaves a tail record in rec
  function ch(v, pos, rec) { v = v || 0; if (v > 35) { if (rec) rec.push(pos.toString(36) + (v - 36).toString(36)); return '0'; } return v.toString(36); }
  function encClassic(L, rec) {
    var x = (L.x || (L.a ? [L.a] : [])).filter(function (v) { return v > 0 && CAT.a.items[v]; }).slice(0, MAXX);
    return ORDER.map(function (k, i) { return ch(k === 'a' ? x[0] : L[k], i, rec); }).join('') + x.slice(1).map(function (v, j) { return ch(v, 9 + j, rec); }).join('');
  }
  function encExt(L) {
    var rec = L.v > 0 && MOODS[L.v] ? ['v' + L.v] : []; encClassic(L, rec);   // the mood first: a length limit drops records from the end
    var e = XORDER.map(function (k, i) { return ch(L[k], 12 + i, rec); }).join('') + (L.fav || []).slice(0, MAXFAV).map(function (v) { return v.toString(36); }).join('');
    Object.keys(DYETAG).forEach(function (k) { if (L[k] > 0 && DYES[L[k]]) rec.push(DYETAG[k] + L[k].toString(36)); });
    if (!rec.length) return e.replace(/0+$/, '');
    while (e.length < EXTLEN) e += '0';
    return e + rec.join('');
  }
  // classic look + extended part -> one code (the classic part padded to 12 so the extended part always starts at 13)
  function join(look, lx) { look = String(look || ''); lx = String(lx || '').replace(/[^0-9a-z]/g, ''); if (!lx) return look; while (look.length < CLEN) look += '0'; return look.slice(0, CLEN) + lx; }
  function encode(L) { L = L || {}; return join(encClassic(L), encExt(L)); }
  // a look cut to at most n characters for somewhere with a length limit: whole tail records are dropped from the end (those parts show plain)
  function fit(look, n) { look = String(look || ''); if (look.length <= n) return look; var t = look.slice(0, TAILAT), r = look.slice(TAILAT); while (t.length + 2 <= n && r.length >= 2) { t += r.slice(0, 2); r = r.slice(2); } return t.slice(0, n); }
  function hash(t) { var h = 5381; t = String(t); for (var i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return h; }
  // someone who never visited the wardrobe still gets a look of their own, from the free parts
  function defLook(seed) {
    var h = hash(seed || 'x'), free = [];
    CAT.k.items.forEach(function (it, i) { if (!it.p) free.push(i); });
    // >>> (not >>) keeps the numbers positive, so a big hash can't make a "-1" part
    return encode({ b: h % 4, e: (h >>> 3) % 2, m: (h >>> 5) % 2, h: 0, a: 0, t: 0, n: 0, k: free[(h >>> 7) % free.length], p: 0 });
  }

  /* ---------- drawing ---------- */
  var INK = '#141428', uid = 0;
  var BODY = 'M60 30 C95 30 104 60 104 95 C104 128 86 142 60 142 C34 142 16 128 16 95 C16 60 25 30 60 30 Z';
  // the ghost: the same head, with a wavy hem instead of feet
  var GHOST = 'M60 30 C95 30 104 60 104 95 L104 140 Q97 152 89 141 Q82 152 74.5 141 Q67 152 60 141 Q53 152 45.5 141 Q38 152 31 141 Q23 152 16 140 L16 95 C16 60 25 30 60 30 Z';
  // draw something on the left, then the same thing mirrored on the right. f(X, s): X maps an x, s is 1 (left) or -1 (right)
  function both(f) { return f(function (x) { return x; }, 1) + f(function (x) { return 120 - x; }, -1); }
  function ink(w) { return ' stroke="' + INK + '" stroke-width="' + w + '" stroke-linejoin="round"'; }

  function eyes(v, fill) {
    if (v >= BASE.e) return MORE.draw.e ? MORE.draw.e(v, fill) : '';
    var o = '', s3 = ink(3);
    function round(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="10" fill="#fff"' + s3 + '/><circle cx="' + (x + 1) + '" cy="' + (y + 1) + '" r="5" fill="' + INK + '"/><circle cx="' + (x + 3) + '" cy="' + (y - 2) + '" r="1.8" fill="#fff"/>'; }
    function arc(x, y) { return '<path d="M' + (x - 8) + ' ' + (y + 3) + ' Q' + x + ' ' + (y - 9) + ' ' + (x + 8) + ' ' + (y + 3) + '" fill="none" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/>'; }
    // an eyelid in the body colour, coming down to d below the middle of the eye
    function lid(x, y, d) {
      var h = Math.round(Math.sqrt(100 - d * d) * 10) / 10;
      return '<path d="M' + (x - h) + ' ' + (y + d) + ' A10 10 0 ' + (d > 0 ? 1 : 0) + ' 1 ' + (x + h) + ' ' + (y + d) + ' Z" fill="' + fill + '"' + s3 + '/>';
    }
    function white(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="10" fill="#fff"' + s3 + '/>'; }
    [45, 75].forEach(function (x) {
      var y = 78;
      if (v === 1) o += arc(x, y);
      else if (v === 2) o += '<path d="M' + (x - 9) + ' ' + y + ' A9 9 0 0 0 ' + (x + 9) + ' ' + y + ' Z" fill="#fff" stroke="' + INK + '" stroke-width="3"/><circle cx="' + x + '" cy="' + (y + 4) + '" r="3.5" fill="' + INK + '"/>';
      else if (v === 3) o += '<circle cx="' + x + '" cy="' + y + '" r="13" fill="#fff" stroke="' + INK + '" stroke-width="3"/><circle cx="' + (x + 1) + '" cy="' + (y + 2) + '" r="7" fill="' + INK + '"/><circle cx="' + (x + 4) + '" cy="' + (y - 2) + '" r="2.6" fill="#fff"/>';
      else if (v === 4) o += '<text x="' + x + '" y="' + (y + 8) + '" font-size="24" text-anchor="middle">⭐</text>';
      else if (v === 5) o += '<text x="' + x + '" y="' + (y + 8) + '" font-size="22" text-anchor="middle">💗</text>';
      else if (v === 6) o += x === 45 ? round(x, y) : arc(x, y);   // wink
      else if (v === 7) o += white(x, y) + '<circle cx="' + (x + 5) + '" cy="' + (y + 3) + '" r="4.5" fill="' + INK + '"/>' + lid(x, y, -1);   // side-eye
      else if (v === 8) o += white(x, y) + '<circle cx="' + (x + 1) + '" cy="' + (y + 5) + '" r="4.5" fill="' + INK + '"/>' + lid(x, y, 2);   // chill
      else if (v === 9) o += '<ellipse cx="' + x + '" cy="' + y + '" rx="11" ry="14" fill="#fff"' + s3 + '/><ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="8" ry="11" fill="#5B3FC4"/>' +
        '<ellipse cx="' + x + '" cy="' + (y + 3) + '" rx="4.5" ry="6" fill="' + INK + '"/><circle cx="' + (x + 3) + '" cy="' + (y - 4) + '" r="3.6" fill="#fff"/><circle cx="' + (x - 3) + '" cy="' + (y + 7) + '" r="1.8" fill="#fff"/>';
      else if (v === 10) o += '<circle cx="' + x + '" cy="' + y + '" r="11" fill="#fff"' + s3 + '/><path d="M' + x + ' ' + y + ' a2 2 0 0 1 4 0 a4 4 0 0 1 -8 0 a6 6 0 0 1 12 0 a8 8 0 0 1 -16 0" fill="none" stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round"/>';
      else if (v === 11) o += '<circle class="avlz" cx="' + x + '" cy="' + y + '" r="16" fill="#FF3B3B" opacity=".3"/><circle cx="' + x + '" cy="' + y + '" r="10" fill="#FF2E2E"' + s3 + '/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="4" fill="#fff"/><path d="M' + (x - 17) + ' ' + y + ' L' + (x + 17) + ' ' + y + '" stroke="#FFB0B0" stroke-width="2" stroke-linecap="round" opacity=".85"/>';
      else if (v === 12) {   // happy tears
        var tx = x < 60 ? x - 10 : x + 10;
        o += arc(x, y) + '<path d="M' + tx + ' ' + (y + 3) + ' C' + (tx - 6) + ' ' + (y + 11) + ' ' + (tx - 5) + ' ' + (y + 16) + ' ' + tx + ' ' + (y + 16) + ' C' + (tx + 5) + ' ' + (y + 16) + ' ' + (tx + 6) + ' ' + (y + 11) + ' ' + tx + ' ' + (y + 3) + ' Z" fill="#7CC8FF"' + ink(2) + '/>';
      }
      else if (v === 13) {   // angry: brows slanting down to the middle
        var inr = x < 60 ? x + 10 : x - 10, out = x < 60 ? x - 11 : x + 11;
        o += round(x, y) + '<path d="M' + out + ' 62 L' + inr + ' 69" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
      }
      else if (v === 14) o += '<path d="M' + (x - 11) + ' ' + y + ' Q' + x + ' ' + (y - 6) + ' ' + (x + 11) + ' ' + y + ' Q' + x + ' ' + (y + 6) + ' ' + (x - 11) + ' ' + y + ' Z" fill="#fff"' + s3 + '/>' +   // sus
        '<circle cx="' + (x + 4) + '" cy="' + y + '" r="3" fill="' + INK + '"/>';
      else if (v === 15) {   // crying: shut eyes and two rivers
        var cx = x < 60 ? x - 4 : x + 4;
        o += '<path d="M' + cx + ' ' + (y + 4) + ' L' + cx + ' 134" stroke="#7CC8FF" stroke-width="6" stroke-linecap="round" opacity=".85"/>' +
          '<path d="M' + (x - 8) + ' ' + (y - 2) + ' Q' + x + ' ' + (y + 6) + ' ' + (x + 8) + ' ' + (y - 2) + '" fill="none" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/>';
      }
      else if (v === 16) { if (x === 45) o += '<rect x="26" y="67" width="68" height="22" rx="11" fill="' + INK + '"/><rect class="avlz" x="32" y="74" width="56" height="8" rx="4" fill="#3BFFE1"/>' +   // robot visor
        '<rect x="34" y="75.5" width="52" height="5" rx="2.5" fill="#3BFFE1"/><circle cx="40" cy="78" r="2" fill="#fff"/>'; }
      else if (v === 17) o += white(x, y) + '<text x="' + x + '" y="' + (y + 6.5) + '" font-size="18" font-weight="900" font-family="Arial,sans-serif" fill="#1E9E50" text-anchor="middle">$</text>';   // money eyes
      else if (v === 18) o += round(x, y) + [-1, 0, 1].map(function (d) {   // lashes
        return '<path d="M' + (x + d * 6) + ' ' + (y - 9) + ' L' + (x + d * 9) + ' ' + (y - 16) + '" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/>';
      }).join('');
      else o += round(x, y);
    });
    return o;
  }
  // a dark body (the two deepest skin tones, Midnight, Cherry) hides an ink-coloured mouth, most of all at game size:
  // there the mouth line is drawn in a warm cream, and a filled mouth gets a cream edge
  function lumOf(hex) {
    var m = /^#([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return 1;
    var n = parseInt(m[1], 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255].map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  var MLIGHT = '#FFE4CF';
  function mouth(v, dk) {
    if (v >= BASE.m) return MORE.draw.m ? MORE.draw.m(v, dk) : '';
    var MI = dk ? MLIGHT : INK, edge = dk ? ' stroke="' + MLIGHT + '" stroke-width="2.5" stroke-linejoin="round"' : '';
    var s = ' stroke="' + MI + '" stroke-width="4.5" stroke-linecap="round"', smile = '<path d="M48 102 Q60 115 72 102" fill="none"' + s + '/>';
    var grin = '<path d="M46 100 Q60 122 74 100 Z" fill="' + INK + '"' + edge + '/>';
    if (v === 1) return grin + '<path d="M49 101 L71 101 L69 106 L51 106 Z" fill="#fff"/>';
    if (v === 2) return '<ellipse cx="60" cy="107" rx="6" ry="8" fill="' + INK + '"' + edge + '/>';
    if (v === 3) return grin + '<ellipse cx="60" cy="112" rx="7" ry="6" fill="#FF6B8A"/>';
    if (v === 4) return '<path d="M50 107 Q62 111 72 99" fill="none"' + s + '/>';
    if (v === 5) return grin + '<path d="M49 101 L71 101 L69 106 L51 106 Z" fill="#fff"/><path d="M50 103.5 L70 103.5" stroke="#8A94A6" stroke-width="1.8"/>' +   // braces
      '<g fill="#8A94A6"><rect x="52" y="102" width="3" height="3"/><rect x="58.5" y="102" width="3" height="3"/><rect x="65" y="102" width="3" height="3"/></g>';
    if (v === 6) return '<path d="M52 105 L54.5 114 L57 107 Z M63 107 L65.5 114 L68 105 Z" fill="#fff"' + ink(2) + '/>' + smile;   // fangs
    if (v === 7) return '<path d="M47 102 Q53.5 111 60 103 Q66.5 111 73 102" fill="none"' + s + ' stroke-linejoin="round"/>';   // :3
    if (v === 8) return '<ellipse cx="60" cy="105" rx="4" ry="3" fill="' + INK + '"' + edge + '/><g class="avbb"><circle cx="60" cy="112" r="14" fill="#FF8FD1"' + ink(3) + '/>' +   // bubblegum
      '<path d="M52 107 Q54 102 59 101" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/></g>';
    if (v === 9) return '<path d="M50 108 Q60 117 70 108" fill="none"' + s + '/>' +   // moustache
      '<path d="M60 97 C54 91 44 92 40 98 C37 102 32 100 31 96 C31 104 40 108 48 104 C53 102 57 100 60 100 C63 100 67 102 72 104 C80 108 89 104 89 96 C88 100 83 102 80 98 C76 92 66 91 60 97 Z" fill="#5B3A1E"' + ink(2.5) + '/>';
    if (v === 10) return '<path d="M40 98 Q60 132 80 98 Z" fill="' + INK + '"' + (edge || ink(2)) + '/><ellipse cx="60" cy="117" rx="9" ry="6" fill="#FF6B8A"/><path d="M43 99 L77 99 L75 104 L45 104 Z" fill="#fff"/>';   // laughing
    if (v === 11) return '<path d="M44 106 L49 102 L54 106 L60 102 L66 106 L71 102 L76 106" fill="none" stroke="' + MI + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';   // nervous
    if (v === 12) return '<rect x="54" y="106" width="6" height="8" rx="1.5" fill="#fff"' + ink(2.2) + '/><rect x="60" y="106" width="6" height="8" rx="1.5" fill="#fff"' + ink(2.2) + '/>' + smile;   // bunny teeth
    if (v === 13) return '<path d="M60 108 C54 100 50 106 54 110 C50 114 54 120 60 112 C66 120 70 114 66 110 C70 106 66 100 60 108 Z" fill="#FF6B8A"' + ink(2.5) + '/>';   // pout
    if (v === 14) { var z = '<path d="M45 105 L75 105" stroke="' + MI + '" stroke-width="4" stroke-linecap="round"/>';   // zipped
      for (var zx = 49; zx <= 71; zx += 4) z += '<path d="M' + zx + ' 101.5 L' + zx + ' 108.5" stroke="' + MI + '" stroke-width="2"/>';
      return z + '<rect x="74" y="101" width="7" height="10" rx="2" fill="#C9D2DD"' + ink(2) + '/>'; }
    if (v === 15) return '<path d="M44 105 Q49 99 54 105 T64 105 T74 105" fill="none"' + s + '/>';   // wobbly
    if (v === 16) return smile + '<path d="M68 108 L86 120" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/><path d="M68 108 L86 120" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +   // lollipop
      '<circle cx="90" cy="123" r="10" fill="#FF5B8A"' + ink(3) + '/><path d="M90 123 a2 2 0 0 1 4 0 a4 4 0 0 1 -8 0 a6 6 0 0 1 12 0" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>';
    if (v === 17) return '<path d="M22 100 Q24 146 60 148 Q96 146 98 100 Q90 124 76 120 Q60 114 44 120 Q30 124 22 100 Z" fill="#6B4423"' + ink(2.5) + '/>' +   // beard
      '<path d="M50 104 Q60 112 70 104" fill="none" stroke="#3A2412" stroke-width="4.5" stroke-linecap="round"/>';
    if (v === 18) return '<ellipse cx="60" cy="106" rx="5" ry="5.5" fill="' + INK + '"' + edge + '/><text x="82" y="102" font-size="16" fill="' + MI + '" text-anchor="middle">♪</text>';   // whistle
    return smile;
  }
  function hat(v) {
    var st = ink(3.5), s2 = ink(2.5);
    switch (v) {
      case 1: return '<path d="M30 42 Q30 12 60 12 Q90 12 90 42 Z" fill="#E8452C"' + st + '/><path d="M62 39 L106 43 Q102 51 62 46 Z" fill="#B8321F"' + st + '/><circle cx="60" cy="13" r="4" fill="#B8321F"/>';
      case 2: return '<path d="M28 44 Q28 6 60 6 Q92 6 92 44 Z" fill="#3BAF7A"' + st + '/><rect x="25" y="35" width="70" height="13" rx="6" fill="#2A8A5E"' + st + '/><circle cx="60" cy="5" r="8" fill="#fff"' + st + '/>';
      case 3: return '<path d="M40 38 L60 -10 L80 38 Z" fill="#FF8FD1"' + st + '/><path d="M47 22 L73 22 M53 8 L67 8" stroke="#FFE14D" stroke-width="5"/><circle cx="60" cy="-11" r="6" fill="#FFE14D"' + st + '/>';
      case 4: return '<path d="M20 82 Q20 16 60 16 Q100 16 100 82" fill="none" stroke="#2b2b3a" stroke-width="8"/><rect x="8" y="68" width="18" height="28" rx="7" fill="#FF5B8A"' + st + '/><rect x="94" y="68" width="18" height="28" rx="7" fill="#FF5B8A"' + st + '/>';
      case 5: return '<ellipse cx="60" cy="37" rx="40" ry="8" fill="#3B3B52"' + st + '/><rect x="38" y="-8" width="44" height="45" rx="3" fill="#3B3B52"' + st + '/><rect x="38" y="23" width="44" height="8" fill="#E8452C"/><path d="M44 -2 L44 18" stroke="#8A8AA8" stroke-width="3" stroke-linecap="round"/>';
      case 6: return '<path d="M38 36 Q36 4 50 6 Q60 13 70 6 Q84 4 82 36 Z" fill="#B8763A"' + st + '/><path d="M10 37 Q60 56 110 37 Q104 29 60 34 Q16 29 10 37 Z" fill="#A0642D"' + st + '/>';
      case 7: return '<path d="M30 40 L64 -22 L90 40 Z" fill="#4B3BB8"' + st + '/><ellipse cx="60" cy="40" rx="38" ry="7" fill="#3A2C99"' + st + '/><text x="58" y="18" font-size="14" fill="#FFE14D" text-anchor="middle">✦</text><text x="68" y="-1" font-size="10" fill="#FFE14D" text-anchor="middle">✦</text>';
      case 8: return '<path d="M30 30 Q6 24 8 0 Q20 16 34 21 Z" fill="#F3EFE7"' + st + '/><path d="M90 30 Q114 24 112 0 Q100 16 86 21 Z" fill="#F3EFE7"' + st + '/><path d="M28 44 Q28 10 60 10 Q92 10 92 44 Z" fill="#9AA4B2"' + st + '/><rect x="26" y="36" width="68" height="9" rx="3" fill="#6E7888"' + st + '/>';
      case 9: return '<path d="M32 38 L32 8 L46 22 L60 0 L74 22 L88 8 L88 38 Z" fill="#FFC94A"' + st + '/><circle cx="46" cy="31" r="4" fill="#E8452C"/><circle cx="60" cy="29" r="4.5" fill="#53B7FF"/><circle cx="74" cy="31" r="4" fill="#4FD97A"/>';
      case 10: return '<ellipse cx="60" cy="8" rx="27" ry="7" fill="none" stroke="#FFE14D" stroke-width="6" opacity=".95"/><ellipse cx="60" cy="8" rx="27" ry="7" fill="none" stroke="#fff" stroke-width="2"/>';
      case 11: return '<path d="M31 40 Q16 39 9 47 Q20 50 32 46 Z" fill="#1F4FA8"' + st + '/><path d="M30 42 Q30 12 60 12 Q90 12 90 42 Z" fill="#2E6BD9"' + st + '/>' +   // backwards cap
        '<path d="M49 42 Q49 32 60 32 Q71 32 71 42" fill="#1F4FA8"' + ink(3) + '/><circle cx="60" cy="13" r="4" fill="#1F4FA8"/>';
      case 12: return '<path d="M34 38 Q34 8 60 8 Q86 8 86 38 Z" fill="#F2D27A"' + st + '/><path d="M35 30 L85 30" stroke="#C9952E" stroke-width="4"/>' +   // bucket hat
        '<path d="M18 46 L34 32 L86 32 L102 46 Q60 56 18 46 Z" fill="#E5BE55"' + st + '/>';
      case 13: return '<path d="M28 46 Q28 10 60 10 Q92 10 92 46 Z" fill="#6BCB5A"' + st + '/>' +   // frog hat
        both(function (X) { return '<circle cx="' + X(42) + '" cy="12" r="10" fill="#6BCB5A"' + st + '/><circle cx="' + X(42) + '" cy="12" r="5.5" fill="#fff"' + ink(2) + '/><circle cx="' + X(42) + '" cy="13" r="2.8" fill="' + INK + '"/>'; }) +
        '<path d="M48 32 Q60 40 72 32" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/><ellipse cx="38" cy="33" rx="4" ry="2.5" fill="#FF7AA8" opacity=".6"/><ellipse cx="82" cy="33" rx="4" ry="2.5" fill="#FF7AA8" opacity=".6"/>';
      case 14: return both(function (X) { return '<path d="M' + X(26) + ' 40 L' + X(28) + ' 6 L' + X(50) + ' 24 Z" fill="#FFB3DE"' + st + '/><path d="M' + X(31) + ' 30 L' + X(32) + ' 15 L' + X(42) + ' 23 Z" fill="#FF6FB5"/>'; }) +   // cat-ear headphones
        '<path d="M20 82 Q20 16 60 16 Q100 16 100 82" fill="none" stroke="' + INK + '" stroke-width="12"/><path d="M20 82 Q20 16 60 16 Q100 16 100 82" fill="none" stroke="#FFB3DE" stroke-width="7"/>' +
        both(function (X) { return '<rect x="' + (X(8) - (X(8) > 60 ? 18 : 0)) + '" y="68" width="18" height="28" rx="7" fill="#FFB3DE"' + st + '/><circle cx="' + X(17) + '" cy="82" r="4" fill="#7CF2FF"/>'; });
      case 15: return '<path d="M38 46 L38 28 Q22 28 24 14 Q26 0 42 4 Q46 -8 60 -8 Q74 -8 78 4 Q94 0 96 14 Q98 28 82 28 L82 46 Z" fill="#fff"' + st + '/>' +   // chef hat
        '<path d="M50 12 Q52 20 50 28 M70 12 Q68 20 70 28" fill="none" stroke="#D3DAE3" stroke-width="3" stroke-linecap="round"/><path d="M39 36 L81 36" stroke="#D3DAE3" stroke-width="3"/>';
      case 16: return '<path d="M36 42 Q36 22 60 22 Q84 22 84 42 Z" fill="#222"' + st + '/><path d="M60 4 L106 18 L60 32 L14 18 Z" fill="#2b2b3a"' + st + '/>' +   // graduation cap
        '<path d="M60 18 L96 22 L96 40" fill="none" stroke="#FFC94A" stroke-width="3" stroke-linecap="round"/><path d="M92 40 L100 40 L99 50 L93 50 Z" fill="#FFC94A"' + ink(2) + '/><circle cx="60" cy="18" r="3.5" fill="#FFC94A"/>';
      case 17: return '<path d="M12 40 Q24 -2 60 10 Q96 -2 108 40 Q60 26 12 40 Z" fill="#2b2b3a"' + st + '/><path d="M19 35 Q60 23 101 35" fill="none" stroke="#FFC94A" stroke-width="3"/>' +   // pirate hat
        '<circle cx="60" cy="20" r="6" fill="#FFC94A"' + ink(2) + '/><path d="M60 16.5 L60 23.5" stroke="#B8860B" stroke-width="2"/>';
      case 18: return '<circle cx="60" cy="80" r="52" fill="#BFE6FF" fill-opacity=".22" stroke="#E8EEF5" stroke-width="7"/>' +   // astronaut helmet
        '<circle cx="60" cy="80" r="55.5" fill="none"' + ink(2.5) + '/><circle cx="60" cy="80" r="48.5" fill="none"' + ink(2) + '/>' +
        '<path d="M30 58 Q37 42 52 35" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/><circle cx="84" cy="44" r="3" fill="#fff" opacity=".8"/>' +
        '<rect x="22" y="126" width="76" height="12" rx="6" fill="#E8EEF5"' + st + '/><circle cx="60" cy="132" r="3" fill="#FF5B5B"/>';
      case 19: return '<path d="M26 44 Q60 22 94 44" fill="none" stroke="#3BAF7A" stroke-width="4" stroke-linecap="round"/>' +   // flower crown
        [[32, 40, '#FF8FD1'], [45, 35, '#FFE14D'], [60, 33, '#C9A6FF'], [75, 35, '#FFE14D'], [88, 40, '#FF8FD1']].map(function (f) {
          return '<circle cx="' + f[0] + '" cy="' + f[1] + '" r="7" fill="' + f[2] + '"' + s2 + '/><circle cx="' + f[0] + '" cy="' + f[1] + '" r="2.6" fill="#FF9F1C"/>';
        }).join('');
      case 20: return '<path d="M18 60 Q60 34 102 60 L101 70 Q60 46 19 70 Z" fill="#FF5B8A"' + st + '/><path d="M20 65 Q60 40 100 65" fill="none" stroke="#fff" stroke-width="2.5" opacity=".85"/>';   // headband
      case 21: return '<path d="M10 48 Q10 -2 60 -2 Q110 -2 110 48 Q60 38 10 48 Z" fill="#E8452C"' + st + '/>' +   // mushroom hat
        '<g fill="#fff"><circle cx="40" cy="18" r="7"/><circle cx="70" cy="10" r="5"/><circle cx="86" cy="28" r="6"/><circle cx="26" cy="36" r="4"/><circle cx="58" cy="30" r="4"/></g>';
      case 22: return '<path d="M28 44 Q28 8 60 8 Q92 8 92 44 Z" fill="#FFD23F"' + st + '/>' +   // propeller cap
        '<path d="M60 8 Q46 9 42 44 L60 44 Z" fill="#FF5B5B"' + ink(2) + '/><path d="M60 8 Q74 9 78 44 L60 44 Z" fill="#53B7FF"' + ink(2) + '/>' +
        '<rect x="26" y="38" width="68" height="10" rx="5" fill="#FFD23F"' + st + '/><path d="M60 8 L60 -3" stroke="' + INK + '" stroke-width="3"/>' +
        '<g class="avpr"><ellipse cx="48" cy="-4" rx="12" ry="3.5" fill="#53B7FF"' + s2 + '/><ellipse cx="72" cy="-4" rx="12" ry="3.5" fill="#FF5B5B"' + s2 + '/></g><circle cx="60" cy="-4" r="3" fill="' + INK + '"/>';
      case 23: return '<path d="M22 40 Q20 16 60 14 Q102 14 98 40 Q60 47 22 40 Z" fill="#C0263A"' + st + '/><path d="M60 14 L63 5" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>';   // beret
      case 24: return '<path d="M28 44 Q28 8 60 8 Q92 8 92 44 Z" fill="#FFC107"' + st + '/><path d="M60 10 L60 40" stroke="#E0A000" stroke-width="7"/>' +   // hard hat
        '<rect x="16" y="37" width="88" height="10" rx="5" fill="#FFB300"' + st + '/>';
      case 25: return '<path d="M30 38 L68 -22 Q71 -14 77 -11 L90 38 Z" fill="#3B2A5E"' + st + '/><ellipse cx="60" cy="40" rx="45" ry="8" fill="#2C1F47"' + st + '/>' +   // witch hat
        '<path d="M33 30 L88 30 L89.5 36 L31.5 36 Z" fill="#9B6BFF"/><rect x="54" y="28" width="12" height="10" rx="1.5" fill="none" stroke="#FFE14D" stroke-width="2.5"/>';
      case 26: return '<path d="M30 40 Q34 0 66 -4 Q90 -6 100 22 L92 26 Q84 10 74 14 Q88 26 90 40 Z" fill="#E8452C"' + st + '/>' +   // santa hat
        '<rect x="24" y="33" width="72" height="14" rx="7" fill="#fff"' + st + '/><circle cx="98" cy="25" r="8" fill="#fff"' + st + '/>';
      case 27: return '<path d="M34 42 L38 26 L48 34 L60 14 L72 34 L82 26 L86 42 Z" fill="#E8EEF5"' + st + '/>' +   // tiara
        '<circle cx="60" cy="29" r="5" fill="#FF5BB0"' + ink(2) + '/><circle cx="45" cy="37" r="3" fill="#7CC8FF"/><circle cx="75" cy="37" r="3" fill="#7CC8FF"/>';
      case 28: return both(function (X) { return '<path d="M' + X(36) + ' 42 Q' + X(20) + ' 26 ' + X(26) + ' 6 Q' + X(36) + ' 24 ' + X(50) + ' 34 Z" fill="#E8452C"' + st + '/>'; });   // devil horns
      case 29: return '<path d="M44 40 L56 -14 L64 -14 L76 40 Z" fill="#FF7A1F"' + st + '/>' +   // traffic cone
        '<path d="M49.3 16 L70.7 16 L72.9 26 L47.1 26 Z M52.9 0 L67.1 0 L68.4 6 L51.6 6 Z" fill="#fff"/><rect x="28" y="36" width="64" height="10" rx="3" fill="#FF7A1F"' + st + '/>';
      case 30: return '<path d="M60 32 Q57 18 60 5" fill="none" stroke="#3BAF7A" stroke-width="4" stroke-linecap="round"/>' +   // sprout
        '<path d="M60 9 Q46 -6 38 6 Q48 15 60 9 Z" fill="#6BCB5A"' + s2 + '/><path d="M60 7 Q76 -8 83 4 Q72 14 60 7 Z" fill="#6BCB5A"' + s2 + '/>';
    }
    return '';
  }
  // extras under the feet (they don't bob with the body)
  function extraUnder(v) {
    if (v >= BASE.a) return MORE.draw.aU ? MORE.draw.aU(v) : '';
    if (v === 11) return '<rect x="10" y="149" width="100" height="7" rx="3.5" fill="#FF5B8A"' + ink(3) + '/><path d="M22 152.5 L98 152.5" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 4" opacity=".7"/>' +   // skateboard
      '<circle cx="28" cy="158" r="3.6" fill="#FFE14D"' + ink(2.2) + '/><circle cx="92" cy="158" r="3.6" fill="#FFE14D"' + ink(2.2) + '/>';
    if (v === 30) return '<ellipse class="avlz" cx="60" cy="161" rx="42" ry="4" fill="#3BFFE1" opacity=".4"/><rect x="6" y="148" width="108" height="9" rx="4.5" fill="#2b2b3a"' + ink(3) + '/>' +   // hoverboard
      '<rect x="14" y="151" width="92" height="3" rx="1.5" fill="#3BFFE1"/>';
    return '';
  }
  function extraBack(v) {
    if (v >= BASE.a) return MORE.draw.aB ? MORE.draw.aB(v) : '';
    var st = ink(3.5);
    if (v === 6) return '<path d="M30 52 Q10 118 2 152 L118 152 Q110 118 90 52 Z" fill="#C0263A"' + st + '/>';
    if (v === 7) return '<path d="M22 82 Q-20 48 -15 100 Q-4 96 0 114 Q8 100 22 106 Z" fill="#fff"' + st + '/><path d="M98 82 Q140 48 135 100 Q124 96 120 114 Q112 100 98 106 Z" fill="#fff"' + st + '/>';
    if (v === 14) return '<path d="M30 60 Q30 22 60 22 Q90 22 90 60 Z" fill="#FF8A1F"' + st + '/><path d="M52 25 Q60 12 68 25" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>';   // backpack top
    if (v === 28) return both(function (X) {   // jetpack: a tank each side, flames below
      var x0 = X(6) - (X(6) > 60 ? 22 : 0);
      return '<path class="avjet" d="M' + (x0 + 4) + ' 112 Q' + (x0 + 11) + ' 146 ' + (x0 + 18) + ' 112 Z" fill="#FF8A1F"/><path class="avjet" d="M' + (x0 + 7) + ' 112 Q' + (x0 + 11) + ' 132 ' + (x0 + 15) + ' 112 Z" fill="#FFE14D"/>' +
        '<rect x="' + x0 + '" y="54" width="22" height="60" rx="10" fill="#9AA4B2"' + st + '/><path d="M' + (x0 + 6) + ' 64 L' + (x0 + 6) + ' 100" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>';
    });
    if (v === 29) return both(function (X, s) {   // fairy wings
      return '<ellipse cx="' + X(12) + '" cy="62" rx="16" ry="27" transform="rotate(' + (-32 * s) + ' ' + X(12) + ' 62)" fill="#BFF0FF" fill-opacity=".8"' + ink(3) + '/>' +
        '<ellipse cx="' + X(14) + '" cy="108" rx="11" ry="16" transform="rotate(' + (24 * s) + ' ' + X(14) + ' 108)" fill="#FFC6E8" fill-opacity=".85"' + ink(3) + '/>';
    });
    return '';
  }
  function extraFront(v) {
    if (v >= BASE.a) return MORE.draw.aF ? MORE.draw.aF(v) : '';
    var st = ink(3.5), s2 = ink(2.5);
    switch (v) {
      case 1: return '<circle cx="45" cy="78" r="13" fill="none" stroke="' + INK + '" stroke-width="3.5"/><circle cx="75" cy="78" r="13" fill="none" stroke="' + INK + '" stroke-width="3.5"/><path d="M58 78 L62 78" stroke="' + INK + '" stroke-width="3.5"/>';
      case 2: return '<path d="M60 129 L45 120 L45 138 Z M60 129 L75 120 L75 138 Z" fill="#E8452C"' + st + '/><circle cx="60" cy="129" r="4" fill="#B8321F"' + st + '/>';
      case 3: return '<path d="M22 116 Q60 132 98 116 L98 127 Q60 143 22 127 Z" fill="#E8452C"' + st + '/><path d="M74 128 L85 127 L90 152 L77 152 Z" fill="#E8452C"' + st + '/>';
      case 4: return '<path d="M31 71 H58 V80 Q45 92 31 80 Z" fill="' + INK + '"/><path d="M62 71 H89 V80 Q75 92 62 80 Z" fill="' + INK + '"/><path d="M58 73 L62 73" stroke="' + INK + '" stroke-width="3"/><path d="M36 74 L44 74" stroke="#fff" stroke-width="2" opacity=".6"/>';
      case 5: return '<path d="M52 112 L60 125 L68 112" fill="none" stroke="#2E6BD9" stroke-width="5"/><circle cx="60" cy="130" r="8" fill="#FFC94A"' + st + '/><text x="60" y="134" font-size="9" text-anchor="middle" fill="#7a5600">★</text>';
      case 8: return '<path d="M16 84 Q16 22 60 22 Q104 22 104 84" fill="none" stroke="' + INK + '" stroke-width="6"/>' +   // gaming headset
        '<rect x="6" y="72" width="16" height="26" rx="6" fill="#2b2b3a"' + st + '/><rect x="98" y="72" width="16" height="26" rx="6" fill="#2b2b3a"' + st + '/>' +
        '<rect x="10" y="80" width="8" height="10" rx="2" fill="#4FD97A"/><rect x="102" y="80" width="8" height="10" rx="2" fill="#4FD97A"/>' +
        '<path d="M14 96 Q18 116 42 112" fill="none" stroke="#2b2b3a" stroke-width="4" stroke-linecap="round"/><circle cx="44" cy="112" r="4.5" fill="#2b2b3a"' + ink(2) + '/>';
      case 9: return '<path d="M30 116 Q60 136 90 116" fill="none" stroke="#9A6E08" stroke-width="6" stroke-linecap="round"/><path d="M30 116 Q60 136 90 116" fill="none" stroke="#FFD54A" stroke-width="3.5" stroke-dasharray="5 3"/>' +   // pi chain
        '<circle cx="60" cy="131" r="8" fill="#FFD54A"' + s2 + '/><text x="60" y="135" font-size="11" font-weight="700" font-family="Georgia,serif" text-anchor="middle" fill="#7a5600">π</text>';
      case 10: return '<path d="M114 82 L120 62" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/><path d="M114 82 L120 62" stroke="#FF5B8A" stroke-width="4.5" stroke-linecap="round"/>' +   // boba tea
        '<path d="M98 86 L122 86 L118 120 L102 120 Z" fill="#F0D2A8"' + st + '/><rect x="96" y="80" width="28" height="7" rx="3.5" fill="#fff"' + s2 + '/>' +
        '<g fill="' + INK + '"><circle cx="106" cy="115" r="2.6"/><circle cx="112" cy="116" r="2.6"/><circle cx="115" cy="111" r="2.6"/><circle cx="108" cy="110" r="2.6"/><circle cx="106" cy="98" r="1.6"/><circle cx="114" cy="98" r="1.6"/></g>' +
        '<path d="M108 101.5 Q110 103.5 112 101.5" fill="none" stroke="' + INK + '" stroke-width="1.5" stroke-linecap="round"/>';
      case 12: return '<circle cx="10" cy="114" r="13" fill="#FF8A1F"' + st + '/><path d="M-3 114 L23 114 M10 101 L10 127" stroke="' + INK + '" stroke-width="2"/>' +   // basketball
        '<path d="M1 104 Q6 114 1 124 M19 104 Q14 114 19 124" fill="none" stroke="' + INK + '" stroke-width="2"/>';
      case 13: return '<path d="M38 122 Q38 114 48 114 L72 114 Q82 114 82 122 L86 136 Q88 144 80 144 Q74 144 70 138 L50 138 Q46 144 40 144 Q32 144 34 136 Z" fill="#2b2b3a"' + st + '/>' +   // game controller
        '<path d="M46 123 L46 131 M42 127 L50 127" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="72" cy="123" r="2.4" fill="#FF5B5B"/><circle cx="77" cy="128" r="2.4" fill="#53B7FF"/><circle cx="67" cy="128" r="2.4" fill="#4FD97A"/><circle cx="72" cy="133" r="2.4" fill="#FFE14D"/>';
      case 14: return both(function (X) {   // backpack straps
        var d = 'M' + X(30) + ' 56 Q' + X(24) + ' 92 ' + X(30) + ' 128';
        return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#FF8A1F" stroke-width="5" stroke-linecap="round"/>';
      });
      case 15: return '<rect x="100" y="80" width="18" height="30" rx="4" fill="#2b2b3a"' + st + '/><rect x="103" y="84" width="12" height="20" rx="1.5" fill="#7CC8FF"/>' +   // phone
        '<path d="M105 88 L113 88 M105 92 L111 92" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M109 101 l-2.5 -2.5 a1.6 1.6 0 0 1 2.5 -2 a1.6 1.6 0 0 1 2.5 2 Z" fill="#FF5B8A"/><circle cx="109" cy="106.5" r="1.4" fill="#fff"/>';
      case 16: return '<g transform="rotate(-22 50 124)"><rect x="50" y="120.5" width="58" height="7" fill="#8A5A2B"' + s2 + '/><rect x="104" y="117" width="14" height="14" rx="3" fill="#5B3A1E"' + s2 + '/>' +   // guitar
        '<path d="M24 112 Q14 112 14 124 Q14 136 26 136 Q34 140 44 136 Q58 136 58 124 Q58 112 44 112 Q36 108 24 112 Z" fill="#E8452C"' + st + '/>' +
        '<circle cx="40" cy="124" r="5" fill="' + INK + '"/><path d="M40 124 L112 124" stroke="#F3EFE7" stroke-width="1"/></g>';
      case 17: return both(function (X) {   // earbuds
        return '<rect x="' + (X(9) - (X(9) > 60 ? 9 : 0)) + '" y="80" width="9" height="11" rx="4.5" fill="#fff"' + ink(2.2) + '/><rect x="' + (X(11) - (X(11) > 60 ? 5 : 0)) + '" y="89" width="5" height="11" rx="2.5" fill="#fff"' + ink(2.2) + '/>';
      });
      case 18: return '<path d="M100 96 L120 96 L110 124 Z" fill="#F2C27A"' + st + '/><path d="M103 103 L116 110 M117 103 L106 112" stroke="#C9952E" stroke-width="1.6"/>' +   // ice cream
        '<circle cx="110" cy="78" r="8" fill="#7CF2A2"' + st + '/><circle cx="110" cy="90" r="10" fill="#FF8FD1"' + st + '/>' +
        '<path d="M105 86 l2 1 M113 84 l1 2 M110 92 l2 -1 M104 93 l1 1.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>';
      case 19: return '<circle cx="75" cy="78" r="14" fill="#BFE6FF" fill-opacity=".25" stroke="#FFC94A" stroke-width="3.5"/><circle cx="75" cy="78" r="16" fill="none"' + ink(1.5) + '/>' +   // monocle
        '<path d="M89 84 Q98 108 88 124" fill="none" stroke="#FFC94A" stroke-width="2" stroke-dasharray="3 2"/>';
      case 20: return [45, 75].map(function (x) {   // heart shades
        return '<path d="M' + x + ' 89 C' + (x - 17) + ' 77 ' + (x - 11) + ' 63 ' + x + ' 71 C' + (x + 11) + ' 63 ' + (x + 17) + ' 77 ' + x + ' 89 Z" fill="#FF3B7A"' + ink(3) + '/>' +
          '<path d="M' + (x - 8) + ' 72 Q' + (x - 6) + ' 69 ' + (x - 3) + ' 70" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>';
      }).join('') + '<path d="M57 74 L63 74" stroke="' + INK + '" stroke-width="3"/>';
      case 21: return '<circle cx="60" cy="93" r="7.5" fill="#FF3B3B"' + ink(2.5) + '/><circle cx="57.5" cy="90.5" r="2.2" fill="#fff" opacity=".85"/>';   // clown nose
      case 22: return '<path d="M28 112 Q60 142 92 112" fill="none" stroke="#9A6E08" stroke-width="8" stroke-linecap="round"/><path d="M28 112 Q60 142 92 112" fill="none" stroke="#FFD54A" stroke-width="5" stroke-dasharray="6 3"/>' +   // gold chain
        '<text x="60" y="141" font-size="22" text-anchor="middle" fill="#FFD54A" stroke="' + INK + '" stroke-width="1.5">★</text>';
      case 23: return '<path d="M24 112 Q60 128 96 112 L60 142 Z" fill="#2E6BD9"' + st + '/>' +   // bandana
        '<g fill="#fff"><circle cx="46" cy="121" r="2"/><circle cx="60" cy="124" r="2"/><circle cx="74" cy="121" r="2"/><circle cx="53" cy="131" r="2"/><circle cx="67" cy="131" r="2"/></g>';
      case 24: return '<path d="M96 76 Q111 68 126 78 L108 120 Z" fill="#FFD36B"' + st + '/><path d="M96 76 Q111 68 126 78" fill="none" stroke="#C9852E" stroke-width="6" stroke-linecap="round"/>' +   // pizza slice
        '<g fill="#E8452C"><circle cx="108" cy="87" r="4"/><circle cx="116" cy="94" r="3.5"/><circle cx="107" cy="102" r="3"/></g>';
      case 25: return '<path d="M102 122 L116 74" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><path d="M102 122 L116 74" stroke="#3B3B52" stroke-width="4" stroke-linecap="round"/>' +   // magic wand
        '<circle class="avlz" cx="118" cy="66" r="12" fill="#FFE14D" opacity=".35"/><text x="118" y="74" font-size="22" text-anchor="middle">⭐</text>';
      case 26: return '<path d="M14 108 Q4 80 -5 58" fill="none" stroke="' + INK + '" stroke-width="1.5"/><g class="avbal">' +   // balloon
        '<ellipse cx="-6" cy="40" rx="14" ry="17" fill="#FF5B8A"' + ink(3) + '/><path d="M-6 57 L-9.5 62 L-2.5 62 Z" fill="#FF5B8A"' + ink(2) + '/>' +
        '<path d="M-13 32 Q-12 27 -8 26" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/></g>';
      case 27: return '<path d="M-6 92 L22 92 L22 112 Q22 128 8 137 Q-6 128 -6 112 Z" fill="#9AA4B2"' + st + '/>' +   // shield
        '<path d="M0 97 L16 97 L16 112 Q16 123 8 130 Q0 123 0 112 Z" fill="#2E6BD9"/><path d="M8 100 L8 127 M2 109 L14 109" stroke="#FFE14D" stroke-width="3" stroke-linecap="round"/>';
    }
    return '';
  }
  // the order extras are drawn in front: neck first, things held in both hands last
  var XRANK = { neck: 0, ears: 1, face: 2, nose: 3, hand: 4, lhand: 4, held: 5 };
  function xrank(i) { return slots(i).reduce(function (m, s) { return Math.max(m, XRANK[s] || 0); }, 0); }

  /* character types: kBack goes behind the body (ears, tails, spikes), kFront on top of it (whiskers, belly, horn) */
  function kBack(v, fill) {
    if (v >= BASE.k) return MORE.draw.kB ? MORE.draw.kB(v, fill) : '';
    var st = ink(4);
    switch (v) {
      case 1: return both(function (X) { return '<path d="M' + X(27) + ' 52 L' + X(22) + ' 8 L' + X(54) + ' 33 Z" fill="' + fill + '"' + st + '/><path d="M' + X(30) + ' 40 L' + X(27) + ' 19 L' + X(45) + ' 32 Z" fill="#FF9EC4"/>'; });   // cat
      case 2: return both(function (X) { return '<circle cx="' + X(31) + '" cy="40" r="14" fill="' + fill + '"' + st + '/><circle cx="' + X(31) + '" cy="40" r="7" fill="#000" opacity=".18"/>'; });   // bear
      case 3: return both(function (X, s) {   // bunny
        return '<g transform="rotate(' + (-14 * s) + ' ' + X(44) + ' 36)"><ellipse cx="' + X(44) + '" cy="8" rx="11" ry="30" fill="' + fill + '"' + st + '/><ellipse cx="' + X(44) + '" cy="10" rx="5" ry="20" fill="#FF9EC4"/></g>';
      });
      case 4: return both(function (X) { return '<circle cx="' + X(40) + '" cy="40" r="15" fill="' + fill + '"' + st + '/><circle cx="' + X(40) + '" cy="37" r="7" fill="#fff" opacity=".35"/>'; });   // frog
      case 6: return '<path d="M98 128 Q140 130 132 80 Q120 100 98 108 Z" fill="' + fill + '"' + st + '/><ellipse cx="130" cy="88" rx="7" ry="10" transform="rotate(20 130 88)" fill="#fff"' + st + '/>' +   // fox
        both(function (X) { return '<path d="M' + X(26) + ' 54 L' + X(18) + ' 4 L' + X(56) + ' 32 Z" fill="' + fill + '"' + st + '/><path d="M' + X(20.9) + ' 22 L' + X(18) + ' 4 L' + X(31.7) + ' 14 Z" fill="' + INK + '"/>'; });
      case 7: return both(function (X) { return '<ellipse cx="' + X(30) + '" cy="44" rx="9" ry="8" fill="' + fill + '"' + st + '/>'; });   // capybara
      case 8: return both(function (X) {   // axolotl gills
        return [[28, 58, 6, 40], [24, 68, 0, 62], [23, 80, 4, 86]].map(function (g) {
          var d = 'M' + X(g[0]) + ' ' + g[1] + ' L' + X(g[2]) + ' ' + g[3];
          return '<path d="' + d + '" stroke="' + INK + '" stroke-width="11" stroke-linecap="round"/><path d="' + d + '" stroke="#FF8FC8" stroke-width="5.5" stroke-linecap="round"/>';
        }).join('');
      });
      case 9: return '<rect x="6" y="68" width="12" height="22" rx="3" fill="#C9D2DD"' + ink(3) + '/><rect x="102" y="68" width="12" height="22" rx="3" fill="#C9D2DD"' + ink(3) + '/>' +   // robot
        '<path d="M60 32 L60 6" stroke="' + INK + '" stroke-width="4"/><circle class="avbl" cx="60" cy="3" r="6" fill="#FF4D4D"' + ink(3) + '/>';
      case 11: return both(function (X) {   // alien
        return '<path d="M' + X(46) + ' 36 Q' + X(42) + ' 14 ' + X(32) + ' 5" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><circle cx="' + X(32) + '" cy="3" r="6" fill="#9BFF6B"' + ink(3) + '/>';
      });
      case 12: return '<path d="M36 44 L38 16 L54 32 Z M52 34 L60 4 L68 34 Z M66 32 L82 16 L84 44 Z" fill="#FFB020"' + st + '/>' +   // dino
        '<path d="M26 126 Q-6 136 -16 108 Q4 122 22 112 Z" fill="' + fill + '"' + st + '/>';
      case 13: return '<circle cx="80" cy="34" r="9" fill="#FF8FD1"' + ink(3) + '/><circle cx="92" cy="44" r="8" fill="#C9A6FF"' + ink(3) + '/><circle cx="99" cy="57" r="7" fill="#7CC8FF"' + ink(3) + '/>';   // unicorn mane
      case 14: return both(function (X) {   // dragon wings
        var d = 'M' + X(24) + ' 80 Q' + X(-2) + ' 44 ' + X(-14) + ' 62 Q' + X(-6) + ' 68 ' + X(-8) + ' 78 Q' + X(2) + ' 78 ' + X(2) + ' 90 Q' + X(10) + ' 86 ' + X(20) + ' 96 Z';
        return '<path d="' + d + '" fill="' + fill + '"' + st + '/><path d="' + d + '" fill="#000" opacity=".18"/>';
      }) + '<path d="M38 42 L42 18 L54 32 Z M52 34 L60 8 L68 34 Z M66 32 L78 18 L82 42 Z" fill="#FF5B5B"' + st + '/>';
      case 15: return both(function (X) { return '<circle cx="' + X(25) + '" cy="40" r="20" fill="' + fill + '"' + st + '/><circle cx="' + X(25) + '" cy="40" r="11" fill="#FF9EC4"/>'; });   // mouse
      case 16: return both(function (X) { return '<path d="M' + X(30) + ' 50 L' + X(24) + ' 20 L' + X(52) + ' 36 Z" fill="' + fill + '"' + st + '/><path d="M' + X(32) + ' 42 L' + X(29) + ' 28 L' + X(44) + ' 36 Z" fill="#FF9EC4"/>'; });   // pig
      case 17: return both(function (X) { return '<path d="M' + X(30) + ' 48 L' + X(22) + ' 14 L' + X(50) + ' 36 Z" fill="' + fill + '"' + st + '/>'; });   // owl tufts
      case 19: return [150, 174, 198, 222, 246, 270, 294, 318, 342, 366, 390].map(function (a) {   // lion mane (top and sides only: it mustn't cover the feet)
        var r = a * Math.PI / 180; return '<circle cx="' + Math.round(60 + 52 * Math.cos(r)) + '" cy="' + Math.round(82 + 52 * Math.sin(r)) + '" r="16" fill="#C8641E"' + st + '/>';
      }).join('') + '<circle cx="60" cy="82" r="52" fill="#C8641E"/>';
      case 18: return '<path d="M42 38 Q58 -18 84 34 Z" fill="' + fill + '"' + st + '/><path d="M42 38 Q58 -18 84 34 Z" fill="#000" opacity=".15"/>' +   // shark fin and tail
        '<path d="M96 120 Q128 132 136 108 Q126 112 120 98 Q110 114 98 108 Z" fill="' + fill + '"' + st + '/>';
    }
    return '';
  }
  function kFront(v) {
    if (v >= BASE.k) return MORE.draw.kF ? MORE.draw.kF(v) : '';
    var nose = '<path d="M55 91 L65 91 L60 96.5 Z" fill="#FF7AA8"' + ink(2) + '/>', holes = '<circle cx="55" cy="93" r="1.8" fill="' + INK + '"/><circle cx="65" cy="93" r="1.8" fill="' + INK + '"/>';
    switch (v) {
      case 1: return nose + both(function (X) { return '<path d="M' + X(26) + ' 100 L' + X(2) + ' 95 M' + X(26) + ' 107 L' + X(3) + ' 111" stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round"/>'; });   // cat whiskers
      case 2: return '<ellipse cx="60" cy="102" rx="17" ry="13" fill="#fff" opacity=".35"/><ellipse cx="60" cy="93" rx="5" ry="3.5" fill="' + INK + '"/>';   // bear muzzle
      case 3: return nose;   // bunny
      case 4: return holes;   // frog
      case 5: return '<path d="M60 62 C84 62 92 92 90 112 C88 132 76 140 60 140 C44 140 32 132 30 112 C28 92 36 62 60 62 Z" fill="#fff"/>' +   // penguin belly and beak
        '<path d="M53 91 L67 91 L60 98 Z" fill="#FFA53B"' + ink(2) + '/>';
      case 6: return '<path d="M18 100 Q38 96 50 112 Q60 118 70 112 Q82 96 102 100 Q100 134 60 140 Q20 134 18 100 Z" fill="#fff" opacity=".92"/><ellipse cx="60" cy="94" rx="4.5" ry="3.2" fill="' + INK + '"/>';   // fox
      case 7: return '<ellipse cx="60" cy="101" rx="24" ry="16" fill="#000" opacity=".12"/><ellipse cx="54" cy="96" rx="2.6" ry="3.4" fill="' + INK + '"/><ellipse cx="66" cy="96" rx="2.6" ry="3.4" fill="' + INK + '"/>';   // capybara snout
      case 9: return '<path d="M26 60 Q60 50 94 60" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="3"/>' +   // robot panels
        '<rect x="44" y="118" width="32" height="15" rx="4" fill="#C9D2DD"' + ink(3) + '/><circle cx="52" cy="125.5" r="3" fill="#FF4D4D"/><circle cx="60" cy="125.5" r="3" fill="#FFD23F"/><circle cx="68" cy="125.5" r="3" fill="#4FD97A"/>' +
        '<g fill="#000" opacity=".3"><circle cx="24" cy="70" r="2.5"/><circle cx="96" cy="70" r="2.5"/><circle cx="26" cy="122" r="2.5"/><circle cx="94" cy="122" r="2.5"/></g>';
      case 11: return '<g fill="#fff" opacity=".3"><circle cx="48" cy="50" r="4"/><circle cx="60" cy="45" r="5"/><circle cx="72" cy="50" r="4"/></g>';   // alien spots
      case 12: return '<ellipse cx="60" cy="118" rx="26" ry="20" fill="#fff" opacity=".28"/>' + holes;   // dino belly
      case 13: return '<path d="M53 36 L60 -2 L67 36 Z" fill="#FFE14D"' + ink(3.5) + '/><path d="M55 27 L65 23 M56.5 17 L63.5 14" stroke="#E0A800" stroke-width="2.5" stroke-linecap="round"/>';   // unicorn horn
      case 14: return both(function (X) { return '<path d="M' + X(42) + ' 38 Q' + X(34) + ' 22 ' + X(30) + ' 10 Q' + X(44) + ' 20 ' + X(52) + ' 34 Z" fill="#F3EFE7"' + ink(3) + '/>'; }) +   // dragon horns
        '<ellipse cx="60" cy="118" rx="26" ry="20" fill="#fff" opacity=".22"/>' + holes;
      case 15: return '<circle cx="60" cy="93" r="4" fill="#FF7AA8"' + ink(2) + '/>' + both(function (X) { return '<path d="M' + X(30) + ' 98 L' + X(6) + ' 92 M' + X(30) + ' 104 L' + X(7) + ' 108" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>'; });   // mouse
      case 16: return '<ellipse cx="60" cy="94" rx="12" ry="7" fill="#FFB3C7"' + ink(3) + '/><ellipse cx="55.5" cy="94" rx="2" ry="3" fill="' + INK + '"/><ellipse cx="64.5" cy="94" rx="2" ry="3" fill="' + INK + '"/>';   // pig snout
      case 17: return '<circle cx="45" cy="78" r="16" fill="#fff" opacity=".3"/><circle cx="75" cy="78" r="16" fill="#fff" opacity=".3"/>' +   // owl
        '<ellipse cx="60" cy="122" rx="22" ry="16" fill="#fff" opacity=".3"/><path d="M50 116 l4 4 l4 -4 M62 116 l4 4 l4 -4 M56 126 l4 4 l4 -4" fill="none" stroke="' + INK + '" stroke-opacity=".35" stroke-width="2"/>' +
        '<path d="M55 89 L65 89 L60 98 Z" fill="#FFA53B"' + ink(2) + '/>';
      case 18: return '<path d="M26 100 Q60 90 94 100 Q92 136 60 140 Q28 136 26 100 Z" fill="#fff" opacity=".9"/>' +   // shark belly and gills
        both(function (X) { return [22, 27, 32].map(function (x) { return '<path d="M' + X(x) + ' 72 Q' + X(x + 3) + ' 80 ' + X(x) + ' 88" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round" opacity=".55"/>'; }).join(''); });
      case 19: return '<ellipse cx="60" cy="100" rx="18" ry="13" fill="#FFE2B0" opacity=".7"/><path d="M54 91 L66 91 L60 97 Z" fill="#5B3A1E"' + ink(2) + '/>';   // lion muzzle
    }
    return '';
  }
  function trail(v, id) {
    var it = CAT.t.items[v]; if (!v || !it || !it.e) return '';
    var P = [[-8, 128, 0], [126, 118, 0.35], [-4, 64, 0.7], [122, 54, 1.05], [60, -16, 1.4]], o = '';
    P.forEach(function (p) { o += '<text class="avtr" x="' + p[0] + '" y="' + p[1] + '" font-size="18" text-anchor="middle" style="animation-delay:' + p[2] + 's">' + it.e + '</text>'; });
    return o;
  }
  /* A pet as a companion (sfa-companions.js), at rest: { on, b, f }: what goes behind and in front of the avatar, and whether it
     sits on the avatar (and dances with it). null without that file: the pet is its emoji by the feet, see pet(). */
  function companion(L, dress, cute) {
    var it = CAT.p.items[L.p], C = window.SFA_COMPANIONS; if (!C || !L.p || !it || !it.e) return null;
    var taken = {}; L.x.forEach(function (i) { slots(i).forEach(function (s) { taken[s] = 1; }); });
    var low = taken.held && C.family(L.p) === 'wrap', room = { l: !taken.lhand && !low, r: !taken.hand && !low }, c = C.make({ i: L.p, e: it.e, v: L.v, room: room }), d = c.draw(0);
    function side(k, s) {
      s = '<g class="avco avco-' + k + ' avco-' + c.fam + '" data-co="' + L.p + ',' + L.v + ',' + (room.l ? 1 : 0) + (room.r ? 1 : 0) + '" data-z="3">' + dress('<g class="avcoi">' + s + '</g>') + '</g>';
      return c.on && cute ? '<g transform="scale(.9434 1.087) translate(3.6 -12.2)">' + s + '</g>' : s;   // outside the cute squash: it has its own size
    }
    return { on: c.on, b: side('b', d[0]) + (c.on ? '<rect x="-60" y="-60" width="240" height="214" fill="none"/>' : ''), f: side('f', d[1]) };   // the rect: a fixed frame, so a dance turns about the same point wherever the companion is
  }
  function pet(v) {
    var it = CAT.p.items[v]; if (!v || !it || !it.e) return '';
    return '<ellipse cx="120" cy="157" rx="11" ry="2.5" fill="rgba(0,0,0,.25)"/><text class="avpet" x="120" y="153" font-size="26" text-anchor="middle">' + it.e + '</text>';
  }
  /* special body fills: g = gradient stops [offset, colour], v = top-to-bottom, x = extra drawing (kept inside the body) */
  var SHINE = '<path d="M34 54 Q40 46 48 44" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>';
  var FX = {
    galaxy: { g: [[0, '#2b1a6b'], [.55, '#6b3fd6'], [1, '#1fa3c9']],
      x: '<g fill="#fff"><circle cx="34" cy="60" r="1.6"/><circle cx="84" cy="56" r="1.2"/><circle cx="30" cy="112" r="1.4"/><circle cx="92" cy="118" r="1.8"/><circle cx="62" cy="128" r="1.2"/><circle cx="96" cy="88" r="1.1"/></g>' },
    gold: { g: [[0, '#FFF3A0'], [.45, '#FFC107'], [1, '#B8860B']], x: SHINE },
    candy: { g: [[0, '#FFB3E1'], [.5, '#D9B8FF'], [1, '#9BE3FF']], x: SHINE },
    sunset: { g: [[0, '#7B3FC4'], [.4, '#E8457C'], [.7, '#FF8A5B'], [1, '#FFD23F']], v: 1 },
    holo: { g: [[0, '#B5FFFC'], [.25, '#D9B8FF'], [.5, '#FFC6E8'], [.75, '#FFF3B0'], [1, '#B8FFD0']],
      x: SHINE + '<path d="M78 120 Q88 114 92 102" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".6"/><text x="86" y="60" font-size="10" fill="#fff" text-anchor="middle">✦</text>' },
    rainbow: { g: [[0, '#FF5B5B'], [.2, '#FFB020'], [.4, '#FFE14D'], [.6, '#4FD97A'], [.8, '#53B7FF'], [1, '#9B6BFF']], v: 1 },
    camo: { x: [[36, 58, 13, 7, -20, '#4A6B35'], [80, 48, 14, 8, 15, '#8FAE6A'], [26, 102, 9, 14, 10, '#3B4F2A'], [94, 98, 11, 8, -30, '#4A6B35'],
      [54, 128, 16, 7, 0, '#8FAE6A'], [86, 130, 9, 6, 20, '#3B4F2A'], [62, 40, 10, 5, 5, '#3B4F2A'], [40, 124, 6, 5, 0, '#4A6B35']].map(function (b) {
      return '<ellipse cx="' + b[0] + '" cy="' + b[1] + '" rx="' + b[2] + '" ry="' + b[3] + '" transform="rotate(' + b[4] + ' ' + b[0] + ' ' + b[1] + ')" fill="' + b[5] + '"/>';
    }).join('') },
    slime: { x: SHINE + '<g fill="#fff" opacity=".45"><circle cx="86" cy="62" r="4"/><circle cx="92" cy="72" r="2.2"/><circle cx="30" cy="118" r="3"/></g>' +
      '<path d="M16 95 C16 60 25 30 60 30 C95 30 104 60 104 95 L104 100 Q98 96 96 106 Q94 116 90 106 Q86 92 78 100 Q72 106 66 98 Q60 92 52 100 Q46 108 40 98 Q34 90 28 104 Q24 112 22 100 Q20 94 16 100 Z" fill="#fff" opacity=".12"/>' },
    cow: { x: [[34, 56, 12, 9, -15], [86, 64, 10, 13, 20], [24, 112, 9, 12, 0], [70, 124, 14, 9, 10], [96, 110, 7, 6, 0], [52, 40, 7, 5, 0]].map(function (b) {
      return '<ellipse cx="' + b[0] + '" cy="' + b[1] + '" rx="' + b[2] + '" ry="' + b[3] + '" transform="rotate(' + b[4] + ' ' + b[0] + ' ' + b[1] + ')" fill="#2b2b3a"/>';
    }).join('') },
    berry: { x: SHINE + '<g fill="#FFE6A0">' + [[30, 66], [50, 52], [70, 50], [90, 66], [24, 96], [42, 120], [60, 132], [78, 120], [96, 96], [36, 140], [84, 140], [100, 124], [20, 124]].map(function (p) {
      return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="1.8" ry="2.8"/>';
    }).join('') + '</g>' },
    aurora: { g: [[0, '#1FE0A0'], [.5, '#3B8BFF'], [1, '#A24BFF']], v: 1, x: SHINE }
  };
  /* ---------- hair: [behind the body, in front of the face]. f is the fill (a colour or a gradient) ---------- */
  var CAP = 'M16 72 C13 40 34 22 60 22 C86 22 107 40 104 72 C100 60 92 53 80 50 C68 47 52 47 40 50 C28 53 20 60 16 72 Z';
  var PART = 'M16 74 C13 40 34 22 60 22 C86 22 107 40 104 74 C100 58 86 46 60 34 C34 46 20 58 16 74 Z';
  var FRINGE = 'M15 76 C12 40 34 21 60 21 C86 21 108 40 105 76 C103 68 100 63 97 60 L88 60 L84 54 L78 60 L68 60 L64 54 L58 60 L48 60 L44 54 L38 60 L23 60 C20 63 17 68 15 76 Z';
  var SWOOP = 'M16 72 C13 40 34 22 60 22 C86 22 107 40 104 72 C101 62 96 56 90 52 C70 62 44 60 26 50 C21 56 18 63 16 72 Z';
  var WAVYB = 'M14 66 C10 36 34 23 60 23 C86 23 110 36 106 66 C116 78 106 90 114 102 C120 114 110 122 116 132 Q104 138 96 128 L24 128 Q16 138 4 132 C10 122 0 114 6 102 C14 90 4 78 14 66 Z';
  // hair that stands up (it is tucked into a short crop under a hat), hats that hide hair altogether, and hats hair can stand up through
  var TALL = { 4: 1, 13: 1, 14: 1, 19: 1, 21: 1, 25: 1, 26: 1 }, HATCOVER = { 31: 1, 32: 1, 34: 1 }, HATOPEN = { 4: 1, 10: 1, 14: 1, 19: 1, 20: 1, 27: 1, 28: 1, 30: 1, 35: 1 };
  function hair(v, f) {
    var h = hairRaw(v, f);
    if (h[1] && v !== 20) h[1] += '<path d="M33 40 Q42 30 55 27" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".22"/>';
    return h;
  }
  function hairRaw(v, f) {
    if (v >= BASE.r) return MORE.draw.r ? MORE.draw.r(v, f) : ['', ''];
    var st = ink(3.5), ln = ' fill="none" stroke="' + INK + '" stroke-opacity=".35" stroke-width="2.5" stroke-linecap="round"';
    function P(d) { return '<path d="' + d + '" fill="' + f + '"' + st + '/>'; }
    function C(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + st + '/>'; }
    function R(x, y, w, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (w / 2) + '" fill="' + f + '"' + st + '/>'; }
    function Ln(d) { return '<path d="' + d + '"' + ln + '/>'; }
    function tie(x, y, c) { return '<circle cx="' + x + '" cy="' + y + '" r="4.5" fill="' + c + '"' + ink(2) + '/>'; }
    var fade = '<path d="' + CAP + '" fill="' + f + '" fill-opacity=".5"/>';
    function curls() {
      return [[20, 62], [21, 48], [28, 36], [39, 27], [52, 22], [68, 22], [81, 27], [92, 36], [99, 48], [100, 62]].map(function (p) { return C(p[0], p[1], 10); }).join('') +
        '<path d="M18 66 C16 44 36 28 60 28 C84 28 104 44 102 66 C94 54 80 50 60 50 C40 50 26 54 18 66 Z" fill="' + f + '"/>' +
        [[30, 53], [44, 48], [60, 46], [76, 48], [90, 53]].map(function (p) { return C(p[0], p[1], 8); }).join('');
    }
    switch (v) {
      case 1: return ['', P(CAP) + Ln('M44 30 Q48 38 46 46') + Ln('M74 30 Q72 38 76 46')];
      case 2: return ['', P(SWOOP) + Ln('M32 44 C50 54 74 52 88 42')];
      case 3: return ['', P(FRINGE)];
      case 4: return ['', P('M16 70 L14 50 L24 54 L22 34 L36 42 L40 20 L52 34 L62 12 L70 34 L84 20 L86 42 L100 34 L98 54 L106 50 L104 70 C98 58 88 50 60 50 C32 50 22 58 16 70 Z')];
      case 5: return ['', curls()];
      case 6: return [C(60, 44, 52), '<path d="M15 70 C13 42 36 26 60 26 C84 26 107 42 105 70 C97 57 82 50 60 50 C38 50 23 57 15 70 Z" fill="' + f + '"/>' +
        '<path d="M15 70 C23 57 38 50 60 50 C82 50 97 57 105 70" fill="none"' + st + '/>' + Ln('M38 20 q5 -5 10 0') + Ln('M66 12 q5 -5 10 0') + Ln('M24 36 q5 -5 10 0') + Ln('M84 30 q5 -5 10 0') + Ln('M52 34 q5 -5 10 0')];
      case 7: return [both(function (X) { return C(X(20), 28, 18); }), P(CAP)];
      case 8: return [P('M14 66 C10 36 34 23 60 23 C86 23 110 36 106 66 C112 90 116 112 114 130 Q104 136 94 128 L26 128 Q16 136 6 130 C4 112 8 90 14 66 Z'), P(PART)];
      case 9: return [P(WAVYB), P(SWOOP)];
      case 10: return [P('M12 66 C8 34 34 23 60 23 C86 23 112 34 108 66 L111 100 Q104 109 95 104 L25 104 Q16 109 9 100 Z'), P(FRINGE)];
      case 11: return [P('M92 34 C120 26 132 56 124 84 C122 98 114 108 108 112 C112 96 108 76 96 58 Z') + tie(98, 40, '#FF5B8A'), P(CAP)];
      case 12: return [both(function (X) {
        return P('M' + X(22) + ' 50 C' + X(2) + ' 50 ' + X(-8) + ' 78 ' + X(2) + ' 106 C' + X(6) + ' 112 ' + X(12) + ' 110 ' + X(12) + ' 104 C' + X(10) + ' 88 ' + X(14) + ' 72 ' + X(24) + ' 62 Z') + tie(X(19), 54, '#FFD23F');
      }), P(PART)];
      case 13: return ['', C(60, 13, 14) + P(CAP) + Ln('M53 9 Q60 4 67 9')];
      case 14: return ['', both(function (X) { return C(X(32), 19, 13); }) + P(PART)];
      case 15: return ['', P(PART) + both(function (X) {
        return [72, 86, 100, 114].map(function (y) { return '<ellipse cx="' + X(11) + '" cy="' + y + '" rx="7" ry="8.5" fill="' + f + '"' + st + '/>'; }).join('') + tie(X(11), 126, '#FF5B8A');
      })];
      case 16: return [both(function (X) {
        return [[4, 84], [13, 80], [22, 74]].map(function (b) { return R(X(b[0]) - 4, 46, 8, b[1]) + '<circle cx="' + X(b[0]) + '" cy="' + (46 + b[1]) + '" r="3.2" fill="#FFD23F"' + ink(1.5) + '/>'; }).join('');
      }), P(PART) + Ln('M60 34 L60 23') + Ln('M46 40 Q44 30 46 24') + Ln('M74 40 Q76 30 74 24') + Ln('M32 50 Q28 38 32 30') + Ln('M88 50 Q92 38 88 30')];
      case 17: return ['', P(CAP) + [-30, -18, -6, 6, 18, 30].map(function (dx) {
        return Ln('M' + (60 + dx) + ' ' + (49 + Math.abs(dx) * 0.14).toFixed(1) + ' Q' + (60 + dx * 1.12).toFixed(1) + ' 36 ' + (60 + dx * 0.8).toFixed(1) + ' 24');
      }).join('')];
      case 18: return [both(function (X) { return R(X(6) - 4.5, 44, 9, 52) + R(X(15) - 4.5, 40, 9, 60); }),
        P(CAP) + [36, 48, 60, 72, 84].map(function (x) { return R(x - 4.5, 38, 9, x === 60 ? 16 : 20); }).join('')];
      case 19: return ['', fade + P('M24 54 L22 12 Q60 2 98 12 L96 54 C88 49 74 47 60 47 C46 47 32 49 24 54 Z')];
      case 20: return ['', '<path d="' + CAP + '" fill="' + f + '" fill-opacity=".55"' + ink(2) + '/>'];
      case 21: return ['', fade + P('M48 50 C44 34 46 18 50 6 L56 20 L60 0 L64 20 L70 6 C74 18 76 34 72 50 C66 46 54 46 48 50 Z')];
      case 22: return ['', P('M14 78 C10 40 34 20 60 20 C86 20 110 40 106 78 C100 64 84 50 62 44 L60 34 L58 44 C36 50 20 64 14 78 Z')];
      case 23: return [C(60, 44, 50) + both(function (X) { return [[10, 62], [6, 78], [9, 94], [6, 110], [11, 124]].map(function (p) { return C(X(p[0]), p[1], 11); }).join(''); }), curls()];
      case 24: return ['', fade + P('M30 50 C26 30 44 16 66 18 C92 20 108 40 106 70 C100 58 90 50 76 48 C60 46 44 48 30 50 Z') + Ln('M40 44 C56 36 78 38 96 52')];
      case 25: return ['', P('M14 74 L8 48 L20 52 L14 26 L30 36 L32 8 L46 26 L58 -2 L68 24 L86 6 L86 32 L104 22 L98 48 L112 46 L104 74 L96 58 L84 64 L76 52 L64 62 L54 50 L44 62 L34 54 L24 62 Z')];
      case 26: return ['', '<g class="avfl">' + P('M18 70 C8 50 22 40 20 24 C30 30 34 22 36 6 C46 14 52 12 58 -6 C66 8 74 10 80 2 C84 18 92 22 100 18 C98 36 112 48 102 70 C98 58 88 50 60 50 C32 50 22 58 18 70 Z') + '</g>'];
      case 27: return [P(WAVYB) + '<g fill="#fff" font-size="10" text-anchor="middle"><text x="8" y="104">✦</text><text x="113" y="116">✦</text><text x="110" y="84">✦</text></g>',
        P(SWOOP) + '<g fill="#fff" font-size="9" text-anchor="middle"><text x="36" y="42">✦</text><text x="76" y="36">✦</text><text x="92" y="52">✦</text></g>'];
    }
    return ['', ''];
  }

  /* ---------- the new hats: head coverings in the outfit colour (col), a kufi and a bow ---------- */
  function hat2(v, col) {
    if (v >= BASE.h) return MORE.draw.h ? MORE.draw.h(v, col) : '';
    if (v < 31) return hat(v);
    var st = ink(3.5), ln = ' fill="none" stroke="' + INK + '" stroke-opacity=".3" stroke-width="2.5" stroke-linecap="round"';
    switch (v) {
      case 31: return '<path fill-rule="evenodd" d="M60 20 C102 20 112 58 109 98 C108 112 104 122 98 128 Q60 141 22 128 C16 122 12 112 11 98 C8 58 18 20 60 20 Z ' +   // hijab
        'M60 54 C82 54 94 70 94 90 C94 110 80 124 60 124 C40 124 26 110 26 90 C26 70 38 54 60 54 Z" fill="' + col + '"' + st + '/>' +
        '<path d="M24 60 C34 42 48 36 60 36"' + ln + '/><path d="M30 128 Q46 122 52 126"' + ln + '/><path d="M90 128 Q76 122 70 127"' + ln + '/>';
      case 32: return '<path d="M20 52 C14 22 38 4 60 4 C82 4 106 22 100 52 C88 42 74 40 60 46 C46 40 32 42 20 52 Z" fill="' + col + '"' + st + '/>' +   // turban
        '<path d="M26 44 C40 24 66 14 92 26"' + ln + '/><path d="M34 49 C46 30 70 22 96 38"' + ln + '/><path d="M60 46 C56 30 62 14 76 8"' + ln + '/>';
      case 33: return '<path d="M28 44 C28 20 42 12 60 12 C78 12 92 20 92 44 Q60 36 28 44 Z" fill="#F2EAD3"' + st + '/>' +   // kufi
        '<path d="M30 38 Q60 30 90 38" fill="none" stroke="#C9952E" stroke-width="3"/><path d="M34 30 Q60 22 86 30" fill="none" stroke="#1FA3A8" stroke-width="2.5" stroke-dasharray="4 4"/>';
      case 34: return '<path d="M22 50 C12 18 42 -2 64 0 C90 2 108 24 98 50 C84 40 40 40 22 50 Z" fill="' + col + '"' + st + '/>' +   // head wrap
        '<path d="M28 42 C42 26 70 20 94 34"' + ln + '/><path d="M36 30 C50 16 72 12 90 22"' + ln + '/>' +
        '<path d="M56 6 C44 -12 30 -4 42 10 Z" fill="' + col + '"' + st + '/><path d="M60 6 C72 -12 86 -4 74 10 Z" fill="' + col + '"' + st + '/><circle cx="58" cy="8" r="6" fill="' + col + '"' + st + '/>';
      case 35: return both(function (X) { return '<path d="M' + X(58) + ' 26 L' + X(36) + ' 12 Q' + X(31) + ' 26 ' + X(36) + ' 40 Z" fill="' + col + '"' + st + '/>'; }) +   // hair bow
        '<circle cx="60" cy="26" r="7" fill="' + col + '"' + st + '/>';
    }
    return '';
  }

  /* ---------- outfits: drawn on the lower body, inside the body's outline ---------- */
  var OTOP = 'M6 102 Q60 138 114 102 L114 156 L6 156 Z';
  var OFIX = { 5: '#F7F5F0', 8: '#F7F5F0', 14: '#EEF2F7', 15: '#AEB8C4' };   // outfits with a colour of their own (the picked colour is the trim)
  var OSLEEVE = { 2: 1, 6: 1, 7: 1, 8: 1, 9: 1, 10: 1, 14: 1, 15: 1, 16: 1, 17: '#F7F5F0', 19: 1, 20: 1 };
  function pattern(v) {
    if (v >= BASE.w) return MORE.draw.w ? MORE.draw.w(v) : '';
    var o = '', x, y, i;
    function w(op) { return ' fill="#fff" opacity="' + op + '"'; }
    switch (v) {
      case 1: for (y = 108; y < 152; y += 8) o += '<rect x="6" y="' + y + '" width="108" height="3.5"' + w(.5) + '/>'; return o;
      case 2: for (x = 15; x < 108; x += 9) o += '<rect x="' + x + '" y="98" width="2.2" height="60"' + w(.45) + '/>'; return o;
      case 3: for (y = 0; y < 6; y++) for (x = 14 + (y % 2) * 5; x < 108; x += 10) o += '<circle cx="' + x + '" cy="' + (110 + y * 7) + '" r="2.3"' + w(.6) + '/>'; return o;
      case 4: for (y = 0; y < 7; y++) for (x = 8 + (y % 2) * 8; x < 112; x += 16) o += '<rect x="' + x + '" y="' + (102 + y * 8) + '" width="8" height="8"' + w(.32) + '/>'; return o;
      case 5: for (i = 0; i < 3; i++) { o += '<path d="M2 ' + (126 + i * 10); for (x = 0; x < 20; x++) o += ' l6 ' + (x % 2 ? 6 : -6); o += '" fill="none" stroke="#fff" stroke-width="3" opacity=".6" stroke-linejoin="round"/>'; } return o;
      case 6: return '<g fill="#fff" opacity=".85" font-size="9" text-anchor="middle">' + [[20, 122], [38, 134], [60, 142], [82, 134], [100, 122], [28, 144], [92, 144], [48, 151], [72, 151]].map(function (p) { return '<text x="' + p[0] + '" y="' + p[1] + '">★</text>'; }).join('') + '</g>';
      case 7: return '<g fill="#fff" opacity=".85" font-size="9" text-anchor="middle">' + [[20, 122], [38, 134], [60, 142], [82, 134], [100, 122], [28, 144], [92, 144], [48, 151], [72, 151]].map(function (p) { return '<text x="' + p[0] + '" y="' + p[1] + '">♥</text>'; }).join('') + '</g>';
      case 8: return '<path d="M6 156 L6 142 Q12 128 17 140 Q23 124 29 140 Q35 128 41 141 Q48 126 54 141 Q60 130 66 141 Q72 126 79 141 Q85 128 91 140 Q97 124 103 140 Q108 128 114 142 L114 156 Z" fill="#FFD23F" opacity=".9"/>' +
        '<path d="M6 156 L6 148 Q14 138 22 148 Q32 136 42 148 Q52 138 60 148 Q68 138 78 148 Q88 136 98 148 Q106 138 114 148 L114 156 Z" fill="#FF7A1F" opacity=".9"/>';
      case 9: return [[20, 130, 9, 5, '#000', .25], [46, 140, 11, 5, '#fff', .22], [74, 132, 10, 5, '#000', .25], [98, 142, 9, 5, '#fff', .22], [60, 148, 12, 4, '#000', .22], [30, 146, 7, 4, '#000', .2]].map(function (b) {
        return '<ellipse cx="' + b[0] + '" cy="' + b[1] + '" rx="' + b[2] + '" ry="' + b[3] + '" fill="' + b[4] + '" opacity="' + b[5] + '"/>'; }).join('');
      case 10: return ['#FF5B5B', '#FFB020', '#FFE14D', '#4FD97A', '#53B7FF', '#9B6BFF'].map(function (c, k) { return '<path d="M6 ' + (106 + k * 5) + ' Q60 ' + (142 + k * 5) + ' 114 ' + (106 + k * 5) + '" fill="none" stroke="' + c + '" stroke-width="5.2"/>'; }).join('');
      case 11: return '<rect x="6" y="96" width="108" height="62" fill="#3B1F8A" opacity=".55"/><g fill="#fff"><circle cx="16" cy="114" r="1.3"/><circle cx="104" cy="116" r="1.5"/><circle cx="30" cy="124" r="1"/><circle cx="90" cy="126" r="1.1"/></g><g fill="#fff"><circle cx="24" cy="134" r="1.5"/><circle cx="40" cy="146" r="1.2"/><circle cx="58" cy="138" r="1.7"/><circle cx="76" cy="148" r="1.2"/><circle cx="92" cy="134" r="1.5"/><circle cx="102" cy="144" r="1"/></g>' +
        '<text x="70" y="138" font-size="8" fill="#fff" text-anchor="middle">✦</text>';
      case 12: return '<path d="M62 127 L51 140 L58 140 L54 152 L68 136 L61 136 L66 127 Z" fill="#FFE14D"' + ink(1.5) + '/>';
      case 13: return [44, 37, 30, 23, 16, 9].map(function (r, k) { return '<circle cx="60" cy="140" r="' + r + '" fill="none" stroke="' + (k % 2 ? '#000' : '#fff') + '" stroke-width="4" opacity="' + (k % 2 ? .18 : .4) + '"/>'; }).join('');
      case 14: return '<g fill="#fff" opacity=".85" font-size="10" font-weight="900" font-family="Arial,sans-serif" text-anchor="middle">' + [[18, 120, '+'], [32, 132, '÷'], [46, 142, '='], [60, 152, '+'], [74, 142, '×'], [88, 132, '−'], [102, 120, '+'], [26, 148, '×'], [94, 148, '÷']].map(function (p) { return '<text x="' + p[0] + '" y="' + p[1] + '">' + p[2] + '</text>'; }).join('') + '</g>';
      case 15: return '<path d="M6 106 Q60 142 114 106" fill="none" stroke="#FFD23F" stroke-width="3.5"/><path d="M6 146 L114 146" stroke="#FFD23F" stroke-width="3"/><path d="M6 150.5 L114 150.5" stroke="#FFD23F" stroke-width="1.5"/>';
    }
    return '';
  }
  // the line a collar follows: the outfit's top edge, from x = a to x = b
  function edge(a, b, dy) {
    function Y(x) { var t = (x - 6) / 108; return 102 + 72 * t * (1 - t) + (dy || 0); }
    var m = (a + b) / 2;
    return 'M' + a + ' ' + Y(a).toFixed(1) + ' Q' + m + ' ' + (2 * Y(m) - (Y(a) + Y(b)) / 2).toFixed(1) + ' ' + b + ' ' + Y(b).toFixed(1);
  }
  function outfit(v, col, pat, id) {
    var base = OFIX[v] || col, d = '', un = '';
    function dark(op) { return ' fill="#000" opacity="' + op + '"'; }
    function num(t, x, y, s) { return '<text x="' + x + '" y="' + y + '" font-size="' + (s || 12) + '" font-weight="900" font-family="Arial,sans-serif" fill="#fff" stroke="' + INK + '" stroke-width=".6" text-anchor="middle">' + t + '</text>'; }
    function collar(a, b, c, w, op) { return '<path d="' + edge(a, b, 1.2) + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" opacity="' + (op || 1) + '" stroke-linecap="round"/>'; }
    var hood = '<path d="' + edge(6, 114, 2) + '" fill="none" stroke="#000" stroke-width="6" opacity=".25"/><path d="M54 124 L54 135 M66 124 L66 135" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".9"/>';
    switch (v) {
      case 1: d = collar(44, 76, '#fff', 3, .6); break;
      case 2: d = hood + '<path d="M44 139 L76 139 L80 150 L40 150 Z"' + dark(.18) + '/>'; break;
      case 3: d = '<path d="M50 121 L60 130 L70 121" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>' + num('8', 60, 147); break;
      case 4: d = collar(8, 112, '#fff', 3.5, .9) + '<rect x="6" y="98" width="12" height="60"' + ' fill="#fff" opacity=".55"/><rect x="102" y="98" width="12" height="60" fill="#fff" opacity=".55"/>' + num('23', 60, 147, 11); break;
      case 5: d = '<path d="M6 134 L38 134 L38 124 L82 124 L82 134 L114 134 L114 158 L6 158 Z" fill="' + col + '"' + ink(2) + '/>' + both(function (X) { return '<path d="M' + X(40) + ' 127 L' + X(26) + ' 104" stroke="' + INK + '" stroke-width="9"/><path d="M' + X(40) + ' 127 L' + X(26) + ' 104" stroke="' + col + '" stroke-width="5.5"/><circle cx="' + X(40) + '" cy="128" r="2.6" fill="#FFD23F"' + ink(1.2) + '/>'; }) +
          '<rect x="50" y="134" width="20" height="11" rx="2.5"' + dark(.16) + '/><rect x="50" y="134" width="20" height="11" rx="2.5" fill="none" stroke="' + INK + '" stroke-width="1.5" opacity=".5"/>'; break;
      case 6: d = '<path d="M60 121 L60 156" stroke="#fff" stroke-width="2" opacity=".75"/><rect x="58" y="124" width="4" height="6" rx="1.5" fill="#C9D2DD"' + ink(1) + '/>' +
        '<path d="M42 118 L60 121 L49 132 Z"' + dark(.22) + '/><path d="M78 118 L60 121 L71 132 Z"' + dark(.22) + '/>'; break;
      case 7: d = collar(42, 78, '#fff', 6, .5); for (var x = 12; x < 112; x += 6) d += '<path d="M' + x + ' 146 L' + x + ' 156" stroke="#000" stroke-width="1.6" opacity=".22"/>'; d += '<path d="M6 146 L114 146" stroke="#000" stroke-width="1.5" opacity=".22"/>'; break;
      case 8: d = '<path d="M46 119 L60 142 L74 119 Q60 122 46 119 Z" fill="' + col + '"/><path d="M46 119 L60 142 L74 119" fill="none" stroke="' + INK + '" stroke-width="1.8" opacity=".55" stroke-linejoin="round"/>' +
        '<rect x="74" y="135" width="14" height="10" rx="1.5" fill="none" stroke="' + INK + '" stroke-width="1.5" opacity=".5"/><path d="M78 131 L78 138" stroke="#2E6BD9" stroke-width="2.4" stroke-linecap="round"/>'; break;
      case 9: d = collar(44, 76, '#FFD23F', 3.5) + '<rect x="57" y="121" width="6" height="24" fill="#fff" opacity=".28"/>' + [127, 133.5, 140].map(function (y) { return '<circle cx="60" cy="' + y + '" r="1.7" fill="#FFD23F"/>'; }).join('') +
        '<path d="M6 149 L114 149" stroke="#FFD23F" stroke-width="2" stroke-dasharray="2 4" stroke-linecap="round"/>'; break;
      case 10: d = '<path d="M45 118.6 L60 143 L75 118.6 Q60 122 45 118.6 Z" fill="#fff"/><path d="M45 118.6 L60 143 L75 118.6" fill="none" stroke="' + INK + '" stroke-width="2" opacity=".6" stroke-linejoin="round"/>' +
        '<path d="M57 123 L63 123 L62 127 L64.5 139 L60 143 L55.5 139 L58 127 Z" fill="#D7263D"' + ink(1.4) + '/>'; break;
      case 11: d = '<path d="M30 113 L68 152" stroke="#fff" stroke-width="5" opacity=".9"/><path d="M90 113 L58 142" stroke="#fff" stroke-width="5" opacity=".9"/><rect x="6" y="143" width="108" height="6"' + dark(.3) + '/>'; break;
      case 12: d = '<path d="M6 124 l9 -7 l9 7 l9 -7 l9 7 l9 -7 l9 7 l9 -7 l9 7 l9 -7 l9 7 l9 -7 l9 7" fill="none" stroke="#FFD23F" stroke-width="3" stroke-linejoin="round"/><path d="M6 134 l9 -7 l9 7 l9 -7 l9 7 l9 -7 l9 7 l9 -7 l9 7 l9 -7 l9 7 l9 -7 l9 7" fill="none" stroke="#fff" stroke-width="3" opacity=".85" stroke-linejoin="round"/>' +
        '<path d="M6 143 l9 -7 l9 7 l9 -7 l9 7 l9 -7 l9 7 l9 -7 l9 7 l9 -7 l9 7 l9 -7 l9 7" fill="none" stroke="#FFD23F" stroke-width="3" stroke-linejoin="round"/>'; break;
      case 13: d = '<rect x="6" y="143" width="108" height="5.5" fill="#FFD23F"/><rect x="55" y="141.5" width="10" height="8.5" rx="1.5" fill="#FFF3A0"' + ink(1.3) + '/>' +
        '<circle cx="60" cy="133" r="6.5" fill="#fff"' + ink(1.5) + '/><text x="60" y="136.6" font-size="10" fill="#FFB020" text-anchor="middle">★</text>'; break;
      case 14: d = collar(8, 112, '#9AA4B2', 4.5) + '<rect x="47" y="131" width="26" height="13" rx="3" fill="' + col + '"' + ink(1.8) + '/><circle cx="53" cy="137.5" r="1.9" fill="#FF5B5B"/><circle cx="60" cy="137.5" r="1.9" fill="#FFE14D"/><circle cx="67" cy="137.5" r="1.9" fill="#4FD97A"/>'; break;
      case 15: d = '<path d="M6 116 Q60 150 114 116" fill="none" stroke="#5E6878" stroke-width="2" opacity=".6"/><path d="M6 132 Q60 148 114 132" fill="none" stroke="#fff" stroke-width="2.5" opacity=".7"/><path d="M6 142 Q60 158 114 142" fill="none" stroke="#5E6878" stroke-width="2" opacity=".7"/>' +
        '<path d="M53 128 L67 128 L67 136 Q67 142 60 146 Q53 142 53 136 Z" fill="' + col + '"' + ink(1.8) + '/><circle cx="22" cy="128" r="1.6" fill="#5E6878"/><circle cx="98" cy="128" r="1.6" fill="#5E6878"/>'; break;
      case 16: d = '<path d="' + edge(6, 114, 2) + '" fill="none" stroke="#000" stroke-width="5" opacity=".22"/><path d="M60 122 L60 156" stroke="#000" stroke-width="1.6" opacity=".3"/>' +
        '<circle cx="64" cy="133" r="2.3" fill="#fff"' + ink(1.2) + '/><circle cx="64" cy="143" r="2.3" fill="#fff"' + ink(1.2) + '/>'; break;
      case 17: d = collar(40, 80, '#fff', 4, .9) + '<path d="M60 122 L60 156" stroke="#fff" stroke-width="1.6" opacity=".6"/>' + num('S', 38, 137, 14) + '<path d="M6 147 L114 147 M6 151 L114 151" stroke="#fff" stroke-width="2" opacity=".85"/>'; break;
      case 18: d = '<rect x="30" y="98" width="9" height="60" fill="#fff" opacity=".7"/><rect x="81" y="98" width="9" height="60" fill="#fff" opacity=".7"/><path d="M50 121 L60 130 L70 121" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>' +
        '<circle cx="60" cy="142" r="6.5" fill="#FFD23F"' + ink(1.5) + '/><text x="60" y="145.6" font-size="10" font-weight="900" font-family="Arial,sans-serif" fill="' + INK + '" text-anchor="middle">C</text>'; break;
      case 19: d = hood + '<circle class="avlz" cx="60" cy="143" r="9" fill="#fff" opacity=".3"/><path d="M54.5 143 a5.5 5.5 0 1 1 2.2 4.4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M53.2 146 L57.2 148 L57 143.6 Z" fill="#fff"/>'; break;
      case 20: d = '<path d="M38 117 L57 156 M82 117 L63 156" stroke="#FFD23F" stroke-width="4.5"/><path d="M6 149 L114 149" stroke="#FFD23F" stroke-width="3"/><text x="86" y="140" font-size="9" fill="#FFD23F" text-anchor="middle">✦</text><text x="30" y="142" font-size="7" fill="#FFD23F" text-anchor="middle">✦</text>'; break;
      default: if (v >= BASE.o && MORE.draw.o) { var mo = MORE.draw.o(v, col, pat, id) || {}; d = mo.d || ''; un = mo.un || ''; }
    }
    return '<g clip-path="url(#' + id + 'o)"><rect x="6" y="96" width="108" height="64" fill="' + base + '"/>' + pattern(pat) + d + '</g>' +
      '<path d="M6 102 Q60 138 114 102" fill="none" stroke="' + INK + '" stroke-width="3"/>' + un;
  }

  /* ---------- little face details (fill: the body colour) ---------- */
  function face(v, fill) {
    if (v >= BASE.f) return MORE.draw.f ? MORE.draw.f(v, fill) : '';
    var s = ' stroke="' + INK + '" stroke-linecap="round"';
    switch (v) {
      case 1: return '<g fill="#8A4B24" opacity=".6">' + [[29, 94], [34, 91], [39, 95], [32, 99], [81, 95], [86, 91], [91, 94], [88, 99]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.5"/>'; }).join('') + '</g>';
      case 2: return '<ellipse cx="33" cy="98" rx="9" ry="6" fill="#FF5B8A" opacity=".5"/><ellipse cx="87" cy="98" rx="9" ry="6" fill="#FF5B8A" opacity=".5"/>';
      case 3: return '<circle cx="80" cy="109" r="2.2" fill="' + INK + '"/>';
      case 4: return '<g transform="rotate(-22 36 60)"><rect x="26" y="56" width="20" height="8" rx="4" fill="#F2C9A0"' + ink(1.6) + '/><rect x="32.5" y="57.5" width="7" height="5" rx="1" fill="#E0A872"/></g>';
      case 5: return '<path d="M35 63 Q45 57 55 62" fill="none"' + s + ' stroke-width="4.5"/><path d="M65 62 Q75 57 85 63" fill="none"' + s + ' stroke-width="4.5"/>';
      case 6: return '<path d="M41 103 Q39 107 42 110" fill="none"' + s + ' stroke-width="2.4"/><path d="M79 103 Q81 107 78 110" fill="none"' + s + ' stroke-width="2.4"/>';
      case 7: return both(function (X) { return '<path d="M' + X(20) + ' 74 Q' + X(11) + ' 76 ' + X(13) + ' 88 Q' + X(15) + ' 94 ' + X(20) + ' 92" fill="none" stroke="' + INK + '" stroke-width="6.5" stroke-linecap="round"/>' +
        '<path d="M' + X(20) + ' 74 Q' + X(11) + ' 76 ' + X(13) + ' 88 Q' + X(15) + ' 94 ' + X(20) + ' 92" fill="none" stroke="#53B7FF" stroke-width="3.6" stroke-linecap="round"/>'; });
      case 8: return '<circle cx="60" cy="61" r="3" fill="#D7263D"' + ink(1) + '/>';
      case 9: return '<path d="M86 89 l2.2 4.6 5 .7 -3.6 3.5 .9 5 -4.5 -2.4 -4.5 2.4 .9 -5 -3.6 -3.5 5 -.7 Z" fill="#FFE14D"' + ink(1.4) + '/>';
      case 10: return '<path d="M34 102 C28 96 24 92 28 89 C31 87 34 90 34 92 C34 90 37 87 40 89 C44 92 40 96 34 102 Z" fill="#FF4D7A"' + ink(1.4) + '/>';
      case 11: return '<path d="M88 52 L80 66 L86 66 L82 78 L94 62 L88 62 L92 52 Z" fill="#FFE14D"' + ink(1.5) + '/>';
      case 12: return '<g fill="#fff" text-anchor="middle"><text x="30" y="97" font-size="8">✦</text><text x="37" y="103" font-size="6">✦</text><text x="89" y="97" font-size="8">✦</text><text x="83" y="103" font-size="6">✦</text></g>' +
        '<g fill="#FFE14D"><circle cx="34" cy="92" r="1.2"/><circle cx="86" cy="104" r="1.2"/><circle cx="92" cy="101" r="1"/></g>';
      case 13: return both(function (X) { return '<path d="M' + X(38) + ' 96 L' + X(22) + ' 92 M' + X(38) + ' 100 L' + X(21) + ' 100 M' + X(38) + ' 104 L' + X(22) + ' 108" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round"/>'; }) +
        '<ellipse cx="60" cy="96" rx="4" ry="3" fill="' + INK + '"/>';
      case 14: return '<rect x="34" y="92" width="20" height="5" rx="2" fill="' + INK + '" opacity=".85"/><rect x="66" y="92" width="20" height="5" rx="2" fill="' + INK + '" opacity=".85"/>';
      case 15: return '<g fill="#fff" opacity=".42"><ellipse cx="80" cy="66" rx="13" ry="9" transform="rotate(20 80 66)"/><ellipse cx="42" cy="112" rx="10" ry="6" transform="rotate(-15 42 112)"/><ellipse cx="26" cy="84" rx="6" ry="9"/><ellipse cx="92" cy="104" rx="5" ry="7"/></g>';
      case 16: return both(function (X) { return '<path d="M' + X(18) + ' 86 L' + X(32) + ' 92 L' + X(19) + ' 95 Z M' + X(17) + ' 100 L' + X(30) + ' 104 L' + X(19) + ' 109 Z M' + X(44) + ' 44 L' + X(50) + ' 58 L' + X(54) + ' 42 Z" fill="' + INK + '" opacity=".8"/>'; });
      case 17: return '<g fill="#FFD23F" stroke="' + INK + '" stroke-width=".6" text-anchor="middle" font-size="7"><text x="29" y="97">★</text><text x="36" y="93">★</text><text x="37" y="102">★</text><text x="84" y="93">★</text><text x="91" y="97">★</text><text x="83" y="102">★</text></g>';
    }
    return '';
  }

  /* ---------- backdrops: a round scene behind the avatar (only where a page asks: svg(look, {bg: true})) ---------- */
  function backdrop(v, id) {
    if (v >= BASE.g) return MORE.draw.g ? MORE.draw.g(v, id) : ['', ''];
    var g = '', d = '', i;
    function grad(stops, r) { d += (r ? '<radialGradient id="' + id + 'b" cx=".5" cy=".5" r=".6">' : '<linearGradient id="' + id + 'b" x1="0" y1="0" x2="0" y2="1">') + stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>'; }).join('') + (r ? '</radialGradient>' : '</linearGradient>'); return '<rect x="-14" y="0" width="148" height="150" fill="url(#' + id + 'b)"/>'; }
    function stars(n, col) { var o = '<g fill="' + (col || '#fff') + '">'; for (var k = 0; k < n; k++) { var h = hash('st' + v + k); o += '<circle cx="' + (-8 + h % 136) + '" cy="' + (6 + (h >>> 8) % 100) + '" r="' + (0.8 + (h >>> 16) % 3 * 0.5) + '"/>'; } return o + '</g>'; }
    switch (v) {
      case 1: g = grad([[0, '#6EC6FF'], [1, '#D6F2FF']]) + '<circle cx="104" cy="30" r="14" fill="#FFE14D"/><g fill="#fff"><ellipse cx="14" cy="40" rx="16" ry="7"/><ellipse cx="24" cy="34" rx="10" ry="7"/><ellipse cx="96" cy="70" rx="14" ry="6"/></g><path d="M-14 128 Q60 112 134 128 L134 150 L-14 150 Z" fill="#6BCB5A"/>'; break;
      case 2: g = grad([[0, '#0E1440'], [1, '#2B2F7A']]) + stars(22) + '<circle cx="100" cy="30" r="12" fill="#FFF3B0"/><circle cx="105" cy="26" r="11" fill="#141B52"/><path d="M-14 132 Q60 118 134 132 L134 150 L-14 150 Z" fill="#141B52"/>'; break;
      case 3: g = '<rect x="-14" y="0" width="148" height="150" fill="#F7F3E3"/>'; for (i = -8; i < 136; i += 12) g += '<path d="M' + i + ' 0 L' + i + ' 150 M-14 ' + (i + 10) + ' L134 ' + (i + 10) + '" stroke="#9BC7E8" stroke-width="1"/>';
        g += '<path d="M-10 134 L130 22" stroke="#E8452C" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="113" r="3.5" fill="#E8452C"/><circle cx="106" cy="41" r="3.5" fill="#E8452C"/>'; break;
      case 4: g = grad([[0, '#5B2A86'], [.45, '#E8457C'], [.75, '#FF8A5B'], [1, '#FFD23F']]) + '<circle cx="60" cy="96" r="34" fill="#FFE9A0" opacity=".85"/><path d="M-14 120 L134 120 M-14 130 L134 130 M-14 140 L134 140" stroke="#5B2A86" stroke-width="3" opacity=".35"/>'; break;
      case 5: g = grad([[0, '#8FE3FF'], [.5, '#2E9BD9'], [1, '#0E3F8A']]); for (i = 0; i < 4; i++) g += '<path d="M-14 ' + (78 + i * 18) + ' q9 -8 18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0" fill="none" stroke="#fff" stroke-width="2.5" opacity="' + (.6 - i * .1) + '"/>';
        g += '<circle cx="24" cy="30" r="9" fill="#FFF3B0" opacity=".9"/>'; break;
      case 6: g = grad([[0, '#BFEFD0'], [1, '#3F9E62']]); [[-2, 122, 26], [26, 128, 20], [100, 124, 24], [126, 130, 18], [84, 132, 14]].forEach(function (t) { g += '<path d="M' + (t[0] - t[2] / 2) + ' ' + t[1] + ' L' + t[0] + ' ' + (t[1] - t[2] * 2.2) + ' L' + (t[0] + t[2] / 2) + ' ' + t[1] + ' Z" fill="#1F6B3F"/>'; });
        g += '<rect x="-14" y="124" width="148" height="30" fill="#2A7D4A"/>'; break;
      case 7: g = grad([[0, '#FFD98A'], [1, '#FFB45C']]) + '<circle cx="98" cy="34" r="16" fill="#FFF3B0"/><path d="M-14 112 Q30 84 70 108 Q100 124 134 96 L134 150 L-14 150 Z" fill="#E8A04A"/><path d="M-14 130 Q40 104 90 128 Q112 138 134 124 L134 150 L-14 150 Z" fill="#C9792E"/>' +
        '<path d="M14 108 L14 92 M14 98 Q8 96 8 90 M14 102 Q20 100 20 93" fill="none" stroke="#2F8F4E" stroke-width="3.5" stroke-linecap="round"/>'; break;
      case 8: g = grad([[0, '#1B1444'], [1, '#4A2A7A']]) + stars(10); [[-12, 60, 18], [8, 84, 16], [26, 46, 20], [48, 96, 14], [78, 70, 18], [98, 40, 20], [120, 88, 16]].forEach(function (b, k) {
        g += '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + (150 - b[1]) + '" fill="#120C2E"/>'; for (var y = b[1] + 6; y < 140; y += 10) for (var x = b[0] + 3; x < b[0] + b[2] - 3; x += 6) if (hash('w' + k + x + y) % 3) g += '<rect x="' + x + '" y="' + y + '" width="3" height="4" fill="#FFE14D" opacity=".85"/>'; }); break;
      case 9: g = grad([[0, '#7B3FE4'], [.6, '#2B1A6B'], [1, '#0B0824']], 1) + stars(26) + '<ellipse cx="60" cy="74" rx="64" ry="20" fill="none" stroke="#FF9BE1" stroke-width="3" opacity=".5" transform="rotate(-18 60 74)"/><circle cx="18" cy="32" r="7" fill="#FFB020"/><circle cx="108" cy="112" r="5" fill="#3BFFE1"/>'; break;
      case 10: g = '<rect x="-14" y="0" width="148" height="150" fill="#15121F"/><path d="M34 0 L-14 150 L60 150 Z" fill="#FFF3B0" opacity=".22"/><path d="M86 0 L60 150 L134 150 Z" fill="#FFF3B0" opacity=".22"/><ellipse cx="60" cy="140" rx="60" ry="12" fill="#FFF3B0" opacity=".35"/>'; break;
      case 11: g = grad([[0, '#1A0B3B'], [.6, '#5B1E8A'], [1, '#FF4DA6']]) + '<circle cx="60" cy="66" r="30" fill="#FFD23F"/><path d="M28 62 L92 62 M30 72 L90 72 M34 82 L86 82" stroke="#5B1E8A" stroke-width="3"/><rect x="-14" y="98" width="148" height="56" fill="#150A30"/>';
        for (i = 0; i < 5; i++) g += '<path d="M-14 ' + (102 + i * i * 3) + ' L134 ' + (102 + i * i * 3) + '" stroke="#3BFFE1" stroke-width="1.5" opacity=".8"/>'; for (i = -6; i <= 6; i++) g += '<path d="M' + (60 + i * 6) + ' 98 L' + (60 + i * 30) + ' 150" stroke="#3BFFE1" stroke-width="1.5" opacity=".8"/>'; break;
      case 12: g = grad([[0, '#071A2E'], [1, '#12355A']]) + stars(14) + '<path d="M-14 50 Q20 10 50 44 T110 34 T134 50 L134 76 Q100 50 70 74 T-14 80 Z" fill="#3BFFA8" opacity=".5"/><path d="M-14 70 Q30 40 60 66 T134 60 L134 84 Q90 70 60 88 T-14 96 Z" fill="#9B6BFF" opacity=".45"/>' +
        '<path d="M-14 132 L20 108 L44 126 L72 100 L104 128 L134 110 L134 150 L-14 150 Z" fill="#0B2038"/>'; break;
      case 13: g = grad([[0, '#FFF3A0'], [.5, '#FFC94A'], [1, '#E8851F']], 1); for (i = 0; i < 12; i++) g += '<path d="M60 74 L' + (60 + 110 * Math.cos(i * Math.PI / 6 - .12)).toFixed(1) + ' ' + (74 + 110 * Math.sin(i * Math.PI / 6 - .12)).toFixed(1) + ' L' + (60 + 110 * Math.cos(i * Math.PI / 6 + .12)).toFixed(1) + ' ' + (74 + 110 * Math.sin(i * Math.PI / 6 + .12)).toFixed(1) + ' Z" fill="#fff" opacity=".35"/>'; break;
      case 14: g = '<rect x="-14" y="0" width="148" height="150" fill="#1B1824"/>'; ['#FF5B5B', '#FFB020', '#FFE14D', '#4FD97A', '#53B7FF', '#9B6BFF'].forEach(function (c, k) { for (var j = 0; j < 2; j++) { var a = (k + j * 6) * Math.PI / 6;
        g += '<path d="M60 74 L' + (60 + 110 * Math.cos(a)).toFixed(1) + ' ' + (74 + 110 * Math.sin(a)).toFixed(1) + ' L' + (60 + 110 * Math.cos(a + Math.PI / 6)).toFixed(1) + ' ' + (74 + 110 * Math.sin(a + Math.PI / 6)).toFixed(1) + ' Z" fill="' + c + '" opacity=".85"/>'; } }); break;
      case 15: g = grad([[0, '#9BDCFF'], [1, '#E9F7FF']]) + '<path d="M-14 150 L24 70 L44 100 L74 40 L104 96 L118 80 L134 110 L134 150 Z" fill="#6E7FA8"/><path d="M74 40 L62 64 L70 60 L76 68 L82 58 L88 66 Z" fill="#fff"/>' +
        '<path d="M74 40 L74 22" stroke="' + INK + '" stroke-width="2.5"/><path d="M74 22 L90 27 L74 32 Z" fill="#E8452C"' + ink(1.5) + '/>'; break;
      default: return ['', ''];
    }
    return [d + '<clipPath id="' + id + 'd"><circle cx="60" cy="74" r="72"/></clipPath>', '<g clip-path="url(#' + id + 'd)">' + g + '</g><circle cx="60" cy="74" r="72" fill="none" stroke="' + INK + '" stroke-width="3" opacity=".55"/>'];
  }

  // the whole character, as an SVG string. o.walk: feet and bob animate. o.size: width in px (height follows).
  // o.bg: draw the look's backdrop too (off by default, so the games' sprites stay clean). o.still: no move animation
  var ARMS = { 2: 'wave', 5: 'up', 9: 'up', 10: 'up', 12: 'up' };
  /* The vinyl-toy look (2026-12): the same flat parts, lit as rounded objects. The light comes from up and to the left.
     Light detail (the default: lists, live games) shades with gradients only. Full detail, svg(look, {full: true}), also
     rounds the hats, hair and extras with a lighting filter: only for one large avatar at a time, it is slower. */
  function rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); var n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function blend(h, to, k) { var a = rgb(h), b = rgb(to); return '#' + a.map(function (v, i) { return ('0' + Math.round(v + (b[i] - v) * k).toString(16)).slice(-2); }).join(''); }
  var DEEP = '#12081f';
  function outlineOf(c) { return blend(c, DEEP, .82); }
  // an ink outline becomes a bold line in a deep shade of the part it goes round; ink lines with no fill (a smile, whiskers) stay
  function tint(s, base) {
    return s.replace(/<[a-z]+ [^>]*>/g, function (t) {
      var f = / fill="([^"]+)"/.exec(t); if (!f || f[1] === 'none' || t.indexOf('stroke="' + INK + '"') < 0) return t;
      var c = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(f[1]) ? f[1] : base; if (lumOf(c) < .02) c = '#3a3a55';
      return t.replace('stroke="' + INK + '"', 'stroke="' + outlineOf(c) + '"').replace(/stroke-width="([\d.]+)"/, function (m, w) { return 'stroke-width="' + (w * .85).toFixed(1) + '"'; });
    });
  }
  // a part on its own depth z: + in front of the middle, - behind it. pose() slides it when the avatar is turned
  function layer(z, s, f) { return s ? '<g data-z="' + z + '">' + (f ? '<g filter="url(#' + f + ')">' + s + '</g>' : s) + '</g>' : ''; }
  // turn a drawn avatar (its svg element): yaw and pitch from -1 to 1
  function pose(el, yaw, pitch) {
    [].forEach.call(el.querySelectorAll('[data-z]'), function (g) {
      var z = +g.getAttribute('data-z'), k = 1 - (z > 0 ? Math.abs(yaw) * .1 : 0);
      g.setAttribute('transform', 'translate(' + (yaw * z * 1.25 + 60 * (1 - k)).toFixed(2) + ' ' + (pitch * z * .6).toFixed(2) + ') scale(' + k.toFixed(3) + ' 1)');
    });
  }
  /* ---------- moods ----------
     Fierce (1): broad shoulders and a narrow waist, claws, back spikes, glowing eyes and teeth. Cute (2): a low, wide dumpling
     with big shiny eyes. The top of the head never moves, so every hat, hair style and pair of glasses still fits.
     The everyday eyes and mouths have a version for each mood that keeps what makes them themselves (a fierce wink is still
     a wink); every other one is drawn as chosen. The Blob is the human-looking one: no claws, spikes, fangs or glow. */
  var FBODY = 'M60 28 C96 28 107 54 110 84 C111 108 99 124 87 141 Q60 149 33 141 C21 124 9 108 10 84 C13 54 24 28 60 28 Z';
  var CBODY = 'M60 31 C92 31 104 58 111 92 C117 127 96 144 60 144 C24 144 3 127 9 92 C16 58 28 31 60 31 Z';
  var EVERY = { e: { 0: 1, 1: 1, 2: 1, 3: 1, 6: 1, 7: 1, 8: 1, 9: 1, 13: 1, 14: 1, 18: 1 }, m: { 0: 1, 1: 1, 2: 1, 4: 1, 7: 1, 10: 1, 11: 1, 12: 1, 13: 1 } };
  // the glow of fierce eyes and edges: picked to clash with the body
  function glowOf(hex) { var c = rgb(hex); return c[1] > c[0] && c[1] > c[2] ? '#FF4326' : c[2] > c[0] || c[2] > c[1] ? '#3BFFE1' : c[1] > 175 ? '#FF3B2E' : '#FFE93B'; }
  function spark(x, y, r, c) { return '<path d="M' + x + ' ' + (y - r) + ' L' + (x + r * .3) + ' ' + (y - r * .3) + ' L' + (x + r) + ' ' + y + ' L' + (x + r * .3) + ' ' + (y + r * .3) + ' L' + x + ' ' + (y + r) + ' L' + (x - r * .3) + ' ' + (y + r * .3) + ' L' + (x - r) + ' ' + y + ' L' + (x - r * .3) + ' ' + (y - r * .3) + ' Z" fill="' + c + '"/>'; }
  function ln(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function fierceEyes(v, hot, brow, fill, human) {
    var st = ink(3.4), glow = human ? '#ffffff' : hot;
    return both(function (X, d) {
      function P(s) { return s.replace(/(-?[\d.]+),(-?[\d.]+)/g, function (m, x, y) { return X(+x) + ' ' + y; }); }
      function pupil(x, y, k) { k = k || 1; return human ? '<circle cx="' + x + '" cy="' + y + '" r="' + 5.4 * k + '" fill="' + DEEP + '"/><circle cx="' + (x + 1.8) + '" cy="' + (y - 2) + '" r="1.7" fill="#fff"/>'
        : '<ellipse cx="' + x + '" cy="' + y + '" rx="' + 2.4 * k + '" ry="' + 6.6 * k + '" transform="rotate(' + -14 * d + ' ' + x + ' ' + y + ')" fill="' + DEEP + '"/><circle cx="' + (x + 1.8) + '" cy="' + (y - 3) + '" r="1.7" fill="#fff"/>'; }
      var shape = '<path d="' + P('M27,66 L56,80 Q54,92 43,91 Q30,88 27,66 Z') + '" fill="' + glow + '"' + st + '/>', B = '<path d="' + P('M23,57 L58,75 L57,82 L25,67 Z') + '" fill="' + brow + '"/>';
      var x = X(45), right = d < 0;
      switch (v) {
        case 1: return '<path d="' + P('M26,84 Q40,63 57,85 Q42,76 26,84 Z') + '" fill="' + glow + '"' + st + '/><path d="' + P('M23,60 L56,72 L55,78 L24,69 Z') + '" fill="' + brow + '"/>';
        case 2: return shape + pupil(x, 86, .8) + '<path d="' + P('M27,65 L57,79 L56,86 L30,80 Z') + '" fill="' + fill + '"' + st + '/>' + '<path d="' + P('M24,59 L57,73 L56,78 L25,66 Z') + '" fill="' + brow + '"/>';
        case 3: return '<g transform="translate(' + X(43) + ' 80) scale(1.22) translate(' + -X(43) + ' -80)">' + shape + pupil(x, 82.5, .8) + B + '</g>';
        case 6: return right ? ln(P('M28,72 L56,86'), DEEP, 5.5) + ln(P('M30,85 L42,80'), DEEP, 4) + B : shape + pupil(x, 82.5) + B;
        case 7: return shape + pupil(x + (right ? 6 : 4), right ? 82 : 84) + B;
        case 8: return '<path d="' + P('M27,75 L57,78 Q55,91 43,91 Q30,89 27,75 Z') + '" fill="' + glow + '"' + st + '/>' + pupil(x, 81, .8) + '<path d="' + P('M23,68 L59,73 L58,80 L24,77 Z') + '" fill="' + brow + '"/>';
        case 9: return shape + '<circle cx="' + x + '" cy="82.5" r="6.4" fill="#5B3FC4"/>' + spark(x, 82.5, 5.4, '#fff') + B;
        case 13: return shape + pupil(x, 82.5) + '<path d="' + P('M20,51 L59,71 L58,83 L23,66 Z') + '" fill="' + brow + '"/>' + ln(P('M56,60 L58,68'), DEEP, 2.6);
        case 14: return '<path d="' + P('M26,77 L57,81 Q42,91 26,77 Z') + '" fill="' + glow + '"' + st + '/><circle cx="' + (x + 2) + '" cy="82" r="2.6" fill="' + DEEP + '"/><path d="' + P(right ? 'M23,58 L57,70 L56,76 L24,66 Z' : 'M23,66 L58,74 L57,80 L24,74 Z') + '" fill="' + brow + '"/>';
        case 18: return ln(P('M29,74 L16,66 M30,80 L17,77 M34,86 L23,88'), DEEP, 3.2) + shape + pupil(x, 82.5) + B;
      }
      return shape + pupil(x, 82.5) + B;
    });
  }
  function fierceVisor() { return '<path d="M22 62 L60 76 L98 62 L93 87 L60 94 L27 87 Z" fill="' + DEEP + '"/><path d="M30 71 L57 81 L57 87 L33 82 Z M90 71 L63 81 L63 87 L87 82 Z" fill="#FF2E2E"/><path d="M34 76 L55 84 M86 76 L65 84" stroke="#FFD0C0" stroke-width="2"/>'; }
  function cuteEyes(v, fill, dark) {
    var D = '#1b0f2e', L = dark ? MLIGHT : D, rim = dark ? ' stroke="' + MLIGHT + '" stroke-width="1.8"' : '';
    return both(function (X, d) {
      var x = X(43), right = d < 0;
      function P(s) { return s.replace(/(-?[\d.]+),(-?[\d.]+)/g, function (m, a, y) { return X(+a) + ' ' + y; }); }
      var ball = '<ellipse cx="' + x + '" cy="83" rx="11" ry="13" fill="' + D + '"' + rim + '/><path d="M' + (x - 8.5) + ' 87 Q' + x + ' 99 ' + (x + 8.5) + ' 87 Q' + x + ' 91 ' + (x - 8.5) + ' 87 Z" fill="#9B7BFF" opacity=".85"/>';
      var shine = '<circle cx="' + (x - 3) + '" cy="77.5" r="4.6" fill="#fff"/><circle cx="' + (x + 4.4) + '" cy="86" r="2.3" fill="#fff"/>';
      function lid(y) { return '<path d="M' + (x - 12.4) + ' ' + y + ' A12.4 ' + (y - 67.5) + ' 0 0 1 ' + (x + 12.4) + ' ' + y + ' Q' + x + ' ' + (y + 3) + ' ' + (x - 12.4) + ' ' + y + ' Z" fill="' + fill + '"/>' + ln('M' + (x - 12) + ' ' + y + ' Q' + x + ' ' + (y + 3) + ' ' + (x + 12) + ' ' + y, L, 3.4); }
      switch (v) {
        case 1: return ln(P('M31,87 Q43,69 55,87'), L, 5) + ln(P('M33,80 L27,76'), L, 3);
        case 2: return ball + '<circle cx="' + (x + 4) + '" cy="89" r="2.6" fill="#fff"/>' + lid(84);
        case 3: return '<g transform="translate(' + x + ' 83) scale(1.2) translate(' + -x + ' -83)">' + ball + shine + '<circle cx="' + (x - 4.5) + '" cy="87" r="1.6" fill="#fff"/></g>';
        case 6: return right ? ln(P('M32,86 Q43,72 54,86'), L, 5) : ball + shine;
        case 7: return '<ellipse cx="' + x + '" cy="83" rx="11" ry="13" fill="#fff" stroke="' + D + '" stroke-width="2.6"/><ellipse cx="' + (x + 3.6) + '" cy="84" rx="7.4" ry="10" fill="' + D + '"/><circle cx="' + (x + 1.6) + '" cy="79.5" r="3.4" fill="#fff"/><circle cx="' + (x + 6) + '" cy="87" r="1.7" fill="#fff"/>';
        case 8: return ball + '<circle cx="' + (x - 3) + '" cy="82" r="3.6" fill="#fff"/>' + lid(77) + ln(P('M35,100 Q43,103 51,100'), L, 2);
        case 9: return ball + spark(x - 2.5, 78, 6.4, '#fff') + spark(x + 4.6, 88, 3.4, '#FFE9A0');
        case 13: return ball + shine + ln(P('M33,62 L50,68'), L, 4);
        case 14: return '<ellipse cx="' + x + '" cy="85" rx="11" ry="6.4" fill="' + D + '"' + rim + '/><circle cx="' + (x - 3) + '" cy="83" r="2.6" fill="#fff"/>' + ln(P(right ? 'M34,66 Q43,58 52,64' : 'M34,74 L52,74'), L, 3.4);
        case 18: return ln(P('M33,77 Q27,74 26,68 M37,72 Q33,67 33,61 M44,70 Q43,64 45,59'), L, 2.8) + ball + shine;
      }
      return ball + shine;
    });
  }
  function fangs(d, c) { return '<path class="avfang" d="' + d + '" fill="#FFF8E6"' + (c ? ' stroke="' + c + '" stroke-width="1.8" stroke-linejoin="round"' : '') + '/>'; }
  // human: the same mouths with flat, gritted teeth
  function fierceMouth(v, human, dk) {
    var M = dk ? MLIGHT : DEEP, st = ' stroke="' + M + '" stroke-width="3.6" stroke-linejoin="round"', dark = '" fill="#3d0618"' + st + '/>', tg = '<path d="M50 119 Q60 109 70 119 Q60 122 50 119 Z" fill="#FF4B6E"/>', T = '#FFF8E6';
    function flat(d, cuts) { return '<path d="' + d + '" fill="' + T + '"' + st + '/>' + ln(cuts, DEEP, 1.6); }
    if (human) switch (v) {
      case 0: return ln('M43 104 Q62 114 79 99', M, 5) + ln('M77 95 Q82 98 81 103', M, 3);
      case 2: return '<path d="M48 101 Q60 95 72 101 Q76 120 60 122 Q44 120 48 101 Z' + dark + '<path d="M50.5 101.6 Q60 97 69.5 101.6 L69 106 L51 106 Z M53 117 Q60 121 67 117 L66 114 L54 114 Z" fill="' + T + '"/>';
      case 4: return flat('M56 107 Q70 106 79 96 Q80 108 66 112 Z', 'M62 107 L64 112 M69 104 L71 110 M75 100 L77 105') + ln('M44 107 L57 107', M, 4.5);
      case 7: return ln('M42 101 Q51 114 60 104 Q69 114 78 101', M, 5) + ln('M52 113 Q60 118 68 113', M, 3);
      case 10: return '<path d="M35 98 Q60 104 85 98 Q82 124 60 125 Q38 124 35 98 Z' + dark + tg.replace(/119/g, '122').replace('109', '112').replace('122 50', '125 50') + '<path d="M38 100 Q60 105 82 100 L80 108 Q60 111 40 108 Z" fill="' + T + '"/>' + ln('M49 103 L49.5 109 M60 103.5 L60 110 M71 103 L70.5 109', DEEP, 1.4);
      case 11: return flat('M42 101 L78 101 L77 114 L43 114 Z', 'M43 107.5 L77 107.5 M51 101 L51 114 M60 101 L60 114 M69 101 L69 114');
      case 12: return ln('M42 102 Q60 114 78 102', M, 5) + flat('M52.5 107 L67.5 107 L66.5 118 L53.5 118 Z', 'M60 107 L60 118');
      case 13: return flat('M42 114 Q60 96 78 114 Q60 110 42 114 Z', 'M52 107 L53 111 M60 105 L60 110 M68 107 L67 111');
      default: return flat('M43 103 Q62 106 78 98 Q77 114 60 115 Q46 114 43 103 Z', 'M45 109 Q62 111 76 105 M53 105 L54 114 M62 105 L62 115 M70 102 L70 113');
    }
    switch (v) {
      case 0: return fangs('M47 105 L51 117 L55 107.5 Z M65 107.5 L69 117 L73 105 Z', M) + ln('M41 101 Q60 115 79 101', M, 5);
      case 2: return '<path d="M46 108 Q46 97 60 97 Q74 97 74 108 Q74 122 60 122 Q46 122 46 108 Z' + dark + fangs('M50 101 L53 109 L57 99 L60 107 L63 99 L67 109 L70 101 Q60 95 50 101 Z M52 118 L56 112 L60 120.5 L64 112 L68 118 Q60 124 52 118 Z');
      case 4: return fangs('M66 106 L71 117 L75 101 Z', M) + ln('M44 108 Q64 112 80 96', M, 5);
      case 7: return fangs('M48 107 L51 117 L55 108 Z M65 108 L69 117 L72 107 Z', M) + ln('M42 101 Q51 114 60 104 Q69 114 78 101', M, 5);
      case 10: return '<path d="M30 97 Q60 104 90 97 Q87 126 60 127 Q33 126 30 97 Z' + dark + '<path d="M46 123 Q60 111 74 123 Q60 127 46 123 Z" fill="#FF4B6E"/>' + fangs('M33 99 L38 112 L44 101 L49 109 L54.5 102 L60 110 L65.5 102 L71 109 L76 101 L82 112 L87 99 Q60 105 33 99 Z M39 119 L44 112 L48 123 Z M81 119 L76 112 L72 123 Z');
      case 11: return '<path d="M39 101 Q60 97 81 101 L79 115 Q60 119 41 115 Z" fill="' + T + '"' + st + '/><path class="avfang" d="M41 108 L46 104 L51 112 L56 104 L60 112 L64 104 L69 112 L74 104 L79 108" fill="none" stroke="' + DEEP + '" stroke-width="2.4" stroke-linejoin="round"/>';
      case 12: return fangs('M52 106 L56 121 L60 107 L64 121 L68 106 Z', M) + ln('M42 101 Q60 114 78 101', M, 5);
      case 13: return '<path d="M39 115 Q60 91 81 115 Q60 107 39 115 Z' + dark + fangs('M46 108.5 L50 113 L53 104 Z M67 104 L70 113 L74 108.5 Z M55 103 L57.5 108.5 L60 102.5 L62.5 108.5 L65 103 Q60 101 55 103 Z');
      default: return '<path d="M35 99 Q60 105 85 99 Q82 121 60 122 Q38 121 35 99 Z' + dark + tg + fangs('M38 101 L42 112 L47 102.5 L51 109 L55 103.3 L60 109 L65 103.3 L69 109 L73 102.5 L78 112 L82 101 Q60 105.5 38 101 Z M44 118 L48 112 L52 120 Z M76 118 L72 112 L68 120 Z');
    }
  }
  function cuteMouth(v, dk) {
    var M = dk ? MLIGHT : '#1b0f2e', st = ' stroke="' + M + '" stroke-width="2.6" stroke-linejoin="round"', w = 'M50 100 Q55 105.5 60 101 Q65 105.5 70 100';
    switch (v) {
      case 1: return '<path d="M49 100 Q60 119 71 100 Z" fill="#7a1230"' + st + '/><path d="M54 108 Q60 103 66 108 Q60 113 54 108 Z" fill="#FF7A9C"/><rect x="57.5" y="101" width="5" height="4" rx="1" fill="#fff"/>';
      case 2: return '<ellipse cx="60" cy="105" rx="4" ry="4.8" fill="#7a1230"' + st + '/>';
      case 4: return ln('M53 105 Q63 108 68 99', M, 3.4) + ln('M67 97 L71 99', M, 2.6);
      case 7: return '<path d="M56.5 104 Q60 114 63.5 104 Z" fill="#FF7A9C"' + st + '/>' + ln('M46 100 Q53 109 60 102 Q67 109 74 100', M, 3.4);
      case 10: return '<path d="M45 99 Q60 128 75 99 Z" fill="#7a1230"' + st + '/><path d="M51 109 Q60 101 69 109 Q60 118 51 109 Z" fill="#FF7A9C"/>';
      case 11: return ln('M49 105 Q52 100 55 104 T61 104 T67 104 T71 102', M, 3) + '<path d="M97 78 C93 84 94 89 97.5 89 C101 89 101.5 84 97 78 Z" fill="#9BE3FF" stroke="#3B7FBF" stroke-width="1.6"/>';
      case 12: return '<rect x="55.8" y="102.5" width="4.2" height="5.6" rx="1.2" fill="#fff"' + st + '/><rect x="60" y="102.5" width="4.2" height="5.6" rx="1.2" fill="#fff"' + st + '/>' + ln('M50 99.5 Q60 107 70 99.5', M, 3.2);
      case 13: return ln('M54 107 Q60 101 66 107', M, 3.6) + ln('M45 98 Q41 104 46 109 M75 98 Q79 104 74 109', M, 2.4);
    }
    return '<path d="M55.5 102.5 Q60 113 64.5 102.5 Z" fill="#FF5C86"' + st + '/>' + ln(w, M, 3);
  }
  function svg(code, o) {
    o = o || {};
    var L = decode(code), id = 'av' + (++uid), B = CAT.b.items[L.b], base = B.c, fill = base, defs = '', F = FX[B.fx];
    var ghost = L.k === 10, fierce = L.v === 1, cute = L.v === 2, human = !L.k, wild = fierce && !human && !ghost, hot = glowOf(base), body = ghost ? GHOST : fierce ? FBODY : cute ? CBODY : BODY, line = outlineOf(base), dark = lumOf(base) < 0.16;
    // the Spin move mirrors the avatar, and a mirrored lighting filter turns black: it stays in light detail
    var full = !!o.full && !(L.j === 6 && !o.still);
    function lin(tag, g, v) { defs += '<linearGradient id="' + id + tag + '" x1="0" y1="0" x2="' + (v ? 0 : 1) + '" y2="1">' + g.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>'; }).join('') + '</linearGradient>'; return 'url(#' + id + tag + ')'; }
    function rad(tag, x, y, r, g) { defs += '<radialGradient id="' + id + tag + '" cx="' + x + '" cy="' + y + '" r="' + r + '">' + g.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '" stop-opacity="' + s[2] + '"/>'; }).join('') + '</radialGradient>'; return 'url(#' + id + tag + ')'; }
    // the lighting filter: a part's blurred outline is its height map. sd: how round, sc: how deep, sh: the shadow it drops
    function puff(tag, sd, sc, sh) {
      if (!full) return '';
      defs += '<filter id="' + id + tag + '" x="-25%" y="-25%" width="150%" height="160%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="' + sd + '" result="h"/>' +
        '<feDiffuseLighting in="h" surfaceScale="' + sc + '" diffuseConstant="1.28" lighting-color="#fff" result="d"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting>' +
        '<feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1=".82" k2=".2" result="m"/>' +
        '<feSpecularLighting in="h" surfaceScale="' + sc + '" specularConstant=".7" specularExponent="22" lighting-color="#fff" result="s"><feDistantLight azimuth="235" elevation="48"/></feSpecularLighting>' +
        '<feComposite in="m" in2="s" operator="arithmetic" k2="1" k3=".62" result="l"/><feComposite in="l" in2="SourceAlpha" operator="in" result="p"/>' +
        (sh ? '<feDropShadow in="p" dx="1.5" dy="' + sh + '" stdDeviation="' + (sh * .7).toFixed(1) + '" flood-color="#1a0f30" flood-opacity=".42"/>' : '') + '</filter>';
      return id + tag;
    }
    var PB = puff('pb', cute ? 4.2 : fierce ? 2.4 : 3.2, 5, 0), PF = puff('pf', cute ? 3.2 : fierce ? 1.9 : 2.4, 4, 3), PS = puff('ps', 1.5, 2.4, 1.2);
    if (F && F.g) fill = lin('g', F.g, F.v);
    // c: inside the body. k: the same, but open above the forehead, for horns and other parts of a character's front
    defs += '<clipPath id="' + id + 'c"><path d="' + body + '"/></clipPath>' + (!L.k ? '' : '<clipPath id="' + id + 'k"><path d="' + body + '"/><rect x="-20" y="-40" width="160" height="96"/></clipPath>');
    // hair (hidden by a hijab, turban or head wrap; tall styles tuck under a hat)
    var hb = '', hf = '', hbase = base;
    if (L.r && !HATCOVER[L.h]) {
      var HI = CAT.r.items[L.r], HC = CAT.c.items[L.c] || CAT.c.items[0], hcol = HC.c, hg = HI.g || HC.g; hbase = HC.c;
      if (hg) { hbase = hg[hg.length >> 1][1]; hcol = lin('h', hg, 1); }
      var hh = hair(L.h && !HATOPEN[L.h] && TALL[L.r] ? 1 : L.r, hcol); hb = hh[0]; hf = hh[1];
    }
    // outfit, in its colour; long sleeves colour the arms too
    var OC = (CAT.q.items[L.q] || CAT.q.items[0]).c, fit = '', arm = fill, armb = base;
    if (L.o) {
      defs += '<clipPath id="' + id + 'o"><path d="' + OTOP + '"/></clipPath>';
      fit = '<g clip-path="url(#' + id + 'c)">' + outfit(L.o, OC, L.w, id) + '</g>';
      var sl = OSLEEVE[L.o]; if (sl) arm = armb = sl === 1 ? (OFIX[L.o] || OC) : sl;
    }
    var bd = o.bg && L.g ? backdrop(L.g, id) : ['', '']; defs += bd[0];
    var X = L.x, XF = X.slice().sort(function (i, j) { return xrank(i) - xrank(j); });
    // a dyed part is wrapped in a group with a colour filter
    function dye(i, tag) { var m = dyeMatrix(i); if (!m) return null; defs += '<filter id="' + id + tag + '" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="' + m + '"/></filter>'; return id + tag; }
    var DH = dye(L.dh, 'dh'), DX = dye(L.dx, 'dx'), DP = dye(L.dp, 'dp');
    function wrap(f, str) { return f && str ? '<g filter="url(#' + f + ')">' + str + '</g>' : str; }
    function all(f, list) { return wrap(DX, tint((list || X).map(f).join(''), '#c0c4d8')); }

    /* The light on a shape of colour c: white, fading out, then a deeper shade of c. solid: the same light already mixed into
       the colour, so a plain part is one shape to draw instead of two (a class full of avatars moves faster). */
    function sunOn(tag, at, c, stops, solid) {
      var deep = blend(c, '#2a1050', .72);
      return rad(tag, at[0], at[1], at[2], stops.map(function (t) { var to = t[1] ? deep : '#ffffff', k = Math.abs(t[2]); return solid ? [t[0], blend(c, to, k), 1] : [t[0], to, k]; }));
    }
    // arms and feet: small balls (one gradient for each colour)
    var balls = {};
    function ball(f, b) {
      if (!balls[b]) { var plain = f.charAt(0) === '#'; balls[b] = [plain, sunOn('b' + Object.keys(balls).length, [.36, .26, .85], b, [[0, 0, .5], [.35, 0, .1], [.5, 0, 0], [1, 1, .62]], plain)]; }
      return balls[b];
    }
    function blob(x, y, rx, ry, f, b, rot) {
      var at = '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"' + (rot ? ' transform="rotate(' + rot + ' ' + x + ' ' + y + ')"' : '');
      var u = ball(f, b); return at + ' fill="' + (u[0] ? u[1] : f) + '" stroke="' + outlineOf(b) + '" stroke-width="3"/>' + (u[0] ? '' : at + ' fill="' + u[1] + '"/>');
    }
    var am = ARMS[L.j], foot = L.k === 5 ? '#FFA53B' : fill, footb = L.k === 5 ? '#FFA53B' : base;
    function claws(x, y, len) {
      if (!wild) return '';
      return '<path class="avclaw" d="' + [-6.4, 0, 6.4].map(function (d) { return 'M' + (x + d - 3) + ' ' + y + ' L' + (x + d) + ' ' + (y + len) + ' L' + (x + d + 3) + ' ' + y + ' Z'; }).join(' ') + '" fill="#FFF8E6" stroke="' + line + '" stroke-width="1.8" stroke-linejoin="round"/>';
    }
    function footAt(right) { var x = right ? 77 : 43; if (fierce) x += right ? 5 : -5; return '<g class="avft ' + (right ? 'r' : 'l') + '">' + blob(x, 146, fierce ? 16 : 14, 8, foot, footb) + claws(x, 149, 7) + '</g>'; }
    function armAt(right, up) {
      if (!up && !ghost && (fierce || cute)) return fierce ? claws(right ? 111 : 9, 113, 9) + blob(right ? 110 : 10, 101, 11, 16, arm, armb, right ? -14 : 14) : blob(right ? 108 : 12, 108, 10, 11, arm, armb, right ? -30 : 30);
      return up ? blob(right ? 109 : 11, 74, 9, 15, arm, armb, right ? 26 : -26) : blob(right ? 105 : 15, 101, 9, 14, arm, armb, right ? -8 : 8);
    }
    // the light on the body: one soft light that turns to shadow (gentler over clothes), a window highlight and, in full detail, a rim
    var plainB = !B.fx && !L.o, sun = sunOn('s', [.36, .27, .8], base, [[0, 0, dark ? .38 : .55], [.3, 0, .16], [.52, 0, 0], [.8, 1, (L.o ? .2 : .38) * (fierce ? 1.35 : cute ? .6 : 1)], [1, 1, (L.o ? .5 : .78) * (fierce ? 1.2 : cute ? .7 : 1)]], plainB);
    var shade = (plainB ? '' : '<path d="' + body + '" fill="' + sun + '"/>') + (full || fierce ? '<path d="' + body + '" fill="none" stroke="' + (fierce ? hot : blend(base, '#ffffff', .55)) + '" stroke-width="' + (fierce ? 4.5 : 4) + '" stroke-linecap="round" stroke-dasharray="66 400" stroke-dashoffset="-76" opacity="' + (fierce ? .75 : .3) + '" transform="translate(-5 -3)"' + (full ? ' style="filter:blur(1.4px)"' : '') + '/>' : '') +
      '<g data-z="-5"><ellipse cx="37" cy="51" rx="9" ry="4.6" transform="rotate(-38 37 51)" fill="#fff" opacity=".7"/><circle cx="27.5" cy="64" r="2.4" fill="#fff" opacity=".6"/></g>';
    var cheek = !full ? 'rgba(255,92,147,.32)' : rad('ch', .5, .5, .5, [[0, '#FF5C93', .6], [1, '#FF5C93', 0]]);
    var white = !full ? '#fff' : rad('ey', .45, .62, .62, [[0, '#fff', 1], [.7, '#fff', 1], [1, '#c9c4e6', 1]]);
    var eyeNow = fierce && EVERY.e[L.e] ? fierceEyes(L.e, hot, line, fill, human) : cute && EVERY.e[L.e] ? cuteEyes(L.e, fill, dark) : fierce && L.e === 16 ? fierceVisor() : eyes(L.e, fill);
    var mouthNow = fierce && EVERY.m[L.m] ? fierceMouth(L.m, human, !B.fx && dark) : cute && EVERY.m[L.m] ? cuteMouth(L.m, !B.fx && dark) : mouth(L.m, !B.fx && dark);
    var ey = tint(eyeNow, base).replace(/fill="#fff" stroke/g, 'fill="' + white + '" stroke');
    var fx = F && F.x ? F.x.replace(SHINE, '') : '';   // the light has its own shine now

    /* o.parts: the flat drawings by part, with no light on them, for the 3D world (world/cast.js) to round out. Same grid as the
       whole picture; a part may use what is in defs. xb, xu, xf: the extras behind, under and in front, one entry each. */
    if (o.parts) {
      var one = function (f) { return X.map(function (i) { return { i: i, s: wrap(DX, f(i)) }; }).filter(function (q) { return q.s; }); };
      return { id: id, defs: defs, look: L, ghost: ghost, fierce: fierce, cute: cute, wild: wild, hot: hot, body: body, base: base, fill: fill, arm: arm, armb: armb, foot: foot, footb: footb, line: line, outfit: OC,
        fx: fx, fit: fit, paint: face(L.f, fill), kb: kBack(L.k, fill), kf: L.k ? kFront(L.k) : '', hb: hb, hf: hf, hbase: hbase, eyes: eyeNow, mouth: mouthNow, hat: wrap(DH, hat2(L.h, OC)), dyeHat: dyeMatrix(L.dh), dyePet: dyeMatrix(L.dp),
        xb: one(extraBack), xu: one(extraUnder), xf: one(extraFront) };
    }
    var fig = layer(-7, !wild ? '' : '<path class="avspike" d="' + both(function (Q) { return 'M' + Q(20) + ' 66 L' + Q(-3) + ' 60 L' + Q(9) + ' 78 L' + Q(-7) + ' 82 L' + Q(14) + ' 96 Z '; }) + '" fill="' + blend(base, DEEP, .45) + '" stroke="' + line + '" stroke-width="3" stroke-linejoin="round"/>', PB) +
      layer(-13, all(extraBack), PB) + layer(-6, tint(kBack(L.k, fill), base), PB) + layer(-8, tint(hb, hbase), PB) +
      layer(-2, armAt(false, am === 'up')) + layer(-2, am === 'wave' ? '<g class="avwv">' + armAt(true, true) + '</g>' : armAt(true, am === 'up')) +
      '<path d="' + body + '" fill="' + (plainB ? sun : fill) + '" stroke="' + line + '" stroke-width="3.6" stroke-linejoin="round"/>' + (fx ? '<g clip-path="url(#' + id + 'c)">' + fx + '</g>' : '') +
      (L.k ? '<g clip-path="url(#' + id + 'k)">' + layer(6, tint(kFront(L.k), base)) + '</g>' : '') + fit + shade +
      layer(7, fierce ? '' : both(function (Q) { return '<ellipse cx="' + Q(cute ? 27 : 33) + '" cy="' + (cute ? 100 : 98) + '" rx="' + (full ? 11 : 7.5) * (cute ? 1.25 : 1) + '" ry="' + (full ? 8 : 5) * (cute ? 1.25 : 1) + '" fill="' + cheek + '"/>'; })) +
      (L.f === 15 ? '<g clip-path="url(#' + id + 'c)">' + face(15, fill) + '</g>' : layer(7, face(L.f, fill))) +
      layer(8, ey + mouthNow) +
      layer(5, tint(hf, hbase), PF) + layer(4.5, all(extraFront, XF), PS) + layer(4, wrap(DH, tint(hat2(L.h, OC), OC)), PF);
    fig = '<g class="avbod">' + fig + '</g>'; if (ghost) fig = '<g class="avgh">' + fig + '</g>';
    var co = companion(L, function (s) { return wrap(DP, wrap(PS, s)); }, cute && !ghost);
    var w = o.size || 120, gnd = !full ? 'rgba(10,6,24,.27)' : rad('gr', .5, .5, .5, [[0, '#0a0618', .5], [.55, '#0a0618', .28], [1, '#0a0618', 0]]);
    var out = bd[1] + '<ellipse cx="62" cy="' + (ghost ? 156 : 154) + '" rx="' + ((ghost ? 30 : 42) + (full ? 8 : 0)) + '" ry="' + ((ghost ? 5 : 6) + (full ? 2 : 0)) + '" fill="' + gnd + '"/>' +
      (co ? co.on ? '' : co.b : layer(12, wrap(DP, pet(L.p)), PS)) + (fierce && full ? '<ellipse cx="60" cy="84" rx="78" ry="80" fill="' + rad('au', .5, .5, .5, [[0, hot, .7], [.6, hot, .28], [1, hot, 0]]) + '"/>' : '') +
      '<g class="avmd">' + (cute && !ghost ? '<g transform="translate(-3.6 12.2) scale(1.06 .92)">' : '<g>') + '<g class="avps' + (L.j && !o.still ? ' avp' + L.j : '') + (co && co.on ? ' avpin' : '') + '">' + (co && co.on ? co.b : '') + layer(2, all(extraUnder), PS) +
      (ghost ? '' : layer(4, footAt(false) + footAt(true))) +
      fig + (co && co.on ? co.f : '') + '</g></g></g>' + (co && !co.on ? co.f : '') + trail(L.t, id);
    return '<svg class="av' + (o.walk ? ' walk' : '') + (co && o.still ? ' avstill' : '') + '" viewBox="-20 -24 160 184" width="' + w + '" height="' + Math.round(w * 184 / 160) + '" role="img" aria-label="' + (o.label || 'Avatar') + '" xmlns="http://www.w3.org/2000/svg"><defs>' + defs + '</defs>' + out + '</svg>';
  }
  function nameCls(code) { return 'avn avn' + decode(code).n; }

  /* ---------- levels ----------
     Since 2026-12 there is ONE level for everything (the Wardrobe, the front page, the live games' perks). XP comes from
     everything a student does, at 5 XP for every coin earned (the class games already paid 5 XP a coin), and it never goes
     down: spending coins doesn't touch it. P.xp is still the class-game XP (sfa-lesson.js adds to it); P.xo is the best
     count of XP from everything else (the Wardrobe sets it from the server's numbers; other pages count what's saved here).
     Level 2 at 300 XP (60 coins earned), 5 at 3,000, 10 at 13,500. Nobody ever drops a level: the old class-game-only
     level (75 n(n-1)) is a floor. */
  var TITLES = ['Rookie', 'Scout', 'Brawler', 'Ranger', 'Knight', 'Champion', 'Hero', 'Captain', 'Legend', 'Mythic'];
  var XPC = 5;   // XP for each coin earned
  function need(n) { return 150 * n * (n - 1); }
  function level(xp) { var n = 1; while (n < 30 && (xp || 0) >= need(n + 1)) n++; return n; }
  function oldLevel(xp) { var n = 1; while (n < 30 && (xp || 0) >= 75 * (n + 1) * n) n++; return n; }
  function title(n) { return TITLES[Math.min(n, TITLES.length) - 1] + (n > TITLES.length ? ' ' + '★'.repeat(Math.min(5, n - TITLES.length)) : ''); }

  /* ---------- the profile ---------- */
  var KEY = 'g99';
  function profile() { var P = SFA.store ? SFA.store.get(KEY, null) : null; if (!P || typeof P.xp !== 'number') P = { xp: 0, games: {}, got: {} }; P.own = P.own || {}; P.les = P.les || {}; P.spent = P.spent || 0; return P; }
  function save(P) {
    quiet = true; SFA.store.set(KEY, P); quiet = false;
    dirty = false; sentAt = Date.now();
    try { if (SFA.sync && SFA.sync.report) SFA.sync.report(KEY, P, g99Summary(P)); } catch (e) { }
    changed();
  }
  /* The look is kept in two parts: P.look is the classic look (at most 12 characters: what the live lesson sends to the
     class) and P.lx the extended part (hair, outfit, title…). myLook() joins them; setLook() splits a joined code. */
  function myLook(P, seed) { P = P || profile(); return join(P.look || defLook(seed), P.lx); }
  function setLook(P, code) { var L = decode(code); P.look = encClassic(L); P.lx = encExt(L); return P; }
  // a "zlookx1" answer ("lk1;<look>;<level>" or, once the lesson sends it, "lk1;<look>;<level>;<extended>") -> the whole look
  function fromWire(answer) { var m = String(answer || '').match(/^lk1;([0-9a-z]{1,12})(?:;\d+;([0-9a-z]{1,40}))?/); return m ? join(m[1], m[2]) : null; }
  function owns(P, k, i) {
    var it = CAT[k] && CAT[k].items[i]; if (!it) return false;
    if (it.u) return stat(P, it.u[0]) >= it.u[1];
    return !it.p || !!(P.own || {})[k + i];
  }
  /* Effort items earned since the Wardrobe last showed them. P.seenU lists the ones already seen ('j12' is item 12 of Moves).
     A profile without the list has nothing new: markSeen() starts it with everything owned so far. */
  function earnedNow(P) { var out = []; ALL.forEach(function (k) { CAT[k].items.forEach(function (it, i) { if (it.u && owns(P, k, i)) out.push({ k: k, i: i, it: it }); }); }); return out; }
  function freshEarned(P) { if (!Array.isArray(P.seenU)) return []; return earnedNow(P).filter(function (o) { return P.seenU.indexOf(o.k + o.i) < 0; }); }
  function markSeen(P) { P.seenU = earnedNow(P).map(function (o) { return o.k + o.i; }); return P; }
  // a look with one more item on. A hair colour or a pattern goes with the free hair or shirt it needs to show at all
  function putOn(look, k, i) {
    var L = decode(look); if (k === 'a') { if (L.x.indexOf(i) < 0) L.x = wear(L.x, i); } else L[k] = i;
    if (k === 'c' && !L.r) L.r = 1; if (k === 'w' && !L.o) L.o = 1; if (k === 'q' && !L.o && L.h < 31) L.o = 1;
    return encode(L);
  }
  // 0 common, 1 uncommon, 2 rare, 3 epic, 4 legendary
  // 5 is Frost: the winter collection (win: 1), the rarest of all
  var RARE = [{ n: 'Common', c: '#9AA4B2' }, { n: 'Uncommon', c: '#4FD97A' }, { n: 'Rare', c: '#53B7FF' }, { n: 'Epic', c: '#B48CFF' }, { n: 'Legendary', c: '#FFC94A' }, { n: 'Frost', c: '#8FE3FF' }];
  function rarity(k, i) { var it = CAT[k] && CAT[k].items[i]; if (!it) return 0; if (it.r != null) return it.r; var p = it.p || 0; return !p ? 0 : p <= 60 ? 1 : p <= 120 ? 2 : p <= 200 ? 3 : 4; }

  /* ---------- effort: showing up, having a go, retrying, improving, joining in ----------
     Kept in the profile as P.ef, so it follows the student. Nothing here depends on being right or fast.
       t tries (lesson answers, review problems, arcade levels)   rt retries after a mistake   fx wrong answers turned right
       up review-skill level-ups   gl arcade levels   days days with at least one go   st / bst streak now / best
       ld the last active day   qd quests finished   hp partner helps (see note())   c coins earned by effort
       day / wk: this day's and this week's counts and claimed quests   sn: the totals last seen, so new work is counted once
       winter only (December to February, for the Frost items): wd days shown up   wt tries   wq quests   ws best winter streak
         (wst / wld the winter streak now and its last day). They add up over every winter and never reset.
     Work is noticed two ways: the page's storage is watched (a lesson answer changing is seen the moment it is saved),
     and the saved totals are compared with the last ones seen (so arcade levels and review problems done on pages
     that don't load this file are counted the next time any page does). */
  function today() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
  function weekOf(day) { return Math.floor((day + 4) / 7); }   // weeks run Sunday to Saturday
  var GRACE = 4;   // a streak carries on if you come back within 4 days: a weekend plus one missed day never breaks it
  function ef(P) {
    var E = P.ef = P.ef || {};
    ['t', 'rt', 'fx', 'up', 'gl', 'days', 'st', 'bst', 'ld', 'qd', 'hp', 'c', 'wd', 'wt', 'wq', 'ws', 'wst', 'wld'].forEach(function (k) { E[k] = +E[k] || 0; });
    E.day = E.day || { id: 0 }; E.wk = E.wk || { id: 0 }; E.day.c = E.day.c || {}; E.wk.c = E.wk.c || {};
    return E;
  }
  function stat(P, k) {
    var E = (P && P.ef) || {}, g = (P && P.games) || {};
    switch (k) {
      case 'tries': return E.t || 0; case 'days': return E.days || 0; case 'streak': return E.bst || 0; case 'retry': return E.rt || 0; case 'fix': return E.fx || 0;
      case 'quests': return E.qd || 0; case 'ups': return E.up || 0; case 'glv': return E.gl || 0; case 'sty': return E.sty ? 1 : 0;
      case 'team': return (g.r || 0) + (g.c || 0) + (g.b || 0) + 2 * (E.hp || 0);
      case 'note': return +(SFA.store && SFA.store.get('g59', null) || {}).wins || 0;
      case 'wdays': return E.wd || 0; case 'wtries': return E.wt || 0; case 'wquests': return E.wq || 0; case 'wstreak': return E.ws || 0;
    }
    return 0;
  }
  var STAT = { tries: ['go at anything', 'goes at anything'], days: ['day shown up', 'days shown up'], streak: ['-day streak', '-day streak'], retry: ['retry after a mistake', 'retries after a mistake'],
    fix: ['wrong answer turned right', 'wrong answers turned right'], quests: ['quest', 'quests'], ups: ['review level-up', 'review level-ups'], team: ['class game joined', 'class games joined'],
    glv: ['arcade level', 'arcade levels'], sty: ['look of your own', 'look of your own'],
    note: ['field note', 'field notes'],
    wdays: ['winter day shown up', 'winter days shown up'], wtries: ['winter go at anything', 'winter goes at anything'], wquests: ['winter quest', 'winter quests'], wstreak: ['-day winter streak', '-day winter streak'] };
  // "5 retries after a mistake", "a 3-day streak"
  function needText(u) { var s = STAT[u[0]] || ['', '']; return /streak$/.test(u[0]) ? 'a ' + u[1] + s[0] : u[1] + ' ' + s[u[1] === 1 ? 0 : 1]; }
  /* winter: 1 December to the end of February. Frost items are earned (or, for two of them, bought) only then; anything
     earned or bought stays for good. */
  function isWinter(t) { var m = new Date(t || Date.now()).getMonth(); return m === 11 || m <= 1; }

  /* quests: three small ones a day (about ten minutes for anyone), two a week. Finished quests are claimed with a tap;
     one left unclaimed is paid out by itself when the day or week turns over, so nothing is ever lost. */
  var QPOOL = [
    { id: 'r1', e: '↩️', n: 'Try one again after a mistake', d: 'Get one wrong in a lesson or the review. Then try it again.', k: 'r', need: 1, c: 15, go: 'review-u2.html' },
    { id: 'g1', e: '🕹️', n: 'Finish 1 arcade level', d: 'Any game, any level. The first levels are gentle.', k: 'g', need: 1, c: 15, go: '#arcade' },
    { id: 'p3', e: '📝', n: 'Do 3 review problems', d: 'Guided or on your own, right or wrong.', k: 'p', need: 3, c: 15, go: 'review-u2.html' },
    { id: 'l3', e: '📚', n: 'Answer 3 lesson questions', d: 'Open any lesson and answer. Right or wrong counts.', k: 'l', need: 3, c: 15, go: 'lessons.html' },
    { id: 'u1', e: '📈', n: 'Move up a level on a review skill', d: 'For example from Limited to Emerging.', k: 'u', need: 1, c: 25, go: 'review-u2.html' }
  ];
  var TRIPLE = 10;
  function dayQuests(D) {
    var rot = QPOOL[(D.id || 0) % QPOOL.length];
    return [
      { id: 'show', e: '👋', n: 'Open the arcade', d: 'You are here. That is a start. Now try one thing.', have: 1, need: 1, c: 5 },   // not called "Show up": a day shown up (the streak, the weekly quest) needs one try
      { id: 't5', e: '💪', n: 'Try 5 questions or levels', d: 'Lesson questions, review problems and arcade levels all count. Right or wrong.', have: D.t || 0, need: 5, c: 15, go: 'lessons.html' },
      { id: rot.id, e: rot.e, n: rot.n, d: rot.d, have: D[rot.k] || 0, need: rot.need, c: rot.c, go: rot.go }
    ].map(function (q) { q.done = q.have >= q.need; q.got = !!(D.c || {})[q.id]; q.have = Math.min(q.have, q.need); return q; });
  }
  function weekQuests(W) {
    var alt = (W.id || 0) % 2 ? { id: 'wt', e: '🏋️', n: 'Try 25 questions or levels this week', d: 'Anything counts. Right or wrong.', have: W.t || 0, need: 25, c: 40 }
      : { id: 'wr', e: '🔁', n: 'Try again after 3 mistakes this week', d: 'A wrong answer is a first draft.', have: W.r || 0, need: 3, c: 40 };
    return [{ id: 'w3', e: '📅', n: 'Show up on 3 days this week', d: 'Any 3 days. A day counts when you try one question or level.', have: W.d || 0, need: 3, c: 40 }, alt]
      .map(function (q) { q.done = q.have >= q.need; q.got = !!(W.c || {})[q.id]; q.have = Math.min(q.have, q.need); q.week = true; return q; });
  }
  function pay(E, box, q) { if (!q.done || box.c[q.id]) return 0; box.c[q.id] = 1; E.c += q.c; E.qd++; if (isWinter()) E.wq = (E.wq || 0) + 1; return q.c; }
  function triple(E) { var D = E.day; if (D.c.all || !dayQuests(D).every(function (q) { return q.got; })) return 0; D.c.all = 1; E.c += TRIPLE; return TRIPLE; }
  // a new day or week: pay out anything finished but unclaimed, then start fresh
  function roll(E) {
    var d = today(), w = weekOf(d), ch = false;
    if (E.day.id !== d) { if (E.day.id) { dayQuests(E.day).forEach(function (q) { pay(E, E.day, q); }); triple(E); } E.day = { id: d, t: 0, r: 0, g: 0, p: 0, u: 0, l: 0, c: {} }; ch = true; }
    if (E.wk.id !== w) { if (E.wk.id) weekQuests(E.wk).forEach(function (q) { pay(E, E.wk, q); }); E.wk = { id: w, t: 0, r: 0, d: 0, c: {} }; ch = true; }
    return ch;
  }
  // the first go of a day: the streak, the day count and a small thank-you for showing up
  function active(E) {
    var d = E.day.id; if (E.ld === d) return;
    E.st = E.ld && d - E.ld <= GRACE ? E.st + 1 : 1; E.bst = Math.max(E.bst, E.st); E.ld = d; E.days++; E.wk.d = (E.wk.d || 0) + 1; E.c += 5;
    E.log = (E.log || []).filter(function (x) { return x > d - 21; }); E.log.push(d);
    if (isWinter()) { E.wd = (E.wd || 0) + 1; E.wst = E.wld && d - E.wld <= GRACE ? (E.wst || 0) + 1 : 1; E.wld = d; E.ws = Math.max(E.ws || 0, E.wst); }
  }
  var DAYKEY = { les: 'l', game: 'g', prac: 'p' };
  function credit(E, kind, n) {
    n = Math.round(+n) || 0; if (n <= 0) return;
    roll(E);
    var D = E.day, W = E.wk;
    if (DAYKEY[kind]) { E.t += n; D.t += n; W.t += n; if (isWinter()) E.wt = (E.wt || 0) + n; D[DAYKEY[kind]] = (D[DAYKEY[kind]] || 0) + n; if (kind === 'game') E.gl += n; active(E); }
    else if (kind === 'retry') { E.rt += n; D.r += n; W.r += n; var p = Math.min(n, Math.max(0, 5 - (D.rc || 0))); D.rc = (D.rc || 0) + p; E.c += 3 * p; active(E); }   // 3 coins a retry, for the first 5 of a day
    else if (kind === 'fix') E.fx += n;
    else if (kind === 'up') { E.up += n; D.u += n; E.c += 10 * n; }
    else if (kind === 'help') { var h = Math.min(n, Math.max(0, 5 - (D.hc || 0))); D.hc = (D.hc || 0) + h; E.hp += n; E.c += 5 * h; active(E); }
  }
  // the Unit 2 Review's mastery level for one skill (the same rule as review-u2.js: 0 not started … 4 deep)
  function rlvl(t) {
    if (!t || (!t.n && !t.g && !t.tried)) return 0;
    var h = t.h || [], last = h.slice(-4), right = last.reduce(function (a, b) { return a + b; }, 0), all = h.reduce(function (a, b) { return a + b; }, 0);
    if (t.dev || (last.length >= 3 && right >= 3)) return t.s >= 2 ? 4 : 3;
    if ((t.g >= 1 && all >= 1) || all >= 2) return 2;
    return 1;
  }
  function totals(P) {
    var a = lessons(P).n, g = 0, p = 0, R = SFA.store.get('g90', null), rs = {};
    for (var i = 1; i <= 32; i++) { var G = SFA.store.get('g' + (i > 30 ? i + 28 : i), null); if (G && G.done) g += Object.keys(G.done).length; }
    if (R && R.t) Object.keys(R.t).forEach(function (id) { var t = R.t[id] || {}, h = t.h || []; p += (t.n || 0) + (t.g || 0) + (t.s || 0); rs[id] = [t.n || 0, h.length && h[h.length - 1] === 0 ? 1 : 0, rlvl(t)]; });
    return { a: a, g: g, p: p, rs: rs };
  }
  var dirty = false, sentAt = 0, quiet = false;
  // the signed-in student (pages without sfa-sync.js read the saved sign-in)
  function me() { var S = SFA.sync; return S ? S.me : (SFA.store ? SFA.store.get('sync.me', null) : null); }
  // effort is only counted for a known student (or on a copy of the arcade with saving switched off), never on teacher pages
  function tracking() { var S = SFA.sync, on = S ? S.on : !!(window.SFA_CONFIG && window.SFA_CONFIG.endpoint); return !!SFA.store && (!on || !!me()) && !/^(class|teacher|participation|report|day|climb-teacher|review-u2-teacher)\.html$/.test((location.pathname.split('/').pop() || '').toLowerCase()) && !/[?&](screen|teach)\b/.test(location.search); }
  // keep the profile here, and send it to the Sheet now and then (at once when something was earned)
  function keep(P, now) {
    quiet = true; SFA.store.set(KEY, P); quiet = false; dirty = true;
    if (now || Date.now() - sentAt > 90000) send(P);
  }
  function send(P) { if (!dirty) return; dirty = false; sentAt = Date.now(); P = P || profile(); try { if (SFA.sync && SFA.sync.report) SFA.sync.report(KEY, P, g99Summary(P)); } catch (e) { } }
  /* The g99 summary for the teacher report, the one every page that reports g99 sends (this file, the lesson's hero XP,
     Showdown, Integer Fighters): XP as tickets, and the Path to Glory badge kept in the profile (P.glory, from Integer
     Fighters) as a special. A report from any page keeps the badge, so it isn't dropped and then logged again as new.
     The badge names are fighters/glory.js's (G.badgeName; a test keeps the two the same). */
  var GLORY = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze' };
  function g99Summary(P) {
    P = P || {};
    var b = P.glory && typeof P.glory === 'object' ? P.glory.badge : null, badge = typeof b === 'string' && Object.prototype.hasOwnProperty.call(GLORY, b) ? 'Path to Glory: Functions, ' + GLORY[b] : '';
    return { levels: [], levelsDone: 0, levelsTotal: 0, coreDone: 0, coreTotal: 0, standard: false, specials: badge ? [badge] : [], assisted: 0, tickets: Math.min(9999, P.xp || 0) };
  }
  var listeners = [];
  function changed() { xoMemo = null; listeners.forEach(function (f) { try { f(); } catch (e) { } }); }
  // compare what is saved with what was last seen, and count the new work
  function tick() {
    if (!tracking()) return null;
    var P = profile(), E = ef(P), ch = roll(E), T = totals(P), S0 = E.sn;
    if (!S0) {
      // the first time: everything done so far counts towards the effort unlocks (not towards today's quests)
      var L = lessons(P), ups = 0; Object.keys(T.rs).forEach(function (id) { ups += Math.max(0, T.rs[id][2] - 1); });
      E.t = Math.max(E.t, T.a + T.g + T.p); E.gl = Math.max(E.gl, T.g); E.up = Math.max(E.up, ups); E.days = Math.max(E.days, L.joined);
      E.sn = { a: T.a, g: T.g, p: T.p, rs: T.rs }; ch = true;
    } else {
      var da = T.a - (S0.a || 0), dg = T.g - (S0.g || 0), dp = T.p - (S0.p || 0); S0.rs = S0.rs || {};
      if (da > 0) { credit(E, 'les', da); S0.a = T.a; ch = true; }
      if (dg > 0) { credit(E, 'game', dg); S0.g = T.g; ch = true; }
      if (dp > 0) { credit(E, 'prac', dp); S0.p = T.p; ch = true; }
      Object.keys(T.rs).forEach(function (id) {
        var now = T.rs[id], was = S0.rs[id] || [0, 0, 0];
        if (now[0] > was[0] && was[1]) { credit(E, 'retry', 1); if (!now[1]) credit(E, 'fix', 1); ch = true; }   // came back to a skill after a miss
        if (now[2] > was[2] && was[2] > 0) { credit(E, 'up', now[2] - was[2]); ch = true; }
        else if (now[2] > 1 && !was[2]) { credit(E, 'up', now[2] - 1); ch = true; }
        if (now[0] !== was[0] || now[1] !== was[1] || now[2] > was[2]) { S0.rs[id] = [now[0], now[1], Math.max(now[2], was[2])]; ch = true; }
      });
    }
    if (ch) { keep(P, false); changed(); }
    return E;
  }
  // a lesson's answers were saved: anything answered again after a wrong answer is a retry (and a fix if it is now right)
  function lesDiff(prev, cur) {
    if (!prev || !cur || !tracking()) return;
    var re = 0, fx = 0;
    Object.keys(cur).forEach(function (q) {
      var a = cur[q], b = prev[q]; if (/^z|^here$/.test(q) || !a || !a.answer || !b || !b.answer) return;
      if ((b.correct === false || b.correct === 'no') && String(a.answer) !== String(b.answer)) { re++; if (a.correct === true || a.correct === 'yes') fx++; }
    });
    if (!re) return;
    var P = profile(), E = ef(P); credit(E, 'retry', re); credit(E, 'fix', fx); keep(P, false); changed();
  }
  var tickT = null;
  function soon(ms) { clearTimeout(tickT); tickT = setTimeout(tick, ms || 1500); }
  function watch() {
    var st = SFA.store; if (!st || st._avw) return; st._avw = 1;
    var set0 = st.set;
    st.set = function (k, v) {
      var les = !quiet && /^les\.L\d+$/.test(k), prev = null;
      if (les) { try { prev = st.get(k, null); } catch (e) { } }
      var out = set0.apply(st, arguments);
      try { if (les) lesDiff(prev, v); if (!quiet && (les || /^g([1-9]|[1-3][0-9]|90)$/.test(k))) soon(); } catch (e) { }
      return out;
    };
    setTimeout(tick, 1200);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') send(); else soon(400); });
    window.addEventListener('pagehide', function () { send(); });
    if (SFA.sync && SFA.sync.onChange) { var was = SFA.sync.me ? SFA.sync.me.sid : null; SFA.sync.onChange(function (S) { var now = S.me ? S.me.sid : null; if (now !== was) { was = now; soon(300); changed(); } }); }
  }
  // for the games and the lesson engine: SFA_AVATAR.note('help') when a student helps a partner, and so on.
  // kinds: 'help' (a partner combo, an explanation given), 'retry', 'fix', 'up', 'les', 'game', 'prac'
  function note(kind, n) { if (!tracking()) return; var P = profile(), E = ef(P); credit(E, kind, n == null ? 1 : n); keep(P, kind === 'help' || kind === 'up'); changed(); }
  function quests(P) {
    P = P || profile(); var E = ef(P); roll(E);
    var d = today(), log = E.log || [], dots = [], live = E.ld && d - E.ld <= GRACE;
    for (var i = 6; i >= 0; i--) dots.push({ day: d - i, on: log.indexOf(d - i) >= 0, today: i === 0, wd: (d - i + 4) % 7 });
    return { day: dayQuests(E.day), week: weekQuests(E.wk), triple: { c: TRIPLE, got: !!E.day.c.all },
      streak: { n: live ? E.st : 0, best: E.bst, days: E.days, today: E.ld === d, dots: dots }, coins: E.c };
  }
  // claim a finished quest: returns the coins it paid (0 if it wasn't ready)
  function claim(id) {
    var P = profile(), E = ef(P); roll(E);
    var q = dayQuests(E.day).concat(weekQuests(E.wk)).filter(function (x) { return x.id === id; })[0]; if (!q) return 0;
    var got = pay(E, q.week ? E.wk : E.day, q); if (!got) return 0;
    got += triple(E); keep(P, true); changed();
    return got;
  }
  // the effort item this student is closest to earning: { k, i, it, have, need, left, text }
  function nextUnlock(P) {
    P = P || profile(); var best = null;
    ALL.forEach(function (k) { CAT[k].items.forEach(function (it, i) {
      if (!it.u || it.hid || (it.win && !isWinter())) return; var have = stat(P, it.u[0]), need = it.u[1]; if (have >= need) return;
      var r = have / need; if (!best || r > best.r || (r === best.r && need < best.need)) best = { k: k, i: i, it: it, have: have, need: need, left: need - have, r: r };
    }); });
    if (best) best.text = needText(best.it.u);
    return best;
  }
  function badges(P) { P = P || profile(); return BADGES.map(function (b, i) { if (!b) return null; var have = stat(P, b.s); return { i: i, e: b.e, n: b.n, d: b.d, have: Math.min(have, b.v), need: b.v, got: have >= b.v }; }).filter(Boolean); }

  /* ---------- the profile card ----------
     SFA_AVATAR.card() is the signed-in student's own card. For someone else: SFA_AVATAR.card({ look, name, lv }).
     Returns an HTML string (the styles come with this file).
       look  the whole look (classic + extended); default: mine      name  the name to show (it is escaped here)
       lv    arcade level, for the title line; default: mine         size  's' (a chip), 'm' (default) or 'l'
       walk  the avatar walks on the spot                            stats true: add the streak / days line (own card only)
       tag   a small label in the corner, e.g. 'MVP' */
  function escH(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function firstName() { var m = me(), n = m ? String(m.name || '') : ''; return (n.indexOf(',') >= 0 ? n.split(',')[1] : n).trim().split(' ')[0] || 'You'; }
  function titleOf(code, lv) { var u = decode(code).u; return u ? CAT.u.items[u].n : title(lv || 1); }
  function phraseOf(code) { var y = decode(code).y; return y ? CAT.y.items[y].n : ''; }
  function card(o) {
    o = o || {};
    var mine = !o.look, P = mine ? profile() : null, m = me(), look = o.look || myLook(P, m ? m.sid : 'me');
    var L = decode(look), lv = o.lv || (mine ? levelOf(P) : 0), sz = o.size === 's' ? 56 : o.size === 'l' ? 150 : 100, ph = phraseOf(look), pt = L.p ? CAT.p.items[L.p] : null;
    var E = mine && o.stats ? quests(P).streak : null;
    return '<div class="pfc pfc-' + (o.size || 'm') + '">' + (o.tag ? '<span class="pfctag">' + escH(o.tag) + '</span>' : '') +
      '<div class="pfcav">' + svg(look, { size: sz, bg: true, walk: !!o.walk, label: (o.name || (mine ? firstName() : 'Avatar')) + '\'s avatar' }) + '</div>' +
      '<div class="pfcin"><b class="pfcnm ' + nameCls(look) + '">' + escH(o.name || (mine ? firstName() : '')) + '</b>' +
      '<span class="pfctt">' + (lv ? '⭐ Level ' + lv + ' · ' : '') + escH(titleOf(look, lv)) + '</span>' +
      (ph ? '<span class="pfcph">“' + escH(ph) + '”</span>' : '') +
      (pt || L.fav.length ? '<span class="pfcbd">' + L.fav.map(function (i) { return '<i title="' + escH(BADGES[i].n + ': ' + BADGES[i].d) + '">' + BADGES[i].e + '</i>'; }).join('') +
        (pt ? '<em>' + pt.e + ' ' + escH(pt.n) + '</em>' : '') + '</span>' : '') +
      (E ? '<span class="pfcst">' + (E.n ? '🔥 ' + E.n + '-day streak · ' : '') + E.days + (E.days === 1 ? ' day' : ' days') + ' shown up</span>' : '') +
      '</div></div>';
  }

  /* ---------- the wallet ---------- */
  // lesson answers: this browser's copy, or the synced count per lesson, whichever is bigger
  function lessons(P) {
    var per = {}, n = 0, r = 0, joined = 0;
    for (var i = 1; i <= 40; i++) {
      var m = SFA.store.get('les.L' + i, null), k = 0, kr = 0;
      if (m) Object.keys(m).forEach(function (q) { var a = m[q]; if (/^z|^here$/.test(q) || !a || !a.answer) return; k++; if (a.correct === true || a.correct === 'yes') kr++; });
      per['L' + i] = { n: k, r: kr };
    }
    Object.keys((P && P.les) || {}).forEach(function (l) { var s = P.les[l], c = per[l] || { n: 0, r: 0 }; per[l] = { n: Math.max(c.n, s.n || 0), r: Math.max(c.r, s.r || 0) }; });
    Object.keys(per).forEach(function (l) { if (per[l].n) { joined++; n += per[l].n; r += per[l].r; } });
    return { n: n, r: r, joined: joined };
  }
  // games: summaries from the server ('mine') or this browser's own game saves
  function localGames() {
    var out = [];
    for (var i = 1; i <= 32; i++) { var g = i > 30 ? i + 28 : i, P = SFA.store.get('g' + g, null);   // 59 and 60 are the world's (world/)
      if (P && P.done) out.push({ game: 'g' + g, levelsDone: Object.keys(P.done).length, standard: false, specials: [] }); }
    return out;
  }
  var RATE = { level: 5, std: 40, special: 25, xpPer: 5, answer: 2, right: 1, lesson: 5, secure: 5, session: 2 };
  function earned(d) {
    var g = (d.games || []).filter(function (x) { return /^g([1-9]|[1-8][0-9])$/.test(x.game); }), lv = 0, std = 0, sp = 0;
    g.forEach(function (x) { lv += Number(x.levelsDone) || 0; std += x.standard ? 1 : 0; sp += (x.specials || []).length; });
    var L = d.les || { n: 0, r: 0, joined: 0 }, c = d.climb || null, xp = d.xp || 0, E = d.ef || {};
    var parts = [
      { k: 'games', e: '🕹️', label: 'Arcade games', txt: lv + ' levels, ' + (std + sp) + ' certificates', c: lv * RATE.level + std * RATE.std + sp * RATE.special },
      { k: 'live', e: '⚔️', label: 'Class games', txt: xp + ' XP from Boss Raid, Lane Clash and the Big Board', c: Math.floor(xp / RATE.xpPer) },
      { k: 'les', e: '📚', label: 'Lessons', txt: L.joined + ' lessons, ' + L.n + ' answers (' + L.r + ' right)', c: L.n * RATE.answer + L.r * RATE.right + L.joined * RATE.lesson },
      { k: 'climb', e: '🧗', label: 'Climb', txt: c ? (Number(c.secure) || 0) + ' skills secure, ' + (Number(c.sess) || 0) + ' sessions' : 'not started yet', c: c ? (Number(c.secure) || 0) * RATE.secure + (Number(c.sess) || 0) * RATE.session : 0 },
      // effort: showing up, retrying, moving up a level and quests (see credit() and the quests above)
      { k: 'effort', e: '💪', label: 'Effort', txt: (E.days || 0) + ' days shown up, ' + (E.rt || 0) + ' retries, ' + (E.qd || 0) + ' quests', c: Math.max(0, Math.round(E.c || 0)) }
    ];
    return { parts: parts, total: parts.reduce(function (a, p) { return a + p.c; }, 0) };
  }

  /* ---------- XP and the level, from everything ----------
     totalXp(P): class-game XP + 5 XP for every coin earned anywhere else. The non-class part is the larger of P.xo (kept
     by the Wardrobe, which has the server's numbers) and what this computer can count (worked out at most every 3 s). */
  var xoMemo = null;
  function liveCoins(xp) { return Math.floor((xp || 0) / RATE.xpPer); }
  function otherXp(P) {
    var now = Date.now();
    if (!xoMemo || now - xoMemo.t > 3000) {
      var v = 0; try { var e = earned({ games: localGames(), xp: P.xp || 0, les: lessons(P), ef: P.ef }); v = XPC * Math.max(0, e.total - liveCoins(P.xp)); } catch (x) { }
      xoMemo = { t: now, v: v };
    }
    return Math.max(+P.xo || 0, xoMemo.v);
  }
  function totalXp(P) { P = P || profile(); return (P.xp || 0) + otherXp(P); }
  function levelOf(P) { P = P || profile(); return Math.max(level(totalXp(P)), oldLevel(P.xp || 0)); }
  // { xp, lv, title, lo, hi, into, span, pct, left }: where this student is on the way to the next level
  function xpInfo(P) {
    P = P || profile(); var xp = totalXp(P), lv = Math.max(level(xp), oldLevel(P.xp || 0)), lo = need(lv), hi = need(lv + 1);
    var top = lv >= 30, pct = top ? 100 : Math.max(0, Math.min(100, Math.round(100 * (xp - lo) / Math.max(1, hi - lo))));
    return { xp: xp, lv: lv, title: title(lv), lo: lo, hi: hi, into: Math.max(0, xp - lo), span: hi - lo, pct: pct, left: top ? 0 : Math.max(0, hi - xp), top: top };
  }
  // the Wardrobe passes earned() with the server's numbers: keep the best count of XP from outside the class games
  function noteEarned(P, e) {
    var xo = XPC * Math.max(0, (e.total || 0) - liveCoins(P.xp));
    if (xo > (+P.xo || 0)) { P.xo = xo; return true; }
    return false;
  }
  /* a level-up noticed outside the live games (the Wardrobe or the front page): once per new level.
     Returns { lv, items } the first time a page sees a new level, else null. P.lvs is the last level celebrated. */
  function levelNews(P) {
    P = P || profile(); var lv = levelOf(P), seen = +P.lvs || 0;
    if (!seen) { P.lvs = lv; keep(P); return null; }   // first visit since levels changed: just remember where they are
    if (lv <= seen) return null;
    var items = []; for (var n = seen + 1; n <= lv; n++) items = items.concat(levelItems(n));
    P.lvs = lv; keep(P, true);
    return { lv: lv, from: seen, items: items };
  }
  // the coin items that a level opens up: [{ k, i, it }]
  function levelItems(n) {
    var out = []; ALL.forEach(function (k) { CAT[k].items.forEach(function (it, i) { if (it.lv === n && !it.u) out.push({ k: k, i: i, it: it }); }); });
    return out;
  }
  /* ---------- how to earn: what the Wardrobe's level-up guide shows ----------
     c: coins (a number, or [low, high]); XP is always XPC times the coins, except the class games, which pay XP first. */
  function ways() {
    return [
      { e: '🕹️', n: 'Arcade game levels', d: 'Every level you finish. Warm-up skill levels count too.', c: RATE.level },
      { e: '🏅', n: 'Certificates', d: 'Finish a whole game, or one of its special challenges.', c: [RATE.special, RATE.std] },
      { e: '📚', n: 'Lesson answers', d: 'Every answer, right or wrong. A right answer adds 1 more coin.', c: RATE.answer },
      { e: '🙋', n: 'Joining a lesson', d: 'Each lesson you answer in.', c: RATE.lesson },
      { e: '⚔️', n: 'Class games', d: 'Boss Raid, Lane Clash, the Big Board, Showdown and more. You get XP for every try, and 1 coin for every ' + RATE.xpPer + ' XP.', live: 1 },
      { e: '🧗', n: 'Climb', d: 'Each skill you make secure. Each session adds ' + RATE.session + ' more.', c: RATE.secure },
      { e: '📅', n: 'Showing up', d: 'Your first go on any day.', c: 5 },
      { e: '↩️', n: 'Trying again after a mistake', d: 'Up to 5 times a day.', c: 3 },
      { e: '📈', n: 'Moving up a review level', d: 'For example from Limited to Emerging.', c: 10 },
      { e: '🤝', n: 'Helping a partner', d: 'In a class game. Up to 5 times a day.', c: 5 },
      { e: '🧭', n: 'Quests', d: 'Three small ones a day and two a week, on the front page.', c: [5, 40] },
      { e: '🎉', n: 'Daily triple', d: 'Finish all three daily quests.', c: TRIPLE }
    ];
  }

  /* ---------- prices ----------
     The prices above are for a class whose middle student (the median) has about 1,000 coins. The teacher's class page
     works out the real median from everyone's work so far and sets a scale; it reaches students in the live state of
     the next lesson (counts zpr, kept as 'teacher.avprice' so signing out doesn't lose it). */
  var STRUT = 25;
  function scale() { var v = +(SFA.store && SFA.store.get('teacher.avprice', 100)) || 100; return Math.max(10, Math.min(1000, v)) / 100; }
  function price(p) { return p ? Math.max(5, Math.round(p * scale() / 5) * 5) : 0; }
  function itemPrice(k, i) { var it = CAT[k].items[i]; return it ? price(it.p) : 0; }

  /* ---------- styles, once ---------- */
  function css() {
    if (document.getElementById('sfaAvCss')) return;
    var s = document.createElement('style'); s.id = 'sfaAvCss';
    s.textContent = '.av{overflow:visible;display:block}.av .avtr{opacity:0;transform-box:fill-box;transform-origin:center;animation:avtr 1.8s ease-out infinite}' +
      '@keyframes avtr{0%{opacity:0;transform:translateY(10px) scale(.5)}30%{opacity:1}100%{opacity:0;transform:translateY(-26px) scale(1.15)}}' +
      '.av.walk .avft.l{animation:avstep .42s ease-in-out infinite alternate}.av.walk .avft.r{animation:avstep .42s ease-in-out infinite alternate-reverse}' +
      '@keyframes avstep{from{transform:translateY(0)}to{transform:translateY(-7px)}}.av.walk .avbod{animation:avbob .21s ease-in-out infinite alternate}@keyframes avbob{to{transform:translateY(-3px)}}' +
      '.avn1{color:#7CF2A2}.avn2{color:#FF8FD1}.avn3{color:#7CC8FF}.avn4{color:#FFD23F;text-shadow:0 0 10px rgba(255,210,63,.6)}' +
      '.avn5{background:linear-gradient(90deg,#FF5B5B,#FFB020,#FFE14D,#4FD97A,#53B7FF,#9B6BFF);-webkit-background-clip:text;background-clip:text;color:transparent}' +
      '.avn6{color:#C6FF3D;text-shadow:0 0 8px rgba(198,255,61,.75)}.avn7{color:#D6BCFF}.avn8{color:#FFB15C}.avn9{color:#8CFF5A;text-shadow:0 0 4px #39D11F,0 0 12px rgba(57,209,31,.7)}' +
      '.avn10,.avn11,.avn12,.avn13,.avn16,.avn17,.avn19{-webkit-background-clip:text;background-clip:text;color:transparent}' +
      '.avn10{background-image:linear-gradient(0deg,#FF3B3B,#FF8A1F 50%,#FFE14D)}.avn11{background-image:linear-gradient(90deg,#fff,#A8E8FF 50%,#53B7FF)}' +
      '.avn12{background-image:linear-gradient(90deg,#C9A6FF,#8A6BFF 35%,#4FC3F7 70%,#FF9BE1)}' +
      '.avn13{background-image:linear-gradient(90deg,#B5FFFC,#D9B8FF,#FFC6E8,#FFF3B0,#B8FFD0,#B5FFFC);background-size:200% 100%;animation:avholo 3s linear infinite}@keyframes avholo{to{background-position:200% 0}}' +
      '.avn14{color:#FF8A7A}.avn15{color:#3BFFE1;text-shadow:0 0 8px rgba(59,255,225,.5)}.avn16{background-image:linear-gradient(90deg,#FF8FD1,#C9A6FF,#9BE3FF)}' +
      '.avn17{background-image:linear-gradient(0deg,#7B3FC4,#E8457C 45%,#FFD23F)}.avn19{background-image:linear-gradient(90deg,#1FC7B6,#2E6BD9 50%,#7CC8FF)}' +
      '.avn18{color:#fff;text-shadow:2px 0 #FF2E6A,-2px 0 #2EE6FF;animation:avgl 1.6s steps(1) infinite}@keyframes avgl{50%{text-shadow:-2px 0 #FF2E6A,2px 0 #2EE6FF}}' +
      // the balloon sways, jetpack flames flicker
      '.av .avbal{transform-box:fill-box;transform-origin:50% 100%;animation:avbal 2.4s ease-in-out infinite alternate}@keyframes avbal{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}' +
      '.av .avjet{transform-box:fill-box;transform-origin:50% 0;animation:avjet .18s ease-in-out infinite alternate}@keyframes avjet{to{transform:scaleY(.7)}}' +
      // pets bob, the propeller spins, the robot light blinks, ghosts float, bubblegum grows, laser eyes glow
      '.av .avpet{transform-box:fill-box;transform-origin:50% 100%;animation:avpet 1.8s ease-in-out infinite}@keyframes avpet{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px) rotate(-5deg)}}' +
      // companions in a list or a game: one light movement each. A live one (sfa-companions.js) is moved by its own loop
      '.av .avco-f .avcoi,.av .avco-b .avcoi{transform-box:fill-box;transform-origin:50% 100%}.av .avcoi .avpet{animation:none}' +
      '.av .avco-perch .avcoi,.av .avco-climb .avcoi{animation:avcob 2.2s ease-in-out infinite}@keyframes avcob{0%,100%{transform:none}50%{transform:translateY(-1.5px) rotate(-3deg)}}' +
      '.av .avco-prowl .avcoi,.av .avco-stroll .avcoi{animation:avcos 1.8s ease-in-out infinite}@keyframes avcos{0%,100%{transform:none}50%{transform:scale(1.04,.95)}}' +
      '.av .avco-float .avcoi{animation:avcof 2.6s ease-in-out infinite}@keyframes avcof{0%,100%{transform:none}50%{transform:translateY(-5px)}}' +
      '.av.avlive .avcoi,.av.avstill .avcoi{animation:none}' +
      '.av .avpr{transform-box:fill-box;transform-origin:center;animation:avpr .5s linear infinite}@keyframes avpr{50%{transform:scaleX(.12)}}' +
      '.av .avbl{animation:avbl 1.2s steps(1) infinite}@keyframes avbl{50%{opacity:.3}}' +
      '.av .avgh{animation:avgh 2.6s ease-in-out infinite alternate}@keyframes avgh{to{transform:translateY(-6px)}}' +
      '.av .avbb{transform-box:fill-box;transform-origin:50% 0;animation:avbb 2.4s ease-in-out infinite}@keyframes avbb{0%,100%{transform:scale(.85)}50%{transform:scale(1.08)}}' +
      '.av .avlz{animation:avlz 1s ease-in-out infinite alternate}@keyframes avlz{from{opacity:.15}to{opacity:.55}}' +
      // the Lane Clash team intro: each name under its avatar, marching in one after another
      '.lcrost span.hasav{display:flex;flex-direction:column;align-items:center;gap:0;padding:0 2px;background:none}.lcrost .lcav{display:block;animation:lcavin .55s cubic-bezier(.2,1.6,.4,1) both}' +
      '.lcrost span.hasav em{font-style:normal;padding:1px 8px;border-radius:99px;background:rgba(255,255,255,.12);font-size:.85em}' +
      '@keyframes lcavin{from{opacity:0;transform:translateY(24px) scale(.4)}to{opacity:1;transform:none}}' +
      // moves: the whole character (feet and all) bounces, wiggles, floats… one keyframe set per move
      '.av .avps,.av .avwv,.av .avfl{transform-box:fill-box;transform-origin:50% 100%}' +
      '.av .avp1{animation:avp1 .55s ease-in-out infinite alternate}@keyframes avp1{from{transform:translateY(0) scale(1.04,.96)}to{transform:translateY(-9px) scale(.98,1.03)}}' +
      '.av .avwv{transform-origin:10% 100%;animation:avwv .45s ease-in-out infinite alternate}@keyframes avwv{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}' +
      '.av .avp3{animation:avp3 .45s ease-in-out infinite alternate}@keyframes avp3{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}' +
      '.av .avp4{animation:avp4 2s ease-in-out infinite alternate}@keyframes avp4{from{transform:translateY(-2px)}to{transform:translateY(-12px)}}' +
      '.av .avp5{animation:avp5 .32s ease-in-out infinite alternate}@keyframes avp5{to{transform:translateY(-6px)}}' +
      '.av .avp6{animation:avp6 2.6s linear infinite}@keyframes avp6{0%,62%{transform:scaleX(1)}72%{transform:scaleX(.05)}81%{transform:scaleX(-1)}90%{transform:scaleX(.05)}100%{transform:scaleX(1)}}' +
      '.av .avp7{animation:avp7 .36s ease-in-out infinite alternate}@keyframes avp7{to{transform:rotate(7deg) translateY(2px)}}' +
      '.av .avp8{animation:avp8 .28s ease-in-out infinite alternate}@keyframes avp8{from{transform:translateX(-5px)}to{transform:translateX(5px)}}' +
      '.av .avp9{animation:avp9 1s cubic-bezier(.3,0,.4,1) infinite}@keyframes avp9{0%,100%{transform:translateY(0) scale(1.08,.9)}45%{transform:translateY(-22px) scale(.95,1.07)}}' +
      '.av .avp10{animation:avp10 .5s ease-in-out infinite alternate}@keyframes avp10{to{transform:scale(1.07)}}' +
      '.av .avp11{animation:avp11 1.8s linear infinite alternate}@keyframes avp11{from{transform:translateX(12px)}to{transform:translateX(-12px)}}.av .avp11 .avft.l{animation:avstep .3s ease-in-out infinite alternate}.av .avp11 .avft.r{animation:avstep .3s ease-in-out infinite alternate-reverse}' +
      '.av .avp12{animation:avp12 1s ease-in-out infinite}@keyframes avp12{0%,100%{transform:rotate(-7deg)}25%{transform:rotate(0) translateY(-10px)}50%{transform:rotate(7deg)}75%{transform:rotate(0) translateY(-10px)}}' +
      '.av .avp13{animation:avp13 2.8s ease-in-out infinite alternate}@keyframes avp13{from{transform:translateY(-5px) rotate(-2deg)}to{transform:translateY(-15px) rotate(2deg)}}' +
      '.av .avfl{animation:avfl .5s ease-in-out infinite alternate}@keyframes avfl{to{transform:scale(1.03,1.08)}}' +
      // the profile card
      '.pfc{position:relative;display:inline-flex;align-items:center;gap:12px;max-width:100%;padding:10px 16px 10px 10px;border-radius:18px;background:linear-gradient(135deg,#2a2140,#1B1824 70%);border:2px solid #4a3f78;color:#F3EFE7;text-align:left;box-sizing:border-box;vertical-align:top}' +
      '.pfc .pfcav{flex:0 0 auto;line-height:0}.pfc .pfcin{display:flex;flex-direction:column;gap:2px;min-width:0}' +
      '.pfc .pfcnm{font:400 24px/1.1 "Luckiest Guy",system-ui,sans-serif;letter-spacing:.02em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '.pfc .pfctt{font:800 13px/1.25 "Bricolage Grotesque",system-ui,sans-serif;color:#FFC94A}.pfc .pfcph{font:600 14px/1.3 "Bricolage Grotesque",system-ui,sans-serif;font-style:italic;color:#D9D3E8}' +
      '.pfc .pfcbd{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-top:2px}.pfc .pfcbd i{font-style:normal;font-size:18px;line-height:1;padding:4px;border-radius:9px;background:rgba(255,255,255,.1)}' +
      '.pfc .pfcbd em{font:700 12px "Bricolage Grotesque",system-ui,sans-serif;font-style:normal;color:#ABA5BC;padding:3px 8px;border-radius:99px;background:rgba(255,255,255,.07)}' +
      '.pfc .pfcst{font:700 12px "Bricolage Grotesque",system-ui,sans-serif;color:#7CF2A2;margin-top:2px}' +
      '.pfc .pfctag{position:absolute;top:-9px;right:12px;padding:2px 9px;border-radius:99px;background:#FFC94A;color:#231800;font:800 11px "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase}' +
      '.pfc-s{gap:8px;padding:5px 12px 5px 5px;border-radius:14px}.pfc-s .pfcnm{font-size:17px}.pfc-s .pfctt{font-size:11px}.pfc-s .pfcph,.pfc-s .pfcbd em{display:none}.pfc-s .pfcbd i{font-size:13px;padding:2px}' +
      '.pfc-l{gap:18px;padding:14px 22px 14px 14px}.pfc-l .pfcnm{font-size:34px}.pfc-l .pfctt{font-size:16px}.pfc-l .pfcph{font-size:17px}.pfc-l .pfcbd i{font-size:24px}' +
      '@media (max-width:420px){.pfc-l{gap:10px;padding:10px}.pfc-l .pfcav svg{width:110px;height:auto}.pfc-l .pfcnm{font-size:26px}}' +
      '@media (prefers-reduced-motion:reduce){.av .avcoi,.av .avps,.av .avwv,.av .avfl,.av .avp11 .avft{animation:none!important}}' +
      '@media (prefers-reduced-motion:reduce){.av .avtr,.av.walk .avft,.av.walk .avbod,.lcrost .lcav,.av .avpet,.av .avpr,.av .avbl,.av .avgh,.av .avbb,.av .avlz,.avn13,.avn18,.av .avbal,.av .avjet{animation:none}.av .avtr{opacity:.8}}';
    // the new items' CSS; a key ending in Reduce is a list of selectors to stop for people who ask for less motion
    s.textContent += Object.keys(MORE.css).map(function (k) { return /Reduce$/.test(k) ? '@media (prefers-reduced-motion:reduce){' + MORE.css[k] + '{animation:none!important}}' : MORE.css[k]; }).join('');
    (document.head || document.documentElement).appendChild(s);
  }
  /* ---------- the second wardrobe: new items (MORE.items), their art (MORE.draw), extra table rows and move CSS ---------- */
/*@MORE-BEGIN@*/
  /* --- frag-data --- */
  /* Colours, hair colours, outfit colours, name colours, trails, pets, titles and catchphrases: CAT.b 36-71, c 18-35,
     q 18-35, n 20-39, t 36-71, p 36-71, u 30-59, y 33-65 */
  MORE.items.b = [
    { n: 'Butter', c: '#FFE88A', p: 30 }, { n: 'Apricot', c: '#FFB067', p: 30 }, { n: 'Rose', c: '#FF6F91', p: 30 }, { n: 'Ruby', c: '#C2185B', p: 50 },
    { n: 'Plum', c: '#8E44AD', p: 50 }, { n: 'Lavender', c: '#B39DFF', p: 30 }, { n: 'Periwinkle', c: '#8FA8FF', p: 30 }, { n: 'Cobalt', c: '#1F4FD1', p: 50 },
    { n: 'Denim', c: '#4A6FA5', p: 40 }, { n: 'Turquoise', c: '#2ED9C3', p: 30 }, { n: 'Seafoam', c: '#8FF0C8', p: 30 }, { n: 'Jade', c: '#15A86B', p: 40 },
    { n: 'Olive', c: '#8A9A3B', p: 40 }, { n: 'Moss', c: '#5E7D3A', p: 40 }, { n: 'Pistachio', c: '#C3E88D', p: 30 }, { n: 'Lemon', c: '#FFF04D', p: 30 },
    { n: 'Pumpkin', c: '#FF7A1A', p: 30 }, { n: 'Rust', c: '#B5502A', p: 40 }, { n: 'Brick', c: '#A3392B', p: 40 }, { n: 'Bronze', c: '#B07D3A', p: 60 },
    { n: 'Slate', c: '#6C7A89', p: 40 }, { n: 'Charcoal', c: '#3A3A48', p: 60 }, { n: 'Cream', c: '#FFF6DC' }, { n: 'Blush', c: '#FFC8C8' },
    { n: 'Watermelon', c: '#FF6B81', fx: 'melon', p: 100, lv: 2 }, { n: 'Mint choc chip', c: '#A8F0D0', fx: 'mintchoc', p: 100, lv: 2 }, { n: 'Bubbles', c: '#7CC8FF', fx: 'bubbly', p: 100, lv: 2 },
    { n: 'Zebra', c: '#FFFFFF', fx: 'zebra', p: 120, lv: 3 }, { n: 'Leopard', c: '#F2C27A', fx: 'leopard', p: 120, lv: 3 }, { n: 'Marble', c: '#EEF0F4', fx: 'marble', p: 150, lv: 3 },
    { n: 'Lava lamp', c: '#FF5B8A', fx: 'lavalamp', p: 150, lv: 4 }, { n: 'Deep sea', c: '#1F6FB8', fx: 'deepsea', p: 150, lv: 4 }, { n: 'Neon dream', c: '#FF4FD8', fx: 'neondream', p: 200, lv: 5 },
    { n: 'Peach ombre', c: '#FFB38A', fx: 'peachy', p: 120, lv: 3 }, { n: 'Starry night', c: '#1B2A6B', fx: 'starry', p: 250, lv: 6 },
    { n: 'Pixel', c: '#53B7FF', fx: 'pixel', u: ['glv', 30], r: 3 }];
  // their patterned and gradient fills (FX: g = gradient stops, v = top to bottom, x = drawing kept inside the body)
  FX.melon = { g: [[0, '#FF8FA3'], [.82, '#FF5B78'], [.83, '#FFFFFF'], [.9, '#FFFFFF'], [.91, '#3BAF5A'], [1, '#2A8A45']], v: 1,
    x: '<g fill="#2b1d1d">' + [[40, 62], [62, 56], [82, 66], [32, 88], [54, 84], [76, 90], [92, 96], [44, 110], [66, 112], [86, 116]].map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="2" ry="3.2"/>'; }).join('') + '</g>' };
  FX.mintchoc = { x: '<g fill="#4A2C1A">' + [[36, 58, 0], [70, 52, 30], [90, 74, -20], [28, 96, 15], [58, 92, 40], [84, 104, 0], [42, 124, -30], [70, 128, 10], [96, 124, 25]].map(function (p) {
    return '<rect x="' + (p[0] - 3) + '" y="' + (p[1] - 2) + '" width="6" height="4" rx="1" transform="rotate(' + p[2] + ' ' + p[0] + ' ' + p[1] + ')"/>'; }).join('') + '</g>' };
  FX.bubbly = { g: [[0, '#B9E6FF'], [1, '#4FA8F0']], v: 1, x: '<g fill="none" stroke="#fff" stroke-width="2" opacity=".75">' + [[34, 60, 7], [80, 52, 5], [92, 86, 8], [30, 104, 5], [62, 120, 9], [88, 126, 4], [50, 74, 3]].map(function (b) {
    return '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '"/>'; }).join('') + '</g>' };
  FX.zebra = { x: '<g fill="#22222E">' + [[20, 40], [36, 34], [56, 30], [76, 34], [94, 42]].map(function (p, i) {
    return '<path d="M' + p[0] + ' ' + (p[1] + 10) + ' Q' + (p[0] + 14 - i * 4) + ' ' + (p[1] + 50) + ' ' + (p[0] + 2) + ' ' + (p[1] + 112) + ' L' + (p[0] + 9) + ' ' + (p[1] + 112) + ' Q' + (p[0] + 22 - i * 4) + ' ' + (p[1] + 50) + ' ' + (p[0] + 7) + ' ' + (p[1] + 10) + ' Z"/>'; }).join('') + '</g>' };
  FX.leopard = { x: [[34, 58], [64, 50], [88, 64], [26, 92], [52, 86], [80, 94], [40, 118], [68, 120], [94, 116], [60, 138]].map(function (p) {
    return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="6" ry="5" fill="#B5702A"/><path d="M' + (p[0] - 6) + ' ' + (p[1] - 2) + ' A6 5 0 0 1 ' + (p[0] + 5) + ' ' + (p[1] - 4) + ' M' + (p[0] + 6) + ' ' + (p[1] + 1) + ' A6 5 0 0 1 ' + (p[0] - 3) + ' ' + (p[1] + 5) + '" fill="none" stroke="#2b1d12" stroke-width="2.4" stroke-linecap="round"/>'; }).join('') };
  FX.marble = { x: '<g fill="none" stroke-linecap="round"><path d="M14 60 Q40 74 52 62 T96 70 T120 58" stroke="#B9C2D0" stroke-width="3"/><path d="M10 100 Q34 90 50 104 T90 98 T118 110" stroke="#C9A6FF" stroke-width="2.4" opacity=".7"/>' +
    '<path d="M20 128 Q46 120 64 132 T104 126" stroke="#B9C2D0" stroke-width="2"/><path d="M60 40 Q64 56 58 70" stroke="#D6DCE6" stroke-width="1.6"/></g>' };
  FX.lavalamp = { g: [[0, '#7B3FC4'], [1, '#FF5B8A']], v: 1, x: '<g fill="#FFB020" opacity=".85"><ellipse cx="44" cy="70" rx="12" ry="15"/><ellipse cx="80" cy="96" rx="15" ry="12"/><ellipse cx="50" cy="124" rx="16" ry="10"/><circle cx="86" cy="56" r="6"/></g>' };
  FX.deepsea = { g: [[0, '#3BB8E8'], [.5, '#1F6FB8'], [1, '#0E2A5C']], v: 1, x: '<g fill="#fff" opacity=".5"><circle cx="36" cy="66" r="2.5"/><circle cx="42" cy="56" r="1.6"/><circle cx="84" cy="80" r="2"/><circle cx="88" cy="70" r="1.2"/></g>' };
  FX.neondream = { g: [[0, '#FF4FD8'], [.5, '#9B6BFF'], [1, '#2EE6FF']], x: SHINE };
  FX.peachy = { g: [[0, '#FFE0C4'], [.5, '#FFB38A'], [1, '#FF7A6B']], v: 1, x: SHINE };
  FX.starry = { g: [[0, '#0E1440'], [1, '#2B3F9A']], v: 1, x: '<g fill="#FFF3B0">' + [[30, 60, 1.6], [50, 48, 1.1], [78, 56, 1.8], [94, 80, 1.2], [36, 92, 1.3], [66, 84, 1], [86, 108, 1.6], [46, 120, 1.2], [70, 130, 1.4]].map(function (s) {
    return '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="' + s[2] + '"/>'; }).join('') + '<text x="62" y="70" font-size="12" text-anchor="middle">✦</text></g>' +
    '<path d="M20 112 Q40 96 58 108 T98 100" fill="none" stroke="#7CC8FF" stroke-width="2" opacity=".6"/>' };
  FX.pixel = { x: (function () { var o = '', c = ['#7CC8FF', '#2E6BD9', '#53B7FF', '#A8DCFF']; for (var y = 28; y < 146; y += 10) for (var x = 14; x < 106; x += 10) o += '<rect x="' + x + '" y="' + y + '" width="10" height="10" fill="' + c[hash('px' + x + '_' + y) % 4] + '"/>'; return o; })() };

  MORE.items.c = [{ n: 'Platinum', c: '#E9E4D4' }, { n: 'Strawberry blonde', c: '#E8A065' }, { n: 'Copper', c: '#B8562A' }, { n: 'Chestnut', c: '#6E3B1F' },
    { n: 'Blue-black', c: '#1E2433' }, { n: 'Ash brown', c: '#8A7A6A' }, { n: 'Honey', c: '#D9A44E' }, { n: 'Grey', c: '#8E939C' },
    { n: 'Mint', c: '#8FF0C8', p: 30 }, { n: 'Lavender', c: '#C3A6FF', p: 30 }, { n: 'Peach', c: '#FFB38A', p: 30 }, { n: 'Baby blue', c: '#9BD4FF', p: 30 },
    { n: 'Lime', c: '#B6FF2E', p: 40 }, { n: 'Magenta', c: '#E83FB0', p: 30 }, { n: 'Navy', c: '#2C3E8F', p: 30 }, { n: 'Coral', c: '#FF7A6B', p: 30 },
    { n: 'Galaxy ombre', c: '#6B3FD6', g: [[0, '#2B1A6B'], [.55, '#6B3FD6'], [1, '#1FA3C9']], p: 120, lv: 3 },
    { n: 'Mermaid ombre', c: '#1FC7B6', g: [[0, '#1FC7B6'], [.6, '#53B7FF'], [1, '#9B6BFF']], p: 120, lv: 3 }];

  MORE.items.q = [{ n: 'Mustard', c: '#D9A520' }, { n: 'Coral', c: '#FF7A6B' }, { n: 'Mint', c: '#8FF0C8' }, { n: 'Lemon', c: '#FFF04D' }, { n: 'Navy', c: '#1F2A5C' },
    { n: 'Maroon', c: '#7A1F2B' }, { n: 'Olive', c: '#6B7A2E' }, { n: 'Sand', c: '#E3CFA0' }, { n: 'Peach', c: '#FFB38A' }, { n: 'Lavender', c: '#B39DFF' },
    { n: 'Turquoise', c: '#2ED9C3' }, { n: 'Rose', c: '#FF6F91' }, { n: 'Cream', c: '#FFF6DC' }, { n: 'Denim', c: '#4A6FA5' }, { n: 'Rust', c: '#B5502A' },
    { n: 'Plum', c: '#6E2A8A' }, { n: 'Sage', c: '#9CB88A' }, { n: 'Hot pink', c: '#FF2E93' }];

  MORE.items.n = [{ n: 'Peach', p: 20 }, { n: 'Lemon', p: 20 }, { n: 'Lavender', p: 20 }, { n: 'Mint glow', p: 40 }, { n: 'Hot pink glow', p: 40 },
    { n: 'Ruby', p: 20 }, { n: 'Turquoise', p: 20 }, { n: 'Watermelon', p: 80, lv: 2 }, { n: 'Mint choc', p: 80, lv: 2 }, { n: 'Lava', p: 120, lv: 3 },
    { n: 'Forest', p: 80, lv: 2 }, { n: 'Neon sign', p: 150, lv: 4 }, { n: 'Gold shimmer', p: 250, lv: 7 }, { n: 'Silver shine', p: 150, lv: 4 }, { n: 'Outline', p: 60 },
    { n: 'Shadow pop', p: 60 }, { n: 'Bubble', p: 60 }, { n: 'Chalk', p: 40 }, { n: 'Electric', p: 200, lv: 6 }, { n: 'Aurora', u: ['days', 25], r: 4 }];
  MORE.css.n = '.avn27,.avn28,.avn29,.avn30,.avn32,.avn33,.avn39{-webkit-background-clip:text;background-clip:text;color:transparent}' +
    '.avn20{color:#FFB38A}.avn21{color:#FFF04D}.avn22{color:#C3A6FF}.avn23{color:#9CFFC4;text-shadow:0 0 8px rgba(124,242,162,.8)}.avn24{color:#FF8FD1;text-shadow:0 0 8px rgba(255,79,180,.85)}' +
    '.avn25{color:#FF4D6A}.avn26{color:#2ED9C3}' +
    '.avn27{background-image:linear-gradient(0deg,#3BAF5A 0,#3BAF5A 18%,#fff 18%,#fff 26%,#FF5B78 26%)}.avn28{background-image:linear-gradient(90deg,#A8F0D0,#6BD9A8 60%,#8A5A3A)}' +
    '.avn29{background-image:linear-gradient(0deg,#B8160A,#FF5B1F 40%,#FFB020 75%,#FFF3A0)}.avn30{background-image:linear-gradient(90deg,#2F8F4E,#7FE04A 50%,#2F8F4E)}' +
    '.avn31{color:#FFE4FA;text-shadow:0 0 4px #FF4FD8,0 0 10px #FF4FD8,0 0 18px rgba(255,79,216,.6);animation:avneon 3s ease-in-out infinite}@keyframes avneon{50%{text-shadow:0 0 3px #FF4FD8,0 0 6px rgba(255,79,216,.6)}}' +
    '.avn32{background-image:linear-gradient(100deg,#B8860B 0,#FFE58A 25%,#FFC107 45%,#FFF7C2 55%,#B8860B 80%);background-size:250% 100%;animation:avshim 3.5s linear infinite}@keyframes avshim{to{background-position:-250% 0}}' +
    '.avn33{background-image:linear-gradient(100deg,#8A93A3,#fff 45%,#C9D2DD 60%,#8A93A3)}' +
    '.avn34{color:#fff;-webkit-text-stroke:1.5px #141428;paint-order:stroke fill}.avn35{color:#FFE14D;text-shadow:3px 3px 0 #FF4D6A}.avn36{color:#fff;text-shadow:0 0 0 #fff,2px 2px 0 #53B7FF,-1px -1px 0 #2E6BD9}' +
    '.avn37{color:#ECEAE4;text-shadow:0 1px 2px rgba(255,255,255,.35);letter-spacing:.03em}' +
    '.avn38{color:#BFF8FF;text-shadow:0 0 6px #2EE6FF,0 0 14px rgba(46,230,255,.7);animation:avelec 2.4s ease-in-out infinite}@keyframes avelec{50%{text-shadow:0 0 3px #2EE6FF,0 0 22px rgba(46,230,255,.9)}}' +
    '.avn39{background-image:linear-gradient(90deg,#1FE0A0,#3B8BFF,#A24BFF,#1FE0A0);background-size:300% 100%;animation:avholo 5s linear infinite}' +
    '@media (prefers-reduced-motion:reduce){.avn31,.avn32,.avn38,.avn39{animation:none}}';

  MORE.items.t = [{ n: 'Donuts', e: '🍩', p: 60 }, { n: 'Strawberries', e: '🍓', p: 60 }, { n: 'Watermelon', e: '🍉', p: 60 }, { n: 'Tacos', e: '🌮', p: 80 }, { n: 'Popcorn', e: '🍿', p: 60 },
    { n: 'Cupcakes', e: '🧁', p: 80 }, { n: 'Sweets', e: '🍬', p: 60 }, { n: 'Ice cream', e: '🍦', p: 60 }, { n: 'Balloons', e: '🎈', p: 60 }, { n: 'Bows', e: '🎀', p: 60 },
    { n: 'Sunflowers', e: '🌻', p: 60 }, { n: 'Hibiscus', e: '🌺', p: 60 }, { n: 'Maple leaves', e: '🍁', p: 60 }, { n: 'Cacti', e: '🌵', p: 60 }, { n: 'Mushrooms', e: '🍄', p: 80 },
    { n: 'Shells', e: '🐚', p: 60 }, { n: 'Waves', e: '🌊', p: 80 }, { n: 'Clouds', e: '☁️' }, { n: 'Suns', e: '☀️' }, { n: 'Planets', e: '🪐', p: 150, lv: 3 },
    { n: 'UFOs', e: '🛸', p: 150, lv: 3 }, { n: 'Dice', e: '🎲', p: 80 }, { n: 'Puzzle pieces', e: '🧩', p: 80 }, { n: 'Pencils', e: '✏️' }, { n: 'Set squares', e: '📐' },
    { n: 'Numbers', e: '🔢', p: 40 }, { n: 'Divide signs', e: '➗' }, { n: 'Times signs', e: '✖️' }, { n: 'Basketballs', e: '🏀', p: 60 }, { n: 'Controllers', e: '🎮', p: 80 },
    { n: 'Headphones', e: '🎧', p: 80 }, { n: 'Paint splats', e: '🎨', p: 80 }, { n: 'Books', e: '📚', p: 60 }, { n: 'Crystal balls', e: '🔮', p: 200, lv: 5 }, { n: 'Dizzy stars', e: '💫', p: 120, lv: 3 },
    { n: 'Medals', e: '🏅', u: ['quests', 25], r: 3 }];

  MORE.items.p = [{ n: 'Mouse', e: '🐭', p: 40 }, { n: 'Piglet', e: '🐷', p: 40 }, { n: 'Calf', e: '🐮', p: 50 }, { n: 'Hen', e: '🐔', p: 40 }, { n: 'Swan', e: '🦢', p: 80 },
    { n: 'Giraffe', e: '🦒', p: 100, lv: 2 }, { n: 'Zebra', e: '🦓', p: 100, lv: 2 }, { n: 'Elephant', e: '🐘', p: 120, lv: 3 }, { n: 'Rhino', e: '🦏', p: 120, lv: 3 }, { n: 'Hippo', e: '🦛', p: 120, lv: 3 },
    { n: 'Croc', e: '🐊', p: 120, lv: 3 }, { n: 'Lizard', e: '🦎', p: 60 }, { n: 'Snake', e: '🐍', p: 80 }, { n: 'Long-neck dino', e: '🦕', p: 200, lv: 5 }, { n: 'Whale', e: '🐳', p: 150, lv: 4 },
    { n: 'Dolphin', e: '🐬', p: 100, lv: 2 }, { n: 'Shark pup', e: '🦈', p: 150, lv: 4 }, { n: 'Squid', e: '🦑', p: 100, lv: 2 }, { n: 'Lobster', e: '🦞', p: 80 }, { n: 'Pufferfish', e: '🐡', p: 80 },
    { n: 'Squirrel', e: '🐿️', p: 60 }, { n: 'Skunk', e: '🦨', p: 60 }, { n: 'Badger', e: '🦡', p: 80 }, { n: 'Kangaroo', e: '🦘', p: 100, lv: 2 }, { n: 'Deer', e: '🦌', p: 80 },
    { n: 'Goat', e: '🐐', p: 60 }, { n: 'Lamb', e: '🐑', p: 40 }, { n: 'Dove', e: '🕊️', p: 60 }, { n: 'Wolf pup', e: '🐺', p: 120, lv: 3 }, { n: 'Bear cub', e: '🐻', p: 80 },
    { n: 'Raccoon', e: '🦝', p: 80 }, { n: 'Leopard', e: '🐆', p: 150, lv: 4 }, { n: 'Hatchling', e: '🐣' }, { n: 'Caterpillar', e: '🐛' },
    { n: 'Alien buddy', e: '👽', u: ['team', 10], r: 3 }, { n: 'Ghost buddy', e: '👻', u: ['streak', 7], r: 3 }];

  MORE.items.u = [{ n: 'Fraction Fixer' }, { n: 'Variable Voyager' }, { n: 'Graph Gardener' }, { n: 'Pi Pioneer' }, { n: 'Integer Inspector' }, { n: 'Ratio Ranger' },
    { n: 'Angle Ace' }, { n: 'Careful Checker' }, { n: 'Big Thinker' }, { n: 'Silent Solver' }, { n: 'Prime Detective', p: 40 }, { n: 'Coordinate Captain', p: 40 },
    { n: 'Y-Intercept Hunter', p: 40 }, { n: 'Mean Machine', p: 40 }, { n: 'Median Master', p: 40 }, { n: 'Inequality Boss', p: 60 }, { n: 'Balance Keeper', p: 60 },
    { n: 'Proof Seeker', p: 60 }, { n: 'Calculator Whisperer', p: 60 }, { n: 'Estimation Expert', p: 60 }, { n: 'Speedy Solver', p: 100, lv: 3 }, { n: 'Maths Magician', p: 150, lv: 4 },
    { n: 'Slope Ninja', p: 150, lv: 4 }, { n: 'Grand Mathemagician', p: 250, lv: 8 }, { n: 'Kind Teammate', u: ['team', 3], r: 1 }, { n: 'Helper of the Day', u: ['team', 12], r: 2 },
    { n: 'Steady Climber', u: ['ups', 8], r: 3 }, { n: 'Brain on Fire', u: ['streak', 10], r: 4 }, { n: 'Quest Legend', u: ['quests', 40], r: 4 }, { n: 'Arcade Royalty', u: ['glv', 40], r: 4 }];

  MORE.items.y = [{ n: 'Show your working!' }, { n: 'Check the units.' }, { n: 'I see a pattern…' }, { n: 'Does it balance?' }, { n: 'Draw a picture first.' },
    { n: 'What if x is zero?' }, { n: 'That\'s a function.' }, { n: 'Steady wins.' }, { n: 'Maths is my sport.' }, { n: 'Let me cook.' }, { n: 'Big brain time.' },
    { n: 'Calculating… done.' }, { n: 'Asking is smart.' }, { n: 'I like the hard ones.' }, { n: 'Hold on, let me check.' }, { n: 'Graphs tell stories.' },
    { n: 'Stay curious.' }, { n: 'Rise, run, repeat.' }, { n: 'Brb, solving for x.' }, { n: 'Teamwork makes it work.' }, { n: 'Small steps, big gains.' },
    { n: 'Patience is a superpower.' }, { n: 'Haydi!' }, { n: 'Andiamo!' }, { n: 'Kom igen!' },
    { n: 'Positive vibes, negative numbers.', p: 30 }, { n: 'No calculator? No problem.', p: 30 }, { n: 'Greater than or equal to the task.', p: 40 },
    { n: 'The answer is… probably.', p: 40 }, { n: 'I respect the order of operations.', p: 60 },
    { n: 'Every mistake teaches me.', u: ['fix', 8], r: 2 }, { n: 'Errors? Just data.', u: ['retry', 15], r: 2 }, { n: 'Built different. Built by practice.', u: ['tries', 400], r: 3 }];
  /* --- frag-e --- */
/* Eyes: CAT.e items 19..37 */
MORE.items.e = [{ n: 'Smiling eyes' }, { n: 'Starry-eyed', p: 80, lv: 2 }, { n: 'Hypnotised', p: 60 }, { n: 'Cat eyes', p: 50 }, { n: 'Lovestruck', p: 60 },
  { n: 'Knocked out', p: 30 }, { n: 'Puppy eyes', p: 40 }, { n: 'Squeezed shut' }, { n: 'Odd pair' }, { n: 'Game face', p: 50 },
  { n: 'Alien gaze', p: 120, lv: 3 }, { n: 'Deep sleep', p: 20 }, { n: 'Shook', p: 30 }, { n: 'Prism eyes', p: 200, lv: 6 }, { n: 'Power glow', p: 250, lv: 7 },
  { n: 'Pixel eyes', p: 100, lv: 2 }, { n: 'Teary sparkle', p: 40 }, { n: 'Fired up', u: ['streak', 3], r: 2 }, { n: 'Galaxy eyes', p: 300, lv: 8 }];
MORE.draw.e = function (v, fill) {
  var s3 = ink(3);
  function white(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 10) + '" fill="#fff"' + s3 + '/>'; }
  function dot(x, y, r, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (c || INK) + '"/>'; }
  // a lower lid in the body colour, coming up to d below the middle of the eye
  function bot(x, y, d) {
    var h = Math.round(Math.sqrt(100 - d * d) * 10) / 10;
    return '<path d="M' + (x - h) + ' ' + (y + d) + ' A10 10 0 ' + (d < 0 ? 1 : 0) + ' 0 ' + (x + h) + ' ' + (y + d) + ' Z" fill="' + fill + '"' + s3 + '/>';
  }
  function one(x, y, s) {   // s: 1 for the left eye, -1 for the right
    switch (v) {
      case 19: return white(x, y) + dot(x + 1, y - 2, 5) + dot(x + 3, y - 5, 1.8, '#fff') + bot(x, y, 4);   // smiling eyes
      case 20: return white(x, y, 11) + dot(x, y + 1, 7, '#3B8BFF') + dot(x, y + 1, 3.5) +   // starry-eyed
        '<path d="M' + (x + 3) + ' ' + (y - 9) + ' Q' + (x + 4) + ' ' + (y - 4) + ' ' + (x + 9) + ' ' + (y - 3) + ' Q' + (x + 4) + ' ' + (y - 2) + ' ' + (x + 3) + ' ' + (y + 3) +
        ' Q' + (x + 2) + ' ' + (y - 2) + ' ' + (x - 3) + ' ' + (y - 3) + ' Q' + (x + 2) + ' ' + (y - 4) + ' ' + (x + 3) + ' ' + (y - 9) + ' Z" fill="#fff"/>' + dot(x - 4, y + 5, 1.5, '#fff');
      case 21: return '<circle cx="' + x + '" cy="' + y + '" r="10.5" fill="#9B6BFF"' + s3 + '/>' + dot(x, y, 7.6, '#fff') + dot(x, y, 5, '#9B6BFF') + dot(x, y, 2.4, '#fff');   // hypnotised
      case 22: return '<path d="M' + (x - 11) + ' ' + y + ' Q' + x + ' ' + (y - 12) + ' ' + (x + 11) + ' ' + y + ' Q' + x + ' ' + (y + 12) + ' ' + (x - 11) + ' ' + y + ' Z" fill="#B6E84A"' + s3 + '/>' +   // cat eyes
        '<ellipse cx="' + x + '" cy="' + y + '" rx="2.2" ry="7" fill="' + INK + '"/>' + dot(x + 4, y - 3, 1.6, '#fff');
      case 23: return white(x, y) + '<path d="M' + x + ' ' + (y + 6) + ' C' + (x - 9) + ' ' + (y - 1) + ' ' + (x - 5) + ' ' + (y - 8) + ' ' + x + ' ' + (y - 3) +   // lovestruck
        ' C' + (x + 5) + ' ' + (y - 8) + ' ' + (x + 9) + ' ' + (y - 1) + ' ' + x + ' ' + (y + 6) + ' Z" fill="#FF3B6B"/>' + dot(x + 2.5, y - 3.5, 1.3, '#fff');
      case 24: return '<path d="M' + (x - 7) + ' ' + (y - 7) + ' L' + (x + 7) + ' ' + (y + 7) + ' M' + (x + 7) + ' ' + (y - 7) + ' L' + (x - 7) + ' ' + (y + 7) + '" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/>';   // knocked out
      case 25: return white(x, y, 11) + dot(x, y + 1, 7.5) + dot(x + 3, y - 2, 3, '#fff') + dot(x - 3, y + 4, 1.5, '#fff') +   // puppy eyes: big and hopeful, brows up in the middle
        '<path d="M' + (x - s * 10) + ' 65 L' + (x + s * 8) + ' 60" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>';
      case 26: return '<path d="M' + (x - s * 7) + ' ' + (y - 7) + ' L' + (x + s * 6) + ' ' + y + ' L' + (x - s * 7) + ' ' + (y + 7) + '" fill="none" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>';   // > <
      case 27: return white(x, y) + dot(x + 1, y + 1, 6, s > 0 ? '#3B8BFF' : '#A0642D') + dot(x + 1, y + 1, 3) + dot(x + 3, y - 2, 1.8, '#fff');   // odd pair
      case 28: return '<path d="M' + (x - 11) + ' ' + (y - (s > 0 ? 12 : 10)) + ' L' + (x + 11) + ' ' + (y - (s > 0 ? 10 : 12)) + '" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +   // game face
        '<rect x="' + (x - 11) + '" y="' + (y - 4) + '" width="22" height="8" rx="3" fill="#fff"' + s3 + '/><circle class="avlz" cx="' + x + '" cy="' + y + '" r="6" fill="#3BFF8A"/>' + dot(x, y, 3, '#1E9E50');
      case 29: return '<ellipse cx="' + x + '" cy="' + y + '" rx="12" ry="7" fill="#1A1240"' + ink(2.5) + ' transform="rotate(' + (s * 25) + ' ' + x + ' ' + y + ')"/>' +   // alien gaze
        dot(x + 2, y - 3, 2.6, '#fff') + dot(x - 4, y + 2, 1.3, '#fff');
      case 30: return '<path d="M' + (x - 9) + ' ' + y + ' L' + (x + 9) + ' ' + y + '" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/>' +   // deep sleep
        '<path d="M' + (x - 5) + ' ' + y + ' L' + (x - 6) + ' ' + (y + 5) + ' M' + x + ' ' + y + ' L' + x + ' ' + (y + 5.5) + ' M' + (x + 5) + ' ' + y + ' L' + (x + 6) + ' ' + (y + 5) + '" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>' +
        (s < 0 ? '<g fill="' + INK + '" font-family="Arial,sans-serif" font-weight="900" text-anchor="middle"><text x="' + (x + 9) + '" y="' + (y - 12) + '" font-size="11">z</text><text x="' + (x + 15) + '" y="' + (y - 20) + '" font-size="8">z</text></g>' : '');
      case 31: return white(x, y, 12) + dot(x, y, 2.6) + '<path d="M' + (x - 9) + ' ' + (y - 17) + ' Q' + x + ' ' + (y - 23) + ' ' + (x + 9) + ' ' + (y - 17) + '" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>';   // shook
      case 32: return white(x, y, 11) + dot(x, y, 8.5, '#9B6BFF') + dot(x, y, 7, '#53B7FF') + dot(x, y, 5.5, '#4FD97A') + dot(x, y, 4, '#FFE14D') + dot(x, y, 2.6, '#FF5B5B') + dot(x + 4, y - 4, 1.8, '#fff');   // prism
      case 33: return '<circle class="avlz" cx="' + x + '" cy="' + y + '" r="16" fill="#9BF6FF"/><circle cx="' + x + '" cy="' + y + '" r="10" fill="#E9FDFF"' + s3 + '/>' + dot(x, y, 6, '#fff');   // power glow
      case 34: return '<rect x="' + (x - 9) + '" y="' + (y - 9) + '" width="18" height="18" fill="#fff"' + s3 + '/><rect x="' + (x - 3) + '" y="' + (y - 3) + '" width="8" height="8" fill="' + INK + '"/>' +   // pixel eyes
        '<rect x="' + (x + 1.5) + '" y="' + (y - 3) + '" width="2.5" height="2.5" fill="#fff"/>';
      case 35: return white(x, y, 11) + dot(x, y + 1, 7.5, '#3B6BD9') + dot(x, y + 1, 4) +   // teary sparkle: eyes welling up
        '<path d="M' + (x + 10) + ' ' + (y + 4) + ' Q' + x + ' ' + (y + 1) + ' ' + (x - 10) + ' ' + (y + 4) + ' A10.8 10.8 0 0 0 ' + (x + 10) + ' ' + (y + 4) + ' Z" fill="#7CC8FF" opacity=".75"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="11" fill="none"' + s3 + '/>' + dot(x + 3.5, y - 3.5, 3, '#fff') + dot(x - 3, y - 1, 1.5, '#fff') +
        '<path d="M' + (x - s * 12) + ' ' + (y + 5) + ' C' + (x - s * 15) + ' ' + (y + 9) + ' ' + (x - s * 14) + ' ' + (y + 12) + ' ' + (x - s * 12) + ' ' + (y + 12) + ' C' + (x - s * 10) + ' ' + (y + 12) + ' ' + (x - s * 9) + ' ' + (y + 9) + ' ' + (x - s * 12) + ' ' + (y + 5) + ' Z" fill="#7CC8FF"' + ink(1.5) + '/>';
      case 36: return white(x, y) + '<path d="M' + x + ' ' + (y + 7) + ' C' + (x - 7) + ' ' + (y + 6) + ' ' + (x - 6) + ' ' + (y - 2) + ' ' + (x - 2) + ' ' + (y - 7) + ' C' + (x - 1) + ' ' + (y - 3) + ' ' + (x + 1) + ' ' + (y - 3) + ' ' + (x + 2) + ' ' + (y - 5) +   // fired up
        ' C' + (x + 7) + ' ' + y + ' ' + (x + 6) + ' ' + (y + 6) + ' ' + x + ' ' + (y + 7) + ' Z" fill="#FF8A1F"' + ink(1.5) + '/>' +
        '<path d="M' + x + ' ' + (y + 6) + ' C' + (x - 3.5) + ' ' + (y + 5) + ' ' + (x - 3) + ' ' + y + ' ' + x + ' ' + (y - 2) + ' C' + (x + 3) + ' ' + (y + 1) + ' ' + (x + 3.5) + ' ' + (y + 5) + ' ' + x + ' ' + (y + 6) + ' Z" fill="#FFE14D"/>' +
        '<path d="M' + (x - s * 10) + ' 65 L' + (x + s * 9) + ' 67" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/>';
      case 37: return '<circle cx="' + x + '" cy="' + y + '" r="11" fill="#2B1A6B"' + s3 + '/><circle cx="' + x + '" cy="' + y + '" r="7" fill="#7B3FE4" opacity=".8"/>' +   // galaxy eyes
        '<path d="M' + (x + 3) + ' ' + (y - 8) + ' Q' + (x + 3.6) + ' ' + (y - 3.6) + ' ' + (x + 8) + ' ' + (y - 3) + ' Q' + (x + 3.6) + ' ' + (y - 2.4) + ' ' + (x + 3) + ' ' + (y + 2) +
        ' Q' + (x + 2.4) + ' ' + (y - 2.4) + ' ' + (x - 2) + ' ' + (y - 3) + ' Q' + (x + 2.4) + ' ' + (y - 3.6) + ' ' + (x + 3) + ' ' + (y - 8) + ' Z" fill="#fff"/>' +
        dot(x - 4, y + 3, 1.2, '#fff') + dot(x + 4, y + 5, 0.9, '#fff') + dot(x - 3, y - 5, 0.9, '#FFE14D') + dot(x + 1, y + 6.5, 0.8, '#9BF6FF');
    }
    return '';
  }
  return one(45, 78, 1) + one(75, 78, -1);
};
  /* --- frag-m --- */
/* Mouth: CAT.m items 19..37 */
MORE.items.m = [{ n: 'Gap tooth' }, { n: 'Blep', p: 30 }, { n: 'Grumpy' }, { n: 'Yell', p: 30 }, { n: 'Kissy', p: 30 },
  { n: 'Snaggletooth', p: 30 }, { n: 'Gold tooth', p: 100, lv: 2 }, { n: 'Smug', p: 20 }, { n: 'Shark grin', p: 120, lv: 3 }, { n: 'Cheese!' },
  { n: 'Yum', p: 40 }, { n: 'Pixel smile', p: 80, lv: 2 }, { n: 'Yikes', p: 20 }, { n: 'Underbite', p: 30 }, { n: 'Lopsided grin', p: 30 },
  { n: 'Robot speaker', p: 150, lv: 4 }, { n: 'Rainbow tongue', p: 200, lv: 5 }, { n: 'Party blower', p: 60 }, { n: 'Megawatt smile', u: ['days', 8], r: 2 }];
MORE.draw.m = function (v, dk) {
  // same rule as mouth(): on a dark body the line is cream and a filled mouth gets a cream edge
  var MI = dk ? MLIGHT : INK, edge = dk ? ' stroke="' + MLIGHT + '" stroke-width="2.5" stroke-linejoin="round"' : '';
  var OL3 = dk ? ' stroke="' + MLIGHT + '" stroke-width="3" stroke-linejoin="round"' : ink(3);
  var s = ' stroke="' + MI + '" stroke-width="4.5" stroke-linecap="round"', smile = '<path d="M48 102 Q60 115 72 102" fill="none"' + s + '/>';
  var grin = '<path d="M46 100 Q60 122 74 100 Z" fill="' + INK + '"' + edge + '/>', teeth = '<path d="M49 101 L71 101 L69 106 L51 106 Z" fill="#fff"/>';
  function spark(x, y, r) { return '<path d="M' + x + ' ' + (y - r) + ' L' + (x + r * .3) + ' ' + (y - r * .3) + ' L' + (x + r) + ' ' + y + ' L' + (x + r * .3) + ' ' + (y + r * .3) + ' L' + x + ' ' + (y + r) +
    ' L' + (x - r * .3) + ' ' + (y + r * .3) + ' L' + (x - r) + ' ' + y + ' L' + (x - r * .3) + ' ' + (y - r * .3) + ' Z" fill="#FFE14D"' + ink(1) + '/>'; }
  var o, i;
  switch (v) {
    case 19: return grin + '<path d="M49 101 L58.5 101 L58 106 L51 106 Z M61.5 101 L71 101 L69 106 L62 106 Z" fill="#fff"/>';   // gap tooth
    case 20: return '<path d="M55 105 L55 110 Q60 116 65 110 L65 105 Z" fill="#FF6B8A"' + ink(2.2) + '/><path d="M60 106.5 L60 110" stroke="#D94A6A" stroke-width="1.6" stroke-linecap="round"/>' +   // blep
      '<path d="M48 104 Q60 108 72 104" fill="none"' + s + '/>';
    case 21: return '<path d="M48 111 Q60 100 72 111" fill="none"' + s + '/>';   // grumpy
    case 22: return '<ellipse cx="60" cy="109" rx="10" ry="12" fill="' + INK + '"' + edge + '/><path d="M52 101 Q60 98 68 101 L67 104 Q60 102 53 104 Z" fill="#fff"/><ellipse cx="60" cy="116" rx="6" ry="4" fill="#FF6B8A"/>';   // yell
    case 23: return '<path d="M57 100 Q65 101 61 105.5 Q65 110 57 111" fill="none"' + s + ' stroke-linejoin="round"/>' +   // kissy, with a floating heart
      '<g class="avgh"><path d="M73 104 C68 100 67 97 69.5 95.5 C71 94.7 72.5 95.5 73 97 C73.5 95.5 75 94.7 76.5 95.5 C79 97 78 100 73 104 Z" fill="#FF4D7A"' + ink(1.4) + '/></g>';
    case 24: return smile + '<path d="M61.5 108.6 L64.5 99 L69.5 105 Z" fill="#fff"' + ink(2) + '/>';   // snaggletooth
    case 25: return grin + teeth + '<path d="M60.5 101 L67 101 L66.5 106 L61 106 Z" fill="#FFC94A"/><path d="M62.5 102 L62.5 104" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>' + spark(73, 97, 4);   // gold tooth
    case 26: return '<path d="M48 106 L66 106 Q72 106 74 100" fill="none"' + s + ' stroke-linejoin="round"/><path d="M77 101 Q79 104 77 107" fill="none" stroke="' + MI + '" stroke-width="2.4" stroke-linecap="round"/>';   // smug
    case 27: return '<path d="M42 99 Q60 104 78 99 Q72 118 60 118 Q48 118 42 99 Z" fill="' + INK + '"' + (edge || ink(2)) + '/>' +   // shark grin
      '<path d="M45 100.5 L48 106 L51 101.6 L54 107 L57 102.2 L60 107.5 L63 102.2 L66 107 L69 101.6 L72 106 L75 100.5 Z" fill="#fff"/>' +
      '<path d="M50 113 L53 109 L56 115.6 L59 110 L62 115.8 L65 110 L68 115 L70 110 L71 112.5 Q66 116.8 60 116.8 Q54 116.8 50 113 Z" fill="#fff"/>';
    case 28: return '<path d="M44 101 Q60 120 76 101 Z" fill="#fff"' + OL3 + '/><path d="M52 102 L52 107.2 M60 102 L60 109.5 M68 102 L68 107.2" stroke="#B8C2D0" stroke-width="1.6" stroke-linecap="round"/>';   // cheese!
    case 29: return '<path d="M67 104 Q70 97 75 99 Q78 101 73 106 Z" fill="#FF6B8A"' + ink(2) + '/>' + smile;   // yum: a lick at the corner
    case 30: o = '<g fill="' + MI + '">';   // pixel smile
      [[44, 99], [48, 103], [52, 107], [56, 107], [60, 107], [64, 107], [68, 103], [72, 99]].forEach(function (p) { o += '<rect x="' + p[0] + '" y="' + p[1] + '" width="4.2" height="4.2"/>'; });
      return o + '</g>';
    case 31: return '<rect x="45" y="100" width="30" height="11" rx="4" fill="#fff"' + OL3 + '/>' +   // yikes
      '<path d="M46 105.5 L74 105.5 M52.5 100.5 L52.5 110.5 M60 100.5 L60 110.5 M67.5 100.5 L67.5 110.5" stroke="' + INK + '" stroke-width="1.8"/>';
    case 32: return '<path d="M50 105.2 L50 98.5 L56.5 98.5 L56.5 106.4 Z M63.5 106.4 L63.5 98.5 L70 98.5 L70 105.2 Z" fill="#fff"' + ink(2) + '/>' +   // underbite
      '<path d="M47 104 Q60 109 73 104" fill="none"' + s + '/>';
    case 33: return '<path d="M45 103 Q56 108 76 97 Q73 115 58 113 Q48 112 45 103 Z" fill="' + INK + '"' + edge + '/>' +   // lopsided grin
      '<path d="M48 104.3 Q56 107.4 73 99 L72.4 102.8 Q56 110 49 106.5 Z" fill="#fff"/>';
    case 34: o = '<rect x="44" y="100" width="32" height="13" rx="3" fill="#3B3B52"' + (edge || ink(2.5)) + '/><rect class="avlz" x="46" y="102" width="28" height="9" rx="2" fill="#3BFFE1"/><g fill="#3BFFE1">';   // robot speaker
      for (i = 49; i <= 71; i += 5.5) o += '<rect x="' + (i - 1) + '" y="103" width="2" height="7" rx="1"/>';
      return o + '</g>';
    case 35: return grin + teeth +   // rainbow tongue
      '<rect x="52.5" y="108" width="15" height="2.4" fill="#FF5B5B"/><rect x="52.5" y="110.4" width="15" height="2.4" fill="#FFB020"/><rect x="52.5" y="112.8" width="15" height="2.4" fill="#FFE14D"/>' +
      '<path d="M52.5 115.2 L67.5 115.2 Q67.5 120 60 120 Q52.5 120 52.5 115.2 Z" fill="#4FD97A"/>' +
      '<path d="M52.5 108 L52.5 115 Q52.5 120 60 120 Q67.5 120 67.5 115 L67.5 108" fill="none"' + ink(2) + '/>';
    case 36: return '<ellipse cx="60" cy="105" rx="4" ry="3.5" fill="' + INK + '"' + edge + '/>' +   // party blower
      '<path d="M62 104 L90 98" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/><path d="M62 104 L90 98" stroke="#FF5B8A" stroke-width="5.5" stroke-linecap="round"/>' +
      '<path d="M69.5 99.9 L70.5 104.7 M77.5 98.2 L78.5 103" stroke="#FFE14D" stroke-width="2.2"/>' +
      '<path d="M90 98 Q100 95 101 88 Q101 82 96 84 Q93 86 96 89" fill="none" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M90 98 Q100 95 101 88 Q101 82 96 84 Q93 86 96 89" fill="none" stroke="#FF5B8A" stroke-width="4.5" stroke-linecap="round"/>';
    case 37: return '<path d="M42 99 Q60 126 78 99 Z" fill="' + INK + '"' + (edge || ink(2)) + '/><path d="M45 100 L75 100 L73 105 L47 105 Z" fill="#fff"/>' +   // megawatt smile
      '<path d="M52 109.5 Q60 113.5 68 109.5 L67 108 Q60 110.5 53 108 Z" fill="#fff"/>' + spark(35, 97, 5) + spark(85, 97, 5) + spark(30, 106, 3) + spark(90, 106, 3);
  }
  return '';
};
  /* --- frag-f --- */
/* Face details: CAT.f items 18..35 */
MORE.items.f = [{ n: 'Nose freckles' }, { n: 'Sweat drop', p: 20 }, { n: 'Blushing' }, { n: 'Adventure scar', p: 30 }, { n: 'Sun-kissed' },
  { n: 'Team colours', p: 30 }, { n: 'Forehead gem', p: 80, lv: 2 }, { n: 'Rainbow paint', p: 40 }, { n: 'Butterfly paint', p: 60 }, { n: 'Moon paint', p: 20 },
  { n: 'Mud splats' }, { n: 'Paint splatter', p: 40 }, { n: 'Robot panels', p: 60, lv: 2 }, { n: 'Glow freckles', p: 120, lv: 3 }, { n: 'Daisy cheek', p: 20 },
  { n: 'Gold star sticker', p: 50 }, { n: 'Neon stripes', p: 150, lv: 4 }, { n: 'Maths paint', u: ['tries', 120], r: 2 }];
MORE.draw.f = function (v, fill) {
  var o = '', k;
  function dots(list, r, extra) { return list.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (p[2] || r) + '"' + (p[3] ? ' fill="' + p[3] + '"' : '') + (extra || '') + '/>'; }).join(''); }
  var FR = [[29, 94], [34, 91], [39, 95], [81, 95], [86, 91], [91, 94]];
  switch (v) {
    case 18: return '<g fill="#8A4B24" opacity=".6">' + dots([[52, 91], [56, 89], [60, 91.5], [64, 89], [68, 91], [56, 94], [64, 94]], 1.4) + '</g>';   // nose freckles
    case 19: return '<path d="M89 49 C85 56 84 61 89 61 C94 61 93 56 89 49 Z" fill="#9BDCFF"' + ink(2) + '/><ellipse cx="87.6" cy="57" rx="1.2" ry="2" fill="#fff"/>';   // sweat drop
    case 20: return '<ellipse cx="34" cy="98" rx="9" ry="5.5" fill="#FF5B8A" opacity=".3"/><ellipse cx="86" cy="98" rx="9" ry="5.5" fill="#FF5B8A" opacity=".3"/>' +   // blushing
      both(function (X) { return '<path d="M' + X(28) + ' 101 L' + X(31) + ' 95 M' + X(33) + ' 101 L' + X(36) + ' 95 M' + X(38) + ' 101 L' + X(41) + ' 95" stroke="#E8457C" stroke-width="2.2" stroke-linecap="round"/>'; });
    case 21: return '<path d="M29 94 L41 104" stroke="#C2566B" stroke-width="2.5" stroke-linecap="round"/>' +   // adventure scar, stitched up
      '<path d="M33.9 94.2 L30.1 98.8 M36.9 96.7 L33.1 101.3 M39.9 99.2 L36.1 103.8" stroke="#C2566B" stroke-width="1.6" stroke-linecap="round"/>';
    case 22: return '<ellipse cx="60" cy="90" rx="25" ry="6" fill="#FF8A5B" opacity=".32"/>';   // sun-kissed
    case 23: return '<path d="M25 102 L36 89 L40 91.5 L29 104.5 Z" fill="#2E6BD9"' + ink(1.2) + '/><path d="M30 106 L41 93 L45 95.5 L34 108.5 Z" fill="#FFD23F"' + ink(1.2) + '/>';   // team colours
    case 24: return '<path d="M60 49 L66 56 L60 64 L54 56 Z" fill="#3BE3FF"' + ink(1.6) + '/><path d="M54 56 L66 56" stroke="' + INK + '" stroke-width="1"/>' +   // forehead gem
      '<path d="M60 50.5 L63 55 L60 55 Z" fill="#fff" opacity=".85"/>';
    case 25: o = '';   // rainbow paint
      [[9, '#FF5B5B'], [6.5, '#FFD23F'], [4, '#53B7FF']].forEach(function (a) { o += '<path d="M' + (86 - a[0]) + ' 104 A' + a[0] + ' ' + a[0] + ' 0 0 1 ' + (86 + a[0]) + ' 104" fill="none" stroke="' + a[1] + '" stroke-width="2.6"/>'; });
      return o + '<ellipse cx="78" cy="104.5" rx="3.2" ry="2.2" fill="#fff"' + ink(1) + '/><ellipse cx="94" cy="104.5" rx="3.2" ry="2.2" fill="#fff"' + ink(1) + '/>';
    case 26: return '<g' + ink(1.2) + '><ellipse cx="27.5" cy="94" rx="4.5" ry="6" fill="#9B6BFF" transform="rotate(-25 27.5 94)"/><ellipse cx="36.5" cy="94" rx="4.5" ry="6" fill="#9B6BFF" transform="rotate(25 36.5 94)"/>' +   // butterfly paint
      '<ellipse cx="28.5" cy="101.5" rx="3.2" ry="4" fill="#FF7AC0" transform="rotate(20 28.5 101.5)"/><ellipse cx="35.5" cy="101.5" rx="3.2" ry="4" fill="#FF7AC0" transform="rotate(-20 35.5 101.5)"/></g>' +
      '<path d="M32 91 L32 104 M32 91 L29.5 86.5 M32 91 L34.5 86.5" fill="none" stroke="' + INK + '" stroke-width="1.8" stroke-linecap="round"/>';
    case 27: return '<path d="M90 89 A9 9 0 0 0 90 107 A11 11 0 0 1 90 89 Z" fill="#FFE14D"' + ink(1.4) + '/><text x="80" y="93" font-size="6" fill="#FFE14D" text-anchor="middle">✦</text>';   // moon paint
    case 28: return '<g fill="#8A5A2B" opacity=".45"><ellipse cx="30" cy="100" rx="6" ry="3.5" transform="rotate(-20 30 100)"/><ellipse cx="88" cy="90" rx="4" ry="2.5" transform="rotate(15 88 90)"/>' +   // mud splats
      '<ellipse cx="42" cy="57" rx="5" ry="2.5" transform="rotate(-10 42 57)"/>' + dots([[37, 104], [93, 94], [48, 60]], 1.2) + '</g>';
    case 29: return dots([[30, 96, 3, '#FF5B8A'], [36, 103, 1.6, '#FF5B8A'], [88, 94, 2.8, '#53B7FF'], [92, 100, 1.4, '#53B7FF'], [78, 58, 2.4, '#FFE14D'], [84, 62, 1.2, '#FFE14D'], [40, 56, 2, '#4FD97A'], [26, 90, 1.2, '#4FD97A']], 2, ink(0.8));   // paint splatter
    case 30: return '<rect x="25" y="92" width="16" height="11" rx="2" fill="none" stroke="#6E7888" stroke-width="1.8"/>' +   // robot panels
      '<g fill="#9AA4B2">' + dots([[27.5, 94.5], [38.5, 94.5], [27.5, 100.5], [38.5, 100.5]], 1.2) + '</g>' +
      '<path d="M86 58 L94 66 L94 74" fill="none" stroke="#6E7888" stroke-width="1.8" stroke-linejoin="round"/><circle cx="94" cy="75" r="1.8" fill="#9AA4B2" stroke="#6E7888" stroke-width="1"/>';
    case 31: return '<g class="avlz" fill="#3BFFE1">' + dots(FR, 3.2) + '</g><g fill="#1FC7B6">' + dots(FR, 1.6) + '</g>';   // glow freckles
    case 32: o = '';   // daisy cheek
      for (k = 0; k < 5; k++) o += '<ellipse cx="32" cy="94.5" rx="2.2" ry="3.5" fill="#fff"' + ink(1) + ' transform="rotate(' + (k * 72) + ' 32 99)"/>';
      return o + '<circle cx="32" cy="99" r="2.4" fill="#FFD23F"' + ink(1) + '/>';
    case 33: k = 'M74 50 L75.88 54.41 L80.66 54.84 L77.04 57.99 L78.11 62.66 L74 60.2 L69.89 62.66 L70.96 57.99 L67.34 54.84 L72.12 54.41 Z';   // gold star sticker
      return '<g transform="rotate(12 74 57)"><path d="' + k + '" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="' + k + '" fill="#FFC94A"' + ink(1.4) + '/>' +
        '<path d="M72.5 54 L73.6 52" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/></g>';
    case 34: return both(function (X) {   // neon stripes
      var a = 'M' + X(25) + ' 92 Q' + X(32) + ' 88 ' + X(41) + ' 91', b = 'M' + X(26) + ' 99 Q' + X(33) + ' 95 ' + X(42) + ' 98';
      return '<g class="avlz" fill="none" stroke-width="7" stroke-linecap="round"><path d="' + a + '" stroke="#FF4DA6"/><path d="' + b + '" stroke="#3BFFE1"/></g>' +
        '<g fill="none" stroke-width="3" stroke-linecap="round"><path d="' + a + '" stroke="#FF4DA6"/><path d="' + b + '" stroke="#3BFFE1"/></g>';
    });
    case 35: return '<g fill="none" stroke-width="2.8" stroke-linecap="round"><path d="M26 95 L34 95 M30 91 L30 99" stroke="#E8452C"/><path d="M35 100 L41 106 M41 100 L35 106" stroke="#2E6BD9"/>' +   // maths paint
      '<path d="M78 95 L86 95" stroke="#3BAF7A"/><path d="M86 103 L94 103" stroke="#9B6BFF"/></g><circle cx="90" cy="99.4" r="1.5" fill="#9B6BFF"/><circle cx="90" cy="106.6" r="1.5" fill="#9B6BFF"/>';
  }
  return '';
};
  /* --- frag-h --- */
/* Hats: CAT.h items 36..71 */
MORE.items.h = [
  { n: 'Snapback', p: 40 }, { n: 'Sun visor', p: 30 }, { n: 'Bandana', p: 40 }, { n: 'Earmuffs', p: 40 },
  { n: 'Ski helmet', p: 100, lv: 2 }, { n: 'Bike helmet', p: 60 }, { n: 'Flower clip' }, { n: 'Cat beanie', p: 80 },
  { n: 'Dino hood', p: 150, lv: 3 }, { n: 'Shark hood', p: 150, lv: 3 }, { n: 'Ice-cream hat', p: 80 }, { n: 'Pumpkin head', p: 80, lv: 2 },
  { n: 'Star crown', p: 250, lv: 6 }, { n: 'Laurel wreath', p: 120, lv: 3 }, { n: 'Aviator cap', p: 100, lv: 2 }, { n: 'Detective cap', p: 90 },
  { n: 'Fez', p: 60 }, { n: 'Flat cap', p: 50 }, { n: 'Trapper hat', p: 70 }, { n: 'Straw sun hat', p: 50 },
  { n: 'Rain hat', p: 40 }, { n: 'Kabuto helmet', p: 200, lv: 5 }, { n: 'Antennae', p: 50 }, { n: 'Planet ring', p: 200, lv: 5 },
  { n: 'Mini top hat', p: 60 }, { n: 'Bunny ears', p: 40 }, { n: 'Glow antlers', p: 250, lv: 7 }, { n: 'Paper crown' },
  { n: 'Rainbow beanie', p: 60 }, { n: 'Knight helmet', p: 300, lv: 8 },
  // free head coverings in the outfit colour
  { n: 'Patka' }, { n: 'Durag' }, { n: 'Headscarf' }, { n: 'Gele' }, { n: 'Kippah' },
  { n: 'Captain\'s cap', u: ['quests', 8], r: 2 }];
MORE.draw.h = function (v, col) {
  var st = ink(3.5), s2 = ink(2.5), ln = ' fill="none" stroke="' + INK + '" stroke-opacity=".3" stroke-width="2.5" stroke-linecap="round"';
  // a hood that frames the face (same face opening as the hijab)
  var HOLE = 'M60 54 C82 54 94 70 94 90 C94 110 80 124 60 124 C40 124 26 110 26 90 C26 70 38 54 60 54 Z';
  function hood(fill, top) {
    return '<path fill-rule="evenodd" d="M60 ' + top + ' C100 ' + top + ' 110 52 108 92 C107 108 102 120 96 126 Q60 137 24 126 C18 120 13 108 12 92 C10 52 20 ' + top + ' 60 ' + top + ' Z ' + HOLE + '" fill="' + fill + '"' + st + '/>';
  }
  function star(cx, cy, r) {
    var d = '', i, a, rr;
    for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; rr = i % 2 ? r * 0.45 : r; d += (i ? ' L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); }
    return d + ' Z';
  }
  switch (v) {
    case 36: return '<path d="M30 42 Q30 10 60 10 Q90 10 90 42 Z" fill="#7B3FE4"' + st + '/>' +   // snapback: flat brim out to the left
      '<path d="M46 40 Q46 14 60 11 Q74 14 74 40 Z" fill="#9B6BFF"/><path d="M57 18 L52 30 L59 30 L55 40 L67 25 L60 25 L64 18 Z" fill="#FFE14D"' + ink(2) + '/>' +
      '<rect x="8" y="38" width="86" height="9" rx="2" fill="#FFE14D"' + st + '/><rect x="18" y="40.5" width="9" height="4" rx="1" fill="#fff"/><circle cx="60" cy="11" r="3.5" fill="#5B2DB8"/>';
    case 37: return '<path d="M22 47 Q60 31 98 47 L98 54 Q60 38 22 54 Z" fill="#FF5B8A"' + st + '/>' +   // sun visor
      '<path d="M32 49 Q60 40 88 49 L96 62 Q60 52 24 62 Z" fill="#1FC7B6" fill-opacity=".85"' + st + '/><path d="M36 54 Q48 50 58 49" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>';
    case 38: return '<path d="M94 40 L114 28 L110 44 Z M94 43 L114 54 L101 56 Z" fill="#B81D33"' + s2 + '/>' +   // bandana
      '<path d="M26 46 Q24 10 60 10 Q96 10 94 46 Q60 37 26 46 Z" fill="#D7263D"' + st + '/>' +
      '<g fill="#fff"><circle cx="44" cy="22" r="2.4"/><circle cx="60" cy="18" r="2.4"/><circle cx="76" cy="22" r="2.4"/><circle cx="36" cy="34" r="2.4"/><circle cx="52" cy="30" r="2.4"/><circle cx="68" cy="30" r="2.4"/><circle cx="84" cy="34" r="2.4"/></g>' +
      '<circle cx="95" cy="42" r="5.5" fill="#D7263D"' + s2 + '/>';
    case 39: return '<path d="M16 82 Q16 18 60 18 Q104 18 104 82" fill="none" stroke="' + INK + '" stroke-width="9"/><path d="M16 82 Q16 18 60 18 Q104 18 104 82" fill="none" stroke="#9B6BFF" stroke-width="4.5"/>' +   // earmuffs
      both(function (X) {
        return [[-9, -6], [0, -11], [9, -6], [11, 4], [6, 11], [-6, 11], [-11, 4]].map(function (p) { return '<circle cx="' + (X(14) + p[0]) + '" cy="' + (84 + p[1]) + '" r="6" fill="#FFF0F7"' + s2 + '/>'; }).join('') +
          '<circle cx="' + X(14) + '" cy="84" r="11" fill="#FFF0F7"/><circle cx="' + X(14) + '" cy="84" r="6.5" fill="#FFB3DE"/>';
      });
    case 40: return '<path d="M24 50 Q22 6 60 6 Q98 6 96 50 Q60 40 24 50 Z" fill="#2E6BD9"' + st + '/><path d="M60 7 L60 26" stroke="#fff" stroke-width="5" opacity=".8"/>' +   // ski helmet, goggles up
      '<path d="M24 42 Q60 28 96 42" fill="none" stroke="' + INK + '" stroke-width="7"/>' +
      '<rect x="34" y="27" width="52" height="17" rx="8.5" fill="#FF9F1C"' + st + '/><path d="M40 32 L52 32" stroke="#FFE14D" stroke-width="3" stroke-linecap="round"/><path d="M60 29 L60 42" stroke="' + INK + '" stroke-width="2.5"/>';
    case 41: return '<path d="M22 47 Q18 14 56 8 Q96 4 104 36 L98 47 Q60 37 22 47 Z" fill="#4FD97A"' + st + '/>' +   // bike helmet
      '<g fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"><path d="M34 32 Q38 22 48 17"/><path d="M50 28 Q54 18 64 14"/><path d="M68 28 Q72 18 82 16"/><path d="M84 32 Q90 26 96 28"/></g>' +
      '<path d="M26 40 Q60 30 100 40" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/><path d="M24 47 L22 60 M96 47 L98 60" stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round"/>';
    case 42: return '<path d="M86 42 Q98 50 106 44 Q100 36 86 42 Z" fill="#3BAF7A"' + s2 + '/>' +   // flower clip
      [[0, -8], [7.6, -2.5], [4.7, 6.5], [-4.7, 6.5], [-7.6, -2.5]].map(function (p) { return '<circle cx="' + (86 + p[0]) + '" cy="' + (34 + p[1]) + '" r="7" fill="#FF6FB5"' + s2 + '/>'; }).join('') +
      '<circle cx="86" cy="34" r="4.5" fill="#FFE14D"' + ink(2) + '/><circle cx="83" cy="27" r="1.6" fill="#fff" opacity=".8"/>';
    case 43: return both(function (X) {   // cat beanie
        return '<path d="M' + X(30) + ' 26 L' + X(31) + ' -2 L' + X(52) + ' 13 Z" fill="#FF8A5B"' + st + '/><path d="M' + X(35) + ' 18 L' + X(35) + ' 6 L' + X(45) + ' 13 Z" fill="#FFB3DE"/>';
      }) + '<path d="M28 46 Q28 8 60 8 Q92 8 92 46 Z" fill="#FF8A5B"' + st + '/>' +
      '<rect x="25" y="36" width="70" height="13" rx="6.5" fill="#E86A3E"' + st + '/><path d="M36 39 L36 46 M46 39 L46 46 M56 39 L56 46 M66 39 L66 46 M76 39 L76 46 M86 39 L86 46"' + ln + '/>' +
      '<path d="M54 24 L60 29 L66 24 Z" fill="#FF6FB5"' + ink(2) + '/>';
    case 44: return '<path d="M30 30 L33 8 L44 20 L50 0 L60 14 L70 0 L76 20 L87 8 L90 30 Z" fill="#FF9F1C"' + st + '/>' +   // dino hood
      hood('#6BCB5A', 16) +
      '<g fill="#3BAF7A"><ellipse cx="22" cy="80" rx="5" ry="7"/><ellipse cx="98" cy="80" rx="5" ry="7"/><ellipse cx="36" cy="34" rx="5" ry="3.5"/><ellipse cx="84" cy="34" rx="5" ry="3.5"/><ellipse cx="60" cy="28" rx="6" ry="4"/><ellipse cx="18" cy="104" rx="4" ry="5"/><ellipse cx="102" cy="104" rx="4" ry="5"/></g>' +
      '<path d="M24 60 C32 42 46 34 60 34"' + ln + '/>';
    case 45: return '<path d="M52 20 Q64 -18 82 -12 Q72 2 72 20 Z" fill="#7F93A8"' + st + '/>' +   // shark hood
      hood('#7F93A8', 16) +
      '<path d="M42 59.3 L45 64 L48 56.3 L51 61.5 L54 54.6 L57 60 L60 54 L63 60 L66 54.6 L69 61.5 L72 56.3 L75 64 L78 59.3 Z" fill="#fff"' + ink(2) + '/>' +
      '<path d="M16 88 Q20 94 16 100 M20 92 Q24 98 20 104 M104 88 Q100 94 104 100 M100 92 Q96 98 100 104"' + ln.replace('.3"', '.5"') + '/>' +
      '<path d="M26 58 C34 40 48 32 62 32" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".4"/>';
    case 46: return '<path d="M44 20 L60 -20 L76 20 Z" fill="#E0A55A"' + st + '/>' +   // ice-cream hat
      '<path d="M52 12 L66 -6 M68 12 L54 -6 M48 6 L72 6" stroke="#B8763A" stroke-width="2"/>' +
      '<path d="M28 46 Q26 14 60 14 Q94 14 92 46 Q86 40 82 50 Q76 42 70 46 Q64 40 58 50 Q52 42 46 46 Q38 40 34 50 Q30 44 28 46 Z" fill="#FFB3D9"' + st + '/>' +
      '<g stroke-width="3" stroke-linecap="round"><path d="M40 28 L44 26" stroke="#53B7FF"/><path d="M56 22 L59 25" stroke="#FFE14D"/><path d="M70 30 L74 28" stroke="#4FD97A"/><path d="M80 24 L82 27" stroke="#9B6BFF"/><path d="M50 36 L53 38" stroke="#E8452C"/><path d="M64 38 L68 37" stroke="#53B7FF"/></g>' +
      '<path d="M38 24 Q44 18 52 18" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>';
    case 47: return '<path d="M57 12 Q55 0 60 -8 L66 -6 Q62 2 64 12 Z" fill="#6B4423"' + s2 + '/><path d="M64 -2 Q76 -10 80 0 Q72 2 64 -2 Z" fill="#3BAF7A"' + ink(2) + '/>' +   // pumpkin head
      '<path d="M24 46 C14 22 34 6 60 9 C86 6 106 22 96 46 Q60 37 24 46 Z" fill="#FF8A1F"' + st + '/>' +
      '<path d="M42 41 Q34 24 46 11 M78 41 Q86 24 74 11 M60 39 L60 10"' + ln + '/>' +
      '<path d="M44 26 L50 18 L54 26 Z M66 26 L70 18 L76 26 Z M46 32 L50 35 L54 32 L58 35 L62 32 L66 35 L70 32 L74 32 L70 37 L50 37 L46 32 Z" fill="#5A2A0A"/>';
    case 48: return '<ellipse class="avlz" cx="60" cy="18" rx="38" ry="14" fill="#FFE14D" opacity=".28"/>' +   // star crown
      '<ellipse cx="60" cy="20" rx="28" ry="7" fill="none" stroke="#FFE14D" stroke-width="2" opacity=".8"/>' +
      [[33, 24, 7], [45, 12, 8], [60, 6, 9.5], [75, 12, 8], [87, 24, 7]].map(function (s) { return '<path d="' + star(s[0], s[1], s[2]) + '" fill="#FFE14D"' + ink(2.2) + '/>'; }).join('') +
      '<circle cx="58" cy="3" r="1.6" fill="#fff"/>';
    case 49: return both(function (X, s) {   // laurel wreath
      var o = '<path d="M' + X(26.2) + ' 45.7 A36 36 0 0 ' + (s > 0 ? 1 : 0) + ' ' + X(53.7) + ' 22.6" fill="none" stroke="#9A6E08" stroke-width="3" stroke-linecap="round"/>';
      [26, 38, 50, 62, 74].forEach(function (t) {
        var a = t * Math.PI / 180, rot = Math.atan2(-Math.cos(a), Math.sin(a)) * 180 / Math.PI;
        [41, 31].forEach(function (r, k) {
          var b = a + (k ? 0.1 : -0.05), x = X(60 - r * Math.cos(b)).toFixed(1), y = (58 - r * Math.sin(b)).toFixed(1);
          o += '<ellipse cx="' + x + '" cy="' + y + '" rx="7" ry="3.4" transform="rotate(' + (s * (rot + (k ? 30 : -30))).toFixed(1) + ' ' + x + ' ' + y + ')" fill="#FFC94A"' + ink(2) + '/>';
        });
      });
      return o;
    }) + '<circle cx="60" cy="21" r="3.5" fill="#E8452C"' + ink(2) + '/>';
    case 50: return '<path d="M20 92 L18 50 Q18 10 60 10 Q102 10 102 50 L100 92 Q92 98 88 88 L88 52 Q60 42 32 52 L32 88 Q28 98 20 92 Z" fill="#8B5A2B"' + st + '/>' +   // aviator cap with goggles
      '<path d="M60 12 L60 40" stroke="#6B4423" stroke-width="2" stroke-dasharray="3 3"/><path d="M24 74 L28 74 M92 74 L96 74" stroke="#F3E3C3" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M18 46 Q60 30 102 46" fill="none" stroke="' + INK + '" stroke-width="6"/>' +
      both(function (X) { return '<circle cx="' + X(46) + '" cy="37" r="10" fill="#7CF2FF" stroke="#C0C8D2" stroke-width="4"/><circle cx="' + X(46) + '" cy="37" r="12" fill="none"' + ink(2) + '/>'; }) +
      '<path d="M42 33 L46 30" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><path d="M57 37 L63 37" stroke="#C0C8D2" stroke-width="4"/>';
    case 51: return both(function (X) { return '<path d="M' + X(32) + ' 34 L' + X(40) + ' 14 L' + X(50) + ' 22 Z" fill="#B88A50"' + s2 + '/>'; }) +   // detective cap
      '<path d="M30 44 Q30 10 60 10 Q90 10 90 44 Z" fill="#C9A26B"' + st + '/>' +
      '<path d="M34 32 L86 32 M38 21 L82 21 M46 12 L46 43 M60 10 L60 43 M74 12 L74 43" stroke="#7A5530" stroke-width="2" opacity=".55"/>' +
      '<path d="M34 41 Q60 50 86 41 L88 48 Q60 58 32 48 Z" fill="#B88A50"' + s2 + '/>' +
      '<path d="M60 11 L52 4 L52 14 Z M60 11 L68 4 L68 14 Z" fill="#7A5530"' + ink(2) + '/>';
    case 52: return '<path d="M40 42 L44 4 L76 4 L80 42 Z" fill="#C0263A"' + st + '/><ellipse cx="60" cy="4" rx="16" ry="3.5" fill="#A01E30"' + s2 + '/>' +   // fez
      '<path d="M60 4 Q76 2 80 20" fill="none" stroke="' + INK + '" stroke-width="2.5"/><path d="M77 20 L83 20 L84 30 L76 30 Z" fill="' + INK + '"/>' +
      '<path d="M41 34 L79 34" stroke="#FFC94A" stroke-width="2.5"/><path d="M47 10 L45 30" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".35"/>';
    case 53: return '<path d="M24 44 Q20 18 56 14 Q96 12 98 40 Q60 34 24 44 Z" fill="#7A7F8C"' + st + '/>' +   // flat cap
      '<g fill="#fff" opacity=".35"><circle cx="40" cy="26" r="1.4"/><circle cx="56" cy="20" r="1.4"/><circle cx="72" cy="22" r="1.4"/><circle cx="86" cy="30" r="1.4"/><circle cx="48" cy="34" r="1.4"/><circle cx="64" cy="30" r="1.4"/><circle cx="34" cy="36" r="1.4"/></g>' +
      '<path d="M30 42 Q60 33 90 40 Q86 51 60 51 Q36 52 30 42 Z" fill="#5A5E6A"' + st + '/><circle cx="62" cy="14" r="3.5" fill="#5A5E6A"' + ink(2) + '/>';
    case 54: return '<path d="M28 40 Q28 8 60 8 Q92 8 92 40 Z" fill="#C0263A"' + st + '/>' +   // trapper hat
      '<path d="M40 10 L40 38 M60 8 L60 38 M80 10 L80 38 M30 24 L90 24" stroke="' + INK + '" stroke-width="2.5" opacity=".35"/>' +
      both(function (X) { return '<path d="M' + X(22) + ' 40 L' + X(18) + ' 84 Q' + X(25) + ' 93 ' + X(33) + ' 86 L' + X(34) + ' 44 Z" fill="#F3E3C3"' + st + '/>'; }) +
      '<rect x="22" y="32" width="76" height="15" rx="7.5" fill="#F3E3C3"' + st + '/>' +
      '<path d="M30 37 L32 42 M42 36 L44 42 M54 36 L56 42 M66 36 L68 42 M78 36 L80 42 M88 37 L90 42 M23 56 L26 60 M23 70 L26 74 M97 56 L94 60 M97 70 L94 74" stroke="#C9A97A" stroke-width="2" stroke-linecap="round"/>';
    case 55: return '<ellipse cx="60" cy="42" rx="52" ry="10" fill="#F2D27A"' + st + '/><ellipse cx="60" cy="42" rx="42" ry="6" fill="none" stroke="#C9952E" stroke-width="2" stroke-dasharray="4 3"/>' +   // straw sun hat
      '<path d="M36 41 Q36 12 60 12 Q84 12 84 41 Z" fill="#F2D27A"' + st + '/>' +
      '<path d="M36 31 Q60 27 84 31 L84 40 Q60 36 36 40 Z" fill="#FF6FB5"' + s2 + '/><path d="M80 36 L94 30 L92 40 Z M80 36 L96 42 L86 46 Z" fill="#FF6FB5"' + ink(2) + '/>' +
      '<path d="M44 18 L76 18 M40 25 L80 25" stroke="#C9952E" stroke-width="1.8" stroke-dasharray="4 3"/>';
    case 56: return '<path d="M30 42 Q30 10 60 10 Q90 10 90 42 Z" fill="#FFE14D"' + st + '/><path d="M60 11 L60 40 M44 14 Q40 26 40 40 M76 14 Q80 26 80 40"' + ln + '/>' +   // rain hat
      '<path d="M8 64 Q12 36 60 37 Q108 36 112 64 Q102 68 95 55 Q60 46 25 55 Q18 68 8 64 Z" fill="#FFE14D"' + st + '/>' +
      '<path d="M40 20 Q46 15 54 14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M72 18 Q78 26 78 30 A6 6 0 0 1 66 30 Q66 26 72 18 Z" fill="#53B7FF"' + ink(2) + '/>';
    case 57: return both(function (X) {   // kabuto helmet
        return '<path d="M' + X(30) + ' 38 L' + X(6) + ' 62 L' + X(22) + ' 68 L' + X(34) + ' 48 Z" fill="#3B4A7A"' + st + '/><path d="M' + X(14) + ' 56 L' + X(28) + ' 46 M' + X(10) + ' 61 L' + X(25) + ' 57" stroke="#FFC94A" stroke-width="2"/>' +
          '<path d="M' + X(28) + ' 40 Q' + X(14) + ' 34 ' + X(16) + ' 22 Q' + X(26) + ' 28 ' + X(32) + ' 34 Z" fill="#3B4A7A"' + s2 + '/>';
      }) + '<path d="M28 44 Q28 6 60 6 Q92 6 92 44 Z" fill="#2b2b3a"' + st + '/>' +
      '<path d="M44 9 L40 42 M60 6 L60 42 M76 9 L80 42" stroke="#4A4A6A" stroke-width="2.5"/><g fill="#FFC94A"><circle cx="42" cy="22" r="1.8"/><circle cx="60" cy="18" r="1.8"/><circle cx="78" cy="22" r="1.8"/><circle cx="41" cy="32" r="1.8"/><circle cx="60" cy="30" r="1.8"/><circle cx="79" cy="32" r="1.8"/></g>' +
      '<path d="M26 40 Q60 31 94 40 L95 48 Q60 39 25 48 Z" fill="#FFC94A"' + s2 + '/>' +
      '<path d="M32 -12 Q60 24 88 -12 Q60 10 32 -12 Z" fill="#FFC94A"' + s2 + '/><circle cx="60" cy="8" r="4" fill="#E8452C"' + ink(2) + '/>';
    case 58: return '<path d="M24 50 Q60 30 96 50" fill="none" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/><path d="M24 50 Q60 30 96 50" fill="none" stroke="#9B6BFF" stroke-width="4" stroke-linecap="round"/>' +   // antennae
      both(function (X) {
        return '<path d="M' + X(44) + ' 38 Q' + X(32) + ' 26 ' + X(40) + ' 16 Q' + X(46) + ' 8 ' + X(34) + ' 2" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
          '<circle class="avlz" cx="' + X(34) + '" cy="0" r="11" fill="#B6FF2E" opacity=".35"/><circle cx="' + X(34) + '" cy="0" r="6.5" fill="#B6FF2E"' + s2 + '/><circle cx="' + X(32) + '" cy="-2" r="1.8" fill="#fff"/>';
      });
    case 59: return '<g transform="rotate(-10 60 34)"><ellipse class="avlz" cx="60" cy="34" rx="54" ry="13" fill="none" stroke="#3BFFE1" stroke-width="10" opacity=".3"/>' +   // planet ring
      '<ellipse cx="60" cy="34" rx="52" ry="11" fill="none" stroke="' + INK + '" stroke-width="8"/><ellipse cx="60" cy="34" rx="52" ry="11" fill="none" stroke="#FF8FD1" stroke-width="4"/></g>' +
      '<circle cx="14" cy="38" r="7" fill="#FFB020"' + s2 + '/><path d="M5 40 Q14 33 23 36" fill="none" stroke="#fff" stroke-width="2"/>' +
      '<circle cx="104" cy="22" r="5" fill="#53B7FF"' + s2 + '/><path d="' + star(64, 22, 4.5) + '" fill="#FFE14D"' + ink(1.5) + '/>';
    case 60: return '<g transform="rotate(16 82 32)">' +   // mini top hat
      '<ellipse cx="82" cy="34" rx="18" ry="4.5" fill="#3B3B52"' + s2 + '/><rect x="72" y="8" width="20" height="26" rx="2" fill="#3B3B52"' + s2 + '/>' +
      '<rect x="72" y="25" width="20" height="5" fill="#FF5B8A"/><path d="M76 12 L76 22" stroke="#8A8AA8" stroke-width="2" stroke-linecap="round"/></g>' +
      '<path d="M70 38 L92 46" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>';
    case 61: return both(function (X, s) {   // bunny ears headband
        var c = X(44) + ' 12';
        return '<ellipse cx="' + X(44) + '" cy="12" rx="9" ry="24" transform="rotate(' + (-12 * s) + ' ' + c + ')" fill="#fff"' + st + '/>' +
          '<ellipse cx="' + X(44) + '" cy="14" rx="4" ry="16" transform="rotate(' + (-12 * s) + ' ' + c + ')" fill="#FFB3DE"/>';
      }) + '<path d="M24 52 Q60 32 96 52" fill="none" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/><path d="M24 52 Q60 32 96 52" fill="none" stroke="#FF8FD1" stroke-width="4" stroke-linecap="round"/>';
    case 62: return both(function (X) {   // glow antlers
        var d = 'M' + X(44) + ' 38 Q' + X(36) + ' 20 ' + X(28) + ' 2 M' + X(37) + ' 22 Q' + X(26) + ' 20 ' + X(18) + ' 10 M' + X(32) + ' 12 Q' + X(38) + ' 2 ' + X(42) + ' -6 M' + X(25) + ' 16 L' + X(14) + ' 18';
        return '<path class="avlz" d="' + d + '" fill="none" stroke="#7CF2FF" stroke-width="13" stroke-linecap="round" opacity=".3"/>' +
          '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#BFF7FF" stroke-width="4" stroke-linecap="round"/>';
      }) + '<text x="60" y="16" font-size="10" fill="#7CF2FF" text-anchor="middle">✦</text>';
    case 63: return '<path d="M28 46 L28 26 L35 34 L41 22 L48 33 L54 20 L60 32 L66 20 L72 33 L79 22 L85 34 L92 26 L92 46 Q60 40 28 46 Z" fill="#7FE04A"' + st + '/>' +   // paper crown
      '<path d="M29 39 Q60 33 91 39" fill="none" stroke="#4FA82E" stroke-width="2" stroke-dasharray="3 3"/>' +
      '<g fill="#fff" opacity=".8"><circle cx="40" cy="34" r="2"/><circle cx="60" cy="38" r="2"/><circle cx="80" cy="34" r="2"/><circle cx="50" cy="41" r="1.6"/><circle cx="70" cy="41" r="1.6"/></g>';
    case 64: return '<path d="M28 46 Q28 8 60 8 Q92 8 92 46 Z" fill="#FF5B5B"/><path d="M28 46 Q28 15 60 15 Q92 15 92 46 Z" fill="#FFB020"/>' +   // rainbow beanie
      '<path d="M28 46 Q28 22 60 22 Q92 22 92 46 Z" fill="#FFE14D"/><path d="M28 46 Q28 29 60 29 Q92 29 92 46 Z" fill="#4FD97A"/>' +
      '<path d="M28 46 Q28 8 60 8 Q92 8 92 46 Z" fill="none"' + st + '/><rect x="25" y="35" width="70" height="13" rx="6.5" fill="#53B7FF"' + st + '/>' +
      '<path d="M36 38 L36 45 M48 38 L48 45 M60 38 L60 45 M72 38 L72 45 M84 38 L84 45"' + ln + '/>' +
      '<circle cx="60" cy="5" r="8" fill="#9B6BFF"' + st + '/><circle cx="57" cy="2" r="2" fill="#fff" opacity=".7"/>';
    case 65: return '<path d="M60 8 Q56 -14 80 -20 Q74 -8 86 -4 Q72 -2 67 9 Z" fill="#E8452C"' + st + '/>' +   // knight helmet, visor up
      '<path fill-rule="evenodd" d="M60 6 C98 6 108 44 106 90 C105 108 100 120 94 126 Q60 135 26 126 C20 120 15 108 14 90 C12 44 22 6 60 6 Z M60 56 C80 56 92 70 92 90 C92 110 80 122 60 122 C40 122 28 110 28 90 C28 70 40 56 60 56 Z" fill="#C0C8D2"' + st + '/>' +
      '<path d="M60 7 L60 38" stroke="#8E98A6" stroke-width="3"/><path d="M28 30 Q34 16 48 10" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M22 40 Q60 22 98 40 L98 53 Q60 36 22 53 Z" fill="#8E98A6"' + st + '/><path d="M36 42 L50 37 M70 37 L84 42" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
      '<g fill="#8E98A6"><circle cx="20" cy="96" r="2.4"/><circle cx="100" cy="96" r="2.4"/><circle cx="22" cy="112" r="2.4"/><circle cx="98" cy="112" r="2.4"/></g>';
    case 66: return '<circle cx="60" cy="10" r="13" fill="' + col + '"' + st + '/>' +   // patka
      '<path d="M22 60 C16 24 38 12 60 12 C82 12 104 24 98 60 C90 50 76 44 60 44 C44 44 30 50 22 60 Z" fill="' + col + '"' + st + '/>' +
      '<path d="M30 50 C38 32 52 22 70 18"' + ln + '/><path d="M90 50 C82 32 68 22 50 18"' + ln + '/><path d="M53 4 Q60 0 67 4"' + ln + '/>';
    case 67: return '<path d="M90 40 Q114 48 110 84 Q104 72 96 68 Z M92 44 Q106 60 100 92 Q96 78 90 72 Z" fill="' + col + '"' + st + '/>' +   // durag, tails at the back
      '<path d="M24 52 C20 18 40 10 60 10 C80 10 100 18 96 52 Q60 42 24 52 Z" fill="' + col + '"' + st + '/>' +
      '<path d="M25 46 Q60 36 95 46 L96 52 Q60 42 24 52 Z" fill="#000" opacity=".16"/><path d="M60 11 L60 40"' + ln + '/>' +
      '<path d="M36 34 Q40 20 52 15" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>';
    case 68: return '<path d="M98 72 L114 100 L104 104 Z M100 72 L120 90 L112 96 Z" fill="' + col + '"' + st + '/>' +   // headscarf, knotted at the side of the neck
      '<path d="M18 74 C10 30 34 12 60 12 C86 12 110 30 102 74 C98 60 88 50 60 48 C32 50 22 60 18 74 Z" fill="' + col + '"' + st + '/>' +
      '<circle cx="100" cy="74" r="6.5" fill="' + col + '"' + st + '/>' +
      '<g fill="#fff" opacity=".45"><circle cx="40" cy="26" r="2.2"/><circle cx="60" cy="22" r="2.2"/><circle cx="80" cy="26" r="2.2"/><circle cx="30" cy="42" r="2.2"/><circle cx="50" cy="36" r="2.2"/><circle cx="70" cy="36" r="2.2"/><circle cx="90" cy="42" r="2.2"/></g>' +
      '<path d="M22 64 C26 54 34 50 44 48"' + ln + '/>';
    case 69: return '<path d="M24 32 C10 6 28 -18 48 -12 C56 -24 72 -24 80 -10 C100 -16 112 8 96 32 Q60 20 24 32 Z" fill="' + col + '"' + st + '/>' +   // gele
      '<path d="M60 28 L46 -10 M60 28 L60 -18 M60 28 L76 -12 M60 28 L32 0 M60 28 L92 0"' + ln + '/>' +
      '<path d="M22 52 C18 26 40 18 60 18 C80 18 102 26 98 52 Q60 42 22 52 Z" fill="' + col + '"' + st + '/>' +
      '<path d="M26 44 C42 30 70 26 94 36"' + ln + '/><path d="M34 26 Q46 20 58 20" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>';
    case 70: return '<path d="M42 27 Q42 14 60 14 Q78 14 78 27 Q60 23 42 27 Z" fill="' + col + '"' + st + '/>' +   // kippah
      '<path d="M45 24 Q60 20 75 24" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 2.5" opacity=".7"/>';
    case 71: return '<path d="M22 30 Q22 12 60 10 Q98 12 98 30 Q60 38 22 30 Z" fill="#fff"' + st + '/>' +   // captain's cap
      '<path d="M30 30 Q60 36 90 30 L90 42 Q60 46 30 42 Z" fill="#232A6B"' + st + '/><path d="M32 36 Q60 41 88 36" fill="none" stroke="#FFC94A" stroke-width="2.5"/>' +
      '<path d="M30 42 Q60 36 90 42 Q86 52 60 52 Q34 52 30 42 Z" fill="#141428"' + st + '/><path d="M40 46 Q50 43 58 43" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/>' +
      '<circle cx="60" cy="30" r="7" fill="#FFC94A"' + ink(2) + '/><path d="M60 26 L60 34 M57 27.5 L63 27.5 M56 31 Q60 35 64 31" fill="none" stroke="#7a5600" stroke-width="1.6" stroke-linecap="round"/>';
  }
  return '';
};
MORE.tables.HATCOVER = { 44: 1, 45: 1, 65: 1, 66: 1, 67: 1, 68: 1, 69: 1 };
MORE.tables.HATOPEN = { 37: 1, 39: 1, 42: 1, 48: 1, 49: 1, 58: 1, 59: 1, 60: 1, 61: 1, 62: 1, 63: 1, 70: 1 };
  /* --- frag-a --- */
/* Extras: CAT.a items 31..61 (aF = in front, aB = behind the body, aU = under the feet) */
MORE.items.a = [
  { n: 'Star shades', p: 70, s: 'face' },                       // 31
  { n: '3D glasses', p: 40, s: 'face' },                        // 32
  { n: 'Earmuffs', p: 40, s: 'ears' },                          // 33
  { n: 'VR headset', p: 150, lv: 3, s: 'face' },                // 34
  { n: 'Eye patch', p: 30, s: 'face' },                         // 35
  { n: 'Snorkel mask', p: 80, lv: 2, s: 'face nose' },          // 36
  { n: 'Tiny nose stud', p: 20, s: 'nose' },                    // 37
  { n: 'Neck headphones', p: 60, s: 'neck' },                   // 38
  { n: 'Lanyard and ID', s: 'neck' },                           // 39
  { n: 'Tie', p: 30, s: 'neck' },                               // 40
  { n: 'Flower lei', p: 50, s: 'neck' },                        // 41
  { n: 'Star student sash', p: 80, lv: 2, s: 'neck' },          // 42
  { n: 'Cat backpack', p: 90, lv: 2, s: 'back' },               // 43
  { n: 'Pencil quiver', p: 70, s: 'back' },                     // 44
  { n: 'Bat wings', p: 200, lv: 5, s: 'back' },                 // 45
  { n: 'Butterfly wings', p: 250, lv: 6, s: 'back' },           // 46
  { n: 'Rocket boots', p: 200, lv: 5, s: 'feet' },              // 47
  { n: 'Roller skates', p: 80, s: 'feet' },                     // 48
  { n: 'Scooter', p: 120, lv: 3, s: 'feet hand' },              // 49
  { n: 'Calculator', s: 'hand' },                               // 50
  { n: 'Ruler', s: 'lhand' },                                   // 51
  { n: 'Protractor', p: 30, s: 'hand' },                        // 52
  { n: 'Compass', p: 40, s: 'lhand' },                          // 53
  { n: 'Book stack', p: 40, s: 'held' },                        // 54
  { n: 'Trophy', u: ['quests', 12], r: 3, s: 'held' },          // 55
  { n: 'Microphone', p: 60, s: 'hand' },                        // 56
  { n: 'Umbrella', p: 60, s: 'lhand' },                         // 57
  { n: 'Camera', p: 80, lv: 2, s: 'held' },                     // 58
  { n: 'Kite', p: 100, lv: 3, s: 'lhand' },                     // 59
  { n: 'Sparkler', p: 120, lv: 3, s: 'hand' },                  // 60
  { n: 'Night lantern', u: ['days', 8], r: 2, s: 'lhand' },     // 61
  { n: 'Glass wings', u: ['note', 1], r: 5, s: 'back', hid: 1 } // 62   hid: listed once owned
];

MORE.draw.aF = function (v) {
  var st = ink(3.5), s2 = ink(2.5), s3 = ink(3), o = '', i, k;
  function star(cx, cy, R, r) {
    var p = [];
    for (var j = 0; j < 10; j++) {
      var a = Math.PI * (-90 + 36 * j) / 180, d = j % 2 ? r : R;
      p.push((cx + d * Math.cos(a)).toFixed(1) + ' ' + (cy + d * Math.sin(a)).toFixed(1));
    }
    return 'M' + p.join(' L') + ' Z';
  }
  function line(d, w, c) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function tube(d, w, c) { return line(d, w + 3, INK) + line(d, w, c); }   // a coloured stroke with a dark outline
  function flower(x, y, c) {
    var pe = '';
    for (var j = 0; j < 5; j++) {
      var a = Math.PI * 2 * j / 5 - Math.PI / 2;
      pe += '<circle cx="' + (x + 3.6 * Math.cos(a)).toFixed(1) + '" cy="' + (y + 3.6 * Math.sin(a)).toFixed(1) + '" r="3.4"/>';
    }
    return '<g fill="' + c + '"' + ink(2) + '>' + pe + '</g><g fill="' + c + '">' + pe + '</g><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2.2" fill="#FFE14D"/>';
  }
  switch (v) {
    case 31: return [45, 75].map(function (x) {   // star shades
      return '<path d="' + star(x, 79, 15, 7.5) + '" fill="#FFD23F"' + s3 + '/><path d="' + star(x, 79.5, 8.5, 4.2) + '" fill="' + INK + '"/>' +
        '<circle cx="' + (x - 2.5) + '" cy="77" r="1.5" fill="#fff" opacity=".8"/>';
    }).join('') + line('M58 77 L62 77', 3, INK);
    case 32: return line('M29 74 L20 72 M91 74 L100 72', 3, INK) +   // 3D glasses
      '<rect x="29" y="70" width="29" height="17" rx="3" fill="#fff"' + s3 + '/><rect x="62" y="70" width="29" height="17" rx="3" fill="#fff"' + s3 + '/>' +
      '<rect x="33" y="73.5" width="21" height="10" rx="1.5" fill="#FF3B3B" fill-opacity=".8"/><rect x="66" y="73.5" width="21" height="10" rx="1.5" fill="#2EC7FF" fill-opacity=".8"/>' +
      line('M58 75 L62 75', 3, INK);
    case 33: return tube('M14 84 Q14 18 60 18 Q106 18 106 84', 4, '#FF8FD1') + both(function (X) {   // earmuffs
      return '<circle cx="' + X(11) + '" cy="88" r="12" fill="#FFB3E1"' + s3 + '/><circle cx="' + X(11) + '" cy="88" r="6.5" fill="#fff" opacity=".55"/>' +
        '<circle cx="' + X(7) + '" cy="82" r="2" fill="#fff" opacity=".9"/>';
    });
    case 34: return both(function (X) { return tube('M' + X(24) + ' 79 L' + X(13) + ' 79', 5, '#3B3B52'); }) +   // VR headset
      '<rect x="22" y="63" width="76" height="32" rx="11" fill="#EDEFF5"' + st + '/><rect x="28" y="68" width="64" height="22" rx="8" fill="#2b2b3a"/>' +
      '<rect class="avlz" x="34" y="76" width="52" height="6" rx="3" fill="#FF5BD8"/>' +
      '<path d="M32 65.5 Q60 62 88 65.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".9"/>';
    case 35: return line('M20 56 L64 72 M87 80 L103 86', 3, INK) +   // eye patch
      '<path d="M62 70 Q75 64 88 70 Q91 86 75 92 Q59 86 62 70 Z" fill="' + INK + '"/><path d="M68 72 Q73 69 78 70" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".35"/>';
    case 36: o = 'M30 66 Q60 58 90 66 Q97 82 88 94 Q76 100 68 96 Q64 102 60 102 Q56 102 52 96 Q44 100 32 94 Q23 82 30 66 Z';   // snorkel mask
      return line('M28 80 L16 78 M92 80 L104 78', 5, INK) + tube('M92 84 Q102 84 102 70 L104 34', 4.5, '#FFD23F') +
        '<rect x="99" y="26" width="10" height="9" rx="3" fill="#FF8A1F"' + ink(2.2) + '/>' +
        '<path d="' + o + '" fill="#BFE6FF" fill-opacity=".35" stroke="' + INK + '" stroke-width="8" stroke-linejoin="round"/>' +
        '<path d="' + o + '" fill="none" stroke="#FF8A1F" stroke-width="4.5" stroke-linejoin="round"/>' +
        '<path d="M36 70 Q42 67 48 67" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>';
    case 37: return '<circle cx="66" cy="94" r="2.4" fill="#E6F4FF"' + ink(1.2) + '/><circle cx="65.4" cy="93.4" r=".8" fill="#fff"/>';   // tiny nose stud
    case 38: return tube('M33 118 Q60 146 87 118', 3.5, '#FF5B5B') + both(function (X, s) {   // neck headphones
      var tr = ' transform="rotate(' + (-25 * s) + ' ' + X(32) + ' 119)"';
      return '<ellipse cx="' + X(32) + '" cy="119" rx="8" ry="11"' + tr + ' fill="#2b2b3a"' + s3 + '/><ellipse cx="' + X(32) + '" cy="119" rx="4" ry="6.5"' + tr + ' fill="#FF5B5B"/>';
    });
    case 39: return tube('M40 110 L60 128 L80 110', 3, '#2E6BD9') +   // lanyard and ID
      '<rect x="56" y="125" width="8" height="5" rx="1.5" fill="#9AA4B2"' + ink(1.5) + '/>' +
      '<rect x="49" y="129" width="22" height="20" rx="3" fill="#fff"/><rect x="49" y="129" width="22" height="6" rx="2" fill="#2E6BD9"/>' +
      '<circle cx="55.5" cy="141.5" r="3.5" fill="#FFB38A"' + ink(1.2) + '/>' + line('M61 139.5 L67 139.5 M61 143.5 L66 143.5', 1.6, '#9AA4B2') +
      '<rect x="49" y="129" width="22" height="20" rx="3" fill="none"' + s2 + '/>';
    case 40: return '<path d="M56 122 L64 122 L69 139 L60 148 L51 139 Z" fill="#2E6BD9"' + s2 + '/>' +   // tie
      line('M55 131 L65 127.5 M53.5 140 L66.5 135', 2.5, '#FFD23F') +
      '<path d="M53 113 L67 113 L64 122 L56 122 Z" fill="#2E6BD9"' + s2 + '/>';
    case 41: k = ['#FF5B8A', '#FFB020', '#C8A2FF'];   // flower lei: 7 flowers along a curve round the neck
      for (i = 0; i < 7; i++) {
        var t = i / 6, u = 1 - t;
        o += flower(u * u * 26 + 2 * t * u * 60 + t * t * 94, u * u * 112 + 2 * t * u * 140 + t * t * 112, k[i % 3]);
      }
      return o;
    case 42: return '<path d="M88 104 L101 113 L46 142 L35 135 Z" fill="#9B6BFF"' + s3 + '/>' +   // star student sash
      '<path d="' + star(70, 122, 7, 3.2) + '" fill="#FFE14D"' + ink(1.8) + '/>';
    case 43: return both(function (X) {   // cat backpack straps
      var d = 'M' + X(30) + ' 56 Q' + X(24) + ' 92 ' + X(30) + ' 128';
      return tube(d, 5, '#C8A2FF') + '<rect x="' + (X(27) - 3.5) + '" y="96" width="7" height="7" rx="1.5" fill="#FFE14D"' + ink(1.8) + '/>';
    });
    case 44: return tube('M101 96 Q72 122 46 140', 4, '#8A5A2B');   // pencil quiver strap
    case 50: o = '<rect x="99" y="80" width="24" height="34" rx="4" fill="#3B3B52"' + s3 + '/><rect x="102.5" y="84" width="17" height="8" rx="1.5" fill="#B6FF2E"/>' +   // calculator
      '<text x="118" y="90.6" font-size="6.5" font-weight="700" font-family="monospace" text-anchor="end" fill="#2b4a00">3.14</text>';
      for (i = 0; i < 3; i++) for (k = 0; k < 3; k++)
        o += '<rect x="' + (103 + k * 5.6).toFixed(1) + '" y="' + (95 + i * 5.5) + '" width="4" height="3.8" rx="1" fill="' + (i === 2 && k === 2 ? '#FF8A1F' : '#EDEFF5') + '"/>';
      return o;
    case 51: o = '';   // ruler
      for (i = 0; i < 11; i++) o += 'M2 ' + (66 + i * 6) + ' L' + (i % 2 ? 6 : 9) + ' ' + (66 + i * 6) + ' ';
      return '<g transform="rotate(-15 8 110)"><rect x="2" y="62" width="12" height="70" rx="2" fill="#FFD23F"' + s2 + '/>' +
        '<path d="' + o + '" stroke="' + INK + '" stroke-width="1.4"/></g>';
    case 52: o = '';   // protractor
      for (i = 15; i < 180; i += 15) {
        var a = Math.PI * i / 180, r0 = i % 45 ? 11.5 : 9.5;
        o += 'M' + (112 + r0 * Math.cos(a)).toFixed(1) + ' ' + (100 - r0 * Math.sin(a)).toFixed(1) + ' L' + (112 + 14 * Math.cos(a)).toFixed(1) + ' ' + (100 - 14 * Math.sin(a)).toFixed(1) + ' ';
      }
      return '<path d="M97 100 A15 15 0 0 1 127 100 Z" fill="#7CC8FF" fill-opacity=".8"' + s2 + '/>' +
        '<path d="' + o + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M106 100 A6 6 0 0 1 118 100" fill="none"' + ink(1.4) + '/>' +
        '<circle cx="112" cy="100" r="1.6" fill="' + INK + '"/>';
    case 53: return tube('M8 84 L-1 126', 3, '#C9CED6') + tube('M8 84 L18 122', 3, '#C9CED6') +   // compass
      line('M-1 126 L-2 132', 2, INK) + '<path d="M15 121 L21 123 L17.5 131 Z" fill="#FFD23F"' + ink(1.8) + '/><circle cx="17.6" cy="130" r="1.2" fill="' + INK + '"/>' +
      '<rect x="6" y="74" width="4" height="7" rx="1" fill="' + INK + '"/><circle cx="8" cy="84" r="4.5" fill="#FF5B5B"' + ink(2) + '/>';
    case 54: return '<rect x="36" y="138" width="48" height="10" rx="2" fill="#2E6BD9"' + s2 + '/><rect x="40" y="129" width="42" height="10" rx="2" fill="#E8452C"' + s2 + '/>' +   // book stack
      '<rect x="38" y="120" width="44" height="10" rx="2" fill="#4FD97A"' + s2 + '/>' +
      '<path d="M80.5 140.5 L80.5 145.5 M78.5 131.5 L78.5 136.5 M78.5 122.5 L78.5 127.5" stroke="#fff" stroke-width="3"/>' +
      '<text x="56" y="128.2" font-size="8" font-weight="700" text-anchor="middle" fill="#fff">x²</text>';
    case 55: return tube('M47 120 Q37 120 39 128 Q41 134 50 132 M73 120 Q83 120 81 128 Q79 134 70 132', 2.5, '#FFC107') +   // trophy
      '<rect x="56" y="134" width="8" height="7" fill="#E0A000"' + ink(2) + '/><rect x="47" y="140" width="26" height="7" rx="2" fill="#7A4A28"' + s2 + '/>' +
      '<path d="M45 115 L75 115 Q75 134 60 136 Q45 134 45 115 Z" fill="#FFC94A"' + s3 + '/>' +
      '<path d="' + star(60, 124, 5.5, 2.5) + '" fill="#fff" opacity=".85"/><path d="M49 119 Q49 127 53 131" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>';
    case 56: return tube('M107 118 L113 92', 5, '#2b2b3a') +   // microphone
      '<rect x="107.5" y="92" width="11" height="4" rx="1.5" fill="#FF5B5B"' + ink(1.5) + ' transform="rotate(14 113 94)"/>' +
      '<circle cx="114" cy="85" r="9" fill="#C9CED6"' + s3 + '/>' +
      '<path d="M108 82 L120 82 M107 86 L121 86 M109 90 L119 90 M111 77.5 L111 92.5 M117 77.5 L117 92.5" stroke="#8A93A3" stroke-width="1.3"/>' +
      '<circle cx="111" cy="81" r="2" fill="#fff" opacity=".85"/>';
    case 57: o = 'M-18 42 A24 24 0 0 1 30 42 Q24 37 18 42 Q12 37 6 42 Q0 37 -6 42 Q-12 37 -18 42 Z';   // umbrella
      return tube('M6 40 L11 118', 2, '#3B3B52') + tube('M11 118 Q12 127 6 127 Q1 127 1 122', 2.5, '#8A5A2B') + line('M6 18 L6 12', 3, INK) +
        '<path d="' + o + '" fill="#53B7FF"/>' +
        '<path d="M6 18 Q-3 28 -6 42 Q0 37 6 42 Q12 37 18 42 Q15 28 6 18 Z" fill="#FFD23F"/>' +
        '<path d="M6 18 Q-3 28 -6 42 M6 18 Q15 28 18 42" fill="none" stroke="' + INK + '" stroke-width="2"/>' +
        '<path d="' + o + '" fill="none"' + s3 + '/>';
    case 58: return '<rect x="44" y="116" width="13" height="6" rx="2" fill="#3B3B52"' + s2 + '/><rect x="38" y="120" width="44" height="25" rx="6" fill="#2b2b3a"' + s3 + '/>' +   // camera
      '<rect x="70" y="124" width="8" height="5" rx="1.5" fill="#FFE14D"/><circle cx="44" cy="126" r="2" fill="#FF3B3B"/>' +
      '<circle cx="60" cy="132.5" r="10" fill="#9AA4B2"' + s2 + '/><circle cx="60" cy="132.5" r="6" fill="#2E6BD9"' + ink(2) + '/><circle cx="57.5" cy="130" r="2" fill="#fff" opacity=".8"/>';
    case 59: return '<path d="M14 108 Q8 70 -4 8" fill="none" stroke="' + INK + '" stroke-width="1.2"/><g class="avbal">' +   // kite
      '<path d="M-4 34 Q-12 44 -5 52 Q2 60 -8 70" fill="none" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<path d="M-11 44 L-7 47 L-11 50 Z M-3 44 L-7 47 L-3 50 Z M-8 57 L-4 60 L-8 63 Z M0 57 L-4 60 L0 63 Z" fill="#53B7FF"' + ink(1.2) + '/>' +
      '<path d="M-4 -18 L11 4 L-4 4 Z M-4 34 L-19 4 L-4 4 Z" fill="#FF5B5B"/><path d="M11 4 L-4 34 L-4 4 Z M-19 4 L-4 -18 L-4 4 Z" fill="#FFD23F"/>' +
      '<path d="M-4 -18 L-4 34 M-19 4 L11 4" stroke="' + INK + '" stroke-width="1.5"/><path d="M-4 -18 L11 4 L-4 34 L-19 4 Z" fill="none"' + s3 + '/></g>';
    case 60: o = '';   // sparkler
      for (i = 0; i < 8; i++) {
        var b = Math.PI * i / 4 + 0.2, len = i % 2 ? 9 : 12.5;
        o += 'M' + (119 + 5 * Math.cos(b)).toFixed(1) + ' ' + (66 + 5 * Math.sin(b)).toFixed(1) + ' L' + (119 + len * Math.cos(b)).toFixed(1) + ' ' + (66 + len * Math.sin(b)).toFixed(1) + ' ';
      }
      return tube('M103 120 L117 74', 1.8, '#9AA4B2') + '<circle class="avlz" cx="119" cy="66" r="15" fill="#FFE14D" opacity=".4"/>' +
        '<path d="' + o + '" stroke="#FF8A1F" stroke-width="2.2" stroke-linecap="round"/>' +
        '<circle cx="119" cy="66" r="4.5" fill="#FFF6B0"' + ink(1.5) + '/>' +
        '<g fill="#fff"><circle cx="131" cy="58" r="1.3"/><circle cx="108" cy="57" r="1.1"/><circle cx="128" cy="77" r="1.2"/></g>';
    case 61: return '<circle class="avlz" cx="6" cy="123" r="17" fill="#FFD23F" opacity=".35"/>' +   // night lantern
      tube('M0 106 Q6 94 12 106', 1.5, '#9AA4B2') +
      '<path d="M-3 112 L15 112 L12 106 L0 106 Z" fill="#B8203A"' + ink(2.2) + '/><rect x="-3" y="112" width="18" height="22" rx="3" fill="#FFE9A6"' + s2 + '/>' +
      '<path d="M6 128 Q1 122 6 116 Q11 122 6 128 Z" fill="#FF8A1F"/><path d="M6 127 Q4 124 6 120 Q8 124 6 127 Z" fill="#FFE14D"/>' +
      '<path d="M1 112 L1 134 M11 112 L11 134" stroke="#B8203A" stroke-width="1.6"/>' +
      '<rect x="-5" y="133" width="22" height="5" rx="2" fill="#B8203A"' + ink(2.2) + '/>';
  }
  return '';
};

MORE.draw.aB = function (v) {
  var st = ink(3.5), o = '';
  switch (v) {
    case 43: return both(function (X) {   // cat backpack: a lilac bag with cat ears peeking over the head
      return '<path d="M' + X(34) + ' 30 L' + X(32) + ' 8 L' + X(50) + ' 21 Z" fill="#C8A2FF"' + st + '/><path d="M' + X(36) + ' 25 L' + X(35) + ' 14 L' + X(45) + ' 21 Z" fill="#FF9EC4"/>';
    }) + '<path d="M28 62 Q28 18 60 18 Q92 18 92 62 Z" fill="#C8A2FF"' + st + '/>';
    case 44:   // pencil quiver over the right shoulder
      [[82, 0, '#FFD23F'], [88.5, -5, '#FF5B8A'], [95, 2, '#53B7FF']].forEach(function (p) {
        var x = p[0], y = p[1];
        o += '<rect x="' + x + '" y="' + y + '" width="6" height="24" fill="' + p[2] + '"' + ink(2) + '/>' +
          '<path d="M' + x + ' ' + y + ' L' + (x + 3) + ' ' + (y - 8) + ' L' + (x + 6) + ' ' + y + ' Z" fill="#F2C27A"' + ink(2) + '/>' +
          '<path d="M' + (x + 2) + ' ' + (y - 5.3) + ' L' + (x + 3) + ' ' + (y - 8) + ' L' + (x + 4) + ' ' + (y - 5.3) + ' Z" fill="' + INK + '"/>';
      });
      return '<g transform="rotate(28 90 50)">' + o + '<rect x="79" y="18" width="24" height="62" rx="5" fill="#8A5A2B"' + st + '/>' +
        '<path d="M80 26 L102 26" stroke="#5B3A1E" stroke-width="3"/></g>';
    case 45: return both(function (X) {   // bat wings
      return '<path d="M' + X(22) + ' 76 L' + X(2) + ' 52 L' + X(-16) + ' 58 Q' + X(-10) + ' 70 ' + X(-16) + ' 86 Q' + X(-6) + ' 82 ' + X(-4) + ' 94 Q' + X(4) + ' 88 ' +
        X(8) + ' 100 Q' + X(14) + ' 92 ' + X(22) + ' 100 Z" fill="#5B3FC4"' + st + '/>' +
        '<path d="M' + X(2) + ' 52 L' + X(-4) + ' 94 M' + X(2) + ' 52 L' + X(8) + ' 100 M' + X(2) + ' 52 L' + X(-16) + ' 86" fill="none" stroke="' + INK + '" stroke-width="2"/>';
    });
    case 62: return both(function (X) {   // glass wings
      return '<path d="M' + X(23) + ' 78 L' + X(8) + ' 40 L' + X(-18) + ' 34 L' + X(-12) + ' 66 L' + X(4) + ' 84 Z" fill="#9FE8FF"' + st + '/><path d="M' + X(23) + ' 92 L' + X(-4) + ' 92 L' + X(-14) + ' 118 L' + X(6) + ' 130 L' + X(22) + ' 112 Z" fill="#C79BFF"' + st + '/>' +
        '<path d="M' + X(23) + ' 78 L' + X(-6) + ' 50 M' + X(8) + ' 40 L' + X(-12) + ' 66 M' + X(23) + ' 94 L' + X(-2) + ' 116 M' + X(-4) + ' 92 L' + X(6) + ' 130" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>';
    });
    case 46: return both(function (X) {   // butterfly wings
      return '<path d="M' + X(24) + ' 80 C' + X(4) + ' 34 ' + X(-24) + ' 38 ' + X(-16) + ' 70 Q' + X(-12) + ' 88 ' + X(22) + ' 94 Z" fill="#FF8A1F"' + st + '/>' +
        '<path d="M' + X(22) + ' 98 C' + X(2) + ' 96 ' + X(-12) + ' 118 ' + X(0) + ' 130 C' + X(8) + ' 136 ' + X(18) + ' 124 ' + X(24) + ' 110 Z" fill="#FF5B8A"' + st + '/>' +
        '<circle cx="' + X(-6) + '" cy="58" r="4" fill="#FFE14D"/><circle cx="' + X(4) + '" cy="72" r="3" fill="#fff"/><circle cx="' + X(6) + '" cy="118" r="3" fill="#FFE14D"/>';
    });
  }
  return '';
};

MORE.draw.aU = function (v) {
  switch (v) {
    case 47: return both(function (X) {   // rocket boots: flames, heel fins, chunky red soles
      var c = X(44);
      return '<path class="avjet" d="M' + (c - 9) + ' 156 Q' + c + ' 167 ' + (c + 9) + ' 156 Z" fill="#FF8A1F"/><path class="avjet" d="M' + (c - 5) + ' 156 Q' + c + ' 163 ' + (c + 5) + ' 156 Z" fill="#FFE14D"/>' +
        '<path d="M' + X(34) + ' 144 L' + X(20) + ' 134 L' + X(22) + ' 154 Z" fill="#FFD23F"' + ink(2.2) + '/>' +
        '<rect x="' + (c - 16) + '" y="147" width="32" height="10" rx="3.5" fill="#E8452C"' + ink(2.5) + '/>' +
        '<path d="M' + (c - 12) + ' 154 L' + (c + 12) + ' 154" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>';
    });
    case 48: return both(function (X, s) {   // roller skates
      var c = X(44);
      return '<circle cx="' + (c - 9) + '" cy="156.3" r="2.8" fill="#7CF2A2"' + ink(2) + '/><circle cx="' + (c + 9) + '" cy="156.3" r="2.8" fill="#7CF2A2"' + ink(2) + '/>' +
        '<rect x="' + (c - 15) + '" y="149" width="30" height="6" rx="3" fill="#FF7AC0"' + ink(2.5) + '/>' +
        '<circle cx="' + (c - 16 * s) + '" cy="151" r="2.6" fill="#FFE14D"' + ink(1.8) + '/>';
    });
    case 49: return '<circle cx="20" cy="156" r="3.5" fill="#3B3B52"' + ink(2) + '/><circle cx="108" cy="156" r="3.5" fill="#3B3B52"' + ink(2) + '/>' +   // scooter
      '<path d="M100 151 L108 155 M108 155 L113 90 M103 90 L123 90" fill="none" stroke="' + INK + '" stroke-width="6.5" stroke-linecap="round"/>' +
      '<path d="M100 151 L108 155 M108 155 L113 90 M103 90 L123 90" fill="none" stroke="#C9CED6" stroke-width="3.5" stroke-linecap="round"/>' +
      '<rect x="99" y="87" width="7" height="6" rx="2" fill="#FF5B5B"' + ink(1.8) + '/><rect x="120" y="87" width="7" height="6" rx="2" fill="#FF5B5B"' + ink(1.8) + '/>' +
      '<rect x="14" y="148.5" width="90" height="6" rx="3" fill="#53B7FF"' + ink(3) + '/>';
  }
  return '';
};
  /* --- frag-k --- */
/* Character: CAT.k items 20..39 (kB draws behind the body, kF on top of it) */
MORE.items.k = [
  { n: 'Koala' }, { n: 'Hamster' }, { n: 'Sheep', p: 30 }, { n: 'Panda', p: 40 }, { n: 'Hedgehog', p: 40 },
  { n: 'Raccoon', p: 60 }, { n: 'Sloth', p: 60 }, { n: 'Bee', p: 60 }, { n: 'Ladybird', p: 60 }, { n: 'Goat', p: 80 },
  { n: 'Red panda', p: 80 }, { n: 'Deer', p: 100, lv: 2 }, { n: 'Elephant', p: 100, lv: 2 }, { n: 'Bat', p: 120, lv: 3 },
  { n: 'Butterfly', p: 120, lv: 3 }, { n: 'Crab', p: 150, lv: 4 }, { n: 'Octopus', p: 150, lv: 4 }, { n: 'Yeti', p: 200, lv: 6 },
  { n: 'Phoenix', p: 300, lv: 8 }, { n: 'Star sprite', u: ['quests', 12], r: 3 }
];
MORE.draw.kB = function (v, fill) {
  var st = ink(4), s3 = ink(3);
  function F(d) { return '<path d="' + d + '" fill="' + fill + '"' + st + '/>'; }
  function shade(d, o) { return '<path d="' + d + '" fill="#000" opacity="' + (o || '.18') + '"/>'; }
  switch (v) {
    case 20: return both(function (X, s) {   // koala: big fluffy ears
      return '<circle cx="' + X(20) + '" cy="50" r="18" fill="' + fill + '"' + st + '/>' +
        [[6, 40], [5, 54], [10, 66]].map(function (p) { return '<circle cx="' + X(p[0]) + '" cy="' + p[1] + '" r="6" fill="' + fill + '"' + s3 + '/>'; }).join('') +
        '<circle cx="' + X(20) + '" cy="50" r="17" fill="' + fill + '"/><circle cx="' + X(21) + '" cy="51" r="10" fill="#fff" opacity=".6"/>';
    });
    case 21: return both(function (X) {   // hamster: tiny round ears
      return '<circle cx="' + X(34) + '" cy="36" r="10" fill="' + fill + '"' + st + '/><circle cx="' + X(34) + '" cy="36" r="5" fill="#FF9EC4"/>';
    });
    case 22: var o = '';   // sheep: woolly cloud all round, little ears sticking out
      [180, 204, 228, 252, 276, 300, 324, 348, 372].forEach(function (a) {
        var r = a * Math.PI / 180; o += '<circle cx="' + Math.round(60 + 46 * Math.cos(r)) + '" cy="' + Math.round(78 + 46 * Math.sin(r)) + '" r="12" fill="#F7F4EC"' + s3 + '/>';
      });
      [[14, 104], [106, 104], [22, 118], [98, 118]].forEach(function (p) { o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="11" fill="#F7F4EC"' + s3 + '/>'; });
      return o + '<circle cx="60" cy="80" r="46" fill="#F7F4EC"/>' + both(function (X, s) {
        return '<ellipse cx="' + X(4) + '" cy="70" rx="13" ry="7" transform="rotate(' + (-18 * s) + ' ' + X(4) + ' 70)" fill="' + fill + '"' + st + '/>';
      });
    case 23: return both(function (X) { return '<circle cx="' + X(30) + '" cy="40" r="13" fill="#2b2b3a"' + st + '/>'; });   // panda: black ears
    case 24: var sp = '';   // hedgehog: a ring of spikes behind
      for (var i = 0; i < 13; i++) {
        var a = (170 + i * 16.7) * Math.PI / 180, b = a - 0.17, c = a + 0.17;
        sp += 'M' + (60 + 40 * Math.cos(b)).toFixed(1) + ' ' + (84 + 40 * Math.sin(b)).toFixed(1) + ' L' + (60 + 66 * Math.cos(a)).toFixed(1) + ' ' + (84 + 66 * Math.sin(a)).toFixed(1) +
          ' L' + (60 + 40 * Math.cos(c)).toFixed(1) + ' ' + (84 + 40 * Math.sin(c)).toFixed(1) + ' Z ';
      }
      return '<path d="' + sp + '" fill="#7A4A28"' + s3 + '/><path d="' + sp + '" fill="#000" opacity=".15"/>';
    case 25: return '<path d="M98 126 Q122 140 134 120 Q138 104 126 90 Q120 110 98 112 Z" fill="' + fill + '"' + st + '/>' +   // raccoon: ringed tail and ears
      '<path d="M121 97 Q128 104 132 102 M114 112 Q124 124 134 114 M104 122 Q116 136 128 130" fill="none" stroke="#2b2b3a" stroke-width="6" stroke-linecap="round"/>' +
      both(function (X) { return '<path d="M' + X(28) + ' 50 Q' + X(22) + ' 18 ' + X(34) + ' 18 Q' + X(48) + ' 22 ' + X(54) + ' 34 Z" fill="' + fill + '"' + st + '/><path d="M' + X(32) + ' 40 Q' + X(30) + ' 26 ' + X(36) + ' 25 Q' + X(43) + ' 28 ' + X(46) + ' 34 Z" fill="#2b2b3a" opacity=".6"/>'; });
    case 26: return '<path d="M40 34 L44 24 L50 32 L56 20 L62 31 L70 22 L72 34 Z" fill="' + fill + '"' + s3 + '/>';   // sloth: a scruffy tuft
    case 27: return both(function (X, s) {   // bee: see-through wings and antennae
      return '<ellipse cx="' + X(2) + '" cy="66" rx="20" ry="13" transform="rotate(' + (30 * s) + ' ' + X(2) + ' 66)" fill="#DDF4FF" fill-opacity=".85"' + s3 + '/>' +
        '<ellipse cx="' + X(6) + '" cy="86" rx="14" ry="9" transform="rotate(' + (10 * s) + ' ' + X(6) + ' 86)" fill="#DDF4FF" fill-opacity=".85"' + s3 + '/>' +
        '<path d="M' + X(48) + ' 34 Q' + X(44) + ' 16 ' + X(34) + ' 8" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><circle cx="' + X(33) + '" cy="7" r="6" fill="#2b2b3a"' + ink(2.5) + '/>';
    });
    case 28: return both(function (X, s) {   // ladybird: open spotted shell and antennae
      var d = 'M' + X(52) + ' 38 Q' + X(4) + ' 30 ' + X(-6) + ' 82 Q' + X(-8) + ' 116 ' + X(16) + ' 128 Q' + X(20) + ' 80 ' + X(52) + ' 38 Z';
      return '<path d="' + d + '" fill="#E8452C"' + st + '/>' +
        [[14, 58, 5], [2, 82, 6], [6, 108, 5]].map(function (p) { return '<circle cx="' + X(p[0]) + '" cy="' + p[1] + '" r="' + p[2] + '" fill="#2b2b3a"/>'; }).join('') +
        '<path d="M' + X(50) + ' 34 Q' + X(46) + ' 18 ' + X(38) + ' 12" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/><circle cx="' + X(37) + '" cy="11" r="4.5" fill="#2b2b3a"/>';
    });
    case 29: return both(function (X, s) {   // goat: curled-back horns and floppy ears
      return '<path d="M' + X(40) + ' 40 Q' + X(30) + ' 6 ' + X(10) + ' 14 Q' + X(2) + ' 22 ' + X(10) + ' 34 Q' + X(14) + ' 26 ' + X(20) + ' 24 Q' + X(30) + ' 24 ' + X(32) + ' 46 Z" fill="#E9DDC0"' + s3 + '/>' +
        '<path d="M' + X(26) + ' 16 L' + X(30) + ' 24 M' + X(16) + ' 14 L' + X(20) + ' 23" stroke="#B8A57E" stroke-width="2.5" stroke-linecap="round"/>' +
        '<ellipse cx="' + X(12) + '" cy="62" rx="15" ry="7" transform="rotate(' + (-28 * s) + ' ' + X(12) + ' 62)" fill="' + fill + '"' + st + '/>';
    });
    case 30: return '<path d="M98 124 Q126 136 132 112 Q136 92 122 80 Q118 104 98 108 Z" fill="#D9662B"' + st + '/>' +   // red panda: ringed tail and white-rimmed ears
      '<path d="M118 90 Q126 96 131 93 M110 108 Q122 116 133 108" fill="none" stroke="#7A2E14" stroke-width="5" stroke-linecap="round"/>' +
      both(function (X) { return '<path d="M' + X(26) + ' 52 Q' + X(18) + ' 20 ' + X(32) + ' 18 Q' + X(48) + ' 22 ' + X(54) + ' 36 Z" fill="#fff"' + st + '/><path d="M' + X(31) + ' 44 Q' + X(27) + ' 27 ' + X(34) + ' 26 Q' + X(43) + ' 28 ' + X(47) + ' 36 Z" fill="#7A2E14"/>'; });
    case 31: return both(function (X, s) {   // deer: branching antlers and leaf ears
      return '<path d="M' + X(42) + ' 36 L' + X(34) + ' 4 M' + X(37) + ' 15 L' + X(24) + ' 8 M' + X(35) + ' 8 L' + X(40) + ' -6 M' + X(39) + ' 24 L' + X(26) + ' 22" fill="none" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/>' +
        '<path d="M' + X(42) + ' 36 L' + X(34) + ' 4 M' + X(37) + ' 15 L' + X(24) + ' 8 M' + X(35) + ' 8 L' + X(40) + ' -6 M' + X(39) + ' 24 L' + X(26) + ' 22" fill="none" stroke="#B07A45" stroke-width="4" stroke-linecap="round"/>' +
        '<ellipse cx="' + X(18) + '" cy="50" rx="13" ry="7" transform="rotate(' + (30 * s) + ' ' + X(18) + ' 50)" fill="' + fill + '"' + st + '/>';
    });
    case 32: return both(function (X, s) {   // elephant: big floppy ears
      var d = 'M' + X(30) + ' 52 Q' + X(-14) + ' 34 ' + X(-14) + ' 84 Q' + X(-12) + ' 116 ' + X(24) + ' 112 Z';
      return '<path d="' + d + '" fill="' + fill + '"' + st + '/><path d="M' + X(24) + ' 60 Q' + X(-4) + ' 50 ' + X(-4) + ' 84 Q' + X(-2) + ' 104 ' + X(22) + ' 102 Z" fill="#FF9EC4" opacity=".7"/>';
    });
    case 33: return both(function (X, s) {   // bat: scalloped wings and tall ears
      var d = 'M' + X(22) + ' 84 L' + X(-4) + ' 44 L' + X(-16) + ' 70 Q' + X(-8) + ' 72 ' + X(-8) + ' 82 Q' + X(-1) + ' 82 ' + X(0) + ' 94 Q' + X(8) + ' 92 ' + X(12) + ' 104 Q' + X(16) + ' 98 ' + X(22) + ' 100 Z';
      return '<path d="' + d + '" fill="#4A3A6B"' + st + '/><path d="M' + X(-4) + ' 44 L' + X(-8) + ' 82 M' + X(-4) + ' 44 L' + X(0) + ' 94 M' + X(-4) + ' 44 L' + X(12) + ' 104" stroke="#2b1f45" stroke-width="2"/>' +
        '<path d="M' + X(30) + ' 50 L' + X(24) + ' 6 L' + X(52) + ' 34 Z" fill="' + fill + '"' + st + '/><path d="M' + X(32) + ' 40 L' + X(28) + ' 18 L' + X(44) + ' 33 Z" fill="#000" opacity=".22"/>';
    });
    case 34: return both(function (X, s) {   // butterfly: patterned wings and curly antennae
      var up = 'M' + X(30) + ' 70 Q' + X(-20) + ' 18 ' + X(-14) + ' 64 Q' + X(-8) + ' 82 ' + X(26) + ' 86 Z';
      var lo = 'M' + X(26) + ' 88 Q' + X(-16) + ' 90 ' + X(-14) + ' 124 Q' + X(-2) + ' 138 ' + X(26) + ' 112 Z';
      return '<path d="' + up + '" fill="#FF8FC8"' + st + '/><path d="' + lo + '" fill="#7CC8FF"' + st + '/>' +
        '<circle cx="' + X(-2) + '" cy="56" r="7" fill="#FFE14D"' + ink(2) + '/><circle cx="' + X(-4) + '" cy="118" r="5" fill="#fff"' + ink(2) + '/>' +
        '<path d="M' + X(50) + ' 34 Q' + X(44) + ' 12 ' + X(30) + ' 8 Q' + X(24) + ' 10 ' + X(28) + ' 15" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>';
    });
    case 35: return both(function (X, s) {   // crab: big raised claws and little legs
      return '<path d="M' + X(20) + ' 96 Q' + X(2) + ' 84 ' + X(4) + ' 60" fill="none" stroke="' + INK + '" stroke-width="11" stroke-linecap="round"/>' +
        '<path d="M' + X(20) + ' 96 Q' + X(2) + ' 84 ' + X(4) + ' 60" fill="none" stroke="' + fill + '" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M' + X(4) + ' 62 Q' + X(-16) + ' 50 ' + X(-8) + ' 28 L' + X(4) + ' 40 L' + X(12) + ' 26 Q' + X(22) + ' 48 ' + X(4) + ' 62 Z" fill="' + fill + '"' + st + '/>' +
        '<path d="M' + X(-8) + ' 28 L' + X(4) + ' 40 L' + X(12) + ' 26" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2"/>' +
        [118, 128].map(function (y) { return '<path d="M' + X(24) + ' ' + y + ' L' + X(6) + ' ' + (y + 6) + ' L' + X(2) + ' ' + (y + 16) + '" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'; }).join('');
    });
    case 36: return both(function (X, s) {   // octopus: curly tentacles out to the sides
      return [[22, 112, -6, 122, 2, 140, -12, 142], [28, 126, 10, 138, 18, 156, 4, 156]].map(function (t) {
        var d = 'M' + X(t[0]) + ' ' + t[1] + ' Q' + X(t[2]) + ' ' + t[3] + ' ' + X(t[4]) + ' ' + t[5] + ' Q' + X(t[6]) + ' ' + (t[7] + 2) + ' ' + X(t[6]) + ' ' + (t[7] - 8);
        return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + fill + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>';
      }).join('') + '<circle cx="' + X(1) + '" cy="132" r="1.8" fill="#fff" opacity=".8"/><circle cx="' + X(14) + '" cy="146" r="1.8" fill="#fff" opacity=".8"/>';
    });
    case 37: var fur = 'M60 22 L68 30 L78 24 L82 34 L94 32 L94 44 L106 48 L102 58 L112 66 L106 74 L114 84 L106 92 L114 102 L104 108 L110 120 L98 122 L100 134 L60 140 L20 134 L22 122 L10 120 L16 108 L6 102 L14 92 L6 84 L14 74 L8 66 L18 58 L14 48 L26 44 L26 32 L38 34 L42 24 L52 30 Z';
      return '<path d="' + fur + '" fill="#F2F6FF"' + s3 + '/>' + both(function (X) { return '<path d="M' + X(36) + ' 32 Q' + X(26) + ' 14 ' + X(34) + ' 2 Q' + X(40) + ' 18 ' + X(46) + ' 30 Z" fill="#BFC9D9"' + s3 + '/>'; });   // yeti
    case 38: return '<circle class="avlz" cx="60" cy="40" r="34" fill="#FFB020" opacity=".35"/>' +   // phoenix: flame crest, fiery wings, tail plumes
      '<path d="M40 40 Q30 14 44 2 Q44 18 52 24 Q50 4 62 -10 Q62 10 70 20 Q74 6 86 2 Q80 22 80 40 Z" fill="#FF8A1F"' + s3 + '/><path d="M48 38 Q44 22 50 14 Q54 28 60 30 Q62 18 68 10 Q70 26 74 38 Z" fill="#FFE14D"/>' +
      both(function (X) {
        return '<path d="M' + X(22) + ' 80 Q' + X(-10) + ' 56 ' + X(-18) + ' 40 Q' + X(-6) + ' 48 ' + X(-4) + ' 58 Q' + X(-14) + ' 64 ' + X(-18) + ' 76 Q' + X(-4) + ' 74 ' + X(2) + ' 84 Q' + X(-8) + ' 94 ' + X(-8) + ' 104 Q' + X(8) + ' 96 ' + X(20) + ' 102 Z" fill="#E8452C"' + st + '/>' +
          '<path d="M' + X(18) + ' 84 Q' + X(4) + ' 70 ' + X(-6) + ' 56 Q' + X(4) + ' 64 ' + X(6) + ' 76 Q' + X(2) + ' 88 ' + X(6) + ' 94 Q' + X(12) + ' 90 ' + X(18) + ' 94 Z" fill="#FFB020"/>';
      });
    case 39: return '<circle class="avlz" cx="60" cy="86" r="62" fill="#FFE14D" opacity=".3"/>' +   // star sprite: golden star points behind
      '<path d="M60 -14 L74 34 L124 40 L98 80 L114 132 L60 112 L6 132 L22 80 L-4 40 L46 34 Z" fill="#FFD23F"' + st + '/>' +
      '<path d="M60 -6 L66 26 M118 44 L92 60 M110 124 L88 104 M10 124 L32 104 M2 44 L28 60" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>';
  }
  return '';
};
MORE.draw.kF = function (v) {
  var nose = '<path d="M55 91 L65 91 L60 96.5 Z" fill="#FF7AA8"' + ink(2) + '/>', dot = '<ellipse cx="60" cy="93" rx="4.5" ry="3.2" fill="' + INK + '"/>';
  function wh(o) { return '<g fill="#fff" opacity="' + (o || '.85') + '">'; }
  switch (v) {
    case 20: return '<ellipse cx="60" cy="92" rx="7.5" ry="10" fill="#3A3446"' + ink(2.5) + '/><ellipse cx="57.5" cy="88" rx="2" ry="3" fill="#fff" opacity=".6"/>';   // koala nose
    case 21: return '<ellipse cx="60" cy="122" rx="24" ry="16" fill="#fff" opacity=".4"/>' +   // hamster cheek pouches and belly
      '<ellipse cx="30" cy="100" rx="12" ry="10" fill="#fff" opacity=".45"/><ellipse cx="90" cy="100" rx="12" ry="10" fill="#fff" opacity=".45"/>' + nose +
      '<path d="M57 96.5 L63 96.5" stroke="' + INK + '" stroke-width="1.5" opacity=".5"/>';
    case 22: return '<g fill="#F7F4EC"' + ink(2.5) + '><circle cx="46" cy="40" r="9"/><circle cx="74" cy="40" r="9"/><circle cx="60" cy="36" r="10"/></g><circle cx="60" cy="40" r="8" fill="#F7F4EC"/>' + dot;   // sheep forehead tuft
    case 23: return '<ellipse cx="44" cy="80" rx="13" ry="16" transform="rotate(25 44 80)" fill="#000" opacity=".38"/><ellipse cx="76" cy="80" rx="13" ry="16" transform="rotate(-25 76 80)" fill="#000" opacity=".38"/>' +   // panda patches
      '<ellipse cx="60" cy="102" rx="15" ry="11" fill="#fff" opacity=".35"/><ellipse cx="60" cy="93" rx="5" ry="3.5" fill="' + INK + '"/>';
    case 24: return '<path d="M30 64 Q60 48 90 64 Q98 92 86 112 Q60 126 34 112 Q22 92 30 64 Z" fill="#FFE7C2" opacity=".45"/>' + '<circle cx="60" cy="93" r="4.5" fill="' + INK + '"/>';   // hedgehog face
    case 25: return '<path d="M20 70 Q32 64 44 72 Q52 76 60 74 Q68 76 76 72 Q88 64 100 70 L98 88 Q88 94 76 90 Q68 86 60 88 Q52 86 44 90 Q32 94 22 88 Z" fill="#2b2b3a" opacity=".5"/>' +   // raccoon mask
      '<ellipse cx="60" cy="100" rx="14" ry="9" fill="#fff" opacity=".4"/>' + dot;
    case 26: return '<path d="M26 72 Q34 54 60 58 Q86 54 94 72 Q98 100 82 112 Q60 120 38 112 Q22 100 26 72 Z" fill="#FFF1D6" opacity=".55"/>' +   // sloth face mask and sleepy eye stripes
      '<path d="M30 76 Q44 70 56 82 L52 92 Q40 84 30 90 Z M90 76 Q76 70 64 82 L68 92 Q80 84 90 90 Z" fill="#5B3A1E" opacity=".55"/>' + dot;
    case 27: return '<path d="M17 104 Q60 98 103.4 104 L101.5 114 Q60 108 18.5 114 Z M21.8 122 Q60 116 98.2 122 L92.5 130 Q60 124 27.5 130 Z" fill="#2b2b3a" opacity=".85"/>';   // bee stripes
    case 28: return '<g fill="#2b2b3a" opacity=".7"><circle cx="36" cy="120" r="4.5"/><circle cx="84" cy="122" r="4"/><circle cx="60" cy="132" r="4"/><circle cx="60" cy="46" r="5"/></g>';   // ladybird spots
    case 29: return '<path d="M52 128 Q60 150 68 128 Q60 132 52 128 Z" fill="#F2EAD3"' + ink(2.5) + '/>' + '<ellipse cx="60" cy="102" rx="13" ry="9" fill="#fff" opacity=".3"/>' + dot;   // goat beard
    case 30: return wh() + '<ellipse cx="40" cy="62" rx="6" ry="4"/><ellipse cx="80" cy="62" rx="6" ry="4"/></g>' +   // red panda brows, cheeks and tear marks
      '<path d="M22 92 Q38 94 50 108 Q60 114 70 108 Q82 94 98 92 Q98 120 60 124 Q22 120 22 92 Z" fill="#fff" opacity=".8"/>' +
      '<path d="M40 88 Q38 100 42 110 M80 88 Q82 100 78 110" fill="none" stroke="#7A2E14" stroke-width="4" stroke-linecap="round" opacity=".6"/>' + dot;
    case 31: return wh('.75') + '<circle cx="50" cy="48" r="3"/><circle cx="62" cy="44" r="3.5"/><circle cx="72" cy="50" r="2.5"/><circle cx="30" cy="114" r="2.5"/><circle cx="90" cy="116" r="3"/></g>' + dot;   // deer spots
    case 32: return '<path d="M53 84 Q52 96 42 100 Q34 102 30 95 L25 104 Q34 113 46 108 Q60 102 67 85 Z" fill="#000" fill-opacity=".1"' + ink(3) + '/>' +   // elephant trunk curling aside (body colour shows through) and a tusk
      '<path d="M48 91 L52 97 M41 97 L43 104" stroke="' + INK + '" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/><ellipse cx="27.5" cy="99.5" rx="2" ry="3.5" transform="rotate(30 27.5 99.5)" fill="' + INK + '" opacity=".6"/>' +
      '<path d="M74 100 Q80 112 90 110 Q82 106 81 98 Z" fill="#FFF8E7"' + ink(2.5) + '/>';
    case 33: return '<ellipse cx="60" cy="93" rx="6" ry="4" fill="#3A2E4F"/><path d="M56 92 L60 89 L64 92" fill="none" stroke="#fff" stroke-width="1.5" opacity=".5"/>';   // bat nose
    case 34: return '<path d="M60 40 L60 140" stroke="#000" stroke-opacity=".12" stroke-width="10" stroke-linecap="round"/>';   // butterfly body line
    case 35: return both(function (X) { return '<path d="M' + X(36) + ' 120 l4 4 M' + X(32) + ' 112 l4 4" stroke="#000" stroke-opacity=".2" stroke-width="3" stroke-linecap="round"/>'; });   // crab shell bumps
    case 36: return wh('.35') + '<circle cx="36" cy="50" r="5"/><circle cx="50" cy="42" r="3"/><circle cx="84" cy="48" r="4"/><circle cx="28" cy="120" r="3"/><circle cx="92" cy="118" r="4"/></g>';   // octopus spots
    case 37: return '<path d="M30 52 L38 44 L44 52 L52 42 L60 52 L68 42 L76 52 L82 44 L90 52 Q80 46 60 46 Q40 46 30 52 Z" fill="#F2F6FF"' + ink(2.5) + '/>' +   // yeti brow fur and big muzzle
      '<ellipse cx="60" cy="104" rx="20" ry="14" fill="#fff" opacity=".45"/><ellipse cx="60" cy="94" rx="6" ry="4" fill="' + INK + '"/>';
    case 38: return '<path d="M54 89 L66 89 L60 99 Z" fill="#FFB020"' + ink(2) + '/><ellipse cx="60" cy="124" rx="22" ry="14" fill="#FFE14D" opacity=".35"/>';   // phoenix beak and glowing chest
    case 39: return '<g fill="#fff"><text x="30" y="58" font-size="10" text-anchor="middle">✦</text><text x="92" y="124" font-size="9" text-anchor="middle">✦</text><text x="88" y="56" font-size="7" text-anchor="middle">✦</text></g>';   // star sprite sparkles
  }
  return '';
};
  /* --- frag-r --- */
/* Hair: CAT.r items 28..55. MORE.draw.r(v, f) returns [behind the body, in front of the face] like hairRaw */
MORE.items.r = [
  { n: 'Twists' }, { n: 'Bantu knots' }, { n: 'Fade with a design', p: 40 }, { n: 'Finger waves' }, { n: 'Locs updo', p: 30 },
  { n: 'Side bun' }, { n: 'Top knot' }, { n: 'Wolf cut', p: 40 }, { n: 'Shag' }, { n: 'Side part' }, { n: 'Slicked back' },
  { n: 'Half-up', p: 30 }, { n: 'Twin tails', p: 50 }, { n: 'Bowl cut' }, { n: 'Man bun', p: 30 }, { n: 'Frosted tips', p: 60 },
  { n: 'Middle part' }, { n: 'Side braid', p: 40 }, { n: 'Crown braid', p: 80, lv: 2 }, { n: 'Bubble ponytail', p: 60 },
  { n: 'Pixie' }, { n: 'Bed head' }, { n: 'Emo fringe', p: 50 }, { n: 'Quiff', p: 60 }, { n: 'Faux hawk', p: 80, lv: 2 },
  { n: 'Waves' }, { n: 'Curly fringe', p: 40 },
  { n: 'Aurora hair', u: ['days', 12], r: 3, g: [[0, '#7CFFCB'], [.5, '#53B7FF'], [1, '#B26BFF']] }
];
MORE.draw.r = function (v, f) {
  var st = ink(3.5), ln = ' fill="none" stroke="' + INK + '" stroke-opacity=".35" stroke-width="2.5" stroke-linecap="round"';
  var CAP = 'M16 72 C13 40 34 22 60 22 C86 22 107 40 104 72 C100 60 92 53 80 50 C68 47 52 47 40 50 C28 53 20 60 16 72 Z';
  var PART = 'M16 74 C13 40 34 22 60 22 C86 22 107 40 104 74 C100 58 86 46 60 34 C34 46 20 58 16 74 Z';
  var FRINGE = 'M15 76 C12 40 34 21 60 21 C86 21 108 40 105 76 C103 68 100 63 97 60 L88 60 L84 54 L78 60 L68 60 L64 54 L58 60 L48 60 L44 54 L38 60 L23 60 C20 63 17 68 15 76 Z';
  var LONG = 'M14 66 C10 36 34 23 60 23 C86 23 110 36 106 66 C112 90 116 112 114 130 Q104 136 94 128 L26 128 Q16 136 6 130 C4 112 8 90 14 66 Z';
  var SLICK = 'M18 66 C16 38 34 22 60 22 C86 22 104 38 102 66 C98 54 92 46 84 44 C70 40 50 40 36 44 C28 46 22 54 18 66 Z';
  function P(d) { return '<path d="' + d + '" fill="' + f + '"' + st + '/>'; }
  function C(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + st + '/>'; }
  function E(x, y, rx, ry, a) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"' + (a ? ' transform="rotate(' + a + ' ' + x + ' ' + y + ')"' : '') + ' fill="' + f + '"' + st + '/>'; }
  function Ln(d) { return '<path d="' + d + '"' + ln + '/>'; }
  function tie(x, y, c) { return '<circle cx="' + x + '" cy="' + y + '" r="4.5" fill="' + c + '"' + ink(2) + '/>'; }
  // a thick outlined strand (locs, tails) along a path
  function strand(d, w) { return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + (w + 5) + '" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + f + '" stroke-width="' + w + '" stroke-linecap="round"/>'; }
  var fade = '<path d="' + CAP + '" fill="' + f + '" fill-opacity=".5"/>';
  var o = '', i, a;
  switch (v) {
    case 28:   // twists: short two-strand twists all over
      for (i = 0; i < 9; i++) {
        a = -160 + i * 17.5; var r = a * Math.PI / 180, x = (60 + 42 * Math.cos(r)).toFixed(1), y = (70 + 42 * Math.sin(r)).toFixed(1);
        o += '<g transform="rotate(' + (a + 90) + ' ' + x + ' ' + y + ')"><rect x="' + (x - 5) + '" y="' + (y - 13) + '" width="10" height="24" rx="5" fill="' + f + '"' + st + '/>' +
          '<path d="M' + (x - 4) + ' ' + (y - 6) + ' L' + (+x + 4) + ' ' + (y - 2) + ' M' + (x - 4) + ' ' + (+y + 2) + ' L' + (+x + 4) + ' ' + (+y + 6) + '"' + ln + '/></g>';
      }
      return ['', o + P('M17 72 C14 46 34 32 60 32 C86 32 106 46 103 72 C96 58 80 52 60 52 C40 52 24 58 17 72 Z')];
    case 29:   // bantu knots on parted sections
      return ['', P(CAP) + Ln('M40 50 L46 34') + Ln('M80 50 L74 34') + Ln('M28 58 L22 44') + Ln('M92 58 L98 44') +
        [[22, 46], [40, 30], [60, 22], [80, 30], [98, 46]].map(function (p) {
          return C(p[0], p[1], 9) + '<path d="M' + (p[0] - 4) + ' ' + p[1] + ' a4 4 0 1 1 4 4"' + ln + '/>';
        }).join('')];
    case 30:   // skin fade with a lightning line shaved in
      return ['', fade + P('M26 52 C24 32 40 22 60 22 C80 22 96 32 94 52 C84 47 72 45 60 45 C48 45 36 47 26 52 Z') +
        '<path d="M21 63 L29 55 L28 61 L37 53" fill="none" stroke="' + INK + '" stroke-opacity=".4" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M21 63 L29 55 L28 61 L37 53" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'];
    case 31:   // finger waves: sleek and close with S-shaped ridges
      return ['', P('M17 70 C14 42 34 24 60 24 C86 24 106 42 103 70 C98 62 92 58 84 56 C76 60 68 56 60 52 C52 56 44 60 36 56 C28 58 21 63 17 70 Z') +
        Ln('M22 54 Q32 44 42 50 T62 46 T82 44 T100 52') + Ln('M28 40 Q38 32 48 38 T68 34 T92 38')];
    case 32:   // locs gathered up into a high bun
      return ['', P(PART) + strand('M26 60 Q34 34 54 16', 6) + strand('M40 46 Q48 30 56 16', 6) + strand('M80 46 Q72 30 64 16', 6) + strand('M94 60 Q86 34 66 16', 6) +
        C(60, 10, 13) + Ln('M50 8 Q60 0 70 8') + Ln('M52 15 Q60 9 68 15') + strand('M70 4 Q78 -4 82 4', 5)];
    case 33:   // sleek centre part with a bun at the side
      return [C(102, 54, 13) + '<path d="M93 46 Q100 40 108 44"' + ln + '/>',
        P(PART) + Ln('M58 36 Q40 42 26 58') + Ln('M62 36 Q80 42 94 58')];
    case 34:   // tight top knot on a centre part
      return ['', P(PART) + '<rect x="52" y="26" width="16" height="9" rx="3" fill="' + f + '"' + st + '/>' + C(60, 16, 11) +
        Ln('M52 15 Q60 7 68 15') + Ln('M54 21 Q60 15 66 21') + Ln('M60 34 L60 27')];
    case 35:   // wolf cut: choppy layers and a jagged fringe
      return [P('M14 64 C10 34 34 22 60 22 C86 22 110 34 106 64 L112 80 L104 78 L110 96 L100 92 L104 108 L92 98 L28 98 L16 108 L20 92 L10 96 L16 78 L8 80 Z'),
        P('M15 74 C12 40 34 21 60 21 C86 21 108 40 105 74 L98 60 L94 68 L88 56 L80 64 L74 52 L66 62 L60 50 L52 62 L46 52 L40 64 L32 56 L26 68 L22 60 Z')];
    case 36:   // shag: feathered curtain fringe, flicked-out ends
      return [P('M14 66 C10 34 34 22 60 22 C86 22 110 34 106 66 C108 80 116 88 112 100 C106 96 100 98 98 92 L22 92 C20 98 14 96 8 100 C4 88 12 80 14 66 Z'),
        P('M16 74 C12 40 34 22 60 22 C86 22 108 40 104 74 C100 62 92 56 84 58 C76 52 66 46 62 38 C58 46 46 54 36 58 C28 56 20 62 16 74 Z') +
        Ln('M30 54 Q36 44 46 42') + Ln('M90 54 Q84 44 74 42') + Ln('M60 30 L62 38')];
    case 37:   // neat side part
      return ['', P('M16 72 C13 40 34 22 60 22 C86 22 107 40 104 72 C100 58 90 48 76 44 C62 42 50 44 42 36 C38 46 28 56 16 72 Z') +
        '<path d="M42 36 L40 24" fill="none" stroke="' + INK + '" stroke-opacity=".5" stroke-width="2.5" stroke-linecap="round"/>' + Ln('M48 36 C62 30 82 34 96 50')];
    case 38:   // slicked back, combed straight back from a high hairline
      return ['', P(SLICK) + Ln('M40 42 Q44 32 52 26') + Ln('M54 40 Q56 30 62 24') + Ln('M70 40 Q71 30 70 24') + Ln('M84 43 Q85 34 80 28') +
        '<path d="M30 52 Q36 38 50 32" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".3"/>'];
    case 39:   // half-up: long and straight with a little bun on top
      return [C(60, 18, 10) + tie(60, 28, '#FF5B8A') + P(LONG), P(PART) + Ln('M60 34 L60 28')];
    case 40:   // twin tails, tied high
      return [(function () {
        var t = '';
        [1, -1].forEach(function (s) {
          function X(x) { return s > 0 ? x : 120 - x; }
          t += P('M' + X(26) + ' 34 C' + X(4) + ' 26 ' + X(-12) + ' 60 ' + X(-6) + ' 100 C' + X(-4) + ' 116 ' + X(4) + ' 130 ' + X(12) + ' 126 C' + X(8) + ' 100 ' + X(12) + ' 70 ' + X(30) + ' 46 Z') + tie(X(25), 38, '#3BD1FF');
        });
        return t;
      })(), P(FRINGE)];
    case 41:   // bowl cut with a blunt straight fringe
      return ['', P('M12 74 C9 34 34 20 60 20 C86 20 111 34 108 74 L100 74 L100 62 Q60 56 20 62 L20 74 Z') +
        Ln('M34 59 L35 50') + Ln('M48 57 L48 48') + Ln('M62 57 L62 48') + Ln('M76 57 L76 48') + Ln('M88 59 L87 50')];
    case 42:   // man bun: pulled back, bun peeking over the top
      return [C(60, 18, 12) + Ln('M52 14 Q60 8 68 14'), P(SLICK) + Ln('M42 42 Q48 32 56 26') + Ln('M78 42 Q72 32 64 26')];
    case 43:   // frosted tips: short spikes with light ends
      var pts = [[16, 70], [26, 36], [24, 24], [36, 30], [38, 16], [48, 26], [54, 12], [62, 24], [70, 12], [74, 26], [84, 18], [84, 32], [96, 28], [94, 40], [104, 70]];
      var d = 'M16 70 C14 50 20 40 26 36 L24 24 L36 30 L38 16 L48 26 L54 12 L62 24 L70 12 L74 26 L84 18 L84 32 L96 28 L94 40 C100 46 106 56 104 70 C98 58 88 52 60 52 C32 52 22 58 16 70 Z';
      o = P(d);
      [2, 4, 6, 8, 10, 12].forEach(function (k) {
        var A = pts[k], B = pts[k - 1], Cc = pts[k + 1];
        function L(p) { return (A[0] + (p[0] - A[0]) * 0.45).toFixed(1) + ' ' + (A[1] + (p[1] - A[1]) * 0.45).toFixed(1); }
        o += '<path d="M' + A[0] + ' ' + A[1] + ' L' + L(B) + ' L' + L(Cc) + ' Z" fill="#FFF3C4"' + ink(2) + '/>';
      });
      return ['', o];
    case 44:   // middle part with strands falling forward
      return ['', P('M16 76 C13 40 34 22 60 22 C86 22 107 40 104 76 C100 62 90 52 74 46 C68 44 64 40 60 34 C56 40 52 44 46 46 C30 52 20 62 16 76 Z') +
        P('M58 36 C50 46 46 56 48 66 C52 58 56 50 60 40 Z') + P('M62 36 C70 46 74 56 72 66 C68 58 64 50 60 40 Z')];
    case 45:   // one long braid over the shoulder
      return ['', P(PART) + [[24, 66], [25, 79], [27, 92], [29, 105], [31, 118]].map(function (p) { return E(p[0], p[1], 8, 8.5, -8); }).join('') +
        tie(32, 129, '#FF5B8A') + '<path d="M29 132 L27 142 M33 132 L33 143 M36 131 L38 141" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>'];
    case 46:   // braid wrapped round the head like a crown
      o = P(CAP);
      for (i = 0; i < 11; i++) {
        a = -165 + i * 15; var rr = a * Math.PI / 180;
        o += E((60 + 40 * Math.cos(rr)).toFixed(1), (66 + 34 * Math.sin(rr)).toFixed(1), 7.5, 5, a + 90 + 30);
      }
      return ['', o + '<circle cx="86" cy="38" r="4" fill="#fff"' + ink(1.5) + '/><circle cx="86" cy="38" r="1.6" fill="#FFD23F"/>'];
    case 47:   // bubble ponytail
      return [[[100, 30, 9], [112, 45, 10], [117, 63, 10], [116, 81, 9], [111, 97, 8]].map(function (b, k) { return C(b[0], b[1], b[2]); }).join('') +
        '<g fill="#FF5B8A"' + ink(1.5) + '><ellipse cx="106" cy="37" rx="4" ry="2.5" transform="rotate(45 106 37)"/><ellipse cx="115" cy="54" rx="4" ry="2.5" transform="rotate(75 115 54)"/>' +
        '<ellipse cx="117" cy="72" rx="4" ry="2.5" transform="rotate(90 117 72)"/><ellipse cx="114" cy="89" rx="4" ry="2.5" transform="rotate(110 114 89)"/></g>' + tie(94, 30, '#FF5B8A'),
        P(CAP) + Ln('M34 52 Q60 34 92 34') + Ln('M50 48 Q70 36 92 34')];
    case 48:   // pixie: short with a pointy side-swept fringe
      return ['', P('M18 72 C13 42 32 22 60 22 C86 22 108 38 104 70 C102 62 98 58 94 56 L96 64 L88 56 C76 54 62 58 50 64 C42 68 34 72 28 80 L28 70 L22 76 Z') +
        Ln('M90 40 C76 42 56 50 40 64') + Ln('M70 34 C60 38 50 44 44 50')];
    case 49:   // bed head: tufts going every which way
      return ['', P('M16 70 C12 56 6 52 4 44 C12 46 16 44 18 38 C14 30 16 22 22 18 C26 26 32 26 36 22 C36 14 42 8 50 6 C50 14 54 18 60 18 C64 10 72 6 80 8 C76 14 78 20 84 22 C90 18 98 18 104 22 C98 28 100 34 104 38 C110 40 116 40 120 36 C116 46 108 52 104 70 C96 58 84 52 60 52 C36 52 24 58 16 70 Z') +
        Ln('M60 30 Q66 24 64 18') + Ln('M40 36 Q34 30 36 24') + Ln('M84 36 Q92 32 96 36')];
    case 50:   // emo fringe swept over one eye
      return [P('M14 66 C10 36 34 22 60 22 C86 22 110 36 106 66 L108 92 Q100 98 94 90 L26 90 Q20 98 12 92 Z'),
        P('M15 76 C12 40 34 21 60 21 C86 21 108 40 105 76 C102 64 96 58 90 56 C82 54 74 54 66 56 C60 66 54 78 44 88 C38 92 32 90 28 86 L30 80 L22 80 C19 79 17 78 15 76 Z') +
        Ln('M80 36 C70 46 60 60 50 76') + Ln('M64 30 C56 44 46 58 36 70')];
    case 51:   // quiff: big swept-up front
      return ['', P('M16 72 C14 50 22 40 30 36 C28 22 38 8 56 4 C72 0 90 6 96 14 C86 12 78 14 74 20 C90 22 102 34 104 50 C106 58 105 66 104 72 C96 58 84 52 60 52 C36 52 24 58 16 72 Z') +
        Ln('M36 36 C40 22 52 14 70 12') + Ln('M46 44 C50 32 60 24 74 22')];
    case 52:   // faux hawk: faded sides, short spiky middle
      return ['', fade + P('M34 52 C32 42 34 34 38 28 L48 30 L48 16 L58 26 L62 10 L70 24 L80 14 L80 30 L88 28 C88 36 88 44 86 52 C74 47 46 47 34 52 Z') + Ln('M50 46 Q56 36 62 30') + Ln('M68 46 Q72 38 76 32')];
    case 53:   // waves: close crop with rippling rings and shine
      return ['', P('M17 70 C14 42 34 24 60 24 C86 24 106 42 103 70 C98 60 90 54 80 52 C68 49 52 49 40 52 C30 54 22 60 17 70 Z') +
        Ln('M48 40 Q52 36 56 39 T64 38 T72 40') + Ln('M36 46 Q40 38 46 40 T56 34 T66 34 T76 38 T86 46') + Ln('M24 58 Q26 46 34 46 T46 38 T60 30 T74 32 T88 38 T98 56') +
        '<path d="M70 30 Q84 32 92 44" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>'];
    case 54:   // tapered sides with curls tumbling onto the forehead
      return ['', fade + '<path d="M24 58 C24 36 40 26 60 26 C80 26 96 36 96 58 Z" fill="' + f + '"/>' +
        [[30, 44], [42, 34], [56, 30], [70, 30], [83, 35], [93, 46]].map(function (p) { return C(p[0], p[1], 9); }).join('') +
        [[34, 56], [47, 58], [60, 59], [73, 58], [86, 56]].map(function (p) { return C(p[0], p[1], 8); }).join('') +
        Ln('M44 44 a4 4 0 1 1 6 3') + Ln('M66 42 a4 4 0 1 1 6 3')];
    case 55:   // aurora hair: long, flowing, glowing
      return ['<circle class="avlz" cx="60" cy="90" r="58" fill="#7CFFCB" opacity=".25"/>' +
        P('M14 64 C8 34 34 22 60 22 C86 22 112 34 106 64 C114 84 104 100 116 116 C124 128 112 140 120 150 C104 152 96 140 92 132 L28 132 C24 140 16 152 0 150 C8 140 -4 128 4 116 C16 100 6 84 14 64 Z') +
        '<g fill="#fff" font-size="9" text-anchor="middle"><text x="4" y="98">✦</text><text x="116" y="132">✦</text><text x="112" y="76">✦</text></g>',
        P(PART) + Ln('M58 36 C44 42 30 52 24 66') + Ln('M62 36 C76 42 90 52 96 66')];
  }
  return ['', ''];
};
MORE.tables.TALL = { 28: 1, 29: 1, 32: 1, 34: 1, 39: 1, 42: 1, 43: 1, 49: 1, 51: 1, 52: 1 };
  /* --- frag-o --- */
/* Outfit: CAT.o items 21..41 */
MORE.items.o = [{ n: 'Tracksuit' }, { n: 'Puffer jacket', p: 50 }, { n: 'Denim jacket', p: 50 }, { n: 'Cardigan' }, { n: 'School blazer', p: 60 },
  { n: 'Abaya' }, { n: 'Sherwani', p: 60 }, { n: 'Hanbok', p: 60 }, { n: 'Kimono', p: 60 }, { n: 'Dashiki' },
  { n: 'Polo shirt' }, { n: 'Flannel shirt', p: 30 }, { n: 'Apron', p: 20 }, { n: 'Chef jacket', p: 50 }, { n: 'Firefighter jacket', p: 120, lv: 3 },
  { n: 'Scrubs', p: 40 }, { n: 'Artist smock', p: 30 }, { n: 'Band tee', p: 60 }, { n: 'Pro gamer jersey', u: ['quests', 10], r: 3 }, { n: 'Pyjamas' },
  { n: 'Tuxedo', p: 250, lv: 5 }];
MORE.draw.o = function (v, col, pat, id) {
  var d = '', x, y;
  // small copies of outfit()'s own helpers (those are local to it)
  function dark(op) { return ' fill="#000" opacity="' + op + '"'; }
  function num(t, nx, ny, s) { return '<text x="' + nx + '" y="' + ny + '" font-size="' + (s || 12) + '" font-weight="900" font-family="Arial,sans-serif" fill="#fff" stroke="' + INK + '" stroke-width=".6" text-anchor="middle">' + t + '</text>'; }
  function collar(a, b, c, w, op) { return '<path d="' + edge(a, b, 1.2) + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" opacity="' + (op || 1) + '" stroke-linecap="round"/>'; }
  function line(p, c, w, op) { return '<path d="' + p + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"' + (op ? ' opacity="' + op + '"' : '') + ' stroke-linecap="round" stroke-linejoin="round"/>'; }
  function dot(cx, cy, r, c, iw) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + c + '"' + (iw ? ink(iw) : '') + '/>'; }
  switch (v) {
    case 21:   // tracksuit: twin side stripes, zip, ribbed collar
      d = collar(42, 78, '#fff', 3.5, .85) + [20, 25.5, 91.5, 97].map(function (sx) { return '<rect x="' + sx + '" y="96" width="2.6" height="62" fill="#fff" opacity=".9"/>'; }).join('') +
        line('M60 120 L60 158', '#000', 1.6, .35) + '<rect x="57.5" y="121.5" width="5" height="7" rx="1.5" fill="#fff"' + ink(1) + '/>'; break;
    case 22:   // puffer jacket: puffy quilted rows and a thick collar
      for (y = 9; y <= 36; y += 9) d += '<path d="' + edge(6, 114, y) + '" fill="none" stroke="#000" stroke-width="2" opacity=".24"/><path d="' + edge(6, 114, y - 4) + '" fill="none" stroke="#fff" stroke-width="2" opacity=".3"/>';
      d += '<path d="' + edge(34, 86, 0) + '" fill="none" stroke="' + INK + '" stroke-width="10"/><path d="' + edge(34, 86, 0) + '" fill="none" stroke="' + col + '" stroke-width="6.5"/>' +
        line('M60 124 L60 158', '#000', 2, .4) + '<rect x="57.5" y="125" width="5" height="6.5" rx="1.5" fill="#C9D2DD"' + ink(1) + '/>'; break;
    case 23:   // denim jacket (blue); the picked colour is the cosy collar
      d = both(function (X) {
        return '<path d="M' + X(30) + ' 125 L' + X(46) + ' 125 L' + X(46) + ' 136 L' + X(30) + ' 136 Z" fill="none" stroke="#E8B04A" stroke-width="1.3" stroke-dasharray="2 1.6"/>' +
          '<path d="M' + X(30) + ' 129 L' + X(46) + ' 129" stroke="' + INK + '" stroke-width="1.3" opacity=".45"/>' + dot(X(38), 131.5, 1.4, '#C9792E', .8) +
          '<path d="M' + X(40) + ' 116.8 L' + X(50) + ' 133 L' + X(58) + ' 121.5 Z" fill="' + col + '"' + ink(1.6) + '/>';
      }) + line('M60 122 L60 158', '#E8B04A', 1.3, .9) + dot(64, 131, 1.6, '#C9792E', .8) + dot(64, 139, 1.6, '#C9792E', .8) +
        '<path d="M6 138 L114 138" stroke="#E8B04A" stroke-width="1.3" stroke-dasharray="2 1.6"/>'; break;
    case 24:   // cardigan: open front over a white tee, buttons, ribbed hem
      for (x = 10; x < 112; x += 5) if (x < 48 || x > 72) d += line('M' + x + ' 135 L' + x + ' 145', '#000', 1.5, .22);
      d += '<rect x="52" y="110" width="16" height="50" fill="#F7F5F0"/><rect x="47.5" y="110" width="4.5" height="50"' + dark(.22) + '/><rect x="68" y="110" width="4.5" height="50"' + dark(.22) + '/>' +
        line('M52 110 L52 160 M68 110 L68 160', INK, 1.4, .5) + dot(49.8, 127, 1.8, '#fff', 1) + dot(49.8, 134, 1.8, '#fff', 1) + dot(49.8, 141, 1.8, '#fff', 1); break;
    case 25:   // school blazer: gold piping, white shirt, striped tie, crest
      d = collar(8, 112, '#FFD23F', 2.5, .9) +
        '<path d="M46 119 L60 141 L74 119 Q60 122 46 119 Z" fill="#fff"/><path d="M46 119 L60 141 L74 119" fill="none" stroke="' + INK + '" stroke-width="1.8" opacity=".55" stroke-linejoin="round"/>' +
        '<path d="M57 122.5 L63 122.5 L62 126 L64.5 137 L60 141 L55.5 137 L58 126 Z" fill="#2E3A6E"' + ink(1.2) + '/>' + line('M57.6 130 L63 127.6 M56.6 135.6 L63.6 132.6', '#FFD23F', 1.5) +
        '<path d="M29 124 L41 124 L41 130 Q41 135 35 137.5 Q29 135 29 130 Z" fill="#FFD23F"' + ink(1.3) + '/><text x="35" y="132.6" font-size="6.5" fill="' + INK + '" text-anchor="middle">★</text>'; break;
    case 26:   // abaya: flowing folds and an embroidered V yoke
      d = line('M30 117 Q37 132 32 158', '#000', 2, .18) + line('M90 117 Q83 132 88 158', '#000', 2, .18) +
        line('M42 118 L60 136 L78 118', '#FFD23F', 2) + line('M46 119.3 L60 132 L74 119.3', '#FFD23F', 1.2, .8);
      [[46, 123], [52, 129], [60, 137.5], [68, 129], [74, 123]].forEach(function (p) { d += '<path d="M' + p[0] + ' ' + (p[1] - 2.4) + ' L' + (p[0] + 2.4) + ' ' + p[1] + ' L' + p[0] + ' ' + (p[1] + 2.4) + ' L' + (p[0] - 2.4) + ' ' + p[1] + ' Z" fill="#FFD23F"/>'; });
      d += line('M60 140 L60 158', '#FFD23F', 1.4, .9); break;
    case 27:   // sherwani: tall gold stand collar, a row of gold buttons, embroidered motifs and hem
      d = '<path d="' + edge(42, 78, 1.5) + '" fill="none" stroke="#FFD23F" stroke-width="5.5"/>' + line('M60 122 L60 158', '#000', 1.4, .3);
      for (y = 125; y < 144; y += 4.5) d += dot(62, y, 1.6, '#FFD23F', .8);
      [[30, 124], [90, 124], [38, 135], [82, 135]].forEach(function (p) { d += '<g fill="#FFD23F" opacity=".9"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.6"/><circle cx="' + (p[0] - 2.6) + '" cy="' + (p[1] + 1.6) + '" r="1"/><circle cx="' + (p[0] + 2.6) + '" cy="' + (p[1] + 1.6) + '" r="1"/><circle cx="' + p[0] + '" cy="' + (p[1] - 2.8) + '" r="1"/></g>'; });
      d += '<rect x="6" y="139" width="108" height="3" fill="#FFD23F"/>'; break;
    case 28:   // hanbok: short jacket with a white crossed collar, ribbon bow, contrasting skirt
      d = '<path d="M6 128 Q60 144 114 128 L114 160 L6 160 Z" fill="#E8457C"' + ink(1.6) + '/>' +
        line('M78 117.6 L61 130', '#fff', 4) + line('M42 117.6 L64 134', '#fff', 4) + line('M42 117.6 L64 134', INK, .9, .4) +
        '<path d="M65 134 L61 148 L64.5 148 L67.5 135 Z" fill="#B8203A"' + ink(1) + '/><path d="M67 134 L74 147 L77.5 146 L69 133.5 Z" fill="#B8203A"' + ink(1) + '/>' +
        '<ellipse cx="63" cy="134" rx="3.6" ry="2.4" fill="#B8203A"' + ink(1) + '/><ellipse cx="70" cy="134" rx="3.6" ry="2.4" fill="#B8203A"' + ink(1) + '/>' + dot(66.5, 134, 1.8, '#B8203A', 1); break;
    case 29:   // kimono: crossed white collar, gold obi with a cord, little blossoms
      d = line('M78 117.6 L58 130', '#F7F5F0', 5) + line('M42 117.6 L62 131', '#F7F5F0', 5) + line('M42 117.6 L62 131', INK, 1, .4) +
        '<rect x="6" y="130" width="108" height="10" fill="#FFD23F"' + ink(1.5) + '/>' + line('M6 135 L114 135', '#E8452C', 1.8) + dot(60, 135, 2.4, '#E8452C', 1) +
        '<g fill="#fff" opacity=".85" font-size="8" text-anchor="middle"><text x="26" y="124">✿</text><text x="94" y="125">✿</text><text x="34" y="116">✿</text></g>'; break;
    case 30:   // dashiki: bold patterned V-neck panel and side bands
      d = line('M36 116 L60 141 L84 116', INK, 7.5) + line('M36 116 L60 141 L84 116', '#FFD23F', 4.5) + line('M41 117.2 L60 136 L79 117.2', '#E8452C', 2.2) +
        line('M44 118 L60 133 L76 118', '#fff', 1.2, .9);
      both(function (X) { d += '<path d="M' + X(22) + ' 108 l3 5 l-3 5 l3 5 l-3 5 l3 5 l-3 5 l3 5" fill="none" stroke="#FFD23F" stroke-width="2" stroke-linejoin="round"/>' + line('M' + X(19) + ' 106 L' + X(19) + ' 150 M' + X(28) + ' 106 L' + X(28) + ' 150', INK, 1.4, .7); return ''; }); break;
    case 31:   // polo shirt: collar points, two-button placket, little badge
      d = '<rect x="57" y="120" width="6" height="14" rx="1"' + dark(.15) + '/><rect x="57" y="120" width="6" height="14" rx="1" fill="none" stroke="' + INK + '" stroke-width="1.2" opacity=".5"/>' +
        dot(60, 125, 1.3, '#fff', .8) + dot(60, 130.5, 1.3, '#fff', .8) +
        both(function (X) { return '<path d="M' + X(44) + ' 118.4 L' + X(49) + ' 129 L' + X(58) + ' 121.5 Z" fill="' + col + '"' + ink(1.6) + '/>'; }) +
        dot(40, 130, 3, '#fff', 1) + '<text x="40" y="132.3" font-size="5" fill="' + col + '" text-anchor="middle">★</text>'; break;
    case 32:   // flannel shirt: built-in tartan, collar, buttons
      for (x = 14; x < 114; x += 24) d += '<rect x="' + x + '" y="96" width="9" height="62"' + dark(.22) + '/>';
      d += '<rect x="6" y="108" width="108" height="8"' + dark(.22) + '/><rect x="6" y="128" width="108" height="8"' + dark(.22) + '/>';
      for (x = 28; x < 114; x += 24) d += line('M' + x + ' 96 L' + x + ' 158', '#fff', 1, .4);
      d += line('M6 122 L114 122 M6 141 L114 141', '#fff', 1, .4) + line('M60 121 L60 158', INK, 1.3, .4) + dot(63, 127, 1.5, '#fff', .8) + dot(63, 134, 1.5, '#fff', .8) + dot(63, 141, 1.5, '#fff', .8) +
        both(function (X) { return '<path d="M' + X(44) + ' 118.4 L' + X(49) + ' 129 L' + X(58) + ' 121.5 Z"' + dark(.3) + '/>'; }); break;
    case 33:   // apron (the picked colour) over a white tee, with a front pocket
      d = both(function (X) { return '<path d="M' + X(6) + ' 96 L' + X(42) + ' 96 L' + X(42) + ' 129 Q' + X(28) + ' 132 ' + X(6) + ' 131 Z" fill="#F7F5F0"' + ink(1.6) + '/>'; }) +
        '<rect x="47" y="130" width="26" height="10" rx="2"' + dark(.14) + '/><path d="M47 130 L73 130 L73 140 L47 140 Z M60 130 L60 140" fill="none" stroke="' + INK + '" stroke-width="1.3" opacity=".5"/>' +
        '<text x="60" y="127" font-size="7" fill="#fff" text-anchor="middle">♥</text>'; break;
    case 34:   // chef jacket (white): coloured stand collar and double-breasted buttons
      d = '<path d="' + edge(40, 80, 1.5) + '" fill="none" stroke="' + col + '" stroke-width="4.5"/>' + line('M68 120 Q65 134 68 158', '#000', 1.6, .2);
      [126, 133, 140].forEach(function (by) { d += dot(51, by, 2, col, 1) + dot(69, by, 2, col, 1); }); break;
    case 35:   // firefighter jacket (tan): reflective bands, clasps; the picked colour is the collar
      d = collar(30, 90, col, 5) + '<rect x="56.5" y="118" width="7" height="42"' + dark(.2) + '/>' +
        '<rect x="6" y="127" width="108" height="7" fill="#FFE14D"/><rect x="6" y="129.4" width="108" height="2.2" fill="#E3E8EE"/>' +
        '<rect x="6" y="138" width="108" height="5" fill="#FFE14D"/><rect x="6" y="139.6" width="108" height="1.8" fill="#E3E8EE"/>' +
        '<rect x="56" y="121" width="8" height="3" rx="1" fill="' + INK + '"/><rect x="56" y="134.5" width="8" height="3" rx="1" fill="' + INK + '"/>'; break;
    case 36:   // scrubs: V-neck, pen pocket, stethoscope
      d = '<path d="M47 119.4 L60 131 L73 119.4 Q60 122 47 119.4 Z"' + dark(.25) + '/>' +
        '<rect x="30" y="124" width="13" height="11" rx="1.5" fill="none" stroke="#000" stroke-width="1.4" opacity=".4"/>' + line('M40 121 L40 127', '#2E6BD9', 2) +
        line('M43 117.6 Q44 137 60 136 Q72 135 77 117.8', '#3B3B52', 2.2) + line('M67 135.2 L68 138', '#3B3B52', 1.6) + dot(68.5, 140, 2.6, '#C9D2DD', 1); break;
    case 37:   // artist smock (cream): gathers, paint splotches, a pocket of brushes in the picked colour
      for (x = 26; x <= 94; x += 10) d += line('M' + x + ' 118 L' + x + ' 158', '#000', 1.2, .12);
      d += dot(30, 130, 4, '#E8452C') + dot(33, 136, 1.4, '#E8452C') + dot(84, 123, 3.4, '#2E6BD9') + dot(88, 128, 1.2, '#2E6BD9') + dot(78, 137, 3, '#FFD23F') + dot(38, 120, 2.4, '#4FD97A') +
        line('M49 129 L49 120', '#7A4A28', 2.2) + line('M55 129 L56 121', '#7A4A28', 2.2) + dot(49, 119.5, 1.6, '#E8452C') + dot(56, 120.5, 1.6, '#2E6BD9') +
        '<rect x="44" y="128" width="20" height="12" rx="2" fill="' + col + '"' + ink(1.5) + '/>' +
        '<path d="M60 121 L53 117.5 L53 124.5 Z M60 121 L67 117.5 L67 124.5 Z" fill="' + col + '"' + ink(1.2) + '/>'; break;
    case 38:   // band tee (black): the picked colour prints the logo and an equaliser
      d = collar(44, 76, '#fff', 2.5, .35) + '<text x="60" y="129" font-size="7.5" font-weight="900" font-family="Arial,sans-serif" letter-spacing="1" fill="' + col + '" text-anchor="middle">LOUD</text>';
      [5, 8, 4, 10, 6, 9, 3, 7].forEach(function (hgt, k) { d += '<rect x="' + (45 + k * 4) + '" y="' + (141 - hgt) + '" width="2.8" height="' + hgt + '" fill="' + col + '"/>'; });
      d += '<text x="38" y="137" font-size="7" fill="' + col + '" text-anchor="middle">⚡</text><text x="82" y="137" font-size="7" fill="' + col + '" text-anchor="middle">⚡</text>'; break;
    case 39:   // pro gamer jersey: angular panels, neon trim, a controller, GG
      d = both(function (X) { return '<path d="M' + X(6) + ' 108 L' + X(30) + ' 121 L' + X(22) + ' 158 L' + X(6) + ' 158 Z"' + dark(.3) + '/>'; }) +
        '<g class="avlz">' + line('M30 121 L22 158 M90 121 L98 158', '#3BFFE1', 2) + line('M48 119.6 L60 128 L72 119.6', '#3BFFE1', 2.5) + '</g>' +
        '<rect x="71" y="125" width="13" height="6.5" rx="3.2" fill="#fff"' + ink(1) + '/>' + line('M74 128.2 L76.4 128.2 M75.2 127 L75.2 129.4', INK, .9) + dot(80.6, 127.4, .9, '#FF5B5B') + dot(81.8, 129, .9, '#53B7FF') +
        num('GG', 60, 140, 10); break;
    case 40:   // pyjamas: piped collar and front, buttons, a moon pocket
      d = collar(40, 80, '#fff', 2.5, .9) + line('M58 120 L58 158', '#fff', 2, .85) + dot(63, 126, 1.8, '#fff', .8) + dot(63, 133, 1.8, '#fff', .8) + dot(63, 140, 1.8, '#fff', .8) +
        '<rect x="29" y="122" width="13" height="11" rx="1.5" fill="none" stroke="#fff" stroke-width="1.5" opacity=".9"/>' +
        dot(35.5, 127.5, 3, '#FFE14D') + dot(37, 126.3, 2.6, col) + '<text x="86" y="128" font-size="6" fill="#FFE14D" text-anchor="middle">✦</text>'; break;
    case 41:   // tuxedo (black): white shirt, satin lapels; the picked colour is the bow tie and pocket square
      d = '<path d="M44 118.4 L60 142 L76 118.4 Q60 122 44 118.4 Z" fill="#fff"/>' +
        both(function (X) { return '<path d="M' + X(44) + ' 118.4 L' + X(57) + ' 138 L' + X(53) + ' 125 L' + X(48) + ' 119.4 Z" fill="#3B3B52"/><path d="M' + X(44) + ' 118.4 L' + X(57) + ' 138" stroke="#fff" stroke-width="1" opacity=".35"/>'; }) +
        dot(60, 130, 1.1, INK) + dot(60, 135, 1.1, INK) +
        '<path d="M60 123.5 L52.5 120 L52.5 127 Z M60 123.5 L67.5 120 L67.5 127 Z" fill="' + col + '"' + ink(1.2) + '/>' + dot(60, 123.5, 2, col, 1) +
        '<path d="M27 129 L31 124 L34 127 L37 124 L40 129 Z" fill="' + col + '"' + ink(1) + '/>' + line('M27 129 L40 129', '#fff', 1, .5); break;
  }
  return { d: d };
};
MORE.tables.OFIX = { 23: '#4E7FC2', 34: '#F7F5F0', 35: '#C9973A', 37: '#F2EAD3', 38: '#24212C', 41: '#1E1C26' };
MORE.tables.OSLEEVE = { 21: 1, 22: 1, 23: 1, 24: 1, 25: 1, 26: 1, 27: 1, 28: 1, 29: 1, 32: 1, 34: 1, 35: 1, 37: 1, 39: 1, 40: 1, 41: 1 };
  /* --- frag-w --- */
/* Pattern: CAT.w items 16..31 */
MORE.items.w = [{ n: 'Plaid', p: 30 }, { n: 'Chevrons' }, { n: 'Waves' }, { n: 'Triangles', p: 20 }, { n: 'Honeycomb', p: 40 },
  { n: 'Leopard spots', p: 60 }, { n: 'Zebra stripes', p: 60 }, { n: 'Paw prints', p: 30 }, { n: 'Music notes', p: 40 }, { n: 'Pi party' },
  { n: 'Graph paper' }, { n: 'Coordinate plane', p: 80, lv: 2 }, { n: 'Paint splatter', p: 100, lv: 3 }, { n: 'Clouds', p: 20 }, { n: 'Pixels', p: 120, lv: 4 },
  { n: 'Golden spiral', u: ['streak', 7], r: 3 }];
MORE.draw.w = function (v) {
  var o = '', x, y, i, k, h;
  function w(op) { return ' fill="#fff" opacity="' + op + '"'; }
  // spots spread over the visible shirt (y 104-142)
  var P = [[20, 114], [36, 122], [52, 132], [68, 127], [84, 121], [100, 113], [28, 134], [44, 141], [76, 139], [92, 133], [60, 140]];
  switch (v) {
    case 16:   // plaid: wide pale bands both ways plus thin dark lines
      for (y = 104; y < 150; y += 16) o += '<rect x="6" y="' + y + '" width="108" height="6"' + w(.22) + '/>';
      for (x = 10; x < 114; x += 16) o += '<rect x="' + x + '" y="96" width="6" height="62"' + w(.22) + '/>';
      for (y = 112; y < 150; y += 16) o += '<path d="M6 ' + y + ' L114 ' + y + '" stroke="#000" stroke-width="1.3" opacity=".25"/>';
      for (x = 18; x < 114; x += 16) o += '<path d="M' + x + ' 96 L' + x + ' 158" stroke="#000" stroke-width="1.3" opacity=".25"/>';
      return o;
    case 17:   // chevrons: big stacked V's
      for (i = 0; i < 6; i++) o += '<path d="M6 ' + (100 + i * 9) + ' L60 ' + (118 + i * 9) + ' L114 ' + (100 + i * 9) + '" fill="none" stroke="#fff" stroke-width="4" opacity=".5" stroke-linejoin="miter"/>';
      return o;
    case 18:   // waves
      for (y = 108; y < 148; y += 8) { o += '<path d="M6 ' + y; for (i = 0; i < 9; i++) o += (i ? ' t12 0' : ' q6 -5 12 0'); o += '" fill="none" stroke="#fff" stroke-width="2.5" opacity=".55" stroke-linecap="round"/>'; }
      return o;
    case 19:   // triangles, alternating up and down
      for (k = 0; k < 6; k++) { y = 103 + k * 7; for (x = 6 + (k % 2) * 7; x < 112; x += 14) o += '<path d="M' + x + ' ' + (y + 6) + ' L' + (x + 4) + ' ' + y + ' L' + (x + 8) + ' ' + (y + 6) + ' Z"' + w(k % 2 ? .3 : .55) + '/>'; }
      return o;
    case 20:   // honeycomb outlines
      for (k = 0; k < 6; k++) for (x = 6 + (k % 2) * 5.2; x < 120; x += 10.4) {
        y = 104 + k * 7.8; o += '<path d="';
        for (i = 0; i < 6; i++) { var a = Math.PI / 6 + i * Math.PI / 3; o += (i ? ' L' : 'M') + (x + 5.2 * Math.cos(a)).toFixed(1) + ' ' + (y + 5.2 * Math.sin(a)).toFixed(1); }
        o += ' Z" fill="none" stroke="#fff" stroke-width="1.5" opacity=".5"/>';
      }
      return o;
    case 21:   // leopard rosettes
      for (i = 0; i < 16; i++) {
        h = hash('lp' + i); x = 12 + (i % 6) * 18 + (h % 7) - 3 + (Math.floor(i / 6) % 2) * 9; y = 108 + Math.floor(i / 6) * 13 + ((h >>> 4) % 5) - 2;
        o += '<ellipse cx="' + x + '" cy="' + y + '" rx="3.2" ry="2.6" fill="#FFD23F" opacity=".35"/><ellipse cx="' + x + '" cy="' + y + '" rx="4.4" ry="3.6" fill="none" stroke="#000" stroke-width="1.9" opacity=".42" stroke-dasharray="6 3"/>';
      }
      return o;
    case 22:   // zebra: bold wobbly dark stripes
      for (x = 12; x < 114; x += 12) o += '<path d="M' + x + ' 96 Q' + (x - 7) + ' 112 ' + (x + 2) + ' 124 T' + (x - 2) + ' 156" fill="none" stroke="#000" stroke-width="4.5" opacity=".32" stroke-linecap="round"/>';
      return o;
    case 23:   // paw prints
      return '<g fill="#fff" opacity=".7">' + P.map(function (p) {
        var px = p[0], py = p[1] - 2;
        return '<ellipse cx="' + px + '" cy="' + (py + 2.2) + '" rx="3.1" ry="2.5"/><circle cx="' + (px - 3.4) + '" cy="' + (py - 1.6) + '" r="1.2"/><circle cx="' + (px - 1.2) + '" cy="' + (py - 3.2) + '" r="1.2"/>' +
          '<circle cx="' + (px + 1.2) + '" cy="' + (py - 3.2) + '" r="1.2"/><circle cx="' + (px + 3.4) + '" cy="' + (py - 1.6) + '" r="1.2"/>';
      }).join('') + '</g>';
    case 24:   // music notes
      return '<g fill="#fff" opacity=".85" font-size="10" text-anchor="middle">' + P.map(function (p, j) { return '<text x="' + p[0] + '" y="' + (p[1] + 3) + '">' + (j % 2 ? '♫' : '♪') + '</text>'; }).join('') + '</g>';
    case 25:   // pi symbols (and a few digits)
      return '<g fill="#fff" opacity=".85" font-family="Georgia,serif" font-weight="700" text-anchor="middle">' + P.map(function (p, j) {
        return j % 4 === 3 ? '<text x="' + p[0] + '" y="' + (p[1] + 3) + '" font-size="6">3.14</text>' : '<text x="' + p[0] + '" y="' + (p[1] + 4) + '" font-size="11">π</text>';
      }).join('') + '</g>';
    case 26:   // graph paper: fine grid with bolder lines every 4 squares
      for (x = 6; x <= 114; x += 6) o += '<path d="M' + x + ' 96 L' + x + ' 158" stroke="#fff" stroke-width="' + ((x - 6) % 24 ? .7 : 1.5) + '" opacity="' + ((x - 6) % 24 ? .3 : .5) + '"/>';
      for (y = 102; y <= 156; y += 6) o += '<path d="M6 ' + y + ' L114 ' + y + '" stroke="#fff" stroke-width="' + ((y - 102) % 24 ? .7 : 1.5) + '" opacity="' + ((y - 102) % 24 ? .3 : .5) + '"/>';
      return o;
    case 27:   // coordinate plane: faint grid, axes with arrows, a parabola
      for (x = 12; x < 114; x += 8) o += '<path d="M' + x + ' 96 L' + x + ' 158" stroke="#fff" stroke-width=".7" opacity=".25"/>';
      for (y = 106; y < 158; y += 8) o += '<path d="M6 ' + y + ' L114 ' + y + '" stroke="#fff" stroke-width=".7" opacity=".25"/>';
      o += '<path d="M14 130 L106 130 M60 112 L60 156" stroke="#fff" stroke-width="2" opacity=".9"/><path d="M106 130 L101 127 L101 133 Z M60 112 L57 117 L63 117 Z" fill="#fff" opacity=".9"/>';
      for (x = 20; x <= 100; x += 8) if (x !== 60) o += '<path d="M' + x + ' 128 L' + x + ' 132" stroke="#fff" stroke-width="1.2" opacity=".9"/>';
      return o + '<path d="M36 112 Q60 160 84 112" fill="none" stroke="#FFE14D" stroke-width="2.6" stroke-linecap="round"/><circle cx="60" cy="136" r="2" fill="#FFE14D"/>';
    case 28:   // paint splatter
      var C = ['#FF5B5B', '#FFE14D', '#53B7FF', '#4FD97A', '#fff', '#FF7AC0'];
      for (i = 0; i < 9; i++) {
        h = hash('sp' + i); x = P[i][0] + (h % 5) - 2; y = P[i][1]; var c = C[i % C.length], r = 3 + (h >>> 3) % 3;
        o += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '" opacity=".9"/>';
        for (k = 0; k < 3; k++) { var a2 = ((h >>> (k * 5)) % 63) / 10; o += '<circle cx="' + (x + (r + 3) * Math.cos(a2)).toFixed(1) + '" cy="' + (y + (r + 3) * Math.sin(a2)).toFixed(1) + '" r="' + (k ? 1 : 1.5) + '" fill="' + c + '" opacity=".9"/>'; }
      }
      return o;
    case 29:   // fluffy clouds
      return '<g fill="#fff" opacity=".6">' + [[22, 116, 1], [62, 134, 1.2], [96, 118, 1], [34, 138, .8], [88, 140, .8]].map(function (q) {
        var cx = q[0], cy = q[1], s = q[2];
        return '<circle cx="' + (cx - 5 * s) + '" cy="' + cy + '" r="' + (4 * s) + '"/><circle cx="' + cx + '" cy="' + (cy - 3 * s) + '" r="' + (5 * s) + '"/><circle cx="' + (cx + 5 * s) + '" cy="' + cy + '" r="' + (4 * s) + '"/>' +
          '<rect x="' + (cx - 5 * s) + '" y="' + cy + '" width="' + (10 * s) + '" height="' + (4 * s) + '"/>';
      }).join('') + '</g>';
    case 30:   // pixels: a scatter of squares in three strengths
      for (y = 102; y < 144; y += 6) for (x = 6; x < 114; x += 6) { h = hash('px' + x + '.' + y) % 6; if (h < 3) o += '<rect x="' + x + '" y="' + y + '" width="6" height="6"' + w([.25, .42, .62][h]) + '/>'; }
      return o;
    case 31:   // golden spiral: Fibonacci squares and the spiral through them
      return '<g transform="translate(38 114) scale(.8)" fill="none" stroke="#FFD23F">' +
        '<path d="M0 0 H55 V34 H0 Z M34 0 V34 M34 21 H55 M42 21 V34 M34 26 H42 M39 21 V26 M39 24 H42 M40 24 V26" stroke-width="1.2" opacity=".55"/>' +
        '<path d="M0 34 A34 34 0 0 1 34 0 A21 21 0 0 1 55 21 A13 13 0 0 1 42 34 A8 8 0 0 1 34 26 A5 5 0 0 1 39 21 A3 3 0 0 1 42 24 A2 2 0 0 1 40 26" stroke-width="3.2" stroke-linecap="round"/></g>' +
        '<text x="22" y="124" font-size="8" fill="#FFD23F" text-anchor="middle">✦</text><text x="100" y="122" font-size="7" fill="#FFD23F" text-anchor="middle">✦</text>';
  }
  return '';
};
  /* --- frag-g --- */
/* Backdrops: CAT.g items 16..31 (same return shape as backdrop(): [defs, drawing], clipped to the circle at (60,74) r 72) */
MORE.items.g = [{ n: 'Bubbles', p: 30 }, { n: 'Volcano', p: 100, lv: 2 }, { n: 'Snowy pines' }, { n: 'Cherry blossom', p: 60 },
  { n: 'Rainy window', p: 20 }, { n: 'Football pitch' }, { n: 'Basketball court', p: 30 }, { n: 'Chalkboard', u: ['tries', 100], r: 2 },
  { n: 'Library' }, { n: 'Beach day', p: 30 }, { n: 'Savanna', p: 50 }, { n: 'Candy land', p: 80, lv: 2 },
  { n: 'Bamboo forest', p: 50 }, { n: 'Space station', p: 150, lv: 3 }, { n: 'Autumn leaves', p: 40 }, { n: 'Golden spiral', p: 250, lv: 5 }];
MORE.draw.g = function (v, id) {
  var g = '', d = '', i, k, h;
  function sky(stops, r) { d += (r ? '<radialGradient id="' + id + 'b" cx=".5" cy=".5" r=".6">' : '<linearGradient id="' + id + 'b" x1="0" y1="0" x2="0" y2="1">') + stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>'; }).join('') + (r ? '</radialGradient>' : '</linearGradient>'); return '<rect x="-14" y="0" width="148" height="150" fill="url(#' + id + 'b)"/>'; }
  function specks(n, col, y0, yr, salt) { var o = '<g fill="' + col + '">'; for (var q = 0; q < n; q++) { var hh = hash(q + salt + v + 'speck'); o += '<circle cx="' + (-8 + hh % 136) + '" cy="' + (y0 + (hh >>> 8) % yr) + '" r="' + (0.8 + (hh >>> 16) % 3 * 0.5) + '"/>'; } return o + '</g>'; }
  function pine(x, y, s) { return '<path d="M' + (x - s) + ' ' + y + ' L' + x + ' ' + (y - s * 1.5) + ' L' + (x + s) + ' ' + y + ' Z M' + (x - s * .8) + ' ' + (y - s) + ' L' + x + ' ' + (y - s * 2.3) + ' L' + (x + s * .8) + ' ' + (y - s) + ' Z" fill="#1F5B3F"/>' +
    '<path d="M' + (x - s * .35) + ' ' + (y - s * 1.75) + ' L' + x + ' ' + (y - s * 2.3) + ' L' + (x + s * .35) + ' ' + (y - s * 1.75) + ' Z" fill="#fff"/><rect x="' + (x - 2) + '" y="' + y + '" width="4" height="6" fill="#5A3A22"/>'; }
  function leaf(x, y, a, s, col) { return '<path d="M0 -6 Q5 0 0 6 Q-5 0 0 -6 Z M0 -6 L0 6" fill="' + col + '" stroke="#7A3A12" stroke-width=".8" transform="translate(' + x + ' ' + y + ') rotate(' + a + ') scale(' + s + ')"/>'; }
  switch (v) {
    case 16: // underwater with rising bubbles
      g = sky([[0, '#6FE0F5'], [.5, '#2A86C9'], [1, '#0B3A6E']]) + '<g fill="#fff" opacity=".12"><path d="M20 0 L4 150 L28 150 Z"/><path d="M70 0 L60 150 L92 150 Z"/><path d="M112 0 L110 150 L132 150 Z"/></g>' +
        '<path d="M-14 134 Q30 124 60 132 T134 128 L134 150 L-14 150 Z" fill="#F2D48A"/>' +
        '<path d="M2 136 Q-6 120 4 108 Q12 96 4 84 M12 136 Q20 122 12 112 M116 134 Q108 118 118 104 Q126 92 118 80 M126 134 Q132 120 124 110" fill="none" stroke="#2FB36B" stroke-width="4" stroke-linecap="round"/>';
      [[8, 70, 5], [16, 52, 3.5], [10, 34, 3], [22, 20, 4], [106, 66, 6], [114, 46, 4], [104, 30, 3], [116, 16, 4.5]].forEach(function (b) {
        g += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="#BFF4FF" fill-opacity=".25" stroke="#fff" stroke-width="1.5"/><circle cx="' + (b[0] - b[2] * .35) + '" cy="' + (b[1] - b[2] * .35) + '" r="' + (b[2] * .25) + '" fill="#fff"/>'; }); break;
    case 17: // erupting volcano at dusk
      g = sky([[0, '#2B1236'], [.55, '#8A2B4A'], [1, '#FF8A3B']]) + '<g fill="#6B5A70" opacity=".85"><circle cx="50" cy="34" r="10"/><circle cx="64" cy="24" r="13"/><circle cx="80" cy="12" r="15"/><circle cx="98" cy="6" r="12"/></g>' +
        '<ellipse class="avlz" cx="60" cy="58" rx="36" ry="16" fill="#FFB020"/>' +
        '<path d="M-14 150 L34 60 L46 64 L60 56 L74 64 L86 60 L134 150 Z" fill="#3B2233"/><ellipse cx="60" cy="60" rx="24" ry="5" fill="#FF6A1F"/>' +
        '<path d="M42 62 Q36 84 22 104 L30 106 Q42 86 48 64 Z M78 62 Q86 82 100 100 L106 96 Q92 80 84 62 Z" fill="#FF6A1F"/><path d="M44 63 Q40 78 32 90" fill="none" stroke="#FFE14D" stroke-width="2" stroke-linecap="round"/>' +
        specks(10, '#FFB020', 6, 50, 'em'); break;
    case 18: // snowy pine forest
      g = sky([[0, '#6F93C9'], [1, '#DCEBFF']]) + '<path d="M-14 112 Q20 92 54 108 Q90 90 134 106 L134 150 L-14 150 Z" fill="#EAF3FF"/>' +
        pine(-2, 120, 14) + pine(20, 128, 11) + pine(102, 124, 13) + pine(124, 116, 15) + '<path d="M-14 128 Q60 116 134 128 L134 150 L-14 150 Z" fill="#fff"/>' + specks(26, '#fff', 4, 120, 'sn'); break;
    case 19: // cherry blossom park
      g = sky([[0, '#BFE6FF'], [1, '#FFE0EC']]) + '<path d="M-14 126 Q60 114 134 126 L134 150 L-14 150 Z" fill="#8FD67A"/>' +
        '<path d="M6 128 Q10 96 2 70 M4 92 Q-4 82 -10 80 M112 128 Q108 96 118 72 M114 94 Q124 86 132 84" fill="none" stroke="#7A4A2E" stroke-width="5" stroke-linecap="round"/>' +
        '<g fill="#FFB3D1"><circle cx="0" cy="60" r="16"/><circle cx="16" cy="52" r="12"/><circle cx="-8" cy="78" r="10"/><circle cx="118" cy="62" r="16"/><circle cx="104" cy="54" r="11"/><circle cx="130" cy="78" r="10"/></g>' +
        '<g fill="#FF8FBF"><circle cx="6" cy="64" r="6"/><circle cx="-6" cy="54" r="5"/><circle cx="114" cy="66" r="6"/><circle cx="124" cy="56" r="5"/></g>';
      for (i = 0; i < 12; i++) { h = hash(i + 'petal' + v); g += '<ellipse cx="' + (-6 + h % 132) + '" cy="' + (10 + (h >>> 8) % 110) + '" rx="2.6" ry="1.5" fill="#FF8FBF" transform="rotate(' + (h >>> 4) % 180 + ' ' + (-6 + h % 132) + ' ' + (10 + (h >>> 8) % 110) + ')"/>'; } break;
    case 20: // rain on a window
      g = sky([[0, '#4E6283'], [1, '#93A9C4']]) + '<g fill="#3A4C68" opacity=".55"><rect x="-14" y="92" width="22" height="58"/><rect x="10" y="78" width="18" height="72"/><rect x="92" y="84" width="20" height="66"/><rect x="112" y="96" width="22" height="54"/></g>';
      for (i = 0; i < 22; i++) { h = hash(i + 'rain' + v); g += '<path d="M' + (-10 + h % 140) + ' ' + ((h >>> 8) % 130) + ' l-3 10" stroke="#DCE8F5" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>'; }
      [[4, 40, 3], [18, 62, 2.2], [100, 34, 2.6], [116, 70, 3.2], [10, 104, 2.4], [110, 112, 2]].forEach(function (b) { g += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="#E6F2FF" opacity=".75"/><path d="M' + b[0] + ' ' + (b[1] + b[2]) + ' l0 7" stroke="#E6F2FF" stroke-width="1.2" opacity=".6"/>'; });
      g += '<g fill="#F3EFE7"' + ink(2) + '><rect x="56" y="-4" width="8" height="140"/><rect x="-16" y="68" width="152" height="8"/><rect x="-16" y="130" width="152" height="22" fill="#C9A27A"/></g>'; break;
    case 21: // football pitch with a crowd
      g = '<rect x="-14" y="0" width="148" height="40" fill="#9BDCFF"/><rect x="-14" y="26" width="148" height="26" fill="#3A3F5C"/>';
      for (i = 0; i < 40; i++) { h = hash(i + 'crowd' + v); g += '<circle cx="' + (-12 + (i % 20) * 7.5) + '" cy="' + (32 + (i > 19 ? 9 : 0)) + '" r="2.6" fill="' + ['#FF5B5B', '#FFE14D', '#53B7FF', '#fff', '#4FD97A'][h % 5] + '"/>'; }
      for (i = 0; i < 6; i++) g += '<rect x="-14" y="' + (52 + i * 17) + '" width="148" height="17" fill="' + (i % 2 ? '#45AE50' : '#56C262') + '"/>';
      g += '<g fill="none" stroke="#fff" stroke-width="2.2" opacity=".9"><path d="M-14 106 L134 106"/><ellipse cx="60" cy="106" rx="34" ry="11"/><path d="M-14 60 L134 60"/></g><circle cx="60" cy="106" r="2" fill="#fff"/>' +
        '<g transform="translate(112 132)"><circle r="7" fill="#fff"' + ink(1.5) + '/><path d="M0 -3 L3 -1 L2 3 L-2 3 L-3 -1 Z" fill="' + INK + '"/></g>'; break;
    case 22: // basketball court
      g = '<rect x="-14" y="0" width="148" height="104" fill="#33407A"/><rect x="-14" y="98" width="148" height="52" fill="#E8A85C"/>';
      for (i = 0; i < 6; i++) g += '<path d="M-14 ' + (106 + i * 9) + ' L134 ' + (106 + i * 9) + '" stroke="#C98A44" stroke-width="1.2"/>';
      g += '<path d="M14 150 Q60 108 106 150" fill="none" stroke="#fff" stroke-width="2.5"/>' +
        '<rect x="94" y="16" width="32" height="24" rx="2" fill="#fff"' + ink(2) + '/><rect x="104" y="26" width="12" height="10" fill="none" stroke="#E8452C" stroke-width="2"/>' +
        '<path d="M100 44 L104 58 L108 46 L112 58 L116 44 L120 58" fill="none" stroke="#fff" stroke-width="1.3"/><ellipse cx="110" cy="44" rx="11" ry="3" fill="none" stroke="#FF6A1F" stroke-width="2.8"/>' +
        '<g transform="translate(6 132)"><circle r="8" fill="#FF8A1F"' + ink(1.5) + '/><path d="M-8 0 L8 0 M0 -8 L0 8 M-5 -6 Q0 0 -5 6 M5 -6 Q0 0 5 6" fill="none" stroke="' + INK + '" stroke-width="1"/></g>'; break;
    case 23: // classroom chalkboard covered in maths
      g = '<rect x="-14" y="0" width="148" height="150" fill="#8A5A34"/><rect x="-8" y="6" width="136" height="124" fill="#2F5D4A" stroke="#6B4224" stroke-width="3"/>' +
        '<g fill="#F3EFE7" font-family="cursive" font-weight="700" opacity=".9"><text x="-2" y="40" font-size="10">y = mx + b</text><text x="80" y="30" font-size="9">2x + 3 = 11</text>' +
        '<text x="-6" y="64" font-size="9">a² + b² = c²</text><text x="98" y="60" font-size="10">π ≈ 3.14</text><text x="96" y="84" font-size="9">x &gt; 4</text><text x="-4" y="90" font-size="9">√49 = 7</text></g>' +
        '<g fill="none" stroke="#F3EFE7" stroke-width="1.5" opacity=".8"><path d="M98 120 L98 94 M94 116 L126 116"/><path d="M100 114 L122 96"/><path d="M-2 102 L18 102 M8 98 L8 112" /></g>' +
        '<rect x="-14" y="130" width="148" height="8" fill="#6B4224"/><rect x="14" y="126" width="10" height="4" rx="1" fill="#fff"/><rect x="96" y="126" width="14" height="5" rx="1" fill="#E8C9F0"/>'; break;
    case 24: // library shelves
      g = '<rect x="-14" y="0" width="148" height="150" fill="#6B3F2A"/>';
      for (k = 0; k < 4; k++) { var sy = 34 + k * 36, x = -14; while (x < 134) { h = hash(x + 'book' + k + 'shelf'); var bw = 6 + h % 6, bh = 22 + (h >>> 6) % 9;
        g += '<rect x="' + x + '" y="' + (sy - bh) + '" width="' + bw + '" height="' + bh + '" fill="' + ['#E8452C', '#2E6BD9', '#4FD97A', '#FFD23F', '#9B6BFF', '#FF8FD1', '#1FC7B6', '#F3EFE7'][(h >>> 10) % 8] + '"' + ink(1) + '/>'; x += bw + ((h >>> 14) % 4 === 0 ? 3 : 0); }
        g += '<rect x="-14" y="' + sy + '" width="148" height="5" fill="#3E2416"/>'; } break;
    case 25: // beach day with a palm tree
      g = sky([[0, '#4FC2FF'], [1, '#BDEBFF']]) + '<circle cx="100" cy="24" r="12" fill="#FFE14D"/><rect x="-14" y="94" width="148" height="24" fill="#2E9BD9"/>' +
        '<path d="M-14 100 q9 -4 18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/><path d="M-14 116 Q60 106 134 116 L134 150 L-14 150 Z" fill="#F6D88A"/>' +
        '<path d="M8 124 Q2 90 14 56" fill="none" stroke="#9A6A3A" stroke-width="6" stroke-linecap="round"/>' +
        '<g fill="#2FB36B"><path d="M14 56 Q-6 46 -14 60 Q0 52 14 56 Z"/><path d="M14 56 Q30 40 44 50 Q28 48 14 56 Z"/><path d="M14 56 Q8 34 -6 32 Q8 42 14 56 Z"/><path d="M14 56 Q34 54 38 70 Q28 58 14 56 Z"/></g>' +
        '<g transform="translate(114 130)"><circle r="8" fill="#fff"' + ink(1.5) + '/><path d="M0 -8 Q-6 0 0 8 Q-9 0 0 -8 Z" fill="#E8452C"/><path d="M0 -8 Q6 0 0 8 Q9 0 0 -8 Z" fill="#53B7FF"/></g>'; break;
    case 26: // savanna sunset with an acacia tree
      g = sky([[0, '#FF9F40'], [.6, '#FFD98A'], [1, '#F6E7B0']]) + '<circle cx="34" cy="90" r="22" fill="#FFF3B0" opacity=".85"/><path d="M-14 112 Q60 102 134 112 L134 150 L-14 150 Z" fill="#C9A34A"/>' +
        '<path d="M108 114 L110 80 M110 92 Q100 84 92 76 M110 88 Q118 80 124 76" fill="none" stroke="#3B2A1A" stroke-width="4" stroke-linecap="round"/><ellipse cx="108" cy="72" rx="26" ry="7" fill="#3B2A1A"/>' +
        '<path d="M14 30 l5 4 l5 -4 M30 22 l4 3 l4 -3 M2 44 l3 2.5 l3 -2.5" fill="none" stroke="#3B2A1A" stroke-width="1.6" stroke-linecap="round"/>' +
        '<path d="M-14 124 l6 -8 l2 8 l4 -10 l3 10 M124 126 l3 -9 l3 9 l4 -8 l2 8" fill="none" stroke="#8A6A2A" stroke-width="2"/>'; break;
    case 27: // candy land
      g = sky([[0, '#FFC6E8'], [1, '#D9B8FF']]) + '<g fill="#fff" opacity=".85"><circle cx="20" cy="26" r="8"/><circle cx="30" cy="22" r="10"/><circle cx="40" cy="27" r="7"/><circle cx="96" cy="16" r="7"/><circle cx="106" cy="13" r="9"/></g>' +
        '<path d="M-14 150 L-14 118 A16 16 0 0 1 18 118 L18 150 Z" fill="#7FE0B0"' + ink(2) + '/><path d="M100 150 L100 116 A17 17 0 0 1 134 116 L134 150 Z" fill="#FF9B6B"' + ink(2) + '/>' +
        '<path d="M18 150 L18 128 A12 12 0 0 1 42 128 L42 150 Z" fill="#FFE14D"' + ink(2) + '/>' +
        '<path d="M4 104 L4 62" stroke="#fff" stroke-width="3"/><circle cx="4" cy="52" r="12" fill="#FF5BA8"' + ink(2) + '/><path d="M4 52 m-1 0 a1 1 0 0 1 2 0 a3 3 0 0 1 -6 0 a5 5 0 0 1 10 0 a7 7 0 0 1 -14 0" fill="none" stroke="#fff" stroke-width="2"/>' +
        '<path d="M116 112 L116 60 Q116 46 104 48 Q96 50 98 58" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M116 112 L116 60 Q116 46 104 48 Q96 50 98 58" fill="none" stroke="#E8452C" stroke-width="6" stroke-dasharray="5 5"/>'; break;
    case 28: // bamboo forest
      g = sky([[0, '#E2F7CF'], [1, '#7CC65E']]);
      [[-10, '#4E9E3A'], [6, '#6BB84F'], [22, '#4E9E3A'], [94, '#6BB84F'], [110, '#4E9E3A'], [126, '#6BB84F']].forEach(function (b, j) { g += '<rect x="' + b[0] + '" y="-4" width="9" height="160" fill="' + b[1] + '"/>';
        for (var y = 14 + j * 7; y < 150; y += 30) g += '<rect x="' + (b[0] - 1) + '" y="' + y + '" width="11" height="3" rx="1.5" fill="#2F6B24"/>';
        g += '<path d="M' + (b[0] + 9) + ' ' + (30 + j * 11) + ' q10 -6 16 -2 q-8 4 -16 2 Z M' + b[0] + ' ' + (60 + j * 9) + ' q-10 -6 -16 -2 q8 4 16 2 Z" fill="#3E8E2E"/>'; });
      g += '<ellipse cx="60" cy="140" rx="90" ry="14" fill="#fff" opacity=".35"/>'; break;
    case 29: // looking out of a space station porthole
      g = '<rect x="-14" y="0" width="148" height="150" fill="#0B0824"/>' + specks(28, '#fff', 4, 140, 'ss') + '<circle cx="22" cy="40" r="7" fill="#C9C9D6"/><circle cx="20" cy="38" r="1.6" fill="#9A9AAE"/>' +
        '<circle cx="100" cy="110" r="28" fill="#2E6BD9"/><path d="M84 96 Q92 90 98 98 Q94 106 86 104 Z M104 112 Q114 104 122 112 Q118 126 106 124 Z M92 120 Q96 126 90 130 Z" fill="#4FD97A"/><path d="M80 100 A28 28 0 0 1 96 83" fill="none" stroke="#fff" stroke-width="2.5" opacity=".6"/>' +
        '<circle cx="60" cy="74" r="66" fill="none" stroke="#A7B0C0" stroke-width="14"/><circle cx="60" cy="74" r="59" fill="none" stroke="' + INK + '" stroke-width="2"/>';
      for (i = 0; i < 12; i++) g += '<circle cx="' + (60 + 66 * Math.cos(i * Math.PI / 6)).toFixed(1) + '" cy="' + (74 + 66 * Math.sin(i * Math.PI / 6)).toFixed(1) + '" r="2" fill="#6B7488"/>'; break;
    case 30: // autumn leaves falling
      g = sky([[0, '#FFE9BF'], [1, '#FFB86B']]) + '<path d="M-14 130 Q60 118 134 130 L134 150 L-14 150 Z" fill="#B85A26"/>';
      for (i = 0; i < 16; i++) { h = hash(i + 'leaf' + v + 'fall'); g += leaf(-6 + h % 132, 8 + (h >>> 8) % 116, (h >>> 3) % 360, 0.8 + (h >>> 12) % 4 * 0.15, ['#E8452C', '#FF8A1F', '#FFC94A', '#C9372C'][(h >>> 16) % 4]); }
      g += '<g fill="#E8452C"><ellipse cx="0" cy="134" rx="14" ry="5"/><ellipse cx="118" cy="134" rx="14" ry="5"/></g><g fill="#FFC94A"><ellipse cx="8" cy="132" rx="7" ry="3"/><ellipse cx="112" cy="131" rx="8" ry="3"/></g>'; break;
    case 31: // golden spiral: Fibonacci squares 21, 13, 8, 5, 3, 2, 1, 1
      g = sky([[0, '#4A2E8A'], [.7, '#1B1444'], [1, '#0B0824']], 1) + specks(14, '#FFE9A0', 4, 140, 'gs');
      var u = 4, x0 = 0, y0 = 0, w = 34, hh = 21, sq = '', sp = '';
      [21, 13, 8, 5, 3, 2, 1, 1].forEach(function (s, j) { var dir = j % 4, qx, qy, sx, sy2, ex, ey;
        if (dir === 0) { qx = x0; qy = y0; sx = x0; sy2 = y0 + s; ex = x0 + s; ey = y0; x0 += s; w -= s; }
        else if (dir === 1) { qx = x0; qy = y0; sx = x0; sy2 = y0; ex = x0 + s; ey = y0 + s; y0 += s; hh -= s; }
        else if (dir === 2) { qx = x0 + w - s; qy = y0; sx = x0 + w; sy2 = y0; ex = x0 + w - s; ey = y0 + s; w -= s; }
        else { qx = x0; qy = y0 + hh - s; sx = x0 + w; sy2 = y0 + hh; ex = x0; ey = y0 + hh - s; hh -= s; }
        sq += '<rect x="' + qx + '" y="' + qy + '" width="' + s + '" height="' + s + '"/>';
        sp += (j ? '' : 'M' + sx + ' ' + sy2) + ' A' + s + ' ' + s + ' 0 0 1 ' + ex + ' ' + ey; });
      g += '<g fill="none" stroke="#FFC94A" stroke-width=".4" opacity=".8" transform="translate(-8 32) scale(' + u + ')">' + sq + '</g>';
      g += '<path d="' + sp + '" fill="none" stroke="#FFD23F" stroke-width=".8" stroke-linecap="round" transform="translate(-8 32) scale(' + u + ')"/>'; break;
    default: return ['', ''];
  }
  return [d + '<clipPath id="' + id + 'd"><circle cx="60" cy="74" r="72"/></clipPath>', '<g clip-path="url(#' + id + 'd)">' + g + '</g><circle cx="60" cy="74" r="72" fill="none" stroke="' + INK + '" stroke-width="3" opacity=".55"/>'];
};
  /* --- frag-j --- */
/* Moves: CAT.j items 14..27 (pure CSS; .avps is the whole figure, .avft.l/.avft.r the feet, .avbod the body above the feet) */
MORE.items.j = [{ n: 'Hopscotch', p: 30 }, { n: 'Robot', p: 120, lv: 3 }, { n: 'Sway' }, { n: 'Nod along' }, { n: 'Tap dance', p: 50 },
  { n: 'Side step', p: 20 }, { n: 'Lean back', p: 40 }, { n: 'Big stretch' }, { n: 'Tippy-toes', p: 20 }, { n: 'Brrr', p: 30 },
  { n: 'Peek-a-boo', p: 40 }, { n: 'Swing set', p: 100, lv: 2 }, { n: 'Double jump', p: 150, lv: 4 }, { n: 'Moon bounce', u: ['days', 8], r: 2 }];
MORE.tables.ARMS = { 21: 'up', 24: 'up', 26: 'up' };
MORE.css.j =
  // hopscotch: a hop on one foot, then the other
  '.av .avp14{animation:avp14 1.2s ease-in-out infinite}@keyframes avp14{0%,50%,100%{transform:translateY(0) scale(1.03,.97)}25%,75%{transform:translateY(-8px)}}' +
  '.av .avp14 .avft{transform-box:fill-box;transform-origin:50% 50%}.av .avp14 .avft.l{animation:avp14f 1.2s ease-in-out infinite}.av .avp14 .avft.r{animation:avp14f 1.2s ease-in-out -.6s infinite}' +
  '@keyframes avp14f{0%,45%{transform:translateY(-6px) rotate(-12deg)}55%,100%{transform:translateY(0)}}' +
  // robot: stiff little clicks from pose to pose
  '.av .avp15{animation:avp15 1.6s steps(1) infinite}@keyframes avp15{0%{transform:rotate(0)}25%{transform:rotate(-6deg)}50%{transform:translateY(-3px)}75%{transform:rotate(6deg)}}' +
  // sway: slow side to side
  '.av .avp16{animation:avp16 2.4s ease-in-out infinite alternate}@keyframes avp16{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}' +
  // nod along: the body dips to a beat, the feet stay put
  '.av .avp17 .avbod{transform-box:fill-box;transform-origin:50% 100%;animation:avp17 .6s ease-in-out infinite}@keyframes avp17{0%,100%{transform:none}40%{transform:translateY(3px) rotate(2deg)}}' +
  // tap dance: quick little feet, a small bob
  '.av .avp18{animation:avp18 .3s ease-in-out infinite alternate}@keyframes avp18{to{transform:translateY(-2px)}}' +
  '.av .avp18 .avft.l{animation:avp18f .15s ease-in-out infinite alternate}.av .avp18 .avft.r{animation:avp18f .15s ease-in-out infinite alternate-reverse}@keyframes avp18f{to{transform:translateY(-4px)}}' +
  // side step: step over, pause, step back
  '.av .avp19{animation:avp19 2s ease-in-out infinite}@keyframes avp19{0%,30%{transform:translateX(-8px)}40%{transform:translateX(0) translateY(-4px)}50%,80%{transform:translateX(8px)}90%{transform:translateX(0) translateY(-4px)}100%{transform:translateX(-8px)}}' +
  // lean back: cool, slow tilt back and hold
  '.av .avp20{animation:avp20 3.2s ease-in-out infinite}@keyframes avp20{0%,100%{transform:rotate(0)}30%,70%{transform:rotate(-9deg) translateX(-3px)}}' +
  // big stretch: arms up, reach tall, relax
  '.av .avp21{animation:avp21 2.6s ease-in-out infinite}@keyframes avp21{0%,100%{transform:scale(1)}40%,60%{transform:scale(.96,1.09)}}' +
  // tippy-toes: rise up, wobble a touch, come down
  '.av .avp22{animation:avp22 2.2s ease-in-out infinite}@keyframes avp22{0%,100%{transform:translateY(0)}30%{transform:translateY(-6px) rotate(-1.5deg)}50%{transform:translateY(-7px) rotate(1.5deg)}70%{transform:translateY(-6px) rotate(0)}}' +
  // brrr: a small, quick shiver with pauses
  '.av .avp23{animation:avp23 1.4s linear infinite}@keyframes avp23{0%,40%,100%{transform:translateX(0)}45%,55%,65%,75%{transform:translateX(-1.5px)}50%,60%,70%,80%{transform:translateX(1.5px)}85%{transform:translateX(0)}}' +
  // peek-a-boo: duck down low, then pop up
  '.av .avp24{animation:avp24 2.6s ease-in-out infinite}@keyframes avp24{0%,25%,100%{transform:scale(1)}40%,55%{transform:scale(1.06,.8)}68%{transform:translateY(-10px) scale(.97,1.05)}80%{transform:translateY(0) scale(1)}}' +
  // swing set: hangs from a point above the head and swings
  '.av .avps.avpin.avp25{transform-box:view-box;transform-origin:60px -62px}' +   // with a companion on, its fixed frame would move the pivot
  '.av .avps.avp25{transform-origin:50% -70%;animation:avp25 1.7s ease-in-out infinite alternate}@keyframes avp25{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}' +
  // double jump: a little hop, a big hop, a rest
  '.av .avp26{animation:avp26 1.6s ease-out infinite}@keyframes avp26{0%,85%,100%{transform:translateY(0) scale(1)}8%{transform:translateY(0) scale(1.06,.92)}20%{transform:translateY(-12px) scale(.98,1.03)}32%{transform:translateY(0) scale(1.06,.92)}50%{transform:translateY(-24px) scale(.96,1.06)}70%{transform:translateY(0) scale(1.08,.9)}}' +
  // moon bounce: big, slow, floaty bounce
  '.av .avp27{animation:avp27 2.4s ease-in-out infinite}@keyframes avp27{0%,100%{transform:translateY(0) scale(1.05,.95)}12%{transform:translateY(0) scale(1)}50%{transform:translateY(-20px) rotate(3deg)}88%{transform:translateY(0) scale(1)}}';
// add to the prefers-reduced-motion rule (animation:none!important)
MORE.css.jReduce = '.av .avp14,.av .avp15,.av .avp16,.av .avp17,.av .avp18,.av .avp19,.av .avp20,.av .avp21,.av .avp22,.av .avp23,.av .avp24,.av .avp25,.av .avp26,.av .avp27,.av .avp14 .avft,.av .avp17 .avbod,.av .avp18 .avft';
  /* --- frag-winter --- */
/* ❄️ The Frost collection (2026-12): the rarest items, rarity 5. win: 1 marks them. Eight are EARNED by winter effort
   (the winter stats only grow from 1 December to the end of February, see isWinter()); two can be BOUGHT, but only in
   winter, and they need a high level. Anything earned or bought stays for good. Same rule: they go on the END of each list. */
MORE.items.f = MORE.items.f.concat([{ n: 'Frosty cheeks', u: ['wdays', 3], r: 5, win: 1 }]);                                     // f 36
MORE.items.y = MORE.items.y.concat([{ n: 'Cold outside, warm brain.', u: ['wtries', 50], r: 5, win: 1 }]);                       // y 66
MORE.items.c = (MORE.items.c || []).concat([
  { n: 'Frostbite', c: '#9BE7FF', g: [[0, '#FFFFFF'], [.45, '#9BE7FF'], [1, '#3B8BFF']], u: ['wdays', 8], r: 5, win: 1 },        // c 36
  { n: 'Aurora', c: '#4FFFB0', g: [[0, '#4FFFB0'], [.5, '#3BC8FF'], [1, '#B48CFF']], p: 350, lv: 6, r: 5, win: 1 }]);          // c 37
MORE.items.w = MORE.items.w.concat([{ n: 'Snowflakes', u: ['wquests', 10], r: 5, win: 1 }]);                                    // w 32
MORE.items.j = MORE.items.j.concat([{ n: 'Ice skate', u: ['wstreak', 5], r: 5, win: 1 }]);                                      // j 28
MORE.items.u = MORE.items.u.concat([{ n: 'Winter Legend', u: ['wdays', 15], r: 5, win: 1 }]);                                   // u 60
MORE.items.g = MORE.items.g.concat([{ n: 'Snow globe', u: ['wquests', 25], r: 5, win: 1 },                                      // g 32
  { n: 'Northern lights', p: 450, lv: 8, r: 5, win: 1 }]);                                                                      // g 33
MORE.items.n = (MORE.items.n || []).concat([{ n: 'Frozen', u: ['wtries', 300], r: 5, win: 1 }]);                               // n 40
// a six-armed snowflake centred on (x, y)
function flake(x, y, r, col, sw) {
  var o = '';
  for (var a = 0; a < 3; a++) {
    var t = a * Math.PI / 3, dx = (r * Math.cos(t)).toFixed(1), dy = (r * Math.sin(t)).toFixed(1);
    o += 'M' + (x - dx) + ' ' + (y - dy) + ' L' + (x + +dx) + ' ' + (y + +dy) + ' ';
    [1, -1].forEach(function (s) {
      var bx = x + s * r * .55 * Math.cos(t), by = y + s * r * .55 * Math.sin(t), q = r * .32;
      o += 'M' + (bx + q * Math.cos(t + s * 2.4)).toFixed(1) + ' ' + (by + q * Math.sin(t + s * 2.4)).toFixed(1) + ' L' + bx.toFixed(1) + ' ' + by.toFixed(1) +
        ' L' + (bx + q * Math.cos(t - s * 2.4)).toFixed(1) + ' ' + (by + q * Math.sin(t - s * 2.4)).toFixed(1) + ' ';
    });
  }
  return '<path d="' + o + '" fill="none" stroke="' + col + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"/>';
}
(function () {
  var f0 = MORE.draw.f, w0 = MORE.draw.w, g0 = MORE.draw.g;
  MORE.draw.f = function (v, fill) {
    if (v === 36) return '<ellipse cx="34" cy="98" rx="9" ry="5.5" fill="#7CC8FF" opacity=".45"/><ellipse cx="86" cy="98" rx="9" ry="5.5" fill="#7CC8FF" opacity=".45"/>' +   // frosty cheeks
      flake(30, 97, 4.6, '#fff', 1.6) + flake(90, 97, 3.6, '#fff', 1.4) + '<circle cx="38" cy="93" r="1.2" fill="#fff"/><circle cx="83" cy="102" r="1" fill="#fff"/>';
    return f0 ? f0(v, fill) : '';
  };
  MORE.draw.w = function (v) {
    if (v === 32) {   // snowflakes: big and small, a little see-through
      return '<g opacity=".7">' + [[20, 114, 6], [44, 126, 4], [64, 112, 5], [86, 124, 6.5], [104, 112, 4], [30, 138, 4.5], [56, 142, 6], [80, 142, 4], [100, 136, 5]]
        .map(function (q) { return flake(q[0], q[1], q[2], '#fff', 1.6); }).join('') + '</g>';
    }
    return w0 ? w0(v) : '';
  };
  MORE.draw.g = function (v, id) {
    var g = '', d = '', i, h;
    function specks(n, salt, y0, yr, cls) { var o = '<g fill="#fff"' + (cls ? ' class="' + cls + '"' : '') + '>'; for (var q = 0; q < n; q++) { var hh = hash(q + salt + 'frost'); o += '<circle cx="' + (-8 + hh % 136) + '" cy="' + (y0 + (hh >>> 8) % yr) + '" r="' + (0.8 + (hh >>> 4) % 3 * 0.6).toFixed(1) + '" opacity="' + (0.5 + (hh >>> 6) % 5 * 0.1).toFixed(1) + '"/>'; } return o + '</g>'; }
    if (v === 32) {   // snow globe: a cosy cabin under falling snow, inside the glass
      d = '<radialGradient id="' + id + 'wg" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#5B7FD6"/><stop offset=".7" stop-color="#22306E"/><stop offset="1" stop-color="#0E143A"/></radialGradient>';
      g = '<rect x="-14" y="0" width="148" height="150" fill="url(#' + id + 'wg)"/>' + specks(14, 'st', 4, 60) +
        '<path d="M-14 118 Q30 98 70 112 Q104 100 134 112 L134 150 L-14 150 Z" fill="#DDEBFF"/>' +
        '<path d="M8 112 L20 92 L32 112 Z M14 100 L20 86 L26 100 Z" fill="#1F6B4E"/><path d="M98 108 L110 86 L122 108 Z M104 96 L110 80 L116 96 Z" fill="#1F6B4E"/>' +
        '<path d="M14 98 L20 88 L26 98 Q20 95 14 98 Z M104 92 L110 82 L116 92 Q110 89 104 92 Z" fill="#fff"/>' +
        '<path d="M-14 128 Q60 116 134 128 L134 150 L-14 150 Z" fill="#fff"/>' +
        '<g class="avsn">' + specks(22, 'fa', 0, 120) + '</g><g class="avsn avsn2">' + specks(16, 'fb', 0, 120) + '</g>' +
        '<path d="M2 40 A62 62 0 0 1 40 6" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/><path d="M14 30 A50 50 0 0 1 24 20" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>';
      return [d + '<clipPath id="' + id + 'd"><circle cx="60" cy="74" r="72"/></clipPath>', '<g clip-path="url(#' + id + 'd)">' + g + '</g><circle cx="60" cy="74" r="72" fill="none" stroke="#BFEFFF" stroke-width="4" opacity=".8"/>'];
    }
    if (v === 33) {   // northern lights over snowy hills
      d = '<linearGradient id="' + id + 'wn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050A22"/><stop offset=".7" stop-color="#10234A"/><stop offset="1" stop-color="#1D3A63"/></linearGradient>' +
        '<linearGradient id="' + id + 'wa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B48CFF" stop-opacity="0"/><stop offset=".45" stop-color="#3BC8FF" stop-opacity=".7"/><stop offset="1" stop-color="#4FFFB0" stop-opacity=".95"/></linearGradient>';
      g = '<rect x="-14" y="0" width="148" height="150" fill="url(#' + id + 'wn)"/>' + specks(24, 'nl', 2, 90);
      for (i = 0; i < 3; i++) { h = 14 + i * 16; g += '<path class="avlz" d="M-14 ' + (h + 44) + ' C20 ' + (h + 4) + ' 44 ' + (h + 60) + ' 70 ' + (h + 26) + ' S110 ' + (h - 4) + ' 134 ' + (h + 30) + ' L134 ' + (h + 52) + ' C110 ' + (h + 22) + ' 92 ' + (h + 70) + ' 66 ' + (h + 50) + ' S20 ' + (h + 30) + ' -14 ' + (h + 66) + ' Z" fill="url(#' + id + 'wa)" opacity="' + (0.85 - i * 0.2).toFixed(2) + '"/>'; }
      g += '<path d="M-14 126 L14 104 L34 118 L60 96 L88 120 L110 102 L134 118 L134 150 L-14 150 Z" fill="#2A3F66"/><path d="M14 104 L8 110 L20 109 Z M60 96 L52 104 L68 104 Z M110 102 L104 108 L116 108 Z" fill="#fff"/>' +
        '<path d="M-14 134 Q60 122 134 134 L134 150 L-14 150 Z" fill="#E9F4FF"/>';
      return [d + '<clipPath id="' + id + 'd"><circle cx="60" cy="74" r="72"/></clipPath>', '<g clip-path="url(#' + id + 'd)">' + g + '</g><circle cx="60" cy="74" r="72" fill="none" stroke="#8FE3FF" stroke-width="3" opacity=".7"/>'];
    }
    return g0 ? g0(v, id) : ['', ''];
  };
})();
MORE.css.winter =
  // frozen name: an icy shimmer
  '.avn40{background-image:linear-gradient(90deg,#fff,#9BE7FF,#E3F9FF,#7CC8FF,#fff);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:avholo 4s linear infinite;filter:drop-shadow(0 0 5px rgba(143,227,255,.65))}' +
  // ice skate: long glides side to side, leaning into each one
  '.av .avp28{animation:avp28 2.6s ease-in-out infinite}@keyframes avp28{0%,100%{transform:translateX(-11px) rotate(-6deg)}50%{transform:translateX(11px) rotate(6deg)}}' +
  // the snow globe's snow falls
  '.av .avsn{animation:avsn 4s linear infinite}.av .avsn2{animation-duration:6s;animation-delay:-2s}@keyframes avsn{from{transform:translateY(-24px)}to{transform:translateY(24px)}}';
MORE.css.winterReduce = '.avn40,.av .avp28,.av .avsn';
/*@MORE-END@*/
  ALL.forEach(function (k) { BASE[k] = CAT[k].items.length; if (MORE.items[k]) CAT[k].items = CAT[k].items.concat(MORE.items[k]); });
  [['TALL', TALL], ['HATCOVER', HATCOVER], ['HATOPEN', HATOPEN], ['OFIX', OFIX], ['OSLEEVE', OSLEEVE], ['ARMS', ARMS]].forEach(function (t) {
    var add = MORE.tables[t[0]]; if (add) Object.keys(add).forEach(function (k) { t[1][k] = add[k]; });
  });
  if (document.head) css(); else document.addEventListener('DOMContentLoaded', css);

  try { watch(); } catch (e) { }

  window.SFA_AVATAR = { XORDER: XORDER, ALL: ALL, BADGES: BADGES, RARE: RARE, rarity: rarity, join: join, setLook: setLook, fromWire: fromWire, card: card, titleOf: titleOf, phraseOf: phraseOf,
    stat: stat, needText: needText, quests: quests, claim: claim, nextUnlock: nextUnlock, badges: badges, note: note, tick: tick, onChange: function (f) { listeners.push(f); }, firstName: firstName,
    CAT: CAT, ORDER: ORDER, MAXX: MAXX, DYES: DYES, MOODS: MOODS, BASE: BASE, fit: fit, slots: slots, wear: wear, decode: decode, encode: encode, defLook: defLook, svg: svg, pose: pose, nameCls: nameCls, level: level, title: title, need: need,
    profile: profile, save: save, g99Summary: g99Summary, myLook: myLook, owns: owns, freshEarned: freshEarned, markSeen: markSeen, putOn: putOn, lessons: lessons, localGames: localGames, earned: earned, RATE: RATE, hash: hash,
    scale: scale, price: price, itemPrice: itemPrice, strutPrice: function () { return price(STRUT); },
    XPC: XPC, totalXp: totalXp, levelOf: levelOf, xpInfo: xpInfo, noteEarned: noteEarned, levelNews: levelNews, levelItems: levelItems, ways: ways, isWinter: isWinter };
})();
