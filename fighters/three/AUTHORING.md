# Building a 3D fighter

Every fighter is two files of its own, plus the mesh they bake:

- `sculpt/<key>.js` runs in Node. It sculpts the body and writes `mesh/<key>.bin` and `mesh/<key>.json`.
- `cast/<key>.js` runs in the browser. It holds the stance, clips, moving parts (cape, tail, water) and attacks.

Copy the shape of `kes` and `nova`, never their content. The shared files (`engine/`, `sculpt/sdf.js`, `bake.js`, `human.js`, `tools/`) are read only for a fighter's author: if something is missing, build it inside your own two files.

## The bar
Someone who sees the black outline alone, or one second of movement with the colours off, must know who it is. That means:

- **Shape:** a silhouette no one else has. Look at the fighter's current pixel version (`../cast/<key>.js` for colours, poses and every move's comment) and keep who they are, then push it further than pixels could.
- **Finish:** as rich as Nova. Layered costume, trims, buckles, seams, folds, engraved lines, baked creases, a face with character. No bare primitive shapes.
- **Movement:** its own stance, idle, footwork, block, dodge, win pose and way of falling. Don't lean on `MOVES.common`; use it only for `up` if it truly suits the body.
- **Attacks:** two different light attacks, one heavy and **three specials**, none of which looks like another fighter's or like another of its own.
- **No maths on screen:** no numbers, equations, operators, graphs or axes in the arena. No words either.
- Friendly for 13-year-olds: no blood, no real weapons, nothing cruel. Slapstick is good.

## Sculpting
Metres, y up, feet at y 0, facing +z, the fighter's left is +x. Heights: small fighters 1.3 to 1.5, most 1.7 to 1.8, big 1.9 to 2.1 (Kes 1.75, Nova 1.95).

`sdf.js` shapes are functions of a point: `sph ell cap(a,b,r1,r2) box(c,half,round) tor cyl(c,R,h,axis,round) pl(n,d)`; joined with `u su(k,...)` (smooth) `sub(a,b,k) sis(k,...)` (smooth intersection, use it for straps and armour so edges stay clean) `off(f,o)` (thicker) `disp(f,g)` (surface detail) `mir(f)` (mirror x) `rot(f,centre,degrees)`; `blade(points,width,thickness,up)` makes thin swept shapes such as hair, ears and fins directly (use as `raw:`).
A costume layer is `sis(k, off(body,thick), p=>-off(body,inner)(p), cuts...)`.

A part: `{n, f, box:[lo,hi], c, b, h, mr, k, ao, noAO, raw}`.
- `c` colour: hex, or `(p,normal)=>hex | [r,g,b]` 0..1. `mr`: `[metal, rough, glow, skinSoftness]` or a function. Gold `[.72,.3]`, cloth `[0,.8]`, skin `[0,.55,0,1]`, wet or glass `[.1,.08]`, neon glow `[0,.5,3]` (glow up to 1 in the file; use bright colours).
- `b` bone name, or a list for parts that bend (weights come from the distance to each bone's capsule in `skin`; `k` sets how sharply).
- `h` grid size: faces .0042 to .005, details .005 to .007, limbs and cloth .009 to .012. The box must hold the whole part or it is cut open.

`human.js` gives a whole posed body (`legs pelvis torso arm fore fist neck face ears eyes skull`) and its bones from a few measurements. Use it for people. For other bodies make your own `bones` (`name:[parent,[x,y,z]]`) and `skin` (`name:[from,to,radius]`). `hips`, `chest` and `head` must exist: the engine aims at them. Add bones for anything that should swing or be animated.
Faces: `H.decals` puts drawn eyes and a mouth on the head. A fighter with a different face makes its own `decals` (`{n,b,f,c,s,nx,ny}` laid onto surface `f` along -z) and `look.draw(part, expression, ctx, canvas)`; expressions are calm, shout, smirk, hurt.
Budget: at most 110,000 points and 1.9 MB (the bake says so). Aim for 60,000 to 95,000.

## The cast file
```js
(window.CAST=window.CAST||{}).kes=(()=>{ ...; return {name,title,specials:['','',''],arm,size,fx:{hi:'#hex'},look,clips,setup(f,K){...return(dt,T)=>{}},reset(f,K),drop(f,K),pose,mirror,attacks}})();
```
- `clips`: `idle intro light light2 heavy special1 special2 special3 hit fly up block dodge win`. A clip is keys `{t,p,x,y,rx,ry,e,f}`; read the top of `engine/moves.js`. `e`: `in out io lin`. `f`: the face. `fly` ends lying down about 1.95 m back (`x:-1.95`), `up` starts from exactly that pose at `x:0`. `intro` ends in the stance.
- Good hits: a clear wind-up (.15 to .25 s), a strike in .05 to .08 s, a held pose, then a slower return. Overshoot. Twist hips and chest against each other. Never slide feet.
- `pose(f,p,K)`: only for bodies that aren't people. Set `f.bones[...]` from your own pose keys (numbers and arrays blend by name); `ENG.ik`, `ENG.pose` (skips missing limbs), `ENG.setE` help. `mirror(p)` makes the right-hand version.
- `setup` makes moving parts: `f.add(object3D or dyn part)`; `DYN.cloth ribbon wing`; return a step run each frame. `ENG.lit({plain:1,...})` is the material for your own meshes. `f.show(0|1)` hides or shows the whole fighter (props that were hidden stay hidden), `f.wp(bone,[offset])` is a point in the world, `f.near('ha')` the arm or leg nearer the camera, `f.path=t=>[x,y]` moves them freely (set it back to null).
- `reset` puts every prop back: it runs at the start of each fight and can interrupt anything. Attacks can be cut short too, so nothing may be left visible or moving.

An attack is `name(a,d,K){...return seconds}`. `a` attacks, `d` defends, `a.dir` is 1 facing right and -1 facing left; `sx(a,[x,y,z])` mirrors x. Take what you need from `K` (the list is `KIT` in `engine/game.js`): `at(t,f) during(t,f) shot(seconds,(u,t)=>({p,l,f,r}))` for cameras, `FX.puff trail burst rocks setCurve pillar`, `glow slow stop shake lines flash hype card(i,a) SND.play`.
- **Damage comes only from `strike(a,d,point,level,{share,hold})`**: level 0, 1, 2 for light, heavy, special. If an attack touches more than once, the `share`s must add up to 1; use `hold:1` on every contact but the last, or while they are in the air. `juggle(d,{v,x})` throws them up and `j.drop()` brings them down.
- Lights also run in sparring, guarded: `strike` handles it. Lights must not use `shot`, `card` or `slow`.
- Every special calls `card(i,a)` with its number, 0 to 2.
- Lengths: lights .8 to 1.1 s, heavy 1.6 to 2.4 s, specials 4 to 5.8 s. Fighters stand at x = -1.25 and 1.25, and end there: the return value is when both are home and idle again (a knocked-down fighter needs about 2.2 s from a heavy, 2.3 s from `drop()`).
- Specials are small films: a build-up shot, a surprise, the big hit with `flash`/`lines` (the kit does it at level 2), and an aftermath. Cut between 3 to 6 camera shots. Keep faces and the hit in frame.
- Own a colour (`fx.hi`) and own shapes. Don't cover the hit with effects.

## Seeing it
Needs three@0.160.0 (`THREE_JS` env for its path; the default works here). Look at every pose, not just the hits.
```
node sculpt/<key>.js                 # V=1 lists parts and sizes
node tools/view.js <key> out.png     # four sides;  add  head  for faces
node tools/shots.js out.png <key> nova light 0.1,0.2,0.3      # frames of an attack
ZOOM=1 node tools/shots.js out.png <key> nova idle 0,0.4,0.8 clip   # frames of a clip, close
SIDE=B ... attacks from the right;  SPAR=1 ... guarded
node tools/check.js <key>            # the rules above, tested. It must say PASS
python3 tools/join.py all.png a.png b.png   # stack sheets into one picture
```
Put pictures outside the repository.
