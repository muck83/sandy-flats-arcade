/* node --test tests/avatar/*.test.js : companions (sfa-companions.js): where each pet lives, how it moves, and what draws it */
'use strict';
var test = require('node:test'), assert = require('node:assert/strict'), load = require('./load.js');
var A = load(), C = A._companions, PETS = A.CAT.p.items;
var ROOMS = [{ l: true, r: true }, { l: true, r: false }, { l: false, r: true }, { l: false, r: false }];
var DRAWN = ['Snake', 'Dragon', 'Owl', 'Falcon', 'Butterfly', 'Monkey', 'Lizard', 'Kitten', 'Fox cub', 'Wolf pup', 'Octopus', 'Ghost buddy'];
var FAM = {
  wrap: ['Snake', 'Dragon'],
  perch: ['Parrot', 'Owl', 'Falcon', 'Dove', 'Chick', 'Hatchling', 'Butterfly', 'Bee', 'Ladybird'],
  climb: ['Hamster', 'Mouse', 'Monkey', 'Sloth', 'Koala', 'Squirrel', 'Lizard', 'Froggy', 'Snail', 'Caterpillar'],
  prowl: ['Kitten', 'Puppy', 'Fox cub', 'Bunny', 'Hedgehog', 'Tiger cub', 'Wolf pup', 'Bear cub', 'Raccoon', 'Leopard', 'Skunk', 'Badger', 'Otter', 'Panda', 'Piglet', 'Lamb', 'Goat', 'Calf'],
  stroll: ['Duck', 'Turtle', 'Penguin', 'Flamingo', 'Unicorn', 'Crab', 'Camel', 'Llama', 'Peacock', 'Hen', 'Swan', 'Giraffe', 'Zebra', 'Elephant', 'Rhino', 'Hippo', 'Croc', 'Kangaroo', 'Deer', 'T. rex', 'Long-neck dino', 'Lobster', 'Robot buddy'],
  float: ['Goldfish', 'Octopus', 'Whale', 'Dolphin', 'Shark pup', 'Squid', 'Pufferfish', 'Alien buddy', 'Ghost buddy']
};
function ix(n) { return PETS.findIndex(function (p) { return p.n === n; }); }
function make(i, v, room) { return C.make({ i: i, e: PETS[i].e, v: v, room: room }); }
function each(f) { PETS.forEach(function (p, i) { if (i) [0, 1, 2].forEach(function (v) { ROOMS.forEach(function (room) { f(i, v, room, p.n + ' mood ' + v + ' room ' + (room.l ? 'l' : '-') + (room.r ? 'r' : '-')); }); }); }); }
function svg(L, o) { return A.svg(A.encode(L), o); }

test('every pet has one family, the one in the design', function () {
  var n = 0; Object.keys(FAM).forEach(function (f) { FAM[f].forEach(function (p) { n++; assert.ok(ix(p) > 0, p); assert.equal(C.family(ix(p)), f, p); }); });
  assert.equal(n, PETS.length - 1);
});
test('resting, a companion fits the usual frame; moving, it never covers the face', function () {
  each(function (i, v, room, name) {
    var c = make(i, v, room);
    c.at(0).forEach(function (o) { assert.ok(o.x - o.r >= -20.5 && o.x + o.r <= 140.5 && o.y - o.r >= -24 && o.y + o.r <= 162, name + ' leaves the frame: ' + JSON.stringify(o)); });
    for (var t = 0, k = 0; t < 90; t += .05, k++) {
      if (k % 170 === 60) c.go(t); if (k % 390 === 100) c.join(t);
      c.at(t).forEach(function (o) {
        if (!o.front) return;
        var dx = Math.max(30 - o.x, 0, o.x - 90), dy = Math.max(62 - o.y, 0, o.y - 122);
        assert.ok(Math.sqrt(dx * dx + dy * dy) >= o.r - .6, name + ' covers the face at ' + t.toFixed(2) + ': ' + JSON.stringify(o));
      });
    }
  });
});
test('a taken side stays free, and with no room it keeps to the feet', function () {
  each(function (i, v, room, name) {
    if (['wrap', 'perch', 'climb'].indexOf(C.family(i)) < 0 || (room.l && room.r)) return;
    var c = make(i, v, room);
    for (var t = 0; t < 40; t += .1) {
      if (t % 5 < .1) c.go(t);
      c.at(t).forEach(function (o) {
        if (!o.front || o.y > 118) return;   // up at the arms
        if (!room.l && !room.r) assert.ok(o.y > 100 && o.x > 90, name + ' is not at the feet ' + JSON.stringify(o));
        else assert.ok(room.r ? o.x > 60 : o.x < 60, name + ' is on the taken side');
      });
    }
  });
});
test('at rest, prowlers and floaters leave the item in the hand alone', function () {
  each(function (i, v, room, name) {
    if (['prowl', 'float'].indexOf(C.family(i)) < 0) return;
    var o = make(i, v, room).at(0)[0], c = make(i, v, room); c.go(0); for (var t = 0; t < 12; t += .1) c.at(t);
    [o, c.at(12)[0]].forEach(function (o) {
      if (room.r) assert.ok(o.x > 90 && o.front, name); else if (room.l) assert.ok(o.x < 30 && o.front, name + ' is not on the free side'); else assert.ok(!o.front, name + ' covers what is held');
    });
  });
});
test('a change of mood carries on from where the companion was', function () {
  PETS.forEach(function (p, i) {
    if (!i) return; var a = make(i, 0, ROOMS[0]); a.go(5); a.at(6);
    var b = C.make({ i: i, e: p.e, v: 1, room: ROOMS[0] }, a), x = a.at(6)[0], y = b.at(6)[0]; assert.ok(Math.hypot(x.x - y.x, x.y - y.y) < 9, p.n + ' snapped back');
  });
});
test('companions move: a trick takes each one somewhere else and it comes to rest', function () {
  PETS.forEach(function (p, i) {
    if (!i) return; var c = make(i, 0, ROOMS[0]), a = c.at(1), far = 0; c.go(1);
    for (var t = 1; t < 9; t += .1) { var b = c.at(t); far = Math.max(far, Math.hypot(b[0].x - a[0].x, b[0].y - a[0].y)); }
    assert.ok(far > 20, p.n + ' hardly moved: ' + far);
  });
});
test('what is in the hands decides the room', function () {
  function room(x, pet) { return /data-co="[^"]*,(\d)(\d)"/.exec(svg({ p: ix(pet || 'Owl'), x: x })).slice(1).join(''); }
  assert.equal(room([]), '11'); assert.equal(room([10]), '10', 'boba tea is on the right'); assert.equal(room([12]), '01', 'a basketball is on the left'); assert.equal(room([10, 12]), '00'); assert.equal(room([13]), '11', 'a controller is held low: the shoulders are free'); assert.equal(room([13], 'Snake'), '00', 'but a coil would cover it'); assert.equal(room([1, 6]), '11');
});
test('in a drawing: one behind and one in front; the ones on the avatar dance with it, the others do not', function () {
  PETS.forEach(function (p, i) {
    if (!i) return; var s = svg({ p: i, j: 9 }), a = s.indexOf('class="avps'), b = s.indexOf('data-co='), on = ['wrap', 'perch', 'climb'].indexOf(C.family(i)) >= 0;
    assert.equal(s.split('data-co=').length - 1, 2, p.n); assert.equal(b > a, on, p.n);
  });
  assert.ok(svg({}).indexOf('data-co') < 0);
});
test('dyes, light detail and ids hold with every companion', function () {
  PETS.forEach(function (p, i) {
    if (!i) return;
    [0, 1, 2].forEach(function (v) {
      var s = svg({ p: i, v: v }); assert.ok(!/<fe(Gaussian|Diffuse|Specular|Drop)/.test(s), p.n); assert.ok(!/undefined|NaN/.test(s), p.n);
      assert.match(svg({ p: i, v: v, dp: 3 }), /feColorMatrix/);
      var full = svg({ p: i, v: v }, { full: true }), ids = (full.match(/ id="[^"]+"/g) || []); assert.equal(new Set(ids).size, ids.length); assert.ok(!/undefined|NaN/.test(full), p.n);
    });
  });
});
test('without the companion file a pet is the emoji by the feet, as before', function () {
  var B = load(null, { plain: true }); assert.match(B.svg(B.encode({ p: 1 })), /class="avpet" x="120" y="153"[^>]*>🐱</);
});
test('twelve are drawn, each in three moods; the rest are still their emoji', function () {
  PETS.forEach(function (p, i) {
    if (!i) return; var d = [0, 1, 2].map(function (v) { return make(i, v, ROOMS[0]).draw(0).join(''); });
    if (DRAWN.indexOf(p.n) >= 0) { assert.ok(d[0].indexOf(p.e) < 0, p.n + ' is still an emoji'); assert.equal(new Set(d).size, 3, p.n + ' has no moods'); }
    else assert.ok(d[0].indexOf(p.e) > 0, p.n);
  });
});
test('a still picture has a still companion', function () {
  assert.match(svg({ p: 1 }, { still: true }), /^<svg class="av avstill"/); assert.match(svg({ p: 1 }), /^<svg class="av"/); assert.match(svg({}, { still: true }), /^<svg class="av"/);
});
