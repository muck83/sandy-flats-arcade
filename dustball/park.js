/* Dustball: the 3D park. Sandy Flats at dusk: the field, the crowd, the big board, the lights, the ball, the bat and the
   figures standing in it, with the cameras that watch it all. Display only: play.js decides what happens (from logic.js)
   and tells the park what to show. Needs three.js (THREE), DB_LOGIC and DB_FIGURE.
   Time: S.now() is the game clock in ms. It slows down for big moments (S.slow), so everything timed by it slows together. */
(function (root) {
  'use strict';
  var T = root.THREE, L = root.DB_LOGIC, FG = root.DB_FIGURE, R = L.RULES, U = 4.72 / 230; // metres to one figure unit
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function rad(d) { return d * Math.PI / 180; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function tex(c, near) { var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; if (near) t.magFilter = T.NearestFilter; return t; }
  // how far the bowl is from home plate, by angle (0 is centre field, 45 the foul lines, 180 behind the plate)
  function ring(deg) { var a = Math.abs(deg); return a <= 45 ? L.fenceAt(deg) : 15 + 59 * Math.pow(1 - (a - 45) / 135, 2); }
  function polar(deg, r, y) { return new T.Vector3(Math.sin(rad(deg)) * r, y || 0, -Math.cos(rad(deg)) * r); }

  function create(el) {
    var S = {}, W = 1, H = 1, dead = false, clock = 0, last = 0, scale = 1, slowLeft = 0, hooks = [], waits = [], hype = 0.15, cheer = 0;
    var ren = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    ren.outputEncoding = T.sRGBEncoding; ren.setPixelRatio(Math.min(2, root.devicePixelRatio || 1)); el.appendChild(ren.domElement); ren.domElement.className = 'dbcanvas';
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 16 / 9, 0.1, 900); scene.fog = new T.Fog('#c46a63', 120, 520);
    scene.add(new T.HemisphereLight('#ffb48a', '#5b3a6e', 0.85));
    var key = new T.DirectionalLight('#ffe2b8', 0.75); key.position.set(-40, 60, 50); scene.add(key);
    var sunL = new T.DirectionalLight('#ff9a5a', 0.7); sunL.position.set(30, 25, -120); scene.add(sunL);

    /* ---------- the sky ---------- */
    (function () {
      var m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'varying vec3 d;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
          'void main(){vec3 v=normalize(d);float y=v.y;vec3 s=normalize(vec3(.16,.055,-1.));float a=max(dot(v,s),0.);' +
          'vec3 c=mix(vec3(.98,.66,.36),vec3(.86,.33,.32),smoothstep(0.,.13,y));c=mix(c,vec3(.46,.16,.42),smoothstep(.1,.3,y));c=mix(c,vec3(.13,.07,.27),smoothstep(.26,.65,y));' +
          'float cl=n(vec2(v.x*5./max(y+.12,.05),9./max(y+.12,.05)))*.6+n(vec2(v.x*13./max(y+.12,.05),22./max(y+.12,.05)))*.4;float b=smoothstep(.52,.75,cl)*smoothstep(.02,.1,y)*(1.-smoothstep(.25,.5,y));c=mix(c,vec3(1.,.55,.4),b*.55);' +
          'c+=vec3(1.,.6,.25)*pow(a,14.)*.45+vec3(1.,.8,.45)*pow(a,120.)*.5;c=mix(c,vec3(1.,.93,.7),smoothstep(.9962,.9968,a));' +
          'float st=step(.9975,h(floor(v.xy*vec2(260.,260.)/(abs(v.z)+.6))))*smoothstep(.28,.6,y);c+=st*.7;gl_FragColor=vec4(c,1.);}' });
      var o = new T.Mesh(new T.SphereGeometry(700, 32, 20), m); o.renderOrder = -10; scene.add(o);
    })();

    /* ---------- the desert ---------- */
    (function () {
      var g = new T.Mesh(new T.CircleGeometry(600, 48), new T.MeshLambertMaterial({ color: '#c98658' })); g.rotation.x = -Math.PI / 2; g.position.y = -0.06; scene.add(g);
      function mesa(deg, r, w, h, col) {
        var geo = new T.CylinderGeometry(w * 0.72, w, h, 9, 5), p = geo.attributes.position, i;
        for (i = 0; i < p.count; i++) { var y = p.getY(i) / h + 0.5, k = 1 + (Math.round(y * 5) % 2 ? 0.05 : -0.03) + Math.sin(p.getX(i) * 0.7 + p.getZ(i)) * 0.05; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * 0.6); }
        geo.computeVertexNormals(); var m = new T.Mesh(geo, new T.MeshLambertMaterial({ color: col, flatShading: true })), v = polar(deg, r, h / 2 - 1); m.position.copy(v); m.rotation.y = rad(-deg); scene.add(m);
      }
      [[-62, 330, 60, 62], [-38, 380, 44, 78], [-24, 300, 22, 52], [22, 360, 34, 84], [34, 310, 52, 56], [58, 340, 66, 70], [100, 300, 70, 60], [-110, 320, 80, 66], [150, 300, 70, 50], [-160, 320, 60, 60]].forEach(function (m) { mesa(m[0], m[1], m[2], m[3], '#a8506a'); });
      [[-50, 210, 26, 26], [44, 220, 30, 24], [-78, 200, 24, 22], [80, 210, 34, 28]].forEach(function (m) { mesa(m[0], m[1], m[2], m[3], '#8a3c58'); });
      var cg = new T.MeshLambertMaterial({ color: '#3f7a4c', flatShading: true });
      for (var i = 0; i < 46; i++) {
        var d = rnd(-180, 180), v = polar(d, ring(d) + rnd(30, 120)), s = rnd(0.7, 1.7), c = new T.Group();
        c.add(new T.Mesh(new T.CylinderGeometry(0.5, 0.6, 6, 7), cg)); c.children[0].position.y = 3;
        [[-1, 2.6, 2], [1, 3.4, 1.7]].forEach(function (a) { var q = new T.Mesh(new T.CylinderGeometry(0.33, 0.33, 1.4, 6), cg), w = new T.Mesh(new T.CylinderGeometry(0.33, 0.36, a[2], 6), cg); q.rotation.z = Math.PI / 2; q.position.set(a[0] * 0.8, a[1], 0); w.position.set(a[0] * 1.4, a[1] + a[2] / 2 - 0.2, 0); c.add(q); c.add(w); });
        c.position.copy(v); c.scale.setScalar(s); c.rotation.y = rnd(0, 6); scene.add(c);
      }
      // the water tower
      var tw = new T.Group(), dark = new T.MeshLambertMaterial({ color: '#4a2350' }), tank = cv(512, 128), x = tank.getContext('2d'); x.fillStyle = '#d8604f'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#ffe3b0'; x.fillRect(0, 14, 512, 8); x.fillRect(0, 106, 512, 8); x.font = '800 62px "Bricolage Grotesque",system-ui'; x.textAlign = 'center'; x.fillText('SANDY', 128, 86); x.fillText('FLATS', 384, 86);
      var tk = new T.Mesh(new T.CylinderGeometry(9, 9, 11, 20), new T.MeshLambertMaterial({ map: tex(tank) })); tk.position.y = 31; tk.rotation.y = 2.4; tw.add(tk); var cone = new T.Mesh(new T.ConeGeometry(10, 5, 20), dark); cone.position.y = 39; tw.add(cone);
      [[-6, -6], [6, -6], [-6, 6], [6, 6]].forEach(function (p) { var l = new T.Mesh(new T.CylinderGeometry(0.5, 0.6, 27, 6), dark); l.position.set(p[0], 13, p[1]); tw.add(l); });
      tw.position.copy(polar(-31, 165)); scene.add(tw);
    })();
    var balloons = [['#ff5d5d', '#ffd23f', -20, 190, 60], ['#35d0ba', '#ffffff', 14, 230, 78], ['#8d7bff', '#ff9d3c', 48, 170, 52]].map(function (b) {
      var c = cv(256, 64), x = c.getContext('2d'), i; for (i = 0; i < 8; i++) { x.fillStyle = b[i % 2]; x.fillRect(i * 32, 0, 32, 64); }
      var g = new T.Group(), m = new T.Mesh(new T.SphereGeometry(7, 16, 12), new T.MeshLambertMaterial({ map: tex(c) })); m.scale.y = 1.15; g.add(m); var k = new T.Mesh(new T.BoxGeometry(2.2, 1.8, 2.2), new T.MeshLambertMaterial({ color: '#6b3a2a' })); k.position.y = -12; g.add(k);
      g.position.copy(polar(b[2], b[3], b[4])); g.userData.y = b[4]; scene.add(g); return g;
    });

    /* ---------- the field ---------- */
    (function () {
      function speck(x, w, h, n, a) { for (var i = 0; i < n; i++) { x.fillStyle = Math.random() < 0.5 ? 'rgba(255,240,200,' + a + ')' : 'rgba(40,20,20,' + a + ')'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }
      function paint(size, x0, z0, span) { // x0, z0: the world point of the canvas's top left corner
        var c = cv(size, size), x = c.getContext('2d'), k = size / span; x.scale(k, k); x.translate(-x0, -z0);
        x.fillStyle = '#cf9360'; x.fillRect(x0, z0, span, span);
        function bowl(extra) { x.beginPath(); for (var d = -180; d <= 180; d += 3) { var v = polar(d, ring(d) + extra); x.lineTo(v.x, v.z); } x.closePath(); }
        x.save(); bowl(-4.5); x.clip(); for (var i = -26; i < 26; i++) { x.fillStyle = i % 2 ? '#5f9a4a' : '#6eaa52'; x.save(); x.rotate(rad(45)); x.fillRect(i * 6, -160, 6, 320); x.restore(); } x.restore();
        x.save(); x.beginPath(); x.moveTo(0, 6); x.lineTo(120, -114); x.lineTo(-120, -114); x.closePath(); x.clip(); x.fillStyle = '#c67f4e'; x.beginPath(); x.arc(0, -15.6, 24.5, 0, 7); x.fill(); x.restore(); // the infield skin
        var b = L.BASES, q = 3.1; x.fillStyle = '#6eaa52'; x.save(); x.beginPath(); x.moveTo(0, -q * 1.5); x.lineTo(b[1][0] - q * 1.5, b[1][1]); x.lineTo(0, b[2][1] + q * 1.5); x.lineTo(b[3][0] + q * 1.5, b[3][1]); x.closePath(); x.fill(); x.clip();
        for (i = -10; i < 10; i++) if (i % 2) { x.fillStyle = '#5f9a4a'; x.save(); x.rotate(rad(45)); x.fillRect(i * 2.4, -60, 2.4, 80); x.restore(); } x.restore();
        x.fillStyle = '#c67f4e'; b.forEach(function (p) { x.beginPath(); x.arc(p[0], p[1], p[1] ? 3 : 4, 0, 7); x.fill(); }); x.beginPath(); x.arc(0, -R.MOUND, 2.7, 0, 7); x.fill();
        x.strokeStyle = '#fff8ea'; x.lineWidth = 0.13; x.beginPath(); x.moveTo(0.3, -0.3); x.lineTo(R.FENCE * 0.7071, -R.FENCE * 0.7071); x.moveTo(-0.3, -0.3); x.lineTo(-R.FENCE * 0.7071, -R.FENCE * 0.7071); x.stroke();
        x.lineWidth = 0.09; [-1, 1].forEach(function (s) { x.strokeRect(s > 0 ? 0.62 : -1.75, -1.1, 1.13, 2.1); }); x.beginPath(); x.arc(0, 0.9, 1.55, rad(35), rad(145)); x.stroke();
        x.fillStyle = '#fff8ea'; x.fillRect(-0.35, -R.MOUND - 0.08, 0.7, 0.16);
        x.setTransform(1, 0, 0, 1, 0, 0); speck(x, size, size, size * 14, 0.05); return c;
      }
      function lay(size, x0, z0, span, y) { var m = new T.Mesh(new T.PlaneGeometry(span, span), new T.MeshLambertMaterial({ map: tex(paint(size, x0, z0, span)), polygonOffset: true, polygonOffsetFactor: y > 0 ? -2 : 0 })); m.rotation.x = -Math.PI / 2; m.position.set(x0 + span / 2, y, z0 + span / 2); scene.add(m); }
      lay(2048, -80, -115, 160, 0); lay(2048, -20, -33, 40, 0.012);
      var wh = new T.MeshLambertMaterial({ color: '#fffaf0' }), pl = new T.Shape(); pl.moveTo(-0.3, -0.3); pl.lineTo(0.3, -0.3); pl.lineTo(0.3, 0); pl.lineTo(0, 0.3); pl.lineTo(-0.3, 0);
      var ph = new T.Mesh(new T.ExtrudeGeometry(pl, { depth: 0.04, bevelEnabled: false }), wh); ph.rotation.x = Math.PI / 2; ph.position.y = 0.05; scene.add(ph);
      L.BASES.slice(1).forEach(function (p) { var m = new T.Mesh(new T.BoxGeometry(0.75, 0.14, 0.75), wh); m.position.set(p[0], 0.07, p[1]); m.rotation.y = Math.PI / 4; scene.add(m); });
      var mound = new T.Mesh(new T.SphereGeometry(6, 24, 8, 0, 7, 0, 0.42), new T.MeshLambertMaterial({ color: '#c67f4e' })); mound.scale.y = 0.4; mound.position.set(0, -2.17, -R.MOUND); scene.add(mound);
    })();

    /* ---------- the bowl: wall, stands, crowd, lights, the big board ---------- */
    var crowdU = { uT: { value: 0 }, uH: { value: 0.1 } }, glowT = (function () { var c = cv(64, 64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return tex(c); })();
    function glow(col, s, o) { var m = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: col, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: o || 1, fog: false })); m.scale.setScalar(s); return m; }
    (function () {
      var step = 5, d, ads = ['SANDY FLATS', 'HOLD THE BASE', 'PIP AT NIGHT', 'RIVET & CO', 'MIND THE GAP', 'GULLY TOURS', 'HARE POST', 'TICK TOCK'], cols = ['#23395d', '#7a2f4f', '#1f6f6b', '#b5522f', '#47307a', '#2c6b3f'], bulbs = [], n = 0;
      function strip(a, b, y0, y1, r0, r1, mat, uv) {
        var p = [polar(a, ring(a) + r0, y0), polar(b, ring(b) + r0, y0), polar(b, ring(b) + r1, y1), polar(a, ring(a) + r1, y1)], g = new T.BufferGeometry(), v = [];
        [0, 1, 2, 0, 2, 3].forEach(function (i) { v.push(p[i].x, p[i].y, p[i].z); }); g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
        if (uv) g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); g.computeVertexNormals(); var m = new T.Mesh(g, mat); scene.add(m); return m;
      }
      for (d = -180; d < 180; d += step) {
        var out = Math.abs(d + step / 2) < 45, h = out ? R.WALL : 1.1, c = cv(512, 128), x = c.getContext('2d'); x.fillStyle = cols[n % cols.length]; x.fillRect(0, 0, 512, 128);
        x.fillStyle = '#ffd98a'; x.fillRect(0, 0, 512, 9);
        if (out && n % 2) { x.font = '800 58px "Bricolage Grotesque",system-ui'; x.textAlign = 'center'; x.fillStyle = '#fff3dc'; x.fillText(ads[(n >> 1) % ads.length], 256, 88, 470); }
        n++; strip(d, d + step, 0, h, 0, 0, new T.MeshLambertMaterial({ map: tex(c), side: T.DoubleSide }), true);
        var v = polar(d, ring(d), h + 0.18); if (out) { bulbs.push(v.x, v.y, v.z); v = polar(d + 2.5, ring(d + 2.5), h + 0.18); bulbs.push(v.x, v.y, v.z); }
      }
      var bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(bulbs, 3)); scene.add(new T.Points(bg, new T.PointsMaterial({ map: glowT, color: '#ffd98a', size: 1.7, blending: T.AdditiveBlending, transparent: true, depthWrite: false })));
      // stands: seven steps up, open in centre field for the board
      var sm = [new T.MeshLambertMaterial({ color: '#59406e', side: T.DoubleSide }), new T.MeshLambertMaterial({ color: '#48335c', side: T.DoubleSide })], seats = [], r;
      for (d = -180; d < 180; d += step) {
        if (Math.abs(d + step / 2) < 13) continue;
        for (r = 0; r < 7; r++) { var y = 1.3 + r * 0.95; strip(d, d + step, y, y, 1.5 + r * 1.5, 3 + r * 1.5, sm[r % 2]); strip(d, d + step, y, y + 0.95, 3 + r * 1.5, 3 + r * 1.5, sm[1]);
          var len = ring(d) * rad(step), k = Math.max(1, Math.floor(len / 1.05)); for (var i = 0; i < k; i++) if (Math.random() < 0.86) { var a = d + (i + 0.5) / k * step; seats.push([polar(a, ring(a) + 2.2 + r * 1.5, y), a]); } }
      }
      var body = new T.SphereGeometry(0.4, 7, 5), head = new T.SphereGeometry(0.25, 6, 5), pos = [], nor = [], hd = []; body.scale(0.95, 1.25, 0.7); body.translate(0, 0.36, 0); head.translate(0, 1.03, 0);
      [body.toNonIndexed(), head.toNonIndexed()].forEach(function (g, j) { pos.push.apply(pos, Array.from(g.attributes.position.array)); nor.push.apply(nor, Array.from(g.attributes.normal.array)); for (var i = 0; i < g.attributes.position.count; i++) hd.push(j); });
      var pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); pg.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); pg.setAttribute('hd', new T.Float32BufferAttribute(hd, 1));
      var pm = new T.MeshLambertMaterial(); pm.onBeforeCompile = function (s) { s.uniforms.uT = crowdU.uT; s.uniforms.uH = crowdU.uH;
        s.vertexShader = 'uniform float uT,uH;attribute float hd;varying float vh;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvh=hd;float ph=instanceMatrix[3][0]*3.1+instanceMatrix[3][2]*1.7;transformed.y+=abs(sin(uT*(5.+fract(ph)*3.)+ph))*uH*(.25+.75*fract(ph*7.3));');
        s.fragmentShader = 'varying float vh;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif(vh>.5)diffuseColor.rgb=mix(vec3(.36,.2,.14),vec3(.87,.64,.48),fract(diffuseColor.r*13.7+diffuseColor.g*5.3));'); };
      var im = new T.InstancedMesh(pg, pm, seats.length), M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1), pal = ['#ff9d3c', '#35d0ba', '#ff5d8f', '#ffe08a', '#8d7bff', '#f6f0e4', '#4fa3ff', '#d8604f'];
      seats.forEach(function (s, i) { q.setFromAxisAngle(up, -rad(s[1])); M.compose(s[0], q, one); im.setMatrixAt(i, M); im.setColorAt(i, new T.Color(pal[Math.floor(Math.random() * pal.length)])); }); im.frustumCulled = false; scene.add(im);
      var steel = new T.MeshLambertMaterial({ color: '#3c2550' });
      [-58, -30, 30, 58, 118, -118].forEach(function (a) { var g = new T.Group(), p = new T.Mesh(new T.CylinderGeometry(0.4, 0.7, 28, 8), steel); p.position.y = 14; g.add(p); var b = new T.Mesh(new T.BoxGeometry(8, 4, 0.6), steel); b.position.y = 29; g.add(b);
        for (var i = 0; i < 8; i++) { var l = new T.Mesh(new T.CircleGeometry(0.75, 12), new T.MeshBasicMaterial({ color: '#fffbe8', fog: false })); l.position.set(-3 + (i % 4) * 2, i < 4 ? 28 : 30, 0.35); g.add(l); } var s = glow('#ffe9b8', 26, 0.5); s.position.set(0, 29, 1); g.add(s); g.position.copy(polar(a, ring(a) + 17)); g.lookAt(0, 0, -20); g.rotation.x = g.rotation.z = 0; scene.add(g); g.rotation.y = Math.atan2(-g.position.x, -20 - g.position.z); });
    })();
    var bc = cv(1024, 448), bx = bc.getContext('2d'), bt = tex(bc);
    (function () { var g = new T.Group(), f = new T.Mesh(new T.BoxGeometry(27, 12.6, 1), new T.MeshLambertMaterial({ color: '#3c2550' })), p = new T.Mesh(new T.PlaneGeometry(25.6, 11.2), new T.MeshBasicMaterial({ map: bt, fog: false, toneMapped: false })); p.position.z = 0.55; g.add(f); g.add(p);
      [-9, 9].forEach(function (x) { var l = new T.Mesh(new T.BoxGeometry(1, 12, 1), f.material); l.position.set(x, -11, 0); g.add(l); }); g.position.set(0, 12.5, -R.FENCE_CF - 7); scene.add(g); })();
    /* The big board: { names: [a, b], cols: [a, b], runs: [a, b], note } */
    S.board = function (b) {
      var x = bx; x.fillStyle = '#160d24'; x.fillRect(0, 0, 1024, 448); x.fillStyle = 'rgba(255,255,255,.035)'; for (var i = 0; i < 448; i += 6) x.fillRect(0, i, 1024, 2);
      x.textBaseline = 'middle'; [0, 1].forEach(function (i) { var y = 88 + i * 108; x.fillStyle = b.cols[i]; x.fillRect(36, y - 38, 12, 76); x.font = '800 60px "Bricolage Grotesque",system-ui'; x.textAlign = 'left'; x.fillStyle = '#fff3dc'; x.fillText(b.names[i], 74, y, 700); x.textAlign = 'right'; x.font = '800 96px "Bricolage Grotesque",system-ui'; x.fillStyle = '#ffd23f'; x.fillText(String(b.runs[i]), 984, y + 4); });
      x.fillStyle = '#ff9d3c'; x.fillRect(36, 270, 952, 4); x.textAlign = 'center'; x.fillStyle = '#8ffaea'; x.font = '800 78px "Bricolage Grotesque",system-ui'; x.fillText(b.note || '', 512, 362, 940); bt.needsUpdate = true;
    };

    /* ---------- figures ---------- */
    var actors = [], drawsLeft = 0, plane = new T.PlaneGeometry(4.72, 4.72), camR = new T.Vector3();
    function byKey(k) { return root.SFA_FIGHTERS.filter(function (f) { return f.key === k; })[0] || root.SFA_FIGHTERS[0]; }
    function Actor(p, col, mitt, fine) { // fine: seen close up
      var me = this; this.fig = new FG.Figure(byKey(p.k), p.g, false, fine ? 5 : 3); this.fig.mitt = !!mitt; this.p = p; this.x = 0; this.z = 0; this.dir = 1; this.face = [1, 0]; this.due = Math.random() * 60; this.on = true; this.h = 0;
      var t = this.t = root.DB_SMOOTH.texture(this.fig.canvas, true), n = this.n = root.DB_SMOOTH.texture(this.fig.ncanvas, true); n.premultiplyAlpha = false;
      this.g = new T.Group(); this.m = new T.Mesh(plane, root.DB_SMOOTH.material(t, n, 1.05 / 230)); this.m.position.y = 2.36 - 18 * U; this.pivot = new T.Group(); this.pivot.add(this.m); this.g.add(this.pivot);
      this.sh = new T.Mesh(plane, new T.MeshBasicMaterial({ map: t, color: '#000000', transparent: true, opacity: 0.34, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); this.sh.position.set(0, 0.03, 0); this.g.add(this.sh);
      var r = new T.Mesh(new T.RingGeometry(0.62, 0.8, 32), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); r.rotation.x = -Math.PI / 2; r.position.y = 0.025; this.g.add(r); this.ring = r;
      scene.add(this.g); this.fig.step(1); this.fig.draw(); actors.push(me);
    }
    Actor.prototype.play = function (n, mood) { this.fig.play(n); if (mood) this.fig.mood = mood; else if (n === 'cheer') this.fig.mood = 'win'; else if (n === 'sad') this.fig.mood = 'hurt'; else this.fig.mood = 'fight'; this.due = 0; return this; };
    Actor.prototype.at = function (x, z) { this.x = x; this.z = z; this.go = null; return this; };
    Actor.prototype.look = function (x, z) { this.face = [x - this.x, z - this.z]; return this; };
    // run to x, z, arriving `ms` from now (after `wait` ms); then(): on arrival
    Actor.prototype.to = function (x, z, ms, wait, then) { this.go = { x0: this.x, z0: this.z, x: x, z: z, t: clock + (wait || 0), ms: Math.max(1, ms - (wait || 0)), then: then }; return this; };
    Actor.prototype.show = function (v) { this.on = v; this.g.visible = v; return this; };
    Actor.prototype.gone = function () { scene.remove(this.g); this.t.dispose(); this.n.dispose(); this.m.material.dispose(); actors.splice(actors.indexOf(this), 1); };
    Actor.prototype.tick = function (dt) {
      if (!this.on) return;
      if (this.go && clock >= this.go.t) { var g = this.go, u = Math.min(1, (clock - g.t) / g.ms); if (Math.abs(g.x - g.x0) + Math.abs(g.z - g.z0) > 0.4) { this.face = [g.x - g.x0, g.z - g.z0]; if (this.fig.name !== 'run' && u < 0.98) this.play('run'); } this.x = lerp(g.x0, g.x, u); this.z = lerp(g.z0, g.z, u); if (u >= 1) { this.go = null; if (this.fig.name === 'run') this.play('ready'); if (g.then) g.then(); } }
      this.fig.step(dt); this.due -= dt;
      if (this.due <= 0 && drawsLeft > 0 && !(root.DB_TEST && root.DB_TEST.blind)) { drawsLeft--; // a few redraws a frame, so ten figures never land on the same one
        this.fig.draw(); this.t.needsUpdate = this.n.needsUpdate = true; var n = this.fig.name; this.due = n === 'ready' || n === 'set' || n === 'sad' ? 45 : 15; }
      var side = this.face[0] * camR.x + this.face[1] * camR.z; if (Math.abs(side) > 0.12 * Math.hypot(this.face[0], this.face[1])) this.dir = side > 0 ? 1 : -1;
      this.g.position.set(this.x, this.h, this.z); var yaw = Math.atan2(cam.position.x - this.x, cam.position.z - this.z); this.pivot.rotation.y = yaw; this.m.scale.x = this.dir; this.m.material.uniforms.face.value = this.dir;
      // the shadow lies towards the camera side, away from the low sun
      this.sh.rotation.set(-Math.PI / 2, 0, 0); this.sh.scale.set(this.dir * (camR.x < 0 ? -1 : 1), -0.62, 1); this.sh.position.z = (2.36 - 18 * U) * 0.62; this.sh.position.y = 0.03 - this.h;
    };
    S.actor = function (p, col, mitt, fine) { return new Actor(p, col, mitt, fine); };

    /* ---------- ball, bat, rings, sparks ---------- */
    var ball = new T.Mesh(new T.SphereGeometry(0.13, 18, 14), new T.MeshBasicMaterial({ color: '#fffdf4', fog: false })), ballG = glow('#fff2c4', 0.9, 0.55); ball.add(ballG); ball.visible = false; scene.add(ball);
    var bs = new T.Mesh(new T.CircleGeometry(0.2, 16), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5 })); bs.rotation.x = -Math.PI / 2; bs.visible = false; scene.add(bs);
    var trail = [], tc = new T.Color('#ffffff'), i; for (i = 0; i < 40; i++) { var s0 = glow('#ffffff', 0.3, 0); scene.add(s0); trail.push(s0); } var tn = 0;
    S.ball = { fn: null, at: ball.position, hide: function () { this.fn = null; ball.visible = bs.visible = false; }, look: function (kind) { // each star pitch has its own look
      var c = { comet: '#ff6a2a', zigzag: '#ffe94a', ghost: '#b8a6ff', freeze: '#7fe9ff', star: '#ff4de1', hot: '#ffb03a' }[kind] || '#ffffff'; tc.set(c); ballG.material.color.set(kind ? c : '#fff2c4'); ballG.scale.setScalar(kind ? 1.7 : 0.9); this.kind = kind; } };
    var bat = new T.Group(); (function () { var pts = [[0, -0.05], [0.055, -0.05], [0.05, 0], [0.028, 0.05], [0.03, 0.42], [0.065, 0.72], [0.078, 1.02], [0.06, 1.1], [0, 1.12]].map(function (p) { return new T.Vector2(p[0], p[1]); });
      var m = new T.Mesh(new T.LatheGeometry(pts, 14), new T.MeshPhongMaterial({ color: '#d9a15c', shininess: 60 })); m.scale.setScalar(1.12); bat.add(m); bat.userData.m = m; bat.visible = false; scene.add(bat); })();
    var sw = { who: null, t: -1, star: false, to: new T.Vector3(0, R.ZONE.y, 0), an: 0 }, up = new T.Vector3(0, 1, 0), bd = new T.Vector3();
    S.bat = { hold: function (a) { sw.who = a; sw.t = -1; bat.visible = !!a; if (a) { var l = (a.p.g || {}).bat | 0; bat.userData.m.material.color.set(['#d9a15c', '#c0703a', '#cfd8e6', '#ffcf3a'][l]); bat.userData.m.material.emissive.set(l > 2 ? '#6a3a00' : '#000'); } }, // at: where the bat circle was, in zone units. The fat of the bat goes through that very spot
      swing: function (star, at) { sw.t = clock; sw.star = star; var w = L.zoneToWorld(at ? at.x : 0, at ? at.y : 0); sw.to.set(w.x, w.y, 0); if (sw.who) sw.who.fig.level = clamp(at ? at.y : 0, -1, 1); if (sw.who) sw.who.play('swing'); }, drop: function () { sw.who = null; bat.visible = false; }, };
    // the path of the bat: a bright sweep in the air that opens as the bat goes round, then fades
    var A0 = -110, A1 = 215, SW = 330, HIT = R.BAT_MS / SW, swG = new T.RingGeometry(0.42, 1.42, 64, 1, rad(A0), rad(A1 - A0)), swM = new T.Mesh(swG, new T.MeshBasicMaterial({ color: '#fff3dc', transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, fog: false, blending: T.AdditiveBlending })); swM.visible = false; swM.frustumCulled = false; scene.add(swM);
    var hv = new T.Vector3(), tq = new T.Quaternion(), tz = new T.Vector3();
    function batTick() {
      var a = sw.who, age = clock - sw.t; swM.visible = !!a && sw.t >= 0 && age < SW + 260; if (!a) return; var hx = a.fig.hands.x * U * a.dir;
      bat.position.set(a.x + camR.x * hx, a.fig.hands.y * U, a.z + camR.z * hx + 0.05);
      if (sw.t < 0) bd.set(-0.35 + Math.sin(clock / 300) * 0.05, 0.9, 0.42);
      else {
        // over the plate exactly BAT_MS after the key, then right round behind the batter
        var u = clamp(age / SW, 0, 1), hx2 = sw.to.x - bat.position.x, hz2 = sw.to.z - bat.position.z, ah = clamp(Math.atan2(-hz2, hx2) * 180 / Math.PI, -40, 60), far = Math.max(0.55, Math.hypot(hx2, hz2)), rise = clamp((sw.to.y - bat.position.y) / far, -1.3, 1.1);
        var an = u < HIT ? lerp(A0, ah, u / HIT) : lerp(ah, A1, 1 - Math.pow(1 - (u - HIT) / (1 - HIT), 2)), ar = rad(an);
        // the swing is a tilted circle: down to a low ball, up to a high one, level through the middle
        bd.set(Math.cos(ar), rise * Math.cos(rad(an - ah)) * (u < HIT ? 1 : 1 - 0.5 * clamp((u - HIT) * 1.6, 0, 1)) + Math.max(0, u - 0.7) * 1.6, -Math.sin(ar)).normalize();
        var near = Math.exp(-Math.pow((u - HIT) / 0.16, 2)); bat.position.lerp(hv.copy(sw.to).addScaledVector(bd, -0.95), near); // hands go where the ball needs them
        if (age <= R.BAT_MS + 20) swM.position.copy(bat.position); swM.rotation.set(-Math.PI / 2 + 0.12, 0, 0); swM.quaternion.premultiply(tq.setFromAxisAngle(tz.set(Math.sin(rad(ah)), 0, Math.cos(rad(ah))), Math.atan(rise)));
        swG.setDrawRange(0, Math.max(1, Math.round((an - A0) / (A1 - A0) * 64)) * 6); swM.material.color.set(sw.star ? '#ff4de1' : '#fff3dc'); swM.material.opacity = 0.36 * (1 - clamp((age - SW * 0.7) / 330, 0, 1));
        if (u > 0.05 && u < 0.85) puff(bat.position.clone().addScaledVector(bd.clone().normalize(), 1.2), 2, sw.star ? '#ff4de1' : '#fff3dc', 0.09, 0.8, 260, 0);
      }
      bat.quaternion.setFromUnitVectors(up, bd.normalize());
    }
    function mkRing(r0, r1, col, o) { var m = new T.Mesh(new T.RingGeometry(r0, r1, 48), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: o, depthTest: false, side: T.DoubleSide, fog: false })); m.renderOrder = 20; m.visible = false; scene.add(m); return m; }
    var circle = mkRing(0.9, 1, '#ffffff', 0.95), dot = mkRing(0, 0.07, '#ffffff', 0.95), aim = mkRing(0.9, 1, '#ffd23f', 0.9), tgt = mkRing(0.72, 1, '#ff5d8f', 0.95), land = mkRing(0.86, 1, '#ffd23f', 0.95), landIn = mkRing(0.8, 1, '#ffffff', 0.95), fill = mkRing(0, 0.9, '#ffffff', 0.12);
    [land, landIn].forEach(function (m) { m.rotation.x = -Math.PI / 2; });
    var zone = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthTest: false, fog: false })); zone.renderOrder = 19; zone.visible = false; scene.add(zone);
    (function () { var w = R.ZONE.w, h = R.ZONE.h, y = R.ZONE.y, k = 0.22, v = []; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) { var x = c[0] * w, yy = y + c[1] * h; v.push(x, yy, 0, x - c[0] * k, yy, 0, x, yy, 0, x, yy - c[1] * k, 0); }); zone.geometry.setAttribute('position', new T.Float32BufferAttribute(v, 3)); })();
    function put(m, z, r) { var w = L.zoneToWorld(z.x, z.y); m.position.set(w.x, w.y, 0.02); m.scale.set(r * R.ZONE.w, r * R.ZONE.h, 1); m.visible = true; }
    // the batter's cold spot: a cool blue patch in one corner, shown with the zone
    var cold = mkRing(0, 1, '#1492ff', 0.58), coldR = mkRing(0.86, 1, '#bfe6ff', 0.95), coldAt = null; cold.renderOrder = coldR.renderOrder = 18;
    S.cold = function (c) { coldAt = c || null; S.zone(zone.visible); };
    S.zone = function (v) { zone.visible = v; cold.visible = coldR.visible = !!(v && coldAt); if (v && coldAt) { put(cold, coldAt, R.COLD.r); put(coldR, coldAt, R.COLD.r); } };
    S.circle = function (z, r, col) { if (!z) { circle.visible = dot.visible = fill.visible = false; return; } put(circle, z, r); put(fill, z, r); put(dot, z, 1); [circle, dot, fill].forEach(function (m) { m.material.color.set(col || '#ffffff'); }); };
    S.aim = function (z, r, now) { if (!z) { aim.visible = false; return; } put(aim, z, r); aim.material.color.set(now ? '#5dff9b' : '#ffd23f'); }; // now: green at the moment to swing
    S.target = function (z) { if (!z) { tgt.visible = false; return; } put(tgt, z, 0.3 + Math.sin(clock / 160) * 0.03); };
    // the catch: a still ring where the ball will come down, and one that closes on it (u 1 to 0)
    S.landing = function (p, u, good) { if (!p) { land.visible = landIn.visible = false; return; } land.position.set(p[0], 0.06, p[2]); landIn.position.copy(land.position); land.scale.setScalar(1.7); landIn.scale.setScalar(1.7 + Math.max(0, u) * 9); land.visible = landIn.visible = true; land.material.color.set(good ? '#5dff9b' : '#ffd23f'); };
    // the gold ring over the fence: a home run through it earns a star. deg: where round the park; null hides it
    var bull = new T.Group(), bullM = new T.Mesh(new T.TorusGeometry(4.3, 0.42, 12, 40), new T.MeshLambertMaterial({ color: '#ffcf3a', emissive: '#a86a00' })), bullT = new T.Mesh(new T.TorusGeometry(2.4, 0.2, 10, 32), new T.MeshLambertMaterial({ color: '#ff5d8f', emissive: '#7a1f45' })); bull.add(bullM); bull.add(bullT); bull.add(glow('#ffd98a', 15, 0.35)); bull.visible = false; scene.add(bull); var bullPop = 0;
    S.bull = function (deg) { if (deg == null) { bull.visible = false; return; } bull.visible = true; bullPop = 0; bull.position.copy(polar(deg, L.fenceAt(deg) + 3, 10.5)); bull.lookAt(0, 6, 0); };
    S.bullseye = function () { if (!bull.visible) return; bullPop = clock; puff(bull.position, 160, ['#ffd23f', '#ffffff', '#ff5d8f'], 0.8, 15, 1300, 5); };
    // trackpad position on the screen → zone units
    var ray = new T.Raycaster(), pz = new T.Plane(new T.Vector3(0, 0, 1), 0), hitP = new T.Vector3();
    S.toZone = function (cx, cy) { var r = ren.domElement.getBoundingClientRect(); cam.updateMatrixWorld(); ray.setFromCamera({ x: (cx - r.left) / r.width * 2 - 1, y: 1 - (cy - r.top) / r.height * 2 }, cam); if (!ray.ray.intersectPlane(pz, hitP)) return null; return { x: hitP.x / R.ZONE.w, y: (hitP.y - R.ZONE.y) / R.ZONE.h }; };

    var N = 1400, pp = new Float32Array(N * 3), pc = new Float32Array(N * 4), ps = new Float32Array(N), parts = [], pi = 0, pg2 = new T.BufferGeometry(), col = new T.Color(); for (i = 0; i < N; i++) parts.push({ l: 0 });
    pg2.setAttribute('position', new T.BufferAttribute(pp, 3)); pg2.setAttribute('pc', new T.BufferAttribute(pc, 4)); pg2.setAttribute('ps', new T.BufferAttribute(ps, 1));
    var pts = new T.Points(pg2, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: 700 } }, vertexShader: 'attribute vec4 pc;attribute float ps;varying vec4 c;uniform float h;void main(){c=pc;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=ps*h/-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec4 c;void main(){vec2 p=gl_PointCoord-.5;if(c.a<.01||max(abs(p.x),abs(p.y))>.5)discard;gl_FragColor=c;}' })); pts.frustumCulled = false; scene.add(pts);
    // n square sparks at p: speed v, size s, life ms, gravity g
    function puff(p, n, c, s, v, ms, g, upv) { for (var i = 0; i < n; i++) { var q = parts[pi = (pi + 1) % N], a = rnd(0, 6.28), b = rnd(-1, 1), k = Math.sqrt(1 - b * b) * v * rnd(0.3, 1); q.x = p.x; q.y = p.y; q.z = p.z; q.vx = Math.cos(a) * k; q.vz = Math.sin(a) * k; q.vy = b * v * rnd(0.3, 1) + (upv || 0); q.l = q.m = ms * rnd(0.6, 1); q.s = s * rnd(0.6, 1.2); q.g = g == null ? 9 : g; q.c = Array.isArray(c) ? c[Math.floor(Math.random() * c.length)] : c; } }
    S.burst = function (kind, p) {
      p = p || ball.position; if (Array.isArray(p)) p = { x: p[0], y: p[1], z: p[2] };
      if (kind === 'hit') puff(p, 26, ['#ffffff', '#ffe08a', '#ffb03a'], 0.07, 7, 380, 6);
      else if (kind === 'perfect') { puff(p, 70, ['#ffffff', '#ffe08a', '#ff5d8f', '#35d0ba'], 0.09, 11, 650, 6); }
      else if (kind === 'dust') puff({ x: p.x, y: 0.15, z: p.z }, 22, ['#e2ab74', '#c98658', '#f0c894'], 0.16, 2.6, 620, 1.5, 1.2);
      else if (kind === 'pop') puff(p, 16, ['#ffffff', '#f0c894'], 0.08, 4, 320, 5);
      else if (kind === 'confetti') for (var i = 0; i < 6; i++) puff({ x: rnd(-14, 14), y: rnd(8, 14), z: rnd(-34, -6) }, 34, ['#ff5d8f', '#ffd23f', '#35d0ba', '#8d7bff', '#ffffff'], 0.17, 5, 2600, 2.4);
    };
    var rockets = [];
    S.fireworks = function (n) { for (var i = 0; i < n; i++) rockets.push({ t: clock + i * 330 + rnd(0, 200), p: { x: rnd(-46, 46), y: rnd(26, 48), z: -R.FENCE_CF - rnd(8, 30) }, c: ['#ff5d8f', '#ffd23f', '#35d0ba', '#8d7bff', '#ff9d3c'][i % 5] }); };

    /* ---------- the cameras ---------- */
    var cp = new T.Vector3(0, 12, 26), cl = new T.Vector3(0, 2, -20), want = { p: cp.clone(), l: cl.clone(), f: 40, k: 4 }, fov = 40, shake = 0, view = 'orbit', kick = 0;
    S.view = function (v, o) { var cut = o && o.cut; view = v; S.vo = o || {}; if (cut) { aimCam(0); cp.copy(want.p); cl.copy(want.l); fov = want.f; } };
    S.shake = function (v) { shake = Math.max(shake, v); }; S.punch = function (v) { kick = v; };
    function aimCam() {
      var b = ball.position, o = S.vo || {}, a;
      if (view === 'bat') { want.p.set(0.5, 1.78, 4.9); want.l.set(0.12, 1.12, -17); want.f = 38; want.k = 5; }
      else if (view === 'pitch') { want.p.set(3.55, 3.3, -33); want.l.set(-0.2, 0.95, 0); want.f = 9.6; want.k = 5; }
      else if (view === 'chase') { a = clamp(-b.z / 80, 0, 1); want.p.set(b.x * 0.55, 6 + Math.max(0, b.y) * 0.45 + a * 6, b.z * 0.62 + 17); want.l.set(b.x, Math.max(1, b.y * 0.9), b.z); want.f = 42; want.k = 3.6; }
      else if (view === 'infield') { want.p.set(0, 15, 17); want.l.set(0, 0, -17); want.f = 50; want.k = 2.6; }
      else if (view === 'base') { a = o.at; if (o.wide) want.p.set(a[0] * 0.45, 4.2, a[1] * 0.3 + 9); else want.p.set(a[0] * 0.75 + (o.side || 1.5), 2.3, a[1] * 0.8 + 6.5); // wide: the runner coming down the line too
        want.l.set(a[0], 1.1, a[1]); want.f = 36; want.k = 6; }
      else if (view === 'actor') { a = o.a; want.p.set(a.x + 2.3, 1.7, a.z + 4.4); want.l.set(a.x, 1.25, a.z); want.f = 38; want.k = 4; }
      else { a = clock / 1000 * 0.07; want.p.set(Math.sin(a) * 34, 13 + Math.sin(a * 1.7) * 4, 8 + Math.cos(a) * 14); want.l.set(0, 4, -34); want.f = 46; want.k = 1.5; }
      // narrow windows see the same width as a 16:9 one
      if (W / H < 1.6) want.f = 2 * Math.atan(Math.tan(rad(want.f / 2)) * 1.6 / (W / H)) * 180 / Math.PI;
    }

    /* ---------- the clock ---------- */
    S.now = function () { return clock; };
    S.slow = function (k, ms) { scale = ms > 0 ? k : 1; slowLeft = ms; }; // ms of real time; k above 1 hurries
    S.wait = function (ms) { return new Promise(function (r) { waits.push({ t: clock + ms, r: r }); }); };
    S.until = function (f) { return new Promise(function (r) { waits.push({ f: f, r: r }); }); };
    S.each = function (f) { hooks.push(f); return function () { var i = hooks.indexOf(f); if (i >= 0) hooks.splice(i, 1); }; };
    S.hype = function (v) { hype = v; }; S.cheer = function (v) { cheer = Math.max(cheer, v); };
    S.paused = false;
    // a computer that can't keep up draws a little less: first the soft shadows go, then some sharpness
    var slowN = 0, frameN = 0, easier = 0;
    function pace(ms) {
      if (root.DB_TEST || document.hidden || ms > 400) return; frameN++; if (ms > 27) slowN++;
      if (frameN < 180) return; if (slowN > 90 && easier < 3) { easier++; if (easier === 1) { root.DB_SMOOTH.soft = false; root.SFA_PAINT.QUALITY[2].R = 3; } else { ren.setPixelRatio(easier === 2 ? Math.min(1.25, root.devicePixelRatio || 1) : 0.85); size(); } } frameN = slowN = 0;
    }
    function frame(t) {
      if (dead) return; requestAnimationFrame(frame); pace(t - (last || t));
      var real = Math.min(100, t - (last || t)) * (root.DB_TEST && root.DB_TEST.k || 1); last = t; // ?test can run faster than life
      if (S.paused) real = 0;
      if (slowLeft > 0) { slowLeft -= real; if (slowLeft <= 0) scale = 1; }
      var dt = real * scale, i, k; clock += dt; camR.set(1, 0, 0).applyQuaternion(cam.quaternion); camR.y = 0; camR.normalize();
      hooks.slice().forEach(function (f) { f(dt, clock); });
      for (i = waits.length - 1; i >= 0; i--) { var w = waits[i]; if (w.f ? w.f() : clock >= w.t) { waits.splice(i, 1); w.r(); } }
      var B = S.ball; if (B.fn) { var p = B.fn(clock); if (p) { ball.visible = true; ball.position.set(p.x, p.y, p.z); ball.material.opacity = 1; ball.visible = !p.hide; bs.visible = !p.hide; bs.position.set(p.x, 0.03, p.z); var hs = clamp(1 + p.y * 0.05, 1, 3); bs.scale.setScalar(hs); if (!p.held && !p.hide) { var q = trail[tn = (tn + 1) % trail.length]; q.position.copy(ball.position); q.material.opacity = 0.55; q.userData.s = 0.3 * (B.kind ? 2 : 1) * clamp(-p.z / 26, 1, 3.4); q.material.color.copy(tc); if (B.kind && B.kind !== 'ghost') puff(ball.position, 1, '#' + tc.getHexString(), 0.1, 1, 350, 0); } } }
      trail.forEach(function (q) { q.material.opacity = Math.max(0, q.material.opacity - dt / 420); q.visible = q.material.opacity > 0; q.scale.setScalar((q.userData.s || 0.3) * (0.4 + q.material.opacity)); });
      drawsLeft = 4; actors.sort(function (a, b) { return a.due - b.due; }).forEach(function (a) { a.tick(dt); }); batTick();
      for (i = 0; i < N; i++) { var a = parts[i]; if (a.l > 0) { a.l -= dt; a.vy -= a.g * dt / 1000; a.x += a.vx * dt / 1000; a.y += a.vy * dt / 1000; a.z += a.vz * dt / 1000; if (a.y < 0.04) { a.y = 0.04; a.vy *= -0.3; a.vx *= 0.7; a.vz *= 0.7; } k = clamp(a.l / a.m * 1.6, 0, 1); col.set(a.c); pc[i * 4] = col.r; pc[i * 4 + 1] = col.g; pc[i * 4 + 2] = col.b; pc[i * 4 + 3] = k; ps[i] = a.s; pp[i * 3] = a.x; pp[i * 3 + 1] = a.y; pp[i * 3 + 2] = a.z; } else pc[i * 4 + 3] = 0; }
      ['position', 'pc', 'ps'].forEach(function (n) { pg2.attributes[n].needsUpdate = true; });
      for (i = rockets.length - 1; i >= 0; i--) if (clock >= rockets[i].t) { var f = rockets.splice(i, 1)[0]; puff(f.p, 60, [f.c, '#ffffff', f.c], 0.9, 17, 1500, 6); if (S.onboom) S.onboom(); }
      cheer = Math.max(0, cheer - real / 3800); crowdU.uT.value = clock / 1000; crowdU.uH.value = lerp(crowdU.uH.value, hype * 0.35 + cheer, 0.12);
      if (bull.visible) { bullT.rotation.z = clock / 900; var bk = bullPop ? 1 + (clock - bullPop) / 260 : 1 + Math.sin(clock / 420) * 0.05; bull.scale.setScalar(bk); if (bk > 2.6) bull.visible = false; }
      balloons.forEach(function (b, n) { b.position.y = b.userData.y + Math.sin(clock / 2600 + n * 2) * 2.5; });
      aimCam(); k = 1 - Math.exp(-want.k * real / 1000); cp.lerp(want.p, k); cl.lerp(want.l, k); fov = lerp(fov, want.f, k); shake = Math.max(0, shake - real / 420); kick = Math.max(0, kick - real / 300);
      cam.position.copy(cp); cam.position.x += rnd(-1, 1) * shake * 0.12; cam.position.y += rnd(-1, 1) * shake * 0.12; cam.lookAt(cl); cam.fov = fov * (1 - kick * 0.06); cam.updateProjectionMatrix();
      if (!(root.DB_TEST && root.DB_TEST.blind)) ren.render(scene, cam);
    }
    function size() { W = el.clientWidth || 1; H = el.clientHeight || 1; ren.setSize(W, H, false); cam.aspect = W / H; pts.material.uniforms.h.value = H * ren.getPixelRatio() * 1.3; }
    var ro = new ResizeObserver(size); ro.observe(el); size(); aimCam(); cp.copy(want.p); cl.copy(want.l); requestAnimationFrame(frame);
    S.clear = function () { actors.slice().forEach(function (a) { a.gone(); }); S.bat.drop(); S.ball.hide(); S.circle(null); S.aim(null); S.target(null); S.landing(null); S.cold(null); S.zone(false); S.bull(null); hooks.length = 0; waits.length = 0; rockets.length = 0; scale = 1; slowLeft = 0; };
    S.destroy = function () { dead = true; ro.disconnect(); ren.dispose(); ren.domElement.remove(); };
    S.screen = function (x, y, z) { var v = new T.Vector3(x, y, z).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, off: v.z > 1 }; };
    return S;
  }
  root.DB_PARK = { create: create };
})(window);
