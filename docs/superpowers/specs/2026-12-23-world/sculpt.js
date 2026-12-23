/* SPIKE: sculpted characters. A creature is a list of soft shapes on bones; they melt into one smooth skin (a distance field turned into
   a mesh, every vertex pulled exactly onto the surface), coloured by a paint function and bound to the bones, so it bends without seams. */
const SCULPT=(()=>{
const T=THREE;T.ColorManagement.legacyMode=false;const mix=(a,b,k)=>a+(b-a)*k;
function dist(p,x,y,z){const a=p.a;if(p.b){const b=p.b,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=x-a[0],vy=y-a[1],vz=z-a[2],L=ux*ux+uy*uy+uz*uz;let h=(vx*ux+vy*uy+vz*uz)/L;h=h<0?0:h>1?1:h;const dx=vx-ux*h,dy=vy-uy*h,dz=vz-uz*h;return Math.sqrt(dx*dx+dy*dy+dz*dz)-mix(p.r,p.r2==null?p.r:p.r2,h)}
 if(p.e){const e=p.e;let dx=x-a[0],dy=y-a[1],dz=z-a[2];if(p.tilt){const c=Math.cos(p.tilt),s=Math.sin(p.tilt),t=dy*c-dz*s;dz=dy*s+dz*c;dy=t}if(p.roll){const c=Math.cos(p.roll),s=Math.sin(p.roll),t=dx*c-dy*s;dy=dx*s+dy*c;dx=t}const k0=Math.hypot(dx/e[0],dy/e[1],dz/e[2]),k1=Math.hypot(dx/(e[0]*e[0]),dy/(e[1]*e[1]),dz/(e[2]*e[2]));return k1<1e-9?-Math.min(...e):k0*(k0-1)/k1}
 return Math.hypot(x-a[0],y-a[1],z-a[2])-p.r}
function field(P,x,y,z,out){let d=1e9,cr=0,cg=0,cb=0;for(let i=0;i<P.length;i++){const p=P[i],q=dist(p,x,y,z);if(p.cut){d=Math.max(d,-q);continue}const k=p.k==null?.06:p.k;let h=d>1e8?1:.5+.5*(d-q)/k;h=h<0?0:h>1?1:h;d=d>1e8?q:mix(d,q,h)-k*h*(1-h);if(out){const c=p.c;cr=mix(cr,c[0],h);cg=mix(cg,c[1],h);cb=mix(cb,c[2],h)}}
 if(out){out[0]=cr;out[1]=cg;out[2]=cb}return d}
const rgb=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]};
// spec: {bones:[[name,parent,x,y,z]], parts:[{bone,a,b,r,r2,e,k,c}], paint(x,y,z,c,part)->c, cell}
function build(spec){const P=spec.parts.map(p=>({...p,c:Array.isArray(p.c)?p.c:rgb(p.c||'#fff')})),ix={};spec.bones.forEach((b,i)=>ix[b[0]]=i);
 const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];P.forEach(p=>{if(p.cut)return;[p.a,p.b].forEach((q,j)=>{if(!q)return;const r=p.e?Math.max(...p.e):Math.max(p.r,p.r2||0);for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],q[i]-r);hi[i]=Math.max(hi[i],q[i]+r)}})});
 const s=spec.cell||.026,pad=s*2.5,N=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i]+pad*2)/s)+1),o=lo.map(v=>v-pad),[nx,ny,nz]=N,V=new Float32Array(nx*ny*nz).fill(9),at=(i,j,k)=>i+nx*(j+ny*k);
 const B=5,diag=B*s*.9;for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){const d=field(P,o[0]+(i+B/2)*s,o[1]+(j+B/2)*s,o[2]+(k+B/2)*s);const far=Math.abs(d)>diag*1.35+.03;for(let c=k;c<Math.min(k+B,nz);c++)for(let b=j;b<Math.min(j+B,ny);b++)for(let a=i;a<Math.min(i+B,nx);a++)V[at(a,b,c)]=far?d:field(P,o[0]+a*s,o[1]+b*s,o[2]+c*s)}
 // surface nets
 const id=new Int32Array(nx*ny*nz).fill(-1),pos=[],idx=[];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0,x=0,y=0,z=0,n=0;const v=[];for(let q=0;q<8;q++){const e=V[at(i+(q&1),j+(q>>1&1),k+(q>>2))];v.push(e);if(e<0)m|=1<<q}if(m===0||m===255)continue;
  for(let a=0;a<8;a++)for(let b=0;b<3;b++){const c=a|1<<b;if(c===a||(v[a]<0)===(v[c]<0))continue;const t=v[a]/(v[a]-v[c]);x+=(a&1)+(b===0?t:0);y+=(a>>1&1)+(b===1?t:0);z+=(a>>2)+(b===2?t:0);n++}
  id[at(i,j,k)]=pos.length/3;pos.push(o[0]+(i+x/n)*s,o[1]+(j+y/n)*s,o[2]+(k+z/n)*s)}
 const quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?idx.push(a,b,c,a,c,d):idx.push(a,c,b,a,d,c)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const v=V[at(i,j,k)]<0;
  if(v!==(V[at(i+1,j,k)]<0))quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],v);
  if(v!==(V[at(i,j+1,k)]<0))quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],v);
  if(v!==(V[at(i,j,k+1)]<0))quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],v)}
 const n=pos.length/3,nor=new Float32Array(n*3),col=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4),h=.004,c=[0,0,0],by=spec.bones.map(()=>[]);P.forEach(p=>{if(!p.cut)by[ix[p.bone]].push(p)});
 for(let v=0;v<n;v++){let x=pos[v*3],y=pos[v*3+1],z=pos[v*3+2],gx,gy,gz,L;for(let it=0;it<3;it++){gx=field(P,x+h,y,z)-field(P,x-h,y,z);gy=field(P,x,y+h,z)-field(P,x,y-h,z);gz=field(P,x,y,z+h)-field(P,x,y,z-h);L=Math.hypot(gx,gy,gz)||1;gx/=L;gy/=L;gz/=L;if(it<2){const d=field(P,x,y,z);x-=gx*d;y-=gy*d;z-=gz*d}}
  pos[v*3]=x;pos[v*3+1]=y;pos[v*3+2]=z;nor[v*3]=gx;nor[v*3+1]=gy;nor[v*3+2]=gz;field(P,x,y,z,c);const q=spec.paint?spec.paint(x,y,z,c,[gx,gy,gz])||c:c;
  // a soft shadow in the creases, baked into the colour
  let ao=1;for(let a=1;a<4;a++){const r=a*.035,d=field(P,x+gx*r,y+gy*r,z+gz*r);ao-=(r-d)*(3.2/a)}ao=Math.max(.55,Math.min(1,ao));col[v*3]=q[0]*ao;col[v*3+1]=q[1]*mix(ao,1,.12);col[v*3+2]=q[2]*mix(ao,1,.2);
  const w=[];by.forEach((l,b)=>{if(!l.length)return;let d=1e9;l.forEach(p=>d=Math.min(d,dist(p,x,y,z)));w.push([d,b])});w.sort((a,b)=>a[0]-b[0]);let sum=0;const sg=spec.soft||.045,m=w[0][0];for(let a=0;a<4&&a<w.length;a++){const g=Math.exp(-(w[a][0]-m)/sg);si[v*4+a]=w[a][1];sw[v*4+a]=g;sum+=g}for(let a=0;a<4;a++)sw[v*4+a]/=sum}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('normal',new T.BufferAttribute(nor,3));G.setAttribute('color',new T.BufferAttribute(col,3));G.setAttribute('skinIndex',new T.BufferAttribute(si,4));G.setAttribute('skinWeight',new T.BufferAttribute(sw,4));G.setIndex(idx);return{geo:G,spec,tris:idx.length/3}}
// a living copy: its own bones, sharing the skin
function make(B,mat){const M=new T.SkinnedMesh(B.geo,mat),list=[],bone={};B.spec.bones.forEach(b=>{const o=new T.Bone();o.name=b[0];bone[b[0]]=o;list.push(o);const p=b[1]&&B.spec.bones.find(q=>q[0]===b[1]);o.position.set(b[2]-(p?p[2]:0),b[3]-(p?p[3]:0),b[4]-(p?p[4]:0));o.userData.rest=o.position.clone();(b[1]?bone[b[1]]:M).add(o)});M.updateMatrixWorld(true);M.bind(new T.Skeleton(list));M.castShadow=true;M.receiveShadow=true;M.frustumCulled=false;
 // put a loose thing (an eye, a hat) on a bone at a place given in the creature's own space
 const pin=(name,o,x,y,z)=>{const r=B.spec.bones.find(q=>q[0]===name);o.position.set(x-r[2],y-r[3],z-r[4]);bone[name].add(o);return o};return{mesh:M,bone,pin}}
return{build,make,rgb,mix,field}})();
