/* Loading, lighting and posing the sculpted fighters. */
const ENG=(()=>{
const strip=(a,b)=>{const c=Object.assign(a,b);delete c.plain;return c};const V3=THREE.Vector3,Q4=THREE.Quaternion,v3=(a,b,c)=>Array.isArray(a)?new V3(...a):new V3(a,b,c);
const U={rim:{value:new THREE.Color(1.25,.55,.28)},rimDir:{value:new V3(0,.35,-1)},flash:{value:0},time:{value:0},inkPx:{value:1.6},res:{value:new THREE.Vector2(1280,720)}};
// a painted look on physical light: banded key light, a warm edge light from the sunset, baked creases
function lit(o){const m=new THREE.MeshStandardMaterial(strip({color:0xffffff,envMapIntensity:1.15},o));m.own={flash:{value:0},hue:{value:new THREE.Vector3(0,1,1)}};
 m.customProgramCacheKey=()=>(o&&o.plain?'plain ':'body ')+m.onBeforeCompile.toString(); // the two kinds must never share a compiled shader
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uRim:U.rim,uRimDir:U.rimDir,uFlash:m.own.flash,uHue:m.own.hue});
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
   ${o&&o.plain?'':'attribute vec4 aCol;attribute vec4 aMR;'} varying vec4 vCol;varying vec4 vMR;varying vec3 vBind;`).replace('#include <begin_vertex>',`#include <begin_vertex>
   ${o&&o.plain?'vCol=vec4(1.);vMR=vec4(0.,.8,0.,0.);':'vCol=aCol;vMR=aMR;'} vBind=position;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   varying vec4 vCol;varying vec4 vMR;varying vec3 vBind;uniform vec3 uRim;uniform vec3 uRimDir;uniform float uFlash;uniform vec3 uHue;
   float hs(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
   float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
  .replace('#include <color_fragment>',o&&o.plain?'#include <color_fragment>':`vec3 base=pow(vCol.rgb,vec3(2.2));if(uHue.x>.001&&vMR.w<.5){float ang=uHue.x*6.2832,cs=cos(ang),sn=sin(ang);vec3 ax=vec3(.57735);base=max(vec3(0.),base*cs+cross(ax,base)*sn+ax*dot(ax,base)*(1.-cs));}float wear=ns(vBind*38.)*.6+ns(vBind*130.)*.4;base*=mix(.86,1.1,wear);
   float ao=vCol.a;base*=mix(vec3(.36,.24,.36),vec3(1.),smoothstep(.12,.92,ao));diffuseColor.rgb*=base;`)
  .replace('#include <roughnessmap_fragment>',o&&o.plain?'#include <roughnessmap_fragment>':'float roughnessFactor=clamp(vMR.y+(wear-.5)*.22,.05,1.);')
  .replace('#include <metalnessmap_fragment>',o&&o.plain?'#include <metalnessmap_fragment>':'float metalnessFactor=vMR.x;')
  .replace('#include <lights_physical_pars_fragment>',THREE.ShaderChunk.lights_physical_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );','float dotRaw=dot(geometryNormal,directLight.direction);float dotNL=mix(saturate(dotRaw),smoothstep(-.02,.1,dotRaw)*.62+smoothstep(.42,.56,dotRaw)*.3,.72-.42*vMR.w);').replace('reflectedLight.directSpecular += irradiance * BRDF_GGX','reflectedLight.directSpecular += min(vec3(5.),saturate(dotRaw)*directLight.color*3.1416)*mix(.16,1.,smoothstep(.62,.4,vMR.y)) * BRDF_GGX'))
  .replace('#include <opaque_fragment>',`vec3 vd=normalize(vViewPosition);float fr=1.-saturate(dot(normal,vd));vec3 rd=normalize((viewMatrix*vec4(uRimDir,0.)).xyz);
   float r=smoothstep(.68,.86,fr)*smoothstep(-.1,.45,dot(normal,rd)+.28);outgoingLight+=uRim*r*(.25+.75*diffuseColor.rgb)*mix(.4,1.,smoothstep(.7,.45,vMR.y))${o&&o.plain?'':'*smoothstep(.2,.7,vCol.a)'};
   ${o&&o.plain?'':'outgoingLight+=diffuseColor.rgb*vMR.z*2.;'} outgoingLight=min(outgoingLight,vec3(5.));outgoingLight=mix(outgoingLight,vec3(1.7,1.6,1.4),uFlash);
   #include <opaque_fragment>`)};return m}
function ink(own){const m=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{px:U.inkPx,res:U.res,uFlash:own.flash},vertexShader:`#include <common>
 #include <skinning_pars_vertex>
 attribute vec4 aCol;uniform float px;uniform vec2 res;varying vec3 vC;
 void main(){
 #include <beginnormal_vertex>
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <begin_vertex>
 #include <skinning_vertex>
 vec4 mv=modelViewMatrix*vec4(transformed,1.);vec3 n=normalize(normalMatrix*objectNormal);vec4 c=projectionMatrix*mv;vec2 d=normalize((projectionMatrix*vec4(n,0.)).xy+1e-5);
 float w=clamp(px*mix(1.35,.6,smoothstep(2.5,9.,-mv.z)),.7,4.);c.xy+=d*w*2./res*c.w;c.z+=.0004*c.w;gl_Position=c;vC=pow(aCol.rgb,vec3(2.2));}`,fragmentShader:`varying vec3 vC;uniform float uFlash;void main(){gl_FragColor=vec4(mix(vC*.05+vec3(.012,.004,.016),vec3(1.2),uFlash),1.);}`});
 return m}
function geo(h,buf){let o=0;const n=h.n,take=(T,k)=>{const a=new T(buf,o,n*k);o+=Math.ceil(a.byteLength/4)*4;return a},g=new THREE.BufferGeometry();
 const p=take(Uint16Array,3),nr=take(Int8Array,4),c=take(Uint8Array,4),mr=take(Uint8Array,4),si=take(Uint8Array,4),sw=take(Uint8Array,4),ix=new Uint32Array(buf,o,h.ni),P=new Float32Array(n*3);
 for(let i=0;i<n*3;i++)P[i]=p[i]/65535*h.sc+h.lo[i%3];
 g.setAttribute('position',new THREE.BufferAttribute(P,3));const N=new Int8Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)N[i*3+k]=nr[i*4+k];g.setAttribute('normal',new THREE.BufferAttribute(N,3,true));
 g.setAttribute('aCol',new THREE.BufferAttribute(c,4,true));g.setAttribute('aMR',new THREE.BufferAttribute(mr,4,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4,true));g.setIndex(new THREE.BufferAttribute(ix,1));g.computeBoundingSphere();g.boundingSphere.radius*=2;return g}
function make(h,buf,look){const g=geo(h,buf),bones={},list=[],rest={};
 h.bones.forEach(b=>{const o=new THREE.Bone();o.name=b.n;bones[b.n]=o;list.push(o);rest[b.n]=v3(b.at);if(b.p){bones[b.p].add(o);o.position.copy(rest[b.n]).sub(rest[b.p])}else o.position.copy(rest[b.n])});
 const root=new THREE.Group(),body=new THREE.Group();root.add(body);body.add(bones.hips);body.updateMatrixWorld(true);const sk=new THREE.Skeleton(list);
 const mat=lit();const me=new THREE.SkinnedMesh(g,mat);me.castShadow=true;me.receiveShadow=true;me.frustumCulled=false;body.add(me);me.bind(sk,new THREE.Matrix4());
 const ou=new THREE.SkinnedMesh(g,ink(mat.own));ou.frustumCulled=false;body.add(ou);ou.bind(sk,new THREE.Matrix4());
 const F={h,root,body,bones,rest,mesh:me,ink:ou,mat,faces:{}};
 h.dec.forEach(d=>{const dg=new THREE.BufferGeometry(),uv=[],ix=[];for(let j=0;j<=d.ny;j++)for(let i=0;i<=d.nx;i++)uv.push(i/d.nx,1-j/d.ny);for(let j=0;j<d.ny;j++)for(let i=0;i<d.nx;i++){const a=j*(d.nx+1)+i,b=a+1,c=a+d.nx+1,e=c+1;ix.push(a,c,b,b,c,e)}
  const at=rest[d.b];dg.setAttribute('position',new THREE.Float32BufferAttribute(d.P.map((x,i)=>x-at.getComponent(i%3)),3));dg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));dg.setIndex(ix);dg.computeVertexNormals();
  const tx={},mt=lit({plain:1,transparent:true,roughness:.55,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false});mt.own.flash=mat.own.flash;const x=new THREE.Mesh(dg,mt);x.receiveShadow=true;x.renderOrder=2;bones[d.b].add(x);
  for(const k of look.faces)tx[k]=look.draw?cel(d.n,k,look):face(d.n,k,look);mt.map=tx[look.faces[0]];F.faces[d.n]={mt,tx,mesh:x}});
 F.face=k=>{if(F.fk===k)return;F.fk=k;for(const n in F.faces)F.faces[n].mt.map=F.faces[n].tx[k]};
 rig(F);return F}
// a fighter with a face of its own draws it: look.draw(part, expression, canvas 2d context, 256 square canvas)
function cel(n,k,L){const c=document.createElement('canvas');c.width=c.height=256;L.draw(n,k,c.getContext('2d'),c,face);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
// faces are drawn like animation cels: a few expressions each
function face(n,k,L){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.lineCap=x.lineJoin='round';
 if(n==='mouth'){c.height=160;const K=L.lip;if(k==='shout'||k==='hurt'){x.fillStyle='#3a0d14';x.beginPath();const o=k==='shout'?1:.62;x.moveTo(58,56);x.quadraticCurveTo(128,40,198,56);x.quadraticCurveTo(190,56+92*o,128,58+92*o);x.quadraticCurveTo(66,56+92*o,58,56);x.fill();x.save();x.clip();x.fillStyle='#fff8ee';x.fillRect(50,40,156,28);if(k==='hurt')x.fillRect(50,96,156,40);x.fillStyle='#d2525e';if(k==='shout'){x.beginPath();x.ellipse(128,150,46,34,0,0,7);x.fill()}x.restore();x.strokeStyle=K;x.lineWidth=9;x.stroke()}
  else{x.strokeStyle=K;x.lineWidth=7;x.beginPath();x.moveTo(62,74);if(k==='smirk'){x.quadraticCurveTo(140,92,196,56)}else{x.quadraticCurveTo(128,82,194,72)}x.stroke()}}
 else{const f=n==='eyeL'?1:-1;x.translate(128,0);x.scale(f,1);x.translate(-128,0); // drawn as the left eye: outer corner on the right
  const open=k==='hurt'?.0:k==='shout'?1.12:k==='smirk'?.72:.88,ang=k==='hurt'?-14:k==='shout'?30:22,cy=166;
  if(open>0){x.save();x.beginPath();x.moveTo(40,cy+14);x.quadraticCurveTo(110,cy-62*open,214,cy-18);x.quadraticCurveTo(196,cy+44,120,cy+40);x.quadraticCurveTo(66,cy+38,40,cy+14);x.fillStyle='#fffaf0';x.fill();x.clip();const g=x.createLinearGradient(0,cy-40,0,cy+45);g.addColorStop(0,L.iris[0]);g.addColorStop(1,L.iris[1]);x.fillStyle=g;x.beginPath();x.ellipse(120,cy,37,43,0,0,7);x.fill();x.lineWidth=7;x.strokeStyle='#1a0c14';x.stroke();x.fillStyle='#120810';x.beginPath();x.ellipse(120,cy,16,20,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.ellipse(134,cy-15,10,11,0,0,7);x.fill();x.beginPath();x.ellipse(106,cy+17,5,5,0,0,7);x.fill();x.fillStyle='rgba(60,20,50,.35)';x.fillRect(30,cy-80,200,48);x.restore();
   x.strokeStyle='#160a12';x.lineWidth=15;x.beginPath();x.moveTo(38,cy+16);x.quadraticCurveTo(110,cy-64*open,222,cy-22);x.stroke();x.lineWidth=20;x.beginPath();x.moveTo(170,cy-34*open);x.quadraticCurveTo(200,cy-30,226,cy-32);x.stroke();x.lineWidth=5;x.beginPath();x.moveTo(84,cy+38);x.quadraticCurveTo(150,cy+50,200,cy+14);x.stroke()}
  else{x.strokeStyle='#160a12';x.lineWidth=15;x.beginPath();x.moveTo(44,cy-26);x.lineTo(196,cy+8);x.lineTo(52,cy+34);x.stroke()}
  x.save();x.translate(126,open>1?66:78);x.rotate(-ang*Math.PI/180*.8);x.fillStyle=L.brow;x.beginPath();x.moveTo(-86,16);x.quadraticCurveTo(-10,-24,98,-8);x.quadraticCurveTo(20,4,-78,34);x.closePath();x.fill();x.restore()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
/* ---- posing: hands and feet are placed, elbows and knees follow ---- */
const t1=new V3,t2=new V3,t3=new V3,t4=new V3,mA=new THREE.Matrix4,mB=new THREE.Matrix4,qA=new Q4,qB=new Q4,e1=new THREE.Euler;
function basis(x,y){t3.copy(x).normalize();t4.copy(y).addScaledVector(t3,-y.dot(t3)).normalize();return new THREE.Matrix4().makeBasis(t3.clone(),t4.clone(),new V3().crossVectors(t3,t4))}
function rig(F){const r=F.rest;F.limb={};for(const s of['L','R'])for(const[k,a,b,c]of[['arm','ua','fa','ha'],['leg','th','sh','ft']]){if(!r[a+s]||!r[b+s]||!r[c+s])continue;const A=r[a+s],B=r[b+s],C=r[c+s],ab=B.clone().sub(A),bc=C.clone().sub(B),pole=k==='arm'?new V3(0,0,-1):new V3(0,0,1);
  F.limb[k+s]={a:a+s,b:b+s,c:c+s,l1:ab.length(),l2:bc.length(),i1:basis(ab,pole).transpose(),i2:basis(bc,pole).transpose()}}
 F.w={};}
// pose p: hip[x,y,z], hr[x,y,z deg], sp, ch, nk, hd (deg), hL hR (hand from the shoulder line, in chest space), eL eR (elbow hints), wL wR (wrist deg), fL fR ([x,y,z,pitch,yaw] in body space), kL kR (knee hints)
const D=Math.PI/180,setE=(b,a,o)=>b.quaternion.setFromEuler(e1.set(a[0]*D,a[1]*D,a[2]*D,o||'YXZ'));
function pose(F,p){const b=F.bones,r=F.rest;b.hips.position.set(p.hip[0],r.hips.y+p.hip[1],p.hip[2]);setE(b.hips,p.hr);setE(b.spine,p.sp);setE(b.chest,p.ch);setE(b.neck,p.hd.map(x=>x*.35));setE(b.head,p.hd.map(x=>x*.65));
 b.hips.updateMatrix();const W=F.w;W.hips=b.hips.matrix.clone();b.spine.updateMatrix();W.spine=W.hips.clone().multiply(b.spine.matrix);b.chest.updateMatrix();W.chest=W.spine.clone().multiply(b.chest.matrix);
 const legs=!!F.limb.legL,arms=!!F.limb.armL;const inC1=(a)=>a.length>3&&a[3]?v3(a[0],a[1],a[2]):t1.set(a[0],a[1],a[2]).multiplyScalar(F.arm||1).add(t2.copy(r.uaL).setX(0).sub(r.chest)).applyMatrix4(W.chest).clone(),inC=h=>typeof h[0]==='number'?inC1(h):inC1(h[0]).lerp(inC1(h[1]),h[2]);
 for(const s of['L','R']){if(arms){ik(F,F.limb['arm'+s],W.chest,'chest',inC(p['h'+s]),v3(p['e'+s]).transformDirection(W.chest));setE(b['ha'+s],p['w'+s])}
  if(!legs)continue;
  const f=p['f'+s];ik(F,F.limb['leg'+s],W.hips,'hips',v3(f[0],f[1]+r['ft'+s].y,f[2]),v3(p['k'+s]).normalize());
  // feet keep their own angle to the ground
  const c=b['ft'+s];qA.setFromRotationMatrix(W['sh'+s]).invert();c.quaternion.copy(qA).multiply(qB.setFromEuler(e1.set(f[3]*D,f[4]*D,0,'YXZ')))}}
function ik(F,L,PW,pn,T,pole){const b=F.bones,r=F.rest,A=t1.copy(r[L.a]).sub(r[pn]).applyMatrix4(PW).clone(),d=T.clone().sub(A);let l=d.length();const mxl=(L.l1+L.l2)*.998;l=Math.max(Math.abs(L.l1-L.l2)+.02,Math.min(mxl,l));d.normalize();
 const ca=(L.l1*L.l1+l*l-L.l2*L.l2)/(2*L.l1*l),sa=Math.sqrt(Math.max(0,1-ca*ca)),po=pole.clone().addScaledVector(d,-pole.dot(d));if(po.lengthSq()<1e-5)po.set(0,1,0).addScaledVector(d,-d.y);po.normalize();
 const E=A.clone().addScaledVector(d,ca*L.l1).addScaledVector(po,sa*L.l1),H=A.clone().addScaledVector(d,l);
 const Ra=basis(E.clone().sub(A),po).multiply(L.i1),Rb=basis(H.clone().sub(E),po).multiply(L.i2);
 qA.setFromRotationMatrix(PW).invert();const qa=new Q4().setFromRotationMatrix(Ra),qb=new Q4().setFromRotationMatrix(Rb);b[L.a].quaternion.copy(qA).multiply(qa);b[L.b].quaternion.copy(qa).invert().multiply(qb);
 F.w[L.a]=Ra.setPosition(A);F.w[L.b]=Rb.setPosition(E);F.w[L.c]=Rb.clone().setPosition(H)}
return{U,lit,ink,make,pose,ik,basis,setE,v3,D}})();
