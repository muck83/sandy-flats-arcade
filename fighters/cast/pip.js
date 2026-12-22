/* Integer Fighters: Pip Dial. Plain data (the format is described in fighters/roster.js). */
(function (root) {
  'use strict';
  var F = {
    key: "pip",
    cpu: false,
    name: "Pip Dial",
    title: "the Night Host",
    special: "ECHO CHECK",
    dance: ["up", "down", "up", "right"],
    style: "Zoner",
    len: { th: 11.5, sh: 11.5, tor: 11, neck: 1, head: 9.5, ua: 9, fa: 8, foot: 5 },
    w: { th: 8, sh: 7, ua: 6, fa: 5, tor: 14, glove: 3.5 },
    col: { out: "#140c1c", skin: "#94553c", skinD: "#5e3040", top: "#ad82ff", topD: "#624394", leg: "#3a2064", legD: "#140c1c", shoe: "#faf081", glove: "#afebff", hair: "#45d3f2", acc: "#ffd84a" },
    // the arms conduct: each speaker floats a little way beyond a hand (the near one beyond hF, the far one beyond hB)
    po: {
      st1: { lean: 4, head: 0, aF: [84, 14], aB: [-112, -10], lF: [60, -75], lB: [8, -72], air: 0, rot: 0, sx: 0 },
      st2: { lean: 9, head: 7, aF: [74, 14], aB: [-98, -10], lF: [68, -90], lB: [14, -86], air: 0, rot: 0, sx: 1 },
      dash: { lean: 28, head: -14, aF: [-92, -6], aB: [-140, -6], lF: [84, -70], lB: [-34, -50], air: 0, rot: 0, sx: 0 },
      hop: { lean: -4, head: 4, aF: [122, 10], aB: [-140, -10], lF: [70, -110], lB: [20, -100], air: 10, rot: 0, sx: 0 },
      hit: { lean: -26, head: -18, aF: [138, 0], aB: [-128, 0], lF: [50, -40], lB: [-14, -30], air: 0, rot: 0, sx: -6 },
      block: { lean: -8, head: 16, aF: [80, 0], aB: [128, 0], lF: [66, -90], lB: [12, -86], air: 0, rot: 0, sx: -3 },
      cheer: { lean: -4, head: -4, aF: [124, 6], aB: [-150, -6], lF: [70, -110], lB: [20, -100], air: 16, rot: 0, sx: 0 },
      cheer2: { lean: 4, head: 6, aF: [104, 6], aB: [-104, -6], lF: [68, -90], lB: [14, -86], air: 0, rot: 0, sx: 0 },
      hide: { lean: 24, head: 20, aF: [76, 0], aB: [110, 0], lF: [84, -126], lB: [40, -124], air: 0, rot: 0, sx: 0 },
      kdFly: { lean: -20, head: -10, aF: [120, 0], aB: [-120, 0], lF: [70, -30], lB: [20, -30], air: 24, rot: -50, sx: 0 },
      kdLie: { lean: 0, head: 0, aF: [4, 0], aB: [-172, 0], lF: [24, -40], lB: [-4, -6], air: 0, rot: -86, sx: 0 },
      kdBounce: { lean: 0, head: -8, aF: [40, 0], aB: [-150, 0], lF: [40, -40], lB: [10, -20], air: 7, rot: -72, sx: 0 },
      crouch: { lean: 20, head: 0, aF: [70, 0], aB: [-80, 0], lF: [84, -122], lB: [40, -120], air: 0, rot: 0, sx: 0 },
      pipDuck: { lean: -10, head: 6, aF: [66, 20], aB: [-86, -10], lF: [70, -96], lB: [16, -92], air: 0, rot: 0, sx: -4 },
      pipPing: { lean: 14, head: -4, aF: [80, 0], aB: [-96, 0], lF: [72, -66], lB: [-24, -40], air: 0, rot: 0, sx: 4 },
      pipFlinch: { lean: -18, head: -10, aF: [120, 20], aB: [-120, 0], lF: [50, -50], lB: [-10, -50], air: 0, rot: 0, sx: -4 },
      pipWind: { lean: -16, head: 10, aF: [-72, -10], aB: [-140, -10], lF: [54, -60], lB: [-6, -60], air: 0, rot: 0, sx: -4 },
      pipSwing: { lean: 24, head: -10, aF: [66, 0], aB: [-110, 0], lF: [76, -66], lB: [-28, -40], air: 0, rot: 0, sx: 5 },
      pipOpen: { lean: -10, head: 0, aF: [118, 0], aB: [-108, 0], lF: [66, -90], lB: [10, -90], air: 6, rot: 0, sx: -2 },
      pipClap: { lean: 18, head: -4, aF: [72, 0], aB: [80, 0], lF: [74, -70], lB: [-20, -50], air: 0, rot: 0, sx: 4 },
      pipOpenHigh: { lean: -12, head: 0, aF: [134, 0], aB: [-124, 0], lF: [76, -116], lB: [24, -110], air: 24, rot: 0, sx: -2 },
      pipSquat: { lean: 18, head: 6, aF: [40, 0], aB: [-40, 0], lF: [84, -126], lB: [40, -124], air: 0, rot: 0, sx: 0 },
      pipRide: { lean: 0, head: -6, aF: [70, 0], aB: [-4, 0], lF: [66, -108], lB: [30, -106], air: 34, rot: 0, sx: 0 },
      pipTop: { lean: 4, head: -10, aF: [140, 0], aB: [-4, 0], lF: [66, -108], lB: [30, -106], air: 50, rot: 0, sx: 0 },
      pipLeap: { lean: -8, head: -8, aF: [172, 0], aB: [-140, 0], lF: [76, -120], lB: [24, -112], air: 34, rot: 0, sx: 0 },
      pipDrop: { lean: 26, head: -14, aF: [70, 0], aB: [-150, 0], lF: [50, -80], lB: [10, -90], air: 22, rot: 0, sx: 4 },
      pipListen: { lean: 8, head: 16, aF: [150, 120], aB: [-150, -120], lF: [66, -90], lB: [12, -86], air: 0, rot: 0, sx: 0 },
      pipStack: { lean: -8, head: -8, aF: [160, 0], aB: [-160, 0], lF: [76, -116], lB: [24, -110], air: 22, rot: 0, sx: 0 },
      pipBlast: { lean: 12, head: 0, aF: [92, 0], aB: [-110, 0], lF: [72, -66], lB: [-24, -40], air: 0, rot: 0, sx: 0 },
      pipLoad: { lean: -16, head: 10, aF: [-60, -40], aB: [-90, -40], lF: [70, -96], lB: [16, -92], air: 0, rot: 0, sx: -4 },
      pipRoar: { lean: 20, head: -6, aF: [84, 0], aB: [100, 0], lF: [76, -60], lB: [-34, -34], air: 0, rot: 0, sx: 5 },
      pipFuzzA: { lean: -16, head: 16, aF: [160, 0], aB: [-40, 0], lF: [60, -60], lB: [0, -60], air: 0, rot: 0, sx: -4 },
      pipFuzzB: { lean: 18, head: -14, aF: [36, 0], aB: [-164, 0], lF: [66, -90], lB: [12, -80], air: 0, rot: 0, sx: 4 },
      pipDial: { lean: -4, head: -8, aF: [150, 0], aB: [-96, 0], lF: [66, -90], lB: [12, -86], air: 0, rot: 0, sx: 0 }
    },
    moves: {
      light: [ // the near speaker leans in and fires a sound ring
        { p: "pipDuck", t: 150, e: "io" },
        { p: "pipPing", t: 110, shot: "ring", hit: "hF" },
        { p: "pipPing", t: 60 },
        { p: "st1", t: 80, e: "io" }
      ],
      medium: [ // the speaker swings in on its cable like a wrecking ball
        { p: "pipWind", t: 190, e: "io" },
        { p: "pipSwing", t: 130, e: "in", tool: "swing", hit: "hF", push: 9, fx: "thump" },
        { p: "pipSwing", t: 80 },
        { p: "st1", t: 100, e: "io" }
      ],
      heavy: [ // both speakers clap together on the opponent, twice, the second time from a jump
        { p: "pipOpen", t: 140, e: "io" },
        { p: "pipClap", t: 90, e: "in", tool: "clap", hit: "hF", push: 1, fx: "clap" },
        { p: "pipOpenHigh", t: 130, e: "out" },
        { p: "pipClap", t: 90, e: "in", tool: "clap", hit: "hB", push: 12, fx: "clap" },
        { p: "pipClap", t: 60 },
        { p: "st1", t: 90, e: "io" }
      ],
      launcher: [ // Pip rides one speaker up like a lift while the other knocks the opponent skywards
        { p: "pipSquat", t: 160, e: "io" },
        { p: "pipRide", t: 130, e: "out" },
        { p: "pipTop", t: 80, tool: "lift", hit: "hF", knock: true, fx: "thump" },
        { p: "pipTop", t: 80 },
        { p: "pipRide", t: 90, e: "io" },
        { p: "pipSquat", t: 90, e: "in" },
        { p: "st1", t: 70, e: "io" }
      ],
      blocked: [ // the sound ring breaks up on the guard and squeals back
        { p: "pipDuck", t: 170, e: "io" },
        { p: "pipPing", t: 110, shot: "ring", hit: "hF", fx: "fuzz" },
        { p: "pipFlinch", t: 120 },
        { p: "st1", t: 100, e: "io" }
      ],
      chain: [ // ring, wrecking speaker, clap, and the bass drops from above
        { p: "pipDuck", t: 110, e: "io" },
        { p: "pipPing", t: 80, shot: "ring", hit: "hF", push: 1 },
        { p: "pipWind", t: 110, e: "io" },
        { p: "pipSwing", t: 90, e: "in", tool: "swing", hit: "hF", push: 1 },
        { p: "pipOpen", t: 110, e: "io" },
        { p: "pipClap", t: 80, e: "in", tool: "clap", hit: "hF", push: 1, fx: "clap" },
        { p: "pipLeap", t: 130, e: "out" },
        { p: "pipDrop", t: 130, e: "lin", tool: "drop", hit: "hF", knock: true, fx: "bass" },
        { p: "pipDrop", t: 60 },
        { p: "pipSquat", t: 90, e: "in" },
        { p: "st1", t: 110, e: "io" }
      ],
      special: [ // Pip listens in, the speakers stack up into a tower, a test blast, then the full echo
        { p: "pipListen", t: 160, e: "io" },
        { p: "pipStack", t: 260, e: "io", fx: "thump" },
        { p: "pipBlast", t: 130, shot: "ring", hit: "hF", push: 2, fx: "clap" },
        { p: "pipLoad", t: 170, e: "io" },
        { p: "pipRoar", t: 160, e: "in", shot: "boom", hit: "hF", knock: true, push: 16, fx: "echoes" },
        { p: "pipRoar", t: 220 },
        { p: "st1", t: 200, e: "io" }
      ],
      stumble: [ // feedback: the speakers squeal and wander off, until Pip finds the station again
        { p: "pipFuzzA", t: 240, e: "io", fx: "fuzz" },
        { p: "pipFuzzB", t: 240, e: "io" },
        { p: "pipFuzzA", t: 240, e: "io", fx: "fuzz" },
        { p: "pipListen", t: 280, e: "io" },
        { p: "st1", t: 200, e: "io" }
      ],
      hit: [ // the speakers are knocked askew
        { p: "hit", t: 70 },
        { p: "pipFuzzB", t: 160, e: "io" },
        { p: "st1", t: 140, e: "io" }
      ],
      knockdown: [ // Pip lands flat and the speakers drop on to the sand either side
        { p: "kdFly", t: 230, dx: -30 },
        { p: "kdLie", t: 160, e: "in", dx: -10, fx: "dust" },
        { p: "kdBounce", t: 100, dx: -4 },
        { p: "kdLie", t: 150 },
        { p: "crouch", t: 220, e: "io" },
        { p: "st1", t: 160, e: "io" }
      ],
      block: [ // the speakers stack up as a wall
        { p: "block", t: 120 },
        { p: "block", t: 560 },
        { p: "st1", t: 140, e: "io" }
      ],
      taunt: [ // cups an ear, then turns it up
        { p: "pipListen", t: 170, e: "io" },
        { p: "pipDial", t: 170, e: "io" },
        { p: "pipListen", t: 170, e: "io" },
        { p: "st1", t: 180, e: "io" }
      ],
      victory: [ // jumps to the beat between the pumping speakers
        { p: "cheer", t: 300, e: "out" },
        { p: "cheer2", t: 300, e: "in" }
      ]
    },
    // the speakers do the reaching, so Pip keeps well away (units from the opponent)
    stand: { light: 82, medium: 68, heavy: 47, launcher: 50, blocked: 82, chain: 47, special: 84 },
    reach: {
      light: 44,
      medium: 44,
      heavy: 44,
      launcher: 44,
      blocked: 44,
      chain: 44,
      special: 62,
      stumble: 55
    },
    lines: {
      intro: ["Pip is on air!", "Turn up the radio."],
      medium: ["Pip swings the speaker.", "A clear signal from Pip."],
      heavy: ["Bass from the back row!", "Pip's speakers clap along."],
      launcher: ["Pip hits a high note!", "Up past the aerial!"],
      chain: ["Four beats, one bar.", "And the bass drops!"],
      special: ["Pip sends an echo!", "Testing, testing, BOOM!"],
      stumble: ["Back on air.", "The signal is clear.", "Take the next beat."],
      blocked: ["The guard mutes it.", "A quiet beat for Pip."],
      victory: ["That is a wrap!", "Stay tuned!"],
      taunt: ["Can you hear me?", "Any requests?", "One more verse?"]
    }
  };
  /* ---------- the drawing: a tiny host under giant headphones, with two floating speakers that do the fighting ---------- */
  function smooth(v) { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }
  function bez(a, b, c, u) { var v = 1 - u; return { x: v * v * a.x + 2 * v * u * b.x + u * u * c.x, y: v * v * a.y + 2 * v * u * b.y + u * u * c.y }; }
  // a speaker cabinet with its middle at c: s its size, deg its tilt, beat how far the cones jump out (0 to 1)
  function speaker(k, c, s, deg, beat, far) {
    var C = k.C, a = k.rad(deg), cs = Math.cos(a) * s, sn = Math.sin(a) * s, box = far ? k.dark(C.topD, 0.8) : C.topD;
    function p(x, y) { return { x: c.x + x * cs - y * sn, y: c.y + x * sn + y * cs }; }
    k.slab([p(-12, -16), p(-7, -20), p(16, -20), p(11, -16)], k.mix(box, '#ffffff', 0.25), 0, -0.9);
    k.slab([p(11, -16), p(16, -20), p(16, 13), p(11, 17)], k.dark(box, 0.7), 0.9, 0);
    k.slab([p(-12, -16), p(11, -16), p(11, 17), p(-12, 17)], box, -0.1, -0.15, { g: 60 });
    k.ball(p(-0.5, 6), 10 * s, C.acc, { g: 120 }); k.ball(p(-0.5, 6), 7.6 * s, C.out); k.ball(p(-0.5, 6), (3.4 + beat * 3) * s, C.glove, { g: 200 });
    k.ball(p(-0.5, -10), 4.6 * s, C.acc, { g: 120 }); k.ball(p(-0.5, -10), (2.4 + beat) * s, C.out);
  }
  function eye(k, e, j) {
    var o = k.C.out;
    if (k.mood === 'ko') { k.line(k.at(e, -2, -2), k.at(e, 2, 2), 1.5, o); k.line(k.at(e, -2, 2), k.at(e, 2, -2), 1.5, o); }
    else if (k.mood === 'win') { k.line(k.at(e, -2.4, 1), k.at(e, 0, -1.6), 1.7, o); k.line(k.at(e, 0, -1.6), k.at(e, 2.4, 1), 1.7, o); }
    else if (k.mood === 'hurt') { k.line(k.at(e, -2, j ? 0 : -1.8), k.at(e, 2, j ? -1.8 : 0), 1.6, o); k.line(k.at(e, -2, j ? 0 : 1.8), k.at(e, 2, j ? 1.8 : 0), 1.6, o); }
    else { k.glow(e, 2.9, '#ffffff'); k.glow(k.at(e, 0.9, 0.2), 1.6, o); k.line(k.at(e, -3, j ? -3.4 : -4.2), k.at(e, 3, j ? -4.4 : -2.8), 1.5, o); }
  }
  function draw(k) {
    var C = k.C, P = k.P, T = k.tool, G = k.low + Math.max(0, k.cur.air), down = k.trunk.up.y > -0.45, special = k.move === 'special';
    var beat = k.calm ? 0.4 : Math.pow(Math.abs(Math.sin(k.t / 210)), 3), sway = k.calm ? 0 : Math.sin(k.t / 330);
    function by(h, side, bend) { // where a speaker floats, from the hand that leads it; hands on the headphones set it down on the sand
      var vx = h.x - P.sh.x, vy = h.y - P.sh.y, f = down ? 2.1 : 1.65, q = { x: P.sh.x + vx * f, y: P.sh.y + vy * f + (vy > 0 ? vy * 0.65 : 0) + sway * 1.6 * side };
      q.y = Math.min(q.y, G - (down ? 15 : 17)); return k.mid(q, { x: P.hip.x + side * 33, y: G - 18 }, smooth((Math.abs(bend) - 30) / 80));
    }
    var near = by(P.hF, 1, k.cur.aF[1]), far = by(P.hB, -1, k.cur.aB[1]), dN = down ? 24 : (near.x - P.sh.x) * 0.16, dF = down ? -70 : (far.x - P.sh.x) * 0.16, sN = 1, sF = 1, bN = beat, bF = beat, cable = false;
    if (down) { near.y = G - 17; far.y = G - 13; }
    if (T) {
      if (T.kind === 'swing') { near = bez(near, { x: (near.x + T.x) / 2, y: G + 14 }, { x: T.x - 13, y: T.y + 2 }, T.u); dN = -30 + 24 * T.u; cable = true; }
      if (T.kind === 'clap') { near = k.mid(near, { x: T.x - 15, y: T.y }, T.u); far = bez(far, { x: T.x * 0.6, y: P.sh.y - 92 }, { x: Math.min(97, T.x + 38), y: T.y - 4 }, T.u); dN = 10 * T.u; dF = -10 * T.u; }
      if (T.kind === 'lift') { near = bez(near, { x: T.x + 2, y: G + 34 }, { x: T.x + 4, y: T.y + 24 }, T.u); dN = -10; cable = true; }
      if (T.kind === 'drop') { near = bez(near, { x: T.x + 6, y: P.sh.y - 110 }, { x: T.x + 6, y: T.y - 22 }, T.u); sN = 1 + 0.4 * T.u; dN = 0; }
      bN = Math.max(beat, T.u); if (T.kind === 'clap') bF = bN;
    }
    if (special && k.key > 0) { // the tower: both grow and stack behind Pip
      var g = k.key === 1 ? smooth(k.u) : k.key === 6 ? 1 - smooth(k.u) : 1, z = 1.75, fire = k.key === 2 || k.key === 4 || k.key === 5 ? 1 : 0;
      near = k.mid(near, { x: -34, y: G - 17 * z }, g); far = k.mid(far, { x: -34, y: G - 51.5 * z }, g); sN = sF = 1 + (z - 1) * g; dN *= 1 - g; dF *= 1 - g; bN = bF = Math.max(beat * 0.5, fire);
    }
    speaker(k, far, sF, dF, bF, true); if (special && k.key > 0) speaker(k, near, sN, dN, bN);
    // the far arm and the legs, with big trainers, flat on the sand when standing
    function toe(f, t, l) { var v = k.dir(f, t); return !down && f.y > G - 7 ? { x: f.x + l, y: Math.min(f.y + 1, G - 3) } : k.along(f, v, l); }
    k.tube(P.sh, P.eB, 7, 8, C.topD); k.tube(P.eB, P.hB, 8, 6, C.topD); k.ball(P.hB, 3.4, C.skinD);
    k.tube(P.hip, P.kB, 9, 8, k.S.leg); k.tube(P.kB, P.fB, 8, 7, k.S.leg); k.tube(P.fB, toe(P.fB, P.tB, 9), 8, 6, k.S.shoe, { g: 80 });
    k.tube(P.hip, P.kF, 10, 8.5, C.leg); k.tube(P.kF, P.fF, 8.5, 7, C.leg); k.tube(P.fF, toe(P.fF, P.tF, 10), 9, 7, C.shoe, { g: 90 });
    // a baggy hoodie
    k.over(function () { k.tube(k.B(-0.5, -0.05), k.B(0, 0.95), 20, 17, C.top); });
    k.tube(k.B(-8, -0.12), k.B(8, -0.12), 4.5, 4.5, C.topD);
    k.line(k.B(4, 0.95), k.B(5, 0.4), 1.4, C.glove);
    // a tall plume of hair, the far cup, the head
    k.egg(k.H(-8, 6), 8, 7, k.headDeg, C.hair); k.egg(k.H(-6, 15), 8, 11, k.headDeg - 24, C.hair); k.egg(k.H(2, 17), 7.5, 11, k.headDeg + 6, C.hair); k.egg(k.H(8, 13), 6, 8, k.headDeg + 34, C.hair);
    k.egg(k.H(11, 0), 6, 10, k.headDeg, k.dark(C.acc, 0.72), { g: 80 });
    k.over(function () { k.ball(k.H(1, 0), 13.4, C.skin); });
    k.egg(k.H(3, 7.4), 10, 4.6, k.headDeg + 8, C.hair);
    var es = [k.H(1.6, 0.6), k.H(7.2, 0.6)]; es.forEach(function (e, j) { eye(k, e, j); });
    var m1 = k.H(2.6, -4.6), m2 = k.H(6.6, -4.6), md = k.H(4.6, -5.2);
    if (k.mood === 'hurt' || k.mood === 'ko') { k.glow(md, 2.6, C.out); k.glow(k.at(md, 0, 0.8), 1.3, '#ff7a8a'); }
    else if (k.mood === 'win') { k.shape([k.H(1.4, -3.4), k.H(7.8, -3.4), k.H(6.2, -7), k.H(3, -7)], C.out); k.line(k.H(3.6, -6.2), k.H(5.8, -6.2), 1.4, '#ff7a8a'); }
    else k.line(m1, m2, 1.7, C.out);
    // the giant headphones: the band over the hair and the near cup
    k.curve([k.H(-7, 4), k.H(-6.5, 9), k.H(-2, 12.4), k.H(4, 12.6), k.H(9, 9.4), k.H(11, 4)], 5.5, 5, C.acc, { g: 170 });
    k.over(function () { k.egg(k.H(-7.4, -0.4), 10, 12.5, k.headDeg, C.acc, { g: 170 }); });
    k.egg(k.H(-7.4, -0.4), 6.6, 9, k.headDeg, C.topD, { g: 60 }); k.ball(k.H(-7.4, -0.4), 3.2, C.glove, { g: 200 });
    // the near arm in its big sleeve
    k.over(function () { k.tube(P.sh, P.eF, 8, 9, C.top); k.tube(P.eF, P.hF, 9, 8, C.top); });
    k.ball(k.along(P.hF, k.dir(P.eF, P.hF), 2.5), 3.8, C.skin);
    if (cable) k.curve([P.hF, k.at(k.mid(P.hF, near, 0.5), 0, -9), near], 2.6, 2.6, C.acc);
    if (!(special && k.key > 0)) speaker(k, near, sN, dN, bN);
  }
  // one sound ring seen from the side: x, y its middle
  function hoop(c, x, y, rx, ry, wd, col) { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.stroke(); }
  F.art = {
    draw: draw,
    shots: {
      ring: function (D, x, y, dir, col) { // three rings, one behind another
        [[0, 15, '#ffffff'], [7, 12, col], [13, 8, '#ad82ff']].forEach(function (r) { hoop(D.cx, x - dir * (r[0] + 4), y, r[1] * 0.36, r[1], 3, '#140c1c'); hoop(D.cx, x - dir * (r[0] + 4), y, r[1] * 0.36, r[1], 2, r[2]); });
      },
      boom: function (D, x, y, dir, col) { // the full echo: a wall of rings
        D.glow(x - dir * 14, y, 60, col, 0.8);
        [[0, 44, '#ffffff'], [11, 38, col], [22, 31, '#afebff'], [33, 24, col], [43, 17, '#ad82ff']].forEach(function (r) { hoop(D.cx, x - dir * (r[0] + 8), y - 6, r[1] * 0.34, r[1], 6, '#140c1c'); hoop(D.cx, x - dir * (r[0] + 8), y - 6, r[1] * 0.34, r[1], 4, r[2]); });
      }
    },
    fx: {
      // a round thump in the sand under the speaker
      thump: function (S, f, foe) { S.dust(foe ? foe.x : f.x, 6); },
      // two speakers meet: rings squeeze out up and down
      clap: function (S, f, foe) {
        var x = foe.x, y = foe.pts.chest ? foe.pts.chest[1] : S.GY - 50;
        S.own(280, function (D, g) { D.cx.globalAlpha = 1 - g; [-1, 1].forEach(function (s) { hoop(D.cx, x, y + s * (14 + g * 34), 10 + g * 16, 4 + g * 4, 3, s < 0 ? f.col.acc : '#ffffff'); }); });
      },
      // the bass drops: rings run out along the sand
      bass: function (S, f, foe) {
        var x = foe.x; S.dust(x, 8); S.ring(x);
        S.own(520, function (D, g) { var c = D.cx, i; for (i = 0; i < 3; i++) { var q = g * 1.3 - i * 0.18; if (q <= 0 || q > 1) continue; c.globalAlpha = 1 - q; hoop(c, x, S.GY, q * 78, q * 15, 4, i % 2 ? '#ffffff' : f.col.acc); } }, true);
      },
      // feedback: a jagged squeal above the headphones
      fuzz: function (S, f) {
        var h = f.pts.head; S.own(380, function (D, g) { var c = D.cx, i; c.globalAlpha = 1 - g; [[-1, f.col.acc], [1, '#ffffff']].forEach(function (s) { c.strokeStyle = s[1]; c.lineWidth = 2; c.beginPath(); for (i = 0; i < 7; i++) c.lineTo(h[0] + s[0] * (20 + i * 5), h[1] - 10 + (i % 2 ? 7 : -7) * (0.5 + g)); c.stroke(); }); });
      },
      // the full echo: huge rings burst from the opponent and fill the screen
      echoes: function (S, f, foe) {
        var x = foe.x, y = S.GY - 46; S.ring(x); S.dust(x, 8);
        S.own(760, function (D, g) { var c = D.cx, i; D.glow(x, y, 90, f.col.acc, 0.7 * (1 - g)); for (i = 0; i < 4; i++) { var q = g * 1.4 - i * 0.14; if (q <= 0 || q > 1) continue; c.globalAlpha = 1 - q; hoop(c, x, y, 12 + q * 130, 12 + q * 130, 7 * (1 - q) + 2, ['#ffffff', f.col.acc, '#afebff', f.col.top][i]); } });
      }
    },
    // the special's backdrop: the whole sky is an equaliser, its columns jumping
    backdrop: function (D, t) {
      var c = D.cx, n = D.q === 0 ? 10 : 16, w = (D.W + 40) / n, i, j, h, x;
      for (i = 0; i < n; i++) {
        h = 5 + Math.round(4.5 + 4.5 * Math.sin(t / 150 + i * 1.9) * Math.cos(t / 390 + i * 0.7)); x = -20 + i * w;
        for (j = 0; j < 14; j++) { c.fillStyle = j >= h ? 'rgba(173,130,255,.13)' : j > 10 ? '#ff6f9c' : j > 7 ? '#ffd84a' : j > 3 ? '#8f62ef' : '#3aa9d8'; c.fillRect(x + 2, 142 - j * 11, w - 4, 8); }
      }
      D.glow(D.W / 2, 150, 150, '#ad82ff', 0.35);
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else (root.SFA_CAST = root.SFA_CAST || {}).pip = F;
})(this);
