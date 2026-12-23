/* Dustball: the rules, with no page, 3D or network code, so they run in the browser and in Node (tests).
   A play is a few small entries e: p the pitch { type, x, y, q, star }, s the swing (null, or { dt, x, y, star, g }: g is
   the pitch the batter guessed was coming, if any), c the
   catch (ms early or late, or null for no try), h the batter's hustle to the base (0 to 1), t the fielder's quick throw (ms early
   or late, or null), go (true to try for one more base) and d (how the duel at the base ended,
   from duel.js). L.play(state, e) works out what they lead to, or says which entry it needs next, so every device that has
   the same entries sees the same play.
   Teams are five a side. A player is { k: roster key, g: { bat, boots, glove, arm } } with gear levels 0 to 3. Characters
   differ only in looks; gear is the only strength, and each piece helps in the field and in a duel.
   Space: metres. Home plate is 0,0,0; the pitcher is towards -z; first base is towards +x; y is up.
   Zone units: x and y from -1 to 1 across the hitting zone, 0,0 its middle (x grows towards first base, y up).
   dt: ms between the bat reaching the plate and the ball reaching it; negative is early. */
(function (root) {
  'use strict';
  var L = {};

  /* ---------- every tunable number ---------- */
  var R = L.RULES = {
    STRIKES: 3, OUTS: 3, RUN_CAP: 5, SIDE: 5,
    ZONE: { w: 0.5, h: 0.55, y: 1.05 },   // half width, half height, middle height
    MOUND: 17, RELEASE: { x: -0.45, y: 1.9, z: -15.6 },
    BASE: 22, FENCE: 74, FENCE_CF: 82, WALL: 2.6,
    BAT_MS: 60,                            // from the key to the bat reaching the plate
    WINDOW: 170,                           // ms early or late that still touches the ball
    PERFECT: 38,
    SWEET: 0.2, PURE: 30,                  // a perfect hit: this close to the middle of the circle (zone units), within this many ms
    CIRCLE: 0.88, CIRCLE_STAR: 1.1,        // the bat circle's radius in zone units: normal, and for a star swing
    FOUL: 45,                              // degrees either side of straight ahead
    G: 12, DRAG: 0.0042,
    RUN: 6.9, RUN_START: 0.35, FIELD: 6, REACT: 0.35, REACH: 1.2, THROW: 28, RELEASE_S: 0.6,
    CATCH_MS: 190, DROP_S: 1.1,            // how far off a catch can be pressed; the time a dropped ball costs
    CLOSE: 0.38, SAFE: 0.35, DARE: 1.6,    // s: a throw this close is a duel; a clear lead; the longest odds worth offering
    DUELS: 2, ROB: 4,                    // duels in a half; how far over the wall a leap can reach
    GUESS: [0.8, 1, 1.25],                 // the bat circle after a wrong guess, no guess and a right one
    TIRED: 0.07, TIRED_MAX: 3,             // the same pitch again: this much slower each time
    HOT: 3, HOT_CIRCLE: 1.12,              // hits in a row that set a side on fire, and what that does to the circle
    SNAP: 55,                              // ms: a perfect catch, which also gets a runner who had set off
    BULL: 7, BULL_MAX: 32,                 // degrees: how near the gold ring over the fence a home run must pass; how far round it can be
    HUSTLE: 0.24, QUICK: 0.3, QUICK_MS: [55, 245], // s: the most a sprint saves the runner and a quick throw saves the fielder; ms: a perfect press, and one that is no use
    COLD: { r: 0.5, k: 0.75, v: 0.93 },    // a batter's cold spot: its size (zone units), and what it does to the circle and to the hit
    MOON_MS: 45, SKID: 1.1,                // a moonball must be caught this exactly; how much later (s) fielders set off for a skidder
    RALLY: 3,                              // runs behind at the last chance that fill the stars
    REST: 0.35, HYPE: 3                    // energy back each half; the most stars
  };
  // ms: flight time; bx, by: how far the ball swerves on the way, in zone units (it seems to be heading for the target
  // minus this, then moves); q: how much a poor release takes away
  L.PITCHES = {
    fast: { name: 'Fast', ms: 800, bx: 0, by: 0.1 },
    slow: { name: 'Slow', ms: 1220, bx: 0.1, by: -0.45 },
    curve: { name: 'Curve', ms: 1010, bx: 1.05, by: -0.75 },
    // star pitches: one star each
    comet: { name: 'Comet', ms: 590, bx: 0, by: 0.1, star: true },
    zigzag: { name: 'Zigzag', ms: 1080, bx: 0, by: -0.2, star: true, zig: 1.5 },
    ghost: { name: 'Ghost', ms: 980, bx: 0.3, by: -0.3, star: true },
    freeze: { name: 'Freeze', ms: 1300, bx: 0, by: 0, star: true, stall: true }
  };
  L.STARS = ['comet', 'zigzag', 'ghost', 'freeze'];
  L.starPitch = function (key) { var h = 0, i; for (i = 0; i < key.length; i++) h += key.charCodeAt(i); return L.STARS[h % 4]; }; // each character has their own
  L.TYPES = ['fast', 'slow', 'curve'];
  // star swings: each character has their own, all worth about the same
  L.SWINGS = { rocket: { name: 'Rocket', tip: 'Hits much further' }, moon: { name: 'Moonball', tip: 'Sky high and hard to catch' }, skid: { name: 'Skidder', tip: 'Low and too quick to field' } };
  var OWN = { moon: ['kes', 'pip', 'bob', 'juno', 'nova'], skid: ['tansy', 'vee', 'moss', 'dusty', 'tex'] };
  L.starSwing = function (key) { return OWN.moon.indexOf(key) >= 0 ? 'moon' : OWN.skid.indexOf(key) >= 0 ? 'skid' : 'rocket'; };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function r3(v) { return Math.round(v * 1000) / 1000; }
  function rad(d) { return d * Math.PI / 180; }
  // mulberry32
  L.rng = function (seed) {
    var a = seed >>> 0;
    return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  L.mixSeed = function (a, b) { var h = (a >>> 0) ^ Math.imul((b | 0) + 1, 0x9E3779B1); h = Math.imul(h ^ (h >>> 16), 0x7FEB352D); return (h ^ (h >>> 15)) >>> 0; };
  function gauss(r) { return (r() + r() + r() + r() - 2) * 1.73; } // close to a normal draw, mean 0, spread 1

  /* ---------- the pitch ---------- */
  /* The entry as thrown: a poor release (q near 0) is slower, swerves less and drifts to the middle, where it is easy to hit.
     speed: the teacher's setting, 1 normal, above 1 slower; arm: the pitcher's gear; again: how many times in
     a row this pitch has just been thrown (a tired pitch is slower). Returns { type, ms, x, y, bx, by }. */
  L.thrown = function (p, speed, arm, again) {
    var T = L.PITCHES[p.type] || L.PITCHES.fast, q = clamp(p.q == null ? 1 : p.q, 0, 1), side = p.x > 0 ? 1 : -1;
    return { type: p.type, ms: Math.round(T.ms * (1 + 0.16 * (1 - q)) * (speed || 1) * (1 - 0.03 * (arm || 0)) * (1 + R.TIRED * Math.min(R.TIRED_MAX, again || 0))), x: r3(clamp(p.x, -1, 1) * lerp(0.35, 1, q)), y: r3(clamp(p.y, -1, 1) * lerp(0.35, 1, q)),
      bx: r3(T.bx * side * lerp(0.3, 1, q)), by: r3(T.by * lerp(0.3, 1, q)) };
  };
  L.zoneToWorld = function (x, y) { return { x: x * R.ZONE.w, y: R.ZONE.y + y * R.ZONE.h, z: 0 }; };
  /* Where the ball is at u (0 leaving the hand, 1 at the plate, a little past 1 when nobody hits it). */
  L.ballAt = function (t, u) {
    var T = L.PITCHES[t.type] || {}, a = R.RELEASE;
    // a freeze pitch almost stops halfway, then rushes in
    if (T.stall && u < 1) u = u < 0.35 ? u * 1.5 : u < 0.7 ? 0.525 + (u - 0.35) * 0.18 : 0.588 + (u - 0.7) * 1.3734;
    var k = u * u * u - 1, z = T.zig ? T.zig * Math.sin(u * 15.708) * (1 - u) * 2 : 0, end = L.zoneToWorld(t.x + t.bx * k + z, t.y + t.by * k), arc = 0.9 * (t.ms / 1000) * (t.ms / 1000);
    return { x: lerp(a.x, end.x, u), y: Math.max(0.06, lerp(a.y, end.y, u) + arc * 4 * 0.42 * u * (1 - u)), z: lerp(a.z, 0, u) };
  };
  // where the pitch seems to be going at u, in zone units: the aim ring follows this, so a swerve shows late
  L.seemsAt = function (t, u) { var k = u * u * u - 1; return { x: t.x + t.bx * k, y: t.y + t.by * k }; };

  /* ---------- the swing ---------- */
  // did the guess come off? 1 yes, -1 no, 0 no guess (or a star pitch, which nobody could guess)
  L.guessed = function (type, g) { return !g || (L.PITCHES[type] || {}).star ? 0 : g === type ? 1 : -1; };
  L.circle = function (star, guess, hot, cold) { return (star ? R.CIRCLE_STAR : R.CIRCLE) * R.GUESS[(guess || 0) + 1] * (hot ? R.HOT_CIRCLE : 1) * (cold ? R.COLD.k : 1); };
  // the corner this batter finds hard: a new one each time they come up
  L.cold = function (seed, side, up) { var r = L.rng(L.mixSeed(seed, 7000 + side * 500 + up)), k = Math.floor(r() * 4); return { x: k % 2 ? 0.62 : -0.62, y: k < 2 ? 0.55 : -0.55 }; };
  L.inCold = function (c, x, y) { return (x - c.x) * (x - c.x) + (y - c.y) * (y - c.y) <= R.COLD.r * R.COLD.r; };
  // how good a quick throw was, 0 to 1
  L.quick = function (ms) { return ms == null ? 0 : clamp(1 - (Math.abs(ms) - R.QUICK_MS[0]) / (R.QUICK_MS[1] - R.QUICK_MS[0]), 0, 1); };
  L.timing = function (dt) {
    var a = Math.abs(dt);
    if (a <= R.PERFECT) return 'Perfect!';
    var how = a <= 75 ? 'Just ' : a <= R.WINDOW ? 'A bit ' : 'Too ';
    return how + (dt < 0 ? 'early' : 'late');
  };
  /* The words after a swing that touched the ball: a perfect hit needs the timing and the aim. s.y below the ball's is under it. */
  L.perfect = function (t, s) { var x = t.x - s.x, y = t.y - s.y; return Math.abs(s.dt) <= R.PURE && x * x + y * y <= R.SWEET * R.SWEET; };
  L.verdict = function (t, s) {
    if (L.perfect(t, s)) return 'Perfect hit!';
    if (Math.abs(s.dt) > R.PERFECT) return L.timing(s.dt);
    var x = t.x - s.x, y = t.y - s.y; if (x * x + y * y <= R.SWEET * R.SWEET) return s.dt < 0 ? 'Just early' : 'Just late';
    return 'Good timing, ' + (Math.abs(y) >= Math.abs(x) ? y > 0 ? 'a bit under it' : 'a bit over it' : 'a bit wide');
  };
  /* { kind: 'miss' | 'foul' | 'hit', why, speed, loft, spray }. spray: degrees, negative is left. */
  // cold: the pitch found the batter's cold spot; kind: their star swing
  L.contact = function (t, s, r, bat, hot, cold, kind) {
    var dx = t.x - s.x, dy = t.y - s.y, d = Math.sqrt(dx * dx + dy * dy), c = L.circle(s.star, L.guessed(t.type, s.g), hot, cold);
    if (Math.abs(s.dt) > R.WINDOW) return { kind: 'miss', why: 'time' };
    if (d > c) return { kind: 'miss', why: dy > c * 0.7 ? 'under' : dy < -c * 0.7 ? 'over' : 'aim' };
    var qt = 1 - Math.max(0, Math.abs(s.dt) - R.PERFECT * 0.6) / R.WINDOW, qd = 1 - Math.max(0, d - 0.12) / c;
    var q = clamp(0.5 * qt + 0.5 * qd, 0, 1), sweet = clamp((q - 0.72) / 0.28, 0, 1); // sweet: how close to a perfect hit; power comes from that alone
    // early pulls it left, late pushes it right; the last sliver of the window goes foul
    var spray = s.dt / R.WINDOW * 56 + gauss(r) * 3.5;
    // the ball above the middle of the bat goes up, below it goes down
    var loft = 12 + sweet * 10 + dy / c * 40 + gauss(r) * 4;
    var speed = (lerp(17, 42, Math.pow(q, 1.25)) + (s.star ? 6 * q : sweet * 4)) * (1 + 0.03 * (bat || 0)) * (hot ? 1.05 : 1) * (cold ? R.COLD.v : 1);
    kind = s.star ? kind || 'rocket' : null;
    if (kind === 'rocket') loft = Math.max(loft, 16);
    if (loft > 50) speed *= 0.85;
    if (kind === 'moon') { loft = 57 + gauss(r) * 2.5; speed = lerp(27, 37, q) * (1 + 0.03 * (bat || 0)); spray *= 0.8; }
    else if (kind === 'skid') { loft = 1 + gauss(r) * 1.5; speed = lerp(26, 40, q) * (1 + 0.03 * (bat || 0)); }
    if (kind !== 'moon' && kind !== 'skid' && L.perfect(t, s)) { loft = 22.5 + r() * 5; speed = Math.max(speed, 46); } // a perfect hit always has the legs to leave the park
    loft = clamp(loft, -14, 72);
    return { kind: Math.abs(spray) > R.FOUL ? 'foul' : 'hit', speed: r3(speed), loft: r3(loft), spray: r3(spray), q: r3(q), star: kind };
  };

  /* ---------- the ball in the air ---------- */
  L.fenceAt = function (deg) { var c = Math.cos(rad(deg) * 2); return lerp(R.FENCE, R.FENCE_CF, Math.max(0, c)); };
  /* The path of a hit: points every 1/60 s as [x, y, z], where it first lands, and whether it clears the fence. */
  L.flight = function (c) {
    var dt = 1 / 60, a = rad(c.spray), b = rad(c.loft), vh = c.speed * Math.cos(b), v = { x: vh * Math.sin(a), y: c.speed * Math.sin(b), z: -vh * Math.cos(a) };
    var p = { x: 0, y: R.ZONE.y, z: 0 }, pts = [[0, p.y, 0]], land = -1, over = -1, i, wall = L.fenceAt(c.spray), hit = false, skid = c.star === 'skid', roll = skid ? 0.92 : 0.72, skim = skid ? 0.992 : 0.982; // a skidder keeps its speed along the grass
    for (i = 1; i < 60 * 9; i++) {
      var sp = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z), k = land < 0 ? R.DRAG * sp * dt : 0;
      v.x -= v.x * k; v.y -= v.y * k + R.G * dt; v.z -= v.z * k;
      p.x += v.x * dt; p.y += v.y * dt; p.z += v.z * dt;
      if (p.y < 0.1) {
        p.y = 0.1; if (land < 0) land = i;
        if (Math.abs(v.y) > 2) { v.y = -v.y * 0.42; v.x *= roll; v.z *= roll; } else { v.y = 0; v.x *= skim; v.z *= skim; }
      }
      var dist = Math.sqrt(p.x * p.x + p.z * p.z);
      if (over < 0 && !hit && dist >= wall) {
        if (land < 0 && p.y > R.WALL) over = i;
        else if (c.kind !== 'foul') { hit = true; v.x *= -0.25; v.z *= -0.25; p.x *= (wall - 0.3) / dist; p.z *= (wall - 0.3) / dist; }
      }
      pts.push([r3(p.x), r3(p.y), r3(p.z)]);
      if (over >= 0 && (p.y <= 0.1 || i > over + 150)) break;
      if (land >= 0 && Math.abs(v.x) + Math.abs(v.z) < 0.6) break;
    }
    var at = pts[land < 0 ? pts.length - 1 : land];
    return { pts: pts, land: land < 0 ? pts.length - 1 : land, over: over, carry: Math.round(Math.sqrt(at[0] * at[0] + at[2] * at[2])) };
  };

  // the gold ring over the fence: a new place for every batter
  L.bull = function (seed, side, up) { return Math.round((L.rng(L.mixSeed(seed, 9000 + side * 500 + up))() * 2 - 1) * R.BULL_MAX); };

  /* ---------- the field ---------- */
  var s45 = Math.SQRT1_2 * R.BASE;
  L.BASES = [[0, 0], [s45, -s45], [0, -2 * s45], [-s45, -s45]];           // home, first, second, third: [x, z]
  L.BASE_NAMES = ['home', 'first', 'second', 'third'];
  L.FIELD = [{ x: 0, z: -R.MOUND }, { x: 12, z: -24 }, { x: -12, z: -24 }, { x: -20, z: -53 }, { x: 20, z: -53 }]; // the pitcher, two in, two out
  function dist(ax, az, bx, bz) { return Math.sqrt((ax - bx) * (ax - bx) + (az - bz) * (az - bz)); }
  /* Who gets to the ball first: { who, i (point in the path), t (s), air (before it bounces) }. gear: each fielder's glove level; late: s before they set off. */
  L.fielder = function (f, glove, late) {
    var i, k, best = null;
    glove = glove || [];
    for (i = 6; i < f.pts.length && !best; i++) {
      var p = f.pts[i], t = i / 60, slack = 0; if (p[1] > 2.5) continue;
      for (k = 0; k < R.SIDE; k++) {
        var F = L.FIELD[k], spare = R.FIELD * Math.max(0, t - (k ? R.REACT : 0.75) - (late || 0)) + R.REACH + 0.4 * (glove[k] || 0) - dist(F.x, F.z, p[0], p[2]);
        if (spare >= 0 && (!best || spare > slack)) { best = { who: k, i: i, t: t, air: i <= f.land }; slack = spare; }
      }
    }
    if (best) return best;
    var e = f.pts[f.pts.length - 1], w = 0, d = 1e9;
    for (k = 0; k < R.SIDE; k++) { var x = dist(L.FIELD[k].x, L.FIELD[k].z, e[0], e[2]); if (x < d) { d = x; w = k; } }
    return { who: w, i: f.pts.length - 1, t: Math.max(f.pts.length / 60, R.REACT + (late || 0) + d / R.FIELD), air: false };
  };
  // who takes the throw at a base (0 home, 1, 2, 3) when `who` has the ball
  L.cover = function (base, who) { var order = [[0, 2, 1], [1, 0, 2], [who === 2 ? 1 : 2, 0, 1], [2, 0, 1]][base % 4]; return order[0] === who ? order[1] : order[0]; };
  L.runTime = function (bases, boots) { return R.RUN_START + bases * R.BASE / (R.RUN * (1 + 0.035 * (boots || 0))); };
  L.throwTime = function (f, g, base, arm) {
    var p = f.pts[g.i], b = L.BASES[base % 4], d = dist(p[0], p[2], b[0], b[1]);
    // close enough to carry it there, or throw
    return g.t + (g.drop || 0) + Math.min(d / R.FIELD, R.RELEASE_S + d / (R.THROW * (1 + 0.05 * (arm || 0))));
  };

  /* ---------- the game ---------- */
  L.GEAR = ['bat', 'boots', 'glove', 'arm'];
  L.player = function (k, g) { var o = {}; L.GEAR.forEach(function (n) { o[n] = clamp(((g || {})[n] | 0), 0, 3); }); return { k: k, g: o }; };
  /* bat: 0 bats first (the top half), 1 bats second. on: the line-up place + 1 of the runner on first, second and third.
     teams: [{ name, players: [five] }, ...]. o.duels: how many in a half (0: none). */
  L.newGame = function (o) {
    o = o || {};
    var plain = { name: '', players: ['kes', 'tansy', 'pip', 'bea', 'vee'].map(function (k) { return L.player(k); }) };
    return { seed: (o.seed || 1) >>> 0, innings: o.innings || 1, cap: o.cap == null ? R.RUN_CAP : o.cap, speed: o.speed || 1, duels: o.duels == null ? R.DUELS : o.duels,
      teams: o.teams || [plain, plain], n: 0, inning: 1, bat: 0, strikes: 0, outs: 0, on: [0, 0, 0], runs: [0, 0], half: 0, halfDuels: 0, line: [[], []],
      at: [0, 0], energy: [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1]], hype: [1, 1], hits: [0, 0], hrs: [0, 0], far: [0, 0], up: [0, 0], ks: [0, 0], won: [0, 0], catches: [0, 0], hot: [0, 0], bulls: [0, 0], last: [null, null], again: [0, 0], rally: -1, sudden: false, over: false, winner: null };
  };
  function copy(v) { return JSON.parse(JSON.stringify(v)); }
  L.batter = function (s) { return s.teams[s.bat].players[s.at[s.bat]]; };
  L.onFire = function (s, side) { return s.hot[side] >= R.HOT; };
  // how tired `type` would be if this side threw it now
  L.tired = function (s, side, type) { return s.last[side] === type ? s.again[side] + 1 : 0; };
  L.coldAt = function (s) { return L.cold(s.seed, s.bat, s.up[s.bat]); };
  L.bullAt = function (s) { return L.bull(s.seed, s.bat, s.up[s.bat]); };
  function gear(p) { return (p && p.g) || {}; }
  function settle(s) {
    var last = s.inning >= s.innings && s.bat === 1;
    // the side batting last has already won: no need to play on
    if (last && s.runs[1] > s.runs[0]) { s.line[1][s.inning - 1] = s.half; s.over = true; s.winner = 1; return 'over'; }
    if (s.outs < R.OUTS && !(s.cap && s.half >= s.cap)) return null;
    s.line[s.bat][s.inning - 1] = s.half;
    // level at the end: one last duel between the two captains, everybody rested (unless duels are off)
    if (last && s.runs[0] === s.runs[1] && s.duels > 0) { s.sudden = true; s.energy = [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1]]; return 'sudden'; }
    if (last) { s.over = true; s.winner = s.runs[0] === s.runs[1] ? null : s.runs[0] > s.runs[1] ? 0 : 1; return 'over'; }
    if (s.bat === 1) { s.bat = 0; s.inning++; } else s.bat = 1;
    s.outs = s.strikes = s.half = s.halfDuels = 0; s.on = [0, 0, 0]; s.hot = [0, 0]; s.last = [null, null]; s.again = [0, 0]; s.rally = -1;
    // well behind with one chance left: the stars fill up
    if (s.inning >= s.innings && s.runs[1 - s.bat] - s.runs[s.bat] >= R.RALLY) { s.hype[s.bat] = R.HYPE; s.rally = s.bat; }
    s.energy = s.energy.map(function (t) { return t.map(function (e) { return Math.min(1, r3(e + R.REST)); }); });
    return 'swap';
  }
  function star(s, side) { s.hype[side] = Math.min(R.HYPE, s.hype[side] + 1); }

  /* The runners after everyone goes up n bases. skip: the starting base of a runner who is out (0 is the batter).
     → { moves: [{ p: line-up place, from, to (4 is home), out }], on, runs } */
  function advance(s, n, skip) {
    var me = s.at[s.bat], on = [0, 0, 0], moves = [], runs = 0, b;
    for (b = 3; b >= 0; b--) {
      var p = b ? s.on[b - 1] - 1 : me; if (p < 0) continue;
      var to = Math.min(4, b + n), out = skip === b;
      moves.push({ p: p, from: b, to: to, out: out });
      if (out) continue;
      if (to === 4) runs++; else on[to - 1] = p + 1;
    }
    return { moves: moves, on: on, runs: runs };
  }

  /* One pitch, from the entries so far. Either { need, out } (need: 'c' the catch, 'go' the dare, 'd' the duel) or
     { state, out }. out, for the screen:
     { kind: 'take' | 'miss' | 'foul' | 'homer' | 'catch' | 'ground' | 'hit' | 'robbed', t (the pitch as thrown), c (contact), f (flight),
       g (who fielded it, .drop), base (where the throw goes), cover, throwT, runT, moves, runs, strikeout, duel (see below), dare, went, guess (-1, 0, 1), fire (the
       side was on fire), lit (this hit set it on fire), bull (through the gold ring), snap (a perfect catch), twin (the runner it also got: { p, from }),
       hustle, quick (0 to 1: how well each side did on a ball on the ground), cold (it found the cold spot), end: null | 'swap' | 'sudden' | 'over' }
     A game that is level at the end is `sudden`: the next play is only a duel (d), and it decides the game.
     duel: { base (0 home ... 3, 'wall', or 'win' for the last duel), runner (line-up place), from, fielder, lead (s: how far the ball beat the runner; negative: the runner was first) } */
  L.play = function (state, e) {
    if (state.sudden) {
      var z = copy(state), w0 = { kind: 'sudden', runs: 0, moves: [], end: 'over', batter: 0, duel: { base: 'win', runner: 0, from: 0, fielder: 0, lead: 0 } };
      if (e.d === undefined) return { need: 'd', out: w0 };
      w0.duel.safe = !!e.d.safe; z.n++; z.sudden = false; z.over = z.golden = true; z.winner = e.d.safe ? z.bat : 1 - z.bat; z.won[z.winner]++; return { state: z, out: w0 };
    }
    var s = copy(state), b = s.bat, o = 1 - b, me = L.batter(s), them = s.teams[o].players, r = L.rng(L.mixSeed(s.seed, s.n));
    var again = L.tired(s, o, e.p.type), t = L.thrown(e.p, s.speed, gear(them[0]).arm, again), fire = L.onFire(s, b), out = { fire: fire, guess: e.s ? L.guessed(e.p.type, e.s.g) : 0, t: t, runs: 0, moves: [], strikeout: false, end: null, batter: s.at[b] };
    s.n++; s.last[o] = e.p.type; s.again[o] = again;
    if (e.p.star && s.hype[o] > 0) s.hype[o]--;
    if (e.s && e.s.star && s.hype[b] > 0) s.hype[b]--;
    out.cold = L.inCold(L.coldAt(state), t.x, t.y);
    var c = out.c = e.s ? L.contact(t, e.s, r, gear(me).bat, fire, out.cold, L.starSwing(me.k)) : null;
    function done(kind, move) {
      out.kind = kind;
      // three hits in a row light the side up; any out puts it out
      if (kind === 'homer' || kind === 'hit' && s.outs === state.outs) { s.hot[b]++; out.lit = s.hot[b] === R.HOT; } else if (s.outs > state.outs) s.hot[b] = 0;
      if (move) {
        out.moves = move.moves;
        if (s.outs < R.OUTS) { s.on = move.on; out.runs = move.runs; s.runs[b] += move.runs; s.half += move.runs; }
      }
      if (kind !== 'take' && kind !== 'miss' && kind !== 'foul' || out.strikeout) { s.strikes = 0; s.up[b]++; s.at[b] = (s.at[b] + 1) % R.SIDE; }
      out.end = settle(s);
      return { state: s, out: out };
    }
    if (!c || c.kind !== 'hit') {
      if (c && c.kind === 'foul') out.f = L.flight(c);
      s.strikes++;
      if (s.strikes >= R.STRIKES) { out.strikeout = true; s.outs++; s.ks[o]++; star(s, o); }
      return done(c ? c.kind : 'take');
    }
    if (Math.abs(e.s.dt) <= R.PERFECT) star(s, b);
    var f = out.f = L.flight(c); s.far[b] = Math.max(s.far[b], f.carry);
    function duel(d, lost, won) { // lost: the runner is out; won: the runner is safe
      out.duel = d;
      if (e.d === undefined) return { need: 'd', out: out };
      s.halfDuels++; d.safe = !!e.d.safe;
      if (e.d.hp) { s.energy[b][d.runner] = r3(clamp(e.d.hp[0], 0, 1)); s.energy[o][d.fielder] = r3(clamp(e.d.hp[1], 0, 1)); }
      star(s, d.safe ? b : o); s.won[d.safe ? b : o]++;
      return d.safe ? won() : lost();
    }
    var canDuel = s.halfDuels < s.duels;

    if (f.over >= 0) {
      var w = f.pts[f.over], near = w[0] < 0 ? 3 : 4, home = function () { s.hits[b]++; s.hrs[b]++; if (Math.abs(c.spray - L.bullAt(state)) <= R.BULL) { out.bull = true; s.bulls[b]++; star(s, b); } return done('homer', advance(s, 4)); };
      // only just over: an outfielder may leap for it
      if (canDuel && w[1] < R.WALL + R.ROB && dist(L.FIELD[near].x, L.FIELD[near].z, w[0], w[2]) < R.FIELD * f.over / 60 + 6) {
        out.g = { who: near, i: f.over, t: f.over / 60, air: true };
        return duel({ base: 'wall', runner: s.at[b], from: 0, fielder: near, lead: 0 }, function () { s.outs++; s.catches[o]++; return done('robbed', null); }, home);
      }
      return home();
    }
    var g = out.g = L.fielder(f, them.map(function (p) { return gear(p).glove; }), c.star === 'skid' ? R.SKID : 0), arm = gear(them[g.who]).arm, boots = gear(me).boots;
    if (g.air) {
      if (e.c === undefined) return { need: 'c', out: out };
      if (e.c !== null && Math.abs(e.c) <= (c.star === 'moon' ? R.MOON_MS : R.CATCH_MS) + 25 * (gear(them[g.who]).glove || 0)) {
        s.outs++; s.catches[o]++; star(s, o);
        // a perfect catch: the runner nearest home is caught off the base too
        if (Math.abs(e.c) <= R.SNAP) { out.snap = true; for (var q = 3; q >= 1; q--) if (s.on[q - 1] && s.outs < R.OUTS) { out.twin = { p: s.on[q - 1] - 1, from: q }; s.on[q - 1] = 0; s.outs++; break; } }
        return done('catch', null);
      }
      g.drop = R.DROP_S; g.air = false;
    } else { // on the ground: the batter sprints, the fielder tries for a quick throw
      if (e.h === undefined) return { need: 'h', out: out };
      if (e.t === undefined) return { need: 't', out: out };
      out.hustle = clamp(+e.h || 0, 0, 1); out.quick = L.quick(e.t);
    }
    var hus = R.HUSTLE * (out.hustle || 0), qk = R.QUICK * (out.quick || 0);
    function lead(base, n, bt) { return L.runTime(n, bt) - hus - L.throwTime(f, g, base, arm) + qk; } // s the ball is ahead of the runner
    var first = lead(1, 1, boots);
    out.base = 1; out.cover = L.cover(1, g.who); out.throwT = L.throwTime(f, g, 1, arm) - qk; out.runT = L.runTime(1, boots) - hus;
    function groundOut() { s.outs++; return done('ground', advance(s, 1, 0)); }
    function safe(n) { s.hits[b]++; out.bases = n; return done('hit', advance(s, n)); }
    if (Math.abs(first) <= R.CLOSE && canDuel) return duel({ base: 1, runner: s.at[b], from: 0, fielder: out.cover, lead: r3(first) }, groundOut, function () { return safe(1); });
    if (first > 0) return groundOut();
    var n = 1; while (n < 3 && lead(n + 1, n + 1, boots) < -R.SAFE) n++;
    // one more base? The throw goes home if that would score somebody, otherwise after the batter
    var dare = null, i;
    if (canDuel && n < 3) {
      for (i = 3; i >= 1 && !dare; i--) if (s.on[i - 1] && i + n + 1 === 4) {
        var hl = lead(0, n + 1, gear(s.teams[b].players[s.on[i - 1] - 1]).boots);
        if (hl > -R.SAFE && hl < R.DARE) dare = { base: 0, runner: s.on[i - 1] - 1, from: i, lead: r3(hl) };
      }
      var bl = lead(n + 1, n + 1, boots);
      if (!dare && bl < R.DARE) dare = { base: n + 1, runner: s.at[b], from: 0, lead: r3(bl) };
    }
    out.bases = n; out.base = n; out.cover = L.cover(n, g.who); out.runT = L.runTime(n, boots) - hus; out.throwT = Math.max(L.throwTime(f, g, n, arm) - qk, out.runT + 0.15);
    if (!dare) return safe(n);
    out.dare = dare; dare.fielder = L.cover(dare.base, g.who);
    if (e.go === undefined) return { need: 'go', out: out };
    if (!e.go) return safe(n);
    out.went = true; out.base = dare.base; out.cover = dare.fielder; out.throwT = L.throwTime(f, g, dare.base, arm) - qk;
    out.runT = out.throwT + dare.lead;
    return duel(dare, function () { s.hits[b]++; s.outs++; return done('hit', advance(s, n + 1, dare.from)); }, function () { return safe(n + 1); });
  };

  /* ---------- a computer team ---------- */
  // skill: 0 (gentle) to 1 (tough)
  L.botPitch = function (r, skill, hype, key, last, cold) {
    skill = skill == null ? 0.5 : skill;
    var k = r(), type = k < 0.42 ? 'fast' : k < 0.7 ? 'slow' : 'curve', w = lerp(0.4, 1, skill); if (type === last && r() < 0.3 + 0.5 * skill) type = L.TYPES[(L.TYPES.indexOf(type) + 1 + Math.floor(r() * 2)) % 3]; var st = hype > 0 && r() < 0.16 + 0.1 * skill;
    if (st) type = L.starPitch(key || 'bob');
    var px = (r() * 2 - 1) * w, py = (r() * 2 - 1) * w; if (cold && r() < 0.1 + 0.45 * skill) { px = cold.x + gauss(r) * 0.15; py = cold.y + gauss(r) * 0.15; }
    return { type: type, x: r3(clamp(px, -1, 1)), y: r3(clamp(py, -1, 1)), q: r3(clamp(lerp(0.3, 0.9, skill) + gauss(r) * 0.2, 0, 1)), star: st };
  };
  /* A swing at a pitch already seen. A change of speed fools it: last is the type thrown before. So does a change of place: from is
     where the last pitch crossed (the middle at first), and the further from there, the worse the aim. */
  L.botSwing = function (r, pitch, last, skill, speed, hype, again, from) {
    skill = skill == null ? 0.5 : skill;
    var t = L.thrown(pitch, speed, 0, again), spread = lerp(88, 48, skill), off = lerp(0.42, 0.24, skill);
    if (r() < 0.07) return null;
    var was = last && L.PITCHES[last] ? L.PITCHES[last].ms : 1000, fooled = clamp((L.PITCHES[pitch.type].ms - was) * -0.13, -60, 60) * (1 - skill * 0.4);
    var fx = from ? from.x : 0, fy = from ? from.y : 0; off *= 0.72 + 0.4 * Math.min(1.5, Math.sqrt((t.x - fx) * (t.x - fx) + (t.y - fy) * (t.y - fy)));
    var sw = 0.2 * (pitch.q == null ? 1 : pitch.q), st = hype > 0 && r() < 0.12 + 0.12 * skill, hard = pitch.star ? 1.35 : 1;
    return { dt: Math.round(gauss(r) * spread * hard + fooled), x: r3(clamp(t.x - t.bx * sw + gauss(r) * off * hard, -1.2, 1.2)), y: r3(clamp(t.y - t.by * sw + gauss(r) * off * hard, -1.2, 1.2)), star: st, g: r() < 0.1 + 0.3 * skill ? r() < 0.34 + 0.3 * skill ? pitch.star ? null : pitch.type : L.TYPES[Math.floor(r() * 3)] : null };
  };
  L.botCatch = function (r, skill) { return r() < lerp(0.62, 0.92, skill == null ? 0.5 : skill) ? Math.round(clamp(gauss(r) * lerp(110, 60, skill == null ? 0.5 : skill), -170, 170)) : null; };
  L.botHustle = function (r, skill) { return r3(clamp(lerp(0.3, 0.8, skill == null ? 0.5 : skill) + gauss(r) * 0.15, 0, 1)); };
  L.botThrow = function (r, skill) { return Math.round(gauss(r) * lerp(170, 70, skill == null ? 0.5 : skill)); };
  L.botGo = function (r, skill, dare) { return dare.lead < 0.5 ? r() < 0.75 : r() < 0.3; };

  if (typeof module !== 'undefined' && module.exports) module.exports = L;
  else root.DB_LOGIC = L;
})(typeof window !== 'undefined' ? window : globalThis);
