/* Rooms and what happens in them: rules only, no page and no graphics. Everything comes from a seed, and act() is the only way to change
   a game, so the same seed and the same actions always give the same result.
   A room is a grid, x 0 to 10 and y 0 to 8, y up. A shot is the line y = mx + b: it starts at the left wall and runs right until a block
   stops it, and it reaches every creature standing exactly on it.
     game(seed, kit)   -> G: a new game on floor 1
     act(G, a)         -> what happened, in order. a: { k: 'move', dx, dy } | { k: 'fire', m, b, called } | { k: 'ring', x, y, r2 }
                          | { k: 'shift', dx, dy, tags: [ids] } | { k: 'wait' } | { k: 'buy', i } | { k: 'down' }
   G.over: null | 'dead' | 'won'. */
(function (root) {
  'use strict';
  var W = 11, H = 9, MS = [-3, -2.5, -2, -1.5, -1, -.5, 0, .5, 1, 1.5, 2, 2.5, 3], B0 = -12, B1 = 20, RINGS = [1, 2, 4, 5, 8, 9, 10, 13], LAST = 5;
  var SIDE = { e: { dx: 1, dy: 0, x: 10, y: 4, back: 'w' }, w: { dx: -1, dy: 0, x: 0, y: 4, back: 'e' }, n: { dx: 0, dy: 1, x: 5, y: 8, back: 's' }, s: { dx: 0, dy: -1, x: 5, y: 0, back: 'n' } };
  var STEP = [[1, 0], [-1, 0], [0, 1], [0, -1]], HOP = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  var TUNE = { load: 3, stray: [1, 1, 2, 3, 4] };
  var RELICS = ['twin', 'ember', 'stone', 'quick', 'echo', 'thorn', 'lens', 'spring'];
  function rng(s) { var h = s >>> 0; return function () { h = h + 0x6D2B79F5 | 0; var t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mixed(a, b, c) { var h = 2166136261; [a, b, c].forEach(function (v) { h = Math.imul(h ^ (v | 0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15; }); return h >>> 0; }
  function key(x, y) { return x + ',' + y; } function inside(x, y) { return x >= 0 && y >= 0 && x < W && y < H; } function near(a, b) { return Math.abs(a - b) < 1e-6; }

  /* ---------- lines ---------- */
  function wallList(R) { if (!R.wl) Object.defineProperty(R, 'wl', { value: Object.keys(R.walls).map(function (k) { return k.split(',').map(Number); }) }); return R.wl; }   // worked out once, and never saved
  // how far right a line gets: the first block it goes well into, or the far wall
  function reach(R, m, b) {
    var best = W - .5, w = wallList(R); for (var n = 0; n < w.length; n++) {
      var i = w[n][0], j = w[n][1], lo = i - .34, hi = i + .34; if (lo >= best) continue;
      if (m === 0) { if (Math.abs(b - j) >= .34) continue; } else { var p = (j - .34 - b) / m, q = (j + .34 - b) / m; lo = Math.max(lo, Math.min(p, q)); hi = Math.min(hi, Math.max(p, q)); if (lo >= hi) continue; } best = Math.min(best, lo);
    } return best;
  }
  // the same from right to left, for a shot that comes back: where it stops
  function backTo(R, m, b, from) {
    var end = -.5; wallList(R).forEach(function (w) { var lo = w[0] - .34, hi = w[0] + .34; if (w[0] >= from) return; var p = (w[1] - .34 - b) / m, q = (w[1] + .34 - b) / m; lo = Math.max(lo, Math.min(p, q)); hi = Math.min(hi, from, Math.max(p, q)); if (lo < hi) end = Math.max(end, hi); }); return end;
  }
  function onLine(R, m, b, back) { var e = back == null ? reach(R, m, b) : back; return R.foes.filter(function (f) { return f.x <= e && near(m * f.x + b, f.y); }).sort(function (p, q) { return p.x - q.x; }); }
  function best(R) { var t = { n: 0 }; MS.forEach(function (m) { for (var b = B0; b <= B1; b++) { var n = onLine(R, m, b).length; if (n > t.n) t = { n: n, m: m, b: b }; } }); return t; }
  function paths(R, x0, y0) { var d = {}, q = [[x0, y0]]; d[key(x0, y0)] = 0; for (var i = 0; i < q.length; i++) STEP.forEach(function (s) { var x = q[i][0] + s[0], y = q[i][1] + s[1], k = key(x, y); if (inside(x, y) && !R.walls[k] && !R.pits[k] && !(k in d)) { d[k] = d[key(q[i][0], q[i][1])] + 1; q.push([x, y]); } }); return d; }

  /* ---------- one room: three or four creatures hidden on one line, with others about ---------- */
  function mixOf(d) { var k = ['beetle', 'beetle']; if (d > 1) k.push('archer'); if (d > 3) k.push('moth'); if (d > 5) k.push('statue'); if (d > 7) k.push('thief'); if (d > 9) k.push('lamp'); return k; }
  function foe(id, x, y, k) { return { id: id, x: x, y: y, k: k, hp: k === 'statue' ? 2 : 1, aim: null }; }
  function fight(seed, d, doors) {
    for (var go = 0; go < 4000; go++) {
      var r = rng(mixed(seed, go, 77)), pick = function (a) { return a[Math.floor(r() * a.length)]; }, R = { walls: {}, pits: {}, foes: [], pots: [], turn: 0 }, want = d < 3 ? 3 : d < 8 ? pick([3, 3, 4]) : d < 14 ? pick([3, 4, 4]) : 4, stray = d === 0 ? 1 : d < 3 ? 1 : TUNE.stray[Math.min(4, d >> 2)] + (r() < .4 ? 1 : 0);
      var m = d === 0 ? 1 : d === 1 ? .5 : d < 4 ? pick([.5, -.5, 1, -1]) : pick([.5, -.5, 1.5, -1.5, 1, -1, 2, -2, .5, -.5]), b = d === 0 ? 0 : Math.floor(r() * 13) - 2, blocks = d < 1 ? 0 : Math.floor(W * H * (.05 + .06 * r())), clear = function (x, y) { return doors.every(function (s) { return Math.abs(SIDE[s].x - x) + Math.abs(SIDE[s].y - y) > 1; }); }, i, x, y;
      for (i = 0; i < blocks; i++) { x = Math.floor(r() * W); y = Math.floor(r() * H); if (clear(x, y)) (d > 4 && r() < .22 ? R.pits : R.walls)[key(x, y)] = 1; }
      var reachMap = paths(R, SIDE[doors[0]].x, SIDE[doors[0]].y); if (!doors.every(function (s) { return key(SIDE[s].x, SIDE[s].y) in reachMap; })) continue;
      var far = function (x, y) { return doors.every(function (s) { return Math.abs(SIDE[s].x - x) + Math.abs(SIDE[s].y - y) >= 3; }) && key(x, y) in reachMap; }, e = reach(R, m, b), spots = [], used = {};
      for (x = 1; x <= e && x < W; x++) { y = m * x + b; if (near(y, Math.round(y)) && inside(x, y) && far(x, y)) spots.push([x, y]); } if (spots.length < want) continue; while (spots.length > want) spots.splice(Math.floor(r() * spots.length), 1);
      var kinds = mixOf(d), id = 0; spots.forEach(function (s) { var k = r() < .4 ? pick(kinds) : 'beetle'; if (k === 'lamp') k = 'beetle'; R.foes.push(foe(id++, s[0], s[1], k)); used[key(s[0], s[1])] = 1; });
      for (i = 0; i < 80 && R.foes.length < want + stray; i++) { x = Math.floor(r() * W); y = Math.floor(r() * H); if (far(x, y) && !used[key(x, y)] && !near(m * x + b, y)) { R.foes.push(foe(id++, x, y, pick(kinds))); used[key(x, y)] = 1; } }
      for (i = 0; i < 40 && R.pots.length < (d < 1 ? 0 : 2 + (r() < .5 ? 1 : 0)); i++) { x = Math.floor(r() * W); y = Math.floor(r() * H); if (key(x, y) in reachMap && clear(x, y) && !used[key(x, y)]) { R.pots.push({ x: x, y: y }); used[key(x, y)] = 1; } }
      if (R.foes.length < want + stray || best(R).n < want) continue; return R;
    }
    throw new Error('no room for ' + seed);
  }

  /* ---------- a floor: rooms on a small map, a locked way down, its key, a trader and one room behind a cracked wall ---------- */
  function floor(seed, n) {
    for (var go = 0; go < 500; go++) {
      var r = rng(mixed(seed, n, go)), F = { n: n, rooms: [], at: 0 }, by = {}, want = 6 + Math.floor(r() * 3), add = function (x, y, kind) { var q = { i: F.rooms.length, x: x, y: y, kind: kind, doors: {}, seed: mixed(seed, n * 1000 + F.rooms.length, go) }; F.rooms.push(q); by[key(x, y)] = q; return q; }, join = function (a, s, c) { a.doors[s] = { to: c.i }; c.doors[SIDE[s].back] = { to: a.i }; };
      add(0, 1, 'start'); for (var t = 0; t < 200 && F.rooms.length < want; t++) { var p = F.rooms[Math.floor(r() * F.rooms.length)], s = 'enws'[Math.floor(r() * 4)], x = p.x + SIDE[s].dx, y = p.y + SIDE[s].dy; if (x < 0 || y < 0 || x > 3 || y > 2 || by[key(x, y)] || Object.keys(p.doors).length > 2) continue; join(p, s, add(x, y, 'fight')); } if (F.rooms.length < want) continue;
      var dist = roomPaths(F, 0), leaf = F.rooms.filter(function (q) { return q.i && Object.keys(q.doors).length === 1; }).sort(function (a, b) { return dist[b.i] - dist[a.i]; }); if (leaf.length < 2 || dist[leaf[0].i] < 3) continue;
      var end = leaf[0], keyRoom = leaf[1]; end.kind = n === LAST ? 'boss' : 'lift'; keyRoom.key = true; var es = Object.keys(end.doors)[0], before = F.rooms[end.doors[es].to]; before.doors[SIDE[es].back].lock = true;
      var shops = F.rooms.filter(function (q) { return q.kind === 'fight' && !q.key; }); if (shops.length < 3) continue; shops.sort(function (a, b) { return dist[a.i] - dist[b.i]; }); var trader = shops[1 + Math.floor(r() * (shops.length - 1))]; trader.kind = 'trader';
      // the cracked wall is always on a room's right-hand side, where a shot can reach it
      var hosts = F.rooms.filter(function (q) { return q.kind === 'fight' && !q.doors.e && q.x < 3 && !by[key(q.x + 1, q.y)]; }); if (!hosts.length) continue; var h = hosts[Math.floor(r() * hosts.length)], sec = add(h.x + 1, h.y, 'secret'); join(h, 'e', sec); h.doors.e.crack = true;
      var deep = roomPaths(F, 0); F.rooms.forEach(function (q) { q.d = (n - 1) * 4 + Math.min(4, deep[q.i] || 0) - 1; }); F.rooms[0].seen = true; return F;
    }
    throw new Error('no floor for ' + seed);
  }
  function roomPaths(F, i) { var d = {}, q = [i]; d[i] = 0; for (var k = 0; k < q.length; k++) { var a = F.rooms[q[k]]; Object.keys(a.doors).forEach(function (s) { var t = a.doors[s].to; if (!(t in d)) { d[t] = d[a.i] + 1; q.push(t); } }); } return d; }
  function openDoors(q) { return Object.keys(q.doors); }
  // the inside of a room, made when you first go in
  function fill(G, q) {
    var d = Math.max(0, q.d), doors = openDoors(q), r = rng(mixed(q.seed, 5, 5)), R;
    if (q.kind === 'fight') R = fight(q.seed, G.floor.n === 1 && !G.count ? 0 : d, doors);
    else if (q.kind === 'boss') R = bossRoom(q.seed); else R = { walls: {}, pits: {}, foes: [], pots: [], turn: 0 };
    if (q.kind === 'trader') { var rel = RELICS.filter(function (x) { return G.relics.indexOf(x) < 0; }); R.goods = [{ k: 'heart', c: 6 + G.floor.n * 2, x: 3, y: 4 }, { k: 'ring', c: 5 + G.floor.n * 2, x: 5, y: 4 }]; if (rel.length) R.goods.push({ k: 'relic', id: rel[Math.floor(r() * rel.length)], c: 18 + G.floor.n * 5, x: 7, y: 4 }); }
    if (q.kind === 'secret') { var left = RELICS.filter(function (x) { return G.relics.indexOf(x) < 0; }); R.gift = left.length ? { k: 'relic', id: left[Math.floor(r() * left.length)], x: 5, y: 4 } : { k: 'shards', n: 25, x: 5, y: 4 }; }
    if (!R.foes.length && !R.boss) q.done = true; q.R = R; if (q.kind === 'fight') G.count++; return R;
  }
  function room(G) { return G.floor.rooms[G.floor.at].R; }
  function game(seed, kit) {
    kit = kit || {}; var G = { seed: seed >>> 0, hp: 5 + (kit.hearts || 0), max: 5 + (kit.hearts || 0), load: 0, boots: 0, rings: 1 + (kit.rings || 0), shards: 0, relics: (kit.relics || []).slice(), known: {}, key: false, count: 0, kills: 0, turn: 0, best: 0, over: null, you: { x: 1, y: 4 } };
    G.floor = floor(G.seed, 1); fill(G, G.floor.rooms[0]); return G;
  }

  /* ---------- doing things ---------- */
  function foeAt(R, x, y) { for (var i = 0; i < R.foes.length; i++) if (R.foes[i].x === x && R.foes[i].y === y) return R.foes[i]; return null; }
  function has(G, r) { return G.relics.indexOf(r) >= 0; } function tell(G, r, log) { if (!G.known[r]) { G.known[r] = 1; log.push({ t: 'known', r: r }); } }
  function hurt(G, f, log, how) {
    var R = room(G); if (R.foes.indexOf(f) < 0) return false; f.hp--; if (f.hp > 0) { log.push({ t: 'crack', id: f.id, x: f.x, y: f.y }); return false; }
    R.foes.splice(R.foes.indexOf(f), 1); G.kills++; log.push({ t: 'die', id: f.id, x: f.x, y: f.y, k: f.k, how: how }); if (f.loot) { G.shards += f.loot; log.push({ t: 'shards', n: f.loot, x: f.x, y: f.y }); }
    if (how !== 'pay' && how !== 'lance') G.shards++; if (has(G, 'spring') && G.boots) { G.boots = 0; tell(G, 'spring', log); }
    if (f.k === 'lamp') { log.push({ t: 'ring', x: f.x, y: f.y, r2: 5 }); ringHit(G, f.x, f.y, 5, log, 'burst'); } return true;
  }
  function ouch(G, n, by, log) { G.hp -= n; log.push({ t: 'ouch', by: by, n: n }); }
  function ringHit(G, x, y, r2, log, how) { var R = room(G), n = 0; R.foes.slice().forEach(function (f) { if ((f.x - x) * (f.x - x) + (f.y - y) * (f.y - y) === r2) { n++; hurt(G, f, log, how); } }); R.pots = R.pots.filter(function (p) { if ((p.x - x) * (p.x - x) + (p.y - y) * (p.y - y) !== r2) return true; G.shards++; log.push({ t: 'pot', x: p.x, y: p.y }); return false; }); if ((G.you.x - x) * (G.you.x - x) + (G.you.y - y) * (G.you.y - y) === r2) ouch(G, 1, how, log); return n; }
  function grab(G, log) {
    var R = room(G), x = G.you.x, y = G.you.y, q = G.floor.rooms[G.floor.at]; R.pots = R.pots.filter(function (p) { if (p.x !== x || p.y !== y) return true; G.shards++; log.push({ t: 'pot', x: x, y: y }); return false; });
    if (R.gift && R.gift.x === x && R.gift.y === y) { if (R.gift.k === 'relic') { G.relics.push(R.gift.id); log.push({ t: 'relic', r: R.gift.id }); } else { G.shards += R.gift.n; log.push({ t: 'shards', n: R.gift.n, x: x, y: y }); } R.gift = null; }
    if (R.key && R.key.x === x && R.key.y === y) { R.key = null; G.key = true; log.push({ t: 'key' }); } if (R.pack && R.pack.x === x && R.pack.y === y) { G.shards += R.pack.shards; (R.pack.relics || []).forEach(function (r) { if (!has(G, r)) G.relics.push(r); }); G.rings += R.pack.rings || 0; log.push({ t: 'pack', n: R.pack.shards }); R.pack = null; }
  }
  function act(G, a) {
    var R = room(G), q = G.floor.rooms[G.floor.at], log = [], moved = false, hit = 0; if (G.over) return log;
    if (a.k === 'fire') {
      if (G.load > 0) return [{ t: 'no', why: 'load' }]; if (MS.indexOf(a.m) < 0 || a.b !== Math.round(a.b)) return [{ t: 'no', why: 'line' }]; if (R.boss) heartsMove(R);
      var shots = [[a.m, a.b]], seen = {}; if (has(G, 'twin')) shots.push([a.m, a.b + 2]);
      shots.forEach(function (s, n) {
        var e = reach(R, s[0], s[1]), list = onLine(R, s[0], s[1], e); log.push({ t: 'beam', m: s[0], b: s[1], x0: -.5, x1: e }); if (n && list.length) tell(G, 'twin', log); list.forEach(function (f) { if (!seen[f.id]) { seen[f.id] = 1; hit++; hurt(G, f, log, 'lance'); } });
        R.pots = R.pots.filter(function (p) { if (!(p.x <= e && near(s[0] * p.x + s[1], p.y))) return true; G.shards++; log.push({ t: 'pot', x: p.x, y: p.y }); return false; });
        if (R.boss) hit += bossHit(G, s[0], s[1], log); var c = q.doors.e; if (c && c.crack && e > W - .6 && Math.abs(s[0] * (W - .5) + s[1] - 4) <= .5) { c.crack = false; log.push({ t: 'open', side: 'e' }); }
        // a stopped shot comes back, tilted the other way
        if (has(G, 'stone') && e < W - .6 && s[0] !== 0) { var y = s[0] * e + s[1], m2 = -s[0], b2 = y - m2 * e, x0 = backTo(R, m2, b2, e), more = R.foes.filter(function (f) { return f.x < e && f.x >= x0 && !seen[f.id] && Math.abs(m2 * f.x + b2 - f.y) < .36; }); log.push({ t: 'beam', m: m2, b: b2, x0: x0, x1: e, back: true }); if (more.length) tell(G, 'stone', log); more.forEach(function (f) { seen[f.id] = 1; hit++; hurt(G, f, log, 'lance'); }); }
      });
      if (has(G, 'ember')) log.filter(function (z) { return z.t === 'die' && z.how === 'lance'; }).forEach(function (z) { R.foes.slice().forEach(function (f) { if (Math.abs(f.x - z.x) + Math.abs(f.y - z.y) === 1 && !seen[f.id]) { seen[f.id] = 1; hit++; tell(G, 'ember', log); hurt(G, f, log, 'lance'); } }); });
      var called = !!a.called && hit >= 2, pay = hit * (hit >= 3 ? 2 : 1) * (called ? 2 : 1); G.shards += pay; G.best = Math.max(G.best, hit); G.load = hit >= 3 ? 0 : has(G, 'quick') ? TUNE.load - 1 : TUNE.load; if (hit < 3 && has(G, 'quick')) tell(G, 'quick', log); if (hit >= 3 && has(G, 'lens') && G.hp < G.max) { G.hp++; tell(G, 'lens', log); log.push({ t: 'heal' }); } log.push({ t: 'shot', hit: hit, called: called, pay: pay, m: a.m, b: a.b });
    } else if (a.k === 'ring') {
      if (G.rings < 1) return [{ t: 'no', why: 'rings' }]; if (!inside(a.x, a.y) || RINGS.indexOf(a.r2) < 0) return [{ t: 'no', why: 'ring' }]; G.rings--; log.push({ t: 'ring', x: a.x, y: a.y, r2: a.r2 }); hit = ringHit(G, a.x, a.y, a.r2, log, 'ring'); if (has(G, 'echo')) { log.push({ t: 'ring', x: a.x, y: a.y, r2: a.r2 * 4 }); var n2 = ringHit(G, a.x, a.y, a.r2 * 4, log, 'ring'); if (n2) tell(G, 'echo', log); hit += n2; } if (hit >= 3) { G.shards += hit; G.rings++; } G.best = Math.max(G.best, hit); log.push({ t: 'shot', hit: hit, ring: true });
    } else if (a.k === 'shift') {
      if (G.boots > 0) return [{ t: 'no', why: 'boots' }]; var far = Math.abs(a.dx) + Math.abs(a.dy), tags = (a.tags || []).slice(0, 3), who = R.foes.filter(function (f) { return tags.indexOf(f.id) >= 0; }), tx = G.you.x + a.dx, ty = G.you.y + a.dy; if (far < 1 || far > 4 || a.dx !== Math.round(a.dx) || a.dy !== Math.round(a.dy)) return [{ t: 'no', why: 'far' }];
      var other = foeAt(R, tx, ty); if (!inside(tx, ty) || R.walls[key(tx, ty)] || R.pits[key(tx, ty)] || other && who.indexOf(other) < 0) return [{ t: 'no', why: 'blocked' }]; G.boots = 5; log.push({ t: 'shift', dx: a.dx, dy: a.dy, ids: who.map(function (f) { return f.id; }) }); G.you = { x: tx, y: ty }; moved = true;
      // everyone tagged moves by the same amount at the same moment; a block, a wall or someone in the way hurts
      var stay = R.foes.filter(function (f) { return who.indexOf(f) < 0; }), bad = []; who.forEach(function (f) { var x = f.x + a.dx, y = f.y + a.dy; if (!inside(x, y) || R.walls[key(x, y)] || stay.some(function (z) { return z.x === x && z.y === y; })) bad.push(f); }); for (var more = true; more;) { more = false; who.forEach(function (f) { if (bad.indexOf(f) < 0 && bad.some(function (z) { return z.x === f.x + a.dx && z.y === f.y + a.dy; })) { bad.push(f); more = true; } }); }
      who.forEach(function (f) { f.stun = 1; f.aim = null; if (bad.indexOf(f) < 0) { f.x += a.dx; f.y += a.dy; } }); who.forEach(function (f) { if (bad.indexOf(f) >= 0) hurt(G, f, log, 'bump'); else if (R.pits[key(f.x, f.y)]) { f.hp = 1; hurt(G, f, log, 'pit'); } }); grab(G, log);
    } else if (a.k === 'move') {
      if (Math.abs(a.dx) + Math.abs(a.dy) !== 1) return [{ t: 'no', why: 'step' }]; var x = G.you.x + a.dx, y = G.you.y + a.dy, f = foeAt(R, x, y);
      if (!inside(x, y)) { var s = Object.keys(SIDE).filter(function (z) { return SIDE[z].x === G.you.x && SIDE[z].y === G.you.y && SIDE[z].dx === a.dx && SIDE[z].dy === a.dy; })[0], d = s && q.doors[s]; if (!d || d.crack || !q.done) return [{ t: 'no', why: 'wall' }]; if (d.lock) { if (!G.key) return [{ t: 'no', why: 'lock' }]; d.lock = false; G.key = false; log.push({ t: 'unlock' }); } enter(G, d.to, SIDE[s].back, log); G.turn++; return log; }
      if (f) { var bx = x + a.dx, by = y + a.dy, hard = !inside(bx, by) || R.walls[key(bx, by)] || foeAt(R, bx, by); log.push({ t: 'shove', x: x, y: y, dx: a.dx, dy: a.dy }); if (has(G, 'thorn')) { tell(G, 'thorn', log); f.hp = 1; hurt(G, f, log, 'shove'); } else if (hard) { var g = foeAt(R, bx, by); hurt(G, f, log, 'shove'); if (g) hurt(G, g, log, 'shove'); } else { f.x = bx; f.y = by; f.stun = 1; f.aim = null; if (R.pits[key(bx, by)]) { f.hp = 1; hurt(G, f, log, 'pit'); } } }
      else if (R.walls[key(x, y)] || R.pits[key(x, y)]) return [{ t: 'no', why: 'wall' }]; else { G.you = { x: x, y: y }; moved = true; log.push({ t: 'step' }); grab(G, log); }
    } else if (a.k === 'buy') {
      var o = R.goods && R.goods[a.i]; if (!o || o.sold) return [{ t: 'no', why: 'buy' }]; if (G.shards < o.c) return [{ t: 'no', why: 'poor' }]; if (o.k === 'heart' && G.hp >= G.max) return [{ t: 'no', why: 'full' }]; G.shards -= o.c; if (o.k === 'heart') G.hp = Math.min(G.max, G.hp + 2); else if (o.k === 'ring') G.rings++; else { G.relics.push(o.id); o.sold = true; log.push({ t: 'relic', r: o.id }); } if (o.k !== 'relic') o.c += 4; log.push({ t: 'buy', k: o.k }); G.turn++; return log;
    } else if (a.k === 'down') {
      if (q.kind !== 'lift') return [{ t: 'no', why: 'lift' }]; G.floor = floor(G.seed, G.floor.n + 1); G.key = false; G.load = G.boots = 0; G.hp = Math.min(G.max, G.hp + 2); G.you = { x: 1, y: 4 }; fill(G, G.floor.rooms[0]); G.turn++; return [{ t: 'floor', n: G.floor.n }];
    } else if (a.k !== 'wait') return [{ t: 'no', why: 'what' }];
    G.turn++; R.turn++; if (!q.done) { foes(G, moved, log); if (R.boss) boss(G, a.k === 'fire', log); } if (a.k !== 'fire' && G.load > 0) G.load--; if (a.k !== 'shift' && G.boots > 0) G.boots--;
    if (!q.done && !R.foes.length && !R.boss) { q.done = true; if (q.key) { R.key = freeSpot(R, G.you, 5, 4); log.push({ t: 'keydrop' }); } log.push({ t: 'clear' }); }
    if (G.hp <= 0) { G.over = 'dead'; log.push({ t: 'dead' }); } return log;
  }
  function freeSpot(R, you, x, y) { var d = paths(R, you.x, you.y), b = null; Object.keys(d).forEach(function (k) { var p = k.split(',').map(Number), n = Math.abs(p[0] - x) + Math.abs(p[1] - y); if ((p[0] !== you.x || p[1] !== you.y) && (!b || n < b[2])) b = [p[0], p[1], n]; }); return b ? { x: b[0], y: b[1] } : { x: you.x, y: you.y }; }
  function enter(G, i, side, log) { var q = G.floor.rooms[i]; G.floor.at = i; q.seen = true; if (!q.R) fill(G, q); G.you = { x: SIDE[side].x, y: SIDE[side].y }; G.load = 0; G.boots = 0; if (q.doors[side].crack) q.doors[side].crack = false; if (G.lost && G.lost.floor === G.floor.n && q.kind === 'fight' && !G.lost.put) { G.lost.put = true; q.pack = true; } if (q.pack && q.R) { var s = freeSpot(q.R, G.you, 5, 4); q.R.pack = { x: s.x, y: s.y, shards: G.lost.shards, relics: G.lost.relics, rings: G.lost.rings }; q.pack = false; log.push({ t: 'packhere' }); } log.push({ t: 'enter', i: i, kind: q.kind }); }

  /* ---------- the creatures' turn. Each keeps one simple rule that can be learned ---------- */
  function foes(G, moved, log) {
    var R = room(G), Y = G.you, d = paths(R, Y.x, Y.y), at = function (f) { var v = d[key(f.x, f.y)]; return v == null ? 99 : v; };
    function sees(f) { if (f.x !== Y.x && f.y !== Y.y) return null; var dx = Math.sign(Y.x - f.x), dy = Math.sign(Y.y - f.y), x = f.x + dx, y = f.y + dy, n = 1; if (!dx && !dy) return null; while (x !== Y.x || y !== Y.y) { if (R.walls[key(x, y)] || foeAt(R, x, y) || n > 7) return null; x += dx; y += dy; n++; } return [dx, dy]; }
    function closer(f, away) { var opt = STEP.map(function (s) { return [f.x + s[0], f.y + s[1]]; }).filter(function (p) { var v = d[key(p[0], p[1])]; return v != null && (away ? v > at(f) : v < at(f)) && !foeAt(R, p[0], p[1]) && (p[0] !== Y.x || p[1] !== Y.y); }); if (opt.length) { var o = opt[(R.turn + f.id) % opt.length]; f.x = o[0]; f.y = o[1]; return true; } return false; }
    R.foes.slice().sort(function (a, b) { return at(a) - at(b) || a.id - b.id; }).forEach(function (f) {
      if (R.foes.indexOf(f) < 0 || G.hp <= 0) return; if (f.stun) { f.stun = 0; return; }
      if (f.k === 'archer') {
        if (f.aim) { var x = f.x + f.aim[0], y = f.y + f.aim[1], path = [], v = f.aim; f.aim = null; log.push({ t: 'arrow', x: f.x, y: f.y, path: path }); while (inside(x, y) && !R.walls[key(x, y)]) { path.push([x, y]); var g = foeAt(R, x, y); if (g) { hurt(G, g, log, 'arrow'); break; } if (x === Y.x && y === Y.y) { ouch(G, 1, 'archer', log); break; } x += v[0]; y += v[1]; } return; }
        var s = sees(f); if (s) { f.aim = s; log.push({ t: 'aim', id: f.id }); return; } if (at(f) > 2) closer(f); return;
      }
      if (f.k === 'statue' && !moved) return; if (f.k === 'lamp' && (R.turn + f.id) % 2) return;
      if (f.k === 'moth') { var hops = HOP.map(function (h) { return [f.x + h[0], f.y + h[1]]; }); if (hops.some(function (p) { return p[0] === Y.x && p[1] === Y.y; })) { ouch(G, 1, 'moth', log); return; } hops = hops.filter(function (p) { return inside(p[0], p[1]) && !R.walls[key(p[0], p[1])] && !R.pits[key(p[0], p[1])] && !foeAt(R, p[0], p[1]); }).sort(function (p, q) { var a = Math.abs(p[0] - Y.x) + Math.abs(p[1] - Y.y), b = Math.abs(q[0] - Y.x) + Math.abs(q[1] - Y.y); return a - b || p[0] - q[0] || p[1] - q[1]; }); if (hops.length) { f.x = hops[0][0]; f.y = hops[0][1]; } return; }
      if (f.k === 'thief' && f.loot != null) { if (!closer(f, true)) { var edge = f.x === 0 || f.y === 0 || f.x === W - 1 || f.y === H - 1; if (edge) { R.foes.splice(R.foes.indexOf(f), 1); log.push({ t: 'gone', id: f.id, x: f.x, y: f.y, n: f.loot }); } } return; }
      if (Math.abs(f.x - Y.x) + Math.abs(f.y - Y.y) === 1) { if (f.k === 'thief') { f.loot = Math.min(G.shards, 3 + G.floor.n * 2); G.shards -= f.loot; if (f.loot) log.push({ t: 'steal', id: f.id, n: f.loot }); } else ouch(G, 1, f.k, log); return; } closer(f);
    });
  }

  /* ---------- the last room: two hearts slide up and down at steady rates, and move before your shot arrives ---------- */
  var RATES = [[1, 2], [2, 1], [1, -1]];
  function bossRoom(seed) { var r = rng(mixed(seed, 9, 9)), R = { walls: {}, pits: {}, foes: [], pots: [], turn: 0, boss: { hp: 3, hearts: [{ x: 4, y: 2, v: 1 }, { x: 8, y: 6, v: 2 }], row: null, next: 100 } }; if (r() < .5) { R.boss.hearts[0].y = 6; R.boss.hearts[1].y = 2; } setRates(R.boss); return R; }
  function setRates(B) { var q = RATES[3 - B.hp] || RATES[0]; B.hearts.forEach(function (h, i) { h.v = q[i]; h.y = Math.round(h.y); }); if ((B.hearts[0].y + B.hearts[1].y) % 2 && B.hp === 1) B.hearts[1].y += B.hearts[1].y < 8 ? 1 : -1; }
  function heartNext(h) { var y = h.y + h.v, v = h.v; if (y > 8) { y = 16 - y; v = -v; } if (y < 0) { y = -y; v = -v; } return { x: h.x, y: y, v: v }; }
  function heartsMove(R) { R.boss.hearts = R.boss.hearts.map(heartNext); }
  function bossHit(G, m, b, log) { var R = room(G), B = R.boss, n = B.hearts.filter(function (h) { return near(m * h.x + b, h.y); }).length; if (n < 2) { if (n) log.push({ t: 'half' }); return 0; } B.hp--; log.push({ t: 'bosscrack', hp: B.hp }); if (B.hp <= 0) { R.boss = null; R.foes = []; G.floor.rooms[G.floor.at].done = true; G.over = 'won'; log.push({ t: 'won' }); } else setRates(B); return 3; }
  // the line that will crack him if fired now, or null
  function bossLine(R) { var h = R.boss.hearts.map(heartNext), m = (h[1].y - h[0].y) / (h[1].x - h[0].x), b = h[0].y - m * h[0].x; return MS.some(function (q) { return near(q, m); }) && near(b, Math.round(b)) && b >= B0 && b <= B1 ? { m: m, b: Math.round(b) } : null; }
  function boss(G, fired, log) {
    var R = room(G), B = R.boss; if (!B || G.over) return; if (!fired) heartsMove(R);
    if (B.row != null) { log.push({ t: 'sweep', y: B.row }); if (G.you.y === B.row) ouch(G, 1, 'boss', log); B.row = null; } else if (R.turn % 3 === 0) { B.row = G.you.y; log.push({ t: 'warn', y: B.row }); }
    if (R.turn % 6 === 2 && R.foes.length < 3) { var s = [[10, 8], [10, 0], [6, 8], [6, 0]].filter(function (p) { return !foeAt(R, p[0], p[1]) && Math.abs(p[0] - G.you.x) + Math.abs(p[1] - G.you.y) > 3; })[R.turn % 4 % 4] || null; if (s) { R.foes.push(foe(B.next++, s[0], s[1], R.turn % 12 === 2 ? 'beetle' : 'moth')); log.push({ t: 'born', x: s[0], y: s[1] }); } }
  }
  var API = { W: W, H: H, MS: MS, B0: B0, B1: B1, RINGS: RINGS, LAST: LAST, TUNE: TUNE, SIDE: SIDE, RELICS: RELICS, HOP: HOP, game: game, act: act, room: room, floor: floor, fight: fight, reach: reach, onLine: onLine, best: best, paths: paths, roomPaths: roomPaths, heartNext: heartNext, bossRoom: bossRoom, bossLine: bossLine, key: key, mixed: mixed };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; root.MORE_RULES = API;
})(typeof window !== 'undefined' ? window : globalThis);
